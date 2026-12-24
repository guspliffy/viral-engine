// The footprints (Curupira): THE FOREST. R1. USAGE header follows when the views stand.
import * as CU from "./legend-cu-look.mjs";
import * as CP from "./legend-cu-plan.mjs";
const { M, E, INK, mix, hash, lerp, clamp } = CU;
// ================================================================ pens
let DEC = 1; export const prec = (d) => { const o = DEC; DEC = d; return o; };      // coordinates to 1 / DEC px: whole px for what stands still, prec(10) for what moves
const rnd = (v) => Math.round(v * DEC) / DEC, r2 = (v) => Math.round(v * 100) / 100, TAU = Math.PI * 2, RAD = Math.PI / 180;
export const jit = (s, a = 1) => (hash(s) * 2 - 1) * a;
const num = (v) => { const s = "" + rnd(v); return s.replace(/^(-?)0\./, "$1."); }, rel = (dx, dy) => { const a = num(dx), b = num(dy); return (a[0] === "-" ? "" : " ") + a + (b[0] === "-" ? "" : " ") + b; };
export const P = (p, close = true) => { let x = rnd(p[0][0]), y = rnd(p[0][1]), d = `M${num(x)} ${num(y)}l`; for (let i = 1; i < p.length; i++) { const X = rnd(p[i][0]), Y = rnd(p[i][1]); d += rel(X - x, Y - y); x = X; y = Y; } return d + (close ? "Z" : ""); };
export const C = (p, close = true, ten = 0.5) => { const N = p.length, at = (i) => (close ? p[(i + N) % N] : p[clamp(i, 0, N - 1)]); let x = rnd(p[0][0]), y = rnd(p[0][1]), d = `M${num(x)} ${num(y)}c`;
  for (let i = 0; i < (close ? N : N - 1); i++) { const a = at(i - 1), b = at(i), c = at(i + 1), e = at(i + 2), q = ten / 3, X = rnd(c[0]), Y = rnd(c[1]); d += rel(b[0] + (c[0] - a[0]) * q - x, b[1] + (c[1] - a[1]) * q - y) + rel(c[0] - (e[0] - b[0]) * q - x, c[1] - (e[1] - b[1]) * q - y) + rel(X - x, Y - y); x = X; y = Y; } return d + (close ? "Z" : ""); };
export const O = (p, ten = 0.5) => C(p, false, ten);
export const oval = (x, y, rx, ry = rx) => `M${num(x - rx)} ${num(y)}a${num(rx)} ${num(ry)} 0 1 0 ${num(2 * rx)} 0a${num(rx)} ${num(ry)} 0 1 0 ${num(-2 * rx)} 0Z`;
const op = (a) => (a != null && a < 0.996 ? ` opacity="${r2(a)}"` : ""), bl = (b) => (b ? ` style="mix-blend-mode:${b}"` : "");
export const fill = (d, f, a, b) => (d && (a == null || a > 0.004) ? `<path d="${d}" fill="${f}"${op(a)}${bl(b)}/>` : "");
export const line = (d, c, w, a, b) => (d && (a == null || a > 0.004) ? `<path d="${d}" fill="none" stroke="${c}" stroke-width="${r2(w)}" stroke-linecap="round" stroke-linejoin="round"${op(a)}${bl(b)}/>` : "");
export const cut = (d, f, w = 5, col = INK) => (d ? `<path d="${d}" fill="${f}" stroke="${col}" stroke-width="${r2(w)}" stroke-linejoin="round"/>` : "");
export const clip = (d, inner) => { if (!inner) return ""; const c = CU.uid("c"); return `<clipPath id="${c}"><path d="${d}"/></clipPath><g clip-path="url(#${c})">${inner}</g>`; };
export const grad = (kind, a, stops) => { const id = CU.uid("g"), S = stops.map(([o, c, q]) => `<stop offset="${r2(o)}" stop-color="${c}"${q == null ? "" : ` stop-opacity="${r2(q)}"`}/>`).join("");
  return [kind === "r" ? `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1" gradientTransform="translate(${r2(a[0])} ${r2(a[1])}) scale(${r2(a[2])} ${r2(a[3] ?? a[2])})">${S}</radialGradient>` : `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${r2(a[0])}" y1="${r2(a[1])}" x2="${r2(a[2])}" y2="${r2(a[3])}">${S}</linearGradient>`, `url(#${id})`]; };
