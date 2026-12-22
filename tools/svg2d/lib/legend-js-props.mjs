// Jiangshi: THE PROPS: the yellow paper (every state from glued to burnt), bell, lantern, stool, and the small things that fly (frost, dust, splinters, ash). C1 (Opus), 22 Dec 2026. Colours only from legend-js-look.mjs.
// ============================== USAGE ==============================
//   import * as JX from "./legend-js-props.mjs";     JS.resetIds() + JS.mood(..) first in every frame. SCREEN PX; k = px per hh (crown to chin) of the person it belongs to. ang = degrees clockwise. Pure: numbers -> { svg, back, front, at }.
//
//   paper({ x, y, k, ang, yaw, state, u, t, .. })     0.42 x 1.05 hh. On the face: x, y = the FOREHEAD, 0.24 hh under the crown between the brows and the hair (the middle of the paste line); ang = the head's roll; yaw as the head's (-70..70, + faces screen right): the nose carries it.
//        state  "flat"    glued all along its upper edge, straight down over nose and mouth
//               "hangL"   one upper corner holds: crooked, the other corner droops forward   (shots 1-3)
//               "sucked"  hangL pulled against nose and teeth: u 0 = hangL .. 1 = the teeth press through
//               "loose1"  flat, one lower corner curls up toward us;  "loose2" both   (5, 6)
//               "last"    only one upper corner holds, all other corners curl, it turns in the draught   (7-9)
//               "finger"  from "last": u 0-0.3 her fingertip presses the free upper corner flat, 0.3-0.5 it almost sticks, 0.5-1 the finger hooks under it and lifts (10B). Put her fingertip on at.finger in every frame.
//               "off"     u 0..1 = 1.2 s: from finger's end it comes away, tumbles down `drop` hh (3.4)
//               "held"    pinched at the middle of its upper edge; x, y = THE PINCH, ang = how it hangs, k = the holder's
//               "burn"    held, and fire eats it from a LOWER corner upward: u 0..1 (0 = whole, 1 = gone). side -1 left corner | 1 right. Hold at.corner into the candle flame at u 0; at.fire = the middle of the burning edge (light, ash()).
//        [a, b, w]  a blend of two states, w 0..1 ("flat" -> "loose1": ["flat", "loose1", w]); every blend is smooth. The slap (4A) = ["hangL", "flat", w] in 3 f. For 5 -> 6 -> 7 -> 8 simply chain them.
//        o  suck 0..1 on top of any state on the face (nostril breath while asleep: 0.15-0.3) | swing (deg, + = its lower end goes left) | draught 0..1 (swings and turns with t) | hold -1 | 1 = which upper corner holds (-1 = screen left) | first -1 | 1 = which lower corner goes first (1)
//           nose [x, y], mouth [x, y, half width] in hh from x, y (defaults [0, 0.40], [0, 0.57, 0.15]) or teeth: [[x, y, up 1 | -1], ..] SCREEN PX of the tooth tips: the ridges stand exactly there | shadow 0..1 on the skin (1) | paste: false
//        at  hold, finger, corner (the burning corner), corners { ul, ur, bl, br }, bottom, grip, fire
//   pasteFlake({ x, y, k, u, seed })   a frozen crumb of paste that breaks off a corner and falls ~2 hh in u 0..1 (~0.7 s).
//   bell({ x, y, k, ang, ring: null | 0..1 (one ring, 0.7 s: swings, clapper strikes), stand: false })   hand bell, wooden handle, 0.5 x 0.86. ORIGIN = middle of the handle (stand: true -> the middle of its rim on the floor). at: grip, mouth, top.
//   lantern({ x, y, k, swing (deg), t, on 0..1 })   paper lantern on a wire ring, 0.62 x 1.05. ORIGIN = top of the ring (the grip). at: grip, light.
//   stool({ x, y, k (the girl's), ang, push 0..1, t })   ORIGIN = floor, middle between the feet. 1.5 wide, seat 1.62 high. push: it shudders over the floor. at: seat, edgeL, edgeR (where hands push), feet.
//   frostFlakes({ x, y, k, u, n = 4, spread = 0.3, seed })  cracks off lashes and falls | dust({ x, y, k, u, seed })  his landing, both sides of the feet (0.5 s, never white: it must not read as breath)
//   splinters({ x, y, k, u, dir = 180, n = 7, seed })  out of the post (0.4 s) | ash({ x, y, k, t (s since the first), n = 12, seed, glow = 1 })  black flakes with a burning edge, rise and sway
//   tongue(x, y, h, { t, seed, lean })  one tongue of fire.
// Weight: paper 11-15 KB, sucked 27, burn 26, bell 5, lantern 5, stool 5.
import * as JS from "./legend-js-look.mjs";
const { M, E, hash, mix, clamp, lerp } = JS;

