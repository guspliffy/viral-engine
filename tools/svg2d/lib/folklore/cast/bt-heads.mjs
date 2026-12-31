// After you (Betobeto-san): THE THREE HEADS (B, 23 Dec 2026). Truth: cast-sheet-v1, key-I1-v2 (Mio), key-I8-v1 (Taro).
// ============================== USAGE ==============================
//   import { mioHead, taroHead, manHead, MIO_EXPR, TARO_EXPR, MAN_EXPR, blinkAt } from "./folklore/cast/bt-heads.mjs";      colours come from BT.M: call BT.mood() first
//   mioHead({ x, y (HEAD CENTRE, px), k (px crown to chin), yaw (+ faces screen right, 0 front, 180 from behind), pitch (+ down), roll (+ clockwise),
//             expr: name | { name, ...own numbers } | { from, to, u }, look: [lx, ly] (-1..1 screen; left out = the expression's own look), talk 0..1, blink 0..1 (blinkAt(t, seed)), t, seed,
//             past: (t) => ({ x, y, yaw, roll }) of this head (hair lags behind it), wind (-1..1, + = blows to the right), rim: { side: -1 | 1, col, a }, lamp 0..1 (lantern light from below, hand-cut) })  -> { back, front, at }
//     draw back, (body), front. at = { crown, chin, mouth, eyeL, eyeR (screen left / right), ear, neckTop, cheek, nose }      yaw may run through all values, nothing pops
//   mioHead   + snow 0..1 (on the hair)                        exprs: calm stiff search listen remember polite dread relief tired seeEmpty mustNot run puzzled smileDog shout shock
//   taroHead  + tears 0..1, frost 0..1 (lashes, nose), snow   exprs: calm wait joy look scared shout cry lost wide (= stiff) polite run hope scream sob open (blend { from: "sob", to: "open", u })
//   manHead   + tears 0..1, hat: true | false, snow (on the hat)   exprs: calm numb ashamed forgive far run      pitch 0..70 = bow, the hat covers the face
//   k: Mio 128..760, Taro 90..660, the man 78..560 (small heads leave out lashes, strands, stubble by themselves)
// ===================================================================
import * as BT from "../../legend-bt-look.mjs";
import { logHead } from "../../limbs.mjs";
import { path, sample } from "./kun-hands.mjs";
const { M, E, lerp, clamp, hash, mix, uid } = BT, D = Math.PI / 180, TAU = Math.PI * 2;
const R1 = (v) => { const q = Math.round(v * 10) / 10; return Object.is(q, -0) ? 0 : q; };
export const sm = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); };
export const LW = (k) => Math.max(k < 140 ? 2.6 : 3.4, 0.0195 * k);

