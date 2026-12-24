// Count the brothers (Lobizón): THE ROOM of the seven beds + the breakfast table. E (Opus 5.6), 24 Dec 2026. Numbers = legend-lb-plan.mjs, colours = legend-lb-look.mjs, targets = design/ref/cast-sheet.jpg, wolf-sheet.jpg (beds).
// ============================== USAGE ==============================
//   import * as RM from "./legend-lb-room.mjs";   per frame: LB.resetIds(); LB.mood(...) FIRST; const R = RM.room("GLIDE", t, { x: BP.glide(u).x, ... });
//   DRAW ORDER   R.back -> people -> R.mid -> people in front -> R.front -> R.light -> LB.grade / vignette / grain. ONE <g transform="${BP.cam(...)}"> round all of it; painted 60 px past the frame.
//   MOOD         GLIDE EMPTY "moon" | HOLD LOOKS "room" | FORE FOOT TABLE "day" ("morn" also works)
//   GLIDE   x: px pan (BP.glide(u).x: 0 = bed 1 in the middle, 3840 = bed 7; from -900 = the dark wall before bed 1, for the start of 28b).
//           sleep: { n: { under: (b) => svg, over: (b) => svg, pose } }   n 1..7. under = head + neck + shoulder (between pillow and blanket), over = an arm or a foot ON the blanket. b = { x: bed centre on screen, y: head y (BP 850), k: 205, t, on: (u, v) => [x, y] a point on the blanket (u 0 left .. 1 right, v 0 pillow .. 1 foot, the hill counted in) }
//                  pose = the hill under the blanket: "back" "curl" "knee" "face" "foot" "side" "none"; default per bed 1..7 in this order. The hill breathes by itself.
//           lit: { n: 0..1 } this bed's light goes up (28b)      hats: { n: svgFn(x, y, k) } default = hat(n) of legend-lb-props.mjs      Everybody is inside R.back; mid is "".
//   EMPTY   cloud 0..1 takes the moon off the pillow (0)
//   FORE    back -> Mama (behind the bed, on its far edge) -> Mateo (head on the pillow) -> mid (sheet hem + blanket over him, foot rail) -> his arm, her hands -> front (night table, cup, medicine)
//   FOOT    behind: svg (Mama's skirt, between wall and bed)   back (wall, sheet, far rail) -> foot, blanket (B2's) -> front (the near post)     earth 0..1 (1) red earth on the sheet
//   HOLD    lamp (1)   back -> his arm -> mid (the blanket's edge at the left, over his arm) -> hands
//   LOOKS   lamp (1) moon (1)   behind: svg (the blanket with the spine knobs, left, out of the light; also possible: draw it between back and her)
//   TABLE   stop 0..1 (0) all arms stop   back -> Nico -> mid (the table, he sits behind it) -> bowls (C) -> front (elbows, hands of the brothers). Also alone: RM.elbows(t, { stop })
//   at(name) -> [x, y]   GLIDE: head1..head7 wrist6 | EMPTY: pillow hat | FORE: pillow wrist cup | FOOT: foot | HOLD: hands wrist | LOOKS: window behind | TABLE: bowlN bowl1..bowl6 door
// NOTES: no writing anywhere. Deterministic (hash seeds, t).
import * as LB from "./legend-lb-look.mjs";
import * as BP from "./legend-lb-plan.mjs";
import { dOf, cut, soft, fill, line, form, clipTo, sliver, crack, plaster, nail, palm, SCREEN, MULT } from "./legend-lb-house.mjs";
import * as PROPS from "./legend-lb-props.mjs";
const { M, E, dabs, hash, mix, lerp, clamp, uid } = LB;
const V = BP.VIEWS, jt = (s, a = 1) => (hash(s) * 2 - 1) * a, r1 = (v) => Math.round(v * 10) / 10;
const ell = (x, y, rx, ry, s = 1, N = 12, a = 0.05) => soft(Array.from({ length: N }, (_, i) => { const an = i / N * 6.283, q = 1 + jt(s + i, a); return [x + Math.cos(an) * rx * q, y + Math.sin(an) * ry * q]; }));
// ---------------------------------------------------------------- the hills under the blankets: chains of [u, v, radius, height]
const HILL = {
  back: [[[0.5, 0.2, 0.32, 0.8], [0.5, 0.42, 0.31, 1], [0.49, 0.62, 0.25, 0.7], [0.48, 0.86, 0.17, 0.55]], [[0.4, 0.94, 0.1, 0.95], [0.57, 0.945, 0.1, 0.9]]],
  curl: [[[0.6, 0.24, 0.28, 0.9], [0.68, 0.44, 0.27, 1.1], [0.5, 0.58, 0.24, 1.05], [0.3, 0.5, 0.2, 0.95]], [[0.32, 0.5, 0.17, 0.9], [0.55, 0.7, 0.15, 0.7]]],
  knee: [[[0.5, 0.22, 0.31, 0.85], [0.52, 0.45, 0.3, 1], [0.5, 0.6, 0.25, 0.9]], [[0.42, 0.6, 0.16, 0.8], [0.24, 0.72, 0.17, 1.45], [0.4, 0.9, 0.12, 0.5]], [[0.58, 0.6, 0.18, 0.7], [0.62, 0.92, 0.13, 0.7]]],
  face: [[[0.5, 0.22, 0.34, 0.65], [0.5, 0.44, 0.31, 0.75], [0.5, 0.58, 0.28, 0.85]], [[0.42, 0.6, 0.18, 0.7], [0.27, 0.94, 0.12, 0.5]], [[0.58, 0.6, 0.18, 0.7], [0.75, 0.93, 0.12, 0.5]]],
  foot: [[[0.44, 0.22, 0.3, 0.85], [0.42, 0.44, 0.3, 1], [0.5, 0.62, 0.24, 0.8], [0.4, 0.92, 0.14, 0.6]], [[0.56, 0.62, 0.18, 0.7], [0.82, 0.86, 0.13, 0.65], [0.9, 0.96, 0.1, 0.55]]],
  side: [[[0.46, 0.22, 0.24, 0.8], [0.5, 0.42, 0.21, 0.95], [0.56, 0.6, 0.19, 0.85], [0.44, 0.78, 0.14, 0.6], [0.5, 0.93, 0.1, 0.5]]],
  none: [],
};
export const POSES = ["back", "curl", "knee", "face", "foot", "side", "none"];
const AS = 1.65;      // a bed is that much longer than wide
function hillAt(H, u, v) { let h = 0; for (const c of H) for (let i = 0; i < c.length - 1; i++) { const a = c[i], b = c[i + 1], dx = b[0] - a[0], dy = (b[1] - a[1]) * AS, q = clamp(((u - a[0]) * dx + (v - a[1]) * AS * dy) / (dx * dx + dy * dy)), r = lerp(a[2], b[2], q), d = Math.hypot(u - a[0] - dx * q, (v - a[1]) * AS - dy * q) / r; if (d < 1) h = Math.max(h, lerp(a[3], b[3], q) * Math.pow(Math.cos(d * 1.5708), 0.9)); } return h; }
// the seven weaves: [v0, v1, colour, kind] kind 0 band, 1 zigzag, 2 diamonds, 3 dashes
const WEAVE = (n) => { const s = M.stripe, d = M["b" + n + "d"]; return [
  [[0.05, 0.09, s, 0], [0.12, 0.19, d, 0], [0.22, 0.26, s, 1], [0.36, 0.4, s, 0], [0.44, 0.5, d, 0], [0.55, 0.6, s, 2], [0.68, 0.71, s, 0], [0.76, 0.84, d, 0], [0.88, 0.92, s, 1]],
  [[0.04, 0.055, s, 0], [0.08, 0.095, s, 0], [0.18, 0.26, s, 2], [0.36, 0.44, d, 0], [0.5, 0.515, s, 0], [0.54, 0.555, s, 0], [0.64, 0.72, s, 2], [0.82, 0.9, d, 0]],
  [[0.06, 0.13, M.b1, 0], [0.16, 0.18, s, 0], [0.26, 0.33, M.b2, 0], [0.4, 0.44, s, 1], [0.52, 0.59, M.b1, 0], [0.62, 0.64, s, 0], [0.72, 0.79, M.b2, 0], [0.87, 0.91, s, 1]],
  [[0.05, 0.12, s, 1], [0.2, 0.28, d, 0], [0.31, 0.33, s, 0], [0.42, 0.49, s, 1], [0.58, 0.66, d, 0], [0.69, 0.71, s, 0], [0.8, 0.87, s, 1]],
  [[0.04, 0.12, M.b3, 0], [0.15, 0.165, s, 0], [0.25, 0.31, s, 3], [0.38, 0.46, d, 0], [0.52, 0.6, M.b3, 0], [0.63, 0.645, s, 0], [0.72, 0.78, s, 3], [0.86, 0.94, d, 0]],
  [[0.05, 0.075, s, 0], [0.1, 0.17, M.b3, 0], [0.2, 0.225, s, 0], [0.34, 0.42, s, 2], [0.53, 0.555, s, 0], [0.58, 0.65, M.b3, 0], [0.68, 0.705, s, 0], [0.83, 0.9, s, 2]],
  [[0.06, 0.1, M.b4, 0], [0.13, 0.145, s, 0], [0.24, 0.3, M.b4, 3], [0.4, 0.44, M.b4, 0], [0.47, 0.485, s, 0], [0.6, 0.66, M.b4, 3], [0.76, 0.8, M.b4, 0], [0.83, 0.845, s, 0]],
][n - 1]; };
// iron rod with its moon or lamp edge
const rod = (pts, w, c = 1) => line(soft(pts, false), E.ink, w + 5 * c) + line(soft(pts, false), M.bedI, w) + line(soft(pts.map(([x, y]) => [x - w * 0.24, y - w * 0.12]), false), M.bedIL, w * 0.28);
const knob = (x, y, r) => form(ell(x, y, r, r * 0.96, x, 9, 0.05), M.bedI, { w: r * 0.2, inn: fill(ell(x - r * 0.35, y - r * 0.35, r * 0.4, r * 0.32, 3, 8), M.bedIL) });

