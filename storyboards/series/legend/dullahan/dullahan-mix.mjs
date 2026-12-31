// Sound mix for The Dullahan: voices + score + sfx -> out/legend-dullahan/mix.wav (1x, 89.30 s).
//   node storyboards/series/legend/dullahan/dullahan-mix.mjs [out/legend-dullahan/mix.wav]
// Idea: SILENCE IS THE MONSTER'S MUSIC. Every "Kate." kills one layer of the house (rain 0.95, fire 45.85, clock 55.15).
// Unlike the Kuntilanak mix the buses are summed here in JS (same idea: voice bus, ducked rest bus), so every level is a
// number in dBFS and a stop is exact to the sample. ffmpeg only decodes, filters and designs.
// Second pass (M2): horror strings that swell BEFORE every call and are cut dead by it; many more real sounds.
// Takes come ONLY from the ai / ai-package manifests (never assets/sfx/catalog.json = the old game library). No synth.
// Designed into out/legend-dullahan/: hooves-gallop, hooves-shift, hooves-off, heart-old, heart-young, clock-strike, rope-creak.
// Clock ticks sit on t = k + 0.15 before 55.15 and on 78.35 + k after (55.15 is the first tick that does not come).
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { execFileSync, spawnSync } from "node:child_process";
import { dirname } from "node:path";
const D = new URL(".", import.meta.url).pathname;
const TJ = JSON.parse(readFileSync(D + "timing.json", "utf8"));
const OUT = "out/legend-dullahan", [mixPath = `${OUT}/mix.wav`] = process.argv.slice(2);
mkdirSync(dirname(mixPath), { recursive: true });
const C = TJ.cues, DUR = TJ.end, BLACK = C.black, SR = 44100, N = Math.round(DUR * SR);
const IX = (t) => Math.max(0, Math.round(t * SR));
const db = (v) => 20 * Math.log10(Math.max(v, 1e-9)), lin = (d) => 10 ** (d / 20);
// ---- library (manifests only)
const LIB = new Map();
for (const d of ["assets/sfx/ai", "assets/sfx/ai-package", "assets/music/ai", "assets/music/ai-package"]) {
  if (!existsSync(`${d}/manifest.json`)) continue;
  for (const s of JSON.parse(readFileSync(`${d}/manifest.json`, "utf8").replace(/NaN/g, "null")).sounds)
    if (!LIB.has(s.id) && s.files?.length) LIB.set(s.id, { base: s.base || `${d}/`, files: s.files });
}
const path = (id, k = 0) => { const s = LIB.get(id); if (!s) throw new Error(`not in the ai manifests: ${id}`); return s.base + s.files[k % s.files.length]; };
const decode = (p, af = "") => {
  const b = execFileSync("ffmpeg", ["-v", "error", "-i", p, ...(af ? ["-af", af] : []), "-ac", "1", "-ar", String(SR), "-f", "f32le", "-"], { maxBuffer: 1 << 28 });
  return Float32Array.from(new Float32Array(b.buffer, b.byteOffset, b.length / 4));
};
// a piece of a take: skip = measured onset / entry point (s), len (s), fi/fo fades (s)
const fade = (x, fi = 0.004, fo = 0.03) => {
  const a = Math.min(x.length, IX(fi)), b = Math.min(x.length, IX(fo));
  for (let i = 0; i < a; i++) x[i] *= i / a;
  for (let i = 0; i < b; i++) x[x.length - 1 - i] *= i / b;
  return x;
};
const take = (id, k, { skip = 0, len = 0, af = "", fi = 0.004, fo = 0.03 } = {}) => {
  const x = decode(path(id, k), af);
  const y = x.slice(IX(skip), len ? IX(skip + len) : x.length);
  return fade(y, fi, fo);
};
const rmsA = (x, a = 0, b = x.length) => { let s = 0; a = Math.max(0, a); b = Math.min(x.length, b); for (let i = a; i < b; i++) s += x[i] * x[i]; return db(Math.sqrt(s / Math.max(1, b - a))); };
const maxWin = (x) => { const w = IX(0.25); if (x.length <= w) { let s = 0; for (const v of x) s += v * v; return db(Math.sqrt(s / w)); } let m = -200; for (let a = 0; a + w <= x.length; a += w >> 2) m = Math.max(m, rmsA(x, a, a + w)); return m; };
const atLevel = (x, lv) => { const g = lin(lv - maxWin(x)); return x.map((v) => v * g); };   // lv = loudest 0.25 s, dBFS
const put = (bus, x, t, g = 1) => { const o = IX(t); for (let i = 0; i < x.length && o + i < N; i++) bus[o + i] += x[i] * g; };
const writeF32 = (p, x, extra = []) => execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "f32le", "-ar", String(SR), "-ac", "1", "-i", "-", ...extra, p], { input: Buffer.from(x.buffer, x.byteOffset, x.byteLength), maxBuffer: 1 << 28 });
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

// look-ahead peak limiter (3 ms attack window, 60 ms release)
const limit = (x, ceilDb) => {
  const c = lin(ceilDb), la = IX(0.003), need = new Float32Array(x.length).fill(1);
  for (let i = 0; i < x.length; i++) if (Math.abs(x[i]) > c) { const g = c / Math.abs(x[i]); for (let j = Math.max(0, i - la); j <= Math.min(x.length - 1, i + la); j++) need[j] = Math.min(need[j], g); }
  const h = la >> 1, sum = new Float64Array(x.length + 1);
  for (let i = 0; i < x.length; i++) sum[i + 1] = sum[i] + need[i];
  const rel = Math.exp(-1 / (0.06 * SR)); let g = 1, worst = 1; const y = new Float32Array(x.length);
  for (let i = 0; i < x.length; i++) { const p = Math.max(0, i - h), q = Math.min(x.length, i + h + 1); g = Math.min((sum[q] - sum[p]) / (q - p), 1 - (1 - g) * rel); worst = Math.min(worst, g); y[i] = x[i] * g; }
  return { y, red: -db(worst) };
};
// ---- buses
const sfx = new Float32Array(N), score = new Float32Array(N), house = new Float32Array(N), away = new Float32Array(N);   // away: the gallop off, ducked less so its STOP is heard
const rows = [];
const MUS = [], FX = [];
// the four big drops: whatever still rings at one of these times is cut there (8 ms)
const HOLES = [C.rainStop, C.call2 - 0.02, C.call3 - 0.02, C.rainStop2];
const cue = (bus, id, file, t, x, lv, note = "") => { let y = limit(atLevel(x, lv), Math.min(-2, Math.max(-12, lv + 11))).y; const h = HOLES.find((c) => t < c && t + y.length / SR > c); if (h) y = fade(y.slice(0, IX(h - t)), 0, 0.008); put(bus, y, t); rows.push([id, file, t.toFixed(2), `${lv} dB`, note]); (bus === score ? MUS : FX).push({ t, id }); };

