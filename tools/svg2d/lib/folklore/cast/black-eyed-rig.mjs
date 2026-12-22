// The Black-Eyed Children: THE DRAWING of the boy and the girl (Opus, 21 Dec 2026). Usage header: black-eyed.mjs (import from there, never from here).
// How it is built: the skeleton, arms, legs and every gate log come from folkFigure (stock child bones); the skin on it is new. The coat, skirt, scarf and hair are real 3D surfaces
// (rings round the spine-and-legs path; a shell round the head), so buttons, herringbone, ferns, locks and flakes stay on their place while a body turns, sits or lies: nothing swaps, nothing pops.
import { folkFigure } from "../../folklimbs.mjs";
import { logHead, logArm, logHand, logLeg } from "../../limbs.mjs";
import { torso, project, add, sub, mul, mv, unit, len } from "../../kit/skeleton.mjs";
import { INK, hull, smoothD } from "../stock/draw.mjs";
import * as LB from "../../legend-bek-look.mjs";
import { frost } from "./black-eyed-frost.mjs";

const { hash, clamp, lerp, mix } = LB, D2R = Math.PI / 180, PI = Math.PI;
const r1 = (v) => (Math.round(v * 10) / 10).toString().replace(/^(-?)0\./, "$1."), pt = (p) => `${r1(p[0])},${r1(p[1])}`;
const smooth = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const L2 = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u], P2 = (p) => [p[0], p[1]], sg = (v) => (v < 0 ? -1 : 1);
const poly = (pts, closed = true) => "M" + pts.map(pt).join(" ") + (closed ? "z" : "");
// every polygon of a union turns the same way (else a join would cut a hole)
const area = (q) => { let a = 0; for (let i = 0; i < q.length; i++) { const p = q[i], n0 = q[(i + 1) % q.length]; a += p[0] * n0[1] - n0[0] * p[1]; } return a; }, ori = (q) => (area(q) < 0 ? q.slice().reverse() : q);
const wrap = (a) => ((((a + 180) % 360) + 360) % 360) - 180;
const jit = (s, a = 1) => (hash(s) * 2 - 1) * a;
const quiet = (fn) => { const g = globalThis, keep = ["__ARMLOG", "__HANDLOG", "__LEGLOG", "__HEADLOG", "__FOOTLOG"].map((q) => [q, g[q]]); keep.forEach(([q]) => { g[q] = undefined; }); try { return fn(); } finally { keep.forEach(([q, v]) => { g[q] = v; }); } };
export const inkOf = (k) => clamp(0.021 * k, 1.1, 8), lineOf = (k) => clamp(0.0095 * k, 0.7, 4);

// file weight only (the picture is the same to 0.1 px): absolute path data -> relative
const tn = (v) => { const a = Math.abs(v), q = a % 10 ? `${Math.floor(a / 10) || ""}.${a % 10}` : `${a / 10}`; return v < 0 ? "-" + q : q; };
const NUM = /-?\d*\.?\d+(?:e-?\d+)?/g, CMD = /([A-Za-z])([^A-Za-z]*)/g;
function packD(d) {
  let x = 0, y = 0, sx = 0, sy = 0, ok = true, out = ""; const join = (L) => { let s = ""; L.forEach((v, i) => { const t = tn(v); s += i && t[0] !== "-" ? " " + t : t; }); return s; };
  for (const m of d.matchAll(CMD)) { const c = m[1], v = (m[2].match(NUM) ?? []).map((q) => Math.round(+q * 10));
    if (c === "M") { x = sx = v[0]; y = sy = v[1]; ok = true; out += "M" + join([x, y]); if (v.length > 2) { const L = []; for (let i = 2; i < v.length; i += 2) { L.push(v[i] - x, v[i + 1] - y); x = v[i]; y = v[i + 1]; } out += "l" + join(L); } }
    else if (ok && (c === "L" || c === "C" || c === "Q")) { const n0 = c === "L" ? 2 : c === "Q" ? 4 : 6, L = []; for (let i = 0; i < v.length; i += n0) { for (let j = 0; j < n0; j += 2) L.push(v[i + j] - x, v[i + j + 1] - y); x = v[i + n0 - 2]; y = v[i + n0 - 1]; } out += c.toLowerCase() + join(L); }
    else if (c === "z" || c === "Z") { x = sx; y = sy; out += "z"; } else { ok = false; out += m[0]; } }
  return out;
}
// a drawn body -> its plain outline: every shape that is not inside a clip / mask group, small detail dropped, points thinned (eps px), { ds [path data, one per shape: never join them, a folded sleeve would cut a hole], lines [[d, width]] (stroke-only parts: fingers, wrists), inks }.
// o.face {x, y, rx, ry} (or a list): inks = the near-black marks of that face [[d, fill?, stroke width]] (eyes, lids, brows, chin line), so a stripe of light can leave them black.
// Used by the flat shape (st.flat) and by the closet's moon stripes as their mask, so a body is never written into a file twice.
export function outline(svg, o = {}) {
  const min = o.min ?? 16, eps = o.eps ?? 1.2, ids = new Map(), stack = [], lines = [], inks = [], F = o.face, kept = [], ds = [], seen = new Set(); let clipId = null, hidden = 0, defs = 0;
  const at = (a, n0) => { const m = a.match(new RegExp(`(?:^|\\s)${n0}="([^"]*)"`)); return m ? m[1] : null; }, shift = () => stack.reduce((m, q) => (q.m ? mulM(m, q.m) : m), [1, 0, 0, 1, 0, 0]);
  const put = (path, a, fill) => {
    const none = (fill ?? "") === "none" && !/z\s*$/i.test(path), w = +(at(a, "stroke-width") ?? 0); if (none && w < 9) return; const T = mulM(shift(), matOf(at(a, "transform"))), key = path + T.join(); if (seen.has(key + none)) return; seen.add(key + none);
    for (const q0 of flatD(path)) { const q = q0.map(([x, y]) => [T[0] * x + T[2] * y + T[4], T[1] * x + T[3] * y + T[5]]), xs = q.map((p) => p[0]), ys = q.map((p) => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
      if (x1 < -40 || x0 > 1120 || y1 < -40 || y0 > 1960) continue; if (none) { lines.push([poly(thin(q, eps), false), w]); continue; } if (Math.max(x1 - x0, y1 - y0) < min || q.length < 3) continue; kept.push([(x1 - x0) * (y1 - y0), ori(thin(q, eps))]); } };
  const ink = (path, a, fill) => {   // dark = under 17 % light; only marks that lie wholly in the face box
    const f = lumOf(fill) < 0.17, sw = lumOf(at(a, "stroke")) < 0.17 ? +(at(a, "stroke-width") ?? 1) : 0; if ((!f && sw < 1.2) || path.length > 9000) return; const T = mulM(shift(), matOf(at(a, "transform")));
    for (const f0 of [].concat(F)) { const Q = flatD(path).map((q0) => q0.map(([x, y]) => [T[0] * x + T[2] * y + T[4], T[1] * x + T[3] * y + T[5]])); if (!Q.length || !Q.every((q) => q.every(([x, y]) => Math.abs(x - f0.x) < f0.rx * 1.3 && Math.abs(y - f0.y) < f0.ry * 1.3))) continue;
      const e = Q.map((q) => poly(thin(q, 0.8), f || /z\s*$/i.test(path))).join(""); if (!seen.has("i" + e + f)) { seen.add("i" + e + f); inks.push([e, f, sw]); } return; } };
  for (const m of svg.matchAll(/<(\/?)([a-zA-Z]+)([^>]*?)(\/?)>/g)) {
    const [, end, tag, a, self] = m;
    if (end) { if (tag === "g") { const q = stack.pop(); if (q?.hide) hidden--; } else if (tag === "clipPath" || tag === "mask") { defs--; clipId = null; } else if (tag === "defs" || tag === "filter" || tag === "pattern") defs--; continue; }
    if (tag === "g") { if (!self) { const hide = /clip-path=|mask=|mix-blend-mode/.test(a); if (hide) hidden++; stack.push({ hide, m: at(a, "transform") ? matOf(at(a, "transform")) : null }); if (at(a, "id")) ids.set(at(a, "id"), null); } continue; }
    if (tag === "clipPath" || tag === "mask") { if (!self) { defs++; clipId = at(a, "id"); } continue; }
    if (tag === "defs" || tag === "filter" || tag === "pattern") { if (!self) defs++; continue; }
    let path = null, fill = at(a, "fill");
    if (tag === "path") path = at(a, "d"); else if (tag === "use") path = ids.get((at(a, "href") ?? "#").slice(1)); else if (tag === "circle" || tag === "ellipse") { const cx = +(at(a, "cx") ?? 0), cy = +(at(a, "cy") ?? 0), rx = +(at(a, "r") ?? at(a, "rx") ?? 0), ry = +(at(a, "r") ?? at(a, "ry") ?? 0); path = poly(Array.from({ length: 16 }, (_, i) => [cx + Math.cos(i * PI / 8) * rx, cy + Math.sin(i * PI / 8) * ry])); }
    if (!path) continue; if (at(a, "id")) ids.set(at(a, "id"), path); if (clipId && !ids.has(clipId)) ids.set(clipId, path);
    if (defs) continue; if (F) ink(path, a, fill); if (!hidden) put(path, a, fill);
  }
  // a shape inside a bigger one adds nothing
  const inP = (P, x, y) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > y) !== (P[j][1] > y) && x < (P[j][0] - P[i][0]) * (y - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c; }, big = [];
  for (const [, q] of kept.sort((a, b) => b[0] - a[0])) { if (big.some((P) => q.every(([x, y]) => inP(P, x, y)))) continue; if (big.length < 14) big.push(q); ds.push(poly(q)); }
  return { ds, lines, inks };
}
const lumOf = (h) => (/^#[0-9a-f]{6}$/i.test(h ?? "") ? (0.3 * parseInt(h.slice(1, 3), 16) + 0.59 * parseInt(h.slice(3, 5), 16) + 0.11 * parseInt(h.slice(5, 7), 16)) / 255 : 1);
const mulM = (a, b) => [a[0] * b[0] + a[2] * b[1], a[1] * b[0] + a[3] * b[1], a[0] * b[2] + a[2] * b[3], a[1] * b[2] + a[3] * b[3], a[0] * b[4] + a[2] * b[5] + a[4], a[1] * b[4] + a[3] * b[5] + a[5]];
function matOf(t) {
  let M = [1, 0, 0, 1, 0, 0]; if (!t) return M;
  for (const [, f, v] of t.matchAll(/(\w+)\(([^)]*)\)/g)) { const a = (v.match(NUM) ?? []).map(Number), g = (a[0] ?? 0) * D2R, c = Math.cos(g), s = Math.sin(g);
    if (f === "matrix") M = mulM(M, a); else if (f === "translate") M = mulM(M, [1, 0, 0, 1, a[0], a[1] ?? 0]); else if (f === "scale") M = mulM(M, [a[0], 0, 0, a[1] ?? a[0], 0, 0]); else if (f === "rotate") M = mulM(mulM(mulM(M, [1, 0, 0, 1, a[1] ?? 0, a[2] ?? 0]), [c, s, -s, c, 0, 0]), [1, 0, 0, 1, -(a[1] ?? 0), -(a[2] ?? 0)]); }
  return M;
}
// path data -> polygons (absolute points; curves sampled)
function flatD(d) {
  const out = []; let q = null, x = 0, y = 0, sx = 0, sy = 0, px = 0, py = 0; const to = (X, Y) => { x = X; y = Y; q.push([x, y]); };
  const bez = (P) => { const L0 = Math.hypot(P[P.length - 1][0] - x, P[P.length - 1][1] - y), N = L0 > 60 ? 8 : L0 > 24 ? 5 : L0 > 9 ? 3 : 1, S = [[x, y], ...P]; for (let i = 1; i <= N; i++) { let R = S; const u = i / N; while (R.length > 1) R = R.slice(1).map((p, j) => L2(R[j], p, u)); q.push(R[0]); } [x, y] = P[P.length - 1]; };
  for (const m of d.matchAll(CMD)) { const c = m[1], C = c.toUpperCase(), r = c !== C, v = (C === "A" ? m[2].replace(/([01])[ ,]?([01])[ ,]?(?=-?[\d.]+[ ,-]*-?[\d.]*\s*$)/, "$1 $2 ") : m[2]).match(NUM)?.map(Number) ?? [], n0 = { M: 2, L: 2, T: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, A: 7, Z: 0 }[C];
    if (C === "Z") { x = sx; y = sy; continue; }
    for (let i = 0; i + n0 <= v.length; i += n0) { const ox = r ? x : 0, oy = r ? y : 0, e = [ox + v[i + n0 - 2], oy + v[i + n0 - 1]];
      if (C === "M" && i === 0) { q = [e]; out.push(q); [x, y] = e; sx = x; sy = y; continue; } if (!q) { q = [[x, y]]; out.push(q); }
      if (C === "H") to(ox + v[i], y); else if (C === "V") to(x, oy + v[i]); else if (C === "C") { px = ox + v[i + 2]; py = oy + v[i + 3]; bez([[ox + v[i], oy + v[i + 1]], [px, py], e]); } else if (C === "S") bez([[2 * x - px, 2 * y - py], [ox + v[i], oy + v[i + 1]], e]); else if (C === "Q") bez([[ox + v[i], oy + v[i + 1]], e]); else to(...e); } }
  return out;
}
// Douglas-Peucker
function thin(q, eps) {
  if (q.length < 4) return q; const keep = new Set([0, q.length - 1]), st = [[0, q.length - 1]];
  if (Math.hypot(q[0][0] - q[q.length - 1][0], q[0][1] - q[q.length - 1][1]) < 2 * eps) { let b = 0, f = 0; q.forEach((p, i) => { const l = Math.hypot(p[0] - q[0][0], p[1] - q[0][1]); if (l > f) { f = l; b = i; } }); keep.add(b); st.splice(0, 1, [0, b], [b, q.length - 1]); }
  while (st.length) { const [a, b] = st.pop(), dx = q[b][0] - q[a][0], dy = q[b][1] - q[a][1], l = Math.hypot(dx, dy) || 1e-6; let f = eps, g = -1; for (let i = a + 1; i < b; i++) { const e = Math.abs((q[i][0] - q[a][0]) * dy - (q[i][1] - q[a][1]) * dx) / l; if (e > f) { f = e; g = i; } } if (g > 0) { keep.add(g); st.push([a, g], [g, b]); } }
  return q.filter((_, i) => keep.has(i));
}
const pack = (svg) => svg.replace(/ d="([^"]+)"/g, (m, d) => ` d="${packD(d)}"`);

// ================================================================ the two persons
const SKIN = { skin: "#bab8d1", skinS: "#8f8cae", hollow: "#7f7aa2", cheek: "#a19dbf", nail: "#dcdcec" };
const base = { hip: 2.35, knee: 1.3, ankle: 0.22, hunch: 0, ua: 0.98, fa: 0.955, creature: false };
const mkFig = (owner, prop) => ({ owner, id: owner, fig: folkFigure({ owner, prop }) });
export const BOY = { ...mkFig("boy", { ...base, H: 5, head: 4.5, neck: 3.94, shoulder: 3.63, sw: 0.45, hw: 0.24, hand: 0.58, foot: 0.72, armW: 0.27, legW: 0.34, neckW: 0.26 }),
  hs: 0.98, face: { w: 0.8, chin: 1.04, jaw: 0.45 }, rz: 0.43, eye: { th: 27.5, w: 19.5, h: 0.056, y: 0.05, rise: 0.008 }, hem: 3.08,
  coat: [[0, 0.16, 0.15], [0.08, 0.3, 0.24], [0.2, 0.43, 0.32], [0.45, 0.48, 0.36], [0.9, 0.5, 0.38], [1.35, 0.53, 0.41], [1.75, 0.57, 0.45], [2.4, 0.64, 0.51], [3.08, 0.71, 0.57]],
  sleeve: { w: [0.34, 0.35, 0.35], to: 0.8 },
  colours: { ...SKIN, hair: "#1b1828", hairS: "#121020", hairL: "#4c4867", coat: "#563630", coatS: "#36232a", coatL: "#2a1a22", coatH: "#8a5534", scarf: "#8a86a2", scarfS: "#605c7c", scarfL: "#3c385a", horn: "#dcb878", hornS: "#94703f", trouser: "#46333c", trouserS: "#2f222e", boot: "#46323c", bootS: "#2c1f2c", bootL: "#74565a", sole: "#221823" } };
