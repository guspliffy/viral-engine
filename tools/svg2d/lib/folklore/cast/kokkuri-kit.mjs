// KOKKURI'S TOOLS (the coin game, C1). The shot writer does not need this file (USAGE: kokkuri.mjs).
//   The skull is a real carved form (signed distance field), looked at along rays, and its light, cracks and holes are cut out of that as flat hard-edged shapes with ink round them:
//   so it turns, nods and opens without ever falling apart.   field grid -> loops(field, level) -> path().   Fur, sinews, ears = strokes hung on points of the same form.
//   trace({ sdf, R, box, cell }) -> grid { hit, z, px.. , nx.. }   loops(G, f, lv, refine)   pathOf(loops)   blade(), lensD(), hull(), noise3()
import * as KL from "../../legend-ko-look.mjs";
export const { clamp, lerp, mix, E, M } = KL;
export const TAU = Math.PI * 2, RAD = Math.PI / 180;
export const rnd = (a, b = 0) => { const s = Math.sin(a * 127.1 + b * 311.7 + 11.9) * 43758.5453; return s - Math.floor(s); };
export const sm = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); };
export const r2 = (v) => Math.round(v * 100) / 100, r1 = (v) => Math.round(v * 10) / 10, r0 = Math.round;
export const fill = (d, c, a = 1) => (d && a > 0.01 ? `<path d="${d}" fill="${c}"${a < 0.995 ? ` opacity="${r2(a)}"` : ""}/>` : "");
export const line = (d, w, c, a = 1) => (d && a > 0.01 ? `<path d="${d}" fill="none" stroke="${c}" stroke-width="${r1(w)}" stroke-linecap="round" stroke-linejoin="round"${a < 0.995 ? ` opacity="${r2(a)}"` : ""}/>` : "");
export const inked = (d, c, w, i = E.ink) => (d ? `<path d="${d}" fill="${c}" stroke="${i}" stroke-width="${r1(w)}" stroke-linejoin="round"/>` : "");
const Q = (v) => { v = r0(v); return v < 0 ? "" + v : " " + v; };
export const rel = (...a) => a.map(Q).join("").trim();
// closed or open soft line through points, quadratics through the middles, whole units
export function soft(p, closed = true) {
  const N = p.length; if (N < 3) return "M" + p.map((q) => r0(q[0]) + " " + r0(q[1])).join("L");
  let s, x, y; const mid = (a, b) => [r0((a[0] + b[0]) / 2), r0((a[1] + b[1]) / 2)];
  if (closed) { const m = mid(p[N - 1], p[0]); [x, y] = m; s = `M${x} ${y}q`; for (let i = 0; i < N; i++) { const e = mid(p[i], p[(i + 1) % N]); s += (i ? Q(p[i][0] - x) : r0(p[i][0] - x)) + Q(p[i][1] - y) + Q(e[0] - x) + Q(e[1] - y); [x, y] = e; } return s + "z"; }
  x = r0(p[0][0]); y = r0(p[0][1]); s = `M${x} ${y}q`; for (let i = 1; i < N - 1; i++) { const e = i === N - 2 ? [r0(p[N - 1][0]), r0(p[N - 1][1])] : mid(p[i], p[i + 1]); s += (i > 1 ? Q(p[i][0] - x) : r0(p[i][0] - x)) + Q(p[i][1] - y) + Q(e[0] - x) + Q(e[1] - y); [x, y] = e; } return s;
}
export const poly = (p) => { let [x, y] = p[0].map(r0), s = `M${x} ${y}l`; for (let i = 1; i < p.length; i++) { const a = r0(p[i][0]), b = r0(p[i][1]); s += (i > 1 ? Q(a - x) : a - x) + Q(b - y); x = a; y = b; } return s + "z"; };
// a pointed hair: root width w, bows by c to one side, comes to a point
export function blade(x, y, dx, dy, w, c = 0) { const l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, h = w / 2, x0 = r0(x + nx * h), y0 = r0(y + ny * h), tx = r0(x + dx), ty = r0(y + dy), x1 = r0(x - nx * h), y1 = r0(y - ny * h), mx = x + dx * 0.5 + nx * c * l, my = y + dy * 0.5 + ny * c * l; return `M${x0} ${y0}q${rel(mx + nx * h * 0.7 - x0, my + ny * h * 0.7 - y0, tx - x0, ty - y0)} ${rel(mx - nx * h * 0.7 - tx, my - ny * h * 0.7 - ty, x1 - tx, y1 - ty)}z`; }
// one wet lock: a heavy body, its end split into two or three points; bowed by c (shares of its length), drooping by g px
export function lock(x, y, dx, dy, w, c, sd, g = 0, lite = false) {
  const l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, at = (u, v) => [x + dx * u + nx * (v * w + c * l * u * u), y + dy * u + ny * (v * w + c * l * u * u) + g * u * u], k = rnd(sd, 91), f = k > 0.5 ? 1 : -1;
  const q = [at(0, -0.14), at(0.26, -0.6), at(0.62 + 0.1 * k, -0.62 * (f > 0 ? 1 : 0.8)), at(0.6, -0.26), at(0.8, -0.2), at(1, 0.04 * f), at(0.74, 0.12), at(0.6 + 0.1 * rnd(sd, 92), 0.2), at(0.84 - 0.12 * rnd(sd, 93), 0.55), at(0.5, 0.52), at(0.24, 0.6), at(0, 0.14)].map((p) => [Math.round(p[0]), Math.round(p[1])]);
  if (lite) q.splice(3, 6, ...[at(0.64, -0.12), at(1, 0.04 * f), at(0.66, 0.24), at(0.82 - 0.1 * rnd(sd, 93), 0.55)].map((p) => [Math.round(p[0]), Math.round(p[1])]));
  let [X, Y] = q[0], d = `M${X} ${Y}`; const Q2 = (a, b) => { d += `q${rel(a[0] - X, a[1] - Y, b[0] - X, b[1] - Y)}`; [X, Y] = b; }; Q2(q[1], q[2]); if (lite) { for (let i = 3; i < 7; i++) { d += `l${rel(q[i][0] - X, q[i][1] - Y)}`; [X, Y] = q[i]; } Q2(q[7], q[9]); return { d: d + "z", at }; } Q2(q[3], q[3]); Q2(q[4], q[5]); Q2(q[6], q[7]); Q2(q[7], q[8]); Q2(q[9], q[10]); Q2(q[11], q[11]); return { d: d + "z", at };
}
// a mark that swells in the middle, from a to b, bowed by c
export function lensD(a, b, w, c = 0) { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, x = r0(a[0]), y = r0(a[1]), mx = dx / 2 + nx * c * l, my = dy / 2 + ny * c * l; return `M${x} ${y}q${rel(mx + nx * w, my + ny * w, dx, dy)} ${rel(mx - nx * w - dx, my - ny * w - dy, -dx, -dy)}z`; }
// a line of points as a swelling brush stroke
export function brush(p, w, a = 0.1, b = 0.1) { const N = p.length; if (N === 2) return lensD(p[0], p[1], w); const L = [], R = []; for (let i = 0; i < N; i++) { const u = p[Math.max(0, i - 1)], v = p[Math.min(N - 1, i + 1)], l = Math.hypot(v[0] - u[0], v[1] - u[1]) || 1, s = i / (N - 1), h = w / 2 * lerp(lerp(a, b, s), 1, Math.sin(Math.PI * s)), nx = -(v[1] - u[1]) / l * h, ny = (v[0] - u[0]) / l * h; L.push([p[i][0] + nx, p[i][1] + ny]); R.push([p[i][0] - nx, p[i][1] - ny]); } return soft(L.concat(R.reverse())); }
export function hull(P) { P = [...P].sort((a, b) => a[0] - b[0] || a[1] - b[1]); const c = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), h = (Z) => { const s = []; for (const p of Z) { while (s.length > 1 && c(s[s.length - 2], s[s.length - 1], p) <= 0) s.pop(); s.push(p); } s.pop(); return s; }; return h(P).concat(h([...P].reverse())); }
const hs = (i, j, k) => { let h = Math.imul(i, 374761393) + Math.imul(j, 668265263) + Math.imul(k, 1274126177) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
export function noise3(x, y, z) { const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z); let u = x - i, v = y - j, w = z - k; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); w = w * w * (3 - 2 * w); const L = (a, b, t) => a + (b - a) * t; return L(L(L(hs(i, j, k), hs(i + 1, j, k), u), L(hs(i, j + 1, k), hs(i + 1, j + 1, k), u), v), L(L(hs(i, j, k + 1), hs(i + 1, j, k + 1), u), L(hs(i, j + 1, k + 1), hs(i + 1, j + 1, k + 1), u), v), w) * 2 - 1; }

