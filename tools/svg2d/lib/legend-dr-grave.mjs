// The Deacon of Dark River: THE GRAVE (set B). Director's brief S2, 22 Dec 2026. Typed from key-I4 (open, two pillows of snow), key-I8 (lower left, openAgain).
// ============================== USAGE ==============================
//   import { grave } from "./legend-dr-grave.mjs";      DR.mood(...) FIRST, DR.resetIds() once per frame by the caller.
//   grave(state, st) -> { back, cloth, front, at }   svg strings in frame px (push 0). The grave is drawn in ONE design box (the PORCH one, 860 x 440, centre 520,1700)
//   and mapped onto st.x, st.y (centre) / st.w, st.h (defaults = DP.VIEWS.PORCH.at.grave), so a far grave is simply the same drawing squeezed.
//   state   "open"      I4: pit dug wide for two, plank-dark earth walls with roots + two stones, snow rim, TWO pillows of snow side by side on the floor
//           "closing"   st.u 0..1 (26 f): earth slides in from the edges (u 0..0.55), then snow falls shut over it (0.45..1); u = 1 equals "closed"
//           "closed"    a low wide mound, fresh earth marks in the snow (st.marks 0..1 fades them in, default 1)
//           "lifting"   st.u 0..1: the snow breathes up, cracks into plates, earth shows between them; st.hand 0..1 opens a dark gap at the top (st.handAt {x, y} screen px
//                       default: the top of the mound); the hand itself is drawn by the caller
//           "openAgain" the pit again, ONE pillow pressed (st.pressed 0 | 1 = left | right, default 0): a clear dent of head and shoulders, the other smooth
//           "edge"      the close view for FIST, drawn in screen px (it ignores x, y, w, h): grass-line of snow, the lip at st.edge (default DP.VIEWS.FIST.at.edge 1120),
//                       a pit under it; st.u 0..1 closes it; the red cloth hangs from st.fist {x, y} (the white fist is the caller's, default drifts down with u).
//                       back = lip + pit, cloth = the red coat cloth (go BETWEEN back and the fist), front = earth + snow falling and heaping over everything
//   st.t seconds (crumbs of snow fall from the rim, the heap breathes), st.seed, st.pillows [{ x, y, w, pressed }] screen px overrides.
//   at: { pillows: [{ x, y, w }], hole: { x, y, w, h } (the pit opening), hand: { x, y } (the gap), top: y of the mound top }
// Layers: back = pit, walls, pillows, rim (everything a person standing at the rim hides); front = the near lip of snow at the bottom edge (60 px bleed).
import * as DR from "./legend-dr-look.mjs";
import * as DP from "./legend-dr-plan.mjs";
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
  const band = (p0, p1, out, sd, size = 40, dep = 14) => {   // snow band along the edge p0->p1, hanging scallops toward the pit (the right of travel when sign set)
    const L = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]), nx = (p1[1] - p0[1]) / L * out, ny = -(p1[0] - p0[0]) / L * out;
    const o0 = [p0[0] + nx * 70, p0[1] + ny * 70], o1 = [p1[0] + nx * 70, p1[1] + ny * 70];
    const d = `M${P2(o0)}L${P2(o1)}L${P2(p1)}` + scal(p1[0], p1[1], p0[0], p0[1], size, dep, sd, out > 0 ? -1 : 1) + "Z";
    const crest = `M${P2(o0)}L${P2(o1)}L${n(o1[0] - nx * 34)},${n(o1[1] - ny * 34)}L${n(o0[0] - nx * 34)},${n(o0[1] - ny * 34)}Z`;
    s += `<path d="${d}" fill="${M.snow}"/><path d="${crest}" fill="${M.snowL}" opacity="0"/>`;
    s += `<path d="M${P2(p1)}${scal(p1[0], p1[1], p0[0], p0[1], size, dep, sd, out > 0 ? -1 : 1)}" fill="none" stroke="${E.ink}" stroke-width="5" stroke-linejoin="round" opacity=".85"/>`;
    // shadow of the overhang on the wall
    s += `<path d="M${P2(p1)}${scal(p1[0], p1[1], p0[0], p0[1], size, dep + 7, sd, out > 0 ? -1 : 1)}L${P2(p0)}Z" fill="${M.snowS}" opacity=".0"/>`;
  };
  band(A, B, 1, seed + 1, 44, 16);
  band(A, LF, -1, seed + 2, 40, 14);
  band(B, RF, 1, seed + 3, 40, 14);
  // heaps along the three lips: chains of overlapping drifts so the rim is lumpy, not a ruler
  const chain = (p0, p1, k, sd, w, h, off) => { for (let i = 0; i <= k; i++) { const q = i / k, x = lerp(p0[0], p1[0], q) + off[0] + J(sd + i, 10), y = lerp(p0[1], p1[1], q) + off[1] + J(sd + i * 3, 6); s += lump(x, y, w * (0.7 + 0.6 * hash(sd + i * 5)), h * (0.7 + 0.7 * hash(sd + i * 7)), sd + i * 11, {}); } };
  chain([150, 1470], [930, 1470], 6, seed + 20, 150, 36, [0, 0]);
  chain(A, LF, 3, seed + 30, 110, 40, [-46, 4]); chain(B, RF, 3, seed + 40, 120, 42, [48, 4]);
  s += lump(78, 1800, 170, 70, seed + 4) + lump(992, 1790, 190, 80, seed + 5) + lump(1040, 1630, 140, 60, seed + 7);
  return s;
}
// the near lip (front layer): chunky snow across the bottom of the box, bleeding off the frame
function nearLip(seed) {
  let s = ""; const xs = [-30, 150, 340, 520, 720, 900, 1070];
  xs.forEach((x, i) => { s += lump(x, 1946 + J(seed + i, 14), 260 + hash(seed + i * 3) * 80, 78 + hash(seed + i * 7) * 30, seed + i * 11, { shade: M.snowS }); });
  s += `<rect x="-120" y="1960" width="1320" height="140" fill="${M.snow}"/>` + dabs([-60, 1940, 1140, 2000], 18, seed + 50, [M.snowL, M.snowS], 60, 6, 0.4);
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
    const dent = (cx, cy, rx, ry, sd) => { const o = blob(cx, cy, rx, ry, sd, 0.07, 14), i2 = blob(cx + rx * 0.14, cy + ry * 0.2, rx * 0.84, ry * 0.8, sd + 1, 0.07, 14);
      return `<path d="${blob(cx + rx * 0.12, cy + ry * 0.2, rx * 1.06, ry * 1.06, sd, 0.07, 14)}" fill="${M.snowL}"/><path d="${o}" fill="${M.snowD}"/><path d="${i2}" fill="${M.snowS}"/><path d="${blob(cx + rx * 0.2, cy + ry * 0.3, rx * 0.55, ry * 0.5, sd + 2, 0.1, 10)}" fill="${M.snow}" opacity=".7"/>` + ink(o, Math.max(3, w * 0.013), sd, 0.3); };
    s += dent(x, y + h * 0.2, w * 0.33, h * 0.17, seed + 8) + dent(x, y - h * 0.2, w * 0.15, h * 0.3, seed + 7);
  }
  s += `</g>` + ink(d, 4.2, seed, 0.3);
  return s;
}
const crumbs = (t, seed) => { let s = ""; for (let i = 0; i < 9; i++) { const ph = ((t * 0.35 + hash(seed + i * 3)) % 1), x = lerp(260, 820, hash(seed + i * 5)), y = 1480 + ph * 300, r = 3 + hash(seed + i) * 4;
  s += `<ellipse cx="${n(x + J(seed + i, 14) * ph)}" cy="${n(y)}" rx="${n(r)}" ry="${n(r * 0.8)}" fill="${M.snowL}" opacity="${n(1 - ph)}"/>`; } return s; };

