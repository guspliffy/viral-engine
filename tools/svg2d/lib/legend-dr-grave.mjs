// The Deacon of Dark River: THE GRAVE (set B). Director's brief S2, 22 Dec 2026. Typed from key-I4 (open, two pillows of snow), key-I8 (lower left, openAgain).
// ============================== USAGE ==============================
//   import { grave } from "./legend-dr-grave.mjs";      DR.mood(...) FIRST, DR.resetIds() once per frame by the caller.
//   grave(state, st) -> { back, cloth, front, at }   svg strings in frame px (push 0). The grave is drawn in ONE design box (the PORCH one, 860 x 440, centre 520,1700)
//   and mapped onto st.x, st.y (centre) / st.w, st.h (defaults = DP.VIEWS.PORCH.at.grave), so a far grave is simply the same drawing squeezed.
//   state   "open"      I4: pit dug wide for two, plank-dark earth walls with roots + two stones, snow rim, TWO pillows of snow side by side on the floor
//           "closing"   st.u 0..1 (26 f): earth breaks from the rims in streams of clods and climbs as a slope from both sides (u 0..0.55), then snow falls shut over it (0.45..1); u = 1 equals "closed"
//           "closed"    a low wide mound, fresh earth marks in the snow (st.marks 0..1 fades them in, default 1)
//           "lifting"   st.u 0..1: the snow breathes up, cracks into plates, earth shows between them; st.hand 0..1 opens a dark gap at the top (st.handAt {x, y} screen px
//                       default: the top of the mound); the hand itself is drawn by the caller
//           "openAgain" the pit again, ONE pillow pressed (st.pressed 0 | 1 = left | right, default 0): a clear dent of head and shoulders, the other smooth
//           "edge"      the close view for FIST, drawn in screen px (it ignores x, y, w, h): the INSIDE of the dark earth wall, snow rim at y 330, roots, stones (L1);
//                       st.u 0..1: streams + a slope of clods (0..0.72), then snow shuts over it (0.58..1); its top ends at st.edge (default DP.VIEWS.FIST.at.edge 1120).
//                       back = wall + rim; cloth = "" (the red cloth is CAST/dr-coat.mjs); [cloth + fist go HERE]; front = earth + snow over everything. at.fist = the default path of the fist (y 1040 -> 1370)
//   st.t seconds (crumbs of snow fall from the rim, the heap breathes), st.seed, st.pillows [{ x, y, w, pressed }] screen px overrides.
//   at: { pillows: [{ x, y, w }], hole: { x, y, w, h } (the pit opening), hand: { x, y } (the gap), top: y of the mound top }
// Layers: back = pit, walls, pillows, rim (everything a person standing at the rim hides); front = the near lip of snow at the bottom edge (60 px bleed).
import * as DR from "./legend-dr-look.mjs";
import * as DP from "./legend-dr-plan.mjs";
import { driftEl, tones } from "./legend-dr-ground.mjs";
const { M, E, hash, n, lerp, clamp, ink, patches, dabs, smoothPath, taper, uid, mix } = DR;
// ---------- shared small helpers (the yard imports them too)
const PI_ = Math.PI;
export const J = (s, a = 1) => (hash(s) * 2 - 1) * a;
export const P2 = (p) => `${n(p[0])},${n(p[1])}`;
export const poly = (pts) => "M" + pts.map(P2).join("L") + "Z";
export const blobPts = (cx, cy, rx, ry, seed, amp = 0.12, N = 14, rot = 0) => Array.from({ length: N }, (_, i) => { const a = i / N * Math.PI * 2 + rot, r = 1 + J(seed + i * 13.7, amp); return [cx + Math.cos(a) * rx * r, cy + Math.sin(a) * ry * r]; });
export const blob = (cx, cy, rx, ry, seed, amp, N, rot) => smoothPath(blobPts(cx, cy, rx, ry, seed, amp, N, rot), true, 0.5);
// scalloped fringe along a line (path continues, no M): arcs bulge to the right of the travel direction when sign = 1
export function scal(x0, y0, x1, y1, size, depth, seed, sign = 1) {
  const L = Math.hypot(x1 - x0, y1 - y0) || 1, k = Math.max(1, Math.round(L / size)), nx = -(y1 - y0) / L * sign, ny = (x1 - x0) / L * sign; let d = "";
  for (let i = 0; i < k; i++) { const a = (i + 0.5) / k, b = (i + 1) / k, mx = lerp(x0, x1, a), my = lerp(y0, y1, a), q = hash(seed + i * 3.1), bu = depth * (0.55 + 0.9 * q);
    d += `Q${n(mx + nx * bu * 2)},${n(my + ny * bu * 2)} ${n(lerp(x0, x1, b))},${n(lerp(y0, y1, b))}`; }
  return d;
}
// one heap of snow sitting on y = by (L1, key-I8): lit top, a shaded underside with soft scallops between them; no ink unless o.ink is given
export function lump(cx, by, w, h, seed, o = {}) {
  const N = 9, top = Array.from({ length: N }, (_, i) => { const q = i / (N - 1), a = PI_ - q * PI_, s = Math.sin(a) ** 0.7; return [cx + Math.cos(a) * w / 2 * (1 + (i && i < N - 1 ? J(seed + i * 7.3, 0.04) : 0)), by - s * h * (1 + (i && i < N - 1 ? J(seed + i * 5.9, 0.1) : 0))]; });
  const k = Math.max(3, Math.min(7, Math.round(w / Math.max(16, h * 0.62)))), foot = []; for (let i = k; i >= 0; i--) foot.push([cx + (i / k - 0.5) * w, by]);
  const arcs = (y, dep, x0, x1, sd) => { let d = ""; for (let i = k; i > 0; i--) { const a = lerp(x0, x1, i / k), b = lerp(x0, x1, (i - 1) / k), yy = y(b); d += `Q${n((a + b) / 2 + J(sd + i, w * 0.03))},${n(Math.max(y(a), yy) + dep * (0.7 + 0.8 * hash(sd + i * 3)))} ${n(b)},${n(i === 1 ? top[0][1] : yy)}`; } return d; };
  const x0 = top[0][0], x1 = top[N - 1][0], T_ = smoothPath(top, false, 0.5), d = T_ + arcs(() => by + h * 0.02, h * 0.3, x0, x1, seed + 40) + "Z", mid = (x) => { const q = Math.abs((x - cx) / (w / 2)); return by - h * (0.42 + J(seed + Math.round(x), 0.07)) * (1 - q * q); };
  let s = `<path d="${d}" fill="${o.shade ?? mix(M.snowS, M.snow, 0.08)}"/><path d="${T_}${arcs(mid, h * 0.24, x0, x1, seed + 60)}Z" fill="${o.light ?? mix(M.snow, M.snowL, 0.55)}"/>`;
  if (o.dark) s += `<path d="${blob(cx + w * 0.3, by - h * 0.12, w * 0.2, h * 0.2, seed + 3, 0.2, 7)}" fill="${o.dark}" opacity=".35"/>`;
  if (o.ink) s += `<path d="${d}" fill="none" stroke="${E.ink}" stroke-width="${n(o.ink)}" stroke-linejoin="round" opacity="${o.inkA ?? 0.9}"/>`;
  return s;
}
// a hanging-earth / wall tone: fill + vertical streaks of the plank-dark earth (clip to a polygon first)
function streaks(box, count, seed, col, a, wmax = 22) {
  const [x0, y0, x1, y1] = box; let s = "";
  for (let i = 0; i < count; i++) { const x = lerp(x0, x1, hash(seed + i * 3.3)), w = 6 + wmax * hash(seed + i * 4.1), l = (y1 - y0) * (0.35 + 0.65 * hash(seed + i * 5.7)), y = lerp(y0, y1 - l, hash(seed + i * 6.9)), d = J(seed + i, 5);
    s += `<path d="M${n(x)},${n(y)} q${n(d)},${n(l / 2)} ${n(d * 0.4)},${n(l)} l${n(w)},0 q${n(-d * 0.6)},${n(-l / 2)} ${n(-d * 0.3)},${n(-l)}Z" fill="${col}" opacity="${n(a * (0.6 + 0.6 * hash(seed + i * 8.3)))}"/>`; }
  return s;
}
const root = (x, y, len, lean, seed, w = 9) => { const pts = [[x, y], [x + lean * 0.3, y + len * 0.4], [x + lean * 0.8 + J(seed, 6), y + len * 0.75], [x + lean + J(seed + 1, 6), y + len]]; const d = taper(pts, w, 1.5, 2, seed);
  return `<path d="${d}" fill="${M.earthL}"/>` + ink(d, 2.4, seed, 0.3); };

