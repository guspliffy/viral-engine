// La Tunda: SIMPLE MITTEN HANDS, soft arms, the SHRIMP and the puppets' drawing tools (K2, 22 Dec 2026). Truth: key-I1 (offer, chin, hair) for the gestures; the hands themselves are plain mittens (Jonny): one silhouette + a thumb.
// ============================== USAGE ==============================
//   import { hand, handAt, wristFor, natural, arm, limb, shrimp, HANDS, SIZE, REACH, lineW, bothHands } from "./tunda-hands.mjs";     pure functions; TL.mood() first, TL.resetIds() once per svg document
//   limb({ from: [x, y] shoulder, to: [x, y] (wrist wish) OR hand.grip, k (px per hh of the OWNER), size "child" | "woman" | "man" | "elder", bend 1 | -1 (elbow side, fixed per shot), skin (a TL.C.* / TL.person() colour),
//          sleeve: SLEEVE (below) | null, hand: { pose, side 1 | -1, ang?, grip?: [x, y] (the pose's grip point lands EXACTLY here), by?, u + to (blend to another pose), stroke, bendMax 50 }, l?: [upper, fore] hh, lt, owner, w })
//      -> { arm: svg, under: svg, over: svg, hand: svg (= under + over), at (see hand), elbow, wrist, dir, miss (px the grip missed because the arm was too short: must be 0) }
//      ORDER: arm, under, the held thing, over (over includes the cuff).   A held thing: draw it between under and over with its centre on at.grip.
//   arm({ from, to, bend, elbow?, k, size, l, w, lt, skin, sleeve, rootInk false (true = a line round the shoulder end too), owner }) -> { svg, patch (the cuff: goes over the hand), wrist, elbow, dir, udir, stubHw, spine }
//      SLEEVE = { f, s, l? (light), len 1 (how much of the arm it covers: 1 = to the wrist, .35 = a short sleeve), up: [half widths hh: shoulder .. elbow], fore: [elbow .. end], cuff: "lace" | "band" | "hem" | null, cuffC?: { f, s }, folds true }
//      ready made: SLEEVES.blouse() (cream, full, lace cuff: Mama) · SLEEVES.short(c) (c = { f, s }: Nilo) · SLEEVES.puff(c) (Luz) · SLEEVES.long(c) (Abuela, godfather)
//   hand(pose, { x, y (WRIST), ang (deg on top of the pose as typed; 0 = works toward screen right with the thumb on the UPPER side), side 1 | -1 (-1 = mirrored: works toward screen left, thumb still up), flipY false (true = thumb on the lower side),
//        k, size, scale, skin, palm 0..1 (paler palm; default per pose, 0 on a bare arm), u + to, stroke, fdir + stubHw (from arm()), stub, w, owner, holds, touch }) -> { svg, under, over, at: { wrist, tip, index, thumb, grip, palm } }
//   handAt(pose, { grip: [x, y], ... }) = the same with the grip exact.   wristFor(pose, o) = only the wrist point.   natural(pose, o) = the forearm direction (deg) the pose wants.
//   POSES (grip point)            thumb up as typed
//     relax (hangs; ang 90 = straight down) (fingertips) · rest (lies on a lap / table, back of the hand up) (middle of its underside) · open (flat, seen from the side of the palm) (palm) · offer (palm up, cupped, tips rising; what lies on it is drawn
//     BEFORE `over`, sunk behind the finger edge and the thumb) (where the thing's belly lies) · pinchShrimp (thumb UNDER the thing, index over it: draw under, thing, over) (between thumb and index) · cupChin (palm up under a chin, thumb along the cheek)
//     (the finger edge the chin rests on) · onHair (from above, soft arch; `stroke` 0..1 = one stroke along the curls: fingers flatten, the wrist travels .22 hand forward) (underside of the fingers) · onShoulder (from above / behind over a shoulder)
//     (underside) · holdHand (closed round a smaller hand: draw the small hand first, pose "held", grips on the same point) (inside) · held (a small hand inside a bigger one) (its middle) · wristGrip (thumb UNDER the wrist it holds: under, wrist, over) (middle)
//     point (index tip) · tap (index bent down) (index tip) · palmsOut (front on, palm to us; ang -90 = up) (palm) · wave (as palmsOut, thumb wider, tips leaning) (palm) · spread (surprise / hug: long open mitten) (palm) · fist (the hole of the fist)
//     holdComb (a handle runs through it across the hand; draw the thing before `over`) (the hole of the fist)
//   shrimp({ x, y (= the point that lies in a hand: middle of the body), ang (0 = head to screen right, back up), side 1 | -1 (mirrors: head left), k (px from nose to tail curve: 180-260 close), cooked 0..1 (default 1 = pink), bite 0..1 (eaten from the head on), t (feelers sway), feel 1 (length of the two feelers), tuck false (true = no tail fan: it is hidden in the hand), w })
//      -> { svg, at: { head, tail, mid } }
//   bothHands(big, small, at: [x, y]) : two limb() option objects whose hands meet at one point -> { small, big } limbs (big holds small). Draw small.arm, big.arm, small.hand, big.hand.
//   Tools (for bodies): path(P, closed) ([x, y, 1] = corner) sample tubePts tube ink(d, w) taperLine(P, w, { col, a, b, op }) form(pts, { f, s, l }, inside, { w, k, lt, q, ink, open }) rotP mid ease ss f1 D
import * as TL from "../../legend-tunda-look.mjs";
import { logArm, logHand } from "../../limbs.mjs";
const { clamp, lerp } = TL, INK = TL.E.ink;
export const f1 = (v) => { const q = Math.round(v * 10) / 10; return Object.is(q, -0) ? "0" : q.toString().replace(/^(-?)0\./, "$1."); };
export const D = Math.PI / 180, mixc = TL.mix;
export const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
export const ss = (a, b, v) => ease((v - a) / (b - a));
export const mid = (a, b, u = 0.5) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
export const rotP = (p, a) => { const c = Math.cos(a * D), s = Math.sin(a * D); return [p[0] * c - p[1] * s, p[0] * s + p[1] * c]; };
export const lineW = (k) => 0.0145 * k + 1.9;                                      // 6.5 px at k 320, 4.4 at 172, 3.8 at 132

