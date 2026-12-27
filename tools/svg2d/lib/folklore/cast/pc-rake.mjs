// THE HAY RAKE of "Pesta, the plague child" (M2, 28 Dec 2026). Use it through LIB/legend-pc-tools.mjs (USAGE there).
// A T: a long worn handle, a square crossbar, SIX wooden pegs at a right angle to the bar, wide gaps, the fourth one a little shorter. Pale grey wood, dry cracks.
// DESIGN: a small 3D frame: bar = X, handle = Y (D, away from the foot), Z towards us; `turn` turns it round the handle, `peg` lays the pegs from in line with the
// handle (0, as in frame 0) towards Z (90 = a hay rake seen flat on), then it is drawn flat.
import * as PC from "../../legend-pc-look.mjs";
import { poly, line, curve, add, sm, strip } from "./pc-broom.mjs";
const { M, E, hash, lerp, clamp, mix } = PC, J = (s, a = 1) => (hash(s) * 2 - 1) * a, r1 = (v) => Math.round(v * 10) / 10;
const unit = (v) => { const l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; };
export const PEGS = [1, 0.97, 1.02, 0.84, 1, 0.98];
// worn wood, not bone: the pale grey keeps a little of the sun in it (F2)
const K = { get rake() { return mix(M.rake, E.pool, 0.15); }, get rakeL() { return mix(M.rakeL, E.pool, 0.12); }, get rakeS() { return mix(M.rakeS, E.flameO, 0.12); } };
// one round peg / stick from a to b: body, shadow side, light edge, cracks, a worn round end
export function stick(a, b, w0, w1, o) {
  const { light = null, edge, lw, seed = 1, cracks = 1, cap = true, fill = K.rake, dark = K.rakeS } = o, d = unit([b[0] - a[0], b[1] - a[1]]), nn = [-d[1], d[0]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const q = ((light ? light[0] - c[0] : -0.6) * nn[0] + (light ? light[1] - c[1] : -0.8) * nn[1]) >= 0 ? 1 : -1, at = (u, v) => add(add(a, d, L * u), nn, q * v * lerp(w0, w1, u) / 2), e = w1 * 0.42 / L, wv = (i) => 1 + J(seed + i * 3.7, 0.07);
  const out = [at(0, 1), at(0.3, wv(1)), at(0.66, wv(2)), at(1 - e, 0.96), ...(cap ? [at(1 - e * 0.3, 0.66), at(1, 0), at(1 - e * 0.3, -0.66)] : []), at(1 - e, -0.96), at(0.66, -wv(3)), at(0.3, -wv(4)), at(0, -1)];
  let s = `<path d="${curve(out, true, 0.6)}" fill="${fill}" stroke="${E.ink}" stroke-width="${r1(lw)}" stroke-linejoin="round"/>`;
  s += `<path d="${curve([at(0.01, -0.86), at(0.4, -0.84), at(0.96, -0.8), at(0.9, -0.3), at(0.55, -0.12 + J(seed, 0.2)), at(0.2, -0.36), at(0.02, -0.16)], true, 0.6)}" fill="${dark}"/><path d="${curve([at(0.02, 0.84), at(0.45, 0.86), at(0.95, 0.8), at(0.88, 0.5), at(0.5, 0.46 + J(seed + 1, 0.14)), at(0.06, 0.56)], true, 0.6)}" fill="${edge}"/>`;
  let cr = ""; for (let i = 0; i < cracks; i++) { const u = 0.06 + 0.8 * hash(seed + i * 5.3), v = J(seed + i * 7.1, 0.55), l = (0.1 + 0.16 * hash(seed + i * 2.2)) * Math.min(1, 6 * w0 / L); cr += line([at(u, v), at(Math.min(0.96, u + l * 0.5), v + J(seed + i, 0.12)), at(Math.min(0.98, u + l), v - 0.08)]); }
  return s + (cr ? `<path d="${cr}" fill="none" stroke="${M.rakeD}" stroke-width="${r1(Math.max(1, lw * 0.5))}" stroke-linecap="round"/>` : "");
}
// end grain: rings on a sawn end
const grainEnd = (c, rx, ry, a, lw) => `<g transform="translate(${r1(c[0])} ${r1(c[1])}) rotate(${r1(a)})" fill="none" stroke="${M.rakeD}" stroke-width="${r1(Math.max(1, lw * 0.5))}"><ellipse rx="${r1(rx * 0.66)}" ry="${r1(ry * 0.66)}"/><ellipse rx="${r1(rx * 0.3)}" ry="${r1(ry * 0.3)}"/></g>`;
export function rake(o) {
  const { tie, foot, k, turn = 0, peg = 0, light = null, rim = null, size = 1, seed = 5 } = o, near = o.near ?? k >= 400, lod = near ? 2 : k >= 160 ? 1 : 0, lw = Math.max(lod ? 3 : 1.8, k * 0.0108);
  const D = unit([tie[0] - foot[0], tie[1] - foot[1]]), N = [-D[1], D[0]], a = turn * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a), pr = peg * Math.PI / 180, B = 0.98 * k * size, th = 0.105 * k * size, PL = 0.36 * k * size, pw = 0.047 * k * size;
  // bar point x (-.5 .. .5), its depth; the pegs' direction on the paper
  const edge = o.edge ?? (light ? mix(K.rakeL, E.pool, 0.34) : mix(K.rakeL, E.rimIce, 0.35)), X = (x, up = 0) => add(add(tie, N, x * B * ca), D, up), pd = [D[0] * Math.cos(pr) + N[0] * sa * Math.sin(pr), D[1] * Math.cos(pr) + N[1] * sa * Math.sin(pr)], pl = Math.hypot(pd[0], pd[1]);
  let hd = "", pegs = "", bar = ""; const st = { light, edge, lw, near };
  // the handle: almost straight, bent a little by hands
  const L = Math.hypot(foot[0] - tie[0], foot[1] - tie[1]), n = 9, H = (u) => add(add(tie, D, -u * L), N, k * 0.035 * Math.sin(u * L / k * 1.7 + 0.4) * Math.min(1, u * 6) * Math.min(1, (1 - u) * 6)), hw = (u) => k * size * (0.046 + 0.004 * Math.sin(u * 13)), h0 = 0.02;
  const C = Array.from({ length: n + 1 }, (_, i) => H(h0 + (1 - h0) * i / n)), nr = C.map((_, i) => { const p = C[Math.max(0, i - 1)], q = C[Math.min(n, i + 1)], d = unit([q[0] - p[0], q[1] - p[1]]); return [-d[1], d[0]]; }), c5 = C[4], q = light ? ((light[0] - c5[0]) * nr[4][0] + (light[1] - c5[1]) * nr[4][1] >= 0 ? 1 : -1) : nr[4][0] < 0 ? 1 : -1, at = (i, v) => add(C[i], nr[i], q * v * hw(i / n)), side = (v) => C.map((_, i) => at(i, v));
  hd += `<path d="${curve(side(1).concat(side(-1).reverse()), true, 0.8)}" fill="${K.rake}" stroke="${E.ink}" stroke-width="${r1(lw * 1.1)}" stroke-linejoin="round"/>`;
  if (lod) {
    hd += `<path d="${curve(side(-0.88).concat(C.map((_, i) => at(i, -0.12 + J(i * 2.3 + seed, 0.24))).reverse()), true, 0.8)}" fill="${K.rakeS}"/><path d="${curve(side(0.86).concat(C.map((_, i) => at(i, 0.5 + J(i * 1.3 + seed, 0.14))).reverse()), true, 0.8)}" fill="${edge}"/>`;
    if (rim) hd += `<path d="${curve(side(-0.9).concat(side(-0.68).reverse()), true, 0.8)}" fill="${rim}"/>`;
    let g = ""; for (let i = 0; i < n - 1; i++) { const v = J(i * 3.1 + seed, 0.5); g += line([at(i, v), at(i + 1, v + J(i, 0.2))]); if (lod > 1) g += line([add(at(i, v + 0.3), D, -L * 0.04), add(at(i + 1, v + 0.2), D, L * 0.03)]); }
    hd += `<path d="${g}" fill="none" stroke="${M.rakeD}" stroke-width="${r1(Math.max(1, lw * 0.42))}" stroke-linecap="round"/>`;
    for (const [i, v] of [[3, 0.1], [6, -0.2]]) { const p = at(i, v); hd += `<ellipse cx="${r1(p[0])}" cy="${r1(p[1])}" rx="${r1(hw(0) * 0.3)}" ry="${r1(hw(0) * 0.55)}" transform="rotate(${r1(Math.atan2(D[1], D[0]) * 57.3 + 90)} ${r1(p[0])} ${r1(p[1])})" fill="${K.rakeS}" stroke="${M.rakeD}" stroke-width="${r1(lw * 0.5)}"/>`; }
  }
  // six pegs, back to front
  const ps = Array.from({ length: 6 }, (_, i) => ({ i, x: ((i + 0.5) / 6 - 0.5) * 0.965, z: ((i + 0.5) / 6 - 0.5) * sa })).sort((p, r) => p.z - r.z), tips = [], from = Math.max(0, pd[0] * D[0] + pd[1] * D[1]) * th * 0.34;
  for (const { i, x } of ps) { const b = X(x, from), l = PL * PEGS[i], e = add(b, pd, l + th * 0.1), w = pw * (0.92 + 0.14 * hash(seed + i)); tips[i] = e; pegs += pl < 0.3 ? `<circle cx="${r1(e[0])}" cy="${r1(e[1])}" r="${r1(w * 0.6)}" fill="${K.rakeL}" stroke="${E.ink}" stroke-width="${r1(lw)}"/>` : lod ? stick(b, e, w * 1.08, w * 0.9, { ...st, seed: seed + i * 9, cracks: lod > 1 ? 3 : 1 }) : `<path d="${line([b, e])}" stroke="${E.ink}" stroke-width="${r1(w + lw * 1.6)}" stroke-linecap="round"/><path d="${line([b, e])}" stroke="${K.rakeL}" stroke-width="${r1(w)}" stroke-linecap="round"/>`; }
  // the bar: a square beam, its end (thickness) shows when it is turned
  const hb = B / 2 * Math.abs(ca), en = th * 0.5 * Math.abs(sa), t2 = th / 2, b = (x, y) => add(add(tie, N, x), D, y), sg = ca >= 0 ? 1 : -1, w = (i) => J(seed + i * 4.7, th * 0.05);
  const bo = [b(-hb - en, -t2 * 0.86), b(-hb - en, t2 * 0.84), b(-hb * 0.5, t2 + w(1)), b(0, t2 + w(2)), b(hb * 0.5, t2 + w(3)), b(hb + en, t2 * 0.86), b(hb + en, -t2 * 0.84), b(hb * 0.5, -t2 + w(4)), b(0, -t2 + w(5)), b(-hb * 0.5, -t2 + w(6))];
  bar += `<path d="${curve(bo, true, 0.32)}" fill="${K.rake}" stroke="${E.ink}" stroke-width="${r1(lw * 1.15)}" stroke-linejoin="round"/>`;
  const up = light ? ((light[0] - tie[0]) * D[0] + (light[1] - tie[1]) * D[1] >= 0 ? 1 : -1) : D[1] < 0 ? 1 : -1;
  bar += `<path d="${curve([b(-hb, -up * t2 * 0.8), b(0, -up * t2 * 0.84), b(hb, -up * t2 * 0.8), b(hb, -up * t2 * 0.2), b(hb * 0.4, -up * t2 * 0.38), b(-hb * 0.2, -up * t2 * 0.06), b(-hb * 0.7, -up * t2 * 0.3), b(-hb, -up * t2 * 0.1)], true, 0.5)}" fill="${K.rakeS}"/><path d="${curve([b(-hb, up * t2 * 0.8), b(0, up * t2 * 0.85), b(hb, up * t2 * 0.8), b(hb, up * t2 * 0.42), b(hb * 0.3, up * t2 * 0.54), b(-hb * 0.4, up * t2 * 0.36), b(-hb, up * t2 * 0.52)], true, 0.5)}" fill="${edge}"/>`;
  if (lod && hb > th) { let g = ""; const m = lod > 1 ? 11 : 5; for (let i = 0; i < m; i++) { const x = J(i * 3.9 + seed, 0.86) * hb, y = J(i * 5.7 + seed, 0.7) * t2, l = B * (0.05 + 0.1 * hash(i * 2.1)) * Math.abs(ca); g += line([b(Math.max(-hb * 0.97, x - l), y), b(x, y + J(i, t2 * 0.12)), b(Math.min(hb * 0.97, x + l), y - t2 * 0.06)]); } bar += `<path d="${g}" fill="none" stroke="${M.rakeD}" stroke-width="${r1(Math.max(1, lw * 0.5))}" stroke-linecap="round"/>`; }
  if (en > th * 0.12) { const c = b(sg * sa * (hb + en) - Math.sign(sg * sa || 1) * en, 0), e2 = [[-1, -0.82], [-1, 0.82], [1, 0.82], [1, -0.82]].map(([x, y]) => add(add(c, N, x * en), D, y * t2)); bar += `<path d="${poly(e2)}" fill="${K.rakeL}" stroke="${E.ink}" stroke-width="${r1(lw * 0.7)}" stroke-linejoin="round"/>` + grainEnd(c, en, t2 * 0.8, Math.atan2(N[1], N[0]) * 57.3, lw); }
  // the joint: a turned collar and the wooden nail
  const cw = 0.072 * k * size, co = (x, y) => add(add(tie, N, x), D, y), col = curve([co(-cw * 1.5, -t2 * 0.9), co(cw * 1.5, -t2 * 0.9), co(cw * 0.95, -t2 * 1.7), co(cw * 0.86, -0.235 * k * size), co(cw * 1.05, -0.27 * k * size), co(-cw * 1.05, -0.27 * k * size), co(-cw * 0.86, -0.235 * k * size), co(-cw * 0.95, -t2 * 1.7)], true, 0.5);
  const jt = `<path d="${col}" fill="${K.rake}" stroke="${E.ink}" stroke-width="${r1(lw)}" stroke-linejoin="round"/>` + (lod ? `<path d="${curve([co(-q * cw * 0.2, -t2), co(-q * cw * 1.2, -t2), co(-q * cw * 0.74, -t2 * 1.8), co(-q * cw * 0.8, -0.25 * k * size), co(-q * cw * 0.1, -0.25 * k * size)], true, 0.4)}" fill="${K.rakeS}"/><path d="${line([co(-cw * 0.95, -0.215 * k * size), co(cw * 0.95, -0.215 * k * size)])}" stroke="${E.ink}" stroke-width="${r1(lw * 0.7)}"/>` : "");
  const nail = lod && Math.abs(ca) > 0.3 ? `<circle cx="${r1(tie[0])}" cy="${r1(tie[1])}" r="${r1(0.02 * k * size)}" fill="${K.rakeS}" stroke="${E.ink}" stroke-width="${r1(lw * 0.6)}"/>` : "";
  const behind = Math.sin(pr) * ca > 0.15, back = hd + jt + (behind ? bar + pegs : pegs + bar) + nail, g = `<g>${back}</g>`;
  return { back: g, front: "", svg: g, parts: { handle: `<g>${hd}</g>`, head: `<g>${jt + (behind ? bar + pegs : pegs + bar) + nail}</g>` }, at: { tie, tips, handle: (u) => H(u), dir: D, barEnds: [X(-0.5), X(0.5)] } };
}
// 14B: the six teeth standing big in front of the picture; the fire stands behind and below them
export function teeth(o = {}) {
  const { cx = 625, y = 1560, k = 900, h = 1.2 * k, gap = 0.19 * k, w = 0.05 * k, light = [540, 1900], lean = 0, seed = 5 } = o, lw = Math.max(4, k * 0.0085), pegs = [], bh = 0.17 * k; let s = "";
  for (let i = 0; i < 6; i++) {
    const x = cx + (i - 2.5) * gap + lean * i, l = h * PEGS[i] * (i === 3 ? 1.05 : 1), top = y - l, q = light[0] < x ? -1 : 1; pegs.push({ x, top, w });
    s += stick([x + J(seed + i, w * 0.12), y + bh * 0.2], [x + J(seed + i * 3, w * 0.35), top], w * 1.16, w * 0.92, { light: [x + q * 999, y - l / 2], edge: mix(K.rake, E.pool, 0.72), lw, seed: seed + i * 11, cracks: 7, fill: mix(K.rakeS, K.rake, 0.35), dark: M.rakeD });
    s += `<path d="${curve([[x + q * w * 0.47, y], [x + q * w * 0.43, y - l * 0.4], [x + q * w * 0.4, y - l * 0.86], [x + q * w * 0.31, y - l * 0.7], [x + q * w * 0.36, y - l * 0.2]], true, 0.8)}" fill="${E.flameL}" opacity=".85"/>`;
  }
  const b = [[cx - 3.6 * gap, y], [cx - gap, y - 5], [cx + gap * 1.4, y + 4], [cx + 3.6 * gap, y - 2], [cx + 3.6 * gap, y + bh], [cx, y + bh * 1.05], [cx - 3.6 * gap, y + bh]];
  s += `<path d="${curve(b, true, 0.3)}" fill="${mix(K.rakeS, K.rake, 0.3)}" stroke="${E.ink}" stroke-width="${r1(lw * 1.2)}"/><path d="${curve([[cx - 3.6 * gap, y + bh * 0.5], [cx - gap, y + bh * 0.4], [cx + gap, y + bh * 0.56], [cx + 3.6 * gap, y + bh * 0.42], [cx + 3.6 * gap, y + bh * 0.95], [cx - 3.6 * gap, y + bh * 0.95]], true, 0.4)}" fill="${M.rakeD}"/>`;
  let g = "", li = ""; for (let i = 0; i < 16; i++) { const x = cx + J(i * 3.3, 3.2) * gap, v = y + bh * (0.12 + 0.76 * hash(i * 4.7)), l = gap * (0.2 + 0.6 * hash(i * 1.9)); g += line([[x - l, v], [x, v + J(i, 5)], [x + l, v - 2]]); }
  for (let i = 0; i < 5; i++) { const x = cx + (i - 2) * gap; li += curve([[x - gap * 0.34, y + 8], [x, y + 6], [x + gap * 0.34, y + 8], [x + gap * 0.24, y + bh * 0.16], [x - gap * 0.24, y + bh * 0.16]], true, 0.5); }
  s += `<path d="${g}" fill="none" stroke="${E.ink}" stroke-width="${r1(lw * 0.5)}" stroke-linecap="round" opacity=".7"/><path d="${li}" fill="${mix(K.rake, E.pool, 0.72)}"/>`;
  for (const p of pegs) s += `<path d="${curve([[p.x - w * 0.86, y + bh * 0.08], [p.x, y + bh * 0.17], [p.x + w * 0.86, y + bh * 0.08]], false, 0.9)}" fill="none" stroke="${E.ink}" stroke-width="${r1(lw * 0.9)}" stroke-linecap="round"/>`;
  return { svg: `<g>${s}</g>`, at: { pegs, gaps: pegs.slice(1).map((p, i) => [pegs[i].x + w / 2, p.x - w / 2]), bar: [y, y + bh] } };
}
