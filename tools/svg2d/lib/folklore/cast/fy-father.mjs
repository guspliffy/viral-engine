// The ladle (Funayurei): THE DROWNED FATHER. Designer T, 23 Dec 2026. Truth: crop-father (living), crop-face + D's heads (what the sea made of him), key-I6 (his arm). USAGE: see below (header is written with the last version).
import * as FY from "../../legend-fy-look.mjs";
import { hand, path, sample, tubePts, taperLine, f1, l2, ease, lineW, cord } from "./fy-hands.mjs";
import { pens, inkP, shells, shell, hull, sm } from "./fy-dead-head.mjs";
import { ladle } from "./fy-ladle.mjs";
import { logHead, logArm } from "../../limbs.mjs";
const { M, E, hash, clamp, lerp, mix } = FY, D = Math.PI / 180, TAU = Math.PI * 2;
export const SWAY = (t) => Math.sin(t / 4.2 * TAU);

// ---------- his skull: broad, strong jaw, cheeks fallen in. y, half width, front depth, back depth, centre z (mouth closed, y -.5 crown .. .5 chin)
const RINGS = [[-0.5, 0.06, 0.07, 0.09, -0.03], [-0.485, 0.13, 0.14, 0.17, -0.03], [-0.45, 0.196, 0.21, 0.26, -0.03], [-0.39, 0.244, 0.258, 0.32, -0.03], [-0.3, 0.272, 0.29, 0.352, -0.03], [-0.2, 0.28, 0.303, 0.356, -0.03], [-0.1, 0.284, 0.3, 0.34, -0.03], [-0.02, 0.298, 0.292, 0.31, -0.02], [0.05, 0.286, 0.284, 0.26, 0], [0.11, 0.258, 0.27, 0.21, 0.02], [0.18, 0.246, 0.262, 0.17, 0.03], [0.26, 0.238, 0.25, 0.14, 0.04], [0.34, 0.216, 0.226, 0.11, 0.055], [0.41, 0.176, 0.196, 0.09, 0.07], [0.46, 0.13, 0.166, 0.07, 0.08], [0.5, 0.07, 0.12, 0.05, 0.09]];
function solid(o) {
  const yaw = (o.yaw ?? 0) * D, pit = (o.pitch ?? 0) * D, rol = (o.roll ?? 0) * D, k = o.k ?? 420, X0 = o.x ?? 540, Y0 = o.y ?? 960, cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pit), sp = Math.sin(pit), cr = Math.cos(rol), sr = Math.sin(rol);
  const ring = (y) => { y = clamp(y, -0.5, 0.5); let i = 0; while (i < RINGS.length - 2 && RINGS[i + 1][0] < y) i++; const a = RINGS[i], b = RINGS[i + 1], u = (y - a[0]) / (b[0] - a[0]); return a.map((v, j) => lerp(v, b[j], u)); };
  const loc = (x, y, z) => { const x1 = x * cy + z * sy, z1 = -x * sy + z * cy, y2 = y * cp + z1 * sp, z2 = -y * sp + z1 * cp, s = 1 / (1 - z2 * 0.3); return [x1 * s, y2 * s, z2]; }, scr = (q) => [X0 + (q[0] * cr - q[1] * sr) * k, Y0 + (q[0] * sr + q[1] * cr) * k];
  let yT = -0.5; { let best = 9; for (let y = -0.5; y <= 0.05; y += 0.02) { const r = ring(y), q = loc(0, y, r[4] + r[2])[1]; if (q < best) { best = q; yT = y; } } } if (cy < 0) yT = -0.5;
  const surf = (th, y, lift = 0) => { const r = ring(y), c = Math.cos(th), s = Math.sin(th); return [(r[1] + lift) * s, y, r[4] + (c > 0 ? (r[2] + lift) * Math.pow(c, 0.85) : (r[3] + lift) * c)]; };
  // the visible half of the ring: a mark past the edge lies ON the edge, never behind it
  const S = (deg, y, lift = 0) => { y = Math.max(y, yT); let th = deg * D; const r = ring(y); if (Math.abs(sy) > 1e-4 || Math.abs(th) > Math.PI / 2) { const hi = Math.atan2(r[1] * cy, (sy > 0 ? r[2] : r[3]) * sy), lo = Math.atan2(r[1] * cy, (sy > 0 ? r[3] : r[2]) * sy) - Math.PI, m = (hi + lo) / 2; let d = th - m; d -= Math.round(d / TAU) * TAU; th = clamp(m + d, lo, hi); } return scr(loc(...surf(th, y, lift))); };
  const thOf = (x, y) => Math.asin(clamp(x / ring(y)[1], -1, 1)) / D, F = (x, y, lift = 0) => S(thOf(x, y), y, lift), P3 = (x, y, z) => scr(loc(x, y, z));
  const outline = (N) => { const pts = RINGS.map((r) => Array.from({ length: 16 }, (_, i) => loc(...surf((i / 16 * 2 - 1) * Math.PI, r[0])))), hs = []; for (let i = 0; i < pts.length - 1; i++) hs.push(hull([...pts[i], ...pts[i + 1]])); const c = loc(0, -0.02, 0), out = [];
    for (let i = 0; i < N; i++) { const a = i / N * TAU, dx = Math.sin(a), dy = -Math.cos(a); let R = 0; for (const h of hs) for (let j = 0; j < h.length; j++) { const p = h[j], q = h[(j + 1) % h.length], px = p[0] - c[0], py = p[1] - c[1], ex = q[0] - p[0], ey = q[1] - p[1], den = dx * ey - dy * ex; if (Math.abs(den) < 1e-9) continue; const s = (px * ey - py * ex) / den, u = (px * dy - py * dx) / den; if (s > R && u >= -1e-6 && u <= 1.000001) R = s; } out.push([c[0] + dx * R, c[1] + dy * R]); } return out.map(scr); };
  return { k, S, F, P3, thOf, ring, outline, yT, yaw: o.yaw ?? 0, pitch: o.pitch ?? 0, dir: [cr, sr], down: [-sr, cr] };
}
// ---------- typed marks, right half (hh)
const HOLLOW = [[0.292, 0.035], [0.25, 0.05], [0.2, 0.06], [0.165, 0.095], [0.168, 0.15], [0.18, 0.22], [0.21, 0.25], [0.24, 0.2], [0.262, 0.12]], CORE = [[0.262, 0.065], [0.22, 0.08], [0.192, 0.11], [0.2, 0.17], [0.215, 0.2], [0.235, 0.15]];
const TEMPLE = [[0.284, -0.26], [0.24, -0.24], [0.226, -0.18], [0.244, -0.1], [0.284, -0.05]], NASO = [[0.066, 0.075], [0.102, 0.11], [0.132, 0.155], [0.145, 0.2]];
const SHADE = [[0.1, -0.52], [0.175, -0.43], [0.165, -0.36], [0.22, -0.28], [0.212, -0.2], [0.236, -0.1], [0.244, -0.03], [0.18, 0.04], [0.14, 0.085], [0.16, 0.16], [0.17, 0.26], [0.13, 0.36], [0.08, 0.42], [0.07, 0.47], [0.03, 0.52]];
// the short wet beard: upper edge from the sideburn over the cheek to the moustache, then the mouth's window
const BEARD = [[0.302, -0.06], [0.283, 0.02], [0.268, 0.1], [0.246, 0.165], [0.212, 0.205], [0.178, 0.2], [0.148, 0.178], [0.108, 0.158], [0.062, 0.15], [0.024, 0.158], [0, 0.17]], WINDOW = [[0, 0.244], [0.05, 0.238], [0.09, 0.248], [0.116, 0.272], [0.098, 0.296], [0.066, 0.308], [0.03, 0.302], [0, 0.298]];
const oval = (cx, cy, rx, ry, N, j = 0, s = 1) => Array.from({ length: N }, (_, i) => { const a = i / N * TAU, q = 1 + (hash(s * 13 + i * 1.7) * 2 - 1) * j; return [cx + Math.cos(a) * rx * q, cy + Math.sin(a) * ry * q]; });
export const skin = () => { const f = mix(M.dskin, M.shell, 0.04); return { f, s: M.dskinS, d: M.dskinD, l: M.dskinL, hole: M.hole, hair: M.dhair, hairD: M.dhairS, hairL: mix(M.dhair, M.glint, 0.42), lip: M.dlip }; };

