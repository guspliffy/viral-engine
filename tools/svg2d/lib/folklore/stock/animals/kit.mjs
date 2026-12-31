// Shared parts of the stock ANIMALS (dog, cat, birds; 23 Dec 2026): a small 3D body in cm, drawn flat with one continuous ink outline.
// You normally never import this file: use animals/index.mjs. It holds the camera, the outline maths, the legs, the footfall planner and the script player.
//   Body frame: X forward, Y up, Z the animal's LEFT, in cm. Yaw as for the people: 0 = faces us, 90 = faces screen right, -90 = left, 180 = from behind.
//   Feet never slide by construction: a foot on the ground keeps the world point the planner gave it, and the body moves over it.
// Deterministic: seeds and t only.
import { INK, n, D2R, clamp, lerp, mix, uid, smoothD } from "../draw.mjs";
export { INK, n, D2R, clamp, lerp, mix, uid, smoothD };
export const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
export const hash = (i, s = 0) => { const v = Math.sin((i + 1) * 12.9898 + s * 78.233) * 43758.5453; return v - Math.floor(v); };
export const rad = (r, a) => [r * Math.cos(a * D2R), r * Math.sin(a * D2R)];
export const wrap = (a) => ((((a + 180) % 360) + 360) % 360) - 180;
export const add = (a, b) => a.map((v, i) => v + (b[i] ?? 0));
export const mid = (a, b, u = 0.5) => a.map((v, i) => lerp(v, b[i], u));

// ---------------------------------------------------------------- camera
// at = { x, y (screen point of the start place on the ground), k (px per cm), yaw, tilt (deg the camera looks down, 8) }, root = { x, z, h } travelled so far
export function camera(at, root = { x: 0, z: 0, h: 0 }) {
  const { x = 540, y = 1500, k = 6, yaw = 90, tilt = 8 } = at, s0 = Math.sin(yaw * D2R), c0 = Math.cos(yaw * D2R), yb = yaw + root.h, s = Math.sin(yb * D2R), c = Math.cos(yb * D2R), st = Math.sin(tilt * D2R), ct = Math.cos(tilt * D2R);
  const rx = root.x * s0 + root.z * c0, rd = root.x * c0 - root.z * s0, lift = root.y ?? 0;
  return { k, yaw: yb, s, c, st, ct,
    P: ([X, Y, Z = 0]) => { const d = rd + X * c - Z * s; return [x + k * (rx + X * s + Z * c), y - k * (Y + lift) * ct + k * d * st, d]; },
    N: ([X, Y, Z = 0]) => [X * s + Z * c, -Y * ct + (X * c - Z * s) * st, (X * c - Z * s) * ct + Y * st],   // a direction: [2] > 0 = turned to us
    ell: (r, rz = r) => [k * Math.hypot(r * s, rz * c), k * r] };
}

