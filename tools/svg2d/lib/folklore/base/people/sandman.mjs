// Movement base: MINA (eleven, two brown plaits) and EMIL (six, fair and wild hair) of the Sandman, both in white nightshirts.   makeMina({ id, colours })      makeEmil({ id, colours })
import * as SM from "../../../legend-sm-look.mjs";
import { minaHead, emilHead, MINA_EXPR, EMIL_EXPR, B0 } from "../../cast/sm-heads.mjs";
import { person, ringsFor, grow, skirtOf, mixc, INK } from "../wardrobe.mjs";
import { shade, shadeLow, folds, vline, hline, buttons, cape, feelings, skinFrom, colour, twoPlaits, hairFrom, SHAPES } from "../garments.mjs";
import { KATE_PROP } from "./kate.mjs";
import { braidArt } from "../braid.mjs";
const DAY = "sun";
// this film's heads count "eye open" from 0 to 1 and widen it with a number of its own
const words = ({ open, low, wet, sq, ...e }) => ({ ...e, open: Math.min(1, open ?? 0.9), wide: Math.max(0, (open ?? 1) - 1) * 1.5, ...(low > 0 ? { squ: low * 1.4 } : {}), ...(sq ? { wob: 0.4 } : {}) });
const OVER = { cry: [{ open: 0.55, kn: 0.012 }, { open: 0.45, kn: 0.018 }], scream: [{ teeth: 0.3, mw: 1.5 }, { teeth: 0.4, mw: 1.6 }], lie: [{}, { teeth: 0.4, sm: 0.2 }], relief: [{}, { sm: 0.4 }] };
const nightshirt = (o, c, prop, SK, w, len) => { const cl = colour(c.gown, c.gownD), li = mixc(c.gownD, INK, 0.4); return {
  prop, skin: SK, colours: c, rings: ringsFor(prop, SHAPES.dress, { w, n: 15 }), waist: prop.hip + 0.46 * w, skirtLen: len, onePiece: true,
  top: { c: cl, marks: (q) => shade(q.S, q.n, c.gownD, 0.45) + vline(q.S, 0, 0, q.n, li, q.w * 0.55) + buttons(q, q.S, 6, [0.16, 0.42, 0.68].map((v) => v * q.n), c.gown, 0.03) + [-17, 19].map((f) => vline(q.S, f, q.n * 0.28, q.n * 0.7, li, q.w * 0.45, { a: 0.5, b: 0.5 })).join("") },
  skirt: { rings: skirtOf([[0, 0.42 * w, 0.34 * w], [0.2, 0.47 * w, 0.41 * w], [0.45, 0.53 * w, 0.47 * w], [0.72, 0.6 * w, 0.54 * w], [1, 0.67 * w, 0.61 * w]]), c: cl, marks: (q) => shadeLow(q.Q, q.m, c.gownD, 0.35) + folds(q.Q, q.m, c.gownD, [-150, 150, 74, -76, 34, -38], 0.6, 0.2) + hline(q.Q, q.m * 0.93, li, q.w * 0.45) },
  seamArt: (q, X) => shadeLow(X, X.n, c.gownD, 0.45) + vline(X, 0, 0, X.n, li, q.w * 0.55),
  collar: (q) => ({ front: cape(q, colour(mixc(c.gown, "#ffffff", 0.45), c.gownD), { low: (a) => prop.shoulder + 0.09 - 0.07 * Math.cos(a / 57.3 * 2), out: 0.035, top: 0.12, gap: 6 }) }),
  arm: { widths: [0.18 * w, 0.185 * w, 0.18 * w, 0.18 * w], cloth: () => cl, cuff: 0.08 },
  foot: { w: 0.12 * w, h: 0.165 * w, ankle: 0.098 * w, shaft: 0.098 * w, up: 0.42, toes: true, col: () => ({ f: SK.f, d: SK.s }) } }; };
export function makeMina(o = {}) {
  const c = { gown: "#eedecc", gownD: "#bca7b4", tie: "#6f8aa2", ...(o.colours ?? {}) }, SK = skinFrom(SM, DAY), HA = hairFrom(SM, DAY, c.tie, "hairM");
  return person({
    ...nightshirt(o, c, { ...KATE_PROP }, SK, 1, 2.0), id: o.id ?? "mina", kind: "child", braid: true, handLen: 0.47, headSize: 0.98, hangOut: 0.27, neckR: 0.12,
    hang: twoPlaits({ len: 1.25, r: 0.092 }), hair: (st, cam, i) => braidArt(st, cam, HA, i),
    faces: feelings(B0, MINA_EXPR, { open: 0.95, ms: 0.15, mw: 0.8 }, OVER, 0.8, words),
    head: (st, a) => { SM.mood(st.mood ?? DAY); return minaHead({ ...a, expr: { open: 0.95, ms: 0.15, mw: 0.8 }, ...(st.face ?? {}), plaits: { hide: "both" }, t: st.t ?? 0, seed: 2, blink: st.face?.blink ?? 0 }); },
  });
}
export function makeEmil(o = {}) {
  const c = { gown: "#eedecc", gownD: "#bca7b4", ...(o.colours ?? {}) }, SK = skinFrom(SM, DAY), prop = { ...grow(KATE_PROP, 0.83), head: 3.79 };
  return person({
    ...nightshirt(o, c, prop, SK, 0.93, 1.6), id: o.id ?? "emil", kind: "child", handLen: 0.42, headSize: 0.96, hangOut: 0.26, neckR: 0.112,
    faces: feelings(B0, EMIL_EXPR, { open: 0.95, ms: 0.3, mw: 0.8 }, OVER, 0.8, words),
    head: (st, a) => { SM.mood(st.mood ?? DAY); return emilHead({ ...a, expr: { open: 0.95, ms: 0.3, mw: 0.8 }, ...(st.face ?? {}), t: st.t ?? 0, seed: 3, blink: st.face?.blink ?? 0 }); },
  });
}