export function fatherHead(o = {}) {
  const G = solid(o), { k, F, S, P3 } = G, t = o.t ?? 0, w = o.lw ?? lineW(k), iw = w * 0.55, c = skin(), sorrow = clamp(o.sorrow ?? 0.4), soft = clamp(o.soft ?? 0), yw = G.yaw, near = Math.abs(yw) < 1 ? 0 : yw > 0 ? -1 : 1, face = Math.abs(yw) < 100, g = o.grav ?? [0, 1], drag = o.drag ?? [0, 0];
  const own = !o.shells, sy = o.shells ?? shells(), light = o.light ?? (o.rim ? [o.rim.side, -0.5] : [-0.5, -0.8]), sh = light[0] * G.dir[0] + light[1] * G.dir[1] > 0 ? -1 : 1, FF = (A, s = 1, l = 0) => A.map((p) => F(p[0] * s, p[1], l)), mir = (A) => [...A.map((p) => [-p[0], p[1]]).reverse(), ...A];
  const N = 72, OUT = G.outline(N), od = path(OUT), id = FY.uid("h"), cid = FY.uid("c"), B = pens(), Q = pens(), eyeC = 0.143, eyeY = -0.105, er = 0.087;
  // a wet strand: sticks to the skull through its typed points, then falls and trails (gravity + drag)
  const fall = (P, len, sd, n = 4, sway = 1) => { const q = P.slice(), b = P[P.length - 1], a = P[P.length - 2] ?? [b[0], b[1] - 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, d = [(b[0] - a[0]) / L, (b[1] - a[1]) / L]; let p = b; for (let i = 1; i <= n; i++) { const u = i / n, z = [lerp(d[0], g[0], Math.min(1, u * 1.6)) + (hash(sd + i) - 0.5) * 0.3 + (0.1 * sway * Math.sin(t * 1.5 + sd - i * 0.8)) * u - drag[0] / k * 2.2 * u, lerp(d[1], g[1], Math.min(1, u * 1.6)) - drag[1] / k * 2.2 * u], l = Math.hypot(...z) || 1; p = [p[0] + z[0] / l * len * k / n, p[1] + z[1] / l * len * k / n]; q.push(p); } return q; };
  // ---- behind the skull: the loose half of the topknot, hair at the nape
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const u = i / 5, th = s * lerp(96, 165, u); B.line(fall([S(th, Math.abs(yw) > 100 ? 0.0 : -0.2), S(th * 1.02, 0.08)], 0.3 * (0.6 + 0.7 * hash(i * 3 + s)), i * 5 + s), 0.075 * k, c.hair, { a: 0, b: 0.7 }); }
  const ks = 1, kb = P3(0.03, -0.47, -0.14), kt = P3(0.075 + 0.02 * SWAY(t), -0.615, -0.17), kr = P3(0.17, -0.6, -0.15), up = [kt[0] - kb[0], kt[1] - kb[1]];
  // ---- ears
  const ear = (s) => { const e = (u, y) => P3(s * (0.272 + 0.085 * u), y * 0.88, -0.05 - 0.075 * u), C = [e(-0.15, -0.085), e(0.45, -0.12), e(1.05, -0.085), e(1, 0.01), e(0.66, 0.08), e(0.5, 0.15), e(0.12, 0.165), e(-0.2, 0.09)], q = pens(); q.fill([e(0.3, -0.07), e(0.8, -0.055), e(0.74, 0.02), e(0.44, 0.07), e(0.3, 0.02)], c.d); q.line([e(0.1, -0.085), e(0.62, -0.1), e(0.9, -0.05), e(0.82, 0.03)], iw * 0.7); return inkP(path(C), s === sh ? c.s : c.f, w * 0.8) + q.svg(); };
  const nearS = near || -sh, turned = Math.abs(yw) > 100;
  let front = own ? sy.defs : "", back = (turned ? "" : B.svg()) + ear(-nearS);
  const slot = front.length; front += inkP(od, c.f, w).replace("<path ", `<path id="${id}" `) + `<clipPath id="${cid}"><use href="#${id}"/></clipPath><g clip-path="url(#${cid})">`;
  const lk = o.look ?? [0, 0], eyes = {}, ls = -sh, sl = Math.sin(t * 0.55) * 0.016;
  if (face) {
    { const Z = SHADE.map((p) => F(p[0] * sh, p[1])), ex = []; for (const y of [0.5, 0.4, 0.25, 0.1, -0.04, -0.2, -0.35, -0.48]) { const p = S(sh * 95, y), m = F(0, y); ex.push([p[0] + (p[0] - m[0]) * 0.25, p[1] + (p[1] - m[1]) * 0.25]); } Q.fill([...Z, ...ex], c.s); }
    if (G.pitch < -8) { const J = [[-0.31, 0.02], [-0.25, 0.16], [-0.22, 0.32], [-0.15, 0.44], [-0.06, 0.496], [0.06, 0.496], [0.15, 0.44], [0.22, 0.32], [0.25, 0.16], [0.31, 0.02]].map((p) => S(Math.sign(p[0]) * Math.min(84, Math.abs(G.thOf(p[0], p[1]))), p[1])), e = [G.down[0] * k, G.down[1] * k]; Q.fill([...J.map((p) => [...p, 1]), [J[9][0] + e[0], J[9][1] + e[1], 1], [J[0][0] + e[0], J[0][1] + e[1], 1]], mix(c.s, c.d, 0.35)); }
    Q.fill(FF([[-0.06, -0.3], [0.05, -0.29], [0.02, -0.25], [-0.1, -0.26]]), mix(c.f, M.shellD, 0.2)); Q.fill(FF([[0.2, 0.0], [0.25, 0.03], [0.2, 0.05], [0.14, 0.035]], -sh), mix(c.f, M.shellD, 0.2));
    for (const s of [-1, 1]) { Q.fill(FF(TEMPLE, s), s === sh ? mix(c.s, c.d, 0.5) : c.s); Q.fill(FF(HOLLOW, s), s === sh ? c.d : mix(c.s, c.d, 0.3)); Q.fill(FF(CORE, s), s === sh ? mix(c.d, c.hole, 0.7) : mix(c.d, c.hole, 0.35)); }
    for (const s of [-1, 1]) { Q.line(FF([[0.24, 0.05], [0.222, 0.11], [0.214, 0.19]], s), 0.02 * k, s === sh ? c.s : c.f, { a: 0.2, b: 0.2, st: 1 }); }
    // wet light on the bones
    for (const A of [[[0.03 + sl, -0.335], [0.1 + sl, -0.325], [0.15 + sl, -0.275], [0.13 + sl, -0.26], [0.09 + sl, -0.295], [0.035 + sl, -0.305]], [[0.255, 0.01], [0.215 + sl * 0.6, 0.012], [0.172 + sl * 0.6, 0.036], [0.184, 0.05], [0.225, 0.04], [0.26, 0.032]], [[-0.02 + sl, -0.33], [0.008 + sl, -0.336], [0.012 + sl, -0.31], [-0.012 + sl, -0.305]]]) Q.fill(FF(A, ls), c.l);
    // the caves; sorrow lifts their inner corner
    const tilt = (p, s) => { const u = clamp(0.5 - (p[0] * s - eyeC) / 0.2); return [p[0], p[1] + (p[1] < eyeY ? lerp(0.016, -0.026, u) * sorrow - 0.008 * soft : -0.012 * soft)]; };
    for (const s of [-1, 1]) { const cx = eyeC * s, ov = (rx, ry, sd, dy = 0, j = 0.05) => oval(cx, eyeY + dy, rx, ry, 12, j, sd).map((p) => F(...tilt(p, s)));
      Q.fill(ov(0.118, 0.112, s + 5, 0.012), s === sh ? mix(c.s, c.d, 0.55) : c.s); Q.fill(ov(0.104, 0.093, s + 9, 0.004, 0.04), c.d); Q.fill(ov(er, er * 0.93, s * 2 + 3), c.hole);
      for (let i = 0; i < 4; i++) { const r = 0.097 + i * 0.012; Q.line([20, 55, 90, 125, 158].map((a) => F(s * (eyeC + Math.cos((a + i * 5) * D) * r * 1.08), eyeY + 0.006 + Math.sin((a + i * 5) * D) * r)), iw * (0.75 - i * 0.12)); }
      // the heavy ridge over each cave: it carries the little he shows
      Q.fill([[0.03, -0.185], [0.075, -0.222], [0.14, -0.226], [0.2, -0.205], [0.245, -0.16], [0.236, -0.15], [0.19, -0.188], [0.13, -0.2], [0.075, -0.192]].map(([x, y]) => { const u = clamp(1 - (x - 0.03) / 0.21); return F(s * x, y + lerp(0.018, -0.032, u) * sorrow + 0.014 * (1 - sorrow) * u * (1 - soft)); }), s === ls ? c.l : mix(c.f, c.l, 0.25));
      Q.line([[0.034, -0.176], [0.08, -0.204], [0.14, -0.205], [0.2, -0.186], [0.246, -0.142]].map(([x, y]) => { const u = clamp(1 - (x - 0.03) / 0.21); return F(s * x, y + lerp(0.018, -0.032, u) * sorrow + 0.014 * (1 - sorrow) * u * (1 - soft)); }), iw * 1.7, E.ink, { a: 0.2, b: 0.4 });
      Q.line(FF([[0.018, -0.2 - 0.02 * sorrow], [0.022, -0.17], [0.036, -0.14]], s), iw * 0.9 * (1 - 0.6 * soft)); if (sorrow > 0.15) Q.line(FF([[0.03, -0.232 - 0.03 * sorrow], [0.055, -0.25 - 0.03 * sorrow], [0.085, -0.246 - 0.016 * sorrow]], s), iw * sorrow); }
    for (const [y, a, b, ww] of [[-0.3, -0.13, 0.1, 0.7], [-0.272, -0.16, 0.15, 0.85]]) Q.line([0, 0.25, 0.5, 0.75, 1].map((u) => F(lerp(a, b, u), y + (0.012 - 0.03 * sorrow) * Math.cos((u - 0.5) * 5) + 0.005 * hash(u * 9 + y))), iw * ww * (1 - 0.4 * soft));
    // cheek lines, a vein, salt
    for (const s of [-1, 1]) { Q.line(FF(NASO, s), iw); Q.line(FF([[0.296, 0.01], [0.255, 0.04], [0.205, 0.052], [0.172, 0.08]], s), iw); Q.line(FF([[0.096, 0.03], [0.14, 0.035], [0.19, 0.012]], s), iw * 0.6); }
    const vc = mix(c.s, M.seaL, 0.45); Q.line(FF([[0.245, -0.26], [0.22, -0.23], [0.23, -0.2], [0.2, -0.18]], ls), iw * 0.8, vc); Q.line(FF([[0.17, 0.05], [0.19, 0.075], [0.18, 0.1]], ls), iw * 0.6, vc);
    for (let i = 0; i < 16; i++) { const p = F(lerp(-0.22, 0.22, hash(i * 3.1)), lerp(-0.3, 0.12, hash(i * 5.3))), r = k * (0.0022 + 0.003 * hash(i + 2)); Q.fill(`M${f1(p[0] - r)} ${f1(p[1])}a${f1(r)} ${f1(r)} 0 1 0 ${f1(2 * r)} 0a${f1(r)} ${f1(r)} 0 1 0 ${f1(-2 * r)} 0`, i % 3 ? c.s : c.l); }
  }
  // ---- beard: one black shape with a skin window for the closed mouth
  if (Math.abs(yw) < 150) {
    const sb = (q) => [[q * 100, -0.05], [q * 92, 0.06], [q * 84, 0.13]].map(([a, y]) => S(a, y, 0.004)), edge = (q) => BEARD.slice(1).map((p) => F(p[0] * q, p[1], 0.004)), low = []; { const m = P3(0, 0.1, 0), a0 = [-1.1, -0.8, -0.5, -0.2, 0, 0.2, 0.5, 0.8, 1.1]; for (const a of a0) low.push([m[0] + (G.down[0] * Math.cos(a) + G.dir[0] * Math.sin(a) ) * k * 0.62, m[1] + (G.down[1] * Math.cos(a) + G.dir[1] * Math.sin(a)) * k * 0.62]); }
    const top = [...sb(1).slice(0, 1), ...edge(1), ...edge(-1).reverse().slice(1), ...sb(-1).slice(0, 1)];
    Q.fill([...top, ...low], c.hair);
    // hatched edge on the cheek: short wet hairs
    if (face) for (const s of [-1, 1]) for (const [x0, y0, x1, y1, ww] of [[0.284, -0.02, 0.262, 0.045, 1.2], [0.272, 0.06, 0.247, 0.115, 1], [0.252, 0.125, 0.222, 0.168, 1.3], [0.232, 0.17, 0.196, 0.196, 0.9], [0.2, 0.2, 0.164, 0.172, 1.1]]) Q.line(FF([[x0, y0 + 0.03], [(x0 + x1) / 2 + 0.004, (y0 + y1) / 2 + 0.008], [x1, y1 - 0.012]], s, 0.004), iw * ww, c.hair, { a: 0, b: 0.8, st: 2 });
    for (const s of [-1, 1]) for (const [x0, y0, x1, y1, ww] of [[0.27, 0.12, 0.245, 0.24, 1], [0.235, 0.22, 0.2, 0.34, 1.2], [0.2, 0.24, 0.17, 0.37, 0.8], [0.15, 0.33, 0.11, 0.44, 1.1], [0.09, 0.35, 0.07, 0.46, 0.9], [0.03, 0.36, 0.025, 0.47, 1], [0.155, 0.2, 0.17, 0.27, 0.8], [0.085, 0.188, 0.13, 0.222, 0.9]]) Q.line(FF([[x0, y0], [(x0 + x1) / 2 + 0.006, (y0 + y1) / 2], [x1, y1]], s, 0.004), iw * ww * 1.2, s === ls ? c.hairL : mix(c.hair, c.hairL, 0.45), { a: 0.5, b: 0.5, st: 1 });
    if (face) { // the closed mouth: grey lips, one dark line, corners that hang a little
      const dn = 0.012 + 0.016 * sorrow - 0.008 * soft; Q.fill(mir(WINDOW).map((p) => F(p[0], p[1])), mix(c.s, c.f, 0.2)); Q.fill(FF([[-0.075, 0.3], [0.075, 0.3], [0.05, 0.318], [0, 0.312], [-0.05, 0.318]]), c.s);
      Q.fill(FF([[-0.106, 0.268 + dn * 0.7], [-0.06, 0.252], [-0.02, 0.248], [0, 0.252], [0.02, 0.248], [0.06, 0.252], [0.106, 0.268 + dn * 0.7], [0.05, 0.268], [0, 0.267], [-0.05, 0.268]]), mix(c.lip, c.s, 0.25)); Q.fill(FF([[-0.08, 0.27 + dn * 0.4], [0, 0.268], [0.08, 0.27 + dn * 0.4], [0.045, 0.285], [0, 0.289], [-0.045, 0.285]]), mix(c.lip, c.s, 0.6));
      Q.line(FF([[-0.114, 0.272 + dn], [-0.07, 0.264 + dn * 0.2], [-0.02, 0.267], [0.02, 0.267], [0.07, 0.264 + dn * 0.2], [0.114, 0.272 + dn]]), iw * 1.5, E.ink, { a: 0.2, b: 0.2 }); Q.line(FF([[-0.03, 0.283], [0.0, 0.286], [0.035, 0.283]]), 0.005 * k, c.f, { st: 1 });
      Q.fill(FF([[-0.022, 0.318], [0.022, 0.318], [0.034, 0.36], [0, 0.37], [-0.034, 0.36]]), c.hair); Q.line(FF([[0.066, 0.215], [0.084, 0.24], [0.09, 0.262]]), iw * 1.4, c.hair, { a: 0, b: 0.6, st: 1 }); Q.line(FF([[-0.03, 0.215], [-0.045, 0.235], [-0.052, 0.256]]), iw * 1.2, c.hair, { a: 0, b: 0.6, st: 1 }); }
  }
  let noseBack = ""; const NQ = pens();
  if (face) { // ---- nose, broader than theirs: it stands past the outline when he turns
    const y0 = 0.066, H = hull([F(-0.025, -0.15, 0.01), F(0.025, -0.15, 0.01), F(-0.031, -0.06, 0.035), F(0.031, -0.06, 0.035), F(-0.042, 0.03, 0.08), F(0.042, 0.03, 0.08), F(0, 0.055, 0.105), F(-0.07, 0.058, 0.02), F(0.07, 0.058, 0.02), F(-0.06, 0.09, 0.02), F(0.06, 0.09, 0.02), F(0, 0.1, 0.055)]);
    if (Math.abs(yw) > 20) noseBack = inkP(path(H), c.f, w);
    NQ.fill(H, c.f); NQ.fill([F(sh * 0.008, -0.15, 0.012), F(sh * 0.012, -0.06, 0.05), F(sh * 0.024, 0.025, 0.095), F(sh * 0.006, 0.082, 0.085), F(sh * 0.048, 0.094, 0.035), F(sh * 0.072, 0.066, 0.018), F(sh * 0.056, 0.015, 0.02), F(sh * 0.036, -0.07, 0.012), F(sh * 0.03, -0.15, 0.004)], c.s);
    for (const s of [-1, 1]) NQ.fill([F(s * 0.014, 0.085, 0.068), F(s * 0.032, 0.076, 0.062), F(s * 0.055, 0.084, 0.03), F(s * 0.043, 0.098, 0.034), F(s * 0.016, 0.098, 0.055)], c.hole);
    const q = Math.min(1, Math.abs(yw) / 38), fs = near ? -near : 1; NQ.line([F(fs * 0.034 * (1 - q), -0.14, 0.012), F(fs * 0.034 * (1 - q), -0.05, 0.04), F(fs * 0.045 * (1 - q), 0.025, 0.095), F(0, 0.06, 0.11), F(0, 0.095, 0.075)], iw * (0.6 + 0.5 * q), E.ink, { a: 0.4, b: 0.15 }); for (const s of [-1, 1]) NQ.line([F(s * 0.058, 0.025, 0.022), F(s * 0.076, 0.06, 0.018), F(s * 0.064, 0.092, 0.018), F(s * 0.04, 0.088, 0.05)], iw);
    NQ.fill([F(-sh * 0.014, -0.1, 0.026), F(-sh * 0.002, -0.04, 0.055), F(-sh * 0.007, 0.035, 0.1), F(-sh * 0.022, 0.03, 0.096), F(-sh * 0.02, -0.05, 0.045)], c.l);
    // ---- the pinpoints: they alone move
    for (const s of [-1, 1]) { const p = F(eyeC * s + clamp(lk[0], -1, 1) * 0.047, eyeY + clamp(lk[1], -1, 1) * 0.04, -0.05), r = k * (0.0135 + 0.0025 * soft); eyes[s] = p; const ci = (q) => `M${f1(p[0] - q)} ${f1(p[1])}a${f1(q)} ${f1(q)} 0 1 0 ${f1(2 * q)} 0a${f1(q)} ${f1(q)} 0 1 0 ${f1(-2 * q)} 0`; if (Math.abs(yw + s * 26) < 80) { Q.fill(ci(r * (2.1 + 0.5 * soft)), E.pinGlow, 0.24); Q.fill(ci(r), E.pin); } }
  }
  // ---- hair: pulled back wet and flat to the knot; typed hairline, then over the skull
  { const HL = [[0, -0.382], [15, -0.392], [32, -0.372], [46, -0.318], [56, -0.255], [60, -0.19], [66, -0.12], [73, -0.075], [80, -0.03], [96, -0.02], [120, 0.1], [150, 0.16], [180, 0.17]], full = [...HL.slice(1).reverse().map(([a, y]) => [-a, y]), ...HL];
    const vis = full.map(([a, y]) => S(a, y, 0.006)), crown = Array.from({ length: 13 }, (_, i) => S(180 - i * 30, -0.5, 0.02)), c0 = P3(0, -0.8, 0);
    // everything of the skull above the hairline: hairline, then out past the outline on both sides
    const ext = (p) => { const m = P3(0, 0, 0); return [m[0] + (p[0] - m[0]) * 1.5, m[1] + (p[1] - m[1]) * 1.5]; };
    if (!turned) { const L = vis.slice(3, -3), m = P3(0, 0, 0), an = (p) => Math.atan2((p[0] - m[0]) * G.dir[0] + (p[1] - m[1]) * G.dir[1], -((p[0] - m[0]) * G.down[0] + (p[1] - m[1]) * G.down[1])), a1 = Math.max(0.5, an(L[L.length - 1])), a0 = Math.min(-0.5, an(L[0])); Q.fill([...L, ...Array.from({ length: 9 }, (_, i) => { const a = lerp(a1, a0, i / 8); return [m[0] + (Math.sin(a) * G.dir[0] - Math.cos(a) * G.down[0]) * k * 0.8, m[1] + (Math.sin(a) * G.dir[1] - Math.cos(a) * G.down[1]) * k * 0.8]; })], c.hair); } else { Q.fill(OUT, c.hair); const s = yw > 0 ? -1 : 1; Q.fill([[s * 150, 0.2], [s * 120, 0.12], [s * 97, 0.0], [s * 80, 0.04], [s * 70, 0.2], [s * 90, 0.34], [s * 120, 0.42], [s * 160, 0.4], [s * 178, 0.3]].map(([a, y]) => S(a, y)), c.s); Q.fill([[s * 97, -0.04], [s * 84, 0.02], [s * 80, 0.2], [s * 88, 0.44], [s * 60, 0.5], [s * 50, 0.2], [s * 60, -0.05]].map(([a, y]) => S(a, y, 0.004)), c.hair); Q.line([S(s * 140, 0.2), S(s * 128, 0.3), S(s * 110, 0.38)], iw); }
    for (let i = 0; i < 22; i++) { const a = -165 + i * 15.7, y = full.reduce((m, [b, yy]) => Math.abs(b - a) < Math.abs(m[0] - a) ? [b, yy] : m, [999, 0])[1]; const rel = ((a + yw + 540) % 360) - 180; if (Math.abs(rel) > 88) continue; Q.line([S(a, y + 0.012, 0.006), S(a * 0.96 + 1, lerp(y, -0.47, 0.45), 0.008), S(a * 0.9 + 3, lerp(y, -0.47, 0.85), 0.01)], (0.008 + 0.008 * hash(i)) * k, i % 3 === 0 ? c.hairL : i % 3 === 1 ? c.hairD : mix(c.hair, c.hairL, 0.4), { a: 0.5, b: 0.2, st: 2 }); }
    if (face) { for (const [a, y, b, y1, e, y2, ww] of [[-14, -0.4, -26, -0.29, -21, -0.2, 0.02], [-20, -0.4, -36, -0.3, -44, -0.21, 0.013], [24, -0.4, 33, -0.32, 28, -0.24, 0.015], [50, -0.34, 62, -0.2, 58, -0.06, 0.022], [-56, -0.3, -66, -0.14, -61, 0.02, 0.018], [6, -0.38, 2, -0.31, 6, -0.26, 0.009]]) Q.line([S(a, y, 0.006), S((a + b) / 2 - 3, (y + y1) / 2, 0.008), S(b, y1, 0.008), S(e, y2, 0.006)], ww * k, c.hair, { a: 0.05, b: 0.75 }); }
  }
  front += Q.svg() + `</g>`; front = front.slice(0, slot) + noseBack + front.slice(slot) + NQ.svg(); if (turned) front += B.svg();
  // ---- the beard has thickness: a black edge outside the jaw, under the skull; and tips that drip
  if (Math.abs(yw) < 110) { const m = P3(0, 0.05, 0), run = OUT.filter((p) => ((p[0] - m[0]) * G.down[0] + (p[1] - m[1]) * G.down[1]) > k * 0.17 && ((p[0] - m[0]) * G.dir[0] + (p[1] - m[1]) * G.dir[1]) * Math.sign(-near || 1) > (near ? -0.12 * k : -9 * k)); if (run.length > 4) back += inkP(path(run.map((p, i) => { const q = 1.045 + 0.018 * hash(i * 1.7); return [m[0] + (p[0] - m[0]) * q, m[1] + (p[1] - m[1]) * q]; })), c.hair, w * 0.6); }
  { const R = pens(); if (Math.abs(yw) < 120) for (let i = 0; i < 11; i++) { const x = lerp(-0.17, 0.17, i / 10), a = F(x, 0.475 - x * x * 3.2, 0.0), l = (0.055 + 0.05 * hash(i * 2.3)) * k * (1 - Math.abs(x) * 2.2); if (Math.abs(G.thOf(x, 0.44) + yw) > 88) continue; const z = Math.sin(t * 1.6 + i) * 0.006 * k - drag[0] * 0.25; R.line([[a[0] - G.down[0] * 0.03 * k, a[1] - G.down[1] * 0.03 * k], [lerp(a[0], a[0] + g[0] * l, 0.5) + z * 0.3, a[1] + l * 0.5 * g[1]], [a[0] + g[0] * l + z, a[1] + g[1] * l]], 0.05 * k, c.hair, { a: 0, b: 0.8, st: 1 }); }
    front += R.svg(); }
  if (Math.abs(yw) < 172) front += ear(nearS);
  // ---- the topknot, half undone: a slack loop tied with cord-grass, one long tail that slipped out and hangs beside the face
  { const R = pens(), T = pens(), tail = o.tail ?? (yw > 20 ? -1 : 1), z = SWAY(t - 0.4) * 0.02;
    const bn = [P3(-0.06, -0.47, -0.12), P3(-0.12 + z, -0.56, -0.15), P3(-0.07 + z, -0.645, -0.17), P3(0.05 + z, -0.655, -0.17), P3(0.13 + z, -0.6, -0.16), P3(0.12 + z, -0.525, -0.14), P3(0.05, -0.475, -0.12)], bd = path(bn);
    const tl = fall([P3(0.02 * tail, -0.5, -0.12), P3(0.16 * tail, -0.51, -0.1), S(tail * 72, -0.36, 0.02), S(tail * 78, -0.14, 0.03)], 0.62, 7, 5), t2 = fall([P3(0.1 * tail, -0.5, -0.1), S(tail * 64, -0.4, 0.02), S(tail * 88, -0.2, 0.03)], 0.44, 11, 5), t3 = fall([P3(-0.08 * tail, -0.52, -0.14), P3(-0.17 * tail, -0.55, -0.14), P3(-0.22 * tail, -0.5, -0.12)], 0.12, 4, 3);
    for (const [q, ww] of [[tl, 0.07], [t2, 0.042], [t3, 0.032]]) T.line(q, ww * k + w * 1.1, E.ink, { a: 0.05, b: 0.7 }); for (const [q, ww] of [[tl, 0.07], [t2, 0.042], [t3, 0.032]]) T.line(q, ww * k, c.hair, { a: 0.05, b: 0.7 }); T.line(tl.map((p) => [p[0] - 0.012 * k, p[1]]), 0.011 * k, c.hairL, { a: 0.3, b: 0.7 }); T.line(t2.map((p) => [p[0] + 0.006 * k, p[1]]), 0.007 * k, mix(c.hair, c.hairL, 0.6), { a: 0.3, b: 0.7 });
    let kn = inkP(bd, c.hair, w * 0.9); R.line([bn[1], P3(-0.05 + z, -0.6, -0.12), P3(0.05 + z, -0.61, -0.12), bn[5]], 0.014 * k, c.hairL); R.line([P3(-0.09 + z, -0.545, -0.12), P3(0.0 + z, -0.57, -0.1), P3(0.1 + z, -0.545, -0.12)], 0.009 * k, mix(c.hair, c.hairL, 0.5)); R.line([P3(-0.08, -0.485, -0.06), P3(0, -0.472, -0.04), P3(0.08, -0.488, -0.06)], 0.04 * k + w, E.ink, { a: 0, b: 0 }); R.line([P3(-0.08, -0.485, -0.06), P3(0, -0.472, -0.04), P3(0.08, -0.488, -0.06)], 0.034 * k, M.drope, { a: 0, b: 0 }); R.line([P3(-0.07, -0.487, -0.06), P3(0, -0.476, -0.04), P3(0.07, -0.49, -0.06)], 0.008 * k, M.dropeD, { a: 0, b: 0 });
    const behind = G.pitch < -22; if (behind) back = T.svg() + kn + R.svg() + back; else front += T.svg() + kn + R.svg(); }
  // ---- few barnacles on ONE temple (his left)
  if (Math.abs(yw + 62) < 100 || Math.abs(yw) < 40) front += [[0.232, -0.23, 0.026], [0.2, -0.26, 0.019], [0.256, -0.185, 0.02], [0.215, -0.2, 0.013], [0.262, -0.25, 0.014]].map(([x, y, r], i) => { const th = G.thOf(x, y); if (Math.abs(th + yw) > 92) return ""; const p = S(th, y, 0.012); return shell(sy, p[0], p[1], r * k, i, hash(i) * 360); }).join("");
  if (o.rim) { const z = OUT.map((p, i) => { const a = OUT[(i + N - 1) % N], b = OUT[(i + 1) % N], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l]; }), run = [], R = pens(); let st = 0; while (st < N && z[st][0] * o.rim.side > 0.25) st++; for (let j = 0; j < N; j++) { const i = (st + j) % N; if (z[i][0] * o.rim.side > 0.25) run.push(i); else if (run.length > 3) break; else run.length = 0; } if (run.length > 3) { const rw = Math.max(3, k * 0.011); R.fill([...run.map((i) => [OUT[i][0] - z[i][0] * w * 0.2, OUT[i][1] - z[i][1] * w * 0.2]), ...[...run].reverse().map((i, j) => { const u = j / (run.length - 1), h = rw * (0.25 + 0.95 * Math.sin(Math.PI * u)) * (0.75 + 0.5 * hash(i + 3)); return [OUT[i][0] - z[i][0] * (h + w * 0.2), OUT[i][1] - z[i][1] * (h + w * 0.2)]; })], o.rim.col, o.rim.a ?? 0.9); front += R.svg(); } }
  const at = { crown: P3(0, -0.5, 0), chin: F(0, 0.5), mouth: F(0, 0.27), eyeL: eyes[-1], eyeR: eyes[1], neckTop: P3(0, 0.2, -0.06), jawL: S(-88, 0.2), jawR: S(88, 0.2), down: G.down, shells: sy };
  if (o.owner !== null) logHead({ owner: o.owner ?? "father", head: [o.x ?? 540, o.y ?? 960], rot: o.roll ?? 0, headH: k, headW: k * 0.58, jaw: at.neckTop, neckTop: o.neckTop ?? at.neckTop, neckBase: o.neckBase ?? [at.neckTop[0] + G.down[0] * k * 0.4, at.neckTop[1] + G.down[1] * k * 0.4], k: 1, view: "front", hidden: true });
  return { back, front, at };
}