// ---------------------------------------------------------------- tools (from legend-re-props.mjs)
export const D = Math.PI / 180, TAU = Math.PI * 2;
export const r1 = (v) => { const q = Math.round(v * 10) / 10; return Object.is(q, -0) ? 0 : q; };
export const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
export const ss = (a, b, v) => ease((v - a) / (b - a));
export const jit = (s, a = 1) => (hash(s) * 2 - 1) * a;
export const mid = (a, b, u = 0.5) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
// ---------------------------------------------------------------- tools
// a closed / open curve through hand-typed points; [x, y, 1] = a cut corner
export function path(P, closed = true) {
  const N = P.length, last = closed ? N : N - 1, at = (i) => P[closed ? (i + N) % N : clamp(i, 0, N - 1)];
  const tan = (i, dir) => { const p = at(i), a = at(i - 1), b = at(i + 1), q = p[2] ? (dir > 0 ? [b[0] - p[0], b[1] - p[1]] : [p[0] - a[0], p[1] - a[1]]) : [b[0] - a[0], b[1] - a[1]], l = Math.hypot(q[0], q[1]) || 1; return [q[0] / l, q[1] / l]; };
  let cx = r1(P[0][0]), cy = r1(P[0][1]), d = `M${cx} ${cy}`; const g = (v) => { const q = String(r1(v)).replace(/^(-?)0\./, "$1."); return q[0] === "-" ? q : " " + q; };
  for (let i = 0; i < last; i++) {
    const a = at(i), b = at(i + 1), ex = r1(b[0]), ey = r1(b[1]);
    if (a[2] && b[2]) { d += "l" + (g(ex - cx) + g(ey - cy)).trimStart(); cx = ex; cy = ey; continue; }
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]) * 0.35, t0 = tan(i, 1), t1 = tan(i + 1, -1);
    d += "c" + (g(a[0] + t0[0] * L - cx) + g(a[1] + t0[1] * L - cy) + g(b[0] - t1[0] * L - cx) + g(b[1] - t1[1] * L - cy) + g(ex - cx) + g(ey - cy)).trimStart(); cx = ex; cy = ey;
  }
  return d + (closed ? "Z" : "");
}
export function sample(P, st = 4) {
  const N = P.length, out = [], at = (i) => i < 0 ? [2 * P[0][0] - P[1][0], 2 * P[0][1] - P[1][1]] : i >= N ? [2 * P[N - 1][0] - P[N - 2][0], 2 * P[N - 1][1] - P[N - 2][1]] : P[i];
  for (let i = 0; i < N - 1; i++) { const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
    for (let q = 0; q < st; q++) { const u = q / st, u2 = u * u, u3 = u2 * u; out.push([0, 1].map((z) => 0.5 * (2 * b[z] + (c[z] - a[z]) * u + (2 * a[z] - 5 * b[z] + 4 * c[z] - d[z]) * u2 + (3 * b[z] - a[z] - 3 * c[z] + d[z]) * u3))); } }
  out.push(P[N - 1].slice(0, 2)); return out;
}
// a soft tube round a centre line: w = [root, ..., tip] half widths or a function of s
export function tubePts(C, w, { tip = true, root = false } = {}) {
  const W = typeof w === "function" ? w : (s) => { const q = s * (w.length - 1), i = Math.min(w.length - 2, Math.floor(q)); return lerp(w[i], w[i + 1], ease(q - i)); };
  const N = C.length, L = [], R = []; let a = 0;
  for (let i = 0; i < N; i++) { const p = C[Math.max(0, i - 1)], q = C[Math.min(N - 1, i + 1)]; a = Math.atan2(q[1] - p[1], q[0] - p[0]); const h = W(i / (N - 1)), s = Math.sin(a), c = Math.cos(a); L.push([C[i][0] + s * h, C[i][1] - c * h]); R.push([C[i][0] - s * h, C[i][1] + c * h]); }
  const cap = (p, an, h) => [-0.75, 0, 0.75].map((v) => [p[0] + Math.cos(an + v) * h * 0.97, p[1] + Math.sin(an + v) * h * 0.97]);
  const a0 = Math.atan2(C[1][1] - C[0][1], C[1][0] - C[0][0]) + Math.PI, fl = (p) => [p[0], p[1], 1];
  if (!tip) { L[N - 1] = fl(L[N - 1]); R[N - 1] = fl(R[N - 1]); } if (!root) { L[0] = fl(L[0]); R[0] = fl(R[0]); }
  return [...L, ...(tip ? cap(C[N - 1], a, W(1)) : []), ...R.reverse(), ...(root ? cap(C[0], a0, W(0)) : [])];
}
const area = (P) => P.reduce((s, p, i) => { const q = P[(i + 1) % P.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0);
export const line = (d, col, w, op) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${r1(w)}" stroke-linecap="round" stroke-linejoin="round"${op != null && op < 1 ? ` opacity="${op}"` : ""}/>`;
export const fill = (d, f, op) => `<path d="${d}" fill="${f}"${op != null && op < 1 ? ` opacity="${r1(op * 10) / 10}"` : ""}/>`;
export function taperLine(P, w, { col = E.ink, a = 0.14, b = 0.3, op = 1, st = 3 } = {}) {
  const C = P.length > 2 ? sample(P, st) : [P[0], mid(P[0], P[1]), P[1]];
  return fill(path(tubePts(C, (s) => w / 2 * Math.max(0.14, Math.min(1, a > 0 ? 0.14 + s / a : 1, b > 0 ? 0.14 + (1 - s) / b : 1)), { tip: false })), col, op);
}
// THE painted form. parts = one point list, or several that melt into ONE silhouette (palm + fingers): one ink round all of them, flat fill, a hard-edged shadow side, what lies on it (clipped), a lamp rim.
//   o: w ink px (0 = none), shade colour, sh [dx, dy] px the lit shape is pushed off the shadow, inside: svg | (id) => svg, rim colour + rimd [dx, dy], cut: svg id of a clip for the whole
export function form(parts, col, o = {}) {
  const L = (typeof parts === "string" ? [parts] : Array.isArray(parts[0]?.[0]) ? parts : [parts]).map((p) => typeof p === "string" ? p : path(area(p) < 0 ? [...p].reverse() : p));
  const id = JS.uid("f"), w = o.w ?? 6, [sx, sy] = o.sh ?? [0, 0], u = (x, y, a) => `<use href="#${id}"${x || y ? ` x="${r1(x)}" y="${r1(y)}"` : ""} ${a}/>`;
  let s = `<defs><path id="${id}" d="${L.join("")}"/></defs>`;
  if (w > 0) { const st = `fill="none" stroke="${o.ink ?? E.ink}" stroke-width="${r1(w * 2)}" stroke-linejoin="round"`; s += u(0, 0, st) + (o.swell === 0 ? "" : u(w * 0.24, w * 0.26, st)); }
  const has = o.shade || o.inside || o.rim;
  if (!has) return s + u(0, 0, `fill="${col}"`);
  s += `<clipPath id="${id}c"><use href="#${id}"/></clipPath>` + u(0, 0, `fill="${o.shade ?? col}"`) + `<g clip-path="url(#${id}c)">`;
  if (o.shade) s += u(sx, sy, `fill="${col}"`);
  if (o.inside) s += typeof o.inside === "function" ? o.inside(id) : o.inside;
  if (o.rim) { const [rx, ry] = o.rimd ?? [-6, 4]; s += `<path fill-rule="evenodd" transform="translate(${r1(rx)} ${r1(ry)})" d="M-3000-3000H4000V4000H-3000Z${L.join("")}" fill="${o.rim}" opacity="${o.rimo ?? 0.85}"/>`; }
  return s + `</g>`;
}
// local units -> screen: P(list), p([x, y]), w(units)
export function loc({ x = 0, y = 0, k = 1, ang = 0, flip = false } = {}) {
  const c = Math.cos(ang * D) * k, s = Math.sin(ang * D) * k, m = flip ? -1 : 1;
  const p = ([u, v, z]) => { const a = u * m; return z ? [x + a * c - v * s, y + a * s + v * c, 1] : [x + a * c - v * s, y + a * s + v * c]; };
  const P = (L) => L.map(p), T = (L, closed = true) => path(P(L), closed);
  const ov = (cx, cy, rx, ry, n = 8, a0 = 0) => Array.from({ length: n }, (_, i) => { const a = a0 + i / n * TAU; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]; });
  return { p, P, T, ov, k, ang, w: (u) => u * k, ink: Math.min(9, Math.max(3.2, 0.024 * k)) };
}
const C1 = (P) => P.map((p) => [p[0], p[1], 1]);
const whole = (back, front, at) => ({ svg: back + front, back, front, at });
// ---------------------------------------------------------------- fire on paper (from re-paper.mjs)
const f1 = r1, poly = (P, c = true) => "M" + P.map((p) => `${r1(p[0])},${r1(p[1])}`).join("L") + (c ? "Z" : ""), { smoothPath, uid } = JS;
const along = (L, u) => { const D = [0]; for (let i = 1; i < L.length; i++) D.push(D[i - 1] + Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1])); const T = clamp(u, 0, 1) * D[D.length - 1]; let i = 1; while (i < L.length - 1 && D[i] < T) i++; const v = (T - D[i - 1]) / (D[i] - D[i - 1] || 1); return [lerp(L[i - 1][0], L[i][0], v), lerp(L[i - 1][1], L[i][1], v)]; };
// ---- fronts: a line, resampled by length, with teeth; a region on one side of it
const BIG = 4000;
const frame = (L, side) => { const a = L[0], b = L[L.length - 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], N = [-u[1], u[0]]; let s = side ?? 1; if (Array.isArray(s)) { const p = along(L, 0.5); s = (s[0] - p[0]) * N[0] + (s[1] - p[1]) * N[1] >= 0 ? 1 : -1; } return { u, N: [N[0] * s, N[1] * s] }; };
const resample = (L, step) => { let len = 0; for (let i = 1; i < L.length; i++) len += Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1]); const m = clamp(Math.round(len / step), 2, 90); return Array.from({ length: m + 1 }, (_, i) => along(L, i / m)); };
const shift = (L, N, f) => L.map((p, i) => { const v = f(i); return [p[0] + N[0] * v, p[1] + N[1] * v]; });
const region = (L, { u, N }) => { const a = L[0], b = L[L.length - 1], A = [a[0] - u[0] * BIG, a[1] - u[1] * BIG], B = [b[0] + u[0] * BIG, b[1] + u[1] * BIG]; return poly([A, ...L, B, [B[0] + N[0] * BIG, B[1] + N[1] * BIG], [A[0] + N[0] * BIG, A[1] + N[1] * BIG]]); };
const alphaMask = (id, uses) => `<mask id="${id}" maskUnits="userSpaceOnUse" x="-900" y="-600" width="3600" height="3600" style="mask-type:alpha">${uses.map((u) => `<use href="#${u}"/>`).join("")}</mask>`;

