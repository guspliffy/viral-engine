// Izanami: WHAT HANDS HOLD: comb, tooth, its little flame, the crawling rice ball, vine and grapes, the burnt teeth (A3, 22 Dec 2026).
// ============================== USAGE ==============================
//   import * as HE from "./iz-held.mjs";   IZ.mood() first. Screen px, pure functions of their numbers. Each returns { svg, at }.
//   comb({ x, y (middle of the BACK edge), size (its width in px; in the hair 0.24 k, in hands 260-420), ang (0 = teeth hang down), teeth 9 | 8 | 1 | 0, snap 0..1 (the end tooth, slot 9, bends and breaks off; at 1 it is gone: pass teeth 8 after), char 0..1 (burnt stumps where teeth are gone; on by itself for 1 and 0) })
//        at: { grip (back edge), end (root of the end tooth = where the fingers snap), endTip, last (root of the ONE tooth of shot 33), teeth: [[x, y]..] tips }
//   tooth({ x, y (held end), size (px of a WHOLE tooth), ang (0 = tip up), len 1..0.2 (burns away from the tip), glow 0..1 (0 cold, 0.4 red, 1 orange), burnt 0..1 })   at: { tip (flame stands here), base }
//   toothFlame({ x, y (foot of the flame), size (px, its height), t, breath -1..1 (+ = a breath from the left, it leans right; 0 calm), dying 0..1, seed, halo true })   at: { light (give it to every light: { kind: "flame", from: at.light }), tip }
//   riceBall({ x, y, r (105-240), crawl 0..1, t, seed, bite 0..1 })   at: { top, lip (a grain falls from here) }.   With crawl > 0 the grains are little pale bodies that shift, bend and turn
//   riceFall({ x, y, r (grain scale = the ball's r), u 0..1 (0 = in the ball, 1 = 9 r lower), n, seed })   grains that spill;  n: 1 = the one grain from his lip
//   vine({ from: [x, y], to: [x, y], k (px per hh of the hand that holds it), sag (hh), t, grapes 0..1 (leaves curl, buds swell into fat black grapes one after another), seed, n })   at: { mid, ends, cluster }   the torn wreath
//   grapes({ x, y (top of the stem), k, grow 0..1, n 14, bitten 0..1 (they vanish from below), ang, t, seed })   one fat cluster
//   burntRow({ from: [x, y], to: [x, y], n, size0, size1 (px length of a tooth at both ends), seed, glow (index of the one still warm, or none), lit [x, y] })   the row on the planks; at: { teeth: [[x, y, size]..] }
//   leaf(x, y, r, deg, { curl 0..1, dark }) -> svg string (also the wreath in his hair).     cord = HA.cordBand
// ===================================================================
import * as IZ from "../../legend-iz-look.mjs";
import { path, sample, tubePts, taperLine, ink, mixc, f1, smooth, cordBand } from "./iz-hands.mjs";
const { M, E, clamp, lerp, hash, uid } = IZ, D = Math.PI / 180, TAU = Math.PI * 2;
export const cord = cordBand;
const frame = (x, y, s, deg) => { const c = Math.cos(deg * D) * s, n = Math.sin(deg * D) * s; return (p) => [x + p[0] * c - p[1] * n, y + p[0] * n + p[1] * c, ...p.slice(2)]; };

export function leaf(x, y, r, deg, o = {}) {
  const c = clamp(o.curl ?? 0), T = frame(x, y, r, deg), b = 0.42 * c, L = [[0, 0, 1], [0.35, -0.27 * (1 - 0.4 * c)], [0.8, -0.2 + b * 0.5], [1.25 - c * 0.3, b * 1.4, 1], [0.8, 0.24 + b * 0.6], [0.35, 0.27]], g = o.dark ? M.leafD : M.leaf, w = Math.max(1.6, r * 0.075);
  return `<path d="${path(L.map(T))}" fill="${mixc(g, M.strawD, c * 0.6)}" stroke="${E.ink}" stroke-width="${f1(w)}" stroke-linejoin="round"/><path d="${path([[0.08, 0], [0.4, -0.2 * (1 - 0.4 * c)], [0.8, -0.13 + b * 0.5], [1.1 - c * 0.25, b * 1.25], [0.6, b * 0.4]].map(T))}" fill="${mixc(M.leafLit, M.straw, c * 0.6)}" opacity=".8"/>` + (r > 22 ? taperLine([[0.05, 0], [0.55, 0.02 + b * 0.3], [1.0, b]].map(T), w * 0.7, { col: M.leafD, a: 0, b: 0.6 }) : "");
}

