// Pinhole 3D for the old-cel look (29 Nov 2026), lifted from tools/svg2d/scenes/oldcel-dancing-test.mjs (test v4) so
// new episodes can share it. World in metres: x right, y up, z forward. Geometry is projected point by point and inked
// in screen space (line weight never changes with distance); characters are flat cards standing at 3D positions.
import { PAL, n, mix, shade, clamp, poly, ink, g, setInk } from "./oldcel.mjs";
export const W = 1080, H = 1920, F3 = 1500, NEAR = 0.25;
export const vsub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], vdot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], vcross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const vnorm = (a) => { const m = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / m, a[1] / m, a[2] / m]; }, vadd = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
// camera from position C looking at T; up = world y unless the view is (near) vertical, then up = world z
export function mkCam(C, T, f3 = F3, up = null) { const f = vnorm(vsub(T, C)), upw = up || (Math.abs(f[1]) > 0.97 ? [0, 0, 1] : [0, 1, 0]), r = vnorm(vcross(upw, f)), u = vcross(f, r); return { C, f, r, u, f3 }; }
export const toCam = (K, p) => { const d = vsub(p, K.C); return [vdot(d, K.r), vdot(d, K.u), vdot(d, K.f)]; };
export const scrK = (K, q) => [540 + (K.f3 || F3) * q[0] / q[2], 960 - (K.f3 || F3) * q[1] / q[2]];
export const proj = (K, p) => { const q = toCam(K, p); return q[2] < NEAR ? null : scrK(K, q); };
export function P3(K, pts) {   // world polygon -> screen polygon, clipped at the near plane
  const c = pts.map((p) => toCam(K, p)), out = [];
  for (let i = 0; i < c.length; i++) { const a = c[i], b = c[(i + 1) % c.length], ai = a[2] >= NEAR, bi = b[2] >= NEAR; if (ai) out.push(a); if (ai !== bi) { const u = (NEAR - a[2]) / (b[2] - a[2]); out.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, NEAR]); } }
  return out.length < 3 ? null : out.map((q) => scrK(K, q));
}
export function L3(K, a, b) { let p = toCam(K, a), q = toCam(K, b); if (p[2] < NEAR && q[2] < NEAR) return null; if (p[2] < NEAR) [p, q] = [q, p]; if (q[2] < NEAR) { const u = (NEAR - p[2]) / (q[2] - p[2]); q = [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u, NEAR]; } return [scrK(K, p), scrK(K, q)]; }
export const onScr = (p, m = 60) => { let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const q of p) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); } return x1 > -m && x0 < W + m && y1 > -m && y0 < H + m; };
export const pth = (p) => "M" + p.map((q) => `${n(q[0])},${n(q[1])}`).join("L");
export const fillP = (p, fill, extra = "") => (p ? `<path d="${pth(p)}Z" fill="${fill}" ${extra}/>` : "");
export const h2 = (i, j, k = 0) => { const x = Math.sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453; return x - Math.floor(x); };
export const cen = (P) => { const c = [0, 0, 0]; for (const q of P) { c[0] += q[0] / P.length; c[1] += q[1] / P.length; c[2] += q[2] / P.length; } return c; };
// flat cel tone from a face normal and a light direction (light = unit vector TOWARD the light)
export const toneL = (c, nr, L) => { const d = vdot(nr, L); return d > 0.6 ? mix(c, "#fff3dc", 0.25) : d > 0.22 ? c : d > -0.3 ? shade(c, 0.4) : shade(c, 0.62); };
// an inked world polygon (hand-ruled edges), culled when it faces away (pass nr) or is off screen
export function face3(K, P, fill, o = {}) {
  const { seed = 1, w = 3.4, nr = null, line = true } = o;
  if (nr && vdot(nr, vsub(K.C, cen(P))) <= 0) return "";
  const q = P3(K, P); if (!q || !onScr(q, 200)) return "";
  return poly(q, fill, { seed, w, over: 2, line });
}
export function line3(K, a, b, o = {}) { const l = L3(K, a, b); return l ? ink([l[0], [(l[0][0] + l[1][0]) / 2, (l[0][1] + l[1][1]) / 2], l[1]], { taper: 0.1, w: 3, ...o }) : ""; }
// a flat card (character / prop drawn in design px) standing at world point pos. mpp = metres per design px.
// Returns { z, svg } or null; ax, ay = the card's anchor (feet). Keeps ink width constant on screen.
export function card(K, pos, mpp, build, o = {}) {
  const { ax = 0, ay = 0, minZ = 0.45, flip = 1, r = 0 } = o, c = toCam(K, pos); if (c[2] < minZ) return null;
  const S = scrK(K, c), k = (K.f3 || F3) / c[2] * mpp; if (S[0] < -900 * k - 100 || S[0] > W + 900 * k + 100) return null;
  setInk(clamp(1 / k, 0.3, 5)); const inner = build(S, k); setInk(1);
  return { z: c[2], S, k, svg: g(inner, { x: S[0], y: S[1], sx: k * flip, sy: k, px: ax, py: ay, r }) };
}
