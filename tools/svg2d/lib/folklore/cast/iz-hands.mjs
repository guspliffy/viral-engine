// Izanami: SIMPLE HANDS for the living (him, her; not the hag), bare forearms, soft wide sleeves, the red cord, and the drawing tools of the bodies (A3, 22 Dec 2026). Mechanics from dul-hands.
// Truth: Jonny, four times: one rounded mitten + one clear thumb, two short notches at the finger tips; no separate fingers, knuckles, nails.
// ============================== USAGE ==============================
//   import * as HA from "./iz-hands.mjs";   colours come from IZ.M: IZ.mood() first. Positions screen px, k = px per hh.
//   HA.limb(pose, { from: [x, y] SHOULDER, to: [x, y] WRIST  (or grip: [x, y]: the pose's grip point lands exactly there), bend 1 | -1 (elbow side, fixed per shot), side 1 | -1 (hand mirrored: -1 works toward screen left),
//        ang (hand angle; left out = the hand goes on naturally from the forearm), k, size "man" | "woman", sleeve "tunic" | "robe" | "bare", cord true, u, to2 (pose to blend to), owner, light, held (svg between fingers and thumb), ... all of arm() and hand() })
//        -> { svg, under (forearm + mitten + cord), over (thumb), sleeve, at: { wrist, tip, thumb, grip, elbow }, sil (outline d, for a rim), dir }.   THE EASY WAY: arm + hand in one call. Something held: under + thing + over + sleeve.
//   HA.hand(pose, { x, y (WRIST), ang (deg; 0 = works toward screen right, thumb up), side 1 | -1, k, size, cord: true (red cord + bow, >= 12 px; cordW px, bow false), u, to (blend: { to: "fist", u: 0.4 }), fore: arm().fore (bare forearm, ONE silhouette with the hand) | fdir (deg, only a stub), w (line px), skin { f, s, l }, held, rim true, light })
//        -> { svg, under, over, at: { wrist, tip, thumb, grip }, sil }.     HA.handAt(pose, { grip: [x, y], ... }) = the grip point lands on [x, y].
//   Poses (HA.HANDS): rest (lap) | relax | hang (use ang 90) | open (palm up, takes something) | offer (palm up, arm out: shots 27, 34) | cradle (round another's hand) | kissHold (round the hand at his lips) | clasp (two hands meet) | fist (round a tooth) | pinch (thumb + tips: grip = the pinched point) |
//        feel (in the hair) | lift (cups a ball: grip = the ball's MIDDLE) | pull (caught, wrist strains) | reach | push (flat on rock, fingers up from the forearm) | brace (flat on the floor, forearm from above) | palm (flat, seen from the back) | cover (over a mouth, sleeve before a face)
//   HA.clasp(lower, upper, u 0..1) = two hand() / limb() results as one hold: lower.under, upper, then lower's thumb over it (u >= 0.5).
//   HA.arm({ from, to, bend, k, size, sleeve, cuffAt 0..1 (where the sleeve ends on the forearm: tunic 0.45, robe 0.72), drop (hh the open cuff hangs down: tunic 0.14, robe 0.42), sway (hh, lag of the cuff), cloth { f, d, l, p }, l: [upper, fore] hh, root: [dx, dy] (from the shoulder toward the neck), band true, sprig true, owner })
//        -> { svg (sleeve), wrist (softly clamped to the reach), elbow, dir, fore (give it to hand()), sil }.   Draw the HAND FIRST, then the sleeve.
//   HA.cordBand(x, y, dir deg, halfWidth px, k, { bow, w }) the red cord alone.   HA.comma(x, y, r, deg, fill, { ink }) a magatama.   HA.sprig(points, r, col) a leaf sprig along a line.
//   Tools: path sample tubePts ink taperLine mixc f1 lineW cloth SIZE natural wristFor smooth orient
// Pure functions: no state, no random.
// ===================================================================
import * as IZ from "../../legend-iz-look.mjs";
import { logArm, logHand } from "../../limbs.mjs";
const { M, E, clamp, lerp } = IZ, D = Math.PI / 180;
export const mixc = IZ.mix;
export const smooth = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
export const f1 = (v) => { const q = Math.round(v * 10) / 10; return Object.is(q, -0) ? "0" : q.toString().replace(/^(-?)0\./, "$1."); };

