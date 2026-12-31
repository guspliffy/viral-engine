// Sound of "Wake the dead": voices + own score (draug-score.py stems) + orchestra cues + recorded sounds -> out/legend-draug/mix.wav (stereo, 1x board clock).
//   nice python3 CLIP/draug-score.py && nice node CLIP/draug-mix.mjs [out/legend-draug/mix.wav]        CLIP = storyboards/series/legend/draug
// Cues are typed as S(shot, seconds after its start), F(shot, framing, seconds) or W(line, word), so a new timing.json moves them (re-run draug-score.py too).
// Their seconds come from the scene code tools/svg2d/lib/legend-dr2-scene-{yard,home,boat,shore,end}.mjs (st1 .. st18, STATE[..], stateOf), named per shot below.
// THE IDEA: two rhythms fight. The sea = waves of 2.4 s and mussel shells: tick (one opens), clack (all), snap (shut). The land = wood: thud, TOCK. The last TOCK is the last sound.
// LEVELS (before the master): one-shots by PEAK dBFS, beds and music by MEAN dBFS of their sounding part, voices -19.5 voiced mean (narrator +1).
// Voice margins (6 dB, narrator 7 dB in 1-4 kHz; music 8 dB under) are computed and ducked until they hold. A voice that is missing is skipped.
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, readdirSync, existsSync } from "node:fs";
import { execFileSync, spawnSync } from "node:child_process";
import { dirname } from "node:path";
import { shelf } from "../../../../tools/sound/shelf.mjs";
const D = new URL(".", import.meta.url).pathname, ROOT = D + "../../../../", OUT = ROOT + "out/legend-draug";
const TJ = JSON.parse(readFileSync(D + "timing.json", "utf8")), mixPath = process.argv[2] ?? `${OUT}/mix.wav`;
mkdirSync(dirname(mixPath), { recursive: true });
const SR = 44100, DUR = TJ.end, N = Math.round(DUR * SR), SH = {}; for (const s of TJ.shots) SH[s.shot] = s;
const S = (n, s = 0) => SH[n].t0 + s, E = (n, s = 0) => SH[n].t1 + s, F = (n, k, s = 0) => SH[n].framings.find((f) => f[0] === k)[1] + s;
const W = (id, w, s = 0, end = false) => { const L = TJ.lines[id], q = typeof w === "number" ? L.words[w] : L.words.find((x) => x[0].toLowerCase().startsWith(w)); return q[end ? 2 : 1] + s; };
const lin = (d) => Math.pow(10, d / 20), dB = (v) => 20 * Math.log10(Math.max(v, 1e-9)), idx = (t) => Math.min(N, Math.max(0, Math.round(t * SR)));
const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const cache = new Map();
const pcm = (file, af = "", ch = 1) => { const key = file + "|" + af + ch; if (cache.has(key)) return cache.get(key); const b = execFileSync("ffmpeg", ["-v", "error", "-i", file, ...(af ? ["-af", af] : []), "-ac", String(ch), "-ar", String(SR), "-f", "f32le", "-"], { maxBuffer: 1 << 29 }), a = new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + (b.length & ~3))); cache.set(key, a); return a; };
const peak = (a) => { let p = 0; for (const v of a) p = Math.max(p, Math.abs(v)); return p; };
const meanDb = (a, i0 = 0, i1 = a.length) => { let s = 0; const n = Math.max(1, i1 - i0); for (let i = i0; i < i1; i++) s += a[i] * a[i]; return 10 * Math.log10(s / n + 1e-18); };
const sounding = (a) => { const w = 2205, thr = peak(a) * lin(-30); let s = 0, c = 0; for (let i = 0; i + w <= a.length; i += w) { let e = 0; for (let j = 0; j < w; j++) e += a[i + j] * a[i + j]; e /= w; if (Math.sqrt(e) > thr * 0.25) { s += e; c++; } } return 10 * Math.log10(s / Math.max(1, c) + 1e-18); };
// a bus is stereo { l, r }; pan -1 .. 1, equal power, centre = 1 in both (so a mono sum keeps the level)
const bus2 = () => ({ l: new Float32Array(N), r: new Float32Array(N) }), midOf = (b) => { const o = new Float32Array(N); for (let i = 0; i < N; i++) o[i] = (b.l[i] + b.r[i]) / 2; return o; };
const addAt = (bus, a, t, g = 1, pan = 0) => { const i0 = Math.round(t * SR), th = (pan + 1) * Math.PI / 4, gl = g * Math.cos(th) * Math.SQRT2, gr = g * Math.sin(th) * Math.SQRT2; for (let j = Math.max(0, -i0); j < a.length && i0 + j < N; j++) { bus.l[i0 + j] += a[j] * gl; bus.r[i0 + j] += a[j] * gr; } };
const V = new Float32Array(N), M = bus2(), X = bus2(), B = bus2();   // voices (centre), music, sounds, beds
const rows = [], used = new Set(), row = (id, t, level, why) => rows.push([id, t, level, why]);

// ---- VOICES: Liv and Ola sound from their place (early reflections only, never muffled); the narrator and Grandma are close
const ROOMS = { snow: [[23, 0.1], [61, 0.06]], boat: [[9, 0.26], [17, 0.2], [29, 0.15], [43, 0.1], [61, 0.06]], yard: [[31, 0.12], [83, 0.09]], home: [[7, 0.14], [13, 0.1], [21, 0.06]] };
const PLACE = { L03: "home", L05: "snow", L06: "boat", L09: "boat", L12: "snow", L15: "yard", L19: "snow", L21: "home", L23: "snow", L24: "snow" }, TRIM = { L12: -0.5, L15: 1 };
const LINE = {}, ORDER = Object.keys(TJ.lines).filter((id) => existsSync(`${OUT}/vo/${id}.wav`)).sort((a, b) => TJ.lines[a].at - TJ.lines[b].at), MISSING = Object.keys(TJ.lines).filter((id) => !ORDER.includes(id));
for (const id of ORDER) {
  const L = TJ.lines[id], a = pcm(`${OUT}/vo/${id}.wav`, "highpass=f=80,acompressor=threshold=-20dB:ratio=2:attack=5:release=120");
  const voiced = L.voiced.map(([x, y]) => [x, Math.max(y, x + 0.05)]); let y = a;
  if (PLACE[id]) { const wet = new Float32Array(a.length + Math.round(0.1 * SR)), hpA = Math.exp((-2 * Math.PI * 500) / SR); let px = 0, py = 0; for (let i = 0; i < a.length; i++) { py = hpA * (py + a[i] - px); px = a[i]; for (const [ms, g] of ROOMS[PLACE[id]]) wet[i + Math.round((ms * SR) / 1000)] += py * g; } for (let i = 0; i < a.length; i++) wet[i] += a[i]; y = wet; }
  let s = 0, c = 0; for (const [x, z] of voiced) for (let i = Math.round((x - L.at) * SR); i < Math.min(y.length, Math.round((z - L.at) * SR)); i++) if (i >= 0) { s += y[i] * y[i]; c++; }
  const g = lin((L.who === "N" ? -18.5 : -19.5) + (TRIM[id] ?? 0) - 10 * Math.log10(s / c)), i0 = Math.round(L.at * SR); for (let j = 0; j < y.length && i0 + j < N; j++) V[i0 + j] += y[j] * g;
  LINE[id] = { id, who: L.who, at: L.at, end: Math.max(L.voEnd ?? 0, voiced.at(-1)[1]), voiced };
}