// ---------- drawing tools (screen px)
export function path(P, closed = true) {
  const N = P.length, last = closed ? N : N - 1, at = (i) => P[closed ? (i + N) % N : clamp(i, 0, N - 1)];
  const tan = (i, dir) => { const p = at(i), a = at(i - 1), b = at(i + 1); const q = p[2] ? (dir > 0 ? [b[0] - p[0], b[1] - p[1]] : [p[0] - a[0], p[1] - a[1]]) : [b[0] - a[0], b[1] - a[1]]; const l = Math.hypot(q[0], q[1]) || 1; return [q[0] / l, q[1] / l]; };
  const r1 = (v) => Math.round(v * 10) / 10; let cx = r1(P[0][0]), cy = r1(P[0][1]), d = `M${cx} ${cy}`; const g = (v) => { const q = f1(v); return q[0] === "-" ? q : " " + q; };
  for (let i = 0; i < last; i++) {
    const a = at(i), b = at(i + 1), L = Math.hypot(b[0] - a[0], b[1] - a[1]) * 0.34, t0 = tan(i, 1), t1 = tan(i + 1, -1), ex = r1(b[0]), ey = r1(b[1]);
    d += "c" + (g(a[0] + t0[0] * L - cx) + g(a[1] + t0[1] * L - cy) + g(b[0] - t1[0] * L - cx) + g(b[1] - t1[1] * L - cy) + g(ex - cx) + g(ey - cy)).trimStart(); cx = ex; cy = ey;
  }
  return d + (closed ? "Z" : "");
}
export function sample(P, st = 4) {
  const N = P.length, out = []; if (N < 2) return P;
  const at = (i) => i < 0 ? [2 * P[0][0] - P[1][0], 2 * P[0][1] - P[1][1]] : i >= N ? [2 * P[N - 1][0] - P[N - 2][0], 2 * P[N - 1][1] - P[N - 2][1]] : P[i];
  for (let i = 0; i < N - 1; i++) { const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
    for (let j = 0; j < st; j++) { const u = j / st, u2 = u * u, u3 = u2 * u; out.push([0, 1].map((q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * u + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * u2 + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * u3))); } }
  out.push(P[N - 1].slice(0, 2)); return out;
}
export function tubePts(C, w, { tip = true, root = false } = {}) {
  const N = C.length, L = [], R = []; let a = 0;
  for (let i = 0; i < N; i++) { const p = C[Math.max(0, i - 1)], q = C[Math.min(N - 1, i + 1)]; a = Math.atan2(q[1] - p[1], q[0] - p[0]); const h = w(i / (N - 1)), s = Math.sin(a), c = Math.cos(a); L.push([C[i][0] + s * h, C[i][1] - c * h]); R.push([C[i][0] - s * h, C[i][1] + c * h]); }
  const cap = (p, an, h, f = 0.98) => [-0.75, 0, 0.75].map((v) => [p[0] + Math.cos(an + v) * h * f, p[1] + Math.sin(an + v) * h * f]);
  const a0 = Math.atan2(C[1][1] - C[0][1], C[1][0] - C[0][0]) + Math.PI;
  return [...L, ...(tip ? cap(C[N - 1], a, w(1)) : []), ...R.reverse(), ...(root ? cap(C[0], a0, w(0)) : [])];
}
export const tube = (C, w, o) => path(tubePts(C, w, o));
export function ink(d, w, { col = INK, swell = 0.2 } = {}) {
  const a = `fill="none" stroke="${col}" stroke-width="${f1(w)}" stroke-linejoin="round" stroke-linecap="round"`;
  if (!swell || w < 3) return `<path d="${d}" ${a}/>`;
  const id = TL.uid("i"), o = f1(w * swell); return `<path id="${id}" d="${d}" ${a}/><use href="#${id}" x="${o}" y="${o}"/>`;
}
export function taperLine(P, w, { col = INK, a = 0.12, b = 0.12, op = 1 } = {}) {
  if (w < 2.6) return `<path d="${path(P, false)}" fill="none" stroke="${col}" stroke-width="${f1(Math.max(0.6, w * 0.72))}" stroke-linecap="round"${op < 1 ? ` opacity="${op}"` : ""}/>`;
  const ha = a > 0 ? w * 0.09 : w / 2, hb = b > 0 ? w * 0.09 : w / 2, op1 = op < 1 ? ` opacity="${op}"` : "", N = P.length, nrm = (i) => { const p = P[Math.max(0, i - 1)], q = P[Math.min(N - 1, i + 1)], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [-(q[1] - p[1]) / l, (q[0] - p[0]) / l]; }, side = (sg) => P.map((p, i) => { const m = nrm(i), h = (i === 0 ? ha : i === N - 1 ? hb : w / 2) * sg; return [p[0] + m[0] * h, p[1] + m[1] * h]; }), L = side(1), R = side(-1);
  const cut = w < 6 ? 10 : 10, v = (p) => { const x = Math.round(p[0] * cut) / cut, y = Math.round(p[1] * cut) / cut; return x + (y < 0 ? "" : " ") + y; };                     // few points: these lines are most of a figure's bytes
  if (N === 3) { const c = (A1) => [2 * A1[1][0] - (A1[0][0] + A1[2][0]) / 2, 2 * A1[1][1] - (A1[0][1] + A1[2][1]) / 2]; return `<path d="M${v(L[0])}Q${v(c(L))} ${v(L[2])}L${v(R[2])}Q${v(c(R))} ${v(R[0])}Z" fill="${col}"${op1}/>`; }
  L[0][2] = L[N - 1][2] = R[0][2] = R[N - 1][2] = 1; return `<path d="${path([...L, ...R.reverse()])}" fill="${col}"${op1}/>`;
}
// a painted form: shade on the far side, what lies on it, the ink
export function form(pts, c, inside = "", o = {}) {
  const id = TL.uid("b"), k = o.k, lt = o.lt ?? 1, q = (o.q ?? 0.05) * k, r = (o.rim ?? 0.014) * k, use = (x, y, at) => `<use href="#${id}"${x || y ? ` x="${f1(x)}" y="${f1(y)}"` : ""} ${at}/>`, w = o.w ?? lineW(k), st = `fill="none" stroke="${INK}" stroke-width="${f1(w)}" stroke-linejoin="round" stroke-linecap="round"`;
  let s = `<defs><path id="${id}" d="${o.d ?? path(pts)}"/></defs><clipPath id="${id}c"><use href="#${id}"/></clipPath>` + use(0, 0, `fill="${c.s ?? c.f}"`) + `<g clip-path="url(#${id}c)">` + (c.s && q ? use(-q * lt, -q * 0.55, `fill="${c.l ?? c.f}"`) + (c.l && r ? use((r - q) * lt, r * 0.8 - q * 0.55, `fill="${c.f}"`) : "") : c.s ? use(0, 0, `fill="${c.f}"`) : "") + inside + `</g>`;
  if (o.ink !== false) s += o.open ? ink(path(pts.slice(o.open[0], o.open[1] + 1), false), w) : use(0, 0, st) + (w > 3 ? use(w * 0.2, w * 0.2, st) : "");
  return s;
}

