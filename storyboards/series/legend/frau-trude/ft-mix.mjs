// Sound mix for "Frau Trude": voices + the score (sound/score.py) + real effects -> mix at the board's 1x clock, stereo. (Pattern: ../hachishakusama-2/ha-mix.mjs)
// REBUILD after a new timing, from the repo root: python3 storyboards/series/legend/frau-trude/make-timing.py; python3 .../sound/score.py; node .../ft-mix.mjs [out.wav]
// Every position comes from timing.json. THE HISS is one recording ("sizzle", water on hot iron, CC0) at drop3, drop14, drop25 and, enormous, at hand32. Fire sounds until the wave (31); from then on only water.
// Buses: vo | wet (the room round T, L, W) | mus | solo (the music box) | her (= the wet man: steps, water, his voice's water) | re (effects) | bed (fire, wind, water).
// Sfx are set by PEAK (dBFS), beds by MEAN, voices by loudness (LUFS), all measured. REUSE=1 keeps the stems, TABLE=1 prints every sound.
import { readFileSync, writeFileSync, mkdirSync, existsSync, statSync } from "node:fs";
import { execFileSync, spawnSync } from "node:child_process";
import { dirname } from "node:path";
import { shelf } from "../../../../tools/sound/shelf.mjs";
const D = new URL(".", import.meta.url).pathname, ROOT = D + "../../../../";
process.chdir(ROOT);
const J = (p) => JSON.parse(readFileSync(D + p, "utf8")), TJ = J("timing.json"), ROUGH = process.env.ROUGH === "1", SC = ROUGH ? null : J("sound/score.json"), FI = J("sound/fx.json"), Q = TJ.cues;
if (SC && (JSON.stringify(SC.cues) !== JSON.stringify(Q) || Math.abs(SC.end - TJ.end) > 1e-6)) throw new Error("score.json belongs to another timing: run sound/score.py first");
const [mixPath = "/mnt/project-files/videos/folklore-legend/frau-trude/sound/mix-1x.wav"] = process.argv.slice(2);
mkdirSync(dirname(mixPath), { recursive: true });
const TEST = process.env.VO, TMP = "out/legend-ft/mix", VO = TEST ?? "out/legend-ft/vo"; mkdirSync(TMP, { recursive: true });
const END_ = () => TJ.end, DUR = TJ.end, SH = {}; for (const s of TJ.shots) SH[s.shot] = s;
const S = (n, s = 0) => SH[n].t0 + s, E = (n, s = 0) => SH[n].t1 + s;
const F = (n, k, s = 0) => { const f = SH[n].framings?.find((f) => f[0] === k); if (!f) throw new Error(`shot ${n}: no framing ${k}`); return f[1] + s; };
const V0 = (id, s = 0) => TJ.lines[id].voiced[0][0] + s, VE = (id, s = 0) => TJ.lines[id].voEnd + s;
const FX = (n) => `${D}sound/fx/${n}.ogg`;
const dur = (p) => parseFloat(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p], { encoding: "utf8" }));
const ff = (...a) => execFileSync("ffmpeg", ["-v", "error", "-y", ...a], { maxBuffer: 1 << 28 });
const lin = (d) => Math.pow(10, d / 20), silent = new Set();
// measurements are kept from run to run (keyed by the file and its time of change)
const CACHE = `${TMP}/levels.json`, lv = new Map(existsSync(CACHE) ? JSON.parse(readFileSync(CACHE, "utf8")) : []), stamp = (file) => `${file}|${statSync(file).mtimeMs}`;
const level = (file, pre, a = 0, len = 0) => {
  const key = [stamp(file), pre, a, len].join("|"); if (lv.has(key)) return lv.get(key);
  const t = spawnSync("ffmpeg", ["-hide_banner", "-nostats", ...(a > 0.0005 ? ["-ss", a.toFixed(4)] : []), "-i", file, ...(len ? ["-t", String(len)] : []), "-af", `aformat=channel_layouts=mono,${pre}volumedetect`, "-f", "null", "-"], { encoding: "utf8" }).stderr;
  if (!/max_volume/.test(t)) throw new Error(`level: ${file} ${pre}\n${t.slice(-600)}`);
  const g = (k) => parseFloat((t.match(new RegExp(`${k}_volume: (-?[\\d.]+) dB`)) || [])[1] ?? "-91"), o = { peak: g("max"), mean: g("mean") }; lv.set(key, o);
  if (o.peak < -60) silent.add(`${file}@${a}`); return o;
};
const LINE = {}, ORDER = Object.keys(TJ.lines).sort((a, b) => TJ.lines[a].at - TJ.lines[b].at);
for (const id of ORDER) { const at = TJ.lines[id].at; LINE[id] = { id, spk: TJ.lines[id].who, at, end: Math.max(TJ.lines[id].voEnd, at + 0.1) }; }
const REAL = ORDER.filter((id) => (TEST || !(TJ.draft ?? []).includes(id)) && existsSync(`${VO}/${id}.wav`)), MISSING = ORDER.filter((id) => !REAL.includes(id)), HAVE = ORDER, STAND = `${TMP}/stand`; mkdirSync(STAND, { recursive: true });
const TAKE = (id) => (REAL.includes(id) ? `${VO}/${id}.wav` : `${STAND}/${id}.wav`);
for (const id of MISSING) {                                                // the stand-in: noise with the spectrum of a voice, only while the words last. Never heard: only measured
  const l = TJ.lines[id], w = l.words.map(([, a, b]) => `between(t,${(a - l.at).toFixed(3)},${(b - l.at).toFixed(3)})`).join("+");
  ff("-f", "lavfi", "-i", `anoisesrc=c=pink:r=44100:seed=${3 + ORDER.indexOf(id)}:a=0.5:d=${l.dur}`, "-af", `highpass=f=130,lowpass=f=4500,equalizer=f=500:t=o:w=1.5:g=5,volume='(${w})*(0.35+0.65*abs(sin(2*PI*2.3*t)))':eval=frame,asetnsamples=64`, "-ac", "1", `${STAND}/${id}.wav`);
}
const ins = [], f = [], bus = [], rows = []; let BUS = "vo";
// p = place from -1 (left) to 1 (right); a function text of t is allowed; "st" = the file is stereo and stays so
const add = (file, t0, chain, p = 0) => {
  const lead = Math.max(0, -t0); ins.push("-i", file); const k = ins.length / 2 - 1; bus.push(BUS);
  const cut = lead ? `,atrim=start=${lead.toFixed(3)},asetpts=PTS-STARTPTS` : "", late = `adelay=${Math.round(Math.max(0, t0) * 44100)}S:all=1`;
  if (p === "st") f.push(`[${k}:a]aformat=channel_layouts=stereo,aresample=44100,${chain}${cut},${late}[a${k}]`);
  else if (typeof p === "string") f.push(`[${k}:a]aformat=channel_layouts=mono,aresample=44100,${chain}${cut},${late},asplit=2[l${k}][r${k}];[l${k}]volume='cos((${p})*PI/4+PI/4)*1.414':eval=frame[L${k}];[r${k}]volume='sin((${p})*PI/4+PI/4)*1.414':eval=frame[R${k}];[L${k}][R${k}]join=inputs=2:channel_layout=stereo[a${k}]`);
  else { const a = (p + 1) * Math.PI / 4; f.push(`[${k}:a]aformat=channel_layouts=mono,aresample=44100,${chain}${cut},${late},pan=stereo|c0=${(Math.cos(a) * Math.SQRT2).toFixed(3)}*c0|c1=${(Math.sin(a) * Math.SQRT2).toFixed(3)}*c0[a${k}]`); }
  return k;
};
const rate = (r) => `asetrate=${Math.round(44100 * r)},aresample=44100,`, HP = "highpass=f=250,", LP = (h) => `lowpass=f=${h},`;

