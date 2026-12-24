// What time is it?: THE BLACK CAR. Long, black, old, rounded; own design: chrome strip, two round lights, yellowed white curtains. No brand, badge or plate. Creative director, 24 Dec 2026.
// ============================== USAGE ==============================
//   import { car, inCar, carSide, carSnowed, snowSlit } from "./legend-bv-car.mjs";      BV.resetIds(); BV.mood(..) first. Screen px. Snow in the air comes from the scene.
//   car(o) -> { inside, glass, body, at: { edge (y of the glass edge), sill, win, handle: [x, y] } }        the big close side of the car (HOOK, GAP, ARM, SQUEEZE, SLEEVE; the frame cuts it)
//     win {x0, y0, x1, y1} the opening = inner edge of the chrome;  open 0..1 (0 shut, 1 the glass is gone);  t;  snow 0..1;  curtains 0..1 (sway);  dials 0..1 (green-yellow light from below);
//     roof [[x, y], ...] the upper line of the roof from the left to where the windscreen pillar begins (BP.VIEWS.HOOK.roof; default: level, 0.27 window heights over the window; null = the roof is off the picture);
//     right = x where the car ends at the right (default from the window)
//     DRAW ORDER: car.inside, DR.face().. / arm().back / hand().back, car.glass, car.body, arm().front / hand().front, falling snow.
//   inCar(o) -> { glass, body, at: { edge } }        from INSIDE (INCAR): win, glassY | open, t, curtains, dials. Order: school set, glass, body (black frame + curtains), his fingers `front`.
//   carSide({ x (middle), y (ground), w = 460..1500, flip = 1 (1 = its nose points to the right, -1 left), t, lights 0..1, curtains 0..1, snow 0..1, roll (px it has rolled: turns the wheels), open 0..1 (his window), beam = true }) -> { svg, at: { win: {x0, y0, x1, y1}, lamp: [x, y], h } }
//   carSnowed({ x, y, w, gap: { x, y, w }, t }) -> svg        a long hill of snow with the car in it, only the slit free (YARDDAY)
//   snowSlit({ x0, x1, y0, y1, t }) -> { back, front }        the slit close (MITTEN): back = black + chrome, then his fingers' back, front = the heavy cushion of snow over it + the snowed door under it, then the fingers' front
import * as BV from "./legend-bv-look.mjs";
import { sp, fill, inkP, brush, f1 } from "./folklore/cast/bv-driver-kit.mjs";
const { mix, clamp, lerp, hash } = BV, INK = BV.INK;
const line = (p, w, col, a = 1, ten = 1) => `<path d="${sp(p, false, ten)}" fill="none" stroke="${col}" stroke-width="${f1(w)}" stroke-linecap="round" stroke-linejoin="round"${a < 1 ? ` opacity="${a}"` : ""}/>`;
// ---------------------------------------------------------------- snow lying on a line (left to right), h thick; the under edge hangs over in soft lobes
function cap(pts, h, seed = 1, { drip = 0.5, w = 4.5, ends = 1 } = {}) {
  const M = BV.M, seg = []; let len = 0; for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push([len, l]); len += l; }
  const at = (d) => { let i = seg.findIndex(([a, l]) => d <= a + l); if (i < 0) i = seg.length - 1; const u = clamp((d - seg[i][0]) / (seg[i][1] || 1)); return [lerp(pts[i][0], pts[i + 1][0], u), lerp(pts[i][1], pts[i + 1][1], u)]; };
  const N = Math.max(5, Math.round(len / (h * 1.5))), up = [], dn = [], md = [], hi = [];
  for (let i = 0; i <= N; i++) { const u = i / N, e = ends ? Math.min(1, Math.sin(Math.PI * clamp(u, 0.02, 0.98)) * 2.6) : 1, [x, y] = at(u * len), a = hash(seed + i * 3.1), b = hash(seed + i * 5.3 + 1); up.push([x, y - h * e * (0.72 + 0.4 * a)]); dn.push([x + h * 0.3 * (b - 0.5), y + h * drip * e * (i % 2 ? 0.15 + 0.3 * b : 0.6 + 0.75 * b)]); md.push([x, y - h * e * (0.05 + 0.24 * b)]); hi.push([x, y - h * e * (0.42 + 0.3 * a)]); }
  const O = up.concat(dn.slice().reverse()), d = sp(O, true, 1), id = BV.uid("s");
  return `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${M.snow}"/><g clip-path="url(#${id})">` + fill(md.concat(dn.slice().reverse().map(([x, y]) => [x, y + h])), M.snowD) + fill(up.map(([x, y]) => [x, y - h]).concat(hi.slice().reverse()), M.snowL) + `</g>` + inkP(d, w, seed);
}
// a yellowed white curtain, gathered by a band; side -1 hangs at the left edge, 1 at the right
function curtain(x, y0, y1, wd, side, sway, t, seed, tie = 0.68) {
  const M = BV.M, H = y1 - y0, sw = (v) => (sway * 0.05 * Math.sin(t * 1.3 + seed) + 0.012 * Math.sin(t * 0.8 + seed * 2)) * wd * v * 5, X = (u) => x - side * u * wd, yt = y0 + H * tie, id = BV.uid("cu");
  const O = [[X(-0.2), y0 - 9], [X(1), y0 - 9], [X(0.98) + sw(0.2), y0 + H * 0.2], [X(0.84) + sw(0.6), y0 + H * 0.44], [X(0.5) + sw(0.3), yt - H * 0.035], [X(0.46) + sw(0.3), yt + H * 0.03], [X(0.62) + sw(0.9), y0 + H * 0.86], [X(0.68) + sw(1.3), y1 + 9], [X(-0.2), y1 + 9]], d = sp(O, true, 0.7);
  let s = `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${M.curt}"/><g clip-path="url(#${id})">`;
  const L = (u, wv = 0) => [[X(u), y0 - 9], [X(u * 0.99) + sw(0.2), y0 + H * 0.22], [X(u * 0.86) + sw(0.6), y0 + H * 0.45], [X(u * 0.48 + 0.02) + sw(0.3), yt]], B = (u) => [[X(u * 0.46 + 0.02) + sw(0.3), yt], [X(u * 0.62) + sw(0.9), y0 + H * 0.86], [X(u * 0.7) + sw(1.3), y1 + 9]];
  for (const [u, w, c, a] of [[0.08, 0.16, "curtD", 1], [0.3, 0.09, "curtD", 0.9], [0.44, 0.1, "curtL", 1], [0.56, 0.08, "curtD", 0.8], [0.72, 0.11, "curtL", 0.9], [0.86, 0.1, "curtD", 0.95]]) s += brush(L(u), wd * w * 0.7, wd * w * 0.35, M[c], a, wd * w * 0.3) + brush(B(u), wd * w * 0.3, wd * w * 0.8, M[c], a, wd * w * 0.2);
  for (const u of [0.2, 0.5, 0.79]) s += brush(L(u), 1, 1.6, INK, 0.75, 1.4) + brush(B(u + 0.06), 1.6, 1, INK, 0.75, 1.4);
  s += fill([[X(-0.3), y1 - H * 0.1], [X(0.2), y1 - H * 0.13], [X(0.45), y1 - H * 0.07], [X(0.9), y1 - H * 0.12], [X(0.9), y1 + 20], [X(-0.3), y1 + 20]], M.curtD, 0.55) + `</g>` + inkP(sp(O.slice(1, 8), false, 0.7), Math.max(2.4, wd * 0.045), seed);
  return s + fill([[X(-0.1), yt - H * 0.045], [X(0.3) + sw(0.3), yt - H * 0.022], [X(0.54) + sw(0.3), yt - H * 0.034], [X(0.52) + sw(0.3), yt + H * 0.022], [X(0.28) + sw(0.3), yt + H * 0.03], [X(-0.1), yt + H * 0.016]], M.curt, 1, 0.7) + inkP(sp([[X(-0.1), yt - H * 0.045], [X(0.3) + sw(0.3), yt - H * 0.022], [X(0.54) + sw(0.3), yt - H * 0.034], [X(0.52) + sw(0.3), yt + H * 0.022], [X(0.28) + sw(0.3), yt + H * 0.03], [X(-0.1), yt + H * 0.016]], false, 0.7), Math.max(2, wd * 0.035), seed + 2);
}
// a rounded, hand-cut opening
const rr = (x0, y0, x1, y1, r) => [[x0 + r, y0], [(x0 + x1) / 2, y0 - r * 0.05], [x1 - r, y0 + 1], [x1 - r * 0.28, y0 + r * 0.3], [x1, y0 + r], [x1 + r * 0.04, (y0 + y1) / 2], [x1 - 1, y1 - r], [x1 - r * 0.3, y1 - r * 0.28], [x1 - r, y1], [(x0 + x1) / 2, y1 + r * 0.05], [x0 + r, y1], [x0 + r * 0.28, y1 - r * 0.3], [x0, y1 - r], [x0 - r * 0.04, (y0 + y1) / 2], [x0 + 1, y0 + r], [x0 + r * 0.3, y0 + r * 0.28]];
const rrp = (x0, y0, x1, y1, r) => `M${f1(x0 + r)} ${f1(y0)}H${f1(x1 - r)}Q${f1(x1)} ${f1(y0)} ${f1(x1)} ${f1(y0 + r)}V${f1(y1 - r)}Q${f1(x1)} ${f1(y1)} ${f1(x1 - r)} ${f1(y1)}H${f1(x0 + r)}Q${f1(x0)} ${f1(y1)} ${f1(x0)} ${f1(y1 - r)}V${f1(y0 + r)}Q${f1(x0)} ${f1(y0)} ${f1(x0 + r)} ${f1(y0)}Z`;
// the chrome round a window: dark, bright, a cut highlight that stops and starts again
function chromeRing(w, q, seed = 3) {
  const M = BV.M, R = (o) => rrp(w.x0 - o, w.y0 - o, w.x1 + o, w.y1 + o, Math.max(4, (34 + o) * q)), r = (o, col, sw, da = "") => `<path d="${R(o * q)}" fill="none" stroke="${col}" stroke-width="${f1(sw * q)}"${da ? ` stroke-dasharray="${da}" stroke-linecap="round"` : ""}/>`;
  return r(12, INK, 32) + r(12, M.chromeD, 21) + r(13.5, M.chrome, 11) + r(16, M.chromeL, 4, [260, 34, 120, 22, 420, 60].map((v) => f1(v * q)).join(" ")) + r(5, M.carDD, 5) + r(24, mix(M.carL, M.car, 0.35), 3, [180, 90, 330, 50].map((v) => f1(v * q)).join(" "));
}
function handleBig(x, y, q) {
  const M = BV.M, P = (l) => l.map(([a, b]) => [x + a * q, y + b * q]);
  return fill(P([[-62, -4], [-30, -26], [34, -28], [62, -8], [54, 22], [6, 34], [-46, 24]]), M.carDD) + brush(P([[-52, 20], [6, 33], [54, 20]]), 2 * q, 2 * q, M.carL, 0.8, 3 * q)
    + fill(P([[-88, -12], [-64, -20], [-44, -13], [10, -13], [66, -20], [78, -11], [72, -2], [14, 8], [-42, 12], [-62, 18], [-84, 10]]), M.chromeD) + fill(P([[-84, -10], [-64, -17], [-46, -9], [14, -9], [66, -16], [70, -9], [14, 1], [-44, 4], [-64, 10], [-82, 4]]), M.chrome) + brush(P([[-40, -6], [16, -6], [60, -12]]), 1, 1, M.chromeL, 1, 6 * q) + brush(P([[-80, -4], [-66, -10], [-56, -4]]), 1, 1, M.chromeL, 1, 5 * q)
    + inkP(sp(P([[-88, -12], [-64, -20], [-44, -13], [10, -13], [66, -20], [78, -11], [72, -2], [14, 8], [-42, 12], [-62, 18], [-84, 10]]), true, 1), 4.2 * q, 5);
}
export function car({ win = { x0: 135, y0: 690, x1: 625, y1: 1235 }, open = 0.16, t = 0, snow = 1, curtains = 0.4, dials = 0.4, roof = undefined, right = null } = {}) {
  const M = BV.M, E = BV.E, { x0, y0, x1, y1 } = win, W = x1 - x0, H = y1 - y0, q = H / 545, e = y0 + H * clamp(open), qr = right === null ? q : (right - x1) / 290;
  // drawn in HOOK's own numbers: L is pinned to the window's left upper corner, R to the right one
  const L = (l) => l.map(([a, b]) => [x0 + (a - 135) * q, y0 + (b - 690) * q]), R = (l) => l.map(([a, b]) => [x1 + (a - 625) * qr, y0 + (b - 690) * q]), Lx = (a) => x0 + (a - 135) * q, Y = (b) => y0 + (b - 690) * q;
  // ---- inside
  const cw = Math.min(W * 0.2, 125 * q), id = BV.uid("w"), wp = rrp(x0 - 6 * q, y0 - 6 * q, x1 + 6 * q, y1 + 6 * q, 34 * q);
  let ins = `<clipPath id="${id}"><path d="${wp}"/></clipPath><path d="${wp}" fill="${M.hole}"/><g clip-path="url(#${id})">`;
  ins += fill([[x0 + W * 0.02, y0 + H * 0.24], [x0 + W * 0.22, y0 + H * 0.17], [x0 + W * 0.26, y0 + H * 0.4], [x0 + W * 0.22, y0 + H * 0.62], [x0, y0 + H * 0.66]], mix(M.glass, M.hole, 0.35)) + brush([[x0 + W * 0.22, y0 + H * 0.17], [x0 + W * 0.26, y0 + H * 0.4], [x0 + W * 0.22, y0 + H * 0.62], [x0, y0 + H * 0.66]], 2, 2, mix(M.chromeD, M.hole, 0.4), 1, 4 * q);   // the window on the far side
  ins += fill([[x0 - 20, y0 + H * 0.74], [x0 + W * 0.2, y0 + H * 0.7], [x0 + W * 0.6, y0 + H * 0.72], [x1 + 20, y0 + H * 0.77], [x1 + 20, y1 + 20], [x0 - 20, y1 + 20]], M.seat, 1, 0.6); for (let i = 0; i < 7; i++) { const x = x0 + W * (0.05 + i * 0.15); ins += brush([[x, y0 + H * 0.73], [x + 8 * q, y0 + H * 0.85], [x - 2 * q, y1 + 9]], 1, 1, M.hole, 0.9, 6 * q); }
  if (dials > 0) ins += fill([[x0 - 9, y1 - H * 0.16], [x0 + W * 0.3, y1 - H * 0.24], [x0 + W * 0.6, y1 - H * 0.2], [x1 + 9, y1 - H * 0.3], [x1 + 9, y1 + 20], [x0 - 9, y1 + 20]], M.dialG, 0.12 * dials, 0.9) + fill([[x0 + W * 0.3, y1 + 9], [x0 + W * 0.5, y1 - H * 0.1], [x0 + W * 0.8, y1 - H * 0.13], [x1 + 9, y1 - H * 0.18], [x1 + 9, y1 + 20]], M.dialG, 0.16 * dials, 0.9);
  ins += curtain(x0 - 3 * q, y0, y1, cw, -1, curtains, t, 2) + curtain(x1 + 3 * q, y0, y1, cw, 1, curtains, t + 1.3, 5) + fill([[x0 - 9, y0 - 9], [x1 + 9, y0 - 9], [x1 + 9, y0 + 16 * q], [x0 + W * 0.5, y0 + 26 * q], [x0 - 9, y0 + 17 * q]], M.hole, 0.75, 0.6) + `</g>`;
  // ---- the pane
  let gl = "";
  if (e < y1 - 2) {
    const gi = BV.uid("g"), gy = (u) => e + (Math.sin(u * 3) * 1.2) * q;
    gl = `<clipPath id="${gi}"><path d="${rrp(x0 - 4 * q, y0 - 4 * q, x1 + 4 * q, y1 + 4 * q, 34 * q)}"/></clipPath><g clip-path="url(#${gi})">` + fill([[x0 - 9, gy(0)], [x1 + 9, gy(1)], [x1 + 9, y1 + 9], [x0 - 9, y1 + 9]], M.glass, 0.46, 0);
    const D = (a, w, al) => fill([[x0 + W * a, e], [x0 + W * (a + w), e], [x0 + W * (a + w) - (y1 - e) * 0.42, y1 + 9], [x0 + W * a - (y1 - e) * 0.46, y1 + 9]], M.glassL, al, 0);
    gl += D(0.42, 0.2, 0.2) + D(0.68, 0.05, 0.24) + D(1.12, 0.24, 0.14) + fill([[x0 - 9, y1 + 9], [x0 - 9, y1 - H * 0.12], [x0 + W * 0.08, y1 - H * 0.05], [x0 + W * 0.3, y1 - H * 0.03], [x0 + W * 0.55, y1 - H * 0.045], [x1 - W * 0.1, y1 - H * 0.03], [x1 + 9, y1 - H * 0.13], [x1 + 9, y1 + 9]], M.snow, 0.5, 1);
    for (let i = 0; i < 9; i++) gl += brush([[x0 + W * hash(i + 3), y1 - H * 0.02], [x0 + W * hash(i + 3) + 12 * q, y1 - H * (0.05 + 0.05 * hash(i))], [x0 + W * hash(i + 3) + 8 * q, y1 - H * (0.09 + 0.08 * hash(i + 1))]], 3 * q, 0.5, M.glassL, 0.5);
    gl += line([[x0 - 9, e + 5 * q], [x1 + 9, e + 5 * q]], 11 * q, INK, 1, 0) + line([[x0 - 9, e + 3.4 * q], [x1 + 9, e + 3.4 * q]], 6 * q, M.glassL, 1, 0) + line([[x0 + W * 0.05, e + 1.6 * q], [x0 + W * 0.46, e + 1.8 * q]], 2.4 * q, E.iceL, 1, 0) + line([[x0 + W * 0.58, e + 1.6 * q], [x0 + W * 0.8, e + 1.8 * q]], 2.4 * q, E.iceL, 1, 0) + `</g>`;
  }
  // ---- the body: one silhouette with the hole in it
  const rf = roof === null ? [[Lx(-400) - 400, -500], [x1 + 60 * q, -500]] : roof ? [[roof[0][0] - 60, roof[0][1] - 5], ...roof] : [...L([[-420, 540], [0, 548], [300, 575]]), ...R([[540, 652], [690, 765]])];
  const RE = [[748, 868], [792, 1010], [812, 1150], [832, 1232], [872, 1330], [900, 1470], [906, 1620], [892, 1760]], xl = Math.min(-60, Lx(-420)), yb = Y(1742);
  const right2 = R(RE), top = sp([...rf, ...right2], false, 0.9), out = `${top}L${f1(right2[7][0])} ${f1(Math.max(yb, right2[7][1]))}L${f1(xl)} ${f1(yb)}L${f1(xl)} ${f1(rf[0][1])}Z`, bi = BV.uid("b"), hole = rrp(x0, y0, x1, y1, 34 * q);
  let b = `<clipPath id="${bi}"><path d="${out}${hole}" clip-rule="evenodd"/></clipPath><path d="${out}${hole}" fill-rule="evenodd" fill="${M.car}"/><g clip-path="url(#${bi})">`;
  const rs = (d) => rf.map(([a, c]) => [a, c + d * q]);   // lines that follow the roof
  if (roof !== null) b += fill([...rs(16), ...R([[730, 868]]), ...R([[700, 860]]), ...rs(52).reverse()], M.carL, 0.55, 0.9) + fill([...rs(30), ...R([[722, 866], [708, 880]]), ...rs(46).reverse()], mix(M.carL, M.chromeL, 0.35), 0.6, 0.9) + line([...rs(66), ...R([[704, 890], [752, 1020], [776, 1160]])], 6 * q, INK) + line([...rs(74), ...R([[696, 892], [744, 1024], [766, 1160]])], 2.2 * q, M.carL, 0.9);
  else b += fill([[xl, y0 - 210 * q], [x1 + 90 * q, y0 - 190 * q], [x1 + 90 * q, y0 - 130 * q], [xl, y0 - 150 * q]], M.carL, 0.4, 0.8);
  // the back window at the left and the little one before the windscreen pillar, both with their curtain
  for (const [w2, sd] of [[{ x0: x0 - 420 * q, y0: Y(716), x1: x0 - 98 * q, y1: Y(1222) }, 1]]) if (w2.x1 > -20) { const c2 = BV.uid("w"), p2 = rrp(w2.x0, w2.y0, w2.x1, w2.y1, 60 * q); b += `<clipPath id="${c2}"><path d="${p2}"/></clipPath><path d="${p2}" fill="${mix(M.glass, M.hole, 0.45)}"/><g clip-path="url(#${c2})">${curtain(w2.x1 + 4, w2.y0, w2.y1, 104 * q, sd, curtains, t + 2, 8)}${fill([[w2.x1 - 170 * q, w2.y0], [w2.x1 - 110 * q, w2.y0], [w2.x1 - 250 * q, w2.y1], [w2.x1 - 330 * q, w2.y1]], M.glassL, 0.26, 0)}${fill([[w2.x1 - 20 * q, w2.y0], [w2.x1 + 20 * q, w2.y0 + 40 * q], [w2.x1, w2.y1], [w2.x1 - 40 * q, w2.y1]], M.glass, 0.4, 0)}</g>` + chromeRing(w2, q, 7); }
  { const T = R([[684, 836], [704, 868], [738, 990], [754, 1120], [748, 1196], [690, 1206], [678, 1180], [676, 1000], [674, 860]]), c3 = BV.uid("w"), p3 = sp(T, true, 0.6); b += `<clipPath id="${c3}"><path d="${p3}"/></clipPath><path d="${p3}" fill="${mix(M.glass, M.hole, 0.4)}"/><g clip-path="url(#${c3})">` + fill(R([[670, 900], [720, 860], [770, 1000], [670, 1120]]), M.glassL, 0.25, 0) + fill(R([[660, 1150], [700, 1180], [770, 1150], [770, 1230], [660, 1230]]), M.snow, 0.7) + `</g><path d="${p3}" fill="none" stroke="${INK}" stroke-width="${f1(15 * q)}"/><path d="${p3}" fill="none" stroke="${M.chrome}" stroke-width="${f1(7 * q)}"/><path d="${p3}" fill="none" stroke="${M.chromeL}" stroke-width="${f1(2.4 * q)}" stroke-dasharray="${f1(150 * q)} ${f1(60 * q)}"/>`; }
  // the door skin: what the snow and the lamp leave on old black paint
  const yB = y1 + 52 * q;   // belt line
  b += fill([[xl, yB + 58 * q], [Lx(120), yB + 40 * q], [x0 + W * 0.7, yB + 34 * q], ...R([[700, 1300], [742, 1330], [690, 1352]]), [x0 + W * 0.5, yB + 74 * q], [Lx(60), yB + 96 * q], [xl, yB + 112 * q]], M.carL, 0.42, 0.9) + fill([[Lx(170), yB + 42 * q], [x0 + W * 0.66, yB + 38 * q], [x0 + W * 0.5, yB + 54 * q], [Lx(190), yB + 60 * q]], M.chromeL, 0.22, 0.9);
  b += fill([[xl, Y(1500)], [Lx(80), Y(1520)], [x0 + W * 0.55, Y(1470)], ...R([[640, 1500], [600, 1640], [560, 1800]]), [xl, Y(1800)]], M.carD, 1, 0.9) + fill([[xl, Y(1620)], [Lx(150), Y(1600)], [x0 + W * 0.6, Y(1622)], ...R([[580, 1660], [560, 1800]]), [xl, Y(1800)]], M.carDD, 0.75, 0.9);
  b += fill([[Lx(230), Y(1560)], [x0 + W * 0.5, Y(1520)], [x0 + W * 0.86, Y(1560)], [x0 + W * 0.9, Y(1700)], [Lx(250), Y(1710)]], M.dialG, 0.055, 1);
  for (let i = 0; i < 9; i++) { const a = x0 - 260 * q + hash(i * 3 + 2) * (W + 420 * q), c = Y(1390 + 260 * hash(i * 5)); b += brush([[a, c], [a + (30 + 60 * hash(i)) * q, c - 5 * q], [a + (90 + 60 * hash(i)) * q, c + 2 * q]], 0.6, 0.6, M.carL, 0.35, 3 * q); }
  for (let i = 0; i < 6; i++) { const a = x0 + W * (0.05 + 0.16 * i), c = Y(1300 + 40 * hash(i)); b += brush([[a, c], [a - 3 * q, c + 60 * q], [a + 2 * q, c + (120 + 60 * hash(i + 2)) * q]], 2 * q, 0.4, M.carL, 0.3); }   // where water ran down
  // seams of the doors: a dark line with a light one beside it
  const seam = (p) => line(p, 8 * q, INK, 1, 0.8) + line(p.map(([a, c]) => [a + 6 * q, c + 1]), 2.4 * q, M.carL, 0.85, 0.8);
  b += seam(L([[84, 620], [80, 900], [86, 1240], [96, 1480], [132, 1640], [150, 1760]])) + seam([...R([[664, 800], [668, 1000], [672, 1230], [664, 1360]]), ...R([[610, 1500], [560, 1640], [548, 1760]])]);
  // belt: chrome strip
  const bl = (d) => [[xl, yB + (8 + d) * q], [x0 - 10 * q, yB + (3 + d) * q], [x1, yB + (d - 3) * q], ...R([[760, 1284 + d]])];
  b += line(bl(0), 21 * q, INK, 1, 0.6) + line(bl(0), 13 * q, M.chromeD, 1, 0.6) + line(bl(-2), 6 * q, M.chrome, 1, 0.6) + `<g stroke-dasharray="${f1(210 * q)} ${f1(70 * q)} ${f1(90 * q)} ${f1(30 * q)}">` + line(bl(-4), 2.6 * q, M.chromeL, 1, 0.6) + `</g>`;
  b += handleBig(x0 + W * 0.2, yB + 82 * q, q) + `</g>`;
  // front fender, a shape of its own with the wheel in it
  const F = R([[548, 1762], [578, 1630], [632, 1492], [704, 1398], [780, 1366], [846, 1392], [890, 1470], [908, 1590], [900, 1762]]), fi = BV.uid("b"), fd = sp(F, true, 0.8);
  b += `<clipPath id="${fi}"><path d="${fd}"/></clipPath><path d="${fd}" fill="${M.car}"/><g clip-path="url(#${fi})">` + fill(R([[590, 1650], [640, 1520], [716, 1424], [786, 1396], [850, 1430], [800, 1424], [724, 1462], [662, 1560], [630, 1680]]), M.carL, 0.8, 0.9) + fill(R([[626, 1600], [664, 1520], [724, 1448], [776, 1426], [736, 1464], [676, 1546]]), mix(M.carL, M.chromeL, 0.5), 0.8, 0.9);
  b += fill(R([[640, 1800], [654, 1650], [716, 1552], [790, 1530], [856, 1580], [880, 1690], [880, 1800]]), INK, 1, 0.9) + fill(R([[668, 1800], [682, 1680], [738, 1596], [796, 1580], [846, 1630], [862, 1720], [862, 1800]]), M.carDD, 1, 0.9) + line(R([[690, 1790], [704, 1690], [748, 1622], [796, 1608], [832, 1650], [842, 1740]]), 3 * q, M.carL, 0.5) + fill(R([[722, 1800], [736, 1706], [776, 1664], [814, 1690], [826, 1800]]), M.chromeD, 1, 0.9) + fill(R([[738, 1800], [748, 1718], [778, 1684], [806, 1712], [812, 1800]]), M.chrome, 1, 0.9) + line(R([[752, 1740], [768, 1704], [788, 1700]]), 4 * q, M.chromeL) + `</g>` + inkP(sp(F.slice(0, 9), false, 0.8), 6.5 * q, 9);
  // running board, the black under the car
  b += fill([[xl, Y(1700)], [x0 + W * 0.6, Y(1700)], ...R([[552, 1704], [548, 1742]]), [xl, Y(1742)]], M.carDD, 1, 0.3) + line([[xl, Y(1698)], ...R([[558, 1700]])], 9 * q, M.chromeD, 1, 0) + line([[xl, Y(1696)], ...R([[552, 1698]])], 3 * q, M.chromeL, 0.8, 0);
  // rim of the outline
  if (roof !== null) b += line(rs(5), 4 * q, E.iceD, 0.8, 0.9);
  b += line(R([[757, 872], [800, 1012], [818, 1148], [836, 1226]]).map(([a, c]) => [a - 14 * q, c]), 3.4 * q, E.ice, 0.55, 0.9) + line(R([[862, 1400], [886, 1470], [897, 1580], [890, 1700]]).map(([a, c]) => [a - 5 * q, c]), 4 * q, E.ice, 0.6, 0.9);
  b += inkP(top, 7 * q, 6) + chromeRing(win, q);
  if (snow > 0) {
    if (roof !== null) b += cap(rf.map(([a, c], i) => [a, c + 4 * q + (i === rf.length - 1 ? -4 * q : 0)]).concat([]), 40 * q * snow, 4, { drip: 0.55, w: 5 * q }) + cap([[x0 - 30 * q, rf[0][1] + 74 * q], [x0 + W * 0.32, rf[0][1] + 92 * q]].map(([a, c]) => [a, c - 0 * q]), 13 * q * snow, 9, { drip: 0.4, w: 3 * q });
    b += cap(R([[752, 1398], [800, 1378], [850, 1402], [884, 1462]]), 30 * q * snow, 12, { drip: 0.8, w: 4.4 * q });
    b += cap([[x0 + W * 0.02, yB - 5 * q], [x0 + W * 0.2, yB - 6 * q], [x0 + W * 0.34, yB - 7 * q]], 17 * q * snow, 15, { drip: 0.5, w: 3.6 * q }) + cap([[x0 + W * 0.74, yB - 9 * q], [x0 + W * 0.98, yB - 10 * q]], 13 * q * snow, 17, { drip: 0.5, w: 3.4 * q }) + cap([[x0 - 300 * q, yB + 2 * q], [x0 - 130 * q, yB]], 15 * q * snow, 19, { w: 3.4 * q });
    b += cap([[x0 + W * 0.2 - 82 * q, yB + 66 * q], [x0 + W * 0.2 - 48 * q, yB + 70 * q], [x0 + W * 0.2 + 20 * q, yB + 71 * q]], 11 * q * snow, 21, { w: 3 * q });
    b += cap([[x0 + 10 * q, y1 + 3 * q], [x0 + W * 0.3, y1 + 4 * q]], 9 * q * snow, 23, { drip: 0.5, w: 2.6 * q }) + cap([[x0 + W * 0.62, y1 + 4 * q], [x1 - 14 * q, y1 + 2 * q]], 11 * q * snow, 25, { drip: 0.5, w: 2.6 * q });
  }
  return { inside: ins, glass: gl, body: b, at: { edge: e, sill: y1, win, handle: [x0 + W * 0.2, yB + 82 * q] } };
}
// ---------------------------------------------------------------- from inside
export function inCar({ win = { x0: 90, y0: 380, x1: 990, y1: 1430 }, glassY = null, open = 0.6, t = 0, curtains = 0.5, dials = 0.7 } = {}) {
  const M = BV.M, E = BV.E, { x0, y0, x1, y1 } = win, W = x1 - x0, H = y1 - y0, e = glassY ?? y0 + H * open, q = H / 1050;
  let gl = "";
  if (e < y1) { const D = (a, w, al) => fill([[x0 + W * a, e], [x0 + W * (a + w), e], [x0 + W * (a + w) - (y1 - e) * 0.42, y1 + 9], [x0 + W * a - (y1 - e) * 0.46, y1 + 9]], M.glassL, al, 0);
    gl = fill([[x0 - 9, e], [x1 + 9, e], [x1 + 9, y1 + 9], [x0 - 9, y1 + 9]], M.glass, 0.3, 0) + D(0.5, 0.16, 0.26) + D(0.72, 0.04, 0.3) + D(1.1, 0.12, 0.2) + fill([[x0 - 9, y1 + 9], [x0 - 9, y1 - 90 * q], [x0 + W * 0.12, y1 - 40 * q], [x0 + W * 0.4, y1 - 26 * q], [x0 + W * 0.7, y1 - 40 * q], [x1 + 9, y1 - 110 * q], [x1 + 9, y1 + 9]], M.snowL, 0.5);
    gl += line([[x0 - 9, e + 7 * q], [x1 + 9, e + 7 * q]], 17 * q, INK, 1, 0) + line([[x0 - 9, e + 5 * q], [x1 + 9, e + 5 * q]], 9 * q, M.glassL, 1, 0) + line([[x0 + W * 0.1, e + 2.5 * q], [x0 + W * 0.44, e + 2.5 * q]], 3.4 * q, E.iceL, 1, 0) + line([[x0 + W * 0.6, e + 2.5 * q], [x0 + W * 0.86, e + 2.5 * q]], 3.4 * q, E.iceL, 1, 0); }
  const hole = rrp(x0, y0, x1, y1, 80 * q), id = BV.uid("b"); let b = "";
  b += curtain(x0 - 6, y0 - 10, y1 + 10, W * 0.21, -1, curtains, t, 2) + curtain(x1 + 6, y0 - 10, y1 + 10, W * 0.21, 1, curtains, t + 1.3, 5);
  b += `<clipPath id="${id}"><path d="M-99 -99H1180V2020H-99Z${hole}" clip-rule="evenodd"/></clipPath><path d="M-99 -99H1180V2020H-99Z${hole}" fill-rule="evenodd" fill="${M.hole}"/><g clip-path="url(#${id})">`;
  // door card: old leather with seams, the window crank, a last trace of light on every edge
  b += fill([[-90, y1 + 70 * q], [300, y1 + 54 * q], [800, y1 + 58 * q], [1180, y1 + 74 * q], [1180, 2020], [-90, 2020]], M.carDD, 1, 0.7) + fill([[-90, y1 + 160 * q], [540, y1 + 138 * q], [1180, y1 + 164 * q], [1180, 2020], [-90, 2020]], M.seat, 0.75, 0.7) + line([[-90, y1 + 160 * q], [540, y1 + 138 * q], [1180, y1 + 164 * q]], 5 * q, INK) + line([[-90, y1 + 172 * q], [540, y1 + 150 * q], [1180, y1 + 176 * q]], 2.5 * q, M.curtD, 0.35);
  for (let i = 0; i < 6; i++) { const x = 60 + i * 200; b += brush([[x, y1 + 165 * q], [x + 12, y1 + 300 * q], [x - 6, 1960]], 2, 2, M.hole, 0.9, 9 * q) + brush([[x + 12, y1 + 180 * q], [x + 24, y1 + 300 * q], [x + 10, 1900]], 1, 1, M.curtD, 0.16, 5 * q); }
  const kx = 735, ky = y1 + 250 * q; b += fill([[kx - 40, ky - 6], [kx - 6, ky - 38], [kx + 34, ky - 10], [kx + 26, ky + 28], [kx - 22, ky + 30]], M.chromeD, 0.9) + line([[kx, ky], [kx - 70, ky + 64], [kx - 118, ky + 84]], 20 * q, INK) + line([[kx, ky], [kx - 70, ky + 64], [kx - 118, ky + 84]], 11 * q, M.chromeD) + line([[kx - 6, ky + 2], [kx - 70, ky + 60]], 3 * q, M.chrome, 0.9) + fill([[kx - 142, ky + 76], [kx - 118, ky + 60], [kx - 94, ky + 84], [kx - 116, ky + 112]], M.carD) + inkP(sp([[kx - 142, ky + 76], [kx - 118, ky + 60], [kx - 94, ky + 84], [kx - 116, ky + 112]], true, 1), 4, 3);
  if (dials > 0) b += fill([[-90, 1720], [240, 1640], [560, 1700], [900, 1600], [1180, 1660], [1180, 2020], [-90, 2020]], M.dialG, 0.06 * dials) + fill([[-90, 1860], [300, 1780], [700, 1830], [1180, 1740], [1180, 2020], [-90, 2020]], M.dialG, 0.09 * dials);
  b += `</g><path d="${rrp(x0 - 13 * q, y0 - 13 * q, x1 + 13 * q, y1 + 13 * q, 92 * q)}" fill="none" stroke="${M.carD}" stroke-width="${f1(26 * q)}"/><path d="${rrp(x0 - 4 * q, y0 - 4 * q, x1 + 4 * q, y1 + 4 * q, 84 * q)}" fill="none" stroke="${INK}" stroke-width="${f1(8 * q)}"/><path d="${rrp(x0 - 11 * q, y0 - 11 * q, x1 + 11 * q, y1 + 11 * q, 90 * q)}" fill="none" stroke="${M.chromeD}" stroke-width="${f1(4 * q)}" stroke-dasharray="${f1(500 * q)} ${f1(200 * q)} ${f1(240 * q)} ${f1(90 * q)}" opacity=".8"/>`;
  return { glass: gl, body: b, at: { edge: e, sill: y1, win } };
}
// ---------------------------------------------------------------- the whole car from the side. Own units: 1000 long, y 0 = ground, nose at the right
export function carSide({ x = 540, y = 1500, w = 1100, flip = 1, t = 0, lights = 0, curtains = 0.4, snow = 1, roll = 0, open = 0.16, beam = true } = {}) {
  const M = BV.M, E = BV.E, s = w / 1000, big = w > 700, lw = Math.max(3.4, 2.4 / s), P = (l) => l; let o = "";
  const bump = Math.sin(roll * 0.021) * 0.7;
  // shadow on the snow, light on the snow
  o += fill([[-505, 6], [-300, -8], [300, -8], [505, 4], [470, 22], [100, 30], [-420, 24]], M.snowDD, 0.85);
  if (beam && lights > 0) o += fill([[478, -138], [1050, -190], [1180, 20], [900, 44], [486, -104]], M.lampL, 0.16 * lights, 0.2) + fill([[480, -130], [860, -120], [900, 20], [640, 24], [486, -110]], M.lampL, 0.2 * lights, 0.2);
  const BODY = [[-496, -62], [-500, -110], [-478, -158], [-430, -186], [-392, -206], [-352, -262], [-300, -300], [-220, -314], [-90, -316], [20, -309], [72, -292], [120, -246], [156, -204], [250, -200], [390, -190], [444, -176], [470, -140], [474, -84], [460, -50], [0, -42], [-420, -46]], id = BV.uid("k"), d = sp(BODY, true, 0.75);
  o += `<g transform="translate(0 ${f1(bump)})"><clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${M.car}"/><g clip-path="url(#${id})">`;
  o += fill([[-520, -120], [-380, -132], [100, -140], [480, -130], [480, -20], [-520, -20]], M.carD, 1, 0.6) + fill([[-520, -86], [0, -92], [480, -84], [480, -20], [-520, -20]], M.carDD, 0.7, 0.6);
  o += fill([[-470, -168], [-380, -192], [-100, -190], [160, -192], [430, -180], [440, -168], [160, -178], [-100, -176], [-380, -176]], M.carL, 0.75, 0.8) + fill([[-330, -280], [-230, -304], [-60, -306], [30, -298], [10, -293], [-220, -294], [-320, -272]], M.carL, 0.8, 0.9) + fill([[180, -196], [300, -194], [420, -184], [300, -186]], M.chromeL, 0.5, 0.8) + `</g>`;
  // side glass: three windows with curtains; the front one is his
  const his = [[-34, -286], [30, -284], [62, -266], [96, -222], [98, -206], [-36, -206]], WN = [[[-326, -262], [-262, -290], [-252, -288], [-252, -206], [-352, -206], [-350, -226]], [[-238, -290], [-140, -294], [-50, -290], [-50, -206], [-238, -206]], his], bb = [-36, -288, 98, -206];
  WN.forEach((p, i) => { const c = BV.uid("k"), q = sp(p, true, 0.35), xs = p.map((v) => v[0]), a = Math.min(...xs), b = Math.max(...xs), e = i === 2 ? lerp(-288, -206, open) : -300;
    o += `<clipPath id="${c}"><path d="${q}"/></clipPath><path d="${q}" fill="${M.hole}"/><g clip-path="url(#${c})">` + (big ? curtain(a, -290, -206, (b - a) * (i === 2 ? 0.24 : 0.42), -1, curtains, t, 2 + i) + curtain(b, -290, -206, (b - a) * (i === 2 ? 0.3 : 0.42), 1, curtains, t, 5 + i) : fill([[a - 4, -296], [a + (b - a) * 0.34, -296], [a + (b - a) * 0.2, -240], [a + (b - a) * 0.3, -200], [a - 4, -200]], M.curt, 1, 0.4) + fill([[b + 4, -296], [b - (b - a) * 0.34, -296], [b - (b - a) * 0.2, -240], [b - (b - a) * 0.3, -200], [b + 4, -200]], M.curtD, 1, 0.4))
      + (e < -207 ? fill([[a - 9, e], [b + 9, e], [b + 9, -200], [a - 9, -200]], M.glass, 0.42, 0) + fill([[lerp(a, b, 0.5), e], [lerp(a, b, 0.7), e], [lerp(a, b, 0.42), -200], [lerp(a, b, 0.2), -200]], M.glassL, 0.4, 0) + (i === 2 ? line([[a - 9, e], [b + 9, e]], 2.4, M.glassL, 1, 0) : "") : "") + `</g><path d="${q}" fill="none" stroke="${INK}" stroke-width="${f1(lw * 1.7)}"/><path d="${q}" fill="none" stroke="${M.chrome}" stroke-width="${f1(lw * 0.8)}"/>`; });
  o += brush([[104, -216], [128, -210], [146, -204]], 2, 2, M.glassL, 0.9, 3) + inkP(d, lw * 1.25, 3);
  for (const l of [[[-246, -300], [-246, -190], [-240, -90], [-226, -52]], [[-43, -304], [-43, -190], [-42, -52]], [[104, -206], [108, -150], [100, -90], [92, -52]], [[166, -198], [176, -160], [172, -120]]]) o += line(l, lw * 0.75, INK, 1, 0.8) + (big ? line(l.map(([a, b]) => [a + 3, b]), lw * 0.35, M.carL, 0.8, 0.8) : "");
  o += line([[-482, -152], [-300, -164], [120, -170], [452, -160]], lw * 1.9, INK, 1, 0.8) + line([[-480, -153], [-300, -165], [120, -171], [450, -161]], lw * 0.95, M.chrome, 1, 0.8) + line([[-300, -166], [-100, -170]], lw * 0.5, M.chromeL) + line([[60, -172], [300, -168]], lw * 0.5, M.chromeL);
  for (const a of [-226, -22]) o += line([[a, -146], [a + 34, -148]], lw * 1.9, INK) + line([[a + 2, -147], [a + 32, -149]], lw, M.chromeL);
  // fenders + wheels
  const wheel = (cx, r) => { let g = `<circle cx="${cx}" cy="${-r}" r="${r}" fill="${INK}"/><circle cx="${cx}" cy="${-r}" r="${f1(r * 0.86)}" fill="${M.carDD}"/><circle cx="${cx}" cy="${-r}" r="${f1(r * 0.62)}" fill="${M.carD}" stroke="${M.chromeD}" stroke-width="${f1(lw * 0.7)}"/>`; g += `<g transform="translate(${cx} ${-r}) rotate(${f1(roll / s / r * 57.3 * flip)})">`; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; g += `<path d="M${f1(Math.cos(a) * r * 0.36)} ${f1(Math.sin(a) * r * 0.36)}L${f1(Math.cos(a) * r * 0.52)} ${f1(Math.sin(a) * r * 0.52)}" stroke="${INK}" stroke-width="${f1(r * 0.1)}" stroke-linecap="round"/>`; } return g + `</g><circle cx="${cx}" cy="${-r}" r="${f1(r * 0.3)}" fill="${M.chrome}" stroke="${INK}" stroke-width="${f1(lw * 0.7)}"/>` + brush([[cx - r * 0.18, -r * 1.02], [cx - r * 0.08, -r * 1.18], [cx + r * 0.1, -r * 1.2]], 1, 1, M.chromeL, 1, r * 0.08); };
  const fend = (p, hl) => { const c = BV.uid("k"), q = sp(p, true, 0.8); return `<clipPath id="${c}"><path d="${q}"/></clipPath><path d="${q}" fill="${M.car}"/><g clip-path="url(#${c})">${fill(hl, M.carL, 0.85, 0.9)}</g>` + inkP(sp(p, false, 0.8), lw, 7); };
  o += wheel(-300, 58) + wheel(330, 58);
  o += fend([[-440, -44], [-436, -92], [-398, -132], [-318, -146], [-236, -122], [-192, -66], [-170, -40], [-226, -40], [-252, -82], [-302, -100], [-350, -80], [-366, -44]], [[-424, -92], [-390, -122], [-316, -136], [-246, -114], [-220, -90], [-254, -106], [-318, -124], [-384, -110], [-410, -80]]);
  o += fend([[152, -42], [186, -78], [232, -136], [306, -170], [392, -172], [452, -146], [486, -100], [482, -46], [398, -42], [384, -82], [332, -102], [278, -82], [256, -42]], [[200, -80], [242, -130], [310, -160], [390, -162], [444, -140], [468, -108], [430, -136], [384, -148], [312, -146], [256, -120], [222, -80]]);
  o += line([[-176, -44], [160, -44]], lw * 3, INK, 1, 0) + line([[-172, -46], [156, -46]], lw * 1.1, M.chromeD, 1, 0) + line([[-150, -47], [40, -47]], lw * 0.5, M.chromeL, 1, 0);
  // bumpers, tail lamp, the round front light
  o += line([[472, -56], [500, -60], [506, -76]], lw * 3.4, INK) + line([[472, -57], [499, -61], [504, -75]], lw * 1.9, M.chrome) + line([[-446, -56], [-500, -60], [-506, -74]], lw * 3.2, INK) + line([[-448, -57], [-499, -61], [-504, -73]], lw * 1.8, M.chrome);
  o += `<ellipse cx="456" cy="-150" rx="22" ry="27" fill="${INK}"/><ellipse cx="459" cy="-150" rx="17" ry="22" fill="${M.chrome}"/><ellipse cx="465" cy="-150" rx="12" ry="18" fill="${mix(M.glass, M.lampL, clamp(lights))}"/>` + brush([[464, -162], [470, -154], [470, -144]], 1, 1, E.white, 0.9, 3) + (lights > 0 ? `<ellipse cx="468" cy="-150" rx="17" ry="25" fill="${M.lamp}" opacity="${f1(3.5 * lights) / 10}"/>` : "");
  o += line([[-312, -296], [-220, -312], [-90, -314], [20, -307], [70, -290], [118, -246]], lw * 0.8, E.iceD, 0.9, 0.8);
  if (snow > 0) o += cap([[-336, -276], [-290, -302], [-200, -314], [-80, -316], [18, -309], [62, -296]], 15 * snow, 4, { drip: 0.6, w: lw * 0.9 }) + cap([[176, -200], [280, -199], [400, -188]], 8 * snow, 6, { w: lw * 0.8 }) + cap([[-470, -164], [-430, -186], [-396, -204]], 9 * snow, 8, { w: lw * 0.8 }) + cap([[286, -168], [380, -172], [430, -158]], 6 * snow, 9, { w: lw * 0.7 }) + cap([[-390, -136], [-316, -146], [-256, -130]], 7 * snow, 11, { w: lw * 0.7 });
  o += `</g>`;
  const X = (a) => x + flip * a * s; return { svg: `<g transform="translate(${f1(x)} ${f1(y)}) scale(${Math.round(s * flip * 1e4) / 1e4} ${Math.round(s * 1e4) / 1e4})">${o}</g>`, at: { win: { x0: Math.min(X(bb[0]), X(bb[2])), y0: y + bb[1] * s, x1: Math.max(X(bb[0]), X(bb[2])), y1: y + bb[3] * s }, edge: y + lerp(-288, -206, open) * s, lamp: [X(465), y - 150 * s], h: 316 * s } };
}
// ---------------------------------------------------------------- 27: under many winters
export function carSnowed({ x = 520, y = 1420, w = 980, gap = null, t = 0 } = {}) {
  const M = BV.M, s = w / 980, g = gap || { x: x - 50 * s, y: y - 230 * s, w: 190 * s }, P = (l) => l.map(([a, b]) => [x + a * s, y + b * s]); let o = "";
  const O = P([[-540, 24], [-506, -60], [-440, -150], [-372, -214], [-300, -300], [-200, -352], [-60, -366], [70, -346], [150, -286], [220, -238], [330, -226], [430, -186], [492, -110], [540, 20], [300, 40], [-300, 42]]), d = sp(O, true, 0.9), id = BV.uid("h");
  o += fill(P([[-570, 34], [-300, 10], [300, 8], [580, 32], [300, 62], [-300, 64]]), M.snowD, 0.8) + `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${M.snow}"/><g clip-path="url(#${id})">`;
  o += fill(P([[-560, -10], [-420, -110], [-300, -170], [-120, -196], [60, -190], [190, -150], [330, -136], [470, -80], [560, 0], [560, 60], [-560, 60]]), M.snowD, 0.75) + fill(P([[-560, 30], [-380, -40], [-180, -76], [40, -70], [240, -46], [420, -30], [560, 20], [560, 70], [-560, 70]]), M.snowDD, 0.6);
  o += fill(P([[-480, -120], [-372, -216], [-296, -304], [-196, -358], [-60, -372], [76, -352], [152, -292], [60, -322], [-70, -336], [-190, -318], [-280, -262], [-360, -180], [-440, -110]]), M.snowL) + fill(P([[212, -242], [330, -232], [432, -190], [480, -130], [400, -176], [310, -204], [230, -212]]), M.snowL);
  for (const l of [[[-250, -270], [-120, -300], [40, -284]], [[-420, -120], [-330, -170], [-260, -184]], [[240, -180], [330, -176], [400, -140]], [[-60, -130], [80, -128], [170, -104]]]) o += brush(P(l), 1, 1, M.snowD, 0.8, 9 * s);
  o += `</g>` + inkP(d, 4.6 * Math.max(0.8, s), 5);
  // the one free place: black, chrome, a lip of ice
  const hw = g.w / 2, hh = g.w * 0.13, S = [[g.x - hw, g.y + hh * 0.6], [g.x - hw * 0.94, g.y - hh * 0.6], [g.x - hw * 0.3, g.y - hh * 1.0], [g.x + hw * 0.4, g.y - hh * 0.86], [g.x + hw * 0.96, g.y - hh * 0.5], [g.x + hw, g.y + hh * 0.7], [g.x + hw * 0.3, g.y + hh * 1.0], [g.x - hw * 0.5, g.y + hh * 1.05]];
  o += fill(S.map(([a, b]) => [g.x + (a - g.x) * 1.1, g.y + (b - g.y) * 1.5 - 1]), M.snowDD) + fill(S, M.hole) + line([[g.x - hw * 0.96, g.y + hh * 0.9], [g.x, g.y + hh * 1.12], [g.x + hw * 0.96, g.y + hh * 0.9]], hh * 0.4, INK) + line([[g.x - hw * 0.9, g.y + hh * 0.86], [g.x, g.y + hh * 1.08], [g.x + hw * 0.9, g.y + hh * 0.86]], hh * 0.2, M.chrome) + cap([[g.x - hw * 1.12, g.y - hh * 0.9], [g.x - hw * 0.3, g.y - hh * 1.3], [g.x + hw * 0.4, g.y - hh * 1.2], [g.x + hw * 1.12, g.y - hh * 0.8]], hh * 1.1, 3, { drip: 0.45, w: 3.4 });
  return o;
}
export function snowSlit({ x0 = 120, x1 = 900, y0 = 760, y1 = 930, t = 0 } = {}) {
  const M = BV.M, E = BV.E, W = x1 - x0, cx = (x0 + x1) / 2, id = BV.uid("sl"); let k = "", f = "";
  k += `<rect x="-60" y="${f1(y0 - 160)}" width="1200" height="${f1(y1 - y0 + 420)}" fill="${M.car}"/>` + fill([[x0 - 30, y0 - 60], [x1 + 30, y0 - 60], [x1 + 24, y1 + 4], [x0 - 24, y1 + 4]], M.hole, 1, 0.3) + curtain(x0 - 10, y0 - 60, y1 + 300, W * 0.15, -1, 0.3, t, 3, 0.9) + curtain(x1 + 10, y0 - 60, y1 + 300, W * 0.13, 1, 0.3, t, 6, 0.9);
  // the pane: only its upper edge shows, thick with frost
  f += fill([[-60, y1 + 4], [1140, y1 + 4], [1140, y1 + 330], [-60, y1 + 330]], mix(M.glass, M.snowL, 0.35), 1, 0) + fill([[-60, y1 + 60], [300, y1 + 90], [600, y1 + 50], [900, y1 + 100], [1140, y1 + 40], [1140, y1 + 330], [-60, y1 + 330]], M.snow, 0.75, 0.8);
  for (let i = 0; i < 16; i++) { const a = x0 + W * (i + 0.5 * hash(i)) / 16, h = 40 + 70 * hash(i + 4); f += brush([[a, y1 + 130], [a + 14 * (hash(i + 9) - 0.5), y1 + 130 - h * 0.5], [a + 30 * (hash(i + 2) - 0.5), y1 + 130 - h]], 7, 0.6, M.snowL, 0.9) + brush([[a, y1 + 130 - h * 0.45], [a + 16, y1 + 130 - h * 0.75]], 4, 0.5, M.snowL, 0.85); }
  f += line([[-60, y1 + 9], [1140, y1 + 9]], 20, INK, 1, 0) + line([[-60, y1 + 7], [1140, y1 + 7]], 11, M.glassL, 1, 0) + line([[x0 + 40, y1 + 4], [x0 + W * 0.4, y1 + 4]], 4, E.iceL, 1, 0) + line([[x0 + W * 0.6, y1 + 4], [x1 - 40, y1 + 4]], 4, E.iceL, 1, 0);
  // the snow under it, piled against the door
  const D = [[-80, y1 + 150], [100, y1 + 128], [260, y1 + 156], [430, y1 + 136], [620, y1 + 168], [800, y1 + 142], [980, y1 + 160], [1160, y1 + 130]];
  f += fill([...D, [1160, 2020], [-80, 2020]], M.snow, 1, 0.7) + fill([...D.map(([a, b]) => [a, b + 4]), ...D.map(([a, b], i) => [a, b + 44 + 26 * hash(i)]).reverse()], M.snowL, 1, 0.8) + fill([[-80, y1 + 520], [240, y1 + 430], [560, y1 + 500], [860, y1 + 410], [1160, y1 + 460], [1160, 2020], [-80, 2020]], M.snowD, 0.6) + fill([[-80, y1 + 800], [300, y1 + 720], [700, y1 + 780], [1160, y1 + 690], [1160, 2020], [-80, 2020]], M.snowDD, 0.35) + inkP(sp(D, false, 0.8), 6, 4);
  for (let i = 0; i < 12; i++) { const a = 1080 * hash(i + 31), b = y1 + 230 + 560 * hash(i + 17); f += brush([[a, b], [a + 60, b - 10], [a + 130, b + 4]], 1, 1, i % 2 ? M.snowL : M.snowD, 0.8, 9); }
  // the cushion over it: heavy, blue under its belly, icicles
  const B = [[-80, y0 + 10], [40, y0 + 34], [x0 + 40, y0 + 18], [x0 + W * 0.2, y0 - 10], [x0 + W * 0.36, y0 + 14], [x0 + W * 0.52, y0 - 6], [x0 + W * 0.68, y0 + 16], [x0 + W * 0.84, y0 - 8], [x1 - 6, y0 + 26], [1010, y0 + 36], [1160, y0 + 6]], T = [[1160, y0 - 330], [960, y0 - 400], [700, y0 - 440], [420, y0 - 450], [160, y0 - 410], [-80, y0 - 350]];
  f += fill(B.map(([a, b]) => [a, b + 22]).concat([[1160, y0 - 90], [-80, y0 - 90]]), M.hole, 0.55, 0.8);
  [0.08, 0.17, 0.3, 0.45, 0.61, 0.76, 0.9].forEach((u, i) => { const a = x0 + W * u, h = 30 + 44 * hash(i + 3), r = 7 + 5 * hash(i); f += fill([[a - r, y0 - 10], [a + r, y0 - 10], [a + r * 0.5, y0 + h * 0.6], [a, y0 + 14 + h], [a - r * 0.5, y0 + h * 0.6]], M.glassL, 1, 0.4) + inkP(sp([[a - r, y0 - 8], [a - r * 0.5, y0 + h * 0.6], [a, y0 + 14 + h], [a + r * 0.5, y0 + h * 0.6], [a + r, y0 - 8]], false, 0.5), 3, i) + brush([[a - r * 0.4, y0], [a - r * 0.2, y0 + h * 0.6]], 3, 0.6, E.iceL); });
  const CU = B.concat(T), dc = sp(CU, true, 0.85); f += `<clipPath id="${id}"><path d="${dc}"/></clipPath><path d="${dc}" fill="${M.snow}"/><g clip-path="url(#${id})">` + fill([...B.map(([a, b], i) => [a, b - 46 - 26 * hash(i + 2)]), [1160, y0 + 90], [-80, y0 + 90]], M.snowD, 1, 0.8) + fill([...B.map(([a, b], i) => [a, b - 14 - 12 * hash(i + 5)]), [1160, y0 + 90], [-80, y0 + 90]], M.snowDD, 0.75, 0.8) + fill([...T.slice().reverse().map(([a, b]) => [a, b - 9]), [1160, y0 - 250], [900, y0 - 300], [640, y0 - 340], [380, y0 - 336], [120, y0 - 290], [-80, y0 - 240]], M.snowL, 1, 0.8);
  for (let i = 0; i < 8; i++) { const a = 1000 * hash(i + 51), b = y0 - 110 - 190 * hash(i + 23); f += brush([[a, b], [a + 70, b - 12], [a + 150, b + 2]], 1, 1, i % 2 ? M.snowL : M.snowD, 0.85, 10); }
  return { back: k, front: f + `</g>` + inkP(dc, 6.4, 9) };
}
