// After you: THE BIG CLAWS (fix X1, 23 Dec 2026). Typed point by point off key-I1-v2 (the hand at her cheek) and key-I7-v1 (the hand that comes at us). One broad palm, thumb + three lobes, each runs out into one long bent icicle.
// ============================== USAGE ==============================
//   import { cheekClaw, roarClaw } from "./bt-mice-claw.mjs";     BT.resetIds() + BT.mood() first. Pure functions of their numbers.
//   cheekClaw(o) -> { svg, ice (only the four clear icicles), outlines, at: { wrist, palm, tips: [thumb, 1, 2, 3], arm: [x, y] } }   from the side, fingers curl to screen right (side 1) or left (-1)
//        x, y = the wrist; s = px per key px (1.7 = HOOK's size; the hand is 235 s wide, 230 s high); open 0 (key-I1: a C round her cheek) .. 1 (spread, reaches round the head); ang turns the whole hand; t (lobes work a little); warm, from; k, seed, owner, log
//   roarClaw(o) -> { svg, outlines, at }   foreshortened, palm to us, lobes rise and hook down at us: the last joint is bigger than the palm. x, y = middle of the palm, s (2.5 = ROAR), open 0..1 (0 hooks shut, 1 torn wide), t
//   snowBurst(o) -> svg   opaque hand-cut snow thrown up: x, y, r (px reach), u 0..1 (0 and 1 = nothing, .35 = biggest), seed, dir (deg, -90 up) + cone (deg, 360 = all round), k (px per hh, for the line), flat 1 (height factor), core 1 (0 = only the flying clumps)
// ===================================================================
import * as I from "./bt-ice.mjs";
import { logHand } from "../../limbs.mjs";
import { M, E, D, h2, hash, clamp, lerp, mix, lw, path, fillP, line, clipped } from "./bt-mice-kit.mjs";
const { poly } = I;

// one lobe: P = its middle line [[x, y, half width], ...] px, root first; s1 = where the clear icicle begins
function lobe(P, o) {
  const k = o.k, C = P.map((p) => [p[0], p[1]]), Z = I.spine(C), L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const tot = L[L.length - 1];
  const w = (s) => { const v = clamp(s) * tot; let i = 1; while (i < P.length - 1 && L[i] < v) i++; const u = clamp((v - L[i - 1]) / (L[i] - L[i - 1])), e = i === P.length - 1 ? u ** 1.15 : u * u * (3 - 2 * u); return lerp(P[i - 1][2], P[i][2], e); }, s1 = o.s1 ?? 0.56;
  const T = I.iceTube(C, w, { k, seed: o.seed, len: o.len ?? 0.9, step: 0.075, chips: 0.055, size: o.size ?? 0.13, asp: 1.55, wRef: o.wRef ?? 0.06, tip: true, ink: 0, gap: 0, deepW: 0.55, bevel: 0.008, fine: o.fine ?? 1, warm: o.warm, from: o.from, white: 1 });
  const up = Z.at(lerp(s1, 1, 0.3)), g = (up.ny * 0.8 + up.nx * 0.45) < 0 ? 1 : -1, at = (s, v) => { const p = Z.at(s), q = w(s) * v * g; return [p.x + p.nx * q, p.y + p.ny * q]; };   // v = 1 the lit side
  const N = 6, S = Array.from({ length: N + 1 }, (_, i) => lerp(s1, 1, i / N)), J = [[1, 0.0], [0.62, 0.05], [0.3, -0.035], [-0.05, 0.06], [-0.42, -0.02], [-0.75, 0.045], [-1, 0.0]].map(([v, d]) => at(s1 + d + 0.02 * h2(o.seed + v), v)), side = (v) => S.slice(1).map((s) => at(s, v)), full = [...J.slice().reverse(), ...side(0.97), ...side(-0.97).reverse().slice(1)], wm = clamp(o.warm ?? 0) * 0.6;
  const dark = [J[4], ...side(-0.34).slice(0, -1), at(1, 0), ...side(-0.97).reverse().slice(1), J[6]], hi = S.slice(0, -1).map((s, i) => at(s + 0.03, 0.5 + 0.08 * (i % 2))), nick = [0.3, 0.52].map((u) => { const s = lerp(s1, 1, u); return poly([at(s, 0.9), at(s + 0.02, 0.1), at(s - 0.012, -0.35)], false); }).join("");
  const clear = fillP(poly(full), mix(M.iceL, M.iceLL, 0.25)) + fillP(poly(dark), wm > 0.2 ? mix(M.iceD, M.iceWL, wm) : mix(M.iceD, M.ice, 0.35)) + line(nick, 0.006 * k, M.iceD, 0.8) + line(poly(hi, false), 0.013 * k, "#ffffff", 0.95) + line(poly(J, false), 0.016 * k, M.iceLL) + line(poly(J.map((p) => [p[0], p[1] + 0.004 * k]), false), 0.007 * k, M.iceDD, 0.95);
  return { svg: clipped(T.d, T.svg + clear), ice: line(poly(full), lw(k) * 1.8) + clear, d: T.d, outline: T.outline, at, tip: C[C.length - 1] };
}
const inked = (T, k, q = 2) => line(T.d, lw(k) * q);
const plate = (P, o) => { const O = I.chip(P, { seed: o.seed, k: o.k, a: 0.012 }); return { outline: O, d: poly(O), svg: I.facets(O, { k: o.k, seed: o.seed + 2, at: o.at, ang: o.ang ?? 0, size: o.size ?? 0.17, asp: o.asp ?? 1.35, tone: o.tone ?? 0, ink: 0, gap: o.gap ?? 0.07, deep: 0.55, bevel: 0.01, white: 0, inside: o.inside ?? "", warm: o.warm, from: o.from, fine: o.fine ?? 1 }) }; };
// long cracks: dark line, white edge
const cracks = (L, k) => { const d = L.map((c) => poly(c, false)).join(""); return `<g transform="translate(${I.num(0.006 * k)} ${I.num(0.007 * k)})">${line(d, 0.011 * k, M.iceLL, 0.95)}</g>` + line(d, 0.009 * k, M.iceDD); };
const mixP = (A, B, u) => A.map((p, i) => p.map((v, e) => lerp(v, B[i][e], u)));

