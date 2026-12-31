// Sound mix for "Rumpelstiltskin": voices + the score (sound/score.py) + real effects -> mix at the board's 1x clock, stereo. (Pattern: ../frau-trude/ft-mix.mjs)
// REBUILD after a new timing, from the repo root: python3 storyboards/series/legend/rumpelstiltskin/make-timing.py; python3 .../sound/score.py; node .../rs-mix.mjs [out.wav]
// Every position comes from timing.json. THE SPINNING WHEEL is the sound of the story: it runs in 10, softly under 12, 13, 18 and 28, never in 23; it stands still in 43. Straw slides whenever he moves.
// Buses: vo | wet (the room round R, G, K, X) | mus | solo (winds, fiddle: "solo" stem) | her (= him: straw, the scream, his humming) | re (effects) | bed (wind, wheel, fire).
// Sfx are set by PEAK (dBFS), beds by MEAN, voices by loudness (LUFS), all measured. REUSE=1 keeps the stems, TABLE=1 prints every sound.
import { readFileSync, writeFileSync, mkdirSync, existsSync, statSync } from "node:fs";
import { execFileSync, spawnSync } from "node:child_process";
import { dirname } from "node:path";
import { shelf } from "../../../../tools/sound/shelf.mjs";
const D = new URL(".", import.meta.url).pathname, ROOT = D + "../../../../";
process.chdir(ROOT);
const J = (p) => JSON.parse(readFileSync(D + p, "utf8")), TJ = J("timing.json"), ROUGH = process.env.ROUGH === "1", SC = ROUGH ? null : J("sound/score.json"), FI = J("sound/fx.json"), Q = TJ.cues;
if (SC && (JSON.stringify(SC.cues) !== JSON.stringify(Q) || Math.abs(SC.end - TJ.end) > 1e-6)) throw new Error("score.json belongs to another timing: run sound/score.py first");
const [mixPath = "/mnt/project-files/videos/folklore-legend/rumpelstiltskin/sound/mix-1x.wav"] = process.argv.slice(2);
mkdirSync(dirname(mixPath), { recursive: true });
const TEST = process.env.VO, TMP = "out/legend-rs/mix", VO = TEST ?? "out/legend-rs/vo"; mkdirSync(TMP, { recursive: true });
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

