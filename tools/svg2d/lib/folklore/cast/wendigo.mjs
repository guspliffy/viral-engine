// The Wendigo: DAD'S BODIES, arms, simple hands, the ring of fingers (B, 22 Dec 2026; open collar, ring hand, knife arm at rest by F2; bent body, cup hand, ice crack redrawn by F1). WORKING CALLS for every contact: storyboards/series/legend/wendigo/proof/combine.mjs. Truth: key-I1 / I3 / I6 / I7, dad-sheet.
// ============================== USAGE ==============================
//   import { dadBody, fingerRing, cupHold, dadHand, doorHand, ease } from "./folklore/cast/wendigo.mjs";   WL.resetIds(); WL.mood(..) first
//   const b = dadBody(pose, st)  -> { back, front, under, hands, at }      const h = dadHead({ ...b.at.headAt, g, expr, ... })   (k, yaw, roll, pitch are already his in that pose; override after the spread)
//   DRAW ORDER  h.back, b.back, b.front, h.front, b.under, <the person he holds>, b.hands.   under = the long finger behind what he holds ("" when nothing is held).
//   at = { headAt, neck, chest, lap, floor, near, far (each { wrist, elbow, grip, tip, thumb }), handL, handR (grip points, screen left / right) , backTop, ring, heart, mouth where the pose has them }
//   st: x, y (the pose's own point, below), k (px per hh of DAD), g (0..3, default per pose), flip (mirrors; the blue patch goes to his LEFT elbow by itself), lean deg, breath 0..1, t, seed, light 1 | -1, rim colour | null (WL.M.rim)
//   st.near / st.far (arm nearer to / farther from the camera; left out = the pose's own arm):
//      { pose: flat open rest hold pinchPot pat doorEdge (+ to, u = on the way to another one), grip: [x, y] screen px (the hand's grip point lands there), ang (screen deg the fingers point; left out = follows the forearm), side 1 | -1 (thumb side), top: true (whole arm over the head), hide: true, bend, l: [upper, fore] hh }
//      { ring: true, grip: [x, y] centre of what he holds, r (px, free radius), u 0 open .. 1 closed, ang (deg from palm to centre), wristAng (deg from palm to wrist), flat (.4 = how far we look onto the ring) } = the arm ends in the ring
//      longArm + ring (22B, 23): the forearm runs straight from `from` into the wrist, cold rim (st.cold colour | null; default ice when rim is set), bow, bare hh
//      ring + cup: true (+ tilt deg, r = half HER waist in px) = the upright hand of key-I6 instead of the flat ring: forearm from below, long finger behind her, thumb in front. giant uses it by itself; give it to giantBust.far in 25.
//   POSES         faces   x, y = ...                 g   notes
//   kneelTable    left    base of the neck           1   key-I1 (function atTable, typed on the key): TABLE { x: 650, y: 520, k: 380, beamY: 140 } puts the face at (486, 752). beamY = beam underside: the back lies on it. tableY = px of the table's far edge (overTable starts there). sink 0..1. near = hand on the table (rest: beside the bowl). far = the other sleeve, behind his head.
//                                                        The hand lies ON the table, the body stands behind it: draw the body before the table, then b.overTable (the same bare forearm + hand, cut below the cuff) after it.
//   measure       left    base of the neck           1   4A: FAR = the knife hand (as in kneelMeasure): grip = on her crown; its elbow shows the blue patch when flipped. near hangs (hide it when it is cut by the frame). beamY. Whole figure down to the floor at y + 3.55 k
//   lean          left    base of the neck           1   5, 14: his head low beside hers; near = { ring: true, grip: her at.arm, r: at.arm.r + 24 (14B: + 38), ang: 35, wristAng: 215 } (flipped) = the hand goes on straight from the forearm
//   lookBack      left    base of the neck           1   6B: same body, the head has turned to us
//   doorOut       -       rect: [x0, y0, x1, y1] opening; k; u 0..1    1   7A: rear out first, then the head under the lintel, last the arm. Put h.back and h.front through b.headWrap(svg) (the opening cuts them)
//   doorHand({ edge: [x, y] the leaf's free edge, k, u 0..1 the hand arrives, side 1 | -1, from }) -> { under, over }   7B: under, the door leaf, over
//   walkFar       away    his feet; h: 90 px, phase (1 = a step; move x, y yourself)
//   crawl, lie    left    HEAD CENTRE at the end     2   key-I3: TABLE2 { x: 562, y: 720, k: 480 }. crawl u 0..1 LINEAR (three elbow steps from the right / back); lie = crawl at u 1. beamY optional (lifts the back)
//   armPot        -       grip: [x, y] pot knob, k (520), u 0 open .. 1 the two tips hold, from          2
//   longArm       -       from: [x, y] in the door, to: [x, y] his palm, reach 0..1 LINEAR, rect (opening, hides the root), k (420-560), hand: { pose } or { ring: true, r, u }, bend 1 | -1   3   elbow with the patch comes last
//   giant         left    where he kneels            3   key-I6: { x: 700, y: 1590, k: 434 }. lift 0 beside the roof .. 1 before his face (LINEAR), ring 0..1, r, snow 1..0; b.at.ring = where Josie's waist is. st.x 700 puts his face (k .83 of the body) at (633, 380) and the hand at x 150-370; b.at.ring = her waist (300, 655), Josie k 60. near = hand on the roof ({ top: true, pose: "rest", grip: at.roof, ang: 166 }: then it is in b.hands, over the roof)
//   giantBust     left    base of the neck           3   25, 26, 27A close: neck, collar, ribs; crack 0..1 = how far the pale fractures in the ice have run over the ribs; far: { ring: true, grip, r } brings the arm in
//   giantSink     left    where he kneels            3   27A: u 0..1 the hand sinks into the snow, he bows; crack, snow; b.at.ring
//   kneelMeasure  RIGHT   floor under him            0   key-I7: far = the knife hand (grip on her crown), near on his knee. A far.grip .35 k below his shoulder (29B) goes to the NEAR arm by itself: elbow at the ribs, forearm forward
//   hug           RIGHT   floor under him            0   u 0..1 arms close; b.under (far arm), Josie, HIS head (h.front after her, or her head hides his face), b.hands (near arm). 28B: near: { pose: "hold", grip: b.at.mouth, ang: -70 }
//   doorLook      away    floor between his feet     0   sink 0..1 the shoulders fall (29A)
//   bust0         right   base of the neck           0   30B, 31A (k 560-620); bustBack = over his shoulder (31B)
//   fingerRing({ x, y, r, k, g, u, ang, wristAng, side, flat, scale, forearm: [x, y], edge | nub }) -> { under, over, at }   four fingers lie on the FRONT (+y; side -1 mirrors), the thumb goes round behind (under) and its tip meets them: edge = half width px of a thin thing (an arm), nub: true = a waist, neither = thumb only behind      dadHand(pose, { x, y wrist | grip, k, g, ang, side, forearm }) -> { svg, at }
//   snowCap(R, ...) is internal. Cost: 55-110 KB a body with its head. Plaid = a mesh that bends with each part, no <pattern>.
// ===================================================================
import * as WL from "../../legend-wen-look.mjs";
import { logArm, logHand, logLeg } from "../../limbs.mjs";
const { M, E, clamp, lerp, hash, mix } = WL, D = Math.PI / 180, TAU = Math.PI * 2;
export const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const ss = (a, b, v) => ease((v - a) / (b - a)), rng = (a, b, v) => clamp((v - a) / (b - a));
const over = (u) => { u = clamp(u); return ease(u) + 0.05 * Math.sin(Math.PI * rng(0.6, 1, u)); };   // one small overshoot, ends at 1
const L2 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)], dist = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]), ang = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]);
const f1 = (v) => { const q = Math.round(v * 10) / 10; return Object.is(q, -0) ? "0" : q.toString().replace(/^(-?)0\./, "$1."); };
const inkW = (k) => clamp(0.021 * k, 3.5, 15);

// ---------- drawing tools (from kun-hands.mjs; screen px). [x, y, 1] = a cut corner
export function path(P, closed = true) {
  const N = P.length, last = closed ? N : N - 1, at = (i) => P[closed ? (i + N) % N : clamp(i, 0, N - 1)];
  const tan = (i, dir) => { const p = at(i), a = at(i - 1), b = at(i + 1); const q = p[2] ? (dir > 0 ? [b[0] - p[0], b[1] - p[1]] : [p[0] - a[0], p[1] - a[1]]) : [b[0] - a[0], b[1] - a[1]]; const l = Math.hypot(q[0], q[1]) || 1; return [q[0] / l, q[1] / l]; };
  const r1 = (v) => Math.round(v * 10) / 10; let cx = r1(P[0][0]), cy = r1(P[0][1]), d = `M${cx} ${cy}`; const g = (v) => { const q = f1(v); return q[0] === "-" ? q : " " + q; };
  for (let i = 0; i < last; i++) {
    const a = at(i), b = at(i + 1), L = dist(a, b) * 0.34, t0 = tan(i, 1), t1 = tan(i + 1, -1), ex = r1(b[0]), ey = r1(b[1]);
    if (a[2] && b[2]) d += "l" + (g(ex - cx) + g(ey - cy)).trimStart();
    else d += "c" + (g(a[0] + t0[0] * L - cx) + g(a[1] + t0[1] * L - cy) + g(b[0] - t1[0] * L - cx) + g(b[1] - t1[1] * L - cy) + g(ex - cx) + g(ey - cy)).trimStart();
    cx = ex; cy = ey;
  }
  return d + (closed ? "Z" : "");
}
const poly = (P) => "M" + P.map((p) => `${f1(p[0])} ${f1(p[1])}`).join("L") + "Z";
export function sample(P, st = 4) {
  const N = P.length, out = []; if (N < 2) return P;
  const at = (i) => i < 0 ? [2 * P[0][0] - P[1][0], 2 * P[0][1] - P[1][1]] : i >= N ? [2 * P[N - 1][0] - P[N - 2][0], 2 * P[N - 1][1] - P[N - 2][1]] : P[i];
  for (let i = 0; i < N - 1; i++) { const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2); for (let j = 0; j < st; j++) { const u = j / st, u2 = u * u, u3 = u2 * u; out.push([0, 1].map((q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * u + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * u2 + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * u3))); } }
  out.push(P[N - 1].slice(0, 2)); return out;
}
// n points at even arc length along a polyline
function even(P, n) { const A = [0]; for (let i = 1; i < P.length; i++) A.push(A[i - 1] + dist(P[i - 1], P[i])); const T = A[A.length - 1], out = []; let j = 1; for (let i = 0; i < n; i++) { const a = T * i / (n - 1); while (j < P.length - 1 && A[j] < a) j++; out.push(L2(P[j - 1], P[j], (a - A[j - 1]) / ((A[j] - A[j - 1]) || 1))); } return out; }
function edges(C, w) { const N = C.length, L = [], R = []; for (let i = 0; i < N; i++) { const a = ang(C[Math.max(0, i - 1)], C[Math.min(N - 1, i + 1)]), h = w(i / (N - 1)), s = Math.sin(a), c = Math.cos(a); L.push([C[i][0] + s * h, C[i][1] - c * h]); R.push([C[i][0] - s * h, C[i][1] + c * h]); } return [L, R]; }
function tube(C, w, { tip = true, root = true } = {}) { const [L, R] = edges(C, w), N = C.length, cap = (p, a, h) => [-0.7, 0, 0.7].map((v) => [p[0] + Math.cos(a + v) * h, p[1] + Math.sin(a + v) * h]); return [...L, ...(tip ? cap(C[N - 1], ang(C[N - 2], C[N - 1]), w(1)) : []), ...R.slice().reverse(), ...(root ? cap(C[0], ang(C[1], C[0]), w(0)) : [])]; }
const wid = (W) => (s) => { const n = W.length - 1, i = Math.min(n - 1, Math.floor(clamp(s) * n)), v = clamp(s) * n - i; return lerp(W[i], W[i + 1], v * v * (3 - 2 * v)); };
function tline(P, w, { col = E.ink, a = 0.25, b = 0.45, op = 1 } = {}) { return `<path d="${path(tube(P.length > 2 ? sample(P, 3) : even(P, 4), (s) => w / 2 * Math.max(0.1, Math.min(1, a ? 0.1 + s / a : 1, b ? 0.1 + (1 - s) / b : 1)), { tip: false, root: false }))}" fill="${col}"${op < 1 ? ` opacity="${op}"` : ""}/>`; }

// ---------- the rig: typed points (U px per hh, org = the pose's own point) -> warps -> screen
function rig(U, org, st, warps = []) {
  const k = st.k ?? 300, f = st.flip ? -1 : 1, s = k / U;
  const T = (p) => { let q = [p[0], p[1]]; for (const g of warps) q = g(q); return [st.x + (q[0] - org[0]) * s * f, st.y + (q[1] - org[1]) * s, ...(p[2] ? [1] : [])]; };
  const rot = (p) => { const a = T(p), b = T([p[0], p[1] - 0.04 * U]); return Math.atan2(b[0] - a[0], a[1] - b[1]) / D; };
  return { k, f, s, U, T, P: (L) => L.map(T), rot, w: inkW(k), lt: st.light ?? 1, rim: st.rim ?? null, cold: st.cold ?? null, g: clamp(st.g ?? 1, 0, 3), t: st.t ?? 0, seed: st.seed ?? 1, st };
}
const leanW = (px, py, h, deg) => ([x, y]) => { const a = deg * D * ss(0, 1, (py - y) / h); if (!a) return [x, y]; const dx = x - px, dy = y - py, c = Math.cos(a), s = Math.sin(a); return [px + dx * c - dy * s, py + dx * s + dy * c]; };
const breathW = (cx, cy, r, U, st) => { const b = (st.breath ?? 1) * Math.sin(TAU * (st.t ?? 0) / 3.7 + (st.seed ?? 1) * 1.7) * 0.012 * U; return ([x, y]) => { const v = Math.exp(-((x - cx) ** 2 + (y - cy) ** 2) / (r * r)); return [x + (x - cx) / r * b * v, y - b * v]; }; };