export function comb(o) {
  const s = o.size, T = frame(o.x, o.y, s, o.ang ?? 0), n = o.teeth ?? 9, w = Math.max(2.2, Math.min(9, s * 0.028)), sn = clamp(o.snap ?? 0), ch = o.char ?? (n <= 1 ? 1 : 0.8), st = `stroke="${E.ink}" stroke-width="${f1(w)}" stroke-linejoin="round"`, N = 9, X = (i) => -0.415 + i * 0.83 / (N - 1), has = (i) => n >= 9 || (n === 8 ? i < 8 : n === 1 ? i === 0 : false);
  let r = "", tips = [];
  for (let i = 0; i < N; i++) {
    const x = X(i), h = 0.037, y0 = 0.2, y1 = 0.72 - 0.05 * Math.abs(i - 4) / 4 + 0.012 * (hash(i * 3.3 + 2) - 0.5);
    if (has(i)) {
      const b = i === 8 && n >= 9 ? sn : 0; if (b >= 1) { r += stump(i, x, y0); continue; }
      const a = -b * b * 34 * D, q = ([u, v, c]) => { const X0 = u - x, Y0 = v - y0 - 0.05; return T([x + X0 * Math.cos(a) - Y0 * Math.sin(a) + b * 0.02, y0 + 0.05 + X0 * Math.sin(a) + Y0 * Math.cos(a), ...(c ? [c] : [])]); };
      r += `<path d="${path([[x - h, y0, 1], [x - h * 0.95, 0.5], [x - h * 0.5, y1 - 0.03], [x, y1], [x + h * 0.5, y1 - 0.03], [x + h * 0.95, 0.5], [x + h, y0, 1]].map(q))}" fill="${M.comb}" ${st}/><path d="${path([[x + h * 0.1, y0, 1], [x + h * 0.2, 0.5], [x + h * 0.1, y1 - 0.05], [x + h * 0.7, 0.5], [x + h * 0.8, y0, 1]].map(q))}" fill="${M.combD}" opacity=".6"/>`; tips[i] = q([x, y1]).slice(0, 2);
      if (b > 0.2) r += taperLine([[x - h * 1.2, y0 + 0.055], [x, y0 + 0.035], [x + h * (b - 0.6) * 2, y0 + 0.06]].map(T), w * 0.9, { a: 0, b: 0.6 });
    } else r += stump(i, x, y0);
  }
  function stump(i, x, y0) { const h = 0.037, L = 0.055 + 0.04 * hash(i * 5.1 + 7), c = i === 8 && n === 8 ? 0.15 : ch; return `<path d="${path([[x - h, y0 - 0.02, 1], [x - h, y0 + L, 1], [x - h * 0.3, y0 + L * 0.55, 1], [x + h * 0.4, y0 + L * 1.1, 1], [x + h, y0 + L * 0.6, 1], [x + h, y0 - 0.02, 1]].map(T))}" fill="${mixc(M.comb, M.char, c)}" ${st}/>`; }
  const B = [[-0.5, 0.2, 1], [-0.51, 0.06], [-0.44, -0.05], [-0.22, -0.11], [0, -0.125], [0.22, -0.11], [0.44, -0.05], [0.51, 0.06], [0.5, 0.2, 1], [0.25, 0.225], [0, 0.23], [-0.25, 0.225]], id = uid("cb"), d = path(B.map(T));
  r += `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${M.comb}"/><g clip-path="url(#${id})"><path d="${path([[-0.52, 0.13], [0, 0.165], [0.52, 0.13], [0.55, 0.3], [-0.55, 0.3]].map(T))}" fill="${M.combD}" opacity=".7"/>`;
  if (s > 90) r += taperLine([[-0.4, 0.0], [-0.1, -0.055], [0.3, -0.03]].map(T), s * 0.02, { col: mixc(M.comb, M.tunicL, 0.6) }) + `<path d="${[-0.28, -0.14, 0, 0.14, 0.28].map((v) => path([[v - 0.035, 0.065], [v, 0.03], [v + 0.035, 0.065], [v, 0.1]].map((p) => T([...p, 1])))).join("")}" fill="${M.combD}"/>`;
  if (n <= 8 && ch > 0) r += (n === 8 ? [8] : [1, 2, 3, 4, 5, 6, 7, 8]).map((i) => `<path d="${path([[X(i) - 0.06, 0.25], [X(i) - 0.04, 0.15 + 0.03 * hash(i)], [X(i) + 0.01, 0.115 + 0.03 * hash(i + 9)], [X(i) + 0.05, 0.16], [X(i) + 0.06, 0.25]].map(T))}" fill="${M.char}" opacity="${n === 8 ? 0.35 : 0.8}"/>`).join("");
  r += `</g>` + ink(d, w);
  const P = (p) => T(p).slice(0, 2); return { svg: r, at: { grip: P([0, 0.02]), end: P([X(8), 0.24]), endTip: P([X(8), 0.7]), last: P([X(0), 0.24]), teeth: tips } };
}

