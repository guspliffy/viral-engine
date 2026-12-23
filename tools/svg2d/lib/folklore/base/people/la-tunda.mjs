// Movement base: MAMA (orange head wrap, ruffle blouse, teal skirt with flowers), LUZ (ten, two puffs, red dotted dress), NILO (six, yellow shirt, blue shorts) and GRANDMA (white curls, purple dress) of La Tunda. The kind mother, never the creature.
//   makeTundaMama({ id, colours, shawl: true })      makeTundaLuz({ id, colours })      makeNilo({ id, colours, patch: false })      makeAbuela({ id, colours })
import * as TL from "../../../legend-tunda-look.mjs";
import { mamaHead, luzHead, niloHead, abuelaHead, HEAD_COL } from "../../cast/tunda-heads.mjs";
import { person, SHAPE, ringsFor, grow, skirtOf, roundCollar, shawl, shawlArm, mixc, INK } from "../wardrobe.mjs";
import { shade, shadeLow, folds, hline, vline, scatter, onSleeve, cape, sewn, straps, colour, SHAPES, SKIRTS } from "../garments.mjs";
import { KATE_PROP } from "./kate.mjs";
import { MAMA_PROP } from "./kuntilanak.mjs";
import { GRAN_PROP } from "./dullahan.mjs";
const DAY = "sweet";
// these heads blend named mouths; here every mouth is one number (m_soft, m_sad ..), so faces can blend like everybody's
const MOUTHS = ["soft", "smile", "sad", "worry", "fear", "shout", "part", "cryM", "flat"], N0 = { bo: 0, bm: 0.006, bi: 0, sk: 0, open: 1, low: 0.05, happy: 0, iris: 1, lx: 0, ly: 0, mw: 1, my: 0, jaw: 0, cheek: 0, tear: 0, tw: 0, lines: 0, ...Object.fromEntries(MOUTHS.map((m) => ["m_" + m, 0])) };
const mouthOf = (e) => { const { ...q } = e, m = {}; for (const n of MOUTHS) { if (q["m_" + n] > 0.001) m[n] = q["m_" + n]; delete q["m_" + n]; } return { ...q, m }; };
const faces = (calm, lines = 0) => ({ B0: N0, E: { calm }, calm: "calm",
  fear: [{ bo: -0.05, bm: 0, bi: 0.06, open: 1.16, iris: 0.86, m_worry: 1, mw: 0.95, lines: lines * 0.6 }, { bo: -0.055, bm: 0.004, bi: 0.066, open: 1.24, iris: 0.82, m_fear: 0.7, m_part: 0.3, mw: 0.95, jaw: 0.2, lines: lines * 0.6 }],
  cry: [{ bo: -0.03, bm: 0.006, bi: 0.064, open: 0.72, low: 0.2, m_sad: 1, mw: 0.95, lines }, { bo: -0.036, bm: 0.004, bi: 0.07, open: 0.6, low: 0.26, m_fear: 1, mw: 1.05, jaw: 0.2, lines }],
  scream: [{ bo: -0.01, bm: 0.02, bi: 0.05, open: 1.24, iris: 0.86, m_shout: 1, mw: 1.1, jaw: 0.6, lines }, { bo: 0, bm: 0.028, bi: 0.056, open: 1.32, iris: 0.8, m_shout: 1, mw: 1.25, jaw: 1, lines }],
  lie: [{ bm: 0.012, bi: 0.014, m_soft: 0.6, m_smile: 0.4, mw: 0.85, lines }, { bm: 0.02, bi: 0.03, open: 1.04, m_smile: 1, mw: 0.95, lines }],
  relief: [{ bm: 0.01, bi: 0.036, open: 0.8, m_part: 1, mw: 1, lines }, { bm: 0.012, bi: 0.026, open: 0.78, low: 0.2, m_smile: 1, mw: 0.95, lines: Math.max(0.3, lines) }] });
