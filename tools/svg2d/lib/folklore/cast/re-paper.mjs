// The Red Envelope: PAPER ITSELF. One look for "this is paper" in the whole film: Mei, the envelope, Lin's arm and half face, Jun at the end; and the ONE burning edge. Opus, 22 Dec 2026.
// ============================== USAGE ==============================
//   import * as P from "./folklore/cast/re-paper.mjs";   RE.resetIds() + RE.mood(..) first in every frame. All coordinates SCREEN PX, k = px per hh. Pure: (t, numbers) -> svg string.
//   A SIDE is always given as `side`: a POINT [x, y] lying on that side of the line (easiest: the middle of the part), or +1 | -1 (+1 = your right hand when you walk the line from its first to its last point).
//
//   sheet(shape, o)   a cut paper shape. shape = [[x, y], ...] (straight cuts) or a path string "M..Z" + o.box [x0, y0, x1, y1]
//        o { tone: "paper" | "red" | "cloth" (needs col, colS), col, colS, colL (override), creases: how many | [[x0, y0, x1, y1], ...] (each runs right through the shape), k, seed,
//            light: -1 left | 1 right (thin light edge there), gap: 0..1 the dark gap where it stands off (default 0; 1 = clearly off), line: ink width factor (1; 0 = no outline), extra: svg inside the cut (pattern), curve: 0..1 round the cut }
//        A hand of paper = sheet(smooth path of the hand, { tone: "paper", creases: 3 }); a paper face = the same with creases [[vertical], [horizontal]].
//   pleat(shape, o)   cloth as pleated paper: shape = polygon | { top: [[x, y]..], bot: [[x, y]..] } (two edges, left to right: the pleats run from one to the other).
//        o { n pleats (7), ang: degrees the pleats run (90 = down) or fan: [x, y] (they fan out of this point), tone ("red"), col, colS, colL, k, seed, light, line, zig: 0..1 zigzag at the hem (top / bot form), extra }
//   turn(o)           a living person becoming paper: { living, paper (two svg strings of the SAME part in the same place), line: [[x, y], ...] where the front runs, border to border (longer is fine: the edge is masked by the drawing itself),
//                       side (the PAPER side), t, k, seed, jump: 0..1 how far the 2-3 small folds run ahead of the front (0.6), p: optional 0..1 (<= 0 -> living only, >= 1 -> paper only) } -> svg.
//        Move the front by moving `line`; the teeth travel with it. Draw both parts at full size, never scale them.
//   ember(line, o)    the burning edge: unburnt | scorch | bright wobbling line | black char, ragged. o { side (what is still UNBURNT: the fire eats that way), t, k, seed, wide (1; the bright line is 0.06 hh), flames: 0..1 tongues of fire standing on it (0), sparks: how many (5), span: [0, 1] the part of the line they leave from, char: factor of the black band (1) }
//   burnAway(o)       { svg, line, side (what is LEFT), t, k, seed, wide, flames, sparks, char, keep: true = the burnt part stays as black paper instead of vanishing } -> svg cut at the line, with the ember on it, masked by the drawing itself
//   scraps(t, o)      red paper ash. t = seconds since the first scrap. o { from: [x0, y0, x1, y1] (box they leave), n (14), seed, k, glow: 0..1 (burning edges), mode: "rise" (in the fire: up, then sway down) | "fall" (after), spread: s over which they start (1.2), floor: y where they come to rest, tone: "red" | "ash" }
//   flame(x, y, h, o) one hand-cut tongue of fire { t, seed, lean }
//   shiver(t, stops, amp = 1)  -> { a: -1..1, on: 0..1, d(i): px-ish offset -1..1 for edge number i }: 3 frames after every stop (seconds). Else all 0.
//   pen(d, w, seed, col) the ink line (swells and thins); w in px. inkW(k) = the outline width for this size.
// RED RULE: tone "red" only for Mei and what turns into her. Jun turns to paper in his own colours: tone "cloth" with col / colS.
import * as RE from "../../legend-re-look.mjs";
import { smoothPath, hash, mix, lerp, clamp, uid } from "../../legend-re-look.mjs";
const M = RE.M, E = RE.E, f1 = (v) => Math.round(v * 10) / 10, X = (p) => p[0], Y = (p) => p[1];
export const poly = (pts, close = true) => "M" + pts.map((p) => `${f1(p[0])},${f1(p[1])}`).join("L") + (close ? "Z" : "");
export const bbox = (pts) => [Math.min(...pts.map(X)), Math.min(...pts.map(Y)), Math.max(...pts.map(X)), Math.max(...pts.map(Y))];
export const inkW = (k) => Math.max(3.5, 0.026 * k);
export function pen(d, w, seed = 1, col = M.ink) {
  const i = uid("l"), da = Array.from({ length: 6 }, (_, j) => Math.round((5 + hash(seed * 7 + j) * 16) * w)).join(" ");
  return `<g fill="none" stroke="${col}" stroke-linejoin="round" stroke-linecap="round"><g stroke-width="${f1(w)}"><path id="${i}" d="${d}"/></g><use href="#${i}" stroke-width="${f1(w * 1.26)}" stroke-dasharray="${da}" /></g>`;
}
const stroke = (d, w, col, a = 1, more = "") => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${f1(w)}"${a < 1 ? ` opacity="${f1(a * 10) / 10}"` : ""}${more}/>`;
export const tones = (o) => { const t = o.tone ?? "paper", B = t === "red" ? [M.red, M.redD, M.redL] : t === "cloth" ? [o.col, o.colS ?? mix(o.col, M.ink, 0.3), o.colL ?? mix(o.col, "#ffffff", 0.16)] : [M.paper, M.paperS, M.paperL];
  return [o.col ?? B[0], o.colS ?? B[1], o.colL ?? B[2]]; };