// =================================================================== THE BODY
const L1 = 0.88, L2 = 0.86;   // upper arm, forearm (hh): never change inside a pose
const add = (a, b, q = 1) => [a[0] + b[0] * q, a[1] + b[1] * q], dst = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), angOf = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]) / D, pol = (a, r) => [Math.cos(a * D) * r, Math.sin(a * D) * r];
// elbow for a shoulder and a wrist; bend 1 | -1 = the side it points to. Too far: the shoulder comes after the hand.
export function ik(S, W, a, b, bend) { let d = dst(S, W); if (d > (a + b) * 0.995) { const q = (d - (a + b) * 0.995) / d; S = l2(S, W, q); d = dst(S, W); } d = Math.max(d, Math.abs(a - b) * 1.02 + 1); const c = clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1), h = angOf(S, W) + Math.acos(c) / D * bend; return { S, E: add(S, pol(h, a)), W }; }
const ink = (d, f, w) => inkP(d, f, w), P0 = (d, f, x = "") => d ? `<path d="${d}" fill="${f}"${x}/>` : "", LN = (P, w, c, x = "") => `<path d="${path(P, false)}" fill="none" stroke="${c}" stroke-width="${f1(w)}" stroke-linecap="round"${x}/>`;
const cloth = () => ({ f: mix(M.robe, M.robeL, 0.1), s: M.robeD, l: M.robeL, st: mix(M.stitch, M.robeL, 0.45), p: M.robeP, wet: mix(M.robeL, M.glint, 0.5), hole: M.hole });
const DASH = (k) => ` stroke-dasharray="${f1(k * 0.05)} ${f1(k * 0.035)}"`;

