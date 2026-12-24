// LADY MIDDAY: THE FACE and THE HOOD. A dried-out field that looks like a woman. Built as one 3D surface, so every plate, eye and root turns with it. Used through legend-lm-lady.mjs; header there.
//   face({ x, y (centre of the face, screen px), k (its height px), yaw -180..180 (+ = to screen right), roll (180 = upside down), pitch (+ = down), look: [x, y] -1..1, lookAt: [px, py] (wins over look),
//          mouth: { open 0..1, shape }, gape 0..1, crumbs 0..1, hood true, tip: [dx, dy] (hood tip pushed by the wind, in k), dark 1 | -1 (the dark half on the screen), wind -1..1, t, only: "face" | "hood" })
//   -> { svg, at: { eyeL, eyeR, mouth, chin, tip, crown, neck } (screen px) , back, front }
//   say(u, t) -> a mouth for any talk value u 0..1
import { LB, coarse, shape, curveRibbon, ribbon, M, E, INK, D2R, LW, P, add, blob, clamp, clip, curve, dist, f1, fill, hull, inked, jit, knots, lerp, line, lp, mix, poly, rnd, roots, rot, sm, spike, specks, swell, uid } from "./midday-parts.mjs";
// ---- the surface: x right, y down, z to us; the face is 1 high (-.5 .. .5)
const WID = knots([[-0.5, 0.02], [-0.485, 0.13], [-0.45, 0.205], [-0.38, 0.305], [-0.27, 0.37], [-0.14, 0.39], [0, 0.385], [0.12, 0.362], [0.22, 0.338], [0.31, 0.29], [0.39, 0.225], [0.45, 0.155], [0.485, 0.088], [0.5, 0.012]]);
const DEP = knots([[-0.5, 0.02], [-0.44, 0.19], [-0.33, 0.29], [-0.15, 0.32], [0, 0.32], [0.2, 0.31], [0.35, 0.27], [0.44, 0.2], [0.5, 0.06]]);
const EX = 0.18, EY = -0.088, MY = 0.262, gs = (v, s) => Math.exp(-(v * v) / (s * s));
const NOSE = knots([[-0.5, 0], [-0.16, 0], [-0.08, 0.03], [0.02, 0.07], [0.09, 0.118], [0.12, 0.112], [0.15, 0.03], [0.18, 0], [0.5, 0]]);
const bump = (x, y) => NOSE(y) * gs(x, 0.055) - 0.05 * (gs(Math.hypot(x - EX, y - EY), 0.1) + gs(Math.hypot(x + EX, y - EY), 0.1)) + 0.03 * gs(x, 0.09) * gs(y - MY, 0.05) + 0.035 * gs(x, 0.08) * gs(y - 0.42, 0.06);
const CELLS = (() => { // the plates: one Voronoi field over the unrolled face (s along the skin, y down), made once
  const S = [], R = (s, y) => (y < -0.19 ? 0.128 : Math.abs(s) < 0.11 && y < 0.17 ? 0.17 : y > 0.16 ? 0.083 : 0.092) + (Math.abs(s) > 0.42 ? 0.02 : 0);
  for (let i = 0; i < 5200 && S.length < 190; i++) { const p = [jit(i, 1.3) * 0.68, jit(i, 2.7) * 0.55], r = R(...p); if (S.every((q) => Math.hypot(q[0] - p[0], (q[1] - p[1])) > Math.min(r, R(...q)))) S.push(p); }
  return S.map((c, i) => {
    let pg = [[-0.75, -0.6], [0.75, -0.6], [0.75, 0.6], [-0.75, 0.6]].map((p) => ({ p, e: -1 }));
    S.forEach((q, j) => {
      const dx = q[0] - c[0], dy = q[1] - c[1], L = Math.hypot(dx, dy); if (j === i || L > 0.42) return;
      const h = rnd(Math.min(i, j) + 0.5, Math.max(i, j)), calm = 0.3 + 0.7 * sm(0.06, 0.3, Math.max(Math.abs(c[0] + q[0]) / 2, -(c[1] + q[1]) / 2 - 0.02)), gap = 0.0011 + (0.0062 * h ** 3 + (h > 0.86 ? 0.0055 : 0)) * calm, nx = dx / L, ny = dy / L, D = L / 2 - gap, out = [];
      for (let a = 0; a < pg.length; a++) { const A = pg[a], B = pg[(a + 1) % pg.length], da = (A.p[0] - c[0]) * nx + (A.p[1] - c[1]) * ny - D, db = (B.p[0] - c[0]) * nx + (B.p[1] - c[1]) * ny - D; if (da <= 0) out.push(A); if (da <= 0 !== db <= 0) { const u = da / (da - db); out.push({ p: lp(A.p, B.p, u), e: da <= 0 ? j : A.e }); } }
      pg = out;
    });
    const pts = []; pg.forEach((A, a) => { const B = pg[(a + 1) % pg.length], l = dist(A.p, B.p); if (l < 0.006) return; pts.push(lp(A.p, B.p, clamp(0.005 / l, 0.07, 0.25))); if (A.e >= 0 && l > 0.03) { const j = A.e, q = S[j], s = i < j ? 1 : -1, L = dist(c, q), b = jit(Math.min(i, j) * 3.1, Math.max(i, j)) * 0.011 * s; pts.push(add(lp(A.p, B.p, 0.5), [(q[0] - c[0]) / L, (q[1] - c[1]) / L], b)); } pts.push(lp(A.p, B.p, 1 - clamp(0.005 / l, 0.07, 0.25))); });
    return { c, i, pts, tone: rnd(i, 77) };
  }).filter((c) => c.pts.length > 3);
})();
const HOLES = [{ c: [-0.345, 0.095], r: [0.12, 0.105] }, { c: [0.27, 0.235], r: [0.105, 0.075] }, { c: [0.3, -0.37], r: [0.1, 0.075] }, { c: [-0.16, -0.44], r: [0.07, 0.05] }];
const GONE = new Map(); CELLS.forEach((c) => HOLES.forEach((h, i) => { if (Math.hypot((c.c[0] - h.c[0]) / h.r[0], (c.c[1] - h.c[1]) / h.r[1]) < 1) GONE.set(c.i, i); }));
// ---- the mouth: half width, upper / lower opening, lip heights. Corners always hang a little: never a grin
const HX = (z, b, mx, sl, ...p) => ({ z, b, mx, sl, x: knots(p.map((q, i) => [i / 8, q[0]])), y: knots(p.map((q, i) => [i / 8, q[1]])) });
const HL = [HX(0.16, 0.1, 0, 0, [0, -0.535], [0.2, -0.53], [0.375, -0.4], [0.43, -0.17], [0.44, 0.07], [0.44, 0.29], [0.375, 0.49], [0.2, 0.62], [0, 0.65]),
  HX(0.09, 0.1, 0.05, 0, [0, -0.72], [0.25, -0.69], [0.455, -0.5], [0.505, -0.22], [0.525, 0.06], [0.535, 0.33], [0.46, 0.57], [0.26, 0.73], [0, 0.765]),
  HX(-0.16, 0.08, 0.3, 0.1, [0, -0.93], [0.2, -0.85], [0.43, -0.6], [0.53, -0.28], [0.56, 0.06], [0.55, 0.38], [0.44, 0.6], [0.23, 0.72], [0, 0.75]),
  HX(-0.42, 0.06, 0.7, 0.2, [0, -1.04], [0.13, -0.92], [0.3, -0.64], [0.42, -0.34], [0.46, 0.0], [0.45, 0.32], [0.36, 0.52], [0.18, 0.62], [0, 0.64]),
  HX(-0.6, 0.02, 1.4, 0, [0, -1.17], [0.04, -1.16], [0.06, -1.11], [0.065, -1.05], [0.065, -1.0], [0.06, -0.96], [0.045, -0.94], [0.02, -0.93], [0, -0.93])];