// ---- voices: all close, full, equally loud. L16 = her own take, two semitones deeper (tools/mkvo.py)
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
// ---- the rooms: a stone hall, light, under the dry voice: G 19 dB, K 17, R 15, X (his copy of her voice, out of the cradle) 9 dB; N none
const IR = `${TMP}/room.wav`; ff("-f", "lavfi", "-i", "anoisesrc=c=white:r=44100:seed=11:a=0.5:d=0.32", "-af", "highpass=f=300,lowpass=f=4200,volume='if(lt(t,0.006),0,exp(-15*t))':eval=frame", "-ac", "1", IR);
BUS = "wet"; for (const id of REAL) { const u = { G: 19, K: 17, R: 15, X: 9 }[LINE[id].spk]; if (!u) continue; const w = `${TMP}/wet-${id}.wav`; ff("-i", TAKE(id), "-i", IR, "-filter_complex", `[0:a]aformat=channel_layouts=mono,aresample=44100,${CH[id]}apad=pad_dur=0.5[d];[d][1:a]afir=dry=1:wet=1:gtype=gn[o]`, "-map", "[o]", "-ar", "44100", "-c:a", "pcm_f32le", w); add(w, LINE[id].at, `volume=${(-19 + EVEN[id] - u - lufs(w, "")).toFixed(2)}dB`, 0); }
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
const on = (id, t, db, len, o = {}) => one(id, t, db, len, { on: true, fi: o.fi ?? 0.008, fo: o.fo ?? Math.min(0.15, len / 3), pre: (o.r ? rate(o.r) : "") + (o.pre ?? ""), p: o.p ?? 0, take: o.take ?? 0, stop: o.stop ?? 0 });   // t = where the slice begins
const at = (id, t, db, len, o = {}) => one(id, t, db, len, { fo: o.fo ?? 0.2, fi: o.fi ?? 0, pre: (o.r ? rate(o.r) : "") + (o.pre ?? ""), p: o.p ?? 0, take: o.take ?? 0, stop: o.stop ?? 0 });   // t = its loudest rise
const bus_ = (b, f_) => { const k = BUS; to(b); f_(); to(k); };
const STEP = (t, db, k, o = {}) => at("iz-barestep", t, db, 0.4, { take: k % 3, fo: 0.15, ...o });                       // her bare feet on stone
const BOOT = (t, db, k, o = {}) => { at("bs-steps", t, db, 0.3, { take: k % 8, r: 0.85, fo: 0.12, ...o }); at("heavy-stair", t, db - 7, 0.4, { take: k % 8, r: 0.75, pre: "lowpass=f=1500,", ...o }); };   // the king's boots
const air = (a, b, db, o = {}) => bus_("bed", () => bed(o.src ?? [["winter-wind", 0], ["winter-wind", 1]], a, b, db, { pre: "highpass=f=120,lowpass=f=2500,", fi: 0.02, fo: 0.02, ...o }));
// HE: straw that slides, dry stalks that tick. Two layers: a body over straw mats and steps in dry grass, both slowed a little
const STRAW = (t, db, len, k = 0, o = {}) => bus_("her", () => { on("jg-tatami", t, db, len, { take: k % 2, r: 0.8, fi: Math.min(0.15, len / 3), fo: Math.min(0.4, len / 2), pre: "highpass=f=260,", ...o }); on("dry-rustle", t + 0.02, db - 4, len, { take: k % 3, r: 1.15, fi: Math.min(0.08, len / 4), fo: Math.min(0.3, len / 2), pre: "highpass=f=500,", ...o }); });
const TICK = (t, db, k = 0, o = {}) => bus_("her", () => at("re-bamboo-snap", t, db, 0.25, { take: k % 3, r: 1.3, pre: "highpass=f=700,", fo: 0.1, ...o }));
// THE SPINNING WHEEL: a treadle that knocks softly, an axle that creaks once a turn, spokes that hum past as wind
const WHEEL = (a, b, db, turn, o = {}) => { bus_("bed", () => { const g = `highpass=f=260,lowpass=f=${o.lp ?? 2600},volume='0.45+0.55*pow(abs(sin(PI*t/${(turn / 2).toFixed(3)})),2)':eval=frame,`; bed([["wind-whistle", 0], ["winter-wind", 0]], a, b, db - 15, { pre: g, fi: o.fi ?? 0.08, fo: o.fo ?? 0.08, p: o.p ?? 0 }); });
  let i = 0; for (let t = a + 0.03; t < b - 0.08; t += turn, i++) { const q = i ? 1 : 0; on("bs-chair", t, db - 1, Math.min(turn * 0.9, 0.55, b - t), { take: i % 4, r: 1.7, pre: `highpass=f=300,lowpass=f=${o.lp ?? 3800},`, fi: 0.03, fo: 0.15, p: o.p ?? 0 }); at("taps-wood", t + turn * 0.5, db - 4, 0.12, { take: 0, r: 0.75, pre: "lowpass=f=2200,", p: o.p ?? 0 }); at("thump-wood", t + 0.01, db - 5 + q, 0.16, { take: i % 2, r: 1.3, pre: "lowpass=f=1200,", p: o.p ?? 0 }); } };
const CRADLE = (t, db, k, o = {}) => { on("bs-chair", t, db, 0.8, { take: k % 4, r: 0.95, fi: 0.05, fo: 0.3, ...o }); at("thump-wood", t + 0.42, db - 8, 0.2, { take: k % 2, r: 1.1, pre: "lowpass=f=900,", ...o }); };
const BAR = (id, t, db, len, o = {}) => { const f_ = `fx:${id}`; bus_("her", () => on(f_, t, db, len, { fi: 0.02, fo: 0.15, ...o })); };

