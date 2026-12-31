// Sound mix for "The Year Walk" (new story): voices + the score (sound/score.py) + real effects -> mix at the board's 1x clock, stereo. (Pattern: ../satori/sa-mix.mjs)
// REBUILD after a new timing, from the repo root: python3 storyboards/series/legend/year-walk-2/make-timing.py; /tmp/vv/bin/python3 .../sound/score.py; node .../es-mix.mjs [out.wav]
// Every position comes from timing.json. SCRATCHING IN WOOD is the sound of the story: only the letters make it. Grandma has no breath: under her lines the beds are gone (HUSH).
// Buses: vo | wet (the church round the voices) | mus | solo (fiddle, cello) | her (= the wood: scratching, benches) | re (effects) | bed (wind outside, the church at night).
// Sfx are set by PEAK (dBFS), beds by MEAN, voices by loudness (LUFS), all measured. REUSE=1 keeps the stems, TABLE=1 prints every sound.
import { readFileSync, writeFileSync, mkdirSync, existsSync, statSync } from "node:fs";
import { execFileSync, spawnSync } from "node:child_process";
import { dirname } from "node:path";
import { shelf } from "../../../../tools/sound/shelf.mjs";
const D = new URL(".", import.meta.url).pathname, ROOT = D + "../../../../";
process.chdir(ROOT);
const J = (p) => JSON.parse(readFileSync(D + p, "utf8")), TJ = J("timing.json"), ROUGH = process.env.ROUGH === "1", SC = ROUGH ? null : J("sound/score.json"), Q = TJ.cues;
if (SC && (JSON.stringify(SC.cues) !== JSON.stringify(Q) || Math.abs(SC.end - TJ.end) > 1e-6)) throw new Error("score.json belongs to another timing: run sound/score.py first");
const [mixPath = "/mnt/project-files/videos/folklore-legend/year-walk-redo/sound/mix-1x.wav"] = process.argv.slice(2);
mkdirSync(dirname(mixPath), { recursive: true });
const TEST = process.env.VO, TMP = "out/legend-es/mix", VO = TEST ?? "out/legend-es/vo"; mkdirSync(TMP, { recursive: true });
const END_ = () => TJ.end, DUR = TJ.end, SH = {}; for (const s of TJ.shots) SH[s.shot] = s;
const S = (n, s = 0) => SH[n].t0 + s, E = (n, s = 0) => SH[n].t1 + s;
const F = (n, k, s = 0) => { const f = SH[n].framings?.find((f) => f[0] === k); if (!f) throw new Error(`shot ${n}: no framing ${k}`); return f[1] + s; };
const V0 = (id, s = 0) => TJ.lines[id].voiced[0][0] + s, VE = (id, s = 0) => TJ.lines[id].voEnd + s;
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

