// Sound of "Come tomorrow": voices + own score (CLIP/tune.py stems) + real and recorded sounds -> out/legend-nale-ba/mix.wav (1x board clock).
//   nice python3 storyboards/series/legend/nale-ba/tune.py && nice node storyboards/series/legend/nale-ba/nale-ba-mix.mjs [out/legend-nale-ba/mix.wav]
// Cues are typed as S(shot, seconds after its start) or W(line, word), so a new timing.json moves them (re-run tune.py too).
// THE IDEAS: the mother's tune is learned by the thing at the door (10 one wrong note, 13 the witch has it, 28 wrong again);
// her glass bangles clink away when she really goes (6, 9, 17), are silent in the rain (19-26), and clink once on Asha's back (27).
// LEVELS (before the master): one-shots by PEAK dBFS, beds and music by MEAN dBFS of their sounding part, voices -19.5 voiced
// mean (narrator +1). Voice margins (6 dB, narrator 7 dB in 1-4 kHz; music 8 dB under) are computed and ducked until they hold.
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, readdirSync } from "node:fs";
import { execFileSync, spawnSync } from "node:child_process";
import { dirname } from "node:path";
import { shelf } from "../../../../tools/sound/shelf.mjs";
const D = new URL(".", import.meta.url).pathname, ROOT = D + "../../../../", OUT = ROOT + "out/legend-nale-ba";
const TJ = JSON.parse(readFileSync(D + "timing.json", "utf8")), mixPath = process.argv[2] ?? `${OUT}/mix.wav`;
mkdirSync(dirname(mixPath), { recursive: true });
const SR = 44100, DUR = TJ.end, N = Math.round(DUR * SR), SH = {}; for (const s of TJ.shots) SH[s.shot] = s;
const S = (n, s = 0) => SH[n].t0 + s, E = (n, s = 0) => SH[n].t1 + s;
const W = (id, n, s = 0, end = false) => TJ.lines[id].words[n][end ? 2 : 1] + s;
const lin = (d) => Math.pow(10, d / 20), dB = (v) => 20 * Math.log10(Math.max(v, 1e-9)), idx = (t) => Math.min(N, Math.max(0, Math.round(t * SR)));
const pcm = (file, af = "") => { const b = execFileSync("ffmpeg", ["-v", "error", "-i", file, ...(af ? ["-af", af] : []), "-ac", "1", "-ar", String(SR), "-f", "f32le", "-"], { maxBuffer: 1 << 29 }); return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + (b.length & ~3))); };
const peak = (a) => { let p = 0; for (const v of a) p = Math.max(p, Math.abs(v)); return p; };
const meanDb = (a, i0 = 0, i1 = a.length) => { let s = 0; const n = Math.max(1, i1 - i0); for (let i = i0; i < i1; i++) s += a[i] * a[i]; return 10 * Math.log10(s / n + 1e-18); };
const sounding = (a) => { const w = 2205, thr = peak(a) * lin(-30); let s = 0, c = 0; for (let i = 0; i + w <= a.length; i += w) { let e = 0; for (let j = 0; j < w; j++) e += a[i + j] * a[i + j]; e /= w; if (Math.sqrt(e) > thr * 0.25) { s += e; c++; } } return 10 * Math.log10(s / Math.max(1, c) + 1e-18); };
const addAt = (bus, a, t, g = 1) => { const i0 = Math.round(t * SR); for (let j = Math.max(0, -i0); j < a.length && i0 + j < N; j++) bus[i0 + j] += a[j] * g; };
const V = new Float32Array(N), M = new Float32Array(N), X = new Float32Array(N), B = new Float32Array(N), WB = new Float32Array(N);   // voices, music, sounds, beds, water-that-stays
const rows = [], used = new Set(), row = (id, t, level, why) => rows.push([id, t, level, why]);

// ---- VOICES
const LINE = {}, ORDER = Object.keys(TJ.lines).sort((a, b) => TJ.lines[a].at - TJ.lines[b].at);
for (const id of ORDER) {
  const L = TJ.lines[id], a = pcm(`${OUT}/vo/${id}.wav`, "highpass=f=80,acompressor=threshold=-20dB:ratio=2:attack=5:release=120");
  const voiced = L.voiced.map(([x, y]) => [x, Math.max(y, x + 0.05)]);
  let y = a;
  if (L.who === "W" && L.at < S(21)) {   // the witch up to shot 16: a very thin wet small room on her voice; from 21 on NONE
    const wet = new Float32Array(a.length + Math.round(0.12 * SR)), hpA = Math.exp((-2 * Math.PI * 900) / SR); let px = 0, py = 0;
    for (let i = 0; i < a.length; i++) { py = hpA * (py + a[i] - px); px = a[i]; for (const [ms, g] of [[11, 0.3], [19, 0.22], [31, 0.16], [47, 0.1], [68, 0.05]]) wet[i + Math.round((ms * SR) / 1000)] += py * g; }
    for (let i = 0; i < a.length; i++) wet[i] += a[i]; y = wet;
  }
  let s = 0, c = 0; for (const [x, z] of voiced) for (let i = Math.round((x - L.at) * SR); i < Math.min(y.length, Math.round((z - L.at) * SR)); i++) { if (i >= 0) { s += y[i] * y[i]; c++; } }
  const target = L.who === "N" ? -18.5 : -19.5;
  addAt(V, y, L.at, lin(target - 10 * Math.log10(s / c)));
  LINE[id] = { id, who: L.who, at: L.at, end: Math.max(L.voEnd ?? 0, voiced.at(-1)[1]), voiced };
}

