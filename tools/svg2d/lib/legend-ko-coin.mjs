// The coin game (Kokkuri-san): THE PAPER, THE WORDS, THE GATE, THE COIN, THE WAX (H1, 25 Dec 2026). Truth: DESIGN.md, keys p3 n1 p5 p27; places from legend-ko-plan.mjs (KP).
// ============================== USAGE ==============================
//   import * as KC from "./legend-ko-coin.mjs";      KL.resetIds(), KL.mood() first. Order: table -> KC.paper -> KC.coin -> fingers.      Both return { svg, at }.
//   paper(view, { t, scratch, claw 0..1, wax, crease 0..1, creaseAt: [u, v], shadow = 1 })      the old thin sheet in that view's perspective, NO, YES and the red gate brushed on it. view = any KP view with a paper.
//        scratch  the dark line the coin leaves: [[u, v], ...] = the way so far, ending at the coin (it only grows, nothing jumps), or several ways: [[[u, v], ..], [[u, v], ..]]. KC.way(a, b, u, bow) makes one.
//        claw     the four claw scratches of 11: 0 none .. 1 through the whole sheet (between the two words); they stay at 1 afterwards
//        wax      drops of wax on the sheet: [[u, v, r (in u, .008-.03)], ...]; cool 0..1 (hot and glossy .. cooled)
//        crease   folds pushed up in front of the coin while it scrapes (creaseAt)
//   coin(view, [u, v], { wax 0..1 (how much of it is covered: from the candle's side; .35 one run, 1 all but the bright rim), cool 0..1, ang (deg: the coin turns, its dents turn with it), tilt (deg: it rocks), dip (px down, under a press), wet 0..1 (a dark wet
//        print in the middle), groove: { from: [x, y], to: [x, y], w } (track of a finger in the wax, coin units), t, shadow = 1, noTop })
//      -> { svg, at: { c: [x, y], rx, ry, h (thickness px), p([x, y]) } }      p = a point of the top face in COIN UNITS (0,0 middle, 1 = the rim; x right, y toward us) -> screen.   Fingers go there.
//   coinPt(view, [u, v], [x, y], { dip, tilt })   the same point without drawing.
//   waxOn(view, [[u, v, r], ...], { cool, t })    the drops alone (also on the bare table: any u, v)
//   way([u, v], [u, v], u 0..1, bow = 0)          points of a way from a to b, u of it done (bow = sideways, in u)
//   RAM [u, v]            shot 11 / 12 / 15 start: the coin against the candle's dish. USE THIS instead of KP.SPOT.candle (that is the middle of the dish: the coin would vanish under it)
//   steam(x, y, w, h, t, a = 1, seed)             hot wax: 3 thin hand-drawn wisps (hard shapes, low opacity)
//   Coin = plain worn bronze, no hole, no writing. Weight: paper 35 KB, coin 8 KB, with wax 16 KB.  Pure in (t, numbers).
import * as KL from "./legend-ko-look.mjs";
import * as KP from "./legend-ko-plan.mjs";
import { path, f1, form, strokeIn, ss, l2 } from "./folklore/cast/ko-finger.mjs";
const { M, E, clamp, lerp, mix, hash } = KL, D = Math.PI / 180, PW = 1180, PH = 920;      // pen space = the paper in the view TOP, px
export const RAM = [0.055, 0.55];      // where the coin really stops in 11: its edge hits the edge of the candle's dish (KP.SPOT.candle is the middle of the dish, the coin would lie under it)
const jt = (s, a = 1) => (hash(s) * 2 - 1) * a;
const map = (view) => (x, y) => KP.at(view, x / PW, y / PH);
const size = (view) => KP.scale(view, 0.5, 0.6)[0] / PW;      // 1 = as big as in TOP

