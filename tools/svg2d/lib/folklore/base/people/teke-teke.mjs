// Movement base: MIKA (thirteen, black bob, dark blue jumper, red scarf), HANA (her friend, two dark plaits; alive and rosy) and GRANDMA (grey bun, quilted purple jacket, apron) of Teke Teke.
//   makeMika({ id, colours, scarf: false, coat: true (long winter coat) })      makeHana(same)      makeTekeGran({ id, colours, apron: false })
import * as TT from "../../../legend-tt-look.mjs";
import { mikaHead, hanaHead, granHead, MIKA_EXPR, HANA_EXPR, GRAN_EXPR, B0 } from "../../cast/tt-heads.mjs";
import { person, SHAPE, ringsFor, grow, skirtOf, mixc, INK, taperLine, f1 } from "../wardrobe.mjs";
import { scarf, cape, pleats, shade, vline, hline, buttons, wrap, ribs, feelings, trousers, skinFrom, colour, twoPlaits, hairFrom, SHAPES, SKIRTS, folds, bootTop } from "../garments.mjs";
import { KATE_PROP } from "./kate.mjs";
import { GRAN_PROP } from "./dullahan.mjs";
import { braidArt } from "../braid.mjs";
const DAY = "morning";
function schoolgirl(o, w) {
  const c = { cloth: "#2c4778", clothD: "#1a2848", clothL: "#4a6ca4", collar: "#f3e8d6", collarD: "#b8a49c", skirt: "#5a3f60", skirtD: "#352540", tights: "#352c42", tightsD: "#1e1828", shoe: "#7a4c30", shoeD: "#4a2c22", fur: "#f0e2c8", scarf: "#cf3540", scarfD: "#8a1f2e", button: "#d9a45c", tie: "#d8804a", ...(o.colours ?? {}) };
  const cl = colour(c.cloth, c.clothD), prop = { ...grow(KATE_PROP, 1.06), head: 4.74, H: 5.24 }, SK = skinFrom(TT, DAY), coat = !!o.coat, HA = hairFrom(TT, DAY, c.tie), shape = [[0.2, 0.4, 0.32], [0.34, 0.395, 0.31], [0.54, 0.42, 0.32, 0.01], [0.78, 0.46, 0.335, 0.02], [0.98, 0.47, 0.29], [1.09, 0.4, 0.23, -0.01], [1.17, 0.27, 0.18, -0.01], [1.22, 0.18, 0.16]];
  return person({
    id: o.id ?? w.id, kind: "child", braid: !!w.hang, prop, handLen: 0.48, headSize: w.size ?? 1, skin: SK, colours: c, hangOut: 0.25, neckR: 0.12, rings: ringsFor(prop, shape, { n: 15 }), waist: prop.hip + 0.44, skirtLen: coat ? 1.55 : 1.45, onePiece: coat, ...(w.hang ? { hang: w.hang, hair: (st, cam, i) => braidArt(st, cam, HA, i) } : {}),
    faces: feelings(B0, w.E, "calm", { scream: [{ te: 0.3 }, { te: 0.4 }], ...(w.over ?? {}) }, 0.92),
    top: { c: cl, marks: (q) => shade(q.S, q.n, c.clothD, 0.4) + (coat ? vline(q.S, 2, 0, q.n, INK, q.w * 0.8) + buttons(q, q.S, -9, [0.18, 0.5, 0.82].map((v) => v * q.n), c.button, 0.04) : ribs(q, q.S, 0, q.n * 0.07, mixc(c.clothD, INK, 0.2), 30)) },
    skirt: { rings: skirtOf(SKIRTS.child.map(([s, a, b]) => [s, a * (coat ? 1.04 : 1), b * (coat ? 1.04 : 1)]), 15), c: coat ? cl : colour(c.skirt, c.skirtD), marks: (q) => (coat ? folds(q.Q, q.m, c.clothD, [-150, 150, 100, -100]) + vline(q.Q, 2, 0, q.m, INK, q.w * 0.8) + buttons(q, q.Q, -8, [0.14, 0.42].map((v) => v * q.m), c.button, 0.04) : pleats(q, q.Q, q.m, mixc(c.skirtD, INK, 0.25), 18)) },
    collar: (q) => ({ front: cape(q, coat ? cl : colour(c.collar, c.collarD), { low: (a) => prop.shoulder - (a < 90 ? 0.16 - 0.06 * a / 90 : 0.1), gap: 5, out: 0.045, top: 0.4 }) + (o.scarf === false ? "" : scarf(q, colour(c.scarf, c.scarfD))) }),
    arm: { widths: [0.175, 0.17, 0.15, 0.135], cloth: () => cl, cuff: 0.09 },
    leg: { top: { h: prop.hip + 0.1, w: 0.3, d: 0.2 }, r: [0.15, 0.13, 0.115], hem: 0.96 }, legC: { f: c.tights, d: c.tightsD }, bareLegs: true, sock: true,
    foot: { w: 0.14, h: 0.21, ankle: 0.13, shaft: 0.15, up: 0.42, sole: "#2a1a1c", col: () => ({ f: c.shoe, d: c.shoeD }), marks: bootTop(c.fur) },
    head: (st, a) => { TT.mood(st.mood ?? DAY); return w.head({ ...a, expr: "calm", ...(st.face ?? {}), t: st.t ?? 0, blink: st.face?.blink ?? 0 }); },
  });
}
export const makeMika = (o = {}) => schoolgirl(o, { id: "mika", E: MIKA_EXPR, head: (h) => mikaHead({ ...h, seed: 3 }) });
export const makeHana = (o = {}) => schoolgirl(o, { id: "hana", E: HANA_EXPR, hang: twoPlaits({ len: 0.95, r: 0.085, x: 0.37 }), head: (h) => hanaHead({ ...h, seed: 5, stage: 1, plait: { none: true } }) });