// ---- designed sounds
const design = (name, secs) => ({ name, x: new Float32Array(IX(secs)), add(y, t, lv) { const z = atLevel(y, lv), o = IX(t); for (let i = 0; i < z.length && o + i < this.x.length; i++) this.x[o + i] += z[i]; } });
const save = (d) => { let p = 0; for (const v of d.x) p = Math.max(p, Math.abs(v)); const g = Math.min(1, lin(-2) / (p || 1)); writeF32(`${OUT}/${d.name}.wav`, d.x.map((v) => v * g), ["-c:a", "pcm_f32le"]); };
const gal = [0, 1, 2, 3, 4, 5].map((k) => take("hooves-gallop", k, { len: 0.3, fo: 0.05 }));
const wet = [0, 1, 2, 6, 7].map((k) => take("bs-steps", k, { len: 0.19, af: "highpass=f=300", fo: 0.05 }));
// one gallop stride on wet stone: the horse take + two wet cobble strikes
const stride = (d, t, lv, i) => { d.add(gal[i % 6], t, lv); d.add(wet[i % 5], t + 0.005, lv - 5); d.add(wet[(i + 2) % 5], t + 0.14, lv - 8); };
const GAL = design("hooves-gallop", C.rainStop);
[[0.0, -15], [0.3, -12], [0.6, -9]].forEach(([t, lv], i) => stride(GAL, t, lv, i + 1));
GAL.x.set(fade(limit(atLevel(GAL.x, 0), 8).y, 0.001, 0.008)); save(GAL);   // crest held so it can be loud
const SHIFT = design("hooves-shift", 2.2);
[[0, -26, 4], [0.34, -30, 2], [1.2, -26, 6], [1.62, -29, 3]].forEach(([t, lv, k]) => {
  SHIFT.add(take("kr-hoof-stairs", k, { len: 0.4, af: "lowpass=f=1500", fo: 0.15 }), t, lv);
  SHIFT.add(wet[k % 5], t + 0.01, lv - 8);
});
save(SHIFT);
const OFFLEN = C.hoovesStop - C.release, OFF = design("hooves-off", OFFLEN);
for (let i = 0, t = 0; t < OFFLEN - 0.05; t += 0.31, i++) {
  const p = t / OFFLEN, one = design("", 0.34);
  stride(one, 0, -12, i);
  const lp = Math.round(6000 - 4400 * p);
  writeF32(`${OUT}/.tmp.wav`, one.x, ["-c:a", "pcm_f32le"]);
  OFF.add(decode(`${OUT}/.tmp.wav`, `lowpass=f=${lp}${p > 0.4 ? `,aecho=0.8:0.6:${Math.round(60 + 80 * p)}:${(0.2 + 0.2 * p).toFixed(2)}` : ""}`).slice(0, IX(0.34)), t, -17 - 5 * p);
}
OFF.x.set(fade(OFF.x.slice(), 0.001, 0.006)); save(OFF);
// hearts: old = one lub-dub from the muffled body take; young = one thump + a quick second, 150 bpm
const lubdub = take("bus-heart", 2, { skip: 1.19, len: 0.66, af: "lowpass=f=400", fo: 0.15 });
const thump = take("heartbeat", 1, { len: 0.17, af: "lowpass=f=500", fo: 0.06 });
const MISS = C.eyesStop;   // from 65.45 the beats simply do not come
const HO = design("heart-old", 8.2);
for (let t = C.heartOld[0]; t < MISS - 0.66; t += 60 / 62) { HO.add(lubdub, t - C.heartOld[0], -28); }
save(HO);
const HY = design("heart-young", 4.6);
for (let t = C.heartKate[0]; t < MISS - 0.3; t += 0.4) {
  const lv = -31 + 13 * Math.min(1, (t - C.heartKate[0]) / (MISS - C.heartKate[0]));
  HY.add(thump, t - C.heartKate[0], lv); HY.add(thump, t - C.heartKate[0] + 0.15, lv - 4);
}
save(HY);
const ST = design("clock-strike", 2.8);
const stroke = take("clock-strike", 4, { len: 0.34, af: "rubberband=pitch=1.6,highpass=f=300", fo: 0.12 });
const lastStroke = take("clock-strike", 4, { len: 0.34, af: "rubberband=pitch=1.6,highpass=f=300", fo: 0.01 });
C.strokes.forEach((t, i) => ST.add(i === C.strokes.length - 1 ? lastStroke : stroke, t - C.strokes[0], -16));
save(ST);
const RC = design("rope-creak", 0.6);
RC.add(take("bs-chair", 0, { len: 0.6, af: "rubberband=pitch=1.3,highpass=f=250", fo: 0.15 }), 0, -12); save(RC);