// ---- voices: all close, full, equally loud. 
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
// ---- the room: a small wooden church, a little longer than a hut, 17 to 21 dB under the dry voice; the narrator has none; Grandma a little less: she is always right beside us
const IR = `${TMP}/room.wav`; ff("-f", "lavfi", "-i", "anoisesrc=c=white:r=44100:seed=11:a=0.5:d=0.9", "-af", "highpass=f=260,lowpass=f=3600,volume='if(lt(t,0.012),0,exp(-6*t))':eval=frame", "-ac", "1", IR);
BUS = "wet"; for (const id of REAL) { const u = { G: 21, E: 18, B: 17, A: 15 }[LINE[id].spk]; if (!u) continue; const w = `${TMP}/wet-${id}.wav`; ff("-i", TAKE(id), "-i", IR, "-filter_complex", `[0:a]aformat=channel_layouts=mono,aresample=44100,${CH[id]}apad=pad_dur=0.9[d];[d][1:a]afir=dry=1:wet=1:gtype=gn[o]`, "-map", "[o]", "-ar", "44100", "-c:a", "pcm_f32le", w); add(w, LINE[id].at, `volume=${(-19 + EVEN[id] - u - lufs(w, "")).toFixed(2)}dB`, 0); }
const speech = ORDER.flatMap((id) => TJ.lines[id].voiced.map(([a, b]) => [a, b])).reduce((o, [a, b]) => { const l = o.at(-1); if (l && a - l[1] < 0.45) l[1] = Math.max(l[1], b); else o.push([a, b]); return o; }, []);
const to = (b) => { BUS = b; }; to("re");
const src = (id, take) => shelf(id, take);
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
const WIND = (a, b, db, o = {}) => bus_("bed", () => bed([["winter-wind", 0], ["kr-wind-door", 0], ["winter-wind", 1], ["kr-wind-door", 1]], a, b, db, { pre: `highpass=f=110,lowpass=f=${o.lp ?? 1200},`, fi: o.fi ?? 0.06, fo: o.fo ?? 0.06, p: o.p ?? 0 }));
// THE LETTERS: one stroke = nails and a claw dragged through old wood, slowed down, with a splinter that breaks at its end
let sk = 0; const STROKE = (t, len, db, o = {}) => bus_("her", () => { const k = sk++, p = o.p ?? 0.05;
  on("mp-scratch", t, db, len, { take: k % 4, r: 0.72 + 0.05 * (k % 3), fi: 0.012, fo: Math.min(0.12, len / 3), p, pre: "highpass=f=170,lowpass=f=5200," }); on("bs-nails-wood", t + 0.02, db - 3, len, { take: (k + 1) % 4, r: 0.8, fi: 0.02, fo: Math.min(0.12, len / 3), p, pre: "highpass=f=240,lowpass=f=6000," });
  on("ho-peg", t, db - 7, len + 0.1, { take: k % 4, r: 0.7, fi: 0.03, fo: 0.12, p }); on("branch-snap", t + len - 0.05, db - 7, 0.16, { take: 1 + (k % 2), r: 1.5, fo: 0.1, p }); });
const LETTER = (t, ls, db, o) => { let u = t; for (const l of ls) { STROKE(u, l, db, o); u += l + 0.05; } };
const ICE = (t, db, k = 0, o = {}) => at("yo-ice-creak", t, db, o.len ?? 0.5, { take: k % 7, r: o.r ?? 1.05, pre: "highpass=f=130,", fo: 0.25, p: o.p ?? 0 });
const FROST = (t, db, len, k = 0, o = {}) => on("yo-frost", t, db, len, { take: k % 3, fi: 0.05, fo: Math.min(0.4, len / 2), pre: "highpass=f=400,", ...o });
const PAT = (ts, db, o = {}) => ts.forEach((t, i) => { at("thump-wood", t, db - i, 0.22, { take: i % 2, r: 1.12, pre: "highpass=f=90,lowpass=f=2400,", fo: 0.12, p: o.p ?? -0.1 }); at("sd-ice", t + 0.004, db - 8, 0.25, { take: i % 4, r: 1.2, pre: "highpass=f=300,", fo: 0.15, p: o.p ?? -0.1 }); });
const BENCH = (t, db, len, k = 0, o = {}) => bus_("her", () => { on("chair-drag", t, db, len, { r: 0.55 + 0.04 * (k % 4), fi: 0.03, fo: Math.min(0.2, len / 3), pre: "highpass=f=70,lowpass=f=2600,", p: o.p ?? 0 }); on("hut-groan", t, db - 3, len + 0.2, { take: k % 2, r: 0.85 + 0.05 * (k % 3), fi: 0.05, fo: Math.min(0.3, len / 2), pre: "highpass=f=70,", p: o.p ?? 0 }); });
const NECKS = (t, db, n = 5, w = 0.35) => { for (let i = 0; i < n; i++) at("s2-neck", t + w * i / n, db - 1.5 * (i % 3), 0.4, { take: i % 6, r: 0.8 + 0.07 * (i % 4), p: -0.6 + 1.2 * ((i * 3) % n) / n, fo: 0.2 }); on("bb-cloth", t, db - 7, w + 0.4, { take: 2, fi: 0.03, fo: 0.3 }); };
const BREATH = (t, db, k = 0, o = {}) => on("bb-breath", t, db, o.len ?? 0.6, { take: k % 3, fi: 0.04, fo: 0.3, p: o.p ?? -0.1 });
const EARTH = (t, db, len, k = 0, o = {}) => on("iz-dust", t, db, len, { take: k % 2, fi: 0.05, fo: Math.min(0.5, len / 2), ...o });