// ---- SOUNDS: one(id, time, peak dBFS, why, opts). at:"hit" puts the loudest moment on the time, else the onset.
const one = (id, t, db, why, { take = 0, len = 1.2, pre = "", fi = 0.004, fo = 0.1, skip = 0, at = "on", rate = 1, bus = X, log = true } = {}) => {
  const sh = shelf(id, take); used.add(id);
  const chain = `atrim=start=${(sh.skip + skip).toFixed(3)},asetpts=PTS-STARTPTS${rate !== 1 ? `,asetrate=${Math.round(SR * rate)},aresample=${SR}` : ""}${pre ? "," + pre.replace(/,$/, "") : ""}`;
  let a = pcm(ROOT + sh.file, `aresample=${SR},${chain}`); a = a.slice(0, Math.round(len * SR)); if (!a.length) throw new Error(`empty ${id}#${take}`);
  const ni = Math.round(fi * SR), no = Math.min(a.length, Math.round(fo * SR));
  for (let i = 0; i < ni && i < a.length; i++) a[i] *= i / ni; for (let i = 0; i < no; i++) a[a.length - 1 - i] *= i / no;
  const t0 = at === "hit" ? t - Math.max(0, sh.hit - sh.skip - skip) / rate : t;
  addAt(bus, a, t0, lin(db) / Math.max(1e-6, peak(a)));
  if (log) row(id + (take ? "#" + take : ""), t, `pk ${db}`, why);
};
const bed = (id, a, b, db, why, { take = 0, pre = "", fi = 0.4, fo = 0.4 } = {}) => {   // loops with a 0.3 s crossfade, mean level
  const sh = shelf(id, take); used.add(id); const s = pcm(ROOT + sh.file, `aresample=${SR}${pre ? "," + pre : ""}`).slice(Math.round(sh.skip * SR));
  const L = Math.round((b - a) * SR), xf = Math.min(Math.round(0.3 * SR), s.length >> 2), o = new Float32Array(L);
  for (let p = 0; p < L; p += s.length - xf) for (let j = 0; j < s.length && p + j < L; j++) o[p + j] += s[j] * (p && j < xf ? j / xf : 1) * (j > s.length - xf ? (s.length - j) / xf : 1);
  const g = lin(db - meanDb(o)), ni = fi * SR, no = fo * SR;
  for (let i = 0; i < L; i++) o[i] *= g * Math.min(1, i / Math.max(1, ni), (L - i) / Math.max(1, no));
  addAt(B, o, a); row(id + (take ? "#" + take : ""), a, `mean ${db}`, why);
};
// glass bangles: several glass clinks, pitched up, a thin ring behind them
const bangles = (t, db, why, { n = 4, gap = 0.07, up = 1.6, far = false, ring = -9, bus = X } = {}) => {
  const room = far ? "aecho=0.8:0.7:53|97:0.35|0.2," : "";
  for (let i = 0; i < n; i++) one("s2-marble", t + i * gap + (i % 2) * 0.017, db - (i % 3) * 2.5, why, { take: [0, 2, 5, 1][i % 4], len: 0.35, rate: up + (i % 3) * 0.11, pre: "highpass=f=1500," + room, fo: 0.12, bus, log: i === 0 });
  one("s2-ring", t + 0.01, db + ring, why, { len: 0.55 + n * gap, rate: up * 0.9, pre: "highpass=f=2000," + room, fo: 0.3, bus, log: false });
};
const drip = (t, db, k, bus = X, why = "water off her") => one("vl-drip", t, db, why, { take: k % 8, len: 0.4, rate: 0.9 + (k % 3) * 0.06, pre: "highpass=f=500,lowpass=f=6000", fo: 0.15, bus });
const scratch = (t, db, len, why, take = 0, o = {}) => one("bs-nails-wood", t, db, why, { take, len, pre: "highpass=f=700,lowpass=f=9000", fi: 0.02, fo: Math.min(0.15, len / 2), ...o });
const cloth = (t, db, why, take = 1, len = 0.7, o = {}) => one("bb-cloth", t, db, why, { take, len, pre: "highpass=f=200,lowpass=f=8000", fi: 0.03, fo: len * 0.4, ...o });
const dust = (t, db, why, len = 1.0) => one("bus-dust", t, db, why, { take: 1, len, pre: "highpass=f=900,lowpass=f=7000", fi: 0.04, fo: len * 0.6 });
const feet = (t, db, why, take = 0, o = {}) => one("iz-barestep", t, db, why, { take, len: 0.35, pre: "lowpass=f=5000", ...o });

// ---- beds: room, dry nights (crickets, far dog), wind, rain
bed("cl-room", 0, DUR, -52, "house never dead", { pre: "lowpass=f=900", fi: 0.05, fo: 0.02 });
bed("crickets", 0, S(10), -53, "dry night outside", { pre: "highpass=f=2200,lowpass=f=8000", fi: 0.05 });
bed("crickets-one", S(10), S(13), -55, "evening one cricket", { pre: "highpass=f=2000" });
bed("crickets", S(13), S(19), -54, "dry night again", { take: 1, pre: "highpass=f=2200,lowpass=f=8000" });
bed("bs-wind", 0, S(7), -50, "night air low", { pre: "lowpass=f=1100", fi: 0.05 });
bed("bs-wind", S(7), S(8), -41, "lane from above", { pre: "lowpass=f=1800", fi: 0.2, fo: 0.2 });
bed("bs-wind", S(8), S(10), -50, "night air low", { pre: "lowpass=f=1100" });
bed("bs-wind", S(13), S(19), -50, "night air low", { pre: "lowpass=f=1100" });
bed("storm-wind", S(19), S(21), -37, "storm coming up", { pre: "lowpass=f=3500", fi: 0.2 });
bed("gh-rain", S(20, 1.0), E(20), -29, "rain takes over", { take: 2, pre: "highpass=f=300", fi: 1.3, fo: 0.05 });
bed("rain-attic", S(21), E(21), -31, "rain on tiles", { pre: "lowpass=f=3500", fi: 0.03, fo: 0.08 });
bed("rain-attic", S(22), E(22), -48, "rain, quietest place", { pre: "lowpass=f=2200", fi: 0.3, fo: 0.1 });
bed("rain-attic", S(23), E(25), -39, "rain inside, duller", { pre: "lowpass=f=2600", fi: 0.1, fo: 0.05 });
bed("gh-rain", S(26), E(27), -33, "door stands open", { take: 1, pre: "highpass=f=250", fi: 0.05, fo: 0.05 });
bed("storm-wind", S(26), E(27), -44, "storm behind her", { take: 1, pre: "lowpass=f=2500" });
bed("gh-rain", S(28), DUR, -27, "outside in rain", { take: 3, pre: "highpass=f=250", fi: 0.03, fo: 0.03 });
one("dog-bark-far", 4.55, -30, "far street dog", { len: 1.2, skip: 2.8, pre: "lowpass=f=2500", fo: 0.4 });
one("dog-bark-far", 21.2, -31, "far street dog", { len: 1.4, skip: 2.8, pre: "lowpass=f=2500", fo: 0.4 });
one("dog-bark-far", 57.6, -32, "far street dog", { len: 0.8, skip: 2.8, pre: "lowpass=f=2000", fo: 0.3 });

