// The Dullahan: SIMPLE HANDS, soft sleeves, the small props in the hands, and the drawing tools of the bodies (K2, 22 Dec 2026). Truth: key-I1, key-I7 (one rounded mitten + one clear thumb, two short notches at most).
// ============================== USAGE ==============================
//   import { hand, handAt, arm, candle, cup, HANDS } from "./dul-hands.mjs";   colours come from DU.M: DU.mood() first. All positions screen px, k = px per hh.
//   hand(pose, { x, y (WRIST), ang (deg added to the pose; 0 = the hand works toward screen right, thumb up), side 1 | -1 (-1 = mirrored, works toward screen left), k, size "child" | "small" | "old", fdir (forearm direction, = arm().dir), u, to, skin, held (svg drawn between fingers and thumb) })
//      -> { svg, under (mitten), over (thumb), at: { wrist, tip, thumb, grip } }.   Blend: { to: "fist", u: 0.4 } = on its way to another pose; every pair works, nothing pops.
//   handAt(pose, { grip: [x, y], ... })   the same, the pose's GRIP point lands exactly on [x, y]
//   poses (HANDS): rest (lap) relax (hangs: ang 90) hold (dish, cup: thumb over the rim) palm (flat) fist (round cloth) cover (over a mouth) chest (flat on the chest) pointUp (one finger) grip (round a wrist) chin (under a chin) button (thumb + finger tips)
//   arm({ from: [x, y] shoulder, to: [x, y] wrist, bend 1 | -1 (elbow side, fixed per shot), k, size, cloth: { f, d, l } (cloth.dress() shirt() grey() coat()), patch: true (Tom's elbow), l: [upper, fore] hh, elbow: [x, y] (place it yourself), root: [dx, dy] (from the shoulder toward the neck: the sleeve turns down over the shoulder), owner })
//      -> { svg, wrist (clamped softly to the reach: put the hand HERE), elbow, dir }.   Draw the HAND FIRST, then the sleeve: the hand comes out of the cuff.
//   candle(x, y, k, { flame 0..1 (1 lit, 0 out), bend -1..1 (wind: + = to the right), smoke 0..1 (the thread after it went out), shake deg, t, dish: true }) -> svg.  x, y = the LEFT rim of the dish (the hand's grip); side -1 = the hand holds the right rim
//   cup(x, y, k, { tilt, steam 0..1, t, side }) -> svg.  x, y = middle of the cup; the painted K faces us; side = where the ear is
//   Tools for dul-bodies: path sample tubePts ink taperLine mixc f1 cloth SIZE natural wristFor
// Pure functions: no state, no random.
// ===================================================================
import * as DU from "../../legend-dul-look.mjs";
import { logArm, logHand } from "../../limbs.mjs";
const { M, E, clamp, lerp } = DU, D = Math.PI / 180;
export const mixc = DU.mix;
export const f1 = (v) => { const q = Math.round(v * 10) / 10; return Object.is(q, -0) ? "0" : q.toString().replace(/^(-?)0\./, "$1."); };

// ---------- drawing tools (screen px)
// a curve through hand-typed points; [x, y, 1] = a cut corner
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
// the ink: one even stroke, a second one pushed down right, so the line swells there
export function ink(d, w, { col = E.ink, swell = 0.2 } = {}) {
  const a = `fill="none" stroke="${col}" stroke-width="${f1(w)}" stroke-linejoin="round" stroke-linecap="round"`; if (!swell || w < 3) return `<path d="${d}" ${a}/>`;
  const id = DU.uid("i"), o = f1(w * swell); return `<path id="${id}" d="${d}" ${a}/><use href="#${id}" x="${o}" y="${o}"/>`;
}
export function taperLine(P, w, { col = E.ink, a = 0.12, b = 0.12, op = 1 } = {}) {
  const C = sample(P, 3); return `<path d="${path(tubePts(C, (s) => w / 2 * Math.max(0.12, Math.min(1, a > 0 ? 0.12 + s / a / 2.2 : 1, b > 0 ? 0.12 + (1 - s) / b / 2.2 : 1)), { tip: false }))}" fill="${col}"${op < 1 ? ` opacity="${op}"` : ""}/>`;
}
export const lineW = (k) => Math.max(3.5, 0.026 * k);
export const cloth = { dress: () => ({ f: M.dress, d: M.dressD, l: M.dressL }), shirt: () => ({ f: M.shirt, d: M.shirtD, l: M.shirtL }), grey: () => ({ f: M.grey, d: M.greyD, l: M.greyL }), coat: () => ({ f: M.coat, d: M.coatD, l: M.coatL }), apron: () => ({ f: M.apron, d: M.apronD, l: M.apron }) };
const lerp2 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
// a line that crosses itself: the loop is cut off at the crossing, which becomes a clean corner -> { L, at: corner | null }
function cutLoop(L) {
  for (let i = 0; i < L.length - 3; i++) for (let j = L.length - 2; j > i + 1; j--) {
    const [a, b, c, d] = [L[i], L[i + 1], L[j], L[j + 1]], r = [b[0] - a[0], b[1] - a[1]], q = [d[0] - c[0], d[1] - c[1]], z = r[0] * q[1] - r[1] * q[0]; if (Math.abs(z) < 1e-6) continue;
    const u = ((c[0] - a[0]) * q[1] - (c[1] - a[1]) * q[0]) / z, v = ((c[0] - a[0]) * r[1] - (c[1] - a[1]) * r[0]) / z; if (u < 0 || u > 1 || v < 0 || v > 1) continue;
    const p = [a[0] + r[0] * u, a[1] + r[1] * u, 1]; return { L: [...L.slice(0, i + 1), p, ...L.slice(j + 1)], at: p };
  }
  return { L, at: null };
}

