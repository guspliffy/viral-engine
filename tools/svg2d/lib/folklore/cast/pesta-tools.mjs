// Pesta's two tools: THE BROOM (white birch bark, red cord, pitch-black twigs) and THE RAKE (old grey wood, SIX long teeth); the wrapped bundle and its empty cloth. A2, 24 Dec 2026.
// ============================== USAGE ==============================
//   import * as TL from "./folklore/cast/pesta-tools.mjs";     (colours from PE.M: call PE.mood() first, as everywhere)
// THE BROOM   TL.broom(pose, o) -> { svg, back, front, handle, twigsBack, twigsFront, cord, at }
//   pose   { end: [x, y], tips: [x, y] }   end = free end of the handle, tips = tips of the twigs (what PL.VIEWS.*.broom gives)   |   { mid: [x, y], l, rot }   rot 0 = twigs UP, 90 = twigs to the right, 180 = twigs down
//          (or the pose of turnBroom, which also carries foreshortening and the lag of the twigs)
//   o      { t: 0  sway: deg (the twigs lag behind; + = to the screen right when the twigs are up), spread: 0..1 (the twigs press apart on contact: ONLY in the one stroke of 22), dust: 0..1 (grey dust in the twigs and falling out of them, needs t),
//            rim: 1 (1 = light edge at the screen right, -1 = left, 0 = none), rimCol: M.rimC (ice blue; M.rimW = fire), big: false (close-ups from l 1300 up: THEFT, HANDS, TWIGS: real bark, single twigs), frost: 0..1, feather: 0 | 1 (one white grouse feather in the twigs), seed: 1 }
//   back = the handle, front = twigs + cord. A hand goes OVER the handle: svg, then the hand. TWIGS (24): twigsBack, then the girl's head, then twigsFront + cord (o.mass: 0 = no black mass between the twigs, you can look through).
//   at     { end, mid, cord, tips, grip(u) -> { x, y, ang, w } }   u 0 = handle end .. 0.62 = just under the cord; ang = deg of the axis from handle to twigs (0 = right, -90 = up); w = thickness of the handle there in px
// THE GESTURE   TL.turnBroom(u, { mid, l, floorY, side: 1, lean: 0, lean0: 0, hold: [0.28, 0.6] }) -> { pose, grips, pivot, gap }        const g = TL.turnBroom((t - t0) / TL.TURN, PL.VIEWS.DOOR_A.broom), b = TL.broom(g.pose, { t });
//   u      (t - t0) / TL.TURN (0.75 s). DO NOT clamp it: below 0 it stands on its handle, twigs up; from 1 on it stands dead still a hair (PL.BROOM.stop x l) above floorY and only the twigs swing on and come to rest.
//   side   1 = the twigs come round by the screen right, -1 = by the left (always towards the camera, bigger as they pass). lean = deg it leans at the end (the twigs still stop at the same height), lean0 = deg it leans while it is carried.
//   grips  two hands that hold it all the way: [{ x, y, ang, w }, ...] at hold[0], hold[1] (the hands turn with it). pivot = the point it turns round: ONE hand (Pesta's) holds there. To turn it back up: run u from 1 to 0.
// THE BUNDLE   TL.bundle({ end, tips } | { mid, l, rot }, { t, open: 0..1 (the first knot comes loose, a corner of the cloth falls back: red cord and black twigs under it), snow: 0..1, twig: 1 (the one black twig), rim, rimCol, seed }) -> { svg, at: { end, mid, tips, knot (the FIRST knot), twig (tip of the black twig), grip(u) } }
// THE CLOTH    TL.clothOpen({ x, y, w, sun: 0..1 }) -> { svg, at: { knot } }     the empty cloth on the floor, seen from slightly above, every rope undone; w = its width, x, y = its middle
// THE RAKE     TL.rake(place, o) -> { svg, at: { foot, top, head, neck, teeth: [[x, y] x n] (the tips), grip(u) } }    grip u 0 = foot .. 1 = top
//   o.view "front"    { foot, top }: carried, HEAD UP: foot = the round end on the floor, top = the middle of the head's beam, six teeth hang down from it.   o.w = width of the head (default 0.4 of the length)
//   o.view "planted"  { foot, top }: HEAD DOWN: foot = floor point under the middle of the teeth, top = free end of the shaft.   o.w, o.yaw 0..70 (head turned away), o.sink px (the teeth stand in dust / snow), o.ground "earth" | "snow": the points are gone in it, a small crumbled wall round every tooth; o.bite 0..1 how deep (0 = lifted)
//   o.view "down"     like planted, but the head is pulled flat over a floor or a table edge: teeth longer and leaning, o.pull -1..1 (which way it is dragged)
//   o.view "beam"     TEETH: place = PL.VIEWS.TEETH + { y: beam.y now }: very big, four teeth in the picture; o.light 0..1 (a line of firelight on the edges round the middle gap)
//   o.view "above"    ABOVE: place = { y (the beam now), x: [tooth x ...], w (thickness of a tooth) } , o.grooves = y where the dragging began (dark grooves in the dust from there to the teeth), o.t. Returns also floor (grooves + shadows: UNDER the girl) and svg (beam + teeth: OVER her)
//   o.view "shadow"   { foot, top }: flat one-colour shape for the wall, o.col, o.a, o.w
//   all: o.rim (1 | -1 | 0), o.rimCol, o.seed
import { M, E, n, lerp, clamp, hash, smoothPath, ink, uid } from "../../legend-pe-look.mjs";
import { BROOM } from "../../legend-pe-plan.mjs";
import { follow } from "../stock/life.mjs";
export const TURN = 0.75;
const R = Math.PI / 180, TAU = Math.PI * 2, r1 = (v) => Math.round(v * 10) / 10;
const pt = (p) => `${r1(p[0])},${r1(p[1])}`;
const poly = (a) => "M" + a.map(pt).join("L") + "Z";
const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const F = (d, fill, x = "") => `<path d="${d}" fill="${fill}"${x}/>`;
const S = (d, col, w, x = "") => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${r1(w)}" stroke-linecap="round" stroke-linejoin="round"${x}/>`;
const OUT = (d, w, fill = "none", x = "") => `<path d="${d}" fill="${fill}" stroke="${E.ink}" stroke-width="${r1(w)}" stroke-linejoin="round" stroke-linecap="round"${x}/>`;

// ---------------------------------------------------------------- a stick in space: P(u, p, q) = u along it (0..1), p px across it on screen (+ = right when the far end is up), q px towards the camera
function axis(pose) {
  let { end, tips, l } = pose;
  if (!end) { const a = (pose.rot ?? 0) * R, d = [Math.sin(a), -Math.cos(a)], [mx, my] = pose.mid; end = [mx - d[0] * l / 2, my - d[1] * l / 2]; tips = [mx + d[0] * l / 2, my + d[1] * l / 2]; }
  const dx = tips[0] - end[0], dy = tips[1] - end[1], D = Math.hypot(dx, dy) || 1, a = [dx / D, dy / D], N = [-a[1], a[0]], s0 = pose.sEnd ?? 1, s1 = pose.sTips ?? 1, f = pose.f ?? 0;
  l = l ?? D;
  const s = (u) => 1 / Math.max(0.05, lerp(1 / s0, 1 / s1, u));
  const C = (u) => { const w = lerp(1 / s0, 1 / s1, u); return [(end[0] * (1 - u) / s0 + tips[0] * u / s1) / w, (end[1] * (1 - u) / s0 + tips[1] * u / s1) / w]; };
  const P = (u, p = 0, q = 0) => { const c = C(u), k = s(u), o = -q * f; return [c[0] + (N[0] * p + a[0] * o) * k, c[1] + (N[1] * p + a[1] * o) * k]; };
  return { end, tips, l, D, a, N, s, P, f, ang: Math.atan2(dy, dx) / R };
}
// one thin blade from a to c by the control point b, w wide at its root
const blade = (a, b, c, w) => { const dx = c[0] - a[0], dy = c[1] - a[1], d = Math.hypot(dx, dy) || 1, x = -dy / d * w / 2, y = dx / d * w / 2; return `M${r1(a[0] + x)},${r1(a[1] + y)}Q${r1(b[0] + x * 0.8)},${r1(b[1] + y * 0.8)} ${pt(c)}Q${r1(b[0] - x * 0.8)},${r1(b[1] - y * 0.8)} ${r1(a[0] - x)},${r1(a[1] - y)}Z`; };

