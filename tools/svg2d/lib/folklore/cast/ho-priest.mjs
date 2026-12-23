// Hoichi: THE OLD PRIEST (about seventy) and THE VILLAGER with the lamp (A3, 23 Dec 2026). cast-sheet-google-v1: bald, long white brows, deep kind folds, plum robe with leaf sprigs, white under collar, wooden beads.
// ============================== USAGE ==============================
//   import { priest, priestHead, villager, villagerHead, makePriest, makeVillager, PRIEST_POSES, PRIEST_EXPR } from "./folklore/cast/ho-priest.mjs";       per frame: HO.resetIds(); resetIds() (base/figure.mjs); HO.mood(...); then
//   const p = priest(pose, { x, y, k, yaw, t, ... })  -> { svg, back, front, hands, at }     the same st and return as boy() in ho-boy.mjs (svg = front = finished picture). x, y = HEAD CENTRE at the start of the pose; anchor: "floor" -> the floor point. Standing the floor is 4.7 hh under the head centre, kneeling 3.0, sitting 2.5
//   priest poses (u 0..1 = the pose's own gesture, the ease is inside)
//     stand      hands folded in the sleeves' way                walk | hurry       on the spot; speed
//     paint      kneels, the brush touches `to` [x, y] px; stroke (hh, 0.08), rate (1.3 per s)
//     tie        (19, far off) bends over the bag and pulls the knot; the bag stands in front of him
//     call       (21) half turned: give yaw = the way his body goes; his head looks to lookTo (deg on the picture, default the other side of yaw); u = the arm goes up; he waves by himself; bag: true
//     sit        (17B) sits on his heels, hands in his lap       laugh              (30) u: one hand wipes the eye; kneel: true = on his knees, else he stands
//     flinch     (32) u: draws back, one hand comes up
//   priestHead({ x, y, k, yaw, pitch, roll, expr, u, look, talk, blink, t, seed, light, tears, wet })      expr: calm grave work hurry relief flinch
//   villager(pose, st)   poses: stand (breathless, lamp in his right hand; breath 2) point (u: shows the way) run      at.light = the middle of his lamp      villagerHead(o)   expr: calm breathless
//   makePriest({ id }), makeVillager({ id }) = persons for scene() of the movement base; after HO.mood
// ===================================================================
import * as HO from "../../legend-ho-look.mjs";
import { person, ringsFor, skirtOf, SHAPE, mixc, INK, taperLine, vNeck, throat, onArm, sleeveArt } from "../base/wardrobe.mjs";
import { shade, shadeLow, folds, vline, hline, wrap, colour } from "../base/garments.mjs";
import { reach, within, solved } from "../base/figure.mjs";
import { standing, hang } from "../base/stand.mjs";
import { hanging, blendReach } from "../base/moves.mjs";
import { walkPose, run as runMove } from "../base/moves-ground.mjs";
import { kneelTall } from "../base/moves-pair.mjs";
import { lineW, path, f1, clamp, lerp } from "../base/limbs.mjs";
import { add, sub, mul, unit, mv, Ry } from "../../kit/skeleton.mjs";
import { paintHead, sym, stage, cached, headFor, faceOf, headTurn, soft, X, Hh, HD, toWorld, brush, lanternStick, bag } from "./ho-people-kit.mjs";
const { M, E } = HO, TAU = Math.PI * 2, sdOf = (S) => (S === "L" ? 1 : -1), P2 = (p) => `${f1(p[0])} ${f1(p[1])}`;

// ---------- the priest's head
const B0 = { open: 0.8, low: 0.2, happy: 0, iris: 1, lx: 0, ly: 0, by: 0, bi: 0.02, bo: 0, bsk: 0, mw: 17, mc: 0.0, mo: 0, up: 0.25, mr: 0.4, skew: 0, wob: 0, jaw: 0, tongue: 0, tip: 0, blush: 0.25, tears: 0, brim: 0, pale: 0, fold: 0.7, brow: 0.5 };
const OLD = [[0, sym([[0, -0.5], [0.172, -0.468], [0.29, -0.368], [0.338, -0.2], [0.332, -0.03], [0.334, 0.11], [0.272, 0.3], [0.158, 0.455], [0, 0.5]])],
  [35, [[-0.02, -0.5], [0.16, -0.465], [0.285, -0.355], [0.333, -0.19], [0.302, -0.045], [0.335, 0.09], [0.272, 0.285], [0.205, 0.44], [0.07, 0.502], [-0.1, 0.452], [-0.222, 0.335], [-0.31, 0.19], [-0.372, 0.02], [-0.395, -0.17], [-0.34, -0.355], [-0.19, -0.47]]],
  [62, [[-0.03, -0.5], [0.15, -0.465], [0.275, -0.355], [0.328, -0.19], [0.296, -0.05], [0.318, 0.085], [0.302, 0.29], [0.245, 0.442], [0.12, 0.502], [-0.04, 0.455], [-0.16, 0.355], [-0.265, 0.25], [-0.37, 0.09], [-0.43, -0.12], [-0.385, -0.33], [-0.23, -0.465]]],
  [90, [[-0.06, -0.5], [0.12, -0.465], [0.25, -0.36], [0.316, -0.2], [0.282, -0.065], [0.294, 0.08], [0.3, 0.28], [0.29, 0.43], [0.19, 0.5], [0.04, 0.458], [-0.08, 0.375], [-0.2, 0.32], [-0.36, 0.17], [-0.455, -0.06], [-0.43, -0.29], [-0.27, -0.455]]],
  [135, [[0, -0.5], [0.17, -0.465], [0.288, -0.36], [0.338, -0.2], [0.332, -0.02], [0.325, 0.13], [0.275, 0.31], [0.175, 0.435], [0.03, 0.462], [-0.11, 0.42], [-0.21, 0.355], [-0.3, 0.21], [-0.368, 0.02], [-0.386, -0.17], [-0.335, -0.355], [-0.19, -0.47]]],
  [180, sym([[0, -0.5], [0.172, -0.468], [0.29, -0.368], [0.338, -0.2], [0.342, -0.02], [0.325, 0.15], [0.255, 0.31], [0.155, 0.42], [0, 0.452]])]];
