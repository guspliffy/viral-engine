// Lock it twice (Lobizón redo): THE BOX LOCK, the hero prop. O, 25 Dec 2026. DESIGN.md "THE BOX LOCK": a hand-forged iron box, two square bolts one above the other, the same from both sides of the door.
// ============================== USAGE ==============================
//   import { boxLock, staple } from "./legend-l2-lock.mjs";     LB.resetIds(); LB.mood(...) first, as everywhere. Pure functions, screen px.
//   boxLock({ x, y, w, h, side, bolts, post, key, jolt, keep, staple, lamp, persp, wear }) -> { back, front, at: { hole, ring, bolt1, bolt2, tip1, tip2, axis } }
//        x, y = middle of the box, w (110..480), h (about 1.3 w)     side 1 = bolts shoot to the right (outside), -1 = to the left (inside)
//        bolts [a, b] 0..1: a = the UPPER bolt, b = the LOWER one; 0 = drawn back into the box, 1 = through the staple. Ease it yourself (KLACK = 3 frames)
//        post = x of the post's edge (the door's edge lies at the box's edge; between them YOUR dark gap). Default x + side * 0.72 w
//        key null | 0..2 = the key sticks in it, turned that many whole turns; its ring comes toward us. at.ring = where the hand holds it, at.axis = [dx, dy] px from the hole to the ring
//        jolt 0..1 = how far the box is thrown up (feed it a decaying swing: jolt = max(0, 1 - f / 6) * |cos(f * 1.4)|)
//        keep = width of the staple on the post in parts of w (default 0.36; smaller when the picture ends there)     staple false = no staple (the wing is moving: draw staple({ same numbers }) with the post instead)
//        lamp 0..1 = warm light from below (lantern, the false morning) on lower edges and rivets      wear 0..1 fresh scratches round the hole
//        persp null | (dx, dy, dz) => [X, Y]: dx, dy = px from the middle in the plane of the door, dz = px out of the door toward the viewer (the box is 0.3 w deep). Then x, y, post are only used through dx.      flip true = your persp mirrors the picture (dx + goes to the left on the screen when its front looks at us)
//   order: back (staple, bolts, box) -> front (the key) -> the hand on the key
//   staple({ x, y, w, h, side, post, keep, persp }) -> svg   the iron on the post alone, its two holes empty
import * as LB from "./legend-lb-look.mjs";
import * as K from "./legend-lb-farm2.mjs";
const { M, E, hash, lerp, clamp, mix } = LB;
const { soft, poly, fill, line, edge, clip, MUL, SCR, r1 } = K;
const BY = [-0.235, 0.245], BH = 0.086, DEEP = 0.3;      // the bolts' heights and half thickness (parts of h), depth of the box (parts of w)
function frameOf(o) {
  const w = o.w ?? 300, h = o.h ?? w * 1.3, x = o.x ?? 540, y = o.y ?? 960, side = o.side ?? 1, J = clamp(o.jolt ?? 0);
  const G = o.persp ?? ((dx, dy, dz) => [x + dx - side * 0.2 * dz, y + dy - 0.13 * dz]), p0 = ((o.post ?? x + side * 0.72 * w) - x) * side / w;
  // a, b = parts of w / h, a counted toward the bolts; c = parts of w out of the door. P moves with the jolt, Q (the post) doesn't
  const Q = (a, b, c = 0) => G(a * w * side, b * h, c * w), P = (a, b, c = 0) => G((a - 0.012 * J) * w * side + b * h * 0.03 * J * side, b * h - 0.045 * h * J - a * 0.05 * h * J, (c + 0.05 * J) * w);
  return { w, h, side, J, G, P, Q, p0, keep: o.keep ?? 0.36, ink: clamp(w * 0.0215, 2.6, 8.5), flip: o.flip, big: w > 260, mini: w < 170 };
}
const tones = () => ({ f: mix(M.iron, M.ironL, 0.2), l: M.ironL, ll: mix(M.ironL, M.keyL, 0.62), d: mix(M.iron, M.ironD, 0.55), dd: mix(M.ironD, M.gap, 0.45), rust: mix(M.scarD, M.iron, 0.32), rustD: mix(M.woodL, M.ironD, 0.5) });
// a flat form of points [a, b], fourth argument the height c: hand-cut, clipped insides, ink
const sheet = (F, L, c, col, inside, w, seed, at = F.P) => { const d = poly(L.map((p) => at(p[0], p[1], p[2] ?? c))); return fill(d, col) + (inside ? clip(d, inside) : "") + (w ? edge(d, w, seed) : ""); };
const blob = (F, L, c, col, a = 1, at = F.P) => fill(soft(L.map((p) => at(p[0], p[1], p[2] ?? c))), col, a);
const ln = (F, L, c, w, col, a = 1, seed = 1, at = F.P) => line(L.map((p) => at(p[0], p[1], p[2] ?? c)), w, seed, col, a);
function rivet(F, a, b, c, z, T, at = F.P) {      // a fat hand-beaten head
  const q = (k, da = 0, db = 0, cc = c) => soft([0, 1, 2, 3, 4, 5, 6].map((i) => { const an = i / 7 * 6.2832 + a * 9, r = z * k * (1 + 0.16 * (hash(a * 31 + b * 17 + i) - 0.5)); return at(a + da + Math.cos(an) * r, b + (db + Math.sin(an) * r) * F.w / F.h, cc); }));
  return fill(q(1.3, F.side * 0.2 * z, 0.35 * z), T.dd, 0.75) + fill(q(1), T.d) + fill(q(0.78, -F.side * 0.14 * z, -0.16 * z, c + 0.01), T.f) + fill(q(0.36, -F.side * 0.3 * z, -0.34 * z, c + 0.01), T.ll) + edge(q(1), F.ink * 0.62, a * 7);
}
// ---------------------------------------------------------------- the staple on the post: a plate, in it two holes, over each hole a strap the bolt runs under
function stapleParts(F, T) {
  const { Q, p0, keep: k, ink } = F, A = (u) => p0 + u * k, th = 0.05; let back = "", front = "";
  const pl = [[A(0.02), -0.4], [A(0.4), -0.415], [A(1.02), -0.395], [A(1.1), -0.34], [A(1.08), 0.02], [A(1.11), 0.35], [A(1.0), 0.41], [A(0.5), 0.402], [A(0.02), 0.412], [A(0.03), 0.1]];
  back += fill(poly(pl.map(([a, b]) => Q(a + 0.022, b + 0.028, 0))), M.ink, 0.5) + sheet(F, pl, 0.02, T.f, blob(F, [[A(0), 0.05], [A(0.5), 0.1], [A(1.2), 0.0], [A(1.2), 0.5], [A(0), 0.5]], 0.02, T.d, 0.7, Q) + blob(F, [[A(0.05), 0.36], [A(0.35), 0.3], [A(0.6), 0.38], [A(0.4), 0.44], [A(0.05), 0.43]], 0.02, T.rust, 0.7, Q) + ln(F, [[A(0.08), -0.385], [A(0.5), -0.398], [A(0.98), -0.38]], 0.02, ink * 0.8, T.ll, 0.9, 4, Q), ink, 3, Q);
  for (const b0 of BY) { const g = BH + 0.016;
    const hole = [[A(-0.02), b0 - g], [A(0.86), b0 - g * 0.97], [A(0.9), b0 + g], [A(-0.02), b0 + g * 1.02]];
    back += sheet(F, hole, 0.022, M.gap, fill(poly([[A(0), b0 - g], [A(0.9), b0 - g], [A(0.9), b0 - g * 0.55], [A(0), b0 - g * 0.6]].map((p) => Q(p[0], p[1], 0.022))), M.ink), ink * 0.85, 5, Q) + ln(F, [[A(0), b0 + g * 1.12], [A(0.45), b0 + g * 1.16], [A(0.9), b0 + g * 1.1]], 0.022, ink * 0.7, T.l, 0.9, 6, Q);
    // the strap: stands up over the hole, feet on the plate above and below
    const s0 = A(0.27), s1 = A(0.55), H = 0.1, t = g + 0.034;
    front += fill(poly([[s1, b0 - t], [s1 + 0.035, b0 - t + 0.02], [s1 + 0.035, b0 + t + 0.02], [s0 + 0.02, b0 + t + 0.02], [s1, b0 + t]].map((p) => Q(p[0], p[1], 0.03))), M.ink, 0.6)
      + sheet(F, [[s0, b0 - t, 0.03], [s1, b0 - t, 0.03], [s1 + 0.004, b0 - g * 0.8, H], [s1, b0 + g * 0.85, H], [s1 + 0.004, b0 + t, 0.03], [s0 - 0.004, b0 + t, 0.03], [s0, b0 + g * 0.8, H], [s0 - 0.004, b0 - g * 0.85, H]], 0, T.f, fill(poly([[s0 - 0.03, b0 + g * 0.55, H], [s1 + 0.03, b0 + g * 0.45, H], [s1 + 0.03, b0 + t + 0.03, 0.03], [s0 - 0.03, b0 + t + 0.03, 0.03]].map((p) => Q(...p))), T.d) + fill(poly([[s0 - 0.03, b0 - t - 0.03, 0.03], [s1 + 0.03, b0 - t - 0.03, 0.03], [s1 + 0.03, b0 - g * 0.8, H], [s0 - 0.03, b0 - g * 0.74, H]].map((p) => Q(...p))), T.l) + ln(F, [[s0 + th * 0.35, b0 - g * 0.7], [s0 + th * 0.3, b0], [s0 + th * 0.4, b0 + g * 0.5]], H, ink * 0.75, T.ll, 0.85, 8, Q), ink * 0.95, 9, Q);
  }
  for (const [u, b] of F.mini ? [[0.55, 0.005]] : [[0.32, 0.004], [0.82, 0.008]]) front += rivet(F, A(u), b, 0.03, 0.036, T, Q);
  return { back, front };
}
export function staple(o = {}) { const F = frameOf(o), s = stapleParts(F, tones()); return s.back + s.front; }
// one bolt: a = 0 only its nose looks out of the box, 1 = through the strap
function bolt(F, T, i, a, lamp) {
  const { P, Q, p0, keep, ink } = F, b0 = BY[i], x0 = 0.42, x1 = lerp(0.525, p0 + 0.84 * keep, a), g = BH, c1 = 0.088, c0 = 0.034, L = x1 - x0, q = (u, b, c) => { const m = P(x0 + u * L, b, c), s = Q(x0 + u * L, b, c), k = clamp((x0 + u * L - 0.5) * 3); return [lerp(m[0], s[0], k), lerp(m[1], s[1], k)]; }, pg = (L2) => poly(L2.map((p) => q(...p)));
  const face = [[0, b0 - g, c1], [0.5, b0 - g * 0.97, c1], [0.965, b0 - g, c1], [1, b0 - g * 0.72, c1], [1, b0 + g * 0.7, c1], [0.97, b0 + g, c1], [0.45, b0 + g * 1.02, c1], [0, b0 + g, c1]], nose = [[0.965, b0 - g, c1], [1, b0 - g * 0.72, c1], [1, b0 + g * 0.7, c1], [0.97, b0 + g, c1], [0.985, b0 + g, c0], [1.02, b0, c0], [0.985, b0 - g, c0]];
  const under = [[0, b0 + g, c1], [0.97, b0 + g, c1], [0.97, b0 + g * 1.12, c0], [0, b0 + g * 1.12, c0]], df = pg(face);
  let s = fill(pg([[0, b0 + g, c0], [1, b0 + g, c0], [1.0, b0 + g * 1.5, 0], [0, b0 + g * 1.5, 0]]), M.ink, 0.6) + fill(pg(under), T.dd) + edge(pg(under), ink * 0.6, 3) + fill(df, mix(T.l, T.ll, 0.3));
  s += clip(df, fill(pg([[-0.1, b0 + g * 0.28, c1], [0.4, b0 + g * 0.38, c1], [1.1, b0 + g * 0.2, c1], [1.1, b0 + g * 1.2, c1], [-0.1, b0 + g * 1.2, c1]]), T.d) + fill(pg([[-0.1, b0 - g * 1.1, c1], [1.1, b0 - g * 1.1, c1], [1.1, b0 - g * 0.5, c1], [0.62, b0 - g * 0.42, c1], [0.3, b0 - g * 0.56, c1], [-0.1, b0 - g * 0.46, c1]]), T.ll) + fill(pg([[-0.1, b0 - g * 1.1, c1], [1.1, b0 - g * 1.1, c1], [1.1, b0 - g * 0.86, c1], [0.4, b0 - g * 0.78, c1], [-0.1, b0 - g * 0.88, c1]]), M.keyL)
    + (L > 0.25 && !F.mini ? line([q(0.3, b0 - g * 0.12, c1), q(0.6, b0 - g * 0.06, c1), q(0.86, b0 - g * 0.14, c1)], ink * 0.5, 5, T.d, 0.8) + line([q(0.5, b0 + g * 0.12, c1), q(0.7, b0 + g * 0.14, c1), q(0.93, b0 + g * 0.08, c1)], ink * 0.45, 7, T.ll, 0.7) : "")
    + (lamp ? fill(pg([[0, b0 + g * 0.76, c1], [1, b0 + g * 0.7, c1], [1, b0 + g * 1.1, c1], [0, b0 + g * 1.1, c1]]), M.lampG, 0.75 * lamp) : "")) + fill(pg(nose), T.d) + edge(df, ink * 0.95, 11 + i);
  return { svg: s, tip: q(1, b0, c1), mid: q(0.6, b0, c1) };
}
// ---------------------------------------------------------------- the box
const area = (L) => L.reduce((a, p, i) => { const q = L[(i + 1) % L.length]; return a + p[0] * q[1] - q[0] * p[1]; }, 0);
const facing = (F) => area([[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]].map(([a, b]) => F.G(a * F.w, b * F.h, DEEP * F.w))) * (F.flip ? -1 : 1) > 0;
const edgeSeen = (F) => area([[-0.5, 0], [0.5, 0], [0.5, DEEP], [-0.5, DEEP]].map(([b, c]) => F.G(0.5 * F.side * F.w, b * F.h, c * F.w))) * (F.flip ? -1 : 1) * F.side > 0;
function box(F, T, o, lamp) {
  const { P, side, ink, big, mini } = F, D = DEEP, wear = clamp(o.wear ?? 0.4), away = o.persp && !facing(F); let s = "";
  // its shadow on the planks, the two straps that hold it on the door
  if (!away) s += fill(poly([[-0.46, -0.44], [0.5, -0.46], [0.53, 0.5], [0.5, 0.6], [-0.4, 0.6], [-0.5, 0.5]].map((p) => F.Q(p[0] + 0.03, p[1] + 0.02, 0))), M.ink, 0.55);
  if (!away) for (const [i, b] of [[0, -0.32], [1, 0.33]]) { const st = [[-0.4, b - 0.062], [-0.62, b - 0.056], [-0.7, b - 0.075], [-0.765, b - 0.02], [-0.76, b + 0.03], [-0.69, b + 0.072], [-0.62, b + 0.052], [-0.4, b + 0.06]]; s += fill(poly(st.map((p) => P(p[0] + 0.02, p[1] + 0.03, 0))), M.ink, 0.55) + sheet(F, st, 0.03, T.f, blob(F, [[-0.8, b + 0.012], [-0.6, b + 0.02], [-0.4, b + 0.008], [-0.4, b + 0.09], [-0.8, b + 0.09]], 0.03, T.d) + ln(F, [[-0.73, b - 0.03], [-0.64, b - 0.042], [-0.5, b - 0.045]], 0.03, ink * 0.8, T.ll) + blob(F, [[-0.56, b - 0.02], [-0.48, b - 0.04], [-0.47, b + 0.05], [-0.54, b + 0.04]], 0.03, T.rust, 0.65), ink * 0.9, 21 + i) + rivet(F, -0.675, b, 0.035, 0.042, T); }
  // sides: under, and the one the bolts come out of, with its two mouths
  const f = [[-0.485, -0.47], [-0.45, -0.5], [0.02, -0.494], [0.46, -0.502], [0.492, -0.465], [0.486, 0.0], [0.494, 0.468], [0.455, 0.502], [-0.05, 0.494], [-0.455, 0.5], [-0.492, 0.462], [-0.484, 0.02]];
  const sd = [[0.46, -0.502, D], [0.492, -0.465, D], [0.486, 0, D], [0.494, 0.468, D], [0.455, 0.502, D], [0.47, 0.5, 0], [0.505, 0.47, 0], [0.505, -0.46, 0], [0.47, -0.5, 0]], un = [[-0.455, 0.5, D], [0.455, 0.502, D], [0.494, 0.468, D], [0.505, 0.47, 0], [0.47, 0.5, 0], [-0.46, 0.5, 0], [-0.5, 0.46, 0], [-0.492, 0.462, D]], tp = [[-0.45, -0.5, D], [0.46, -0.502, D], [0.47, -0.5, 0], [-0.46, -0.5, 0]], lf = [[-0.485, -0.47, D], [-0.492, 0.462, D], [-0.5, 0.46, 0], [-0.5, -0.46, 0]];
  if (away && !edgeSeen(F)) return { svg: "", hole: P(0, 0, D) };
  s += (away ? "" : sheet(F, tp, 0, T.l, "", ink * 0.8, 31) + sheet(F, lf, 0, T.d, "", ink * 0.8, 32) + sheet(F, un, 0, T.dd, lamp ? sheet(F, un, 0, M.lampG, "", 0, 1).replace("/>", ` opacity="${r1(lamp * 0.7)}"/>`) : "", ink, 33)) + sheet(F, sd, 0, T.d, BY.map((b) => fill(poly([[0.5, b - BH * 1.2, 0.2], [0.5, b + BH * 1.2, 0.2], [0.51, b + BH * 1.25, 0], [0.51, b - BH * 1.25, 0]].map((p) => P(...p))), M.gap)).join(""), ink, 34);
  // seen from its bolt side (edge-on): iron seams, rivets, the two noses of the drawn bolts
  if (o.persp && edgeSeen(F)) { const e = (b, c) => P(0.506, b, c), z = 0.05 * F.w; s += line([e(-0.4, 0.25), e(0, 0.255), e(0.4, 0.25)], ink, 3, T.l, 0.8) + line([e(-0.42, 0.03), e(0, 0.035), e(0.42, 0.03)], ink, 5, T.ll, 0.6) + fill(poly([e(0.02, D), e(0.5, D), e(0.5, 0), e(0.16, 0)]), T.dd, 0.5);
    for (const b of BY) { const n = [e(b - BH, 0.185), e(b + BH, 0.185), e(b + BH, 0.03), e(b - BH, 0.03)], d = poly(n); s += fill(d, mix(T.l, T.ll, 0.3)) + clip(d, fill(poly([e(b + BH * 0.2, 0.2), e(b + BH * 1.1, 0.2), e(b + BH * 1.1, 0), e(b + BH * 0.35, 0)]), T.d) + fill(poly([e(b - BH * 1.1, 0.2), e(b - BH * 1.1, 0), e(b - BH * 0.7, 0), e(b - BH * 0.62, 0.2)]), M.keyL)) + edge(d, ink, 7); }
    for (const [b, c] of [[-0.44, 0.15], [0.005, 0.15], [0.455, 0.15]]) { const q = e(b, c), r = Math.min(z, Math.hypot(e(b, 0.3)[0] - e(b, 0)[0], e(b, 0.3)[1] - e(b, 0)[1]) * 0.2); s += r < 2 ? "" : `<circle cx="${r1(q[0])}" cy="${r1(q[1])}" r="${r1(r)}" fill="${T.dd}"/><circle cx="${r1(q[0] - r * 0.15)}" cy="${r1(q[1] - r * 0.2)}" r="${r1(r * 0.7)}" fill="${T.f}"/><circle cx="${r1(q[0] - r * 0.3)}" cy="${r1(q[1] - r * 0.35)}" r="${r1(r * 0.28)}" fill="${T.ll}"/>`; } }
  if (away) return { svg: s, hole: P(0, 0, D) };      // its front looks away from us
  // the front: hammered iron, lit from the upper left
  const facets = [[-0.3, -0.05, 0.13, 0.08, 0], [0.33, -0.03, 0.1, 0.09, 1], [-0.34, 0.09, 0.09, 0.05, 1], [0.3, 0.09, 0.12, 0.045, 0], [-0.1, -0.42, 0.18, 0.05, 0], [0.12, 0.43, 0.2, 0.05, 1]];
  let q = blob(F, [[0.12, -0.6], [0.6, -0.6], [0.6, 0.6], [-0.6, 0.6], [-0.42, 0.42], [0.1, 0.36], [0.28, 0.1], [0.24, -0.2]], D, T.d, 0.72) + facets.map(([a, b, u, v, k], i) => blob(F, [[a - u, b], [a - u * 0.4, b - v * 0.9], [a + u * 0.6, b - v * 0.7], [a + u, b + v * 0.2], [a + u * 0.3, b + v], [a - u * 0.6, b + v * 0.7]], D, k ? T.dd : T.l, k ? 0.32 : 0.3)).join("");
  q += blob(F, [[-0.5, 0.3], [-0.42, 0.38], [-0.36, 0.44], [-0.2, 0.45], [-0.1, 0.51], [-0.5, 0.52]], D, T.rust, 0.72) + blob(F, [[0.5, -0.36], [0.44, -0.3], [0.45, -0.1], [0.42, 0.02], [0.5, 0.06]], D, T.rustD, 0.75) + ln(F, [[-0.455, -0.4], [-0.462, 0], [-0.458, 0.36]], D, ink * 1.1, T.ll, 0.85, 3) + ln(F, [[-0.4, -0.474], [0, -0.47], [0.4, -0.476]], D, ink * 1.2, T.ll, 0.95, 4);
  if (lamp) q += blob(F, [[-0.5, 0.52], [-0.45, 0.45], [0, 0.468], [0.44, 0.452], [0.5, 0.52]], D, M.lampGL, 0.8 * lamp) + blob(F, [[-0.55, 0.55], [-0.5, 0.12], [-0.1, 0.36], [0.5, 0.26], [0.55, 0.55]], D, M.lampG, 0.34 * lamp);
  s += sheet(F, f, D, T.f, q, 0, 1);
  // over each bolt a raised rail: whoever sees the box sees TWO ways
  const c = D + 0.035;
  for (const [i, b] of BY.entries()) { const v = BH * 1.1, r = [[-0.33, b - v], [0.1, b - v * 1.03], [0.49, b - v], [0.488, b + v], [0, b + v * 1.03], [-0.33, b + v], [-0.37, b + v * 0.5], [-0.37, b - v * 0.5]]; s += clip(poly(f.map((p) => P(p[0], p[1], D))), fill(poly([[-0.34, b + v * 0.9], [0.5, b + v * 0.9], [0.5, b + v * 1.55], [-0.3, b + v * 1.5]].map((p) => P(p[0], p[1], D))), T.dd, 0.85)) + sheet(F, r, c, mix(T.f, T.l, 0.22), blob(F, [[-0.45, b + v * 0.3], [0, b + v * 0.42], [0.55, b + v * 0.22], [0.55, b + v * 1.3], [-0.45, b + v * 1.3]], c, T.d) + ln(F, [[-0.32, b - v * 0.74], [0.05, b - v * 0.8], [0.45, b - v * 0.76]], c, ink * 1.15, T.ll, 0.95, 5 + i) + blob(F, [[0.36, b + v * 1.1], [0.38, b + v * 0.2], [0.44, b - v * 0.2], [0.52, b - v * 0.6], [0.52, b + v * 1.1]], c, T.rust, 0.55) + (mini ? "" : ln(F, [[-0.2 + 0.2 * i, b - v * 0.15], [0.02 + 0.2 * i, b - v * 0.08]], c, ink * 0.5, T.dd, 0.8, 9)), ink * 0.8, 41 + i); }
  // corner straps with the four fat rivets
  for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const A = (u) => a * u, B = (v) => b * v, L = [[A(0.497), B(0.505)], [A(0.2), B(0.507)], [A(0.185), B(0.45)], [A(0.215), B(0.385)], [A(0.395), B(0.378)], [A(0.4), B(0.3)], [A(0.45), B(0.285)], [A(0.499), B(0.3)]]; s += sheet(F, L, D + 0.02, b < 0 ? mix(T.f, T.l, 0.4) : T.f, (b > 0 || a > 0 ? blob(F, [[A(0.18), 0.44 * b + 0.03], [A(0.3), 0.44 * b + 0.01], [A(0.52), 0.42 * b + 0.02], [A(0.52), 0.6 * b + 0.1], [A(0.18), 0.6 * b + 0.1]], D + 0.02, T.d, 0.85) : "") + ln(F, [[A(0.23), 0.44 * b - 0.044], [A(0.33), 0.44 * b - 0.05], [A(0.46), 0.44 * b - 0.046]], D + 0.02, ink * 0.75, T.ll, 0.9, 6) + (b > 0 && lamp ? blob(F, [[A(0.18), 0.475], [A(0.5), 0.47], [A(0.5), 0.52], [A(0.18), 0.52]], D + 0.02, M.lampGL, 0.7 * lamp) : ""), ink * 0.72, 51 + a + 2 * b) + rivet(F, A(0.395), B(0.442), D + 0.04, 0.056, T); }
  s += edge(poly(f.map((p) => P(p[0], p[1], D))), ink * 1.15, 61);
  // the plate round the keyhole, worn bright by a hundred years of keys
  const hx = side > 0 ? 0 : -0.055, hy = 0.008, pc = D + 0.045, pt = [[0, -0.128], [0.075, -0.118], [0.15, -0.075], [0.135, 0.0], [0.15, 0.06], [0.085, 0.11], [0.0, 0.142], [-0.085, 0.11], [-0.15, 0.062], [-0.137, 0.0], [-0.152, -0.074], [-0.078, -0.118]].map(([a, b]) => [a + hx, b + hy]);
  s += fill(poly(pt.map((p) => P(p[0] + 0.02, p[1] + 0.022, D))), T.dd, 0.8) + sheet(F, pt, pc, T.l, blob(F, [[0.03, 0.15], [0.09, 0.03], [0.1, -0.1], [0.2, -0.12], [0.2, 0.16]].map(([a, b]) => [a + hx, b + hy]), pc, T.f) + blob(F, [[-0.1, -0.03], [-0.05, -0.09], [0.04, -0.092], [0.092, -0.035], [0.08, 0.045], [0.03, 0.094], [-0.05, 0.088], [-0.098, 0.03]].map(([a, b]) => [a + hx, b + hy]), pc, T.ll) + blob(F, [[-0.078, -0.03], [-0.035, -0.075], [0.03, -0.072], [0.05, -0.05], [-0.03, -0.02], [-0.055, 0.045]].map(([a, b]) => [a + hx, b + hy]), pc, M.keyL)
    + (mini ? "" : [[-0.13, -0.05, -0.05, -0.012], [0.12, 0.05, 0.05, 0.02], [0.1, -0.07, 0.045, -0.035]].concat(wear > 0.5 ? [[-0.14, 0.03, -0.04, 0.0], [0.13, -0.01, 0.04, -0.018]] : []).map(([a, b, a2, b2], i) => ln(F, [[a + hx, b + hy], [(a + a2) / 2 + hx, (b + b2) / 2 + hy + 0.006], [a2 + hx, b2 + hy]], pc, ink * 0.5, i % 2 ? M.keyL : T.d, 0.8, i)).join("")), ink * 0.85, 71);
  if (big) for (const g of [-1, 1]) s += rivet(F, hx, hy + g * 0.112 + 0.004, pc + 0.005, 0.017, T);
  const kh = soft([[0, -0.052], [0.026, -0.044], [0.036, -0.02], [0.022, 0.002], [0.03, 0.05], [0.0, 0.056], [-0.03, 0.05], [-0.022, 0.002], [-0.036, -0.02], [-0.026, -0.044]].map(([a, b]) => P(a + hx, b + hy, pc)), true, 0.8);
  s += fill(kh, M.gap) + edge(kh, ink * 0.6, 81) + ln(F, [[hx - 0.034, hy + 0.052], [hx, hy + 0.062], [hx + 0.034, hy + 0.052]], pc, ink * 0.6, M.keyL, 0.9);
  return { svg: s, hole: P(hx, hy - 0.016, pc) };
}
// the key in the hole: its shank comes toward us (and a little down), the ring turns with it in true space
function keyIn(F, hole, turn) {
  const { w, side } = F, R = 0.18 * w, th = turn * 6.2832, ax = [-side * 0.09 * w, 0.27 * w], l = Math.hypot(...ax), u = [ax[0] / l, ax[1] / l], cw = 0.06 * w, ik = F.ink * 0.9, C = [hole[0] + ax[0] + u[0] * R * 0.62, hole[1] + ax[1] + u[1] * R * 0.62];
  const v = [Math.cos(th), Math.sin(th) * 0.92], P = (f, r = R) => [C[0] + u[0] * Math.cos(f) * r * 0.74 + v[0] * Math.sin(f) * r, C[1] + u[1] * Math.cos(f) * r * 0.74 + v[1] * Math.sin(f) * r];
  const ringD = soft(Array.from({ length: 14 }, (_, i) => P(i / 14 * 6.2832))), nx = [-u[1], u[0]], seg = (a0, a1, h0, h1, col) => fill(poly([[a0, -h0], [a1, -h1], [a1, h1], [a0, h0]].map(([a, b]) => [hole[0] + u[0] * a + nx[0] * b, hole[1] + u[1] * a + nx[1] * b])), col);
  const st = (d, col, ww, x = 0, y = 0, a = 1) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${r1(ww)}" stroke-linejoin="round" stroke-linecap="round"${x || y ? ` transform="translate(${r1(x)} ${r1(y)})"` : ""}${a < 1 ? ` opacity="${a}"` : ""}/>`;
  const h0 = 0.03 * w, h1 = 0.04 * w, shank = seg(-2, l * 1.03, h0 + ik * 0.8, h1 + ik * 0.8, M.ink) + seg(0, l, h0, h1, M.key) + fill(poly([[0, h0 * 0.1], [l, h1 * 0.1], [l, h1], [0, h0]].map(([a, b]) => [hole[0] + u[0] * a - nx[0] * b * side, hole[1] + u[1] * a - nx[1] * b * side])), M.keyD);
  const col = [0.62, 0.84].map((a, i) => { const e = 0.062 * w * (1 + 0.08 * i), b = 0.032 * w, q = (g, m, z = 1) => soft([[-1, -0.5], [-0.6, 0.6], [0, 0.95], [0.6, 0.6], [1, -0.5], [0.6, -0.95], [0, -1.05], [-0.6, -0.95]].map(([p, r]) => [hole[0] + u[0] * (a * l + r * b * z) + nx[0] * p * e * z + g, hole[1] + u[1] * (a * l + r * b * z) + nx[1] * p * e * z + m])); return fill(q(0, 0), M.keyD) + fill(q(-e * 0.16, -b * 0.3, 0.74), M.key) + fill(q(-e * 0.4, -b * 0.45, 0.3), M.keyL) + edge(q(0, 0), ik * 0.75, i); }).join("");
  const ring = st(ringD, M.ink, cw + ik * 1.7) + st(ringD, M.keyD, cw) + st(ringD, M.key, cw * 0.66, -cw * 0.14, -cw * 0.15) + st(ringD, M.keyL, cw * 0.2, -cw * 0.25, -cw * 0.27);
  return { svg: shank + col + ring, ring: C, axis: [C[0] - hole[0], C[1] - hole[1]] };
}
export function boxLock(o = {}) {
  const F = frameOf(o), T = tones(), [a, b] = o.bolts ?? [1, 1], lamp = clamp(o.lamp ?? 0), S = o.staple === false ? { back: "", front: "" } : stapleParts(F, T), B1 = bolt(F, T, 0, clamp(a, -0.1, 1.05), lamp), B2 = bolt(F, T, 1, clamp(b, -0.1, 1.05), lamp), X = box(F, T, o, lamp), k = o.key == null ? null : keyIn(F, X.hole, o.key), k0 = k ?? keyIn(F, X.hole, 0);
  const hid = o.persp && !facing(F); return { back: S.back + (hid ? "" : B1.svg + B2.svg) + S.front + X.svg, front: k ? k.svg : "", at: { hole: X.hole, ring: k0.ring, axis: k0.axis, bolt1: B1.mid, bolt2: B2.mid, tip1: B1.tip, tip2: B2.tip } };
}