// ---- voices: all close, full, equally loud. No pitch on any voice; under W the same words lie once more, dull and through water (after the rooms)
const FULL = "equalizer=f=300:t=o:w=1.4:g=1.2,equalizer=f=2800:t=o:w=1.4:g=1.5,";
const lufs = (file, pre) => { const k = `I|${stamp(file)}|${pre}`; if (lv.has(k)) return lv.get(k); const e = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", file, "-af", `aformat=channel_layouts=mono,${pre}apad=pad_dur=0.5,ebur128`, "-f", "null", "-"], { encoding: "utf8" }).stderr, v = parseFloat(e.slice(e.lastIndexOf("Summary:")).match(/I:\s+(-?[\d.]+) LUFS/)[1]); lv.set(k, v); return v; };
const voice = (p, t, pre, I) => add(p, t, `${pre}volume=${(I - lufs(p, pre)).toFixed(2)}dB,alimiter=limit=0.9:level=false`, 0);
const DULL = Object.fromEntries(spawnSync("python3", ["qa/voicebright.py", ...HAVE.map(TAKE)], { encoding: "utf8" }).stdout.split("\n").filter((l) => /MUFFLED/.test(l)).map((l) => [l.match(/([^/]+)\.wav/)[1], parseFloat(l.match(/([\d.]+) %/)[1]) < 0.3 ? 4 : 3]));
const CH = Object.fromEntries(HAVE.map((id) => [id, `highpass=f=75,${FULL}${DULL[id] ? `treble=g=${DULL[id]}:f=3000:t=s:w=0.7,` : ""}`])), FRONT = Object.fromEntries(HAVE.map((id) => {
  const b = execFileSync("ffmpeg", ["-v", "error", "-i", TAKE(id), "-af", CH[id] + "highpass=f=1000,lowpass=f=4000", "-ac", "1", "-ar", "16000", "-f", "f32le", "-"], { maxBuffer: 1 << 26 }), x = new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); let e = 0, n = 0;
  for (const [u, v] of TJ.lines[id].voiced) for (let i = Math.max(0, Math.round((u - LINE[id].at) * 16000)); i < Math.min(x.length, (v - LINE[id].at) * 16000); i++) { e += x[i] * x[i]; n++; }
  return [id, 10 * Math.log10(e / Math.max(1, n) + 1e-12) - lufs(TAKE(id), CH[id])]; }));
const MID = HAVE.reduce((a, id) => a + FRONT[id], 0) / Math.max(1, HAVE.length), EVEN = Object.fromEntries(HAVE.map((id) => [id, Math.max(-0.8, Math.min(0.8, 0.35 * (MID - FRONT[id])))]));
for (const id of HAVE) voice(TAKE(id), LINE[id].at, `${CH[id]}afade=t=out:st=${(dur(TAKE(id)) - 0.025).toFixed(3)}:d=0.025,`, -19 + EVEN[id] - (LINE[id].end - LINE[id].at < 0.6 ? 1.6 : 0));
// ---- the rooms: a small stone kitchen, very light, under the dry voice: T 18 dB, L 20 dB, W (the wet man) 9 dB; N none
const IR = `${TMP}/room.wav`; ff("-f", "lavfi", "-i", "anoisesrc=c=white:r=44100:seed=11:a=0.5:d=0.32", "-af", "highpass=f=300,lowpass=f=4200,volume='if(lt(t,0.006),0,exp(-15*t))':eval=frame", "-ac", "1", IR);
BUS = "wet"; for (const id of REAL) { const u = { T: 18, L: 20, W: 9 }[LINE[id].spk]; if (!u) continue; const w = `${TMP}/wet-${id}.wav`; ff("-i", TAKE(id), "-i", IR, "-filter_complex", `[0:a]aformat=channel_layouts=mono,aresample=44100,${CH[id]}apad=pad_dur=0.5[d];[d][1:a]afir=dry=1:wet=1:gtype=gn[o]`, "-map", "[o]", "-ar", "44100", "-c:a", "pcm_f32le", w); add(w, LINE[id].at, `volume=${(-19 + EVEN[id] - u - lufs(w, "")).toFixed(2)}dB`, 0); }
const speech = ORDER.flatMap((id) => TJ.lines[id].voiced.map(([a, b]) => [a, b])).reduce((o, [a, b]) => { const l = o.at(-1); if (l && a - l[1] < 0.45) l[1] = Math.max(l[1], b); else o.push([a, b]); return o; }, []);
const to = (b) => { BUS = b; }; to("re");
const src = (id, take) => id.startsWith("fx:") ? { file: FX(id.slice(3)), skip: 0, hit: FI[id.slice(3)].hit, sec: FI[id.slice(3)].sec } : shelf(id, take);
const missed = [], late = [];                                            // late = sounds whose loudest moment lies behind (or in the fade of) their own cut: they begin later in the file, so that it is heard on the picture
const one = (id, t, db, len = 1.5, { take = 0, pre = "", fo = 0.25, fi = 0, stop = 0, on = false, p = 0, lead = Math.min(0.07, 0.25 * len) } = {}) => {
  const s = src(id, take), file = s.file, r = pre.match(/asetrate=(\d+)/), sp = r ? r[1] / 44100 : 1; let skip = s.skip;
  const room = Math.min(len, (s.sec - skip) / sp, stop ? stop - (t - (s.hit - skip) / sp) : 1e9), way = (s.hit - skip) / sp;
  if (!on && !/atrim/.test(pre) && way > Math.min(len, room) - 0.4 * Math.min(fo, len)) { skip = s.hit - lead * sp; fi ||= 0.006; late.push(`${id}@${t.toFixed(2)}`); }
  const t0 = on ? t : t - (s.hit - skip) / sp; let L = Math.min(len, (s.sec - skip) / sp);
  if (stop) L = Math.min(L, stop - t0); if (!on && (s.hit - skip) / sp > L) missed.push(`${id}@${t.toFixed(2)}`); if (L <= 0.02) return;
  const m = level(file, pre, skip, L * sp), fd = Math.min(fo, L);
  add(file, t0, `atrim=start=${(+skip).toFixed(4)},asetpts=PTS-STARTPTS,${pre}atrim=0:${L.toFixed(3)},${fi ? `afade=t=in:d=${fi},` : ""}afade=t=out:st=${(L - fd).toFixed(3)}:d=${fd.toFixed(3)},volume=${(db - m.peak).toFixed(2)}dB`, p);
  rows.push([id, t.toFixed(2), `${db}`]);
};
// a bed with no loop: chunks of different takes / offsets, crossfaded; db = mean
let bedK = 0;
const bed = (sr, a, b, db, { pre = "", fi = 0.3, fo = 0.3, p = 0 } = {}) => {
  const X = Math.min(0.6, (b - a) / 3), chunks = []; let t = a, i = 0;
  while (t < b - 0.05) {
    const [id, take] = sr[(bedK + i) % sr.length], s = src(id, take), L = s.sec, want = Math.min(b - t, L - 0.2), ss = Math.max(0, Math.min(L - want - 0.1, ((bedK * 1.7 + i * 2.3) % Math.max(0.1, L - want))));
    chunks.push([s.file, ss, t, want]); if (t + want >= b - 0.05) break; t += want - X; i++;
  }
  chunks.forEach(([file, ss, t0, len], k) => {
    const m = level(file, pre, ss, len), i0 = k ? X : fi, o = k < chunks.length - 1 ? X : fo;
    add(file, t0, `atrim=start=${ss.toFixed(3)},asetpts=PTS-STARTPTS,${pre}atrim=0:${len.toFixed(3)},afade=t=in:d=${i0}:curve=qsin,afade=t=out:st=${Math.max(0, len - o).toFixed(3)}:d=${o}:curve=qsin,volume=${(db - m.mean).toFixed(2)}dB,alimiter=limit=${Math.max(0.0625, Math.min(1, lin(db + 19))).toFixed(4)}:attack=1:release=30:level=false`, p);
  });
  bedK++; rows.push(["bed " + sr[0][0], `${a.toFixed(2)}-${b.toFixed(2)}`, `${db}`]);
};
const HITS = [], hit = (name, t, bus = "re") => HITS.push([name, t, bus]);
// deterministic scatter
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const cloth = (t, db, len = 0.5, o = {}) => one(o.id ?? "leather-rub", t, db, len, { on: true, fi: 0.03, pre: (o.r ? rate(o.r) : "") + (o.pre ?? "highpass=f=180,"), p: o.p ?? 0, fo: Math.min(0.2, len / 2), stop: o.stop ?? 0 });
// a soft sound (cloth, a dry crack) placed by ITS OWN steepest rise inside the slice that starts at `from`: that falls on t
const riseIn = (file, from, pre) => { const k = `R|${stamp(file)}|${from}|${pre}`; if (lv.has(k)) return lv.get(k);
  const b = execFileSync("ffmpeg", ["-v", "error", "-ss", String(from), "-i", file, "-af", `${pre}atrim=0:0.45,highpass=f=200`, "-ac", "1", "-ar", "44100", "-f", "f32le", "-"], { maxBuffer: 1 << 24 }), x = new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length));
  const env = (i) => { let s = 0; for (let j = Math.max(0, i); j < i + 132 && j < x.length; j++) s += x[j] * x[j]; return Math.sqrt(s / 132); };
  let best = 0, at = 0; for (let i = 0; i < x.length - 132; i += 44) { const g = env(i) - env(i - 176); if (g > best) { best = g; at = i; } } lv.set(k, at / 44100); return at / 44100; };