export const PRIEST = {
  name: "priest", seed: 6, R: [0.275, 0.075], jaw: 0.05, talk: 0.075, mouthY: 0.318, mouthZ: 1, blushY: 0.17, tearLen: 0.28, lipW: 0.9, shape: OLD,
  ear: { phi: 95, r: 0.96, off: 0.095, deep: 0.085, h: 0.14, y: 0.05 }, nose: { y: 0.19, out: 0.075, len: 0.2, under: 0.045, w: 0.058, ridge: 0.95, wing: 1 },
  eye: { phi: 27, dphi: 12.5, y: 0.012, h: 0.05, iris: 0.037, round: 0.62, slant: 0.35, lash: 1.1 }, brow: { p0: 9, p1: 55, y: -0.082, arch: 0.036, w: 0.062, droop: 0.09, long: true },
  skin: (k) => ({ f: mixc(k.f, M.skinL, 0.12) }), B0,
  expr: {
    calm: { mc: 0.02 }, grave: { bi: 0.045, bo: -0.014, mc: -0.026, mw: 15, low: 0.3, open: 0.84, fold: 1, brow: 1 }, work: { open: 0.62, ly: 0.45, bi: -0.012, mw: 12, mc: -0.004, low: 0.3, brow: 0.7 },
    hurry: { open: 1.12, bi: 0.03, by: 0.022, mo: 0.09, mw: 15, mr: 0.8, jaw: 0.5, brow: 0.9, tongue: 0.5, fold: 0.8 }, relief: { happy: 1, mc: 0.062, mo: 0.085, mw: 23, up: 0.1, jaw: 0.4, by: 0.028, bi: 0.02, tears: 0.45, tongue: 0.8, fold: 1.2, brow: 0.8, blush: 0.6 },
    flinch: { open: 0.24, low: 0.4, bi: -0.028, bo: 0.0, mc: -0.03, mw: 19, mo: 0, wob: 0.5, fold: 1.2, brow: 1 },
  },
  teeth: ({ mo, mw, my, e, Q, w }) => { if (mo < 0.05) return ""; const top = (v) => my - e.mc * v * v - e.skew * v + e.mc * 0.55 - mo * e.up * (1 - v * v) ** 0.55, A = [-0.8, -0.4, 0, 0.4, 0.8]; const h = Math.min(0.03, mo * 0.32); return `<path d="${path([...A.map((v) => Q(v * mw, top(v) - 0.015, 0.02)), ...A.slice().reverse().map((v) => Q(v * mw, top(v) + h, 0.02))])}" fill="${mixc(E.white, M.skin, 0.18)}"/>` + A.slice(1, 4).map((v) => taperLine([Q(v * mw + 1, top(v), 0.02), Q(v * mw + 1, top(v) + h, 0.02)], w * 0.35, { a: 0, b: 0, col: mixc(M.skinS, INK, 0.3) })).join(""); },
  // hollow cheeks and temples, the folds of a face that has listened for seventy years
  under: (C) => { const { Q, seen, SK, k, big, ln, e, w } = C, col = mixc(SK.s, INK, 0.3); if (!big) return ""; let s = "";
    for (const g of [-1, 1]) { if (seen(g * 48) > 0.12) s += `<path d="${path([Q(g * 40, 0.17), Q(g * 56, 0.12), Q(g * 66, 0.2), Q(g * 50, 0.36), Q(g * 40, 0.4), Q(g * 45, 0.28)])}" fill="${SK.s}" opacity=".42"/>`; if (seen(g * 27) > 0.1) s += `<path d="${path([Q(g * 14, 0.052), Q(g * 26, 0.075), Q(g * 41, 0.045), Q(g * 38, 0.105), Q(g * 26, 0.125), Q(g * 15, 0.09)])}" fill="${SK.s}" opacity=".5"/>`; }
    s += [-0.29, -0.235, -0.18].map((y, i) => ln([-22 + i * 5, -12, 0, 12, 24 - i * 4].map((ph, j) => [ph, y + 0.012 * Math.sin(j * 1.9 + i) - e.by * 0.5 - (Math.abs(ph) < 14 ? 0.022 * e.brow : 0)]), 0.36 + 0.3 * e.brow, { col, a: 0.5, b: 0.5 })).join("");
    for (const g of [-1, 1]) { s += ln([[g * 4.5, -0.125 - e.by * 0.5], [g * 5.5, -0.085], [g * 4, -0.045]], 0.35 + 0.45 * e.brow, { col }); if (C.fine) for (const [a, b] of [[-0.022, -0.05], [0.012, 0.012], [0.045, 0.07]]) s += ln([[g * 43, a + 0.012], [g * 49, (a + b) / 2 + 0.01], [g * 56, b + 0.01]], 0.42, { col, a: 0.2, b: 0.8 }); }
    for (const [ph, y, r] of [[34, -0.31, 0.014], [41, -0.27, 0.009], [-48, -0.24, 0.012], [150, -0.2, 0.013]]) if (seen(ph) > 0.2) { const p = Q(ph, y); s += `<ellipse cx="${f1(p[0])}" cy="${f1(p[1])}" rx="${f1(r * k * 1.2)}" ry="${f1(r * k)}" fill="${SK.s}" opacity=".6"/>`; } void w; return s; },
  lids: (C, c, dp, y0, up, g) => C.ln([-0.95, -0.4, 0.2, 0.75, 1.15].map((v) => [c + v * dp, y0 + Math.min(-0.024, up(clamp(v, -0.9, 0.9)) - 0.02) + 0.012 * v * g]), 0.5, { col: mixc(C.SK.s, INK, 0.45) }),
  over: (C) => { const { ln, e, big, SK } = C; if (!big) return ""; let s = ""; const col = mixc(SK.s, INK, 0.5), j = 0.03 * e.jaw; for (const g of [-1, 1]) { s += ln([[g * 17, 0.165], [g * 25, 0.21 - 0.012 * e.happy], [g * (e.mw + 11), 0.275 - e.mc * 0.6], [g * (e.mw + 11.5), 0.345 + j - e.mc * 0.5]], 0.55 + 0.35 * e.fold, { col, a: 0.25, b: 0.5 }) + ln([[g * (e.mw + 3), 0.385 + j], [g * (e.mw + 3), 0.43 + j], [g * (e.mw - 2), 0.462 + j]], 0.5 * e.fold, { col }) + ln([[g * 13, 0.07], [g * 23, 0.1], [g * 34, 0.092]], 0.5, { col, a: 0.4, b: 0.6 }); }
    return s + ln([[-7, 0.44 + j], [0, 0.432 + j], [7, 0.44 + j]], 0.42, { col }); },
};
export const PRIEST_EXPR = Object.keys(PRIEST.expr);
export const priestHead = (o) => paintHead(PRIEST, o);