// ---------- falling earth (L1): a stream of crumbs that breaks from the rim, a slope of clods that grows; used by "closing" and "edge"
const clod = (x, y, r, seed, col, lit) => { const pts = blobPts(x, y, r * 1.2, r * 0.9, seed, 0.26, 8), d = r > 13 ? smoothPath(pts, true, 0.28) : poly(pts); return `<path d="${d}" fill="${col}"/><path d="${poly([pts[4], pts[5], pts[6], [x + r * 0.2, y - r * 0.2], [x - r * 0.5, y]])}" fill="${lit}" opacity=".75"/>` + (r > 13 ? `<path d="${d}" fill="none" stroke="${E.ink}" stroke-width="${n(Math.min(4, 1.6 + r * 0.07))}" stroke-linejoin="round" opacity=".8"/>` : ""); };
function stream(x, y0, y1, w, a, t, seed, k = 1) {   // it breaks from the rim as a short ragged tongue, then falls apart into clods, crumbs and dust that spread on the way down
  if (a <= 0.02 || y1 - y0 < 20) return ""; const L = y1 - y0, H = Math.min(L * 0.42, 260 * k), cx = (v) => x + J(seed, 20) * v * k, ed = (sg) => Array.from({ length: 6 }, (_, i) => { const v = i / 5, b = (t * 1.7 + hash(seed + i * 3 + sg)) % 1; return [cx(v) + sg * w * a * (0.75 - 0.55 * v + 0.3 * (b - 0.5)) + J(seed + i * 5 + sg, w * 0.12), y0 - 6 + H * v * (i === 5 ? 0.85 + 0.3 * b : 1)]; });
  const veil = [[x - w * 0.3, y0 + 70 * k], [x + w * 0.3, y0 + 70 * k], [cx(1) + w * 1.5, y1], [cx(1) - w * 1.4, y1]]; let s = `<path d="${smoothPath(veil, true, 0.2)}" fill="${M.earthL}" opacity="${n(0.2 * a)}"/>`;
  s += `<path d="${poly([...ed(-1), ...ed(1).reverse()])}" fill="${M.earth}"/><path d="${poly([...ed(-1).map((p) => [p[0] + w * 0.12, p[1]]).slice(0, 5), ...ed(-1).map((p) => [p[0] + w * 0.4 * a, p[1]]).slice(0, 5).reverse()])}" fill="${M.earthL}" opacity=".6"/>`;
  const N = Math.round(26 * Math.min(1.3, L / 700 + 0.5)); for (let i = 0; i < N; i++) { const v = (t * (1.15 + 0.6 * hash(seed + i)) + hash(seed + i * 3)) % 1, vv = v * v * 0.6 + v * 0.4, sp = J(seed + i * 5, 1) * w * (0.25 + 1.15 * vv), big = Math.pow(hash(seed + i * 7), 2.4); s += clod(cx(vv) + sp, y0 + L * vv, (3 + 17 * big) * k * (0.4 + 0.6 * a), seed + i, i % 3 ? M.earth : M.earthL, i % 2 ? M.earthL : mix(M.earthL, M.snowS, 0.18)); }
  return s;
}
// the slope: high at the sides, low in the middle, u 0..1 fills it; surf(x) gives its edge
const slope = (xl, xr, yLow, yHigh, u, seed, rough = 14) => (x) => { const d = 1 - Math.abs(x - (xl + xr) / 2) / ((xr - xl) / 2), f = DP.ease(clamp(u * 1.85 - Math.max(0, d) * 0.85)); return lerp(yLow, yHigh, f) + (J(seed + Math.round(x / 38), rough) + Math.sin(x * 0.021 + seed) * rough * 1.2) * Math.min(1, f * 5); };
function heap(surf, xl, xr, yLow, u, seed, k = 1) {
  if (u <= 0.01) return ""; const X = []; for (let x = xl; x <= xr; x += 38 * k) X.push([x, surf(x)]); const body = `L${xr},${yLow + 60}L${xl},${yLow + 60}Z`, id = uid("hp"), d = "M" + X.map(P2).join("L") + body;
  let s = `<path d="${d}" fill="${M.earth}"/><clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})"><path d="${"M" + X.map((p, i) => `${n(p[0])},${n(p[1] + (46 + 40 * hash(seed + i)) * k)}`).join("L") + body}" fill="${mix(M.earthD, M.earth, 0.3)}"/><path d="${"M" + X.map((p, i) => `${n(p[0])},${n(p[1] + (150 + 70 * hash(seed + i * 3)) * k)}`).join("L") + body}" fill="${mix(M.earthD, M.earth, 0.12)}"/></g>`;
  for (let i = 0; i < 88; i++) { const x = lerp(xl, xr, hash(seed + i * 3)), v = hash(seed + i * 5), y = surf(x) + (v < 0.3 ? J(seed + i, 8) * k : 16 * k + (v - 0.3) / 0.7 * Math.min(560 * k, yLow - surf(x))), r = (5 + 24 * Math.pow(hash(seed + i * 7), 2)) * k; if (y > yLow - 6) continue; s += clod(x, y, r, seed + i, v < 0.4 ? M.earthL : mix(M.earth, M.earthL, 0.25), v < 0.4 ? mix(M.earthL, M.snowS, 0.2) : mix(M.earthL, M.earth, 0.3)); }
  return s;
}
// ---------- the design box (PORCH frame, key-I4 x 1.602 + 140)
const D0 = { x: 520, y: 1700, w: 860, h: 440 };
const A = [237, 1486], B = [842, 1486], FL = [264, 1632], FR = [833, 1632], LF = [24, 1752], RF = [1025, 1750], CL = [141, 1992], CR = [942, 1992];
const PILLOW = [{ x: 400, y: 1598, w: 270 }, { x: 680, y: 1598, w: 270 }];
const frame = (st) => { const g = { ...DP.VIEWS.PORCH.at.grave, ...st }, sx = g.w / D0.w, sy = g.h / D0.h; return { sx, sy, g, tf: `translate(${n(g.x - D0.x * sx)},${n(g.y - D0.y * sy)}) scale(${n(sx)},${n(sy)})`, to: (p) => [(p.x - g.x) / sx + D0.x, (p.y - g.y) / sy + D0.y] }; };

