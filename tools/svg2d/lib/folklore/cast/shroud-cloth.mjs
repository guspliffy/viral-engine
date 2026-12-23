// Santa Compana: the grave cloth as ONE surface. A1, 23 Dec 2026. Used by shroud-face.mjs and shroud-forms.mjs (scene writers use only shroud.mjs).
// HOW: a height field z (px toward us) + a silhouette field s (px, > 0 inside) on a grid of `c` px. Heads, necks, hands and folds are pressed into it from behind; one light then cuts the whole
//   surface into flat tones (contours), the valleys become the ink, steep wet places the shine. So every fold runs from face to face by itself and nothing can fall apart into single figures.
//   const C = cloth({ x0, y0, x1, y1, c });  C.base((x, y) => [z, s]);  C.head(ctx) (shroud-face);  C.tube(pts, { r, z, ... });  C.fold(pts, { w, h });  C.bump((x, y) => dz);  C.limit((x, y) => px inside);  C.cap(z, r);
//   C.render({ dim: (x, y) => 0..1.4, light, tone, open: (x, y) => bool (no outline there), rim: (x, y) => 0..1, seed }) -> svg      C.at(x, y) -> [z, s]
import * as SC from "../../legend-sc-look.mjs";
const { M, E, clamp, lerp, mix } = SC;
// ---- noise (fast, seeded, smooth)
const h2 = (i, j, s) => { let h = Math.imul(i, 374761393) ^ Math.imul(j, 668265263) ^ Math.imul(s | 0, 1274126177); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
export function vn(x, y, s = 1) { const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const a = h2(i, j, s), b = h2(i + 1, j, s), c = h2(i, j + 1, s), d = h2(i + 1, j + 1, s); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; }
export const smax = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.max(a, b) + h * h * k * 0.25; };
export const smin = (a, b, k) => -smax(-a, -b, k);
export const sm = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); };
// a smooth line through points
export function curvePts(P, n = 14) { if (P.length < 3) return P.length < 2 ? P : Array.from({ length: n + 1 }, (_, i) => P[0].map((v, j) => lerp(v, P[1][j], i / n))); const out = []; for (let i = 0; i < P.length - 1; i++) { const a = P[i - 1] ?? P[i], b = P[i], c = P[i + 1], d = P[i + 2] ?? c; for (let q = 0; q < n; q++) { const u = q / n, u2 = u * u, u3 = u2 * u; out.push(b.map((_, j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * u + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * u2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * u3))); } } out.push(P[P.length - 1]); return out; }