// ---------- drawing tools (screen px). A curve through hand-typed points; [x, y, 1] = a cut corner
export function path(P, closed = true) {
  const N = P.length, last = closed ? N : N - 1, at = (i) => P[closed ? (i + N) % N : clamp(i, 0, N - 1)];
  const tan = (i, dir) => { const p = at(i), a = at(i - 1), b = at(i + 1), q = p[2] ? (dir > 0 ? [b[0] - p[0], b[1] - p[1]] : [p[0] - a[0], p[1] - a[1]]) : [b[0] - a[0], b[1] - a[1]], l = Math.hypot(q[0], q[1]) || 1; return [q[0] / l, q[1] / l]; };
  const r1 = (v) => Math.round(v * 10) / 10, g = (v) => { const q = f1(v); return q[0] === "-" ? q : " " + q; }; let cx = r1(P[0][0]), cy = r1(P[0][1]), d = `M${cx} ${cy}`;
  for (let i = 0; i < last; i++) {
    const a = at(i), b = at(i + 1), L = Math.hypot(b[0] - a[0], b[1] - a[1]) * 0.34, t0 = tan(i, 1), t1 = tan(i + 1, -1), ex = r1(b[0]), ey = r1(b[1]);
    d += "c" + (g(a[0] + t0[0] * L - cx) + g(a[1] + t0[1] * L - cy) + g(b[0] - t1[0] * L - cx) + g(b[1] - t1[1] * L - cy) + g(ex - cx) + g(ey - cy)).trimStart(); cx = ex; cy = ey;
  }
  return d + (closed ? "Z" : "");
}
export function sample(P, st = 4) {
  const N = P.length, out = []; if (N < 2) return P;
  const at = (i) => i < 0 ? [2 * P[0][0] - P[1][0], 2 * P[0][1] - P[1][1]] : i >= N ? [2 * P[N - 1][0] - P[N - 2][0], 2 * P[N - 1][1] - P[N - 2][1]] : P[i];
  for (let i = 0; i < N - 1; i++) { const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2); for (let j = 0; j < st; j++) { const u = j / st, u2 = u * u, u3 = u2 * u; out.push([0, 1].map((q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * u + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * u2 + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * u3))); } }
  out.push(P[N - 1].slice(0, 2)); return out;
}
export function tubePts(C, w, { tip = true, root = false } = {}) {
  const N = C.length, L = [], R = []; let a = 0;
  for (let i = 0; i < N; i++) { const p = C[Math.max(0, i - 1)], q = C[Math.min(N - 1, i + 1)]; a = Math.atan2(q[1] - p[1], q[0] - p[0]); const h = w(i / (N - 1)), s = Math.sin(a), c = Math.cos(a); L.push([C[i][0] + s * h, C[i][1] - c * h]); R.push([C[i][0] - s * h, C[i][1] + c * h]); }
  const cap = (p, an, h) => [-0.75, 0, 0.75].map((v) => [p[0] + Math.cos(an + v) * h, p[1] + Math.sin(an + v) * h]), a0 = Math.atan2(C[1][1] - C[0][1], C[1][0] - C[0][0]) + Math.PI;
  return [...L, ...(tip ? cap(C[N - 1], a, w(1)) : []), ...R.reverse(), ...(root ? cap(C[0], a0, w(0)) : [])];
}
// every outline the same way round, so two joined shapes never cut a hole into each other
export function orient(P) { let a = 0; for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length]; a += p[0] * q[1] - q[0] * p[1]; } return a < 0 ? P.slice().reverse() : P; }
// the ink: one even stroke, a second one pushed down right, so the line swells there
export function ink(d, w, { col = E.ink, swell = 0.2 } = {}) {
  const a = `fill="none" stroke="${col}" stroke-width="${f1(w)}" stroke-linejoin="round" stroke-linecap="round"`; if (!swell || w < 3) return `<path d="${d}" ${a}/>`;
  const id = IZ.uid("i"), o = f1(w * swell); return `<path id="${id}" d="${d}" ${a}/><use href="#${id}" x="${o}" y="${o}"/>`;
}
export function taperLine(P, w, { col = E.ink, a = 0.12, b = 0.12, op = 1 } = {}) {
  const C = sample(P, 3); return `<path d="${path(tubePts(C, (s) => w / 2 * Math.max(0.12, Math.min(1, a > 0 ? 0.12 + s / a / 2.2 : 1, b > 0 ? 0.12 + (1 - s) / b / 2.2 : 1)), { tip: false }))}" fill="${col}"${op < 1 ? ` opacity="${f1(op * 10) / 10}"` : ""}/>`;
}
export const lineW = (k) => Math.max(3.5, 0.0185 * k);
export const cloth = { tunic: () => ({ f: M.tunic, d: M.tunicD, l: M.tunicL, p: M.tunicPat }), robe: () => ({ f: M.robe, d: M.robeD, l: M.robeL, p: M.robePat }) };
const lerp2 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
function cutLoop(L) {   // a line that crosses itself: the loop is cut off, the crossing becomes a clean corner
  for (let i = 0; i < L.length - 3; i++) for (let j = L.length - 2; j > i + 1; j--) {
    const [a, b, c, d] = [L[i], L[i + 1], L[j], L[j + 1]], r = [b[0] - a[0], b[1] - a[1]], q = [d[0] - c[0], d[1] - c[1]], z = r[0] * q[1] - r[1] * q[0]; if (Math.abs(z) < 1e-6) continue;
    const u = ((c[0] - a[0]) * q[1] - (c[1] - a[1]) * q[0]) / z, v = ((c[0] - a[0]) * r[1] - (c[1] - a[1]) * r[0]) / z; if (u < 0 || u > 1 || v < 0 || v > 1) continue;
    const p = [a[0] + r[0] * u, a[1] + r[1] * u, 1]; return { L: [...L.slice(0, i + 1), p, ...L.slice(j + 1)], at: p };
  }
  return { L, at: null };
}