// ---------- drawing tools (px); a point [x, y, 1] = a cut corner
export const fillP = (d, c, op = 1) => `<path d="${d}" fill="${c}"${op < 1 ? ` opacity="${Math.round(op * 100) / 100}"` : ""}/>`;
export const lineP = (d, w, c = E.ink, op = 1) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${R1(w)}" stroke-linejoin="round" stroke-linecap="round"${op < 1 ? ` opacity="${R1(op * 10) / 10}"` : ""}/>`;
export const inkP = (d, w, c = E.ink) => { const i = uid("i"), o = R1(w * 0.2); return `<g fill="none" stroke="${c}" stroke-width="${R1(w)}" stroke-linejoin="round" stroke-linecap="round"><path id="${i}" d="${d}"/><use href="#${i}" x="${o}" y="${o}"/></g>`; };
export function brush(P, ws, col = E.ink, op = 1) {
  const N = P.length, A = [], B = [];
  for (let i = 0; i < N; i++) { const a = P[Math.max(0, i - 1)], b = P[Math.min(N - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, w = Math.max(0.4, ws[i]) / 2, e = i === 0 || i === N - 1 ? 1 : 0; A.push([P[i][0] - dy / l * w, P[i][1] + dx / l * w, e]); B.push([P[i][0] + dy / l * w, P[i][1] - dx / l * w, e]); }
  return fillP(path(A.concat(B.reverse())), col, op);
}
export const stroke = (P, w, col = E.ink, op = 1) => brush(P, P.map((_, i) => w * (0.18 + 0.82 * Math.sin(Math.PI * clamp((i + 0.55) / P.length)))), col, op);   // thin - thick - thin
export const blob = (cx, cy, rx, ry, seed, amp = 0.06, N = 10) => Array.from({ length: N }, (_, i) => { const a = i / N * TAU, r = 1 + (hash(seed + i * 3.7) * 2 - 1) * amp; return [cx + Math.cos(a) * rx * r, cy + Math.sin(a) * ry * r]; });
export const clipped = (d, inside) => { if (!inside) return ""; const id = uid("c"); return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${inside}</g>`; };
const hull = (P) => { const Q = [...P].sort((a, b) => a[0] - b[0] || a[1] - b[1]), half = (L) => { const o = []; for (const p of L) { while (o.length > 1 && (o[o.length - 1][0] - o[o.length - 2][0]) * (p[1] - o[o.length - 2][1]) - (o[o.length - 1][1] - o[o.length - 2][1]) * (p[0] - o[o.length - 2][0]) <= 0) o.pop(); o.push(p); } o.pop(); return o; }; return [...half(Q), ...half(Q.reverse())]; };
// uneven seeded blinks, 7 f each
export function blinkAt(t, seed = 1) { const S = 3.1; const i = Math.floor(t / S); let v = 0; for (const j of [i - 1, i]) { const u = (t - (j + 0.1 + 0.75 * hash(seed * 3.1 + j * 7.7)) * S) * 30; if (u > 0 && u < 8) v = Math.max(v, u < 3 ? sm(0, 3, u) : 1 - sm(3.6, 8, u)); } return v; }

// ---------- key drawings of the face (hh, origin = head centre, crown -.5, chin .5; facing screen right), typed off the keys at seven turns
const YAWS = [0, 35, 60, 88, 120, 150, 180];
// 0 top  1 2 forehead far  3 brow  4 bridge / socket  5 cheek -> nose tip  6 under the nose  7 upper lip  8 mouth  9 lower lip  10 dip  11 chin front  12 chin  13 14 jaw  15 16 before the ear  17 18 temple near
const MIO_FACE = [
  [[0, -0.42], [0.19, -0.36], [0.3, -0.2], [0.336, -0.05], [0.342, 0.05], [0.35, 0.14], [0.345, 0.21], [0.327, 0.28], [0.3, 0.335], [0.262, 0.385], [0.205, 0.435], [0.115, 0.48], [0, 0.5], [-0.115, 0.48], [-0.262, 0.385], [-0.345, 0.21], [-0.342, 0.05], [-0.3, -0.2], [-0.19, -0.36]],
  [[0.1, -0.42], [0.24, -0.35], [0.315, -0.21], [0.336, -0.07], [0.32, 0.025], [0.345, 0.125], [0.346, 0.2], [0.328, 0.275], [0.302, 0.335], [0.272, 0.385], [0.232, 0.435], [0.165, 0.48], [0.06, 0.5], [-0.07, 0.482], [-0.21, 0.4], [-0.3, 0.235], [-0.295, 0.06], [-0.24, -0.2], [-0.08, -0.36]],
  [[0.16, -0.42], [0.28, -0.34], [0.335, -0.22], [0.352, -0.09], [0.325, 0.03], [0.386, 0.182], [0.353, 0.228], [0.36, 0.285], [0.343, 0.33], [0.341, 0.374], [0.318, 0.42], [0.275, 0.472], [0.17, 0.5], [0.045, 0.475], [-0.085, 0.4], [-0.19, 0.25], [-0.185, 0.07], [-0.13, -0.2], [0.02, -0.36]],
  [[0.18, -0.42], [0.3, -0.33], [0.36, -0.22], [0.374, -0.09], [0.35, 0.035], [0.43, 0.188], [0.381, 0.234], [0.396, 0.288], [0.374, 0.33], [0.383, 0.372], [0.353, 0.414], [0.33, 0.468], [0.235, 0.5], [0.125, 0.472], [0.015, 0.4], [-0.07, 0.25], [-0.075, 0.07], [-0.035, -0.2], [0.06, -0.36]],
  [[0.18, -0.4], [0.28, -0.32], [0.335, -0.21], [0.352, -0.09], [0.35, 0.02], [0.375, 0.11], [0.382, 0.17], [0.374, 0.235], [0.36, 0.29], [0.337, 0.345], [0.303, 0.4], [0.255, 0.45], [0.185, 0.475], [0.125, 0.455], [0.075, 0.385], [0.03, 0.26], [0.02, 0.08], [0.04, -0.2], [0.1, -0.34]],
  [[0.15, -0.35], [0.22, -0.3], [0.28, -0.2], [0.32, -0.1], [0.335, 0], [0.345, 0.08], [0.345, 0.15], [0.335, 0.22], [0.315, 0.28], [0.285, 0.33], [0.25, 0.375], [0.21, 0.41], [0.16, 0.43], [0.12, 0.41], [0.09, 0.35], [0.08, 0.25], [0.08, 0.08], [0.09, -0.15], [0.11, -0.3]],
  [[0, -0.3], [0.1, -0.27], [0.2, -0.2], [0.26, -0.1], [0.28, 0], [0.28, 0.08], [0.275, 0.15], [0.26, 0.22], [0.235, 0.28], [0.2, 0.32], [0.15, 0.35], [0.08, 0.37], [0, 0.375], [-0.08, 0.37], [-0.2, 0.32], [-0.275, 0.15], [-0.28, 0], [-0.2, -0.2], [-0.1, -0.27]]];
const FEAT = {   // eyes cx cy w h profile; nose 4 points; mouth cx cy half widths; ear cx cy size; blush
  eyeN: [[-0.163, 0.075, 0.205, 0.142, 0], [-0.058, 0.075, 0.205, 0.142, 0], [0.098, 0.068, 0.18, 0.14, 0.2], [0.262, 0.058, 0.115, 0.136, 1], [0.335, 0.045, 0.06, 0.12, 1], [0.36, 0.03, 0.02, 0.1, 1], [0.36, 0, 0.01, 0.1, 1]],
  eyeF: [[0.163, 0.075, 0.205, 0.142, 0], [0.22, 0.075, 0.155, 0.14, 0], [0.302, 0.066, 0.078, 0.13, 0.4], [0.39, 0.05, 0.02, 0.1, 1], [0.42, 0.04, 0.01, 0.1, 1], [0.42, 0.02, 0.01, 0.1, 1], [0.42, 0, 0.01, 0.1, 1]],
  nose: [[[0.004, 0.155], [0.012, 0.19], [0.026, 0.226], [-0.024, 0.238]], [[0.128, 0.06], [0.152, 0.135], [0.186, 0.2], [0.132, 0.226]], [[0.29, 0.05], [0.318, 0.115], [0.352, 0.176], [0.312, 0.214]], [[0.36, 0.16], [0.385, 0.176], [0.392, 0.2], [0.36, 0.212]], [[0.38, 0.11], [0.385, 0.13], [0.39, 0.15], [0.38, 0.16]], [[0.4, 0.1], [0.4, 0.11], [0.4, 0.12], [0.4, 0.13]], [[0.4, 0.1], [0.4, 0.11], [0.4, 0.12], [0.4, 0.13]]],
  mouth: [[0, 0.352, 0.09, 0.09], [0.116, 0.35, 0.088, 0.068], [0.272, 0.342, 0.074, 0.044], [0.352, 0.33, 0.068, 0.018], [0.38, 0.31, 0.04, 0.012], [0.4, 0.22, 0.01, 0.01], [0.4, 0.22, 0.01, 0.01]],
  ear: [[-0.366, 0.125, 0.9], [-0.33, 0.14, 1], [-0.205, 0.145, 1.05], [-0.055, 0.135, 1.08], [0.09, 0.14, 1], [0.2, 0.15, 0.85], [0.37, 0.12, 0.8]],
  earF: [[0.366, 0.125, 0.9], [0.345, 0.11, 0.6], [0.29, 0.12, 0.3], [0.2, 0.12, 0.3], [0.1, 0.12, 0.3], [-0.2, 0.12, 0.5], [-0.37, 0.12, 0.8]],
  blN: [[-0.228, 0.225], [-0.152, 0.232], [0.045, 0.222], [0.22, 0.215], [0.29, 0.18], [0.36, 0.14], [0.4, 0.1]], blF: [[0.228, 0.225], [0.262, 0.225], [0.335, 0.21], [0.42, 0.2], [0.42, 0.2], [0.42, 0.2], [0.42, 0.1]],
  neck: [[0, 0.4], [-0.04, 0.4], [-0.07, 0.39], [-0.1, 0.38], [-0.03, 0.38], [0.03, 0.37], [0, 0.36]],
};
const mapT = (T, f) => T.map((row, i) => row.map((p, j) => f(p, j, i)));
// Taro: round cheeks that sit low, a short chin, everything in the face smaller and lower
const cheek = (y, c, w) => Math.exp(-(((y - c) / w) ** 2));
const TARO_FACE = mapT(MIO_FACE, ([x, y], j, i) => { const mid = [0, 0.085, 0.15, 0.2, 0.2, 0.2, 0][i], f = 1 + 0.125 * cheek(y, 0.27, 0.13) + 0.085 * cheek(y, 0.42, 0.075) + 0.025, nose = i === 3 && j === 5 ? -0.016 : i === 2 && j === 5 ? -0.012 : 0; return [mid + (x - mid) * f + nose, y]; });
const TARO_FEAT = { ...FEAT, eyeN: mapT(FEAT.eyeN.map((r) => [r]), ([x, y, w, h, p]) => [x * (x < 0 ? 1.06 : 1), y + 0.004, w * 0.9, h * 0.96, p]).map((r) => r[0]), eyeF: mapT(FEAT.eyeF.map((r) => [r]), ([x, y, w, h, p]) => [x * 1.05, y + 0.004, w * 0.9, h * 0.96, p]).map((r) => r[0]),
  mouth: FEAT.mouth.map(([x, y, a, b]) => [x, y - 0.006, a * 1.02, b * 1.02]), ear: [[-0.405, 0.12, 1.26], [-0.37, 0.13, 1.34], [-0.225, 0.135, 1.36], [-0.06, 0.13, 1.36], [0.1, 0.13, 1.34], [0.24, 0.13, 1.3], [0.415, 0.12, 1.26]], earF: [[0.405, 0.12, 1.26], [0.39, 0.115, 0.98], [0.33, 0.12, 0.5], [0.2, 0.13, 0.36], [0.1, 0.13, 0.36], [-0.3, 0.12, 0.95], [-0.415, 0.12, 1.26]] };
// the man: narrow, cheekbones, hollow cheeks, a long chin, a real nose
const MAN_FACE = mapT(MIO_FACE, ([x, y], j, i) => { const mid = [0, 0.085, 0.15, 0.2, 0.2, 0.2, 0][i], f = 0.93 + 0.055 * cheek(y, 0.12, 0.07) - 0.085 * cheek(y, 0.29, 0.07) + 0.05 * cheek(y, 0.45, 0.05), d = i >= 1 && i <= 4; let nx = mid + (x - mid) * f, ny = y; if (d && j === 5) { nx += [0, 0.0, 0.045, 0.06, 0][i]; ny += 0.035; } if (d && j === 4) nx += [0, -0.006, 0.0, 0.012, 0][i]; if (d && j === 6) ny += 0.022; if (d && (j === 3)) nx += 0.012; return [nx, ny]; });
const MAN_FEAT = { ...FEAT, eyeN: FEAT.eyeN.map(([x, y, w, h, p]) => [x * (x < 0 ? 0.93 : 1), y - 0.035, w * 0.86, h * 0.76, p]), eyeF: FEAT.eyeF.map(([x, y, w, h, p]) => [x * 0.955, y - 0.035, w * 0.86, h * 0.76, p]),
  nose: [[[0.03, 0.03], [0.036, 0.13], [0.056, 0.222], [-0.03, 0.252]], [[0.128, 0.02], [0.165, 0.12], [0.222, 0.212], [0.142, 0.25]], [[0.29, 0.02], [0.335, 0.115], [0.392, 0.2], [0.325, 0.245]], [[0.36, 0.17], [0.4, 0.19], [0.42, 0.22], [0.366, 0.238]], ...FEAT.nose.slice(4)], mouth: FEAT.mouth.map(([x, y, a, b]) => [x, y + 0.018, a * 1.08, b * 1.08]), blN: FEAT.blN.map(([x, y]) => [x, y - 0.03]), blF: FEAT.blF.map(([x, y]) => [x * 0.95, y - 0.03]),
  ear: FEAT.ear.map(([x, y, s]) => [x * (Math.abs(x) > 0.3 ? 0.95 : 1), y - 0.01, s * 1.22]), earF: FEAT.earF.map(([x, y, s]) => [x * (Math.abs(x) > 0.3 ? 0.95 : 1), y - 0.01, s * 1.22]) };
const keyed = (T, a) => { let i = 0; while (i < YAWS.length - 2 && a > YAWS[i + 1]) i++; const u = clamp((a - YAWS[i]) / (YAWS[i + 1] - YAWS[i])); const L = (p, q) => Array.isArray(p) ? p.map((v, j) => L(v, q[j])) : lerp(p, q, u); return L(T[i], T[i + 1]); };

// ---------- expressions. open upper lid, low lower lid up, shut 0..1 + arc (1 smiling, -1 hanging), bi / bo / ba brow inner / outer / arch (+ up), kn brows together, ms corners up, mo mouth open, mr round, mw width, my down, press, tee teeth together, bl blush, iris size, lx / ly own look, wet, sq mouth pulled square, gap teeth show
export const B0 = { open: 1, low: 0, shut: 0, arc: 0, bi: 0, bo: 0, ba: 0, kn: 0, ms: 0.1, mo: 0, mr: 0, mw: 0.8, my: 0, press: 0, tee: 0, bl: 1, iris: 1, lx: 0, ly: 0, wet: 0, sq: 0, bag: 0, teeth: 0 };
const FRIGHT = { open: 1.27, low: -0.1, bi: 0.065, bo: -0.012, ba: 0.004, kn: 0.006, ms: -0.3, mo: 0.044, mr: 0.25, mw: 0.72, iris: 0.84, lx: -0.78, ly: 0.02, bl: 0.95, wet: 0.35 };   // shot 1 = shot 29: the same numbers for brother and sister
export const MIO_EXPR = {
  calm: {}, stiff: FRIGHT,
  search: { open: 1.2, low: -0.05, bi: 0.036, bo: 0.004, ms: -0.2, mo: 0.026, mr: 0.4, mw: 0.62, iris: 0.86, lx: 0.5, wet: 0.2 },
  listen: { open: 1.12, low: 0.02, bi: 0.03, bo: -0.006, kn: 0.004, ms: -0.16, mo: 0.014, mr: 0.5, mw: 0.56, iris: 0.92, lx: -0.6, wet: 0.2 },
  remember: { open: 0.86, low: 0.12, bi: -0.012, bo: 0.008, kn: 0.014, ms: -0.06, mw: 0.74, press: 0.7, ly: 0.2, wet: 0.2 },
  polite: { open: 0.62, low: 0.1, bi: 0.022, bo: -0.008, ms: 0.12, mw: 0.66, ly: 0.7, mo: 0.012 },
  dread: { open: 1.3, low: -0.1, bi: 0.062, bo: -0.02, ms: -0.62, mo: 0.03, mr: 0.2, mw: 0.74, iris: 0.78, wet: 0.6, bl: 0.7 },
  relief: { open: 0.72, low: 0.2, bi: 0.036, bo: -0.01, ms: 0.5, mo: 0.05, mr: 0.7, mw: 0.62, bl: 1.15 },
  tired: { open: 0.7, low: 0.16, bi: 0.02, bo: -0.012, ms: 0.75, mw: 0.92, bl: 1.15, bag: 0.4 },
  seeEmpty: { open: 1.4, low: -0.14, bi: 0.058, bo: 0.0, ms: -0.3, mo: 0.085, mr: 0.5, mw: 0.78, iris: 0.76, wet: 0.5, bl: 0.7 },
  mustNot: { open: 1.02, low: 0.1, bi: 0.05, bo: -0.018, kn: 0.016, ms: -0.7, mw: 0.78, press: 0.6, wet: 0.85, ly: 0.25, iris: 0.94 },
  run: { open: 1.08, low: 0.1, bi: 0.002, bo: 0.004, kn: 0.016, ms: -0.3, mo: 0.085, mr: 0.3, mw: 0.92, iris: 0.9, wet: 0.3, bl: 1.25 },
  puzzled: { open: 1.06, low: 0.04, bi: 0.03, bo: 0.006, kn: 0.01, ms: -0.25, mw: 0.6, mo: 0.01, lx: 0.3, ly: 0.2 },
  smileDog: { open: 1.02, low: 0.1, bi: 0.04, bo: 0.022, ms: 1.0, mo: 0.075, mw: 1.15, bl: 1.5 },
  shout: { open: 1.16, low: 0.12, bi: -0.05, bo: 0.024, kn: 0.03, ms: -0.12, mo: 0.215, mr: 0.4, mw: 1.16, my: -0.02, iris: 0.84, bl: 1.2, wet: 0.5, teeth: 1 },
  shock: { open: 1.45, low: -0.18, bi: 0.064, bo: 0.014, ms: -0.1, mo: 0.06, mr: 1, mw: 0.5, iris: 0.72, wet: 0.4, bl: 0.6 },
};
export const TARO_EXPR = {
  calm: { ms: 0.3 }, wait: { open: 1.1, bi: 0.03, bo: 0.012, ms: 0.45, mo: 0.02, mr: 0.5, mw: 0.62, ly: -0.3 },
  joy: { open: 0.6, low: 0.5, shut: 0.96, arc: 1, bi: 0.036, bo: 0.018, ms: 0.95, mo: 0.15, mw: 1.42, my: -0.026, bl: 1.35, teeth: 1 },
  look: { open: 1.16, low: 0, bi: 0.04, bo: 0.004, ms: 0.1, mo: 0.02, mr: 0.3, mw: 0.68, lx: 0.55, wet: 0.2 },
  scared: { open: 1.34, low: -0.1, bi: 0.06, bo: -0.018, ms: -0.7, mo: 0.09, mr: 0.1, mw: 1.02, iris: 0.78, wet: 0.6, bl: 0.75 },
  shout: { open: 0.98, low: 0.24, bi: 0.03, bo: -0.012, kn: 0.024, ms: -0.28, mo: 0.23, mr: 0.3, mw: 1.26, my: -0.03, iris: 0.86, wet: 1, bl: 1.35, teeth: 1 },
  cry: { open: 0.72, low: 0.26, bi: 0.074, bo: -0.034, kn: 0.008, ms: -1.05, mo: 0.07, mw: 1.04, sq: 0.5, wet: 1, bl: 1.25 },
  lost: { open: 1.24, low: -0.02, bi: 0.066, bo: -0.026, ms: -0.6, mo: 0.03, mr: 0.4, mw: 0.62, iris: 0.8, wet: 0.9, bl: 0.9 },
  wide: { ...FRIGHT }, polite: { open: 0.5, low: 0.16, bi: 0.05, bo: -0.022, ms: -0.45, mw: 0.74, ly: 0.8, wet: 0.9, press: 0.5, bl: 1.1 },
  run: { open: 1.2, low: 0.04, bi: 0.05, bo: -0.006, kn: 0.008, ms: -0.4, mo: 0.115, mr: 0.25, mw: 1.02, iris: 0.82, wet: 0.8, bl: 1.25 },
  hope: { open: 1.12, low: 0.1, bi: 0.05, bo: -0.002, ms: 0.72, mo: 0.024, mr: 0.1, mw: 0.92, wet: 0.95, lx: 0.4, bl: 1.15 },
  scream: { open: 0.5, low: 0.4, shut: 1, arc: -0.25, bi: -0.02, bo: 0.004, kn: 0.034, ms: -0.3, mo: 0.262, mr: 0.4, mw: 1.24, my: -0.035, wet: 0.6, bl: 1.35, teeth: 1 },
  sob: { open: 0.5, low: 0.3, shut: 1, arc: -0.7, bi: 0.07, bo: -0.03, kn: 0.01, ms: -0.95, mw: 0.92, mo: 0.0, press: 0.3, wet: 1, bl: 1.35 },
  open: { open: 1.1, low: 0.02, bi: 0.056, bo: -0.004, ms: -0.12, mo: 0.03, mr: 0.6, mw: 0.56, wet: 1, iris: 0.92, bl: 1.15 },
};
export const MAN_EXPR = {
  calm: { ms: -0.3, bag: 0.6 }, numb: { open: 0.82, low: 0.06, bi: 0.03, bo: -0.02, ms: -0.4, mo: 0.03, mr: 0.3, mw: 0.74, ly: 0.35, bag: 1, wet: 0.3 },
  ashamed: { open: 0.62, low: 0.18, bi: 0.05, bo: -0.03, kn: 0.012, ms: -0.7, mw: 0.86, ly: 0.7, bag: 1, wet: 0.7 },
  forgive: { open: 0.92, low: 0.16, bi: 0.066, bo: -0.032, kn: 0.012, ms: -0.72, mo: 0.034, mw: 0.94, bag: 1, wet: 1 },
  far: { open: 1.08, low: -0.02, bi: 0.05, bo: -0.012, ms: -0.35, mo: 0.02, mw: 0.78, lx: 0.55, ly: -0.35, bag: 1, wet: 0.9, iris: 0.86 },
  run: { open: 1.24, low: 0, bi: 0.03, bo: 0, kn: 0.012, ms: -0.4, mo: 0.09, mw: 0.96, iris: 0.8, bag: 1, wet: 0.5 },
};
const KEYS = Object.keys(B0);
function expression(TB, e, who) {
  const one = (q) => { if (q == null) return { ...B0, ...TB.calm }; if (typeof q === "string") { if (!TB[q]) throw new Error(`bt-heads ${who}: no expr "${q}" (have ${Object.keys(TB).join(", ")})`); return { ...B0, ...TB[q] }; } if (q.from !== undefined) return mixE(q); const { name, ...r } = q; return { ...one(name ?? "calm"), ...r }; };
  const mixE = (q) => { const a = one(q.from), b = one(q.to), u = clamp(q.u ?? 0), o = {}; for (const f of KEYS) o[f] = lerp(a[f], b[f], u); return o; };
  return one(e);
}

// ---------- the frame of one head: P = a point of the key drawings (mirrored for the other side), P3 = a real 3-D point (hair, hat, skull)
function frameOf(o) {
  const k = o.k ?? 240, pitch0 = o.pitch ?? 0, yaw = (((o.yaw ?? 0) % 360) + 540) % 360 - 180, s = yaw < 0 ? -1 : 1, a = Math.abs(yaw), pf = sm(40, 85, a) * (1 - sm(100, 140, a)), roll = (o.roll ?? 0) + pitch0 * pf * s, pitch = pitch0 * (1 - pf);
  const cr = Math.cos(roll * D), sr = Math.sin(roll * D), sp = Math.sin(Math.min(pitch, 38) * D), front = Math.cos(a * D), cp = Math.cos(pitch * D), spp = Math.sin(pitch * D), cy = Math.cos(yaw * D), sy = Math.sin(yaw * D);
  const scr = (x, y) => [o.x + (x * cr - y * sr) * k, o.y + (x * sr + y * cr) * k];
  const P = ([x, y, c], z = 0) => { const q = scr(x * s, y + sp * z * 0.9 * (front < 0 ? Math.max(-1, front * 1.5) : 1)); if (c) q.push(1); return q; };
  const zf = ([, y]) => 0.38 * Math.sqrt(Math.max(0.05, 1 - (y / 0.75) ** 2)) * (0.4 + 0.6 * Math.max(0, front)) + 0.03, Pf = (p) => P(p, zf(p));
  const V3 = (p, tw = 0) => { const c = tw ? Math.cos((yaw + tw) * D) : cy, z = tw ? Math.sin((yaw + tw) * D) : sy, Y = p[1] * cp + p[2] * spp, Z = p[2] * cp - p[1] * spp; return { x: p[0] * c + Z * z, y: Y, d: Z * c - p[0] * z }; };
  const P3 = (p, tw = 0, off) => { const v = V3(p, tw), q = scr(v.x, v.y); if (off) { q[0] += off[0]; q[1] += off[1]; } q.d = v.d; return q; };
  return { k, yaw, s, a, roll, pitch, front, P, Pf, P3, V3, scr, lw: LW(k), cr, sr };
}

// ---------- the bob: locks on a real round head. phi 0 = front, + = screen right at yaw 0, 180 = back
const HR = { rx: 0.435, ry: 0.462, rz: 0.475, cy: -0.04, cz: -0.055 };
// a point of the hair at angle phi, v 0 (whorl) .. 1 (hem at height hem); flare = how far the hem stands off
function hairPt(R, phi, v, hem, flare = 0.14, lift = 0) {
  const arc = R.ry * 1.45, low = Math.max(0, hem - R.cy), thM = hem < R.cy ? Math.acos(clamp((R.cy - hem) / R.ry)) : Math.PI / 2, L = arc * thM / (Math.PI / 2) + low, l = v * L, a = arc * thM / (Math.PI / 2), f = phi * D;
  let r = 1, y; if (l < a || low <= 0) { const th = Math.min(1, l / a) * thM; r = Math.sin(th); y = R.cy - R.ry * Math.cos(th); } else { const u = (l - a) / Math.max(1e-6, low || 1e-6); y = R.cy + (l - a); r = 1 + flare * Math.sin(Math.min(1, u) * Math.PI * 0.5) * (low / 0.46); }
  r *= 1 + lift; return [Math.sin(f) * R.rx * r, y, R.cz * (l < a ? Math.min(1, r * 1.2) : 1) + Math.cos(f) * R.rz * r];
}
function lockArt(F, R, L, sway, twist, st) {   // -> { d (outline), depth, c (centre points), rim }
  const N = L.n ?? 8, A = [], B = [], C = []; let dep = 0;
  for (let i = 0; i <= N; i++) {
    const v = i / N, prof = (L.root ?? 1) * (v < 0.3 ? 0.75 + 0.83 * v : 1) * (1 - (1 - (L.tip ?? 0.7)) * sm(L.tp ?? 0.72, 1, v)), w = L.w * prof, e = v * v, off = [sway[0] * e * F.k, sway[1] * e * F.k], tw = twist * e, q = (g) => F.P3(hairPt(R, L.phi + g + (L.curl ?? 0) * v * v, v, L.hem + (L.cut ?? 0) * g / L.w, L.flare, L.lift ?? 0), tw, off);
    A.push(q(-w)); B.push(q(w)); const c = q(0); C.push(c); if (i >= N * 0.5) dep += c.d;
  }
  const O = [...A.map((p) => [p[0], p[1]]), ...B.reverse().map((p) => [p[0], p[1]])]; O[N] = [...O[N], 1]; O[N + 1] = [...O[N + 1], 1];
  void st; return { d: path(O), depth: dep / (N * 0.5 + 1), C, L };
}
function locksSvg(F, list, col, opt = {}) {   // one inked mass, then each lock with its own thin edge, strands and shine
  if (!list.length) return ""; const { k, lw } = F, id = uid("h"), w0 = R1(lw * 1.9), fine = k > 150; list.sort((a, b) => a.depth - b.depth);
  let s = `<g fill="${col.d}" stroke="${col.d}" stroke-width="${w0}" stroke-linejoin="round">${list.map((l, i) => `<path id="${id}${i}" d="${l.d}"/>`).join("")}</g>`;
  list.forEach((l, i) => {
    const gl = (() => { if (k < 90 || !opt.sheen || l.depth < 0.02 || l.L.g === "side") return ""; const n = l.C.length - 1, h = hash(i * 7.3 + l.L.phi), at = (v) => { const x = v * n, j = Math.min(n - 1, Math.floor(x)); return [lerp(l.C[j][0], l.C[j + 1][0], x - j), lerp(l.C[j][1], l.C[j + 1][1], x - j)]; }, fr = l.L.g === "fringe", v0 = (fr ? 0.4 : 0.26) + 0.05 * h, v1 = (fr ? 0.68 : 0.42) + 0.1 * h, a = at(v0), b = at(v1), m = at((v0 + v1) / 2), w = 0.038 * k * (0.6 + 0.5 * h) * clamp(l.depth * 4 + 0.3, 0.3, 1); return fillP(path([[a[0] + w * 0.2, a[1], 1], [m[0] + w, m[1]], [b[0] + w * 0.4, b[1], 1], [m[0] - w * 0.9, m[1] + 0.01 * k]]), col.l, 0.62); })();
    s += `<use href="#${id}${i}" fill="${col.f}" stroke="${col.d}" stroke-width="${R1(lw * 0.42)}"/>` + gl; if (!fine || l.depth < -0.12 || l.L.plain) return;
    const g = hash(i * 3.1 + (opt.seed ?? 1) + l.L.phi), n = l.C.length, a = l.C.slice(Math.round(n * 0.22), Math.round(n * (0.6 + 0.3 * g))), sh = (z) => a.map((p, j) => { const q = a[Math.min(a.length - 1, j + 1)], o = a[Math.max(0, j - 1)], m = Math.hypot(q[0] - o[0], q[1] - o[1]) || 1; return [p[0] - (q[1] - o[1]) / m * z * k, p[1] + (q[0] - o[0]) / m * z * k]; });
    if (a.length > 2) { s += stroke(sh(0.012 * (g - 0.5) * 2), (0.008 + 0.012 * g) * k * clamp(l.depth * 5 + 0.4, 0.2, 1), col.l, 0.5 + 0.4 * g); if (k > 330 && g > 0.35) s += stroke(sh(0.032 * (g > 0.7 ? 1 : -1)), 0.0065 * k, col.l, 0.7); }
  });
  return s;
}
function rimOf(F, pts, rim, yMax, wide = 1) {   // a hand-cut rim on the lit outline of a mass of points
  if (!rim || pts.length < 3) return ""; const H = hull(pts), c = H.reduce((q, p) => [q[0] + p[0] / H.length, q[1] + p[1] / H.length], [0, 0]), sd = rim.side ?? 1, k = F.k, L = [];
  for (let i = 0; i < H.length; i++) { const p = H[i]; if ((p[0] - c[0]) * sd > 0.12 * k && p[1] < F.scr(0, yMax)[1]) L.push(p); } if (L.length < 3) return ""; L.sort((a, b) => a[1] - b[1]);
  const w = Math.max(3, 0.0135 * k) * wide; return stroke(L.map((p) => [p[0] - sd * w * 0.9, p[1] + w * 0.35]), w, rim.col ?? E.rim, rim.a ?? 0.95);
}
const lagOf = (F, o) => { if (!o.past) return { sway: [0, 0], twist: 0 }; const p = o.past((o.t ?? 0) - 0.13), p2 = o.past((o.t ?? 0) - 0.24), d = (q, r) => ((q - r + 540) % 360) - 180, x = (p.x - o.x) * 0.55 + (p2.x - o.x) * 0.18, y = (p.y - o.y) * 0.4; return { sway: [clamp(x / F.k, -0.3, 0.3), clamp(y / F.k, -0.12, 0.12)], twist: clamp(p.yaw === undefined ? 0 : d(p.yaw, o.yaw ?? 0) * 0.55, -26, 26) }; };

// ---------- the face: skin with its shade, eyes, nose, mouth. C = the person
function faceArt(F, o, C) {
  const { k, s, a, P, Pf, lw } = F, X = C.X, talk = clamp(o.talk ?? 0), sk = keyed(C.face, a).map((p) => [...p]), show = a < 168, at = {}, g = (n) => keyed(C.feat[n], a), seed = o.seed ?? 3;
  const jaw = talk * 0.016 + X.mo * 0.14; for (const [i, w] of [[8, 0.12], [9, 0.4], [10, 0.8], [11, 1], [12, 1], [13, 1], [14, 0.5]]) sk[i][1] += jaw * w;
  const S = sk.map((p) => P(p, 0.1 + 0.16 * (1 - Math.abs(p[1])))), d = path(S), li = lw * 0.55, col = C.col; let f = "", ears = { n: "", f: "" };
  const ear = (key, far) => {
    const [ex, ey, es] = g(key), vis = far ? (a < 40 ? 1 : a > 140 ? 1 : 0) : 1; if (!vis || es < 0.2) return ""; const back = far ? sm(120, 150, a) : sm(112, 150, a), r = 0.09 * es * (far ? (a < 90 ? 1 - sm(8, 40, a) * 0.75 : sm(140, 180, a)) : 1), e = far ? -1 : 1, wd = lerp(0.9, 0.62, Math.max(sm(0, 1, 1 - Math.abs(a - 88) / 70) * 0 + (a < 30 ? 0.25 : 0), back * 0.6)); if (r < 0.012) return "";
    const L = [[0.62, -0.7], [0.2, -1.12], [-0.45, -1.15], [-0.98, -0.72], [-0.95, 0], [-0.66, 0.55], [-0.35, 1.08], [0.2, 1.12], [0.6, 0.72]].map(([x, y]) => P([ex + e * x * r * wd * (back > 0.5 ? 1 : 1), ey + y * r], -0.05)), E1 = path(L); at[far ? "earF" : "ear"] = P([ex, ey], -0.05);
    let q = fillP(E1, col.f); const sh = mix(col.s, E.ink, 0.12);
    if (back < 0.5) { q += clipped(E1, fillP(path([[0.5, -0.4], [-0.1, -0.75], [-0.6, -0.45], [-0.55, 0.1], [-0.2, 0.55], [0.35, 0.6], [0.7, 0]].map(([x, y]) => P([ex + e * x * r * wd, ey + y * r], -0.05))), col.s, 0.75)) + (k > 130 ? stroke([[0.12, -0.72], [-0.42, -0.72], [-0.68, -0.25], [-0.5, 0.25], [-0.2, 0.5]].map(([x, y]) => P([ex + e * x * r * wd, ey + y * r], -0.05)), 0.011 * k, sh) + stroke([[0.25, -0.28], [-0.12, -0.3], [-0.2, 0.05], [0.1, 0.25]].map(([x, y]) => P([ex + e * x * r * wd, ey + y * r], -0.05)), 0.012 * k, sh) : ""); }
    else q += clipped(E1, fillP(path([[0.7, -1.1], [0.1, -0.9], [0.0, 0], [0.2, 1.2], [0.8, 1.2]].map(([x, y]) => P([ex + e * x * r * wd, ey + y * r], -0.05))), col.s, 0.8));
    if (C.redEar) q += clipped(E1, fillP(path(blob(...P([ex + e * -0.75 * r * wd, ey - 0.35 * r], -0.05), r * 0.6 * k, r * 0.9 * k, 5)), M.blush, 0.4));
    return q + inkP(E1, lw * 0.85);
  };
  ears.n = ear("ear", false); ears.f = ear("earF", true); at.ear ??= P(g("ear").slice(0, 2), -0.05);
  // skin and the flat shades
  let sh = fillP(d, col.f);
  { const w0 = 0.55 + 0.45 * sm(0, 30, a), J = [12, 13, 14, 15, 16, 17].map((i) => sk[i]); sh += fillP(path([...J.map(([x, y]) => P([x - 0.04, y + 0.02], 0.1)), ...[...J].reverse().map(([x, y], i) => P([x + [0.05, 0.085, 0.07, 0.115, 0.14, 0.02][i] * w0, y - [0, 0.02, 0.05, 0.05, 0.05, 0.03][i] * w0], 0.1))]), col.s, 0.5); }
  if (C.brow) sh += C.brow(F, sk);
  for (const n of ["blN", "blF"]) { const p = g(n), q = Pf(p), rx = 0.074 * k * (n === "blF" ? lerp(1, 0.35, sm(0, 60, a)) : lerp(1, 0.75, sm(60, 100, a))); if (a > 130) continue; sh += fillP(path(blob(q[0], q[1], rx, 0.055 * k, seed + 4, 0.06, 9)), M.blush, (C.bl ?? 0.42) * Math.min(1.4, X.bl)); if (k > 240) sh += [-0.45, 0, 0.45].map((u) => stroke([[q[0] + (u - 0.12) * rx, q[1] + 0.022 * k], [q[0] + (u + 0.12) * rx, q[1] - 0.022 * k]], 0.0075 * k, mix(M.blush, M.lip, 0.5), 0.5)).join(""); }
  if (C.marks) sh += C.marks(F, sk, X, g);
  if (o.lamp) { const L = o.lamp, q = [9, 10, 11, 12, 13, 14, 15].map((i) => sk[i]); sh += fillP(path([...q.map(([x, y]) => P([x, y + 0.03], 0.1)), ...[...q].reverse().map(([x, y], i) => P([x * 0.8 + [0, 0, 0, 0, 0.0, 0, 0][i], y - [0.02, 0.1, 0.12, 0.105, 0.12, 0.1, 0.05][i]], 0.1))]), mix(col.l, E.rim, 0.5), 0.62 * L); const m = g("nose"); if (a < 100) sh += fillP(path(blob(...Pf([m[2][0] - 0.01, m[3][1] + 0.0]), 0.05 * k * (1 - 0.5 * sm(50, 90, a)), 0.022 * k, 8, 0.1)), mix(col.l, E.rim, 0.5), 0.75 * L); }
  if (o.rim && show) { const near = (o.rim.side ?? 1) * s > 0, L = (near ? [2, 3, 4, 5, 6, 7, 8, 9, 10, 11] : [17, 16, 15, 14, 13]).map((i) => S[i]); sh += stroke(L, Math.max(6, 0.03 * k), o.rim.col ?? E.rim, o.rim.a ?? 0.95); }
  f = fillP(d, E.ink) + inkP(d, lw) + clipped(d, sh);
  // features
  let fe = ""; const ey = {};
  if (show) {
    for (const [n, side] of [["eyeN", -1], ["eyeF", 1]]) { const e = g(n); ey[n] = Pf(e); if (n === "eyeN" ? a < 140 : a < 80) fe += eye(e, side, X, { ...F, blink: clamp(o.blink ?? 0), look: [clamp((o.look ? o.look[0] : X.lx) * s, -1, 1), clamp(o.look ? o.look[1] : X.ly, -1, 1)], C, frost: o.frost ?? 0 }); }
    if (a < 104) fe += nose(g("nose"), F, C, o.frost ?? 0);
    if (a < 125) fe += mouth(g("mouth"), X, talk, F, C);
    for (const [n, side] of [["eyeN", -1], ["eyeF", 1]]) if (n === "eyeN" ? a < 135 : a < 72) fe += brow(g(n), side, X, F, C, clamp(o.blink ?? 0));
    if ((o.tears ?? 0) > 0.02 && a < 130) fe += tears(g, F, o);
    fe = clipped(path(S.map((p, i) => (i > 1 && i < 12 ? [p[0] + s * lw * 0.4, p[1]] : p))), fe);
  }
  at.chin = S[12]; at.mouth = Pf(g("mouth")); at.cheek = Pf(g("blN")); at.nose = Pf(g("nose")[2]); at.crown = F.P3([0, -0.5, -0.03]); at.neckTop = P(g("neck"), -0.05);
  at.eyeL = (s > 0 ? ey.eyeN : ey.eyeF) ?? at.crown; at.eyeR = (s > 0 ? ey.eyeF : ey.eyeN) ?? at.crown;
  logHead({ owner: o.owner ?? C.id, head: [o.x, o.y], rot: F.roll, headH: k, headW: 0.8 * k, jaw: at.neckTop, neckTop: at.neckTop, neckBase: P([g("neck")[0], g("neck")[1] + 0.34], -0.05), k: 1, view: a < 60 ? "front" : a < 110 ? "side" : "back", hidden: true });
  return { skin: f, d, fe, ears, at, S };
}
function eye(e, side, X, q) {
  const [cx, cy, w, h, pr] = e, { Pf, k, C, a } = q, B = Math.max(q.blink, X.shut), up = h * 0.55 * X.open + h * 0.05, lo = h * 0.42 * (1 - X.low), arc = lerp(-0.4, X.arc, clamp(X.shut * 1.2)), big = k > 300;
  const base = (u) => -0.075 * w * u * (1 - pr), c = (u, v) => [cx + side * u * w, cy + v];
  const U = pr > 0.5 ? [[-0.5, -0.35], [-0.38, -0.82], [-0.1, -1], [0.18, -0.82], [0.38, -0.4], [0.5, 0]] : [[-0.5, 0.1], [-0.36, -0.52], [-0.12, -0.95], [0.16, -1], [0.38, -0.64], [0.5, -0.06]], L = pr > 0.5 ? [[0.5, 0], [0.3, 0.55], [0, 0.95], [-0.3, 0.92], [-0.48, 0.5], [-0.5, -0.35]] : [[0.5, -0.06], [0.34, 0.5], [0.08, 0.94], [-0.22, 0.86], [-0.42, 0.46], [-0.5, 0.1]];
  const shut = (u) => base(u) + h * (0.16 - arc * 0.4 * (1 - 4.2 * u * u)), Up = U.map(([u, v]) => c(u, lerp(base(u) + v * up, shut(u), B))), Lo = L.map(([u, v]) => c(u, lerp(base(u) + (v < 0 ? v * up : v * lo), shut(u), B)));
  const pts = [...Up, ...Lo.slice(1, -1)].map(Pf); pts[0][2] = 1; pts[5][2] = 1; const D0 = path(pts); let s = "";
  if (a > 116) return stroke([Up[1], Up[3], Up[4], [Up[5][0] + 0.03, Up[5][1] - 0.01]].map(Pf), 0.024 * k);
  if (B < 0.93) {
    let i = fillP(D0, E.eyeW); const ir = 0.064 * (C.iris ?? 1) * X.iris * Math.min(1, w / 0.15 + 0.2), sq = lerp(1, 0.6, pr), ix = cx + q.look[0] * (w * 0.5 - ir * 0.72 * sq) * 0.9, iy = cy - h * 0.03 + q.look[1] * h * 0.26;
    const el = (x, y, rx, ry, sd, col, op) => { const p = Pf([x, y]); return fillP(path(blob(p[0], p[1], rx * k, ry * k, sd, 0.02, 10)), col, op); };
    i += el(ix, iy, ir * sq, ir * 1.08, 3, E.ink) + el(ix, iy + ir * 0.1, ir * 0.8 * sq, ir * 0.84, 5, E.iris) + el(ix, iy + ir * 0.42, ir * 0.58 * sq, ir * 0.42, 5, mix(E.iris, "#9a5a4a", 0.75)) + el(ix, iy - ir * 0.02, ir * 0.5 * sq, ir * 0.56, 7, E.ink);
    if (big) i += [-0.9, -0.45, 0, 0.45, 0.9].map((g) => stroke([Pf([ix + Math.sin(g) * ir * 0.58 * sq, iy + Math.cos(g) * ir * 0.56]), Pf([ix + Math.sin(g) * ir * 0.8 * sq, iy + Math.cos(g) * ir * 0.82])], 0.005 * k, mix(E.iris, "#c98a6a", 0.8), 0.8)).join("");
    i += fillP(path([...Up.map(Pf), ...[...Up].reverse().map(([x, y]) => Pf([x, y + h * 0.13]))]), mix(C.col.s, E.white, 0.1), 0.5);
    const lx = ix + ir * 0.36 * sq, ly = iy - ir * 0.42; i += el(lx, ly, ir * 0.3 * sq, ir * 0.33, 4, E.glint) + el(ix - ir * 0.36 * sq, iy + ir * 0.5, ir * 0.14 * sq, ir * 0.13, 2, E.glint, 0.9);
    if (X.wet > 0.05) i += stroke(Lo.slice(1, 5).map(([x, y]) => Pf([x, y - h * 0.055])), 0.024 * k * X.wet, E.tear, 0.95) + el(cx + side * w * 0.16, cy + base(0.16) + lo * 0.72, 0.012 * X.wet, 0.011 * X.wet, 3, E.glint);
    s += clipped(D0, i);
  }
  if (B < 0.97) s += brush(Lo.map(Pf), [0.012, 0.013, 0.01, 0.007, 0.006, 0.004].map((v) => v * k * (C.lower ?? 1)), mix(E.ink, C.col.s, 0.25));
  if (big && B < 0.6 && pr < 0.6) s += stroke(Lo.slice(1, 5).map(([x, y]) => Pf([x, y + 0.019 + 0.012 * X.bag])), 0.006 * k, C.col.s, 0.85);
  const v5 = Up[5][1] - cy, wing = pr > 0.5 ? [] : [c(0.53, v5 - 0.004), c(0.555 + 0.03 * B, v5 - 0.008 - 0.012 * B)], lk = C.lid ?? 1;
  s += brush([...Up, ...wing].map(Pf), (pr > 0.5 ? [0.011, 0.02, 0.025, 0.026, 0.022, 0.012] : [0.007, 0.015, 0.021, 0.025, 0.025, 0.02, 0.01, 0.003]).map((v) => v * k * lk));
  // lashes at the outer corner; on a shut eye they hang
  if (pr <= 0.6 && C.lash) for (const [u, dx, dy] of B > 0.5 ? [[0.22, 0.02, 0.022], [0.36, 0.034, 0.016], [0.47, 0.044, 0.002]] : [[0.3, 0.02, -0.022], [0.41, 0.032, -0.018], [0.49, 0.036, -0.006]]) { const j = u < 0.38 ? lerp(3, 4, (u - 0.16) / 0.22) : lerp(4, 5, (u - 0.38) / 0.12), i0 = Math.min(4, Math.floor(j)), p = [lerp(Up[i0][0], Up[i0 + 1][0], j - i0), lerp(Up[i0][1], Up[i0 + 1][1], j - i0)]; s += brush([p, [p[0] + side * dx * 0.6, p[1] + dy * 0.5], [p[0] + side * dx, p[1] + dy]].map(Pf), [0.013, 0.009, 0.002].map((v) => v * k * C.lash)); }
  if (q.frost > 0.02) for (const u of [-0.3, -0.1, 0.12, 0.3, 0.44]) { const i0 = Math.min(4, Math.max(0, U.findIndex((z) => z[0] > u) - 1)), r = (u - U[i0][0]) / (U[i0 + 1][0] - U[i0][0]), p = [lerp(Up[i0][0], Up[i0 + 1][0], r), lerp(Up[i0][1], Up[i0 + 1][1], r)], l = 0.034 * q.frost; s += stroke([p, [p[0] + side * u * 0.05, p[1] - l * (B > 0.5 ? -0.7 : 1)]].map(Pf), 0.013 * k * q.frost, M.iceLL); }
  if (X.open > 0.68 && B < 0.5 && pr < 0.6) s += stroke(U.slice(1, 5).map(([u, v]) => Pf(c(u, base(u) + v * up - 0.024))), 0.0085 * k, mix(C.col.s, E.ink, 0.15), 0.9);
  return s;
}
function brow(e, side, X, F, C, B) {
  const [cx, cy, w, , pr] = e, { Pf, k } = F, f = w / 0.205, z = C.bz ?? 1, p = (x, y, l) => Pf([cx + side * x * f, cy + y + (C.by ?? 0) - l * z - Math.max(0, X.open - 1) * 0.03 + Math.max(B, X.shut) * 0.014]), kn = X.kn;
  const L = [p(0.125, -0.092, X.bo), p(0.06, -0.116, X.bo * 0.6 + X.bi * 0.2 + X.ba), p(-0.025, -0.116, X.bi * 0.6 + X.bo * 0.2 + X.ba), p(-0.094 - kn, -0.1, X.bi)]; void pr;
  let s = brush(L, [0.004, 0.0165, 0.024, 0.017].map((v) => v * k * (C.browW ?? 1)), C.browC ?? M.hair); if (kn > 0.012 && k > 200 && pr < 0.3) s += stroke([[-0.115, -0.13], [-0.108, -0.105], [-0.112, -0.08]].map(([x, y]) => Pf([cx + side * x * f, cy + y + (C.by ?? 0) - X.bi * 0.4])), 0.008 * k * clamp(kn * 40), C.col.s); return s;
}
function nose(p0, F, C, frost) {
  const { Pf, k, a } = F; let p = p0, s = ""; const c = mix(C.col.s, E.ink, 0.62), tip = Pf([(p[2][0] + p[3][0]) / 2, p[3][1] - 0.012]);
  if (C.child) s += fillP(path(blob(tip[0], tip[1], 0.05 * k * (1 - 0.3 * sm(50, 90, a)), 0.034 * k, 6, 0.08, 9)), M.blush, 0.36 + 0.3 * frost);
  else s += fillP(path([p[0], [p[1][0] + 0.004, p[1][1]], p[2], p[3], [p[3][0] - 0.02, p[3][1] - 0.02], [p[1][0] - 0.03, p[1][1] - 0.01]].map(Pf)), C.col.s, 0.65);
  if (frost > 0.05) s += fillP(path(blob(tip[0], tip[1] - 0.018 * k, 0.03 * k * frost, 0.015 * k * frost, 9, 0.15)), M.iceLL, 0.85) ;
  const q = C.child && a < 24 ? p.slice(1).map(([x, y], i) => [x + [0.012, 0, 0][i] * (1 - a / 24), y]) : p; s += brush(q.map(Pf), (q.length === 3 ? [0.003, 0.012, 0.009] : [0.003, 0.008, 0.015, 0.009]).map((v) => v * k * (1 - 0.45 * sm(70, 88, a))), c);
  if (k > 220 && a < 60) { const n = p[3]; s += stroke([[n[0] - 0.028, n[1] - 0.028], [n[0] - 0.038, n[1] - 0.012], [n[0] - 0.026, n[1] + 0.002]].map(Pf), 0.008 * k, c, C.child ? 0.5 : 1) + stroke([[n[0] + 0.036, n[1] + 0.012], [n[0] + 0.004, n[1] + 0.02], [n[0] - 0.02, n[1] + 0.012]].map(Pf), 0.012 * k, C.col.s, 0.6); }
  return s;
}
function mouth(m, X, talk, F, C) {
  // talk makes three shapes: small (.15..), open, round; the corners keep the expression
  const { Pf, k, lw } = F, [cx, cy, wn, wf] = m, rd = clamp(X.mr + sm(0.55, 0.95, talk) * 0.5 * (1 - sm(0, 0.12, X.mo))), mo = X.mo * (1 - 0.35 * talk) + talk * (0.06 + 0.4 * X.mo), wide = X.mw * (1 - talk * 0.2 * (1 - Math.min(1, X.mo * 3))), N = 9, up = [], lo = [], bow = X.ms * 0.036 * (1 + 0.4 * sm(0.06, 0.2, mo)), smile = clamp(X.ms - 0.4), share = lerp(0.36 + 0.14 * rd, 0.08, smile), dark = mix(M.mouthIn, E.ink, 0.15), pw = lerp(lerp(0.62, 0.5, rd), 0.36, X.sq);
  for (let i = 0; i < N; i++) { const u = i / (N - 1) * 2 - 1, x = cx + (u < 0 ? u * wn : u * wf) * wide, ac = 1 - u * u, y = cy + X.my + bow * (ac * 2 - 1); up.push([x, y - Math.pow(Math.max(0, ac), pw) * mo * share - (mo > 0.01 && smile < 0.1 ? 0.005 * Math.exp(-((Math.abs(u) - 0.28) ** 2) * 30) : 0)]); lo.push([x, y + Math.pow(Math.max(0, ac), lerp(pw, 0.42, smile * 0.6)) * mo * (1 - share)]); }
  let s = "";
  if (mo > 0.008) {
    const L = [...up, ...lo.slice(1, -1).reverse()].map(Pf); if (rd < 0.6) { L[0][2] = 1; L[N - 1][2] = 1; } const d = path(L); let i = "";
    if (mo > 0.035) { const c = Pf([cx + (wf - wn) * 0.3 * wide, cy + X.my - bow * 0.2 + mo * (1 - share) * 1.02]), tw = (wn + wf) * 0.37 * wide * k; i += fillP(path(blob(c[0], c[1], tw, mo * 0.36 * k, 4, 0.05)), M.tongue) + (mo > 0.12 && k > 180 ? stroke([[c[0], c[1] - mo * 0.24 * k], [c[0] + 0.002 * k, c[1] - mo * 0.02 * k]], 0.01 * k, dark, 0.5) : ""); }
    if (mo > 0.055) { const th = Math.min(0.036, mo * 0.24) * (0.55 + 0.45 * X.teeth), q = up.slice(1, N - 1), low = q.map(([x, y], j) => [x, y + th * Math.sin(Math.PI * clamp((j + 0.9) / (q.length + 0.8))) ** 0.45]); i += fillP(path([...up.map(Pf), ...low.reverse().map(Pf)]), E.white);
      if (C.gap && X.teeth > 0.3) { const u = 0.02, x0 = cx + (wf - wn) * 0.5 * wide, y0 = up[4][1], g = 0.021; i += fillP(path([[x0 - g + u, y0 - 0.02, 1], [x0 + g + u, y0 - 0.02, 1], [x0 + g * 0.85 + u, y0 + th * 1.5, 1], [x0 - g * 0.85 + u, y0 + th * 1.5, 1]].map((p) => { const z = Pf(p); return [...z, 1]; }), true), dark); if (k > 160) for (const v of [-0.62, 0.62]) { const x = cx + (v < 0 ? v * wn : v * wf) * wide * 0.82; i += stroke([[x, y0 - 0.01], [x, y0 + th * 1.15]].map(Pf), 0.006 * k, mix(E.white, dark, 0.55)); } } }
    s = fillP(d, dark) + clipped(d, i) + lineP(d, lw * 0.62);
    if (k > 150) s += stroke([[-0.42, 0.024], [0, 0.034], [0.42, 0.024]].map(([u, v]) => Pf([cx + u * (u < 0 ? wn : wf) * wide, lo[4][1] + v])), 0.012 * k, C.col.s, 0.75);
  } else {
    const th = 0.0205 * k * (1 - 0.15 * X.press); s = brush(up.map(Pf), [0.25, 0.62, 0.85, 1, 0.9, 1, 0.85, 0.62, 0.25].map((v) => v * th), mix(M.lip, E.ink, 0.62)) + stroke([[-0.36, 0.044], [0, 0.052], [0.36, 0.044]].map(([u, v]) => Pf([cx + u * (u < 0 ? wn : wf) * wide, cy + X.my + Math.max(0, bow) + v])), 0.012 * k, C.col.s, 0.8);
    if (X.press > 0.3) s += [-1, 1].map((g) => stroke([[cx + g * (g < 0 ? wn : wf) * (wide + 0.12), cy + X.my - bow - 0.012], [cx + g * (g < 0 ? wn : wf) * (wide + 0.2), cy + X.my - bow + 0.012]].map(Pf), 0.009 * k, C.col.s)).join("");
  }
  if (X.ms > 0.6) s += [[-1, wn], [1, wf]].map(([g, w]) => (w < 0.03 ? "" : stroke([[cx + g * (w * wide + 0.006), cy + X.my - bow - 0.024], [cx + g * (w * wide + 0.018), cy + X.my - bow], [cx + g * (w * wide + 0.008), cy + X.my - bow + 0.022]].map(Pf), 0.011 * k, mix(C.col.s, E.ink, 0.35)))).join("");
  return s;
}
// tears: wet tracks over both cheeks, a drop that runs down each, seeded and uneven
function tears(g, F, o) {
  const { Pf, k, a } = F, u = clamp(o.tears), t = o.t ?? 0; let s = "";
  for (const [n, sd, ph] of [["eyeN", 1, 0], ["eyeF", -1, 0.43]]) {
    if (n === "eyeF" && a > 62) continue; const [cx, cy, w, h] = g(n), W = [[-0.1 * w, h * 0.4], [-0.2 * w, h * 0.9], [-0.3 * w, h * 1.55], [-0.3 * w, h * 2.2], [-0.16 * w, h * 2.75]].map(([x, y]) => [cx + x * sd, cy + y]), S5 = sample(W, 4), at = (v) => { const j = clamp(v) * (S5.length - 1), i = Math.min(S5.length - 2, Math.floor(j)); return [lerp(S5[i][0], S5[i + 1][0], j - i), lerp(S5[i][1], S5[i + 1][1], j - i)]; }, L = clamp(u * 1.35 - ph * 0.3);
    if (L < 0.03) continue; const N = 7, T = Array.from({ length: N }, (_, i) => Pf(at(L * i / (N - 1)))); s += brush(T, T.map((_, i) => (0.016 + 0.01 * Math.sin(i * 1.9 + ph * 9)) * k), E.tear, 0.8) + stroke(T.slice(1, 5).map(([x, y]) => [x - 0.003 * k, y]), 0.006 * k, E.glint);
    const c = ((t * 0.62 + ph) % 1), q = sm(0.12, 0.92, c) * L, r = 0.024 * sm(0, 0.15, c) * (1 - sm(0.9, 1, c)), p = at(q); if (r > 0.003) { const d = path([[0, -1.7], [0.55, -0.55], [0.95, 0.25], [0.55, 1], [0, 1.12], [-0.55, 1], [-0.95, 0.25], [-0.55, -0.55]].map(([x, y], i) => [...Pf([p[0] + x * r, p[1] + y * r]), ...(i ? [] : [1])])); s += fillP(d, E.tear) + fillP(path(blob(...Pf([p[0] - r * 0.3, p[1] + r * 0.15]), r * 0.3 * k, r * 0.42 * k, 3)), E.glint) + lineP(d, Math.max(1.2, F.lw * 0.3), mix(E.ink, E.tear, 0.35)); }
  }
  return s;
}
// snow that lies on a head: clumps at typed places, they grow one after the other
function snowClumps(F, L, amount, pt) {
  let s = ""; L.forEach(([phi, v, r, h], i) => { const g = sm(i / L.length * 0.75, i / L.length * 0.75 + 0.3, amount); if (g < 0.03) return; const c = pt(phi, v); if (c.d < -0.1 && Math.abs(c.d) > 0.12) return; const N = 11, R = r * g * F.k, e = clamp(0.45 + c.d * 1.4, 0.35, 1), P = Array.from({ length: N }, (_, j) => { const a = j / N * TAU, q = 1 + (hash(i * 5.3 + j * 2.9) - 0.5) * 0.36; return [c[0] + Math.cos(a) * R * q * e, c[1] - R * h * 0.35 + Math.sin(a) * R * h * q]; }), d = path(P), low = path(P.map(([x, y]) => [x, y + R * 0.0]).map(([x, y]) => [x, lerp(y, c[1] + R * h * 0.75, 0.55)])); s += fillP(d, M.snowL) + clipped(d, fillP(low, M.snow, 0.85)) + (R > 9 ? lineP(d, Math.max(1.6, F.lw * 0.5), mix(E.ink, M.snowD, 0.35)) : ""); });
  return s;
}

// ================================================================== MIO
const lockSet = () => {   // typed: fringe with small gaps, a lock before each ear, hair tucked behind it, an uneven hem
  const L = []; for (const [phi, w, hem, cut, tip] of [[-47, 9.5, -0.115, 0.02, 0.7], [-32, 10, -0.16, -0.014, 0.8], [-17, 9.5, -0.143, 0.018, 0.66], [-2, 10, -0.167, -0.01, 0.82], [13, 9.5, -0.141, 0.014, 0.66], [28, 10, -0.163, -0.016, 0.8], [44, 10, -0.111, -0.026, 0.66]]) L.push({ g: "fringe", phi, w, hem, cut, tip, tp: 0.86, n: 7, flare: 0 });
  for (const [phi, w, hem, tip, flare] of [[-66, 7.5, 0.4, 0.5, 0.05], [-77, 10, 0.44, 0.55, 0.12], [65, 7.5, 0.41, 0.5, 0.05], [76, 10, 0.435, 0.55, 0.12]]) L.push({ g: "side", phi, w, hem, tip, flare, curl: phi < 0 ? 5 : -5, tp: 0.78, n: 9 });
  for (const [phi, w, hem, tip, flare, curl] of [[-94, 15, 0.465, 0.6, 0.19, 6], [-114, 16, 0.45, 0.72, 0.15, 3], [-136, 16, 0.462, 0.66, 0.1, -2], [-157, 16, 0.445, 0.74, 0.06, 2], [-178, 16, 0.458, 0.68, 0.04, 0], [159, 16, 0.44, 0.74, 0.06, -3], [138, 16, 0.462, 0.66, 0.1, 2], [116, 16, 0.448, 0.72, 0.15, -3], [95, 15, 0.468, 0.6, 0.19, -6]]) L.push({ g: "back", phi, w, hem, tip, flare, curl, tp: 0.86, n: 9 });
  return L;
};
const MIO_LOCKS = lockSet(), TUFT = [[-0.05, 0.02, 0.11, 0.1, 0.018], [0.02, 0.0, 0.085, 0.14, 0.027], [-0.02, 0.01, 0.055, -0.06, 0.018]];   // root x, z; how high, how far over, width
const MIO_SNOW = [[-38, 0.36, 0.1, 0.5], [30, 0.44, 0.055, 0.7], [-8, 0.24, 0.1, 0.42], [70, 0.5, 0.06, 0.7], [-88, 0.52, 0.065, 0.7], [150, 0.36, 0.1, 0.5], [-150, 0.4, 0.09, 0.55], [105, 0.32, 0.09, 0.5], [-20, 0.6, 0.032, 0.8], [180, 0.55, 0.06, 0.6], [48, 0.68, 0.03, 0.9], [-64, 0.72, 0.034, 0.9], [120, 0.66, 0.045, 0.8], [-120, 0.7, 0.04, 0.8]];
const hairCol = () => ({ f: M.hair, d: M.hairS, l: M.sheen });
export function mioHead(o = {}) {
  const F = frameOf(o), { k, a } = F, X = expression(MIO_EXPR, o.expr, "mio"), t = o.t ?? 0, seed = o.seed ?? 3, col = { f: M.skin, s: M.skinS, l: M.skinL }, wind = o.wind ?? 0;
  const C = { id: "mio", X, face: MIO_FACE, feat: FEAT, col, child: true, lash: 0.7, by: 0.0, bz: 0.85, browW: 1.12, brow: (F2, sk) => fillP(path([[-0.45, -0.5], [0.45, -0.5], [0.45, -0.03], [0.2, 0.0], [0.05, -0.012], [-0.15, 0.004], [-0.45, 0.0]].map((p) => F2.P([p[0] + 0.12 * Math.sin(F2.a * D), p[1]], 0.35))), col.s, 0.62) + (void sk, "") };
  const A = faceArt(F, o, C), g = lagOf(F, o), sway = [g.sway[0] + wind * (0.09 + 0.03 * Math.sin(t * 5.1 + seed)), g.sway[1]], bits = MIO_LOCKS.map((L) => lockArt(F, HR, L, [sway[0] * (L.g === "fringe" ? 0.45 : 1) + 0.004 * Math.sin(t * 1.7 + L.phi), sway[1]], g.twist * (L.g === "fringe" ? 0.35 : 1))), hc = hairCol(), y0 = F.yaw * D;
  const facing = (l) => Math.cos(l.L.phi * D + y0), back = bits.filter((l) => l.L.g === "back" && facing(l) < 0.12 || l.L.g !== "back" && facing(l) < -0.25), near = bits.filter((l) => l.L.g === "back" && facing(l) >= 0.12), fr = bits.filter((l) => l.L.g !== "back" && facing(l) >= -0.25);
  // the solid mass under the locks: the back half as one shape, the cap over the forehead
  const ring = []; for (let p = -180; p < 180; p += 15) for (const v of [0, 0.25, 0.5, 0.75]) { const q = F.P3(hairPt(HR, p, v, 0.36, 0.1), 0, [sway[0] * k * v * v, 0]); ring.push([p, v, q]); }
  const mass = thin(hull(ring.filter(([, , q]) => q.d < 0.06 || a > 120).map(([, , q]) => [q[0], q[1]])), 0.04 * k), massD = path(mass), capP = thin(hull(ring.filter(([, v]) => v < 0.45).map(([, , q]) => [q[0], q[1]])), 0.035 * k), capD = path(capP);
  const all = bits.flatMap((l) => l.C.map((p) => [p[0], p[1]])).concat(mass);
  const tuft = TUFT.map(([x, z, h, ov, w], i) => { const r = F.P3([x, -0.47, z - 0.05]), wob = 0.015 * Math.sin(t * 2.3 + i * 2), q = (u, dx, dy) => { const p = F.scr(0, 0), m = F.scr(dx + sway[0] * 0.9 * u * u + wob * u, dy); return [r[0] + m[0] - p[0], r[1] + m[1] - p[1]]; }, sx = Math.cos(F.yaw * D) * 0.75 + 0.25; return [[r[0], r[1] + 0.02 * k], q(0.4, ov * 0.18 * sx, -h * 0.55), q(0.75, ov * 0.55 * sx, -h * 0.95), q(1, ov * sx, -h * 0.98)].map((p) => p.slice(0, 2)).concat([w]); });
  const tuftA = tuft.map((p) => brush(p.slice(0, 4), [1, 0.85, 0.5, 0].map((v) => (v * p[4] + 0.022 * Math.min(1, v * 2)) * k), hc.d)).join("") + tuft.map((p) => brush(p.slice(0, 4), [1, 0.85, 0.5, 0].map((v) => v * p[4] * k), hc.f)).join("");
  const showFace = a < 150, snow = o.snow ? snowClumps(F, MIO_SNOW, clamp(o.snow), (phi, v) => { const q = F.P3(hairPt(HR, phi, v, 0.36, 0.1, 0.01)); return q; }) : "";
  const back1 = inkP(massD, F.lw * 1.3, hc.d) + fillP(massD, hc.f) + (a < 120 ? locksSvg(F, back, hc, { seed }) : "");
  const front = (showFace ? (a < 40 ? A.ears.f : "") + A.skin + A.fe : (a < 168 ? A.skin : "")) + locksSvg(F, near, hc, { seed, sheen: 1 }) + (a < 122 ? A.ears.n : "") + inkP(capD, F.lw * 0.6, hc.d) + fillP(capD, hc.f) + tuftA + locksSvg(F, fr, hc, { seed: seed + 2, sheen: 1 }) + rimOf(F, all, o.rim, 0.36) + snow;
  return { back: back1, front, at: A.at };
}

// ================================================================== TARO
const SK = { rx: 0.418, ry: 0.462, rz: 0.47, cy: -0.02, cz: -0.055 };
const HAIRLINE = [[0, -0.27], [16, -0.262], [34, -0.262], [50, -0.225], [60, -0.12], [68, 0.0], [76, 0.06], [84, 0.02], [92, -0.02], [104, 0.02], [118, 0.14], [138, 0.235], [160, 0.26], [180, 0.25]];
const hlAt = (H, f) => { const x = Math.abs(((f + 540) % 360) - 180); let i = 0; while (i < H.length - 2 && x > H[i + 1][0]) i++; return lerp(H[i][1], H[i + 1][1], sm(0, 1, (x - H[i][0]) / (H[i + 1][0] - H[i][0]))); };
const onSkull = (R, phi, y, out = 0) => { const u = clamp((y - R.cy) / R.ry, -1, 1), r = (y < R.cy ? Math.sqrt(1 - u * u) : 1 - 0.12 * u * u) + out, f = phi * D; return [Math.sin(f) * R.rx * r, y, R.cz + Math.cos(f) * R.rz * r]; };
// fewer points on a round outline, evenly: none is dropped only because its neighbour is near
const thin = (H, d) => { const o = []; for (const p of H) if (!o.length || Math.hypot(p[0] - o[o.length - 1][0], p[1] - o[o.length - 1][1]) > d) o.push(p); if (o.length > 3 && Math.hypot(o[0][0] - o[o.length - 1][0], o[0][1] - o[o.length - 1][1]) < d * 0.6) o.pop(); return o; };
function skullD(F, R, low = 0.24) { const P = []; for (let p = -180; p < 180; p += 12) for (const [y, v, dz] of [[-0.482, 1, 0], [-0.46, 1, 0], [-0.41, 1, 0], [-0.33, 1, 0], [-0.22, 1, 0], [-0.1, 1, 0], [0.02, 0.985, 0], [0.12, 0.93, 0], [low - 0.03, 0.8, 0.02], [low + 0.05, 0.6, 0.04], [low + 0.09, 0.4, 0.06]]) { const q = onSkull(R, p, Math.min(y, 0.3)); P.push(F.P3([q[0] * v, y, (q[2] - R.cz) * v + R.cz + dz]).slice(0, 2)); } return path(thin(hull(P), 0.05 * F.k)); }
// the visible part of the scalp above the hair line, as one shape
function scalpD(F, R, H, up = -0.6) { const y0 = F.yaw, A = []; for (let i = 0; i <= 26; i++) { const f = -y0 - 96 + 192 * i / 26, q = F.P3(onSkull(R, f, hlAt(H, f), 0.004)); A.push([q[0], q[1]]); } const l = A[0], r = A[A.length - 1], c = [F.scr(-0.62, up), F.scr(0.62, up)], L = F.scr(-0.62, 0.1), Q = F.scr(0.62, 0.1); void l; void r; return "M" + [...A, Q, c[1], c[0], L].map((p) => `${R1(p[0])} ${R1(p[1])}`).join("L") + "Z"; }
export function taroHead(o = {}) {
  const F = frameOf(o), { k, a } = F, X = expression(TARO_EXPR, o.expr, "taro"), t = o.t ?? 0, seed = o.seed ?? 5, col = { f: M.skin, s: M.skinS, l: M.skinL }, frost = clamp(o.frost ?? 0);
  const C = { id: "taro", X, face: TARO_FACE, feat: TARO_FEAT, col, child: true, lash: 0.3, lid: 0.92, bz: 1, by: -0.004, browW: 1.15, gap: true, redEar: true, bl: 0.62 };
  const A = faceArt(F, { ...o, frost }, C), sd = skullD(F, SK), sc = scalpD(F, SK, HAIRLINE), g = lagOf(F, o);
  // the skull: skin, the shaved cap with its stubble, light from above
  const dots = []; if (k > 110) for (let i = 0; i < 130; i++) { const f = -180 + 360 * hash(i * 1.7), y = lerp(-0.47, 0.22, hash(i * 2.9 + 4)); if (y > hlAt(HAIRLINE, f) - 0.02) continue; const q = F.P3(onSkull(SK, f, y)); if (q.d > 0.06) dots.push(`M${R1(q[0])} ${R1(q[1])}l${R1((hash(i) - 0.5) * 0.008 * k)} ${R1(0.012 * k)}`); }
  const lit = (() => { const P = [[-60, -0.36], [-35, -0.42], [0, -0.455], [40, -0.43], [70, -0.36], [40, -0.39], [0, -0.415], [-30, -0.385]].map(([f, y]) => F.P3(onSkull(SK, f - F.yaw * 0.98, y)).slice(0, 2)); return fillP(path(P), mix(M.shave, M.skinL, 0.55), 0.55); })();
  const skIn = fillP(sd, col.f) + fillP(sc, M.shave) + lit + `<path d="${dots.join("")}" stroke="${mix(M.shave, M.hair, 0.6)}" stroke-width="${R1(Math.max(1.1, 0.008 * k))}" stroke-linecap="round" fill="none"/>` + (() => { const P = [[-0.62, 0.3], [-0.62, -0.4], [-0.3, -0.36], [-0.34, -0.15], [-0.27, 0.05], [-0.3, 0.3]].map(([x, y]) => F.P([x + (a > 90 ? 0.1 : 0), y])); return fillP(path(P), mix(M.shave, M.hairS, 0.4), 0.32); })() + (o.rim ? rimOf(F, hullPts(F, SK), o.rim, 0.2, 1.4) : "");
  // the tuft in front: five short locks from the crown down to a point over the forehead
  const T = [[-15, 9, -0.255, 0.12, 0.05], [16, 9, -0.262, 0.12, 0.05], [-8, 8.5, -0.2, 0.08, 0.075], [9, 8.5, -0.215, 0.1, 0.07], [0.5, 8.5, -0.165, 0.06, 0.09]], R2 = { ...SK, ry: 0.485, rx: 0.43, rz: 0.49 }, sway = [g.sway[0] * 0.5, g.sway[1] * 0.5];
  const locks = T.map(([phi, w, hem, tip, lift]) => { const N = 7, L = [], Q = [], Cc = []; let dep = 0; for (let i = 0; i <= N; i++) { const u = i / N, y = u, f = (g2) => { const p = hairPt(R2, phi * 1.0 + g2, lerp(0.52, 1, y), hem, 0, 0.01 + lift * Math.sin(Math.PI * Math.min(1, u * 1.05)) ** 0.8), e = u * u; return F.P3(p, g.twist * 0.3 * e, [sway[0] * e * k, sway[1] * e * k]); }, ww = w * 1.5 * (u < 0.35 ? 0.55 + 1.3 * u : 1) * (1 - (1 - tip) * sm(0.35, 1, u)); const l = f(-ww), r = f(ww), c = f(0); L.push(l.slice(0, 2)); Q.push(r.slice(0, 2)); Cc.push(c); dep += c.d / (N + 1); } const O = [...L, ...Q.reverse()]; O[N] = [...O[N], 1]; O[N + 1] = [...O[N + 1], 1]; return { d: path(O), depth: dep, C: Cc, L: { phi } }; });
  const spikes = [[-0.055, 0.05, -0.04], [0.005, 0.075, 0.03], [0.06, 0.05, 0.05]].map(([x, h, ov], i) => { const r = F.P3([x, -0.44, 0.2]), z = F.scr(0, 0), q = (dx, dy) => { const m = F.scr(dx, dy); return [r[0] + m[0] - z[0], r[1] + m[1] - z[1]]; }, c = Math.cos(F.yaw * D); return [q(0, 0.05), q(ov * 0.3 * c, -h * 0.5), q(ov * c + sway[0] + 0.006 * Math.sin(t * 2 + i), -h)]; }), vis = F.P3([0, -0.42, 0.2]).d > -0.42;
  const hc = hairCol(), sp = spikes.map((p) => brush(p, [0.07, 0.045, 0.004].map((v) => (v + 0.022) * k), hc.d)).join("") + spikes.map((p) => brush(p, [0.07, 0.045, 0.004].map((v) => v * k), hc.f)).join(""), tuft = sp + locksSvg(F, locks, hc, { seed }), behind = a > 95;
  const snow = o.snow ? snowClumps(F, [[-30, 0.3, 0.07, 0.5], [40, 0.45, 0.05, 0.6], [120, 0.35, 0.08, 0.5], [-110, 0.4, 0.07, 0.5], [170, 0.3, 0.08, 0.5]], o.snow, (f, v) => F.P3(onSkull(SK, f, lerp(-0.47, 0, v)))) : "";
  const crown = fillP(sd, E.ink) + inkP(sd, F.lw) , face = A.skin, cl = clipped(sd, skIn);
  // behind: the tuft shows only over the edge of the skull
  const over = a < 150 ? clippedOut(F, A.d, face) : "";
  const front = (behind && vis ? tuft : "") + (a < 132 ? A.ears.f : "") + crown + over + cl + (a < 168 ? A.fe : "") + (a >= 132 ? A.ears.f : "") + A.ears.n + (behind ? "" : tuft) + snow;
  return { back: "", front, at: A.at };
}
const hullPts = (F, R) => { const P = []; for (let p = -180; p < 180; p += 15) for (const y of [-0.48, -0.4, -0.25, -0.1, 0.05, 0.2]) P.push(F.P3(onSkull(R, p, y)).slice(0, 2)); return P; };
const clippedOut = (F, d, svg) => svg;

// ================================================================== THE MAN
const MAN_LINE = [[0, -0.23], [20, -0.225], [40, -0.2], [54, -0.1], [64, 0.08], [74, 0.12], [82, 0.0], [92, -0.03], [106, 0.06], [125, 0.2], [150, 0.29], [180, 0.3]];
const MAN_LOCKS = [[-40, 12, -0.15, 0.2], [-24, 12, -0.2, 0.15], [-8, 12, -0.17, 0.2], [9, 12, -0.215, 0.15], [25, 12, -0.18, 0.2], [42, 12, -0.14, 0.2], [58, 9, 0.02, 0.2], [-58, 9, 0.03, 0.2], [69, 7, 0.13, 0.25], [-69, 7, 0.12, 0.25], [90, 14, 0.0, 0.4], [-90, 14, 0.0, 0.4], [110, 13, 0.16, 0.3], [-110, 13, 0.17, 0.3], [130, 13, 0.27, 0.25], [-130, 13, 0.26, 0.25], [150, 13, 0.33, 0.2], [-150, 13, 0.34, 0.2], [170, 12, 0.35, 0.2], [-170, 12, 0.33, 0.2]];
const HAT = { R: 0.93, y: -0.17, top: -0.6, tilt: -9, cz: -0.02 };
export function manHead(o = {}) {
  const F = frameOf(o), { k, a } = F, X = expression(MAN_EXPR, o.expr, "man"), t = o.t ?? 0, seed = o.seed ?? 8, col = { f: M.mskin, s: M.mskinS, l: M.mskinL }, hat = o.hat !== false, hc = { f: mix(M.hair, M.beard, 0.25), d: M.hairS, l: mix(M.sheen, M.beard, 0.4) };
  const C = { id: "man", X, face: MAN_FACE, feat: MAN_FEAT, col, lash: 0, lid: 0.85, iris: 0.82, by: 0.012, bz: 0.95, browW: 1.3, browC: hc.f, bl: 0.24, lower: 0.8,
    brow: (F2) => (hat ? fillP(path([[-0.5, -0.6], [0.5, -0.6], [0.5, -0.1], [0.2, -0.06], [-0.1, -0.075], [-0.5, -0.04]].map((p) => F2.P([p[0] + 0.12 * Math.sin(F2.a * D), p[1]], 0.35))), col.s, 0.75) : ""),
    marks: (F2, sk, Y, gg) => { let s = ""; const P = F2.P, e = gg("eyeN"), e2 = gg("eyeF"), m = gg("mouth"), beard = [15, 14, 13, 12, 11, 10, 9].map((i) => sk[i]);
      s += fillP(path([...beard.map(([x, y]) => P([x * 1.02, y + 0.02], 0.12)), P([m[0] + m[3] * 1.25, m[1] - 0.035], 0.3), P([m[0] + 0.02, m[1] - 0.075], 0.34), P([m[0] - m[2] * 1.3, m[1] - 0.04], 0.3), P([lerp(m[0], sk[14][0], 0.6), m[1] - 0.03], 0.2), P([sk[15][0] + 0.04, sk[15][1] - 0.05], 0.1)]), M.beard, 0.24);
      if (k > 100) { let d = ""; const n = k > 260 ? 110 : 46; for (let i = 0; i < n; i++) { const u = hash(i * 1.31 + 2), v = hash(i * 2.17 + 5), lo = sk[Math.round(lerp(9, 15, u))], x = lerp(lo[0], m[0], v * 0.75), y = lerp(lo[1], m[1] - 0.02, v * 0.8), q = Math.abs(x - m[0]) < m[2] * 0.95 && Math.abs(y - m[1]) < 0.04; if (q) continue; const z = P([x, y], 0.2); d += `M${R1(z[0])} ${R1(z[1])}l${R1((hash(i + 9) - 0.5) * 0.014 * k)} ${R1(0.015 * k)}`; } s += `<path d="${d}" stroke="${M.beard}" stroke-width="${R1(Math.max(1.1, 0.0065 * k))}" stroke-linecap="round" opacity=".8" fill="none"/>`; }
      if (Y.bag > 0.1 && F2.a < 100) for (const [q, sd] of [[e, -1], [e2, 1]]) { if (sd > 0 && F2.a > 60) continue; const [cx, cy, w, h] = q; s += fillP(path([[-0.46, 0.45], [-0.1, 0.72], [0.4, 0.5], [0.3, 0.95], [-0.1, 1.2], [-0.4, 0.95]].map(([u, v]) => F2.Pf([cx + sd * u * w, cy + v * h]))), col.s, 0.55 * Y.bag) + (k > 160 ? stroke([[-0.4, 0.98], [-0.05, 1.22], [0.3, 1.02]].map(([u, v]) => F2.Pf([cx + sd * u * w, cy + v * h])), 0.008 * k, mix(col.s, E.ink, 0.25), Y.bag) : ""); }
      // hollow cheeks, the fold from nose to mouth
      if (F2.a < 110) { s += fillP(path([[sk[15][0] + 0.03, 0.2], [lerp(sk[15][0], m[0], 0.42), 0.235], [lerp(sk[14][0], m[0], 0.5), 0.33], [sk[14][0] + 0.03, 0.36]].map((p) => P(p, 0.18))), col.s, 0.6); const nn = gg("nose"); if (k > 130) for (const [sd, w, x0] of [[-1, m[2], nn[3][0] - 0.03], [1, m[3], nn[3][0] + 0.075]]) if (sd < 0 || F2.a < 45) s += stroke([[x0 + sd * 0.012, nn[3][1] - 0.02], [m[0] + sd * (w + 0.018), m[1] - 0.055], [m[0] + sd * (w + 0.028), m[1] + 0.0]].map(F2.Pf), 0.0095 * k, mix(col.s, E.ink, 0.3), 0.85); }
      return s; } };
  const A = faceArt(F, o, C), sd = skullD(F, SK, 0.28), sc = scalpD(F, SK, MAN_LINE), g = lagOf(F, o), R = { ...SK, rx: 0.425, ry: 0.475, rz: 0.48 };
  const y0 = F.yaw * D, L = MAN_LOCKS.map(([phi, w, hem, tip]) => lockArt(F, R, { phi, w: w * 1.15, hem, tip, tp: 0.6, n: 7, flare: 0.02, lift: 0.02 + 0.03 * hash(phi), curl: 9 * (hash(phi + 3) - 0.5) * 2, cut: 0 }, [g.sway[0] * 0.5, g.sway[1] * 0.4], g.twist * 0.3)), vis = L.filter((l) => Math.cos(l.L.phi * D + y0) > -0.2);
  const skull = fillP(sd, E.ink) + inkP(sd, F.lw) + clipped(sd, fillP(sd, col.f) + fillP(sc, hc.f)), base = (a < 40 ? A.ears.f : "") + skull + (a < 160 ? A.skin + A.fe : ""), sideL = vis.filter((l) => Math.abs(l.L.phi) >= 80), frontL = vis.filter((l) => Math.abs(l.L.phi) < 80);
  const cap2 = clipped(sd, fillP(sc, hc.f)), H = hat ? hatArt(F, o, g) : { back: "", front: "" };
  const front = base + (a > 30 ? cap2 : "") + locksSvg(F, sideL, hc, { seed }) + (a < 135 ? A.ears.n : A.ears.n + A.ears.f) + locksSvg(F, frontL, hc, { seed: seed + 1 }) + (hat ? "" : rimOf(F, hullPts(F, R), o.rim, 0.2)) + H.front;
  void t; return { back: H.back, front, at: { ...A.at, ...H.at } };
}
// the straw hat: a real shallow cone on the head; seen from below its dark inside lies behind the face, in a bow its top covers it
function hatArt(F, o, g) {
  const { k } = F, tl = HAT.tilt * D, ct = Math.cos(tl), st = Math.sin(tl), H3 = (r, phi, y, wob = 0) => { const f = phi * D, x = Math.sin(f) * r, z = HAT.cz + Math.cos(f) * r, yy = y + wob, y1 = (yy - HAT.y) * ct + z * st + HAT.y, z1 = z * ct - (yy - HAT.y) * st; return F.P3([x, y1, z1], g.twist * 0.2, [g.sway[0] * 0.2 * k, 0]); };
  const prof = (r) => lerp(HAT.top, HAT.y, Math.pow(r / HAT.R, 1.25)), ring = (r, n = 40, w = 0) => Array.from({ length: n }, (_, i) => H3(r * (1 + w * (hash(i * 3.3) - 0.5)), -180 + 360 * i / n, prof(r) + w * 0.4 * (hash(i * 1.9) - 0.5))), rim = ring(HAT.R, 40, 0.012), P2 = (p) => [p[0], p[1]];
  const shell = hull([...rim, ...ring(HAT.R * 0.72, 24), ...ring(HAT.R * 0.42, 20), ...ring(HAT.R * 0.16, 12), ...ring(0.02, 6)].map(P2)), sh = path(thin(shell, 0.035 * k));
  // facing: is the outer side of the brim's front turned to us (1) or do we look under it
  const c0 = H3(0, 0, HAT.y), ap = H3(0, 0, HAT.y - 1), n = [ap[0] - c0[0], ap[1] - c0[1], ap.d - c0.d], under = n[2] < 0, rimD = "M" + rim.map((p) => `${R1(p[0])} ${R1(p[1])}`).join("L") + "Z", far = [...rim].map((p, i) => ({ p, i })), lw = F.lw;
  // the edge that lies nearest to us
  const near = far.filter(({ p }) => p.d >= c0.d - 0.02), i0 = near.findIndex((q, i) => { const pr = near[(i + near.length - 1) % near.length]; return (q.i - pr.i + 40) % 40 !== 1; }), edge = [...near.slice(Math.max(0, i0)), ...near.slice(0, Math.max(0, i0))].map(({ p }) => P2(p));
  const rays = (a, b, m, seedR, dk) => { let d = ""; for (let i = 0; i < m; i++) { const f = -180 + 360 * (i + 0.6 * hash(i * 2.3 + seedR)) / m, p = H3(HAT.R * a, f, prof(HAT.R * a)), q = H3(HAT.R * b, f + 2, prof(HAT.R * b)), out = !under ? 1 : 1; if (dk && 0) continue; void out; d += `M${R1(p[0])} ${R1(p[1])}L${R1(q[0])} ${R1(q[1])}`; } return d; };
  const loop = (r) => { const L = ring(HAT.R * r, 30); return "M" + L.map((p) => `${R1(p[0])} ${R1(p[1])}`).join("L") + "Z"; }, fine = k > 120;
  // the outside
  const frontArc = under ? (() => { const L = [...edge]; return L; })() : null;
  const upTop = (() => { // the shell without the part where we look inside
    if (!under) return sh; const S = shell, e = edge, a0 = e[0][0] < e[e.length - 1][0] ? e : [...e].reverse(), l = a0[0], r = a0[a0.length - 1], idx = (p) => S.reduce((b, q, i) => (Math.hypot(q[0] - p[0], q[1] - p[1]) < Math.hypot(S[b][0] - p[0], S[b][1] - p[1]) ? i : b), 0), il = idx(l), ir = idx(r), walk = (s) => { const o2 = []; for (let i = il; ; i = (i + s + S.length) % S.length) { o2.push(S[i]); if (i === ir || o2.length > S.length) break; } return o2; }, A1 = walk(1), B1 = walk(-1), my = (L) => L.reduce((q, p) => q + p[1], 0) / L.length, up = [n[0], n[1]], sc = (L) => L.reduce((q, p) => q + (p[0] - c0[0]) * up[0] + (p[1] - c0[1]) * up[1], 0) / L.length, U = sc(A1) > sc(B1) ? A1 : B1; void my; return path([...U.filter((p, i) => i === 0 || i === U.length - 1 || Math.hypot(p[0] - U[i - 1][0], p[1] - U[i - 1][1]) > 0.02 * k).map((p, i, z) => (i === 0 || i === z.length - 1 ? [...p, 1] : p)), ...[...a0].reverse().slice(1, -1)]); })(); void frontArc;
  const shadeSide = (() => { const c = P2(H3(0.05, 0, HAT.top)), q = shell.filter((p) => (p[0] - c[0]) < -0.05 * k); return q.length > 3 ? fillP(path([...q, c]), M.hatD, 0.35) : ""; })();
  let out = fillP(upTop, M.hat) + clipped(upTop, shadeSide + (fine ? `<path d="${rays(0.12, 0.99, 84, 1)}" stroke="${M.hatD}" stroke-width="${R1(Math.max(1.2, 0.007 * k))}" opacity=".75" fill="none"/><path d="${rays(0.3, 0.92, 40, 7)}" stroke="${M.hatL}" stroke-width="${R1(Math.max(1.2, 0.009 * k))}" opacity=".8" fill="none"/>` : "") + [0.4, 0.62, 0.82, 0.965].map((r) => lineP(loop(r), Math.max(1.6, 0.011 * k), mix(M.hatD, E.ink, 0.25))).join("") + (o.rim ? stroke(shell.filter((p) => (p[0] - c0[0]) * (o.rim.side ?? 1) > 0.25 * k).sort((p, q) => p[1] - q[1]), Math.max(5, 0.025 * k), o.rim.col ?? E.rim, o.rim.a ?? 0.95) : "")) + inkP(upTop, lw);
  // snow on top
  const sn = clamp(o.snow ?? 0.8); let snow = ""; if (sn > 0.05) { const m = 26, S1 = Array.from({ length: m }, (_, i) => { const r = HAT.R * (0.42 + 0.3 * hash(i * 2.7 + 1)) * (0.45 + 0.55 * sn); return H3(r, -180 + 360 * i / m, prof(r) - 0.045 * sn); }), T1 = [...ring(HAT.R * 0.3 * sn, 14), H3(0, 0, HAT.top)].map((p) => [p[0], p[1] - 0.05 * sn * k * Math.max(0.2, F.cr)]), vis = S1.map((p) => [p[0], p[1]]);
    const id = uid("sn"), d1 = path(vis), d2 = path(hull([...T1, ...vis.map((p) => [lerp(p[0], c0[0], 0.18), lerp(p[1], P2(H3(0, 0, HAT.top))[1], 0.25)])])), all = `<path d="${d1}"/><path d="${d2}"/>`; snow = `<g id="${id}" fill="${M.snowL}" stroke="${E.ink}" stroke-width="${R1(lw * 1.7)}" stroke-linejoin="round">${all}</g><g fill="${M.snowL}">${all}</g>` + clipped(d1, fillP(path(vis.map((p) => [p[0] - 0.02 * k, lerp(p[1], c0[1], 0.32) + 0.05 * k])), M.snow, 0.8)); if (under) { const cid = uid("k"); snow = `<clipPath id="${cid}"><path d="${upTop}"/><path d="${d2}"/><path d="M${R1(o.x - 3 * k)} ${R1(o.y - 3 * k)}H${R1(o.x + 3 * k)}V${R1(P2(H3(0, 0, prof(HAT.R * 0.55)))[1])}H${R1(o.x - 3 * k)}Z"/></clipPath><g clip-path="url(#${cid})">${snow}</g>`; } }
  let back = ""; if (under) { back = fillP(rimD, M.hatD) + clipped(rimD, fillP(rimD, mix(M.hatD, E.ink, 0.3)) + (fine ? `<path d="${rays(0.3, 0.99, 60, 3)}" stroke="${M.hatD}" stroke-width="${R1(Math.max(1.4, 0.011 * k))}" fill="none"/>` : "") + lineP(loop(0.9), Math.max(1.6, 0.012 * k), mix(M.hatD, E.ink, 0.5))) + inkP(rimD, lw); }
  return { back, front: out + snow, at: { hatTop: P2(H3(0, 0, HAT.top)), hatL: P2(H3(HAT.R, -90 - F.yaw, HAT.y)), hatR: P2(H3(HAT.R, 90 - F.yaw, HAT.y)) } };
}
// the inner parts, for heads of other films (ok-heads.mjs)
export { frameOf, faceArt, expression, hairPt, lockArt, locksSvg, rimOf, lagOf, snowClumps, hull, mapT, cheek, keyed, MIO_FACE, FEAT, HR, TARO_FACE, TARO_FEAT, MAN_FACE, MAN_FEAT, SK, skullD, scalpD, onSkull };