export function makeTekeGran(o = {}) {
  const c = { jacket: "#6a4668", jacketD: "#3e2944", jacketL: "#8c6886", band: "#2a2238", under: "#e8dcc8", trousers: "#494a66", trousersD: "#2b2b42", apron: "#e4d3b4", apronD: "#a8957f", sock: "#efe6da", sockD: "#aa9fa2", ...(o.colours ?? {}) }, ja = colour(c.jacket, c.jacketD), prop = { ...GRAN_PROP, H: 5.9 }, SK = skinFrom(TT, DAY, "gskin"), ap = o.apron !== false;
  const quilt = (q, X, n) => [0.16, 0.38, 0.6, 0.8].map((v) => hline(X, v * n, mixc(c.jacketD, INK, 0.25), q.w * 0.5)).join("");
  return person({
    id: o.id ?? "tekegran", kind: "elder", prop, handLen: 0.52, headSize: 1, skin: SK, colours: c, hangOut: 0.18, neckR: 0.14, rings: ringsFor(prop, SHAPE.woman, { w: 1.06 }), waist: 3.3, skirtLen: 0.85,
    faces: feelings(B0, GRAN_EXPR, "calm", { fear: [{ mw: 0.7 }, {}] }, 0.9),
    top: { c: ja, marks: (q) => shade(q.S, q.n, c.jacketD, 0.4) + quilt(q, q.S, q.n) + wrap(q, { h0: prop.shoulder - 0.62, w: 30, band: 13, c: c.band, skin: { f: c.under, s: mixc(c.under, c.apronD, 0.6) }, to: -40 }) },
    belt: { c: colour(c.apron, c.apronD), low: -0.07, high: 0.07, wide: 1.05 },
    skirt: { rings: skirtOf(SKIRTS.short, 11), c: ja, marks: (q) => quilt(q, q.Q, q.m), over: ap ? (q) => { const d = q.Q.strip(-58, 58, 0, q.m * 0.98, 8); return d && q.Q.seen(0, q.m * 0.4) > -0.5 ? `<path d="${d}" fill="${INK}" stroke="${INK}" stroke-width="${f1(q.w * 1.8)}" stroke-linejoin="round"/><path d="${d}" fill="${c.apron}"/><path d="${q.Q.strip(28, 36, q.m * 0.15, q.m * 0.98, 6)}${q.Q.strip(-30, -25, q.m * 0.15, q.m * 0.98, 6)}" fill="${c.apronD}" opacity=".5"/>` : ""; } : null },
    collar: (q) => ({ back: "", front: cape(q, colour(c.band, mixc(c.band, INK, 0.5)), { low: prop.shoulder + 0.02, gap: 34, out: 0.05, top: 0.1, n: 20 }) }),
    arm: { widths: [0.205, 0.205, 0.185, 0.17], cloth: () => ja, cuff: 0.07 },
    leg: trousers(prop, { up: 0.1, w: 0.42, d: 0.32, r: [0.24, 0.2, 0.16], hem: 0.93 }), legC: { f: c.trousers, d: c.trousersD },
    foot: { w: 0.145, h: 0.2, ankle: 0.115, shaft: 0.115, up: 0.3, col: () => ({ f: c.sock, d: c.sockD }) },
    head: (st, a) => { TT.mood(st.mood ?? DAY); return granHead({ ...a, expr: "calm", ...(st.face ?? {}), t: st.t ?? 0, seed: 6 }); },
  });
}
void taperLine; void SHAPES;
