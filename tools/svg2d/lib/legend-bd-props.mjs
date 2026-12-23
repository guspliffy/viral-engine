// Only in the mirror: THE SMALL THINGS (and the paint kit of the taxi). A4 (Opus 5.6), 23 Dec 2026. Colours = legend-bd-look.mjs, numbers = legend-bd-plan.mjs.
// ============================== USAGE ==============================
//   import * as SX from "./legend-bd-props.mjs";     BD.resetIds(); BD.mood() FIRST. Every prop is a whole svg string (its own gradients inside) unless it says { ... }. Pure in t.
//   mirrorTowel(t, { box: { x0, x1, y0, y1 }, u 0..1, from [x, y], since s, off 0..1, to [x, y] })   the white towel over the WHOLE mirror. u: it flies from his hand and lands (linear in, about 0.6 s), then `since` = seconds since it landed (swings out);
//        off: he pulls it down (linear, 0.5 s; from his side first), it runs into `to` = his hand. box = the FRAME of the mirror (default FRONT_IN's; PHONE = BP.VIEWS.PHONE.towel). inside(... mirror: "towel") calls it for you (o.towelU, towelSince, towelOff, towelFrom, towelTo).
//   cakeBig(b, lid, o) -> { back, mid, lid, crown: {x, y, w} }     the hero box of SEAT (inside() calls it).     cakeSmall(x, y, w, o) x, y = middle of its floor, w = box width: POV (26), FRONT_IN. o = { crown false, belt true, warm 0..1 }
//   crown(x, y, w, rot) x, y = middle of its lower edge     mic(x, y, ang, { lit 0..1, cordTo [x, y], t, k }) x, y = the grip (his hand goes over it), ang = degrees, mouth end up at 0; lit = the click light. Draw it before the hand. k 1 = 190 px long
//   bagAndBlanket(x, y, w, { slide -1..1, t }) 23b: x, y = middle of the bag's floor; slide = the bend: the bag leans and slips, the blanket after it     domeLamp(x, y, w, lit)
//   fan(x, y, r, t, on) coinTray(x, y, w) drawing(x, y, w, rot) shoes(x, y, k, swing deg) jasmine(x, y, len, swing deg) garland(pts, t) crochet([x0, y0], [x1, y1], drop) buckle(x, y, k, rot) phoneOff(x, y, w, h, rot)
//   KIT (taxi only): F L C G I T sp po rp rpPts box oval stroke sheen tex lin vinyl film dent seams wrapDefs
import * as BD from "./legend-bd-look.mjs";
import * as BP from "./legend-bd-plan.mjs";
const { M, E, hash, mix, lerp, clamp } = BD;
export const r1 = (v) => Math.round(v * 10) / 10, r2 = (v) => Math.round(v * 100) / 100, D = Math.PI / 180, jj = (s, a = 1) => (hash(s) * 2 - 1) * a;
export const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
export const F = (d, f, a = 1, x = "") => (d && a > 0.004 ? `<path d="${d}" fill="${f}"${a < 1 ? ` opacity="${r2(a)}"` : ""}${x}/>` : "");
export const L = (d, c, w, a = 1, x = "") => (d && a > 0.004 ? `<path d="${d}" fill="none" stroke="${c}" stroke-width="${r1(w)}" stroke-linecap="round" stroke-linejoin="round"${a < 1 ? ` opacity="${r2(a)}"` : ""}${x}/>` : "");
export const C = (d, inner, x = "") => { if (!d || !inner) return ""; const id = BD.uid("c"); return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})"${x}>${inner}</g>`; };
export const G = (tr, s) => (s ? `<g transform="${tr}">${s}</g>` : "");
export const sp = (pts, closed = true, ten = 0.5) => BD.smoothPath(pts, closed, ten).replace(/-?\d+\.\d+/g, (v) => r1(+v));
export const po = (pts, closed = true) => "M" + pts.map((p) => `${r1(p[0])},${r1(p[1])}`).join("L") + (closed ? "Z" : "");
// ink that swells and thins
export const I = (d, w = 8, seed = 1, a = 1) => { if (!d) return ""; const id = BD.uid("i"), da = Array.from({ length: 4 }, (_, i) => r1(w * (12 + 30 * hash(seed * 7 + i)))).join(" "); return `<g fill="none" stroke="${BD.INK}" stroke-linejoin="round" stroke-linecap="round"${a < 1 ? ` opacity="${a}"` : ""}><g stroke-width="${r1(w * 0.86)}"><path id="${id}" d="${d}"/></g><use href="#${id}" stroke-width="${r1(w * 1.34)}" stroke-dasharray="${da}"/></g>`; };
// polygon with rounded corners: r one number or one per point
export function rp(pts, r = 20) {
  const N = pts.length; let d = "";
  for (let i = 0; i < N; i++) {
    const p = pts[i], a = pts[(i + N - 1) % N], b = pts[(i + 1) % N], q = Array.isArray(r) ? r[i] : r, la = Math.hypot(a[0] - p[0], a[1] - p[1]) || 1, lb = Math.hypot(b[0] - p[0], b[1] - p[1]) || 1, ka = Math.min(q, la * 0.48) / la, kb = Math.min(q, lb * 0.48) / lb;
    d += `${i ? "L" : "M"}${r1(p[0] + (a[0] - p[0]) * ka)},${r1(p[1] + (a[1] - p[1]) * ka)}Q${r1(p[0])},${r1(p[1])} ${r1(p[0] + (b[0] - p[0]) * kb)},${r1(p[1] + (b[1] - p[1]) * kb)}`;
  }
  return d + "Z";
}
// the same as closed points (glass outlines for a clip)
export function rpPts(pts, r = 20, k = 5) {
  const N = pts.length, out = [];
  for (let i = 0; i < N; i++) {
    const p = pts[i], a = pts[(i + N - 1) % N], b = pts[(i + 1) % N], q = Array.isArray(r) ? r[i] : r, la = Math.hypot(a[0] - p[0], a[1] - p[1]) || 1, lb = Math.hypot(b[0] - p[0], b[1] - p[1]) || 1, ka = Math.min(q, la * 0.48) / la, kb = Math.min(q, lb * 0.48) / lb, A = [p[0] + (a[0] - p[0]) * ka, p[1] + (a[1] - p[1]) * ka], B = [p[0] + (b[0] - p[0]) * kb, p[1] + (b[1] - p[1]) * kb];
    for (let j = 0; j <= k; j++) { const u = j / k, v = 1 - u; out.push([v * v * A[0] + 2 * v * u * p[0] + u * u * B[0], v * v * A[1] + 2 * v * u * p[1] + u * u * B[1]]); }
  }
  return out;
}
export const box = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
export const oval = (x, y, rx, ry, seed = 1, N = 12, j = 0.03, rot = 0) => { const c = Math.cos(rot * D), s = Math.sin(rot * D); return sp(Array.from({ length: N }, (_, i) => { const a = (i / N) * 2 * Math.PI, k = 1 + jj(seed + i * 1.7, j), u = Math.cos(a) * rx * k, v = Math.sin(a) * ry * k; return [x + u * c - v * s, y + u * s + v * c]; }), true, 1); };
// a painted form: base, hand-cut tones inside, swelling ink
export const T = (d, base, inside = "", w = 8, seed = 1) => F(d, base) + C(d, inside) + (w ? I(d, w, seed) : "");
// a brush stroke that swells: pts, widest px
export const stroke = (pts, w, c, a = 1, w1 = 0.6, seed = 1) => F(BD.taper(pts, 0.6, w1, w * 1.25, seed).replace(/-?\d+\.\d+/g, (v) => r1(+v)), c, a);
// light on the clear cover: a stroke with one clean and one torn edge, broken by the creases of the film
export function sheen(pts, w, seed = 1, a = 0.75, col = M.plastic) {
  const up = [], lo = [], n = pts.length - 1, N = Math.max(8, Math.round(n * 5)); let d = "";
  const P = (u) => { const q = Math.min(n - 1, Math.floor(u * n)), v = u * n - q; return [lerp(pts[q][0], pts[q + 1][0], v), lerp(pts[q][1], pts[q + 1][1], v)]; };
  const run = () => { if (up.length > 2) d += po(up.concat(lo.reverse())); up.length = 0; lo.length = 0; };
  for (let i = 0; i <= N; i++) {
    const u = i / N, p = P(u), e = Math.sin(Math.PI * clamp(u * 1.02 + 0.01)) ** 0.6, h = hash(seed + i * 2.3); if (h < 0.1 && i > 2 && i < N - 2) { up.push(p); lo.push(p); run(); continue; }
    up.push([p[0], p[1] - w * 0.12 * e]); lo.push([p[0] + jj(seed + i, w * 0.3), p[1] + w * e * (0.18 + 0.95 * h * h + (h > 0.86 ? 0.5 : 0))]);
  }
  run(); return F(d, col, a);
}
// one pattern of paint dabs per frame (paper tooth): call texDefs once, then tex(d)
let TEX = "bdtex";
export const texDefs = () => { TEX = BD.uid("tex"); let a = "", b = ""; for (let i = 0; i < 34; i++) { const x = hash(i * 3.1) * 130, y = hash(i * 5.7 + 2) * 130, l = 3 + 9 * hash(i + 60), q = jj(i + 9, 0.5); const s = `M${r1(x)},${r1(y)}l${r1(l)},${r1(l * q)}`; if (i % 2) a += s; else b += s; } return `<pattern id="${TEX}" width="130" height="130" patternUnits="userSpaceOnUse" patternTransform="rotate(-8)">${L(a, "#04090c", 2.6, 0.3)}${L(b, "#cfeadf", 2, 0.13)}</pattern>`; };
export const tex = (d, a = 1) => F(d, `url(#${TEX})`, a);
export const teardrop = (x, y, r, l = 1.9) => `M${r1(x)},${r1(y - r * l)}Q${r1(x + r * 0.25)},${r1(y - r * 0.8)} ${r1(x + r * 0.9)},${r1(y)}Q${r1(x + r)},${r1(y + r)} ${r1(x)},${r1(y + r)}Q${r1(x - r)},${r1(y + r)} ${r1(x - r * 0.9)},${r1(y)}Q${r1(x - r * 0.25)},${r1(y - r * 0.8)} ${r1(x)},${r1(y - r * l)}Z`;
// ================================================================= gradients: collected, handed out by wrapDefs
let DEFS = "";
export const lin = (x0, y0, x1, y1, ...st) => { const id = BD.uid("g"); DEFS += `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${r1(x0)}" y1="${r1(y0)}" x2="${r1(x1)}" y2="${r1(y1)}">${stops(st)}</linearGradient>`; return `url(#${id})`; };
export const rad = (x, y, r, ...st) => { const id = BD.uid("g"); DEFS += `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}">${stops(st)}</radialGradient>`; return `url(#${id})`; };
const stops = (st) => st.map((q, i) => { const [col, at, op] = Array.isArray(q) ? q : [q]; return `<stop offset="${at ?? r2(i / (st.length - 1))}" stop-color="${col}"${op != null ? ` stop-opacity="${r2(op)}"` : ""}/>`; }).join("");
export const wrapDefs = (s) => { const d = DEFS; DEFS = ""; return (d ? `<defs>${d}</defs>` : "") + s; };
const own = (fn) => (...a) => { const keep = DEFS; DEFS = ""; const s = wrapDefs(fn(...a)); DEFS = keep; return s; };
export const K = BD.palette({ ice: { all: "#ece8dc", past: "#dcc48c" }, iceS: "#9c9a98", iceL: "#fffbef", pink: "#d98c8c", pinkS: "#96545e", berry: "#b23a44", gold: "#f0c244", goldS: "#a8761e", goldL: "#ffeaa0", paper: "#e9e3d0", paperS: "#a9a696", red: "#a83c34", redS: "#5e2322", blue: "#5c8fb4", green: "#6b9a5c", wool: "#e6dcc4", woolS: "#9a9484", black: "#171c20", blackL: "#4a585c", tape: "#c9b98a", canvas: { all: "#8a7a62", past: "#9a7440" }, canvasS: { all: "#4c4238", past: "#4e3418" }, canvasL: { all: "#c0ae8c", past: "#dcae62" }, baby: { all: "#ecd27c", past: "#f2cc62" }, babyS: { all: "#a98a44", past: "#a8772a" }, babyL: "#fff0b4", white: "#f2f0e6", whiteS: "#9aa6a2", steel: "#8f9c9c" });
// ================================================================= vinyl, seams, the clear cover, a dent
// d outline, bb its box; side 1 = shadow on our right; o { seed, w ink, k scale of marks, tone 0..1 darker }
export function vinyl(d, bb, o = {}) {
  const [x0, y0, x1, y1] = bb, w = x1 - x0, h = y1 - y0, s = o.seed ?? 1, k = o.k ?? 1, side = o.side ?? 1, dk = o.tone ?? 0, A = mix(M.seat, M.seatS, dk), B = mix(M.seatS, M.seatD, dk * 0.7), Li = mix(M.seatL, M.seat, dk), sx = (u) => (side > 0 ? x0 + w * u : x1 - w * u);
  const cut = BD.wob([[sx(0.86), y0 - 20], [sx(0.8), y0 + h * 0.2], [sx(0.83), y0 + h * 0.42], [sx(0.7), y0 + h * 0.66], [sx(0.42), y0 + h * 0.86], [sx(-0.05), y0 + h * 0.93], [sx(-0.05), y1 + 30], [sx(1.1), y1 + 30], [sx(1.1), y0 - 20]], s, 7 * k, 70 * k), lit = BD.wob([[sx(0.08), y0 + h * 0.1], [sx(0.5), y0 + h * 0.05], [sx(0.62), y0 + h * 0.17], [sx(0.34), y0 + h * 0.3], [sx(0.2), y0 + h * 0.58], [sx(0.07), y0 + h * 0.62]], s + 5, 6 * k, 60 * k);
  return T(d, lin(x0, y0, x0 + w * 0.12, y1, mix(A, Li, 0.38), [A, 0.34], [mix(A, B, 0.65), 1]), F(po(cut), B, 0.5) + F(po(lit), Li, 0.22) + (o.extra ?? "") + tex(d) + G(`translate(0 ${r1(7 * k)})`, L(d, Li, 13 * k, 0.6)) + G(`translate(${r1(-5 * side * k)} ${r1(-9 * k)})`, L(d, B, 14 * k, 0.6)), o.w ?? 8, s);
}
// sewn channels: each a dark groove with a lit lip, a soft roll of light between. xs = [[xTop, xBottom], ...]
export function seams(xs, y0, y1, k = 1, bow = 0) {
  let a = "", b = "", c = ""; xs.forEach(([p, q], i) => { const m = (p + q) / 2 + bow; a += `M${r1(p)},${r1(y0)}Q${r1(m)},${r1((y0 + y1) / 2)} ${r1(q)},${r1(y1)}`; b += `M${r1(p + 5 * k)},${r1(y0 + 5)}Q${r1(m + 5 * k)},${r1((y0 + y1) / 2)} ${r1(q + 5 * k)},${r1(y1)}`; if (xs[i + 1]) { const u = (p + xs[i + 1][0]) / 2, v = (q + xs[i + 1][1]) / 2; c += BD.taper([[u, y0 + 14], [(u + v) / 2 + bow, (y0 + y1) / 2], [v, y1 - 10]], 2, 3, (xs[i + 1][0] - p) * 0.32, i).replace(/-?\d+\.\d+/g, (z) => r1(+z)); } });
  return F(c, M.seatL, 0.16) + L(b, M.seatL, 3.4 * k, 0.5) + L(a, BD.INK, 4.6 * k, 0.85);
}
// THE CLEAR COVER over a cushion (box bb): torn shine on the shoulders, long sheen lines, creases with a lit lip, tucks at the edge, tape. o { seed, k, a, lines, tape [x, y, w, rot], old }
export function film(bb, o = {}) {
  const [x0, y0, x1, y1] = bb, w = x1 - x0, h = y1 - y0, s = o.seed ?? 1, k = o.k ?? 1, a = o.a ?? 1, P = (u, v) => [x0 + w * u, y0 + h * v], n = o.lines ?? 3; let out = "", cr = "", fc = "", tk = "";
  out += sheen([P(0.05, 0.1), P(0.1, 0.045), P(0.3, 0.03)], 26 * k, s, 0.85 * a) + sheen([P(0.72, 0.035), P(0.88, 0.05), P(0.95, 0.11)], 22 * k, s + 3, 0.7 * a);
  for (let i = 0; i < n; i++) { const u = 0.14 + (0.76 * (i + 0.3 + 0.4 * hash(s + i))) / n, v = 0.12 + 0.3 * hash(s + i * 3), l = 0.3 + 0.32 * hash(s + i * 5), q = jj(s + i, 0.05); out += stroke([P(u, v), P(u + q, v + l * 0.5), P(u + q * 0.4, v + l)], (7 + 7 * hash(s + i + 7)) * k, M.plastic, 0.42 * a, 0.4, s + i); if (i % 2 === 0) out += stroke([P(u + 0.035, v + 0.05), P(u + 0.035 + q, v + l * 0.4)], 4 * k, E.white, 0.6 * a, 0.4, s + i); }
  for (let i = 0; i < n + 3; i++) { const u = 0.08 + 0.84 * hash(s * 3 + i * 1.9), v = 0.15 + 0.75 * hash(s * 5 + i * 2.7), l = (46 + 60 * hash(s + i * 7)) * k, g = (hash(s + i * 11) - 0.5) * 2.4 + 1.2, [x, y] = P(u, v), dx = Math.cos(g) * l, dy = Math.sin(g) * l, m = 9 * k * (i % 2 ? 1 : -1); cr += `M${r1(x)},${r1(y)}L${r1(x + dx * 0.45 + m)},${r1(y + dy * 0.45)}L${r1(x + dx)},${r1(y + dy)}`; fc += `M${r1(x)},${r1(y)}L${r1(x + dx * 0.45 + m)},${r1(y + dy * 0.45)}L${r1(x + dx)},${r1(y + dy)}L${r1(x + dx * 0.5 + m * 3.4)},${r1(y + dy * 0.62)}Z`; }
  for (let i = 0; i < 9; i++) { const L0 = i % 2 === 0, v = 0.16 + 0.8 * hash(s + i * 4.1), x = L0 ? x0 + 6 * k : x1 - 6 * k, y = y0 + h * v, l = (16 + 26 * hash(s + i)) * k * (L0 ? 1 : -1); tk += `M${r1(x)},${r1(y)}q${r1(l * 0.5)},${r1(-5 * k)} ${r1(l)},${r1(4 * k)}`; }
  out += F(fc, M.plastic, 0.15 * a) + L(cr, M.plastic, 2.8 * k, 0.62 * a) + L(tk, M.plastic, 3 * k, 0.5 * a);
  if (o.tape) { const [x, y, q, rot] = o.tape, e = box(-q / 2, -q * 0.19, q / 2, q * 0.19); out += G(`translate(${r1(x)} ${r1(y)}) rotate(${rot})`, F(po([[-q / 2, -q * 0.19], [q / 2, -q * 0.17], [q / 2 - 5, -q * 0.04], [q / 2 + 2, q * 0.07], [q / 2 - 3, q * 0.2], [-q / 2 + 3, q * 0.19], [-q / 2 - 4, q * 0.05]]), K.tape, 0.72) + L(po(e.slice(0, 2), false), K.wool, 3, 0.6) + L(`M${r1(-q * 0.2)},${r1(-q * 0.17)}l${r1(q * 0.05)},${r1(q * 0.34)}M${r1(q * 0.24)},${r1(-q * 0.17)}l${r1(-q * 0.03)},${r1(q * 0.34)}`, BD.INK, 2, 0.4) + L(po([[-q / 2, q * 0.19], [q / 2, q * 0.2]], false), BD.INK, 2.6, 0.5)); }
  return out;
}
// u 0..1: somebody leans here. A hollow with a dark side and a lit lip, folds of the cover run into it (they grow in from outside).
export function dent(x, y, rx, ry, u, seed = 1) {
  u = clamp(u); if (u < 0.01) return ""; const e = u ** 0.8, q = 0.62 + 0.38 * e; let a = "", b = "", f = "";
  for (let i = 0; i < 13; i++) { const g = (i / 13) * 2 * Math.PI + jj(seed + i, 0.18), c = Math.cos(g), s = Math.sin(g), r0 = 0.7 + 0.12 * hash(seed + i * 3), l = (0.65 + 0.75 * hash(seed + i * 5)) * e, b0 = jj(seed + i * 9, 0.13), P = (r, tw = 0) => [x + rx * q * r * Math.cos(g + tw), y + ry * q * r * Math.sin(g + tw)], p = P(r0 + l), m = P(r0 + l * 0.5, b0), z = P(r0); a += `M${r1(p[0])},${r1(p[1])}Q${r1(m[0])},${r1(m[1])} ${r1(z[0])},${r1(z[1])}`; b += po([p, [m[0] + 6, m[1] + 7], z, [m[0] - 4, m[1] - 5]]); f += `M${r1(p[0] + 5)},${r1(p[1] + 6)}Q${r1(m[0] + 6)},${r1(m[1] + 8)} ${r1(z[0] + 4)},${r1(z[1] + 6)}`; }
  return F(oval(x, y, rx * q * 1.1, ry * q * 1.12, seed, 14, 0.05), M.seatS, 0.4 * e) + F(oval(x + rx * 0.03, y - ry * 0.05, rx * q * 0.86, ry * q * 0.82, seed + 3, 14, 0.06), M.seatD, 0.55 * e) + F(oval(x + rx * 0.05, y - ry * 0.16, rx * q * 0.58, ry * q * 0.46, seed + 5, 12, 0.08), BD.INK, 0.5 * e)
    + F(b, M.seatD, 0.4 * e) + L(f, BD.INK, 3.4, 0.5 * e) + L(a, M.plastic, 4, 0.85 * e) + sheen([[x - rx * q * 0.8, y + ry * q * 0.62], [x - rx * q * 0.2, y + ry * q * 0.98], [x + rx * q * 0.55, y + ry * q * 0.86]], 20, seed + 2, 0.85 * e) + sheen([[x + rx * q * 0.75, y - ry * q * 0.5], [x + rx * q * 0.98, y + ry * q * 0.05], [x + rx * q * 0.86, y + ry * q * 0.45]], 12, seed + 8, 0.6 * e);
}