export function tooth(o) {
  const s = o.size, T = frame(o.x, o.y, s, o.ang ?? 0), L = clamp(o.len ?? 1, 0.12, 1), g = clamp(o.glow ?? 0), w = Math.max(2, s * 0.03), h = 0.085, red = mixc("#7a1c18", E.flameEdge, clamp(g * 1.6 - 0.2)), hot = mixc(red, E.flameCore, clamp(g * 1.7 - 0.8)), b = clamp(o.burnt ?? (g > 0.3 || L < 1 ? 1 : 0)), yt = -L;
  const P = [[-h, 0.03, 1], [-h * 1.02, yt * 0.5], [-h * 0.72, yt + 0.06], [0, yt], [h * 0.72, yt + 0.06], [h * 1.02, yt * 0.5], [h, 0.03, 1], [0, 0.06]], id = uid("to"), d = path(P.map(T)), band = (y0, y1, c, op = 1) => `<path d="${path([[-0.2, y0 + 0.02], [-0.03, y0 - 0.025], [0.06, y0 + 0.03], [0.2, y0 - 0.01], [0.2, y1], [-0.2, y1]].map(T))}" fill="${c}" opacity="${op}"/>`;
  let r = g > 0.05 ? glowSpot(...T([0, yt + 0.08]), s * (0.35 + 0.5 * g), E.flameEdge, 0.65 * g) : "";
  r += `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${M.comb}"/><g clip-path="url(#${id})">${band(-0.02, 0.2, M.combD, 0)}<path d="${path([[h * 0.2, 0.1, 1], [h * 0.3, yt * 0.5], [h * 0.1, yt], [h * 2, yt, 1], [h * 2, 0.1, 1]].map(T))}" fill="${M.combD}" opacity=".55"/>`;
  if (b) r += band(yt + 0.3, yt - 0.1, M.combD) + band(yt + 0.22, yt - 0.1, M.char); if (g > 0.02) r += band(yt + 0.17 + 0.08 * g, yt - 0.1, red, clamp(g * 3)) + band(yt + 0.09 + 0.05 * g, yt - 0.1, hot, clamp(g * 1.6));
  return { svg: r + `</g>` + ink(d, w), at: { tip: T([0, yt]).slice(0, 2), base: [o.x, o.y] } };
}
const glowSpot = (x, y, r, col, op) => { const id = uid("gl"); return `<radialGradient id="${id}"><stop offset="0" stop-color="${col}" stop-opacity="${f1(op * 10) / 10}"/><stop offset=".45" stop-color="${col}" stop-opacity="${f1(op * 3.8) / 10}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient><circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="url(#${id})"/>`; };