// ---------- the poses. Units: 1 = wrist to finger tips of a flat hand; wrist 0,0; the hand points right, thumb up.
// m = the mitten, 12 points from the wrist's thumb side round the tips (index 6 = tip) to the wrist's other side; t = thumb centre line; tw = its half widths; n = two notches at the tips; arm = natural forearm direction (deg)
const A = {};
const N0 = [[[1.0, -0.045], [0.93, -0.05], [0.85, -0.05]], [[0.985, 0.075], [0.92, 0.07], [0.85, 0.065]]];
const add = (name, o) => { A[name] = { arm: 0, n: N0, tw: [0.125, 0.098], ...o }; };
add("relax", { m: [[0, -0.16], [0.16, -0.2], [0.36, -0.245], [0.58, -0.25], [0.8, -0.21], [0.95, -0.11], [1.0, 0.03], [0.94, 0.15], [0.77, 0.22], [0.5, 0.24], [0.24, 0.21], [0, 0.16]], t: [[0.12, -0.07], [0.28, -0.2], [0.42, -0.31], [0.57, -0.36]], grip: [0.55, 0] });
add("hang", { m: [[0, -0.155], [0.16, -0.19], [0.36, -0.225], [0.58, -0.215], [0.78, -0.155], [0.92, -0.04], [0.965, 0.085], [0.9, 0.19], [0.74, 0.235], [0.5, 0.235], [0.24, 0.205], [0, 0.155]], t: [[0.12, -0.06], [0.29, -0.17], [0.45, -0.22], [0.61, -0.19]], n: [[[0.96, 0.02], [0.89, 0.005], [0.82, -0.005]], [[0.945, 0.135], [0.875, 0.11], [0.81, 0.095]]], grip: [0.55, 0.05] });
add("rest", { m: [[0, -0.16], [0.16, -0.2], [0.36, -0.24], [0.58, -0.22], [0.78, -0.13], [0.92, 0.0], [0.955, 0.13], [0.87, 0.22], [0.7, 0.245], [0.48, 0.23], [0.22, 0.2], [0, 0.16]], t: [[0.12, -0.08], [0.3, -0.21], [0.47, -0.26], [0.63, -0.2]], n: [[[0.95, 0.06], [0.89, 0.035], [0.82, 0.02]], [[0.93, 0.17], [0.86, 0.14], [0.8, 0.12]]], grip: [0.6, 0.1], arm: 12 });
add("open", { m: [[0, -0.15], [0.16, -0.165], [0.36, -0.14], [0.58, -0.125], [0.8, -0.165], [0.96, -0.2], [1.045, -0.11], [0.98, 0.035], [0.8, 0.15], [0.52, 0.205], [0.24, 0.195], [0, 0.155]], t: [[0.14, -0.05], [0.27, -0.21], [0.39, -0.33], [0.53, -0.4]], n: [[[1.045, -0.115], [0.965, -0.095], [0.88, -0.075]], [[1.0, 0.0], [0.925, 0.0], [0.85, 0.015]]], grip: [0.56, -0.12], arm: -6 });
add("offer", { m: [[0, -0.15], [0.16, -0.175], [0.36, -0.175], [0.6, -0.17], [0.84, -0.155], [1.02, -0.115], [1.085, -0.015], [1.02, 0.085], [0.84, 0.155], [0.54, 0.205], [0.25, 0.195], [0, 0.155]], t: [[0.13, -0.05], [0.28, -0.22], [0.42, -0.33], [0.58, -0.37]], n: [[[1.075, -0.05], [0.985, -0.05], [0.9, -0.045]], [[1.05, 0.05], [0.965, 0.045], [0.885, 0.045]]], grip: [0.62, -0.08], arm: -8 });
add("palm", { m: [[0, -0.16], [0.16, -0.22], [0.36, -0.29], [0.6, -0.305], [0.84, -0.26], [1.0, -0.14], [1.045, 0.02], [0.985, 0.17], [0.82, 0.265], [0.54, 0.285], [0.25, 0.235], [0, 0.16]], t: [[0.12, -0.08], [0.27, -0.27], [0.38, -0.42], [0.5, -0.55]], n: [[[1.03, -0.05], [0.94, -0.055], [0.85, -0.055]], [[1.015, 0.09], [0.93, 0.08], [0.85, 0.075]]], grip: [0.58, 0], arm: 0 });
add("push", { m: [[0, -0.165], [0.15, -0.235], [0.35, -0.3], [0.6, -0.315], [0.83, -0.265], [0.985, -0.14], [1.025, 0.025], [0.965, 0.18], [0.8, 0.27], [0.53, 0.29], [0.24, 0.24], [0, 0.165]], t: [[0.12, -0.08], [0.25, -0.28], [0.33, -0.44], [0.42, -0.58]], n: [[[1.01, -0.05], [0.92, -0.055], [0.83, -0.055]], [[0.995, 0.095], [0.91, 0.085], [0.83, 0.08]]], grip: [0.5, 0], arm: 34 });
add("reach", { m: [[0, -0.155], [0.17, -0.2], [0.38, -0.25], [0.62, -0.255], [0.86, -0.215], [1.03, -0.125], [1.085, 0.01], [1.02, 0.125], [0.84, 0.195], [0.54, 0.225], [0.25, 0.205], [0, 0.155]], t: [[0.12, -0.07], [0.3, -0.25], [0.45, -0.38], [0.62, -0.47]], n: [[[1.07, -0.045], [0.98, -0.05], [0.89, -0.05]], [[1.05, 0.075], [0.96, 0.07], [0.88, 0.065]]], grip: [0.66, 0], arm: -4 });
add("cover", { m: [[0, -0.16], [0.16, -0.2], [0.36, -0.235], [0.6, -0.235], [0.83, -0.19], [0.98, -0.09], [1.02, 0.03], [0.96, 0.145], [0.8, 0.21], [0.52, 0.23], [0.24, 0.205], [0, 0.16]], t: [[0.12, -0.09], [0.3, -0.24], [0.48, -0.31], [0.66, -0.3]], grip: [0.66, 0.0], arm: -28 });
add("feel", { m: [[0, -0.16], [0.17, -0.225], [0.37, -0.25], [0.57, -0.21], [0.74, -0.11], [0.87, 0.03], [0.9, 0.17], [0.81, 0.25], [0.65, 0.25], [0.44, 0.24], [0.21, 0.21], [0, 0.16]], t: [[0.12, -0.05], [0.29, -0.09], [0.45, -0.02], [0.58, 0.11]], tw: [0.12, 0.095], n: [[[0.905, 0.12], [0.835, 0.075], [0.76, 0.04]], [[0.865, 0.215], [0.795, 0.17], [0.725, 0.135]]], grip: [0.74, 0.2], arm: -24 });
add("cradle", { m: [[0, -0.16], [0.15, -0.23], [0.34, -0.29], [0.55, -0.285], [0.74, -0.215], [0.87, -0.09], [0.89, 0.05], [0.81, 0.175], [0.65, 0.25], [0.43, 0.27], [0.2, 0.215], [0, 0.16]], t: [[0.12, -0.09], [0.27, -0.26], [0.42, -0.37], [0.58, -0.4]], n: [[[0.895, 0.01], [0.815, 0.01], [0.735, 0.005]], [[0.855, 0.13], [0.775, 0.115], [0.7, 0.105]]], grip: [0.52, -0.02], arm: -14 });
add("kissHold", { m: [[0, -0.16], [0.15, -0.235], [0.34, -0.3], [0.56, -0.305], [0.76, -0.235], [0.9, -0.1], [0.925, 0.05], [0.845, 0.18], [0.68, 0.255], [0.46, 0.265], [0.22, 0.21], [0, 0.16]], t: [[0.13, -0.1], [0.26, -0.27], [0.4, -0.4], [0.56, -0.47]], n: [[[0.93, 0.0], [0.845, 0.0], [0.755, -0.005]], [[0.885, 0.13], [0.8, 0.12], [0.72, 0.105]]], grip: [0.55, -0.04], arm: -16 });
add("clasp", { m: [[0, -0.16], [0.15, -0.21], [0.34, -0.25], [0.55, -0.245], [0.73, -0.19], [0.855, -0.08], [0.875, 0.045], [0.805, 0.155], [0.65, 0.225], [0.44, 0.245], [0.21, 0.21], [0, 0.16]], t: [[0.13, -0.09], [0.3, -0.21], [0.46, -0.23], [0.62, -0.15]], n: [[[0.875, 0.015], [0.8, 0.015], [0.725, 0.01]], [[0.84, 0.12], [0.765, 0.11], [0.695, 0.1]]], grip: [0.5, 0.0], arm: 0 });
add("fist", { m: [[0, -0.16], [0.12, -0.235], [0.28, -0.315], [0.46, -0.325], [0.64, -0.265], [0.74, -0.13], [0.77, 0.03], [0.72, 0.185], [0.575, 0.295], [0.36, 0.315], [0.16, 0.25], [0, 0.16]], t: [[0.14, -0.12], [0.28, -0.17], [0.41, -0.14], [0.52, -0.05]], tw: [0.13, 0.105], n: [[[0.77, 0.06], [0.69, 0.065], [0.61, 0.06]], [[0.72, 0.185], [0.645, 0.17], [0.57, 0.16]]], grip: [0.44, -0.3], arm: -10 });
add("pinch", { m: [[0, -0.16], [0.14, -0.2], [0.3, -0.225], [0.5, -0.205], [0.7, -0.16], [0.86, -0.1], [0.92, 0.0], [0.85, 0.12], [0.67, 0.21], [0.45, 0.25], [0.21, 0.22], [0, 0.16]], t: [[0.12, -0.1], [0.32, -0.27], [0.55, -0.31], [0.79, -0.18]], tw: [0.12, 0.088], n: [[[0.9, 0.055], [0.825, 0.04], [0.75, 0.025]], [[0.81, 0.15], [0.74, 0.125], [0.67, 0.105]]], grip: [0.9, -0.13], arm: 0 });
add("lift", { m: [[0, -0.16], [0.16, -0.185], [0.35, -0.11], [0.57, -0.05], [0.77, -0.135], [0.91, -0.33], [1.035, -0.345], [1.06, -0.15], [0.93, 0.07], [0.61, 0.21], [0.26, 0.215], [0, 0.16]], t: [[0.13, -0.08], [0.24, -0.26], [0.33, -0.42], [0.45, -0.55]], n: [[[1.07, -0.22], [0.99, -0.18], [0.92, -0.12]], [[1.02, -0.06], [0.94, -0.035], [0.87, 0.01]]], grip: [0.6, -0.45], arm: -10 });
add("pull", { m: [[0, -0.155], [0.15, -0.215], [0.33, -0.28], [0.54, -0.29], [0.73, -0.265], [0.86, -0.18], [0.89, -0.045], [0.84, 0.11], [0.7, 0.22], [0.46, 0.265], [0.21, 0.215], [0, 0.155]], t: [[0.12, -0.09], [0.24, -0.29], [0.33, -0.45], [0.46, -0.57]], n: [[[0.895, -0.09], [0.815, -0.085], [0.735, -0.075]], [[0.875, 0.045], [0.795, 0.04], [0.715, 0.035]]], grip: [0.5, 0], arm: 18 });
add("brace", { m: [[0, -0.15], [0.17, -0.16], [0.36, -0.14], [0.58, -0.09], [0.8, -0.045], [0.96, 0.005], [1.01, 0.085], [0.94, 0.15], [0.76, 0.165], [0.5, 0.17], [0.2, 0.175], [-0.02, 0.15]], t: [[0.1, -0.03], [0.25, 0.02], [0.4, 0.08], [0.54, 0.12]], tw: [0.12, 0.09], n: [[[1.0, 0.06], [0.93, 0.04], [0.86, 0.03]], [[0.97, 0.125], [0.9, 0.105], [0.83, 0.095]]], grip: [0.5, 0.17], arm: 66 });
export const HANDS = A;
export const SIZE = { man: 0.6, woman: 0.55 };
const SLIM = { man: 1, woman: 0.88 };
const L2 = (a, b, u) => a.map((p, i) => [lerp(p[0], b[i][0], u), lerp(p[1], b[i][1], u)]);
function poseOf(name, to, u) {
  const a = A[name]; if (!a) throw new Error(`iz-hands: no pose "${name}" (have ${Object.keys(A).join(", ")})`); if (!to || !u) return a;
  const b = A[to]; if (!b) throw new Error(`iz-hands: no pose "${to}"`); if (u >= 1) return b;
  return { arm: lerp(a.arm, b.arm, u), m: L2(a.m, b.m, u), t: L2(a.t, b.t, u), n: a.n.map((q, i) => L2(q, b.n[i], u)), tw: [lerp(a.tw[0], b.tw[0], u), lerp(a.tw[1], b.tw[1], u)], grip: L2([a.grip], [b.grip], u)[0] };
}
export const natural = (name, o = {}) => { const v = poseOf(name, o.to, clamp(o.u ?? 0)).arm; return (o.side ?? 1) > 0 ? v : 180 - v; };
export const skinOf = (size = "man") => size === "woman" ? { f: M.wskin, s: M.wskinS, l: M.wskinL } : { f: M.skin, s: M.skinS, l: M.skinL };

