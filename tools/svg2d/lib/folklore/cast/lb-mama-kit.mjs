// Count the brothers (Lobizon): THE HEAD KIT for Mama, Mateo and the brothers (designer B2): cast/eg-headkit.mjs bound to the look of this film (its ink, its ids). A head is a typed SURFACE; eyes, hair edges, locks are curves and REGIONS on it, so every angle is right and a turn is one movement.
// Not for scene writers (they use lb-mama.mjs). Skull, eye, brow, mouth, ear, lock: the way of The ladle's head kit; new here: region() = any part of the surface (hair, cloth, hat, beard, the yellow mark, shade) as one closed outline.
//   region(S, V, inside([x, y, z], phi, v) -> > 0 inside, { lift, nr, nc, v0, v1 }) -> { d (closed path data), edges: [polylines of its own border, without the silhouette], pts }
import * as EG from "../../legend-lb-look.mjs";
export const { M, E, hash, clamp, lerp, mix } = EG;
const D = Math.PI / 180, TAU = Math.PI * 2;
export const f1 = (v) => { const q = Math.round(v * 10) / 10; return Object.is(q, -0) ? "0" : q.toString().replace(/^(-?)0\./, "$1."); };
export const l2 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
export const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
// ---------- drawing tools (screen px), from re-hands.mjs
export function path(P, closed = true) {
  const N = P.length, last = closed ? N : N - 1, at = (i) => P[closed ? (i + N) % N : clamp(i, 0, N - 1)], r1 = (v) => Math.round(v * 10) / 10, g = (v) => { const q = f1(v); return q[0] === "-" ? q : " " + q; };
  const tan = (i, dir) => { const p = at(i), a = at(i - 1), b = at(i + 1), q = p[2] ? (dir > 0 ? [b[0] - p[0], b[1] - p[1]] : [p[0] - a[0], p[1] - a[1]]) : [b[0] - a[0], b[1] - a[1]], l = Math.hypot(q[0], q[1]) || 1; return [q[0] / l, q[1] / l]; };
  let cx = r1(P[0][0]), cy = r1(P[0][1]), d = `M${cx} ${cy}`;
  for (let i = 0; i < last; i++) {
    const a = at(i), b = at(i + 1), L = Math.hypot(b[0] - a[0], b[1] - a[1]) * 0.35, t0 = tan(i, 1), t1 = tan(i + 1, -1), ex = r1(b[0]), ey = r1(b[1]);
    d += "c" + (g(a[0] + t0[0] * L - cx) + g(a[1] + t0[1] * L - cy) + g(b[0] - t1[0] * L - cx) + g(b[1] - t1[1] * L - cy) + g(ex - cx) + g(ey - cy)).trimStart(); cx = ex; cy = ey;
  }
  return d + (closed ? "Z" : "");
}
export const poly = (P, closed = true) => "M" + P.map((p) => `${f1(p[0])} ${f1(p[1])}`).join("L") + (closed ? "Z" : "");
export function sample(P, st = 4) {
  const N = P.length, out = [], at = (i) => i < 0 ? [2 * P[0][0] - P[1][0], 2 * P[0][1] - P[1][1]] : i >= N ? [2 * P[N - 1][0] - P[N - 2][0], 2 * P[N - 1][1] - P[N - 2][1]] : P[i];
  for (let i = 0; i < N - 1; i++) { const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
    for (let j = 0; j < st; j++) { const u = j / st, u2 = u * u, u3 = u2 * u; out.push([0, 1].map((q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * u + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * u2 + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * u3))); } }
  out.push(P[N - 1].slice(0, 2)); return out;
}
export function tubePts(C, w, { tip = true, root = false } = {}) {
  const N = C.length, L = [], R = []; let a = 0;
  for (let i = 0; i < N; i++) { const p = C[Math.max(0, i - 1)], q = C[Math.min(N - 1, i + 1)]; a = Math.atan2(q[1] - p[1], q[0] - p[0]); const h = w(i / (N - 1)), s = Math.sin(a), c = Math.cos(a); L.push([C[i][0] + s * h, C[i][1] - c * h]); R.push([C[i][0] - s * h, C[i][1] + c * h]); }
  const cap = (p, an, h) => [-0.75, 0, 0.75].map((v) => [p[0] + Math.cos(an + v) * h, p[1] + Math.sin(an + v) * h]), a0 = Math.atan2(C[1][1] - C[0][1], C[1][0] - C[0][0]) + Math.PI;
  return [...L, ...(tip ? cap(C[N - 1], a, w(1)) : []), ...R.reverse(), ...(root ? cap(C[0], a0, w(0)) : [])];
}
export function taperLine(P, w, { col = E.ink, a = 0.12, b = 0.12, op = 1, st = 2 } = {}) {
  const C = st > 1 ? sample(P, st) : P;
  return `<path d="${path(tubePts(C, (s) => w / 2 * Math.max(0.12, Math.min(1, a > 0 ? 0.12 + s / a / 2.2 : 1, b > 0 ? 0.12 + (1 - s) / b / 2.2 : 1)), { tip: false }))}" fill="${col}"${op < 1 ? ` opacity="${op}"` : ""}/>`;
}
export const lineW = (k) => k < 400 ? Math.max(3, 0.02 * k) : 8 + (k - 400) * 0.006;
export const drop = (x, y, r, op = 1) => r < 0.6 ? "" : `<path d="M${f1(x)} ${f1(y - r * 1.9)}c${f1(r * 0.3)} ${f1(r * 0.9)} ${f1(r)} ${f1(r * 1.2)} ${f1(r)} ${f1(r * 1.9)}a${f1(r)} ${f1(r)} 0 0 1 ${f1(-2 * r)} 0c0 ${f1(-r * 0.7)} ${f1(r * 0.7)} ${f1(-r)} ${f1(r)} ${f1(-r * 1.9)}Z" fill="${E.tear}"${op < 1 ? ` opacity="${f1(op * 10) / 10}"` : ""}/>`;
const L2 = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));