// ---- SOUNDS: one(id, time, peak dBFS, why, opts). at:"hit" puts the loudest moment on the time, else the onset.
const PLAY = [];   // for the audibility check
// dB on top, from the first audibility check (an effect that was covered by its own shot's music or water)
const LIFT = { "kelp over wall": 11, "kelp parts": 9, "bench creaks": 5, "bowl in mittens": 5, "wet boards creak": 6, "Liv gasps": 6, "boots over boards": 5, "water pulls below": 5, "shut shells shiver": 9, "three steps": 5, "row steps": 5, "runs back": 5, "boot strains": 4, "wave gathers": 6, "wall shakes": 5, "claws slap stone": 5, "he climbs behind": 4, "Ola looks round": 8, "lid comes down": 9, "boards give way": 7, "kelp flies": 10, "kelp lands": 7, "water runs down": 8, "hand through gap": 5, "Liv shrinks": 6, "light goes out": 9, "sea runs back": 5, "eyes open, dry": 4, "straw rustles": 7, "straw": 5, "spoon on lid": 7 };
const one = (id, t, db, why, { take = 0, len = 1.2, pre = "", fi = 0.004, fo = 0.1, skip = 0, at = "on", rate = 1, bus = X, log = true, pan = 0 } = {}) => {
  const sh = shelf(id, take); used.add(id); db += LIFT[why] ?? 0; if (at === "hit") skip = Math.max(skip, sh.hit - sh.skip - 0.09);   // a late hit: start 90 ms before it
  const chain = `atrim=start=${(sh.skip + skip).toFixed(3)},asetpts=PTS-STARTPTS${rate !== 1 ? `,asetrate=${Math.round(SR * rate)},aresample=${SR}` : ""}${pre ? "," + pre.replace(/,$/, "") : ""}`;
  const a = pcm(ROOT + sh.file, `aresample=${SR},${chain}`).slice(0, Math.round(len * SR)); if (!a.length) throw new Error(`empty ${id}#${take}`);
  const ni = Math.round(fi * SR), no = Math.min(a.length, Math.round(fo * SR));
  for (let i = 0; i < ni && i < a.length; i++) a[i] *= i / ni; for (let i = 0; i < no; i++) a[a.length - 1 - i] *= i / no;
  addAt(bus, a, at === "hit" ? t - Math.max(0, sh.hit - sh.skip - skip) / rate : t, lin(db) / Math.max(1e-6, peak(a)), pan);
  if (log) { row(id + (take ? "#" + take : ""), t, `pk ${db}`, why); PLAY.push({ id, t, why, a, i0: Math.round((at === "hit" ? t - Math.max(0, sh.hit - sh.skip - skip) / rate : t) * SR), g: lin(db) / Math.max(1e-6, peak(a)) }); }
};
const bed = (id, a, b, db, why, { take = 0, pre = "", fi = 0.4, fo = 0.4, skip = 0, width = 0.5 } = {}) => {   // loops with a 0.3 s crossfade, mean level; the right side runs 1.7 s behind = wide
  const sh = shelf(id, take); used.add(id); const s0 = pcm(ROOT + sh.file, `aresample=${SR}${pre ? "," + pre : ""}`), s = s0.slice(Math.round((sh.skip + skip) * SR)), Ln = Math.round((b - a) * SR), xf = Math.min(Math.round(0.3 * SR), s.length >> 2);
  const mk = (off) => { const o = new Float32Array(Ln); for (let p = -off; p < Ln; p += s.length - xf) for (let j = Math.max(0, -p); j < s.length && p + j < Ln; j++) o[p + j] += s[j] * (p > -off && j < xf ? j / xf : 1) * (j > s.length - xf ? (s.length - j) / xf : 1); return o; };
  const o = mk(0), q = mk(Math.min(Math.round(1.7 * SR), s.length >> 1)), g = lin(db - meanDb(o)), ni = fi * SR, no = fo * SR;
  for (const c of [o, q]) for (let i = 0; i < Ln; i++) c[i] *= g * Math.min(1, i / Math.max(1, ni), (Ln - i) / Math.max(1, no));
  addAt(B, o, a, 0.8, -width); addAt(B, q, a, 0.8, width); row(id + (take ? "#" + take : ""), a, `mean ${db}`, why);
};
const far = (lp = 1800, wet = 0.35) => `lowpass=f=${lp},aecho=0.85:0.7:173|311|467:${wet}|${(wet * 0.6).toFixed(2)}|${(wet * 0.35).toFixed(2)}`;
// ---- the shells: real dry clacks of bone and nail, pitched up; hollow, small, hard
const shell = (t, db, why, k = 0, { pan = 0, up = 1, log = true, bus = X } = {}) => {
  one("bone-clack-earth", t, db, why, { take: [0, 1, 4, 5][k % 4], len: 0.07, rate: up * (1.35 + 0.5 * hash(k * 1.7)), pre: "highpass=f=700", fi: 0.001, fo: 0.03, pan, log, bus });
  one("iz-claw-tap", t + 0.004, db - 5, why, { take: k % 3, len: 0.05, rate: up * (1 + 0.3 * hash(k * 2.3)), pre: "highpass=f=900", fi: 0.001, fo: 0.02, pan, log: false, bus });
};
const shells = (t, n, span, db, why, seed = 0, width = 0.8, shape = 1) => { for (let i = 0; i < n; i++) { const u = (i + 0.7 * hash(seed + i * 3.1)) / n; shell(t + span * u ** shape, db - 7 * hash(seed + i * 5.7) - (i % 3), why, i + seed, { pan: width * (2 * hash(seed + i * 7.9) - 1), log: false }); } row(`shells x${n}`, t, `pk ${db}`, why); };
// ---- feet in snow: single real steps cut out of long takes
const SNOW = [[1, 1.03], [4, 1.64], [1, 1.69], [3, 1.29], [1, 2.36], [4, 2.82], [1, 4.19], [3, 4.92], [4, 3.62], [0, 3.21]];
const snow = (t, db, why, k = 0, { pan = 0, rate = 1.1, len = 0.27, log = true, pre = "highpass=f=90" } = {}) => { const [take, at] = SNOW[k % SNOW.length]; one("steps-snow-real", t, db, why, { take, skip: at - shelf("steps-snow-real", take).skip, len, rate, pre, fi: 0.006, fo: 0.1, pan: pan + (k % 2 ? 0.08 : -0.08), log }); };
const run = (a, b, step, db, why, o = {}) => { let k = 0; for (let t = a; t < b - 0.02; t += step) { snow(t, db + (k % 2 ? -1.5 : 0) + (o.rise ?? 0) * (t - a) / (b - a), why, k + (o.k ?? 0), { ...o, log: k === 0 }); k++; } };
// ---- wood: a coffin board that lands upright in frozen earth
const thud = (t, db, why, k = 0, { pan = 0, big = 0, log = true } = {}) => {
  one("ks-bar", t, db, why, { take: [0, 1, 3][k % 3], len: 0.7, at: "hit", rate: [0.8, 0.88, 0.76][k % 3], fo: 0.35, pan, log });
  one("bus-wood", t, db - 1, why, { take: k % 2, len: 0.45, at: "hit", rate: 0.85, fo: 0.2, pan, log: false }); one("mortar-thud", t, db - 5, why, { take: k % 4, len: 0.6, at: "hit", rate: 0.8, fo: 0.3, pan, log: false });
  if (big) one("jg-taiko", t, db + big, why, { take: k % 2, len: 1.6, at: "hit", rate: 0.85, fo: 0.9, pan: pan * 0.5, log: false });
};
// ---- TOCK: hammer on wood, dry, wood on wood
const tock = (t, db, why, { farAway = true, pan = 0 } = {}) => {
  const p = farAway ? far(2600, 0.3) : "aecho=0.9:0.8:210|390:0.10|0.05";
  one("jg-hyoshigi", t, db, why, { take: 0, len: 0.7, rate: 0.56, at: "hit", pre: p, fo: 0.4, pan }); one("thump-wood", t, db - 2, why, { take: 1, len: 0.7, rate: 0.62, at: "hit", pre: p, fo: 0.4, pan, log: false });
  one("bus-wood", t, db - (farAway ? 5 : 1), why, { take: 0, len: 0.6, rate: 1.25, at: "hit", pre: p, fo: 0.35, pan, log: false }); if (!farAway) one("dr-knock", t, db - 2, why, { take: 0, len: 0.3, rate: 0.9, at: "hit", pan, log: false });
};
// ---- the sea
const breaker = (t, db, why, { take = 1, len = 1.7, pan = 0 } = {}) => { one("waves-storm", t, db, why, { take, skip: 0.72, len, fi: 0.03, fo: len * 0.6, pan: pan - 0.35 }); one("splash-big", t, db - 2, why, { take: 0, len: 1.4, rate: 0.75, at: "hit", fo: 0.6, pan: pan + 0.3, log: false }); one("splash-big", t + 0.07, db - 5, why, { take: 1, len: 1.6, rate: 0.9, at: "hit", fo: 0.8, pan, log: false }); one("jg-taiko", t, db - 1, why, { take: 0, len: 1.2, at: "hit", rate: 0.7, pre: "lowpass=f=400", fo: 0.7, log: false }); };
const undertow = (t, db, why, len = 1.0, o = {}) => one("waves-stones", t, db, why, { take: 1, skip: 15.6, len, fi: len * 0.35, fo: len * 0.35, ...o });
const kelp = (t, db, why, take = 0, len = 0.8, o = {}) => one("tk-wet-slide", t, db, why, { take, len, fi: 0.06, fo: len * 0.45, ...o });
const wetStep = (t, db, why, k, o = {}) => { one("vl-platform-step", t, db, why, { take: k % 8, len: 0.4, rate: 0.72, at: "hit", fo: 0.2, ...o }); one("splat", t + 0.01, db - 6, why, { len: 0.4, rate: 0.8 + 0.1 * (k % 3), fo: 0.2, ...o, log: false }); };
const drop = (t, db, k, why = "one drop", o = {}) => one("hr-drip-drain", t, db, why, { take: k % 8, len: 0.7, rate: 1 + (k % 3) * 0.07, fo: 0.35, ...o });
const cloth = (t, db, why, take = 1, len = 0.6, o = {}) => one("bb-cloth", t, db, why, { take, len, pre: "highpass=f=200,lowpass=f=9000", fi: 0.03, fo: len * 0.4, ...o });
const drum = (t, db, why, k = 0, rate = 0.9, o = {}) => one("re-temple-drum", t, db, why, { take: k % 4, len: 1.3, rate, at: "hit", fo: 0.8, ...o });
const crust = (t, db, why, k, pan = 0) => { one("ice-crack-real", t, db - 3, why, { take: 1 + (k % 2), len: 0.3, at: "hit", rate: 1.1, pre: "highpass=f=300", fo: 0.15, pan }); snow(t - 0.02, db, why, k + 3, { pan, rate: 0.85, len: 0.4, log: false }); one("branch-snap", t + 0.03, db - 7, why, { take: k % 3, len: 0.2, rate: 0.9, fo: 0.08, pan, log: false }); };
const heart = (t, db, o = {}) => one("heartbeat", t, db, "his heart", { take: 1, len: 0.6, fo: 0.2, ...o });

