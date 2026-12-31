// The ladle (Funayurei): ALL HANDS + the red CORD (designer H, 23 Dec 2026). Truth: key-I1, key-I7, key-I7-hole, key-I6, crop-hands-left. Simple hands: one outline, a clear thumb, three short round lobes.
// ============================== USAGE ==============================
//   import { hand, handAt, cord, cordOnHandle, knockMove, sleeveEnd, wristHW } from "./fy-hands.mjs";      FY.resetIds() + FY.mood() first
//   hand(pose, { x, y (WRIST, screen px), k (px per hh), ang (the way the FINGERS point: 0 right, 90 down, -90 up), side 1 | -1 (which side the thumb is on: at ang 0 up for 1, down for -1),
//        who "dead" | "father" (+ cord by itself; cord: false takes it off) | "nami" | "gran", u + to (on the way to another pose: every point moves, nothing pops), t (seconds: water, cord ends),
//        cord: true | { half, ends, drag, seed } (nami's), wet 0..1 (hard highlights + drops standing on the skin; default 1 for the dead, 0 living), water 0..1 (sea water RUNS off it, moving; needs t),
//        fdir (deg: the way the forearm runs INTO the hand; default the pose's own bend), fore (hh of forearm drawn with the hand as ONE outline; default 0.14), light [x, y] (where the light comes from,
//        default up left), rim { side: -1 | 1, col, a }, far 1 | 2 (row in the fog: flat, no marks), tone { f, s, d, l } (own colours), held: true (split round a held thing also in an open pose), seed, plain: true (no barnacles / salt),
//        owner "dead3.R" (gate log) + touch, holds, cover, arm (as in limbs.mjs logHand) })
//     -> { under, over, svg, at: { wrist, palm, grip, thumb, tip, touch, dir (deg of the forearm), hw (px: half width of the wrist) } }
//        draw order with a held thing:  h.under + thing + h.over.   svg = both.   Nothing held -> under is "" and over = svg.
//   handAt(pose, { grip: [x, y], by: "grip" | "touch" | "tip" | "palm" | "thumb", ... })    the same, but THAT point lands exactly there
//   POSES  ask (the hand of the film: open, palm to us, begging) | askTop (from above, as in key-I1: the ring) | askLow (from the side, a bowl: the rows of I7; natural: ang -48, forearm up) | open (flat, spread) |
//          back (= open from behind) | turn (o.turn 0..1: back -> palm, a true turn round the arm; 0 = "back", 1 = "open": go on from there with "open") | fist | knock (at.touch = the knuckles that hit) |
//          rim (closed over an edge from outside, seen from above; at.grip = ON the edge, lobes go inside) | grip (round a handle that crosses the fingers at 90 deg: palm behind it, lobes + thumb in front) |
//          gripBack (the same from the other side: back of the hand in front, everything over) | lay (flat on a chest, a shoulder, a sleeve) | hang (loose) | reach (after somebody)
//   knockMove(t, FP.KNOCKS[n]) -> { lift 0..1 (1 = drawn back, 0 = on the wood), hit 0..1 (1 at the touch, gone after 0.15 s) }    e.g. grip: [x, y - 90 * m.lift]
//   cord({ x, y (WRIST), k, ang (the way the forearm runs), who, t, ends: [[pts], [pts]] screen px | left out (they hang and swing by themselves), drag [dx, dy] (px, they trail), half: true (shot 1), wet, seed, col: false })
//     -> { under, over, svg, at: { knot, a, b } }       hand() draws it itself for father / cord: true
//   cordOnHandle({ x, y (on the handle), k, ang (of the handle), t, drag, turn -1..1 (0 = the knot faces us), seed }) -> { under, over, svg, at }       under goes behind the handle
//   sleeveEnd({ x, y, k, ang (forearm), who "dead" | "nami" | "gran", w, len, flare, fog 0..1 (into the fog), t, seed }) -> { back, front }     a torn wet sleeve end (dead) or her rolled cuff round a forearm; back behind the arm, front over it
//   wristHW(who) = half width of the wrist in hh (your arm must end this wide), SIZE[who] = wrist to finger tip in hh, POSE_NAMES, natural(pose, side) = the pose's own forearm bend in deg
// A hand lies on the END of your arm: draw the arm first, then the hand (its stub covers the last 0.14 hh with the same outline).
import * as FY from "../../legend-fy-look.mjs";
import { logHand } from "../../limbs.mjs";
const { M, E, hash, clamp, lerp, mix } = FY, D = Math.PI / 180;
export const f1 = (v) => { const q = Math.round(v * 10) / 10; return Object.is(q, -0) ? "0" : q.toString().replace(/^(-?)0\./, "$1."); };
export const l2 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
export const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const unit = (v) => { const l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; };

// ---------- drawing tools (screen px), from re-hands.mjs
export function path(P, closed = true) {
  const N = P.length, last = closed ? N : N - 1, at = (i) => P[closed ? (i + N) % N : clamp(i, 0, N - 1)], r1 = (v) => Math.round(v * 10) / 10, g = (v) => { const q = f1(v); return q[0] === "-" ? q : " " + q; };
  const tan = (i, dir) => { const p = at(i), a = at(i - 1), b = at(i + 1), q = p[2] ? (dir > 0 ? [b[0] - p[0], b[1] - p[1]] : [p[0] - a[0], p[1] - a[1]]) : [b[0] - a[0], b[1] - a[1]], l = Math.hypot(q[0], q[1]) || 1; return [q[0] / l, q[1] / l]; };
  let cx = r1(P[0][0]), cy = r1(P[0][1]), d = `M${cx} ${cy}`;
  for (let i = 0; i < last; i++) {
    const a = at(i), b = at(i + 1), L = Math.hypot(b[0] - a[0], b[1] - a[1]) * 0.35, t0 = tan(i, 1), t1 = tan(i + 1, -1), ex = r1(b[0]), ey = r1(b[1]);
    d += "c" + (g(a[0] + t0[0] * L - cx) + g(a[1] + t0[1] * L - cy) + g(b[0] - t1[0] * L - cx) + g(b[1] - t1[1] * L - cy) + g(ex - cx) + g(ey - cy)).trimStart(); cx = ex; cy = ey;
  }
  return d + (closed ? "Z" : "");
}
export const poly = (P, closed = true) => "M" + P.map((p) => `${f1(p[0])} ${f1(p[1])}`).join("L") + (closed ? "Z" : "");
export function sample(P, st = 4) {
  const N = P.length, out = [], at = (i) => i < 0 ? [2 * P[0][0] - P[1][0], 2 * P[0][1] - P[1][1]] : i >= N ? [2 * P[N - 1][0] - P[N - 2][0], 2 * P[N - 1][1] - P[N - 2][1]] : P[i];
  for (let i = 0; i < N - 1; i++) { const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
    for (let j = 0; j < st; j++) { const u = j / st, u2 = u * u, u3 = u2 * u; out.push([0, 1].map((q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * u + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * u2 + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * u3))); } }
  out.push(P[N - 1].slice(0, 2)); return out;
}
export function tubePts(C, w, { tip = true, root = false } = {}) {
  const N = C.length, L = [], R = []; let a = 0;
  for (let i = 0; i < N; i++) { const p = C[Math.max(0, i - 1)], q = C[Math.min(N - 1, i + 1)]; a = Math.atan2(q[1] - p[1], q[0] - p[0]); const h = w(i / (N - 1)), s = Math.sin(a), c = Math.cos(a); L.push([C[i][0] + s * h, C[i][1] - c * h]); R.push([C[i][0] - s * h, C[i][1] + c * h]); }
  const cap = (p, an, h) => [-0.75, 0, 0.75].map((v) => [p[0] + Math.cos(an + v) * h, p[1] + Math.sin(an + v) * h]), a0 = Math.atan2(C[1][1] - C[0][1], C[1][0] - C[0][0]) + Math.PI;
  return [...L, ...(tip ? cap(C[N - 1], a, w(1)) : []), ...R.reverse(), ...(root ? cap(C[0], a0, w(0)) : [])];
}
export function taperLine(P, w, { col = E.ink, a = 0.12, b = 0.12, op = 1, st = 2 } = {}) {
  const C = st > 1 ? sample(P, st) : P;
  return `<path d="${path(tubePts(C, (s) => w / 2 * Math.max(0.12, Math.min(1, a > 0 ? 0.12 + s / a / 2.2 : 1, b > 0 ? 0.12 + (1 - s) / b / 2.2 : 1)), { tip: false }))}" fill="${col}"${op < 1 ? ` opacity="${op}"` : ""}/>`;
}
export const lineW = (k) => k < 400 ? Math.max(3, 0.02 * k) : 8 + (k - 400) * 0.006;
const P0 = (d, fill, x = "") => `<path d="${d}" fill="${fill}"${x}/>`;