// ---------- key-I1: numbers are pixels of the key, wrist at (40, 592)
const CK = { w: [40, 592],
  palm: [[14, 664], [4, 628], [8, 594], [18, 566], [42, 556], [78, 562], [110, 560], [124, 578], [124, 608], [132, 640], [112, 666], [92, 694], [66, 706], [40, 702], [22, 688]],
  T: [[[84, 588, 24], [116, 572, 21], [146, 562, 18], [174, 556, 17.5], [198, 568, 14], [218, 584, 9.5], [241, 610, 0]], [[84, 586, 24], [112, 560, 21], [140, 540, 18], [168, 528, 17.5], [194, 532, 14], [220, 542, 9.5], [250, 562, 0]]],
  1: [[[84, 606, 27], [108, 636, 25], [134, 658, 22], [160, 674, 21], [190, 700, 16], [222, 717, 10.5], [260, 728, 0]], [[84, 604, 27], [114, 628, 25], [144, 644, 22], [172, 655, 21], [203, 673, 16], [232, 685, 10.5], [266, 694, 0]]],
  2: [[[60, 632, 26], [80, 676, 23], [106, 714, 21.5], [134, 740, 20.5], [170, 758, 16], [212, 768, 10.5], [262, 767, 0]], [[62, 632, 26], [88, 674, 23], [116, 706, 21.5], [146, 728, 20.5], [182, 744, 16], [222, 754, 10.5], [267, 757, 0]]],
  3: [[[36, 648, 24], [44, 700, 20], [66, 744, 18.5], [94, 774, 18], [132, 790, 14], [172, 794, 9], [222, 783, 0]], [[36, 650, 24], [46, 706, 20], [70, 752, 18.5], [98, 786, 18], [138, 808, 14], [182, 819, 9], [236, 820, 0]]] };