// ==== 1, 2: night in the stone hall; straw listens; her breath; both fists on the door, she turns
air(0, S(11), -46); STRAW(0.02, -20, 0.9, 0, { p: -0.2, fi: 0.004 }); TICK(Q.look1 + 0.05, -23, 0, { p: -0.2 }); on("hr-sob", 0.35, -25, 0.8, { take: 1, fi: 0.1, fo: 0.3, p: 0.3 }); on("bb-cloth", S(1, 1.0), -28, 0.8, { take: 1, fi: 0.1, p: 0.25 });
[0, 0.17].forEach((d, i) => { at("bus-wood", Q.hammer2 + d, -11 - i, 0.4, { take: i, r: 0.85 }); hit(`fist@${(Q.hammer2 + d).toFixed(1)}`, Q.hammer2 + d); }); on("s2-skirt", Q.turn2, -21, 0.3, { take: 1, fi: 0.02 }); STEP(Q.turn2 + 0.16, -19, 0); STEP(Q.turn2 + 0.5, -21, 1);
// ==== 3, 4: an arm; much later the rest; he brushes his sleeve; the ring
STRAW(Q.arm3, -13, 1.2, 1, { p: -0.35 }); [0.2, 0.42, 0.75].forEach((d, i) => TICK(Q.arm3 + d, -19 - i, i, { p: -0.3 })); STRAW(Q.out3 - 0.05, -9, 1.5, 0); bus_("her", () => on("re-skin-crackle", Q.out3, -15, 1.4, { take: 0, r: 0.9, fi: 0.05, fo: 0.4 })); on("broom-sweep", S(4, 0.05), -24, 0.5, { fi: 0.05, fo: 0.2, r: 1.2 });
on("s2-skirt", S(4, 0.4), -26, 0.3, { take: 2, fi: 0.02, p: 0.3 }); on("cg-iron-ting", Q.glint4, -24, 1.1, { take: 0, r: 1.2, fi: 0.004, fo: 0.8 });
// ==== 5-7: two fingers at her chin; nothing else; then straw, content
STRAW(Q.chin5, -23, 0.7, 1, { r: 0.7 }); TICK(Q.chin5 + 0.5, -27, 1); on("bb-breath", S(5, 0.15), -27, 0.6, { take: 2, fi: 0.08, fo: 0.3, p: 0.2 }); on("s2-skirt", S(6, 0.1), -23, 0.3, { take: 3, fi: 0.02 }); [0.12, 0.3, 0.48].forEach((d, i) => TICK(Q.grow7 + d, -19 - i, i)); STRAW(Q.grow7 + 0.1, -21, 0.7, 0, { r: 0.75 });
// ==== 8, 9: two boots stop outside; the axe is set down on stone
BOOT(S(8, 0.12), -13, 0, { pre: "lowpass=f=1800," }); BOOT(S(8, 0.46), -11, 1, { pre: "lowpass=f=2200," }); at("bs-clang", Q.axe8, -12, 0.6, { take: 1, r: 0.8, fo: 0.4 }); at("thump-wood", Q.axe8 + 0.02, -16, 0.25, { take: 0, r: 0.8 }); hit("axe8", Q.axe8); on("bb-breath", S(9), -24, 0.4, { take: 0, fi: 0.03, fo: 0.15 });
// ==== 10: THE WHEEL, he hums; gold runs off it
WHEEL(S(10), S(11), -15, 0.37); BAR("hum-his", Q.hum10, -13, 2.84, { fo: 0.3 }); STRAW(S(10, 0.3), -21, 2.2, 1, { p: 0.4 }); [0.6, 1.1, 1.5, 1.9, 2.2, 2.5, 2.75].forEach((d, i) => on("coin-jar", S(10, d), -23 + i * 0.8, 0.4, { take: i % 8, r: 1.1, fi: 0.004, fo: 0.25, p: 0.35 }));
// ==== 11: a crown; far bells of a chapel
on("s2-skirt", S(11, 0.1), -24, 0.4, { take: 0, fi: 0.05 }); on("cg-iron-ting", S(11, 0.75), -23, 1.2, { take: 1, r: 0.8, fo: 0.8 }); bus_("bed", () => bed([["birds-bush", 0]], S(11), S(12), -44, { pre: "highpass=f=1500,lowpass=f=6000,", fi: 0.3, fo: 0.3 }));
// ==== 12, 13, 15: the nursery: a cradle rocks, the wheel is there again, very far away
air(S(12), S(17), -47); [0.1, 1.15, 2.2, 3.3, 4.35].forEach((d, i) => { if (S(12, d) < S(14) - 0.6) CRADLE(S(12, d), -20 - (i ? 0 : 1), i); }); WHEEL(F(12, "B"), S(14) - 0.1, -31, 0.62, { lp: 1500, fi: 0.4, fo: 0.3, p: -0.5 }); on("baby-laugh", S(12, 1.35), -23, 0.9, { take: 1, fi: 0.05, fo: 0.3, p: 0.2 }); STRAW(F(12, "B", 0.15), -23, 0.8, 0); STRAW(S(13, 0.1), -21, 1.0, 1); TICK(S(13, 1.5), -25, 2);
// ==== 14: the last chest: coins
on("s2-skirt", S(14, 0.1), -19, 0.3, { take: 4, fi: 0.02 }); STEP(S(14, 0.12), -17, 0); STEP(S(14, 0.32), -17, 1); at("chest-lid", Q.pour14 - 0.05, -14, 0.5, { r: 1.1, fo: 0.3 }); hit("pour14", Q.pour14, "slow"); for (let i = 0; i < 15; i++) at("coin-jar", Q.pour14 + 0.06 + i * 0.075 + 0.03 * rnd(), -15 - 0.35 * i, 0.4, { take: i % 8, r: 0.85 + 0.3 * rnd(), fo: 0.2, p: -0.3 + 0.6 * rnd() }); on("coin-wood", Q.pour14 + 0.75, -17, 0.75, { take: 1, fi: 0.02, fo: 0.3 });
[0.2, 0.33, 0.5].forEach((d, i) => at("coin-jar", S(15, d), -19 - i, 0.35, { take: i + 2, r: 0.9, p: 0.3 })); STRAW(S(15, 0.15), -20, 0.9, 0, { p: 0.3 }); on("sniff", Q.smell15 + 0.9, -24, 0.5, { take: 2, r: 0.75, fi: 0.05, fo: 0.2 }); CRADLE(S(15, 1.9), -24, 2);
// ==== 16: a tear on a straw finger; one, two, three
STRAW(Q.wipe16, -23, 0.6, 1); Q.fing16.slice(0, 1).concat([Q.fing16[0] + 0.24, Q.fing16[0] + 0.48]).forEach((t, i) => { TICK(t, -14, i); hit(`finger ${i + 1}`, t, "slow"); }); on("cg-cry-far", F(16, "B", 0.4), -30, 1.4, { take: 2, fi: 0.3, fo: 0.5, p: 0.2 }); STRAW(S(17) - 0.55, -22, 0.5, 0);
// ==== 17, 18: she sings; the cradle; then the cradle says it again
air(S(17), S(22), -45, { src: [["winter-wind", 1], ["wind-chimney", 0]] }); BUS = "re"; on("fx:hum-her", Q.hum17, -13, 1.6, { fi: 0.04, fo: 0.2 }); CRADLE(S(17, 1.7), -25, 0, { p: 0.4 }); CRADLE(S(17, 2.8), -25, 1, { p: 0.4 });
CRADLE(Q.rock18, -15, 2, { p: 0.4 }); CRADLE(Q.rock18 + 1.05, -14, 3, { p: 0.4 }); CRADLE(Q.rock18 + 2.1, -13, 0, { p: 0.4 }); WHEEL(S(18, 1.6), S(19), -32, 0.62, { lp: 1200, fi: 0.5, p: 0.5 }); on("bb-breath", V0("L16") + 0.3, -26, 0.6, { take: 1, fi: 0.05, fo: 0.3, p: -0.2 }); STRAW(S(18, 2.2), -25, 0.7, 1, { p: 0.5 });
// ==== 19, 20: her candle; he lies folded in the cradle; no; down between the boards
on("iz-flame", Q.lift19, -24, 0.9, { take: 0, fi: 0.05, fo: 0.4, p: -0.3 }); STRAW(F(19, "B") - 0.02, -10, 0.9, 0, { fi: 0.004 }); on("gasp", F(19, "B", 0.12), -19, 0.6, { take: 1, fi: 0.02, fo: 0.3, p: -0.3 }); on("kr-basket-creak", F(19, "B", 0.6), -20, 1.6, { take: 1, fi: 0.1, fo: 0.5 });
Q.close20.forEach((t, i) => STEP(t - 0.2, -17, i)); [0.02, 0.2].forEach((d, i) => TICK(V0("L19") + d, -20, i)); STRAW(Q.sink20, -14, S(21) - Q.sink20 + 0.35, 1, { fi: 0.05 }); on("wood-voice", Q.sink20 + 0.05, -25, 0.6, { take: 2, r: 0.7, pre: "lowpass=f=1800,", fi: 0.1, fo: 0.3 });
// ==== 21, 22: the bed; a small hand. 23, 24: only the room, her breath that stops, cloth, and straw
at("vl-key-lock", S(21, 0.02), -24, 0.4, { take: 2, p: -0.6, pre: "lowpass=f=2600," }); on("mp-rustle", S(21, 0.25), -21, 1.2, { take: 0, fi: 0.1, fo: 0.4 }); on("s2-sleep", S(21, 0.4), -31, 2.0, { take: 0, fi: 0.2, fo: 0.4, p: 0.4 }); on("s2-sheet", Q.grab21, -19, 0.6, { take: 1, fi: 0.05, fo: 0.2 });
on("iz-handlaid", S(22, 0.12), -22, 0.8, { take: 0, fi: 0.05 }); air(S(22), S(25), -50, { fi: 0.6 }); on("s2-sleep", Q.eyes23, -22, 1.3, { take: 1, fi: 0.05, fo: 0.4, p: 0.4 }); on("bb-breath", Q.down23 + 0.15, -21, 0.9, { take: 3, fi: 0.05, fo: 0.2, p: -0.2 }); on("mp-fringe", Q.down23 + 0.9, -27, 0.9, { take: 1, fi: 0.2, fo: 0.3, p: 0.3 });
STRAW(Q.rise24 + 0.05, -18, 1.1, 0, { r: 0.65, p: 0.3 }); [0.25, 0.55, 0.95].forEach((d, i) => TICK(Q.rise24 + d, -23 - i, i, { p: 0.3 }));
// ==== 25, 26: she screams, throws the blanket off; he sinks under the bed, one finger waves
on("re-gasp", S(25), -9, 0.5, { take: 1, fi: 0.004, fo: 0.2 }); on("cloth-flap", Q.tear25 + 0.05, -9, 0.7, { fi: 0.01, fo: 0.3 }); on("mp-rustle", Q.tear25 + 0.35, -15, 1.0, { take: 2, fi: 0.03, fo: 0.3 }); hit("tear25", Q.tear25, "slow"); on("baby-cry", S(25, 0.5), -21, S(27) - S(25, 0.6), { take: 0, fi: 0.2, fo: 0.3, p: 0.3 }); on("breath-scared", S(26, 0.05), -24, 1.6, { take: 0, fi: 0.1, fo: 0.3 }); air(S(25), S(27), -46);
STRAW(Q.sink26, -16, S(27) - Q.sink26, 1); [0.2, 0.45, 0.7].forEach((d, i) => TICK(Q.sink26 + d, -21, i));
// ==== 27: the king comes home, whistling; boots on the table; day outside
bus_("re", () => on("fx:whistle", Q.whistle27, -15, 1.25, { fi: 0.01, fo: 0.2, p: 0.15 })); at("chair-drag", S(27, 0.3), -24, 0.5, { r: 1.1, fo: 0.2 }); [0.72, 0.9].forEach((d, i) => { at("vl-platform-step", S(27, d), -13 - i, 0.3, { take: i, r: 0.9 }); }); hit("boots27", S(27, 0.72)); const FIRE = (a, b, db, o = {}) => bus_("bed", () => bed([["fire-crackle", 0], ["fire-crackle", 1]], a, b, db, { pre: "highpass=f=90,", fi: 0.02, fo: 0.02, ...o })); FIRE(S(27), S(28), -40); FIRE(S(29), S(32), -42);
// ==== 28: THE FIRE IN THE FOREST: a big fire, one straw foot stamps, straw flies; the wheel's knock under it
bus_("bed", () => bed([["fire-big", 0], ["fire-big", 1]], S(28), S(29), -29, { pre: "highpass=f=70,", fi: 0.02, fo: 0.02 })); on("fire-whoosh", S(28), -14, 1.4, { r: 0.85, fi: 0.01, fo: 0.6 }); Q.stamp28.forEach((t, i) => { at("mortar-thud", t, -10, 0.45, { take: i % 4, r: 1.1, fo: 0.25 }); at("branch-crack", t + 0.01, -20, 0.3, { take: i % 2, r: 1.2 }); hit(`stamp ${i + 1}`, t); STRAW(t - 0.3, -17, 0.45, i); }); on("owl-hoot", S(28, 1.9), -31, 1.4, { take: 1, fi: 0.1, fo: 0.4, p: -0.6 });
// ==== 29-31: a jug, set down too carefully; a slap on the thigh; wine over the edge
at("spoon-cup", S(29, 0.32), -25, 0.3, { r: 0.6, pre: "lowpass=f=3000,", p: 0.3 }); at("bony-clap", Q.slap30, -13, 0.4, { take: 1, r: 0.75, pre: "lowpass=f=2600," }); hit("slap30", Q.slap30); on("heartbeat", F(30, "B", 0.25), -18, 0.8, { take: 0 }); on("heartbeat", F(30, "B", 0.95), -17, 0.8, { take: 0 });
on("stream", S(31, 0.2), -21, S(32) - S(31, 0.6), { take: 1, r: 1.25, pre: "highpass=f=350,", fi: 0.08, fo: 0.3, p: 0.1 }); [0.05, 0.3, 0.5, 0.75].forEach((d, i) => at("drip", Q.spill31 + d, -17 - i, 0.25, { take: i, r: 1.1 }));
// ==== 32-34: the third night: the window stands open; he bows; the baby; be quick
air(S(32), S(37), -41, { src: [["winter-wind", 0], ["wind-window", 0]] }); on("bs-creak", S(32, 0.05), -20, 1.0, { take: 1, fi: 0.05, fo: 0.4, p: 0.4 }); STRAW(Q.bow32, -17, 1.0, 1, { p: 0.35 }); on("s2-happy", F(32, "B", 1.55), -28, 0.45, { take: 1, p: 0.3 }); STEP(S(33, 0.35), -20, 1); STEP(S(33, 0.95), -20, 2); on("bs-sob", V0("L31") - 0.12, -23, 0.5, { take: 2, fi: 0.03, fo: 0.2 }); on("sniff", VE("L31") + 0.02, -26, 0.4, { take: 4, fi: 0.03 });
STRAW(Q.give34 - 0.35, -19, 1.1, 0); on("mp-rustle", Q.give34, -20, 0.9, { take: 1, fi: 0.1, fo: 0.3 }); TICK(S(34, 1.6), -25, 1, { p: 0.3 });
// ==== 35: one step back. 36: nothing; one stalk; then he tears
STEP(Q.step35, -17, 0); on("s2-skirt", Q.step35 + 0.04, -25, 0.3, { take: 5 }); TICK(Q.fall36 - 0.1, -20, 0); TICK(Q.fall36 + 0.12, -17, 1, { p: 0.15 }); TICK(Q.fall36 + 0.26, -14, 2, { p: -0.15 });
{ const t = Q.scream36, L = S(37) - t; hit("scream36", t, "her"); bus_("her", () => { on("tk-thatch-tear", t, -6, L + 0.2, { take: 0, r: 0.8, fi: 0.003, fo: 0.4 }); on("s2-tear", t, -7, 1.2, { take: 1, r: 0.75, fi: 0.003, fo: 0.4 }); on("tk-thatch-tear", t + 1.2, -7, L - 1.0, { take: 1, r: 0.7, fi: 0.02, fo: 0.3 }); on("cloth-tear", t + 0.7, -9, 1.6, { take: 1, r: 0.85, fi: 0.02, fo: 0.5 });
  on("iz-scream", t + 0.05, -8, L + 0.25, { take: 1, r: 0.92, fi: 0.02, fo: 0.45 }); on("witch-shriek", t + 0.5, -12, 2.0, { take: 0, r: 0.8, fi: 0.05, fo: 0.6 }); on("tk-shriek", t + 1.35, -9, 1.5, { take: 2, r: 0.75, fi: 0.03, fo: 0.4 }); }); on("wind-gust", t + 0.1, -13, L + 0.4, { r: 1.1, fi: 0.05, fo: 0.6 }); on("baby-cry", t + 0.6, -22, L - 0.6, { take: 2, fi: 0.2, fo: 0.2, p: -0.4 }); for (let i = 0; i < 9; i++) TICK(t + 0.2 + i * 0.24 + 0.08 * rnd(), -13 - 0.4 * i, i, { p: -0.6 + 1.2 * rnd() }); }