// ---------- the poses. Units: 1 = wrist to finger tips of a flat hand; wrist 0,0; the hand points right, thumb up.
// m = the mitten, 12 points from the wrist's thumb side round the tips to the wrist's other side; t = thumb centre line; tw = its half widths; f = the one finger (hidden inside the mitten unless the pose points); n = two notches; arm = natural forearm direction
const A = {};
const F0 = [[0.3, -0.06], [0.4, -0.06], [0.48, -0.05], [0.54, -0.04]], N0 = [[[1.0, -0.045], [0.93, -0.05], [0.86, -0.05]], [[0.985, 0.075], [0.92, 0.07], [0.86, 0.065]]];
const add = (name, o) => { A[name] = { arm: 0, f: F0, fw: 0.07, n: N0, tw: [0.125, 0.1], ...o }; };
add("relax", { m: [[0, -0.16], [0.16, -0.2], [0.36, -0.245], [0.58, -0.25], [0.8, -0.21], [0.95, -0.11], [1.0, 0.03], [0.94, 0.15], [0.77, 0.22], [0.5, 0.24], [0.24, 0.21], [0, 0.16]], t: [[0.12, -0.07], [0.28, -0.2], [0.42, -0.31], [0.57, -0.36]], grip: [0.55, 0] });
add("rest", { m: [[0, -0.16], [0.16, -0.2], [0.36, -0.24], [0.58, -0.22], [0.78, -0.13], [0.92, 0.0], [0.955, 0.13], [0.87, 0.22], [0.7, 0.245], [0.48, 0.23], [0.22, 0.2], [0, 0.16]], t: [[0.12, -0.08], [0.3, -0.21], [0.47, -0.26], [0.63, -0.2]], n: [[[0.95, 0.06], [0.89, 0.035], [0.82, 0.02]], [[0.93, 0.17], [0.86, 0.14], [0.8, 0.12]]], grip: [0.6, 0.1], arm: 12 });
add("palm", { m: [[0, -0.16], [0.16, -0.22], [0.36, -0.29], [0.6, -0.305], [0.84, -0.26], [1.0, -0.14], [1.045, 0.02], [0.985, 0.17], [0.82, 0.265], [0.54, 0.285], [0.25, 0.235], [0, 0.16]], t: [[0.12, -0.08], [0.27, -0.27], [0.38, -0.42], [0.5, -0.55]], n: [[[1.03, -0.05], [0.94, -0.055], [0.86, -0.055]], [[1.015, 0.09], [0.93, 0.08], [0.86, 0.075]]], grip: [0.58, 0], arm: 0 });
add("cover", { m: [[0, -0.16], [0.16, -0.2], [0.36, -0.235], [0.6, -0.235], [0.83, -0.19], [0.98, -0.09], [1.02, 0.03], [0.96, 0.145], [0.8, 0.21], [0.52, 0.23], [0.24, 0.205], [0, 0.16]], t: [[0.12, -0.09], [0.3, -0.24], [0.48, -0.31], [0.66, -0.3]], grip: [0.66, 0.0], arm: -28 });
add("chest", { m: [[0, -0.16], [0.16, -0.215], [0.36, -0.27], [0.6, -0.28], [0.83, -0.225], [0.98, -0.105], [1.02, 0.045], [0.96, 0.18], [0.8, 0.265], [0.53, 0.275], [0.24, 0.23], [0, 0.16]], t: [[0.12, -0.08], [0.27, -0.25], [0.41, -0.37], [0.57, -0.42]], grip: [0.56, 0.0], arm: -20 });
add("fist", { m: [[0, -0.16], [0.12, -0.235], [0.28, -0.315], [0.46, -0.325], [0.62, -0.265], [0.71, -0.13], [0.735, 0.03], [0.69, 0.185], [0.56, 0.295], [0.36, 0.315], [0.16, 0.25], [0, 0.16]], t: [[0.14, -0.12], [0.28, -0.17], [0.41, -0.14], [0.5, -0.05]], tw: [0.13, 0.105], n: [[[0.735, 0.06], [0.66, 0.065], [0.59, 0.06]], [[0.69, 0.185], [0.62, 0.17], [0.55, 0.16]]], grip: [0.42, 0.0], arm: -10 });
add("hold", { m: [[0, -0.16], [0.13, -0.225], [0.29, -0.275], [0.46, -0.27], [0.63, -0.215], [0.75, -0.115], [0.785, 0.03], [0.73, 0.175], [0.58, 0.27], [0.36, 0.29], [0.16, 0.24], [0, 0.16]], t: [[0.13, -0.11], [0.31, -0.24], [0.49, -0.3], [0.67, -0.285]], tw: [0.125, 0.1], n: [[[0.785, 0.02], [0.71, 0.03], [0.64, 0.03]], [[0.735, 0.155], [0.665, 0.145], [0.6, 0.135]]], grip: [0.5, -0.17], arm: 0 });
add("grip", { m: [[0, -0.165], [0.15, -0.25], [0.33, -0.33], [0.53, -0.33], [0.69, -0.235], [0.775, -0.075], [0.775, 0.105], [0.695, 0.255], [0.54, 0.325], [0.35, 0.3], [0.16, 0.22], [0, 0.16]], t: [[0.12, -0.1], [0.22, -0.28], [0.29, -0.44], [0.4, -0.56]], tw: [0.13, 0.105], n: [[[0.785, 0.0], [0.71, 0.01], [0.63, 0.01]], [[0.75, 0.15], [0.68, 0.14], [0.61, 0.13]]], grip: [0.46, 0.0], arm: -30 });
add("chin", { m: [[0, -0.155], [0.18, -0.175], [0.38, -0.165], [0.58, -0.165], [0.76, -0.215], [0.9, -0.245], [0.98, -0.15], [0.94, 0.0], [0.79, 0.12], [0.53, 0.195], [0.25, 0.2], [0, 0.155]], t: [[0.14, -0.05], [0.29, -0.2], [0.39, -0.34], [0.46, -0.48]], tw: [0.12, 0.095], n: [[[0.985, -0.12], [0.9, -0.11], [0.83, -0.08]], [[0.945, 0.0], [0.87, -0.01], [0.8, 0.0]]], grip: [0.7, -0.2], arm: -20 });
add("button", { m: [[0, -0.16], [0.14, -0.2], [0.3, -0.215], [0.5, -0.18], [0.69, -0.12], [0.84, -0.06], [0.9, 0.03], [0.84, 0.13], [0.67, 0.21], [0.45, 0.25], [0.21, 0.22], [0, 0.16]], t: [[0.12, -0.1], [0.34, -0.24], [0.56, -0.25], [0.78, -0.12]], tw: [0.12, 0.09], n: [[[0.88, 0.075], [0.81, 0.06], [0.74, 0.045]], [[0.8, 0.155], [0.735, 0.13], [0.67, 0.11]]], grip: [0.88, -0.05], arm: 0 });
add("pointUp", { m: [[0, -0.16], [0.12, -0.235], [0.28, -0.315], [0.46, -0.325], [0.6, -0.265], [0.67, -0.13], [0.69, 0.03], [0.65, 0.185], [0.53, 0.29], [0.35, 0.31], [0.16, 0.25], [0, 0.16]], t: [[0.14, -0.1], [0.3, -0.12], [0.44, -0.07], [0.55, 0.03]], tw: [0.125, 0.1], f: [[0.4, -0.2], [0.65, -0.215], [0.88, -0.215], [1.06, -0.205]], fw: 0.098, n: [[[0.69, 0.06], [0.62, 0.065], [0.55, 0.06]], [[0.65, 0.185], [0.585, 0.17], [0.52, 0.16]]], grip: [1.0, -0.2], arm: 0 });
export const HANDS = A;
export const SIZE = { child: 0.47, small: 0.41, old: 0.52 };
const L2 = (a, b, u) => a.map((p, i) => [lerp(p[0], b[i][0], u), lerp(p[1], b[i][1], u)]);
function poseOf(name, to, u) {
  const a = A[name]; if (!a) throw new Error(`dul-hands: no pose "${name}" (have ${Object.keys(A).join(", ")})`); if (!to || !u) return a;
  const b = A[to]; if (!b) throw new Error(`dul-hands: no pose "${to}"`); if (u >= 1) return b;
  return { arm: lerp(a.arm, b.arm, u), m: L2(a.m, b.m, u), t: L2(a.t, b.t, u), f: L2(a.f, b.f, u), n: a.n.map((q, i) => L2(q, b.n[i], u)), tw: [lerp(a.tw[0], b.tw[0], u), lerp(a.tw[1], b.tw[1], u)], fw: lerp(a.fw, b.fw, u), grip: L2([a.grip], [b.grip], u)[0] };
}
export const natural = (name, o = {}) => { const v = poseOf(name, o.to, clamp(o.u ?? 0)).arm; return (o.side ?? 1) > 0 ? v : 180 - v; };
export const skinOf = () => ({ f: M.skin, s: M.skinS, l: M.skinL });
export function hand(name, o = {}) {
  const P = poseOf(name, o.to, clamp(o.u ?? 0)), k = o.k ?? 200, S = (SIZE[o.size ?? "child"]) * k * (o.scale ?? 1), side = o.side ?? 1, ang = (o.ang ?? 0) * D, sk = o.skin ?? skinOf(), w = o.w ?? lineW(k), X = o.x ?? 0, Y = o.y ?? 0, cs = Math.cos(ang), sn = Math.sin(ang);
  const T = (p) => { const x = p[0] * S * side, y = p[1] * S; return [X + x * cs - y * sn, Y + x * sn + y * cs]; };
  const line = `stroke="${E.ink}" stroke-width="${f1(w * 2)}" stroke-linejoin="round" stroke-linecap="round" fill="${E.ink}"`, m = P.m.map(T), md = path(m), id = DU.uid("h");
  // a bit of forearm under the cuff: wrist and hand are ONE silhouette (both inked first, both filled after)
  const fd = (o.fdir ?? (side > 0 ? P.arm : 180 - P.arm) + (o.ang ?? 0)) * D, q = (v) => [X + Math.cos(fd) * v, Y + Math.sin(fd) * v], stub = path(tubePts([q(-0.3 * S), q(-0.15 * S), q(0), q(0.1 * S)], (s) => S * lerp(0.17, 0.16, s)));
  const lt = o.lt ?? 1, tone = mixc(sk.f, sk.s, 0.5);
  let under = (o.noStub ? "" : `<path d="${stub}" ${line}/>`) + `<path d="${md}" ${line}/>`;
  const fTip = Math.hypot(P.f[3][0] - P.m[6][0], P.f[3][1] - P.m[6][1]), finger = P.f[3][0] > 0.6, fC = sample(P.f.map(T), 4), fd1 = finger ? path(tubePts(fC, () => P.fw * S)) : "";
  if (finger) under += `<path d="${fd1}" ${line}/>`;
  under += (o.noStub ? "" : `<path d="${stub}" fill="${sk.f}"/>`) + `<defs><path id="${id}" d="${md}"/></defs><use href="#${id}" fill="${tone}"/>` + (finger ? `<path d="${fd1}" fill="${sk.f}"/>` : "") + `<clipPath id="${id}c"><use href="#${id}"/></clipPath><g clip-path="url(#${id}c)"><use href="#${id}" x="${f1(0.05 * S * lt)}" y="${f1(-0.09 * S)}" fill="${sk.f}"/></g>`;
  if (S > 34) for (const l of P.n) under += taperLine(l.map(T), w * 0.62, { a: 0, b: 0.6 });
  // the thumb: ink that thins toward the root, so it grows out of the hand
  const tC = sample(P.t.map(T), 4), tw = (s) => lerp(P.tw[0], P.tw[1], s) * S, over = `<path d="${path(tubePts(tC.slice(2), (v) => { const u = lerp(2 / 12, 1, v); return tw(u) + w * clamp((u - 0.2) * 3.2) - (u < 0.2 ? 1 : 0); }))}" fill="${E.ink}"/><path d="${path(tubePts(tC, (s) => tw(s) * (s < 0.1 ? 0.7 : 1), { root: true }))}" fill="${sk.f}"/>` +
    `<path d="${path(tubePts(tC.slice(4), (s) => tw(0.4 + s * 0.6) * 0.45 * Math.sin(Math.PI * clamp(0.15 + s * 0.8))).map(([x, y]) => [x - 0.03 * S * lt, y + 0.045 * S]))}" fill="${sk.s}" opacity=".3"/>`;
  const at = { wrist: [X, Y], tip: T(finger ? P.f[3] : P.m[6]), thumb: T(P.t[3]), grip: T(P.grip) };
  if (o.owner) logHand({ owner: o.owner, wrist: at.wrist, tip: at.tip, grip: at.grip, pose: name, headH: k * (o.size === "old" ? 0.76 : 0.66), holds: o.holds, touch: o.touch, reach: o.reach, cover: o.cover, big: fTip < 0 });
  return { svg: under + (o.held ?? "") + over, under, over, at };
}
export function wristFor(name, o) { const P = poseOf(name, o.to, clamp(o.u ?? 0)), S = SIZE[o.size ?? "child"] * (o.k ?? 200) * (o.scale ?? 1), a = (o.ang ?? 0) * D, x = P.grip[0] * S * (o.side ?? 1), y = P.grip[1] * S; return [o.grip[0] - (x * Math.cos(a) - y * Math.sin(a)), o.grip[1] - (x * Math.sin(a) + y * Math.cos(a))]; }
export function handAt(name, o) { const [x, y] = wristFor(name, o); return hand(name, { ...o, x, y }); }

