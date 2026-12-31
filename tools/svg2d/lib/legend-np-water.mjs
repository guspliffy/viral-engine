// Was it like this? (Noppera-bo): THE WATER. One place, typed off key-i1-v2 and key-i7-v1: old knotted willow, hanging twigs, black water with moon lines, drifting fog, landing post, one tiny warm window far away. W, 24 Dec 2026.
// ============================== USAGE ==============================
//   import * as WA from "./legend-np-water.mjs";   NB.resetIds(); NB.mood("water") first.
//   const s = WA.water(view, t, o)   view = "WATER1" | "SLEEVE" | "MOUTH" | "FIST" | "HANDFIND" | "BENCH" | "CLAPPERS" (numbers: NP.VIEWS)
//     -> { back, mid, front, light, at }   order: s.back, people behind, s.mid, people, props (lantern, clappers), s.front, all .light, s.light. Everything goes 120 px past the frame: wrap set + people in ONE <g transform={NP.cam(...)}>.
//   o = { wind 0..1 (0.3; the twigs lean to the right, 0.8 = a gust), fog 0..1 (0.6), lamp: { x, y, r, a 0..1 } | null (his lit lantern: warm marks on water, grass and fog round it; same x, y, r as the lantern), rings: [{ x, y, t, k }] (t = the second the ring starts, k = size, 1 = 90 px a second) }
//   t = seconds, any start; pass the shot's own time + a constant per shot. Shot 25 = shot 1: same o, same view.
//   What is in the layers
//     WATER1    back: all. front: one thin strip of low fog at the bottom edge. Keep the middle calm: nothing bright behind the two heads.
//     SLEEVE    the same place, nearer (1.3x). MOUTH, HANDFIND: soft and dark (no ink in the set), for the big things in front.
//     FIST      the path along the water, he runs away on it (feet y ~1440 at x 770), fog closes behind him; front: one thin wisp over his feet (draw the small runner BEFORE front, the fist AFTER it).
//     BENCH     back: water, bank (they sit at y 1330, feet in the water at at.feet), their broken reflections (o.refl: false = none). front: rings round hem and feet, reeds, low fog. The lantern (NP.BENCH.lantern) is yours: TH.lantern({ float: true, lit: 0, ... }) after s.front.
//     CLAPPERS  seen from the water to the bank: grass, path, fog, willow at the right. lamp: his lantern (250, 900). front: dark reeds at both lower corners.
//   at = { horizon, lantern: { x, y, r } (NP), window: [x, y], post: [x, y] (its top), feet: [[x, y], ...], bankY }
//   Also: WA.fogBank(t, y, h, seed, col, a, speed, lump), WA.billows(t, [[x, y, w, h, seed]], a) = heaps of ground fog, WA.marks(t, {...}) = strokes of light on water or wet ground, WA.rings(t, list).
//   The lantern itself is NOT drawn (legend-np-things.mjs).
import * as NB from "./legend-np-look.mjs";
import * as NP from "./legend-np-plan.mjs";
import { P, L, tap, fill, line, cut, hat, plank, tuft, noise, flick, halo, jit, r0, r1, TAU } from "./legend-np-things.mjs";
const { M, E, hash, lerp, clamp, mix } = NB, K = 1.4286;                                                     // painting px -> screen px
const area = (p) => p.reduce((a, q, i) => { const b = p[(i + 1) % p.length]; return a + (q.x ?? q[0]) * (b.y ?? b[1]) - (b.x ?? b[0]) * (q.y ?? q[1]); }, 0), same = (p) => area(p) < 0 ? [...p].reverse() : p;
const grad = (stops, x = "0", y = "1") => { const id = NB.uid("g"); return [`<linearGradient id="${id}" x1="0" y1="0" x2="${x}" y2="${y}">${stops.map(([k, c, a = 1]) => `<stop offset="${k}" stop-color="${c}"${a < 1 ? ` stop-opacity="${a}"` : ""}/>`).join("")}</linearGradient>`, `url(#${id})`]; };
const rect = (y0, y1, col, a) => fill(`M-130 ${r0(y0)}H1210V${r0(y1)}H-130z`, col, a);
// ---------------------------------------------------------------- sky, far shore
function sky(hy, t) {
  const [d, g] = grad([[0, mix(M.night, E.ink, 0.72)], [0.3, mix(M.night, E.ink, 0.3)], [0.62, mix(M.night, M.night2, 0.7)], [0.86, mix(M.night2, M.teal, 0.55)], [1, M.teal]]); let s = d + rect(-130, hy + 40, g), a = "", b = "";
  for (let i = 0; i < 9; i++) { const w = 260 + 300 * hash(i + 2), x = -80 + 1240 * hash(i * 3.3) + Math.sin(t * 0.05 + i) * 20, y = hy * (0.06 + 0.8 * hash(i * 5.1)), h = 24 + 46 * hash(i * 2.7), p = [[x - w, y + h * 0.2], [x - w * 0.5, y - h * 0.5], [x - w * 0.1, y - h * (0.6 + 0.5 * hash(i))], [x + w * 0.4, y - h * 0.35], [x + w, y - h * 0.1], [x + w * 0.45, y + h * 0.4], [x, y + h * 0.7], [x - w * 0.5, y + h * 0.4]]; if (i % 2) a += P(p); else b += P(p); }
  return s + fill(a, mix(M.night, E.ink, 0.5), 0.3) + fill(b, M.cloud, 0.2);
}
function farShore(hy, win, t) {
  const [x, y] = win, Q = (p) => p.map(([a, b]) => [x + a * 0.8, y + 24 + (b - 28) * 0.8]);
  let s = fill(P([[-140, hy + 6], [-140, hy - 60], [40, hy - 78], [190, hy - 40], [330, hy - 52], [470, hy - 22], [620, hy - 34], [760, hy - 96], [840, hy - 128], [930, hy - 92], [1060, hy - 132], [1220, hy - 170], [1220, hy + 6]]), mix(M.hill, M.teal, 0.3));
  s += fill(L(Q([[-88, -6], [-64, -52], [-46, -86], [70, -96], [92, -60], [134, -10], [150, 4], [104, 6], [104, 78], [-62, 78], [-62, 4], [-96, 4]])), M.hillD) + line(L(Q([[-46, -86], [70, -96]]), false) + L(Q([[-20, -84], [-46, -10]]), false) + L(Q([[24, -90], [22, -8]]), false) + L(Q([[60, -90], [92, -8]]), false), mix(M.hill, M.teal, 0.35), 3, 0.7);
  const k = flick(t, 21); return s + fill(L(Q([[-14, 14], [15, 13], [16, 41], [-13, 42]])), M.lit) + fill(L(Q([[-10, 18], [11, 17], [11, 37], [-9, 38]])), M.litL, 0.75 * k) + line(L(Q([[1, 14], [1, 41]]), false) + L(Q([[-13, 27], [15, 27]]), false), M.hillD, 3.4);
}
// ---------------------------------------------------------------- fog: round hand-cut heaps in two tones, melting downwards. sp = px a second
export function fogBank(t, y, h, seed, col, a, sp = 10, big = 150) {
  if (a < 0.02) return ""; const sh = t * sp, bump = (k, al, dy, bg) => {
    const i0 = Math.floor((-300 - sh * k) / bg), nn = Math.ceil(1640 / bg) + 1, pt = (i) => [r0(i * bg + sh * k + jit(seed + i + dy, bg * 0.36)), r0(y + dy - h * k * (0.1 + 0.9 * Math.pow(hash(seed + i * 3.7 + dy), 1.4)) * (0.86 + 0.14 * Math.sin(t * 0.4 + i)))]; let [px, py] = pt(i0), d = `M${px} ${r0(y + h * 1.7)}V${py}`;
    for (let i = i0 + 1; i <= i0 + nn; i++) { const [x, yb] = pt(i), dx = x - px, dy2 = yb - py, l = Math.hypot(dx, dy2); d += hash(seed + i * 2.2 + dy) > 0.3 ? `a${r0(l * 0.62)} ${r0(l * 0.5)} ${r0(jit(i, 20))} 0 1 ${dx} ${dy2}` : `q${r0(dx * 0.4)} ${r0(dy2 * 0.9 + 10)} ${dx} ${dy2}`; px = x; py = yb; }
    const [g, f] = grad([[0, col, 0.18], [0.3, col, 0.62], [0.55, col, 0.7], [1, col, 0]]); return g + fill((d + `V${r0(y + h * 1.7)}z`).replace(/ -/g, "-"), f, al); };
  return bump(1.25, a * 0.55, 0, big * 1.3) + bump(1, a * 0.75, 7, big) + bump(0.62, a * 0.8, 23, big * 0.66);
}
// heaps of ground fog, each its own hand-cut cloud: scalloped back, lighter crescents where the moon catches the lumps. list [x, y (foot), w, h, seed]
export function billows(t, list, a = 1, c0 = null, c1 = null) {
  if (a < 0.02) return ""; const col = c0 ?? mix(M.fog, M.teal, 0.35), top = c1 ?? M.fogL; let d = "", e = ""; for (const [x0, y, w, h, sd] of list) { const x = x0 + Math.sin(t * 0.11 + sd * 2) * 64, N = 6, p = Array.from({ length: N + 1 }, (_, i) => { const an = Math.PI * (1 - i / N), q = 0.78 + 0.34 * hash(sd * 3 + i) + 0.03 * Math.sin(t * 0.6 + i * 1.7 + sd); return [r0(x + Math.cos(an) * w * 0.5 * (0.9 + 0.2 * hash(sd + i))), r0(y - Math.sin(an) * h * q)]; });
    d += `M${p[0][0]} ${r0(y + h * 0.5)}V${p[0][1]}`; for (let i = 1; i <= N; i++) { const dx = p[i][0] - p[i - 1][0], dy = p[i][1] - p[i - 1][1], l = Math.hypot(dx, dy); d += `a${r0(l * 0.56)} ${r0(l * 0.5)} ${r0(jit(sd + i, 24))} 0 1 ${dx} ${dy}`;
      if (i > 1 && i < N && hash(sd * 2 + i * 1.9) > 0.42) { const nx = dy / l, ny = -dx / l, m = (u, v) => [p[i - 1][0] + dx * u + nx * l * v, p[i - 1][1] + dy * u + ny * l * v]; e += P([m(0.02, 0.16), m(0.22, 0.42), m(0.55, 0.52), m(0.86, 0.34), m(0.97, 0.12), m(0.8, 0.2), m(0.52, 0.32), m(0.24, 0.24)]); if (hash(sd + i * 4) > 0.8) e += P([m(0.3, -0.5), m(0.52, -0.32), m(0.86, -0.4), m(0.98, -0.6), m(0.8, -0.52), m(0.54, -0.44)]); } } d += `V${r0(y + h * 0.5)}z`; }
  const ys = list.map((q) => q[1] - q[3] * 1.2), y0 = Math.min(...ys), y1 = Math.max(...list.map((q) => q[1] + q[3] * 0.5)), id = NB.uid("b"), z = (q) => q.replace(/ -/g, "-");
  return `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="${r0(y0)}" x2="0" y2="${r0(y1)}"><stop offset="0" stop-color="${col}" stop-opacity="0.5"/><stop offset="0.5" stop-color="${col}" stop-opacity="0.72"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></linearGradient>` + fill(z(d), `url(#${id})`, a) + fill(z(e), top, 0.2 * a);
}
// long thin strips of mist lying on the water
function wisps(t, y0, y1, nn, seed, col, a, sp = 14) {
  let d = ""; for (let i = 0; i < nn; i++) { const w = 220 + 330 * hash(seed + i), span = 1500 + w * 2, x = ((hash(seed + i * 7) * span + t * sp * (0.6 + 0.8 * hash(seed + i * 5))) % span + span) % span - w - 210, y = lerp(y0, y1, (i + hash(seed + i * 3)) / nn) + Math.sin(t * 0.5 + i) * 4, h = 12 + 20 * hash(seed + i * 9); d += P([[x - w, y], [x - w * 0.5, y - h * 0.7], [x - w * 0.1, y - h * 0.4], [x + w * 0.3, y - h], [x + w, y - h * 0.1], [x + w * 0.5, y + h * 0.5], [x, y + h * 0.35], [x - w * 0.4, y + h * 0.6]]); }
  return fill(d, col, a);
}
// ---------------------------------------------------------------- water marks: lens-shaped strokes that are born, slide and thin out (no loop, no pop)
export function marks(t, o) {
  let d = ""; const { y0, y1, x0 = -120, x1 = 1200, seed = 1, pow = 1.5, len = [26, 120], th = [2.4, 11], keep = null } = o;
  for (let i = 0; i < o.n; i++) { const s = seed * 31 + i * 1.7, q = t / (3.2 + 3 * hash(s + 1)) + hash(s + 2), cy = Math.floor(q), f = q - cy, a = Math.pow(Math.sin(Math.PI * f), 0.6), g = Math.pow(hash(s + 3 + cy * 0.37), pow), y = lerp(y0, y1, g), xb = lerp(x0, x1, hash(s + 4 + cy * 0.53)), x = xb + (f - 0.5) * 44 * (0.3 + g); if (keep && !keep(xb, y)) continue;
    const w = lerp(len[0], len[1], g) * (0.5 + 0.9 * hash(s + 5)) * a, h = lerp(th[0], th[1], g) * (0.6 + 0.7 * hash(s + 6)) * a; if (w < 5 || h < 0.8) continue; const b = w * (0.3 + 0.4 * hash(s + 7));
    d += `M${r0(x - w)} ${r0(y)}q${r0(b * 0.8)} ${r0(-h * 1.5)} ${r0(b * 1.4)} ${r0(-h * 0.5)}t${r0(2 * w - b * 1.4)} ${r0(h * 0.5)}q${r0(-w * 0.7)} ${r0(h * 1.9)} ${r0(-2 * w)} 0z`; }
  return d.replace(/ -/g, "-");
}
function lake(t, hy, yb, o = {}) {
  const [d, g] = grad([[0, mix(M.teal, M.water, 0.42)], [0.07, mix(M.water, M.teal, 0.2)], [0.24, mix(M.water, M.waterD, 0.45)], [0.55, M.waterD], [1, mix(M.waterD, E.ink, 0.45)]]), nn = o.n ?? 1, q = o.q ?? 1;
  return d + rect(hy, yb, g) + fill(marks(t, { y0: hy + 10, y1: yb, n: r0(110 * nn), seed: 3, pow: 1.9, len: [46, 170 * q], th: [3, 13 * q] }), mix(M.waterD, E.ink, 0.55), 0.92) + fill(marks(t + 5, { y0: hy + 5, y1: yb, n: r0(84 * nn), seed: 11, pow: 1.5, len: [34, 130 * q], th: [1.8, 5 * q] }), M.waterL, 0.6) + fill(marks(t + 9, { y0: hy + 4, y1: hy + 150, n: r0(26 * nn), seed: 17, len: [30, 90], th: [1.4, 3.4] }), M.fogL, 0.5);
}
// rings: round standing feet (o.t undefined) or thrown (start second)
export function rings(t, list) {
  let a = "", b = ""; for (const [i, q] of (list ?? []).entries()) for (let j = 0; j < 3; j++) {
    const age = q.t === undefined ? 0.5 + j * 0.42 + 0.1 * Math.sin(t * 1.4 + j + i) : t - q.t - j * 0.42; if (age <= 0.02) continue; const R = (q.k ?? 1) * 90 * Math.pow(age, 0.8), al = q.t === undefined ? 1 : clamp(1.5 - age * 0.5); if (al <= 0) continue;
    const p = Array.from({ length: 12 }, (_, m) => { const an = m / 12 * TAU, rr = R * (1 + 0.05 * Math.sin(an * 3 + j + t * 2)); return [q.x + Math.cos(an) * rr, q.y + Math.sin(an) * rr * 0.27]; }), z = [...p, ...p.slice(0, 1)], c0 = r0(2 + 5 * hash(i + j)), arc = (f, m) => P(Array.from({ length: m }, (_, h) => z[(f + h) % 12]), false);
    if (al > 0.55) a += arc(c0, 7) + arc(c0 + 8, 3); else b += arc(c0, 5); }
  return line(a, M.waterL, 3.6, 0.9) + line(b, M.waterL, 2.4, 0.5);
}
// ---------------------------------------------------------------- the willow (painting px, key-i1-v2)
const TL = [[78, 128], [84, 160], [88, 190], [88, 222], [76, 244], [54, 258], [40, 276], [30, 304], [24, 335], [20, 370], [8, 400], [-34, 436]], TR = [[132, 128], [134, 158], [140, 186], [147, 214], [146, 244], [134, 270], [112, 288], [99, 314], [95, 345], [98, 375], [118, 408], [168, 446]];
const LIMBS = [
  [[122, 215, 46], [150, 187, 33], [180, 168, 27], [214, 166, 23], [242, 140, 21], [280, 106, 16], [330, 104, 12], [362, 122, 9], [386, 160, 7], [412, 206, 3]], [[108, 160, 48], [140, 108, 34], [180, 84, 22], [210, 62, 17], [222, 20, 13], [226, -90, 10]], [[106, 150, 44], [124, 90, 31], [142, 50, 25], [152, 0, 19], [150, -90, 14]],
  [[104, 168, 40], [84, 128, 30], [62, 92, 27], [40, 56, 23], [6, 34, 20], [-90, 14, 17]], [[90, 146, 22], [60, 106, 17], [20, 92, 13], [-90, 80, 10]], [[134, 46, 14], [120, 18, 10], [100, -90, 8]], [[232, 168, 12], [252, 188, 8], [298, 187, 6], [320, 206, 2]], [[322, 102, 10], [352, 74, 8], [394, 46, 6], [430, 66, 2]], [[200, 68, 12], [240, 40, 8], [300, 10, 5], [380, -30, 4]],
  [[56, 392, 34], [20, 436, 20], [-40, 474, 8]], [[92, 384, 28], [132, 432, 17], [196, 456, 5]], [[74, 396, 22], [80, 440, 13], [100, 486, 4]], [[92, 268, 30], [128, 252, 26], [140, 236, 10]],
];
function willow(o = {}) {
  const f = (p) => [p[0] * K, p[1] * K], tr = [...TL, ...[...TR].reverse()].map(f), soft = o.soft; let d = P(same(tr)), li = "", da = "", sh = "", w0 = [], rim = "";
  for (const q of LIMBS) { const c = q.map(f), A = [], B = []; c.forEach((p, i) => { const a = c[Math.max(0, i - 1)], b = c[Math.min(c.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, w = q[i][2] * K / 2 * (1 + jit(i + q[0][0], 0.09)), nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l; A.push([p[0] + nx * w, p[1] + ny * w]); B.push([p[0] - nx * w, p[1] - ny * w]); }); w0.push([A, B]); d += P(same([...A, ...B.reverse()])); B.reverse(); }
  // bark: plates and fissures follow the flow of trunk and limbs (u along, v across: 0 = left / lower edge, 1 = right / upper)
  const flow = (A, B, N, seed, wide, long) => { const m = A.length - 1, at = (u, v) => { const i = clamp(Math.floor(u * m), 0, m - 1), g = u * m - i, a = [lerp(A[i][0], A[i + 1][0], g), lerp(A[i][1], A[i + 1][1], g)], b = [lerp(B[i][0], B[i + 1][0], g), lerp(B[i][1], B[i + 1][1], g)]; return [lerp(a[0], b[0], v), lerp(a[1], b[1], v)]; };
    sh += P(same([...Array.from({ length: 7 }, (_, i) => at(i / 6, -0.12)), ...Array.from({ length: 7 }, (_, i) => at(1 - i / 6, 0.3 + jit(seed + i, 0.09)))]));
    for (let i = 0; i < N; i++) { const u = hash(seed + i * 1.3) * 0.94, v = 0.08 + 0.84 * hash(seed + i * 2.9), l = long * (0.5 + hash(seed + i * 4.1)), th = wide * (0.5 + 0.8 * hash(seed + i * 5.3)), j = jit(seed + i, 0.05), p = [at(u, v), at(Math.min(1, u + l * 0.3), v + th + j), at(Math.min(1, u + l * 0.7), v + th * 0.7 + j), at(Math.min(1, u + l), v + j * 2), at(Math.min(1, u + l * 0.6), v - th * 0.5 + j), at(Math.min(1, u + l * 0.25), v - th * 0.3)]; if (v > 0.5 && i % 5 < 3) li += P(p); else da += P(p); } };
  flow(TL.map(f), TR.map(f), soft ? 24 : 86, 5, 0.032, 0.1); if (!soft) w0.slice(0, 5).forEach(([A, B], i) => flow(A, B, 18, 40 + i * 9, 0.09, 0.12)); else w0.slice(0, 4).forEach(([A, B]) => flow(A, B, 4, 9, 0.09, 0.12));
  const id = NB.uid("w"), knot = P([[100 * K, 232 * K], [112 * K, 222 * K], [126 * K, 228 * K], [124 * K, 244 * K], [110 * K, 252 * K], [98 * K, 246 * K]]) , knot2 = P([[106 * K, 234 * K], [114 * K, 229 * K], [120 * K, 235 * K], [112 * K, 244 * K]]);
  const edge = P(TR.slice(1).map((p) => [p[0] * K - 7, p[1] * K]), false) + P(w0[0][1].slice(1, 8), false) + P(w0[1][0].slice(1, 5), false);
  return `<path id="${id}" d="${d}" fill="${mix(M.willow, E.ink, soft ? 0.2 : 0.46)}"${soft ? "" : ` stroke="${E.ink}" stroke-width="10" stroke-linejoin="round" paint-order="stroke"`}/><clipPath id="${id}c"><use href="#${id}"/></clipPath><g clip-path="url(#${id}c)">${fill(sh, M.willowD, 0.8)}${fill(li, mix(M.willowL, M.willow, 0.45), 0.8)}${fill(da, mix(M.willowD, E.ink, 0.6))}${soft ? "" : fill(knot, M.willowD) + line(knot, mix(M.willowL, M.willow, 0.3), 3) + fill(knot2, E.ink)}${line(edge, M.willowL, 4, 0.7)}</g>`;
}
// ---------------------------------------------------------------- hanging twigs. list: [x, y0, length, size, tone 0 near / 1 middle / 2 dark, seed]
function twigs(t, list, wind = 0.3, soft = false) {
  const st = ["", "", ""], bo = ["", "", ""]; let li = "";
  for (const [x, y0, len, sz, tone, sd] of list) {
    const m = Math.max(4, Math.round(len / 95)), at = (u) => { const lag = u * 1.5, gust = noise(t * 0.55 - u * 0.5 + x * 0.0013, sd * 0.1) - 0.35, a = wind * (0.16 + 0.34 * gust) * Math.pow(u, 1.25) + Math.sin(t * 1.25 + sd - lag) * 0.034 * (0.6 + wind) * Math.pow(u, 1.35) + jit(sd, 0.05) * Math.sin(u * 2.4); return [x + len * a, y0 + len * (u - 0.5 * a * a)]; };
    st[tone] += P(Array.from({ length: m + 1 }, (_, i) => at(i / m)), false); const step = 28 * sz / len; let sg = 1, k = 0;
    for (let u = 0.03; u < 1; u += step * (0.8 + 0.4 * hash(sd + k)), k++, sg = -sg) { const p = at(u), q = at(Math.min(1.02, u + 0.03)), an = Math.atan2(q[1] - p[1], q[0] - p[0]) - sg * (0.3 + 0.32 * hash(sd + k * 1.7)) * (1 - u * 0.35) + Math.sin(t * 2.1 + k * 0.8 + sd) * 0.05, l = sz * (42 + 22 * hash(sd + k * 2.3)) * (0.75 + 0.35 * Math.sin(Math.PI * Math.min(1, u + 0.15))), w = l * (0.15 + 0.05 * hash(sd + k)), c = Math.cos(an), s = Math.sin(an), bend = sg * l * 0.07;
      const x0 = r0(p[0]), y0r = r0(p[1]), tx = r0(c * l - s * bend), ty = r0(s * l + c * bend), ax = r0(c * l * 0.45 - s * w), ay = r0(s * l * 0.45 + c * w), bx = r0(c * l * 0.45 + s * w), by = r0(s * l * 0.45 - c * w);
      bo[tone] += `M${x0} ${y0r}q${ax} ${ay} ${tx} ${ty}q${bx - tx} ${by - ty} ${-tx} ${-ty}z`; if (tone === 0 && !soft && hash(sd + k * 3.1) > 0.25) li += `M${x0} ${y0r}q${sg > 0 ? bx : ax} ${sg > 0 ? by : ay} ${tx} ${ty}z`; }
  }
  const z = (d) => d.replace(/ -/g, "-"), C = soft ? [mix(M.leafD, M.night, 0.4), M.leafD, mix(M.night, E.ink, 0.4)] : [M.leaf, mix(M.leaf, M.night2, 0.45), mix(M.leafD, M.night, 0.5)], ink = soft ? "" : ` stroke="${E.ink}" stroke-width="4.4" stroke-linejoin="round" paint-order="stroke"`;
  return line(st[2], C[2], 3.4) + fill(z(bo[2]), C[2]) + line(st[1], C[1], 3) + fill(z(bo[1]), C[1]) + (soft ? "" : line(st[0], E.ink, 7)) + fill(z(bo[0]), C[0], 1, ink) + line(st[0], soft ? C[0] : mix(M.leaf, M.leafL, 0.4), 3.2) + fill(z(li), M.leafL, 0.78);
}
const q = (x, y0, y1, sz, tone, sd) => [x * K, y0 * K - 8, (y1 - y0) * K, sz, tone, sd];
const TW_BACK = [q(30, 60, 265, 0.85, 2, 1), q(92, -20, 130, 0.8, 2, 2), q(60, -30, 100, 0.8, 2, 3), q(176, 100, 378, 0.9, 2, 4), q(226, 95, 312, 0.85, 2, 5), q(310, 106, 342, 0.9, 2, 6), q(192, -20, 140, 0.8, 2, 7), q(276, -20, 160, 0.8, 2, 8), q(560, -30, 120, 0.8, 2, 9), q(612, -30, 170, 0.85, 2, 10), q(740, -30, 260, 0.9, 2, 15), q(372, -30, 325, 0.95, 1, 11), q(655, -30, 190, 0.95, 1, 12), q(708, -30, 235, 0.95, 1, 13), q(410, 58, 190, 0.9, 1, 14), q(148, 120, 300, 0.85, 2, 16), q(350, 110, 392, 0.9, 2, 17), q(446, 30, 172, 0.85, 2, 18), q(516, -30, 86, 0.8, 2, 19), q(690, -30, 300, 0.9, 2, 20), q(8, 60, 300, 0.85, 2, 28)];
const TW_NEAR = [q(250, -30, 378, 1.12, 0, 21), q(300, -30, 205, 1.05, 0, 22), q(336, 104, 438, 1.12, 0, 23), q(404, 48, 278, 1.08, 0, 24), q(636, -30, 150, 1.05, 0, 25), q(672, -30, 262, 1.1, 0, 26), q(722, -30, 205, 1.08, 0, 27), q(752, -30, 318, 1.12, 0, 29)];
// ---------------------------------------------------------------- bank, post
function shoreLeft(t, hy, wind) {          // the willow stands on it
  const y = hy - 110; let a = "", b = ""; for (const [x, yy, w, h, k, s] of [[20, y + 6, 120, 100, 9, 1], [205, y + 22, 130, 130, 12, 2], [300, y + 62, 120, 70, 9, 3], [120, y + 50, 150, 66, 10, 4]]) { const [c, d] = tuft(x, yy, w, h, k, s, t, wind); a += c; b += d; }
  const top = [[-140, y - 30], [40, y - 18], [170, y], [270, y + 30], [350, y + 66], [430, y + 104], [470, y + 126]];
  return fill(a, mix(M.bankD, M.fog, 0.1)) + cut(P([...top, [300, y + 142], [120, y + 150], [-140, y + 160]]), mix(M.bankD, M.bank, 0.45), 0, { in: fill(P([[-140, y + 40], [80, y + 34], [240, y + 66], [400, y + 112], [480, y + 160], [-140, y + 220]]), M.bankD, 0.85) + line(hat(-60, y + 14, 32, 5, 14, 22, 15, 6), M.bankL, 3.4, 0.5) }) + fill(b, mix(M.grass, M.bankD, 0.3));
}
function post(x, y, h, w, t) {             // a wooden landing post with a wound rope, one end hangs into the water
  const c = [mix(M.plank, M.water, 0.5), mix(M.waterL, M.plank, 0.45), M.plankD], ry = y + h * 0.26; let rope = ""; for (let i = 0; i < 4; i++) rope += P([[x - w * 0.6, ry + i * w * 0.24], [x, ry + w * 0.14 + i * w * 0.24], [x + w * 0.6, ry - w * 0.05 + i * w * 0.24]], false); const sw = Math.sin(t * 0.9) * w * 0.12, tail = P([[x + w * 0.5, ry + w * 0.4], [x + w * 0.95 + sw, ry + h * 0.22], [x + w * 0.8 + sw * 2, ry + h * 0.44], [x + w * 1.05 + sw, y + h]], false), rc = mix(M.woodL, M.fogL, 0.35);
  return plank(x, y + h, x + jit(3, 4), y, w, { c, seed: 6 }) + cut(P([[x - w * 0.52, y + 2], [x - w * 0.1, y - w * 0.2], [x + w * 0.5, y - 2], [x + w * 0.1, y + w * 0.18]]), c[1], 4) + line(tail, E.ink, w * 0.3) + line(tail, rc, w * 0.17) + line(rope, E.ink, w * 0.34) + line(rope, rc, w * 0.21) + line(rings0(x, y + h, w, t), M.waterL, 3, 0.8);
}
const rings0 = (x, y, w, t) => P([[x - w * 1.1, y - 2], [x - w * 0.4, y + w * 0.22], [x + w * 0.5, y + w * 0.2], [x + w * (1.4 + 0.1 * Math.sin(t)), y - 4]], false);
// lantern light on the world: warm strokes on the water, a warm cut in the fog. Hand-cut, small; no veil
function lampPool(t, L0, hy, yb, onWater = true) {
  if (!L0 || !(L0.a ?? 1)) return ""; const a = clamp(L0.a ?? 1) * flick(t, 4), { x, y, r } = L0, R = r * 3.1, yw = Math.max(hy + 40, y - r * 0.4);
  return (onWater ? fill(marks(t * 1.2, { y0: yw, y1: Math.min(yb, y + r * 2.9), x0: x - R, x1: x + R, n: 62, seed: 23, pow: 1, len: [34, 110], th: [3, 11], keep: (mx, my) => Math.abs(mx - x) < R * (1 - 0.5 * Math.abs(my - y) / (r * 3)) }), M.waterW, 0.62 * a) : "") + halo(x, y, r * 3.6, r * 3.1, E.coalRim, 0.3 * a);
}
const veil = (col, a) => rect(-130, 2050, col, a);
const wrap = (tr, s) => `<g transform="${tr}">${s}</g>`;
// ================================================================ the views
export function water(view = "WATER1", t = 0, o = {}) {
  const V = NP.VIEWS[view]; if (!V || V.set !== "water") throw new Error(`nb water: no view "${view}"`);
  const wind = o.wind ?? 0.3, fg = clamp(o.fog ?? 0.6), lamp = o.lamp, at = { lantern: V.lantern, horizon: V.horizon ?? 740, window: V.farWindow ? [V.farWindow.x, V.farWindow.y] : null, bankY: V.bank }; let back = "", mid = "", front = "", light = "";
  const F = (x, k = 1) => clamp(x * (0.35 + fg * 1.08) * k);
  // the one place: far -> near, up to the willow and its curtain
  const place = (hy, win, p = {}) => { const oy = hy - 740; at.window = win; return sky(hy, t) + farShore(hy, win, t) + fogBank(t, hy - 30, 300, 3, M.fog, F(0.5), 7, 180) + billows(t, [[330, hy - 20, 700, 62, 3], [760, hy - 12, 620, 48, 8], [60, hy - 4, 560, 50, 11], [1120, hy + 4, 520, 34, 14]], F(0.8)) + wisps(t, hy - 150, hy - 40, 4, 21, M.fogL, F(0.2), 9) + fogBank(t, hy - 4, 150, 8, M.fogL, F(0.5), -9, 140) + lake(t, hy, 2050, p) + wisps(t, hy - 6, hy + 90, 6, 3, M.fogL, F(0.3), 12) +
    wrap(`translate(0 ${oy})`, twigs(t, TW_BACK, wind * 0.8) + shoreLeft(t, 740, wind) + willow()) + fogBank(t, hy - 34, 74, 14, M.fog, F(0.5), 13, 110) + wisps(t, hy - 70, hy + 40, 5, 9, M.fogL, F(0.3), 17) + wrap(`translate(0 ${oy})`, twigs(t, [...TW_NEAR, ...(p.twigs ?? [])], wind)); };
  if (view === "WATER1") {
    back = place(740, [1010, 622], { n: 1.25 }) + post(74, 842, 232, 58, t) + lampPool(t, lamp, 740, 2050) + rings(t, o.rings); at.post = [74, 842];
    front = wisps(t, 1830, 1980, 4, 31, M.fog, F(0.17), 20);
  } else if (view === "SLEEVE") {
    back = wrap(`translate(-40 -210) scale(1.32)`, place(740, [1010, 622], { n: 1.1 })) + veil(M.night, 0.16) + lampPool(t, lamp, 780, 2050) + rings(t, o.rings); front = wisps(t, 1830, 1980, 4, 31, M.fog, F(0.17), 24); at.horizon = 767;
  } else if (view === "MOUTH") {
    back = sky(900, t) + fogBank(t, 940, 300, 3, M.fog, F(0.4), 9, 300) + lake(t, 960, 2050, { n: 0.5, q: 2 }) + wrap("translate(-330 -240) scale(1.9)", willow({ soft: true })) + twigs(t, [[60, -140, 1000, 2.2, 2, 3], [250, -140, 760, 2.1, 2, 4], [830, -140, 900, 2.2, 2, 5], [980, -140, 1180, 2.4, 0, 6], [1090, -140, 800, 2.2, 2, 7]], wind, true) + veil(M.night, 0.4) + lampPool(t, lamp ?? { x: 540, y: 1960, r: 230, a: 0.9 }, 960, 2050) + rings(t, o.rings);
  } else if (view === "FIST") {
    const hy = 900, edge = [[-140, 1005], [160, 1010], [420, 990], [640, 966], [790, 958], [950, 968], [1220, 1000]];
    let ga = "", gb = ""; for (let i = 0; i < 17; i++) { const k = i / 17, u = hash(i * 3.1), y = 985 + 900 * Math.pow(k, 1.35), side = i % 3 ? -1 : 1, px = 770 - side * 0 , w = 46 + (y - 960) * 0.42, x = side < 0 ? px - w - 60 - u * (160 + 330 * k) - (y - 960) * 0.22 : px + w + 50 + u * (120 + 250 * k), [c, d] = tuft(x, y, 90 + 130 * k, 60 + 150 * k, 9, i, t, wind); ga += c; gb += d; }
    const path = [[752, 962], [716, 1060], [690, 1130], [612, 1240], [580, 1330], [452, 1480], [380, 1640], [210, 1830], [120, 2060], [1030, 2060], [984, 1830], [966, 1640], [902, 1480], [888, 1330], [838, 1200], [826, 1090], [794, 962]]; let peb = "", pud = "", rut = ""; for (let i = 0; i < 26; i++) { const k = Math.pow(hash(i * 2.3), 0.7), y = 1010 + 930 * k, cx = lerp(770, 590, k), w = lerp(30, 400, k), x = cx + jit(i, w * 0.8), r = 4 + 20 * k * hash(i * 4); if (i % 6 === 0) pud += P([[x - r * 6, y], [x - r * 2, y - r * 1.1], [x + r * 4, y - r * 0.8], [x + r * 6.5, y + r * 0.2], [x + r * 2, y + r], [x - r * 3, y + r * 0.8]]); else peb += P([[x - r, y], [x - r * 0.3, y - r * 0.7], [x + r, y - r * 0.2], [x + r * 0.4, y + r * 0.5]]); rut += P([[x - r * 4, y + 9], [x, y + 9 + r * 0.5], [x + r * 5, y + 6]], false); }
    back = sky(hy, t) + farShore(hy + 30, [150, 846], t) + fogBank(t, 950, 260, 3, M.fog, F(0.66), 9, 180) + fill(P([...edge, [1220, 2060], [-140, 2060]]), M.bankD) + fill(P([[-140, 1120], [260, 1090], [560, 1010], [300, 1330], [60, 1700], [-140, 1800]]), mix(M.bank, M.bankD, 0.5)) + fill(P(path), mix(M.bank, M.lane, 0.5)) + fill(P([[768, 980], [744, 1080], [706, 1210], [640, 1330], [560, 1480], [500, 1640], [380, 1830], [330, 2060], [520, 2060], [610, 1830], [640, 1640], [720, 1480], [738, 1330], [770, 1200], [778, 1080]]), mix(M.bankL, M.fog, 0.3), 0.34) + line(rut, M.bankD, 5, 0.75) + fill(pud, mix(M.teal, M.fogL, 0.35), 0.7) + fill(peb, mix(M.bankL, M.fog, 0.35), 0.8, ` stroke="${M.bankD}" stroke-width="3"`) + fill(ga, mix(M.bankD, E.ink, 0.3)) + fill(gb, M.grass) +
      wrap("translate(-240 -60) scale(1.5)", willow()) + twigs(t, [[60, -140, 560, 1.4, 2, 3], [330, -140, 520, 1.3, 2, 4], [560, -140, 610, 1.4, 1, 5], [430, 60, 640, 1.5, 0, 6], [910, -140, 520, 1.4, 0, 7], [1020, -140, 720, 1.5, 0, 8]], wind) + fogBank(t, 1000, 230, 14, M.fogL, F(0.6), -16, 150) + fogBank(t, 1090, 90, 19, M.fog, F(0.5), 22, 120) + lampPool(t, lamp, 990, 2050, false) + rings(t, o.rings);
    front = wisps(t, 1330, 1480, 3, 37, M.fogL, F(0.34), -40) + wisps(t, 1760, 1960, 3, 12, M.fog, F(0.35), 30); at.ground = V.ground;
  } else if (view === "HANDFIND") {
    let g1 = "", g2 = ""; for (const [x, y, w, h, s] of [[60, 1760, 330, 330, 2], [330, 1870, 340, 240, 5], [980, 1800, 300, 300, 7], [700, 1920, 380, 220, 9]]) { const [a, b] = tuft(x, y + 60, w, h, 13, s, t, wind); g1 += a; g2 += b; }
    back = sky(620, t) + fogBank(t, 640, 240, 3, M.fog, F(0.5), 9, 280) + lake(t, 650, 2050, { n: 0.7, q: 2 }) + twigs(t, [[110, -140, 760, 2, 2, 3], [300, -140, 540, 1.9, 2, 4], [930, -140, 900, 2, 2, 5]], wind, true) + wisps(t, 700, 1000, 4, 3, M.fog, F(0.35), 16) + fill(P([[-140, 1660], [200, 1700], [540, 1770], [860, 1720], [1220, 1650], [1220, 2060], [-140, 2060]]), M.bankD) + fill(g1, mix(M.bankD, E.ink, 0.35)) + fill(g2, mix(M.grass, M.bankD, 0.4)) + veil(M.night, 0.26) + lampPool(t, lamp, 650, 1700) + rings(t, o.rings); at.horizon = 650;
  } else if (view === "BENCH") {
    const hy = V.horizon, feet = [[415, 1588], [656, 1538], [930, 1508]]; at.feet = feet; at.post = [70, 905];
    const top = [[-140, 1290], [40, 1262], [180, 1292], [400, 1330], [640, 1326], [850, 1292], [960, 1236], [1220, 1190]], low = [[1220, 1500], [1040, 1538], [900, 1500], [690, 1540], [520, 1512], [330, 1548], [160, 1522], [-140, 1552]]; let a = "", b = "", hang = "";
    for (const [x, y, w, h, k, s] of [[20, 1300, 210, 190, 16, 1], [190, 1330, 190, 120, 14, 2], [1010, 1250, 230, 260, 19, 3], [900, 1310, 150, 130, 11, 4], [70, 1400, 260, 120, 16, 5], [300, 1420, 220, 76, 14, 6], [960, 1390, 260, 120, 16, 7], [590, 1370, 260, 50, 13, 8]]) { const [c, d] = tuft(x, y, w, h, k, s, t, wind); a += c; b += d; }
    for (let i = 0; i < 40; i++) { const x = -110 + i * 33, y = 1440 + 24 * Math.sin(i * 1.3) - (x > 880 ? (x - 880) * 0.2 : 0), h = 30 + 46 * hash(i * 1.9); hang += `M${r0(x - 14)} ${r0(y - 20)}q${r0(8 + jit(i, 8))} ${r0(h * 0.6)} ${r0(jit(i + 3, 16) + 8)} ${r0(h + 16)}q6 ${r0(-h * 0.5)} 22 ${r0(-h - 12)}z`; }
    const bank = cut(P([...top, ...low]), M.bankD, 6, { in: fill(P([[-140, 1240], [1220, 1160], [1220, 1420], [1000, 1452], [760, 1440], [500, 1462], [240, 1446], [-140, 1470]]), mix(M.bank, M.bankD, 0.35)) + fill(P([[-140, 1290], [40, 1268], [240, 1310], [180, 1370], [-140, 1390]]) + P([[860, 1310], [980, 1246], [1220, 1200], [1220, 1330], [980, 1370]]), mix(M.bankL, M.bank, 0.5), 0.7) + line(hat(-120, 1470, 24, 0.4, 5, 52, 56, 4), mix(M.woodD, M.bankD, 0.4), 6, 0.9) + line(hat(-110, 1490, 47, 0, 3, 40, 28, 8), mix(M.bankL, M.woodL, 0.3), 3, 0.5) });
    let r1s = "", r2s = "", r3s = ""; if (o.refl !== false) for (let i = 0; i < 26; i++) { const y = 1600 + i * 12.5, sw = Math.sin(t * 1.5 + i * 1.3), f = 1 - i / 34, S = (cx, w) => { const x = cx + sw * (8 + i), ww = w * f * (0.62 + 0.38 * Math.sin(i * 2.1 + t * 0.9 + cx)); return `M${r0(x - ww)} ${r0(y)}q${r0(ww * 0.7)} ${r0(-9)} ${r0(ww * 1.1)}-3t${r0(ww * 0.9)} 2q${r0(-ww)} 12 ${r0(-2 * ww)} 1z`; }; r1s += S(410, 150); if (i % 4 !== 3) r2s += S(660, 78); if (i % 3) r3s += S(880, 60); }
    const twx = [q(696, -30, 500, 1.15, 0, 31), q(612, -30, 172, 1.08, 0, 32)];
    back = place(hy, [V.farWindow.x, V.farWindow.y], { twigs: twx }) + post(...at.post, 250, 56, t) + fill(a.slice(0, 0), M.grass) + bank + fill(a, mix(M.grass, M.bankD, 0.62)) + fill(b, mix(M.grassL, M.grass, 0.45)) + fill(hang.replace(/ -/g, "-"), mix(M.grass, M.bankD, 0.55), 1, ` stroke="${M.bankD}" stroke-width="2.5"`) + fill(P([...low.slice().reverse(), [1220, 2060], [-140, 2060]]), mix(M.waterD, E.ink, 0.35)) + fill(marks(t + 5, { y0: 1560, y1: 2050, n: 26, seed: 43, len: [50, 170], th: [2, 7], pow: 1 }), mix(M.waterL, M.water, 0.35), 0.6) + fill(r1s.replace(/ -/g, "-"), mix(M.robeD, M.water, 0.3), 0.72) + fill(r2s.replace(/ -/g, "-"), mix(M.ochreD, M.water, 0.35), 0.8) + fill(r3s.replace(/ -/g, "-"), mix(M.trous, M.water, 0.25), 0.7) + fill(marks(t, { y0: 1600, y1: 2050, n: 30, seed: 47, len: [50, 150], th: [4, 13], pow: 1 }), mix(M.waterD, E.ink, 0.6), 0.9) + lampPool(t, lamp, 1580, 2050);
    const [c, d] = tuft(1085, 1950, 240, 330, 13, 12, t, wind), [c2, d2] = tuft(-20, 1960, 200, 250, 11, 14, t, wind);
    front = rings(t, [{ x: feet[0][0], y: feet[0][1] - 2, k: 2.15 }, { x: feet[1][0], y: feet[1][1], k: 0.95 }, { x: feet[2][0], y: feet[2][1], k: 0.95 }, ...(o.rings ?? [])]) + fill(c + c2, mix(M.bankD, E.ink, 0.55)) + fill(d + d2, mix(M.grass, M.bankD, 0.5)) + wisps(t, 1480, 1560, 2, 51, M.fogL, F(0.2), 18) + wisps(t, 1840, 1970, 3, 31, M.fog, F(0.3), 20);
  } else {                                                                        // CLAPPERS: from the water to the bank
    const hy = 1020; let a = "", b = "", c = "", d = ""; for (let i = 0; i < 12; i++) { const [p1, p2] = tuft(-60 + i * 112, 1210 + 60 * hash(i), 150, 120 + 90 * hash(i * 2), 11, i, t, wind); a += p1; b += p2; } for (const [x, s] of [[-10, 3], [1080, 7]]) { const [p1, p2] = tuft(x, 1990, 300, 470, 15, s, t, wind); c += p1; d += p2; }
    const hills = fill(P([[-140, 1040], [-140, 640], [60, 600], [170, 690], [330, 640], [520, 760], [700, 700], [820, 780], [1000, 690], [1220, 640], [1220, 1040]]), mix(M.hillD, M.night, 0.3));
    back = sky(hy, t) + hills + fogBank(t, 1000, 260, 3, M.fog, F(0.55), 9, 200) + wrap("translate(1420 130) scale(-1.72 1.72)", willow()) + twigs(t, [[40, -140, 640, 1.4, 2, 3], [210, -140, 520, 1.35, 1, 4], [360, -140, 420, 1.4, 0, 5], [120, -140, 700, 1.5, 0, 6], [760, -140, 500, 1.35, 2, 7], [1010, 260, 560, 1.4, 1, 8]], wind) + fill(P([[-140, 1170], [140, 1150], [420, 1180], [760, 1160], [1220, 1190], [1220, 2060], [-140, 2060]]), M.bankD) + fill(P([[-140, 1210], [240, 1190], [620, 1220], [1220, 1215], [1220, 1330], [600, 1360], [-140, 1330]]), mix(M.bank, M.bankD, 0.3)) + fill(a, mix(M.bankD, E.ink, 0.25)) + fill(b, M.grass) + fogBank(t, 1190, 90, 14, M.fogL, F(0.32), -14, 120) + rect(1500, 2060, M.waterD) + fill(P([[-140, 1500], [200, 1470], [560, 1520], [900, 1480], [1220, 1510], [1220, 1580], [-140, 1570]]), mix(M.bankD, E.ink, 0.4)) + fill(marks(t, { y0: 1560, y1: 2050, n: 24, seed: 43, len: [60, 170], th: [3, 8], pow: 1 }), M.waterL, 0.4) + lampPool(t, lamp, 1540, 2050, false) + (lamp ? fill(tuft(lamp.x - 20, 1262, 300, 150, 12, 31, t, wind).join(""), mix(M.grass, M.waterW, 0.55), 0.85 * (lamp.a ?? 1)) + fill(marks(t, { y0: 1580, y1: 1880, x0: lamp.x - 210, x1: lamp.x + 230, n: 26, seed: 29, pow: 1, len: [50, 110], th: [4, 10] }), M.waterW, 0.6 * (lamp.a ?? 1)) : "") + rings(t, o.rings);
    front = fill(c, mix(M.bankD, E.ink, 0.6)) + fill(d, mix(M.grass, M.bankD, 0.4)) + wisps(t, 1840, 1970, 3, 31, M.fog, F(0.3), 20); at.horizon = hy;
  }
  return { back, mid, front, light, at };
}