function pit(seed) {
  const id = uid("pw"); let s = "";
  const back = [A, B, FR, FL], left = [A, FL, CL, LF], right = [B, RF, CR, FR], floor = [FL, FR, CR, CL];
  // floor: nearly black violet, a faint lighter patch where the moon reaches
  s += `<path d="${poly(floor)}" fill="${mix(M.earthD, M.earth, 0.5)}"/><clipPath id="${id}f"><path d="${poly(floor)}"/></clipPath><g clip-path="url(#${id}f)">${patches([141, 1632, 942, 1992], [M.earth, M.earthD, M.earthL], seed + 1, 5, 0.22)}${dabs([141, 1650, 942, 1980], 14, seed + 2, [M.earthL, M.earthD], 46, 7, 0.3)}</g>`;
  // back wall
  s += `<path d="${poly(back)}" fill="${M.earth}"/><clipPath id="${id}b"><path d="${poly(back)}"/></clipPath><g clip-path="url(#${id}b)">${streaks([237, 1486, 842, 1640], 14, seed + 3, M.earthD, 0.55, 20)}${streaks([237, 1486, 842, 1640], 6, seed + 4, M.earthL, 0.3, 14)}<rect x="230" y="1590" width="620" height="60" fill="${M.earthD}" opacity=".45"/></g>`;
  // left wall (moon side, lighter) and right wall (darker)
  s += `<path d="${poly(left)}" fill="${mix(M.earthL, M.earth, 0.3)}"/><clipPath id="${id}l"><path d="${poly(left)}"/></clipPath><g clip-path="url(#${id}l)">${streaks([20, 1486, 270, 1992], 10, seed + 5, M.earth, 0.5, 24)}${streaks([20, 1486, 270, 1992], 5, seed + 6, M.earthD, 0.4, 14)}</g>`;
  s += `<path d="${poly(right)}" fill="${M.earth}"/><clipPath id="${id}r"><path d="${poly(right)}"/></clipPath><g clip-path="url(#${id}r)">${streaks([830, 1486, 1030, 1992], 10, seed + 8, M.earthD, 0.65, 24)}${streaks([830, 1486, 1030, 1992], 4, seed + 9, M.earthL, 0.22, 14)}</g>`;
  s += `<path d="${poly(back)} ${poly(left)} ${poly(right)}" fill="none" stroke="${E.ink}" stroke-width="5" stroke-linejoin="round" opacity=".7"/>` + ink(`M${P2(A)}L${P2(FL)}L${P2(CL)}M${P2(B)}L${P2(FR)}L${P2(CR)}M${P2(FL)}L${P2(FR)}`, 5, seed, 0.3);
  // two stones in the walls, roots from the rim
  const stone = (cx, cy, rx, ry, sd) => `<path d="${blob(cx, cy, rx, ry, sd, 0.14, 10)}" fill="${M.tarL}"/><path d="${blob(cx - rx * 0.2, cy - ry * 0.25, rx * 0.6, ry * 0.5, sd + 2, 0.15, 9)}" fill="${M.birchL}" opacity=".55"/>` + ink(blob(cx, cy, rx, ry, sd, 0.14, 10), 3.4, sd, 0.3);
  s += stone(198, 1700, 34, 24, seed + 11) + stone(742, 1570, 40, 26, seed + 12);
  for (let i = 0; i < 7; i++) { const x = lerp(280, 800, (i + 0.4 + hash(seed + i * 9) * 0.5) / 7.2); s += root(x, 1488, 40 + hash(seed + i * 3) * 70, J(seed + i * 7, 26), seed + i * 5, 8 + hash(seed + i) * 4); }
  s += root(60, 1790, 70, 22, seed + 40, 8) + root(150, 1590, 60, 30, seed + 41, 8) + root(930, 1700, 80, -26, seed + 42, 8);
  // a deep shade under the back rim
  s += `<path d="M${P2(A)}L${P2(B)}L${P2(FR)}L${n(FR[0] - 6)},1530 L${n(FL[0] + 6)},1530 L${P2(FL)}Z" fill="${M.earthD}" opacity=".5"/>`;
  return s;
}
// the snow rim: scalloped cornice over the back wall and the two slanted sides, + chunky heaps
function rim(seed, o = {}) {
  let s = "";
  // the snow lies over the edge: an uneven overhang (shaded underside, lit top), its outer edge melts into the field
  const band = (p0, p1, out, sd) => { const L = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]), ux = (p1[0] - p0[0]) / L, uy = (p1[1] - p0[1]) / L, nx = uy * out, ny = -ux * out, at = (d, h) => [p0[0] + ux * d + nx * h, p0[1] + uy * d + ny * h];
    const outer = Array.from({ length: 9 }, (_, i) => at(L * (i / 8 * 1.12 - 0.06), (i % 8 ? 30 + 26 * hash(sd + i * 3) : 2))), hang = (k) => { let d = L * 1.04, r = `L${P2(at(d, 0))}`, i = 0; while (d > -L * 0.04) { const w = 34 + 78 * hash(sd + i * 7), dp = (10 + 24 * hash(sd + i * 5)) * k, e = Math.max(-L * 0.04, d - w); r += `Q${P2(at(d - w * 0.25, -dp * 1.5))} ${P2(at((d + e) / 2 - w * 0.12, -dp * 0.8))}Q${P2(at(e + w * 0.12, -dp * 0.5))} ${P2(at(e, i % 2 ? -3 : -7 * k))}`; d = e; i++; if (e <= -L * 0.04) break; } return r; };
    const top = smoothPath(outer, false, 0.5); s += `<path d="${top}${hang(1)}Z" fill="${M.earthD}" transform="translate(0,9)" opacity=".75"/><path d="${top}${hang(1)}Z" fill="${mix(M.snowS, M.snow, 0.1)}"/><path d="${top}${hang(0.3)}Z" fill="${mix(M.snow, M.snowL, 0.35)}"/>`; };
  band(A, LF, -1, seed + 2); band(B, RF, 1, seed + 3); band(A, B, 1, seed + 1);
  // heaps on the three lips: few, long, of very different size
  const chain = (p0, p1, k, sd, w, h, off) => { for (let i = 0; i <= k; i++) { const q = i / k, x = lerp(p0[0], p1[0], q) + off[0] + J(sd + i, 24), y = lerp(p0[1], p1[1], q) + off[1] + J(sd + i * 3, 8); s += lump(x, y, w * (0.6 + 0.9 * hash(sd + i * 5)), h * (0.6 + 0.8 * hash(sd + i * 7)), sd + i * 11); } };
  chain([190, 1474], [890, 1474], 3, seed + 20, 220, 32, [0, 0]);
  chain(A, LF, 2, seed + 30, 170, 50, [-62, 10]); chain(B, RF, 2, seed + 40, 180, 52, [62, 10]);
  s += lump(78, 1800, 170, 70, seed + 4) + lump(992, 1790, 190, 80, seed + 5) + lump(1040, 1630, 140, 60, seed + 7);
  return s;
}
// the near lip (front layer): chunky snow across the bottom of the box, bleeding off the frame
function nearLip(seed) {   // one long near drift with a soft uneven edge; it melts into the field below (no ruler edge on the small graves)
  const X = Array.from({ length: 15 }, (_, i) => -150 + i * 96), top = X.map((x, i) => [x, 1938 + (i % 14 ? J(seed + i * 3, 13) - (i % 3 ? 0 : 10) : 34)]), bot = X.map((x, i) => [x, i % 14 ? 2010 + 34 * Math.sin(i / 14 * Math.PI) + J(seed + i * 5, 12) : 1974]).reverse(), T0 = smoothPath(top, false, 0.5);
  let s = `<path d="${T0}${smoothPath(bot, false, 0.5).replace("M", "L")}Z" fill="${mix(M.snowS, M.snow, 0.25)}"/><path d="${T0}${smoothPath(top.map((p, i) => [p[0], p[1] + (i % 14 ? 16 + 26 * hash(seed + i * 7) : 0)]).reverse(), false, 0.5).replace("M", "L")}Z" fill="${mix(M.snow, M.snowL, 0.4)}"/>`;
  for (const [x, w, h] of [[120, 300, 44], [560, 220, 30], [905, 340, 50]]) s += lump(x + J(seed + x, 30), 1956, w, h, seed + x);
  return s;
}
// a pillow of snow lying on the floor against the back wall; pressed = a dent of a head and shoulders
function pillow(x, y, w, seed, pressed = 0) {
  const h = w * 0.34, id = uid("pi");
  const pts = [[x - w / 2, y + h * 0.2], [x - w * 0.46, y - h * 0.3], [x - w * 0.3, y - h * 0.62], [x - w * 0.05, y - h * 0.74], [x + w * 0.22, y - h * 0.66], [x + w * 0.44, y - h * 0.34], [x + w / 2, y + h * 0.18], [x + w * 0.3, y + h * 0.42], [x, y + h * 0.48], [x - w * 0.3, y + h * 0.4]];
  const d = smoothPath(pts, true, 0.55); let s = `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${M.snowS}"/><g clip-path="url(#${id})"><path d="${smoothPath(pts.map((p) => [p[0] - 3, p[1] - h * 0.1]), true, 0.55)}" fill="${M.snow}"/>`;
  s += `<path d="${blob(x - w * 0.12, y - h * 0.4, w * 0.3, h * 0.22, seed, 0.15, 10)}" fill="${M.snowL}"/>`;
  s += patches([x - w / 2, y - h, x + w / 2, y + h * 0.5], [M.snowS, M.snowL], seed + 3, 3, 0.25);
  if (pressed) {   // head dent over a wider shoulder dent: dark crescent on the upper left inside, lit lip on the lower right
    // L1: ONE hollow in the shape of a head and shoulders (seen from its feet), shaded on the upper left inside, lit on its lower right lip
    const bust = (g, dx, dy) => smoothPath([[-0.02, -0.66 - g], [0.085 + g * 0.3, -0.56], [0.115 + g * 0.3, -0.3], [0.075 + g * 0.3, -0.1], [0.2, 0.0 - g * 0.5], [0.33 + g * 0.3, 0.14], [0.34 + g * 0.3, 0.36 + g * 0.5], [0, 0.42 + g * 0.6], [-0.34 - g * 0.3, 0.36 + g * 0.5], [-0.33 - g * 0.3, 0.14], [-0.2, 0.0 - g * 0.5], [-0.075 - g * 0.3, -0.1], [-0.115 - g * 0.3, -0.3], [-0.1 - g * 0.3, -0.56]].map(([a, b]) => [x + a * w + dx, y + b * h + dy]), true, 0.45);
    s += `<path d="${bust(0.1, w * 0.012, h * 0.05)}" fill="${M.snowL}"/><path d="${bust(0, 0, 0)}" fill="${mix(M.snowD, M.snowS, 0.12)}"/><path d="${bust(-0.1, w * 0.014, h * 0.05)}" fill="${mix(M.snowS, M.snowD, 0.25)}"/>`;
  }
  s += `</g>` + ink(d, 4.2, seed, 0.3);
  return s;
}
const crumbs = (t, seed) => { let s = ""; for (let i = 0; i < 9; i++) { const ph = ((t * 0.35 + hash(seed + i * 3)) % 1), x = lerp(260, 820, hash(seed + i * 5)), y = 1480 + ph * 300, r = 3 + hash(seed + i) * 4;
  s += `<ellipse cx="${n(x + J(seed + i, 14) * ph)}" cy="${n(y)}" rx="${n(r)}" ry="${n(r * 0.8)}" fill="${M.snowL}" opacity="${n(1 - ph)}"/>`; } return s; };