// ---------- the villager's head: thirty-five, stubble, a cloth tied round the head
export const VILLAGER = {
  ...PRIEST, name: "villager", seed: 9, skin: (k) => ({ f: mixc(k.f, k.s, 0.24), s: mixc(k.s, INK, 0.08) }), shape: OLD.map(([y, L]) => [y, L.map(([a, b], i) => [a * 1.06, i === 0 || i === 1 || i === 15 ? b * 1.0 : b])]), mouthY: 0.315, talk: 0.1,
  hair: [[0, -0.17], [30, -0.18], [60, -0.12], [90, -0.06], [130, 0.03], [180, 0.08]], cap: () => ({ f: M.cloth, d: M.clothD, l: mixc(M.cloth, "#ffffff", 0.4), line: 1.1 }),
  capOver: ({ T, w, sg, a, k }) => k < 90 || a > 120 ? "" : [[-0.3, -0.36, -0.27], [0.02, -0.33, -0.23], [0.22, -0.4, -0.3]].map(([x, y0, y1]) => taperLine([T([x + sg * 0.06, y0]), T([x + sg * 0.1, (y0 + y1) / 2 - 0.02]), T([x + sg * 0.17, y1])], w * 0.6, { col: mixc(M.clothD, INK, 0.3), a: 0.3, b: 0.7 })).join(""),
  eye: { phi: 26, dphi: 11.5, y: 0.03, h: 0.062, iris: 0.05, round: 0.55, lash: 1.2 }, brow: { p0: 9, p1: 41, y: -0.075, arch: 0.02, w: 0.058 }, nose: { y: 0.185, out: 0.06, len: 0.13, under: 0.045, w: 0.05, wing: 1 },
  B0: { ...B0, open: 1, low: 0.05, bi: 0, fold: 0.4, brow: 0 }, expr: { calm: {}, breathless: { open: 1.14, by: 0.024, bi: 0.03, mo: 0.1, mw: 16, mr: 0.8, jaw: 0.6, tongue: 0.6 } },
  under: (C) => { const { Q, seen, SK, k, big } = C; if (!big) return ""; let s = `<path d="${path([[-60, 0.2], [-30, 0.27], [0, 0.245], [30, 0.27], [60, 0.2], [58, 0.42], [20, 0.5], [-20, 0.5], [-58, 0.42]].map(([p, y]) => Q(p, y)))}" fill="${mixc(SK.s, M.scalpD, 0.5)}" opacity=".32"/>`; for (let i = 0; i < 16; i++) { const p = -50 + 100 * HO.hash(i * 3.3), y = 0.36 + 0.1 * HO.hash(i * 7.1); if (seen(p) < 0.15) continue; const q = Q(p, y); s += `<circle cx="${f1(q[0])}" cy="${f1(q[1])}" r="${f1(0.006 * k)}" fill="${INK}" opacity=".5"/>`; } return s; },
  lids: undefined, over: (C) => { const { ln, e, big, SK } = C, col = mixc(SK.s, INK, 0.45); return big ? [-1, 1].map((g) => ln([[g * 18, 0.17], [g * 27, 0.22], [g * (e.mw + 9), 0.28]], 0.6, { col })).join("") : ""; },
  late: ({ T, w, yaw, k }) => { const th = (180 + yaw) * Math.PI / 180, z = Math.cos(th), x = 0.42 * Math.sin(th); if (k < 60 || (z < 0.05 && Math.abs(x) < 0.33)) return ""; const s = Math.sign(x) || 1, p = [x, -0.02], L = (a, b, c, d) => path([T([p[0], p[1] - 0.03]), T([p[0] + s * a, p[1] + b]), T([p[0] + s * c, p[1] + d]), T([p[0] + s * a * 0.6, p[1] + b + 0.07])]); return [L(0.12, 0.05, 0.16, 0.2), L(0.14, -0.05, 0.25, 0.04)].map((d) => `<path d="${d}" fill="${M.cloth}" stroke="${INK}" stroke-width="${f1(w)}" stroke-linejoin="round"/>`).join(""); },
};
export const villagerHead = (o) => paintHead(VILLAGER, o);