const TILT = [0.035, 0.03, 0.05, 0.12, 0.27]; // the one crooked point: how far each loop leans aside at the top
const MOUTH = { rest: { w: 0.122, h: 0.004, up: 0.03, lo: 0.036, c: 0.007 }, m: { w: 0.108, h: 0, up: 0.021, lo: 0.027, c: 0.006 }, wait: { w: 0.124, h: 0.05, up: 0.027, lo: 0.034, c: 0.006 }, a: { w: 0.128, h: 0.1, up: 0.026, lo: 0.033, c: 0.004 }, o: { w: 0.08, h: 0.088, up: 0.032, lo: 0.036, c: 0.0 } };
function mouthOf(m = {}, gape = 0) { const A = MOUTH[m.shape ?? "rest"] ?? MOUTH.rest, R = MOUTH.rest, u = clamp(m.open ?? (A === R ? 0 : 1)), q = {}; for (const k in R) q[k] = lerp(R[k], A[k], A === R ? 0 : sm(0, 1, u) * 0.75 + u * 0.25); if (A === R) q.h += 0.09 * u; if (A === MOUTH.m) Object.assign(q, { h: q.h * (1 - u) }); const e = sm(0, 1, gape); return { w: lerp(q.w, 0.165, e), h: lerp(q.h, 0.5, e), up: lerp(q.up, 0.022, e), lo: lerp(q.lo, 0.026, e), c: q.c * (1 - e) }; }
// a hull with its corners cut round by r, so neighbours still overlap
const corners = (h, r) => h.flatMap((p, i) => { const a = h[(i + h.length - 1) % h.length], b = h[(i + 1) % h.length], u = dist(p, a), v = dist(p, b), o = []; if (u > r * 2.2) o.push(lp(p, a, r / u)); o.push(p); if (v > r * 2.2) o.push(lp(p, b, r / v)); return o; });
export const say = (u, t = 0) => { const v = clamp(u), s = Math.sin(t * 9.1) + Math.sin(t * 5.3 + 1); return v < 0.06 ? { shape: "rest", open: 0 } : { shape: s > 0.75 ? "o" : "a", open: clamp(v * 0.95) }; };
export function face(o = {}) {
  const { x = 540, y = 960, k = 400, roll = 0, pitch = 0, t = 0, wind = 0, gape = 0, crumbs = 0, hood = true, tip = [0, 0], frame = [-60, -60, 1140, 1980] } = o;
  const yaw = ((((o.yaw ?? 0) + 180) % 360) + 360) % 360 - 180, cy = Math.cos(yaw * D2R), sy = Math.sin(yaw * D2R), cp = Math.cos(pitch * D2R), sp = Math.sin(pitch * D2R), cr = Math.cos(roll * D2R), sr = Math.sin(roll * D2R);
  const dark = (o.dark ?? 1) * (cr >= 0 ? 1 : -1), mo = mouthOf(o.mouth, gape), J = Math.max(0, mo.h - 0.012), lw = LW(k), Lc = [-cr * 0.55 - sr * 0.83, sr * 0.55 - cr * 0.83]; // light from upper left of the SCREEN, in the head's own frame
  const proj = ([a, b, c]) => { const X = a * cy + c * sy, z = -a * sy + c * cy, Y = b * cp + z * sp, Z = z * cp - b * sp; return [x + (X * cr - Y * sr) * k, y + (X * sr + Y * cr) * k, Z]; };
  const jaw = (q, b) => { const z = lerp(0.03, 0.17, sm(0.09, 0.22, Math.abs(q))); return J * sm(MY - z * 0.7, MY + z * 1.1, b); }, slim = (b) => 1 - 0.1 * gape * gs(b - 0.2, 0.12);
  const surf = (a, b, j = true) => { const w = WID(b), q = w * Math.sin(a), z = DEP(b) * Math.cos(a) + (Math.cos(a) > 0 ? bump(q, b) : 0); return [q * slim(b), b + (j ? jaw(q, b) : 0), z]; };
  const ang = (q, b) => Math.asin(clamp(q / Math.max(0.05, WID(b)), -0.995, 0.995)), S = (q, b, j = true) => proj(surf(ang(q, b), b, j)), C = (s, b) => proj(surf(clamp(s / 0.37, -1.9, 1.9), clamp(b, -0.5, 0.5)));
  const seen = (q, b) => Math.cos(ang(q, b) + yaw * D2R), big = k > 660, small = k < 150, box = (p, m = 0) => p.some((v) => v[0] > frame[0] - m && v[0] < frame[2] + m && v[1] > frame[1] - m && v[1] < frame[3] + m);
  // ---- the hood in 3D: loops round the head, from the edge of the opening to the tip
  const wv = [tip[0] + wind * 0.05, tip[1]], jd = J * 0.62;
  const dk0 = o.dark ?? 1, loop = (L, a) => Array.from({ length: 30 }, (_, i) => { const f = i <= 15 ? i / 15 : (30 - i) / 15, s = i <= 15 ? 1 : -1, x1 = L.x(f), y1 = L.y(f), low = sm(0, 0.65, y1), up = sm(0.1, -0.7, y1), am = a ? (a < 4 ? 0.055 : 0.02) : 0.03; return [s * x1 * (1 + am * jit(i >> 1, L.z)) + dk0 * TILT[a] * (a ? up : 1) + (L.mx ?? 0) * up * wv[0], y1 + jd * low + am * 0.45 * jit(i, L.z + 3) + (L.mx ?? 0) * up * wv[1], L.z + L.sl * y1 - L.b * (1 - 2 * Math.abs(f - 0.5)) + L.b * 0.5]; });
  const [L0, L1, L2, L3, L4] = HL.map(loop), dn = 0.66 + jd;
  const pl = (L) => L.map(proj), p0 = pl(L0), p1 = pl(L1), p2 = pl(L2), p3 = pl(L3), p4 = pl(L4), at = { tip: p4[0].slice(0, 2), crown: proj([0, -0.72, -0.1]).slice(0, 2), chin: S(0, 0.49).slice(0, 2), mouth: proj([0, MY + mo.h * 0.4, 0.33]).slice(0, 2), eyeL: S(-EX, EY).slice(0, 2), eyeR: S(EX, EY).slice(0, 2), neck: proj([0, -0.05, -0.35]).slice(0, 2), hoodLow: proj([0, dn + 0.12, 0]).slice(0, 2) };
  let hoodSvg = "", rim = "", inside = "", lipS = "";
  if (hood) {
    const hulls = [hull([...p1, ...p2]), hull([...p2, ...p3]), hull([...p3, ...p4])].map((h) => blob(corners(h, k * 0.028))), open = cy > 0;
    const LP5 = [p0, p1, p2, p3, p4], H = (i, s) => { const j = ((i % 30) + 30) % 30, a = Math.floor(j), u = j - a, q = clamp(s, 0, 3.999), b = Math.floor(q), v = q - b; return lp(lp(LP5[b][a], LP5[b][(a + 1) % 30], u), lp(LP5[b + 1][a], LP5[b + 1][(a + 1) % 30], u), v); };
    const front = (i, s) => { const a = H(i, s), b = H(i + 0.5, s), c = H(i, s + 0.2); return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) < 0; };
    const PR0 = (u) => Math.sin(Math.PI * clamp(u * 0.92 + 0.05)) ** 0.8, run = (i0, s0, i1, s1, w, wob = 0.05, prof = PR0, m = 4) => { const p = []; for (let q = 0; q <= m; q++) { const u = q / m, i = lerp(i0, i1, u), s = lerp(s0, s1, u) + wob * Math.sin(u * 5 + i0 * 2.3 + s0); if (!front(i, s)) { if (p.length) break; else continue; } p.push(H(i, s)); } return p.length > 2 ? curveRibbon(p, (u) => w * prof(u) + 0.3) : ""; };
    let fo = "", fl = "", sh = "", mid = "", deep = "", tx = ""; const FAN = (u) => (0.25 + 0.75 * u) * sm(1, 0.72, u), COM = (u) => sm(0, 0.1, u) * (1 - u) ** 0.6;
    coarse(() => { // heavy folds fall from the one crooked point: a broad shadow, its ink edge, a lit back
      for (let i = 0; i < 17; i++) { const c = -14 + i * 1.75 + 0.7 * jit(i, 5), e = 0.12 + (i % 3 ? 0.75 : 0) * rnd(i, 6), c1 = c + 1.5 * jit(i, 7), bw = k * (0.035 + 0.06 * rnd(i, 8)); mid += run(c * 0.8 + 0.5, 3.75, c1 + 0.55, e, bw, 0.05, FAN); if (i % 2) sh += run(c * 0.8 + 0.25, 3.7, c1 + 0.22, e + 0.1, bw * 0.45, 0.05, FAN); fo += run(c * 0.8, 3.92, c1, e, lw * (0.7 + 0.8 * rnd(i, 9)), 0.05, COM); if (i % 3 !== 1) fl += run(c * 0.8 - 0.4, 3.4, c1 - 0.45, e + 0.15, bw * 0.4, 0.05, FAN); if (!small) fo += run(c * 0.8 + 0.8, 2.6 - rnd(i, 10), c1 + 0.9 + 0.8 * jit(i, 11), e + 0.05, lw * 0.45, 0.04); }
      // cross creases where the cloth is crushed, and short ones out of the torn edge
      for (let i = 0; i < (small ? 5 : 13); i++) { const c = rnd(i, 15) * 30, s = 0.55 + 2.2 * rnd(i, 16), l = (i % 2 ? 1 : -1) * (1.6 + 2.6 * rnd(i, 17)); fo += run(c, s, c + l, s + 0.45 * jit(i, 18), lw * (0.4 + 0.5 * rnd(i, 19)), 0.1, COM); deep += run(c + 0.1, s + 0.06, c + l * 0.8, s + 0.1 + 0.4 * jit(i, 18), k * 0.024, 0.1, COM); }
      for (let i = 0; i < 20; i++) { const c = i * 1.5 + 1.2 * rnd(i, 35), l = (c < 15 ? 1 : -1) * (1.4 + 2.4 * rnd(i, 36)), a = 0.12 + 0.3 * rnd(i, 37), b = 0.7 + 0.5 * rnd(i, 38); fo += run(c, a, c + l, b, lw * (0.45 + 0.6 * rnd(i, 39)), 0.05, COM); (i % 2 ? (mid += run(c + 0.25, a + 0.1, c + l, b + 0.12, k * (0.03 + 0.03 * rnd(i, 40)), 0.05)) : (deep += run(c + 0.15, a + 0.05, c + l, b + 0.08, k * 0.026, 0.05, COM))); }
      { const lo = [], up = []; for (let i = 8.5; i <= 21.5; i += 1) { lo.push(H(i, 1.15)); up.push(H(i, 0.52 + 0.22 * jit(i, 41) + 0.4 * sm(4, 6.5, Math.abs(i - 15)))); } mid += curve([...up, ...lo.reverse()], true); }
      for (let i = 0; i < 30; i++) if (rnd(i, 27) > 0.4) { const l = 0.3 + 0.7 * rnd(i, 28) ** 2; fo += run(i + 0.5 * jit(i, 29), 0.02, i + jit(i, 20) * 0.7, l, lw * (0.3 + 0.45 * rnd(i, 25)), 0.02, COM); }
      if (cy < 0.35) for (let i = 0; i < 14; i++) { const c = rnd(i, 26) * 30; mid += run(c, 3.05, c + jit(i, 28) * 1.5, 3.94, k * (0.03 + 0.03 * rnd(i, 29)), 0.03); fo += run(c + 0.3, 3 + 0.3 * rnd(i, 30), c + jit(i, 28) * 1.5, 3.9, lw * (0.5 + 0.6 * rnd(i, 31)), 0.05, COM); }
      if (!small) for (let i = 0; i < 46; i++) { const c = rnd(i, 21) * 30, s = 3.4 * rnd(i, 22) ** 1.3; if (!front(c, s)) continue; const a = H(c, s), b = H(c + 0.5 + rnd(i, 23), s + 0.12 * jit(i, 24)); tx += swell(a, lp(a, b, 0.5), b, k * 0.0026); } }, k > 200 ? 5 : 2);
    const z = shape(hulls), Ls = [-0.11 * dk0, -0.06];
    hoodSvg = z.def + z.use(`fill="${INK}" stroke="${INK}" stroke-width="${f1(lw * 2)}" stroke-linejoin="round"`) + z.use(`fill="${M.linenS}"`) + z.clip(z.use(`fill="${LB()}" transform="translate(${f1(Ls[0] * k)} ${f1(Ls[1] * k)})"`) + fill(mid, mix(M.linen, M.linenS, 0.7), 0.85) + fill(deep, M.linenS, 0.85) + fill(sh, mix(M.linenS, M.linenD, 0.5), 0.8) + fill(fl, M.linenL, 0.85) + fill(tx, M.linenD, 0.6) + fill(fo, INK, 0.88) + specks((a, b) => add([x, y], [(a - 0.5) * 1.6 * k, (b - 0.6) * 1.7 * k]), big ? 50 : 24, k * 0.005, 12, M.linenD, 0.5));
    if (open) {
      const N0 = small ? 30 : 90, fine = Array.from({ length: N0 }, (_, j) => { const v = (j * 30) / N0, i = Math.floor(v), q = v - i, a = L0[i], b = L0[(i + 1) % 30], c = L1[i], tear = 0.16 * Math.sin(j * 0.55) * jit(j >> 3, 90) + 0.09 * jit(j, 91) + (rnd(j, 92) > 0.95 ? 0.4 : 0); return proj(lp(lp(a, b, q), c, tear * (cy > 0.3 ? 1 : 0.4))); }), O = curve(fine, true, 0.12); inside = inked(O, E.hole, lw);
      let ln = "", ht = ""; const inn = p0.map((p, i) => lp(p, proj([L0[i][0] * 0.86, L0[i][1] * 0.88, L0[i][2] - 0.2]), 1));
      for (let i = 8; i < 22; i++) for (let q = 0; q < 2; q++) { const a = lp(p0[i], p0[i + 1], rnd(i, q + 70)), b = lp(inn[i + 1], inn[Math.min(29, i + 3)], rnd(i, q + 70)), l = 0.3 + 0.7 * rnd(i, q + 75); ht += spike(a, lp(a, b, l), jit(i, q) * k * 0.012, k * (0.005 + 0.006 * rnd(i, q + 80))); }
      inside += clip(O, fill(ht, M.linenD, 0.5)); void ln;
      // the edge: a lit lip of cloth, torn threads
      let th = "", lip = "", rag = ""; for (let i = 0; i < 30; i++) { const a = p0[i], b = p0[(i + 1) % 30], c = p1[i], d = p1[(i + 1) % 30], up = i > 23 || i < 7; if (rnd(i, 94) > 0.25) lip += swell(lp(a, c, 0.2), lp(lp(a, b, 0.5), lp(c, d, 0.5), 0.36), lp(b, d, 0.16), k * (0.01 + 0.016 * rnd(i, 95))); for (let q = 0; q < (up ? 4 : 2); q++) { const m = lp(lp(a, b, rnd(i, q)), c, 0.12), l = k * (0.012 + 0.055 * rnd(i, q + 5) ** 2) * (up ? 1 : 0.5), e = add(m, [(jit(i, q) * 0.7 + sr) * l + wind * l * 0.5, cr * l * (up || i > 10 ? 1 : 0.4)]); (q ? (th += spike(m, e, l * 0.2 * jit(q, i), k * 0.0075)) : (rag += spike(m, e, l * 0.15 * jit(q, i), k * 0.014))); } }
      const ed = clamp(cy * 5 - 0.6); lipS = ed < 0.02 ? "" : fill(lip, M.linenL, 0.95); rim = ed < 0.02 ? "" : fill(th + rag, mix(M.linen, M.linenL, 0.5));
      
    }
  }
  // ---- the face
  let F = "", ragS = "";
  if (hood && cy > -0.2 && cr > 0) { // torn strips hang from the lower edge, they swing with the field
    let d = "", dl = ""; [[12.6, 0.06, 0.05], [15.4, 0.09, 0.06], [17.9, 0.07, 0.035]].forEach(([i, l, w], j) => { const a = lp(p1[Math.floor(i)], p1[Math.ceil(i)], i % 1), up2 = add(a, [x - a[0], y - a[1]], 0.08), b = add(a, [(wind * (0.1 + 0.05 * rnd(j, 3)) + 0.03 * jit(j, 5)) * k, l * k * 0.5]), c = add(b, [(wind * 0.14 + 0.05 * jit(j, 6)) * k, l * k * 0.6]); const rb = ribbon([up2, a, lp(a, b, 0.5), b, lp(b, c, 0.5), c], (u) => w * k * (1.3 - u * 1.12) * (1 + 0.3 * jit(j, Math.round(u * 5)))); d += poly(rb); if (w > 0.04) dl += swell(a, b, lp(b, c, 0.8), lw * 0.4); });
    ragS = inked(d, mix(M.linen, M.linenS, 0.35), lw * 0.8) + fill(dl, INK, 0.8);
  }
  const vis = Math.abs(yaw) < 118;
  if (vis && o.only !== "hood") {
    const rows = 34, L = [], R = []; for (let i = 0; i <= rows; i++) { const b = lerp(-0.5, 0.5, i / rows); let mn = Infinity, mx = -Infinity, pm, px; for (let a = -100; a <= 100; a += 8) { const s = surf(a * D2R, b), X = s[0] * cy + s[2] * sy; if (X < mn) (mn = X), (pm = s); if (X > mx) (mx = X), (px = s); } L.push(proj(pm)); R.push(proj(px)); }
    const sil = curve([...R, ...L.slice().reverse()], true); F += inked(sil, M.crackD, lw);
    const CB = mix(mix(M.clay, M.clayL, 0.62), M.rootL, 0.14), CE = mix(M.clayS, M.clay, 0.35); let under = "", plates = "", hole = "", inner = "", cr1 = "", dust = [], hi = "";
    const tones = [], black = (o.dim ?? 0) > 0.8, cells = (black ? [] : CELLS).map((c) => ({ ...c, p: c.pts.map(([s, b]) => C(s, b)), z: C(...c.c)[2] })).sort((a, b) => a.z - b.z);
    coarse(() => { for (const c of cells) {
      let ar = 0; c.p.forEach((a, i) => { const b = c.p[(i + 1) % c.p.length]; ar += a[0] * b[1] - a[1] * b[0]; }); if (ar < k * k * 0.0002 || !box(c.p)) continue;
      if (GONE.has(c.i)) { hole += blob(c.p); continue; }
      const a = clamp(c.c[0] / 0.37, -1.9, 1.9), lit = Math.round(7 * clamp(0.5 + 0.42 * (Math.sin(a) * Lc[0] * 1.1 + c.c[1] * 1.6 * Lc[1]) + (c.tone - 0.5) * 0.5)) / 7, col = lit > 0.5 ? mix(CB, M.clayL, (lit - 0.5) * 1.3) : mix(CB, M.clay, (0.5 - lit) * 1.5), m = c.p.reduce((s, q) => [s[0] + q[0] / c.p.length, s[1] + q[1] / c.p.length], [0, 0]), e = Math.min(0.0042 * k, 6), cut = c.p.map((q) => { const l = dist(q, m) || 1; return add(lp(q, m, Math.min(0.2, e * 0.8 / l)), [-0.35 * e, -0.5 * e]); });
      coarse(() => { under += poly(c.p); (tones[Math.round(lit * 7)] ??= [col, ""])[1] += blob(cut); }, k > 200 ? 5 : 2);
      if (small || o.dim > 0.8) continue; const h = rnd(c.i, 31); if (h > 0.35 && c.p.length > 4) { const j = Math.floor(h * 97) % c.p.length, v = lp(c.p[j], m, 0.05), w2 = lp(m, c.p[(j + 3) % c.p.length], 0.2 + 0.5 * rnd(c.i, 32)); cr1 += swell(v, add(lp(v, w2, 0.5), [jit(c.i, 1) * 0.02 * k, jit(c.i, 2) * 0.02 * k]), w2, k * 0.0032); if (big || h > 0.75) cr1 += swell(lp(v, w2, 0.5), add(lp(v, w2, 0.6), [jit(c.i, 6) * 0.015 * k, jit(c.i, 7) * 0.02 * k]), add(m, [jit(c.i, 4) * 0.03 * k, jit(c.i, 5) * 0.03 * k]), k * 0.0024); }
      const lc = c.p.map((q, i) => [q, (q[0] - m[0]) * -0.55 + (q[1] - m[1]) * -0.83, i]).sort((u, v) => v[1] - u[1])[0]; { const i = lc[2], N = c.p.length, u = lp(cut[(i + N - 1) % N], m, 0.08), v = lp(cut[(i + 1) % N], m, 0.08); hi += swell(u, lp(cut[i], m, 0.04), v, k * 0.0045); }
      if (big) for (let q = 0; q < 5; q++) dust.push(lp(m, c.p[Math.floor(rnd(c.i, q + 40) * c.p.length)], rnd(c.i, q + 50) * 0.85)); else if (h < 0.6) dust.push(lp(m, c.p[Math.floor(h * 50) % c.p.length], 0.5));
      if (big) for (let q = 0; q < 3; q++) { const i = Math.floor(rnd(c.i, q + 60) * c.p.length), v = c.p[i], w2 = lp(v, m, 0.25 + 0.4 * rnd(c.i, q + 63)); cr1 += swell(v, add(lp(v, w2, 0.5), [jit(c.i, q + 66) * 0.012 * k, jit(c.i, q + 69) * 0.012 * k]), w2, k * 0.002); }
    }
    }, k > 200 ? 5 : 2); let dd = ""; dust.forEach((p, i) => { const q = k * (0.0018 + 0.0028 * rnd(i, 71)); dd += `M${P(p)}q${f1(q)} ${f1(-q)} ${f1(q * 2)} 0q${f1(-q)} ${f1(q * 1.2)} ${f1(-q * 2)} 0Z`; });
    plates = tones.map((q) => q ? fill(q[1], q[0]) : "").join(""); F += fill(under, CE) + plates + fill(hi, M.clayL, 0.75) + fill(cr1, M.crackD, 0.85) + fill(dd, M.clayD, 0.55);
    // the hard shadow: the half turned away from the sun, cut along brow, nose and mouth
    const ed = [[-0.5, 6], [-0.4, 14], [-0.3, 8], [-0.2, 16], [-0.13, 4], [-0.02, 3], [0.09, 9], [0.125, -4], [0.18, 10], [0.24, 16], [0.31, 6], [0.38, 18], [0.5, 8]].map(([b, a]) => [clamp((a * dark - yaw), -98, 98), b]);
    const shp = [...ed.map(([a, b]) => proj(surf(a * D2R, b))), ...(dark > 0 ? R : L).slice().reverse()], shade = clip(sil, fill(blob(shp), mix(M.clayD, M.root, 0.2), 0.5) + fill(blob([...p0.slice(23), ...p0.slice(0, 8)].map((p, i) => lp(p, [x, y], 0.0)).concat([...p0.slice(23), ...p0.slice(0, 8)].reverse().map((p, i) => lp(p, [x, y], 0.13 + 0.05 * jit(i, 9))))), M.crackD, hood ? 0.5 : 0));
    // holes: black, a broken edge, the dark inside
    if (hole) inner = `<path d="${hole}" fill="${E.hole}" stroke="${E.hole}" stroke-width="${f1(k * 0.014)}" stroke-linejoin="round"/>`;
    // eyes: rings of dried earth round two burnt white balls without lids
    let eyes = "", balls = ""; const el = o.lookAt;
    for (const s of [-1, 1]) {
      const sv = seen(s * EX, EY); if (sv < 0.05) continue; const cx = s * EX, ring = (r, j = 0, sd = 0, off = [0, 0], N = 18, z = 0) => Array.from({ length: N }, (_, i) => { const f = (i / N) * 2 * Math.PI, q = r * (1 + j * jit(i + sd, s + 3)), a = [cx + off[0] + q * Math.cos(f), EY + off[1] + q * Math.sin(f) * 0.97], v = surf(ang(...a), a[1]); return proj([v[0], v[1], v[2] + z * k * 0]); });
      let w1 = "", w2 = ""; for (let i = 0; i < (big ? 46 : 30); i++) { const f = rnd(i, s + 20) * 6.283, r0 = 0.127 + 0.034 * rnd(i, s + 21), sp2 = 0.25 + 0.35 * rnd(i, s + 23), q = (a, r) => S(cx + r * Math.cos(a), EY + 0.004 + r * Math.sin(a)); w1 += swell(q(f, r0), q(f + sp2 / 2, r0 + 0.007), q(f + sp2, r0 + 0.004 * jit(i, 2)), k * 0.0038); if (i % 2) w2 += swell(q(f, r0 + 0.018), q(f + sp2 * 0.7, r0 + 0.026), q(f + sp2 * 1.3, r0 + 0.02 + 0.008 * jit(i, 3)), k * 0.003); }
      const c0 = S(cx, EY), ball = ring(0.117, 0.018, 3), eo = [0, 0]; let lk = o.look ?? [0, 0]; if (el) { const d = [el[0] - c0[0], el[1] - c0[1]], l = Math.hypot(...d) || 1, m = Math.min(1, l / (k * 0.7)); lk = [d[0] / l * m, d[1] / l * m]; } void eo;
      const q = [lk[0] * cr + lk[1] * sr, -lk[0] * sr + lk[1] * cr], pu = S(cx + clamp(q[0], -1, 1) * 0.058, EY + clamp(q[1], -1, 1) * 0.058), pr = k * 0.0105;
      eyes += fill(blob(ring(0.188, 0.07, 1, [0, 0.006])), mix(M.clay, M.clayS, 0.45)) + fill(blob(ring(0.166, 0.06, 2, [0, 0.004])), mix(M.clayS, M.clay, 0.3)) + fill(blob(ring(0.143, 0.05, 5, [0, 0.002])), mix(M.clayD, M.clayS, 0.35)) + fill(w1, INK, 0.62) + fill(w2, M.crackD, 0.55) + fill(blob([S(cx - 0.125, EY - 0.02), S(cx - 0.09, EY - 0.132), S(cx, EY - 0.168), S(cx + 0.092, EY - 0.132), S(cx + 0.125, EY - 0.02), S(cx + 0.062, EY - 0.098), S(cx, EY - 0.117), S(cx - 0.062, EY - 0.098)]), M.crackD, 0.6); const bl = inked(blob(ball), E.eye, Math.max(2, lw * 0.9)) + clip(blob(ball), fill(blob(ring(0.122, 0.02, 6, [0.012 * dark, 0.012])).concat(blob(ring(0.1, 0.015, 7, [-0.012 * dark * -1 * -1, -0.008]))), E.eyeS, 0.55).replace("<path ", `<path fill-rule="evenodd" `) + (big || k > 300 ? fill([0, 1, 2, 3, 4, 5, 6].map((i) => { const f = i * 0.9 + s, a = [cx + 0.108 * Math.cos(f), EY + 0.108 * Math.sin(f)], b = [cx + 0.074 * Math.cos(f + 0.2 * jit(i, 8)), EY + 0.074 * Math.sin(f + 0.2)]; return swell(S(...a), add(lp(S(...a), S(...b), 0.5), [jit(i, s) * 0.006 * k, 0]), S(...b), k * 0.0016); }).join(""), M.clayS, 0.7) : "")) + `<ellipse cx="${f1(pu[0])}" cy="${f1(pu[1])}" rx="${f1(Math.max(1.4, pr * clamp(sv * 1.1, 0.35, 1)))}" ry="${f1(Math.max(1.4, pr))}" fill="${E.pupil}"/>`; eyes += bl; balls += bl;
    }
    // (in the dark of the hood only the balls stay)
    // nose: thin, one cut shadow, two dry slits
    let nose = ""; const ns = dark, v0 = Math.cos(yaw * D2R) > 0.1;
    if (v0) { const N = (q, b) => S(q, b);
      nose += fill(blob([N(0.012 * ns, -0.15), N(0.02 * ns, -0.06), N(0.022 * ns, 0.03), N(0.018 * ns, 0.105), N(0.05 * ns, 0.128), N(0.058 * ns, 0.1), N(0.045 * ns, 0.05), N(0.05 * ns, -0.02), N(0.06 * ns, -0.1)]), M.clayS, 0.5) + fill(blob([N(-0.004 * ns, -0.12), N(0.008 * ns, -0.02), N(0.01 * ns, 0.09), N(-0.006 * ns, 0.112), N(-0.035 * ns, 0.09), N(-0.026 * ns, 0.02)]), M.clayL, 0.6) + fill(blob([N(-0.045, 0.118), N(-0.02, 0.112), N(0, 0.122), N(0.02, 0.112), N(0.045, 0.118), N(0.03, 0.142), N(0, 0.15), N(-0.03, 0.142)]), M.clayS, 0.6)
        + fill(swell(N(-0.036, 0.13), N(-0.026, 0.112), N(-0.01, 0.128), k * 0.01) + swell(N(0.036, 0.13), N(0.026, 0.112), N(0.01, 0.128), k * 0.01) + swell(N(-0.05, 0.125), N(-0.062, 0.095), N(-0.043, 0.068), k * 0.005) + swell(N(0.05, 0.125), N(0.062, 0.095), N(0.043, 0.068), k * 0.005) + swell(N(-0.012, 0.142), N(0, 0.152), N(0.014, 0.141), k * 0.004), INK); }
    // mouth
    let mouth = ""; if (Math.cos(yaw * D2R) > 0.05) {
      const w = mo.w, sg = slim(MY), X = (q) => q * w, Q = (q, b) => { const a = ang(X(q), MY), v = surf(a, MY, false); return proj([v[0], b, v[2] - (Math.abs(q) > 0.7 ? 0.01 : 0) - (b > MY + 0.03 ? 0.02 : 0)]); }; void sg;
      const cu = (q) => mo.c * q * q, bow = (q) => Math.max(0, 1 - q * q) ** 0.62, uo = (q) => MY + cu(q) - mo.h * 0.16 * bow(q), li = (q) => MY + cu(q) + mo.h * 0.84 * bow(q) + 0.0016, qs = [-1, -0.82, -0.6, -0.38, -0.17, 0, 0.17, 0.38, 0.6, 0.82, 1];
      const up = (q) => uo(q) - mo.up * (1 - q * q) ** 0.8 * (1 - 0.2 * gs(q, 0.13)) - 0.002, lo = (q) => li(q) + mo.lo * (1 - q * q) ** 0.7 + 0.002;
      const U = [...qs.map((q) => Q(q, up(q))), ...qs.slice().reverse().map((q) => Q(q, uo(q)))], D = [...qs.map((q) => Q(q, li(q))), ...qs.slice().reverse().map((q) => Q(q, lo(q)))], O = [...qs.map((q) => Q(q, uo(q))), ...qs.slice().reverse().map((q) => Q(q, li(q)))];
      mouth += fill(blob([Q(-0.75, lo(-0.75) + 0.004), Q(-0.3, lo(0) + 0.012), Q(0.3, lo(0) + 0.014), Q(0.8, lo(0.75) + 0.002), Q(0.4, lo(0.4) - 0.01), Q(-0.4, lo(0.4) - 0.01)]), M.clayD, 0.6);
      if (mo.h > 0.0005) { const od = curve(O, true); mouth += inked(od, E.hole, lw * 0.6); let te = "", ts = ""; const N = gape > 0.5 ? 13 : big ? 21 : 17; if (mo.h > 0.012) for (let i = 0; i < N; i++) for (const s of [0, 1]) { const q = -0.9 + (1.8 * (i + 0.5 + s * 0.5 - 0.25)) / N, h = li(q) - uo(q), l = Math.min(h * 0.6, 0.02 + lerp(0.3, 0.14, gape) * h + 0.2 * rnd(i, s + 14) * h) * (0.75 + 0.5 * rnd(i, s + 11)), a = Q(q, s ? li(q) + 0.003 : uo(q) - 0.003), b = Q(q * 0.94 + 0.05 * jit(i, s) + (gape * wind * 0.02), s ? li(q) - l : uo(q) + l), d = spike(a, b, k * 0.004 * jit(i, s + 4), k * lerp(0.0095, 0.0085, gape)); if (s) te += d; else ts += d; } mouth += clip(od, `<path d="${ts}" fill="${mix(M.tooth, M.toothD, 0.35)}" stroke="${INK}" stroke-width="${f1(lw * 0.22)}"/><path d="${te}" fill="${M.tooth}" stroke="${INK}" stroke-width="${f1(lw * 0.22)}"/>`); }
      const lc = mix(M.lipL, M.clayS, 0.25); mouth += inked(curve(U, true, 0.12), mix(lc, M.clayD, 0.35), lw * 0.5) + inked(curve(D, true, 0.12), lc, lw * 0.5);
      let sp1 = "", hl = "", fine = ""; const Ns = big ? 34 : 15; for (let i = 0; i < Ns; i++) { const q = -0.86 + (1.72 * (i + 0.5 * rnd(i, 81))) / Ns, h = rnd(i, 82), h2 = rnd(i, 83); sp1 += swell(Q(q, uo(q)), Q(q * 0.99, lerp(uo(q), up(q), 0.5)), Q(q * 0.97, lerp(uo(q), up(q), 0.45 + 0.5 * h)), k * (0.0022 + 0.0035 * h2 ** 3)) + swell(Q(q, li(q)), Q(q * 1.01, lerp(li(q), lo(q), 0.5)), Q(q * 0.98, lerp(li(q), lo(q), 0.4 + 0.55 * h2)), k * (0.0022 + 0.004 * h ** 3)); if (h > 0.4) hl += swell(Q(q + 0.02, lerp(li(q), lo(q), 0.25)), Q(q + 0.05, lerp(li(q), lo(q), 0.38)), Q(q + 0.09, lerp(li(q), lo(q), 0.3)), k * 0.006); if (big) fine += swell(Q(q, lerp(li(q), lo(q), 0.7)), Q(q + 0.02, lerp(li(q), lo(q), 0.8)), Q(q + 0.05, lerp(li(q), lo(q), 0.72)), k * 0.003) ; }
      mouth += fill(hl, mix(M.clayL, M.lipL, 0.4), 0.8) + fill(sp1 + fine, INK, 0.85) + fill(swell(Q(-1.02, MY + mo.c - 0.004), Q(-1.1, MY + mo.c + 0.004), Q(-1.2, MY + mo.c + 0.022), k * 0.004) + swell(Q(1.02, MY + mo.c - 0.004), Q(1.1, MY + mo.c + 0.004), Q(1.2, MY + mo.c + 0.022), k * 0.004), INK, 0.9);
    }
    if (!black) F += shade + inner + eyes + nose + mouth;
    // roots grow out of the holes, crumbs fall
    const rt = []; HOLES.forEach((h, i) => { const c = C(...h.c); if (Math.cos(h.c[0] / 0.37 + yaw * D2R) < 0.12) return; const s = h.c[0] < 0 ? -1 : 1; for (let j = 0; j < (i === 3 ? 0 : i === 2 ? 2 : 4); j++) { const a0 = (s < 0 ? 180 : 0) + s * (i === 2 ? -30 : 1) * (-26 + j * 24) + roll, L2 = k * (0.17 + 0.13 * rnd(i, j)) * (i === 2 ? 0.7 : 1); rt.push({ at: add(c, [jit(i, j) * 0.022 * k, jit(j, i) * 0.03 * k]), ang: a0, len: L2, w: k * 0.019 * (1 - j * 0.16), n: 4 }); } });
    if (o.veil) { const e = [-0.62, -0.5, -0.36, -0.22, -0.1, 0, 0.12, 0.24, 0.38, 0.5, 0.62].map((q, i) => { const v = proj([q, 0.02 + 0.03 * jit(i, 88) + 0.07 * q * q, 0.34]); return v; }); F += `<path d="${curve(e)}L${P(proj([0.8, -0.9, 0]))}L${P(proj([-0.8, -0.9, 0]))}Z" fill="${E.hole}" opacity="${Math.round(o.veil * 94) / 100}"/>`; }
    if (o.dim) F += `<path d="${sil}" fill="${E.hole}" opacity="${Math.round(o.dim * 100) / 100}"/>` + balls;
    F += roots(rt, { sway: wind + 0.25 * Math.sin(t * 1.3), seed: 4, lw: lw * 0.5 });
    if (crumbs > 0) { let c1 = ""; for (let i = 0; i < 14; i++) { const T = 0.7 + 0.5 * rnd(i, 91), n0 = t / T + rnd(i, 92), u = n0 - Math.floor(n0), id = Math.floor(n0) * 17 + i, src = S(jit(id, 1) * 0.16, 0.12 + 0.3 * rnd(id, 2)), r = k * (0.004 + 0.008 * rnd(id, 3)) * sm(0, 0.08, u) * sm(1, 0.8, u) * crumbs, q = [src[0] + jit(id, 4) * 0.08 * k * u + wind * 0.05 * k * u, src[1] + 0.62 * k * u * u]; if (r > 0.4) c1 += poly([0, 1, 2, 3, 4].map((j) => { const f = j * 1.257 + id + u * 4; return add(q, [Math.cos(f), Math.sin(f)], r * (0.7 + 0.5 * rnd(id, j + 9))); })); } F += `<path d="${c1}" fill="${M.clay}" stroke="${INK}" stroke-width="${f1(lw * 0.35)}"/>`; }
  }
  // the near edge of the hood covers the face, the far edge does not
  if (hood && F && cy > 0) { const sh = [sy * 0.55 * k * cr, sy * 0.55 * k * sr], h = hull([...p0, ...p0.map((p) => add(p, sh))]); F = clip(blob(h), F); }
  const svg = cy > 0 ? ragS + hoodSvg + inside + lipS + F + rim : F + ragS + hoodSvg;
  return { svg, at, hood: hoodSvg, faceOnly: F };
}