// split a convex polygon by the line a-b: [left part, right part]
const cut = (P, [ax, ay, bx, by]) => { const s = (p) => (bx - ax) * (p[1] - ay) - (by - ay) * (p[0] - ax), A = [], B = [];
  P.forEach((p, i) => { const q = P[(i + 1) % P.length], u = s(p), v = s(q); (u >= 0 ? A : B).push(p); if ((u >= 0) !== (v >= 0)) { const w = u / (u - v), m = [lerp(p[0], q[0], w), lerp(p[1], q[1], w)]; A.push(m); B.push(m); } });
  return [A, B]; };
export function facets(box, creases, seed) {                    // [[polygon, darkness -1..1], ...]
  const [x0, y0, x1, y1] = box; let F = [[[[x0, y0], [x1, y0], [x1, y1], [x0, y1]], 0]];
  creases.forEach((c, i) => { const G = []; for (const [p, d] of F) { const [a, b] = cut(p, c); if (a.length > 2) G.push([a, d + (0.6 + 0.4 * hash(seed + i * 3.1)) * (i % 2 ? -1 : 1)]); if (b.length > 2) G.push([b, d - 0.5 * (i % 2 ? -1 : 1)]); } F = G; });
  return F;
}
const autoCreases = ([x0, y0, x1, y1], m, seed) => Array.from({ length: m }, (_, i) => { const cx = lerp(x0, x1, 0.25 + 0.5 * hash(seed + i * 5.3)), cy = lerp(y0, y1, (i + 0.5 + 0.5 * (hash(seed + i * 2.7) - 0.5)) / m), a = (y1 - y0 > x1 - x0 ? 0 : Math.PI / 2) + (hash(seed + i * 7.9) - 0.5) * 1.5, r = x1 - x0 + y1 - y0; return [cx - Math.cos(a) * r, cy - Math.sin(a) * r, cx + Math.cos(a) * r, cy + Math.sin(a) * r]; });