export function toothFlame(o) {
  const t = o.t ?? 0, sd = o.seed ?? 3, dy = clamp(o.dying ?? 0), br = clamp(o.breath ?? 0, -1, 1), c = t * 4, i = Math.floor(c), u = smooth(c - i), H = (q) => { const v = (j) => hash(j * 7.13 + q * 3.7 + sd) * 2 - 1; return lerp(v(i), v(i + 1), u); };   // 0.25 s cells, eased into each other
  const calm = 1 - 0.55 * Math.abs(br), s = o.size * (1 + 0.1 * H(1) * calm) * (1 - 0.72 * dy) * (1 - 0.22 * Math.abs(br)), lean = br * 0.95 + 0.12 * H(2) + dy * 0.25 * H(5), bw = 0.175 * (1 - 0.25 * dy) * (1 + 0.08 * H(3)) * (1 + 0.12 * Math.abs(br));
  const P = (v, x, m) => { const b = lean * v * v; return [o.x + s * (x * bw * m * 2 + b * 0.75 + 0.05 * H(4) * Math.sin(v * 3)), o.y - s * v * (1 - 0.3 * Math.abs(lean) * v)]; };
  const F = (m, top, foot = -0.03) => path([P(foot, 0, m), P(0.07, 0.62, m), P(0.24, 1, m), P(0.46, 0.74, m), P(0.72, 0.28 + 0.06 * H(6), m), [...P(top, 0.02, m), 1], P(0.68, -0.3 + 0.06 * H(7), m), P(0.42, -0.82, m), P(0.21, -1, m), P(0.06, -0.6, m)]);
  const lx = P(0.35, 0, 1); let r = o.halo === false ? "" : glowSpot(lx[0], lx[1], s * 2.3, E.halo, 0.5 * (1 - 0.5 * dy)) + glowSpot(lx[0], lx[1], s * 0.95, E.flame, 0.6);
  r += `<path d="${F(1.14, 1.05, -0.05)}" fill="${E.flameEdge}"/><path d="${F(0.92, 0.95)}" fill="${E.flame}"/><path d="${F(0.56, 0.62, 0.0)}" fill="${E.flameCore}"/><path d="${path([P(-0.02, 0, 0.4), P(0.06, 0.55, 0.5), P(0.13, 0, 0.5), P(0.06, -0.55, 0.5)])}" fill="${E.flameEdge}" opacity=".5"/>`;
  if (H(8) > 0.55 && dy < 0.7) { const e = (H(8) - 0.55) * 2.2, p = P(1.1 + e * 0.5, 0.25, 1); r += `<path d="${path([[p[0], p[1] - s * 0.045], [p[0] + s * 0.02, p[1]], [p[0], p[1] + s * 0.03], [p[0] - s * 0.018, p[1]]])}" fill="${E.flame}" opacity="${f1(1 - e)}"/>`; }
  return { svg: r, at: { light: lx, tip: P(1, 0, 1) } };
}