// ---------------------------------------------------------------- THE BROOM
const U0 = BROOM.cord[0], U1 = BROOM.cord[1];
const crook = (u, l) => l * (0.0055 * Math.sin(u * 8.2 + 0.6) + 0.003 * Math.sin(u * 19 + 2));   // the birch is a bough, not a turned stick
const hw = (u, l) => l * BROOM.wHandle / 2 * (0.92 + 0.16 * u + 0.05 * Math.sin(u * 23 + 1) + 0.04 * Math.sin(u * 51));
export function broom(pose, o = {}) {
  const A = axis(pose), { l, P, N, s } = A, seed = o.seed ?? 1, big = !!o.big, rim = o.rim ?? 1, rc = o.rimCol ?? M.rimC, sway = (o.sway ?? 0) + (pose.sway ?? 0), spread = clamp(o.spread ?? 0), t = o.t ?? 0, sw = Math.max(3, l * 0.0052);
  const H = (u, p = 0, q = 0) => P(u, p + crook(u, l), q), d = N[0] * (rim || 1), sg = d >= 0 ? 1 : -1, ad = Math.abs(d);   // light side in the broom's own frame; everything shrinks to nothing where it flips
  // handle
  const NH = big ? 26 : 15, UE = 0.70, side = (sgn, k = 1, u0 = 0, u1 = UE) => Array.from({ length: NH + 1 }, (_, i) => { const u = lerp(u0, u1, i / NH); return H(u, sgn * hw(u, l) * k); });
  const cap = [0.35, 0.7, 1].map((v) => H(-0.004 * Math.sin(v * Math.PI * 0.5), lerp(-1, 1, v) * hw(0, l) * 0.8)), HD = smoothPath([...side(-1), ...side(1).reverse(), ...cap.reverse()], true, 0.5), cid = uid("bh");
  let h = OUT(HD, sw * 2.1, M.bark, ` id="${cid}p"`) + `<clipPath id="${cid}"><use href="#${cid}p"/></clipPath><g clip-path="url(#${cid})">`;
  h += F(smoothPath([...side(-sg, 1.4), ...side(-sg, 1 - 0.72 * ad).map((p, i) => [p[0] + N[0] * sw * 0.5 * (hash(seed + i * 3) - 0.5), p[1] + N[1] * sw * 0.5 * (hash(seed + i * 5) - 0.5)]).reverse()], true, 0.5), M.barkD);
  if (rim) h += F(smoothPath([...side(sg, 1.4), ...side(sg, 1 - 0.2 * ad).reverse()], true, 0.5), rc, ` opacity=".7"`);
  // the black marks: lens cuts across the bark, some only from one side, wedge scars where twigs were
  const NM = big ? 46 : 21; let mk = "", fine = "", pink = "";
  for (let i = 0; i < NM; i++) { const u = (i + 0.2 + 0.6 * hash(seed + i * 1.7)) / NM * 0.66, w = hw(u, l), c = (hash(seed + i * 2.9) - 0.5) * 1.6 * w, hl = w * (0.3 + 0.75 * hash(seed + i * 4.1)), th = w * (0.07 + 0.13 * hash(seed + i * 5.3)) / (l * Math.max(0.3, 1 - Math.abs(A.f)));
    mk += "M" + pt(H(u, c - hl)) + "Q" + pt(H(u + th, c)) + " " + pt(H(u + th * 0.3, c + hl)) + "Q" + pt(H(u - th, c + hl * 0.2)) + " " + pt(H(u, c - hl)) + "Z"; }
  for (let i = 0; i < (big ? 5 : 4); i++) { const u = [0.07, 0.235, 0.41, 0.545, 0.33][i], w = hw(u, l), q = i % 2 ? 1 : -1, e = 0.017 + 0.007 * hash(i + seed); mk += "M" + pt(H(u - e, q * w * 1.1)) + "Q" + pt(H(u - e * 0.2, q * w * 0.3)) + " " + pt(H(u, -q * w * 0.15)) + "Q" + pt(H(u + e * 0.35, q * w * 0.4)) + " " + pt(H(u + e * 0.8, q * w * 1.1)) + "Z"; }
  if (big) for (let i = 0; i < 90; i++) { const u = 0.67 * hash(seed + i * 7.7), w = hw(u, l), c = (hash(seed + i * 3.3) - 0.5) * 2 * w, hl = w * (0.08 + 0.3 * hash(seed + i * 9.1)); fine += "M" + pt(H(u, c - hl)) + "L" + pt(H(u + 0.0006, c + hl)); }
  if (big) for (let i = 0; i < 9; i++) { const u = 0.03 + 0.62 * (i + hash(seed + i)) / 9, w = hw(u, l), q = i % 2 ? 1 : -1; pink += "M" + pt(H(u, q * w * 0.95)) + "Q" + pt(H(u + 0.012, q * w * 0.2)) + " " + pt(H(u + 0.03, q * w * 0.5)) + "Q" + pt(H(u + 0.02, q * w * 0.75)) + " " + pt(H(u, q * w * 0.95)) + "Z"; }
  h += (pink ? F(pink, M.rope, ` opacity=".4"`) : "") + (fine ? S(fine, M.barkD, Math.max(1.2, l * 0.0011)) : "") + F(mk, M.twig);
  h += F(poly([H(0.6, -hw(0.6, l) * 1.5), H(0.625, 0), H(0.6, hw(0.6, l) * 1.5), H(0.72, hw(0.7, l) * 1.5), H(0.72, -hw(0.7, l) * 1.5)]), M.barkD, ` opacity=".8"`) + `</g>`;
  // paper curls of the bark at the edge, and the cut end
  for (const [u, q, c] of [[0.135, 1, 1], [0.375, -1, 0.8], [0.5, 1, 0.65]]) { const w = hw(u, l), e = 0.03 * c; h += OUT(`M${pt(H(u, q * w * 0.72))}Q${pt(H(u + e * 0.5, q * w * 1.12))} ${pt(H(u + e, q * w * 1.42))}Q${pt(H(u + e * 1.12, q * w * 1.62))} ${pt(H(u + e * 0.86, q * w * 1.6))}Q${pt(H(u + e * 0.4, q * w * 1.3))} ${pt(H(u - e * 0.25, q * w * 0.98))}Z`, sw * 0.5, q === sg ? M.barkL : M.bark); }
  // twigs: each one lies on a cone round the axis (phi = where on it), so the bundle turns in space
  const wT = l * BROOM.wTips / 2 * (1 + 0.55 * spread), wC = l * BROOM.wCord / 2, ROOT = 0.715, tl = 1 - 0.018 * spread;
  const cone = (v, k) => lerp(wC * 0.72, wT, Math.pow(v, 0.72 - 0.2 * spread)) * k, off = (u) => (u - ROOT) * l * Math.tan(clamp(sway, -55, 55) * R) * (0.45 + 0.55 * (u - ROOT) / (1 - ROOT));
  const T = (v, phi, k, uT = tl, j = 0) => { const u = lerp(ROOT, uT, v), r = cone(v, k); return P(u, r * Math.cos(phi) + j + off(u) + crook(0.7, l), r * Math.sin(phi)); };
  const NT = o.twigs ?? (big ? 88 : 46), g = [[], [], []], hi = [], rm = [], r2 = []; 
  for (let i = 0; i < NT; i++) {
    const phi = TAU * ((i * 0.618034 + 0.13 * hash(seed + i)) % 1), k = Math.sqrt((i + 0.5) / NT) * (0.94 + 0.12 * hash(seed + i * 3.1)), uT = i % 11 === 4 ? tl : tl - 0.012 - 0.085 * hash(seed + i * 2.3) - 0.03 * k * k, z = Math.sin(phi), j = l * 0.012 * (hash(seed + i * 4.7) - 0.5), w = l * (big ? 0.0062 : 0.0085) * (0.75 + 0.5 * hash(seed + i * 5.9)) * s(0.85);
    const a = T(0, phi, k), b = T(0.55, phi, k, uT, j * 1.6), c = T(1, phi, k, uT, j), G = g[z < -0.3 ? 0 : z < 0.35 ? 1 : 2];
    G.push(blade(a, [2 * b[0] - (a[0] + c[0]) / 2, 2 * b[1] - (a[1] + c[1]) / 2], c, w));
    for (let q = 0; q < (big ? 3 : 2); q++) { const v = 0.42 + 0.2 * q + 0.14 * hash(seed + i * 6.1 + q), u2 = lerp(ROOT, uT, Math.min(1, v + 0.3 + 0.1 * hash(seed + i + q))), e = (hash(seed + i * 8.3 + q * 5) - 0.5) * l * 0.075, p0 = T(v, phi, k, uT, j * 1.5 * Math.sin(v * Math.PI)), vv = (u2 - ROOT) / (1 - ROOT), p1 = P(Math.min(u2, tl - 0.03 * hash(seed + i * 9 + q)), cone(vv, k) * Math.cos(phi) + e + off(u2) + crook(0.7, l), cone(vv, k) * z); G.push(blade(p0, [(p0[0] + p1[0]) / 2 + N[0] * e * 0.22, (p0[1] + p1[1]) / 2 + N[1] * e * 0.22], p1, w * 0.62)); }
    if (z > 0.1 && i % (big ? 1 : 2) === 0) hi.push(blade(T(0.03, phi, k), T(0.4, phi, k * 1.02, uT, j * 1.3), T(0.62 + 0.3 * hash(i + seed), phi, k, uT, j * 1.5), w * 0.5));
    if (rim && Math.cos(phi) * sg > 0.62 && k > 0.62 && ad > 0.2 && i % 3) rm.push(blade(T(0.28 + 0.2 * hash(i), phi, k), T(0.6, phi, k * 1.03, uT, j * 1.6), T(0.95, phi, k, uT, j), w * 0.42 * ad)); if (rim && z > -0.2 && Math.cos(phi) * sg < -0.45 && k > 0.55 && ad > 0.2 && i % 2) r2.push(blade(T(0.4 + 0.2 * hash(i), phi, k), T(0.7, phi, k * 1.02, uT, j * 1.5), T(0.97, phi, k, uT, j), w * 0.34 * ad));
  }
  const NB = 13, mass = [];
  for (let i = 0; i <= 6; i++) mass.push(T(i / 6 * 0.8, Math.PI, 0.9, 0.965));
  for (let i = 1; i < NB; i++) { const p = Math.PI * (1 + i / NB); mass.push(T(0.8 + (i % 2 ? 0.1 : -0.03) + 0.05 * hash(seed + i), p, 0.9 * (A.f >= 0 ? 1 : -1) * (A.f >= 0 ? 1 : 1), 0.965)); }
  for (let i = 6; i >= 0; i--) mass.push(T(i / 6 * 0.8, 0, 0.9, 0.965));
  const ms = o.mass ?? 1, tw2 = l * 0.0022, back = (ms ? OUT(smoothPath(mass, true, 0.35), sw * 1.2, M.twigD, ms < 1 ? ` opacity="${ms}"` : "") : "") + F(g[0].join(""), M.twigD, ` stroke="${M.twigD}" stroke-width="${r1(tw2)}"`) + F(g[1].join(""), M.twig, ` stroke="${E.ink}" stroke-width="${r1(tw2)}"`);
  let front = F(g[2].join(""), M.twig, ` stroke="${E.ink}" stroke-width="${r1(tw2 * 0.8)}"`) + F(hi.join(""), M.twigL) + (rm.length ? F(rm.join(""), rc, ` opacity=".8"`) : "") + (r2.length ? F(r2.join(""), rc, ` opacity=".4"`) : "");
  // the short ends that stick out over the binding, round the handle
  let st = ""; for (let i = 0; i < 15; i++) { const q = (i / 14 - 0.5) * 2, u = U0 - 0.012 - 0.03 * hash(seed + i * 3.7), p = q * wC * 0.9; st += blade(P(U0 + 0.02, p * 0.92, 0), P((u + U0) / 2, p * 1.04, 0), P(u, p * 1.16 + l * 0.006 * (hash(seed + i) - 0.5), 0), l * 0.0085); }
  // the cord: six wound turns, each its own band, one crosses, the knot and two ends in front
  let c = ""; const rB = (u) => wC * (0.94 + 0.1 * Math.sin((u - U0) / (U1 - U0) * Math.PI)), NC = 6, bulge = l * 0.012, cr = crook(0.7, l), CP = (u, q, dy = 0) => { const b = Math.cos(q * Math.PI / 2) * (bulge + 0.6 * wC * A.f) / l; return P(u + b + dy, q * rB(u) * 1.02 + cr, 0); };
  c += F(smoothPath([...[-1, -0.5, 0, 0.5, 1].map((q) => CP(U0 - 0.004, q)), ...[1, 0.5, 0, -0.5, -1].map((q) => CP(U1 + 0.004, q))], true, 0.5), E.ink, ` stroke="${E.ink}" stroke-width="${r1(sw * 1.5)}" stroke-linejoin="round"`);
  for (let i = 0; i < NC; i++) { const u = lerp(U0, U1, (i + 0.5) / NC), tl2 = (i % 2 ? 0.004 : -0.003), th = (U1 - U0) / NC * 0.86, line = [-1, -0.5, 0, 0.5, 1].map((q) => CP(u, q, q * tl2)); c += S(smoothPath(line, false), M.cordD, th * l * s(u)) + S(smoothPath(line.map((p, k) => { const x = CP(u, [-1, -0.5, 0, 0.5, 1][k] * 0.86 + 0.1 * d, [-1, -0.5, 0, 0.5, 1][k] * tl2 - th * 0.12); return x; }), false), M.cord, th * l * 0.62 * s(u)); }
  const kn = CP((U0 + U1) / 2, -0.18 * sg), ks = l * 0.0125 * s(0.7), loose = (e, len, seed2) => { const g2 = 26 * Math.sin(t * 1.7 + seed2) * 0.12 + sway * 0.3; const a2 = (90 + e + g2) * R; const p1 = [kn[0] + Math.cos(a2) * len * 0.55 + e * 0.05 * ks, kn[1] + Math.sin(a2) * len * 0.5], p2 = [kn[0] + Math.cos(a2 - e * 0.012) * len, kn[1] + Math.sin(a2) * len]; const q = `M${pt(kn)}Q${pt(p1)} ${pt(p2)}`; return S(q, E.ink, ks * 0.98) + S(q, M.cord, ks * 0.52); };
  c += loose(34, l * 0.062, 1) + loose(-26, l * 0.05, 3) + OUT(smoothPath([[-1.1, -0.3], [-0.2, -0.95], [0.9, -0.7], [1.15, 0.2], [0.3, 0.95], [-0.8, 0.7]].map(([x, y]) => [kn[0] + x * ks, kn[1] + y * ks])), sw * 0.8, M.cord) + S(`M${r1(kn[0] - ks * 0.5)},${r1(kn[1] + ks * 0.35)}Q${r1(kn[0])},${r1(kn[1] - ks * 0.1)} ${r1(kn[0] + ks * 0.6)},${r1(kn[1] - ks * 0.35)}`, M.cordD, ks * 0.26);
  // dust and frost
  let du = ""; const dust = clamp(o.dust ?? 0);
  if (dust) { let a = "", b2 = ""; const N2 = big ? 70 : 34; for (let i = 0; i < N2 * dust; i++) { const v = hash(seed + i * 2.1), phi = TAU * hash(seed + i * 3.7), p = T(0.1 + 0.85 * v, phi, 0.95, 0.98), z = l * (0.0016 + 0.0034 * hash(i)) * (big ? 0.8 : 1), ph = (t * (0.35 + 0.3 * hash(i * 5)) + hash(i * 9)) % 1; if (i % 3) a += `M${pt(p)}l${r1(z)},${r1(-z)}`; else { const y = p[1] + ph * ph * l * 0.3, x = p[0] + Math.sin(ph * 5 + i) * l * 0.012, q = z * 1.7 * (1 - ph * 0.8); b2 += `M${r1(x - q)},${r1(y)}q${r1(q)},${r1(-q)} ${r1(2 * q)},0q${r1(-q)},${r1(q)} ${r1(-2 * q)},0Z`; } } du = S(a, M.ashL, l * 0.0024, ` opacity=".7"`) + F(b2, M.ash, ` opacity=".85"`); }
  const fr = clamp(o.frost ?? 0); if (fr) { let a = ""; for (let i = 0; i < 40 * fr; i++) { const p = T(0.2 + 0.78 * hash(seed + i * 4.9), Math.PI * hash(seed + i * 1.3), 0.98, 0.99), z = l * 0.0035 * (0.5 + hash(i)); a += `M${r1(p[0] - z)},${r1(p[1])}h${r1(2 * z)}M${r1(p[0])},${r1(p[1] - z)}v${r1(2 * z)}`; } front += S(a, M.snowL, l * 0.0011, ` opacity=".9"`); }
  if (o.feather) front += feather(T(0.62, 0.9, 0.6, 0.98), l * 0.085, A.ang + 28 + sway * 0.5 + 3 * Math.sin(t * 2.1), sw);
  const grip = (u) => { const p = H(u), q = H(u + 0.01), w = 2 * hw(u, l) * s(u); return { x: p[0], y: p[1], ang: Math.atan2(q[1] - p[1], q[0] - p[0]) / R, w }; };
  const F1 = st ? OUT(st, sw * 0.5, M.twig) : "", C = `<g>${F1}${c}</g>`, tb = `<g>${back}</g>`, tf = `<g>${front}</g>`;
  return { handle: `<g>${h}</g>`, twigsBack: tb, twigsFront: tf, cord: C, back: `<g>${h}</g>`, front: tb + tf + C + du, svg: `<g>${h}</g>` + tb + tf + C + du, at: { end: A.end, mid: H(0.5), cord: H((U0 + U1) / 2), tips: A.tips, grip, l } };
}
function feather(p, z, ang, sw) { const Q = (u, v) => { const a = ang * R; return [p[0] + (Math.cos(a) * u - Math.sin(a) * v) * z, p[1] + (Math.sin(a) * u + Math.cos(a) * v) * z]; }; return OUT(smoothPath([Q(0, 0), Q(0.25, -0.13), Q(0.6, -0.17), Q(1, -0.02), Q(0.72, 0.1), Q(0.6, 0.06), Q(0.52, 0.13), Q(0.2, 0.09)]), Math.max(2, sw * 0.6), M.feather) + S(`M${pt(Q(-0.12, 0.02))}Q${pt(Q(0.4, -0.05))} ${pt(Q(0.9, -0.03))}`, M.featherD, Math.max(1.5, sw * 0.4)); }