export function cheekClaw(o) {
  const s = o.s ?? 1.7, k = o.k ?? 600, sd = o.side ?? 1, op = clamp(o.open ?? 0), t = o.t ?? 0, W = CK.w, F0 = I.frame(o.x, o.y, o.ang ?? 0, s), F = (x, y) => F0((x - W[0]) * sd, y - W[1]), lit = { k, warm: o.warm, from: o.from, fine: o.fine };
  const fin = (n, i) => { const wk = 1.6 * Math.sin(t * 1.3 + i * 1.7), P = mixP(CK[n][0], CK[n][1], clamp(op * 1.18 - 0.06 * i)).map(([x, y, w], j) => { const q = (j / 6) ** 2; return [...F(x + wk * q * 0.4, y + wk * q), w * s]; }); return lobe(P, { ...lit, seed: (o.seed ?? 8) + i * 7, len: 1.02 * s * 350 / k / 1.7, s1: n === "T" ? 0.6 : 0.55 }); };
  const T = fin("T", 0), A = fin("1", 1), B = fin("2", 2), C = fin("3", 3), pm = plate(CK.palm.map((p) => F(...p)), { ...lit, seed: (o.seed ?? 8) + 40, at: [o.x, o.y], ang: (o.ang ?? 0) + 50 * sd, gap: 0.1 });
  const cr = cracks([[[20, 600], [46, 604], [62, 622], [88, 626], [104, 646], [122, 648]], [[62, 622], [58, 648], [70, 668], [66, 688]], [[88, 626], [98, 604], [118, 598]], [[46, 604], [54, 584], [50, 566]]].map((L) => L.map((p) => F(...p))), k);
  const ic = (L, n, a, b, q) => I.icicles(I.rowOfIcicles(L.map((p) => F(...p)).sort((p, r) => p[0] - r[0]), { n, len: [a * s, b * s], seed: q }), { k: k * 0.9, warm: o.warm }), hang = ic([[14, 676], [30, 694], [52, 706]], 4, 12, 62, 4) + I.icicles([[C, 0.46, 44], [C, 0.56, 22], [B, 0.5, 16], [B, 0.6, 24]].map(([q, u, l], i) => { const a1 = q.at(u, -0.8), a2 = q.at(u, 0.8), p = a1[1] > a2[1] ? a1 : a2; return { x: p[0], y: p[1], len: l * s, w: 3.4 * s + l * 0.05 * s }; }), { k: k * 0.9, warm: o.warm, seed: 3 });
  // frozen straw caught in the back of the hand and round the wrist
  const st = [[30, 690, 96, 40, 5], [58, 704, 84, 30, 4]].map(([x, y, a, l, n], i) => { const p = F(x, y); return { x: p[0], y: p[1], ang: sd > 0 ? a : 180 - a, len: l * s, n, fan: 30, w: 26 * s }; }), thread = [[[24, 596], [70, 578]], [[30, 612], [58, 640]], [[78, 600], [116, 594]], [[70, 662], [96, 640]], [[36, 664], [50, 634]]].map((L) => poly(L.map((p) => F(...p)), false)).join("");
  const at = { wrist: [o.x, o.y], palm: F(80, 624), tips: [T, A, B, C].map((q) => q.tip), arm: F(30, 588) };
  if (o.log !== false) logHand({ owner: o.owner ?? "thing.L", wrist: at.wrist, tip: A.tip, grip: at.palm, pose: "open", big: true, headH: k, arm: true });
  const svg = I.strands(st, { k, seed: 12 }) + hang + line(pm.d, lw(k) * 2) + inked(C, k) + C.svg + inked(B, k) + B.svg + inked(T, k) + T.svg + inked(A, k) + A.svg + pm.svg + clipped(pm.d, line(thread, 0.013 * k, M.iceDD, 0.7) + line(thread, 0.008 * k, M.straw, 0.9)) + cr;
  return { svg, ice: [C, B, T, A].map((q) => q.ice).join(""), outlines: [T, A, B, C, pm].map((q) => q.outline), at };
}