// ---- contours of a field -> closed loops of points
const NX = [[], [[0, 3]], [[1, 0]], [[1, 3]], [[2, 1]], null, [[2, 0]], [[2, 3]], [[3, 2]], [[0, 2]], null, [[1, 2]], [[3, 1]], [[0, 1]], [[3, 0]], []];
export function contours(F, nx, ny, x0, y0, c, lv, minA = 24) {
  const next = new Map(), eid = (i, j, e) => (e === 0 ? 2 * (j * nx + i) : e === 1 ? 2 * (j * nx + i + 1) + 1 : e === 2 ? 2 * ((j + 1) * nx + i) : 2 * (j * nx + i) + 1);
  const V = (i, j) => (i === 0 || j === 0 || i === nx - 1 || j === ny - 1 ? lv - 1 : F[j * nx + i] - 0);
  for (let j = 0; j < ny - 1; j++) { const edge = j === 0 || j === ny - 2; for (let i = 0; i < nx - 1; i++) {
    const o = j * nx + i, bd = edge || i === 0 || i === nx - 2, a = bd ? V(i, j) : F[o], b = bd ? V(i + 1, j) : F[o + 1], cc = bd ? V(i + 1, j + 1) : F[o + nx + 1], d = bd ? V(i, j + 1) : F[o + nx], m = (a > lv ? 1 : 0) | (b > lv ? 2 : 0) | (cc > lv ? 4 : 0) | (d > lv ? 8 : 0);
    if (m === 0 || m === 15) continue; let S = NX[m]; if (m === 5) S = (a + b + cc + d) / 4 > lv ? [[0, 1], [2, 3]] : [[0, 3], [2, 1]]; else if (m === 10) S = (a + b + cc + d) / 4 > lv ? [[1, 2], [3, 0]] : [[1, 0], [3, 2]];
    for (const [p, q] of S) next.set(eid(i, j, p), eid(i, j, q)); } }
  const pt = (id) => { const o = id >> 1, i = o % nx, j = (o - i) / nx, a = V(i, j), b = id & 1 ? V(i, j + 1) : V(i + 1, j), u = clamp((lv - a) / (b - a || 1), 0.02, 0.98); return id & 1 ? [x0 + i * c, y0 + (j + u) * c] : [x0 + (i + u) * c, y0 + j * c]; };
  const out = []; for (const s of next.keys()) { if (!next.has(s)) continue; const L = []; let e = s; while (next.has(e)) { const q = next.get(e); next.delete(e); L.push(pt(e)); e = q; } if (L.length < 4) continue; let A = 0; for (let i = 0; i < L.length; i++) { const p = L[i], q = L[(i + 1) % L.length]; A += p[0] * q[1] - q[0] * p[1]; } if (Math.abs(A) / 2 >= minA) out.push(L); }
  return out;
}
function thin(L, tol) { const n = L.length; if (n < 6) return L; let f = 0, m = 0; for (let i = 1; i < n; i++) { const d = (L[i][0] - L[0][0]) ** 2 + (L[i][1] - L[0][1]) ** 2; if (d > m) { m = d; f = i; } } const keep = new Uint8Array(n); keep[0] = keep[f] = 1; const st = [[0, f], [f, n]];
  while (st.length) { const [a, b] = st.pop(); if (b - a < 2) continue; const p = L[a], q = L[b % n], dx = q[0] - p[0], dy = q[1] - p[1], ln = Math.hypot(dx, dy) || 1; let bi = -1, bd = tol; for (let i = a + 1; i < b; i++) { const d = Math.abs((L[i][0] - p[0]) * dy - (L[i][1] - p[1]) * dx) / ln; if (d > bd) { bd = d; bi = i; } } if (bi > 0) { keep[bi] = 1; st.push([a, bi], [bi, b]); } } return L.filter((_, i) => keep[i]); }
// loops -> path data in half px (draw inside <g transform="scale(.5)">)
export const pathOf = (loops, tol = 0.6) => { let d = ""; for (const L0 of loops) { const L = thin(L0, tol); if (L.length < 3) continue; let px = Math.round(L[0][0] * 2), py = Math.round(L[0][1] * 2); d += `M${px} ${py}l`; let first = true; for (let i = 1; i < L.length; i++) { const x = Math.round(L[i][0] * 2), y = Math.round(L[i][1] * 2), dx = x - px, dy = y - py; if (!dx && !dy) continue; d += (first || dx < 0 ? "" : " ") + dx + (dy < 0 ? "" : " ") + dy; first = false; px = x; py = y; } d += "z"; } return d; };

function blur(F, nx, ny, r, passes = 2) { let A = F, B = new Float32Array(F.length), T = new Float32Array(F.length); r = Math.max(1, Math.round(r)); const w = 2 * r + 1; for (let p = 0; p < passes; p++) {
  for (let j = 0; j < ny; j++) { const o = j * nx; let s = 0; for (let i = -r; i <= r; i++) s += A[o + clamp(i, 0, nx - 1)]; for (let i = 0; i < nx; i++) { T[o + i] = s / w; s += A[o + Math.min(nx - 1, i + r + 1)] - A[o + Math.max(0, i - r)]; } }
  for (let i = 0; i < nx; i++) { let s = 0; for (let j = -r; j <= r; j++) s += T[clamp(j, 0, ny - 1) * nx + i]; for (let j = 0; j < ny; j++) { B[j * nx + i] = s / w; s += T[Math.min(ny - 1, j + r + 1) * nx + i] - T[Math.max(0, j - r) * nx + i]; } }
  A = B; } return B; }