// ---------------------------------------------------------------- outlines
const area = (p) => { let a = 0; for (let i = 0; i < p.length; i++) { const q = p[(i + 1) % p.length]; a += p[i][0] * q[1] - q[0] * p[i][1]; } return a; };
export const orient = (p) => (area(p) < 0 ? p.slice().reverse() : p);
const cr = (a, b, c, d, v) => 0.5 * (2 * b + (c - a) * v + (2 * a - 5 * b + 4 * c - d) * v * v + (3 * b - a - 3 * c + d) * v * v * v);
export function dense(list, m = 4) { // Catmull-Rom through rows of numbers
  const o = [], N = list.length - 1, g = (i) => list[clamp(i, 0, N)];
  for (let i = 0; i < N; i++) for (let j = 0; j < m; j++) o.push(list[i].map((_, q) => cr(g(i - 1)[q], g(i)[q], g(i + 1)[q], g(i + 2)[q], j / m)));
  o.push(list[N]); return o;
}
// the outline round a chain of round sections. nodes = [[X, Y, Z, r, rz], ...] in cm -> screen polygon. off = { x, y, r } moves every section (fractions of its radius): shade and light bands
export function outline(V, nodes, o = {}) {
  const off = o.off, D = nodes.length > 2 ? dense(nodes, o.m ?? 4) : nodes.length === 2 ? [0, 0.5, 1].map((u) => nodes[0].map((v, i) => lerp(v, nodes[1][i], u))) : nodes;
  let L = D.map((q) => { const p = V.P(q), r = Math.max(0.05, q[3]), [a, b] = V.ell(r, Math.max(0.05, q[4] ?? r)); return off ? { x: p[0] + off.x * a, y: p[1] + off.y * b, a: a * off.r, b: b * off.r } : { x: p[0], y: p[1], a, b }; });
  const q = L.reduce((m, p) => m + p.b, 0) / L.reduce((m, p) => m + p.a, 0); L = L.map((p) => ({ x: p.x * q, y: p.y, r: (p.b + p.a * q) / 2 }));
  for (let go = true; go && L.length > 1;) { go = false; for (let i = 0; i < L.length - 1; i++) { const a = L[i], b = L[i + 1], d = Math.hypot(a.x - b.x, a.y - b.y); if (d <= Math.abs(a.r - b.r) * (o.nest ?? 1.04) + 0.4) { L.splice(a.r < b.r ? i : i + 1, 1); go = true; break; } } }
  const back = (p) => [p[0] / q, p[1]];
  if (L.length === 1) return Array.from({ length: 16 }, (_, i) => back([L[0].x + L[0].r * Math.cos(i * Math.PI / 8), L[0].y + L[0].r * Math.sin(i * Math.PI / 8)]));
  const A = [], B = []; let a0, a1, b0, b1;
  L.forEach((p, i) => {
    const l = L[Math.max(0, i - 1)], h = L[Math.min(L.length - 1, i + 1)], dx = h.x - l.x, dy = h.y - l.y, ds = Math.hypot(dx, dy) || 1, th = Math.atan2(dy, dx), w = Math.acos(clamp(-(h.r - l.r) / ds, -0.94, 0.94)), pt = (g) => [p.x + p.r * Math.cos(g), p.y + p.r * Math.sin(g)];
    A.push(pt(th + w)); B.push(pt(th - w)); if (i === 0) { a0 = th + w; b0 = th - w + 2 * Math.PI; } if (i === L.length - 1) { a1 = th + w; b1 = th - w; }
  });
  const arc = (p, g0, g1) => { const m = Math.max(2, Math.ceil(Math.abs(g1 - g0) / 0.5)); return Array.from({ length: m - 1 }, (_, i) => { const g = lerp(g0, g1, (i + 1) / m); return [p.x + p.r * Math.cos(g), p.y + p.r * Math.sin(g)]; }); };
  return [...A, ...arc(L.at(-1), a1, b1), ...B.reverse(), ...arc(L[0], b0, a0)].map(back);
}
// a closed organic outline round several chains seen from their middle (heads): far = the outermost point of all sections in each direction, softened
export function blob(V, chains, c0, o = {}) {
  const c = V.P(c0), C = []; for (const ch of chains) for (const q of dense(ch, 5)) { const p = V.P(q), [a, b] = V.ell(q[3], q[4] ?? q[3]); C.push([p[0] - c[0], p[1] - c[1], a, b]); }
  const M = o.rays ?? 96; let R = Array.from({ length: M }, (_, i) => { const g = i / M * 2 * Math.PI, ux = Math.cos(g), uy = Math.sin(g); let best = 0;
    for (const [x, y, a, b] of C) { const A = (ux / a) ** 2 + (uy / b) ** 2, B = (ux * x) / (a * a) + (uy * y) / (b * b), Q = (x / a) ** 2 + (y / b) ** 2 - 1, D = B * B - A * Q; if (D >= 0) best = Math.max(best, (B + Math.sqrt(D)) / A); } return best; });
  for (let i = 0; i < (o.soft ?? 2); i++) R = R.map((r, j) => (R[(j + M - 1) % M] + 2 * r + R[(j + 1) % M]) / 4);
  return R.map((r, i) => { const g = i / M * 2 * Math.PI; return [c[0] + r * Math.cos(g), c[1] + r * Math.sin(g)]; });
}
// a full body (birds): the outermost line round all sections seen from their middle. Never folds, also straight from the front. off as in outline()
export function mass(V, nodes, o = {}) {
  const off = o.off ?? { x: 0, y: 0, r: 1 }, C = dense(nodes, o.m ?? 4).map((q) => { const p = V.P(q), [a, b] = V.ell(Math.max(0.05, q[3]), Math.max(0.05, q[4] ?? q[3])); return [p[0] + off.x * a, p[1] + off.y * b, a * off.r, b * off.r]; });
  const W = C.reduce((m, q) => m + q[3] ** 2, 0), cx = C.reduce((m, q) => m + q[0] * q[3] ** 2, 0) / W, cy = C.reduce((m, q) => m + q[1] * q[3] ** 2, 0) / W, M = o.rays ?? 64;
  let R = Array.from({ length: M }, (_, i) => { const g = i / M * 2 * Math.PI, ux = Math.cos(g), uy = Math.sin(g); let best = 0.1; for (const [x0, y0, a, b] of C) { const x = x0 - cx, y = y0 - cy, A = (ux / a) ** 2 + (uy / b) ** 2, B = (ux * x) / (a * a) + (uy * y) / (b * b), Q = (x / a) ** 2 + (y / b) ** 2 - 1, D = B * B - A * Q; if (D >= 0) best = Math.max(best, (B + Math.sqrt(D)) / A); } return best; });
  R = R.map((r, j) => (R[(j + M - 1) % M] + 2 * r + R[(j + 1) % M]) / 4); return R.map((r, i) => { const g = i / M * 2 * Math.PI; return [cx + r * Math.cos(g), cy + r * Math.sin(g)]; });
}
// the convex line round points, and one feather (root, tip, half width in cm; blunt 0..1)
export function hull(pts) { const P = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), x = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), half = (Q) => { const h = []; for (const p of Q) { while (h.length > 1 && x(h.at(-2), h.at(-1), p) <= 0) h.pop(); h.push(p); } h.pop(); return h; }; return [...half(P), ...half(P.reverse())]; }
// the same line with soft corners: evenly spaced points, averaged with their neighbours
export function round(P, m = 22, it = 3) { const L = P.map((p, i) => Math.hypot(P[(i + 1) % P.length][0] - p[0], P[(i + 1) % P.length][1] - p[1])), S = L.reduce((a, b) => a + b, 0); let i = 0, r = 0, o = []; for (let j = 0; j < m; j++) { const d = j / m * S; while (r + L[i] < d) r += L[i++]; const u = (d - r) / (L[i] || 1), q = P[(i + 1) % P.length]; o.push([lerp(P[i][0], q[0], u), lerp(P[i][1], q[1], u)]); } while (it--) o = o.map((p, j) => { const a = o[(j + m - 1) % m], b = o[(j + 1) % m]; return [(a[0] + 2 * p[0] + b[0]) / 4, (a[1] + 2 * p[1] + b[1]) / 4]; }); return o; }
export function vane(V, r, tip, w, blunt = 0.5) { const a = V.P(r), b = V.P(tip), dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l, W = w * V.k, q = (u, s, e = 0) => [a[0] + dx * u + ux * e * W - uy * s * W, a[1] + dy * u + uy * e * W + ux * s * W]; return [q(0, -0.6), q(0.6, -1), q(1, -lerp(0.35, 0.8, blunt), -0.35), q(1, 0, 0.35), q(1, lerp(0.35, 0.8, blunt), -0.35), q(0.6, 1), q(0, 0.6)]; }
export const curve = (pts, t = 0.5) => smoothD(orient(pts), true, t);
export const stroke = (pts, col, w, a = 1, smooth = true) => `<path d="${smooth && pts.length > 2 ? smoothD(pts, false, 0.5) : "M" + pts.map((p) => `${n(p[0])},${n(p[1])}`).join("L")}" fill="none" stroke="${col}" stroke-width="${n(w)}" stroke-linecap="round" stroke-linejoin="round"${a < 1 ? ` opacity="${n(a * 100) / 100}"` : ""}/>`;
export const fill = (d, col, a = 1) => `<path d="${d}" fill="${col}"${a < 1 ? ` opacity="${Math.round(a * 100) / 100}"` : ""}/>`;
export const clipTo = (ds, inner) => { if (!inner) return ""; const id = uid("an"); return `<clipPath id="${id}">${ds.map((d) => `<path d="${d}"/>`).join("")}</clipPath><g clip-path="url(#${id})">${inner}</g>`; };
// several outlines that read as ONE skin: ink round all of them, then the fills on top
export const skin = (ds, col, w) => `<path d="${ds.join("")}" fill="none" stroke="${INK}" stroke-width="${n(2 * w)}" stroke-linejoin="round"/>` + ds.map((d) => fill(d, Array.isArray(col) ? col[ds.indexOf(d)] : col)).join("");
export const inkOf = (k, big = 1) => clamp(1.7 + k * 0.32 * big, 2, 7);