// ==== 1-2: the finger on the words
scratch(0.12, -17, 0.22, "nail meets wood", 1);
scratch(S(1, 0.4), -13, 1.65, "finger along words", 3);
dust(S(1, 0.7), -26, "chalk dust falls", 1.2);
feet(S(1, 1.7), -34, "children shift", 2); one("s2-scared", S(1, 2.05), -30, "breath held in", { take: 4, len: 0.6 });
drip(0.55, -23, 0); drip(1.6, -25, 1); drip(2.3, -24, 2);
scratch(S(2, 0.02), -14, 0.88, "last hand's breadth", 1);
dust(S(2, 0.9), -22, "white dust drifts", 1.1); drip(S(2, 1.45), -22, 3);
one("cloth-wring", W("L02", 5, 0.02), -24, "cloth sucked in", { len: 0.6, skip: 0.9, pre: "lowpass=f=3000", fo: 0.25 });
// 3: the cloth pulled tight
one("s2-string", S(3, 0.0), -13, "cloth pulled tight", { take: 1, len: 0.45, rate: 0.8 });
one("leather-rub", S(3, 0.05), -19, "folds run away", { len: 0.5, skip: 2.3, pre: "highpass=f=300", fi: 0.05, fo: 0.2 });
drip(S(3, 1.3), -26, 4); drip(S(3, 3.82), -25, 5);
// 4: Ravi slips out of her hand
cloth(S(4, 0.02), -21, "slips her hand", 2, 0.6); feet(S(4, 0.62), -26, "small bare foot", 0); feet(S(4, 1.6), -27, "her grab misses", 1); cloth(S(4, 1.62), -24, "hand grabs after", 1, 0.3);
// 5: the head snaps, she listens; the finger lies by the crack
cloth(S(5, 0.02), -40, "head about to", 3, 0.12);
drip(S(5, 1.0), -24, 6); drip(S(5, 2.25), -26, 7);
one("iz-claw-tap", W("L05", 6, 0.02), -15, "finger touches wood", { take: 1, len: 0.25 }); scratch(W("L05", 6, 0.08), -24, 0.5, "finger settles", 2);
// 6: two knocks that hurt her, she folds up and away
one("dr-knock", W("L06", 4), -8, "finger knocks COME", { take: 0, len: 0.35, at: "hit" });
one("dr-knock", W("L06", 6, 0.45), -9, "finger knocks TOMORROW", { take: 3, len: 0.35, at: "hit" });
cloth(W("L06", 4, 0.06), -24, "shoulders jerk back", 1, 0.3); cloth(W("L06", 6, 0.52), -24, "shoulders jerk again", 2, 0.3);
[[0.0, -22], [0.34, -23], [0.72, -25]].forEach(([u, d], i) => { one("bone-crack", W("L06", 7, u), d, "folds joint by", { take: i, len: 0.35, pre: "lowpass=f=4000" }); cloth(W("L06", 7, u + 0.08), d - 3, "hem drags up", i, 0.35); });
[[0, -13, 1.5], [0.45, -17, 1.65], [0.9, -21, 1.8], [1.3, -26, 1.95], [1.65, -31, 2.1]].forEach(([u, d, r]) => bangles(W("L06", 7, u), d, "bangles leave upward", { up: r, far: u > 0.5, n: 3 }));
[0, 0.55, 1.1].forEach((u, i) => one("mp-tile-tap", W("L06", 7, u + 0.2), -25 - i * 3, "hands on tiles", { len: 0.2, rate: 0.7, pre: "lowpass=f=3000" }));
scratch(W("L06", 12, 0.02, true), -15, 0.4, "one white scratch", 2);
drip(S(6, 0.4), -26, 1); drip(S(6, 2.9), -26, 2);
// 7: bent from door to door, a scratch over each
[[0.25, 1.05, 0], [1.6, 1.0, 1], [2.9, 1.25, 3]].forEach(([u, len, k]) => { scratch(S(7, u), -15 - (k === 0 ? 3 : 0), len, "scratch over door", k); dust(S(7, u + 0.3), -32, "chalk line dust", 0.6); });
[0.1, 1.45, 2.7, 4.05].forEach((u, i) => feet(S(7, u), -27 + i, "bare wet step", i % 2));
[0.8, 2.3, 3.7].forEach((u, i) => drip(S(7, u), -27, i + 3));
one("iz-claw-tap", S(7, 4.55), -16, "stops at theirs", { take: 2, len: 0.2 });
one("bone-crack", S(7, 4.75), -27, "head turns there", { take: 2, len: 0.3, pre: "lowpass=f=3500" });
// 8: one soft knock, then nothing
one("dr-knock", S(8, 0.06), -15, "one soft knock", { take: 5, len: 0.18, pre: "lowpass=f=2500", at: "hit" });
drip(S(8, 1.75), -27, 4, X, "drips at door");
// 9: she drags him away; bangles go; a second scratch
cloth(S(9, 0.02), -17, "vest pulled hard", 1, 0.8); feet(S(9, 0.1), -21, "dragged back step", 0); feet(S(9, 0.45), -23, "dragged back step", 1);
bangles(S(9, 0.2), -17, "bangles go again", { up: 1.7, far: true }); bangles(S(9, 0.62), -23, "further up", { up: 1.95, far: true, n: 3 });
scratch(S(9, 1.02), -13, 0.5, "second mark scratched", 2); drip(S(9, 1.55), -23, 5);
// 10: chalk in the evening; something above leans out
one("chalk", S(10, 0.04), -17, "chalk thickens letters", { take: 1, len: 0.75, pre: "highpass=f=600", fo: 0.15 });
one("chalk", S(10, 0.85), -20, "chalk again", { take: 1, len: 0.5, skip: 1.4, pre: "highpass=f=600", fo: 0.12 });
dust(S(10, 0.5), -32, "dust in light", 0.8); bangles(S(10, 0.3), -24, "Mom's own bangles", { up: 1.5, n: 2 });
cloth(W("L10", 5, -0.2), -28, "she turns round", 3, 0.6);
one("house-creak", W("L10", 9, 0.05), -22, "roof takes weight", { len: 1.3, skip: 0.5, pre: "lowpass=f=1800", fo: 0.5 });
one("mp-tile-tap", W("L10", 12, 0.02), -24, "tile under it", { len: 0.2, rate: 0.6, pre: "lowpass=f=2500" });
one("hand-pat", W("L10", 13, 0.18), -20, "taps her nose", { len: 0.2 });
// 11: the bed: two kisses, fingers up the blanket, a giggle, the finger on the bars
one("iz-kiss", W("L11", 0, 0.02), -20, "kiss on Asha", { len: 0.25 }); one("mp-rustle", S(11, 0.05), -30, "she bends down", { take: 0, len: 0.6, fo: 0.3 });
[0, 0.13, 0.26, 0.39, 0.52].forEach((u, i) => one("iz-cloth", W("L11", 4, u), -28 + i, "fingers run up", { take: 2 + (i % 2), len: 0.12, pre: "highpass=f=600" }));
one("giggle-child", W("L11", 7, 0.0, true), -21, "Ravi giggles", { take: 0, len: 0.6, skip: 0.05, fo: 0.2 });
one("iz-kiss", W("L11", 9, 0.02), -20, "kiss on Ravi", { len: 0.25, rate: 1.1 });
one("mp-rustle", W("L11", 12, 0.0), -26, "strokes them both", { take: 2, len: 0.9, fo: 0.4 });
[W("L11", 4), W("L11", 7), W("L11", 8), W("L11", 10), W("L11", 12), W("L11", 15)].forEach((t, i) => one("cg-iron-ting", t, -23 + (i % 2), "finger on bars", { take: 0, len: 0.22, rate: 0.72, pre: "lowpass=f=5000", fo: 0.15 }));
// 12: Mom goes off; the ribbon
[0.02, 0.34, 0.66, 0.96].forEach((u, i) => feet(S(12, u), -28 - i * 3, "Mom walks away", i % 2, { pre: "lowpass=f=2500" }));
one("brush-swish", S(12, 1.2), -19, "ribbon pulled round", { take: 0, len: 0.6, rate: 0.85 }); one("s2-string", S(12, 1.72), -19, "loop drawn tight", { take: 0, len: 0.3 }); one("vl-sheet-slide", S(12, 1.9), -30, "they lie still", { len: 0.5, fo: 0.3 });
// 13: A only room and drip; B the tune under her, stops; 0.9 s only water
one("hr-drip-drain", S(13, 0.08), -24, "a drip", { take: 1, len: 0.5, bus: WB }); one("s2-floor", S(13, 0.9), -30, "tiptoe at keyhole", { len: 0.35 });
drip(W("L13", 6, 0.18), -23, 0, WB, "only water"); drip(W("L13", 6, 0.45), -26, 3, WB, "only water"); drip(W("L13", 7, -0.12), -28, 6, WB, "only water");
drip(W("L13", 8, 0.1, true), -26, 2); drip(E(13, -0.15), -28, 5);
cloth(W("L13", 10, 0.2), -36, "head tips closer", 3, 0.25);
// 14: forehead to forehead
one("thump-wood", S(14, 0.04), -20, "forehead on wood", { take: 1, len: 0.3, pre: "lowpass=f=1500" });
[W("L14", 1), W("L14", 3), W("L14", 5), W("L14", 8)].forEach((t) => one("iz-woodtick", t, -20, "finger beats time", { take: 1, len: 0.2 }));
drip(S(14, 1.3), -28, 1); drip(S(14, 3.0), -27, 4);
// 15: the bar
one("bs-creak", S(15, 0.05), -12, "bar sticks, creaks", { take: 2, len: 0.75, pre: "highpass=f=180", fo: 0.2 });
one("door-creak-real", S(15, 0.95), -11, "up a hand's", { take: 3, len: 0.6, skip: 0.45, pre: "highpass=f=180", fo: 0.15 });
dust(S(15, 0.55), -22, "dust off bar", 0.7); one("cg-iron-ting", S(15, 1.62), -20, "nearly off hook", { take: 1, len: 0.3, rate: 0.6 });
// 16: she throws herself on it
feet(S(16, -0.04), -16, "Asha leaps in", 0); cloth(S(16, 0.0), -16, "body flies across", 2, 0.35);
one("ks-bar", S(16, 0.1), -3, "bar slams down", { take: 0, len: 0.9, at: "hit", fo: 0.35 });
one("sack-thump", S(16, 0.95), -17, "Ravi sits down", { take: 1, len: 0.6 });
// 17: the biggest hit
one("tk-wet-slide", S(17, 0.36), -11, "wet mask slides", { take: 0, len: 0.55, fi: 0.03, fo: 0.15 });
one("hit-strings", S(17, 0.5), -5, "biggest hit strings", { len: 2.2, fo: 0.8 });
one("hit-deep", S(17, 0.5), -4, "biggest hit low", { len: 2.6, fo: 1.0 });
one("jg-taiko", S(17, 0.5), -4, "biggest hit drum", { take: 0, len: 2.0, fo: 0.8 });
[0.0, 0.15, 0.29, 0.45, 0.58, 0.74, 0.86, 1.03, 1.17, 1.33].forEach((u, i) => scratch(S(17, 1.1 + u), -9 - (i % 3), 0.11, "torn letter by", i % 4, { skip: [0.9, 0.5, 2.1, 0.1][i % 4] + (i > 3 ? 0.2 : 0) }));
[[2.6, -10, 1.5], [2.95, -13, 1.7], [3.3, -17, 1.9], [3.6, -23, 2.15]].forEach(([u, d, r]) => bangles(S(17, u), d, "bangles race away", { up: r, far: u > 2.8, n: 5, gap: 0.055 }));
[2.62, 2.84, 3.04, 3.22].forEach((u, i) => one("mp-tile-tap", S(17, u), -13 - i * 4, "up the wall", { len: 0.2, rate: 0.65 }));
cloth(S(17, 2.6), -15, "hair and hem", 0, 0.9); dust(S(17, 2.9), -23, "dust after her", 0.9);
scratch(S(17, 3.32), -19, 0.3, "third mark", 2);
// 18: counting marks
[0, 1, 2, 3].forEach((i) => { scratch(S(18, i * 0.75 + 0.01), -24, 0.16, "marks add up", i); cloth(S(18, i * 0.75 + 0.05), -31, "Asha stands prouder", i, 0.25); });
// 19: thunder far, the umbrella
one("thunder-far", S(19, 0.05), -17, "thunder far off", { take: 1, len: 2.9, skip: 0.5, fo: 0.8 });
[0.1, 0.55, 1.0].forEach((u, i) => feet(S(19, u), -29, "Mom walking", i % 2, { pre: "lowpass=f=2500" }));
one("cloth-flap", S(19, 0.55), -24, "gust in cloth", { len: 0.7, skip: 2.2, fo: 0.3 }); one("wind-gust", S(19, 1.35), -23, "gust takes umbrella", { len: 1.5, fo: 0.6 });
// 20: one drop, two, a hundred
one("hr-drip-drain", S(20, 0.3), -14, "one drop, step", { take: 0, len: 0.5 }); one("vl-drip", S(20, 0.7), -13, "one drop, door", { take: 3, len: 0.5 });
[1.0, 1.17, 1.29, 1.45, 1.55, 1.68, 1.76].forEach((u, i) => one("hr-drip-drain", S(20, u), -20 + (i % 3), "more drops", { take: 2 + (i % 5), len: 0.25, rate: 1.05 + (i % 3) * 0.1, log: i === 0 }));
one("splat", S(20, 1.4), -20, "splashes up door", { len: 0.4, pre: "highpass=f=600" }); one("splat", S(20, 2.15), -22, "splashes up again", { len: 0.4, rate: 1.2 });
// 21: blows on the door
const blow = (t, db, k) => { one("bs-knock", t, db, "fist on door", { take: k, len: 0.45, at: "hit", pre: "lowpass=f=3500" }); one("jg-taiko", t, db - 3, "door shakes", { take: 1, len: 0.45, pre: "lowpass=f=300", fo: 0.25, log: false }); one("cage-rattle", t + 0.03, db - 13, "bar rattles", { take: k, len: 0.3, log: false }); one("bucket-splash", t + 0.04, db - 9, "water sprays in", { len: 0.35, skip: 0.1, pre: "highpass=f=1200", fo: 0.2 }); dust(t + 0.06, db - 17, "lintel dust", 0.5); };
blow(S(21, 0.02), -4, 1); blow(S(21, 0.5), -5, 2); blow(S(21, 0.9), -4, 4); blow(W("L20", 4, 0.12, true), -7, 6); blow(W("L20", 8, 0.0, true), -5, 1);
one("thunder-close", S(21, 0.06), -9, "thunder right overhead", { take: 0, len: 2.4, at: "hit", fo: 0.9 });
feet(S(21, 1.15), -20, "Ravi runs", 0); feet(S(21, 1.38), -20, "Ravi runs", 1); cloth(S(21, 1.8), -19, "caught and held", 1, 0.6);
// 22: she says it; then only rain, the house, one finger on wet wood
one("cg-iron-ting", S(22, 0.04), -34, "hands on bar", { take: 0, len: 0.15, rate: 0.6 });
one("s2-scared", S(22, 1.02), -31, "breath held", { take: 0, len: 0.5 });
[[1.35, 0.75, 1, 0.62, 1800], [2.25, 0.85, 2, 0.7, 3200], [3.28, 0.55, 0, 0.66, 2200]].forEach(([u, len, take, rate, lp], i) => one("glass-sing", S(22, u), [-29, -26, -29][i], "finger, wet wood", { take, len, rate, pre: `highpass=f=450,lowpass=f=${lp},tremolo=f=17:d=0.55`, fi: 0.1, fo: 0.18 }));
one("house-creak", S(22, 2.75), -36, "old house breathes", { len: 0.6, skip: 2.0, pre: "lowpass=f=1200", fo: 0.3 });
one("hr-drip-drain", S(22, 4.25), -27, "drop on cheek", { take: 3, len: 0.35, rate: 1.2 });
// 23: ear on the door; no bangles; water under the door
one("hr-drip-drain", S(23, 0.25), -24, "one drop", { take: 4, len: 0.4 }); one("wl-breath", S(23, 0.5), -27, "her small breath", { take: 2, len: 0.7, rate: 1.25 });
cloth(S(23, 0.88), -23, "tugs her sleeve", 3, 0.3); one("hand-pat", S(23, 1.2), -23, "hand on lips", { take: 1, len: 0.2 });
one("stream", S(23, 1.36), -23, "water runs in", { len: 1.25, pre: "highpass=f=700,lowpass=f=4500", fi: 0.25, fo: 0.2 }); feet(S(23, 2.1), -31, "toes curl", 2);
// 24: her eyes
one("iz-gasp", W("L22", 2, 0.02), -31, "she thinks it", { len: 0.5, rate: 1.2 }); one("vl-drip", S(24, 2.1), -29, "tear falls", { take: 5, len: 0.3 });
// 25: the bar goes up, her heel in the water
one("wl-breath", S(25, 1.95), -26, "breath let go", { take: 3, len: 0.6, rate: 1.2 });
one("bs-creak", S(25, 2.3), -14, "bar scrapes up", { take: 3, len: 0.8, pre: "highpass=f=180", fo: 0.25 }); one("ks-bar", S(25, 2.95), -13, "bar leaves hook", { take: 2, len: 0.5, rate: 1.2, at: "hit" });
one("splat", S(25, 3.3), -18, "heel in water", { len: 0.4 });
// 26: the door thrown open
one("kr-door-burst", S(26, 0.05), -6, "door thrown open", { take: 1, len: 1.4, at: "hit", fo: 0.6 });
feet(S(26, 0.45), -17, "runs to her", 0); feet(S(26, 0.68), -18, "runs to her", 1); cloth(S(26, 1.0), -18, "into her arms", 2, 0.8);
one("vl-drip", S(26, 1.5), -24, "umbrella drips", { take: 2, len: 0.4 });
// 27: the hug; the umbrella; the hand; ONE clink; the finger
one("wood-clatter", S(27, 0.1), -15, "umbrella drops", { take: 0, len: 0.6 }); one("cloth-flap", S(27, 0.12), -24, "umbrella cloth", { len: 0.35, skip: 2.3 });
cloth(S(27, 0.2), -24, "she kneels", 0, 0.45);
bangles(S(27, 0.55), -4, "ONE bangle clink", { n: 2, gap: 0.05, up: 1.55, ring: -5 });
one("hand-pat", S(27, 0.6), -22, "hand lies down", { take: 2, len: 0.2 });
one("iz-knuckle", S(27, 1.02), -20, "finger unrolls", { take: 0, len: 0.2 }); one("iz-knuckle", S(27, 1.38), -23, "finger unrolls", { take: 2, len: 0.2 }); scratch(S(27, 1.45), -30, 0.7, "up her spine", 2);
drip(S(27, 2.0), -24, 2, X, "water down dress"); drip(S(27, 2.55), -26, 6, X, "water down dress");
feet(S(27, 2.45), -23, "Ravi steps back", 1); one("s2-scared", S(27, 2.85), -24, "hands to mouth", { take: 3, len: 0.6 });
// 28: the door swings shut; the latch on "all"
one("door-creak-real", S(28, 0.08), -14, "door creaks shut", { take: 0, len: 1.35, pre: "highpass=f=200", fi: 0.08, fo: 0.3 });
scratch(S(28, 1.05), -24, 0.3, "finger slips in", 1);
one("bs-latch", W("L26", 3), -5, "latch falls: all", { take: 0, len: 0.45, at: "hit" }); one("thump-wood", W("L26", 3), -15, "door meets frame", { take: 0, len: 0.3, pre: "lowpass=f=900", at: "hit" });

