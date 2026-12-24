// Was it like this? (Noppera-bo): THE LIVING SKIN. Other people press against it from inside. It NEVER opens: no hole, no teeth, no tongue.
// ============================== USAGE ==============================
//   import * as SK from "./nb-skin.mjs";    every function returns an svg string (screen px) unless said; colours from NB.M: call NB.mood() first. Deterministic in (numbers, seed, t).
//   Sizes rx, ry, s are in hh of the owner; k = px per hh; x, y, points = screen px ([x, y] or { x, y }). light = direction TO the light, default [-0.5, -0.85].
//   press({ x, y, k, rx = .15, ry = .2, open 0..1, talk (leave out = open alone; 0..1 = speaks: small / open / round), ang, depth 0..1 (how far it comes out), light, pal: "wax" | "wskin" | "skin" | "oskin", seed, t, folds (count), reach (fold length x), under 0..1 (coal / lantern from below) })
//   pressFace({ x, y (between the eyes), k, s = .55 (its face height, hh), ang, side -1 | 1 (where its nose points), mouth 0..1, eyes 0..1 (lids tremble), depth, light, pal, seed, t, under })
//   pressHand({ x, y (palm), k, s = .3, ang (fingers point: 0 = up), side (thumb: -1 | 1), depth, light, pal, seed, t, under })
//   wander(t, seed, [x0, y0, x1, y1]) -> { x, y, depth, open, ang }: a small mouth always on its way: spread it into press({ ...w, k, rx: .07, ry: .06 })
//   haruSkin({ at, k, yaw = 0, t, mouth 0..1, talk, real 0..1, feat (her real features, svg), search: [[x, y] fingertips], under 0..1, pal = "wskin", clip (path d of her face, else a face oval from at), seed })  -> drawn OVER the front of a smooth head (hair strands that hang over the face: after it)
//        real: 0-.35 her face as a relief in the skin, .35-.7 turns into herself, .7-1 she is there (feat, wet eyes); run it back to close the skin.
//   wipeFace({ front, feat, at, k, u 0..1 (forehead -> chin), run 0..1 (the ink runs on, after u = 1: 2 s), hand (px half height of the hand on the line, default .13 k), only: "brow" (shot 32: just the first eyebrow, u = its own 0..1), side (which brow: "L" | "R" as in at), t, seed, ink (streak strength, 1) })
//        -> { face: svg (front + what is left of the features + streaks), line: y of the hand's middle, hand: [x, y] where the hand's palm lies }     Draw: back, body, face, then whiteHand at .hand.
//   takeMouth({ front, feat, at, k, u 0..1 (0 mouth there, 1 gone), pull: [dx, dy] (the way the cloth goes, default [1, .15]), seed }) -> { face, onCloth(x, y, k, t, { talk, ang, fade }) -> his mouth as wet ink on the cloth, still calling }
//   drop(x, y, s px, o { trail, pal }) one water drop on skin      inkRun([x, y], len px, w px, o { seed, bend, bead, a }) one black wet streak      dent(x, y, k, o) a fingertip pressed into the skin
//   toneOf(pal) -> { LL, L, B, D, DD, line }     tools for own strokes: leaf(p, c, q, w), wedge(p, c, q, w0) -> path d
// Everything that runs out into the face is meant to be CLIPPED by the owner's face shape (haruSkin and wipeFace do it by themselves).
import * as NB from "../../legend-nb-look.mjs";
const { M, E, mix, hash, clamp, lerp, smoothPath, uid } = NB;
const TAU = Math.PI * 2, r1 = (v) => Math.round(v * 10) / 10, X = (p) => p.x ?? p[0], Y = (p) => p.y ?? p[1], ss = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const seg = (u, a, b) => ss((u - a) / (b - a)), J = (s, a = 1) => (hash(s) * 2 - 1) * a;
export const P = (d, fill, a = 1) => (d && a > 0.01 ? `<path d="${d}" fill="${fill}"${a < 0.995 ? ` opacity="${Math.round(a * 100) / 100}"` : ""}/>` : "");
export const S = (d, col, w, a = 1) => (d && a > 0.01 ? `<path d="${d}" fill="none" stroke="${col}" stroke-width="${r1(w)}" stroke-linecap="round" stroke-linejoin="round"${a < 0.995 ? ` opacity="${Math.round(a * 100) / 100}"` : ""}/>` : "");
const perp = (p, q) => { const dx = X(q) - X(p), dy = Y(q) - Y(p), l = Math.hypot(dx, dy) || 1; return [-dy / l, dx / l]; };
// a stroke that is thin at both ends / one that starts w0 wide and runs out to nothing
export function leaf(p, c, q, w) { const [nx, ny] = perp(p, q), h = w; return `M${r1(X(p))},${r1(Y(p))}Q${r1(X(c) + nx * h)},${r1(Y(c) + ny * h)} ${r1(X(q))},${r1(Y(q))}Q${r1(X(c) - nx * h)},${r1(Y(c) - ny * h)} ${r1(X(p))},${r1(Y(p))}Z`; }
export function wedge(p, c, q, w0) { const [nx, ny] = perp(p, c), h = w0 / 2, g = w0 * 0.36; return `M${r1(X(p) + nx * h)},${r1(Y(p) + ny * h)}Q${r1(X(c) + nx * g)},${r1(Y(c) + ny * g)} ${r1(X(q))},${r1(Y(q))}Q${r1(X(c) - nx * g)},${r1(Y(c) - ny * g)} ${r1(X(p) - nx * h)},${r1(Y(p) - ny * h)}Z`; }
export function toneOf(pal = "wax", under = 0) {
  const T = pal === "wax" ? [M.waxLL, M.waxL, M.wax, M.waxD, M.waxDD] : pal === "skin" ? [mix(M.skinL, "#ffffff", 0.45), M.skinL, M.skin, M.skinS, mix(M.skinS, "#3a1c26", 0.5)] : pal === "oskin" ? [mix(M.oskinL, "#ffffff", 0.45), M.oskinL, M.oskin, M.oskinS, mix(M.oskinS, "#3a1c26", 0.5)] : [mix(M.wskinL, "#ffffff", 0.5), M.wskinL, M.wskin, M.wskinS, mix(M.wskinS, "#40202a", 0.5)];
  return { LL: T[0], L: T[1], B: T[2], D: T[3], DD: T[4], line: mix(T[4], M.ink, 0.62), hot: pal === "wax" ? M.waxR : mix(M.lit, T[2], 0.35) };
}
const frame = (o) => { const a = (o.ang ?? 0) * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), k = o.k; return (u, v) => [o.x + (u * c - v * s) * k, o.y + (u * s + v * c) * k]; };
// a mouth-shaped ring: flat-arched above, round below; half width w, up / down heights
const ringPts = (f, w, up, dn, seed, jit = 0.03, m = 18) => Array.from({ length: m }, (_, i) => { const a = i / m * TAU, c = Math.cos(a), s = Math.sin(a), e = s < 0 ? 0.72 : 0.86, g = 1 + J(seed + i * 3.1, jit); return f(Math.sign(c) * Math.abs(c) ** e * w * g * (s > 0 ? 1 - 0.1 * s : 1), Math.sign(s) * Math.abs(s) ** 0.92 * (s < 0 ? up : dn) * g); });
const inside = (d, body) => { const id = uid("c"); return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${body}</g>`; };

export function press(o) {
  const T = toneOf(o.pal, o.under), k = o.k, seed = o.seed ?? 1, dep = clamp(o.depth ?? 1), t = o.t ?? 0, L = o.light ?? [-0.5, -0.85], un = o.under ?? 0;
  if (dep < 0.02) return "";
  let op = clamp(o.open ?? 0.6), wide = 1;
  if (o.talk !== undefined) { const q = clamp(o.talk); wide = q < 0.6 ? lerp(0.72, 1.12, ss(q / 0.6)) : lerp(1.12, 0.78, ss((q - 0.6) / 0.4)); op = op * (0.16 + 0.84 * Math.min(1, q * 1.15)); }
  op = clamp(op + 0.02 * Math.sin(t * 9 + seed)) * (0.35 + 0.65 * dep);
  const rx = (o.rx ?? 0.15) * (0.75 + 0.25 * dep), ry = (o.ry ?? 0.2), f = frame(o), w = rx * wide * (1 - 0.2 * op), up = ry * op * 0.86 + 0.004, dn = ry * op * 1.1 + 0.005, tu = rx * lerp(0.3, 0.17, op), tl = rx * lerp(0.44, 0.3, op), px = rx * k;
  const lit = (nx, ny) => nx * L[0] + ny * L[1] > 0 ? 1 : -1, N = o.folds ?? Math.round(clamp(px / 9, 8, 14)), R = (o.reach ?? 1) * (0.55 + 0.45 * dep), big = px > 60;
  let dk = "", lt = "", thin = "", mid = "", hot = "";
  // the lifted skin round the mouth: a hand-cut star of half tone, its points = the folds
  const star = [];
  for (let i = 0; i < N; i++) {
    const a = (i + 0.5 + J(seed + i * 2.7, 0.3)) / N * TAU, c = Math.cos(a), s = Math.sin(a), dn0 = s > 0.72 ? 0.5 : 1, len = rx * R * (1.25 + 1.5 * hash(seed + i * 5.3)) * dn0 * (0.6 + 0.4 * op + 0.2 * Math.abs(c)), breathe = 1 + 0.05 * Math.sin(t * 6 + i * 2);
    const sx = c * (w + (s > 0 ? tl : tu) * 0.8), sy = s < 0 ? s * (up + tu * 0.85) : s * (dn + tl * 0.85), bend = J(seed + i * 9.1, 0.3) + (s < 0 ? c * 0.35 : c * 0.1);
    const ex = sx + (c + bend) * len * breathe, ey = sy + (s - (s < 0.3 ? 0.25 : 0)) * len * breathe, mx = sx + c * len * 0.5, my = sy + s * len * 0.42;
    const A = f(sx, sy), C = f(mx, my), B = f(ex, ey), ww = px * (0.1 + 0.11 * hash(seed + i * 4.1)), [nx, ny] = perp(A, B), g = lit(nx, ny), of = (p, d) => [p[0] + nx * g * d, p[1] + ny * g * d];
    dk += wedge(of(A, -ww * 0.55), of(C, -ww * 0.5), B, ww * 1.15); lt += wedge(of(A, ww * 0.4), of(C, ww * 0.35), f(lerp(sx, ex, 0.86), lerp(sy, ey, 0.86)), ww * 0.9);
    if (big || i % 2) thin += leaf(f(lerp(sx, mx, 0.25), lerp(sy, my, 0.25)), of(C, -ww * 0.3), f(lerp(mx, ex, 0.45), lerp(my, ey, 0.45)), Math.max(0.7, px * 0.013));
    if (big && i % 3 !== 1) for (let j = 1; j < 4; j++) { const v = j * ww * 0.42; thin += leaf(of(f(lerp(sx, mx, 0.5 + 0.1 * j), lerp(sy, my, 0.5 + 0.1 * j)), -v), of(C, -v), of(f(lerp(mx, ex, 0.3 - 0.05 * j), lerp(my, ey, 0.3 - 0.05 * j)), -v * 0.8), Math.max(0.6, px * 0.006)); }
    const b = (i + 1) / N * TAU; star.push(f(lerp(sx, ex, 0.62), lerp(sy, ey, 0.62)), f(Math.cos(b) * (w + tl) * 1.18, Math.sin(b) * (Math.sin(b) < 0 ? up + tu : dn + tl) * 1.18));
  }
  const side = lit(1, 0);
  let s = P(smoothPath(star, true, 0.7), T.D, 0.26) + P(smoothPath(ringPts((u, v) => f(u - side * rx * 0.12, v + rx * 0.16), w + tl * 1.5, up + tu * 1.4, dn + tl * 1.75, seed + 5), true, 0.5), T.D, 0.3) + P(dk, T.D, 0.62) + P(lt, T.LL, 0.72);
  // the lips' ridge: skin stretched thin and pale over it
  const outer = ringPts(f, w + tu * 1.15, up + tu, dn + tl, seed), od = smoothPath(outer, true, 0.5), inner = ringPts(f, w, up, dn, seed + 2), id = smoothPath(inner, true, 0.5);
  s += P(od, mix(T.L, T.LL, 0.5)) + inside(od, P(smoothPath(ringPts((u, v) => f(u + side * rx * 0.12, v - rx * 0.1), w + tu, up + tu, dn + tl * 0.86, seed + 8), true, 0.5), T.LL) + (un ? P(leaf(f(-w * 1.1, dn * 0.7 + tl * 0.3), f(0, dn + tl * 2), f(w * 1.1, dn * 0.7 + tl * 0.3), tl * k * 0.7), T.hot, 0.5 * un) : "")
    + P(leaf(f(-side * w * 1.02, -up), f(-side * (w + tu * 1.6), 0), f(-side * w * 0.6, dn + tl), tu * k * 0.75), T.D, 0.42));
  // the hollow behind the skin: stepped tones, dark above, the skin runs across it
  const hb = [[1, mix(T.D, T.DD, 0.3)], [0.8, mix(T.D, T.DD, 0.62)], [0.58, T.DD], [0.36, mix(T.DD, T.line, 0.45)]].slice(0, big ? 4 : 3).map(([q, c], i) => i === 0 ? P(id, c) : P(smoothPath(ringPts((u, v) => f(u - side * w * 0.05 * i, v - up * (1 - q) * 0.5), w * (0.6 + 0.4 * q), up * (0.94 - i * 0.05), dn * (q * 1.15 - 0.2), seed + 20 + i, 0.05), true, 0.5), c, 0.85)).join("");
  let across = "", sheen = "", web = ""; const m = Math.round(clamp(px / 6, 5, 17));
  if (op > 0.1) for (let i = 0; i < m; i++) {
    const u = ((i + 0.5) / m * 2 - 1) * 0.94, ed = Math.sqrt(1 - u * u), top = -up * ed ** 0.7, bot = dn * ed * (0.35 + 0.55 * hash(seed + i * 6.7)), bow = u * w * 0.08;
    across += leaf(f(u * w, top), f(u * w * 0.86 + bow, (top + bot) / 2), f(u * w * 0.8, bot), Math.max(0.6, px * 0.011));
    if (i % 3 === 1) web += leaf(f(u * w * 1.04, top - tu * 0.2), f(u * w * 0.8, 0), f(u * w * 1.0, dn * ed + tl * 0.15), px * (0.03 + 0.03 * hash(seed + i)));
  }
  if (op > 0.12) sheen = leaf(f(-side * w * -0.62, -up * 0.42), f(side * w * 0.72, dn * 0.1), f(side * w * 0.5, dn * 0.62), px * 0.055) + leaf(f(-w * 0.5, dn * 0.62), f(0, dn * 1.02), f(w * 0.52, dn * 0.58), px * 0.09);
  s += hb ? inside(id, hb + P(across, T.line, 0.5) + P(web, T.L, 0.34) + P(leaf(f(-w, dn * 0.5), f(0, dn * 1.75), f(w, dn * 0.5), dn * k * 0.42), un > 0.2 ? mix(T.D, T.hot, 0.5 * un) : mix(T.B, T.D, 0.5), 0.62) + P(sheen, T.LL, 0.5)) : "";
  // edges: broken ink above, the double line under the lower lip, wet light
  const iw = Math.max(1, px * 0.03);
  s += P(leaf(f(-w * 1.0, -up * 0.2), f(-w * 0.55, -up * 1.5), f(w * 0.12, -up * 1.02), iw) + leaf(f(-w * 0.1, -up * 1.02), f(w * 0.72, -up * 1.42), f(w * 1.0, up * 0.1), iw * 0.8) + (op > 0.1 ? leaf(f(-w * 0.86, dn * 0.5), f(0, dn * 1.52), f(w * 0.86, dn * 0.5), iw * 0.6) : leaf(f(-w * 1.05, 0), f(0, rx * 0.06), f(w * 1.05, 0), iw * 1.3)), T.line, 0.85)
    + P(leaf(f(-w * 0.62, dn + tl * 1.0), f(0.02, dn + tl * 1.52), f(w * 0.7, dn + tl * 0.92), iw * 0.6) + leaf(f(-w * 0.34, dn + tl * 1.4), f(0.01, dn + tl * 1.72), f(w * 0.36, dn + tl * 1.36), iw * 0.45) + thin, T.line, 0.6)
    + P(leaf(f(-w * 0.5, dn + tl * 0.42), f(-w * 0.05, dn + tl * 0.78), f(w * 0.44, dn + tl * 0.4), tl * k * 0.2) + leaf(f(side * w * 1.06, -up * 0.55), f(side * (w + tu * 0.62), 0), f(side * w * 1.02, dn * 0.5), tu * k * 0.2) + leaf(f(side * w * 0.78, -up * 0.9 - tu * 0.5), f(side * w * 0.2, -up - tu * 0.9), f(-side * w * 0.36, -up - tu * 0.5), tu * k * 0.17), E.white, 0.92);
  return dep < 0.98 ? `<g opacity="${r1(Math.min(1, dep * 1.6) * 100) / 100}">${s}</g>` : s;
}

export function pressFace(o) {
  const T = toneOf(o.pal, o.under), dep = clamp(o.depth ?? 1), h = (o.s ?? 0.55), z = h * o.k, sd = o.side ?? 1, t = o.t ?? 0, sh = Math.sin(t * 7 + (o.seed ?? 1)) * 0.01 * (o.eyes ?? 0), seed = o.seed ?? 1;
  if (dep < 0.02) return "";
  const f0 = frame({ ...o, k: z }), f = (u, v) => f0(u * sd, v), big = z > 200, lw = Math.max(1, z * 0.011);
  let s = P(smoothPath([f(-0.42, -0.3), f(-0.2, -0.46), f(0.14, -0.44), f(0.4, -0.22), f(0.42, 0.12), f(0.3, 0.4), f(0.05, 0.52), f(-0.2, 0.42), f(-0.42, 0.12)]), T.L, 0.55);
  // brow, sockets, the shadow side of the nose, cheek hollows
  s += P(smoothPath([f(-0.4, -0.1), f(-0.27, -0.18), f(-0.1, -0.13), f(-0.03, 0), f(-0.12, 0.09), f(-0.3, 0.1), f(-0.41, 0.03)]) + smoothPath([f(0.12, -0.13), f(0.26, -0.18), f(0.37, -0.1), f(0.38, 0.02), f(0.28, 0.09), f(0.13, 0.06), f(0.09, -0.02)]), T.D, 0.5)
    + P(smoothPath([f(-0.05, -0.12), f(-0.01, 0.06), f(-0.09, 0.24), f(-0.02, 0.31), f(0.1, 0.3), f(0.05, 0.27), f(0.03, 0.12), f(0.02, -0.08)]) + leaf(f(-0.36, 0.2), f(-0.22, 0.36), f(-0.24, 0.52), z * 0.07) + leaf(f(0.36, 0.14), f(0.3, 0.34), f(0.24, 0.5), z * 0.05), T.D, 0.6);
  // lids: closed, round, pale; the slit is a soft dark curve
  for (const [cx, w] of [[-0.23, 0.13], [0.22, 0.11]]) s += P(smoothPath([f(cx - w, 0.01), f(cx - w * 0.4, -0.08 + sh), f(cx + w * 0.5, -0.075 + sh), f(cx + w, 0.0), f(cx + w * 0.4, 0.05), f(cx - w * 0.5, 0.055)]), mix(T.L, T.LL, 0.5)) + P(leaf(f(cx - w * 1.1, 0.0), f(cx, 0.115 + sh), f(cx + w * 1.05, -0.01), lw * 1.3), T.line, 0.85) + P(leaf(f(cx - w * 0.9, -0.05), f(cx, -0.145), f(cx + w * 0.9, -0.05), lw * 0.7), T.line, 0.45) + P(leaf(f(cx - w * 0.5, -0.035), f(cx - 0.01, -0.06), f(cx + w * 0.35, -0.035), z * 0.014), E.white, 0.9);
  s += P(leaf(f(-0.41, -0.14), f(-0.25, -0.31), f(-0.07, -0.1), lw * 1.7) + leaf(f(0.11, -0.12), f(0.2, -0.3), f(0.38, -0.13), lw * 1.4) + leaf(f(-0.06, -0.1), f(0.0, 0.05), f(-0.1, 0.23), lw) + leaf(f(-0.11, 0.22), f(-0.05, 0.34), f(0.03, 0.29), lw * 1.5) + leaf(f(0.05, 0.3), f(0.12, 0.32), f(0.13, 0.22), lw * 1.3), T.line, 0.7)
    + P(leaf(f(-0.4, -0.17), f(-0.26, -0.36), f(-0.06, -0.16), z * 0.02) + leaf(f(0.12, -0.18), f(0.24, -0.34), f(0.36, -0.18), z * 0.018) + leaf(f(0.045, -0.1), f(0.085, 0.08), f(0.075, 0.24), z * 0.022) + leaf(f(-0.36, 0.14), f(-0.24, 0.2), f(-0.14, 0.14), z * 0.025) + leaf(f(0.18, 0.14), f(0.26, 0.17), f(0.33, 0.1), z * 0.02), T.LL, 0.95)
    + P(leaf(f(0.03, 0.17), f(0.07, 0.2), f(0.06, 0.26), z * 0.02), E.white, 1);
  let hatch = ""; if (big) for (let i = 0; i < 8; i++) hatch += leaf(f(-0.4 + i * 0.022, 0.07 + i * 0.008), f(-0.36 + i * 0.022, 0.11 + i * 0.008), f(-0.33 + i * 0.022, 0.15 + i * 0.012), 1) + leaf(f(-0.1 + i * 0.01, -0.21 - i * 0.012), f(-0.085 + i * 0.012, -0.24 - i * 0.012), f(-0.08 + i * 0.014, -0.28 - i * 0.012), 1);
  s += P(hatch, T.line, 0.5);
  // the skin drags after it: long folds off the edge of the face
  let a = "", b = ""; for (let i = 0; i < 11; i++) { const g = (i / 11 + 0.02) * TAU, c = Math.cos(g), v = Math.sin(g), l = 0.2 + 0.34 * hash(seed + i * 3.3), A = f(c * 0.41, v * 0.48 + 0.02), C = f(c * (0.44 + l * 0.5), v * (0.5 + l * 0.4) + 0.05), B = f(c * (0.42 + l) - 0.05, v * (0.48 + l * 0.8) + 0.12); a += wedge(A, C, B, z * 0.05); b += wedge([A[0] - z * 0.03, A[1] - z * 0.03], [C[0] - z * 0.02, C[1] - z * 0.025], B, z * 0.03); }
  s = P(a, T.D, 0.42) + P(b, T.LL, 0.6) + s;
  if ((o.mouth ?? 0) > 0.02) { const q = f(0.02, 0.46 + 0.08 * o.mouth); s += press({ ...o, x: q[0], y: q[1], rx: h * 0.2, ry: h * 0.24, open: o.mouth, depth: 1, folds: 9, reach: 0.8, seed: seed + 7 }); }
  else s += P(leaf(f(-0.12, 0.42), f(0.03, 0.47), f(0.17, 0.41), lw * 1.3) + leaf(f(-0.07, 0.5), f(0.03, 0.53), f(0.11, 0.49), lw), T.line, 0.6) + P(leaf(f(-0.09, 0.385), f(0.03, 0.4), f(0.13, 0.375), z * 0.02) + leaf(f(-0.07, 0.465), f(0.03, 0.485), f(0.1, 0.455), z * 0.025), T.LL, 0.9);
  return dep < 0.98 ? `<g opacity="${Math.round(dep * 100) / 100}">${s}</g>` : s;
}

export function pressHand(o) {
  const T = toneOf(o.pal, o.under), dep = clamp(o.depth ?? 1), z = (o.s ?? 0.3) * o.k, sd = o.side ?? 1, seed = o.seed ?? 1, t = o.t ?? 0;
  if (dep < 0.02) return "";
  const f0 = frame({ ...o, k: z }), f = (u, v) => f0(u * sd, v), lw = Math.max(1, z * 0.026);
  const tips = [[-0.36, -0.52, -0.3, -0.05], [-0.13, -0.72, -0.12, -0.1], [0.12, -0.7, 0.1, -0.1], [0.35, -0.5, 0.28, -0.03], [0.62, 0.02, 0.3, 0.26]].map(([a, b, c, d], i) => [a, b + 0.03 * Math.sin(t * 3 + i * 1.3 + seed), c, d]);
  let dk = "", lt = "", fin = "", sh = "", hi = "", ln = "";
  for (const [i, [a, b, c, d]] of tips.entries()) {
    const l = Math.hypot(a - c, b - d), ux = (a - c) / l, uy = (b - d) / l, r = 0.105, q = [f(c - uy * r, d + ux * r), f(a - uy * r * 1.05, b + ux * r * 1.05), f(a + ux * r * 0.9, b + uy * r * 0.9), f(a + uy * r * 1.05, b - ux * r * 1.05), f(c + uy * r, d - ux * r)];
    fin += smoothPath(q, true, 0.6); sh += smoothPath(q.map((p) => [p[0] + z * 0.045, p[1] + z * 0.06]), true, 0.6); hi += leaf(f(a - ux * 0.16 - uy * 0.03, b - uy * 0.16 + ux * 0.03), f(a + ux * 0.02, b + uy * 0.02), f(a + ux * 0.05 + uy * 0.05, b + uy * 0.05 - ux * 0.05), z * 0.035);
    ln += leaf(q[1], [q[2][0] + (q[2][0] - f(c, d)[0]) * 0.14, q[2][1] + (q[2][1] - f(c, d)[1]) * 0.14], q[3], lw * 0.6);
    for (let j = -1; j < 2; j++) { const e = 0.42 + 0.4 * hash(seed + i * 5 + j), ax = ux * Math.cos(j * 0.5) - uy * Math.sin(j * 0.5), ay = ux * Math.sin(j * 0.5) + uy * Math.cos(j * 0.5), A = f(a + ax * r * 0.8, b + ay * r * 0.8), C = f(a + ax * (r + e * 0.4), b + ay * (r + e * 0.4)), B = f(a + ax * (r + e) + 0.04, b + ay * (r + e) + 0.04); dk += wedge(A, C, B, z * 0.06); lt += wedge([A[0] - z * 0.03, A[1] - z * 0.025], [C[0] - z * 0.02, C[1] - z * 0.02], B, z * 0.04); }
  }
  const palm = smoothPath([f(-0.33, -0.12), f(-0.1, -0.2), f(0.14, -0.2), f(0.33, -0.08), f(0.34, 0.22), f(0.16, 0.44), f(-0.14, 0.44), f(-0.33, 0.2)]);
  const s = P(sh + smoothPath([f(-0.28, -0.05), f(0.1, -0.12), f(0.4, 0), f(0.42, 0.3), f(0.2, 0.52), f(-0.1, 0.52), f(-0.3, 0.26)]), T.D, 0.42) + P(dk, T.D, 0.55) + P(lt, T.LL, 0.7) + P(palm, T.L, 0.6) + P(fin, mix(T.L, T.LL, 0.45)) + P(ln + leaf(f(0.36, 0.1), f(0.3, 0.36), f(0.1, 0.46), lw * 0.5), T.line, 0.6) + P(hi + leaf(f(-0.24, 0.05), f(-0.18, 0.22), f(-0.02, 0.32), z * 0.04), E.white, 0.85);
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
  const T = toneOf(o.pal ?? "wskin"), r = k * (o.r ?? 0.055), to = o.to ?? [x, y + k], g = Math.atan2(to[1] - y, to[0] - x), seed = o.seed ?? 1; let a = "", b = "";
  for (let i = 0; i < 5; i++) { const q = g + (i - 2) * 0.5 + J(seed + i, 0.15), l = r * (1.6 + 2.2 * hash(seed + i * 2.1)), c = Math.cos(q), s = Math.sin(q); a += wedge([x + c * r * 0.7, y + s * r * 0.7], [x + c * l * 0.6, y + s * l * 0.6], [x + c * l, y + s * l], r * 0.26); b += wedge([x + c * r * 0.7 - r * 0.18, y + s * r * 0.7 - r * 0.14], [x + c * l * 0.6 - r * 0.12, y + s * l * 0.6 - r * 0.1], [x + c * l, y + s * l], r * 0.18); }
  return P(smoothPath(Array.from({ length: 9 }, (_, i) => { const q = i / 9 * TAU, z = r * (1.15 + J(seed + i, 0.12)); return [x + Math.cos(q) * z, y + Math.sin(q) * z]; })), T.D, 0.5) + P(a, T.D, 0.6) + P(b, T.LL, 0.75);
}

const defaultFace = (at, k, yaw = 0) => { const c = [X(at.crown), Y(at.crown)], h = [X(at.chin), Y(at.chin)], ux = (h[0] - c[0]) , uy = (h[1] - c[1]), l = Math.hypot(ux, uy) || 1, vx = -uy / l, vy = ux / l, y = Math.sin(yaw * Math.PI / 180); const m = (u, v) => [c[0] + ux * v - vx * (u + y * 0.05) * k, c[1] + uy * v - vy * (u + y * 0.05) * k]; return { m, d: smoothPath([m(0, 0.13), m(0.17, 0.17), m(0.27, 0.32), m(0.3, 0.52), m(0.27, 0.72), m(0.17, 0.9), m(0.06, 0.985), m(-0.06, 0.985), m(-0.17, 0.9), m(-0.27, 0.72), m(-0.3, 0.52), m(-0.27, 0.32), m(-0.17, 0.17)]) }; };

export function haruSkin(o) {
  const { at, k } = o, t = o.t ?? 0, yaw = o.yaw ?? 0, pal = o.pal ?? "wskin", T = toneOf(pal), un = o.under ?? 0, seed = o.seed ?? 3, F = defaultFace(at, k, yaw), m = F.m, real = clamp(o.real ?? 0), sk = 1 - seg(real, 0.3, 0.62), mo = clamp(o.mouth ?? 0), big = k > 600;
  const mp = [X(at.mouth), Y(at.mouth) - k * 0.005], talk = o.talk, eff = talk === undefined ? mo : mo * (0.35 + 0.65 * talk); let s = "";
  // light from below, then the wet plane of the forehead and the shadow side
  if (un) s += P(smoothPath([m(-0.32, 0.7), m(-0.14, 0.8), m(0.05, 0.755), m(0.2, 0.82), m(0.32, 0.7), m(0.3, 1.02), m(0, 1.06), m(-0.3, 1.02)]), T.hot, 0.34 * un) + P(smoothPath([m(-0.28, 0.86), m(0, 0.9), m(0.28, 0.85), m(0.2, 1.05), m(-0.2, 1.05)]), T.hot, 0.4 * un);
  s += P(smoothPath([m(0.31, 0.2), m(0.2, 0.3), m(0.235, 0.5), m(0.2, 0.68), m(0.24, 0.86), m(0.34, 0.9)]), T.D, 0.24);
  // where eyes and a nose were: two faint hollows, one small shadow
  const hol = (p, sd) => { const x = X(p), y = Y(p) + k * 0.012, q = (u, v) => [x + u * k * sd, y + v * k]; let h = ""; const c = big ? 9 : 5; for (let i = 0; i < c; i++) h += leaf(q(-0.055 + i * 0.013, -0.022 + 0.004 * i), q(-0.044 + i * 0.013, 0.005), q(-0.05 + i * 0.013, 0.036 - i * 0.002), Math.max(0.8, k * 0.0022)); return P(smoothPath([q(-0.09, 0), q(-0.05, -0.04), q(0.02, -0.045), q(0.075, -0.01), q(0.05, 0.035), q(-0.02, 0.05), q(-0.07, 0.035)]), T.D, 0.22) + P(smoothPath([q(-0.065, 0.002), q(-0.03, -0.028), q(0.025, -0.026), q(0.045, 0.004), q(0.0, 0.028), q(-0.045, 0.026)]), T.D, 0.22) + P(h, T.line, 0.36) + P(leaf(q(-0.075, 0.058), q(0, 0.09), q(0.07, 0.042), k * 0.008), T.LL, 0.8); };
  s += hol(at.eyeL, X(at.eyeL) < X(at.eyeR) ? 1 : -1) + hol(at.eyeR, X(at.eyeL) < X(at.eyeR) ? -1 : 1);
  const nx = m(0.02 + yaw * 0.0008, 0.655); s += P(smoothPath([[nx[0] - k * 0.03, nx[1] + k * 0.012], [nx[0] + k * 0.004, nx[1] - k * 0.018], [nx[0] + k * 0.034, nx[1] - k * 0.004], [nx[0] + k * 0.012, nx[1] + k * 0.02]]), T.D, 0.4) + P(leaf(m(0.0, 0.5), m(-0.012, 0.58), m(-0.006, 0.63), k * 0.01), T.LL, 0.85);
  // the whole skin pulled over the face like wet cloth: long folds from the rim of the face to the mouth
  let dk = "", lt = "", th = ""; const c = big ? 11 : 7;
  for (const sd of [-1, 1]) for (let i = 0; i < c; i++) {
    const v = 0.46 + 0.4 * (i + 0.5 * hash(seed + i + sd * 9)) / c, A = m(sd * (0.305 - 0.12 * clamp((v - 0.72) / 0.2)), v), q = (i + 0.5) / c - 0.45, w0 = k * (0.011 + 0.014 * hash(seed + i * 2.2 + sd)), pull = 0.62 + 0.24 * hash(seed + i * 7 + sd), wob = Math.sin(t * 5 + i + sd) * k * 0.002 * eff, B = [lerp(A[0], mp[0] + sd * k * 0.09, pull), lerp(A[1], mp[1] + q * k * 0.28, pull) + wob], C = [lerp(A[0], B[0], 0.5) - sd * k * 0.012, lerp(A[1], B[1], 0.5) + k * (0.03 - 0.02 * i / c)];
    dk += wedge(A, C, B, w0 * 1.3); lt += wedge([A[0], A[1] - w0 * 0.9], [C[0], C[1] - w0 * 0.85], [B[0], B[1] - w0 * 0.3], w0 * 1.05);
    if (i % 2 || big) th += leaf([lerp(A[0], C[0], 0.4), lerp(A[1], C[1], 0.4)], [C[0], C[1] + 1], [lerp(C[0], B[0], 0.75), lerp(C[1], B[1], 0.75)], Math.max(0.8, k * 0.0026));
  }
  const fa = 0.4 + 0.6 * clamp(eff * 1.3); s += P(dk, T.D, 0.5 * fa) + P(lt, T.LL, 0.72 * fa) + P(th, T.line, 0.55 * fa);
  // her one own mouth. Even at rest it is there: two closed lips under the skin
  s += press({ x: mp[0], y: mp[1] + k * 0.03 * eff, k, rx: 0.125, ry: 0.165, open: mo, talk, depth: 0.5 + 0.5 * clamp(mo * 1.6), pal, seed, t, under: un, folds: big ? 14 : 11, reach: 0.95, ang: yaw * 0.08 });
  for (const [i, p] of (o.search ?? []).entries()) s += dent(X(p), Y(p), k, { pal, to: mp, seed: seed + i * 11 });
  // wet: one hard light on the brow, small lights, drops, pores of light
  s += P(leaf(m(-0.17, 0.27), m(-0.13, 0.185), m(0.02, 0.185), k * 0.022) + leaf(m(0.06, 0.19), m(0.1, 0.2), m(0.135, 0.225), k * 0.012) + leaf(m(-0.235, 0.42), m(-0.25, 0.5), m(-0.235, 0.6), k * 0.009) + leaf(m(-0.05, 0.955), m(-0.01, 0.972), m(0.05, 0.955), k * 0.008), E.white, 0.9);
  let po = ""; const np = big ? 46 : k > 300 ? 14 : 0; for (let i = 0; i < np; i++) { const a = m(-0.24 + 0.46 * hash(seed + i * 1.9), 0.2 + 0.34 * hash(seed + i * 4.3)), rr = k * (0.0012 + 0.0022 * hash(seed + i)); po += `M${r1(a[0] - rr)},${r1(a[1])}a${r1(rr)},${r1(rr)} 0 1 0 ${r1(rr * 2)},0a${r1(rr)},${r1(rr)} 0 1 0 ${r1(-rr * 2)},0Z`; } s += P(po, E.white, 0.6);
  for (const [i, [u, v, z]] of [[-0.12, 0.36, 0.011], [0.14, 0.3, 0.013], [0.19, 0.44, 0.014], [-0.21, 0.55, 0.01], [0.08, 0.93, 0.01], [-0.1, 0.9, 0.009]].entries()) { const sl = ((t * (0.05 + 0.02 * i) + hash(seed + i)) % 1) * 0.05, q = m(u, v + sl); s += drop(q[0], q[1], k * z, { pal, trail: 4 + 2 * hash(i) }); }
  s = sk < 0.99 ? `<g opacity="${r1(sk * 100) / 100}">${s}</g>` : s;
  // her real face: a relief in the skin, then herself
  if (real > 0.01 && o.feat) {
    const g = uid("f"), a = uid("m"), b = uid("m"), e = k * 0.007, up = seg(real, 0, 0.3), co = seg(real, 0.35, 0.7), rgb = (h) => [1, 3, 5].map((i) => r1(parseInt(h.slice(i, i + 2), 16) / 2.55) / 100), mat = (id, h) => { const q = rgb(h); return `<filter id="${id}" x="-0.2" y="-0.2" width="1.4" height="1.4"><feColorMatrix values="0 0 0 0 ${q[0]} 0 0 0 0 ${q[1]} 0 0 0 0 ${q[2]} 0 0 0 .8 0"/></filter>`; };
    s += `<defs>${mat(a, T.LL)}${mat(b, T.D)}<g id="${g}">${o.feat}</g></defs>` + (co < 0.99 ? `<g opacity="${r1(up * (1 - co) * 100) / 100}"><use href="#${g}" transform="translate(${r1(-e)} ${r1(-e)})" filter="url(#${a})"/><use href="#${g}" transform="translate(${r1(e)} ${r1(e)})" filter="url(#${b})"/><use href="#${g}" filter="url(#${b})" opacity="0.35"/></g>` : "") + (co > 0.01 ? `<use href="#${g}"${co < 0.99 ? ` opacity="${r1(co * 100) / 100}"` : ""}/>` : "");
  }
  return inside(o.clip ?? F.d, s);
}

// slices of a feature group, pulled down in uneven bristle columns: dest [y0, y1] shows source [s0, s1]
const pulled = (g, cols, body) => cols.map((c) => { const id = uid("w"), sc = (c.y1 - c.y0) / (c.s1 - c.s0); return `<clipPath id="${id}"><path d="M${r1(c.x0)},${r1(c.y0)}H${r1(c.x1)}V${r1(c.y1)}H${r1(c.x0)}Z"/></clipPath><g clip-path="url(#${id})"><use href="#${g}" transform="matrix(1 0 0 ${Math.round(sc * 1000) / 1000} 0 ${r1(c.y0 - c.s0 * sc)})"${c.a !== undefined ? ` opacity="${r1(c.a * 100) / 100}"` : ""}/></g>`; }).join("");

export function wipeFace(o) {
  const { at, k, front, feat } = o, u = clamp(o.u), run = clamp(o.run ?? 0), t = o.t ?? 0, seed = o.seed ?? 5, T = toneOf(o.pal ?? "wax"), cx = (X(at.crown) + X(at.chin)) / 2, top = Y(at.crown), bot = Y(at.chin), H = bot - top, ia = o.ink ?? 1, g = uid("f"), F = defaultFace(at, k, o.yaw ?? 0);
  if (u <= 0.001) return { face: front + feat, line: top + H * 0.2, hand: [cx, top + H * 0.2] };
  if (o.only === "brow") {
    const b = at[o.side === "R" ? "browR" : "browL"], bx = X(b), by = Y(b), w = k * 0.17, line = by - k * 0.05 + k * 0.17 * u, id = uid("w"), n = 11, cols = Array.from({ length: n }, (_, i) => { const x0 = bx - w + 2 * w * i / n, ln = k * (0.05 + 0.15 * hash(seed + i * 3)) * u; return { x0, x1: x0 + 2 * w / n + 0.6, y0: by - k * 0.03 + k * 0.03 * u, y1: by + k * 0.035 + ln, s0: by - k * 0.05, s1: by + k * 0.035, a: 0.9 }; });
    let st = ""; for (let i = 0; i < 7; i++) st += inkRun([bx - w * 0.7 + i * w * 0.23, by + k * 0.02], k * (0.05 + 0.16 * hash(seed + i * 5)) * u, k * (0.004 + 0.006 * hash(seed + i)), { seed: seed + i });
    return { face: `${front}<defs><g id="${g}">${feat}</g></defs><clipPath id="${id}"><path clip-rule="evenodd" d="M-300,-300H1500V2300H-300Z M${r1(bx - w)},${r1(by - k * 0.07)}H${r1(bx + w)}V${r1(by + k * 0.036)}H${r1(bx - w)}Z"/></clipPath><use href="#${g}" clip-path="url(#${id})"/>${pulled(g, cols)}${st}`, line, hand: [bx + k * 0.03, line - k * 0.03] };
  }
  const e = ss(u), line = top + H * lerp(0.16, 1.02, e), Z = k * 0.34, n = 15, W0 = k * 0.36; let s = "";
  // what the hand has not reached yet
  if (u < 0.97) {
    const cols = [], live = uid("w"), dn = Y(at.chin) - line; let edge = `M-300,2300`;
    for (let i = 0; i < n; i++) { const x0 = cx - W0 + 2 * W0 * i / n, x1 = x0 + 2 * W0 / n + 0.7, z = Math.min(Z, Math.max(2, dn * 0.9)) * (0.55 + 0.6 * hash(seed + i * 2.9)); cols.push({ x0, x1, y0: line - k * 0.02, y1: line + z * 0.72, s0: line - k * 0.09, s1: line + z * 0.16 }, { x0, x1, y0: line + z * 0.72 - 0.5, y1: line + z, s0: line + z * 0.16, s1: line + z }); edge += `V${r1(line + z)}H${r1(x1)}`; if (i === 0) edge = `M-300,2300V${r1(line + z)}H${r1(x1)}`; }
    s += `<defs><g id="${g}">${feat}</g></defs><clipPath id="${live}"><path d="${edge}H1500V2300Z"/></clipPath><use href="#${g}" clip-path="url(#${live})"/>${pulled(g, cols)}`;
  }
  // streaks: from where a feature was, thin on the wiped skin, black and wet at the hand
  const src = [["browL", 0.09, 4], ["browR", 0.09, 4], ["eyeL", 0.07, 4], ["eyeR", 0.07, 4], ["mouth", 0.1, 5]]; let film = "", wet = "";
  for (const [q, [key, w, m]] of src.entries()) for (let i = 0; i < m; i++) {
    const p = at[key], x = X(p) + ((i + 0.5) / m * 2 - 1) * w * k + J(seed + q * 9 + i, k * 0.012), y = Y(p), got = line - y; if (got < k * 0.02) continue;
    const h = hash(seed + q * 13 + i * 3), reach = Math.min(got + k * 0.05, k * (0.3 + 0.5 * h)), z = J(seed + i * 4 + q, k * 0.02);
    film += wedge([x + z * 0.4, y + got * 0.0 + (got - Math.min(got, reach)) * 0.7], [x + z, y + got * 0.6], [x + z * 0.5, y + (got - reach) * 0.7 + reach], k * (0.006 + 0.012 * h));
    if ((i + q) % 2 === 0) { const st = Math.max(y, line - k * 0.42), len = (line - st) * 0.9 + k * (0.07 + 0.16 * h) * (u < 1 ? 1 : 1) + run * k * (0.12 + 0.55 * hash(seed + q * 7 + i * 5)); wet += inkRun([x, st], Math.min(len, bot + k * (0.02 + 0.1 * h + run * 0.35 * h) - st), k * (0.0055 + 0.009 * h), { seed: seed + q * 3 + i, a: ia, bead: 1.25 }); }
  }
  s += inside(F.d, P(film, M.inkS, 0.2 * ia));
  // wiped skin: wet, dragged down
  let wl = "", wd = ""; for (let i = 0; i < 13; i++) { const x = cx + ((i + 0.5) / 13 * 2 - 1) * k * 0.27, a = top + H * (0.17 + 0.1 * hash(seed + i)), b = lerp(a, line, 0.55 + 0.42 * hash(seed + i * 2)); if (b - a < k * 0.05) continue; (i % 2 ? (wd += leaf([x, a], [x + J(i, k * 0.012), (a + b) / 2], [x + J(i + 3, k * 0.01), b], k * 0.008)) : (wl += leaf([x, a], [x + J(i, k * 0.012), (a + b) / 2], [x + J(i + 3, k * 0.01), b], k * 0.007))); }
  s += inside(F.d, P(wd, T.D, 0.28) + P(wl, E.white, 0.55)) + wet;
  return { face: front + s, line, hand: [cx, line] };
}

export function takeMouth(o) {
  const { at, k, front, feat } = o, u = clamp(o.u), pull = o.pull ?? [1, 0.15], seed = o.seed ?? 4, mx = X(at.mouth), my = Y(at.mouth), rx = k * 0.19, ry = k * 0.105, T = toneOf(o.pal ?? "skin"), g = uid("f"), hole = uid("w"), blob = smoothPath(Array.from({ length: 12 }, (_, i) => { const a = i / 12 * TAU, z = 1 + J(seed + i, 0.05); return [mx + Math.cos(a) * rx * z, my + Math.sin(a) * ry * z]; }));
  let face = front + feat;
  if (u > 0.001) {
    const e = ss(u), n = 9; let c = "", st = "", wt = "";
    if (e < 0.98) for (let i = 0; i < n; i++) { const y0 = my - ry + 2 * ry * i / n, id = uid("w"), d = e * k * (0.1 + 0.16 * hash(seed + i * 3)); c += `<clipPath id="${id}"><path d="M${r1(mx - rx)},${r1(y0)}H${r1(mx + rx * 1.7)}V${r1(y0 + 2 * ry / n + 0.6)}H${r1(mx - rx)}Z"/></clipPath><g clip-path="url(#${id})"><g clip-path="url(#${hole}b)" transform="matrix(${r1((1 + e * 0.6) * 100) / 100} 0 0 1 ${r1(mx - mx * (1 + e * 0.6) + pull[0] * d)} ${r1(pull[1] * d)})"><use href="#${g}"/></g></g>`; }
    for (let i = 0; i < 9; i++) { const y = my - k * 0.05 + i * k * 0.013, l = k * (0.1 + 0.16 * hash(seed + i * 2)) * e; st += leaf([mx - k * 0.1 + i * 3, y], [mx + l * 0.4, y + J(i, 3)], [mx - k * 0.04 + l * 1.4 * Math.sign(pull[0] || 1), y + pull[1] * l], k * 0.0045); wt += i % 3 ? "" : leaf([mx - k * 0.13, y], [mx, y + k * 0.012], [mx + k * 0.12, y - 2], k * 0.007); }
    face = `${front}<defs><g id="${g}">${feat}</g></defs><clipPath id="${hole}"><path clip-rule="evenodd" d="M-300,-300H1500V2300H-300Z ${blob}"/></clipPath><clipPath id="${hole}b"><path d="${blob}"/></clipPath><use href="#${g}" clip-path="url(#${hole})"/>${e < 0.98 ? `<g opacity="${r1((1 - e) * 100) / 100}">${c}</g>` : ""}${P(st, M.inkS, 0.3)}${P(leaf([mx - k * 0.1, my + k * 0.05], [mx, my + k * 0.085], [mx + k * 0.1, my + k * 0.045], k * 0.012), T.D, 0.3 * e)}${P(wt, E.white, 0.7 * e)}`;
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