// ---- beds
bed("storm-wind", 0, E(3), -40, "night wind, snow", { pre: "highpass=f=90", fi: 0.02, fo: 0.05 });
bed("waves-storm", 0, S(2, 0.5), -33, "surf behind wall", { take: 1, skip: 1.6, fi: 0.02, fo: 0.9 });
bed("fire-crackle", S(4), E(5), -40, "hearth fire", { fi: 0.03, fo: 0.4, width: 0.25 });
bed("winter-wind", S(4), E(5), -50, "wind outside", { pre: "highpass=f=120", fi: 0.03, fo: 0.1 });
bed("waves-calm", S(5, 0.2), S(7), -45, "far surf", { pre: "lowpass=f=2200", fi: 1.2, fo: 0.3 });
bed("bs-wind", S(6), E(6), -42, "wind on path", { pre: "highpass=f=150", fi: 0.05, fo: 0.1 });
bed("waves-hull", S(7), S(8), -43, "water under boards", { fi: 0.1, fo: 0.02 });
bed("kr-wind-door", S(8), E(8), -31, "open door wind", { pre: "highpass=f=120", fi: 0.02, fo: 0.03 });
bed("fire-crackle", S(8), E(8), -45, "hearth fire", { fi: 0.02, fo: 0.02, width: 0.25 });
bed("waves-hull", S(9), S(12), -43, "water under boards", { fi: 0.05, fo: 0.1 });
bed("bs-wind", S(12), S(13), -44, "wind in boathouse", { pre: "highpass=f=150", fi: 0.1, fo: 0.1 });
bed("waves-storm", S(13), E(16), -30, "sea at their heels", { take: 0, fi: 0.15, fo: 0.3 });
bed("storm-wind", S(13), S(17), -39, "wind on slope", { take: 1, pre: "highpass=f=90", fi: 0.1, fo: 0.2 });
bed("waves-storm", S(17), F(17, "C"), -41, "sea behind wall", { take: 1, skip: 1.6, fi: 0.3, fo: 0.3 });
bed("winter-wind", S(17), S(18), -43, "wind, thin", { pre: "highpass=f=120", fi: 0.3, fo: 0.05 });
bed("waves-storm", F(17, "D"), F(20, "B", 1.4), -33, "sea against wood", { take: 1, skip: 1.6, fi: 0.03, fo: 0.8 });
bed("winter-wind", S(21, 0.55), E(23), -48, "snow air only", { take: 1, pre: "highpass=f=120", fi: 0.5, fo: 0.1 });
bed("winter-wind", S(24), E(25), -44, "wind at window", { pre: "highpass=f=120", fi: 0.2, fo: 0.15 });
bed("coals", S(24), E(25), -50, "fire burnt down", { fi: 0.2, fo: 0.1, width: 0.2 });
bed("fire-crackle", S(26), E(26), -41, "morning fire", { take: 1, fi: 0.05, fo: 0.1, width: 0.25 });
bed("dr-wind", S(27), S(29), -46, "soft morning air", { pre: "highpass=f=150", fi: 0.2, fo: 0.3 });
bed("winter-wind", S(28, 2.5), DUR, -36, "nothing but wind", { pre: "highpass=f=120", fi: 1.2, fo: 0.02 });
bed("bs-wind", S(30, 1.0), E(31, -0.55), -39, "gust over grave", { pre: "highpass=f=200", fi: 1.5, fo: 0.15 });

// ==== 1 (st1: fingers .40 .50 .75; steps land every .31, first .20): frame 0
one("hit-deep", 0, -5, "frame 0 blow", { len: 2.4, fo: 1.2 }); one("hit-strings", 0, -9, "frame 0 strings", { len: 1.8, fo: 1.0 });
breaker(0.0, -10, "surf crash wall", { len: 1.6 });
run(0.198, E(1), 0.31, -15, "running in snow"); one("breath-panic", 0.1, -22, "Ola's breath", { len: 2.0, skip: 0.6, pre: "highpass=f=250", fo: 0.3, rate: 1.12, pan: -0.1 });
crust(0.4, -9, "fingers break snow", 0, -0.5); crust(0.5, -9, "second hand", 1, 0.5); crust(0.75, -11, "third hand", 2, 0.2);
kelp(0.55, -17, "kelp over wall", 3, 1.3, { pan: 0.4 }); shells(0.9, 7, 1.1, -21, "shut shells tick", 11, 0.5); one("splash-small", 1.35, -23, "black water spills", { len: 0.8, pan: 0.3 });
// ==== 2 (st2: "drowned" the kelp parts, "sister" ONE opens)
kelp(W("L02", "drowned"), -17, "kelp parts", 3, 0.9, { pan: 0.4, skip: 0.6 }); one("cloth-wring", W("L02", "drowned", 0.05), -16, "wet kelp drips", { skip: 0.9, len: 0.8, pan: 0.4, fo: 0.4 }); drop(S(2, 1.2), -28, 2, "kelp drips", { pan: 0.5 });
shell(W("L02", "sister"), -7, "ONE shell opens", 0, { pan: 0.25 }); one("s2-scared", W("L02", "sister", 0.24), -25, "Liv's breath stops", { take: 0, len: 0.5, pan: -0.3 });
// ==== 3 (st3: hands .20 .32, push .40, open .80-.96)
one("hand-pat", S(3, 0.2), -10, "hand grabs edge", { len: 0.25, rate: 0.7, pan: -0.5 }); one("dr-knock", S(3, 0.32), -9, "hand on wood", { take: 2, len: 0.3, pan: 0.5 });
one("bs-creak", S(3, 0.4), -6, "lid pushed up", { take: 1, len: 0.7, rate: 0.75, fo: 0.2 }); one("door-heavy", S(3, 0.78), -6, "lid comes open", { take: 1, len: 0.55, skip: 0.3, rate: 0.8, fo: 0.1 });
snow(S(3, 0.45), -8, "snow slides off", 5, { rate: 0.7, len: 0.7 }); one("bus-dig", S(3, 0.62), -13, "earth and snow", { take: 2, len: 0.65, fo: 0.2 }); run(S(3, 0.1), E(3), 0.31, -18, "boots run past", { k: 4, pan: 0.3 });
// ==== 4 (stateOf 4: chews until "dead," -.05; light at framing B +.78, +1.36)
one("tm-chew", S(4, 0.1), -31, "Ola chews", { take: 0, len: 0.4, pan: 0.3 }); one("spoon-cup", S(4, 0.02), -23, "spoon in bowl", { len: 0.35, rate: 0.85, pan: 0.3 }); one("spoon-cup", W("L03", "dead", 0.42), -26, "spoon stops still", { len: 0.3, rate: 0.78, pan: 0.3 });
one("chair-moan", S(4, 1.75), -34, "bench creaks", { len: 0.6, rate: 0.8, pan: 0.2 });
[0.78, 1.36].forEach((u, i) => shell(F(4, "B", u), -27, "far light answers", i, { up: 0.9 }));
// ==== 5 (act5: hand up .12, wipes .42-1.04)
one("wl-breath", S(5, 0.0), -25, "breath on glass", { take: 2, len: 0.6, rate: 1.25, pre: "highpass=f=400" }); one("glass-sing", S(5, 0.42), -33, "wipes the frost", { len: 0.6, rate: 1.4, pre: "highpass=f=900,tremolo=f=9:d=0.7", fi: 0.08, fo: 0.2 }); cloth(S(5, 0.42), -28, "sleeve on glass", 2, 0.6);
one("yo-frost", S(5, 1.3), -34, "frost creeps", { len: 2.0, pre: "highpass=f=1500", fi: 0.4, fo: 0.8 }); undertow(W("L04", "boathouse", 0.1), -27, "sea down there", 1.1, { pre: "lowpass=f=1600" });
// ==== 6 (a step in his track every .66)
[0.05, 0.71, 1.37, 2.03, 2.69].forEach((u, i) => snow(S(6, u), -17, "Liv's small steps", i + 1, { rate: 1.3, len: 0.32, log: i === 0 })); one("spoon-cup", S(6, 1.95), -32, "bowl in mittens", { len: 0.25, rate: 0.9 }); one("s2-happy", S(6, 0.02), -29, "she breathes in", { take: 3, len: 0.35 });
// ==== 7 (water out of both sleeves; she lifts the bowl on "cold?"); the drops get slower
one("stream", S(7), -23, "water off him", { len: 5.0, pre: "highpass=f=500,lowpass=f=6500", fi: 0.05, fo: 0.02, pan: -0.2 });
[0.12, 0.3, 0.52, 0.8, 1.15, 1.58, 2.1, 2.75].forEach((u, i) => one("drip-ceiling", S(7, u), -17 - (i % 2) * 2, "drips get slower", { take: 0, skip: 0.4 + i * 0.5, len: 0.35, pan: i % 2 ? 0.5 : -0.5, log: i === 0 }));
one("floorboards", S(7, 0.15), -23, "wet boards creak", { take: 1, len: 0.9, rate: 0.85 }); snow(S(7, 0.05), -30, "she stops", 2, { rate: 1.3 }); cloth(W("L06", "cold", -0.3), -29, "lifts the bowl", 1, 0.5);
// ==== 8 (spoonFalls: drop .5 -> floor .86, up .8)
one("shutters", S(8, 0.12), -14, "door bangs", { take: 2, len: 0.7, rate: 0.85, pan: -0.4 }); one("wind-gust", S(8, 0.0), -18, "snow blows in", { len: 1.4, fo: 0.1, pan: -0.3 });
one("wood-clatter", S(8, 0.86), -12, "spoon falls", { take: 0, len: 0.5, rate: 1.35 }); one("spoon-cup", S(8, 0.87), -20, "spoon rings", { len: 0.35, rate: 0.9, log: false }); one("chair-drag", S(8, 0.8), -13, "bench pushed back", { len: 0.6, skip: 0.5, rate: 0.9, pan: 0.2 }); one("iz-gasp", S(8, 0.35), -23, "he sees it", { len: 0.4 });
// ==== 9A (water stops .08-.24; rises from .38), silence after "around.", one drop; 9B (bends down 0-1.35, parts at "no", one twitch)
drop(S(9, 0.55), -17, 1, "last drops", { pan: -0.3 }); kelp(S(9, 0.42), -19, "back rises, wet", 2, 1.5); one("leather-rub", S(9, 0.5), -19, "leather creaks", { len: 1.3, skip: 1.0, rate: 0.7, fi: 0.1, fo: 0.4 }); one("house-creak", S(9, 0.9), -19, "boards bend", { len: 1.1, skip: 0.5, rate: 0.85, fo: 0.4 });
drop(F(9, "B", 0.06), -9, 0, "ONE drop"); one("ship-groan", F(9, "B", 0.3), -20, "he bends down", { len: 1.7, skip: 3, rate: 0.9, fi: 0.3, fo: 0.4 }); kelp(W("L07", "no", -0.3), -17, "kelp parts", 3, 1.1); one("bus-creak", F(9, "B", 0.9), -27, "boards under him", { take: 1, len: 1.0, rate: 0.8, fo: 0.4 });
shell(TJ.lines.L07.voEnd + 0.16, -10, "one shell twitches", 5, { pan: 0.15 }); one("s2-scared", S(9, 4.0), -26, "she can't breathe", { take: 4, len: 0.35, pan: -0.3 });
// ==== 10 (T10 + .15: ALL open within 5 frames, from the middle)
{ const t = S(10, 0.15); shells(t, 34, 0.17, -5, "ALL shells open", 40, 0.9); [0, 0.06, 0.13].forEach((u, i) => one("jg-hyoshigi", t + u, -5 - i, "clack ripple", { take: i % 2, len: 0.25, rate: 1.05 + 0.2 * i, pan: [0, -0.5, 0.5][i], log: i === 0 }));
  one("hit-strings", t + 0.17, -1, "biggest cold hit", { len: 1.6, fo: 0.9 }); one("hit-deep", t + 0.17, -1, "cold hit low", { len: 2.2, fo: 1.2 }); one("cymbal-scrape", t + 0.1, -13, "light goes on", { len: 1.5, fi: 0.02, fo: 0.8 }); one("re-gasp", t + 0.6, -19, "Liv gasps", { take: 0, len: 0.5, rate: 1.25, pan: -0.4 }); shells(t + 0.5, 14, 1.0, -21, "shells settle", 90, 0.9); }