export function cordBand(x, y, dir, h, k, o = {}) {
  const w = o.w ?? Math.max(12, 0.042 * k), a = dir * D, f = [Math.cos(a), Math.sin(a)], q = [-f[1], f[0]], P = (u, v) => [x + f[0] * u + q[0] * v, y + f[1] * u + q[1] * v], lw = Math.max(2.5, w * 0.2), b = w * 0.1;
  const L = [P(b * -1, -h * 1.05), P(w * 0.3, 0), P(-b, h * 1.05)], st = (c, ww) => `<path d="${path(L, false)}" fill="none" stroke="${c}" stroke-width="${f1(ww)}" stroke-linecap="round"/>`;
  let r = st(E.ink, w + lw * 2) + st(M.cordD, w) + `<g transform="translate(${f1(-f[0] * w * 0.1)} ${f1(-f[1] * w * 0.1)})">${st(M.cord, w * 0.78)}</g>`;
  if (o.bow !== false) {   // a small bow on the side that looks at us: two loops, two ends
    const s = w * 0.74, B = (u, v) => P(w * 0.25 + u * s, -h * 0.25 + v * s), loop = (g) => path([B(0, 0), B(0.65, g * 0.42), B(1.0, g * 1.05), B(0.42, g * 1.35), B(-0.1, g * 0.75)]), end = (g) => path([B(0, 0), B(-0.75, g * 0.55), B(-1.45, g * 0.75)], false);
    r += [-1, 1].map((g) => `<path d="${end(g)}" fill="none" stroke="${E.ink}" stroke-width="${f1(s * 0.42 + lw * 2)}" stroke-linecap="round"/><path d="${end(g)}" fill="none" stroke="${M.cord}" stroke-width="${f1(s * 0.42)}" stroke-linecap="round"/>`).join("");
    r += [-1, 1].map((g) => `<path d="${loop(g)}" fill="${M.cord}" stroke="${E.ink}" stroke-width="${f1(lw)}" stroke-linejoin="round"/>`).join("") + `<path d="${path([B(0.42, -0.2), B(0.42, 0.2), B(-0.25, 0.26), B(-0.25, -0.26)])}" fill="${M.cordD}" stroke="${E.ink}" stroke-width="${f1(lw * 0.8)}"/>`;
  }
  return r;
}