// a bare arm, shoulder to wrist, one skin (the hand's stub ends as wide as hw)
function limb(S, E, W, k, hw, o = {}) {
  S = l2(S, E, 0.45);
  const c = o.c ?? skin(), w = lineW(k), C = sample([S, l2(S, E, 0.4), l2(l2(S, E, 0.75), l2(E, W, 0.14), 0.5), l2(E, W, 0.35), l2(E, W, 0.7), W], 3), sw = (u) => lerp(0.125, 0.12, u / 0.5) * k, wd = (u) => u < 0.5 ? sw(u) : lerp(0.128 * k, hw, Math.pow((u - 0.5) * 2, 0.8)), a = angOf(E, W), up = pol(a - 90, 1), lit = up[1] < 0 ? 1 : -1;
  const q = pens(), side = (h, u0, u1, n = 6) => Array.from({ length: n }, (_, i) => { const u = lerp(u0, u1, i / (n - 1)), j = Math.min(C.length - 2, Math.floor(u * (C.length - 1))), v = u * (C.length - 1) - j, p = l2(C[j], C[j + 1], v), z = angOf(C[j], C[j + 1]) - 90 * lit; return add(p, pol(z, wd(u) * h)); });
  q.fill([...side(-0.98, 0.42, 0.99), ...side(-0.3, 0.42, 0.97).reverse()], c.s); q.fill([...side(0.82, 0.5, 0.86), ...side(0.5, 0.52, 0.82).reverse()], c.l); q.line(side(0.05, 0.6, 0.95), w * 0.45, c.s, { a: 0.4, b: 0.4 }); q.line(side(-0.15, 0.52, 0.8), w * 0.5, mix(c.s, M.seaL, 0.45), { a: 0.3, b: 0.5 }); q.line(side(0.3, 0.72, 0.98), w * 0.5, mix(c.s, M.seaL, 0.45), { a: 0.4, b: 0.3 });
  return ink(path(tubePts(C, wd, { tip: false, root: true })), c.f, w) + q.svg();
}
// the torn wet sleeve on that arm: ends behind the elbow, its lower side hangs, drips
function sleeve(S, E, W, k, o = {}) {
  const c = cloth(), w = lineW(k), t = o.t ?? 0, sd = o.seed ?? 1, to = o.to ?? 0.34, hang = (o.hang ?? 0.16) + 0.02 * Math.sin(t * 1.5 + sd), dr = o.drag ?? [0, 0], C = sample([add(S, o.into ?? [0, 0], k), l2(S, E, 0.5), l2(l2(S, E, 0.88), l2(E, W, 0.1), 0.5), l2(E, W, to)], 4), n = C.length - 1;
  const row = (h, sg) => C.map((p, i) => { const u = i / n, a = angOf(C[Math.max(0, i - 1)], C[Math.min(n, i + 1)]) * D, N = [Math.sin(a) * sg, -Math.cos(a) * sg], low = clamp(N[1] * 1.4), v = lerp(0.72, 1, clamp(u * 4)) * lerp(0.225, 0.2, Math.min(1, u * 1.5)) + (u > 0.6 ? (u - 0.6) * 0.14 : 0); return [p[0] + N[0] * v * k * h - dr[0] * u * low * 0.6, p[1] + N[1] * v * k * h + low * hang * k * u * u * h * 1.3 - dr[1] * u * low * 0.6]; });
  const A = row(1, 1), B = row(1, -1), aLow = A[n][1] > B[n][1], up = aLow ? B : A, lo = aLow ? A : B, e = C[n], ax = pol(angOf(C[n - 1], e), k), T = [];
  for (let i = 0; i <= 8; i++) { const u = i / 8, p = l2(up[n], lo[n], u), j = (i % 2 ? 0.05 : -0.015) + 0.035 * hash(sd + i * 1.9); T.push([p[0] + ax[0] * (j + 0.05 * Math.sin(u * 3.1)), p[1] + ax[1] * (j + 0.05 * Math.sin(u * 3.1)), 1]); }
  const m = l2(up[n], lo[n], 0.5), op = [up[n], add(l2(up[n], lo[n], 0.3), ax, 0.09), add(l2(up[n], lo[n], 0.75), ax, 0.1), lo[n], add(m, ax, -0.12)], back = ink(path(op), mix(c.s, c.hole, 0.45), w);
  const q = pens(), at = (u, h) => { if (o.grip) u = lerp(o.grip, 1, u); const i = Math.min(n - 1, Math.floor(u * n)), v = u * n - i, a = l2(up[i], up[i + 1], v), b = l2(lo[i], lo[i + 1], v); return l2(a, b, h); };
  q.fill([at(0.05, 0.98), at(0.2, 0.66), at(0.45, 0.6), at(0.62, 0.74), at(0.8, 0.58), at(1, 0.55), add(at(1, 0.8), ax, 0.02), at(1, 0.98), at(0.7, 0.99), at(0.4, 0.99)], c.s);
  q.line([at(0.08, 0.1), at(0.3, 0.07), at(0.52, 0.1)], 0.03 * k, c.wet, { a: 0.3, b: 0.5 }); q.line([at(0.7, 0.09), at(0.84, 0.08), at(0.97, 0.12)], 0.022 * k, c.wet, { a: 0.3, b: 0.4 });
  q.line([at(0.5, 0.12), at(0.56, 0.42), at(0.52, 0.72)], w * 0.8); q.line([at(0.62, 0.2), at(0.6, 0.5), at(0.68, 0.84)], w * 0.6); q.line([at(0.22, 0.9), at(0.32, 0.6), at(0.46, 0.45)], w * 0.7); q.line([at(0.82, 0.95), at(0.86, 0.7), at(0.8, 0.5)], w * 0.7);
  const pt = [at(0.24, 0.3), at(0.4, 0.26), at(0.44, 0.5), at(0.33, 0.6), at(0.22, 0.52)]; q.fill(pt, c.p); q.fill([at(0.72, 0.36), at(0.78, 0.3), at(0.83, 0.42), at(0.79, 0.55), at(0.73, 0.5)], c.hole); // a patch and a hole
  const od = path([...up, ...T, ...[...lo].reverse(), add(C[0], pol(angOf(C[1], C[0]), 0.13 * k))]); let s = ink(od, c.f, w) + q.svg() + LN([at(0.9, 0.06), at(0.89, 0.4), at(0.9, 0.9)], w * 0.45, c.st, DASH(k)) + LN([at(0.02, 0.34), at(0.2, 0.2), at(0.5, 0.2), at(0.68, 0.22)], w * 0.45, c.st, DASH(k)) + LN([...pt.map((p) => l2(p, at(0.33, 0.43), -0.12))], w * 0.4, c.st, DASH(k * 0.7));
  for (let i = 0; i < 4; i++) { const p = T[3 + i], T1 = 0.9 + 0.5 * hash(i + sd), u = ((t + hash(i * 3 + sd) * 2) % T1) / T1, l = k * (0.05 + 0.06 * hash(i + sd * 2)), f = u * u * 0.55 * k; s += P0(path(tubePts([p, [p[0], p[1] + l * 0.6], [p[0] - dr[0] * 0.05, p[1] + l]], (v) => k * 0.009 * (1 - 0.7 * v))), M.glint, ' opacity=".85"'); if (u > 0.05 && u < 0.85) s += `<ellipse cx="${f1(p[0])}" cy="${f1(p[1] + l + f)}" rx="${f1(k * 0.008)}" ry="${f1(k * 0.014)}" fill="${M.glint}" opacity=".85"/>`; }
  if (o.fade) s += `<path d="${od}" fill="url(#${o.fade})" stroke="url(#${o.fade})" stroke-width="${f1(w * 2)}"/>`;
  return { back, front: s, at };
}
// the clean round hole, shells round it, the sea running out of it
function belly(q, X, k, cx, cy, rx, ry, t, sy, len = 1) {
  const c = skin(), w = lineW(k), el = (a, b, dx = 0, dy = 0) => path(oval(cx + dx, cy + dy, a, b, 16, 0.025, 3).map(X)); let s = ink(el(rx * 1.16, ry * 1.14), c.s, w * 0.7) + P0(el(rx * 1.04, ry * 1.03), c.d) + ink(el(rx * 0.95, ry * 0.94), mix(c.d, c.hole, 0.5), w * 0.6) + P0(el(rx * 0.84, ry * 0.86, -0.02 * Math.sign(rx), -0.012), c.hole);
  for (let i = 0; i < 24; i++) { const a = i / 24 * TAU + hash(i * 1.3) * 0.2, low = Math.sin(a) * 0.5 + 0.5; if (hash(i * 7.7) > 0.5 + 0.55 * low) continue; const q0 = 1.07 + 0.13 * hash(i * 3.3), p = X([cx + Math.cos(a) * rx * q0, cy + Math.sin(a) * ry * q0]); s += shell(sy, p[0], p[1], k * (0.016 + 0.026 * hash(i * 5.1) * (0.4 + low)), i, hash(i) * 360); }
  const z = (i) => Math.sin(t * 3.2 + i * 1.7) * 0.012, y0 = cy + ry * 0.78, st = (x, ww, L, i) => path(tubePts([[cx + x, y0 - 0.02], [cx + x * 1.05 + z(i), y0 + 0.14], [cx + x * 0.9 + z(i + 1), y0 + 0.14 + L * 0.5], [cx + x * 0.8 + z(i + 2), y0 + 0.14 + L]].map(X), (u) => ww * k * (1 - 0.55 * u) * (1 + 0.14 * Math.sin(u * 9 - t * 9 + i))));
  s += P0(st(-0.075 * rx / 0.2, 0.022, 0.42 * len, 0) + st(0.0, 0.045, 0.75 * len, 1) + st(0.085 * rx / 0.2, 0.03, 0.55 * len, 2), M.glint, ' opacity=".9"') + P0(st(-0.02, 0.009, 0.6 * len, 1) + st(0.078 * rx / 0.2, 0.007, 0.4 * len, 2), M.foam) + P0(path([[cx - rx * 0.6, y0 - 0.03], [cx, y0 + 0.012], [cx + rx * 0.62, y0 - 0.035], [cx + rx * 0.5, y0 + 0.03], [cx, y0 + 0.055], [cx - rx * 0.5, y0 + 0.03]].map(X)), M.glint);
  return s;
}
const rope = (P, k, r = 0.034) => { const w = lineW(k), C = sample(P, 5), q = pens(); q.line(P, r * 2 * k + w * 1.8, E.ink, { a: 0, b: 0 }); q.line(P, r * 2 * k, M.drope, { a: 0, b: 0 }); for (let i = 1; i < C.length - 1; i++) { const a = angOf(C[i - 1], C[i + 1]); q.line([add(C[i], pol(a - 125, r * k)), add(C[i], pol(a + 55, r * k))], w * 0.5, M.dropeD, { st: 1 }); } return q.svg(); };