// ---------- the closed mound
const MOUND = (lift = 0, br = 0) => { const top = 1500 - lift * 40 - br * 4; return Array.from({ length: 13 }, (_, i) => { const a = Math.PI - i / 12 * Math.PI, sn = Math.sin(a); return [540 + Math.cos(a) * 515, 1905 - Math.pow(sn, 1.45) * (1905 - top) + (i && i < 12 ? J(i * 3.1, 4) : 0)]; }); };
const crestOf = (pts) => smoothPath(pts.slice(1, 12), false, 0.5);
function mound(seed, lift = 0, br = 0, marksA = 1, plates = 0, gap = 0, gapAt = [560, 1548]) {
  const pts = MOUND(lift, br), foot = [[900, 1936], [720, 1950], [540, 1944], [340, 1952], [170, 1934]], d = smoothPath([...pts, ...foot], true, 0.4), id = uid("mo"), T = tones(0); let s = `<path d="${d}" fill="${mix(T.base, T.lit, 0.35)}"/><clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">`;
  s += `<path d="${smoothPath(pts, false, 0.5)}${smoothPath(pts.map((p, i) => [lerp(540, p[0], 0.97) - 10, p[1] + (i % 12 ? 40 + 70 * hash(seed + i * 3) : 0)]).reverse(), false, 0.5).replace("M", "L")}Z" fill="${mix(M.snow, M.snowL, 0.4)}"/>`;
  s += driftEl(330, 1700, 620, 52, seed + 3, { dir: 1, scal: 0.3 }) + driftEl(760, 1780, 560, 48, seed + 8, { dir: -1, scal: 0.3 }) + driftEl(420, 1868, 700, 46, seed + 13, { dir: 1, scal: 0.2 }) + `</g>`;
  if (marksA > 0) {   // fresh earth marks in the snow: scattered clods, a smeared spade scrape, dark crumbs
    s += `<g opacity="${n(marksA)}">`;
    for (let i = 0; i < 12; i++) { const x = lerp(160, 920, hash(seed + i * 5)), y = lerp(1640, 1860, hash(seed + i * 7 + 1)) - (1 - Math.abs(x - 540) / 380) * 30, r = 10 + hash(seed + i * 3) * 24;
      s += `<path d="${blob(x, y, r * 1.4, r * 0.7, seed + i, 0.25, 9)}" fill="${M.earth}"/><path d="${blob(x - r * 0.3, y - r * 0.2, r * 0.8, r * 0.3, seed + i + 2, 0.25, 8)}" fill="${M.earthL}" opacity=".7"/>` + ink(blob(x, y, r * 1.4, r * 0.7, seed + i, 0.25, 9), 2.8, seed + i, 0.3); }
    s += `<path d="M180,1760 C340,1730 520,1790 760,1750" fill="none" stroke="${M.earth}" stroke-width="16" stroke-linecap="round" opacity=".55"/>`;
    s += dabs([120, 1650, 960, 1880], 30, seed + 60, [M.earthD, M.earth], 24, 5, 0.6) + `</g>`;
  }
  s += `<path d="${crestOf(pts)}" fill="none" stroke="${E.ink}" stroke-width="3.4" stroke-linecap="round" opacity=".45"/>`;
  return { s, d };
}
// convex polygon clipped by the half plane nearer to p than to q
const clipNear = (poly0, p, q) => { const mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2, nx = q[0] - p[0], ny = q[1] - p[1], f = (v) => (v[0] - mx) * nx + (v[1] - my) * ny, out = [];
  poly0.forEach((a, i) => { const b = poly0[(i + 1) % poly0.length], fa = f(a), fb = f(b); if (fa <= 0) out.push(a); if ((fa < 0) !== (fb < 0) && fa !== fb) { const k = fa / (fa - fb); out.push([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]); } }); return out; };