// ---- score (real strings; every cue has a reason, the calls cut them dead)
const ramp = (x, from, to) => x.map((v, i) => v * lin(from + (to - from) * (i / x.length)));
// variable-speed read of a take (a string slide / a step up); rate(t) = speed at t seconds of output
const bend = (x, secs, rate) => { const y = new Float32Array(IX(secs)); let p = 0; for (let i = 0; i < y.length; i++) { const j = Math.floor(p); if (j + 1 >= x.length) break; y[i] = x[j] + (x[j + 1] - x[j]) * (p - j); p += rate(i / SR); } return y; };
const UP = 2.5;   // the orchestra as a whole (the thin string under the table stays where it is)
const M = (name, lib, k, t, x, lv, why) => cue(score, name, `${lib}#${k}`, t, x, lv + (name === "one thin high string" ? 0 : UP), why);
const tk = (lib, k, skip, len, fi = 0.02, fo = 0.008, af = "") => take(lib, k, { skip, len, fi, fo, af });
// 1  under the gallop: the top of a swell, cut with the rain
M("swell already at top", "cl-swell", 0, 0, ramp(tk("cl-swell", 0, 19.3, C.rainStop, 0.01), -7, 0), -12, "rides into cut");
// 2  her breath only, then trembling strings creep in
M("high trembling strings", "bb-trem", 1, 2.45, ramp(tk("bb-trem", 1, 0.3, 6.0, 1.2, 0.25, "highpass=f=500"), -10, 0), -22, "fear creeps in");
cue(score, "bodhran low beat", "cg-m06-bodhran#0", 4.75, take("cg-m06-bodhran", 0, { len: 1.1, af: "lowpass=f=900", fo: 0.5 }), -19, "on 'you die'");
M("cluster blooms", "cl-hit", 0, 6.75, tk("cl-hit", 0, 7.4, 1.95, 0.5, 0.25), -21, "the whole house");
// 3  the head swings: three phrases that slide with it and stop with it
const slide = (skip, secs, from, to) => fade(bend(take("bb-trem", 0, { skip, len: secs * 1.4, af: "highpass=f=300", fi: 0.001, fo: 0.001 }), secs, (t) => from + (to - from) * (t / secs)), 0.05, 0.015);
M("slide left, to Tom", "bb-trem", 0, 8.9, slide(0.2, 0.5, 1.0, 0.82), -21, "swings and stops");
M("slide right, past Grandma", "bb-trem", 0, 9.6, slide(1.3, 0.42, 0.85, 1.08), -21, "swings and stops");
M("slide back, past Kate", "bb-trem", 0, 10.2, slide(2.4, 0.8, 1.1, 0.9), -20, "looks, not knows");
// 4  slam
M("driving strings", "wl-chase", 0, C.armIn ? 11.1 : 11.1, ramp(tk("wl-chase", 0, 0.0, C.bolt - 0.02 - 11.1, 0.03), -4, 0), -15, "race to bolt");
// 5  clock beat: low staccato cello on every tick, a dissonant viola while the light passes
[13.15, 14.15, 15.15, 16.15, 17.15].forEach((t, i) => M("cello staccato on tick", "hk-climb", 1, t, tk("hk-climb", 1, 5.6 + (i % 3) * 0.3, 0.3, 0.01, 0.14), -22 + i * 0.6, "clock counts down"));
M("dissonant viola grows", "ax-violin", 1, 12.8, ramp(bend(tk("ax-violin", 1, 0.1, 2.4, 0.01, 0.01), 2.7, () => 0.53), -16, 0).map((v, i, a) => v * Math.min(1, i / IX(0.3), (a.length - i) / IX(0.15))), -23, "light passes window");
// 6  two Kates: one long low note, a half tone over it as the heads turn; warm under Grandma; hard stop
M("long low cello note", "wl-note", 0, 17.9, ramp(tk("wl-note", 0, 2.2, 25.3 - 17.9, 0.35, 0.008), -2, 0), -23, "two Kates held");
M("half tone above", "wl-note", 0, 18.15, tk("wl-note", 0, 2.5, 2.5, 0.5, 0.9, "rubberband=pitch=1.0595,highpass=f=110"), -25, "heads turn together");
M("warm strings, Grandma", "ax-dawn", 0, 20.3, tk("ax-dawn", 0, 4.0, 5.0, 0.9, 0.008), -27, "her calm fire");
// 7  the arm comes in: cello walks, tremolo rises with it
M("cello walks with arm", "hk-climb", 1, 27.0, ramp(tk("hk-climb", 1, 2.6, 30.9 - 27.0, 0.12, 0.3), -5, 0), -20, "arm comes nearer");
M("tremolo rises", "bb-trem", 1, 27.4, ramp(bend(tk("bb-trem", 1, 1.0, 4.4, 0.001, 0.001), 3.5, (t) => 0.88 + 0.24 * (t / 3.5)), -15, 0).map((v, i, a) => v * Math.min(1, (a.length - i) / IX(0.05))), -20, "nearer and nearer");
// 8  under the table: ONE thin high string, in and out with his looks, gone when he waits
{ const x = tk("ax-violin", 1, 0.3, 36.6 - 31.0, 0.6, 0.06, "highpass=f=700");
  const env = [[31.0, -4], [32.0, 0], [32.7, -7], [33.4, -2], [34.2, -1], [34.8, -10], [35.3, 0], [36.0, -3], [36.6, -2]];
  const g = (t) => { for (let i = 1; i < env.length; i++) if (t <= env[i][0]) { const [a, va] = env[i - 1], [b, vb] = env[i]; return va + (vb - va) * ((t - a) / (b - a)); } return env[env.length - 1][1]; };
  M("one thin high string", "ax-violin", 1, 31.0, x.map((v, i) => v * lin(g(31.0 + i / SR))), -29, "follows his looks"); }
// 9  gone
M("one low note", "wl-note", 0, C.gone[0], tk("wl-note", 0, 1.09, 1.0, 0.004, 0.5), -18, "rush, then gone");
// 10 the biggest crescendo, cut dead for the call
const CUT2 = C.call2 - 0.02;
M("full orchestra crescendo", "cl-swell", 0, 41.6, ramp(tk("cl-swell", 0, 21.0 - (CUT2 - 41.6), CUT2 - 41.6, 0.3), -9, 1), -11.5, "biggest, then cut");
M("timpani under the top", "cl-hard", 0, 43.4, ramp(bend(tk("cl-hard", 0, 0.0, 2.2, 0.001, 0.001, "lowpass=f=220"), CUT2 - 43.4, () => 1), -12, 0), -17, "his chest fills");
// 11 after the second call
M("hollow low strings", "dr-strings", 0, 46.4, tk("dr-strings", 0, 3.0, 2.65, 0.6, 0.4), -28, "fire is gone");
// 12 Grandma's fiddle, a wrong note under it; both break off at the third call
const CUT3 = C.call3 - 0.02;
M("FIDDLE, Grandma", "cg-m02-fiddle", 0, C.fiddle, take("cg-m02-fiddle", 0, { skip: 0.17, len: CUT3 - C.fiddle, fi: 0.02, fo: 0.006 }), -18, "Grandma's own tune");
M("wrong note, half tone under", "wl-note", 0, 50.0, ramp(tk("wl-note", 0, 2.0, CUT3 - 50.0, 0.9, 0.006, "rubberband=pitch=0.944"), -10, 0), -22, "hand feels wall");
// 13 the young heart
M("strings climb", "bb-cluster", 0, 62.6, ramp(tk("bb-cluster", 0, 6.0, C.eyesStop - 0.05 - 62.6, 0.6, 0.008), -10, 0), -18, "young heart found");
// 14 (65.45-67.3 nothing at all)  15 the lunge: violin shock, stopped by her grip
M("violin shock", "bb-sting", 1, C.lunge, tk("bb-sting", 1, 0.05, C.grip - C.lunge, 0.003, 0.006, "highpass=f=800,highpass=f=800"), -12, "lunge at Kate");
M("timpani with her grip", "cl-hard", 0, C.grip, tk("cl-hard", 0, 0.0, 0.7, 0.002, 0.45, "lowpass=f=200"), -12, "arm stops dead");
cue(score, "bodhran HARD", "cg-m06-bodhran#0", C.grip, take("cg-m06-bodhran", 0, { len: 1.0, af: "lowpass=f=2400", fo: 0.6 }), -11, "arm stops dead");
// 16 the order: low strings press, slide down as the grin shuts
M("low strings press", "wl-note", 1, 68.8, ramp(tk("wl-note", 1, 2.6, C.grinShut[0] - 68.8, 0.5, 0.05), -5, 0), -23, "Grandma's order presses");
M("downward slide", "wl-note", 1, C.grinShut[0] - 0.05, fade(bend(tk("wl-note", 1, 5.0, 2.0, 0.001, 0.001), 1.65, (t) => 1 - 0.3 * Math.min(1, t / 1.4)), 0.05, 0.3), -22, "grin shuts, obeys");
// 17-18
M("FIDDLE, farewell", "cg-m02-fiddle", 0, 73.2, take("cg-m02-fiddle", 0, { skip: 0.17, len: 76.0 - 73.2, fi: 0.02, fo: 0.6 }), -20, "Grandma says goodbye");
M("one warm chord", "ax-dawn", 1, 78.05, tk("ax-dawn", 1, 3.0, 1.95, 0.25, 0.45), -23, "house is safe");
// 19 twelve strokes: a trembling line one half step higher with each, cut with the rain
{ const src = tk("bb-trem", 1, 0.3, 6.0, 0.001, 0.001, "highpass=f=250"), secs = C.rainStop2 - C.hoovesStop;
  const step = (t) => { const now = C.hoovesStop + t; let n = 0; for (const s of C.strokes) n += Math.min(1, Math.max(0, (now - s) / 0.03)); return 0.72 * 2 ** (n / 12); };
  M("rising trembling line", "bb-trem", 1, C.hoovesStop, fade(ramp(bend(src, secs, step), -10, 0), 0.1, 0.004), -13, "step per stroke"); }