// ---- SCORE (tune.py stems): mean dBFS of the sounding part; rv = small room echo; no tail on the dead stops
const ST = `${OUT}/stems`, MAN = JSON.parse(readFileSync(`${ST}/manifest.json`, "utf8"));
const RV = "apad=pad_dur=0.5,aecho=0.85:0.8:61|97|151:0.20|0.14|0.09", RVL = "apad=pad_dur=0.8,aecho=0.8:0.75:113|197|307:0.34|0.24|0.16,lowpass=f=2600";
const music = (name, db, why, pre = RV) => {
  const m = MAN[name]; if (!m) throw new Error(`no stem ${name}: run tune.py`); const a = pcm(`${ST}/${name}.wav`, pre);
  addAt(M, a, m.t0, lin(db - sounding(a))); row("tune:" + name, m.t0, `mean ${db}`, why);
};
music("hit1", -17, "tense low hit", ""); music("violin3", -26, "tender single violin"); music("cluster3", -41, "cluster barely there"); music("violin4", -24, "small warm joy", "");
music("sting6a", -20, "sting with knock"); music("sting6b", -21, "sting with knock"); music("pulse7", -23, "she comes pulse", ""); music("high8", -32, "thin high string");
music("flute10", -21, "tune, wrong note"); music("flute11", -22, "Mom's tune whole"); music("pad11", -33, "bed under rhyme"); music("flute12", -26, "thin, unfinished tune");
music("flute13", -29, "witch has it", "apad=pad_dur=0.1"); music("flute14", -20, "tune finished, wrong"); music("cello14", -20, "deep and beautiful");
music("climb15", -21, "half steps up", ""); music("hit17", -11, "biggest hit, strings"); music("jerks17", -17, "jerks with finger", "");
music("march18", -20, "sure little march"); music("two19", -23, "two notes only"); music("low20", -26, "very low string"); music("drive21", -19, "strings drive on", "");
music("far24", -27, "far lone flute", RVL); music("rise25", -20, "almost happy rise", "");
music("chord26", -20, "full warm chord"); music("flute26", -18, "the tune, beautiful"); music("violin26", -23, "violin with tune"); music("slide27", -23, "one string slides");
music("last28", -21, "last note wrong");
for (const [a, b] of [[S(17, 3.86), E(17)]]) for (let i = idx(a); i < idx(b); i++) { const g = 1 - (i - idx(a)) / (idx(b) - idx(a)); M[i] *= g * g; }   // 17 ends in nothing
for (let i = idx(S(22)); i < idx(E(23)); i++) M[i] *= i < idx(S(22) + 0.05) ? 1 - (i - idx(S(22))) / (0.05 * SR) : 0;                                   // 21 cut at its end; 22-23: NO MUSIC
for (let i = idx(S(28)); i < idx(W("L26", 0, -0.03)); i++) M[i] *= Math.max(0, 1 - (i - idx(S(28))) / (0.03 * SR));                                    // 28: cut to rain
for (let i = idx(E(28, -0.3)); i < N; i++) M[i] *= Math.max(0, 1 - (i - idx(E(28, -0.3))) / (0.05 * SR));                                               // 0.3 s rain tail