// ---------------------------------------------------------------- THE GESTURE
const LIFT = 0.075, turnAt = (u) => { const v = clamp((u - 0.12) / 0.7); return 180 * (v * v * (3 - 2 * v) * 0.6 + 0.4 * (1 - Math.pow(1 - v, 2.2))); };
export function turnBroom(u, o) {
  const l = o.l, side = o.side ?? 1, lean = o.lean ?? 0, th = turnAt(u) * R, near = 1.2, x = Math.sin(th) * Math.cos(near) * side, y = -Math.cos(th), z = Math.sin(th) * Math.sin(near);
  const up = u <= 0 ? 0 : u < 0.2 ? ease(u / 0.2) : u < 0.74 ? 1 : 1 - Math.pow(clamp((u - 0.74) / 0.26), 1.5), my = o.floorY - l / 2 - l * BROOM.stop * clamp((u - 0.2) / 0.5) - l * LIFT * up, mx = (o.mid?.[0] ?? o.x);
  const e = (lean * clamp(u) + (o.lean0 ?? 0) * (1 - ease(u / 0.55))) * R, dx = x * Math.cos(e) - y * Math.sin(e), dy = x * Math.sin(e) + y * Math.cos(e), D = 1.4, sT = D / (D - z * 0.5), sE = D / (D + z * 0.5), pose = { end: [mx - dx * l / 2 * sE, my - dy * l / 2 * sE], tips: [mx + dx * l / 2 * sT, my + dy * l / 2 * sT], l, sEnd: sE, sTips: sT, f: z };
  const lag = follow((q) => turnAt(q / TURN), u * TURN, { hz: 2.3, damp: 0.2 }) - turnAt(u);   // the twigs are late, swing past and come to rest
  pose.sway = clamp(lag * 0.42, -26, 26) * side;
  const A = axis(pose), g = (v) => { const p = A.P(v, crook(v, l)), w = 2 * hw(v, l) * A.s(v); return { x: p[0], y: p[1], ang: A.ang, w }; };
  return { pose, grips: (o.hold ?? [0.28, 0.6]).map(g), pivot: g(0.5), gap: BROOM.stop * l, deg: turnAt(u) };
}

