// White foam, red foam: THE SNAKE KING, HEAD. K, 24 Dec 2026. Usage: the header of eg-snake.mjs (scene writers read only that).
// How it works: one solid skull (HEAD SPACE in hh: x to his left cheek = screen right at yaw 0, y down, z out of the snout; origin between the eyes) is turned and
// projected; every plate, lip, spike, crack and barnacle sits on that solid, so nothing slides, pops or squashes at any yaw. Cel light: hard-edged regions of the solid.
import * as EG from "../../legend-eg-look.mjs";
import { taperLine as tl0 } from "./re-hands.mjs";
export const taperLine = (P, w, o = {}) => tl0(P, w, { col: EG.INK, ...o });
export const { M, E, hash, clamp, lerp, mix } = EG;
export const D = Math.PI / 180, TAU = Math.PI * 2;
export const ss = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); };
export const norm = (v) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const add = (a, b, s = 1) => [a[0] + b[0] * s, a[1] + b[1] * s, a[2] + b[2] * s];
const mid3 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
// short path text: relative moves, whole px (q = 1) or tenths (q = 10)
export function rel(P, q = 1, close = true) {
  if (P.length < 2) return ""; const f = (v) => { const s = String(v / q); return s.replace(/^(-?)0\./, "$1."); }; let x = Math.round(P[0][0] * q), y = Math.round(P[0][1] * q), d = `M${f(x)} ${f(y)}l`, first = true;
  for (let i = 1; i < P.length; i++) { const X = Math.round(P[i][0] * q), Y = Math.round(P[i][1] * q); if (X === x && Y === y) continue; const a = f(X - x), b = f(Y - y); d += (first || a[0] === "-" ? "" : " ") + a + (b[0] === "-" ? "" : " ") + b; first = false; x = X; y = Y; }
  return first ? "" : d + (close ? "z" : "");
}
const pth = (d, fill, x = "") => d ? `<path d="${d}" fill="${fill}"${x}/>` : "";
const strk = (d, col, w, x = "") => d ? `<path d="${d}" fill="none" stroke="${col}" stroke-width="${Math.round(w * 10) / 10}" stroke-linejoin="round" stroke-linecap="round"${x}/>` : "";

// ------------------------------------------------------------ the solid skull: z, half width, top, bottom, height of the widest place
const SEC = [
  [1.42, 0.02, 0.27, 0.33, 0.3], [1.385, 0.29, 0.06, 0.55, 0.29], [1.26, 0.49, -0.09, 0.71, 0.28], [1.0, 0.65, -0.2, 0.82, 0.28], [0.62, 0.78, -0.33, 0.88, 0.28], [0.18, 0.92, -0.46, 0.93, 0.29],
  [-0.35, 1.05, -0.58, 0.96, 0.3], [-0.9, 1.27, -0.63, 1.02, 0.34], [-1.38, 1.47, -0.62, 1.06, 0.38], [-1.82, 1.36, -0.6, 1.03, 0.35], [-2.3, 1.14, -0.64, 0.98, 0.28], [-2.8, 1.1, -0.74, 0.95, 0.2], [-3.2, 1.12, -0.8, 0.95, 0.15]];
const NS = SEC.length;
const cr = (a, b, c, d, u) => 0.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u * u * u);
function sec(u) { const i = Math.min(NS - 2, Math.max(0, Math.floor(u))), f = u - i, r = []; for (let q = 0; q < 5; q++) { const g = (j) => j < 0 ? 2 * SEC[0][q] - SEC[1][q] : j >= NS ? 2 * SEC[NS - 1][q] - SEC[NS - 2][q] : SEC[j][q]; r.push(cr(g(i - 1), SEC[i][q], SEC[i + 1][q], g(i + 2), f)); } return r; }
const ZT = Array.from({ length: (NS - 1) * 24 + 1 }, (_, i) => sec(i / 24)[0]);
export const uOf = (z) => { let a = 0, b = ZT.length - 1; if (z >= ZT[0]) return 0; if (z <= ZT[b]) return NS - 1; while (b - a > 1) { const m = (a + b) >> 1; if (ZT[m] > z) a = m; else b = m; } return (a + (ZT[a] - z) / (ZT[a] - ZT[b] || 1)) / 24; };
const ET = 0.69, EB = 0.85, pw = (v, e) => Math.sign(v) * Math.abs(v) ** e;
const bump = (z, a, z0, a0, rz, ra) => { const q = ((z - z0) / rz) ** 2 + ((Math.abs(a) - a0) / ra) ** 2; return q > 1 ? 0 : (1 - q) ** 2; };
function surfU(u, a) {
  const [z, W, yT, yB, y0] = sec(u), A = a * D, s = Math.sin(A), c = Math.cos(A), aa = Math.abs(((a + 540) % 360) - 180);
  // hollow cheek behind the eye, hollow before the eye, swollen hinge of the jaw, a keel over the skull
  const g = 1 - 0.15 * bump(z, aa, -0.42, 74, 0.5, 24) - 0.13 * bump(z, aa, 0.72, 66, 0.34, 24) + 0.07 * bump(z, aa, -1.35, 104, 0.55, 34) + 0.05 * bump(z, aa, 0.2, 46, 0.6, 18);
  return [W * g * pw(s, c > 0 ? ET : EB), c > 0 ? y0 - (y0 - yT) * g * c ** ET : y0 + (yB - y0) * (-c) ** EB, z];
}
const nrmU = (u, a) => { const e = 0.03, u0 = Math.max(0.05, u - e), u1 = Math.min(NS - 1, u + e), p = surfU(u0, a), q = surfU(u1, a), r = surfU(u, a - 2), s = surfU(u, a + 2), n = cross([q[0] - p[0], q[1] - p[1], q[2] - p[2]], [s[0] - r[0], s[1] - r[1], s[2] - r[2]]); return u < 0.08 ? [0, 0, 1] : norm(n[0] || n[1] || n[2] ? n : [0, 0, 1]); };
// a point on the skin at (z, a deg from the top, + = screen right), lifted h
const at3 = (z, a, h = 0) => { const u = uOf(z), p = surfU(u, a), n = nrmU(u, a); return { p: h ? add(p, n, h) : p, n }; };
// the angle where the skin has height y (side s)
const aY = (z, y, s = 1) => { const [, , yT, yB, y0] = sec(uOf(z)), c = y > y0 ? -(Math.min(1, (y - y0) / (yB - y0)) ** (1 / EB)) : Math.min(1, (y0 - y) / (y0 - yT)) ** (1 / ET); return s * Math.acos(clamp(c, -1, 1)) / D; };
const GU = 44, GA = 60, GRID = [];
for (let i = 0; i <= GU; i++) { const u = (NS - 1) * (i / GU) ** 1.12, row = []; for (let j = 0; j <= GA; j++) { const a = j * 360 / GA; row.push({ p: surfU(u, a), n: nrmU(u, a), u, a }); } GRID.push(row); }
// the mouth: far too long, sags at the hinge
const MOUTH = [[1.4, 0.35], [1.2, 0.4], [0.85, 0.47], [0.5, 0.49], [0.1, 0.52], [-0.3, 0.59], [-0.7, 0.71], [-1.08, 0.83], [-1.26, 0.83]];
const mY = (z) => { let i = 0; while (i < MOUTH.length - 2 && z < MOUTH[i + 1][0]) i++; const [a, b] = [MOUTH[i], MOUTH[i + 1]], g = (j) => MOUTH[Math.max(0, Math.min(MOUTH.length - 1, j))][1]; return cr(g(i - 1), a[1], b[1], g(i + 2), clamp((a[0] - z) / (a[0] - b[0]))); };
// front view (x, y) -> [z, a] on the skin: the snout's plates are drawn from the front
const XY = (x, y) => { let a = 0.02, b = 8; const f = (u) => { const [, W, yT, yB, y0] = sec(u), e = y < y0 ? ET : EB, H = y < y0 ? y0 - yT : yB - y0; return Math.abs(x / W) ** (2 / e) + Math.abs((y - y0) / H) ** (2 / e) - 1; }; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (f(m) > 0) a = m; else b = m; } const u = (a + b) / 2, [z, W, yT, yB, y0] = sec(u), e = y < y0 ? ET : EB, H = y < y0 ? y0 - yT : yB - y0; return [z, Math.atan2(Math.sign(x) * Math.min(1, Math.abs(x / W)) ** (1 / e), (y < y0 ? 1 : -1) * Math.min(1, Math.abs((y - y0) / H)) ** (1 / e)) / D]; };
const EYE = { p: [0.89, -0.01, 0.3], n: norm([0.73, -0.22, 0.65]), r: 0.33 };