// ---------- key-I7: numbers are pixels of the key, palm's middle at (172, 598). Each lobe = [root .. knuckle] going away from us, then [knuckle .. tip] that hooks down at us, in front and bigger
const RK = { c: [172, 598],
  palm: [[120, 540], [150, 526], [176, 534], [206, 526], [236, 536], [252, 560], [258, 598], [246, 632], [214, 650], [184, 664], [146, 668], [112, 656], [94, 622], [98, 578]],
  a: [[[146, 566, 24], [130, 526, 25], [118, 492, 26]], [[118, 586, 24], [86, 566, 24], [58, 566, 25]], [[208, 562, 24], [214, 518, 24], [216, 478, 25]], [[236, 604, 24], [268, 598, 24], [298, 598, 24]]],
  b: [[[116, 480, 27], [118, 512, 29], [126, 548, 24], [138, 592, 15], [160, 650, 0]], [[52, 562, 26], [46, 600, 29], [56, 642, 25], [84, 684, 15], [132, 734, 0]], [[214, 464, 26], [238, 468, 28], [256, 494, 23], [266, 532, 14], [268, 588, 0]], [[300, 586, 25], [322, 606, 27], [330, 640, 22], [326, 678, 13], [302, 730, 0]]],
  shut: [[8, 16], [26, 8], [-10, 18], [-22, 6]] };