// ---- the eye that looks at the form. View: nose down by pitch, then turned by yaw (degrees), camera D in front. Model units; screen = units * U, y down.
export const D = 5.2, U = 1000;
export function camera(yaw, pitch) {
  const cy = Math.cos(yaw * RAD), sy = Math.sin(yaw * RAD), cp = Math.cos(pitch * RAD), sp = Math.sin(pitch * RAD);
  const toV = (x, y, z) => { const y1 = y * cp - z * sp, z1 = y * sp + z * cp; return [x * cy + z1 * sy, y1, -x * sy + z1 * cy]; };
  const toM = (x, y, z) => { const x1 = x * cy - z * sy, z1 = x * sy + z * cy; return [x1, y * cp + z1 * sp, -y * sp + z1 * cp]; };
  const pr = (p) => { const v = toV(p[0], p[1], p[2]), f = D / (D - v[2]) * U; return [v[0] * f, -v[1] * f, v[2]]; };
  return { toV, toM, pr, yaw, pitch };
}
// trace a form: box [x0, y0, x1, y1] in screen units (/U), cell in screen units
export function trace(sdf, cam, box, cell, far = 1.6) {
  const W = Math.ceil((box[2] - box[0]) / cell) + 1, H = Math.ceil((box[3] - box[1]) / cell) + 1, N = W * H, z = new Float32Array(N).fill(9e9), P = new Float32Array(N * 3), NN = new Float32Array(N * 3), hit = new Uint8Array(N);
  const o = cam.toM(0, 0, D), ox = o[0], oy = o[1], oz = o[2];
  const ray = (X, Y) => { let d = cam.toM(X, -Y, -D), l = Math.hypot(d[0], d[1], d[2]), dx = d[0] / l, dy = d[1] / l, dz = d[2] / l, t = D - far; for (let i = 0; i < 70; i++) { const q = sdf(ox + dx * t, oy + dy * t, oz + dz * t); if (q < 0.0016) return [t, dx, dy, dz]; t += q * 0.86; if (t > D + far) return null; } return [t, dx, dy, dz]; };
  const e = 0.004;
  for (let j = 1; j < H - 1; j++) for (let i = 1; i < W - 1; i++) {
    const r = ray(box[0] + i * cell, box[1] + j * cell); if (!r) continue; const [t, dx, dy, dz] = r, k = j * W + i, x = ox + dx * t, y = oy + dy * t, q = oz + dz * t; hit[k] = 1; z[k] = t;
    const a = sdf(x + e, y - e, q - e), b = sdf(x - e, y - e, q + e), c = sdf(x - e, y + e, q - e), g = sdf(x + e, y + e, q + e); let nx = a - b - c + g, ny = -a - b + c + g, nz = -a + b - c + g; const l = Math.hypot(nx, ny, nz) || 1;
    P[k * 3] = x; P[k * 3 + 1] = y; P[k * 3 + 2] = q; NN[k * 3] = nx / l; NN[k * 3 + 1] = ny / l; NN[k * 3 + 2] = nz / l;
  }
  return { W, H, cell, box, z, P, N: NN, hit, ray, cam };
}
export const newField = (G, v = -9) => new Float32Array(G.W * G.H).fill(v);
// values run a few cells past the edge of the form, so cuts leave it cleanly
export function spread(G, f, times = 3) { const { W, H } = G; let known = Uint8Array.from(G.hit); for (let n = 0; n < times; n++) { const k2 = Uint8Array.from(known); for (let j = 1; j < H - 1; j++) for (let i = 1; i < W - 1; i++) { const k = j * W + i; if (known[k]) continue; let s = 0, c = 0; for (const q of [k - 1, k + 1, k - W, k + W]) if (known[q]) { s += f[q]; c++; } if (c) { f[k] = s / c; k2[k] = 1; } } known = k2; } return f; }
export function blur(G, f, times = 1) { const { W, H } = G; for (let n = 0; n < times; n++) { const g = Float32Array.from(f); for (let j = 1; j < H - 1; j++) for (let i = 1; i < W - 1; i++) { const k = j * W + i; f[k] = (g[k] * 4 + (g[k - 1] + g[k + 1] + g[k - W] + g[k + W]) * 2 + g[k - W - 1] + g[k - W + 1] + g[k + W - 1] + g[k + W + 1]) / 16; } } return f; }
// closed lines where f crosses lv, in screen units * U.  edge: f is the hit mask, the crossing is found with extra rays
export function loops(G, f, lv, { edge = false, minA = 6, tol = 0.22, smooth = 1 } = {}) {
  const { W, H, cell, box } = G, pts = new Map(), nxt = new Map(), key = (i, j, v) => (j * W + i) * 2 + v;
  const val = (i, j) => (i < 1 || j < 1 || i >= W - 1 || j >= H - 1 ? lv - 1 : f[j * W + i]);
  const cross = (i, j, v) => { const k = key(i, j, v); if (pts.has(k)) return k; const a = val(i, j), b = v ? val(i, j + 1) : val(i + 1, j); let u = clamp((lv - a) / (b - a || 1), 0.03, 0.97);
    if (edge) { let lo = 0, hi = 1; const ina = a > lv; for (let n = 0; n < 4; n++) { const m = (lo + hi) / 2, h = !!G.ray(box[0] + (i + (v ? 0 : m)) * cell, box[1] + (j + (v ? m : 0)) * cell); if (h === ina) lo = m; else hi = m; } u = (lo + hi) / 2; }
    pts.set(k, [i + (v ? 0 : u), j + (v ? u : 0)]); return k; };
  const seg = (a, b) => { (nxt.get(a) ?? nxt.set(a, []).get(a)).push(b); };
  for (let j = 0; j < H - 1; j++) for (let i = 0; i < W - 1; i++) { const a = val(i, j) > lv, b = val(i + 1, j) > lv, c = val(i + 1, j + 1) > lv, d = val(i, j + 1) > lv, s = a | b << 1 | c << 2 | d << 3; if (!s || s === 15) continue; const T = () => cross(i, j, 0), R = () => cross(i + 1, j, 1), B = () => cross(i, j + 1, 0), L = () => cross(i, j, 1);
    switch (s) { case 1: seg(L(), T()); break; case 2: seg(T(), R()); break; case 3: seg(L(), R()); break; case 4: seg(R(), B()); break; case 5: seg(L(), T()); seg(R(), B()); break; case 6: seg(T(), B()); break; case 7: seg(L(), B()); break; case 8: seg(B(), L()); break; case 9: seg(B(), T()); break; case 10: seg(T(), R()); seg(B(), L()); break; case 11: seg(B(), R()); break; case 12: seg(R(), L()); break; case 13: seg(R(), T()); break; case 14: seg(T(), L()); break; } }
  const out = [];
  for (const st of nxt.keys()) { while (nxt.get(st)?.length) { const L = []; let c = st; while (true) { const n = nxt.get(c); if (!n || !n.length) break; L.push(pts.get(c)); c = n.pop(); if (c === st) break; } if (L.length < 4) continue; let A = 0; for (let i = 0; i < L.length; i++) { const p = L[i], q = L[(i + 1) % L.length]; A += p[0] * q[1] - p[1] * q[0]; } if (Math.abs(A) / 2 < minA) continue;
    let S = L; for (let n = 0; n < smooth; n++) S = S.map((p, i) => { const a = S[(i + S.length - 1) % S.length], b = S[(i + 1) % S.length]; return [(a[0] + 2 * p[0] + b[0]) / 4, (a[1] + 2 * p[1] + b[1]) / 4]; });
    out.push(thin(S, tol).map((p) => [(box[0] + p[0] * cell) * U, (box[1] + p[1] * cell) * U])); } }
  return out;
}
function thin(L, tol) { // Douglas-Peucker on a ring, long spans keep a middle point
  const N = L.length, keep = new Uint8Array(N); let far = 0, best = 0; for (let i = 1; i < N; i++) { const d = Math.hypot(L[i][0] - L[0][0], L[i][1] - L[0][1]); if (d > best) { best = d; far = i; } } keep[0] = keep[far] = 1;
  const go = (a, b) => { const p = L[a], q = L[b % N], dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1; let m = 0, k = -1; for (let i = a + 1; i < b; i++) { const d = Math.abs((L[i][0] - p[0]) * dy - (L[i][1] - p[1]) * dx) / l; if (d > m) { m = d; k = i; } } if (m > tol || (b - a > 9 && (k = (a + b) >> 1))) { keep[k] = 1; go(a, k); go(k, b); } }; go(0, far); go(far, N); return L.filter((_, i) => keep[i]);
}
export const pathOf = (L) => L.filter((p) => p.length > 2).map((p) => soft(p)).join("");