// ---------------------------------------------------------------- THE BUNDLE
export function bundle(pose, o = {}) {
  const A = axis(pose), { l, P, N, a } = A, seed = o.seed ?? 3, open = clamp(o.open ?? 0), rim = o.rim ?? 1, rc = o.rimCol ?? M.rimC, sw = Math.max(3.2, l * 0.0062), d = N[0] * (rim || 1), sg = d >= 0 ? 1 : -1, t = o.t ?? 0;
  const KN = [0.09, 0.235, 0.385, 0.525, 0.645, 0.76, 0.9], prof = (u) => { const b = u < 0.6 ? lerp(0.036, 0.046, u / 0.6) : lerp(0.046, 0.112, Math.pow(clamp((u - 0.6) / 0.27), 1.2)) * (u > 0.93 ? lerp(1, 0.72, (u - 0.93) / 0.07) : 1); let pinch = 1; for (const q of KN) pinch -= 0.24 * Math.exp(-Math.pow((u - q) / 0.016, 2)); return l * b * pinch; };
  const NP = 40, sd = (g, k = 1) => Array.from({ length: NP + 1 }, (_, i) => { const u = i / NP; return P(u, g * k * (prof(u) + l * 0.005 * (hash(seed + i * 1.9 + g) - 0.5))); }), L1 = sd(-1), R1 = sd(1), D = smoothPath([...L1, P(1.008, -l * 0.03), P(1.0, l * 0.02), ...R1.reverse(), P(-0.006, l * 0.012), P(-0.008, -l * 0.016)], true, 0.5), id = uid("bu");
  const tip = P(1.075, l * 0.075 * -sg, 0), tw = P(0.95, 0), mid = P(1.02, l * 0.02 * -sg);
  let s = ""; if (o.twig !== 0) { const f1 = P(1.045, l * 0.012 * -sg), k = P(1.03, l * 0.035 * -sg); s += OUT(blade(tw, mid, tip, l * 0.014) + blade(k, P(1.045, l * 0.03 * -sg), f1, l * 0.009) + blade(P(1.05, l * 0.055 * -sg), P(1.065, l * 0.05 * -sg), P(1.085, l * 0.045 * -sg), l * 0.007), sw * 0.5, M.twig); }
  s += `<clipPath id="${id}"><path d="${D}"/></clipPath>` + OUT(D, sw * 2, M.cloth) + `<g clip-path="url(#${id})">`;
  s += F(smoothPath([...sd(-sg, 1.4), ...sd(-sg, 0.18).map((p, i) => [p[0] + N[0] * l * 0.012 * Math.sin(i * 1.3), p[1] + N[1] * l * 0.012 * Math.sin(i * 1.3)]).reverse()], true, 0.5), M.clothD);
  let fo = "", li = ""; for (let i = 0; i < 26; i++) { const u = (i + 0.4) / 26, w = prof(u), q = hash(seed + i * 3) - 0.5, u2 = u + 0.03 + 0.02 * hash(i); fo += blade(P(u, -w * 1.05), P((u + u2) / 2 + 0.014, -w * 0.1 + q * w), P(u2, w * (0.4 + 0.5 * hash(i * 7))), l * 0.005); if (i % 2) li += blade(P(u + 0.008, sg * w * 0.95), P(u + 0.018, sg * w * 0.5), P(u2 + 0.006, sg * w * (0.05 + 0.2 * q)), l * 0.009); }
  s += F(li, M.clothL, ` opacity=".85"`) + F(fo, E.ink, ` opacity=".62"`) + (rim ? S(smoothPath(sd(sg, 0.96), false), rc, sw * 1.3, ` opacity=".8"`) : "") + `</g>`;
  // the corner that falls back from the first knot: black twigs and the red cord under it
  const kU = 0.76, kP = P(kU, l * 0.022 * -sg);
  if (open > 0.02) { const e = ease(open), w = prof(0.82) * 1.02, hole = smoothPath([P(0.70, 0), P(0.735, -w * 0.62 * e), P(0.82, -w * 0.85 * e), P(0.89, -w * 0.35 * e), P(0.885, w * 0.5 * e), P(0.80, w * 0.78 * e), P(0.725, w * 0.45 * e)]), hid = uid("bo"), B = broom({ end: P(0), tips: P(1) }, { twigs: 26, rim: 0, t }); s += `<clipPath id="${hid}"><path d="${hole}"/></clipPath><g clip-path="url(#${hid})"><path d="${hole}" fill="${M.twigD}"/>${B.front}</g>` + OUT(hole, sw * 0.9);
    const fl = [P(0.725, sg * w * 0.45 * e), P(0.80, sg * w * 0.78 * e), P(0.885, sg * w * 0.5 * e)], g = l * 0.09 * e, drop = fl.map((p, i) => [p[0] + N[0] * sg * g * [0.5, 1.1, 0.7][i], p[1] + N[1] * sg * g * [0.5, 1.1, 0.7][i] + g * 0.55]); s += OUT(smoothPath([...fl, ...drop.reverse()], true, 0.5), sw, M.clothL); }
  // ropes: two turns and a knot each, ends hang; the first one comes loose
  KN.forEach((q, i) => { if (q === kU && open > 0.02) return; s += rope(q, i, 0); });
  if (open > 0.02) s += rope(kU, 5, ease(open));
  function rope(q, i, e) { const w = prof(q) * (1.06 + 0.5 * e), z = l * 0.0125, bow = [-1, -0.5, 0, 0.5, 1], T1 = (du, tilt) => smoothPath(bow.map((k) => { const p = P(q + du + tilt * k + 0.012 * Math.cos(k * 1.5) - 0.0, k * w); return [p[0], p[1] + e * l * 0.03 * Math.cos(k * 1.5)]; }), false); let r = ""; for (const [du, tilt] of [[-0.007, 0.007], [0.008, -0.004]]) { const L = T1(du, tilt); r += S(L, E.ink, z * 1.55) + S(L, M.ropeD, z) + S(L, M.rope, z * 0.6, ` stroke-dasharray="${r1(z * 0.9)} ${r1(z * 0.4)}"`); }
    const c = P(q + 0.012, (i % 2 ? 0.3 : -0.25) * w + (q === kU ? 0 : 0)), k = q === kU ? [kP[0], kP[1] + e * l * 0.02] : c, zz = z * (q === kU ? 1.45 : 1.1); for (const g of [-1, 1]) { const len = l * (0.045 + 0.02 * hash(i + g)) * (1 + 1.1 * e), sx = g * len * (0.45 + 0.35 * e) + a[0] * 0, p2 = [k[0] + sx, k[1] + len], q1 = `M${pt(k)}Q${r1(k[0] + sx * 1.15)},${r1(k[1] + len * 0.2)} ${pt(p2)}`; r += S(q1, E.ink, z * 1.2) + S(q1, M.rope, z * 0.66) + S(`M${pt(p2)}l${r1(-z * 0.5)},${r1(z)}M${pt(p2)}l${r1(z * 0.4)},${r1(z * 1.1)}`, M.rope, z * 0.35); }
    if (e < 0.75) r += OUT(smoothPath([[-1.1, -0.2], [-0.3, -0.95], [0.8, -0.75], [1.2, 0.15], [0.4, 0.95], [-0.7, 0.8]].map(([x, y]) => [k[0] + x * zz * (1 + 0.5 * e), k[1] + y * zz])), sw * 0.8, M.rope) + S(`M${r1(k[0] - zz * 0.6)},${r1(k[1] + zz * 0.3)}Q${r1(k[0])},${r1(k[1] - zz * 0.3)} ${r1(k[0] + zz * 0.6)},${r1(k[1] - zz * 0.25)}`, M.ropeD, zz * 0.3); return r; }
  const sn = clamp(o.snow ?? 0); if (sn) { let q = ""; for (let i = 0; i < 9; i++) { const u = 0.06 + i * 0.105, w = prof(u); if (hash(seed + i * 11) > sn) continue; const e = 0.05, up = a[0] < 0 ? 1 : -1; q += smoothPath([P(u - e, up * w * 0.8), P(u - e * 0.4, up * w * 1.25), P(u + e * 0.5, up * w * 1.2), P(u + e, up * w * 0.8), P(u + e * 0.4, up * w * 0.55), P(u - e * 0.3, up * w * 0.62)]); } s += OUT(q, sw * 0.6, M.snowL); }
  return { svg: `<g>${s}</g>`, at: { end: A.end, mid: P(0.5), tips: A.tips, knot: kP, twig: tip, l, grip: (u) => { const p = P(u); return { x: p[0], y: p[1], ang: A.ang, w: 2 * prof(u) }; } } };
}
export function clothOpen(o) {
  const { x, y, w } = o, seed = o.seed ?? 5, h = w * 0.54, sw = Math.max(3.5, w * 0.007), q = (u, v) => [x + u * w / 2 * (1 + 0.13 * v) + w * 0.012 * Math.sin(v * 9 + u * 4), y + v * h / 2], id = uid("co");
  // thrown open: torn corners, deep soft folds that still run the way the ropes held them, and in the middle the long hollow where it lay
  const E0 = [[-0.9, -0.55], [-0.72, -0.86], [-0.42, -0.72], [-0.12, -0.98], [0.16, -0.8], [0.44, -0.94], [0.74, -0.7], [1.02, -0.78], [0.9, -0.36], [1.0, -0.02], [0.88, 0.3], [1.0, 0.72], [0.7, 0.94], [0.42, 0.74], [0.12, 1.0], [-0.2, 0.82], [-0.5, 0.98], [-0.78, 0.76], [-1.0, 0.6], [-0.86, 0.2], [-1.04, -0.12]].map(([u, v]) => q(u, v)), D = smoothPath(E0, true, 0.75), W = (a, b, c, z) => { const dx = c[0] - a[0], dy = c[1] - a[1], l = Math.hypot(dx, dy) || 1, X = -dy / l * z, Y = dx / l * z; return `M${pt(a)}Q${r1(b[0] + X)},${r1(b[1] + Y)} ${pt(c)}Q${r1(b[0] - X * 0.4)},${r1(b[1] - Y * 0.4)} ${pt(a)}Z`; };
  let s = F(smoothPath(E0.map((p) => [p[0] + w * 0.012, p[1] + w * 0.022]), true, 0.75), E.ink, ` opacity=".35"`) + `<clipPath id="${id}"><path d="${D}"/></clipPath>` + OUT(D, sw * 2, M.cloth) + `<g clip-path="url(#${id})">`;
  s += F(smoothPath([q(-0.84, 0.06), q(-0.4, -0.14), q(0.1, -0.22), q(0.55, -0.42), q(0.88, -0.3), q(0.84, 0.12), q(0.5, 0.2), q(0, 0.16), q(-0.5, 0.26), q(-0.82, 0.24)]), M.clothD);
  let d1 = "", l1 = "", d2 = ""; for (let i = 0; i < 17; i++) { const top = i % 2, u = -0.88 + i * 0.11 + 0.05 * (hash(seed + i) - 0.5), v0 = top ? -1 : 1, v1 = (top ? -1 : 1) * (0.12 + 0.3 * hash(seed + i * 3)), e = 0.2 * (hash(seed + i * 5) - 0.5), z = w * (0.014 + 0.022 * hash(seed + i * 7)); d1 += W(q(u, v0 * 1.05), q(u + e, (v0 + v1) / 2), q(u + e * 0.4 + 0.05, v1), z); l1 += W(q(u + 0.035, v0), q(u + e + 0.045, (v0 + v1) / 2), q(u + e * 0.4 + 0.08, v1 * 1.2), z * 0.55); }
  for (const [u0, v0, um, vm, u1, v1, z] of [[-0.86, 0.04, -0.2, -0.24, 0.5, -0.4, 0.02], [0.86, 0.14, 0.2, 0.28, -0.6, 0.3, 0.018], [-0.55, 0.02, 0, 0.06, 0.62, -0.08, 0.016]]) d2 += W(q(u0, v0), q(um, vm), q(u1, v1), w * z);
  s += F(d1, M.clothD) + F(l1, M.clothL, ` opacity=".9"`) + F(d2, E.ink, ` opacity=".55"`) + `</g>`;
  s += OUT(smoothPath([q(1.02, -0.78), q(0.8, -0.62), q(0.66, -0.44), q(0.84, -0.4), q(0.93, -0.5)]), sw * 0.9, M.clothL) + OUT(smoothPath([q(-1.0, 0.6), q(-0.8, 0.52), q(-0.66, 0.3), q(-0.82, 0.34), q(-0.92, 0.44)]), sw * 0.9, M.clothL);
  // every rope undone: loose, with a kink where the knot was, not one of them closed
  let r = ""; const z = w * 0.017; for (let i = 0; i < 6; i++) { const u = -0.8 + i * 0.31 + 0.07 * (hash(seed + i * 9) - 0.5), k = hash(seed + i * 4.3), m = (hash(seed + i * 6.1) - 0.5) * 0.36, a = q(u - 0.05 + 0.1 * k, -0.95 + 0.35 * k), b = q(u + m, -0.42 + 0.2 * k), c = q(u - 0.05 - m * 0.3, 0.1 - 0.25 * k), e = q(u - m * 0.8, 0.45), f = q(u + 0.02 + 0.22 * (k - 0.5), 0.95 + 0.2 * k), L = smoothPath([a, b, c, [c[0] + z * 1.6, c[1] + z * 1.2], e, f], false, 0.6); r += S(L, E.ink, z * 1.5) + S(L, M.ropeD, z * 0.95) + S(L, M.rope, z * 0.6, ` stroke-dasharray="${r1(z * 0.9)} ${r1(z * 0.35)}"`); for (const p of [a, f]) r += S(`M${pt(p)}l${r1(z)},${r1((p === a ? -1 : 1) * z)}M${pt(p)}l${r1(-z * 0.8)},${r1((p === a ? -1 : 1) * z * 1.1)}`, M.rope, z * 0.35); }
  const b0 = q(0.42, 0.2), b1 = q(0.63, 0.1); s += r + OUT(blade(b0, q(0.52, 0.22), b1, w * 0.012), sw * 0.4, M.twig);
  if (o.sun) s += F(poly([q(-0.3, -0.9), q(0.35, -0.9), q(0.75, 0.9), q(-0.1, 0.9)]), M.lit, ` opacity="${r1(0.22 * o.sun)}" clip-path="url(#${id})"`);
  return { svg: `<g>${s}</g>`, at: { knot: q(0.4, -0.02) } };
}