export const sm = (u) => { u = clamp(u); return u * u * (3 - 2 * u); }, ss = (a, b, v) => sm((v - a) / (b - a));
// ---------- the kit: a head is a SURFACE typed as rows from the crown to under the chin: [y in front, y at the back, half width, depth in front, depth behind] in hh (y down, 0 = middle of the head), bumps(x, y) = nose, lips, brow.
// Its outline is the true outline from any side, so a turn is one movement. Eyes, brows, mouth, wrinkles, locks are typed curves that lie on it.
const cr = (a, b, c, d, u) => 0.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u ** 3);
export function skull(rows, bump = () => 0) {
  const n = rows.length - 1, g = (i) => rows[clamp(i, 0, n)];
  const row = (v) => { const s = clamp(v) * n, i = Math.min(n - 1, Math.floor(s)), u = s - i, [a, b, c, d] = [g(i - 1), g(i), g(i + 1), g(i + 2)]; return b.map((_, q) => (q < 2 ? 1 : 0) || q ? cr(a[q], b[q], c[q], d[q], u) : cr(a[q], b[q], c[q], d[q], u)); };
  const at = (v, phi, lift = 0) => { const [yf, yb, w0, zf, zb] = row(v), w = Math.max(0, w0) + lift, c = Math.cos(phi * D), s = Math.sin(phi * D), y = lerp(yf, yb, (1 - c) / 2) - (lift && yf < -0.25 ? lift * clamp(1 - Math.max(0, w0) / 0.36) : 0), x = w * s; return [x, y, (c > 0 ? Math.max(0, zf) + lift : Math.max(0, zb) + lift) * c + (c > 0 ? bump(x, y) : 0)]; };
  const vOf = (y, phi = 0) => { let a = 0, b = 1; const c = (1 - Math.cos(phi * D)) / 2; for (let i = 0; i < 18; i++) { const m = (a + b) / 2, r = row(m); if (lerp(r[0], r[1], c) < y) a = m; else b = m; } return (a + b) / 2; };
  // a place on the front of the face named by its x and y as seen from the front
  const on = (x, y, lift = 0) => { let phi = 0, v = vOf(y); for (let i = 0; i < 3; i++) { const w = Math.max(0.02, row(v)[2]); phi = Math.asin(clamp(x / w, -0.995, 0.995)) / D; v = vOf(y, phi); } const [, , , zf] = row(v), c = Math.cos(phi * D); return [x + lift * Math.sin(phi * D), y, (Math.max(0, zf) + lift) * c + bump(x, y)]; };
  const NR = 30, NC = 44, grid = Array.from({ length: NR + 1 }, (_, i) => Array.from({ length: NC }, (_, j) => at(i / NR, j * 360 / NC)));
  return { row, at, on, vOf, grid, NR, NC };
}
// the way the head stands: yaw + = to screen right, pitch + = down, roll + = clockwise. R = own matrix (rows, x right, y down, z to us) from the movement base
export function stand(o) {
  const a = (o.yaw ?? 0) * D, p = (o.pitch ?? 0) * D, r = (o.roll ?? 0) * D, ca = Math.cos(a), sa = Math.sin(a), cp = Math.cos(p), sp = Math.sin(p), cr_ = Math.cos(r), sr = Math.sin(r), k = o.k;
  const R = o.R;
  const rot = o.R ? ([x, y, z]) => [R[0][0] * x + R[0][1] * y + R[0][2] * z, R[1][0] * x + R[1][1] * y + R[1][2] * z, R[2][0] * x + R[2][1] * y + R[2][2] * z] : ([x, y, z]) => { const X = x * ca + z * sa, Z = -x * sa + z * ca, Y = y * cp + Z * sp, Z2 = Z * cp - y * sp; return [X * cr_ - Y * sr, X * sr + Y * cr_, Z2]; };
  const P = (p3) => { const q = rot(p3); return [o.x + q[0] * k, o.y + q[1] * k, q[2]]; };
  return { rot, P, p: (q) => P(q).slice(0, 2), k };
}
// the outline of a surface as we see it: for every direction from the middle the furthest point
export function outline(S, V, o = {}) {
  const NB = o.n ?? 72, c = V.P(o.mid ?? [0, 0, 0]), r = new Float64Array(NB), i0 = o.i0 ?? 0, i1 = o.i1 ?? S.NR, lift = o.lift ?? 0;
  const kp = o.keep ?? (() => true), G = []; for (let i = i0; i <= i1; i++) G.push((lift ? S.grid[i].map((_, j) => S.at(i / S.NR, j * 360 / S.NC, lift)) : S.grid[i]) .map((p) => { const q = V.P(o.map ? o.map(p) : p), x = q[0] - c[0], y = q[1] - c[1]; return o.front && q[2] < -0.02 ? null : [x, y, Math.atan2(y, x)]; }).map((q, j) => (kp(i, ((j * 360 / S.NC + 180) % 360) - 180) && q ? q : null)));
  const edge = (a, b) => { if (!a || !b) return; let d = b[2] - a[2]; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; if (Math.abs(d) > 2.6) return; const s0 = a[2] / TAU * NB, s1 = s0 + d / TAU * NB, lo = Math.ceil(Math.min(s0, s1)), hi = Math.floor(Math.max(s0, s1)), cx = a[0] * b[1] - a[1] * b[0]; for (let i = lo; i <= hi; i++) { const t = i / NB * TAU, ux = Math.cos(t), uy = Math.sin(t), den = ux * (b[1] - a[1]) - uy * (b[0] - a[0]); if (Math.abs(den) < 1e-9) continue; const q = cx / den, j = ((i % NB) + NB) % NB; if (q > r[j] && q <= Math.max(Math.hypot(a[0], a[1]), Math.hypot(b[0], b[1])) * 1.001) r[j] = q; } };
  G.forEach((L, i) => L.forEach((a, j) => { edge(a, L[(j + 1) % L.length]); if (i) edge(G[i - 1][j], a); }));
  return Array.from({ length: NB }, (_, i) => { const t = i / NB * TAU, q = r[i] || (r[(i + 1) % NB] + r[(i + NB - 1) % NB]) / 2; return [c[0] + Math.cos(t) * q, c[1] + Math.sin(t) * q]; });
}
// from behind the chin is hidden by the neck: the outline ends at the nape
export const nape = (V) => { const z = V.rot([0, 0, 1])[2], y = lerp(0.6, 0.31, ss(-0.4, -0.88, z)); return z > -0.4 ? undefined : (p) => (p[1] > y - 0.06 ? [p[0], y - 0.06 + (p[1] - y + 0.06) * 0.12, p[2]] : p); };
export const P0 = (d, fill, x = "") => (d ? `<path d="${d}" fill="${fill}"${x}/>` : "");
// several shapes as ONE form: ink first, then the fill
export const form = (ds, fill, w) => { const d = ds.join(""); return d ? `<path d="${d}" fill="${fill}" stroke="${E.ink}" stroke-width="${f1(w * 2)}" stroke-linejoin="round" paint-order="stroke"/>` : ""; };
// a lock of hair: a tapered band on the skull that falls free below its widest place. l = { phi, y (tip), w (half width), d (deg it swings to the side), out, y0, phi0, cut 0..1 blunt tip }
export function lockLine(S, l, o = {}) {
  const n = o.n ?? 7, C = [], y0 = l.y0 ?? -0.475, wide = o.wide ?? 0.06, lift = (l.out ?? 0.035);
  for (let i = 0; i <= n; i++) {
    const u = i / n, e = u ** 0.9, phi = lerp(l.phi0 ?? l.phi, l.phi, ss(0, 0.35, u)) + (l.d ?? 0) * u * u, th = Math.cos(e * Math.PI / 2 * Math.min(1, 1)), y = lerp(y0, l.y, l.y > 0.1 ? u ** 1.25 * 0.45 + 0.55 * (1 - th) : 1 - th * 0.55 - (1 - u) * 0.45);
    const yy = Math.min(y, wide), v = S.vOf(yy, phi), p = S.at(v, phi, lift), free = Math.max(0, y - wide), r = 1 - (l.in ?? 0.12) * free + (l.flick ?? 0) * free * free;
    const q = [p[0] * r, y, p[2] * r], f = u * u * ss(0, 0.5, u) * (l.loose ?? 1) * Math.min(1, 0.35 + free * 2.6), sw = o.sway ?? [0, 0, 0]; C.push([q[0] + sw[0] * f, q[1] + sw[1] * f, q[2] + sw[2] * f]);
  }
  return C;
}
export function lock(S, V, l, o = {}) {
  const C3 = lockLine(S, l, V.k < 230 ? { n: 4, ...o } : o), C = C3.map(V.P), k = V.k, n = C.length - 1, cut = l.cut ?? 0.12, thick = l.thick ?? 0.03;
  const side = C3.map((p, i) => { const phi = Math.atan2(p[0], p[2]), t = V.rot([Math.cos(phi), 0, -Math.sin(phi)]); return Math.hypot(t[0], t[1]); });
  const h = (u) => { const i = Math.min(n - 1, Math.floor(u * n)), e = u * n - i, f = lerp(side[i], side[i + 1], e), pr = (0.62 + 0.38 * ss(0, 0.3, u)) * (1 - (1 - cut) * clamp((u - (l.pt ?? 0.55)) / (1 - (l.pt ?? 0.55))) ** 1.6); return k * pr * Math.hypot((l.w ?? 0.09) * f, thick); };
  const c2 = C.map((p) => p.slice(0, 2)), pts = tubePts(c2, h, { tip: false }); return { d: path(pts.map((p, i) => (i === n || i === n + 1 ? [...p, 1] : p))), C: c2, h, z: C.reduce((a, p) => a + p[2], 0) / C.length, zTip: C[Math.round(n * 0.7)][2], l };
}
// fine lines along a lock: one flat path of leaf-shaped strokes (small files)
export const blades = (L, col, op = 1) => { const d = L.map(([a, m, b, w]) => { const x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y) || 1, nx = -y / l * w, ny = x / l * w; return `M${f1(a[0])} ${f1(a[1])}Q${f1(m[0] + nx)} ${f1(m[1] + ny)} ${f1(b[0])} ${f1(b[1])}Q${f1(m[0] - nx)} ${f1(m[1] - ny)} ${f1(a[0])} ${f1(a[1])}Z`; }).join(""); return P0(d, col, op < 1 ? ` opacity="${op}"` : ""); };
export const along = (q, u0, u1, off, w) => { const n = q.C.length - 1, at = (u) => { const j = Math.min(n - 1, Math.floor(u * n)), e = u * n - j, a = q.C[j], b = q.C[j + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, h = q.h(u) * off; return [lerp(a[0], b[0], e) - (b[1] - a[1]) / l * h, lerp(a[1], b[1], e) + (b[0] - a[0]) / l * h]; }, a = at(u0), b = at(u1), c = at((u0 + u1) / 2); return [a, [2 * c[0] - (a[0] + b[0]) / 2, 2 * c[1] - (a[1] + b[1]) / 2], b, w]; };
export const strand = (q, u0, u1, off, w, col, op = 1) => { const n = q.C.length - 1, L = []; for (let i = 0; i <= 6; i++) { const u = lerp(u0, u1, i / 6), j = Math.min(n - 1, Math.floor(u * n)), e = u * n - j, a = q.C[j], b = q.C[j + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, h = q.h(u) * off; L.push([lerp(a[0], b[0], e) - (b[1] - a[1]) / l * h, lerp(a[1], b[1], e) + (b[0] - a[0]) / l * h]); } return taperLine(L, w, { a: 0.3, b: 0.5, col, op, st: 1 }); };
export const DOWN = (S, V) => (L, lift = 0) => L.map(([x, y]) => V.p(S.on(x, y, lift)));

// ---------- the eye. o = { x, y, w, h (half sizes in hh), side 1 | -1 (HER left = +1), e (expression), look, blink, ... }. All on the surface, so it narrows by itself when the head turns
const UP = [[-1, 0.16], [-0.72, -0.5], [-0.25, -0.94], [0.3, -0.96], [0.76, -0.56], [1, 0.02]], LO = [[-1, 0.16], [-0.62, 0.62], [-0.1, 0.86], [0.45, 0.76], [0.82, 0.42], [1, 0.02]];
export function eye(S, V, o) {
  const s = o.side, e = o.e, F = DOWN(S, V), c = S.on(s * o.x, o.y), nz = V.rot([Math.sin(Math.atan2(c[0], c[2])), 0, Math.cos(Math.atan2(c[0], c[2]))])[2]; if (nz < 0.05) return { svg: "", at: V.p(c), hid: true };
  const k = V.k, up0 = o.up ?? UP, lo0 = o.lo ?? LO, op = Math.max(0, (e.open ?? 1)) * (1 - (o.blink ?? 0)), low = clamp((e.low ?? 0) + (o.blink ?? 0) * 0.12 + (e.sq ?? 0) * 0.35, -0.3, 0.75), hgt = o.h * (op > 1 ? lerp(1, op, 0.8) : 1), sl = e.slant ?? 0;
  const loP = lo0.map(([x, y]) => [x, lerp(lerp(y, up0[0][1], low), 0.24 - 0.72 * (1 - x * x), e.arc ?? 0)]), upP = up0.map(([x, y], i) => [x, lerp(loP[i][1] * 0.92 + 0.05, y, Math.min(1, op)) + (op > 1 ? 0 : 0)]);
  const T = ([x, y]) => [s * (o.x + x * o.w), o.y + y * hgt + sl * x * o.h], few = k < 135, A = sample(upP, few ? 2 : 4), B = sample(loP, few ? 2 : 4), w = lineW(k);
  if (few) {   // small in the picture: white, iris, light, upper lid
    const U2 = F(A.map(T)), L2_ = F(B.map(T)), lk = o.look ?? [0, 0], R = o.iris * (e.iris ?? 1), q = F([[s * o.x + lk[0] * (o.w - R * 0.72) * 0.86, o.y + 0.004 + lk[1] * (hgt - R * 0.6) * 0.62]])[0], id = EG.uid("e"), sx = Math.max(0.35, nz), shape = poly([...U2, ...L2_.slice().reverse()]), c = (r, col, dx = 0, dy = 0) => `<ellipse cx="${f1(q[0] + dx * k)}" cy="${f1(q[1] + dy * k)}" rx="${f1(r * sx * k)}" ry="${f1(r * k)}" fill="${col}"/>`;
    return { svg: (op > 0.1 ? `<clipPath id="${id}"><path d="${shape}"/></clipPath>` + P0(shape, o.white ?? E.white) + `<g clip-path="url(#${id})">` + c(R * 1.1, E.ink) + c(R * 0.8, o.col ?? E.iris) + c(R * 0.5, E.ink) + c(R * 0.28, "#ffffff", 0.36 * R * (o.light ?? 1), -0.4 * R) + `</g>` : "") + P0(leaf(U2, w * (o.lashW ?? 1.7) * lerp(0.75, 1, clamp(op * 2)), 0.4, 0.2), E.ink) + (op < 0.1 ? "" : P0(leaf(L2_, w * 0.5, 0.6, 0.5), o.lineLo ?? E.ink)), at: V.p(S.on(s * o.x, o.y)), hid: false, low: L2_ };
  }
  const U2 = F(A.map(T)), L2_ = F(B.map(T)), shape = poly([...U2, ...L2_.slice().reverse()]), id = EG.uid("e"); let svg = "";
  if (op > 0.07) {
    const lk = o.look ?? [0, 0], R = o.iris * (e.iris ?? 1), ix = s * o.x + lk[0] * (o.w - R * 0.72) * 0.86, iy = o.y + 0.004 + lk[1] * (hgt - R * 0.6) * 0.62 + (o.dy ?? 0), circ = (x, y, r, n = 18, sy = 1) => path(F(Array.from({ length: n }, (_, i) => [x + Math.cos(i / n * TAU) * r, y + Math.sin(i / n * TAU) * r * sy])));
    svg += `<clipPath id="${id}"><path d="${shape}"/></clipPath>` + P0(shape, o.white ?? E.white) + `<g clip-path="url(#${id})">` + P0(circ(ix, iy, R + 0.35 * w / k), E.ink) + P0(circ(ix, iy, R * 0.93), o.col ?? E.iris) + P0(circ(ix, iy + R * 0.34, R * 0.62, 14, 0.6), o.colL ?? "#7fb0ac", ' opacity=".75"') + P0(circ(ix, iy, R * 0.56), "#10161c")
      + P0(poly([...U2, ...F(A.map(([x, y]) => T([x, y + 0.34]))).reverse()]), o.shade ?? "#22303c", ' opacity=".22"')
      + P0(circ(ix + 0.36 * R * (o.light ?? 1), iy - 0.4 * R, R * 0.3), "#ffffff") + ((o.wet ?? 0) + (e.wet ?? 0) > 0.05 ? P0(circ(ix - 0.35 * R * (o.light ?? 1), iy + 0.48 * R, R * 0.15), "#ffffff", ' opacity=".85"') + P0(poly([...F(B.map(([x, y]) => T([x, y - 0.17]))), ...L2_.slice().reverse()]), E.tear, ` opacity="${f1(clamp((o.wet ?? 0) + (e.wet ?? 0)) * 6) / 10 || 0.4}"`) : "") + `</g>`;
  }
  const lash = U2.slice(); { const q = lash[lash.length - 1], r = lash[lash.length - 3], g = (o.flick ?? 0.05) * k; lash.push([q[0] + (q[0] - r[0]) * 0.35 * clamp(nz * 2), q[1] - g * 0.12 + (q[1] - r[1]) * 0.2]); }
  svg += taperLine(L2_, w * (op < 0.12 ? 0.9 : 0.62), { a: 0.7, b: 0.5, st: 1, col: o.lineLo ?? E.ink }) + taperLine(lash, w * (o.lashW ?? 1.7) * lerp(0.75, 1, clamp(op * 2)), { a: 0.55, b: 0.25, st: 1 });
  if (o.crease !== false && op > 0.3) svg += taperLine(F(A.slice(4, -3).map(([x, y]) => T([x * 0.98, y - 0.34 - 0.1 * op]))), w * 0.5, { a: 0.5, b: 0.5, st: 1, col: o.line });
  return { svg, at: V.p(S.on(s * o.x, o.y)), hid: false, low: L2_ };
}
// a brow: typed thick leaf, [x, y, half height] from the nose outward
export function brow(S, V, o) {
  const s = o.side, e = o.e, c = S.on(s * o.pts[1][0], o.pts[1][1]), a = Math.atan2(c[0], c[2]); if (V.rot([Math.sin(a), 0, Math.cos(a)])[2] < 0.02) return "";
  const n = o.pts.length - 1, q = o.pts.map(([x, y, h], i) => { const u = i / n; return [s * (x - (e.kn ?? 0) * (1 - u)), y - lerp(e.bi ?? 0, e.bo ?? 0, ss(0, 1, u)) - (e.arch ?? 0) * Math.sin(Math.PI * u), h]; });
  const A = q.map(([x, y, h]) => [x, y - h]), B = q.map(([x, y, h]) => [x, y + h * 0.8]).reverse(), pt = path([...A, ...B].map(([x, y], i) => { const p = V.p(S.on(x, y, 0.006)); return i === n || i === 0 ? [...p, 1] : p; })); return (o.ink ? form([pt], o.col, lineW(V.k) * 0.7) : P0(pt, o.col)) + (o.over?.(q) ?? "");
}
// the mouth: closed line or an open shape with a dark inside, a row of teeth, a tongue. mo = opening (hh), mw width, ms corners up, mr how round, mt teeth pressed together 0..1, wob = trembling
export function mouth(S, V, o) {
  const e = o.e, F = DOWN(S, V), a = V.rot([0, 0, 1])[2]; if (a < -0.12) return { svg: "", at: V.p(S.on(0, o.y)) };
  const k = V.k, w = lineW(k), tk = o.talk ?? 0, mo = Math.max(0, (e.mo ?? 0) + tk * (o.talkH ?? 0.075)), W = o.w * (e.mw ?? 1) * (1 - 0.14 * tk) * lerp(1, 0.78, (e.mr ?? 0) * clamp(mo * 12)), ms = (e.ms ?? 0) * 0.022, sk = (e.skew ?? 0), tr = (e.wob ?? 0) * 0.005 * Math.sin((o.t ?? 0) * 31), r = e.mr ?? 0;
  const X = [-1, -0.6, -0.22, 0, 0.22, 0.6, 1], top = X.map((x, i) => [x * W, o.y - ms * (Math.abs(x) ** 1.6) * 1.1 - mo * 0.34 * (1 - x * x) ** lerp(0.75, 0.5, r) + (i === 3 ? 0.0035 : 0) + sk * x * 0.01 + tr * Math.cos(x * 5)]), bot = X.map((x) => [x * W, o.y - ms * (Math.abs(x) ** 1.6) * 1.1 + mo * 0.66 * (1 - x * x) ** lerp(0.8, 0.5, r) + sk * x * 0.01 + tr * Math.cos(x * 5)]);
  const A = F(sample(top, 3), 0.004), B = F(sample(bot, 3), 0.004); let svg = "";
  if (mo > 0.007) {
    const d = poly([...A, ...B.slice().reverse()]), id = EG.uid("m"), mt = e.mt ?? 0; svg += `<clipPath id="${id}"><path d="${d}"/></clipPath>` + P0(d, o.inside ?? "#3b2620") + `<g clip-path="url(#${id})">`;
    if (mt < 0.6) svg += P0(path(F([[-W * 0.6, o.y + mo * 0.7], [-W * 0.3, o.y + mo * 0.36], [W * 0.05, o.y + mo * 0.32], [W * 0.4, o.y + mo * 0.4], [W * 0.62, o.y + mo * 0.75], [0, o.y + mo * 1.1]])), o.tongue ?? "#86604a");
    const th = Math.max(0.016, mo * 0.26) * (1 - mt) + mo * 1.4 * mt, tp = top.map(([x, y]) => [x * 0.98, y + th]); if (mo > 0.022 || mt > 0.3) svg += P0(poly([...A, ...F(sample(tp, 3), 0.004).reverse()]), o.teeth ?? "#f4ead8"); if (mt > 0.3) svg += taperLine(F(sample(X.map((x) => [x * W, o.y - ms * Math.abs(x) + mo * 0.12]), 3), 0.004), w * 0.5, { a: 0.2, b: 0.2, st: 1 }) + [-0.45, 0, 0.45].map((x) => taperLine(F([[x * W, o.y - mo * 0.4], [x * W, o.y + mo * 0.12], [x * W, o.y + mo * 0.7]], 0.004), w * 0.35, { a: 0, b: 0, st: 1 })).join("");
    svg += `</g>` + `<path d="${d}" fill="none" stroke="${E.ink}" stroke-width="${f1(w * 0.72)}" stroke-linejoin="round"/>`;
  } else svg += taperLine(A, w * 1.05, { a: 0.35, b: 0.35, st: 1 });
  if (o.lip !== false) svg += taperLine(F([[-W * 0.36, o.y + mo * 0.66 + 0.036], [0, o.y + mo * 0.66 + 0.043], [W * 0.36, o.y + mo * 0.66 + 0.036]]), w * 0.55, { a: 0.5, b: 0.5, col: o.line });
  const cn = Math.max(0, Math.abs(e.ms ?? 0) - 0.25) * 0.8; if (cn > 0.05) for (const s of [-1, 1]) { const q = [s * W, o.y - ms * 1.1]; svg += taperLine(F([[q[0] + s * 0.004, q[1] - 0.012], [q[0] + s * 0.014, q[1]], [q[0] + s * 0.007, q[1] + 0.013]]), w * 0.6 * Math.min(1, cn * 2), { a: 0.5, b: 0.5 }); }
  return { svg, at: V.p(S.on(0, o.y + mo * 0.1)), low: V.p(S.on(0, o.y + mo * 0.66)) };
}
// an ear: typed outline (b = to the back, y), it stands off the head by `off` deg
export function ear(S, V, o) {
  const s = o.side, b0 = S.at(S.vOf(o.y, s * (o.phi ?? 90)), s * (o.phi ?? 90)), a = (o.off ?? 32) * D, T = ([b, y]) => V.p([b0[0] + s * (Math.sin(a) * b - 0.012), o.y + y * (o.s ?? 1), b0[2] - Math.cos(a) * b]), z = V.P(b0)[2], w = lineW(V.k), z1 = V.rot([s, 0, 0])[2];
  const R = [[-0.02, -0.07], [0.02, -0.105], [0.075, -0.105], [0.115, -0.055], [0.108, 0.01], [0.075, 0.055], [0.055, 0.1], [0.02, 0.115], [-0.015, 0.075]].map(([b, y]) => [b * (o.s ?? 1), y]);
  const d = path(R.map(T)), id = EG.uid("a"); let svg = form([d], o.skin, w) + `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">` + P0(path([[0.0, -0.04], [0.045, -0.072], [0.08, -0.045], [0.07, 0.01], [0.04, 0.045], [0.015, 0.05]].map(([b, y]) => T([b * (o.s ?? 1), y]))), o.skinS, ' opacity=".75"') + `</g>`;
  if (z1 > -0.1) svg += taperLine([[0.0, -0.062], [0.05, -0.078], [0.086, -0.045], [0.075, 0.005], [0.05, 0.035]].map(([b, y]) => T([b * (o.s ?? 1), y])), w * 0.5, { a: 0.4, b: 0.5 }) + taperLine([[0.005, 0.0], [0.035, -0.02], [0.042, 0.02], [0.02, 0.05]].map(([b, y]) => T([b * (o.s ?? 1), y])), w * 0.5, { a: 0.5, b: 0.5 });
  return { svg: `<g>${svg}</g>`, z, at: T([0.05 * (o.s ?? 1), 0]) };
}
// skin: the outline of the head, inked, two tones, what lies on it is clipped to it
export function skinForm(d, V, c, inside, o = {}) { const id = EG.uid("f"), k = V.k, lt = o.light ?? 1, q = o.sh ?? 0.06; return `<defs><path id="${id}" d="${d}"/></defs><clipPath id="${id}c"><use href="#${id}"/></clipPath><use href="#${id}" fill="${E.ink}" stroke="${E.ink}" stroke-width="${f1(lineW(k) * 2)}" stroke-linejoin="round"/><use href="#${id}" fill="${c.s}"/><g clip-path="url(#${id}c)"><use href="#${id}" x="${f1(q * k * lt)}" y="${f1(-q * 0.55 * k)}" fill="${c.f}"/>${inside}</g>`; }
// one hand-cut rim of light: what is left of the shape d when the same shape is moved away from the light
export const rimArt = (d, V, r, q = 1) => { if (!r || !d) return ""; const id = EG.uid("r"), z = Math.max(3.5, 0.02 * V.k) * q, dx = -(r.side ?? 1) * z, dy = z * 0.45; const e = d.replace(/M(-?[\d.]+)[ ,]?(-?[\d.]+)/g, (_, x, y) => `M${f1(+x + dx)} ${f1(+y + dy)}`); return `<clipPath id="${id}"><path d="${d}"/></clipPath><path clip-path="url(#${id})" d="${d}${e}" fill-rule="evenodd" fill="${r.col ?? E.rim}" opacity="${r.a ?? 0.9}"/>`; };
// the same for a heap of locks: the heap in the colour of the light, the heap moved away from it in its own colour on top
export const rimHeap = (L, V, r, col) => { if (!r) return ""; const d = L.join(""), id = EG.uid("r"), k = V.k, o = V.p([0, 0, 0]), z = Math.max(4, 0.022 * V.k); return `<defs><path id="${id}" d="${d}"/></defs><clipPath id="${id}y"><path d="M${f1(o[0] - 2 * k)} ${f1(o[1] - 2 * k)}h${f1(4 * k)}v${f1(2.3 * k)}h${f1(-4 * k)}Z"/></clipPath><clipPath id="${id}c"><use href="#${id}"/></clipPath><g clip-path="url(#${id}c)"><use href="#${id}" clip-path="url(#${id}y)" fill="${mix(r.col ?? E.rim, col, 1 - (r.a ?? 0.9))}"/><use href="#${id}" x="${f1(-(r.side ?? 1) * z)}" y="${f1(z * 0.4)}" fill="${col}"/></g>`; };
export const blinkNow = (t, seed = 1) => { const i = Math.floor(t / 2.9 + seed * 0.37), a = (i - seed * 0.37) * 2.9 + 0.5 + 1.7 * hash(i * 7 + seed * 13), u = (t - a) / 0.2; return u > 0 && u < 1 ? Math.sin(Math.PI * u) ** 0.7 : 0; };
export const exprOf = (T, e, base) => { if (e == null) return { ...base }; if (typeof e === "string") { if (!T[e]) throw new Error(`eg head: no expression "${e}" (have ${Object.keys(T).join(", ")})`); return { ...base, ...T[e] }; } if (e.mix) { const [a, b, u] = e.mix, A = exprOf(T, a, base), B = exprOf(T, b, base), o = {}; for (const q in base) o[q] = lerp(A[q], B[q], sm(u)); return o; } return { ...base, ...(e.name ? T[e.name] : {}), ...Object.fromEntries(Object.entries(e).filter(([q, v]) => q !== "name" && v !== undefined)) }; };
export const B0 = { open: 1, low: 0, sq: 0, slant: 0, bi: 0, bo: 0, kn: 0, arch: 0, mo: 0, mw: 1, ms: 0, mr: 0, mt: 0, skew: 0, wob: 0, bl: 0.5, wet: 0, tear: 0, iris: 1, pit: 0, arc: 0, lx: 0, ly: 0 };
// one drop on the skin: clear, with a dark lower edge and a point of light
export const bead = (x, y, r) => (r < 0.8 ? "" : `<g stroke="${E.ink}" stroke-opacity=".45" stroke-width="${f1(r * 0.3)}">${drop(x, y, r).replaceAll(E.tear, E.tear)}</g><circle cx="${f1(x + r * 0.3)}" cy="${f1(y - r * 0.5)}" r="${f1(r * 0.32)}" fill="#ffffff"/>`);
// drops and streams that run over a face. L = start points [x, y], they slide down with t
export function drops(S, V, o) {
  const F = DOWN(S, V); let s = ""; for (let i = 0; i < o.n; i++) { const h = (q) => hash(i * 17 + q + (o.seed ?? 1) * 101), per = 2.6 + 3 * h(1), u = (((o.t ?? 0) / per + h(2)) % 1), x0 = (h(3) * 2 - 1) * 0.31, y0 = lerp(-0.1, 0.32, h(4)), y = y0 + 0.2 * ss(0.45, 1, u) ** 1.5, x = x0 * (1 - 0.15 * u), p3 = S.on(x, y), a = Math.atan2(p3[0], p3[2]), nz = V.rot([Math.sin(a), 0, Math.cos(a)])[2]; if (nz < 0.25 || Math.abs(x) < 0.05) continue; const p = F([[x, y]])[0], g = ss(0, 0.12, u) * (1 - ss(0.92, 1, u)) * o.a; s += bead(p[0], p[1], V.k * (0.011 + 0.007 * h(5)) * g); } return s;
}
export function stream(S, V, o) {   // a tear track: from under the eye over the cheek to the jaw
  if (o.a <= 0.02 || V.rot([o.side, 0, 0])[2] < -0.72) return ""; const s = o.side, F = DOWN(S, V), a = clamp(o.a), P = [[s * (o.x + 0.012), o.y + 0.07], [s * (o.x + 0.034), o.y + 0.15], [s * (o.x + 0.012), o.y + 0.23], [s * (o.x - 0.022), o.y + 0.31], [s * (o.x - 0.05), o.y + 0.375]], n = 1 + Math.ceil(a * 3), L = sample(P, 4).slice(0, Math.round(a * 16) + 1); if (L.length < 3) return ""; const p3 = S.on(P[1][0], P[1][1]), nz = V.rot([Math.sin(Math.atan2(p3[0], p3[2])), 0, Math.cos(Math.atan2(p3[0], p3[2]))])[2]; if (nz < 0.3) return ""; void n;
  const q = F(L), k = V.k; let r = taperLine(q, k * 0.019, { col: E.tear, a: 0.3, b: 0.15, op: 0.62, st: 1 }) + taperLine(q.map((p) => [p[0] + 0.006 * k, p[1]]), k * 0.006, { col: "#ffffff", a: 0.4, b: 0.4, op: 0.9, st: 1 }); if (o.run !== false) { const u = ((o.t ?? 0) * 0.6 + (o.seed ?? 0)) % 1, j = Math.min(q.length - 1, Math.floor(u * q.length)); r += bead(q[j][0], q[j][1], k * 0.016 * Math.sin(Math.PI * u)); } return r;
}

// ---------- a region of the surface as one closed outline (marching squares on the grid, exact at the border and at the silhouette)
const GR = new WeakMap();
function gridOf(S, lift, nr, nc) {
  let c = GR.get(S); if (!c) GR.set(S, (c = new Map())); const key = `${lift}/${nr}/${nc}`; if (c.has(key)) return c.get(key);
  const L = typeof lift === "function" ? lift : () => lift, P = [], N = [];
  for (let i = 0; i <= nr; i++) { const v = i / nr; P.push([]); N.push([]); for (let j = 0; j < nc; j++) { const f = -180 + j * 360 / nc, at = (a, b) => S.at(a, b, L(a, b)); P[i].push(at(v, f)); const e = 0.012, vv = clamp(v, 0.02, 0.985), a = at(vv - e, f), b = at(vv + e, f), l = at(vv, f - 2), r = at(vv, f + 2), u = [0, 1, 2].map((q) => b[q] - a[q]), w = [0, 1, 2].map((q) => r[q] - l[q]); let n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; const ln = Math.hypot(...n) || 1, m = at(vv, f), out = n[0] * m[0] + n[1] * (m[1] - 0.0) * 0.6 + n[2] * m[2] < 0 ? -1 : 1; N[i].push(n.map((q) => q / ln * out)); } }
  const g = { P, N }; c.set(key, g); return g;
}
export function region(S, V, inside, o = {}) {
  const nr = o.nr ?? 26, nc = o.nc ?? 52, lift = o.lift ?? 0, G = gridOf(S, lift, nr, nc), k = V.k, F = [], H = [], Q = [], lt = o.light;
  const top = [0, 1, 2].map((q) => G.P[0].reduce((a, p) => a + p[q], 0) / nc);   // the pole: one point, so no hole stays at the crown
  for (let i = -2; i <= nr + 1; i++) { const ii = clamp(i, 0, nr), pad = i < -1 || i > nr; F.push([]); H.push([]); Q.push([]); for (let j = 0; j < nc; j++) { const p = i < 0 ? top : G.P[ii][j], n = V.rot(i < 0 ? [0, -1, 0] : G.N[ii][j]); Q[i + 2].push(p); F[i + 2].push(pad ? -1 : n[2] - (o.face ?? 0)); let h = inside(p, -180 + j * 360 / nc, ii / nr); if (lt) h = Math.min(h, (o.dark ?? 0.1) - (n[0] * lt[0] + n[1] * lt[1] + n[2] * lt[2])); H[i + 2].push(h); } }
  const R = nr + 4, on = (i, j) => F[i][j] > 0 && H[i][j] > 0, id = (i, j) => i * nc + ((j % nc) + nc) % nc, X = new Map();
  const cross = (a, b) => {   // a inside, b outside (grid indices)
    const [ai, aj] = a, [bi, bj] = b, t1 = F[bi][bj] <= 0 ? F[ai][aj] / (F[ai][aj] - F[bi][bj]) : 2, t2 = H[bi][bj] <= 0 ? H[ai][aj] / (H[ai][aj] - H[bi][bj]) : 2, t = Math.min(t1, t2, 1), p = Q[ai][aj].map((v, q) => lerp(v, Q[bi][bj][q], t)); return { p, own: t2 < t1 };
  };
  const seg = [], ek = (a, b) => { const x = id(...a), y = id(...b); return x < y ? `${x}_${y}` : `${y}_${x}`; }, pt = (a, b) => { const q = ek(a, b); if (!X.has(q)) X.set(q, on(a[0], a[1]) ? cross(a, b) : cross(b, a)); return q; };
  for (let i = 0; i < R - 1; i++) for (let j = 0; j < nc; j++) {
    const j1 = (j + 1) % nc, C = [[i, j], [i, j1], [i + 1, j1], [i + 1, j]], b = C.map((c) => on(...c)), n = b.filter(Boolean).length; if (!n || n === 4) continue;
    // walk round the cell: every change in -> out starts, out -> in ends a line (inside always on the same hand)
    const out = [], inn = []; for (let e = 0; e < 4; e++) { const f = (e + 1) % 4; if (b[e] && !b[f]) out.push(pt(C[e], C[f])); else if (!b[e] && b[f]) inn.push(pt(C[f], C[e])); }
    if (out.length === 1) seg.push([out[0], inn[0]]); else { seg.push([out[0], inn[0]], [out[1], inn[1]]); }
  }
  const next = new Map(); for (const [a, b] of seg) next.set(a, b); const seen = new Set(), loops = [];
  for (const [a] of seg) { if (seen.has(a)) continue; const L = []; let c = a, g = 0; while (c && !seen.has(c) && g++ < 4000) { seen.add(c); L.push(X.get(c)); c = next.get(c); } if (L.length > 2) loops.push(L); }
  const tol = Math.max(k < 135 ? 0.6 : 0.4, (o.tol ?? 0.0035) * k); let d = ""; const edges = [], raw = [];
  for (const L of loops) {
    const P = L.map((q) => { const s = V.P(q.p); return [s[0], s[1], q.own, q.p]; }), bx = Math.max(...P.map((p) => p[0])) - Math.min(...P.map((p) => p[0])), by = Math.max(...P.map((p) => p[1])) - Math.min(...P.map((p) => p[1])); if (Math.max(bx, by) < 0.03 * k) continue;
    const n = P.length, cor = P.map((p, i) => p[2] !== P[(i + 1) % n][2] || p[2] !== P[(i + n - 1) % n][2]), K = simplify(P, tol, cor); d += path(K.map((i) => (cor[i] && o.corners !== false ? [P[i][0], P[i][1], 1] : [P[i][0], P[i][1]]))); raw.push(P);
    if (P.some((p) => p[2])) { let s = P.findIndex((p, i) => p[2] && !P[(i + n - 1) % n][2]); const all = s < 0; if (all) s = 0; let run = []; for (let q = 0; q <= n; q++) { const p = P[(s + q) % n]; if (p[2] && (q < n || all)) run.push(p); else { if (run.length > 2) edges.push(run); run = []; } } if (run.length > 2) edges.push(run); }
  }
  return { d, edges: edges.map((r) => { const K = simplify([...r], tol, [], true); return K.map((i) => r[i]); }), raw };
}
function simplify(P, tol, keep = [], open = false) {   // -> indices kept (Douglas-Peucker; a loop is split at its two furthest points)
  const n = P.length, use = new Uint8Array(n + 1), go = (a, b) => { if (b - a < 2) return; const A = P[a % n], B = P[b % n], dx = B[0] - A[0], dy = B[1] - A[1], l = Math.hypot(dx, dy); let m = -1, md = tol; for (let i = a + 1; i < b; i++) { const p = P[i % n], q = l < 1e-6 ? Math.hypot(p[0] - A[0], p[1] - A[1]) : Math.abs((p[0] - A[0]) * dy - (p[1] - A[1]) * dx) / l; if (q > md) { md = q; m = i; } } if (m < 0) return; use[m % n] = 1; go(a, m); go(m, b); };
  if (open) { use[0] = use[n - 1] = 1; go(0, n - 1); } else { let f = 0, fd = -1; for (let i = 1; i < n; i++) { const q = Math.hypot(P[i][0] - P[0][0], P[i][1] - P[0][1]); if (q > fd) { fd = q; f = i; } } use[0] = use[f] = 1; go(0, f); go(f, n); const q1 = Math.floor(f / 2), q2 = Math.floor((f + n) / 2); use[q1] = use[q2 % n] = 1; }
  const R = []; for (let i = 0; i < n; i++) if (use[i] || keep[i]) R.push(i); return R;
}
// a curve typed on the surface as [phi, y] points: only the parts that face us, as lists of screen points
export function onSkin(S, V, L, o = {}) {
  const C = sample(L, o.st ?? 4), runs = [[]], lift = o.lift ?? 0; for (const [phi, y] of C) { const v = S.vOf(y, phi), p = S.at(v, phi, lift), a = S.at(v, phi + 3, lift), b = S.at(v, phi - 3, lift), c = S.at(Math.min(0.99, v + 0.012), phi, lift), e = S.at(Math.max(0.01, v - 0.012), phi, lift), t = a.map((q, i) => q - b[i]), u = c.map((q, i) => q - e[i]), n0 = [u[1] * t[2] - u[2] * t[1], u[2] * t[0] - u[0] * t[2], u[0] * t[1] - u[1] * t[0]], g = n0[0] * p[0] + n0[2] * p[2] < 0 ? -1 : 1, n = V.rot(n0), nz = g * n[2] / (Math.hypot(...n) || 1); if (nz * (o.sign ?? 1) > (o.min ?? 0.06)) { const s = V.P(p); runs[runs.length - 1].push(s.slice(0, 2)); } else if (runs[runs.length - 1].length) runs.push([]); } return runs.filter((r) => r.length > 2);
}
// strokes on the surface: all of one colour are ONE path of slim leaves (small files)
export function leaf(L, w, a = 0.35, b = 0.5) { const K = simplify(L, 0.45, [], true).map((i) => L[i]), P = K.length > 7 ? K.filter((_, i) => i === 0 || i === K.length - 1 || i % 2 === 0) : K, n = P.length - 1, A = [], B = []; if (n < 1) return ""; const D0 = [0]; for (let i = 1; i <= n; i++) D0.push(D0[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); if (D0[n] < w) return ""; if (n === 1) P.splice(1, 0, [(P[0][0] + P[1][0]) / 2, (P[0][1] + P[1][1]) / 2]), D0.splice(1, 0, D0[1] / 2); const m = P.length - 1; for (let i = 0; i <= m; i++) { const q = P[Math.max(0, i - 1)], r = P[Math.min(m, i + 1)], l = Math.hypot(r[0] - q[0], r[1] - q[1]) || 1, u = D0[i] / D0[m], h = w / 2 * Math.max(0.1, Math.min(1, a > 0 ? 0.1 + u / a : 1, b > 0 ? 0.1 + (1 - u) / b : 1)), nx = -(r[1] - q[1]) / l * h, ny = (r[0] - q[0]) / l * h; A.push([P[i][0] + nx, P[i][1] + ny, i === 0 || i === m ? 1 : 0]); B.push([P[i][0] - nx, P[i][1] - ny, i === 0 || i === m ? 1 : 0]); } return path([...A, ...B.reverse()]); }
export const strokesOn = (S, V, L, w, o = {}) => { const d = L.flatMap((c) => onSkin(S, V, c, o)).map((r) => leaf(r, w, o.a ?? 0.35, o.b ?? 0.5)).join(""); return d ? `<path d="${d}" fill="${o.col ?? E.ink}"${(o.op ?? 1) < 1 ? ` opacity="${o.op}"` : ""}/>` : ""; };

// a finished picture of people made lighter: every straight-line outline loses the points nobody sees (tol px)
const once = (svg) => { const n = new Map(); for (const m of svg.matchAll(/ d="([^"]{120,})"/g)) n.set(m[1], (n.get(m[1]) ?? 0) + 1); const ids = new Map(); let defs = ""; for (const [d, c] of n) if (c > 1) { const id = EG.uid("o"); ids.set(d, id); defs += `<path id="${id}" d="${d}"/>`; } return ids.size ? `<defs>${defs}</defs>` + svg.replace(/<path((?: [a-z-]+="[^"]*")*?) d="([^"]{120,})"([^>]*)\/>/g, (all, a, d, b) => (ids.has(d) && !/ id="/.test(a + b) ? `<use href="#${ids.get(d)}"${a}${b}/>` : all)) : svg; };   // an outline that is written more than once is written once
export const lighten = (svg, tol = 0.35) => once(svg.replace(/ d="([^"]*)"/g, (all, d) => { if (d.length < 90 || /[a-zA-KN-Y]/.test(d)) return all; return ` d="${d.replace(/M([^MZ]*)(Z?)/g, (_, b, z) => { const P = b.split("L").map((q) => { const v = q.trim().split(/[ ,]+/); return [+v[0], +v[1]]; }); if (P.length < 5 || P.some((p) => Number.isNaN(p[0] + p[1]))) return `M${b}${z}`; const K = simplify(P, tol, [], !z), Q = K.map((i) => P[i]); let x = Q[0][0], y = Q[0][1], o = `M${f1(x)} ${f1(y)}l`; for (let i = 1; i < Q.length; i++) { const dx = f1(Q[i][0] - x), dy = f1(Q[i][1] - y); o += (i > 1 && dx[0] !== "-" ? " " : "") + dx + (dy[0] === "-" ? "" : " ") + dy; x = Math.round((x + +dx) * 10) / 10; y = Math.round((y + +dy) * 10) / 10; } return o + (z || ""); })}"`; }));