const headOf = (fn, calm, seed) => (st, a) => { TL.mood(st.mood ?? DAY); const f = st.face ?? {}; return fn({ ...a, ...f, expr: mouthOf(f.expr && typeof f.expr === "object" ? f.expr : { ...N0, ...calm }), sunlit: 0, t: st.t ?? 0, seed, blink: f.blink ?? 0 }); };
const skinOf = (w) => { const s = HEAD_COL[w].skin; return { f: s.f, s: s.s, l: s.h ?? s.f }; };
const SANDAL = "#4c2a20";
export function makeTundaMama(o = {}) {
  const c = { blouse: "#faecd2", blouseD: "#c9ab92", skirt: "#15907e", skirtD: "#0d5a58", skirtL: "#35b09a", flower: "#ee6a30", flowerM: "#f8c23c", line: "#f0c444", shawl: "#e9a024", shawlD: "#a5681f", shawlPat: "#b8751f", ...(o.colours ?? {}) }, bl = colour(c.blouse, c.blouseD), prop = { ...MAMA_PROP }, SK = skinOf("mama"), CALM = { m_smile: 0.7, m_soft: 0.3, mw: 0.85, bm: 0.006 }, on = !!o.shawl, sh = colour(c.shawl, c.shawlD);
  return person({
    id: o.id ?? "tundamama", kind: "woman", prop, handLen: 0.53, headSize: 0.98, skin: SK, colours: c, hangOut: 0.24, neckR: 0.13, rings: ringsFor(prop, SHAPE.woman, { w: 1.08 }), waist: prop.hip + 0.42, skirtLen: 2.9,
    faces: faces(CALM),
    top: { c: bl, marks: (q) => shade(q.S, q.n, c.blouseD, 0.4) + [-38, -14, 12, 36, 150, -150, 180].map((f) => vline(q.S, f, 0, q.n * 0.42, c.blouseD, q.w * 0.9, { b: 0.9 })).join("") },
    belt: { c: colour(c.skirt, c.skirtD), low: -0.07, high: 0.08, wide: 1.06 },
    skirt: { rings: skirtOf([[0, 0.42, 0.35], [0.12, 0.53, 0.45], [0.36, 0.65, 0.57], [0.7, 0.78, 0.7], [1, 0.9, 0.82]]), c: colour(c.skirt, c.skirtD), marks: (q) => shadeLow(q.Q, q.m, c.skirtD, 0.3) + folds(q.Q, q.m, c.skirtD, [-165, -135, -105, 105, 135, 165, 78, -78, 46, -48, 14, -16], 0.7, 0.02) + folds(q.Q, q.m, c.skirtL, [-150, -120, 120, 150, 60, -62, 30, -32], 0.4, 0.05) + [0.69, 0.79, 0.9].map((v) => hline(q.Q, q.m * v, c.line, q.w * 0.6)).join("") + scatter(q.Q, q.k, { rows: 1, cols: 13, r: 0.1, i0: q.m * 0.74 }, "blossom", c.flower, c.flowerM) + scatter(q.Q, q.k, { rows: 1, cols: 13, r: 0.1, i0: q.m * 0.845, turn: 0.5 }, "blossom", c.flower, c.flowerM) },
    collar: (q) => ({ front: (on ? shawl(q, { c: sh, pat: c.shawlPat, front: prop.hip + 0.72, side: prop.shoulder - 0.8, back: prop.hip + 0.4 }) : "") + cape(q, bl, { low: prop.shoulder - 0.02, out: 0.05, top: 0.1, bumps: 0.07, rays: true, sh: 0.05 }) }),
    arm: { widths: [0.215, 0.255, 0.26, 0.2], cloth: () => bl, cuff: 0.12, over: on ? shawlArm(sh, c.shawlPat, { to: 0.8, widths: [0.24, 0.28, 0.285, 0.29] }) : null },
    foot: { w: 0.14, h: 0.185, ankle: 0.108, shaft: 0.108, up: 0.42, toes: true, col: () => ({ f: SK.f, d: SK.s }) },
    head: headOf(mamaHead, CALM, 3),
  });
}
export function makeTundaLuz(o = {}) {
  const c = { dress: "#d2303c", dressD: "#8c1f34", dot: "#fdeee0", ...(o.colours ?? {}) }, cl = colour(c.dress, c.dressD), prop = { ...KATE_PROP }, SK = skinOf("luz"), CALM = { m_soft: 1, mw: 1.05 };
  return person({
    id: o.id ?? "tundaluz", kind: "child", prop, handLen: 0.47, headSize: 0.93, skin: SK, colours: c, hangOut: 0.25, neckR: 0.115, rings: ringsFor(prop, SHAPE.child, { n: 15 }), waist: prop.hip + 0.46, skirtLen: 1.72,
    faces: faces(CALM),
    top: { c: cl, marks: (q) => shade(q.S, q.n, c.dressD, 0.4) + scatter(q.S, q.k, { rows: 4, cols: 13, r: 0.027, i0: q.n * 0.16, i1: q.n * 0.72 }, "dot", c.dot) + hline(q.S, q.n * 0.82, c.dot, q.w * 0.8) },
    belt: { c: cl, low: -0.05, high: 0.05, wide: 1.05 },
    skirt: { rings: skirtOf([[0, 0.38, 0.32], [0.14, 0.47, 0.41], [0.4, 0.56, 0.5], [0.7, 0.65, 0.59], [1, 0.73, 0.67]]), c: cl, marks: (q) => shadeLow(q.Q, q.m, c.dressD, 0.35) + folds(q.Q, q.m, c.dressD, undefined, 0.55, 0.05) + scatter(q.Q, q.k, { rows: 6, cols: 15, r: 0.03, i0: q.m * 0.12, i1: q.m * 0.8 }, "dot", c.dot) + hline(q.Q, q.m * 0.89, c.dot, q.w * 0.8) },
    collar: (q) => ({ front: roundCollar(q, cl, { y: -0.05, h: -0.02 }) }),
    arm: { widths: [0.125, 0.115, 0.1, 0.085], cloth: () => ({ f: SK.f, d: SK.s, l: SK.l }), cuff: 0, over: { to: 0.62, widths: [0.18, 0.235, 0.24, 0.17], cloth: () => cl, cuff: 0.06, inside: onSleeve([[0.2, -0.3], [0.2, 0.4], [0.38, 0], [0.38, 0.7], [0.38, -0.65]], "dot", 0.028, c.dot) } },
    foot: { w: 0.125, h: 0.17, ankle: 0.092, shaft: 0.09, up: 0.6, toes: true, sole: SANDAL, marks: straps(SANDAL), col: () => ({ f: SK.f, d: SK.s }) },
    head: headOf(luzHead, CALM, 2),
  });
}
export function makeNilo(o = {}) {
  const c = { shirt: "#fbb52a", shirtD: "#b9741e", patch: "#ea7430", stitch: "#5a2a1c", shorts: "#2f63a6", shortsD: "#1e3c70", ...(o.colours ?? {}) }, cl = colour(c.shirt, c.shirtD), prop = { ...grow(KATE_PROP, 0.84), head: 3.82 }, SK = skinOf("nilo"), CALM = { m_soft: 1, mw: 1.1 };
  return person({
    id: o.id ?? "nilo", kind: "child", prop, handLen: 0.42, headSize: 0.93, skin: SK, colours: c, hangOut: 0.24, neckR: 0.112, rings: ringsFor(prop, SHAPES.jumper, { w: 0.95, n: 15 }), waist: prop.hip + 0.12,
    faces: faces(CALM),
    top: { c: cl, marks: (q) => shade(q.S, q.n, c.shirtD, 0.4) + vline(q.S, 0, q.n * 0.76, q.n, INK, q.w * 0.8) + hline(q.S, q.n * 0.06, c.shirtD, q.w * 0.5) + (o.patch === false ? "" : sewn(q, q.S, -58, -6, q.n * 0.13, q.n * 0.36, c.patch)) },
    collar: (q) => ({ front: roundCollar(q, { f: mixc(c.shirt, c.shirtD, 0.2), d: c.shirtD }, { y: -0.03, h: 0 }) }),
    arm: { widths: [0.12, 0.115, 0.105, 0.088], cloth: () => ({ f: SK.f, d: SK.s, l: SK.l }), cuff: 0, over: { to: 0.86, widths: [0.18, 0.185, 0.19, 0.2], cloth: () => cl, cuff: 0.06 } },
    leg: { top: { h: prop.hip + 0.16, w: 0.38, d: 0.29 }, r: [0.19, 0.13, 0.1], hem: 1 }, legC: { f: SK.f, d: SK.s }, bareLegs: true, shorts: { c: colour(c.shorts, c.shortsD), from: 0, to: 0.52, skin: 0.4, wide: 1.2 },
    foot: { w: 0.12, h: 0.165, ankle: 0.095, shaft: 0.095, up: 0.3, toes: true, sole: SANDAL, marks: straps(SANDAL), col: () => ({ f: SK.f, d: SK.s }) },
    head: headOf(niloHead, CALM, 4),
  });
}
// her gold hoop beside the boy's head shape
function hooped(h, a) {
  const e = Math.abs(a.yaw) < 128 && h.at.ear; if (!e) return h; const g = HEAD_COL.abuela.gold, x = e[0] - Math.sign(a.yaw) * 0.01 * a.k, y = e[1] + 0.17 * a.k, r = 0.07 * a.k, w = 0.024 * a.k, c = (q, col) => `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${(r * 0.72).toFixed(1)}" ry="${r.toFixed(1)}" fill="none" stroke="${col}" stroke-width="${q.toFixed(1)}"/>`; return { ...h, front: h.front + c(w * 2.3, INK) + c(w * 1.1, g.f) };
}
export function makeAbuela(o = {}) {
  const c = { dress: "#7c45ac", dressD: "#4b2874", lace: "#fbeee0", ...(o.colours ?? {}) }, cl = colour(c.dress, c.dressD), prop = { ...GRAN_PROP }, SK = skinOf("abuela"), CALM = { m_smile: 1, mw: 0.78, lines: 0.35, low: 0.1 }, H = headOf(abuelaHead, CALM, 5), BACK = headOf((a) => niloHead({ ...a, colours: HEAD_COL.abuela }), CALM, 5);   // from the side and behind: her film never showed it, the boy's round curls in white fit onto hers
  return person({
    id: o.id ?? "abuela", kind: "elder", prop, handLen: 0.51, headSize: 0.95, skin: SK, colours: c, hangOut: 0.21, neckR: 0.135, rings: ringsFor(prop, SHAPE.woman, { w: 1.07 }), waist: 3.34, skirtLen: 2.95,
    faces: faces(CALM, 0.35),
    top: { c: cl, marks: (q) => shade(q.S, q.n, c.dressD, 0.45) + [-24, 22].map((f) => vline(q.S, f, 0, q.n * 0.5, mixc(c.dressD, INK, 0.3), q.w * 0.5, { b: 0.8 })).join("") },
    belt: { c: cl, low: -0.05, high: 0.05, wide: 1.04 },
    skirt: { rings: skirtOf([[0, 0.41, 0.34], [0.12, 0.51, 0.43], [0.38, 0.6, 0.52], [0.7, 0.69, 0.61], [1, 0.78, 0.7]]), c: cl, marks: (q) => shadeLow(q.Q, q.m, c.dressD, 0.35) + folds(q.Q, q.m, c.dressD, undefined, 0.6, 0.05) + hline(q.Q, q.m * 0.93, c.lace, q.w * 0.9) },
    collar: (q) => ({ front: cape(q, cl, { low: prop.shoulder - 0.52, out: 0.05, top: 0.1, bumps: 0.06, stripe: { v: [0.14, 0.62], c: c.lace, w: 0.022 }, motif: [[0.36, "spark", 0.075, c.lace, 16], [0.52, "dot", 0.024, c.lace, 28]], sh: 0.05 }) + cape(q, colour(c.lace, "#bfa3a0"), { low: prop.shoulder + 0.13, out: 0.06, top: 0.05, bumps: 0.032 }) }),
    arm: { widths: [0.13, 0.125, 0.115, 0.095], cloth: () => ({ f: SK.f, d: SK.s, l: SK.l }), cuff: 0, over: { to: 0.78, widths: [0.205, 0.225, 0.235, 0.245], cloth: () => cl, cuff: 0.06, inside: onSleeve([[0.42, -0.5], [0.42, 0], [0.42, 0.5]], "spark", 0.06, c.lace) } },
    foot: { w: 0.14, h: 0.185, ankle: 0.108, shaft: 0.108, up: 0.42, toes: true, sole: SANDAL, marks: straps(SANDAL), col: () => ({ f: SK.f, d: SK.s }) },
    head: (st, a) => (Math.abs(a.yaw) > 60 ? hooped(BACK(st, a), a) : H(st, a)),
  });
}
void SKIRTS;