function liftState(seed, u, hand, t, gapAt) {
  const br = Math.sin(t * 1.5) * 0.5 + 0.5, lift = clamp(u) + br * 0.05, cr = clamp((u - 0.15) / 0.85), mp = MOUND(lift * 0.5, br * 0.3), dd = smoothPath(mp, true, 0.5), id = uid("lf");
  let s = mound(seed, lift * 0.5, br * 0.3, clamp(1 - u * 1.8)).s;
  if (cr <= 0) return s + (hand > 0 ? gapShape(seed, hand, gapAt) : "");
  s += `<clipPath id="${id}"><path d="${dd}"/></clipPath><g clip-path="url(#${id})" opacity="${n(clamp(cr * 4))}"><path d="${dd}" fill="${M.earth}"/>${patches([24, 1480, 1060, 1900], [M.earthD, M.earthL], seed + 3, 5, 0.4)}${dabs([100, 1560, 980, 1880], 30, seed + 4, [M.earthD, M.earthL], 40, 7, 0.4)}`;
  // the crust cracks into plates: cells of a jittered grid (Voronoi by half planes), each shrunk (the gap shows earth) and pushed away from the gap as u grows
  const seeds = []; for (let r = 0; r < 3; r++) for (let c = 0; c < 5; c++) seeds.push([lerp(130, 950, (c + 0.5) / 5) + J(seed + r * 9 + c, 38), lerp(1560, 1850, (r + 0.5) / 3) + J(seed + r * 7 + c * 3, 24)]);
  seeds.push(gapAt.slice());
  const big = [[-100, 1300], [1180, 1300], [1180, 2000], [-100, 2000]];
  seeds.forEach((p, i) => { let cell = big; seeds.forEach((q, j) => { if (j !== i && cell.length > 2) cell = clipNear(cell, p, q); }); if (cell.length < 3 || i === seeds.length - 1) return;
    const cx = cell.reduce((a, v) => a + v[0], 0) / cell.length, cy = cell.reduce((a, v) => a + v[1], 0) / cell.length, gp = 1.5 + 8 * cr * cr, k = 1 - gp / 60;
    const away = [cx - gapAt[0], cy - gapAt[1]], al = Math.hypot(...away) || 1, push = cr * 14 * (0.5 + hash(seed + i)), lx = away[0] / al * push, ly = away[1] / al * push * 0.5 - cr * 12 * hash(seed + i * 5), rot = J(seed + i * 3, 1) * cr * 6;
    const pts = cell.map((v, j) => [cx + (v[0] - cx) * Math.min(0.97, k), cy + (v[1] - cy) * Math.min(0.97, k)]), dp = poly(pts), pid = uid("pl");
    s += `<g transform="translate(${n(lx)},${n(ly)}) rotate(${n(rot)} ${n(cx)} ${n(cy)})"><path d="${dp}" transform="translate(4,7)" fill="${M.earthD}" opacity="${n(Math.min(1, cr * 2) * 0.8)}"/><clipPath id="${pid}"><path d="${dp}"/></clipPath><path d="${dp}" fill="${mix(M.snowS, M.snow, 0.42)}"/><g clip-path="url(#${pid})"><path d="${poly(pts.map((v) => [cx + (v[0] - cx) * 0.8 - 9, cy + (v[1] - cy) * 0.7 - 11]))}" fill="${mix(M.snow, M.snowL, 0.25)}" opacity=".9"/><path d="${poly(pts.map((v) => [cx + (v[0] - cx) * 0.9 + 12, cy + (v[1] - cy) * 0.5 + 24]))}" fill="${M.snowS}" opacity=".5"/></g><path d="${dp}" fill="none" stroke="${E.ink}" stroke-width="${n(2.6 + cr * 1.2)}" stroke-linejoin="round" opacity="${n(0.3 + cr * 0.3)}"/></g>`; });
  s += `</g><path d="${crestOf(mp)}" fill="none" stroke="${E.ink}" stroke-width="4" stroke-linecap="round" opacity=".6"/>`;
  return s + (hand > 0 ? gapShape(seed, hand, gapAt) : "");
}
function gapShape(seed, hand, gapAt) {
  let s = "";
  if (hand > 0) { const gw = 26 + hand * 60, gh = 16 + hand * 40, [gx, gy] = gapAt, N = 11, pts = Array.from({ length: N }, (_, i) => { const a = i / N * Math.PI * 2, rr = 0.7 + 0.5 * hash(seed + i * 7) + (i % 2) * 0.25; return [gx + Math.cos(a) * gw * rr, gy + Math.sin(a) * gh * rr]; });
    s += `<path d="${poly(pts.map((p) => [gx + (p[0] - gx) * 1.3, gy + (p[1] - gy) * 1.35 + 6]))}" fill="${M.snowL}" stroke="${E.ink}" stroke-width="4" stroke-linejoin="round"/><path d="${poly(pts)}" fill="${M.earthD}" stroke="${E.ink}" stroke-width="5" stroke-linejoin="round"/><path d="${poly(pts.map((p) => [gx + (p[0] - gx) * 0.62, gy + (p[1] - gy) * 0.62 + 4]))}" fill="#0c0a18" opacity=".9"/>`;
    for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2 + 0.4; s += `<path d="${blob(gx + Math.cos(a) * (gw * 1.5 + 6), gy + Math.sin(a) * (gh * 1.5 + 4), 10 + hash(seed + i) * 6, 6, seed + i, 0.3, 7)}" fill="${i % 2 ? M.snowL : M.earth}" stroke="${E.ink}" stroke-width="2.4"/>`; } }
  return s;
}