// ---------- the poses. 1 = wrist to fingertips of an open hand; wrist at 0,0; typed toward the right, thumb up (-y)
// m = the mitten, 11 points round it: wrist top, thumb root, knuckle top, fingers top, tip top, TIP, tip bottom, fingers bottom, knuckle bottom, heel, wrist bottom.  T = thumb, I = index (spines of 4), ix 0 = no index of its own
const A = {}, HID = [[0.3, 0], [0.38, 0], [0.44, 0], [0.5, 0]];
const add = (name, o) => { A[name] = { arm: 0, ix: 0, I: HID, wT: [0.115, 0.078], wI: [0.095, 0.072], under: "", palm: 0, ...o }; };
add("relax", { grip: [0.96, 0.08], m: [[0, -0.14], [0.17, -0.18], [0.38, -0.205], [0.62, -0.18], [0.84, -0.1], [0.96, 0.05], [0.9, 0.15], [0.7, 0.18], [0.46, 0.2], [0.21, 0.18], [0, 0.14]], T: [[0.13, -0.04], [0.31, -0.13], [0.46, -0.16], [0.6, -0.12]] });
add("rest", { arm: 14, grip: [0.55, 0.2], m: [[0, -0.14], [0.18, -0.2], [0.4, -0.2], [0.63, -0.12], [0.83, 0.02], [0.93, 0.17], [0.85, 0.22], [0.66, 0.2], [0.44, 0.2], [0.2, 0.19], [0, 0.14]], T: [[0.18, 0.02], [0.35, 0.05], [0.49, 0.09], [0.6, 0.15]] });
add("open", { palm: 0.7, grip: [0.5, 0], m: [[0, -0.14], [0.17, -0.18], [0.38, -0.21], [0.66, -0.2], [0.9, -0.13], [1, -0.0], [0.93, 0.12], [0.7, 0.18], [0.45, 0.21], [0.2, 0.18], [0, 0.14]], T: [[0.12, -0.05], [0.28, -0.24], [0.4, -0.35], [0.53, -0.42]] });
add("offer", { palm: 0.35, arm: 6, grip: [0.68, -0.27], m: [[0, -0.15], [0.17, -0.2], [0.38, -0.17], [0.63, -0.17], [0.86, -0.27], [0.98, -0.31], [1.0, -0.15], [0.85, 0.05], [0.6, 0.165], [0.28, 0.18], [0, 0.145]], T: [[0.12, -0.05], [0.27, -0.21], [0.42, -0.28], [0.56, -0.25]], wT: [0.125, 0.085] });
add("pinchShrimp", { arm: -8, under: "T", ix: 1, grip: [0.86, -0.02], m: [[0, -0.14], [0.17, -0.19], [0.36, -0.22], [0.54, -0.18], [0.66, -0.04], [0.68, 0.1], [0.6, 0.2], [0.48, 0.23], [0.34, 0.22], [0.17, 0.18], [0, 0.14]], I: [[0.36, -0.12], [0.58, -0.21], [0.78, -0.2], [0.89, -0.09]], T: [[0.22, 0.06], [0.46, 0.13], [0.67, 0.13], [0.86, 0.055]], wI: [0.1, 0.07], wT: [0.12, 0.076] });
add("cupChin", { palm: 0.3, arm: 4, grip: [0.76, -0.17], m: [[0, -0.15], [0.17, -0.19], [0.38, -0.16], [0.6, -0.135], [0.82, -0.19], [0.97, -0.23], [0.98, -0.08], [0.83, 0.07], [0.58, 0.16], [0.27, 0.18], [0, 0.145]], T: [[0.12, -0.05], [0.26, -0.18], [0.37, -0.27], [0.49, -0.32]] });
add("onHair", { arm: 8, grip: [0.64, 0.1], m: [[0, -0.14], [0.17, -0.205], [0.4, -0.23], [0.64, -0.18], [0.85, -0.04], [0.97, 0.13], [0.9, 0.2], [0.73, 0.12], [0.5, 0.09], [0.24, 0.14], [0, 0.14]], T: [[0.18, 0.03], [0.33, 0.09], [0.46, 0.14], [0.58, 0.17]], wT: [0.11, 0.078] });
add("onHairB", { arm: -4, grip: [0.44, 0.06], m: [[0, -0.14], [0.17, -0.19], [0.4, -0.2], [0.65, -0.17], [0.87, -0.08], [0.99, 0.05], [0.92, 0.12], [0.73, 0.09], [0.5, 0.09], [0.24, 0.14], [0, 0.14]], T: [[0.16, 0.03], [0.31, 0.11], [0.44, 0.16], [0.57, 0.18]], wT: [0.11, 0.074] });
add("onShoulder", { arm: 24, grip: [0.5, 0.12], m: [[0, -0.14], [0.17, -0.21], [0.38, -0.23], [0.6, -0.14], [0.77, 0.05], [0.83, 0.28], [0.73, 0.33], [0.6, 0.23], [0.45, 0.16], [0.22, 0.17], [0, 0.14]], T: [[0.15, 0.03], [0.26, 0.14], [0.34, 0.24], [0.38, 0.35]] });
add("holdHand", { arm: 0, grip: [0.52, 0.02], m: [[0, -0.14], [0.17, -0.2], [0.38, -0.235], [0.58, -0.21], [0.72, -0.1], [0.75, 0.06], [0.69, 0.2], [0.54, 0.24], [0.37, 0.22], [0.18, 0.18], [0, 0.14]], T: [[0.12, -0.06], [0.29, -0.14], [0.45, -0.13], [0.59, -0.05]], wT: [0.115, 0.08] });
add("held", { arm: 0, grip: [0.55, 0.0], m: [[0, -0.14], [0.17, -0.17], [0.36, -0.185], [0.58, -0.17], [0.8, -0.11], [0.92, 0.0], [0.86, 0.1], [0.66, 0.15], [0.43, 0.175], [0.2, 0.165], [0, 0.14]], T: [[0.13, -0.06], [0.28, -0.15], [0.41, -0.18], [0.53, -0.16]] });
add("wristGrip", { arm: 0, under: "T", grip: [0.6, 0.0], m: [[0, -0.14], [0.17, -0.2], [0.38, -0.24], [0.6, -0.22], [0.76, -0.12], [0.8, 0.04], [0.73, 0.17], [0.57, 0.21], [0.38, 0.21], [0.18, 0.18], [0, 0.14]], T: [[0.2, -0.05], [0.42, -0.2], [0.6, -0.28], [0.77, -0.27]] });
const FM = [[0, -0.14], [0.16, -0.2], [0.34, -0.235], [0.5, -0.2], [0.6, -0.08], [0.62, 0.05], [0.56, 0.18], [0.43, 0.23], [0.3, 0.23], [0.15, 0.185], [0, 0.14]];
add("point", { ix: 1, grip: [1.05, -0.12], m: FM, I: [[0.36, -0.12], [0.6, -0.14], [0.8, -0.135], [0.98, -0.12]], T: [[0.13, -0.02], [0.28, 0.0], [0.4, 0.01], [0.52, -0.01]], wT: [0.11, 0.08], wI: [0.095, 0.072] });
add("tap", { ix: 1, arm: -10, grip: [0.96, 0.05], m: FM, I: [[0.36, -0.12], [0.6, -0.17], [0.8, -0.12], [0.92, -0.01]], T: [[0.13, -0.02], [0.28, 0.0], [0.4, 0.02], [0.51, 0.01]], wT: [0.11, 0.08], wI: [0.095, 0.072] });
add("fist", { grip: [0.36, 0.0], m: FM, T: [[0.13, -0.08], [0.29, -0.11], [0.41, -0.06], [0.48, 0.05]], wT: [0.11, 0.085] });
add("holdComb", { arm: 0, grip: [0.4, 0.02], m: [[0, -0.14], [0.16, -0.19], [0.34, -0.22], [0.52, -0.2], [0.64, -0.1], [0.67, 0.04], [0.61, 0.17], [0.46, 0.225], [0.31, 0.225], [0.15, 0.185], [0, 0.14]], T: [[0.13, -0.07], [0.29, -0.19], [0.43, -0.22], [0.57, -0.18]], wT: [0.11, 0.08] });
const PM = [[0, -0.14], [0.15, -0.22], [0.36, -0.29], [0.63, -0.305], [0.85, -0.25], [0.96, -0.03], [0.89, 0.19], [0.67, 0.28], [0.42, 0.28], [0.18, 0.215], [0, 0.14]], NT = [[[0.945, -0.125], [0.85, -0.115], [0.75, -0.105]], [[0.945, 0.075], [0.85, 0.075], [0.76, 0.075]]];      // NT = two soft notches at the tip line
add("palmsOut", { palm: 1, grip: [0.46, 0], m: PM, nt: NT, T: [[0.12, -0.08], [0.27, -0.28], [0.38, -0.4], [0.49, -0.48]], wT: [0.105, 0.066], line: [[0.2, 0.12], [0.26, 0.0], [0.38, -0.08]] });
add("wave", { palm: 1, grip: [0.46, 0], m: [[0, -0.14], [0.15, -0.21], [0.36, -0.27], [0.63, -0.26], [0.85, -0.18], [0.95, 0.04], [0.88, 0.24], [0.67, 0.315], [0.42, 0.29], [0.18, 0.215], [0, 0.14]], nt: NT.map((q) => q.map(([a, b]) => [a - 0.01, b + 0.07 * a])), T: [[0.12, -0.08], [0.25, -0.29], [0.33, -0.42], [0.42, -0.53]], wT: [0.105, 0.066], line: [[0.2, 0.13], [0.26, 0.01], [0.38, -0.06]] });
add("spread", { palm: 0.8, grip: [0.46, 0], m: [[0, -0.14], [0.16, -0.19], [0.38, -0.24], [0.68, -0.27], [0.94, -0.21], [1.04, -0.02], [0.96, 0.16], [0.72, 0.24], [0.44, 0.24], [0.19, 0.19], [0, 0.14]], nt: NT.map((q) => q.map(([a, b]) => [a + 0.04, b])), T: [[0.12, -0.06], [0.25, -0.29], [0.33, -0.43], [0.42, -0.55]], wT: [0.105, 0.068] });
export const HANDS = A;
export const SIZE = { child: { len: 0.56, w: 1.1 }, woman: { len: 0.66, w: 1.0 }, man: { len: 0.7, w: 1.14 }, elder: { len: 0.64, w: 1.0 } };
const L2 = (a, b, u) => a.map((v, i) => lerp(v, b[i] ?? v, u)), LL = (A1, B1, u) => A1.map((p, i) => L2(p, B1[i], u));
const mixPose = (a, b, u) => ({ under: (u < 0.5 ? a : b).under, arm: lerp(a.arm, b.arm, u), palm: lerp(a.palm, b.palm, u), ix: lerp(a.ix, b.ix, u), line: a.line && b.line ? LL(a.line, b.line, u) : null, nt: u < 0.5 ? a.nt : b.nt, grip: L2(a.grip, b.grip, u), m: LL(a.m, b.m, u), T: LL(a.T, b.T, u), I: LL(a.I, b.I, u), wT: L2(a.wT, b.wT, u), wI: L2(a.wI, b.wI, u) });
export function poseOf(name, o = {}) {
  let a = A[name]; if (!a) throw new Error(`tunda-hands: no pose "${name}" (have ${Object.keys(A).join(", ")})`);
  if (name === "onHair" && o.stroke) { const b = mixPose(a, A.onHairB, clamp(o.stroke)); b.grip = a.grip.slice(); b.grip[0] -= 0.22 * clamp(o.stroke); a = b; }
  const u = clamp(o.u ?? 0); if (o.to && !Array.isArray(o.to) && u) { const b = A[o.to]; if (!b) throw new Error(`tunda-hands: no pose "${o.to}"`); a = u >= 1 ? b : mixPose(a, b, u); }
  return a;
}
export const natural = (name, o = {}) => { const v = poseOf(name, o).arm * (o.flipY ? -1 : 1); return (o.side ?? 1) > 0 ? v : 180 - v; };
const place = (o) => { const Z = SIZE[o.size ?? "child"], S = Z.len * (o.k ?? 200) * (o.scale ?? 1), side = o.side ?? 1, fy = o.flipY ? -1 : 1; return { Z, S, f: (p) => rotP([p[0] * S * side, p[1] * S * Z.w * fy], o.ang ?? 0) }; };
export function hand(name, o = {}) {
  const P = poseOf(name, o), { Z, S, f } = place(o), k = o.k ?? 200, sk = o.skin ?? TL.C.mama, w = o.w ?? lineW(k), X = o.x ?? 0, Y = o.y ?? 0, side = o.side ?? 1, small = S < 80;
  const T = (p) => { const q = f(p); return [X + q[0], Y + q[1]]; }, pal = o.palm ?? P.palm, skf = pal ? mixc(sk.f, "#e0a068", 0.5 * pal) : sk.f, sks = pal ? mixc(sk.s, sk.f, 0.45 * pal) : sk.s;
  const finger = (sp, ws) => { const C = sample(sp.map(T), small ? 2 : 4), hw = (s) => Math.max(1, lerp(ws[0], ws[1], Math.pow(s, 0.8)) * S * Z.w - w * 0.25); return { C, hw, tip: C[C.length - 1], d: tube(C, hw, { root: true }) }; };
  const th = finger(P.T, P.wT), ix = P.ix > 0.02 ? finger(P.I, P.wI) : null, m = P.m.map(T), id = TL.uid("h"), wr = [X, Y];
  const flex = (o.fdir ?? (side > 0 ? 1 : -1) * 0 + natural(name, o) + (o.ang ?? 0)) * D, L = (o.stub ?? 0.17) * k, hw0 = 0.14 * S * Z.w, C0 = [-1, -0.6, -0.25, 0.1, 0.4].map((v) => [X + Math.cos(flex) * L * v, Y + Math.sin(flex) * L * v]), shw = o.stubHw;
  const stub = o.stub === 0 ? null : tubePts(C0, (v) => shw ? lerp(shw(L * (1 - v * 1.4)), hw0, ss(0.35, 0.9, v)) : lerp(hw0 * 0.96, hw0, v), { tip: false });
  const st = `stroke="${INK}" stroke-width="${f1(w * 2)}" stroke-linejoin="round" stroke-linecap="round"`, defs = `<defs><path id="${id}m" d="${path(m)}"/><path id="${id}T" d="${th.d}"/>${ix ? `<path id="${id}I" d="${ix.d}"/>` : ""}${stub ? `<path id="${id}w" d="${path(stub)}"/>` : ""}</defs>`;
  const use = (q, at) => `<use href="#${id}${q}" ${at}/>`, below = P.under.includes("T");
  // a thumb / index over the palm: its line is full at the tip and dies away toward its root, so the hand stays one shape
  const over1 = (F, q, v0) => { const C = F.C, n0 = Math.round(C.length * v0), pts = tubePts(C.slice(n0), (s) => F.hw(lerp(v0, 1, s)) + w * clamp(s * 3.2) - 0.6); return `<path d="${path(pts)}" fill="${INK}"/>` + use(q, `fill="${skf}"`); };
  const under = below ? defs + use("T", `fill="${INK}" ${st}`) + use("T", `fill="${sks}"`) : "", parts = ["m", ...(below ? [] : ["T"]), ...(ix ? ["I"] : [])];
  let over = (below ? "" : defs) + (stub ? `<path d="${path(stub.slice(0, 5), false)}${path(stub.slice(5), false)}" fill="none" stroke="${INK}" stroke-width="${f1(w * 2)}"/>` : "") + parts.map((q) => use(q, `fill="${INK}" ${st}`)).join("") + (stub ? use("w", `fill="${skf === sk.f ? sk.f : skf}"`) : "") + use("m", `fill="${sks}"`);
  // two flat tones: the shade is a crescent along the lower, right edge
  const qx = -0.045 * S, qy = -0.07 * S; over += `<clipPath id="${id}c"><use href="#${id}m"/></clipPath><g clip-path="url(#${id}c)">${use("m", `x="${f1(qx)}" y="${f1(qy)}" fill="${skf}"`)}${use("m", `x="${f1(-qx * 0)}" y="${f1(0)}" fill="none"`)}</g>`;
  if (stub) over += `<path d="${path(tubePts(C0.slice(2), (v) => hw0 * lerp(0.9, 0.78, v), { root: true }))}" fill="${skf}"/>`;
  if (ix) over += over1(ix, "I", 0.32); if (!below) over += over1(th, "T", 0.3);
  if (P.line && !small) over += taperLine(P.line.map(T), w * 0.55, { col: sk.s, a: 0.4, b: 0.4 });
  if (P.nt && S > 34) for (const q of P.nt) over += taperLine(q.map(T), w * 1.1, { a: 0, b: 0.95 });
  let und = under; if (o.stub === 0) { const e = [Math.cos(flex), Math.sin(flex)], z = k, q = (a, b) => `${f1(X + e[0] * a - e[1] * b)} ${f1(Y + e[1] * a + e[0] * b)}`, cp = `<clipPath id="${id}k"><path d="M${q(0, -z)}L${q(2 * z, -z)}L${q(2 * z, z)}L${q(0, z)}Z"/></clipPath>`, g = (v, c) => v ? `${c}<g clip-path="url(#${id}k)">${v}</g>` : ""; over = g(over, und ? "" : cp); und = g(und, cp); }   // under a cuff: nothing of the hand shows on the sleeve side
  const at = { wrist: wr, tip: T(P.m[5]), index: ix ? T(P.I[3]) : T(P.m[5]), thumb: th.tip, grip: T(P.grip), palm: T([0.42, 0]) };
  if (o.owner) logHand({ owner: o.owner, wrist: wr, tip: at.tip, grip: at.grip, pose: name, headH: k * 0.9, holds: o.holds, touch: o.touch, reach: o.reach, big: true, cover: o.cover, arm: o.arm });
  return { svg: und + over, under: und, over, at, arm: P.arm };
}
export function wristFor(name, o) { const P = poseOf(name, o), { f } = place(o), r = f(o.by === "thumb" ? P.T[3] : o.by === "tip" ? P.m[5] : P.grip); return [o.grip[0] - r[0], o.grip[1] - r[1]]; }
export function handAt(name, o) { const [x, y] = wristFor(name, o); return hand(name, { ...o, x, y }); }