// ------------------------------------------------------------ plates of one side: [z, a] corners. t = tone -1..1
const PLATES = [
  { id: "inas", P: [XY(0.012, -0.01), XY(0.2, 0.05), [1.27, 40], [1.1, 46], [0.8, 44], [0.74, 22], [0.78, 0.4]], t: 0.1 },
  { id: "pref", P: [[0.72, 0.4], [0.68, 24], [0.75, 48], [0.5, 54], [0.34, 34], [0.3, 13], [0.43, 0.4]], t: -0.1 },
  { id: "soc", P: [[0.29, 15], [0.45, 37], [0.12, 45], [-0.34, 45], [-0.2, 16], [0.02, 18]], t: -0.05 },
  { id: "nasal", P: [XY(0.23, 0.08), [1.255, 43], [1.06, 49], [0.94, 63], [0.98, 80], [1.2, 78], XY(0.28, 0.165)], t: 0 },
  { id: "lore", P: [[0.9, 50], [0.9, 66], [0.96, 86], [0.7, 88], [0.58, 70], [0.64, 54]], t: -0.25 },
  { id: "pari", P: [[-0.33, 9], [-0.24, 18], [-0.4, 42], [-0.8, 49], [-1.25, 42], [-1.52, 20], [-1.44, 0.5], [-0.6, 0.5]], t: 0.15 },
  { id: "tmpA", P: [[-0.16, 56], [-0.4, 47], [-0.72, 53], [-0.78, 74], [-0.44, 82], [-0.2, 78]], t: -0.2 },
  { id: "tmpB", P: [[-0.22, 82], [-0.46, 86], [-0.8, 78], [-0.9, 92], [-0.66, 103], [-0.3, 97]], t: 0.05 },
  { id: "tmpC", P: [[-0.78, 52], [-1.16, 47], [-1.2, 66], [-1.12, 84], [-0.86, 76]], t: 0.1 },
];
const FRONTAL = [[0.36, -11], [0.42, 0], [0.36, 11], [0.02, 15], [-0.26, 9], [-0.54, 0], [-0.26, -9], [0.02, -15]];
// the two plates over the pole of the snout: jittered in the front view, then laid on the skin
const cap3 = (P, sd) => { const o = []; P.forEach((a, i) => { const b = P[(i + 1) % P.length], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.07)); for (let j = 0; j < n; j++) { const u = j / n, w = j ? 0.018 : 0.006; o.push(XY(a[0] + (b[0] - a[0]) * u + (hash(sd + i * 7 + j * 1.3) - 0.5) * w, a[1] + (b[1] - a[1]) * u + (hash(sd + i * 3 + j * 2.9) - 0.5) * w)); } }); return o; };
const ROSTRAL = cap3([[-0.19, 0.075], [0, 0.015], [0.19, 0.075], [0.245, 0.19], [0.21, 0.35], [0.07, 0.32], [-0.07, 0.32], [-0.21, 0.35], [-0.245, 0.19]], 3);
const MENTAL = cap3([[-0.22, 0.42], [0, 0.39], [0.22, 0.42], [0.17, 0.6], [-0.17, 0.6]], 9);
// brow slab of one side, head space: low in front, far out over the eye
const BROW = [[0.6, -0.4, 0.62], [0.63, -0.13, 0.88], [0.81, -0.03, 0.83], [1.07, -0.2, 0.52], [1.2, -0.36, 0.1], [1.21, -0.51, -0.36], [0.97, -0.64, -0.46], [0.78, -0.62, -0.1], [0.68, -0.52, 0.28]];
const MOON = [[-1.12, 40], [-1.5, 46], [-1.82, 62], [-1.95, 84], [-1.86, 106], [-1.56, 122], [-1.2, 128], [-1.36, 114], [-1.47, 96], [-1.46, 78], [-1.34, 58]];
// crown: [angle round the ring, length, base radius, broken, bug]
const CROWN = [[4, 0.78, 0.13], [30, 0.36, 0.1], [47, 1.02, 0.15], [79, 1.62, 0.2, 0, 1], [97, 0.52, 0.12], [126, 0.92, 0.15], [158, 1.34, 0.17], [186, 0.5, 0.12], [214, 1.12, 0.16], [243, 0.95, 0.22, 1], [262, 0.44, 0.1], [284, 1.78, 0.21, 0, 1], [306, 0.8, 0.13], [330, 0.3, 0.09], [345, 1.2, 0.14]];