export function hand(name, o = {}) {
  const P = poseOf(name, o.to, clamp(o.u ?? 0)), k = o.k ?? 200, S = (SIZE[o.size ?? "man"]) * k * (o.scale ?? 1), side = o.side ?? 1, ang = (o.ang ?? 0) * D, sk = o.skin ?? skinOf(o.size), w = o.w ?? lineW(k), X = o.x ?? 0, Y = o.y ?? 0, cs = Math.cos(ang), sn = Math.sin(ang);
  const T = (p) => { const x = p[0] * S * side, y = p[1] * S * SLIM[o.size ?? "man"]; return [X + x * cs - y * sn, Y + x * sn + y * cs]; };
  const line = `stroke="${E.ink}" stroke-width="${f1(w * 2)}" stroke-linejoin="round" stroke-linecap="round" fill="${E.ink}"`, m = P.m.map(T), md = path(orient(m)), id = IZ.uid("h");
  // the bare forearm and the hand are ONE silhouette: both inked first, both filled after
  const F = o.fore, fd = F ? Math.atan2(F.wrist[1] - F.elbow[1], F.wrist[0] - F.elbow[0]) : (o.fdir ?? (side > 0 ? P.arm : 180 - P.arm) + (o.ang ?? 0)) * D, len = F ? Math.hypot(F.wrist[0] - F.elbow[0], F.wrist[1] - F.elbow[1]) : (o.stub ?? 0.3) * S, q = (v, s = 0) => [X + Math.cos(fd) * v - Math.sin(fd) * s, Y + Math.sin(fd) * v + Math.cos(fd) * s];
  const sl = SLIM[o.size ?? "man"], wr = 0.155 * S * sl, el = 0.225 * S * sl, fw = (u) => F ? (u < 0.45 ? lerp(el * 0.94, el, Math.sin(u / 0.45 * Math.PI / 2)) : lerp(el, wr, smooth((u - 0.45) / 0.5))) : lerp(0.17 * S, wr, u), C = Array.from({ length: F ? 9 : 4 }, (_, i) => q(lerp(-len, 0.1 * S, i / (F ? 8 : 3)))), stub = path(orient(tubePts(C, fw))), noS = o.noStub && !F;
  const lt = o.light?.from ? Math.sign(o.light.from[0] - X) || 1 : o.lt ?? 1, ly = o.light?.from && o.light.from[1] > Y ? 1 : -1, tone = mixc(sk.f, sk.s, 0.62), ox = f1(0.045 * S * lt), oy = f1(0.075 * S * ly);
  let under = o.rim ? `<path d="${md}${noS ? "" : stub}" fill="${E.rimBlue}" stroke="${E.rimBlue}" stroke-width="${f1(w * 2)}" stroke-linejoin="round" transform="translate(${f1(-w * 0.55)} ${f1(-w * 0.55)})"/>` : "";
  under += `<clipPath id="${id}c"><path id="${id}" d="${md}${noS ? "" : stub}"/></clipPath><use href="#${id}" ${line}/><use href="#${id}" fill="${tone}"/><g clip-path="url(#${id}c)"><use href="#${id}" x="${ox}" y="${oy}" fill="${sk.f}"/></g>`;
  if (S > 34) for (const l of P.n) under += taperLine(l.map(T), w * 0.62, { a: 0, b: 0.6 });
  if (o.cord) { const c = q(-0.17 * S); under += cordBand(c[0], c[1], fd / D, fw(1 - (0.17 * S) / (len + 0.1 * S)) + w * 0.6, k * (SIZE[o.size ?? "man"] / 0.6), { bow: o.bow, w: o.cordW }); }
  // the thumb: ink that thins toward the root, so it grows out of the hand
  const tC = sample(P.t.map(T), 4), tw = (s) => lerp(P.tw[0], P.tw[1], s) * S * sl, over = `<path d="${path(tubePts(tC.slice(2), (v) => { const u = lerp(2 / 12, 1, v); return tw(u) + w * clamp((u - 0.2) * 3.2) - (u < 0.2 ? 1 : 0); }))}" fill="${E.ink}"/><path d="${path(tubePts(tC, (s) => tw(s) * (s < 0.1 ? 0.7 : 1), { root: true }))}" fill="${sk.f}"/>` +
    `<path d="${path(tubePts(tC.slice(4), (s) => tw(0.4 + s * 0.6) * 0.45 * Math.sin(Math.PI * clamp(0.15 + s * 0.8))).map(([x, y]) => [x - 0.03 * S * lt, y - 0.045 * S * ly]))}" fill="${sk.s}" opacity=".35"/>`;
  const at = { wrist: [X, Y], tip: T(P.m[6]), thumb: T(P.t[3]), grip: T(P.grip) };
  if (o.owner) logHand({ owner: o.owner, edge: o.edge, wrist: at.wrist, tip: at.tip, grip: at.grip, pose: name, headH: k, holds: o.holds, touch: o.touch, reach: o.reach, cover: o.cover });
  return { svg: under + (o.held ?? "") + over, under, over, at, sil: md + (noS ? "" : stub) };
}
export function wristFor(name, o) { const P = poseOf(name, o.to, clamp(o.u ?? 0)), S = SIZE[o.size ?? "man"] * (o.k ?? 200) * (o.scale ?? 1), a = (o.ang ?? 0) * D, x = P.grip[0] * S * (o.side ?? 1), y = P.grip[1] * S * SLIM[o.size ?? "man"]; return [o.grip[0] - (x * Math.cos(a) - y * Math.sin(a)), o.grip[1] - (x * Math.sin(a) + y * Math.cos(a))]; }
export function handAt(name, o) { const [x, y] = wristFor(name, o); return hand(name, { ...o, x, y }); }
export const clasp = (lower, upper, u = 1) => lower.under + upper.under + (u >= 0.5 ? upper.over + lower.over : lower.over + upper.over) + (lower.sleeve ?? "") + (upper.sleeve ?? "");

