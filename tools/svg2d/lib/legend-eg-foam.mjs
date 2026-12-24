// White foam, red foam: THE FOAM, the clock and the verdict of the film. One foam for every beach shot. F (Opus), 24 Dec 2026. Look: legend-eg-look.mjs (EG), places: legend-eg-plan.mjs (EP).
// (usage header is written at the end of the file's work, see below)
import * as EG from "./legend-eg-look.mjs"; import * as EP from "./legend-eg-plan.mjs";
const { M, E, RED, lerp, clamp, hash, mix } = EG, TAU = Math.PI * 2;
export const sm = (u) => { u = clamp(u); return u * u * (3 - 2 * u); }, seg = (u, a, b) => sm((u - a) / (b - a)), jit = (s, a = 1) => (hash(s) * 2 - 1) * a;
export const noise = (x, s = 0) => { const i = Math.floor(x); return lerp(hash(i * 1.7 + s * 31.3), hash((i + 1) * 1.7 + s * 31.3), sm(x - i)); };
export const h5 = (v) => Math.round(v * 2) / 2, r1 = (v) => Math.round(v * 10) / 10, r2 = (v) => Math.round(v * 100) / 100;
export const P = (d, f, a = 1, ex = "") => (d && a > 0.01 ? `<path d="${d}" fill="${f}"${a < 0.995 ? ` opacity="${r2(a)}"` : ""}${ex}/>` : "");
export const S = (d, c, w, a = 1) => (d && a > 0.01 ? `<path d="${d}" fill="none" stroke="${c}" stroke-width="${r1(w)}" stroke-linecap="round" stroke-linejoin="round"${a < 0.995 ? ` opacity="${r2(a)}"` : ""}/>` : "");
// midpoint curve through points, open or closed (short text, no overshoot)
export const curve = (p, closed = false) => { const N = p.length; let X, Y; const go = (x, y) => { X = h5(x); Y = h5(y); return `${X} ${Y}`; }, q = (cx, cy, x, y) => { const a = h5(cx), b = h5(cy), c = h5(x), e = h5(y), d = `q${a - X} ${b - Y} ${c - X} ${e - Y}`; X = c; Y = e; return d; }; if (!closed) { let d = `M${go(...p[0])}`; for (let i = 1; i < N - 1; i++) d += q(p[i][0], p[i][1], (p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2); return d + `L${go(...p[N - 1])}`; } let d = `M${go((p[N - 1][0] + p[0][0]) / 2, (p[N - 1][1] + p[0][1]) / 2)}`; for (let i = 0; i < N; i++) { const e = p[(i + 1) % N]; d += q(p[i][0], p[i][1], (p[i][0] + e[0]) / 2, (p[i][1] + e[1]) / 2); } return d + "Z"; };
export const disc = (x, y, rx, ry = rx) => `M${h5(x - rx)} ${h5(y)}a${h5(rx)} ${h5(ry)} 0 1 0 ${h5(2 * rx)} 0a${h5(rx)} ${h5(ry)} 0 1 0 ${h5(-2 * rx)} 0`;
// ---------------------------------------------------------------- THE GROUND. One pinhole per view: hy horizon, f lens, h eye height (metres), e = where the water reaches at most (y at x 540, angle of the edge); sea -1 = the sea is on OUR side (LAST).
// map(u, d) -> [x, y, px per metre]: u along the edge, d metres from the farthest reach out to sea.   run = where a counted wave breaks, out = how far it slides back, calm = where the sea ends between two waves, lip = size of the heaps
export const CAMS = {
  CALL: { hy: 690, f: 1500, h: 1.13, e: [1585, 2], run: 3.2, out: 1.05, calm: 0.95, lip: 1 },
  RISE: { hy: 760, f: 1500, h: 1.0, e: [1640, -3], run: 3, out: 1, calm: 0.62, lip: 1.1 },
  CHIN: { hy: 800, f: 1500, h: 0.777, e: [1500, -24], run: 2.4, out: 0.7, calm: 0.35, lip: 0.8 },
  SAYS: { hy: 700, f: 1500, h: 1.0, e: [1800, 0], run: 3, out: 0.7, calm: 0.4, lip: 1 },
  WALK: { hy: 860, f: 1600, h: 1.8, e: [1500, 30], run: 5, out: 1.6, calm: 0.7, lip: 1.8 },
  DUNE: { hy: 560, f: 1500, h: 6.2, e: [925, -6], run: 18, out: 6, calm: 2.5, lip: 7, ps: 6 },
  FEET: { hy: -500, f: 2600, h: 1.34, e: [1560, -4], run: 1.7, out: 0.95, calm: 1.05, lip: 1.05 },
  HAND: { flat: 1500, e: [1500, -7], run: 1.5, out: 0.98, calm: 1.6, lip: 0.92 },
  LAST: { hy: 690, f: 1500, h: 0.577, e: [1338, 1.5], sea: -1, run: 0.62, out: 0.3, calm: 0.7, lip: 0.85, ps: 0.74, fat: 1.35, pat: "close", ridges: [[0.16, 0.8, 0.25], [0.36, 0.95, 0.4], [0.56, 0.8, 0.3], [0.78, 0.72, 0.28], [1.0, 0.6, 0.25]] },
};
const GR = {};
export function ground(view) {
  if (GR[view]) return GR[view]; const c = CAMS[view]; if (!c) throw new Error(`eg foam: no ground for view "${view}"`);
  const a = (c.e[1] * Math.PI) / 180, ca = Math.cos(a), sa = Math.sin(a), sea = c.sea ?? 1; let g;
  if (c.flat) { const k = c.flat; g = { map: (u, d) => [540 + (u * ca - d * sa) * k, c.e[0] + (-u * sa - d * ca) * k, k], inv: (x, y) => { const p = (x - 540) / k, q = (c.e[0] - y) / k; return [p * ca + q * sa, -p * sa + q * ca]; }, sq: () => 0.92, far: 99 }; }
  else { const { hy, f, h } = c, Z0 = (f * h) / (c.e[0] - hy); g = { map: (u, d) => { const Z = Math.max(f * h / 2600, Z0 + u * sa + sea * d * ca), X = u * ca - sea * d * sa; return [540 + (f * X) / Z, hy + (f * h) / Z, f / Z]; }, inv: (x, y) => { const Z = (f * h) / (y - hy), X = ((x - 540) * Z) / f, z = Z - Z0; return [X * ca + z * sa, sea * (z * ca - X * sa)]; }, sq: (y) => clamp((y - hy) / f, 0.05, 0.95) }; }
  return (GR[view] = { ...g, ...c, hy: c.hy ?? -9999, view, sea });
}
// the part of the edge that is in the picture at depth d
const span = (G, d, x0 = -70, x1 = 1150) => { const f = (X) => { let u = (X - 540) / 700; for (let i = 0; i < 14; i++) { const [x, , s] = G.map(u, d); u += clamp((X - x) / s, -3 * (G.ps ?? 1), 3 * (G.ps ?? 1)) * 0.8; } return u; }; return [f(x0), f(x1)]; };
// ---------------------------------------------------------------- THE LACE: a net of real cells (Voronoi), small and dense at the edge, wide and thin toward the sea. Built once; every frame only moves its corners.
const PER = 4.2; const PATS = {};
function pattern(kind) {
  if (PATS[kind]) return PATS[kind]; const [D, a0, a1, sd] = { fine: [1.15, 0.05, 0.17, 3], wide: [0.36, 0.12, 0.2, 9], close: [1.15, 0.05, 0.1, 5], net: [1.6, 0.12, 0.12, 21] }[kind], pts = []; let d = -a0 * 1.5, j = 0, even = kind === "net";
  while (d < D + a1 * 1.5) { const c = lerp(a0, a1, clamp(d / D) ** 0.8), m = Math.round(PER / (c * 1.12)); for (let i = 0; i < m; i++) { const q = sd * 57 + j * 131 + i * 3.7, z = Math.abs(d) < a0 && !even ? 0.12 : even ? 0.36 : 0.5; if (!even && d > a0 && d < D && hash(q + 7) < 0.17) continue; pts.push([((i + (j % 2) * 0.5 + jit(q, even ? 0.36 : 0.5)) / m) * PER, d + jit(q + 1, z * c), c]); } d += c; j++; }
  const V = [], grid = new Map(), idOf = (u, v) => { const w = ((u % PER) + PER) % PER, gx = Math.round(w * 2000), gy = Math.round(v * 2000), mm = PER * 2000; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const k = grid.get(`${(gx + a + mm) % mm},${gy + b}`); if (k !== undefined) return k; } V.push([w, v]); grid.set(`${gx % mm},${gy}`, V.length - 1); return V.length - 1; };
  const all = pts.map(([u, v, c], i) => { if (v < -a0 * 1.2) return null; let poly = [[-3 * c, -3 * c, -1], [3 * c, -3 * c, -1], [3 * c, 3 * c, -1], [-3 * c, 3 * c, -1]];
    const near = []; pts.forEach(([a, b], k) => { if (k === i) return; let du = a - u; du -= Math.round(du / PER) * PER; const dv = b - v, l = du * du + dv * dv; if (l < 26 * c * c) near.push([du, dv, l, k]); }); near.sort((a, b) => a[2] - b[2]);
    for (const [du, dv, l, k] of near) { const f = (p) => p[0] * du + p[1] * dv - l / 2, out = []; let cut = false; for (let m = 0; m < poly.length; m++) { const p = poly[m], q = poly[(m + 1) % poly.length], a = f(p), b = f(q); if (a <= 0) out.push(p); if ((a <= 0) !== (b <= 0)) { const s = a / (a - b); out.push([lerp(p[0], q[0], s), lerp(p[1], q[1], s), a <= 0 ? k : p[2]]); cut = true; } } if (cut) poly = out; }
    return poly; });
  // which cells belong to it: everything joined to the front row (no loose islands), and no blind spot inside
  const want = pts.map(([u, v]) => v > 0 && v < D * (even ? 1 : 0.86 + 0.08 * Math.sin((u / PER) * TAU * 3 + 1) + 0.06 * Math.sin((u / PER) * TAU * 7))), grow = (seed, ok) => { const S = new Set(seed), Q = [...seed]; while (Q.length) { const i = Q.pop(); for (const e of all[i] ?? []) if (e[2] >= 0 && !S.has(e[2]) && ok(e[2])) { S.add(e[2]); Q.push(e[2]); } } return S; };
  const I0 = pts.map((_, i) => i), inS = grow(I0.filter((i) => want[i] && pts[i][1] < a0), (i) => want[i]), outS = grow(I0.filter((i) => pts[i][1] > D + a1 * 0.4), (i) => !inS.has(i) && pts[i][1] > 0), inc = I0.map((i) => pts[i][1] > 0 && !outS.has(i)), cells = [], edges = new Map();
  I0.forEach((i) => { if (!inc[i]) return; const [u, v] = pts[i], poly = all[i], ids = [], off = []; for (const p of poly) { const id = idOf(u + p[0], v + p[1]); if (ids[ids.length - 1] === id || ids[0] === id) continue; ids.push(id); off.push(Math.round((u + p[0] - V[id][0]) / PER)); }
    cells.push({ ids, off, u, v }); poly.forEach((p, m) => { const nb = p[2]; if (nb >= 0 && !inc[nb] && pts[nb][1] > 0) { const q = poly[(m + 1) % poly.length], A = idOf(u + p[0], v + p[1]), B = idOf(u + q[0], v + q[1]); if (A !== B) edges.set(A, [B, Math.round((u + q[0] - V[B][0]) / PER) - Math.round((u + p[0] - V[A][0]) / PER)]); } }); });
  // the torn far side as one chain of corners, once round the period
  let chain = []; for (const s of edges.keys()) { const c = [[s, 0]]; let k = s, o = 0, g = 0; while (edges.has(k) && g++ < 4000) { const [b, w] = edges.get(k); o += w; k = b; if (k === s) break; c.push([k, o]); } if (k === s && Math.abs(o) === 1 && c.length > chain.length) { chain = c; chain.turn = o; } }
  if (!chain.length && !even) throw new Error("eg foam: the net has no far side"); if (chain.turn < 0) chain.reverse();
  return (PATS[kind] = { V, cells, chain, D });
}
// one hole: the cell drawn in toward its middle by the width of the strands; c < 1 = sharper corners (a strand that has died leaves nothing behind)
const hole = (p, sq) => { const N = p.length; let cx = 0, cy = 0; for (const q of p) { cx += q[0]; cy += q[1]; } cx /= N; cy /= N; const v = p.map((q) => { const dx = q[0] - cx, dy = q[1] - cy, l = Math.hypot(dx, dy / sq) || 1, k = Math.max(0.1, 1 - q[2] / l); return [cx + dx * k, cy + dy * k, q[3]]; }); if (v.every((q) => q[2] >= 0.99)) return curve(v, true);
  let d = "", X = 0, Y = 0; for (let i = 0; i < N; i++) { const a = v[(i + N - 1) % N], b = v[i], e = v[(i + 1) % N], c = b[2] / 2, x = h5(lerp(b[0], a[0], c)), y = h5(lerp(b[1], a[1], c)), bx = h5(b[0]), by = h5(b[1]), ex = h5(lerp(b[0], e[0], c)), ey = h5(lerp(b[1], e[1], c)); d += (i ? `l${x - X} ${y - Y}` : `M${x} ${y}`) + (c < 0.03 ? `l${ex - x} ${ey - y}` : `q${bx - x} ${by - y} ${ex - x} ${ey - y}`); X = ex; Y = ey; } return d + "Z"; };