// ---------- the poses. 1 = wrist to the longest tip; wrist at 0,0, fingers to the right, thumb up. T thumb [root, 2, 3, tip]; A B C lobes [root, joint, middle, tip]: root..joint and joint..tip are two overlapping parts, so a finger can fold.
// hol = the hollow of the palm (6 points), h = how much of it we see, arm = natural bend of the forearm (deg), split = parts behind a held thing
const PAIR = [[0, 8], [1, 7], [2, 6], [3, 5]];
const PALM = [[-0.06, -0.135], [0.1, -0.2], [0.28, -0.262], [0.46, -0.262], [0.57, 0], [0.46, 0.25], [0.28, 0.245], [0.1, 0.185], [-0.06, 0.135]];
const HOL = [[0.09, 0.035, 1], [0.19, -0.03], [0.3, -0.11], [0.405, -0.195, 1], [0.462, -0.12], [0.482, 0.005], [0.435, 0.125], [0.32, 0.135], [0.2, 0.108]];
const A = {};
const add = (n, o) => { A[n] = { palm: PALM, hol: HOL, h: 1, arm: 0, order: "ABCT", ...o, w: { T: [0.135, 0.105, 0.084], A: [0.098, 0.094, 0.08], B: [0.102, 0.1, 0.084], C: [0.096, 0.09, 0.076], ...(o.w ?? {}) } }; };
add("ask", { T: [[0.12, -0.09], [0.27, -0.27], [0.39, -0.38], [0.49, -0.47]], A: [[0.4, -0.165], [0.62, -0.185], [0.77, -0.195], [0.9, -0.19]], B: [[0.42, 0.0], [0.66, 0.0], [0.83, 0.0], [0.965, 0.01]], C: [[0.4, 0.155], [0.59, 0.175], [0.73, 0.18], [0.84, 0.175]], grip: [0.42, 0.02] });
add("askTop", { palm: [[-0.06, -0.13], [0.1, -0.19], [0.28, -0.24], [0.45, -0.235], [0.55, 0], [0.45, 0.225], [0.28, 0.225], [0.1, 0.175], [-0.06, 0.13]], T: [[0.12, -0.08], [0.25, -0.26], [0.35, -0.38], [0.41, -0.5]], A: [[0.4, -0.14], [0.6, -0.185], [0.75, -0.22], [0.87, -0.26]], B: [[0.42, 0.0], [0.65, -0.02], [0.82, -0.045], [0.95, -0.075]], C: [[0.4, 0.14], [0.6, 0.15], [0.75, 0.145], [0.87, 0.125]], grip: [0.42, 0.02] });
add("askLow", { arm: -38, palm: [[-0.07, -0.13], [0.1, -0.155], [0.28, -0.17], [0.45, -0.18], [0.56, -0.02], [0.47, 0.17], [0.3, 0.215], [0.12, 0.2], [-0.06, 0.14]], hol: [[0.1, 0.0, 1], [0.19, -0.065], [0.29, -0.11], [0.41, -0.15, 1], [0.48, -0.115], [0.49, -0.04], [0.43, 0.03], [0.31, 0.05], [0.19, 0.045]], T: [[0.1, -0.05], [0.17, -0.23], [0.24, -0.35], [0.32, -0.46]], A: [[0.4, -0.1], [0.6, -0.15], [0.74, -0.22], [0.85, -0.32]], B: [[0.42, 0.0], [0.65, -0.03], [0.81, -0.1], [0.93, -0.2]], C: [[0.38, 0.1], [0.6, 0.09], [0.75, 0.035], [0.87, -0.05]], grip: [0.4, -0.06] });
// open is typed in 3D: [x, y, z] (z = towards us when the palm faces us), so it can turn round the arm
const OPEN = { T: [[0.12, -0.09, 0.02], [0.27, -0.27, 0.06], [0.39, -0.385, 0.08], [0.48, -0.5, 0.09]], A: [[0.4, -0.165, 0], [0.62, -0.205, 0.01], [0.78, -0.235, 0.03], [0.91, -0.255, 0.06]], B: [[0.42, 0, 0], [0.67, 0, 0.01], [0.85, 0, 0.03], [0.99, 0, 0.06]], C: [[0.4, 0.155, 0], [0.59, 0.19, 0.01], [0.74, 0.215, 0.03], [0.85, 0.235, 0.05]] };
function turned(v) {   // v 0 = the back, 1 = the palm
  const a = (1 - v) * Math.PI, c = Math.cos(a), s = Math.sin(a), rot = (p) => [p[0], p[1] * c - p[2] * s * 0.9], o = { ...A.open, w: { ...A.open.w } };
  for (const f of ["T", "A", "B", "C"]) o[f] = OPEN[f].map(rot);
  const pm = PALM.map((p) => p.slice());
  for (const [i, j] of PAIR) { const m = (PALM[i][1] + PALM[j][1]) / 2 * c, q = (PALM[j][1] - PALM[i][1]) / 2, th = [0.115, 0.13, 0.125, 0.105][i], r = Math.hypot(q * c, th * s); pm[i][1] = m - r; pm[j][1] = m + r; }
  o.palm = pm; o.hol = HOL.map((p) => [p[0], p[1] * c - 0.07 * s, p[2]]); o.h = clamp(c * 1.6); o.c = c; o.grip = [0.42, 0]; return o;
}
add("open", { ...Object.fromEntries(Object.entries(OPEN).map(([f, v]) => [f, v.map((p) => [p[0], p[1]])])), grip: [0.42, 0] });
A.back = turned(0);
const FP_ = [[-0.06, -0.135], [0.1, -0.215], [0.26, -0.275], [0.43, -0.265], [0.52, 0], [0.44, 0.245], [0.28, 0.25], [0.11, 0.195], [-0.06, 0.135]];
const FW = { T: [0.13, 0.108, 0.09], A: [0.1, 0.1, 0.09], B: [0.102, 0.104, 0.094], C: [0.096, 0.094, 0.084] };
add("fist", { palm: FP_, h: 0, T: [[0.1, -0.14], [0.22, -0.235], [0.34, -0.2], [0.42, -0.08]], A: [[0.36, -0.17], [0.55, -0.175], [0.46, -0.165], [0.37, -0.155]], B: [[0.36, 0.01], [0.575, 0.012], [0.47, 0.012], [0.37, 0.012]], C: [[0.34, 0.165], [0.53, 0.175], [0.44, 0.17], [0.36, 0.165]], grip: [0.44, 0], w: FW });
add("knock", { ...A.fist, arm: -26, order: "ABCT", touch: [0.665, 0.03] });
add("grip", { palm: FP_, h: 0, T: [[0.1, -0.15], [0.23, -0.26], [0.37, -0.235], [0.46, -0.12]], A: [[0.4, -0.17], [0.58, -0.175], [0.47, -0.168], [0.36, -0.16]], B: [[0.4, 0.01], [0.605, 0.012], [0.48, 0.012], [0.355, 0.012]], C: [[0.38, 0.165], [0.56, 0.175], [0.46, 0.17], [0.35, 0.165]], grip: [0.46, 0], split: true, w: FW });
add("gripBack", { palm: FP_, h: 0, order: "TABC", T: [[0.16, -0.12], [0.32, -0.24], [0.46, -0.27], [0.58, -0.26]], A: [[0.34, -0.165], [0.52, -0.175], [0.58, -0.17], [0.62, -0.165]], B: [[0.36, 0.01], [0.55, 0.012], [0.61, 0.012], [0.655, 0.014]], C: [[0.34, 0.165], [0.5, 0.172], [0.56, 0.17], [0.6, 0.168]], grip: [0.44, 0], w: FW });
add("rim", { palm: [[-0.06, -0.13], [0.1, -0.19], [0.26, -0.25], [0.42, -0.25], [0.5, 0], [0.42, 0.24], [0.26, 0.24], [0.1, 0.18], [-0.06, 0.13]], h: 0, over: 1, T: [[0.14, -0.1], [0.28, -0.25], [0.42, -0.31], [0.55, -0.32]], A: [[0.36, -0.16], [0.52, -0.17], [0.65, -0.17], [0.76, -0.16]], B: [[0.38, 0.0], [0.55, 0.0], [0.7, 0.005], [0.82, 0.015]], C: [[0.36, 0.155], [0.51, 0.165], [0.63, 0.17], [0.73, 0.175]], grip: [0.54, 0] });
add("lay", { palm: [[-0.06, -0.13], [0.1, -0.19], [0.28, -0.245], [0.46, -0.24], [0.55, 0], [0.45, 0.22], [0.28, 0.225], [0.1, 0.175], [-0.06, 0.13]], h: 0, arm: 10, order: "TABC", T: [[0.14, -0.09], [0.3, -0.26], [0.44, -0.34], [0.57, -0.36]], A: [[0.4, -0.145], [0.62, -0.15], [0.77, -0.13], [0.89, -0.095]], B: [[0.42, 0.005], [0.66, 0.015], [0.82, 0.045], [0.94, 0.085]], C: [[0.4, 0.14], [0.58, 0.165], [0.71, 0.2], [0.81, 0.235]], grip: [0.45, 0.02] });
add("hang", { h: 0.25, arm: -8, T: [[0.12, -0.09], [0.29, -0.23], [0.43, -0.27], [0.56, -0.27]], A: [[0.4, -0.15], [0.61, -0.14], [0.74, -0.09], [0.82, -0.01]], B: [[0.41, 0.0], [0.62, 0.03], [0.75, 0.085], [0.82, 0.165]], C: [[0.38, 0.14], [0.55, 0.18], [0.65, 0.235], [0.7, 0.305]], grip: [0.6, 0.08] });
add("reach", { h: 0.8, T: [[0.12, -0.1], [0.27, -0.3], [0.42, -0.42], [0.57, -0.47]], A: [[0.4, -0.16], [0.62, -0.25], [0.79, -0.265], [0.93, -0.22]], B: [[0.42, 0.0], [0.68, -0.01], [0.86, 0.0], [1.0, 0.04]], C: [[0.4, 0.15], [0.6, 0.23], [0.75, 0.25], [0.87, 0.22]], grip: [0.7, -0.05] });
A.turn = A.back;
export const POSE_NAMES = Object.keys(A);
export const SIZE = { dead: 0.68, father: 0.71, nami: 0.47, gran: 0.62 };
// wy = broad, ww = thick lobes, lx = lobe length
const BUILD = { dead: { wy: 1, ww: 0.95, lx: 1.05 }, father: { wy: 1.07, ww: 1.01, lx: 1.05 }, nami: { wy: 1, ww: 1.08, lx: 0.88 }, gran: { wy: 1.07, ww: 1.12, lx: 0.95 } };
const FN = ["T", "A", "B", "C"], WR = 0.135;
export const wristHW = (who = "dead") => (SIZE[who] ?? 0.68) * WR * (BUILD[who] ?? BUILD.dead).wy;
const lp = (a, b, u) => a.map((p, i) => p[2] ? [...l2(p, b[i], u), 1] : l2(p, b[i], u));
function poseOf(n, o) {
  const get = (m, v) => { if (m === "turn") return turned(clamp(v ?? 0)); const a = A[m]; if (!a) throw new Error(`fy-hands: no pose "${m}" (have ${POSE_NAMES.join(", ")})`); return a; };
  const a = get(n, o.turn ?? (o.to ? 0 : o.u)), u = clamp(o.u ?? 0); if (!o.to || u <= 0) return a; const b = get(o.to, o.turnTo ?? 1); if (u >= 1) return b;
  const r = { order: u < 0.5 ? a.order : b.order, h: lerp(a.h, b.h, u), over: lerp(a.over ?? 0, b.over ?? 0, u), arm: lerp(a.arm, b.arm, u), palm: lp(a.palm, b.palm, u), hol: lp(a.hol, b.hol, u), grip: l2(a.grip, b.grip, u), split: a.split || b.split, touch: l2(touchOf(a), touchOf(b), u), c: lerp(a.c ?? 1, b.c ?? 1, u), w: {} };
  for (const f of FN) { r[f] = lp(a[f], b[f], u); r.w[f] = a.w[f].map((v, i) => lerp(v, b.w[f][i], u)); }
  return r;
}
const touchOf = (P) => P.touch ?? [Math.max(P.B[1][0], P.B[3][0]) + 0.09, 0.02];
export const natural = (n, side = 1, o = {}) => poseOf(n, o).arm * side;
const place = (o) => {
  const who = o.who ?? "dead", b = BUILD[who] ?? BUILD.dead, S = (SIZE[who] ?? 0.68) * (o.k ?? 200) * (o.size ?? 1), side = o.side ?? 1, a = (o.ang ?? 0) * D, c = Math.cos(a), s = Math.sin(a), X = o.x ?? 0, Y = o.y ?? 0;
  return { S, side, b, T: (p) => { const x = (p[0] > 0.42 ? 0.42 + (p[0] - 0.42) * b.lx : p[0]) * S, y = p[1] * S * side * b.wy; return p[2] === 1 ? [X + x * c - y * s, Y + x * s + y * c, 1] : [X + x * c - y * s, Y + x * s + y * c]; } };
};
export const tones = (who = "dead", o = {}) => o.tone ? o.tone : o.far ? { f: M["far" + o.far], s: mix(M["far" + o.far], M[`far${o.far}D`], 0.55), d: M[`far${o.far}D`], l: mix(M["far" + o.far], M.dskinL, 0.25), i: mix(M[`far${o.far}D`], M.fog, 0.15) }
  : who === "nami" ? { f: M.skin, s: mix(M.skin, M.skinS, 0.7), d: mix(M.skin, M.skinS, 0.55), l: M.skinL } : who === "gran" ? { f: M.gskin, s: mix(M.gskin, M.gskinS, 0.75), d: mix(M.gskin, M.gskinS, 0.65), l: M.gskinL }
  : { f: M.dskin, s: M.dskinS, d: mix(M.dskinS, M.dskinD, 0.7), l: M.dskinL };