// ---- named silences: everything but the voice and the 13 water goes down 34 dB
const SILENT = [["5 after snap", S(5, 0.15), S(5, 0.45)], ["8 after knock", S(8, 0.24), S(8, 0.54)], ["13 nothing but water", W("L13", 6, 0.02, true), W("L13", 7, -0.02)], ["17 kind face", S(17, 0), S(17, 0.35)]];
for (const [, a, b] of SILENT) for (const bus of [M, X, B]) for (let i = idx(a - 0.015); i < idx(b + 0.015); i++) { const t = i / SR, k = Math.min(1, (t - (a - 0.015)) / 0.015, (b + 0.015 - t) / 0.015); bus[i] *= lin(-34 * Math.max(0, k)); }

for (const bus of [M, B]) for (let i = idx(S(27, 0.4)); i < idx(S(27, 1.0)); i++) { const t = i / SR - S(27, 0.4); bus[i] *= lin(-5 * Math.min(1, t / 0.1, (0.6 - t) / 0.2)); }   // room for the one clink

// ---- DUCK: per line, deepen until the margins hold (music 8 dB under, rest 6 / 7 dB under in 1-4 kHz)
const biq = (a, type, f, q = 0.707) => { const w = (2 * Math.PI * f) / SR, c = Math.cos(w), al = Math.sin(w) / (2 * q), a0 = 1 + al, o = new Float32Array(a.length);
  const [b0, b1, b2] = type === "hp" ? [(1 + c) / 2, -(1 + c), (1 + c) / 2] : [(1 - c) / 2, 1 - c, (1 - c) / 2]; let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let i = 0; i < a.length; i++) { const x = a[i], y = (b0 * x + b1 * x1 + b2 * x2 + 2 * c * y1 - (1 - al) * y2) / a0; o[i] = y; x2 = x1; x1 = x; y2 = y1; y1 = y; } return o; };