// ---------- the sleeve: ONE soft tube along a rounded elbow; the inner side never folds over itself, so there is no bump and no loop
export const REACH = { child: [0.74, 0.64], small: [0.62, 0.54], old: [0.86, 0.78] };
const WIDTH = { dress: [0.178, 0.168, 0.135, 0.112], shirt: [0.16, 0.158, 0.145, 0.142], grey: [0.19, 0.178, 0.15, 0.125], coat: [0.2, 0.192, 0.168, 0.155] };
export function arm(o) {
  const k = o.k, size = o.size ?? "child", [l1, l2] = (o.l ?? REACH[size]).map((v) => v * k), S = o.from; let W = o.to.slice(0, 2), dx = W[0] - S[0], dy = W[1] - S[1], d = Math.hypot(dx, dy) || 1;
  const max = (l1 + l2) * 0.995, soft = max * 0.95; if (d > soft) { const e = soft + (max - soft) * (1 - Math.exp(-(d - soft) / (max - soft))); W = [S[0] + dx / d * e, S[1] + dy / d * e]; dx = W[0] - S[0]; dy = W[1] - S[1]; d = e; }
  const near = Math.max(d, Math.abs(l1 - l2) + 0.1 * k), ca = clamp((l1 * l1 + near * near - l2 * l2) / (2 * l1 * near), -1, 1), a = Math.atan2(dy, dx) + (o.bend ?? 1) * Math.acos(ca);
  const El = o.elbow ?? [S[0] + Math.cos(a) * l1, S[1] + Math.sin(a) * l1], w = o.lw ?? lineW(k), ws = (o.widths ?? WIDTH[o.kind ?? "dress"]).map((v) => v * k * (o.w ?? 1) * (size === "small" ? 0.92 : 1)), c = o.cloth ?? cloth.dress();
  const fa = Math.atan2(W[1] - El[1], W[0] - El[0]), ua = Math.atan2(El[1] - S[1], El[0] - S[0]), f = [Math.cos(fa), Math.sin(fa)], n = [-f[1], f[0]], C1 = [W[0] - f[0] * 0.035 * k, W[1] - f[1] * 0.035 * k];
  const r = 0.44, a0 = lerp2(El, S, r), a1 = lerp2(El, C1, r), C = [];
  const rt = o.root, s1 = rt ? lerp2(S, a0, 0.5) : S; let nR = 0;   // root: the sleeve starts inside the shoulder line (toward the neck) and turns down over the shoulder in one curve
  if (rt) { const r0 = [S[0] + rt[0], S[1] + rt[1]], r1 = lerp2(r0, S, 0.3); C.push(r0); for (let i = 0; i <= 6; i++) { const u = i / 6; C.push([0, 1].map((q) => (1 - u) ** 2 * r1[q] + 2 * u * (1 - u) * S[q] + u * u * s1[q])); } nR = C.length; }
  for (let i = rt ? 1 : 0; i < 6; i++) C.push(lerp2(s1, a0, i / 6)); const iE = C.length + 5; for (let i = 0; i <= 10; i++) { const u = i / 10; C.push([0, 1].map((q) => (1 - u) ** 2 * a0[q] + 2 * u * (1 - u) * El[q] + u * u * a1[q])); } for (let i = 1; i <= 6; i++) C.push(lerp2(a1, C1, i / 6));
  const N = C.length, H = (s0) => { const s = clamp((s0 * (N - 1) - nR) / (N - 1 - nR)); const v = s * 3, i = Math.min(2, Math.floor(v)), e = v - i; return lerp(ws[i], ws[i + 1], e * e * (3 - 2 * e)); }, side = [[], []];
  for (let i = 0; i < N; i++) {
    const p = C[Math.max(0, i - 1)], q = C[Math.min(N - 1, i + 1)], t = Math.atan2(q[1] - p[1], q[0] - p[0]), h = H(i / (N - 1)), x1 = C[i][0] - p[0], y1 = C[i][1] - p[1], x2 = q[0] - C[i][0], y2 = q[1] - C[i][1], cr = x1 * y2 - y1 * x2, R = i && i < N - 1 && Math.abs(cr) > 1e-3 ? Math.hypot(x1, y1) * Math.hypot(x2, y2) * Math.hypot(q[0] - p[0], q[1] - p[1]) / (2 * Math.abs(cr)) : 1e9;
    for (const s of [0, 1]) { const sg = s ? 1 : -1, hh = Math.sign(cr) === sg ? Math.min(h, R * 0.92) : h, pt = [C[i][0] - Math.sin(t) * hh * sg, C[i][1] + Math.cos(t) * hh * sg], L = side[s], z = L[L.length - 1]; if (!z || i === N - 1 || Math.hypot(pt[0] - z[0], pt[1] - z[1]) > 0.045 * k) L.push(pt); }
  }
  const q0 = cutLoop(side[0]), q1 = cutLoop(side[1]), Lf = q0.L, Rt = q1.L, corner = q0.at ?? q1.at, cu = [C1[0] + f[0] * 0.022 * k, C1[1] + f[1] * 0.022 * k], e0 = Lf[Lf.length - 1], e1 = Rt[Rt.length - 1]; Lf[Lf.length - 1] = [...e0, 1]; Rt[Rt.length - 1] = [...e1, 1];
  const u0 = [Math.cos(ua), Math.sin(ua)], root = rt ? [S[0] + rt[0] * 1.1, S[1] + rt[1] * 1.1] : [S[0] - u0[0] * 0.05 * k, S[1] - u0[1] * 0.05 * k], rev = Rt.slice().reverse(), body = [[...Lf[0], 1], ...Lf.slice(1), cu, ...rev.slice(0, -1), [...Rt[0], 1], root], trim = (L, on) => { if (!on || on < 0.02) return L; let l = 0, i = 1; const want = (Math.hypot(rt[0], rt[1]) * 0.75 + ws[0] * (o.pit ?? 0.55)) * on; for (; i < L.length - 4 && l < want; i++) l += Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1]); return L.slice(i - 1); },
    lowL = rt && Lf[0][1] > Rt[0][1], hang = clamp((Math.sin(ua) - 0.5) / 0.4), nr = o.face, LfI = trim(Lf, rt && (nr ? Math.max(0.34, nr > 0 ? 1.7 * hang : 1 - hang) : +lowL)), RtI = trim(Rt, rt && (nr ? Math.max(0.34, nr > 0 ? 1 - hang : 1.7 * hang) : +!lowL)), open = [...LfI, cu, ...RtI.slice().reverse()], id = DU.uid("a"), lt = o.lt ?? 1;
  const bend = Math.abs(((fa - ua) / D + 540) % 360 - 180), inn = Math.sign(Math.sin(fa - ua)) || 1, m = [-Math.cos(ua) + Math.cos(fa), -Math.sin(ua) + Math.sin(fa)], ml = Math.hypot(m[0], m[1]) || 1, nn = [m[0] / ml, m[1] / ml], mid = C[iE], hE = ws[2];
  let ins = `<use href="#${id}" x="${f1(0.05 * k * lt)}" y="${f1(-0.05 * k)}" fill="${c.f}"/>`;
  if (o.inside) ins += o.inside({ S, El, W, f, n, u0, k });
  if (o.patch) { const q = (x, y) => [mid[0] - nn[0] * (0.42 - x) * hE - nn[1] * y * hE * 1.0, mid[1] - nn[1] * (0.42 - x) * hE + nn[0] * y * hE * 1.0], pp = [[...q(-0.5, -0.62), 1], [...q(0.42, -0.55), 1], [...q(0.5, 0.58), 1], [...q(-0.52, 0.64), 1]]; ins += `<path d="${path(pp)}" fill="${M.patch}" stroke="${E.ink}" stroke-width="${f1(w * 0.5)}" stroke-linejoin="round"/><path d="${path(pp.map((p) => [lerp(p[0], q(0, 0)[0], 0.2), lerp(p[1], q(0, 0)[1], 0.2), 1]))}" fill="none" stroke="${M.apronPat}" stroke-width="${f1(w * 0.36)}" stroke-dasharray="${f1(w * 0.9)} ${f1(w * 0.9)}"/>`; }
  const art = (pts, line, nm) => { const base = `<defs><path id="${nm}" d="${path(pts)}"/></defs><clipPath id="${nm}c"><use href="#${nm}"/></clipPath><use href="#${nm}" fill="${mixc(c.f, c.d, 0.62)}"/><g clip-path="url(#${nm}c)">` + ins.replaceAll("#" + id, "#" + nm);
    return base + (o.light?.a ? `<path d="${path(pts)}M-9000,-9000H9000V9000H-9000Z" fill-rule="evenodd" transform="translate(${f1(-0.055 * k * (o.light.from ?? 1))} ${f1(0.02 * k)})" fill="${o.light.col}" opacity="${f1(clamp(o.light.a) * 0.85 + 0.04)}"/>` : "") + `</g>` + line.map((l) => ink(path(l, false), w)).join(""); };
  let s;
  if (bend > 112 && !corner) {   // a tight fold: the forearm lies over the upper arm (key-I7, Kate's hand on her chest)
    const cut = (L) => L.reduce((b, p, i) => Math.hypot(p[0] - El[0], p[1] - El[1]) < Math.hypot(L[b][0] - El[0], L[b][1] - El[1]) ? i : b, 0), iL = cut(Lf), iR = cut(Rt), outL = Math.hypot(Lf[iL][0] - El[0], Lf[iL][1] - El[1]) < Math.hypot(Rt[iR][0] - El[0], Rt[iR][1] - El[1]);
    s = art([[...Lf[0], 1], ...Lf.slice(1, iL + 2), ...Rt.slice(0, iR + 2).reverse().slice(0, -1), [...Rt[0], 1], root], [Lf.slice(Lf.length - LfI.length, iL + 1), Rt.slice(Rt.length - RtI.length, iR + 1)].filter((l) => l.length > 1), id) + art([...Lf.slice(Math.max(0, iL - 1)), cu, ...Rt.slice(Math.max(0, iR - 1)).reverse()], [[...Lf.slice(outL ? iL - 1 : iL + 2), cu, ...Rt.slice(outL ? iR + 2 : iR - 1).reverse()]], id + "f");
  } else s = art(body, [open], id);
  const cb = (v) => [0, 1, 2].map((i) => { const y = (i - 1) * ws[3]; return [C1[0] - f[0] * (v - (i === 1 ? 0.022 : 0)) * k + n[0] * y, C1[1] - f[1] * (v - (i === 1 ? 0.022 : 0)) * k + n[1] * y]; });
  s += taperLine(cb(o.cuff ?? 0.075), w * 0.62, { a: 0, b: 0, col: mixc(c.d, E.ink, 0.6) });
  if (bend > 26 && (corner || bend <= 112)) {   // two cloth folds that start at the inner corner
    const i0 = corner ?? [mid[0] + nn[0] * hE * 0.96, mid[1] + nn[1] * hE * 0.96], g = clamp((bend - 26) / 40), q = (x, y) => [i0[0] - nn[0] * x * hE - nn[1] * y * hE * inn, i0[1] - nn[1] * x * hE + nn[0] * y * hE * inn];
    s += taperLine([q(-0.04, 0), q(0.3 * g, -0.12), q(0.72 * g, -0.42)], w * 0.72, { a: 0, b: 0.7 }) + taperLine([q(0.18, 0.12), q(0.42 * g, 0.3), q(0.62 * g, 0.62)], w * 0.6, { col: mixc(c.d, E.ink, 0.35), a: 0.3, b: 0.7 });
  }
  if (o.owner) logArm({ owner: o.owner, shoulder: S, elbow: El, wrist: W, k: 1, headH: k * (size === "child" ? 0.66 : size === "small" ? 0.56 : 0.76), headW: 0.7 * k, handLen: SIZE[size] * k, sleeveW: 2 * ws[0], cuff: W, glove: W, side: o.side ?? true, holding: !!o.holding, edge: o.edge, fore: o.fore ?? 1 });
  return { svg: s, wrist: W, elbow: El, dir: fa / D, udir: ua / D };
}