// ---------------------------------------------------------------- one bed from above at a slant. B { n, cx, yH, yF, w, k, t, sleep, lit, dent }
function bedTop(B) {
  const { n, cx, yH, yF, w, k, t } = B, H = HILL[B.sleep?.pose ?? POSES[n - 1]], C = M["b" + n], Cd = M["b" + n + "d"], sd = n * 17, br = 1 + 0.05 * Math.sin(t * 6.283 / (3.4 + 0.25 * n) + n * 1.9), L = yF - yH, lw = 4.6 * Math.sqrt(k), fy = yF + 150 * k, hy = yH + 128 * k, x0 = cx - w / 2, x1 = cx + w / 2, wob1 = (s, a) => jt(sd + s, a);
  // the surface: u 0..1 across, v 0 pillow end .. 1 foot; outside 0..1 the cloth hangs down
  const S = (u, v, h = 1) => { const uu = clamp(u), vv = Math.min(1, v), sp = 1 + 0.075 * vv, over = u < 0 ? u : u > 1 ? u - 1 : 0, x = cx + (uu - 0.5) * w * sp + over * w * 0.5, dn = Math.abs(over) * w * 1.5 + (v > 1 ? (v - 1) * L : 0); return [x, yH + vv * L + dn - (h ? hillAt(H, uu, vv) * 66 * k * br * h : 0)]; };
  let s = "";
  // shadow on the floor, the iron head end against the wall and its shadow on the plaster
  s += fill(cut([[x0 - 22 * k, hy - 8 * k], [x1 + 60 * k, hy - 8 * k], [x1 + 96 * k, fy + 26 * k], [x0 - 34 * k, fy + 32 * k]], sd, 6, 90), M.floorD, 0.85);
  const top = yH - 196 * k, arch = (d) => [[x0 + d, top + 34 * k], [x0 + w * 0.2 + d, top + 6 * k], [cx + d, top - 8 * k], [x1 - w * 0.2 + d, top + 6 * k], [x1 + d, top + 34 * k]];
  s += line(soft(arch(26 * k).map(([x, y]) => [x, y + 16 * k]), false) + [0, 0.17, 0.34, 0.5, 0.66, 0.83, 1].map((u) => `M${r1(lerp(x0, x1, u) + 26 * k)},${r1(top + 34 * k)}V${r1(yH)}`).join(""), M.rwallD, 11 * k, 0.8);
  for (let i = 1; i < 6; i++) { const x = lerp(x0, x1, i / 6); s += rod([[x, top + 14 * k - 14 * k * Math.sin(Math.PI * i / 6)], [x + 1, yH - 60 * k], [x, yH + 20 * k]], 8 * k, 0.8 * k) + fill(ell(x, yH - 84 * k, 9 * k, 6 * k, i, 8), E.ink); }
  s += rod([[x0, yH - 40 * k], [cx, yH - 42 * k], [x1, yH - 40 * k]], 9 * k, k) + rod(arch(0), 14 * k, k);
  for (const x of [x0, x1]) s += rod([[x, top + 30 * k], [x + 0.5, yH], [x, hy]], 18 * k, k) + knob(x, top + 14 * k, 17 * k);
  // the frame and the mattress, dark under it, what lies there
  s += fill(cut([[x0 - 4 * k, hy], [x0 - 14 * k, yF], [x0 - 16 * k, fy - 12 * k], [x1 + 18 * k, fy - 12 * k], [x1 + 14 * k, yF], [x1 + 4 * k, hy]], sd + 2, 2), E.vig, 0.92) + (B.under ?? "");
  s += form(cut([S(-0.02, -0.03, 0), S(1.02, -0.03, 0), S(1.025, 1, 0), S(1.03, 1.09, 0), S(-0.03, 1.09, 0), S(-0.025, 1, 0)], sd + 3, 2.5 * k), M.sheet, { w: lw, seed: sd, inn: fill(cut([S(-0.05, 0.99, 0), S(1.05, 0.99, 0), S(1.05, 1.2, 0), S(-0.05, 1.2, 0)], sd + 4, 3), M.sheetD) + fill(cut([S(0.86, -0.1, 0), S(1.1, -0.1, 0), S(1.1, 1, 0), S(0.93, 1, 0)], sd + 5, 6 * k), M.sheetD, 0.8) + [0.2, 0.55, 0.8].map((u, i) => sliver([S(u, 0.2, 0), S(u + wob1(i, 0.05), 0.27, 0), S(u + wob1(i + 3, 0.1), 0.36, 0)], 5 * k, M.sheetD, 0.8, i)).join("") });
  // the pillow: a full soft bag, creases that run to its corners, the dent of a head
  const P = (u, v) => S(u, v, 0), de = B.dent ?? 0;
  s += form(soft([P(0.07, -0.015), P(0.2, -0.05), P(0.5, -0.042), P(0.8, -0.052), P(0.94, -0.012), P(0.915, 0.07), P(0.945, 0.17), P(0.89, 0.225), P(0.7, 0.232), P(0.48, 0.24), P(0.27, 0.23), P(0.1, 0.222), P(0.06, 0.165), P(0.09, 0.07)]), M.pillow, { w: lw, seed: sd + 7, inn:
    fill(soft([P(0.04, 0.13), P(0.2, 0.18), P(0.5, 0.195), P(0.78, 0.17), P(0.86, 0.06), P(0.84, -0.06), P(1.05, -0.06), P(1.05, 0.28), P(0, 0.28)]), M.pillowD, 0.75) + [[0.12, 0.0, 0.25, 0.05], [0.9, 0.2, 0.76, 0.15], [0.12, 0.2, 0.24, 0.16], [0.88, 0.0, 0.77, 0.04], [0.3, 0.21, 0.33, 0.17]].map(([a, b, c, d], i) => sliver([P(a, b), P((a + c) / 2 + 0.01, (b + d) / 2 + 0.006), P(c, d)], 6 * k, M.pillowD, 1, i)).join("")
    + (de ? fill(soft([P(0.33, 0.07), P(0.4, 0.028), P(0.52, 0.016), P(0.64, 0.034), P(0.69, 0.085), P(0.65, 0.14), P(0.53, 0.162), P(0.4, 0.145)]), M.pillowD, 0.9 * de) + fill(soft([P(0.37, 0.09), P(0.45, 0.06), P(0.56, 0.058), P(0.66, 0.09), P(0.63, 0.135), P(0.53, 0.155), P(0.42, 0.14)]), mix(M.pillow, M.pillowD, 0.4), de) + sliver([P(0.34, 0.1), P(0.37, 0.145), P(0.46, 0.17), P(0.58, 0.168)], 7 * k, mix(M.pillow, "#ffffff", 0.5), 0.9 * de, 3) + sliver([P(0.7, 0.07), P(0.78, 0.05), P(0.83, 0.06)], 5 * k, M.pillowD, de, 4) : "") });
  const api = { x: cx, y: yH + 90 * k, k: 205 * k, t, on: (u, v) => S(u, 0.26 + 0.74 * v) };
  s += B.sleep?.under ? B.sleep.under(api) : "";
  // the blanket: v 0.27 .. 1.1, cloth over the hill, hanging at both sides, a turned-down hem of the sheet
  const v0 = 0.275, U = [-0.085, -0.04, 0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1, 1.04, 1.085], row = (v) => U.map((u) => S(u, v)), vs = [0.4, 0.55, 0.7, 0.85, 0.97], edge = [...row(v0), ...vs.map((v, i) => S(1.085 + wob1(i, 0.008), v)), S(1.06, 1.05), ...[0.95, 0.78, 0.6, 0.42, 0.24, 0.06].map((u, i) => S(u, 1.105 + wob1(i + 9, 0.008))), S(-0.06, 1.05), ...vs.slice().reverse().map((v, i) => S(-0.085 + wob1(i + 20, 0.008), v))];
  const band = (a, b) => soft([...row(a), ...row(b).reverse()], true, 0.45);
  let g = "";
  for (const [a, b, c, kind] of WEAVE(n)) {
    const va = lerp(v0 + 0.05, 1.09, a), vb = lerp(v0 + 0.05, 1.09, b), vm = (va + vb) / 2;
    if (kind === 0) g += fill(band(va, vb), c, 0.92);
    else if (kind === 1) { g += fill(band(va, vb), Cd, 0.8) + line(dOf(Array.from({ length: 27 }, (_, i) => S(-0.08 + i * 1.16 / 26, i % 2 ? lerp(va, vb, 0.14) : lerp(va, vb, 0.86))), false), c, 5.5 * k); }
    else if (kind === 2) { g += fill(band(va, vb), Cd, 0.9); let q = ""; for (let i = 0; i < 11; i++) { const u = -0.05 + i * 0.11; q += dOf([S(u - 0.036, vm), S(u, va + 0.007), S(u + 0.036, vm), S(u, vb - 0.007)]); } g += fill(q, c) ; }
    else { let q = ""; for (let i = 0; i < 16; i++) { const u = -0.06 + i * 0.076; q += dOf([S(u, va), S(u + 0.034, va), S(u + 0.034, vb), S(u, vb)]); } g += fill(q, c, 0.9); }
  }
  // light and shadow of the hill: the light comes from the right, from the window (over his left side lies the shadow)
  for (const c of H) { const off = (q, h) => c.map(([u, v, r, hh]) => S(clamp(u + r * q, 0.01, 0.99), Math.max(v, v0 + 0.005))), cap = c[c.length - 1];
    g += fill(soft([...off(-0.38), S(cap[0] - cap[2] * 0.2, Math.min(1, cap[1] + cap[2] * 0.62)), ...off(-1.12).reverse()], true, 0.6), Cd, 0.72) + fill(soft([...off(-0.74), ...off(-1.16).reverse()], true, 0.6), E.ink, 0.28) + fill(soft([...off(0.3), ...off(0.68).reverse()], true, 0.6), mix(C, M.moonDisc, 0.6), 0.3); }
  if (!H.length) g += fill(soft([S(0, 0.6), S(0.3, 0.5), S(0.55, 0.62), S(0.4, 0.9), S(0.1, 1), S(-0.1, 1)]), Cd, 0.35) + sliver([S(0.16, 0.42), S(0.34, 0.45), S(0.62, 0.43)], 6 * k, Cd, 0.8, 3) + sliver([S(0.5, 0.74), S(0.68, 0.72), S(0.88, 0.75)], 6 * k, Cd, 0.8, 4);
  for (let i = 0; i < 6 && H.length; i++) { const c = H[i % H.length], a = c[i % c.length], sg = i % 2 ? 1 : -1; g += sliver([S(clamp(a[0] + sg * a[2] * 0.7, 0, 1), Math.max(a[1], v0 + 0.03)), S(clamp(a[0] + sg * a[2] * 1.2, 0, 1), a[1] + 0.05), S(clamp(a[0] + sg * a[2] * 1.75, -0.04, 1.04), a[1] + 0.07 + 0.04 * hash(sd + i))], 7 * k, i % 2 ? Cd : E.ink, i % 2 ? 0.9 : 0.35, i); }
  g += fill(soft([S(0.99, 0.2, 0), S(1.2, 0.2, 0), S(1.2, 1.2, 0), S(1.0, 1.03, 0)], true, 0.3), Cd, 0.6) + fill(soft([S(-0.2, 0.2, 0), S(0.008, 0.2, 0), S(0.004, 1.0, 0), S(-0.2, 1.2, 0)], true, 0.3), Cd, 0.75) + fill(soft([S(-0.2, 1.0, 0), S(0.5, 1.012, 0), S(1.2, 1.0, 0), S(1.2, 1.3, 0), S(-0.2, 1.3, 0)], true, 0.3), Cd, 0.62);
  s += fill(soft(edge.map(([x, y]) => [x + 9 * k, y + 12 * k]), true, 0.4), E.vig, 0.45);
  let fr = ""; for (let i = 0; i <= 26; i++) { const p = S(0.02 + i * 0.96 / 26, 1.1), q = jt(sd + i, 5) * k; fr += `M${r1(p[0])},${r1(p[1])}q${r1(q)},${r1(13 * k)} ${r1(q * 0.6)},${r1((22 + 8 * hash(i)) * k)}`; } s += line(fr, E.ink, 7 * k) + line(fr, M.stripe, 3.6 * k);
  s += form(soft(edge, true, 0.4), C, { w: lw, seed: sd + 11, inn: g });
  const hem = (v) => U.map((u, i) => { const p = S(u, v); return [p[0], p[1] - 3 * k + wob1(i, 2 * k)]; });
  s += form(soft([...hem(v0 - 0.022), ...hem(v0 + 0.048).reverse()], true, 0.45), M.sheet, { w: lw * 0.9, seed: sd + 12, inn: fill(soft([...hem(v0 + 0.02), ...hem(v0 + 0.07).reverse()], true, 0.45), M.sheetD, 0.9) + [0.22, 0.47, 0.71].map((u, i) => sliver([S(u, v0 - 0.02), S(u + 0.03, v0 + 0.01), S(u + 0.02, v0 + 0.05)], 5 * k, M.sheetD, 1, i)).join("") });
  s += B.sleep?.over ? B.sleep.over(api) : "";
  // the foot end stands before it
  const fx0 = cx - w * 0.555, fx1 = cx + w * 0.555, ft = yF - 58 * k, farch = [[fx0, ft + 26 * k], [fx0 + w * 0.22, ft + 4 * k], [cx, ft - 6 * k], [fx1 - w * 0.22, ft + 4 * k], [fx1, ft + 26 * k]];
  if (ft < 1960) { for (let i = 1; i < 5; i++) { const x = lerp(fx0, fx1, i / 5); s += rod([[x, ft + 10 * k - 10 * k * Math.sin(Math.PI * i / 5)], [x, yF + 30 * k], [x, yF + 84 * k]], 7.5 * k, 0.8 * k); } s += rod([[fx0, yF + 84 * k], [cx, yF + 86 * k], [fx1, yF + 84 * k]], 11 * k, k) + rod(farch, 14 * k, k); for (const x of [fx0, fx1]) s += rod([[x, ft + 22 * k], [x, yF + 40 * k], [x, fy]], 18 * k, k) + knob(x, ft + 8 * k, 17 * k); }
  return s;
}
// ---------------------------------------------------------------- what lies under each bed: it tells who sleeps there. (x, y) = the floor before the middle of the bed
const shoe = (x, y, k, d, c, cd, a = 0) => `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${a}) scale(${d * k} ${k})">${form(soft([[-38, -4], [-36, -26], [-16, -32], [2, -24], [28, -18], [44, -8], [44, 4], [10, 8], [-32, 8]]), c, { w: 4, inn: fill(soft([[-40, 0], [0, -4], [48, -4], [48, 12], [-40, 12]]), cd) + fill(soft([[-32, -26], [-16, -29], [-2, -22], [-12, -18], [-28, -20]]), E.ink) })}</g>`;
const boot = (x, y, k, d, a = 0) => `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${a}) scale(${d * k} ${k})">${form(soft([[-26, -94], [8, -96], [12, -60], [16, -30], [44, -18], [52, 0], [48, 8], [-28, 8], [-30, -30]], true, 0.4), M.pBoot, { w: 4.5, inn: fill(soft([[-20, -90], [-8, -90], [-6, -40], [-14, 2], [-24, 0]]), M.shoe) + fill("M-40,2H60V20H-40Z", E.ink, 0.5) })}</g>`;
function things(n, x, y, k = 1) {
  const g = (s) => s;
  if (n === 1) return shoe(x - 120 * k, y - 8, k, 1, M.shoe, M.rope) + shoe(x - 62 * k, y + 6, k, 1, M.shoe, M.rope, 5) + g(`<g transform="translate(${x + 90 * k} ${y - 10}) rotate(-8) scale(${k})">${form(soft([[-92, 0], [-84, -34], [-54, -40], [-34, -26], [-10, -34], [18, -26], [26, -2], [16, 20], [-10, 26], [-34, 18], [-56, 32], [-84, 26]]), M.b1, { w: 5, inn: fill(soft([[-90, 8], [-40, 14], [26, 6], [20, 36], [-90, 40]]), M.b1d) + fill(ell(-22, -4, 14, 11, 2), E.ink) })}${form("M20,-9L128,-17L129,-2L20,4Z", M.beam, { w: 4 })}${form("M126,-24L152,-24L152,4L126,2Z", M.beamD, { w: 4 })}${line("M-60,-6L130,-12M-60,0L130,-7", M.stripe, 1.6)}</g>`);
  if (n === 2) return boot(x - 96 * k, y, k, 1) + boot(x - 26 * k, y + 8, k, 1) + g(line(ell(x + 104 * k, y - 8, 54 * k, 20 * k, 3), E.ink, 14 * k) + line(ell(x + 104 * k, y - 8, 54 * k, 20 * k, 3), M.rope, 9 * k) + line(ell(x + 106 * k, y - 18, 44 * k, 17 * k, 6), E.ink, 12 * k) + line(ell(x + 106 * k, y - 18, 44 * k, 17 * k, 6), M.rope, 8 * k) + line(`M${x + 150 * k},${y - 4}q${40 * k},6 ${46 * k},22`, M.rope, 8 * k));
  if (n === 3) return shoe(x + 70 * k, y, k, -1, M.pBoot, E.ink) + shoe(x + 130 * k, y - 34 * k, k, -1, M.pBoot, E.ink, 150) + g(form(cut([[x - 150 * k, y - 48 * k], [x - 36 * k, y - 50 * k], [x - 34 * k, y + 2], [x - 152 * k, y + 4]], 5, 2), M.wood, { w: 4.5 * k, inn: fill(cut([[x - 150 * k, y - 28 * k], [x - 34 * k, y - 30 * k], [x - 34 * k, y - 20 * k], [x - 150 * k, y - 18 * k]], 6, 2), M.woodD) }) + nail([x - 92 * k, y - 32 * k], 6 * k) + line(`M${x - 128 * k},${y - 50 * k}l6,-42 M${x - 122 * k},${y - 92 * k}q-22,-10 -24,-32 M${x - 122 * k},${y - 92 * k}q20,-12 20,-32`, E.ink, 12 * k) + line(`M${x - 128 * k},${y - 50 * k}l6,-42 M${x - 122 * k},${y - 92 * k}q-22,-10 -24,-32 M${x - 122 * k},${y - 92 * k}q20,-12 20,-32`, M.strawD, 7 * k));
  if (n === 4) return boot(x - 104 * k, y + 4, k, 1) + boot(x - 6 * k, y - 4, k, 1, 84) + g([[0, 0], [38, 8], [18, -22]].map(([a, b], i) => form(ell(x + (124 + a) * k, y + (b - 4) * k, 19 * k, 18 * k, i, 9), M.stoneD, { w: 4 * k, inn: fill(ell(x + (118 + a) * k, y + (b - 10) * k, 9 * k, 7 * k, i, 8), M.stone) })).join("") + line(`M${x + 124 * k},${y - 20 * k}q-30,-20 -60,-4M${x + 160 * k},${y + 2}q28,-24 10,-40`, M.rope, 5 * k));
  if (n === 5) return shoe(x - 130 * k, y + 2, k, 1, M.shoe, M.rope, -4) + g(form(soft([[x - 20 * k, y - 34 * k], [x + 60 * k, y - 46 * k], [x + 140 * k, y - 36 * k], [x + 152 * k, y - 6], [x + 130 * k, y + 8], [x - 10 * k, y + 8], [x - 32 * k, y - 8]]), M.pOchre, { w: 4.5 * k, inn: fill(soft([[x - 32 * k, y - 12 * k], [x + 60 * k, y - 18 * k], [x + 152 * k, y - 8 * k], [x + 140 * k, y + 14], [x - 30 * k, y + 14]]), M.pOchreD) + [0, 1, 2].map((i) => line(`M${x + (6 + i * 48) * k},${y - 46 * k}l${4 * k},${60 * k}`, M.stripe, 4 * k)).join("") }));
  if (n === 6) return g(form(soft([[x - 90 * k, y - 8], [x - 96 * k, y - 40 * k], [x - 86 * k, y - 70 * k], [x - 68 * k, y - 84 * k], [x - 50 * k, y - 70 * k], [x - 58 * k, y - 60 * k], [x - 52 * k, y - 46 * k], [x - 8 * k, y - 46 * k], [x + 6 * k, y - 34 * k], [x + 4 * k, y + 2], [x - 10 * k, y + 2], [x - 16 * k, y - 18 * k], [x - 58 * k, y - 18 * k], [x - 64 * k, y + 3], [x - 80 * k, y + 3]], true, 0.35), M.strawD, { w: 4.5 * k, inn: fill(soft([[x - 100 * k, y - 20 * k], [x - 40 * k, y - 26 * k], [x + 12 * k, y - 26 * k], [x + 12 * k, y + 10], [x - 100 * k, y + 10]]), M.strawDD, 0.7) }) + nail([x - 68 * k, y - 66 * k], 4 * k)) + shoe(x + 92 * k, y, k * 0.9, 1, M.shoe, M.rope) + shoe(x + 142 * k, y - 12, k * 0.9, 1, M.shoe, M.rope, 6);
  return g([[-60, 0, 1], [18, 8, 0.72], [74, -4, 0.62]].map(([a, b, q], i) => { const X = x + a * k, Y = y + b, K = k * q; return form(soft([[X - 34 * K, Y - 20 * K], [X - 26 * K, Y - 46 * K], [X + 6 * K, Y - 50 * K], [X + 30 * K, Y - 44 * K], [X + 46 * K, Y - 54 * K], [X + 60 * K, Y - 42 * K], [X + 46 * K, Y - 30 * K], [X + 34 * K, Y - 20 * K], [X + 30 * K, Y + 2], [X + 20 * K, Y + 2], [X + 17 * K, Y - 14 * K], [X - 18 * K, Y - 14 * K], [X - 21 * K, Y + 2], [X - 31 * K, Y + 2]], true, 0.35), M.woolD, { w: 4 * k, inn: fill(soft([[X - 30 * K, Y - 40 * K], [X, Y - 48 * K], [X + 34 * K, Y - 40 * K], [X + 20 * K, Y - 30 * K], [X - 20 * K, Y - 28 * K]]), M.wool) }); }).join(""));      // bed 7, Nico: three carved sheep
}
const HT = ["hatA", "hatB", "hatA", "hatB", "hatA", "hatB", "hatB"];
function hatIn(n, x, y, k) {      // until C's hat(n) is there: brim and crown, seen a little from below, hung on its peg
  const c = M[HT[n - 1]], d = M[HT[n - 1] + "D"], q = k * (n === 7 ? 0.66 : 0.94 + 0.03 * n), X = (a) => x + a * q, Y = (b) => y + b * q, T = (n % 3 - 1) * 5;
  return `<g transform="rotate(${T} ${r1(x)} ${r1(y)})">${form(soft([[X(-108), Y(56)], [X(-70), Y(22)], [X(0), Y(10)], [X(72), Y(20)], [X(110), Y(52)], [X(92), Y(84)], [X(40), Y(100)], [X(-34), Y(102)], [X(-90), Y(88)]]), c, { w: 5 * k, seed: n, inn: fill(soft([[X(-110), Y(66)], [X(-40), Y(82)], [X(50), Y(80)], [X(112), Y(58)], [X(100), Y(110)], [X(-100), Y(110)]]), d) })}${form(soft([[X(-56), Y(50)], [X(-52), Y(-14)], [X(-34), Y(-38)], [X(0), Y(-28)], [X(34), Y(-40)], [X(52), Y(-14)], [X(58), Y(48)], [X(26), Y(64)], [X(-24), Y(65)]], true, 0.45), c, { w: 5 * k, seed: n + 4, inn: fill(soft([[X(-64), Y(-40)], [X(-26), Y(-40)], [X(-36), Y(10)], [X(-26), Y(70)], [X(-64), Y(70)]]), d, 0.85) + fill(soft([[X(-62), Y(24)], [X(0), Y(42)], [X(62), Y(22)], [X(62), Y(46)], [X(0), Y(66)], [X(-62), Y(48)]], true, 0.4), n % 2 ? M.sash : M.pBoot) })}</g>`;
}
const peg = (x, y, k) => fill(cut([[x - 4 * k, y + 8 * k], [x + 26 * k, y + 20 * k], [x + 30 * k, y + 50 * k], [x + 4 * k, y + 40 * k]], 3, 2), M.rwallD, 0.7) + form(soft([[x - 11 * k, y - 15 * k], [x + 10 * k, y - 16 * k], [x + 13 * k, y], [x + 8 * k, y + 16 * k], [x - 9 * k, y + 15 * k], [x - 13 * k, y]]), M.peg, { w: 4 * k });
const HAT = (n, x, y, k, o) => o.hats?.[n] ? o.hats[n](x, y, k) : PROPS.hat ? PROPS.hat(n, { x, y: y - 34 * k, w: (n === 7 ? 132 : 190) * k, peg: true, shade: true }) : peg(x, y - 34 * k, k) + hatIn(n, x, y, k);
// moonlight through the bars: a slanted patch cut by four shadows, over everything it falls on
function moonPatch(x, y0, y1, w, slant, a, seed, cols = 5) { if (a <= 0.004) return ""; let s = ""; const g = 0.2; for (let i = 0; i < cols; i++) { const u0 = (i + g * 0.5) / cols, u1 = (i + 1 - g * 0.5) / cols, xa = (u, v) => x - w / 2 + u * w + slant * v; for (const [v0, v1] of [[0, 0.47], [0.5, 1]]) s += cut([[xa(u0, v0), lerp(y0, y1, v0)], [xa(u1, v0), lerp(y0, y1, v0)], [xa(u1, v1), lerp(y0, y1, v1)], [xa(u0, v1), lerp(y0, y1, v1)]], seed + i * 3 + v0 * 9, 4, 70); } return fill(s, M.moonDisc, a, SCREEN); }
function wallTop(x0, x1, seed, o = {}) {      // the whitewashed wall down to the floor line, with its age
  const y1 = o.y1 ?? 905; let s = fill(dOf([[x0, -60], [x1, -60], [x1, y1 + 4], [x0, y1 + 4]]), M.rwall); return s + LB.patches([x0, 0, x1, y1], [M.rwallL, M.rwallD, M.rwallL], seed, 5, 0.12) + dabs([x0, 40, x1, y1], Math.round((x1 - x0) / 16), seed + 3, [M.rwallL, M.rwallD, M.rwallL], 60, 7, 0.28);
}
const pts = (o) => (n) => { if (!o[n]) throw new Error(`lb room: no point "${n}" (have ${Object.keys(o).join(", ")})`); return o[n]; };
const VW = {
  GLIDE(t, o) {
    const g = V.GLIDE, X = o.x ?? 0, sx = (n) => 540 + (n - 1) * g.step - X, FL = 905, pt = {}; let s = fill("M-60,-60H1140V1990H-60Z", M.rwall), beds = "", light = "";
    // floor boards run toward us; wall marks belong to the wall, not to the screen
    s += fill(`M-60,${FL}H1140V1990H-60Z`, M.floor); const f0 = Math.floor((X - 700) / 128), f1 = Math.ceil((X + 700) / 128);
    for (let i = f0; i <= f1; i++) { const a = 540 + i * 128 - X, q = (x) => 540 + (x - 540) * 1.16; if (hash(i * 3.3 + 200) > 0.5) s += fill(dOf([[a, FL], [a + 128, FL], [q(a + 128), 1990], [q(a), 1990]]), M.floorL, 0.22 + 0.2 * hash(i + 90)); s += line(`M${r1(a)},${FL}L${r1(q(a))},1990`, M.floorD, 4) + sliver([[a + 40, FL + 60], [a + 46 + jt(i, 5), 1300], [q(a + 42), 1700]], 4, M.floorD, 0.6, i); }
    for (let c = Math.floor((X - 700) / 640); c <= Math.ceil((X + 700) / 640); c++) { const a = 540 + c * 640 - X - 320; s += clipTo(`M${r1(a)},-60h641V${FL}h-641Z`, wallTop(a, a + 641, c * 7 + 400) + crack(a + 90 + 300 * hash(c + 51), 90 + 90 * hash(c + 52), 230, 1.3 + jt(c + 53, 0.5), c + 454, 4)); }
    s += fill(cut([[-60, -60], [1140, -60], [1140, 118], [-60, 110]], 5, 4), M.beamD); for (let i = Math.floor((X - 700) / 320); i <= Math.ceil((X + 700) / 320); i++) { const a = 540 + i * 320 - X; s += form(cut([[a - 44, -70], [a + 44, -70], [a + 40, 132], [a - 40, 134]], i + 300, 2), M.beam, { w: 5, inn: fill(cut([[a - 44, -70], [a - 14, -70], [a - 12, 134], [a - 44, 134]], i + 301, 3), M.beamD) }) + fill(cut([[a - 34, 136], [a + 46, 134], [a + 70, 196], [a - 4, 200]], i + 310, 4), M.rwallD, 0.7); }
    s += fill(cut([[-60, FL - 26], [1140, FL - 28], [1140, FL + 8], [-60, FL + 6]], 7, 4), M.rwallD) + fill(cut([[-60, FL + 4], [1140, FL + 4], [1140, FL + 74], [-60, FL + 66]], 8, 8), M.floorD, 0.75);
    for (let n = 1; n <= 7; n++) {
      const cx = sx(n); pt["head" + n] = [cx, V.GLIDE.heads.sleeper.y]; if (n === 6) pt.wrist6 = [cx + 118, 1090]; if (cx < -430 || cx > 1510) continue;
      const lit = clamp(o.lit?.[n] ?? 0), sl = o.sleep?.[n];
      s += HAT(n, cx, 420, 1, o); beds += bedTop({ n, cx, yH: g.head, yF: g.foot, w: g.bedW - 34, k: 1, t, sleep: sl, dent: sl?.under ? 0 : 1 }) + things(n, cx + 6, 1748, 1);
      const a = 0.2 + 0.2 * lit; light += moonPatch(cx + 74, 640, 1500, 520, -120, a, n * 9) + (lit > 0.004 ? moonPatch(cx + 70, 300, 640, 400, -20, 0.16 * lit, n * 11) + fill(cut([[cx - 250, 700], [cx + 262, 690], [cx + 286, 1560], [cx - 270, 1580]], n, 12, 90), M.moonDisc, 0.1 * lit, SCREEN) : "");
    }
    // before bed 1: the corner, black
    const c0 = sx(1) - 372; if (c0 > -60) beds += fill(cut([[-900, -70], [c0, -70], [c0 + 14, 900], [c0 - 60, 1990], [-900, 1990]], 9, 5, 120), E.vig, 0.86) + fill(cut([[c0 - 8, -70], [c0 + 84, -70], [c0 + 90, 900], [c0 + 6, 1990], [c0 - 66, 1990], [c0 + 8, 900]], 10, 8, 120), E.vig, 0.45);
    beds += `<g${MULT}>${fill("M-60,1600H1140V1990H-60Z", M.floorL, 0.35)}${fill(cut([[-60, -60], [1140, -60], [1140, 236], [560, 262], [-60, 240]], 12, 9, 90), M.floorL, 0.5)}</g>`;
    return { back: s + beds, light, pt };
  },
  EMPTY(t, o) {
    const cl = clamp(o.cloud ?? 0), k = 1.62, cx = 540, yH = 985; let s = fill("M-60,-60H1140V1990H-60Z", M.floor) + wallTop(-60, 1140, 90, { y1: 1240 }) + crack(150, 120, 420, 1.2, 8, 6) + crack(930, 520, 260, 1.9, 18, 5);
    s += fill(cut([[-60, 1190], [1140, 1188], [1140, 1250], [-60, 1250]], 7, 4), M.rwallD) + HAT(7, 520, 520, 1.62, o);
    s += bedTop({ n: 7, cx, yH, yF: 2300, w: 745, k, t, dent: 1 });
    const a = 0.4 * (1 - cl), dr = t * 3, light = moonPatch(600 + dr, 720, 1960, 880, -190, a, 5, 5) + moonPatch(560 + dr, 330, 720, 560, -30, a * 0.55, 15, 5) + (cl > 0 ? fill("M-60,-60H1140V1990H-60Z", M.night, 0.42 * cl, MULT) : "");
    return { back: s, light, pt: { pillow: [540, 1110], hat: [520, 520] } };
  },
  FORE(t, o) {
    let s = fill("M-60,-60H1140V1990H-60Z", M.floor) + wallTop(-60, 1140, 41, { y1: 1420 }) + crack(880, 200, 330, 1.7, 8, 5) + crack(120, 380, 240, 1.2, 18, 4);
    // morning through the bars on the wall
    const px = 560, pw = 620; s += fill(cut([[px - pw / 2, 470], [px + pw / 2, 420], [px + pw / 2 + 30, 1100], [px - pw / 2 + 20, 1160]], 5, 6, 80), M.rwallL, 0.95) + [1, 2, 3, 4].map((i) => { const x = px - pw / 2 + i * pw / 5; return fill(cut([[x - 11, 480 - i * 10], [x + 11, 480 - i * 10], [x + 34, 1130], [x + 10, 1134]], i, 3, 90), M.rwall); }).join("") + fill(cut([[px - pw / 2, 640], [px + pw / 2, 590], [px + pw / 2, 616], [px - pw / 2, 668]], 6, 3), M.rwall);
    s += fill(cut([[-60, 1330], [1140, 1320], [1140, 1990], [-60, 1990]], 9, 4), M.floorD) + fill(cut([[-60, 1800], [1140, 1780], [1140, 1990], [-60, 1990]], 10, 8), M.floor);
    // the iron head end at the left (seen at a slant), the mattress, sheet, pillow
    const A = [58, 700], B = [196, 640]; s += [0.2, 0.4, 0.6, 0.8].map((u) => rod([[lerp(A[0], B[0], u), lerp(A[1], B[1], u) + 8], [lerp(A[0], B[0], u) + 1, 1000], [lerp(A[0], B[0], u), 1300]], 10, 1.1)).join("") + rod([[B[0], B[1] + 12], [B[0], 1000], [B[0], 1330]], 20, 1.2) + rod([[A[0], A[1] + 8], [118, 662], [B[0], B[1] + 8]], 18, 1.2) + knob(B[0], B[1] - 6, 20);
    s += form(cut([[92, 1296], [240, 1180], [1010, 1168], [1040, 1300], [1040, 1420], [92, 1432]], 11, 4, 90), M.sheet, { w: 6.5, inn: fill(cut([[80, 1352], [1050, 1340], [1050, 1450], [80, 1450]], 12, 6, 70), M.sheetD) + sliver([[420, 1220], [470, 1262], [560, 1290]], 9, M.sheetD, 1, 3) + sliver([[150, 1330], [260, 1316], [420, 1330]], 8, M.sheetD, 1, 4) });
    s += form(soft([[112, 1200], [128, 1064], [170, 976], [256, 950], [360, 962], [452, 976], [512, 1040], [524, 1130], [498, 1214], [420, 1262], [300, 1284], [180, 1280], [122, 1254]]), M.pillow, { w: 6.5, seed: 4, inn: fill(soft([[100, 1200], [220, 1236], [380, 1222], [470, 1140], [470, 1000], [560, 960], [560, 1300], [100, 1310]]), M.pillowD, 0.85) + sliver([[150, 1010], [196, 1040], [214, 1090]], 10, M.pillowD, 1, 5) + sliver([[482, 1056], [440, 1080], [420, 1120]], 10, M.pillowD, 1, 6) + sliver([[200, 1262], [230, 1230], [280, 1216]], 9, M.pillowD, 1, 7) });
    // mid: the hem of the sheet, the blanket over his chest and legs, hanging down to us
    const top = [[470, 1300], [500, 1214], [574, 1168], [668, 1150], [762, 1152], [850, 1140], [930, 1128], [990, 1150], [1012, 1206]], bl = [...top, [1030, 1330], [1036, 1470], [1030, 1628], [900, 1650], [742, 1640], [590, 1662], [452, 1648], [436, 1500], [448, 1380]], C = M.b6, Cd = M.b6d;
    let g = fill(cut([[430, 1392], [560, 1366], [720, 1378], [880, 1356], [1050, 1366], [1050, 1700], [430, 1700]], 13, 7, 70), Cd, 0.72); const ST = [[0.04, 0.035, M.stripe], [0.12, 0.1, M.b3], [0.25, 0.03, M.stripe], [0.36, 0.13, Cd], [0.53, 0.03, M.stripe], [0.6, 0.1, M.b3], [0.73, 0.03, M.stripe], [0.84, 0.1, Cd]];
    for (const [u, q, c] of ST) { const xa = (v) => lerp(478, 1010, v), e = (v, y) => [xa(v) + (y > 1380 ? (v - 0.5) * 30 : 0), y], hy = (v) => 1172 - 44 * Math.sin(Math.PI * clamp(v * 0.9 + 0.1)); g += fill(soft([e(u, hy(u) - 60), e(u + q, hy(u + q) - 60), e(u + q + 0.02, 1290), e(u + q, 1400), e(u + q - 0.01, 1680), e(u - 0.01, 1680), e(u, 1400), e(u + 0.02, 1290)], true, 0.5), c, 0.9); }
    g += fill(soft([[560, 1240], [700, 1220], [860, 1236], [980, 1226], [1020, 1290], [860, 1330], [660, 1316], [560, 1330]]), Cd, 0.45) + fill(soft([[580, 1186], [690, 1162], [840, 1158], [960, 1146], [960, 1176], [820, 1194], [660, 1204]]), mix(C, M.rwallL, 0.6), 0.45) + [[600, 1400, 1640], [780, 1390, 1630], [930, 1384, 1620]].map(([x, a, b], i) => sliver([[x, a], [x + 12, (a + b) / 2], [x - 6, b]], 16, Cd, 0.9, i)).join("");
    let fr = ""; for (let i = 0; i < 44; i++) { const x = 446 + i * 13.4; fr += `M${r1(x)},${r1(1642 + 8 * Math.sin(i * 0.6))}q${r1(jt(i, 6))},16 ${r1(jt(i + 9, 5))},${r1(34 + 10 * hash(i))}`; }
    let mid = fill(cut([[430, 1660], [1040, 1650], [1060, 1740], [420, 1760]], 14, 6), E.vig, 0.5) + line(fr, E.ink, 8) + line(fr, M.stripe, 4.4) + form(soft(bl, true, 0.42), C, { w: 6.5, seed: 6, inn: g });
    mid += form(soft([[448, 1400], [446, 1322], [470, 1236], [520, 1176], [566, 1152], [592, 1172], [548, 1216], [516, 1284], [508, 1350], [512, 1410], [480, 1424]], true, 0.45), M.sheet, { w: 6, inn: fill(soft([[500, 1420], [492, 1330], [520, 1240], [570, 1176], [610, 1170], [560, 1430]]), M.sheetD) });
    mid += rod([[1052, 960], [1052, 1300], [1050, 1720]], 22, 1.2) + rod([[1052, 978], [1096, 960], [1150, 960]], 17, 1.2) + knob(1052, 942, 22) + rod([[74, A[1] + 30], [66, 1100], [64, 1740]], 24, 1.2) + knob(64, A[1] - 4, 23) + rod([[70, 1440], [600, 1700], [1050, 1700]].map(([x]) => [x, 1452]), 0.1, 0);
    // front: the night table, tin cup, the medicine
    let f = form(cut([[-70, 1470], [196, 1462], [250, 1520], [-70, 1532]], 15, 3, 60), M.tableL, { w: 6.5, inn: dabs([-60, 1466, 240, 1526], 10, 3, [M.table, M.tableD], 70, 5, 0.7) }) + form(cut([[-70, 1530], [250, 1519], [248, 1572], [-70, 1584]], 16, 3, 60), M.table, { w: 6 }) + form(cut([[-70, 1580], [224, 1572], [214, 1990], [-70, 1990]], 17, 3, 80), M.tableD, { w: 6.5, inn: fill(cut([[-70, 1640], [190, 1632], [186, 1820], [-70, 1826]], 18, 3), M.table) + nail([70, 1728], 13) });
    f += fill(ell(122, 1502, 60, 13, 3), M.tableD, 0.8) + form(soft([[66, 1494], [60, 1400], [68, 1388], [150, 1386], [160, 1398], [154, 1494], [110, 1504]], true, 0.35), M.ironL, { w: 6, inn: fill(soft([[120, 1380], [170, 1380], [170, 1510], [128, 1510]]), M.iron, 0.8) }) + form(ell(110, 1392, 47, 13, 5), M.ironD, { w: 5, inn: fill(ell(112, 1397, 38, 8, 6), M.milk, 0.9) }) + line(soft([[156, 1412], [192, 1410], [194, 1456], [158, 1466]], false), E.ink, 17) + line(soft([[156, 1412], [192, 1410], [194, 1456], [158, 1466]], false), M.ironL, 8);
    f += form(soft([[-40, 1500], [-44, 1380], [-30, 1350], [-10, 1336], [-10, 1300], [22, 1300], [22, 1336], [40, 1350], [52, 1382], [48, 1500], [4, 1508]], true, 0.35), M.beam, { w: 6, inn: fill(cut([[-60, 1410], [60, 1408], [60, 1520], [-60, 1520]], 19, 3), M.b1d) + fill(soft([[26, 1370], [38, 1372], [36, 1470], [28, 1480]]), M.rwallL, 0.55) + fill(cut([[-44, 1420], [50, 1418], [50, 1472], [-44, 1474]], 20, 3), M.sheet) + fill(cut([[-44, 1442], [22, 1440], [22, 1448], [-44, 1450]], 21, 2), M.sheetD) }) + form(cut([[-14, 1276], [26, 1274], [25, 1306], [-13, 1307]], 21, 2), M.straw, { w: 5 });
    return { back: s, mid, front: f, light: fill(cut([[1140, 330], [820, 520], [560, 900], [420, 1420], [520, 1640], [1140, 1560]], 23, 14, 100), M.rwallL, 0.12, SCREEN), pt: { pillow: [330, 1100], wrist: [V.FORE.wrist.x, V.FORE.wrist.y], cup: [110, 1392] } };
  },
  FOOT(t, o) {
    let s = fill("M-60,-60H1140V1990H-60Z", M.floor) + wallTop(-60, 1140, 61, { y1: 900 }) + fill(cut([[420, -60], [900, -60], [820, 860], [300, 870]], 3, 6), M.rwallL, 0.9) + [0.25, 0.5, 0.75].map((u, i) => fill(cut([[420 + 480 * u - 14, -60], [420 + 480 * u + 14, -60], [300 + 520 * u + 16, 870], [300 + 520 * u - 14, 870]], i, 4), M.rwall)).join("") + crack(150, 240, 300, 1.4, 8, 5);
    s += fill(cut([[-60, 876], [1140, 870], [1140, 906], [-60, 908]], 5, 4), M.rwallD) + fill("M-60,900H1140V1100H-60Z", M.floorD) + (o.behind ?? "");
    const S = M.sheet, D = M.sheetD, ea = o.earth ?? 1;
    // the far post and the rail of the foot end at the right, running toward us
    s += rod([[846, 600], [848, 860], [846, 1080]], 22, 1.3) + knob(846, 582, 23);
    s += form(cut([[-70, 930], [360, 908], [850, 906], [960, 1080], [1010, 1330], [1004, 1560], [-70, 1600]], 6, 5, 90), S, { w: 7.5, inn: fill(soft([[-80, 1420], [240, 1396], [560, 1410], [860, 1380], [1040, 1390], [1040, 1700], [-80, 1700]]), D, 0.9) + fill(soft([[860, 890], [980, 1080], [1040, 1340], [1040, 1420], [930, 1390], [880, 1140], [800, 980]]), D, 0.6) + fill(soft([[330, 1180], [480, 1210], [650, 1206], [770, 1170], [800, 1230], [640, 1284], [420, 1276], [310, 1230]]), D, 0.95) + [[[-20, 1060], [130, 1096], [300, 1080]], [[90, 1300], [260, 1270], [380, 1300]], [[700, 1040], [800, 1090], [920, 1080]], [[620, 1340], [760, 1316], [900, 1340]], [[200, 1460], [240, 1520], [230, 1580]], [[640, 1440], [660, 1510], [630, 1570]], [[430, 950], [560, 976], [700, 960]]].map((p, i) => sliver(p, 13, D, 1, i)).join("")
      + (ea ? [[430, 1246, 66, 20], [632, 1262, 84, 24], [540, 1330, 40, 14], [760, 1210, 30, 11], [330, 1190, 28, 12]].map(([x, y, a, b], i) => fill(ell(x, y, a, b, i * 7 + 3, 13, 0.32), i % 2 ? M.earth : M.earthL, 0.85 * ea)).join("") + dabs([320, 1170, 820, 1370], 30, 5, [M.earth, M.earthL, M.earthD], 12, 9, 0.8 * ea) : "") });
    s += form(cut([[-70, 1600], [1004, 1560], [1002, 1622], [-70, 1660]], 7, 4), M.iron, { w: 7, inn: fill(cut([[-70, 1596], [1010, 1556], [1010, 1576], [-70, 1616]], 8, 3), M.ironL, 0.7) }) + fill("M-60,1660L1140,1615V1990H-60Z", E.vig, 0.55);
    let f = [0.25, 0.5, 0.75].map((u) => rod([[lerp(846, 1006, u), lerp(690, 800, u)], [lerp(847, 1009, u), 1050], [lerp(846, 1008, u), lerp(1080, 1560, u)]], 11, 1.2)).join("") + rod([[846, 640], [930, 676], [1006, 752]], 19, 1.3) + rod([[1006, 730], [1010, 1200], [1006, 1990]], 32, 1.4) + knob(1006, 706, 34);
    return { back: s, front: f, pt: { foot: [V.FOOT.foot.x, V.FOOT.foot.y] } };
  },
  HOLD(t, o) {
    const lamp = o.lamp ?? 1, fl = 1 + 0.02 * Math.sin(t * 6.3) + 0.012 * Math.sin(t * 9.7), C = M.b6, Cd = M.b6d; let s = fill("M-60,-60H1140V1990H-60Z", mix(M.rwallD, E.vig, 0.72));
    s += fill(soft([[1200, 120], [1010, 210], [860, 430], [800, 720], [860, 1010], [1200, 1200]]), mix(M.rwallD, M.rwall, 0.3), 0.85 * lamp) + fill(cut(Array.from({ length: 16 }, (_, i) => { const a = i / 16 * 6.283, q = 1 + jt(i + 5, 0.06); return [1130 + Math.cos(a) * 250 * q * fl, 640 + Math.sin(a) * 330 * q * fl]; }), 5, 8, 70), M.rwallL, 0.55 * lamp);
    // big soft forms out of the light: the iron head end, the pillow's corner
    s += line("M-20,330Q180,250 420,300M80,310V900M220,276V900M360,290V900", mix(M.bedI, E.vig, 0.45), 24) + fill(soft([[-90, 600], [140, 560], [330, 640], [400, 800], [330, 930], [-90, 960]]), mix(M.pillowD, E.vig, 0.5));
    s += form(soft([[-90, 1130], [240, 1150], [560, 1180], [860, 1150], [1200, 1110], [1200, 2060], [-90, 2060]], true, 0.4), M.sheetD, { w: 7, inn: fill(soft([[380, 1230], [640, 1196], [900, 1168], [1200, 1130], [1200, 1700], [860, 1560], [560, 1500], [420, 1380]]), M.sheet, 0.95 * lamp) + fill(soft([[360, 1200], [560, 1190], [800, 1196], [900, 1262], [760, 1336], [500, 1330], [370, 1276]]), mix(M.sheetD, Cd, 0.3), 0.8) + [[[420, 1480], [620, 1440], [860, 1470]], [[700, 1640], [880, 1600], [1080, 1640]], [[300, 1700], [520, 1660], [720, 1720]]].map((p, i) => sliver(p, 18, M.sheetD, 1, i)).join("") + fill(soft([[-90, 1500], [300, 1470], [560, 1640], [700, 2060], [-90, 2060]]), E.vig, 0.4) });
    // mid: the blanket's edge at the left, his arm comes out from under it
    const e = [[-90, 760], [60, 800], [170, 868], [226, 960], [236, 1080], [214, 1196], [246, 1330], [226, 1500], [262, 1700], [230, 2060], [-90, 2060]]; let g = ""; [[-10, 44, M.b3], [52, 14, M.stripe], [96, 40, Cd], [156, 14, M.stripe]].forEach(([d, w, c]) => { const q = (k) => [[-110 + d + k, 700], [30 + d + k - 60, 830], [d + k + 20, 960], [d + k + 26, 1080], [d + k + 4, 1200], [d + k + 34, 1330], [d + k + 14, 1500], [d + k + 48, 1700], [d + k + 20, 2070]]; g += fill(soft([...q(0), ...q(w).reverse()], true, 0.5), c, 0.9); });
    g += fill(soft([[-90, 760], [40, 900], [80, 1100], [60, 1330], [100, 1600], [60, 2060], [-90, 2060]]), E.vig, 0.45) + sliver([[120, 1160], [180, 1230], [240, 1250]], 16, Cd, 1, 3) + sliver([[60, 1420], [150, 1450], [240, 1420]], 14, Cd, 1, 4);
    const mid = fill(soft(e.slice(1, 10).map(([x, y]) => [x + 34, y + 10]).concat([[0, 2060], [0, 800]])), E.vig, 0.4) + form(soft(e, true, 0.45), C, { w: 8, seed: 5, inn: g });
    return { back: s, mid, light: fill(cut([[1140, 300], [760, 560], [560, 960], [640, 1400], [1140, 1700]], 25, 16, 110), M.lampGL, 0.08 * lamp * fl, SCREEN), pt: { hands: [V.HOLD.hands.x, V.HOLD.hands.y], wrist: [V.HOLD.wrist.x, V.HOLD.wrist.y] } };
  },
  LOOKS(t, o) {
    const w = V.LOOKS.window, lamp = o.lamp ?? 1, mo = o.moon ?? 1, x0 = w.x0 + 22, y0 = w.y0, y1 = w.y1, dk = mix(M.rwallD, E.vig, 0.55), fl = 1 + 0.02 * Math.sin(t * 6.7); let s = fill("M-60,-60H1140V1990H-60Z", dk);
    s += fill(cut([[430, -60], [1140, -60], [1140, 1990], [560, 1990], [500, 1300], [600, 700]], 3, 16, 120), mix(M.rwallD, M.rwall, 0.4), lamp) + fill(cut([[660, 1090], [1140, 1060], [1140, 1990], [700, 1990], [640, 1500]], 4, 14, 100), M.rwall, 0.7 * lamp * fl) + dabs([440, 40, 1120, 1880], 40, 5, [M.rwall, M.rwallD], 50, 8, 0.3) + crack(690, 1110, 420, 1.8, 6, 6);
    s += fill(cut([[-60, -60], [1140, -60], [1140, 120], [-60, 170]], 5, 5), M.beamD) + form(cut([[-60, 96], [1140, 62], [1140, 168], [-60, 226]], 6, 5, 90), mix(M.beam, E.vig, 0.3), { w: 7, inn: fill(cut([[-60, 176], [1140, 128], [1140, 172], [-60, 230]], 7, 5), M.beamD) });
    // out of the light at the left: the iron head ends of the row, the sixth bed
    const ir = mix(M.bedI, E.vig, 0.35), il = mix(M.bedIL, dk, 0.55); for (const [x, y, q] of [[330, 700, 0.62], [230, 660, 0.8]]) s += line(`M${x - 190 * q},${y + 40 * q}Q${x - 60},${y - 30 * q} ${x + 110 * q},${y + 26 * q}` + [0, 1, 2, 3, 4].map((i) => `M${x + (-190 + i * 75) * q},${y + 30 * q}V1300`).join(""), ir, 15 * q) + line(`M${x - 190 * q},${y + 34 * q}Q${x - 60},${y - 36 * q} ${x + 110 * q},${y + 20 * q}`, il, 4 * q);
    s += fill(cut([[-60, 1290], [420, 1260], [560, 1300], [600, 1990], [-60, 1990]], 8, 10, 90), mix(M.b6d, E.vig, 0.45)) + (o.behind ?? "");
    // the window: thick wall, bars, the moon behind them
    const W = [[x0, y0], [1140, y0 - 26], [1140, y1 + 6], [x0, y1]];
    let n = fill(cut(W, 1, 1), M.night) + fill(soft([[x0 - 20, y0 + 380], [900, y0 + 340], [1160, y0 + 400], [1160, y1 + 40], [x0 - 20, y1 + 40]]), M.night2) + fill(soft([[x0 - 20, y1 - 90], [860, y1 - 130], [980, y1 - 100], [1160, y1 - 140], [1160, y1 + 40], [x0 - 20, y1 + 40]]), M.hillD);
    n += fill(ell(972, y0 + 205, 96 + 40, 96 + 40, 3, 18, 0.04), M.violet, 0.5 * mo) + fill(ell(972, y0 + 205, 88, 88, 5, 18, 0.012), mix(M.night2, M.moonDisc, mo)) + fill(ell(944, y0 + 180, 24, 18, 6, 9, 0.1), M.moonD, 0.7 * mo) + fill(ell(996, y0 + 236, 32, 20, 7, 9, 0.1), M.moonD, 0.6 * mo) + fill(soft([[x0 - 20, y0 + 300], [900, y0 + 280], [1010, y0 + 300], [1160, y0 + 286], [1160, y0 + 318], [980, y0 + 330], [x0 - 20, y0 + 324]]), M.cloud, 0.75);
    s += form(cut([[x0 - 58, y0 - 50], [1150, y0 - 84], [1150, y1 + 60], [x0 - 58, y1 + 54]], 9, 4, 90), M.rwallD, { w: 7, inn: fill(cut([[x0 - 58, y0 - 50], [x0, y0], [x0, y1], [x0 - 58, y1 + 54]], 10, 3), mix(M.rwallD, M.night2, 0.45)) + fill(cut([[x0 - 58, y1 + 54], [x0, y1], [1150, y1 + 4], [1150, y1 + 64]], 11, 3), M.rwallL, 0.85 * lamp) }) + form(cut(W, 1, 1), M.night, { w: 7, inn: n });
    for (const x of [866, 958, 1050]) s += form(cut([[x - 13, y0 - 20], [x + 13, y0 - 20], [x + 12, y1 + 24], [x - 12, y1 + 24]], x, 2, 90), M.ironD, { w: 5, inn: fill(cut([[x - 14, y0 - 20], [x - 6, y0 - 20], [x - 7, y1 + 24], [x - 14, y1 + 24]], x + 1, 1.5), M.lampG, 0.8 * lamp) + fill(cut([[x + 7, y0 - 20], [x + 14, y0 - 20], [x + 14, y1 + 24], [x + 8, y1 + 24]], x + 2, 1.5), M.star, 0.7 * mo) });
    for (const y of [y0 + 130, y0 + 480]) s += form(cut([[x0 - 14, y - 12], [1150, y - 24], [1150, y + 2], [x0 - 14, y + 13]], y, 2, 90), M.ironD, { w: 5, inn: fill(cut([[x0 - 14, y + 4], [1150, y - 6], [1150, y + 4], [x0 - 14, y + 15]], y + 1, 1.5), M.lampG, 0.6 * lamp) });
    s += form(cut([[x0 - 84, y1 + 52], [1150, y1 + 58], [1150, y1 + 98], [x0 - 80, y1 + 92]], 12, 4, 80), M.rwallL, { w: 6.5, inn: fill(cut([[x0 - 90, y1 + 76], [1150, y1 + 82], [1150, y1 + 104], [x0 - 90, y1 + 100]], 13, 3), M.rwallD) });
    return { back: s, pt: { window: [972, y0 + 205], behind: [210, 1190] } };
  },
  TABLE(t, o) {
    const T = V.TABLE.table, [n0, n1, ny] = T.near, [f0, f1, fy] = T.far, bN = V.TABLE.bowlN; let s = fill("M-60,-60H1140V1990H-60Z", M.floor);
    // the long room by day: side walls run to the open door, beams above
    const bw = [232, 330, 848, 1090]; s += fill(dOf([[-60, -60], [1140, -60], [1140, 1990], [-60, 1990]]), M.floorD) + fill(cut([[bw[0], bw[3]], [bw[2], bw[3]], [1140, 1500], [1140, 1990], [-60, 1990], [-60, 1500]], 3, 3), M.floor);
    s += clipTo(cut([[-60, -60], [bw[0], bw[1]], [bw[0], bw[3]], [-60, 1480]], 1, 2), wallTop(-60, bw[0], 71, { y1: 1500 }) + fill("M-60,-60H240V1500H-60Z", M.rwallD, 0.5)) + clipTo(cut([[1140, -60], [bw[2], bw[1]], [bw[2], bw[3]], [1140, 1480]], 2, 2), wallTop(bw[2], 1140, 72, { y1: 1500 }) + fill("M840,-60H1140V1500H840Z", M.rwallD, 0.3)) + clipTo(cut([[bw[0], bw[1]], [bw[2], bw[1]], [bw[2], bw[3]], [bw[0], bw[3]]], 4, 2), wallTop(bw[0], bw[2], 73, { y1: 1100 }) + crack(300, 420, 260, 1.4, 8, 4));
    s += form(cut([[-60, -60], [1140, -60], [bw[2], bw[1]], [bw[0], bw[1]]], 5, 2), M.beamD, { w: 5 }); for (let i = 0; i < 4; i++) { const q = [0.02, 0.32, 0.58, 0.8][i], a = [lerp(-60, bw[0], q), lerp(-60, bw[1], q)], b = [lerp(1140, bw[2], q), lerp(-60, bw[1], q)], h = lerp(86, 30, q); s += form(cut([a, b, [b[0], b[1] + h], [a[0], a[1] + h]], i + 6, 3, 90), M.beam, { w: 5.5, inn: fill(cut([[a[0], a[1] + h * 0.7], [b[0], b[1] + h * 0.74], [b[0], b[1] + h + 4], [a[0], a[1] + h + 4]], i + 16, 3), M.beamD) }); }
    // the door stands open behind him: the bright yard
    const d = [372, 470, 708, 1096]; s += fill(cut([[d[0], d[1]], [d[2], d[1]], [d[2], d[3]], [d[0], d[3]]], 7, 1), M.night2) + clipTo(dOf([[d[0], d[1]], [d[2], d[1]], [d[2], d[3]], [d[0], d[3]]]), fill("M360,470H720V880H360Z", mix(M.violet, "#ffffff", 0.35)) + fill(soft([[340, 700], [440, 668], [560, 690], [740, 660], [740, 720], [340, 730]]), M.cloud, 0.9) + fill(soft([[340, 880], [420, 850], [540, 862], [740, 846], [740, 920], [340, 920]]), M.hill) + fill("M350,884H720V1110H350Z", M.earthL) + fill(soft([[340, 940], [500, 925], [740, 946], [740, 1120], [340, 1120]]), M.pathL, 0.8) + palm(640, 886, 170, 2, t) + palm(690, 890, 120, 4, t));
    s += form(cut([[d[0] - 26, d[1] - 26], [d[2] + 28, d[1] - 28], [d[2] + 28, d[1] + 2], [d[0] - 26, d[1] + 2]], 8, 2), M.door, { w: 5 }) + form(cut([[d[0] - 24, d[1]], [d[0] + 4, d[1]], [d[0] + 4, d[3]], [d[0] - 24, d[3]]], 9, 2), M.door, { w: 5, inn: fill(`M${d[0] - 6},400h14v760h-14z`, M.doorL) }) + form(cut([[d[2] - 4, d[1]], [d[2] + 26, d[1]], [d[2] + 26, d[3]], [d[2] - 4, d[3]]], 10, 2), M.door, { w: 5, inn: fill(`M${d[2] - 8},400h14v760h-14z`, M.doorL) });
    s += fill(cut([[d[0], d[3] - 4], [d[2], d[3] - 4], [900, 1700], [180, 1700]], 11, 8, 90), M.floorL, 0.85);
    // Nico's stool side: a bench at each long side
    const bench = (sg) => { const X = (v) => 540 + sg * v; return form(cut([[X(196), 1090], [X(246), 1088], [X(700), 1640], [X(560), 1650]], 12 + sg, 3, 90), M.tableD, { w: 5.5, inn: fill(cut([[X(210), 1090], [X(236), 1090], [X(660), 1640], [X(600), 1640]], 14 + sg, 4, 90), M.table) }); };
    s += bench(-1) + bench(1) + form(cut([[440, 1010], [640, 1008], [640, 1040], [440, 1042]], 15, 2), M.tableD, { w: 5 });
    // mid: the table itself
    const P = (u, v) => { const k = lerp(1, 0.292, v), w = 960 * k; return [540 + (u - 0.5) * w, lerp(ny, fy, Math.pow(v, 0.86))]; }; let g = "";
    for (let i = 0; i < 5; i++) { const a = i / 5, b = (i + 1) / 5; g += fill(dOf([P(a, 0), P(b, 0), P(b, 1), P(a, 1)]), i % 2 ? M.table : mix(M.table, M.tableL, 0.35)) + line(dOf([P(a, 0), P(a, 1)], false), M.tableD, 4); for (let j = 0; j < 4; j++) { const u = a + 0.04 + 0.13 * hash(i * 7 + j), v = 0.7 * hash(i * 5 + j * 3); g += sliver([P(u, v), P(u + jt(j, 0.008), v + 0.1), P(u, v + 0.24)], 5, M.tableD, 0.7, j); } }
    g += fill(cut([P(0.24, 1), P(0.76, 1), P(0.7, 0.3), P(0.62, 0.14), P(0.34, 0.16), P(0.28, 0.34)], 16, 7, 60), M.tableL, 0.75);
    const mid = fill(cut([[40, 1540], [1040, 1540], [1090, 1990], [-10, 1990]], 17, 6), M.floorD, 0.9) + form(cut([[n0 + 60, 1540], [n0 + 130, 1540], [n0 + 122, 1990], [n0 + 70, 1990]], 18, 3), M.tableD, { w: 6 }) + form(cut([[n1 - 130, 1540], [n1 - 60, 1540], [n1 - 70, 1990], [n1 - 122, 1990]], 19, 3), M.tableD, { w: 6 }) + form(cut([P(0, 0), P(0, 1), P(1, 1), P(1, 0)], 20, 2, 110), M.table, { w: 6, inn: g }) + form(cut([[n0, ny], [n1, ny], [n1 - 2, ny + 52], [n0 + 2, ny + 54]], 21, 3, 90), M.tableD, { w: 6, inn: fill(cut([[n0, ny], [n1, ny], [n1, ny + 14], [n0, ny + 16]], 22, 2), M.tableL, 0.8) });
    const pt = { bowlN: [bN.x, bN.y], door: [540, 780] }; V.TABLE.bowls.forEach((b, i) => { pt["bowl" + (i + 1)] = b; });
    return { back: s, mid, front: elbows(t, o), pt };
  },
};
// ---------------------------------------------------------------- the six brothers at the near end: sleeves, elbows, simple hands with spoons; stop 0..1 = everything stops
export function elbows(t = 0, o = {}) {
  const B = V.TABLE.bowls, go = 1 - clamp(o.stop ?? 0), C = [["linen", "linenD"], ["pBrown", "pBrownD"], ["pOchre", "pOchreD"], ["pBlue", "pBlueD"], ["pRed", "pRedD"], ["pBrown", "pBrownD"]];
  // shoulder / elbow / wrist: the back pair first
  const A = [[3, -150, 1330, 96, 1392, -1], [5, 1230, 1330, 984, 1392, 1], [4, 1190, 1560, 838, 1478, 1], [0, -160, 1660, 60, 1560, -1], [2, 1250, 1800, 1010, 1610, 1], [1, 250, 2050, 372, 1700, -1]]; let s = "";
  A.forEach(([b, sx, sy, ex, ey, sd], i) => {
    const [c, cd] = C[b], ph = t * (3.1 + 0.35 * hash(b + 3)) + b * 1.7, up = Math.max(0, Math.sin(ph)) * go, dip = Math.sin(ph * 2) * 6 * go, tx = B[b][0] + sd * 54, ty = B[b][1] - 34, wx = tx + sd * 10 * up, wy = ty - 58 * up + dip, EX = ex, EY = ey - 14 * up, w = 1 + (ey - 1390) / 900, dx = wx - EX, dy = wy - EY, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, sg = ny < 0 ? 1 : -1, N = (u, q) => [EX + dx * u + nx * q * sg, EY + dy * u + ny * q * sg];
    // spoon first, then the hand round it, then the sleeve over the wrist
    const hx = wx, hy = wy, sp = [[hx - sd * 6, hy - 12], [B[b][0] + sd * 12, B[b][1] - 10 - 62 * up + dip]]; s += line(dOf(sp, false), E.ink, 14) + line(dOf(sp, false), M.woodL, 7) + form(ell(sp[1][0], sp[1][1], 17, 10, b, 9), M.woodL, { w: 4 });
    s += form(soft([N(0.8, 24 * w), N(0.94, 30 * w), N(1.08, 27 * w), N(1.17, 14 * w), N(1.18, -6 * w), N(1.1, -20 * w), N(0.95, -24 * w), N(0.8, -20 * w)]), M.skin, { w: 6, inn: fill(soft([N(0.7, -4 * w), N(1, -6 * w), N(1.25, -4 * w), N(1.25, -40 * w), N(0.7, -40 * w)]), M.skinS) }) + form(soft([N(0.98, 18 * w), N(1.08, 36 * w), N(1.2, 34 * w), N(1.2, 22 * w), N(1.08, 12 * w)]), M.skin, { w: 5 });
    const ux = EX - sx, uy = EY - sy, ul = Math.hypot(ux, uy) || 1, mx = -uy / ul, my = ux / ul, U = (u, q) => [sx + ux * u + mx * q, sy + uy * u + my * q], R = 78 * w, e2 = [EX - (dx / l - ux / ul) * -44 * w, EY + 50 * w];
    const up1 = my < 0 ? 1 : -1;
    s += form(soft([U(-0.2, 128 * up1 * w), U(0.35, 108 * up1 * w), U(0.8, 74 * up1 * w), N(0.25, 52 * w), N(0.6, 40 * w), N(0.86, 34 * w), N(0.9, 2), N(0.86, -34 * w), N(0.5, -48 * w), N(0.08, -62 * w), [EX - dx / l * 58 * w, EY + 46 * w], U(0.72, -92 * up1 * w), U(0.3, -128 * up1 * w), U(-0.2, -150 * up1 * w)], true, 0.5), mix(M[c], M[cd], 0.35), { w: 7, seed: i, inn: fill(soft([U(-0.3, -10), U(0.5, -16 * up1), [EX, EY + 12 * w], N(0.5, -12 * w), N(1, -8 * w), N(1, -80 * w), [EX, EY + 140 * w], U(0.4, -190 * up1 * w), U(-0.3, -190 * up1 * w)]), M[cd]) + [0.12, 0.3, 0.55].map((u, j) => sliver([N(u, 44 * w), N(u + 0.05, 10 * w), N(u - 0.02, -28 * w)], 10 * w, M[cd], 0.9, j)).join("") + fill(soft([N(0.8, 60 * w), N(0.88, 60 * w), N(0.88, -60 * w), N(0.8, -60 * w)]), c === "linen" ? M.linenL : M.stripe, 0.75) });
  });
  return s;
}
export const VIEWS = Object.keys(VW);
export function room(view, t = 0, o = {}) {
  const f = VW[view]; if (!f) throw new Error(`lb room: no view "${view}" (have ${VIEWS.join(", ")})`);
  const r = f(t, o), c = (s) => s ? LB.compact(s, { id: uid("r") }) : ""; return { back: c(r.back), mid: c(r.mid), front: c(r.front), light: c(r.light), at: pts(r.pt) };
}