export function sheet(shape, o = {}) {
  const k = o.k ?? 300, seed = o.seed ?? 1, isP = typeof shape === "string", box = o.box ?? (isP ? [0, 0, 1080, 1920] : bbox(shape)), d = isP ? shape : o.curve ? smoothPath(shape, true, o.curve) : poly(shape), [c, cS, cL] = tones(o), w = inkW(k), id = uid("s"), side = o.light ?? -1;
  const cr = Array.isArray(o.creases) ? o.creases : autoCreases(box, o.creases ?? 2, seed), g = o.gap ?? 0; let s = "";
  if (g) s += `<path d="${d}" transform="translate(${f1(-side * w * 2.4 * g)} ${f1(w * 1.6 * g)})" fill="${M.ink}" stroke="${M.ink}" stroke-width="${f1(w)}" stroke-linejoin="round"/>`;
  s += `<path id="${id}p" d="${d}" fill="${c}"/><clipPath id="${id}"><use href="#${id}p"/></clipPath><g clip-path="url(#${id})">`;
  const lines = cr.map((q) => poly([[q[0], q[1]], [q[2], q[3]]], false)).join("");
  for (const [p, v] of facets([box[0] - 9, box[1] - 9, box[2] + 9, box[3] + 9], cr, seed)) if (Math.abs(v) > 0.12) s += `<path d="${poly(p)}" fill="${v > 0 ? mix(c, cS, clamp(v * 0.55, 0, 1)) : mix(c, cL, clamp(-v * 0.8, 0, 1))}"/>`;
  s += o.extra ?? "";
  if (lines) s += stroke(lines, Math.max(1.2, w * 0.36), mix(cS, M.ink, o.tone === "paper" || !o.tone ? 0.22 : 0.4)) + stroke(lines, Math.max(1, w * 0.28), cL, 0.7, ` transform="translate(${f1(w * 0.42)} ${f1(w * 0.2)})"`);
  s += `<path d="${d}" fill="none" stroke="${cL}" stroke-width="${f1(w * 1.7)}" transform="translate(${f1(-side * w * 0.75)} ${f1(w * 0.3)})" stroke-linejoin="round"/></g>`;
  return s + (o.line === 0 ? "" : pen(d, w * (o.line ?? 1), seed));
}
const along = (L, u) => { const D = [0]; for (let i = 1; i < L.length; i++) D.push(D[i - 1] + Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1])); const T = clamp(u, 0, 1) * D[D.length - 1]; let i = 1; while (i < L.length - 1 && D[i] < T) i++; const v = (T - D[i - 1]) / (D[i] - D[i - 1] || 1); return [lerp(L[i - 1][0], L[i][0], v), lerp(L[i - 1][1], L[i][1], v)]; };
export function pleat(shape, o = {}) {
  const k = o.k ?? 300, seed = o.seed ?? 1, N = o.n ?? 7, [c, cS, cL] = tones({ tone: "red", ...o }), w = inkW(k), id = uid("q"), edges = !Array.isArray(shape), P = edges ? null : shape; let d, s = "", dk = "", lt = "", ln = "";
  const deep = mix(cS, M.ink, 0.35);
  if (edges) {
    const { top, bot } = shape, z = (o.zig ?? 0.5) * w * 2.2, T = [], B = [];
    for (let i = 0; i <= N * 2; i++) { const u = clamp(i / (N * 2) + (i % 2 ? (hash(seed + i) - 0.5) * 0.3 / N : 0)); T.push(along(top, u)); const b = along(bot, u); B.push([b[0], b[1] + (i % 2 ? z : 0)]); }
    d = poly([...T, ...B.slice().reverse()]);
    for (let i = 0; i < N; i++) { const a = i * 2; dk += poly([T[a + 1], T[a + 2], B[a + 2], B[a + 1]]); const m = 0.35 + 0.3 * hash(seed + i * 9); if (i % 2 === 0) lt += poly([T[a], along([T[a], T[a + 1]], m), along([B[a], B[a + 1]], m), B[a]]); if (a) ln += poly([T[a], B[a]], false); }
  } else {
    d = o.curve ? smoothPath(P, true, o.curve) : poly(P); const [x0, y0, x1, y1] = bbox(P), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, r = Math.hypot(x1 - x0, y1 - y0);
    const F = o.fan ?? null, a0 = (o.ang ?? 90) * Math.PI / 180, dir = [Math.cos(a0), Math.sin(a0)], nrm = [-dir[1], dir[0]];
    let R; if (F) { const A = P.map((p) => Math.atan2(p[1] - F[1], p[0] - F[0])), m = Math.atan2(cy - F[1], cx - F[0]), rel = A.map((a) => Math.atan2(Math.sin(a - m), Math.cos(a - m))), lo = Math.min(...rel), hi = Math.max(...rel); R = (u) => { const a = m + lerp(hi, lo, u); return [[F[0], F[1]], [F[0] + Math.cos(a) * r * 3, F[1] + Math.sin(a) * r * 3]]; }; }
    else { const q = P.map((p) => (p[0] - cx) * nrm[0] + (p[1] - cy) * nrm[1]), lo = Math.min(...q), hi = Math.max(...q); R = (u) => { const v = lerp(hi, lo, u), p = [cx + nrm[0] * v, cy + nrm[1] * v]; return [[p[0] - dir[0] * r, p[1] - dir[1] * r], [p[0] + dir[0] * r, p[1] + dir[1] * r]]; }; }
    for (let i = 0; i < N; i++) { const a = R(i / N), b = R((i + 0.45 + 0.2 * hash(seed + i)) / N), e = R((i + 1) / N), q = R((i + 0.2) / N); dk += poly([b[0], e[0], e[1], b[1]]); if (i % 2 === 0) lt += poly([a[0], q[0], q[1], a[1]]); if (i) ln += poly(a, false); }
  }
  s = `<path id="${id}p" d="${d}" fill="${c}"/><clipPath id="${id}"><use href="#${id}p"/></clipPath><g clip-path="url(#${id})"><path d="${dk}" fill="${mix(c, cS, 0.62)}"/><path d="${lt}" fill="${cL}" opacity=".7"/>${o.extra ?? ""}${stroke(ln, Math.max(1.5, w * 0.45), deep)}</g>`;
  return s + (o.line === 0 ? "" : pen(d, w * (o.line ?? 1), seed));
}
// ---- fronts: a line, resampled by length, with teeth; a region on one side of it
const BIG = 4000;
const frame = (L, side) => { const a = L[0], b = L[L.length - 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], N = [-u[1], u[0]]; let s = side ?? 1; if (Array.isArray(s)) { const p = along(L, 0.5); s = (s[0] - p[0]) * N[0] + (s[1] - p[1]) * N[1] >= 0 ? 1 : -1; } return { u, N: [N[0] * s, N[1] * s] }; };
const resample = (L, step) => { let len = 0; for (let i = 1; i < L.length; i++) len += Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1]); const m = clamp(Math.round(len / step), 2, 90); return Array.from({ length: m + 1 }, (_, i) => along(L, i / m)); };
const shift = (L, N, f) => L.map((p, i) => { const v = f(i); return [p[0] + N[0] * v, p[1] + N[1] * v]; });
const region = (L, { u, N }) => { const a = L[0], b = L[L.length - 1], A = [a[0] - u[0] * BIG, a[1] - u[1] * BIG], B = [b[0] + u[0] * BIG, b[1] + u[1] * BIG]; return poly([A, ...L, B, [B[0] + N[0] * BIG, B[1] + N[1] * BIG], [A[0] + N[0] * BIG, A[1] + N[1] * BIG]]); };
const alphaMask = (id, uses) => `<mask id="${id}" maskUnits="userSpaceOnUse" x="-900" y="-600" width="3600" height="3600" style="mask-type:alpha">${uses.map((u) => `<use href="#${u}"/>`).join("")}</mask>`;