// ---------- the brush. A stroke in pen space; every point goes through W, so the ink lies on the paper
function brush(W, P, w, seed, k, { col = M.word, dry = 0.5, hold = 0.12 } = {}) {
  const C = [], n = P.length > 3 ? (k > 0.6 ? 13 : 9) : k > 0.6 ? 7 : 5, seg = []; let L = 0; for (let i = 1; i < P.length; i++) { const d = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); seg.push(d); L += d; }
  const raw = (s) => { let d = s * L, i = 0; while (i < seg.length - 1 && d > seg[i]) d -= seg[i++]; return l2(P[i], P[i + 1], clamp(d / seg[i])); };
  for (let i = 0; i <= n; i++) { const s = i / n, a = raw(clamp(s - 0.07)), b = raw(clamp(s + 0.07)), m = raw(s), c = [(a[0] + b[0] + m[0] * 2) / 4, (a[1] + b[1] + m[1] * 2) / 4], q = P.length > 3 ? c : m, l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; C.push([q[0], q[1], (b[0] - a[0]) / l, (b[1] - a[1]) / l]); }
  const off = (i, q, e = 0) => [C[i][0] - C[i][3] * q + C[i][2] * e, C[i][1] + C[i][2] * q + C[i][3] * e], H = (s) => w / 2 * (1.06 - 0.22 * s + (s < hold ? 0.12 * Math.sin(s / hold * Math.PI) : 0));
  const A = [], B = []; for (let i = 0; i <= n; i++) { const s = i / n; A.push(off(i, -H(s) * (1 + jt(seed + i, 0.09)))); B.push(off(i, H(s) * (1 + jt(seed + i * 3 + 50, 0.09)))); }
  const h1 = H(1), end = [[-0.8, 0.1], [-0.55, 0.5], [-0.3, 0.12], [0.0, 0.62], [0.25, 0.2], [0.55, 0.42], [0.8, 0]].map(([q, e], i) => off(n, q * h1, e * w * dry * (0.6 + 0.8 * hash(seed + i * 9)))), h0 = H(0), beg = [[0.72, -0.22], [0.15, -0.36], [-0.4, -0.3], [-0.85, -0.14]].map(([q, e], i) => off(0, q * h0, e * w * (0.7 + 0.6 * hash(seed + i * 4)) * 0.8));
  let s = `<path d="${path([...A, ...end, ...B.reverse(), ...beg].map((p) => W(...p)))}" fill="${col}"/>`; if (k < 0.3) return s;
  for (let j = 0; j < (k > 0.6 ? 5 : 2); j++) {      // dry bristles: slits of paper in the second half, loose hairs beside the stroke
    const q = lerp(-0.72, 0.72, (j + 0.5 * hash(seed + j)) / (k > 0.6 ? 4.4 : 2)), i0 = Math.round(n * (0.42 + 0.3 * hash(seed + j * 5))), pts = []; for (let i = i0; i <= n; i += 2) pts.push(W(...off(i, q * H(i / n)))); pts.push(W(...off(n, q * h1, w * dry * 0.4))); if (pts.length > 2) s += strokeIn(pts, w * 0.1 * k * (0.6 + 0.7 * hash(seed + j * 7)), { col: M.paper, a: 0.5, b: 0.2, op: 0.85 });
  }
  for (const sd of [-1, 1]) { const i0 = Math.round(n * (0.15 + 0.4 * hash(seed + sd))), i1 = Math.min(n, i0 + 4); s += strokeIn([i0, (i0 + i1) >> 1, i1].map((i) => W(...off(i, sd * H(i / n) * 1.16))), w * 0.08 * k, { col, op: 0.8 }); }
  return s;
}
const ring = (cx, cy, rx, ry, a0, a1, n = 9) => Array.from({ length: n + 1 }, (_, i) => { const a = lerp(a0, a1, i / n) * D; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]; });
const GLYPH = {      // box 0..1 x 0..1
  no: [[[0.075, 0.03], [0.05, 0.5], [0.03, 0.97]], [[0.09, 0.04], [0.24, 0.5], [0.385, 0.95]], [[0.415, 0.0], [0.405, 0.5], [0.385, 0.99]], ring(0.76, 0.52, 0.185, 0.42, -115, 250, 12)],
  yes: [[[0.015, 0.02], [0.085, 0.24], [0.165, 0.45]], [[0.315, -0.02], [0.215, 0.36], [0.135, 0.98]], [[0.43, 0.03], [0.42, 0.5], [0.425, 0.97]], [[0.42, 0.07], [0.52, 0.055], [0.645, 0.03]], [[0.43, 0.49], [0.52, 0.47], [0.61, 0.45]], [[0.42, 0.93], [0.54, 0.93], [0.665, 0.9]],
    [[0.965, 0.13], [0.9, 0.04], [0.8, 0.05], [0.735, 0.16], [0.75, 0.32], [0.85, 0.45], [0.955, 0.6], [0.975, 0.79], [0.9, 0.94], [0.79, 0.96], [0.715, 0.85]]],
};
function word(W, key, k) {
  const [u, v, a, b] = KP.WORD[key], x = (u - a / 2) * PW, y = (v - b / 2) * PH, w = a * PW, h = b * PH;
  return GLYPH[key].map((P, i) => brush(W, P.map((p) => [x + p[0] * w, y + p[1] * h]), 33 - (i % 3) * 2.5, (key === "no" ? 11 : 71) + i * 13, k, { dry: P.length > 9 ? 0.75 : 0.5 })).join("");
}
function gate(W, k) {
  const [u, v, a, b] = KP.WORD.gate, x = u * PW, y = (v - b / 2) * PH, w = a * PW / 2, h = b * PH, o = { col: M.gate, dry: 0.35 }, q = (P, wd, s) => brush(W, P.map(([p, r]) => [x + p * w, y + r * h]), wd, s, k * 0.8, o);
  return q([[-0.6, 0.12], [-0.64, 0.5], [-0.72, 1]], 13, 5) + q([[0.6, 0.12], [0.64, 0.5], [0.72, 1]], 13, 8) + q([[-0.88, 0.38], [0, 0.375], [0.88, 0.38]], 10, 21) + q([[0, 0.12], [0, 0.24], [0, 0.36]], 10, 27) + q([[-1.08, -0.02], [-0.6, 0.075], [0, 0.09], [0.6, 0.075], [1.08, -0.02]], 17, 33);
}