// ---------- patterns with love
export function comma(x, y, r, deg, fill, o = {}) {
  const a = deg * D, T = (p) => [x + (p[0] * Math.cos(a) - p[1] * Math.sin(a)) * r, y + (p[0] * Math.sin(a) + p[1] * Math.cos(a)) * r, ...p.slice(2)], d = path([[0, -1], [0.72, -0.72], [1, 0], [0.82, 0.78], [0.18, 1.5], [-0.72, 1.86], [-0.2, 1.1], [-0.14, 0.86], [-0.78, 0.55], [-1, -0.05], [-0.7, -0.74]].map(T));
  return `<path d="${d}" fill="${fill}"${o.ink ? ` stroke="${E.ink}" stroke-width="${f1(o.ink)}" stroke-linejoin="round"` : ""}/>` + (o.hole ? `<circle cx="${f1(T([0, -0.12])[0])}" cy="${f1(T([0, -0.12])[1])}" r="${f1(r * 0.27)}" fill="${o.hole}"/>` : "") + (o.lit ? `<path d="${path([[-0.72, -0.15], [-0.45, -0.62], [0, -0.78], [-0.36, -0.42]].map(T))}" fill="${o.lit}"/>` : "");
}
export function sprig(P, r, col, o = {}) {   // a stem with leaf pairs along it, one leaf at the top
  const C = sample(P, 6), N = C.length - 1, num = o.n ?? 5; let d = "";
  const leaf = (p, a, s) => { const c = Math.cos(a), n = Math.sin(a), q = (u, v) => [p[0] + c * u * s - n * v * s, p[1] + n * u * s + c * v * s]; return path([[...q(0.05, 0), 1], q(0.55, -0.3), [...q(1.25, 0), 1], q(0.55, 0.3)]); };
  for (let i = 0; i < num; i++) { const j = Math.round((0.12 + 0.76 * i / Math.max(1, num - 1)) * N), p = C[j], q = C[Math.min(N, j + 1)], b = C[Math.max(0, j - 1)], a = Math.atan2(q[1] - b[1], q[0] - b[0]); d += leaf(p, a - 0.85, r) + leaf(p, a + 0.85, r); }
  { const a = Math.atan2(C[N][1] - C[N - 1][1], C[N][0] - C[N - 1][0]); d += leaf(C[N], a, r); }
  return `<path d="${d}" fill="${col}"/>` + taperLine(P, r * 0.22, { col, a: 0, b: 0 });
}