export function cloth({ x0, y0, x1, y1, c = 5 }) {
  const nx = Math.ceil((x1 - x0) / c) + 1, ny = Math.ceil((y1 - y0) / c) + 1, N = nx * ny, z = new Float32Array(N), s = new Float32Array(N), pit = new Float32Array(N).fill(-9), wet = new Float32Array(N), own = new Float32Array(N), ks = new Float32Array(N).fill(1), deco = [];
  const box = (a, b, d, e, f) => { const i0 = Math.max(0, Math.floor((a - x0) / c)), i1 = Math.min(nx - 1, Math.ceil((d - x0) / c)), j0 = Math.max(0, Math.floor((b - y0) / c)), j1 = Math.min(ny - 1, Math.ceil((e - y0) / c)); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) f(x0 + i * c, y0 + j * c, j * nx + i); };
  const C = { x0, y0, x1, y1, c, nx, ny, z, s, pit, wet, own, ks, deco, box,
    at(x, y) { const i = clamp(Math.round((x - x0) / c), 0, nx - 1), j = clamp(Math.round((y - y0) / c), 0, ny - 1), o = j * nx + i; return [z[o], s[o]]; },
    base(f) { box(x0, y0, x1, y1, (x, y, o) => { const q = f(x, y); z[o] = q[0]; s[o] = q[1]; }); return C; },
    bump(f) { box(x0, y0, x1, y1, (x, y, o) => { z[o] += f(x, y, o); }); return C; },
    limit(f) { box(x0, y0, x1, y1, (x, y, o) => { const v = f(x, y); if (v < s[o]) s[o] = v; }); return C; },
    cap(zc, r = 20) { for (let o = 0; o < N; o++) { const v = smin(z[o], zc, r); if (z[o] > zc) wet[o] = Math.max(wet[o], Math.min(1, (z[o] - zc) / r)); z[o] = v; } return C; },
    // a ridge (h > 0) or a valley (h < 0) along a line; its foot ends in a point at both ends (ends: [a, b] 0..1 = how thick it is there)
    fold(P, { w = 26, h = 14, ends = [0, 0], n = 8, free = false } = {}) { const L = curvePts(P, n), X = L.map((p) => p[0]), Y = L.map((p) => p[1]), ln = L.length - 1; box(Math.min(...X) - w, Math.min(...Y) - w, Math.max(...X) + w, Math.max(...Y) + w, (x, y, o) => { if (free && own[o]) return; let bd = 1e9, bv = 0; for (let i = 0; i < ln; i++) { const ax = X[i], ay = Y[i], dx = X[i + 1] - ax, dy = Y[i + 1] - ay, u = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)), d = (x - ax - dx * u) ** 2 + (y - ay - dy * u) ** 2; if (d < bd) { bd = d; bv = (i + u) / ln; } } const q = lerp(lerp(ends[0], ends[1], bv), 1, Math.pow(Math.sin(Math.PI * bv), 0.7)), W = w * (0.25 + 0.75 * q), d = Math.sqrt(bd) / W; if (d < 1) z[o] += h * q * (1 - d) * (1 - d) * (1 + 2 * d) ; }); return C; },
    // a limb under the cloth (neck, arm, finger): pts [[x, y, r, z]...]; folds run along it
    tube(P, { k = 30, ridge = 0.1, nr = 5, twist = 0.6, grow = 6, seed = 1, sk = k } = {}) { const L = curvePts(P, 9), ln = L.length - 1, X = L.map((p) => p[0]), Y = L.map((p) => p[1]), mr = Math.max(...L.map((p) => p[2])) + grow + sk * 1.2; box(Math.min(...X) - mr, Math.min(...Y) - mr, Math.max(...X) + mr, Math.max(...Y) + mr, (x, y, o) => { let bd = 1e9, bi = 0, bu = 0, sg = 1; for (let i = 0; i < ln; i++) { const p = L[i], q = L[i + 1], dx = q[0] - p[0], dy = q[1] - p[1], u = clamp(((x - p[0]) * dx + (y - p[1]) * dy) / (dx * dx + dy * dy || 1)), d = Math.hypot(x - p[0] - dx * u, y - p[1] - dy * u) - lerp(p[2], q[2], u) * 0.25; if (d < bd) { bd = d; bi = i; bu = u; sg = dx * (y - p[1]) - dy * (x - p[0]) < 0 ? -1 : 1; } }
        const p = L[bi], q = L[bi + 1], R = lerp(p[2], q[2], bu), d = bd + R * 0.25, v = (bi + bu) / ln, e = d / R, zc = lerp(p[3], q[3], bu); s[o] = smax(s[o], R + grow - d, sk); if (e < 1) { const g = Math.abs(Math.sin(Math.PI * (sg * e * nr * 0.5 + v * twist * 3 + 1.9 * vn(v * 3.4, sg * e * 1.3 + 9, seed)))) - 0.5; const hz = zc + R * (0.85 * Math.sqrt(1 - e * e) + ridge * g * (1 - e * e) * (0.25 + 1.4 * vn(v * 2.6 + 7, sg * e * 2.6, seed + 5))); if (hz > z[o] - k) { if (hz > z[o]) pit[o] = -9; z[o] = smax(z[o], hz, k); } } else z[o] = smax(z[o], zc - (d - R) * 2.2, k); }); return C; },
    render: (o = {}) => render(C, o) };
  return C;
}