// ==== 37: small feet of straw run away over the fields, quieter; the night wind; then birds, and it is day
for (let i = 0; i < 9; i++) bus_("her", () => at("step-grass", Q.run37 + i * 0.19, -15 - 2 * i, 0.22, { take: i % 8, r: 1.1, p: 0.2 + 0.05 * i, pre: `lowpass=f=${5200 - 420 * i},` })); air(S(37), S(38), -43); bus_("bed", () => { bed([["cl-morning", 0]], Q.dawn37, S(38), -33, { fi: 0.9, fo: 0.02 }); bed([["cl-morning", 0]], S(38), S(39), -39, { fi: 0.02, fo: 0.02 }); }); on("rooster-real", Q.dawn37 + 0.35, -27, 1.6, { take: 0, pre: "lowpass=f=2600,", p: 0.5, fo: 0.5 }); on("s2-skirt", S(37, 0.1), -22, 0.4, { take: 2, fi: 0.02 });
// ==== 38: one coin
at("chest-lid", Q.turn38 - 0.1, -17, 0.4, { r: 1.2 }); at("coin-wood", Q.turn38 + 0.15, -12, 1.9, { take: 0, fo: 0.5 }); hit("coin38", Q.turn38 + 0.15); STRAW(S(38, 1.9), -27, 0.4, 1);
// ==== 39: the big door; straw up to the ceiling; he whistles
air(S(39), DUR, -46); bus_("re", () => on("fx:whistle-door", Q.whistle39, -20, 1.8, { fi: 0.01, fo: 0.2, p: 0.2 })); at("bs-latch", Q.open39 - 0.08, -15, 0.4, { take: 1 }); on("wood-door-creak", Q.open39, -15, 1.7, { take: 1, r: 0.72, fi: 0.03, fo: 0.4 }); BOOT(S(39, 0.7), -20, 2); BOOT(S(39, 1.25), -20, 3); STRAW(S(39, 0.9), -20, 1.0, 0, { p: 0.2 }); STRAW(S(39, 1.35), -24, 0.6, 1, { p: -0.3 });
// ==== 40: her knees in the straw. 41: one stalk slides down. 42: both arms to the elbows
at("door-slam", S(40, 0.5), -17, 1.0, { r: 0.85, p: -0.4 }); BOOT(VE("L35") - 0.85, -23, 1); BOOT(VE("L35") - 0.3, -21, 2); at("sack-thump", Q.kneel40 + 0.15, -19, 0.4, { take: 1, r: 1.1 }); on("run-wet-grass", Q.kneel40 + 0.12, -23, 0.5, { fi: 0.02 }); STRAW(Q.kneel40 + 0.15, -20, 0.7, 1); on("bb-breath", VE("L37") + 0.1, -27, 0.5, { take: 2, fi: 0.05, fo: 0.2 });
on("dry-rustle", Q.slide41, -21, 0.7, { take: 1, r: 1.3, pre: "highpass=f=700,", fi: 0.03, fo: 0.3 }); TICK(Q.slide41 + 0.05, -25, 1);
{ let t = Q.dig42 - 0.08, i = 0; while (t < S(43) - 0.1) { STRAW(t, -11 - (i % 2), Math.min(0.42, S(43) - t), i, { fi: 0.02, p: i % 2 ? 0.3 : -0.3 }); t += 0.27; i++; } } on("breath-panic", S(42), -21, S(43) - S(42), { take: 1, fi: 0.05, fo: 0.05 });
// ==== 43 = 1: a thumb on a cheek; the child laughs; the key turns, once; the wheel stands still
on("bb-cloth", S(43, 0.7), -29, 0.6, { take: 1, fi: 0.1 }); on("baby-laugh", VE("L39") + 0.06, -21, 0.75, { take: 2, fi: 0.03, fo: 0.3, p: 0.2 }); at("vl-key-lock", Q.key43, -7, 0.77, { take: 1 }); at("bs-latch", Q.key43 + 0.02, -15, 0.45, { take: 2, r: 0.8 }); hit("key43", Q.key43); on("hr-sob", Q.key43 + 0.55, -29, 0.9, { take: 2, fi: 0.2, fo: 0.4, p: -0.2 });

