// Was it like this? (Noppera-bo): THE LIVING SKIN. Other people press against it from inside. It NEVER opens: no hole, no teeth, no tongue.
// ============================== USAGE ==============================
//   import * as SK from "./np-skin.mjs";    every function returns an svg string (screen px) unless said; colours from NB.M: call NB.mood() first. Deterministic in (numbers, seed, t).
//   Sizes rx, ry, s are in hh of the owner; k = px per hh; x, y, points = screen px ([x, y] or { x, y }). light = direction TO the light, default [-0.5, -0.85].
//   press({ x, y, k, rx = .15, ry = .2, open 0..1, talk (leave out = open alone; 0..1 = speaks: small / open / round), ang, depth 0..1 (how far it comes out), light, pal: "wax" | "wskin" | "skin" | "oskin", seed, t, folds (count), reach (fold length x), under 0..1 (coal / lantern from below), smile 0..1 (corners up), pale 0..1 (a shallow, faint dent) })
//   pressFace({ x, y (between the eyes), k, s = .55 (its face height, hh), ang, side -1 | 1 (where its nose points), mouth 0..1, eyes 0..1 (lids tremble), depth, light, pal, seed, t, under })
//   pressHand({ x, y (palm), k, s = .3, ang (fingers point: 0 = up), side (thumb: -1 | 1), depth, light, pal, seed, t, under })
//   wander(t, seed, [x0, y0, x1, y1]) -> { x, y, depth, open, ang }: a small mouth always on its way: spread it into press({ ...w, k, rx: .07, ry: .06 })
//   haruSkin({ at, k, yaw = 0, t, mouth 0..1, talk, real 0..1, feat (her real features, svg), search: [[x, y] fingertips], under 0..1, pal = "wskin", clip (path d of her face, else a face oval from at), seed })  -> drawn OVER the front of a smooth head (hair strands that hang over the face: after it)
//        real: 0-.35 her face as a relief in the skin, .35-.7 turns into herself, .7-1 she is there (feat, wet eyes); run it back to close the skin.
//   wipeFace({ front, feat, at, k, u 0..1 (forehead -> chin), run 0..1 (the ink runs on, after u = 1: 2 s), hand (px half height of the hand on the line, default .13 k), only: "brow" (shot 32: just the first eyebrow, u = its own 0..1), side (which brow: "L" | "R" as in at), t, seed, ink (streak strength, 1) })
//        -> { face: svg (front + what is left of the features + streaks), line: y of the hand's middle, hand: [x, y] where the hand's palm lies }     Draw: back, body, face, then whiteHand at .hand.
//   takeMouth({ front, feat, at, k, u 0..1 (0 mouth there, 1 gone), pull: [dx, dy] (the way the cloth goes, default [1, .15]), seed }) -> { face, onCloth(x, y, k, t, { talk, ang, fade }) -> his mouth as wet ink on the cloth, still calling }
//   drop(x, y, s px, o { trail, pal }) one water drop on skin      inkRun([x, y], len px, w px, o { seed, bend, bead, a }) one black wet streak      dent(x, y, k, o) a fingertip pressed into the skin
//   haruSkin on P's head: head.withSkin(haruSkin({ at: head.at, clip: head.faceD, ... })) = under her hair strands.      pleats(b, geo, n, seed, hair) the skin as wet cloth folds (own strokes)
//   toneOf(pal) -> { LL, L, B, D, DD, line }     tools for own strokes: leaf(p, c, q, w), wedge(p, c, q, w0) -> path d
// Everything that runs out into the face is meant to be CLIPPED by the owner's face shape (haruSkin and wipeFace do it by themselves).
import * as NB from "../../legend-np-look.mjs";
const { M, E, mix, hash, clamp, lerp, smoothPath, uid } = NB;
export const TAU = Math.PI * 2, r1 = (v) => Math.round(v * 10) / 10, X = (p) => p.x ?? p[0], Y = (p) => p.y ?? p[1], ss = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const seg = (u, a, b) => ss((u - a) / (b - a)), J = (s, a = 1) => (hash(s) * 2 - 1) * a;
export const P = (d, fill, a = 1) => (d && a > 0.01 ? `<path d="${d}" fill="${fill}"${a < 0.995 ? ` opacity="${Math.round(a * 100) / 100}"` : ""}/>` : "");
export const S = (d, col, w, a = 1) => (d && a > 0.01 ? `<path d="${d}" fill="none" stroke="${col}" stroke-width="${r1(w)}" stroke-linecap="round" stroke-linejoin="round"${a < 0.995 ? ` opacity="${Math.round(a * 100) / 100}"` : ""}/>` : "");
const perp = (p, q) => { const dx = X(q) - X(p), dy = Y(q) - Y(p), l = Math.hypot(dx, dy) || 1; return [-dy / l, dx / l]; };
// a stroke that is thin at both ends / one that starts w0 wide and runs out to nothing
export function leaf(p, c, q, w) { const [nx, ny] = perp(p, q), h = w; return `M${r1(X(p))},${r1(Y(p))}Q${r1(X(c) + nx * h)},${r1(Y(c) + ny * h)} ${r1(X(q))},${r1(Y(q))}Q${r1(X(c) - nx * h)},${r1(Y(c) - ny * h)} ${r1(X(p))},${r1(Y(p))}Z`; }
export function wedge(p, c, q, w0) { const [nx, ny] = perp(p, c), h = w0 / 2, g = w0 * 0.36; return `M${r1(X(p) + nx * h)},${r1(Y(p) + ny * h)}Q${r1(X(c) + nx * g)},${r1(Y(c) + ny * g)} ${r1(X(q))},${r1(Y(q))}Q${r1(X(c) - nx * g)},${r1(Y(c) - ny * g)} ${r1(X(p) - nx * h)},${r1(Y(p) - ny * h)}Z`; }
export function toneOf(pal = "wax", under = 0) {
  const T = pal === "wax" ? [M.waxLL, M.waxL, M.wax, M.waxD, M.waxDD] : pal === "skin" ? [mix(M.skinL, "#ffffff", 0.45), M.skinL, M.skin, M.skinS, mix(M.skinS, "#3a1c26", 0.5)] : pal === "oskin" ? [mix(M.oskinL, "#ffffff", 0.45), M.oskinL, M.oskin, M.oskinS, mix(M.oskinS, "#3a1c26", 0.5)] : [mix(M.wskinL, "#ffffff", 0.5), M.wskinL, M.wskin, M.wskinS, mix(M.wskinS, "#40202a", 0.5)];
  return { LL: T[0], L: T[1], B: T[2], D: T[3], DD: T[4], line: mix(T[4], M.ink, 0.62), F: pal === "wax" ? M.waxM : mix(T[2], T[3], 0.8), HD: pal === "wax" ? M.waxMD : mix(T[3], T[4], 0.5), hot: pal === "wax" ? M.waxR : mix(M.lit, T[2], 0.35) };
}
export const frame = (o) => { const a = (o.ang ?? 0) * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), k = o.k; return (u, v) => [o.x + (u * c - v * s) * k, o.y + (u * s + v * c) * k]; };
// a mouth-shaped ring: flat-arched above, round below; half width w, up / down heights
export const ringPts = (f, w, up, dn, seed, jit = 0.03, m = 18) => Array.from({ length: m }, (_, i) => { const a = i / m * TAU, c = Math.cos(a), s = Math.sin(a), e = s < 0 ? 0.72 : 0.86, g = 1 + J(seed + i * 3.1, jit); return f(Math.sign(c) * Math.abs(c) ** e * w * g * (s > 0 ? 1 - 0.1 * s : 1), Math.sign(s) * Math.abs(s) ** 0.92 * (s < 0 ? up : dn) * g); });
export const inside = (d, body) => { const id = uid("c"); return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${body}</g>`; };

// a fill that runs out: along folds and into the skin (a tone in the skin, never a glow). f = the frame, centre (u, v), radii ru, rv in frame units
function fade(o, f, u, v, ru, rv, col, stops) { const id = uid("g"), c = f(u, v); return [id, `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1" gradientTransform="translate(${r1(c[0])} ${r1(c[1])}) rotate(${r1(o.ang ?? 0)}) scale(${r1(ru * o.k)} ${r1(rv * o.k)})">${stops.map(([q, a]) => `<stop offset="${q}" stop-color="${col}" stop-opacity="${a}"/>`).join("")}</radialGradient>`]; }
export const softly = (o, f, u, v, ru, rv, col, a = 0.5) => { const id = uid("g"), c = f(u, v), y = [[0, a], [0.35, a * 0.8], [0.7, a * 0.3], [1, 0]].map(([q, b]) => `<stop offset="${q}" stop-color="${col}" stop-opacity="${Math.round(b * 100) / 100}"/>`).join(""); return `<radialGradient id="${id}">${y}</radialGradient><ellipse rx="${r1(Math.abs(ru * o.k))}" ry="${r1(Math.abs(rv * o.k))}" transform="translate(${r1(c[0])} ${r1(c[1])}) rotate(${r1(o.ang ?? 0)})" fill="url(#${id})"/>`; };
// one fold of the stretched skin: a dark valley, a pale ridge beside it on the lit side, fine hatching in the valley. Pushes path data into b = { dk, lt, hi, th }
export function fold(b, A, C, B, w, L, seed, fine = 1, hair = 1) {
  const [nx, ny] = perp(A, B), g = nx * L[0] + ny * L[1] > 0 ? 1 : -1, at = (u, d) => { const v = 1 - u; return [v * v * A[0] + 2 * u * v * C[0] + u * u * B[0] + nx * g * d, v * v * A[1] + 2 * u * v * C[1] + u * u * B[1] + ny * g * d]; }, off = (p, d) => [p[0] + nx * g * d, p[1] + ny * g * d];
  // valley: a slim body with two uneven tails, so it reads as a crease in ONE skin and never as a petal
  b.dk += leaf(A, off(C, -w * 0.3), B, w * 0.42) + leaf(at(0.0, -w * 0.5), off(C, -w * 0.72), at(0.5 + 0.2 * hash(seed + 3), -w * 0.4), w * 0.3) + leaf(at(0.3, w * 0.02), at(0.62, -w * 0.12), at(1.1, w * 0.1), w * 0.16);
  b.lt += leaf(at(0.0, w * 0.2), off(C, w * 0.34), at(0.96, w * 0.12), w * 0.34); b.hi += leaf(at(0.05, w * 0.26), off(C, w * 0.38), at(0.5 + 0.25 * hash(seed + 1), w * 0.2), w * 0.13);
  for (let j = 0; j < fine; j++) { const u0 = 0.06 + 0.16 * hash(seed + j * 3.3), u1 = u0 + 0.24 + 0.34 * hash(seed + j * 7.1), d = -w * (0.1 + 0.85 * (j + 0.3) / fine), m = at((u0 + u1) / 2, d * 1.25); b.th += leaf(at(u0, d * 0.7), m, at(u1, d * 0.8), hair * (0.8 + 0.6 * hash(seed + j))); }
}

// PLEATS: the skin as wet cloth. geo(q) -> [start, control, end] (screen px), q 0..1 across the bundle; every pleat = one soft valley, one pale ridge beside it, a dark core line where it is tightest. All shapes taper into the skin.
export function pleats(b, geo, n, seed, hair = 1.4, o = {}) {
  const bz = (q, u) => { const [S0, C0, E0] = geo(q), v = 1 - u; return [v * v * S0[0] + 2 * u * v * C0[0] + u * u * E0[0], v * v * S0[1] + 2 * u * v * C0[1] + u * u * E0[1]]; }, m = o.m ?? 5;
  const band = (q, d, a, z) => { const l = [], r = []; for (let j = 0; j <= m; j++) { const x = j / m, u = lerp(a, z, x), e = d * Math.sin(Math.PI * Math.min(1, x ** 1.3 * 0.88 + 0.01)); l.push(bz(q - e * 0.4, u)); r.push(bz(q + e * 0.6, u)); } return smoothPath([...l, ...r.reverse()], true, 0.5); };
  const line_ = (q, a, z, w) => { const A = bz(q, a), B = bz(q, z), Q = bz(q, (a + z) / 2); return leaf(A, [2 * Q[0] - (A[0] + B[0]) / 2, 2 * Q[1] - (A[1] + B[1]) / 2], B, w); };
  for (let i = 0; i < n; i++) {
    const h = (j) => hash(seed + i * 7.3 + j), q = (i + 0.2 + 0.4 * h(1)) / n, d = (0.34 + 0.36 * h(2)) / n, a = 0.42 * h(3) ** 1.4, z = 0.9 + 0.1 * h(4);
    b.dk += band(q, d, a, z); b.lt += band(q + d * 0.95, d * 0.62, a + 0.08, z - 0.06);
    b.th += line_(q + d * 0.1, Math.max(a, 0.3 + 0.25 * h(5)), z, hair * (1.6 + 1.6 * h(6)));
    if (h(7) > 0.42) b.hi += line_(q + d * 1.0, a + 0.22, z - 0.12 * h(8) - 0.08, hair * (2.2 + 2.4 * h(9)));
    if (o.fine && h(10) > 0.35) b.th += line_(q + d * 0.45, 0.45 + 0.2 * h(11), z - 0.02, hair) + line_(q - d * 0.3, 0.55 + 0.2 * h(12), z, hair);
  }
}

export function press(o) {
  const T = toneOf(o.pal, o.under), k = o.k, seed = o.seed ?? 1, dep = clamp(o.depth ?? 1), t = o.t ?? 0, L = o.light ?? [-0.5, -0.85], un = o.under ?? 0;
  if (dep < 0.02) return "";
  let op = clamp(o.open ?? 0.6), wide = 1;
  if (o.talk !== undefined) { const q = clamp(o.talk); wide = q < 0.6 ? lerp(0.72, 1.12, ss(q / 0.6)) : lerp(1.12, 0.78, ss((q - 0.6) / 0.4)); op = op * (0.16 + 0.84 * Math.min(1, q * 1.15)); }
  op = clamp(op + 0.02 * Math.sin(t * 9 + seed)) * (0.35 + 0.65 * dep);
  const rx = (o.rx ?? 0.15) * (0.75 + 0.25 * dep), ry = (o.ry ?? 0.2), fr0 = frame(o), sm = o.smile ?? 0, f = sm ? (u, v) => fr0(u, v - sm * rx * 0.55 * Math.min(2.2, (u / rx) ** 2)) : fr0, w = rx * wide * (1 - 0.2 * op), up = ry * op * 0.86 + 0.004, dn = ry * op * 1.1 + 0.005, tu = rx * lerp(0.36, 0.24, op), tl = rx * lerp(0.5, 0.4, op), px = rx * k;
  const R = (o.reach ?? 1) * (0.5 + 0.5 * dep), big = px > 60, side = L[0] < 0 ? 1 : -1, hair = Math.max(0.9, px * 0.0085), N = o.folds ?? Math.round(clamp(px / 8, 6, 19)), n = Math.max(2, Math.round(N * 0.42)), D = Math.PI / 180, b = { dk: "", lt: "", hi: "", th: "" };
  // the skin hangs over the mouth like wet cloth: it comes from the temples and the cheeks, sweeps in and runs down past both corners (never a star of rays)
  const D1 = (v) => v * D;
  for (const sd of [-1, 1]) {
    const h0 = hash(seed + sd * 3), geo = (q) => { const a0 = D1(lerp(-58, 30, q)), a1 = D1(lerp(-56, 58, q)), l = rx * R * (1.9 + 1.1 * h0 + 0.7 * Math.sin(q * 7 + seed)) * (0.66 + 0.34 * op) * (1 + 0.03 * Math.sin(t * 6 + q * 9 + sd)), E0 = [sd * (w + tu * 0.45) * Math.cos(a1), Math.sin(a1) * (a1 < 0 ? up + tu * 0.4 : dn + tl * 0.5)], S0 = [E0[0] + sd * Math.cos(a0) * l, E0[1] + Math.sin(a0) * l * 1.1 - rx * 0.3]; return [f(...S0), f(lerp(S0[0], E0[0], 0.72), lerp(S0[1], E0[1], 0.4)), f(...E0)]; };
    pleats(b, geo, n, seed + sd * 31, hair, { m: big ? 5 : 3, fine: big });
    // under it the skin is dragged round the chin
    if (px > 20) pleats(b, (q) => { const a = D1(lerp(26, 72, q)), S0 = [sd * (w + tl * 0.7) * Math.cos(a), Math.sin(a) * (dn + tl * 0.9)], l = rx * R * 0.9; return [f(S0[0] + sd * l * 0.42, S0[1] + l * (0.6 + 0.4 * q)), f(S0[0] + sd * l * 0.42, S0[1] + l * 0.25), f(...S0)]; }, big ? 3 : 2, seed + 70 + sd, hair, { m: 3 });
  }
  const mv = (dn - up) / 2, hv = (up + dn) / 2, FR = rx * R * 2.35, stopsF = [[0, 1], [0.45, 0.95], [0.72, 0.42], [1, 0]], [gd, dd] = fade(o, f, 0, -rx * 0.4, w + FR, hv + FR * 1.05, mix(mix(T.F, T.D, 0.35), T.HD, 0.2), stopsF), [gl, dl] = fade(o, f, 0, -rx * 0.4, w + FR, hv + FR * 1.05, T.LL, stopsF);
  let s = dd + dl + softly(o, f, 0, mv - rx * 0.1, w + FR * 0.5, hv + FR * 0.45, T.F, 0.5) + softly(o, f, -side * rx * 0.5, -up - rx * 0.7, rx * 1.5, rx * 0.95, T.L, 0.65) + softly(o, f, side * rx * 0.3, dn + rx * 0.35, w + rx * 1.0, rx * 0.95, T.D, 0.5) + P(b.dk, `url(#${gd})`, 0.85) + P(b.lt, `url(#${gl})`, 0.38) + P(b.hi, `url(#${gl})`, 0.7) + P(b.th, T.line, 0.6);
  // the lips: a thin tight upper one, two pale cords beside the mouth, one full wet lower lip with a cut shadow under it
  const inner = ringPts(f, w, up, dn, seed + 2), id = smoothPath(inner, true, 0.5), cord = (sd, a) => leaf(f(sd * w * 0.62, -up - tu * 0.5), f(sd * (w * 1.32 + tu * 1.0), lerp(-up, dn, 0.36)), f(sd * w * 0.6, dn + tl * 0.42), tu * k * a), low = smoothPath([[-w * 0.98, dn * 0.5], [-w * 0.86, dn * 0.86 + tl * 0.5], [-w * 0.42, dn + tl * 0.98], [w * 0.05, dn + tl * 1.12], [w * 0.5, dn + tl * 0.94], [w * 0.9, dn * 0.84 + tl * 0.46], [w * 0.98, dn * 0.48], [w * 0.5, dn * 0.7], [0, dn * 0.8], [-w * 0.5, dn * 0.7]].map((q) => f(...q)), true, 0.5);
  const [gr, dr] = fade(o, f, 0, mv, w + tu * 1.9, hv + tu * 2.1, mix(T.B, T.L, 0.6), [[0, 1], [0.66, 1], [0.84, 0.6], [1, 0]]);
  s += dr + P(smoothPath(ringPts(f, w + tu * 1.9, up + tu * 1.7, dn + tl * 1.4, seed), true, 0.5), `url(#${gr})`) + P(cord(side, 0.95), mix(T.F, T.D, 0.5), 0.75) + P(cord(-side, 0.42), T.LL, 0.6) + P(leaf(f(-w * 1.0, dn * 0.86 + tl * 0.5), f(side * w * 0.12, dn + tl * 3.0), f(w * 1.05, dn * 0.8 + tl * 0.4), tl * k * 0.8), mix(T.F, T.D, 0.4), 0.8) + P(low, mix(T.L, T.LL, 0.3)) + P(leaf(f(-w * 0.8, dn * 0.8 + tl * 0.34), f(side * w * 0.2, dn + tl * 1.62), f(w * 0.92, dn * 0.76 + tl * 0.3), tl * k * 0.26), T.F, 0.7)
    + (un ? P(leaf(f(-w * 0.9, dn * 0.8 + tl * 0.6), f(0, dn + tl * 2.0), f(w * 0.9, dn * 0.8 + tl * 0.6), tl * k * 0.36), T.hot, 0.5 * un) : "");
  // behind the lips the SAME skin goes on: a dent, not a hole. Dark under the upper lip, paler and wet below; folds of the face run over the edge into it
  const hg = uid("g"), h0 = f(0, -up), h1 = f(0, dn), wax = (o.pal ?? "wax") === "wax", pl = o.pale ?? 0, hue = (wax ? [mix(T.HD, T.line, 0.55), mix(T.HD, T.line, 0.1), mix(T.F, T.HD, 0.45), mix(mix(T.F, T.B, 0.55), T.hot, 0.25 * un)] : [mix(T.HD, T.D, 0.45), mix(T.D, T.HD, 0.25), mix(T.B, T.D, 0.72), mix(mix(T.B, T.D, 0.25), T.hot, 0.25 * un)]).map((c, i) => mix(c, mix(T.F, T.D, 0.5 - i * 0.16), pl));
  let hat = "", hal = ""; const m = Math.round(clamp(px / 3.6, 6, 40));
  if (op > 0.08) for (let i = 0; i < m; i++) { const h = hash(seed + i * 6.7), u = ((i + 0.5 + J(seed + i, 0.45)) / m * 2 - 1) * 0.97, ed = Math.sqrt(1 - u * u), top = -up * ed ** 0.7, l = hv * 2 * (0.12 + 0.22 * h + 0.26 * Math.abs(u) ** 2); hat += wedge(f(u * w * 1.02, top - tu * 0.1), f(u * w * 0.97, top + l * 0.5), f(u * w * 0.88, top + l), hair * (1.5 + 1.1 * h)); }
  // the wet film over the dent hangs in shallow bows, side to side
  if (op > 0.25) for (let i = 0; i < 4; i++) { const v = lerp(0.1, 0.78, i / 3), y = lerp(-up, dn, 0.42 + v * 0.5), e = Math.sqrt(Math.max(0, 1 - (y / (y < 0 ? up : dn)) ** 2)) * w * 0.94; hal += leaf(f(-e, y - rx * 0.05), f(J(seed + i, 0.2) * w, y + rx * (0.24 + 0.1 * i)), f(e * (0.5 + 0.4 * hash(seed + i)), y), hair * (1.6 + i * 0.5)); }
  s += `<linearGradient id="${hg}" gradientUnits="userSpaceOnUse" x1="${r1(h0[0])}" y1="${r1(h0[1])}" x2="${r1(h1[0])}" y2="${r1(h1[1])}">${[0, 0.36, 0.74, 1].map((q, i) => `<stop offset="${q}" stop-color="${hue[i]}"/>`).join("")}</linearGradient>` + inside(id, P(id, `url(#${hg})`) + (big && op > 0.2 ? softly(o, f, side * w * 0.1, -up * 0.62, w * 0.9, hv * 0.72, wax ? mix(T.HD, T.line, 0.5) : T.HD, 0.55) : "") + P(hat, T.line, 0.42) + softly(o, f, -side * w * 0.1, dn * 0.56, w * 0.7, hv * 0.66, T.L, wax ? 0.32 : 0.42) + P(hal, mix(T.L, T.LL, 0.3), 0.34)
    + P(leaf(f(side * w * 1.0, -up * 0.5), f(side * w * 0.78, dn * 0.3), f(side * w * 0.3, dn * 1.0), w * k * 0.2), T.L, 0.26));
  // edges: broken, swelling lines (a line all round would make a hole of it), wet light on the lip and on the skin over the dent
  const iw = Math.max(1.1, px * 0.032);
  s += P(leaf(f(-w * 0.99, up * 0.1), f(-w * 0.72, -up * 1.62), f(w * 0.1, -up * 1.02), iw) + leaf(f(-w * 0.06, -up * 1.03), f(w * 0.74, -up * 1.52), f(w * 1.0, up * 0.05), iw * 0.8) + (op > 0.1 ? leaf(f(-w * 0.6, dn * 0.86), f(0, dn * 1.16), f(w * 0.6, dn * 0.84), iw * 0.5) + leaf(f(side * w * 1.02, 0), f(side * w * 1.0, dn * 0.6), f(side * w * 0.6, dn * 0.98), iw * 0.55) : leaf(f(-w * 1.05, 0), f(0, rx * 0.06), f(w * 1.05, 0), iw * 1.5)), T.line, 0.8)
    + P(leaf(f(-w * 0.72, dn + tl * 0.96), f(0.02 * rx, dn + tl * 1.72), f(w * 0.8, dn + tl * 0.88), iw * 0.8) + leaf(f(-w * 0.36, dn + tl * 1.62), f(0.01 * rx, dn + tl * 2.0), f(w * 0.4, dn + tl * 1.56), iw * 0.5) + leaf(f(side * (w + tu * 1.0), -up * 0.6), f(side * (w + tu * 1.7), mv), f(side * (w + tu * 0.8), dn * 0.8), iw * 0.6), T.line, 0.68)
    + P(leaf(f(-w * 0.5, dn + tl * 0.42), f(-w * 0.08, dn + tl * 0.78), f(w * 0.3, dn + tl * 0.44), tl * k * 0.15) + leaf(f(-side * w * 0.95, -up * 0.78 - tu * 0.2), f(-side * w * 0.3, -up - tu * 1.1), f(side * w * 0.24, -up - tu * 0.5), tu * k * 0.17) + (op > 0.2 ? leaf(f(-side * w * 0.36, dn * 0.7), f(-side * w * 0.16, dn * 0.84), f(side * w * 0.06, dn * 0.82), px * 0.03) : ""), E.white, 0.88)
    + (op > 0.22 ? P(smoothPath([[0.98, -0.95, 1], [0.74, -0.5, 1], [0.62, 0.1], [0.66, 0.62], [0.62, 1.02], [0.44, 1.16], [0.4, 0.62], [0.3, 0.12], [0.44, -0.5, 1], [0.7, -1.02, 1]].map(([u, v, q]) => f(-side * w * u, v * (q ? up + tu * 0.5 : dn))), true, 0.5), T.LL, 0.3 * clamp((op - 0.22) * 3)) : "");
  // a drop runs down over the dent: there is a surface
  if (big && op > 0.35) { const p = (t * 0.32 + hash(seed)) % 1, y = lerp(-up * 0.5, dn * 0.9, p), q = f(side * w * (0.3 - 0.06 * p), y); s += `<g opacity="${r1(Math.sin(Math.PI * p) * 10) / 10}">${drop(q[0], q[1], px * 0.045, { pal: o.pal, trail: 6 })}</g>`; }
  return dep < 0.98 ? `<g opacity="${r1(Math.min(1, dep * 1.6) * 100) / 100}">${s}</g>` : s;
}

// typed off ghost-big-v3 (the stranger at the left): turned a little away, eyes shut, brows drawn up in the middle. Unit = its face height; (0, 0) between the eyes; nose to -u (side -1), mirrored for side 1
export function pressFace(o) {
  const T = toneOf(o.pal, o.under), dep = clamp(o.depth ?? 1), h = (o.s ?? 0.55), z = h * o.k, sd = -(o.side ?? -1), t = o.t ?? 0, seed = o.seed ?? 1, sh = Math.sin(t * 8 + seed) * 0.008 * (o.eyes ?? 0.4), L = [-0.5, -0.85];
  if (dep < 0.02) return "";
  const q = { ...o, k: z }, f0 = frame(q), f = (u, v) => f0(u * sd, v), big = z > 200, lw = Math.max(1, z * 0.0115), sq = (a) => smoothPath(a.map(([u, v]) => f(u, v)), true, 0.55), lf = (a, b, c, w) => leaf(f(...a), f(...b), f(...c), w), so = (u, v, a, b, c, p) => softly(q, f0, u * sd, v, a, b, c, p);
  // folds first: the skin hangs from the ridge of brow, cheek and jaw
  const b = { dk: "", lt: "", hi: "", th: "" };
  pleats(b, (q) => [f(0.24 + 0.05 * q, 0.02 + 0.2 * q), f(0.34, 0.24 + 0.16 * q), f(0.5 + 0.12 * q - 0.2 * q * q, 0.58 - 0.02 * q)], big ? 4 : 3, seed, lw * 0.4, { m: 3 }); pleats(b, (q) => [f(-0.27 + 0.03 * q, 0.1 + 0.16 * q), f(-0.32 + 0.06 * q, 0.34 + 0.1 * q), f(-0.4 + 0.2 * q, 0.62 + 0.06 * q)], big ? 4 : 3, seed + 40, lw * 0.4, { m: 3 });
  let s = so(0.0, 0.3, 0.4, 0.44, T.F, 0.42) + P(b.dk, mix(T.D, T.F, 0.6), 0.45) + P(b.lt, T.L, 0.5) + P(b.hi, T.LL, 0.5) + P(b.th, T.line, 0.36);
  s += so(0.02, 0.1, 0.42, 0.52, T.L, 0.75) + so(-0.2, 0.02, 0.17, 0.13, T.D, 0.8) + so(0.2, -0.02, 0.2, 0.12, T.D, 0.75) + so(0.3, 0.24, 0.13, 0.26, T.D, 0.6) + so(-0.24, 0.22, 0.1, 0.2, T.D, 0.6) + so(0.05, 0.02, 0.07, 0.2, T.D, 0.65);
  // hard cel shadows: under the brows, the side of the nose, under its tip, beside the mouth
  s += P(sq([[-0.27, -0.03], [-0.17, -0.085], [-0.07, -0.075], [-0.04, 0.0], [-0.1, -0.015], [-0.18, -0.02]]) + sq([[0.05, -0.07], [0.14, -0.1], [0.27, -0.08], [0.33, -0.02], [0.24, -0.045], [0.12, -0.035], [0.075, 0.03]]) + sq([[0.02, -0.06], [0.045, 0.03], [0.05, 0.12], [0.085, 0.17], [0.07, 0.215], [0.0, 0.225], [-0.07, 0.215], [-0.03, 0.195], [0.015, 0.18], [0.02, 0.1], [0.005, 0.0]]) + lf([0.11, 0.17], [0.2, 0.26], [0.17, 0.42], z * 0.04), T.D, 0.72);
  // lids: shut, full, pale
  s += P(sq([[-0.245, 0.055], [-0.19, -0.005 + sh], [-0.1, -0.005 + sh], [-0.045, 0.05], [-0.1, 0.082], [-0.18, 0.086]]) + sq([[0.085, 0.015], [0.14, -0.045 + sh], [0.22, -0.04 + sh], [0.27, 0.012], [0.21, 0.045], [0.14, 0.045]]), mix(T.D, T.L, 0.55), 0.9)
    + P(lf([-0.24, 0.0], [-0.15, -0.055], [-0.05, 0.0], lw * 0.7) + lf([0.09, -0.035], [0.18, -0.09], [0.27, -0.04], lw * 0.7), T.line, 0.4) + P(lf([-0.265, 0.052], [-0.16, 0.135 + sh], [-0.03, 0.05], lw * 2.4) + lf([0.07, 0.016], [0.18, 0.1 + sh], [0.3, -0.006], lw * 2.4) + lf([-0.2, 0.125], [-0.13, 0.15], [-0.06, 0.105], lw * 0.7) + lf([0.12, 0.09], [0.2, 0.11], [0.27, 0.065], lw * 0.7), T.line, 0.9)
    + P(lf([-0.2, 0.022], [-0.15, -0.008], [-0.1, 0.02], z * 0.018) + lf([0.14, -0.018], [0.19, -0.045], [0.235, -0.015], z * 0.02) + lf([-0.2, 0.112], [-0.14, 0.13], [-0.08, 0.1], z * 0.009) + lf([0.14, 0.074], [0.2, 0.09], [0.25, 0.058], z * 0.009), T.LL, 0.8);
  // brows: ridges under the skin, drawn up in the middle; two pain lines; nose; the line from nose to mouth
  s += P(lf([-0.27, -0.07], [-0.17, -0.135], [-0.06, -0.145], z * 0.02) + lf([0.055, -0.155], [0.17, -0.17], [0.29, -0.1], z * 0.022) + lf([-0.012, -0.08], [-0.03, 0.06], [-0.045, 0.16], z * 0.032) + sq([[-0.075, 0.165], [-0.045, 0.135], [0.0, 0.15], [0.005, 0.185], [-0.03, 0.2], [-0.065, 0.195]]), T.LL, 0.95)
    + P(lf([-0.29, -0.035], [-0.17, -0.115], [-0.05, -0.1], lw * 1.9) + lf([0.05, -0.115], [0.18, -0.135], [0.34, -0.05], lw * 1.9) + lf([-0.035, -0.1], [-0.02, -0.15], [-0.035, -0.19], lw) + lf([0.02, -0.11], [0.035, -0.155], [0.025, -0.2], lw) + lf([-0.03, -0.06], [-0.05, 0.05], [-0.085, 0.155], lw) + lf([-0.09, 0.16], [-0.11, 0.2], [-0.07, 0.215], lw * 1.4) + lf([-0.06, 0.21], [-0.03, 0.232], [0.0, 0.212], lw * 2.1) + lf([0.03, 0.22], [0.07, 0.235], [0.088, 0.175], lw * 1.7) + lf([0.1, 0.18], [0.19, 0.24], [0.185, 0.38], lw * 1.2), T.line, 0.88)
    + P(lf([-0.058, 0.155], [-0.045, 0.145], [-0.025, 0.16], z * 0.02) + lf([0.12, -0.15], [0.19, -0.155], [0.26, -0.12], z * 0.012), E.white, 1);
  if (big) { let ha = ""; for (let i = 0; i < 9; i++) ha += lf([-0.3 + i * 0.012, 0.12 + i * 0.012], [-0.28 + i * 0.012, 0.16 + i * 0.012], [-0.25 + i * 0.012, 0.2 + i * 0.01], lw * 0.32) + lf([0.3 - i * 0.012, 0.1 + i * 0.016], [0.29 - i * 0.012, 0.14 + i * 0.016], [0.26 - i * 0.012, 0.18 + i * 0.016], lw * 0.32) + (i < 6 ? lf([0.055 + i * 0.008, 0.0 + i * 0.018], [0.07 + i * 0.008, 0.02 + i * 0.018], [0.095 + i * 0.006, 0.03 + i * 0.018], lw * 0.32) : ""); s += P(ha, T.line, 0.7); }
  if ((o.mouth ?? 0) > 0.02) { const c = f(0.035, 0.36 + 0.06 * o.mouth); s += press({ ...o, x: c[0], y: c[1], ang: (o.ang ?? 0) + sd * 6, rx: h * 0.15, ry: h * 0.2, open: o.mouth, depth: 1, folds: 7, reach: 0.7, pale: 0.72, seed: seed + 7 }); }
  else s += P(lf([-0.1, 0.33], [0.02, 0.355], [0.13, 0.32], lw * 1.5) + lf([-0.05, 0.4], [0.02, 0.425], [0.085, 0.395], lw), T.line, 0.7) + P(lf([-0.08, 0.298], [0.02, 0.3], [0.1, 0.292], z * 0.02) + lf([-0.06, 0.37], [0.02, 0.39], [0.08, 0.362], z * 0.026), T.LL, 0.9);
  return dep < 0.98 ? `<g opacity="${Math.round(dep * 100) / 100}">${s}</g>` : s;
}

export function pressHand(o) {
  const T = toneOf(o.pal, o.under), dep = clamp(o.depth ?? 1), z = (o.s ?? 0.3) * o.k, sd = o.side ?? 1, seed = o.seed ?? 1, t = o.t ?? 0, L = o.light ?? [-0.5, -0.85];
  if (dep < 0.02) return "";
  const q0 = { ...o, k: z }, f0 = frame(q0), f = (u, v) => f0(u * sd, v), lw = Math.max(1, z * 0.024), b = { dk: "", lt: "", hi: "", th: "" };
  const tips = [[-0.4, -0.46, -0.24, -0.02, 0.1], [-0.15, -0.66, -0.1, -0.06, 0.112], [0.12, -0.67, 0.07, -0.07, 0.112], [0.37, -0.5, 0.23, -0.02, 0.1], [0.62, 0.0, 0.26, 0.24, 0.12]].map(([a, bb, c, d, r], i) => [a, bb + 0.035 * Math.sin(t * 3 + i * 1.3 + seed), c, d, r]);
  let fin = "", sh = "", hi = "", ln = "", ed = "";
  for (const [i, [a, v, c, d, r]] of tips.entries()) {
    const l = Math.hypot(a - c, v - d), ux = (a - c) / l, uy = (v - d) / l, qv = [f(c - uy * r * 0.8, d + ux * r * 0.8), f(lerp(c, a, 0.5) - uy * r * 0.86, lerp(d, v, 0.5) + ux * r * 0.86), f(a - uy * r, v + ux * r), f(a - uy * r * 0.5 + ux * r * 0.9, v + ux * r * 0.5 + uy * r * 0.9), f(a + uy * r * 0.5 + ux * r * 0.9, v - ux * r * 0.5 + uy * r * 0.9), f(a + uy * r, v - ux * r), f(lerp(c, a, 0.5) + uy * r * 0.86, lerp(d, v, 0.5) - ux * r * 0.86), f(c + uy * r * 0.8, d - ux * r * 0.8)];
    fin += smoothPath(qv, true, 0.6); sh += smoothPath(qv.map((p) => [p[0] + z * 0.05, p[1] + z * 0.055]), true, 0.6);
    hi += leaf(f(a - ux * 0.2 - uy * 0.02, v - uy * 0.2 + ux * 0.02), f(a - uy * r * 0.35, v + ux * r * 0.35), f(a + ux * r * 0.6, v + uy * r * 0.6), z * 0.045); ln += leaf(qv[2], f(a - uy * r * 0.55 + ux * r * 1.5, v + ux * r * 0.55 + uy * r * 1.5), qv[4], lw * 0.9) + leaf(qv[5], f(lerp(c, a, 0.55) + uy * r * 1.05, lerp(d, v, 0.55) - ux * r * 1.05), qv[7], lw * 0.7);
    for (let j = -1; j < 2; j++) { const e = 0.3 + 0.42 * hash(seed + i * 5 + j), n = j * 0.62, ax = ux * Math.cos(n) - uy * Math.sin(n), ay = ux * Math.sin(n) + uy * Math.cos(n); fold(b, f(a + ax * r * 0.7, v + ay * r * 0.7), f(a + ax * (r + e * 0.45) + 0.03, v + ay * (r + e * 0.45)), f(a + ax * (r + e) + 0.05, v + ay * (r + e) + 0.05), z * 0.075, L, seed + i * 9 + j, z > 90 ? 2 : 1, lw * 0.35); }
  }
  const s = softly(q0, f0, 0.04 * sd, 0, 0.75, 0.78, T.D, 0.6) + P(b.dk, T.D, 0.42) + P(b.lt, T.LL, 0.45) + P(b.hi, T.LL, 0.7) + P(b.th, T.line, 0.45) + P(sh, T.D, 0.55) + softly(q0, f0, 0, 0.12, 0.42, 0.46, T.L, 0.95) + P(fin + smoothPath([[-0.3, -0.06], [-0.1, -0.12], [0.12, -0.12], [0.3, -0.04], [0.36, 0.2], [0.2, 0.42], [-0.02, 0.48], [-0.24, 0.38], [-0.34, 0.16]].map((p) => f(...p)), true, 0.5), mix(T.B, T.L, 0.75)) + P(ln + leaf(f(0.3, 0.12), f(0.28, 0.34), f(0.08, 0.44), lw * 0.8), T.line, 0.72) + P(hi + leaf(f(-0.22, 0.05), f(-0.18, 0.2), f(-0.04, 0.3), z * 0.05), T.LL, 0.95);
  return dep < 0.98 ? `<g opacity="${Math.round(dep * 100) / 100}">${s}</g>` : s;
}

export function wander(t, seed = 1, box = [0, 0, 100, 100]) {
  const per = 2.6 + 0.8 * hash(seed + 0.5), q = t / per + hash(seed), i = Math.floor(q), v = q - i, spot = (j) => [0.12 + 0.76 * hash(seed + j * 7.7), 0.12 + 0.76 * hash(seed + j * 3.9 + 2)], a = spot(i), b = spot(i + 0.5), e = ss(v), up = seg(v, 0.02, 0.3) * (1 - seg(v, 0.72, 0.98));
  return { x: lerp(box[0], box[2], lerp(a[0], b[0], e * 0.6)), y: lerp(box[1], box[3], lerp(a[1], b[1], e * 0.6)), depth: up, open: clamp(up * (0.35 + 0.4 * Math.sin(v * TAU * 1.5 + seed) ** 2)), ang: J(seed + i, 34) };
}

export function drop(x, y, s, o = {}) {
  const T = toneOf(o.pal ?? "wax"), l = s * (o.trail ?? 3), b = J(x + y, s * 0.35);
  return P(leaf([x + b, y - l], [x + b * 0.2, y - l * 0.5], [x, y], s * 0.34), T.D, 0.34) + P(`M${r1(x)},${r1(y - s * 1.3)}C${r1(x + s * 0.55)},${r1(y - s * 0.4)} ${r1(x + s * 0.72)},${r1(y + s)} ${r1(x)},${r1(y + s)}C${r1(x - s * 0.72)},${r1(y + s)} ${r1(x - s * 0.55)},${r1(y - s * 0.4)} ${r1(x)},${r1(y - s * 1.3)}Z`, T.D, 0.8) + P(leaf([x - s * 0.1, y - s * 0.9], [x - s * 0.38, y + s * 0.1], [x - s * 0.02, y + s * 0.72], s * 0.3), T.L) + P(leaf([x - s * 0.12, y - s * 0.4], [x - s * 0.28, y], [x - s * 0.16, y + s * 0.4], s * 0.2), E.white);
}
export function inkRun(p, len, w, o = {}) {
  const x = X(p), y = Y(p), seed = o.seed ?? x, b = (o.bend ?? 0) * len + J(seed, w * 1.6), c = J(seed + 1, w * 2.2), bead = w * (o.bead ?? 1.15), ey = y + len, ex = x + b, a = o.a ?? 1;
  if (len < w * 0.4) return "";
  const n = r1, d = `M${n(x - w * 0.62)},${n(y)}C${n(x - w * 0.5 + c)},${n(y + len * 0.3)} ${n(ex - w * 0.3 - c)},${n(y + len * 0.62)} ${n(ex - w * 0.3)},${n(ey - bead * 2.2)}C${n(ex - bead)},${n(ey - bead)} ${n(ex - bead * 0.8)},${n(ey)} ${n(ex)},${n(ey)}C${n(ex + bead * 0.8)},${n(ey)} ${n(ex + bead)},${n(ey - bead)} ${n(ex + w * 0.3)},${n(ey - bead * 2.2)}C${n(ex + w * 0.3 - c)},${n(y + len * 0.6)} ${n(x + w * 0.5 + c)},${n(y + len * 0.28)} ${n(x + w * 0.62)},${n(y)}Z`;
  return P(d, M.inkS, a) + (w > 3 ? P(leaf([ex - bead * 0.4, ey - bead * 2], [ex - bead * 0.62, ey - bead * 1.1], [ex - bead * 0.25, ey - bead * 0.5], bead * 0.3) + leaf([x - w * 0.15, y + len * 0.12], [x + c * 0.6 - w * 0.1, y + len * 0.3], [lerp(x, ex, 0.55), y + len * 0.5], w * 0.14), M.dyeNL, 0.9 * a) + P(leaf([ex - bead * 0.42, ey - bead * 1.7], [ex - bead * 0.52, ey - bead * 1.3], [ex - bead * 0.36, ey - bead], bead * 0.16), E.white, a) : "");
}
export function dent(x, y, k, o = {}) {
  const T = toneOf(o.pal ?? "wskin"), r = k * (o.r ?? 0.05), to = o.to ?? [x, y + k], g = Math.atan2(to[1] - y, to[0] - x), seed = o.seed ?? 1, q = { k: r, ang: 0 }, f = (u, v) => [x + u * r, y + v * r], b = { dk: "", lt: "", hi: "", th: "" };
  for (const s of [-1, 1]) pleats(b, (u) => { const a = g + s * lerp(0.5, 1.5, u), c = Math.cos(a), v = Math.sin(a), l = 2.6 + 1.2 * hash(seed + s); return [f(c * l, v * l), f(c * 1.5 - v * 0.2 * s, v * 1.5 + c * 0.2 * s), f(c * 0.75, v * 0.75)]; }, 2, seed + s, Math.max(0.9, k * 0.0016), { m: 3 });
  return softly(q, f, 0, 0.1, 2.3, 2.1, T.D, 0.6) + P(b.dk, T.D, 0.5) + P(b.lt, T.LL, 0.45) + P(b.th, T.line, 0.4) + softly(q, f, 0, 0, 1.15, 1.1, T.DD, 0.5) + P(leaf(f(-0.8, 0.75), f(0.1, 1.55), f(0.95, 0.6), r * 0.24), T.LL, 0.85) + P(leaf(f(-0.95, 0.05), f(-0.55, -1.15), f(0.55, -0.85), r * 0.13), T.line, 0.5);
}

const defaultFace = (at, k, yaw = 0) => { const c = [X(at.crown), Y(at.crown)], h = [X(at.chin), Y(at.chin)], ux = (h[0] - c[0]) , uy = (h[1] - c[1]), l = Math.hypot(ux, uy) || 1, vx = -uy / l, vy = ux / l, y = Math.sin(yaw * Math.PI / 180); const m = (u, v) => [c[0] + ux * v - vx * (u + y * 0.05) * k, c[1] + uy * v - vy * (u + y * 0.05) * k]; return { m, d: smoothPath([m(0, 0.13), m(0.17, 0.17), m(0.27, 0.32), m(0.3, 0.52), m(0.27, 0.72), m(0.17, 0.9), m(0.06, 0.985), m(-0.06, 0.985), m(-0.17, 0.9), m(-0.27, 0.72), m(-0.3, 0.52), m(-0.27, 0.32), m(-0.17, 0.17)]) }; };

export function haruSkin(o) {
  const { at, k } = o, t = o.t ?? 0, yaw = o.yaw ?? 0, pal = o.pal ?? "wskin", T = toneOf(pal), un = o.under ?? 0, seed = o.seed ?? 3, F = defaultFace(at, k, yaw), m = F.m, real = clamp(o.real ?? 0), sk = 1 - seg(real, 0.3, 0.62), mo = clamp(o.mouth ?? 0) * (1 - 0.85 * seg(real, 0, 0.26)), big = k > 600;
  const mp = [X(at.mouth), Y(at.mouth) - k * 0.03 * mo], talk = o.talk, eff = talk === undefined ? mo : mo * (0.35 + 0.65 * talk); let s = "";
  // light from below, then the wet plane of the forehead and the shadow side
  if (un) s += P(smoothPath([m(-0.32, 0.7), m(-0.14, 0.8), m(0.05, 0.755), m(0.2, 0.82), m(0.32, 0.7), m(0.3, 1.02), m(0, 1.06), m(-0.3, 1.02)]), T.hot, 0.34 * un) + P(smoothPath([m(-0.28, 0.86), m(0, 0.9), m(0.28, 0.85), m(0.2, 1.05), m(-0.2, 1.05)]), T.hot, 0.4 * un);
  if (0) s += P(smoothPath([m(0.31, 0.2), m(0.2, 0.3), m(0.235, 0.5), m(0.2, 0.68), m(0.24, 0.86), m(0.34, 0.9)]), T.D, 0.24);
  // where eyes and a nose were: two faint hollows, one small shadow
  const hol = (p, sd) => { const x = X(p), y = Y(p) + k * 0.012, q = (u, v) => [x + u * k * sd, y + v * k]; let h = ""; const c = big ? 9 : 5; for (let i = 0; i < c; i++) h += leaf(q(-0.055 + i * 0.013, -0.022 + 0.004 * i), q(-0.044 + i * 0.013, 0.005), q(-0.05 + i * 0.013, 0.036 - i * 0.002), Math.max(0.8, k * 0.0022)); return softly({ k }, q, 0, 0, 0.12, 0.085, T.D, 0.75) + P(smoothPath([q(-0.09, 0), q(-0.05, -0.04), q(0.02, -0.045), q(0.075, -0.01), q(0.05, 0.035), q(-0.02, 0.05), q(-0.07, 0.035)]), T.D, 0.0) + P(smoothPath([q(-0.065, 0.002), q(-0.03, -0.028), q(0.025, -0.026), q(0.045, 0.004), q(0.0, 0.028), q(-0.045, 0.026)]), T.D, 0.3) + P(h, T.line, 0.36) + P(leaf(q(-0.075, 0.058), q(0, 0.09), q(0.07, 0.042), k * 0.008), T.LL, 0.8); };
  s += hol(at.eyeL, X(at.eyeL) < X(at.eyeR) ? 1 : -1) + hol(at.eyeR, X(at.eyeL) < X(at.eyeR) ? -1 : 1);
  const nx = m(0.02 + yaw * 0.0008, 0.655); s += P(smoothPath([[nx[0] - k * 0.03, nx[1] + k * 0.012], [nx[0] + k * 0.004, nx[1] - k * 0.018], [nx[0] + k * 0.034, nx[1] - k * 0.004], [nx[0] + k * 0.012, nx[1] + k * 0.02]]), T.D, 0.4) + P(leaf(m(0.0, 0.5), m(-0.012, 0.58), m(-0.006, 0.63), k * 0.01), T.LL, 0.85);
  // the whole skin pulled over the face like wet cloth: long folds from the rim of the face to the mouth
  const b = { dk: "", lt: "", hi: "", th: "" }, L = o.light ?? [-0.4, -0.9];
  for (const sd of [-1, 1]) pleats(b, (q) => { const v = lerp(0.36, 0.84, q) + 0.015 * Math.sin(q * 11 + seed), A = m(sd * (0.3 - 0.13 * clamp((v - 0.72) / 0.2)), v), a = lerp(-62, 60, q) * Math.PI / 180, E0 = [mp[0] + sd * k * 0.118 * Math.cos(a), mp[1] + k * (0.13 + 0.03 * eff) * Math.sin(a) + Math.sin(t * 5 + q * 6 + sd) * k * 0.002 * eff]; return [A, [lerp(A[0], E0[0], 0.62), lerp(A[1], E0[1], 0.38)], E0]; }, big ? 9 : 6, seed + sd * 17, Math.max(0.9, k * 0.0017), { m: big ? 5 : 4, fine: big });
  const fa = 0.4 + 0.6 * clamp(eff * 1.3), fo = { k, ang: 0 }, ff = (u, v) => [mp[0] + u * k, mp[1] + v * k], [g1, d1] = fade(fo, ff, 0, 0, 0.42, 0.5, T.D, [[0, 1], [0.5, 1], [0.8, 0.55], [1, 0.15]]), [g2, d2] = fade(fo, ff, 0, 0, 0.42, 0.5, T.LL, [[0, 1], [0.5, 1], [0.8, 0.6], [1, 0.2]]);
  s += d1 + d2 + P(b.dk, `url(#${g1})`, 0.62 * fa) + P(b.lt, `url(#${g2})`, 0.6 * fa) + P(b.hi, `url(#${g2})`, 0.95 * fa) + P(b.th, T.line, 0.5 * fa);
  // her one own mouth. Even at rest it is there: two closed lips under the skin
  s += press({ x: mp[0], y: mp[1] + k * 0.01 * eff, k, rx: 0.12, ry: 0.15, open: mo, talk, depth: 0.5 + 0.5 * clamp(mo * 1.6), pal, seed, t, under: un, folds: 5, reach: 0.55, ang: yaw * 0.08 });
  for (const [i, p] of (o.search ?? []).entries()) s += dent(X(p), Y(p), k, { pal, to: mp, seed: seed + i * 11 });
  // wet: one hard light on the brow, small lights, drops, pores of light
  s += P(leaf(m(-0.17, 0.27), m(-0.13, 0.185), m(0.02, 0.185), k * 0.022) + leaf(m(0.06, 0.19), m(0.1, 0.2), m(0.135, 0.225), k * 0.012) + leaf(m(-0.235, 0.42), m(-0.25, 0.5), m(-0.235, 0.6), k * 0.009) + leaf(m(-0.05, 0.955), m(-0.01, 0.972), m(0.05, 0.955), k * 0.008), E.white, 0.9);
  let po = ""; const np = big ? 46 : k > 300 ? 14 : 0; for (let i = 0; i < np; i++) { const a = m(-0.24 + 0.46 * hash(seed + i * 1.9), 0.2 + 0.34 * hash(seed + i * 4.3)), rr = k * (0.0012 + 0.0022 * hash(seed + i)); po += `M${r1(a[0] - rr)},${r1(a[1])}a${r1(rr)},${r1(rr)} 0 1 0 ${r1(rr * 2)},0a${r1(rr)},${r1(rr)} 0 1 0 ${r1(-rr * 2)},0Z`; } s += P(po, E.white, 0.6);
  for (const [i, [u, v, z]] of [[-0.12, 0.36, 0.011], [0.14, 0.3, 0.013], [0.19, 0.44, 0.014], [-0.21, 0.55, 0.01], [0.08, 0.93, 0.01], [-0.1, 0.9, 0.009]].entries()) { const sl = ((t * (0.05 + 0.02 * i) + hash(seed + i)) % 1) * 0.05, q = m(u, v + sl); s += drop(q[0], q[1], k * z, { pal, trail: 4 + 2 * hash(i) }); }
  s = sk < 0.99 ? `<g opacity="${r1(sk * 100) / 100}">${s}</g>` : s;
  // her real face: a relief in the skin, then herself
  if (real > 0.01 && o.feat) {
    const g = uid("f"), a = uid("m"), b = uid("m"), e = k * 0.0095, up = seg(real, 0, 0.3), co = seg(real, 0.35, 0.7), rgb = (h) => [1, 3, 5].map((i) => r1(parseInt(h.slice(i, i + 2), 16) / 2.55) / 100), mat = (id, h) => { const q = rgb(h); return `<filter id="${id}" x="-0.2" y="-0.2" width="1.4" height="1.4"><feColorMatrix values="0 0 0 0 ${q[0]} 0 0 0 0 ${q[1]} 0 0 0 0 ${q[2]} 0 0 0 .8 0"/></filter>`; };
    s += `<defs>${mat(a, T.LL)}${mat(b, T.D)}<g id="${g}">${o.feat}</g></defs>` + (co < 0.99 ? `<g opacity="${r1(up * (1 - co) * 100) / 100}"><use href="#${g}" transform="translate(${r1(-e)} ${r1(-e)})" filter="url(#${a})"/><use href="#${g}" transform="translate(${r1(e)} ${r1(e)})" filter="url(#${b})"/><use href="#${g}" filter="url(#${b})" opacity="0.6"/></g>` : "") + (co > 0.01 ? `<use href="#${g}"${co < 0.99 ? ` opacity="${r1(co * 100) / 100}"` : ""}/>` : "");
  }
  return inside(o.clip ?? F.d, s);
}

// slices of a feature group, pulled down in uneven bristle columns: dest [y0, y1] shows source [s0, s1]
const pulled = (g, cols, body) => cols.map((c) => { const id = uid("w"), sc = (c.y1 - c.y0) / (c.s1 - c.s0); return `<clipPath id="${id}"><path d="M${r1(c.x0)},${r1(c.y0)}H${r1(c.x1)}V${r1(c.y1)}H${r1(c.x0)}Z"/></clipPath><g clip-path="url(#${id})"><use href="#${g}" transform="matrix(1 0 0 ${Math.round(sc * 1000) / 1000} 0 ${r1(c.y0 - c.s0 * sc)})"${c.a !== undefined ? ` opacity="${r1(c.a * 100) / 100}"` : ""}/></g>`; }).join("");

// wet ink dragged by a hand: a bundle of bristle marks. from(q) -> [x, y] along the feature, len(q, h) px, drop = how far the top edge has followed. Three layers: a thin film, half-dry streaks, black wet cores
function bristles(from, n, seed, k, len, drop, a = 1, pull = null) {   // pull(x, y) -> px sideways at a point: all streaks follow the one way of the hand
  const g = ["", "", ""], sway = (v) => k * 0.016 * Math.sin(v * 5 + seed);
  for (let i = 0; i < n; i++) {
    const h = (j) => hash(seed + i * 4.7 + j), q = (i + 0.5 + J(seed + i, 0.6)) / n, [x, y] = from(q), l = len(q, h(1)); if (l < k * 0.008) continue;
    const y0 = y + drop * (0.55 + 0.45 * h(2)), y1 = Math.max(y0 + k * 0.01, y + l); if (pull && y1 - y0 < k * 0.06) continue; const x1 = x + (pull ? pull(x, y1) : sway(q)) + J(seed + i * 3, k * 0.01), L = h(3) < 0.5 ? 0 : h(3) < 0.84 ? 1 : 2, w = k * [0.03, 0.013, 0.0085][L] * (0.6 + 0.8 * h(4));
    g[L] += leaf([x, y0], [lerp(x, x1, pull ? 0.38 : 0.3) + sway(q + 0.4) * (pull ? 0.35 : 0.7), lerp(y0, y1, 0.45)], [x1, y1], w);
  }
  return P(g[0], M.inkS, 0.13 * a) + P(g[1], M.inkS, 0.36 * a) + P(g[2], M.inkS, 0.82 * a);
}
export function wipeFace(o) {
  const { at, k, front, feat } = o, u = clamp(o.u), run = clamp(o.run ?? 0), t = o.t ?? 0, seed = o.seed ?? 5, T = toneOf(o.pal ?? "wax"), cx = (X(at.crown) + X(at.chin)) / 2, top = Y(at.crown), bot = Y(at.chin), H = bot - top, ia = o.ink ?? 1, g = uid("f"), F = defaultFace(at, k, o.yaw ?? 0);
  if (u <= 0.001) return { face: front + feat, line: top + H * 0.2, hand: [cx, top + H * 0.2] };
  if (o.only === "brow") {
    const b = at[o.side === "R" ? "browR" : "browL"], bx = X(b), by = Y(b), w = k * 0.105, line = by - k * 0.05 + k * 0.2 * u, id = uid("w"), arc = (q) => [bx + (q * 2 - 1) * w, by - k * 0.012 * (1 - (q * 2 - 1) ** 2) + k * 0.006], gone = 1 - seg(u, 0.02, 0.3), e = ss(u);
    const st = bristles(arc, 26, seed, k, (q, h) => k * (0.02 + e * (0.05 + 0.22 * h * (0.5 + 0.5 * Math.sin(Math.PI * q)))), k * 0.05 * e, seg(u, 0, 0.12)) + bristles(arc, 11, seed + 60, k, (q, h) => k * (0.02 + e * (0.08 + 0.1 * h)), k * 0.02 * e, seg(u, 0, 0.12) * 1.2) + inkRun([bx - w * 0.35, by + k * 0.03], k * 0.24 * e, k * 0.0065, { seed }) + inkRun([bx + w * 0.42, by + k * 0.03], k * 0.17 * e, k * 0.005, { seed: seed + 2 });
    return { face: `${front}<defs><g id="${g}">${feat}</g><clipPath id="${id}"><path clip-rule="evenodd" d="M-300,-300H1500V2300H-300Z M${r1(bx - w * 1.5)},${r1(by - k * 0.07)}H${r1(bx + w * 1.5)}V${r1(by + k * 0.036)}H${r1(bx - w * 1.5)}Z"/></clipPath><clipPath id="${id}b"><path d="M${r1(bx - w * 1.5)},${r1(by - k * 0.07)}H${r1(bx + w * 1.5)}V${r1(by + k * 0.036)}H${r1(bx - w * 1.5)}Z"/></clipPath></defs><use href="#${g}" clip-path="url(#${id})"/>${gone > 0.01 ? `<g opacity="${r1(gone * 100) / 100}"><use href="#${g}" clip-path="url(#${id}b)"/></g>` : ""}${st}`, line, hand: [bx + k * 0.03, line - k * 0.03] };
  }
  const e = ss(u), line = top + H * lerp(0.16, 1.02, e), Z = k * 0.44, n = 44, W0 = k * 0.36; let s = "";
  // what the hand has not reached yet
  if (u < 0.97 && feat) {
    const cols = [], live = uid("w"), dn = Y(at.chin) - line; let edge = `M-300,2300`;
    for (let i = 0; i < n; i++) { const x0 = cx - W0 + 2 * W0 * i / n, x1 = x0 + 2 * W0 / n + 0.7, z = Math.min(Z, Math.max(2, dn * 0.94)) * (0.84 + 0.09 * Math.sin(i * 0.42 + seed) + 0.04 * Math.sin(i * 1.1) + 0.03 * J(seed + i)); cols.push({ x0, x1, y0: line - k * 0.04, y1: line + z * 0.62, s0: line - k * 0.09, s1: line + z * 0.2 }, { x0, x1, y0: line + z * 0.62 - 0.5, y1: line + z, s0: line + z * 0.2, s1: line + z }); edge += `V${r1(line + z)}H${r1(x1)}`; if (i === 0) edge = `M-300,2300V${r1(line + z)}H${r1(x1)}`; }
    s += `<defs><g id="${g}">${feat}</g></defs><clipPath id="${live}"><path d="${edge}H1500V2300Z"/></clipPath><use href="#${g}" clip-path="url(#${live})"/>${pulled(g, cols)}`;
  }
  // the trail: every feature hangs on the hand as a long bundle of wet bristle marks; the skin behind it is almost clean again
  const jaw = (x) => top + H * (0.975 - 3 * ((x - cx) / k) ** 2), src = [["browL", 0.1, 20, 0.012], ["browR", 0.1, 20, 0.012], ["eyeL", 0.075, 18, 0.006], ["eyeR", 0.075, 18, 0.006], ["nose", 0.035, 8, 0], ["mouth", 0.12, 20, -0.012]], dry = 1 - 0.45 * seg(run, 0, 0.8); let ink_ = "", wet = ""; const drag = (x, y) => ((cx - x) * 0.34 - k * 0.05) * clamp((y - top - H * 0.42) / (H * 0.5)) ** 1.2;   // the hand runs down the face, inwards along the jaw and a little to the left
  for (const [q, [key, w, m, bow]] of src.entries()) {
    const p = at[key] ?? [cx, lerp(Y(at.eyeL), Y(at.mouth), 0.55)], px = X(p), py = Y(p), got = line - py; if (got < k * 0.01) continue; const g_ = Math.min(1, got / (k * 0.12));
    const edge = (v) => 0.45 + 0.55 * Math.sin(Math.PI * clamp(v)) ** 0.7;   // short at the ends of a feature, long in its middle; one in five runs far
    ink_ += bristles((v) => [px + (v * 2 - 1) * w * 1.12 * k, py - bow * k * (1 - (v * 2 - 1) ** 2)], m, seed + q * 19, k, (v, h) => Math.min(got + k * 0.07, k * (h > 0.8 ? 0.62 + 0.9 * (h - 0.8) : 0.07 + 0.42 * h ** 1.3) * edge(v)), Math.min(got * 0.5, k * 0.09) * g_, ia * dry * g_, drag);
  }
  // one smear, not two: a thin wet film the hand has dragged across the nose from eye to eye, ragged where it ran dry
  if (at.eyeL && at.eyeR) { const ey = (Y(at.eyeL) + Y(at.eyeR)) / 2, got = line - ey, xl = Math.min(X(at.eyeL), X(at.eyeR)) - k * 0.1, xr = Math.max(X(at.eyeL), X(at.eyeR)) + k * 0.1; if (got > k * 0.04) { const f_ = Math.min(1, got / (k * 0.2)), sm = (y0, l, z, sd) => { const N = 15, up = [], lo = []; for (let i = 0; i <= N; i++) { const v = i / N, x = lerp(xl, xr, v) + J(sd + i, k * 0.008), dip = Math.sin(Math.PI * v), y = y0 + k * (0.03 * J(sd + i * 1.3) + 0.045 * dip), yb = Math.min(line + k * 0.03, y + k * l * z * (i % 2 ? 0.35 + 0.25 * hash(sd + i) : 0.55 + 0.6 * hash(sd + i * 2.1)) * (0.5 + 0.5 * dip)); up.push([x, y]); lo.unshift([x + drag(x, yb), yb]); } return smoothPath([...up, ...lo], true, 0.45); };
    ink_ = P(sm(ey - k * 0.02, 0.5, f_, seed + 3), M.inkS, 0.13 * ia * dry * f_) + P(sm(ey + k * 0.02, 0.32, f_, seed + 8), M.inkS, 0.15 * ia * dry * f_) + ink_
      + bristles((v) => [lerp(xl, xr, v), ey + k * (0.03 + 0.05 * Math.sin(Math.PI * v))], 9, seed + 77, k, (v, h) => Math.min(got + k * 0.03, k * (0.12 + 0.5 * h * h)), Math.min(got * 0.3, k * 0.05), ia * dry * f_, drag); } }
  // what goes on running: a few black drops of ink, all different, they follow the jaw and only the middle ones fall on the neck
  for (const [i, [key, du, l0, l1, w]] of [["eyeL", -0.045, 0.1, 0.36, 0.0085], ["eyeL", 0.03, 0.2, 0.62, 0.012], ["browL", -0.05, 0.05, 0.2, 0.005], ["eyeR", 0.012, 0.13, 0.52, 0.0095], ["eyeR", 0.058, 0.06, 0.24, 0.006], ["browR", 0.02, 0.22, 0.34, 0.0055], ["mouth", -0.075, 0.03, 0.17, 0.007], ["mouth", 0.022, 0.07, 0.36, 0.0125], ["mouth", 0.09, 0.02, 0.1, 0.005]].entries()) {
    const p = at[key], x = X(p) + du * k, y = Y(p) + k * 0.05, got = line - y; if (got < k * 0.05) continue; const mid_ = Math.abs(x - cx) < k * 0.13, st = y + Math.min(got * 0.4, k * 0.12), end = Math.min(st + k * (l0 + (l1 - l0) * (1 - (1 - run) ** 1.6)) * Math.min(1, got / (k * 0.2)), jaw(x) + (mid_ ? k * 0.2 * run : -k * 0.012));
    wet += inkRun([x, st], end - st, k * w, { seed: seed + i * 3, a: ia, bead: 1.35, bend: J(seed + i, 0.05) });
  }
  // wiped skin: wet, dragged down, one long light
  let wl = "", wd = ""; for (let i = 0; i < 11; i++) { const h = hash(seed + i * 2), x = cx + J(seed + i * 1.7, k * 0.25), a = top + H * (0.2 + 0.2 * hash(seed + i)), b = lerp(a, line, 0.5 + 0.45 * h); if (b - a < k * 0.05) continue; const d = leaf([x, a], [x + J(i, k * 0.02), (a + b) / 2], [x + J(i + 3, k * 0.014), b], k * (i % 3 ? 0.004 : 0.012)); if (i % 2) wd += d; else wl += d; }
  const b0 = top + H * 0.24, b1 = Math.min(line, top + H * 0.86); s += inside(F.d, (b1 - b0 > k * 0.08 ? P(leaf([cx - k * 0.15, b0], [cx - k * 0.2, (b0 + b1) / 2], [cx - k * 0.13, b1], k * 0.05), T.LL, 0.28) : "") + P(wd, T.D, 0.22) + P(wl, E.white, 0.34) + ink_) + wet;
  return { face: front + s, line, hand: [cx, line] };
}

export function takeMouth(o) {
  const { at, k, front, feat } = o, u = clamp(o.u), pull = o.pull ?? [1, 0.15], seed = o.seed ?? 4, mx = X(at.mouth), my = Y(at.mouth), rx = k * 0.19, ry = k * 0.105, T = toneOf(o.pal ?? "skin"), g = uid("f"), hole = uid("w"), blob = smoothPath(Array.from({ length: 12 }, (_, i) => { const a = i / 12 * TAU, z = 1 + J(seed + i, 0.05); return [mx + Math.cos(a) * rx * z, my + Math.sin(a) * ry * z]; }));
  let face = front + feat;
  if (u > 0.001) {
    const e = ss(u), n = 9; let c = "", st = "", wt = "";
    if (e < 0.98) for (let i = 0; i < n; i++) { const y0 = my - ry + 2 * ry * i / n, id = uid("w"), d = e * k * (0.1 + 0.16 * hash(seed + i * 3)); c += `<clipPath id="${id}"><path d="M${r1(mx - rx)},${r1(y0)}H${r1(mx + rx * 1.7)}V${r1(y0 + 2 * ry / n + 0.6)}H${r1(mx - rx)}Z"/></clipPath><g clip-path="url(#${id})"><g clip-path="url(#${hole}b)" transform="matrix(${r1((1 + e * 0.6) * 100) / 100} 0 0 1 ${r1(mx - mx * (1 + e * 0.6) + pull[0] * d)} ${r1(pull[1] * d)})"><use href="#${g}"/></g></g>`; }
    for (let i = 0; i < 9; i++) { const y = my - k * 0.05 + i * k * 0.013, l = k * (0.1 + 0.16 * hash(seed + i * 2)) * e; st += leaf([mx - k * 0.1 + i * 3, y], [mx + l * 0.4, y + J(i, 3)], [mx - k * 0.04 + l * 1.4 * Math.sign(pull[0] || 1), y + pull[1] * l], k * 0.0045); wt += i % 3 ? "" : leaf([mx - k * 0.13, y], [mx, y + k * 0.012], [mx + k * 0.12, y - 2], k * 0.007); }
    face = `${front}<defs><g id="${g}">${feat}</g></defs><clipPath id="${hole}"><path clip-rule="evenodd" d="M-300,-300H1500V2300H-300Z ${blob}"/></clipPath><clipPath id="${hole}b"><path d="${blob}"/></clipPath><use href="#${g}" clip-path="url(#${hole})"/>${e < 0.98 ? `<g opacity="${r1((1 - e) * 100) / 100}">${c}</g>` : ""}${P(st, M.inkS, 0.32 * (1 - 0.65 * e))}${P(leaf([mx - k * 0.1, my + k * 0.05], [mx, my + k * 0.085], [mx + k * 0.1, my + k * 0.045], k * 0.012), T.D, 0.3 * e)}${P(wt, E.white, 0.3 * e)}`;
  }
  const onCloth = (x, y, K, t = 0, q = {}) => {
    const tk = clamp(q.talk ?? 0.5 + 0.5 * Math.sin(t * 8.5) * Math.sin(t * 3.1 + 1)), op = 0.12 + 0.88 * tk, w = 0.15 * (tk < 0.6 ? lerp(0.85, 1.1, tk / 0.6) : lerp(1.1, 0.76, (tk - 0.6) / 0.4)), f = frame({ x, y, k: K, ang: (q.ang ?? -8) + 3 * Math.sin(t * 5) }), h = 0.075 * op, lip = mix(M.lip, M.inkS, 0.5); let s = "";
    s += P(smoothPath(ringPts(f, w * 1.5, h + 0.075, h + 0.1, seed, 0.16)), lip, 0.16);
    s += P(smoothPath([f(-w * 1.15, 0.0), f(-w * 0.55, -h - 0.035), f(-w * 0.16, -h - 0.052), f(0, -h - 0.036), f(w * 0.2, -h - 0.052), f(w * 0.6, -h - 0.032), f(w * 1.12, 0.004), f(w * 0.6, h + 0.045), f(0, h + 0.07), f(-w * 0.62, h + 0.042)], true, 0.6), lip, 0.9) + P(smoothPath(ringPts(f, w * 0.82, h, h * 1.05 + 0.006, seed + 2, 0.05)), M.inkS, 0.95);
    let rn = "", wv = ""; for (let i = 0; i < 8; i++) { const a = f((i / 7 * 2 - 1) * w * 1.05, 0.03 + h * (1 - Math.abs(i / 3.5 - 1))), l = K * (0.05 + 0.16 * hash(seed + i * 3)) * clamp(t * 0.5 + 0.35); rn += inkRun(a, l, K * (0.006 + 0.007 * hash(seed + i)), { seed: seed + i }); }
    for (let i = 0; i < 9; i++) { const v = -0.12 + i * 0.03; wv += leaf(f(-w * 1.2, v), f(0, v + 0.008), f(w * 1.2, v), K * 0.0022); }
    return `<g opacity="${q.fade ?? 1}">${rn}${s}${P(wv, M.wet, 0.3)}${P(leaf(f(-w * 0.5, h + 0.03), f(0, h + 0.056), f(w * 0.3, h + 0.032), K * 0.008), E.white, 0.75)}</g>`;
  };
  return { face, onCloth, mouth: [mx, my] };
}