// the light of the three places: [x, y, z] to the light, rim colour
const LIGHTS = { bone: { l: [-0.42, -0.6, 0.68], rim: "rim" }, candle: { l: [0.52, -0.3, 0.8], rim: "rimWarm" }, dawn: { l: [0.35, -0.72, 0.6], rim: "rimDawn" } };
export function pal(air = 0) { const f = (c) => (air ? mix(c, M.shroudDD, air) : c); return { dd: M.shroudDD, d: f(M.shroudD), s: f(M.shroudS), m: f(M.shroud), l: f(mix(M.shroud, M.shroudL, 0.62)), w: f(mix(M.shroudL, "#ffffff", 0.35)), stain: f(M.stain), pit: M.pit }; }

function render(C, { dim, light = "bone", air = 0, open, rim, rimK = 1, seed = 1, line = 1, out = 8, shine = 1, grit = 1, id: _ } = {}) {
  const { nx, ny, c, z, s, pit, wet, ks, x0, y0 } = C, N = nx * ny, P = pal(air), LG = LIGHTS[light] ?? LIGHTS.bone, ln = Math.hypot(...LG.l), [lx, ly, lz] = LG.l.map((v) => v / ln), rimC = E[LG.rim];
  const zs = blur(z, nx, ny, 1, 1), zb = blur(z, nx, ny, 30 / c, 2), zB = blur(z, nx, ny, 90 / c, 2), lum = new Float32Array(N).fill(-1), val = new Float32Array(N), spec = new Float32Array(N), side = new Float32Array(N), pf = new Float32Array(N).fill(-9);
  const hx = lx, hy = ly, hz = lz + 1, hl = Math.hypot(hx, hy, hz);
  for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) { const o = j * nx + i; if (s[o] < -c * 1.5) continue; const x = x0 + i * c, y = y0 + j * c, gx = (zs[o + 1] - zs[o - 1]) / (2 * c), gy = (zs[o + nx] - zs[o - nx]) / (2 * c), g = 1 / Math.sqrt(1 + gx * gx + gy * gy), nX = -gx * g, nY = -gy * g, ao = clamp((zb[o] - z[o]) / 60, -0.35, 1) + 0.8 * clamp((zB[o] - z[o]) / 130, -0.3, 1), D = dim ? dim(x, y) : 1, ns = vn(x / 34, y / 34, seed) - 0.5, nf = vn(x / 11, y / 13, seed + 3) - 0.5;
    const df = nX * lx + nY * ly + g * lz; let L = (0.13 + 0.8 * Math.max(0, df) - 0.5 * Math.max(0, ao) - 0.12 * Math.min(0, ao) + (0.05 * ns + 0.025 * nf) * grit + 0.16 * wet[o]) * D; if (s[o] < 0) L = Math.min(L, 0.2 + s[o] * 0.03); lum[o] = L;
    const zz = zs, a = (zz[o + 1] + zz[o - 1] - 2 * zz[o]) / c, b = (zz[o + nx] + zz[o - nx] - 2 * zz[o]) / c, m = (zz[o + nx + 1] + zz[o - nx - 1] - zz[o + nx - 1] - zz[o - nx + 1]) / (4 * c); val[o] = s[o] < 0 ? -1 : ((a + b) / 2 + Math.sqrt(((a - b) / 2) ** 2 + m * m)) * (0.55 + 0.75 * vn(x / 60, y / 60, seed + 5)) * line * clamp(ks[o] ** 1.3, 0.22, 1.5);
    const sp = Math.pow(Math.max(0, (nX * hx + nY * hy + g * hz) / hl), 26); spec[o] = s[o] < 4 ? 0 : (sp + 0.5 * wet[o]) * (0.45 + 0.85 * vn(x / 17, y / 46, seed + 7)) * clamp(1 - 1.2 * Math.max(0, ao)) * Math.min(1.1, D) * shine;
    const rr = rim ? rim(x, y) : 1, sd = Math.abs(nX) * 0.8 + 0.45 * Math.max(0, nY); side[o] = s[o] < 3 ? 0 : (sd - 0.62) * clamp(0.55 - ao) * rr * (0.6 + 0.8 * vn(x / 40, y / 70, seed + 9)); pf[o] = s[o] < 0 ? -9 : pit[o]; }
  const K = (F, lv, a) => contours(F, nx, ny, x0, y0, c, lv, a), P2 = (F, lv, col, op, a = 30, tol = 0.7) => { const d = pathOf(K(F, lv, a), tol); return d ? `<path d="${d}" fill="${col}"${op < 1 ? ` opacity="${op}"` : ""}/>` : ""; };
  const sil = K(s, 0, 60), silD = pathOf(sil, 0.6); if (!silD) return "";
  let ol = open ? "" : `<path d="${silD}" fill="none" stroke="${E.ink}" stroke-width="${2 * 2 * out * 0.62}" stroke-linejoin="round"/>`;
  if (open) { let d = ""; for (const L of sil) { let on = false; for (let i = 0; i <= L.length; i += 2) { const p = L[i % L.length]; if (open(p[0], p[1])) { on = false; continue; } d += `${on ? "L" : "M"}${Math.round(p[0] * 2)} ${Math.round(p[1] * 2)}`; on = true; } } ol += `<path d="${d}" fill="none" stroke="${E.ink}" stroke-width="${2 * 2 * out * 0.62}" stroke-linejoin="round" stroke-linecap="round"/>`; }
  let g = "";
  g += `<path d="${silD}" fill="${P.dd}"/>` + P2(lum, 0.17, P.d, 1) + P2(lum, 0.34, P.s, 1) + P2(lum, 0.52, P.m, 1, 40) + P2(lum, 0.76, P.l, 1, 40) + P2(side, 0.05, mix(rimC, P.s, 0.45), 0.55 * rimK, 40) + ol + `</g>`;
  g += C.deco.filter((d) => d.under).map((d) => d.svg(C, P)).join("") + `<g transform="scale(.5)">` + P2(pf, 0, P.pit, 1, 12) + P2(val, 0.42, E.ink, 1, 16, 0.55) + P2(spec, 0.5, P.w, 0.9, 16);
  // the thin cold edge just inside the outline
  if (rimK > 0) { const seg = ["", "", ""]; for (const L of sil) { const n = L.length, st = Math.max(1, Math.round(8 / c)); let was = -1; for (let i = 0; i < n; i += st) { const p = L[i], a = L[(i - 3 * st + 3 * n) % n], b = L[(i + 3 * st) % n], dx = b[0] - a[0], dy = b[1] - a[1], q = Math.hypot(dx, dy) || 1, ix = -dy / q, iy = dx / q, off = out * 0.62 + 1.5, up = Math.max(0, -(-iy)) , w = (rim ? rim(p[0], p[1]) : 1) * (0.35 + 0.75 * Math.max(0, iy) + 0.35 * Math.abs(ix)) * (0.45 + 0.9 * vn(p[0] / 45, p[1] / 45, seed + 11)) + 0 * up, lv = w < 0.42 || open?.(p[0], p[1]) ? -1 : w < 0.62 ? 0 : w < 0.85 ? 1 : 2; if (lv < 0) { was = -1; continue; } const X = Math.round((p[0] + ix * off) * 2), Y = Math.round((p[1] + iy * off) * 2); seg[lv] += was === lv ? `L${X} ${Y}` : `M${was >= 0 ? C._l : `${X} ${Y}`}L${X} ${Y}`; C._l = `${X} ${Y}`; was = lv; } } seg.forEach((d, i) => { if (d) g += `<path d="${d}" fill="none" stroke="${rimC}" stroke-width="${[4, 6, 9][i] * rimK}" stroke-linecap="round" stroke-linejoin="round" opacity=".92"/>`; }); }
  return `<g transform="scale(.5)">` + g + `</g>` + C.deco.filter((d) => !d.under).map((d) => d.svg(C, P)).join("");
}