// ==== 11A (hand closes .1-.85, tug at the end); 11B (surf x1.15: three steps a wave; boots slide; last board; Ola at "alone")
one("iz-clawclose", S(11, 0.35), -16, "claws close round", { take: 2, len: 0.9, fi: 0.08, fo: 0.3 }); [0.62, 0.78, 0.95].forEach((u, i) => shell(S(11, u), -17, "claws on bowl", i + 2, { log: i === 0 })); cloth(F(11, "B", -0.26), -17, "she is pulled", 1, 0.35);
{ const f = F(11, "B"), P = 2.4 / 1.15; let k = 0; for (const w of [0, 1]) for (const p of [0.42, 0.52, 0.62]) { const t = f + (w + p) * P; if (t < E(11) - 0.05) { wetStep(t, -13 + k, "his surf steps", k, { pan: 0.35, log: k === 0 }); drum(t, -13 + 2 * k, "drum on step", k, 0.8, { log: k === 0 }); k++; } }
  one("foot-drag", f + 0.05, -13, "boots over boards", { len: 1.85, skip: 1.0, fi: 0.05, fo: 0.2, rate: 1.1, pan: -0.15 }); one("jg-tatami", f + 0.75, -19, "boots slide on", { take: 1, len: 1.1, fo: 0.3 }); one("floorboards", f + 1.0, -17, "last board", { take: 0, len: 0.8, rate: 0.8 }); undertow(f + 0.6, -19, "water pulls below", 1.3);
  one("door-slam-real", W("L08", "alone", -0.2), -15, "side door thrown", { take: 1, len: 0.5, pan: -0.6 }); }
// ==== 12A (snatch .3, throw .62); 12B (hit at +.1; shut from the hit outward in .28; dark; she runs from +.3)
[0.05, 0.27, 0.5].forEach((u, i) => one("step-wood", S(12, u), -15, "Ola leaps in", { take: i, len: 0.3, rate: 0.95, pan: -0.4, log: i === 0 })); cloth(S(12, 0.3), -14, "snatches the bowl", 0, 0.3); one("sand-throw", S(12, 0.64), -17, "porridge flies", { take: 1, len: 0.45, rate: 0.8 });
{ const h = F(12, "B", 0.1); one("splat", h, -4, "porridge hits", { len: 0.6, rate: 0.8 }); one("eat-slime", h + 0.03, -15, "hot and thick", { len: 0.6, skip: 0.4 }); one("cg-iron-hiss", h + 0.02, -7, "hot hiss", { take: 0, len: 1.5, fo: 1.1 }); one("sizzle", h + 0.05, -11, "steam", { len: 1.4, fo: 0.9 });
  shells(h, 34, 0.28, -5, "ALL snap shut", 140, 0.9, 1.3); [0.02, 0.12, 0.25].forEach((u, i) => one("jg-hyoshigi", h + u, -4 + i, "snap snap SNAP", { take: i % 2, len: 0.2, rate: 0.95 - 0.12 * i, pan: [0.4, -0.4, 0][i], log: i === 0 })); one("chest-lid", h + 0.28, -9, "it goes dark", { len: 0.5, at: "hit", rate: 0.9 });
  one("wood-voice", h + 0.38, -15, "he shakes", { take: 3, len: 0.9, rate: 0.7, fo: 0.4, pan: 0.2 }); one("wood-clatter", h + 0.55, -14, "empty bowl drops", { take: 1, len: 0.7, rate: 1.1, pan: -0.3 }); one("bones-rattle", h + 0.3, -22, "shut shells shiver", { len: 0.9, rate: 1.6, pre: "highpass=f=900", fo: 0.4 });
  [0.42, 0.66, 0.9].forEach((u, i) => one("step-wood", h + u, -13, "they run out", { take: 3 + i, len: 0.3, pan: -0.5, log: i === 0 })); one("roll-hit", S(13), -14, "drum roll up", { skip: 1.7, len: 0.72, at: "on", fo: 0.05, bus: M, log: false }); }
// ==== 13 (steps every .44; "behind" the near ones rise, "whole" the middle, then all)
run(S(13, 0.0), E(13), 0.44, -13, "running uphill", { k: 2 }); one("breath-panic", S(13, 0.0), -21, "Ola's breath", { take: 1, len: 3.9, pre: "highpass=f=250", rate: 1.1 });
[["behind", 0.05, -10, 0.1], ["whole", 0.0, -11, -0.55], ["beach", 0.0, -11, 0.6], ["stood", 0.1, -10, -0.8], ["up", 0.1, -9, 0.85]].forEach(([w, u, d, pan], i) => { const t = W("L10", w, u); one("surface-gasp", t, d - 4, "one more rises", { take: [1, 2, 3, 0][i % 4], len: 0.9, rate: 0.55, pre: "lowpass=f=1600", pan }); one("splash-big", t, d, "out of water", { take: i % 2, len: 1.2, rate: 0.8 + 0.08 * i, pan, fo: 0.6, log: false }); shells(t + 0.12, 9, 0.22, d - 5, "his shells open", 200 + i * 20, 0.3); });
// ==== 13-14 the waves (SH.wave / STATE[14]: 2.4 s, steps at p .4 .5 .6, break at .62), 13 already far off
[[S(14, 1.488 - 4.8), -20], [S(14, 1.488 - 2.4), -14], [S(14, 1.488), -7], [S(14, 3.888), -3]].forEach(([t, d], w) => {
  [-0.72, -0.48, -0.24].forEach((u, i) => { drum(t + u, d - 5 + i * 1.5, "three steps", i, 0.95 - 0.03 * w, { log: i === 0 }); if (w > 1) for (let j = 0; j < 4; j++) wetStep(t + u + 0.03 * hash(w * 9 + i * 4 + j), d - 9 + i, "row steps", w * 3 + i + j, { pan: -0.8 + 0.53 * j, log: j === 0 && i === 0 }); });
  one("jg-taiko", t, d + 1, "wave drum", { take: 1, len: 2.0, at: "hit", rate: 0.8, fo: 1.2, log: false });
  if (w > 1) { undertow(t - 1.45, d - 4, "sea draws back", 0.95); breaker(t, d, "wave BREAKS", { take: w % 2, len: 1.9 }); shells(t - 0.1, 16, 0.4, d - 9, "row clacks", 300 + w * 20, 0.95); undertow(t + 0.75, d - 11, "runs back", 0.9, { fo: 0.5 }); } });