export function roarClaw(o) {
  const s = o.s ?? 2.5, k = o.k ?? 400, op = clamp(o.open ?? 1), t = o.t ?? 0, c = RK.c, F0 = I.frame(o.x, o.y, o.ang ?? 0, s), F = (x, y) => F0(x - c[0], y - c[1]), K = s * 240, one = K < 360 ? 1 / 1.24 : 1, lit = { k: K, warm: o.warm, from: o.from, fine: o.fine ?? 0 };
  const fin = [1, 0, 2, 3].map((i) => { const [sx, sy] = RK.shut[i], z = 1 - op, wk = Math.sin(t * 5 + i * 2) * 1.6, far = RK.a[i].map(([x, y, w], j) => [...F(x + sx * z * j * 0.5, y + sy * z * j * 0.5 + wk * j * 0.3), w * s]), near = RK.b[i].map(([x, y, w], j) => [...F(x + sx * z * (1 + j * 0.55) + wk * j * 0.4, y + sy * z * (1 - j * 0.2) + wk), w * s]);
    const A = I.iceTube(far.map((p) => [p[0], p[1]]), (u) => lerp(far[0][2], far[2][2], u), { ...lit, seed: 70 + i, len: 0.42, step: 0.09, chips: 0.05, size: 0.17 * one, ink: 0, gap: 0, deepW: 0.7, tone: -0.1 }), B = lobe(near, { ...lit, seed: 81 + i * 5, len: 0.8, s1: 0.47, size: 0.16 * one, wRef: 0.11 }); return { A, B }; });
  const pm = plate(RK.palm.map((p) => F(...p)), { ...lit, seed: 46, at: F(178, 520), ang: (o.ang ?? 0) - 90, size: 0.3 * one, asp: 2.1, tone: -0.16, gap: 0 }), hollow = path([[140, 590], [172, 574], [210, 584], [222, 612], [196, 634], [158, 638], [134, 618]].map((p) => F(...p))), W = lw(k) * 2.3;
  const cr = cracks([[[104, 610], [132, 606], [150, 622], [180, 614], [198, 630], [236, 622]], [[150, 622], [146, 648], [156, 662]], [[180, 614], [188, 586], [178, 560], [186, 540]], [[188, 586], [222, 572], [240, 556]]].map((L) => L.map((p) => F(...p))), K);
  const hang = I.icicles(I.rowOfIcicles([[118, 652], [150, 666], [190, 658], [232, 636]].map((p) => F(...p)), { n: 6, len: [14 * s, 78 * s], seed: 5 }), { k: K });
  const at = { palm: [o.x, o.y], wrist: F(180, 560), tips: fin.map((f) => f.B.tip) }; if (o.log !== false) logHand({ owner: o.owner ?? "mio.R", wrist: at.wrist, tip: at.tips[1], grip: at.palm, pose: "open", big: true, headH: k, arm: true });
  const svg = hang + line(pm.d, W) + fin.map((f) => line(f.A.d, W) ).join("") + fin.map((f) => f.A.svg).join("") + pm.svg + clipped(pm.d, fillP(hollow, M.iceDD, 0.34) + line(path([[108, 586], [140, 560], [176, 562], [214, 552], [246, 570]].map((p) => F(...p)), false), 0.02 * K, M.iceLL, 0.5)) + cr + fin.map((f) => line(f.B.d, W * 1.1) + f.B.svg).join("");
  return { svg, outlines: [pm.outline, ...fin.flatMap((f) => [f.A.outline, f.B.outline])], at };
}
// ---------- snow: ragged tongues from a core, then the core falls apart into clumps that fly on
export function snowBurst(o) {
  const u = clamp(o.u ?? 0.35); if (u <= 0.001 || u >= 0.999) return ""; const { x, y, r } = o, k = o.k ?? 300, sd = o.seed ?? 1, cone = (o.cone ?? 360) * D, dir = (o.dir ?? -90) * D, full = cone > 6.2, fl = o.flat ?? 1, g = I.ease(u / 0.32), go = I.ease((u - 0.42) / 0.55), n = Math.round((o.n ?? 11) * 1.6), P = [], In = [], a0 = dir - cone / 2;
  const at = (a, q, dy = 0) => [x + Math.cos(a) * q, y + Math.sin(a) * q * fl + dy], top = mix(M.snowL, "#ffffff", 0.75), sh = mix(M.snow, M.iceL, 0.5), w = lw(k) * 0.8;
  for (let i = 0; i < n; i++) { const st = cone / n, a = a0 + (i + 0.5 + 0.35 * h2(sd + i * 2.1)) * st, L = r * g * (0.84 + 0.24 * hash(sd + i * 3.7) ** 1.6) * (1 - 0.5 * go), V = r * g * (0.7 + 0.1 * hash(sd + i * 5.1)) * (1 - 0.7 * go), e = st * 0.25, b = 0.09 * h2(i * 1.3 + sd); P.push(at(a - st * 0.46, V), at(a - e, L * 0.86), [...at(a + b, L * 1.04), 1], at(a + e, L * 0.82)); In.push(at(a - st * 0.4, V * 0.66), at(a, L * 0.68)); }
  if (!full) { P.push(at(a0 + cone, r * g * 0.24), at(dir + Math.PI, r * 0.1 * g)); P.unshift(at(a0, r * g * 0.24)); In.push(at(dir + Math.PI, r * 0.08 * g)); }
  const d = path(P), id = clipped(d, fillP(path(In), sh, 0.75) + line(path(In.filter((_, i) => i % 2)), 0.01 * k, sh, 0.8)); let c1 = "", c2 = "", c3 = "";
  for (let i = 0; i < n * 3; i++) { const a = a0 + cone * hash(sd + 41 + i * 1.7), v = r * (0.7 + 0.75 * hash(sd + 53 + i * 2.3)), q = v * (0.35 + 0.95 * I.ease(u * 1.15)), z = r * (0.014 + 0.045 * hash(sd + 61 + i * 3.1) ** 2.4) * Math.min(1, u * 5) * clamp((1 - u) * 2.6), p = at(a, q, r * 0.75 * u * u); if (z < 1) continue; const O = Array.from({ length: 6 }, (_, j) => { const b = j / 6 * 6.283 + i, m = z * (0.75 + 0.5 * hash(i + j * 1.3)); return [p[0] + Math.cos(b) * m * 1.15, p[1] + Math.sin(b) * m]; }), e = path(O); if (z > r * 0.03) c1 += e; else c3 += e; if (z > r * 0.03) c2 += path(O.map((v2) => [lerp(p[0], v2[0], 0.6) + z * 0.2, lerp(p[1], v2[1], 0.5) + z * 0.36])); }
  const fade = 1 - I.ease((u - 0.72) / 0.26); return line(c1, w * 1.3) + fillP(c1, top) + fillP(c2, sh) + fillP(c3, "#ffffff") + (fade > 0.02 && (o.core ?? 1) ? `<g opacity="${I.num(fade)}">` + line(d, w * 1.5) + fillP(d, top) + id + "</g>" : "");
}