// ---------- the closed mound
const MOUND = (lift = 0, br = 0) => { const top = 1500 - lift * 40 - br * 4; return Array.from({ length: 13 }, (_, i) => { const a = Math.PI - i / 12 * Math.PI, sn = Math.sin(a); return [540 + Math.cos(a) * 515, 1905 - Math.pow(sn, 0.62) * (1905 - top) + (i && i < 12 ? J(i * 3.1, 4) : 0)]; }); };
function mound(seed, lift = 0, br = 0, marksA = 1, plates = 0, gap = 0, gapAt = [560, 1548]) {
  const pts = MOUND(lift, br), d = smoothPath(pts, true, 0.5), id = uid("mo"); let s = `<path d="${d}" fill="${M.snowS}"/><clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">`;
  s += `<path d="${smoothPath(pts.map((p) => [p[0] - 6, p[1] - 12]), true, 0.5)}" fill="${M.snow}"/>`;
  s += `<path d="${smoothPath(pts.map((p) => [lerp(540, p[0], 0.7) - 18, 1500 + (p[1] - 1500) * 0.55]), true, 0.5)}" fill="${M.snowL}" opacity=".9"/>`;
  s += patches([24, 1500, 1060, 1900], [M.snowS, M.snowL, M.snowS], seed + 2, 6, 0.22) + `</g>`;
  if (marksA > 0) {   // fresh earth marks in the snow: scattered clods, a smeared spade scrape, dark crumbs
    s += `<g opacity="${n(marksA)}">`;
    for (let i = 0; i < 12; i++) { const x = lerp(160, 920, hash(seed + i * 5)), y = lerp(1640, 1860, hash(seed + i * 7 + 1)) - (1 - Math.abs(x - 540) / 380) * 30, r = 10 + hash(seed + i * 3) * 24;
      s += `<path d="${blob(x, y, r * 1.4, r * 0.7, seed + i, 0.25, 9)}" fill="${M.earth}"/><path d="${blob(x - r * 0.3, y - r * 0.2, r * 0.8, r * 0.3, seed + i + 2, 0.25, 8)}" fill="${M.earthL}" opacity=".7"/>` + ink(blob(x, y, r * 1.4, r * 0.7, seed + i, 0.25, 9), 2.8, seed + i, 0.3); }
    s += `<path d="M180,1760 C340,1730 520,1790 760,1750" fill="none" stroke="${M.earth}" stroke-width="16" stroke-linecap="round" opacity=".55"/>`;
    s += dabs([120, 1650, 960, 1880], 30, seed + 60, [M.earthD, M.earth], 24, 5, 0.6) + `</g>`;
  }
  s += ink(d, 4.6, seed, 0.3);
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
    s += `<g transform="translate(${n(lx)},${n(ly)}) rotate(${n(rot)} ${n(cx)} ${n(cy)})"><path d="${dp}" transform="translate(4,7)" fill="${M.earthD}" opacity="${n(Math.min(1, cr * 2) * 0.8)}"/><clipPath id="${pid}"><path d="${dp}"/></clipPath><path d="${dp}" fill="${M.snow}"/><g clip-path="url(#${pid})"><path d="${poly(pts.map((v) => [cx + (v[0] - cx) * 0.8 - 9, cy + (v[1] - cy) * 0.7 - 11]))}" fill="${M.snowL}" opacity=".9"/><path d="${poly(pts.map((v) => [cx + (v[0] - cx) * 0.9 + 12, cy + (v[1] - cy) * 0.5 + 24]))}" fill="${M.snowS}" opacity=".5"/></g><path d="${dp}" fill="none" stroke="${E.ink}" stroke-width="${n(2.6 + cr * 1.2)}" stroke-linejoin="round" opacity="${n(0.45 + cr * 0.4)}"/></g>`; });
  s += `</g>` + ink(dd, 4.6, seed, 0.3);
  return s + (hand > 0 ? gapShape(seed, hand, gapAt) : "");
}
function gapShape(seed, hand, gapAt) {
  let s = "";
  if (hand > 0) { const gw = 26 + hand * 60, gh = 16 + hand * 40, [gx, gy] = gapAt, N = 11, pts = Array.from({ length: N }, (_, i) => { const a = i / N * Math.PI * 2, rr = 0.7 + 0.5 * hash(seed + i * 7) + (i % 2) * 0.25; return [gx + Math.cos(a) * gw * rr, gy + Math.sin(a) * gh * rr]; });
    s += `<path d="${poly(pts.map((p) => [gx + (p[0] - gx) * 1.3, gy + (p[1] - gy) * 1.35 + 6]))}" fill="${M.snowL}" stroke="${E.ink}" stroke-width="4" stroke-linejoin="round"/><path d="${poly(pts)}" fill="${M.earthD}" stroke="${E.ink}" stroke-width="5" stroke-linejoin="round"/><path d="${poly(pts.map((p) => [gx + (p[0] - gx) * 0.62, gy + (p[1] - gy) * 0.62 + 4]))}" fill="#0c0a18" opacity=".9"/>`;
    for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2 + 0.4; s += `<path d="${blob(gx + Math.cos(a) * (gw * 1.5 + 6), gy + Math.sin(a) * (gh * 1.5 + 4), 10 + hash(seed + i) * 6, 6, seed + i, 0.3, 7)}" fill="${i % 2 ? M.snowL : M.earth}" stroke="${E.ink}" stroke-width="2.4"/>`; } }
  return s;
}

