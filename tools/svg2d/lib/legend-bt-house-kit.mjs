// After you (Betobeto-san), Mio's house: THE KIT: pens, old wood, paper windows, snow, icicles and THE DOOR. E (Opus 5.6), 23 Dec 2026. Scene writers read ONLY legend-bt-house.mjs and legend-bt-room.mjs (both re-export door()).
// Everything in screen px; colours only from M / E of legend-bt-look.mjs. Pure functions, hash seeds.
import * as BT from "./legend-bt-look.mjs";
export { BT };
export const { M, E, INK, hash, lerp, clamp, mix, uid } = BT;
export const r1 = (v) => Math.round(v * 10) / 10, j = (s, a = 1) => (hash(s) * 2 - 1) * a, TAU = Math.PI * 2;
export const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
// ---------------------------------------------------------------- pens
export const P = (pts, close = true) => { let x = r1(pts[0][0]), y = r1(pts[0][1]), d = `M${x},${y}l`; for (let i = 1; i < pts.length; i++) { const nx = r1(pts[i][0]), ny = r1(pts[i][1]), dx = r1(nx - x), dy = r1(ny - y); d += (i > 1 && dx >= 0 ? " " : "") + dx + (dy < 0 ? "" : ",") + dy; x = nx; y = ny; } return d + (close ? "Z" : ""); };
// smooth curve; written as relative numbers (half the size)
export const S = (pts, close = true, ten = 0.9) => { const q = BT.smoothPath(pts, close, ten).match(/-?\d+(\.\d+)?/g).map(Number); let x = r1(q[0]), y = r1(q[1]), d = `M${x},${y}c`; const f = (v, first) => { v = r1(v); const a = String(v).replace(/^(-?)0\./, "$1."); return (first || v < 0 ? "" : " ") + a; }; for (let i = 2; i + 5 < q.length; i += 6) { for (let k = 0; k < 6; k += 2) d += f(q[i + k] - x, i === 2 && !k) + f(q[i + k + 1] - y); x = r1(x + r1(q[i + 4] - x)); y = r1(y + r1(q[i + 5] - y)); } return d + (close ? "Z" : ""); };
export const R = (x0, y0, x1, y1) => P([[x0, y0], [x1, y0], [x1, y1], [x0, y1]]);
export const op = (a) => (a != null && a < 0.995 ? ` opacity="${Math.round(a * 100) / 100}"` : "");
export const fill = (d, f, a, blend) => (d && (a == null || a > 0.004) ? `<path d="${d}" fill="${f}"${op(a)}${blend ? ` style="mix-blend-mode:${blend}"` : ""}/>` : "");
export const line = (d, c, w, a) => (d && (a == null || a > 0.004) ? `<path d="${d}" fill="none" stroke="${c}" stroke-width="${r1(w)}" stroke-linecap="round" stroke-linejoin="round"${op(a)}/>` : "");
export const ink = (d, w = 5, seed = 1, c = INK) => { const id = uid("k"), da = Array.from({ length: 4 }, (_, i) => r1(w * (12 + 34 * hash(seed * 7 + i)))).join(" "); return `<g fill="none" stroke="${c}" stroke-linejoin="round" stroke-linecap="round"><g stroke-width="${r1(w * 0.85)}"><path id="${id}" d="${d}"/></g><use href="#${id}" stroke-width="${r1(w * 1.3)}" stroke-dasharray="${da}"/></g>`; };
export const clip = (d, inner, extra = "") => { if (!d || !inner) return ""; const id = uid("c"); return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})"${extra}>${inner}</g>`; };
export const lin = (d, x0, y0, x1, y1, stops, a, blend) => { const id = uid("g"); return `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${r1(x0)}" y1="${r1(y0)}" x2="${r1(x1)}" y2="${r1(y1)}">${stops.map(([o, c, q = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${q}"/>`).join("")}</linearGradient>` + fill(d, `url(#${id})`, a, blend); };
export const rad = (d, x, y, rx, ry, stops, a, blend) => { const id = uid("g"); return `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1" gradientTransform="translate(${r1(x)} ${r1(y)}) scale(${r1(rx)} ${r1(ry)})">${stops.map(([o, c, q = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${q}"/>`).join("")}</radialGradient>` + fill(d, `url(#${id})`, a, blend); };
export const blob = (x, y, rx, ry = rx, seed = 1, amp = 0.06, n = 11) => S(Array.from({ length: n }, (_, i) => { const a = i / n * TAU, q = 1 + j(seed + i * 3.7, amp); return [x + Math.cos(a) * rx * q, y + Math.sin(a) * ry * q]; }), true, 0.97);
const OFF = (p) => p.every(([x]) => x < -100) || p.every(([x]) => x > 1180) || p.every(([, y]) => y < -100) || p.every(([, y]) => y > 2020);   // nothing of it is ever in the picture
// a tapering stroke along points: a filled lens (grain, cracks, straw)
export const lens = (pts, w) => { if (OFF(pts)) return ""; const L = [], Q = [], n = pts.length - 1; pts.forEach((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, q = w * 0.5 * Math.sin(Math.PI * clamp(0.04 + 0.92 * i / n)), nx = -(b[1] - a[1]) / l * q, ny = (b[0] - a[0]) / l * q; L.push([p[0] + nx, p[1] + ny]); Q.push([p[0] - nx, p[1] - ny]); }); const O = L.concat(Q.reverse()); return P(w >= 4 ? O.map(([x, y]) => [Math.round(x), Math.round(y)]) : O); };
// four corners TL TR BR BL -> f(u, v), true perspective
export function face(q) {
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = q, sx = x0 - x1 + x2 - x3, sy = y0 - y1 + y2 - y3, a1 = x1 - x2, a2 = x3 - x2, b1 = y1 - y2, b2 = y3 - y2, D = a1 * b2 - a2 * b1 || 1e-6, g = (sx * b2 - a2 * sy) / D, k = (a1 * sy - sx * b1) / D;
  const a = x1 - x0 + g * x1, b = x3 - x0 + k * x3, d = y1 - y0 + g * y1, e = y3 - y0 + k * y3;
  return (u, v) => { const z = g * u + k * v + 1; return [(a * u + b * v + x0) / z, (d * u + e * v + y0) / z]; };
}
export const rect = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
// ---------------------------------------------------------------- old wood
export const WOOD = {   // [base, shade, light edge, grain]: read AFTER BT.mood
  out: () => [M.plank, M.plankD, M.houseL, mix(M.plankD, INK, 0.35)], dark: () => [M.house, M.houseD, M.houseL, mix(M.houseD, INK, 0.4)], eave: () => [M.eave, M.plankD, mix(M.eave, M.snowL, 0.25), M.plankD],
  beam: () => [M.beam, M.beamD, M.beamL, mix(M.beamD, INK, 0.3)], in: () => [mix(M.beamL, M.beam, 0.35), M.beam, mix(M.beamL, M.wallIL, 0.45), M.beamD], bolt: () => [M.bolt, M.boltD, M.boltL, M.boltD], frame: () => [M.frame, M.frameD, mix(M.frame, M.lit, 0.35), M.frameD],
};
// one squared piece: grain along the long side, a hand-cut shade side, a lit edge, a knot here and there. o: { w = [base, shade, light, grain], n grain rows, sh where the shade starts (0..1 across), flip, seed, ink px, lit alpha, knot }
export function wood(q, o = {}) {
  const f = face(q), lx = Math.hypot(q[1][0] - q[0][0], q[1][1] - q[0][1]), ly = Math.hypot(q[3][0] - q[0][0], q[3][1] - q[0][1]), wide = lx > ly, at = (a, b) => (wide ? f(b, a) : f(a, b)), T = wide ? ly : lx, Lg = wide ? lx : ly, sd = o.seed ?? 5, [c, dk, lt, gr] = o.w ?? WOOD.out(), sh = o.sh ?? 0.7, n = o.n ?? clamp(Math.round(T / 16), 1, 5), gw = o.gw ?? clamp(T * 0.05, 2, 6);
  let g = "", h = "", kn = "";
  for (let i = 0; i < n; i++) { const a = 0.12 + 0.76 * (i + 0.2 + hash(sd + i * 3) * 0.6) / n; let b = -0.02 + 0.12 * hash(sd + i); while (b < 0.95) { const e = Math.min(1.01, b + (0.1 + 0.26 * hash(sd + b * 9 + i)) * clamp(500 / Lg, 0.35, 1.6)), p = [at(a, b), at(a + j(sd + b * 7, 0.05), (b + e) / 2), at(a + j(sd + e, 0.02), e)]; if (hash(sd + b * 31 + i) < 0.22) h += lens(p, gw); else g += lens(p, gw); b = e + 0.03 + 0.1 * hash(sd + b * 5); } }
  if ((o.knot ?? hash(sd * 3.3) < 0.4) && T > 34 && Lg > T * 2) { const b = 0.2 + 0.6 * hash(sd + 77), a = 0.35 + 0.25 * hash(sd + 78), [x, y] = at(a, b), k = T * 0.11; kn = fill(blob(x, y, wide ? k * 1.7 : k, wide ? k : k * 1.7, sd), gr, 0.85) + line(blob(x, y, wide ? k * 2.7 : k * 1.7, wide ? k * 1.6 : k * 2.7, sd + 4, 0.1), gr, gw * 0.55, 0.7); }
  const m = Math.max(3, Math.round(Lg / 130)), edge = Array.from({ length: m + 1 }, (_, i) => at((o.flip ? 1 - sh : sh) + j(sd + i * 5, 0.05), i / m)), lo = o.flip ? [...edge, at(0, 1), at(0, 0)] : [...edge, at(1, 1), at(1, 0)], e = o.flip ? 0.93 : 0.07;
  return fill(P(q), c) + fill(P(lo), dk, 0.7) + fill(g, gr, 0.62) + fill(h, lt, 0.4) + kn + line(P([at(e, 0.01), at(e, 0.99)], false), lt, clamp(T * 0.05, 1.8, 5), o.lit ?? 0.85) + (o.ink === 0 ? "" : ink(P(q), o.ink ?? 4.6, sd));
}
// planks side by side over a rect (vertical when o.v, else lapped boards lying). n boards
export function planks(x0, y0, x1, y1, n, o = {}) {
  const [c, dk, lt, gr] = o.w ?? WOOD.out(), sd = o.seed ?? 9, f = o.f ?? face(rect(x0, y0, x1, y1)), at = (a, b) => (o.v ? f(a, b) : f(b, a)), L = o.v ? y1 - y0 : x1 - x0, T = (o.v ? x1 - x0 : y1 - y0) / n, ton = ["", "", ""], gw = o.gw ?? clamp(T * 0.05, 1.8, 6); let g = "", h = "", gap = "", lit = "", kn = "", dn = "";
  for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n, w = j(sd + i, 0.05 / n); ton[Math.floor(hash(sd + i * 7.7) * 3)] += P([at(a, 0), at(a + w, 0.5), at(a, 1), at(b, 1), at(b, 0)]); if (i) gap += P([at(a, 0), at(a + w, 0.5), at(a, 1)], false); lit += P([at(a + 0.1 / n, 0.004), at(a + w + 0.1 / n, 0.5), at(a + 0.1 / n, 0.996)], false); dn += P([at(b - 0.2 / n, 0), at(b, 0), at(b, 1), at(b - 0.2 / n, 1), at(b - 0.14 / n, 0.5)]);
    const rows = o.n ?? clamp(Math.round(T / 18), 1, 5); for (let q = 0; q < rows; q++) { const u = lerp(a, b, 0.16 + 0.68 * (q + 0.2 + 0.6 * hash(sd + i * 3 + q)) / rows); let v = 0.2 * hash(sd + i + q * 5); while (v < 0.96) { const e = Math.min(1.01, v + (0.12 + 0.3 * hash(sd + v * 11 + i)) * clamp(480 / L, 0.3, 1.5)), s = lens([at(u, v), at(u + j(sd + v * 3 + i, 0.1 / n), (v + e) / 2), at(u, e)], gw); if (hash(sd + v * 5 + i) < 0.2) h += s; else g += s; v = e + 0.04 + 0.12 * hash(sd + v * 13); } }
    if (T > 30 && hash(sd + i * 9.1) < (o.knots ?? 0.4)) { const v = 0.15 + 0.7 * hash(sd + i * 4.4), [x, y] = at((a + b) / 2, v), k = T * 0.1; kn += blob(x, y, o.v ? k : k * 1.7, o.v ? k * 1.7 : k, sd + i); } }
  return fill(ton[0], mix(c, dk, 0.14)) + fill(ton[1], c) + fill(ton[2], mix(c, dk, 0.34)) + fill(dn, dk, 0.55) + fill(g, gr, 0.6) + fill(h, lt, 0.35) + fill(kn, gr, 0.85) + line(lit, lt, clamp(T * 0.04, 1.5, 4), o.lit ?? 0.5) + line(gap, INK, o.gap ?? 3.4, 0.92);
}
// ---------------------------------------------------------------- snow and ice
// a cap of snow lying on a line: pts = its foot, left to right; h = thickness (number or f(u)). The lip bulges over the edge by `lip`.
export function cap(pts, h, o = {}) {
  const sd = o.seed ?? 3, H = typeof h === "function" ? h : () => h, n = pts.length - 1, L = Math.hypot(pts[n][0] - pts[0][0], pts[n][1] - pts[0][1]), m = Math.max(4, Math.round(L / (o.per ?? 70))), at = (u) => { const q = clamp(u) * n, i = Math.min(n - 1, Math.floor(q)), k = q - i; return [lerp(pts[i][0], pts[i + 1][0], k), lerp(pts[i][1], pts[i + 1][1], k)]; }, lip = o.lip ?? 0.3, up = [], dn = [], sh = [];
  for (let i = 0; i <= m; i++) { const u = i / m, [x, y] = at(u), k = Math.min(1, 0.35 + 3.4 * Math.min(u, 1 - u)), hh = H(u) * k * (1 + j(sd + i * 3.1, 0.2)); up.push([x + j(sd + i, 6), y - hh]); const l = H(u) * lip * (0.5 + 0.9 * hash(sd + i * 5.3)); dn.push([x + j(sd + i * 2, 8), y + l]); sh.push([x, y + l - H(u) * (0.24 + 0.2 * hash(sd + i * 7))]); }
  const a = at(0), b = at(1), e = Math.min(H(0.5) * 0.4, 40), d = S([[a[0] - e, a[1] - e * 0.3], ...up, [b[0] + e, b[1] - e * 0.3], ...dn.reverse()], true, 0.95), hi = S([...up.map(([x, y], i) => [x, y + 3 + 5 * hash(sd + i)]), ...up.slice().reverse().map(([x, y], i) => [x, y + H(0.5) * (0.16 + 0.22 * hash(sd + 9 + i * 3))])], true, 0.9);
  return { d, svg: fill(d, M.snow) + clip(d, fill(S([...sh, [b[0] + 60, b[1] + 80], [a[0] - 60, a[1] + 80]], true, 0.8), M.snowD, 0.85) + fill(hi, M.snowL, 0.95) + (o.warm ? fill(S([...sh.map(([x, y]) => [x, y + H(0.5) * 0.2]), [b[0] + 60, b[1] + 80], [a[0] - 60, a[1] + 80]], true, 0.8), M.snowW, o.warm) : "")) + ink(d, o.ink ?? 4, sd) };
}
// icicles under a line: hand-drawn spikes, no two alike. at(u) -> [x, y]
export function icicles(at, n, len, o = {}) {
  const sd = o.seed ?? 7; let b = "", s = "", l = "";
  for (let i = 0; i < n; i++) { const u = (i + 0.2 + 0.6 * hash(sd + i * 3)) / n; if (hash(sd + i * 11) < (o.gapP ?? 0.22)) continue; const [x, y] = at(u), q = Math.pow(hash(sd + i * 5), 1.6), L = len * (0.22 + 0.9 * q), w = clamp(L * 0.13, 4, (o.wMax ?? 22)) * (0.8 + 0.4 * hash(sd + i)), b1 = j(sd + i * 7, w * 0.4);
    const p = [[x - w, y - 6], [x - w * 0.62, y + L * 0.2], [x - w * 0.5 + b1 * 0.5, y + L * 0.45], [x - w * 0.18 + b1, y + L * 0.8], [x + b1, y + L], [x + w * 0.2 + b1, y + L * 0.72], [x + w * 0.42 + b1 * 0.4, y + L * 0.4], [x + w * 0.7, y + L * 0.16], [x + w, y - 6]], d = S(p, true, 0.8); b += d;
    s += S([[x + w * 0.1, y - 4], [x + w * 0.15 + b1 * 0.6, y + L * 0.5], [x + b1, y + L * 0.96], [x + w * 0.42 + b1 * 0.4, y + L * 0.4], [x + w * 0.95, y - 6]], true, 0.7); if (w > 6) l += lens([[x - w * 0.4, y + L * 0.06], [x - w * 0.26 + b1 * 0.5, y + L * 0.42], [x - w * 0.02 + b1, y + L * 0.74]], w * 0.34); }
  return (b ? `<path d="${b}" fill="${M.icicle}" stroke="${INK}" stroke-width="${r1((o.ink ?? 3) * 1.4)}" stroke-linejoin="round"/>` : "") + fill(s, M.icicleD, 0.85) + fill(l, M.icicleL, 0.95);
}
// snow on the ground under a horizon line: hand-cut drifts, 3 tones. y0 = its back edge, y1 = bottom. o: { seed, n, amp }
export function ground(y0, y1, o = {}) {
  const sd = o.seed ?? 5, amp = o.amp ?? 14, edge = Array.from({ length: 11 }, (_, i) => [-120 + i * 132, y0 + j(sd + i * 3, amp)]), top = S([...edge, [1200, y1 + 60], [-120, y1 + 60]], true, 0.8), n = o.n ?? 8, k = (y1 - y0) / 700; let a = "", b = "", c = "", d = "";
  for (let i = 0; i < n; i++) { const u = Math.pow((i + 0.5) / n, 1.35), y = lerp(y0 + 14, y1 - 10, u), x = lerp(-60, 1140, hash(sd + i * 7)), w = (160 + 420 * u) * (0.7 + 0.6 * hash(sd + i * 3)), h = (12 + 74 * u) * (0.6 + 0.6 * hash(sd + i * 5)) * clamp(k, 0.4, 1.3), q = (s, xx, yy, ww, hh) => S([[xx - ww, yy + hh * 0.2], [xx - ww * 0.5, yy - hh * 0.5 * (1 + j(s, 0.4))], [xx, yy - hh * 0.25], [xx + ww * 0.45, yy - hh * 0.6 * (1 + j(s + 1, 0.4))], [xx + ww, yy + hh * 0.15], [xx + ww * 0.5, yy + hh * 0.45], [xx - ww * 0.1, yy + hh * 0.3], [xx - ww * 0.6, yy + hh * 0.55]], true, 0.95);
    a += q(sd + i, x, y, w, h); if (i % 2) b += q(sd + i * 2 + 40, x + w * 0.4, y + h * 1.1, w * 0.7, h * 0.7); c += q(sd + i * 4 + 80, x - w * 0.35, y - h * 0.9, w * 0.55, h * 0.34); if (u > 0.2) d += lens([[x - w * 0.5, y + h * 0.9], [x - w * 0.1, y + h * 0.72], [x + w * 0.35, y + h * 0.95]], 3 + 4 * u); }
  return fill(top, M.snow) + clip(top, fill(a, M.snowD, 0.5) + fill(b, M.snowDD, 0.22) + fill(c, M.snowL, 0.72) + fill(d, M.snowDD, 0.45));
}
// ---------------------------------------------------------------- iron
export const iron = (d, w, s = 1) => line(d, INK, w + 5 * s) + line(d, M.iron, w) + line(d, M.ironL, w * 0.3, 0.8);
// the lantern hook on the right post: (x, y) = where the cord hangs. px = px per metre
export function hook(x, y, px) { const k = px / 420, X = (a) => x + a * k, Y = (b) => y + b * k; return fill(blob(X(-22), Y(-30), 11 * k, 19 * k, 3), M.iron) + ink(blob(X(-22), Y(-30), 11 * k, 19 * k, 3), 3 * Math.sqrt(k)) + iron(S([[X(-22), Y(-36)], [X(-4), Y(-37)], [X(13), Y(-26)], [X(15), Y(-6)], [X(2), Y(3)], [X(-9), Y(-5)], [X(-9), Y(-13)]], false, 0.95), 6.5 * k, Math.sqrt(k)); }
// ---------------------------------------------------------------- a paper window: 1080-px rect, cols x rows panes
// o: { lit 0..1 warm light behind / on the paper, night 0..1 (seen from inside: blue night behind it), shadow svg (plain shapes, any fill: becomes a soft two-tone shadow), out svg (coloured, stands BEHIND the paper), patch [col, row], snow 0..1 snow on the bars (outside), frost 0..1, w = bar wood, bar px, seed, inside }
export function paper(x0, y0, x1, y1, cols, rows, o = {}) {
  const sd = o.seed ?? 4, W = x1 - x0, H = y1 - y0, lit = o.lit ?? 1, nt = o.night ?? 0, bar = o.bar ?? W * 0.026, warm = mix(M.paperN, M.lit, lit), base = o.inside ? mix(mix(M.paperI, M.wallI, 0.62 * (1 - lit)), M.paperIN, nt) : warm, hi = o.inside ? mix(M.paperI, mix(M.paperIN, M.snowL, 0.34), nt) : mix(mix(M.paperN, M.snowL, 0.2), M.litL, lit), lo = o.inside ? mix(mix(M.wallI, M.paperI, 0.4), mix(M.paperIN, M.night, 0.4), nt) : mix(mix(M.paperN, M.night, 0.35), M.litD, lit), box = R(x0, y0, x1, y1);
  const cx = x0 + W * (o.hx ?? 0.5), cy = y0 + H * (o.hy ?? 0.72); let pn = ["", ""], bars = "", bl = "", sn = "", fr = "";
  for (let c = 0; c < cols; c++) for (let r = 0; r < rows; r++) { const q = hash(sd + c * 3.3 + r * 7.1), a = x0 + W * c / cols, b = y0 + H * r / rows; if (q < 0.3) pn[0] += R(a, b, a + W / cols, b + H / rows); else if (q > 0.72) pn[1] += R(a, b, a + W / cols, b + H / rows); }
  const inner = (o.out ? fill(box, mix(M.night2, M.paperIN, 0.4)) + o.out + fill(box, base, 0.34 * (o.veil ?? 1)) + rad(box, cx, cy, W * 0.62, H * 0.7, [[0, hi, 0.34 * (o.veil ?? 1)], [1, hi, 0]]) : fill(box, base) + fill(blob(cx, cy, W * 0.62, H * 0.6, sd, 0.1), hi, 0.55) + fill(blob(cx + W * 0.03, cy + H * 0.06, W * 0.36, H * 0.36, sd + 3, 0.12), hi, 0.8)) + fill(P([[x0, y0], [x1, y0], [x1, y0 + H * 0.1], [x0 + W * 0.5, y0 + H * 0.13], [x0 + W * 0.1, y0 + H * 0.2], [x0 + W * 0.06, y1], [x0, y1]]), lo, 0.5) + fill(pn[0], lo, 0.13) + fill(pn[1], hi, 0.2);
  let fib = ""; for (let i = 0; i < (o.fib ?? 16); i++) { const x = x0 + W * hash(sd + i * 5), y = y0 + H * hash(sd + i * 9), l = W * (0.02 + 0.05 * hash(sd + i)); fib += lens([[x, y], [x + l, y + j(sd + i, l * 0.7)], [x + l * 1.7, y + j(sd + i * 2, l)]], 2.2); }
  let sh = ""; if (o.shadow) { const id = uid("s"); sh = `<g style="mix-blend-mode:multiply"><g opacity=".2" transform="translate(${r1(cx - 1.05 * cx)} ${r1(cy - 1.05 * cy)}) scale(1.05)"><g id="${id}">${o.shadow}</g></g><use href="#${id}" opacity=".5"/></g>`; }
  let pt = ""; if (o.patch) { const [c, r] = o.patch, a = x0 + W * (c + 0.2) / cols, b = y0 + H * (r + 0.2) / rows, w = W / cols * 0.58, h = H / rows * 0.62, d = P([[a, b + h * 0.1], [a + w * 0.94, b], [a + w, b + h * 0.92], [a + w * 0.08, b + h]]); pt = fill(d, lo, 0.42) + line(d, lo, 2.4, 0.9) + line(P([[a - w * 0.1, b + h * 0.55], [a - w * 0.02, b + h * 0.4], [a + w * 0.04, b + h * 0.46]], false), lo, 2, 0.9); }
  const w = o.w ?? WOOD.frame();
  for (let c = 1; c < cols; c++) { const x = x0 + W * c / cols + j(sd + c, bar * 0.1); bars += P([[x - bar / 2, y0], [x + bar / 2, y0], [x + bar * 0.42, (y0 + y1) / 2], [x + bar / 2, y1], [x - bar / 2, y1], [x - bar * 0.56, (y0 + y1) / 2]]); bl += P([[x - bar * 0.24, y0], [x - bar * 0.3, y1]], false); }
  for (let r = 1; r < rows; r++) { const y = y0 + H * r / rows + j(sd + r * 3, bar * 0.1); bars += P([[x0, y - bar / 2], [x1, y - bar / 2], [x1, y + bar / 2], [(x0 + x1) / 2, y + bar * 0.42], [x0, y + bar / 2]]); bl += P([[x0, y - bar * 0.24], [x1, y - bar * 0.24]], false);
    if (o.snow) for (let c = 0; c < cols; c++) { const a = x0 + W * (c + 0.1) / cols, l = W / cols * (0.5 + 0.32 * hash(sd + c * 5 + r)) , h = bar * (0.7 + 1.5 * hash(sd + c + r * 9)) * (0.4 + 0.6 * r / rows) * o.snow; sn += S([[a, y - bar * 0.4], [a + l * 0.25, y - bar * 0.4 - h], [a + l * 0.6, y - bar * 0.4 - h * 0.7], [a + l, y - bar * 0.4]], true, 0.8); } }
  if (o.frost) { const k = W * 0.2 * o.frost; for (const [x, y, sx, sy] of [[x0, y1, 1, -1], [x1, y1, -1, -1], [x1, y0, -1, 1]]) for (let i = 0; i < 6; i++) { const a = (i + 0.5) / 6 * Math.PI / 2, l = k * (0.5 + 0.8 * hash(sd + i * 3 + x)); fr += lens([[x, y], [x + sx * Math.cos(a) * l * 0.5, y + sy * Math.sin(a) * l * 0.55], [x + sx * Math.cos(a) * l, y + sy * Math.sin(a) * l]], W * 0.02); } }
  return clip(box, inner + fill(fib, lo, 0.35) + sh + pt + (fr ? fill(fr, M.snowL, 0.5) : "") + fill(bars, w[0]) + line(bars, INK, Math.max(1.6, bar * 0.16), 0.75) + line(bl, w[2], bar * 0.22, 0.8) + (sn ? fill(sn, M.snowL) + line(sn, M.snowD, 1.8, 0.8) : "")) + ink(box, o.ink ?? Math.max(3, bar * 0.34), sd);
}
// ================================================================ THE DOOR
// one sliding leaf of old dark planks, the same in every view. u = 0..1 across from the hinge-less left side SEEN FROM OUTSIDE (closing edge u = 1), v = 0..1 down. Inside is mirrored.
//   door({ view: "out" | "in" | "edge", x0, y0, x1, y1 (the opening), open 0..1, bolt 0..1 (0 = bar stands up on the post, 1 = lies in the ring), shake px, glow 0..1, night 0..1 (in: blue behind the paper), shadow svg, out svg, snow 0..1 (on the bars outside), slide 0..1 (in: snow slides down behind the panes), t })
//   -> { leaf, bolt (inside: draw it after the leaf), at: { window {x0 y0 x1 y1}, bolt (grip), boltEnd, ring, pull, edge } }
export const DOOR = { W: 0.74, H: 1.7, win: { u0: 0.12, u1: 0.88, v0: 0.045, v1: 0.282 }, boltV: 0.32, cols: 3, rows: 4, patch: [2, 1] };   // metres
export function door(o = {}) {
  const v = o.view ?? "out", inn = v === "in", { x0, y0, x1, y1 } = o, W = x1 - x0, H = y1 - y0, sk = (o.shake ?? 0) * Math.sin((o.t ?? 0) * 95), D = DOOR.win, side = inn ? 1 : -1, off = side * clamp(o.open ?? 0) * W * 0.95 + sk, X = (u) => (inn ? x1 - u * W : x0 + u * W) + off, Y = (q) => y0 + q * H, m = H / DOOR.H, lw = clamp(m * 0.0066, 2.8, 6.5), at = {};
  const bv = DOOR.boltV, w = inn ? [mix(M.beam, M.beamL, 0.3), M.beamD, mix(M.beamL, M.wallIL, 0.3), mix(M.beamD, INK, 0.25)] : (() => { const g = clamp(o.lamp ?? 0) * 0.3, a = WOOD.out(); return [mix(a[0], M.litD, g), a[1], mix(a[2], M.lit, g), a[3]]; })();
  if (v === "edge") return edgeDoor(o, lw);
  const box = (u0, v0, u1, v1) => rect(Math.min(X(u0), X(u1)), Y(v0), Math.max(X(u0), X(u1)), Y(v1)), sd = 20, wx = [X(D.u0), X(D.u1)].sort((a, b) => a - b), fl = inn, piece = (q, i, e = {}) => wood(q, { w, seed: sd + i, ink: lw, flip: fl, ...e });
  let s = planks(...box(0.09, 0.34, 0.91, 0.95)[0], ...box(0.09, 0.34, 0.91, 0.95)[2], 5, { v: 1, w, seed: 31, gap: lw * 0.75, knots: 0.7 });
  // the big shade of the top rail and the left stile on the boards
  s += fill(P([[X(0.09), Y(0.35)], [X(0.91), Y(0.35)], [X(0.91), Y(0.385)], [X(0.5), Y(0.38)], [X(0.17), Y(0.39)], [X(0.15), Y(0.95)], [X(0.09), Y(0.95)]]), INK, 0.3);
  s += paper(wx[0], Y(D.v0), wx[1], Y(D.v1), DOOR.cols, DOOR.rows, { lit: o.glow ?? 1, night: inn ? o.night ?? 1 : 0, inside: inn, shadow: o.shadow, out: o.out, veil: o.veil, patch: inn ? [DOOR.cols - 1 - DOOR.patch[0], DOOR.patch[1]] : DOOR.patch, snow: inn ? 0 : o.snow ?? 0.8, frost: o.frost ?? (inn ? 0.7 : 0.5), w: inn ? w : WOOD.frame(), bar: W * 0.02, seed: 12, hx: o.hx, hy: o.hy, ink: lw * 0.8 });
  if (inn && o.slide != null && o.slide < 1) { const q = o.slide, a = Y(D.v0), b = Y(D.v1), y = lerp(a + (b - a) * 0.3, b + 40, q * q), l = wx[1] - wx[0], n = 9, d = S([...Array.from({ length: n }, (_, i) => [wx[0] + l * i / (n - 1), y + j(40 + i, (b - a) * 0.09)]), [wx[1] + 20, b + 60], [wx[0] - 20, b + 60]], true, 0.9); s += clip(R(wx[0], a, wx[1], b), fill(d, mix(M.paperIN, M.night, 0.45), 0.42)); }
  s += piece(box(0, 0, 0.1, 1), 1) + piece(box(0.9, 0, 1, 1), 2) + piece(box(0.1, 0, 0.9, 0.04), 3) + piece(box(0.1, 0.287, 0.9, 0.355), 4, { knot: false }) + piece(box(0.1, 0.945, 0.9, 1), 5) + piece(box(0.1, 0.62, 0.9, 0.665), 6, { knot: false });
  let nail = ""; for (const [u, q] of [[0.17, 0.642], [0.34, 0.643], [0.5, 0.641], [0.66, 0.644], [0.83, 0.642], [0.05, 0.32], [0.95, 0.32], [0.05, 0.64], [0.95, 0.64]]) nail += blob(X(u), Y(q), W * 0.011, W * 0.011, u * 40); s += fill(nail, M.iron) + line(nail, INK, lw * 0.4);
  // the pull: a worn hollow with an iron rim, near the closing edge
  const px = X(0.95), py = Y(0.47), pd = blob(px, py, W * 0.024, H * 0.034, 8, 0.04); s += fill(pd, mix(w[1], INK, 0.55)) + line(pd, M.iron, lw * 1.1) + line(S([[px + W * 0.017, py - H * 0.02], [px + W * 0.021, py], [px + W * 0.015, py + H * 0.022]], false), M.ironL, lw * 0.5, 0.8); s += ink(P(box(0, 0, 1, 1)), lw * 1.15, 44);
  if (!inn) { const f = (o.snow ?? 0.8); if (f > 0) s += cap([[X(0.02), Y(0.998)], [X(0.4), Y(0.999)], [X(0.98), Y(0.998)]], (u) => H * 0.02 * f * (1 + 0.8 * Math.sin(u * 7)), { seed: 6, lip: 0.05, ink: lw * 0.7, per: W * 0.12 }).svg; }
  at.window = { x0: r1(wx[0]), y0: r1(Y(D.v0)), x1: r1(wx[1]), y1: r1(Y(D.v1)) }; at.pull = { x: r1(px), y: r1(py) }; at.edge = { x: r1(X(1)), y: r1(py) };
  let bolt = ""; if (inn) {   // ring on the leaf's rail; the bar turns on the left post
    const B = clamp(o.bolt ?? 1), rx = X(0.52), y = Y(bv), th = W * 0.068, pvx = x0 - W * 0.045, L = W * 0.7, an = -(1 - B) * 86 * Math.PI / 180, ca = Math.cos(an), sa = Math.sin(an), G = (a, b) => [pvx + sk + a * ca - b * sa, y + a * sa + b * ca], rr = th * 0.86;
    const ring = (f) => S(f ? [[rx - th * 0.1, y - rr], [rx + th * 0.36, y - rr * 0.6], [rx + th * 0.42, y + rr * 0.3], [rx + th * 0.1, y + rr], [rx - th * 0.22, y + rr * 0.9]] : [[rx - th * 0.1, y - rr], [rx - th * 0.44, y - rr * 0.4], [rx - th * 0.44, y + rr * 0.4], [rx - th * 0.22, y + rr * 0.9]], false, 0.95), pl = P([[rx - th * 0.55, y - th * 1.02], [rx + th * 0.55, y - th * 0.98], [rx + th * 0.5, y + th * 1.04], [rx - th * 0.5, y + th]]);
    s += fill(pl, M.iron) + line(P([[rx - th * 0.42, y - th * 0.86], [rx + th * 0.4, y - th * 0.84]], false), M.ironL, lw * 0.6, 0.8) + ink(pl, lw * 0.8) + iron(ring(false), th * 0.2, lw / 5);
    const q = [G(-th * 0.8, -th * 0.46), G(L * 0.5, -th * 0.54), G(L, -th * 0.42), G(L + th * 0.1, 0), G(L, th * 0.44), G(L * 0.5, th * 0.5), G(-th * 0.8, th * 0.46)], wb = WOOD.bolt(), d = P(q);
    let gr = ""; for (let i = 0; i < 9; i++) { const a = L * (0.05 + 0.85 * hash(i * 3 + 2)), b = th * j(i * 7 + 1, 0.36); gr += lens([G(a, b), G(a + L * 0.07, b + j(i, th * 0.06)), G(a + L * 0.15, b)], lw * 0.7); }
    bolt = fill(d, INK, 0.28).replace("<path", `<path transform="translate(${r1(th * 0.16)} ${r1(th * 0.34)})"`) + fill(d, wb[0]) + fill(P([G(-th * 0.8, th * 0.14), G(L * 0.3, th * 0.2), G(L * 0.7, th * 0.1), G(L + th * 0.05, th * 0.16), G(L, th * 0.44), G(L * 0.5, th * 0.5), G(-th * 0.8, th * 0.46)]), wb[1], 0.75) + fill(gr, wb[3], 0.7) + line(P([G(0, -th * 0.33), G(L * 0.5, -th * 0.4), G(L * 0.97, -th * 0.29)], false), wb[2], lw * 0.8, 0.95) + ink(d, lw * 1.1, 9);
    bolt += fill(blob(pvx + sk, y, th * 0.3, th * 0.3, 5), M.iron) + ink(blob(pvx + sk, y, th * 0.3, th * 0.3, 5), lw * 0.8) + fill(blob(pvx + sk - th * 0.08, y - th * 0.08, th * 0.1, th * 0.08, 2), M.ironL) + (B > 0.86 ? iron(ring(true), th * 0.2, lw / 5) : iron(ring(true), th * 0.2, lw / 5));
    const g = G(L * 0.9, 0), e = G(L, 0); at.bolt = { x: r1(g[0]), y: r1(g[1]) }; at.boltEnd = { x: r1(e[0]), y: r1(e[1]) }; at.ring = { x: r1(rx), y: r1(y) };
  }
  return { leaf: s, bolt, at };
}
// edge-on (CUT): the leaf's thickness at x0..x1, planks left (warm) and right (cold) as thin lit / frozen edges, the window's four panes as slots of light, ring and bar end on the left side
function edgeDoor(o, lw) {
  const { x0, x1, y0, y1 } = o, W = x1 - x0, H = y1 - y0, Y = (q) => y0 + q * H, D = DOOR.win, at = {}, w = WOOD.in(), sk = (o.shake ?? 0) * Math.sin((o.t ?? 0) * 95), X = (u) => x0 + u * W + sk;
  let s = wood(rect(X(0), y0, X(1), y1), { w: [mix(M.beam, M.beamD, 0.35), M.beamD, M.beamL, mix(M.beamD, INK, 0.4)], seed: 61, ink: 0, n: 3, sh: 0.62 }) + fill(P([[X(0), y0], [X(0.2), y0], [X(0.15), Y(0.5)], [X(0.2), y1], [X(0), y1]]), w[2], 0.95) + fill(P([[X(0.86), y0], [X(1), y0], [X(1), y1], [X(0.84), y1], [X(0.88), Y(0.4)]]), M.iceD, 0.85);
  const a = Y(D.v0), b = Y(D.v1); s += fill(R(X(0.34), a, X(0.62), b), M.paperI) + fill(R(X(0.5), a, X(0.62), b), M.lit, 0.8); for (let r = 0; r <= 4; r++) s += fill(R(X(0.2), lerp(a, b, r / 4) - 4, X(0.82), lerp(a, b, r / 4) + 4), M.beamD);
  s += line(P([[X(0.34), a], [X(0.34), b]], false) + P([[X(0.62), a], [X(0.62), b]], false), INK, 2.6); for (const q of [0.355, 0.62, 0.665, 0.945]) s += line(P([[X(0.05), Y(q)], [X(0.95), Y(q)]], false), INK, 3, 0.8);
  s += ink(R(X(0), y0, X(1), y1), lw * 1.2, 14);
  at.window = { x0: r1(X(0)), x1: r1(X(1)), y0: r1(a), y1: r1(b) }; at.bolt = { x: r1(X(0) - 40), y: r1(Y(0.4)) }; at.warm = { x: r1(X(0)) }; at.cold = { x: r1(X(1)) };
  return { leaf: s, bolt: "", at };
}
