// Sound mix for The Dullahan: voices + score + sfx -> out/legend-dullahan/mix.wav (1x, 89.30 s).
//   node storyboards/series/legend/dullahan/dullahan-mix.mjs [out/legend-dullahan/mix.wav]
// Idea: SILENCE IS THE MONSTER'S MUSIC. Every "Kate." kills one layer of the house (rain 0.95, fire 45.85, clock 55.15).
// Unlike the Kuntilanak mix the buses are summed here in JS (same idea: voice bus, ducked rest bus), so every level is a
// number in dBFS and a stop is exact to the sample. ffmpeg only decodes, filters and designs.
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
const cue = (bus, id, file, t, x, lv, note = "") => { const y = limit(atLevel(x, lv), -4).y; put(bus, y, t); rows.push([id, file, t.toFixed(2), `${lv} dB`, note]); };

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
const MISS = C.eyesStop, MISSTO = MISS + 0.5;   // one beat is missing from 65.45
const HO = design("heart-old", 8.2);
for (let t = C.heartOld[0]; t < C.lunge - 0.6; t += 60 / 62) { if (t > MISS - 0.66 && t < MISSTO) continue; HO.add(lubdub, t - C.heartOld[0], -28); }
save(HO);
const HY = design("heart-young", 4.6);
for (let t = C.heartKate[0]; t < C.lunge - 0.3; t += 0.4) {
  if (t > MISS - 0.3 && t < MISSTO) continue;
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

// ---- score
const bod = take("cg-m06-bodhran", 0, { len: 1.1, af: "lowpass=f=900", fo: 0.5 });
for (const t of [4.75, 8.3, 10.3]) cue(score, "bodhran low beat", "cg-m06-bodhran#0", t, bod, -19);
cue(score, "bodhran HARD", "cg-m06-bodhran#0", C.grip, take("cg-m06-bodhran", 0, { len: 1.3, af: "lowpass=f=2400", fo: 0.6 }), -10);
const cello = (skip, len, fi, fo) => take("hk-climb", 1, { skip, len, fi, fo });
const ramp = (x, from, to) => x.map((v, i) => v * lin(from + (to - from) * (i / x.length)));
for (const [i, t] of [16.15, 16.65, 17.15].entries()) cue(score, "cello short stroke", "hk-climb#1", t, cello(5.6 + i * 0.3, 0.26, 0.02, 0.12), -22);
cue(score, "cello long low note", "hk-climb#1", 17.95, cello(14.0, 2.25, 0.2, 0.5), -23);
cue(score, "cello walks with the light", "hk-climb#1", 27.0, cello(2.6, 3.5, 0.15, 0.5), -22);
cue(score, "cello rises", "hk-climb#1", 41.6, ramp(cello(9.5, 2.75, 0.3, 0.05), -9, 0), -21);
cue(score, "cello swell to the call", "hk-climb#1", 44.35, ramp(cello(14.4, C.call2 - 0.02 - 44.35, 0.05, 0.02), -7, 0), -16);
const tune = (len, fo) => take("cg-m02-fiddle", 0, { skip: 0.17, len, fi: 0.02, fo });
cue(score, "FIDDLE, Grandma (breaks off mid-note 55.05)", "cg-m02-fiddle#0", C.fiddle, tune(55.05 - C.fiddle, 0.005), -20);
cue(score, "FIDDLE, farewell (same tune)", "cg-m02-fiddle#0", 73.2, tune(75.6 - 73.2, 0.3), -20);
cue(score, "warm string chord", "ax-dawn#1", 78.05, take("ax-dawn", 1, { skip: 3.0, len: 1.95, fi: 0.25, fo: 0.45 }), -24);

// ---- sfx
const F = (bus, id, lib, k, t, lv, o = {}, note = "") => cue(bus, id, `${lib}#${k}`, t, take(lib, k, o), lv, note);
cue(sfx, "gallop, wet stone, cut dead", "hooves-gallop.wav", 0, GAL.x.slice(), -8);
F(sfx, "rope creak (head swings)", "bs-chair", 0, 8.9, -28, { len: 0.5, af: "rubberband=pitch=1.3,highpass=f=250", fo: 0.15 }, "rope-creak.wav");
for (const t of [9.6, 31.8]) cue(sfx, "rope creak", "rope-creak.wav", t, fade(RC.x.slice(0, IX(t > 31 ? 0.18 : 0.6)), 0.004, 0.08), -29);
F(sfx, "wind, kills the candle", "dr-wind", 1, 11.45, -19, { skip: 1.2, len: 0.55, fi: 0.1, fo: 0.15 });
F(sfx, "candle out", "bs-snuff", 0, 11.6, -24, { len: 0.5, fo: 0.2 });
F(sfx, "half-door slam", "door-slam", 2, C.slam - 0.01, -13, { skip: 0.01, len: 0.7, fo: 0.2 });
F(sfx, "bolt shot", "ax-bolt", 2, C.bolt - 0.06, -19, { skip: 1.45, len: 0.35, fo: 0.08 });
F(sfx, "bolt slides back", "ax-bolt", 1, C.boltBack, -21, { skip: 0.13, len: 0.6, fo: 0.08 });
F(sfx, "hinge, top leaf", "bs-creak", 3, C.topOpen[0], -24, { skip: 0.13, len: C.topOpen[1] - C.topOpen[0], fo: 0.15 });
cue(sfx, "hooves shift outside", "hooves-shift.wav", 28.8, SHIFT.x.slice(), -27);
F(sfx, "table cloth down", "vl-cloth-throw", 6, C.cloth - 0.05, -23, { skip: 0.11, fo: 0.08 });
F(sfx, "rush of hair", "dr-hair-hiss", 1, C.gone[0], -21, { len: 0.5, fi: 0.05, fo: 0.2 });
F(sfx, "rush of cloth", "vl-cloth-throw", 2, C.gone[0] + 0.03, -18, { skip: 0.04 });
F(sfx, "coat cloth (buttons)", "dr-cloth-rasp", 1, 49.4, -28, { len: 0.8, fo: 0.2 });
F(sfx, "plate rocks on wood", "plates-clink", 1, 50.2, -27, { len: 1.2, af: "lowpass=f=4500", fo: 0.3 });
F(sfx, "coat cloth (Kate grabs it)", "bb-cloth", 1, 51.3, -27, { skip: 0.09, len: 0.9, fo: 0.2 });
F(sfx, "floorboard", "ax-creak", 0, 56.4 - 0.05, -25, { len: 0.7, fo: 0.15 });
F(sfx, "coat cloth", "dr-cloth-rasp", 3, 57.5, -31, { len: 0.6, fo: 0.2 });
F(sfx, "lunge, cloth only", "vl-cloth-throw", 1, C.lunge - 0.02, -16, { skip: 0.12 });
F(sfx, "lunge, cloth tail", "bb-cloth", 1, C.lunge + 0.06, -22, { skip: 0.13, len: 0.5, fo: 0.15 });
F(sfx, "her cloth, face to face", "dr-cloth-rasp", 0, 68.75, -30, { fo: 0.2 });
cue(sfx, "heart, old (62 bpm)", "heart-old.wav", C.heartOld[0], HO.x.slice(), -27, "one beat missing at 65.45");
cue(sfx, "heart, young (150 bpm, growing)", "heart-young.wav", C.heartKate[0], HY.x.slice(), -18, "one beat missing at 65.45");
// drops burst as they ride: denser and denser 75.6-77
const DRIPS = [["vl-drip", 6], ["vl-drip", 7], ["hr-drip-drain", 0], ["hr-drip-drain", 3], ["hr-drip-drain", 6], ["hr-drip-drain", 7]].map(([i, k]) => take(i, k, { len: 0.22, af: "highpass=f=500", fo: 0.08 }));
{ let n = 0; for (let t = C.release; t < 77.0; t += 0.24 - 0.2 * Math.min(1, (t - C.release) / 1.4) + rnd() * 0.04) put(sfx, atLevel(DRIPS[n++ % 6], -27 + rnd() * 6), t);
  rows.push(["drops bursting", "vl-drip, hr-drip-drain", `${C.release}-77.0`, "-27..-21 dB", `${n} drops`]); }
cue(away, "hooves gallop off, STOP", "hooves-off.wav", C.release, OFF.x.slice(), -13);
const FEET = [78.2, 78.43, 78.68, 78.9, 79.14, 79.36];
FEET.forEach((t, i) => put(sfx, atLevel(take("gh-wetstep", [1, 4, 6, 2][i % 4], { len: 0.2, af: "lowpass=f=3000", fo: 0.06 }), -27 + i * 0.6), t));
rows.push(["bare feet running on stone", "gh-wetstep", `${FEET[0]}-${FEET[5]}`, "-27..-24 dB", ""]);
cue(sfx, "clock strikes twelve", "clock-strike.wav", C.strokes[0], ST.x.slice(0, IX(C.rainStop2 - C.strokes[0])), -15);
for (const t of [86.55, 87.05, 87.55]) { put(sfx, atLevel(thump, -25), t); put(sfx, atLevel(thump, -29), t + 0.17); }
rows.push(["her heart, last shot", "heartbeat#1", "86.55-87.72", "-25 dB", ""]);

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
const fireL = layer(fire, [[0, C.fireStop], [C.fireGo, BLACK]], auto([[0, -35], [12.6, -35], [12.75, -30], [15.8, -30], [16.0, -34], [44.3, -34], [45.3, -28], [C.fireGo, -34], [79.8, -34], [80.3, -42], [82.0, -42], [82.35, -35], [C.rainStop2 - 0.01, -35], [C.rainStop2 + 0.02, -47], [BLACK, -47]]), true);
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
for (let i = 0; i < N; i++) house[i] = rainL[i] + fireL[i] + clockL[i] + (i < IX(BLACK) ? room[i] : 0);
rows.push(["RAIN layer", "window-rain#0 + gh-rain#2", `0-${C.rainStop}, 75.9-${C.rainStop2}`, "-19; back -30, -23 under the strikes (dB rms)", "back: drops 75.6-77"]);
rows.push(["FIRE layer", "bs-fire#3", `0-${C.fireStop}, ${C.fireGo}-${BLACK}`, "-37..-28 dB rms", `after ${C.rainStop2}: -47`]);
rows.push(["CLOCK layer", "clock-tick#0 (1 per s)", `0.15-54.15, ${C.clockGo}-${BLACK}`, "-27 (loud -23/-21, after midnight -34) dB", ""]);
rows.push(["room floor", "cl-room#1 flattened", `0-${BLACK}`, "-44 dB rms", ""]);
const BREATH = [[1.55, 2, -37], [5.9, 3, -39], [10.7, 1, -38], [46.0, 3, -40], [55.35, 2, -38], [58.0, 3, -40], [68.0, 1, -36], [85.2, 2, -37], [87.7, 3, -40]];
for (const [t, k, lv] of BREATH) cue(sfx, "her breath", `dr-breath#${k}`, t, take("dr-breath", k, { len: 1.6, fi: 0.3, fo: 0.5, af: "highpass=f=200" }), lv);
for (const [t, k] of [[2.2, 0], [6.5, 2], [66.4, 2]]) F(sfx, "floorboard, tiny", "ax-creak", k, t, -36, { fo: 0.1 });
F(sfx, "his breath in (chest fills)", "low-breath", 0, 44.4, -24, { len: C.call2 - 0.03 - 44.4, fi: 0.3, fo: 0.03 });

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
const restRaw = new Float32Array(N);
for (let i = 0; i < N; i++) {
  const d = talk[i], c = talkCall[i];
  restRaw[i] = sfx[i] * lin(-9 * Math.max(d, c)) + score[i] * lin(-14 * Math.max(d, c)) + house[i] * lin(-8 * d) + away[i] * lin(-3 * d);
}
const cut = (x) => { for (let i = IX(BLACK - 0.005); i < N; i++) x[i] *= Math.max(0, (BLACK * SR - i) / IX(0.005)); return x; };
const master = (gain) => {
  const voice = new Float32Array(N); let vred = 0;
  for (const id of ORDER) { const r = limit(VO[id].map((v) => v * lin(gain)), -2.6); vred = Math.max(vred, r.red); put(voice, r.y, TJ.lines[id].at); }
  const rest = limit(restRaw.slice(), -3.5);
  const mix = new Float32Array(N); for (let i = 0; i < N; i++) mix[i] = voice[i] + rest.y[i];
  const all = limit(cut(mix), -2.5);
  cut(voice); cut(rest.y);
  return { voice, rest: rest.y, mix: all.y, vred, rred: rest.red, mred: all.red };
};
const loud = (p) => { const e = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", p, "-af", "ebur128=peak=true", "-f", "null", "-"], { encoding: "utf8" }).stderr, s = e.slice(e.lastIndexOf("Summary:"));
  return { I: parseFloat(s.match(/I:\s+(-?[\d.]+) LUFS/)[1]), TP: parseFloat(s.match(/Peak:\s+(-?[\d.]+) dBFS/)[1]) }; };
const VMAX = Number(process.env.VMAX) || 4;   // voices stay untouched except peak catching: never more than +4 dB into the ceiling
let gain = 2.5, m, L;
for (let pass = 0; pass < 4; pass++) {
  m = master(gain); writeF32(mixPath, m.mix, ["-c:a", "pcm_s16le"]); L = loud(mixPath);
  console.log("pass", pass, "voice gain", gain.toFixed(2), "I", L.I, "TP", L.TP);
  const next = Math.min(VMAX, gain + (-14 - L.I));
  if (pass === 3 || Math.abs(next - gain) <= 0.2) break;
  gain = next;
}
try { execFileSync("rm", ["-f", `${OUT}/.tmp.wav`]); } catch {}

// ---- print + checks
console.log("CUES (id | file | time | loudest 0.25 s in dBFS, before ducking | note)");
for (const r of rows.sort((a, b) => parseFloat(a[2]) - parseFloat(b[2]))) console.log(" ", r.filter(Boolean).join(" | "));
console.log(`\nvoice gain ${gain.toFixed(2)} dB; max peak reduction: voice files ${m.vred.toFixed(1)} dB, rest ${m.rred.toFixed(1)} dB, sum ${m.mred.toFixed(1)} dB`);
const band = (x) => { writeF32(`${OUT}/.band.wav`, x, ["-c:a", "pcm_f32le"]); return decode(`${OUT}/.band.wav`, "highpass=f=1000,highpass=f=1000,lowpass=f=4000,lowpass=f=4000"); };
const bv = band(m.voice), br = band(m.rest); execFileSync("rm", ["-f", `${OUT}/.band.wav`]);
console.log("\nLINES (id who at end | margin voice - rest, 1-4 kHz, voiced spans)");
const bad = [];
for (const id of ORDER) {
  let v = 0, r = 0; for (const [a, b] of TJ.lines[id].voiced) for (let i = IX(a); i < Math.min(N, IX(b)); i++) { v += bv[i] ** 2; r += br[i] ** 2; }
  const d = 10 * Math.log10(v / Math.max(r, 1e-12)); if (d < 6) bad.push(id);
  console.log(`  ${id} ${TJ.lines[id].who} ${TJ.lines[id].at.toFixed(2)} ${(TJ.lines[id].at + VO[id].length / SR).toFixed(2)} | ${d.toFixed(1)} dB`);
}
console.log("lines under 6 dB:", bad.join(" ") || "none");
const x = m.mix, rms = (a, b) => rmsA(x, IX(a), IX(b));
console.log("\nDROPS (RMS dBFS per 0.25 s, 4 before | 6 after the cue)");
for (const t of [C.rainStop, C.fireStop, C.clockStop, C.rainStop2]) {
  const row = (from, k) => Array.from({ length: k }, (_, i) => rms(from + i * 0.25, from + (i + 1) * 0.25).toFixed(1)).join(" ");
  // the floor = voice-free and tick-free windows in the 3 s after the cue
  const ticked = (a) => TICKS.some((q) => q < a + 0.25 && q + 0.3 > a && (q < C.clockStop || q >= C.clockGo));
  const free = []; for (let a = t + 0.03; a < t + 3; a += 0.05) if (!ticked(a) && !ORDER.some((id) => TJ.lines[id].voiced.some(([p, q]) => q > a && p < a + 0.25))) free.push(rms(a, a + 0.25));
  free.sort((a, b) => a - b);
  const before = rms(Math.max(0, t - 1), t), med = free[free.length >> 1];
  console.log(`  ${t}: ${row(Math.max(0, t - 1), t < 1 ? 3 : 4)} | ${row(t + 0.03, 6)}   scene ${before.toFixed(1)} -> floor ${med.toFixed(1)} (median, ${free.length} windows, no voice/tick) = ${(before - med).toFixed(1)} dB under`);
}
let lowest = 0, zeros = 0; for (let t = 0; t + 0.25 <= BLACK; t += 0.25) { const v = rms(t, t + 0.25); lowest = Math.min(lowest, v); if (v < -55) zeros++; }
let tail = 0; for (let i = IX(BLACK); i < N; i++) tail = Math.max(tail, Math.abs(x[i]));
console.log(`quietest 0.25 s before black: ${lowest.toFixed(1)} dBFS (windows under -55: ${zeros}); peak after ${BLACK}: ${tail.toFixed(5)}`);
const dur = execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", mixPath], { encoding: "utf8" }).trim();
console.log(`mix ${mixPath}: ${(+dur).toFixed(2)} s, ${L.I} LUFS, true peak ${L.TP} dBTP`);