export const GIRL = { ...mkFig("girl", { ...base, H: 5, head: 4.52, neck: 3.94, shoulder: 3.6, sw: 0.44, hw: 0.22, hand: 0.565, foot: 0.66, armW: 0.27, legW: 0.3, neckW: 0.24 }),
  hs: 1.1, face: { w: 0.82, chin: 1.0, jaw: 0.45 }, rz: 0.43, eye: { th: 27.5, w: 18.5, h: 0.062, y: 0.04, rise: 0.01 }, hem: 2.66,
  coat: [[0, 0.16, 0.15], [0.08, 0.3, 0.24], [0.2, 0.43, 0.32], [0.45, 0.5, 0.36], [0.9, 0.59, 0.42], [1.35, 0.69, 0.5], [1.75, 0.76, 0.56], [2.2, 0.85, 0.63], [2.66, 0.92, 0.69]],
  skirt: [[1.9, 0.62, 0.46], [2.5, 0.8, 0.6], [3.0, 0.88, 0.66], [3.4, 0.91, 0.69]],
  sleeve: { w: [0.36, 0.42, 0.48], to: 0.88 },
  colours: { ...SKIN, hair: "#cfcddd", hairS: "#a19dba", hairL: "#7f7a9c", shine: "#f3f3fb", coat: "#6f6090", coatS: "#4d4270", coatL: "#3a3158", coatH: "#8b7bae", collar: "#6a5a8c", collarS: "#493e6a", petal: "#e6c3cf", pistil: "#d98a4a", button: "#8a7aac", buttonS: "#57497c", hornB: "#dcb878", hornBS: "#94703f", skirt: "#5c4e84", skirtS: "#41365f", skirtL: "#33294f", sprig: "#9a86c0", vein: "#8fbfd6" } };
const SNOW = { snow: "#e3ebf8", snowS: "#a8bde2", snowL: "#5b6fa8" }, SHADOW = "#141440";

// ================================================================ marks
// a form: one path (any number of same-turning polygons = their union); ink first, then the fills, so no line crosses a join. inner = svg clipped to it.
function form(ctx, d, fill, shade, inner = "", o = {}) {
  if (!d) return "";
  const { k, rim } = ctx, id = LB.uid("b"), w = o.w ?? inkOf(k), use = (x) => `<use href="#${id}" ${x}/>`, off = (o.off ?? 0.085) * k;
  let s = `<clipPath id="${id}c"><path id="${id}" d="${d}"/></clipPath>`;
  if (w > 0) { s += use(`fill="none" stroke="${o.ink ?? INK}" stroke-width="${r1(2 * w)}" stroke-linejoin="round"`); if (k >= 60 && !o.thin) s += use(`fill="none" stroke="${o.ink ?? INK}" stroke-width="${r1(1.7 * w)}" stroke-linejoin="round" transform="translate(${r1(0.42 * w)},${r1(0.5 * w)})"`); }
  s += `<g clip-path="url(#${id}c)">` + use(`fill="${shade ?? fill}"`);
  if (shade) s += use(`fill="${fill}" transform="translate(${r1(-off)},${r1(-off * 0.25)})"`);
  s += inner;
  if (rim && !o.noRim) { const m = LB.uid("m"), rw = (rim.w ?? 0.028) * k, X = sg(rim.side ?? 1); s += `<mask id="${m}" maskUnits="userSpaceOnUse" x="-4000" y="-4000" width="9000" height="9000"><rect x="-4000" y="-4000" width="9000" height="9000" fill="#fff"/>${use(`fill="#000" transform="translate(${r1(-X * rw)},${r1(rw * 0.35)})"`)}</mask><g mask="url(#${m})">${use(`fill="${rim.col}"`)}</g>`; }
  return s + "</g>";
}
const stroke = (d, col, w, op) => (d ? `<path d="${d}" fill="none" stroke="${col}" stroke-width="${r1(w)}" stroke-linecap="round" stroke-linejoin="round"${op ? ` opacity="${op}"` : ""}/>` : "");
const fillP = (d, col, op) => (d ? `<path d="${d}" fill="${col}"${op ? ` opacity="${op}"` : ""}/>` : "");
// a hand-cut tone patch (blob) round c
const blob = (c, rx, ry, seed, rot = 0, N = 9) => { const cs = Math.cos(rot * D2R), sn = Math.sin(rot * D2R); return smoothD(Array.from({ length: N }, (_, i) => { const a = i / N * 2 * PI, w = 1 + jit(seed + i * 3.1, 0.13), x = Math.cos(a) * rx * w, y = Math.sin(a) * ry * w; return [c[0] + x * cs - y * sn, c[1] + x * sn + y * cs]; }), true, 0.5); };
// a pile of snow lying on a line (left to right in screen): lumps on top, drips below; t = thickness px
function snowPile(ctx, line, t, seed, o = {}) {
  const c = ctx.c, seg = [0]; for (let i = 1; i < line.length; i++) seg.push(seg[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]));
  const T = seg[seg.length - 1]; if (T < 2 || t < 0.8) return "";
  const at = (u) => { const d = u * T; let i = 1; while (i < line.length - 1 && seg[i] < d) i++; const v = (d - seg[i - 1]) / ((seg[i] - seg[i - 1]) || 1), a = Math.atan2(line[i][1] - line[i - 1][1], line[i][0] - line[i - 1][0]); return [L2(line[i - 1], line[i], v), a]; };
  const N = Math.max(4, Math.round(T / (t * 1.4))), up = [], dn = [], lit = [];
  for (let i = 0; i <= N; i++) { const u = i / N, [p, a] = at(u), env = Math.min(1, Math.sin(PI * u) * 2.2 + 0.18), nx = Math.sin(a), ny = -Math.cos(a), h1 = t * env * (0.5 + 0.62 * hash(seed + i * 1.9)), h2 = t * env * (0.3 + 0.95 * Math.pow(hash(seed + i * 4.7), 1.3)) * (o.drip ?? 1);
    up.push([p[0] + nx * h1, p[1] + ny * h1]); dn.push([p[0] - nx * h2, p[1] - ny * h2]); lit.push([p[0] - nx * h2 * 0.42 + nx * t * 0.1, p[1] - ny * h2 * 0.42 + ny * t * 0.1]); }
  const w = Math.max(0.8, inkOf(ctx.k) * 0.62), d = smoothD(up.concat(dn.slice().reverse()), true, 0.62);
  return `<path d="${d}" fill="${c.snowS}" stroke="${c.snowL}" stroke-width="${r1(w * 2)}" stroke-linejoin="round" paint-order="stroke"/>` + fillP(smoothD(up.concat(lit.slice().reverse()), true, 0.62), c.snow);
}
// a snowflake clump: four or five petals (the painted sheet's little star flakes)
const flake = (p, r, seed) => { const N = 4 + (hash(seed * 1.7) > 0.5 ? 1 : 0), a0 = hash(seed) * 3, R = (i) => { const a = a0 + i / (N * 2) * 2 * PI, q = i % 2 ? r * 1.5 * (0.85 + 0.3 * hash(seed + i)) : r * 0.6; return [p[0] + Math.cos(a) * q, p[1] + Math.sin(a) * q]; }; return "M" + pt(R(0)) + Array.from({ length: N }, (_, i) => `Q${pt(R(2 * i + 1))} ${pt(R(2 * i + 2))}`).join("") + "z"; };
// a leaf-sprig drawn on a surface: P(u, v) -> screen; u along the stem 0..1, v sideways (hh)
const leafD = (a, b, w) => { const dx = b[0] - a[0], dy = b[1] - a[1], m = L2(a, b, 0.5); return `M${pt(a)}Q${pt([m[0] - dy * w, m[1] + dx * w])} ${pt(b)}Q${pt([m[0] + dy * w, m[1] - dx * w])} ${pt(a)}z`; };