// ---------- the close view for FIST (screen px, L1): we look at the INSIDE of the dark earth wall: snow rim at y 330, roots, stones; the fist (caller) sinks in front of it, earth pours, then snow closes over at st.edge
function edgeView(st) {
  const u = clamp(st.u ?? 0), t = st.t ?? 0, seed = st.seed ?? 31, e = st.edge ?? DP.VIEWS.FIST.at.edge, e2 = DP.ease(u), RY = 330, id = uid("ed"), gid = uid("eg");
  const fist = st.fist ?? { x: 540, y: 1040 + e2 * 330 };
  let back = `<linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${mix(M.earth, M.earthL, 0.4)}"/><stop offset=".45" stop-color="${M.earth}"/><stop offset="1" stop-color="${M.earthD}"/></linearGradient><clipPath id="${id}"><rect x="-70" y="${RY}" width="1220" height="1660"/></clipPath><g clip-path="url(#${id})"><rect x="-70" y="${RY}" width="1220" height="1660" fill="url(#${gid})"/>`;
  back += streaks([-60, RY, 1140, 1500], 26, seed, M.earthD, 0.5, 40) + streaks([-60, RY, 1140, 1300], 14, seed + 2, M.earthL, 0.3, 24);
  for (let i = 0; i < 5; i++) { const y = RY + 190 + i * 230, X = Array.from({ length: 8 }, (_, k) => [-80 + k * 178, y + J(seed + i * 9 + k, 26)]); back += `<path d="${smoothPath(X, false, 0.5)}${smoothPath(X.slice().reverse().map((p, k) => [p[0], p[1] + 14 + 40 * hash(seed + i * 5 + k)]), false, 0.5).replace("M", "L")}Z" fill="${i % 2 ? M.earthL : M.earthD}" opacity=".3"/>`; }   // layers of soil
  for (let i = 0; i < 46; i++) { const x = lerp(-40, 1120, hash(seed + i * 3)), y = lerp(RY + 60, 1800, hash(seed + i * 5)); if (Math.abs(x - 540) < 230 && y > 760 && y < 1400) continue; back += clod(x, y, 6 + 20 * Math.pow(hash(seed + i * 7), 2), seed + i, mix(M.earth, M.earthD, 0.4), mix(M.earthL, M.earth, 0.3)); }
  for (const [x, y, rx, ry] of [[150, 1010, 78, 50], [965, 760, 62, 42], [900, 1390, 92, 58], [300, 620, 40, 26]]) back += `<path d="${blob(x + 5, y + 12, rx * 1.08, ry * 1.1, seed + x, 0.1, 10)}" fill="${M.earthD}"/><path d="${blob(x, y, rx, ry, seed + x, 0.1, 10)}" fill="${M.tarL}"/><path d="${blob(x - rx * 0.16, y - ry * 0.3, rx * 0.68, ry * 0.48, seed + x + 2, 0.12, 9)}" fill="${M.birchL}" opacity=".6"/>` + ink(blob(x, y, rx, ry, seed + x, 0.1, 10), 5, seed + x, 0.3);
  // roots: thick ones hang from the rim and curl away from the middle, each with side roots and hairs
  const rt = (x, len, lean, w, sd) => { const P = [[x, RY - 6], [x + lean * 0.15 + J(sd, 14), RY + len * 0.28], [x + lean * 0.5 + J(sd + 1, 20), RY + len * 0.55], [x + lean * 0.8, RY + len * 0.8], [x + lean * 1.15, RY + len]], d = taper(P, w, 2, 4, sd), C = mix(M.earthL, M.cross, 0.4); let r = "", h = "";
    for (let k = 1; k < 4; k++) for (const sg of [-1, 1]) { if (hash(sd + k * 5 + sg) < 0.25) continue; const q = P[k], l = len * (0.16 + 0.16 * hash(sd + k * 7 + sg)); r += taper([q, [q[0] + sg * l * 0.45, q[1] + l * 0.35], [q[0] + sg * l * 0.62, q[1] + l * 0.95]], w * 0.42, 1.4, 2, sd + k); h += `M${P2([q[0] + sg * l * 0.45, q[1] + l * 0.35])}q${n(sg * 26)},${n(8)} ${n(sg * 40)},${n(34)}`; }
    return `<path d="${r}" fill="${C}" stroke="${E.ink}" stroke-width="4" stroke-linejoin="round"/><path d="${h}" fill="none" stroke="${C}" stroke-width="3" stroke-linecap="round"/><path d="${d}" fill="${C}"/>` + ink(d, 5, sd, 0.3) + `<path d="${taper(P.map((p) => [p[0] - w * 0.2, p[1]]), w * 0.26, 1, 2, sd + 5)}" fill="${mix(M.earthL, M.snowS, 0.35)}" opacity=".7"/>`; };
  for (const [x, len, lean, w, sd] of [[60, 760, 60, 34, 1], [215, 520, -90, 26, 2], [345, 330, 50, 18, 3], [520, 210, -30, 13, 4], [665, 300, 60, 17, 5], [800, 560, 80, 28, 6], [985, 900, -40, 36, 7], [1080, 430, -50, 20, 8]]) back += rt(x, len, lean, w, seed + sd * 11);
  back += `<path d="M-70,${RY} H1150 V${RY + 70} C800,${RY + 120} 300,${RY + 90} -70,${RY + 130}Z" fill="${M.earthD}" opacity=".6"/></g>`;
  // earth: streams behind the fist (back) and in front of it (front), a slope of clods that climbs from both sides, then snow over it
  const surf = slope(-80, 1160, 2000, e + 34, clamp(u / 0.72), seed, 18), run = (a, b) => clamp((u - a) / 0.08) * clamp((b - u) / 0.12); let front = "";
  for (const [x, w, a, b, sd] of [[190, 64, 0.02, 0.8, 1], [420, 40, 0.12, 0.72, 2], [700, 48, 0.06, 0.76, 3], [905, 72, 0.0, 0.84, 4]]) back += stream(x, RY + 20, Math.min(1990, surf(x) + 40), w, run(a, b), t, seed + sd * 17, 1.3);
  // the snow rim up there: lit top, shaded overhang
  const X = Array.from({ length: 15 }, (_, i) => -90 + i * 92), top = smoothPath(X.map((x, i) => [x, RY - 74 + J(seed + i, 13)]), false, 0.5), hang = (k) => { let d = "", x = 1198, i = 0; while (x > -90) { const w = 60 + 120 * hash(seed + i * 7), dp = (22 + 52 * hash(seed + i * 5)) * k; d += `Q${n(x - w * 0.3)},${n(RY + dp * 1.5)} ${n(x - w * 0.62)},${n(RY + dp * 0.8)}Q${n(x - w * 0.88)},${n(RY + dp * 0.4)} ${n(x - w)},${n(RY - 6)}`; x -= w; i++; } return `L1198,${RY}` + d; };
  back += `<path d="${top}${hang(1)}Z" fill="${E.ink}" transform="translate(0,8)" opacity=".7"/><path d="${top}${hang(1)}Z" fill="${mix(M.snowS, M.snow, 0.1)}"/><path d="${top}${hang(0.1)}Z" fill="${mix(M.snow, M.snowL, 0.3)}"/>`;
  front += heap(surf, -80, 1160, 2000, clamp(u / 0.72), seed + 3, 1.7);
  for (const [x, w, a, b, sd] of [[70, 84, 0.1, 0.8, 6], [565, 44, 0.3, 0.7, 7], [1015, 90, 0.04, 0.82, 8]]) front += stream(x, RY + 30, Math.min(1990, surf(x) + 30), w, run(a, b), t + 0.3, seed + sd * 17, 1.7);
  const sn = clamp((u - 0.58) / 0.42), se = DP.ease(sn); if (sn > 0) { // snow slides over the earth from both sides and shuts in the middle
    const cover = (x) => clamp(se * 1.7 - (1 - Math.abs(x - 540) / 620) * 0.7), Y = Array.from({ length: 12 }, (_, i) => -90 + i * 108), tp = Y.map((x, i) => [x, surf(x) - 34 * cover(x) + (cover(x) > 0 ? J(seed + i * 3, 5) : 0)]), lw_ = Y.map((x, i) => [x, surf(x) - 34 * cover(x) + cover(x) * (150 + 70 * hash(seed + i * 7)) + Math.pow(se, 1.8) * 960 * Math.max(clamp(cover(x) * 2), clamp(se * 2.6 - 0.8))]).reverse(), T = smoothPath(tp, false, 0.5), sid = uid("es");
    front += `<path d="${T}${smoothPath(lw_, false, 0.5).replace("M", "L")}Z" fill="${mix(M.snowS, M.snow, 0.15)}"/><path d="${T}${smoothPath(tp.map((p, i) => [p[0], p[1] + cover(p[0]) * (26 + 52 * hash(seed + i * 5))]).reverse(), false, 0.5).replace("M", "L")}Z" fill="${mix(M.snow, M.snowL, 0.35)}"/>`;
    if (se > 0.75) { const a = (se - 0.75) / 0.25; front += `<g opacity="${n(a)}">` + [[250, 1330, 620, 60, 1], [820, 1480, 700, 70, -1], [330, 1680, 780, 80, 1], [900, 1840, 640, 70, -1]].map(([x, y, w, h, d], i) => driftEl(x, y, w, h, seed + i * 9, { dir: d, scal: 0.3 })).join("") + [[430, 1250, 15], [640, 1290, 20], [720, 1230, 11], [500, 1360, 12]].map(([x, y, r], i) => clod(x, y, r, seed + i, M.earth, M.earthL)).join("") + `</g>`; }
    for (let i = 0; i < 26; i++) { const v = (t * 1.3 + hash(seed + i * 3)) % 1, x = lerp(20, 1060, hash(seed + i * 5)), y = lerp(RY, surf(x), v), r = 5 + 10 * hash(seed + i * 9); front += `<path d="${blob(x + J(seed + i, 20) * v, y, r * 1.2, r, seed + i, 0.25, 7)}" fill="${i % 3 ? M.snowL : M.snow}" opacity="${n(Math.sin(sn * Math.PI) ** 0.6)}"/>`; } }
  return { back, cloth: "", front, at: { lip: e, fist } };
}