// ---------- the arm: ONE soft tube along a bent spine (no hinge), the sleeve another one over it
export const REACH = { child: [0.78, 0.7], woman: [1.08, 0.98], man: [1.18, 1.08], elder: [1.0, 0.92] };
const BARE = { child: [0.15, 0.14, 0.125, 0.115, 0.085], woman: [0.17, 0.16, 0.145, 0.13, 0.095], man: [0.2, 0.19, 0.17, 0.155, 0.112], elder: [0.16, 0.15, 0.135, 0.12, 0.09] };
const pick = (ws, s) => { const m = ws.length - 1, i = Math.min(m - 1, Math.floor(clamp(s) * m)), v = clamp(s) * m - i; return lerp(ws[i], ws[i + 1], v * v * (3 - 2 * v)); };
export const SLEEVES = {
  blouse: (c = TL.C.blouse) => ({ f: c.f, s: c.s, up: [0.2, 0.25, 0.27], fore: [0.27, 0.285, 0.265, 0.165], cuff: "lace", folds: true }),
  short: (c) => ({ f: c.f, s: c.s, len: 0.36, up: [0.21, 0.235, 0.25], fore: [0.25, 0.25], cuff: "hem" }),
  puff: (c) => ({ f: c.f, s: c.s, len: 0.33, up: [0.2, 0.33, 0.2], fore: [0.2, 0.2], cuff: "band", folds: true }),
  long: (c) => ({ f: c.f, s: c.s, up: [0.2, 0.21, 0.2], fore: [0.2, 0.19, 0.175, 0.155], cuff: "band", folds: true }) };