const band = (a) => biq(biq(a, "hp", 1000), "lp", 4000);
const spanDb = (a, l) => { let s = 0, c = 0; for (const [x, y] of l.voiced) for (let i = idx(x); i < idx(y); i++) { s += a[i] * a[i]; c++; } return 10 * Math.log10(s / Math.max(1, c) + 1e-18); };
const sfx = new Float32Array(N); for (let i = 0; i < N; i++) sfx[i] = X[i] + B[i] + WB[i];
const NOTCH = (a) => { const hi = band(a), o = new Float32Array(N); for (let i = 0; i < N; i++) o[i] = a[i] - 0.55 * hi[i]; return o; };
const Mn = NOTCH(M), Sn = NOTCH(sfx), Vb = band(V), depth = {}; for (const id of ORDER) depth[id] = [3, 0];
const envelope = (k) => { const red = new Float32Array(N), on = new Float32Array(N);
  for (const id of ORDER) { const l = LINE[id], d = depth[id][k], a0 = l.at - 0.08, a1 = l.end + 0.22; for (let i = idx(a0); i < idx(a1); i++) { const t = i / SR, sh = Math.max(0, Math.min(1, t < l.at ? (t - a0) / 0.08 : t <= l.end ? 1 : 1 - (t - l.end) / 0.22)); red[i] = Math.max(red[i], d * sh); on[i] = Math.max(on[i], sh); } }
  return [red, on]; };