// ---------------------------------------------------------------- THE RAKE
export function rake(place, o = {}) {
  const v = o.view ?? "front"; if (v === "beam") return rakeBeam(place, o); if (v === "above") return rakeAbove(place, o);
  const headUp = v === "front" || (v === "shadow" && !o.down), { foot, top } = place, L0 = Math.hypot(top[0] - foot[0], top[1] - foot[1]), w = o.w ?? L0 * 0.4, seed = o.seed ?? 2, rim = o.rim ?? 1, rc = o.rimCol ?? M.rimC, sw = Math.max(3, w * 0.014), yaw = Math.cos((o.yaw ?? 0) * R), pull = o.pull ?? 0;
  const tooth = w * (v === "down" ? 0.3 : o.ground ? 0.34 : 0.25), bar = w * 0.062, D0 = [(top[0] - foot[0]) / L0, (top[1] - foot[1]) / L0];
  // the head stands level on the floor when it is planted, square to the shaft when it is carried
  const dn = headUp ? [-D0[0], -D0[1]] : [0, 1], ac = headUp ? [-D0[1], D0[0]] : [1, 0], sk0 = o.ground && v === "planted" ? tooth * 0.24 * clamp(o.bite ?? 1) : 0, hc = headUp ? top : [foot[0], foot[1] - tooth - bar * 0.4 + (o.sink ?? 0) + sk0], HP = (x, y) => [hc[0] + ac[0] * x * yaw + dn[0] * y, hc[1] + ac[1] * x * yaw + dn[1] * y];
  const neck = headUp ? HP(0, w * 0.42) : [hc[0] + D0[0] * w * 0.36, hc[1] + D0[1] * w * 0.36], tail = headUp ? foot : top, flat = v === "shadow", col = o.col ?? E.ink;
  const stick = (a, b, wa, wb, sd, bend = 0) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, N = [-dy / l, dx / l], K = Math.max(4, Math.round(l / 90)), e = (g, k) => Array.from({ length: K + 1 }, (_, i) => { const u = i / K, ww = lerp(wa, wb, u) / 2 * (1 + 0.14 * (hash(sd + i * 3) - 0.5)), c = bend * Math.sin(u * Math.PI) + wa * 0.1 * Math.sin(u * 9 + sd); return [a[0] + dx * u + N[0] * (c + g * ww * k), a[1] + dy * u + N[1] * (c + g * ww * k)]; }); return { d: smoothPath([...e(-1, 1), ...e(1, 1).reverse()], true, 0.5), e, N, l }; };
  const wood = (a, b, wa, wb, sd, bend = 0) => { const z = stick(a, b, wa, wb, sd, bend); if (flat) return F(z.d, col); const g = z.N[0] * (rim || 1) >= 0 ? 1 : -1, id = uid("rk"); let gr = ""; for (let i = 0; i < Math.min(9, 2 + z.l / 130); i++) { const u = hash(sd + i * 5) * 0.8, u2 = u + 0.08 + 0.12 * hash(sd + i), c = (hash(sd + i * 7) - 0.5) * wa * 0.6, p = (q, k) => [lerp(a[0], b[0], q) + z.N[0] * (c + k), lerp(a[1], b[1], q) + z.N[1] * (c + k)]; gr += `M${pt(p(u, 0))}Q${pt(p((u + u2) / 2, wa * 0.1))} ${pt(p(u2, 0))}`; }
    return OUT(z.d, sw * 2, M.rake, ` id="${id}p"`) + `<clipPath id="${id}"><use href="#${id}p"/></clipPath><g clip-path="url(#${id})">` + F(smoothPath([...z.e(-g, 1.5), ...z.e(-g, 0.1).reverse()], true, 0.5), M.rakeD) + S(gr, M.rakeD, sw * 0.55) + F(smoothPath([...z.e(g, 0.75), ...z.e(g, 0.42).reverse()], true, 0.5), M.rakeL, ` opacity=".8"`) + (rim ? F(smoothPath([...z.e(g, 1.5), ...z.e(g, 0.76).reverse()], true, 0.5), rc, ` opacity=".7"`) : "") + `</g>`; };
  let s = "", mound = ""; const wS = w * 0.058, teeth = [];
  let tt = ""; for (let i = 0; i < 6; i++) { const x = (i / 5 - 0.5) * w * 0.9, j = (hash(seed + i * 3) - 0.5) * w * 0.012, lean = pull * w * 0.05, tp = HP(x + j + lean, bar * 0.4 + tooth * (0.97 + 0.03 * hash(seed + i))), a = HP(x - w * 0.021, 0), b = HP(x + w * 0.021, 0), m1 = HP(x - w * 0.02 + lean * 0.4, tooth * 0.6), m2 = HP(x + w * 0.017 + lean * 0.4, tooth * 0.62); teeth.push(tp); const d = `M${pt(a)}Q${pt(m1)} ${pt(tp)}Q${pt(m2)} ${pt(b)}Z`; tt += flat ? F(d, col) : OUT(d, sw * 1.5, M.rakeL) + F(`M${pt(HP(x - 0.021 * w * 0.9 * (rim || 1), 0))}Q${pt(HP(x - 0.016 * w * (rim || 1) + lean * 0.4, tooth * 0.6))} ${pt(tp)}L${pt(HP(x, 0))}Z`, M.rakeD); }
  // planted with a ground: the points are gone in the earth or snow; a small crumbled wall round every tooth
  if (o.ground && v === "planted") { const sn = o.ground === "snow", gy = foot[1], bt = clamp(o.bite ?? 1), id = uid("rt"), cD = sn ? M.snowD : M.earthD, cL = sn ? M.snowL : M.earthL; let hD = "", hL = ""; for (let i = 0; i < 6; i++) { const [x] = teeth[i], z = w * 0.034, q = 0.8 + 0.5 * hash(seed + i * 11); hD += `M${r1(x - z * 1.3)},${r1(gy + z * 0.35)}Q${r1(x - z * 0.7)},${r1(gy - z * 0.95 * q)} ${r1(x + z * 0.1)},${r1(gy - z * 0.55)}Q${r1(x + z * 0.8)},${r1(gy - z * 1.05 * q)} ${r1(x + z * 1.4)},${r1(gy + z * 0.3)}Q${r1(x)},${r1(gy + z * 0.95)} ${r1(x - z * 1.3)},${r1(gy + z * 0.35)}Z`; hL += `M${r1(x - z)},${r1(gy + z * 0.15)}Q${r1(x - z * 0.5)},${r1(gy - z * 0.65 * q)} ${r1(x)},${r1(gy - z * 0.2)}Q${r1(x - z * 0.4)},${r1(gy + z * 0.25)} ${r1(x - z)},${r1(gy + z * 0.15)}Z`; } tt = `<clipPath id="${id}"><rect x="${r1(foot[0] - w)}" y="${r1(gy - w)}" width="${r1(2 * w)}" height="${r1(w + 2)}"/></clipPath><g clip-path="url(#${id})">${tt}</g>`; mound = `<g opacity="${r1(bt)}">` + OUT(hD, sw * 0.6, cD) + F(hL, cL) + "</g>"; }
  const fork = (g) => { const a = neck, b = HP(g * w * 0.2, 0), z = wood(a, b, wS * 0.95, wS * 0.75, seed + 5 + g, g * w * 0.055 * (headUp ? -1 : 1) * (headUp ? 1 : 1)); return z; };
  s += tt + fork(-1) + fork(1) + wood(neck, tail, wS * 1.12, wS, seed, w * 0.012);
  const beam = wood(HP(-w / 2, 0), HP(w / 2, 0), bar * 1.25, bar * 1.2, seed + 9);
  let pegs = ""; if (!flat) { for (let i = 0; i < 6; i++) { const c = HP((i / 5 - 0.5) * w * 0.9, -bar * 0.05), z = bar * 0.2; pegs += `M${r1(c[0] - z)},${r1(c[1])}q${r1(z)},${r1(-z * 1.3)} ${r1(2 * z)},0q${r1(-z)},${r1(z * 1.3)} ${r1(-2 * z)},0Z`; } pegs = F(pegs, M.rakeD) + [0, 1, 2].map((i) => { const u = 0.02 + i * 0.016, p = (k) => [lerp(neck[0], tail[0], u) + -(tail[1] - neck[1]) / L0 * k * wS * 0.72, lerp(neck[1], tail[1], u) + (tail[0] - neck[0]) / L0 * k * wS * 0.72], q = `M${pt(p(-1))}L${pt(p(1))}`; return S(q, E.ink, wS * 0.36) + S(q, M.ropeD, wS * 0.22); }).join(""); }
  const all = s + beam + pegs + mound;
  return { svg: `<g${flat ? ` opacity="${o.a ?? 0.7}"` : ""}>${all}</g>`, at: { foot, top, head: hc, neck, teeth, grip: (u) => ({ x: lerp(foot[0], top[0], u), y: lerp(foot[1], top[1], u), ang: Math.atan2(D0[1], D0[0]) / R, w: wS }) } };
}
function plank(D, id, fill) { return `<clipPath id="${id}"><path d="${D}"/></clipPath>` + OUT(D, 13, fill); }
function bigTooth(x, y0, y1, w, seed, light) {
  const side = (g, k = 1) => Array.from({ length: 9 }, (_, i) => { const u = i / 8, ww = w / 2 * (1.12 - 0.42 * u - 0.5 * Math.pow(u, 6)) * (1 + 0.12 * (hash(seed + i * 3 + g) - 0.5)); return [x + g * ww * k + w * 0.05 * Math.sin(u * 4 + seed), lerp(y0, y1, u)]; }), D = smoothPath([...side(-1), ...side(1).reverse()], true, 0.5), id = uid("bt");
  let g = ""; for (let i = 0; i < 9; i++) { const a = hash(seed + i * 2.3), xx = x + (hash(seed + i) - 0.5) * w * 0.8, yy = lerp(y0, y1, a * 0.75), h = (y1 - y0) * (0.08 + 0.16 * hash(i + seed)); g += `M${r1(xx)},${r1(yy)}q${r1(w * 0.08)},${r1(h / 2)} ${r1(-w * 0.03)},${r1(h)}`; }
  return plank(D, id, M.rake) + `<g clip-path="url(#${id})">` + F(smoothPath([...side(-1, 1.4), ...side(-1, 0.25).reverse()], true, 0.5), M.rakeD) + F(smoothPath([...side(1, 0.8), ...side(1, 0.35).reverse()], true, 0.5), M.rakeL, ` opacity=".7"`) + S(g, M.rakeD, 4) + S(g, E.ink, 1.6, ` opacity=".7"`) + F(smoothPath([...side(1, 1.4), ...side(1, 0.84).reverse()], true, 0.5), light > 0 ? M.rimW : M.rimC, ` opacity="${r1(light > 0 ? 0.35 + 0.6 * light : 0.6)}"`) + `</g>`;
}
function rakeBeam(p, o) {
  const y = p.y ?? p.beam.y, h = p.beam?.h ?? p.h ?? 150, T = p.teeth, seed = o.seed ?? 2, up = Array.from({ length: 13 }, (_, i) => [-60 + i * 100, y - h / 2 + 10 * (hash(seed + i) - 0.5)]), lo = Array.from({ length: 13 }, (_, i) => [-60 + i * 100, y + h / 2 + 12 * (hash(seed + i * 7) - 0.5)]), D = smoothPath([...up, ...lo.slice().reverse()], true, 0.5), id = uid("rb");
  let s = T.x.map((x, i) => bigTooth(x, y + h * 0.2, y + h / 2 + T.l, T.w, seed + i * 13, (i === 1 || i === 2 ? 1 : 0.4) * (o.light ?? 0))).join(""), g = "";
  for (let i = 0; i < 30; i++) { const x = hash(seed + i * 3.1) * 1080, yy = y + (hash(seed + i * 1.7) - 0.5) * h * 0.85, l = 60 + 170 * hash(i); g += `M${r1(x)},${r1(yy)}q${r1(l / 2)},${r1(9 * (hash(i * 3) - 0.5))} ${r1(l)},${r1(5 * (hash(i * 9) - 0.5))}`; }
  s += plank(D, id, M.rake) + `<g clip-path="url(#${id})">` + F(smoothPath([...lo.map((q) => [q[0], q[1] + 30]), ...lo.map((q, i) => [q[0], q[1] - h * (0.36 + 0.06 * Math.sin(i * 2))]).reverse()], true, 0.5), M.rakeD) + S(g, M.rakeD, 5) + S(g, E.ink, 1.8, ` opacity=".7"`) + F(smoothPath([...up.map((q) => [q[0], q[1] - 20]), ...up.map((q) => [q[0], q[1] + h * 0.09]).reverse()], true, 0.5), M.rimC, ` opacity=".6"`) + `</g>`;
  s += T.x.map((x, i) => OUT(smoothPath([[-0.5, -0.38], [0.45, -0.42], [0.52, 0.4], [-0.46, 0.42]].map(([a, b]) => [x + a * T.w * 0.9, y - h * 0.08 + b * T.w * 0.8]), true, 0.35), 6, M.rakeL) + S(`M${r1(x - T.w * 0.25)},${r1(y - h * 0.12)}l${r1(T.w * 0.5)},${r1(h * 0.06)}`, E.ink, 3)).join("");
  return { svg: `<g>${s}</g>`, at: { teeth: T.x.map((x) => [x, y + h / 2 + T.l]), head: [540, y] } };
}
function rakeAbove(p, o) {
  const { x: X, y, w } = p, seed = o.seed ?? 2, bh = w * 1.15, g0 = o.grooves; let fl = "", s = "";
  if (g0 !== undefined && y - g0 > 4) X.forEach((x, i) => { const K = Math.max(3, Math.round((y - g0) / 70)), e = (g, k) => Array.from({ length: K + 1 }, (_, j) => { const yy = lerp(g0, y + bh * 0.6, j / K); return [x + g * w * k * (1 + 0.12 * (hash(i * 7 + Math.round(yy / 70)) - 0.5)) + 3 * Math.sin(yy * 0.006 + i * 2), yy]; }); fl += F(smoothPath([...e(-1, 0.78), ...e(1, 0.8).reverse()], true, 0.5), M.ashL, ` opacity=".55"`) + F(smoothPath([...e(-1, 0.44), ...e(1, 0.46).reverse()], true, 0.5), M.earthD) + F(smoothPath([...e(-1, 0.44), ...e(-1, 0.16).reverse()], true, 0.5), E.ink, ` opacity=".6"`); });
  X.forEach((x, i) => { const Z = [w * 0.62, w * 0.5], c = (dx, dy, k) => smoothPath(Array.from({ length: 11 }, (_, j) => { const a = j / 11 * TAU, r = 1 + 0.08 * (hash(seed + i * 7 + j) - 0.5); return [x + dx + Math.cos(a) * Z[0] * k * r, y + bh * 0.62 + dy + Math.sin(a) * Z[1] * k * r]; }));
    fl += F(c(w * 0.5, w * 0.55, 1.35), E.ink, ` opacity=".34"`) + F(c(0, w * 0.82, 1.15), M.ashL, ` opacity=".9"`) + F(c(w * 0.1, w * 0.62, 0.95), E.ink, ` opacity=".7"`);
    const tl = [x - w * 0.42, y], tr = [x + w * 0.42, y], bl = [x - w * 0.3, y + bh * 1.12], br = [x + w * 0.3, y + bh * 1.12]; s += OUT(smoothPath([tl, [x - w * 0.38, y + bh * 0.6], bl, [x, y + bh * 1.27], br, [x + w * 0.38, y + bh * 0.6], tr], true, 0.5), 9, M.rake) + F(smoothPath([tl, [x - w * 0.38, y + bh * 0.6], bl, [x - w * 0.02, y + bh * 1.2], [x - w * 0.06, y + bh * 0.6], [x - w * 0.05, y]], true, 0.4), M.rakeD); });
  const up = Array.from({ length: 13 }, (_, i) => [-60 + i * 100, y - bh * 0.55 + 7 * (hash(seed + i) - 0.5)]), lo = Array.from({ length: 13 }, (_, i) => [-60 + i * 100, y + bh * 0.45 + 7 * (hash(seed + i * 7) - 0.5)]), D = smoothPath([...up, ...lo.slice().reverse()], true, 0.5), id = uid("ra"), sx = o.shaftX ?? 545; let g = "";
  for (let i = 0; i < 24; i++) { const xx = hash(seed + i * 3.1) * 1080, l = 60 + 150 * hash(i); g += `M${r1(xx)},${r1(y + (hash(seed + i * 1.7) - 0.6) * bh * 0.8)}q${r1(l / 2)},${r1(7 * (hash(i * 3) - 0.5))} ${r1(l)},0`; }
  const arm = (a, b, wa) => { const N = [-(b[1] - a[1]), b[0] - a[0]], l = Math.hypot(...N), k = wa / 2 / l, q = [[a[0] + N[0] * k, a[1] + N[1] * k], [b[0] + N[0] * k, b[1] + N[1] * k], [b[0] - N[0] * k, b[1] - N[1] * k], [a[0] - N[0] * k, a[1] - N[1] * k]]; return OUT(smoothPath(q, true, 0.15), 11, M.rake) + F(poly([lerp2(q[0], q[3], 0.62), lerp2(q[1], q[2], 0.62), q[2], q[3]].map((z) => z)), M.rakeD); }, lerp2 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)], nk = [sx, y - w * 3.6];
  s = arm(nk, [sx - w * 1.5, y], w * 0.6) + arm(nk, [sx + w * 1.5, y], w * 0.6) + arm([sx + 8, y - 2400], [nk[0], nk[1] + 20], w * 0.72) + s + plank(D, id, M.rake) + `<g clip-path="url(#${id})">` + F(smoothPath([...lo.map((q) => [q[0], q[1] + 20]), ...lo.map((q) => [q[0], q[1] - bh * 0.34]).reverse()], true, 0.5), M.rakeD) + S(g, M.rakeD, 4) + F(smoothPath([...up.map((q) => [q[0], q[1] - 20]), ...up.map((q) => [q[0], q[1] + bh * 0.12]).reverse()], true, 0.5), M.rakeL, ` opacity=".8"`) + `</g>`;
  return { svg: `<g>${s}</g>`, floor: `<g>${fl}</g>`, at: { teeth: X.map((x) => [x, y + bh * 1.2]), head: [sx, y] } };
}