export function arm(o) {
  const size = o.size ?? "child", k = o.k, [l1, l2] = (o.l ?? REACH[size]).map((v) => v * k), S = o.from, w = o.w ?? lineW(k), sl = o.sleeve, sk = o.skin ?? TL.C.mama, lt = o.lt ?? 1; let W = o.to.slice(0, 2);
  let dx = W[0] - S[0], dy = W[1] - S[1], d = Math.hypot(dx, dy) || 1; const max = (l1 + l2) * 0.995, soft = max * 0.95;
  if (d > soft) { const e = soft + (max - soft) * (1 - Math.exp(-(d - soft) / (max - soft))); W = [S[0] + dx / d * e, S[1] + dy / d * e]; dx = W[0] - S[0]; dy = W[1] - S[1]; d = e; }
  const near = Math.max(d, Math.abs(l1 - l2) + 0.1 * k), ca = clamp((l1 * l1 + near * near - l2 * l2) / (2 * l1 * near), -1, 1), a = Math.atan2(dy, dx) + (o.bend ?? 1) * Math.acos(ca), El = o.elbow ?? [S[0] + Math.cos(a) * l1, S[1] + Math.sin(a) * l1];
  const fd = Math.atan2(W[1] - El[1], W[0] - El[0]), ud = Math.atan2(El[1] - S[1], El[0] - S[0]), bendA = Math.abs(((fd - ud) / D + 540) % 360 - 180);
  // the spine: straight-ish upper arm and forearm with a round elbow; index of the elbow = the middle
  const r = 0.34, E0 = mid(El, S, r), E1 = mid(El, W, r), N0 = 4, spine = [];
  for (let i = 0; i < N0; i++) spine.push(mid(S, E0, i / N0)); for (let i = 0; i <= 6; i++) { const u = i / 6, p = mid(E0, El, u), q = mid(El, E1, u); spine.push(mid(p, q, u)); } for (let i = 1; i <= N0; i++) spine.push(mid(E1, W, i / N0));
  const slim = w * 0.4, ds = Math.cos(fd) >= 0 ? 1 : -1, gid = TL.uid("a");
  const draw = (C, hw, c, inside = "", tip = false) => { const pts = tubePts(C, hw, { root: true, tip }), n0 = C.length * 2 + (tip ? 3 : 0), i = TL.uid("t"), q = (c === sl ? 0.08 : 0.055) * k;
    return `<defs><path id="${i}" d="${path(pts)}"/></defs><path d="${path(o.rootInk ? [...pts, pts[0]] : pts.slice(0, n0), false)}" fill="none" stroke="${INK}" stroke-width="${f1(w * 2)}" stroke-linejoin="round" stroke-linecap="${o.rootInk ? "round" : "butt"}"/><clipPath id="${i}c"><use href="#${i}"/></clipPath><use href="#${i}" fill="${c.s}"/><g clip-path="url(#${i}c)"><use href="#${i}" x="${f1(-q * lt * 0.8)}" y="${f1(-q)}" fill="${c.f}"/>${inside}</g>`; };
  const bw = BARE[size], bhw = (s) => Math.max(1, pick(bw, s) * k - slim), crease = (hw, w1) => { if (bendA < 38) return ""; const sg = Math.sign(Math.sin(fd - ud)) || 1, n = [-Math.sin(fd) * sg, Math.cos(fd) * sg], f = [Math.cos(fd), Math.sin(fd)], c = spine[7], h = hw(0.5), e = (t, v) => [c[0] + f[0] * t * h + n[0] * h * v, c[1] + f[1] * t * h + n[1] * h * v], z = clamp((bendA - 38) / 60); return taperLine([e(0.1, 1.0), e(-0.12, 0.62), e(-0.5 * z - 0.1, 0.3)], w1, { a: 0, b: 0.8 }); };
  let body = "", patch = ""; const len = sl ? sl.len ?? 1 : 0, bare = !sl || len < 0.97;
  if (bare) body += draw(spine, bhw, { f: sk.f, s: sk.s }) + crease(bhw, w * 0.9);
  if (sl) {
    const M1 = spine.length - 1, e = len >= 0.97 ? 1 : len, C = e === 1 ? spine : (() => { const m = Math.max(3, Math.round(M1 * e)); return Array.from({ length: m + 1 }, (_, i) => { const v = i / m * e * M1, j = Math.min(M1 - 1, Math.floor(v)); return mid(spine[j], spine[j + 1], v - j); }); })();
    const up = sl.up, fo = sl.fore, hw = (s) => Math.max(1, (e < 0.6 ? pick(up, s) : s < 0.5 ? pick(up, s * 2) : pick(fo, s * 2 - 1)) * k - slim), E = C[C.length - 1], Q = C[C.length - 2], ea = Math.atan2(E[1] - Q[1], E[0] - Q[0]), f = [Math.cos(ea), Math.sin(ea)], n = [-f[1], f[0]], he = hw(1);
    const p = (t, v, h = he) => [E[0] + f[0] * t * k + n[0] * v * h, E[1] + f[1] * t * k + n[1] * v * h];
    let fold = "";
    if (sl.folds !== false && k > 90) { const g = e < 0.6 ? 0.55 : 1; for (const [v, l] of [[-0.55, 0.24], [0.05, 0.3], [0.58, 0.2]]) fold += taperLine([p(-0.02, v), p(-0.5 * l * g, v * 1.15 + 0.04), p(-l * g, v * 1.3 + 0.1)], w * 0.75, { a: 0, b: 0.9 }); }
    body += draw(C, hw, sl, fold) + (e > 0.6 ? crease(hw, w * 0.9) : "");
    const cc = sl.cuffC ?? { f: mixc(sl.f, "#ffffff", 0.12), s: sl.s };
    if (sl.cuff) { const lace = sl.cuff === "lace", b = lace ? 0.1 : sl.cuff === "band" ? 0.07 : 0, wv = lace ? 1.13 : 1.1, bow = 0.045;
      if (b) { const pts = [p(-0.055, -wv), p(-0.055 + bow, 0), p(-0.055, wv), p(b * 0.5, wv * 1.05), p(b, wv), p(b + bow, 0.45), p(b + bow, -0.45), p(b, -wv), p(b * 0.5, -wv * 1.05)]; pts[0][2] = 0;
        let dash = ""; if (lace && k > 110) for (const v of [-0.7, -0.35, 0.02, 0.38, 0.72]) { const z = bow * (1 - v * v); dash += `<path d="M${p(b * 0.3 + z, v).map(f1).join(" ")}L${p(b * 0.66 + z, v).map(f1).join(" ")}" stroke="${sl.s}" stroke-width="${f1(w * 0.8)}" stroke-linecap="round"/>`; }
        patch = form(pts, cc, dash, { k, w, q: 0.03, lt }); }
      else body += taperLine([p(0, -0.98), p(bow, 0), p(0, 0.98)], w, { a: 0, b: 0 }) + (k > 110 ? taperLine([p(-0.06, -0.95), p(-0.06 + bow, 0), p(-0.06, 0.95)], w * 0.6, { col: sl.s, a: 0, b: 0 }) : ""); }
    if (e < 0.97) { body += patch; patch = ""; }
  }
  if (o.owner) logArm({ owner: o.owner, shoulder: S, elbow: El, wrist: W, k: 1, headH: k * 0.92, headW: 0.8 * k, handLen: SIZE[size].len * k, sleeveW: 0.36 * k, cuff: W, glove: W, side: true, holding: !!o.holding, edge: o.edge, fore: o.fore ?? 1 });
  const fl = Math.hypot(W[0] - El[0], W[1] - El[1]) || 1;
  return { svg: `<g id="${gid}">${body}</g>`, patch, wrist: W, elbow: El, dir: fd / D, udir: ud / D, spine, stubHw: bare ? (q) => bhw(clamp(1 - q / (2 * fl))) : null };
}
export function limb(o) {
  const h = o.hand ?? {}, size = o.size ?? "child", side = h.side ?? 1, base = { ...h, k: o.k, size, side, skin: o.skin ?? TL.C.mama, w: o.w }; let ang = h.ang ?? 0, Ar, want; const bm = h.bendMax ?? 50, cuffed = o.sleeve?.cuff && (o.sleeve.len ?? 1) > 0.97, pose = h.pose ?? "relax";
  for (let i = 0; i < 6; i++) {
    want = h.grip ? wristFor(pose, { ...base, ang }) : o.to; Ar = arm({ ...o, to: want, size, owner: i === 5 ? o.owner : null, holding: !!h.holds }); if (i === 5) break;
    let e = Ar.dir - natural(pose, base) - ang; e = ((e + 540) % 360 + 360) % 360 - 180; ang += h.ang === undefined ? (h.grip ? (Math.abs(e) > 8 ? e - Math.sign(e) * 8 : 0) : e) : Math.abs(e) > bm ? e - Math.sign(e) * bm : 0;
  }
  const H = hand(pose, { ...base, x: Ar.wrist[0], y: Ar.wrist[1], ang, fdir: Ar.dir, stubHw: Ar.stubHw, stub: cuffed ? 0 : h.stub, palm: h.palm ?? (cuffed ? undefined : 0), owner: o.owner });
  return { arm: Ar.svg, hand: H.under + H.over + Ar.patch, under: H.under, over: H.over + Ar.patch, at: H.at, elbow: Ar.elbow, wrist: Ar.wrist, dir: Ar.dir, spine: Ar.spine, miss: Math.hypot(Ar.wrist[0] - want[0], Ar.wrist[1] - want[1]) };
}
export function bothHands(big, small, at) {
  return { small: limb({ ...small, hand: { pose: "held", ...small.hand, grip: at } }), big: limb({ ...big, hand: { pose: "holdHand", ...big.hand, grip: at } }) };
}