// ---------- the sheet
const EDGE = (() => { const P = [], side = (x0, y0, x1, y1, n, s) => { for (let i = 0; i < n; i++) { const u = i / n, d = i ? jt(s + i * 3.1, 7) + (hash(s + i * 7) > 0.8 ? 9 : 0) : 0, l = Math.hypot(x1 - x0, y1 - y0), nx = -(y1 - y0) / l, ny = (x1 - x0) / l; P.push([lerp(x0, x1, u) + nx * d, lerp(y0, y1, u) + ny * d]); } }; side(4, 2, PW - 6, 6, 17, 3); side(PW - 6, 6, PW, PH - 4, 13, 41); side(PW, PH - 4, 2, PH, 17, 83); side(2, PH, 4, 2, 13, 131); return P; })();
export const way = (a, b, u = 1, bow = 0) => { const n = Math.max(1, Math.ceil(clamp(u) * 16)), dx = b[0] - a[0], dy = b[1] - a[1]; return Array.from({ length: n + 1 }, (_, i) => { const s = clamp(u) * i / n, q = bow * Math.sin(Math.PI * s), l = Math.hypot(dx, dy) || 1; return [a[0] + dx * s - dy / l * q, a[1] + dy * s + dx / l * q]; }); };
function scrape(W, P, k, seed) {      // many hairs, each begins and ends at its own fixed place of the way
  const Q = P.map(([u, v]) => [u * PW, v * PH]), A = [0]; for (let i = 1; i < Q.length; i++) A.push(A[i - 1] + Math.hypot(Q[i][0] - Q[i - 1][0], Q[i][1] - Q[i - 1][1])); const L = A[A.length - 1]; if (L < 8) return "";
  const pt = (d, q) => { let i = 0; while (i < A.length - 2 && A[i + 1] < d) i++; const a = Q[i], b = Q[i + 1], l = A[i + 1] - A[i] || 1, v = (d - A[i]) / l, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l; return W(a[0] + (b[0] - a[0]) * v + nx * q, a[1] + (b[1] - a[1]) * v + ny * q); };
  let s = ""; const n = k > 0.6 ? 13 : k > 0.3 ? 8 : 4, R = KP.RU * PW * 0.62;
  for (let j = 0; j < n; j++) { const c = (j + 0.5) / n * 2 - 1, d0 = Math.abs(c) * 170 * (0.5 + hash(seed + j)) + 10 * hash(j), pts = []; if (d0 > L - 6) continue; const L1 = Math.max(d0 + 5, L - 58 * hash(seed + j * 13)), N = Math.max(2, Math.min(9, Math.ceil((L1 - d0) / 70))); for (let i = 0; i <= N; i++) { const d = lerp(d0, L1, i / N); pts.push(pt(d, c * R * (0.35 + 0.65 * ss(0, 420, d)) + 5 * Math.sin(d / 47 + j * 2) + 3 * Math.sin(d / 19 + j))); } s += strokeIn(pts, (9 + 15 * hash(seed + j * 3)) * k * (1 - 0.45 * Math.abs(c)), { col: M.word, a: 0.8, b: 0.04, op: 0.82 }); }
  for (let j = 0; j < (k > 0.4 ? 22 : 6); j++) { const d = 40 + j * 37 + 20 * hash(seed + j * 11), q = jt(seed + j * 5, R * 1.9); if (d > L) break; const p = pt(d, q); s += `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1((1.4 + 3.2 * hash(j + seed)) * k)}" fill="${M.word}"/>`; }
  return s;
}
export function paper(view, o = {}) {
  const { t = 0, claw = 0, crease = 0, shadow = 1 } = o, W = map(view), k = size(view), fine = k > 0.45, w = lerp(3.5, 6.5, clamp(k)), line = (P, wd, col, op, e = {}) => strokeIn(P.map((p) => W(...p)), Math.max(1, wd * k), { col, op, ...e }), poly = (P) => path(P.map((p) => W(...(p[2] ? p : p)))), area = (P, col, op) => `<path d="${poly(P)}" fill="${col}" opacity="${op}"/>`;
  let s = "";
  // tone: darker toward the edge away from the candle (east), folds as hard facets
  const X = [0, 290, 600, 885, PW], Y = [0, 470, PH], fold = (i, j) => [X[i] + (j === 1 ? jt(i * 7 + 3, 12) : 0), Y[j] + jt(i * 3 + j * 11, 10) * (j === 1 ? 1 : 0)];
  for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { const lit = (i + j) % 2 === 0; s += `<path d="M${[fold(i, j), fold(i + 1, j), fold(i + 1, j + 1), fold(i, j + 1)].map((p) => W(...p).map(f1).join(" ")).join("L")}Z" fill="${lit ? M.paperL : M.paperD}" opacity="${lit ? 0.5 : 0.17 + i * 0.05}"/>`; }
  s += area([[PW * 0.8, -20], [PW + 30, -20], [PW + 30, PH + 20], [PW * 0.64, PH + 20], [PW * 0.74, PH * 0.86], [PW * 0.86, PH * 0.74], [PW * 0.9, PH * 0.5], [PW * 0.92, PH * 0.2]], M.paperD, 0.45);
  s += area([[-20, PH * 0.66], [60, PH * 0.72], [90, PH * 0.86], [190, PH * 0.9], [240, PH + 20], [-20, PH + 20]], M.paperD, 0.6) + area([[-20, -20], [250, -20], [170, 50], [70, 60], [60, 150], [-20, 190]], M.paperD, 0.5) + area([[PW * 0.5, PH + 20], [PW * 0.55, PH * 0.955], [PW * 0.68, PH * 0.93], [PW * 0.8, PH + 20]], M.paperD, 0.5);
  s += area([[330, 760], [420, 720], [560, 742], [600, 800], [520, 850], [380, 838]], M.paperD, 0.16) + area([[70, 190], [150, 150], [260, 172], [270, 250], [170, 290], [80, 262]], M.paperD, 0.14);      // old tea stains
  for (let i = 1; i < 4; i++) { const P = [fold(i, 0), [(fold(i, 0)[0] + fold(i, 1)[0]) / 2 + jt(i, 5), 235], fold(i, 1), [(fold(i, 1)[0] + fold(i, 2)[0]) / 2 + jt(i + 9, 5), 700], fold(i, 2)]; s += line(P, 5, mix(M.paperD, M.word, 0.25), 0.7, { a: 0.02, b: 0.02 }) + line(P.map((p) => [p[0] + 5, p[1]]), 4, M.paperL, 0.9, { a: 0.02, b: 0.02 }); }
  { const P = [0, 1, 2, 3, 4].map((i) => fold(i, 1)); s += line(P, 5, mix(M.paperD, M.word, 0.25), 0.7, { a: 0.02, b: 0.02 }) + line(P.map((p) => [p[0], p[1] + 5]), 4, M.paperL, 0.9, { a: 0.02, b: 0.02 }); }
  const CR = [[60, 330, 40, 150], [130, 640, -60, 120], [1080, 300, 50, -150], [1120, 640, -120, 70], [430, 890, 60, -90], [760, 880, -30, -110], [940, 60, -70, 80], [330, 40, 50, 80], [40, 820, 130, -50], [1140, 850, -140, -60], [660, 640, 120, 30], [140, 90, 70, 90]];
  if (k > 0.25) CR.forEach(([x, y, dx, dy], i) => { const m = [x + dx * 0.5 - dy * 0.14, y + dy * 0.5 + dx * 0.14]; s += line([[x, y], m, [x + dx, y + dy]], 5, mix(M.paperD, M.word, 0.35), 0.75, { a: 0.1, b: 0.9 }); if (fine) s += area([[x, y], m, [x + dx, y + dy], [m[0] + dy * 0.16 + 6, m[1] - dx * 0.16 + 6]], M.paperD, 0.32) + line([[x + 7, y + 4], [m[0] + 7, m[1] + 4], [x + dx, y + dy]], 4, M.paperL, 0.9); });
  if (fine) for (let i = 0; i < 30; i++) { const x = 30 + hash(i * 3.3) * (PW - 60), y = 30 + hash(i * 5.7) * (PH - 60), a = hash(i) * 6.3, l = 8 + 22 * hash(i * 9); s += `<path d="M${W(x, y).map(f1).join(" ")}L${W(x + Math.cos(a) * l, y + Math.sin(a) * l).map(f1).join(" ")}" stroke="${i % 3 ? M.paperD : M.paperL}" stroke-width="${f1(1.6 * k + 0.4)}" opacity="${i % 3 ? 0.6 : 0.9}"/>`; }
  if (crease > 0.01 && o.creaseAt) { const [cx, cy] = [o.creaseAt[0] * PW, o.creaseAt[1] * PH]; for (let i = 0; i < 7; i++) { const a = (-75 + i * 25 + jt(i, 8)) * D, r0 = 120, r1 = r0 + (90 + 130 * hash(i + 4)) * crease, p = (r, e = 0) => [cx + Math.cos(a + e) * r, cy + Math.sin(a + e) * r]; s += area([p(r0, -0.07), p(lerp(r0, r1, 0.5), -0.11), p(r1), p(lerp(r0, r1, 0.5), 0.02)], M.paperD, f1(crease * 6) / 10) + line([p(r0), p(lerp(r0, r1, 0.5), 0.03), p(r1)], 6 * crease, mix(M.paperD, M.word, 0.4), 0.8, { a: 0.05, b: 0.8 }) + line([p(r0, 0.05), p(lerp(r0, r1, 0.5), 0.08), p(r1)], 6 * crease, M.paperL, 1, { a: 0.05, b: 0.8 }); } }
  s += gate(W, k) + word(W, "no", k) + word(W, "yes", k);
  const S = o.scratch ?? []; if (S.length > 1 || Array.isArray(S[0]?.[0])) (Array.isArray(S[0][0]) ? S : [S]).forEach((P, i) => { if (P.length > 1) s += scrape(W, P, k, 7 + i * 31); });
  if (claw > 0.01) for (let i = 0; i < 4; i++) {      // four gouges: a torn dark slit with a lifted light lip
    const e = clamp(claw * 1.25 - i * 0.07), q = (i - 1.5) * 34, n = 7, P = Array.from({ length: n + 1 }, (_, j) => { const v = j / n * e * (1 - 0.05 * ((i * 2) % 3)), y = v * PH * 1.02 - 8; return [PW * (0.69 - 0.4 * v - 0.05 * Math.sin(v * 3.1)) + q * (1 - 0.15 * v) + jt(i * 9 + j, 4), y]; }); if (e < 0.03) continue;
    s += line(P.map((p) => [p[0] + 9, p[1] + 3]), 13, M.paperL, 1, { a: 0.1, b: 0.25 }) + line(P, 15, E.ink, 0.95, { a: 0.08, b: 0.3 }) + line(P.map((p) => [p[0] - 9, p[1] - 3]), 5, M.paperD, 1, { a: 0.1, b: 0.4 });
  }
  if (o.wax?.length) s += waxOn(view, o.wax, { cool: o.cool ?? 0, t }).svg;
  const d = path(EDGE.map((p) => W(...p))), e = W(PW * 0.5 + 16, PH * 0.5), c0 = W(PW * 0.5, PH * 0.5), sh = `<path d="${d}" transform="translate(${f1((e[0] - c0[0]) * 1.2)} ${f1((e[1] - c0[1]) * 1.2 + lerp(5, 13, clamp(k)))})" fill="${E.ink}" opacity=".45"/>`;
  return { svg: `<g>${shadow ? sh : ""}${form(d, null, M.paper, w * 0.8, { inside: s })}</g>`, at: { p: (u, v) => KP.at(view, u, v), k } };
}