run(S(14, 0.0), S(14, 3.9), 0.5, -14, "running from it", { k: 5, pan: 0.35 }); [0.02, 0.5].forEach((u, i) => one("lt-wade", S(14, 3.9 + u), -12, "water to knees", { skip: 0.5 + i * 0.9, len: 0.5, rate: 1.3, pan: 0.3, log: i === 0 }));
one("breath-panic", S(14, 0.0), -22, "Ola's breath", { take: 0, len: 4.6, skip: 1.8, pre: "highpass=f=250", rate: 1.15 });
// ==== 15 (tugs .35 1.15 2.0; the boot off at 2.4, back with the wave)
undertow(S(15, 0.0), -14, "the sea sucks", 2.3, { take: 0, skip: 9.2, fi: 0.2, fo: 0.3 }); shell(S(15, 0.03), -15, "claw closed", 3); [0.35, 1.15, 2.0].forEach((u, i) => { one("leather-rub", S(15, u - 0.12), -17 + i, "boot strains", { len: 0.45, skip: 0.6 + i, rate: 1.1, fo: 0.2 }); one("lt-wade", S(15, u), -16, "he pulls", { skip: 1.2 + i * 0.8, len: 0.6, pan: 0.3, log: false }); });
{ const o = S(15, 2.4); one("iz-grapeburst", o, -9, "boot pops off", { take: 0, len: 0.25, rate: 0.5 }); one("splat", o, -7, "wet pop", { len: 0.5, rate: 0.7, log: false }); one("water-plop", o + 0.02, -6, "hole in water", { len: 0.55, rate: 0.7, fo: 0.2 }); undertow(o + 0.1, -13, "hand goes back", 0.95, { pan: -0.4 }); one("re-gasp", o + 0.12, -21, "Liv gasps", { take: 2, len: 0.45, rate: 1.3 }); [0.3, 0.62, 0.92].forEach((u, i) => one("splash-small", o + u, -15, "free, he runs", { take: i % 2, len: 0.4, rate: 1.1, pan: 0.3, log: i === 0 })); }
// ==== 16 (st16: over until 1.2 / 1.4, steps from 1.54 every .31; wave 1.9; claws 2.35 2.55 2.8 2.85 2.95)
one("jg-gravel", S(16, 0.1), -17, "stones give way", { len: 0.8, pan: -0.1 }); one("rock-scrape", S(16, 0.35), -18, "knees on stone", { len: 0.8, rate: 1.1 }); cloth(S(16, 0.5), -20, "over the wall", 0, 0.6); snow(S(16, 1.2), -9, "lands in snow", 7, { rate: 0.8, len: 0.45 }); one("sigh-man", S(16, 1.22), -24, "breath knocked out", { take: 2, len: 0.4, rate: 1.4 });
run(S(16, 1.543), S(16, 2.7), 0.31, -14, "runs on", { k: 3, pan: 0.4, rise: -8 }); undertow(S(16, 0.6), -18, "wave gathers", 1.2); breaker(S(16, 1.9), -3, "wave on wall", { len: 1.8 }); one("iz-stonethud", S(16, 1.9), -9, "wall shakes", { len: 0.9, at: "hit", fo: 0.5 });
[2.35, 2.55, 2.8, 2.85, 2.95].forEach((u, i) => { one("sd-ice", S(16, u), -13, "claws slap stone", { take: i % 4, len: 0.3, at: "hit", pan: [-0.5, 0.4, -0.1, 0.7, 0.2][i], log: i === 0 }); shells(S(16, u), 3, 0.05, -11, "claw shells", 400 + i * 5, 0.5); }); one("iz-claw-stone", S(16, 2.9), -15, "claws dig in", { take: 2, len: 0.42, fo: 0.15 });
// ==== 17A steps every .31; 17B his face: heart, breath; 17C shout, he comes over; 0.5 s SILENCE; 17D the fingers
run(S(17, 0.0), F(17, "B"), 0.31, -18, "along the crosses", { k: 1, rise: -3 }); kelp(S(17, 0.7), -25, "he climbs behind", 0, 0.8, { pan: 0.6 });
[0.05, 0.62, 1.14, 1.62].forEach((u, i) => heart(F(17, "B", u), -14 + i, { log: i === 0 })); one("breath-scared", F(17, "B", 0.0), -25, "his breath, close", { len: 1.6, pre: "highpass=f=250", fi: 0.05, fo: 0.3 }); run(F(17, "B", 0.2), F(17, "C"), 0.31, -29, "steps far away", { k: 6 });
run(F(17, "C", 0.06), TJ.lines.L15.voEnd - 0.1, 0.31, -17, "still running", { k: 2 }); kelp(F(17, "C", 0.3), -21, "over the wall", 2, 1.2, { pan: 0.4 }); one("iz-claw-stone", F(17, "C", 0.45), -23, "claw on stone", { len: 0.9, fo: 0.3, pan: 0.5 });
crust(F(17, "D", 0.02), -7, "FINGERS come", 0, -0.5); crust(F(17, "D", 0.4), -6, "more fingers", 1, 0.5); crust(F(17, "D", 0.5), -7, "all around him", 2, 0.1); one("jg-stump", F(17, "D", 0.05), -16, "earth opens", { len: 0.6, fo: 0.2 });
// ==== 18 (THUDS .32 .78 1.24; nine 1.68-1.77)
[0.32, 0.78, 1.24].forEach((u, i) => { crust(S(18, u - 0.26), -14, "snow breaks open", i, [-0.2, 0.15, 0.4][i]); one("bus-dig", S(18, u - 0.2), -21, "earth falls off", { take: i, len: 0.4, log: false }); thud(S(18, u), -5 + 0.7 * i, ["carpenter stands up", "plaits stands up", "old man stands"][i], i, { big: -1, pan: [-0.2, 0.15, 0.4][i] }); });
for (let i = 0; i < 9; i++) thud(S(18, 1.68 + 0.09 * hash(i * 3.3)), -9 - (i % 3), "NINE at once", i, { pan: -0.9 + 0.22 * i, log: i === 0 }); one("jg-taiko", S(18, 1.68), 0, "NINE, drum", { len: 2.6, at: "hit", rate: 0.75, fo: 1.6 }); one("hit-deep", S(18, 1.7), -5, "nine, low blow", { len: 2.2, fo: 1.2 });
one("sand-hiss", S(18, 1.9), -22, "snow runs off", { len: 1.6, fo: 0.8 }); one("breath-scared", S(18, 2.4), -27, "Ola looks round", { len: 1.1, skip: 0.3, pre: "highpass=f=250" });
// ==== 19 (A: slam .2; B: lid beside lid until "side," +.35, claws on top br -1.05.., the wave BREAKS at "broke")
one("sand-throw", S(19, 0.02), -18, "lid comes down", { take: 0, len: 0.2, rate: 0.6 }); thud(S(19, 0.2), -2, "LID slams down", 0, { big: 1 }); shells(S(19, 0.22), 8, 0.12, -12, "claw struck back", 500, 0.5);
{ const a = F(19, "B", -0.12) + 0.14, b = W("L17", "side,", 0.35), br = W("L17", "broke"); for (let i = 0; i < 10; i++) thud(a + (b - a) * (i + 0.5) / 10, -12 + 0.3 * i, "lid beside lid", i, { pan: (i % 2 ? 1 : -1) * (0.1 + 0.08 * i), log: i === 0 });
  undertow(br - 1.5, -13, "whole sea gathers", 1.3); [0, 1, 2, 3, 4].forEach((i) => shells(br - 0.85 + 0.15 * i, 3, 0.05, -12, "claws over top", 520 + i * 7, 0.7)); [-0.72, -0.48, -0.24].forEach((u, i) => drum(br + u, -7 + 2 * i, "three steps", i, 0.8, { log: i === 0 }));
  breaker(br, -1, "SEA BREAKS on wood", { len: 2.4 }); thud(br, -3, "wall holds", 1, { big: 2 }); one("hit-strings", br, -5, "biggest hit strings", { len: 2.2, fo: 1.2 }); one("hit-deep", br, -2, "biggest hit low", { len: 2.6, fo: 1.4 }); shells(br + 0.03, 30, 0.35, -9, "shells burst", 560, 1); one("wood-crack", br + 0.12, -12, "boards give way", { take: 1, len: 1.0, fo: 0.4 });
  { const b2 = Math.max(br + 0.66, TJ.lines.L17.voEnd + 0.09); breaker(b2, -1, "second push, full", { take: 0, len: 1.4 }); thud(b2, -2, "wall holds again", 2, { big: 2 }); one("hit-strings", b2, -3, "biggest hit strings", { len: 1.3, fo: 0.9 }); one("hit-deep", b2, -1, "biggest hit low", { len: 1.8, fo: 1.1 }); shells(b2, 24, 0.3, -9, "shells burst", 640, 1); }
  kelp(br + 0.25, -15, "kelp flies", 1, 1.0, { pan: 0.5 }); one("splat", br + 0.45, -14, "kelp lands", { len: 0.4, pan: -0.6 }); one("bucket-splash", br + 0.5, -15, "water runs down", { len: 0.9, fo: 0.5 }); }