let mDk, sDk, rest;
for (let pass = 0; pass < 12; pass++) {
  const [rm, on] = envelope(0), [rs] = envelope(1); mDk = new Float32Array(N); sDk = new Float32Array(N); rest = new Float32Array(N);
  for (let i = 0; i < N; i++) { mDk[i] = (M[i] * (1 - on[i]) + Mn[i] * on[i]) * lin(-rm[i]); const g = rs[i] > 0 ? Math.min(1, rs[i] / 3) : 0; sDk[i] = (sfx[i] * (1 - g) + Sn[i] * g) * lin(-rs[i]); rest[i] = mDk[i] + sDk[i]; }
  const rb = band(rest), mb = band(mDk), sb = band(sDk); let bad = 0;
  for (const id of ORDER) {
    const l = LINE[id], need = l.who === "N" ? 7.4 : 6.4, v = spanDb(Vb, l), mUnder = spanDb(V, l) - spanDb(mDk, l), margin = v - spanDb(rb, l);
    if (mUnder < 8.8) { depth[id][0] += 9.1 - mUnder; bad++; }
    else if (margin < need) {
      const each = [v - spanDb(mb, l), v - spanDb(sb, l)];                        // which bus is too loud among the words
      for (const k of [0, 1]) if (each[k] < need + 3.2) depth[id][k] += (need + 3.2 - each[k]) * 0.6; bad++;
    }
    l.mUnder = mUnder; l.margin = margin;
  }
  if (!bad) break;
}
const full = new Float32Array(N); for (let i = 0; i < N; i++) full[i] = V[i] + rest[i];