// ---------- the close view for FIST (screen px)
function edgeView(st) {
  const u = clamp(st.u ?? 0), t = st.t ?? 0, seed = st.seed ?? 31, e = st.edge ?? DP.VIEWS.FIST.at.edge, e2 = DP.ease(u);
  const fist = st.fist ?? { x: 540, y: 1040 + e2 * 330 };
  let back = "", front = "", cloth = "";
  // the pit under the lip: the far wall (earth, plank-dark), roots, depth
  const pitD = `M-60,${e} L1140,${e} L1140,1980 L-60,1980Z`;
  back += `<path d="${pitD}" fill="${M.earthD}"/><clipPath id="ed0"><path d="${pitD}"/></clipPath><g clip-path="url(#ed0)">`;
  back += `<path d="M-60,${e} L1140,${e} L1140,${e + 420} L-60,${e + 420}Z" fill="${M.earth}"/>` + streaks([-60, e, 1140, e + 440], 40, seed, M.earthD, 0.6, 30) + streaks([-60, e, 1140, e + 420], 18, seed + 2, M.earthL, 0.3, 18);
  back += `<path d="M-60,${e + 330} L1140,${e + 330} L1140,1980 L-60,1980Z" fill="${M.earthD}"/><path d="M-60,${e + 300} C300,${e + 360} 700,${e + 340} 1140,${e + 300} L1140,${e + 360} L-60,${e + 380}Z" fill="${M.earthD}" opacity=".7"/>`;
  back += dabs([-60, e + 40, 1140, e + 700], 30, seed + 5, [M.earthL, M.earthD], 60, 8, 0.3) + `</g>`;
  for (let i = 0; i < 9; i++) back += root(lerp(40, 1040, (i + hash(seed + i)) / 9.5), e + 6, 60 + hash(seed + i * 3) * 110, J(seed + i * 7, 30), seed + i * 5, 10 + hash(seed + i) * 5);
  back += `<ellipse cx="170" cy="${e + 190}" rx="48" ry="30" fill="${M.tarL}" stroke="${E.ink}" stroke-width="4"/><ellipse cx="900" cy="${e + 120}" rx="40" ry="26" fill="${M.tarL}" stroke="${E.ink}" stroke-width="4"/>`;
  // the lip: a thick snow cornice with a scalloped hanging edge
  const lip = `M-60,${e - 150} L1140,${e - 150} L1140,${e}` + scal(1140, e, -60, e, 62, 34, seed + 9, -1) + "Z";
  back += `<path d="${lip}" fill="${M.snow}"/><path d="M-60,${e - 150} L1140,${e - 150} L1140,${e - 90} C800,${e - 70} 300,${e - 110} -60,${e - 80}Z" fill="${M.snowL}" opacity=".85"/>`;
  back += `<path d="M1140,${e}${scal(1140, e, -60, e, 62, 34, seed + 9, -1)}" fill="none" stroke="${E.ink}" stroke-width="7" stroke-linejoin="round"/>`;
  back += `<path d="M-60,${e + 6}${scal(-60, e + 6, 1140, e + 6, 62, 26, seed + 9, 1)}L1140,${e + 60} L-60,${e + 60}Z" fill="${M.earthD}" opacity=".0"/>`;
  // the red cloth: a folded band from the fist down into the pit, fur edge on the right, zigzag border, sways a little
  const sw = Math.sin(t * 2.2) * 9, x0 = fist.x, y0 = fist.y, len = 720;
  // a piece of the coat gathered in the fist: narrow at the knuckles, flaring to the hem; fur on the hem, zigzag above it, folds running from the fist
  const sx = (q) => sw * q * q * 1.4 - 92 * Math.pow(q, 1.5), Lw = (q) => 36 + 120 * Math.pow(q, 0.85), Rw = (q) => 30 + 170 * Math.pow(q, 0.85);
  const L = [], R = []; for (let i = 0; i <= 8; i++) { const q = i / 8, wv = Math.sin(q * 5 + 1) * 10 * q; L.push([x0 - Lw(q) + sx(q) + wv, y0 + q * len]); if (i <= 6) R.push([x0 + Rw(q * 0.78) + sx(q * 0.78) - wv * 0.7, y0 + q * 0.78 * len]); }
  const body = [...L, ...R.reverse()], cd = smoothPath(body, true, 0.4), cid = uid("cl");
  cloth += `<clipPath id="${cid}"><path d="${cd}"/></clipPath><path d="${cd}" fill="${M.coat}"/><g clip-path="url(#${cid})">`;
  for (const [k, w1, col, op] of [[-0.55, 46, M.coatD, 0.8], [-0.05, 30, M.coatL, 0.6], [0.4, 50, M.coatD, 0.7], [0.75, 24, M.coatL, 0.5]]) { const pts = Array.from({ length: 6 }, (_, i) => { const q = i / 5; return [x0 + k * (Lw(q) * 0.9) + sx(q), y0 + q * len * (k > 0.3 ? 0.8 : 1)]; }); cloth += `<path d="${taper(pts, 6, w1, 18, seed + k * 10)}" fill="${col}" opacity="${op}"/>`; }
  for (let i = 0; i < 2; i++) { const yy = y0 + len * (0.58 + i * 0.1); cloth += `<path d="M${n(x0 - 300)},${n(yy)} ` + Array.from({ length: 22 }, (_, j) => `l16,${j % 2 ? 22 : -22}`).join(" ") + `" fill="none" stroke="${M.coatPat}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" opacity=".8" transform="translate(${n(sx(0.7))},0)"/>`; }
  cloth += `</g>` + ink(cd, 7, seed, 0.3);
  const fp = []; for (let i = 0; i <= 14; i++) { const q = i / 14, qq = 1 - q * 0.22; fp.push([lerp(x0 - Lw(1) + sx(1) + 34, x0 + Rw(0.78) + sx(0.78) - 30, q), y0 + len * qq - 34 + Math.sin(i * 1.6) * 8]); }
  cloth += `<path d="${taper(fp, 46, 46, 8, seed + 4)}" fill="${M.fur}" stroke="${E.ink}" stroke-width="5" stroke-linejoin="round"/>` + fp.filter((_, i) => i % 2).map((p, i) => `<ellipse cx="${n(p[0])}" cy="${n(p[1] + J(seed + i, 7))}" rx="9" ry="4.4" fill="${M.furDot}" transform="rotate(${n(J(seed + i * 3, 25))} ${n(p[0])} ${n(p[1])})"/>`).join("");
  // front: earth + snow falling then heaping over the pit, the lip collapses forward
  const heapY = lerp(1990, e + 40, DP.ease(clamp((u - 0.1) / 0.9)));
  if (u > 0.02) {
    const hp = [[-60, 1990]]; for (let i = 0; i <= 12; i++) { const x = -60 + i * 100, k = Math.sin(i * 1.3 + seed) * 22 + J(seed + i * 3, 14); hp.push([x, heapY + k + (i % 3) * 8 - Math.abs(i - 6) * 3]); } hp.push([1140, 1990]);
    const earthMix = clamp(u * 1.8), snowA = clamp((u - 0.45) * 2.4);
    front += `<path d="${smoothPath(hp, true, 0.5)}" fill="${M.earthD}"/><path d="${smoothPath(hp.map((p, i) => i && i < hp.length - 1 ? [p[0], p[1] - 14 * earthMix] : p), true, 0.5)}" fill="${M.earth}"/>`;
    for (let i = 0; i < 16; i++) { const x = lerp(0, 1080, hash(seed + i * 3)), y = heapY + 30 + hash(seed + i * 5) * 260, r = 14 + hash(seed + i * 7) * 28; front += `<path d="${blob(x, y, r * 1.5, r, seed + i, 0.25, 8)}" fill="${i % 3 ? M.earth : M.earthL}" stroke="${E.ink}" stroke-width="3.4" opacity="${n(earthMix)}"/>`; }
    if (snowA > 0) { const sy = heapY - 20 * snowA; front += `<g opacity="${n(Math.min(1, snowA * 1.4))}">` + [0, 1, 2, 3, 4, 5, 6].map((i) => lump(i * 190 - 40, sy + 70 + J(seed + i, 20), 270, 90 + hash(seed + i) * 40, seed + i * 7)).join("") + `</g>`; }
  }
  // falling clods and flakes in front of everything
  const fall = u > 0 && u < 1 ? 1 : 0.0;
  for (let i = 0; i < 26; i++) { const ph = (t * 0.9 + hash(seed + i * 3)) % 1, x = lerp(60, 1020, hash(seed + i * 5)) + J(seed + i, 30) * ph, y = e - 90 + ph * (heapY - e + 220), r = 4 + hash(seed + i * 7) * 9, sn = hash(seed + i * 11) > 0.45;
    if (fall) front += `<path d="${blob(x, y, r * 1.2, r, seed + i, 0.3, 7)}" fill="${sn ? M.snowL : M.earthL}" stroke="${E.ink}" stroke-width="2.4" opacity="${n(Math.min(1, Math.sin(ph * Math.PI) * 2))}"/>`; }
  return { back, cloth, front, at: { lip: e, fist } };
}