// ---------- the clothes
const skin = (z = 0) => ({ f: mixc(M.skin, z < 0 ? M.skinL : M.skinS, Math.abs(z)), s: M.skinS, l: M.skinL });
export const PRIEST_PROP = { H: 5.2, hip: 2.5, knee: 1.37, ankle: 0.2, shoulder: 3.86, neck: 4.02, head: 4.74, sw: 0.5, hw: 0.25, ua: 0.84, fa: 0.76, hand: 0.47, foot: 0.7, hunch: 5 };
// one leaf twig: three pairs and a tip
const twig = ([x, y], r, sx, a) => { const c = Math.cos(a), s = Math.sin(a), T = (u, v) => [x + (c * u - s * v) * r * sx, y + (s * u + c * v) * r]; const leaf = (v, g, l) => { const p = T(0, v), q = T(g * l, v - l * 0.75), m1 = T(g * l * 0.2, v - l * 0.7), m2 = T(g * l * 0.85, v - l * 0.1); return `M${P2(p)}Q${P2(m1)} ${P2(q)}Q${P2(m2)} ${P2(p)}Z`; }; const t0 = T(-0.03, 1), t1 = T(0.03, 1), tp = T(0, -0.55), L = T(-0.2, -0.75), R = T(0.2, -0.75), e = T(0, -1.15); return `M${P2(t0)}L${P2(tp)}L${P2(t1)}Z` + leaf(0.55, 1, 0.62) + leaf(0.4, -1, 0.62) + leaf(-0.02, 1, 0.55) + leaf(-0.16, -1, 0.52) + `M${P2(tp)}Q${P2(L)} ${P2(e)}Q${P2(R)} ${P2(tp)}Z`; };
const twigs = (Z, k, c, o) => { let d = ""; for (let i = 0; i < o.rows; i++) for (let j = 0; j < o.cols; j++) { const f = -180 + 360 * (j + (i % 2) / 2 + 0.2) / o.cols, y = lerp(o.i0, o.i1, o.rows > 1 ? i / (o.rows - 1) : 0), v = Z.seen(f, y); if (v < 0.2 || Z.folded(f, y, 1)) continue; d += twig(Z.pt(f, y), o.r * k, Math.max(0.35, v), ((i * 3 + j * 5) % 7 - 3) * 0.16); } return `<path d="${d}" fill="${c}"/>`; };
const beads = (q) => { const { S, k, w, P } = q, lo = q.iOf(P.prop.shoulder - 1.0), hi = q.n, L = []; for (let i = 0; i <= 60; i++) { const u = -1 + i / 30, a = Math.abs(u); L.push([Math.sign(u) * (8 + 32 * Math.sin(Math.min(1, a * 1.25) * Math.PI / 2) - (a > 0.8 ? 0 : 0)) * Math.min(1, a * 5), lerp(lo, hi, a ** 1.25)]); }
  const pts = L.map(([f, i]) => ({ p: S.pt(f, i), v: S.seen(f, i) })); let last = null, s = ""; const r = 0.042 * k; for (const { p, v } of pts) { if (v < 0.03) { last = null; continue; } if (last && Math.hypot(p[0] - last[0], p[1] - last[1]) < r * 1.75) continue; last = p; s += `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(r + w * 0.45)}" fill="${INK}"/><circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(r)}" fill="${M.beadD}"/><circle cx="${f1(p[0] + 0.2 * r * (q.cam.lt ?? 1))}" cy="${f1(p[1] - 0.22 * r)}" r="${f1(r * 0.72)}" fill="${M.bead}"/>` + (k > 150 ? `<circle cx="${f1(p[0] + 0.34 * r * (q.cam.lt ?? 1))}" cy="${f1(p[1] - 0.4 * r)}" r="${f1(r * 0.2)}" fill="${M.skinL}"/>` : ""); } return s; };