// ---- MASTER
const wavF = (p, a) => { const h = Buffer.alloc(44), data = Buffer.from(a.buffer, a.byteOffset, a.length * 4); h.write("RIFF", 0); h.writeUInt32LE(36 + data.length, 4); h.write("WAVEfmt ", 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(3, 20); h.writeUInt16LE(1, 22); h.writeUInt32LE(SR, 24); h.writeUInt32LE(SR * 4, 28); h.writeUInt16LE(4, 32); h.writeUInt16LE(32, 34); h.write("data", 36); h.writeUInt32LE(data.length, 40); writeFileSync(p, Buffer.concat([h, data])); };
const preWav = `${OUT}/mix-premaster.wav`; wavF(preWav, full);
const loud = (p) => { const e = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", p, "-af", "ebur128=peak=true", "-f", "null", "-"], { encoding: "utf8" }).stderr, s = e.slice(e.lastIndexOf("Summary:")); return { I: parseFloat(s.match(/I:\s+(-?[\d.]+) LUFS/)[1]), TP: parseFloat(s.match(/Peak:\s+(-?[\d.]+) dBFS/)[1]) }; };
const TARGET = -14.5; let gain = TARGET - loud(preWav).I, m;
for (let p = 0; p < 6; p++) {
  execFileSync("ffmpeg", ["-v", "error", "-y", "-i", preWav, "-af", `highpass=f=35,volume=${gain.toFixed(2)}dB,aresample=176400,alimiter=limit=0.80:attack=3:release=60:level=false,aresample=${SR},atrim=0:${DUR.toFixed(4)},afade=t=out:st=${(DUR - 0.02).toFixed(3)}:d=0.02`, "-ar", String(SR), "-ac", "1", "-c:a", "pcm_s16le", mixPath]);
  m = loud(mixPath); if (Math.abs(m.I - TARGET) < 0.25 && m.TP <= -1.5) break; gain += TARGET - m.I - (m.TP > -1.5 ? 0.2 : 0);
}

// ---- REPORT
const out = pcm(mixPath), R = (a, t0, t1) => meanDb(a, idx(t0), Math.min(a.length, idx(t1)));
console.log(`mix ${mixPath.replace(ROOT, "")} ${(out.length / SR).toFixed(3)} s (timing ${DUR}) | ${m.I} LUFS, true peak ${m.TP} dBTP, master ${gain.toFixed(1)} dB | ${m.I >= -15.2 && m.I <= -13.8 && m.TP <= -1.5 ? "PASS" : "FAIL"}`);
rows.sort((a, b) => a[1] - b[1]);
console.log(`CUES ${rows.length} (sounds ${rows.filter((r) => !r[0].startsWith("tune:")).length})   id | time | level | why`);
console.log(rows.map((r) => `${r[0]} ${r[1].toFixed(2)} ${r[2]} ${r[3]}`).join("\n"));
console.log("line margins  id who: dB over all else 1-4 kHz / music under voice dB / duck music,sfx:");
console.log(ORDER.map((id) => { const l = LINE[id]; return `${id}${l.who} ${l.margin.toFixed(1)}/${Math.min(99, l.mUnder).toFixed(0)}/${depth[id][0].toFixed(0)},${depth[id][1].toFixed(0)}`; }).join("  "));
const failL = ORDER.filter((id) => LINE[id].margin < (LINE[id].who === "N" ? 7 : 6) || LINE[id].mUnder < 8);
console.log("lines FAIL:", failL.join(" ") || "none", `| L11 ${R(out, W("L11", 0), W("L11", 15, 0, true)).toFixed(1)} L13 ${R(out, W("L13", 0), W("L13", 10, 0, true)).toFixed(1)} dBFS in mix`);
const restOut = new Float32Array(N); for (let i = 0; i < N; i++) restOut[i] = rest[i] * lin(gain);
for (const [name, a, b] of SILENT) { const before = R(out, a - 1, a - 0.02), sil = R(restOut, a, b); console.log(`silence ${name} ${a.toFixed(2)}-${b.toFixed(2)}: ${sil.toFixed(1)} dB (voice apart), second before ${before.toFixed(1)}, drop ${(before - sil).toFixed(1)} ${before - sil >= 18 ? "PASS" : "FAIL"}`); }
{ const a = S(22, 0.9), b = S(22, 3.9), before = R(out, E(21, -1), E(21)), q = R(out, a, b), mus = R(mDk, a, b);
  console.log(`22 no music ${a.toFixed(2)}-${b.toFixed(2)}: ${q.toFixed(1)} dB, music ${mus < -150 ? "none" : mus.toFixed(1)}, second before the shot ${before.toFixed(1)}, drop ${(before - q).toFixed(1)}`); }
let quiet = []; for (let t = 0; t + 1 <= DUR; t += 0.5) quiet.push([R(out, t, t + 1), t]); quiet.sort((a, b) => a[0] - b[0]);
console.log("quietest 1 s windows:", quiet.slice(0, 4).map(([v, t]) => `${t.toFixed(1)}:${v.toFixed(0)}`).join(" "), "| loudest:", quiet.slice(-3).map(([v, t]) => `${t.toFixed(1)}:${v.toFixed(0)}`).join(" "));
console.log("RMS/s:", Array.from({ length: Math.ceil(DUR) }, (_, i) => R(out, i, Math.min(DUR, i + 1)).toFixed(0)).join(" "));
const before = new Set(); try { const sj = JSON.parse(readFileSync(ROOT + "assets/sfx/horror-shelf.json", "utf8")); for (const s of sj.sounds) if (used.has(s.id) && !s.used) before.add(s.id); } catch {}
console.log("first use in a video:", [...before].join(" ") || "none");
if (mixPath.endsWith("/mix.wav")) {
  const dst = "/mnt/project-files/videos/folklore-legend/nale-ba/sound/"; mkdirSync(dst + "stems/", { recursive: true });
  copyFileSync(mixPath, dst + "mix.wav");
  for (const f of readdirSync(ST)) if (/^(flute|cello14|far24|two19|last28|violin26|slide27|chord26)/.test(f)) copyFileSync(`${ST}/${f}`, dst + "stems/" + f);
  console.log("copied ->", dst);
}
