// The ladle (Funayurei): THE DROWNED, heads (designer D, 23 Dec 2026). Truth: crop-face, monster-sheet, key-I1. Usage: fy-dead.mjs header (this file is re-exported there).
// A head is a solid (rings of a long skull + a jaw that drops), turned by yaw / pitch / roll; every mark is typed on the front view (hh, y -.5 crown .. .5 chin with the jaw fully down) and sits ON that solid.
import * as FY from "../../legend-fy-look.mjs";
import { path, sample, tubePts, f1, lineW } from "./fy-hands.mjs";
import { logHead } from "../../limbs.mjs";
const { M, E, hash, clamp, lerp, mix } = FY, D = Math.PI / 180;
export const sm = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); };
// y, half width, front depth, back depth, centre z
const RINGS = [[-0.5, 0.05, 0.06, 0.08, -0.03], [-0.485, 0.115, 0.13, 0.16, -0.03], [-0.45, 0.175, 0.2, 0.25, -0.03], [-0.39, 0.222, 0.25, 0.31, -0.03], [-0.3, 0.247, 0.292, 0.345, -0.03], [-0.24, 0.247, 0.31, 0.35, -0.03], [-0.17, 0.243, 0.282, 0.345, -0.03], [-0.1, 0.25, 0.29, 0.33, -0.03], [-0.045, 0.268, 0.29, 0.3, -0.02], [0.01, 0.254, 0.272, 0.26, 0], [0.06, 0.226, 0.258, 0.2, 0.02], [0.1, 0.208, 0.258, 0.17, 0.03], [0.16, 0.2, 0.236, 0.14, 0.035], [0.24, 0.189, 0.214, 0.11, 0.04], [0.34, 0.154, 0.186, 0.08, 0.06], [0.4, 0.116, 0.178, 0.065, 0.08], [0.47, 0.082, 0.158, 0.05, 0.09], [0.5, 0.055, 0.12, 0.04, 0.1]];
// the six men: w = width, cheek = how far the cheeks fell in, jx = the jaw hangs crooked, eye = size of the caves, hair kind, barnacle clusters [side * x, y, n, spread], hue of the skin (mix toward shell / sea)
export const MEN = [
  { w: 1, cheek: 0, jx: 0, eye: 1, hair: "long", barn: [[0.17, -0.38, 12, 0.095], [0.225, -0.27, 5, 0.05], [-0.2, -0.33, 8, 0.07], [-0.13, 0.41, 4, 0.03]], skin: 0.25 },
  { w: 0.93, cheek: 0.03, jx: 0.02, eye: 1.08, hair: "bald", barn: [[-0.16, -0.36, 9, 0.08], [0.22, -0.02, 4, 0.04], [0.1, 0.42, 3, 0.03]], weed: 1, skin: 0.1 },
  { w: 1.05, cheek: 0.012, jx: -0.018, eye: 0.96, hair: "grey", barn: [[0.12, -0.4, 6, 0.06], [-0.23, -0.12, 5, 0.05]], skin: 0.18, old: 1 },
  { w: 0.96, cheek: 0.02, jx: 0.012, eye: 1.02, hair: "knot", barn: [[-0.2, -0.24, 7, 0.06], [0.13, 0.38, 4, 0.035]], skin: 0.05 },
  { w: 1.02, cheek: 0.016, jx: -0.026, eye: 1.05, hair: "strands", barn: [[0.18, -0.36, 12, 0.095], [0.235, -0.14, 6, 0.05], [0.2, 0.05, 7, 0.055], [0.14, 0.3, 5, 0.05]], skin: 0.12 },
  { w: 0.98, cheek: 0.026, jx: 0.022, eye: 1.04, hair: "strands", barn: [[-0.18, -0.38, 5, 0.05], [-0.2, 0.1, 5, 0.04]], rope: 1, skin: 0.06, old: 1 },
];
// ---------- the solid
const JD = 0.24;
export const NOSE = [[-0.022, -0.21, 0.01], [0.022, -0.21, 0.01], [-0.024, -0.12, 0.04], [0.024, -0.12, 0.04], [-0.032, -0.045, 0.1], [0.032, -0.045, 0.1], [0, -0.024, 0.128], [-0.056, -0.02, 0.022], [0.056, -0.02, 0.022], [-0.048, 0.008, 0.02], [0.048, 0.008, 0.02], [0, 0.018, 0.05]];
export function solid(o = {}) {
  const man = MEN[(o.v ?? 0) % MEN.length], yaw = (o.yaw ?? 0) * D, pit = (o.pitch ?? 0) * D, rol = (o.roll ?? 0) * D, k = o.k ?? 300, X0 = o.x ?? 540, Y0 = o.y ?? 960, jaw = clamp(o.jaw ?? 0.75, 0, 1.1), W = man.w * (o.wide ?? 1);
  const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pit), sp = Math.sin(pit), cr = Math.cos(rol), sr = Math.sin(rol);
  const drop = (y) => (jaw - 1) * JD * sm(-0.03, 0.5, y), matY = (Y) => { let a = -0.1, b = 0.5; for (let i = 0; i < 12; i++) { const c = (a + b) / 2; if (c + drop(c) < Y) a = c; else b = c; } return (a + b) / 2; }, jx = (y) => man.jx * jaw * sm(0.08, 0.4, y);
  const ring = (y) => { y = clamp(y, -0.5, 0.5); let i = 0; while (i < RINGS.length - 2 && RINGS[i + 1][0] < y) i++; const a = RINGS[i], b = RINGS[i + 1], u = (y - a[0]) / (b[0] - a[0]), r = a.map((v, j) => lerp(v, b[j], u)); r[1] = (r[1] - man.cheek * Math.exp(-(((y - 0.13) / 0.075) ** 2))) * W; return r; };
  const loc = (x, y, z) => { if (y > 0) y *= 0.92; const x1 = x * cy + z * sy, z1 = -x * sy + z * cy, y2 = y * cp + z1 * sp, z2 = -y * sp + z1 * cp, s = 1 / (1 - z2 * 0.3); return [x1 * s, y2 * s, z2]; };
  const scr = (q) => [X0 + (q[0] * cr - q[1] * sr) * k, Y0 + (q[0] * sr + q[1] * cr) * k];
  // the highest point of the brow that can be seen (head thrown back)
  let yT = -0.5; { let best = 9; for (let y = -0.5; y <= 0.05; y += 0.02) { const r = ring(y), q = loc(0, y, r[4] + r[2])[1]; if (q < best) { best = q; yT = y; } } }
  const surf3 = (th, y, lift = 0) => { const r = ring(y), c = Math.cos(th), s = Math.sin(th); return [(r[1] + lift) * s + jx(y), y + drop(y), r[4] + (c > 0 ? (r[2] + lift) * Math.pow(c, 0.85) : (r[3] + lift) * c)]; };
  const S = (thDeg, y, lift = 0) => { let th = thDeg * D; y = Math.max(y, yT); const r = ring(y); if (Math.abs(sy) > 1e-4 || Math.abs(th) > Math.PI / 2) { const f = r[2], w1 = r[1] * cy; let hR = Math.atan2(w1, (sy > 0 ? f : r[3]) * sy), hL = Math.atan2(w1, (sy < 0 ? f : r[3]) * -sy); if (sy < 0 && hR < 0) hR += Math.PI * 2; if (sy > 0 && hL < 0) hL += Math.PI * 2; th = clamp(th, -hL, hR); } return scr(loc(...surf3(th, y, lift))); };
  const thOf = (x, y) => Math.asin(clamp(x * W / ring(y)[1], -1, 1)) / D;
  const F = (x, y, lift = 0) => S(thOf(x, y), y, lift);
  const P3 = (x, y, z) => scr(loc(x + jx(y), y + drop(y), z));
  // outline: the farthest point on every ray, over the hulls of neighbouring rings
  const outline = (N = 60) => {
    const ys = RINGS.map((r) => r[0]), pts = ys.map((y) => Array.from({ length: 16 }, (_, i) => loc(...surf3((i / 16 * 2 - 1) * Math.PI, y))));
    const hulls = []; for (let i = 0; i < pts.length - 1; i++) hulls.push(hull([...pts[i], ...pts[i + 1]]));
    hulls.push(hull(NOSE.map(([x, y, l]) => loc(...surf3(thOf(x, y) * D, y, l)))));
    const c = loc(0, -0.02, 0), out = [];
    for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2, dx = Math.sin(a), dy = -Math.cos(a); let R = 0;
      for (const h of hulls) for (let j = 0; j < h.length; j++) { const p = h[j], q = h[(j + 1) % h.length], px = p[0] - c[0], py = p[1] - c[1], ex = q[0] - p[0], ey = q[1] - p[1], den = dx * ey - dy * ex; if (Math.abs(den) < 1e-9) continue; const s = (px * ey - py * ex) / den, u = (px * dy - py * dx) / den; if (s > R && u >= -1e-6 && u <= 1.000001) R = s; }
      out.push([c[0] + dx * R, c[1] + dy * R]); }
    return out.map(scr);
  };
  return { man, k, jaw, S, F, P3, thOf, ring, drop, matY, scr, loc, outline, yT, yaw: o.yaw ?? 0, pitch: o.pitch ?? 0, dir: [cr, sr], down: [-sr, cr] };
}
export function hull(P) { const Q = [...P].sort((a, b) => a[0] - b[0] || a[1] - b[1]), c = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), H = (R) => { const h = []; for (const p of R) { while (h.length > 1 && c(h[h.length - 2], h[h.length - 1], p) <= 0) h.pop(); h.push(p); } h.pop(); return h; }; return [...H(Q), ...H([...Q].reverse())]; }
// ---------- pens: every colour is one path
// a light closed curve for small figures (through the middles of the edges): a third of the bytes
const g1 = (v) => { const q = f1(v); return q[0] === "-" ? q : " " + q; };
export function pathS(P) {   // every middle is chosen so that the next corner is the mirror of the last one: "t" needs only two numbers and nothing drifts
  const N = P.length, r = (v) => Math.round(v * 10) / 10; let c = [r(P[0][0]), r(P[0][1])]; const c0 = c, z = P[N - 1], m0 = [r((z[0] + c[0]) / 2), r((z[1] + c[1]) / 2)]; let m = m0, d = `M${f1(m[0])}${g1(m[1])}`;
  for (let i = 0; i < N; i++) { const p = i < N - 1 ? P[i + 1] : c0, q = i === N - 1 ? m0 : [r((c[0] + p[0]) / 2), r((c[1] + p[1]) / 2)]; d += i === 0 || i === N - 1 ? "q" + (g1(c[0] - m[0]) + g1(c[1] - m[1]) + g1(q[0] - m[0]) + g1(q[1] - m[1])).trimStart() : (i === 1 ? "t" : "") + (i === 1 ? (g1(q[0] - m[0]) + g1(q[1] - m[1])).trimStart() : g1(q[0] - m[0]) + g1(q[1] - m[1])); if (i < N - 1) c = i === N - 2 ? [p[0], p[1]].map(r) : [2 * q[0] - c[0], 2 * q[1] - c[1]]; m = q; }
  return d + "Z";
}
// lite = small figures: light curves, a line = a lens of few points
export function pens(lite = false) {
  const list = []; const get = (col, op = 1) => { let q = list[list.length - 1]; if (!q || q.col !== col || q.op !== op) { q = { col, op, d: "" }; list.push(q); } return q; };
  const lens = (P, w, a, b) => { const n = P.length, L = [], R = []; for (let i = 0; i < n; i++) { const p = P[Math.max(0, i - 1)], q = P[Math.min(n - 1, i + 1)], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, h = w * 0.56, nx = -(q[1] - p[1]) / l * h, ny = (q[0] - p[0]) / l * h, end = (i === 0 && a > 0) || (i === n - 1 && b > 0); if (end) { (i ? L : L).push(P[i], P[i]); } else { L.push([P[i][0] + nx, P[i][1] + ny]); R.push([P[i][0] - nx, P[i][1] - ny]); } } return pathS([...L, ...R.reverse()]); };
  return {
    fill: (P, col, op = 1) => { get(col, op).d += typeof P === "string" ? P : lite ? pathS(P) : path(P); },
    line: (P, w, col = E.ink, { a = 0.25, b = 0.35, op = 1, st = 2 } = {}) => { if (lite) { get(col, op).d += P.length < 3 ? lens([P[0], [(P[0][0] + P[1][0]) / 2, (P[0][1] + P[1][1]) / 2], P[1]], w, a, b) : lens(P, w, a, b); return; } const C = P.length > 2 && st > 1 ? sample(P, st) : P; get(col, op).d += path(tubePts(C, (s) => w / 2 * Math.max(0.14, Math.min(1, a > 0 ? 0.14 + s / a : 1, b > 0 ? 0.14 + (1 - s) / b : 1)), { tip: false })); },
    raw: (s) => list.push({ raw: s }),
    svg: () => list.map((q) => q.raw ?? `<path d="${q.d}" fill="${q.col}"${q.op < 1 ? ` opacity="${q.op}"` : ""}/>`).join(""),
  };
}
export const inkP = (d, fill, w, col = E.ink, x = "") => `<path d="${d}" fill="${fill}" stroke="${col}" stroke-width="${f1(w * 2)}" stroke-linejoin="round" paint-order="stroke"${x}/>`;
// ---------- barnacles: three shells as symbols (r = 10), once per picture
export function shells(far = 0) {
  const ids = [0, 1, 2].map(() => FY.uid("b")), f = far ? M["far" + far] : mix(M.shell, M.shellD, 0.22), d = far ? M[`far${far}D`] : M.shellD, l = far ? f : mix(M.shellL, M.shell, 0.4);
  const rim = (r, s, j = 0.1) => path(Array.from({ length: 9 }, (_, i) => { const a = i / 9 * Math.PI * 2, q = r * (1 - j + 2 * j * hash(s * 7 + i)); return [Math.cos(a) * q, Math.sin(a) * q]; }));
  const one = (i) => { const s = i + 3, rid = Array.from({ length: 7 }, (_, j) => { const a = (j + hash(s + j)) / 7 * Math.PI * 2; return `M${f1(Math.cos(a) * 5)} ${f1(Math.sin(a) * 5 - 1)}L${f1(Math.cos(a) * 8.6)} ${f1(Math.sin(a) * 8.6)}`; }).join("");
    return `<g id="${ids[i]}"><path d="${rim(11.4, s)}" fill="${E.ink}"/><path d="${rim(9.6, s)}" fill="${d}"/><path d="${rim(7.6, s + 1)}" transform="translate(-1.1 -1.3)" fill="${f}"/>${far ? "" : `<path d="${rid}" stroke="${d}" stroke-width="1.1"/>`}<path d="${rim(4.7, s + 2)}" transform="translate(-.6 -1.2)" fill="${l}"/><path d="M${[-3.4, -3, -2.6][i]} ${[-1.2, 0.4, -2.4][i]}q${[2.4, 2, 3][i]} -3.4 ${[5.6, 5, 4.8][i]} ${[0, -1.6, 2][i]}q-2.4 3.4 ${[-5.6, -5, -4.8][i]} ${[0, 1.6, -2][i]}Z" fill="${far ? d : M.hole}"/></g>`; };
  return { defs: `<defs>${ids.map((_, i) => one(i)).join("")}</defs>`, ids };
}
export const shell = (sy, x, y, r, i = 0, ang = 0) => `<use href="#${sy.ids[i % 3]}" transform="translate(${f1(x)} ${f1(y)})${ang ? `rotate(${Math.round(ang)})` : ""}scale(${Math.round(r * 10) / 100})"/>`;
export function skinOf(man, far = 0) {
  if (far) { const f = M["far" + far], d = M[`far${far}D`]; return { f, s: mix(f, d, 0.5), d, l: mix(f, M.dskinL, 0.16), ink: mix(d, M.fog, 0.1), hole: mix(d, M.hole, 0.55), hair: mix(d, M.hole, 0.3), hairL: d, lip: d }; }
  const f = mix(M.dskin, M.shell, man.skin * 0.8);
  return { f, s: M.dskinS, d: M.dskinD, l: M.dskinL, ink: E.ink, hole: M.hole, hair: man.hair === "grey" ? mix(M.dskinS, M.dskinL, 0.3) : M.dhair, hairD: man.hair === "grey" ? M.dskinS : M.dhairS, hairL: man.hair === "grey" ? M.dskinL : mix(M.dhair, M.glint, 0.38), lip: M.dlip };
}
// ---------- typed marks (right half, x > 0; crop-face, 790 px = 1 hh)
const HOLLOW = [[0.262, 0.0], [0.215, 0.024], [0.165, 0.032], [0.124, 0.06], [0.136, 0.12], [0.134, 0.2], [0.138, 0.32], [0.165, 0.29], [0.19, 0.18], [0.225, 0.075]];
const CORE = [[0.23, 0.024], [0.18, 0.04], [0.136, 0.07], [0.148, 0.13], [0.145, 0.2], [0.148, 0.29], [0.169, 0.23], [0.184, 0.14], [0.206, 0.07]];
const TEMPLE = [[0.262, -0.3], [0.222, -0.27], [0.206, -0.2], [0.222, -0.12], [0.262, -0.07]];
const NASO = [[0.062, 0.008], [0.1, 0.055], [0.133, 0.12], [0.146, 0.21], [0.136, 0.31], [0.115, 0.4]];
const SHADE = [[0.1, -0.52], [0.165, -0.43], [0.15, -0.36], [0.205, -0.29], [0.196, -0.22], [0.222, -0.1], [0.228, -0.04], [0.165, 0.02], [0.128, 0.07], [0.15, 0.16], [0.142, 0.28], [0.11, 0.37], [0.062, 0.405], [0.07, 0.46], [0.03, 0.52]];
export const MOUTH = { up: [[-0.118, 0.225], [-0.109, 0.142], [-0.078, 0.101], [-0.028, 0.089], [0.03, 0.088], [0.08, 0.1], [0.109, 0.14], [0.118, 0.222]], lo: [[0.115, 0.29], [0.094, 0.352], [0.05, 0.386], [0, 0.392], [-0.05, 0.387], [-0.095, 0.352], [-0.115, 0.292]] };
const CAVE = [[-0.077, 0.004], [-0.068, -0.04], [-0.03, -0.062], [0.025, -0.07], [0.066, -0.044], [0.079, 0.006], [0.064, 0.05], [0.014, 0.071], [-0.044, 0.056]];   // the brow hangs over the inner corner
const oval = (cx, cy, rx, ry, N, j = 0, s = 1) => Array.from({ length: N }, (_, i) => { const a = i / N * Math.PI * 2, q = 1 + (hash(s * 13 + i * 1.7) * 2 - 1) * j; return [cx + Math.cos(a) * rx * q, cy + Math.sin(a) * ry * q]; });

