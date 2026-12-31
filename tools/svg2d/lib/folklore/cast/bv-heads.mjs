// What time is it? (the black car): THE SIX HEADS (Opus 5.6, 24 Dec 2026). Truth: design/DESIGN.md 3, ref/key-i1-v2-clocks.jpg (Lena). Drawing tools and the turning face come from bt-heads.mjs (Betobeto), faces, hair, caps are new.
// ============================== USAGE ==============================
//   import { lenaHead, oldHead, tomekHead, fatherHead, grandpaHead, boyHead, EXPR, blinkAt } from "./folklore/cast/bv-heads.mjs";      colours come from BV.M: call BV.mood() first
//   lenaHead({ x, y (HEAD CENTRE, px), k (px crown to chin, 80..700), yaw (+ faces screen right, 0 front, 85 profile, 180 behind), pitch (+ down), roll (+ clockwise),
//              expr: name | { name, ...own numbers } | { from, to, u }, look: [lx, ly] (-1..1 screen; left out = the expression's own look), talk 0..1, blink 0..1 (blinkAt(t, seed)), tears 0..1, t, seed,
//              past: (t) => ({ x, y, yaw, roll }) (loose hair and bobble lag behind), wind -1..1, rim: { side: -1 | 1, col, a } (thin line of light), snow 0..1 (powder on hair or cap) }) -> { back, front, at }
//     draw back, (body), front.  at = { crown, chin, mouth, eyeL, eyeR (screen left / right), ear, neckTop, cheek, nose }      yaw may run through all values, nothing pops
//   lenaHead     + cap true | false        expr: helpful (1) stopped (3) listen run afraid held (9) shout lost (13) hug laugh smile notSmile (19) stare decide chinUp (25) relief morning calm      the plait is a thing of the BODY (bv-people.mjs)
//   oldHead      the same girl at 75       expr: warm tears (29; give tears 0..1 too) know calm
//   tomekHead    round glasses, mop        expr: calm puzzled laugh hug scared
//   fatherHead   moustache                 expr: calm strain laugh hug scared
//   grandpaHead  white stubble             expr: calm know (10) warn (11) hug laugh
//   boyHead      + hat true | false, hatC { f, d, l } (other children), hairC, skinC      expr: calm beam (28) proud (30) polite (31, looks down at his wrist) play wonder
//   EXPR = { lena, old, tomek, father, grandpa, boy } = the tables (for lists and basecheck)
// ===================================================================
import * as BV from "../../legend-bv-look.mjs";
import { logHead } from "../../limbs.mjs";
import { path, sample } from "./kun-hands.mjs";
const { M, lerp, clamp, hash, mix, uid } = BV, D = Math.PI / 180, TAU = Math.PI * 2;
const E = { ...BV.E, rim: BV.E.rimW };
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
export const B0 = { open: 1, low: 0, shut: 0, arc: 0, bi: 0, bo: 0, ba: 0, kn: 0, ms: 0.1, mo: 0, mr: 0, mw: 0.8, my: 0, press: 0, tee: 0, bl: 1, iris: 1, lx: 0, ly: 0, wet: 0, sq: 0, bag: 0, teeth: 0 };
const KEYS = Object.keys(B0);
function expression(TB, e, who) {
  const one = (q) => { if (q == null) return { ...B0, ...TB.calm }; if (typeof q === "string") { if (!TB[q]) throw new Error(`bv-heads ${who}: no expr "${q}" (have ${Object.keys(TB).join(", ")})`); return { ...B0, ...TB[q] }; } if (q.from !== undefined) return mixE(q); const { name, ...r } = q; return { ...one(name ?? "calm"), ...r }; };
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
const sample2 = (P) => { const o = []; for (let i = 0; i < P.length - 1; i++) { const g = (j) => P[clamp(j, 0, P.length - 1)], [p, q, r, t] = [g(i - 1), g(i), g(i + 1), g(i + 2)]; for (const u of [0, 0.34, 0.67]) o.push([0, 1].map((z) => 0.5 * (2 * q[z] + (r[z] - p[z]) * u + (2 * p[z] - 5 * q[z] + 4 * r[z] - t[z]) * u * u + (3 * q[z] - p[z] - 3 * r[z] + t[z]) * u ** 3))); } o.push(P[P.length - 1]); return o; };
// ---------- the face: skin with its shade, eyes, nose, mouth. C = the person
function faceArt(F, o, C) {
  const { k, s, a, P, Pf, lw } = F, X = C.X, talk = clamp(o.talk ?? 0), sk = keyed(C.face, a).map((p) => [...p]), show = a < 168, at = {}, g = (n) => keyed(C.feat[n], a), seed = o.seed ?? 3;
  const jaw = talk * 0.016 + X.mo * 0.14; for (const [i, w] of [[8, 0.12], [9, 0.4], [10, 0.8], [11, 1], [12, 1], [13, 1], [14, 0.5]]) sk[i][1] += jaw * w;
  const S = sk.map((p) => P(p, 0.1 + 0.16 * (1 - Math.abs(p[1])))), d = path(S), li = lw * 0.55, col = C.col; let f = "", ears = { n: "", f: "" };
  const ear = (key, far) => {
    const [ex, ey, es] = g(key), vis = far ? (a < 40 ? 1 : a > 140 ? 1 : 0) : 1; if (!vis || es < 0.2) return ""; const back = far ? sm(120, 150, a) : sm(112, 150, a), r = 0.09 * es * (far ? (a < 90 ? 1 - sm(8, 40, a) * 0.75 : sm(140, 180, a)) : 1), e = far ? -1 : 1, wd = lerp(0.9, 0.62, Math.max(sm(0, 1, 1 - Math.abs(a - 88) / 70) * 0 + (a < 30 ? 0.25 : 0), back * 0.6)); if (r < (far && a < 90 ? 0.052 : 0.012)) return "";
    const L = [[0.62, -0.7], [0.2, -1.12], [-0.45, -1.15], [-0.98, -0.72], [-0.95, 0], [-0.66, 0.55], [-0.35, 1.08], [0.2, 1.12], [0.6, 0.72]].map(([x, y]) => P([ex + e * x * r * wd * (back > 0.5 ? 1 : 1), ey + y * r], -0.05)), E1 = path(L); at[far ? "earF" : "ear"] = P([ex, ey], -0.05);
    let q = fillP(E1, col.f); const sh = mix(col.s, E.ink, 0.12);
    if (back < 0.5) { q += clipped(E1, fillP(path([[0.5, -0.4], [-0.1, -0.75], [-0.6, -0.45], [-0.55, 0.1], [-0.2, 0.55], [0.35, 0.6], [0.7, 0]].map(([x, y]) => P([ex + e * x * r * wd, ey + y * r], -0.05))), col.s, 0.75)) + (k > 130 ? stroke([[0.12, -0.72], [-0.42, -0.72], [-0.68, -0.25], [-0.5, 0.25], [-0.2, 0.5]].map(([x, y]) => P([ex + e * x * r * wd, ey + y * r], -0.05)), 0.011 * k, sh) + stroke([[0.25, -0.28], [-0.12, -0.3], [-0.2, 0.05], [0.1, 0.25]].map(([x, y]) => P([ex + e * x * r * wd, ey + y * r], -0.05)), 0.012 * k, sh) : ""); }
    else q += clipped(E1, fillP(path([[0.7, -1.1], [0.1, -0.9], [0.0, 0], [0.2, 1.2], [0.8, 1.2]].map(([x, y]) => P([ex + e * x * r * wd, ey + y * r], -0.05))), col.s, 0.8));
    if (C.redEar) q += clipped(E1, fillP(path(blob(...P([ex + e * -0.75 * r * wd, ey - 0.35 * r], -0.05), r * 0.6 * k, r * 0.9 * k, 5)), M.blush, 0.4));
    return q + inkP(E1, lw * 0.62);
  };
  ears.n = ear("ear", false); ears.f = ear("earF", true); at.ear ??= P(g("ear").slice(0, 2), -0.05);
  // skin and the flat shades
  let sh = fillP(d, col.f);
  { const w0 = 0.55 + 0.45 * sm(0, 30, a), J0 = [12, 13, 14, 15, 16, 17].map((i) => sk[i]); for (const [g, op] of [[1, 0.6], [-1, 0.6 * (1 - sm(3, 30, a))]]) { if (op < 0.03) continue; const J = J0.map(([x, y]) => [g * x, y]); sh += fillP(path([...J.map(([x, y]) => P([x - g * 0.04, y + 0.02], 0.1)), ...[...J].reverse().map(([x, y], i) => P([x + g * [0.05, 0.085, 0.075, 0.12, 0.15, 0.02][i] * w0, y - [0, 0.02, 0.055, 0.05, 0.05, 0.03][i] * w0], 0.1))]), col.s, op); }
    if (k > 150) sh += fillP(path([[-0.2, -0.2], [0.02, -0.245], [0.2, -0.2], [0.17, -0.13], [0.0, -0.155], [-0.16, -0.12]].map(([x, y]) => Pf([x + 0.17 * Math.sin(a * D), y + 0.02]))), col.l, 0.5) + ["blN", "blF"].map((n) => { const p = g(n); return (n === "blF" && a > 50) || a > 100 ? "" : fillP(path([[-0.07, -0.05], [0, -0.075], [0.07, -0.055], [0.05, -0.03], [-0.04, -0.03]].map(([x, y]) => Pf([p[0] + x, p[1] + y]))), col.l, 0.7); }).join(""); }
  if (C.brow) sh += C.brow(F, sk);
  for (const n of ["blN", "blF"]) { const p = g(n), q = Pf(p), rx = 0.074 * k * (n === "blF" ? lerp(1, 0.35, sm(0, 60, a)) : lerp(1, 0.75, sm(60, 100, a))); if (a > 130) continue; sh += fillP(path(blob(q[0], q[1], rx, 0.055 * k, seed + 4, 0.06, 9)), M.blush, (C.bl ?? 0.42) * Math.min(1.4, X.bl)); if (k > 240) sh += [-0.45, 0, 0.45].map((u) => stroke([[q[0] + (u - 0.12) * rx, q[1] + 0.022 * k], [q[0] + (u + 0.12) * rx, q[1] - 0.022 * k]], 0.0075 * k, mix(M.blush, M.lip, 0.5), 0.5)).join(""); }
  if (C.marks) sh += C.marks(F, sk, X, g);
  if (o.lamp) { const L = o.lamp, q = [9, 10, 11, 12, 13, 14, 15].map((i) => sk[i]); sh += fillP(path([...q.map(([x, y]) => P([x, y + 0.03], 0.1)), ...[...q].reverse().map(([x, y], i) => P([x * 0.8 + [0, 0, 0, 0, 0.0, 0, 0][i], y - [0.02, 0.1, 0.12, 0.105, 0.12, 0.1, 0.05][i]], 0.1))]), mix(col.l, E.rim, 0.5), 0.62 * L); const m = g("nose"); if (a < 100) sh += fillP(path(blob(...Pf([m[2][0] - 0.01, m[3][1] + 0.0]), 0.05 * k * (1 - 0.5 * sm(50, 90, a)), 0.022 * k, 8, 0.1)), mix(col.l, E.rim, 0.5), 0.75 * L); }
  if (o.rim && show) { const near = (o.rim.side ?? 1) * s > 0, L = (near ? [2, 3, 4, 5, 6, 7, 8, 9, 10, 11] : [17, 16, 15, 14, 13]).map((i) => S[i]); sh += stroke(L, Math.max(6, 0.03 * k), o.rim.col ?? E.rim, o.rim.a ?? 0.95); }
  { const i0 = Math.ceil(lerp(4.4, 1, sm(45, 75, a))), i1 = a < 12 ? 15 : 14, ln = S.slice(i0, i1 + 1).map((p) => p.slice(0, 2)); f = clipped(d, sh) + brush(sample2(ln), sample2(ln).map((_, i, L) => lw * 1.12 * Math.min(1, 0.25 + Math.min(i, L.length - 1 - i) * 0.3)), E.ink); }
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
  const al = C.almond && pr <= 0.5, U = al ? [[-0.5, 0.26], [-0.34, -0.42], [-0.1, -0.88], [0.17, -0.98], [0.37, -0.66], [0.5, -0.16]] : pr > 0.5 ? [[-0.5, -0.35], [-0.38, -0.82], [-0.1, -1], [0.18, -0.82], [0.38, -0.4], [0.5, 0]] : [[-0.5, 0.1], [-0.36, -0.52], [-0.12, -0.95], [0.16, -1], [0.38, -0.64], [0.5, -0.06]], L = al ? [[0.5, -0.16], [0.35, 0.42], [0.1, 0.84], [-0.19, 0.78], [-0.4, 0.5], [-0.5, 0.26]] : pr > 0.5 ? [[0.5, 0], [0.3, 0.55], [0, 0.95], [-0.3, 0.92], [-0.48, 0.5], [-0.5, -0.35]] : [[0.5, -0.06], [0.34, 0.5], [0.08, 0.94], [-0.22, 0.86], [-0.42, 0.46], [-0.5, 0.1]];
  const shut = (u) => base(u) + h * (0.16 - arc * 0.4 * (1 - 4.2 * u * u)), Up = U.map(([u, v]) => c(u, lerp(base(u) + v * up, shut(u), B))), Lo = L.map(([u, v]) => c(u, lerp(base(u) + (v < 0 ? v * up : v * lo), shut(u), B)));
  const pts = [...Up, ...Lo.slice(1, -1)].map(Pf); pts[0][2] = 1; pts[5][2] = 1; const D0 = path(pts); let s = "";
  if (a > 116) return stroke([Up[1], Up[3], Up[4], [Up[5][0] + 0.03, Up[5][1] - 0.01]].map(Pf), 0.024 * k);
  if (B < 0.93) {
    let i = fillP(D0, E.eyeW); const ir = 0.064 * (C.iris ?? 1) * X.iris * Math.min(1, w / 0.15 + 0.2), sq = lerp(1, 0.6, pr), ix = cx + q.look[0] * (w * 0.5 - ir * 0.72 * sq) * 0.9, iy = cy - h * 0.03 + q.look[1] * h * 0.26;
    const el = (x, y, rx, ry, sd, col, op) => { const p = Pf([x, y]); return fillP(path(blob(p[0], p[1], rx * k, ry * k, sd, 0.02, 10)), col, op); };
    i += el(ix, iy, ir * sq, ir * 1.08, 3, E.ink) + el(ix, iy + ir * 0.1, ir * 0.8 * sq, ir * 0.84, 5, C.irisC ?? E.iris) + el(ix, iy + ir * 0.42, ir * 0.58 * sq, ir * 0.42, 5, C.irisL ?? mix(E.iris, "#9a5a4a", 0.75)) + el(ix, iy - ir * 0.02, ir * 0.5 * sq * (C.pupil ?? 1), ir * 0.56 * (C.pupil ?? 1), 7, E.ink);
    if (big) i += [-0.9, -0.45, 0, 0.45, 0.9].map((g) => stroke([Pf([ix + Math.sin(g) * ir * 0.58 * sq, iy + Math.cos(g) * ir * 0.56]), Pf([ix + Math.sin(g) * ir * 0.8 * sq, iy + Math.cos(g) * ir * 0.82])], 0.005 * k, mix(C.irisL ?? E.iris, "#e0a070", 0.6), 0.8)).join("");
    i += fillP(path([...Up.map(Pf), ...[...Up].reverse().map(([x, y]) => Pf([x, y + h * 0.13]))]), mix(C.col.s, E.white, 0.1), 0.5);
    const lx = ix + ir * 0.36 * sq, ly = iy - ir * 0.42; i += el(lx, ly, ir * 0.3 * sq, ir * 0.33, 4, E.glint) + el(ix - ir * 0.36 * sq, iy + ir * 0.5, ir * 0.14 * sq, ir * 0.13, 2, E.glint, 0.9);
    if (X.wet > 0.05) i += stroke(Lo.slice(1, 5).map(([x, y]) => Pf([x, y - h * 0.055])), 0.024 * k * X.wet, E.tear, 0.95) + el(cx + side * w * 0.16, cy + base(0.16) + lo * 0.72, 0.012 * X.wet, 0.011 * X.wet, 3, E.glint);
    s += clipped(D0, i);
  }
  if (B < 0.97) s += brush(Lo.map(Pf), [0.012, 0.013, 0.01, 0.007, 0.006, 0.004].map((v) => v * k * (C.lower ?? 1)), mix(E.ink, C.col.s, 0.25));
  if (big && B < 0.6 && pr < 0.6) s += stroke(Lo.slice(1, 5).map(([x, y]) => Pf([x, y + 0.019 + 0.012 * X.bag])), 0.006 * k, C.col.s, 0.85);
  const v5 = Up[5][1] - cy, wing = pr > 0.5 ? [] : [c(0.53, v5 - 0.004), c(0.555 + 0.03 * B, v5 - 0.008 - 0.012 * B)], lk = C.lid ?? 1;
  s += brush([...Up, ...wing].map(Pf), (pr > 0.5 ? [0.011, 0.02, 0.025, 0.026, 0.022, 0.012] : [0.007, 0.015, 0.021, 0.025, 0.025, 0.02, 0.01, 0.003]).map((v) => v * k * lk));
  if (pr < 0.6 && k > 120) s = fillP(path([...Up.map(([x, y]) => Pf([x, y - 0.002])), ...[...Up].reverse().map(([x, y], i) => Pf([x + side * 0.004 * (2.5 - i), y - 0.034 * [0.2, 0.8, 1, 1, 0.7, 0.2][i]]))]), C.col.s, 0.5) + s;
  // lashes at the outer corner; on a shut eye they hang
  if (pr <= 0.6 && C.lash) for (const [u, dx, dy] of B > 0.5 ? [[0.22, 0.02, 0.022], [0.36, 0.034, 0.016], [0.47, 0.044, 0.002]] : [[0.3, 0.02, -0.022], [0.41, 0.032, -0.018], [0.49, 0.036, -0.006]]) { const j = u < 0.38 ? lerp(3, 4, (u - 0.16) / 0.22) : lerp(4, 5, (u - 0.38) / 0.12), i0 = Math.min(4, Math.floor(j)), p = [lerp(Up[i0][0], Up[i0 + 1][0], j - i0), lerp(Up[i0][1], Up[i0 + 1][1], j - i0)]; s += brush([p, [p[0] + side * dx * 0.6, p[1] + dy * 0.5], [p[0] + side * dx, p[1] + dy]].map(Pf), [0.013, 0.009, 0.002].map((v) => v * k * C.lash)); }
  if (q.frost > 0.02) for (const u of [-0.3, -0.1, 0.12, 0.3, 0.44]) { const i0 = Math.min(4, Math.max(0, U.findIndex((z) => z[0] > u) - 1)), r = (u - U[i0][0]) / (U[i0 + 1][0] - U[i0][0]), p = [lerp(Up[i0][0], Up[i0 + 1][0], r), lerp(Up[i0][1], Up[i0 + 1][1], r)], l = 0.034 * q.frost; s += stroke([p, [p[0] + side * u * 0.05, p[1] - l * (B > 0.5 ? -0.7 : 1)]].map(Pf), 0.013 * k * q.frost, E.iceL); }
  if (X.open > 0.68 && B < 0.5 && pr < 0.6) s += stroke(U.slice(1, 5).map(([u, v]) => Pf(c(u, base(u) + v * up - 0.024))), 0.0085 * k, mix(C.col.s, E.ink, 0.15), 0.9);
  return s;
}
function brow(e, side, X, F, C, B) {
  const [cx, cy, w, , pr] = e, { Pf, k } = F, f = w / 0.205, z = C.bz ?? 1, p = (x, y, l) => Pf([cx + side * x * f, cy + y + (C.by ?? 0) - l * z - Math.max(0, X.open - 1) * 0.03 + Math.max(B, X.shut) * 0.014]), kn = X.kn;
  const L = [p(0.125, -0.092, X.bo), p(0.06, -0.116, X.bo * 0.6 + X.bi * 0.2 + X.ba), p(-0.025, -0.116, X.bi * 0.6 + X.bo * 0.2 + X.ba), p(-0.094 - kn, -0.1, X.bi)]; void pr;
  let s = brush(L, [0.004, 0.0165, 0.024, 0.017].map((v) => v * k * (C.browW ?? 1)), C.browC ?? M.hairFS); if (kn > 0.012 && k > 200 && pr < 0.3) s += stroke([[-0.115, -0.13], [-0.108, -0.105], [-0.112, -0.08]].map(([x, y]) => Pf([cx + side * x * f, cy + y + (C.by ?? 0) - X.bi * 0.4])), 0.008 * k * clamp(kn * 40), C.col.s); return s;
}
function nose(p0, F, C, frost) {
  const { Pf, k, a } = F; let p = p0, s = ""; const c = mix(C.col.s, E.ink, 0.62), tip = Pf([(p[2][0] + p[3][0]) / 2, p[3][1] - 0.012]);
  if (C.child) s += fillP(path(blob(tip[0], tip[1], 0.05 * k * (1 - 0.3 * sm(50, 90, a)), 0.034 * k, 6, 0.08, 9)), M.blush, 0.36 + 0.3 * frost);
  else s += fillP(path([p[0], [p[1][0] + 0.004, p[1][1]], p[2], p[3], [p[3][0] - 0.02, p[3][1] - 0.02], [p[1][0] - 0.03, p[1][1] - 0.01]].map(Pf)), C.col.s, 0.65);
  if (C.coldNose) s += fillP(path(blob(tip[0] + 0.004 * k, tip[1] - 0.012 * k, 0.046 * k * (1 - 0.35 * sm(50, 90, a)), 0.034 * k, 6, 0.1, 9)), M.blush, 0.34);
  if (frost > 0.05) s += fillP(path(blob(tip[0], tip[1] - 0.018 * k, 0.03 * k * frost, 0.015 * k * frost, 9, 0.15)), E.iceL, 0.85) ;
  const q = C.child && a < 24 ? p.slice(1).map(([x, y], i) => [x + [0.012, 0, 0][i] * (1 - a / 24), y]) : p; s += brush(q.map(Pf), (q.length === 3 ? [0.003, 0.012, 0.009] : [0.003, 0.008, 0.015, 0.009]).map((v) => v * (C.nose ?? 1) * k * (1 - 0.45 * sm(70, 88, a))), c);
  if (k > 220 && a < 60) { const n = p[3]; s += stroke([[n[0] - 0.028, n[1] - 0.028], [n[0] - 0.038, n[1] - 0.012], [n[0] - 0.026, n[1] + 0.002]].map(Pf), 0.008 * k, c, C.child ? 0.5 : 1) + stroke([[n[0] + 0.036, n[1] + 0.012], [n[0] + 0.004, n[1] + 0.02], [n[0] - 0.02, n[1] + 0.012]].map(Pf), 0.012 * k, C.col.s, 0.6); }
  return s;
}
function mouth(m, X, talk, F, C) {
  // talk makes three shapes: small (.15..), open, round; the corners keep the expression
  const { Pf, k, lw } = F, [cx, cy, wn, wf] = m, rd = clamp(X.mr + sm(0.55, 0.95, talk) * 0.5 * (1 - sm(0, 0.12, X.mo))), mo = X.mo * (1 - 0.35 * talk) + talk * (0.06 + 0.4 * X.mo), wide = X.mw * (1 - talk * 0.2 * (1 - Math.min(1, X.mo * 3))), N = 9, up = [], lo = [], bow = X.ms * 0.036 * (1 + 0.4 * sm(0.06, 0.2, mo)), smile = clamp(X.ms - 0.4), share = lerp(0.36 + 0.14 * rd, 0.08, smile), dark = mix(M.mouthIn, E.ink, 0.15), pw = lerp(lerp(0.62, 0.5, rd), 0.36, X.sq);
  for (let i = 0; i < N; i++) { const u = i / (N - 1) * 2 - 1, x = cx + (u < 0 ? u * wn : u * wf) * wide, ac = 1 - u * u, y = cy + X.my + bow * (ac * 2 - 1); up.push([x, y - Math.pow(Math.max(0, ac), pw) * mo * share - (mo > 0.01 && smile < 0.1 ? 0.005 * Math.exp(-((Math.abs(u) - 0.28) ** 2) * 30) : 0)]); lo.push([x, y + Math.pow(Math.max(0, ac), lerp(pw, 0.42, smile * 0.6)) * mo * (1 - share)]); }
  let s = "";
  if (C.lips) { const ac = (i) => { const u = i / (N - 1) * 2 - 1; return [u, 1 - u * u]; }, th = C.lips * (1 - 0.35 * smile), U2 = up.map(([x, y], i) => { const [u, q] = ac(i); return [x, y - 0.03 * th * q ** 0.6 * (1 - 0.3 * Math.exp(-((u / 0.2) ** 2)))]; }), lo1 = mo > 0.008 ? lo : up, L2 = lo1.map(([x, y], i) => { const [, q] = ac(i); return [x * 1, y + 0.04 * th * q ** 0.75]; });
    s += fillP(path([...U2.map(Pf), ...[...up].reverse().map(Pf)]), mix(M.lip, C.col.s, 0.25)) + fillP(path([...lo1.map(Pf), ...L2.reverse().map(Pf)]), mix(M.lip, C.col.f, 0.42)) + (k > 200 ? stroke([[-0.3, 0.018], [0.05, 0.022], [0.35, 0.016]].map(([u, v]) => { const i = Math.round((u + 1) / 2 * (N - 1)); return Pf([lo1[i][0], lo1[i][1] + v * th]); }), 0.01 * k, mix(M.lip, C.col.l, 0.75), 0.8) : ""); }
  if (mo > 0.008) {
    const L = [...up, ...lo.slice(1, -1).reverse()].map(Pf); if (rd < 0.6) { L[0][2] = 1; L[N - 1][2] = 1; } const d = path(L); let i = "";
    if (mo > 0.035) { const c = Pf([cx + (wf - wn) * 0.3 * wide, cy + X.my - bow * 0.2 + mo * (1 - share) * 1.02]), tw = (wn + wf) * 0.37 * wide * k; i += fillP(path(blob(c[0], c[1], tw, mo * 0.36 * k, 4, 0.05)), M.tongue) + (mo > 0.12 && k > 180 ? stroke([[c[0], c[1] - mo * 0.24 * k], [c[0] + 0.002 * k, c[1] - mo * 0.02 * k]], 0.01 * k, dark, 0.5) : ""); }
    if (mo > 0.055) { const th = Math.min(0.036, mo * 0.24) * (0.55 + 0.45 * X.teeth), q = up.slice(1, N - 1), low = q.map(([x, y], j) => [x, y + th * Math.sin(Math.PI * clamp((j + 0.9) / (q.length + 0.8))) ** 0.45]); i += fillP(path([...up.map(Pf), ...low.reverse().map(Pf)]), E.white);
      if (C.gap && X.teeth > 0.3) { const u = 0.02, x0 = cx + (wf - wn) * 0.5 * wide, y0 = up[4][1], g = 0.021; i += fillP(path([[x0 - g + u, y0 - 0.02, 1], [x0 + g + u, y0 - 0.02, 1], [x0 + g * 0.85 + u, y0 + th * 1.5, 1], [x0 - g * 0.85 + u, y0 + th * 1.5, 1]].map((p) => { const z = Pf(p); return [...z, 1]; }), true), dark); if (k > 160) for (const v of [-0.62, 0.62]) { const x = cx + (v < 0 ? v * wn : v * wf) * wide * 0.82; i += stroke([[x, y0 - 0.01], [x, y0 + th * 1.15]].map(Pf), 0.006 * k, mix(E.white, dark, 0.55)); } } }
    s += fillP(d, dark) + clipped(d, i) + lineP(d, lw * 0.62);
    if (k > 150) s += stroke([[-0.42, 0.024], [0, 0.034], [0.42, 0.024]].map(([u, v]) => Pf([cx + u * (u < 0 ? wn : wf) * wide, lo[4][1] + v])), 0.012 * k, C.col.s, 0.75);
  } else {
    const th = 0.0205 * k * (1 - 0.15 * X.press); s += brush(up.map(Pf), [0.25, 0.62, 0.85, 1, 0.9, 1, 0.85, 0.62, 0.25].map((v) => v * th), mix(M.lip, E.ink, 0.62)) + stroke([[-0.36, 0.044], [0, 0.052], [0.36, 0.044]].map(([u, v]) => Pf([cx + u * (u < 0 ? wn : wf) * wide, cy + X.my + Math.max(0, bow) + v])), 0.012 * k, C.col.s, 0.8);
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

const hlAt = (H, f) => { const x = Math.abs(((f + 540) % 360) - 180); let i = 0; while (i < H.length - 2 && x > H[i + 1][0]) i++; return lerp(H[i][1], H[i + 1][1], sm(0, 1, (x - H[i][0]) / (H[i + 1][0] - H[i][0]))); };
const onSkull = (R, phi, y, out = 0) => { const u = clamp((y - R.cy) / R.ry, -1, 1), r = (y < R.cy ? Math.sqrt(1 - u * u) : 1 - 0.12 * u * u) + out, f = phi * D; return [Math.sin(f) * R.rx * r, y, R.cz + Math.cos(f) * R.rz * r]; };
// fewer points on a round outline, evenly: none is dropped only because its neighbour is near
const thin = (H, d) => { const o = []; for (const p of H) if (!o.length || Math.hypot(p[0] - o[o.length - 1][0], p[1] - o[o.length - 1][1]) > d) o.push(p); if (o.length > 3 && Math.hypot(o[0][0] - o[o.length - 1][0], o[0][1] - o[o.length - 1][1]) < d * 0.6) o.pop(); return o; };
function skullD(F, R, low = 0.24) { const P = []; for (let p = -180; p < 180; p += 12) for (const [y, v, dz] of [[-0.482, 1, 0], [-0.46, 1, 0], [-0.41, 1, 0], [-0.33, 1, 0], [-0.22, 1, 0], [-0.1, 1, 0], [0.02, 0.985, 0], [0.12, 0.93, 0], [low - 0.03, 0.8, 0.02], [low + 0.05, 0.6, 0.04], [low + 0.09, 0.4, 0.06]]) { const q = onSkull(R, p, Math.min(y, 0.3)); P.push(F.P3([q[0] * v, y, (q[2] - R.cz) * v + R.cz + dz]).slice(0, 2)); } P.push(F.P3([0, R.cy - R.ry - 0.004, R.cz]).slice(0, 2)); for (const f of [0, 60, 120, 180, 240, 300]) P.push(F.P3(onSkull(R, f, R.cy - R.ry * 0.985)).slice(0, 2)); return path(thin(hull(P), 0.05 * F.k)); }
// the visible part of the scalp above the hair line, as one shape
function scalpD(F, R, H, up = -0.6) { const y0 = F.yaw, A = []; for (let i = 0; i <= 26; i++) { const f = -y0 - 96 + 192 * i / 26, q = F.P3(onSkull(R, f, hlAt(H, f), 0.004)); A.push([q[0], q[1]]); } const l = A[0], r = A[A.length - 1], c = [F.scr(-0.62, up), F.scr(0.62, up)], L = F.scr(-0.62, 0.1), Q = F.scr(0.62, 0.1); void l; void r; return "M" + [...A, Q, c[1], c[0], L].map((p) => `${R1(p[0])} ${R1(p[1])}`).join("L") + "Z"; }
const hullPts = (F, R) => { const P = []; for (let p = -180; p < 180; p += 15) for (const y of [-0.48, -0.4, -0.25, -0.1, 0.05, 0.2]) P.push(F.P3(onSkull(R, p, y)).slice(0, 2)); return P; };

// ================================================================== WHAT THE SIX SHARE
const multi = (L, w, c, op = 1) => (L.length ? `<path d="${L.map((P) => "M" + P.map((p) => `${R1(p[0])} ${R1(p[1])}`).join("L")).join("")}" fill="none" stroke="${c}" stroke-width="${R1(w)}" stroke-linecap="round" stroke-linejoin="round"${op < 1 ? ` opacity="${op}"` : ""}/>` : "");
const SKIN = { rx: 0.385, ry: 0.474, rz: 0.428, cy: -0.02, cz: -0.06 };   // the bare head
const HK = { rx: 0.418, ry: 0.488, rz: 0.47, cy: -0.02, cz: -0.055 };   // the head with its hair
const norm = (f) => ((f + 540) % 360) - 180, col3 = (n) => ({ f: M[n], d: M[n + "S"], l: M[n + "L"] });
// combed hair: each strand runs over the round head from [phi, y] to [phi, y]; only what faces us is drawn, thin - thick - thin
function strands(F, R, L, hc, lines = true) {
  const { k } = F; if (k < 70) return ""; let s = "", ink = [];
  L.forEach(([f0, y0, f1, y1, w, tone, bow], i) => { const N = 12, run = []; for (let j = 0; j <= N; j++) { const u = j / N, q = F.P3(onSkull(R, lerp(f0, f1, u), lerp(y0, y1, u ** (bow ?? 1.25)), 0.004)); if (q.d > 0.03) run.push([q[0], q[1]]); else if (run.length > 2) break; else run.length = 0; } if (run.length < 3) return; if (tone === 2) { if (lines) ink.push(run); return; } s += stroke(run, w * k, tone ? hc.l : hc.d, tone ? 0.65 : 0.5); void i; });
  return s + multi(ink, Math.max(1, 0.0075 * k), mix(hc.d, E.ink, 0.35));
}
// the head under everything: skull in skin, the hair as one mass with its own shade, ears, features   -> parts to be stacked by each person
function baseHead(F, o, C, H, hc, S = HK) {
  const A = faceArt(F, o, C), sd = skullD(F, S, C.nape ?? 0.26), sc = scalpD(F, S, H), { k } = F, col = C.col, id = uid("k"), sk = skullD(F, SKIN, C.nape ?? 0.26), ih = uid("k");
  const defs = `<clipPath id="${id}"><path d="${sd}"/></clipPath>`, inHead = (x) => (x ? `<g clip-path="url(#${id})">${x}</g>` : "");
  // the hair's cel shade: the same shape pushed away from the light, so its edge follows the outline
  const hair = fillP(sc, hc.d) + `<path d="${sc}" fill="${hc.f}" transform="translate(${R1(-(C.bald ? 0.012 : 0.05) * k * (o.lt ?? 1))} ${R1(-(C.bald ? 0.01 : 0.035) * k)})"/>`;
  const line = (() => { const P = []; for (let i = 0; i <= 34; i++) { const f = -F.yaw - 88 + 176 * i / 34, q = F.P3(onSkull(S, f, hlAt(H, f), 0.004)); P.push([q[0], q[1]]); } return P; })();
  const skull = inkP(sk, F.lw) + fillP(sk, col.f) + clipped(sk, fillP(path([...line.map(([x, y]) => [x, y + 0.05 * k]), ...line.slice().reverse().map(([x, y]) => [x, y - 0.03 * k])]), col.s, 0.55));
  return { A, sd, inHead, skull, hair: defs + `<clipPath id="${ih}"><path d="${sc}"/></clipPath><g clip-path="url(#${ih})">${inkP(sd, F.lw)}</g>` + inHead(hair), edge: inHead(multi([line], F.lw * 0.5, mix(hc.d, E.ink, 0.4))), line };
}
const wispArt = (F, L, hc, g, t, wind = 0) => { const { k } = F; let a = "", b = "", c = ""; for (const [phi, y0, y1, w, curl, out] of L) { const P = []; for (let i = 0; i <= 6; i++) { const u = i / 6, e = u * u, f = phi + curl * Math.sin(u * 2.6), r = 1 + out * Math.sin(u * 2.4), y = lerp(y0, y1, u); P.push(F.P3([Math.sin(f * D) * HK.rx * r, y, HK.cz + Math.cos(f * D) * HK.rz * r], g.twist * 0.8 * e, [(g.sway[0] + wind * 0.12 + 0.006 * Math.sin(t * 1.9 + phi)) * e * k, g.sway[1] * e * k])); } if (P[2].d < -0.1) continue; const W = [0.35, 0.85, 1, 0.9, 0.7, 0.42, 0.06].map((v) => v * w * k), Q = P.map((p) => [p[0], p[1]]); a += brush(Q, W.map((v) => v + 0.016 * k), mix(hc.d, E.ink, 0.35)); b += brush(Q, W, hc.f); c += brush(Q.slice(1, 5).map(([x, y]) => [x - 0.2 * w * k, y]), [0.05, 0.3, 0.3, 0.05].map((v) => v * w * k), hc.l, 0.9); } return a + b + c; };
const freckles = (L, z = 1) => (F, sk, X, g) => { const { k, a } = F; if (k < 120 || a > 110) return ""; const c = mix(M.skinS, "#9a4a34", 0.35), n = g("nose"), mid = [(n[2][0] + n[3][0]) / 2 - 0.01, 0.185]; let d = ""; L.forEach(([dx, dy], i) => { const e = g(dx < 0 ? "blN" : "blF"), u = clamp(Math.abs(dx) / 0.24), x = lerp(mid[0], e[0], u) + (Math.abs(dx) > 0.24 ? (dx < 0 ? -1 : 1) * (Math.abs(dx) - 0.24) * (dx > 0 ? Math.max(0, 1 - a / 55) : 1) : 0), p = F.Pf([x, dy + 0.0]); d += `M${R1(p[0])} ${R1(p[1])}l${R1(0.002 * k)} ${R1((hash(i * 3.3) - 0.5) * 0.006 * k)}`; }); return `<path d="${d}" stroke="${c}" stroke-width="${R1(Math.max(1.6, 0.0125 * k * z))}" stroke-linecap="round" fill="none" opacity=".8"/>`; };
const SPOTS = [[-0.03, 0.17], [0.035, 0.155], [-0.075, 0.195], [-0.115, 0.17], [-0.15, 0.21], [-0.19, 0.18], [-0.225, 0.215], [-0.125, 0.235], [-0.175, 0.25], [-0.27, 0.19], [0.08, 0.19], [0.12, 0.172], [0.15, 0.215], [0.195, 0.182], [0.23, 0.22], [0.13, 0.24], [0.18, 0.255], [0.265, 0.19], [-0.215, 0.155], [0.22, 0.15], [0.0, 0.205]];
const wrinkle = (F, L, w, op = 0.75) => multi(L.map((P) => sample(P, 3).map(F.Pf)), w * F.k, mix(M.skinS, E.ink, 0.22), op);

// snow like powder: small uneven flakes in clusters, no ink; L = [[x, y, r px, seed]] -> two paths (shade below, lit on top)
export function powder(L, a = M.snowL, b = M.snow) {
  let s1 = "", s2 = ""; for (const [x, y, r, sd] of L) { if (r < 0.7) continue; const n = r > 7 ? 7 : 4, P = (dx, dy, q) => path(Array.from({ length: n }, (_, j) => { const g = j / n * TAU, z = q * (1 + (hash(sd * 3.3 + j * 5.7) - 0.5) * 0.62); return [x + dx + Math.cos(g) * z * 1.25, y + dy + Math.sin(g) * z * 0.72]; })); s2 += P(0.1 * r, 0.32 * r, r); s1 += P(0, 0, r * 0.94); }
  return s1 ? fillP(s2, b) + fillP(s1, a) : "";
}
// ---------- knitted caps: a real dome on the head with a ribbed brim; cables or fine ribs, all in a few paths
const CAPS = { cable: { top: -0.65, back: 0.15, slack: 1.03, front: -0.145, rear: 0.13, h: 0.175, n: 9 }, bobble: { top: -0.59, back: 0.07, slack: 1.0, front: -0.16, rear: 0.1, h: 0.16, n: 0 } };
function capArt(F, o, g, c, kind) {
  const Q = CAPS[kind], { k, lw } = F, ink = mix(c.d, E.ink, 0.3), low = (f) => { const u = (1 - Math.cos(f * D)) / 2; return lerp(Q.front, Q.rear, u ** 0.8); }, sw = [g.sway[0] * 0.25 * k, g.sway[1] * 0.2 * k];
  const brim = (f, u) => { const y = low(f) - Q.h * u, r = 1 + 0.035 * Math.sin(Math.PI * u); return F.P3([Math.sin(f * D) * 0.45 * r, y, -0.045 + Math.cos(f * D) * 0.495 * r]); };
  const dome = (f, v0) => { const v = clamp(v0), y1 = low(f) - Q.h + 0.03, th = v * 90 * D, r = Math.sin(th) ** 0.82 * Q.slack * (1 + 0.03 * Math.sin(f * 0.07 + 1) * Math.sin(Math.PI * v)), y = lerp(y1, Q.top, Math.cos(th) ** 0.9), e = 1 - v; return F.P3([Math.sin(f * D) * 0.446 * r, y, -0.045 - Q.back * e + Math.cos(f * D) * 0.49 * r], 0, [sw[0] * e, sw[1] * e]); };
  const y0 = -F.yaw, dp = [], bp = []; for (let f = -180; f < 180; f += 12) { for (const v of [0, 0.2, 0.38, 0.56, 0.74, 0.9, 1]) { const q = dome(f, v); if (v < 0.6 || q.d > -0.04) dp.push(q.slice(0, 2)); } for (const u of [0, 0.5, 1]) bp.push(brim(f, u)); }
  const dH = thin(hull(dp), 0.05 * k).map((p, i) => [p[0] + (hash(i * 3.7) - 0.5) * 0.008 * k, p[1] + (hash(i * 5.1) - 0.5) * 0.008 * k]), dD = path(dH), lt = o.lt ?? 1, id = uid("cp");
  let s = inkP(dD, lw) + `<clipPath id="${id}"><path d="${dD}"/></clipPath><g clip-path="url(#${id})">` + fillP(dD, c.d) + `<path d="${dD}" fill="${c.f}" transform="translate(${R1(-0.085 * k * lt)} ${R1(-0.06 * k)})"/>`;
  const vis = (P) => { const o2 = []; let r = []; for (const p of P) { if (p.d > 0.02) r.push([p[0], p[1]]); else { if (r.length > 1) o2.push(r); r = []; } } if (r.length > 1) o2.push(r); return o2; }, line = (fn, a, b, n = 8) => vis(Array.from({ length: n + 1 }, (_, i) => fn(lerp(a, b, i / n))));
  const dark = [], lit = [], thinL = [];
  let lobes = ""; if (Q.n) { const st = 360 / Q.n, W = (v) => 10.5 / Math.max(0.4, Math.sin(v * 90 * D) ** 0.6); for (let j = 0; j < Q.n; j++) { const f0 = j * st + 6; for (let i = 6; i >= 0; i--) for (const e of [-1, 1]) { const a = 0.16 + i * 0.135, h = 0.17, w = W(a + 0.08), q = [[0.02, 0.62], [0.1, 0.2], [0.48, -0.12], [0.94, -0.2], [1.02, 0.12], [0.72, 0.58], [0.3, 0.9]].map(([x, y]) => dome(f0 + e * x * w, Math.min(1.02, a + y * h))); if (Math.min(...q.map((p) => p.d)) < 0.03) continue; lobes += path(q.map((p) => p.slice(0, 2))); lit.push([[0.2, 0.3], [0.5, 0.06], [0.84, -0.02]].map(([x, y]) => dome(f0 + e * x * w, a + y * h).slice(0, 2))); } for (const e of [0.36, 0.45, 0.55, 0.64]) thinL.push(...line((v) => dome(f0 + st * e, v), 0.3, 1)); } }
  else for (let j = 0; j < 30; j++) { const f0 = j * 12; dark.push(...line((v) => dome(f0, v), 0.12, 1)); if (j % 2) lit.push(...line((v) => dome(f0 + 5, v), 0.35, 0.8, 5)); }
  const fine = k > 105; s += (fine ? multi(thinL, 0.0085 * k, mix(c.d, E.ink, 0.15), 0.8) : "") + (lobes && k > 60 ? `<path d="${lobes}" fill="${c.f}" stroke="${ink}" stroke-width="${R1(Math.max(1, 0.0085 * k))}" stroke-linejoin="round"/>` : "") + (k > 60 ? multi(dark, Math.max(1.1, (Q.n ? 0.0115 : 0.0095) * k), ink) : "") + (fine ? multi(lit, (Q.n ? 0.011 : 0.0145) * k, c.l, Q.n ? 0.55 : 0.8) : "") + "</g>";
  // the brim: its front half as one band
  const F0 = Array.from({ length: 23 }, (_, i) => y0 - 93 + 186 * i / 22), lo = F0.map((f) => brim(f, 0).slice(0, 2)), up = F0.map((f) => brim(f, 1).slice(0, 2)), wob = (P, a) => P.map((p, i) => [p[0], p[1] + (i % 2 ? a : -a) * k * (fine ? 1 : 0)]), bD = path([...wob(lo, 0.0035), ...wob(up, 0.003).reverse()]), bid = uid("br"); void bp;
  const rib = [], ribL = []; for (let f = Math.ceil((y0 - 88) / 8) * 8; f < y0 + 88; f += 8) { rib.push([brim(f, 0.03), brim(f + 1.2, 0.5), brim(f, 0.97)].map((p) => p.slice(0, 2))); ribL.push([brim(f + 4, 0.14), brim(f + 4.6, 0.5), brim(f + 4, 0.86)].map((p) => p.slice(0, 2))); }
  s += inkP(bD, lw) + `<clipPath id="${bid}"><path d="${bD}"/></clipPath><g clip-path="url(#${bid})">` + fillP(bD, c.d) + `<path d="${bD}" fill="${c.f}" transform="translate(${R1(-0.06 * k * lt)} ${R1(-0.03 * k)})"/>` + (k > 60 ? multi(rib, Math.max(1.1, 0.0125 * k), ink) : "") + (fine ? multi(ribL, 0.013 * k, c.l, 0.7) : "") + "</g>";
  const top = dome(0, 0); let pom = "";
  if (kind === "bobble") {   // the bobble: a hand-cut ball of wool ends, lags behind
    const p = [top[0] + g.sway[0] * 0.35 * k, top[1] - 0.075 * k + g.sway[1] * 0.3 * k], r = 0.135 * k, N = 26, P = Array.from({ length: N }, (_, i) => { const a = i / N * TAU, q = r * (i % 2 ? 1.08 : 0.92) * (1 + (hash(i * 2.3) - 0.5) * 0.12); return [p[0] + Math.cos(a) * q, p[1] + Math.sin(a) * q * 0.94, i % 2]; }), d = path(P), w = []; for (let i = 0; i < 26; i++) { const a = hash(i * 1.9) * TAU, q = r * (0.2 + 0.62 * hash(i * 4.1)); w.push([[p[0] + Math.cos(a) * q * 0.6, p[1] + Math.sin(a) * q * 0.6], [p[0] + Math.cos(a) * q * 1.12, p[1] + Math.sin(a) * q * 1.08]]); }
    pom = inkP(d, lw) + fillP(d, c.f) + clipped(d, fillP(path(blob(p[0] + 0.06 * k * lt, p[1] + 0.055 * k, r * 0.95, r * 0.75, 4, 0.12, 11)), c.d, 0.75) + (k > 60 ? multi(w.slice(0, 13), 0.012 * k, ink, 0.7) + multi(w.slice(13).map((q) => q.map(([x, y]) => [x - 0.03 * k * lt, y - 0.035 * k])), 0.014 * k, c.l, 0.9) : "")); }
  // its shadow on forehead and hair
  const shade = fillP(path([...lo.map(([x, y]) => [x, y + 0.055 * k]), ...lo.slice().reverse().map(([x, y]) => [x, y - 0.05 * k])]), M.skinS, 0.7);
  const rim = rimOf(F, [...dH, ...lo], o.rim, 0.1, 1.2), snow = o.snow ? powder(Array.from({ length: 38 }, (_, i) => { const f = hash(i * 7.31 + 2) * 360 - 180, up = hash(i * 3.17 + 5), br = i % 6 === 5, v = 0.12 + 0.62 * up ** 0.8, q = br ? brim(f, 0.82 + 0.16 * up) : dome(f, v), e = clamp((q.d - 0.02) * 7) * sm(i / 38 * 0.8, i / 38 * 0.8 + 0.2, clamp(o.snow)), big = i % 6 === 0 ? 0.056 : i % 3 === 0 ? 0.027 : 0.012; return [q[0], q[1], big * (1.15 - 0.6 * v) * e * k, i]; })) : "";
  return { svg: pom + s + rim + snow, shade, top: [top[0], top[1]] };
}

// ================================================================== FACES (made from the turning key drawings)
const MID = [0, 0.085, 0.15, 0.2, 0.2, 0.2, 0], wide = (T, f, more = (p) => p) => mapT(T, ([x, y], j, i) => more([MID[i] + (x - MID[i]) * f(y), y], j, i));
const eyes = (T, dx, dy, w, h) => T.map(([x, y, a, b, p]) => [x * dx, y + dy, a * w, b * h, p]);
const LENA_FACE = wide(MIO_FACE, (y) => 0.965 - 0.085 * cheek(y, 0.38, 0.1) + 0.012 * cheek(y, 0.14, 0.08), ([x, y], j, i) => [x + (j === 5 && i >= 2 && i <= 3 ? 0.012 : 0), y + (j === 12 || j === 11 || j === 13 ? 0.004 : 0)]);
const NOSE_F = [[[0.022, 0.03], [0.022, 0.12], [0.036, 0.205], [-0.026, 0.226]], [[0.122, 0.03], [0.152, 0.12], [0.196, 0.196], [0.132, 0.222]], [[0.285, 0.03], [0.322, 0.11], [0.366, 0.178], [0.314, 0.214]], [[0.36, 0.16], [0.388, 0.176], [0.402, 0.2], [0.362, 0.212]], ...FEAT.nose.slice(4)];
const LENA_FEAT = { ...FEAT, eyeN: eyes(FEAT.eyeN, 1, -0.018, 0.94, 0.79), eyeF: eyes(FEAT.eyeF, 1, -0.018, 0.94, 0.79), nose: NOSE_F, mouth: FEAT.mouth.map(([x, y, a, b]) => [x, y - 0.006, a * 1.02, b * 1.02]), blN: FEAT.blN.map(([x, y]) => [x, y - 0.012]), blF: FEAT.blF.map(([x, y]) => [x, y - 0.012]) };
const OLD_FACE = wide(LENA_FACE, (y) => 1 + 0.055 * cheek(y, 0.4, 0.07) - 0.03 * cheek(y, 0.27, 0.06));
const OLD_FEAT = { ...LENA_FEAT, eyeN: eyes(LENA_FEAT.eyeN, 1, 0.004, 0.96, 0.84), eyeF: eyes(LENA_FEAT.eyeF, 1, 0.004, 0.96, 0.84), mouth: LENA_FEAT.mouth.map(([x, y, a, b]) => [x, y + 0.008, a * 1.05, b * 1.05]) };
const BOY_FACE = wide(MIO_FACE, (y) => 1.0 + 0.06 * cheek(y, 0.27, 0.12) + 0.03 * cheek(y, 0.42, 0.08)), BOY_FEAT = { ...LENA_FEAT, eyeN: eyes(FEAT.eyeN, 1.02, -0.004, 0.93, 0.9), eyeF: eyes(FEAT.eyeF, 1.02, -0.004, 0.93, 0.9), nose: FEAT.nose, ear: TARO_FEAT.ear.map(([x, y, s]) => [x * 0.97, y, s * 0.92]), earF: TARO_FEAT.earF.map(([x, y, s]) => [x * 0.97, y, s * 0.92]) };
const DAD_FACE = wide(MAN_FACE, (y) => 1.05 + 0.06 * cheek(y, 0.3, 0.09) + 0.075 * cheek(y, 0.42, 0.07)), DAD_FEAT = { ...MAN_FEAT, mouth: MAN_FEAT.mouth.map(([x, y, a, b]) => [x, y + 0.012, a, b]) };
const GP_FACE = wide(MAN_FACE, (y) => 1.0 + 0.05 * cheek(y, 0.4, 0.07) - 0.02 * cheek(y, 0.28, 0.06)), GP_FEAT = { ...MAN_FEAT, eyeN: eyes(MAN_FEAT.eyeN, 1, 0.012, 0.94, 0.86), eyeF: eyes(MAN_FEAT.eyeF, 1, 0.012, 0.94, 0.86), nose: MAN_FEAT.nose.map((r, i) => (i < 3 ? r.map(([x, y], j) => [x + (j === 2 ? 0.012 : 0), y + (j > 1 ? 0.012 : 0)]) : r)), ear: MAN_FEAT.ear.map(([x, y, s]) => [x, y + 0.01, s * 1.12]), earF: MAN_FEAT.earF.map(([x, y, s]) => [x, y + 0.01, s * 1.12]) };

// ================================================================== EXPRESSIONS
const FEAR = { open: 1.3, low: -0.1, bi: 0.056, bo: -0.012, ms: -0.4, mo: 0.03, mr: 0.35, mw: 0.66, iris: 0.8, wet: 0.35, bl: 0.75 }, HUG = { open: 0.5, low: 0.4, shut: 1, arc: -0.35, bi: 0.05, bo: -0.02, kn: 0.012, ms: -0.25, mw: 0.74, press: 0.8, wet: 0.3 }, LAUGH = { open: 0.6, low: 0.5, shut: 0.94, arc: 1, bi: 0.036, bo: 0.02, ms: 0.95, mo: 0.13, mw: 1.3, my: -0.02, bl: 1.4, teeth: 1, wet: 0.6 };
export const EXPR = {
  lena: {
    calm: { ms: 0.12 }, helpful: { open: 1.04, low: 0.05, bi: 0.022, bo: 0.018, ba: 0.006, ms: 0.62, mo: 0.058, mr: 0, mw: 0.98, teeth: 1, bl: 1.25, lx: -0.6, ly: 0.12 }, stopped: { ...FEAR, open: 1.36, bi: 0.05, bo: 0.008, mo: 0.034, mr: 0.55, mw: 0.56, lx: -0.7, ly: 0 }, listen: { open: 1.1, bi: 0.026, bo: -0.004, ms: -0.15, mo: 0.012, mw: 0.66, lx: -0.6, iris: 0.92, wet: 0.15 },
    run: { open: 1.1, low: 0.08, bi: 0.02, bo: -0.002, kn: 0.014, ms: -0.3, mo: 0.08, mr: 0.3, mw: 0.88, iris: 0.88, bl: 1.4, wet: 0.25 }, afraid: { ...FEAR }, held: { ...FEAR, open: 1.22, bi: 0.062, bo: -0.022, mo: 0.0, press: 0.5, mw: 0.7, ly: 0.55, lx: -0.5, wet: 0.6 },
    shout: { open: 1.08, low: 0.12, bi: 0.024, bo: 0.006, kn: 0.024, ms: -0.1, mo: 0.205, mr: 0.4, mw: 1.1, my: -0.02, iris: 0.86, wet: 0.4, bl: 1.4, teeth: 1 }, lost: { open: 1.3, low: -0.08, bi: 0.03, bo: 0.0, ms: -0.2, mw: 0.62, iris: 0.78, wet: 0.3, bl: 0.55, lx: 0.7 },
    hug: { ...HUG }, laugh: { ...LAUGH }, smile: { open: 0.86, low: 0.2, bi: 0.03, bo: 0.01, ms: 0.85, mo: 0.03, mw: 1.02, bl: 1.3, wet: 0.5, teeth: 1 }, notSmile: { open: 1.2, low: 0, bi: 0.042, bo: -0.002, ms: 0.02, mo: 0.016, mw: 0.74, iris: 0.86, wet: 0.45, bl: 0.7, ly: 0.7, lx: -0.5 },
    stare: { open: 1.36, low: -0.1, bi: 0.048, bo: -0.002, ms: -0.35, mo: 0.02, mw: 0.62, iris: 0.76, wet: 0.45, bl: 0.6 }, decide: { open: 0.98, low: 0.14, bi: -0.026, bo: 0.01, kn: 0.022, ms: -0.28, mw: 0.76, press: 0.9, iris: 0.92, ly: 0.5 }, chinUp: { open: 1.14, low: 0.1, bi: 0.006, bo: 0.004, kn: 0.016, ms: -0.3, mw: 0.74, press: 0.8, iris: 0.84, wet: 0.6, lx: -0.75, ly: 0.35 },
    relief: { open: 0.72, low: 0.2, bi: 0.036, bo: -0.01, ms: 0.4, mo: 0.04, mr: 0.6, mw: 0.66, bl: 1.1, wet: 0.5 }, morning: { open: 0.84, low: 0.08, bi: 0.01, bo: -0.006, ms: -0.1, mw: 0.78, press: 0.4, bag: 0.6, ly: 0.6 } },
  old: { calm: { ms: 0.2 }, warm: { open: 0.86, low: 0.18, bi: 0.016, bo: 0.0, ms: 0.75, mw: 0.98, bl: 1.2 }, tears: { open: 0.98, low: 0.2, bi: 0.058, bo: -0.022, kn: 0.004, ms: 0.72, mw: 1.0, mo: 0.012, bl: 1.2, wet: 1, iris: 0.96 }, know: { open: 1.12, low: 0.04, bi: 0.05, bo: -0.018, kn: 0.012, ms: -0.4, mw: 0.74, press: 0.6, wet: 0.85, iris: 0.86 } },
  tomek: { calm: { ms: 0.25 }, puzzled: { open: 1.12, low: 0.02, bi: 0.036, bo: 0.004, kn: 0.012, ms: -0.18, mw: 0.6, mo: 0.022, mr: 0.4, lx: 0.4, ly: -0.5 }, laugh: { ...LAUGH, mo: 0.15 }, hug: { ...HUG, bi: 0.064 }, scared: { ...FEAR, bi: 0.064, mo: 0.05, mw: 0.8 } },
  father: { calm: { ms: 0.05 }, strain: { open: 0.62, low: 0.34, bi: -0.034, bo: 0.004, kn: 0.032, ms: -0.4, mo: 0.05, mw: 1.1, sq: 0.7, tee: 1, teeth: 1, bl: 1.6 }, laugh: { ...LAUGH, mo: 0.12 }, hug: { ...HUG }, scared: { ...FEAR, bi: 0.04 } },
  grandpa: { calm: { bag: 0.8 }, know: { open: 1.16, low: 0.02, bi: 0.036, bo: -0.012, kn: 0.014, ms: -0.5, mw: 0.78, mo: 0.02, iris: 0.8, bag: 1, wet: 0.35 }, warn: { open: 1.1, low: 0.14, bi: -0.022, bo: 0.012, kn: 0.03, ms: -0.3, mo: 0.045, mw: 0.9, iris: 0.84, bag: 1, wet: 0.3 }, hug: { ...HUG, bag: 0.8 }, laugh: { ...LAUGH, mo: 0.1, bag: 0.6 } },
  boy: { calm: { ms: 0.25 }, beam: { open: 0.98, low: 0.22, bi: 0.046, bo: 0.028, ms: 1.05, mo: 0.105, mw: 1.3, my: -0.012, bl: 1.6, teeth: 1 }, proud: { open: 0.86, low: 0.14, bi: 0.024, bo: 0.024, ms: 0.85, mw: 1.02, bl: 1.4, ly: -0.2 }, polite: { open: 0.74, low: 0.08, bi: 0.024, bo: 0.01, ms: 0.4, mw: 0.78, mo: 0.014, bl: 1.2, lx: -0.4, ly: 0.8 }, play: { ...LAUGH, shut: 0, open: 0.92, low: 0.24 }, wonder: { open: 1.16, bi: 0.036, bo: 0.02, ms: 0.15, mo: 0.03, mr: 0.6, mw: 0.56 } },
};

// ================================================================== LENA, and the same girl at 75
const GIRL_LINE = [[0, -0.32], [12, -0.305], [28, -0.265], [44, -0.18], [55, -0.05], [62, 0.05], [70, 0.09], [80, 0.05], [92, 0.0], [104, 0.06], [122, 0.2], [145, 0.31], [180, 0.34]];
// a middle parting, everything combed back behind the ears and round to the LEFT nape, where the plait begins (phi + = her left)
const COMB = (() => { const L = []; for (const [f, y, w, t] of [[3, -0.44, 0.021, 0], [8, -0.36, 0.012, 2], [14, -0.31, 0.023, 1], [22, -0.29, 0.011, 2], [30, -0.26, 0.021, 0], [38, -0.21, 0.018, 1], [46, -0.15, 0.01, 2], [52, -0.07, 0.018, 0], [5, -0.47, 0.021, 1], [14, -0.45, 0.012, 2], [40, -0.44, 0.018, 0], [70, -0.44, 0.018, 1], [90, -0.43, 0.01, 2]]) { L.push([f, y, 132, 0.27 - 0.16 * (1 - f / 100), w, t, 1.5]); L.push([-f, y, -138 - 40 * (f / 60), 0.24 - 0.12 * (1 - f / 100), w, t, 1.45]); } for (const [a, y, w, t] of [[-100, -0.38, 0.021, 0], [-125, -0.36, 0.012, 2], [-150, -0.38, 0.022, 1], [-175, -0.36, 0.012, 2], [-200, -0.34, 0.021, 0], [-112, -0.05, 0.021, 1], [-130, 0.05, 0.012, 2], [-150, 0.12, 0.021, 0], [-170, 0.0, 0.012, 2], [-190, 0.1, 0.018, 1]]) L.push([a, y, -226, 0.31, w, t, 1.6]); return L; })();
const WISP = [[-65, -0.14, 0.34, 0.027, 17, 0.03], [-60, -0.18, 0.13, 0.014, 9, 0.02], [66, -0.13, 0.38, 0.028, -17, 0.04], [61, -0.18, 0.17, 0.014, -9, 0.02], [-76, -0.02, 0.45, 0.02, 12, 0.08], [78, -0.02, 0.43, 0.019, -12, 0.08]], TOPW = [[-34, -0.28, -0.06, 0.016, -9, 0.03], [30, -0.28, -0.03, 0.015, 10, 0.03]];
function girl(o, who, age) {
  const F = frameOf(o), { k, a } = F, X = expression(EXPR[who], o.expr, who), t = o.t ?? 0, g = lagOf(F, o), hc = col3(age ? "hairG" : "hairF"), col = { f: M.skin, s: M.skinS, l: M.skinL }, cap = !age && o.cap !== false;
  const C = { id: who, X, face: age ? OLD_FACE : LENA_FACE, feat: age ? OLD_FEAT : LENA_FEAT, col, almond: true, lash: age ? 0.5 : 0.62, lid: age ? 0.86 : 0.86, iris: 0.86, irisC: "#6a4028", irisL: "#b57a46", pupil: 0.8, nose: 0.82, coldNose: !age && cap ? 1 : 0, lips: age ? 0.62 : 0.66, bl: age ? 0.26 : 0.33, by: 0.012, browC: age ? mix(hc.d, M.hairFS, 0.3) : M.hairFS, browW: age ? 0.72 : 0.78, bz: 0.95, lower: 0.8, nape: 0.28,
    marks: (F2, sk, Y, gg) => { let s = ""; if (age && F2.a < 112) { const e = gg("eyeN"), e2 = gg("eyeF"), m = gg("mouth"), n = gg("nose"), L = []; for (const [q, sd] of [[e, -1], [e2, 1]]) { if (sd > 0 && F2.a > 48) continue; const [cx, cy, w, h] = q; s += fillP(path([[-0.4, 0.55], [0, 0.85], [0.42, 0.55], [0.34, 1.05], [0, 1.35], [-0.34, 1.1]].map(([u, v]) => F2.Pf([cx + sd * u * w, cy + v * h]))), col.s, 0.4); if (k > 110) L.push([[-0.36, 1.05], [0.02, 1.34], [0.36, 1.08]].map(([u, v]) => [cx + sd * u * w, cy + v * h]), ...[[0.0, -0.02], [0.16, 0.1], [0.36, 0.3]].map(([y, y2]) => [[cx + sd * w * 0.6, cy + y * h * 1.6], [cx + sd * (w * 0.6 + 0.024), cy + (y + y2) * h * 0.9], [cx + sd * (w * 0.6 + 0.05), cy + (y * 1.5 + y2) * h]])); }
        if (k > 110) for (const [sd, w, x0] of [[-1, m[2], n[3][0] - 0.03], [1, m[3], n[3][0] + 0.075]]) if (sd < 0 || F2.a < 45) L.push([[x0 + sd * 0.03, n[3][1] - 0.012], [m[0] + sd * (w + 0.03), m[1] - 0.07 - Y.ms * 0.01], [m[0] + sd * (w + 0.052), m[1] + 0.01]], [[m[0] + sd * (w + 0.012), m[1] + 0.035], [m[0] + sd * (w + 0.02), m[1] + 0.07]]); if (k > 150) for (const [y, w] of [[-0.215, 0.13], [-0.17, 0.16], [-0.125, 0.11]]) L.push([[-w, y + 0.012], [-w * 0.3, y], [w * 0.4, y + 0.004], [w, y + 0.014]].map(([x, v]) => [x + 0.15 * Math.sin(F2.a * D), v])); s += wrinkle(F2, L, 0.0075); } return s + freckles(SPOTS, age ? 0.85 : 1)(F2, sk, Y, gg); } };
  const B = baseHead(F, { ...o, k }, C, GIRL_LINE, hc), { A } = B, comb = B.inHead(strands(F, HK, COMB, hc)), wisps = k > 60 ? wispArt(F, cap ? WISP : [...WISP, ...TOPW], hc, g, t, o.wind ?? 0) : "", part = k > 90 && a < 120 && !cap ? stroke([[0, -0.31], [0, -0.37], [0, -0.43], [0, -0.475]].map(([f, y]) => F.P3(onSkull(HK, f, y, 0.004)).slice(0, 2)), 0.009 * k, mix(col.s, hc.d, 0.3)) : "";
  const cp = cap ? capArt(F, o, g, { f: M.red, d: M.redD, l: M.redL }, "cable") : null;
  const skinShade = cp ? clipped(A.d, cp.shade) : "", face = a < 168 ? A.skin + skinShade + A.fe : "";
  const front = (a < 40 || a > 132 ? A.ears.f : "") + B.skull + face + B.hair + comb + B.edge + part + (a < 158 ? A.ears.n : A.ears.n) + (cp ? "" : wisps) + (cp ? wisps + cp.svg : rimOf(F, hullPts(F, HK), o.rim, 0.25)) + (o.snow && !cp ? snowClumps(F, [[-30, 0.3, 0.06, 0.5], [40, 0.42, 0.05, 0.6], [170, 0.3, 0.07, 0.5], [-110, 0.4, 0.06, 0.5], [110, 0.4, 0.06, 0.5]], o.snow, (f, v) => F.P3(onSkull(HK, f, lerp(-0.49, 0, v)))) : "");
  return { back: "", front, at: { ...A.at, ...(cp ? { cap: cp.top } : {}) } };
}
export const lenaHead = (o = {}) => girl(o, "lena", 0);
export const oldHead = (o = {}) => girl(o, "old", 1);

// ================================================================== TOMEK, 7, and the GRANDSON, 9: mops of locks
const mop = (rows) => rows.flatMap(([g, y, w, cut, L]) => L.map((phi, i) => ({ g, phi, w: w * (0.92 + 0.2 * hash(phi + 2)), hem: y + (hash(phi * 1.7 + 5) - 0.5) * 0.07, cut: cut * (i % 2 ? -1 : 1), tip: 0.25 + 0.3 * hash(phi + 9), tp: 0.55, n: 7, flare: 0.05, curl: (hash(phi * 2.3) - 0.5) * 26, lift: 0.03 * hash(phi * 3.1) + 0.012 })));
const TOMEK_MOP = mop([["back", 0.3, 15, 0.01, [-178, -154, -130, -106, 158, 134, 110]], ["side", 0.02, 11, 0.02, [-88, -70, 88, 70]], ["fringe", -0.12, 10, 0.02, [-54, -38, -22, -6, 10, 26, 42, 56]]]), BOY_MOP = mop([["back", 0.27, 15, 0.01, [-178, -154, -130, -106, 158, 134, 110]], ["side", 0.05, 9, 0.02, [-88, -72, 88, 72]], ["fringe", -0.17, 11, 0.03, [-56, -40, -26, -12, 3, 18, 34, 50]]]);
const MOP_LINE = [[0, -0.27], [30, -0.255], [50, -0.2], [62, -0.05], [72, 0.04], [86, 0.0], [100, 0.04], [125, 0.2], [150, 0.28], [180, 0.29]];
function kid(o, who, q) {
  const F = frameOf(o), { k, a } = F, X = expression(EXPR[who], o.expr, who), t = o.t ?? 0, g = lagOf(F, o), hc = q.hc, S = o.skinC ?? { f: M.skin, s: M.skinS, l: M.skinL };
  const C = { id: who, X, face: q.face, feat: q.feat, col: S, child: true, almond: q.almond, lash: q.lash, lid: 0.9, iris: q.iris, irisC: q.irisC, irisL: q.irisL, nose: 0.9, lips: 0.42, bl: q.bl, browC: hc.d, browW: 0.95, by: 0.002, redEar: true, gap: q.gap, nape: 0.24, marks: q.marks };
  const B = baseHead(F, o, C, MOP_LINE, hc), { A } = B, y0 = F.yaw * D, bits = q.mop.map((L) => lockArt(F, HR, L, [g.sway[0] * 0.7 + (o.wind ?? 0) * 0.05 + 0.003 * Math.sin(t * 1.9 + L.phi), g.sway[1] * 0.6], g.twist * 0.6)), vis = bits.filter((l) => Math.cos(l.L.phi * D + y0) > -0.12), hat = q.hat, cp = hat ? capArt(F, o, g, hat, "bobble") : null, keep = (l) => !hat || (l.L.g !== "fringe" || Math.abs(l.L.phi) > 45);
  const back = locksSvg(F, vis.filter((l) => l.L.g === "back"), hc, { seed: 4, sheen: !hat }), side = locksSvg(F, vis.filter((l) => l.L.g !== "back" && keep(l)), hc, { seed: 6, sheen: !hat });
  const tuft = !hat && q.tuft ? q.tuft.map(([x, z, h, ov, w]) => { const r = F.P3([x, -0.5, z]), sx = Math.cos(F.yaw * D) * 0.75 + 0.25, P = [[0, 0.03], [ov * 0.3 * sx, -h * 0.55], [ov * sx + g.sway[0] * 0.6, -h]].map(([dx, dy]) => [r[0] + dx * k, r[1] + dy * k]); return [brush(P, [1, 0.7, 0].map((v) => (v * w + 0.024 * Math.min(1, v * 2)) * k), hc.d), brush(P, [1, 0.7, 0].map((v) => v * w * k), hc.f)]; }) : [];
  const spec = q.over && a < 118 ? q.over(F, A, X) : { front: "", temple: "" }, face = a < 168 ? A.skin + (cp ? clipped(A.d, cp.shade) : "") + A.fe : "";
  const front = (a < 40 || a > 132 ? A.ears.f : "") + B.skull + face + spec.front + B.hair + tuft.map((x) => x[0]).join("") + tuft.map((x) => x[1]).join("") + back + A.ears.n + spec.temple + side + (cp ? cp.svg : rimOf(F, bits.flatMap((l) => l.C.map((p) => [p[0], p[1]])).concat(hullPts(F, HK)), o.rim, 0.2));
  return { back: "", front, at: { ...A.at, ...(cp ? { cap: cp.top } : {}) } };
}
// round glasses: hand-cut rings that sit before the eyes and turn with the face, a bridge, the bow to the ear
function glasses(F, A) {
  const { k, a, Pf, P } = F, g = (n) => keyed(TARO_FEAT[n], a), w = Math.max(2.6, 0.021 * k), c = "#3a2e34", rings = []; let s = ""; const mid = [];
  for (const [n, sd] of [["eyeN", -1], ["eyeF", 1]]) { if (n === "eyeF" && a > 74) continue; const [cx, cy, ew, , pr] = g(n), sq = clamp(ew / 0.185, 0.1, 1), rx = 0.134 * sq, ry = 0.134, ox = (n === "eyeN" ? 0.004 : 0.012) + (pr > 0.5 ? 0.02 : 0), pts = Array.from({ length: 14 }, (_, i) => { const t = i / 14 * TAU, q = 1 + (hash(i * 3.1 + sd) - 0.5) * 0.03; return Pf([cx + ox + Math.cos(t) * rx * q, cy + 0.012 + Math.sin(t) * ry * q]); }), d = path(pts); rings.push(d); mid.push([cx + ox, cy, rx]); s += clipped(d, fillP(d, "#eaf6fa", 0.16) + fillP(path([[-0.75, 0.35], [0.1, -1.1], [0.42, -1.1], [-0.42, 0.7]].map(([u, v]) => Pf([cx + ox + u * rx, cy + 0.012 + v * ry]))), "#ffffff", 0.3)); }
  s += rings.map((d) => lineP(d, w * 1.15, E.ink) + lineP(d, w * 0.45, "#a8763e")).join("");
  if (mid.length > 1) s += stroke([[mid[0][0] + mid[0][2], mid[0][1]], [(mid[0][0] + mid[0][2] + mid[1][0] - mid[1][2]) / 2, mid[0][1] - 0.022], [mid[1][0] - mid[1][2], mid[1][1]]].map(Pf), w * 1.7, E.ink);
  const er = g("ear"), n = mid[0], bow = [[n[0] - n[2], n[1] - 0.01], [lerp(n[0] - n[2], er[0], 0.6), n[1] - 0.012], [er[0] + 0.02, er[1] - 0.08]].map((p) => P(p, 0.12)); void A; void c;
  return { front: s, temple: a > 12 && a < 116 ? stroke(bow, w * 1.5, E.ink) : "" };
}
export const tomekHead = (o = {}) => kid(o, "tomek", { hc: o.hairC ?? col3("hairB"), face: TARO_FACE, feat: TARO_FEAT, mop: TOMEK_MOP, lash: 0.3, iris: 0.94, irisL: "#6a8a86", bl: 0.42, gap: true, over: glasses, tuft: [[-0.06, -0.04, 0.09, -0.07, 0.04], [0.02, -0.08, 0.12, 0.05, 0.045], [0.08, -0.02, 0.07, 0.09, 0.036]] });
export const boyHead = (o = {}) => kid(o, "boy", { hc: o.hairC ?? col3("hairF"), face: BOY_FACE, feat: BOY_FEAT, mop: BOY_MOP, almond: true, lash: 0.4, iris: 0.92, irisC: "#4a2c22", irisL: "#8a5634", bl: 0.42, gap: true, marks: o.freckles === false ? undefined : freckles(SPOTS, 1.05), hat: o.hat === false ? null : o.hatC ?? { f: M.yel, d: M.yelD, l: M.yelL }, tuft: [[0.03, -0.1, 0.1, 0.06, 0.04], [-0.04, -0.06, 0.07, -0.05, 0.036]] });

// ================================================================== FATHER, 42, and GRANDPA, 72
const DAD_LINE = [[0, -0.255], [18, -0.25], [36, -0.235], [48, -0.24], [56, -0.13], [64, 0.02], [70, 0.16], [77, 0.17], [84, 0.02], [96, -0.02], [108, 0.06], [128, 0.2], [155, 0.27], [180, 0.28]];
const DAD_MOP = mop([["back", 0.25, 15, 0.01, [-178, -154, -130, 158, 134]], ["side", -0.02, 13, 0.02, [-104, -84, 104, 84]]]), DAD_COMB = (() => { const L = []; for (const [y, w, t] of [[-0.26, 0.04, 1], [-0.3, 0.016, 2], [-0.34, 0.045, 0], [-0.39, 0.018, 2], [-0.43, 0.05, 1], [-0.46, 0.016, 2]]) L.push([-34, y, 66, y * 0.45 - 0.02, w, t, 1.6], [-38, y, -88, y * 0.4 - 0.05, w * 0.8, t, 1.4]); return L; })();
const GP_LINE = [[0, -0.47], [30, -0.45], [50, -0.36], [62, -0.2], [70, -0.02], [76, 0.1], [83, 0.02], [94, -0.03], [108, 0.06], [128, 0.2], [155, 0.27], [180, 0.28]];
const GP_COMB = [[70, -0.3, 118, 0.05, 0.03, 0, 1.3], [-70, -0.3, -118, 0.05, 0.03, 0, 1.3], [76, -0.2, 128, 0.1, 0.012, 2, 1.3], [-76, -0.2, -128, 0.1, 0.012, 2, 1.3], [66, -0.36, 140, 0.0, 0.03, 1, 1.3], [-66, -0.36, -140, 0.0, 0.03, 1, 1.3], [90, -0.38, 160, 0.12, 0.012, 2, 1.4], [-90, -0.38, -160, 0.12, 0.012, 2, 1.4], [110, -0.4, 172, 0.2, 0.03, 0, 1.5], [-110, -0.4, -172, 0.2, 0.03, 0, 1.5], [150, -0.4, 178, 0.24, 0.026, 1, 1.4], [-150, -0.4, -178, 0.24, 0.026, 1, 1.4]];
const GP_TUFT = [80, 88, 97, 107, 118].flatMap((f, i) => [1, -1].map((g) => [g * f, -0.16 + 0.03 * i, 0.03 + 0.045 * i, 0.075, g * (12 + 2 * i), 0.13]));
const stubble = (F, sk, m, c, n, op, area) => { const { k } = F, P = F.P, beard = [15, 14, 13, 12, 11, 10, 9].map((i) => sk[i]); let s = area ? fillP(path([...beard.map(([x, y]) => P([x * 1.02, y + 0.02], 0.12)), P([m[0] + m[3] * 1.25, m[1] - 0.05], 0.3), P([m[0] + 0.02, m[1] - 0.085], 0.34), P([m[0] - m[2] * 1.3, m[1] - 0.05], 0.3), P([lerp(m[0], sk[14][0], 0.6), m[1] - 0.05], 0.2), P([sk[15][0] + 0.04, sk[15][1] - 0.07], 0.1)]), c, area) : ""; if (k < 90) return s; let d = ""; n = k > 220 ? n : n >> 1; for (let i = 0; i < n; i++) { const u = hash(i * 1.31 + 2), v = hash(i * 2.17 + 5), lo = sk[Math.round(lerp(9, 15, u))], x = lerp(lo[0], m[0], v * 0.8), y = lerp(lo[1], m[1] - 0.03, v * 0.86); if (Math.abs(x - m[0]) < m[2] * 0.95 && Math.abs(y - m[1]) < 0.04) continue; const z = P([x, y], 0.2); d += `M${R1(z[0])} ${R1(z[1])}l${R1((hash(i + 9) - 0.5) * 0.014 * k)} ${R1(0.018 * k)}`; } return s + `<path d="${d}" stroke="${c}" stroke-width="${R1(Math.max(1.1, 0.0078 * k))}" stroke-linecap="round" opacity="${op}" fill="none"/>`; };
function moustache(F, X, talk, hc) {
  const { k, a, Pf } = F; if (a > 112) return ""; const m = keyed(DAD_FEAT.mouth, a), n = keyed(DAD_FEAT.nose, a), ny = Math.max(Math.min(n[3][1], m[1] - 0.07) + 0.014, m[1] + X.my - 0.085), mo = X.mo * (1 - 0.35 * talk) + talk * (0.06 + 0.4 * X.mo), my = m[1] + X.my - mo * 0.3, ms = X.ms * 0.022, w = 1.55 * (0.85 + 0.18 * X.mw), at = (u, y) => Pf([m[0] + (u < 0 ? u * m[2] : u * Math.max(m[3], 0.02)) * w, y]);
  const top = [[-1.05, my + 0.012 - ms], [-0.7, lerp(ny, my, 0.45)], [-0.3, ny + 0.012], [0, ny + 0.02], [0.3, ny + 0.012], [0.7, lerp(ny, my, 0.45)], [1.05, my + 0.012 - ms]], bot = [[0.8, my + 0.036 - ms], [0.42, my + 0.016], [0.12, my + 0.012], [0, my - 0.004], [-0.12, my + 0.012], [-0.42, my + 0.016], [-0.8, my + 0.036 - ms]], P = [...top, ...bot].map(([u, y], i) => { const q = at(u, y); return i === 0 || i === 6 ? [...q, 1] : q; }), d = path(P), H = [];
  for (const u of [-0.85, -0.65, -0.45, -0.26, -0.1, 0.1, 0.26, 0.45, 0.65, 0.85]) H.push([at(u * 0.55, ny + 0.02 + 0.02 * Math.abs(u)), at(u, lerp(ny, my, 0.98) + 0.008)]);
  return inkP(d, F.lw * 0.62) + fillP(d, hc.f) + clipped(d, fillP(path([...bot.map(([u, y]) => at(u, y + 0.01)), ...top.slice(1, 6).map(([u, y]) => at(u, y + 0.042))]), hc.d, 0.7) + (k > 100 ? multi(H.filter((_, i) => i % 2), 0.011 * k, hc.l, 0.9) + multi(H.filter((_, i) => !(i % 2)), 0.008 * k, hc.d) : ""));
}
export function fatherHead(o = {}) {
  const F = frameOf(o), { k, a } = F, X = expression(EXPR.father, o.expr, "father"), hc = col3("hairB"), g = lagOf(F, o), col = { f: mix(M.skin, M.skinS, 0.16), s: mix(M.skinS, E.ink, 0.06), l: M.skin };
  const C = { id: "father", X, face: DAD_FACE, feat: DAD_FEAT, col, lash: 0, lid: 0.9, iris: 0.8, irisL: "#6a5238", bl: 0.26, browC: hc.d, browW: 1.35, by: 0.014, bz: 0.9, lower: 0.8, nape: 0.28,
    marks: (F2, sk, Y, gg) => stubble(F2, sk, gg("mouth"), mix(hc.f, col.s, 0.35), 90, 0.6, 0.2) + (F2.a < 60 && k > 110 ? wrinkle(F2, [[[-0.1, -0.19], [0.0, -0.2], [0.12, -0.188]].map(([x, y]) => [x + 0.15 * Math.sin(F2.a * D), y]), ...(Y.tee ? [[[-0.03, -0.075], [-0.024, -0.04]], [[0.03, -0.075], [0.024, -0.04]]].map((L) => L.map(([x, y]) => [x + 0.2 * Math.sin(F2.a * D), y])) : [])], 0.008) : "") };
  const B = baseHead(F, o, C, DAD_LINE, hc), { A } = B, y0 = F.yaw * D, bits = DAD_MOP.map((L) => lockArt(F, HR, { ...L, lift: L.lift * 0.5 }, [g.sway[0] * 0.4, 0], g.twist * 0.3)).filter((l) => Math.cos(l.L.phi * D + y0) > -0.12);
  const quiff = [[-30, -0.27, -0.07, 0.03], [-12, -0.28, -0.05, 0.04], [6, -0.27, 0.02, 0.045], [24, -0.265, 0.05, 0.04], [40, -0.25, 0.06, 0.03]].map(([f, y, ov, h], i) => { const r = F.P3(onSkull(HK, f, y, 0.01)), u = F.P3(onSkull(HK, f - 14, y - 0.13, 0.02 + h * 0.6)); if (r.d < 0.02) return ""; const P = [[u[0], u[1]], [lerp(u[0], r[0], 0.45), lerp(u[1], r[1], 0.4) - h * 0.55 * k], [r[0] + ov * 0.35 * k, r[1] + 0.012 * k]]; void i; return brush(P, [0.05, 0.075, 0.008].map((v) => (v + 0.018) * k), mix(hc.d, E.ink, 0.3)) + brush(P, [0.05, 0.075, 0.008].map((v) => v * k), hc.f) + brush(P.map(([x, y2]) => [x - 0.012 * k, y2 - 0.012 * k]), [0.004, 0.016, 0.002].map((v) => v * k), hc.l, 0.85); }).join("");
  const front = (a < 40 || a > 132 ? A.ears.f : "") + B.skull + (a < 168 ? A.skin + A.fe + moustache(F, X, clamp(o.talk ?? 0), hc) : "") + B.hair + B.inHead(strands(F, HK, DAD_COMB, hc)) + B.edge + (k > 60 ? quiff : "") + locksSvg(F, bits, hc, { seed: 5, sheen: 1 }) + A.ears.n + rimOf(F, hullPts(F, HK), o.rim, 0.2);
  return { back: "", front, at: A.at };
}
export function grandpaHead(o = {}) {
  const F = frameOf(o), { k, a } = F, X = expression(EXPR.grandpa, o.expr, "grandpa"), t = o.t ?? 0, hc = col3("hairG"), g = lagOf(F, o), col = { f: mix(M.skin, M.skinS, 0.08), s: mix(M.skinS, E.ink, 0.03), l: M.skinL };
  const C = { id: "grandpa", bald: true, X, face: GP_FACE, feat: GP_FEAT, col, lash: 0, lid: 0.82, iris: 0.78, irisC: "#3e4a5a", irisL: "#8aa4b0", bl: 0.34, browC: mix(hc.f, hc.l, 0.4), browW: 1.55, by: 0.016, bz: 0.95, lower: 0.8, nape: 0.28,
    marks: (F2, sk, Y, gg) => { const e = gg("eyeN"), e2 = gg("eyeF"), m = gg("mouth"), n = gg("nose"), L = []; let s = stubble(F2, sk, m, mix(hc.f, "#ffffff", 0.2), 170, 0.95, 0.3); if (F2.a > 112) return s;
      for (const [q, sd] of [[e, -1], [e2, 1]]) { if (sd > 0 && F2.a > 52) continue; const [cx, cy, w, h] = q; s += fillP(path([[-0.46, 0.5], [0, 0.8], [0.44, 0.5], [0.36, 1.1], [0, 1.5], [-0.38, 1.15]].map(([u, v]) => F2.Pf([cx + sd * u * w, cy + v * h]))), col.s, 0.6); L.push([[-0.4, 1.15], [0.0, 1.52], [0.4, 1.15]].map(([u, v]) => [cx + sd * u * w, cy + v * h]), ...[-0.12, 0.18, 0.46].map((y) => [[cx + sd * w * 0.62, cy + y * h * 1.2], [cx + sd * (w * 0.62 + 0.03), cy + y * h * 1.6], [cx + sd * (w * 0.62 + 0.056), cy + y * h * 2.3]])); }
      s += fillP(path([[sk[15][0] + 0.03, 0.2], [lerp(sk[15][0], m[0], 0.42), 0.235], [lerp(sk[14][0], m[0], 0.5), 0.33], [sk[14][0] + 0.03, 0.36]].map((p) => F2.P(p, 0.18))), col.s, 0.45);
      for (const [sd, w, x0] of [[-1, m[2], n[3][0] - 0.03], [1, m[3], n[3][0] + 0.08]]) if (sd < 0 || F2.a < 45) L.push([[x0 + sd * 0.02, n[3][1] - 0.024], [m[0] + sd * (w + 0.028), m[1] - 0.07], [m[0] + sd * (w + 0.042), m[1] + 0.012]]);
      for (const [y, w] of [[-0.3, 0.12], [-0.245, 0.17], [-0.19, 0.18], [-0.14, 0.14]]) L.push([[-w, y + 0.014], [-w * 0.35, y + 0.002], [w * 0.35, y + 0.005], [w, y + 0.018]].map(([x, v]) => [x + 0.16 * Math.sin(F2.a * D), v - X.bi * 0.3])); return s + (k > 100 ? wrinkle(F2, L, 0.0085) : ""); } };
  const B = baseHead(F, o, C, GP_LINE, hc), { A } = B, tufts = wispArt(F, GP_TUFT, hc, g, t, o.wind ?? 0), few = k > 80 ? B.inHead(multi([[-26, -0.43, 40], [-14, -0.455, 60], [-30, -0.4, 30]].map(([f, y, d]) => Array.from({ length: 8 }, (_, i) => F.P3(onSkull(HK, f + d * i / 7, y + 0.03 * Math.sin(i / 7 * Math.PI) * -1, 0.012))).filter((p) => p.d > 0.02).map((p) => [p[0], p[1]])).filter((p) => p.length > 2), 0.009 * k, hc.f)) : "";
  const shine = k > 90 ? B.inHead((() => { const P = [[-30, -0.38], [-8, -0.43], [16, -0.42], [30, -0.37], [12, -0.375], [-10, -0.385]].map(([f, y]) => F.P3(onSkull(HK, f, y))); return P.every((p) => p.d > 0) ? fillP(path(P.map((p) => [p[0], p[1]])), col.l, 0.8) : ""; })()) : "";
  const top = a < 168 ? clipped(A.d, "") + A.skin + A.fe : "", dome = B.inHead(clipBand(F, HK, GP_LINE, col));
  const front = (a < 40 || a > 132 ? A.ears.f : "") + B.skull + top + dome + shine + few + B.hair + B.inHead(strands(F, HK, GP_COMB, hc)) + A.ears.n + tufts + rimOf(F, hullPts(F, HK), o.rim, 0.2);
  return { back: "", front, at: A.at };
}
// the bald crown: skin over the seam between the face drawing and the skull, up to the hair
const clipBand = (F, R, H, col) => { const y0 = -F.yaw, P = []; for (let i = 0; i <= 20; i++) { const f = y0 - 90 + 9 * i, y = Math.abs(norm(f)) < 74 ? -0.3 + 0.06 * Math.cos(f * D) : null; if (y === null) continue; const q = F.P3(onSkull(R, f, y, 0.01)); P.push([q[0], q[1]]); } if (P.length < 3) return ""; const a = F.scr(-0.62, -0.6), b = F.scr(0.62, -0.6); return `<path d="M${[...P, b, a].map((p) => `${R1(p[0])} ${R1(p[1])}`).join("L")}Z" fill="${col.f}"/>`; };
