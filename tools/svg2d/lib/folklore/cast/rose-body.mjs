// The Unquiet Grave: ROSE'S BODIES (neck, dress, arms, legs, back, Tom's coat). R2, 22 Dec 2026. Curves typed off rose-sheet-v2 (big front, side view) + key-I1 / I2 / I3 / I6 / I7 mirrored as the plan says.
// ============================== USAGE ==============================
//   import { roseBody, ARM } from "./rose-body.mjs";      UG.resetIds(); UG.mood(...) first in every frame.
//   const b = roseBody(pose, st)  -> { back, front, hands, handsUnder, holes: [[x, y, r]...], at: { headAt: { x, y, k, yaw, roll, pitch }, neck, chest, handL, handR, wristL, wristR ... } }   screen px
//   DRAW: head.back, b.back, b.front, head.front, b.hands (b.handsUnder before the thing the hand holds). Spread b.at.headAt into roseHead: the moving poses (low, hook, bedTurn, bend) move the head themselves.
//   st = { x, y, k (head centre and px per hh; default = the plan's anchor of that pose), stage, coat 0..1, lit 0..1 (light behind her: the holes glow), t, seed, sway (hh, cloth and arms, your own lag; default a slow drift),
//          lean deg, twist -1..1, rim: colour | null (edge light), hand: false (no hands), near / far: { target: [x, y] (wrist) | mouth: [x, y] (grave, kiss, bedReach: the lips her palm lies on: give head.at.mouth of Tom), ang (hand, deg: 0 right, 90 down), bend } }
//   She never breathes: only cloth and hanging things drift with t. All u / v / reach / hand / pull are LINEAR time 0..1, eased inside.
//   grave   { reach 0..1 }          1, 4: her right arm out of the turf (0 under the turf, .55 just under his lips, 1 on his mouth and round to his ear)
//   kiss    { out 0 | .5 | 1, hand 0..1 }   6, 9A, 9B   inEarth {} 5 | asleep {} 15A (knees drawn up)   coatBust { coat 0..1, swallow 0..1, reach [dx, dy] px: only neck + head bend on } 10 | backBust 11 | beamStand 12A | small 13
//   low     { v 0..1, to: { x, y, k } } 18A   hook { pull 0..1 } 18B   garden 20   bedBack 22 | bedTurn { u 0..1 } 23 | bedReach { hand 0..1 } 24A | bend { v 0..1, to } 24C | bedTop 25, 28
//   THE HAIR IS THE HEAD'S (roseHead hair). It falls to the knees and covers holes: 12 and 22 want { len: 1.6 }, 18A { mode: "curtains" }. b.holes lists every hole of dress / torso, also one under hair: pick the free ones for beams.
//   hook: the foot's hold is at.hold, the foot at.foot; roots and clods are in it. grave and hook bring a small heap of earth: set grass goes in front of it. bed poses run on below: the quilt goes over them.
//   Colours come from the mood; no pose needs a light of its own but rim (cold in 10, 18, 20, 24; warm in 11, 12, 13; null = none).
//   Gate: rose-body-proof.mjs is a board (TIMELINE, draw) with its .limb-warns.txt.
// ===================================================================
import * as UG from "../../legend-ug-look.mjs";
import * as UP from "../../legend-ug-plan.mjs";
import { logArm, logLeg } from "../../limbs.mjs";
import * as RC from "./rose-clay.mjs";
import { roseHand, WRIST } from "./ug-hands.mjs";
const { M, E, clamp, lerp, hash, mix } = UG, D = Math.PI / 180, TAU = Math.PI * 2;
// arm lengths in hh per stage: [upper, elbow to wrist, hand]. Upper 1.25 and forearm + hand 1.35 of a living person x 1 | 1.2 | 1.45: the same in every shot of a stage.
export const ARM = { 1: [1.25, 0.75, 0.74], 2: [1.5, 0.88, 0.74], 3: [1.81, 1.22, 0.74] };
const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const ss = (a, b, v) => ease((v - a) / (b - a));
const f1 = (v) => (Math.round(v * 10) / 10).toString().replace(/^(-?)0\./, "$1.");
const mid = (a, b, u = 0.5) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];

// ---------- lines and forms
// Catmull-Rom through points; p[2] = 1 is a sharp corner
function path(P, closed = true) {
  const N = P.length, at = (i) => closed ? P[(i + N) % N] : P[Math.max(0, Math.min(N - 1, i))]; let d = `M${f1(P[0][0])},${f1(P[0][1])}`;
  for (let i = 0; i < (closed ? N : N - 1); i++) {
    const a = at(i - 1), b = at(i), c = at(i + 1), e = at(i + 2), l = Math.hypot(c[0] - b[0], c[1] - b[1]);
    const tan = (p, q, r) => { if (q[2]) return [0, 0]; const x = r[0] - p[0], y = r[1] - p[1], m = Math.hypot(x, y) || 1, g = Math.min(m / 6, l * 0.4) / m; return [x * g, y * g]; };
    const t0 = tan(a, b, c), t1 = tan(b, c, e);
    d += b[2] && c[2] ? `L${f1(c[0])},${f1(c[1])}` : `C${f1(b[0] + t0[0])},${f1(b[1] + t0[1])} ${f1(c[0] - t1[0])},${f1(c[1] - t1[1])} ${f1(c[0])},${f1(c[1])}`;
  }
  return d + (closed ? "Z" : "");
}
const cr = (a, b, c, d, u) => 0.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u * u * u);
function sample(C, per = 5) { const r = [], g = (i) => C[Math.max(0, Math.min(C.length - 1, i))]; for (let i = 0; i < C.length - 1; i++) for (let j = 0; j < per; j++) r.push(C[0].map((_, q) => cr(g(i - 1)[q], g(i)[q], g(i + 1)[q], g(i + 2)[q], j / per))); r.push(C[C.length - 1].slice()); return r; }
// a limb: centre points [x, y, left half width, right half width] -> its two edges
function edges(C, per = 5) {
  const S = sample(C, per), L = [], R = [];
  S.forEach((p, i) => { const a = S[Math.max(0, i - 1)], b = S[Math.min(S.length - 1, i + 1)], x = b[0] - a[0], y = b[1] - a[1], m = Math.hypot(x, y) || 1; L.push([p[0] + y / m * p[2], p[1] - x / m * p[2]]); R.push([p[0] - y / m * p[3], p[1] + x / m * p[3]]); });
  return { L, R, S };
}
// a drawn line: thin at both ends (or w0 at its start), as a filled shape
function stroke(P, w, col, o = {}) {
  const S = sample(P.map((p) => [p[0], p[1]]), P.length > 9 ? 1 : P.length > 5 ? 2 : 4), n = S.length - 1, A = [], B = [];
  S.forEach((p, i) => { const a = S[Math.max(0, i - 1)], b = S[Math.min(n, i + 1)], x = b[0] - a[0], y = b[1] - a[1], m = Math.hypot(x, y) || 1, u = i / n, h = w / 2 * (o.w0 !== undefined ? lerp(o.w0, 0.12, u) : 0.14 + 0.86 * Math.sin(Math.PI * Math.min(1, u * 0.86 + 0.07))); A.push([p[0] + y / m * h, p[1] - x / m * h]); B.push([p[0] - y / m * h, p[1] + x / m * h]); });
  return `<path d="${path(A.concat(B.reverse()))}" fill="${col}"${o.op ? ` opacity="${o.op}"` : ""}/>`;
}

// ---------- the rig: a pose is typed in the px of its own plan frame (U = its k there, org = its head centre) and lands at st.x, st.y, st.k
function rig(V, st, o = {}) {
  const U = o.U ?? V.k, org = o.org ?? [V.x, V.y], k = st.k ?? V.k, X = st.x ?? V.x, Y = st.y ?? V.y, s = k / U, f = st.flip ? -1 : 1;
  const lean = (st.lean ?? 0) * D, pv = o.pivot, c = Math.cos(lean), q = Math.sin(lean);
  const W = (p0) => { const p = o.pre ? o.pre(p0) : p0; if (!lean || !pv) return p; const dx = p[0] - pv[0], dy = p[1] - pv[1]; return [pv[0] + dx * c - dy * q, pv[1] + dx * q + dy * c]; };
  const T = (p) => { const a = W(p); return [X + (a[0] - org[0]) * s * f, Y + (a[1] - org[1]) * s, ...(p.length > 2 ? [p[2]] : [])]; };
  const P = (L) => L.map(T), w = Math.max(3.5, 0.026 * k), t = st.t ?? 0, sd = st.seed ?? 1;
  const drift = (i = 0, a = 1) => (st.sway ?? 0) + 0.012 * a * Math.sin(TAU * t / (4.3 + 1.7 * hash(i + sd)) + i * 2.1 + sd);
  const R = { k, s, f, w, T, P, U, drift, st, V, stage: st.stage ?? 2, px: (v) => v * s, X, Y, defs: "", clayPat: "", dressPat: "" };
  // the hand-made grain of clay and linen: one tile each, fixed to the body
  const ci = UG.uid("rc"), di = UG.uid("rd"), wi = UG.uid("rw"), z = Math.max(0.55, k / 330), cell = 46; let a = "", b = "", e = "";
  if (o.coat) for (let i = 0; i < 26; i++) e += `<path d="M${f1(hash(i * 2.9 + 3) * 43)},${f1(hash(i * 6.1 + 7) * 43)}l${f1(1.4 + 2 * hash(i))},${f1((hash(i + 3) - 0.3) * 2.4)}" stroke="${i % 3 ? M.coatD : M.coatL}"/>`;
  for (let i = 0; i < 15; i++) a += `<path d="M${f1(hash(i * 3.1 + 5) * 44)},${f1(hash(i * 5.7 + 2) * 44)}h${f1(0.8 + 1.4 * hash(i))}" stroke="${i % 3 ? M.clayS : M.clayL}"/>`;
  for (let i = 0; i < 16; i++) b += `<path d="M${f1(hash(i * 2.3 + 9) * 42)},${f1(hash(i * 4.9 + 1) * 40)}${i % 2 ? "h" : "v"}${f1(1.5 + 2.6 * hash(i + 4))}" stroke="${i % 3 ? M.dressS : M.dress}"/>`;
  const pt = `patternUnits="userSpaceOnUse" width="${cell}" height="${cell}" patternTransform="translate(${f1(X)} ${f1(Y)}) scale(${(z * 1.15).toFixed(3)})"`;
  if (k >= 60) { R.defs = `<defs><pattern id="${ci}" ${pt}><g stroke-width="1.2" stroke-linecap="round" opacity=".42">${a}</g></pattern><pattern id="${di}" ${pt}><g stroke-width="1.1" stroke-linecap="round" opacity=".5">${b}</g></pattern>${e ? `<pattern id="${wi}" ${pt}><g stroke-width="1" stroke-linecap="round" opacity=".55">${e}</g></pattern>` : ""}</defs>`; R.coatPat = `url(#${wi})`; R.clayPat = `url(#${ci})`; R.dressPat = `url(#${di})`; }
  // colours: stage 3 linen is washed grey; `dark` = she stands against the light
  const dk = st.dark ?? 0, d = (c2) => dk ? mix(c2, M.clayD, dk) : c2, g = R.stage === 3 ? 0.42 : R.stage === 2 ? 0.12 : 0;
  R.C = { clay: d(M.clay), clayS: d(M.clayS), clayL: d(M.clayL), far: d(mix(M.clay, M.clayS, 0.8)), farS: d(mix(M.clayS, M.clayD, 0.5)), dress: d(mix(M.dress, M.clay, g)), dressS: d(mix(M.dressS, M.clayS, g)), dressD: d(mix(M.dressD, M.clayD, g)), in: mix(M.clayD, M.hole, 0.55) };
  return R;
}
// all shapes of one form run the same way round, so where they overlap nothing is cut out
const cw = (p) => { let a = 0; for (let i = 0; i < p.length; i++) { const q = p[(i + 1) % p.length]; a += p[i][0] * q[1] - q[0] * p[i][1]; } return a < 0 ? p.slice().reverse() : p; };
// one painted form of several overlapping screen-px shapes: ink round the UNION, flat fill, then `inside` clipped to it
function form(R, shapes, fill, inside = "", o = {}) {
  const id = UG.uid("rb"), d = shapes.map((p) => path(cw(p))).join(""), w = (o.w ?? R.w) * 2;
  return `<defs><path id="${id}" d="${d}"/>${inside || o.pat ? `<clipPath id="${id}c"><use href="#${id}"/></clipPath>` : ""}</defs>` + (o.ink === 0 ? "" : `<use href="#${id}" fill="${E.ink}" stroke="${E.ink}" stroke-width="${f1(w)}" stroke-linejoin="round"/>`) + `<use href="#${id}" fill="${fill}"/>` +
    (inside || o.pat ? `<g clip-path="url(#${id}c)">${inside}${o.pat && R.defs ? `<use href="#${id}" fill="${o.pat}"/>` : ""}${o.after ?? ""}</g>` : "");
}
const fillP = (P, col, op) => `<path d="${path(P)}" fill="${col}"${op ? ` opacity="${op}"` : ""}/>`;
// ribbon between two fractions of a limb's width: the hard-edged shadow side. side +1 = right edge, -1 = left edge
const ribbon = (e, side, from, col, thin = 0) => { const A = [], B = []; const hop = e.S.length > 24 ? 3 : 2; e.S.forEach((p, i) => { if (i % hop && i < e.S.length - 1) return; const q = side > 0 ? e.R[i] : e.L[i], n = e.S.length - 1, w = lerp(from * (1 + 0.18 * Math.sin(i * 0.9)), 0.78, thin ? ss(0.74, 1, i / n) : 0); A.push(mid(p, q, w)); B.push(mid(p, q, 1.3)); }); return fillP(A.concat(B.reverse()), col); };
const rimOn = (R, P, col, w = 0.05) => col ? stroke(P, w * R.k, col) : "";