export function turn(o) {
  if (o.p !== undefined && o.p <= 0) return o.living; if (o.p !== undefined && o.p >= 1) return o.paper;
  const k = o.k ?? 300, seed = o.seed ?? 1, t = o.t ?? 0, id = uid("t"), F = frame(o.line, o.side), tooth = Math.max(6, 0.024 * k), w = inkW(k);
  const J = shift(resample(o.line, Math.max(9, 0.05 * k)), F.N, (i) => (i % 2 ? 1 : -1) * tooth * (0.35 + 0.65 * hash(seed + i * 3.7))), G = shift(J, F.N, () => w * 0.9), d = poly(J, false);
  let s = `<clipPath id="${id}a"><path d="${region(shift(J, F.N, () => 2), { u: F.u, N: [-F.N[0], -F.N[1]] })}"/></clipPath><clipPath id="${id}b"><path d="${region(J, F)}"/></clipPath>`
    + `<g clip-path="url(#${id}a)"><g id="${id}L">${o.living}</g></g><g clip-path="url(#${id}b)"><g id="${id}P">${o.paper}</g></g>${alphaMask(id + "m", [id + "L", id + "P"])}<g mask="url(#${id}m)" fill="none" stroke-linejoin="bevel">`
    // shadow the lifted paper throws on the living side, white torn rim, first crease behind it
    + `<path d="${poly(shift(J, F.N, (i) => -w * (0.9 + 0.5 * hash(seed + i))), false)}" stroke="${M.ink}" stroke-width="${f1(w * 1.7)}" opacity=".55"/><path d="${d}" stroke="${M.ink}" stroke-width="${f1(w * 1.5)}"/><path d="${poly(G, false)}" stroke="${M.paperL}" stroke-width="${f1(w * 1.25)}"/>`
    + `<path d="${poly(shift(o.line, F.N, () => 0.1 * k), false)}" stroke="${M.crease}" stroke-width="${f1(w * 0.4)}" opacity=".7"/></g>`;
  const jump = o.jump ?? 0.6, NJ = 3;
  for (let i = 0; i < NJ && jump > 0; i++) {                    // small folds that jump ahead: each sprouts out of the front, holds, is swallowed by it
    const ph = (t * (0.9 + 0.3 * hash(seed + i)) + hash(seed + i * 4.1)) % 1, cyc = Math.floor(t * (0.9 + 0.3 * hash(seed + i)) + hash(seed + i * 4.1)), g = clamp(ph / 0.16) * (1 - clamp((ph - 0.84) / 0.16)) * jump; if (g < 0.05) continue;
    const c = along(o.line, (i + 0.25 + 0.5 * hash(seed + i * 8.3 + cyc * 1.7)) / NJ), r = 0.11 * k * (0.7 + 0.5 * hash(seed + i * 2.2 + cyc)), ah = r * 1.15 * g, a = (0.9 + 0.5 * hash(seed + i * 5 + cyc)) * r * (0.4 + 0.6 * g), sk = (hash(seed + i * 6 + cyc) - 0.5) * r;
    const q = (x, y) => [c[0] + F.u[0] * x - F.N[0] * y, c[1] + F.u[1] * x - F.N[1] * y], T = [q(-a * 0.6, -w), q(sk - a * 0.15, ah * 1.5), q(sk + a * 0.5, ah), q(a * 0.7, -w)], fid = uid("j");
    s += `<g mask="url(#${id}m)"><clipPath id="${fid}"><path d="${poly(T)}"/></clipPath><use href="#${id}P" clip-path="url(#${fid})"/><path d="${poly([T[1], T[2], T[3]])}" fill="${M.crease}" opacity=".35"/><path d="${poly(T.slice(0, 4), false)}" fill="none" stroke="${M.ink}" stroke-width="${f1(w * 0.75)}" stroke-linejoin="round"/><path d="${poly([T[1], T[3]], false)}" fill="none" stroke="${M.paperL}" stroke-width="${f1(w * 0.4)}"/></g>`;
  }
  return s;
}
export function flame(x, y, h, o = {}) {
  const t = o.t ?? 0, q = o.seed ?? 1, sw = Math.sin(t * 9 + q * 5) * 0.14 + Math.sin(t * 15 + q * 3) * 0.07 + (o.lean ?? 0), H = h * (0.82 + 0.18 * Math.sin(t * 12 + q * 7)), P = (s, m) => smoothPath([[-0.2, 0], [-0.27, -0.2], [-0.15 + sw * 0.3, -0.5], [-0.13 + sw * 0.7, -0.72], [sw * 1.2, -1], [0.08 + sw * 0.8, -0.66], [0.19 + sw * 0.4, -0.46], [0.25, -0.18], [0.17, 0]].map(([a, b]) => [x + a * H * s, y + b * H * s - m * H]), true, 1);
  return `<path d="${P(1, 0)}" fill="${E.halo}" stroke="${M.redD}" stroke-width="${f1(Math.max(2, h * 0.03))}"/><path d="${P(0.72, -0.01)}" fill="${E.flame}"/><path d="${P(0.4, -0.01)}" fill="${E.flameCore}"/>`;
}
const wobble = (L, N, k, t, seed) => shift(L, N, (i) => 0.022 * k * (Math.sin(t * 2.3 + i * 0.9 + seed) + 0.8 * Math.sin(t * 3.7 + i * 2.1) + (hash(seed + i * 2.9) - 0.5) * 2.4));
function emberParts(line, o) {
  const k = o.k ?? 300, seed = o.seed ?? 1, t = o.t ?? 0, F = frame(line, o.side), L = wobble(resample(line, 0.075 * k), F.N, k, t, seed), W = 0.06 * k * (o.wide ?? 1), cb = 0.15 * k * (o.char ?? 1);
  const out = shift(L, F.N, (i) => -cb * (0.45 + 0.75 * hash(seed + i * 4.3))), wv = (a, b) => smoothPath([...shift(L, F.N, (i) => a * (0.75 + 0.5 * hash(seed + i * 1.9) + 0.18 * Math.sin(t * 6 + i))), ...shift(L, F.N, (i) => -b * (0.75 + 0.5 * hash(seed + i * 7.7) + 0.18 * Math.sin(t * 5 + i * 1.7))).reverse()], true, 0.7);
  const band = `<path d="${wv(W * 1.9, 0)}" fill="${mix(E.char, M.redD, 0.45)}" opacity=".5"/><path d="${poly([...shift(L, F.N, () => W * 0.55), ...out.slice().reverse()])}" fill="${E.char}"/>`
    + `<path d="${out.map((p, i) => i % 3 === 1 ? `M${f1(p[0] + F.N[0] * cb * 0.5)},${f1(p[1] + F.N[1] * cb * 0.5)}l${f1(F.u[0] * W * 0.5)},${f1(F.u[1] * W * 0.5)}` : "").join("")}" stroke="${E.halo}" stroke-width="${f1(W * 0.24)}" stroke-linecap="round" fill="none"/>`;
  const hot = `<path d="${wv(W * 0.8, W * 0.55)}" fill="${E.halo}"/><path d="${wv(W * 0.52, W * 0.42)}" fill="${E.ember}"/><path d="${wv(W * 0.2, W * 0.22)}" fill="${E.emberCore}"/>`;
  let fl = "", sp = ""; const fa = o.flames ?? 0;
  if (fa > 0) for (let i = 1; i < L.length - 1; i += 2) { const h = 0.34 * k * fa * (0.45 + 0.9 * hash(seed + i * 3.3)) * (0.8 + 0.2 * Math.sin(t * 7 + i * 2)); fl += flame(L[i][0], L[i][1] + W * 0.4, h, { t: t + i, seed: seed + i }); }
  for (let i = 0; i < (o.sparks ?? 5); i++) { const r = 0.7 + 0.5 * hash(seed + i * 3), q = t * r + hash(seed + i * 9), ph = q % 1, c = Math.floor(q), p = along(L, lerp(...(o.span ?? [0, 1]), hash(seed + i * 5 + c * 2.3))), z = 0.022 * k * (1 - ph) * (0.8 + hash(seed + i)), x = p[0] + Math.sin(ph * 5 + i) * 0.1 * k + (hash(seed + i + c) - 0.5) * 0.3 * k * ph, y = p[1] - ph * 0.75 * k; if (z > 1) sp += `M${f1(x)},${f1(y - z * 1.5)}L${f1(x + z)},${f1(y)}L${f1(x)},${f1(y + z * 1.5)}L${f1(x - z)},${f1(y)}Z`; }
  return { F, L, W, cb, out, band, hot, fl, sp: sp ? `<path d="${sp}" fill="${E.ember}"/>` : "" };
}
export const ember = (line, o = {}) => { const p = emberParts(line, o); return `<g>${p.band}${p.fl}${p.hot}${p.sp}</g>`; };
export function burnAway(o) {
  const p = emberParts(o.line, o), id = uid("b"), edge = o.keep ? null : region(shift(p.out, p.F.N, () => 0), p.F), burnt = o.keep ? `<path d="${region(p.L, { u: p.F.u, N: [-p.F.N[0], -p.F.N[1]] })}" fill="${E.char}" opacity=".86"/>` : "";
  return `${edge ? `<clipPath id="${id}"><path d="${edge}"/></clipPath>` : ""}<g${edge ? ` clip-path="url(#${id})"` : ""}><g id="${id}g">${o.svg}</g></g>${alphaMask(id + "m", [id + "g"])}<g mask="url(#${id}m)">${burnt}${p.band}${p.hot}</g>${p.fl ? `<g mask="url(#${id}n)">${p.fl}</g><mask id="${id}n" maskUnits="userSpaceOnUse" x="-900" y="-600" width="3600" height="3600" style="mask-type:alpha">${[[0, 0], [-0.07, -0.1], [0.07, -0.1], [-0.03, -0.26], [0.03, -0.26]].map(([a, b]) => `<use href="#${id}g" x="${f1(a * (o.k ?? 300))}" y="${f1(b * (o.k ?? 300))}"/>`).join("")}</mask>` : ""}${p.sp}`;
}
export function scraps(t, o = {}) {
  const [x0, y0, x1, y1] = o.from ?? [300, 900, 780, 1500], N = o.n ?? 14, seed = o.seed ?? 1, k = o.k ?? 300, g = o.glow ?? 0, up = (o.mode ?? "rise") === "rise", fl = o.floor ?? 1e6; let s = "";
  for (let i = 0; i < N; i++) {
    const h = (j) => hash(seed + i * 6.13 + j * 1.7), a = t - h(1) * (o.spread ?? 1.2); if (a <= 0) continue;
    const r = k * (0.028 + 0.05 * h(2)), sx = lerp(x0, x1, h(3)), sy = lerp(y0, y1, h(4)), R = up ? (0.9 + 1.1 * h(5)) * k : 0, tau = 0.55 + 0.4 * h(6), fall = Math.max(0, a - (up ? tau * 1.5 : 0)), vy = k * (0.42 + 0.3 * h(7)), fy = vy * (fall - 0.35 * (1 - Math.exp(-fall / 0.35)));
    let y = sy - R * (1 - Math.exp(-a / tau)) + fy; const land = clamp((y - (fl - 0.1 * k)) / (0.1 * k)); y = Math.min(y, fl); const aa = land > 0 && fl < 1e5 ? null : a;
    const tt = aa ?? a, sway = Math.sin(tt * (2 + h(8)) + i * 2) * 0.17 * k, x = sx + (land < 1 ? sway : Math.sin(((fl - sy + R) / vy) * (2 + h(8)) + i * 2) * 0.17 * k) + (h(9) - 0.5) * 0.5 * k * Math.min(1, a), rot = (land < 1 ? tt * 140 * (h(10) - 0.5) : 0) + h(11) * 360, fp = land < 1 ? 0.45 + 0.55 * Math.abs(Math.cos(tt * (3 + 2 * h(12)) + i)) : 0.35;
    const V = [0, 1, 2, 3, 4].map((j) => { const an = j / 5 * 6.283 + h(13 + j) * 0.7, q = r * (0.65 + 0.6 * h(20 + j)), u = Math.cos(an) * q, v = Math.sin(an) * q, c = Math.cos(rot / 57.3), z = Math.sin(rot / 57.3); return [x + u * c - v * z, y + (u * z + v * c) * fp]; });
    const hot = g * (1 - clamp((a - 1.6 - 1.4 * h(14)) / 0.9));
    s += `<path d="${poly(V)}" fill="${o.tone === "ash" ? mix(M.redDD, E.char, 0.6) : h(15) > 0.6 ? M.red : h(15) > 0.25 ? M.redD : E.char}" stroke="${hot > 0.08 ? mix(E.char, E.ember, hot) : E.char}" stroke-width="${f1(Math.max(1.6, r * 0.2))}" stroke-linejoin="round"/>`;
  }
  return s;
}
export function shiver(t, stops = [], amp = 1) {
  let a = 0, on = 0; for (const s of stops) { const f = (t - s) * 30; if (f >= -0.01 && f < 2.99) { a = [1, -0.75, 0.45][Math.floor(f + 0.01)] * amp; on = 1 - Math.floor(f + 0.01) / 3; } }
  return { a, on, d: (i) => a * (hash(i * 3.3 + 1) * 2 - 1) };
}