// ---------- the sleeve: ONE soft tube along a rounded elbow, open and wide at the cuff, its lower side hangs; the inner side never folds over itself
export const REACH = { man: [1.02, 0.9], woman: [0.94, 0.84] };
const KIND = { tunic: { w: [0.2, 0.2, 0.205, 0.24], cuffAt: 0.45, drop: 0.16 }, robe: { w: [0.18, 0.2, 0.24, 0.31], cuffAt: 0.72, drop: 0.5 }, bare: { w: [0.15, 0.14, 0.12, 0.1], cuffAt: 0.1, drop: 0 } };
export function arm(o) {
  const k = o.k, size = o.size ?? "man", K = KIND[o.sleeve ?? "tunic"], cuffAt = o.cuffAt ?? K.cuffAt, drop = (o.drop ?? K.drop) * k, [l1, l2] = (o.l ?? REACH[size]).map((v) => v * k), S = o.from; let W = o.to.slice(0, 2), dx = W[0] - S[0], dy = W[1] - S[1], d = Math.hypot(dx, dy) || 1;
  const max = (l1 + l2) * 0.995, soft = max * 0.95; if (d > soft) { const e = soft + (max - soft) * (1 - Math.exp(-(d - soft) / (max - soft))); W = [S[0] + dx / d * e, S[1] + dy / d * e]; dx = W[0] - S[0]; dy = W[1] - S[1]; d = e; }
  const near = Math.max(d, Math.abs(l1 - l2) + 0.1 * k), ca = clamp((l1 * l1 + near * near - l2 * l2) / (2 * l1 * near), -1, 1), a = Math.atan2(dy, dx) + (o.bend ?? 1) * Math.acos(ca);
  const El = o.elbow ?? [S[0] + Math.cos(a) * l1, S[1] + Math.sin(a) * l1], w = o.lw ?? lineW(k), ws = (o.widths ?? K.w).map((v) => v * k * (o.w ?? 1) * (size === "woman" ? 0.92 : 1)), c = o.cloth ?? cloth[o.sleeve === "robe" ? "robe" : "tunic"]();
  const fa = Math.atan2(W[1] - El[1], W[0] - El[0]), ua = Math.atan2(El[1] - S[1], El[0] - S[0]), f = [Math.cos(fa), Math.sin(fa)], n = [-f[1], f[0]], C1 = lerp2(El, W, cuffAt), sway = o.sway ?? 0;
  const r = 0.44, a0 = lerp2(El, S, r * Math.min(1, cuffAt + 0.35)), a1 = lerp2(El, C1, 0.55), C = [];
  const rt = o.root, s1 = rt ? lerp2(S, a0, 0.5) : S; let nR = 0;   // root: the sleeve starts inside the shoulder line and turns down over the shoulder in one curve
  if (rt) { const r0 = [S[0] + rt[0], S[1] + rt[1]], r1 = lerp2(r0, S, 0.3); C.push(r0); for (let i = 0; i <= 6; i++) { const u = i / 6; C.push([0, 1].map((q) => (1 - u) ** 2 * r1[q] + 2 * u * (1 - u) * S[q] + u * u * s1[q])); } nR = C.length; }
  for (let i = rt ? 1 : 0; i < 6; i++) C.push(lerp2(s1, a0, i / 6)); const iE = C.length + 5; for (let i = 0; i <= 10; i++) { const u = i / 10; C.push([0, 1].map((q) => (1 - u) ** 2 * a0[q] + 2 * u * (1 - u) * El[q] + u * u * a1[q])); } for (let i = 1; i <= 6; i++) C.push(lerp2(a1, C1, i / 6));
  const N = C.length, sOf = (i) => clamp((i - nR) / (N - 1 - nR)), H = (i) => { const v = sOf(i) * 3, j = Math.min(2, Math.floor(v)), e = v - j; return lerp(ws[j], ws[j + 1], e * e * (3 - 2 * e)); }, side = [[], []];
  for (let i = 0; i < N; i++) {
    const p = C[Math.max(0, i - 1)], q = C[Math.min(N - 1, i + 1)], t = Math.atan2(q[1] - p[1], q[0] - p[0]), x1 = C[i][0] - p[0], y1 = C[i][1] - p[1], x2 = q[0] - C[i][0], y2 = q[1] - C[i][1], cr = x1 * y2 - y1 * x2, R = i && i < N - 1 && Math.abs(cr) > 1e-3 ? Math.hypot(x1, y1) * Math.hypot(x2, y2) * Math.hypot(q[0] - p[0], q[1] - p[1]) / (2 * Math.abs(cr)) : 1e9, dr = Math.pow(sOf(i), 2.2) * drop;
    for (const s of [0, 1]) { const sg = s ? 1 : -1, nn = [-Math.sin(t) * sg, Math.cos(t) * sg], h = H(i), hh = Math.sign(cr) === sg ? Math.min(h, R * 0.92) : h, g = Math.max(0, nn[1]) * dr, pt = [C[i][0] + nn[0] * hh + sway * k * Math.pow(sOf(i), 2) * Math.max(0, nn[1]), C[i][1] + nn[1] * hh + g], L = side[s], z = L[L.length - 1]; if (!z || i === N - 1 || Math.hypot(pt[0] - z[0], pt[1] - z[1]) > 0.045 * k) L.push(pt); }
  }
  const fore = { elbow: lerp2(El, W, Math.min(0.32, cuffAt * 0.65)), wrist: W, dir: fa / D };
  const log = () => { if (o.owner) logArm({ owner: o.owner, shoulder: S, elbow: El, wrist: W, k: 1, headH: k, headW: 0.8 * k, handLen: SIZE[size] * k, sleeveW: 2 * ws[0], cuff: C1, glove: C1 /* the bare forearm starts under the cuff and is one silhouette with the hand */, side: o.side ?? true, holding: !!o.holding, edge: o.edge, fore: o.fore ?? 1 }); };
  const q0 = cutLoop(side[0]), q1 = cutLoop(side[1]), Lf = q0.L, Rt = q1.L, corner = q0.at ?? q1.at, e0 = Lf[Lf.length - 1], e1 = Rt[Rt.length - 1], cu = [lerp(e0[0], e1[0], 0.5) + f[0] * 0.03 * k, lerp(e0[1], e1[1], 0.5) + f[1] * 0.03 * k]; Lf[Lf.length - 1] = [...e0, 1]; Rt[Rt.length - 1] = [...e1, 1];
  const u0 = [Math.cos(ua), Math.sin(ua)], root = rt ? [S[0] + rt[0] * 1.1, S[1] + rt[1] * 1.1] : [S[0] - u0[0] * 0.05 * k, S[1] - u0[1] * 0.05 * k], rev = Rt.slice().reverse(), body = [[...Lf[0], 1], ...Lf.slice(1), cu, ...rev.slice(0, -1), [...Rt[0], 1], root], trim = (L, on) => { if (!on || on < 0.02) return L; let l = 0, i = 1; const want = (Math.hypot(rt[0], rt[1]) * 0.75 + ws[0] * (o.pit ?? 0.55)) * on; for (; i < L.length - 4 && l < want; i++) l += Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1]); return L.slice(i - 1); },
    lowL = rt && Lf[0][1] > Rt[0][1], hang = clamp((Math.sin(ua) - 0.5) / 0.4), nr = o.face, LfI = trim(Lf, rt && (nr ? Math.max(0.34, nr > 0 ? 1.7 * hang : 1 - hang) : +lowL)), RtI = trim(Rt, rt && (nr ? Math.max(0.34, nr > 0 ? 1 - hang : 1.7 * hang) : +!lowL)), open = [...LfI, cu, ...RtI.slice().reverse()], id = IZ.uid("a"), lt = o.light?.from ? Math.sign(o.light.from[0] - S[0]) || 1 : o.lt ?? 1;
  const bend = Math.abs(((fa - ua) / D + 540) % 360 - 180), inn = Math.sign(Math.sin(fa - ua)) || 1, m = [-Math.cos(ua) + Math.cos(fa), -Math.sin(ua) + Math.sin(fa)], ml = Math.hypot(m[0], m[1]) || 1, nn = [m[0] / ml, m[1] / ml], mid = C[iE], hE = ws[2];
  // the cuff border: a pale band with dots between two lines, parallel to the cuff's edge; b(v, u) = v hh back from the cuff, u 0..1 across it
  const near2 = (L, v) => { let l = 0, i = L.length - 1; for (; i > 1 && l < v; i--) l += Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1]); return L[i]; }, bd = (v, u) => { const p = near2(Lf, v * k), q = near2(Rt, v * k), x = lerp(p[0], q[0], u), y = lerp(p[1], q[1], u), b = 0.03 * k * 4 * u * (1 - u); return [x + f[0] * b, y + f[1] * b]; }, U5 = [-0.06, 0.25, 0.5, 0.75, 1.06];
  let ins = `<use href="#${id}" x="${f1(0.05 * k * lt)}" y="${f1(-0.05 * k)}" fill="${c.f}"/>` + (rt ? `<circle cx="${f1(S[0] + rt[0])}" cy="${f1(S[1] + rt[1])}" r="${f1(ws[0] * 1.02)}" fill="${c.f}"/>` : "");
  if (o.sprig !== false && (o.sleeve ?? "tunic") === "tunic") { const p0 = lerp2(S, El, 0.3), p2 = lerp2(S, El, 0.86), off = ws[1] * 0.12; ins += sprig([p2, lerp2(p0, p2, 0.5), p0].map((p) => [p[0] - Math.sin(ua) * off, p[1] + Math.cos(ua) * off]), 0.066 * k, c.p, { n: 5 }); }
  if (o.inside) ins += o.inside({ S, El, W, f, n, u0, k, C1, band: bd });
  if (o.band !== false && drop + ws[3] > 0.1 * k) { ins += `<path d="${path([...U5.map((u) => bd(0.05, u)), ...U5.slice().reverse().map((u) => bd(0.17, u))])}" fill="${c.l}"/>` + taperLine(U5.map((u) => bd(0.05, u)), w * 0.55, { col: c.p, a: 0, b: 0 }) + taperLine(U5.map((u) => bd(0.17, u)), w * 0.55, { col: c.p, a: 0, b: 0 }); const nd = Math.max(4, Math.round(Math.hypot(e0[0] - e1[0], e0[1] - e1[1]) / (0.085 * k))); for (let i = 0; i < nd; i++) { const p = bd(0.11, (i + 0.5) / nd); ins += `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(0.021 * k)}" fill="${c.p}"/>`; } }
  const art = (pts, line, nm) => { const base = `<defs><path id="${nm}" d="${path(pts)}"/></defs><clipPath id="${nm}c"><use href="#${nm}"/></clipPath><use href="#${nm}" fill="${mixc(c.f, c.d, 0.7)}"/><g clip-path="url(#${nm}c)">` + ins.replaceAll("#" + id, "#" + nm);
    return base + (o.light?.kind === "flame" ? `<path d="${path(pts)}M-9000,-9000H9000V9000H-9000Z" fill-rule="evenodd" transform="translate(${f1(-0.05 * k * lt)} ${f1(-0.015 * k)})" fill="${c.l}" opacity=".7"/>` : "") + `</g>` + line.map((l) => ink(path(l, false), w)).join(""); };
  log();
  // the dark inside of the open cuff, behind the forearm: give it to the painter before the hand
  const mouth = `<path d="${path([[...e0, 1], cu, [...e1, 1], [lerp(e0[0], e1[0], 0.5) - f[0] * 0.05 * k, lerp(e0[1], e1[1], 0.5) - f[1] * 0.05 * k]])}" fill="${mixc(c.d, E.ink, 0.5)}"/>`;
  let s;
  if (bend > 84) {   // a tight fold: the forearm lies over the upper arm
    const [A0, B0] = side.map((L) => { const C = L.slice(); C[C.length - 1] = [...C[C.length - 1].slice(0, 2), 1]; return C; }), cut = (L) => { let b = 0; L.forEach((p, i) => { if (Math.hypot(p[0] - El[0], p[1] - El[1]) < Math.hypot(L[b][0] - El[0], L[b][1] - El[1])) b = i; }); return Math.max(1, Math.min(L.length - 3, b)); }, iL = cut(A0), iR = cut(B0), outL = Math.hypot(A0[iL][0] - mid[0] - nn[0] * hE, A0[iL][1] - mid[1] - nn[1] * hE) > Math.hypot(B0[iR][0] - mid[0] - nn[0] * hE, B0[iR][1] - mid[1] - nn[1] * hE);
    const tl = (L, T0) => Math.max(0, L.length - T0.length), sL = Math.min(iL - 1, tl(Lf, LfI)), sR = Math.min(iR - 1, tl(Rt, RtI));
    s = art([[...A0[0], 1], ...A0.slice(1, iL + 2), ...B0.slice(0, iR + 2).reverse().slice(0, -1), [...B0[0], 1], root], [A0.slice(sL, iL + 1), B0.slice(sR, iR + 1)].filter((l) => l.length > 1), id, true) + art([...A0.slice(iL - 1), cu, ...B0.slice(iR - 1).reverse()], [[...A0.slice(outL ? iL - 1 : iL), cu, ...B0.slice(outL ? iR : iR - 1).reverse()]], id + "f");
  } else s = art(body, [open], id);
  if (bend > 26 && bend <= 84) {   // two cloth folds that start at the inner corner
    const i0 = corner ?? [mid[0] + nn[0] * hE * 0.96, mid[1] + nn[1] * hE * 0.96], g = clamp((bend - 26) / 40), q = (x, y) => [i0[0] - nn[0] * x * hE - nn[1] * y * hE * inn, i0[1] - nn[1] * x * hE + nn[0] * y * hE * inn];
    s += taperLine([q(-0.04, 0), q(0.3 * g, -0.12), q(0.72 * g, -0.42)], w * 0.72, { a: 0, b: 0.7 }) + taperLine([q(0.18, 0.12), q(0.42 * g, 0.3), q(0.62 * g, 0.62)], w * 0.6, { col: mixc(c.d, E.ink, 0.35), a: 0.3, b: 0.7 });
  }
  if (o.sleeve === "bare") s = "";
  return { svg: s, mouth: o.sleeve === "bare" ? "" : mouth, wrist: W, elbow: El, dir: fa / D, udir: ua / D, fore, sil: path(body) };
}