// ==== 20A (hand through the gap .42; shut .72-.84; claws break .83-1.02); 20B (three blows, a light out after each; the sea runs back)
one("iz-claw-tap", S(20, 0.1), -14, "hand through gap", { len: 0.15 }); one("bs-nails-wood", S(20, 0.05), -13, "claws along wood", { take: 1, len: 0.65, pre: "highpass=f=700", fo: 0.1 }); one("re-gasp", S(20, 0.3), -20, "Liv shrinks", { take: 3, len: 0.4, rate: 1.3 });
thud(S(20, 0.84), -3, "lids close", 2, { big: 0 }); one("hs-cup-break", S(20, 0.86), -7, "claws like china", { take: 0, len: 1.1, at: "hit", rate: 1.1, fo: 0.5 }); one("ks-beads", S(20, 0.95), -15, "splinters fall", { take: 1, len: 0.8, fo: 0.4 });
{ const f = F(20, "B"), L = E(20) - f; [0.36, 0.98, 1.6].forEach((h, i) => { const t = f + h * L / 2.25; thud(t, -4 + i, "board on stalk", i, { big: 1, pan: [0.3, 0.1, -0.2][i] }); one("celery-snap", t + 0.02, -12, "stalk breaks", { len: 0.45, skip: 0.2 + i * 0.7, rate: 0.7, log: i === 0 }); one("bs-snuff", t + 0.16, -15, "light goes out", { take: i, len: 0.4, rate: 0.8, pan: [0.5, 0.2, -0.1][i] }); shells(t + 0.03, 7, 0.14, -13, "shells fall shut", 600 + i * 11, 0.6); }); undertow(f + 1.0, -14, "sea runs back", 1.25, { fi: 0.3, fo: 0.7, pan: 0.3 }); }
// ==== 21 (turn .28-.84; eyes B +.17; step C half way): silence, no hit
one("lt-root-creak", S(21, 0.55), -27, "twelve turn", { len: 0.8, rate: 0.7, fi: 0.15, fo: 0.4 }); one("re-skin-crackle", F(21, "B", 0.17), -30, "eyes open, dry", { take: 2, len: 0.3, fo: 0.15 }); one("breath-scared", F(21, "B", 0.75), -31, "nobody else breathes", { len: 0.7, pre: "highpass=f=250" });
{ const t = F(21, "C", (E(21) - F(21, "C")) / 2); thud(t, -6, "ONE step, twelve", 1, { big: -4 }); snow(t - 0.02, -13, "snow under it", 7, { rate: 0.7, len: 0.5 }); one("floorboards", t + 0.12, -27, "wood settles", { len: 0.6, rate: 0.7, log: false }); }
// ==== 22 (steps before her at once; pleading from 1.2)
snow(S(22, 0.08), -15, "Ola steps between", 4, { len: 0.35 }); snow(S(22, 0.4), -18, "Liv pushed behind", 6, { rate: 1.3 }); cloth(S(22, 0.1), -21, "arms go wide", 1, 0.5); one("breath-scared", S(22, 0.5), -25, "Ola's breath", { len: 0.65, skip: 0.2, pre: "highpass=f=250" }); one("s2-scared", S(22, 1.55), -26, "he swallows it", { take: 2, len: 0.6, rate: 0.9 });
// ==== 23A (he comes down like a hinge), 23B (looks at her, at him, nods .88-1.5)
one("lt-root-creak", S(23, 0.0), -9, "bends like wood", { skip: 0.8, len: 1.0, rate: 0.75, fi: 0.05, fo: 0.4 }); [0.28, 0.72, 1.2].forEach((u, i) => one("cg-iron-ting", S(23, u), -14 - 2 * i, "hammer swings", { take: i, len: 0.3, rate: 0.62, pan: -0.3, log: i === 0 }));
one("iz-dust", S(23, 0.35), -10, "earth trickles", { len: 1.9, pan: -0.2, fo: 0.6 }); one("sand-hiss", S(23, 0.8), -16, "from his beard", { take: 2, len: 1.4, fi: 0.1, fo: 0.6 }); one("wl-breath", S(23, 1.25), -29, "Ola holds still", { take: 3, len: 0.5, rate: 1.15 }); one("s2-neck", F(23, "B", 0.9), -9, "he NODS", { take: 1, len: 0.6, rate: 0.6 });
// ==== 24 (blows .9 1.9 2.9), 25 (.3 1.3; she looks round 1.32)
[0.9, 1.9, 2.9].forEach((u, i) => tock(S(24, u), -13 + i, "TOCK far away", { pan: 0.25 })); [0.3, 1.3].forEach((u, i) => tock(S(25, u), -10 + i, "TOCK, nearer", { pan: 0.3 }));
one("s2-sleep", S(24, 0.05), -26, "Liv sleeps", { take: 0, len: 2.0, fo: 0.4, pan: -0.3 }); one("s2-sleep", S(24, 2.25), -26, "Liv sleeps", { take: 1, len: 2.1, fo: 0.4, pan: -0.3, log: false }); one("mp-rustle", S(24, 0.98), -31, "straw rustles", { take: 1, len: 0.6, pre: "highpass=f=1200" }); cloth(S(24, 2.98), -29, "he holds tighter", 3, 0.4);
one("steps-dry-grass", S(24, 3.6), -31, "straw", { len: 0.7, fo: 0.3 }); one("match-candle", S(25, 0.36), -30, "candle shakes", { len: 0.4, skip: 0.25, fi: 0.05, fo: 0.2 }); one("wl-breath", S(25, 0.75), -25, "Grandma's breath", { take: 0, len: 0.55, skip: 0.5, rate: 0.95, pan: -0.2 }); cloth(S(25, 1.36), -21, "she looks round", 0, 0.6, { pan: -0.2 }); one("ax-creak", S(25, 1.7), -23, "floor creaks", { take: 1, len: 0.4 });
// ==== 26 (starts up .4; phew 1.0)
one("steps-dry-grass", S(26, 0.38), -15, "starts up, straw", { len: 0.7, skip: 0.4, fo: 0.3 }); one("iz-gasp", S(26, 0.72), -23, "he wakes", { take: 1, len: 0.45 }); one("giggle-child", W("L21", "ola", 0.24), -21, "Liv laughs", { take: 0, len: 0.36, fo: 0.1, pan: 0.2 }); one("spoon-cup", S(26, 1.3), -25, "spoon and bowl", { len: 0.4, rate: 0.85, pan: 0.3 }); one("sigh-man", W("L21", "it's", -0.36), -28, "phew", { take: 1, len: 0.5, rate: 1.3, pan: -0.3 }); one("giggle-child", E(26, -0.36), -22, "laughs again", { take: 1, skip: 3.3, len: 0.5, fo: 0.2, pan: 0.2 });
// ==== 27 (push from "So" -.2 to "lids" +.1 in 4 steps, lands +.18; spoon laid at spoon = 1.4), bell every 1.9 s until "There's one left"
{ const a = W("L22", "so", -0.2), e = W("L22", "lids", 0.1); for (let i = 0, t = S(27, 0.05); t < F(28, "B", -0.6); t += 1.9, i++) one("kr-church-bell", t, -14 - (i === 0 ? 0 : 1), "church bell far", { take: i % 2, len: Math.min(3.6, F(28, "B") - t), at: "hit", pre: far(2400, 0.3), fo: Math.min(1.5, (F(28, "B") - t) * 0.6), pan: -0.5 });
  one("bag-drag", a, -18, "lid slides over", { take: 2, len: 0.9, rate: 0.7, fi: 0.1, fo: 0.3 }); one("wooden-gate", a + 0.15, -24, "sledge creaks", { take: 1, len: 1.0, rate: 0.9 }); [0.1, 0.33, 0.56, 0.8].forEach((u, i) => { snow(a + (e - a) * u, -17, "he pushes", i + 2, { rate: 0.95, log: i === 0, pan: 0.2 }); if (i) one("bag-drag", a + (e - a) * u, -20, "lid slides on", { take: i % 3, len: 0.5, rate: 0.7, fi: 0.05, fo: 0.25, log: false }); });
  one("ks-bar", e + 0.18, -8, "last lid down", { take: 1, len: 0.7, at: "hit", rate: 0.95, fo: 0.4 }); snow(e + 0.2, -14, "snow puffs", 5, { rate: 0.8, len: 0.45 }); one("splat", e + 0.45, -19, "spoon of porridge", { len: 0.35, rate: 1.3 }); one("dr-knock", e + 0.52, -21, "spoon on lid", { take: 4, len: 0.2, rate: 1.5 }); snow(S(27, 0.4), -23, "Liv's big shoe", 8, { rate: 1.05, pan: -0.3 }); }
// ==== 28 (a mitten on each cross: word + .1), B she turns and points
["ten", "eleven", "twelve"].forEach((w, i) => { one("hand-pat", W("L23", w, 0.1), -17, "mitten on cross", { take: i, len: 0.22, rate: 0.8, pan: -0.2 }); one("thump-wood", W("L23", w, 0.1), -22, "cross, wood", { len: 0.2, rate: 0.9, log: false }); if (i < 2) [0.4, 0.68].forEach((u, j) => snow(W("L23", w, u), -18 - 2 * j, "to next one", i * 2 + j, { rate: 1.2, pan: -0.2, log: j === 0 })); });
snow(F(28, "B", 0.05), -18, "she turns round", 3, { rate: 1.2, pan: 0.2 }); cloth(F(28, "B", 0.12), -26, "points", 1, 0.35, { pan: 0.2 });
// ==== 29 (up .15-1.05), 30 (nothing after "size!"), 31 (TOCK at the end - .6)
one("bag-drag", S(29, 0.12), -13, "lid off wall", { take: 0, len: 0.55, rate: 0.95, fo: 0.25 }); one("bs-creak", S(29, 0.3), -20, "new wood", { take: 0, len: 0.6, rate: 1.3 }); cloth(S(29, 0.2), -23, "too light", 1, 0.5); snow(S(29, 0.55), -19, "one step", 4, {}); one("ks-bar", S(29, 1.05), -8, "stands in snow", { take: 3, len: 0.5, at: "hit", rate: 1.25, fo: 0.25 }); snow(S(29, 1.06), -15, "snow gives", 1, { rate: 0.9 });
one("giggle-child", S(29, 1.32), -21, "Liv laughs", { take: 1, skip: 3.3, len: 0.5, fo: 0.15, pan: 0.4 }); [0.02, 0.3].forEach((u, i) => snow(S(29, 1.2 + u), -21, "she comes up", i + 6, { rate: 1.25, pan: 0.5, log: i === 0 }));
cloth(S(31, 0.12), -31, "he turns", 3, 0.5); tock(E(31, -0.6), 0, "last TOCK", { farAway: false });