// ---------- wax drops on the sheet or the table
const drop = (c, rx, ry, seed, cool, w) => {
  const P = Array.from({ length: 10 }, (_, i) => { const a = i / 10 * 6.2832, r = 1 + jt(seed + i, 0.12); return [c[0] + Math.cos(a) * rx * r, c[1] + Math.sin(a) * ry * r]; }), lit = mix(M.wax, E.glint, 0.35);
  return form(path(P), lit, M.waxD, w, { mv: [-rx * 0.12, -ry * 0.22], inside: `<path d="${path([[c[0] - rx * 0.62, c[1] - ry * 0.1], [c[0] - rx * 0.3, c[1] - ry * 0.62], [c[0] + rx * 0.25, c[1] - ry * 0.6], [c[0] - rx * 0.2, c[1] - ry * 0.3]])}" fill="${M.waxL}" opacity="${f1(10 - cool * 5) / 10}"/>`, col: mix(E.ink, M.waxD, 0.12) });
};
export function waxOn(view, L, { cool = 0 } = {}) { return { svg: L.map(([u, v, r], i) => { const [su, sv] = KP.scale(view, u, v); return r > 0.002 ? drop(KP.at(view, u, v), r * su * (KP.VIEWS[view].side ? 1.28 : 1), r * sv * (KP.VIEWS[view].side ? 0.78 : 1.28), i * 7 + 3, cool, Math.max(1.6, su * 0.0028)) : ""; }).join("") }; }