// ---------- the rice
function grain(p, a, L, b) { const c = Math.cos(a) * L, s = Math.sin(a) * L; return `M${f1(p[0] - c)} ${f1(p[1] - s)}Q${f1(p[0] - s * b)} ${f1(p[1] + c * b)} ${f1(p[0] + c)} ${f1(p[1] + s)}`; }
export function riceBall(o) {
  const { x, y, r } = o, t = o.t ?? 0, sd = o.seed ?? 5, cr = clamp(o.crawl ?? 0), bite = clamp(o.bite ?? 0), id = uid("ri"), w = Math.max(3.5, Math.min(10, r * 0.036));
  const R = (a) => r * (0.985 + 0.03 * Math.sin(3 * a + 0.6) + 0.018 * Math.sin(7 * a + sd) + cr * 0.012 * Math.sin(11 * a + t * 5)), out = Array.from({ length: 22 }, (_, i) => { const a = i / 22 * TAU; return [x + Math.cos(a) * R(a) * 1.04, y + Math.sin(a) * R(a) * 0.96]; }), d = path(out);
  let s = `<path d="${d}" fill="${E.ink}" stroke="${E.ink}" stroke-width="${f1(w * 2)}"/><clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${M.riceD}"/><g clip-path="url(#${id})"><ellipse cx="${f1(x - r * 0.12)}" cy="${f1(y - r * 0.16)}" rx="${f1(r * 0.9)}" ry="${f1(r * 0.82)}" fill="${mixc(M.rice, M.riceD, 0.45)}"/></g>`;
  const N = o.n ?? 205, G = [], gl = r * 0.07, lay = [[], [], [], []];
  for (let i = 0; i < N; i++) {
    const q = Math.sqrt((i + 0.6) / N), a = i * 2.39996 + 0.22 * hash(i * 1.7 + sd), h1 = hash(i * 3.1 + sd), h2 = hash(i * 5.3 + sd), ph = t * (1.6 + 2.2 * h1) + h2 * TAU, act = cr * (0.45 + 0.55 * h2);
    const sl = 0.075 * act, px = x + r * 0.955 * 1.03 * q * Math.cos(a + sl * Math.sin(ph * 0.55)) + act * r * 0.035 * Math.sin(ph), py = y + r * 0.955 * 0.95 * q * Math.sin(a + sl * Math.sin(ph * 0.55)) + act * r * 0.03 * Math.cos(ph * 0.8 + 1);
    const an = h1 * Math.PI * 2 + act * (0.75 * Math.sin(ph * 0.7) + 0.25 * Math.sin(ph * 1.9)), be = 0.25 * (h2 - 0.5) + act * 0.95 * Math.sin(ph * 1.25), len = gl * (0.9 + 0.3 * h2) * (1 + cr * 0.42) * (1 - 0.14 * act * Math.abs(Math.sin(ph * 1.25)));
    const lit = (px - x) * 0.45 + (py - y) * 0.8, tone = lit > r * 0.42 ? 2 : lit > r * 0.02 + (h1 - 0.5) * r * 0.3 ? 1 : 0; lay[Math.floor(h2 * 3.999)].push({ p: [px, py], an, be, len, tone, h1 });
  }
  const cols = [mixc(M.rice, "#ffffff", 0.35), M.rice, mixc(M.rice, M.riceD, 0.42)], edge = mixc(M.riceD, M.hskinS, 0.55 + cr * 0.2);
  s += `<path d="${lay.flat().filter((g) => Math.hypot(g.p[0] - x, g.p[1] - y) > r * 0.78).map((g) => grain(g.p, g.an, g.len, g.be)).join("")}" fill="none" stroke="${E.ink}" stroke-width="${f1(gl * 1.42 + w * 2)}" stroke-linecap="round"/>`;
  for (const L of lay) {
    s += `<path d="${L.map((g) => grain(g.p, g.an, g.len, g.be)).join("")}" fill="none" stroke="${edge}" stroke-width="${f1(gl * 1.42 + w * 0.42)}" stroke-linecap="round"/>`;
    cols.forEach((c, j) => { const K = L.filter((g) => g.tone === j); if (K.length) s += `<path d="${K.map((g) => grain(g.p, g.an, g.len, g.be)).join("")}" fill="none" stroke="${c}" stroke-width="${f1(gl * 1.42)}" stroke-linecap="round"/>`; });
    if (cr > 0.05) {   // now they are bodies: rings across the back, a small dark head
      s += `<path d="${L.filter((g) => g.h1 < 0.62).map((g) => { const c = Math.cos(g.an), n = Math.sin(g.an); return [-0.35, 0.15, 0.6].map((v) => { const b = g.be * 0.5 * (1 - v * v), X = g.p[0] + c * g.len * v - n * g.len * b, Y = g.p[1] + n * g.len * v + c * g.len * b, z = gl * 0.5; return `M${f1(X - n * z)} ${f1(Y + c * z)}L${f1(X + n * z)} ${f1(Y - c * z)}`; }).join(""); }).join("")}" fill="none" stroke="${edge}" stroke-width="${f1(gl * 0.2)}" stroke-linecap="round" opacity="${f1(cr * 7) / 10}"/>`;
      s += `<path d="${L.map((g) => { const c = Math.cos(g.an), n = Math.sin(g.an), X = g.p[0] + c * g.len * 1.28, Y = g.p[1] + n * g.len * 1.28; return `M${f1(X)} ${f1(Y)}h.1`; }).join("")}" fill="none" stroke="${M.combD}" stroke-width="${f1(gl * 0.62)}" stroke-linecap="round" opacity="${f1(cr * 9) / 10}"/>`;
    }
  }
  if (bite) s += `<circle cx="${f1(x - r)}" cy="${f1(y - r * 0.5)}" r="${f1(r * 0.5 * bite)}" fill="${M.riceD}"/>`;
  return { svg: s, at: { top: [x, y - r * 0.96], lip: [x - r * 0.7, y - r * 0.66] } };
}
export function riceFall(o) {
  const { x, y, r } = o, u = clamp(o.u ?? 0), gl = r * 0.076, w = Math.max(2.5, r * 0.018); let s = "";
  for (let i = 0; i < (o.n ?? 7); i++) { const h = hash(i * 4.7 + (o.seed ?? 2)), h2 = hash(i * 8.3 + 1), v = clamp((u - h * 0.25 * (i ? 1 : 0)) / 0.75); if (v <= 0 && i) continue; const px = x + (i ? (h - 0.5) * r * 1.1 : 0) + v * (h2 - 0.5) * r * 0.5, py = y + v * v * r * 9, d = grain([px, py], h * 6 + v * 5 * (h2 - 0.3), gl * 1.3, 0.35 * Math.sin(v * 14 + i)); s += `<path d="${d}" fill="none" stroke="${E.ink}" stroke-width="${f1(gl * 1.42 + w * 2)}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${M.rice}" stroke-width="${f1(gl * 1.42)}" stroke-linecap="round"/>`; }
  return { svg: s, at: {} };
}