// one barnacle: a small cone of plates with a dark slit
export function barnacle(x, y, r, { rot = 0, seed = 1, ink = E.ink, lw = 2 } = {}) {
  if (r < 1.2) return ""; const q = (g, m, sq = 1) => [x + Math.cos(g + rot) * r * m, y + Math.sin(g + rot) * r * m * sq], N = r > 9 ? 9 : 6;
  const o = path(Array.from({ length: N }, (_, i) => q(i / N * 6.283, 0.92 + 0.16 * hash(i * 3 + seed))));
  let s = `<path d="${o}" fill="${M.shell}" stroke="${ink}" stroke-width="${f1(lw * 2)}" paint-order="stroke"/>`;
  if (r > 5) s += P0(path([q(0.2, 0.95), q(1, 0.95), q(1.9, 0.95), q(2.7, 0.9), q(1.9, 0.62), q(1, 0.62)]), M.shellD);
  if (r > 9) { let d = ""; for (let i = 0; i < N; i++) { const g = (i + 0.5) / N * 6.283; d += `M${q(g, 0.94).map(f1).join(" ")}L${q(g, 0.5).map(f1).join(" ")}`; } s += `<path d="${d}" stroke="${mix(M.shellD, ink, 0.4)}" stroke-width="${f1(lw * 0.6)}" fill="none"/>` + P0(path([q(3.5, 0.86), q(4.2, 0.88), q(4.9, 0.84), q(4.2, 0.6)]), M.shellL); }
  return s + P0(path([[...q(0, 0.5), 1], q(1.2, 0.2), [...q(3.14, 0.5), 1], q(4.4, 0.2)]), ink);
}
export function hand(name, o = {}) {
  const P = poseOf(name, o), { S, side, b, T } = place(o), k = o.k ?? 200, who = o.who ?? "dead", dead = who === "dead" || who === "father", w = o.lw ?? lineW(k), slim = w * 0.4, X = o.x ?? 0, Y = o.y ?? 0, t = o.t ?? 0, seed = o.seed ?? 1, big = k >= 420, far = o.far ?? 0, wet = o.wet ?? (dead ? 1 : 0);
  const c = tones(who, o), INK = c.i ?? E.ink, L = unit(Array.isArray(o.light) ? o.light : [-0.45, -0.9]), hi = wet > 0 ? mix(c.l, "#ffffff", 0.45 * wet) : c.l;
  const fdeg = o.fdir ?? (o.ang ?? 0) + P.arm * side, fd = fdeg * D, fl = (o.fore ?? 0.14) * k, whw = WR * b.wy * S - slim;
  const tube = (pts, ws) => { const C = pts.map(T), W = ws.map((v) => Math.max(1, v * b.ww * S - slim)), n = W.length - 1; return { C, hw: (v) => { const i = Math.min(n - 1, Math.floor(v * n)); return lerp(W[i], W[i + 1], v * n - i); } }; };
  // A1 = root..joint, A2 = joint..tip, AL = the light of A2: it runs back over the joint while the lobe is straight, so no joint line shows
  const G = {}; for (const f of ["A", "B", "C"]) { const q = P[f], m = l2(q[0], q[1], 0.5), u1 = unit([q[1][0] - q[0][0], q[1][1] - q[0][1]]), u2 = unit([q[2][0] - q[1][0], q[2][1] - q[1][1]]), str = clamp(1.25 * (u1[0] * u2[0] + u1[1] * u2[1])), z = l2(q[1], q[0], 0.72 * str); G[f + 1] = tube([q[0], m, q[1]], [P.w[f][0], P.w[f][1]]); G[f + 2] = tube([q[1], q[2], q[3]], [P.w[f][1], P.w[f][2]]); G[f + "L"] = tube([z, q[1], q[2], q[3]], [P.w[f][1], P.w[f][1], lerp(P.w[f][1], P.w[f][2], 0.5), P.w[f][2]]); }
  G.T = tube(P.T, P.w.T);
  const q = (d, h = 0) => [X + Math.cos(fd) * d - Math.sin(fd) * h, Y + Math.sin(fd) * d + Math.cos(fd) * h], armW = (d) => whw + Math.max(0, -d) * 0.07;
  // palm and forearm = ONE outline
  const nA = fl > 0.45 * k ? 4 : 2, ds = Array.from({ length: nA }, (_, i) => -fl * (1 - i / nA)), sd = -side, body = [...ds.map((d, i) => i ? q(d, sd * armW(d)) : [...q(d, sd * armW(d)), 1]), q(0, sd * whw), ...P.palm.slice(1, 8).map(T), q(0, -sd * whw), ...ds.map((d, i) => i ? q(d, -sd * armW(d)) : [...q(d, -sd * armW(d)), 1]).reverse()], NB = body.length;
  const nor = (i) => { const a = body[Math.max(0, i - 1)], e = body[Math.min(NB - 1, i + 1)], u = unit([e[0] - a[0], e[1] - a[1]]); return [u[1] * side, -u[0] * side]; };
  for (let i = nA + 1; i < NB - nA - 1; i++) { const v = nor(i); body[i] = [body[i][0] - v[0] * slim, body[i][1] - v[1] * slim]; }
  const bodyD = path(body), bodyLit = path(body.map((p, i) => { const v = nor(i), e = Math.max(0, -(v[0] * L[0] + v[1] * L[1])), dp = i < nA + 1 || i > NB - nA - 2 ? 0.42 * whw : i > nA + 2 && i < NB - nA - 3 ? 0.035 * S : 0.075 * S; return p[2] ? [p[0] - v[0] * e * dp, p[1] - v[1] * e * dp, 1] : [p[0] - v[0] * e * dp, p[1] - v[1] * e * dp]; }));
  const out = (g, ex = 0) => path(tubePts(g.C, (v) => g.hw(v) + (typeof ex === "function" ? ex(v) : ex), { root: ex === 0 }));
  const lit = (g, q1 = dead ? 0.33 : 0.26, melt = 0, root = true) => { const h = g.hw(0.5) * q1, N = g.C.length - 1, m = (v) => melt ? ease((v - melt * 0.4) / melt) : 1; return path(tubePts(g.C.map((p, i) => [p[0] + L[0] * h * m(i / N), p[1] + L[1] * h * m(i / N)]), (v) => g.hw(v) - h * 1.02 * m(v), { root })); };
  const sheen = (g, a0, a1, ww = 0.26) => { if (k < 260 && (g === G.A2 || g === G.C2)) return ""; const N = g.C.length - 1, C = [a0, (a0 + a1) / 2, a1].map((v) => { const i = Math.min(N - 1, Math.floor(v * N)), p = l2(g.C[i], g.C[i + 1], v * N - i), u = unit([g.C[i + 1][0] - g.C[i][0], g.C[i + 1][1] - g.C[i][1]]), n1 = [u[1], -u[0]], z = n1[0] * L[0] + n1[1] * L[1], h = g.hw(v) * 0.52 * (z < 0 ? -1 : 1) * Math.min(1, 0.35 + Math.abs(z)); return [p[0] + n1[0] * h, p[1] + n1[1] * h]; }); return taperLine(C, g.hw(a1) * ww * (0.55 + 0.45 * wet), { col: hi, st: k < 260 ? 1 : 2, a: 0.45, b: 0.35 }); };
  const F2 = P.order.split(""), split = o.held || P.split, folded = P.A[3][0] < P.A[1][0], backUp = (P.c ?? 1) < 0;
  const hollow = () => { const H = P.hol.map(T), op = P.h < 0.98 ? ` opacity="${f1(P.h * 10) / 10}"` : ""; if (far) return P0(path(H), c.s, op);
    const m = (a, e, u) => l2(H[a], H[e], u), I = [H[0], H[1], H[2], H[3], m(4, 3, 0.4), m(5, 2, 0.5), m(6, 2, 0.52), m(7, 1, 0.55), m(8, 1, 0.5)];
    return `<g${op}>${P0(path(H), dead ? mix(c.s, c.f, 0.12) : mix(c.f, c.s, 0.62))}${P0(path(I), dead ? c.d : mix(c.s, c.d, 0.3))}</g>`; };
  const nicks = () => [["A", "B"], ["B", "C"]].map(([a, e]) => { const j = l2(G[a + 1].C[2], G[e + 1].C[2], 0.5), r = l2(G[a + 1].C[0], G[e + 1].C[0], 0.5); return taperLine([j, l2(j, r, 0.4), l2(j, r, 0.72)], w * 0.85, { a: 0, b: 0.8, col: INK, st: 1 }); }).join("");
  // what the sea left on them: a gaunt forearm, the tide line of dried salt, barnacles on the heel of the hand
  const marks = () => { let s = ""; const cc = P.c ?? 1, ac = clamp(Math.abs(cc) * 1.5 - 0.2), qs = (d, h) => q(d * S, h * side * S);
    if (fl > 0.2 * k) { const z = -fl / S; s += taperLine([qs(-0.05, 0.03), qs(z * 0.4, 0.055), qs(z * 0.85, 0.03)], 0.045 * S, { col: c.s, st: 2, a: 0.3, b: 0.4 }) + taperLine([qs(-0.07, -0.035), qs(z * 0.28, -0.03), qs(z * 0.55, -0.05)], 0.03 * S, { col: c.s, st: 2, a: 0.3, b: 0.5 }); if (big) s += taperLine([qs(-0.05, 0.045), qs(z * 0.4, 0.07), qs(z * 0.7, 0.05)], w * 0.45, { col: c.d, st: 2, a: 0.4, b: 0.5 }) + taperLine([qs(z * 0.45, -0.075), qs(z * 0.62, -0.05), qs(z * 0.8, -0.06)], w * 0.4, { col: c.d, st: 2, a: 0.4, b: 0.5 }); }
    if (big) for (let i = 0; i < 9; i++) { const x = i < 5 ? 0.04 + 0.4 * hash(i * 3.3 + seed) : -0.08 - hash(i * 2.7 + seed) * Math.max(0, fl / S - 0.15), y = (hash(i * 7.1 + seed) - 0.5) * (i < 5 ? 0.36 : 0.17), rr = (0.016 + 0.018 * hash(i * 5 + seed)) * S; if (x < 0 && fl < 0.2 * k) continue; const p = x < 0 ? q(x * S, y * S) : T([x, y * cc]); s += P0(path(Array.from({ length: 7 }, (_, j) => { const g = j / 7 * 6.283, m = rr * (0.7 + 0.6 * hash(j * 3 + i * 11 + seed)); return [p[0] + Math.cos(g + fd) * m * (x < 0 ? 1.7 : 1.1), p[1] + Math.sin(g + fd) * m]; })), mix(c.f, c.s, 0.55)); }
    if (big) { const sl = [[-0.015, -0.1], [0.02, -0.06], [0.03, -0.015], [0.045, 0.03], [0.045, 0.075], [0.065, 0.115]].map((p) => T([p[0], p[1] * (0.4 + 0.6 * ac)])); s += taperLine(sl, 0.011 * S, { col: M.shellL, st: 2, op: 0.55, a: 0.3, b: 0.3 }) + [[0.1, -0.02], [0.11, 0.06], [-0.03, 0.05], [0.13, 0.02], [-0.02, -0.03]].map((p, i) => { const z = T([p[0], p[1] * ac]); return `<circle cx="${f1(z[0])}" cy="${f1(z[1])}" r="${f1((0.006 + 0.004 * hash(i + seed)) * S)}" fill="${M.shellL}" opacity=".7"/>`; }).join(""); }
    for (const [x, y, r] of [[0.225, 0.165, 0.042], [0.145, 0.135, 0.033], [0.2, 0.1, 0.024]].slice(0, big ? 3 : k > 130 ? 2 : 0)) { const z = T([x, y * (folded ? 1.05 : cc >= 0 ? 0.55 + 0.45 * ac : -0.55 - 0.45 * ac)]); s += barnacle(z[0], z[1], r * S * ac * (big ? 1 : 1.15), { seed: seed + x * 50, lw: w * 0.42, ink: INK, rot: fd }); }
    return s; };
  const beads = () => [[0.33, 0.19, 1], [0.05, -0.06, 0.8], [0.27, -0.2, 0.7], [-0.16, 0.05, 1.1], [-0.1, -0.09, 0.7]].map(([x, y, z], i) => { if (-x * S > fl * 0.9) return ""; const p = x < 0 ? q(x * S, y * side * S) : T([x, y * (P.c ?? 1)]), r = 0.0125 * S * z; return P0(path([[p[0] - r, p[1]], [p[0], p[1] - r * 1.25], [p[0] + r, p[1]], [p[0], p[1] + r * 1.2]]), c.s) + `<circle cx="${f1(p[0] - r * 0.25)}" cy="${f1(p[1] - r * 0.3)}" r="${f1(r * 0.55)}" fill="${hi}"/>`; }).join("");
  const skinPalm = () => {
    const parts = ["A1", "B1", "C1", ...(split ? [] : ["A2", "B2", "C2", "T"])], dd = parts.map((f) => out(G[f]));
    const id = FY.uid("h"); let s = `<g fill="${INK}" stroke="${INK}" stroke-width="${f1(w * 2)}" stroke-linejoin="round"><path id="${id}b" d="${path(body, false)}"/><path id="${id}" d="${dd.join("")}"/></g><g fill="${c.s}"><use href="#${id}b"/><use href="#${id}"/></g>`;
    s += (folded || split ? P0(["A1", "B1", "C1"].map((f) => lit(G[f])).join(""), c.f) : "") + P0(bodyLit, c.f);
    if (!far && wet && fl > 0.05 * k) { const e = L[0] * -Math.sin(fd) + L[1] * Math.cos(fd) < 0 ? -1 : 1; s += taperLine([q(-fl * 0.95, e * armW(-fl) * 0.62), q(-fl * 0.5, e * armW(-fl * 0.5) * 0.66), q(-fl * 0.08, e * whw * 0.6)], whw * 0.13, { col: hi, st: 1, a: 0.3, b: 0.4 }); }
    if (dead && !o.plain && !far) s += marks();
    if (P.h > 0.02) s += hollow();
    return s + (folded ? "" : nicks()) + (big && wet > 0.3 && !far ? beads() : "");
  };
  const cold = (g) => { if (!dead || far || k < 140) return ""; const h = g.hw(1), a = g.C[g.C.length - 2], e = g.C[g.C.length - 1], u = unit([e[0] - a[0], e[1] - a[1]]), n1 = [-u[1], u[0]], z = (d, m) => [e[0] + u[0] * d * h + n1[0] * m * h, e[1] + u[1] * d * h + n1[1] * m * h]; return P0(path([[...z(-0.75, -0.96), 1], z(0.35, -0.9), z(0.95, 0), z(0.35, 0.9), [...z(-1.0, 0.98), 1], ...(k < 260 ? [z(-0.25, 0)] : [z(-0.15, 0.3), z(-0.35, -0.25)])]), mix(c.s, c.f, 0.25)); };
  const lobe2 = (f) => { const g = G[f + 2], ramp = (v) => split ? w : w * clamp((v - 0.05) * 3); return P0(path(tubePts(g.C, (v) => g.hw(v) + ramp(v), { root: folded })), INK) + P0(out(g), c.s) + P0(lit(G[f + "L"], dead ? 0.33 : 0.26, 0, true), c.f) + (folded ? "" : cold(g)) + (far ? "" : sheen(g, 0.15, 0.92)); };
  const thumb = () => { const g = G.T, z0 = P.order[0] === "T" || backUp ? 0.42 : 0.2, ramp = (v) => w * clamp((v - z0) * 3.2); return P0(path(tubePts(g.C, (v) => g.hw(v) + ramp(v) - (ramp(v) ? 0 : 1))), INK) + P0(path(tubePts(g.C, (v) => g.hw(v) - (v < z0 ? 1.5 : 0))), c.s) + P0(lit(g, 0.27, z0 + 0.1), c.f) + cold(g) + (far ? "" : sheen(g, 0.5, 0.94, 0.24)); };
  const front = () => F2.map((f) => f === "T" ? thumb() : lobe2(f)).join("");
  let under = "", over = "";
  let rimT = "", rimB = "";
  if (o.rim) { const R = o.rim, rw = clamp(0.014 * k, 2.5, 8), rs = (C) => taperLine(C, rw, { col: R.col, st: 2, op: R.a ?? 1, a: 0.25, b: 0.25 }), ok = body.map((_, i) => nor(i)[0] * R.side > 0.4 && i > 0 && i < NB - 1); let run = [], s = ""; const inn = (p, i) => { const v = nor(i); return [p[0] - v[0] * rw * 0.5, p[1] - v[1] * rw * 0.5]; };
    body.forEach((p, i) => { if (ok[i]) run.push(inn(p, i)); else { if (run.length > 2) s += rs(run); run = []; } }); if (run.length > 2) s += rs(run); rimB = s; s = "";
    const tubes = folded ? [] : [["A", G.A2], ["B", G.B2], ["C", G.C2], ["T", G.T]].sort((a, e) => R.side * (e[1].C[1][0] - a[1].C[1][0])).slice(0, 1);
    for (const [, g] of tubes) { const N = g.C.length - 1, E1 = g.C.map((p, i) => { const a = g.C[Math.max(0, i - 1)], e = g.C[Math.min(N, i + 1)], u = unit([e[0] - a[0], e[1] - a[1]]), n1 = u[1] * R.side > 0 ? [u[1], -u[0]] : [-u[1], u[0]], h = g.hw(i / N) - rw * 0.5; return Math.abs(u[1]) > 0.35 ? [p[0] + n1[0] * h, p[1] + n1[1] * h] : null; }).filter(Boolean); if (E1.length > 1) s += rs(E1); }
    rimT = s; }
  if (split) { under = skinPalm() + rimB; over = front() + rimT; } else over = skinPalm() + rimB + front() + rimT;
  const run = clamp(o.water ?? 0); if (run > 0.02) { const [streaks, threads] = running(run); if (split) under += streaks; else over += streaks; over += threads; }
  function running(u) {   // the sea runs off it: threads from every low point, drops under them, and streaks down the arm
    const col = mix(M.glint, M.sprayL, 0.35), low = [...["A", "B", "C"].map((f) => { const g = G[f + 2], p = g.C[2]; return [p[0], p[1] + g.hw(1) * 0.8, 1]; }), [G.T.C[3][0], G.T.C[3][1] + G.T.hw(1) * 0.8, 0.8], ...body.map((p, i) => [p, nor(i), i]).filter(([, v, i]) => v[1] > 0.72 && i > 0 && i < NB - 1).map(([p]) => [p[0], p[1], 1.25])]; let s = "";
    for (let i = low.length - 1; i >= 0; i--) if (low.some((p, j) => p && j !== i && Math.abs(p[0] - low[i][0]) < (folded ? 0.3 : 0.13) * S && p[1] > low[i][1] + 1)) low[i] = null;
    const upright = Math.sin((o.ang ?? 0) * D) < -0.5; low.forEach((p, i) => { if (!p || (upright && i < 4)) return; const z = hash(i * 3.7 + seed), W1 = 0.02 * S * p[2] * u * (0.7 + 0.6 * z), Ln = k * (0.1 + 0.3 * u * (0.5 + z)) * (0.85 + 0.15 * Math.sin(t * 7 + i * 2)), sw = (v) => Math.sin(v * 6 - t * 11 + i) * W1 * 0.45; s += taperLine([0, 0.25, 0.5, 0.75, 1].map((v) => [p[0] + sw(v) * v, p[1] - W1 + Ln * v]), W1 * 2, { col, st: 2, a: 0, b: 0.7 });
      for (let j = 0; j < 2; j++) { const v = (t * 1.5 + z * 3 + j * 0.5) % 1; s += drop(p[0] + (hash(i + j * 5) - 0.5) * W1 * 2, p[1] + Ln * 0.7 + v * v * k * 0.7, 0.013 * S * (0.7 + z) * Math.min(1, v * 6), v > 0.8 ? (1 - v) * 5 : 1); } });
    let z2 = ""; if (Math.abs(Math.sin(fd)) > 0.4 && fl > 0.08 * k) for (let i = 0; i < 4; i++) { const v = (t * (0.7 + 0.2 * hash(i)) + i * 0.31) % 1, h = (hash(i * 9 + seed) - 0.5) * 1.3 * whw, L0 = fl + 0.25 * S, d = (x) => 0.25 * S - L0 * clamp(x); if (Math.sin(fd) < 0) z2 += taperLine([d(v - 0.25), d(v - 0.1), d(v)].map((x, m) => q(x, h + Math.sin(x * 0.05 + i) * whw * 0.08 + m * 0.01)), 0.022 * S * u, { col: hi, st: 2, a: 0.6, b: 0.15 }); }
    return [z2, s];
  }
  const at = { wrist: [X, Y], palm: T([0.32, 0]), grip: T(P.grip.slice(0, 2)), thumb: G.T.C[3], tip: G.B2.C[2], touch: T(touchOf(P)), dir: fdeg, hw: whw + slim };
  if (o.cord ?? who === "father") { const z = typeof o.cord === "object" ? o.cord : {}, cc = cord({ x: X, y: Y, k, ang: fdeg, who, t, wet, seed, ...z }); if (split) under += cc.over; else over += cc.over; at.cord = cc.at; }
  if (o.owner) logHand({ owner: o.owner, wrist: [X, Y], tip: at.tip, grip: at.grip, pose: name, headH: k * 0.9, holds: o.holds, touch: o.touch, reach: o.reach, big: o.big ?? true, cover: o.cover, arm: o.arm });
  return { under, over, svg: under + over, at };
}
export function handAt(name, o) {
  const P = poseOf(name, o), { T } = place({ ...o, x: 0, y: 0 }), r = T({ tip: P.B[3], thumb: P.T[3], palm: [0.32, 0], touch: touchOf(P) }[o.by] ?? P.grip); return hand(name, { ...o, x: o.grip[0] - r[0], y: o.grip[1] - r[1] });
}
export function knockMove(t, times) {
  let lift = 1, hit = 0; const first = times[0], last = times[times.length - 1];
  if (t >= last) { lift = ease((t - last - 0.09) / 0.4) * 0.45; } else if (t < first) lift = t < first - 0.13 ? 0.7 + 0.3 * ease((t - first + 0.45) / 0.3) : 1 - ((t - first + 0.13) / 0.13) ** 2;
  else { let i = 0; while (times[i + 1] <= t) i++; const a = times[i], b = times[i + 1], up = a + 0.05, dn = b - 0.11; lift = t < up ? 0 : t < dn ? 0.8 * ease((t - up) / (dn - up)) : 0.8 * (1 - ((t - dn) / 0.11) ** 2); }
  for (const a of times) if (t >= a) hit = Math.max(hit, 1 - (t - a) / 0.15); return { lift: clamp(lift), hit: clamp(hit) };
}