// ---------- the coin
const geo = (view, uv, o = {}) => { const c = KP.coin(view, uv), f = clamp(c.ry / c.rx), side = Math.sqrt(Math.max(0, 1 - f * f)), h = c.rx * Math.max(0.05, 0.19 * side); return { ...c, y: c.y + (o.dip ?? 0), f, side, h }; };
export function coinPt(view, uv, [x, y], o = {}) { const g = geo(view, uv, o), a = (o.tilt ?? 0) * D, dx = x * g.rx, dy = y * g.ry; return [g.x + dx * Math.cos(a) - dy * Math.sin(a), g.y + dx * Math.sin(a) + dy * Math.cos(a)]; }
const ell = (x, y, rx, ry) => `M${f1(x - rx)} ${f1(y)}a${f1(rx)} ${f1(ry)} 0 1 0 ${f1(2 * rx)} 0a${f1(rx)} ${f1(ry)} 0 1 0 ${f1(-2 * rx)} 0z`;
export function coin(view, uv, o = {}) {
  const { wax = 0, cool = 0, ang = 0, tilt = 0, wet = 0, t = 0, shadow = 1 } = o, g = geo(view, uv, o), { x, y, rx, ry, h, side } = g, V = KP.VIEWS[view], fine = rx > 70, big = rx > 200, w = Math.max(2.6, Math.min(11, rx * 0.045));
  const p = (a, r = 1) => [x + Math.cos(a * D) * rx * r, y + Math.sin(a * D) * ry * r], mk = (px, py) => { const c = Math.cos(ang * D), s = Math.sin(ang * D); return [x + (px * c - py * s) * rx, y + (px * s + py * c) * ry]; }, arc = (a0, a1, r, n = 9) => Array.from({ length: n + 1 }, (_, i) => p(lerp(a0, a1, i / n), r));
  const cs = V.flip ? 1 : -1, back = V.side ? 1 : 0, L = back ? 90 : cs < 0 ? 200 : -20;      // where the candle stands: the angle of the light on the face (0 right, 90 toward us)
  let s = "";
  if (shadow) { const dx = back ? 0 : -cs * rx * 0.13, dy = back ? -ry * 0.05 : h * 0.55; s += `<path d="${ell(x + dx, y + h + dy * 0.6, rx * 1.05, ry * 1.06)}" fill="${E.ink}" opacity=".55"/>`; }
  // the edge
  const body = `M${f1(x - rx)} ${f1(y)}v${f1(h)}a${f1(rx)} ${f1(ry)} 0 0 0 ${f1(2 * rx)} 0v${f1(-h)}a${f1(rx)} ${f1(ry)} 0 0 0 ${f1(-2 * rx)} 0z`;
  let e = `<path d="${path([...arc(150, 95, 1).map((q) => [q[0], q[1] + h * 0.1]), ...arc(95, 150, 1).map((q) => [q[0], q[1] + h * 1.05])])}" fill="${M.coin}"/><path d="${path([...arc(cs < 0 ? 172 : 8, cs < 0 ? 140 : 40, 1).map((q) => [q[0], q[1] + h * 0.16]), ...arc(cs < 0 ? 140 : 40, cs < 0 ? 172 : 8, 1).map((q) => [q[0], q[1] + h * 0.92])])}" fill="${M.coinL}" opacity=".8"/>`;
  if (fine && side > 0.2) for (let i = 0; i < (big ? 46 : 24); i++) { const a = lerp(4, 176, i / (big ? 45 : 23)) + ang % 4, q = p(a); if (hash(i * 3 + 1) < 0.2) continue; e += `<path d="M${f1(q[0])} ${f1(q[1] + h * 0.24)}v${f1(h * (0.4 + 0.25 * hash(i)))}" stroke="${M.coinD}" stroke-width="${f1(rx * 0.012)}"/>`; }
  const od = side > 0.1 ? body : ell(x, y + h, rx, ry); s += form(od, null, M.coinE, w, { inside: e, open: od + ell(x, y, rx, ry) });
  // the face: raised rim, a sunk field, worn light, patina, dents
  let f = `<path d="${ell(x, y, rx, ry)}" fill="${M.coin}"/><path d="${path([...arc(L - 88, L + 88, 1.03, 10), ...arc(L + 88, L - 88, 0.9, 10)])}" fill="${M.coinL}"/>`;
  f += `<path d="${ell(x, y, rx * 0.895, ry * 0.88)}" fill="${M.coinD}"/><path d="${ell(x - Math.cos(L * D) * -rx * -0.022, y + Math.max(ry * 0.025, rx * 0.012), rx * 0.86, ry * 0.85)}" fill="${M.coin}"/>`;
  const blob = (cx, cy, r, sd, col, op, sq = 0.7) => `<path d="${path(Array.from({ length: 8 }, (_, i) => { const a = i / 8 * 6.2832, q = r * (1 + jt(sd + i, 0.28)); return mk(cx + Math.cos(a) * q, cy + Math.sin(a) * q * sq); }))}" fill="${col}" opacity="${op}"/>`, pat = mix(M.coinD, M.pyj, 0.35);
  f += blob(-0.42, -0.28, 0.26, 3, pat, 0.4) + blob(0.38, 0.34, 0.24, 13, pat, 0.45) + blob(0.3, -0.42, 0.2, 23, M.coinD, 0.4) + blob(-0.24, 0.42, 0.2, 33, M.coinE, 0.7);
  { const a = L * D, c = [x + Math.cos(a) * rx * 0.34, y + Math.sin(a) * ry * 0.34]; f += `<path d="${path(Array.from({ length: 10 }, (_, i) => { const b = i / 10 * 6.2832, r = 0.4 + jt(i + 5, 0.07); return [c[0] + Math.cos(b) * rx * r * 1.05, c[1] + Math.sin(b) * ry * r]; }))}" fill="${mix(M.coin, M.coinL, 0.55)}" opacity=".75"/>`; }      // where thumbs have worn it bright
  if (fine) { [[-0.3, 0.1, 0.16, 20], [0.12, -0.3, 0.12, -40], [0.45, 0.02, 0.14, 70], [-0.05, 0.5, 0.18, 10], [-0.55, -0.1, 0.1, 100], [0.1, 0.12, 0.22, -15], [0.5, -0.35, 0.1, 35]].forEach(([a, b, l, r], i) => { const c = Math.cos(r * D) * l, d = Math.sin(r * D) * l, P = [mk(a - c / 2, b - d / 2), mk(a + d * 0.12, b - c * 0.12), mk(a + c / 2, b + d / 2)]; f += strokeIn(P, rx * 0.018, { col: M.coinD }) + strokeIn(P.map((q) => [q[0], q[1] + rx * 0.014]), rx * 0.012, { col: M.coinL }); }); f += strokeIn(arc(L - 60, L + 40, 0.955, 8), rx * 0.03, { col: E.glint }) + strokeIn(arc(L + 150, L + 215, 0.95, 6), rx * 0.02, { col: M.coinL }); f += strokeIn(arc(L + 125, L + 245, 0.875, 8), rx * 0.022, { col: M.coinL }); }
  else f += strokeIn(arc(L - 50, L + 40, 0.95, 5), Math.max(1.6, rx * 0.05), { col: E.glint });
  if (wet > 0.02) f += `<path d="${path(Array.from({ length: 9 }, (_, i) => { const a = i / 9 * 6.2832, r = 0.24 * wet * (1 + jt(i + 40, 0.2)); return [x + Math.cos(a) * rx * r, y + Math.sin(a) * ry * r]; }))}" fill="${M.coinD}" opacity=".85"/>` + strokeIn([p(200, 0.2 * wet), p(250, 0.18 * wet), p(300, 0.2 * wet)], rx * 0.02, { col: E.light });
  const id = KL.uid("c"); s += `<clipPath id="${id}"><path d="${ell(x, y, rx, ry)}"/></clipPath><g clip-path="url(#${id})">${f}</g>` + KLline(ell(x, y, rx, ry), w * 0.62);
  if (wax > 0.01) s += waxCoat(g, { wax, cool, L, t, w, fine, big, side, groove: o.groove, arc, p });
  return { svg: `<g${tilt ? ` transform="rotate(${f1(tilt * 10) / 10} ${f1(x)} ${f1(y + h)})"` : ""}>${s}</g>`, at: { c: [x, y], rx, ry, h, p: ([a, b]) => coinPt(view, uv, [a, b], o) } };
}
const KLline = (d, w) => `<path d="${d}" fill="none" stroke="${E.ink}" stroke-width="${f1(w)}" opacity=".85"/>`;
function waxCoat(g, { wax, cool, L, t, w, fine, big, side, groove, p }) {
  const { x, y, rx, ry, h, f } = g, u = clamp(wax), c0 = [Math.cos(L * D) * 0.72 * (1 - ss(0.1, 1, u)), Math.sin(L * D) * 0.72 * (1 - ss(0.1, 1, u))], R = lerp(0.22, 0.9, ss(0, 1, u)), th = Math.max(rx * 0.028, h * 0.2), lit = mix(mix(M.wax, M.waxL, 0.5), E.glint, 0.42 - cool * 0.12), dk = mix(M.waxD, M.waxL, 0.3), inkC = mix(E.ink, M.waxD, 0.1);
  const lim = (a, b) => { const r = Math.hypot(a, b), m = 0.93; return r > m ? [a / r * m, b / r * m] : [a, b]; }, rim = (n = 26) => Array.from({ length: n }, (_, i) => { const a = i / n * 6.2832, r = R * (1 + 0.07 * Math.sin(a * 3 + 1) + 0.05 * Math.sin(a * 5 + 2.4) + 0.03 * Math.sin(a * 8)), q = lim(c0[0] + Math.cos(a) * r, c0[1] + Math.sin(a) * r); return [x + q[0] * rx, y + q[1] * ry]; });
  let s = "", k0 = "", k1 = "";      // one silhouette: ink of coat and runs first, then the coat, then the runs, so they flow out of it
  // the runs over the edge: [angle, half width, length], they start when the wax has reached them
  const RUN = [[118, 0.075, 1.5, 0.25], [148, 0.09, 1.25, 0.12], [84, 0.05, 0.85, 0.5], [172, 0.055, 0.7, 0.2], [44, 0.06, 1.05, 0.72], [205, 0.07, 0.9, 0.1], [250, 0.05, 0.6, 0.45], [15, 0.045, 0.6, 0.85]];
  for (let [a0, hw, len, st] of RUN) {
    if (side <= 0.35) { if (hw < 0.058 || hw === 0.06) continue; hw *= 1.7; len *= 0.8; }      // from above: few, round, short tongues
    const a = L === -20 ? 180 - a0 : L === 90 ? a0 - 60 : a0, on = ss(st, st + 0.28, u); if (on < 0.02) continue; const sn = Math.sin(a * D), cs = Math.cos(a * D); if (side > 0.35 && sn < 0.42) continue;
    const q0 = p(a, 0.8), q1 = p(a, 0.99), dx = cs, dy = lerp(1, sn * f, clamp(f * 1.05)), dl = Math.hypot(side > 0.35 ? 0 : dx, dy) || 1, ox = side > 0.35 ? 0 : dx / dl, oy = dy / dl, far = (side > 0.35 ? h * (0.35 + 0.72 * len) : rx * 0.2 * len) * on, W = hw * rx, end = [q1[0] + ox * far, q1[1] + oy * far], nx = -oy, ny = ox;
    const P = [[q0[0] + nx * W * 1.7, q0[1] + ny * W * 1.7], [q1[0] + nx * W * 1.15, q1[1] + ny * W * 1.15], [lerp(q1[0], end[0], 0.6) + nx * W * 0.82, lerp(q1[1], end[1], 0.6) + ny * W * 0.82], [end[0] + nx * W * 1.02, end[1] + ny * W * 1.02], [end[0] + ox * W * 1.05, end[1] + oy * W * 1.05], [end[0] - nx * W * 1.02, end[1] - ny * W * 1.02], [lerp(q1[0], end[0], 0.6) - nx * W * 0.82, lerp(q1[1], end[1], 0.6) - ny * W * 0.82], [q1[0] - nx * W * 1.15, q1[1] - ny * W * 1.15], [q0[0] - nx * W * 1.7, q0[1] - ny * W * 1.7]];
    k0 += `<path d="${path(P)}"/>`; k1 += form(path(P), lit, dk, w * 0.55, { mv: [-W * 0.34, -W * 0.2], open: "", inside: strokeIn([l2(q0, end, 0.12), l2(q1, end, 0.5), l2(q1, end, 1.05)].map((q) => [q[0] - W * 0.42, q[1]]), W * 0.36, { col: E.glint }) });
  }
  const P = rim(), d = path(P);
  let ins = `<path d="${d}" transform="translate(${f1(-th * 0.5)} ${f1(-th * 0.95)})" fill="${lit}"/>`;
  const at = (a, b) => { const q = lim(c0[0] + a * R, c0[1] + b * R); return [x + q[0] * rx, y + q[1] * ry]; }, wv = Math.sin(t * 2.1) * 0.03 * (1 - cool), sx = Math.sign(Math.cos(L * D)) || -1;
  ins += `<path d="${path([at(sx * 0.86, -0.1), at(sx * 0.72, -0.5), at(sx * 0.3 + wv, -0.8), at(-sx * 0.1, -0.84), at(sx * 0.12, -0.58), at(sx * 0.4, -0.34 + wv), at(sx * 0.62, 0.05), at(sx * 0.74, 0.3)])}" fill="${mix(M.waxL, E.glint, 0.6)}"/>`;
  ins += `<path d="${path([at(-sx * 0.95, 0.2), at(-sx * 0.55, 0.38), at(-sx * 0.1, 0.62), at(sx * 0.35, 0.78), at(0, 1), at(-sx * 0.6, 0.85)])}" fill="${dk}" opacity=".5"/>`;
  if (fine) ins += strokeIn([at(sx * 0.1, 0.18), at(-sx * 0.2, 0.28 + wv), at(-sx * 0.52, 0.12)], rx * 0.022, { col: dk, op: 0.8 }) + strokeIn([at(sx * 0.5, 0.42), at(sx * 0.18, 0.55), at(-sx * 0.12, 0.5)], rx * 0.018, { col: dk, op: 0.7 }) + strokeIn([at(-sx * 0.25, -0.52), at(-sx * 0.5, -0.36), at(-sx * 0.62, -0.1)], rx * 0.026, { col: M.waxL }) + strokeIn([at(sx * 0.62, -0.42), at(sx * 0.4, -0.6), at(sx * 0.12, -0.7)], rx * 0.022, { col: E.lightL, op: 1 - cool * 0.3 });
  if (groove) { const G = groove, a = [x + G.from[0] * rx, y + G.from[1] * ry], b = [x + G.to[0] * rx, y + G.to[1] * ry], wd = (G.w ?? 0.2) * rx * 2; if (Math.hypot(b[0] - a[0], b[1] - a[1]) > 4) { const m = l2(a, b, 0.5); ins += strokeIn([a, m, b], wd * 1.12, { col: M.waxL, a: 0.25, b: 0 }) + strokeIn([a, m, b], wd, { col: dk, a: 0.25, b: 0 }) + strokeIn([a, m, b].map((q) => [q[0] + wd * 0.08, q[1] + wd * 0.12]), wd * 0.72, { col: lit, a: 0.3, b: 0 }); } }
  return `<g fill="${inkC}" stroke="${inkC}" stroke-width="${f1(w * 1.15)}" stroke-linejoin="round">${k0}<path d="${d}"/></g>` + form(d, null, dk, w * 0.6, { inside: ins, open: "" }) + k1;
}
export function steam(x, y, w, h, t, a = 1, seed = 1) {
  let s = ""; for (let i = 0; i < 3; i++) { const v = (t * (0.5 + 0.12 * i) + hash(seed + i)) % 1, x0 = x + (i - 1) * w * 0.32, P = Array.from({ length: 5 }, (_, j) => { const r = j / 4; return [x0 + Math.sin(r * 4 + t * 2.4 + i * 2) * w * 0.12 * r + w * 0.06 * i * r, y - h * (v * 0.35 + r * 0.65 * (0.5 + v * 0.5))]; }), op = a * Math.sin(Math.PI * v) * 0.34; if (op > 0.05) s += strokeIn(P, w * 0.13, { col: E.smoke, op }); }
  return s;
}