export function makePriest(o = {}) {
  return cached("priest" + (o.id ?? ""), () => {
    const cl = colour(M.plum, M.plumD, M.plumL), prop = PRIEST_PROP, SK = skin(-0.12), dk = mixc(M.plumD, INK, 0.15), pat = M.plumPat, white = { f: M.cloth, s: M.clothD };
    return person({
      id: o.id ?? "priest", kind: "man", prop, handLen: 0.5, headSize: 1, skin: SK, colours: {}, hangOut: 0.24, neckR: 0.135, rings: ringsFor(prop, SHAPE.man, { w: 0.86 }), waist: prop.hip + 0.3, skirtLen: 2.42, onePiece: true,
      top: { c: cl, marks: (q) => shade(q.S, q.n, M.plumD, 0.5) + twigs(q.S, q.k, pat, { rows: 3, cols: 7, r: 0.115, i0: q.n * 0.2, i1: q.n * 0.78 }) + wrap(q, { h0: prop.shoulder - 0.52, w: 33, band: 11, c: mixc(M.plum, M.plumD, 0.55), skin: white, to: -44 }) + vNeck(q, { h0: prop.shoulder - 0.24, w: 19, band: 0, c: M.cloth, skin: { f: SK.f, s: SK.s } }) },
      belt: { c: colour(mixc(M.bead, M.rope, 0.35), M.beadD), low: -0.08, high: 0.09, wide: 1.05, art: (q) => hline(q.S, 0.25, M.beadD, q.w * 0.5) },
      skirt: { rings: skirtOf([[0, 0.43, 0.33], [0.14, 0.465, 0.375], [0.4, 0.5, 0.42], [0.7, 0.54, 0.46], [1, 0.585, 0.5]]), c: cl, marks: (q) => shadeLow(q.Q, q.m, M.plumD, 0.42) + folds(q.Q, q.m, M.plumD, [-150, -112, -62, 60, 112, 150, 22], 0.55, 0.08) + twigs(q.Q, q.k, pat, { rows: 5, cols: 8, r: 0.115, i0: q.m * 0.14, i1: q.m * 0.86 }) + vline(q.Q, (v) => -34 + 10 * v, 0, q.m, INK, q.w * 0.85) + vline(q.Q, (v) => -23 + 9 * v, 0, q.m, dk, q.w * 0.7) + hline(q.Q, q.m * 0.955, dk, q.w * 0.6) },
      seamArt: (q, Z) => shadeLow(Z, Z.n, M.plumD, 0.42),
      collar: (q) => ({ front: throat(q, { w: 19, skin: SK }) + (o.beads === false ? "" : beads(q)) }),
      arm: { widths: [0.2, 0.215, 0.23, 0.235], cloth: () => cl, cuff: 0.07, ...sleeveArt((A, q) => { let d = ""; for (const [a, v, r] of [[0.3, 0.2, 0.5], [0.72, -0.35, -0.4], [1.18, 0.3, 0.9], [1.6, -0.25, 0.2]]) { const e = A(a, v); if (e) d += twig(e.p, 0.115 * q.k, 1, e.dir - Math.PI / 2 + r); } return `<path d="${d}" fill="${pat}"/>`; }) },
      foot: { w: 0.15, h: 0.19, ankle: 0.11, shaft: 0.11, up: 0.2, toes: true, sole: M.ropeD, col: () => ({ f: SK.f, d: SK.s }) },
      head: headFor(priestHead, "priest"),
    });
  });
}
export function makeVillager(o = {}) {
  return cached("villager" + (o.id ?? ""), () => {
    const jc = mixc(M.sleeve, M.boyD, 0.5), jd = mixc(jc, INK, 0.45), cl = colour(jc, jd), prop = { ...PRIEST_PROP, hunch: 2 }, SK = skin(0.2), tr = colour(mixc(M.ropeD, M.clothD, 0.35), mixc(M.ropeD, INK, 0.4)), dash = (Z, k, rows, cols, i0, i1) => { let d = ""; for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) { const f = -180 + 360 * (j + (i % 2) / 2) / cols, y = lerp(i0, i1, i / Math.max(1, rows - 1)); if (Z.seen(f, y) < 0.2 || Z.folded(f, y, 1)) continue; const p = Z.pt(f, y); d += `M${f1(p[0] - 0.035 * k)} ${f1(p[1])}h${f1(0.07 * k)}M${f1(p[0])} ${f1(p[1] - 0.035 * k)}v${f1(0.07 * k)}`; } return `<path d="${d}" stroke="${mixc(M.clothD, jc, 0.35)}" stroke-width="${f1(0.014 * k)}"/>`; };
    return person({
      id: o.id ?? "villager", kind: "man", prop, handLen: 0.5, headSize: 1, skin: SK, colours: {}, hangOut: 0.2, neckR: 0.14, rings: ringsFor(prop, SHAPE.man, { w: 0.84 }), waist: prop.hip + 0.3, skirtLen: 0.72, onePiece: true,
      top: { c: cl, marks: (q) => shade(q.S, q.n, jd, 0.5) + dash(q.S, q.k, 4, 11, q.n * 0.1, q.n * 0.8) + wrap(q, { h0: prop.shoulder - 0.5, w: 30, band: 11, c: mixc(jc, INK, 0.35), skin: { f: SK.f, s: SK.s }, to: -40 }) },
      belt: { c: colour(M.rope, M.ropeD), low: -0.05, high: 0.06, wide: 1.04 }, skirt: { rings: skirtOf([[0, 0.42, 0.33], [0.5, 0.47, 0.38], [1, 0.5, 0.42]], 9), c: cl, marks: (q) => shadeLow(q.Q, q.m, jd, 0.4) + dash(q.Q, q.k, 2, 11, q.m * 0.35, q.m * 0.8) + vline(q.Q, -30, 0, q.m, INK, q.w * 0.8) }, seamArt: (q, Z) => shadeLow(Z, Z.n, jd, 0.4),
      collar: (q) => ({ front: throat(q, { w: 30, skin: SK }) }), arm: { widths: [0.19, 0.185, 0.18, 0.18], cloth: () => cl, cuff: 0.08 },
      leg: { top: { h: prop.hip + 0.1, w: 0.42, d: 0.32 }, r: [0.235, 0.18, 0.13], hem: 0.86 }, legC: { f: tr.f, d: tr.d }, foot: { w: 0.14, h: 0.18, ankle: 0.105, shaft: 0.105, up: 0.3, toes: true, sole: M.rope, col: () => ({ f: SK.f, d: SK.s }) }, head: headFor(villagerHead, "villager"),
    });
  });
}

