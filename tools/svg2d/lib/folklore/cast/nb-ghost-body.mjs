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
  const bump = (u) => (nb ? 1 + 0.085 * Math.abs(Math.sin(u * nb * Math.PI)) ** 1.6 : 1), M2 = nb ? Math.max(30, nb * 4) : 18, Lp = [], Rp = [];
  for (let i = 0; i <= M2; i++) { const u = i / M2; Lp.push(at(u, side > 0 ? -1 : -bump(u))); Rp.push(at(u, side > 0 ? bump(u) : 1)); }
  const d = smoothPath([...Lp, ...Rp.slice().reverse()], true, 0.5), eL = line(Lp), eR = line(Rp), lw = o.lw ?? clamp(W(0.5) * 0.09, 3.2, 8), w0 = W(0.5), hair = Math.max(0.9, w0 * 0.014);
  const lit = o.lit ?? -1;   // the lit side of the spine (-1 | 1)
  const strip = (u0, u1, s0, s1, w, n = 5) => { const a = [], b = []; for (let i = 0; i <= n; i++) { const v = i / n, u = lerp(u0, u1, v), s = lerp(s0, s1, v), h = w * Math.sin(Math.PI * clamp(v * 0.94 + 0.03)); a.push(at(u, s - h)); b.push(at(u, s + h)); } return smoothPath([...a, ...b.reverse()], true, 0.5); };
  let s = (o.rim ?? 1) > 0 ? `<g transform="translate(-2 -2.5)">${S(eL, E.rim, lw + 6.5, o.rim ?? 1)}${S(eR, E.rim, lw + 6.5, o.rim ?? 1)}</g>` : "";
  s += S(eL, M.ink, lw * 2) + S(eR, M.ink, lw * 2) + P(d, C(T.B));
  let g = P(strip(0, 1, -lit * 0.72, -lit * 0.72, 0.36, 9), C(T.D), 0.55) + P(strip(0, 1, -lit * 0.92, -lit * 0.92, 0.2, 9), C(T.DD), 0.6) + P(strip(0, 1, lit * 0.52, lit * 0.5, 0.2, 9), C(T.L), 0.8);
  if (o.warmAt) g += o.warmAt.map(([u, a]) => { const c = at(u, 0); return softly({ k: 1 }, () => c, 0, 0, w0 * 2.4, w0 * 2.4, T.hot, a); }).join("");
  // tendons: long pale cords with a dark side, running the whole length
  let tk = "", tl = "", th = ""; const nt = o.tendons ?? 0;
  for (let i = 0; i < nt; i++) { const s0 = lerp(-0.62, 0.55, (i + 0.5) / nt) * -side + J(seed + i, 0.06), a = 0.02 + 0.1 * hash(seed + i * 3), b = 0.93 - 0.14 * hash(seed + i * 5), s1 = s0 + J(seed + i * 7, 0.24); tk += strip(a, b, s0 - lit * 0.1, s1 - lit * 0.1, 0.055, 7); tl += strip(a + 0.02, b - 0.05, s0, s1, 0.04, 7); }
  g += P(tk, C(T.DD), 0.62) + P(tl, C(T.LL), 0.62);
  // neck bones pressing out on the bone side
  let bd = "", bl = "", bn = "";
  for (let i = 0; i < nb; i++) { const u = (i + 0.5) / nb, h = 0.36 / nb, sm = side * 0.7; bd += smoothPath([at(u - h, side * 0.5), at(u - h * 0.2, side * 0.36), at(u + h * 0.9, side * 0.44), at(u + h * 1.25, side * 0.8), at(u + h * 0.8, side * 1.02), at(u + h * 0.35, side * 0.9)]); bl += smoothPath([at(u - h * 0.85, side * 0.62), at(u - h * 0.3, side * 0.5), at(u + h * 0.42, side * 0.56), at(u + h * 0.62, side * 0.8), at(u + h * 0.15, side * 1.0), at(u - h * 0.6, side * 0.96)]); bn += leaf(at(u + h * 1.0, side * 0.34), at(u + h * 1.45, side * 0.72), at(u + h * 1.1, side * 1.06), hair * 2.4) + leaf(at(u - h * 0.9, side * 0.2), at(u - h * 0.4, side * 0.06), at(u + h * 0.6, side * 0.12), hair * 1.3); th += leaf(at(u - h * 0.35, side * 0.66), at(u, side * 0.6), at(u + h * 0.3, side * 0.68), w0 * 0.05); }
  g += P(bd, C(T.D), 0.85) + P(bl, C(mix(T.L, T.LL, 0.35)), 0.95) + P(bn, C(T.line), 0.85);
  // wrinkles (old skin): short sagging arcs, going flat where it stretches
  const wr = o.wrinkle ?? 0; if (wr > 0.02) { let a = "", b = ""; const m = 16; for (let i = 0; i < m; i++) { const u = (i + 0.4) / m, q = J(seed + i * 2, 0.2); a += leaf(at(u, -0.85), at(u + 0.035, q), at(u + J(seed + i, 0.02), 0.85), hair * 3); b += leaf(at(u + 0.012, -0.7), at(u + 0.046, q), at(u + 0.012, 0.7), hair * 2.4); } g += P(a, C(T.line), 0.6 * wr) + P(b, C(T.LL), 0.6 * wr); }
  // hatching on the shadow side, wet lights
  let ha = ""; const m = o.hatch ?? Math.round(clamp(sp.len / 22, 6, 34)); for (let i = 0; i < m; i++) { const u = (i + 0.3 + 0.5 * hash(seed + i)) / m; ha += leaf(at(u, -lit * 0.98), at(u + 0.012, -lit * 0.75), at(u + 0.02, -lit * (0.36 + 0.3 * hash(seed + i * 3))), hair * 1.3); }
  let we = ""; const wt = o.wet ?? 1; for (let i = 0; i < 5; i++) { const u = 0.08 + 0.18 * i + 0.06 * hash(seed + i * 9); we += strip(u, u + 0.07 + 0.09 * hash(seed + i * 4), lit * (0.62 + 0.12 * hash(i)), lit * (0.6 + 0.14 * hash(i + 4)), 0.045, 4); }
  g += P(ha, C(T.line), 0.6) + P(th, "#ffffff", 0.75 * wt * (1 - dark)) + P(we, "#ffffff", 0.85 * wt * (1 - dark * 0.7)) + (o.extra ? o.extra(at) : "");
  s += inside(d, g) + P(outline(at, -1, seed, lw), M.ink) + P(outline(at, 1, seed + 9, lw), M.ink);
  return { svg: s, at, ang, d, len: sp.len };
}
const outline = (at, s, seed, lw) => { let d = ""; for (let i = 0; i < 4; i++) { const u = 0.1 + i * 0.22 + 0.05 * hash(seed + i); d += leaf(at(u, s * 0.98), at(u + 0.07, s * 0.94), at(u + 0.15, s * 0.98), lw * 0.7); } return d; };
export const boneArm = (pts, w0, w1, o = {}) => { const a = tube(pts, (u) => lerp(w0, w1, u) * (1 + 0.26 * Math.exp(-(((u - (o.elbow ?? 0.45)) / 0.07) ** 2)) - 0.12 * Math.sin(Math.PI * u)), { tendons: 3, seed: 4, wet: 0.9, N: 22, ...o }); if (o.owner) logArm({ owner: o.owner, shoulder: pts[0], elbow: pts[Math.floor(pts.length / 2)], wrist: pts[pts.length - 1], hand: pts[pts.length - 1], handR: w1 * 1.4, wrist0: w1, headH: o.headH, headW: (o.headH ?? 0) * 0.6, edge: true, fore: 0.6, creature: true }); return a; };