// ---- sfx: every visible action is heard
const F = (name, lib, k, t, lv, why, o = {}) => cue(sfx, name, `${lib}#${k}`, t, take(lib, k, o), lv, why);
cue(sfx, "gallop, wet stone, cut dead", "hooves-gallop.wav", 0, GAL.x.slice(), -8, "he arrives");
const hiss = (t, lv, k = 1, len = 0.5) => F("hair hiss on swing", "dr-hair-hiss", k, t, lv, "head swings", { len, fi: 0.04, fo: 0.15, af: "highpass=f=400" });
const creak = (t, lv, why = "rope takes weight") => cue(sfx, "hair rope creak", "rope-creak.wav", t, fade(RC.x.slice(0, IX(0.55)), 0.004, 0.1), lv, why);
for (const t of [0.5, 8.9, 9.6, 10.2, 31.8, 34.9, 58.9, 67.6]) { creak(t, t === 0.5 || t === 67.6 ? -23 : -27); hiss(t + 0.02, t === 0.5 || t === 67.6 ? -21 : -27, t % 2 > 1 ? 3 : 1); }
const teeth = (t, lv, why) => F("his teeth", "teeth-snap", 0, t, lv, why, { skip: 0.28, len: 0.13, fo: 0.03 });
teeth(1.1, -30, "mouth opens, call"); teeth(32.0, -26, "mouth opens, asks"); teeth(34.95, -25, "grin turns round"); teeth(45.18, -20, "jaw drops wide"); teeth(72.6, -21, "grin clicks shut");
const hbreath = (t, lv, k = 0) => F("his breath through teeth", "low-breath", k, t, lv, "head comes close", { len: 1.2, fi: 0.2, fo: 0.4, af: "highpass=f=200" });
[[1.75, -27], [3.0, -29], [31.9, -28], [35.4, -27], [40.1, -26], [58.7, -27]].forEach(([t, lv], i) => hbreath(t, lv, i % 2));
F("his breath in (chest fills)", "low-breath", 0, 44.4, -21, "lungs for call", { len: C.call2 - 0.03 - 44.4, fi: 0.3, fo: 0.008 });
F("cold breath on her hair", "low-breath", 1, 57.4, -31, "her hair stirs", { len: 1.1, fi: 0.3, fo: 0.4, af: "highpass=f=500" });
const kbreath = (t, k, lv, why = "she is there") => F("her breath", "dr-breath", k, t, lv, why, { len: 1.3, fi: 0.3, fo: 0.45, af: "highpass=f=200" });
kbreath(1.5, 2, -34, "alone, rain gone"); kbreath(5.9, 3, -38); kbreath(10.7, 1, -36); kbreath(46.0, 3, -38); kbreath(55.35, 2, -34, "after third call"); kbreath(66.1, 2, -33, "the one breath"); kbreath(85.2, 2, -34, "fogs the pane"); kbreath(87.6, 3, -38);
F("they breathe out", "bb-breath", 1, 41.0, -30, "he is gone", { fo: 0.3 });
F("Kate holds her breath", "bb-breath", 3, 4.3, -30, "do not answer", { skip: 0.7, fi: 0.03 });
const swallow = (t, lv) => F("Kate swallows", "teeth-snap", 0, t, lv, "throat, no answer", { skip: 0.28, len: 0.13, af: "rubberband=pitch=0.55,lowpass=f=1400", fo: 0.05 });
swallow(4.95, -28); swallow(16.95, -28); swallow(37.9, -29);
F("Tom sobs", "bs-sob", 2, 33.0, -30, "tears stand", { af: "rubberband=pitch=1.25,highpass=f=250", len: 0.55, fo: 0.15 });
F("Tom's shaky breath", "bb-breath", 2, 34.4, -30, "eyes let go", { af: "rubberband=pitch=1.2", len: 0.8, fo: 0.2 });
F("Kate's breath, no voice", "bb-breath", 0, 16.75, -29, "chest fills, nothing", { len: 0.6, fo: 0.15 });
F("her mouth opens, breath", "bb-breath", 2, 88.0, -33, "about to answer", { len: 0.2, fo: 0.06 });
// cloth
const cl = (name, lib, k, t, lv, why, o = {}) => F(name, lib, k, t, lv, why, { fo: 0.08, ...o });
cl("floorboard, tiny", "ax-creak", 0, 2.2, -33, "Kate leans back");
cl("box bed creaks", "dr-mattress-creak", 1, 5.35, -28, "Tom sits up", { skip: 0.35, len: 0.9, fo: 0.2 });
cl("floorboard, tiny", "ax-creak", 2, 6.5, -33, "Grandma half rises");
cl("quilt pulled up", "bb-cloth", 2, 6.85, -26, "quilt to chin", { len: 0.8, fo: 0.2 });
cl("leather arm creaks", "bs-chair", 1, 11.15, -24, "arm pulls out", { af: "rubberband=pitch=0.7,lowpass=f=2500", len: 0.5 });
F("wind, kills the candle", "dr-wind", 1, 11.45, -18, "candle bends, dies", { skip: 1.2, len: 0.55, fi: 0.1, fo: 0.15 });
F("candle out", "bs-snuff", 0, 11.6, -23, "thread of smoke", { len: 0.5, fo: 0.2 });
cl("candle hits floor", "ax-creak", 4, 11.78, -23, "she drops it");
F("half-door slam", "door-slam", 2, C.slam - 0.01, -12, "she shuts him", { skip: 0.01, len: 0.7, fo: 0.2 });
F("bolt shot", "ax-bolt", 2, C.bolt - 0.06, -17, "bolt goes home", { skip: 1.45, len: 0.35, fo: 0.08 });
const feet = (t, lv, i, why) => cue(sfx, "bare foot on stone", "gh-wetstep", t, take("gh-wetstep", [1, 4, 6, 2][i % 4], { len: 0.2, af: "lowpass=f=3000", fo: 0.06 }), lv, why);
[12.3, 12.5, 12.68].forEach((t, i) => feet(t, -29, i, "Tom runs in"));
cl("fist in her sleeve", "bb-cloth", 1, 16.0, -27, "Tom tugs her", { skip: 0.09, len: 0.7 });
cl("hand over mouth", "vl-cloth-throw", 5, 17.38, -25, "stops own voice", { skip: 0.02 });
cl("braid on shoulder", "dr-cloth-rasp", 3, 17.95, -32, "Kate turns head"); cl("braid on shoulder", "dr-cloth-rasp", 0, 18.15, -33, "Grandma turns too");
cl("cup on stone", "plates-clink", 0, 22.88, -24, "she sets cup", { len: 0.35, af: "lowpass=f=5000" });
cl("chair creaks forward", "bs-chair", 3, 22.95, -28, "Grandma gets up", { len: 0.6 });
[23.2, 23.4].forEach((t, i) => feet(t, -28, i + 1, "Kate runs in"));
cl("hands on shoulders", "vl-cloth-throw", 3, 23.62, -24, "pushes her back");
cl("chair rocks back", "bs-chair", 0, 23.75, -21, "lands in chair", { len: 0.9, fo: 0.2 });
F("bolt slides back", "ax-bolt", 1, C.boltBack, -19, "nobody touches it", { skip: 0.13, len: 0.6, fo: 0.08 });
F("hinge, top leaf", "bs-creak", 3, C.topOpen[0], -22, "door swings open", { skip: 0.13, len: C.topOpen[1] - C.topOpen[0], fo: 0.15 });
[27.05, 27.85, 28.65].forEach((t, i) => cl("wet leather arm", "bs-chair", [1, 3, 1][i], t, -26, "arm reaches in", { af: "rubberband=pitch=0.65,lowpass=f=2500", len: 0.6 }));
cl("plate ticks", "plates-clink", 2, 28.2, -31, "light on plates", { len: 0.5 });
cue(sfx, "hooves shift outside", "hooves-shift.wav", 28.8, SHIFT.x.slice(), -25, "horse waits outside");
cl("children crouch in", "dry-rustle", 2, 29.3, -28, "under the table", { skip: 0.4, len: 0.45 });
F("table cloth down", "vl-cloth-throw", 6, C.cloth - 0.25, -22, "Kate pulls cloth", { skip: 0.02, fo: 0.08 });
cl("cloth hem swings", "dr-cloth-rasp", 2, 29.8, -28, "hem still moving");
cl("foot slides in", "dr-cloth-rasp", 1, 32.45, -29, "Tom hides foot", { len: 0.45 });
F("rush of hair", "dr-hair-hiss", 1, C.gone[0], -18, "head yanked out", { len: 0.5, fi: 0.05, fo: 0.2 });
F("rush of cloth", "vl-cloth-throw", 2, C.gone[0] + 0.03, -16, "hem blows", { skip: 0.02 });
cl("leather arm snaps back", "bs-chair", 1, 40.62, -23, "arm pulls up", { af: "rubberband=pitch=0.7,lowpass=f=2500", len: 0.45 });
cl("Tom moves away", "dry-rustle", 1, 41.62, -30, "a hand's width", { skip: 1.05, len: 0.6 });
cl("coat strains", "bs-chair", 3, 44.45, -25, "chest swells", { af: "rubberband=pitch=0.6,lowpass=f=2200", len: 0.8, fi: 0.2 });
const button = (t, lv, name, why) => cl(name, "ks-beads", 2, t, lv, why, { len: 0.06, af: "lowpass=f=4000", fo: 0.02 });
button(44.75, -28, "button parts", "coat bursts open"); button(45.0, -26, "button parts", "coat bursts open");
cl("children crawl in", "dry-rustle", 2, 46.2, -29, "hands and knees", { skip: 1.55, len: 0.5 });
cl("children crawl in", "bb-cloth", 2, 46.8, -31, "hands and knees", { len: 0.5 });
cl("embers settle", "bs-fire", 3, 47.2, -31, "fire stands still", { skip: 3.65, len: 0.5, af: "highpass=f=600" });
cl("tiny spark tick", "ks-beads", 2, 47.82, -36, "finger near spark", { len: 0.07, af: "highpass=f=2500", fo: 0.02 });
for (const t of [49.3, 50.0, 50.8]) { button(t, -27, "coat button", "buttons red coat"); cl("coat cloth", "dr-cloth-rasp", t > 50.5 ? 3 : 2, t + 0.07, -30, "Sunday coat moves"); }
cl("palm slides on lime wash", "dry-rustle", 0, 49.6, -28, "hand feels wall", { skip: 1.0, len: 1.35, af: "bandpass=f=2500:w=1.5", fi: 0.25, fo: 0.3 });
cl("plate ticks", "plates-clink", 2, 49.9, -30, "finger pads touch", { len: 0.3, af: "lowpass=f=5000" });
F("plate rocks on wood", "plates-clink", 1, 50.2, -25, "plate nearly falls", { len: 1.2, af: "lowpass=f=4500", fo: 0.3 });
F("coat grabbed", "bb-cloth", 1, 51.3, -26, "Kate hangs on", { skip: 0.09, len: 0.9, fo: 0.2 });
cl("cloth fists", "dr-cloth-rasp", 0, 51.45, -27, "both fists tight");
cl("sleeve, chin lifted", "bb-cloth", 2, 51.75, -32, "Grandma bends down", { len: 0.5 });
F("floorboard", "ax-creak", 0, C.lunge > 0 ? 56.35 : 56.35, -24, "Grandma stands straight", { len: 0.7, fo: 0.15 });
cl("head laid on coat", "vl-cloth-throw", 0, 59.0, -27, "ear on heart");
cl("hand to her chest", "dr-cloth-rasp", 2, 61.3, -31, "she understands");
cl("back hits the wall", "ax-creak", 1, 62.55, -29, "pressed flat", { len: 0.45 });
cl("fists on her chest", "bb-cloth", 1, 63.9, -30, "presses the heart", { skip: 0.09, len: 0.5 });
F("lunge, cloth", "vl-cloth-throw", 1, C.lunge - 0.02, -15, "arm shoots out", { skip: 0.04 });
F("lunge, cloth tail", "bb-cloth", 1, C.lunge + 0.06, -22, "arm shoots out", { skip: 0.13, len: 0.35, fo: 0.1 });
cl("sleeve grip", "bb-cloth", 2, C.grip, -20, "both hands catch", { len: 0.45 });
cl("fist turned, leather", "bs-chair", 3, 68.85, -28, "she turns him", { af: "rubberband=pitch=0.7,lowpass=f=2500", len: 0.7 });
cl("doorstep wood", "ax-creak", 3, 73.3, -28, "Grandma on doorstep");
F("horse breath", "low-breath", 1, 73.6, -23, "black horse waits", { len: 1.0, af: "lowpass=f=900", fi: 0.08, fo: 0.3 });
cl("bridle jingle", "ks-beads", 3, 73.75, -30, "horse tosses head", { skip: 0.2, len: 0.45, af: "rubberband=pitch=0.6,highpass=f=700" });
cue(sfx, "hoof shifts", "hooves-shift.wav", 73.9, fade(SHIFT.x.slice(0, IX(0.75)), 0.004, 0.1), -26, "horse restless");
cl("her step out", "gh-wetstep", 2, 74.7, -28, "steps outside");
cl("coat turns", "dr-cloth-rasp", 3, 74.5, -30, "she turns away");
cl("horse gathers", "vl-cloth-throw", 4, 75.35, -24, "crouch before gallop");
cue(away, "hooves gallop off, STOP", "hooves-off.wav", C.release, OFF.x.slice(), -13, "gallop off, stops");
// drops burst as they ride: glass beads and water, denser and denser 75.6-77
const DRIPS = [["vl-drip", 6], ["vl-drip", 7], ["hr-drip-drain", 0], ["hr-drip-drain", 3], ["hr-drip-drain", 6], ["hr-drip-drain", 7]].map(([i, k]) => take(i, k, { len: 0.22, af: "highpass=f=500", fo: 0.08 }));
{ let n = 0; for (let t = C.release; t < 77.0; t += 0.24 - 0.2 * Math.min(1, (t - C.release) / 1.4) + rnd() * 0.04) put(sfx, atLevel(DRIPS[n++ % 6], -27 + rnd() * 6), t);
  rows.push(["drops bursting", "vl-drip, hr-drip-drain", `${C.release}-77.0`, "-27..-21 dB", `${n} drops`]); }