// ---------- the poses
const EX = { stand: "calm", walk: "calm", hurry: "hurry", paint: "work", tie: "work", call: "hurry", sit: "grave", laugh: "relief", flinch: "flinch" };
export const PRIEST_POSES = Object.keys(EX);
export function manAt(c, P, ex, own = {}, hd = {}) {
  const t = c.t, b = c.breath ?? 1, le = c.lean ?? 0, fast = b > 1.4, st = standing(P, { t, yaw: c.yaw ?? 0, pos: c.pos, seed: c.seed ?? 0, stance: P.prop.hw * 1.3, face: faceOf(c, ex, 6), pose: { breath: Math.sin(t * (fast ? 5.2 : 1.7) + (c.seed ?? 0)), breathAmp: 0.022 * b, ...own, pitch: (own.pitch ?? 0) + le * 0.5, bend: (own.bend ?? 0) + le * 0.5, head: headTurn(c, c.yaw ?? 0, hd) } });
  st._arms = { L: c.armL, R: c.armR }; return st;
}
export const seiza = (P, y = 0.66) => { const th = P.hip - P.knee, sh = P.knee - P.ankle, x = P.hw * 1.35, kz = Math.sqrt(Math.max(0.1, th * th - (y - 0.24) ** 2 - (x - P.hw) ** 2)), feet = {}, legPoles = {}; for (const S of ["L", "R"]) { const g = sdOf(S); feet[S] = { ball: [g * x * 0.8, 0.22, kz - sh - 0.36], pitch: 160, planted: false }; legPoles[S] = [g * (x - P.hw), 0.24 - y, kz]; } return { root: [0, y, 0], feet, legPoles }; };
const go = (st, S, r) => { const q = within(st, S, r); reach(st, S, q.p, q); return q; };
const lap = (st, S, o = 0) => { const g = sdOf(S), J = solved(st).J; go(st, S, { p: add(mul(add(J.kneeL, J.kneeR), 0.5), X(st, [g * 0.17, 0.27 + (S === "R" ? 0.05 : 0) + o, -0.42])), aim: X(st, [-g * 0.75, -0.1, 0.6]), palm: X(st, [0, -1, 0]), pose: "relax", pole: [0.9, -0.5, -0.3] }); };
const fold = (st, S) => { const g = sdOf(S); go(st, S, { p: add(solved(st).J.waist, X(st, [g * 0.09, 0.12 + 0.05 * g, 0.5 + (S === "R" ? 0.08 : 0)])), aim: X(st, [-g * 0.95, 0.1, 0.12]), palm: X(st, [0, -0.1, -1]), pose: "relax", pole: [0.4, -1, -0.2] }); };
const kneelAt = (P) => kneelTall(P.prop, 12, 1.35);
const onEye = (st, S, w = 0) => { const g = sdOf(S); return { p: Hh(st, [g * (0.33 + 0.03 * w), -0.05 + 0.02 * w, 0.33]), aim: HD(st, [-g * 0.8, 0.5, 0.35]), palm: HD(st, [-g * 0.5, 0, -0.85]), pose: "fist", pole: [1, -0.55, -0.25] }; };
const BUILD = {
  stand: (c, P) => { const st = manAt(c, P, "calm", { side: 0.8 * Math.sin(c.t * 0.8) }, { yaw: 2 * Math.sin(c.t * 0.7), nod: 2 }); fold(st, "L"); fold(st, "R"); return { people: [st] }; },
  walk: (c, P, o = {}) => { const T = (o.T ?? 1.08) / (c.speed ?? 1), ph = c.t / T, q = walkPose(P, ph, { stride: o.stride ?? 1.0 }), st = manAt(c, P, o.ex ?? "calm", { root: q.root, feet: q.feet, roll: q.roll, pitch: q.pitch + (o.pitch ?? 0), bend: q.bend + (o.bend ?? 0), twist: q.twist, legPole: [0.1, -0.3, 1] }, { yaw: -q.twist * 0.8, nod: 1.5 * Math.cos(TAU * 2 * ph) }); for (const S of ["L", "R"]) { const s = -sdOf(S) * Math.cos(TAU * (ph - 0.05)); hang(st, S, { fwd: 1.6 * (0.09 + 0.2 * s), bend: 0.3 + 0.5 * clamp(s), out: 0.03 }); } return { people: [st] }; },
  hurry: (c, P) => BUILD.walk(c, P, { T: 0.74, stride: 1.15, pitch: 4, bend: 5, ex: "hurry" }),
  paint: (c, P) => { const K = kneelAt(P), t = c.t, rt = (c.rate ?? 1.3) * TAU, st = manAt(c, P, "work", { ...K, pitch: 5, bend: 8 + 1.2 * Math.sin(t * rt * 0.25 + 1) }, { nod: 4, tilt: -3 + 1.5 * Math.sin(t * rt * 0.25) }), a = c.stroke ?? 0.08, f = [a * Math.sin(t * rt + 1) * 0.45, a * Math.sin(t * rt)], S = c.hand ?? "R", g = sdOf(S); const sx = Math.sin((c.yaw ?? 0) * Math.PI / 180) < 0 ? -1 : 1; let dir = c.to ? unit([sx * 0.92, 0.2 + 0.3 * f[1], 0.1]) : unit(X(st, [-g * 0.1, 0.05, 1])), p = add(solved(st).J["shoulder" + S], X(st, [g * 0.08, -0.12, 0.95]));
    if (c.cam && (c.to || c.tip)) { const q = c.tip ? add(c.tip, [f[0], -f[1], 0]) : toWorld(c.cam, [c.to[0] + f[0] * c.k, c.to[1] + f[1] * c.k], c.depth ?? c.cam.z(solved(st).J["shoulder" + S]) + 1.0); p = sub(q, mul(dir, 0.42)); }
    go(st, S, { p, aim: X(st, [-g * 0.25, 0.3, 0.9]), palm: X(st, [-g * 0.9, -0.3, 0.2]), pose: "hold", pole: [0.7, -0.9, 0] }); const O = S === "R" ? "L" : "R", h = sdOf(O); go(st, O, { p: add(solved(st).J["wrist" + S], X(st, [h * 0.06, -0.24, -0.05])), aim: X(st, [-h * 0.7, 0.45, 0.4]), palm: X(st, [-h * 0.2, 0.6, 0.5]), pose: "relax", pole: [0.8, -0.9, 0] });
    return { people: [st], things: () => (c.brush === false ? [] : [brush(st, S, dir, typeof c.brush === "object" ? c.brush : {})]) }; },
  tie: (c, P) => { const t = c.t, w = Math.sin(t * 6.2), pull = Math.max(0, Math.sin(t * 3.1)), st = manAt(c, P, "work", { pitch: 26, bend: 36 - 3 * pull, root: [0, P.prop.hip - 0.2, -0.25] }, { nod: 6 + 2 * w }), B = add(X(st, [0, 0, 0.95]), [0, 1.0, 0]); for (const S of ["L", "R"]) { const g = sdOf(S); go(st, S, { p: add(B, X(st, [g * (0.12 + 0.17 * pull), 0.08 * g * w + 0.12, 0])), aim: X(st, [-g * 0.35, -0.55, 0.75]), palm: X(st, [-g, 0, 0]), pose: "fist", pole: [0.8, -0.5, -0.2] }); }
    return { people: [st], solids: [{ id: "bag", z: (cam) => cam.z(X(st, [0, 0, 0.95])) + 0.02, sign: () => 0, inside: () => 0, svg: (cam) => { const p = cam.px(X(st, [0, 0.12, 0.95])); return bag({ x: p[0], y: p[1], k: cam.k * 0.95, tie: 0.4 + 0.6 * pull }); } }] }; },
  call: (c, P) => { const u = soft(0, 1, c.u ?? 1), w = Math.sin(c.t * 7.4), yb = c.yaw ?? 25, lk = c.lookTo ?? -Math.sign(yb || 1) * 18, S = c.hand ?? (yb > 0 ? "R" : "L"), g = sdOf(S), q = { ...c, head: { ...(c.head ?? {}), yaw: c.head?.yaw ?? lerp(yb, lk, u) } }, st = manAt(q, P, "hurry", { twist: g * -10 * u, bend: 3, side: -g * 3 * u, root: [0, P.prop.hip - 0.03, 0] }, { nod: -3 * u, tilt: 2 * w * u }), J = solved(st).J, r = within(st, S, { p: add(J["shoulder" + S], [-Math.sign(yb || 1) * (0.62 + 0.12 * w), 0.98 + 0.03 * w, 0.3]), aim: [-Math.sign(yb || 1) * (0.15 + 0.32 * w), 1, 0.1], palm: [0, 0, 1], pose: "palm", pole: [0.9, -0.5, 0] });
    u < 1 ? blendReach(st, S, hanging(st, S), r, u, { arc: 0.05, via: X(st, [g * 0.2, 0, 0.3]) }) : reach(st, S, r.p, r); const O = S === "R" ? "L" : "R", h = sdOf(O), hb = go(st, O, { p: add(J["shoulder" + O], X(st, [h * 0.32, -1.32, 0.2])), aim: X(st, [0, -1, 0.15]), palm: X(st, [-h, 0, -0.1]), pose: "fist", swing: 20 });
    return { people: [st], solids: c.bag === false ? [] : [{ id: "bag", by: `${P.id}.${O}`, ends: [[hb.p, add(hb.p, [0, -0.8, 0])]], svg: (cam) => { const p = cam.px(add(hb.p, [0, -0.86, 0])); return bag({ x: p[0], y: p[1], k: cam.k * 0.92 }); } }] }; },
  sit: (c, P) => { const st = manAt(c, P, "grave", { ...seiza(P.prop), pitch: 3, bend: 4 }, { nod: 3 }); lap(st, "L"); lap(st, "R"); return { people: [st] }; },
  laugh: (c, P) => { const u = soft(0, 1, c.u ?? 1), sh = Math.sin(c.t * 11) * (0.6 + 0.4 * Math.sin(c.t * 1.3)), K = c.low ? seiza(P.prop, c.low) : c.kneel ? kneelAt(P) : { root: [0, P.prop.hip - 0.014 + 0.01 * sh, 0] }, st = manAt(c, P, "relief", { ...K, bend: 3 + 1.2 * sh, side: 1.5 * Math.sin(c.t * 1.6) }, { nod: 1 + 2 * sh, tilt: 4 * u }), S = c.hand ?? "R", O = S === "R" ? "L" : "R", r = within(st, S, onEye(st, S, Math.sin(c.t * 4.5)));
    u < 1 ? blendReach(st, S, hanging(st, S), r, u, { arc: 0.02, via: X(st, [sdOf(S) * 0.2, 0, 0.4]), aimVia: X(st, [0, 0, 0.7]) }) : reach(st, S, r.p, r); if (!c["arm" + O]) { if (c.kneel || c.low) hang(st, O, { fwd: 0.25, bend: 0.8 }); else fold(st, O); } return { people: [st] }; },
  flinch: (c, P) => { const u = soft(0, 1, c.u ?? 1), st = manAt(c, P, u > 0.3 ? "flinch" : "calm", { bend: -5 * u, pitch: -3 * u, side: 2 * u, root: [0, P.prop.hip - 0.014 - 0.05 * u, -0.1 * u] }, { nod: 9 * u, tilt: -5 * u }); fold(st, "R"); const r = within(st, "L", { p: add(solved(st).J.chest, X(st, [0.22, -0.05, 0.72])), aim: X(st, [-0.2, 1, 0.1]), palm: X(st, [-0.2, 0, 1]), pose: "palm", pole: [0.8, -1, 0] }), h = { p: add(solved(st).J.waist, X(st, [0.09, 0.17, 0.5])), aim: X(st, [-0.95, 0.1, 0.12]), palm: X(st, [0, -0.1, -1]), pose: "relax", pole: [0.8, -0.9, -0.1] }; u < 1 ? blendReach(st, "L", within(st, "L", h), r, u, { arc: 0, via: X(st, [0, 0, 0.15]) }) : reach(st, "L", r.p, r); return { people: [st] }; },
};
export const priestBuild = (pose, c) => { if (!BUILD[pose]) throw new Error(`priest: no pose "${pose}" (have ${PRIEST_POSES.join(", ")})`); return BUILD[pose](c, c.P ?? makePriest()); };
export function priest(pose, st = {}) { return stage({ x: 540, y: 800, k: 240, yaw: 0, t: 0, ...st, at: st.anchor }, (c) => priestBuild(pose, c)); }
export function villager(pose = "stand", st = {}) {
  return stage({ x: 540, y: 800, k: 220, yaw: 0, t: 0, breath: 2, ...st, at: st.anchor }, (c) => {
    const P = c.P ?? makeVillager(), u = soft(0, 1, c.u ?? 1); let s, run = pose === "run";
    if (run) { const R = (P._run ??= runMove({ a: P, dist: 90, style: "jog" })), q = R.at(1.2 + c.t * (c.speed ?? 1)).people[0]; s = manAt(c, P, "breathless", { ...q.pose, hands: {} }, {}); hang(s, "L", { fwd: 0.4 * Math.sin(c.t * 9), bend: 0.8 }); } else s = manAt(c, P, "breathless", { bend: 7, pitch: 3 }, { nod: -4 });
    const g = go(s, "R", { p: add(solved(s).J.shoulderR, X(s, [-0.72, -0.32, 0.6])), aim: X(s, [-0.5, 0.2, 0.85]), palm: X(s, [1, 0, 0.1]), pose: "fist", pole: [0.8, -0.9, -0.1] }); void g;
    if (pose === "point") { const r = within(s, "L", { p: add(solved(s).J.shoulderL, X(s, [0.95, 0.1 + 0.05 * Math.sin(c.t * 6), 0.7])), aim: X(s, [0.8, 0.1, 0.6]), palm: X(s, [0, -0.3, -1]), pose: "palm", pole: [0.4, -1, 0] }); u < 1 ? blendReach(s, "L", hanging(s, "L"), r, u, {}) : reach(s, "L", r.p, r); }
    const d = X(s, [-0.8, 0.3, 0.4]), o = { a: (run ? 15 : 4) * Math.sin(c.t * (run ? 9 : 3.2) - 0.9), t: c.t, l: 0.5, lit: c.lit ?? 1 }; return { people: [s], things: () => [lanternStick(s, "R", d, o)], at: (cam) => ({ light: lanternStick(s, "R", d, o).light(cam) }) };
  });
}