const sharp = (id, t, db, len, { take = 0, from = 0, r = 0, pre = "", p = 0, fo = 0.15 } = {}) => { const file = src(id, take).file, pr = (r ? rate(r) : "") + pre, w = riseIn(file, from, pr), m = level(file, pr, from, len * (r || 1));
  add(file, t - w - 0.001, `atrim=start=${from},asetpts=PTS-STARTPTS,${pr}atrim=0:${(len + w).toFixed(3)},afade=t=in:d=0.004,afade=t=out:st=${(len + w - Math.min(fo, len)).toFixed(3)}:d=${Math.min(fo, len).toFixed(3)},volume=${(db - m.peak).toFixed(2)}dB`, p); rows.push([id, t.toFixed(2), `${db}`]); };

// ==== tools of this film
const STEP = (t, db, k, o = {}) => at("step-wood", t, db, 0.4, { take: k, fo: 0.15, ...o });
const rows2 = [];
const on = (id, t, db, len, o = {}) => one(id, t, db, len, { on: true, fi: o.fi ?? 0.008, fo: o.fo ?? Math.min(0.15, len / 3), pre: (o.r ? rate(o.r) : "") + (o.pre ?? ""), p: o.p ?? 0, take: o.take ?? 0, stop: o.stop ?? 0 });   // t = where the slice begins
const at = (id, t, db, len, o = {}) => one(id, t, db, len, { fo: o.fo ?? 0.2, fi: o.fi ?? 0, pre: (o.r ? rate(o.r) : "") + (o.pre ?? ""), p: o.p ?? 0, take: o.take ?? 0, stop: o.stop ?? 0 });   // t = its loudest rise
const bus_ = (b, f_) => { const k = BUS; to(b); f_(); to(k); };
const air = (a, b, db, o = {}) => bus_("bed", () => bed(o.src ?? [["winter-wind", 0]], a, b, db, { pre: "highpass=f=120,lowpass=f=2500,", fi: 0.02, fo: 0.02, ...o }));
const HER = (id, t, db, len, o = {}) => bus_("her", () => on(id, t, db, len ?? src(id, 0).sec, o)), HERAT = (id, t, db, len, o = {}) => bus_("her", () => at(id, t, db, len ?? src(id, 0).sec, o));
// ==== more tools
const HISS = (t, db, len = 0.75, o = {}) => { at("cave-drip", t, db - 9, 0.15, { pre: "highpass=f=500," }); on("sizzle", t, db, len, { fi: 0.002, fo: Math.min(0.35, len * 0.5), ...o }); hit(`hiss@${t.toFixed(1)}`, t); };
const fire = (a, b, db, o = {}) => bus_("bed", () => bed([["fire-crackle", 0], ["fire-crackle", 1]], a, b, db, { pre: "highpass=f=90,", fi: 0.02, fo: 0.02, ...o }));
const roar = (a, b, db, o = {}) => bus_("bed", () => bed([["fire-big", 0]], a, b, db, { pre: "highpass=f=60,", fi: 0.02, fo: 0.02, ...o }));
const DRIP = (t, k, db, p = 0) => bus_("her", () => at("vl-drip", t, db, 0.3, { take: k % 5, pre: rate(0.8 + 0.1 * (k % 3)) + "lowpass=f=4500,", p }));
// one wet bare foot on stone: a flat skin slap, water under it
const SLAP = (t, db, k, o = {}) => { HERAT("gh-wetstep", t, db - 3, 0.5, { take: k, r: 0.62, fo: 0.25, ...o }); HERAT("hand-pat", t, db, 0.3, { take: k % 2, r: 0.6, fo: 0.15, ...o }); HERAT("splash-small", t + 0.01, db - 6, 0.8, { take: k % 2, r: 0.7, fo: 0.5, ...o }); hit(`slap@${t.toFixed(1)}`, t, "her"); };
const CRACK = (t, db, take, r = 0.7, o = {}) => at("wood-crack", t, db, 0.6, { take, r, fo: 0.3, ...o });