// ==== the beds: the wind outside the wooden walls, only that; the door is open from 26
WIND(0, S(11), -43); WIND(S(11), S(17), -41); WIND(S(17), Q.jerk19, -42); WIND(Q.jerk19, S(26), -46); WIND(S(26), DUR, -36, { lp: 2600, fi: 0.3 });
// ==== 1: a flat hand of ice pats the bench. 2: a cloud of breath; all heads at once
PAT(Q.pat1, -17); BREATH(S(2, 0.05), -29, 0); NECKS(Q.heads2 - 0.02, -14, 7, 0.4); hit("heads2", Q.heads2, "slow"); at("golem-attic-thud", Q.heads2 + 0.01, -19, 0.4, { r: 0.7 });
// ==== 3: the crack runs from the mouth to the ear; a grip like frost. 4: she pulls; pressed down
at("ice-crack-real", Q.crack3 + 0.02, -13, 0.8, { take: 1, r: 1.0, fo: 0.4 }); [0, 0.14, 0.27].forEach((d, i) => ICE(Q.crack3 + 0.08 + d, -17 - i, i)); hit("crack3", Q.crack3, "slow"); at("sd-ice", Q.grip3, -17, 0.3, { take: 1, r: 0.9 }); FROST(Q.grip3 + 0.05, -23, 0.8, 1); on("iz-gasp", Q.grip3 + 0.08, -23, 0.4, { take: 1, p: -0.2 });
on("s2-skirt", S(4, 0.02), -22, 0.4, { take: 0, fi: 0.02 }); BREATH(S(4, 0.75), -27, 1); at("thump-wood", Q.press4, -16, 0.3, { take: 0, r: 0.85, pre: "lowpass=f=1800," }); FROST(Q.press4 + 0.1, -25, 0.8, 2);
// ==== 5: it scratches under her fingers: an E. 6: splinters curl; earth trickles
LETTER(Q.E5, [0.36, 0.17, 0.15, 0.19], -11); hit("E5", Q.E5, "slow"); on("breath-scared", Q.lift5 + 0.1, -30, 0.5, { take: 0, fi: 0.05, fo: 0.25 }); [0.2, 0.75, 1.5, 2.9, 3.6].forEach((d, i) => at("branch-snap", S(6, d), -31 - (i % 2), 0.12, { take: 1, r: 1.7, fo: 0.08, p: 0.2 })); EARTH(S(6, 2.3), -33, 1.6, 0); at("sd-ice", Q.tear6, -27, 0.2, { take: 2, r: 1.5 });
// ==== 7: she strokes a cheek: frost stays; the neck cracks. 8: grey faces; a joint. 
FROST(Q.stroke7, -25, 1.4, 0); at("ice-crack-real", Q.neck7, -18, 0.6, { take: 2, r: 1.1, fo: 0.35 }); ICE(Q.neck7 + 0.12, -22, 3); at("s2-neck", Q.nod8, -24, 0.4, { take: 1, r: 0.8 }); on("ship-groan", S(8, 0.8), -29, 2.4, { fi: 0.5, fo: 0.8, pre: "highpass=f=80," });
// ==== 9: they slide closer together: benches; 10: wool, a finger
Q.slide9.forEach((t, i) => BENCH(t, -20 - i, 0.7, i, { p: i ? 0.35 : -0.35 })); BENCH(F(9, "C") + 0.2, -24, 0.9, 2, { p: -0.2 }); on("lt-root-creak", F(9, "D"), -26, 1.4, { fi: 0.1, fo: 0.5 }); on("bb-cloth", Q.finger10, -24, 0.6, { take: 1, pre: "highpass=f=250," }); on("bs-sob", S(10, 0.05), -33, 0.5, { take: 1, fi: 0.05 });
// ==== 11: out of the mitten; boots; bench after bench; she turns: it stands there. L
on("s2-skirt", Q.rip11 - 0.03, -14, 0.35, { take: 1, fi: 0.004 }); on("iz-gasp", Q.rip11 + 0.05, -20, 0.4, { take: 0, p: 0.1 }); { let i = 0; for (let t = F(11, "B") + 0.02; t < F(11, "C") - 0.1; t += 0.24, i++) at("heavy-stair", t + 0.11, -19 + 0.3 * i, 0.3, { take: i % 8, r: 1.25, p: i % 2 ? 0.1 : -0.1 }); } on("breath-scared", F(11, "B"), -22, 2.0, { take: 1, fi: 0.05, fo: 0.2 });
Q.shut11.forEach((t, i) => { BENCH(t, -17 + 0.6 * i, 0.26, i, { p: i % 2 ? 0.4 : -0.4 }); at("door-slam", t + 0.2, -13 + 0.7 * i, 0.5, { take: i % 3, r: 0.78 + 0.02 * i, fo: 0.3, p: i % 2 ? 0.3 : -0.3 }); hit(`bench11 ${i + 1}`, t + 0.2, "slow"); });
at("golem-attic-thud", Q.turn11, -15, 0.45, { r: 0.7 }); on("iz-gasp", Q.turn11 + 0.1, -22, 0.4, { take: 1 }); PAT(Q.pat11, -17); LETTER(Q.L11, [0.42, 0.24], -11); hit("L11", Q.L11, "slow");
// ==== 12, 13: ice in a beard; he does not look; one crackle under his voice's end. 14: she pats his hand
FROST(S(12, 0.1), -30, 1.0, 1); BREATH(S(12, 0.12), -29, 2); on("re-skin-crackle", F(12, "B"), -28, 1.2, { take: 1, fi: 0.05, fo: 0.5 }); EARTH(VE("L12") + 0.02, -30, 0.7, 1); PAT(Q.pat14, -21, { p: 0.2 }); ICE(Q.pat14[1] + 0.12, -27, 4);
// ==== 15: the rope: it hangs still; high up in the tower the wood knocks once. 16: I
on("ship-groan", S(15, 0.05), -28, 2.2, { fi: 0.2, fo: 0.9, pre: "highpass=f=90,", p: 0.3 }); BREATH(S(15, 0.12), -28, 0); at("chapel-bell", Q.see15 + 1.0, -30, 1.8, { take: 2, r: 0.5, fo: 1.2, p: 0.3, pre: "lowpass=f=1500," }); at("s2-neck", F(16, "B") + 0.05, -27, 0.3, { take: 3, r: 0.8 }); LETTER(Q.I16, [0.5], -10); hit("I16", Q.I16, "slow");
// ==== 17: they lean in from every row: backs, benches, ice. 18: her mouth opens; all mouths; she bites; N, first stroke
[0, 0.35, 0.8, 1.3, 1.8, 2.3, 2.75].forEach((d, i) => { on("lt-root-creak", Q.lean17 + d, -25 + 0.8 * i, 0.8, { r: 0.9 + 0.08 * (i % 3), fi: 0.05, fo: 0.3, p: [-0.6, 0.6, -0.3, 0.4, 0, -0.5, 0.5][i] }); ICE(Q.lean17 + d + 0.2, -26 + 0.6 * i, i, { p: [0.5, -0.5, 0.3, -0.3][i % 4] }); });
on("iz-gasp", Q.open18 - 0.05, -24, 0.4, { take: 1 }); on("re-skin-crackle", Q.open18 + 0.05, -17, 1.4, { take: 0, fi: 0.1, fo: 0.1, stop: Q.bite18 }); on("re-skin-crackle", Q.open18 + 0.3, -18, 1.2, { take: 2, r: 0.8, fi: 0.1, fo: 0.1, stop: Q.bite18, p: 0.4 }); at("teeth-snap", Q.bite18, -24, 0.2, { r: 1.2, fo: 0.1 }); BREATH(Q.bite18 + 0.45, -26, 1); on("s2-skirt", Q.bite18 + 0.35, -30, 0.5, { take: 1, fi: 0.05 }); LETTER(Q.N18, [0.48], -9); hit("N18", Q.N18, "slow");
// ==== 19: the scratching stops; every head: one jerk
STROKE(S(19, 0.02), 0.22, -15); NECKS(Q.jerk19 - 0.01, -9, 9, 0.16); at("golem-attic-thud", Q.jerk19, -11, 0.45, { r: 0.62 }); at("bone-crack", Q.jerk19 + 0.003, -12, 0.35, { take: 1, r: 0.85 }); hit("jerk19", Q.jerk19, "slow");
// ==== 20: up to the eye; second stroke. 21: a flat grey hand
at("s2-neck", Q.tilt20, -24, 0.4, { take: 2, r: 0.75 }); at("ice-crack-real", Q.crack20, -15, 0.8, { take: 1, r: 1.1, fo: 0.4 }); ICE(Q.crack20 + 0.15, -19, 5); LETTER(Q.N20, [0.5], -9); hit("N20", Q.N20, "slow"); on("ship-groan", S(21, 0.1), -31, 3.0, { fi: 0.5, fo: 0.8, pre: "highpass=f=80," }); FROST(Q.look21, -31, 1.2, 2);
// ==== 22: the last stroke goes down, slowly, the whole shot long; two fingers crack like icicles; she strains
{ const a = Q.N22, z = Q.N22b; let t = a, i = 0; while (t < z - 0.25) { const l = Math.min(0.62, z - t); STROKE(t, l, -15 + 5 * (t - a) / (z - a), { p: 0.3 }); t += l + 0.02; i++; } }
Q.bend22.forEach((t, i) => { at("ice-crack-real", t + 0.1, -12, 0.7, { take: i ? 2 : 1, r: 1.25, fo: 0.35 }); at("cg-egg-crack", t + 0.1, -13, 0.3, { take: i, r: 0.85 }); at("bone-crack", t + 0.3, -14, 0.3, { take: i, r: 1.1 }); ICE(t + 0.45, -17, i, { r: 1.2 }); hit(`bend22 ${i + 1}`, t + 0.1, "slow"); }); on("breath-scared", S(22, 1.2), -26, 1.6, { take: 1, fi: 0.1, fo: 0.4, p: -0.2 }); on("heartbeat", S(22, 3.0), -21, 0.9, { take: 1 }); on("heartbeat", S(22, 4.0), -19, 0.9, { take: 1 });
// ==== 23: the stroke stops; her breath; a splinter of her cheek falls: ice on wood, earth behind it
on("iz-gasp", Q.read23, -22, 0.5, { take: 1 }); at("ice-crack-real", Q.off23, -13, 0.8, { take: 0, r: 1.1, fo: 0.4 }); at("sd-ice", Q.splint23 + 0.32, -14, 0.4, { take: 0, r: 1.35, p: 0.2 }); at("cg-egg-crack", Q.splint23 + 0.33, -17, 0.3, { take: 2, r: 1.3, p: 0.2 }); EARTH(Q.splint23 + 0.1, -21, 1.6, 0, { p: 0.2 }); hit("splint23", Q.splint23 + 0.32, "slow");
// ==== 24: cloth and ice slide over the bench; the letters close (wood that goes together), ALMA is cut in one go
BENCH(Q.slide24[0], -21, Q.slide24[1] - Q.slide24[0], 1); on("s2-skirt", Q.slide24[0], -22, 0.9, { take: 0, fi: 0.05, fo: 0.4 }); on("re-bamboo-creak", Q.turn24 - 0.25, -20, 0.3, { take: 4, r: 0.8 }); LETTER(Q.turn24, [0.2, 0.14, 0.16, 0.2, 0.16], -14); hit("turn24", Q.turn24, "slow"); EARTH(Q.turn24 + 0.9, -31, 1.2, 1);
// ==== 25: she pats; all look at her
PAT(Q.pat25, -16); NECKS(Q.look25, -15, 7, 0.3); on("iz-gasp", Q.look25 + 0.6, -25, 0.4, { take: 1 }); on("heartbeat", Q.look25 + 0.75, -20, 0.8, { take: 2 });
// ==== 26: the benches make way, very politely; wind; small boots in snow; a lantern
Q.open26.forEach((t, i) => BENCH(t, -20, 1.2, i + 1, { p: i ? 0.4 : -0.4 })); on("wood-door-creak", S(26, 0.6), -24, 1.8, { take: 1, r: 0.8, fi: 0.1, fo: 0.6 }); on("wind-gust", S(26, 0.3), -21, 2.6, { fi: 0.4, fo: 1.0 }); [0.95, 1.4].forEach((d, i) => at("steps-snow-real", S(26, d), -21, 0.35, { take: 1 + i, r: 1.2 })); at("s2-lid", Q.lift26, -25, 0.25, { take: 1, r: 1.0 }); at("wl-steps", F(26, "B") + 0.12, -24, 0.4, { take: 2, r: 1.3 });
// ==== 27: her hand on his mouth; nothing; then it scratches; the lantern shivers; the door
on("bb-cloth", Q.hand27 - 0.05, -19, 0.4, { take: 1, fi: 0.01 }); on("iz-gasp", Q.hand27 + 0.1, -23, 0.35, { take: 1 }); LETTER(Q.scratch27, [0.42, 0.2, 0.18, 0.24, 0.34], -8); hit("scratch27", Q.scratch27, "slow"); at("door-slam", Q.shut27 + 0.35, -10, 0.9, { take: 0, r: 0.75, fo: 0.6 }); hit("shut27", Q.shut27 + 0.35, "slow");
// ==== 28 = 1: ELIN, in one go; she pats twice. The last sound is one more small crack of ice under the ringing string
LETTER(Q.ELIN28 - 0.05, [0.12, 0.09, 0.09, 0.12, 0.14, 0.1, 0.2, 0.16, 0.18, 0.18], -14); hit("ELIN28", Q.ELIN28, "slow"); PAT(Q.pat28, -17); BREATH(VE("L24") + 0.15, -31, 0); ICE(VE("L24") + 0.55, -21, 2); EARTH(VE("L24") + 0.3, -30, Math.max(0.3, DUR - VE("L24") - 0.35), 0);