// a sleeve / leg ribbon: axis through joints (px), widths at each joint, a rounded bend, a round top cap, a flat hand-cut end
function ribbon(axis, widths, o = {}) {
  const A = [], W = [], M = 7;
  if (axis.length === 3) { const [a, b, c] = axis, la = Math.hypot(b[0] - a[0], b[1] - a[1]), lc = Math.hypot(c[0] - b[0], c[1] - b[1]), q = 0.36, p0 = L2(b, a, Math.min(0.9, q * Math.min(la, lc) / (la || 1))), p1 = L2(b, c, Math.min(0.9, q * Math.min(la, lc) / (lc || 1)));
    A.push(a, L2(a, p0, 0.5)); W.push(widths[0], lerp(widths[0], widths[1], 0.4));
    for (let i = 0; i <= M; i++) { const u = i / M, x = L2(p0, b, u), y = L2(b, p1, u); A.push(L2(x, y, u)); W.push(lerp(lerp(widths[0], widths[1], 0.7), lerp(widths[1], widths[2], 0.3), u)); }
    A.push(L2(p1, c, 0.5), c); W.push(lerp(widths[1], widths[2], 0.65), widths[2]);
  } else axis.forEach((p, i) => { A.push(p); W.push(widths[i]); });
  const lf = [], rt = [];
  const dir = A.map((_, i) => { const a = A[Math.max(0, i - 1)], b = A[Math.min(A.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; });
  A.forEach((p, i) => { const [x, y] = dir[i], h = W[i] / 2; lf.push([p[0] - y * h, p[1] + x * h]); rt.push([p[0] + y * h, p[1] - x * h]); });
  const e = dir[dir.length - 1], end = A[A.length - 1], s0 = dir[0], h0 = W[0] / 2, sag = (o.sag ?? 0.12) * W[W.length - 1];
  const cap = o.cap === false ? [] : [-0.72, -0.38, 0, 0.38, 0.72].map((q) => { const a = q * PI / 1.55; return [A[0][0] - s0[0] * Math.cos(a) * h0 - s0[1] * -Math.sin(a) * h0, A[0][1] - s0[1] * Math.cos(a) * h0 + s0[0] * -Math.sin(a) * h0]; });
  const out = lf.concat([[end[0] + e[0] * sag, end[1] + e[1] * sag]], rt.reverse(), cap);
  const cum = [0]; for (let i = 1; i < A.length; i++) cum.push(cum[i - 1] + Math.hypot(A[i][0] - A[i - 1][0], A[i][1] - A[i - 1][1]));
  const T = cum[cum.length - 1] || 1;
  const at = (u, v) => { const d = u * T; let i = 1; while (i < A.length - 1 && cum[i] < d) i++; const f = clamp((d - cum[i - 1]) / ((cum[i] - cum[i - 1]) || 1)), p = L2(A[i - 1], A[i], f), D = L2(dir[i - 1], dir[i], f), h = lerp(W[i - 1], W[i], f) / 2; return [p[0] - D[1] * h * v, p[1] + D[0] * h * v]; };
  return { d: smoothD(ori(out), true, 0.42), at, T, dir: (u) => { const a = at(Math.max(0, u - 0.04), 0), b = at(Math.min(1, u + 0.04), 0); return Math.atan2(b[1] - a[1], b[0] - a[0]) / D2R; }, end, e };
}

// ================================================================ the hand: ONE silhouette (palm + four short lobes + thumb), every state continuous
// curl 0 (flat) .. 1 (closed fist), spread 0..1 (fan), side = which way the thumb points (+1 / -1), edge 0..1 (seen from its edge: the flat palm in profile). part "all" | "palm" (palm + thumb) | "fingers"
export function handShape(wr, ang, size, side = 1, o = {}) {
  const c = Math.cos(ang), s = Math.sin(ang), curl = clamp(o.curl ?? 0.12), sp = o.spread ?? 0, ed = 1 - 0.45 * clamp(o.edge ?? 0), P = (u, v) => [wr[0] + (c * u - s * v * side * ed) * size, wr[1] + (s * u + c * v * side * ed) * size];
  const palm = [[-0.07, -0.155], [0.1, -0.2], [0.34, -0.225], [0.52, -0.2], [0.56, 0], [0.51, 0.19], [0.32, 0.2], [0.1, 0.17], [-0.07, 0.145]].map(([u, v]) => P(u, v));
  const F = [[-0.158, 0.36, -1], [-0.055, 0.44, -0.33], [0.052, 0.43, 0.33], [0.152, 0.35, 1]].map(([v, l, f], i) => { const fold = (o.fingers?.[i] ?? curl), L = l * (1 - 0.6 * fold), a = f * (3 + 15 * sp) * D2R, b0 = [0.46, v]; return { a: P(b0[0], b0[1]), m: P(b0[0] + Math.cos(a) * L * 0.55, b0[1] + Math.sin(a) * L * 0.55), b: P(b0[0] + Math.cos(a) * L, b0[1] + Math.sin(a) * L - 0 * fold), w: 0.115 * size * (0.55 + 0.45 * ed), fold }; });
  const ta = lerp(38 + 14 * sp, 10, curl) * D2R, tl = lerp(0.36, 0.3, curl), t0 = [0.1, 0.12], thumb = [P(...t0), P(t0[0] + Math.cos(ta) * tl * 0.55, t0[1] + Math.sin(ta) * tl * 0.62), P(t0[0] + Math.cos(ta * 0.75) * tl, t0[1] + Math.sin(ta * 0.75) * tl)];
  return { palm, F, thumb, P, tw: 0.125 * size, tip: P(0.46 + 0.44 * (1 - 0.6 * curl), 0), grip: P(0.44, 0.03), centre: P(0.36, 0) };
}
export function drawHand(ctx, H, o = {}) {
  const { k } = ctx, c = ctx.c.hand ? { ...ctx.c, skin: ctx.c.hand, skinS: ctx.c.handS } : ctx.c, w = Math.max(1, inkOf(k) * 0.88), part = o.part ?? "all", lw = lineOf(k), fg = part !== "palm", pl = part !== "fingers";
  const fd = H.F.map((f) => `M${pt(f.a)}Q${pt(f.m)} ${pt(f.b)}`).join(""), td = `M${pt(H.thumb[0])}Q${pt(H.thumb[1])} ${pt(H.thumb[2])}`, pd = smoothD(H.palm, true, 0.5), fw = H.F[0].w;
  const cap = (d, col, x) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${r1(x)}" stroke-linecap="round" stroke-linejoin="round"/>`;
  let s = "";
  if (pl) s += cap(td, INK, H.tw + 2 * w); if (fg) s += cap(fd, INK, fw + 2 * w); if (pl) s += `<path d="${pd}" fill="${INK}" stroke="${INK}" stroke-width="${r1(2 * w)}" stroke-linejoin="round"/>`;
  if (fg) s += cap(fd, c.skin, fw); if (pl) s += fillP(pd, c.skin) + cap(td, c.skin, H.tw);
  if (k < 34) return s;
  // blue fingertips, the shaded side, the finger seams and the thumb crease
  if (fg) { s += H.F.map((f, i) => (f.fold < 0.75 ? `<circle cx="${r1(f.b[0])}" cy="${r1(f.b[1])}" r="${r1(fw * 0.4)}" fill="${c.vein}" opacity=".55"/>` : "")).join(""); s += stroke(H.F.slice(0, 3).map((f, i) => { const g = H.F[i + 1]; return `M${pt(L2(L2(f.a, f.b, 0.3), L2(g.a, g.b, 0.3), 0.5))}L${pt(L2(L2(f.a, f.b, 0.86), L2(g.a, g.b, 0.86), 0.5))}`; }).join(""), c.skinS, lw * 1.25); }
  if (pl) s += stroke(`M${pt(H.P(0.02, -0.12))}Q${pt(H.P(0.2, -0.17))} ${pt(H.P(0.38, -0.16))}`, c.skinS, lw * 2.2, 0.55) + stroke(`M${pt(H.P(0.16, 0.1))}Q${pt(H.P(0.28, 0.07))} ${pt(H.P(0.38, 0.09))}`, c.skinS, lw * 1.3);
  if (o.nails && fg && k > 150) s += H.F.map((f) => (f.fold < 0.5 ? `<circle cx="${r1(L2(f.m, f.b, 0.9)[0])}" cy="${r1(L2(f.m, f.b, 0.9)[1])}" r="${r1(fw * 0.26)}" fill="${c.nail}" stroke="${c.skinS}" stroke-width="${r1(lw * 0.7)}"/>` : "")).join("");
  if (ctx.frost > 0.02 && k > 70 && o.frost !== false && pl) s += frost([{ x: H.P(-0.02, 0.02)[0], y: H.P(-0.02, 0.02)[1], ang: Math.atan2(H.P(0.5, 0)[1] - H.P(0, 0)[1], H.P(0.5, 0)[0] - H.P(0, 0)[0]) / D2R, h: 0.5 * H.tw / 0.125 }], ctx.frost, { seed: 5, w: 0.8, full: 0.4, spread: 40, lod: k > 160 ? 1 : 0, col: c.frost, colS: c.frostS });
  return s;
}

// ================================================================ the arm: sleeve (its own cloth, snow, ferns) + hand
function armSvg(ctx, S) {
  const { R, k, c, who, pose } = ctx, sh = P2(R.P["shoulder" + S]), el = P2(R.P["elbow" + S]), wr = P2(R.P["wrist" + S]), h = pose.hands?.[S] ?? {}, SL = who.sleeve, isBoy = who === BOY;
  const end = L2(el, wr, SL.to), cf = ctx.cuffOnly, rb = cf != null ? ribbon([L2(el, wr, cf), L2(el, wr, (cf + SL.to) / 2), end], [SL.w[1] * k, lerp(SL.w[1], SL.w[2], 0.6) * k, SL.w[2] * k], { cap: false }) : ribbon([sh, el, end], SL.w.map((v) => v * k)), H = ctx.hand[S], layer = h.wrap;
  // bare wrist, then the hand, then the sleeve over both
  const wa = L2(el, wr, SL.to - 0.12), wd = `M${pt(wa)}L${pt(wr)}`, ww = 0.17 * k, iw = inkOf(k);
  let s = `<path d="${wd}" stroke="${INK}" stroke-width="${r1(ww + 1.8 * iw)}" fill="none" stroke-linecap="round"/>` + drawHand(ctx, H, { part: layer ? "palm" : "all", nails: h.nails }) + `<path d="${wd}" stroke="${c.skinS}" stroke-width="${r1(ww)}" fill="none"/><path d="M${pt(L2(wa, wr, 0.4))}L${pt(wr)}" stroke="${c.skin}" stroke-width="${r1(ww * 0.86)}" fill="none" stroke-linecap="round"/>`;
  let inn = "";
  if (k >= 45) {
    if (isBoy) inn += weave(ctx, rb, 5, 0.115); else inn += damask(ctx, rb);
    // a soft fold at the elbow, the seam along the sleeve
    if (cf == null) inn += stroke(`M${pt(rb.at(0.5, 0.95))}Q${pt(rb.at(0.55, 0.2))} ${pt(rb.at(0.5, -0.25))}M${pt(rb.at(0.6, 0.95))}Q${pt(rb.at(0.63, 0.5))} ${pt(rb.at(0.6, 0.2))}`, c.coatL, lineOf(k) * 1.5, 0.75);
  }
  const root = (u, v) => { const p = rb.at(u, v); return p; }, ang = rb.dir(0.94) + 180;
  if (ctx.frost > 0.02 && k >= 26) inn += frost([[-0.62, 0.3, 9], [-0.05, 0.5, 0], [0.52, 0.36, -8], [0.86, 0.2, -12]].map(([v, h2, da], i) => { const p = root(0.995, v); return { x: p[0], y: p[1], ang: ang + da, h: h2 * k * (isBoy ? 0.95 : 1.1), delay: 0.06 * i }; }), ctx.frost, { seed: S === "L" ? 11 : 17, full: 0.36, lod: k > 420 ? 2 : k > 60 ? 1 : 0, col: c.frost, colS: c.frostS });
  if (k >= 45) inn += stroke(`M${pt(rb.at(0.955, -1))}Q${pt([rb.at(0.955, 0)[0] + rb.e[0] * 0.05 * k, rb.at(0.955, 0)[1] + rb.e[1] * 0.05 * k])} ${pt(rb.at(0.955, 1))}`, c.coatL, lineOf(k), 0.6);
  s += form(ctx, rb.d, c.coat, c.coatS, inn, { seed: S === "L" ? 3 : 4 });
  // snow: a cap on the shoulder, a little on the forearm (only while the arm hangs)
  if (ctx.snow && k >= 24 && cf == null) {
    const nk = P2(R.torso.neck), out = Math.abs(sh[0] - nk[0]) > 0.1 * k ? sg(sh[0] - nk[0]) : 0, r = 0.165 * k, flat = clamp(1 - Math.abs(ctx.at.rot ?? 0) / 50);
    if (flat > 0.05) { const arc = (a0, a1) => Array.from({ length: 6 }, (_, i) => { const a = lerp(a0, a1, i / 5) * D2R; return [sh[0] + Math.cos(a) * r, sh[1] + Math.sin(a) * r]; });
      const ln = out > 0 ? [[lerp(nk[0], sh[0], 0.52), sh[1] - 0.2 * k], ...arc(-96, -8)] : out < 0 ? [...arc(-172, -84), [lerp(nk[0], sh[0], 0.52), sh[1] - 0.2 * k]] : arc(-165, -15);
      s += snowPile(ctx, ln, 0.066 * k * flat, S === "L" ? 21 : 27, { drip: 1.15 }); }
    const down = clamp((Math.cos(Math.atan2(end[0] - el[0], end[1] - el[1])) - 0.75) / 0.2) * clamp(((el[1] - sh[1]) / k - 0.6) / 0.25); if (down > 0.05 && k >= 60) { const v = out >= 0 ? -0.92 : 0.92, ln = [0.5, 0.56, 0.63, 0.7].map((u) => rb.at(u, v)); s += snowPile(ctx, v < 0 ? ln : ln.slice().reverse(), 0.032 * k * down, 33, { drip: 1.7 }); }
  }
  return s;
}
// herringbone rows on a sleeve (V rows along the axis); damask leaves on the girl's
function weave(ctx, rb, cols, step) {
  const { k, c } = ctx, N = Math.max(4, Math.round(rb.T / (Math.max(step * k, 8)))); let d = "", hi = "";
  for (let i = 0; i < N; i++) { d += `M${pt(rb.at((i + 0.3) / N, -1))}`; for (let j = 0; j < cols; j++) { const v0 = -1 + 2 * j / cols, v1 = v0 + 2 / cols, m = (v0 + v1) / 2, u = (i + 0.3) / N, dv = 0.55 / N; d += `L${pt(rb.at(Math.min(1, u + dv), m))} ${pt(rb.at(u, v1))}`; if (hash(i * 3.3 + j * 7.7) > 0.82) hi += `M${pt(rb.at(u + dv * 0.5, v0 + 0.05))}L${pt(rb.at(Math.min(1, u + dv * 1.4), m))}`; } }
  return stroke(d, c.coatL, lineOf(k) * 1.05, 0.7) + stroke(hi, c.coatH, lineOf(k) * 1.2, 0.8);
}
function damask(ctx, rb) {
  const { k, c } = ctx; let d = "", N = 6;
  for (let i = 0; i < N; i++) for (const v of [-0.5, 0.4]) { const u = (i + 0.35 + (v > 0 ? 0.3 : 0)) / N, a = rb.at(u, v), b = rb.at(Math.min(1, u + 0.085), v + 0.22), b2 = rb.at(Math.min(1, u + 0.085), v - 0.22); d += leafD(a, b, 0.24) + leafD(a, b2, 0.24); }
  return fillP(d, c.coatH, 0.42);
}

// ================================================================ surfaces round the body: rings along neck -> pelvis -> knees -> ankles
function bodyRings(ctx, table) {
  const { J, T, at, Y, k } = ctx, mid = (a, b) => mul(add(a, b), 0.5), lx = mv(T.Rl, [1, 0, 0]), ux = mv(T.Ru, [1, 0, 0]);
  const kn0 = mid(J.kneeL, J.kneeR), an0 = mid(J.ankleL, J.ankleR), down = mv(T.Rl, [0, -1, 0]), kd = unit(sub(kn0, J.pelvis)), bent = smooth((Math.acos(clamp(kd[0] * down[0] + kd[1] * down[1] + kd[2] * down[2], -1, 1)) / D2R - 18) / 25), drop = (q) => add(J.pelvis, mul(down, len(sub(q, J.pelvis)))), kn = add(mul(drop(kn0), 1 - bent), mul(kn0, bent)), an = add(mul(drop(an0), 1 - bent), mul(an0, bent)),   // walking: the coat hangs straight; sitting: it follows the thighs
    low = add(an, mul(unit(sub(an, kn)), 0.8));
  const Q = [J.neck, J.chest, J.waist, J.pelvis, kn, an, low], cum = [0]; for (let i = 1; i < Q.length; i++) cum.push(cum[i - 1] + len(sub(Q[i], Q[i - 1])));
  const raw = (s) => { if (s < 0) return add(Q[0], mul(unit(sub(Q[0], Q[1])), -s)); let i = 1; while (i < Q.length - 1 && cum[i] < s) i++; const v = (s - cum[i - 1]) / ((cum[i] - cum[i - 1]) || 1); return add(Q[i - 1], mul(sub(Q[i], Q[i - 1]), v)); };
  const soft = (s) => { const r = Math.min(0.22, Math.max(0, s)); let p = [0, 0, 0]; for (const [d, w] of [[-r, 0.25], [0, 0.5], [r, 0.25]]) p = add(p, mul(raw(s + d), w)); return p; };
  const hipS = cum[3], spreadAt = (s) => { const u = clamp((s - hipS) / 1.05), v = clamp((s - hipS - 1.05) / 1.05), pick = (n0, i) => (Math.abs(J[n0 + "L"][i] - J[n0 + "R"][i])) / 2; return [lerp(lerp(0, pick("knee", 0), u), pick("ankle", 0), v), lerp(lerp(0, pick("knee", 2), u), pick("ankle", 2), v)]; };
  const ring = (s) => {
    let i = 1; while (i < table.length - 1 && table[i][0] < s) i++; const A = table[i - 1], B = table[i], v = clamp((s - A[0]) / (B[0] - A[0])); let W = lerp(A[1], B[1], v), D = lerp(A[2], B[2], v);
    const c = soft(s), t = unit(sub(soft(s + 0.12), soft(Math.max(0, s - 0.12)))), w = clamp((s - 1.0) / 0.6), X = unit(add(mul(ux, 1 - w), mul(lx, w))), Z = unit([t[1] * X[2] - t[2] * X[1], t[2] * X[0] - t[0] * X[2], t[0] * X[1] - t[1] * X[0]]);
    const tk = (ctx.st.tuck ?? 0) * smooth((s - 0.9) / 1.3); W *= 1 - 0.36 * tk; D *= 1 - 0.3 * tk;   // lying: the cloth falls in round the legs
    const [sx, sz] = spreadAt(s), standing = Math.abs(t[1]); W = Math.max(W, sx + 0.27); D = Math.max(D, lerp(0.34, sz + 0.3, standing));
    const sway = (ctx.st.sway ?? 0) * clamp((s - 1.2) / 2);
    return { c: sway ? add(c, mul(lx, sway * sg(Math.cos(Y * D2R)))) : c, X, Z, W, D };
  };
  const cy = Math.cos(Y * D2R), sy = Math.sin(Y * D2R), dep = (q) => -q[0] * sy + q[2] * cy;
  const pr = (p) => { const q = project(p, at, Y, J.pelvis); return [q[0], q[1]]; }, cache = new Map(), get = (s) => { const q = Math.round(s * 500); if (!cache.has(q)) cache.set(q, ring(q / 500)); return cache.get(q); };
  const face = (s) => { const g = get(s), a = dep(g.X) / g.W, b = dep(g.Z) / g.D; return { f: Math.atan2(a, b) / D2R, m: Math.hypot(a * g.W, b * g.D) }; };
  const pos = (ph, s, grow = 0) => { const g = get(s), a = ph * D2R; return pr(add(g.c, add(mul(g.X, (g.W + grow) * Math.sin(a)), mul(g.Z, (g.D + grow) * Math.cos(a))))); };
  const vis = (ph, s) => Math.cos((ph - face(s).f) * D2R);                                              // > 0 = toward the camera
  const cl = (ph, s, lim = 88) => { const f = face(s).f, d = wrap(ph - f); return f + clamp(d, -lim, lim); };
  const skin = (list, grow = 0) => { let d = ""; const samp = (s) => Array.from({ length: 15 }, (_, i) => pos(i * 24, s, grow)); let prev = samp(list[0]); for (let i = 1; i < list.length; i++) { const cur = samp(list[i]); d += poly(ori(hull(prev.concat(cur)))); prev = cur; } return d; };
  return { pos, vis, cl, face, skin, get };
}
// a polygon on the surface, given as [phi, s] corners: clamped to the visible side; "" when it is all behind
function patchOn(B, pts, o = {}) { if (!pts.some(([p, s]) => B.vis(p, s) > 0.02)) return ""; const q = pts.map(([p, s]) => B.pos(B.cl(p, s), s, o.grow ?? 0)); return o.smooth ? smoothD(q, true, o.smooth) : poly(q); }

function coatSvg(ctx) {
  const { who, k, c, B, st } = ctx, isBoy = who === BOY, hem = who.hem, lw = lineOf(k), list = (st.tuck ? [0, 0.08, 0.2, 0.32, 0.45, 0.6, 0.75, 0.9, 1.05, 1.2, 1.35, 1.46, 1.57, 1.66, 1.75, 1.9, 2.02] : [0, 0.08, 0.2, 0.45, 0.9, 1.35, 1.57, 1.75, 2.05, 2.4, hem]).filter((s) => s <= hem);
  const d = B.skin(list); let inn = "", over = "";
  const seam = (ph, s0, s1) => { let p = "", on = false; for (let i = 0; i <= 8; i++) { const s = lerp(s0, s1, i / 8); if (B.vis(ph, s) > 0.05) { p += (on ? "L" : "M") + pt(B.pos(ph, s)); on = true; } else on = false; } return p; };
  const strip = (a, b, s0, s1) => { const L = []; for (let i = 0; i <= 5; i++) { const s = lerp(s0, s1, i / 5); L.push([a, s]); } for (let i = 5; i >= 0; i--) { const s = lerp(s0, s1, i / 5); L.push([b, s]); } return patchOn(B, L); };
  // hand-cut tone patches: worn lighter cloth, darker folds (always inside the coat)
  if (k >= 30) { for (const [a, b, s0, s1] of isBoy ? [[-62, -40, 0.7, hem], [44, 60, 1.1, hem], [128, 150, 0.5, hem], [-150, -128, 0.9, hem]] : [[-58, -36, 0.9, hem], [26, 48, 0.8, hem], [100, 122, 0.6, hem], [-140, -118, 0.6, hem], [170, 192, 0.8, hem]]) inn += fillP(strip(a, b, s0, s1), c.coatS, 0.5);
    for (const [ph, s, r] of isBoy ? [[-25, 1.1, 0.3], [70, 0.9, 0.26], [160, 1.3, 0.34], [-110, 1.7, 0.3], [30, 2.2, 0.28]] : [[-22, 1.2, 0.3], [62, 1.5, 0.32], [165, 1.4, 0.36], [-115, 1.6, 0.3]]) if (B.vis(ph, s) > 0.2) inn += fillP(blob(B.pos(ph, s), r * k * B.vis(ph, s), r * 1.7 * k, ph), c.coatH, 0.2); }
  if (k >= 45) {
    if (isBoy) {   // herringbone: V rows round the coat, columns every 15 deg
      const step = Math.max(0.105, 9 / k), dp = 15; let v = "", hi = "";
      for (let s = 0.34, i = 0; s < hem - 0.02; s += step, i++) { const f0 = Math.ceil((B.face(s).f - 84) / dp) * dp; for (let ph = f0, n0 = 0; ph + dp < f0 + 172; ph += dp, n0++) { const p = B.pos(ph, s), q = B.pos(ph + dp / 2, s + step * 0.62), r = B.pos(ph + dp, s); v += `${n0 ? "" : "M" + pt(p)}L${pt(q)} ${pt(r)}`; if (hash(ph * 1.7 + i * 5.1) > 0.86) hi += `M${pt(L2(p, q, 0.15))}L${pt(q)}`; } }
      inn += stroke(v, c.coatL, lw * 1.05, 0.72) + stroke(hi, c.coatH, lw * 1.3, 0.85);
    } else {       // tone-on-tone leaves
      let v = ""; for (let ph = -180; ph < 180; ph += 20) for (let s = 0.55 + ((ph / 20) % 2 ? 0.14 : 0), i = 0; s < hem - 0.1; s += 0.43, i++) { if (B.vis(ph, s) < 0.25) continue; const a = B.pos(ph, s + 0.12); v += leafD(a, B.pos(ph - 6, s - 0.02), 0.3) + leafD(a, B.pos(ph + 6, s - 0.02), 0.3) + leafD(a, B.pos(ph, s - 0.09), 0.24); }
      inn += fillP(v, c.coatH, 0.42);
    }
    inn += stroke((isBoy ? [-34, 48, 92, -92, 140, -140, 180] : [-46, 46, 88, -88, 135, -135]).map((p) => seam(p, 0.3, hem)).join(""), c.coatL, lw * 1.5, 0.8);
  }
  // the opening: a dark edge down the front with its stitched band
  const op = isBoy ? 13 : 0; inn += stroke(seam(op, 0.05, hem), INK, Math.max(0.9, inkOf(k) * 0.72)); if (!isBoy && k >= 45) inn += stroke(seam(-15, 0.2, hem) + seam(15, 0.2, hem), c.coatL, lw * 1.4) ; if (isBoy && k >= 45) inn += stroke(seam(4, 0.2, hem), c.coatL, lw * 1.2, 0.8);
  if (isBoy && k >= 30) for (const sd of [-1, 1]) {   // patch pockets with flaps
    const a = sd * 27, b = sd * 60, bag = [[a, 1.63], [a, 2.24], [a + sd * 3, 2.32], [b - sd * 3, 2.34], [b, 2.26], [b, 1.63]], flap = [[a - sd * 1.5, 1.58], [a - sd * 1.5, 1.82], [a + sd * 7, 1.9], [b - sd * 7, 1.9], [b + sd * 1.5, 1.82], [b + sd * 1.5, 1.58]];
    const bd = patchOn(B, bag, { smooth: 0.3 }), fd = patchOn(B, flap, { smooth: 0.3 }); if (B.vis((a + b) / 2, 1.8) < 0.12) continue;
    inn += `<path d="${bd}" fill="none" stroke="${INK}" stroke-width="${r1(lw * 1.9)}"/><path d="${fd}" fill="${c.coat}" stroke="${INK}" stroke-width="${r1(lw * 2.1)}" stroke-linejoin="round"/>` + stroke(poly([[a, 1.86], [(a + b) / 2, 1.95], [b, 1.86]].map(([p, s]) => B.pos(B.cl(p, s), s)), false), c.coatH, lw, 0.7);
    if (ctx.snow && k >= 60) over += snowPile(ctx, (sd * Math.cos(ctx.Y * D2R) > 0 ? [a, (a + b) / 2, b] : [b, (a + b) / 2, a]).map((p) => B.pos(B.cl(p, 1.58), 1.58)), 0.03 * k * clamp(B.vis((a + b) / 2, 1.58) * 2), 41 + sd, { drip: 1.4 });
  }
  // frost ferns climb from the hem: each has its own place round the coat
  if (ctx.frost > 0.02 && k >= 22) { const F = [], hF = isBoy ? 0.62 : 0.68; for (let i = 0; i < 18; i++) { const ph = -180 + i * 20 + jit(i * 3.1 + (isBoy ? 0 : 50), 4), v = B.vis(ph, hem); if (v < 0.06) continue; const p = B.pos(ph, hem), q = B.pos(ph, hem - 0.4), tall = i % 3 === 1 ? 1 : i % 3 === 0 ? 0.56 : 0.76; F.push({ x: p[0], y: p[1], ang: Math.atan2(q[1] - p[1], q[0] - p[0]) / D2R + jit(i * 7.7, 4), h: Math.max(4, hF * tall * Math.hypot(q[0] - p[0], q[1] - p[1]) / 0.4), delay: 0.2 * hash(i * 2.3) }); if (i % 2 && k > 90) { const e = B.pos(ph + 10, hem), g = B.pos(ph + 10, hem - 0.2); F.push({ x: e[0], y: e[1], ang: Math.atan2(g[1] - e[1], g[0] - e[0]) / D2R, h: 0.17 * k, delay: 0.3 }); } }
    inn += frost(F, ctx.frost, { seed: isBoy ? 3 : 8, full: 0.33, lod: k > 480 ? 2 : k > 55 ? 1 : 0, col: c.frost, colS: c.frostS }); }
  if (ctx.snow && k >= 60) { let f = ""; for (let i = 0; i < 16; i++) { const ph = -180 + 360 * hash(i * 1.37 + 3), s = 0.4 + 1.7 * hash(i * 2.9 + 1); if (B.vis(ph, s) > 0.2) f += flake(B.pos(ph, s), (0.016 + 0.018 * hash(i)) * k, i); } inn += fillP(f, c.snow); }
  let out = form(ctx, d, c.coat, c.coatS, inn, { off: 0.1, seed: isBoy ? 1 : 2 });
  // fastenings stand on the cloth
  if (isBoy) for (const s of [0.5, 0.95, 1.4, 1.86]) toggle(s); else for (const s of [0.78, 1.22, 1.68]) { const v = B.vis(0, s); if (v > 0.08) { const p = B.pos(0, s, 0.02), r = 0.075 * k; out += `<ellipse cx="${r1(p[0])}" cy="${r1(p[1])}" rx="${r1(r * v)}" ry="${r1(r)}" fill="${s > 1.6 ? c.hornB : c.button}" stroke="${INK}" stroke-width="${r1(inkOf(k) * 0.9)}"/>`; if (k >= 60) out += `<path d="M${pt([p[0] - r * 0.6 * v, p[1] + r * 0.15])}Q${pt([p[0], p[1] + r * 0.95])} ${pt([p[0] + r * 0.62 * v, p[1] + r * 0.1])}" fill="none" stroke="${s > 1.6 ? c.hornBS : c.buttonS}" stroke-width="${r1(lw * 2)}" stroke-linecap="round"/><path d="M${pt([p[0] - r * 0.4 * v, p[1] - r * 0.45])}L${pt([p[0] + r * 0.05 * v, p[1] - r * 0.55])}" stroke="${c.petal}" stroke-width="${r1(lw * 1.4)}" stroke-linecap="round" opacity=".7"/>`; } }
  function toggle(s) {
    const v = B.vis(op, s); if (v < 0.1) return; const q = (u, y) => { const a = B.pos(op, s, 0.02), b = B.pos(B.cl(op + u * 100, s), s, 0.02); return [b[0], (a[1] + b[1]) / 2 + y * k]; }, iw = inkOf(k);
    const loop = poly([q(-0.21, -0.022), q(0.02, -0.03), q(0.07, 0), q(0.02, 0.03), q(-0.21, 0.022)]);
    out += `<path d="${loop}" fill="${c.hornS}" stroke="${INK}" stroke-width="${r1(iw * 1.5)}" stroke-linejoin="round" paint-order="stroke"/>`; if (k >= 50) out += stroke(`M${pt(q(-0.19, 0))}L${pt(q(0.02, 0))}`, INK, lw * 1.2, 0.8);
    const hn = `M${pt(q(0.045, -0.052))}Q${pt(q(0.115, -0.05))} ${pt(q(0.12, 0.004))}Q${pt(q(0.115, 0.055))} ${pt(q(0.04, 0.052))}`; out += stroke(hn, INK, 0.052 * k + 1.7 * iw) + stroke(hn, c.hornS, 0.052 * k) + stroke(hn, c.horn, 0.026 * k);
  }
  return out + over;
}
function skirtSvg(ctx) {
  const { who, k, c } = ctx, B = ctx.BS, hem = 3.4, d = B.skin(ctx.pose.sits ? [2.44, 2.6, 2.8, 3.1, hem] : [1.95, 2.4, 2.8, 3.1, hem]), lw = lineOf(k); let inn = "", pl = "", ln = "", sp = "";
  for (let ph = -180; ph < 180; ph += 18) { const m = ph + 9; if (B.vis(m, 3) < 0) continue; pl += patchOn(B, [[ph + 11, 2.4], [ph + 11, hem + 0.05], [ph + 18, hem + 0.05], [ph + 18, 2.4]]); if (B.vis(ph, 3) > 0.03) ln += ctx.pose.sits ? `M${[2.46, 2.6, 2.72, 2.95, hem].map((v) => pt(B.pos(ph, v))).join("L")}` : `M${pt(B.pos(ph, 2.4))}L${pt(B.pos(ph, hem))}`;
    const q = ph + 5.5; if (k >= 55 && B.vis(q, 3) > 0.15) { const P = (u, v) => B.pos(q + v * 60, hem - 0.05 - u * 0.62); sp += leafD(P(0.86, 0), P(1.02, 0), 0.5); for (let i = 0; i < 4; i++) { const u = 0.1 + i * 0.19, r = 0.052 - i * 0.008; sp += leafD(P(u, 0), P(u + 0.15, r), 0.32) + leafD(P(u, 0), P(u + 0.15, -r), 0.32); } sp += `M${pt(P(0, -0.004))}L${pt(P(0.86, 0))}L${pt(P(0, 0.006))}z`; } }
  if (ctx.pose.sits) { const f = B.face(2.9).f, q = [-70, -35, 0, 35, 70]; inn += fillP(smoothD(q.map((a) => B.pos(f + a, 2.45)).concat(q.slice().reverse().map((a) => B.pos(f + a, 2.74 + 0.05 * Math.cos(a * 5 * D2R)))), true, 0.4), c.sprig, 0.35); }
  inn += fillP(pl, c.skirtS) + fillP(sp, c.sprig, 0.92) + stroke(ln, INK, lw * 1.6, 0.85);
  if (k >= 45) { const h = []; for (let i = 0; i <= 12; i++) { const f = B.face(3.3).f; h.push(B.pos(f - 86 + i * 14.3, 3.33)); } inn += stroke(poly(h, false), c.skirtL, lw * 1.1, 0.8); }
  return form(ctx, d, c.skirt, c.skirtS, inn, { off: 0.07, seed: 6 });
}

// ================================================================ legs: buttoned boots with knitted trouser cuffs | bare blue feet
function legSvg(ctx, S) {
  const { R, J, k, c, who, Y } = ctx, isBoy = who === BOY, P = who.fig.P, F = P.foot, pr = (p) => { const q = project(p, ctx.at, Y, J.pelvis); return [q[0], q[1]]; };
  const kn = P2(R.P["knee" + S]), an = P2(R.P["ankle" + S]), hp = P2(R.P["hip" + S]), heel = J["heel" + S], ball = J["ball" + S], toe = J["toe" + S], ank = J["ankle" + S];
  const fw = unit(sub(toe, heel)), up0 = sub(ank, heel), upv = unit(sub(up0, mul(fw, up0[0] * fw[0] + up0[1] * fw[1] + up0[2] * fw[2]))), sd = unit([fw[1] * upv[2] - fw[2] * upv[1], fw[2] * upv[0] - fw[0] * upv[2], fw[0] * upv[1] - fw[1] * upv[0]]);
  const at3 = (b, a, u, w) => add(add(add(b, mul(fw, a)), mul(upv, u)), mul(sd, w)), lw = lineOf(k), cy = Math.cos(Y * D2R), front = 1;
  const iw = inkOf(k); let s = "";
  const block = (rows) => poly(ori(hull(rows.flatMap(([b, a, u, w]) => [pr(at3(b, a, u, w)), pr(at3(b, a, u, -w))]))));
  if (isBoy) {
    const g = 0.03, body = [[heel, -0.05, 0, 0.12], [heel, -0.06, 0.12, 0.12], [ank, -0.14, 0.05, 0.12], [ank, 0.16, 0.04, 0.12], [ball, -0.08, 0.17, 0.15], [ball, 0.08, 0.13, 0.16], [toe, 0.02, 0.09, 0.12], [toe, 0.05, 0.02, 0.12], [ball, 0.05, 0, 0.17]].map(([b, a, u, w]) => [b, a, u + g, w]);
    const shaft = ribbon([L2(kn, an, 0.52), L2(kn, an, 0.8), an], [0.37 * k, 0.35 * k, 0.32 * k], { cap: false, sag: 0.1 }), cuff = ribbon([L2(kn, an, 0.14), L2(kn, an, 0.36), L2(kn, an, 0.57)], [0.38 * k, 0.42 * k, 0.41 * k], { cap: false }), leg = ribbon([hp, kn, L2(kn, an, 0.4)], [0.42 * k, 0.38 * k, 0.38 * k]);
    s += form(ctx, leg.d, c.trouser, c.trouserS, "", { seed: 5 });
    let foot = "";
    const sole = block([[heel, -0.07, 0, 0.13], [heel, -0.07, 0.04, 0.13], [ball, 0.02, 0, 0.175], [ball, 0.02, 0.04, 0.175], [toe, 0.06, 0, 0.125], [toe, 0.06, 0.04, 0.125]]);
    // boot = shaft + foot as one form, then the sole under it
    let inn = "";
    if (k >= 40) { const cap = [-1, -0.5, 0, 0.5, 1].map((w) => pr(at3(ball, 0.0, 0.17 - 0.05 * Math.abs(w), 0.17 * w))); inn += stroke(smoothD(cap, false, 0.4), c.bootL, lw * 1.6, 0.8); const ins = [-1, -0.5, 0, 0.5, 1].map((w) => pr(at3(ank, 0.12 - 0.12 * Math.abs(w), 0.06, 0.14 * w))); inn += stroke(smoothD(ins, false, 0.4), INK, lw * 1.5, 0.8);
      inn += fillP(blob(shaft.at(0.4, -0.35), 0.07 * k, 0.2 * k, 9), c.bootL, 0.35) + stroke(`M${pt(shaft.at(0.08, -1))}L${pt(shaft.at(0.08, 1))}`, c.bootL, lw * 1.3, 0.8); }
    s += form(ctx, shaft.d + block(body), c.boot, c.bootS, inn, { seed: 7, off: 0.06 }) + form(ctx, sole, c.sole, null, "", { noRim: true, thin: true });
    // the buttons run down the front of the shaft; a tied lace at the ankle
    const vb = Math.sin(((ctx.legTurn ?? 0) + Y) * D2R), see = cy + 0.25; if (see > 0 && k >= 40) for (const u of [0.32, 0.56, 0.8]) { const p = shaft.at(u, -vb * 0.72 * sg(1)), q = shaft.at(u, vb * 0.72), P0 = Math.abs(vb) < 1e-6 ? p : (q[0] - shaft.at(u, 0)[0]) * vb >= 0 ? q : p, r = 0.036 * k; s += `<ellipse cx="${r1(P0[0])}" cy="${r1(P0[1])}" rx="${r1(r * clamp(0.35 + 0.65 * cy, 0.35, 1))}" ry="${r1(r)}" fill="${c.horn}" stroke="${INK}" stroke-width="${r1(iw * 0.8)}"/>` + (k > 90 ? `<circle cx="${r1(P0[0])}" cy="${r1(P0[1])}" r="${r1(r * 0.3)}" fill="${c.hornS}"/>` : ""); }
    if (see > 0.2 && k >= 60) { const p = pr(at3(ank, 0.2, 0.05, 0)); s += stroke(`M${pt(p)}q${r1(-0.09 * k)},${r1(-0.05 * k)} ${r1(-0.1 * k)},${r1(0.012 * k)}t${r1(0.1 * k)},${r1(-0.012 * k)}q${r1(0.09 * k)},${r1(-0.05 * k)} ${r1(0.1 * k)},${r1(0.012 * k)}t${r1(-0.1 * k)},${r1(-0.012 * k)}`, c.horn, lw * 1.5); }
    let ribs = ""; if (k >= 45) for (let v = -0.8; v < 0.9; v += 0.27) ribs += `M${pt(cuff.at(0.12, v))}L${pt(cuff.at(0.94, v))}`;
    s += form(ctx, cuff.d, c.trouser, c.trouserS, stroke(ribs, c.trouserS, lw * 2) + stroke(`M${pt(cuff.at(0.9, -1))}L${pt(cuff.at(0.9, 1))}`, c.sole, lw * 1.4), { seed: 8 });
    if (ctx.snow && k >= 60) s += snowPile(ctx, [-0.8, 0, 0.8].map((w) => pr(at3(ball, 0.05, 0.17 - 0.03 * Math.abs(w), 0.13 * w))).sort((a, b) => a[0] - b[0]), 0.028 * k, 51, { drip: 1 });
  } else {
    const leg = ribbon([hp, kn, L2(kn, an, 0.98)], [0.34 * k, 0.26 * k, 0.215 * k]), body = [[heel, 0, 0, 0.085], [heel, -0.03, 0.09, 0.08], [ank, -0.09, 0, 0.085], [ank, 0.1, 0, 0.09], [ball, -0.12, 0.1, 0.12], [ball, 0.02, 0.07, 0.15], [ball, 0.13, 0.055, 0.135], [ball, 0.13, 0, 0.13], [ball, 0.02, 0, 0.14]];
    // five toes: real balls on the front of the foot (the big toe inside)
    const inside = S === "L" ? -1 : 1, toes = [[0.115, 0.05, 0.05], [0.045, 0.055, 0.04], [-0.02, 0.045, 0.037], [-0.08, 0.025, 0.034], [-0.133, -0.005, 0.031]].map(([w, a, r]) => { const X = J.hipL[0] - J.hipR[0] >= 0 ? 1 : -1, side = sg(sd[0] * X || 1), q = add(add(add(ball, mul(fw, 0.115 + a)), mul(upv, r * 0.9)), mul(sd, w * inside * side)); return { p: pr(q), r: r * k * 1.08, z: -q[0] * Math.sin(Y * D2R) + q[2] * cy }; }).sort((a, b) => a.z - b.z);
    const circ = (t) => `M${r1(t.p[0] - t.r)},${r1(t.p[1])}a${r1(t.r)},${r1(t.r)} 0 1,1 ${r1(2 * t.r)},0a${r1(t.r)},${r1(t.r)} 0 1,1 ${r1(-2 * t.r)},0z`;
    let inn = fillP(blob(L2(kn, an, 0.75), 0.05 * k, 0.24 * k, 4), c.skinS, 0.3) + (k >= 26 ? fillP(blob(pr(at3(ball, 0.12, 0.03, 0)), 0.2 * k, 0.075 * k, 6), c.vein, 0.5) : "");
    if (k >= 50 && ctx.frost > 0.02) { const a = pr(at3(ball, -0.02, 0.09, 0)), b = pr(at3(ank, 0.08, 0.1, 0)), e = L2(L2(kn, an, 0.98), kn, 0.4); inn += frost([{ x: a[0], y: a[1], path: [a, b, e], ang: 0, h: 0 }], Math.max(0.35, ctx.frost), { seed: S === "L" ? 5 : 9, h: 0.13 * k, w: 0.62, lod: k > 260 ? 1 : 0, col: c.vein, colS: c.veinS }); }
    s += form(ctx, leg.d + block(body) + toes.map(circ).join(""), c.skin, c.skinS, inn, { seed: 9, off: 0.045 });
    if (k >= 50 && cy > -0.35) s += stroke(toes.map((t) => `M${pt([t.p[0] - t.r * 0.75, t.p[1] - t.r * 0.55])}A${r1(t.r)},${r1(t.r)} 0 0,1 ${pt([t.p[0] + t.r * 0.75, t.p[1] - t.r * 0.55])}`).join(""), c.skinS, lw * 1.5);
  }
  return s;
}

// ================================================================ the head: a 3D face and a 3D hair shell
function headKit(ctx) {
  const { R, k, who, st } = ctx, hk = k * who.hs, sc = clamp(st.face === "scream" ? (st.scream ?? 1) : (st.scream ?? 0)), nk = P2(R.torso.neck), tilt = (st.tilt ?? 0) + (ctx.at.rot ?? 0), ta = (st.tilt ?? 0) * D2R;
  const h0 = [R.head.x, R.head.y - (who === GIRL ? 0.02 * k : 0)], dx = h0[0] - nk[0], dy = h0[1] - nk[1], cen = [nk[0] + dx * Math.cos(ta) - dy * Math.sin(ta), nk[1] + dx * Math.sin(ta) + dy * Math.cos(ta)];
  const yaw = wrap(R.head.yaw), ys = Math.sin(yaw * D2R), yc = Math.cos(yaw * D2R), nod = (R.head.nod ?? 0) * D2R, cn = Math.cos(nod), sn = Math.sin(nod), tl = tilt * D2R, ct = Math.cos(tl), s_t = Math.sin(tl);
  const rx = who.face.w / 2, ry = 1 / (1.05 + who.face.chin), rz = who.rz, chin = who.face.chin * ry + 0.25 * sc;
  const p = (x, y) => [cen[0] + (x * ct - y * s_t) * hk, cen[1] + (x * s_t + y * ct) * hk];
  const turn = (x, y, z) => { const y1 = y * cn + z * sn, z1 = -y * sn + z * cn; return [x * yc + z1 * ys, y1, -x * ys + z1 * yc]; };
  const cyl = (y, H, soft) => (y < 0 ? Math.sqrt(Math.max(0, 1 - (y / H) ** 2)) : soft);
  // a point on the face: th deg from the nose line (+ = the figure's left), y down in head units
  const face = (th, y, grow = 1) => { const q = cyl(y, 1.05 * ry, Math.sqrt(Math.max(0.05, 1 - 0.55 * Math.min(1, y / (chin || 1)) ** 2))) * grow, a = th * D2R, r = turn(rx * q * Math.sin(a), y, rz * q * Math.cos(a)); return { s: p(r[0], r[1]), z: r[2], x: r[0], y: r[1] }; };
  const HX = rx * 1.17 + (who === GIRL ? -0.005 : 0), HZ = rz * 1.15, HY = 1.05 * ry * 1.1;                   // the hair shell
  const plumb = who === GIRL, hair = (th, y, grow = 1) => { if (plumb && y > 0) { const a = th * D2R, r = turn(HX * grow * Math.sin(a), 0, HZ * grow * Math.cos(a)); return { s: p(r[0], r[1] + y), z: r[2], x: r[0], y: r[1] + y }; } const q = cyl(y, HY, 1) * grow, a = th * D2R, r = turn(HX * q * Math.sin(a), y * (y < 0 ? grow : 1), HZ * q * Math.cos(a)); return { s: p(r[0], r[1]), z: r[2], x: r[0], y: r[1] }; };
  const RX = Math.hypot(HX * yc, HZ * ys), RY = lerp(HY, Math.hypot(HY * cn, HZ * sn), Math.abs(yc)) ;
  const open = 54 + 12 * smooth((Math.abs(ys) - 0.5) / 0.5);
  return { open, p, face, hair, cen, hk, yaw, ys, yc, tilt, rx, ry, rz, chin, sc, HX, HY, HZ, RX, RY, nod: R.head.nod ?? 0, nk };
}
// the visible (or hidden) half of the hair shell down to its edge line y = edge(th): one polygon, the crown arc closes it
function shellPoly(H, edge, far = false, step = 6) {
  const pts = [], ths = Array.from({ length: Math.round(360 / step) }, (_, i) => -180 + i * step); if (edge !== bowl) ths.push(-H.open - 0.01, -H.open + 0.01, H.open - 0.01, H.open + 0.01); ths.sort((a, b) => a - b).forEach((th) => pts.push({ th, ...H.hair(th, edge(th)) }));
  const N = pts.length, on = pts.map((q) => (far ? q.z < 0.03 : q.z > -0.03)); let st0 = 0; for (let i = 0; i < N; i++) if (on[i] && !on[(i + N - 1) % N]) { st0 = i; break; }
  const run = []; for (let i = 0; i < N && on[(st0 + i) % N]; i++) run.push(pts[(st0 + i) % N]); if (run.length < 2) return null;
  if (run[0].x > run[run.length - 1].x) run.reverse();                                                       // left to right on the head
  const an = (q) => (q.y >= 0 ? 0 : Math.asin(clamp(-q.y / H.RY))), arc = [], a0 = an(run[run.length - 1]), a1 = PI - an(run[0]); for (let i = 0; i <= 18; i++) { const a = lerp(a0, a1, i / 18); arc.push(H.p(H.RX * Math.cos(a), -H.RY * Math.sin(a))); }
  return { pts: run.map((q) => q.s).concat(arc), run };
}
const bowl = (th) => { const a = Math.abs(wrap(th)), n0 = 0.014 * Math.abs(Math.sin(th * D2R * 20)); if (a < 57) return -0.07 + 0.01 * Math.cos(th * 0.21) - n0; if (a < 64) return lerp(-0.07, 0.17, smooth((a - 57) / 7)) - n0; if (a < 76) return 0.17 - n0; if (a < 98) return lerp(0.17, 0.05, smooth((a - 76) / 7)) + 0.13 * smooth((a - 90) / 8); return lerp(0.18, 0.35, smooth((a - 98) / 20)) - n0; };
const curtainOf = (O) => (th) => { const a = Math.abs(wrap(th)); if (a < O) return -0.44 + 0.47 * Math.pow(a / O, 2); return 0.47; };

function faceSvg(ctx, H) {
  const { k, c, who, st } = ctx, E = who.eye, hk = H.hk, sc = H.sc, f = st.face ?? "still", smile = clamp(st.smile ?? (f === "smile" ? 1 : 0)), plead = f === "plead" ? (st.plead ?? 1) : (st.plead ?? 0), talk = sc > 0.05 ? 0 : clamp(st.talk ?? (f === "talk" ? 0.5 : 0)), lids = clamp(st.lids ?? 0), lw = lineOf(k), prof = Math.abs(H.ys), near = sg(H.ys); let s = "", out = {};
  const nh = Math.max(0.6, lw), eyes = {};
  for (const e of [-1, 1]) {
    const wide = 1 + (e === -near ? 0.42 * smooth((prof - 0.5) / 0.5) : 0), th0 = e * E.th, W = E.w * (1 + 0.06 * sc), hUp = E.h * (1.12 + 0.35 * sc - 0.12 * smile), hDn = E.h * (0.86 + 0.5 * sc - 0.4 * smile), yc = E.y - 0.01 * plead;
    const lim = (th, y) => H.face(th, y), rise = E.rise * (1 - 1.1 * sc) - plead * 0.02;
    const up = [], dn = [], M = 8;
    for (let i = 0; i <= M; i++) { const t = -1 + 2 * i / M, th = th0 + e * t * W * (t > 0 ? wide : 1), ax = yc - rise * t, bell = Math.pow(1 - Math.pow(Math.abs(t), 2.1), 0.78), u = lim(th, ax - hUp * bell * (1 - 0.15 * t)), d = lim(th, ax + hDn * bell * (1 + 0.12 * t)); u.d = d; const v = lerp(0, 1, lids); up.push({ s: L2(u.s, d.s, v), z: u.z }); dn.push(d); }
    const ok = up.map((q, i) => q.z > 0.02 && dn[i].z > 0.02), U = up.filter((_, i) => ok[i]).map((q) => q.s), D = dn.filter((_, i) => ok[i]).map((q) => q.s); if (U.length < 3) continue;
    const mid = H.face(th0, yc), cE = mid.s;
    // the grey-violet hollow: two hand-cut steps round the socket
    if (k >= 26) { const ring = (g, dy) => { const q = []; for (let i = 0; i < 10; i++) { const a = i / 10 * 2 * PI, z = H.face(th0 + e * Math.cos(a) * W * g * 1.02, yc + dy + Math.sin(a) * E.h * (g + 0.55) * (1 + jit(i * 3 + e, 0.08))); if (z.z > 0) q.push(z.s); } return q.length > 3 ? smoothD(q, true, 0.5) : ""; }; s += fillP(ring(1.4, 0.04), c.cheek, 0.5) + fillP(ring(1.12, 0.026), c.hollow, 0.34); }
    const shape = smoothD(U.concat(D.slice().reverse()), true, 0.42), open = Math.hypot(U[Math.floor(U.length / 2)][0] - D[Math.floor(D.length / 2)][0], U[Math.floor(U.length / 2)][1] - D[Math.floor(D.length / 2)][1]);
    s += lids > 0.02 ? `<path d="${shape}" fill="${LB.E.black}"/>` + stroke(smoothD(U, false, 0.4), INK, Math.max(1.4, inkOf(k) * 0.9)) : `<path d="${shape}" fill="${LB.E.black}" stroke="${LB.E.black}" stroke-width="${r1(Math.max(0.8, inkOf(k) * 0.6))}" stroke-linejoin="round"/>`;
    if (lids > 0.5 && k > 40) s += stroke(smoothD(dn.filter((_, i) => ok[i]).map((q, i) => [q.s[0], q.s[1] - (E.h * 1.1 * hk) * lids * Math.sin(PI * i / Math.max(1, D.length - 1)) * 0.8]), false, 0.4), c.skinS, lw * 1.2, 0.8);
    // ONE cold glint: placed on the screen, never turned with the head
    const g = clamp(st.glint ?? 0, -1, 1), w2 = Math.abs(U[U.length - 1][0] - U[0][0]) / 2, gr = Math.max(0.9, 0.0165 * hk), gx = (U[0][0] + U[U.length - 1][0]) / 2 + g * w2 * 0.5, gy = cE[1] - 0.026 * hk + 0.25 * hUp * hk * lids; if (lids < 0.55 && ctx.glint > 0.03) s += `<circle cx="${r1(gx)}" cy="${r1(gy)}" r="${r1(gr)}" fill="${LB.E.glint}"${ctx.glint < 1 ? ` opacity="${r1(ctx.glint)}"` : ""}/>`;
    // snow on the lashes: it never melts. She has a white fringe of them, he has crumbs
    if (ctx.snow && k >= 45 && (who === GIRL || prof < 0.5 || e === near)) { let l = ""; if (who === GIRL) for (let i = 0; i < U.length; i++) { const u = i / (U.length - 1), a = H.face(th0 + e * (-1 + 2 * u) * W * 1.05, yc - hUp * 1.15), q = U[i], n0 = 0.036 * hk * (0.7 + 0.6 * hash(i + e * 3)) * (0.55 + 0.45 * Math.sin(PI * u)), dx = (u - 0.45) * e * 0.9 * (H.yc >= 0 ? 1 : 1), dl = Math.hypot(dx, 1); if (a.z > 0) l += `M${pt([q[0], q[1] - 0.006 * hk])}l${r1(dx / dl * n0)},${r1(-n0 / dl)}`; } s += stroke(l, c.snow, Math.max(0.7, lw * 1.0)); let fl = ""; for (const i of who === GIRL ? [2, 4, 6] : [1, 3, 6]) { const j = Math.min(i, U.length - 1); fl += flake([U[j][0], U[j][1] - (who === GIRL ? 0.03 : 0.004) * hk], 0.016 * hk, i + e * 5); } s += fillP(fl, c.snow); }
    // the thin upper fold / brow: hers is a white frost brow, his sits under the fringe and shows only in anger or pleading
    if (k >= 40 && (who === GIRL || plead > 0.05 || sc > 0.05)) { const by = who === GIRL ? 0.155 : 0.1, B = [-0.8, 0, 0.75].map((t) => H.face(th0 + e * t * W, yc - by - 0.05 * plead * (t < 0 ? 1 : -0.3) + 0.05 * sc * (t < 0 ? 1 : -0.4) - 0.012 * (1 - t * t))); if (B.every((q) => q.z > 0)) s += stroke(smoothD(B.map((q) => q.s), false, 0.5), who === GIRL ? c.snow : INK, lw * (who === GIRL ? 1.6 : 2), who === GIRL ? 0.85 : 0.9); }
    eyes[e] = cE; out.U = U;
  }
  // frown folds between the eyes in the scream
  if (sc > 0.3 && k > 60) s += stroke([-1, 1].map((e) => { const a = H.face(e * 7, E.y - 0.1), b = H.face(e * 4, E.y - 0.03); return `M${pt(a.s)}L${pt(b.s)}`; }).join(""), INK, lw * 1.5, 0.85);
  // the nose: one straight cut line with a small foot, always toward the side he faces (front view: his left)
  const nd = H.ys < -0.15 ? -1 : 1; if (prof < 0.86 && k >= 26) { const nf = clamp((0.86 - prof) / 0.12), a = H.face(1.5 * nd, E.y - 0.02).s, b = H.face(8 * nd, E.y + 0.165).s, d = H.face(3.2 * nd, E.y + 0.18).s; s += stroke(`M${pt(L2(b, a, nf))}L${pt(b)}Q${pt(L2(b, d, 0.4))} ${pt(d)}`, INK, lw * 1.35, 0.9); if (k >= 60) s += fillP(smoothD([a, H.face(9 * nd, E.y + 0.09).s, H.face(13 * nd, E.y + 0.17).s, d], true, 0.4), c.skinS, 0.32); }
  // cheeks: a cold hatch-free patch each side
  if (k >= 40) for (const e of [-1, 1]) { const q = H.face(e * 40, 0.235); if (q.z > 0.12) s += fillP(blob(q.s, 0.085 * hk * clamp(q.z * 2.4), 0.042 * hk, 60 + e, H.tilt), c.cheek, 0.7); }
  // the mouth: closed line -> talk -> the smile that is too wide -> the pit
  const my = lerp(0.315, 0.39, sc), mTh = (x) => Math.asin(clamp(x / H.rx, -0.96, 0.96)) / D2R, mP = (x, y) => H.face(mTh(x), y), hw = lerp(lerp(0.074, 0.21, smile), 0.15, sc) * (1 - 0.28 * talk * (1 - smile)), cu = lerp(lerp(0.004, -0.07, smile), -0.03, sc) + 0.012 * plead, sag = lerp(lerp(-0.004 - 0.008 * plead, 0.022, smile), 0, sc), op = talk * lerp(0.036, 0.03, smile) + 0.012 * plead * (1 - talk);
  if (mP(0, my).z > -0.05) {
    if (sc > 0.05) { const q = []; for (let i = 0; i < 16; i++) { const a = i / 16 * 2 * PI, y = my + 0.045 * sc + Math.sin(a) * (0.03 + 0.195 * sc), x = Math.cos(a) * hw * (1 - 0.12 * Math.sin(a)); q.push(mP(x, Math.min(y, H.chin - 0.045)).s); } s += `<path d="${smoothD(q, true, 0.5)}" fill="${LB.E.black}" stroke="${INK}" stroke-width="${r1(inkOf(k) * 0.9)}"/>`;
      if (k > 60) s += stroke([-1, 1].map((e) => { const a = mP(e * hw * 1.35, my - 0.06), b = mP(e * hw * 1.62, my + 0.13), d = mP(e * hw * 1.2, my + 0.33 * sc); return `M${pt(a.s)}Q${pt(b.s)} ${pt(d.s)}`; }).join(""), c.skinS, lw * 2, 0.8); }
    else { const N = 8, up = [], dn = []; for (let i = 0; i <= N; i++) { const t = -1 + 2 * i / N, x = t * hw, q = mP(x, my - 0.006 * t * (1 - smile) + cu * t * t * (smile > 0.05 ? 1 : Math.abs(t)) + sag * (1 - t * t)); if (q.z < 0.03) continue; const e = mP(x, my - 0.006 * t * (1 - smile) + cu * t * t + sag * (1 - t * t) + op * (1 - t * t) * 2); up.push(q.s); dn.push(e.s); }
      if (up.length > 2) { if (op > 0.006) s += `<path d="${smoothD(up.concat(dn.slice(1, -1).reverse()), true, 0.45)}" fill="${LB.E.black}" stroke="${INK}" stroke-width="${r1(lw * 1.7)}" stroke-linejoin="round"/>`; else s += stroke(smoothD(up, false, 0.45), INK, lw * (1.9 + 0.6 * smile));
        if (smile > 0.3 && k >= 40) for (const e of [-1, 1]) { const a = mP(e * (hw - 0.012), my + cu - 0.03 * smile), b = mP(e * (hw + 0.018), my + cu + 0.012 * smile); if (a.z > 0.04 && b.z > 0.04) s += stroke(`M${pt(a.s)}Q${pt(mP(e * (hw + 0.022), my + cu - 0.015).s)} ${pt(b.s)}`, INK, lw * 1.8); }
        else if (k >= 60 && op < 0.006) { const a = mP(-0.03, my + 0.06), b = mP(0.03, my + 0.06); s += stroke(`M${pt(a.s)}L${pt(b.s)}`, c.skinS, lw * 1.5, 0.8); } } }
  }
  // close by, frost grows out of the hairline over the temple and along the jaw
  const fg = (ctx.frost - 0.3) / 0.7 * clamp((34 - Math.abs(ctx.pose.head?.nod ?? 0)) / 20);   // gone when the face is bowed (it would lie over an eye)
  if (k >= 110 && fg > 0.02 && sc < 0.05) { const e = H.ys > 0.1 ? -1 : 1, by = who === BOY, A = (by ? [[78, 0.16, 0.2, 14], [76, 0.28, 0.13, 4]] : [[66, 0.13, 0.2, 14], [62, 0.25, 0.13, 4], [62, -0.2, 0.15, 30]]).map(([th, y, h, a]) => ({ q: H.face(e * th, y), h, a })).filter(({ q }) => q.z > 0.01); if (A.length) s += frost(A.map(({ q, h, a }) => ({ x: q.s[0], y: q.s[1], ang: (e > 0 ? 180 - a : a) + H.tilt, h: h * hk })), fg, { seed: 7, w: 0.7, lod: k > 300 ? 1 : 0, copies: false, col: c.frost, colS: c.veinS, op: 0.8 }); }
  // five ink lines run from the eyes
  if (sc > 0.03) { let d = ""; for (const [e, t, L, w] of [[-1, 0.42, 0.4, 1], [-1, -0.42, 0.17, 0.75], [1, 0.72, 0.21, 0.7], [1, 0.22, 0.46, 1.05], [1, -0.5, 0.15, 0.7]]) { const th = e * E.th + e * t * E.w, y0 = E.y + E.h * 0.7, l = L * clamp(sc * 1.15 - 0.08), a = [], b = [], w0 = 0.0135 * w * hk; let ok = true; for (let i = 0; i <= 5; i++) { const u = i / 5, q = H.face(th + jit(i * 3.7 + e * 9 + t, 2.2) * u, y0 + l * u); if (q.z < 0.02) ok = false; const hw2 = w0 * (i === 5 ? 1.05 : lerp(1.25, 0.55, u)); a.push([q.s[0] - hw2, q.s[1]]); b.push([q.s[0] + hw2, q.s[1]]); } if (ok) { const e2 = L2(a[5], b[5], 0.5); d += smoothD(a.concat([[e2[0], e2[1] + w0 * 1.7]], b.reverse()), true, 0.45); } } s += fillP(d, LB.E.black); }
  return { svg: s, eyes, mouth: mP(0, my + 0.05 * sc).s };
}

function headSvg(ctx, H, part) {
  const { k, c, who, st } = ctx, isBoy = who === BOY, hk = H.hk, lw = lineOf(k), curtain = curtainOf(H.open), edge = isBoy ? bowl : st.pool ? (th) => Math.min(0.1 + 0.05 * Math.cos(th * 3 * D2R), curtain(th)) : curtain, iw = inkOf(k);
  if (part === "back") { const q = shellPoly(H, isBoy ? bowl : (th) => Math.min(0.36, curtain(th)), true, isBoy ? 6 : 4); const v = !isBoy && !st.noVeil && !st.pool ? veilSvg(ctx, H, "back") : null; if (st.pool) return poolSvg(ctx, H); return q ? form(ctx, poly(ori(q.pts)) + (v?.d ?? ""), isBoy ? c.hairS : mix(c.hair, c.hairS, 0.75), c.hairS, v?.inner ?? "", { seed: 12 }) : ""; }
  let s = "";
  // skin: skull + jaw (the jaw drops in the scream), a small nose on the contour in profile, ears
  const N = 46, con = [], nose = clamp((Math.abs(H.yaw) - 52) / 18) * clamp((118 - Math.abs(H.yaw)) / 12), nodY = Math.sin(H.nod * D2R) * 0.3, chin = lerp(H.chin, H.chin * Math.cos(H.nod * D2R) + 0.06, clamp(H.nod / 50)) ;
  for (let i = 0; i < N; i++) { const a = i / N * 2 * PI, co = Math.cos(a), si = Math.sin(a); const RX0 = Math.hypot(H.rx * H.yc, (H.rz + 0.012) * H.ys); let x, y; if (si < 0) { y = 1.05 * H.ry * si; x = RX0 * co * (1 + 0.05 * Math.abs(H.ys) * (co * H.ys < 0 ? 1 : 0)); } else { y = chin * si; x = RX0 * sg(co) * Math.abs(co) * (1 - (0.1 + 0.14 * H.sc) * si * si) + 0.13 * H.ys * H.rx * si * si; } if (nose && co * H.ys > 0) { x += sg(H.ys) * nose * (0.055 * Math.exp(-(((y - 0.15 - nodY) / 0.045) ** 2)) + 0.028 * Math.exp(-(((y - 0.06 - nodY) / 0.07) ** 2)) + 0.018 * Math.exp(-(((y - 0.31 - nodY) / 0.05) ** 2)) - 0.022 * Math.exp(-(((y + 0.03 - nodY) / 0.05) ** 2))); } con.push(H.p(x, y)); }
  const back = Math.abs(H.yaw) > 128, ear = (e) => { const q = H.hair(e * 86, 0.12, 0.94); if (q.z < -0.2) return ""; const r = 0.06 * hk, pts = Array.from({ length: 9 }, (_, i) => { const a = i / 9 * 2 * PI; return [q.s[0] + Math.cos(a + H.tilt * D2R) * r * (0.85 - 0.1 * Math.abs(H.yc)), q.s[1] + Math.sin(a) * r * 1.45]; }); return form(ctx, smoothD(pts, true, 0.5), c.skin, c.skinS, "", { w: iw * 0.8, thin: true, noRim: true }) + (k >= 50 ? stroke(`M${pt([q.s[0] - 0.02 * hk * e, q.s[1] - 0.045 * hk])}q${r1(0.045 * hk * e)},${r1(0.035 * hk)} 0,${r1(0.08 * hk)}`, c.skinS, lw * 1.6) : ""); };
  if (isBoy) for (const e of [-1, 1]) if (H.hair(e * 86, 0.12).z <= 0.08) s += ear(e);
  let inn = ""; if (k >= 30 && !back) { const j = Array.from({ length: 7 }, (_, i) => { const a = lerp(-0.1, 1.25, i / 6); return H.p(H.rx * Math.cos(a) * 1.05, chin * Math.sin(a) * 1.03); }), j2 = Array.from({ length: 7 }, (_, i) => { const a = lerp(1.25, 0.05, i / 6); return H.p(H.rx * Math.cos(a) * 0.86 - 0.02, chin * Math.sin(a) * 0.9); }); inn += fillP(smoothD(j.concat(j2), true, 0.4), c.skinS, 0.5); }
  let F = { svg: "", eyes: {}, mouth: H.p(0, 0.3) };
  if (!back) { // the fringe throws a hard shadow on the brow
    F = faceSvg(ctx, H); }
  s += form(ctx, smoothD(con, true, 0.45), c.skin, back ? c.skinS : null, inn + F.svg, { seed: 13 });
  if (isBoy) for (const e of [-1, 1]) if (H.hair(e * 86, 0.12).z > 0.08) s += ear(e);
  // the hair shell in front
  const q = shellPoly(H, edge, false, isBoy ? 3 : 2);
  if (q) {
    let st1 = "", hi = "", nt = ""; const vis = (th) => H.hair(th, -0.1).z > 0.04;
    const w0 = (358 - 2 * H.open) / 25, strands = isBoy ? Array.from({ length: 40 }, (_, i) => -180 + i * 9) : [-40, -30, -20, -10, 10, 20, 30, 40].map((v) => v * H.open / 54).concat(Array.from({ length: 25 }, (_, i) => wrap(H.open + 1 + i * w0)));
    if (k >= 34) strands.forEach((t2, i) => { const y1 = Math.min(edge(t2), 0.365), y0 = -H.HY * (isBoy ? 0.985 : 0.975), P = []; for (let j = 0; j <= 4; j++) { const u = j / 4, y = lerp(y0, y1, Math.pow(u, 1.2)), b = H.hair(t2 * (isBoy || Math.abs(t2) > 90 ? 1 : lerp(0.72 + 0.28 * Math.max(0, Math.abs(t2) - 60) / 30, 1, u)), y, 1.0); if (b.z > 0.0) P.push(b.s); } if (P.length > 2) st1 += smoothD(P, false, 0.4); if (isBoy && P.length > 2 && hash(i * 3.9) > 0.3) { const a = H.hair(t2 + 4.5, lerp(-0.4, -0.3, hash(i))), b = H.hair(t2 + 4.5, lerp(-0.24, -0.12, hash(i + 7))); if (a.z > 0.1) hi += `M${pt(a.s)}L${pt(b.s)}`; } else if (!isBoy && i % 2 && P.length > 3) hi += `M${pt(L2(P[0], P[1], 0.7))}L${pt(L2(P[1], P[2], 0.8))}`; });
    if (isBoy && k >= 60) for (let th = -54; th <= 55; th += 18) { const a = H.hair(th, bowl(th) + 0.004), b = H.hair(th, bowl(th) - 0.1); if (a.z > 0.1) nt += `M${pt(a.s)}L${pt(b.s)}`; }   // cuts between the fringe locks: skin shows as one thin line
    const hin = stroke(st1, c.hairL, lw * (isBoy ? 0.95 : 1.15), isBoy ? 0.75 : 0.9) + stroke(hi, isBoy ? c.hairL : c.shine, lw * (isBoy ? 1.7 : 2.1), isBoy ? 0.95 : 0.9) + stroke(nt, c.skinS, lw * 1.5);
    const veil = !isBoy && !st.noVeil ? veilSvg(ctx, H, "front") : null;
    s += form(ctx, poly(ori(q.pts)) + (veil?.d ?? ""), c.hair, c.hairS, hin + (veil?.inner ?? ""), { seed: 14, off: 0.05 });
  }
  if (ctx.snow && k >= 20) {
    // snow lies on the crown and stays: a thick wavy cap, a few star flakes stuck in the hair
    const sp = clamp(1 - H.nod / 90), a0 = isBoy ? 24 : 14, a1 = isBoy ? 152 : 166, ln = Array.from({ length: 11 }, (_, i) => { const a = lerp(a1, a0, i / 10) * D2R; return H.p(H.RX * 0.985 * Math.cos(a), -H.RY * 0.985 * Math.sin(a)); });
    s += snowPile(ctx, ln, 0.075 * hk, isBoy ? 61 : 67, { drip: isBoy ? 1.35 : 0.95 });
    if (k >= 45) { let f = ""; for (let i = 0; i < 15; i++) { const th = -170 + 360 * hash(i * 2.17 + (isBoy ? 1 : 5)), y = isBoy ? lerp(-0.34, 0.05, hash(i * 3.3)) : lerp(-0.3, 0.3, hash(i * 3.3)), b = H.hair(th, y); if (b.z > 0.12 && y < edge(th) - 0.05) f += flake(b.s, (0.02 + 0.022 * hash(i * 1.7)) * hk, i * 3); } s += fillP(f, c.snow); }
  }
  return { svg: s, F };
}
// lying down: the hair is a pool of long locks on the snow behind her head, st.pool = [ang0, ang1] (deg on screen)
function poolSvg(ctx, H) {
  const { k, c, st } = ctx, [a0, a1] = st.pool, N = 11, sw = sg(a1 - a0); let d = "", ln = "", hi = "";
  for (let i = 0; i < N; i++) {   // a combed sheet: the locks start side by side along the back of the skull, run the same way and sag together; only the tips part
    const v = i / (N - 1), a = lerp(a0, a1, v) * D2R, n = (a0 + a1) / 2 * D2R + PI / 2 * sw, L = (1.7 + 0.2 * hash(i * 3.1 + 2) - 0.3 * Math.abs(v - 0.45)) * k, bend = sw * 0.35 + jit(i * 5.7, 0.05), w0 = 0.235 * k, o = [H.cen[0] + Math.cos(n) * (v - 0.5) * 0.74 * k, H.cen[1] + Math.sin(n) * (v - 0.5) * 0.74 * k];
    const P = [o], M = 8; for (let j = 1; j <= M; j++) { const u = j / M, b = a + bend * u + 0.16 * Math.sin(u * 5 + i * 0.35); P.push([P[j - 1][0] + Math.cos(b) * L / M, P[j - 1][1] + Math.sin(b) * L / M]); }
    const l = [], q = []; P.forEach((p, j) => { const e = P[Math.min(M, j + 1)], g = P[Math.max(0, j - 1)], m = Math.hypot(e[0] - g[0], e[1] - g[1]) || 1, w = w0 * (1 - 0.6 * Math.pow(j / M, 6)) / 2; l.push([p[0] - (e[1] - g[1]) / m * w, p[1] + (e[0] - g[0]) / m * w]); q.push([p[0] + (e[1] - g[1]) / m * w, p[1] - (e[0] - g[0]) / m * w]); });
    d += smoothD(ori(l.concat(q.slice().reverse())), true, 0.35); ln += smoothD(l.slice(2), false, 0.4); if (i % 3 === 1) hi += smoothD(P.slice(4, 7), false, 0.4); }
  return form(ctx, d, c.hair, c.hairS, stroke(ln, c.hairL, lineOf(k) * 1.15, 0.85) + stroke(hi, c.shine, lineOf(k) * 2, 0.85), { seed: 20 });
}
// her long straight hair below the head: a sheet of blunt locks. It starts on the shell and hangs plumb; lower down it lies on the coat.
function veilSvg(ctx, H, part) {
  const { k, c, B, st, at } = ctx, bodyYaw = ctx.Y + 0.55 * wrap(H.yaw - ctx.Y), len0 = 2.02 * (st.hairLen ?? 1), front = part === "front", flow = st.hairFlow, by = Math.cos(bodyYaw * D2R), bs = Math.sin(bodyYaw * D2R), nk = H.nk;
  const P = (th, u) => {   // u 0 (jaw) .. 1 (tips)
    const a = H.hair(th, 0.34, 1), y0 = a.s[1], L = len0 * (1 - 0.035 * hash(Math.floor(th / 9) * 3.7)) * k;
    if (flow) { const e = clamp(u * 1.05), sp = wrap(th - 0) / 180; return { p: [a.s[0] + flow[0] * L * u * 0.82 + (flow[1] * -sp * 0.35) * k * e, a.s[1] + flow[1] * L * u * 0.82 + (0.2 * Math.sin(e * 2.6 + th * 0.05) * 0.35 + flow[0] * sp * 0.4) * k * e], z: a.z }; }
    const w = smooth(clamp(u / 0.3)), r = lerp(0.5, 0.6, u), sideTh = Math.sign(wrap(th)) * lerp(Math.abs(wrap(th)), Math.abs(wrap(th)) < 90 ? Math.abs(wrap(th)) * 0.72 + 8 : Math.abs(wrap(th)), w), q = sideTh * D2R, bx = r * Math.sin(q), bz = lerp(0.44, 0.5, u) * Math.cos(q), X = nk[0] + (bx * by + bz * bs) * k + (st.hairSway ?? 0) * k * u * u, z = -bx * bs + bz * by;
    return { p: [lerp(a.s[0], X, w), Math.max(y0, y0) + L * u], z: lerp(a.z, z, w) };
  };
  const locks = []; for (let i = 0, w0 = (358 - 2 * H.open) / 25; i < 25; i++) { const th = H.open + 1 + i * w0, t0 = th, t1 = th + w0; const m = P(wrap(th + 5), 0.6), v = front ? m.z > 0 : m.z <= 0; if (!v) continue; locks.push([wrap(t0), wrap(t1)]); }
  const US = [-0.06, 0.12, 0.3, 0.55, 0.8, 1]; let d = "", ln = "", hi = "", sn = "";
  locks.forEach(([a, b], i) => { const tip = -0.03 * hash(a * 1.3), L = [], Rr = [], tb = b < a ? b + 360 : b; for (const u of US) { L.push(P(wrap(a - 0.6), Math.max(-0.02, u + (u === 1 ? tip : 0))).p); Rr.push(P(wrap(tb + 0.6), Math.max(-0.02, u + (u === 1 ? tip : 0))).p); } const q = L.concat(Rr.reverse()); let ar = 0; q.forEach((p, j) => { const n0 = q[(j + 1) % q.length]; ar += p[0] * n0[1] - n0[0] * p[1]; }); if (Math.abs(ar) > 0.5) d += poly(ori(q));
    if (k >= 34) { const m = P(wrap(a), 0.03).p; ln += smoothD([0.005, ...US.slice(1)].map((u) => P(wrap(a), u).p), false, 0.4); if (hash(a * 2.9) > 0.35) { const s0 = 0.1 + 0.5 * hash(a), q0 = [s0, s0 + 0.12, s0 + 0.24].map((u) => P(wrap(a + 4.5), u).p); hi += smoothD(q0, false, 0.4); } if (ctx.snow && k >= 60 && hash(a * 5.1) > 0.45) sn += flake(P(wrap(a + 3), 0.08 + 0.6 * hash(a * 7)).p, 0.02 * k, a); } });
  return { d, inner: stroke(ln, c.hairL, lineOf(k) * 1.15, 0.85) + stroke(hi, c.shine, lineOf(k) * 2.1, 0.85) + fillP(sn, c.snow) };
}

// ================================================================ neck dress: his knitted scarf, her flower collar
function scarfTail(ctx) {
  const { k, c, B } = ctx, lw = lineOf(k), a = -39, b = -13, s1 = 1.18; if (B.vis(-26, 0.8) < 0.08) return "";
  const P = (v, s) => B.pos(B.cl(lerp(a, b, v), s), s, 0.045), L = [], R = []; for (const s of [0.05, 0.35, 0.7, 1.0, s1]) { L.push(P(0, s)); R.push(P(1, s)); }
  let fr = "", inn = ""; for (let i = 0; i < 6; i++) { const v0 = i / 6 + 0.012, v1 = (i + 1) / 6 - 0.03; fr += poly(ori([P(v0, s1 - 0.03), P(v1, s1 - 0.03), P(v1, s1 + 0.25 + 0.03 * hash(i)), P(v0, s1 + 0.25 + 0.03 * hash(i + 4))])); }
  if (k >= 40) { let v = ""; const st = Math.max(0.095, 9 / k); for (const x of [0.16, 0.33, 0.67, 0.84]) v += `M${pt(P(x, 0.1))}L${pt(P(x, s1))}`; inn += stroke(v, c.scarfL, lw * 1.3, 0.85); v = ""; for (let s = 0.2; s < s1; s += st) { v += `M${pt(P(0.34, s))}L${pt(P(0.5, s + st * 0.5))}L${pt(P(0.66, s))}M${pt(P(0.34, s + st))}L${pt(P(0.5, s + st * 0.5))}L${pt(P(0.66, s + st))}`; for (const x of [0.02, 0.17, 0.68, 0.85]) v += `M${pt(P(x, s))}L${pt(P(x + 0.07, s + st * 0.45))}L${pt(P(x + 0.14, s))}`; } inn += stroke(v, c.scarfL, lw * 1.05, 0.8); }
  if (ctx.H.sc > 0.05) inn += blackFerns(ctx, [[P(0.2, s1), 0.55], [P(0.5, s1), 0.85], [P(0.82, s1), 0.6], [P(0.5, 0.75), 0.6]]);
  return form(ctx, fr, c.scarf, c.scarfS, "", { seed: 15, thin: true }) + form(ctx, poly(L.concat(R.reverse())), c.scarf, c.scarfS, inn, { seed: 16, off: 0.05 });
}
const blackFerns = (ctx, L) => frost(L.map(([p, h], i) => ({ x: p[0], y: p[1], ang: -90 + jit(i * 5, 9), h: h * ctx.k, delay: 0.08 * i })), ctx.H.sc, { seed: 31, col: "#0b0914", colS: "#0b0914", full: 0.36, lod: 1, w: 0.9 });
function scarf(ctx) {
  const { k, c, R, Y } = ctx, nk = P2(R.torso.neck), lw = lineOf(k), rot = (ctx.at.rot ?? 0) * D2R, tilt = Math.atan2(P2(R.torso.neck)[0] - P2(R.torso.waist)[0], P2(R.torso.waist)[1] - P2(R.torso.neck)[1]), cs = Math.cos(tilt), sn = Math.sin(tilt), Q = (x, y) => [nk[0] + (x * cs - y * sn) * k, nk[1] + (x * sn + y * cs) * k], wd = lerp(0.47, 0.4, Math.abs(Math.sin(Y * D2R))), f = Math.sin(Y * D2R) * 0.05;
  const band = (y0, y1, w0, w1, dip, seed) => { const U = [], D = [], N = 10; for (let i = 0; i <= N; i++) { const t = -1 + 2 * i / N, b = 1 - t * t; U.push(Q(t * w0 + f, y0 + dip * b * 0.75 + jit(seed + i, 0.006))); D.push(Q(t * w1 + f, y1 + dip * b + jit(seed + i + 40, 0.008) - 0.05 * t * t * t * t)); } return { U, D, at: (u, v) => { const x = clamp(u) * N, i = Math.min(N - 1, Math.floor(x)), g = x - i; return L2(L2(U[i], U[i + 1], g), L2(D[i], D[i + 1], g), v); } }; };
  const knit = (b) => { if (k < 40) return ""; let v = "", rows = 2, n0 = Math.min(22, Math.round(0.9 * k / Math.max(9, 0.055 * k))); for (let r = 0; r < rows; r++) for (let i = 0; i < n0; i++) { const u = (i + 0.2) / n0, a = b.at(u, (r + 0.12) / rows), m = b.at(u + 0.6 / n0, (r + 0.5) / rows), d = b.at(u, (r + 0.88) / rows); v += `M${pt(a)}L${pt(m)}L${pt(d)}`; } v += `M${pt(b.at(0, 0.5))}` + Array.from({ length: 10 }, (_, i) => `L${pt(b.at((i + 1) / 10, 0.5))}`).join(""); return stroke(v, c.scarfL, lw * 1.1, 0.85); };
  const low = band(0.0, 0.27, 0.42, wd, 0.075, 1), top = band(-0.13, 0.12, 0.36, 0.42, 0.07, 9), D = (b) => smoothD(b.U.concat(b.D.slice().reverse()), true, 0.45);
  let s = form(ctx, D(low), c.scarf, c.scarfS, knit(low), { seed: 17, off: 0.05 }) + form(ctx, D(top), c.scarf, c.scarfS, knit(top) + (ctx.H.sc > 0.05 ? blackFerns(ctx, [[top.at(0.25, 1), 0.22], [top.at(0.7, 1), 0.2]]) : ""), { seed: 18, off: 0.05 });
  if (ctx.snow && k >= 40) s += snowPile(ctx, [0.02, 0.1, 0.2, 0.28].map((u) => top.at(u, 0.05)), 0.04 * k, 71) + snowPile(ctx, [0.76, 0.85, 0.93, 0.99].map((u) => top.at(u, 0.1)), 0.036 * k, 73);
  return s;
}
function collar(ctx) {
  const { k, c, B } = ctx, lw = lineOf(k); let s = "", sn = "";
  const lobes = [[3, 94], [94, 180], [-94, -3], [-180, -94]].map(([a, b]) => ({ a, b, m: (a + b) / 2 })).sort((p, q) => B.vis(p.m, 0.2) - B.vis(q.m, 0.2));
  const dep = (ph) => { const a = Math.abs(ph); return a < 40 ? lerp(0.2, 0.42, Math.sin(PI / 2 * clamp((a - 3) / 27))) : lerp(0.42, 0.27, smooth((a - 40) / 50)); };
  for (const L of lobes) { if (Math.max(B.vis(L.a, 0.2), B.vis(L.b, 0.2), B.vis(L.m, 0.2)) < 0.02) continue; const up = [], dn = [], N = 9; for (let i = 0; i <= N; i++) { const ph = lerp(L.a, L.b, i / N); up.push([ph, 0.0]); dn.push([ph, i === 0 && Math.abs(L.a) < 10 ? 0.12 : i === N && Math.abs(L.b) < 10 ? 0.12 : dep(ph)]); }
    const q = (l) => l.map(([p, s0]) => B.pos(B.cl(p, s0, 92), s0, 0.05)), d = smoothD(q(up).concat(q(dn).reverse()), true, 0.35); let inn = "", pet = "", pis = "";
    if (k >= 40) { inn += stroke(smoothD(dn.map(([p, s0]) => B.pos(B.cl(p, s0 - 0.045), s0 - 0.045, 0.05)), false, 0.4), c.coatL, lw * 1.2, 0.7);
      for (const [f, s0] of [[0.13, 0.15], [0.3, 0.29], [0.47, 0.16], [0.68, 0.2], [0.88, 0.14]]) { const ph = lerp(sg(L.m) > 0 ? L.a : L.b, sg(L.m) > 0 ? L.b : L.a, f), v = B.vis(ph, s0); if (v < 0.2) continue; const p = B.pos(ph, s0, 0.05), r = 0.036 * k; for (let i = 0; i < 5; i++) { const a = i / 5 * 2 * PI - PI / 2 + ph; pet += `M${pt([p[0] + Math.cos(a) * r * v, p[1] + Math.sin(a) * r])}h.1`; } pis += `M${pt(p)}h.1`; }
      inn += stroke(pet, c.petal, 0.04 * k) + stroke(pis, c.pistil, 0.032 * k); }
    s += form(ctx, d, c.collar, c.collarS, inn, { seed: 19, off: 0.04, w: inkOf(k) * 0.9 }); }
  if (ctx.snow && k >= 45) for (const [a, b] of [[34, 78], [-78, -34], [150, 178]]) if (B.vis((a + b) / 2, 0.05) > 0.15) { const ln = [0, 0.33, 0.66, 1].map((u) => { const p = lerp(a, b, u); return B.pos(B.cl(p, 0.06), 0.06, 0.06); }).sort((p, q) => p[0] - q[0]); sn += snowPile(ctx, ln, 0.035 * k, 81 + a); }
  return s + sn;
}

// ================================================================ solve + draw
export const STAND = (P) => ({ root: [0, P.hip - 0.012, 0], feet: { L: { ball: [0.2, 0, 0.27], planted: true, yaw: 9 }, R: { ball: [-0.2, 0, 0.27], planted: true, yaw: -9 } }, hands: {} });
const HANG = (P, sd) => [sd * (P.sw + 0.24), P.shoulder - (P.ua + P.fa) * 0.962, 0.12];
export const whoOf = (w) => (w === "boy" ? BOY : w === "girl" ? GIRL : w);
// one limb log entry of this drawing (the last one of that owner)
const lastOf = (L, owner) => { if (!Array.isArray(L)) return null; for (let i = L.length - 1; i >= 0; i--) if (L[i].owner === owner) return L[i]; return null; };

function solveBek(who, st, at) {
  const P = who.fig.P, base0 = STAND(P), p0 = st.pose && typeof st.pose === "object" ? st.pose : {}, pose = { ...base0, ...p0, feet: p0.legs ? {} : { ...base0.feet, ...(p0.feet ?? {}) }, hands: {} };
  pose.head = { ...(p0.head ?? {}), yaw: (p0.head?.yaw ?? 0) + (st.headYaw ?? 0), nod: (p0.head?.nod ?? 0) + (st.nod ?? 0) };
  const spec = {}; for (const S of ["L", "R"]) spec[S] = { curl: 0.24, ...(p0.hands?.[S] ?? {}) };
  const sd = (S) => (S === "L" ? 1 : -1), kit = (S, h) => (h.wristPx ? { px: h.wristPx } : { at: h.at ?? HANG(P, sd(S)) });
  const toward = ["L", "R"].filter((S) => spec[S].reachTo);
  const need = ["L", "R"].filter((S) => spec[S].grip || spec[S].reachTo || spec[S].toward);
  for (const S of ["L", "R"]) pose.hands[S] = { ...kit(S, spec[S]), elbow: spec[S].elbow, pose: (spec[S].curl ?? 0) > 0.55 ? "grip" : "open", holds: spec[S].holds, touch: spec[S].touch, reach: spec[S].reach };
  if (need.length) { const R0 = quiet(() => who.fig.solve(pose, at)); for (const S of toward) { const e = R0.P["elbow" + S], w = R0.P["wrist" + S], l = Math.hypot(w[0] - e[0], w[1] - e[1]) || 1, g0 = [w[0] + (w[0] - e[0]) / l * 0.44 * P.hand * at.k, w[1] + (w[1] - e[1]) / l * 0.44 * P.hand * at.k]; spec[S].grip = L2(g0, spec[S].reachTo, spec[S].reachU ?? 1); }   // the hand goes from its rest to a screen point
    for (const S of need) { const k = at.k, sh = R0.P["shoulder" + S], free = !spec[S].grip, g = free ? project(kit(S, spec[S]).at, at, R0.Y, R0.J.pelvis) : spec[S].grip, ho = free ? 0 : 0.44 * P.hand * k, turnD = (spec[S].turn ?? 0) * D2R;   // the forearm + half the hand act as one bone: the grip point lands on the target
      const dx = g[0] - sh[0], dy = g[1] - sh[1], D0 = Math.hypot(dx, dy) || 1, q = spec[S].toward ? clamp((D0 / 0.955 - ho) / ((P.ua + P.fa) * k), 0.5, 1) : 1, L1 = P.ua * k * q, Lf = P.fa * k * q,   // `toward`: a short reach points at us, both bones are drawn shorter, so the arm stays nearly straight
        L2b = Math.hypot(Lf + ho * Math.cos(turnD), ho * Math.sin(turnD)),        D = clamp(D0, Math.abs(L1 - L2b) + 1, (L1 + L2b) * 0.995), a = (L1 * L1 - L2b * L2b + D * D) / (2 * D), h = Math.sqrt(Math.max(0, L1 * L1 - a * a)), ux = dx / D0, uy = dy / D0, c1 = [sh[0] + ux * a - uy * h, sh[1] + uy * a + ux * h], c2 = [sh[0] + ux * a + uy * h, sh[1] + uy * a - ux * h],
        outD = sg(sh[0] - R0.torso.neck[0]), own = sg((R0.torso.neck[0] - g[0]) || 1), sco = (q) => (spec[S].bow === "away" ? own * q[0] : spec[S].bow === "in" ? -outD * q[0] : spec[S].bow === "out" ? outD * q[0] : q[1] + 0.6 * outD * q[0]);   // bow "in" | "out": the side the elbow goes to; "away": screen side of her own body, never over the person she holds; default low, or away from the body when the arm hangs
      const el = sco(c1) >= sco(c2) ? c1 : c2; if (spec[S].bow === "away" && own * (el[0] - g[0]) < 20) el[0] = g[0] + 20 * own; const T = [sh[0] + ux * D, sh[1] + uy * D], off = Math.atan2(ho * Math.sin(turnD), Lf + ho * Math.cos(turnD)), af = Math.atan2(T[1] - el[1], T[0] - el[0]) - off;
      spec[S].fix = { fore: q, el, wr: [el[0] + Math.cos(af) * Lf, el[1] + Math.sin(af) * Lf] }; if (spec[S].bow === "away") { const l = Math.max(0.3 * k, Math.hypot(T[0] - el[0], T[1] - el[1]) - ho); spec[S].fix.wr = [el[0] + Math.cos(af) * l, el[1] + Math.sin(af) * l]; } pose.hands[S] = { ...pose.hands[S], at: undefined, px: spec[S].fix.wr }; } }
  const R = who.fig.solve(pose, at), cy = Math.cos(R.Y * D2R), hand = {};
  for (const S of ["L", "R"]) {
    const h = spec[S], sh = R.P["shoulder" + S], out = Math.abs(sh[0] - R.torso.neck[0]) > 0.05 * at.k ? sg(sh[0] - R.torso.neck[0]) : sd(S) * sg(cy); let el = P2(R.P["elbow" + S]), wr = P2(R.P["wrist" + S]), fore = null;
    if (h.fix) { el = h.fix.el; wr = h.fix.wr; if (h.fix.fore < 0.999) fore = h.fix.fore; }
    if (h.flat) { const w = h.flat.w ?? 1, f = h.flat.dir ?? out, pol = (dx, dy) => [Math.atan2(dx * f, dy), Math.hypot(dx, dy)], mixP = (a, b) => { const g = lerp(a[0], b[0], w), l = lerp(a[1], b[1], w); return [Math.sin(g) * l * f, Math.cos(g) * l]; };   // both bones swing round their joints (the forearm comes up in front of the coat), so no bone shrinks on the way
      const E = mixP(pol(el[0] - sh[0], el[1] - sh[1]), pol(f * h.flat.el[0] * at.k, -h.flat.el[1] * at.k)), W = mixP(pol(wr[0] - el[0], wr[1] - el[1]), pol(f * (h.flat.wr[0] - h.flat.el[0]) * at.k, (h.flat.el[1] - h.flat.wr[1]) * at.k)); el = [sh[0] + E[0], sh[1] + E[1]]; wr = [el[0] + W[0], el[1] + W[1]]; fore = Math.min(1, Math.hypot(el[0] - sh[0], el[1] - sh[1]) / (P.ua * at.k)); }   // an arm bent toward us, laid out flat (his hand at his ear)
    R.P["elbow" + S] = [el[0], el[1], R.P["elbow" + S][2]]; R.P["wrist" + S] = [wr[0], wr[1], R.P["wrist" + S][2]];
    const ts = (h.thumb ?? 1) * sd(S) * (cy >= 0 ? 1 : -1), ang = Math.atan2(wr[1] - el[1], wr[0] - el[0]) + (h.turn ?? 0) * D2R, H = handShape(wr, ang, P.hand * at.k * (h.size ?? 1), ts, h); hand[S] = H;
    const own = `${who.owner}.${S}`, a = lastOf(globalThis.__ARMLOG, own), b = lastOf(globalThis.__HANDLOG, own); if (a) Object.assign(a, { elbow: el, wrist: wr, cuff: wr, glove: wr, ...(fore != null && fore < 0.999 ? { fore: +fore.toFixed(3) } : {}), holding: !!h.grip || a.holding }); if (b) Object.assign(b, { wrist: wr, tip: H.tip, grip: H.grip, ...(h.touch ? { touch: h.touch } : {}), pose: "open" });
  }
  return { R, pose: { ...pose, hands: spec }, hand, T: torso(pose, P) };
}

export function drawBek(who0, st = {}, at0 = {}) {
  const who = whoOf(who0), at = { x: 540, y: 1600, k: 100, yaw: 0, ...at0 }, k = at.k, dim = clamp(st.dim ?? 0), M = LB.M, flat = st.flat ?? dim >= 0.9;
  if (flat) st = { ...st, noVeil: true };
  if (at0.dz == null) at.dz = st.dz ?? 0.06;
  if (st.rot != null) { at.rot = st.rot; at.y += (who.fig.P.hip - (st.lift ?? 0)) * k; }   // lying: `at` is the ground under her
  const c = Object.fromEntries(Object.entries({ ...who.colours, ...SNOW, vein: who.colours.vein ?? "#8fbfd6", veinS: "#5f93b8" }).map(([a, v]) => [a, mix(LB.tint(v), SHADOW, 0.8 * dim)])); c.frost = mix(LB.E.frost, SHADOW, 0.72 * dim); c.frostS = mix(LB.E.frostS, SHADOW, 0.72 * dim);
  if (st.dimHand != null) { const hd = (v) => mix(LB.tint(v), SHADOW, 0.8 * clamp(st.dimHand)); c.handS = hd(who.colours.skinS); c.hand = hd(who.colours.skin); }
  const ctx0 = { who, st, k, at, c, rim: st.rim, snow: flat ? 0 : st.snow ?? 1, frost: flat ? 0 : clamp(st.frost ?? 0.8), glint: clamp(1 - 1.5 * dim), flat };
  if (st.only === "hand") return handOnly(ctx0, st, at);
  const { R, pose, hand, T } = solveBek(who, st, at), ctx = { ...ctx0, R, J: R.J, T, Y: R.Y, pose, hand }; ctx.B = bodyRings(ctx, who.coat); if (who.skirt) ctx.BS = bodyRings(ctx, who.skirt);
  const H = ctx.H = headKit(ctx), own = who.owner, headOnly = st.only === "head", bust = st.only === "bust", backV = Math.abs(wrap(R.Y)) > 100;
  logHead({ owner: own, head: H.cen, rot: H.tilt, headH: k, headW: 2 * H.rx * H.hk, jaw: H.p(0, H.chin), neckTop: H.p(0, 0.3), neckBase: P2(R.torso.neck), k: 1, view: backV ? "back" : Math.abs(H.ys) > 0.7 ? "side" : "front", hidden: true });   // the scarf / the collar hides the neck
  const sinY = Math.abs(Math.sin(R.Y * D2R)), depth = (S) => (R.P["shoulder" + S][2] + R.P["elbow" + S][2] + R.P["wrist" + S][2]) / 3, isFar = (S) => sinY >= 0.3 && depth(S) < R.P.chest[2] && !pose.hands[S].near && !pose.hands[S].front;
  const arms = ["L", "R"].sort((a, b) => depth(a) - depth(b)), raised = (S) => !!pose.hands[S].over;
  let back = "", body = "", front = "";
  // behind everything: the hidden half of the hair, the far arm
  back += headSvg(ctx, H, "back"); if (!headOnly) for (const S of arms.filter(isFar)) back += armSvg(ctx, S);
  if (!headOnly) { if (!bust && Math.min(R.P.kneeL[1], R.P.kneeR[1]) + 0.25 * k < 1960) for (const S of ["L", "R"].sort((a, b) => R.P["ankle" + a][2] - R.P["ankle" + b][2])) body += legSvg(ctx, S); const sits = !!pose.sits, below = 1960 + 0.3 * k;   // what hangs below a 1920 px frame is not drawn (its limb logs stay)
     if (who.skirt && !bust && !sits && ctx.BS.pos(0, 2.4)[1] < below) body += skirtSvg(ctx); body += coatSvg(ctx); if (who.skirt && !bust && sits) body += skirtSvg(ctx); if (who === BOY) body += scarfTail(ctx); }
  const nk = P2(R.torso.neck), sb = H.p(0, 0.3), nw = 0.115 * k; body += form(ctx, poly([[nk[0] - nw * 1.2, nk[1] + 0.12 * k], [sb[0] - nw, sb[1]], [sb[0] + nw, sb[1]], [nk[0] + nw * 1.2, nk[1] + 0.12 * k]]), c.skinS, null, "", { thin: true, noRim: true });
  const lowArms = arms.filter((S) => !isFar(S) && !raised(S)), highArms = arms.filter((S) => !isFar(S) && raised(S)), layerOf = (S) => pose.hands[S].front;
  const put = (S) => { if (layerOf(S) && pose.hands[S].cuff != null && !flat) { body += armSvg(ctx, S); front += armSvg({ ...ctx, cuffOnly: pose.hands[S].cuff }, S); return; }
    const a = armSvg(ctx, S); if (layerOf(S) && flat) { body += a; front += drawHand(ctx, hand[S]); return; } if (layerOf(S)) front += a; else body += a; if (pose.hands[S].wrap) front += drawHand(ctx, hand[S], { part: "fingers" }); };
  const dress = who === BOY ? scarf(ctx) : collar(ctx);
  if (!headOnly) for (const S of lowArms) put(S);
  body += dress; const hd = headSvg(ctx, H, "front"); body += hd.svg;
  if (!headOnly) for (const S of highArms) put(S);
  const Pp = (n0) => P2(R.P[n0]), hem = ctx.B.pos(ctx.B.face(who.hem).f, who.hem), lapS = 1.57 + 0.55, dirY = Math.sin(R.Y * D2R);
  const pts = { hand: { L: hand.L.grip, R: hand.R.grip }, tip: { L: hand.L.tip, R: hand.R.tip }, wrist: { L: Pp("wristL"), R: Pp("wristR") }, elbow: { L: Pp("elbowL"), R: Pp("elbowR") }, shoulder: { L: Pp("shoulderL"), R: Pp("shoulderR") }, neck: nk, mouth: hd.F.mouth, eyes: { L: hd.F.eyes[1] ?? null, R: hd.F.eyes[-1] ?? null },
    chin: H.p(0, H.chin), head: H.cen, crown: H.p(0, -H.RY - 0.06), lap: ctx.B.pos(ctx.B.face(lapS).f * 0.5, lapS), hem, hemL: ctx.B.pos(ctx.B.face(who.hem).f - 85, who.hem), hemR: ctx.B.pos(ctx.B.face(who.hem).f + 85, who.hem), feet: { L: Pp("ballL"), R: Pp("ballR") }, toes: { L: Pp("toeL"), R: Pp("toeR") }, knee: { L: Pp("kneeL"), R: Pp("kneeR") }, pelvis: P2(R.torso.pelvis),
    palm: Object.fromEntries(["L", "R"].map((S) => { const e = pose.hands[S].edge ?? 0, q = hand[S].P(0.42, 0); return [S, [q[0] + sg(dirY) * 0.075 * k * e, q[1]]]; })), surface: (ph, s, grow = 0.04) => ctx.B.pos(ph, s, grow), facing: (s) => ctx.B.face(s).f, k };
  if (flat) { const hw = H.RX * 0.86, box = (n0, z) => ["L", "R"].flatMap((S) => { const q = R.P[n0 + S]; return [[-1, -0.4], [1, -0.4], [-1, 1], [1, 1]].map(([a, b]) => [q[0] + a * z * k, q[1] + b * z * k]); }), hm = [-80, 80].map((a) => ctx.B.pos(ctx.B.face(2.2).f + a, 2.2));
    const cloak = [[H.p(-hw, 0.2), H.p(hw, 0.2), ...box("shoulder", 0.15)], [nk, ...box("shoulder", 0.12), ...box("elbow", 0.2), ...box("wrist", 0.1), ...hm]].map((q) => `<path d="${poly(hull(q))}" fill="#000"/>`).join("");   // no gap between hair, shoulders and arms
    body = flatSvg(back + body + cloak, st); back = ""; if (st.dimHand == null) front = flatSvg(front, st); else front = arms.filter((S) => pose.hands[S].front || pose.hands[S].grip).map((S) => drawHand(ctx, hand[S])).join(""); }
  [back, body, front] = [back, body, front].map(pack); return { back, body, front, svg: back + body + front, pts };
}
// THE SECRET (29-34): one plain dark shape, no line inside. Outline, one thin edge light on the side st.flat points to (1 | true = screen right, -1 = left), one fill.
const FLAT = { fill: "#232350", ink: "#14113a", edge: "#4a55a0" };
function flatSvg(svg, st) {
  const q = outline(svg, { min: 10, eps: 0.8 }); if (!q.ds.length && !q.lines.length) return ""; const X = st.flat === -1 ? -1 : 1, id = LB.uid("fl"), w = 3;
  const L = (col, e) => q.lines.map(([d, v]) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${r1(v + e)}" stroke-linecap="round" stroke-linejoin="round"/>`).join(""), use = (x) => `<use href="#${id}" ${x}/>`;
  return `<defs><g id="${id}">${q.ds.map((d) => `<path d="${d}"/>`).join("")}</g></defs>` + L(FLAT.ink, 3 * w) + use(`fill="${FLAT.ink}" stroke="${FLAT.ink}" stroke-width="${3 * w}" stroke-linejoin="round"`) + L(FLAT.edge, 0) + use(`fill="${FLAT.edge}"`) + `<g transform="translate(${-w * X * 0.7} ${w * 0.7})">${L(FLAT.fill, 0)}${use(`fill="${FLAT.fill}"`)}</g>`;
}
// a hand with a piece of its sleeve, alone (33: the white hand outside the slats). at = the grip point; st.hand { ang (deg, the way the fingers point), curl, spread, fingers, side, arm (hh of sleeve shown) }
function handOnly(ctx, st, at) {
  const { who, k, c } = ctx, h = { ang: -90, curl: 0.2, side: 1, arm: 1.1, size: ctx.flat ? 0.78 : 1, ...(st.hand ?? {}) }, a = h.ang * D2R, size = who.fig.P.hand * k * (h.size ?? 1), wr = [at.x - Math.cos(a) * 0.44 * size, at.y - Math.sin(a) * 0.44 * size], H = handShape(wr, a, size, h.side, h), el = [wr[0] - Math.cos(a) * h.arm * k, wr[1] - Math.sin(a) * h.arm * k];
  const cuff = [wr[0] - Math.cos(a) * 0.2 * k, wr[1] - Math.sin(a) * 0.2 * k], w = who.sleeve.w, rb = ribbon([el, L2(el, cuff, 0.5), cuff], [w[1] * k, w[2] * k, w[2] * k], { cap: false }), wd = `M${pt(L2(cuff, el, 0.1))}L${pt(wr)}`, ww = 0.17 * k;
  logArm({ owner: `${who.owner}.${h.side > 0 ? "L" : "R"}`, shoulder: el, elbow: null, wrist: wr, headH: k, handLen: size, edge: true, cuff: wr, glove: wr }); logHand({ owner: `${who.owner}.${h.side > 0 ? "L" : "R"}`, wrist: wr, tip: H.tip, grip: H.grip, pose: "open", headH: k, arm: true, touch: h.touch });
  let inn = who === BOY ? weave(ctx, rb, 5, 0.115) : damask(ctx, rb); inn += frost([[-0.6, 0.34], [0, 0.52], [0.55, 0.38]].map(([v, l], i) => { const p = rb.at(0.995, v); return { x: p[0], y: p[1], ang: h.ang + 180 + (i - 1) * -8, h: l * k, delay: 0.05 * i }; }), ctx.frost, { seed: 23, full: 0.36, lod: 1, col: c.frost, colS: c.frostS });
  if (ctx.flat) { const sl = flatSvg(`<path d="${rb.d}" fill="#000"/>`, st), palm = `<path d="${wd}" stroke="${INK}" stroke-width="${r1(ww + 1.8 * inkOf(k))}" fill="none" stroke-linecap="round"/>` + drawHand(ctx, H, { part: "palm" }) + `<path d="${wd}" stroke="${c.hand ?? c.skin}" stroke-width="${r1(ww * 0.95)}" fill="none"/>`, fg = drawHand(ctx, H, { part: "fingers" }) + stroke(H.F.map((f) => `M${pt(L2(f.a, f.b, -0.32))}L${pt(L2(f.a, f.b, 0.12))}`).join(""), c.hand ?? c.skin, H.F[0].w), hd = st.dimHand == null ? flatSvg(palm + fg, st) : palm, fr = st.dimHand == null ? "" : fg;
    return { back: "", body: pack(hd + sl), front: pack(fr), svg: pack(hd + sl + fr), pts: { hand: { L: H.grip, R: H.grip }, wrist: { L: wr, R: wr }, tip: { L: H.tip, R: H.tip }, k } }; }
  const back = "", body = `<path d="${wd}" stroke="${INK}" stroke-width="${r1(ww + 1.8 * inkOf(k))}" fill="none" stroke-linecap="round"/>` + drawHand(ctx, H, { part: "palm", nails: true }) + `<path d="${wd}" stroke="${c.skin}" stroke-width="${r1(ww * 0.95)}" fill="none"/>` + form(ctx, rb.d, c.coat, c.coatS, inn, { seed: 24 }) + snowPile(ctx, [0.9, 0.94, 0.98].map((u) => rb.at(u, -0.8)), 0.03 * k, 91), front = drawHand(ctx, H, { part: "fingers", nails: true });
  return { back, body: pack(body), front: pack(front), svg: pack(back + body + front), pts: { hand: { L: H.grip, R: H.grip }, wrist: { L: wr, R: wr }, tip: { L: H.tip, R: H.tip }, k } };
}
// both, drawn as a pair: the farther one first, their joined hands on top of both coats (his hand under, hers over it)
export function drawPair(b, atB, g, atG) {
  const B = drawBek(BOY, b, atB), G = drawBek(GIRL, g, atG), first = atB.k <= atG.k ? [B, G] : [G, B];
  return { svg: first[0].back + first[0].body + first[1].back + first[1].body + first[0].front + first[1].front, boy: B, girl: G };
}
export { LB, quiet, D2R, smooth, clamp, lerp, P2 };