// ==== 1-3: the fire, a flare over her head on the first frame; his soot; the drop
fire(0, S(4), -33); on("fire-whoosh", 0, -11, 1.3, { fi: 0.004, fo: 0.7, r: 0.85 }); on("bb-cloth", S(1, 0.9), -27, 0.6, { take: 1, fi: 0.1 });
on("bb-cloth", S(2, 0.05), -22, 0.5, { take: 2, fi: 0.05 }); DRIP(S(2, 0.9), 1, -25, 0.3); DRIP(F(2, "B", 0.5), 2, -26, 0.3);
// the front door opens on "soot": he is there, coal grinds on coal
on("door-creak-real", Q.open2 - 0.05, -13, 0.95, { take: 0, r: 0.8, fi: 0.02, fo: 0.3 }); on("stone-crush", Q.open2 + 0.35, -17, 0.8, { r: 0.7, fi: 0.05, fo: 0.4 }); hit("open2", Q.open2, "slow");
HISS(Q.drop3, -7, 0.95); on("bb-cloth", Q.drop3 + 0.35, -17, 0.5, { take: 0, fi: 0.02 });
// ==== 4-6: the coal man: dry coal, crumbs; the key turns; her heels
fire(S(4), S(8), -36); on("stone-crush", F(4, "B"), -13, 1.0, { r: 0.7, fi: 0.01, fo: 0.4 }); on("sand-hiss", F(4, "B", 0.35), -23, 0.9, { fi: 0.1, fo: 0.4 });
at("vl-key-lock", Q.key4, -9, 0.7, { take: 1, p: 0.3 }); hit("key4", Q.key4); STEP(Q.turn5, -15, 1); STEP(Q.turn5 + 0.22, -14, 2); on("bb-cloth", F(5, "B"), -18, 0.5, { take: 3, fi: 0.02 }); at("thump-wood", F(5, "B", 0.05), -22, 0.2, { take: 1, r: 0.9 });
on("bb-cloth", S(6, 0.15), -23, 0.7, { take: 1, fi: 0.1 }); on("fire-whoosh", F(6, "B", 0.3), -27, 0.8, { r: 1.2, fi: 0.2, fo: 0.4 });
// ==== 8: the hunter grows: bark cracks, twigs, moss; the latch
fire(S(8), S(11), -37); CRACK(S(8, 0.12), -9, 0, 0.62, { p: 0.35 }); on("lt-root-creak", S(8, 0.1), -14, 2.2, { fi: 0.05, fo: 0.5, p: 0.35 }); at("branch-crack", F(8, "B", 0.02), -13, 0.5, { take: 0, r: 0.9, p: 0.3 }); on("steps-leaves", F(8, "B"), -20, 0.9, { take: 1, fi: 0.03, fo: 0.4, p: 0.3 }); at("bs-latch", Q.latch8, -13, 0.4, { take: 2, p: 0.3 }); hit("latch8", Q.latch8);
at("hand-pat", Q.clap9, -17, 0.25, { take: 0, pre: "lowpass=f=2200," }); CRACK(S(9, 0.4), -25, 1, 0.8, { p: 0.5 }); on("sand-hiss", S(9, 2.6), -29, 0.8, { fi: 0.2, fo: 0.4, p: -0.5 });
// ==== 10, 11: she slips away and runs; the low door; wind; a gust of heat
on("cloth-flap", S(10, 0.1), -21, 0.5, { fi: 0.03 }); { let t = Q.run10 + 0.05, i = 0; while (t < S(11) - 0.05) { STEP(t, -11 - (i % 2), i, { r: 1.12, p: -0.2 + 0.1 * i }); t += 0.19; i++; } }
at("ax-bolt", Q.pull11, -14, 0.8, { take: 1, p: 0.1 }); on("door-creak-real", Q.pull11 + 0.05, -15, 0.9, { take: 0, r: 1.15, fi: 0.03, fo: 0.3 }); hit("pull11", Q.pull11, "slow");
bus_("bed", () => bed([["wind-gust", 0], ["winter-wind", 0]], Q.pull11 + 0.15, S(12, 0.6), -27, { pre: "highpass=f=100,lowpass=f=3500,", fi: 0.25, fo: 0.4 }));
on("fire-whoosh", S(12) - 0.35, -13, 1.6, { r: 0.7, fi: 0.3, fo: 0.6 });
// ==== 12: the butcher: heat, a hand on the frame, three heavy steps, the door
roar(S(12), S(13), -28, { fi: 0.3 }); at("thump-wood", Q.hand12, -9, 0.4, { take: 0, r: 0.75, p: 0.35 }); on("sizzle", Q.hand12 + 0.02, -21, 0.8, { r: 0.6, pre: "lowpass=f=3500,", fi: 0.05, fo: 0.4, p: 0.35 }); hit("hand12", Q.hand12);
[0.05, 0.75, 1.4].forEach((d, i) => { const t = Q.bend12 + d; if (t < Q.shut12 - 0.15) { at("heavy-stair", t, -8, 0.5, { take: i, r: 0.62, pre: "lowpass=f=2200," }); on("stone-crush", t + 0.05, -21, 0.4, { r: 0.6, fi: 0.02 }); } }); at("door-slam-real", Q.shut12, -10, 0.7, { take: 0, r: 0.85 }); hit("shut12", Q.shut12);
// ==== 13, 14: the chair, the blanket, the knot; the drop on her wrist
fire(S(13), S(18), -36); at("chair-moan", S(13, 0.12), -18, 0.6, { r: 1.0, pre: "lowpass=f=3500," }); on("cloth-flap", F(13, "B", -0.15), -15, 0.6, { fi: 0.02 }); on("bb-cloth", Q.knot13, -11, 0.7, { take: 0, fi: 0.02 }); on("fx:rope", Q.knot13 + 0.1, -15, 0.7, { fi: 0.03, fo: 0.3 }); hit("knot13", Q.knot13, "slow");
on("hands-rub-real", S(14, 0.2), -24, 1.2, { take: 1, pre: "highpass=f=300,", fi: 0.1, fo: 0.3 }); HISS(Q.drop14, -10, 0.85); on("bb-cloth", F(14, "C", 0.75), -20, 0.5, { take: 2, fi: 0.05 });
// ==== 15, 17: three men step closer: charcoal, wood, heat, together
[Q.step15, Q.step17].forEach((t, i) => { at("heavy-stair", t, -9 + i, 0.5, { take: 1 + i, r: 0.7, pre: "lowpass=f=2500,", p: 0 }); at("step-wood", t + 0.05, -14, 0.4, { take: 3, r: 0.75, p: -0.5 }); at("heavy-stair", t + 0.09, -13, 0.5, { take: 4, r: 0.8, pre: "lowpass=f=2500,", p: 0.5 }); on("stone-crush", t + 0.04, -23, 0.5, { r: 0.7, fi: 0.02, p: -0.5 }); CRACK(t + 0.12, -23, 1, 0.8, { p: 0.5 }); hit(`step@${t.toFixed(1)}`, t); });
on("hands-rub-real", S(15, 0.2), -28, 0.9, { take: 0, pre: "highpass=f=400,", fi: 0.1, fo: 0.3 });
// ==== 18: the fire sinks: the stove holds its breath; nothing else
fire(S(18), F(18, "B"), -40, { fo: 0.4 }); on("bb-cloth", F(18, "B"), -28, 0.6, { take: 3, fi: 0.1 });
// ==== 19: THE FACE: fire roars behind the glass
on("fire-whoosh", S(19), -5, 2.2, { r: 0.7, fi: 0.004, fo: 0.8 }); roar(S(19), S(20), -23, { pre: "lowpass=f=2600," }); on("oven-roar", S(19), -14, 3.2, { take: 1, fi: 0.02, fo: 0.8, r: 0.85 });
// ==== 20, 21: behind the glass: the roar is dull; the glass ticks; a palm on it
roar(S(20), S(22), -36, { pre: "lowpass=f=900,", fi: 0.02 }); fire(S(20), S(22), -42); on("glass-tap-nail", S(20, 0.9), -27, 0.2, { r: 1.4 }); on("glass-tap-nail", S(20, 2.6), -28, 0.2, { r: 1.6 });
at("hand-pat", Q.touch20, -13, 0.3, { take: 1, r: 0.8, pre: "lowpass=f=2500,", p: 0.2 }); on("glass-sing", Q.touch20 + 0.05, -26, 1.0, { take: 0, r: 0.7, fi: 0.1, fo: 0.5, p: 0.2 }); hit("touch20", Q.touch20);
// ==== 22, 23: the poker turns the log; embers; the wood sighs, ticks
fire(S(22), S(24), -34); at("metal-scrape", S(22, 0.3), -23, 0.6, { take: 0, r: 0.7, pre: "lowpass=f=4500," }); on("coals", S(22, 0.45), -19, 1.4, { fi: 0.05, fo: 0.6 }); on("fire-whoosh", F(22, "B"), -19, 1.4, { r: 0.8, fi: 0.1, fo: 0.7 });
on("wood-voice", S(23, 0.1), -17, 1.2, { take: 0, r: 0.8, pre: "lowpass=f=2500,", fi: 0.1, fo: 0.4 }); at("taps-wood", S(23, 0.75), -21, 0.1, { r: 1.5 }); at("taps-wood", S(23, 1.6), -22, 0.1, { r: 1.7 }); on("bb-cloth", F(23, "B", 0.05), -20, 0.6, { take: 0, fi: 0.05 });
// ==== 24: the log breaks and falls to embers; the glass groans and bends
CRACK(Q.break24, -6, 0, 0.7); at("wood-clatter", Q.break24 + 0.22, -14, 0.8, { take: 0, r: 0.75 }); on("coals", Q.break24 + 0.15, -13, 1.6, { fi: 0.03, fo: 0.8 }); hit("break24", Q.break24); fire(S(24), S(25), -42); on("bb-cloth", F(24, "B", 0.1), -25, 0.5, { take: 1, fi: 0.05 });
on("glass-sing", Q.bend24, -19, S(25) - Q.bend24, { take: 2, r: 0.5, fi: 0.3, fo: 0.05 }); on("ship-groan", Q.bend24, -15, S(25) - Q.bend24, { r: 1.1, fi: 0.2, fo: 0.06, pre: "highpass=f=150," }); on("ice-crack-real", Q.bend24 + 0.7, -17, 0.5, { r: 1.2 });
// ==== 25: the fist: wet wool, squeezed; one drop: THE HISS; then silence but one note
on("cloth-wring", Q.squeeze25, -17, 0.55, { fi: 0.05, fo: 0.15, pre: "highpass=f=250," }); HISS(Q.drop25, -5, 1.0); on("cloth-flap", Q.drop25 + 0.12, -18, 0.4, { fi: 0.01 }); at("step-wood", Q.drop25 + 0.3, -20, 0.3, { take: 2 });
fire(F(25, "C"), S(29), -44, { fi: 0.4 }); DRIP(F(26, "A", 0.35), 0, -26); DRIP(F(28, "C", 0.75), 3, -20, 0.2); DRIP(F(28, "C", 1.35), 1, -20, 0.2);
on("bb-cloth", S(27, 0.1), -28, 0.4, { take: 2, fi: 0.05 });
// ==== 29, 30: a wet step below; another; water runs down the stairs; the stairs groan under him
SLAP(Q.slap29[0], -9, 0, { pre: "lowpass=f=2200,", p: 0.35 }); SLAP(Q.slap29[1], -8, 1, { pre: "lowpass=f=2600,", p: 0.3 }); SLAP(Q.slap30[0], -6, 2, { pre: "lowpass=f=3200,", p: 0.25 }); SLAP(Q.slap30[1], -3, 3, { p: 0.15 });
bus_("her", () => { on("stream", Q.slap29[0] + 0.2, -25, S(31) - Q.slap29[0] - 0.2, { take: 0, pre: "highpass=f=250,lowpass=f=3200,", fi: 0.8, fo: 0.05, p: 0.25 }); }); [Q.slap29[1], Q.slap30[1]].forEach((t, i) => on("ax-creak", t + 0.1, -18, 0.7, { take: i ? 3 : 1, r: 0.65, p: 0.25 })); fire(S(29), S(31), -45);
[0.1, 0.24, 0.4].forEach((d, i) => on("stone-crush", F(29, "B", d - 0.1), -24, 0.25, { r: 0.8 + 0.15 * i, fi: 0.02, p: -0.5 + 0.5 * i }));
// ==== 31: the door bursts, a wave; coal hisses out, twigs crack away. No fire from here
at("door-slam-real", Q.burst31, -3, 0.9, { take: 1, r: 0.7 }); CRACK(Q.burst31 + 0.02, -6, 1, 0.75); on("wood-clatter", Q.burst31 + 0.15, -12, 1.0, { take: 1, r: 0.8 }); hit("burst31", Q.burst31);
bus_("her", () => { at("splash-big", Q.burst31 + 0.08, -4, 2.4, { take: 1, r: 0.75, fo: 0.8 }); on("waves-storm", Q.burst31 + 0.02, -7, S(32) - Q.burst31 + 0.5, { take: 0, fi: 0.06, fo: 1.0 }); at("bucket-splash", F(31, "B", 0.1), -8, 2.0, { r: 0.85, p: -0.3 }); });
on("sizzle", F(31, "B", 0.05), -9, 1.6, { r: 0.8, fi: 0.02, fo: 0.8, p: 0.2 }); on("stone-crush", F(31, "B", 0.05), -12, 0.9, { r: 0.8, fi: 0.02, p: -0.4 }); at("branch-crack", F(31, "B", 0.45), -13, 0.5, { take: 1, p: 0.4 });
HER("gurgle-throat", Q.in31, -13, 1.6, { r: 0.55, take: 0, fi: 0.2, fo: 0.5, pre: "lowpass=f=1800," }); SLAP(Q.in31 + 0.5, -6, 4);
// ==== 32: THE HISS, enormous; the dress sinks; every fire sound is gone; water stands in the room
bus_("bed", () => bed([["stream", 1]], S(32), END_(), -37, { pre: "highpass=f=200,lowpass=f=2600,", fi: 0.5, fo: 0.05 }));
{ const t = Q.hand32; on("sizzle", t, -2, 2.2, { fi: 0.002, fo: 1.0 }); on("sizzle", t + 0.02, -5, 3.0, { r: 0.6, fi: 0.004, fo: 1.6 }); on("cg-iron-hiss", t + 0.05, -9, 3.0, { take: 0, fi: 0.05, fo: 1.8 }); on("snuff", t, -9, 0.7, { fi: 0.01 }); hit("hand32", t); }
on("vl-sheet-slide", Q.sink32, -14, 1.2, { take: 1, fi: 0.05, fo: 0.5 }); on("cloth-flap", Q.sink32 + 0.25, -20, 0.5, { fi: 0.03 }); [0.5, 1.0, 1.35].forEach((d, i) => DRIP(F(32, "B", d), i, -19, 0.3 - 0.3 * i));
// ==== 33: she tears at the knot; he bends down; drips
[0.15, 0.5, 0.95].forEach((d, i) => on("fx:rope", S(33, d), -17 - i, 0.35, { fi: 0.02, fo: 0.12, r: 1.1 + 0.1 * i })); on("bb-cloth", S(33, 0.2), -19, 0.9, { take: 1, fi: 0.05 }); HER("gurgle-throat", F(33, "B", -0.1), -16, 1.6, { r: 0.5, take: 1, fi: 0.3, fo: 0.6, pre: "lowpass=f=1600," });
[0.2, 0.7, 1.05, 1.6].forEach((d, i) => DRIP(F(33, "B", d), i + 1, -18, 0.35 - 0.2 * i));
// ==== 34: two wet fingers; the water opens; the last drop
HER("fx:touch", S(34, 0.12), -12, 0.4, { fi: 0.01, fo: 0.2 }); HER("gurgle-throat", Q.mouth34, -13, 1.1, { r: 0.6, take: 0, fi: 0.15, fo: 0.5, pre: "lowpass=f=2200," }); [0.35, 0.8].forEach((d, i) => DRIP(S(34, d - 0.1), i, -20, 0.3)); bus_("her", () => at("water-plop", Q.out34, -9, 0.5, { fo: 0.3 })); hit("last drop", Q.out34, "her");
// the wet man's words lie once more under his voice, dull, a little late, in water
bus_("her", () => { const w = TAKE("L33"); add(w, LINE.L33.at + 0.02, `${rate(0.94)}lowpass=f=900,vibrato=f=5:d=0.35,aecho=0.8:0.6:60|95:0.4|0.3,volume=${(-28 - lufs(w, "")).toFixed(2)}dB`, 0); });