export function deadHead(o = {}) {
  const G = solid(o), { man, k, F, S, P3, jaw } = G, far = o.far ?? 0, big = !far && (o.close ?? k > 330), t = o.t ?? 0, seed = o.seed ?? 1, w = o.lw ?? (far ? Math.max(2, k * 0.014) : lineW(k)), c = skinOf(man, far), v = (o.v ?? 0) % MEN.length;
  const own = !o.shells && !far, sy = o.shells ?? (far ? null : shells()), light = o.light ?? (o.rim ? [o.rim.side, -0.5] : [-0.5, -0.8]), sh = o.shade ?? (light[0] * G.dir[0] + light[1] * G.dir[1] > 0 ? -1 : 1);
  const FF = (A, s = 1, l = 0) => A.map((p) => F(p[0] * s, p[1], l)), yw = G.yaw, near = yw === 0 ? 0 : yw > 0 ? -1 : 1, iw = w * (big ? 0.55 : 0.6), g = o.grav ?? [0, 1];
  const N = far === 2 ? 26 : far ? 32 : big ? 60 : 40, OUT = G.outline(N), od = (big ? path : pathS)(OUT), id = FY.uid("h");
  const eyeC = 0.127, eyeY = -0.165;
  let back = "", front = own ? sy.defs : "";
  const lite = !big, B = pens(lite), Q = pens(lite);
  // ---- hair that hangs behind and beside the skull: it sticks, then falls with gravity
  const long = man.hair === "long", hang = long ? 0.62 : man.hair === "strands" ? 0.34 : man.hair === "knot" ? 0.26 : 0;
  const lock = (th, y0, len, ww, sd, pen, col = c.hair, out = 0.05, a0 = 0) => {
    const up = G.down[0] * g[0] + G.down[1] * g[1] < -0.1, a = S(th, up ? -0.12 : y0 - 0.03, 0), b = S(up ? th * 0.98 : th * 1.03, up ? -0.3 : y0 + 0.17, out * 0.45), e = S(up ? th * 0.9 : th * 1.05, up ? -0.44 : Math.min(0.08, y0 + 0.36), out), q = [a, b, e]; let d = [e[0] - b[0], e[1] - b[1]], L = Math.hypot(...d) || 1; d = [d[0] / L * 0.45 + g[0] * 0.55, d[1] / L * 0.45 + g[1] * 0.55];
    const n = big ? 5 : 3, st = len * k / n; let p = e; for (let i = 1; i <= n; i++) { const u = i / n, z = [lerp(d[0], g[0], Math.min(1, u * 1.5)) + (hash(sd + i) - 0.5) * 0.45 + 0.1 * Math.sin(t * 1.5 + sd + i * 0.8) * u, lerp(d[1], g[1], Math.min(1, u * 1.5))], l = Math.hypot(...z) || 1; p = [p[0] + z[0] / l * st, p[1] + z[1] / l * st]; q.push(p); }
    pen.line(q, ww * k, col, { a: a0, b: 0.75, st: 1 }); return q; };
  if (hang) { const nL = far ? 3 : big ? 8 : 5; for (const s of [-1, 1]) { const qs = []; for (let i = 0; i < nL; i++) { const u = i / (nL - 1), h = hash(seed + i * 3 + s + v), a = [s * lerp(80, 150, u), lerp(-0.34, -0.1, u) + 0.05 * h, hang * (0.55 + 0.6 * h), (long ? 0.13 : 0.085) * (1 - 0.35 * u) * (far ? 1.5 : 1), seed * 3 + i * 5 + s + v * 11]; if (!far) qs.push(a); lock(...a, B, c.hair, 0.06 - 0.03 * u, 0.35); }
      qs.forEach((a, i) => { if (big || i < 3) lock(a[0], a[1], a[2] * 0.85, big ? 0.011 : 0.016, a[4], B, c.hairL, 0.068 - 0.03 * i / nL, 0.3); }); if (big) for (let i = 0; i < 5; i++) lock(s * (76 + i * 9), -0.36 + i * 0.05, hang * (0.5 + 0.5 * hash(i + s + 4)), 0.016, seed + i * 7 + s, B, c.hair, 0.1, 0.2); } }
  if (man.hair !== "bald" && G.down[0] * g[0] + G.down[1] * g[1] < -0.1 && !far) { // head over: the hair falls away from the crown in wet points
    const n = big ? 13 : 8; for (const pass of [0, 1]) for (let i = 0; i < n; i++) { if (pass && i % 2) continue; const h = hash(seed + i * 3 + v), a = S(lerp(-86, 86, i / (n - 1)), -0.3 - 0.1 * h, -0.01), l = (0.34 + 0.26 * h) * k * (pass ? 0.8 : 1), x = (i / (n - 1) - 0.5) * 0.5 * G.dir[0], sw = 0.03 * Math.sin(t * 1.5 + i); B.line([a, [a[0] + (g[0] * 0.5 + x * 0.5) * l, a[1] + g[1] * 0.5 * l + 0], [a[0] + (g[0] + x + sw) * l, a[1] + g[1] * l]], (pass ? 0.012 : 0.12) * k, pass ? c.hairL : c.hair, { a: pass ? 0.3 : 0, b: 0.8 }); } }
  if (man.hair === "knot") { const a = P3(0.02, -0.47, -0.16), b = P3(0.1, -0.56, -0.2), e = P3(0.2, -0.5, -0.18), q = [e[0] + g[0] * 0.12 * k, e[1] + g[1] * 0.12 * k]; B.line([a, b, e, q], 0.1 * k + w * 2, E.ink, { a: 0, b: 0.3, st: 2 }); B.line([a, b, e, q], 0.1 * k, c.hair, { a: 0, b: 0.3, st: 2 }); if (!far) B.line([a, b, e], 0.016 * k, c.hairL); const z = P3(0.05, -0.515, -0.17); B.fill(oval(z[0], z[1], 0.055 * k, 0.03 * k, 7), far ? c.d : M.dropeD); }
  const nearS = near || -sh;
  // ---- ears
  const ear = (s) => { const nr = s === nearS, e = (u, y) => P3(s * ((0.236 + 0.066 * u) * man.w * (o.wide ?? 1)), -0.035 + y, -0.06 - 0.085 * u), O = [e(0.0, -0.06), e(0.35, -0.1), e(0.85, -0.092), e(1.08, -0.045), e(0.98, 0.02), e(0.68, 0.065), e(0.52, 0.12), e(0.2, 0.135), e(0, 0.09)], col = s === sh ? c.s : c.f; let r = `<path d="${path(O, false)}" fill="${col}" stroke="${c.ink}" stroke-width="${f1(w * 1.7)}" stroke-linejoin="round" stroke-linecap="round" paint-order="stroke"/>`;
    if (!far) { const q = pens(lite); q.fill([e(0.3, -0.058), e(0.74, -0.06), e(0.8, -0.01), e(0.52, 0.045), e(0.34, 0.05), e(0.22, 0.01)], s === sh ? c.d : mix(c.s, c.d, 0.6)); q.line([e(0.12, -0.02), e(0.24, 0.015), e(0.18, 0.05)], iw * 0.8, c.ink); if (big) { q.line([e(0.2, -0.075), e(0.66, -0.082), e(0.93, -0.045), e(0.84, 0.015)], iw * 0.6, c.ink); q.line([e(0.4, 0.1), e(0.6, 0.05), e(0.88, 0.0)], 0.01 * k, s === sh ? c.f : c.l); } r += q.svg(); } return r; };
  const farE = ear(-nearS), nearE = ear(nearS);
  back = B.svg() + farE;
  // ---- skull
  front += inkP(od, c.f, w, c.ink).replace("<path ", `<path id="${id}" `);
  const cid = FY.uid("c"); front += `<clipPath id="${cid}"><use href="#${id}"/></clipPath><g clip-path="url(#${cid})">`;
  const edge = (A, s) => [...A, [0.4, 0.5], [0.4, -0.5]].map((p) => p);
  // the shadow side: one hand-cut shape from the crown to the chin
  { const Z = SHADE.map((p) => F(p[0] * sh, p[1])), ex = []; for (const y of [0.5, 0.4, 0.25, 0.1, -0.04, -0.2, -0.35, -0.48]) { const p = S(sh * 95, y), m = F(0, y); ex.push([p[0] + (p[0] - m[0]) * 0.25, p[1] + (p[1] - m[1]) * 0.25]); } Q.fill([...Z, ...ex], c.s); }
  // under the jaw (seen when the head is thrown back)
  { const J = [[-0.29, 0.0], [-0.21, 0.13], [-0.18, 0.27], [-0.115, 0.42], [-0.05, 0.492], [0.05, 0.492], [0.115, 0.42], [0.18, 0.27], [0.21, 0.13], [0.29, 0.0]].map((p) => S(p[0] < 0 ? Math.max(-84, G.thOf(p[0], p[1])) : Math.min(84, G.thOf(p[0], p[1])), p[1])), e = [G.down[0] * k, G.down[1] * k]; J[0] = S(-165, -0.02); J[9] = S(165, -0.02); if (G.pitch < -8) Q.fill(path([...J.map((p) => [...p, 1]), [J[9][0] + e[0], J[9][1] + e[1], 1], [J[0][0] + e[0], J[0][1] + e[1], 1]]), mix(c.s, c.d, 0.35)); }
  if (!far) { // stains: the sea has been in this skin for years
    Q.fill(FF([[-0.05, -0.47], [0.06, -0.44], [0.03, -0.4], [-0.09, -0.41], [-0.13, -0.44]], v % 2 ? 1 : -1), mix(c.f, M.shellD, 0.22)); Q.fill(FF([[0.18, -0.06], [0.235, -0.02], [0.2, 0.01], [0.13, 0.0]], -sh), mix(c.f, M.shellD, 0.2)); }
  { const mt = mix(c.f, c.s, 0.42), z = -sh; Q.fill(FF([[0.268, -0.03], [0.23, 0.0], [0.17, 0.018], [0.13, 0.03], [0.07, 0.012], [0.04, 0.03], [0, 0.04], [0, 0.1], [0.06, 0.3], [0.05, 0.42], [0.09, 0.41], [0.15, 0.36], [0.2, 0.25], [0.24, 0.1]], z), mt); Q.fill(FF([[0.27, -0.34], [0.2, -0.33], [0.165, -0.27], [0.1, -0.275], [0.05, -0.235], [0.03, -0.17], [0.035, -0.1], [0.1, -0.055], [0.17, -0.06], [0.22, -0.1], [0.27, -0.12]], z), mt); Q.fill(FF([[-0.02, -0.51], [0.09, -0.46], [0.07, -0.39], [0.12, -0.33], [0.06, -0.3], [0.1, -0.24], [0.2, -0.25], [0.24, -0.4], [0.12, -0.52]], sh), mt); }
  for (const s of [-1, 1]) { Q.fill(FF(TEMPLE, s), s === sh ? mix(c.s, c.d, 0.5) : c.s); Q.fill(FF(HOLLOW, s), s === sh ? c.d : mix(c.s, c.d, 0.3)); }
  for (const s of [-1, 1]) Q.fill(FF(CORE, s), far ? c.d : s === sh ? c.hole : mix(c.d, c.hole, 0.6));
  if (!far) for (const s of [-1, 1]) { // sinews from the cheek bone to the jaw, over the black
    Q.line(FF([[0.19, 0.01], [0.168, 0.08], [0.162, 0.17], [0.152, 0.28], [0.13, 0.37]], s), 0.016 * k, s === sh ? c.s : c.f, { a: 0.2, b: 0.2, st: 1 }); if (big) Q.line(FF([[0.222, 0.016], [0.194, 0.08], [0.182, 0.16], [0.166, 0.25]], s), 0.009 * k, s === sh ? mix(c.s, c.d, 0.3) : c.s, { a: 0.2, b: 0.3 }); }
  // light: hard wet planes, they slide slowly
  const sl = Math.sin(t * 0.55 + seed) * 0.018, ls = -sh;
  if (!far) { const li = c.l; Q.fill(FF([[0.03 + sl, -0.445], [0.1 + sl, -0.43], [0.15 + sl, -0.375], [0.135 + sl, -0.355], [0.09 + sl, -0.395], [0.035 + sl, -0.41]], ls), li); Q.fill(FF([[0.232, -0.055], [0.2 + sl * 0.6, -0.048], [0.165 + sl * 0.6, -0.022], [0.176, -0.008], [0.21, -0.018], [0.238, -0.034]], ls), li); Q.fill(FF([[0.012, 0.42], [0.052, 0.415], [0.058, 0.444], [0.02, 0.455]], ls), li);
    if (big) { const co = mix(c.l, E.rimIce, 0.42); Q.fill(FF([[-0.11 + sl * 1.4, -0.435], [-0.03 + sl * 1.4, -0.462], [0.02 + sl * 1.4, -0.462], [-0.01 + sl * 1.4, -0.44], [-0.06 + sl * 1.4, -0.435], [-0.115 + sl * 1.4, -0.405]], ls), co); Q.fill(FF([[0.205, -0.03], [0.17 + sl, -0.012], [0.155 + sl, 0.0], [0.19 + sl * 0.5, -0.006]], ls), co); Q.fill(FF([[-0.03 + sl, 0.445], [0.01 + sl, 0.44], [0.02 + sl, 0.456], [-0.02 + sl, 0.462]], ls), co); Q.fill(FF([[-0.02 + sl, -0.44], [0.01 + sl, -0.446], [0.014 + sl, -0.42], [-0.012 + sl, -0.415]], ls), li); Q.fill(FF([[0.155, 0.11], [0.166, 0.17], [0.16, 0.24], [0.153, 0.17]], ls), li); Q.fill(FF([[0.1, 0.05], [0.12, 0.07], [0.135, 0.11], [0.124, 0.1], [0.106, 0.07]], ls), li); } }
  // ---- eye caves
  const lk = o.look ?? [0, 0], eyes = {};
  for (const s of [-1, 1]) { const cx = eyeC * s;
    const soc = (q, dy, dx = 0) => CAVE.map((p, i) => F(s * (eyeC + (p[0] * 0.95 * q + dx) * man.eye * (0.97 + 0.06 * hash(v * 5 + i + s))), eyeY + dy + p[1] * q * man.eye));
    Q.fill(soc(1.42, 0.01), s === sh ? mix(c.s, c.d, 0.45) : c.s); Q.fill(soc(1.2, 0.008, 0.004), mix(c.s, c.d, s === sh ? 0.85 : 0.6)); Q.fill(soc(1, 0), c.hole); }
  if (big) for (const s of [-1, 1]) { // folds round the caves
    for (let i = 0; i < 4; i++) { const r = 0.086 + i * 0.012; Q.line([20, 55, 90, 125, 158].map((a) => F(s * (eyeC + Math.cos((a + i * 5) * D) * r * 1.06), eyeY + 0.006 + Math.sin((a + i * 5) * D) * r)), iw * (0.75 - i * 0.12), c.ink, { op: 1 }); }
    Q.line([200, 235, 270, 305, 335].map((a) => F(s * (eyeC + Math.cos(a * D) * 0.098), eyeY + Math.sin(a * D) * 0.092)), iw, c.ink); }
  else if (!far) for (const s of [-1, 1]) { Q.line([15, 60, 105, 150].map((a) => F(s * (eyeC + Math.cos(a * D) * 0.108), eyeY + 0.008 + Math.sin(a * D) * 0.106)), iw * 0.8, c.ink, { st: 1 }); Q.line([205, 250, 295, 335].map((a) => F(s * (eyeC + Math.cos(a * D) * 0.1), eyeY + Math.sin(a * D) * 0.094)), iw * 0.8, c.ink, { st: 1 }); }
  // the frown and the forehead (upside down no long lines: they would read as a smiling mouth)
  const over = G.down[1] < -0.35;
  if (over) { if (!far) for (const s of [-1, 1]) { Q.line(FF([[0.022, -0.29], [0.036, -0.255], [0.07, -0.24], [0.1, -0.262]], s), iw, c.ink, { st: 1 }); Q.line(FF([[0.012, -0.3], [0.016, -0.25], [0.028, -0.21]], s), iw * 0.8, c.ink, { st: 1 }); Q.fill(FF([[0.03, -0.32], [0.1, -0.36], [0.19, -0.3], [0.2, -0.36], [0.13, -0.43], [0.05, -0.4]], s), s === sh ? mix(c.s, c.d, 0.3) : mix(c.f, c.s, 0.5)); } }
  else if (big) { for (const s of [-1, 1]) { Q.line(FF([[0.022, -0.29], [0.036, -0.255], [0.06, -0.232], [0.1, -0.262]], s), iw, c.ink); Q.line(FF([[0.012, -0.265], [0.014, -0.235], [0.026, -0.205]], s), iw * 0.8, c.ink); }
    for (const [y, a, b, ww] of [[-0.372, -0.12, 0.1, 0.7], [-0.345, -0.15, 0.14, 0.9], [-0.32, -0.13, 0.08, 0.6]]) Q.line([0, 0.25, 0.5, 0.75, 1].map((u) => F(lerp(a, b, u), y + 0.012 * Math.cos((u - 0.5) * 6) + 0.006 * hash(seed + u * 9 + y))), iw * ww, c.ink);
    if (man.old) for (const y of [-0.4, -0.298]) Q.line([0, 0.33, 0.66, 1].map((u) => F(lerp(-0.1, 0.12, u), y + 0.01 * Math.sin(u * 7))), iw * 0.6, c.ink); }
  else if (!far) { Q.line([-0.13, -0.04, 0.05, 0.13].map((x, i) => F(x, -0.335 + (i % 2) * 0.012)), iw * 0.7, c.ink, { st: 1 }); for (const s of [-1, 1]) Q.line(FF([[0.02, -0.285], [0.04, -0.245], [0.08, -0.25]], s), iw * 0.8, c.ink, { st: 1 }); if (man.old) Q.line([-0.1, 0, 0.1].map((x, i) => F(x, -0.375 + (i % 2) * 0.01)), iw * 0.6, c.ink, { st: 1 }); }
  // ---- cheek lines
  if (!far) for (const s of [-1, 1]) { Q.line(FF(NASO, s), iw, c.ink, { st: big ? 2 : 1 }); Q.line(FF([[0.268, -0.02], [0.232, 0.018], [0.186, 0.032], [0.16, 0.06]], s), iw, c.ink, { st: big ? 2 : 1 });
    if (big) { Q.line(FF([[0.085, 0.05], [0.112, 0.1], [0.127, 0.17], [0.127, 0.26]], s), iw * 0.6, c.ink); Q.line(FF([[0.172, 0.075], [0.176, 0.15], [0.172, 0.23], [0.155, 0.32]], s), iw * 0.7, c.ink); Q.line(FF([[0.208, 0.06], [0.206, 0.13], [0.194, 0.21]], s), iw * 0.5, c.ink); Q.line(FF([[0.112, 0.34], [0.104, 0.4], [0.086, 0.45]], s), iw * 0.7, c.ink); Q.line(FF([[0.1, -0.05], [0.14, -0.045], [0.19, -0.07]], s), iw * 0.6, c.ink); Q.line(FF([[0.07, 0.03], [0.095, 0.085], [0.105, 0.13]], s), iw * 0.5, c.ink); Q.line(FF([[0.245, -0.09], [0.225, -0.06], [0.2, -0.045]], s), iw * 0.5, c.ink); Q.line(FF([[0.25, -0.12], [0.232, -0.1], [0.218, -0.075]], s), iw * 0.45, c.ink); Q.line(FF([[0.146, 0.05], [0.14, 0.12], [0.142, 0.2], [0.132, 0.29]], s), iw * 0.5, c.ink); Q.line(FF([[0.07, 0.41], [0.05, 0.45], [0.055, 0.48]], s), iw * 0.5, c.ink); Q.line(FF([[0.034, -0.12], [0.05, -0.075], [0.058, -0.05]], s), iw * 0.45, c.ink); } }
  // veins + a salt line
  if (big) { const vc = mix(c.s, M.seaL, 0.45); Q.line(FF([[0.225, -0.34], [0.2, -0.3], [0.21, -0.26], [0.18, -0.235]], ls), iw * 0.8, vc); Q.line(FF([[0.2, -0.3], [0.17, -0.31], [0.15, -0.29]], ls), iw * 0.6, vc); Q.line(FF([[0.15, 0.0], [0.17, 0.02], [0.16, 0.045]], ls), iw * 0.6, vc); Q.line(FF([[-0.02, -0.47], [0.01, -0.43], [-0.01, -0.4], [0.03, -0.37]], ls), iw * 0.7, vc);
    for (let i = 0; i < 16; i++) { const x = lerp(-0.2, 0.2, hash(seed + i * 3.1 + v)), y = lerp(-0.44, 0.46, hash(seed + i * 5.3 + v)); const p = F(x, y), r = k * (0.0022 + 0.003 * hash(i + 2)); Q.fill(`M${f1(p[0] - r)} ${f1(p[1])}a${f1(r)} ${f1(r)} 0 1 0 ${f1(2 * r)} 0a${f1(r)} ${f1(r)} 0 1 0 ${f1(-2 * r)} 0`, i % 3 ? c.s : c.l); }
    Q.line([-0.09, -0.05, 0, 0.05, 0.09].map((x, i) => F(x, 0.468 + (i % 2) * 0.006)), iw * 0.9, c.l, { op: 0.8 }); }
  // ---- mouth
  const m = clamp(jaw), mo = MOUTH;
  const mpt = (p, low, gr = 0) => { const x = p[0], Y = low ? lerp(0.119 + (p[1] - 0.392) * 0.015, p[1], m) : lerp(0.117 + (p[1] - 0.088) * 0.03, p[1], m); return F(x * lerp(0.86, 0.86, m) * (1 + gr), G.matY(Y + (low ? gr * 0.2 : -gr * 0.16) * (Math.abs(x) < 0.112 ? 1 : 0.2))); };
  const mouthP = (gr) => [...mo.up.map((p) => mpt(p, false, gr)), ...mo.lo.map((p) => mpt(p, true, gr))];
  Q.fill(mouthP(0.13), c.s); if (!far) Q.fill(mouthP(0.065), c.lip); Q.fill(mouthP(0), c.hole);
  if (!far) { // upper lip: dried folds; lower lip: a ledge that catches the light
    const nf = big ? 9 : 5; for (let i = 0; i < nf; i++) { const u = i / (nf - 1) * 2 - 1, x = u * 0.094, a = mpt([x, 0.09 + 0.045 * u ** 4], false, 0.05), b = F(x * 0.86, lerp(0.1, 0.068, m) + 0.02 * u * u - 0.012 * hash(i + v)); Q.line([a, [lerp(a[0], b[0], 0.5), lerp(a[1], b[1], 0.5)], b], iw * 0.55, mix(c.d, c.ink, 0.5), { a: 0.05, b: 0.8, st: 1 }); }
    const lp = [-0.07, -0.035, 0, 0.035, 0.07].map((x) => mpt([x, 0.386 - x * x * 4], true, 0.16)); Q.line(lp, 0.013 * k, c.l, { a: 0.3, b: 0.3, st: 1 });
    Q.line([-0.075, -0.03, 0.03, 0.075].map((x) => F(x, 0.428 - x * x * 2)), iw, c.ink, { st: big ? 2 : 1 });
    // two threads of water in the mouth: they stretch, thin out, glide
    if (m > 0.25) for (const [i, x] of [[0, -0.076], [1, 0.062]]) { const dx = 0.008 * Math.sin(t * 0.9 + i * 2 + seed), a = mpt([x, 0.1], false, -0.02), b = mpt([x * 0.95 + dx, 0.375], true, -0.02), q = (u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)], ww = 0.016 * k; Q.fill(tubePts([0, 0.2, 0.5, 0.8, 1].map(q), (u) => ww * (0.2 + 0.2 * Math.pow(Math.abs(u - 0.5) * 2, 5) + 0.22 * Math.exp(-(((u - ((t * 0.4 + i * 0.5) % 1)) / 0.07) ** 2))), { tip: false }), mix(M.glint, M.hole, 0.35)); if (big) Q.line([0.06, 0.4, 0.95].map(q), 0.0045 * k, M.foam, { st: 1 }); }
  }
  // ---- nose: a thin ridge, the wings fallen in
  { const ny = far ? 0 : 1, H = hull(NOSE.map((p) => F(...p)));
    Q.fill(H, c.f); Q.fill([F(sh * 0.006, -0.21, 0.012), F(sh * 0.01, -0.12, 0.05), F(sh * 0.02, -0.05, 0.1), F(sh * 0.006, 0.0, 0.085), F(sh * 0.04, 0.012, 0.035), F(sh * 0.06, -0.01, 0.018), F(sh * 0.046, -0.06, 0.02), F(sh * 0.03, -0.13, 0.012), F(sh * 0.026, -0.21, 0.004)], c.s);
    for (const s of [-1, 1]) Q.fill([F(s * 0.012, 0.002, 0.068), F(s * 0.028, -0.006, 0.062), F(s * 0.047, 0.002, 0.03), F(s * 0.036, 0.015, 0.034), F(s * 0.014, 0.014, 0.055)], c.hole);
    if (!far) { const q = Math.min(1, Math.abs(yw) / 38), fs = near ? -near : 1; Q.line([F(fs * 0.03 * (1 - q), -0.2, 0.012), F(fs * 0.03 * (1 - q), -0.12, 0.04), F(fs * 0.04 * (1 - q), -0.05, 0.095), F(0, -0.018, 0.13), F(0, 0.012, 0.075)].slice(0, 5), iw * (0.6 + 0.5 * q), c.ink, { a: 0.4, b: 0.15 }); for (const s of [-1, 1]) if (big || s === near || Math.abs(yw) < 40) Q.line([F(s * 0.05, -0.052, 0.022), F(s * 0.064, -0.02, 0.018), F(s * 0.054, 0.01, 0.018), F(s * 0.034, 0.006, 0.05)], iw, c.ink, { st: big ? 2 : 1 });
      Q.fill([F(-sh * 0.012, -0.16, 0.026), F(-sh * 0.002, -0.1, 0.055), F(-sh * 0.004, -0.045, 0.104), F(-sh * 0.013, -0.05, 0.1), F(-sh * 0.013, -0.11, 0.045)], c.l); } }
  // ---- pinpoints
  for (const s of [-1, 1]) { const p = F(eyeC * s + clamp(lk[0], -1, 1) * 0.045, eyeY + clamp(lk[1], -1, 1) * 0.04, -0.05), r = k * (far ? 0.013 : 0.0125) * (o.pin ?? 1); eyes[s] = p; const ci = (q) => `M${f1(p[0] - q)} ${f1(p[1])}a${f1(q)} ${f1(q)} 0 1 0 ${f1(2 * q)} 0a${f1(q)} ${f1(q)} 0 1 0 ${f1(-2 * q)} 0`; if (Math.abs(yw + s * 26) < 78 && (o.pin ?? 1) > 0.02) { if (!far) Q.fill(ci(r * 2), E.pinGlow, 0.22); Q.fill(ci(r), far ? mix(E.pin, c.f, far * 0.28) : E.pin); } }
  // ---- hair on the skull
  if (man.hair !== "bald") { const gr = man.hair === "grey", y0 = gr ? -0.4 : long ? -0.4 : -0.34, th0 = gr ? 66 : long ? 60 : 72; for (const s of [-1, 1]) { if (s === near * -1 && Math.abs(yw) > 40) continue;
      Q.fill([[th0 - 4, y0 - 0.07], [th0 + 6, y0 + 0.04], [th0 + 2, y0 + 0.12], [th0 + 14, -0.26], [th0 + 9, -0.17], [th0 + 20, -0.15], [th0 + 16, -0.04], [th0 + 27, -0.06], [th0 + 30, 0.05], [th0 + 40, 0.0], [th0 + 52, 0.13], [175, 0.12], [178, -0.3], [150, -0.47]].map(([a, y]) => S(s * a, y, 0.004)), c.hair);
      if (!far) { const n = big ? 10 : 6; for (let i = 0; i < n; i++) { const a0 = th0 + 5 + i * (big ? 7 : 13), h = hash(i * 3 + v + s), l = 0.24 + 0.2 * h; if (i % 3 === 1) Q.fill([S(s * a0, -0.42, 0.005), S(s * (a0 + 5), -0.34, 0.005), S(s * (a0 + 9), -0.4 + l * 0.75, 0.005), S(s * (a0 + 2), -0.33, 0.005)], c.s, lite ? 1 : 0.9); else Q.line([S(s * a0, -0.43, 0.006), S(s * (a0 + 3 + 4 * h), -0.4 + l * 0.5, 0.006), S(s * (a0 + 9), -0.4 + l, 0.006)], (gr ? 0.012 : 0.009) * k, i % 2 ? c.hairL : c.hairD, { st: 1 }); }
        for (let i = 0; i < (big ? 5 : 3); i++) { const h = hash(i * 5 + v), y = -0.36 + i * (big ? 0.06 : 0.12); Q.line([S(s * (th0 + 16), y, 0.006), S(s * (th0 + 2), y + 0.07, 0.006), S(s * (th0 - 6 - 8 * h), y + 0.17, 0.006)], (big ? 0.012 : 0.015) * k, c.hair, { a: 0, b: 0.7 }); } } }
    if (!far) { // single wet strands stuck to the brow
      const T0 = long ? [[-12, -0.47, -30, -0.36, -34, -0.24], [-24, -0.46, -44, -0.36, -52, -0.22], [20, -0.47, 34, -0.4, 52, -0.33]] : gr ? [[8, -0.48, 26, -0.43, 40, -0.36], [-10, -0.48, -28, -0.42, -42, -0.35], [0, -0.48, 6, -0.43, 14, -0.4]] : [[-8, -0.48, -22, -0.37, -20, -0.27], [30, -0.46, 48, -0.35, 60, -0.2]]; for (const [a, y, b, y1, e, y2] of T0) Q.line([S(a, y, 0.006), S((a + b) / 2 - 3, (y + y1) / 2, 0.006), S(b, y1, 0.006), S(e, y2, 0.006)], (big ? 0.013 : 0.018) * k, c.hair, { a: 0.05, b: 0.7 }); }
    if (man.hair === "knot" && !far) for (let i = 0; i < (big ? 7 : 3); i++) { const a = lerp(-50, 50, i / (big ? 6 : 2)); Q.line([S(a, -0.4 + 0.03 * hash(i), 0.004), S(a * 0.6, -0.45, 0.004), S(a * 0.2, -0.49, 0.004)], 0.01 * k, c.hair, { a: 0.6, b: 0 }); } }
  if (over && man.hair !== "bald" && !far) { const n = 7; for (let i = 0; i < n; i++) { const u = i / (n - 1) * 2 - 1, h = hash(v + i * 3); Q.line([S(u * 78, -0.29 - 0.08 * h, 0.004), S(u * 66, -0.4, 0.004), S(u * 50, -0.5, 0.004)], 0.1 * k, c.hair, { a: 0.9, b: 0, st: 1 }); } for (let i = 0; i < 4; i++) { const u = i / 3 * 2 - 1; Q.line([S(u * 60, -0.36, 0.004), S(u * 52, -0.43, 0.004), S(u * 40, -0.5, 0.004)], 0.012 * k, c.hairL, { st: 1 }); } }
  front += Q.svg() + `</g>`;
  if (nearS) front += nearE;
  // ---- barnacles, weed, rope: they stand on the skull and break its outline
  if (!far) { const it = []; for (const [bx, by, n, sp] of man.barn) for (let i = 0; i < Math.round(n * (big ? 2.4 : 0.8)); i++) { const h1 = hash(v * 31 + i * 3.7 + bx * 9), h2 = hash(v * 17 + i * 5.1 + by * 7), r1 = Math.sqrt((i + 0.5) / (n * (big ? 2.4 : 0.8))) * sp * 1.25, a = i * 2.4 + h1, x = bx + Math.cos(a) * r1, y = by + Math.sin(a) * r1 * 1.2, th = G.thOf(x, y) + (Math.abs(x) * man.w * (o.wide ?? 1) > G.ring(y)[1] ? Math.sign(x) * (Math.abs(x) * man.w * (o.wide ?? 1) - G.ring(y)[1]) * 200 : 0); if (y < G.yT - 0.01) continue; const vis = Math.abs(th + yw); if (vis > 96) continue; const p = S(th, y, 0.01), rr = (big ? 0.036 : 0.032) * (0.5 + 0.8 * h2) * (1 - 0.45 * Math.sqrt((i + 0.5) / n / (big ? 2.4 : 1.5))) * k * (vis > 60 ? 0.86 : 1); it.push([rr, shell(sy, p[0], p[1], rr, i + v, h1 * 360)]); }
    if (big) { const z = pens(); for (const [bx, by, , sp] of man.barn) { if (Math.abs(G.thOf(bx, by) + yw) > 80 || by - sp < G.yT) continue; z.fill(oval(bx, by, sp * 1.05, sp * 1.25, 15, 0.26, bx * 9 + v).map((p) => F(p[0], p[1], 0.002)), mix(c.s, M.shellD, 0.5)); z.fill(oval(bx + sp * 0.1, by, sp * 0.55, sp * 0.62, 13, 0.26, bx * 5 + v).map((p) => F(p[0], p[1], 0.003)), mix(M.shellD, c.d, 0.45)); } front += `<g clip-path="url(#${cid})">${z.svg()}</g>`; }
    front += it.sort((a, b) => a[0] - b[0]).map((q) => q[1]).join(""); }
  const R = pens(lite); if (man.rope) { const rp = [[-88, -0.1], [-66, -0.22], [-42, -0.32], [-14, -0.385], [16, -0.42], [44, -0.43], [80, -0.4]].map(([a, y]) => S(a, y, 0.012)); R.line(rp, 0.05 * k + w * 1.6, c.ink, { a: 0, b: 0 }); R.line(rp, 0.05 * k, far ? c.s : M.drope, { a: 0, b: 0 }); if (!far) { const C = sample(rp, big ? 5 : 3); for (let i = 1; i < C.length - 1; i++) { const a = C[i - 1], b = C[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], h = 0.024 * k; R.line([[C[i][0] - u[1] * h - u[0] * h * 0.6, C[i][1] + u[0] * h - u[1] * h * 0.6], [C[i][0] + u[1] * h + u[0] * h * 0.6, C[i][1] - u[0] * h + u[1] * h * 0.6]], iw * 0.9, M.dropeD, { st: 1 }); } } }
  if (man.weed && !far) for (const [a, y, l] of [[38, -0.4, 0.42], [46, -0.36, 0.3]]) { const q = [S(a, y, 0.01), S(a + 14, y + 0.12, 0.012), S(a + 30, y + 0.24, 0.014)], e = q[2]; for (let i = 1; i <= 3; i++) q.push([e[0] + g[0] * l * k * i / 3 + Math.sin(t * 1.3 + i + a) * 0.02 * k, e[1] + g[1] * l * k * i / 3]); R.line(q, 0.034 * k + w, c.ink, { a: 0.1, b: 0.4 }); R.line(q, 0.034 * k, mix(M.floatD, M.netD, 0.4), { a: 0.1, b: 0.4 }); if (big) R.line(q, 0.007 * k, mix(M.float, M.net, 0.4)); }
  // ---- the rim the caller asks for: a thin cut of light inside the outline
  if (o.rim && !far) { const z = OUT.map((p, i) => { const a = OUT[(i + N - 1) % N], b = OUT[(i + 1) % N], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l]; }); const run = []; let st = 0; while (st < N && z[st][0] * o.rim.side > 0.25) st++; for (let j = 0; j < N; j++) { const i = (st + j) % N; if (z[i][0] * o.rim.side > 0.25) run.push(i); else if (run.length > 3) break; else run.length = 0; } if (run.length > 3) { const rw = Math.max(3, k * 0.011); R.fill([...run.map((i) => [OUT[i][0] - z[i][0] * w * 0.2, OUT[i][1] - z[i][1] * w * 0.2]), ...[...run].reverse().map((i, j) => { const u = j / (run.length - 1), h = rw * (0.25 + 0.95 * Math.sin(Math.PI * u)) * (0.75 + 0.5 * hash(i + 3)); return [OUT[i][0] - z[i][0] * (h + w * 0.2), OUT[i][1] - z[i][1] * (h + w * 0.2)]; })], o.rim.col, o.rim.a ?? 0.9); } }
  front += R.svg();
  if (!far && jaw > 0.2 && o.drip !== false) { // water leaves the lower lip
    const q = pens(lite); for (const [i, x] of [[0, -0.06], [1, 0.055]]) { const a = mpt([x, 0.384], true, 0.05), l = (0.05 + 0.05 * hash(i + v)) * k * (1 + 0.3 * Math.sin(t * 1.7 + i * 2)), b = [a[0] + g[0] * l, a[1] + g[1] * l]; q.line([a, [lerp(a[0], b[0], 0.5), lerp(a[1], b[1], 0.5)], b], 0.014 * k, mix(M.glint, M.foam, 0.4), { a: 0, b: 0.2, st: 1, op: 0.9 }); const T1 = 1.3 + 0.5 * hash(i + v + 2), u = ((t + hash(i * 3 + v) * 3) % T1) / T1, f = u * u * 0.5 * k, p = [b[0] + g[0] * f, b[1] + g[1] * f], r = 0.011 * k * (1 - 0.5 * u); if (u > 0.05 && u < 0.75) q.fill(oval(p[0], p[1], r, r * 1.3, 6), M.foam, 0.85); } front += q.svg(); }
  const at = { crown: P3(0, -0.5, 0), chin: F(0, 0.5), mouth: mpt([0, 0.24], true), eyeL: eyes[-1], eyeR: eyes[1], neckTop: P3(0, 0.16, -0.07), jawL: S(-88, 0.12), jawR: S(88, 0.12), down: G.down, outline: OUT, w, c, shells: sy };
  if (o.owner && !far) logHead({ owner: o.owner, head: [o.x ?? 540, o.y ?? 960], rot: o.roll ?? 0, headH: k, headW: k * 0.54, jaw: at.neckTop, neckTop: o.neckTop ?? at.neckTop, neckBase: o.neckBase ?? [at.neckTop[0] + G.down[0] * k * 0.4, at.neckTop[1] + G.down[1] * k * 0.4], k: 1, view: "front", hidden: true });
  return { back, front, at };
}