export const puff = (x, y, rx, ry, col, a, b) => { if (a < 0.01) return ""; const [d, u] = grad("r", [x, y, rx, ry], [[0, col, a], [0.4, col, a * 0.62], [0.75, col, a * 0.18], [1, col, 0]]); return d + `<ellipse cx="${r2(x)}" cy="${r2(y)}" rx="${r2(rx)}" ry="${r2(ry)}" fill="${u}"${bl(b)}/>`; };
export const box = (x0, y0, x1, y1) => `M${rnd(x0)} ${rnd(y0)}H${rnd(x1)}V${rnd(y1)}H${rnd(x0)}Z`;
// wood and mud stay warm brown at night too, as in the key (the lantern and the fire are in every night picture)
const warm = (c, k) => mix(c, M.sand, k), wood = () => ({ c: warm(M.trunk, 0.6), D: warm(M.trunkD, 0.34), L: warm(M.trunkL, 0.42), r: warm(M.root, 0.58), rL: warm(M.rootL, 0.36) }), soil = () => ({ c: warm(M.mud, 0.62), D: warm(M.mudD, 0.36), L: warm(M.mudL, 0.55) });
const sway = (inner, x, y, deg) => (inner ? `<g transform="rotate(${r2(deg)} ${rnd(x)} ${rnd(y)})">${inner}</g>` : "");
// ================================================================ limb: a root, branch or strand of a trunk along a line. p = [[x, y, width] ...]; f(u, v): u along 0..1, v across -.5 .. .5
export function limb(p) {
  const N = p.length - 1, at = (i) => p[clamp(i, 0, N)];
  const c = (u) => { const q = clamp(u) * N, i = Math.min(N - 1, Math.floor(q)), w = q - i, a = at(i - 1), b = at(i), d = at(i + 1), e = at(i + 2); const h = (k) => 0.5 * (2 * b[k] + (d[k] - a[k]) * w + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * w * w + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * w ** 3); return [h(0), h(1), Math.max(1, lerp(b[2], d[2], w * w * (3 - 2 * w)))]; };
  const f = (u, v = 0) => { const q = c(u), a = c(u - 0.012), b = c(u + 0.012), dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [q[0] - dy / l * q[2] * v, q[1] + dx / l * q[2] * v, q[2], -dy / l, dx / l]; };
  return Object.assign(f, { N, p, len: p.slice(1).reduce((s, q, i) => s + Math.hypot(q[0] - p[i][0], q[1] - p[i][1]), 0) });
}
// a hand-cut band along it, pinched at both ends
const band = (f, u0, u1, v0, v1, seed = 1, amp = 0.05, S = 0) => { S = S || Math.max(3, Math.round((u1 - u0) * f.N * 1.6)); const a = [], b = []; for (let i = 0; i <= S; i++) { const s = i / S, u = lerp(u0, u1, s), k = Math.sin(Math.PI * clamp(s * 0.94 + 0.03)) ** 0.45; a.push(f(u, v0)); b.unshift(f(u, lerp(v0, v1, k) + jit(seed + i * 3.1, amp) * k)); } return C([...a, ...b], true, 0.45); };
const strip = (f, u0, u1, v, seed, amp = 0.03) => { const S = Math.max(2, Math.round((u1 - u0) * f.N * 1.1)); return O(Array.from({ length: S + 1 }, (_, i) => f(lerp(u0, u1, i / S), v + jit(seed + i * 2.3, amp)))); };
// light of a lamp or a fire on a limb: a hard rim on the side that faces it, as wide as the light is strong
function rim(f, L, col, core, k = 1) {
  if (!L || (L.a ?? 1) < 0.02) return ""; const r = L.r ?? (col === undefined ? 700 : L.R ?? 800), S = Math.max(6, f.N * 3); let d = "", e = "";
  for (const s of [-1, 1]) { let run = []; const flush = () => { if (run.length > 1) { const A = run.map(([u]) => f(u, s * 0.5)), B = run.map(([u, I]) => f(u, s * (0.5 - 0.36 * I * k))); d += C([...A, ...B.reverse()], true, 0.45); const q = run.filter((z) => z[1] > 0.2); if (q.length > 1) e += O(q.map(([u, I]) => f(u, s * (0.5 - 0.5 * I * k - 0.05)))); } run = []; };
    for (let i = 0; i <= S; i++) { const u = i / S, q = f(u, s * 0.5), dx = L.at[0] - q[0], dy = L.at[1] - q[1], D = Math.hypot(dx, dy), face = (q[3] * s * dx + q[4] * s * dy) / (D || 1), I = clamp(1 - D / r) ** 0.8 * clamp(face * 1.5 + 0.35) * (L.a ?? 1); if (I * q[2] > 1.2) run.push([u, I]); else { if (run.length) run.push([u, 0]); flush(); } } flush(); }
  return fill(d, col, 0.92) + line(e, core, 2.6, 0.5);
}
// bark: o { d 0..1 (how deep in the dark), lit [x, y] (where the general light comes from), root: true (paler), moss 0..1, lines, seed, lamp, fire, w }
export function bark(p, o = {}) {
  const f = limb(p), sd = o.seed ?? 1, dep = o.d ?? 0, to = o.to ?? M.dark, dk = (c) => (dep ? mix(c, to, dep) : c), wm = Math.max(...p.map((q) => q[2]));
  const w0 = wood(), sees = (Q, r) => (Q ? (Q.a ?? 1) * Math.max(...[0.2, 0.5, 0.8].map((u) => { const q = f(u); return clamp(1 - Math.hypot(Q.at[0] - q[0], Q.at[1] - q[1]) / (Q.r ?? r)); })) : 0), IL = sees(o.lamp, 700), IF = sees(o.fire, 900);
  const near = (c, k) => mix(mix(c, o.lampC ?? c, k * IL), o.fireC ?? c, k * IF), c = near(dk(o.root ? mix(w0.r, w0.c, 0.35) : w0.c), 0.34), D = near(dk(w0.D), 0.12), L = near(dk(o.root ? w0.rL : w0.L), 0.7), K = mix(D, INK, 0.55);
  const m = f(0.5), lt = o.lit ?? [540, 700], s = Math.sign(m[3] * (lt[0] - m[0]) + m[4] * (lt[1] - m[1]) * 0.7) || 1, S = f.N * 2, a = [], b = [];
  for (let i = 0; i <= S; i++) { const w = i && i < S ? 0.035 : 0; a.push(f(i / S, 0.5 + jit(sd + i * 1.3, w))); b.unshift(f(i / S, -0.5 + jit(sd + i * 1.9 + 7, w))); }
  let out = cut(C([...a, ...b], true, 0.5), c, o.w ?? clamp(wm * 0.075, 3.5, 7)); if (wm < 16) return out + fill(band(f, 0.05, 0.9, s * 0.5, s * 0.1, sd), L, 0.6) + rim(f, o.lamp, o.lampC, o.lampK) + rim(f, o.fire, o.fireC, o.fireK);
  out += fill(band(f, 0.0, 1, -s * 0.5, -s * 0.1, sd + 3, 0.07), D, 0.92);
  let li = "", ln = "", n = o.lines ?? clamp(Math.round(wm / 17), 2, dep > 0.3 ? 4 : 7);
  const cuts = Math.max(1, Math.round(f.len / 330)); for (let i = 0; i < cuts; i++) { const u0 = (i + 0.12 + 0.2 * hash(sd + i * 3)) / cuts, u1 = u0 + (0.42 + 0.3 * hash(sd + i * 5)) / cuts; li += band(f, u0, Math.min(0.97, u1), s * 0.41, s * (0.23 - 0.1 * hash(sd + i)), sd + i * 7, 0.04); }
  for (let i = 0; i < n * cuts; i++) { const v = -0.4 + 0.8 * ((i % n) + 0.5) / n + jit(sd + i * 1.7, 0.05), u0 = clamp((Math.floor(i / n) + hash(sd + i * 2.9) * 0.7) / cuts, 0.03, 0.9), u1 = Math.min(0.96, u0 + (0.25 + 0.5 * hash(sd + i * 4.1)) / cuts); ln += strip(f, u0, u1, v, sd + i, 0.022); }
  let ck = ""; for (let i = 0; i < cuts * (wm > 60 ? 3 : 1); i++) { const v = -s * (0.02 + 0.3 * hash(sd + i * 8.3)) + (i % 3 === 2 ? s * 0.3 : 0), u0 = clamp((i % cuts + 0.1 + 0.6 * hash(sd + i * 6.7)) / cuts, 0.03, 0.85), h = 0.05 + 0.05 * hash(sd + i * 2.1); ck += band(f, u0, Math.min(0.95, u0 + (0.3 + 0.35 * hash(sd + i * 3.7)) / cuts), v, v + h, sd + i * 23, 0.012); }
  out += fill(ck, K) + fill(li, L, 0.85) + line(ln, K, clamp(wm * 0.028, 2, 4.2), 0.9);
  if (o.moss) { let mo = "", ml = ""; for (let i = 0; i < 3 * cuts; i++) if (hash(sd + i * 9.1) < o.moss) { const u = 0.3 + 0.62 * hash(sd + i * 5.7), up = f(u, 0.5)[1] < f(u, -0.5)[1] ? 1 : -1; for (let j = 0; j < 9; j++) { const q = f(clamp(u + (j - 4) * 9 / f.len), up * (0.44 - 0.1 * hash(sd + j + i))), r = (5 + 7 * hash(sd + i * 3 + j)) * Math.sin(Math.PI * (j + 1) / 10) + 2; mo += oval(q[0], q[1], r * 1.5, r); if (j % 3 === 1) ml += oval(q[0] - 2, q[1] - r * 0.5, r * 0.8, r * 0.45); } } out += fill(mo, dk(M.moss)) + fill(ml, dk(M.mossL), 0.9); }
  return out + rim(f, o.lamp, o.lampC, o.lampK) + rim(f, o.fire, o.fireC, o.fireK);
}
// ================================================================ green things
const leafD = (x, y, l, a, w) => { const c = Math.cos(a), s = Math.sin(a), q = (u, v) => [rnd(u * c - v * s), rnd(u * s + v * c)], [ax, ay] = q(l * 0.45, w), [bx, by] = q(l, 0), [dx, dy] = q(-l * 0.55, -w); return `M${num(x)} ${num(y)}q${rel(ax, ay)}${rel(bx, by)}${rel(dx, dy)}${rel(-bx, -by)}`; };
// sprays of leaves: list [[x, y, rx, ry] ...] flat cushions with leaves that hang down over the lower edge; o { n (density), l (leaf length), d (dark), t, wind, seed, lit [dx, dy] = where the light comes from, hi 0..1 }
export function leaves(list, o = {}) {
  const l = o.l ?? 44, sd = o.seed ?? 1, dep = o.d ?? 0, to = o.to ?? M.dark, dk = (c) => (dep ? mix(c, to, dep) : c), lx = o.lit?.[0] ?? 0.2, ly = o.lit?.[1] ?? 0.9; let out = "";
  const pr = prec(1);
  list.forEach(([x, y, rx, ry], i) => { const s0 = sd * 17 + i * 41, n = Math.round((o.n ?? 30) * Math.sqrt(rx * ry) / 80), ed = []; let mid = "", hi = "";
    for (let j = 0; j < 11; j++) { const a = j / 11 * TAU, k = 0.72 + jit(s0 + j, 0.14); ed.push([x + Math.cos(a) * rx * k, y + Math.sin(a) * ry * k]); }
    let d = C(ed); for (let j = 0; j < n; j++) { const a = (j + hash(s0 + j)) / n * TAU, k = 0.62 + 0.2 * hash(s0 + j * 3), X = Math.cos(a), Y = Math.sin(a), L = l * (0.7 + 0.6 * hash(s0 + j * 5)); d += leafD(x + X * rx * k, y + Y * ry * k, L, Math.atan2(Y * 0.8 + 0.42, X * 1.1) + jit(s0 + j * 7, 0.45), L * 0.4); }
    for (let j = 0; j < n * 1.3; j++) { const a = hash(s0 + j * 2.7) * TAU, k = Math.sqrt(hash(s0 + j * 3.3)) * 0.92, X = Math.cos(a) * k, Y = Math.sin(a) * k, L = l * (0.55 + 0.5 * hash(s0 + j)), q = leafD(x + X * rx, y + Y * ry - L * 0.2, L, Math.PI / 2 - X * 1.15 + jit(s0 + j * 4.7, 0.5), L * 0.36), e = X * lx + Y * ly; if (e > 0.25 + 0.5 * hash(s0 + j * 6.1)) hi += q; else if (hash(s0 + j * 9.3) < 0.7) mid += q; }
    out += sway(cut(d, dk(M.leafD), o.w ?? 3.5) + fill(mid, dk(mix(M.leafD, M.leaf, 0.62))) + fill(hi, dk(mix(M.leaf, M.leafL, o.hi ?? 0.5))), x, y - ry, Math.sin((o.t ?? 0) * 0.8 + s0) * (0.5 + 1.4 * (o.wind ?? 0.3))); });
  prec(pr); return out;
}
const blade = (x, y, l, a, w) => { const c = Math.cos(a), s = Math.sin(a); return `M${num(x)} ${num(y)}q${rel(rnd(l * 0.42 * c - w * 2 * s), rnd(l * 0.42 * s + w * 2 * c))}${rel(rnd(l * c), rnd(l * s))}z`; };
// one fern leaf from (x, y): len px, ang deg (-90 up), curl = how far the tip bends down
const frond = (x, y, len, ang, curl, sd, n = 11) => { const pt = (u) => { const a = (ang + curl * u * u * 0.9) * RAD; return [x + Math.cos(a) * len * u, y + Math.sin(a) * len * u + Math.abs(curl) * len * 0.0022 * u * u]; }; let A = "", B = ""; for (let i = 1; i <= n; i++) { const u = 0.14 + 0.84 * i / n, q = pt(u), e = pt(u + 0.03), a = Math.atan2(e[1] - q[1], e[0] - q[0]), L = len * 0.36 * Math.sin(Math.PI * clamp(0.16 + 0.8 * u)) ** 0.9 * (0.9 + 0.2 * hash(sd + i)); A += blade(q[0], q[1], L, a - 0.95, L * 0.17); B += blade(q[0], q[1], L, a + 0.95, -L * 0.17); } return [A, B, O([0, 0.25, 0.5, 0.75, 1].map(pt))]; };
export function fern(x, y, r, o = {}) {
  const n = o.n ?? 6, sd = o.seed ?? 1, dep = o.d ?? 0, to = o.to ?? M.dark, dk = (c) => (dep ? mix(c, to, dep) : c), a0 = o.a0 ?? -165, a1 = o.a1 ?? -15; let out = ""; const pr = prec(1);
  for (let i = 0; i < n; i++) { const j = (i * 5) % n, s = sd * 13 + j * 7, a = lerp(a0, a1, (j + 0.5) / n) + jit(s, 8), [A, B, st] = frond(x, y, r * (0.75 + 0.4 * hash(s + 1)), a, (a > -90 ? 1 : -1) * (18 + 30 * hash(s + 2)), s, o.k ?? 11), up = a > -90 ? [A, B] : [B, A]; out += sway(cut(up[1], dk(mix(M.fernD, M.fern, 0.25)), o.w ?? 3) + cut(up[0], dk(M.fern), o.w ?? 3) + line(st, dk(M.fernL), 2.4, 0.9), x, y, Math.sin((o.t ?? 0) * 0.9 + s) * (0.8 + 2 * (o.wind ?? 0.3))); }
  prec(pr); return out;
}
// a liana from a to b that hangs through by sag px (b null: it hangs free, sag = its length); swings
export function vine(a, b, sag, o = {}) {
  const t = o.t ?? 0, sd = o.seed ?? 1, w = o.w ?? 9, dep = o.d ?? 0, to = o.to ?? M.dark, dk = (c) => (dep ? mix(c, to, dep) : c), sw = Math.sin(t * 0.7 + sd * 2.1) * (o.swing ?? 1) * (6 + 16 * (o.wind ?? 0.3)), pr = prec(10);
  const pt = (u) => (b ? [lerp(a[0], b[0], u) + Math.sin(Math.PI * u) * sw + jit(sd, 14) * Math.sin(TAU * u), lerp(a[1], b[1], u) + 4 * sag * u * (1 - u) + jit(sd + 2, 12) * Math.sin(TAU * u)] : [a[0] + sw * 1.6 * u * u + Math.sin(u * 5 + sd) * 14 * u, a[1] + sag * u]);
  const d = O(Array.from({ length: 9 }, (_, i) => pt(i / 8))); let lf = "", lh = ""; const n = o.leaves ?? 0; for (let i = 0; i < n; i++) { const u = (i + 0.6) / (n + 0.4), q = pt(u), s = i % 2 ? 1 : -1, L = (o.l ?? 30) * (0.7 + 0.5 * hash(sd + i * 3)), g = Math.PI / 2 - s * (0.75 + jit(sd + i, 0.35)) + Math.sin(t * 1.1 + i) * 0.05, e = leafD(q[0], q[1], L, g, L * 0.42); if (i % 3 === 1) lh += e; else lf += e; }
  const id = CU.uid("v"); prec(pr); return `<g fill="none" stroke-linecap="round"><g stroke="${INK}" stroke-width="${r2(w + 6)}"><path id="${id}" d="${d}"/></g><use href="#${id}" stroke="${dk(mix(M.vine, M.trunkD, 0.25))}" stroke-width="${w}"/><use href="#${id}" stroke="${dk(M.vineL)}" stroke-width="${r2(w * 0.3)}" stroke-dasharray="46 30 80 22" transform="translate(-2 -1)" opacity=".85"/></g>` + cut(lf, dk(M.vine), 3) + cut(lh, dk(M.vineL), 3);
}
// ================================================================ the two root trees (typed from key-i1-v3): [points, kind, depth]
const TL = [
  [[[-90, -140, 170], [-70, 300, 190], [-70, 700, 170], [-60, 1000, 130], [-30, 1230, 100], [30, 1420, 30]], "t", 0.4],
  [[[40, 560, 20], [80, 415, 110], [140, 330, 84], [228, 284, 60], [330, 222, 42], [425, 150, 26], [488, 92, 8]], "b", 0.05],
  [[[318, 236, 8], [395, 222, 20], [470, 178, 13], [530, 160, 4]], "b", 0.1],
  [[[150, -140, 120], [118, 60, 132], [64, 260, 160], [48, 430, 170], [54, 600, 150], [44, 800, 130], [48, 950, 100], [100, 1090, 74], [178, 1176, 54], [236, 1262, 40], [318, 1300, 26], [380, 1290, 10]], "t", 0.08],
  [[[40, 470, 20], [104, 300, 112], [185, 182, 86], [265, 108, 64], [370, 52, 46], [500, -34, 32], [570, -100, 20]], "b", 0],
  [[[-60, 420, 12], [-50, 700, 70], [-34, 930, 92], [10, 1110, 84], [44, 1250, 66], [78, 1372, 52], [140, 1450, 34], [214, 1458, 12]], "r", 0.12],
  [[[0, 120, 10], [-10, 380, 62], [14, 640, 72], [-6, 850, 78], [24, 1010, 74], [80, 1130, 64], [112, 1256, 56], [170, 1352, 44], [262, 1392, 30], [352, 1380, 12]], "r", 0],
  [[[74, 690, 6], [52, 800, 40], [66, 910, 50], [122, 1035, 46], [178, 1130, 38], [216, 1230, 30], [290, 1318, 9]], "r", 0.05],
  [[[132, 240, 8], [108, 400, 48], [112, 580, 56], [92, 735, 62], [104, 880, 60], [150, 1008, 58], [226, 1094, 48], [300, 1130, 38], [362, 1196, 28], [436, 1218, 10]], "r", 0],
  [[[196, 1190, 8], [290, 1240, 28], [385, 1262, 20], [470, 1296, 5]], "r", 0.05],
];
const TR = [
  [[[1150, -140, 190], [1130, 300, 210], [1120, 700, 200], [1130, 1000, 150], [1100, 1220, 100], [1050, 1380, 26]], "t", 0.4],
  [[[868, 760, 10], [866, 560, 76], [838, 405, 84], [764, 322, 62], [682, 268, 46], [604, 206, 32], [536, 158, 8]], "b", 0.1],
  [[[716, 300, 8], [652, 190, 22], [606, 120, 14], [560, 44, 4]], "b", 0.12],
  [[[858, 450, 14], [832, 300, 62], [790, 180, 50], [762, 40, 38], [750, -100, 30]], "b", 0.12],
  [[[1040, -140, 150], [1010, 100, 156], [968, 300, 176], [966, 500, 196], [976, 700, 186], [960, 880, 150], [928, 1020, 108], [866, 1128, 72], [800, 1226, 50], [716, 1262, 32], [646, 1250, 10]], "t", 0.06],
  [[[948, 470, 16], [906, 262, 96], [832, 162, 76], [752, 88, 54], [690, 6, 40], [646, -100, 24]], "b", 0],
  [[[1150, 640, 12], [1120, 900, 84], [1096, 1110, 88], [1056, 1266, 68], [1010, 1384, 50], [936, 1450, 32], [862, 1452, 12]], "r", 0.12],
  [[[1072, 560, 8], [1066, 800, 70], [1052, 980, 80], [1036, 1100, 76], [1000, 1226, 62], [936, 1326, 48], [850, 1388, 32], [764, 1380, 12]], "r", 0],
  [[[980, 620, 8], [992, 800, 60], [984, 960, 74], [948, 1090, 66], [894, 1200, 54], [828, 1300, 40], [742, 1334, 27], [676, 1322, 10]], "r", 0.04],
  [[[886, 440, 8], [900, 640, 56], [896, 790, 66], [874, 915, 64], [842, 1024, 58], [772, 1112, 46], [704, 1146, 36], [656, 1206, 26], [590, 1224, 9]], "r", 0],
  [[[884, 1160, 8], [780, 1246, 28], [690, 1268, 20], [600, 1306, 5]], "r", 0.05],
];
export const TREES = { L: TL, R: TR };
// a tree of the list, moved: m = ([x, y, w]) => [x, y, w]
export const tree = (T, o = {}, m = (p) => p, sd = 1) => T.map(([p, k, d], i) => bark(p.map(m), { ...o, d: clamp((o.d ?? 0) + d), root: k === "r", moss: k === "r" ? o.moss ?? 0.5 : 0, seed: sd * 100 + i * 13 })).join("");
// far trunks: silhouettes that go up out of the picture, forked; one flat tone
export function farTrees(list, col, sd = 1) { let d = ""; for (const [i, [x, y, w, l = 0]] of list.entries()) { const s = sd * 31 + i * 7; d += C(outline([[x - w * 0.1, y, w * 2.1], [x, y - 110, w * 1.15], [x + l * 0.4 + jit(s, 14), y - 520, w * 0.92], [x + l * 0.8, y - 900, w * 0.85], [x + l, -160, w * 0.8]])); for (let j = 0; j < 2; j++) { const q = j ? 1 : -1, Y = y - 560 - 170 * hash(s + j), X = x + l * 0.45; const b = 1 + hash(s + j * 5); d += C(outline([[X, Y + 90, w * 0.3], [X + q * (12 + w * 0.5), Y - 20, w * 0.42], [X + q * (50 * b + w * 0.7), Y - 100, w * 0.32], [X + q * (76 * b + w), Y - 230, w * 0.24], [X + q * (130 * b + w), Y - 330, w * 0.1]])); } } return fill(d, col); }
const outline = (p) => { const f = limb(p), S = f.N * 2, a = [], b = []; for (let i = 0; i <= S; i++) { a.push(f(i / S, 0.5)); b.unshift(f(i / S, -0.5)); } return [...a, ...b]; };
// a dark bush silhouette along y: leafy upper edge
export const scrub = (x0, x1, y, h, col, sd = 1, l = 60) => { const n = Math.round((x1 - x0) / 34); let d = ""; const top = []; for (let i = 0; i <= n; i++) { const x = lerp(x0, x1, i / n), Y = y - h * (0.45 + 0.55 * hash(sd + i * 1.7)); top.push([x, Y]); d += leafD(x, Y + 14, l * (0.7 + 0.6 * hash(sd + i)), -Math.PI / 2 + jit(sd + i * 3, 0.9), l * 0.22) + leafD(x + 10, Y + 20, l * 0.9, -Math.PI / 2 + jit(sd + i * 5, 1.3), l * 0.2); } return fill(C([...top, [x1, y + 60], [x0, y + 60]], true, 0.3) + d, col); };
// ================================================================ the mud, drawn through a camera c of CP.CAMS. o { far, near (metres Y), wide (metres X to each side), seed, pools [[X, Y, rx, ry] ...], n (marks), lamp, fire, t, col [near, far], lampY, fireY (screen y where their light lies on the mud) }
const worldBlob = (c, X, Y, rx, ry, sd, k = 11, amp = 0.22) => C(c.poly(Array.from({ length: k }, (_, i) => { const a = i / k * TAU, q = 1 + jit(sd + i * 1.3, amp); return [X + Math.cos(a) * rx * q, Y + Math.sin(a) * ry * q, 0]; })));
export function mud(c, o = {}) {
  const sd = o.seed ?? 1, Y1 = o.near, Y0 = o.far, W0 = o.wide ?? 3, N = o.n ?? 60, t = o.t ?? 0, pr = prec(1), S = soil(), at = (Y) => c.project([0, Y, 0]).y, top = o.top ?? at(Y0), bot = 2040, dz = Y0 - Y1;
  const [g0, u0] = grad("l", [0, top, 0, 1920], [[0, o.dark ? mix(S.D, M.dark, o.dark) : mix(S.D, M.dark, 0.35)], [0.3, mix(S.c, S.D, 0.62)], [0.62, mix(S.c, S.D, 0.3)], [1, mix(S.D, M.dark, 0.25)]]);
  const pick = (i, near = 1.6) => { const u = hash(sd + i * 7.3) ** near, Y = Y1 + dz * u; return [(hash(sd + i * 3.9) * 2 - 1) * W0 * lerp(1, o.farWide ?? 1.2, u), Y]; };
  let dk = "", lt = "", wet = "", cr = "", st = "", stl = "", bits = "", bitl = "";
  for (let i = 0; i < N * 0.32; i++) { const [X, Y] = pick(i); dk += worldBlob(c, X, Y, 0.3 + 0.6 * hash(sd + i), 0.07 + 0.13 * hash(sd + i * 2), sd + i * 17); }
  for (let i = 0; i < N * 0.4; i++) { const [X, Y] = pick(i + 200); lt += worldBlob(c, X, Y, 0.12 + 0.42 * hash(sd + i * 1.1), 0.025 + 0.06 * hash(sd + i * 2.1), sd + i * 13, 9, 0.3); }
  for (let i = 0; i < N * 0.3; i++) { const [X, Y] = pick(i + 400); wet += worldBlob(c, X, Y, 0.1 + 0.26 * hash(sd + i * 1.9), 0.008 + 0.018 * hash(sd + i * 2.3), sd + i * 11, 8, 0.3); }
  for (let i = 0; i < N * 0.45; i++) { const [X, Y] = pick(i + 600), L = 0.1 + 0.34 * hash(sd + i * 1.4), b = 0.02 + 0.05 * hash(sd + i); cr += O(c.poly([[X - L, Y, 0], [X - L * 0.4, Y + b, 0], [X + L * 0.3, Y + b * 0.7, 0], [X + L, Y - b * 0.3, 0]])); }
  for (let i = 0; i < N * 0.22; i++) { const [X, Y] = pick(i + 800), q = c.project([X, Y, 0]), r = q.s * (0.012 + 0.022 * hash(sd + i * 3.3)); st += oval(q.x, q.y, r * 1.5, r); stl += oval(q.x - r * 0.3, q.y - r * 0.35, r * 0.8, r * 0.35); }
  for (let i = 0; i < N * 0.3; i++) { const [X, Y] = pick(i + 950), q = c.project([X, Y, 0]), l = q.s * (0.05 + 0.05 * hash(sd + i * 2.7)), e = leafD(q.x, q.y, l, hash(sd + i) * TAU, l * 0.2); if (i % 3) bits += e; else bitl += e; }
  const base = g0 + fill(box(-140, top, 1220, bot), u0), marks = fill(dk, mix(S.D, M.dark, 0.2), 0.6) + fill(lt, mix(S.c, S.L, 0.6), 0.5) + line(cr, mix(S.D, INK, 0.5), 3, 0.7) + fill(wet, M.mudW, 0.5) + cut(st, mix(M.rockD, S.D, 0.4), 2.5) + fill(stl, M.rock, 0.7) + cut(bits, mix(S.D, M.leafD, 0.35), 2) + cut(bitl, mix(S.c, M.leaf, 0.35), 2);
  const pools = (o.pools ?? []).map(([X, Y, rx, ry], i) => pool(c, X, Y, rx, ry, { ...o, seed: sd + i * 9 })).join("");
  prec(pr);
  let rt = "", rl = ""; for (let i = 0; i < N * 0.1; i++) { const [X, Y] = pick(i + 1200, 1.2), L = 0.3 + 0.5 * hash(sd + i * 1.6), p = [[X - L, Y], [X - L * 0.3, Y + jit(sd + i, 0.09)], [X + L * 0.4, Y + jit(sd + i * 2, 0.09)], [X + L, Y + jit(sd + i * 3, 0.12)]].map(([a, b], j) => { const q = c.project([a, b, 0]); return [q.x, q.y, q.s * [0.012, 0.05, 0.04, 0.006][j]]; }), f = limb(p); rt += C(outline(p)); rl += band(f, 0.1, 0.85, f(0.5, 0.5)[1] < f(0.5, -0.5)[1] ? 0.42 : -0.42, 0.05, i, 0.03); }
  return { base, marks: marks + (o.roots === false ? "" : cut(rt, mix(S.D, wood().c, 0.55), 3.5) + fill(rl, mix(S.L, wood().L, 0.5), 0.7)) + pools + mudLight(c, o) };
}
export function pool(c, X, Y, rx, ry, o = {}) {
  const sd = o.seed ?? 1, rim0 = worldBlob(c, X, Y, rx * 1.12, ry * 1.2, sd, 14, 0.13), d = worldBlob(c, X, Y, rx, ry, sd, 14, 0.13), q = c.project([X, Y, 0]), s = q.s, W2 = rx * s, H2 = Math.abs(c.project([X, Y - ry, 0]).y - c.project([X, Y + ry, 0]).y) / 2;
  let hi = "", dr = ""; for (let i = 0; i < 4; i++) hi += oval(q.x + jit(sd + i, 0.55) * W2, q.y + jit(sd + i * 3, 0.6) * H2, W2 * (0.12 + 0.2 * hash(sd + i * 5)), 2 + H2 * 0.035); for (let i = 0; i < 3; i++) dr += oval(q.x + jit(sd + i + 9, 0.8) * W2, q.y - H2 * 0.5, W2 * 0.09, H2 * (0.5 + 0.4 * hash(sd + i)));
  const [g, u] = grad("l", [0, q.y - H2, 0, q.y + H2], [[0, mix(M.mudW, M.dark, 0.62)], [1, mix(M.mudW, M.river, 0.4)]]);
  let fr = ""; if (o.fire?.a > 0.02) for (let i = 0; i < 5; i++) { const yy = q.y - H2 + 2 * H2 * (i + 0.5) / 5, dx = clamp(o.fire.at[0] - q.x, -W2 * 0.7, W2 * 0.7); fr += lens(q.x + dx + Math.sin(yy * 0.13 + (o.t ?? 0) * 2.1 + i) * W2 * 0.09, yy, W2 * (0.34 - 0.03 * i), H2 * 0.24); }
  let ri = ""; if (o.ring != null) { const v = o.ring; if (v > 0 && v < 1) ri = line(oval(q.x, q.y, W2 * 0.85 * v, H2 * 0.85 * v), M.mudW, 3 * (1.2 - v), 0.9 * (1 - v)); }
  return fill(rim0, M.mudL, 0.75) + g + cut(d, u, clamp(s * 0.012, 3, 7), mix(M.mudD, INK, 0.6)) + clip(d, fill(dr, M.dark, 0.35) + fill(hi, mix(M.mudW, "#ffffff", 0.35), 0.75) + fill(fr, E.ember, 0.85 * (o.fire?.a ?? 0)) + ri);
}
const lens = (x, y, w, h) => { const o = DEC; DEC = 10; const d = `M${num(x - w)} ${num(y)}q${rel(w * 0.5, -h)}${rel(w, -h * 0.25)}t${rel(w, h * 0.25)}q${rel(-w * 0.6, h * 0.8)}${rel(-w, h * 0.35)}t${rel(-w, -h * 0.35)}Z`; DEC = o; return d; };
// what lamp and fire do to the mud: a pool of light with hand-cut streaks in it
export function mudLight(c, o = {}) {
  const t = o.t ?? 0, sd = o.seed ?? 1, L = o.lamp, F = o.fire; let s = "";
  const streaks = (x, y, W2, H2, n, k) => { let d = ""; for (let i = 0; i < n; i++) { const a = hash(k + i * 3.1) * TAU, q = Math.sqrt(hash(k + i * 1.7)); d += lens(x + Math.cos(a) * q * W2, y + Math.sin(a) * q * H2, W2 * (0.07 + 0.16 * hash(k + i * 5.3)), 4 + 7 * hash(k + i * 2.2)); } return d; };
  if (L && (L.a ?? 1) > 0.02) { const a = L.a ?? 1, y = o.lampY ?? L.at[1] + 130, r = (L.r ?? 700) * 0.62; s += puff(L.at[0], y, r, r * 0.36, E.lampPool, 0.42 * a, "screen") + fill(streaks(L.at[0], y, r * 0.62, r * 0.17, 16, sd + 40), mix(E.lampPool, M.mudL, 0.35), 0.62 * a) + fill(streaks(L.at[0], y + 10, r * 0.3, r * 0.07, 7, sd + 60), E.lampL, 0.6 * a); }
  if (F && (F.a ?? 1) > 0.02) { const a = F.a ?? 1, y = o.fireY ?? F.at[1] + 700, r = (F.r ?? 900) * 0.6; s += puff(F.at[0], y, r, r * 0.34, E.ember, 0.5 * a, "screen") + fill(streaks(F.at[0], y, r * 0.75, r * 0.24, 22, sd + 80), E.ember, 0.6 * a); let col = ""; for (let i = 0; i < 9; i++) { const v = i / 8; col += lens(F.at[0] + Math.sin(i * 1.9 + t * 2.3) * 26 * (1 + v) + jit(sd + i, 30), y - 60 + v * 300, 30 + 80 * Math.sin(Math.PI * (0.15 + 0.7 * v)) * (0.7 + 0.4 * hash(sd + i * 3)), 9 + 5 * v); } s += fill(col, E.emberL, 0.55 * a); }
  return s;
}
// ================================================================ air
export const mist = (y, h, o = {}) => { const t = o.t ?? 0, sd = o.seed ?? 1, a = o.a ?? 0.25, col = o.col ?? mix(M.sky2, M.riverL, 0.45); let s = ""; for (let i = 0; i < (o.n ?? 3); i++) { const w = 420 + 260 * hash(sd + i), x = ((hash(sd + i * 3) * 1700 + t * (9 + 9 * hash(sd + i * 5)) * (i % 2 ? -1 : 1)) % 1900 + 1900) % 1900 - 410, e = clamp(Math.min(x + 410, 1490 - x) / 260); s += puff(x, y + jit(sd + i * 7, h * 0.4) + Math.sin(t * 0.4 + i) * 8, w, h, col, a * e); } return s; };
export const fireflies = (list, o = {}) => { const t = o.t ?? 0, col = mix(M.mossL, E.lampL, 0.55); return list.map(([x, y], i) => { const X = x + Math.sin(t * 0.7 + i * 2.3) * 34 + Math.sin(t * 1.3 + i) * 12, Y = y + Math.cos(t * 0.6 + i * 1.7) * 26, a = clamp(0.5 + 0.7 * Math.sin(t * 1.6 + i * 2.9)) * (o.a ?? 1); return a < 0.03 ? "" : puff(X, Y, 26, 26, col, 0.5 * a, "screen") + `<circle cx="${r2(X)}" cy="${r2(Y)}" r="4.2" fill="${col}" opacity="${r2(a)}"/>`; }).join(""); };
// smoke that starts out of moss and leaves: thin threads
export const smokes = (list, k, t) => (k > 0.02 ? list.map(([x, y, h], i) => { const a = clamp(k * 1.5 - i * 0.5 / list.length); if (a < 0.02) return ""; const p = []; for (let j = 0; j <= 7; j++) { const u = j / 7; p.push([x + Math.sin(u * 5 - t * 1.6 + i * 2.1) * h * 0.09 * u, y - h * a ** 0.4 * u, 3 + h * 0.07 * Math.sin(Math.PI * Math.min(1, u * 1.02 + 0.02))]); } const pr = prec(10), d = C(outline(p)); prec(pr); return fill(d, E.smoke, 0.34 * a); }).join("") : "");
// the night behind the trees: deep blue-green, a pale mist opening round [x, y], three depths of trunks, the black river
export function nightBack(o = {}) {
  const [x, y] = o.open ?? [545, 820], rx = o.rx ?? 470, ry = o.ry ?? 800, t = o.t ?? 0, br = o.bright ?? 1, ho = o.hor ?? 1200, fog = mix(M.sky2, M.riverL, 0.34 * br), s0 = mix(M.sky, M.far, 0.55);
  const [g, u] = grad("r", [x, y, rx, ry], [[0, fog], [0.35, mix(fog, M.sky2, 0.45)], [0.72, mix(M.sky2, M.far, 0.6)], [1, s0]]);
  let s = g + fill(box(-140, -140, 1220, 2060), u) + farTrees(o.t3 ?? [[330, ho, 26, 10], [470, ho - 10, 20, -8], [610, ho - 6, 24, 14], [735, ho, 28, -12]], mix(fog, M.trunkF, 0.42), 3) + mist(ho - 170, 110, { t, seed: 5, a: 0.34 * br, col: fog });
  if (o.river !== false) { const yy = ho - 38; s += fill(C([[-140, yy], [200, yy - 8], [560, yy - 4], [900, yy - 10], [1220, yy], [1220, yy + 46], [560, yy + 42], [-140, yy + 46]]), mix(M.river, M.dark, 0.7)); let d = ""; for (let i = 0; i < 14; i++) d += lens(x + jit(i * 3.7, 330) + Math.sin(t * 0.8 + i) * 9, yy + 5 + 34 * hash(i * 1.9), 22 + 50 * hash(i * 2.3), 2.6); s += fill(d, M.riverL, 0.75 * br); }
  s += scrub(-140, 1220, ho + 26, 44, mix(M.far, M.trunkF, 0.35), 7, 40) + farTrees(o.t2 ?? [[262, ho + 40, 60, -26], [838, ho + 40, 64, 20]], mix(M.trunkF, M.far, 0.35), 5) + mist(ho - 60, 70, { t, seed: 9, a: 0.26 * br, col: fog });
  return s;
}
// ================================================================ VIEWS
const V = {};
const litOf = (o) => ({ lamp: o.lamp, lampC: mix(wood().rL, E.lamp, 0.42), lampK: E.lampL, fire: o.fire, fireC: mix(M.root, E.ember, 0.72), fireK: E.emberL });
V.ROOTS = (o) => {
  const { t, wind } = o, c = CP.cam(CP.CAMS.ROOTS), lg = litOf(o), G = { t, wind }, gap = mix(M.dark, INK, 0.3), far = mix(M.leafD, M.far, 0.4), drop = (t * 0.36 + 0.2) % 1;
  const f = mud(c, { far: 2.6, near: -2, wide: 2.5, farWide: 0.34, top: 1236, seed: 4, n: 88, pools: [[-0.86, -0.98, 0.3, 0.11], [0.98, -1.18, 0.3, 0.1]], ring: drop > 0.4 ? (drop - 0.4) / 0.6 : 0, t, lamp: o.lamp, fire: o.fire });
  const back = nightBack({ t, hor: 1226 }) + scrub(60, 330, 1300, 400, mix(M.trunkF, M.far, 0.4), 33, 110) + scrub(790, 1060, 1300, 420, mix(M.trunkF, M.far, 0.4), 35, 110) + scrub(150, 440, 1300, 190, far, 21, 90) + scrub(680, 960, 1300, 190, far, 27, 90)
    + leaves([[250, 330, 130, 80], [190, 470, 90, 90], [860, 420, 120, 90], [800, 300, 110, 60]], { ...G, d: 0.5, to: M.trunkF, seed: 14, l: 40, hi: 0, w: 0 })
    + fern(300, 1230, 190, { ...G, seed: 2, d: 0.45, a0: -150, a1: -20, n: 5 }) + fern(800, 1240, 200, { ...G, seed: 3, d: 0.45, a0: -165, a1: -40, n: 5 }) + f.base
    + leaves([[200, 40, 230, 80], [520, 30, 230, 70], [860, 40, 230, 80], [340, 130, 150, 50], [640, 120, 160, 46], [470, 190, 100, 34], [760, 230, 90, 36], [250, 250, 80, 34]], { ...G, d: 0.55, seed: 3, l: 40, hi: 0 })
    + fill(C([[-140, 500], [40, 500], [90, 900], [190, 1150], [330, 1290], [250, 1390], [90, 1440], [-140, 1460]]), gap) + fill(C([[1220, 500], [960, 480], [900, 900], [830, 1100], [690, 1260], [800, 1370], [960, 1440], [1220, 1460]]), gap)
    + vine([700, -30], [1000, 330], 90, { ...G, seed: 4, w: 7, d: 0.35 })
    + tree(TL, lg, undefined, 1) + tree(TR, lg, undefined, 2)
    + leaves([[110, -4, 200, 60], [330, 10, 130, 44], [430, 86, 84, 30], [505, 160, 66, 26], [640, 6, 130, 46], [596, 88, 70, 28], [566, 176, 66, 26], [930, 0, 190, 60], [742, 150, 66, 26], [700, 262, 62, 24]], { ...G, seed: 8, d: 0.14, l: 38 })
    + vine([-30, 60], [150, -30], 130, { ...G, seed: 1, w: 8 }) + vine([44, 130], null, 560, { ...G, seed: 2, w: 8, leaves: 15, l: 40, swing: 0.4 }) + vine([286, 90], [80, 640], 150, { ...G, seed: 3, w: 8 }) + vine([790, 90], [1110, 210], 170, { ...G, seed: 5, w: 9, leaves: 5, l: 34 }) + vine([706, 290], [958, 420], 150, { ...G, seed: 6, w: 9 }) + vine([1100, 420], [946, 900], 60, { ...G, seed: 7, w: 9, leaves: 12, l: 42 })
    + fern(20, 1400, 210, { ...G, seed: 5, a0: -110, a1: 10 }) + fern(1070, 1400, 230, { ...G, seed: 6, a0: -190, a1: -70 }) + fern(170, 1420, 110, { ...G, seed: 9, n: 5 }) + fern(930, 1440, 120, { ...G, seed: 11, n: 5 });
  const front = fern(-50, 1950, 270, { ...G, seed: 12, d: 0.3, a0: -100, a1: -20, n: 5 }) + fern(1130, 1950, 260, { ...G, seed: 13, d: 0.3, a0: -160, a1: -80, n: 5 });
  return { back, ground: f.marks, front, light: mist(1190, 60, { t, seed: 2, a: 0.1 }) + fireflies([[210, 960], [470, 420], [900, 1180], [660, 1130], [90, 1250]], { t }), at: { opening: [330, 440, 760, 1230] } };
};
export const VIEW_NAMES = () => Object.keys(V);
export function forest(view, o = {}) {
  if (!V[view]) throw new Error(`curupira forest: no view "${view}" (have ${Object.keys(V).join(", ")})`);
  return V[view]({ t: 0, wind: 0.3, smoke: 0, late: 0, seed: 1, ...o });
}
