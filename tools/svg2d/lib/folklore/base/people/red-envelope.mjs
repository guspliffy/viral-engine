// Movement base: JUN (cream shirt, ochre vest), LIN (blue blouse with white flowers, teal skirt, long plait) and HER MOTHER (plum blouse, grey skirt, flower in the dark hair) of the Red Envelope.
//   makeJun({ id, colours })      makeLin({ id, colours })      makeLinMother({ id, colours })
import * as RE from "../../../legend-re-look.mjs";
import { junHead, linHead, motherHead, JUN_EXPR, LIN_EXPR, MOTHER_EXPR, B0 } from "../../cast/re-heads.mjs";
import { person, SHAPE, ringsFor, skirtOf, standCollar, vNeck, throat, mixc, INK } from "../wardrobe.mjs";
import { shade, shadeLow, vline, hline, buttons, scatter, onSleeve, sleeves, pleats, folds, jacket, frogs, feelings, trousers, skinFrom, colour, onePlait, hairFrom, SKIRTS } from "../garments.mjs";
import { TOM_PROP } from "./grave.mjs";
import { MAMA_PROP } from "./kuntilanak.mjs";
import { braidArt } from "../braid.mjs";
const DAY = "door", SHOE = { sole: "#e6dccb", col: () => ({ f: "#2a2433", d: "#15111d" }) };
export function makeJun(o = {}) {
  const c = { shirt: "#f3e4c8", shirtD: "#c7a47f", vest: "#bb7a2e", vestD: "#7e4c20", trousers: "#3c3966", trousersD: "#24223f", button: "#5a3420", ...(o.colours ?? {}) }, sh = colour(c.shirt, c.shirtD), ve = colour(c.vest, c.vestD), prop = { ...TOM_PROP, H: 6.4 }, SK = skinFrom(RE, DAY), e = (v) => (v < 0.34 ? 0.01 : 26 * ((v - 0.34) / 0.66) ** 0.75);
  return person({
    id: o.id ?? "jun", kind: "man", prop, handLen: 0.53, headSize: 0.99, skin: SK, colours: c, hangOut: 0.16, neckR: 0.145, rings: ringsFor(prop, SHAPE.man, { w: 0.95 }), waist: prop.hip + 0.3, skirtLen: 0.34, onePiece: true,
    faces: feelings(B0, JUN_EXPR, "calm", {}, 0.95),
    top: { c: ve, marks: (q) => shade(q.S, q.n, c.vestD, 0.45) + jacket(q, { e, inner: { f: c.shirt, d: c.shirtD } }) + vNeck(q, { h0: prop.shoulder - 0.16, w: 21, skin: SK }) + buttons(q, q.S, 0, [0.08, 0.26].map((v) => v * q.n), c.button, 0.026) + vline(q.S, 180, 0, q.n * 0.9, mixc(c.vestD, INK, 0.3), q.w * 0.5) },
    skirt: { rings: skirtOf([[0, 0.465, 0.345], [0.5, 0.475, 0.355], [1, 0.485, 0.365]], 11), c: ve, marks: (q) => shadeLow(q.Q, q.m, c.vestD, 0.4) + vline(q.Q, 0, 0, q.m, INK, q.w * 0.8) },
    seamArt: (q, X) => shadeLow(X, X.n, c.vestD, 0.45) + vline(X, 0, 0, X.n, INK, q.w * 0.8),
    collar: (q) => standCollar(q, sh, { h: 0.1, gap: 17 }),
    arm: { widths: [0.13, 0.145, 0.13, 0.105], cloth: () => ({ f: SK.f, d: SK.s, l: SK.l }), cuff: 0, over: { to: 1.0, widths: [0.215, 0.225, 0.225, 0.23], cloth: () => sh, cuff: 0.14 } },
    leg: trousers(prop, { up: 0.1, w: 0.42, d: 0.31, r: [0.26, 0.205, 0.175], hem: 0.93 }), legC: { f: c.trousers, d: c.trousersD },
    foot: { w: 0.155, h: 0.21, ankle: 0.125, shaft: 0.125, up: 0.2, ...SHOE },
    head: (st, a) => { RE.mood(st.mood ?? DAY); return junHead({ ...a, restLids: 1, expr: "calm", ...(st.face ?? {}), t: st.t ?? 0, seed: 2, blink: st.face?.blink ?? 0 }); },
  });
}
export function makeLin(o = {}) {
  const c = { blouse: "#6c9bd0", blouseD: "#41669c", pat: "#fbf3e2", mid: "#ebac45", skirt: "#2c6a60", skirtD: "#1c413d", tie: "#ebac45", knot: "#ebac45", ...(o.colours ?? {}) }, bl = colour(c.blouse, c.blouseD), prop = { ...MAMA_PROP }, SK = skinFrom(RE, DAY), HA = hairFrom(RE, DAY, c.tie);
  return person({
    id: o.id ?? "lin", kind: "woman", braid: true, prop, handLen: 0.52, headSize: 1, skin: SK, colours: c, hangOut: 0.18, neckR: 0.12, rings: ringsFor(prop, [[0.1, 0.44, 0.36], ...SHAPE.woman.slice(1)]), waist: prop.hip + 0.32, skirtLen: 2.95,
    hang: onePlait(-1, { len: 1.95, r: 0.105 }), hair: (st, cam, i) => braidArt(st, cam, HA, i),
    faces: feelings(B0, LIN_EXPR, "calm", {}, 0.95),
    top: { c: bl, marks: (q) => shade(q.S, q.n, c.blouseD, 0.4) + scatter(q.S, q.k, { rows: 5, cols: 8, r: 0.088, i0: q.n * 0.1, i1: q.n * 0.86 }, "blossom", c.pat, c.mid) + vline(q.S, (v) => 4 + 34 * v ** 2, q.n * 0.62, q.n, INK, q.w * 0.75) + frogs(q, q.S, [q.n * 0.8], c.knot, 14) + hline(q.S, q.n * 0.07, c.pat, q.w * 0.6) },
    skirt: { rings: skirtOf([[0, 0.38, 0.31], [0.14, 0.46, 0.39], [0.4, 0.51, 0.44], [0.7, 0.55, 0.48], [1, 0.6, 0.53]]), c: colour(c.skirt, c.skirtD), marks: (q) => shadeLow(q.Q, q.m, c.skirtD, 0.4) + pleats(q, q.Q, q.m, mixc(c.skirtD, INK, 0.25), 18) },
    collar: (q) => standCollar(q, { f: mixc(c.blouse, c.blouseD, 0.25), d: c.blouseD }, { h: 0.14, gap: 5 }),
    arm: { widths: [0.195, 0.19, 0.18, 0.18], cloth: () => bl, cuff: 0.09, ...sleeves(onSleeve([[0.3, 0.35], [0.62, -0.35], [0.95, 0.3], [1.3, -0.35], [1.62, 0.35]], "blossom", 0.085, c.pat, c.mid)) },
    foot: { w: 0.135, h: 0.18, ankle: 0.11, shaft: 0.11, up: 0.2, ...SHOE },
    head: (st, a) => { RE.mood(st.mood ?? DAY); return linHead({ ...a, restLids: 1, expr: "calm", ...(st.face ?? {}), braid: { none: true }, t: st.t ?? 0, seed: 3, blink: st.face?.blink ?? 0 }); },
  });
}
export function makeLinMother(o = {}) {
  const c = { blouse: "#7a4260", blouseD: "#4e2b3f", pat: "#a9718a", trim: "#dcc3c4", skirt: "#857a86", skirtD: "#574e60", ...(o.colours ?? {}) }, bl = colour(c.blouse, c.blouseD), prop = { ...MAMA_PROP, H: 6.2 }, SK = skinFrom(RE, DAY);
  return person({
    id: o.id ?? "linmother", kind: "woman", prop, handLen: 0.52, headSize: 1, skin: SK, colours: c, hangOut: 0.2, neckR: 0.125, rings: ringsFor(prop, SHAPE.woman, { w: 1.1 }), waist: prop.hip + 0.42, skirtLen: 2.95,
    faces: feelings(B0, MOTHER_EXPR, "calm", {}, 0.92),
    top: { c: bl, marks: (q) => shade(q.S, q.n, c.blouseD, 0.45) + scatter(q.S, q.k, { rows: 4, cols: 7, r: 0.07, i0: q.n * 0.16, i1: q.n * 0.8 }, "blossom", c.pat, c.blouse) + vline(q.S, (v) => 3 + 34 * v ** 2, q.n * 0.6, q.n, INK, q.w * 0.75) + frogs(q, q.S, [q.n * 0.78], c.trim, 14) + hline(q.S, q.n * 0.07, c.trim, q.w * 0.6) },
    skirt: { rings: skirtOf([[0, 0.42, 0.35], [0.14, 0.5, 0.43], [0.4, 0.54, 0.47], [0.7, 0.55, 0.49], [1, 0.57, 0.51]]), c: colour(c.skirt, c.skirtD), marks: (q) => shadeLow(q.Q, q.m, c.skirtD, 0.4) + pleats(q, q.Q, q.m, mixc(c.skirtD, INK, 0.15), 18) },
    collar: (q) => standCollar(q, { f: mixc(c.blouse, c.blouseD, 0.3), d: c.blouseD }, { h: 0.14, gap: 5 }),
    arm: { widths: [0.21, 0.205, 0.195, 0.195], cloth: () => bl, cuff: 0.12, ...sleeves(onSleeve([[0.5, 0.2], [1.2, -0.2]], "blossom", 0.07, c.pat, c.blouse)) },
    foot: { w: 0.14, h: 0.19, ankle: 0.115, shaft: 0.115, up: 0.2, ...SHOE, sole: "#1c1218" },
    head: (st, a) => { RE.mood(st.mood ?? DAY); return motherHead({ ...a, restLids: 1, expr: "calm", ...(st.face ?? {}), t: st.t ?? 0, seed: 4, blink: st.face?.blink ?? 0 }); },
  });
}
void folds;