// ---- the score
for (const k of ["orch", "drum", "pluck"]) { BUS = "mus"; add(`${D}sound/${k}.ogg`, 0, `volume=${(1 / SC.scale[k]).toFixed(4)}`, "st"); } BUS = "solo"; add(`${D}sound/solo.ogg`, 0, `volume=${(1 / SC.scale.solo).toFixed(4)}`, "st");
BUS = "re";

const k = ins.length / 2, pre = `${TMP}/pre.wav`, O = ["-ar", "44100", "-ac", "2", "-c:a", "pcm_f32le"], END = `atrim=0:${DUR.toFixed(4)},asetpts=PTS-STARTPTS`;
const VOX = ",acompressor=threshold=-18dB:ratio=2.2:attack=5:release=120:makeup=1.2";
const stem = (b, out = `${TMP}/${b}.wav`, only = null) => { const a = bus.map((v, i) => (v === b && (!only || only(ins[2 * i + 1])) ? i : -1)).filter((i) => i >= 0); if (!a.length) { ff("-f", "lavfi", "-t", String(DUR), "-i", "anullsrc=r=44100:cl=stereo", ...O, out); return out; }
  const g = `anullsrc=r=44100:cl=stereo:d=${(DUR + 0.01).toFixed(4)}[z];` + a.map((i) => f[i]).join(";") + ";[z]" + a.map((i) => `[a${i}]`).join("") + `amix=inputs=${a.length + 1}:duration=first:normalize=0:dropout_transition=0` + ({ vo: VOX, bed: ",asetnsamples=256," + HUSHV, her: ",highpass=f=60,asoftclip=type=tanh:threshold=0.95", re: ",highpass=f=32,asoftclip=type=tanh:threshold=0.9" }[b] ?? "") + `,${END}[o]`;
  let n = 0; const map = new Map(a.map((i) => [i, n++])), gg = g.replace(/\[(\d+):a\]/g, (_, i) => `[${map.get(+i)}:a]`), P = `${TMP}/${b}.txt`; writeFileSync(P, gg); ff(...a.flatMap((i) => ["-i", ins[2 * i + 1]]), "-filter_complex_threads", "2", "-filter_complex_script", P, "-map", "[o]", ...O, out); return out; };