// ---------- the red cord: a three-strand braid along a spine
export function braid(C, bw, { k = 400, phase = 0, wet = 0 } = {}) {
  const w = lineW(k) * 0.8, len = [0]; for (let i = 1; i < C.length; i++) len.push(len[i - 1] + Math.hypot(C[i][0] - C[i - 1][0], C[i][1] - C[i - 1][1]));
  const tot = len[len.length - 1], at = (d) => { let i = 1; while (i < len.length - 1 && len[i] < d) i++; const v = (d - len[i - 1]) / Math.max(1e-6, len[i] - len[i - 1]), a = C[i - 1], b = C[i], u = unit([b[0] - a[0], b[1] - a[1]]); return { p: l2(a, b, v), n: [-u[1], u[0]] }; };
  // three strands: each comes from one side, dives over the middle and under the next one
  const small = k < 300, h = bw * (k < 260 ? 1.8 : small ? 1.5 : 1.25), N = Math.max(2, Math.round(tot / h)), st = tot / N, pt = (d, e) => { const q = at(d); return [q.p[0] + q.n[0] * e * bw, q.p[1] + q.n[1] * e * bw]; }; let d1 = "", d2 = "";
  for (let i = -2; i < N + 1; i++) { const sd = (i + phase) & 1 ? 1 : -1, a = i * st, z = (u, e) => pt(a + st * u, sd * e); if (a + st * 1.9 < -bw * 0.5 || a > tot + bw * 0.3) continue;
    if (k < 260) { d1 += path([z(0.05, 0.6), z(0.9, 0.95), z(1.85, 0.25), [...z(1.95, -0.3), 1], z(0.8, 0.05)]); if (i % 2) d2 += path([z(0.5, 0.6), z(1.1, 0.62), z(1.4, 0.3)]); continue; }
    d1 += path([z(0.02, 0.5), z(0.45, 0.93), z(1.2, 0.9), z(1.85, 0.3), [...z(2.02, -0.34), 1], z(1.35, -0.22), z(0.7, 0.08)]);
    d2 += small ? path([z(0.5, 0.62), z(1.1, 0.62), z(1.55, 0.2), z(1.0, 0.36)]) : path([z(0.35, 0.62), z(0.9, 0.72), z(1.5, 0.34), z(1.72, 0), z(1.3, 0.26), z(0.8, 0.45)]); }
  const id = FY.uid("b"), tb = path(tubePts(C, () => bw, { root: true }));
  return `<clipPath id="${id}"><path d="${tb}"/></clipPath><path d="${tb}" fill="${M.cordD}" stroke="${E.ink}" stroke-width="${f1(w * 2)}" stroke-linejoin="round" paint-order="stroke"/><g clip-path="url(#${id})">${P0(d1, M.cord)}${P0(d2, M.cordL, ` opacity="${wet ? 0.9 : 0.65}"`)}</g>`;
}
const hangEnd = (p, len, dir, t, seed, drag, bw) => Array.from({ length: 6 }, (_, i) => { const u = i / 5, sw = Math.sin(t * 2.1 + seed * 1.9 - u * 1.5) * 0.09 + Math.sin(t * 3.7 + seed * 5.1 - u * 2) * 0.035, side = dir * (0.5 * (1 - u) + 0.12); return [p[0] + (side * u + sw * u) * len - drag[0] * u * u, p[1] + len * (u - 0.1 * Math.sin(u * Math.PI) * Math.abs(dir)) - drag[1] * u * u]; });
function tassel(C, bw, k, t, seed, wet) {
  const e = C[C.length - 1], p = C[C.length - 2], u = unit([e[0] - p[0], e[1] - p[1]]), n = [-u[1], u[0]], w = lineW(k) * 0.8, l = bw * 3.4, q = (a, b) => [e[0] + u[0] * a + n[0] * b, e[1] + u[1] * a + n[1] * b], z = Math.sin(t * 3 + seed) * bw * 0.18;
  const o = path([q(-bw * 0.2, -bw * 0.75), q(l * 0.5, -bw * 1.15 + z * 0.5), [...q(l * 0.98, -bw * 1.05 + z), 1], [...q(l * 0.86, -bw * 0.45 + z), 1], [...q(l * 1.06, -bw * 0.05 + z), 1], [...q(l * 0.88, bw * 0.4 + z), 1], [...q(l * 1.0, bw * 1.0 + z), 1], q(l * 0.5, bw * 1.1 + z * 0.5), q(-bw * 0.2, bw * 0.75)]);
  let s = `<path d="${o}" fill="${M.cord}" stroke="${E.ink}" stroke-width="${f1(w * 2)}" stroke-linejoin="round" paint-order="stroke"/>` + taperLine([q(l * 0.15, -bw * 0.2), q(l * 0.5, -bw * 0.35 + z * 0.5), q(l * 0.84, -bw * 0.45 + z)], bw * 0.34, { col: M.cordD, st: 1 }) + taperLine([q(l * 0.15, bw * 0.35), q(l * 0.5, bw * 0.4 + z * 0.5), q(l * 0.84, bw * 0.42 + z)], bw * 0.3, { col: M.cordD, st: 1 });
  s += `<path d="${path(tubePts([q(-bw * 0.35, -bw * 0.95), q(-bw * 0.1, 0), q(-bw * 0.35, bw * 0.95)], () => bw * 0.42, { root: true }))}" fill="${M.cordL}" stroke="${E.ink}" stroke-width="${f1(w * 1.6)}" paint-order="stroke"/>`;
  if (wet) { const v = ((t * 0.9 + seed * 0.37) % 1), a = q(l, z); s += drop(a[0], a[1] + v * v * k * 0.5, bw * 0.4 * (v < 0.15 ? v / 0.15 : 1), v > 0.8 ? (1 - v) * 5 : 1); }
  return s;
}
export const drop = (x, y, r, op = 1) => r < 0.6 ? "" : `<path d="M${f1(x)} ${f1(y - r * 1.9)}c${f1(r * 0.3)} ${f1(r * 0.9)} ${f1(r)} ${f1(r * 1.2)} ${f1(r)} ${f1(r * 1.9)}a${f1(r)} ${f1(r)} 0 0 1 ${f1(-2 * r)} 0c0 ${f1(-r * 0.7)} ${f1(r * 0.7)} ${f1(-r)} ${f1(r)} ${f1(-r * 1.9)}Z" fill="${M.glint}"${op < 1 ? ` opacity="${f1(op * 10) / 10}"` : ""}/>`;
function knot(x, y, r, ang, k) {
  const w = lineW(k) * 0.8, a = ang * D, c = Math.cos(a), s = Math.sin(a), q = (u, v) => [x + (u * c - v * s) * r, y + (u * s + v * c) * r], Q = (P) => P.map((p) => q(...p));
  const L = (P, dk, hl) => `<path d="${path(Q(P))}" fill="${M.cord}" stroke="${E.ink}" stroke-width="${f1(w * 2)}" paint-order="stroke" stroke-linejoin="round"/>` + dk.map((p) => taperLine(Q(p), r * 0.2, { col: M.cordD, st: 2, a: 0.3, b: 0.3 })).join("") + (k > 200 ? P0(path(Q(hl)), M.cordL) : "");
  return L([[-1.2, 0.1], [-0.95, -0.7], [-0.2, -0.95], [0.5, -0.5], [0.3, 0.2], [-0.4, 0.55], [-1, 0.6]], [[[-1.0, 0.25], [-0.5, -0.05], [0.1, -0.55]], [[-0.75, 0.5], [-0.25, 0.25], [0.2, -0.1]]], [[-0.9, -0.35], [-0.35, -0.75], [-0.1, -0.7], [-0.55, -0.35]])
    + L([[1.15, -0.25], [1.05, 0.55], [0.35, 0.98], [-0.4, 0.8], [-0.45, 0.2], [0.2, -0.3], [0.8, -0.6]], [[[0.95, -0.2], [0.45, 0.15], [-0.15, 0.6]], [[1.0, 0.25], [0.55, 0.5], [0.15, 0.82]]], [[0.15, -0.1], [0.6, -0.42], [0.75, -0.38], [0.3, 0.02]]);
}
export function cord(o = {}) {
  const k = o.k ?? 400, who = o.who ?? "father", x = o.x ?? 0, y = o.y ?? 0, a = (o.ang ?? 0) * D, t = o.t ?? 0, seed = o.seed ?? 1, hw = (o.hw ?? wristHW(who)) * k, bw = (o.bw ?? (who === "nami" ? 0.03 : 0.036)) * k, drag = o.drag ?? [0, 0], wet = o.wet ?? 1, back = o.at ?? 0.075;
  const q = (d, h) => [x + Math.cos(a) * d - Math.sin(a) * h, y + Math.sin(a) * d + Math.cos(a) * h], r = hw + bw * 0.45;
  const wrap = (d, sk, bow) => sample([q((d - sk) * k, -r), q((d - sk * 0.5 + bow) * k, -r * 0.55), q((d + bow * 1.25) * k, 0), q((d + sk * 0.5 + bow) * k, r * 0.55), q((d + sk) * k, r)], 3);
  const w1 = wrap(-back - bw * 1.75 / k, 0.012, -0.012), w2 = wrap(-back + bw * 0.05 / k, -0.014, -0.012);
  const bx = Math.sin(a) > 0 ? 1 : -1, tn = o.turn, kp = q((-back - 0.03) * k, tn === undefined ? r * 0.42 * (Math.cos(a) >= 0 ? 1 : -1) : r * 1.05 * Math.sin(tn * Math.PI / 2)), kr = bw * 1.5, L = (who === "nami" ? 0.24 : 0.3) * k;
  const under = `<path d="${path(tubePts([q((-back - 0.03) * k, -r - bw * 0.2), q((-back - 0.05) * k, 0), q((-back - 0.03) * k, r + bw * 0.2)], () => bw * 1.4))}" fill="${M.cordD}"/>`;
  if (o.half) { const id = FY.uid("c"); return { under: "", over: `<clipPath id="${id}"><path d="${path([q(-0.4 * k, -r * 1.8), q(0.2 * k, -r * 1.8), q(0.1 * k, r * 0.1), q(-0.3 * k, r * 0.3)])}"/></clipPath><g clip-path="url(#${id})">${braid(w1, bw, { k, wet })}${braid(w2, bw, { k, phase: 1, wet })}</g>`, at: { knot: kp }, get svg() { return this.over; } }; }
  const es = o.ends ?? [hangEnd(kp, L, -0.5, t, seed, drag, bw), hangEnd(kp, L * 1.18, 0.45, t, seed + 3, drag, bw)];
  const w3 = o.three ? braid(wrap(-back + bw * 1.85 / k, 0.01, -0.012), bw, { k, wet }) : "", hid = tn !== undefined && Math.abs(tn) > 0.97;
  const over = w3 + braid(w1, bw, { k, wet }) + braid(w2, bw, { k, phase: 1, wet }) + es.map((C, i) => braid(sample(C, 1), bw * 0.72, { k, phase: i, wet }) + tassel(C, bw * 0.72, k, t, seed + i, wet)).join("") + (hid ? "" : knot(kp[0], kp[1], kr * (tn === undefined ? 1 : 0.72 + 0.28 * Math.cos(tn * Math.PI / 2)), (o.ang ?? 0) + 90, k));
  return { under, over, svg: under + over, at: { knot: kp, a: es[0][es[0].length - 1], b: es[1][es[1].length - 1] } };
}
export function cordOnHandle(o = {}) {
  const k = o.k ?? 400, turn = clamp(o.turn ?? 0, -1, 1), hw = o.hw ?? 0.05; return cord({ who: "father", at: 0, three: true, ...o, turn, hw, bw: 0.034, k });
}
// ---------- sleeve ends
export function sleeveEnd(o = {}) {
  const k = o.k ?? 300, who = o.who ?? "dead", a = (o.ang ?? -90) * D, W = (o.w ?? wristHW(who) * 1.75) * k, len = (o.len ?? 0.3) * k, seed = o.seed ?? 1, t = o.t ?? 0, w = o.lw ?? lineW(k), fz = o.fog ?? 0, fg = (c) => fz ? mix(c, M.fog, fz) : c, ink = fg(E.ink), q = (d, h) => [(o.x ?? 0) + Math.cos(a) * d - Math.sin(a) * h, (o.y ?? 0) + Math.sin(a) * d + Math.cos(a) * h];
  const c = (who === "nami" ? [M.jacketL, M.jacket, M.jacketD] : who === "gran" ? [M.greenL, M.green, M.greenD] : o.far ? [M["far" + o.far + "D"], M["far" + o.far + "D"], M["far" + o.far + "D"]] : [M.robeL, M.robe, M.robeD]).map(fg), st = ` stroke="${ink}" stroke-width="${f1(w * 2)}" stroke-linejoin="round" paint-order="stroke"`, torn = who === "dead", big = k > 170;
  // hem = the edge towards the hand: torn teeth for the dead, clean for the living
  const N = torn ? 7 : 4, hem = Array.from({ length: N * 2 + 1 }, (_, i) => { const u = i / (N * 2), z = lerp(-1, 1, u), bow = -(1 - z * z) * 0.045 * k; return torn ? [...q(bow + (i % 2 ? 0.045 : -0.035) * k * (0.5 + hash(i * 3 + seed)), z * W), 1] : q(bow, z * W); });
  const bk = Array.from({ length: 9 }, (_, i) => { const z = lerp(1, -1, i / 8); return [...q((1 - z * z) * 0.05 * k + (torn ? (i % 2 ? 0.03 : -0.01) * k : 0), z * W), 1]; }), flare = o.flare ?? 1.25, dn = [q(-len * 0.45, W * 1.08), [...q(-len, W * flare), 1], [...q(-len, -W * flare), 1], q(-len * 0.45, -W * 1.06)];
  const back = `<path d="${path([...bk, q(-0.08 * k, -W * 0.8), q(-0.08 * k, W * 0.8)])}" fill="${mix(c[2], ink, 0.35)}"${st}/>`;
  let f = `<path d="${path([...hem.map((p, i) => i === 0 || i === hem.length - 1 ? [p[0], p[1], 1] : p), ...dn])}" fill="${c[1]}"${st}/>`;
  f += P0(path([[...q(-0.03 * k, W * 0.98), 1], q(-0.06 * k, W * 0.45), q(-len * 0.5, W * 0.35), [...q(-len, W * 0.5), 1], [...q(-len, W * flare * 0.97), 1], q(-len * 0.45, W * 1.05)]), c[2]);
  f += taperLine([q(-0.1 * k, -W * 0.62), q(-len * 0.55, -W * 0.5), q(-len * 0.95, -W * 0.7)], w * 1.1, { col: c[2], st: 1, b: 0.4 }) + taperLine([q(-0.12 * k, -W * 0.1), q(-len * 0.6, 0), q(-len * 0.95, -W * 0.05)], w * 1.2, { col: c[2], st: 1, b: 0.4 }) + taperLine([q(-0.07 * k, -W * 0.82), q(-len * 0.5, -W * 0.84), q(-len * 0.9, -W * 0.98)], w * 1.3, { col: c[0], st: 1, a: 0.4, b: 0.4 });
  if (torn && big) { f += taperLine([q(-0.05 * k, W * 0.2), q(-0.12 * k, W * 0.26), q(-0.17 * k, W * 0.18)], w * 1.4, { col: ink, a: 0, b: 0.7 }); for (let i = 0; i < 4; i++) f += taperLine([q(-len * 0.45 + i * 0.035 * k, -W * (0.38 - i * 0.12)), q(-len * 0.45 + (i * 0.035 + 0.02) * k, -W * (0.3 - i * 0.12))], w * 0.7, { col: fg(M.stitch), st: 1 });
    for (const [i, z] of [[2, 0.1], [9, 0.6]]) { const v = (t * 0.7 + z) % 1; f += drop(hem[i][0], hem[i][1] + v * v * k * 0.35, 0.013 * k * Math.min(1, v * 5), v > 0.8 ? (1 - v) * 5 : 1); } }
  if (!torn) { const roll = who === "nami" ? 0.11 : 0.075, rl = [...hem.map((p) => p.slice(0, 2)), ...Array.from({ length: 9 }, (_, i) => { const z = lerp(1.06, -1.06, i / 8); return q(-(1 - z * z) * 0.045 * k - roll * k, z * W); })].map((p, i) => i === 0 || i === hem.length - 1 || i === hem.length || i === hem.length + 8 ? [...p, 1] : p); f += `<path d="${path(rl)}" fill="${c[0]}"${st}/>` + P0(path([[...q(0, W), 1], q(-0.03 * k, W * 0.55), q(-roll * k - 0.02 * k, W * 0.5), [...q(-roll * k, W * 1.04), 1]]), c[1]); }
  return { back, front: f };
}