export function grave(state = "open", st = {}) {
  if (state === "edge") return edgeView(st);
  const seed = st.seed ?? 11, t = st.t ?? 0, f = frame(st), u = clamp(st.u ?? 0);
  let pil = st.pillows ? st.pillows.map((p) => { const [x, y] = f.to(p); return { x, y, w: p.w / f.sx, pressed: p.pressed }; }) : PILLOW.map((p) => ({ ...p }));
  const handAt = st.handAt ? f.to(st.handAt) : [560, 1548];
  const at = { pillows: pil.map((p) => ({ x: f.g.x + (p.x - D0.x) * f.sx, y: f.g.y + (p.y - D0.y) * f.sy, w: p.w * f.sx })), hole: { x: f.g.x, y: f.g.y - 40 * f.sy, w: 850 * f.sx, h: 400 * f.sy }, hand: { x: f.g.x + (handAt[0] - D0.x) * f.sx, y: f.g.y + (handAt[1] - D0.y) * f.sy }, top: f.g.y + (1500 - D0.y) * f.sy };
  const pits = (pressed) => pit(seed) + pil.map((p, i) => pillow(p.x, p.y, p.w, seed + 20 + i * 5, pressed === i || p.pressed ? 1 : 0)).join("") + rim(seed + 50) + crumbs(t, seed + 70);
  let b = "";
  if (state === "open") b = pits(-1);
  else if (state === "openAgain") b = pits(st.pressed ?? 0);
  else if (state === "closed") b = mound(seed, 0, Math.sin(t * 1.5) * 0.2, st.marks ?? 1).s;
  else if (state === "lifting") b = liftState(seed, u, clamp(st.hand ?? 0), t, handAt);
  else if (state === "closing") {
    const id = uid("cg"), pitPoly = poly([A, B, RF, CR, CL, LF]), earthE = DP.ease(clamp(u / 0.55)), snowS = DP.ease(clamp((u - 0.45) / 0.55));
    b = pits(-1) + `<clipPath id="${id}"><path d="${pitPoly}"/></clipPath><g clip-path="url(#${id})">`;
    if (earthE > 0) for (const sd of [-1, 1]) {   // earth wedges slide in from both edges, ragged leading edge, clods on top
      const x0 = sd < 0 ? -20 : 1060, xe = lerp(x0, 540 - sd * 30, earthE), pts = [[x0, 1480], [xe, 1480], [xe + sd * -20, 1580], [xe + sd * 24, 1660], [xe - sd * 16, 1740], [xe + sd * 20, 1820], [xe, 1992], [x0, 1992]];
      b += `<path d="${poly(pts)}" fill="${M.earthD}"/><path d="${poly(pts.map((p, i) => [p[0] + (i > 0 && i < 7 ? sd * 14 : 0), p[1] - (i > 0 && i < 7 ? 10 : 0)]).slice(0, 8))}" fill="${M.earth}" opacity=".85"/>`;
      for (let i = 0; i < 9; i++) b += `<path d="${blob(xe + sd * (-i * 24) + J(seed + i * 3, 18), 1540 + i * 52 + J(seed + i, 12), 22 + hash(seed + i) * 14, 14 + hash(seed + i * 3) * 8, seed + i + 90, 0.25, 8)}" fill="${i % 2 ? M.earthL : M.earth}" stroke="${E.ink}" stroke-width="3" opacity="${n(Math.min(1, earthE * 4))}"/>`; }
    b += `</g>`;
    if (snowS > 0) {   // snow falls shut: the closed mound, revealed top down behind a ragged edge, flakes falling in front of it
      const cid = uid("cs"), ey = lerp(1440, 1990, snowS), edge = [[-60, 1400], [1140, 1400], [1140, ey]]; for (let i = 12; i >= 0; i--) edge.push([i * 90 - 30, ey + J(seed + i * 5, 36) + (i % 2) * 22]);
      b += `<clipPath id="${cid}"><path d="${poly(edge)}"/></clipPath><g clip-path="url(#${cid})">${mound(seed + 2, 0, 0, 0).s}</g>`;
      if (snowS > 0.85) b += `<g opacity="${n((snowS - 0.85) / 0.15)}">${mound(seed + 2, 0, 0, 1).s}</g>`;
      for (let i = 0; i < 20; i++) { const x = lerp(160, 940, hash(seed + i * 3)), y = lerp(1400, ey, hash(seed + i * 5)) + 8; b += `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(4 + hash(seed + i) * 6)}" ry="${n(3 + hash(seed + i * 7) * 4)}" fill="${M.snowL}" stroke="${E.ink}" stroke-width="2"/>`; }
    }
  } else throw new Error(`grave: no state "${state}" (open closing closed lifting openAgain edge)`);
  const front = state === "open" || state === "openAgain" || state === "closing" ? nearLip(seed + 90) : "";
  return { back: `<g transform="${f.tf}">${b}</g>`, cloth: "", front: front ? `<g transform="${f.tf}">${front}</g>` : "", at };
}
