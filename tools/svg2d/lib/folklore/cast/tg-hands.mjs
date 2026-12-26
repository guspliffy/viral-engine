// What are you eating, Grandma?: HER HAND, HER CLAWS, HER ARM, and the children's hand seen near (T1, 26 Dec 2026). Truth: design/DESIGN.md, keys n4 n5 n6.
// ============================== USAGE ==============================
//   import * as TH from "./folklore/cast/tg-hands.mjs";   TL.resetIds(), TL.mood() first. Pure functions. Ready calls: tg-hands-proof.mjs. Whole close-ups per shot: tg-closeups.mjs.
//   gHand({ x, y (middle of the palm), w (width of the palm, px), dir (deg: where the fingers point; 90 down, 0 right), hand: "R" | "L" (mirrors it),
//        side: "palm" (to us) | "back" | "edge" (thumb's edge to us) | "edge2" | degrees 0 palm .. -90 thumb's edge .. -180 back (-50 = half open to us, the best one for claws), tilt deg (fingers come towards us +),
//        open 0 fist .. 1 open, curl: 0..1 or [first, 2nd, 3rd, little, thumb] (instead of open), wag: [deg x 5] (a finger beckons or taps), spread 0..1.3, cup 0..1.5,
//        claws 0..1 or [5 values]: they slide out of the tips; 0 = round tips with a slit, pinch 0..1 (thumb and two fingers, or their claws, meet in at.pinch), gap px (thickness of the thing between them), hold: svg | (at) => svg,
//        stripes 0..1 (TP.STATE), light: [dx, dy] }) -> { back, front, svg, at: { palm, wrist, wr (half width there), pinch, tips[5] (claw tips), pads[5] (finger tips) } }
//        Between back and front lies the thing it holds. The palm looks to dir - 90 for a right hand, to dir + 90 for a left hand (palm UP: right hand dir 0, left hand dir 180).
//   reach({ ...gHand's, from: [x, y] | G1's cuff [x, y, half, deg], bend (elbow sideways, in lengths) | joints: [[x, y], ...], sleeve: px | true (torn indigo sleeve over its beginning), long: true (37), near (times thicker at the root) }) -> the hand WITH its arm, one drawing. Logs for the gates.
//        armStripes 0..1 (only the arm, default = stripes), stripeW (1: times broader and further apart), thin (1: arm thickness)      1: a forearm as dark as key n1
//   gArm({ from, to (wrist), w, bend | joints, sleeve, stripes, long, near }) -> { svg, at }      only if the hand is drawn by somebody else
//   aim({ ...hand }, "pinch" | "palm" | "wrist" | ["tips", i] | ["pads", i], [x, y], S = GRAN) -> the same state, moved so that this point lies exactly there: reach({ ...TH.aim({ w: 200, dir: 95, side: -126, pinch: 1 }, "pinch", nut), from: [..] })
//   kidHand({ who: "girl" | "boy", ...gHand's without claws, from: [x, y], via: [x, y], sleeve (how far the cuff lies over the hand: boy .4-.75, girl 0; negative = bare wrist), wide, fadeY: [y0, y1] (the arm melts into the dark) })      aim(..., KID)
//   She moves slowly and stops dead: ease in, no overshoot. Weight KB: hand 55-70, with arm 85-95 (+ sleeve 8), child's hand 45.
//   PEN for tg-tail.mjs / tg-closeups.mjs: caps strokeIn strokeD fill ribbon part ss l2 pol dist angOf f1 lightDir inkW
import { skinOf, moonNow } from "./tg-heads.mjs";
import * as TL from "../../legend-tg-look.mjs";
import { path, sample } from "../base/limbs.mjs";
import { logArm, logHand } from "../../limbs.mjs";
const { M, E, clamp, lerp, mix, hash } = TL;
export const D = Math.PI / 180;
export { path, sample };

// ============================== THE PEN (also for tg-tail.mjs and tg-closeups.mjs)
export const f1 = (v) => { const q = Math.round(v * 10) / 10; return Object.is(q, -0) || q === 0 ? "0" : q.toString().replace(/^(-?)0\./, "$1."); };
export const ss = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); };
export const l2 = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));
export const pol = (p, a, l) => [p[0] + Math.cos(a * D) * l, p[1] + Math.sin(a * D) * l];
export const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
export const angOf = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]) / D;
const pt = (p) => `${f1(p[0])} ${f1(p[1])}`;
// circles [x, y, r] along a line -> ONE outline (tapered capsules, all wound the same way): never folds, whatever the bend
export function caps(C) {
  let d = "";
  for (let i = 0; i < C.length - 1; i++) {
    const [x0, y0, r0] = C[i], [x1, y1, r1] = C[i + 1], dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy);
    if (l <= Math.abs(r0 - r1) + 0.05) { const q = r0 > r1 ? C[i] : C[i + 1]; d += `M${pt([q[0] - q[2], q[1]])}a${f1(q[2])} ${f1(q[2])} 0 1 1 ${f1(2 * q[2])} 0a${f1(q[2])} ${f1(q[2])} 0 1 1 ${f1(-2 * q[2])} 0`; continue; }
    const a = Math.atan2(dy, dx), b = Math.acos((r0 - r1) / l), p = (x, y, r, v) => [x + Math.cos(v) * r, y + Math.sin(v) * r], big = (v) => v > Math.PI ? 1 : 0;
    d += `M${pt(p(x0, y0, r0, a + b))}A${f1(r0)} ${f1(r0)} 0 ${big(2 * Math.PI - 2 * b)} 1 ${pt(p(x0, y0, r0, a - b))}L${pt(p(x1, y1, r1, a - b))}A${f1(r1)} ${f1(r1)} 0 ${big(2 * b)} 1 ${pt(p(x1, y1, r1, a + b))}Z`;
  }
  return d;
}
// a hand-made stroke through points: thin - thick - thin
export function strokeD(P, w, a = 0.35, b = 0.5) {
  const C = P.length > 3 ? P : P.length > 2 ? sample(P, 3) : [P[0], l2(P[0], P[1], 0.5), P[1]], n = C.length - 1, L = [], R = [];
  for (let i = 0; i <= n; i++) { const p = C[Math.max(0, i - 1)], q = C[Math.min(n, i + 1)], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, s = i / n, h = w / 2 * Math.max(0.06, Math.min(1, a ? s / a : 1, b ? (1 - s) / b : 1)), x = -(q[1] - p[1]) / l * h, y = (q[0] - p[0]) / l * h; L.push([C[i][0] + x, C[i][1] + y]); R.push([C[i][0] - x, C[i][1] - y]); }
  return path([...L, ...R.reverse()]);
}
export const strokeIn = (P, w, { col = E.ink, a = 0.35, b = 0.5, op = 1 } = {}) => `<path d="${strokeD(P, w, a, b)}" fill="${col}"${op < 1 ? ` opacity="${Math.round(op * 100) / 100}"` : ""}/>`;
export const fill = (d, col, op = 1) => d ? `<path d="${d}" fill="${col}"${op < 1 ? ` opacity="${Math.round(op * 100) / 100}"` : ""}/>` : "";
// a tube along control points: at(s, q): s along 0..1, q across (-1 .. 1)
export function ribbon(P, H, { st = 6, N = 40 } = {}) {
  const S = P.length > 2 ? sample(P, st) : Array.from({ length: 9 }, (_, i) => l2(P[0], P[1], i / 8)), A = [0];
  for (let i = 1; i < S.length; i++) A.push(A[i - 1] + dist(S[i], S[i - 1]));
  const len = A[A.length - 1] || 1, C = []; let j = 0;
  for (let i = 0; i <= N; i++) { const d = i / N * len; while (j < A.length - 2 && A[j + 1] < d) j++; C.push(l2(S[j], S[j + 1], clamp((d - A[j]) / (A[j + 1] - A[j] || 1)))); }
  const T = C.map((_, i) => { const a = C[Math.max(0, i - 1)], b = C[Math.min(N, i + 1)], l = dist(a, b) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; });
  const mid = (s) => { const v = clamp(s) * N, i = Math.min(N - 1, Math.floor(v)); return [l2(C[i], C[i + 1], v - i), l2(T[i], T[i + 1], v - i)]; };
  const at = (s, q = 0) => { const [p, t] = mid(s), h = H(clamp(s)) * q, o = s > 1 ? (s - 1) * len : s < 0 ? s * len : 0; return [p[0] - t[1] * h + t[0] * o, p[1] + t[0] * h + t[1] * o]; };
  const ang = (s) => { const t = mid(s)[1]; return Math.atan2(t[1], t[0]) / D; };
  return { at, ang, len, H, circles: (n = 24, s0 = 0, s1 = 1) => Array.from({ length: n + 1 }, (_, i) => { const s = lerp(s0, s1, i / n); return [...at(s), H(s)]; }) };
}
// where the light comes from (screen direction TOWARDS it) and where the ice rim sits; a view may give its own
export const lightDir = () => { const m = TL.moodNow(), v = (k) => k === "lamp" ? [0.62, 0.62] : [-0.66, -0.6]; return l2(v(m.a), v(m.b), m.u); };
export const inkW = (w) => Math.max(3.5, Math.min(9, w * 0.034));