// a tuft of fur: from the root point, along dir (screen, deg), length and width px, bent
export const tuft = (p, ang, len, w, bend = 0.3) => { const [ux, uy] = rad(1, ang), nx = -uy, ny = ux, t = [p[0] + ux * len + nx * len * bend, p[1] + uy * len + ny * len * bend]; return `M${n(p[0] - nx * w)},${n(p[1] - ny * w)}Q${n(p[0] + ux * len * 0.6 - nx * w * 0.6)},${n(p[1] + uy * len * 0.6 - ny * w * 0.6)} ${n(t[0])},${n(t[1])}Q${n(p[0] + ux * len * 0.5 + nx * w * 0.9)},${n(p[1] + uy * len * 0.5 + ny * w * 0.9)} ${n(p[0] + nx * w)},${n(p[1] + ny * w)}Z`; };

// ---------------------------------------------------------------- legs
// two bones from a to b in the body's side plane; bend +1 = the joint points forward, -1 = back. Near full reach the bones give a little, so the joint never snaps straight; folded very tight they shorten (the leg turns outward), so it never flips over the back (the check counts the reach)
export function knee(a, b, l1, l2, bend) {
  const dx = b[0] - a[0], dy = b[1] - a[1], d0 = Math.hypot(dx, dy) || 0.01, over = d0 / (l1 + l2), da = 0.9, s = over > da ? over / (1 - (1 - da) * Math.exp(-(over - da) / (1 - da))) : Math.max(0.08, Math.min(1, over / 0.46)), A = l1 * s, B = l2 * s, d = clamp(d0, Math.abs(A - B) + 0.1, A + B), q = (A * A - B * B + d * d) / (2 * d), h = Math.sqrt(Math.max(0, A * A - q * q)), ux = dx / d0, uy = dy / d0;
  return { p: [a[0] + ux * q - uy * h * bend, a[1] + uy * q + ux * h * bend, lerp(a[2], b[2], 0.5)], over };
}