// ---------- trunk from the front and three-quarter to the left; X = hh round the head's centre -> screen
function trunk(kind, X, k, t, sy, st) {
  const c = skin(), r = cloth(), w = lineW(k), K3 = kind === "kneel", P = (A) => A.map(X), S = (A, f, ww = w) => ink(path(P(A)), f, ww), q = pens(), dn = st.sag ?? 0; let s = "", f = "";
  if (!K3) {
    s += S([[-0.34, 0.84], [0.34, 0.84], [0.52, 1.3], [0.5, 2.3], [0.44, 2.9], [-0.44, 2.9], [-0.5, 2.3], [-0.52, 1.3]], mix(r.s, r.hole, 0.35)) + S([[-0.4, 0.96], [-0.2, 0.9], [0.2, 0.9], [0.4, 0.96], [0.44, 1.3], [0.41, 1.75], [0.36, 2.3], [0.3, 2.5], [-0.3, 2.5], [-0.36, 2.3], [-0.41, 1.75], [-0.44, 1.3]], c.f);
    q.fill(P([[0.06, 1.12], [0.3, 1.08], [0.44, 1.3], [0.41, 1.75], [0.36, 2.35], [0.2, 2.45], [0.26, 2.0], [0.22, 1.78], [0.06, 1.68]]), c.s); q.fill(P([[-0.44, 1.35], [-0.32, 1.5], [-0.26, 1.78], [-0.27, 2.1], [-0.22, 2.45], [-0.32, 2.45], [-0.36, 2.3], [-0.41, 1.75]]), c.s); q.fill(P([[-0.16, 1.74], [0, 1.68], [0.16, 1.74], [0.24, 1.86], [0, 1.8], [-0.24, 1.86]]), c.d);
    for (let i = 0; i < 7; i++) { const y = 1.17 + i * 0.082, dx = [0.3, 0.35, 0.38, 0.39, 0.385, 0.37, 0.33][i]; for (const e of [-1, 1]) { q.fill(tubePts(P([[e * 0.045, y + 0.02], [e * dx * 0.5, y - 0.012], [e * dx * 0.85, y + 0.03], [e * dx, y + 0.085]]), (u) => k * (0.021 - 0.006 * u)), e < 0 ? mix(c.f, c.l, 0.35) : c.f); q.line(P([[e * 0.05, y + 0.052], [e * dx * 0.5, y + 0.022], [e * dx * 0.86, y + 0.064], [e * (dx + 0.01), y + 0.12]]), w * (0.75 - 0.05 * i), c.d, { a: 0.1, b: 0.4 }); } }
    q.fill(P([[-0.03, 1.12], [0.03, 1.12], [0.036, 1.4], [0.02, 1.7], [-0.02, 1.7], [-0.036, 1.4]]), mix(c.f, c.l, 0.5));
    for (const e of [-1, 1]) { q.fill(P([[e * 0.04, 1.105], [e * 0.16, 1.05], [e * 0.36, 1.0], [e * 0.38, 1.03], [e * 0.18, 1.09], [e * 0.05, 1.135]]), e < 0 ? c.l : mix(c.f, c.l, 0.3)); q.line(P([[e * 0.03, 1.145], [e * 0.17, 1.105], [e * 0.38, 1.045]]), w * 0.9); }
    s += q.svg() + belly(q, X, k, 0, 2.0, 0.21, 0.215, t, sy, st.fallLen);
    // neck: long, tendons, a fall of shadow under the jaw
    const nk = pens(); s += S([[-0.165, 0.2], [0.165, 0.2], [0.15, 0.5], [0.135, 0.74], [0.2, 0.9], [0.4, 0.985], [0.16, 1.1], [0, 1.15], [-0.16, 1.1], [-0.4, 0.985], [-0.2, 0.9], [-0.135, 0.74], [-0.15, 0.5]], c.f);
    nk.fill(P([[-0.165, 0.2], [0.165, 0.2], [0.15, 0.62], [0.06, 0.54], [-0.05, 0.6], [-0.15, 0.52]]), c.d); nk.fill(P([[0.04, 0.54], [0.15, 0.6], [0.135, 0.74], [0.2, 0.9], [0.38, 0.98], [0.2, 1.04], [0.08, 0.96], [0.07, 0.75]]), c.s); nk.line(P([[-0.12, 0.52], [-0.085, 0.8], [-0.03, 1.08]]), w); nk.line(P([[0.12, 0.52], [0.085, 0.8], [0.03, 1.08]]), w); nk.line(P([[-0.03, 0.62], [-0.035, 0.74], [-0.02, 0.86]]), w * 0.6); nk.line(P([[-0.115, 0.62], [-0.1, 0.82], [-0.06, 1.02]]), 0.02 * k, c.l, { a: 0.3, b: 0.4 });
    s += nk.svg() + rope(P([[-0.17, 0.76], [-0.08, 0.83], [0.03, 0.85], [0.17, 0.77]]), k) + rope(P([[0.06, 0.85], [0.1, 0.98], [0.08, 1.14 + 0.01 * SWAY(t)], [0.11, 1.28 + 0.01 * SWAY(t - 0.3)]]), k, 0.024);
    const flap = (e) => { const z = 0.012 * Math.sin(t * 1.5 + e), A = e < 0 ? [[-0.18, 0.86], [-0.31, 1.0], [-0.35, 1.3], [-0.31, 1.62], [-0.35, 2.0], [-0.31, 2.4], [-0.33 + z, 2.72, 1], [-0.42 + z, 2.64, 1], [-0.49 + z, 2.8, 1], [-0.58 + z, 2.7, 1], [-0.72, 2.8, 1], [-0.7, 2.3], [-0.65, 1.8], [-0.7, 1.45], [-0.76, 1.24], [-0.66, 1.07], [-0.44, 0.965]] : [[0.18, 0.86], [0.3, 0.98], [0.36, 1.28], [0.34, 1.6], [0.38, 1.95], [0.35, 2.32], [0.4 + z, 2.7, 1], [0.5 + z, 2.62, 1], [0.56 + z, 2.78, 1], [0.74, 2.74, 1], [0.7, 2.3], [0.66, 1.8], [0.7, 1.45], [0.76, 1.24], [0.66, 1.07], [0.44, 0.965]]; const B = pens(), m = (L) => P(L.map(([x, y, h]) => [x * e, y, h]));
      let o = S(A, r.f); B.fill(m([[0.18, 0.87], [0.3, 0.98], [0.355, 1.3], [0.32, 1.62], [0.36, 2.0], [0.32, 2.4], [0.36, 2.68], [0.42, 2.62], [0.4, 2.3], [0.46, 1.9], [0.41, 1.55], [0.44, 1.25], [0.36, 1.0]]), r.s); if (e > 0) B.fill(m([[0.76, 1.24], [0.66, 1.3], [0.58, 1.6], [0.6, 2.0], [0.62, 2.4], [0.6, 2.72], [0.74, 2.74], [0.7, 2.3], [0.66, 1.8], [0.7, 1.45]]), r.s); else B.fill(m([[0.7, 1.5], [0.6, 1.7], [0.6, 2.1], [0.64, 2.5], [0.72, 2.7], [0.7, 2.3], [0.65, 1.8]]), r.s);
      B.line(m([[0.21, 0.92], [0.4, 1.02], [0.43, 1.3], [0.4, 1.6], [0.45, 1.95], [0.4, 2.35], [0.42, 2.62]]), w * 0.9); B.line(m([[0.48, 0.99], [0.62, 1.07], [0.71, 1.18]]), 0.03 * k, r.wet, { a: 0.3, b: 0.4 }); B.line(m([[0.52, 1.5], [0.56, 1.75], [0.5, 2.0]]), w * 0.6); B.line(m([[0.62, 1.55], [0.54, 1.66], [0.47, 1.68]]), w * 0.7);
      const pt = e < 0 ? [[0.5, 2.02], [0.62, 1.98], [0.64, 2.16], [0.52, 2.2]] : [[0.49, 1.72], [0.6, 1.68], [0.62, 1.84], [0.51, 1.88]]; B.fill(m(pt), r.p); B.fill(m(e < 0 ? [[0.52, 1.28], [0.58, 1.24], [0.63, 1.32], [0.6, 1.42], [0.53, 1.4]] : [[0.5, 2.22], [0.57, 2.18], [0.6, 2.34], [0.52, 2.4]]), r.hole);
      o += B.svg() + LN(m([[0.24, 0.915], [0.375, 1.02], [0.395, 1.3], [0.365, 1.6], [0.41, 1.95], [0.365, 2.35], [0.385, 2.6]]), w * 0.45, r.st, DASH(k)) + LN(m([[0.55, 1.05], [0.56, 1.4], [0.52, 1.8], [0.56, 2.3], [0.55, 2.66]]), w * 0.5, r.st, DASH(k)) + LN(m(e < 0 ? [[0.42, 1.52], [0.52, 1.5], [0.66, 1.56]] : [[0.44, 1.44], [0.55, 1.47], [0.69, 1.42]]), w * 0.5, r.st, DASH(k)) + LN(m([...pt, pt[0]].map(([x, y]) => [lerp(0.565, x, 1.16), y])), w * 0.35, r.st, DASH(k * 0.6)); return o; };
    s += rope(P([[-0.5, 2.44], [-0.2, 2.5], [0.2, 2.5], [0.5, 2.44]]), k, 0.04) + flap(-1) + flap(1);
    for (const [x, y, z] of [[0.62, 1.12, 0.03], [0.56, 1.08, 0.02], [0.67, 1.19, 0.022], [-0.36, 1.05, 0.02], [-0.33, 1.13, 0.014]]) { const p = X([x, y]); s += shell(sy, p[0], p[1], z * k, Math.round(x * 100) & 3, x * 700); }
  } else {
    s += S([[-0.14, 0.9], [0.4, 0.84], [0.72, 1.1], [0.84, 1.9], [0.8, 2.95], [-0.32, 2.95], [-0.36, 1.9], [-0.28, 1.2]], mix(r.s, r.hole, 0.35)) + S([[-0.2, 0.98], [0.2, 0.93], [0.32, 1.3], [0.32, 1.8], [0.26, 2.6], [-0.28, 2.6], [-0.34, 2.05], [-0.345, 1.55], [-0.28, 1.18]], c.f);
    q.fill(P([[-0.02, 1.14], [0.2, 1.05], [0.32, 1.3], [0.32, 1.8], [0.26, 2.55], [0.12, 2.5], [0.14, 2.0], [0.1, 1.74], [-0.05, 1.66]]), c.s); q.fill(P([[-0.22, 1.76], [-0.08, 1.68], [0.08, 1.75], [0.14, 1.88], [-0.06, 1.8], [-0.26, 1.9]]), c.d);
    for (let i = 0; i < 7; i++) { const y = 1.17 + i * 0.082, dx = [0.3, 0.34, 0.37, 0.38, 0.37, 0.35, 0.31][i], dl = [0.12, 0.155, 0.175, 0.185, 0.185, 0.18, 0.165][i], m = -0.12 - i * 0.006; for (const [e, d] of [[1, dx], [-1, dl]]) { q.fill(tubePts(P([[m + e * 0.035, y + 0.02], [m + e * d * 0.5, y - 0.012], [m + e * d * 0.85, y + 0.03], [m + e * d, y + 0.085]]), (u) => k * (0.021 - 0.006 * u)), e < 0 ? mix(c.f, c.l, 0.4) : c.f); q.line(P([[m + e * 0.04, y + 0.052], [m + e * d * 0.5, y + 0.022], [m + e * d * 0.86, y + 0.064], [m + e * (d + 0.01), y + 0.12]]), w * (0.75 - 0.05 * i), c.d, { a: 0.1, b: 0.4 }); } }
    q.fill(P([[-0.145, 1.12], [-0.095, 1.11], [-0.1, 1.4], [-0.13, 1.7], [-0.165, 1.7], [-0.165, 1.4]]), mix(c.f, c.l, 0.5)); q.fill(P([[-0.08, 1.11], [0.04, 1.05], [0.22, 0.98], [0.25, 1.01], [0.06, 1.09], [-0.06, 1.14]]), c.l); q.line(P([[-0.08, 1.15], [0.06, 1.105], [0.26, 1.03]]), w * 0.9); q.line(P([[-0.14, 1.14], [-0.2, 1.1], [-0.25, 1.09]]), w * 0.9);
    s += q.svg() + belly(q, X, k, -0.09, 2.0, 0.165, 0.21, t, sy, st.fallLen);
    const nk = pens(); s += S([[-0.09, 0.3], [0.2, 0.16], [0.255, 0.5], [0.3, 0.74], [0.5, 0.9], [0.3, 1.08], [0.0, 1.15], [-0.2, 1.06], [-0.07, 0.88], [-0.045, 0.6]], c.f); nk.fill(P([[-0.09, 0.3], [0.2, 0.16], [0.25, 0.5], [0.24, 0.62], [0.12, 0.52], [-0.02, 0.58], [-0.05, 0.5]]), c.d); nk.fill(P([[0.13, 0.54], [0.25, 0.6], [0.3, 0.74], [0.5, 0.9], [0.32, 1.02], [0.2, 0.9], [0.17, 0.72]]), c.s); nk.line(P([[0.18, 0.5], [0.1, 0.8], [-0.08, 1.1]]), w); nk.line(P([[-0.03, 0.66], [-0.05, 0.86], [-0.13, 1.08]]), w * 0.8); nk.line(P([[0.02, 0.64], [0.0, 0.82], [-0.08, 1.02]]), 0.02 * k, c.l, { a: 0.3, b: 0.4 });
    s += nk.svg() + rope(P([[-0.08, 0.8], [0.03, 0.87], [0.18, 0.86], [0.33, 0.76]]), k) + rope(P([[0.06, 0.875], [0.05, 1.0], [0.0, 1.14 + 0.01 * SWAY(t)], [0.01, 1.28 + 0.01 * SWAY(t - 0.3)]]), k, 0.024);
    const z = 0.012 * Math.sin(t * 1.5), B = pens(); s += rope(P([[-0.4, 2.46], [-0.1, 2.52], [0.3, 2.5]]), k, 0.04);
    s += S([[-0.13, 0.9], [-0.24, 1.08], [-0.31, 1.4], [-0.29, 1.75], [-0.32, 2.2], [-0.27, 2.6], [-0.3, 2.95, 1], [-0.4, 2.86, 1], [-0.5, 2.96, 1], [-0.5, 2.3], [-0.46, 1.8], [-0.46, 1.4], [-0.38, 1.12], [-0.24, 0.94]], r.f);
    B.fill(P([[-0.13, 0.91], [-0.24, 1.08], [-0.31, 1.4], [-0.29, 1.75], [-0.32, 2.2], [-0.27, 2.6], [-0.3, 2.9], [-0.36, 2.84], [-0.37, 2.2], [-0.35, 1.8], [-0.37, 1.4], [-0.29, 1.1]]), r.s); s += B.svg() + LN(P([[-0.42, 1.3], [-0.41, 1.8], [-0.44, 2.3], [-0.43, 2.85]]), w * 0.5, r.st, DASH(k));
    const N = pens(), A = [[0.2, 0.86], [0.31, 1.0], [0.3, 1.3], [0.33, 1.65], [0.27, 2.05], [0.31, 2.5], [0.25 + z, 2.95, 1], [0.38 + z, 2.86, 1], [0.5 + z, 3.0, 1], [0.66 + z, 2.9, 1], [0.8 + z, 3.02, 1], [1.0, 2.9, 1], [1.02, 2.4], [0.97, 1.9], [0.96, 1.5], [0.9, 1.16], [0.68, 0.95], [0.42, 0.845]];
    N.fill(P([[0.2, 0.87], [0.31, 1.0], [0.3, 1.3], [0.33, 1.65], [0.27, 2.05], [0.31, 2.5], [0.27, 2.9], [0.35, 2.84], [0.4, 2.45], [0.36, 2.05], [0.42, 1.65], [0.39, 1.3], [0.4, 0.98]]), r.s); N.fill(P([[0.9, 1.16], [0.8, 1.4], [0.76, 1.8], [0.8, 2.3], [0.78, 2.94], [1.0, 2.9], [1.02, 2.4], [0.97, 1.9], [0.96, 1.5]]), r.s); N.line(P([[0.24, 0.9], [0.4, 1.0], [0.39, 1.3], [0.42, 1.65], [0.36, 2.05], [0.4, 2.45], [0.35, 2.84]]), w * 0.9); N.line(P([[0.46, 0.885], [0.66, 0.975], [0.84, 1.12]]), 0.03 * k, r.wet, { a: 0.3, b: 0.4 }); N.line(P([[0.72, 1.6], [0.6, 1.72], [0.48, 1.74]]), w * 0.7); N.line(P([[0.7, 1.75], [0.66, 2.0], [0.7, 2.3]]), w * 0.6); const pt = [[0.5, 2.1], [0.64, 2.06], [0.67, 2.26], [0.53, 2.3]]; N.fill(P(pt), r.p); N.fill(P([[0.5, 2.5], [0.58, 2.46], [0.62, 2.64], [0.53, 2.7]]), r.hole);
    s += S(A, r.f) + N.svg() + LN(P([[0.27, 0.9], [0.355, 1.02], [0.345, 1.3], [0.375, 1.65], [0.315, 2.05], [0.36, 2.5], [0.32, 2.8]]), w * 0.45, r.st, DASH(k)) + LN(P([[0.6, 1.0], [0.56, 1.4], [0.58, 1.9], [0.72, 2.4], [0.7, 2.88]]), w * 0.5, r.st, DASH(k)) + LN(P([[0.42, 1.48], [0.6, 1.5], [0.78, 1.44]]), w * 0.5, r.st, DASH(k));
    for (const [x, y, h] of [[0.7, 1.02, 0.03], [0.63, 0.99, 0.02], [0.78, 1.09, 0.022], [0.75, 1.0, 0.015]]) { const p = X([x, y]); s += shell(sy, p[0], p[1], h * k, Math.round(x * 100) & 3, x * 700); }
  }
  return { svg: s };
}

