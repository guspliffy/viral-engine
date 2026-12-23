// Movement base: INGA (seven, mustard dress, two blond plaits, blue bows), DAD (red beard, navy knitted jumper) and MOM (long dark hair, cream dress; the kind woman, never the seal) of The Selkie's skin.
//   makeInga({ id, colours, patch: false })      makeSelkieDad({ id, colours })      makeSelkieMom({ id, colours, hair: "back" | "front" })
import * as SK_ from "../../../legend-sk-look.mjs";
import { ingaHead, INGA_EXPR } from "../../cast/sk-inga-head.mjs";
import { dadHead, DAD_EXPR } from "../../cast/sk-dad.mjs";
import { momHead, MOM_EXPR } from "../../cast/sk-mom.mjs";
import { person, SHAPE, ringsFor, grow, skirtOf, roundCollar, mixc, INK } from "../wardrobe.mjs";
import { shade, shadeLow, folds, hline, vline, scatter, onSleeve, sleeves, sleevePatch, rollCollar, cape, ribs, feelings, trousers, skinFrom, colour, twoPlaits, hairFrom, looseHang, looseHair, SHAPES } from "../garments.mjs";
import { KATE_PROP } from "./kate.mjs";
import { TOM_PROP } from "./grave.mjs";
import { MAMA_PROP } from "./kuntilanak.mjs";
import { braidArt } from "../braid.mjs";
const DAY = "lamp";
const I0 = { open: 1, low: 0, peek: 0, bi: 0, bo: 0, ba: 0, bk: 0, mo: 0, sq: 0, mr: 0, ms: .3, mw: .8, my: 0, press: 0, bl: .55, tear: 0, iris: 1, lx: 0, ly: 0, skew: 0, nw: 0 };   // the neutral faces of the three heads (not exported there)
const D0 = { open: 1, low: 0, bi: 0, bo: 0, ba: 0, bk: 0, mo: 0, sq: 0, mr: 0, ms: .45, mw: 1, my: 0, press: 0, grin: 0, bl: .55, tear: 0, iris: 1, lx: 0, ly: 0, skew: 0 };
const M0 = { open: 1, low: 0, bi: 0, bo: 0, ba: 0, bk: 0, skew: 0, mo: 0, mr: 0, ms: .5, mw: 1, press: 0, kiss: 0, lx: 0, ly: 0, bl: .5 };
export function makeInga(o = {}) {
  const c = { dress: "#cf9430", dressD: "#8a5626", patch: "#8c4a34", bow: "#3f77a8", ...(o.colours ?? {}) }, cl = colour(c.dress, c.dressD), prop = { ...grow(KATE_PROP, 0.88), head: 3.99 }, SK = skinFrom(SK_, DAY), HA = hairFrom(SK_, DAY, c.bow);
  return person({
    id: o.id ?? "inga", kind: "child", braid: true, prop, handLen: 0.43, headSize: 0.98, skin: SK, colours: c, hangOut: 0.24, neckR: 0.115, rings: ringsFor(prop, SHAPES.dress, { w: 0.95, n: 15 }), waist: prop.hip + 0.42, skirtLen: 1.78, onePiece: true,
    hang: twoPlaits({ len: 1.1, r: 0.078, x: 0.35 }), hair: (st, cam, i) => braidArt(st, cam, HA, i),
    faces: feelings(I0, INGA_EXPR, { open: 1.02, ms: 0.15, mw: 0.66 }, {}, 0.9, (e) => ({ ...e, bk: 0.2 })),
    top: { c: cl, marks: (q) => shade(q.S, q.n, c.dressD, 0.4) + vline(q.S, 0, q.n * 0.45, q.n, mixc(c.dressD, INK, 0.3), q.w * 0.5) },
    skirt: { rings: skirtOf([[0, 0.4, 0.33], [0.2, 0.44, 0.38], [0.45, 0.49, 0.43], [0.72, 0.54, 0.48], [1, 0.59, 0.53]]), c: cl, marks: (q) => shadeLow(q.Q, q.m, c.dressD, 0.3) + folds(q.Q, q.m, c.dressD, [-150, 150, 72, -74, 28, -32], 0.5, 0.3) },
    seamArt: (q, X) => shadeLow(X, X.n, c.dressD, 0.4),
    collar: (q) => ({ front: roundCollar(q, { f: mixc(c.dress, c.dressD, 0.25), d: c.dressD }, { y: -0.02, h: 0.01 }) }),
    arm: { widths: [0.165, 0.16, 0.14, 0.13], cloth: () => cl, cuff: 0.08, ...sleeves((q) => (o.patch === false || q.S !== "R" || q.fore ? "" : sleevePatch(q, 0.56, c.patch, "#2e1a1c"))) },
    foot: { w: 0.115, h: 0.16, ankle: 0.095, shaft: 0.095, up: 0.42, toes: true, col: () => ({ f: SK.f, d: SK.s }) },
    head: (st, a) => { SK_.mood(st.mood ?? DAY); return ingaHead({ ...a, expr: "awake", ...(st.face ?? {}), hang: false, t: st.t ?? 0, seed: 2, blink: st.face?.blink ?? 0 }); },
  });
}
export function makeSelkieDad(o = {}) {
  const c = { knit: "#2c4474", knitD: "#18274a", pat: "#c9d2dc", trousers: "#5a4644", trousersD: "#33282c", boot: "#4a3230", bootD: "#291a1e", ...(o.colours ?? {}) }, kn = colour(c.knit, c.knitD), prop = { ...TOM_PROP, H: 6.6 }, SK = skinFrom(SK_, DAY, "dskin");
  return person({
    id: o.id ?? "selkiedad", kind: "man", prop, handLen: 0.57, headSize: 1.03, skin: SK, colours: c, hangOut: 0.16, neckR: 0.18, rings: ringsFor(prop, [[0.1, 0.52, 0.39], ...SHAPE.man.slice(1)], { w: 1.08 }),
    faces: feelings(D0, DAD_EXPR, { open: 0.92, ms: 0.2, mw: 0.92, bl: 0.3 }, { scream: [{ sq: 0.3 }, { sq: 0.4 }] }, 0.9, (e) => ({ ...e, bk: 0.2 })),
    top: { c: kn, marks: (q) => shade(q.S, q.n, c.knitD, 0.45) + ribs(q, q.S, 0, q.n * 0.09, mixc(c.knitD, INK, 0.3), 34) + hline(q.S, q.n * 0.55, c.pat, q.w * 0.5) + scatter(q.S, q.k, { rows: 1, cols: 20, r: 0.045, i0: q.n * 0.62 }, "spark", c.pat) + hline(q.S, q.n * 0.69, c.pat, q.w * 0.5) + scatter(q.S, q.k, { rows: 1, cols: 24, r: 0.032, i0: q.n * 0.76 }, "vee", c.pat) + scatter(q.S, q.k, { rows: 3, cols: 14, r: 0.02, i0: q.n * 0.2, i1: q.n * 0.46 }, "dot", mixc(c.knit, c.pat, 0.45)) },
    collar: (q) => ({ front: rollCollar(q, kn, { h: 0.2, n: 24 }) }),
    arm: { widths: [0.235, 0.225, 0.195, 0.16], cloth: () => kn, cuff: 0.14, ...sleeves(onSleeve([[0.5, -0.6], [0.5, -0.2], [0.5, 0.2], [0.5, 0.6]], "spark", 0.045, c.pat)) },
    leg: trousers(prop, { up: 0.34 }), legC: { f: c.trousers, d: c.trousersD },
    foot: { w: 0.185, h: 0.27, ankle: 0.17, shaft: 0.17, up: 0.3, sole: "#1c1014", col: () => ({ f: c.boot, d: c.bootD }) },
    head: (st, a) => { SK_.mood(st.mood ?? DAY); return dadHead({ ...a, expr: "careful", ...(st.face ?? {}), t: st.t ?? 0, seed: 4, blink: st.face?.blink ?? 0 }); },
  });
}
export function makeSelkieMom(o = {}) {
  const c = { dress: "#eee0ba", dressD: "#b39d8e", hair: "#251b38", hairD: "#120c20", hairL: "#4c3e68", ...(o.colours ?? {}) }, cl = colour(c.dress, c.dressD), prop = { ...MAMA_PROP }, SK = skinFrom(SK_, DAY, "mskin");
  return person({
    id: o.id ?? "selkiemom", kind: "woman", braid: true, prop, handLen: 0.53, headSize: 1, skin: SK, colours: c, hangOut: 0.18, neckR: 0.125, rings: ringsFor(prop, SHAPE.woman), waist: prop.hip + 0.42, skirtLen: 2.9, onePiece: true,
    hang: [-1, 1].map((g) => looseHang(g, { len: 2.1, side: o.hair ?? "back", phi: [50, 40] })).map((h, i) => ({ ...h, back: [(i ? 1 : -1) * 0.14, -0.16, -0.3], backPhi: (i ? 1 : -1) * 164 })), hair: looseHair({ f: c.hair, d: c.hairD, l: c.hairL }, { n: 5, lw: 0.16, w0: 0.17, w1: 0.19 }),
    faces: feelings(M0, MOM_EXPR, { open: 0.96, ms: 0.6, mw: 1.05, bl: 0.5 }, {}, 0.9),
    top: { c: cl, marks: (q) => shade(q.S, q.n, c.dressD, 0.4) },
    skirt: { rings: skirtOf([[0, 0.4, 0.32], [0.14, 0.48, 0.4], [0.4, 0.55, 0.47], [0.7, 0.62, 0.54], [1, 0.7, 0.62]]), c: cl, marks: (q) => shadeLow(q.Q, q.m, c.dressD, 0.3) + folds(q.Q, q.m, c.dressD, [-150, 150, 74, -76, 44, -48, 12, -14], 0.5, 0.05) },
    seamArt: (q, X) => shadeLow(X, X.n, c.dressD, 0.4),
    collar: (q) => ({ front: cape(q, colour(mixc(c.dress, "#ffffff", 0.25), c.dressD), { low: prop.shoulder - 0.12, out: 0.035, top: 0.6, rays: true, bumps: 0.035 }) }),
    arm: { widths: [0.13, 0.125, 0.11, 0.095], cloth: () => ({ f: SK.f, d: SK.s, l: SK.l }), cuff: 0, over: { to: 0.72, widths: [0.19, 0.225, 0.235, 0.2], cloth: () => cl, cuff: 0.05 } },
    foot: { w: 0.135, h: 0.18, ankle: 0.105, shaft: 0.105, up: 0.42, toes: true, col: () => ({ f: SK.f, d: SK.s }) },
    head: (st, a) => { SK_.mood(st.mood ?? DAY); return momHead({ ...a, expr: "loving", ...(st.face ?? {}), hair: "hood", hairLen: 0.6, dry: 0, wet: 0, t: st.t ?? 0, seed: 2, blink: st.face?.blink ?? 0 }); },
  });
}