for (const [t, k] of [[75.65, 3], [76.25, 0]]) cl("beads bursting", "ks-beads", k, t, -23, "tunnel through rain", { skip: k === 3 ? 0.1 : 0.55, len: 0.8, fo: 0.2 });
[78.2, 78.43, 78.68].forEach((t, i) => feet(t, -26 + i * 0.6, i, "Tom runs in"));
cl("she drops to knees", "vl-cloth-throw", 3, 78.9, -24, "catches him");
cl("arms round him", "bb-cloth", 2, 79.2, -28, "holds him", { len: 0.6 });
cl("cloth, he looks up", "dr-cloth-rasp", 1, 80.1, -31, "Tom lifts face", { len: 0.5 });
cue(sfx, "clock strikes twelve", "clock-strike.wav", C.strokes[0], ST.x.slice(0, IX(C.rainStop2 - C.strokes[0])), -15, "midnight");
cl("she takes his hand", "bb-cloth", 1, C.strokes[5], -28, "sixth stroke, hand", { skip: 0.09, len: 0.4 });
for (const t of [C.rainStop + 0.03, C.rainStop2 + 0.03]) { put(house, atLevel(take("ks-beads", 2, { len: 0.07, af: "highpass=f=2000", fo: 0.02 }), -46), t); rows.push(["one glass tick", "ks-beads#2", t.toFixed(2), "-46 dB", "beads hang still"]); FX.push({ t, id: "one glass tick" }); }
[86.45, 86.95, 87.38, 87.76].forEach((t, i) => { put(sfx, atLevel(thump, -24 + i), t); put(sfx, atLevel(thump, -28 + i), t + 0.15); FX.push({ t, id: "her heart" }); });
rows.push(["her heart, faster", "heartbeat#1", "86.45-87.91", "-24..-21 dB", "only her heart"]);
cue(sfx, "heart, old (62 bpm)", "heart-old.wav", C.heartOld[0], HO.x.slice(0, IX(C.eyesStop - C.heartOld[0])), -26, "head hears old");
cue(sfx, "heart, young (150 bpm)", "heart-young.wav", C.heartKate[0], HY.x.slice(0, IX(C.eyesStop - C.heartKate[0])), -17, "then hears Kate");