// ---- the score
// from the wet man's last picture on, the music lies under water: dull, wavering
const UW = `asplit=2[d#][w#];[d#]volume='1-clip((t-${(S(34) - 0.3).toFixed(2)})/0.5,0,1)*0.75':eval=frame[d2#];[w#]lowpass=f=1400,vibrato=f=0.8:d=0.25,volume='clip((t-${(S(34) - 0.3).toFixed(2)})/0.5,0,1)*1.1':eval=frame[w2#];[d2#][w2#]amix=inputs=2:normalize=0`;
for (const k of ["orch", "drum", "pluck"]) { BUS = "mus"; add(`${D}sound/${k}.ogg`, 0, `volume=${(1 / SC.scale[k]).toFixed(4)},${UW.replaceAll("#", k)}`, "st"); } BUS = "solo"; add(`${D}sound/box.ogg`, 0, `volume=${(1 / SC.scale.box).toFixed(4)},${UW.replaceAll("#", "bx")}`, "st");
BUS = "re";

const k = ins.length / 2, pre = `${TMP}/pre.wav`, O = ["-ar", "44100", "-ac", "2", "-c:a", "pcm_f32le"], END = `atrim=0:${DUR.toFixed(4)},asetpts=PTS-STARTPTS`;
const VOX = ",acompressor=threshold=-18dB:ratio=2.2:attack=5:release=120:makeup=1.2";
const stem = (b, out = `${TMP}/${b}.wav`, only = null) => { const a = bus.map((v, i) => (v === b && (!only || only(ins[2 * i + 1])) ? i : -1)).filter((i) => i >= 0); if (!a.length) { ff("-f", "lavfi", "-t", String(DUR), "-i", "anullsrc=r=44100:cl=stereo", ...O, out); return out; }
  const g = `anullsrc=r=44100:cl=stereo:d=${(DUR + 0.01).toFixed(4)}[z];` + a.map((i) => f[i]).join(";") + ";[z]" + a.map((i) => `[a${i}]`).join("") + `amix=inputs=${a.length + 1}:duration=first:normalize=0:dropout_transition=0` + ({ vo: VOX, her: ",highpass=f=60,asoftclip=type=tanh:threshold=0.95", re: ",highpass=f=32,asoftclip=type=tanh:threshold=0.9" }[b] ?? "") + `,${END}[o]`;
  let n = 0; const map = new Map(a.map((i) => [i, n++])), gg = g.replace(/\[(\d+):a\]/g, (_, i) => `[${map.get(+i)}:a]`), P = `${TMP}/${b}.txt`; writeFileSync(P, gg); ff(...a.flatMap((i) => ["-i", ins[2 * i + 1]]), "-filter_complex_threads", "2", "-filter_complex_script", P, "-map", "[o]", ...O, out); return out; };