// ---------- vine and grapes
function berry(x, y, r, i = 0) { const w = Math.max(2, r * 0.13), wob = (a) => 1 + 0.045 * Math.sin(2 * a + i), P = Array.from({ length: 8 }, (_, j) => { const a = j / 8 * TAU; return [x + Math.cos(a) * r * wob(a) * 0.96, y + Math.sin(a) * r * wob(a) * 1.04]; }), T = frame(x, y, r, 0); return `<path d="${path(P)}" fill="${M.grapeD}" stroke="${E.ink}" stroke-width="${f1(w)}"/><path d="${path([[-0.78, 0.1], [-0.6, -0.6], [0, -0.84], [0.45, -0.6], [0.2, 0.1], [-0.3, 0.45]].map(T))}" fill="${M.grape}"/><path d="${path([[-0.55, -0.18], [-0.38, -0.55], [-0.05, -0.66], [-0.28, -0.38]].map(T))}" fill="${M.grapeL}"/>` + (r > 14 ? taperLine([[0.3, 0.72], [0.62, 0.45], [0.74, 0.1]].map(T), r * 0.12, { col: E.rimBlue }) : ""); }
export function grapes(o) {
  const n = o.n ?? 14, k = o.k, g = clamp(o.grow ?? 1), R = 0.105 * k, T = frame(o.x, o.y, 1, (o.ang ?? 0) + 2.2 * Math.sin((o.t ?? 0) * 1.7)), L = []; let row = 0, left = n;
  const rows = [3, 4, 3, 2, 1, 1]; for (let i = 0, y = 0.17 * k; left > 0; i++) { const m = Math.min(left, rows[Math.min(i, 5)]); for (let j = 0; j < m; j++) L.push([(j - (m - 1) / 2) * R * 1.72 + (hash(i * 5 + j * 3 + 1) - 0.5) * R * 0.4, y + (hash(i * 7 + j) - 0.5) * R * 0.5, i]); left -= m; y += R * 1.5; }
  const N = L.length, keep = N * (1 - clamp(o.bitten ?? 0)); let s = ink(path([[0, 0], [2, 0.09 * k], [0, 0.22 * k]].map(T), false), Math.max(4, 0.035 * k), { col: E.ink, swell: 0 }) + ink(path([[0, 0], [2, 0.09 * k], [0, 0.22 * k]].map(T), false), Math.max(2, 0.02 * k), { col: M.leaf, swell: 0 });
  L.map((p, i) => [p, i]).sort((a, b) => b[0][1] - a[0][1]).forEach(([p, i]) => { if (i >= keep) return; const v = clamp((g * (N + 4) - i) / 5), e = v < 1 ? smooth(v) * (1 + 0.16 * Math.sin(v * Math.PI)) : 1; if (e > 0.06) { const q = T([p[0] * (0.55 + 0.45 * e), p[1] * (0.7 + 0.3 * e)]); s += berry(q[0], q[1], R * e * (0.92 + 0.16 * hash(i + 3)), i); } });
  return { svg: s, at: { bottom: T([0, 0.17 * k + R * 6]) } };
}
export function vine(o) {
  const [a, b] = [o.from, o.to], k = o.k, sag = (o.sag ?? 0.35) * k, t = o.t ?? 0, g = clamp(o.grapes ?? 0), sd = o.seed ?? 4, n = o.n ?? 9, q = (u) => [lerp(a[0], b[0], u) + 0.03 * k * Math.sin(u * 9 + sd), lerp(a[1], b[1], u) + sag * 4 * u * (1 - u) + 0.03 * k * Math.sin(u * 7 + t * 1.3)], C = Array.from({ length: 13 }, (_, i) => q(i / 12)), w = Math.max(3, 0.016 * k);
  let s = `<path d="${path(tubePts(C, (u) => 0.022 * k + w * 0.8))}" fill="${E.ink}"/><path d="${path(tubePts(C, () => 0.022 * k))}" fill="${mixc(M.leaf, M.strawD, g * 0.5)}"/>`, clus = "";
  for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, p = q(u), h = hash(i * 3.3 + sd), sg = i % 2 ? 1 : -1, gone = clamp(g * 1.5 - h * 0.5); s += leaf(p[0], p[1], 0.17 * k * (0.85 + 0.35 * h) * (1 - 0.45 * gone), (Math.atan2(b[1] - a[1], b[0] - a[0]) / D) + sg * (52 + 26 * h) + 5 * Math.sin(t * 2 + i), { curl: gone, dark: h > 0.6 }); }
  if (g > 0.02) [0.5, 0.24, 0.76].forEach((u, j) => { const p = q(u); clus += grapes({ x: p[0], y: p[1], k: k * (j ? 0.78 : 1), grow: clamp(g * 1.35 - j * 0.17), n: j ? 9 : 14, t: t + j, seed: j }).svg; });
  return { svg: s + clus, at: { mid: q(0.5), ends: [a, b], cluster: q(0.5) } };
}