// =================================================================== THE HANDS OF THE OTHERS: a forearm with a torn sleeve that ends in H's hand, as symbols; [0, 0] = where it holds
function holderKit(t, k) {
  const c = skin(), r = cloth(), w = lineW(k), g = FY.uid("o"), tf = mix(c.f, c.s, 0.34), ts = mix(c.s, c.d, 0.25), one = (pose, sd, bend) => {
    const h = hand(pose, { x: 0, y: 0, k, ang: 0, side: sd, who: "dead", t: t + bend, fdir: -bend * 0.25, fore: 0.06, wet: 0.5, seed: 4 + sd + bend, light: [0, -1], tone: { f: tf, s: ts, d: mix(ts, c.d, 0.45), l: mix(c.l, tf, 0.35) } }), G = pose === "grip" ? h.at.grip : h.at.palm, W = [0, 0], El = [-0.78 * k, bend / 100 * k * 0.5], S = [-3.3 * k, bend / 100 * k * 3.4];
    const arm = limb(S, El, W, k * 0.92, h.at.hw - w * 0.4, { c: { ...c, f: tf, s: ts, l: mix(c.l, tf, 0.35) } }), sl = sleeve(S, El, W, k * 0.9, { t, seed: 3 + sd + bend, to: 0.12, hang: 0.1, fade: g + "g", grip: 0.68 }), move = `translate(${f1(-G[0])} ${f1(-G[1])})`;
    const hp = ink(path(tubePts(sample([[0.04 * k, 0], [-0.07 * k, -sd * 0.01 * k], [-0.13 * k, -sd * 0.09 * k], [-0.09 * k, -sd * 0.18 * k], [0.12 * k, -sd * 0.22 * k], [0.7 * k, -sd * 0.22 * k]], 3), () => h.at.hw * 1.05, { root: true })), mix(c.f, c.s, 0.6), w);
    return { bare: `<g transform="${move}">${hp}${h.under}</g>`, arm: `<g transform="${move}">${sl.back}${arm}${sl.front}</g>`, under: `<g transform="${move}">${sl.back}${arm}${sl.front}${h.under}</g>`, over: `<g transform="${move}">${h.over}</g>` }; };
  const list = [["lay", 1, 12], ["lay", -1, -10], ["grip", 1, 10], ["grip", -1, -14]]; let d = ""; const ids = {};
  list.forEach(([p, sd, b], i) => { const q = one(p, sd, b), id = g + i; ids[p + sd] = id; d += p === "lay" ? `<g id="${id}">${q.under}${q.over}</g>` : `<g id="${id}n">${q.bare}</g><g id="${id}u">${q.under}</g><g id="${id}o">${q.over}</g>`; });
  return { defs: `<defs><linearGradient id="${g}g" gradientUnits="userSpaceOnUse" x1="${f1(-1.0 * k)}" y1="0" x2="${f1(-2.5 * k)}" y2="0"><stop offset="0" stop-color="${M.deep}" stop-opacity=".12"/><stop offset="1" stop-color="${M.deep}" stop-opacity=".94"/></linearGradient>${d}</defs>`, ids };
}
// where they hold: [on, at, ang (their fingers point), side, kind]   on: "body" (hh) | "arm" (0..2 along the cord arm: 1 = elbow) | "left" (the other arm) | "ladle" (hh from the grip towards the cup)
const HOLD = {
  front: [["arm", 1.42, -96, 1, "lay"], ["body", [-0.13, 0.82], -34, 1, "wrap"], ["ladle", 0.42, -148, -1, "grip"], ["body", [0.52, 1.02], 104, -1, "over"], ["arm", 0.55, -28, 1, "lay"], ["body", [0.33, 1.62], -112, -1, "lay"], ["left", 0.8, -160, 1, "lay"], ["ladle", 0.74, -30, 1, "grip"], ["body", [-0.5, 1.01], 74, 1, "over"], ["body", [-0.36, 1.62], -50, 1, "lay"], ["left", 1.4, -120, -1, "lay"], ["body", [0.14, 0.72], -146, -1, "wrap"], ["arm", 0.95, -70, -1, "lay"], ["body", [0.5, 2.1], -140, 1, "lay"]],
  kneel: [["left", 1.35, -120, 1, "lay"], ["body", [0.27, 0.8], -150, -1, "wrap"], ["ladle", 0.45, -80, 1, "grip"], ["body", [0.68, 0.98], 112, -1, "over"], ["left", 0.5, -158, -1, "lay"], ["body", [0.1, 1.62], -165, 1, "lay"], ["arm", 1.02, -84, 1, "lay"], ["ladle", 0.78, -112, -1, "grip"], ["body", [0.93, 1.32], 176, 1, "over"], ["body", [0.62, 1.9], -150, -1, "lay"], ["body", [0.12, 1.3], -152, -1, "lay"], ["body", [0.75, 1.55], -172, 1, "lay"], ["left", 0.95, 178, 1, "lay"], ["body", [0.4, 2.3], -120, 1, "lay"]],
  arm: [["arm", 1.28, -150, -1, "lay"], ["arm", 0.75, -118, 1, "lay"], ["arm", 1.02, 170, 1, "lay"], ["arm", 0.35, 158, -1, "lay"], ["arm", 0.9, -138, 1, "lay"], ["arm", 0.55, -160, -1, "lay"]],
};
export function holders(t, st) {
  const k = st.k, N = clamp(st.n ?? 0, 0, 14), pull = clamp(st.pull ?? 0.6), rise = clamp(st.rise ?? 1), L = HOLD[st.on ?? "front"], A = st.anchors, kit = holderKit(t, k), out = { defs: kit.defs, back: "", under: "", over: "", front: "" }; if (N <= 0) return { ...out, defs: "" };
  const tug = 0.5 + 0.5 * SWAY(t), use = (id, p, a) => `<use href="#${id}" transform="translate(${f1(p[0])} ${f1(p[1])})rotate(${f1(a)})"/>`;
  L.slice(0, Math.ceil(N)).forEach(([on, at, ang, sd, kind], i) => {
    const r = ease(clamp(rise * 1.7 - i * 0.05)) * clamp(N - i); if (r <= 0.01) return;
    const base = on === "body" ? A.X(at) : on === "ladle" ? add(A.grip, pol(A.lang, at * k)) : (() => { const q = on === "arm" ? A.arm : A.left; return at < 1 ? l2(q.S, q.E, at) : l2(q.E, q.W, at - 1); })(), turn = on === "ladle" ? ang + clamp((A.lang - (A.lang0 ?? 0)) * 0.35, -14, 14) : ang;
    const slip = (1 - tug) * 0.035 * pull * k, a = turn + SWAY(t - 0.3 - i * 0.02) * 2.2 * pull, p = add(add(base, pol(a, -(1 - r) * (kind === "over" ? 0.6 : 1.7) * k * (kind === "over" ? -1 : 1))), pol(a + 180, slip * 0.5));
    if (kind === "lay") out.front += use(kit.ids["lay" + sd], p, a); else if (kind === "grip") { out.under += use(kit.ids["grip" + sd] + "u", p, a); out.over += use(kit.ids["grip" + sd] + "o", p, a); } else { out.back += use(kit.ids["grip" + sd] + (kind === "over" ? "n" : "u"), p, a); if (r > 0.6) out.front += use(kit.ids["grip" + sd] + "o", p, a); }
  });
  return out;
}

