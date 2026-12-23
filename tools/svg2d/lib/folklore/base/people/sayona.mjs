// Movement base: THE FATHER (35, teal shirt, rolled sleeves), THE GIRL (seven, yellow pyjamas with stars, two bunches) and THE MOTHER (coral cardigan, white dress, bun) of La Sayona.
//   makeSayFather({ id, colours })      makeSayGirl({ id, colours })      makeSayMother({ id, colours })
import * as SY from "../../../legend-say-look.mjs";
import { himHead, HIM_EXPR, B0 as H0 } from "../../cast/say-him.mjs";
import { girlHead, EXPR as GIRL_EXPR, B0 as G0 } from "../../cast/say-girl-head.mjs";
import { wifeHead, WIFE_EXPR } from "../../cast/say-wife.mjs";
import { person, SHAPE, ringsFor, grow, skirtOf, shirtCollar, roundCollar, throat, vNeck, mixc, INK } from "../wardrobe.mjs";
import { shade, shadeLow, vline, buttons, scatter, onSleeve, sleeves, jacket, folds, hline, feelings, trousers, skinFrom, colour, SHAPES, SKIRTS } from "../garments.mjs";
import { KATE_PROP } from "./kate.mjs";
import { TOM_PROP } from "./grave.mjs";
import { MAMA_PROP } from "./kuntilanak.mjs";
const DAY = "kitchen";
const ADULT = { fear: [{ bm: 0.03 }, { bm: 0.04 }], cry: [{ tear: 0.3, bm: 0 }, { tear: 0.3, bm: 0 }], scream: [{ bm: 0.03 }, { bm: 0.03 }], lie: [{ sk: -0.2, fold: 0.3, bm: 0.01 }, { sk: 0.3, fold: 0.8, bm: 0.012 }], relief: [{ fold: 0.3 }, { fold: 0.5 }] };
export function makeSayFather(o = {}) {
  const c = { shirt: "#2f8088", shirtD: "#1b4c5c", trousers: "#2c3260", trousersD: "#191c3c", shoe: "#4a3034", shoeD: "#2a1a20", belt: "#3a2630", button: "#bfe0d8", ...(o.colours ?? {}) }, sh = colour(c.shirt, c.shirtD), prop = { ...TOM_PROP, H: 6.5 }, SK = skinFrom(SY, DAY);
  return person({
    id: o.id ?? "sayfather", kind: "man", prop, handLen: 0.55, headSize: 1, skin: SK, colours: c, hangOut: 0.14, rings: ringsFor(prop, SHAPE.man, { w: 1.02 }), waist: prop.hip + 0.3, skirtLen: 0.42,
    faces: feelings(H0, HIM_EXPR, "calm", ADULT, 0.95),
    top: { c: sh, marks: (q) => shade(q.S, q.n, c.shirtD, 0.4) + vline(q.S, 0, 0, q.iOf(prop.shoulder - 0.1), mixc(c.shirtD, INK, 0.4), q.w * 0.7) + buttons(q, q.S, 5, [0.12, 0.34, 0.56].map((v) => v * q.n), c.button, 0.028) + vline(q.S, 180, 0, q.n * 0.9, mixc(c.shirtD, INK, 0.3), q.w * 0.45) },
    skirt: { rings: skirtOf([[0, 0.5, 0.36], [0.5, 0.515, 0.385], [1, 0.53, 0.4]], 12), c: sh, marks: (q) => shadeLow(q.Q, q.m, c.shirtD) + vline(q.Q, 0, 0, q.m, mixc(c.shirtD, INK, 0.4), q.w * 0.7) }, onePiece: true,
    seamArt: (q, X) => shadeLow(X, X.n, c.shirtD, 0.4) + vline(X, 0, 0, X.n, mixc(c.shirtD, INK, 0.4), q.w * 0.7),
    collar: (q) => shirtCollar(q, sh, SK),
    arm: { widths: [0.14, 0.165, 0.15, 0.115], cloth: () => ({ f: SK.f, d: SK.s, l: SK.l }), cuff: 0, over: { to: 1.0, widths: [0.23, 0.222, 0.21, 0.215], cloth: () => sh, cuff: 0.13 } },
    leg: trousers(prop, { up: 0.12, w: 0.46, d: 0.33 }), legC: { f: c.trousers, d: c.trousersD },
    foot: { w: 0.18, h: 0.25, ankle: 0.15, shaft: 0.15, up: 0.2, sole: "#1c1218", col: () => ({ f: c.shoe, d: c.shoeD }) },
    head: (st, a) => { SY.mood(st.mood ?? DAY); return himHead({ ...a, expr: "calm", ...(st.face ?? {}), t: st.t ?? 0, seed: 2, blink: st.face?.blink ?? 0 }); },
  });
}
export function makeSayGirl(o = {}) {
  const c = { cloth: "#e2aa38", clothD: "#a06c28", star: "#fbeec0", ...(o.colours ?? {}) }, cl = colour(c.cloth, c.clothD), prop = { ...grow(KATE_PROP, 0.87), head: 3.94 }, SK = skinFrom(SY, DAY);
  return person({
    id: o.id ?? "saygirl", kind: "child", prop, handLen: 0.43, headSize: 0.95, skin: SK, colours: c, hangOut: 0.23, neckR: 0.115, rings: ringsFor(prop, SHAPES.dress, { w: 0.95, n: 15 }), waist: prop.hip + 0.42, skirtLen: 0.7, onePiece: true,
    faces: feelings(G0, GIRL_EXPR, "calm", {}, 0.95),
    top: { c: cl, marks: (q) => shade(q.S, q.n, c.clothD, 0.35) + scatter(q.S, q.k, { rows: 4, cols: 8, r: 0.062, i0: q.n * 0.26, i1: q.n * 0.84 }, "star", c.star) },
    skirt: { rings: skirtOf([[0, 0.4, 0.33], [0.5, 0.42, 0.35], [1, 0.44, 0.37]], 12), c: cl, marks: (q) => shadeLow(q.Q, q.m, c.clothD, 0.35) + scatter(q.Q, q.k, { rows: 1, cols: 7, r: 0.062, i0: q.m * 0.7 }, "star", c.star) },
    seamArt: (q, X) => shadeLow(X, X.n, c.clothD, 0.35),
    collar: (q) => ({ front: roundCollar(q, { f: mixc(c.cloth, c.clothD, 0.25), d: c.clothD }, { h: 0.02 }) }),
    arm: { widths: [0.17, 0.165, 0.15, 0.14], cloth: () => cl, cuff: 0.07, ...sleeves(onSleeve([[0.35, 0.3], [0.62, -0.4], [0.88, 0.35], [1.2, -0.25], [1.5, 0.3], [1.76, -0.3]], "star", 0.052, c.star)) },
    leg: trousers(prop, { up: 0.2, w: 0.39, d: 0.29, r: [0.21, 0.17, 0.145], hem: 0.86 }), legC: { f: c.cloth, d: c.clothD },
    legMarks: ({ G, k }) => scatter(G, k, { rows: 5, cols: 4, r: 0.056, i0: G.n * 0.35, i1: G.n * 0.92 }, "star", c.star),
    foot: { w: 0.115, h: 0.16, ankle: 0.095, shaft: 0.095, up: 0.42, toes: true, col: () => ({ f: SK.f, d: SK.s }) },
    head: (st, a) => { SY.mood(st.mood ?? DAY); return girlHead({ ...a, expr: "calm", ...(st.face ?? {}), t: st.t ?? 0, seed: 3, blink: st.face?.blink ?? 0 }); },
  });
}
export function makeSayMother(o = {}) {
  const c = { cardigan: "#df6a58", cardiganD: "#9c3c44", dress: "#f3e8d8", dressD: "#bba7a2", shoe: "#a04a48", shoeD: "#64292f", button: "#f0c95c", ...(o.colours ?? {}) }, ca = colour(c.cardigan, c.cardiganD), dr = colour(c.dress, c.dressD), prop = { ...MAMA_PROP }, SK = skinFrom(SY, DAY);
  return person({
    id: o.id ?? "saymother", kind: "woman", prop, handLen: 0.53, headSize: 1, skin: SK, colours: c, hangOut: 0.18, neckR: 0.13, rings: ringsFor(prop, [[0.02, 0.5, 0.41], [0.14, 0.47, 0.385], [0.32, 0.42, 0.33], [0.54, 0.44, 0.345, 0.02], [0.76, 0.5, 0.375, 0.04], [0.94, 0.525, 0.335, 0.01], [1.05, 0.45, 0.275, -0.01], [1.13, 0.3, 0.215, -0.02], [1.19, 0.2, 0.18, -0.01]]), waist: prop.hip + 0.4, skirtLen: 2.45,
    faces: feelings(H0, WIFE_EXPR, "calm", ADULT, 0.95),
    top: { c: ca, marks: (q) => shade(q.S, q.n, c.cardiganD, 0.4) + jacket(q, { e: (v) => 21 + 9 * v, inner: { f: c.dress, d: c.dressD } }) + buttons(q, q.S, 31, [0.12, 0.32, 0.52].map((v) => v * q.n), c.button, 0.026) + vNeck(q, { h0: prop.shoulder - 0.12, w: 27, skin: SK }) },
    skirt: { rings: skirtOf(SKIRTS.woman), c: dr, marks: (q) => folds(q.Q, q.m, c.dressD, undefined, 0.55) + hline(q.Q, q.m * 0.93, mixc(c.dressD, INK, 0.25), q.w * 0.55) },
    collar: (q) => ({ front: throat(q, { w: 27, skin: SK }) }),
    arm: { widths: [0.195, 0.185, 0.165, 0.155], cloth: () => ca, cuff: 0.09 },
    foot: { w: 0.135, h: 0.18, ankle: 0.105, shaft: 0.1, up: 0.1, sole: "#2a1418", col: () => ({ f: c.shoe, d: c.shoeD }) },
    bareLegs: true, leg: { top: { h: prop.hip + 0.1, w: 0.34, d: 0.24 }, r: [0.18, 0.14, 0.105], hem: 0.98 }, legC: { f: SK.f, d: SK.s },
    head: (st, a) => { SY.mood(st.mood ?? DAY); return wifeHead({ ...a, expr: "calm", ...(st.face ?? {}), t: st.t ?? 0, seed: 4, blink: st.face?.blink ?? 0 }); },
  });
}