// runs of short bows that hardly turn become one bow (error far under half a pixel): from cast/pe-home.mjs
const bow = (d, k) => d.replace(/M(-?[\d.]+)[ ,]?(-?[\d.]+)c([^A-Zabd-z]*)(Z?)/g, (m, x, y, q, z) => {
  const v = q.match(/-?(?:\d+\.?\d*|\.\d+)/g)?.map(Number); if (!v || v.length % 6 || v.length < 18) return m; const S = []; for (let i = 0; i < v.length; i += 6) S.push(v.slice(i, i + 6)); const T0 = (s) => { for (const [a, b] of [[s[0], s[1]], [s[2], s[3]], [s[4], s[5]]]) if (Math.hypot(a, b) > 0.15) return Math.atan2(b, a); return null; }, T1 = (s) => { for (const [a, b] of [[s[4] - s[2], s[5] - s[3]], [s[4] - s[0], s[5] - s[1]], [s[4], s[5]]]) if (Math.hypot(a, b) > 0.15) return Math.atan2(b, a); return null; }, turn = (a, b) => Math.abs(((b - a) / D + 900) % 360 - 180), flat = (s, a) => Math.hypot(s[4], s[5]) < 1.2 || turn(a, Math.atan2(s[5], s[4])) < 4, out = [];
  for (let i = 0; i < S.length;) { let j = i + 1, ex = S[i][4], ey = S[i][5], a0 = T0(S[i]), a1 = T1(S[i]), sum = a0 == null || a1 == null ? 0 : turn(a0, a1); while (j < S.length) { const b0 = T0(S[j]), b1 = T1(S[j]), nx = ex + S[j][4], ny = ey + S[j][5]; if (a0 == null || b0 == null || a1 == null || b1 == null) break; const t = turn(a1, b0) + turn(b0, b1); if (!flat(S[j], b0) || !flat(S[i], a0) || sum + t > 14 || turn(a1, b0) > 6 || Math.hypot(nx, ny) > 0.4 * k) break; sum += t; ex = nx; ey = ny; a1 = b1; j++; }
    if (j === i + 1) out.push(S[i]); else { const L = Math.hypot(ex, ey) / 3; out.push([Math.cos(a0) * L, Math.sin(a0) * L, ex - Math.cos(a1) * L, ey - Math.sin(a1) * L, ex, ey]); } i = j; }
  if (out.length === S.length) return m; const n = (w) => { const r = Math.round(w * 10) / 10; return (Object.is(r, -0) ? "0" : String(r)).replace(/^(-?)0\./, "$1."); }; return `M${x} ${y}c${out.map((s) => s.map(n).join(" ")).join(" ").replace(/ -/g, "-")}${z}`; });
export const lightC = (svg, k) => svg.replace(/ d="(M[^"]*c[^"]*)"/g, (m, d) => ` d="${bow(d, k)}"`);