export function head(o = {}) {
  const { x = 540, y = 960, k = 200, yaw = 0, pitch = 0, roll = 0, t = 0, speak = 0, tongue = 0, look = [0, 0], drip = 1, scars = true, close = false, dim = 0, seed = 1 } = o;
  const lod = k < 70 ? 0 : k < 150 ? 1 : close ? 3 : 2, q = k < 130 ? 10 : 1, sh = o.shade ?? 1, persp = o.persp ?? 0.08, wI = Math.max(2.5, 0.02 * k), uid = EG.uid("sn");
  const cy = Math.cos(yaw * D), sy = Math.sin(yaw * D), cp = Math.cos(pitch * D), sp = Math.sin(pitch * D), cr0 = Math.cos(roll * D), sr = Math.sin(roll * D);
  const rot = (p) => { const y1 = p[1] * cp + p[2] * sp, z1 = p[2] * cp - p[1] * sp, x2 = p[0] * cy + z1 * sy, z2 = z1 * cy - p[0] * sy; return [x2 * cr0 - y1 * sr, x2 * sr + y1 * cr0, z2]; };
  const trem = speak > 0 ? speak * 0.02 * Math.sin(TAU * 11 * t) : 0, trem2 = speak > 0 ? speak * 0.014 * Math.sin(TAU * 11 * t + 1.9) : 0;
  const mv = (p) => trem === 0 && trem2 === 0 || p[1] < 0.55 || p[2] > 1.1 ? p : [p[0] * (1 + trem2 * (p[1] - 0.55) * 2), p[1] + (p[1] - 0.55) * 2.2 * (trem + trem2 * Math.sin(p[2] * 5)), p[2]];
  const pr = (p) => { const r = rot(mv(p)), s = k / (1 - persp * r[2]); return [x + r[0] * s, y + r[1] * s, r[2]]; };
  const fac = (p, n) => { const r = rot(p), m = rot(n), v = norm([-r[0] * persp, -r[1] * persp, 1 - r[2] * persp]); return dot(m, v); };
  const L = norm(o.light ?? [-sh * 0.68, -0.46, 0.5]), L2 = [L[0], L[1]], rim = o.rim ?? { side: sh || 1, col: E.rimIce, a: 0.9 }, RD = norm([rim.side * 0.92, -0.38, 0]);
  const lam = (n) => dot(rot(n), L);
  // ---- the solid on screen
  const G = GRID.map((row, i) => row.map((v, j) => { const s = pr(v.p), m = rot(v.n), r = rot(v.p), vv = norm([-r[0] * persp, -r[1] * persp, 1 - r[2] * persp]); return { s, f: dot(m, vv), m, v, i, j }; }));
  const region = (fn, iMax = GU) => {      // one path of every visible bit of skin where fn > 0; hard edge
    let d = ""; const val = G.map((r) => r.map((g) => g.f <= -0.35 ? -1 : fn(g)));
    const clipP = (P) => { for (const c of [2, 3]) { const Q = []; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length]; if (a[c] > 0) Q.push(a); if ((a[c] > 0) !== (b[c] > 0)) { const u = a[c] / (a[c] - b[c]); Q.push(a.map((v, z) => lerp(v, b[z], u))); } } P = Q; if (P.length < 3) return []; } return P; };
    for (let i = 0; i < iMax; i++) { let run = [];
      const flush = () => { if (run.length > 1) d += rel([...run.map((j) => G[i][j].s), ...run.slice().reverse().map((j) => G[i + 1][j].s)], q); run = []; };
      for (let j = 0; j < GA; j++) { const c = [[i, j], [i, j + 1], [i + 1, j + 1], [i + 1, j]], inn = c.map(([a, b]) => G[a][b].f > 0 && val[a][b] > 0), n = inn.filter(Boolean).length;
        if (n === 4) { if (!run.length) run.push(j); run.push(j + 1); continue; }
        flush(); if (n === 0 && !c.some(([a, b]) => val[a][b] > 0)) continue;
        const P = clipP(c.map(([a, b]) => [G[a][b].s[0], G[a][b].s[1], G[a][b].f, val[a][b]])); if (P.length > 2) d += rel(P, q); }
      flush(); }
    return d;
  };
  // the outline: farthest skin in every direction from the middle of the skull
  const NB = lod < 1 ? 72 : 150, iEnd = GU - (o.neck === false ? 7 : 2), C0 = pr([0, 0.2, -0.75]), far = new Float64Array(NB), fu = new Float64Array(NB);
  { const TH = G.map((r) => r.map((g) => { const dx = g.s[0] - C0[0], dy = g.s[1] - C0[1]; return [dx, dy, Math.atan2(dy, dx)]; }));
    const seg = (a, b, u) => { let d = b[2] - a[2]; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; if (Math.abs(d) > 2.6) return; const t0 = d > 0 ? a[2] : a[2] + d, t1 = t0 + Math.abs(d), i0 = Math.ceil(t0 / TAU * NB), i1 = Math.floor(t1 / TAU * NB), cr2 = a[0] * b[1] - a[1] * b[0]; for (let i = i0; i <= i1; i++) { const th = i / NB * TAU, c = Math.cos(th), s = Math.sin(th), den = c * (b[1] - a[1]) - s * (b[0] - a[0]); if (Math.abs(den) < 1e-6) continue; const r = cr2 / den, z = ((i % NB) + NB) % NB; if (r > far[z]) { far[z] = r; fu[z] = u; } } };
    for (let i = 0; i <= iEnd; i++) for (let j = 0; j < GA; j++) { seg(TH[i][j], TH[i][j + 1], i); if (i < iEnd) seg(TH[i][j], TH[i + 1][j], i); } }
  const OUT = Array.from({ length: NB }, (_, i) => [C0[0] + Math.cos(i / NB * TAU) * far[i], C0[1] + Math.sin(i / NB * TAU) * far[i]]), dOut = EG.smoothPath(OUT, true, 0.5).replace(/\d+\.\d+/g, (m) => String(Math.round(+m * 10) / 10));
  // ink only where it is the head's own edge, not across the neck
  let dInk = ""; { const own = Array.from(fu, (u) => u < iEnd - 0.5); const s0 = own.findIndex((v) => !v); if (s0 < 0) dInk = dOut; else { let run = []; for (let i = 0; i <= NB; i++) { const j = (s0 + i) % NB; if (own[j] && i < NB) run.push(OUT[j]); else { if (run.length > 2) dInk += EG.smoothPath(run, false, 0.5).replace(/\d+\.\d+/g, (m) => String(Math.round(+m * 10) / 10)); run = []; } } } }

  // ---- tools on the skin
  const clipF = (V) => { const Q = []; for (let i = 0; i < V.length; i++) { const a = V[i], b = V[(i + 1) % V.length]; if (a[2] > 0) Q.push(a); if ((a[2] > 0) !== (b[2] > 0)) { const u = a[2] / (a[2] - b[2]); Q.push([lerp(a[0], b[0], u), lerp(a[1], b[1], u), 0]); } } return Q; };
  const onS = (z, a, h = 0) => { const v = at3(z, a, h), s = pr(v.p); return [s[0], s[1], fac(v.p, v.n), v]; };
  const sub = (P, sd, amp = 0.014, st = 0.17) => { const out = []; P.forEach((a, i) => { const b = P[(i + 1) % P.length]; let da = b[1] - a[1]; if (da < -180) da += 360; if (da > 180) da -= 360; const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], da * D * 0.9) / st)); for (let j = 0; j < n; j++) { const u = j / n, r = j ? amp : amp * 0.5; out.push([a[0] + (b[0] - a[0]) * u + (hash(sd + i * 7.1 + j * 1.3) - 0.5) * 2 * r, a[1] + da * u + (hash(sd + i * 3.7 + j * 2.9) - 0.5) * 100 * r]); } }); return out; };
  const line3 = (P, st = 0.12) => { const o2 = []; for (let i = 0; i < P.length - 1; i++) { const n = Math.max(1, Math.round(Math.hypot(P[i + 1][0] - P[i][0], (P[i + 1][1] - P[i][1]) * D) / st)); for (let j = 0; j < n; j++) o2.push([lerp(P[i][0], P[i + 1][0], j / n), lerp(P[i][1], P[i + 1][1], j / n)]); } o2.push(P[P.length - 1]); return o2; };
  const runs = (V) => { const R = []; let r = []; for (const p of V) { if (p[2] > 0.02) r.push(p); else { if (r.length > 1) R.push(r); r = []; } } if (r.length > 1) R.push(r); return R; };
  const area = (P) => { let a = 0; for (let i = 0; i < P.length; i++) { const b = P[(i + 1) % P.length]; a += P[i][0] * b[1] - b[0] * P[i][1]; } return a / 2; };
  // the worn lit edge: lit sides of the face are pulled in, so the pale edge under it shows there only
  const inset = (P, e) => { const sg = area(P) > 0 ? 1 : -1, n = P.length; return P.map((p, i) => { const a = P[(i + n - 1) % n], b = P[(i + 1) % n], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = dy / l * sg, ny = -dx / l * sg, w = e * (0.18 + Math.max(0, nx * L2[0] + ny * L2[1]) * 1.25); return [p[0] - nx * w, p[1] - ny * w]; }); };
  const TONES = [mix(M.scD, M.plateD, 0.5), M.plateD, mix(M.plateD, M.plate, 0.65), M.plate, mix(M.plate, M.plateL, 0.3), mix(M.plate, M.plateL, 0.58)];
  const tone = (v) => { const u = clamp(v, 0, 4.999), i = Math.floor(u); return mix(TONES[i], TONES[i + 1], Math.round(ss(0.15, 0.85, u - i) * 16) / 16); };   // glides from tone to tone: no plate blinks while he turns
  let cracks = "", rings = "", glints = "", chips = "", dark = "";
  function plate(P2, sd, tn = 0, h = 0.045, opt = {}) {
    const S = opt.raw ? P2 : sub(P2, sd, opt.amp), lo = clipF(S.map(([z, a]) => onS(z, a, 0))); if (lo.length < 3) return "";
    const hi3 = S.map(([z, a]) => onS(z, a, h)), hi = clipF(hi3); if (hi.length < 3 || Math.abs(area(hi)) < 6) return "";
    const zc = opt.xy ? 1.41 : S.reduce((s, p) => s + p[0], 0) / S.length, ac = opt.xy ? 0 : S.reduce((s, p) => s + p[1], 0) / S.length, c = onS(zc, ac, h), l = lam(c[3].n), v = 1.9 + l * 2.7 + tn * 1.4;
    dark += rel(lo, q); let s = strk(rel(lo, q), E.ink, wI * 0.9, ` `).replace('fill="none"', `fill="${E.ink}"`);
    s += pth(rel(hi, q), opt.edge ?? mix(M.plate, M.plateL, clamp(0.4 + l * 0.75))) + pth(rel(inset(hi, k * 0.03), q), opt.fill ?? tone(v));
    if (lod > 0 && c[2] > 0.08 && !opt.xy) {
      const shr = (f, dz = 0, da = 0) => S.map(([z, a]) => onS(zc + (z - zc) * f + dz, ac + (a - ac) * f + da, h));
      // a hand-cut darker patch on the side away from the light, growth rings, cracks from the edge, a bite out of it
      if (!opt.plain) { const pc = clipF(shr(0.62, -0.05 * (hash(sd) - 0.2), 4 * sh)); if (pc.length > 2) s += pth(rel(pc, q), tone(v - 1), ` opacity=".75"`); }
      if (lod > 1) for (const f of close ? [0.8, 0.5] : [0.72]) { const V = shr(f), n = V.length, i0 = Math.floor(hash(sd + f * 9) * n), m = Math.ceil(n * (0.35 + 0.25 * hash(sd + f))); for (const r of runs(Array.from({ length: m }, (_, i) => V[(i0 + i) % n]))) rings += rel(r, q, false); }
      if (lod > 1) for (let c2 = 0; c2 < (opt.cracks ?? 1) + (close ? 1 : 0); c2++) { const i0 = Math.floor(hash(sd + c2 * 5.1) * S.length), a = S[i0], b = [lerp(a[0], zc, 0.8), lerp(a[1], ac, 0.8)], n = 4; for (const r of runs(Array.from({ length: n + 1 }, (_, i) => { const u = i / n; return onS(lerp(a[0], b[0], u) + (hash(sd + i * 3.3 + c2) - 0.5) * 0.1 * Math.min(1, i), lerp(a[1], b[1], u) + (hash(sd + i * 4.9 + c2) - 0.5) * 7 * Math.min(1, i), h); }))) cracks += rel(r, q, false); }
      if (lod > 1 && hash(sd * 3.1) > 0.35) { const i0 = Math.floor(hash(sd * 1.7) * S.length), a = S[i0], b = S[(i0 + 1) % S.length], c3 = [lerp(a[0], zc, 0.22), lerp(a[1], ac, 0.22)], bite = clipF([a, [lerp(a[0], c3[0], 0.9), lerp(a[1], c3[1], 0.5)], c3, b].map(([z, w]) => onS(z, w, h + 0.004))); if (bite.length > 2) chips += rel(bite, q); }
      const lit = hi.filter((_, i) => hash(sd + i * 9.7) > 0.72); for (const p of lit.slice(0, 3)) if (l > 0.15) { const i = hi.indexOf(p), b = hi[(i + 1) % hi.length]; glints += rel([p, [lerp(p[0], b[0], 0.7), lerp(p[1], b[1], 0.7)]], q, false); }
    }
    return s;
  }
  // ---- skin of the neck and the back of the skull: keeled scales on the solid
  const dz = 0.27, da = 13; let sD = "", sM = "", sL2 = "", kD = "", kL = "", gB = "", gK = "", gP = "";
  for (let i = 0; i < 8; i++) for (let j = -13; j <= 13; j++) {
    const a = j * da + (i % 2 ? da / 2 : 0), z = -1.22 - i * dz * 0.86, aa = Math.abs(a); if (aa > 180 || (aa < 48 && z > -1.42)) continue;
    const c = onS(z, a); if (c[2] < 0.03) continue;
    const under = aa > 128 - (i < 1 ? -8 : 0);
    if (under) continue;
    const K = [[0.17, 0], [0.05, -0.47], [-0.1, -0.4], [-0.22, 0], [-0.1, 0.4], [0.05, 0.47]].map(([u, v]) => onS(z + u, a + v * da, 0.02)), P = clipF(K); if (P.length < 3) continue;
    const v = lam(c[3].n) + (hash(i * 7 + j * 3.1) - 0.5) * 0.4, d = rel(P, q); if (v < 0.05) sD += d; else if (v < 0.55) sM += d; else sL2 += d;
    const r1 = onS(z + 0.12, a, 0.03), r2 = onS(z - 0.2, a, 0.035); if (r1[2] > 0 && r2[2] > 0) { if (v > 0.3) kL += rel([r1, r2], q, false); else kD += rel([r1, r2], q, false); }
  }
  // throat: bone plates with black blocks
  const nTh = lod < 1 ? 0 : 12;
  for (let i = 0; i < nTh; i++) { const z = 0.95 - i * 0.345, z1 = z - 0.315, e = z > -0.9 ? 1 : 0, lo = (zz) => e ? aY(zz, mY(zz) + 0.25) + 3 : 131; if (z1 < -3.1) break;
    for (const s of [-1, 1]) { const A0 = lo(z), A1 = lo(z1), mk = (a0, a1, b0, b1) => { const V = []; for (let u = 0; u <= 4; u++) V.push([z, lerp(a0, a1, u / 4)]); for (let u = 4; u >= 0; u--) V.push([z1, lerp(b0, b1, u / 4)]); return clipF(V.map(([p, a]) => onS(p + (hash(i + s * 3 + a) - 0.5) * 0.02, a * s, 0.015))); };
      const P = mk(A0, 178.5, A1, 178.5); if (P.length > 2) gB += rel(P, q); if (i % 2 === (s > 0 ? 0 : 1) || i > 5) { const h1 = 0.18 + 0.4 * hash(i * 3 + s), B = mk(lerp(A0, 180, 0.5 - h1 / 2), lerp(A0, 180, 0.62 + h1 / 2), lerp(A1, 180, 0.52 - h1 / 2), lerp(A1, 180, 0.6 + h1 / 2)); if (B.length > 2) gK += rel(B, q); } } }

  let MOONS = "", S = pth(rel(OUT, q), M.scD) + `<g clip-path="url(#${uid}c)">`;
  const thr = region((g) => { const a = Math.abs(((g.v.a + 540) % 360) - 180); return g.v.p[2] > -1.2 ? (g.v.p[1] - mY(Math.min(1.4, g.v.p[2]))) * 3 : (a - 126) * 0.1; });
  S += pth(thr, mix(M.throatD, M.scD, 0.35)) + pth(gB, mix(M.throat, M.throatD, 0.25)) + pth(gK, M.bblock);
  S += pth(sD, mix(M.scD, M.sc, 0.55)) + pth(sM, M.sc2) + pth(sL2, mix(M.sc2, M.scL, 0.75)) + strk(kD, mix(M.sc2, M.scL, 0.4), k * 0.022) + strk(kL, M.ridge, k * 0.03);
  // the yellow half-moon: how we know him in a second
  for (const s of [-1, 1]) { const mk = (f, h, sd) => clipF(sub(MOON.map(([z, a]) => [-1.38 + (z + 1.5) * f[0] + f[2], (84 + (a - 84) * f[1]) * s]), sd, 0.012, 0.12).map(([z, a]) => onS(z, a, h))); const B = mk([1.42, 1.17, -0.02], 0.03, 5 + s), Y = mk([1, 1, 0], 0.04, 6 + s); if (Y.length > 2) { MOONS += rel(Y, q); S += pth(rel(B, q), M.moonD); S += pth(rel(Y, q), mix(M.moon, M.bellyD, 0.45)) + pth(rel(inset(Y, -k * 0.02).map((p) => [p[0] + L2[0] * k * 0.018, p[1] + L2[1] * k * 0.018]), q), M.moon); } }
  if (lod > 0) for (const s of [-1, 1]) { let g = ""; for (let i = 0; i < 6; i++) { const a = 52 + i * 14, z0 = -1.38 - 0.3 * Math.sin((a - 40) / 88 * Math.PI); for (const r of runs([onS(z0 + 0.17, a * s, 0.045), onS(z0, (a + 3) * s, 0.045), onS(z0 - 0.14, a * s, 0.045)])) g += rel(r, q, false); } S += strk(g, mix(M.moon, M.moonD, 0.5), k * 0.014); }
  // plates, side first, top last
  const order = [...PLATES.filter((p) => p.id[0] === "t" || p.id === "lore" || p.id === "nasal"), ...PLATES.filter((p) => p.id[0] !== "t" && p.id !== "lore" && p.id !== "nasal")];
  order.forEach((p, i) => { for (const s of [-1, 1]) S += plate(p.P.map(([z, a]) => [z, a * s]), 20 + i * 11 + s * 3, p.t + 0.25 * (hash(i * 5 + s) - 0.5), 0.045, { cracks: p.id === "pari" ? 3 : 1 }); });
  S += plate(FRONTAL, 71, 0.2, 0.055, { cracks: 2 });
  // lips: pale plates with black seams, like shut teeth
  const bone = (z) => mix(mix(M.belly, M.bellyD, 0.1 + 0.45 * hash(z * 31)), M.plate, clamp(0.04 + 0.24 * Math.max(0, -z)));
  for (const s of [-1, 1]) {
    const ZU = [1.33, 1.06, 0.76, 0.45, 0.14, -0.17, -0.5, -0.84, -1.16];
    for (let i = 0; i < 8; i++) { const z0 = i ? ZU[i] - 0.012 : 1.372, z1 = ZU[i + 1] + 0.018, tp = (z, i2) => 0.23 + 0.03 * Math.sin(i2 * 2.1) - (z < 0.7 && z > -0.2 ? 0.05 : 0); S += plate([[z0, aY(z0, mY(z0) - tp(z0, i), s)], [z1, aY(z1, mY(z1) - tp(z1, i + 1), s)], [z1, aY(z1, mY(z1) - 0.03, s)], [z0, aY(z0, mY(z0) - 0.03, s)]], 200 + i * 7 + s, 0, 0.05, { plain: true, cracks: 0, amp: 0.01, fill: bone(z0, 0), edge: mix(M.belly, "#ffffff", 0.18) }); }
    const ZL = [1.3, 1.08, 0.82, 0.54, 0.25, -0.05, -0.36, -0.68, -1.0];
    for (let i = 0; i < 8; i++) { const z0 = i ? ZL[i] - 0.01 : 1.365, z1 = ZL[i + 1] + 0.016; S += plate([[z0, aY(z0, mY(z0) + 0.05, s)], [z1, aY(z1, mY(z1) + 0.05, s)], [z1, aY(z1, mY(z1) + (z1 < -0.5 ? 0.15 : 0.24), s)], [z0, aY(z0, mY(z0) + (z0 < -0.5 ? 0.15 : 0.23), s)]], 300 + i * 7 + s, 0, 0.02, { plain: true, cracks: 0, amp: 0.01, fill: mix(bone(z0 + 3, 0), M.scD, 0.16), edge: mix(M.bellyD, M.belly, 0.75) }); }
  }
  S += plate(ROSTRAL, 81, 0.25, 0.055, { cracks: 0, raw: true, plain: true, xy: true }) + plate(MENTAL, 85, 0, 0.03, { raw: true, plain: true, xy: true, cracks: 0, fill: mix(M.belly, M.bellyD, 0.4), edge: M.belly });
  if (lod > 0) for (const s of [-1, 1]) { const N0 = clipF(Array.from({ length: 9 }, (_, i) => onS(1.215 + 0.075 * Math.cos(i / 9 * TAU + 0.5), (60 + 13 * Math.sin(i / 9 * TAU)) * s, 0.052))); S += pth(rel(N0, q), "#020405") + strk(rel(N0.slice(0, 5), q, false), M.plateL, k * 0.016); }
  S += strk(rings, E.ink, k * 0.009, ` opacity=".5"`) + strk(cracks, E.ink, k * 0.014) + pth(chips, M.scD);
  // the old wound over the face: bare, pinched skin
  if (scars && lod > 0) { const sc = [[0.95, -20], [0.62, -34], [0.34, -44]], sc2 = [[-0.16, -84], [-0.5, -96], [-0.86, -100], [-1.2, -92]], w = [0.02, 0.05, 0.03];
    for (const P0 of [sc, sc2]) { const C = line3(P0, 0.11), n = C.length - 1, wd = (i) => (0.012 + 0.045 * Math.sin(Math.PI * Math.min(1, i / n + 0.08)) * (0.7 + 0.6 * hash(i * 3.7))), P = clipF([...C.map(([z, a], i) => onS(z, a - wd(i) / D * 0.9, 0.055)), ...C.map(([z, a], i) => onS(z, a + wd(i) / D * 0.9, 0.055)).reverse()]); if (P.length > 2) { S += strk(rel(P, q), E.ink, k * 0.03).replace('fill="none"', `fill="${M.scar}"`); let g = ""; C.forEach(([z, a], i) => { if (i && i < n) for (const r of runs([onS(z + 0.02, a - wd(i) / D * 1.9, 0.055), onS(z - 0.02, a + wd(i) / D * 1.7, 0.055)])) g += rel(r, q, false); }); S += strk(g, M.scarD, k * 0.014); } } }
  // hard light: shadow side almost black, then the wet edge
  const nz = (g, f, sd) => 0.13 * Math.sin(g.v.u * 5.3 * f + g.v.a * 0.09 + sd) + 0.08 * Math.sin(g.v.u * 11 * f - g.v.a * 0.17 + sd * 2);
  const half = region((g) => 0.2 - dot(g.m, L) + nz(g, 1, 1)), deep = region((g) => -0.2 - dot(g.m, L) + nz(g, 1.2, 4));
  const wetR = lod > 0 ? region((g) => dot(g.m, norm([L[0], L[1], L[2] + 0.55])) - 0.965 + nz(g, 2.6, 2) * 0.28) : "";
  S += pth(wetR, M.plateL, ` opacity=".34"`) + strk(glints, mix(M.plateL, E.white, 0.55), k * 0.018, ` opacity=".9"`);
  if (MOONS) S += `<defs><path id="${uid}h" d="${half}"/><path id="${uid}d" d="${deep}"/></defs>`;
  const reg = (id, d, f, op) => MOONS ? `<use href="#${uid}${id}" fill="${f}" opacity="${op}"/>` : pth(d, f, ` opacity="${op}"`);
  S += reg("h", half, mix(M.scD, E.ink, 0.5), o.night ?? 0.76) + reg("d", deep, "#05090b", 0.72) + (MOONS ? `<clipPath id="${uid}m"><path d="${MOONS}"/></clipPath><g clip-path="url(#${uid}m)">${pth(MOONS, M.moon)}${reg("h", half, mix(M.moonD, M.bellyD, 0.35), 0.5)}${reg("d", deep, M.moonD, 0.34)}</g>` : "");
  const rimD = region((g) => (dot(g.m, RD) - 0.72) * 1.4 - Math.max(0, g.f - 0.08) * 3 + nz(g, 2.4, 7) * 0.7);
  if (rim.a !== 0) S += pth(rimD, rim.col, ` opacity="${rim.a ?? 0.9}"`);
  if (dim > 0) S += pth(rel(OUT, q), o.dimCol ?? M.deep, ` opacity="${Math.round(dim * 100) / 100}"`);
  S += `</g>`;

  // ---- mouth line, eyes, brows
  const mouthL = [-1, 1].map((s) => { const Z = []; for (let i = 0; i <= 26; i++) { const z = lerp(1.4, -1.24, i / 26); Z.push(onS(z, aY(z, mY(z) + 0.01, s), 0.035)); } return runs(Z); });
  let mo = ""; for (const R of mouthL) for (const r of R) if (r.length > 2) mo += taperLine(r, k * 0.075, { a: 0.02, b: 0.35 });
  // lip fold behind the hinge
  if (lod > 0) for (const s of [-1, 1]) for (const r of runs(line3([[-1.02, aY(-1.02, 0.6, s)], [-1.2, aY(-1.2, 0.74, s)], [-1.16, aY(-1.16, 0.9, s)]]).map(([z, a]) => onS(z, a, 0.02)))) mo += taperLine(r, k * 0.04, { a: 0.4, b: 0.4 });
  const eyeOf = (s) => {
    const P = [EYE.p[0] * s, EYE.p[1], EYE.p[2]], N = norm([EYE.n[0] * s, EYE.n[1], EYE.n[2]]), U = norm(cross([0, 1, 0], N)), V = cross(N, U), f = fac(P, N), circ = (r, h, n = 20, w = 0) => Array.from({ length: n }, (_, i) => { const a = i / n * TAU, rr = r * (1 + w * (hash(i * 3.3 + s) - 0.5)); return pr(add(add(add(P, U, Math.cos(a) * rr), V, Math.sin(a) * rr), N, h)); });
    const hull = (Q) => { const p = Q.map((a) => [a[0], a[1]]).sort((a, b) => a[0] - b[0] || a[1] - b[1]), h = (A) => { const r = []; for (const c of A) { while (r.length > 1 && (r[r.length - 1][0] - r[r.length - 2][0]) * (c[1] - r[r.length - 2][1]) - (r[r.length - 1][1] - r[r.length - 2][1]) * (c[0] - r[r.length - 2][0]) <= 0) r.pop(); r.push(c); } r.pop(); return r; }; return [...h(p), ...h(p.reverse())]; };
    const cen = pr(add(P, N, 0.1)), c3 = add(P, N, -0.1), R = 0.355, rc = rot(c3), Nr = rot(N), limb = Array.from({ length: 28 }, (_, i) => { const a = i / 28 * TAU; return [Math.cos(a) * R, Math.sin(a) * R, 0]; }).filter((v) => dot(v, Nr) > 0.08).map((v) => { const p = [rc[0] + v[0], rc[1] + v[1], rc[2]], sc = k / (1 - persp * p[2]); return [x + p[0] * sc, y + p[1] * sc]; });
    let g = "";
    if (f > 0.02) { g += pth(EG.smoothPath(circ(0.455, -0.03, 16, 0.08), true).replace(/\d+\.\d+/g, (m) => String(Math.round(+m))), E.ink);
      if (lod > 0) for (let i = 0; i < 9; i++) { const a0 = (i + 0.06) / 9 * TAU, a1 = (i + 0.94) / 9 * TAU, ro = 0.49 + 0.07 * hash(i * 2.7 + s) - 0.07 * (Math.abs((i + 0.5) / 9 - 0.25) < 0.17 ? 1 : 0), pt = (a, r, h) => pr(add(add(add(P, U, Math.cos(a) * r), V, Math.sin(a) * r), N, h)), Q = [pt(a0, 0.385, 0.05), pt(a0, ro, -0.03), pt((a0 + a1) / 2, ro + 0.03, -0.04), pt(a1, ro, -0.03), pt(a1, 0.385, 0.05), pt((a0 + a1) / 2, 0.39, 0.055)], am = (a0 + a1) / 2, nn = norm(add(add(N, U, Math.cos(am) * 0.9), V, Math.sin(am) * 0.9)), l = lam(nn); g += strk(rel(Q, q), E.ink, wI * 0.7).replace('fill="none"', `fill="${mix(M.plateL, M.belly, clamp(0.2 + l * 0.6))}"`) + pth(rel(inset(Q, k * 0.02), q), l > 0.45 ? mix(M.plateL, M.belly, 0.3) : l > 0.02 ? mix(M.plate, M.plateL, 0.62) : l > -0.35 ? M.plateD : mix(M.scD, "#05090b", 0.2)); } }
    if (f > 0.02 && rim.a !== 0 && lod > 0) { const e = circ(0.43, 0.02, 28).map((p) => [p, (p[0] - cen[0]) * RD[0] + (p[1] - cen[1]) * RD[1]]), i0 = e.reduce((b, v, i) => v[1] > e[b][1] ? i : b, 0); g += taperLine([-5, -4, -3, -2, -1, 0, 1, 2, 3, 4].map((d) => e[(i0 + d + 28) % 28][0]), k * 0.04, { col: rim.col, a: 0.5, b: 0.5, op: 0.85 }); }
    const ball = hull([...circ(0.33, 0.03), ...limb]);
    if (f > 0.02) g += pth(EG.smoothPath(circ(0.395, 0.05, 18), true).replace(/\d+\.\d+/g, (m) => String(Math.round(+m))), "#020304");
    if (f > -0.55) g += strk(rel(ball, 10), "#010203", wI * 0.7).replace('fill="none"', `fill="${M.eye}"`);
    if (f > -0.1) { const lx = clamp(look[0], -1, 1), ly = clamp(look[1], -1, 1), hx = cen[0] + k * (L[0] * 0.1 + lx * 0.07) * (0.4 + 0.6 * clamp(f * 1.4)), hy = cen[1] + k * (0.05 + ly * 0.06), a = k * 0.042;
      // a faint wet edge low on the ball, then the one hard light
      if (lod > 1 && f > 0.15) { const e = circ(0.305, 0.05, 24), lowE = e.slice().sort((a2, b2) => (b2[0] - a2[0]) * -L[0] + (b2[1] - a2[1]) * -L[1]).slice(0, 1)[0], i0 = e.indexOf(lowE), r = [-3, -2, -1, 0, 1, 2, 3].map((d) => e[(i0 + d + 24) % 24]); g += taperLine(r, k * 0.02, { col: mix(rim.col, "#030506", 0.45), a: 0.5, b: 0.5 }); }
      g += pth(rel([[hx - a * 0.9, hy - a * 1.15], [hx + a * 0.8, hy - a * 1.3], [hx + a * 1.05, hy + a * 0.5], [hx - a * 0.55, hy + a * 0.95]], 10), "#fbfdf6"); }
    return { g, f, cen };
  };
  const eL = eyeOf(-1), eR = eyeOf(1);
  const browOf = (s) => {
    const B = BROW.map((p) => [p[0] * s, p[1], p[2]]), nB = norm([0.45 * s, -0.88, 0.12]), f = fac(B[3], norm([0.7 * s, -0.5, 0.35])); if (f < -0.42) return "";
    const J = (P, sd) => { const o2 = []; P.forEach((a, i) => { const b = P[(i + 1) % P.length]; for (let j = 0; j < 3; j++) { const u = j / 3, am = j ? 0.018 : 0; o2.push(mid3(a, b, u).map((v, z) => v + (hash(sd + i * 5.3 + j * 2.1 + z * 9) - 0.5) * 2 * am)); } }); return o2; };
    const top = J(B, 40 + s), un = B.slice(1, 6).concat(B.slice(1, 6).reverse().map((p) => [p[0] * 0.97, p[1] + 0.1, p[2] - 0.02])), T2 = top.map(pr), l = lam(nB), v = 2.4 + l * 1.5;
    let g = "";
    const upF = fac(B[4], nB);
    const low = strk(rel(un.map(pr), q), E.ink, wI).replace('fill="none"', `fill="${mix(M.scD, "#05090b", 0.5)}"`), up = strk(rel(T2, q), E.ink, wI * 1.3).replace('fill="none"', `fill="${mix(M.plate, M.plateL, clamp(0.4 + l * 0.5))}"`) + pth(rel(inset(T2, k * 0.034), q), tone(v));
    g += upF > -0.05 ? low + up : up + low;
    const fd = Math.round(clamp((upF - 0.05) * 5) * 20) / 20; if (fd > 0 && lod > 0) { g += `<g opacity="${fd}">`; const c = B.reduce((a, p) => add(a, p, 1 / B.length), [0, 0, 0]), sc = (f2) => top.map((p) => pr(mid3(c, p, f2))); g += pth(rel(sc(0.6), q), tone(v - 1), ` opacity=".7"`); if (lod > 1) { let r = rel(sc(0.8).slice(3, 15), q, false) + rel([1, 0.7, 0.55, 0.3].map((u, i) => pr(add(mid3(c, B[5], u), [0.03 * (i % 2), 0, 0.05 * (i % 2)]))), q, false) + rel([1, 0.75, 0.5].map((u, i) => pr(add(mid3(c, B[2], u), [0, 0, -0.06 * (i % 2)]))), q, false); g += strk(r, E.ink, k * 0.012); } g += "</g>"; }
    const shade = clamp(0.35 - l) * 1.4; if (shade > 0.05) g += pth(rel(T2, q), "#05090b", ` opacity="${Math.round(Math.min(0.72, shade) * 100) / 100}"`);
    const o3 = B.slice(2, 6).map(pr), rd = rot([s, 0, 0]); if (rim.a !== 0 && rd[0] * rim.side > 0.35 && lod > 0) g += taperLine(o3.map((p) => [p[0] - rim.side * k * 0.012, p[1] + k * 0.012]), k * 0.03, { col: rim.col, a: 0.3, b: 0.3, op: 0.9 });
    return g;
  };
  let back = "", face = "";
  for (const [e, s] of [[eL, -1], [eR, 1]]) { const g = e.g + browOf(s); if (e.f < 0) back += g; else face += g; }
  if (eL.f >= 0 && eR.f >= 0 && eL.f > eR.f) face = eR.g + browOf(1) + eL.g + browOf(-1);

  const AM = [[-0.35, mix(M.amberDD, M.amberD, 0.35)], [-0.05, M.amberD], [0.2, M.amberD], [0.4, M.amber], [0.66, M.amber], [0.82, mix(M.amber, M.amberL, 0.75)]], amb = (v) => { if (v <= AM[0][0]) return AM[0][1]; for (let i = 1; i < AM.length; i++) if (v < AM[i][0]) return mix(AM[i - 1][1], AM[i][1], (v - AM[i - 1][0]) / (AM[i][0] - AM[i - 1][0])); return AM[5][1]; };
  // ---- the crown: raw amber grown out through the plates
  const spikes = CROWN.map(([an, len, r0, br, bug], i) => {
    const A = an * D, z = -0.98 + 0.52 * Math.cos(A), a = 43 * Math.sin(A), b = at3(z, a, -0.03), out = norm([Math.sin(A) * 0.5, -1, Math.cos(A) * 0.25 - 0.42]), dir = norm(add(out, [hash(i * 3) - 0.5, 0, hash(i * 7) - 0.5], 0.5)), f = fac(b.p, b.n);
    const U = norm(cross(dir, [0.3, 0.1, 1])), V = cross(dir, U), kink = [(hash(i * 5) - 0.5) * 0.24 * len, 0, (hash(i * 9) - 0.5) * 0.24 * len], n = 5, top = br ? 0.5 : 1;
    const ring = (h, r, tw) => { const c = add(add(b.p, dir, h * len), kink, Math.sin(Math.PI * h)); return Array.from({ length: n }, (_, j) => { const w = (j + tw + 0.3 * hash(i + j)) / n * TAU, rr = r0 * r * (0.8 + 0.45 * hash(i * 11 + j)); return add(add(c, U, Math.cos(w) * rr), V, Math.sin(w) * rr); }); };
    const rings3 = br ? [ring(0, 1.15, 0), ring(0.26, 0.98, 0.1), ring(0.52, 0.72, 0.1).map((p, j) => add(p, dir, (j % 2 ? 0.12 : -0.04)))] : [ring(0, 1.15, 0), ring(0.3, 0.92, 0.1), ring(0.68, 0.5, 0.2)], tip = br ? null : add(add(b.p, dir, len), kink, 0.4);
    let g = ""; const all = [...rings3.flat(), ...(tip ? [tip] : [])].map(pr), F = [];
    const pts2 = all.map((p) => [p[0], p[1]]);
    const hullP = (() => { const p = pts2.slice().sort((a2, b2) => a2[0] - b2[0] || a2[1] - b2[1]), h = (Q) => { const r = []; for (const c of Q) { while (r.length > 1 && (r[r.length - 1][0] - r[r.length - 2][0]) * (c[1] - r[r.length - 2][1]) - (r[r.length - 1][1] - r[r.length - 2][1]) * (c[0] - r[r.length - 2][0]) <= 0) r.pop(); r.push(c); } r.pop(); return r; }; return [...h(p), ...h(p.reverse())]; })();
    const face3 = (P) => { const c = P.reduce((s, p) => add(s, p, 1 / P.length), [0, 0, 0]); let nn = norm(cross(add(P[1], P[0], -1), add(P[P.length - 1], P[0], -1))); const o2 = add(c, add(b.p, dir, len * 0.4), -1); if (dot(nn, o2) < 0) nn = nn.map((v) => -v); if (rot(nn)[2] <= 0) return; F.push([P.map(pr), lam(nn) - (dot(add(c, b.p, -1), dir) < len * 0.18 ? 0.42 : 0), c]); };
    for (let q2 = 0; q2 < rings3.length - 1; q2++) for (let j = 0; j < n; j++) face3([rings3[q2][j], rings3[q2][(j + 1) % n], rings3[q2 + 1][(j + 1) % n], rings3[q2 + 1][j]]);
    if (tip) for (let j = 0; j < n; j++) face3([rings3[2][j], rings3[2][(j + 1) % n], tip]);
    g += strk(rel(hullP, q), E.ink, wI * 1.5).replace('fill="none"', `fill="${M.amberDD}"`);
    F.forEach(([P, l], j) => { const v = l + (hash(i * 13 + j) - 0.5) * 0.5; g += pth(rel(P, q), amb(v)); });
    if (br) g += pth(rel(rings3[2].map(pr), q), M.amberL);
    if (lod > 0) { // the light inside, low in the stone; bubbles; the insect
      const c0 = add(b.p, dir, len * 0.14), c1 = add(b.p, dir, len * top * 0.52), w = r0 * k * 0.36, p0 = pr(c0), p1 = pr(c1), dx = p1[0] - p0[0], dy = p1[1] - p0[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l * w, ny = dx / l * w; g += pth(rel([[p0[0] - nx, p0[1] - ny], [p0[0] + nx, p0[1] + ny], [lerp(p0[0], p1[0], 0.6) + nx * 0.7, lerp(p0[1], p1[1], 0.6) + ny * 0.7], p1, [lerp(p0[0], p1[0], 0.45) - nx * 0.9, lerp(p0[1], p1[1], 0.45) - ny * 0.9]], q), M.amberL, ` opacity=".6"`);
      if (bug) { const c = pr(add(b.p, dir, len * 0.36)), z2 = k * 0.062, an2 = Math.atan2(dy, dx) / D + 14; g += `<g transform="translate(${c[0].toFixed(1)} ${c[1].toFixed(1)}) rotate(${an2.toFixed(1)}) scale(${z2.toFixed(2)})"><path d="M-1.5 0Q-.6 -.62 .5 -.3Q.9 -.2 1 0Q.9 .2 .5 .3Q-.6 .62 -1.5 0ZM.95 0A.36 .33 0 1 0 1.68 0A.36 .33 0 1 0 .95 0Z" fill="${M.bug}"/><path d="M-.5 -.3L-1 -1.1L-1.5 -1.2M0 -.3L.1 -1.1L-.3 -1.6M.5 -.2L1 -.9L1 -1.4M-.5 .3L-1 1.1L-1.6 1.1M0 .3L.1 1.2L-.2 1.6M.5 .2L1 .9L1.1 1.4M1.6 -.1L2.2 -.5M1.6 .1L2.3 .3" fill="none" stroke="${M.bug}" stroke-width=".17"/></g>`; }
      if (lod > 1) { let r = ""; const e0 = F.slice(0, 3).map(([P]) => P); e0.forEach((P, j) => { if (hash(i * 3 + j * 7) > 0.35) r += rel([mid3([...P[0]], [...P[1]], 0.3), mid3([...P[P.length - 1]], [...P[P.length - 2]], 0.4)], q, false); }); g += strk(r, M.amberDD, k * 0.01, ` opacity=".7"`); }
      const hl = F.filter((a2) => a2[1] > 0.35).slice(0, 2); g += strk(hl.map(([P]) => rel([mid3(P[0], P[P.length - 1], 0.12), mid3(P[0], P[P.length - 1], 0.75)], q, false)).join(""), E.white, k * 0.016, ` opacity=".85"`);
    }
    // the crust where it broke through
    let crust = ""; if (f > -0.05 && lod > 0) { const n2 = 8, Q = []; for (let j = 0; j < n2 * 2; j++) { const w = j / n2 / 2 * TAU, r = (j % 2 ? 1.75 : 1.15) * r0 * (0.8 + 0.5 * hash(i * 5 + j)); const v = onS(z + Math.cos(w) * r, a + Math.sin(w) * r / D * 0.62, 0.05); Q.push(v); } const R = clipF(Q); if (R.length > 2) crust = strk(rel(R, q), E.ink, wI * 0.7).replace('fill="none"', `fill="${mix(M.scD, M.amberDD, 0.45)}"`); }
    return { g, crust, f, z: rot(add(b.p, dir, len * 0.3))[2] };
  }).sort((a, b) => a.z - b.z);
  const spB = spikes.filter((s) => s.f <= 0).map((s) => s.g).join(""), spC = spikes.filter((s) => s.f > 0).map((s) => s.crust).join(""), spF = spikes.filter((s) => s.f > 0).map((s) => s.g).join("");

  // ---- what men left in him: harpoon point, hooks, a rag of net
  let junkB = "", junkF = "", weedF = "", shellS = "";
  if (lod > 0) {
    const hb = at3(-0.62, -47, -0.06), hd = norm([-0.8, -0.62, 0.12]), hp = (u, w = 0) => { const p = pr(add(hb.p, hd, u)), e = pr(add(hb.p, hd, u + 0.1)), l = Math.hypot(e[0] - p[0], e[1] - p[1]) || 1; return [p[0] - (e[1] - p[1]) / l * w * k, p[1] + (e[0] - p[0]) / l * w * k]; }, hf = fac(hb.p, hb.n);
    const blade = [hp(-0.06, -0.05), hp(0.1, -0.075), hp(0.02, -0.2), hp(0.3, -0.07), hp(0.62, -0.055), hp(0.62, 0.055), hp(0.3, 0.07), hp(0.02, 0.2), hp(0.1, 0.075), hp(-0.06, 0.05)], shaft = [hp(0.58, -0.075), hp(0.95, -0.07), hp(1.12, -0.05), hp(1.02, -0.01), hp(1.2, 0.02), hp(1.0, 0.04), hp(0.96, 0.075), hp(0.58, 0.075)];
    const har = strk(rel(blade, q), E.ink, wI).replace('fill="none"', `fill="${M.iron}"`) + strk(rel(shaft, q), E.ink, wI).replace('fill="none"', `fill="${M.woodD}"`) + strk(rel([hp(0.05, -0.02), hp(0.55, -0.02)], q, false), M.ironL, k * 0.02) + strk(rel([hp(0.64, -0.03), hp(0.98, -0.03)], q, false) + rel([hp(0.7, 0.02), hp(0.9, 0.025)], q, false), M.woodL, k * 0.014) + strk([0.6, 0.65, 0.7].map((u) => rel([hp(u, -0.09), hp(u, 0.09)], q, false)).join(""), M.net, k * 0.026);
    if (hf > 0) junkF += har; else junkB += har;
    const hook = (z, a, sz, an, line) => { const v = onS(z, a, 0.05); if (v[2] < 0.03) return ""; const s = sz * k, g = `<g transform="translate(${v[0].toFixed(1)} ${v[1].toFixed(1)}) rotate(${an + roll}) scale(${(s * clamp(0.35 + v[2] * 1.2)).toFixed(1)} ${s.toFixed(1)})"><path d="M0 0L.05 .8Q.1 1.3 .5 1.25Q.95 1.15 .85 .62L.62 .8" fill="none" stroke="${E.ink}" stroke-width=".34" stroke-linecap="round" stroke-linejoin="round"/><path d="M0 0L.05 .8Q.1 1.3 .5 1.25Q.95 1.15 .85 .62L.62 .8" fill="none" stroke="${M.iron}" stroke-width=".17" stroke-linecap="round"/><path d="M-.02 .1L.05 .7" stroke="${M.ironL}" stroke-width=".07"/></g>`; if (!line) return g; const sw = Math.sin(t * 1.3 + z * 4) * 0.05, P = [[v[0], v[1]], [v[0] + k * (0.05 + sw * 0.4), v[1] + k * line * 0.4], [v[0] + k * (-0.02 + sw), v[1] + k * line * 0.75], [v[0] + k * (0.06 + sw * 1.7), v[1] + k * line]]; return strk(EG.smoothPath(P, false).replace(/\d+\.\d+/g, (m) => String(Math.round(+m))), M.net, k * 0.016) + g; };
    junkF += hook(-0.62, 52, 0.24, 20, 0) + hook(-1.2, 52, 0.2, -30, 0.9) + hook(0.98, -92, 0.19, 30, 0.75) + (lod > 1 ? hook(0.55, 96, 0.17, -10, 0.5) + hook(-1.25, -40, 0.22, 10, 0) : "");
    // net: warp and weft over the crown's foot, hanging off the cheek
    let nt = ""; const NW = 7, NH = 6, np = (i, j) => { const u = i / (NW - 1), v = j / (NH - 1); return [lerp(-0.6, -1.42, u) + 0.05 * Math.sin(j * 2.2 + i), lerp(24, 66 + 14 * Math.sin(u * 5), v) + 4 * Math.sin(i * 1.9 + j)]; }, keep = (i, j, d) => hash(i * 7.7 + j * 3.1 + d) > 0.16;
    for (let i = 0; i < NW; i++) for (let j = 0; j < NH; j++) { const a = np(i, j); if (i < NW - 1 && j < NH - 1 && keep(i, j, 1)) for (const r of runs(line3([a, np(i + 1, j + 1)], 0.2).map(([z, w]) => onS(z, w, 0.075)))) nt += rel(r, q, false); if (i > 0 && j < NH - 1 && keep(i, j, 2)) for (const r of runs(line3([a, np(i - 1, j + 1)], 0.2).map(([z, w]) => onS(z, w, 0.075)))) nt += rel(r, q, false); }
    for (let i = 0; i < NW; i++) { const p = onS(...np(i, NH - 1), 0.075); if (p[2] < 0.03) continue; const ln = (0.2 + 0.5 * hash(i * 3.3)) * k, sw = Math.sin(t * 1.1 + i * 0.8) * ln * 0.09; nt += rel([p, [p[0] + sw * 0.4 + ln * 0.05, p[1] + ln * 0.5], [p[0] + sw, p[1] + ln]], q, false); }
    junkF += strk(nt, E.ink, k * 0.036) + strk(nt, M.net, k * 0.019);
    // barnacles in patches, weed out of the grooves
    const cl = [[-0.95, 96, 6], [-0.62, -62, 5], [-0.75, -112, 6], [0.8, -26, 3], [-1.75, 30, 5], [-1.9, -36, 6], [0.05, 20, 2], ...(close ? [[-0.1, -98, 4], [-2.2, 70, 5]] : [])];
    cl.forEach(([z, a, n], c) => { for (let i = 0; i < n; i++) { const w = hash(c * 9 + i) * TAU, r = 0.05 + 0.15 * Math.sqrt(i / n), zz = z + Math.cos(w + i * 2.4) * r, aa = a + Math.sin(w + i * 2.4) * r / D * 0.8, rr = (0.045 + 0.05 * hash(c * 5 + i * 3)) * (i ? 1 : 1.3); shellS += barn((dz2, da2, h) => onS(zz + dz2, aa + da2 / D / 1.05, h), rr, c * 31 + i, k, q, L2); } });
    const wd = [[-0.8, 50, 0.75], [-0.86, 53, 0.5], [-1.2, -30, 0.8], [-1.55, -58, 0.95], [-1.6, -62, 0.7], [-1.6, 100, 0.7], [-1.95, 60, 0.9], [-2.0, -70, 0.8]];
    wd.forEach(([z, a, ln], i) => { const p = onS(z, a, 0.05); if (p[2] < 0.04) return; for (let j = 0; j < (lod > 1 ? 3 : 2); j++) { const l = ln * k * (0.6 + 0.5 * hash(i * 3 + j)), sw = l * (0.1 * Math.sin(t * 1.2 + i + j) + 0.22 * (hash(i + j * 5) - 0.5)); weedF += taperLine([[p[0] + j * k * 0.03, p[1] - k * 0.02], [p[0] + j * k * 0.05 + sw * 0.2, p[1] + l * 0.35], [p[0] + j * k * 0.03 + sw * 0.9 + l * 0.05, p[1] + l * 0.7], [p[0] + sw, p[1] + l]], k * (0.05 + 0.02 * hash(j + i)), { col: (i + j) % 3 ? M.weedD : M.weed, a: 0.1, b: 0.7 }); } });
  }
  // ---- water always runs off him
  let wat = "", drops = "";
  if (drip > 0 && lod > 0) { const n = lod > 1 ? 13 : 7; for (let i = 0; i < n; i++) { const b = Math.floor(NB * (0.09 + 0.33 * (i + 0.6 * hash(i * 3.1)) / n)), p = OUT[b]; if (fu[b] > iEnd - 1) continue; const l = k * (0.18 + 0.75 * hash(i * 7.7) ** 2) * drip, jx = speak * k * 0.012 * Math.sin(TAU * 11 * t + i), X = p[0], Y = p[1] - k * 0.03; wat += rel([[X, Y], [X + jx, Y + l * 0.5], [X - jx, Y + l]], 10, false); const per = 1.1 + 0.9 * hash(i * 5.9), f = ((t / per + hash(i * 2.3)) % 1); const yy = Y + l * 0.8 + k * 3.2 * f * f, zz = k * 0.028 * (1 - 0.4 * f); drops += `M${X.toFixed(1)} ${(yy - zz * 2.6).toFixed(1)}q${zz.toFixed(1)} ${(zz * 2).toFixed(1)} 0 ${(zz * 3.4).toFixed(1)}q${(-zz).toFixed(1)} ${(-zz * 1.4).toFixed(1)} 0 ${(-zz * 3.4).toFixed(1)}z`; } }
  const watS = strk(wat, mix(M.glint, "#ffffff", 0.35), Math.max(1.5, k * 0.011), ` opacity=".75"`) + pth(drops, mix(M.glint, "#ffffff", 0.45), ` opacity=".85"`);
  // tongue: black, forked
  let tg = ""; if (tongue > 0) { const b = pr([0, 0.42, 1.36]), d = (l, up) => pr([Math.sin(t * 9) * 0.03 * l, 0.42 + up, 1.36 + l]), l = tongue, w = Math.sin(t * 14) * 0.1; const m = d(0.5 * l, 0.02 + w * 0.3), f = d(0.75 * l, 0.1 + w * 0.7), tL = pr([-0.17 * l, 0.42 + 0.2 + w, 1.36 + 1.12 * l]), tR = pr([0.17 * l, 0.42 + 0.14 + w, 1.36 + 1.14 * l]); tg = taperLine([b, m, f], k * 0.11, { col: "#0a0c0e", a: 0, b: 0 }) + taperLine([m, f, tL], k * 0.075, { col: "#0a0c0e", a: 0, b: 0.6 }) + taperLine([m, f, tR], k * 0.075, { col: "#0a0c0e", a: 0, b: 0.6 }) + taperLine([b, m, f], k * 0.02, { col: "#56646a", a: 0.3, b: 0.3 }); }
  const defs = `<clipPath id="${uid}c"><path d="${dOut}"/></clipPath>`, inkO = strk(dInk, E.ink, wI * 2.2) + strk(dInk, E.ink, wI * 3.4, ` stroke-dasharray="${[0.9, 0.5, 1.4, 0.3, 0.6, 0.8].map((v) => Math.round(v * k)).join(" ")}" opacity=".8"`);
  const base = defs + inkO + S + mo + face, topS = spC + shellS + weedF + junkF + spF + tg + watS, front = base + topS, bk = spB + junkB + back;
  const P2 = (p) => pr(p).slice(0, 2).map((v) => Math.round(v * 10) / 10), nk = pr([0, 0.12, -2.45]), nk2 = pr([0, 0.1, -3.1]), nl = pr([-1.1, 0.12, -2.45]), nr = pr([1.1, 0.12, -2.45]);
  return { back: bk, front, base, top: topS, svg: bk + front, outline: OUT, under: OUT.filter((_, b) => b > NB * 0.07 && b < NB * 0.43 && fu[b] < iEnd - 1), at: { snout: P2([0, 0.2, 1.42]), chin: P2([0, 0.78, 0.9]), mouth: P2([0, 0.42, 1.4]), eyeL: eL.cen.slice(0, 2), eyeR: eR.cen.slice(0, 2), jaw: P2([1.25 * (sy > 0 ? -1 : 1), 0.7, -1.3]), mark: P2([1.3 * (sy > 0 ? -1 : 1), 0.3, -1.62]), crown: P2([0, -1.6, -1.1]), top: P2([0, -0.65, -0.9]), neck: [nk[0], nk[1]], neckAng: Math.atan2(nk2[1] - nk[1], nk2[0] - nk[0]) / D, neckW: 2.2 * k, neckZ: nk2[2] - nk[2], pr: P2 } };
}
// one barnacle: P(dz, da(rad), lift) -> [x, y, facing]
export function barn(P, r, sd, k, q, L2) {
  const n = 7, ring = (f, h) => Array.from({ length: n }, (_, i) => { const a = i / n * TAU, rr = r * f * (0.8 + 0.4 * hash(sd * 3 + i)); return P(Math.cos(a) * rr, Math.sin(a) * rr, h); }), A = ring(1, 0.04), c = P(0, 0, 0.1); if (c[2] < 0.05 || A.some((p) => p[2] <= 0)) return "";
  const B = ring(0.46, 0.05 + r * 0.9), dark = A.filter((p) => (p[0] - c[0]) * L2[0] + (p[1] - c[1]) * L2[1] < 0), half = dark.length > 1 ? [...dark, ...B.filter((p) => (p[0] - c[0]) * L2[0] + (p[1] - c[1]) * L2[1] < r * k * 0.1).reverse()] : [];
  return `<path d="${rel(A, q)}" fill="${M.shell}" stroke="${E.ink}" stroke-width="${(k * 0.014).toFixed(1)}"/>` + (half.length > 2 ? `<path d="${rel(half, q)}" fill="${M.shellD}"/>` : "") + `<path d="${rel(B, q)}" fill="${E.ink}" stroke="${M.shellL}" stroke-width="${(k * 0.008).toFixed(1)}"/>`;
}