// HUSH: the dead have no breath and no air: when Grandma speaks the wind is gone; in 27 everything is
const HUSH = ORDER.filter((id) => LINE[id].spk === "G").map((id) => [Math.max(0, V0(id) - 0.15), VE(id) + 0.1, 14]).concat([[S(27, 0.75), Q.scratch27, 34]]);
const HUSHV = "volume='" + HUSH.map(([a, b, d]) => `(1-${(1 - lin(-d)).toFixed(4)}*min(clip((t-${a.toFixed(3)})/0.12,0,1),clip((${(b + 0.35).toFixed(3)}-t)/0.35,0,1)))`).join("*") + "':eval=frame";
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
// THE MUSIC UNDER THE VOICES: one gain per line, so that the music (strings, drum, plucks and box together, loudness-weighted) lies MUSDB under THIS voice; between two lines it comes back to the score's own level. 
const MUSDB = 8.3, LOW = {}, mixdown = (...n) => { const p = `${TMP}/sum.wav`; ff(...n.flatMap((b) => ["-i", `${TMP}/${b}.wav`]), "-filter_complex", `amix=inputs=${n.length}:normalize=0[o]`, "-map", "[o]", ...O, p); return p; };
const kvo = pcm(`${TMP}/vo.wav`, KW), kmu = pcm(mixdown("mus", "solo"), KW);
const MG = Object.fromEntries(ORDER.map((id) => [id, Math.max(-14, Math.min(9, over(kvo, id) - (LOW[id] ?? MUSDB) - over(kmu, id)))]));
// a long line goes sentence by sentence: half of the way to its own level, so that a march may still grow under it.  Between two lines the music comes forward by up to 4.5 dB; into the cut after the name (9 -> 10) by 9
const PARTS = ORDER.flatMap((id) => { const l = TJ.lines[id], o = []; let c = null; for (const [w, a, b] of l.words) { c ? (c[1] = b) : (c = [a, b]); if (/[.?!]$/.test(w)) { o.push(c); c = null; } } if (c) o.push(c);
  if (l.voEnd - l.at < 5 || LOW[id]) return [[id, l.voiced[0][0], l.voEnd, MG[id]]]; const g = o.map(([a, b]) => MG[id] + 0.5 * Math.max(-8, Math.min(8, rms(kvo, a, b) - MUSDB - rms(kmu, a, b) - MG[id]))), sum = (q) => o.reduce((s, [a, b], i) => s + (b - a) * 10 ** ((rms(kmu, a, b) + g[i] + q) / 10), 0) / o.reduce((s, [a, b]) => s + b - a, 0), fix = over(kvo, id) - MUSDB - 10 * Math.log10(sum(0));
  return o.map(([a, b], i) => [id, a, b, g[i] + fix]); });