// ---- the score
for (const k of ["orch", "drum", "pluck"]) { BUS = "mus"; add(`${D}sound/${k}.ogg`, 0, `volume=${(1 / SC.scale[k]).toFixed(4)}`, "st"); } BUS = "solo"; add(`${D}sound/solo.ogg`, 0, `volume=${(1 / SC.scale.solo).toFixed(4)}`, "st");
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
// THE MUSIC UNDER THE VOICES: one gain per line, so that the music (strings, drum, plucks and box together, loudness-weighted) lies MUSDB under THIS voice; between two lines it comes back to the score's own level. L22 and L33 stand alone.
const MUSDB = 8.3, LOW = {}, mixdown = (...n) => { const p = `${TMP}/sum.wav`; ff(...n.flatMap((b) => ["-i", `${TMP}/${b}.wav`]), "-filter_complex", `amix=inputs=${n.length}:normalize=0[o]`, "-map", "[o]", ...O, p); return p; };
const kvo = pcm(`${TMP}/vo.wav`, KW), kmu = pcm(mixdown("mus", "solo"), KW);
const MG = Object.fromEntries(ORDER.map((id) => [id, Math.max(-14, Math.min(9, over(kvo, id) - (LOW[id] ?? MUSDB) - over(kmu, id)))]));
// a long line goes sentence by sentence: half of the way to its own level, so that a march may still grow under it.  Between two lines the music comes forward by up to 4.5 dB; into the cut after the name (9 -> 10) by 9
const PARTS = ORDER.flatMap((id) => { const l = TJ.lines[id], o = []; let c = null; for (const [w, a, b] of l.words) { c ? (c[1] = b) : (c = [a, b]); if (/[.?!]$/.test(w)) { o.push(c); c = null; } } if (c) o.push(c);
  if (l.voEnd - l.at < 5 || LOW[id]) return [[id, l.voiced[0][0], l.voEnd, MG[id]]]; const g = o.map(([a, b]) => MG[id] + 0.5 * Math.max(-8, Math.min(8, rms(kvo, a, b) - MUSDB - rms(kmu, a, b) - MG[id]))), sum = (q) => o.reduce((s, [a, b], i) => s + (b - a) * 10 ** ((rms(kmu, a, b) + g[i] + q) / 10), 0) / o.reduce((s, [a, b]) => s + b - a, 0), fix = over(kvo, id) - MUSDB - 10 * Math.log10(sum(0));
  return o.map(([a, b], i) => [id, a, b, g[i] + fix]); });