// ---- the four layers of the house
const loop = (id, k, af = "", skip = 0, len = 0) => {
  const src = take(id, k, { af, skip, len, fi: 0.001, fo: 0.001 }), x = IX(0.3), out = new Float32Array(N);
  for (let o = 0; o < N; o += src.length - x) for (let i = 0; i < src.length && o + i < N; i++) {
    const g = i < x && o > 0 ? i / x : i > src.length - x ? (src.length - i) / x : 1; out[o + i] += src[i] * g; }
  return out;
};
const atRms = (x, lv) => { const g = lin(lv - rmsA(x)); return x.map((v) => v * g); };
// gain automation in dB: [[t, db], ...], linear between
const auto = (pts) => (t) => { if (t <= pts[0][0]) return pts[0][1]; for (let i = 1; i < pts.length; i++) if (t <= pts[i][0]) { const [a, va] = pts[i - 1], [b, vb] = pts[i]; return va + (vb - va) * ((t - a) / (b - a || 1)); } return pts[pts.length - 1][1]; };
// a layer sounds from a to b; the stop is a 25 ms ramp ending on the cue (fire: 30 ms down to -18 dB, then a 0.25 s tail)
const layer = (x, spans, level, tail = false) => {
  const y = new Float32Array(N);
  for (const [a, b] of spans) for (let i = IX(a); i < Math.min(N, IX(b + (tail ? 0.28 : 0))); i++) {
    const t = i / SR; let g = lin(level(t));
    if (!tail && t > b - 0.025) g *= Math.max(0, (b - t) / 0.025);
    if (tail && t > b) g *= t < b + 0.03 ? 1 - (1 - 0.125) * ((t - b) / 0.03) : 0.125 * Math.max(0, 1 - (t - b - 0.03) / 0.25) ** 2;
    y[i] = x[i] * g;
  }
  return y;
};
let rain = atRms(loop("window-rain", 0, "", 0.3, 9), 0).map((v) => v * 0.7);
{ const g = atRms(loop("gh-rain", 2, "", 0.3, 7.4), 0); for (let i = 0; i < N; i++) rain[i] += g[i] * 0.7; }
rain = limit(rain, 13).y;   // crest held, relative to 0 dB rms
const rainL = layer(rain, [[0, C.rainStop], [75.9, C.rainStop2]], auto([[0, -19], [1, -19], [75.9, -40], [77.0, -30], [81.9, -30], [82.35, -24], [84.9, -23]]));
const fire = limit(atRms(loop("bs-fire", 3, "highpass=f=90", 0.2, 9.6), 0), 20).y;
const fireL = layer(fire, [[0, C.fireStop], [C.fireGo, BLACK]], auto([[0, -40], [1.0, -40], [1.3, -35], [12.6, -35], [12.75, -30], [15.8, -30], [16.0, -34], [44.3, -34], [45.3, -28], [45.34, -41], [45.85, -41], [C.fireGo, -34], [79.8, -34], [80.3, -42], [82.0, -42], [82.35, -35], [C.rainStop2 - 0.01, -35], [C.rainStop2 + 0.02, -47], [BLACK, -47]]), true);
const ticks = [take("clock-tick", 0, { len: 0.3, fo: 0.1 }), take("clock-tick", 0, { skip: 1.0, len: 0.3, fo: 0.1 })];
const clockRaw = new Float32Array(N);
const tickLv = (t) => (t > 12.7 && t < 15.9 ? -23 : t > 20.3 && t < 23.4 ? -24 : t > 37.3 && t < 40.1 ? -21 : t > 85 ? -34 : -27);
let n = 0;
const TICKS = [];
for (let t = 0.15; t < C.clockStop - 0.05; t += 1) TICKS.push(t);
for (let t = C.clockGo; t < BLACK; t += 1) TICKS.push(t);
for (const t of TICKS) put(clockRaw, atLevel(ticks[n++ % 2], tickLv(t)), t);
const clockL = layer(clockRaw, [[0, C.clockStop], [C.clockGo, BLACK]], () => 0);
// the floor under every stop: room tone flattened (its own knocks taken out) + her breath
const room = loop("cl-room", 1, "highpass=f=150,lowpass=f=7000", 0.3, 6.4);
{ const w = IX(0.05), env = []; for (let a = 0; a < N; a += w) env.push(Math.sqrt(room.subarray(a, a + w).reduce((s, v) => s + v * v, 0) / w) + 1e-5);
  for (let i = 0; i < N; i++) { const p = i / w, j = Math.floor(p), f = p - j; room[i] *= lin(-44) / (env[j] * (1 - f) + env[Math.min(env.length - 1, j + 1)] * f); } }