export function grave(state = "open", st = {}) {
  if (state === "edge") return edgeView(st);
  const seed = st.seed ?? 11, t = st.t ?? 0, f = frame(st), u = clamp(st.u ?? 0);
  let pil = st.pillows ? st.pillows.map((p) => { const [x, y] = f.to(p); return { x, y, w: p.w / f.sx, pressed: p.pressed }; }) : PILLOW.map((p) => ({ ...p }));
  const handAt = st.handAt ? f.to(st.handAt) : [560, 1548];
  const at = { pillows: pil.map((p) => ({ x: f.g.x + (p.x - D0.x) * f.sx, y: f.g.y + (p.y - D0.y) * f.sy, w: p.w * f.sx })), hole: { x: f.g.x, y: f.g.y - 40 * f.sy, w: 850 * f.sx, h: 400 * f.sy }, hand: { x: f.g.x + (handAt[0] - D0.x) * f.sx, y: f.g.y + (handAt[1] - D0.y) * f.sy }, top: f.g.y + (1500 - D0.y) * f.sy };
  const inside = (pressed) => pit(seed) + pil.map((p, i) => pillow(p.x, p.y, p.w, seed + 20 + i * 5, pressed === i || p.pressed ? 1 : 0)).join(""), pits = (pressed) => inside(pressed) + rim(seed + 50) + crumbs(t, seed + 70);
  let b = "";
  if (state === "open") b = pits(-1);
  else if (state === "openAgain") b = pits(st.pressed ?? 0);
  else if (state === "closed") b = mound(seed, 0, Math.sin(t * 1.5) * 0.2, st.marks ?? 1).s;
  else if (state === "lifting") b = liftState(seed, u, clamp(st.hand ?? 0), t, handAt);
  else if (state === "closing") {
    const id = uid("cg"), pitPoly = poly([A, B, RF, CR, CL, LF]), earthE = DP.ease(clamp(u / 0.55)), snowS = DP.ease(clamp((u - 0.45) / 0.55));
    b = `<g opacity="${n(clamp((1 - snowS) / 0.2))}">` + inside(-1) + `<clipPath id="${id}"><path d="${pitPoly}"/></clipPath><g clip-path="url(#${id})">`;
    const surf = slope(-20, 1070, 2000, 1462, earthE, seed + 5, 12);   // L1: streams from the rims, a slope of clods that climbs from both sides
    if (earthE > 0) { const a = clamp(earthE * 8) * clamp((1 - earthE) * 5); for (const [x, y0, w, sd] of [[330, 1486, 40, 1], [540, 1486, 30, 2], [735, 1486, 46, 3]]) b += stream(x, y0, surf(x) + 14, w, a, t, seed + sd * 13, 0.9);
      b += heap(surf, -20, 1070, 2000, earthE, seed + 5, 1.1); for (const [x, y0, w, sd] of [[95, 1650, 60, 4], [170, 1560, 44, 5], [925, 1590, 56, 6], [985, 1690, 50, 7]]) b += stream(x, y0, surf(x) + 14, w, a, t, seed + sd * 13, 1.1); }
    b += `</g>${rim(seed + 50)}</g>`;
    if (snowS > 0) {   // snow falls shut: the closed mound, revealed top down behind a ragged edge, flakes falling in front of it
      const cid = uid("cs"), ey = lerp(1440, 1990, snowS), edge = [[-60, 1400], [1140, 1400], [1140, ey]]; for (let i = 12; i >= 0; i--) edge.push([i * 90 - 30, ey + J(seed + i * 5, 46) + Math.sin(i * 1.7) * 26]);
      b += `<clipPath id="${cid}"><path d="M-60,1400L1140,1400${smoothPath(edge.slice(2), false, 0.5).replace("M", "L")}Z"/></clipPath><g clip-path="url(#${cid})">${mound(seed + 2, 0, 0, 0).s}</g>`;
      if (snowS > 0.85) b += `<g opacity="${n((snowS - 0.85) / 0.15)}">${mound(seed + 2, 0, 0, 1).s}</g>`;
      for (let i = 0; i < 20; i++) { const x = lerp(160, 940, hash(seed + i * 3)), y = lerp(1400, ey, hash(seed + i * 5)) + 8; b += `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(4 + hash(seed + i) * 6)}" ry="${n(3 + hash(seed + i * 7) * 4)}" fill="${M.snowL}" stroke="${E.ink}" stroke-width="2"/>`; }
    }
  } else throw new Error(`grave: no state "${state}" (open closing closed lifting openAgain edge)`);
  const lipA = state === "open" || state === "openAgain" ? 1 : state === "closing" ? clamp((1 - DP.ease(clamp((u - 0.45) / 0.55))) / 0.3) : 0, front = lipA > 0 ? `<g opacity="${n(lipA)}">${nearLip(seed + 90)}</g>` : "";
  return { back: `<g transform="${f.tf}">${b}</g>`, cloth: "", front: front ? `<g transform="${f.tf}">${front}</g>` : "", at };
}