export function burntRow(o) {
  const L = []; let s = ""; const n = o.n ?? 24;
  for (let i = 0; i < n; i++) { const u = i / Math.max(1, n - 1), z = lerp(o.size0 ?? 60, o.size1 ?? 60, u), v = (o.size1 ?? 60) === (o.size0 ?? 60) ? u : (Math.pow((o.size1) / (o.size0), u) - 1) / (o.size1 / o.size0 - 1), h = hash(i * 3.7 + (o.seed ?? 1)), h2 = hash(i * 6.1 + 2); L.push([lerp(o.from[0], o.to[0], v) + (h - 0.5) * z * 0.12, lerp(o.from[1], o.to[1], v) + (h2 - 0.5) * z * 0.14, z, h, h2, i]); }
  for (const [x, y, z, h, h2, i] of L.slice().sort((a, b) => a[1] - b[1])) {
    const T = frame(x, y, z, -8 + (h - 0.5) * 30), l = 0.55 + 0.4 * h2, w = Math.max(1.8, z * 0.035), P = [[-0.09, 0, 1], [-0.1, -l * 0.5], [-0.07, -l + 0.05], [-0.01, -l + 0.02, 1], [0.03, -l - 0.02], [0.075, -l + 0.08], [0.1, -l * 0.5], [0.09, 0, 1], [0, 0.03]];
    s += `<ellipse cx="${f1(x + z * 0.05)}" cy="${f1(y + z * 0.02)}" rx="${f1(z * 0.22)}" ry="${f1(z * 0.05)}" fill="${E.ink}" opacity=".35"/><path d="${path(P.map(T))}" fill="${M.char}" stroke="${E.ink}" stroke-width="${f1(w)}" stroke-linejoin="round"/><path d="${path([[-0.09, 0, 1], [-0.095, -l * 0.3], [-0.02, -l * 0.42, 1], [0.03, -l * 0.27, 1], [0.095, -l * 0.36], [0.09, 0, 1], [0, 0.03]].map(T))}" fill="${M.combD}"/>` + taperLine([[-0.05, -l * 0.4], [-0.055, -l * 0.7], [-0.03, -l * 0.9]].map(T), z * 0.03, { col: M.clawL, a: 0.3, b: 0.3 });
    if (o.glow === i) s += tooth({ x, y, size: z, len: l, ang: -8 + (h - 0.5) * 30, glow: 0.35 }).svg;
  }
  return { svg: s, at: { teeth: L.map((p) => p.slice(0, 3)) } };
}