// =================================================================== POSES
// keys round a closed path: periodic Catmull-Rom in time, so the scoop always runs the same way and never snaps
function loop(K, u) { u = ((u % 1) + 1) % 1; const n = K.length, wrap = (i) => { const q = K[((i % n) + n) % n], z = Math.floor(i / n); return [q[0] + z, ...q.slice(1)]; }; let i = 0; while (i < n - 1 && K[i + 1][0] <= u) i++; if (u < K[0][0]) i = -1; const a = wrap(i - 1), b = wrap(i), c = wrap(i + 1), d = wrap(i + 2), h = c[0] - b[0], v = (u - b[0]) / h;
  return b.slice(1).map((y, j) => { const q = j + 1, m0 = (c[q] - a[q]) / (c[0] - a[0]) * h, m1 = (d[q] - b[q]) / (d[0] - b[0]) * h, v2 = v * v, v3 = v2 * v; return (2 * v3 - 3 * v2 + 1) * y + (v3 - 2 * v2 + v) * m0 + (-2 * v3 + 3 * v2) * c[q] + (v3 - v2) * m1; }); }
// u, grip x, y (hh from the head), hand angle, ladle angle, tilt, fill
const BAIL_F = [[0, 0.2, 1.5, 46, 66, 30, 0], [0.12, 0.28, 1.6, 44, 50, 38, 0.6], [0.27, 0.32, 1.44, 8, 4, 34, 1], [0.42, 0.36, 1.2, -32, -52, 10, 0.9], [0.52, 0.44, 1.1, -38, -50, -30, 0.1], [0.66, 0.42, 1.2, -26, -10, -10, 0], [0.84, 0.28, 1.4, 20, 46, 15, 0]];
// the big arm, from a shoulder at the right (or below): offsets of the grip from its home (= top of the throw) in hh, angles as in key-I6
const BAIL_A = [[0, -0.42, 0.92, 158, 150, 26, 0], [0.12, -0.56, 1.06, 160, 166, 34, 0.6], [0.27, -0.42, 0.62, 184, 206, 34, 1], [0.41, -0.12, 0.08, 212, 270, 12, 0.9], [0.52, 0, 0, 212, 296, -30, 0.1], [0.66, -0.03, 0.12, 202, 264, -12, 0], [0.84, -0.24, 0.62, 172, 186, 15, 0]];
export const bailPhase = (t, times, dur = 0.88) => { let u = 0.86; for (const a of times) if (t >= a - 0.1 * dur) u = Math.min(1.86, (t - a + 0.1 * dur) / dur + 0) ; if (t < times[0] - 0.1 * dur) return 0.9; const next = times.find((a) => a - 0.1 * dur > t); if (u > 0.9 && u < 5) return next === undefined ? 0.9 : 0.9 + 0.1 * clamp((t - (next - 0.1 * dur - 0.12)) / 0.12); return u; };