// ---------- forms
// one cloth part: outline, hand-cut lit shape on a shade base, what lies on it (clipped), lamp rim, ink
function form(R, pts, fill, shade, inside = "", o = {}) {
  const id = WL.uid("d"), d = typeof pts === "string" ? pts : path(pts), q = (o.sh ?? 0.05) * R.k, sw = R.w * 0.24;
  let s = `<clipPath id="${id}c"><path id="${id}" d="${d}"/></clipPath><use href="#${id}" fill="${shade}"/><g clip-path="url(#${id}c)"><use href="#${id}" x="${f1(q * R.lt)}" y="${f1(-q * 0.7)}" fill="${fill}"/>${inside}`;
  if (R.rim && o.rim !== 0) { const dx = f1(-Math.max(4, 0.016 * R.k) * R.lt), dy = f1(Math.max(2, 0.01 * R.k)); s = s.replace(/<use href="#[^"]*" fill="[^"]*"\/><g clip-path="[^"]*">/, () => `<clipPath id="${id}r"><use href="#${id}" x="${dx}" y="${dy}"/></clipPath><use href="#${id}" fill="${mix(fill, R.rim, 0.85)}"/><g clip-path="url(#${id}c)"><g clip-path="url(#${id}r)"><use href="#${id}" fill="${shade}"/>`) + "</g>"; }
  s += `</g>`;
  const at = `fill="none" stroke="${E.ink}" stroke-width="${f1(R.w)}" stroke-linejoin="round" stroke-linecap="round"`;
  if (o.open) { const dd = path(pts.slice(o.open[0], o.open[1]), false), i2 = WL.uid("d"); return s + `<path id="${i2}" d="${dd}" ${at}/><use href="#${i2}" x="${f1(sw)}" y="${f1(sw)}"/>`; }
  return o.ink === 0 ? s : s + `<use href="#${id}" ${at}/><use href="#${id}" x="${f1(sw)}" y="${f1(sw)}" ${at}/>`;
}
// skin: any number of overlapping shapes become ONE outline (ink first, then all fills)
function skin(R, shapes, inside = "", o = {}) {
  const [b, sh, li] = M.dskin(R.g), id = WL.uid("s"), ids = shapes.map((p, i) => [`${id}${i}`, path(p)]), use = (at) => ids.map(([i]) => `<use href="#${i}" ${at}/>`).join(""), q = (o.sh ?? 0.035) * R.k, w = R.w, sw = w * 0.24;
  let s = `<clipPath id="${id}c">${ids.map(([i, d]) => `<path id="${i}" d="${d}"/>`).join("")}</clipPath>`;
  s += use(`fill="${E.ink}" stroke="${E.ink}" stroke-width="${f1(w * 2)}" stroke-linejoin="round"`);
  const fills = `${use(`fill="${sh}"`)}${use(`x="${f1(q * R.lt)}" y="${f1(-q * 0.7)}" fill="${b}"`)}${inside}`;
  // rim = the edge that the whole shape, moved away from the lamp, leaves free (one edge round all overlapping shapes)
  s += R.rim ? `<clipPath id="${id}r">${use(`x="${f1(R.cold ? 0 : -Math.max(4, 0.014 * R.k) * R.lt)}" y="${f1(R.cold ? 0.028 * R.k : Math.max(2, 0.008 * R.k))}"`)}</clipPath><g clip-path="url(#${id}c)">${use(`fill="${R.cold ? mix(b, R.cold, 0.8) : mix(b, R.rim, o.rimO ?? 0.7)}"`)}<g clip-path="url(#${id}r)">${fills}</g>` : `<g clip-path="url(#${id}c)">${fills}`;
  return s + `</g>`;
}
// plaid that follows the cloth: a mesh between two edges (L, R: same number of points); nu checks across, one check = 0.18 hh along. Two paths a part.
function meshAt(L, R, bulge) { const n = L.length - 1; return (u, v) => { const q = clamp(v, 0, 1) * n, i = Math.min(n - 1, Math.floor(q)), a = L2(L[i], L[i + 1], q - i), b = L2(R[i], R[i + 1], q - i), m0 = L2(L[i], R[i], 0.5), m1 = L2(L[i + 1], R[i + 1], 0.5), l = dist(m0, m1) || 1, c = bulge * 4 * u * (1 - u); return [lerp(a[0], b[0], u) + (m1[0] - m0[0]) / l * c, lerp(a[1], b[1], u) + (m1[1] - m0[1]) / l * c]; }; }
function plaid(R, L, Ri, { nu = 3, per = 0.18, bulge = 0.05, from = 0 } = {}) {
  const G = meshAt(L, Ri, bulge * R.k), nv = L.length - 1; let len = 0; for (let i = 0; i < nv; i++) len += dist(L2(L[i], Ri[i], 0.5), L2(L[i + 1], Ri[i + 1], 0.5));
  let a = "", c = ""; const P = per * R.k, N = Math.min(16, nv);
  for (let i = 0; i < nu; i++) { const u0 = (i + 0.22) / nu, u1 = (i + 0.74) / nu, A = [], B = []; for (let j = 0; j <= N; j++) { A.push(G(u0, j / N)); B.push(G(u1, j / N)); } a += path([...A.map((p, j) => j && j < N ? p : [...p, 1]), ...B.reverse().map((p, j) => j && j < N ? p : [...p, 1])]); }
  for (let j = 0; (j + 0.1) * P < len; j++) { const v0 = (j + 0.12 + from) * P / len, v1 = (j + 0.62 + from) * P / len; if (v0 > 1) break; const A = [], B = []; for (const u of [-0.06, 0.25, 0.5, 0.75, 1.06]) { A.push(G(u, v0)); B.push(G(u, v1)); } A[0][2] = A[4][2] = B[0][2] = B[4][2] = 1; c += path([...A, ...B.reverse()]); }
  return `<path d="${a}" fill="${M.plBar}" opacity=".5"/><path d="${c}" fill="${M.plBar}" opacity=".55"/>`;
}
// a torn edge from a to b: teeth hang along dir
function tear(a, b, depth, n, seed, dir) { const out = []; for (let i = 0; i <= n * 2; i++) { const p = L2(a, b, i / (n * 2)), d = i % 2 ? depth * (0.55 + 0.75 * hash(seed + i * 3.7)) : depth * 0.32 * hash(seed + i * 5.1); out.push([p[0] + dir[0] * d + (i % 2 ? 0.1 * depth * (hash(seed + i) - 0.5) : 0), p[1] + dir[1] * d, 1]); } return out; }
// a rip in the cloth: a jagged sliver with skin (or dark) inside
function rip(R, a, b, wd, seed, col) {
  const n = 4, d = ang(a, b), nx = -Math.sin(d), ny = Math.cos(d), A = [], B = [];
  for (let i = 0; i <= n; i++) { const u = i / n, p = L2(a, b, u), h = wd * R.k * Math.sin(Math.PI * (0.08 + 0.84 * u)) * (0.6 + 0.6 * hash(seed + i)); A.push([p[0] + nx * h, p[1] + ny * h, 1]); B.push([p[0] - nx * h * 0.7, p[1] - ny * h * 0.7, 1]); }
  const Q = [...A, ...B.reverse()], sk = M.dskin(R.g);
  return `<path d="${poly(Q)}" fill="${col ?? sk[0]}" stroke="${E.ink}" stroke-width="${f1(R.w * 0.8)}" stroke-linejoin="round"/>` + (col ? "" : `<path d="${poly([A[1], A[2], A[3], L2(A[3], B[1], 0.45), L2(A[2], B[2], 0.45), L2(A[1], B[3], 0.45)])}" fill="${sk[1]}"/>`);
}
function patchOn(R, G0, v, dv, seed = 5, us = 0) {   // the blue patch with dark stitches: it lives on the mesh, so it bends with the elbow
  const G = (u, w) => G0(clamp(u + us, 0.06, 0.94), w), q = (u, w) => G(u, v + w * dv), P = [q(0.27, -1), q(0.8, -0.92), q(0.86, 0.94), q(0.3, 1)].map((p) => [...p, 1]), c = [0, 1].map((i) => P.reduce((a, p) => a + p[i] / 4, 0)); let st = "";
  P.forEach((p, i) => { const b = P[(i + 1) % 4]; for (const u of [0.2, 0.5, 0.8]) { const m = L2(p, b, u + 0.06 * (hash(seed + i * 7 + u * 9) - 0.5)), a = ang(c, L2(p, b, 0.5)) + 0.35 * (hash(seed + i + u * 5) - 0.5), l = 0.045 * R.k; st += `M${f1(m[0] - Math.cos(a) * l)} ${f1(m[1] - Math.sin(a) * l)}L${f1(m[0] + Math.cos(a) * l)} ${f1(m[1] + Math.sin(a) * l)}`; } });
  const e = [q(0.27, -1), q(0.42, -1), q(0.46, 0.55), q(0.86, 0.6), q(0.86, 0.94), q(0.3, 1)];
  return `<path d="${path(P)}" fill="${M.patch}"/><path d="${poly(e)}" fill="${M.patchD}" opacity=".8"/><path d="${path(P)}" fill="none" stroke="${E.ink}" stroke-width="${f1(R.w * 0.75)}" stroke-linejoin="round"/><path d="${st}" stroke="${E.ink}" stroke-width="${f1(R.w * 0.62)}" stroke-linecap="round"/>`;
}
// lying snow along a top edge: lumps above, drips below
export function snowCap(R, pts, h, seed = 1, a = 1) {
  if (a <= 0.02) return "";
  const H = h * R.k * a, S0 = sample(pts, 5), n0 = clamp(Math.round(S0.reduce((q, p, i) => i ? q + dist(S0[i - 1], p) : 0, 0) / (h * R.k * 0.62)), 5, 17), C = even(S0, n0), up = [], lo = [];
  C.forEach((p, i) => { const s = i / (n0 - 1), e = Math.sin(Math.PI * clamp(0.04 + s * 0.92)) ** 0.5, d = ang(C[Math.max(0, i - 1)], C[Math.min(n0 - 1, i + 1)]), nx = Math.sin(d), ny = -Math.cos(d), u = H * e * (i % 2 ? 0.95 : 0.6) * (0.75 + 0.5 * hash(seed + i)), v = H * e * (i % 2 ? 0.25 : 0.7) * (0.5 + 0.8 * hash(seed + i * 3)); up.push([p[0] + nx * u, p[1] + ny * u]); lo.push([p[0] - nx * v, p[1] - ny * v]); });
  let fl = ""; for (let i = 0; i < 7; i++) { const p = C[Math.floor(hash(seed + i * 9) * n0)], r = H * (0.06 + 0.1 * hash(seed + i * 4)); fl += `<circle cx="${f1(p[0] + H * (hash(seed + i) - 0.5))}" cy="${f1(p[1] + H * (0.9 + 0.9 * hash(seed + i * 2)))}" r="${f1(r)}" fill="${M.snowL}"/>`; }
  const O = [...up, ...lo.slice().reverse()], id = WL.uid("n");
  return `<clipPath id="${id}c"><path id="${id}" d="${path(O)}"/></clipPath><use href="#${id}" fill="${M.snow}" stroke="${E.ink}" stroke-width="${f1(R.w * 0.8)}"/><g clip-path="url(#${id}c)"><use href="#${id}" x="${f1(H * 0.08 * R.lt)}" y="${f1(-H * 0.34)}" fill="${M.snowL}"/></g>` + fl;
}
function strap(R, pts, wd = 0.062, clip = true) {   // a brace: band with a dark edge and a metal-less button tab at its end
  const C = sample(pts, 4), P = tube(C, () => wd * R.k, { tip: false, root: false }), n = C.length, a = ang(C[n - 2], C[n - 1]), e = C[n - 1], h = wd * R.k * 1.35, c = Math.cos(a), s = Math.sin(a), at = (x, y) => [e[0] + c * x - s * y, e[1] + s * x + c * y, 1];
  return form(R, P, M.brace, M.braceD, "", { sh: 0.022, rim: 0 }) + (clip ? form(R, [at(-h * 0.5, -h), at(h * 0.75, -h), at(h * 0.75, h), at(-h * 0.5, h)], M.brace, M.braceD, "", { sh: 0.02, rim: 0 }) : "");
}
const button = (R, p) => { const q = R.T(p), r = 0.032 * R.k; return `<circle cx="${f1(q[0])}" cy="${f1(q[1])}" r="${f1(r)}" fill="${M.plBar}" stroke="${E.ink}" stroke-width="${f1(R.w * 0.6)}"/>`; };
const dark = (R, pts, op = 0.4, col = M.plBar) => `<path d="${path(R.P(pts))}" fill="${col}" opacity="${op}"/>`;
const fold = (R, pts, w = 0.9, o = {}) => tline(R.P(pts), R.w * w, o);

// ---------- SIMPLE HANDS: one mitten with 3 short lobes, a thumb, 2 notches. All poses share the same numbers, so any two blend.
// hand frame: wrist 0,0, fingers toward +x, thumb on -y; hh units. c = centre line, w = half widths, lb = lobe lengths, nl = notch length, th / tw = thumb, ix = a separate index lobe (two-tip poses), grip
const HANDS = {
  flat: { c: [[0, 0], [0.22, 0.01], [0.42, 0.04], [0.56, 0.07]], w: [0.085, 0.14, 0.155, 0.135], lb: [0.1, 0.15, 0.1], nl: 0.2, th: [[0.1, -0.06], [0.27, -0.17], [0.46, -0.2]], tw: [0.075, 0.066, 0.052], ix: [[0.3, 0], [0.36, 0.02], [0.42, 0.03]], grip: [0.45, 0.04] },
  open: { c: [[0, 0], [0.2, 0], [0.4, 0], [0.55, 0.01]], w: [0.085, 0.145, 0.165, 0.16], lb: [0.1, 0.16, 0.1], nl: 0.19, th: [[0.09, -0.07], [0.21, -0.23], [0.3, -0.37]], tw: [0.08, 0.066, 0.052], ix: [[0.3, 0], [0.36, 0], [0.42, 0]], grip: [0.36, 0] },
  rest: { c: [[0, 0], [0.19, -0.01], [0.37, 0.05], [0.48, 0.16]], w: [0.085, 0.14, 0.15, 0.125], lb: [0.07, 0.11, 0.08], nl: 0.15, th: [[0.12, -0.02], [0.27, 0.12], [0.31, 0.25]], tw: [0.07, 0.06, 0.05], ix: [[0.24, 0], [0.32, 0.02], [0.38, 0.06]], grip: [0.4, 0.1] },
  hold: { c: [[0, 0], [0.15, -0.02], [0.28, 0.01], [0.34, 0.09]], w: [0.085, 0.135, 0.15, 0.125], lb: [0.03, 0.045, 0.03], nl: 0.09, th: [[0.1, -0.07], [0.25, -0.14], [0.4, -0.08]], tw: [0.072, 0.064, 0.05], ix: [[0.2, -0.02], [0.33, -0.02], [0.42, 0.03]], grip: [0.42, 0] },
  pinchPot: { c: [[0, 0], [0.15, 0], [0.27, 0.03], [0.32, 0.09]], w: [0.085, 0.13, 0.135, 0.1], lb: [0.03, 0.04, 0.03], nl: 0.07, th: [[0.09, -0.06], [0.27, -0.17], [0.5, -0.1]], tw: [0.072, 0.062, 0.048], ix: [[0.24, 0.02], [0.44, 0.09], [0.6, 0.02]], grip: [0.58, -0.05] },
  pat: { c: [[0, 0], [0.2, -0.03], [0.39, 0], [0.52, 0.09]], w: [0.085, 0.14, 0.155, 0.13], lb: [0.08, 0.12, 0.08], nl: 0.17, th: [[0.1, -0.05], [0.25, -0.17], [0.4, -0.21]], tw: [0.075, 0.064, 0.052], ix: [[0.3, 0], [0.35, 0.02], [0.4, 0.04]], grip: [0.42, 0.06] },
  doorEdge: { c: [[0, 0], [0.14, 0], [0.28, 0], [0.38, 0.01]], w: [0.085, 0.15, 0.165, 0.155], lb: [0.08, 0.12, 0.08], nl: 0.17, th: [[0.06, -0.08], [0.12, -0.21], [0.22, -0.28]], tw: [0.075, 0.062, 0.05], ix: [[0.22, 0], [0.27, 0], [0.32, 0]], grip: [0.3, 0] },
};
HANDS.ring = HANDS.hold;
const lp = (a, b, u) => Array.isArray(a) ? a.map((v, i) => lp(v, b[i], u)) : lerp(a, b, u);
const poseOf = (n, to, u) => { const A = HANDS[n]; if (!A) throw new Error(`dadHand: no pose "${n}" (have ${Object.keys(HANDS).join(", ")})`); if (!to || !u) return A; const o = {}; for (const q in A) o[q] = lp(A[q], HANDS[to][q], ease(u)); return o; };
const handK = (g) => lerp(0.86, 1.04, clamp(g));
function handGeo(R, name, o) {
  const P = poseOf(name, o.to, o.u ?? 0), S = R.k * handK(R.g) * (o.scale ?? 1), sd = o.side ?? 1, a = (o.ang ?? 0) * D, c = Math.cos(a), s = Math.sin(a);
  const V = ([x, y]) => [(x * c - y * sd * s) * S, (x * s + y * sd * c) * S], g = V(P.grip), X = o.grip ? o.grip[0] - g[0] : o.x, Y = o.grip ? o.grip[1] - g[1] : o.y, T = (p) => { const q = V(p); return [X + q[0], Y + q[1]]; };
  const C = sample(P.c, 4), N = C.length, [L, Rr] = edges(C, wid(P.w)), e = C[N - 1], d = ang(C[N - 3], e), h = P.w[3], q = (y, x) => [e[0] + Math.cos(d) * x - Math.sin(d) * y, e[1] + Math.sin(d) * x + Math.cos(d) * y];
  const [l0, l1, l2] = P.lb, v0 = Math.min(l0, l1) * 0.74, v1 = Math.min(l1, l2) * 0.74, tip = [q(-h * 1.0, l0 * 0.45), q(-h * 0.85, l0 * 0.9), q(-h * 0.56, l0 * 0.98), q(-h * 0.36, v0), q(-h * 0.17, l1 * 0.97), q(h * 0.14, l1 * 0.97), q(h * 0.33, v1), q(h * 0.54, l2 * 0.98), q(h * 0.84, l2 * 0.86), q(h * 1.0, l2 * 0.4)];
  const mitt = [...L.slice(0, N - 1), ...tip, ...Rr.slice(0, N - 1).reverse()].map(T), th = tube(sample(P.th, 3), wid(P.tw)).map(T), ix = tube(sample(P.ix, 3), wid([0.06, 0.056, 0.047])).map(T);
  const notch = [[-0.36, v0], [0.33, v1]].map(([y, x], i) => { const nl = P.nl * (i ? 0.85 : 1); return [q(y * h, x + 0.01), q(y * h * 1.03, x - nl * 0.5), q(y * h * 1.02, x - nl)].map(T); });
  const kn = Array.from({ length: 8 }, (_, i) => T([0.02 + 0.105 * Math.cos(i * Math.PI / 4), 0.1 * Math.sin(i * Math.PI / 4)]));   // a soft wrist, so a bent hand has no kink
  return { shapes: [mitt, th, ix, kn], notch, S, at: { wrist: [X, Y], tip: T(q(0, l1)), thumb: T(P.th[2]), index: T(P.ix[2]), grip: T(P.grip) } };
}
const handLines = (R, H) => H.notch.map((p) => tline(p, R.w * 0.85, { a: 0.05, b: 0.6 })).join("");
export function dadHand(name, o) {
  const R = rig(1, [0, 0], { x: 0, y: 0, ...o }), H = handGeo(R, name, o); if (o.owner) logHand({ owner: o.owner, wrist: H.at.wrist, tip: H.at.tip, grip: H.at.grip, pose: name, headH: o.k, big: true, holds: o.holds, arm: o.arm, touch: o.touch });
  const F = o.forearm ? [tube(even([o.forearm, H.at.wrist], 5), wid([0.11 * R.k, 0.085 * R.k]))] : [];
  return { svg: skin(R, [...H.shapes, ...F]) + handLines(R, H), at: H.at };
}

// ---------- THE RING (F2): back of the hand, four round fingers across the FRONT of what he holds, the thumb goes round BEHIND it and its tip comes to the front on the far side, where it meets the index finger
// ring frame: he holds (0, 0), the palm is at -x, the front is +y (side 1 = screen-down when ang is near 0); the thumb and the index lie in the ring plane, the other fingers stack toward +y
export function fingerRing(o) {
  const R = rig(1, [0, 0], { ...o, x: 0, y: 0 }), k = o.k, S = handK(R.g) * (o.scale ?? 1) * k, r = o.r, u = ease(o.u ?? 1), q = 1 - u, a = (o.ang ?? 0) * D, sd = o.side ?? 1, fl = o.flat ?? 0.4, ca = Math.cos(a), sa = Math.sin(a), sk = M.dskin(R.g);
  const rx = r + 0.07 * S, ry = Math.max(rx * fl, 0.09 * S), T = ([x, y]) => [o.x + x * ca - y * sd * sa, o.y + x * sa + y * sd * ca];
  // thumb: from the hand (180 deg) up over the back, round the far side (0) and TE deg on to the front. fingers: from the knuckles over the front; they stop one thumb short of it
  const hT = 0.074 * S, hF = 0.068 * S, pit = 0.121 * S, tE = o.nub ? 50 : 30, TE = lerp(-62, tE, u) * D, y0 = -0.05 * S, tipX = Math.cos(tE * D) * (rx + 0.03 * S) - hT - hF * 0.95 - 0.015 * S;
  const thC = Array.from({ length: 12 }, (_, i) => { const v = i / 11, th = lerp(Math.PI * 0.94, -TE, v), w = 1 + 0.35 * q * v; const up = Math.sin(th) > 0 ? ry + (o.nub ? 0.05 : 0.17) * S : ry + 0.04 * S; return [Math.cos(th) * (rx + 0.03 * S) * w, -Math.sin(th) * up * w - q * v * 0.14 * S]; });
  const thumb = tube([[-(rx + 0.2 * S), 0.1 * S], ...thC].map(T), wid([0.105 * S, 0.1 * S, 0.086 * S, 0.08 * S, hT * 0.95]));
  const LEN = [1, 1.1, 0.96, 0.7], root = -(rx + 0.05 * S), fin = LEN.map((l, i) => { const xe = lerp(root, tipX, l) + q * 0.1 * S, n = 7; return Array.from({ length: n }, (_, j) => { const v = j / (n - 1), x = lerp(root, xe, v); return [x, y0 + i * pit * (1 - 0.1 * v) + ry * Math.sqrt(Math.max(0.05, 1 - (x / (rx * 1.12)) ** 2)) * (1 + 0.1 * i * 0) * lerp(0.4, 1, ease(v * 2.2)) + q * v * 0.16 * S]; }); });
  const hF_ = (i) => wid([hF * 1.05, hF * 1.06, hF * (i === 3 ? 0.86 : 0.98)]), Fs = fin.map((c, i) => tube(c.map(T), hF_(i)));
  // the back of the hand: wrist -> knuckles; `wristAng` = where the wrist lies from the palm
  const ym = y0 + 1.5 * pit + ry * 0.42, pc = T([-(rx + 0.13 * S), ym * 0.8]), wa = o.wristAng === undefined ? a + Math.PI : o.wristAng * D, wl = (o.nub ? 0.34 : 0.42) * S, W = [pc[0] + Math.cos(wa) * wl, pc[1] + Math.sin(wa) * wl], kn = T([-(rx - 0.03 * S), ym]);
  const palm = tube(sample([W, L2(pc, W, 0.45), pc, kn], 4), wid([0.09 * S, 0.165 * S, 0.232 * S, 0.215 * S]));
  const fore = o.forearm ? [tube(even([o.forearm, W], 6), wid([0.115 * k, 0.09 * k]))] : [];
  // ink between the fingers (from the web to the tip) and a soft shade under each
  let ln = "", sh = ""; for (let i = 0; i < 3; i++) { const A = fin[i], B = fin[i + 1], m = Math.min(A[6][0], B[6][0]) + hF * 0.55, L = [...A.map((p, j) => [p[0], L2(p, B[j], 0.5)[1]]).filter((p) => p[0] < m)], e = L[L.length - 1], g = [[e[0] + (m - e[0]) * 0.9, e[1] + (A[6][1] + B[6][1] - A[5][1] - B[5][1]) * 0.2], ...L.reverse()]; g[g.length - 1] = [root - 0.14 * S, y0 + (i + 0.5) * pit + ry * 0.3]; ln += tline(g.map(T), R.w * 1.05, { a: 0.03, b: 0.5 }); sh += tline(g.map(([x, y]) => T([x, y - 0.022 * S])), 0.05 * S, { col: sk[1], a: 0.1, b: 0.5, op: 0.8 }); }
  // edge = half the width of what he holds (px): past that edge the thumb is drawn again over everything (it comes out from behind it), its tip lies on the front. null = the thumb stays in `under`
  const under = skin(R, [thumb], "", { sh: 0.02 }), id = WL.uid("h"), ed = o.edge, cut = ed ? [[ed - 0.03 * S, -ry - 0.32 * S], [ed, -ry - 0.1 * S], [ed + 0.01 * S, -ry * 0.5], [ed - 0.04 * S, 0]] : [];
  // nub (a wide body, 22B and 23): what shows is the thumb where it bends round her side on to the front, round at both ends
  const gN = ss(-16 * D, 14 * D, TE), nb = o.nub && gN > 0.02 ? tube(sample(Array.from({ length: 5 }, (_, i) => { const th = lerp(-16 * D, TE, i / 4); return T([Math.cos(th) * (rx + 0.03 * S), Math.sin(th) * (ry + 0.04 * S)]); }), 3), wid([hT * 1.1 * gN, hT * 1.16 * gN, hT * 1.02 * gN])) : null;
  const tipS = o.nub ? (nb ? skin(R, [nb], "", { sh: 0.02 }) : "") : ed === null || ed === undefined ? "" : `<clipPath id="${id}"><path d="${poly([[3 * rx + S, -2 * S], [3 * rx + S, S], [ed * 0.2, S], [ed * 0.2, 0], ...sample(cut, 4).reverse(), [ed - 0.05 * S, -2 * S]].map(T))}"/></clipPath><clipPath id="${id}t"><path d="${path(thumb)}"/></clipPath><g clip-path="url(#${id})">${skin(R, [thumb], "", { sh: 0.02 })}</g><g clip-path="url(#${id}t)"><path d="${path(cut.map(T), false)}" fill="none" stroke="${E.ink}" stroke-width="${f1(R.w * 1.5)}"/></g>`;
  const overS = tipS + skin(R, [...Fs, palm, ...fore], sh) + ln;
  const at = { wrist: W, palm: pc, tip: T(fin[0][6]), thumb: T(thC[11]), grip: [o.x, o.y] };
  if (o.owner) logHand({ owner: o.owner, wrist: W, tip: at.tip, grip: at.grip, pose: "hold", headH: k, big: true, holds: o.holds, arm: o.arm });
  return { under, over: overS, svg: under + overS, at };
}

// ---------- THE CUP (key-I6): the upright hand of the giant. Forearm from below, two folded fingers, the long finger goes round behind her waist, the thumb lies in front of it.
// typed in key-I6 px round her waist (0, 0); 249 key px = 1 hh. under = palm, folded fingers, long finger, forearm; over = the thumb. x, y = her waist, r = half her width there (px), u 0 open .. 1 closed, tilt deg
export function cupHold(o) {
  const R = rig(1, [0, 0], { ...o, x: 0, y: 0 }), S = o.k / 249 * (o.scale ?? 1), u = ease(o.u ?? 1), sd = o.side ?? 1, a = (o.tilt ?? 0) * D, ca = Math.cos(a), sa = Math.sin(a), rU = o.r / S, op = 1 - u;
  const T = ([x, y, c]) => [o.x + (x * ca - y * sa) * S * sd, o.y + (x * sa + y * ca) * S, ...(c ? [1] : [])], P = (L) => L.map(T);
  const palm = [[-56, 222], [-94, 178], [-114, 130], [-116, 98], [-82, 76], [-46, 70], [-20, 80], [-10, 95], [12, 97], [20, 112], [22, 140], [10, 176], [-4, 192], [8, 214], [18, 236], [-20, 258], [-44, 240]];
  const idx = tube(sample(P([[-88, 150], [-103, 92], [-92, 36], [-54 - rU * 0.3, -2 - op * 10], [-rU * 0.4 - op * 26, -8 - op * 18], [rU * 0.9 - op * 44, -4 - op * 12]]), 4), wid([24 * S, 23 * S, 20 * S, 18 * S, 16 * S, 13 * S]));
  const W = T([0, 250]), fore = o.forearm ? [tube(even([o.forearm, W, T([-30, 200])], 7), wid([0.125 * o.k, 0.1 * o.k, 0.115 * o.k]))] : [];
  const ln = (L, w = 1) => tline(P(L), R.w * w, { a: 0.1, b: 0.35 }), sk = M.dskin(R.g);
  const shade = `<path d="${path(P([[-70, 150], [-30, 118], [6, 120], [30, 150], [10, 180], [20, 240], [-10, 240], [-22, 190], [-60, 190]]))}" fill="${sk[1]}" opacity=".7"/>`;
  const under = skin(R, [palm.map(T), idx, ...fore], shade, { rimN: 3 }) + ln([[-106, 124], [-102, 96], [-76, 76], [-44, 71], [-20, 82], [-13, 96]], 1.05) + ln([[-72, 148], [-62, 116], [-36, 97], [-4, 94], [15, 102], [17, 116], [6, 128], [-14, 134]], 1.05);
  const tx = rU + op * 26, th = tube(sample(P([[-16, 160], [14, 132], [Math.max(34, tx + 20), 84], [Math.max(34, tx + 20), 42], [tx + 6, 12 + op * 4], [-rU * 0.25 + op * 40, 4 - op * 6]]), 4), wid([20 * S, 21 * S, 18 * S, 16 * S, 14.5 * S, 12.5 * S]), { root: false }), n = th.length;
  const over = form(R, th, sk[0], sk[1], "", { open: [2, n - 2], sh: 0.03 });
  const at = { wrist: W, palm: T([-50, 140]), tip: T([rU, -4]), thumb: T([0, 4]), grip: [o.x, o.y], palmEdge: P(palm).map(([x, y]) => [x, y]) };   // palmEdge: clip .under with it and draw it again AFTER her = she sits IN the hand
  if (o.owner) logHand({ owner: o.owner, wrist: W, tip: at.tip, grip: at.grip, pose: "hold", headH: o.k, big: true, holds: o.holds, arm: o.arm });
  return { under, over, svg: under + over, at };
}

// ---------- the arm: sleeve (plaid mesh) over a bare forearm that is one outline with the hand
// o: S, W (screen px) | hand: { pose, grip, ang, side ... }, l [upper, fore] hh, bend, E (fixed elbow), bare hh (0 = cuff at the wrist), torn 0..1, sw half widths [shoulder, upper, elbow, end], patch
function arm(R, o) {
  const k = R.k, h = o.hand ?? { pose: "rest" }, S = o.S; let H = null, ring = null, W = o.W;
  const l1 = o.l[0] * k, l2 = o.l[1] * k;
  const solve = (w) => { if (o.E) return o.E; const d0 = dist(S, w), d = clamp(d0, Math.abs(l1 - l2) + 0.05 * k, 1e9), f = d > (l1 + l2) * 0.985 ? d / ((l1 + l2) * 0.985) : 1, a1 = l1 * f, a2 = l2 * f, ca = clamp((a1 * a1 + d * d - a2 * a2) / (2 * a1 * d), -1, 1), a = ang(S, w) + (o.bend ?? 1) * R.f * Math.acos(ca); return [S[0] + Math.cos(a) * a1, S[1] + Math.sin(a) * a1]; };
  const side = (h.side ?? 1) * R.f;
  if (h.ring) { const q = { k, g: R.g, light: R.lt, rim: R.rim, cold: R.cold, edge: h.edge, nub: h.nub, side, ang: h.ang ?? 0, wristAng: h.wristAng, u: h.u ?? 1, r: h.r ?? 0.2 * k, flat: h.flat, x: h.grip[0], y: h.grip[1], scale: h.scale, tilt: h.tilt }, fingerR = h.cup ? cupHold : fingerRing; const id0 = fingerR({ ...q }); W = id0.at.wrist; const El = solve(W); ring = fingerR({ ...q, forearm: L2(W, El, o.split ? clamp(((o.bare ?? 0) + 0.08) * k / dist(El, W), 0.1, 0.9) : 0.9) }); H = { shapes: [], at: ring.at }; }
  else {
    const hang = (e, w) => h.ang ?? ang(e, w) / D + (h.rel ?? 0) * R.f;
    if (h.grip) { let a = h.ang ?? 0; for (let i = 0; i < 3; i++) { const q = handGeo(R, h.pose, { ...h, side, ang: a, grip: h.grip }); W = q.at.wrist; a = hang(solve(W), W); if (h.ang !== undefined) break; } H = handGeo(R, h.pose, { ...h, side, ang: a, grip: h.grip }); W = H.at.wrist; }
    else H = handGeo(R, h.pose, { ...h, grip: undefined, side, ang: hang(solve(W), W), x: W[0], y: W[1] });
  }
  const El = solve(W), du = dist(S, El), df = dist(El, W), rr = Math.min(0.42 * k, du * 0.6, df * 0.6), A0 = L2(El, S, rr / du), B0 = L2(El, W, rr / df);
  const C0 = [...even([S, A0], 7), ...[0.2, 0.4, 0.6, 0.8].map((t) => L2(L2(A0, El, t), L2(El, B0, t), t)), ...even([B0, W], 7)], N = 26, C = even(C0, N), acc = [0]; for (let i = 1; i < C0.length; i++) acc.push(acc[i - 1] + dist(C0[i - 1], C0[i]));
  const len = acc[acc.length - 1], vE = (acc[8] + acc[9]) / 2 / len, bare = clamp((o.bare ?? 0) * k / len, 0.0, 0.9), end = 1 - bare, turn = Math.sin(ang(S, El) - ang(El, W));
  const fw = o.fw ?? [0.125, 0.115, 0.095, 0.083], sw = o.sw ?? [0.24, 0.225, 0.21, 0.19];
  // bare forearm + hand
  const iS = Math.max(0, Math.floor(Math.min(end - (o.split ? 0.02 : 0.12), 0.96) * (N - 1))), Fc = C.slice(Math.min(iS, N - 4)), fore = tube(Fc, (s) => wid(fw)(lerp(iS / (N - 1), 1, s)) * k, { root: !o.split });
  const sk = M.dskin(R.g), n = Fc.length, bone = bare > 0.12 ? `<path d="${path(tube(Fc.slice(1, n - 1).map((p, i) => { const a = ang(Fc[i], Fc[i + 2]); return [p[0] - Math.sin(a) * 0.035 * k * -R.lt, p[1] + Math.cos(a) * 0.035 * k * -R.lt * Math.sign(Math.cos(a) || 1)]; }), (s) => 0.017 * k * Math.sin(Math.PI * clamp(s * 0.9 + 0.05)), { tip: false, root: false }))}" fill="${sk[2]}" opacity=".45"/>` : "";
  const cs = Fc.length > 5 ? (() => { const i0 = clamp(Math.round((end - iS / (N - 1)) / (1 - iS / (N - 1)) * (n - 1)), 1, n - 2), a = ang(Fc[i0 - 1], Fc[i0 + 1]), p = Fc[i0], q = 0.1 * k; return bare > 0.05 ? `<path d="${path(tube([p, [p[0] + Math.cos(a) * q, p[1] + Math.sin(a) * q]], () => 0.2 * k, { tip: false, root: false }))}" fill="${sk[1]}"/>` : ""; })() : "";
  let hand = ring ? "" : skin(R, [...H.shapes, fore], bone + cs, { rimN: 4 }) + handLines(R, H); const under = ring ? ring.under : ""; if (ring) hand = ring.over;
  // sleeve
  const wS = wid(sw), Cs = even(C.slice(0, Math.max(3, Math.round(end * (N - 1)) + 1)), 22), last = Cs[21], eEx = L2(C[Math.floor(end * (N - 1))], C[Math.min(N - 1, Math.floor(end * (N - 1)) + 1)], end * (N - 1) - Math.floor(end * (N - 1))); Cs[21] = eEx;
  const [Lr, Rr] = edges(Cs, (s) => { const v = s * end; return wS(v < vE ? v / vE * 0.6 : 0.6 + 0.4 * (v - vE) / Math.max(0.01, end - vE)) * k; });
  // the inner side of the bend is pulled in a little so the cloth never crosses itself
  const inn = turn > 0 ? Lr : Rr; Cs.forEach((p, i) => { const q = Math.exp(-(((i / 21 * end) - vE) ** 2) / (o.pull ? 0.012 : 0.006)) * (o.pull ?? 0.22) * Math.abs(turn); inn[i] = L2(inn[i], p, q); });
  const da = ang(Cs[19], Cs[21]), dir = [Math.cos(da), Math.sin(da)], torn = o.torn ?? 0, bl = (torn ? 0 : 0.045) * k;
  const endE = torn > 0.05 ? tear(Lr[21], Rr[21], torn * k, o.teeth ?? 4, (o.seed ?? 3) * 11, dir) : [[...Lr[21], 1], [eEx[0] + dir[0] * bl, eEx[1] + dir[1] * bl], [...Rr[21], 1]];
  const ra = ang(Cs[1], Cs[0]), capR = [-0.75, 0, 0.75].map((v) => [S[0] + Math.cos(ra + v) * wS(0) * k * 0.92, S[1] + Math.sin(ra + v) * wS(0) * k * 0.92]);
  const Lx = [...Lr], Rx = [...Rr], G = meshAt(Lr, Rr, 0.05 * k), pts = [...Lr.slice(0, 21), ...endE, ...Rr.slice(0, 21).reverse(), ...capR];
  const LL = [...Lx.slice(0, 21), ...even([Lx[21], [Lx[21][0] + dir[0] * torn * 1.3 * k, Lx[21][1] + dir[1] * torn * 1.3 * k]], 4)], RR = [...Rx.slice(0, 21), ...even([Rx[21], [Rx[21][0] + dir[0] * torn * 1.3 * k, Rx[21][1] + dir[1] * torn * 1.3 * k]], 4)], rt = [Math.cos(ra) * wS(0) * k * 0.9, Math.sin(ra) * wS(0) * k * 0.9]; LL.unshift([LL[0][0] + rt[0], LL[0][1] + rt[1]]); RR.unshift([RR[0][0] + rt[0], RR[0][1] + rt[1]]);
  const sgn = turn > 0 ? 0 : 1, ve = clamp(vE / end), uu = (v) => sgn ? 1 - v : v;
  let ins = plaid(R, LL, RR, { nu: o.nu ?? 3, bulge: 0.05 });
  // the shadow side: a hand-cut sliver along the edge away from the lamp, and the folds of the elbow
  const shU = (Lr[10][0] - Rr[10][0]) * R.lt > 0 ? 1 : 0, su = (v) => shU ? 1 - v : v;
  ins += `<path d="${path([[...G(su(0), 0), 1], G(su(0.16), 0.1), G(su(0.3), 0.32), G(su(0.17), 0.5), G(su(0.33), 0.7), G(su(0.2), 0.88), [...G(su(0.26), 1.0), 1], [...G(su(-0.05), 1), 1], G(su(-0.05), 0.5)])}" fill="${M.plBar}" opacity=".42"/>`;
  if (Math.abs(turn) > 0.25 && ve < 0.97) for (const [a, b, c] of [[-0.03, -0.1, 0.55], [0.03, 0.05, 0.46], [0.09, 0.19, 0.36]]) ins += tline([G(uu(0.0), ve + a), G(uu(c * 0.5), ve + (a + b) / 2 + 0.01), G(uu(c), ve + b)], R.w * 0.85, { a: 0.02, b: 0.8 });
  if (o.patch) ins += patchOn(R, G, clamp(ve + (o.patchV ?? 0), 0.1, 0.85), 0.155 * k / (len * end), 5, clamp(turn * 0.22, -0.2, 0.2));
  for (const [u0, v0, u1, v1, wd] of o.rips ?? []) ins += rip(R, G(u0, v0), G(u1, v1), wd, v0 * 90 + 3);
  let sl = form(R, pts, M.pl, mix(M.pl, M.plD, 0.75), ins, { sh: 0.035, open: o.root === "closed" ? null : [1, pts.length - (o.root === "outer" ? 1 : 4)] });
  if (!torn && o.cuff !== 0) { const cw = 0.15 * k / (len * end), P1 = [[...G(-0.05, 1 - cw), 1], G(0.5, 1 - cw), [...G(1.05, 1 - cw), 1], [...G(1.05, 1.0), 1], G(0.5, 1.0), [...G(-0.05, 1.0), 1]]; sl += form(R, P1, M.pl, M.plD, plaid(R, [G(-0.05, 1 - cw), G(-0.05, 1 - cw / 2), G(-0.05, 1)], [G(1.05, 1 - cw), G(1.05, 1 - cw / 2), G(1.05, 1)], { nu: 3, from: 0.4 }), { sh: 0.03, rim: 0 }); }
  if (o.owner) {
    logArm({ owner: o.owner, shoulder: S, elbow: El, wrist: W, k: 1, headH: k, headW: 0.8 * k, handLen: 0.7 * k, sleeveW: sw[0] * 2 * k, cuff: W, glove: W, side: true, creature: R.g > 0.05, holding: !!(h.ring || h.pose === "hold"), edge: o.edge, fore: o.fore ?? 1, under: o.under });
    logHand({ owner: o.owner, wrist: W, tip: H.at.tip, grip: H.at.grip, pose: h.ring ? "hold" : h.pose, headH: k, big: true, holds: h.holds, touch: h.touch });
  }
  // split: the sleeve stays behind the body, only its last bit is drawn again over the forearm (a hand that reaches in front of everything)
  let split = ""; if (o.split) { const c = WL.uid("k"), p = [eEx[0] - dir[0] * o.split * k, eEx[1] - dir[1] * o.split * k], q = (h.cup ? 0.29 : 0.42) * k; split = `<clipPath id="${c}"><path d="${poly([[p[0] - dir[1] * q, p[1] + dir[0] * q], [p[0] - dir[1] * q + dir[0] * 2 * q, p[1] + dir[0] * q + dir[1] * 2 * q], [p[0] + dir[1] * q + dir[0] * 2 * q, p[1] - dir[0] * q + dir[1] * 2 * q], [p[0] + dir[1] * q, p[1] - dir[0] * q]])}"/></clipPath><g clip-path="url(#${c})">${sl.replace(/(id="|href="#|url\(#)(we[a-z]?\d+)/g, "$1$2v")}</g>`; }
  return { split, sleeve: sl, hand, under, svg: hand + sl, at: { ...H.at, elbow: El, shoulder: S, wrist: W, cuff: eEx } };
}
// ================= THE BODIES =================
// anatomical left carries the patch; a mirrored drawing swaps the sides
const own = (R, isL) => ((R.f < 0) !== isL ? "dad.L" : "dad.R"), isLeft = (R, isL) => (R.f < 0) !== isL;
// one arm from st.near / st.far over the pose's own rest arm d = { S, W | hand, l, bend, ... } (typed points) ; L = anatomical left when not flipped
function limb(R, st, d, L) {
  const a = st ?? {}; if (a.hide || (d.hide && !st)) return null;
  const { S, W, E: El, hand, rips, ...rest } = d, h = { ...hand, ...(a.pose || a.ring ? { ...a } : {}) };
  if (a.grip) h.grip = a.grip; else if (hand?.at) h.grip = R.T(hand.at); if (a.ang !== undefined) h.ang = a.ang; else if (hand?.ang !== undefined && !(a.grip && a.pose && a.pose !== hand.pose)) h.ang = R.f < 0 ? 180 - hand.ang : hand.ang; else delete h.ang;
  for (const q of ["u", "to", "ring", "cup", "tilt", "r", "side", "flat", "wristAng", "scale", "holds", "touch", "rel"]) if (a[q] !== undefined) h[q] = a[q];
  if (h.ring && !h.grip) h.grip = R.T(d.W ?? S);
  const o = { ...rest, S: a.from ?? R.T(S), W: a.wrist ?? (W ? R.T(W) : null), hand: h, patch: d.patch !== false && isLeft(R, L), owner: own(R, L), rips };
  if (El && !a.grip && !a.wrist && !a.ring) o.E = R.T(El);
  for (const q of ["bend", "l", "bare", "torn", "sw"]) if (a[q] !== undefined) o[q] = a[q];
  if (h.ring && !o.split) o.split = 0.3; if (h.cup) o.split = 0.24; const A = arm(R, o); A.top = a.top ?? !!h.ring; return A;   // a ring always closes over what it holds
}
const headAt = (R, p, yaw, roll, pitch) => { const [x, y] = R.T(p); return { x, y, k: R.k, yaw: R.f * yaw, roll: R.f * (roll + R.f * 0) + (R.rot(p) || 0), pitch }; };
const hands = (o) => ({ handL: null, handR: null, ...o });
// layers: near arm in front (or on top), far arm behind
function layers(R, near, far, { back = "", front = "" }) {
  let b = back, f = front, t = "", u = "";
  for (const [A, isNear] of [[far, false], [near, true]]) { if (!A) continue; u += A.under; if (A.top && A.split) { if (isNear) f += A.sleeve; else b += A.sleeve; t += A.hand + A.split; } else if (A.top) t += A.svg; else if (isNear) f += A.svg; else b += A.svg; }
  return { back: b, front: f, hands: t, under: u };
}
const outAt = (R, H, near, far, o = {}) => { const a = near?.at, b = far?.at, two = [a, b].filter(Boolean).map((q) => q.grip).sort((p, q) => p[0] - q[0]); return { headAt: H, ...o, near: a, far: b, handL: two[0] ?? null, handR: two[1] ?? two[0] ?? null }; };
// a V collar flap
const flap = (R, pts) => { const P = R.P(pts), c = [0, 1].map((i) => P.reduce((a, p) => a + p[i] / P.length, 0)), xs = P.map((p) => p[0]), ys = P.map((p) => p[1]), x0 = Math.min(...xs) - 5, x1 = Math.max(...xs) + 5, y0 = Math.min(...ys) - 5, y1 = Math.max(...ys) + 5, m = R.f; return form(R, P, M.pl, mix(M.pl, M.plD, 0.6), plaid(R, m > 0 ? [[x0, y0], [x0 - 0.1 * R.k, y1]] : [[x1, y0], [x1 + 0.1 * R.k, y1]], m > 0 ? [[x1, y0 + 0.08 * R.k], [x1 - 0.1 * R.k, y1 + 0.08 * R.k]] : [[x0, y0 + 0.08 * R.k], [x0 + 0.1 * R.k, y1 + 0.08 * R.k]], { nu: 2, per: 0.15, bulge: 0 }), { sh: 0.02 }); };
const neck = (R, a, b, w0, w1) => { const sk = M.dskin(R.g), p = R.P([a, b]), k = R.k, C = even(p, 5), an = ang(p[0], p[1]); return skin(R, [tube(C, wid([w0 * k, w1 * k]))], `<path d="${path([[p[0][0], p[0][1]], L2(p[0], p[1], 0.75), [p[1][0] + Math.cos(an + 1.6) * w1 * k * 1.4, p[1][1] + Math.sin(an + 1.6) * w1 * k * 1.4], [p[0][0] + Math.cos(an + 1.6) * w0 * k * 1.5, p[0][1] + Math.sin(an + 1.6) * w0 * k * 1.5]])}" fill="${sk[1]}" opacity=".7"/>`); };
// an OPEN shirt collar (key-I1), no cuff: q.skin = throat + V of chest (the point = the first button), q.jaw = the shade under his jaw, q.cords = two soft cords, q.far / q.near = the two pointed flaps (typed points)
const openCollar = (R, q) => { const sk = M.dskin(R.g);
  return skin(R, [R.P(q.skin)], `<path d="${path(R.P(q.jaw))}" fill="${sk[1]}"/>` + q.cords.map((c) => tline(R.P(c), 0.05 * R.k, { col: sk[1], a: 0.3, b: 0.6, op: 0.85 })).join("")) + flap(R, q.far) + flap(R, q.near); };
const seam = (R, pts, n) => { const C = even(sample(R.P(pts), 4), n * 2), w = R.w * 0.55; let d = ""; for (let i = 0; i < n * 2 - 1; i += 2) d += `M${f1(C[i][0])} ${f1(C[i][1])}L${f1(C[i + 1][0])} ${f1(C[i + 1][1])}`; return `<path d="${d}" stroke="${E.ink}" stroke-width="${f1(w)}" stroke-linecap="round" opacity=".7"/>`; };
const pants = (R, pts, inside = "", o = {}) => form(R, R.P(pts), M.dtrou, M.dtrouD, inside, { sh: 0.05, ...o });
const boot = (R, pts) => form(R, R.P(pts), M.dtrou, M.ink, "", { sh: 0.05 });

// ---------- 1. the bent giant in the room (key-I1, staged for the TABLE view: U 400). org = base of the neck; faces screen LEFT
// Seen from the front three-quarter: both shoulders under the beam, chest, collar, braces and buttons run down to the right, the head hangs in front of the chest.
function bent(pose, st) {
  const U = 400, N = [742, 688], beam0 = 152, by = st.beamY === undefined ? null : N[1] + (st.beamY - (st.y ?? 0)) / (st.k / U), sink = 14 * (st.sink ?? 0) + (st.lean ?? 0) * 3.2, tired = Math.sin(TAU * (st.t ?? 0) / 3.7 + (st.seed ?? 1) * 1.7) * (st.breath ?? 1);
  const R = rig(U, N, { g: 1, ...st }, [
    ([x, y]) => [x, y + sink * ss(170, 620, y) * ss(1350, 950, x) * (y > 1100 ? ss(1700, 1100, y) : 1)],                  // he sinks, the back stays on the beam
    ([x, y]) => [x - 2.4 * tired * ss(1300, 700, x) * ss(1500, 1000, y), y + 2.4 * tired * ss(160, 520, y) * ss(1300, 800, y)],
    ([x, y]) => by === null ? [x, y] : [x, y + (by - beam0) * clamp((N[1] - y) / (N[1] - beam0), 0, 1)],
  ]);
  const T = R.T, meas = pose === "measure", table = pose === "kneelTable", low = table, hp = table ? [560, 868] : meas ? [548, 716] : pose === "lean" ? [560, 800] : [592, 716], hr = pose === "lookBack" ? [-6, -10, 6] : meas ? [-38, -22, 6] : pose === "lean" ? [-40, -24, 8] : [-32, -30, 10];
  const rest = { S: [1000, 356], l: [1.32, 1.36], bend: -1, bare: 0.92, torn: 0, sw: [0.265, 0.25, 0.235, 0.215], rips: [[0.86, 0.16, 0.8, 0.36, 0.035]], nu: 3, seed: 4, root: "closed" };
  const near = limb(R, st.near, { ...rest, hand: table ? { pose: "flat", at: [545, 1452], ang: 163, side: -1 } : { pose: "rest", at: [812, 1420], ang: 118, side: st.near?.ring ? -1 : 1, edge: 0.115 * R.k } }, true);
  const far = limb(R, st.far, { S: [552, 396], l: meas ? [1.0, 1.12] : [1.1, 1.1], bend: meas ? 1 : -1, bare: meas ? 0.62 : 0, hand: meas ? { pose: "hold", at: [262, 800], ang: 150, side: -1 } : { pose: "rest", ang: 40, side: 1 }, ...(meas ? {} : { E: [520, 770], W: [800, 900] }), sw: [0.235, 0.225, 0.21, 0.185], seed: 9, root: "closed" }, false);
  // torso: shoulders on the beam, the far one left, the bow of the back right, narrow waist
  const L0 = [[664, 176], [588, 214], [534, 282], [508, 370], [510, 466], [540, 574], [596, 690], [654, 810], [700, 930], [740, 1060], [770, 1160], [782, 1236]], R0 = [[1010, 150], [1150, 176], [1270, 244], [1360, 360], [1412, 520], [1430, 700], [1424, 880], [1404, 1040], [1386, 1150], [1380, 1236]];
  const Lm = even(sample(R.P([[640, 90], [540, 180], ...L0.slice(3), [790, 1290]]), 4), 19), Rm = even(sample(R.P([[1010, 80], [1180, 140], ...R0.slice(2), [1380, 1290]]), 4), 19);
  let ins = plaid(R, Lm, Rm, { nu: 8, per: 0.19, bulge: 0.1 });
  // the shade: under the chin and the far breast, down the shirt front, along the back
  ins += dark(R, [[500, 330], [590, 430], [668, 560], [742, 700], [776, 880], [800, 1060], [826, 1250], [760, 1250], [560, 700], [490, 480]], 0.42)
    + dark(R, [[920, 520], [900, 580], [908, 680], [886, 800], [916, 960], [900, 1100], [930, 1250], [1200, 1250], [1200, 700], [1060, 560]], 0.4)
    + dark(R, [[1180, 170], [1250, 330], [1230, 560], [1290, 760], [1250, 980], [1290, 1250], [1460, 1250], [1460, 200]], 0.3);
  ins += fold(R, [[884, 250], [900, 380], [886, 520]], 1) + fold(R, [[606, 262], [590, 380], [616, 500]], 0.9) + fold(R, [[1100, 230], [1190, 420], [1210, 640]], 1) + fold(R, [[930, 1190], [1010, 1120], [1100, 1090]], 0.9) + fold(R, [[1010, 1220], [1130, 1160], [1240, 1150]], 0.8) + fold(R, [[866, 1180], [900, 1080], [896, 960]], 0.8) + fold(R, [[1330, 700], [1280, 860], [1290, 1010]], 0.9);
  ins += fold(R, [[748, 640], [786, 800], [816, 980], [846, 1236]], 1, { a: 0.02, b: 0.02 });   // the button edge
  ins += rip(R, T([948, 190]), T([1046, 268]), 0.05, 3) + rip(R, T([1240, 480]), T([1262, 640]), 0.06, 8);
  const bN = [[930, 90], [872, 190], [846, 350], [850, 540], [862, 740], [880, 960], [902, 1206]], bF = [[660, 130], [614, 280], [612, 430], [650, 640], [706, 850], [752, 1030], [790, 1200]], tab = (B, w) => { const [a, b] = R.P(B.slice(-2)); return strap(R, [L2(a, b, 0.86), L2(a, b, 0.93), L2(a, b, 1)], w); };
  ins += strap(R, R.P(bF), 0.052, false) + strap(R, R.P(bN), 0.058, false);
  const torso = form(R, R.P([...L0, ...R0.slice().reverse()]), M.pl, mix(M.pl, M.plD, 0.75), ins, { sh: 0.05 });
  // legs: he kneels upright from the hips, knees toward the table
  const F = 2110, legF = pants(R, [[772, 1190], [728, 1360], [680, 1640], [660, 1860], [664, 2010], [724, 2096], [900, F], [1300, 2106], [1320, 1990], [1040, 1930], [1070, 1500], [1090, 1190]], dark(R, [[830, 1240], [800, 1600], [790, 2110], [1100, 2110], [1100, 1200]], 0.4, M.ink) + fold(R, [[800, 1290], [770, 1420], [772, 1560]], 1) + fold(R, [[720, 1960], [770, 1860], [780, 1740]], 0.9), { sh: 0.03 });
  const legN = boot(R, [[1500, 1940], [1700, 1960], [1800, 2040], [1790, 2112], [1500, 2112]]) + pants(R, [[846, 1206], [842, 1340], [868, 1500], [866, 1680], [842, 1860], [846, 2010], [908, 2098], [1120, F], [1560, 2112], [1580, 1975], [1370, 1900], [1420, 1660], [1436, 1400], [1398, 1200], [1120, 1214]], dark(R, [[1500, 1180], [1290, 1360], [1240, 1640], [1200, 1890], [1590, 1990], [1600, 1180]], 0.45, M.ink) + fold(R, [[930, 1240], [950, 1360], [930, 1500]], 1) + fold(R, [[1180, 1900], [1080, 1840], [1010, 1990]], 1.1) + fold(R, [[1330, 1250], [1290, 1380], [1200, 1480]], 0.9) + seam(R, [[912, 1520], [910, 1680], [880, 1860]], 6));
  const belt = pants(R, [[764, 1196], [900, 1222], [1100, 1226], [1390, 1196], [1398, 1262], [1110, 1290], [900, 1284], [768, 1256]], "", { sh: 0.02 });
  logLeg({ owner: "dad.near", fig: "dad", hip: T([1250, 1200]), knee: T([880, 2030]), ankle: T([1560, 2060]), heel: T([1700, 1970]), toe: T([1790, 2110]), toeFwd: [R.f, 0], k: 1, headH: R.k, fwd: [-R.f, 0], planted: true, creature: true });
  // the open collar: short wide neck set into the shoulders, V of bare chest down to the buttons (cy: his head hangs lower in `lean`)
  const cy = hp[1] - 716, co = (L) => L.map(([x, y, c]) => [x, y + cy * ss(980, 700, y), ...(c ? [c] : [])]);
  const col = openCollar(R, { skin: co([[570, 640], [610, 560], [672, 520], [740, 528], [796, 588], [822, 680], [812, 770], [784, 868, 1], [736, 830], [690, 800], [600, 780]]),
    jaw: co([[560, 600], [640, 540], [690, 580], [720, 660], [724, 750], [700, 860], [560, 820]]), cords: [co([[704, 570], [752, 680], [778, 830]]), co([[812, 640], [800, 740], [786, 830]])],
    far: co([[590, 740], [640, 770], [700, 800], [784, 862, 1], [762, 892], [700, 936, 1], [650, 880], [596, 810]]),
    near: co([[590, 584], [636, 508], [706, 474], [784, 490], [846, 556], [876, 660], [874, 760], [890, 868, 1], [838, 846], [784, 886, 1], [798, 780], [796, 680], [768, 604], [716, 562], [660, 560], [612, 606]]) });
  const but = button(R, [798, 912 + cy * 0.4]) + button(R, [816, 1010 + cy * 0.2]) + button(R, [832, 1112]);
  const body = legF + legN + torso + belt + tab(bF, 0.05) + tab(bN, 0.056) + but + col;
  const y = layers(R, near, far, { back: "", front: body });
  const H = headAt(R, hp, ...hr);
  let overTable = ""; if (near && near.at.wrist[1] > near.at.cuff[1] + 0.4 * R.k) { const c = WL.uid("t"); overTable = `<clipPath id="${c}"><rect x="-900" y="${Math.round(near.at.cuff[1] + 0.3 * R.k)}" shape-rendering="crispEdges" width="2900" height="3000"/></clipPath><g clip-path="url(#${c})">${near.hand}</g>`; }
  return { ...y, overTable, at: outAt(R, H, near, far, { neck: T(N), chest: T([800, 820]), lap: T([950, 1500]), backTop: T([1010, 152]), floor: T([1000, F]) }) };
}

// ---------- 1b. kneeling at the table (SA, typed on key-I1 itself, scale 1080 / 619; U 380). org = base of the neck.
// The torso RISES from the hips at the lower right to the bowed back along the beam; chest, buttons and braces toward us, the long neck comes forward out of the collar, the near arm hangs in front.
function atTable(pose, st) {
  const U = 380, N = [650, 520], beam0 = 148, by = st.beamY === undefined ? null : N[1] + (st.beamY - (st.y ?? 0)) / (st.k / U), sink = 14 * (st.sink ?? 0) + (st.lean ?? 0) * 3.2, tired = Math.sin(TAU * (st.t ?? 0) / 3.7 + (st.seed ?? 1) * 1.7) * (st.breath ?? 1);
  const R = rig(U, N, { g: 1, ...st }, [
    ([x, y]) => [x - sink * 0.35 * ss(170, 620, y) * ss(1100, 700, x) * ss(1300, 900, y), y + sink * ss(160, 560, y) * ss(1300, 900, y)],   // he sinks, the back stays on the beam
    ([x, y]) => [x - 2.4 * tired * ss(1200, 700, x) * ss(1300, 800, y), y + 2.6 * tired * ss(160, 520, y) * ss(1200, 800, y)],
    ([x, y]) => by === null ? [x, y] : [x, y + (by - beam0) * clamp((N[1] - y) / (N[1] - beam0), 0, 1)],
  ]);
  const T = R.T, hp = [486, 752];
  const near = limb(R, st.near, { S: [946, 372], l: [1.36, 1.52], bend: -1, bare: 1.02, torn: 0, sw: [0.29, 0.28, 0.25, 0.215], fw: [0.14, 0.125, 0.1, 0.085], rips: [[0.86, 0.14, 0.78, 0.36, 0.035]], nu: 4, seed: 4, hand: { pose: "flat", at: [560, 1452], ang: 163, side: -1 } }, true);
  // torso
  const snow = R.g > 0.5 && st.frost !== 0 ? snowCap(R, R.P([[494, 480], [530, 384], [590, 290], [670, 218], [766, 170], [880, 146], [1000, 158]]), 0.1, 7) : "";   // the line of snow along the bent back
  const top = [[470, 700], [474, 600], [492, 500], [528, 396], [588, 300], [668, 226], [766, 176], [884, 149], [1000, 160], [1110, 206], [1210, 300], [1270, 460], [1280, 660], [1250, 850], [1206, 936]];
  const front = [[1100, 936], [960, 900], [860, 872], [800, 866], [748, 860], [690, 850], [610, 810], [520, 760]];
  // plaid: across = from the chest line to the back, along = from the shoulders to the waist
  const Lm = even(sample(R.P([[330, 330], [420, 500], [560, 650], [650, 740], [730, 820], [790, 900]]), 4), 17), Rm = even(sample(R.P([[830, 30], [1060, 110], [1230, 260], [1310, 480], [1310, 740], [1250, 1000]]), 4), 17);
  let ins = plaid(R, Lm, Rm, { nu: 8, per: 0.175, bulge: 0.16 });
  ins += dark(R, [[470, 480], [600, 560], [690, 660], [770, 750], [826, 850], [780, 870], [600, 690], [470, 580]], 0.4)                                             // the breast under the collar
    + dark(R, [[900, 420], [850, 520], [872, 640], [858, 740], [900, 900], [1300, 1000], [1300, 520], [1130, 330], [1080, 560], [980, 480]], 0.42)                   // behind the arm
    + dark(R, [[1000, 170], [1060, 260], [1150, 330], [1140, 480], [1290, 560], [1290, 240], [1120, 140]], 0.3);
  ins += fold(R, [[590, 262], [560, 330], [562, 400]], 1) + fold(R, [[676, 222], [660, 300], [672, 380]], 0.9) + fold(R, [[884, 480], [840, 560], [838, 650]], 1) + fold(R, [[900, 860], [866, 800], [868, 720]], 0.9) + fold(R, [[812, 850], [806, 800], [790, 760]], 0.8);
  ins += fold(R, [[624, 600], [700, 670], [764, 748], [818, 850]], 1.05, { a: 0.02, b: 0.02 });   // the button edge
  ins += rip(R, T([896, 176]), T([1000, 262]), 0.045, 3);
  const bF = [[516, 340], [522, 440], [570, 560], [650, 660], [724, 736], [788, 822]], bN = [[1030, 212], [930, 184], [826, 196], [756, 262], [736, 360], [752, 480], [794, 606], [842, 730], [880, 850]], tab = (B, w) => { const [a, b] = R.P(B.slice(-2)); return strap(R, [L2(a, b, 0.72), L2(a, b, 0.9), L2(a, b, 1.04)], w); };
  ins += strap(R, R.P(bF), 0.056, false) + strap(R, R.P(bN), 0.064, false);
  const torso = form(R, R.P([...top, ...front]), M.pl, mix(M.pl, M.plD, 0.75), ins, { sh: 0.05 });
  // hips and thighs: he kneels behind the table, knees toward it
  const legF = pants(R, [[782, 822], [812, 940], [806, 1050], [762, 1130], [672, 1196], [604, 1290], [586, 1420], [604, 1700], [900, 1990], [1040, 1300], [1010, 900]], dark(R, [[850, 930], [856, 1080], [800, 1200], [700, 1300], [690, 1990], [1060, 1990], [1060, 900]], 0.42, M.ink) + fold(R, [[806, 1046], [850, 1010], [880, 950]], 1) + fold(R, [[770, 1130], [830, 1116], [884, 1070]], 0.9) + fold(R, [[646, 1240], [700, 1230], [752, 1190]], 0.8), { sh: 0.03 });
  const legN = pants(R, [[880, 860], [900, 1010], [930, 1120], [880, 1210], [830, 1330], [822, 1480], [850, 1990], [1500, 1990], [1500, 900], [1230, 880]], dark(R, [[1010, 900], [1040, 1100], [990, 1230], [930, 1370], [930, 1990], [1520, 1990], [1520, 860]], 0.42, M.ink) + fold(R, [[930, 1122], [990, 1090], [1040, 1030]], 1.1) + fold(R, [[900, 930], [960, 960], [1040, 970]], 0.8) + seam(R, [[1080, 1160], [980, 1260], [920, 1400]], 6), { sh: 0.03 });
  const belt = pants(R, [[774, 806], [862, 838], [962, 868], [1100, 904], [1240, 912], [1240, 978], [1090, 968], [950, 932], [856, 902], [784, 872]], "", { sh: 0.02 });
  logLeg({ owner: "dad.near", fig: "dad", hip: T([1050, 950]), knee: T([900, 1500]), ankle: T([1500, 1700]), heel: T([1560, 1660]), toe: T([1640, 1710]), toeFwd: [R.f, 0], k: 1, headH: R.k, fwd: [-R.f, 0], planted: true, creature: true });
  // the open collar: short wide neck set into the shoulder line, its root behind his hair; V of chest down to the buttons
  const col = openCollar(R, { skin: [[520, 660], [560, 600], [620, 578], [676, 594], [712, 644], [730, 716], [744, 806, 1], [708, 826], [670, 852], [630, 890], [560, 850]],
    jaw: [[540, 590], [612, 590], [650, 650], [668, 730], [660, 800], [640, 910], [540, 890]], cords: [[[652, 640], [688, 706], [734, 794]], [[662, 800], [700, 796], [732, 802]]],
    far: [[624, 876], [664, 838], [708, 814], [746, 800, 1], [750, 850], [716, 940, 1], [676, 900], [640, 916]],
    near: [[548, 590], [592, 548], [656, 538], [712, 562], [752, 622], [780, 696], [816, 772, 1], [768, 762], [746, 822, 1], [722, 736], [692, 664], [648, 616], [600, 604], [560, 624]] });
  const but = button(R, [786, 822]);
  const body = legF + legN + torso + belt + tab(bF, 0.055) + tab(bN, 0.062) + but + col + snow;
  const y = layers(R, near, null, { back: "", front: body }), H = headAt(R, hp, -32, -32, 9);
  let overTable = ""; if (near) { const c = WL.uid("t"); overTable = `<clipPath id="${c}"><rect x="-900" y="${Math.round(st.tableY ?? near.at.cuff[1] + 0.3 * R.k)}" shape-rendering="crispEdges" width="2900" height="3000"/></clipPath><g clip-path="url(#${c})">${near.hand}</g>`; }
  return { ...y, overTable, at: outAt(R, H, near, null, { neck: T(N), chest: T([800, 700]), lap: T([900, 1050]), backTop: T([884, 149]), floor: T([1000, 1990]) }) };
}

// ---------- 2. on his elbows (key-I3, U 280). org = the head centre where his cheek comes to rest; key pose = u 1
function lie(pose, st) {
  const U = 280, H0 = [322, 318], u = pose === "crawl" ? clamp(st.u ?? 1) : 1, k = st.k, NST = 3, go = (sh) => { let a = 0; for (let i = 0; i < NST; i++) a += ease((u - (i + sh) / (NST + 0.35)) / (0.55 / NST)) / NST; return a; };
  const off = (v) => { const q = 1 - v; return [1.45 * k * q, -0.3 * k * q]; }, uB = u < 1 ? clamp(lerp(ease(u), (go(0) + go(0.5)) / 2, 0.55)) : 1, sc = lerp(0.8, 1, uB), [ox, oy] = off(uB), low = ss(0.78, 1, u), bob = Math.sin(Math.PI * 2 * NST * u) * (1 - low) * 5, up = (1 - low) * 46, f = st.flip ? -1 : 1;
  const R = rig(U, H0, { g: 2, ...st, x: st.x + ox * f, y: st.y + oy, k: k * sc }, [
    ([x, y]) => [x + bob * 0.5, y - up * ss(520, 300, y) - Math.abs(bob) * ss(470, 300, y)],
    leanW(420, 480, 260, (st.lean ?? 0) * -1), breathW(560, 330, 170, U, st),
    ([x, y]) => st.beamY === undefined ? [x, y] : [x, y + (H0[1] + (st.beamY - st.y) / (k / U) - 236) * ss(400, 236, y) * ss(400, 520, x)],
  ]);
  const T = R.T, hold = (p, v) => { const [hx, hy] = off(v), s0 = k * lerp(0.8, 1, v) / U; return [st.x + hx * f + (p[0] - H0[0]) * s0 * f, st.y + hy + (p[1] - H0[1]) * s0]; };
  const nG = hold([506, 548], pose === "crawl" ? go(0.5) : 1), fG = hold([292, 507], pose === "crawl" ? go(0) : 1), lift = (sh) => { const v = clamp(u) * (NST + 0.35) - sh, q = (v % 1) / 0.55 * NST / (NST + 0.35) * 1.2; return u < 1 && v > 0 && v < NST && q < 1 ? Math.sin(Math.PI * clamp(q)) * 0.16 * k : 0; };
  nG[1] -= lift(0.5); fG[1] -= lift(0);
  const near = limb(R, { grip: nG, ...st.near }, { S: [524, 304], l: [0.47, 0.44], bend: -1, bare: 0.17, torn: 0.13, hand: { pose: "rest", ang: 152, side: -1 }, sw: [0.25, 0.23, 0.205, 0.19], patchV: 0, seed: 6, teeth: 3, fw: [0.12, 0.115, 0.1, 0.09], rips: [[0.2, 0.02, 0.34, 0.3, 0.05]] }, true);
  const far = limb(R, { grip: fG, ...st.far }, { S: [330, 398], l: [0.9, 0.35], bend: 1, bare: 0.4, torn: 0.14, hand: { pose: "rest", ang: 14, side: 1 }, sw: [0.2, 0.19, 0.17, 0.16], seed: 12, fw: [0.12, 0.115, 0.1, 0.09] }, false);
  const top = [[384, 292], [440, 262], [500, 238], [562, 234], [626, 254], [700, 300], [790, 350], [900, 372]], bot = [[398, 440], [440, 462], [500, 470], [560, 474], [630, 480], [700, 486], [790, 486], [900, 480]];
  const Lm = even(sample(R.P(top), 4), 15), Rm = even(sample(R.P(bot), 4), 15);
  let ins = plaid(R, Lm, Rm, { nu: 5, per: 0.16, bulge: -0.06 }) + dark(R, [[392, 380], [470, 420], [600, 430], [740, 420], [900, 400], [900, 500], [380, 500]], 0.5) + dark(R, [[590, 270], [660, 330], [690, 420], [740, 470], [900, 480], [900, 350], [760, 300]], 0.3);
  ins += fold(R, [[476, 262], [470, 340], [480, 440]], 0.9) + fold(R, [[640, 270], [690, 340], [700, 440]], 1) + rip(R, T([540, 258]), T([512, 330]), 0.09, 4) + rip(R, T([512, 326]), T([520, 392]), 0.05, 7);
  const trousers = pants(R, [[770, 348], [900, 330], [1080, 360], [1180, 430], [1180, 500], [780, 496]], fold(R, [[830, 360], [850, 420], [840, 480]], 1));
  const shadow = `<path d="${path(R.P([[60, 486], [300, 462], [620, 476], [900, 484], [1150, 500], [900, 520], [560, 530], [300, 526], [90, 508]]))}" fill="${E.ink}" opacity=".45"/>`;
  const torso = form(R, R.P([...top, ...bot.slice().reverse()]), M.pl, mix(M.pl, M.plD, 0.75), ins, { sh: 0.05 });
  // the open shirt front hangs in rags on the floor
  const rag = (a, b, c, d, s) => { const P = [...R.P([a, b]), ...tear(T(c), T(d), 0.16 * R.k, 2, s, [0, 1])]; const Q = R.P([a, b, c, d]); return form(R, [[...P[0].slice(0, 2), 1], ...P.slice(1)], M.pl, M.plD, plaid(R, [Q[0], L2(Q[0], Q[3], 0.5), Q[3], [Q[3][0], Q[3][1] + 0.2 * R.k]], [Q[1], L2(Q[1], Q[2], 0.5), Q[2], [Q[2][0], Q[2][1] + 0.2 * R.k]], { nu: 2, per: 0.16, bulge: 0 }), { sh: 0.03 }); };
  const rags = rag([402, 286], [462, 276], [474, 430], [424, 436], 5) + rag([500, 300], [540, 290], [536, 440], [502, 432], 11);
  const st1 = strap(R, R.P([[486, 246], [470, 300], [476, 370], [502, 452]]), 0.05), nk = neck(R, [372, 372], [438, 368], 0.19, 0.2);
  const frost = R.g > 1.5 && st.frost !== 0 ? snowCap(R, R.P([[410, 276], [470, 248], [540, 235], [610, 250]]), 0.035, 7) .replaceAll(M.snowL, M.frost).replaceAll(M.snow, M.frostD) : "";
  const y = layers(R, near, far, { back: shadow + trousers + nk, front: torso + rags + st1 + frost });
  const H = headAt(R, [322, lerp(296, 318, low)], lerp(-22, -14, low), lerp(-14, -40, low), lerp(4, 6, low));
  return { ...y, at: outAt(R, H, near, far, { neck: T([420, 370]), chest: T([470, 400]), lap: T([700, 480]), backTop: T([562, 234]), floor: [st.x, st.y + 0.62 * k] }) };
}

// ---------- 3. the giant (key-I6, U 285). org = where he kneels in the snow; faces screen LEFT
function giant(pose, st) {
  const U = 285, bust = pose === "giantBust", sinkU = ease(st.sink ?? (pose === "giantSink" ? st.u ?? 0 : 0)), lift = over(st.lift ?? 1), org = bust ? [430, 235] : [408, 985], g = st.g ?? 3, snow = st.snow ?? 1;
  const R = rig(U, org, { ...st, g }, [breathW(450, 350, 190, U, st), leanW(500, 640, 420, -(st.lean ?? 0) - 13 * sinkU), ([x, y]) => [x, y + 26 * sinkU * ss(760, 420, y)]]), T = R.T, sk = M.dskin(g);
  // the hand with Josie: a ring; lift 0 = beside the cabin roof, 1 = before his face; sink = down into the snow
  const own27 = pose === "giantSink", cup = pose === "giant", p0 = [150, 610], p1 = own27 ? [138, 560] : [145, 372], pS = [138, 900], q0 = L2(p0, p1, lift), arcX = -26 * Math.sin(Math.PI * clamp(st.lift ?? 1)), gp = L2([q0[0] + arcX, q0[1]], pS, sinkU);
  const grip = st.far?.grip ?? T(gp), rr = st.r ?? (cup ? 0.06 : 0.17) * R.k;
  const far = bust && !st.far ? null : limb(R, { ring: true, cup, tilt: cup ? lerp(-6, 4, lift) : 0, grip, r: rr, u: st.ring ?? 1, ang: own27 ? (R.f > 0 ? 172 : 8) : R.f > 0 ? -14 : 194, side: own27 ? -1 : 1, wristAng: ((w) => R.f > 0 ? w : 180 - w)(own27 ? lerp(20, -42, sinkU) : lerp(84, 108, lift)), top: true, scale: cup ? 1.0 : 1.4, ...st.far }, { S: [362, 330], l: cup ? [2.25, 1.35] : [1.62, 1.12], bend: -1, bare: cup ? 0.36 : 0.62, torn: 0.24, hand: {}, split: 0.36, sw: [0.25, 0.235, 0.21, 0.2], seed: 21, teeth: 4, fw: [0.13, 0.12, 0.1, 0.09], rips: [[0.3, 0.2, 0.5, 0.36, 0.05]] }, false);
  const near = bust && !st.near ? null : limb(R, st.near, { S: [592, 300], l: [0.86, 0.88], bend: -1, bare: 0.52, torn: 0.24, hand: { pose: "rest", at: [345, 846], ang: 166, side: -1, scale: 1.2 }, sw: [0.26, 0.24, 0.225, 0.24], seed: 14, teeth: 4, fw: [0.13, 0.12, 0.11, 0.1], rips: [[0.2, 0.1, 0.34, 0.24, 0.04], [0.8, 0.3, 0.66, 0.42, 0.035]] }, true);
  let legs = "";
  if (!bust) {
    const back = pants(R, [[470, 520], [600, 500], [660, 640], [690, 820], [700, 985], [440, 990], [420, 840], [440, 680]], dark(R, [[560, 560], [600, 760], [580, 1000], [720, 1000], [700, 560]], 0.5, M.ink) + fold(R, [[560, 560], [570, 660], [540, 760]], 1));
    const foot = boot(R, [[238, 870], [200, 905], [172, 950], [158, 990], [250, 1000], [330, 990], [320, 900]]);
    const knee = pants(R, [[214, 590], [222, 556], [262, 536], [320, 542], [382, 574], [432, 624], [470, 700], [494, 790], [470, 880], [430, 985], [250, 988], [238, 900], [224, 760]], dark(R, [[300, 640], [338, 760], [392, 860], [400, 990], [500, 990], [500, 640], [430, 610]], 0.5, M.ink) + fold(R, [[262, 590], [300, 680], [318, 780]], 1.2) + fold(R, [[330, 590], [390, 690], [420, 800]], 1.3) + fold(R, [[398, 610], [440, 700], [452, 780]], 1) + fold(R, [[250, 960], [290, 880], [300, 800]], 0.9) + seam(R, [[240, 640], [246, 760], [262, 900]], 8));
    legs = back + foot + knee + (snow > 0 ? snowCap(R, R.P([[216, 566], [256, 538], [322, 542], [386, 576], [434, 628]]), 0.1, 31, snow) + snowCap(R, R.P([[176, 942], [204, 904], [240, 880]]), 0.07, 37, snow) : "");
    logLeg({ owner: "dad.near", fig: "dad", hip: T([500, 560]), knee: T([240, 580]), ankle: T([240, 940]), heel: T([300, 985]), toe: T([160, 985]), k: 1, headH: R.k, fwd: [-R.f, 0], planted: true, creature: true });
  }
  // the bare chest: ribs as slats (flat cut shapes, no bones drawn), hollow belly
  const chest = [[372, 205], [430, 176], [486, 196], [530, 250], [540, 360], [520, 470], [506, 540], [452, 530], [420, 440], [388, 350], [364, 280]];
  let rib = `<path d="${path(R.P([[448, 250], [462, 330], [476, 420], [486, 520], [472, 520], [462, 430], [446, 340], [434, 262]]))}" fill="${sk[1]}" opacity=".55"/>`;
  for (let i = 0; i < 6; i++) { const y = 268 + i * 31, x = 438 + i * 8.5, l = 50 - i * 3, r = 58 - i * 5; rib += tline(R.P([[x - 4, y + 6], [x - l * 0.5, y - 2], [x - l, y + 12]]), 0.058 * R.k, { col: sk[1], a: 0.5, b: 0.5 }) + tline(R.P([[x + 22, y + 2], [x + 22 + r * 0.5, y - 8], [x + 22 + r, y + 2]]), 0.058 * R.k, { col: sk[1], a: 0.5, b: 0.5 }); }
  rib += tline(R.P([[404, 214], [440, 232], [470, 226], [512, 214]]), R.w, { a: 0.4, b: 0.5 }) + tline(R.P([[398, 228], [414, 260], [440, 280]]), 0.04 * R.k, { col: sk[1] });
  if (st.crack) {   // the ice in him breaks: fine pale fractures run out from under the ribs, branch by branch; crack = how far they have run
    const c = clamp(st.crack), o0 = [468, 392], len = 150, gl = 0.75 + 0.25 * Math.sin((st.t ?? 0) * 5.3); let wide = "", fine = "";
    const run = (p, a, L, w, sd, d0, dep) => { const n = Math.max(3, Math.round(L / 22)), Pt = [p]; let q = p, b = a; for (let i = 1; i <= n; i++) { b = a + (hash(sd + i * 3.3) - 0.5) * 0.95; q = [q[0] + Math.cos(b) * L / n, q[1] + Math.sin(b) * L / n * 1.15]; Pt.push(q); }
      const got = clamp((c * len * 1.25 - d0) / L); if (got <= 0.02) return; const m = got * n, k0 = Math.floor(m), V = Pt.slice(0, k0 + 1); if (k0 < n) V.push(L2(Pt[k0], Pt[k0 + 1], m - k0)); if (V.length < 2) return;
      const X = R.P(V), dd = (wd) => { const A = [], B = []; X.forEach((z, i) => { const an = ang(X[Math.max(0, i - 1)], X[Math.min(X.length - 1, i + 1)]), h = wd * R.k * (1 - 0.88 * i / (X.length - 1)); A.push([z[0] + Math.sin(an) * h, z[1] - Math.cos(an) * h]); B.push([z[0] - Math.sin(an) * h, z[1] + Math.cos(an) * h]); }); return poly([...A, ...B.reverse()]); };
      wide += dd(w * 4.2); fine += dd(w);
      if (dep < 2) for (let i = 1; i < n; i++) if (hash(sd * 1.7 + i * 5.9) > 0.52) run(Pt[i], a + (hash(sd + i) > 0.5 ? 1 : -1) * (0.55 + 0.5 * hash(sd + i * 2.2)), L * (0.6 - 0.25 * i / n), w * 0.62, sd + i * 13.1, d0 + L * i / n, dep + 1); };
    [-2.5, -1.75, -1.0, -0.2, 0.65, 1.45, 2.2, 3.05].forEach((a, i) => run(o0, a, len * (0.7 + 0.3 * hash(i * 4.4)), 0.0068, 3 + i * 17, 0, 0));
    rib += `<ellipse cx="${f1(T(o0)[0])}" cy="${f1(T(o0)[1])}" rx="${f1(0.34 * c * R.k)}" ry="${f1(0.46 * c * R.k)}" fill="${E.iceHeartL}" opacity="${f1(0.1 * gl * 10) / 10}"/><path d="${wide}" fill="${E.iceHeartL}" opacity="${(0.26 * gl).toFixed(2)}"/><path d="${fine}" fill="${mix(E.glint, E.iceHeartL, 0.25)}"/>`;
  }
  const chestS = skin(R, [R.P(chest)], rib), nk = neck(R, [356, 236], [440, 230], 0.2, 0.25);
  const belly = bust ? "" : pants(R, [[438, 520], [480, 512], [560, 486], [612, 520], [610, 660], [450, 700], [440, 610]], fold(R, [[520, 520], [512, 590], [480, 660]], 1));
  // two torn shirt halves
  const half = (pts, tp, bt, seed, nu, teeth) => { const Lm = even(sample(R.P(tp), 4), 13), Rm = even(sample(R.P(bt), 4), 13); return form(R, pts, M.pl, mix(M.pl, M.plD, 0.75), plaid(R, Lm, Rm, { nu, per: 0.17, bulge: 0.05 }) + (seed === 1 ? dark(R, [[380, 330], [412, 420], [440, 520], [470, 560], [400, 560], [372, 420]], 0.42) : dark(R, [[520, 300], [548, 420], [540, 560], [500, 560], [510, 420]], 0.45) + fold(R, [[498, 226], [520, 290], [522, 360]], 1)), { sh: 0.045 }); };
  const rH = half([...R.P([[372, 252, 1], [340, 286], [318, 340], [322, 420]]), ...tear(T([330, 470]), T([452, 540]), 0.16 * R.k, 4, 61, [-0.1, 1]), ...R.P([[438, 452], [404, 372], [388, 300]])], [[372, 240], [330, 320], [330, 440], [336, 560]], [[384, 262], [396, 350], [432, 450], [462, 580]], 1, 3);
  const lH = half([...R.P([[438, 170, 1], [486, 172], [548, 196], [600, 240], [630, 310], [634, 420], [628, 520]]), ...tear(T([618, 590]), T([508, 560]), 0.17 * R.k, 4, 77, [0, 1]), ...R.P([[522, 480], [532, 400], [526, 320], [500, 268, 1], [494, 296, 1], [474, 236], [456, 200]])], [[450, 160], [470, 240], [500, 330], [512, 440], [506, 620]], [[560, 170], [622, 250], [640, 340], [640, 460], [632, 640]], 2, 4);
  const cR = flap(R, [[392, 214, 1], [366, 238], [352, 292], [372, 350, 1], [384, 316, 1], [398, 336, 1], [404, 280], [402, 236]]);
  const sR = st.noBrace ? "" : strap(R, R.P([[392, 300], [416, 380], [444, 470], [466, 534]]), 0.05), sL = st.noBrace ? "" : strap(R, R.P([[556, 214], [530, 262], [524, 340], [532, 430], [540, 500]]), 0.052);
  const cap = snow > 0 ? snowCap(R, R.P([[448, 176], [500, 170], [556, 196], [606, 246], [632, 304]]), 0.14, 41, snow) + snowCap(R, R.P([[330, 300], [346, 276], [370, 252]]), 0.07, 43, snow) : "";
  const y = layers(R, near, far, { back: nk, front: "" });
  const nearS = near && !near.top ? near.svg : "";
  y.back = legs && !bust ? belly + legs.slice(0, 0) + nk : nk;
  y.front = (bust ? "" : belly) + chestS + rH + cR + lH + sR + sL + legs + nearS + cap; if (!bust) y.back = (far && cup ? far.sleeve : "") + nk;
  if (near && snow > 0 && !st.near) y.front += snowCap(R, [L2(near.at.wrist, near.at.elbow, 0.12), near.at.wrist, L2(near.at.wrist, near.at.grip, 0.65)].map((p) => [p[0], p[1] - 0.1 * R.k]), 0.08, 47, snow);
  const H = headAt(R, bust ? [322, 172] : [364, 190], -34, -18, 8); if (!bust) H.k *= 0.83;
  return { ...y, ringR: rr, at: outAt(R, H, near, far, { neck: T([420, 225]), chest: T([470, 400]), lap: T([420, 640]), ring: grip, heart: T([468, 400]), floor: T([370, 985]) }) };
}

// ---------- 4. the small man on his knees (key-I7, U 160). org = floor under him; faces screen RIGHT
function kneel(pose, st) {
  const U = 160, hug = pose === "hug", hu = hug ? ease(st.u ?? 1) : 0, R = rig(U, [215, 892], { g: 0, ...st }, [breathW(240, 540, 110, U, st), leanW(200, 720, 260, (st.lean ?? 0) + (hug ? 7 * hu : 0))]), T = R.T, g = R.g;
  // a grip well below his shoulder (29B, the knife at rest) belongs to the NEAR arm: shoulder out of the shirt, elbow at the ribs, forearm forward; the far arm hangs behind the chest with its hand on the thigh
  const rest = !hug && st.far?.grip && !st.near && st.far.grip[1] > R.T([300, 474])[1] + 0.35 * R.k, nearSt = rest ? { ...st.far, l: [1.02, 0.92], ang: R.f > 0 ? 8 : 172, side: 1, bend: 1 } : st.near, farSt = rest ? {} : st.far;
  const near = limb(R, nearSt, { ...(rest ? { root: "outer", pull: 0.55 } : {}), S: [178, 496], l: [1.06, 1.02], bend: 1, bare: 0, hand: hug ? { pose: "pat", at: [lerp(330, 372, hu), lerp(640, 560, hu)], ang: lerp(20, -14, hu), side: 1 } : { pose: "rest", at: [274, 792], ang: 34, side: 1 }, sw: [0.23, 0.215, 0.205, 0.165], fw: [0.12, 0.11, 0.1, 0.09], seed: 5 }, false);
  const far = rest ? limb(R, farSt, { S: [286, 490], l: [0.9, 0.86], bend: -1, bare: 0, patch: false, hand: { pose: "rest", at: [338, 716], ang: 62, side: -1 }, sw: [0.2, 0.19, 0.175, 0.15], fw: [0.12, 0.11, 0.1, 0.09], seed: 8 }, true) : limb(R, st.far, { S: [300, 474], l: hug ? [1.0, 0.95] : [0.8, 0.74], bend: hug ? 1 : 1, bare: 0, hand: hug ? { pose: "pat", at: [lerp(400, 386, hu), lerp(690, 640, hu)], ang: lerp(20, 0, hu), side: -1 } : { pose: "hold", at: [428, 218], ang: -28, side: 1 }, sw: [0.2, 0.19, 0.175, 0.15], fw: [0.12, 0.11, 0.1, 0.09], seed: 8 }, true);
  const legs = pants(R, [[232, 660], [292, 632], [336, 624], [368, 640], [377, 690], [366, 760], [346, 850], [330, 892], [262, 890], [258, 800], [230, 740]], dark(R, [[280, 700], [296, 760], [290, 900], [250, 900], [240, 700]], 0.4, M.ink) + fold(R, [[352, 668], [310, 712], [286, 760]], 1.2) + fold(R, [[336, 700], [308, 744], [292, 780]], 0.8))
    + boot(R, [[44, 884], [56, 852], [92, 806], [128, 796], [138, 838], [120, 892], [60, 894]])
    + pants(R, [[106, 706], [98, 752], [112, 806], [118, 872], [150, 892], [330, 893], [342, 862], [322, 806], [284, 770], [252, 730], [262, 650], [180, 670]], dark(R, [[90, 760], [150, 812], [240, 846], [340, 876], [330, 900], [90, 900]], 0.42, M.ink) + fold(R, [[120, 800], [180, 836], [262, 862]], 1.1) + fold(R, [[142, 816], [138, 850], [146, 884]], 0.8) + fold(R, [[250, 740], [212, 756], [190, 790]], 0.9));
  logLeg({ owner: "dad.far", fig: "dad", hip: T([240, 700]), knee: T([366, 660]), ankle: T([330, 860]), heel: T([300, 892]), toe: T([372, 892]), k: 1, headH: R.k, fwd: [R.f, 0], planted: true, creature: true });
  const bk = [[204, 402], [172, 446], [152, 520], [138, 600], [120, 660], [102, 716]], fr = [[290, 398], [306, 440], [312, 510], [304, 570], [288, 624], [262, 664]];
  let ins = plaid(R, even(sample(R.P(bk), 4), 13), even(sample(R.P(fr), 4), 13), { nu: 5, per: 0.185, bulge: 0.06 }) + dark(R, [[204, 470], [232, 560], [226, 650], [180, 700], [100, 720], [150, 600]], 0.38) + dark(R, [[262, 410], [276, 470], [270, 560], [250, 640], [282, 640], [312, 520], [300, 400]], 0.22);
  ins += fold(R, [[222, 520], [236, 580], [232, 640]], 0.9) + fold(R, [[254, 446], [262, 540], [246, 650]], 0.8, { a: 0.05, b: 0.2 }) + button(R, [276, 500]) + button(R, [276, 548]) + button(R, [266, 598]);
  const tail = [...R.P([...bk]), ...R.P([[106, 726, 1], [150, 728], [186, 700], [226, 672], ...fr.slice().reverse()])];
  const torso = form(R, tail, M.pl, mix(M.pl, M.plD, 0.75), ins, { sh: 0.05 });
  const nk = neck(R, [252, 404], [252, 452], 0.23, 0.24), vee = skin(R, [R.P([[218, 402], [288, 402], [276, 440], [262, 470, 1], [236, 436]])], `<path d="${path(R.P([[218, 396], [292, 396], [280, 430], [250, 432]]))}" fill="${M.dskin(g)[1]}"/>`);
  const c1 = flap(R, [[214, 388, 1], [192, 410], [214, 446], [246, 494, 1], [262, 466, 1], [236, 430]]), c2 = flap(R, [[290, 392, 1], [304, 410], [298, 450], [288, 484, 1], [264, 464, 1], [280, 432]]);
  const s1 = hug ? strap(R, R.P([[168, 470], [188, 438], [212, 440], [228, 480], [231, 540]]), 0.062, false) : strap(R, R.P([[168, 470], [188, 438], [212, 440], [228, 480], [231, 550], [222, 648]]), 0.062, false) + bigBtn(R, [218, 650]), s2 = strap(R, R.P([[302, 412], [299, 480], [290, 550], [270, 628]]), 0.045, false) + bigBtn(R, [268, 632]);
  const rp = st.rags ?? 1 ? rip(R, T([170, 490]), T([214, 486]), 0.06, 6) : "";
  const y = layers(R, near, far, { back: "", front: "" }), nS = near && !near.top ? near.svg : "";
  y.back = (far && !far.top ? far.svg : "") + nk; y.front = legs + torso + vee + s2 + c2 + c1 + nS + s1 + (near && (st.near?.top || rest) ? "" : rp);
  // the hug: the far arm goes behind her (draw .under BEFORE Josie), the near arm over her (it is in .hands)
  if (hug) { y.under = (far && !st.far?.top ? far.svg : "") + y.under; y.back = nk; y.front = legs + torso + vee + s2 + c2 + c1 + s1; y.hands = (near ? near.svg : "") + (st.far?.top && far ? far.svg : ""); }
  const H = headAt(R, [252, 336], 34, hug ? 12 : 8, hug ? 12 : -4);
  return { ...y, at: outAt(R, H, near, far, { neck: T([252, 420]), chest: T([290, 540]), lap: T([330, 640]), mouth: T([292, 378]), floor: T([215, 892]) }) };
}
const bigBtn = (R, p) => { const q = R.T(p), r = 0.062 * R.k; return `<circle cx="${f1(q[0])}" cy="${f1(q[1])}" r="${f1(r)}" fill="${M.brace}" stroke="${E.ink}" stroke-width="${f1(R.w)}"/>`; };

// ---------- 5. the small man standing in the door, from behind (U 100). org = floor between his feet; looks away from us, a little to the RIGHT
function standBack(pose, st) {
  const su = ease(st.sink ?? st.u ?? 0), R = rig(100, [0, 0], { g: 0, ...st }, [breathW(0, -430, 110, 100, st), leanW(0, -300, 300, (st.lean ?? 0) + 2 * su), ([x, y]) => [x * (1 - 0.05 * su * ss(-330, -480, y)), y + 15 * su * ss(-250, -470, y)]]), T = R.T;
  const L = limb(R, st.near, { S: [-74, -470], W: [-96, -262], l: [1.12, 1.02], bend: 1, bare: 0, hand: { pose: "rest", ang: 86, side: -1 }, sw: [0.23, 0.215, 0.2, 0.155], fw: [0.12, 0.11, 0.1, 0.09], seed: 5 }, true), Q = limb(R, st.far, { S: [76, -468], W: [92, -264], l: [1.12, 1.02], bend: -1, bare: 0, hand: { pose: "rest", ang: 94, side: 1 }, sw: [0.21, 0.2, 0.19, 0.15], fw: [0.12, 0.11, 0.1, 0.09], seed: 8 }, false);
  const leg = (s) => boot(R, [[s * 34 - 24, -30], [s * 34 + 24, -30], [s * 36 + 28, 2], [s * 36 - 26, 2]]) + pants(R, [[s * 4, -300], [s * 62, -306], [s * 64, -200], [s * 58, -90], [s * 56, -14], [s * 14, -12], [s * 10, -120]], fold(R, [[s * 20, -270], [s * 34, -200], [s * 32, -120]], 0.9) + fold(R, [[s * 50, -40], [s * 30, -30], [s * 18, -36]], 0.8));
  const pts = [[-30, -524], [-62, -506], [-88, -470], [-84, -400], [-68, -330], [-66, -284], [0, -276], [66, -284], [68, -330], [84, -400], [88, -468], [62, -506], [30, -524]];
  const ins = plaid(R, even(sample(R.P([[-62, -540], [-90, -470], [-72, -340], [-68, -270]]), 4), 11), even(sample(R.P([[62, -540], [90, -470], [72, -340], [68, -270]]), 4), 11), { nu: 6, per: 0.185, bulge: 0.05 }) + dark(R, [[20, -520], [40, -430], [26, -330], [40, -270], [100, -270], [100, -500]].map(([x, y]) => [R.lt > 0 ? -x : x, y]), 0.32) + fold(R, [[-52, -420], [-36, -360], [-44, -300]], 0.9) + fold(R, [[50, -400], [40, -350], [48, -300]], 0.8);
  const body = leg(1) + leg(-1) + form(R, R.P(pts), M.pl, mix(M.pl, M.plD, 0.75), ins) + pants(R, [[-68, -304], [0, -296], [68, -304], [66, -250], [0, -236], [-66, -250]], fold(R, [[0, -292], [2, -262], [0, -240]], 0.8)) + strap(R, R.P([[-46, -512], [-34, -450], [-6, -398]]), 0.05, false) + strap(R, R.P([[46, -512], [34, -450], [4, -398]]), 0.05, false) + strap(R, R.P([[0, -404], [0, -350], [0, -298]]), 0.055);
  const nk = neck(R, [2, -560], [0, -512], 0.2, 0.22), col = flap(R, [[-36, -526, 1], [0, -540], [36, -526, 1], [40, -508], [0, -500], [-40, -508]]);
  const y = layers(R, null, null, { back: nk, front: (L ? L.svg : "") + (Q ? Q.svg : "") + body + col });
  if (L) logLeg({ owner: "dad.L", fig: "dad", hip: T([-34, -290]), knee: T([-36, -150]), ankle: T([-34, -30]), heel: T([-34, 0]), toe: T([-62, 0]), k: 1, headH: R.k, fwd: [0, 0], fore: 1, planted: true });
  return { ...y, at: outAt(R, headAt(R, [4, -586], 158, 2 + 4 * su, 6 + 14 * su), L, Q, { neck: T([0, -520]), chest: T([0, -420]), lap: T([0, -280]), floor: T([0, 0]) }) };
}

// ---------- 6. busts (U 100). org = base of the neck. bust0: front 3/4, faces a little RIGHT; bustBack: from behind his shoulder (31B)
function bust(pose, st) {
  const R = rig(100, [0, 0], { g: 0, ...st }, [breathW(0, 90, 110, 100, st), leanW(0, 260, 260, st.lean ?? 0)]), T = R.T, g = R.g;
  if (pose === "bustBack") {
    const pts = [[-30, -8], [-70, 14], [-122, 60], [-150, 150], [-160, 420], [160, 420], [150, 150], [124, 62], [72, 14], [30, -8]];
    const ins = plaid(R, even(sample(R.P([[-60, -30], [-140, 60], [-150, 200], [-150, 420]]), 4), 13), even(sample(R.P([[60, -30], [140, 60], [150, 200], [150, 420]]), 4), 13), { nu: 9, per: 0.185, bulge: 0.08 }) + dark(R, [[20, 0], [70, 90], [50, 220], [80, 420], [170, 420], [160, 40]].map(([x, y]) => [R.lt > 0 ? -x : x, y]), 0.35) + fold(R, [[-104, 120], [-86, 200], [-96, 300]], 1) + fold(R, [[104, 120], [88, 200], [98, 300]], 1);
    return { back: neck(R, [0, -48], [0, 8], 0.22, 0.25), front: form(R, R.P(pts), M.pl, mix(M.pl, M.plD, 0.75), ins) + strap(R, R.P([[-64, 12], [-52, 110], [-16, 230], [0, 300]]), 0.05, false) + strap(R, R.P([[64, 12], [52, 110], [16, 230], [0, 300]]), 0.05, false) + flap(R, [[-31, -22, 1], [0, -32], [31, -22, 1], [38, 2], [0, 12], [-38, 2]]), hands: "", under: "", at: { headAt: headAt(R, [2, -62], 160, 2, 4), neck: T([0, 0]), chest: T([0, 100]), lap: T([0, 400]), handL: null, handR: null } };
  }
  const near = st.near ? limb(R, st.near, { S: [-104, 86], l: [1.2, 1.1], bend: 1, bare: 0, hand: { pose: "hold", at: [30, 200] }, sw: [0.25, 0.23, 0.21, 0.16], seed: 5 }, false) : null, far = st.far ? limb(R, st.far, { S: [104, 80], l: [1.15, 1.05], bend: -1, bare: 0, hand: { pose: "hold", at: [40, 200] }, sw: [0.23, 0.22, 0.2, 0.16], seed: 8 }, true) : null;
  const Lp = [[-34, -14], [-74, 18], [-126, 62], [-148, 150], [-156, 420]], Rp = [[40, -14], [76, 16], [118, 56], [138, 140], [146, 420]];
  const ins = plaid(R, even(sample(R.P([[-50, -30], ...Lp.slice(2)]), 4), 13), even(sample(R.P([[50, -30], ...Rp.slice(2)]), 4), 13), { nu: 8, per: 0.185, bulge: 0.1 }) + dark(R, [[-160, 90], [-104, 130], [-90, 240], [-104, 420], [-170, 420]].map(([x, y]) => [R.lt * R.f > 0 ? x : -x, y]), 0.42) + dark(R, [[-20, 40], [0, 120], [10, 260], [-20, 420], [14, 420], [30, 240], [24, 100]], 0.2) + fold(R, [[-106, 120], [-92, 210], [-98, 320]], 1.1) + fold(R, [[104, 110], [92, 210], [100, 320]], 1.1) + fold(R, [[16, 60], [22, 200], [18, 420]], 0.8, { a: 0.02, b: 0.02 }) + button(R, [6, 110]) + button(R, [8, 196]) + button(R, [6, 284]) + (g > 0.5 ? rip(R, T([-118, 90]), T([-84, 130]), 0.05, 6) : "");
  const braces = strap(R, R.P([[-92, -30], [-80, 20], [-72, 90], [-66, 220], [-60, 440]]), 0.066, false) + strap(R, R.P([[84, -34], [82, 20], [82, 90], [78, 220], [70, 440]]), 0.06, false);
  const front = form(R, R.P([...Lp, ...Rp.slice().reverse()]), M.pl, mix(M.pl, M.plD, 0.75), ins + braces) + skin(R, [R.P([[-28, -34], [34, -34], [30, 0], [15, 48, 1], [-14, 8]])], `<path d="${path(R.P([[-40, -40], [40, -40], [34, -6], [6, 6], [-24, -8]]))}" fill="${M.dskin(g)[1]}"/>`) + flap(R, [[-34, -30, 1], [-54, -6], [-34, 40], [-4, 84, 1], [16, 46, 1], [-12, 14]]) + flap(R, [[38, -30, 1], [54, -8], [48, 36], [32, 78, 1], [16, 46, 1], [32, 10]]);
  const y = layers(R, near, far, { back: neck(R, [2, -40], [2, 6], 0.23, 0.25), front });
  return { ...y, at: outAt(R, headAt(R, [3, -62], 25, 2, 4), near, far, { neck: T([0, 0]), chest: T([0, 110]), lap: T([0, 400]) }) };
}

// ---------- 7. out through the door (shot 7): the bent back folds itself into the opening. rect = [x0, y0, x1, y1] of the opening
function doorOut(st) {
  const [x0, y0, x1, y1] = st.rect, u = clamp(st.u ?? 0), k = st.k, w = x1 - x0, e1 = ease(u / 0.62), hx = ease(rng(0.34, 0.98, u)), dip = Math.sin(Math.PI * rng(0.2, 0.95, u));
  // he goes sideways, back first, to the screen left; the head comes last under the lintel
  const kk = k * lerp(1, 0.86, e1), X = lerp(x0 + w * 1.02, x0 - 0.75 * k, lerp(e1 * 0.42, 1, hx)), Y = lerp(y0 + 0.62 * k, y0 + 1.25 * k, ease(rng(0, 0.5, u))) + 0.12 * k * dip;
  const b = bent("lookBack", { ...st, x: X, y: Y, k: kk, flip: !(st.flip ?? false), beamY: lerp(Math.min(y0 - 0.3 * k, Y - 1.35 * kk), y0 + 0.16 * k, ease(rng(0.02, 0.36, u))), near: {}, far: { hide: true } });
  const c = WL.uid("o"), cut = ease(rng(0, 0.3, u)), rx = [lerp(-600, x0, cut), lerp(-600, y0, cut), lerp(1700, x1, cut), lerp(2500, y1, cut)], clip = `<clipPath id="${c}"><rect x="${f1(rx[0])}" y="${f1(rx[1])}" width="${f1(rx[2] - rx[0])}" height="${f1(rx[3] - rx[1])}"/></clipPath>`, wrap = (s) => `<g clip-path="url(#${c})">${s}</g>`;
  // the last arm stays behind on the right door post, then slides out after him
  const R = rig(1, [0, 0], { g: 1, ...st, x: 0, y: 0, k: kk, flip: false }), aO = ease(rng(0.68, 1, u)), S = [X + 0.5 * kk * 1, Y + 0.35 * kk], gp = [lerp(x1 + 0.06 * k, x0 - 0.1 * k, aO), lerp(y0 + 2.0 * k, y0 + 2.3 * k, aO)];
  const A = arm(R, { S, hand: { pose: "doorEdge", grip: gp, ang: lerp(-18, 10, aO), side: 1 }, l: [1.15, 1.25], bend: 1, bare: 0.98, sw: [0.25, 0.235, 0.22, 0.2], patch: !(st.flip ?? false), owner: "dad.L", seed: 4 });
  return { clip, back: clip + wrap(b.back), front: wrap(b.front + A.svg), hands: "", under: "", headWrap: wrap, at: { ...b.at, near: A.at, handL: A.at.grip, handR: A.at.grip } };
}
// 7B: only the hand is still in the room. edge = [x, y] the free edge of the leaf now; from = where the arm comes out of the dark (behind the leaf)
export function doorHand(o) {
  const R = rig(1, [0, 0], { g: 1, ...o, x: 0, y: 0 }), sd = o.side ?? 1, u = ease(o.u ?? 1), g0 = [o.edge[0] + sd * lerp(-0.5, 0.15, u) * o.k, o.edge[1]], H = handGeo(R, "doorEdge", { grip: g0, ang: sd > 0 ? 0 : 180, side: sd }), S = o.from ?? [o.edge[0] - sd * 1.3 * o.k, o.edge[1] + 0.35 * o.k], A = arm(R, { S, hand: { pose: "doorEdge", grip: g0, ang: sd > 0 ? 0 : 180, side: sd }, l: [1.15, 1.25], bend: 1, bare: 0.98, torn: 0, sw: [0.25, 0.235, 0.22, 0.2], owner: "dad.L", patch: true });
  const c = WL.uid("e"), x = o.edge[0]; // the lobes hook round the edge: only what lies past it is over the leaf
  return { under: A.hand, over: `<clipPath id="${c}"><rect x="${f1(sd > 0 ? x : x - 3000)}" y="-500" width="3000" height="3200"/></clipPath><g clip-path="url(#${c})">${skin(R, H.shapes)}${handLines(R, H)}</g>`, at: A.at };
}
// shot 8: 90 px of him, from behind, on the ice: flat dark, moon edge. phase 1 = one step
export function walkFar(o) {
  const h = o.h ?? 90, s = h / 100, ph = (o.phase ?? 0) * Math.PI, sw = Math.sin(ph), cw = Math.cos(ph), T = ([x, y]) => [o.x + (x + 1.5 * sw) * s, o.y + (y - 1.6 * Math.abs(cw)) * s], w = Math.max(1.6, 0.02 * h);
  const lg = (sd) => { const v = sw * sd, l = Math.max(0, v) * 9; return `<path d="${path(tube([[sd * 6, -48], [sd * 8 + v * 1.5, -25 - l * 0.6], [sd * 7, -1 - l]].map(T), wid([5.4 * s, 4 * s, 3.2 * s])))}" fill="${M.dtrouD}"/>`; };
  const am = (sd) => `<path d="${path(tube([[sd * 13, -74], [sd * 19, -52], [sd * (16 + 2 * sw * sd), -26 + 4 * sw * sd]].map(T), wid([4.6 * s, 4 * s, 2.4 * s])))}" fill="${sd < 0 ? M.plD : mix(M.plD, E.ink, 0.35)}"/><circle cx="${f1(T([sd * (16 + 2 * sw * sd), -24 + 4 * sw * sd])[0])}" cy="${f1(T([0, -23 + 4 * sw * sd])[1])}" r="${f1(2.9 * s)}" fill="${M.dskin(1)[1]}"/>`;
  const body = path([[-14, -78], [-6, -88], [4, -90], [13, -82], [15, -66], [10, -44], [-9, -44], [-15, -62]].map(T)), hd = T([5, -88]);
  return `<ellipse cx="${f1(o.x)}" cy="${f1(o.y)}" rx="${f1(20 * s)}" ry="${f1(3 * s)}" fill="${E.ink}" opacity=".4"/>` + lg(-1) + lg(1) + am(1) + `<path d="${body}" fill="${M.plD}" stroke="${E.ink}" stroke-width="${f1(w)}"/><path d="${path([[-13, -77], [-6, -87], [4, -89], [7, -86], [-4, -82], [-10, -70]].map(T))}" fill="${M.pl}"/>` + am(-1) + `<ellipse cx="${f1(hd[0])}" cy="${f1(hd[1])}" rx="${f1(6 * s)}" ry="${f1(7 * s)}" fill="${M.hairS}"/><path d="M${f1(T([-3, -66])[0])} ${f1(T([0, -66])[1])}L${f1(T([1, -46])[0])} ${f1(T([0, -46])[1])}" stroke="${M.braceD}" stroke-width="${f1(1.6 * s)}"/>`;
}
// 10A: forearm + hand from behind the table, two tips on the pot
export function armPot(o) {
  const R = rig(1, [0, 0], { g: 2, ...o, x: 0, y: 0 }), f = o.from ?? [o.grip[0] + 1.0 * o.k, Math.min(-0.5 * o.k, o.grip[1] - 2.3 * o.k)], A = arm(R, { S: f, hand: { pose: "pinchPot", to: "open", u: 1 - (o.u ?? 1), grip: o.grip, ang: o.ang ?? ang(f, o.grip) / D + 12, side: o.side ?? 1 }, l: [1.2, 1.35], bend: o.bend ?? -1, bare: o.bare ?? 0.95, torn: 0.2, sw: [0.26, 0.245, 0.23, 0.22], patch: !!o.patch, owner: o.patch ? "dad.L" : "dad.R", edge: true, seed: 17, teeth: 4 });
  return { back: "", front: A.svg, hands: "", at: { ...A.at, handL: A.at.grip, handR: A.at.grip } };
}
// 22: the arm through the door. First the forearm slides in straight, then the elbow with the blue patch comes out of the dark and bends once.
export function longArm(o) {
  const g = o.g ?? 3, k = o.k, R = rig(1, [0, 0], { cold: o.rim ? mix(M.rim, E.iceRing, 0.85) : null, ...o, g, x: 0, y: 0 }), F = o.from, to = o.to, u = clamp(o.reach ?? 1), bend = o.bend ?? -1, dT = dist(F, to), l2 = (o.l?.[1] ?? 2.1) * k, l1 = Math.max(0.55 * dT, dT - l2 * 0.8), a = clamp((l1 * l1 + dT * dT - l2 * l2) / (2 * l1 * dT), -1, 1), aE = ang(F, to) + bend * Math.acos(a), E1 = [F[0] + Math.cos(aE) * l1, F[1] + Math.sin(aE) * l1];
  const p1 = ease(rng(0, 0.6, u)), p2 = ease(rng(0.38, 1, u)), a0 = ang(F, L2(E1, to, 0.45)), a1 = ang(E1, to), El = [F[0] + (E1[0] - F[0]) * p2 - Math.cos(a0) * (1 - p1) * l2 * 1.15, F[1] + (E1[1] - F[1]) * p2 - Math.sin(a0) * (1 - p1) * l2 * 1.15], da = Math.atan2(Math.sin(a1 - a0), Math.cos(a1 - a0)), wa = a0 + da * p2, G = [El[0] + Math.cos(wa) * l2, El[1] + Math.sin(wa) * l2];
  const h = o.hand ?? { pose: "open" }, back = 3.2 * k, dot = (El[0] - F[0]) * Math.cos(a0) + (El[1] - F[1]) * Math.sin(a0), S = (() => { const q = ang(F, El), w = ease(dot / (0.8 * k)), dir = a0 + Math.atan2(Math.sin(q - a0), Math.cos(q - a0)) * w, L = back + Math.max(0, dot); return [El[0] - Math.cos(dir) * L, El[1] - Math.sin(dir) * L]; })();   // while the elbow is still outside, the upper arm lies straight behind it
  // the RING hand (22B, 23): no elbow in the picture. The forearm runs from `from` (beyond the edge) in one softly bent line into the wrist; the torn sleeve covers only its far end
  if (h.ring) {
    const W = fingerRing({ nub: true, x: to[0], y: to[1], k, g, u: h.u, r: h.r, ang: h.ang, wristAng: h.wristAng, side: h.side ?? 1, scale: h.scale }).at.wrist, d = dist(F, W), n = [(W[0] - F[0]) / d, (W[1] - F[1]) / d], E2 = [F[0] - n[0] * 0.5 * k, F[1] - n[1] * 0.5 * k];
    const A = arm(R, { S: [E2[0] - n[0] * 2 * k, E2[1] - n[1] * 2 * k], E: E2, hand: { side: 1, nub: true, ...h, grip: to }, l: [2, 2], bow: o.bow ?? 0.12, bare: o.bare ?? 0.6 * d / k, torn: 0.26, sw: [0.25, 0.25, 0.235, 0.225], fw: [0.15, 0.135, 0.11, 0.09], split: 0.3, patch: true, nu: 3, teeth: 4, owner: "dad.L", edge: true, seed: 23 });
    return { back: "", under: A.under, front: A.sleeve + A.hand + A.split, hands: "", at: { ...A.at, handL: A.at.grip, handR: A.at.grip } };
  }
  // shoulder far out in the night: long fixed upper arm, so the plaid never stretches
  const A = arm(R, { S, E: El, hand: { ...h, grip: G, ang: h.ang ?? wa / D, side: h.side ?? 1 }, l: [3, 2], bare: o.bare ?? 1.15, torn: 0.26, sw: [0.25, 0.25, 0.235, 0.235], fw: [0.15, 0.14, 0.115, 0.095], patch: true, patchV: -0.02, nu: 3, teeth: 4, owner: "dad.L", edge: true, seed: 23 });
  let clip = "", s = A.svg; if (o.rect) { const [x0, y0, x1, y1] = o.rect, c = WL.uid("l"), n = [Math.cos(a0), Math.sin(a0)], p = [F[0] + n[0] * 4, F[1] + n[1] * 4], q = 4000, t = [-n[1], n[0]]; clip = `<clipPath id="${c}"><path d="M${f1(x0)} ${f1(y0)}H${f1(x1)}V${f1(y1)}H${f1(x0)}Z"/><path d="${poly([[p[0] + t[0] * q, p[1] + t[1] * q], [p[0] + t[0] * q + n[0] * q, p[1] + t[1] * q + n[1] * q], [p[0] - t[0] * q + n[0] * q, p[1] - t[1] * q + n[1] * q], [p[0] - t[0] * q, p[1] - t[1] * q]])}"/></clipPath>`; s = `<g clip-path="url(#${c})">${s}</g>`; }
  return { back: "", under: A.under, front: clip + s, hands: "", at: { ...A.at, handL: A.at.grip, handR: A.at.grip } };
}
const POSE = { kneelTable: atTable, measure: bent, lean: bent, lookBack: bent, crawl: lie, lie, giant, giantBust: giant, giantSink: giant, kneelMeasure: kneel, hug: kneel, doorLook: standBack, bust0: bust, bustBack: bust, doorOut: (p, st) => doorOut(st), walkFar: (p, st) => ({ back: "", front: walkFar(st), hands: "", under: "", at: {} }), armPot: (p, st) => armPot(st), longArm: (p, st) => longArm(st) };
export const DAD_POSES = Object.keys(POSE);
export function dadBody(pose, st) { const f = POSE[pose]; if (!f) throw new Error(`dadBody: no pose "${pose}" (have ${DAD_POSES.join(", ")})`); return f(pose, st); }