// ---------- clay marks: R1's rose-clay, H1's hand
const HR = RC.HOLE_R;
const crackAt = (R, x, y, ang, len, seed, w = 0.011, branch = 1) => { const L = len * R.k, a = ang * D, b = (hash(seed) - 0.5) * 0.9; return RC.crack([[x, y], [x + Math.cos(a) * L * 0.5, y + Math.sin(a) * L * 0.5], [x + Math.cos(a + b) * L, y + Math.sin(a + b) * L]], { k: R.k, w, seed, branch }); };
const hole = (R, x, y, r, o = {}) => RC.hole(x, y, r, { k: R.k, squash: 0.86, ang: 8, lit: R.st.lit ?? 0, t: R.st.t ?? 0, seed: Math.round(r * 7 + (o.i ?? 0) * 13), ...o });
const roots = (R, x, y, len, seed, o = {}) => RC.roots([x, y], { len: len * R.k, k: R.k, seed, t: R.st.t ?? 0, ...o });
const withClay = (c, fn) => { if (!c) return fn(); const q = [M.clay, M.clayS, M.clayL]; [M.clay, M.clayS, M.clayL] = c; try { return fn(); } finally { [M.clay, M.clayS, M.clayL] = q; } };
// the shadow side of an arm runs on over the wrist and thins out on the back of the hand (clipped to the hand's own outline)
const handShade = (R, svg, W, dir, sh, col, z = 1) => { const id = /<clipPath id="([^"]+c)"/.exec(svg)?.[1]; if (!id) return ""; const a = dir * D, k = R.k * z, q = (u, v) => [W[0] + (Math.cos(a) * u - Math.sin(a) * v * sh) * k, W[1] + (Math.sin(a) * u + Math.cos(a) * v * sh) * k]; return `<g clip-path="url(#${id})">${fillP([q(-0.3, 0.052), q(0, 0.05), q(0.16, 0.08), q(0.3, 0.13), q(0.42, 0.24), q(0.2, 0.4), q(-0.3, 0.3)], col, 0.9)}</g>`; };
// ---------- one arm: S, W screen px; two bones of ARM length, the elbow on one fixed side; bare clay (stage 3) or in the wet sleeve (1, 2)
// o: { arm: "L" | "R", bend 1 | -1, S, W, ang (hand; default along the forearm), pose, far, sleeve 0..1 (how far down the sleeve goes), sh 1 | -1 shadow side, l: own lengths, w: width factor, marks, holeAt 0..1 }
function arm(R, o) {
  const k = R.k, [l1, l2] = (o.l ?? ARM[R.stage]).map((v) => v * k), S = o.S; let W = o.W; const dx = W[0] - S[0], dy = W[1] - S[1], dist = Math.hypot(dx, dy) || 1, dm = Math.min(dist, (l1 + l2) * 0.998);
  if (dm < dist) W = [S[0] + dx / dist * dm, S[1] + dy / dist * dm];
  const a = Math.atan2(dy, dx), c = clamp((l1 * l1 + dm * dm - l2 * l2) / (2 * l1 * dm), -1, 1), b = Math.acos(c) * (o.bend ?? 1), El = o.E ?? [S[0] + Math.cos(a + b) * l1, S[1] + Math.sin(a + b) * l1];
  const w = (o.w ?? 1) * k * (R.stage === 3 ? 1 : 0.95), bw = (o.bow ?? 0.075) * k, nx = -(El[1] - S[1]) / l1 * bw, ny = (El[0] - S[0]) / l1 * bw, m1 = mid(S, El, 0.45), m2 = mid(El, W, 0.42), sg = o.bend ?? 1;
  const C = [[S[0], S[1], 0.15 * w, 0.15 * w], [m1[0] + nx * sg, m1[1] + ny * sg, 0.118 * w, 0.112 * w], [El[0], El[1], 0.124 * w, 0.128 * w], [m2[0] - nx * sg * 0.35, m2[1] - ny * sg * 0.35, 0.116 * w, 0.108 * w], [W[0], W[1], WRIST.rose * k - R.w * 0.75, WRIST.rose * k - R.w * 0.75]];
  const e = edges(C, 3), n = e.S.length - 1, d0 = Math.atan2(e.S[1][1] - e.S[0][1], e.S[1][0] - e.S[0][0]), cap = [-0.5, 0, 0.5].map((q) => [S[0] - Math.cos(d0 + q * 1.9) * 0.15 * w * 1.05, S[1] - Math.sin(d0 + q * 1.9) * 0.15 * w * 1.05]);
  const outline = [...cap.slice().reverse().map((p) => p), ...e.R, ...e.L.slice().reverse()], sh = o.sh ?? 1, col = o.far ? R.C.far : R.C.clay, dirF = Math.atan2(e.S[n][1] - e.S[n - 2][1], e.S[n][0] - e.S[n - 2][0]) / D;
  let mk = ribbon(e, sh, 0.28, o.far ? R.C.farS : R.C.clayS, 1); const at = (u, v = 0) => { const i = Math.round(u * n), q = v > 0 ? e.R[i] : e.L[i]; return mid(e.S[i], q, Math.abs(v)); };
  let marks = ""; if (o.marks !== 0 && k > 90) for (const [u, v, g, l] of [[0.1, -sh * 0.3, 60, 0.34], [0.44, -sh * 0.2, 120, 0.42], [0.72, -sh * 0.3, 70, 0.36]]) { const q = at(u, v); marks += crackAt(R, q[0], q[1], g, l, Math.round(u * 31) + (o.far ? 7 : 1) + (o.seed ?? 0)); }
  let shapes = [outline];
  if (o.fold) {   // a sharp bend: two soft limbs and one round elbow in one skin
    const e1 = edges(C.slice(0, 3), 6), e2 = edges(C.slice(2), 6), ball = Array.from({ length: 10 }, (_, i) => [El[0] + Math.cos(i / 10 * TAU) * 0.13 * w, El[1] + Math.sin(i / 10 * TAU) * 0.13 * w]), t2 = (z) => [...z.R, ...z.L.slice().reverse()], n2 = e2.S.length - 1; shapes = [[...cap.slice().reverse(), ...t2(e1)], ball, t2(e2)];
    mk = ribbon(e1, sh, 0.28, R.C.clayS) + ribbon(e2, sh, 0.28, R.C.clayS, 1) + stroke([mid(e2.S[1], e2.L[1], 0.2), mid(e2.S[2], e2.L[2], 0.75), mid(e2.S[4], e2.L[4], 0.95)], 0.02 * k, R.C.farS); const g = mid(e2.S[7], e2.L[7], 0.1), g1 = mid(e1.S[4], e1.L[4], 0.1); marks = crackAt(R, g[0], g[1], 80, 0.34, 4) + crackAt(R, g1[0], g1[1], 100, 0.3, 8);
  }
  let s = form(R, shapes, col, mk, { pat: R.clayPat, after: marks });
  const holes = []; if (o.holeAt) { const q = at(o.holeAt, -sh * 0.15); holes.push([q[0], q[1], 0.05 * k]); s += hole(R, q[0], q[1], 0.05 * k, { squash: 0.76, ang: dirF - 90, root: o.root ? 1 : 0, rootLen: 6 }); }
  if (o.rim) s += rimOn(R, (sh > 0 ? e.L : e.R).slice(1, n - 1), o.rim, 0.045);
  if (o.weld) { const sg = Math.sign(o.weld[0] - S[0]) || 1, z = (x, y) => [S[0] + sg * x * k, S[1] + y * k]; s += fillP([z(-0.06, -0.09), z(0.06, -0.125), z(0.2, -0.1), z(0.24, 0.0), z(0.19, 0.12), z(0.07, 0.2), z(0.02, 0.06)], col) + stroke([z(0.13, 0.02), z(0.135, 0.13), z(0.125, 0.26)], R.w * 1.2, E.ink); }
  if (o.sleeve) { const q = Math.round(o.sleeve * n), CS = e.S.slice(0, q + 1).map((p, i) => { const u = i / q, fl = u > 0.7 ? (u - 0.7) / 0.3 : 0; return [p[0], p[1], p[2] + (0.05 + 0.10 * fl) * k, p[3] + (0.05 + 0.07 * fl) * k]; }), es = edges(CS, 1), z = es.S.length - 1, cE = es.S[z], pe = es.S[z - 1], g = Math.atan2(cE[1] - pe[1], cE[0] - pe[0]), hem = [mid(es.R[z], es.L[z], 0.3), mid(es.R[z], es.L[z], 0.7)].map((p) => [p[0] + Math.cos(g) * 0.05 * k, p[1] + Math.sin(g) * 0.05 * k]);
    const cc = cap.map((p) => [S[0] + (p[0] - S[0]) * 1.35, S[1] + (p[1] - S[1]) * 1.35]).reverse(), SO = [...cc, ...es.R.slice(0, z), [...es.R[z], 1], ...hem, [...es.L[z], 1], ...es.L.slice(0, z).reverse()];
    const F = (i, v0, j, v1) => [mid(es.S[i], v0 > 0 ? es.R[i] : es.L[i], Math.abs(v0)), mid(es.S[Math.round((i + j) / 2)], v0 > 0 ? es.R[Math.round((i + j) / 2)] : es.L[Math.round((i + j) / 2)], Math.abs(v0) * 0.6), mid(es.S[j], v1 > 0 ? es.R[j] : es.L[j], Math.abs(v1))];
    s += form(R, [SO], o.far ? mix(R.C.dress, R.C.dressS, 0.6) : R.C.dress, ribbon(es, sh, 0.3, R.C.dressS) + stroke(F(Math.round(z * 0.55), 0.7, z, 0.35), 0.03 * k, R.C.dressD) + stroke(F(Math.round(z * 0.3), -0.75, Math.round(z * 0.62), 0.1), 0.026 * k, R.C.dressD) + stroke(F(Math.round(z * 0.7), -0.5, z, -0.5), 0.024 * k, R.C.dressD), { pat: R.dressPat });
    if (o.wet) s += `<g opacity=".9">${stroke([mid(es.L[z], es.R[z], 0.2), mid(es.L[z], es.R[z], 0.5), mid(es.L[z], es.R[z], 0.8)].map((p) => [p[0], p[1] - 0.02 * k]), 0.03 * k, M.dirt)}</g>`; }
  logArm({ owner: `rose.${o.arm ?? "R"}`, shoulder: S, elbow: El, wrist: W, k: 1, headH: R.k, creature: true, fore: o.fore ?? 1, side: true, edge: o.edge });
  let h = { under: "", over: "", at: { wrist: W, palm: W, tip: W, grip: W } };
  if (R.st.hand !== false && o.pose !== null) h = withClay(o.far && [R.C.far, R.C.farS, R.C.clay], () => roseHand(o.pose ?? "hang", { x: W[0], y: W[1], k, ang: o.ang ?? dirF, fdir: dirF, side: o.side ?? 1, light: o.light ?? 1, w: R.w, hole: o.handHole ?? 0, u: o.u, to: o.to, owner: `rose.${o.arm ?? "R"}`, touch: o.touch, rim: o.handRim, rimDir: o.rimDir }));
  if (h.over && !o.noShade) h = { ...h, over: h.over + handShade(R, h.over, W, dirF, sh, o.far ? R.C.farS : R.C.clayS, 1) };
  return { arm: s, h, S, E: El, W, dir: dirF, holes, e };
}
// ---------- cloth, legs, spine
// a piece of linen or coat. All in pose px: L outline, o { fill, shade, sh: [polys], folds: [[pts, w px]], lights, slits: [polys], dirt: [poly], holes: [[x, y, i, extra]], pat }
function cloth(R, L, o = {}) {
  const C = R.C, F = o.fill ?? C.dress, S = o.shade ?? C.dressS, Dk = o.dark ?? C.dressD, P = R.P, u = R.s; let s = "";
  for (const p of o.sh ?? []) s += fillP(P(p), S);
  for (const [p, w = 6] of o.folds ?? []) s += stroke(P(p), w * u, Dk);
  for (const [p, w = 5] of o.lights ?? []) s += stroke(P(p), w * u, o.light ?? M.clayL, { op: 0.75 });
  let a = ""; for (const p of o.slits ?? []) { const q = path(P(p)); a += `<path d="${q}" fill="${C.in}" stroke="${E.ink}" stroke-width="${f1(R.w * 0.62)}" stroke-linejoin="round"/>`; }
  let dt = ""; for (const p of o.dirt ?? []) { const q = P(p), n = q.length - 2; dt += fillP(q, M.dirt, 0.93) + fillP(q.map(([x, y], i) => i < n ? [x, y + 0.1 * R.k * (0.6 + hash(i * 3.7)), ] : [x, y]), M.dirtD, 0.55); for (let i = 1; i < n; i++) if (hash(i * 5.3 + n) > 0.35) { const c = mid(q[i - 1], q[i], hash(i * 2.9)), z = R.k * (0.012 + 0.018 * hash(i * 8.1)); dt += `<ellipse cx="${f1(c[0])}" cy="${f1(c[1] - R.k * (0.05 + 0.14 * hash(i * 4.4)))}" rx="${f1(z * 0.8)}" ry="${f1(z * 1.3)}" fill="${M.dirt}"/>`; } }
  a = dt + a;
  for (const [p, w = 5] of o.lines ?? []) a += stroke(P(p), w * u, E.ink);
  return form(R, [P(L)], F, s, { pat: o.pat ?? R.dressPat, after: a });
}
const holesOn = (R, H, o = {}) => { const out = []; let s = ""; H.forEach(([x, y, i, sq = 0.86, an = 6], j) => { const p = R.T([x, y]), r = HR[i] * R.k; out.push([p[0], p[1], r]); s += hole(R, p[0], p[1], r, { squash: sq, ang: an, i: j, ...o, lit: Array.isArray(o.lit) ? o.lit[j] ?? 0 : o.lit ?? R.st.lit ?? 0 }); }); return { s, holes: out }; };
// torn hem: corner points -> strips with sharp tips that swing a little
const tear = (R, H, amp = 1) => H.map((p, i) => p[2] ? [p[0] + R.drift(i * 3 + 1, 1.6 * amp) * R.U * (i % 2 ? 0.6 : 1.3), p[1], 1] : p);
// the washed-out hem: n uneven strips hanging from the line b (right) -> a (left), each with a blunt torn tip; len = the longest (pose units)
function strips(R, a, b, len, seed, n = 7, o = {}) {
  const W = Array.from({ length: n }, (_, i) => 0.55 + 0.9 * hash(seed + i * 2.7)), T = W.reduce((x, y) => x + y, 0), P = []; let u = 0;
  for (let i = 0; i < n; i++) { const u0 = u / T, u1 = (u += W[i]) / T, p = mid(b, a, u0), q = mid(b, a, u1), w = Math.hypot(q[0] - p[0], q[1] - p[1]), l = len * (0.24 + 0.76 * hash(seed + i * 5.3 + 1)), nt = i ? len * 0.2 * hash(seed + i * 3.9) : 0, sw = R.drift(seed + i, 1.8) * R.U, tx = lerp(p[0], q[0], 0.35 + 0.35 * hash(seed + i * 7.1)) + sw, ty = Math.max(p[1], q[1]) + l, tw = w * (0.05 + 0.07 * hash(seed + i));
    if (i || o.first) P.push([p[0], p[1] - nt, 1]); P.push([lerp(p[0], tx, 0.24) + w * 0.03, lerp(p[1], ty, 0.42)], [tx + tw, ty - len * 0.03, 1], [tx - tw, ty, 1], [lerp(q[0], tx, 0.3) + sw * 0.2, lerp(q[1], ty, 0.34)]); }
  return P;
}
// earth soaked up into the cloth: an uneven upper edge between two points, filled down to y1
const soaked = (a, b, y1, amp, seed, n = 9) => { const P = []; for (let i = 0; i <= n; i++) { const p = mid(a, b, (i + (i && i < n ? (hash(seed + i) - 0.5) * 0.6 : 0)) / n); P.push([p[0], p[1] - amp * (i % 2 ? 0.45 + 0.55 * hash(seed + i * 3.1) : 0.25 * hash(seed + i * 1.7))]); } return [...P, [b[0], y1, 1], [a[0], y1, 1]]; };
// a leg: hip -> knee -> ankle + foot, one soft clay form. ft = degrees the foot is turned (0 flat, toes to screen left (dir -1) or right (1); -70 toes into the earth)
function leg(R, o) {
  const k = R.k, [l1, l2] = [1.86 * k, 1.8 * k], S = o.hip, W = o.ankle, dx = W[0] - S[0], dy = W[1] - S[1], ds = Math.hypot(dx, dy), dm = Math.min(ds, (l1 + l2) * 0.999), a = Math.atan2(dy, dx), b = Math.acos(clamp((l1 * l1 + dm * dm - l2 * l2) / (2 * l1 * dm), -1, 1)) * (o.bend ?? 1), K = [S[0] + Math.cos(a + b) * l1, S[1] + Math.sin(a + b) * l1], w = k * (o.w ?? 1), dir = o.dir ?? -1;
  const e = edges([[...S, 0.2 * w, 0.2 * w], [...mid(S, K, 0.5), 0.17 * w, 0.17 * w], [...K, 0.13 * w, 0.13 * w], [...mid(K, W, 0.4), 0.125 * w, 0.12 * w], [...W, 0.08 * w, 0.08 * w]], 3), c = Math.cos((o.ft ?? 0) * D), q = Math.sin((o.ft ?? 0) * D);
  const Z = ([x, y]) => { const X = -x * dir * k, Y = y * k, cx = c * X + (dir < 0 ? -1 : 1) * -q * Y * (dir < 0 ? 1 : 1), cy = (dir < 0 ? 1 : -1) * q * X + c * Y; return [W[0] + cx, W[1] + cy]; };
  const foot = [[0.085, -0.12], [0.1, 0.02], [0.15, 0.12], [0.1, 0.2], [-0.06, 0.205], [-0.26, 0.19], [-0.5, 0.21], [-0.66, 0.2], [-0.67, 0.14], [-0.5, 0.1], [-0.28, 0.03], [-0.1, -0.12]].map(Z), side = o.sh ?? 1, col = o.far ? R.C.far : R.C.clay;
  const sh = ribbon(e, side, 0.25, o.far ? R.C.farS : R.C.clayS) + fillP([[0.2, 0.1], [0.02, 0.12], [-0.3, 0.13], [-0.7, 0.18], [-0.7, 0.3], [0.2, 0.3]].map(Z), o.far ? R.C.farS : R.C.clayS);
  const q1 = mid(K, W, 0.35), q2 = mid(K, W, 0.7);
  const s = form(R, [[...e.R, ...e.L.slice().reverse()], foot], col, sh, { pat: R.clayPat, after: k > 90 ? crackAt(R, q1[0], q1[1], 80, 0.4, 3 + (o.seed ?? 0)) + crackAt(R, q2[0] - 0.02 * k, q2[1], 110, 0.3, 9 + (o.seed ?? 0), 0.009) : "" });
  logLeg({ owner: `rose.${o.leg}`, fig: "rose", hip: S, knee: K, ankle: W, heel: Z([0.12, 0.2]), toe: Z([-0.66, 0.18]), k: 1, headH: k, fwd: [dir, 0], creature: true, planted: o.planted ?? false });
  return { s, K, Z, e };
}
// neck, or neck + starved back in one piece: C = [x, y, half width right of the way, left of it] in pose px, from the hips / chest up to the skull. bumps: [from, to, count] vertebrae on the outer edge (side +1 = R)
function spine(R, C, o = {}) {
  const s0 = R.s, e = edges(C.map((p) => [...R.T([p[0], p[1]]), p[2] * s0, p[3] * s0]), o.per ?? 7), n = e.S.length - 1, side = o.side ?? 1, B = side > 0 ? e.R : e.L, k = R.k; let marks = "";
  if (o.bumps) { const [a, b, c] = o.bumps; for (let i = 0; i <= n; i++) { const u = (i / n - a) / (b - a); if (u < 0 || u > 1) continue; const v = (0.5 - 0.5 * Math.cos(TAU * u * c)) * Math.sin(Math.PI * clamp(u * 1.1 + 0.05)), d = [B[i][0] - e.S[i][0], B[i][1] - e.S[i][1]], m = Math.hypot(...d) || 1; B[i] = [B[i][0] + d[0] / m * v * 0.028 * k, B[i][1] + d[1] / m * v * 0.028 * k]; }
    for (let j = 0; j < c; j++) { const i = Math.round((a + (j + 0.5) / c * (b - a)) * n), g = (z, v) => mid(e.S[clamp(i + z, 0, n)], B[clamp(i + z, 0, n)], v); const z = Math.max(1, Math.round((b - a) * n / c * 0.42)); marks += stroke([g(-z, 0.98), g(-z >> 1, 0.8), g(0, 0.72), g(z >> 1, 0.8), g(z, 0.98)], 0.022 * k, o.shade ?? R.C.clayS) + stroke([g(-z >> 1, 0.99), g(0, 0.92), g(z >> 1, 0.99)], 0.016 * k, R.C.clayL); } }
  const inn = side > 0 ? -1 : 1, out = [...e.R, ...e.L.slice().reverse()];
  const s = form(R, [out, ...(o.plus ?? [])], o.col ?? R.C.clay, ribbon(e, o.sh ?? inn, o.shFrom ?? 0.3, o.shade ?? R.C.clayS) + marks + (o.inside ?? ""), { pat: R.clayPat, after: o.after ?? "" });
  return { s, e, B, at: (u, v = 0) => { const i = Math.round(u * n); return mid(e.S[i], (v > 0 ? e.R : e.L)[i], Math.abs(v)); } };
}
const clod = (x, y, r, seed, col = M.clod, hi = M.clodL) => { const P = Array.from({ length: 7 }, (_, i) => { const a = i / 7 * TAU, q = r * (0.75 + 0.4 * hash(seed + i * 3)); return [x + Math.cos(a) * q * 1.15, y + Math.sin(a) * q * 0.82]; }); return `<path d="${path(P)}" fill="${col}" stroke="${E.ink}" stroke-width="${f1(Math.max(1.6, r * 0.16))}"/><path d="M${f1(x - r * 0.45)},${f1(y - r * 0.2)}q${f1(r * 0.3)},${f1(-r * 0.32)} ${f1(r * 0.75)},${f1(-r * 0.12)}" fill="none" stroke="${hi}" stroke-width="${f1(Math.max(1.2, r * 0.14))}" stroke-linecap="round"/>`; };
const earthHeap = (R, x, y, w, h, seed, n = 12) => { const md = Array.from({ length: 9 }, (_, i) => { const u = i / 4 - 1; return [x + u * w * 0.56, y - h * (1 - u * u) * (0.8 + 0.35 * hash(seed + i * 2.2)) + (Math.abs(u) > 0.9 ? 0.02 * R.k : 0)]; }); let s = form(R, [[...md, [x + w * 0.3, y + 0.07 * R.k], [x - w * 0.3, y + 0.07 * R.k]]], M.dirt, stroke(md.slice(1, 6).map((p) => [p[0], p[1] + 0.05 * R.k]), 0.03 * R.k, M.clod), { w: R.w * 0.8 }); const L = []; for (let i = 0; i < n; i++) { const u = (hash(seed + i * 1.9) * 2 - 1); L.push([x + u * w / 2, y - h * (1 - u * u) * (0.15 + 0.75 * hash(seed + i * 4.3)), (0.075 + 0.06 * hash(seed + i)) * R.k, i]); } L.sort((a, b) => a[1] - b[1]); for (const c of L) s += clod(c[0], c[1], c[2], seed + c[3]); return s; };
const pack = (R, o) => ({ back: "", front: "", hands: "", handsUnder: "", holes: [], ...o, back: R.defs + (o.back ?? ""), at: { headAt: { x: R.X, y: R.Y, k: R.k, yaw: R.V.yaw ?? 0, roll: R.V.roll ?? 0, pitch: R.V.pitch ?? 0, ...(o.head ?? {}) }, ...(o.at ?? {}) } });
const q3 = (a, b, c, v) => { const l0 = (v - 0.6) * (v - 1) / 0.6, l1 = v * (v - 1) / (0.6 * -0.4), l2 = v * (v - 0.6) / 0.4; return a.map((p, i) => p.map((x, j) => j > 1 && x === b[i][j] ? x : x * l0 + b[i][j] * l1 + c[i][j] * l2)); };   // three drawn keys (v 0, .6, 1), one soft way through them
const A = (n) => UP.VIEWS[n].at;
const rimC = (st, def) => st.rim === undefined ? def : st.rim;
const POSE = {};

// where the wrist goes so that her palm lies on a mouth
const onMouth = (m, ang, k) => [m[0] - Math.cos(ang * D) * 0.25 * k, m[1] - Math.sin(ang * D) * 0.25 * k];
// ================= THE GRAVE, stage 1 =================
POSE.grave = (st) => {
  const R = rig(A("SIDE").r, { stage: 1, ...st }), n = { ...(st.near ?? {}) }, V = (p) => [st.ox ? p[0] + st.ox : p[0], p[1]];
  const u = clamp(st.reach ?? 1), mouth = n.target ? null : A("SIDE").mouth, g = n.ang ?? -160, W1 = n.target ?? onMouth(n.mouth ?? R.T([478, 1008]), g, R.k), hh = R.k, a = ss(0, 0.55, u), b = ss(0.55, 1, u);
  const W0 = [W1[0] + 0.12 * hh, W1[1] + 1.25 * hh], Wm = [W1[0] + 0.1 * hh, W1[1] + 0.3 * hh], W = u < 0.55 ? mid(W0, Wm, a) : mid(Wm, W1, b); W[0] += Math.sin(Math.PI * clamp((u - 0.55) / 0.45)) * 0.05 * hh;
  const ang = lerp(lerp(-84, -92, a), g, b), root = [W1[0] + 0.03 * hh, W1[1] + 0.76 * hh], El = [root[0] + 0.03 * hh, Math.max(W[1] + 0.72 * hh, root[1])];
  const o = arm(R, { arm: "R", S: [El[0] + 0.02 * hh, El[1] + 0.12 * hh], E: El, W, l: [9, 9], ang, pose: "curl", to: "coverMouth", u: b, side: n.side ?? -1, sh: -1, sleeve: 0, marks: 0, edge: true, touch: b > 0.95 ? { id: "tom", at: mouth ? [mouth.x, mouth.y] : W } : undefined });
  // the wet sleeve of the dress stands out of the earth, the long wrist comes out of it
  const top = mid(W, El, 0.42), yT = Math.max(root[1] + 0.02 * hh, top[1] + 0.2 * hh), gy0 = Math.max(root[1] + 0.12 * hh, yT), d = R.drift(1, 0.5) * hh * 0.4, w = 0.17 * hh, S = [[top[0] - w + d, top[1], 1], [top[0], top[1] + 0.045 * hh], [top[0] + w * 0.95 + d, top[1] - 0.03 * hh, 1], [El[0] + w * 1.12, yT - 0.1 * hh], [El[0] + w * 1.25, gy0 + 0.1 * hh, 1], [El[0] - w * 1.15, gy0 + 0.1 * hh, 1], [El[0] - w * 1.05, yT - 0.1 * hh]];
  const sl = form(R, [S], R.C.dress, fillP([[S[0][0] - 9, S[0][1]], [S[0][0] + w * 0.55, S[0][1]], [El[0] - w * 0.35, yT - 0.05 * hh], [El[0] - w * 0.6, yT + 0.4 * hh], [El[0] - w * 2, yT + 0.4 * hh]], R.C.dressS) + stroke([[S[2][0] - w * 0.6, S[2][1] + 0.05 * hh], [El[0] + w * 0.2, yT - 0.2 * hh], [El[0] + w * 0.5, yT + 0.2 * hh]], 0.028 * hh, R.C.dressD) + stroke([[S[2][0] - w * 0.15, S[2][1] + 0.1 * hh], [El[0] + w * 0.75, yT - 0.1 * hh], [El[0] + w * 0.9, yT + 0.2 * hh]], 0.018 * hh, R.C.dressD) + fillP([[El[0] - w * 2, yT - 0.02 * hh], [El[0] - w * 0.8, yT - 0.13 * hh], [El[0] - w * 0.2, yT - 0.03 * hh], [El[0] + w * 0.5, yT - 0.17 * hh], [El[0] + w * 2, yT - 0.06 * hh], [El[0] + w * 2, yT + 0.5 * hh], [El[0] - w * 2, yT + 0.5 * hh]], M.dirt, 0.95), { pat: R.dressPat, after: stroke([[S[0][0] + 0.02 * hh, S[0][1] + 0.05 * hh], [top[0], top[1] + 0.09 * hh], [S[2][0] - 0.02 * hh, S[2][1] + 0.05 * hh]], 0.018 * hh, R.C.dressD) });
  const gx = El[0], gy = root[1] + 0.12 * hh, heap = earthHeap(R, gx, gy + 0.05 * hh, 0.95 * hh, 0.2 * hh, 5, 13) + UG.blades(gx - 0.42 * hh, gx + 0.46 * hh, gy + 0.12 * hh, 0.3 * hh, 9, 3, [M.grass, M.grassL, M.grassD], 0.1);
  const vis = W[1] < gy + 0.1 * hh, cid = UG.uid("rg"), clip = `<clipPath id="${cid}"><rect x="-900" y="-900" width="3000" height="${f1(gy + 0.08 * hh + 900)}"/></clipPath>`;
  return pack(R, { front: heap, hands: vis ? `${clip}<g clip-path="url(#${cid})">${o.arm}${o.h.under}${o.h.over}${sl}</g>${heap}` : heap, at: { handR: o.h.at, wristR: o.W, turf: gy } });
};
// ================= THE KISS =================
POSE.kiss = (st) => {
  const out = st.out ?? 1, R = rig(A("KISS").r, { stage: out > 0 ? 2 : 1, ...st }, { pivot: [940, 1960] }), P = R.P, k = R.k, dy = lerp(70, -50, out), Y = (L) => L.map((p) => [p[0], p[1] + dy, ...p.slice(2)]), n = st.near ?? {};
  const neck = spine(R, [[930, 1800 + dy, 105, 120], [903, 1640 + dy, 74, 84], [886, 1480 + dy * 0.6, 66, 74], [884, 1330, 66, 76], [912, 1160, 70, 92]], { sh: 1, shFrom: 0.42, side: -1 });
  const q = neck.at(0.48, -0.45), c = crackAt(R, q[0], q[1], -75, 0.36, 4, 0.012, 2), q2 = neck.at(0.3, 0.2);
  const D1 = Y([[812, 1668, 1], [900, 1712], [1010, 1625, 1], [1070, 1668], [1140, 1790], [1160, 2150, 1], [600, 2150, 1], [640, 1960], [700, 1810], [765, 1712]]);
  const dress = cloth(R, D1, { sh: [Y([[590, 2160], [640, 1960], [700, 1810], [770, 1700], [800, 1770], [760, 1900], [735, 2160]]), Y([[985, 1830], [1010, 1900], [1000, 2160], [930, 2160], [955, 1960]])], folds: [[Y([[830, 1705], [842, 1800], [815, 1960]]), 15], [Y([[880, 1735], [902, 1850], [890, 2060]]), 13], [Y([[950, 1715], [985, 1810], [975, 1930]]), 15], [Y([[1030, 1690], [1062, 1800], [1058, 1960]]), 12]], lights: [[Y([[860, 1745], [872, 1830], [858, 1930]]), 8]] });
  const band = cloth(R, Y([[800, 1652, 1], [895, 1696], [1010, 1606, 1], [1024, 1640, 1], [905, 1735], [806, 1690, 1]]), { sh: [Y([[790, 1650], [850, 1690], [840, 1730], [790, 1700]])] });
  const hs = holesOn(R, Y([[1018, 1770, 4], [720, 1880, 3]]), out > 0 ? {} : { u: 1 }), nh = R.stage >= 2 ? hole(R, q2[0], q2[1], HR[3] * k, { squash: 0.7, root: 1, rootLen: 5 }) : "";
  const tie = stroke(P(Y([[826, 1705], [790, 1760], [800, 1830]])), 0.02 * k, E.ink) + stroke(P(Y([[826, 1705], [838, 1770], [822, 1850]])), 0.02 * k, E.ink) + stroke(P(Y([[826, 1705], [838, 1770], [822, 1848]])), 0.009 * k, R.C.dress);
  // the arm: from the shoulder down out of the frame, up again between the two mouths
  const h = clamp(st.hand ?? 0), e = ease(h), L = A("KISS").lips, g = n.ang ?? -155, W1 = n.target ?? onMouth(n.mouth ?? R.T([L.x - 20, L.y + 6]), g, k), W0 = R.T([612, 2130]), W = [lerp(W0[0], W1[0], e) - Math.sin(Math.PI * e) * 0.05 * k, lerp(W0[1], W1[1], e)];
  const f2 = ARM[R.stage][1] * k, o = arm(R, { arm: "R", S: R.T([830, 1780 + dy]), W, E: [W[0] + f2 * lerp(0.1, 0.27, e), W[1] + f2 * lerp(0.99, 0.96, e)], fore: 0.6, ang: lerp(-80, g, ss(0.35, 1, h)), pose: "curl", to: "coverMouth", u: ss(0.3, 0.95, h), side: n.side ?? -1, sh: -1, sleeve: 0.8, marks: 0, edge: true, handHole: st.handHole ?? 0, touch: h > 0.95 ? { id: "tom", at: [L.x, L.y] } : undefined });
  const rim = rimC(st, null), rm = rim ? rimOn(R, neck.e.L.slice(3, 26), rim, 0.03) : "";
  return pack(R, { back: "", front: (h > 0.02 ? o.arm : "") + neck.s + c + nh + dress + band + hs.s + tie + rm, hands: h > 0.02 ? o.h.under + o.h.over : "", holes: hs.holes, at: { neck: R.T([890, 1480]), chest: R.T([760, 1800 + dy]), handR: o.h.at, wristR: o.W, turf: R.T([0, 1420])[1] } });
};
// ================= IN THE EARTH, stage 1 =================
const linenHem = (R, y0, L, B) => ({ dirt: [[...L, ...B]] });
POSE.inEarth = (st) => {
  const R = rig(A("CUT").r, { stage: 1, ...st }), P = R.P, k = R.k, d = R.drift(2, 0.6) * k * 0.3, far = st.far ?? {}, near = st.near ?? {};
  const neck = spine(R, [[596, 880, 34, 34], [597, 820, 22, 24], [603, 745, 21, 24], [616, 690, 24, 26]], { sh: 1, shFrom: 0.35, side: -1 });
  const L = [[560, 846, 1], [596, 862], [636, 842, 1], [668, 862], [690, 910], [694, 1010], [700, 1180], [724, 1400], [748 + d, 1618, 1], [690, 1636], [600, 1642], [520, 1634], [458 + d, 1612, 1], [492, 1400], [516, 1200], [522, 1060], [512, 960], [520, 890]];
  const feet = [[556, -1], [612, -1]].map(([x], i) => cloth(R, [[x - 24, 1560], [x - 20, 1640], [x - 30, 1688], [x - 38, 1716], [x - 20, 1728], [x + 14, 1726], [x + 26, 1706], [x + 20, 1660], [x + 22, 1560]], { fill: i ? R.C.clay : R.C.far, sh: [[[x - 40, 1560], [x - 8, 1560], [x - 8, 1680], [x - 16, 1730], [x - 44, 1730]]].slice(0, 1), shade: R.C.clayS, pat: R.clayPat, lines: [[[[x - 22, 1712], [x - 20, 1722]], 4], [[[x - 6, 1714], [x - 5, 1725]], 4]] })).join("");
  const dress = cloth(R, L, { sh: [[[440, 1660], [458, 1612], [492, 1400], [516, 1200], [522, 1060], [512, 960], [522, 880], [548, 900], [545, 1060], [556, 1220], [540, 1420], [520, 1660]], [[640, 1150], [664, 1300], [690, 1660], [650, 1660], [640, 1400]]],
    dirt: [[[430, 1560], [470, 1546], [500, 1566], [524, 1540], [560, 1570], [590, 1552], [622, 1574], [655, 1542], [690, 1566], [720, 1536], [760, 1558], [770, 1680], [430, 1680]]],
    folds: [[[[590, 872], [584, 930], [572, 1000]], 5], [[[606, 872], [610, 940], [604, 1010]], 5], [[[590, 1180], [574, 1380], [556, 1600]], 7], [[[628, 1160], [640, 1380], [636, 1610]], 7], [[[668, 1240], [690, 1430], [704, 1600]], 6], [[[548, 1260], [520, 1440], [500, 1580]], 6]], lights: [[[[612, 1200], [614, 1380], [600, 1540]], 5], [[[660, 930], [668, 1010], [664, 1120]], 5]] });
  const HL = [[640, 930, 3], [578, 990, 2], [604, 1240, 4], [668, 1190, 2], [540, 1330, 3], [650, 1345, 3], [586, 1425, 2], [700, 1470, 4], [536, 1512, 4], [632, 1530, 3]], hs = holesOn(R, HL);
  const collar = stroke(P([[558, 848], [596, 868], [638, 844]]), 0.05 * k, E.ink) + stroke(P([[562, 850], [596, 868], [634, 846]]), 0.024 * k, R.C.dress) + stroke(P([[592, 868], [578, 896], [584, 930]]), 0.026 * k, E.ink) + stroke(P([[592, 868], [602, 900], [596, 938]]), 0.026 * k, E.ink);
  const aF = arm(R, { arm: "R", far: true, S: P([[540, 892]])[0], W: far.target ?? P([[574, 1186]])[0], bend: far.bend ?? 1, ang: far.ang ?? 8, pose: "folded", side: -1, sh: 1, sleeve: 0.86, marks: 0, handHole: st.handHole ?? 0, touch: { id: "rose", at: P([[600, 1190]])[0] } });
  const aN = arm(R, { arm: "L", S: P([[670, 900]])[0], W: near.target ?? P([[694, 1254]])[0], bend: near.bend ?? -1, ang: near.ang ?? 93, pose: near.pose ?? "hang", side: 1, sh: 1, sleeve: 0.86, marks: 0 });
  return pack(R, { front: neck.s + feet + dress + collar + hs.s + aF.arm + aF.h.under + aF.h.over + aN.arm + aN.h.under + aN.h.over, holes: hs.holes, at: { neck: P([[597, 820]])[0], chest: P([[590, 960]])[0], handR: aF.h.at, handL: aN.h.at, feet: P([[590, 1720]])[0] } });
};
// ================= ASLEEP: drawn up in the dark like a child =================
POSE.asleep = (st) => {
  const V = A("CUT").r15, R = rig(V, { stage: 2, ...st }), P = R.P, k = R.k;
  const neck = spine(R, [[655, 1130, 36, 36], [640, 1060, 23, 25], [622, 1000, 23, 25]], { sh: 1, side: -1 });
  const foot = leg(R, { leg: "L", hip: P([[690, 1440]])[0], ankle: P([[520, 1612]])[0], bend: 1, ft: -14, w: 0.9, sh: -1 }), foot2 = leg(R, { leg: "R", far: true, hip: P([[680, 1430]])[0], ankle: P([[478, 1600]])[0], bend: 1, ft: -10, w: 0.9, sh: -1, seed: 4 });
  const L = [[598, 1094, 1], [646, 1104], [686, 1078, 1], [726, 1106], [762, 1180], [784, 1300], [778, 1430], [738, 1520], [660, 1556], [590, 1590], [520, 1604, 1], [470, 1580], [430, 1560, 1], [404, 1440], [410, 1350], [450, 1300], [520, 1290], [572, 1268], [566, 1190], [574, 1120]];
  const dress = cloth(R, L, { sh: [[[566, 1190], [600, 1230], [610, 1300], [560, 1360], [470, 1400], [450, 1480], [470, 1600], [400, 1600], [396, 1330], [520, 1280], [566, 1250]], [[784, 1300], [740, 1400], [660, 1470], [560, 1520], [520, 1604], [700, 1570], [800, 1440]]], folds: [[[[640, 1110], [628, 1180], [610, 1250]], 6], [[[700, 1300], [600, 1360], [520, 1440]], 7], [[[730, 1390], [630, 1450], [540, 1540]], 7], [[[596, 1300], [510, 1340], [450, 1420]], 6]], dirt: [[[396, 1530], [440, 1510], [470, 1545], [520, 1550], [560, 1580], [560, 1640], [396, 1640]]] });
  const hs = holesOn(R, [[700, 1170, 3], [742, 1290, 4], [664, 1330, 2], [560, 1395, 4], [628, 1500, 3], [476, 1470, 3]]);
  const collar = stroke(P([[596, 1096], [646, 1112], [688, 1080]]), 0.05 * k, E.ink) + stroke(P([[600, 1098], [646, 1112], [684, 1082]]), 0.024 * k, R.C.dress);
  const aN = arm(R, { arm: "L", S: P([[708, 1136]])[0], W: P([[540, 1300]])[0], bend: -1, ang: 172, pose: "folded", side: 1, sh: -1, sleeve: 0.86, marks: 0, touch: { id: "rose", at: P([[480, 1310]])[0] } });
  return pack(R, { front: neck.s + foot2.s + foot.s + dress + collar + hs.s + aN.arm + aN.h.under + aN.h.over, holes: hs.holes, head: { yaw: V.yaw, roll: 10 }, at: { neck: P([[640, 1060]])[0], chest: P([[630, 1160]])[0], handL: aN.h.at } });
};
// ================= TOM'S COAT =================
const coatCol = (R) => ({ fill: M.coat, shade: M.coatD, dark: M.coatD, light: M.coatL, pat: R.coatPat });
POSE.coatBust = (st) => {
  const V = A("COAT").r, R = rig(V, { stage: 2, ...st }, { pivot: [880, 1900], coat: 1 }), P = R.P, k = R.k, c = clamp(st.coat ?? 1), sw = st.swallow ?? 0;
  // the long neck bends past his cheek
  const N = [[868, 1240, 58, 52], [872, 1130, 38, 38], [850, 1010, 33, 36], [806, 910, 33, 38], [762, 830, 34, 42]].map((p, i) => { const g = sw > 0 && sw < 1 ? Math.exp(-(((1 - i / 4) - lerp(0.12, 1, sw)) ** 2) / 0.03) : 0, w = [0, 0.1, 0.36, 0.72, 1][i], q = st.reach ?? [0, 0]; return [p[0] + q[0] * w, p[1] + q[1] * w, p[2] + 19 * g, p[3]]; }), neck = spine(R, N, { sh: 1, shFrom: 0.35, side: -1, per: 8 });
  let gul = ""; if (sw > 0 && sw < 1) { const u = 1 - lerp(0.14, 0.92, sw), a = neck.at(u, -0.78), b = neck.at(clamp(u - 0.07), -0.5), e = neck.at(clamp(u + 0.07), -0.55); gul = stroke([e, a, b], 0.06 * k, R.C.farS) + stroke([neck.at(clamp(u + 0.05), -0.9), neck.at(u, -0.95), neck.at(clamp(u - 0.03), -0.9)], 0.03 * k, R.C.clayL); }
  const q = neck.at(0.45, 0.2), nm = crackAt(R, q[0], q[1], -70, 0.4, 14, 0.012, 2) + (() => { const z = neck.at(0.3, -0.1); return hole(R, z[0], z[1], HR[3] * k, { squash: 0.75, root: 1, rootLen: 5, lit: 0 }); })();
  const dress = cloth(R, [[806, 1182, 1], [866, 1216], [930, 1172, 1], [1010, 1240], [1030, 1960, 1], [640, 1960, 1], [676, 1600], [700, 1330], [740, 1230]], { sh: [[[640, 1970], [676, 1600], [700, 1330], [745, 1220], [775, 1330], [742, 1600], [730, 1970]]], folds: [[[[838, 1220], [822, 1380], [800, 1560]], 9], [[[872, 1230], [872, 1420], [858, 1640]], 8], [[[820, 1560], [800, 1720], [790, 1930]], 9]] });
  const hs = holesOn(R, [[800, 1330, 4], [850, 1480, 3], [792, 1610, 4], [842, 1780, 2]]);
  const collar = stroke(P([[804, 1184], [866, 1222], [932, 1174]]), 0.05 * k, E.ink) + stroke(P([[808, 1186], [866, 1222], [928, 1176]]), 0.024 * k, R.C.dress);
  // the coat: comes from the left, held open, lies down on her shoulders and settles
  const fly = (p) => { const lag = clamp((p[0] - 600) / 520) * 0.12 + clamp((p[1] - 1150) / 900) * 0.16, u = clamp((c - lag) / (1 - 0.28)), e = ease(u) + (c < 1 ? 0.05 * Math.sin(Math.PI * clamp((u - 0.55) / 0.45)) : 0), o = [300 + (p[0] - 800) * 0.8 + (p[1] - 1200) * -0.12, 1230 + (p[1] - 1200) * 0.8 + (p[0] - 800) * -0.1]; return [lerp(o[0], p[0], e), lerp(o[1], p[1], e) - Math.sin(Math.PI * e) * 70, ...p.slice(2)]; }, K = (L) => L.map(fly), C = coatCol(R), d = R.drift(4, 0.6) * k * 0.4;
  const back = cloth(R, K([[760, 1130, 1], [870, 1098], [975, 1128, 1], [1040, 1230], [1050, 1500], [1040, 1960, 1], [640, 1960, 1], [650, 1500], [690, 1240]]), { ...C, fill: M.coatIn, shade: M.coatD, sh: [] });
  const left = cloth(R, K([[776, 1128, 1], [748, 1190], [690, 1232], [650, 1330], [628, 1560], [612 + d, 1960, 1], [742, 1960, 1], [756, 1700], [764, 1460], [790, 1260, 1]]), { ...C, sh: [K([[600, 1970], [628, 1560], [650, 1330], [690, 1240], [700, 1400], [672, 1650], [662, 1970]])], folds: [[K([[724, 1290], [700, 1480], [690, 1700]]), 10]], lights: [[K([[744, 1240], [735, 1400], [728, 1560]]), 6]] });
  const right = cloth(R, K([[958, 1126, 1], [1000, 1180], [1062, 1226], [1104, 1330], [1130, 1560], [1150, 1960, 1], [868 + d, 1960, 1], [872, 1700], [884, 1460], [906, 1260, 1]]), { ...C, sh: [K([[868, 1970], [872, 1700], [884, 1460], [906, 1250], [936, 1330], [918, 1560], [922, 1970]])], folds: [[K([[1010, 1260], [1016, 1460], [1004, 1760]]), 12], [K([[1060, 1330], [1074, 1540], [1072, 1800]]), 10], [K([[950, 1420], [944, 1640], [950, 1880]]), 8]], lights: [[K([[985, 1240], [990, 1360], [980, 1520]]), 7]] });
  const lapL = cloth(R, K([[780, 1116, 1], [742, 1176], [712, 1270, 1], [744, 1300, 1], [736, 1360, 1], [782, 1450], [798, 1290], [806, 1200, 1]]), { ...C, fill: M.coatL, shade: M.coat, sh: [K([[712, 1270], [744, 1300], [736, 1360], [790, 1460], [790, 1330], [760, 1260]])] }), lapR = cloth(R, K([[952, 1112, 1], [996, 1170], [1016, 1262, 1], [982, 1296, 1], [990, 1356, 1], [886, 1460], [896, 1300], [918, 1196, 1]]), { ...C, fill: M.coatL, shade: M.coat, sh: [K([[886, 1470], [896, 1300], [918, 1190], [936, 1260], [926, 1400]])] });
  const aU = arm(R, { arm: "L", S: P([[985, 1262]])[0], W: P([[1010, 1985]])[0], bend: -1, pose: null, sh: 1, sleeve: 0.86, marks: 0 }), aV = arm(R, { arm: "R", far: true, S: P([[752, 1276]])[0], W: P([[752, 1985]])[0], bend: 1, pose: null, sh: 1, sleeve: 0.86, marks: 0 });
  const hc = holesOn(R, [[1040, 1430, 4], [672, 1500, 3], [965, 1690, 4]].map(([x, y, i]) => { const p = fly([x, y]); return [p[0], p[1], i]; }), { cloth: 1, lit: 0 });
  const rim = rimC(st, E.moonRim), rm = rim ? rimOn(R, neck.e.R.slice(6, 28), rim, 0.04) + rimOn(R, P(K([[968, 1130], [1006, 1178], [1062, 1222], [1106, 1330], [1132, 1540]])), rim, 0.04) : "";
  return pack(R, { back: back, front: aV.arm + dress + aU.arm + neck.s + nm + gul + collar + hs.s + left + right + hc.s + lapL + lapR + rm, holes: hs.holes, head: { yaw: V.yaw, roll: V.roll, ...(st.reach ? { x: R.X + st.reach[0], y: R.Y + st.reach[1] } : {}) }, at: { neck: P([[850, 1010]])[0], chest: P([[850, 1330]])[0], shoulderL: P([[1030, 1240]])[0], shoulderR: P([[690, 1240]])[0], collarL: P([K([[700, 1240]])[0]])[0], collarR: P([K([[1020, 1200]])[0]])[0] } });
};
function coatBack(st, V, small) {
  const R = rig(V, { stage: 2, ...st }, { U: 400, org: [150, 690], pivot: [180, 2000], coat: 1, pre: (p) => { const w = ss(180, 460, p[0]) * ss(1080, 1240, p[1]); return [p[0] + (small ? 20 : 62) * w, ...p.slice(1)]; } }), P = R.P, k = R.k, C = coatCol(R), d = R.drift(3, 0.6) * k * 0.4, H = small ? 2900 : 2010;
  const neck = spine(R, [[176, 1190, 70, 66], [180, 1080, 48, 46], [170, 960, 46, 46], [152, 860, 52, 50]], { sh: -1, shFrom: 0.3, side: 1, bumps: [0.3, 0.95, 4] });
  const L = [[62, 1096, 1], [100, 1128], [180, 1142], [262, 1124], [304, 1086, 1], [372, 1140], [440, 1212], [486, 1330], [514, 1520], [540, 1740], [566 + d, H, 1], [-190, H, 1], [-160, 1700], [-138, 1420], [-112, 1260], [-40, 1160]];
  const coat = cloth(R, L, { ...C, sh: [[[-200, H + 9], [-160, 1700], [-138, 1420], [-112, 1260], [-40, 1160], [10, 1240], [0, 1420], [-30, 1700], [-20, H + 9]], [[352, 1330], [380, 1500], [388, 1720], [380, H + 9], [330, H + 9], [345, 1720], [346, 1480]]], folds: [[[[180, 1150], [186, 1400], [176, 1700], [180, H - 20]], 9], [[[372, 1230], [356, 1340], [366, 1500], [372, 1800]], 14], [[[96, 1190], [70, 1400], [84, 1700]], 11], [[[270, 1200], [284, 1420], [262, 1660]], 10], [[[440, 1420], [462, 1600], [470, 1820]], 9]], lights: [[[[404, 1250], [440, 1400], [452, 1560]], 8], [[[214, 1220], [222, 1330], [216, 1450]], 6]] });
  const col = cloth(R, [[58, 1100, 1], [76, 1050], [120, 1024], [182, 1034], [246, 1020], [290, 1040], [310, 1086, 1], [268, 1140], [180, 1160], [96, 1146]], { ...C, fill: M.coatL, shade: M.coat, sh: [[[50, 1100], [110, 1108], [180, 1122], [262, 1106], [316, 1080], [270, 1180], [90, 1180]]], folds: [[[[92, 1070], [180, 1090], [276, 1060]], 7]] });
  const hs = holesOn(R, [[262, 1262, 4], [112, 1330, 3], [404, 1356, 4], [298, 1476, 3], [30, 1500, 4], [446, 1560, 4], [196, 1580, 4], [372, 1720, 3], ...(small ? [[120, 1800, 4], [300, 1900, 3], [40, 2150, 4], [360, 2250, 4]] : [[96, 1760, 4]])], { cloth: 1 });
  const hn = hole(R, ...neck.at(0.5, -0.2), HR[3] * k, { squash: 0.8, lit: 0 }), rim = rimC(st, E.rim), rm = rim ? rimOn(R, P([[306, 1088], [374, 1142], [440, 1214], [487, 1330], [515, 1520], [541, 1740], [560, 1960]]), rim, 0.045) + rimOn(R, neck.e.L.slice(6, 18).length ? (neck.e.R.slice(7, 20)) : [], rim, 0.03) : "";
  return pack(R, { front: neck.s + hn + coat + col + hs.s + rm, holes: hs.holes, head: { yaw: V.yaw }, at: { neck: P([[180, 1060]])[0], chest: P([[180, 1330]])[0], shoulderR: P([[440, 1212]])[0] } });
}
POSE.backBust = (st) => coatBack(st, A("NELL").r, false);
POSE.small = (st) => coatBack(st, A("SLEEVE").r, true);
POSE.beamStand = (st) => {
  const V = A("BEAMS").r, R = rig(V, { stage: 2, ...st }, { pivot: [640, 1960], coat: 1, pre: (p) => { const w = ss(640, 810, p[1]) * (1 - ss(940, 1780, p[1])); return [p[0] + 62 * w, p[1] - 44 * w * ss(700, 790, p[0]), ...p.slice(2)]; } }), P = R.P, k = R.k, C = coatCol(R), d = R.drift(4, 0.7) * k * 0.4;
  const neck = spine(R, [[668, 900, 44, 40], [664, 830, 27, 27], [644, 740, 25, 27], [620, 650, 28, 32]], { sh: 1, shFrom: 0.4, side: -1 });
  const inC = cloth(R, [[640, 860, 1], [760, 860], [820, 1100], [860, 1960, 1], [560, 1960, 1], [600, 1200]], { ...C, fill: M.coatIn, sh: [] });
  const dress = cloth(R, [[632, 868, 1], [660, 890], [704, 858, 1], [760, 940], [800, 1960, 1], [462 + d, 1960, 1], [492, 1700], [528, 1420], [556, 1200], [562, 1080], [570, 980], [596, 906]], { sh: [[[450, 1970], [492, 1700], [528, 1420], [556, 1200], [562, 1080], [570, 980], [596, 906], [606, 990], [590, 1100], [588, 1230], [560, 1440], [530, 1700], [506, 1970]]], folds: [[[[640, 890], [628, 980], [606, 1070]], 6], [[[630, 1180], [606, 1420], [572, 1700]], 7], [[[660, 1300], [646, 1560], [626, 1860]], 7], [[[588, 1500], [556, 1700], [536, 1900]], 6]], lights: [[[[616, 1200], [600, 1340], [582, 1480]], 5]] });
  const HL = [[620, 952, 3], [592, 1036, 4], [642, 1096, 2], [592, 1178, 3], [640, 1246, 4], [574, 1318, 4], [628, 1398, 3], [560, 1474, 3], [610, 1560, 4], [542, 1652, 4], [598, 1742, 3]], li = st.lit, hs = holesOn(R, HL, { lit: li ?? 0 });
  const collar = stroke(P([[630, 870], [660, 896], [706, 860]]), 0.05 * k, E.ink) + stroke(P([[633, 872], [660, 896], [702, 862]]), 0.024 * k, R.C.dress);
  const aN = arm(R, { arm: "L", S: P([[728, 916]])[0], W: P([[692, 1440]])[0], bend: -1, ang: 96, pose: "hang", side: 1, sh: -1, sleeve: 0.88, marks: 0 });
  const coat = cloth(R, [[656, 806, 1], [706, 822], [746, 866], [792, 940], [822, 1080], [842, 1300], [868, 1600], [900 + d, 1960, 1], [650, 1960, 1], [664, 1700], [672, 1420], [676, 1180], [672, 1010], [656, 920, 1]], { ...C, sh: [[[640, 1970], [664, 1700], [672, 1420], [676, 1180], [664, 960], [700, 1080], [706, 1300], [700, 1640], [700, 1970]], [[766, 1130], [786, 1300], [784, 1520], [760, 1560], [764, 1330]]], folds: [[[[748, 900], [736, 1080], [752, 1300], [748, 1520]], 9], [[[800, 1080], [812, 1330], [830, 1640]], 7], [[[724, 1600], [728, 1760], [720, 1930]], 8]], lights: [[[[762, 920], [782, 1040], [792, 1180]], 6]] });
  const lap = cloth(R, [[652, 800, 1], [696, 806], [726, 860], [700, 940, 1], [716, 976, 1], [690, 1000, 1], [676, 1120], [656, 1010], [640, 900, 1]], { ...C, fill: M.coatL, shade: M.coat, sh: [[[640, 900], [660, 900], [680, 1000], [676, 1130], [640, 1010]]] });
  const hc = holesOn(R, [[770, 1010, 3], [808, 1220, 4], [730, 1400, 3], [830, 1560, 4]], { cloth: 1, lit: Array.isArray(li) ? Math.max(...li) * 0.8 : (li ?? 0) * 0.8 });
  const rim = rimC(st, E.rim), rm = rim ? rimOn(R, P([[700, 818], [746, 864], [793, 940], [823, 1080], [843, 1300], [869, 1600], [896, 1900]]), rim, 0.05) + rimOn(R, neck.e.R.slice(6, 20), rim, 0.035) : "";
  return pack(R, { back: inC, front: dress + neck.s + collar + hs.s + aN.arm + aN.h.under + aN.h.over + coat + hc.s + lap + rm, holes: hs.holes, head: { yaw: V.yaw, roll: V.roll }, at: { neck: P([[660, 800]])[0], chest: P([[590, 1000]])[0], handL: aN.h.at } });
};
// ================= STAGE 3: THE WASHED-OUT =================
// 18A from below: hh units round her head centre. Three drawn keys: v 0 standing tall over him, .6 = the sheet's big panel (shoulders beside her eyes), 1 = the mouth in the lens, shoulders over the head
const LOW = {
  yoke: [[[-0.66, 1.06], [-0.42, 1.0], [-0.14, 0.9], [0.14, 0.9], [0.42, 1.0], [0.68, 1.08], [0.68, 1.46], [0.2, 1.7], [-0.2, 1.7], [-0.68, 1.46]],
    [[-0.5, 0.1], [-0.42, 0.04], [-0.3, 0.05], [0.3, 0.05], [0.46, 0.04], [0.56, 0.12], [0.86, 0.46], [0.4, 0.86], [-0.36, 0.84], [-0.74, 0.44]],
    [[-0.44, -0.24], [-0.38, -0.24], [-0.28, -0.2], [0.28, -0.2], [0.4, -0.24], [0.48, -0.24], [0.74, 0.1], [0.36, 0.42], [-0.34, 0.42], [-0.68, 0.1]]],
  neck: [[[0.02, 1.36, 0.2, 0.2], [0.0, 1.0, 0.12, 0.13], [-0.02, 0.7, 0.11, 0.12], [-0.02, 0.3, 0.13, 0.14]], [[0.0, 1.0, 0.18, 0.18], [-0.09, 0.78, 0.125, 0.13], [-0.13, 0.5, 0.12, 0.125], [-0.1, 0.2, 0.14, 0.14]], [[0.02, 0.62, 0.16, 0.16], [0.02, 0.4, 0.13, 0.13], [0.0, 0.2, 0.13, 0.13], [0.0, -0.1, 0.14, 0.14]]],
  aL: [[[-0.64, 1.12, 0.135, 0.135], [-0.73, 1.75, 0.115, 0.115], [-0.79, 2.5, 0.1, 0.1], [-0.77, 3.1, 0.115, 0.11], [-0.73, 3.62, 0.085, 0.085]], [[-0.5, 0.06, 0.2, 0.2], [-0.84, 0.42, 0.138, 0.138], [-1.0, 1.05, 0.146, 0.146], [-1.12, 1.62, 0.142, 0.138], [-1.18, 2.15, 0.11, 0.11]], [[-0.42, -0.3, 0.2, 0.2], [-0.76, 0.02, 0.145, 0.145], [-0.8, 0.45, 0.14, 0.14], [-0.8, 0.86, 0.14, 0.135], [-0.76, 1.2, 0.095, 0.095]]],
  aR: [[[0.66, 1.14, 0.135, 0.135], [0.76, 1.78, 0.115, 0.115], [0.8, 2.52, 0.1, 0.1], [0.8, 3.12, 0.115, 0.11], [0.78, 3.66, 0.085, 0.085]], [[0.56, 0.08, 0.2, 0.2], [0.94, 0.46, 0.138, 0.138], [1.12, 1.06, 0.146, 0.146], [1.2, 1.64, 0.142, 0.138], [1.22, 2.2, 0.11, 0.11]], [[0.46, -0.28, 0.2, 0.2], [0.82, 0.04, 0.145, 0.145], [0.84, 0.48, 0.14, 0.14], [0.84, 0.9, 0.14, 0.135], [0.78, 1.24, 0.095, 0.095]]],
  dress: [[[-0.36, 1.06, 1], [-0.2, 1.3], [0.04, 1.36], [0.24, 1.26], [0.4, 1.06, 1], [0.42, 1.5], [0.36, 2.0], [0.44, 2.5], [0.5, 3.0, 1], [-0.48, 2.92, 1], [-0.42, 2.45], [-0.34, 2.0], [-0.4, 1.5]],
    [[-0.44, 0.62, 1], [-0.24, 0.88], [0.04, 0.95], [0.28, 0.86], [0.52, 0.58, 1], [0.48, 0.96], [0.46, 1.16], [0.52, 1.4], [0.6, 1.62, 1], [-0.56, 1.58, 1], [-0.48, 1.34], [-0.42, 1.12], [-0.42, 0.9]],
    [[-0.42, 0.24, 1], [-0.22, 0.48], [0.04, 0.55], [0.26, 0.47], [0.46, 0.22, 1], [0.44, 0.56], [0.42, 0.74], [0.45, 0.9], [0.5, 1.04, 1], [-0.46, 1.0, 1], [-0.42, 0.86], [-0.38, 0.7], [-0.39, 0.5]]],
  hemLen: [[[1.35, 0.42]], [[1.15, 0.36]], [[0.72, 0.24]]],
  // three cowl folds, long folds, tears, holes, earth
  cowl: [[[[-0.36, 1.12], [-0.12, 1.42], [0.1, 1.44], [0.38, 1.14]], [[-0.38, 1.24], [-0.1, 1.58], [0.14, 1.58], [0.42, 1.26]], [[-0.4, 1.4], [-0.08, 1.76], [0.12, 1.74], [0.42, 1.44]]], [[[-0.42, 0.72], [-0.16, 1.02], [0.12, 1.04], [0.48, 0.7]], [[-0.42, 0.86], [-0.14, 1.2], [0.14, 1.22], [0.5, 0.86]], [[-0.44, 1.0], [-0.1, 1.38], [0.16, 1.36], [0.52, 1.02]]], [[[-0.4, 0.34], [-0.14, 0.62], [0.12, 0.62], [0.44, 0.32]], [[-0.4, 0.44], [-0.12, 0.74], [0.12, 0.74], [0.45, 0.42]], [[-0.41, 0.54], [-0.1, 0.86], [0.14, 0.84], [0.45, 0.52]]]],
  fold: [[[[-0.24, 1.5], [-0.2, 2.3], [-0.3, 3.4]], [[0.0, 1.75], [0.04, 2.6], [-0.02, 3.5]], [[0.26, 1.6], [0.22, 2.4], [0.34, 3.4]], [[-0.34, 1.9], [-0.36, 2.6], [-0.48, 3.3]], [[0.12, 1.9], [0.14, 2.6], [0.2, 3.3]]], [[[-0.3, 1.1], [-0.3, 1.5], [-0.42, 1.95]], [[0.0, 1.36], [0.02, 1.6], [-0.04, 1.95]], [[0.3, 1.16], [0.3, 1.5], [0.42, 1.95]], [[-0.4, 1.2], [-0.46, 1.6], [-0.56, 2.0]], [[0.14, 1.4], [0.18, 1.7], [0.24, 2.05]]], [[[-0.28, 0.66], [-0.26, 0.9], [-0.32, 1.14]], [[0.0, 0.84], [0.02, 0.98], [-0.02, 1.14]], [[0.26, 0.7], [0.26, 0.92], [0.32, 1.12]], [[-0.36, 0.72], [-0.38, 0.92], [-0.42, 1.14]], [[0.12, 0.88], [0.14, 1.0], [0.18, 1.14]]]],
  slit: [[[[-0.2, 2.5], [-0.13, 2.75], [-0.16, 3.3], [-0.25, 2.9]], [[0.3, 2.2], [0.37, 2.6], [0.36, 3.1], [0.28, 2.7]], [[-0.42, 2.75], [-0.36, 3.0], [-0.42, 3.4], [-0.48, 3.0]]], [[[-0.24, 1.5], [-0.17, 1.62], [-0.2, 1.9], [-0.29, 1.7]], [[0.38, 1.3], [0.45, 1.5], [0.48, 1.85], [0.38, 1.6]], [[-0.5, 1.45], [-0.43, 1.6], [-0.5, 1.95], [-0.58, 1.72]]], [[[-0.18, 0.86], [-0.13, 0.93], [-0.15, 1.08], [-0.21, 0.98]], [[0.32, 0.76], [0.37, 0.87], [0.38, 1.06], [0.31, 0.94]], [[-0.4, 0.86], [-0.35, 0.95], [-0.39, 1.1], [-0.44, 1.0]]]],
  hole: [[[-0.16, 1.92], [0.2, 2.35], [-0.02, 2.95], [0.44, 2.9]], [[-0.18, 1.3], [0.2, 1.52], [-0.02, 1.76], [0.5, 1.72]], [[-0.2, 0.74], [0.2, 0.9], [-0.04, 1.04], [0.45, 1.04]]],
  leg: [[[[-0.2, 3.3, 0.15, 0.15], [-0.22, 4.3, 0.12, 0.12], [-0.24, 5.4, 0.13, 0.13]], [[0.2, 3.3, 0.15, 0.15], [0.23, 4.3, 0.12, 0.12], [0.26, 5.4, 0.13, 0.13]]], [[[-0.14, 1.7, 0.12, 0.12], [-0.16, 2.4, 0.09, 0.09], [-0.17, 3.0, 0.08, 0.08]], [[0.16, 1.7, 0.12, 0.12], [0.18, 2.4, 0.09, 0.09], [0.2, 3.0, 0.08, 0.08]]], [[[-0.1, 1.0, 0.09, 0.09], [-0.12, 1.5, 0.07, 0.07], [-0.13, 2.0, 0.06, 0.06]], [[0.12, 1.0, 0.09, 0.09], [0.14, 1.5, 0.07, 0.07], [0.15, 2.0, 0.06, 0.06]]]],
};
POSE.low = (st) => {
  const v = clamp(st.v ?? 0), a = A("LOW").r0, b = { ...A("LOW").r1, ...(st.to ?? {}) }, e = Math.pow(v, 1.7) * (1.6 - 0.6 * v), x0 = st.x ?? a.x, y0 = st.y ?? a.y, k0 = st.k ?? a.k, H = { x: lerp(x0, b.x, e), y: lerp(y0, b.y, e), k: lerp(k0, b.k, e) };
  const sb = ease(Math.pow(v, 0.85)), R = rig({ x: 0, y: 0, k: 1 }, { stage: 3, dark: 0.08, ...st, ...H }, { U: 1, org: [0, 0] }), P = R.P, k = R.k, g = (n) => q3(...LOW[n], sb), gl = (n) => LOW[n][0].map((_, i) => q3(LOW[n][0][i], LOW[n][1][i], LOW[n][2][i], sb));
  // the arms hang and come a little late: they swing past and back (a function of v alone, plus the slow drift)
  const late = Math.sin(clamp((v - 0.12) / 0.88) * Math.PI * 1.5) * 0.07 * (v > 0.12 ? 1 : 0), swing = (L, sg, s2) => L.map((p, i) => { const q = i / 4; return [p[0] + (late * sg + R.drift(s2, 1.6)) * q * q, p[1], p[2], p[3]]; });
  const rim = rimC(st, E.moonRim), C = R.C;
  const oneArm = (L, sg, who, sd) => { const e2 = edges(L.map((p, i) => [...R.T([p[0], p[1]]), p[2] * k - (i === 4 ? R.w * 0.8 : 0), p[3] * k - (i === 4 ? R.w * 0.8 : 0)]), 6), n = e2.S.length - 1, S = e2.S[0], r = L[0][2] * k, W = e2.S[n], dir = Math.atan2(W[1] - e2.S[n - 3][1], W[0] - e2.S[n - 3][0]) / D;
    const cap = [-1.15, -0.6, 0, 0.6, 1.15].map((q) => [S[0] + Math.sin(q) * r * 1.03, S[1] - Math.cos(q) * r * 1.12]), at = (u, z) => { const i = Math.round(u * n); return mid(e2.S[i], (z > 0 ? e2.R : e2.L)[i], Math.abs(z)); };
    const inside = ribbon(e2, sg > 0 ? 1 : -1, 0.12, C.clayS, 1), marks = [[0.05, 0.1, 75, 0.42, 0.013], [0.42, -0.2, 100, 0.36, 0.012], [0.6, 0.1, 118, 0.5, 0.013]].map(([u, z, an, l, w], i) => { const q = at(u, z * sg); return crackAt(R, q[0], q[1], sg > 0 ? 180 - an : an, l, i * 5 + sd, w, 2); }).join("");
    const s = form(R, [[...cap.slice().reverse(), ...e2.R.slice(1), ...e2.L.slice(1).reverse()]], C.clay, inside, { pat: R.clayPat, after: marks }), h0 = at(0.24, -0.1 * sg), wide = L[4][2] / 0.086;
    logArm({ owner: `rose.${who}`, shoulder: S, elbow: e2.S[12], wrist: W, k: 1, headH: k, creature: true, fore: 0.6, side: true });
    const hd = st.hand === false ? { svg: "", at: {} } : withClay([C.clay, C.clayS, C.clayL], () => roseHand("hang", { x: W[0], y: W[1], k: k * wide, ang: dir, fdir: dir, side: sg, light: sg, w: R.w, owner: `rose.${who}`, ...(rim ? { rim, rimDir: [sg * 0.8, -0.1] } : {}) }));
    const Lr = (sg < 0 ? e2.R : e2.L).slice(1, n - 1);
    return { s: s + hd.svg + (hd.svg ? handShade(R, hd.svg, W, dir, sg, C.clayS, wide) : "") + hole(R, h0[0], h0[1], HR[4] * k * 1.1, { squash: 0.78, ang: dir - 90, root: 1, rootLen: 5 }) + (rim ? rimOn(R, [...(sg < 0 ? cap : cap.slice().reverse()).slice(0, 5).reverse(), ...Lr], rim, 0.045) : ""), at: hd.at, W, S }; };
  const L = oneArm(swing(g("aL"), -1, 1), -1, "R", 3), Rr = oneArm(swing(g("aR"), 1, 2), 1, "L", 8);
  const Y = g("yoke"), yoke = form(R, [P(Y)], C.farS, [[0, 9, 8], [5, 6, 7]].map(([a, b, c]) => { const m = (p, q, u) => R.T(mid(Y[p], Y[q], u)); return fillP([m(a, b, 0.72), mid(m(a, c, 0.5), m(b, c, 0.4), 0.5), m(a, c, 0.95), R.T(Y[c]), R.T(Y[b])], mix(C.farS, C.in, 0.7)) + stroke([m(a, b, 0.2), m(a, c, 0.36), m(a, c, 0.8)], 0.026 * k, C.in) + stroke([m(a, b, 0.5), mid(m(a, c, 0.3), m(b, c, 0.3), 0.4), mid(m(a, c, 0.7), m(b, c, 0.7), 0.4)], 0.02 * k, C.in); }).join(""), { pat: R.clayPat, w: R.w * 0.8 });
  const N = g("neck"), neck = spine(R, N, { sh: -1, shFrom: 0.2, side: 1 }), nq = neck.at(0.42, 0.25), nc = neck.at(0.8, 0.3), nk = neck.s + stroke([neck.at(0.12, 0.7), neck.at(0.45, 0.35), neck.at(0.85, 0.55)], 0.02 * k, C.clayS) + stroke([neck.at(0.1, -0.5), neck.at(0.5, -0.45), neck.at(0.85, -0.2)], 0.024 * k, C.farS) + crackAt(R, nc[0], nc[1], 95, 0.34, 5, 0.013, 2) + hole(R, nq[0], nq[1], HR[4] * k, { squash: 0.72, root: 1, rootLen: 5 });
  const legs = gl("leg").map((l, i) => { const e2 = edges(l.map((p) => [...R.T([p[0], p[1]]), p[2] * k, p[3] * k]), 5); return form(R, [[...e2.R, ...e2.L.slice().reverse()]], C.far, ribbon(e2, i ? 1 : -1, 0, C.farS), { pat: R.clayPat }); }).join("");
  const DD = g("dress"), [hl, dl] = g("hemLen")[0], DR = [...DD.slice(0, 9), ...strips(R, DD[9], DD[8], hl, 4, 8), ...DD.slice(9)], HO = g("hole"), hs = holesOn(R, [[...HO[0], 4, 0.72], [...HO[1], 3, 0.8], [...HO[2], 4, 0.8], [...HO[3], 2]], { cloth: 1 }), cl = gl("cowl"), nD = DR.length;
  const up = (p, x, y = 0) => [p[0] + x, p[1] + y, 1], inner = cloth(R, [up(DD[6], -0.05), up(DD[8], -0.03), ...strips(R, up(DD[9], 0.03), up(DD[8], -0.03), hl * 0.8, 23, 6), up(DD[9], 0.03), up(DD[11], 0.05)], { fill: C.dressD, sh: [], shade: C.in, dirt: [soaked([DD[9][0] - 0.3, DD[9][1] + dl * 0.7], [DD[8][0] + 0.3, DD[8][1] + dl * 0.7], 9, dl * 0.5, 31)] });
  const sL = [DD[0], DD[12], DD[11], DD[10], DD[9], [DD[9][0] - 0.1, DD[9][1] + hl], [DD[9][0] + 0.16, DD[9][1] + hl], ...[DD[9], DD[10], DD[11], DD[12], DD[0]].map((p, i) => [p[0] + 0.1 + 0.03 * (i % 2), p[1] + 0.05])], sR = [DD[4], DD[5], DD[6], DD[7], DD[8], [DD[8][0] + 0.1, DD[8][1] + hl], [DD[8][0] - 0.2, DD[8][1] + hl], ...[DD[8], DD[7], DD[6], DD[5], DD[4]].map((p, i) => [p[0] - 0.14 - 0.03 * (i % 2), p[1] + 0.05])];
  const dress = cloth(R, DR, { sh: [sL, sR, [...cl[0], ...cl[1].slice().reverse()]], dirt: [soaked([DD[9][0] - 0.3, DD[9][1] + dl], [DD[8][0] + 0.3, DD[8][1] + dl], 9, dl, 12)], folds: gl("fold").map((p, i) => [p, 0.05 - 0.006 * i]), lights: [[cl[1].map((p) => [p[0] * 0.8, p[1] + 0.03]), 0.022], [gl("fold")[1].map((p) => [p[0] + 0.07, p[1]]), 0.022]], slits: gl("slit"), lines: [[cl[0], 0.03], [cl[1], 0.034], [cl[2], 0.026]] });
  return pack(R, { back: yoke + L.s + Rr.s + legs, front: inner + nk + dress + hs.s, holes: hs.holes, head: { yaw: lerp(0, -8, e), roll: 0, pitch: lerp(12, -6, e) }, at: { neck: R.T(N[2]), chest: R.T(HO[0]), handR: L.at, handL: Rr.at, shoulderR: L.S, shoulderL: Rr.S } });
};
// 18B, the sheet's side view mirrored onto the plan: the spine a hook, the head below the shoulders, arms to under the knees. pull 0..1: 0-.36 she strains, .36-.46 the roots tear, .46-.84 the foot swings through, .84-1 it is set down and she sinks after it
POSE.hook = (st) => {
  const V = A("CRAWL"), R = rig(V.r, { stage: 3, ...st }, {}), P = R.P, k = R.k, C = R.C, p = clamp(st.pull ?? 0), t = st.t ?? 0, G = V.ground;
  const str = ss(0, 0.3, p) * (1 - ss(0.36, 0.44, p)), snap = ss(0.36, 0.46, p), sw = ss(0.46, 0.84, p), dn = ss(0.84, 1, p), tr = str * Math.sin(p * 210) * 1.6, jolt = Math.sin(Math.PI * clamp((p - 0.36) / 0.2));
  // the body: leans away from the held foot, jerks when it comes free, then comes down over the new step
  const bx = -36 * str - 40 * snap - 62 * sw - 12 * dn + tr, by = -10 * str + 14 * jolt - 14 * Math.sin(Math.PI * sw) + 16 * dn, B = (L) => L.map((q) => { const u = 1 - ss(900, 1420, q[1]) * 0.55, hd = 1 - ss(640, 860, q[0]) * 0.0; return [q[0] + bx * u * hd, q[1] + by * u, ...q.slice(2)]; });
  const lagP = clamp(p - 0.07), lx = (-36 * ss(0, 0.3, lagP) * (1 - ss(0.36, 0.44, lagP)) - 40 * ss(0.36, 0.46, lagP) - 62 * ss(0.46, 0.84, lagP) - 12 * ss(0.84, 1, lagP)) - (bx - tr), rim = rimC(st, E.moonRim);
  // neck, spine and starved ribs: one piece of clay
  const SP = [[936, 960, 50, 50], [946, 860, 44, 46], [920, 762, 40, 40], [860, 686, 42, 46], [790, 668, 44, 48], [726, 704, 34, 34], [676, 768, 25, 27], [644, 828, 25, 28]], CS = B(SP).map((q, i) => [...q.slice(0, 2), SP[i][2], SP[i][3]]);
  const body = spine(R, CS, { side: 1, bumps: [0.2, 0.93, 10], sh: -1, shFrom: 0.2, per: 10 });
  const flank = [[0.46, 0.5], [0.52, 0.56], [0.58, 0.61]].map(([a, b]) => stroke([body.at(a, 0.35), body.at((a + b) / 2, -0.25), body.at(b, -0.75)], 0.026 * k, C.farS)).join(""), c1 = body.at(0.36, -0.2), c2 = body.at(0.84, -0.1), hN = body.at(0.42, 0.12), hN2 = body.at(0.79, 0.05);
  const torso = body.s + flank + crackAt(R, c1[0], c1[1], 200, 0.42, 6, 0.013, 2) + crackAt(R, c2[0], c2[1], 130, 0.28, 11, 0.011) + hole(R, hN[0], hN[1], HR[4] * k * 1.25, { squash: 0.8, ang: -40, root: 1, rootLen: 4 }) + hole(R, hN2[0], hN2[1], HR[3] * k, { squash: 0.7, ang: 30, root: 1, rootLen: 5 });
  // legs
  const hip = B([[912, 930]])[0], hipF = B([[890, 930]])[0], A0 = [988, 1376], A1 = [688, G - 34];
  const lift = [1000 - 14 * str, 1372 - 26 * str], ank = snap < 1 ? mid(lift, [1006, 1336], snap) : [lerp(1006, A1[0], sw), lerp(1336, A1[1], Math.pow(sw, 2.2)) - Math.sin(Math.PI * sw) * 34], ft = lerp(lerp(-74, -80, str), -58, snap) + (sw > 0 ? lerp(0, 58 + 10 * (1 - dn) * (sw > 0.9 ? 1 : 0), ease(sw)) : 0);
  const near = leg(R, { leg: "L", hip: R.T(hip), ankle: R.T(ank), bend: 1, ft, sh: 1, seed: 3, planted: p < 0.36 || p > 0.86 }), sup = leg(R, { leg: "R", far: true, hip: R.T(hipF), ankle: R.T([808, G - 34]), bend: 1, ft: 0, sh: 1, planted: true });
  // dress
  const dw = R.drift(5, 1) * R.U, hemA = B([[1002, 1196]])[0], hemB = B([[790, 1206]])[0], back = lx * 0.5 + dw, top = B([[852, 822, 1], [884, 806], [914, 772], [936, 728], [934, 690, 1], [966, 722], [992, 800], [1008, 900], [1006, 1010], [1004, 1110]]), fr = B([[806, 1110], [826, 1000], [850, 890]]), kn = Math.min(0, (near.K[0] - R.T(hemB)[0]) / R.s) * 0.7, front = fr.map((q, i) => [q[0] + kn * (1 - i * 0.4), q[1]]), hb = [hemB[0] + kn + back * 0.4, hemB[1], 1], ha = [hemA[0] + back, hemA[1], 1];
  const DR = [...top, ha, ...strips(R, hb, ha, 208, 9, 8).map((q) => [q[0] + back * 0.6 * clamp((q[1] - 1180) / 200), ...q.slice(1)]), hb, ...front];
  const F = (L) => B(L).map((q) => [q[0] + back * 0.6 * ss(900, 1250, q[1]) + kn * 0.5 * ss(900, 1200, q[1]) * (1 - ss(780, 980, q[0])), ...q.slice(1)]);
  const dress = cloth(R, DR, { sh: [F([[700, 1500], [762, 1200], [796, 1110], [820, 1000], [844, 890], [862, 790], [884, 860], [866, 960], [836, 1100], [812, 1230], [806, 1500]]), F([[930, 880], [950, 1000], [946, 1200], [936, 1420], [906, 1420], [916, 1180], [920, 1000]])],
    dirt: [soaked([ha[0] + 60, ha[1] + 66], [hb[0] - 60, hb[1] + 60], 1600, 104, 21, 11)].map((q) => q), folds: [[F([[886, 812], [874, 960], [856, 1200]]), 10], [F([[926, 780], [912, 940], [902, 1230]]), 9], [F([[966, 800], [972, 950], [960, 1200]]), 9], [F([[850, 900], [836, 1050], [812, 1230]]), 8], [F([[990, 920], [988, 1060], [984, 1220]]), 7]], lights: [[F([[900, 900], [892, 1040], [884, 1160]]), 7], [F([[946, 800], [956, 900], [950, 990]]), 6]],
    slits: [F([[976, 830], [990, 960], [988, 1130], [970, 1010]]), F([[868, 1050], [879, 1120], [876, 1230], [862, 1140]]), F([[950, 1080], [961, 1130], [958, 1230], [944, 1160]]), F([[916, 1130], [925, 1180], [922, 1260], [910, 1190]])] });
  const inner = cloth(R, [B([[850, 900, 1]])[0], B([[980, 900, 1]])[0], ha, ...strips(R, [hb[0] + 26, hb[1] - 30, 1], [ha[0] - 16, ha[1] - 20, 1], 176, 33, 6), [hb[0] + 26, hb[1] - 30, 1]], { fill: C.dressD, shade: C.in, dirt: [soaked([ha[0] + 60, ha[1] + 60], [hb[0] - 60, hb[1] + 60], 1600, 60, 5)] });
  const hs = holesOn(R, F([[932, 850], [858, 1130], [940, 1060], [896, 990]]).map((q, i) => [q[0], q[1], [4, 4, 3, 2][i], 0.8]), { cloth: 1 });
  // the arms only hang
  const am = (x, y, L, sd) => { const S = B([[x, y]])[0], u = lx * 0.9 + R.drift(sd, 1.6) * R.U + jolt * 10, len = ARM[3]; return arm(R, { arm: L, far: L === "R", S: R.T(S), E: R.T([S[0] + 12 + u * 0.35, S[1] + len[0] * R.U]), W: R.T([S[0] - 8 + u, S[1] + (len[0] + len[1]) * R.U * 0.997]), bend: 1, pose: "hang", side: 1, sh: L === "R" ? 1 : 1, holeAt: L === "L" ? 0.24 : 0, root: 1, rim: L === "L" ? rim : null, bow: 0.06, w: L === "R" ? 0.9 : 1, ang: 90 - u * 0.25, weld: L === "L" ? R.T([S[0] + 14, S[1] - 70]) : null }); };
  const aN = am(790, 694, "L", 1), aF = am(728, 712, "R", 2);
  // the earth that holds her foot: taut white roots, clods; it tears open
  const [gx, gy] = R.T([V.foot.x + 14, G]), a = near.Z([0.02, -0.05]), toe = near.Z([-0.5, 0.16]), heel = near.Z([0.1, 0.05]); let rt = "", fly = "";
  const ends = [[-0.42, 0.05], [-0.2, 0.1], [0.12, 0.08], [0.36, 0.1], [0.58, 0.04], [0.02, 0.12]], from = [toe, mid(a, toe, 0.6), a, heel, heel, mid(a, heel, 0.4)];
  ends.forEach(([ex, ey], i) => { const g0 = [gx + ex * k, gy + ey * k], f = from[i], brk = 0.34 + 0.018 * i, m = mid(f, g0, 0.5), sag = (1 - str) * 0.06 * k * (i % 2 ? 1 : -1);
    if (p < brk) rt += RC.rootPath([f, [lerp(f[0], g0[0], 0.25) + sag, lerp(f[1], g0[1], 0.3)], [m[0] + sag * 1.2, m[1]], [lerp(f[0], g0[0], 0.75) + sag * 0.6, lerp(f[1], g0[1], 0.78)], g0], { k, w: 0.02 - 0.004 * str, seed: 5 + i, branch: 2 });
    else { const u = clamp((p - brk) / 0.12), L = (0.34 + 0.1 * (i % 3)) * k; rt += RC.roots(f, { len: L, ang: lerp(40, 100, u) + (i - 2) * 12 + 30 * (sw * (1 - sw)) * 4, k, seed: 5 + i, t, w: 0.017 }); fly += i % 2 ? RC.roots([g0[0], g0[1] - 0.02 * k], { len: L * 0.5 * (1 - 0.4 * u), ang: -80 + (i - 2) * 16 - 40 * (1 - u), k, seed: 15 + i, t, w: 0.014 }) : ""; } });
  let cl = ""; const cu = clamp((p - 0.35) / 0.5); if (cu > 0 && cu < 1) for (let i = 0; i < 9; i++) { const vx = (hash(i * 3.3) - 0.35) * 1.9, vy = -1.2 - 1.5 * hash(i * 5.1 + 2), x = gx + ((hash(i) - 0.5) * 0.5 + vx * cu) * k, y = gy + (vy * cu + 2.9 * cu * cu) * k; if (y < gy + 0.12 * k) cl += clod(x, y, (0.03 + 0.05 * hash(i * 7.7)) * k, i); }
  const heap = earthHeap(R, gx + 0.04 * k, gy + 0.08 * k, (1.25 + 0.3 * snap) * k, (0.34 + 0.1 * str - 0.16 * snap) * k, 5, 11), dust = p > 0.86 && p < 1 ? [0, 1, 2].map((i) => clod(R.T([A1[0] - 70 + i * 60, G])[0], R.T([0, G + 2])[1] - Math.sin(Math.PI * clamp((p - 0.86) / 0.14)) * 0.16 * k * (1 + i % 2), 0.03 * k, i)).join("") : "";
  const rm = rim ? rimOn(R, body.B.slice(17, body.B.length - 10), rim, 0.05) + rimOn(R, P(DR.slice(4, 10)), rim, 0.045) : "", legRim = rim && p < 0.5 ? rimOn(R, near.e.L.slice(7, 15), rim, 0.035) : "";
  const hx = V.r.x + bx * 1.0, hy = V.r.y + by + 8 * jolt, hp = R.T([hx, hy]), swing = p > 0.44;
  return pack(R, { back: aF.arm + aF.h.under + aF.h.over + sup.s + (swing ? "" : ""), front: inner + near.s + legRim + rt + torso + dress + hs.s + rm + fly + heap + cl + dust, hands: aN.arm + aN.h.under + aN.h.over, holes: [...hs.holes, [hN[0], hN[1], HR[4] * k * 1.25]], head: { x: hp[0], y: hp[1], yaw: V.r.yaw, roll: V.r.roll }, at: { neck: body.at(0.88), chest: body.at(0.62), handL: aN.h.at, handR: aF.h.at, foot: near.Z([-0.3, 0.2]), hold: [gx, gy], shoulderL: aN.S, shoulderR: aF.S } });
};
// 20, behind the window: small and still. The head hangs to one side, the arms hang
POSE.garden = (st) => {
  const R = rig({ x: 0, y: 0, k: 1 }, { stage: 3, ...A("SUPPER")[st.k && st.k > 60 ? "gardenR" : "gateR"], ...st }, { U: 1, org: [0, 0] }), P = R.P, k = R.k, C = R.C, rim = rimC(st, E.moonRim), dw = R.drift(3, 1.5);
  const tb = (L, col, sh, sd) => { const e = edges(L.map((p) => [...R.T([p[0], p[1]]), p[2] * k, p[3] * k]), 3); return { s: form(R, [[...e.R, ...e.L.slice().reverse()]], col, ribbon(e, sd, 0.1, sh), { pat: R.clayPat }), e }; };
  const armG = (sg, who) => { const L = [[sg * 0.52 + 0.1, 0.98, 0.13, 0.13], [sg * 0.62 + 0.1, 1.7, 0.11, 0.11], [sg * 0.64 + 0.09, 2.78, 0.1, 0.1], [sg * 0.62 + 0.08 + dw, 3.5, 0.11, 0.11], [sg * 0.58 + 0.08 + dw, 4.0, 0.086, 0.086]], q = tb(L, C.clay, C.clayS, -1), W = R.T(L[4]); logArm({ owner: `rose.${who}`, shoulder: R.T(L[0]), elbow: R.T(L[2]), wrist: W, k: 1, headH: k, creature: true });
    const cap = form(R, [Array.from({ length: 8 }, (_, i) => R.T([L[0][0] + Math.cos(i / 8 * TAU) * 0.14, L[0][1] + Math.sin(i / 8 * TAU) * 0.15]))], C.clay, "", { ink: 0 }), h = st.hand === false ? { svg: "" } : k < 60 ? { svg: form(R, [[[-0.07, 3.98], [0.07, 3.98], [0.1, 4.3], [0.06, 4.66], [-0.05, 4.7], [-0.09, 4.3]].map((p) => R.T([p[0] + L[4][0], p[1]]))], C.clay) } : roseHand("hang", { x: W[0], y: W[1], k, ang: 90, side: -sg, w: R.w, owner: `rose.${who}` });
    return q.s + h.svg + cap + (rim && sg > 0 ? rimOn(R, q.e.L.slice(0, 12), rim, 0.06) : ""); };
  const legs = [-0.12, 0.3].map((x, i) => tb([[x, 4.2, 0.12, 0.12], [x + 0.02, 5.6, 0.1, 0.1], [x + (i ? 0.03 : -0.03), 7.0, 0.09, 0.09], [x + (i ? 0.1 : -0.1), 7.25, 0.1, 0.1]], C.far, C.farS, -1).s).join("");
  const D0 = [[-0.3, 0.98, 1], [0.08, 1.24], [0.46, 0.96, 1], [0.5, 1.5], [0.42, 2.2], [0.56, 3.2], [0.66, 4.3, 1], ...strips(R, [0.66, 4.3], [-0.5, 4.3], 1.6, 4, 6), [-0.5, 4.3, 1], [-0.38, 3.2], [-0.24, 2.2], [-0.34, 1.5]];
  const dress = cloth(R, D0, { sh: [[[-0.6, 6], [-0.5, 4.3], [-0.38, 3.2], [-0.24, 2.2], [-0.34, 1.5], [-0.3, 1], [-0.1, 1.5], [-0.06, 2.2], [-0.14, 3.2], [-0.2, 4.3], [-0.2, 6]]], dirt: [soaked([-0.8, 4.7], [0.9, 4.7], 7, 0.9, 6)], folds: [[[[0.1, 1.4], [0.12, 2.6], [0.06, 4.2]], 0.05], [[[0.34, 1.4], [0.3, 2.6], [0.42, 4.2]], 0.045]], slits: k > 60 ? [[[0.2, 3.3], [0.27, 3.8], [0.24, 4.5], [0.15, 4]]] : [] });
  const neck = tb([[0.08, 1.2, 0.16, 0.16], [0.04, 0.8, 0.11, 0.11], [0.02, 0.35, 0.12, 0.12]], C.clay, C.clayS, -1).s, sho = form(R, [P([[-0.42, 0.94], [-0.08, 0.86], [0.24, 0.86], [0.62, 0.92], [0.6, 1.4], [0.1, 1.6], [-0.38, 1.4]])], C.clayS, "", { pat: R.clayPat });
  const hs = holesOn(R, [[0.24, 1.7, 4], [-0.04, 2.5, 4], [0.36, 2.9, 4], [0.1, 3.8, 4]], { cloth: 1 }), pool = `<ellipse cx="${f1(R.X)}" cy="${f1(R.T([0, 7.34])[1])}" rx="${f1(0.8 * k)}" ry="${f1(0.1 * k)}" fill="${E.ink}" opacity=".4"/>`;
  return pack(R, { back: pool + legs + sho, front: neck + dress + (k > 60 ? hs.s : "") + armG(-1, "R") + armG(1, "L"), holes: hs.holes, head: { yaw: 0, roll: -24, pitch: 14 }, at: { neck: R.T([0.04, 0.8]), chest: R.T([0.1, 1.6]), feet: R.T([0.1, 7.3]) } });
};
// ================= IN BED, stage 3 =================
// her upper body as a drum that turns: every fold, hole and shoulder sits at its own angle round it (az 0 = her breastbone, + = her left), so 22, 23 and 24A are one drawing. body yaw + = faces screen right
function bedTorso(R, o) {
  const { yaw, cx, top, tilt = 0 } = o, k = R.U, C = R.C, y = yaw * D, X = (az, rx = 0.5, rz = 0.32) => { const a = az * D; return cx + (rx * Math.sin(a) * Math.cos(y) + rz * Math.cos(a) * Math.sin(y)) * k; }, Zz = (az, rx = 0.5, rz = 0.3) => { const a = az * D; return rz * Math.cos(a) * Math.cos(y) - rx * Math.sin(a) * Math.sin(y); };
  const Y = (v, x = cx) => top + v * k + (x - cx) * Math.tan(tilt * D), wid = (rx, rz) => Math.hypot(rx * Math.cos(y), rz * Math.sin(y)) * k, bot = o.bottom, back = clamp(-Math.cos(y) * 2.2 - 0.3), side = (v, rx, rz, s) => { const x = cx + s * wid(rx, rz); return [x, Y(v, x)]; };
  const fr = Math.cos(y), L = [side(0.2, 0.43, 0.26, -1), side(0.55, 0.38, 0.26, -1), side(1.0, 0.34, 0.25, -1), side(1.5, 0.42, 0.3, -1)], Rr = [side(0.2, 0.43, 0.26, 1), side(0.55, 0.38, 0.26, 1), side(1.0, 0.34, 0.25, 1), side(1.5, 0.42, 0.3, 1)];
  const nx = cx + 0.05 * Math.sin(y) * k, chest = form(R, [R.P([[nx - 0.115 * k, Y(-0.2)], [nx + 0.115 * k, Y(-0.2)], [lerp(nx, Rr[0][0], 0.52), Y(-0.045)], [lerp(nx, Rr[0][0], 0.86), Y(0.07)], Rr[0], Rr[1], [cx, Y(1)], L[1], L[0], [lerp(nx, L[0][0], 0.86), Y(0.07)], [lerp(nx, L[0][0], 0.52), Y(-0.045)]])], C.clay, fillP(R.P([[cx + 0.1 * k, Y(-0.2)], Rr[0].map((v, i) => v + (i ? -40 : 60)), Rr[1], [cx + 0.1 * k, Y(1)], [cx + 0.02 * k, Y(0.3)]]), C.clayS), { pat: R.clayPat, after: (() => { const q = R.T([X(-24, 0.4, 0.28), Y(0.16)]); return Zz(-24) > 0 ? crackAt(R, q[0], q[1], 70, 0.34, 4, 0.012, 2) : ""; })() });
  // the washed linen: low round the back, a cowl in front
  const nk = lerp(0.2, 0.44, (fr + 1) / 2), dl = [L[0][0] + 0.03 * k, Y(0.13, L[0][0]), 1], dr = [Rr[0][0] - 0.03 * k, Y(0.13, Rr[0][0]), 1], D0 = [dl, [lerp(dl[0], cx, 0.5), Y(nk * 0.82)], [cx + 0.04 * Math.sin(y) * k, Y(nk + 0.05 * back)], ...(back > 0.02 ? [[cx + 0.08 * k, Y(nk + 0.03 * back), 1], [cx + 0.1 * k, Y(nk + 0.03 * back + 0.13 * back), 1], [cx + 0.145 * k, Y(nk + 0.0 * back), 1]] : []), [lerp(dr[0], cx, lerp(0.5, 0.3, back)), Y(nk * lerp(0.82, 0.86, back))], dr, [Rr[1][0], Rr[1][1]], Rr[2], [Rr[3][0], Rr[3][1]], [Rr[3][0] + 0.05 * k, bot, 1], [L[3][0] - 0.05 * k, bot, 1], [L[3][0], L[3][1]], L[2], [L[1][0], L[1][1]]];
  const vis = (az) => clamp(Zz(az) * 6), fold = (az, v0, v1, w) => { const g = vis(az); return g <= 0.05 ? null : [[[X(az, 0.42, 0.28), Y(v0)], [X(az, 0.36, 0.25), Y((v0 + v1) / 2)], [X(az, 0.42, 0.29), Y(v1)]], w * k * g]; };
  const FO = [[-62, 0.4, 1.5, 0.04], [-34, 0.5, 1.35, 0.05], [-8, 0.62, 1.7, 0.036], [22, 0.5, 1.4, 0.05], [52, 0.42, 1.6, 0.04], [105, 0.4, 1.5, 0.045], [135, 0.36, 1.3, 0.05], [165, 0.42, 1.6, 0.04], [195, 0.36, 1.4, 0.05], [228, 0.4, 1.55, 0.045], [262, 0.4, 1.4, 0.04]].map((q) => fold(...q)).filter(Boolean);
  const cow = [0.12, 0.26, 0.42].map((v, i) => [[[dl[0] + 0.02 * k, dl[1] + (0.02 + 0.1 * i) * k], [lerp(dl[0], cx, 0.5), Y(nk * 0.86 + v)], [cx + 0.05 * Math.sin(y) * k, Y(nk + v)], [lerp(dr[0], cx, 0.5), Y(nk * 0.86 + v)], [dr[0] - 0.02 * k, dr[1] + (0.02 + 0.1 * i) * k]], (0.03 - 0.005 * i) * k * clamp(0.25 + fr * 1.2, 0.2, 1)]);
  const dress = cloth(R, D0, { sh: [[[Rr[0][0] + 60, Y(0)], [Rr[2][0] + 60, Y(1)], [Rr[3][0] + 80, bot + 9], [lerp(cx, Rr[3][0], 0.42), bot + 9], [lerp(cx, Rr[2][0], 0.34), Y(1.1)], [lerp(cx, Rr[1][0], 0.5), Y(0.5)]]], folds: FO, lines: cow.slice(0, fr > -0.3 ? 3 : 1), slits: [[-40, 1.05], [160, 0.95], [215, 1.2]].filter(([a]) => vis(a) > 0.6).map(([a, v]) => [[X(a, 0.36, 0.25), Y(v)], [X(a, 0.36, 0.25) + 0.05 * k, Y(v + 0.12)], [X(a, 0.38, 0.26) + 0.02 * k, Y(v + 0.4)], [X(a, 0.38, 0.26) - 0.05 * k, Y(v + 0.2)]]) });
  // from behind: a thin back under thin wet cloth. The hollow between the shoulder blades, their two edges, the spine as a row of soft knobs that thins out
  let bony = ""; if (back > 0.02) {
    const P = R.P, Q = (az, v, r = 0.36) => [X(az, r, 0.27), Y(v)], op = (a) => clamp(vis(a) * back), bl = (sg, a0) => { const a = 180 + sg * a0, w = op(a); if (w < 0.05) return ""; const e0 = [Q(a + sg * 4, 0.2), Q(a - sg * 5, 0.34), Q(a - sg * 9, 0.52), Q(a + sg * 2, 0.68), Q(a + sg * 26, 0.76)];
      return fillP(P([Q(a + sg * 4, 0.2), Q(a - sg * 5, 0.34), Q(a - sg * 9, 0.52), Q(a + sg * 2, 0.68), Q(a + sg * 26, 0.76), Q(a + sg * 4, 0.95), Q(180 + sg * 7, 0.9), Q(180 + sg * 5, 0.5), Q(180 + sg * 9, 0.24)]), C.dressS, Math.round(w * 100) / 100) + stroke(P(e0), 0.02 * k * w, C.dressD) + stroke(P(e0.slice(1, 4).map((p) => [p[0] + sg * Math.cos(y) * 0.035 * k, p[1]])), 0.014 * k * w, M.clayL, { op: 0.6 }); };
    bony = bl(1, 26) + bl(-1, 25); const w = op(180);
    if (w > 0.05) [[-0.05, 0.05, 1], [0.1, 0.062, 1], [0.27, 0.056, 0], [0.43, 0.046, 0], [0.57, 0.034, 0]].forEach(([v, r, bare], i) => { const [x0, y0] = Q(180 + [2, -2, 1, -1, 2][i], v), z = r * k * w; bony += stroke(P([[x0 + z * 1.0, y0 - z * 0.2], [x0 + z * 0.7, y0 + z * 0.85], [x0 - z * 0.55, y0 + z * 1.05]]), 0.03 * k * w, bare ? mix(C.clayS, M.clayD, 0.35) : C.dressD) + stroke(P([[x0 - z * 0.75, y0 - z * 0.1], [x0 - z * 0.2, y0 - z * 0.6], [x0 + z * 0.35, y0 - z * 0.5]]), 0.018 * k * w, M.clayL); });
  }
  const HO = [[-30, 0.72, 4], [18, 1.02, 3], [-52, 1.24, 3], [40, 0.66, 2], [148, 0.98, 2], [203, 0.42, 4, 1.3], [228, 0.98, 3]].map(([a, v, i, big = 1], j) => ({ big, z: Zz(a, 0.42, 0.28) / 0.34, p: [X(a, 0.42, 0.28), Y(v)], i, j })).filter((h) => h.z > 0.12);
  let s = ""; const holes = []; for (const h of HO) { const p = R.T(h.p), r = HR[h.i] * R.k * h.big, sq = clamp(0.2 + 0.72 * h.z, 0.24, 0.88); holes.push([p[0], p[1], r * sq]); s += hole(R, p[0], p[1], r, { cloth: 1, squash: sq, ang: 0, i: h.j, lit: (R.st.lit ?? 0) * (h.j === 5 || R.st.litAll ? 1 : 0) }); }
  const S = (az) => { const x = X(az, 0.42, 0.3); return { p: [x, Y(0.13, x)], z: Zz(az, 0.5, 0.3) }; };
  return { chest, dress: dress + bony + s, holes, L: S(90), Rr: S(-90), neck: [nx, Y(0.0)], Y };
}
// her sleeve in bed: short, narrow, wet. It runs out of the slope of the shoulder, two or three pulled folds, a torn hem; the thin clay arm comes out of it. out = +1 | -1: the side (screen) that looks away from the body
function bedSleeve(R, S, E, out, o = {}) {
  const k = R.k, C = R.C, m = Math.hypot(E[0] - S[0], E[1] - S[1]) || 1, d = [(E[0] - S[0]) / m, (E[1] - S[1]) / m], n = [d[1] * out, -d[0] * out], L = o.len ?? 0.42, w = o.w ?? 1, dw = R.drift(o.seed ?? 3, 0.8);   // n = away from the body
  const q = (u, v, c) => { const z = [S[0] + (d[0] * u + n[0] * v * w) * k, S[1] + (d[1] * u + n[1] * v * w) * k]; if (c) z.push(1); return z; };
  const SH = [q(-0.1, -0.17), q(-0.105, -0.07), q(-0.07, 0.035), q(0.02, 0.1), q(0.15, 0.124), q(L * 0.72, 0.118), q(L, 0.142 + dw, 1), q(L - 0.035, 0.1, 1), q(L + 0.05, 0.05 + dw, 1), q(L - 0.02, 0.0, 1), q(L + 0.015, -0.045 + dw, 1), q(L - 0.03, -0.08, 1), q(L, -0.128 + dw, 1), q(L * 0.6, -0.11), q(0.14, -0.13), q(0.02, -0.2)];
  const sh = [q(-0.2, 0.09), q(0.02, 0.07), q(0.16, 0.085), q(L * 0.7, 0.05), q(L + 0.1, 0.07), q(L + 0.1, 0.3), q(-0.2, 0.3)], si = [q(0.03, -0.3), q(0.05, -0.12), q(L * 0.55, -0.07), q(L + 0.1, -0.1), q(L + 0.1, -0.3)], F = (a, w0) => stroke(a, w0 * k, C.dressD);
  return form(R, [SH], C.dress, fillP(out > 0 ? sh : si, C.dressS) + F([q(-0.03, 0.04), q(0.1, 0.0), q(0.2, -0.1)], 0.028) + F([q(0.03, 0.1), q(0.17, 0.05), q(L * 0.78, -0.04)], 0.03) + F([q(L * 0.5, 0.13), q(L * 0.72, 0.09), q(L + 0.03, 0.075)], 0.026) + stroke([q(0.0, 0.085), q(0.1, 0.115), q(L * 0.6, 0.11)], 0.016 * k, M.clayL, { op: 0.7 }), { pat: R.dressPat })
    + (o.join === false ? "" : fillP([q(-0.15, -0.2), q(-0.088, -0.1), q(-0.088, -0.02), q(-0.01, -0.09), q(0.12, -0.118), q(0.09, -0.24), q(-0.02, -0.3)], C.dress) + stroke([q(0.0, -0.1), q(0.13, -0.145), q(L * 0.7, -0.135)], R.w * 0.8, E.ink));   // the shoulder and the back are one cloth, only a seam runs down between them
}
function bedPose(st, o) {
  const R = rig({ ...o.H, x: o.H.x, y: o.H.y }, { stage: 3, ...st, x: (st.x ?? o.H.x), y: (st.y ?? o.H.y), k: st.k ?? o.H.k }, {}), P = R.P, k = R.k, U = R.U, C = R.C;
  const B = bedTorso(R, { ...o.B, bottom: 1980 }), hy = o.headYaw * D, n0 = B.neck, h0 = [o.H.x - 0.1 * Math.sin(hy) * U, o.H.y + 0.26 * U];
  const neck = spine(R, [[n0[0], n0[1] + 0.36 * U, 0.16 * U, 0.16 * U], [n0[0], n0[1] + 0.05 * U, 0.12 * U, 0.12 * U], [lerp(n0[0], h0[0], 0.5) + 0.03 * U, lerp(n0[1], h0[1], 0.55), 0.108 * U, 0.112 * U], [h0[0], h0[1], 0.125 * U, 0.13 * U]], { sh: 1, shFrom: 0.25, side: 1, plus: [] }), bk = Math.cos(o.B.yaw * D) < 0, q = neck.at(0.55, -0.1), q2 = neck.at(0.3, 0.2), nm = crackAt(R, q[0], q[1], 80, 0.3, 6, 0.012) + (bk ? "" : hole(R, q2[0], q2[1], HR[3] * k, { squash: 0.78, root: 1, rootLen: 5 }));
  const mk = (who, S, d) => { const w = who === "L" ? st.near : st.far, s = S.p[0] < o.B.cx ? -1 : 1, W = d?.W ?? [S.p[0] + s * 0.2 * U, S.p[1] + 2.95 * U]; const Wp = w?.target ?? (w?.mouth && d?.under ? mid(R.T(W), onMouth(w.mouth, d.ang, k), d.on) : R.T(W)); return arm(R, { arm: who, S: R.T(S.p), W: Wp, E: d?.under ? (w?.target ? [Wp[0] + 0.1 * k, Wp[1] + 1.21 * k] : R.T(d.E)) : undefined, fore: d?.under ? 0.5 : 1, fold: d?.fold, bend: d?.bend ?? s, pose: d?.pose ?? null, ang: w?.ang ?? d?.ang, side: d?.side ?? 1, sh: 1 * (d?.sh ?? -1), far: S.z < -0.12 && !d?.under, holeAt: 0, w: 0.82, root: 1, handHole: st.handHole ?? 0, touch: d?.touch, seed: who === "L" ? 5 : 0, edge: true }); };
  const aL = mk("L", B.L, o.armL), aR = mk("R", B.Rr, o.armR), far = [], near = []; for (const [a, S, d] of [[aL, B.L, o.armL], [aR, B.Rr, o.armR]]) (S.z < 0 ? far : near).push([a, d, S.p[0] < o.B.cx ? -1 : 1]);
  const lk = (L, i) => { const e = edges(P(L).map((p, j) => [p[0], p[1], L[j][2] * k, L[j][2] * k]), 4); return form(R, [[...e.R, ...e.L.slice().reverse()]], i ? mix(M.rhair, M.rhairD, 0.35) : M.rhair, ribbon(e, 1, 0.25, M.rhairD), { w: R.w * 0.8 }) + stroke(P(L.slice(1, 4).map((p) => [p[0] - 5, p[1]])), 0.014 * k, M.rhairL); };
  const sl = ([a, d, sg]) => { const rc = d?.under && !st.far?.target; return bedSleeve(R, a.S, a.E, sg, { len: rc ? 0.33 : 0.42, seed: sg + 4, join: rc ? false : undefined }) + (rc ? d.locks.map(lk).join("") : ""); }, sv = (e) => e[0].arm + (e[1]?.pose ? "" : e[0].h.under + e[0].h.over) + sl(e), rim = rimC(st, E.moonRim), topR = [n0, ...[0.3, 0.7, 1].map((u) => [lerp(n0[0], B.L.p[0] > B.Rr.p[0] ? B.L.p[0] : B.Rr.p[0], u), n0[1] + (0.02 + 0.14 * u * u) * U])];
  let front = B.chest, hands = ""; const nk = neck.s + nm; front = bk ? nk + front : front + nk;
  const isH = (e) => e[1]?.top; for (const e of far) if (!isH(e)) front = sv(e) + front; front += B.dress; for (const e of near) if (!isH(e)) front += sv(e); for (const e of [...far, ...near]) if (isH(e)) hands += e[0].arm + sl(e) + e[0].h.under + e[0].h.over;
  const rm = rim ? rimOn(R, neck.e.L.slice(8, 20), rim, 0.03) : "";
  return pack(R, { front: front + rm, hands, holes: B.holes, head: { yaw: o.headYaw, roll: o.headRoll ?? 0, pitch: o.pitch ?? 0, x: R.X, y: R.Y }, at: { neck: neck.at(0.5), chest: R.T([o.B.cx, B.Y(0.6)]), handR: aR.h.at, handL: aL.h.at, wristR: aR.W, shoulderL: aL.S, shoulderR: aR.S } });
}
const bedKeys = (u) => { const r0 = A("BEDSIDE").rBack, r1 = A("BEDSIDE").r, b = ease(clamp(u / 0.86)), h = ease(clamp((u - 0.14) / 0.86)); return { H: { x: lerp(r0.x, r1.x, h), y: lerp(r0.y, r1.y, h) + 14 * Math.sin(Math.PI * h), k: lerp(r0.k, r1.k, h) }, B: { yaw: lerp(150, -30, b), cx: lerp(806, 712, b), top: lerp(1062, 1052, b), tilt: lerp(-3, 9, b) }, headYaw: lerp(150, -30, h), headRoll: lerp(0, 6, h), armHole: 0.12 }; };
const bedShift = (st, K) => st.x === undefined ? st : { ...st, x: st.x + K.H.x - A("BEDSIDE").r.x, y: st.y + K.H.y - A("BEDSIDE").r.y };
POSE.bedBack = (st) => bedPose(st, bedKeys(0));
POSE.bedTurn = (st) => { const K = bedKeys(clamp(st.u ?? 0)); return bedPose({ ...st, x: K.H.x + (st.dx ?? 0), y: K.H.y + (st.dy ?? 0), k: K.H.k }, K); };
POSE.bedReach = (st) => { const K = bedKeys(1), h = clamp(st.hand ?? 1), e = ease(h), m = [392, 806]; return bedPose(st, { ...K, armR: { top: 1, pose: "coverMouth", W: [lerp(470, m[0] + 72, e) - Math.sin(Math.PI * e) * 20, lerp(1420, m[1] + 74, e)], ang: lerp(-70, -142, e), E: [592, 1246], locks: [[[566, 850, 0.02], [590, 930, 0.05], [614, 1010, 0.055], [640, 1085, 0.05], [648, 1160, 0.035], [636, 1215, 0.004]], [[556, 860, 0.02], [572, 950, 0.045], [596, 1030, 0.045], [606, 1090, 0.034], [598, 1150, 0.004]]], under: 1, fold: 1, on: e, side: -1, sh: -1, touch: h > 0.95 ? { id: "tom", at: m } : undefined } }); };
// 24C: over him, from the side: the back rises, the long neck comes down
POSE.bend = (st) => {
  const V = A("BEND"), v = clamp(st.v ?? 0), e = ease(v), H = { x: lerp(st.x ?? V.r0.x, st.to?.x ?? V.r1.x, e), y: lerp(st.y ?? V.r0.y, st.to?.y ?? V.r1.y, e), k: lerp(st.k ?? V.r0.k, st.to?.k ?? V.r1.k, e) }, S0 = [[1010, 1720, 78, 80], [1030, 1440, 70, 74], [1012, 1210, 74, 78], [940, 1050, 72, 78], [868, 968, 48, 52], [815, 880, 41, 43], [778, 790, 43, 46]], S1 = [[1010, 1720, 78, 80], [1044, 1420, 70, 74], [1020, 1150, 76, 82], [934, 930, 78, 82], [828, 846, 52, 54], [728, 862, 41, 43], [650, 892, 43, 46]];
  const R = rig({ ...V.r0 }, { stage: 3, ...st, x: V.r0.x, y: V.r0.y, k: V.r0.k }, {}), P = R.P, k = R.k, C = R.C, SP = S0.map((p, i) => p.map((q, j) => lerp(q, S1[i][j], e))), rim = rimC(st, E.moonRim);
  const body = spine(R, SP, { side: 1, bumps: [0.34, 0.95, 8], sh: -1, shFrom: 0.15, per: 13 }), c1 = body.at(0.62, 0), c2 = body.at(0.8, 0.1), h1 = body.at(0.56, 0.3), h2 = body.at(0.84, -0.2), lt = (sd) => R.drift(sd, 1.2) * R.U + 40 * (ease(clamp(v * 1.1)) - ease(clamp(v * 1.1 - 0.1)));
  const at = (u, z) => { const q = body.at(u, z); return [(q[0] - R.X) / R.s + V.r0.x, (q[1] - R.Y) / R.s + V.r0.y]; }, D1 = [[...at(0.4, 1.12), 1], at(0.42, 0.4), at(0.4, -0.3), [...at(0.36, -1.12), 1], at(0.26, -1.25), at(0.14, -1.4), [...at(0, -1.7), 1], [...at(0, 1.6), 1], at(0.14, 1.3), at(0.28, 1.16)];
  const dress = cloth(R, D1, { sh: [[at(0.42, -0.5), at(0.36, -1.4), at(0.2, -1.6), at(0, -2), at(0, -0.4), at(0.14, -0.4), at(0.28, -0.3)]], folds: [[[at(0.38, 0.6), at(0.22, 0.5), at(0.03, 0.7)], 12], [[at(0.38, 0), at(0.2, -0.1), at(0.03, 0.1)], 13], [[at(0.35, -0.7), at(0.2, -0.75), at(0.03, -0.9)], 12]], slits: [[at(0.3, 0.3), at(0.24, 0.4), at(0.14, 0.32), at(0.22, 0.2)]] });
  const hs = holesOn(R, [[...at(0.3, 0.62), 4, 0.8], [...at(0.18, -0.35), 4, 0.8], [...at(0.09, 0.35), 3, 0.8]], { cloth: 1 });
  const ar = (x, y, L) => { const S = [x, y], d = lt(L === "L" ? 3 : 5), far = L === "R", q = [S[0] - (far ? 95 : 10) + d, S[1] + ARM[3][0] * R.U * 0.98]; return arm(R, { arm: L, far, S: P([S])[0], E: P([q])[0], W: P([[q[0] - 14 + d, q[1] + ARM[3][1] * R.U]])[0], pose: null, sh: 1, holeAt: 0.24, root: 1, edge: true, rim: null, w: 0.86, weld: far ? null : P([[S[0] + 90, S[1]]])[0] }); }, a3 = at(0.56, 0.0), a4 = at(0.63, -0.7), aN = ar(a3[0], a3[1], "L"), aF = ar(a4[0] - 30, a4[1] + 6, "R");
  const rm = rim ? rimOn(R, body.B.slice(26, body.B.length - 9), rim, 0.045) : "";
  return pack(R, { back: aF.arm, front: body.s + crackAt(R, c1[0], c1[1], 200, 0.4, 6, 0.012, 2) + crackAt(R, c2[0], c2[1], 190, 0.3, 9, 0.011) + hole(R, h1[0], h1[1], HR[4] * k, { squash: 0.8, ang: -40 }) + hole(R, h2[0], h2[1], HR[3] * k, { squash: 0.7, ang: 30, root: 1, rootLen: 5 }) + dress + hs.s + rm + aN.arm, holes: hs.holes, head: { x: H.x, y: H.y, k: H.k, yaw: lerp(V.r0.yaw, V.r1.yaw, e), roll: lerp(V.r0.roll, V.r1.roll, e) }, at: { neck: body.at(0.88), chest: body.at(0.62), shoulderL: aN.S } });
};
// 25, 28 from above: on her back; what lies on the quilt is one long clay arm, her hand in his
POSE.bedTop = (st) => {
  const V = A("BEDTOP"), R = rig(V.r, { stage: 3, ...st }), P = R.P, k = R.k, C = R.C, n = st.near ?? {}, rim = rimC(st, null);
  const neck = spine(R, [[566, 930, 34, 34], [564, 850, 27, 27], [560, 740, 26, 26]], { sh: -1, side: 1, shFrom: 0.3 }), q = neck.at(0.5, 0.1), nh = neck.at(0.28, -0.2);
  const chest = form(R, [P([[540, 842], [592, 842], [650, 858], [692, 888], [700, 940], [660, 1010], [566, 1040], [474, 1010], [430, 936], [440, 884], [482, 856]])], C.clay, fillP(P([[600, 830], [720, 860], [720, 960], [660, 1020], [630, 930]]), C.clayS), { pat: R.clayPat });
  const dress = cloth(R, [[470, 872, 1], [512, 920], [566, 940], [622, 918], [664, 870, 1], [692, 900], [686, 980], [700, 1180, 1], [440, 1180, 1], [452, 980], [444, 902]], { sh: [[[640, 890], [720, 880], [720, 1190], [650, 1190], [656, 1040]]], folds: [[[[520, 950], [510, 1030], [516, 1120]], 7], [[[600, 950], [606, 1040], [598, 1130]], 7]], lines: [[[[474, 884], [520, 952], [568, 968], [618, 948], [660, 880]], 7], [[[470, 910], [520, 984], [568, 1000], [622, 978], [668, 906]], 6]], slits: [[[640, 980], [650, 1010], [646, 1070], [634, 1030]]] });
  const hs = holesOn(R, [[548, 1022, 4], [626, 1000, 3], [500, 996, 2]], { cloth: 1 });
  const mk = arm(R, { arm: "R", S: P([[452, 906]])[0], W: n.target ?? P([[438, 1128]])[0], l: [0.56, 0.47], bend: n.bend ?? 1, ang: n.ang ?? 112, pose: n.pose ?? "hold", side: n.side ?? 1, sh: -1, holeAt: 0.3, fore: 0.4, w: 0.92, handHole: st.handHole ?? 0, touch: { id: "tom", at: P([[V.hands.x, V.hands.y]])[0] } }), far = arm(R, { arm: "L", S: P([[682, 910]])[0], W: P([[716, 1180]])[0], l: [0.66, 0.57], bend: -1, pose: null, sh: -1, fore: 0.4, w: 0.92, seed: 4, edge: true });
  return pack(R, { front: chest + neck.s + crackAt(R, q[0], q[1], 90, 0.3, 5, 0.012, 2) + hole(R, nh[0], nh[1], HR[3] * k, { squash: 0.8 }) + far.arm + dress + hs.s, hands: mk.arm + mk.h.over, handsUnder: mk.h.under, holes: hs.holes, head: { yaw: V.r.yaw }, at: { neck: neck.at(0.5), chest: P([[566, 980]])[0], handR: mk.h.at, wristR: mk.W, quilt: P([[566, 1010]])[0] } });
};
// file weight only: every absolute path (M L C Z) written as steps
const slim = (svg) => svg.replace(/ d="(M[^"]*)"/g, (m, d) => { if (/[a-yBD-KN-Y]/.test(d)) return m; let x = 0, y = 0, sx = 0, sy = 0, o = ""; const g = (v) => { const q = String(v / 10).replace(/^(-?)0\./, "$1."); return q[0] === "-" ? q : " " + q; };
  for (const [, c, a] of d.matchAll(/([MLCZ])([^MLCZ]*)/g)) { const v = (a.match(/-?\d*\.?\d+/g) ?? []).map((q) => Math.round(q * 10)); if (c === "Z") { o += "Z"; x = sx; y = sy; continue; } if (c === "M") { [x, y] = v; sx = x; sy = y; o += "M" + x / 10 + g(y); for (let i = 2; i < v.length; i += 2) { o += "l" + (g(v[i] - x) + g(v[i + 1] - y)).trimStart(); x = v[i]; y = v[i + 1]; } continue; }
    const n = c === "C" ? 6 : 2; for (let i = 0; i < v.length; i += n) { let q = ""; for (let j = 0; j < n; j += 2) q += g(v[i + j] - x) + g(v[i + j + 1] - y); o += (i ? "" : c.toLowerCase()) + (i ? q : q.trimStart()); x = v[i + n - 2]; y = v[i + n - 1]; } }
  return ` d="${o}"`; });
export function roseBody(pose, st = {}) { const f = POSE[pose]; if (!f) throw new Error(`rose-body: no pose "${pose}" (have ${Object.keys(POSE).join(", ")})`); const b = f(st); for (const k of ["back", "front", "hands", "handsUnder"]) b[k] = slim(b[k]); return b; }