// ---- SCORE
const ST = `${OUT}/stems`, MAN = JSON.parse(readFileSync(`${ST}/manifest.json`, "utf8"));
const music = (name, db, why) => { const m = MAN[name]; if (!m) throw new Error(`no stem ${name}: run draug-score.py`); const a = pcm(`${ST}/${name}.wav`, "", 2), n = a.length >> 1, l = new Float32Array(n), r = new Float32Array(n), mid = new Float32Array(n); for (let i = 0; i < n; i++) { l[i] = a[2 * i]; r[i] = a[2 * i + 1]; mid[i] = (l[i] + r[i]) / 2; } const g = lin(db - sounding(mid)), i0 = Math.round(m.t0 * SR); for (let i = 0; i < n && i0 + i < N; i++) { M.l[i0 + i] += l[i] * g; M.r[i0 + i] += r[i] * g; } row("score:" + name, m.t0, `mean ${db}`, why); };
// an orchestra cue of the shelf: from second `skip` of the recording, a..b on the film, mean level
const cue = (id, a, b, db, why, { take = 0, skip = 0, fi = 0.02, fo = 0.1, pre = "" } = {}) => { const sh = shelf(id, take); used.add(id); const s = pcm(ROOT + sh.file, `aresample=${SR},atrim=start=${skip},asetpts=PTS-STARTPTS${pre ? "," + pre : ""}`, 2), n = Math.min(s.length >> 1, Math.round((b - a) * SR)), mid = new Float32Array(n); for (let i = 0; i < n; i++) mid[i] = (s[2 * i] + s[2 * i + 1]) / 2; const g = lin(db - sounding(mid)), i0 = Math.round(a * SR); for (let i = 0; i < n && i0 + i < N; i++) { const e = g * Math.min(1, i / (fi * SR), (n - i) / (fo * SR)); M.l[i0 + i] += s[2 * i] * e; M.r[i0 + i] += s[2 * i + 1] * e; } row("cue:" + id + (take ? "#" + take : ""), a, `mean ${db}`, why); };
cue("s2-m-open", 0, S(2, 1.5), -19, "low strings, brass", { take: 1, skip: 4.4, fi: 0.004, fo: 1.5 });
music("home4", -24, "the tune, warm"); music("wrong4", -29, "one wrong note"); music("tune5", -27, "low string gone"); music("bow6", -28, "one long bow");
music("face9", -23, "no face"); music("scream10", -12, "screeching strings, brass"); music("pull11", -20, "low strings pull"); music("throw12", -17, "race to hit");
music("chase13", -16, "chase, surf beat"); cue("s2-m-rise", S(14, 3.888 - 6.92), S(15, 0.05), -19, "orchestra climbs", { take: 1, fi: 0.3, fo: 0.3 }); music("held15", -27, "music holds breath"); music("wall16", -16, "up to wall"); music("shout17", -24, "under his shout");
cue("s2-m-tug", S(18, 1.68), F(20, "B", 1.95), -14, "FULL orchestra", { fi: 0.005, fo: 0.45 }); cue("wl-sting", W("L17", "broke", -2.05), F(20, "A", 0.6), -13, "orchestra breaks", { fi: 0.3, fo: 0.8 }); music("brass18", -14, "brass on blows");
music("breath21", -31, "breath, low strings"); music("nod23", -20, "deep fiddle, nod"); music("home26", -22, "tune alive again"); music("warm27", -28, "soft strings, harp");

// ---- named silences: everything but the voice goes down 40 dB
const SILENT = [["9 turned around", TJ.lines.L07.voiced[0][1] + 0.02, F(9, "B", 0.04)], ["17 after Help us!", TJ.lines.L15.voEnd + 0.02, F(17, "D", -0.01)], ["21 before eyes", S(21, 0.01), S(21, 0.52)]];
for (const [, a, b] of SILENT) for (const q of [M, X, B]) for (const c of [q.l, q.r]) for (let i = idx(a - 0.02); i < idx(b + 0.01); i++) { const t = i / SR; c[i] *= lin(-40 * Math.max(0, Math.min(1, (t - (a - 0.02)) / 0.02, (b + 0.01 - t) / 0.01))); }
{ const a = E(31, -0.35); for (const c of [B.l, B.r]) for (let i = idx(a); i < N; i++) c[i] *= lin(-24 * Math.min(1, (i / SR - a) / 0.3)); }      // the wind goes, the TOCK is the last sound

// ---- DUCK: per line, deepen until the margins hold (music 8 dB under, rest 6 / 7 dB under in 1-4 kHz)
const biq = (a, type, f, q = 0.707) => { const w = (2 * Math.PI * f) / SR, c = Math.cos(w), al = Math.sin(w) / (2 * q), a0 = 1 + al, o = new Float32Array(a.length);
  const [b0, b1, b2] = type === "hp" ? [(1 + c) / 2, -(1 + c), (1 + c) / 2] : [(1 - c) / 2, 1 - c, (1 - c) / 2]; let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let i = 0; i < a.length; i++) { const x = a[i], y = (b0 * x + b1 * x1 + b2 * x2 + 2 * c * y1 - (1 - al) * y2) / a0; o[i] = y; x2 = x1; x1 = x; y2 = y1; y1 = y; } return o; };
const band = (a) => biq(biq(a, "hp", 1000), "lp", 4000);
const spanDb = (a, l) => { let s = 0, c = 0; for (const [x, y] of l.voiced) for (let i = idx(x); i < idx(y); i++) { s += a[i] * a[i]; c++; } return 10 * Math.log10(s / Math.max(1, c) + 1e-18); };
const SX = bus2(); for (const c of ["l", "r"]) for (let i = 0; i < N; i++) SX[c][i] = X[c][i] + B[c][i];
const NOTCH = (a) => { const hi = band(a), o = new Float32Array(N); for (let i = 0; i < N; i++) o[i] = a[i] - 0.55 * hi[i]; return o; }, notch2 = (b) => ({ l: NOTCH(b.l), r: NOTCH(b.r) });
const Mn = notch2(M), Sn = notch2(SX), Vb = band(V), depth = {}; for (const id of ORDER) depth[id] = [3, 0];
const REL = { L17: 0.07, L16: 0.12, L11: 0.12 };   // where a blow waits right behind the last word
const envelope = (k) => { const red = new Float32Array(N), on = new Float32Array(N);
  for (const id of ORDER) { const l = LINE[id], d = depth[id][k], a0 = l.at - 0.08, rl = REL[id] ?? 0.22, a1 = l.end + rl; for (let i = idx(a0); i < idx(a1); i++) { const t = i / SR, sh = Math.max(0, Math.min(1, t < l.at ? (t - a0) / 0.08 : t <= l.end ? 1 : 1 - (t - l.end) / rl)); red[i] = Math.max(red[i], d * sh); on[i] = Math.max(on[i], sh); } }
  return [red, on]; };
let mDk, sDk, rest;
for (let pass = 0; pass < 14; pass++) {
  const [rm, on] = envelope(0), [rs] = envelope(1); mDk = bus2(); sDk = bus2();
  for (const c of ["l", "r"]) for (let i = 0; i < N; i++) { mDk[c][i] = (M[c][i] * (1 - on[i]) + Mn[c][i] * on[i]) * lin(-rm[i]); const g = rs[i] > 0 ? Math.min(1, rs[i] / 3) : 0; sDk[c][i] = (SX[c][i] * (1 - g) + Sn[c][i] * g) * lin(-rs[i]); }
  const mm = midOf(mDk), sm = midOf(sDk); rest = new Float32Array(N); for (let i = 0; i < N; i++) rest[i] = mm[i] + sm[i];
  const rb = band(rest), mb = band(mm), sb = band(sm); let bad = 0;
  for (const id of ORDER) {
    const l = LINE[id], need = l.who === "N" ? 7.4 : 6.4, v = spanDb(Vb, l), mUnder = spanDb(V, l) - spanDb(mm, l), margin = v - spanDb(rb, l), sUnder = spanDb(V, l) - spanDb(sm, l);
    if (mUnder < 8.8) { depth[id][0] += 9.1 - mUnder; bad++; }
    else if (margin < need) { const each = [v - spanDb(mb, l), v - spanDb(sb, l)]; for (const k of [0, 1]) if (each[k] < need + 3.2) depth[id][k] += (need + 3.2 - each[k]) * 0.6; bad++; }
    else if (sUnder < 5) { depth[id][1] += 5.3 - sUnder; bad++; }                       // the surf's low end must not swallow a voice either
    l.mUnder = mUnder; l.margin = margin; l.sUnder = sUnder;
  }
  if (!bad) break;
}