// ---------------------------------------------------------------- footfalls
const loco = (m) => m.path;
// q 0..1 along the way after time u: speeds up, goes evenly, slows down
function trap(u, T, r0, r1) { const v = 1 / (T - r0 / 2 - r1 / 2); if (u < 0) return r0 ? 0 : v * u; if (u > T) return r1 ? 1 : 1 + v * (u - T); if (u < r0) return v * u * u / (2 * r0); if (u > T - r1) return 1 - v * (T - u) ** 2 / (2 * r1); return v * (u - r0 / 2); }
const speedOf = (u, T, r0, r1) => { if (u < 0) return r0 ? 0 : 1; if (u > T) return r1 ? 0 : 1; if (u < r0) return u / r0; if (u > T - r1) return (T - u) / r1; return 1; };
const along = (r, dist, side, turn, q) => { const h0 = r.h * D2R, w = turn * D2R, f = Math.abs(w) < 1e-4 ? [q, 0] : [Math.sin(w * q) / w, (1 - Math.cos(w * q)) / w], X = f[0] * dist - f[1] * side, Z = f[1] * dist + f[0] * side; return { x: r.x + X * Math.cos(h0) - Z * Math.sin(h0), z: r.z + X * Math.sin(h0) + Z * Math.cos(h0), h: r.h + turn * q }; };
// ways = [{ at, dist, side, turn, dur, gait: { T, duty, ph: [per foot], lift }, enter, exit }]: planner({ways, home}) -> root(t), foot(i, t), pace(t)
export function planner(ways, home) {
  let r = { x: 0, z: 0, h: 0 }; const S = ways.map((w) => { const g = w.gait, settle = w.exit ? 0 : g.T * 0.55, T = w.dur, r0 = w.enter ? 0 : Math.min(g.r0 ?? 0.45, T * 0.35), r1 = w.exit ? 0 : Math.min(0.5, T * 0.35), s = { ...w, r0, r1, T, start: r, settle }; r = along(r, w.dist ?? 0, w.side ?? 0, w.turn ?? 0, 1); return s; });
  const pose = (s, t) => along(s.start, s.dist ?? 0, s.side ?? 0, s.turn ?? 0, trap(t - s.at, s.T, s.r0, s.r1));
  const segAt = (t) => { let s = null; for (const q of S) if (q.at <= t || (q === S[0] && q.enter)) s = q; return s; };
  const root = (t) => { const s = segAt(t); return s ? pose(s, t) : { x: 0, z: 0, h: 0 }; };
  const put = (R, h) => { const c = Math.cos(R.h * D2R), s = Math.sin(R.h * D2R); return [R.x + h[0] * c - h[1] * s, R.z + h[0] * s + h[1] * c]; };
  const foot = (i, t) => {
    const s = segAt(t), h = home[i]; if (!s) return { p: h.slice(), lift: 0, u: -1, down: true };
    const g = s.gait, a = (t - s.at) / g.T - g.ph[i], m = Math.floor(a), fr = a - m, lo = s.enter ? -1e9 : s.at, hi = s.exit ? 1e9 : s.at + s.T, W = (j) => put(pose(s, !s.enter && j + g.ph[i] < 1e-6 ? lo : clamp(s.at + (j + g.ph[i] + g.duty / 2) * g.T, lo, hi)), h);   // the first stance is where the animal stood
    const R = root(t), inv = (w) => { const c = Math.cos(R.h * D2R), q = Math.sin(R.h * D2R), dx = w[0] - R.x, dz = w[1] - R.z; return [dx * c + dz * q, -dx * q + dz * c]; };
    if (fr < g.duty) return { p: inv(W(m)), lift: 0, u: -1, down: true, w: W(m), st: fr / g.duty };
    const te = s.at + (m + 1 + g.ph[i]) * g.T, ts = Math.max(s.at + (m + g.ph[i] + g.duty) * g.T, s.enter ? -1e9 : s.at), u = clamp((t - ts) / (te - ts)), A = W(m), B = W(m + 1), d = Math.hypot(B[0] - A[0], B[1] - A[1]), e = lerp(u, ease(u), 0.75), f = clamp(d / (g.lift * 2.4));
    return { p: inv([lerp(A[0], B[0], e), lerp(A[1], B[1], e)]), lift: g.lift * f * Math.pow(Math.sin(Math.PI * Math.pow(u, 0.85)), 1.6), u, f, down: f < 0.02 };
  };
  const pace = (t) => { const s = segAt(t); if (!s) return { v: 0, c: 0, gait: null }; const v = t > s.at + s.T && !s.exit ? 0 : speedOf(t - s.at, s.T, s.r0, s.r1); return { v, c: (t - s.at) / s.gait.T, gait: s.gait, w: s }; };
  return { root, foot, pace, ways: S, end: S.length ? S.at(-1).at + S.at(-1).T + S.at(-1).settle : 0 };
}