for (let i = 0; i < N; i++) house[i] += rainL[i] + fireL[i] + clockL[i] + (i < IX(BLACK) ? room[i] : 0);
rows.push(["RAIN layer", "window-rain#0 + gh-rain#2", `0-${C.rainStop}, 75.9-${C.rainStop2}`, "-19; back -30, -23 under the strikes (dB rms)", "back: drops 75.6-77"]);
rows.push(["FIRE layer", "bs-fire#3", `0-${C.fireStop}, ${C.fireGo}-${BLACK}`, "-37..-28 dB rms", `after ${C.rainStop2}: -47`]);
rows.push(["CLOCK layer", "clock-tick#0 (1 per s)", `0.15-54.15, ${C.clockGo}-${BLACK}`, "-27 (loud -23/-21, after midnight -34) dB", ""]);
rows.push(["room floor", "cl-room#1 flattened", `0-${BLACK}`, "-44 dB rms", ""]);
// ---- voices: one gain for all; 8 ms fade-in; a per-file peak ceiling only (identical files stay identical)
const ORDER = Object.keys(TJ.lines).sort((a, b) => TJ.lines[a].at - TJ.lines[b].at);
const VO = Object.fromEntries(ORDER.map((id) => [id, fade(decode(`${OUT}/vo/${id}.wav`), 0.008, 0)]));
// ducking envelope: 1 inside a line's voiced spans (40 ms ahead), 250 ms release
const talk = new Float32Array(N), isCall = (id) => TJ.lines[id].text === "Kate.";
const talkCall = new Float32Array(N);
for (const id of ORDER) for (const [a, b] of TJ.lines[id].voiced) {
  const env = isCall(id) ? talkCall : talk;
  for (let i = IX(a - 0.08); i < Math.min(N, IX(b + 0.3)); i++) { const t = i / SR; env[i] = Math.max(env[i], t < a ? (t - a + 0.08) / 0.08 : t > b + 0.05 ? (b + 0.3 - t) / 0.25 : 1); }
}
const restRaw = new Float32Array(N), lift = new Float32Array(N), extra = {};
for (let i = 0; i < N; i++) {
  const d = talk[i], c = talkCall[i];
  lift[i] = sfx[i] * lin(-8 * Math.max(d, c)) + score[i] * lin(-10 * Math.max(d, c)) + away[i] * lin(-3 * d);
  restRaw[i] = house[i] * lin(-8 * d);
}
const cut = (x) => { for (let i = IX(BLACK - 0.005); i < N; i++) x[i] *= Math.max(0, (BLACK * SR - i) / IX(0.005)); return x; };
// gentle glue on music + sfx: 2:1 above -15 dBFS rms, 15 ms attack, 250 ms release (slow enough not to pump)
const glue = (x) => { const a = Math.exp(-1 / (0.015 * SR)), r = Math.exp(-1 / (0.25 * SR)); let e = 0; return x.map((v) => { const q = v * v; e = q + (e - q) * (q > e ? a : r); const l = 10 * Math.log10(e + 1e-12); return l > -15 ? v * lin((-15 - l) / 2) : v; }); };
// voices: never more than 2 dB of peak catching
const VCEIL = -1.7, VPEAK = Math.max(...ORDER.map((id) => VO[id].reduce((p, v) => Math.max(p, Math.abs(v)), 0)));
const VMAX = VCEIL + 1.9 - db(VPEAK);
const master = (gain, mg) => {
  const voice = new Float32Array(N); let vred = 0;
  for (const id of ORDER) { const r = limit(VO[id].map((v) => v * lin(gain)), VCEIL); vred = Math.max(vred, r.red); put(voice, r.y, TJ.lines[id].at); }
  const duck = new Float32Array(N);
  for (const id of ORDER) if (extra[id]) for (const [a, b] of TJ.lines[id].voiced)
    for (let i = IX(a - 0.08); i < Math.min(N, IX(b + 0.2)); i++) { const t = i / SR; duck[i] = Math.max(duck[i], extra[id] * Math.min(1, (t - a + 0.08) / 0.08, (b + 0.2 - t) / 0.15)); }
  const rest = limit(glue(lift.map((v) => v * lin(mg))).map((v, i) => (v + restRaw[i]) * lin(-duck[i])), -3);
  const mix = new Float32Array(N); for (let i = 0; i < N; i++) mix[i] = voice[i] + rest.y[i];
  const all = limit(cut(mix), -1.4);
  cut(voice); cut(rest.y);
  return { voice, rest: rest.y, mix: all.y, vred, rred: rest.red, mred: all.red };
};
const loud = (p) => { const e = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", p, "-af", "ebur128=peak=true", "-f", "null", "-"], { encoding: "utf8" }).stderr, s = e.slice(e.lastIndexOf("Summary:"));
  return { I: parseFloat(s.match(/I:\s+(-?[\d.]+) LUFS/)[1]), TP: parseFloat(s.match(/Peak:\s+(-?[\d.]+) dBFS/)[1]) }; };