// ---------- the shrimp of key-I1: curled ringed body, tail fan, long feelers. 1 = nose to tail curve; head to +x, back up
export function shrimp({ x = 0, y = 0, ang = 0, side = 1, k = 200, cooked = 1, bite = 0, t = 0, tuck = false, feel: FE = 1, w } = {}) {
  const M = TL.M, raw = "#9fb0a4", c = { f: mixc(raw, M.shrimp, cooked), s: mixc("#71867f", M.shrimpS, cooked), h: mixc("#c9d4c8", "#ffc0a4", cooked) }, lw = w ?? Math.max(1.6, 0.017 * k + 1.2), id = TL.uid("s");
  const T = (p) => { const q = rotP([p[0] * k * side, (p[1] + 0.1) * k], ang); return [x + q[0], y + q[1], ...(p[2] ? [1] : [])]; }, sw = (i, a) => a * Math.sin(t * 1.7 + i * 1.3);
  const B = [[0.56, -0.2], [0.42, -0.265], [0.24, -0.3], [0.04, -0.3], [-0.16, -0.25], [-0.33, -0.14], [-0.42, 0.02], [-0.4, 0.17], [-0.3, 0.2], [-0.26, 0.1], [-0.18, 0.01], [-0.04, -0.03], [0.12, -0.02], [0.26, -0.03], [0.38, -0.08], [0.46, -0.155]].map(T);
  const thin = (P, a, b, col = c.f) => { const C = k < 140 ? P.map(T) : sample(P.map(T), 2), f = (s) => lerp(a, b, s) * k; return `<path d="${tube(C, (s) => f(s) + lw * 0.8)}" fill="${INK}"/><path d="${tube(C, f)}" fill="${col}"/>`; };
  const feel = (P0, i) => { const P = P0.map((p) => [P0[0][0] + (p[0] - P0[0][0]) * FE, P0[0][1] + (p[1] - P0[0][1]) * FE]), C = sample(P.map(T), 3); return `<path d="${path(tubePts(C, (s) => lerp(0.013, 0.003, s) * k + lw * 0.55))}" fill="${INK}"/><path d="${path(tubePts(C, (s) => Math.max(0.3, lerp(0.013, 0.003, s) * k)))}" fill="${c.s}"/>`; };
  const legs = [[0.36, 0.17, 0.06], [0.27, 0.12, 0.05], [0.18, 0.07, 0.05], [0.09, 0.03, 0.04]].map(([lx, , ], i) => thin([[lx, -0.07], [lx + 0.09, 0.03], [lx + 0.09 + sw(i, 0.006), 0.13 + i * 0.004], [lx + 0.045 + sw(i, 0.012), 0.21]], 0.021, 0.008)).join("");
  const flaps = [[-0.03, -0.05], [-0.13, -0.02], [-0.21, 0.04]].map(([a, b], i) => thin([[a, b], [a + 0.05, b + 0.07], [a + 0.045, b + 0.12]], 0.024, 0.013, c.s)).join("");
  const fan = [[[-0.35, 0.15], [-0.47, 0.27], [-0.5, 0.4]], [[-0.34, 0.15], [-0.28, 0.3], [-0.2, 0.4]], [[-0.35, 0.15], [-0.38, 0.31], [-0.36, 0.45]]].map((P) => { const C = sample(P.map(T), 3), f = (s) => (0.03 + 0.042 * Math.sin(Math.PI * Math.min(1, s * 0.86))) * k; return `<path d="${tube(C, (s) => f(s) + lw * 0.85)}" fill="${INK}"/><path d="${tube(C, f)}" fill="${c.f}"/>` + taperLine([P[0], P[1], mid(P[1], P[2], 0.7)].map(T), lw * 0.8, { col: c.s }); }).join("");
  const rings = [[[0.09, -0.33], [0.13, -0.16], [0.08, 0.02]], [[-0.03, -0.33], [0.02, -0.15], [-0.04, 0.03]], [[-0.17, -0.28], [-0.09, -0.12], [-0.13, 0.04]], [[-0.3, -0.2], [-0.19, -0.07], [-0.21, 0.09]], [[-0.4, -0.05], [-0.31, 0.02], [-0.25, 0.13]], [[-0.45, 0.09], [-0.35, 0.11], [-0.27, 0.17]]].map((P) => taperLine(P.map(T), 0.034 * k, { col: c.s, a: 0.2, b: 0.3 })).join("");
  const lightB = taperLine([[0.38, -0.225], [0.2, -0.25], [0.02, -0.245], [-0.15, -0.195], [-0.29, -0.1]].map(T), 0.034 * k, { col: c.h, a: 0.3, b: 0.4 });
  const [ex, ey] = T([0.36, -0.17]), er = 0.036 * k, cheek = taperLine([[0.2, -0.28], [0.25, -0.16], [0.2, -0.04]].map(T), lw * 0.85, { a: 0.2, b: 0.5 });
  const feelers = feel([[0.47, -0.19], [0.62, -0.32], [0.55 + sw(1, 0.02), -0.52], [0.26 + sw(2, 0.035), -0.6], [-0.06 + sw(3, 0.05), -0.55]], 0) + feel([[0.47, -0.16], [0.68, -0.2], [0.82 + sw(4, 0.02), -0.06], [0.86 + sw(5, 0.035), 0.16]], 1);
  const horns = thin([[0.44, -0.12], [0.58, -0.12], [0.66, 0.0], [0.64 + sw(6, 0.01), 0.12]], 0.026, 0.009) + thin([[0.4, -0.09], [0.52, -0.04], [0.56, 0.07], [0.52 + sw(7, 0.01), 0.17]], 0.024, 0.009);
  const bodyD = path(B); let s = feelers + (tuck ? "" : fan + flaps) + legs + horns + `<path d="${bodyD}" fill="${INK}" stroke="${INK}" stroke-width="${f1(lw * 2)}" stroke-linejoin="round"/><clipPath id="${id}"><path d="${bodyD}"/></clipPath><path d="${bodyD}" fill="${c.f}"/><g clip-path="url(#${id})">${rings}${lightB}</g>${cheek}<circle cx="${f1(ex)}" cy="${f1(ey)}" r="${f1(er)}" fill="${INK}"/><circle cx="${f1(ex - er * 0.3)}" cy="${f1(ey - er * 0.35)}" r="${f1(er * 0.34)}" fill="${TL.E.glint}"/>`;
  if (bite > 0.01) {                                                                 // eaten from the head on: three soft tooth arcs
    const bx = lerp(0.62, -0.42, clamp(bite)), e = [[bx + 0.02, -0.7], [bx + 0.02, -0.34], [bx - 0.045, -0.26], [bx + 0.02, -0.19, 1], [bx - 0.05, -0.12], [bx + 0.015, -0.05, 1], [bx - 0.04, 0.02], [bx + 0.03, 0.09], [bx + 0.03, 0.7]].map(T), box = [[-1, 0.7], [-1, -0.7]].map((p) => [...T(p), 1]);
    e[0][2] = 1; e[8][2] = 1; s = `<clipPath id="${id}b"><path d="${path([...box, ...e])}"/></clipPath><g clip-path="url(#${id}b)">${s}<g clip-path="url(#${id})"><path d="${path(e, false)}" fill="none" stroke="${INK}" stroke-width="${f1(0.1 * k + lw * 2)}"/><path d="${path(e, false)}" fill="none" stroke="${c.h}" stroke-width="${f1(0.1 * k)}"/></g></g>`;
  }
  return { svg: s, at: { head: T([0.52, -0.18]).slice(0, 2), tail: T([-0.36, 0.2]).slice(0, 2), mid: T([0, -0.1]).slice(0, 2) } };
}