// ---------- props
// the hand's grip = the rim of the dish (key-I1: brass-yellow dish, thick cream candle)
export function candle(x, y, k, o = {}) {
  const s = o.side ?? 1, a = (o.shake ?? 0) * D, U = k / 100, w = lineW(k), fl = clamp(o.flame ?? 1), t = o.t ?? 0, T = (p) => { const X = p[0] * U * s, Y = p[1] * U; return [x + X * Math.cos(a) - Y * Math.sin(a), y + X * Math.sin(a) + Y * Math.cos(a), ...p.slice(2)]; }, P = (L) => path(L.map(T)), g = M.brass;
  let r = "";
  if (o.dish !== false) r += `<path d="${P([[-8, -3], [0, -6.5], [20, -7.5], [42, -6], [50, -2.5], [44, 6], [30, 12], [12, 12], [-2, 6]])}" fill="${g}"/><path d="${P([[-6, 0], [4, 5], [22, 7], [40, 5], [48, 0], [44, 7], [30, 13], [12, 13], [-2, 7]])}" fill="${M.brassD}" opacity=".75"/>` + ink(P([[-8, -3], [0, -6.5], [20, -7.5], [42, -6], [50, -2.5], [44, 6], [30, 12], [12, 12], [-2, 6]]), w) + taperLine([[-3, 0], [12, 2.6], [30, 2.6], [45, 0]].map(T), w * 0.5, { col: M.brassD });
  const c = [[11, -4], [11.5, -34], [13, -37], [17, -33.5], [24, -36.5], [31.5, -34], [32, -4], [21, -1]]; r += `<path d="${P(c)}" fill="${E.candle}"/><path d="${P([[24, -35], [31.5, -34], [32, -4], [21, -1], [25, -10]])}" fill="${mixc(E.candle, M.fire, 0.35)}"/>` + ink(P(c), w * 0.9);
  const wk = T([21.5, -44]); r += ink(path([T([21.5, -35]), wk], false), w * 0.55, { swell: 0 });
  if (fl > 0.02) {
    const b = clamp(o.bend ?? 0, -1, 1) * s, h = (30 + 2 * Math.sin(t * 17) + 1.4 * Math.sin(t * 29 + 1)) * fl, q = (u, v) => T([21.5 + v + b * 22 * u * u, -38 - h * u * (1 - 0.35 * Math.abs(b))]), W0 = 7.4 * Math.sqrt(fl), F = (m) => path([q(0, 0), q(0.18, W0 * m), q(0.45, W0 * 0.86 * m), q(0.74, W0 * 0.36 * m), [...q(m, 0), 1], q(0.72, -W0 * 0.44 * m), q(0.42, -W0 * 0.95 * m), q(0.17, -W0 * m)]);
    r += `<path d="${F(1)}" fill="${E.flame}"/>` + ink(F(1), w * 0.5, { col: M.fireD }) + `<path d="${F(0.58)}" fill="${E.flameCore}"/>`;
  }
  const sm = clamp(o.smoke ?? 0); if (sm > 0.02) { const L = Array.from({ length: 7 }, (_, i) => { const u = i / 6; return [wk[0] + Math.sin(u * 6 - t * 4) * 5 * U * u + (o.bend ?? 0) * 16 * U * u, wk[1] - u * 60 * U * sm]; }); r += taperLine(L, 3.6 * U, { col: mixc(M.wallLit, E.glint, 0.35), a: 0.1, b: 0.8, op: 0.7 * (1 - sm * 0.55) }); }
  return r;
}
export function cup(x, y, k, o = {}) {
  const s = o.side ?? 1, a = (o.tilt ?? 0) * D, U = k / 100, w = lineW(k), T = (p) => { const X = p[0] * U, Y = p[1] * U; return [x + X * Math.cos(a) - Y * Math.sin(a), y + X * Math.sin(a) + Y * Math.cos(a), ...p.slice(2)]; }, P = (L, c) => path(L.map(T), c), B = [[-16, -17], [-16.5, 0], [-13, 14], [-6, 18.5], [6, 18.5], [13, 14], [16.5, 0], [16, -17], [0, -13]];
  const id = DU.uid("k"), ear = [[15 * s, -9], [25 * s, -9], [27 * s, 1], [22 * s, 9], [13 * s, 9]];
  let r = `<path d="${P(ear, false)}" fill="none" stroke="${E.ink}" stroke-width="${f1(5 * U + w * 2)}" stroke-linecap="round"/><path d="${P(ear, false)}" fill="none" stroke="${M.plate}" stroke-width="${f1(5 * U)}" stroke-linecap="round"/>`;
  r += `<clipPath id="${id}"><path d="${P(B)}"/></clipPath><path d="${P(B)}" fill="${M.plate}"/><g clip-path="url(#${id})"><path d="${P([[6, -20], [20, -20], [20, 22], [-4, 22], [5, 12], [9, 0]])}" fill="${mixc(M.plate, M.apronD, 0.6)}"/><path d="${P([[-18, 13], [0, 16.5], [18, 13]], false)}" fill="none" stroke="${M.platePat}" stroke-width="${f1(2.4 * U)}"/></g>` + `<path d="${P([[-16, -17], [0, -20.5], [16, -17], [0, -13]])}" fill="${M.woodD}"/>` + ink(P(B), w * 0.9) + ink(P([[-16, -17], [0, -20.5], [16, -17]], false), w * 0.9);
  r += `<path d="${[[[-4.6, -8], [-5, 1], [-4.4, 9.5]], [[5, -8], [0.5, -2.5], [-4.4, 1.5]], [[-2.2, 0], [1.6, 4], [5.6, 9.5]]].map((l) => P(l, false)).join("")}" fill="none" stroke="${M.platePat}" stroke-width="${f1(3 * U)}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const st = clamp(o.steam ?? 0), t = o.t ?? 0; if (st > 0.02) for (const j of [-5, 5]) r += taperLine(Array.from({ length: 6 }, (_, i) => { const u = i / 5; return T([j + Math.sin(u * 5 - t * 2 + j) * 4 * u, -20 - u * 32]); }), 3 * U, { col: E.glint, a: 0.4, b: 0.6, op: 0.35 * st }); return r;
}