export function tongue(x, y, h, o = {}) {
  const t = o.t ?? 0, q = o.seed ?? 1, sw = Math.sin(t * 9 + q * 5) * 0.14 + Math.sin(t * 15 + q * 3) * 0.07 + (o.lean ?? 0), H = h * (0.82 + 0.18 * Math.sin(t * 12 + q * 7)), P = (s, m) => smoothPath([[-0.2, 0], [-0.27, -0.2], [-0.15 + sw * 0.3, -0.5], [-0.13 + sw * 0.7, -0.72], [sw * 1.2, -1], [0.08 + sw * 0.8, -0.66], [0.19 + sw * 0.4, -0.46], [0.25, -0.18], [0.17, 0]].map(([a, b]) => [x + a * H * s, y + b * H * s - m * H]), true, 1);
  return `<path d="${P(1, 0)}" fill="${E.halo}" stroke="${M.redD}" stroke-width="${f1(Math.max(2, h * 0.03))}"/><path d="${P(0.72, -0.01)}" fill="${E.flame}"/><path d="${P(0.4, -0.01)}" fill="${E.flameCore}"/>`;
}
const wobble = (L, N, k, t, seed) => shift(L, N, (i) => 0.022 * k * (Math.sin(t * 2.3 + i * 0.9 + seed) + 0.8 * Math.sin(t * 3.7 + i * 2.1) + (hash(seed + i * 2.9) - 0.5) * 2.4));
function emberParts(line, o) {
  const k = o.k ?? 300, seed = o.seed ?? 1, t = o.t ?? 0, F = frame(line, o.side), L = wobble(resample(line, 0.075 * k), F.N, k, t, seed), W = 0.06 * k * (o.wide ?? 1), cb = 0.15 * k * (o.char ?? 1);
  const out = shift(L, F.N, (i) => -cb * (0.45 + 0.75 * hash(seed + i * 4.3))), wv = (a, b) => smoothPath([...shift(L, F.N, (i) => a * (0.75 + 0.5 * hash(seed + i * 1.9) + 0.18 * Math.sin(t * 6 + i))), ...shift(L, F.N, (i) => -b * (0.75 + 0.5 * hash(seed + i * 7.7) + 0.18 * Math.sin(t * 5 + i * 1.7))).reverse()], true, 0.7);
  const band = `<path d="${wv(W * 1.9, 0)}" fill="${mix(E.char, M.redD, 0.45)}" opacity=".5"/><path d="${poly([...shift(L, F.N, () => W * 0.55), ...out.slice().reverse()])}" fill="${E.char}"/>`
    + `<path d="${out.map((p, i) => i % 3 === 1 ? `M${f1(p[0] + F.N[0] * cb * 0.5)},${f1(p[1] + F.N[1] * cb * 0.5)}l${f1(F.u[0] * W * 0.5)},${f1(F.u[1] * W * 0.5)}` : "").join("")}" stroke="${E.halo}" stroke-width="${f1(W * 0.24)}" stroke-linecap="round" fill="none"/>`;
  const hot = `<path d="${wv(W * 0.8, W * 0.55)}" fill="${E.halo}"/><path d="${wv(W * 0.52, W * 0.42)}" fill="${E.ember}"/><path d="${wv(W * 0.2, W * 0.22)}" fill="${E.emberCore}"/>`;
  let fl = "", sp = ""; const fa = o.flames ?? 0;
  if (fa > 0) for (let i = 1; i < L.length - 1; i += 2) { const h = 0.34 * k * fa * (0.45 + 0.9 * hash(seed + i * 3.3)) * (0.8 + 0.2 * Math.sin(t * 7 + i * 2)); fl += tongue(L[i][0], L[i][1] + W * 0.4, h, { t: t + i, seed: seed + i }); }
  for (let i = 0; i < (o.sparks ?? 5); i++) { const r = 0.7 + 0.5 * hash(seed + i * 3), q = t * r + hash(seed + i * 9), ph = q % 1, c = Math.floor(q), p = along(L, lerp(...(o.span ?? [0, 1]), hash(seed + i * 5 + c * 2.3))), z = 0.022 * k * (1 - ph) * (0.8 + hash(seed + i)), x = p[0] + Math.sin(ph * 5 + i) * 0.1 * k + (hash(seed + i + c) - 0.5) * 0.3 * k * ph, y = p[1] - ph * 0.75 * k; if (z > 1) sp += `M${f1(x)},${f1(y - z * 1.5)}L${f1(x + z)},${f1(y)}L${f1(x)},${f1(y + z * 1.5)}L${f1(x - z)},${f1(y)}Z`; }
  return { F, L, W, cb, out, band, hot, fl, sp: sp ? `<path d="${sp}" fill="${E.ember}"/>` : "" };
}
const ember = (line, o = {}) => { const p = emberParts(line, o); return `<g>${p.band}${p.fl}${p.hot}${p.sp}</g>`; };
function burnAway(o) {
  const p = emberParts(o.line, o), id = uid("b"), edge = o.keep ? null : region(shift(p.out, p.F.N, () => 0), p.F), burnt = o.keep ? `<path d="${region(p.L, { u: p.F.u, N: [-p.F.N[0], -p.F.N[1]] })}" fill="${E.char}" opacity=".86"/>` : "";
  return `${edge ? `<clipPath id="${id}"><path d="${edge}"/></clipPath>` : ""}<g${edge ? ` clip-path="url(#${id})"` : ""}><g id="${id}g">${o.svg}</g></g>${alphaMask(id + "m", [id + "g"])}<g mask="url(#${id}m)">${burnt}${p.band}${p.hot}</g>${p.fl ? `<g mask="url(#${id}n)">${p.fl}</g><mask id="${id}n" maskUnits="userSpaceOnUse" x="-900" y="-600" width="3600" height="3600" style="mask-type:alpha">${[[0, 0], [-0.07, -0.1], [0.07, -0.1], [-0.03, -0.26], [0.03, -0.26]].map(([a, b]) => `<use href="#${id}g" x="${f1(a * (o.k ?? 300))}" y="${f1(b * (o.k ?? 300))}"/>`).join("")}</mask>` : ""}${p.sp}`;
}
// ---------------------------------------------------------------- THE PAPER: a real sheet: every point of it goes through the same bends, so all states melt into one another
const HW = 0.21, LEN = 1.05;
//  p: where on the sheet it is held (px, pv) | f: where on the face that point sits (fx, fy) | swing, turn, pitch deg | curls 0..1: ul ur bl br | bow (belly toward us), bend, wave (rad along its length) | suck | dx dy (falls)
const Z0 = { px: 0, pv: 0, fx: 0, fy: 0, swing: 0, turn: 0, pitch: 0, ul: 0, ur: 0, bl: 0, br: 0, bow: 0, bend: 0, wave: 0, suck: 0, face: 1 };
const HANG = { px: -0.165, pv: 0.03, fx: -0.13, fy: 0.02 }, ST = {
  flat: {}, hangL: { ...HANG, swing: 8, ur: 0.42, br: 0.2, bow: 0.02, bend: 0.12 }, loose1: { br: 0.78, bow: 0.012 }, loose2: { br: 0.84, bl: 0.66, bow: 0.02 },
  last: { ...HANG, swing: 11, ur: 0.56, br: 0.62, bl: 0.42, bow: 0.02, bend: 0.2, turn: -12 }, held: { px: 0, pv: 0.05, bend: 0.32, wave: 0.3, br: 0.26, bl: 0.12, face: 0 } };