// coarse animal hair: clumps along an edge; out = side the hair grows to (-1 | 1 of the walking direction), lean along the edge
export function fur(pts, len, o = {}) {
  const N = o.n ?? 20, sp = spine(pts, N * 2), seed = o.seed ?? 1, out = o.out ?? 1, sway = o.sway ?? 0, C = (c) => (o.dark ? mix(c, M.coatGD, o.dark) : c), lay = ["", "", ""];
  for (let i = 0; i < N * 3; i++) { const u = (i + 0.5 * hash(seed + i)) / (N * 3), j = Math.min(N * 2 - 1, Math.floor(u * N * 2)), a = sp[j], b = sp[j + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, tx = (b[0] - a[0]) / l, ty = (b[1] - a[1]) / l, nx = -ty * out, ny = tx * out, L = len * (0.55 + 0.75 * hash(seed + i * 3.7)), ln = (o.lean ?? 0.4) + J(seed + i * 5.1, 0.5) + sway, g = J(seed + i * 2.3, 0.25) * len, x = lerp(a[0], b[0], hash(i)) - nx * len * (0.12 + 0.35 * (i % 3) / 2) , y = lerp(a[1], b[1], hash(i)) - ny * len * (0.12 + 0.35 * (i % 3) / 2); lay[i % 3] += wedge([x, y], [x + nx * L * 0.55 + tx * ln * L * 0.2, y + ny * L * 0.55 + ty * ln * L * 0.2], [x + nx * L + tx * ln * L * 0.8 + g * 0.2, y + ny * L + ty * ln * L * 0.8 + len * 0.1], len * (0.16 + 0.12 * hash(seed + i))); }
  return S(lay[0], E.rim, 3, 0.55 * (o.rim ?? 1)) + S(lay[0], M.ink, 2.4) + P(lay[0], C(M.hideD)) + P(lay[1], C(M.hide)) + P(lay[2], C(M.hideL), 0.9);
}
// a torn hem between two points: teeth of cloth, uneven, some long
export function ragged(a, b, n, amp, seed = 1) { const out = [], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l; for (let i = 0; i <= n; i++) { const u = i / n, k = i % 2 ? 1 : -0.35; out.push([a[0] + dx * u + nx * amp * k * (0.35 + 0.9 * hash(seed + i * 3)), a[1] + dy * u + ny * amp * k * (0.35 + 0.9 * hash(seed + i * 3))]); } return out; }
// a coat piece. body = smooth points, hem = ragged points (joined with straight cuts); stripes run between two guide curves gL, gR (each 3 points)
export function cloth(body, hem, o = {}) {
  const X = (p) => `${r1(p[0])},${r1(p[1])}`, k = o.k, d = line(body) + hem.map((p) => `L${X(p)}`).join("") + "Z", C = (c) => (o.dark ? mix(c, M.coatGD, o.dark) : c), lw = o.lw ?? clamp(k * 0.014, 3.4, 9), seed = o.seed ?? 1; let g = "";
  const q = (a, u) => { const v = 1 - u; return [v * v * a[0][0] + 2 * u * v * a[1][0] + u * u * a[2][0], v * v * a[0][1] + 2 * u * v * a[1][1] + u * u * a[2][1]]; };
  if (o.shade) g += o.shade.map(([pts, a, c]) => P(smoothPath(pts), C(c ?? M.coatGD), a)).join("");
  if (o.gL) { const n = o.stripes ?? 7; let st = "", s2 = ""; for (let i = 0; i < n; i++) { const v = (i + 0.5) / n, m = (j) => [lerp(o.gL[j][0], o.gR[j][0], v), lerp(o.gL[j][1], o.gR[j][1], v)], p = [m(0), m(1), m(2)], w = k * 0.0085, wob = J(seed + i, k * 0.012); const pp = [0, 0.25, 0.5, 0.75, 1].map((u) => { const z = q(p, u); return [z[0] + wob * Math.sin(u * 5), z[1]]; }); st += NB.taper(pp, w * 1.5, w, w * 0.4, seed + i); if (i % 2) s2 += leaf(pp[0], [pp[2][0] + w * 1.6, pp[2][1]], pp[4], w * 0.6); } g += P(st, C(M.stripe), 0.8) + P(s2, C(M.coatGD), 0.55); }
  if (o.folds) { let dk = "", hi = ""; for (const [a, b, c, w] of o.folds) { dk += leaf(a, b, c, w); hi += leaf([a[0] - w * 0.6, a[1]], [b[0] - w * 0.85, b[1]], [c[0] - w * 0.4, c[1]], w * 0.3); } g += P(dk, C(M.coatGD), 0.8) + P(hi, C(M.coatGL), 0.75); }
  if (o.hatch) { let h = ""; for (const [a, b, n, l] of o.hatch) for (let i = 0; i < n; i++) { const u = i / (n - 1), x = lerp(a[0], b[0], u), y = lerp(a[1], b[1], u); h += leaf([x, y], [x + l * 0.35, y + l * 0.55], [x + l * (0.7 + 0.5 * hash(seed + i)), y + l * (1 + 0.5 * hash(seed + i * 2))], Math.max(1, k * 0.0035)); } g += P(h, M.ink, 0.75); }
  if (o.holes) for (const [i, h] of o.holes.entries()) { const n = 9, pts = Array.from({ length: n }, (_, j) => { const a = j / n * TAU, r = h[2] * (j % 2 ? 1.25 : 0.62) * (0.8 + 0.4 * hash(seed + i * 9 + j)); return [h[0] + Math.cos(a) * r, h[1] + Math.sin(a) * r * 0.85]; }), hd = `M${pts.map(X).join("L")}Z`; g += S(hd, C(M.coatGL), lw * 0.9) + P(hd, h[3] ? C(h[3]) : C(M.hideD)) + S(hd, M.ink, lw * 0.45); }
  if (o.glow) g += o.glow;
  let th = ""; for (let i = 1; i < hem.length - 1; i += 2) { const p = hem[i]; th += leaf(p, [p[0] + J(i, k * 0.01), p[1] + k * 0.02], [p[0] + J(i + 4, k * 0.02), p[1] + k * (0.03 + 0.04 * hash(seed + i))], 1.3); }
  return (o.rim === 0 ? "" : `<g transform="translate(-2 -2.5)">${S(d, E.rim, lw * 2 + 6, (o.rim ?? 1))}</g>`) + S(d, M.ink, lw * 2) + P(th, C(M.coatGL)) + P(d, C(M.coatG)) + inside(d, g);
}

// THE HEAD: too long, bald, wet. Unit = its own height k, centre (0, 0). o { x, y, k, yaw, roll, press: [fn(m, q) -> svg], light, under (coal 0..1), ink (streaks 0..1), run 0..1, bumps: [[u, v, r]] (fingers that push the outline out), dark 0..1, hollow, t, seed }
const EGG = [[0.02, -0.5], [-0.154, -0.467], [-0.252, -0.37], [-0.297, -0.21], [-0.302, -0.03], [-0.288, 0.11], [-0.274, 0.21], [-0.19, 0.345], [-0.072, 0.457], [0.03, 0.5], [0.12, 0.457], [0.21, 0.326], [0.268, 0.19], [0.295, 0], [0.298, -0.174], [0.27, -0.326], [0.204, -0.435], [0.112, -0.489]];
export function egg(o) {
  const { k } = o, T = SK.toneOf("wax"), un = o.under ?? 0, t = o.t ?? 0, seed = o.seed ?? 2, dark = o.dark ?? 0, y = Math.sin((o.yaw ?? 0) * Math.PI / 180), f0 = frame({ x: o.x, y: o.y, k, ang: o.roll ?? 0 }), Dk = (c) => (dark ? mix(c, M.coatGD, dark) : c);
  // turning: the chin and the brow swing to the side it faces, the back of the skull swells on the other
  const warp = (u, v) => [u * (1 + 0.1 * Math.abs(y)) + y * (0.1 * Math.max(0, v) - 0.05 * (1 - 2 * Math.abs(v)) * (Math.sign(u) === Math.sign(-y) ? 1 : 0.1)), v], m0 = (u, v) => { const [a, b] = warp(u, v); return f0(a, b); };
  const pu = (o.bumps ?? []), cont = EGG.map(([u, v], i) => { let a = u, b = v; for (const [bu, bv, r, q = 0.02] of pu) { const d = Math.hypot(u - bu, v - bv); if (d < r) { const g = 1 + q * (1 - d / r) / 0.3; a *= g; } } const br = 1 + 0.006 * Math.sin(t * 2.1 + i * 0.9); return m0(a * br, b * br); }), d = smoothPath(cont, true, 0.5);
  // features on the curved front: (u, v) seen at yaw 0 -> where they are now; edge fades them out when they turn away
  const R = 0.31, m = (u, v) => { const a = Math.asin(clamp(u / R, -1, 1)) + (o.yaw ?? 0) * Math.PI / 180, w = R * (1 - 0.55 * Math.max(0, Math.abs(v) - 0.2)); return f0(Math.sin(a) * w + y * 0.03, v); }, seen = (u) => { const a = Math.asin(clamp(u / R, -1, 1)) + (o.yaw ?? 0) * Math.PI / 180; return clamp((Math.cos(a) - 0.12) / 0.35); };
  const lw = clamp(k * 0.0115, 4, 11), so = (u, v, a, b, c, p) => softly({ k, ang: o.roll ?? 0 }, f0, u, v, a, b, Dk(c), p), lf = (a, b, c, w) => leaf(m0(...a), m0(...b), m0(...c), w * k), big = k > 500;
  let g = so(-0.08, -0.26, 0.34, 0.34, T.L, 0.95) + so(0.22, 0.02, 0.24, 0.5, T.D, 0.8) + so(-0.24, 0.24, 0.16, 0.3, T.D, 0.6) + so(0.02, 0.42, 0.34, 0.2, T.D, 0.5);
  if (o.hollow !== 0) g += [[0.115, -0.06, 0.09, 0.1], [0.1, -0.055, 0.05, 0.065]].map(([u, v, a, b], i) => { const c = m(u, v), z = softly({ k, ang: (o.roll ?? 0) + 12 }, () => c, 0, 0, a, b, Dk(i ? T.DD : T.D), (i ? 0.6 : 0.9) * seen(u)); return z; }).join("");
  // hard cel shadow down the far side, its edge cut by hand, hatching inside it
  g += P(smoothPath([[0.21, -0.45], [0.2, -0.3], [0.245, -0.14], [0.228, 0.02], [0.2, 0.16], [0.155, 0.27], [0.09, 0.38], [0.0, 0.445], [-0.07, 0.43], [0.0, 0.53], [0.16, 0.5], [0.3, 0.32], [0.38, 0], [0.36, -0.3]].map(([u, v]) => m0(u, v))), Dk(T.D), 0.5);
  let h = ""; const nh = big ? 30 : 14; for (let i = 0; i < nh; i++) { const v = -0.36 + 0.7 * i / nh, e = 0.3 * Math.sqrt(Math.max(0, 1 - (v * 1.75) ** 2 * 0.72)); h += lf([e + 0.02, v], [e - 0.01, v + 0.02], [e - 0.03 - 0.05 * hash(seed + i * 3), v + 0.045 + 0.02 * hash(i)], 0.0022); } g += P(h, Dk(T.line), 0.6);
  g += (o.press ?? []).map((fn) => fn(m, { seen, T, k, f0, m0 })).join("");
  // coal light from below
  if (un) g += so(0.02, 0.5, 0.4, 0.3, T.hot, 0.62 * un) + P(smoothPath([[-0.27, 0.2], [-0.17, 0.32], [-0.06, 0.425], [0.03, 0.462], [0.12, 0.42], [0.2, 0.31], [0.26, 0.2], [0.3, 0.3], [0.1, 0.6], [-0.1, 0.58], [-0.3, 0.32]].map(([u, v]) => m0(u, v))), T.hot, 0.5 * un) + P(lf([-0.16, 0.355], [-0.06, 0.475], [0.03, 0.488], 0.012) + lf([0.05, 0.486], [0.14, 0.44], [0.2, 0.33], 0.01), E.coalRim, 0.95 * un);
  // ONE hard wet highlight, small lights beside it, drops that run
  const wa = 1 - dark * 0.8; g += P(smoothPath([[-0.19, -0.345], [-0.165, -0.395], [-0.115, -0.425], [-0.075, -0.425], [-0.082, -0.392], [-0.125, -0.35], [-0.165, -0.318]].map(([u, v]) => m0(u, v))) + smoothPath([[-0.215, -0.29], [-0.203, -0.305], [-0.196, -0.29], [-0.206, -0.265]].map(([u, v]) => m0(u, v))) + lf([-0.05, -0.44], [-0.02, -0.452], [0.015, -0.448], 0.007) + lf([-0.281, -0.16], [-0.293, -0.05], [-0.284, 0.06], 0.007) + lf([0.02, -0.02], [0.022, 0.04], [0.02, 0.09], 0.01), "#ffffff", 0.95 * wa);
  if (dark < 0.5) for (const [i, [u, v, z]] of [[-0.235, -0.22, 0.011], [0.13, -0.33, 0.011], [0.2, 0.02, 0.012], [0.24, -0.1, 0.009], [-0.04, 0.4, 0.01], [-0.1, -0.12, 0.007]].entries()) { const sl = ((t * (0.045 + 0.015 * i) + hash(seed + i)) % 1) * 0.07, q = m0(u, v + sl); g += SK.drop(q[0], q[1], k * z, { trail: 4 }); }
  // black ink running down from where the last face was wiped off
  const ia = o.ink ?? 1; if (ia) { const rn = o.run ?? 1; g += P(smoothPath([[0.055, -0.5], [0.09, -0.452], [0.115, -0.4], [0.15, -0.37], [0.175, -0.325], [0.215, -0.33], [0.25, -0.29], [0.27, -0.34], [0.24, -0.45], [0.15, -0.52]].map(([u, v]) => m0(u, v))), M.inkS, 0.93 * ia); let r = ""; for (const [i, [u, v, l, w]] of [[0.118, -0.41, 0.13, 0.008], [0.172, -0.35, 0.34, 0.011], [0.155, -0.37, 0.07, 0.006], [0.212, -0.345, 0.16, 0.007], [0.246, -0.3, 0.3, 0.009], [0.262, -0.33, 0.13, 0.006]].entries()) { const p = m0(u, v); r += SK.inkRun(p, l * k * (0.35 + 0.65 * rn) * (1 + 0.03 * Math.sin(t + i)), w * k, { seed: seed + i, a: ia, bead: 1.05 }); } g += r; }
  const s = `<g transform="translate(-2 -2.5)">${S(d, E.rim, lw * 2 + 7)}</g>` + S(d, M.ink, lw * 2) + P(d, Dk(T.B)) + inside(d, g);
  return { svg: s, d, m, m0, f0, seen, crown: m0(0.02, -0.5), chin: m0(0.03, 0.5), neck: m0(0.05, -0.36) };
}