const KEYS = [[0, 0]]; PARTS.forEach(([id, a, b, g], i) => { const n = PARTS[i + 1], a2 = n ? n[1] : DUR; KEYS.push([Math.max(0.02, a - 0.04), g], [b + 0.04, g]); if (a2 - b > 0.4 && (!n || n[0] !== id)) { const u = Math.min(1, Math.max(g, n ? n[3] : -6) + 3); KEYS.push([b + 0.2, u], [a2 - 0.16, u]); } });
KEYS[0][1] = PARTS[0][3] + 3; KEYS.sort((x, y) => x[0] - y[0]);
const gainAt = (t) => { let j = KEYS.findIndex((q) => q[0] > t); if (j < 0) return KEYS.at(-1)[1]; if (!j) return KEYS[0][1]; const [a, u] = KEYS[j - 1], [b, v] = KEYS[j]; return u + ((v - u) * (t - a)) / Math.max(1e-6, b - a); };
for (const b of ["mus", "solo"]) { const x = pcm(`${TMP}/${b}.wav`, [], 44100, 2); for (let i = 0; i < x.length / 2; i += 32) { const g = lin(gainAt(i / 44100)); for (let q = i; q < Math.min(x.length / 2, i + 32); q++) { x[2 * q] *= g; x[2 * q + 1] *= g; } } const p = `${TMP}/${b}-l.f32`; writeFileSync(p, Buffer.from(x.buffer)); ff("-f", "f32le", "-ar", "44100", "-ac", "2", "-i", p, ...O, `${TMP}/${b}-l.wav`); }
// the carve: under each line the band 0.9 to 5 kHz of everything else steps back, by as much as THIS line needs; a word that a blow falls on gets its own share (measured, up to seven rounds); above and below a third of it. While G speaks everything steps back 2 dB more.
const EXTRA = Object.fromEntries(ORDER.map((id) => [id, 2])), WX = {}, rest = `${TMP}/rest.wav`;
const dipAt = (a, b, d, x, y) => `(1-${(1 - lin(-d)).toFixed(4)}*min(clip((t-${Math.max(0, a - x).toFixed(3)})/${(x * 0.8).toFixed(3)},0,1),clip((${(b + y).toFixed(3)}-t)/${(y * 0.8).toFixed(3)},0,1)))`;
const duck = (part) => `volume='${[...ORDER.flatMap((id) => TJ.lines[id].voiced.reduce((o, [a, b]) => { const l = o.at(-1); if (l && a - l[1] < 0.3) l[1] = b; else o.push([a, b]); return o; }, []).map(([a, b]) => dipAt(a, b, EXTRA[id] * part, 0.06, 0.08))), ...Object.values(WX).map(([a, b, d]) => dipAt(a, b, d * part, 0.025, 0.025))].join("*")}':eval=frame`;
const carve = (n) => `asetnsamples=128,acrossover=split=900 5000:order=4th[${n}1][${n}2][${n}3];[${n}2]${duck(1)}[${n}4];[${n}1]${duck(0.33)}[${n}5];[${n}3]${duck(0.33)}[${n}6];[${n}5][${n}4][${n}6]amix=inputs=3:normalize=0`;
const GDIP = `volume='${ORDER.filter((id) => LINE[id].spk === "G").map((id) => dipAt(V0(id), VE(id), 2, 0.12, 0.2)).join("*") || 1}':eval=frame`;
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