const blend = (a, b, w) => { const o = {}; for (const k of Object.keys(Z0)) o[k] = lerp(a[k] ?? Z0[k], b[k] ?? Z0[k], w); return o; };
function stateOf(s, u, o) {
  if (Array.isArray(s)) return blend(stateOf(s[0], u, o), stateOf(s[1], u, o), ease(s[2]));
  if (s === "sucked") return blend(blend(ST.hangL, { ...ST.hangL, suck: 1, swing: 5, ur: 0.2, br: 0, bow: 0, bend: -0.04 }, ease(u)), {}, 0);
  if (s === "finger") { const p = ss(0, 0.28, u), l = ss(0.52, 1, u), v = blend(ST.last, { ...ST.last, ur: 0.03, turn: 0, swing: 5, bend: 0.1, bl: 0.4 }, p); return blend(v, { ...ST.last, ur: 1.0, swing: 13, turn: -6, bend: 0.34 }, l); }
  if (s === "off") { const v = stateOf("finger", 1, o), w = ss(0, 0.3, u), d = o.drop ?? 3.4, y = d * (0.12 * u + 0.88 * u ** 1.7), sw = Math.sin(u * 8.6);
    return { ...blend(v, { px: 0, pv: 0.5, fx: 0, fy: 0.5, ur: 0.1, br: 0.1, bl: 0.05, face: 0 }, w), swing: v.swing * (1 - w) + w * (34 * sw - 14), pitch: -300 * u ** 1.25, turn: lerp(v.turn, 38 * Math.sin(u * 7 + 1), w), bend: lerp(v.bend, 1.0, w), wave: 0.5 * w, fx: lerp(v.fx, 0.42 * sw * u, w), fy: lerp(v.fy, 0.5, w) + y }; }
  if (s === "burn") return { ...blend({}, ST.held, 1), bend: 0.32 + 0.5 * u, wave: 0.3 + 0.35 * u, bl: 0.12 * (1 - ss(0, 0.2, u)), br: 0.26 * (1 - ss(0, 0.2, u)) };
  if (!ST[s]) throw new Error(`js paper: no state "${s}"`); return blend({}, ST[s], 1);
}
// the painted strokes, in sheet units: S-curls, waves and drops. Ornament only, never a sign of writing.
const spin = (cx, cy, r0, r1_, a0, a1, m = 12) => Array.from({ length: m }, (_, i) => { const a = lerp(a0, a1, i / (m - 1)) * D, r = lerp(r0, r1_, (i / (m - 1)) ** 0.85); return [cx + Math.cos(a) * r, cy - Math.sin(a) * r]; });
const place = (P, cx, cy, h, m) => P.map(([x, y]) => [cx + x * h * m, cy + y * h]);
// a cloud vine: two tight curls on one long stem, and a small tendril that rolls out on each side of it
const vine = (cx, cy, h, b, m = 1) => { const U = spin(0.05, -0.33, 0.03, 0.17, -330, 205), W = [[-0.02, -0.04], [0.09, -0.12], [0.2, -0.12], ...spin(0.25, -0.05, 0.075, 0.018, 60, -330, 9)]; return [[place([...U, ...U.map(([x, y]) => [-x, -y]).reverse()], cx, cy, h, m), b], [place(W, cx, cy, h, m), b * 0.72], [place(W.map(([x, y]) => [-x, -y]), cx, cy, h, m), b * 0.72]]; };
const PAINT = [...vine(0, 0.265, 0.47, 0.027), ...vine(0, 0.8, 0.34, 0.025, -1), [[[-0.1, 0.545], [-0.035, 0.555], [0.03, 0.541], [0.1, 0.55]], 0.018]];
const clipH = (P, f) => { const R = []; P.forEach((p, i) => { const q = P[(i + 1) % P.length], a = f(p), b = f(q); if (a >= 0) R.push(p); if (a >= 0 !== b >= 0) { const w = a / (a - b); R.push([lerp(p[0], q[0], w), lerp(p[1], q[1], w)]); } }); return R; };
const dense = (P, st = 0.055) => P.flatMap((p, i) => { const q = P[(i + 1) % P.length], m = Math.max(1, Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / st)); return Array.from({ length: m }, (_, j) => [lerp(p[0], q[0], j / m), lerp(p[1], q[1], j / m)]); });
export function paper(o = {}) {
  const { x = 540, y = 600, k = 400, ang = 0, yaw = 0, state = "flat", u = 0, t = 0, seed = 1 } = o, hold = o.hold ?? -1, first = o.first ?? 1, mir = hold < 0 ? 1 : -1, w = Math.min(9, Math.max(3.2, 0.02 * k));
  const S = stateOf(state, u, o); if (o.suck) S.suck = Math.max(S.suck, o.suck); const dr = o.draught ?? 0; S.swing += (o.swing ?? 0) * mir + dr * (9 * Math.sin(t * 4.1) + 3 * Math.sin(t * 7.3)); S.turn += dr * (26 * Math.sin(t * 4.1 + 0.8) - 8); S.bend += dr * 0.25 * Math.sin(t * 4.1 - 0.7);
  if (first * mir < 0) [S.bl, S.br] = [S.br, S.bl];
  const N = o.nose ?? [0, 0.4], MO = o.mouth ?? [0, 0.57, 0.15], sk = S.suck, vm = MO[1];
  // --- the sheet in space
  const curls = [["ul", -HW, 0, -0.66, -0.75], ["ur", HW, 0, 0.66, -0.75], ["bl", -HW, LEN, -0.62, 0.78], ["br", HW, LEN, 0.62, 0.78]].filter(([n]) => S[n] > 0.02).map(([n, cx, cy, nx, ny]) => { const l = Math.hypot(nx, ny), a = S[n]; return { n, cx, cy, nx: nx / l, ny: ny / l, size: (n[0] === "b" ? 0.4 : 0.46) * a, r: lerp(0.15, n[0] === "b" ? 0.07 : 0.085, clamp(a)), tm: 2.75 * clamp(a * 1.35) }; });
  const depth = (c, [a, v]) => (a - c.cx) * c.nx + (v - c.cy) * c.ny + c.size, NB = 24, BY = [0], BZ = [0];
  for (let i = 0; i < NB; i++) { const q = (i + 0.5) / NB, ph = S.bend * q * 1.6 + S.wave * Math.sin(q * 6.283 - (S.face < 0.5 ? t * 3 : 0)); BY.push(BY[i] + Math.cos(ph) * LEN / NB); BZ.push(BZ[i] + Math.sin(ph) * LEN / NB); }
  const len = (T, v) => { const q = v / LEN * NB, i = clamp(Math.floor(q), 0, NB - 1); return T[i] + (T[i + 1] - T[i]) * (q - i); };
  const sw = S.swing * D, tu = S.turn * D, pi = S.pitch * D, cy = Math.cos(yaw * D), sy = Math.sin(yaw * D), ca = Math.cos(ang * D) * k, sa = Math.sin(ang * D) * k;
  const noseZ = (v) => S.face * (0.17 * ss(0.06, N[1], v) - 0.03 * ss(N[1], 1.0, v) - sk * 0.1 * Math.exp(-(((v - vm) / 0.12) ** 2)));
  const curl3 = ([a, v]) => { let A = a, V = v, z = 0; for (const c of curls) { const d = depth(c, [a, v]); if (d > 0) { const th = Math.min(d / c.r, c.tm), g = d - th * c.r, m = c.r * Math.sin(th) + g * Math.cos(th) - d; A += c.nx * m; V += c.ny * m; z += c.r * (1 - Math.cos(th)) + g * Math.sin(th); } } return [A, V, z]; };
  const [pA, pV, pZ] = curl3([S.px, S.pv]), pv0 = [pA, len(BY, pV), len(BZ, pV) + pZ];
  const toScreen = (X, Y, Z) => { const a = X * mir * cy + Z * sy; return [x + a * ca - Y * sa, y + a * sa + Y * ca]; };
  const map3 = ([a, v]) => {
    let [A, V, z] = curl3([a, v]);
    const pin = sk * 0.2 * Math.exp(-(((v - vm) / 0.15) ** 2)); A *= 1 - pin; V -= sk * 0.05 * ss(vm, LEN, v);
    let Y = len(BY, V), Z = len(BZ, V) + z + S.bow * Math.sin(Math.PI * clamp(V / LEN)) * (1 - (a / HW) ** 2 * 0.5); let X = A - pv0[0]; Y -= pv0[1]; Z -= pv0[2];
    [X, Z] = [X * Math.cos(tu) + Z * Math.sin(tu), Z * Math.cos(tu) - X * Math.sin(tu)]; [Y, Z] = [Y * Math.cos(pi) - Z * Math.sin(pi), Z * Math.cos(pi) + Y * Math.sin(pi)]; [X, Y] = [X * Math.cos(sw) - Y * Math.sin(sw), X * Math.sin(sw) + Y * Math.cos(sw)];
    X += S.fx; Y += S.fy; return [X, Y, Z + noseZ(clamp(Y, 0, 1.3))];
  };
  const map = (p) => toScreen(...map3(p)), jac = (p) => { const e = 0.004, a = map([p[0] - e, p[1]]), b = map([p[0] + e, p[1]]), c = map([p[0], p[1] - e]), d = map([p[0], p[1] + e]); return ((b[0] - a[0]) * (d[1] - c[1]) - (b[1] - a[1]) * (d[0] - c[0])) * mir; };
  // --- which side of the paper looks at us: the sheet is cut where it turns over
  const SHEET = [[-0.205, 0.004], [-0.07, 0], [0.08, 0.005], [0.208, 0], [0.204, 0.3], [0.21, 0.62], [0.217, 1.046], [0.12, 1.052], [0, 1.03], [-0.1, 1.045], [-0.216, 1.05], [-0.212, 0.7], [-0.205, 0.35]];
  let base = SHEET; const tips = [];
  for (const c of curls) { const at = (d) => [c.cx + c.nx * (d - c.size), c.cy + c.ny * (d - c.size)], s0 = jac(at(0.001)) >= 0; let d0 = null; for (let i = 1; i <= 16; i++) { const d = c.size * i / 16; if (jac(at(d)) >= 0 !== s0) { let lo = c.size * (i - 1) / 16, hi = d; for (let j = 0; j < 9; j++) { const m = (lo + hi) / 2; if (jac(at(m)) >= 0 === s0) lo = m; else hi = m; } d0 = lo; break; } }
    c.d = d0 ?? c.size * 1.01; if (d0 != null && c.size - d0 > 0.004) { tips.push({ c, P: clipH(SHEET, (p) => depth(c, p) - d0), front: !s0 }); base = clipH(base, (p) => d0 - depth(c, p)); } }
  const cutV = [0]; { const M0 = 42; let s = jac([0, 0.02]) >= 0; for (let i = 1; i <= M0; i++) { const v = lerp(0.02, LEN - 0.02, i / M0), q = jac([0, v]) >= 0; if (q !== s) { let lo = v - (LEN - 0.04) / M0, hi = v; for (let j = 0; j < 9; j++) { const m = (lo + hi) / 2; if (jac([0, m]) >= 0 === s) lo = m; else hi = m; } cutV.push(lo); s = q; } } } cutV.push(LEN + 0.1);
  const bodies = cutV.slice(1).map((b, i) => { const a = cutV[i] - (i ? 0 : 0.1), P = cutV.length === 2 ? base : clipH(clipH(base, (p) => p[1] - a), (p) => b - p[1]), vm0 = (Math.max(a, 0) + Math.min(b, LEN)) / 2; return { P, a, b, front: jac([0, vm0]) >= 0, z: map3([0, vm0])[2] }; }).filter((b) => b.P.length > 2).sort((a, b) => a.z - b.z);
  // --- draw
  const wob2 = (p, i) => [p[0], p[1] + 0], shape = (P) => dense(P).map((p, i) => map(wob2(p, i))), dOf = (Q) => poly(Q), backC = mix(M.papL, M.pap, 0.3), backS = mix(M.pap, M.papS, 0.6), deep = mix(M.papS, M.redD, 0.38);
  const inkO = (d) => `<path d="${d}" fill="none" stroke="${M.ink}" stroke-width="${r1(w * 2)}" stroke-linejoin="round"/>`;
  const strokes = (keep) => PAINT.map(([P, b], i) => { const runs = [[]]; for (const p of P.length > 9 ? P : sample(P, 3)) { if (keep(p)) runs[runs.length - 1].push(p); else if (runs[runs.length - 1].length) runs.push([]); } return runs.filter((r) => r.length > 2).map((r) => { const n = r.length, L = [], R = []; r.forEach((p, j) => { const a = r[Math.max(0, j - 1)], c = r[Math.min(n - 1, j + 1)], l = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1, q = j / (n - 1), h = b / 2 * Math.min(1, 0.45 + q * 9, 0.25 + (1 - q) * 5) * (0.88 + 0.2 * Math.sin(j * 0.7 + i * 2)), nx = -(c[1] - a[1]) / l * h, ny = (c[0] - a[0]) / l * h; L.push(map([p[0] + nx, p[1] + ny])); R.push(map([p[0] - nx, p[1] - ny])); }); return path([...L, ...R.reverse()]); }).join(""); }).join("");
  const region2 = (P, clip) => { const Q = clip(P); return Q.length > 2 ? poly(dense(Q, 0.09).map(map)) : ""; };
  let s = "", sh = "";
  for (const b of bodies) {
    const Q = shape(b.P), d = dOf(Q), id = uid("pp"); if (S.face > 0.5 && o.shadow !== 0) sh += d;
    let g = `<path d="${d}" fill="${b.front ? M.pap : backC}"/>`;
    if (b.front) {
      const side = clipH(b.P, (p) => p[0] - 0.135 - 0.02 * Math.sin(p[1] * 7)), lowV = (a) => 0.968 + 0.013 * Math.sin(a * 21 + 1), low = clipH(dense(b.P, 0.05), (p) => p[1] - lowV(p[0])), rim = Array.from({ length: 9 }, (_, i) => -0.21 + i * 0.0525).map((a) => [a, lowV(a) + 0.012]).filter((p) => p[1] < b.b && curls.every((c) => depth(c, p) < c.d));
      g += (side.length > 2 ? fill(poly(dense(side, 0.09).map(map)), mix(M.pap, M.papS, 0.55)) : "") + (low.length > 2 ? fill(poly(low.map(map)), M.papS) : "") + (rim.length > 1 ? line(poly(rim.map(map), false), deep, w * 0.35) : "");
      g += line(poly(dense([[-0.193, 0.02], [-0.193, 0.94]], 0.09).map(map), false), M.papL, w * 1.1);
      const cr = [[[-0.21, 0.36], [-0.05, 0.352], [0.21, 0.366]], [[-0.21, 0.71], [0.02, 0.7], [0.21, 0.712]]]; for (const c of cr) g += line(poly(c.map(map), false), M.papS, w * 0.4) + line(poly(c.map(([a, v]) => map([a, v + 0.008])), false), M.papL, w * 0.35, 0.8);
      g += [...Array(9)].map((_, i) => { const a = lerp(-0.17, 0.12, hash(seed + i * 3.3)), v = lerp(0.05, 0.92, hash(seed + i * 5.7)), l = 0.02 + 0.03 * hash(seed + i); return line(poly([map([a, v]), map([a + l, v + l * (hash(seed + i * 9) - 0.5)])], false), i % 2 ? M.papS : M.papL, w * 0.28, 0.8); }).join("");
      const kp = (p) => p[1] >= b.a && p[1] <= b.b && curls.every((c) => depth(c, p) < c.d - 0.002), ds = strokes(kp); g += `<defs><path id="${id}r" d="${ds}"/></defs><use href="#${id}r" x="${r1(w * 0.3)}" y="${r1(w * 0.35)}" fill="${M.redD}"/><use href="#${id}r" fill="${M.red}"/>`;
    } else { const ds = strokes((p) => p[1] >= b.a && p[1] <= b.b && curls.every((c) => depth(c, p) < c.d - 0.002)); g += `<path d="${ds}" fill="${mix(backC, M.red, 0.22)}"/>` + region2B(b.P); }
    for (const c of curls) if (c.d > 0.01) { const f = Math.max(0, c.d * 0.42), q = clipH(b.P, (p) => depth(c, p) - f); if (q.length > 2 && b.front) g += `<path d="${poly(dense(q, 0.09).map(map))}" fill="${M.papS}" opacity="0.55"/>`; }
    if (sk > 0.02 && b.front) g += suckMarks();
    // the shadow a curled corner throws on the sheet
    for (const T of tips) g += `<path d="${poly(dense(T.P).map(map))}" transform="translate(${r1(-T.c.nx * mir * w * 1.6)} ${r1(w * 2.4)})" fill="${deep}" opacity="0.75"/>`;
    s += `<clipPath id="${id}"><path d="${d}"/></clipPath>${inkO(d)}<g clip-path="url(#${id})">${g}</g>`;
  }
  function region2B(P) { const q = clipH(P, (p) => -p[0] - 0.1); return q.length > 2 ? fill(poly(dense(q, 0.09).map(map)), mix(backC, M.papS, 0.6)) : ""; }
  for (const T of tips) { const d = poly(dense(T.P).map(map)), id = uid("pt"), c = T.c, q = clipH(T.P, (p) => c.d + (c.size - c.d) * 0.42 - depth(c, p)); s += `<clipPath id="${id}"><path d="${d}"/></clipPath>${inkO(d)}<g clip-path="url(#${id})"><path d="${d}" fill="${T.front ? M.pap : backC}"/>${q.length > 2 ? fill(poly(dense(q, 0.09).map(map)), backS) : ""}</g>`; }
  // --- pulled against nose and teeth: drawn where the FACE has them, seen through the sheet
  function suckMarks() {
    const a = sk, e = ease(a), P = (X, Y, z = 0.12) => toScreen(X * mir, Y, z), C = (cx, cy2, rx, ry, n = 9, z) => JS.smoothPath(Array.from({ length: n }, (_, i) => { const q = i / n * TAU; return P(cx + Math.cos(q) * rx, cy2 + Math.sin(q) * ry, z); }), true, 1), dk = mix(M.papS, M.maw, 0.42), dk2 = mix(M.papS, M.maw, 0.7); let g = "";
    const [mx, my, mw] = [MO[0], MO[1], MO[2] ?? 0.15], mh = 0.092 * (0.35 + 0.65 * e);
    // folds that run to the mouth from every edge
    for (const [a0, r0, r1_, b] of [[200, 1.15, 2.1, 0.02], [172, 1.2, 1.9, 0.014], [146, 1.2, 2.3, 0.022], [118, 1.25, 2.7, 0.018], [88, 1.3, 3.0, 0.02], [60, 1.25, 2.6, 0.016], [32, 1.2, 2.2, 0.022], [8, 1.2, 1.9, 0.014], [-20, 1.15, 2.1, 0.02], [-48, 1.3, 1.9, 0.014], [228, 1.3, 1.9, 0.014]]) { const q = a0 * D, c = Math.cos(q), z = Math.sin(q), pt = (r) => P(mx + c * mw * r, my + z * 0.105 * r); g += taperLine([pt(r0), pt((r0 + lerp(r0, r1_, e)) / 2 + 0.04), pt(lerp(r0, r1_, e))], b * k * e * 1.15, { col: deep, a: 0.1, b: 0.7 }) + taperLine([pt(r0), pt(lerp(r0, r1_, e * 0.85))].map((p) => [p[0] - b * k * 0.7, p[1] - b * k * 0.35]), b * k * 0.6 * e, { col: M.papL, a: 0.1, b: 0.7 }); }
    // nose: lit bridge, two sides, two black nostril dents
    g += taperLine([P(N[0] - 0.045, N[1] - 0.27, 0.05), P(N[0] - 0.05, N[1] - 0.1), P(N[0] - 0.092, N[1] - 0.005)], 0.022 * k * e, { col: deep, a: 0.4, b: 0.2 }) + taperLine([P(N[0] + 0.045, N[1] - 0.27, 0.05), P(N[0] + 0.05, N[1] - 0.1), P(N[0] + 0.092, N[1] - 0.005)], 0.022 * k * e, { col: deep, a: 0.4, b: 0.2 }) + taperLine([P(N[0], N[1] - 0.26, 0.08), P(N[0], N[1] - 0.06, 0.16)], 0.026 * k * e, { col: M.papL, a: 0.4, b: 0.3 });
    for (const q of [-1, 1]) g += fill(C(N[0] + q * 0.046, N[1] + 0.012, 0.036 * e + 0.004, 0.03 * e, 7), deep) + fill(C(N[0] + q * 0.046, N[1] + 0.016, 0.026 * e, 0.021 * e, 7), dk2);
    // the open mouth: hollow, then every tooth as a ridge
    g += fill(C(mx, my, mw * 1.2 * (0.6 + 0.4 * e), mh * 1.3, 11), deep, 0.9) + fill(C(mx, my, mw * (0.6 + 0.4 * e), mh, 11), dk) + fill(C(mx, my, mw * 0.82 * e, mh * 0.42 * e, 11), dk2);
    const T = o.teeth ?? [...Array.from({ length: 7 }, (_, i) => { const q = (i - 3) / 3.4; return [...P(mx + q * mw * 0.93, my - 0.004 + 0.01 * (i % 2)), -1, q]; }), ...Array.from({ length: 6 }, (_, i) => { const q = (i - 2.5) / 3.1; return [...P(mx + q * mw * 0.86, my + 0.022 - 0.01 * (i % 2)), 1, q]; })];
    T.forEach(([X, Y, up = -1, q = 0], i) => { const l = (0.082 - 0.035 * q * q + 0.026 * (hash(seed + i * 3) - 0.3)) * k * (0.35 + 0.65 * e), h = 0.0185 * k * e * Math.max(0.45, cy), rx = -sa / k * up, ry = ca / k * up, px = -ry, py = rx, L = (s0, f, z = 0) => path([[X + px * h * 0.3 * f + s0, Y + py * h * 0.3 * f + z], [X + px * h * f + rx * l * 0.45 + s0, Y + py * h * f + ry * l * 0.45 + z], [X + px * h * 0.95 * f + rx * l + s0, Y + py * h * 0.95 * f + ry * l + z], [X - px * h * 0.95 * f + rx * l + s0, Y - py * h * 0.95 * f + ry * l + z], [X - px * h * f + rx * l * 0.45 + s0, Y - py * h * f + ry * l * 0.45 + z], [X - px * h * 0.3 * f + s0, Y - py * h * 0.3 * f + z]]);
      g += fill(L(h * 0.42, 1.12, h * 0.3), dk2) + fill(L(0, 1), M.pap) + fill(L(-h * 0.22, 0.5, -h * 0.1), M.papL); });
    return `<g opacity="${r1(clamp(a * 5) * 10) / 10}">${g}</g>`;
  }
  // --- frozen paste: what still holds, and what stayed on the skin
  let crumbs = "", left = ""; if (S.face > 0.5 && o.paste !== false) { const lump = (p, r, sd, c1) => { const q = path(Array.from({ length: 6 }, (_, i) => { const a = i / 6 * TAU, l = r * (0.65 + 0.6 * hash(sd + i * 2.7)); return [p[0] + Math.cos(a) * l * 1.35, p[1] + Math.sin(a) * l]; })); return `<path d="${q}" fill="${c1}" stroke="${M.ink}" stroke-width="${r1(w * 0.55)}"/>`; }; const loosen = clamp(Math.abs(S.fx) / 0.13);
    for (const [a, v, r, i] of [[-0.17, 0.018, 0.018, 1], [-0.115, 0.004, 0.012, 2], [-0.19, 0.052, 0.012, 3]]) crumbs += lump(map([a, v]), r * k, seed + i, i === 2 ? M.papL : M.frostF);
    for (const [a, v, r, i] of [[0.02, 0.01, 0.011, 4], [0.12, 0.012, 0.016, 5], [0.175, 0.026, 0.013, 6]]) { const c = lump(toScreen(a, v, 0), r * k, seed + i, i === 5 ? M.papL : M.frostF); if (loosen > 0.3) left += c; else crumbs += c; } }
  const shd = sh ? `<path d="${sh}" transform="translate(${r1(0.018 * k)} ${r1(0.03 * k)})" fill="${M.ink}" opacity="${r1(0.32 * (o.shadow ?? 1) * 10) / 10}"/>` : "", corners = { ul: map([-HW, 0]), ur: map([HW, 0]), bl: map([-HW, LEN]), br: map([HW, LEN]) };
  const press = map([0.14, 0.09]), hook = map([0.19, 0.03]), at = { hold: map([S.px, S.pv]), corners, bottom: map([0, LEN]), grip: map([0, 0.05]), corner: map([(o.side ?? -1) * mir * HW, LEN]), finger: state === "finger" ? mid(press, hook, ss(0.5, 0.72, u)) : press };
  s = `<g>${s}</g>`;
  if (state === "burn" && u > 0) {                               // the fire: a line across the sheet, from a lower corner to the pinch
    const sd = (o.side ?? -1) * mir, n = [sd * -0.42, -0.91], tn = [-n[1], n[0]], q = lerp(-0.03, 1.3, u), c0 = [sd * HW + n[0] * q, LEN + n[1] * q], on = (r) => [c0[0] + tn[0] * r + n[0] * 0.035 * Math.sin(r * 21 + u * 9), c0[1] + tn[1] * r + n[1] * 0.035 * Math.sin(r * 21 + u * 9)], ln = [-0.75, -0.45, -0.25, -0.12, 0, 0.12, 0.25, 0.45, 0.75].map((r) => map(on(r))), ah = map([c0[0] + n[0] * 0.3, c0[1] + n[1] * 0.3]);
    let fire = ""; { const fa = ss(0, 0.12, u) * (1 - 0.7 * ss(0.82, 1, u)), inS = ([a, v]) => Math.min(HW - Math.abs(a), v, LEN - v), rs = Array.from({ length: 81 }, (_, i) => -0.8 + i * 0.02).filter((r) => inS(on(r)) > 0); if (rs.length > 1) { const r0 = rs[0], r1b = rs[rs.length - 1], m = 5; [0, 4, 1, 3, 2].forEach((i) => { const z = (i + 0.5) / m, p = map(on(lerp(r0, r1b, z))), h = k * fa * Math.min(1, (r1b - r0) / 0.3) * (0.17 + 0.13 * Math.sin(z * Math.PI)) * (0.85 + 0.25 * Math.sin(t * 8 + i * 2.3)); if (h > 3) fire += tongue(p[0], p[1] + 0.02 * k, h * 1.25, { t: t + i, seed: seed + i }); }); } }
    at.fire = map([clamp(c0[0] + tn[0] * 0, -HW, HW), clamp(c0[1], 0, LEN)]); if (u >= 0.995) s = ""; else s = burnAway({ svg: s, line: ln, side: ah, t, k: k * 0.8, seed, flames: 0, sparks: 6, char: 0.8, span: [0.38, 0.62] }) + fire;
  }
  if (state === "off") crumbs = "";
  return { ...whole("", (state === "off" ? "" : left) + shd + s + crumbs, at) };
}
export function pasteFlake({ x, y, k = 400, u = 0, seed = 1 }) {
  if (u <= 0 || u >= 1) return ""; let s = ""; for (let i = 0; i < 4; i++) { const h = (j) => hash(seed + i * 4.7 + j), r = k * (i ? 0.012 + 0.012 * h(1) : 0.028), X = x + (h(2) - 0.5) * k * 0.14 + Math.sin(u * 7 + i) * k * 0.03, Y = y + k * (0.25 * u + 2.1 * u * u) * (0.8 + 0.3 * h(3)), a = u * 9 * (h(4) - 0.3); s += `<path d="${path([0, 1, 2, 3, 4].map((j) => { const q = a + j / 5 * TAU, l = r * (0.7 + 0.6 * h(5 + j)); return [X + Math.cos(q) * l * 1.3, Y + Math.sin(q) * l, 1]; }))}" fill="${i % 2 ? M.papL : M.frostF}" stroke="${M.ink}" stroke-width="${r1(Math.max(1.6, k * 0.005))}"/>`; }
  return `<g opacity="${r1((1 - ss(0.85, 1, u)) * 10) / 10}">${s}</g>`;
}
// ---------------------------------------------------------------- bell
export function bell(o = {}) {
  const { k = 300, ring = null, stand = false } = o, q = ring == null ? 0 : clamp(ring), sw = ring == null ? 0 : 24 * Math.sin(q * 12.6) * (1 - q) ** 1.2, base = 0.68, O = loc({ x: o.x ?? 540, y: o.y ?? 900, k, ang: (o.ang ?? 0) + sw }), L = stand ? loc({ x: (o.x ?? 540) + Math.sin((o.ang ?? 0) * D) * base * k, y: (o.y ?? 900) - Math.cos((o.ang ?? 0) * D) * base * k, k, ang: o.ang ?? 0 }) : O, w = L.ink, clap = -Math.sin(q * 12.6 - 0.9) * (1 - q) * 0.15 * (ring == null ? 0 : 1);
  const dome = [[-0.055, 0.17], [0.055, 0.17], [0.13, 0.205], [0.168, 0.3], [0.182, 0.42], [0.215, 0.54], [0.27, 0.625], [0.262, 0.672], [0.12, 0.702], [0, 0.71], [-0.12, 0.702], [-0.262, 0.672], [-0.27, 0.625], [-0.215, 0.54], [-0.182, 0.42], [-0.168, 0.3], [-0.13, 0.205]];
  const arc = (v, hw, sag = 0.035) => [[-hw, v], [-hw * 0.5, v + sag * 0.75], [0, v + sag], [hw * 0.5, v + sag * 0.75], [hw, v]], ln = (P, c, z) => line(path(L.P(P), false), c, z);
  const back = form(L.P(L.ov(clap, 0.7, 0.05, 0.058, 8)), E.brassD, { w: w * 0.8, shade: mix(E.brassD, M.ink, 0.4), sh: [-w * 0.5, -w * 0.4] });
  const handle = form(L.P([[-0.03, -0.18], [0.03, -0.18], [0.048, -0.14], [0.034, -0.08], [0.044, 0.02], [0.032, 0.11], [0.05, 0.17], [-0.05, 0.17], [-0.032, 0.11], [-0.044, 0.02], [-0.034, -0.08], [-0.048, -0.14]]), M.tableLit, { w, shade: M.table, sh: [-0.026 * k, 0], inside: ln([[-0.012, -0.12], [-0.01, 0.08]], M.coffinL, w * 0.5) });
  const body = form(L.P(dome), E.brass, { w, shade: E.brassD, sh: [-0.075 * k, -0.02 * k], inside: ln(arc(0.3, 0.2), E.brassD, w * 0.7) + ln(arc(0.33, 0.2), E.brassL, w * 0.4) + ln(arc(0.45, 0.23), E.brassD, w * 0.7) + ln(arc(0.565, 0.3), E.brassD, w * 0.8) + ln(arc(0.592, 0.3), E.brassL, w * 0.45) + [-0.14, -0.075, 0, 0.075, 0.14].map((a) => `<path d="${L.T(L.ov(a, 0.523 - a * a * 1.2, 0.017, 0.017, 6))}" fill="${E.brassL}"/>`).join("") + taperLine(L.P([[-0.115, 0.24], [-0.135, 0.36], [-0.165, 0.5]]), 0.034 * k, { col: E.brassL, a: 0.3, b: 0.5 }) + taperLine(L.P([[-0.07, 0.23], [-0.085, 0.3], [-0.095, 0.4]]), 0.014 * k, { col: E.flameCore, a: 0.3, b: 0.5 }) });
  const collar = form(L.P([[-0.075, 0.145], [0.075, 0.145], [0.082, 0.19], [-0.082, 0.19]]), E.brassL, { w: w * 0.8, shade: E.brass, sh: [-0.05 * k, 0] });
  return whole(back, handle + body + collar, { grip: L.p([0, 0]), mouth: L.p([0, 0.7]), top: L.p([0, -0.18]) });
}
// ---------------------------------------------------------------- lantern
export function lantern(o = {}) {
  const { k = 300, t = 0, on = 1 } = o, L = loc({ x: o.x ?? 540, y: o.y ?? 700, k, ang: (o.ang ?? 0) - (o.swing ?? 0) }), w = L.ink, lit = mix(mix(M.pap, M.papS, 0.7), mix(E.flame, M.papL, 0.45), on), edge = mix(mix(M.papS, M.ink, 0.35), E.halo, on * 0.8), fl = 0.012 * Math.sin(t * 11) + 0.008 * Math.sin(t * 17);
  const wood = (P) => form(L.P(P), M.table, { w: w * 0.9, shade: M.tableD, sh: [-0.03 * k, -0.01 * k] }), wire = (P, z = 1) => line(path(L.P(P), false), M.ink, w * 1.7 * z) + line(path(L.P(P), false), E.brass, w * 0.7 * z);
  const ringW = wire([[-0.004, 0.17], [-0.06, 0.13], [-0.07, 0.06], [-0.03, 0.008], [0.03, 0.008], [0.07, 0.06], [0.06, 0.13], [0.004, 0.17]]) + wire([[-0.2, 0.34], [-0.13, 0.235], [0, 0.17], [0.13, 0.235], [0.2, 0.34]]);
  const B = [[-0.2, 0.36], [0.2, 0.36], [0.275, 0.45], [0.31, 0.6], [0.31, 0.72], [0.275, 0.86], [0.2, 0.94], [-0.2, 0.94], [-0.275, 0.86], [-0.31, 0.72], [-0.31, 0.6], [-0.275, 0.45]];
  let rib = ""; for (const [v, h] of [[0.44, 0.27], [0.53, 0.3], [0.62, 0.315], [0.71, 0.315], [0.8, 0.3], [0.885, 0.26]]) rib += line(path(L.P([[-h, v], [-h * 0.5, v + 0.025], [0, v + 0.034], [h * 0.5, v + 0.025], [h, v]]), false), mix(lit, M.papS, 0.75), w * 0.55);
  const body = form(L.P(B), lit, { w, shade: edge, sh: [-0.05 * k, -0.02 * k], inside: `<path d="${L.T(L.ov(-0.01, 0.7, 0.2, 0.22 + fl, 10))}" fill="${mix(lit, E.flameCore, 0.55 * on)}"/>` + (on > 0.05 ? `<path d="${L.T([[-0.05, 0.84], [-0.075, 0.76], [-0.02 + fl, 0.68], [fl * 2, 0.56 - fl], [0.03 + fl, 0.68], [0.065, 0.76], [0.045, 0.84]])}" fill="${E.flameCore}" opacity="${r1(on)}"/>` : "") + rib });
  return whole("", ringW + body + wood([[-0.17, 0.32], [0.17, 0.32], [0.215, 0.38], [-0.215, 0.38]]) + wood([[-0.215, 0.925], [0.215, 0.925], [0.17, 0.985], [-0.17, 0.985]]) + line(L.T([[0, 0.99], [0.004, 1.03]], false), M.ink, w * 1.4), { grip: L.p([0, 0.01]), light: L.p([0, 0.68]) });
}
// ---------------------------------------------------------------- stool
export function stool(o = {}) {
  const { k = 225, push = 0, t = 0 } = o, j = push * (Math.sin(t * 41) * 0.6 + Math.sin(t * 67) * 0.4), L = loc({ x: (o.x ?? 540) + j * 0.022 * k, y: (o.y ?? 1500) - Math.abs(j) * 0.012 * k, k, ang: (o.ang ?? 0) + j * 1.3 }), w = L.ink, F = (P, c, cs, sh = [-0.05, 0]) => form(L.P(C1(P)), c, { w, shade: cs, sh: [sh[0] * k, sh[1] * k] });
  const back = F([[-0.44, -1.42], [-0.32, -1.42], [-0.44, -0.14], [-0.55, -0.14]], M.stoolD, mix(M.stoolD, M.ink, 0.4)) + F([[0.4, -1.42], [0.52, -1.42], [0.63, -0.14], [0.52, -0.14]], M.stoolD, mix(M.stoolD, M.ink, 0.4)) + F([[-0.47, -0.62], [0.56, -0.62], [0.56, -0.53], [-0.47, -0.53]], M.stoolD, mix(M.stoolD, M.ink, 0.4), [0, -0.03]);
  const leg = (P) => F(P, M.stool, M.stoolD, [-0.055, 0]);
  const front = F([[-0.6, -0.5], [0.58, -0.5], [0.58, -0.38], [-0.6, -0.38]], M.stool, M.stoolD, [0, -0.045]) + leg([[-0.6, -1.4], [-0.44, -1.4], [-0.59, 0], [-0.75, 0]]) + leg([[0.42, -1.4], [0.58, -1.4], [0.74, 0], [0.58, 0]]) + F([[-0.6, -1.42], [0.6, -1.42], [0.6, -1.27], [0.42, -1.22], [0, -1.28], [-0.42, -1.22], [-0.6, -1.27]], M.stool, M.stoolD, [0, -0.05]);
  const grain = [[[-0.58, -1.62], [-0.1, -1.605], [0.5, -1.625]], [[-0.66, -1.55], [0.1, -1.565], [0.64, -1.545]]].map((P) => line(path(L.P(P), false), M.stoolD, w * 0.5)).join("");
  const seat = form(L.P([[-0.6, -1.7, 1], [0.6, -1.7, 1], [0.76, -1.51, 1], [0.76, -1.4, 1], [-0.76, -1.4, 1], [-0.76, -1.51, 1]]), mix(M.stool, M.coffinL, 0.35), { w, inside: fill(path(L.P(C1([[-0.8, -1.505], [0.8, -1.505], [0.8, -1.38], [-0.8, -1.38]]))), M.stool) + fill(path(L.P(C1([[-0.8, -1.435], [0.8, -1.435], [0.8, -1.38], [-0.8, -1.38]]))), M.stoolD) + grain + line(path(L.P([[-0.74, -1.505], [0.74, -1.505]]), false), M.coffinL, w * 0.45) + taperLine(L.P([[0.2, -1.7], [0.25, -1.62], [0.22, -1.53]]), w * 0.8, { col: M.stoolD }) });
  return whole(back, front + seat, { seat: L.p([0, -1.6]), edgeL: L.p([-0.76, -1.46]), edgeR: L.p([0.76, -1.46]), feet: L.p([0, 0]) });
}
// ---------------------------------------------------------------- the small things that fly
const shard = (X, Y, r, a, seed, n = 5, sx = 1) => path(Array.from({ length: n }, (_, j) => { const q = j / n * TAU, l = r * (0.65 + 0.6 * hash(seed + j * 1.9)), u = Math.cos(q) * l * sx, v = Math.sin(q) * l; return [X + u * Math.cos(a) - v * Math.sin(a), Y + u * Math.sin(a) + v * Math.cos(a), 1]; }));
export function frostFlakes({ x, y, k = 400, u = 0, n = 4, spread = 0.3, seed = 1 }) {
  if (u <= 0 || u >= 1) return ""; let s = ""; for (let i = 0; i < n * 3; i++) { const h = (j) => hash(seed + i * 5.3 + j), big = i < n, d = big ? 0 : 0.05 * h(9), v = clamp((u - d - (big ? i * 0.05 : 0)) / (0.8)), r = k * (big ? 0.036 + 0.022 * h(1) : 0.01 + 0.007 * h(1)); if (v <= 0 || v >= 1) continue; const X = x + (big ? (i + 0.5) / n - 0.5 : h(2) - 0.5) * spread * 2 * k + (h(3) - 0.5) * 0.25 * k * v, Y = y + k * (-0.1 * v + 1.25 * v * v) * (0.7 + 0.5 * h(4)), p = shard(X, Y, r, v * 6 * (h(5) - 0.5) + h(6) * 6, seed + i, 5, 1.4); s += big ? `<path d="${p}" fill="${M.frostF}" stroke="${M.ink}" stroke-width="${r1(Math.max(1.8, k * 0.006))}" stroke-linejoin="round" opacity="${r1((1 - ss(0.8, 1, v)) * 10) / 10}"/>` : fill(p, M.frostF, 1 - ss(0.7, 1, v)); }
  return `<g>${s}</g>`;
}
export function dust({ x, y, k = 200, u = 0, seed = 1 }) {
  if (u <= 0 || u >= 1) return ""; const g = 1 - (1 - u) ** 2.6, a = 1 - ss(0.45, 1, u), c1 = mix(mix(M.floorLit, M.papL, 0.3), M.frostF, 0.12), c2 = mix(M.floorLit, M.floorD, 0.25); let A = "", B = "", sp = "";
  for (let i = 0; i < 12; i++) { const h = (j) => hash(seed + i * 3.9 + j), sd = i % 2 ? 1 : -1, q = (Math.floor(i / 2) + 0.5) / 6, X = x + sd * k * (0.35 + (0.25 + 1.75 * q) * g), r = k * (0.1 + 0.17 * (1 - q * 0.6) * g) * (0.8 + 0.4 * h(1)) * (1 - 0.7 * ss(0.5, 1, u)), Y = y - r * 0.42 - k * 0.1 * g * h(2), P = (m, dx, dy) => JS.smoothPath(Array.from({ length: 8 }, (_, j) => { const z = j / 8 * TAU, l = r * m * (0.88 + 0.24 * hash(seed + i + j * 2.1)); return [X + dx + Math.cos(z) * l * 1.35, Y + dy + Math.sin(z) * l * 0.85]; }), true, 1); A += P(1, 0, 0); B += P(0.72, -r * 0.12, -r * 0.16); }
  for (let i = 0; i < 10; i++) { const h = (j) => hash(seed + 90 + i * 2.7 + j), sd = i % 2 ? 1 : -1; sp += shard(x + sd * k * (0.4 + 2.2 * g * h(1)), y - k * (1.5 * h(2) * u - 1.5 * h(2) * u * u) - k * 0.03, k * 0.018 * (0.7 + h(3)), u * 5 + i, seed + i, 4); }
  return `<g opacity="${r1(a * 0.92 * 100) / 100}">${fill(A, c2)}${fill(B, c1)}${fill(sp, c1)}</g>`;
}
export function splinters({ x, y, k = 300, u = 0, dir = 180, n = 7, seed = 1 }) {
  if (u <= 0 || u >= 1) return ""; let s = ""; for (let i = 0; i < n * 2; i++) { const h = (j) => hash(seed + i * 4.3 + j), big = i < n, a = (dir + (h(1) - 0.5) * 120) * D, v = k * (0.7 + 1.5 * h(2)), g = (1 - Math.exp(-3 * u)) / 0.95, X = x + Math.cos(a) * v * g, Y = y + Math.sin(a) * v * g + k * 1.3 * u * u, l = k * (big ? 0.11 + 0.13 * h(3) : 0.03), b = k * (big ? 0.024 + 0.018 * h(4) : 0.009), r = a + u * 11 * (h(5) - 0.5), q = (p, z) => [X + Math.cos(r) * p - Math.sin(r) * z, Y + Math.sin(r) * p + Math.cos(r) * z, 1], P = [q(-l, 0), q(-l * 0.3, -b), q(l * 0.55, -b * 0.8), q(l, b * 0.1), q(l * 0.4, b), q(-l * 0.4, b * 0.7)], d = path(P); s += big ? `<path d="${d}" fill="${mix(M.postL, M.coffinL, 0.65)}" stroke="${M.ink}" stroke-width="${r1(Math.max(1.6, k * 0.007))}" stroke-linejoin="round"/>` + fill(path([P[0], q(0, b * 0.1), P[3], P[4], P[5]]), M.postL) : fill(d, mix(M.postL, M.coffinL, 0.65)); }
  return `<g opacity="${r1((1 - ss(0.75, 1, u)) * 10) / 10}">${s}</g>`;
}
export function ash({ x, y, k = 300, t = 0, n = 12, seed = 1, glow = 1 }) {
  let s = ""; for (let i = 0; i < n; i++) { const h = (j) => hash(seed + i * 6.13 + j * 1.7), a = t - h(1) * 1.1; if (a <= 0 || a > 2.6) continue; const r = k * (0.022 + 0.04 * h(2)) * (1 - 0.5 * ss(1.4, 2.6, a)), X = x + (h(3) - 0.5) * 0.3 * k + Math.sin(a * (2.2 + h(4)) + i * 2) * 0.17 * k * Math.min(1, a) + (h(5) - 0.5) * 0.7 * k * Math.min(1.5, a), Y = y - k * (1.1 + 0.9 * h(6)) * (1 - Math.exp(-a / 0.9)) + k * 0.12 * a * a, hot = glow * (1 - ss(0.35, 1.3, a)), z = 0.4 + 0.6 * Math.abs(Math.cos(a * 3.4 + i)), d = shard(X, Y, r, a * 3 * (h(8) - 0.5) + i, seed + i, 6, 1 / z);
    s += `<path d="${d}" fill="${E.char}" stroke="${mix(mix(E.char, E.smoke, 0.35), E.ember, hot)}" stroke-width="${r1(Math.max(1.6, r * 0.24))}" stroke-linejoin="round" opacity="${r1((1 - ss(1.9, 2.6, a)) * 10) / 10}"/>`; }
  return `<g>${s}</g>`;
}
