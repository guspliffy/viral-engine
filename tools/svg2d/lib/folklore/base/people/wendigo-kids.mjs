// Movement base: JOSIE (ten, knitted sweater, two plaits) and HER BROTHER (seven, blue shirt, braces) of The Wendigo.   makeJosie({ id, colours, patches: false })      makeBrother({ id, colours })
import * as WL from "../../../legend-wen-look.mjs";
import { josieHead, broHead, KID_EXPR, B0 } from "../../cast/wen-kids-heads.mjs";
import { person, ringsFor, grow, skirtOf, shirtCollar, taperLine, mixc, INK } from "../wardrobe.mjs";
import { scatter, onSleeve, sleeves, sleevePatch, rollCollar, braces, buttons, vline, hline, shade, pleats, feelings, trousers, skinFrom, colour, twoPlaits, hairFrom, SHAPES, SKIRTS, ribs } from "../garments.mjs";
import { KATE_PROP } from "./kate.mjs";
import { braidArt } from "../braid.mjs";
const DAY = "morning";
export function makeJosie(o = {}) {
  const c = { knit: "#d99f34", knitD: "#9c632c", knitL: "#a96f28", skirt: "#33685a", skirtD: "#1e3e40", stock: "#ecdcc0", stockD: "#a9918a", shoe: "#4a3034", shoeD: "#2c1c24", patch: "#8a5448", tie: "#c8803a", ...(o.colours ?? {}) }, kn = colour(c.knit, c.knitD), prop = { ...KATE_PROP }, SK = skinFrom(WL, DAY), pat = o.patches !== false, HA = hairFrom(WL, DAY, c.tie);
  const vees = [[0.25, 0], [0.42, -0.5], [0.42, 0.5], [0.6, 0], [0.78, -0.5], [0.78, 0.5], [1.15, 0], [1.32, -0.5], [1.32, 0.5], [1.5, 0], [1.66, -0.5], [1.66, 0.5]];
  return person({
    id: o.id ?? "josie", kind: "child", braid: true, prop, handLen: 0.47, headSize: 0.98, skin: SK, colours: c, hangOut: 0.25, neckR: 0.125, rings: ringsFor(prop, SHAPES.jumper, { n: 15 }), waist: prop.hip + 0.46, skirtLen: 1.72,
    hang: twoPlaits({ len: 1.16, r: 0.09 }), hair: (st, cam, i) => braidArt(st, cam, HA, i),
    faces: feelings(B0, KID_EXPR, "calm", { lie: [{ bl: 0 }, { open: 0.98 }], cry: [{ tear: 0.28 }, { tear: 0.28, mw: 0.95 }], relief: [{ open: 0.74 }, { open: 0.7 }] }, 0.85),
    top: { c: kn, marks: (q) => shade(q.S, q.n, c.knitD, 0.35) + scatter(q.S, q.k, { rows: 7, cols: 14, r: 0.07, i0: q.n * 0.14, i1: q.n * 0.9 }, "vee", c.knitL) + ribs(q, q.S, 0, q.n * 0.075, mixc(c.knitD, INK, 0.2), 30) },
    skirt: { rings: skirtOf(SKIRTS.child), c: colour(c.skirt, c.skirtD), marks: (q) => pleats(q, q.Q, q.m, mixc(c.skirtD, INK, 0.3), 16) },
    collar: (q) => ({ front: rollCollar(q, kn, { h: 0.17 }) }),
    arm: { widths: [0.185, 0.18, 0.155, 0.135], cloth: () => kn, cuff: 0.1, ...sleeves((q) => onSleeve(vees, "vee", 0.066, c.knitL)(q) + (pat ? sleevePatch(q, q.fore ? 1.12 : 0.92, c.patch) : "")) },
    bareLegs: true, leg: { top: { h: prop.hip + 0.1, w: 0.3, d: 0.2 }, r: [0.15, 0.125, 0.1], hem: 0.96 }, legC: { f: c.stock, d: c.stockD },
    foot: { w: 0.13, h: 0.19, ankle: 0.105, shaft: 0.1, up: 0.18, sole: "#1c1218", col: () => ({ f: c.shoe, d: c.shoeD }) },
    head: (st, a) => { WL.mood(st.mood ?? DAY); return josieHead({ ...a, expr: "calm", ...(st.face ?? {}), plaits: false, t: st.t ?? 0, seed: 1 }); },
  });
}
export function makeBrother(o = {}) {
  const c = { shirt: "#6f93bd", shirtD: "#41587f", brace: "#cf9a56", pants: "#5d5468", pantsD: "#363044", shoe: "#4a3034", shoeD: "#2c1c24", ...(o.colours ?? {}) }, sh = colour(c.shirt, c.shirtD), prop = { ...grow(KATE_PROP, 0.89), head: 4.02 }, SK = skinFrom(WL, DAY);
  return person({
    id: o.id ?? "brother", kind: "child", prop, handLen: 0.43, headSize: 0.95, skin: SK, colours: c, hangOut: 0.22, neckR: 0.12, rings: ringsFor(prop, SHAPES.boy, { w: 0.95, n: 15 }),
    faces: feelings(B0, KID_EXPR, "calm", { lie: [{ bl: 0 }, { open: 0.98 }], cry: [{ tear: 0.28 }, { tear: 0.28, mw: 0.95 }] }, 0.85),
    top: { c: sh, marks: (q) => shade(q.S, q.n, c.shirtD, 0.35) + vline(q.S, 0, 0, q.iOf(prop.shoulder), mixc(c.shirtD, INK, 0.4), q.w * 0.65) + buttons(q, q.S, 5, [0.22, 0.46, 0.7].map((v) => v * q.n), "#e8dcc4", 0.026) + braces(q, prop, c.brace, 5.5) },
    belt: { c: colour(c.pants, c.pantsD), low: -0.07, high: 0.05, wide: 1.05 },
    collar: (q) => shirtCollar(q, sh, SK, 0.74),
    arm: { widths: [0.17, 0.165, 0.14, 0.125], cloth: () => sh, cuff: 0.1 },
    leg: trousers(prop, { up: 0.3, w: 0.41, d: 0.3, r: [0.215, 0.17, 0.145], hem: 0.9 }), legC: { f: c.pants, d: c.pantsD },
    foot: { w: 0.13, h: 0.19, ankle: 0.11, shaft: 0.115, up: 0.28, sole: "#1c1218", col: () => ({ f: c.shoe, d: c.shoeD }) },
    head: (st, a) => { WL.mood(st.mood ?? DAY); return broHead({ ...a, expr: "calm", ...(st.face ?? {}), t: st.t ?? 0, seed: 2 }); },
  });
}
void taperLine; void hline;