const STEMS = ["vo", "mus", "solo", "her", "re", "bed", "wet"], T0 = Date.now(), lap = (n) => process.env.LAP && console.error(n, ((Date.now() - T0) / 1000).toFixed(0), "s", process.uptime().toFixed(0));
writeFileSync(CACHE, JSON.stringify([...lv]));
lap("events+levels");
if (process.env.REUSE !== "1") { STEMS.forEach((b) => stem(b)); stem("vo", `${TMP}/voreal.wav`, (p) => !p.startsWith(STAND)); }
lap("stems");
const SR = 16000, dB = (v) => 20 * Math.log10(Math.max(v, 1e-9));
const pcm = (p, extra = [], sr = SR, ch = 1) => { if (ch === 1) extra = ["-af", ["pan=mono|c0=0.5*c0+0.5*c1", extra[1]].filter(Boolean).join(",")]; const b = execFileSync("ffmpeg", ["-v", "error", "-i", p, ...extra, "-ac", String(ch), "-ar", String(sr), "-f", "f32le", "-"], { maxBuffer: 1 << 28 }); return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
const rms = (a, t0, t1, sr = SR) => { let s = 0, n = 0; for (let i = Math.max(0, Math.round(t0 * sr)); i < Math.min(a.length, Math.round(t1 * sr)); i++) { s += a[i] * a[i]; n++; } return dB(Math.sqrt(s / Math.max(1, n))); };
const pk = (a, t0, t1, sr = SR) => { let v = 0; for (let i = Math.max(0, Math.round(t0 * sr)); i < Math.min(a.length, Math.round(t1 * sr)); i++) v = Math.max(v, Math.abs(a[i])); return dB(v); };
const bp = ["-af", "highpass=f=1000,lowpass=f=4000"], KW = ["-af", "highshelf=f=1682:g=4:t=q:w=0.7,highpass=f=38"], over = (x, id) => { let s = 0, n = 0; for (const [a, b] of TJ.lines[id].voiced) for (let i = Math.round(a * SR); i < Math.min(x.length, Math.round(b * SR)); i++) { s += x[i] * x[i]; n++; } return dB(Math.sqrt(s / Math.max(1, n))); };
// THE MUSIC UNDER THE VOICES: one gain per line, so that the music (strings, drum, plucks and box together, loudness-weighted) lies MUSDB under THIS voice; between two lines it comes back to the score's own level. L30 stands nearly alone.
const MUSDB = 8.3, LOW = { L22: 12 }, mixdown = (...n) => { const p = `${TMP}/sum.wav`; ff(...n.flatMap((b) => ["-i", `${TMP}/${b}.wav`]), "-filter_complex", `amix=inputs=${n.length}:normalize=0[o]`, "-map", "[o]", ...O, p); return p; };
const kvo = pcm(`${TMP}/vo.wav`, KW), kmu = pcm(mixdown("mus", "solo"), KW);
const MG = Object.fromEntries(ORDER.map((id) => [id, Math.max(-14, Math.min(9, over(kvo, id) - (LOW[id] ?? MUSDB) - over(kmu, id)))]));
// a long line goes sentence by sentence: half of the way to its own level, so that a march may still grow under it.  Between two lines the music comes forward by up to 4.5 dB; into the cut after the name (9 -> 10) by 9
const PARTS = ORDER.flatMap((id) => { const l = TJ.lines[id], o = []; let c = null; for (const [w, a, b] of l.words) { c ? (c[1] = b) : (c = [a, b]); if (/[.?!]$/.test(w)) { o.push(c); c = null; } } if (c) o.push(c);
  if (l.voEnd - l.at < 5 || LOW[id]) return [[id, l.voiced[0][0], l.voEnd, MG[id]]]; const g = o.map(([a, b]) => MG[id] + 0.5 * Math.max(-8, Math.min(8, rms(kvo, a, b) - MUSDB - rms(kmu, a, b) - MG[id]))), sum = (q) => o.reduce((s, [a, b], i) => s + (b - a) * 10 ** ((rms(kmu, a, b) + g[i] + q) / 10), 0) / o.reduce((s, [a, b]) => s + b - a, 0), fix = over(kvo, id) - MUSDB - 10 * Math.log10(sum(0));
  return o.map(([a, b], i) => [id, a, b, g[i] + fix]); });
const KEYS = [[0, 0]]; PARTS.forEach(([id, a, b, g], i) => { const n = PARTS[i + 1], a2 = n ? n[1] : DUR; KEYS.push([Math.max(0.02, a - 0.04), g], [b + 0.04, g]); if (a2 - b > 0.4 && (!n || n[0] !== id)) { const u = Math.min(2, Math.max(g, n ? n[3] : -6) + (id === "L18" ? 6 : 4.5)); KEYS.push([b + 0.2, u], [a2 - 0.16, u]); } });
KEYS[0][1] = PARTS[0][3] + 3; KEYS.sort((x, y) => x[0] - y[0]);
const gainAt = (t) => { let j = KEYS.findIndex((q) => q[0] > t); if (j < 0) return KEYS.at(-1)[1]; if (!j) return KEYS[0][1]; const [a, u] = KEYS[j - 1], [b, v] = KEYS[j]; return u + ((v - u) * (t - a)) / Math.max(1e-6, b - a); };
for (const b of ["mus", "solo"]) { const x = pcm(`${TMP}/${b}.wav`, [], 44100, 2); for (let i = 0; i < x.length / 2; i += 32) { const g = lin(gainAt(i / 44100)); for (let q = i; q < Math.min(x.length / 2, i + 32); q++) { x[2 * q] *= g; x[2 * q + 1] *= g; } } const p = `${TMP}/${b}-l.f32`; writeFileSync(p, Buffer.from(x.buffer)); ff("-f", "f32le", "-ar", "44100", "-ac", "2", "-i", p, ...O, `${TMP}/${b}-l.wav`); }
// the carve: under each line the band 0.9 to 5 kHz of everything else steps back, by as much as THIS line needs; a word that a blow falls on gets its own share (measured, up to seven rounds); above and below a third of it. While G speaks everything steps back 2 dB more.
const EXTRA = Object.fromEntries(ORDER.map((id) => [id, 2])), WX = {}, rest = `${TMP}/rest.wav`;
const dipAt = (a, b, d, x, y) => `(1-${(1 - lin(-d)).toFixed(4)}*min(clip((t-${Math.max(0, a - x).toFixed(3)})/${(x * 0.8).toFixed(3)},0,1),clip((${(b + y).toFixed(3)}-t)/${(y * 0.8).toFixed(3)},0,1)))`;
const duck = (part) => `volume='${[...ORDER.flatMap((id) => TJ.lines[id].voiced.reduce((o, [a, b]) => { const l = o.at(-1); if (l && a - l[1] < 0.3) l[1] = b; else o.push([a, b]); return o; }, []).map(([a, b]) => dipAt(a, b, EXTRA[id] * part, 0.06, 0.08))), ...Object.values(WX).map(([a, b, d]) => dipAt(a, b, d * part, 0.025, 0.025))].join("*")}':eval=frame`;
const carve = (n) => `asetnsamples=128,acrossover=split=900 5000:order=4th[${n}1][${n}2][${n}3];[${n}2]${duck(1)}[${n}4];[${n}1]${duck(0.33)}[${n}5];[${n}3]${duck(0.33)}[${n}6];[${n}5][${n}4][${n}6]amix=inputs=3:normalize=0`;
const GDIP = `volume='${ORDER.filter((id) => LINE[id].spk === "W").map((id) => dipAt(V0(id), VE(id), 2, 0.12, 0.2)).join("*") || 1}':eval=frame`;
let M = {}; for (let r = 0; r < 7; r++) {
  const P = `${TMP}/graph.txt`; writeFileSync(P, `[2:a][3:a][4:a][5:a][6:a]amix=inputs=5:normalize=0,acompressor=threshold=-9dB:ratio=2:attack=6:release=140:makeup=1,asetnsamples=128,${GDIP},${carve("m")},asplit=2[r][ro];[0:a][r][7:a]amix=inputs=3:normalize=0,${END}[out];[1:a][ro][7:a]amix=inputs=3:normalize=0,${END}[real];[ro]anull[rx]`.replace("asplit=2[r][ro]", "asplit=3[r][ro][rr]").replace("[ro]anull[rx]", `[rr]${END}[rest]`));
  ff(...["vo", "voreal", "mus-l", "solo-l", "her", "re", "bed", "wet"].flatMap((b) => ["-i", `${TMP}/${b}.wav`]), "-filter_complex_script", P, "-map", "[out]", ...O, pre, "-map", "[real]", ...O, `${TMP}/real.wav`, "-map", "[rest]", ...O, rest);
  const xv = pcm(`${TMP}/vo.wav`, bp), xr = pcm(rest, bp); for (const id of HAVE) M[id] = over(xv, id) - over(xr, id);
  const bad = HAVE.filter((id) => M[id] < 6.2 && EXTRA[id] < 18), low = HAVE.flatMap((id) => TJ.lines[id].words.map(([w, a, b], i) => [`${id}:${i}`, a, b, rms(xv, a, b) - rms(xr, a, b)])).filter(([k, a, b, v]) => v < 2.6 && (WX[k]?.[2] ?? 0) < 14);
  if ((!bad.length && !low.length) || r === 6) break; bad.forEach((id) => { EXTRA[id] = Math.min(18, EXTRA[id] + (6.8 - M[id]) * 1.25); }); low.forEach(([k, a, b, v]) => { WX[k] = [a, b, Math.min(14, (WX[k]?.[2] ?? 0) + 4.2 - v)]; });
}
lap("carve");
const loud = (p) => { const e = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", p, "-af", "ebur128=peak=true", "-f", "null", "-"], { encoding: "utf8" }).stderr, s = e.slice(e.lastIndexOf("Summary:")); return { I: parseFloat(s.match(/I:\s+(-?[\d.]+) LUFS/)[1]), TP: parseFloat(s.match(/Peak:\s+(-?[\d.]+) dBFS/)[1]) }; };
// the master is levelled with the stand-ins; what is written holds only real voices
const master = (from, gain, out) => ff("-i", from, "-filter_complex", `anoisesrc=c=pink:r=44100:seed=7:a=0.008:d=${DUR.toFixed(4)},lowpass=f=1100,pan=stereo|c0=c0|c1=c0[nt];[0:a]highpass=f=42,volume=${gain.toFixed(2)}dB,aresample=176400,alimiter=limit=0.80:attack=1.5:release=70:level=false,aresample=44100,apad,atrim=0:${DUR.toFixed(4)}[mm];[mm][nt]amix=inputs=2:duration=first:normalize=0,afade=t=out:st=${(DUR - 0.05).toFixed(3)}:d=0.05[o]`, "-map", "[o]", "-ar", "44100", "-ac", "2", "-c:a", "pcm_s16le", out);
const FULLP = `${TMP}/full.wav`; let gain = -14 - loud(pre).I, m = null;
for (let p = 0; p < 7; p++) { master(pre, gain, FULLP); m = loud(FULLP); if (Math.abs(m.I + 14) < 0.12) break; gain += -14 - m.I; }
master(`${TMP}/real.wav`, gain, mixPath); const mr = loud(mixPath);
lap("master");
// ---- checks
console.log("mix", mixPath, `${dur(mixPath).toFixed(3)} s (timing.end ${DUR}), inputs ${k} | ${mr.I} LUFS, true peak ${mr.TP} dBTP | with stand-ins for ${MISSING.length} missing lines: ${m.I} LUFS, ${m.TP} dBTP, master gain ${gain.toFixed(1)} dB`);
console.log("silent inputs:", [...silent].join(" ") || "none", "| begun later so that their hit is heard:", late.join(" ") || "none", "| still cut before it:", missed.join(" ") || "none", "|", MISSING.length ? `NO RECORDING: ${MISSING.join(" ")}` : "every line has its take");
const fm = pcm(FULLP), xv = pcm(`${TMP}/vo.wav`, bp), xr = pcm(rest, bp), rf = pcm(rest), allv = pcm(`${TMP}/vo.wav`), kmus = pcm(mixdown("mus-l", "solo-l"), KW);
console.log("line: dB over all the rest (1-4 kHz) / carve / voice over the music (loudness) / gain the music got:", HAVE.map((id) => `${id} ${M[id].toFixed(1)}/${EXTRA[id].toFixed(0)}/${(over(kvo, id) - over(kmus, id)).toFixed(1)}/${MG[id].toFixed(1)}`).join("  "));
console.log("under 6 dB:", HAVE.filter((id) => M[id] < 6).join(" ") || "none", "| treble shelf:", Object.entries(DULL).map(([a, v]) => `${a} ${v}`).join(" ") || "none", "| voices alone:", HAVE.map((id) => `${id} ${(over(allv, id) + gain).toFixed(1)}`).join(" "));
console.log("words less than 2 dB over the rest:", HAVE.flatMap((id) => TJ.lines[id].words.map(([w, a, b]) => [`${id} ${w}`, rms(xv, a, b) - rms(xr, a, b)])).filter((r) => r[1] < 2).map(([w, d]) => `${w} ${d.toFixed(1)}`).join("  ") || "none");
console.log("per shot, rms/peak of the mix | rms/peak without voices | music alone:", TJ.shots.map((s) => `${s.shot}: ${rms(fm, s.t0, s.t1).toFixed(0)}/${pk(fm, s.t0, s.t1).toFixed(0)} | ${(rms(rf, s.t0, s.t1) + gain).toFixed(0)}/${(pk(rf, s.t0, s.t1) + gain).toFixed(0)} | ${(rms(kmus, s.t0, s.t1) + gain).toFixed(0)}`).join("   "));
{ const W = (w) => { let lo = [0, 0], t = 0; for (; t + w <= DUR + 1e-6; t += 0.1) { const v = rms(kmus, t, t + w) + gain - 0.7; if (v < lo[1]) lo = [t, v]; } return `${lo[1].toFixed(1)} at ${lo[0].toFixed(1)}-${(lo[0] + w).toFixed(1)}`; }; console.log(`the music at its quietest (LUFS): short-term 3 s ${W(3)} | 1 s ${W(1)} | 0.4 s ${W(0.4)}`); }
console.log(`first 3 s: ${rms(fm, 0, 3).toFixed(1)} dB, whole film ${rms(fm, 0, DUR).toFixed(1)} dB; without voices ${(rms(rf, 0, 3) + gain).toFixed(1)} / ${(rms(rf, 0, DUR) + gain).toFixed(1)}; first 0.1 s ${rms(fm, 0, 0.1).toFixed(1)}; last 0.5 s ${rms(fm, DUR - 0.5, DUR).toFixed(1)}, last 1.5 s ${rms(fm, DUR - 1.5, DUR).toFixed(1)}`);
const HZ = 44100, SX = {}, sx = (b) => (SX[b] ??= pcm(`${TMP}/${b}.wav`, b === "re" ? ["-af", "highpass=f=120"] : [], HZ)), env = (a, t, n = 132) => { let s = 0; const i0 = Math.round(t * HZ); for (let i = i0; i < i0 + n; i++) s += (a[i] ?? 0) ** 2; return Math.sqrt(s / n); };
const onset = (a, t, w = 0.03) => { let top = 0; for (let d = -w; d <= w; d += 0.001) top = Math.max(top, env(a, t + d)); const G = []; for (let d = -w; d <= w; d += 0.001) G.push([d, env(a, t + d) - env(a, t + d - 0.004)]); const best = Math.max(...G.map((g) => g[1])), k0 = G.findIndex((g) => g[1] > 0.5 * best), at_ = G.slice(k0, k0 + 5).reduce((x, y) => (y[1] > x[1] ? y : x))[0]; return [Math.round(at_ * 1000) + 1, Math.round(dB(top) + gain)]; };
const ho = HITS.filter((h) => !["stop", "slow"].includes(h[2])).map(([n, t, b]) => [n, t, ...onset(sx(b), t)]); console.log("hits: name@cue steepest rise ms (level dB):", ho.map(([n, t, d, l]) => `${n}@${t.toFixed(2)} ${d}(${l})`).join("  ")); console.log("hits over 15 ms:", ho.filter((h) => Math.abs(h[2]) > 15).map((h) => h[0]).join(", ") || "none", "| hits under -45 dB:", ho.filter((h) => h[3] < -45).map((h) => h[0]).join(", ") || "none");

{ const L = [], sh = (t) => TJ.shots.find((s) => t < s.t1 - 1e-6)?.shot; for (let t = 0; t < DUR - 0.08; t += 0.02) L.push([t, rms(fm, t, t + 0.08)]); L.sort((a, b) => b[1] - a[1]); const top = []; for (const [t, v] of L) if (top.every(([u]) => Math.abs(u - t) > 0.6)) { top.push([t, v]); if (top.length === 12) break; } console.log("the twelve loudest places (80 ms):", top.map(([t, v]) => `${t.toFixed(2)} (shot ${sh(t)}) ${v.toFixed(1)}`).join("  ")); }
if (process.env.TABLE) console.log(rows.sort((a, b) => parseFloat(a[1]) - parseFloat(b[1])).map((r) => r.join(" ")).join("\n"));