// ---------------------------------------------------------------- the script player
export const mixPose = (a, b, u) => { const o = {}; for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) { const p = a[key], q = b[key]; o[key] = Array.isArray(p ?? q) ? (p ?? q).map((_, i) => lerp((p ?? [])[i] ?? 0, (q ?? [])[i] ?? 0, u)) : lerp(p ?? q, q ?? p, u); } return o; };
// an envelope: 0 before at, 1 while it holds, 0 after; rise and fall in seconds
export const env = (t, at, dur, rise = 0.25, fall = 0.35) => ease((t - at) / rise) * (1 - ease((t - at - dur + fall) / fall));
// a head that moves the way birds and cats do: still, a quick move, still
export function jerks(t, seed, lo = 0.6, hi = 1.6, snap = 0.1) { let c = -hash(seed, 3) * lo, i = 0; for (; i < 900; i++) { const d = lerp(lo, hi, hash(i, seed)); if (c + d > t) break; c += d; } const u = ease((t - c) / snap), v = (j, q) => hash(j * 3 + q, seed + 7) * 2 - 1; return [0, 1, 2].map((q) => lerp(v(i - 1, q), v(i, q), u)); }
export const blinkAt = (t, seed, every = 3.4, len = 0.16) => { const q = t / every + hash(seed, 9), i = Math.floor(q), at = (0.15 + 0.7 * hash(i, seed + 21)) * every, u = (q - i) * every - at; return u > 0 && u < len ? Math.sin(Math.PI * u / len) : 0; };