const KEYS = [[0, 0]]; PARTS.forEach(([id, a, b, g], i) => { const n = PARTS[i + 1], a2 = n ? n[1] : DUR; KEYS.push([Math.max(0.02, a - 0.04), g], [b + 0.04, g]); if (a2 - b > 0.4 && (!n || n[0] !== id)) { const u = Math.min(2, Math.max(g, n ? n[3] : -6) + 4.5); KEYS.push([b + 0.2, u], [a2 - 0.16, u]); } });
KEYS[0][1] = PARTS[0][3] + 3; KEYS.sort((x, y) => x[0] - y[0]);
const gainAt = (t) => { let j = KEYS.findIndex((q) => q[0] > t); if (j < 0) return KEYS.at(-1)[1]; if (!j) return KEYS[0][1]; const [a, u] = KEYS[j - 1], [b, v] = KEYS[j]; return u + ((v - u) * (t - a)) / Math.max(1e-6, b - a); };
for (const b of ["mus", "solo"]) { const x = pcm(`${TMP}/${b}.wav`, [], 44100, 2); for (let i = 0; i < x.length / 2; i += 32) { const g = lin(gainAt(i / 44100)); for (let q = i; q < Math.min(x.length / 2, i + 32); q++) { x[2 * q] *= g; x[2 * q + 1] *= g; } } const p = `${TMP}/${b}-l.f32`; writeFileSync(p, Buffer.from(x.buffer)); ff("-f", "f32le", "-ar", "44100", "-ac", "2", "-i", p, ...O, `${TMP}/${b}-l.wav`); }
// the carve: under each line the band 0.9 to 5 kHz of everything else steps back, by as much as THIS line needs; a word that a blow falls on gets its own share (measured, up to seven rounds); above and below a third of it. While G speaks everything steps back 2 dB more.
const EXTRA = Object.fromEntries(ORDER.map((id) => [id, 2])), WX = {}, rest = `${TMP}/rest.wav`;
const dipAt = (a, b, d, x, y) => `(1-${(1 - lin(-d)).toFixed(4)}*min(clip((t-${Math.max(0, a - x).toFixed(3)})/${(x * 0.8).toFixed(3)},0,1),clip((${(b + y).toFixed(3)}-t)/${(y * 0.8).toFixed(3)},0,1)))`;
const duck = (part) => `volume='${[...ORDER.flatMap((id) => TJ.lines[id].voiced.reduce((o, [a, b]) => { const l = o.at(-1); if (l && a - l[1] < 0.3) l[1] = b; else o.push([a, b]); return o; }, []).map(([a, b]) => dipAt(a, b, EXTRA[id] * part, 0.06, 0.08))), ...Object.values(WX).map(([a, b, d]) => dipAt(a, b, d * part, 0.025, 0.025))].join("*")}':eval=frame`;
const carve = (n) => `asetnsamples=128,acrossover=split=900 5000:order=4th[${n}1][${n}2][${n}3];[${n}2]${duck(1)}[${n}4];[${n}1]${duck(0.33)}[${n}5];[${n}3]${duck(0.33)}[${n}6];[${n}5][${n}4][${n}6]amix=inputs=3:normalize=0`;
const GDIP = `volume='${ORDER.filter((id) => LINE[id].spk === "X").map((id) => dipAt(V0(id), VE(id), 2, 0.12, 0.2)).join("*") || 1}':eval=frame`;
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