export function fatherBody(pose, st = {}) {
  const k = st.k ?? 420, x = st.x ?? 520, y = st.y ?? 820, t = st.t ?? 0, u = clamp(st.u ?? 0, 0, pose === "bail" ? 1e9 : 1), sy = st.shells ?? shells(), K3 = pose === "kneel" || pose === "takeback" || pose === "fall", n = clamp((st.n ?? 0) / 14), pull = clamp(st.pull ?? 0.6) * n * clamp(st.rise ?? 1), tug = (0.55 + 0.45 * SWAY(t)) * pull, lift = clamp(st.lift ?? 0), seed = st.seed ?? 2;
  const X = (p) => p[2] ? [x + p[0] * k, y + p[1] * k, 1] : [x + p[0] * k, y + p[1] * k], fs = K3 ? 0.74 : 1, a = L1 * k * fs, b = L2 * k * fs;
  // shoulders: they give way under the hands that pull
  const right = K3 ? [-0.16, 1.24 + 0.03 * tug] : [-0.54, 1.2 + 0.05 * tug], left = K3 ? [0.7, 1.24 + 0.05 * tug] : [0.54, 1.2 + 0.06 * tug];
  let g, ha, la, tilt = 28, fill = st.fill ?? 0, bR = 1, bL = -1, R, L, lad, sideR = 1, sideL = 1, poseR = "grip", poseL = "hang", drag = [0, 0], throwU = 0;
  if (pose === "bail") {
    const q = loop(BAIL_F, u), q1 = loop(BAIL_F, u - 0.05); g = X([q[0], q[1] + 0.05 * tug]); ha = q[2]; la = q[3]; tilt = q[4]; fill = clamp(q[5]); drag = [(q[0] - q1[0]) * k, (q[1] - q1[1]) * k]; const v = ((u % 1) + 1) % 1; throwU = clamp((v - 0.4) / 0.3);
  } else if (pose === "front") { const tr = lift * (1 - 0.35 * tug) + 0.012 * lift * Math.sin(t * 17) * (tug > 0.2 ? 1 : 0); g = X([0.12, 2.02 - 0.3 * tr + 0.05 * tug]); ha = 14 - 12 * tr; la = -62 - 6 * tr + 4 * tug; }
  const hold = (nm, G, ang, o) => { const h0 = hand(nm, { x: 0, y: 0, k, ang, who: "father", t, cord: false, plain: true, ...o }), q = h0.at[o.by ?? "grip"]; return [G[0] - q[0], G[1] - q[1]]; };
  const mk = (nm, W, ang, S, E, o) => hand(nm, { x: W[0], y: W[1], k, ang, who: "father", t, fdir: angOf(E, W), fore: 0.08, wet: 1, water: st.dry ? 0 : 0.7, seed: 7, ...o });
  let layers;
  if (!K3) {
    const W = hold("grip", g, ha, { side: 1 }), Q = ik(X(right), W, a, b, 1), hd = mk("grip", W, ha, Q.S, Q.E, { side: 1, cord: { drag } });
    // the other arm: dragged down and away
    const lw = X([lerp(0.98, 0.86, tug) + 0.01 * SWAY(t), 2.46 + 0.1 * tug]), P = ik(X(left), lw, a, b, -1), hl = mk("hang", P.W, 96, P.S, P.E, { side: 1, cord: false, water: 0, wet: 0.6 });
    R = { ...Q, h: hd }; L = { ...P, h: hl }; lad = ladle("good", { x: g[0], y: g[1], k, ang: la, tilt, fill, t, side: st.lside ?? 1 });
  } else {
    const tb = pose === "kneel" ? 0 : pose === "takeback" ? ease(u) : 1, u1 = ease(clamp((pose === "takeback" ? u : pose === "fall" ? 1 : 0) * 1.5)), u2 = ease(clamp((pose === "takeback" ? u : pose === "fall" ? 1 : 0) * 1.6 - 0.6));
    // the near (left) hand: the ladle low before him -> upright against the chest
    g = [lerp(X([0.1, 1.98])[0], X([0.26, 2.04])[0], u2), lerp(X([0.1, 1.98])[1], X([0.26, 2.04])[1], u2) + 0.05 * tug * k]; la = lerp(196 - 6 * tug, 251, u2); tilt = lerp(26, 32, u2); ha = lerp(168, 196, u2);
    const Wl = hold("grip", g, ha, { side: -1 }), P = ik(X(left), Wl, a, b, -1), hl = mk("grip", Wl, ha, P.S, P.E, { side: -1, cord: false });
    // the free right hand: stretched out to her; then it comes back and lies on the ladle
    const tip = st.hand ?? X([-1.21, 0.58]), reachA = 184 + 1.5 * SWAY(t), restA = 304, q0 = hold("reach", tip, reachA, { side: 1, by: "tip" }), cup = add(g, pol(la, 0.62 * k)), q1 = hold("lay", add(cup, [0.02 * k, 0]), restA, { side: 1, by: "palm" }), W = [lerp(q0[0], q1[0], u1) - Math.sin(u1 * Math.PI) * 0.05 * k, lerp(q0[1], q1[1], u1) + Math.sin(u1 * Math.PI) * 0.16 * k], RA = lerp(reachA, restA, ease(clamp(u1 * 1.1))), Q = ik(X(right), W, a, b, -1), hd = mk("reach", Q.W, RA, Q.S, Q.E, { side: 1, to: "lay", u: ease(clamp(u1 * 1.4 - 0.2)), cord: { drag: [Math.sin(u1 * Math.PI) * 0.2 * k, 0] } });
    R = { ...Q, h: hd }; L = { ...P, h: hl }; lad = ladle("good", { x: g[0], y: g[1], k, ang: la, tilt, fill, t, side: st.lside ?? -1 });
  }
  const sR = sleeve(R.S, R.E, R.W, k, { t, seed, drag: [drag[0] * 0.8, drag[1] * 0.8], hang: 0.16 + 0.05 * tug, into: K3 ? [0.06, -0.1] : [0.13, -0.1] }), sL = sleeve(L.S, L.E, L.W, k, { t, seed: seed + 5, hang: 0.17 + 0.06 * tug, into: K3 ? [-0.1, -0.12] : [-0.13, -0.1] }), hw = (h) => h.at.hw - lineW(k) * 0.4, mR = limb(R.S, R.E, R.W, k, hw(R.h)), mL = limb(L.S, L.E, L.W, k, hw(L.h)), T = trunk(K3 ? "kneel" : "front", X, k, t, sy, { sag: tug, fallLen: st.fallLen ?? 1 });
  const armR = sR.back + mR + sR.front, armL = sL.back + mL + sL.front, anchors = { X, grip: g, lang: la, lang0: K3 ? 196 : -62, arm: R, left: L };
  if (st.log !== false) for (const [q, nm] of [[R, "R"], [L, "L"]]) { logArm({ owner: "father." + nm, shoulder: q.S, elbow: q.E, wrist: q.W, headH: k, headW: k * 0.58, k: 1, side: K3, sleeveW: 0.4 * k, holding: true }); }
  const hn = K3 ? { yaw: -62, pitch: 2, roll: 0 } : { yaw: -8, pitch: 4, roll: 0 };
  return { back: "", trunk: T.svg, armR, armL, R, L, lad, anchors, head: hn, K3, back0: "", front: T.svg, hands: "", at: { cup: lad.at.cup, lip: lad.at.lip, grip: g, ladle: la, cordHand: R.h.at.tip, cord: R.h.at.cord, wristR: R.W, wristL: L.W, elbowR: R.E, shoulderR: R.S, neckBase: X(K3 ? [0.14, 1.0] : [0, 1.0]), throw: throwU, fill } };
}

// the whole man: body, head, ladle, hands, and the others on him. -> { svg, behind, at }
export function father(pose, st = {}) {
  const sy = shells(), k = st.k ?? (pose === "front" || pose === "bail" ? 420 : 310), K3 = !["front", "bail"].includes(pose), o = { x: K3 ? 938 : 520, y: K3 ? 830 : 820, ...st, k, shells: sy }, t = o.t ?? 0, B = fatherBody(pose, o), H = B.head, n = clamp((o.n ?? 0) / 14), tug = (0.55 + 0.45 * SWAY(t)) * n * clamp(o.pull ?? 0.6) * clamp(o.rise ?? 1), u = clamp(o.u ?? 0);
  const hold = holders(t, { on: K3 ? "kneel" : "front", k: k * 0.94, n: o.n ?? 0, pull: o.pull, rise: o.rise, anchors: B.anchors });
  const tb = pose === "takeback" ? ease(clamp(u * 1.4 - 0.4)) : pose === "fall" ? 1 : 0, hd = fatherHead({ x: o.x + 0.03 * k * tug, y: o.y + 0.03 * k * tug + 0.05 * k * tb, k, yaw: o.yaw ?? H.yaw, pitch: (o.pitch ?? H.pitch) + 9 * tb, roll: (o.roll ?? H.roll) + 3.2 * tug + 0.7 * SWAY(t - 0.2), look: o.look ?? (K3 ? [-0.7, 0.1] : [-0.1, -0.15]), sorrow: o.sorrow ?? 0.5, soft: o.soft ?? 0, t, seed: 1, rim: o.rim, shells: sy, neckBase: B.at.neckBase, drag: o.drag });
  const { R, L, lad } = B, hR = R.h, hL = L.h; let s = hold.defs + hold.back + hd.back;
  if (!K3) s += B.armL + hL.svg + B.trunk + hd.front + B.armR + hold.under + hR.under + lad.back + lad.front + hR.over + hold.over + hold.front;
  else { const lay = tb > 0 || pose === "takeback" ? 1 : 0; // the far arm lies behind the open jacket, but its hand comes over the ladle
    s += (lay ? "" : B.armR + hR.svg) + B.trunk + hd.front + hold.under + hL.under + lad.back + lad.front + (lay ? B.armR + hR.svg : "") + B.armL + hL.over + hold.over + hold.front; }
  const at = { ...B.at, ...Object.fromEntries(["eyeL", "eyeR", "chin", "crown", "mouth"].map((q) => [q, hd.at[q]])) };
  if (pose === "fall") { // straight back: slow, then all at once; what is under the water line is gone
    const wy = o.water ?? o.y + 1.95 * k, px = o.x + 0.35 * k, py = o.y + 2.75 * k, v = Math.pow(u, 1.7), an = 50 * v, sink = 2.95 * k * Math.pow(u, 2.3), id = FY.uid("f"), wave = (yy, am, ph) => Array.from({ length: 13 }, (_, i) => [i * 100 - 60, yy + am * Math.sin(i * 1.3 + t * 3.1 + ph) + am * 0.6 * Math.sin(i * 2.9 - t * 2.2)]);
    s = `<clipPath id="${id}"><path d="${path([[-60, -400, 1], ...wave(wy, 5, 0), [1140, -400, 1]])}"/></clipPath><g clip-path="url(#${id})"><g transform="translate(${f1(-(py - o.y) * Math.sin(an * D) + 0.12 * k * v)} ${f1(sink - (py - o.y) * (1 - Math.cos(an * D)))}) rotate(${f1(an)} ${f1(px)} ${f1(py)})">${s}</g></g>`; at.angle = an; at.sink = sink; }
  return { svg: sy.defs + s, at, anchors: B.anchors };
}

// ONE BIG ARM from outside the picture (24, 25b): o { from: [x, y] the shoulder (off frame), hand: [x, y] the grip at the top of the throw, k (330), u: the scoop, 1 per scoop (bailPhase), n 0..6 hands of the others on it, pull, mir: true = from the left }
export function arm(t, o = {}) {
  const k = o.k ?? 330, H = o.hand ?? [790, 700], F = o.from ?? [H[0] + 1.25 * k, H[1] + 1.55 * k], m = o.mir ? -1 : 1, u = o.u ?? 0.47, q = loop(BAIL_A, u), q1 = loop(BAIL_A, u - 0.05), n = clamp((o.n ?? 0) / 6), tug = (0.55 + 0.45 * SWAY(t)) * n * clamp(o.pull ?? 0.6), M2 = (a) => m > 0 ? a : 180 - a;
  const g = [H[0] + q[0] * k * m, H[1] + (q[1] + 0.05 * tug) * k], ha = M2(q[2]), la = M2(q[3]), h0 = hand("grip", { x: 0, y: 0, k, ang: ha, side: m, who: "father", cord: false, plain: true }).at.grip, W = [g[0] - h0[0], g[1] - h0[1]], drag = [(q[0] - q1[0]) * k * m, (q[1] - q1[1]) * k];
  const S0 = [F[0] + (g[0] - H[0]) * 0.45, F[1] + (g[1] - H[1]) * 0.35 + 0.04 * tug * k], Q = ik(S0, W, L1 * k * 1.08, L2 * k * 1.08, -m), hd = hand("grip", { x: W[0], y: W[1], k, ang: ha, side: m, who: "father", t, fdir: angOf(Q.E, W), fore: 0.08, wet: 1, water: 1, seed: 7, cord: { drag }, owner: o.owner ?? "father.R", holds: true });
  const lad = ladle("good", { x: g[0], y: g[1], k, ang: la, tilt: q[4], fill: clamp(q[5]), t, side: o.lside ?? -m }), sl = sleeve(Q.S, Q.E, Q.W, k, { t, seed: 2, drag, to: 0.1, hang: 0.18 + 0.05 * tug }), hold = holders(t, { on: "arm", k: k * 0.94, n: o.n ?? 0, pull: o.pull, rise: o.rise, anchors: { arm: Q, left: Q, grip: g, lang: la, X: (p) => p } });
  logArm({ owner: "father.R", shoulder: Q.S, elbow: Q.E, wrist: W, headH: k, headW: k * 0.58, k: 1, side: true, holding: true, edge: true });
  const v = ((u % 1) + 1) % 1; return { svg: hold.defs + hold.back + sl.back + limb(Q.S, Q.E, Q.W, k, hd.at.hw - lineW(k) * 0.4) + sl.front + hold.under + hd.under + lad.back + lad.front + hd.over + hold.over + hold.front, at: { cup: lad.at.cup, lip: lad.at.lip, grip: g, wrist: W, elbow: Q.E, cord: hd.at.cord, throw: clamp((v - 0.4) / 0.3), fill: clamp(q[5]) } };
}