// arm + hand in one call: the hand's angle follows the forearm when ang is left out
export function limb(pose, o) {
  const hs = { ...o, to: o.to2, u: o.u, size: o.size ?? "man" }, nat = natural(pose, hs); let ang = o.ang ?? 0, A1 = null, W = o.to;
  const solve = () => { if (o.grip) W = wristFor(pose, { ...hs, ang, grip: o.grip }); return arm({ ...o, to: W, owner: null }); };
  for (let i = 0; i < (o.ang === undefined ? 6 : 1); i++) { A1 = solve(); if (o.ang === undefined) { const e = ((A1.dir - nat - ang + 540) % 360) - 180; ang += e * (o.grip ? 0.7 : 1); } }
  A1 = o.grip || o.ang === undefined ? (o.grip && (W = wristFor(pose, { ...hs, ang, grip: o.grip })), arm({ ...o, to: W })) : arm({ ...o, to: W });
  const h = hand(pose, { ...hs, x: A1.wrist[0], y: A1.wrist[1], ang, fore: A1.fore });
  return { svg: A1.mouth + h.under + (o.held ?? "") + h.over + A1.svg, under: A1.mouth + h.under, over: h.over, sleeve: A1.svg, at: { ...h.at, elbow: A1.elbow }, sil: h.sil + A1.sil, dir: A1.dir, ang };
}