// foam parts round whatever stands in it: everything slides sideways past a body, closes again behind it
const partOf = (bodies, sq) => (x, y) => { let X = x; for (const [bx, hw, by] of bodies) { const dy = ((y - by) / (hw * lerp(0.75, 1.3, sq))) * (y > by ? 2.4 : 1); if (dy > 1.7 || dy < -2.2) continue; const g = Math.exp(-dy * dy * 1.3), dx = x - bx, a = Math.abs(dx); if (a < hw * 3.2) X += Math.sign(dx || 1) * hw * 0.62 * g * (1 - a / (hw * 3.2)) ** 1.6; } return X; };
// lace(G, t, o): front(u) = metres from the farthest reach to the foam's edge; str = stretched toward the sea; w = strand width (1 = fresh, 0 = dead)
function lace(G, t, o) {
  const pat = pattern(o.pat ?? "fine"), ps = G.ps ?? 1, { str = 1, w = 1 } = o, dm = pat.D * ps, [ua0, ua1] = span(G, o.front(0)), [ub0, ub1] = span(G, o.front(0) + dm * str), u0 = Math.min(ua0, ub0) - 0.25 * ps, u1 = Math.max(ua1, ub1) + 0.25 * ps, sh = o.shift ?? 0, memo = new Map(), part = partOf(o.bodies ?? [], 0.5), sd = o.seed ?? 1;
  const at = (id, tile) => { const key = id * 64 + tile + 32; let v = memo.get(key); if (v) return v; const [vu, vd] = pat.V[id], U = (vu + tile * PER) * ps + sh, rel = Math.min(1, vd / pat.D), d = o.front(U) + vd * ps * str + 0.012 * ps * Math.sin(t * 1.3 + U * 7 / ps + vd * 9) * (0.4 + rel), Uw = U + 0.012 * ps * Math.sin(t * 1.1 + vd * 14 + U * 5 / ps), p = G.map(Uw, d), n1 = noise(U / 0.31 / ps + 40, sd) * 0.6 + noise(U / 0.12 / ps + vd * 11 + 80, sd + 3) * 0.4, wd = w * ps * (0.03 * (1 - rel) ** 1.7 + 0.0075) * (0.25 + 1.5 * n1) * seg(1 - rel, 0.14, 0.5) * lerp(1, seg(n1, 0.26, 0.5), seg(rel, 0.12, 0.5)) * (G.fat ?? 1), px = wd * p[2]; v = [part(p[0], p[1]), p[1], px < 0.6 ? 0 : px, clamp((px < 0.6 ? 0 : 0.2) + px / 2.4), p[2], rel, id]; memo.set(key, v); return v; };
  let d = "", white = "", redD = "", full = true, bw = "", br = ""; const q = o.q, t0 = Math.floor((u0 - sh) / PER / ps), t1 = Math.floor((u1 - sh) / PER / ps), bub = new Set(), top = -90, bot = 2010;
  if (q || w > 0.02) for (let T = t0; T <= t1; T++) for (const c of pat.cells) { const Uc = (c.u + T * PER) * ps + sh; if (Uc < u0 || Uc > u1) continue; const p = c.ids.map((id, i) => at(id, T + c.off[i])); if (p.every((v) => v[0] < -30) || p.every((v) => v[0] > 1110) || p.every((v) => v[1] < top) || p.every((v) => v[1] > bot)) continue; const sq = G.sq(p[0][1]), H0 = hole(p, sq); d += H0;
    for (const v of p) if (v[2] > 8.5 && hash(v[6] * 3.3) < 0.75) { const k = v[6] + T * 9999; if (!bub.has(k)) { bub.add(k); const r = v[2] * (0.16 + 0.2 * hash(v[6])) * (1 + 0.15 * Math.sin(t * 2 + v[6])); d += disc(v[0], v[1], r, r * (0.4 + 0.6 * sq)); } }
    for (const v of p) if (v[2] > 3.6 && hash(v[6] * 5.7) < 0.62) { const k = -1 - v[6] - T * 9999; if (!bub.has(k)) { bub.add(k); const r = Math.min(9, v[2] * (0.28 + 0.34 * hash(v[6] + 4))) * (1 + 0.12 * Math.sin(t * 2.6 + v[6])), e = disc(v[0] + v[2] * jit(v[6], 0.9), v[1] + v[2] * jit(v[6] + 1, 0.5), r, r * (0.55 + 0.45 * sq)); if (q && q(v[0], v[1], v[6]) > 0.5) br += e; else bw += e; } }
    if (q) { const s = p.map((v) => { const k = 1 - q(v[0], v[1], v[6]); return [v[0], v[1], v[2] * k < 1.1 ? 0 : v[2] * k, Math.min(v[3], 0.02 + k * 1.2), k]; }); const ring = "M" + p.map((v) => `${h5(v[0])} ${h5(v[1])}`).join("L") + "Z"; if (s.some((v) => v[4] < 0.98)) redD += ring + H0; if (s.some((v) => v[4] > 0.02)) { white += ring + hole(s, sq); full = false; } } }
  if (!d) return { d: "" };
  // the whole mass: along the edge and back along the torn far side
  const A = [], B = [], n0 = pat.chain.length; const st = 0.07 * ps; for (let u = u0 - 0.6 * ps; u <= u1 + 0.6 * ps; u += st) { const p = G.map(u, o.front(u) - 0.004 * ps); A.push([part(p[0], p[1]), p[1]]); }
  for (let T = t0 - 1; T <= t1 + 1; T++) for (let i = 0; i < n0; i++) { const [id, of] = pat.chain[i], U = (pat.V[id][0] + (T + of) * PER) * ps + sh; if (U < u0 - 0.4 * ps || U > u1 + 0.4 * ps) continue; const v = at(id, T + of); B.push([v[0], v[1], U]); }
  const mass = "M" + [...A, ...B.reverse()].map((v) => `${h5(clamp(v[0], -900, 1980))} ${h5(clamp(v[1], -900, 2900))}`).join("L") + "Z";
  return { bw, br, d: mass + d, white, red: full ? mass + d : redD };
}
// ---------------------------------------------------------------- THE LIP: heaps on the running edge, one mass with uneven thickness, never a row of balls
function lip(G, t, o) {
  const cut = o.cut ?? 0, ps = G.ps ?? 1, [a0, a1] = span(G, o.front(0)), part = partOf(o.bodies ?? [], 0.5), sd = o.seed ?? 1, R0 = 0.03 * G.lip * (o.size ?? 1), sp = 0.033 * G.lip * Math.max(1, (o.size ?? 1) * 0.8, 9 / (0.033 * G.lip * G.map(0, o.front(0))[2])), i0 = Math.floor(a0 / sp) - 2, i1 = Math.ceil(a1 / sp) + 2, H = o.high ?? 1, churn = o.churn ?? 0, L = [];
  for (let r = 2; r >= 0; r--) for (let i = i0; i <= i1; i++) { const q = sd * 97 + i * 5.31 + r * 1013, u = (i + r * 0.37 + jit(q, 0.45)) * sp, env = 0.3 + 1.15 * noise(u / (0.19 * G.lip) + 50, sd + 2) ** 1.3 + 0.25 * noise(u / (0.05 * G.lip) + 90, sd + 5), k = hash(q + 2); if (r && k > env * 1.05) continue; const on = cut ? seg(noise(u / (0.42 * ps) + 20, sd + 8), cut, cut + 0.18) : 1; if (on < 0.05) continue;
    const rad = R0 * env * (0.55 + 0.75 * k) * (r === 0 ? 0.82 : r === 1 ? 1.05 : 0.8) * (1 + (0.05 + 0.2 * churn) * Math.sin(t * (1.6 + 7 * churn) + k * 40)) * (o.w ?? 1) * on; if (rad * 60 < 0.05) continue; const p = G.map(u, o.front(u) + (0.012 + r * 0.027 * env + jit(q + 4, 0.007)) * G.lip * (o.size ?? 1)), x = part(p[0], p[1]), R = rad * p[2]; if (x < -80 || x > 1160 || R < 0.7) continue; L.push([x, p[1] - R * (0.3 + 0.25 * H), R, q, r]); }
  L.sort((a, b) => a[1] + a[2] * 0.4 - b[1] - b[2] * 0.4); return L;
}
const cres = (x, y, r, a = 0.5) => `M${h5(x - r * 0.96)} ${h5(y + r * 0.1)}A${h5(r)} ${h5(r * 0.86)} 0 0 0 ${h5(x + r * 0.96)} ${h5(y + r * 0.1)}A${h5(r * 1.25)} ${h5(r * a * 1.5)} 0 0 1 ${h5(x - r * 0.96)} ${h5(y + r * 0.1)}Z`;
// heaps -> svg: ink round the whole mass only, hard shadow in the bellies, small lights and bubbles
function heapSvg(L, C, o = {}) {
  if (!L.length) return ""; let m = "", c = "", h = "", b = ""; for (const [x, y, r, q] of L) { m += disc(x, y, r, r * 0.86); const k = hash(q + 9); if (r > 7 && k < 0.62) c += cres(x, y, r * 0.98, 0.3 + 0.3 * k); if (r > 9 && k > 0.35) h += `M${h5(x - r * 0.5)} ${h5(y - r * 0.28)}q${h5(r * 0.18)} ${h5(-r * 0.3)} ${h5(r * 0.52)} ${h5(-r * 0.3)}`; if (r > 11 && k > 0.55) b += disc(x + r * jit(q + 3, 0.4), y + r * 0.12, r * 0.15, r * 0.13); }
  const id = EG.uid("h"), w = o.ink ?? 5; return `<defs><path id="${id}" d="${m}"/></defs>${[0, ...(o.drop ? [o.drop] : [])].map((y) => `<use href="#${id}"${y ? ` y="${r1(y)}"` : ""} fill="${C.ink}" stroke="${C.ink}" stroke-width="${r1(w * 2)}"/>`).join("")}<use href="#${id}" fill="${C.foam}"/>` + P(c, C.foamD) + S(h, C.foamL, Math.max(2, w * 0.62), 0.95) + (b ? `<path d="${b}" fill="${C.foamL}" stroke="${C.foamD}" stroke-width="${r1(w * 0.36)}"/>` : "");
}
export const whiteC = () => ({ foam: M.foam, foamD: mix(M.foamD, M.sea, 0.12), foamL: M.foamL, ink: mix(E.ink, M.deep, 0.45) });
export const redC = () => ({ foam: RED.foam, foamD: RED.foamD, foamL: RED.foamL, ink: mix(E.ink, RED.foamD, 0.35) });
// ---------------------------------------------------------------- THE CLOCK. s = seconds since this wave broke (EP.WAVES): < 0 it comes as a swell, 0 .. in runs up, turn, out, then dead
const W = EP.WAVES, T1 = W.in, T2 = W.in + W.turn, T3 = T2 + W.out;
export function clock(s, G) {
  const a = clamp(s / T1), out = seg(s, T2 - 0.06, T3 + 0.05), D = s < 0 ? G.run * (1 - 1.42 * s) : G.run * (1 - a) ** 1.75 - 0.03 * (G.ps ?? 1) * Math.sin(Math.PI * clamp((s - T1 + 0.1) / (W.turn + 0.2))) + G.out * out;
  return { D, a, out, str: lerp(0.3, 1, sm(a)) * (1 + 0.55 * out), w: s < 0 ? 0 : lerp(0.75, 1.12, sm(a)) * (1 - 0.72 * out) * (1 - seg(s, T3, T3 + 0.6)), size: lerp(2.7, 1, sm(s / 0.55)) * (1 - 0.35 * out), churn: 1 - sm(s / 0.75), high: 1 - sm(s / 0.7), rise: seg(s, -1.5, -0.12) * (1 - seg(s, 0, 0.3)), live: s > -1.6 && s < T3 + 0.7 };
}
const lobes = (u, n, sd) => (0.11 * Math.sin(u * 2.7 + n * 2.1 + sd) + 0.055 * Math.sin(u * 6.1 + n * 4.4) + 0.022 * Math.sin(u * 14 + n + sd));
export const redAt = (t, t0) => Math.max(0, (t - t0) / 0.8);
// q(x, y, seed) 0..1: how far the red has come up at this place. from = [[x, y] ...]; red 1 = both picture edges are red, 1 .. 1.6 the last white bubbles go under
const redField = (G, red, from) => { const all = G.flat || G.view === "FEET", far = from.map(([x, y]) => (all ? Math.max(...[[0, 0], [1080, 0], [0, 1920], [1080, 1920]].map(([a, b]) => Math.hypot(a - x, b - y))) * 0.92 : Math.max(x, 1080 - x))); return (x, y, id = 0, late = 0) => { let a = 9; from.forEach(([fx, fy], i) => { a = Math.min(a, Math.hypot(x - fx, (y - fy) * (all ? 1 : 0.55)) / far[i]); }); return sm((red * 1.42 - a ** 0.9 - 0.2 * hash(id * 1.7 + 3) - late) / 0.22); }; };
// the light that swims on the ground under thin water: the same cells, thin and bright, fat at the knots.   box [x0, y0, x1, y1] on screen, z = size of a cell
export function lightNet(view, t, o = {}) {
  const G = ground(view), pat = pattern("net"), ps = (G.ps ?? 1) * (o.z ?? 1), [d0, d1] = o.d ?? [0, 1.5], [a0, a1] = span(G, d0), [b0, b1] = span(G, d1), u0 = Math.min(a0, b0), u1 = Math.max(a1, b1), memo = new Map(); let d = "";
  const at = (id, T) => { const k = id * 64 + T + 32; let v = memo.get(k); if (v) return v; const [vu, vd] = pat.V[id], U = (vu + T * PER) * ps, D = d0 + vd * ps, a = 0.036 * ps, p = G.map(U + a * Math.sin(t * 1.15 + vd * 17 + U * 9 / ps) + a * 0.7 * Math.sin(t * 1.9 + id), D + a * Math.sin(t * 0.95 + U * 13 / ps) + a * 0.7 * Math.cos(t * 1.6 + id * 1.7)); v = [p[0], p[1], (o.w ?? 0.0022) * ps * p[2] * (0.4 + 1.2 * noise(U * 3 / ps + t * 0.4, vd * 3 | 0)), 1]; memo.set(k, v); return v; };
  for (let T = Math.floor(u0 / PER / ps); T <= Math.floor(u1 / PER / ps); T++) for (const c of pat.cells) { if (d0 + c.v * ps > d1 || c.v < 0.06) continue; const U = (c.u + T * PER) * ps; if (U < u0 - 0.2 * ps || U > u1 + 0.2 * ps) continue; const p = c.ids.map((id, i) => at(id, T + c.off[i])); if (p.every((v) => v[0] < -20) || p.every((v) => v[0] > 1100) || p.every((v) => v[1] < -20) || p.every((v) => v[1] > 1940)) continue; d += "M" + p.map((v) => `${h5(v[0])} ${h5(v[1])}`).join("L") + "Z" + hole(p, G.sq(p[0][1])); }
  return P(d, o.col ?? M.glint, o.a ?? 0.5, ' fill-rule="evenodd"');
}
// ---------------------------------------------------------------- ONE SHEET OF WATER with its lace and its lip
const along = (G, f, d0, d1, st = 0.16) => { const ps = G.ps ?? 1, o = []; for (let u = d0; u <= d1; u += st * ps) { const p = G.map(u, f(u)); o.push([clamp(p[0], -400, 1480), clamp(p[1], -300, 2300)]); } return o; };
const area = (a, b) => curve(a) + "L" + curve(b.slice().reverse()).slice(1) + "Z";
function sheet(G, t, o) {
  const ps = G.ps ?? 1, front = o.front, sd = o.seed ?? 1, to = o.to ?? 1.4 * ps, [a0, a1] = span(G, front(0)), [b0, b1] = span(G, front(0) + to), u0 = Math.min(a0, b0) - 0.3 * ps, u1 = Math.max(a1, b1) + 0.3 * ps, lo = along(G, front, u0, u1), k = o.a ?? 1, red = o.red ?? 0; let s = "", f = "";
  const band = (c, wb) => along(G, (u) => front(u) + c + wb * Math.sin(u * 5 / ps + t * 0.9 + c * 9) + wb * 0.6 * Math.sin(u * 11 / ps - t * 0.6), u0, u1), top = along(G, (u) => Math.max(front(u), 0) + to, u0, u1), shal = o.shal ?? M.shal;
  // three flat depths: glass at the edge, then green, then sea
  s += P(area(top, lo), shal, 0.42 * k) + P(area(top, band(0.2 * ps, 0.035 * ps)), mix(shal, M.sea, 0.55), 0.5 * k) + P(area(top, band(0.52 * ps, 0.06 * ps)), M.sea, 0.6 * k) + S(curve(lo), mix(M.foamL, M.shal, 0.2), 3, 0.75 * k);
  const from = o.from ?? [[540, 1500]], q = red > 0 ? redField(G, red, from) : null, L = o.streaks ? { d: "" } : lace(G, t, { front, str: o.str, w: o.w, seed: sd, bodies: o.bodies, pat: o.pat ?? G.pat, q, shift: o.shift }), C = whiteC(), R = redC(), H = lip(G, t, { front, seed: sd, bodies: o.bodies, size: o.size, w: o.lw ?? 1, churn: o.churn, high: o.high }), pxm = G.map(0, front(0))[2], ink = o.ink ?? clamp(pxm * (G.lip) / 170, 1.4, 6), drop = clamp(pxm * 0.009 * G.lip, 1, 14);
  if (q) { // the stain runs ahead, under the white: a dark lens that grows out of the place where it starts
    const all = G.flat || G.view === "FEET", dep = 1.02 * ps * (o.str ?? 1); let d = ""; for (const [fx, fy] of from) { const [uf, df] = G.inv(fx, fy), far = all ? Math.max(...[[0, 0], [1080, 0], [0, 1920], [1080, 1920]].map(([a, b]) => Math.hypot(a - fx, b - fy))) : Math.max(fx, 1080 - fx), pm = G.map(uf, df)[2], Rr = (far * 1.25 * Math.min(1.5, red * 1.42 + 0.06) ** 1.12) / pm, A = [], B = []; for (let i = 0; i <= 40; i++) { const x = (i / 20 - 1) * 0.999, u = uf + x * Rr; if (u < u0 - 0.3 * ps || u > u1 + 0.3 * ps) continue; const c = Rr * Math.sqrt(1 - x * x) * (1 + 0.16 * Math.sin(u * 13 / ps + t) + 0.1 * Math.sin(u * 29 / ps)), z0 = front(u) + 0.004, m = Math.min(Math.max(df, z0), z0 + dep), p0 = G.map(u, clamp(m - c, z0, z0 + dep)), p1 = G.map(u, clamp(m + c, z0, z0 + dep * (0.9 + 0.1 * Math.sin(u * 8 / ps)))); A.push(p1); B.push(p0); } if (A.length > 2) d += area(A, B); }
    f += P(d, mix(RED.foamD, M.shal, 0.16), 0.8); }
  const net = (d, c, cd, hair, lit) => { if (!d) return ""; const id = EG.uid("l"); return `<defs><path id="${id}" d="${d}" fill-rule="evenodd"/></defs><use href="#${id}" x="${r1(drop * 0.3)}" y="${r1(drop)}" fill="${cd}"/>${lit ? `<use href="#${id}" x="${r1(-drop * 0.3)}" y="${r1(-drop * 0.45)}" fill="${lit}"/>` : ""}<use href="#${id}" fill="${c}"${hair ? ` stroke="${c}" stroke-width=".5"` : ""}/>`; };
  if (o.streaks) { let a = "", b = ""; const [e0, e1] = span(G, front(0) + 0.2 * ps), m = Math.ceil((e1 - e0) / (0.055 * ps)); for (let i = 0; i < m; i++) { const q2 = sd * 7 + i * 5.1, v = hash(q2 + 1) ** 1.6, u = lerp(e0, e1, (i + hash(q2)) / m), p = G.map(u, front(u) + (0.035 + 0.36 * v) * ps * (o.str ?? 1)), L2 = p[2] * ps * (0.05 + 0.16 * hash(q2 + 2)) * (1 - 0.5 * v), h = p[2] * ps * 0.013 * (1 - 0.55 * v) * (0.6 + 0.8 * hash(q2 + 3)) * o.w; if (h < 0.5) continue; const w2 = L2 * 0.5, k2 = jit(q2 + 4, h * 1.5); a += `M${h5(p[0] - w2)} ${h5(p[1])}q${h5(w2 * 0.5)} ${h5(-h + k2)} ${h5(w2)} ${h5(-h * 0.3)}t${h5(w2)} ${h5(h * 0.4)}q${h5(-w2 * 0.6)} ${h5(h * 1.6 + k2 * 0.4)} ${h5(-w2)} ${h5(h)}t${h5(-w2)} ${h5(-h * 1.1)}`; } f += P(a, C.foam, 0.95); }
  if (L.d) f += q ? net(L.red, R.foam, R.foamD, 1, R.foamL) + net(L.white, C.foam, C.foamD) : net(L.d, C.foam, C.foamD);
  const bubs = (d, K) => (d ? `<path d="${d}" fill="${K.foamL}" stroke="${K.foamD}" stroke-width="1.8"/>` : ""); f += bubs(L.bw, C) + bubs(L.br, R);
  f += "<!--r-->";
  if (q) { const A = [], B = []; for (const h of H) { const v = q(h[0], h[1], h[3], h[4] === 0 && hash(h[3] + 5) < 0.18 ? 0.3 : 0); if (v > 0.02) A.push([h[0], h[1] + h[2] * 0.12 * (1 - v), h[2] * (0.45 + 0.55 * v), h[3], h[4]]); if (v < 0.96) B.push([h[0], h[1] + v * h[2] * 0.45, h[2] * (1 - v) ** 0.7, h[3], h[4]]); } f += heapSvg(A, R, { ink, drop }) + heapSvg(B, C, { ink: ink * 0.8 }); }
  else f += heapSvg(H, C, { ink, drop });
  // ridges: older heaps that ride on the sheet behind the edge, broken into clumps
  const rid = (o.ridges ?? []).map(([c, z, cut], i) => lip(G, t, { front: (u) => front(u) + c * ps * (o.str ?? 1) + 0.05 * ps * Math.sin(u * 4.3 / ps + i * 2 + sd), seed: sd + 31 + i * 17, bodies: o.bodies, size: (o.size ?? 1) * z, w: o.lw ?? 1, churn: o.churn, cut })).flat().sort((a, b) => a[1] - b[1]);
  if (rid.length) { const g = (L2, K) => heapSvg(L2, K, { ink: ink * 0.5 }); f = f.replace("<!--r-->", q ? g(rid.map((h) => { const v = q(h[0], h[1], h[3]); return [h[0], h[1], h[2] * v, h[3], 0]; }).filter((h) => h[2] > 1), R) + g(rid.map((h) => { const v = q(h[0], h[1], h[3], hash(h[3] + 5) < 0.2 ? 0.25 : 0); return [h[0], h[1] + v * h[2] * 0.4, h[2] * (1 - v) ** 0.7, h[3], 0]; }).filter((h) => h[2] > 1), C) : g(rid, C)); }
  f = f.replace("<!--r-->", "");
  const near = (o.bodies ?? []).length ? H.filter((h) => o.bodies.some(([x, hw, y]) => Math.abs(h[0] - x) < hw * 1.35 && h[1] + h[2] * 0.3 > y)) : []; let fr = ""; if (near.length) { if (!q) fr = heapSvg(near, C, { ink }); else { const A = [], B = []; for (const h of near) { const v = q(h[0], h[1], h[3], h[4] === 0 && hash(h[3] + 5) < 0.18 ? 0.3 : 0); if (v > 0.02) A.push([h[0], h[1] + h[2] * 0.12 * (1 - v), h[2] * (0.45 + 0.55 * v), h[3], h[4]]); if (v < 0.96) B.push([h[0], h[1] + v * h[2] * 0.45, h[2] * (1 - v) ** 0.7, h[3], h[4]]); } fr = heapSvg(A, R, { ink }) + heapSvg(B, C, { ink: ink * 0.8 }); } }
  return { sheet: s, foam: f, front: fr };
}
// ---------------------------------------------------------------- the swell that comes in, stands up and breaks
function swell(G, t, D, rise, sd) {
  if (rise < 0.01) return ""; const ps = G.ps ?? 1, h = (0.12 + 0.34 * rise) * G.lip * rise, [a0, a1] = span(G, D), st = (a1 - a0) / 34, base = [], top = [], mid = [], lit = []; let s = "", heaps = [];
  for (let i = -2; i <= 36; i++) { const u = a0 + i * st, f = D + 0.18 * ps * Math.sin(u * 0.9 / ps + sd), p = G.map(u, f), hh = h * p[2] * (0.72 + 0.42 * noise(u / 0.7 / ps + 30, sd) + 0.05 * Math.sin(t * 5 + i)), th = 0.5; base.push([p[0], p[1] + hh * 0.16]); top.push([p[0] + hh * 0.1, p[1] - hh]); mid.push([p[0], p[1] - hh * (0.42 + 0.1 * Math.sin(i * 1.7 + t))]); lit.push([p[0], p[1] - hh * 0.8]);
    const c = seg(rise, 0.45 + 0.4 * noise(u / 0.5 / ps + 9, sd + 4), 1.05); if (c > 0.02) for (let j = 0; j < 3; j++) { const q = sd * 41 + i * 7 + j * 77, R = hh * (0.17 + 0.16 * hash(q)) * c; if (R > 0.8) heaps.push([p[0] + jit(q + 1, st * p[2] * 0.6), p[1] - hh * (1 - 0.5 * c * j / 2) + R * 0.4, R, q, j]); } }
  s += P(area(top, base), mix(M.sea, M.deep, 0.65), Math.min(1, rise * 3)) + P(area(lit, mid), mix(M.sea, M.seaL, 0.35), Math.min(1, rise * 3)) + P(area(top, lit), M.seaL, Math.min(1, rise * 3)) + S(curve(top), mix(E.ink, M.deep, 0.5), clamp(h * G.map(0, D)[2] / 16, 1, 5), Math.min(1, rise * 2));
  heaps.sort((a, b) => a[1] - b[1]); return s + heapSvg(heaps, whiteC(), { ink: clamp(h * G.map(0, D)[2] / 22, 0.8, 4) });
}
// what a wave leaves behind on the sand: the last bubbles of its edge, one by one gone, and the light on the wet
function left(G, t, s, n, sd, front) {
  const e = s - T2; if (e < 0.02 || e > 2.3) return ""; const [a0, a1] = span(G, 0), ps = G.ps ?? 1; let ring = "", dot = "", lights = ""; const m = Math.ceil((a1 - a0) / (0.045 * G.lip));
  for (let i = 0; i < m; i++) { const q = sd * 13 + i * 3.1 + n * 71, u = lerp(a0, a1, (i + hash(q)) / m), life = 0.35 + 1.7 * hash(q + 1), d = 0.01 + (hash(q + 4) < 0.55 ? 0.03 : 0.55) * hash(q + 2) * ps + lobes(u / ps, n, sd) * ps; if (e > life || front(u) < d + 0.02 * ps) continue; const p = G.map(u, d), g = noise(u / 0.16 / ps, sd + 7), r = (0.0045 + 0.012 * hash(q + 3) ** 2) * G.lip * p[2] * (0.5 + g) * Math.min(1, (life - e) * 9); if (r < 0.6) continue; if (r > 4) ring += disc(p[0], p[1], r, r * 0.72); else dot += disc(p[0], p[1], r, r * 0.7); }
  for (let i = 0; i < 26; i++) { const q = sd * 5 + i * 9.7, u = lerp(a0, a1, hash(q)), d = lerp(0.03, G.out * 0.92, hash(q + 1)), p = G.map(u, d); if (front(u) < d) continue; const a = 1 - seg(e, 0.9 + hash(q + 2), 1.5 + hash(q + 2) * 0.8), L = (0.1 + 0.2 * hash(q + 3)) * p[2] * a, w = 0.012 * p[2] * a * ps; lights += `M${h5(p[0] - L / 2)} ${h5(p[1])}q${h5(L * 0.5)} ${h5(-w)} ${h5(L)} 0q${h5(-L * 0.5)} ${h5(w)} ${h5(-L)} 0`; }
  return P(lights, mix(M.wetL, M.sky2, 0.6), 0.75) + (ring ? `<path d="${ring}" fill="${mix(M.shal, M.foamL, 0.35)}" stroke="${M.foam}" stroke-width="2.6"/>` : "") + P(dot, M.foam, 0.95);
}
// ---------------------------------------------------------------- rings and small heaps where a body stands in the water
function collars(t, list, on, C, o = {}) {
  let d = "", c = "", r = "", bu = ""; list.forEach(([x, hw, y], b) => { const sq = o.sq ?? 0.4; for (let i = 0; i < 2; i++) { const k = t / 2.4 + i / 2 + b * 0.37, u = k - Math.floor(k), R = hw * (1.15 + 0.4 * u), a = 0.5 + 0.5 * u; r += `M${h5(x - R * Math.cos(a))} ${h5(y + R * sq * Math.sin(a))}Q${h5(x)} ${h5(y + R * sq * 1.5)} ${h5(x + R * Math.cos(a))} ${h5(y + R * sq * Math.sin(a))}`; }
    if (on < 0.04) return; const O = [], I = [], m = Math.max(12, Math.round(hw / 6)); for (let i = 0; i <= m; i++) { const v = i / m, a = lerp(0.1, Math.PI - 0.1, v), e = noise(v * 6 + b * 9 + t * 0.16, 5), th = Math.min(38, hw * 0.3) * on * Math.sin(Math.PI * clamp(v, 0.02, 0.98)) ** 0.9 * (0.25 + 1.1 * e) * (i % 2 ? 1.18 : 0.82), ca = Math.cos(a), sa = Math.sin(a); O.push([x + ca * (hw * 0.98 + th), y + sa * (hw * sq + th * 0.8) + 2]); I.push([x + ca * hw * 0.9, y + sa * hw * sq * 0.86 - 3]); if (th > 15 && hash(i + b * 7) < 0.5) c += cres(x + ca * (hw + th * 0.45), y + sa * (hw * sq + th * 0.36), th * 0.4, 0.35); if (hash(i * 3 + b) < 0.35) { const q = 2 + 4 * hash(i + b); bu += disc(x + ca * (hw * 1.05 + th * 1.5), y + sa * (hw * sq * 1.05 + th * 1.35), q * on, q * 0.75 * on); } }
    d += curve(O) + "L" + curve(I.reverse()).slice(1) + "Z"; });
  return S(r, mix(M.foamL, M.seaL, 0.35), 2.4, 0.4) + (d ? `<path d="${d}" fill="${C.foam}" stroke="${C.ink}" stroke-width="${r1(o.ink ?? 3)}" stroke-linejoin="round"/>` + P(c, C.foamD) + P(bu, C.foam) : "");
}
// a line on the ground d(u) metres out, as screen points from edge to edge
export const lineAt = (g, d, st = 75) => { const f = typeof d === "function" ? d : () => d, L = []; let u = -1; for (let x = -90; x <= 1180; x += st) { for (let i = 0; i < 16; i++) { const p = g.map(u, f(u)); u += clamp((x - p[0]) / p[2], -4, 4) * 0.7; } const p = g.map(u, f(u)); L.push([clamp(p[0], -400, 1500), clamp(p[1], -300, 2400)]); } return L; };
// the torn, boiling foam where something very big stands in the water: covers its waterline.   k = heap size
export function churn(t, x, hw, y, o = {}) {
  const k = o.k ?? hw * 0.16, H = [], sq = o.sq ?? 0.3, on = o.on ?? 1; let w = ""; const n = Math.round((hw / k) * 7);
  for (let j = 0; j < 3; j++) for (let i = 0; i <= n; i++) { const q = i * 5.9 + j * 311 + (o.seed ?? 2), a = lerp(-0.18, Math.PI + 0.18, (i + jit(q, 0.6)) / n), e = noise((i / n) * 7 + j * 3 + t * 0.35, 6), R = k * (0.35 + 1.05 * e) * (0.55 + 0.75 * hash(q + 1)) * (1 - 0.2 * j) * on * (1 + 0.1 * Math.sin(t * 3.1 + i * 1.7)); if (R < 1.5 || (j && e < 0.35)) continue; const ex = 1 + j * 0.13 * (0.6 + e) + 0.02 * Math.sin(t * 1.4 + i); H.push([x + Math.cos(a) * hw * ex, y + Math.sin(a) * hw * sq * ex - R * 0.4 + j * k * 0.35, R, q, j]); }
  for (let i = 0; i < 16; i++) { const c = t / 1.9 + hash(i * 3.1), u = c - Math.floor(c), a = Math.PI * hash(i * 7.7 + Math.floor(c)), R = hw * (1.1 + 0.75 * u), L = hw * 0.34 * Math.sin(Math.PI * u); w += `M${h5(x + Math.cos(a) * R - L / 2)} ${h5(y + Math.sin(a) * R * sq + k * 0.6)}q${h5(L / 2)} ${h5(k * 0.3)} ${h5(L)} 0q${h5(-L / 2)} ${h5(k * 0.62)} ${h5(-L)} 0`; }
  H.sort((a, b) => a[1] - b[1]); return P(w, M.foam, 0.85 * on) + heapSvg(H, whiteC(), { ink: clamp(k * 0.13, 2, 5), drop: k * 0.18 });
}
// ---------------------------------------------------------------- PUBLIC
export const _pat = pattern;
export const calmEdge = (view, t) => { const G = ground(view), ps = G.ps ?? 1; return (u) => G.calm + (0.05 * Math.sin(u * 3.1 / ps + t * 0.5) + 0.03 * Math.sin(u * 7.3 / ps - t * 0.8) + 0.05 * Math.sin(t * 0.9)) * ps; };
export function idle(view, t, o = {}) {
  const G = ground(view), ps = G.ps ?? 1, per = o.period ?? 3.3, k = o.k ?? 1, C = []; let s = "";
  for (let i = 0; i < 2; i++) { const c = t / per + i * 0.53 + 9, n = Math.floor(c), u = c - n, up = seg(u, 0.05, 0.42), bk = seg(u, 0.46, 1), amp = (0.22 + 0.16 * hash(n * 3.3 + i)) * k * ps, D = G.calm + 0.42 * ps * (1 - up) - amp * up + (amp + 0.2 * ps) * bk, a = seg(u, 0, 0.12) * (1 - seg(u, 0.8, 1)), sd = 11 + (n % 9) * 3 + i, front = (v) => D + lobes(v / ps, n, sd) * 0.8 * ps; C.push([D, a, sd, front, u, bk]); }
  C.sort((p, q) => q[0] - p[0]); for (const [, a, sd, front, , bk] of C) { if (a < 0.02) continue; const q = sheet(G, t, { front, seed: sd, streaks: true, w: 1.1 * a * (1 - 0.5 * bk), str: 0.5 + 0.4 * bk, size: 0.62 * (0.3 + 0.7 * a), churn: 0.2, high: 0.3, a, to: 0.7 * ps, ink: Math.min(3, clamp(G.map(0, front(0))[2] * G.lip / 260, 1, 4)) }); s += q.sheet + q.foam; }
  return s + (o.bodies ? collars(t, o.bodies, 0.5, whiteC(), {}) : "");
}
export function wave(view, t, o = {}) {
  const G = ground(view), ps = G.ps ?? 1, n = o.n ?? 1, s0 = t - (o.w0 ?? 0) - (n - 1) * W.period, st = o.stay ?? 0, s = o.hold ? T1 + 0.1 : s0 < T1 + 0.1 ? s0 : Math.max(T1 + 0.1, s0 - st), stand = o.hold ? 1 : st ? seg(s0, T1 - 0.1, T1 + 0.5) * (1 - seg(s0, T1 + 0.1 + st, T1 + 0.5 + st)) : 0, c = clock(s, G), sd = (o.seed ?? 1) + n * 7, red = o.red ?? 0, bodies = o.bodies ?? [], from = o.from ?? [[EP.VIEWS[view]?.hand?.x ?? 540, EP.VIEWS[view]?.hand?.y ?? 1500]];
  const amp = lerp(0.3, 1, sm(c.a)) * ps, lob = G.lobe ?? 1, br = stand * (0.022 * Math.sin(t * 1.35) + 0.012 * Math.sin(t * 2.3 + 1)), front = (u) => { let d = c.D + br * ps + lobes(u / ps, n, sd) * amp * lob; if (stand) d += stand * 0.008 * ps * Math.sin(t * 1.9 + u * 9 / ps); return d; };
  const out = { back: "", front: "", edge: (x) => { let u = 0; for (let i = 0; i < 12; i++) { const p = G.map(u, front(u)); u += ((x - p[0]) / p[2]) * 0.8; } return G.map(u, front(u))[1]; }, s, live: c.live || !!o.hold, wet: 0, red, swell: "" };
  if (!out.live) return out;
  out.back += swell(G, t, c.D, c.rise, sd); if (s > -0.02) { const q = sheet(G, t, { front, seed: sd, str: c.str * (1 + stand * 0.04 * Math.sin(t * 0.8)), w: c.w, size: c.size, lw: 1 - 0.75 * c.out - 0.25 * seg(s, T3, T3 + 0.5), churn: o.hold ? 0.03 : c.churn, high: c.high, bodies, red, from, ridges: G.ridges ?? [[0.17, 0.62, 0.5], [0.4, 0.5, 0.56]], a: seg(s, -0.02, 0.1) * (1 - seg(s, T3, T3 + 0.55)), to: Math.max(0.5 * ps, G.calm + 0.35 * ps - Math.max(0, c.D)) + (o.hold ? 0.6 : 0) }), id = EG.uid("w");
    out.back += q.sheet + (o.hold ? "" : left(G, t, s, n, sd, front)); const alive = s < T3 + 0.55 ? 1 : 0; out.back += `<g id="${id}"${s > T3 ? ` opacity="${r2(1 - seg(s, T3 + 0.05, T3 + 0.6))}"` : ""}>${q.foam}</g>`;
    // in front of the people: the same foam once more, only where it has run past them
    const pass = bodies.filter(([x, , by]) => out.edge(x) > by + 4), fade = s > T3 ? ` opacity="${r2(1 - seg(s, T3 + 0.05, T3 + 0.6))}"` : ""; if (alive && !G.flat && G.sea > 0) out.front += fade ? `<g${fade}>${q.front}</g>` : q.front;
    const on = pass.length || o.hold ? (1 - 0.8 * c.out) * (1 - seg(s, T3, T3 + 0.4)) : 0; out.wet = on; const rf = red > 0 ? redField(G, red, from) : null, list = o.hold ? bodies : pass; if (list.length && !G.flat) { const wC = whiteC(), rC = redC(); for (const b of list) { const v = rf ? rf(b[0], b[2]) : 0; if (v < 0.99) out.front += collars(t, [b], on * (1 - v), wC, { sq: G.flat ? 0.9 : G.sq(b[2]) }); if (v > 0.01) out.front += collars(t, [b], on * v, rC, { sq: G.flat ? 0.9 : G.sq(b[2]) }); } } }
  return out;
}
// the two counted waves of one call, already in the right order
export function call(view, t, o = {}) { const a = wave(view, t, { ...o, n: 1, red: 0, stay: 0 }), b = wave(view, t, { ...o, n: 2 }); return { back: a.back + b.back, front: a.front + b.front, waves: [a, b], edge: (x) => Math.max(a.live && a.s > 0 ? a.edge(x) : 0, b.live && b.s > 0 ? b.edge(x) : 0), wet: Math.max(a.wet, b.wet) }; }