const TARGET = -14.5;
let gain = Math.min(2.5, VMAX), mg = 0, m, L;
const need = (id) => (TJ.lines[id].who === "N" ? 7 : 6);
const band = (x) => { writeF32(`${OUT}/.band.wav`, x, ["-c:a", "pcm_f32le"]); return decode(`${OUT}/.band.wav`, "highpass=f=1000,highpass=f=1000,lowpass=f=4000,lowpass=f=4000"); };
const margins = (m) => { const bv = band(m.voice), br = band(m.rest); execFileSync("rm", ["-f", `${OUT}/.band.wav`]);
  return Object.fromEntries(ORDER.map((id) => { let v = 0, r = 0; for (const [a, b] of TJ.lines[id].voiced) for (let i = IX(a); i < Math.min(N, IX(b)); i++) { v += bv[i] ** 2; r += br[i] ** 2; }
    return [id, 10 * Math.log10(v / Math.max(r, 1e-12))]; })); };
let M_;
for (let pass = 0; pass < 10; pass++) {
  m = master(gain, mg); M_ = margins(m); writeF32(mixPath, m.mix, ["-c:a", "pcm_s16le"]); L = loud(mixPath);
  const low = ORDER.filter((id) => M_[id] < need(id));
  console.log("pass", pass, "voice gain", gain.toFixed(2), "music+sfx gain", mg.toFixed(2), "I", L.I, "TP", L.TP, "low", low.join(" "));
  const err = TARGET - L.I;
  if (pass === 9 || (Math.abs(err) <= 0.4 && !low.length)) break;
  for (const id of low) extra[id] = (extra[id] || 0) + need(id) - M_[id] + 0.4;
  if (Math.abs(err) > 0.4) { const next = Math.min(VMAX, gain + err); if (next - gain < err - 0.2) mg = Math.max(-3, Math.min(10, mg + err)); gain = next; }
}
console.log("extra duck per line (dB):", Object.entries(extra).map(([k, v]) => `${k} ${v.toFixed(1)}`).join(", ") || "none");
try { execFileSync("rm", ["-f", `${OUT}/.tmp.wav`]); } catch {}

// ---- print + checks
console.log("CUES (id | file | time | loudest 0.25 s in dBFS, before ducking | note)");
for (const r of rows.sort((a, b) => parseFloat(a[2]) - parseFloat(b[2]))) console.log(" ", r.filter(Boolean).join(" | "));
console.log(`\nvoice gain ${gain.toFixed(2)} dB; max peak reduction: voice files ${m.vred.toFixed(1)} dB, rest ${m.rred.toFixed(1)} dB, sum ${m.mred.toFixed(1)} dB`);
console.log("\nLINES (id who at end | margin voice - rest, 1-4 kHz, voiced spans)");
const bad = ORDER.filter((id) => M_[id] < need(id));
for (const id of ORDER) console.log(`  ${id} ${TJ.lines[id].who} ${TJ.lines[id].at.toFixed(2)} ${(TJ.lines[id].at + VO[id].length / SR).toFixed(2)} | ${M_[id].toFixed(1)} dB`);
console.log("lines under target (N 7, others 6):", bad.join(" ") || "none");
const x = m.mix, rms = (a, b) => rmsA(x, IX(a), IX(b));
console.log("\nBIG DROPS (cut time | 0.25 s before -> 10-60 ms after = dB; music+sfx bus, then full mix)");
for (const t of [C.rainStop, C.call2 - 0.02, C.call3 - 0.02, C.rainStop2]) {
  const f = (y) => { const a = rmsA(y, IX(t - 0.25), IX(t)), b = rmsA(y, IX(t + 0.01), IX(t + 0.06)); return `${a.toFixed(1)} -> ${b.toFixed(1)} = ${(a - b).toFixed(1)}`; };
  console.log(`  ${t.toFixed(2)} | rest ${f(m.rest)} | mix ${f(x)}`);
}
console.log("\nRMS per second (dBFS, from 0 s):"); console.log(Array.from({ length: Math.ceil(DUR) }, (_, i) => Math.round(rms(i, Math.min(DUR, i + 1)))).join(" "));
for (const [name, list] of [["sfx", FX], ["music", MUS]]) console.log(`\n${name} cues: ${list.length}\n  ` + list.sort((a, b) => a.t - b.t).map((c) => `${c.t.toFixed(2)} ${c.id}`).join("; "));
console.log("\nMUSIC reasons: " + rows.filter((r) => MUS.some((c) => c.id === r[0] && c.t.toFixed(2) === r[2])).sort((a, b) => a[2] - b[2]).map((r) => `${r[2]} ${r[4]}`).join("; "));
let lowest = 0, zeros = 0; for (let t = 0; t + 0.25 <= BLACK; t += 0.25) { const v = rms(t, t + 0.25); lowest = Math.min(lowest, v); if (v < -55) zeros++; }
let tail = 0; for (let i = IX(BLACK); i < N; i++) tail = Math.max(tail, Math.abs(x[i]));
console.log(`quietest 0.25 s before black: ${lowest.toFixed(1)} dBFS (windows under -55: ${zeros}); peak after ${BLACK}: ${tail.toFixed(5)}`);
const dur = execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", mixPath], { encoding: "utf8" }).trim();
console.log(`mix ${mixPath}: ${(+dur).toFixed(2)} s, ${L.I} LUFS, true peak ${L.TP} dBTP`);
