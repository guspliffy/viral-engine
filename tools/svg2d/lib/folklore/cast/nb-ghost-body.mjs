// Was it like this? (Noppera-bo): the parts of THE CREATURE: neck, starved arms, torn seller's coat, animal hair, the egg head. Used by nb-ghost.mjs only; scenes use nb-ghost.mjs.
//   tube(pts, w(u), o) -> { svg, at(u, s), ang(u) }  a neck or a limb along a spine (screen px): o { bones, tendons, wet, tone (toneOf or own), lw, rim 0..1, seed, wrinkle 0..1, dark 0..1, capless, warm }
//   fur(pts, len, o) coarse hair along an edge      cloth(f, pts, o) a striped torn coat piece      ragged(pts, seed, amp) a torn hem      egg(o) the head -> { svg, m(u, v), d }
import * as NB from "../../legend-nb-look.mjs";
import * as SK from "./nb-skin.mjs";
import { logArm } from "../../limbs.mjs";
const { M, E, mix, hash, clamp, lerp, smoothPath, uid } = NB, { leaf, wedge, P, S, softly, inside, frame, fold, TAU } = SK;
export const ss = (u) => { u = clamp(u); return u * u * (3 - 2 * u); }, seg = (u, a, b) => ss((u - a) / (b - a)), J = (s, a = 1) => (hash(s) * 2 - 1) * a, r1 = (v) => Math.round(v * 10) / 10;
export const line = (pts) => smoothPath(pts, false, 0.5);
// even points along a smooth curve through pts
export function spine(pts, N = 26) {
  const P4 = (i) => pts[clamp(i, 0, pts.length - 1)], raw = [], seg_ = 12;
  for (let i = 0; i < pts.length - 1; i++) for (let j = 0; j < seg_; j++) { const t = j / seg_, a = P4(i - 1), b = P4(i), c = P4(i + 1), d = P4(i + 2), q = (k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3); raw.push([q(0), q(1)]); }
  raw.push(pts[pts.length - 1]); const L = [0]; for (let i = 1; i < raw.length; i++) L.push(L[i - 1] + Math.hypot(raw[i][0] - raw[i - 1][0], raw[i][1] - raw[i - 1][1]));
  const T = L[L.length - 1], out = []; let j = 1; for (let i = 0; i <= N; i++) { const s = T * i / N; while (j < L.length - 1 && L[j] < s) j++; const u = (s - L[j - 1]) / (L[j] - L[j - 1] || 1); out.push([lerp(raw[j - 1][0], raw[j][0], u), lerp(raw[j - 1][1], raw[j][1], u)]); }
  out.len = T; return out;
}
export function tube(pts, W, o = {}) {
  const N = o.N ?? 26, sp = spine(pts, N), T = o.tone ?? SK.toneOf("wax"), seed = o.seed ?? 1, side = o.boneSide ?? 1, nb = o.bones ?? 0, dark = o.dark ?? 0, C = (c) => (dark ? mix(c, M.coatGD, dark) : c);
  const nrm = (i) => { const a = sp[Math.max(0, i - 1)], b = sp[Math.min(N, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; };
  const at = (u, s) => { const x = clamp(u) * N, i = Math.min(N - 1, Math.floor(x)), v = x - i, n0 = nrm(i), n1 = nrm(i + 1), w = W(clamp(u)); return [lerp(sp[i][0], sp[i + 1][0], v) + lerp(n0[0], n1[0], v) * s * w, lerp(sp[i][1], sp[i + 1][1], v) + lerp(n0[1], n1[1], v) * s * w]; };
  const ang = (u) => { const a = at(Math.max(0, u - 0.02), 0), b = at(Math.min(1, u + 0.02), 0); return Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI; };
  const bump = (u) => (nb ? 1 + 0.06 * Math.abs(Math.sin(u * nb * Math.PI + 0.5)) ** 0.8 : 1), M2 = nb ? Math.max(30, nb * 4) : 18, Lp = [], Rp = [];
  for (let i = 0; i <= M2; i++) { const u = i / M2; Lp.push(at(u, side > 0 ? -1 : -bump(u))); Rp.push(at(u, side > 0 ? bump(u) : 1)); }
  const d = smoothPath([...Lp, ...Rp.slice().reverse()], true, 0.5), eL = line(Lp), eR = line(Rp), lw = o.lw ?? clamp(W(0.5) * 0.09, 3.2, 8), w0 = W(0.5), hair = Math.max(0.9, w0 * 0.014);
  const lit = o.lit ?? -1;   // the lit side of the spine (-1 | 1)
  const strip = (u0, u1, s0, s1, w, n = 5) => { const a = [], b = []; for (let i = 0; i <= n; i++) { const v = i / n, u = lerp(u0, u1, v), s = lerp(s0, s1, v), h = w * Math.sin(Math.PI * clamp(v * 0.94 + 0.03)); a.push(at(u, s - h)); b.push(at(u, s + h)); } return smoothPath([...a, ...b.reverse()], true, 0.5); };
  let s = (o.rim ?? 1) > 0 ? rimOf(eL + eR, lw, o.rim ?? 1) : "";
  const nm = o.night ?? 0.3, base = mix(T.B, T.D, nm);
  s += S(eL, M.ink, lw * 2) + S(eR, M.ink, lw * 2) + P(d, C(base));
  // three tones along it: pale on the lit side, flesh in the middle, deep at the far edge
  let g = P(strip(0, 1, -lit * 0.62, -lit * 0.6, 0.46, 9), C(mix(T.D, T.F ?? T.D, 0.4)), 0.7) + P(strip(0, 1, -lit * 0.9, -lit * 0.88, 0.27, 9), C(T.DD), 0.72) + P(strip(0, 1, lit * 0.44, lit * 0.4, 0.26, 9), C(mix(T.B, T.L, 0.6)), 0.75) + P(strip(0.02, 0.98, lit * 0.95, lit * 0.96, 0.1, 9), C(T.D), 0.6);
  if (o.warmAt) g += o.warmAt.map(([u, a]) => { const c = at(u, 0); return softly({ k: 1 }, () => c, 0, 0, w0 * 2.4, w0 * 2.4, T.hot, a); }).join("");
  // tendons: two or three long cords under the skin, each one shadow and one thin light, crossing the limb slowly
  let tk = "", tl = "", th = ""; const nt = Math.min(3, o.tendons ?? 0);
  for (let i = 0; i < nt; i++) { const s0 = lerp(-0.5, 0.45, (i + 0.5) / nt) + J(seed + i, 0.08), a = 0.04 + 0.2 * hash(seed + i * 3), b = 0.95 - 0.25 * hash(seed + i * 5), s1 = s0 + J(seed + i * 7, 0.5); tk += strip(a, b, s0 - lit * 0.1, s1 - lit * 0.09, 0.06, 8); tl += strip(a + 0.05, b - 0.08, s0 + lit * 0.02, s1 + lit * 0.02, 0.03, 8); }
  g += P(tk, C(T.DD), 0.42) + P(tl, C(T.LL), 0.5);
  // neck bones: a row of knobs along the back, each with a pale cap and a dark hollow under it
  let bd = "", bl = "", bn = "";
  for (let i = 0; i < nb; i++) { const h1 = hash(seed + i * 3), u = (i + 0.35 + 0.3 * h1) / nb, h = (0.24 + 0.08 * h1) / nb, q = 0.16 + 0.16 * hash(seed + i * 5);   // one vertebra: a slanting ridge under the skin, never a round knob
    bd += smoothPath([at(u + h * 0.1, side * q), at(u + h * 0.9, side * 0.5), at(u + h * 1.0, side * 1.04), at(u + h * 2.3, side * 1.0), at(u + h * 2.0, side * 0.56), at(u + h * 1.1, side * (q - 0.02))], true, 0.4); bl += leaf(at(u - h * 0.3, side * (q + 0.12)), at(u + h * 0.35, side * 0.6), at(u - h * 0.1, side * 1.02), w0 * 0.13);
    bn += leaf(at(u + h * 0.35, side * (q + 0.02)), at(u + h * 1.15, side * 0.58), at(u + h * 0.75, side * 1.04), hair * 2.4) + leaf(at(u + h * 0.9, side * 0.1), at(u + h * 1.4, side * -0.14), at(u + h * 1.2, side * -0.42), hair * 1.5); if (h1 > 0.5) th += leaf(at(u - h * 0.1, side * 0.6), at(u + h * 0.1, side * 0.72), at(u - h * 0.05, side * 0.86), w0 * 0.04); }
  g += P(bd, C(T.DD), 0.6) + P(bl, C(mix(T.B, T.L, 0.55)), 0.75) + P(bn, C(T.line), 0.8);
  if (o.pale) { const e0 = at(0.55, 0), e1 = at(1, 0), id = uid("g"); g += `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${r1(e0[0])}" y1="${r1(e0[1])}" x2="${r1(e1[0])}" y2="${r1(e1[1])}"><stop offset="0" stop-color="${M.hand}" stop-opacity="0"/><stop offset="0.9" stop-color="${M.hand}" stop-opacity="1"/></linearGradient>` + P(d, `url(#${id})`); }   // the arm goes over into the white hand
  // wrinkles (old skin): short sagging arcs, going flat where it stretches
  const wr = o.wrinkle ?? 0; if (wr > 0.02) { let a = "", b = ""; const m = 16; for (let i = 0; i < m; i++) { const u = (i + 0.4) / m, q = J(seed + i * 2, 0.2); a += leaf(at(u, -0.85), at(u + 0.035, q), at(u + J(seed + i, 0.02), 0.85), hair * 3); b += leaf(at(u + 0.012, -0.7), at(u + 0.046, q), at(u + 0.012, 0.7), hair * 2.4); } g += P(a, C(T.line), 0.6 * wr) + P(b, C(T.LL), 0.6 * wr); }
  // hatching on the shadow side, wet lights
  let ha = ""; const m = o.hatch ?? Math.round(clamp(sp.len / 15, 6, 46)); for (let i = 0; i < m; i++) { if (hash(seed + Math.floor(i / 4) * 3.7) < 0.45) continue; const u = (i + 0.3 + 0.5 * hash(seed + i)) / m; ha += leaf(at(u, -lit * 0.98), at(u + 0.012, -lit * 0.75), at(u + 0.02, -lit * (0.36 + 0.3 * hash(seed + i * 3))), hair * 1.3); }
  let we = ""; const wt = o.wet ?? 1; for (let i = 0; i < 5; i++) { const u = 0.08 + 0.18 * i + 0.06 * hash(seed + i * 9); we += strip(u, u + 0.07 + 0.09 * hash(seed + i * 4), lit * (0.62 + 0.12 * hash(i)), lit * (0.6 + 0.14 * hash(i + 4)), 0.045, 4); }
  g += P(ha, C(T.line), 0.6) + P(th, "#ffffff", 0.75 * wt * (1 - dark)) + P(we, "#ffffff", 0.85 * wt * (1 - dark * 0.7)) + (o.extra ? o.extra(at) : "");
  s += inside(d, g) + P(outline(at, -1, seed, lw), M.ink) + P(outline(at, 1, seed + 9, lw), M.ink);
  return { svg: s, at, ang, d, len: sp.len };
}
// the ice-blue rim: 3-4 px on the moon side (upper left), nothing on the far side
export const rimOf = (d, lw, a = 1) => `<g transform="translate(-2.4 -2.4)">${S(d, E.rim, lw * 2 + 2.4, a)}</g>`;
const outline = (at, s, seed, lw) => { let d = ""; for (let i = 0; i < 4; i++) { const u = 0.1 + i * 0.22 + 0.05 * hash(seed + i); d += leaf(at(u, s * 0.98), at(u + 0.07, s * 0.94), at(u + 0.15, s * 0.98), lw * 0.7); } return d; };
export const boneArm = (pts, w0, w1, o = {}) => { const a = tube(pts, (u) => lerp(w0, w1, u) * (1 + 0.26 * Math.exp(-(((u - (o.elbow ?? 0.45)) / 0.07) ** 2)) - 0.12 * Math.sin(Math.PI * u)), { tendons: 3, seed: 4, wet: 0.9, N: 22, night: 0.18, pale: o.owner && !o.dark ? 1 : 0, ...o }); if (o.owner) logArm({ owner: o.owner, shoulder: pts[0], elbow: pts[Math.floor(pts.length / 2)], wrist: pts[pts.length - 1], hand: pts[pts.length - 1], handR: w1 * 1.4, wrist0: w1, headH: o.headH, headW: (o.headH ?? 0) * 0.6, edge: true, fore: 0.6, creature: true }); return a; };

// coarse animal hair: clumps along an edge; out = side the hair grows to (-1 | 1 of the walking direction), lean along the edge
export function fur(pts, len, o = {}) {
  len *= 1.3; const N = o.n ?? 20, sp = spine(pts, N * 2), seed = o.seed ?? 1, out = o.out ?? 1, sway = o.sway ?? 0, C = (c) => (o.dark ? mix(c, M.coatGD, o.dark) : c), lay = ["", "", ""];
  for (let i = 0; i < N * 3; i++) { const u = (i + 0.5 * hash(seed + i)) / (N * 3), j = Math.min(N * 2 - 1, Math.floor(u * N * 2)), a = sp[j], b = sp[j + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, tx = (b[0] - a[0]) / l, ty = (b[1] - a[1]) / l, nx = -ty * out, ny = tx * out, L = len * (0.55 + 0.75 * hash(seed + i * 3.7)), ln = (o.lean ?? 0.4) + J(seed + i * 5.1, 0.5) + sway, g = J(seed + i * 2.3, 0.25) * len, x = lerp(a[0], b[0], hash(i)) - nx * len * (0.12 + 0.35 * (i % 3) / 2) , y = lerp(a[1], b[1], hash(i)) - ny * len * (0.12 + 0.35 * (i % 3) / 2); lay[i % 3] += wedge([x, y], [x + nx * L * 0.55 + tx * ln * L * 0.2, y + ny * L * 0.55 + ty * ln * L * 0.2], [x + nx * L + tx * ln * L * 0.8 + g * 0.2, y + ny * L + ty * ln * L * 0.8 + len * 0.1], len * (0.22 + 0.16 * hash(seed + i))); }
  return S(lay[0], E.rim, 2.6, 0.35 * (o.rim ?? 1)) + S(lay[0], M.ink, 2.4) + P(lay[0], C(M.hideD)) + P(lay[1], C(M.hide)) + P(lay[2], C(M.hideL), 0.9);
}
// a torn hem between two points: teeth of cloth, uneven, some long
export function ragged(a, b, n, amp, seed = 1) { const out = [], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l; for (let i = 0; i <= n; i++) { const u = i / n, k = i % 2 ? 1 : -0.35; out.push([a[0] + dx * u + nx * amp * k * (0.35 + 0.9 * hash(seed + i * 3)), a[1] + dy * u + ny * amp * k * (0.35 + 0.9 * hash(seed + i * 3))]); } return out; }
// a coat piece. body = smooth points, hem = ragged points (joined with straight cuts); stripes run between two guide curves gL, gR (each 3 points)
export function cloth(body, hem, o = {}) {
  const X = (p) => `${r1(p[0])},${r1(p[1])}`, k = o.k, d = line(body) + hem.map((p) => `L${X(p)}`).join("") + "Z", C = (c) => (o.dark ? mix(c, M.coatGD, o.dark) : c), lw = o.lw ?? clamp(k * 0.014, 3.4, 9), seed = o.seed ?? 1; let g = "";
  const q = (a, u) => { const v = 1 - u; return [v * v * a[0][0] + 2 * u * v * a[1][0] + u * u * a[2][0], v * v * a[0][1] + 2 * u * v * a[1][1] + u * u * a[2][1]]; };
  if (o.shade) g += o.shade.map(([pts, a, c]) => P(smoothPath(pts), C(c ?? M.coatGD), a)).join("");
  if (o.gL) { const n = o.stripes ?? 7; let st = "", s2 = ""; for (let i = 0; i < n; i++) { const v = (i + 0.5) / n, m = (j) => [lerp(o.gL[j][0], o.gR[j][0], v), lerp(o.gL[j][1], o.gR[j][1], v)], p = [m(0), m(1), m(2)], w = k * 0.0085, wob = J(seed + i, k * 0.012); const pp = [0, 0.25, 0.5, 0.75, 1].map((u) => { const z = q(p, u); return [z[0] + wob * Math.sin(u * 5), z[1]]; }); st += NB.taper(pp, w * 1.5, w, w * 0.4, seed + i); if (i % 2) s2 += leaf(pp[0], [pp[2][0] + w * 1.6, pp[2][1]], pp[4], w * 0.6); } g += P(st, C(M.stripe), 0.52) + P(s2, C(M.coatGD), 0.6); }
  if (o.folds) { let dk = "", hi = ""; for (const [a, b, c, w] of o.folds) { dk += leaf(a, b, c, w); hi += leaf([a[0] - w * 0.6, a[1]], [b[0] - w * 0.85, b[1]], [c[0] - w * 0.4, c[1]], w * 0.3); } g += P(dk, C(M.coatGD), 0.8) + P(hi, C(M.coatGL), 0.75); }
  if (o.hatch) { let h = ""; for (const [a, b, n, l] of o.hatch) for (let i = 0; i < n; i++) { const u = i / (n - 1), x = lerp(a[0], b[0], u), y = lerp(a[1], b[1], u); h += leaf([x, y], [x + l * 0.35, y + l * 0.55], [x + l * (0.7 + 0.5 * hash(seed + i)), y + l * (1 + 0.5 * hash(seed + i * 2))], Math.max(1, k * 0.0035)); } g += P(h, M.ink, 0.75); }
  if (o.holes) for (const [i, h] of o.holes.entries()) { const n = 8, g0 = 0.5 + J(seed + i * 5, 0.5), pts = Array.from({ length: n }, (_, j) => { const a = j / n * TAU, r = h[2] * (j % 2 ? 1.05 : 0.82) * (0.7 + 0.6 * hash(seed + i * 9 + j)), x = Math.cos(a) * r * 0.62, y = Math.sin(a) * r * 1.35; return [h[0] + x * Math.cos(g0) - y * Math.sin(g0), h[1] + x * Math.sin(g0) + y * Math.cos(g0)]; }), hd = `M${pts.map(X).join("L")}Z`; g += S(hd, C(mix(M.coatGL, M.stripe, 0.4)), lw * 0.7) + P(hd, h[3] ? mix(C(h[3]), M.coatGD, 0.45) : C(M.hideD)) + P(leaf(pts[4], pts[5], pts[6], h[2] * 0.34) + leaf(pts[6], pts[7], pts[0], h[2] * 0.3), M.ink, 0.75); }
  if (o.glow) g += o.glow;
  let th = ""; for (let i = 1; i < hem.length - 1; i += 2) { const p = hem[i]; th += leaf(p, [p[0] + J(i, k * 0.01), p[1] + k * 0.02], [p[0] + J(i + 4, k * 0.02), p[1] + k * (0.03 + 0.04 * hash(seed + i))], 1.3); }
  return (o.rim === 0 ? "" : rimOf(d, lw, o.rim ?? 1)) + S(d, M.ink, lw * 2) + P(th, C(M.coatGL)) + P(d, C(M.coatG)) + inside(d, g);
}

// THE HEAD: too long, bald, wet. Unit = its own height k, centre (0, 0). o { x, y, k, yaw, roll, press: [fn(m, q) -> svg], light, under (coal 0..1), ink (streaks 0..1), run 0..1, bumps: [[u, v, r]] (fingers that push the outline out), dark 0..1, hollow, t, seed }
const EGG = [[0, -0.5], [-0.108, -0.484], [-0.209, -0.411], [-0.278, -0.291], [-0.306, -0.152], [-0.302, -0.013], [-0.287, 0.095], [-0.288, 0.178], [-0.255, 0.236], [-0.2, 0.303], [-0.146, 0.386], [-0.085, 0.459], [-0.013, 0.498], [0.05, 0.485], [0.114, 0.418], [0.171, 0.323], [0.209, 0.24], [0.244, 0.114], [0.272, -0.013], [0.29, -0.139], [0.272, -0.278], [0.2, -0.405], [0.108, -0.475]];
// folds of the whole head, typed off the painting: left curtain, jaw, right side into the fingers, upper right [q0: S, C, E], [q1: S, C, E]; more stops = [[q, S, C, E] ...]
const DRAPE = [[[0, [-0.225, 0.0], [-0.25, 0.1], [-0.268, 0.196]], [0.4, [-0.17, 0.03], [-0.17, 0.12], [-0.209, 0.225]], [0.7, [-0.115, 0.05], [-0.105, 0.16], [-0.142, 0.3]], [1, [-0.07, 0.04], [-0.085, 0.13], [-0.108, 0.27]], 7], [[0, [-0.262, 0.215], [-0.2, 0.31], [-0.1, 0.44]], [1, [-0.234, 0.19], [-0.133, 0.24], [-0.1, 0.36]], 5], [[0, [0.215, 0.03], [0.146, 0.03], [0.1, 0.1]], [0.5, [0.21, 0.13], [0.16, 0.15], [0.11, 0.24]], [1, [0.2, 0.24], [0.158, 0.29], [0.07, 0.4]], 8], [[0, [0.235, -0.25], [0.25, -0.1], [0.24, -0.02]], [1, [0.12, -0.04], [0.17, 0.05], [0.215, 0.05]], 5]];
export function egg(o) {
  const { k } = o, T = SK.toneOf("wax"), un = o.under ?? 0, t = o.t ?? 0, seed = o.seed ?? 2, dark = o.dark ?? 0, y = Math.sin((o.yaw ?? 0) * Math.PI / 180), f0 = frame({ x: o.x, y: o.y, k, ang: o.roll ?? 0 }), Dk = (c) => (dark ? mix(c, M.coatGD, dark) : c);
  // turning: the chin and the brow swing to the side it faces, the back of the skull swells on the other
  const warp = (u, v) => [u * (1 + 0.1 * Math.abs(y)) + y * (0.1 * Math.max(0, v) - 0.05 * (1 - 2 * Math.abs(v)) * (Math.sign(u) === Math.sign(-y) ? 1 : 0.1)), v], m0 = (u, v) => { const [a, b] = warp(u, v); return f0(a, b); };
  const pu = (o.bumps ?? []), cont = EGG.map(([u, v], i) => { let a = u, b = v; for (const [bu, bv, r, q = 0.02] of pu) { const d = Math.hypot(u - bu, v - bv); if (d < r) { const g = 1 + q * (1 - d / r) / 0.3; a *= g; } } const br = 1 + 0.006 * Math.sin(t * 2.1 + i * 0.9); return m0(a * br, b * br); }), d = smoothPath(cont, true, 0.5);
  // features on the curved front: (u, v) seen at yaw 0 -> where they are now; edge fades them out when they turn away
  const R = 0.31, m = (u, v) => { const a = Math.asin(clamp(u / R, -1, 1)) + (o.yaw ?? 0) * Math.PI / 180, w = R * (1 - 0.55 * Math.max(0, Math.abs(v) - 0.2)); return f0(Math.sin(a) * w + y * 0.03, v); }, seen = (u) => { const a = Math.asin(clamp(u / R, -1, 1)) + (o.yaw ?? 0) * Math.PI / 180; return clamp((Math.cos(a) - 0.12) / 0.35); };
  const lw = clamp(k * 0.0115, 4, 11), so = (u, v, a, b, c, p) => softly({ k, ang: o.roll ?? 0 }, f0, u, v, a, b, Dk(c), p), lf = (a, b, c, w) => leaf(m0(...a), m0(...b), m0(...c), w * k), big = k > 500;
  let g = so(-0.08, -0.26, 0.34, 0.34, T.L, 0.95) + so(0.0, 0.26, 0.46, 0.36, T.F, 0.95) + so(0.24, 0.0, 0.18, 0.46, T.D, 0.7) + so(-0.3, 0.1, 0.12, 0.3, T.D, 0.6) + so(0.02, 0.46, 0.34, 0.14, T.D, 0.45);
  // where an eye would be: one shallow dent, cut tone and hatching
  if (o.hollow !== 0 && seen(0.076) > 0.05) { const c = (u, v) => m(0.076 + u, -0.076 + v); let hh = "", h2 = ""; for (let i = 0; i < 13; i++) { const e = i / 12, j = J(seed + i * 3, 0.006); hh += leaf(c(-0.058 + e * 0.05 + j, -0.05 + e * 0.02 + j), c(-0.054 + e * 0.052, 0.0 + e * 0.016), c(-0.03 + e * 0.045, 0.06 - e * 0.014 + j), 0.0026 * k); if (i % 2) h2 += leaf(c(-0.075 + e * 0.03, 0.03 + e * 0.05), c(-0.05 + e * 0.036, 0.062 + e * 0.045), c(-0.01 + e * 0.03, 0.08 + e * 0.05), 0.002 * k); } g += `<g opacity="${Math.round(seen(0.076) * 100) / 100}">` + softly({ k, ang: 14 + (o.roll ?? 0) }, () => c(0, 0), 0, 0, 0.1, 0.15, Dk(mix(T.F, T.D, 0.62)), 0.9) + softly({ k, ang: 14 + (o.roll ?? 0) }, () => c(-0.012, -0.012), 0, 0, 0.055, 0.075, Dk(mix(T.D, T.HD, 0.4)), 0.75) + P(hh + h2, Dk(T.line), 0.5) + P(leaf(c(-0.03, 0.086), c(0.016, 0.1), c(0.058, 0.055), 0.012 * k), Dk(T.LL), 0.6) + "</g>"; }
  if (o.drape !== 0) { const b = { dk: "", lt: "", hi: "", th: "" }, br = 0.004 * Math.sin(t * 1.9); for (const [i, G] of DRAPE.entries()) { const st = G.slice(0, -1); SK.pleats(b, (q) => { let j = 0; while (j < st.length - 2 && q > st[j + 1][0]) j++; const A = st[j], B = st[j + 1], u = (q - A[0]) / (B[0] - A[0]); return [1, 2, 3].map((n) => m0(lerp(A[n][0], B[n][0], u) + (n === 2 ? br : 0), lerp(A[n][1], B[n][1], u))); }, G[G.length - 1], seed + i * 13, Math.max(1, k * 0.0017), { fine: big, m: big ? 5 : 4 }); } g += P(smoothPath([[-0.285, 0.18], [-0.215, 0.2], [-0.165, 0.27], [-0.125, 0.35], [-0.07, 0.43], [-0.02, 0.49], [-0.1, 0.48], [-0.2, 0.36], [-0.29, 0.25]].map(([u, v]) => m0(u, v)), true, 0.5) + smoothPath([[0.235, 0.18], [0.175, 0.24], [0.135, 0.32], [0.085, 0.42], [0.03, 0.49], [0.12, 0.47], [0.21, 0.34], [0.28, 0.2]].map(([u, v]) => m0(u, v)), true, 0.5), Dk(mix(T.F, T.HD, 0.25)), 0.42)
      + P(b.dk, Dk(mix(mix(T.F, T.D, 0.4), T.HD, 0.28)), 0.62) + P(b.lt, Dk(T.L), 0.4) + P(b.th, Dk(T.line), 0.72) + P(b.hi, Dk(T.LL), 0.5); }
  // hard cel shadow down the far side, its edge cut by hand, hatching inside it
  g += P(smoothPath([[0.21, -0.45], [0.2, -0.3], [0.245, -0.14], [0.228, 0.02], [0.2, 0.16], [0.155, 0.27], [0.09, 0.38], [0.0, 0.445], [-0.07, 0.43], [0.0, 0.53], [0.16, 0.5], [0.3, 0.32], [0.38, 0], [0.36, -0.3]].map(([u, v]) => m0(u, v))), Dk(T.D), 0.5);
  let h = ""; const nh = big ? 30 : 14; for (let i = 0; i < nh; i++) { const v = -0.36 + 0.7 * i / nh, e = 0.3 * Math.sqrt(Math.max(0, 1 - (v * 1.75) ** 2 * 0.72)); h += lf([e + 0.02, v], [e - 0.01, v + 0.02], [e - 0.03 - 0.05 * hash(seed + i * 3), v + 0.045 + 0.02 * hash(i)], 0.0022); } g += P(h, Dk(T.line), 0.6);
  g += (o.press ?? []).map((fn) => fn(m, { seen, T, k, f0, m0 })).join("");
  // coal light from below
  if (un) g += so(0.02, 0.5, 0.4, 0.3, T.hot, 0.62 * un) + P(smoothPath([[-0.2, 0.31], [-0.13, 0.385], [-0.05, 0.455], [0.02, 0.468], [0.09, 0.42], [0.17, 0.3], [0.24, 0.24], [0.3, 0.3], [0.1, 0.6], [-0.1, 0.58], [-0.3, 0.36]].map(([u, v]) => m0(u, v))), T.hot, 0.42 * un) + P(lf([-0.16, 0.355], [-0.06, 0.475], [0.03, 0.488], 0.012) + lf([0.05, 0.486], [0.14, 0.44], [0.2, 0.33], 0.01), E.coalRim, 0.95 * un);
  // ONE hard wet highlight, small lights beside it, drops that run
  const wa = 1 - dark * 0.8; g += P(smoothPath([[-0.19, -0.345], [-0.165, -0.395], [-0.115, -0.425], [-0.075, -0.425], [-0.082, -0.392], [-0.125, -0.35], [-0.165, -0.318]].map(([u, v]) => m0(u, v))) + smoothPath([[-0.215, -0.29], [-0.203, -0.305], [-0.196, -0.29], [-0.206, -0.265]].map(([u, v]) => m0(u, v))) + lf([-0.05, -0.44], [-0.02, -0.452], [0.015, -0.448], 0.007) + lf([-0.281, -0.16], [-0.293, -0.05], [-0.284, 0.06], 0.007) + lf([0.02, -0.02], [0.022, 0.04], [0.02, 0.09], 0.01), "#ffffff", 0.95 * wa);
  if (dark < 0.5) for (const [i, [u, v, z]] of [[-0.235, -0.22, 0.011], [0.13, -0.33, 0.011], [0.2, 0.02, 0.012], [0.24, -0.1, 0.009], [-0.04, 0.4, 0.01], [-0.1, -0.12, 0.007]].entries()) { const sl = ((t * (0.045 + 0.015 * i) + hash(seed + i)) % 1) * 0.07, q = m0(u, v + sl); g += SK.drop(q[0], q[1], k * z, { trail: 4 }); }
  // black ink running down from where the last face was wiped off
  const ia = o.ink ?? 1; if (ia) { const rn = o.run ?? 1; g += P(smoothPath([[0.055, -0.5], [0.09, -0.452], [0.115, -0.4], [0.15, -0.37], [0.175, -0.325], [0.215, -0.33], [0.25, -0.29], [0.27, -0.34], [0.24, -0.45], [0.15, -0.52]].map(([u, v]) => m0(u, v))), M.inkS, 0.93 * ia); let r = ""; for (const [i, [u, v, l, w]] of [[0.118, -0.41, 0.13, 0.008], [0.172, -0.35, 0.34, 0.011], [0.155, -0.37, 0.07, 0.006], [0.212, -0.345, 0.16, 0.007], [0.246, -0.3, 0.3, 0.009], [0.262, -0.33, 0.13, 0.006]].entries()) { const p = m0(u, v); r += SK.inkRun(p, l * k * (0.35 + 0.65 * rn) * (1 + 0.03 * Math.sin(t + i)), w * k, { seed: seed + i, a: ia, bead: 1.05 }); } g += r; }
  const s = rimOf(d, lw) + S(d, M.ink, lw * 2) + P(d, Dk(T.B)) + inside(d, g);
  return { svg: s, d, m, m0, f0, seen, crown: m0(0.02, -0.5), chin: m0(0.03, 0.5), neck: m0(0.05, -0.36) };
}