// ---- MASTER
const wavF = (p, L, R) => { const n = L.length, data = Buffer.alloc(n * 8), h = Buffer.alloc(44); for (let i = 0; i < n; i++) { data.writeFloatLE(L[i], i * 8); data.writeFloatLE(R[i], i * 8 + 4); } h.write("RIFF", 0); h.writeUInt32LE(36 + data.length, 4); h.write("WAVEfmt ", 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(3, 20); h.writeUInt16LE(2, 22); h.writeUInt32LE(SR, 24); h.writeUInt32LE(SR * 8, 28); h.writeUInt16LE(8, 32); h.writeUInt16LE(32, 34); h.write("data", 36); h.writeUInt32LE(data.length, 40); writeFileSync(p, Buffer.concat([h, data])); };
const full = bus2(); for (const c of ["l", "r"]) for (let i = 0; i < N; i++) full[c][i] = V[i] + mDk[c][i] + sDk[c][i];
const preWav = `${OUT}/mix-premaster.wav`; wavF(preWav, full.l, full.r);
const loud = (p) => { const e = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", p, "-af", "ebur128=peak=true", "-f", "null", "-"], { encoding: "utf8" }).stderr, s = e.slice(e.lastIndexOf("Summary:")); return { I: parseFloat(s.match(/I:\s+(-?[\d.]+) LUFS/)[1]), TP: parseFloat(s.match(/Peak:\s+(-?[\d.]+) dBFS/)[1]) }; };
const TARGET = -14.5; let gain = TARGET - loud(preWav).I, m;
for (let p = 0; p < 7; p++) {
  execFileSync("ffmpeg", ["-v", "error", "-y", "-i", preWav, "-af", `highpass=f=35,volume=${gain.toFixed(2)}dB,aresample=176400,alimiter=limit=0.80:attack=3:release=60:level=false,aresample=${SR},atrim=0:${DUR.toFixed(4)},afade=t=out:st=${(DUR - 0.02).toFixed(3)}:d=0.02`, "-ar", String(SR), "-c:a", "pcm_s16le", mixPath]);
  m = loud(mixPath); if (Math.abs(m.I - TARGET) < 0.25 && m.TP <= -1.5) break; gain += TARGET - m.I - (m.TP > -1.5 ? 0.2 : 0);
}

// ---- REPORT
cache.clear(); const st2 = pcm(mixPath, "", 2), out = Float32Array.from({ length: st2.length >> 1 }, (_, i) => (st2[2 * i] + st2[2 * i + 1]) / 2), R = (a, t0, t1) => meanDb(a, idx(t0), Math.min(a.length, idx(t1)));
console.log(`mix ${mixPath.replace(ROOT, "")} ${(out.length / SR).toFixed(3)} s (timing ${DUR}) | ${m.I} LUFS, true peak ${m.TP} dBTP, master ${gain.toFixed(1)} dB | ${Math.abs(m.I - TARGET) <= 0.7 && m.TP <= -1.5 ? "PASS" : "FAIL"} | voices missing: ${MISSING.join(" ") || "none"}`);
rows.sort((a, b) => a[1] - b[1]);
console.log(`CUES ${rows.length} (sounds ${rows.filter((r) => !/^(score|cue):/.test(r[0])).length})   id | time | level | why`);
console.log(rows.map((r) => `${r[0]} ${r[1].toFixed(2)} ${r[2]} ${r[3]}`).join("\n"));
console.log("line margins  id who: dB over all else 1-4 kHz / music under voice dB / sounds under voice dB / duck music,sfx:");
console.log(ORDER.map((id) => { const l = LINE[id]; return `${id}${l.who} ${l.margin.toFixed(1)}/${Math.min(99, l.mUnder).toFixed(0)}/${Math.min(99, l.sUnder).toFixed(0)}/${depth[id][0].toFixed(0)},${depth[id][1].toFixed(0)}`; }).join("  "));
const failL = ORDER.filter((id) => LINE[id].margin < (LINE[id].who === "N" ? 7 : 6) || LINE[id].mUnder < 8); console.log("lines FAIL:", failL.join(" ") || "none");
const restOut = new Float32Array(N); for (let i = 0; i < N; i++) restOut[i] = rest[i] * lin(gain);
for (const [name, a, b] of SILENT) { const before = R(out, a - 1, a - 0.02), sil = R(restOut, a, b); console.log(`silence ${name} ${a.toFixed(2)}-${b.toFixed(2)}: ${sil.toFixed(1)} dB (voice apart), second before ${before.toFixed(1)}, drop ${(before - sil).toFixed(1)} ${before - sil >= 18 ? "PASS" : "FAIL"}`); }
// is every effect heard? its loudest 93 ms against everything that sounds there, best of four bands; under -9 dB = covered
const fft = (re, im) => { const n = re.length; for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; } } for (let L = 2; L <= n; L <<= 1) { const w = -2 * Math.PI / L; for (let i = 0; i < n; i += L) for (let k = 0; k < L / 2; k++) { const c = Math.cos(w * k), q = Math.sin(w * k), a = i + k, b = a + L / 2, x = re[b] * c - im[b] * q, y = re[b] * q + im[b] * c; re[b] = re[a] - x; im[b] = im[a] - y; re[a] += x; im[a] += y; } } };
{ const NF = 4096, BD = [[150, 600], [600, 2000], [2000, 5000], [5000, 12000]], spec = (f) => { const re = new Float64Array(NF), im = new Float64Array(NF); for (let i = 0; i < NF; i++) re[i] = f(i) * (0.5 - 0.5 * Math.cos(2 * Math.PI * i / NF)); fft(re, im); return BD.map(([a, b]) => { let e = 1e-18; for (let k = Math.round(a * NF / SR); k < b * NF / SR; k++) e += re[k] ** 2 + im[k] ** 2; return e; }); };
  const [rs] = envelope(1), low = []; for (const c of PLAY) { let best = 0, q = 0; for (let i = 0; i < c.a.length; i += 441) { let e = 0; for (let j = i; j < Math.min(c.a.length, i + 1323); j++) e += c.a[j] ** 2; if (e > best) { best = e; q = i; } } const i0 = Math.max(0, c.i0 + q - 1400); const own = spec((i) => { const j = i0 + i - c.i0, k = i0 + i; return j >= 0 && j < c.a.length && k < N ? c.a[j] * c.g * lin(-rs[k]) : 0; }), all = spec((i) => (i0 + i < N ? V[i0 + i] + rest[i0 + i] : 0)), v = Math.max(...own.map((e, i) => 10 * Math.log10(e / all[i]))); if (v < -9) low.push(`${c.why} (${c.id} ${c.t.toFixed(2)}) ${v.toFixed(0)}`); }
  console.log(`covered effects ${low.length} of ${PLAY.length}: ${low.join(" | ") || "none"}`); }
const pkAt = (t, w = 0.12) => { let p = 0; for (let i = idx(t - 0.03); i < idx(t + w); i++) p = Math.max(p, Math.abs(out[i])); return dB(p); }, over = (t) => pkAt(t) - R(out, t - 0.35, t - 0.05);
console.log("moments peak dBFS / over the 0.3 s before:", [["tick 2", W("L02", "sister")], ["CLACK 10", S(10, 0.15)], ["SNAP 12", F(12, "B", 0.1)], ["break1 14", S(14, 1.488)], ["break2 14", S(14, 3.888)], ["wall 16", S(16, 1.9)], ["fingers 17D", F(17, "D", 0.02)], ["thud1", S(18, 0.32)], ["thud2", S(18, 0.78)], ["thud3", S(18, 1.24)], ["NINE", S(18, 1.7)], ["LID 19", S(19, 0.2)], ["SEA 19", W("L17", "broke")], ["step 21", F(21, "C", (E(21) - F(21, "C")) / 2)], ...[0.9, 1.9, 2.9].map((u, i) => ["TOCK24." + (i + 1), S(24, u)]), ...[0.3, 1.3].map((u, i) => ["TOCK25." + (i + 1), S(25, u)]), ["last TOCK", E(31, -0.6)]].map(([k, t]) => `${k} ${pkAt(t).toFixed(0)}/${over(t).toFixed(0)}`).join(" | "));
console.log("shot means dBFS:", TJ.shots.map((s) => `${s.shot}:${R(out, s.t0, s.t1).toFixed(0)}`).join(" "));
console.log("RMS/s:", Array.from({ length: Math.ceil(DUR) }, (_, i) => R(out, i, Math.min(DUR, i + 1)).toFixed(0)).join(" "));
const fresh = new Set(); try { const sj = JSON.parse(readFileSync(ROOT + "assets/sfx/horror-shelf.json", "utf8")); for (const s of sj.sounds) if (used.has(s.id) && !s.used) fresh.add(s.id); } catch {}
console.log("first use in a video:", [...fresh].join(" ") || "none");
if (mixPath.endsWith("/mix.wav")) { const dst = "/mnt/project-files/videos/folklore-legend/draug/sound/"; mkdirSync(dst + "stems/", { recursive: true }); copyFileSync(mixPath, dst + "mix.wav"); for (const f of readdirSync(ST)) copyFileSync(`${ST}/${f}`, dst + "stems/" + f); console.log("copied ->", dst); }