// ---------- one painted limb part out of circles: ink that swells and fades out towards its root, ice rim, shadow tone, lit tone, a plane of light. fade: [s0, s1] = where the ink starts at the root; endFade the same at the far end
function part(C, col, lw, { L, fade = null, shade = null, endFade = null, inside = "", noInk = false, rimK = 1, seed = 1, hi = 1 }) {
  const n = C.length - 1, id = TL.uid("h"), rp = C.map((_, i) => { const s = i / n; return (fade ? ss(fade[0], fade[1], s) : 1) * (endFade ? 1 - ss(endFade[0], endFade[1], s) : 1); });
  const I = C.map(([x, y, r], i) => { const e = rp[i] * lw * (1 + 0.28 * Math.sin(i * 1.13 + seed * 2.1)), o = rp[i] * lw * 0.3; return [x + o, y + o, r + (rp[i] > 0.02 ? e : -1.5)]; });
  const lp = shade ? C.map((_, i) => ss(shade[0], shade[1], i / n)) : rp, mv = (kx, ky, kr, z = 0) => C.map(([x, y, r], i) => { const q = lp[i]; return [x + kx * r * q, y + ky * r * q, z ? Math.max(0.3, r * kr * q) : r * (1 - (1 - kr) * q) + (1 - q) * 1.6]; }), moon = L[0] < 0, deep = col.d && rimK > 0;
  // the ice rim: a drawn line of light just inside the edge that looks up and left; it thins out where the limb turns away
  let rim = ""; if (rimK > 0) for (const sg of [-1, 1]) { let Q = [], W = []; const flush = () => { if (Q.length > 2) { const a = [], b = []; Q.forEach((q, k) => { const e = W[k] * Math.min(1, k / 2.5, (Q.length - 1 - k) / 2.5); a.push([q[0] - q[2] * e, q[1] - q[3] * e]); b.push([q[0] + q[2] * 3, q[1] + q[3] * 3]); }); rim += path([...a, ...b.reverse()]); } Q = []; W = []; };
    C.forEach(([x, y, r], i) => { const a = C[Math.max(0, i - 1)], b = C[Math.min(n, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l * sg, ny = (b[0] - a[0]) / l * sg, f = clamp((-nx * 0.62 - ny * 0.78) * 1.3 - 0.15) * lp[i]; if (f > 0.02) { Q.push([x + nx * r, y + ny * r, nx, ny]); W.push(f * r * 0.24 * rimK * (1 + 0.25 * Math.sin(i * 1.7 + seed))); } else flush(); }); flush(); }
  return (noInk ? "" : fill(caps(I), E.ink)) + `<defs><path id="${id}" d="${caps(C)}"/></defs><clipPath id="${id}c"><use href="#${id}"/></clipPath><use href="#${id}" fill="${deep ? mix(col.d, col.s, 0.35) : col.s}"/><g clip-path="url(#${id}c)">` +
    (deep ? fill(caps(mv(L[0] * 0.2, L[1] * 0.2, 0.97)), col.s) : "") + fill(caps(mv(L[0] * (deep ? 0.46 : 0.34), L[1] * (deep ? 0.46 : 0.34), deep ? 0.93 : 0.95)), col.f) + (hi ? fill(caps(mv(L[0] * 0.68, L[1] * 0.68, 0.24, 1)), col.l, 0.8 * hi) : "") + inside + fill(rim, col.rim) + `</g>`;
}

// ============================== A HAND IN SPACE. Units: palm width = 1. x = towards the fingers, -y = the thumb's side, +z = out of the palm.
// roll (deg about the finger axis): 0 palm to us, 180 the back, -90 the thumb's edge to us, 90 the little finger's edge. tilt: fingers come towards us (+) or go away (-)
export const GRAN = { name: "gran", root: [[0.36, -0.345, 0], [0.43, -0.12, 0.02], [0.41, 0.115, 0.015], [0.31, 0.335, 0]], len: [1.3, 1.46, 1.36, 1.08], r: [[0.13, 0.08], [0.135, 0.084], [0.13, 0.08], [0.115, 0.07]], splay: [-13, -3, 7, 18], lat: [11, 3, -6, -14], joint: [0.09, 0.47, 0.77], knob: 0.13,
  thumb: { root: [-0.36, -0.27, 0.06], len: 1.16, r: [0.165, 0.096], ang: -47, flex: [14, 22], joint: [0.36, 0.7] }, fist: [74, 96, 66], rest: [5, 13, 10], hull: [[[0.33, -0.335, 0, 0.14], [0.42, -0.1, 0, 0.14], [0.4, 0.12, 0, 0.14], [0.3, 0.33, 0, 0.13], [-0.22, 0.24, 0.05, 0.17], [-0.32, -0.21, 0.06, 0.2]], [[-0.2, 0.2, 0.04, 0.18], [-0.32, -0.15, 0.05, 0.2], [-0.78, 0.05, 0, 0.155], [-0.78, -0.05, 0, 0.155]]], wrist: [-0.8, 0, 0], wr: 0.19, claw: 0.78, half: 0.46, thick: 0.15 };
export const KID = { name: "kid", root: [[0.36, -0.33, 0], [0.42, -0.115, 0.01], [0.4, 0.11, 0.01], [0.31, 0.32, 0]], len: [0.6, 0.67, 0.62, 0.5], r: [[0.135, 0.122], [0.14, 0.126], [0.136, 0.122], [0.126, 0.112]], splay: [-6, -1, 4, 10], lat: [5, 1, -3, -8], joint: [0.12, 0.5, 0.8], knob: 0,
  thumb: { root: [-0.3, -0.27, 0.07], len: 0.8, r: [0.19, 0.13], ang: -48, flex: [6, 14], joint: [0.4, 0.72] }, fist: [82, 100, 70], rest: [6, 12, 8], hull: [[[0.32, -0.31, 0, 0.17], [0.4, -0.1, 0, 0.17], [0.38, 0.12, 0, 0.17], [0.28, 0.3, 0, 0.17], [-0.28, 0.25, 0.05, 0.22], [-0.3, -0.24, 0.07, 0.24]], [[-0.24, 0.2, 0.04, 0.22], [-0.26, -0.18, 0.05, 0.22], [-0.7, 0.07, 0, 0.21], [-0.7, -0.07, 0, 0.21]]], wrist: [-0.72, 0, 0], wr: 0.26, claw: 0, half: 0.46, thick: 0.19 };
const ROLL = { palm: 0, back: 180, edge: -90, edge2: 90 };
export const rollOf = (side) => typeof side === "number" ? side : ROLL[side ?? "palm"] ?? 0;
const hullD = (pts) => { const P = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), half = (Q) => { const h = []; for (const p of Q) { while (h.length > 1 && cr(h[h.length - 2], h[h.length - 1], p) <= 0) h.pop(); h.push(p); } h.pop(); return h; }; return "M" + [...half(P), ...half(P.slice().reverse())].map(pt).join("L") + "Z"; };

export function solve(S, o) {      // -> every circle, claw line and point of the hand on the screen
  const w = o.w ?? 200, m = ((o.hand ?? "R") === "R" ? -1 : 1) * (o.flip ? -1 : 1), rl = rollOf(o.roll ?? o.side) * D * m, tl = (o.tilt ?? 0) * D, dr = (o.dir ?? 90) * D, X = o.x ?? 0, Y = o.y ?? 0, cr = Math.cos(rl), sr = Math.sin(rl), ct = Math.cos(tl), st = Math.sin(tl), cd = Math.cos(dr), sd = Math.sin(dr);
  const V = ([x, y, z = 0]) => { y *= m; const y1 = y * cr - z * sr, z1 = y * sr + z * cr, x2 = x * ct - z1 * st, z2 = x * st + z1 * ct; return [x2 * cd - y1 * sd, x2 * sd + y1 * cd, z2]; };      // rotate only
  const P = (p) => { const q = V(p); return [X + q[0] * w, Y + q[1] * w, q[2]]; }, R = (r, z) => r * w * (1 + 0.16 * clamp(z, -1, 1.6));
  const nz = V([0, 0, 1])[2], open = o.open ?? 1, base = Array.from({ length: 5 }, (_, i) => Array.isArray(o.curl) ? o.curl[i] ?? 1 - open : o.curl ?? 1 - open), pin = clamp(o.pinch ?? 0), claws = Array.from({ length: 5 }, (_, i) => S.claw ? clamp(Array.isArray(o.claws) ? o.claws[i] ?? 0 : o.claws ?? 0) : 0), sp = o.spread ?? 1;
  const N = 18, cup = (o.cup ?? 0.5) * 0.1, PIN = [[56, 44, 14], [60, 44, 14], [66, 74, 44], [70, 82, 50]];
  // the line of one finger: turned joint by joint, smoothly
  const chain = (root, len, ang, flex, joint, r, knob, lat = 0) => { const dr = (s) => [Math.cos((ang + lat * s) * D), Math.sin((ang + lat * s) * D), 0], C = []; let p = root.slice(), ph = 0; const phi = (s) => flex.reduce((q, f, j) => q + f * ss(joint[j] - 0.13, joint[j] + 0.13, s), 0) * D;
    for (let i = 0; i <= N; i++) { const s = i / N; ph = phi(s); const dir = dr(s); C.push({ p: p.slice(), ph, dir, r: lerp(r[0], r[1], Math.pow(s, 0.8)) * (1 + knob * joint.slice(1).reduce((q, j) => q + Math.exp(-Math.pow((s - j) / 0.07, 2)), 0)) }); const q = phi(s + 0.5 / N), l = len / N; p = [p[0] + dir[0] * Math.cos(q) * l, p[1] + dir[1] * Math.cos(q) * l, p[2] + Math.sin(q) * l]; }
    return { C, dir: dr(1), ph }; };
  const F = S.root.map((rt, i) => { const c = clamp(base[i]), wag = (o.wag ?? [])[i] ?? 0, ex = o.flex?.[i]; const f = [0, 1, 2].map((j) => ex ? ex[j] : lerp(lerp(S.rest[j] * (1 + 0.1 * i), S.fist[j], c), PIN[i][j], pin) + (j < 2 ? wag * [1, 0.6][j] : wag * 0.4)); return chain([rt[0], rt[1], rt[2] + cup * Math.abs(i - 1.4)], S.len[i], (o.ang?.[i] ?? S.splay[i] * sp) * (1 - 0.85 * Math.max(c, pin * 0.6)) + (o.turn?.[i] ?? 0), f, S.joint, S.r[i], S.knob, S.lat[i] * (1 - 0.8 * c)); });
  const Tq = S.thumb, tc = clamp(base[4]), tw = (o.wag ?? [])[4] ?? 0, tA = o.thumbAng ?? 0, T = chain(Tq.root, Tq.len, lerp(lerp(Tq.ang, -14, tc), -6, pin) + tA, [lerp(lerp(Tq.flex[0], 44, tc), 40, pin) + tw, lerp(lerp(Tq.flex[1], 52, tc), -16, pin) + tw * 0.6, 0], [...Tq.joint, 0.9], Tq.r, S.knob, -8 * (1 - tc));
  // claws: each a stiff hook that slides out along its own line
  const clawLine = (f, i) => { const c = claws[i], n = 9, L = S.claw * (i === 3 ? 0.84 : i === 4 ? 0.82 : 1), e = f.C[N], flat = Math.abs(nz), hk = (o.hook ?? lerp(78, 26, flat * flat)) * D, sw = (o.sweep ?? (i === 4 ? 34 : -30) * flat * flat * (1 - pin)) * D, a0 = Math.atan2(f.dir[1], f.dir[0]), out = []; let p = e.p.slice(); const go = (v, l, u) => { const a = a0 + sw * u; p = [p[0] + Math.cos(a) * Math.cos(v) * l, p[1] + Math.sin(a) * Math.cos(v) * l, p[2] + Math.sin(v) * l]; }, ph = e.ph * (1 - 0.45 * flat * flat * (1 - pin)), hc = i === 4 ? lerp(hk, -40 * D, pin) : hk;
    out.push({ p: f.C[N - 2].p.slice(), k: 1 }); if (c <= 0) return []; const vis = c * L; out.push({ p: p.slice(), k: 1 }); for (let j = 1; j <= n; j++) { const u = j / n; go(ph - 10 * D + hc * (u - 0.5 / n) * c, vis / n, u * c); out.push({ p: p.slice(), k: 1 }); }
    return out.map((q, j) => { const from = j === 0 ? vis + 0.1 : vis * (1 - (j - 1) / n); return { p: q.p, h: S.r[Math.min(i, 3)][1] * 0.74 * Math.pow(clamp(from / L), 0.62) }; }); };
  let CL = [...F, T].map(clawLine);
  // pincers: thumb and first two fingers meet in one point (claw tips when they are out)
  const tipOf = (f, i) => CL[i].length ? CL[i][CL[i].length - 1].p : f.C[N].p; let meet = l2(tipOf(F[0], 0), tipOf(F[1], 1), 0.5);
  const pull = (f, i, goal, amt) => { const e = tipOf(f, i), d = goal.map((v, j) => (v - e[j]) * amt); f.C.forEach((q, j) => { const k = Math.pow(j / N, 1.4); q.p = q.p.map((v, a) => v + d[a] * k); }); CL[i] = CL[i].map((q) => ({ ...q, p: q.p.map((v, a) => v + d[a]) })); };
  if (pin > 0) { const g = (o.gap ?? 0) / w; meet = [meet[0], meet[1] - 0.02, meet[2]]; pull(F[0], 0, [meet[0] + g * 0.4, meet[1] - 0.03, meet[2] + g * 0.5], pin); pull(F[1], 1, [meet[0] + g * 0.4, meet[1] + 0.09, meet[2] + g * 0.5], pin); pull(T, 4, [meet[0] - g * 0.6, meet[1] + 0.02, meet[2] - g * 0.5], pin); }
  const ring = (f, i) => ({ C: f.C.map((q) => { const s = P(q.p); return [s[0], s[1], R(q.r, s[2])]; }), z: f.C.map((q) => P(q.p)[2]), claw: CL[i].map((q) => { const s = P(q.p); return [s[0], s[1], q.h * w * (1 + 0.16 * clamp(s[2], -1, 1.6))]; }), c: claws[i], curl: f.ph / D, f, i });
  T.C.forEach((q, i) => { q.r *= lerp(0.5, 1, ss(-0.05, 0.3, i / N)); }); F.forEach((f) => f.C.forEach((q, i) => { q.r *= lerp(0.72, 1, ss(-0.02, 0.14, i / N)); }));
  const fs = F.map(ring), th = ring(T, 4), hull = S.hull.map((h) => h.map((q) => { const s = P([q[0], q[1], q[2] + (q[0] > 0 ? cup * Math.abs(q[1]) * 1.5 : 0)]); return [s[0], s[1], R(q[3], s[2])]; }));
  const cv = P([0.05, 0, S.thick]), me = P(meet);
  return { S, w, P, V, R, nz, fs, th, hull, claws, pin, m, at: { wrist: P(S.wrist).slice(0, 2), wr: S.wr * w, palm: cv.slice(0, 2), pinch: me.slice(0, 2), tips: [...fs, th].map((f) => (f.claw.length ? f.claw[f.claw.length - 1] : f.C[N]).slice(0, 2)), pads: [...fs, th].map((f) => f.C[N].slice(0, 2)), dir: o.dir ?? 90 } };
}
const N18 = 18;
export const gSkin = () => ({ f: M.gskin, l: M.gskinL, s: M.gskinS, d: M.gskinD, rim: mix(M.gskinL, E.rim, 0.75) });
// in the moon the hands and feet seen near take the same pale skin as the faces (F2's skinOf); by the lamp nothing changes
export const kSkin = () => { const m = moonNow(), q = m > 0 ? skinOf() : null, f = q?.f ?? M.skin, s = q?.s ?? M.skinS; return { f, l: q?.l ?? M.skinL, s, d: mix(s, E.ink, 0.4), rim: s }; };

// a black band painted ROUND a tube in space: only the side that is turned to us is drawn
function wrapD(G, c, ax, back, side, r, a0, a1, w, seed) {
  const Q = []; for (let i = 0; i <= 8; i++) { const th = lerp(a0, a1, i / 8) * D, n = [0, 1, 2].map((j) => back[j] * Math.cos(th) + side[j] * Math.sin(th)), v = G.V(n); if (v[2] < -0.06) { if (Q.length) break; continue; } const wv = Math.sin(i * 1.9 + seed) * 0.02; Q.push(G.P([0, 1, 2].map((j) => c[j] + n[j] * r[j === 2 ? 1 : 0] * 1.03 + ax[j] * (wv + 0.05 * Math.cos(th)))).slice(0, 2)); }
  return Q.length > 2 ? strokeD(Q, w, 0.12, 0.85) : "";
}
function clawSvg(f, G, onTop) {
  if (f.claw.length < 4) return ""; const A = f.claw, L = [], Q = [], n = A.length - 1;
  for (let i = 0; i <= n; i++) { const a = A[Math.max(0, i - 1)], b = A[Math.min(n, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, x = -(b[1] - a[1]) / l, y = (b[0] - a[0]) / l, h = A[i][2]; L.push([A[i][0] + x * h, A[i][1] + y * h]); Q.push([A[i][0] - x * h, A[i][1] - y * h]); }
  const e = [...A[n].slice(0, 2), 1], up = (P) => P.reduce((s, p) => s + p[1] + p[0], 0), hi = up(L) < up(Q) ? L : Q, d = path([...L.slice(onTop ? 1 : 0, -1), e, ...Q.slice(onTop ? 1 : 0, -1).reverse()]), lw = Math.max(2, inkW(G.w) * 0.55), mid = (u) => A.slice(1).map((p, i) => l2(p.slice(0, 2), hi[i + 1], u));
  return `<path d="${d}" fill="${M.claw}" stroke="${E.hole}" stroke-width="${f1(lw * 2)}" stroke-linejoin="round" paint-order="stroke"/>` + strokeIn(mid(0.72).slice(0, -1), G.w * 0.045, { col: mix(M.claw, M.clawL, 0.75), a: 0.2, b: 0.8 }) + strokeIn(mid(0.86).slice(0, Math.max(4, n - 3)), G.w * 0.018, { col: mix(M.clawL, E.rim, 0.6), a: 0.3, b: 0.6 });
}
// draw a solved hand. arm(G) -> svg laid over the wrist; hold: svg | (at) => svg
export function drawHand(G, col, o = {}) {
  const { w, S } = G, L = o.light ?? lightDir(), lw = o.ink ?? inkW(w), gran = S.name === "gran", st = clamp(o.stripes ?? 0.6), nz = G.nz, big = w > 110, op = S.name === "gran" ? 1 : 0.8;
  const finger = (f, { behind = false } = {}) => {
    const C = f.C, A = f.f.C, sd = f.i + 1; let ins = "";
    if (gran && st > 0) { let d = ""; for (const [j, s] of [[0, 0.16], [1, 0.27], [2, 0.385], [3, 0.6]].slice(0, f.i === 4 ? 3 : 4)) { if (st < 0.2 + j * 0.12) continue; const q = A[Math.round(s * N18)], back = [q.dir[0] * Math.sin(q.ph), q.dir[1] * Math.sin(q.ph), -Math.cos(q.ph)], ax = [q.dir[0] * Math.cos(q.ph), q.dir[1] * Math.cos(q.ph), Math.sin(q.ph)], side = [-q.dir[1], q.dir[0], 0], g = 0.35 + 0.65 * st, from = (j + f.i) % 2 ? 1 : -1; d += wrapD(G, q.p, ax, back, side, [q.r, q.r], from * -105, from * lerp(-60, 62 + 30 * hash(sd * 3 + j), g), w * (0.085 - 0.011 * j) * (0.6 + 0.4 * st), sd * 5 + j); } ins += fill(d, M.stripe, 0.55 + 0.45 * st); }
    if (big) { let h = ""; const n = gran ? 9 : 0; for (let j = 0; j < n; j++) { const s = 0.24 + j / n * 0.66, q = C[Math.min(N18, Math.round(s * N18))], e = q[2]; const b = [q[0] - L[0] * e * 0.62 + L[1] * e * 0.1 * (hash(sd + j) - 0.5), q[1] - L[1] * e * 0.62], c = C[Math.min(N18, Math.round(s * N18) + 1)], tx = (c[0] - C[Math.round(s * N18) - 1][0]), ty = c[1] - C[Math.round(s * N18) - 1][1], tl = Math.hypot(tx, ty) || 1; h += `M${pt(b)}l${f1(L[0] * e * (0.4 + 0.35 * hash(sd * 7 + j)) + tx / tl * e * 0.2)} ${f1(L[1] * e * (0.4 + 0.35 * hash(sd * 7 + j)) + ty / tl * e * 0.2)}`; } if (h) ins += `<path d="${h}" stroke="${col.s}" stroke-width="${f1(Math.max(1.6, w * 0.011))}" stroke-linecap="round" fill="none" opacity=".8"/>`; }
    // the claw's slit in the tip
    const top = nz < 0, cl = clawSvg(f, G, top), e = C[N18], b0 = C[N18 - 2]; let slit = "";
    if (S.claw && f.c < 0.98) { const a = Math.atan2(e[1] - b0[1], e[0] - b0[0]) / D, r = e[2], c0 = pol(e, a, r * (top ? 0.15 : 0.55)); slit = strokeIn([pol(c0, a + 90, r * 0.42), pol(c0, a, r * 0.2), pol(c0, a - 90, r * 0.42)], Math.max(2, w * 0.022), { col: mix(E.ink, col.d, 0.2), a: 0.45, b: 0.45, op: 0.85 }); }
    else if (S.claw && top) { const a = Math.atan2(e[1] - b0[1], e[0] - b0[0]) / D, r = e[2]; slit = ""; }
    return (top ? "" : cl) + part(C, col, lw, { L, fade: behind ? null : [0.1, 0.34], shade: [0.06, 0.32], inside: ins, seed: sd, rimK: gran ? 1 : 0, hi: op }) + (top ? cl : "") + slit;
  };
  // the palm
  const circ = (q, e = 0) => Array.from({ length: 20 }, (_, i) => { const a = i / 20 * 2 * Math.PI; return [q[0] + Math.cos(a) * (q[2] + e), q[1] + Math.sin(a) * (q[2] + e)]; }), ax = (() => { const a = G.at.wrist, b = G.at.palm, l = dist(a, b) || 1; return [(a[0] - b[0]) / l, (a[1] - b[1]) / l]; })(), hd = (e = 0, dx = 0, dy = 0, ext = 0) => G.hull.map((h, k) => hullD(h.flatMap((q, i) => { const x = k && i > 1 ? ext * w : 0; return circ([q[0] + dx + ax[0] * x, q[1] + dy + ax[1] * x, q[2]], e); }))).join(""), across = (v) => { const d = v[0] * ax[0] + v[1] * ax[1]; return [v[0] - 0.8 * d * ax[0], v[1] - 0.8 * d * ax[1]]; }, La = across(L);
  const id = TL.uid("p"), rw = w * 0.02; const Ra = across([1, 1]); let ins = gran ? fill(hd(rw * 0.35, rw * 0.95 * Ra[0], rw * 0.95 * Ra[1], 0.12), mix(col.d, col.s, 0.35)) + fill(hd(-w * 0.02, rw * 0.9 * Ra[0] + La[0] * w * 0.03, rw * 0.9 * Ra[1] + La[1] * w * 0.03, 0.15), col.s) : ""; ins += fill(hd(-w * (gran ? 0.045 : 0.015), La[0] * w * 0.07 + (gran ? rw * 0.6 * Ra[0] : 0), La[1] * w * 0.07 + (gran ? rw * 0.6 * Ra[1] : 0), 0.18), col.f);
  if (nz > 0) { // the hollow of the palm and the ball of the thumb: one shadow shape, one plane of light
    const q = (x, y) => G.P([x, y, S.thick * 0.9]).slice(0, 2), a = clamp(nz * 1.4); ins += fill(path([q(-0.34, 0.06), q(-0.12, -0.1), q(0.1, -0.24), q(0.25, -0.22), q(0.22, -0.02), q(0.1, 0.12), q(-0.14, 0.17)]), mix(col.f, col.s, gran ? 0.62 : 0.24), a); if (gran && big) { let h = ""; for (let j = 0; j < 9; j++) { const u = j / 8, p0 = q(lerp(-0.24, 0.2, u), lerp(0.02, -0.2, u)), p1 = q(lerp(-0.14, 0.24, u) + 0.03, lerp(0.15, 0.0, u)); h += `M${pt(p0)}L${pt(l2(p0, p1, 0.75 + 0.25 * hash(j)))}`; } ins += `<path d="${h}" stroke="${col.s}" stroke-width="${f1(w * 0.016)}" stroke-linecap="round" opacity="${f1(a * 0.8)}"/>`; }
    ins += strokeIn([q(-0.52, -0.02), q(-0.24, -0.04), q(-0.03, -0.14), q(0.08, -0.33)], w * 0.03, { col: col.s, op: a }) + strokeIn([q(-0.4, -0.3), q(-0.22, -0.3), q(-0.1, -0.36)], w * 0.05, { col: col.l, op: a * 0.7 }) + strokeIn([q(-0.34, 0.33), q(-0.05, 0.35), q(0.2, 0.33)], w * 0.045, { col: col.l, op: a * 0.6 });
  }
  if (nz < 0.35 && gran) { const a = clamp(0.35 - nz), q = (x, y) => G.P([x, y, -S.thick]).slice(0, 2); for (const [y0, y1, e] of [[-0.05, -0.2, 0.3], [0, -0.03, 0.34], [0.04, 0.13, 0.3]]) ins += strokeIn([q(-0.5, y0), q(-0.1, lerp(y0, y1, 0.6)), q(e, y1)], w * 0.03, { col: col.l, op: a * 0.55 }) + strokeIn([q(-0.45, y0 + 0.05), q(-0.1, lerp(y0, y1, 0.6) + 0.055), q(e - 0.08, y1 + 0.05)], w * 0.022, { col: col.s, op: a }); }
  if (nz < 0.3 && gran && big) { const a = clamp(0.3 - nz), q = (x, y) => G.P([x, y, -S.thick]).slice(0, 2), c = mix(col.s, M.jacL, 0.4); for (const V1 of [[[-0.62, 0.02], [-0.4, 0.09], [-0.2, 0.05], [0.0, 0.16], [0.22, 0.22]], [[-0.2, 0.05], [-0.04, 0.0], [0.1, 0.03], [0.26, -0.01]], [[-0.4, 0.09], [-0.28, 0.2], [-0.12, 0.27]], [[-0.5, -0.12], [-0.3, -0.18], [-0.12, -0.14], [0.08, -0.24], [0.24, -0.25]]]) ins += strokeIn(V1.map((p) => q(...p)), w * 0.034, { col: c, a: 0.15, b: 0.7, op: a * 0.9 }); }
  if (gran && st > 0) { let d = ""; [[-0.6, 1, 0.2], [-0.44, -1, 0.27], [-0.27, 1, 0.42], [-0.1, -1, 0.46], [0.07, 1, 0.46], [0.22, -1, 0.44]].forEach(([x, from, h], j) => { if (st < 0.1 + 0.09 * ((j * 5) % 6)) return; const g = 0.3 + 0.7 * st; d += wrapD(G, [x, 0, 0], [1, 0, 0], [0, 0, -1], [0, 1, 0], [h, S.thick], from * -100, from * lerp(-55, 18 + 40 * hash(j * 3.3), g), w * (0.11 - 0.006 * j) * (0.55 + 0.45 * st), j * 3 + 1); }); ins += fill(d, M.stripe, 0.55 + 0.45 * st); }
  if (gran && big) { let h = "", sp = ""; for (let j = 0; j < 16; j++) { const q = G.P([lerp(-0.7, 0.42, hash(j * 3 + 2)), lerp(-0.4, 0.4, hash(j * 5 + 1)), nz > 0 ? S.thick : -S.thick]); sp += `M${f1(q[0])} ${f1(q[1])}h.1`; } const e = G.hull[0], a = G.at.wrist, b = G.at.palm; for (let j = 0; j < 10; j++) { const u = j / 9, sd = (L[0] * (b[1] - a[1]) - L[1] * (b[0] - a[0])) > 0 ? 1 : -1, c = l2(a, G.P([0.36, 0, 0]).slice(0, 2), u), nx = -(b[1] - a[1]) / dist(a, b), ny = (b[0] - a[0]) / dist(a, b), wd = w * lerp(0.17, 0.44, ss(0.1, 0.5, u)), q = [c[0] + nx * wd * sd * 0.98, c[1] + ny * wd * sd * 0.98]; h += `M${pt(q)}l${f1(-nx * sd * w * (0.07 + 0.07 * hash(j)))} ${f1(-ny * sd * w * (0.07 + 0.07 * hash(j)) + w * 0.02)}`; } ins += `<path d="${sp}" stroke="${col.s}" stroke-width="${f1(w * 0.026)}" stroke-linecap="round" opacity=".55"/><path d="${h}" stroke="${col.s}" stroke-width="${f1(Math.max(1.6, w * 0.012))}" stroke-linecap="round" fill="none"/>`; }
  const pInk = fill(hd(lw * 1.05, lw * 0.3, lw * 0.3), E.ink), pFill = `<defs><path id="${id}" d="${hd()}"/></defs><clipPath id="${id}c"><use href="#${id}"/></clipPath><use href="#${id}" fill="${gran ? col.rim : col.s}"/><g clip-path="url(#${id}c)">${ins}</g>`;
  const front = [], back = []; let edge = "";
  const ord = G.fs.slice().sort((a, b) => (o.order ? o.order.indexOf(a.i) - o.order.indexOf(b.i) : a.z[12] - b.z[12] || a.i - b.i)); for (const f of ord) if (nz >= 0) front.push(finger(f)); else { back.push(finger(f, { behind: true })); const b = ss(24, 75, f.f.C[6].ph / D); if (b > 0.02) { const c = f.C[1], a = Math.atan2(f.C[4][1] - f.C[0][1], f.C[4][0] - f.C[0][0]) / D, rt = f.f.C[0], q = (y, x) => G.P([rt.p[0] + x, rt.p[1] + y, rt.p[2]]).slice(0, 2); edge += strokeIn([q(-0.125, 0.1), q(-0.07, 0.155), q(0, 0.17), q(0.07, 0.155), q(0.125, 0.1)], lw * (gran ? 1.7 : 1.1) * b, { a: 0.3, b: 0.3 }); } }
  const thz = G.V([0.25, -0.97, 0])[2], far = thz < -0.35 && !(G.pin > 0.3 && nz > 0), th = finger(G.th), hold = typeof o.hold === "function" ? o.hold(G.at) : o.hold ?? "", arm = o.arm ?? "";
  let B, Fr; if (nz >= 0) { B = pInk + arm + pFill; Fr = G.pin > 0 || o.thumbOver !== false ? front.join("") + th : th + front.join(""); if (o.hold && G.pin > 0.01) { B += front.join(""); Fr = th; } else if (far) { B = pInk + th + arm + pFill; Fr = front.join(""); } } else { const over = o.thumbOver ?? thz > 0.6; o = { ...o, thumbOver: over }; B = (over ? "" : th); Fr = pInk + back.join("") + arm + pFill + edge + (o.thumbOver ? th : ""); }
  return { back: B, front: Fr, svg: B + hold + Fr, at: G.at };
}
// ============================== ARMS
const tight = (P, r = 0.2) => { const Q = []; P.forEach((p, i) => { if (i && i < P.length - 1) { const a = Math.min(r, 0.42); Q.push(l2(p, P[i - 1], a), p, l2(p, P[i + 1], a)); } else Q.push(p); }); return Q; };
const armPts = (from, to, o) => { const A = from.slice(0, 2); if (o.joints?.length) return [A, ...o.joints, to]; const b = o.bend ?? 0.1, k = o.at ?? 0.5, dx = to[0] - A[0], dy = to[1] - A[1]; return [A, [A[0] + dx * k - dy * b, A[1] + dy * k + dx * b], to]; };
// HER ARM: long, thin, striped. from: [x, y] | a cuff [x, y, half, deg]; to = the wrist. -> { svg (to lay over the wrist), under (the dark inside of the sleeve), at }
export function gArm(o) {
  const { from, to, w = 200 } = o, st = clamp(o.armStripes ?? o.stripes ?? 0.6), sw = o.stripeW ?? 1, L = o.light ?? lightDir(), col = gSkin(), J = armPts(from, to, o), P = tight(J, o.long ? 0.13 : 0.2), cum = [0]; for (let i = 1; i < J.length; i++) cum.push(cum[i - 1] + dist(J[i], J[i - 1]));
  const len = cum[cum.length - 1], el = cum.slice(1, -1).map((v) => v / len), th = o.thin ?? 1, H = (s) => w * th * lerp(o.near ?? 1, 1, Math.pow(clamp(s), 0.7)) * (lerp(0.2, 0.158, ss(0.1, 1, s)) - 0.018 * Math.sin(Math.PI * clamp((s - 0.55) / 0.45)) + el.reduce((q, e) => q + 0.045 * Math.exp(-Math.pow((s - e) * len / (w * 0.36), 2)), 0)), R = ribbon(P, H, { N: Math.min(90, Math.max(30, Math.round(len / w * 12))) });
  let ins = "", d = ""; const n = Math.round(len / (w * 0.27 * (1 + 0.3 * (sw - 1)))), op = (q) => q;
  if (st > 0.05) for (let j = 1; j < n; j++) { const s = j / n, sg = j % 2 ? 1 : -1, g = 0.3 + 0.7 * st, h = w * 0.13 / R.len, e = lerp(0.1, -0.5 - 0.5 * hash(j * 2.7), g); d += strokeD([1.08, 0.72, 0.35, lerp(0.35, e, 0.55), e].map((q, i) => { const s1 = s + h * (0.55 * (1 - q * q)) + h * 0.3 * (hash(j * 7 + i) - 0.5); return R.at(s1, q * sg); }), w * (0.075 + 0.035 * hash(j * 1.9)) * (0.5 + 0.5 * st) * sw, 0.08, 0.9); if (hash(j * 4.1) > 0.45) d += strokeD([1.05, 0.8, 0.5].map((q) => R.at(s + h * (0.5 + 0.5 * (1 - q)), q * sg)), w * 0.045, 0.1, 0.9); }
  const q0 = R.at(0.5, 1), q1 = R.at(0.5, -1), sh = (q0[0] - q1[0]) * L[0] + (q0[1] - q1[1]) * L[1] > 0 ? -1 : 1;
  ins += strokeIn([0.25, 0.45, 0.7, 0.95].map((s) => R.at(s, -sh * 0.15)), w * 0.035, { col: col.s, a: 0.5, b: 0.4, op: 0.8 }) + strokeIn([0.35, 0.55, 0.8].map((s) => R.at(s, sh * 0.12)), w * 0.03, { col: col.l, a: 0.5, b: 0.5, op: 0.55 });
  { const c = mix(col.s, M.jacL, 0.35), nv = Math.max(1, Math.round(len / (w * 2.2))); for (let j = 0; j < nv; j++) { const s0 = (j + 0.25) / nv, e = 0.62 / nv; ins += strokeIn([0, 1, 2, 3, 4, 5].map((k) => R.at(s0 + e * k / 5, -sh * 0.1 + 0.34 * Math.sin(k * 1.9 + j * 2.3))), w * 0.034, { col: c, a: 0.3, b: 0.5, op: 0.8 }); } let sp = ""; const ns = Math.min(40, Math.round(len / (w * 0.12))); for (let j = 0; j < ns; j++) { const p = R.at(hash(j * 3.1), lerp(-0.7, 0.7, hash(j * 7.7))); sp += `M${pt(p)}h.1`; } ins += `<path d="${sp}" stroke="${col.s}" stroke-width="${f1(w * 0.026)}" stroke-linecap="round" opacity=".6"/>`; }
  let hh = ""; const m = Math.min(46, Math.round(len / (w * 0.13))); for (let j = 1; j < m; j++) { const s = j / m, a = R.at(s, sh * 0.96), b = R.at(s + 0.05 * w / len, sh * (0.62 - 0.3 * hash(j * 3.3))); hh += `M${pt(a)}L${pt(b)}`; } ins += `<path d="${hh}" stroke="${col.s}" stroke-width="${f1(Math.max(1.6, w * 0.012))}" stroke-linecap="round" fill="none"/>` + fill(d, M.stripe, 0.55 + 0.45 * st);
  const C = R.circles(Math.min(60, Math.max(16, Math.round(len / w * 8)))), k = C.length - 1, a1 = angOf(C[k - 1], C[k]); C.push([...pol(C[k], a1, w * 0.1), C[k][2] * 0.98]);
  const e0 = 1 - w * 0.2 / len; let svg = part(C, col, o.ink ?? inkW(w), { L, endFade: [Math.min(0.97, e0), 1], inside: ins, seed: 5 }), under = ""; const at = { elbow: J.length > 2 ? J[Math.floor(J.length / 2)] : null, dir: R.ang(1), from: J[0], R };
  if (o.sleeve) { const S = tornSleeve({ R, w, len: o.sleeve === true ? Math.min(len * 0.5, w * 1.6) : o.sleeve, L, half: from[2], under: true }); under = S.under; svg += S.svg; } else if (from[2]) { const a = from[3] ?? R.ang(0); under = fill(caps([[...pol(from, a + 90, from[2] * 0.55), from[2] * 0.42], [...pol(from, a - 90, from[2] * 0.55), from[2] * 0.42]]), M.jacD); }
  return { svg: under + svg, at };
}
// the torn indigo sleeve over the beginning of an arm
function tornSleeve({ R, w, len, L, half }) {
  const s1 = Math.min(0.9, len / R.len), h0 = Math.max(half ?? 0, w * 0.4), h1 = w * 0.47, n = 9, side = (sg) => Array.from({ length: n + 1 }, (_, i) => { const u = i / n, s = u * s1, h = lerp(h0, h1, u) * (1 + 0.05 * Math.sin(u * 9 + sg)) / R.H(s); return R.at(s, sg * h); }), A = side(-1), B = side(1), a1 = R.ang(s1), e = R.at(s1, 0), rag = [];
  for (let i = 1; i < 10; i++) { const u = i / 10, p = l2(A[n], B[n], u), out = (i % 2 ? 0.26 + 0.2 * hash(i * 3.1) : -0.06 - 0.06 * hash(i)) * w; rag.push([...pol(p, a1, out), 1]); }
  const lw = inkW(w), d = path([[...A[0], 1], ...A.slice(1, -1), [...A[n], 1], ...rag, [...B[n], 1], ...B.slice(1, -1).reverse(), [...B[0], 1]]), id = TL.uid("sl"), q0 = R.at(0.2, 1), q1 = R.at(0.2, -1), sh = (q0[0] - q1[0]) * L[0] + (q0[1] - q1[1]) * L[1] > 0 ? -1 : 1, at = (u, q) => R.at(u * s1, q * lerp(h0, h1, u) / R.H(u * s1));
  let ins = fill(path([[...at(0, -sh * 1.1), 1], [...at(1.25, -sh * 1.1), 1], at(1.1, sh * 0.1), at(0.8, sh * 0.25), at(0.5, sh * 0.05), at(0.25, sh * 0.3), [...at(0, sh * 0.2), 1]]), M.jac) + fill(path([[...at(0, -sh * 1.1), 1], [...at(1.2, -sh * 1.1), 1], at(1.05, -sh * 0.66), at(0.6, -sh * 0.74), at(0.3, -sh * 0.6), [...at(0, -sh * 0.7), 1]]), M.jacL, 0.8);
  for (let j = 0; j < 7; j++) { const u = 0.12 + j * 0.13, g = j % 2 ? 1 : -1; ins += strokeIn([at(u, g * 1.02), at(u + 0.07, g * 0.5), at(u + 0.05, g * -0.05)], w * 0.045, { col: j % 3 ? M.jacD : E.ink, a: 0.06, b: 0.9 }); }
  ins += fill(path([[...at(0.5, sh * 0.1), 1], [...at(0.54, -sh * 0.4), 1], [...at(0.8, -sh * 0.36), 1], [...at(0.76, sh * 0.14), 1]]), M.patch) + fill(path([[...at(0.5, sh * 0.1), 1], [...at(0.53, -sh * 0.05), 1], [...at(0.77, -sh * 0.02), 1], [...at(0.76, sh * 0.14), 1]]), M.patchS); let stc = ""; for (let j = 0; j < 5; j++) for (const g of [0.12, -0.38]) { const p = at(0.53 + j * 0.055, sh * g - 0.05), q = at(0.54 + j * 0.055, sh * g + 0.05); stc += `M${pt(p)}L${pt(q)}`; } ins += `<path d="${stc}" stroke="${E.ink}" stroke-width="${f1(Math.max(1.6, w * 0.014))}" stroke-linecap="round"/>`;
  let thr = ""; for (let j = 0; j < 5; j++) { const p = l2(A[n], B[n], 0.12 + j * 0.19); thr += `M${pt(p)}q${f1((hash(j) - 0.5) * w * 0.2)} ${f1(w * 0.25)} ${f1((hash(j + 5) - 0.5) * w * 0.25)} ${f1(w * (0.35 + 0.2 * hash(j * 2)))}`; }
  const under = fill(path([A[n], ...[-60, -20, 20, 60].map((v) => pol(e, a1 + v, h1 * 0.42)), B[n], ...[120, 160, 200, 240].map((v) => pol(e, a1 + v, h1 * 0.5))]), M.jacD);
  return { under, svg: `<path d="${thr}" fill="none" stroke="${M.jacS}" stroke-width="${f1(Math.max(2, w * 0.016))}" stroke-linecap="round"/><path d="${d}" fill="${E.ink}" stroke="${E.ink}" stroke-width="${f1(lw * 2.2)}" stroke-linejoin="round"/><path d="${d}" fill="${E.ink}" transform="translate(${f1(lw * 0.5)} ${f1(lw * 0.6)})"/><defs><path id="${id}" d="${d}"/></defs><clipPath id="${id}c"><use href="#${id}"/></clipPath><use href="#${id}" fill="${M.jacS}"/><g clip-path="url(#${id}c)">${ins}</g>` };
}
const short = (o, S) => { const G = solve(S, o), a = o.armDir ?? (o.dir ?? 90) + 180, W = G.at.wrist, R = ribbon([pol(W, a, G.w * 0.42), pol(W, a + 180, G.w * 0.1)], () => G.at.wr * 0.86, { N: 6 }); return part(R.circles(6), S === GRAN ? gSkin() : kSkin(), inkW(G.w), { L: o.light ?? lightDir(), endFade: [0.6, 0.9], rimK: S === GRAN ? 1 : 0, hi: 0 }); };

// ============================== 1. HER HAND
export function gHand(o = {}) { const G = solve(GRAN, o); if (o.log !== false) logHand({ owner: o.owner ?? "gran", wrist: G.at.wrist, tip: G.at.pads[1], grip: G.at.pinch, pose: o.pinch > 0.5 ? "pinch" : "open", headH: (o.w ?? 200) * 1.6, big: true, arm: !!o.arm, cover: o.arm ? undefined : o.cover ?? "sleeve or frame edge" }); return drawHand(G, gSkin(), { ...o, arm: o.arm ?? short(o, GRAN) }); }
// hand and arm in one: { ...gHand's, from, joints | bend, sleeve, long }
export function reach(o = {}) {
  const G = solve(GRAN, o), A = gArm({ ...o, to: G.at.wrist }); logArm({ owner: o.owner ?? "gran", shoulder: A.at.from, elbow: A.at.elbow ?? l2(A.at.from, G.at.wrist, 0.5), wrist: G.at.wrist, k: 1, headH: (o.w ?? 200) * 1.6, sleeveW: G.w * 0.4, cuff: G.at.wrist, edge: true });
  const h = gHand({ ...o, arm: A.svg }); return { ...h, at: { ...h.at, arm: A.at } };
}
// ============================== THE CHILDREN'S HAND, near: the same simple hand as on the bodies, bigger
// who "girl" | "boy" | from [x, y] (where the arm comes from, may lie off the frame) | via | sleeve 0..1 how far the cuff slides over the hand (boy .55, girl .1)
export function kidHand(o = {}) {
  const G = solve(KID, o), w = G.w, who = o.who ?? "boy"; let arm = o.arm;
  if (arm === undefined) { if (o.from) { arm = kidSleeve(o, G); logArm({ owner: who, shoulder: o.from, elbow: o.via ?? l2(o.from, G.at.wrist, 0.5), wrist: G.at.wrist, k: 1, headH: w * 1.9, sleeveW: w * 0.9, cuff: G.at.wrist, edge: true }); } else arm = short(o, KID); }
  if (o.log !== false) logHand({ owner: who, wrist: G.at.wrist, tip: G.at.pads[1], grip: G.at.pinch, pose: o.pose ?? "open", headH: w * 1.9, big: true, arm: !!o.from, cover: o.from ? undefined : "sleeve or frame edge" });
  if (!o.from) return drawHand(G, kSkin(), { ...o, arm }); const h = drawHand(G, kSkin(), { ...o, arm: "" }); return { back: h.back, front: h.front + arm, svg: h.svg + arm, at: h.at };
}
function kidSleeve(o, G) {
  const w = G.w, girl = o.who === "girl", L = o.light ?? lightDir(), W = G.at.wrist, a = Math.atan2((o.via ?? o.from)[1] - W[1], (o.via ?? o.from)[0] - W[0]) / D, ov = o.sleeve ?? (girl ? 0.02 : 0.4), P0 = l2(W, G.at.palm, ov), P = [P0, pol(ov < 0 ? P0 : W, a, w * 0.45), ...(o.via ? [o.via] : []), o.from], lw = inkW(w), c = girl ? { f: M.gown, l: M.gownL, s: M.gownS } : { f: M.pyj, l: M.pyjL, s: M.pyjS };
  const R = ribbon(P, () => 1, { N: 40 }), h0 = w * (girl ? 0.36 : 0.52), h1 = w * (o.wide ?? (girl ? 0.6 : 0.66)), H = (s) => lerp(h0, h1, ss(0, 0.55, s)) * (1 + (girl ? 0.035 : 0.075) * Math.sin(s * R.len / w * 5.2 + 1) + (girl ? 0.18 * Math.exp(-Math.pow((s * R.len / w - 0.42) / 0.2, 2)) : 0)), at = (s, q) => R.at(s, q * H(clamp(s))), S = (px) => px / R.len, N = 14, sA = Array.from({ length: N + 1 }, (_, i) => at(i / N, -1)), sB = Array.from({ length: N + 1 }, (_, i) => at(i / N, 1)), a0 = R.ang(0) + 180, bul = w * (girl ? 0.05 : 0.08), lip = [-0.8, -0.4, 0, 0.4, 0.8].map((q) => pol(at(0, q), a0, bul * (1 - q * q) + (girl ? w * 0.025 * Math.sin(q * 13) : 0)));
  const d = path([[...sA[0], 1], ...lip, [...sB[0], 1], ...sB.slice(1), ...sA.slice(1).reverse()]), id = TL.uid("ks"), q0 = at(0.4, 1), q1 = at(0.4, -1), sh = (q0[0] - q1[0]) * L[0] + (q0[1] - q1[1]) * L[1] > 0 ? -1 : 1, edge = (x) => Array.from({ length: 7 }, (_, i) => { const q = -1 + i / 3; return pol(at(S(x), q), a0, bul * (1 - q * q)); });
  let ins = fill(path([[...at(-0.1, -sh * 1.1), 1], [...at(1, -sh * 1.1), 1], [...at(1, sh * 0.35), 1], at(0.7, sh * 0.2), at(0.45, sh * 0.42), at(0.2, sh * 0.25), [...at(-0.1, sh * 0.5), 1]]), c.f) + fill(path([[...at(0, -sh * 1.1), 1], [...at(1, -sh * 1.1), 1], at(0.8, -sh * 0.6), at(0.5, -sh * 0.72), at(0.25, -sh * 0.55), [...at(0, -sh * 0.7), 1]]), c.l, 0.85);
  const fid = TL.uid("fl"); let defs = "";
  if (girl) { defs = `<g id="${fid}" fill="${M.gflow}">${[0, 1, 2, 3, 4].map((i) => { const p = pol([0, 0], i * 72 - 90, 6.5); return `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="4.6"/>`; }).join("")}<circle r="3" fill="${M.gownL}"/></g>`; const sp = 0.42 * w; for (let r = 0; r * sp < R.len; r++) for (const q of r % 2 ? [-0.55, 0.45] : [-0.05, 0.95, -1.0]) { const s = S(w * 0.62 + r * sp); if (s > 1) continue; const p = at(s, q); ins += `<use href="#${fid}" transform="translate(${f1(p[0])} ${f1(p[1])}) rotate(${Math.round(hash(r * 3 + q) * 70)}) scale(${f1(w * 0.075) / 10})"/>`; } }
  const fold = (x, qa, qb, l) => strokeIn([at(S(x), qa), at(S(x + l * 0.4), lerp(qa, qb, 0.6)), at(S(x + l), qb)], w * 0.075, { col: c.s, a: 0.08, b: 0.85 }) + strokeIn([at(S(x), qa), at(S(x + l * 0.35), lerp(qa, qb, 0.55)), at(S(x + l * 0.8), lerp(qa, qb, 0.9))], lw * 0.8, { a: 0.05, b: 0.85 });
  for (const [x, qa, qb, l] of girl ? [[0.4, 0.98, 0.3, 0.4], [0.4, -0.98, -0.35, 0.3], [0.42, 0.2, 0.05, 0.4], [1.2, sh, 0, 0.6], [2.2, -sh, 0.1, 0.5]] : [[0.3, 0.98, 0.1, 0.35], [0.55, -0.98, -0.2, 0.4], [0.85, 0.98, 0.2, 0.5], [1.3, -0.98, 0, 0.5], [2.0, 0.98, 0, 0.6]]) if ((x + l) * w < R.len) ins += fold(x * w, qa, qb, l * w);
  if (girl) ins += strokeIn(edge(w * 0.36), w * 0.045, { col: c.s, a: 0.05, b: 0.05 }) + strokeIn(edge(w * 0.33), lw * 0.9, { a: 0.05, b: 0.05 }); else ins += strokeIn(edge(w * 0.15), w * 0.05, { col: E.ink, a: 0, b: 0 }) + strokeIn(edge(w * 0.15), w * 0.034, { col: M.pipe, a: 0, b: 0 }) + strokeIn(edge(w * 0.02).map((p) => pol(p, a0, -w * 0.02)), w * 0.05, { col: c.l, a: 0.2, b: 0.2, op: 0.7 });
  const fg = o.fadeY ? TL.uid("m") : "", fd = fg ? `<linearGradient id="${fg}g" gradientUnits="userSpaceOnUse" x1="0" y1="${f1(o.fadeY[0])}" x2="0" y2="${f1(o.fadeY[1])}"><stop stop-color="#fff"/><stop offset="1"/></linearGradient><mask id="${fg}" maskUnits="userSpaceOnUse" x="-300" y="-300" width="1700" height="2700"><rect x="-300" y="-300" width="1700" height="2700" fill="url(#${fg}g)"/></mask>` : "", wrap = (q) => fg ? `<g mask="url(#${fg})">${q}</g>` : q;
  return fd + (defs ? `<defs>${defs}</defs>` : "") + wrap(`<g fill="${E.ink}" stroke="${E.ink}" stroke-width="${f1(lw * 2)}" stroke-linejoin="round"><path d="${d}"/><path d="${d}" transform="translate(${f1(lw * 0.35)} ${f1(lw * 0.4)})"/></g><defs><path id="${id}" d="${d}"/></defs><clipPath id="${id}c"><use href="#${id}"/></clipPath><use href="#${id}" fill="${c.s}"/><g clip-path="url(#${id}c)">${ins}</g>`);
}
export { part };
// the same call, moved so that one of its points lies exactly on a target: aim({ ...hand }, "pinch" | "palm" | "wrist" | ["tips", i] | ["pads", i], [x, y], S = GRAN) -> { ...hand, x, y }
export function aim(o, key, target, S = GRAN) { const a = solve(S, { ...o, x: 0, y: 0 }).at, p = Array.isArray(key) ? a[key[0]][key[1]] : a[key]; return { ...o, x: target[0] - p[0], y: target[1] - p[1] }; }
