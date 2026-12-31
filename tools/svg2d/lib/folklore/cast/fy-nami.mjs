// The ladle (Funayurei): NAMI'S HEAD (designer P, 23 Dec 2026) + the small head kit both living heads are drawn with. Truth: ref/crop-nami-grandpa, crop-nami-boat, key-I6, key-I7.
// ============================== USAGE ==============================
//   import { namiHead, NAMI_EXPR } from "./fy-nami.mjs";      every frame: FY.resetIds() + FY.mood(..) first
//   namiHead({ x, y (head centre), k (px per hh, crown to chin), yaw (+ = screen right, 0 front, 180 from behind; every angle works), pitch (+ down), roll (+ clockwise),
//              expr (a name of NAMI_EXPR | { mix: [from, to, u] } | own numbers { name: "hope", mo: .05 }), look [lx, ly] -1..1 (screen), talk 0..1 (how far the mouth is open right now), blink 0..1 (left out = by itself, seeded), t, seed,
//              wet 0..1 (hair stuck to the face, drops), tears 0..1, wind [dx, dy] hh (the loose hair goes that way), rim { side: -1 | 1, col, a }, light 1 | -1 (from screen right | left) })
//     -> { back, front, at: { crown, chin, mouth, nose, eyeL, eyeR, earL, earR, neckTop, cheekL, cheekR } }      DRAW: back, neck and body, front.   L / R = HER left / right
//   Expressions: calm search hope itsYou refuse waiting drenched strength joy joyBreaks listen dawn stops afraid cry brave + the base's five feelings (faces). mix two of them, never cut.
//   In a move of the base: st.face = { expr, look, talk, blink, tears } and st.wet, st.wind, st.rim (fy-moves.mjs does it).
//   Budget: about 25-45 KB. Gate: owner "nami".
// ===================================================================
import * as FY from "../../legend-fy-look.mjs";
import { path, sample, tubePts, taperLine, lineW, f1, drop } from "./fy-hands.mjs";
import { logHead } from "../../limbs.mjs";
const { M, E, hash, clamp, lerp, mix } = FY, D = Math.PI / 180, TAU = Math.PI * 2;
export const sm = (u) => { u = clamp(u); return u * u * (3 - 2 * u); }, ss = (a, b, v) => sm((v - a) / (b - a));
const L2 = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));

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
export const poly = (P) => "M" + P.map((p) => `${f1(p[0])} ${f1(p[1])}`).join("L") + "Z";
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
  const C3 = lockLine(S, l, o), C = C3.map(V.P), k = V.k, n = C.length - 1, cut = l.cut ?? 0.12, thick = l.thick ?? 0.03;
  const side = C3.map((p, i) => { const phi = Math.atan2(p[0], p[2]), t = V.rot([Math.cos(phi), 0, -Math.sin(phi)]); return Math.hypot(t[0], t[1]); });
  const h = (u) => { const i = Math.min(n - 1, Math.floor(u * n)), e = u * n - i, f = lerp(side[i], side[i + 1], e), pr = (0.62 + 0.38 * ss(0, 0.3, u)) * (1 - (1 - cut) * clamp((u - (l.pt ?? 0.55)) / (1 - (l.pt ?? 0.55))) ** 1.6); return k * pr * Math.hypot((l.w ?? 0.09) * f, thick); };
  const c2 = C.map((p) => p.slice(0, 2)), pts = tubePts(c2, h, { tip: false }); return { d: path(pts.map((p, i) => (i === n || i === n + 1 ? [...p, 1] : p))), C: c2, h, z: C.reduce((a, p) => a + p[2], 0) / C.length, zTip: C[Math.round(n * 0.7)][2], l };
}
// fine lines along a lock: one flat path of leaf-shaped strokes (small files)
export const blades = (L, col, op = 1) => { const d = L.map(([a, m, b, w]) => { const x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y) || 1, nx = -y / l * w, ny = x / l * w; return `M${f1(a[0])} ${f1(a[1])}Q${f1(m[0] + nx)} ${f1(m[1] + ny)} ${f1(b[0])} ${f1(b[1])}Q${f1(m[0] - nx)} ${f1(m[1] - ny)} ${f1(a[0])} ${f1(a[1])}Z`; }).join(""); return P0(d, col, op < 1 ? ` opacity="${op}"` : ""); };
export const along = (q, u0, u1, off, w) => { const n = q.C.length - 1, at = (u) => { const j = Math.min(n - 1, Math.floor(u * n)), e = u * n - j, a = q.C[j], b = q.C[j + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, h = q.h(u) * off; return [lerp(a[0], b[0], e) - (b[1] - a[1]) / l * h, lerp(a[1], b[1], e) + (b[0] - a[0]) / l * h]; }, a = at(u0), b = at(u1), c = at((u0 + u1) / 2); return [a, [2 * c[0] - (a[0] + b[0]) / 2, 2 * c[1] - (a[1] + b[1]) / 2], b, w]; };
export const strand = (q, u0, u1, off, w, col, op = 1) => { const n = q.C.length - 1, L = []; for (let i = 0; i <= 6; i++) { const u = lerp(u0, u1, i / 6), j = Math.min(n - 1, Math.floor(u * n)), e = u * n - j, a = q.C[j], b = q.C[j + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, h = q.h(u) * off; L.push([lerp(a[0], b[0], e) - (b[1] - a[1]) / l * h, lerp(a[1], b[1], e) + (b[0] - a[0]) / l * h]); } return taperLine(L, w, { a: 0.3, b: 0.5, col, op, st: 1 }); };
const DOWN = (S, V) => (L, lift = 0) => L.map(([x, y]) => V.p(S.on(x, y, lift)));

// ---------- the eye. o = { x, y, w, h (half sizes in hh), side 1 | -1 (HER left = +1), e (expression), look, blink, ... }. All on the surface, so it narrows by itself when the head turns
const UP = [[-1, 0.16], [-0.72, -0.5], [-0.25, -0.94], [0.3, -0.96], [0.76, -0.56], [1, 0.02]], LO = [[-1, 0.16], [-0.62, 0.62], [-0.1, 0.86], [0.45, 0.76], [0.82, 0.42], [1, 0.02]];
export function eye(S, V, o) {
  const s = o.side, e = o.e, F = DOWN(S, V), c = S.on(s * o.x, o.y), nz = V.rot([Math.sin(Math.atan2(c[0], c[2])), 0, Math.cos(Math.atan2(c[0], c[2]))])[2]; if (nz < 0.05) return { svg: "", at: V.p(c), hid: true };
  const k = V.k, up0 = o.up ?? UP, lo0 = o.lo ?? LO, op = Math.max(0, (e.open ?? 1)) * (1 - (o.blink ?? 0)), low = clamp((e.low ?? 0) + (o.blink ?? 0) * 0.12 + (e.sq ?? 0) * 0.35, -0.3, 0.75), hgt = o.h * (op > 1 ? lerp(1, op, 0.8) : 1), sl = e.slant ?? 0;
  const loP = lo0.map(([x, y]) => [x, lerp(y, up0[0][1], low)]), upP = up0.map(([x, y], i) => [x, lerp(loP[i][1] * 0.92 + 0.05, y, Math.min(1, op)) + (op > 1 ? 0 : 0)]);
  const T = ([x, y]) => [s * (o.x + x * o.w), o.y + y * hgt + sl * x * o.h], A = sample(upP, 4), B = sample(loP, 4), w = lineW(k);
  const U2 = F(A.map(T)), L2_ = F(B.map(T)), shape = poly([...U2, ...L2_.slice().reverse()]), id = FY.uid("e"); let svg = "";
  if (op > 0.07) {
    const lk = o.look ?? [0, 0], R = o.iris * (e.iris ?? 1), ix = s * o.x + lk[0] * (o.w - R * 0.72) * 0.86, iy = o.y + 0.004 + lk[1] * (hgt - R * 0.6) * 0.62 + (o.dy ?? 0), circ = (x, y, r, n = 18, sy = 1) => path(F(Array.from({ length: n }, (_, i) => [x + Math.cos(i / n * TAU) * r, y + Math.sin(i / n * TAU) * r * sy])));
    svg += `<clipPath id="${id}"><path d="${shape}"/></clipPath>` + P0(shape, o.white ?? E.white) + `<g clip-path="url(#${id})">` + P0(circ(ix, iy, R + 0.35 * w / k), E.ink) + P0(circ(ix, iy, R * 0.93), o.col ?? "#6b3d24") + P0(circ(ix, iy + R * 0.34, R * 0.62, 14, 0.6), o.colL ?? "#a5683a", ' opacity=".75"') + P0(circ(ix, iy, R * 0.56), "#170d10")
      + P0(poly([...U2, ...F(A.map(([x, y]) => T([x, y + 0.34]))).reverse()]), o.shade ?? "#2a2238", ' opacity=".22"')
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
    const d = poly([...A, ...B.slice().reverse()]), id = FY.uid("m"), mt = e.mt ?? 0; svg += `<clipPath id="${id}"><path d="${d}"/></clipPath>` + P0(d, o.inside ?? "#3a1c22") + `<g clip-path="url(#${id})">`;
    if (mt < 0.6) svg += P0(path(F([[-W * 0.6, o.y + mo * 0.7], [-W * 0.3, o.y + mo * 0.36], [W * 0.05, o.y + mo * 0.32], [W * 0.4, o.y + mo * 0.4], [W * 0.62, o.y + mo * 0.75], [0, o.y + mo * 1.1]])), o.tongue ?? "#8a4a44");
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
  const d = path(R.map(T)), id = FY.uid("a"); let svg = form([d], o.skin, w) + `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">` + P0(path([[0.0, -0.04], [0.045, -0.072], [0.08, -0.045], [0.07, 0.01], [0.04, 0.045], [0.015, 0.05]].map(([b, y]) => T([b * (o.s ?? 1), y]))), o.skinS, ' opacity=".75"') + `</g>`;
  if (z1 > -0.1) svg += taperLine([[0.0, -0.062], [0.05, -0.078], [0.086, -0.045], [0.075, 0.005], [0.05, 0.035]].map(([b, y]) => T([b * (o.s ?? 1), y])), w * 0.5, { a: 0.4, b: 0.5 }) + taperLine([[0.005, 0.0], [0.035, -0.02], [0.042, 0.02], [0.02, 0.05]].map(([b, y]) => T([b * (o.s ?? 1), y])), w * 0.5, { a: 0.5, b: 0.5 });
  return { svg: `<g>${svg}</g>`, z, at: T([0.05 * (o.s ?? 1), 0]) };
}
// skin: the outline of the head, inked, two tones, what lies on it is clipped to it
export function skinForm(d, V, c, inside, o = {}) { const id = FY.uid("f"), k = V.k, lt = o.light ?? 1, q = o.sh ?? 0.06; return `<defs><path id="${id}" d="${d}"/></defs><clipPath id="${id}c"><use href="#${id}"/></clipPath><use href="#${id}" fill="${E.ink}" stroke="${E.ink}" stroke-width="${f1(lineW(k) * 2)}" stroke-linejoin="round"/><use href="#${id}" fill="${c.s}"/><g clip-path="url(#${id}c)"><use href="#${id}" x="${f1(q * k * lt)}" y="${f1(-q * 0.55 * k)}" fill="${c.f}"/>${inside}</g>`; }
// one hand-cut rim of light: what is left of the shape d when the same shape is moved away from the light
export const rimArt = (d, V, r, q = 1) => { if (!r || !d) return ""; const id = FY.uid("r"), z = Math.max(3.5, 0.02 * V.k) * q, dx = -(r.side ?? 1) * z, dy = z * 0.45; const e = d.replace(/M(-?[\d.]+)[ ,]?(-?[\d.]+)/g, (_, x, y) => `M${f1(+x + dx)} ${f1(+y + dy)}`); return `<clipPath id="${id}"><path d="${d}"/></clipPath><path clip-path="url(#${id})" d="${d}${e}" fill-rule="evenodd" fill="${r.col ?? E.rimLamp}" opacity="${r.a ?? 0.9}"/>`; };
// the same for a heap of locks: the heap in the colour of the light, the heap moved away from it in its own colour on top
export const rimHeap = (L, V, r, col) => { if (!r) return ""; const d = L.join(""), id = FY.uid("r"), k = V.k, o = V.p([0, 0, 0]), z = Math.max(4, 0.022 * V.k); return `<defs><path id="${id}" d="${d}"/></defs><clipPath id="${id}y"><path d="M${f1(o[0] - 2 * k)} ${f1(o[1] - 2 * k)}h${f1(4 * k)}v${f1(2.3 * k)}h${f1(-4 * k)}Z"/></clipPath><clipPath id="${id}c"><use href="#${id}"/></clipPath><g clip-path="url(#${id}c)"><use href="#${id}" clip-path="url(#${id}y)" fill="${mix(r.col ?? E.rimLamp, col, 1 - (r.a ?? 0.9))}"/><use href="#${id}" x="${f1(-(r.side ?? 1) * z)}" y="${f1(z * 0.4)}" fill="${col}"/></g>`; };
export const blinkNow = (t, seed = 1) => { const i = Math.floor(t / 2.9 + seed * 0.37), a = (i - seed * 0.37) * 2.9 + 0.5 + 1.7 * hash(i * 7 + seed * 13), u = (t - a) / 0.2; return u > 0 && u < 1 ? Math.sin(Math.PI * u) ** 0.7 : 0; };
export const exprOf = (T, e, base) => { if (e == null) return { ...base }; if (typeof e === "string") { if (!T[e]) throw new Error(`fy head: no expression "${e}" (have ${Object.keys(T).join(", ")})`); return { ...base, ...T[e] }; } if (e.mix) { const [a, b, u] = e.mix, A = exprOf(T, a, base), B = exprOf(T, b, base), o = {}; for (const q in base) o[q] = lerp(A[q], B[q], sm(u)); return o; } return { ...base, ...(e.name ? T[e.name] : {}), ...Object.fromEntries(Object.entries(e).filter(([q, v]) => q !== "name" && v !== undefined)) }; };
export const B0 = { open: 1, low: 0, sq: 0, slant: 0, bi: 0, bo: 0, kn: 0, arch: 0, mo: 0, mw: 1, ms: 0, mr: 0, mt: 0, skew: 0, wob: 0, bl: 0.5, wet: 0, tear: 0, iris: 1, pit: 0 };
// one drop on the skin: clear, with a dark lower edge and a point of light
export const bead = (x, y, r) => (r < 0.8 ? "" : `<g stroke="${E.ink}" stroke-opacity=".45" stroke-width="${f1(r * 0.3)}">${drop(x, y, r).replaceAll(M.glint, E.tear)}</g><circle cx="${f1(x + r * 0.3)}" cy="${f1(y - r * 0.5)}" r="${f1(r * 0.32)}" fill="#ffffff"/>`);
// drops and streams that run over a face. L = start points [x, y], they slide down with t
export function drops(S, V, o) {
  const F = DOWN(S, V); let s = ""; for (let i = 0; i < o.n; i++) { const h = (q) => hash(i * 17 + q + (o.seed ?? 1) * 101), per = 2.6 + 3 * h(1), u = (((o.t ?? 0) / per + h(2)) % 1), x0 = (h(3) * 2 - 1) * 0.31, y0 = lerp(-0.1, 0.32, h(4)), y = y0 + 0.2 * ss(0.45, 1, u) ** 1.5, x = x0 * (1 - 0.15 * u), p3 = S.on(x, y), a = Math.atan2(p3[0], p3[2]), nz = V.rot([Math.sin(a), 0, Math.cos(a)])[2]; if (nz < 0.25 || Math.abs(x) < 0.05) continue; const p = F([[x, y]])[0], g = ss(0, 0.12, u) * (1 - ss(0.92, 1, u)) * o.a; s += bead(p[0], p[1], V.k * (0.011 + 0.007 * h(5)) * g); } return s;
}
export function stream(S, V, o) {   // a tear track: from under the eye over the cheek to the jaw
  if (o.a <= 0.02 || V.rot([o.side, 0, 0])[2] < -0.72) return ""; const s = o.side, F = DOWN(S, V), a = clamp(o.a), P = [[s * (o.x + 0.012), o.y + 0.07], [s * (o.x + 0.034), o.y + 0.15], [s * (o.x + 0.012), o.y + 0.23], [s * (o.x - 0.022), o.y + 0.31], [s * (o.x - 0.05), o.y + 0.375]], n = 1 + Math.ceil(a * 3), L = sample(P, 4).slice(0, Math.round(a * 16) + 1); if (L.length < 3) return ""; const p3 = S.on(P[1][0], P[1][1]), nz = V.rot([Math.sin(Math.atan2(p3[0], p3[2])), 0, Math.cos(Math.atan2(p3[0], p3[2]))])[2]; if (nz < 0.3) return ""; void n;
  const q = F(L), k = V.k; let r = taperLine(q, k * 0.03, { col: E.tear, a: 0.3, b: 0.15, op: 0.6, st: 1 }) + taperLine(q.map((p) => [p[0] + 0.006 * k, p[1]]), k * 0.008, { col: "#ffffff", a: 0.4, b: 0.4, op: 0.9, st: 1 }); if (o.run !== false) { const u = ((o.t ?? 0) * 0.6 + (o.seed ?? 0)) % 1, j = Math.min(q.length - 1, Math.floor(u * q.length)); r += bead(q[j][0], q[j][1], k * 0.016 * Math.sin(Math.PI * u)); } return r;
}

// ================================================================== NAMI
// the surface of her face: round, soft cheeks, small chin
const NROWS = [[-0.475, -0.475, 0, 0, 0], [-0.462, -0.462, 0.12, 0.13, 0.15], [-0.41, -0.41, 0.235, 0.25, 0.29], [-0.31, -0.31, 0.32, 0.34, 0.395], [-0.19, -0.19, 0.36, 0.385, 0.43], [-0.06, -0.07, 0.374, 0.385, 0.425], [0.05, 0.03, 0.378, 0.372, 0.39], [0.15, 0.11, 0.376, 0.368, 0.34], [0.24, 0.17, 0.368, 0.364, 0.28], [0.32, 0.21, 0.338, 0.354, 0.22], [0.395, 0.245, 0.303, 0.338, 0.17], [0.452, 0.27, 0.247, 0.312, 0.13], [0.488, 0.29, 0.165, 0.26, 0.1], [0.5, 0.31, 0, 0.12, 0.05]];
const gs = (x, a) => Math.exp(-(x * x) / (a * a)), near2 = (v, a, b) => ss(a, b, v);
const NB = (x, y) => gs(x, 0.05) * 0.058 * Math.exp(-(((y - 0.225) / (y < 0.225 ? 0.085 : 0.034)) ** 2)) + gs(x, 0.075) * (0.018 * Math.exp(-(((y - 0.335) / 0.022) ** 2)) + 0.014 * Math.exp(-(((y - 0.385) / 0.02) ** 2)) + 0.02 * Math.exp(-(((y - 0.46) / 0.035) ** 2))) - gs(x, 0.16) * 0.016 * Math.exp(-(((y - 0.07) / 0.06) ** 2));
const NS = skull(NROWS, NB);
// her hair: an uneven bob she cut herself. Fringe with a gap over her right brow, short ends in front of the ears, long ends behind them that turn outward
const FRINGE = [{ phi: -66, y: 0.1, w: 0.075, d: -4, cut: 0.05 }, { phi: -52, y: 0.045, w: 0.085, d: -7 }, { phi: -38, y: -0.045, w: 0.085, d: -10 }, { phi: -25, y: -0.12, w: 0.08, d: -12 }, { phi: -12, y: -0.21, w: 0.07, d: -13 }, { phi: 2, y: -0.125, w: 0.07, d: 9 }, { phi: 13, y: -0.005, w: 0.082, d: 10, pt: 0.45, cut: 0.02 }, { phi: 25, y: -0.075, w: 0.085, d: 10 }, { phi: 38, y: -0.02, w: 0.085, d: 9 }, { phi: 51, y: 0.045, w: 0.085, d: 7 }, { phi: 66, y: 0.12, w: 0.075, d: 4, cut: 0.05 }];
const SIDE = [{ phi: -82, y: 0.03, w: 0.085, d: -4, short: 1 }, { phi: 82, y: 0.035, w: 0.085, d: 4, short: 1 }];
const LONG = [-104, -116, -129, -142, -155, -168, 180, 168, 155, 142, 129, 116, 104].map((phi, i) => ({ phi, y: [0.42, 0.5, 0.45, 0.53, 0.47, 0.54, 0.48, 0.545, 0.47, 0.535, 0.44, 0.51, 0.41][i], w: [0.095, 0.115, 0.11, 0.12, 0.115, 0.12, 0.115, 0.12, 0.115, 0.12, 0.11, 0.115, 0.095][i], d: [9, 7, 3, -3, 2, -2, 1, 3, -3, 4, -3, -7, -9][i], in: 0.32, flick: [1.7, 1.5, 0.6, 0.9, 0.4, 0.7, 0.5, 0.6, 0.4, 0.9, 0.6, 1.5, 1.8][i], cut: 0.02, pt: 0.66, out: 0.066 }));
// the body of the bob under the pointed ends: shorter, wide, so no light falls through
const UNDER = [-106, -128, -152, 178, 152, 128, 106].map((phi, i) => ({ phi, y: [0.4, 0.44, 0.46, 0.47, 0.46, 0.44, 0.4][i], w: 0.16, d: 0, in: 0.3, cut: 0.6, pt: 0.75, out: 0.045, under: 1 }));
const STICK = [{ phi: -44, y: 0.25, w: 0.028, d: 6, thick: 0.012, out: 0.012, loose: 0.1, cut: 0.02 }, { phi: 20, y: 0.13, w: 0.024, d: -7, thick: 0.012, out: 0.012, loose: 0.1, cut: 0.02 }, { phi: 57, y: 0.31, w: 0.03, d: -9, thick: 0.012, out: 0.012, loose: 0.1, cut: 0.02 }, { phi: -8, y: 0.02, w: 0.022, d: 5, thick: 0.012, out: 0.012, loose: 0.1, cut: 0.02 }];
export const NAMI_EXPR = {
  calm: {}, search: { open: 1.08, bi: 0.034, bo: -0.008, mo: 0.012, mw: 0.72, ms: -0.15 }, hope: { open: 1.12, bi: 0.05, bo: 0.016, mo: 0.02, mw: 0.8, ms: 0.45, wet: 0.35, bl: 0.75 },
  itsYou: { open: 1.2, bi: 0.062, bo: 0.018, mo: 0.042, mw: 0.78, ms: 0.35, mr: 0.4, wet: 0.9, bl: 0.9, iris: 1.06 }, refuse: { open: 0.74, low: 0.22, bi: -0.022, bo: 0.008, kn: 0.016, ms: -0.8, mw: 0.74, bl: 0.7, wet: 0.5, pit: 1 },
  waiting: { open: 0.98, bi: 0.03, bo: -0.004, ms: -0.12, mw: 0.66, wet: 0.3, bl: 0.4 }, drenched: { open: 0.62, low: 0.25, sq: 0.35, bi: 0.03, bo: -0.03, kn: 0.012, mo: 0.05, mw: 0.92, ms: -0.7, bl: 0.3 },
  strength: { open: 0.82, low: 0.24, sq: 0.35, bi: -0.04, bo: 0.02, kn: 0.024, mo: 0.05, mw: 1.12, ms: -0.35, mt: 1, bl: 0.95, pit: 1 }, joy: { open: 1.02, low: 0.2, bi: 0.044, bo: 0.022, mo: 0.09, mw: 1.18, ms: 1, wet: 0.7, bl: 1 },
  joyBreaks: { open: 1.16, low: 0.02, bi: 0.066, bo: -0.018, mo: 0.05, mw: 0.92, ms: -0.35, wet: 1, bl: 0.75 }, listen: { open: 1.12, bi: 0.03, bo: 0.01, mo: 0.008, mw: 0.6, ms: -0.1, bl: 0.3, wet: 0.4 },
  dawn: { open: 0.8, low: 0.12, bi: 0.05, bo: -0.018, ms: -0.3, mw: 0.74, wet: 1, tear: 0.8, bl: 0.7 }, stops: { open: 1.3, bi: 0.05, bo: 0.01, mo: 0.026, mw: 0.62, ms: -0.12, mr: 0.4, iris: 0.86, wet: 0.7, tear: 0.7, bl: 0.35 },
  afraid: { open: 1.26, bi: 0.062, bo: -0.014, mo: 0.034, mw: 0.76, ms: -0.45, iris: 0.86, bl: 0.35 }, cry: { open: 0.55, low: 0.3, bi: 0.078, bo: -0.036, kn: 0.008, mo: 0.07, mw: 1.05, ms: -1, wet: 1, tear: 1, bl: 0.95 }, brave: { open: 0.94, bi: -0.026, bo: 0.012, kn: 0.014, ms: -0.35, mw: 0.78, pit: 0.6 },
};
export function namiHead(o) {
  const V = stand(o), S = NS, k = o.k, w = lineW(k), t = o.t ?? 0, seed = o.seed ?? 1, e = exprOf(NAMI_EXPR, o.expr, B0), wet = clamp(o.wet ?? 0), light = o.light ?? 1, F = DOWN(S, V), talk = clamp(o.talk ?? 0), bk = Math.max(e.open < 0.02 ? 1 : 0, o.blink ?? blinkNow(t, seed));
  const wi = o.wind ?? [0, 0], inv = o.R ? (v) => [0, 1, 2].map((j) => o.R[0][j] * v[0] + o.R[1][j] * v[1] + o.R[2][j] * v[2]) : (v) => { const a = (o.yaw ?? 0) * D; return [v[0] * Math.cos(a) - v[2] * Math.sin(a), v[1], v[0] * Math.sin(a) + v[2] * Math.cos(a)]; };
  const lag = o.past ? (() => { const q = o.past(Math.max(0, t - 0.1)); return [clamp((q.x - o.x) / k, -0.2, 0.2), clamp((q.y - o.y) / k * 0.6, -0.15, 0.1)]; })() : [0, 0], breeze = 0.007 * Math.sin(t * 1.7 + seed), sway = inv([wi[0] + lag[0] + breeze, wi[1] + lag[1], 0]);
  const hw = 1 - 0.18 * wet, mk = (l) => lock(S, V, { ...l, w: l.w * hw, out: (l.out ?? 0.035) * (1 - 0.35 * wet), y: l.y + 0.025 * wet * (l.y > 0.1 ? 1 : 0.6), flick: (l.flick ?? 0) * (1 - 0.8 * wet) }, { sway, wide: 0.08 });
  const C = { f: M.hair, s: M.hairS, l: M.sheen }, sk = { f: M.skin, s: M.skinS, l: M.skinL };
  const long = [...UNDER, ...LONG].map(mk).sort((a, b) => a.z - b.z), fr = [...SIDE, ...FRINGE].map(mk).sort((a, b) => a.z - b.z), st = wet > 0.12 ? STICK.map((l) => lock(S, V, { ...l, w: l.w * wet }, { wide: 0.5 })) : [];
  const zf = V.rot([0, 0, 1])[2], cap = path(outline(S, V, { lift: 0.034, i1: 16, n: 44, mid: [0, -0.2, 0], keep: (i, phi) => i < 7 || Math.abs(phi) > 72 })), dome = path(outline(S, V, { lift: 0.026, i1: 9, n: 40, front: true, mid: [0, -0.4, 0], keep: (i, phi) => i < 5 || Math.abs(phi) > 60 }));
  const backL = long.filter((q) => q.zTip < 0), nearL = long.filter((q) => q.zTip >= 0).sort((a, b) => (b.l.under ?? 0) - (a.l.under ?? 0) || a.z - b.z), frB = fr.filter((q) => q.zTip < 0), frF = fr.filter((q) => q.zTip >= 0);
  const lines = (L, a = 0.34) => blades(L.filter((q) => !q.l.under).flatMap((q, i) => [along(q, a, 0.97, 0.86 * (i % 2 ? 1 : -1), w * 0.6), ...(i % 3 === 1 ? [along(q, 0.5, 0.92, 0.1, w * 0.45)] : [])]), mix(C.s, "#000000", 0.25)), gloss = (L) => blades(L.filter((q) => !q.l.under).flatMap((q, i) => { const u = q.l.y > 0.1 && !q.l.short ? 0.25 : 0.4; return [-0.5, 0.02, 0.5].flatMap((v, m) => (hash(i * 7 + m * 3) < 0.2 ? [] : [along(q, u + 0.06 * hash(i * 3 + m), u + 0.17 + 0.12 * hash(i * 5 + m) + 0.08 * wet, v, w * (0.7 + 0.25 * wet))])); }), mix(C.l, "#ffffff", 0.18 * wet), 0.9);
  // ears
  const ears = [1, -1].map((s) => ({ ...ear(S, V, { side: s, y: 0.125, phi: 93, off: 36, s: 0.92, skin: sk.f, skinS: sk.s }), side: s })), earB = ears.filter((q) => q.z < 0).map((q) => q.svg).join(""), earF = ears.filter((q) => q.z >= 0).map((q) => q.svg).join("");
  // the face
  const face = path(outline(S, V, { mid: [0, 0.02, 0], map: nape(V) })), eo = { w: 0.094, h: 0.088, x: 0.18, y: 0.115, e, blink: bk, look: o.look, iris: 0.056, light, wet: Math.max(e.wet, (o.tears ?? 0)), line: mix(sk.s, E.ink, 0.35) };
  const frId = FY.uid("h"), frD = [...frF.map((q) => q.d)].join(""); let f = "";
  if (zf > -0.35) {
    f += `<use href="#${frId}" x="${f1(-0.012 * k * light)}" y="${f1(0.03 * k)}" fill="${sk.s}" opacity=".62"/>`;
    const bl = e.bl * (M === FY.M ? 1 : 1); for (const s of [-1, 1]) { const c = S.on(s * 0.222, 0.238), a = Math.atan2(c[0], c[2]); if (V.rot([Math.sin(a), 0, Math.cos(a)])[2] < 0.1) continue; const id = FY.uid("g"), p = F(Array.from({ length: 14 }, (_, i) => [s * 0.222 + Math.cos(i / 14 * TAU) * 0.088, 0.238 + Math.sin(i / 14 * TAU) * 0.055])); f += `<radialGradient id="${id}"><stop offset=".25" stop-color="${M.blush}" stop-opacity="${f1(bl * 7) / 10}"/><stop offset="1" stop-color="${M.blush}" stop-opacity="0"/></radialGradient>` + P0(path(p), `url(#${id})`) + (bl > 0.6 ? [-1, 0, 1].map((j) => taperLine(F([[s * 0.222 + j * 0.022 + 0.008, 0.226], [s * 0.222 + j * 0.022 - 0.008, 0.25]]), w * 0.4, { col: mix(M.blush, sk.s, 0.5), op: 0.6, st: 1 })).join("") : ""); }
    f += P0(path(F([[-0.02 * light, 0.085], [0.03 * light, 0.09], [0.034 * light, 0.17], [0.03 * light, 0.215], [0.002 * light, 0.2]])), sk.l, ' opacity=".2"');   // light along the nose
    const E1 = eye(S, V, { ...eo, side: 1 }), E2 = eye(S, V, { ...eo, side: -1 }), mo = mouth(S, V, { y: 0.362, w: 0.066, e, talk, t, line: mix(sk.s, E.ink, 0.2) }), yw = Math.atan2(V.rot([0, 0, 1])[0], zf) / D, ns = Math.abs(yw) > 8 ? Math.sign(yw) : -light;
    f += P0(path(F([[-0.04, 0.262], [0, 0.272], [0.04, 0.262], [0.02, 0.287], [-0.02, 0.287]])), sk.s, ' opacity=".55"') + taperLine(F([[0.026 * ns, 0.236], [0.034 * ns, 0.255], [0.014 * ns, 0.266], [-0.016 * ns, 0.263]]), w * 0.85, { a: 0.4, b: 0.5 });
    if (Math.abs(yw) > 16 && Math.abs(yw) < 78) f += taperLine(F([[0.018 * ns, 0.14], [0.024 * ns, 0.18], [0.034 * ns, 0.215], [0.042 * ns, 0.238]]), w * 0.6 * ss(16, 34, Math.abs(yw)), { a: 0.7, b: 0.2 });
    if (e.pit > 0.05) f += [1, -1].map((s) => taperLine(F([[s * 0.022, 0.03], [s * 0.028, 0.05], [s * 0.022, 0.072]]), w * 0.6 * e.pit, { col: mix(sk.s, E.ink, 0.35) })).join("");
    f += E1.svg + E2.svg + mo.svg; const bp = [[0.06, 0.008, 0.016], [0.12, -0.016, 0.0235], [0.19, -0.028, 0.022], [0.25, -0.012, 0.011], [0.283, 0.012, 0.003]]; f += brow(S, V, { side: 1, e, pts: bp, col: C.f }) + brow(S, V, { side: -1, e, pts: bp, col: C.f });
    const tr = Math.max(e.tear, o.tears ?? 0); if (tr > 0.02) f += stream(S, V, { side: 1, x: 0.178, y: 0.115, a: tr, t, seed: 0.3 }) + stream(S, V, { side: -1, x: 0.178, y: 0.115, a: tr * 0.9, t, seed: 0.75 }); if (wet > 0.05) f += drops(S, V, { n: 9, t, seed, a: wet });
  }
  // the stubborn hair on top
  const tw = 0.02 * Math.sin(t * 2.3 + seed) + (wi[0] + lag[0]) * 0.8, dr = 1 - 0.55 * wet, sprig = [[[0.0, -0.5, -0.05], [-0.015, -0.565 * 1, -0.05], [-0.06 + tw, -0.565 - 0.055 * dr, -0.04], [-0.125 + tw * 1.6, -0.575 - 0.03 * dr, -0.03]], [[0.01, -0.5, -0.05], [0.012, -0.57, -0.05], [0.04 + tw, -0.58 - 0.06 * dr, -0.05], [0.1 + tw * 1.8, -0.59 - 0.075 * dr, -0.05]], [[-0.03, -0.49, -0.03], [-0.07, -0.54, -0.02], [-0.12 + tw, -0.54, -0.01], [-0.165 + tw, -0.52, 0]]].map((L, i) => path(tubePts(sample(L.map(V.p), 4), (u) => k * [0.013, 0.012, 0.008][i] * (1 - u ** 2 * 0.93), { tip: false })));
  const zBack = zf < 0, bk0 = [cap, ...(zBack ? frB : [...backL, ...frB]).map((q) => q.d)], back = form(bk0, C.f, w) + rimHeap(bk0, V, o.rim, C.f) + (zBack ? "" : lines(backL, 0.45));
  // from behind the long hair lies in front of the neck: it belongs to front
  const front = `<defs><path id="${frId}" d="${frD}"/></defs>` + earB + (zf > -0.98 ? skinForm(face, V, sk, f + rimArt(face, V, o.rim), { light }) : "") + (nearL.length ? form([...(zf < 0.25 ? [cap] : []), ...nearL.map((q) => q.d)], C.f, w) + (zf < 0.5 ? rimHeap([...(zf < 0.25 ? [cap] : []), ...nearL.map((q) => q.d)], V, o.rim, C.f) : "") + lines(nearL) + (zf < 0.6 ? "" : gloss(nearL)) : "") + (zf < -0.8 ? "" : earF) + form(sprig, C.f, w * 0.8) + `<use href="#${frId}" fill="${C.f}" stroke="${E.ink}" stroke-width="${f1(w * 2)}" stroke-linejoin="round" paint-order="stroke"/>` + (zf > -0.9 ? P0(dome, C.f) : "") + lines(frF.filter((_, i) => i % 2 === 0), 0.45) + gloss(frF) + (zf < 0.6 ? gloss(nearL) : "") + (st.length ? `<g opacity="${f1(clamp(wet * 1.6) * 10) / 10}">${st.filter((q) => q.zTip > 0.05).map((q) => P0(q.d, C.f)).join("")}</g>` : "");
  // water that falls from the tips
  let dp = ""; if (wet > 0.2) [...nearL, ...frF].filter((_, i) => i % 3 === 0).forEach((q, i) => { const u = (t * 0.9 + hash(i + 3)) % 1, p = q.C[q.C.length - 1]; dp += bead(p[0], p[1] + (u < 0.6 ? 0 : (u - 0.6) ** 2 * 3 * k) + 0.014 * k, k * 0.013 * wet * (u < 0.6 ? u / 0.6 : 1 - (u - 0.6) * 2)); });
  const at = { crown: V.p([0, -0.5, 0]), chin: V.p(S.on(0, 0.49)), mouth: V.p(S.on(0, 0.362)), nose: V.p(S.on(0, 0.225)), eyeL: V.p(S.on(0.178, 0.115)), eyeR: V.p(S.on(-0.178, 0.115)), cheekL: V.p(S.on(0.24, 0.25)), cheekR: V.p(S.on(-0.24, 0.25)), earL: ears[0].at, earR: ears[1].at, neckTop: V.p([0, 0.34, -0.06]) };
  if (o.log !== false) logHead({ owner: o.owner ?? "nami", head: [o.x, o.y], headH: k, headW: 0.8 * k, rot: o.roll ?? 0, jaw: V.p([0, 0.3, 0]), neckTop: at.neckTop, neckBase: at.neckTop, k: 1, hidden: true });
  return { back, front: front + dp, at };
}
void near2; void L2;
