// Movement base: THE GIRL (nine, plum jacket with birds, long plait), DAD (alive and warm, navy robe with clouds; the corpse stays in his film), MOM (white mourning band, blue-grey jacket) and THE CORPSE WALKER (60, white beard, ochre coat, straw hat on his back) of Jiangshi.
//   makeJiangGirl({ id, colours })      makeJiangDad(..)      makeJiangMom(..)      makeWalker({ id, colours, hat: false })
import * as JS from "../../../legend-js-look.mjs";
import { girlHead, momHead, walkerHead, GIRL_EXPR, MOM_EXPR, WALKER_EXPR } from "../../cast/js-heads.mjs";
import { dadHead, DAD_EXPR, skinAt } from "../../cast/js-dad-head.mjs";
import { person, SHAPE, ringsFor, grow, skirtOf, standCollar, throat, mixc, INK, f1, add, mul, unit, sub } from "../wardrobe.mjs";
import { shade, shadeLow, hline, vline, band, scatter, onSleeve, sleeves, sleevePatch, sewn, frogs, wrap, feelings, trousers, skinFrom, colour, onePlait, hairFrom, SHAPES } from "../garments.mjs";
import { armBandArt, onArm } from "../wardrobe.mjs";
import { KATE_PROP } from "./kate.mjs";
import { TOM_PROP } from "./grave.mjs";
import { MAMA_PROP } from "./kuntilanak.mjs";
import { braidArt } from "../braid.mjs";
const DAY = "awake", B0 = { open: 1, low: 0, arc: -.35, bi: 0, bo: 0, ba: 0, kn: 0, mo: 0, ms: .15, mw: 1, mr: 0, mx: 0, sq: 0, th: 0, bl: .45, iris: 1, lx: 0, ly: 0, wet: 0, tk: 1, jw: 0, skew: 0, bs: 0, bag: 1 };   // the neutral face of js-heads (not exported there)
const Z0 = { bIn: 0, bOut: 0, open: 1, low: 0, curve: .5, gap: 0, mx: 1, line: 1, lx: 0, ly: 0 };
// jacket or robe closed down the middle, seam and knots
const opening = (q, X, i0, i1, c, knots) => vline(X, 0, i0, i1, INK, q.w * 0.75) + frogs(q, X, knots, c);
const SHOE = { sole: "#e6dccb", col: () => ({ f: "#2a2433", d: "#15111d" }) };
export function makeJiangGirl(o = {}) {
  const c = { coat: "#94364e", coatD: "#5a2038", bird: "#eaa968", trim: "#4a1c30", trousers: "#33304f", trousersD: "#1e1b34", tie: "#efe6da", ...(o.colours ?? {}) }, cl = colour(c.coat, c.coatD), prop = { ...grow(KATE_PROP, 0.95), head: 4.28 }, SK = skinFrom(JS, DAY), HA = hairFrom(JS, DAY, c.tie);
  return person({
    id: o.id ?? "jianggirl", kind: "child", braid: true, prop, handLen: 0.45, headSize: 0.98, skin: SK, colours: c, hangOut: 0.25, neckR: 0.115, rings: ringsFor(prop, SHAPES.dress, { w: 0.99, n: 15 }), waist: prop.hip + 0.45, skirtLen: 0.86, onePiece: true,
    hang: onePlait(-1, { len: 1.5, r: 0.09 }), hair: (st, cam, i) => braidArt(st, cam, HA, i),
    faces: feelings(B0, GIRL_EXPR, "calm", {}, 0.9),
    top: { c: cl, marks: (q) => shade(q.S, q.n, c.coatD, 0.4) + scatter(q.S, q.k, { rows: 4, cols: 8, r: 0.08, i0: q.n * 0.12, i1: q.n * 0.84 }, "bird", c.bird) + opening(q, q.S, 0, q.n, c.trim, [0.16, 0.5, 0.86].map((v) => v * q.n)) },
    skirt: { rings: skirtOf([[0, 0.42, 0.34], [0.5, 0.46, 0.38], [1, 0.49, 0.42]], 11), c: cl, marks: (q) => shadeLow(q.Q, q.m, c.coatD, 0.35) + scatter(q.Q, q.k, { rows: 1, cols: 8, r: 0.08, i0: q.m * 0.55 }, "bird", c.bird) + opening(q, q.Q, 0, q.m, c.trim, []) + hline(q.Q, q.m * 0.86, c.trim, q.w * 0.8) },
    seamArt: (q, X) => shadeLow(X, X.n, c.coatD, 0.4) + vline(X, 0, 0, X.n, INK, q.w * 0.75),
    collar: (q) => standCollar(q, { f: mixc(c.coat, c.coatD, 0.3), d: c.coatD }, { h: 0.13, gap: 5 }),
    arm: { widths: [0.175, 0.175, 0.165, 0.16], cloth: () => cl, cuff: 0.08, ...sleeves(onSleeve([[0.5, 0], [1.25, 0.05]], "bird", 0.08, c.bird)) },
    leg: trousers(prop, { up: 0.2, w: 0.39, d: 0.29, r: [0.21, 0.175, 0.155], hem: 0.93 }), legC: { f: c.trousers, d: c.trousersD },
    foot: { w: 0.12, h: 0.165, ankle: 0.1, shaft: 0.1, up: 0.2, ...SHOE },
    head: (st, a) => { JS.mood(st.mood ?? DAY); return girlHead({ ...a, expr: "calm", ...(st.face ?? {}), braid: { none: true }, t: st.t ?? 0, seed: 3, blink: st.face?.blink ?? 0 }); },
  });
}
export function makeJiangMom(o = {}) {
  const c = { coat: "#5d7396", coatD: "#37486a", pat: "#c4d2e2", trim: "#2c3654", trousers: "#322f4c", trousersD: "#1c1a30", ...(o.colours ?? {}) }, cl = colour(c.coat, c.coatD), prop = { ...MAMA_PROP }, SK = skinFrom(JS, DAY);
  return person({
    id: o.id ?? "jiangmom", kind: "woman", prop, handLen: 0.53, headSize: 1, skin: SK, colours: c, hangOut: 0.18, neckR: 0.125, rings: ringsFor(prop, SHAPE.woman, { w: 1.05 }), waist: prop.hip + 0.4, skirtLen: 1.05, onePiece: true,
    faces: feelings(B0, MOM_EXPR, "calm", {}, 0.9),
    top: { c: cl, marks: (q) => shade(q.S, q.n, c.coatD, 0.4) + scatter(q.S, q.k, { rows: 5, cols: 9, r: 0.055, i0: q.n * 0.1, i1: q.n * 0.86 }, "blossom", c.pat, c.coat) + opening(q, q.S, 0, q.n, c.trim, [0.14, 0.5, 0.86].map((v) => v * q.n)) },
    skirt: { rings: skirtOf([[0, 0.42, 0.34], [0.5, 0.49, 0.41], [1, 0.52, 0.44]], 11), c: cl, marks: (q) => shadeLow(q.Q, q.m, c.coatD, 0.35) + scatter(q.Q, q.k, { rows: 2, cols: 9, r: 0.055, i0: q.m * 0.25, i1: q.m * 0.7 }, "blossom", c.pat, c.coat) + opening(q, q.Q, 0, q.m, c.trim, []) + hline(q.Q, q.m * 0.9, c.trim, q.w * 0.7) },
    seamArt: (q, X) => shadeLow(X, X.n, c.coatD, 0.4) + vline(X, 0, 0, X.n, INK, q.w * 0.75),
    collar: (q) => standCollar(q, { f: mixc(c.coat, c.coatD, 0.3), d: c.coatD }, { h: 0.15, gap: 6 }),
    arm: { widths: [0.195, 0.19, 0.18, 0.17], cloth: () => cl, cuff: 0.08, ...sleeves(onSleeve([[0.35, 0.3], [0.7, -0.35], [1.2, 0.3], [1.6, -0.3]], "blossom", 0.055, c.pat, c.coat)) },
    leg: trousers(prop, { up: 0.1, w: 0.42, d: 0.32, r: [0.24, 0.2, 0.17], hem: 0.93 }), legC: { f: c.trousers, d: c.trousersD },
    foot: { w: 0.135, h: 0.18, ankle: 0.11, shaft: 0.11, up: 0.2, ...SHOE },
    head: (st, a) => { JS.mood(st.mood ?? DAY); return momHead({ ...a, expr: "calm", ...(st.face ?? {}), t: st.t ?? 0, seed: 4, blink: st.face?.blink ?? 0 }); },
  });
}
export function makeWalker(o = {}) {
  const c = { coat: "#ad742e", coatD: "#6c4024", under: "#eee2d0", sash: "#d6c8c2", sashD: "#94838a", patch: "#7c5a40", straw: "#dcae5a", strawD: "#9a6c34", trousers: "#33304f", trousersD: "#1e1b34", ...(o.colours ?? {}) }, cl = colour(c.coat, c.coatD), prop = { ...TOM_PROP, H: 6.5, hunch: 2 }, SK = skinFrom(JS, DAY, "wskin");
  // the straw hat hangs flat on his back
  const hat = (q) => { const { S, cam, k, w, iOf } = q, i = iOf(prop.shoulder - 0.42), p0 = S.p3(180, i), r = S.at(i), z = unit(sub(p0, r.c)), C = add(p0, mul(z, 0.1)), up = unit(sub(S.at(q.n * 0.9).c, S.at(q.n * 0.2).c)), x = unit(r.a), E = (v, out = 0) => `M${Array.from({ length: 28 }, (_, j) => { const a = Math.PI * 2 * j / 28; return cam.px(add(add(C, mul(z, out)), add(mul(x, Math.cos(a) * v), mul(up, Math.sin(a) * v)))); }).map((e) => `${f1(e[0])} ${f1(e[1])}`).join("L")}Z`, R = 0.56; if (o.hat === false) return "";
    const rad = Array.from({ length: 12 }, (_, j) => { const a = Math.PI * 2 * j / 12, A = cam.px(add(add(C, mul(z, 0.1)), add(mul(x, Math.cos(a) * 0.12), mul(up, Math.sin(a) * 0.12)))), B = cam.px(add(C, add(mul(x, Math.cos(a) * R), mul(up, Math.sin(a) * R)))); return `M${f1(A[0])} ${f1(A[1])}L${f1(B[0])} ${f1(B[1])}`; }).join("");
    return `<path d="${E(R)}${E(0.2, 0.12)}" fill="${INK}" stroke="${INK}" stroke-width="${f1(w * 2)}" stroke-linejoin="round"/><path d="${E(R)}" fill="${c.straw}"/><path d="${rad}" stroke="${c.strawD}" stroke-width="${f1(w * 0.55)}"/><path d="${E(R * 0.76, 0.03)}${E(R * 0.52, 0.07)}" fill="none" stroke="${c.strawD}" stroke-width="${f1(w * 0.6)}"/><path d="${E(0.17, 0.12)}" fill="${mixc(c.straw, "#ffffff", 0.2)}" stroke="${c.strawD}" stroke-width="${f1(w * 0.6)}"/>`; };
  const away = ({ S, n }) => S.seen(180, n * 0.6) > 0;
  return person({
    id: o.id ?? "walker", kind: "man", prop, handLen: 0.55, headSize: 1, skin: SK, colours: c, hangOut: 0.17, neckR: 0.15, rings: ringsFor(prop, SHAPE.man, { w: 1.02 }), waist: prop.hip + 0.34, skirtLen: 1.55,
    faces: feelings(B0, WALKER_EXPR, "calm", {}, 0.85),
    top: { c: cl, marks: (q) => shade(q.S, q.n, c.coatD, 0.45) + wrap(q, { h0: prop.shoulder - 0.5, w: 30, band: 11, c: mixc(c.coat, c.coatD, 0.35), skin: { f: c.under, s: mixc(c.under, c.sashD, 0.6) }, to: -46 }), over: (q) => (away(q) ? hat(q) : "") },
    belt: { c: colour(c.sash, c.sashD), low: -0.09, high: 0.1, wide: 1.05 },
    skirt: { rings: skirtOf([[0, 0.5, 0.37], [0.3, 0.53, 0.42], [0.65, 0.57, 0.46], [1, 0.61, 0.5]], 14), c: cl, marks: (q) => shadeLow(q.Q, q.m, c.coatD, 0.4) + vline(q.Q, (v) => -40 + 12 * v, 0, q.m, INK, q.w * 0.8) + sewn(q, q.Q, 22, 50, q.m * 0.5, q.m * 0.8, c.patch) },
    collar: (q) => ({ back: away(q) ? "" : hat(q), front: throat(q, { w: 30, skin: SK }) }),
    arm: { widths: [0.225, 0.22, 0.2, 0.195], cloth: () => cl, cuff: 0.1, ...sleeves((q) => sleevePatch(q, q.S === "R" ? 0.62 : 1.45, c.patch)) },
    leg: trousers(prop, { up: 0.1, w: 0.47, d: 0.34, hem: 0.9 }), legC: { f: c.trousers, d: c.trousersD },
    foot: { w: 0.165, h: 0.22, ankle: 0.13, shaft: 0.13, up: 0.2, ...SHOE },
    head: (st, a) => { JS.mood(st.mood ?? DAY); return walkerHead({ ...a, expr: "calm", ...(st.face ?? {}), t: st.t ?? 0, seed: 6, blink: st.face?.blink ?? 0 }); },
  });
}
const dadWords = (e) => ({ open: e.open ?? 1, low: Math.max(0, e.low ?? 0), bIn: (e.bi ?? 0) * 0.8, bOut: (e.bo ?? 0) * 0.8, curve: (e.ms ?? 0.5) * 1.1, gap: Math.min(1, (e.mo ?? 0) * 5.2), mx: 0.55 + 0.45 * (e.mw ?? 1) });
export function makeJiangDad(o = {}) {
  const c = { robe: "#303f7c", robeD: "#1b2450", cloud: "#8a94c8", gold: "#e0a23c", goldD: "#96622a", ...(o.colours ?? {}) }, cl = colour(c.robe, c.robeD), go = colour(c.gold, c.goldD), prop = { ...TOM_PROP, H: 6.65 }; JS.mood(DAY); const SK = skinAt(1, 0);
  return person({
    id: o.id ?? "jiangdad", kind: "man", prop, handLen: 0.56, headSize: 1.02, skin: SK, colours: c, hangOut: 0.19, neckR: 0.17, rings: ringsFor(prop, SHAPE.man, { w: 1.06 }), waist: prop.hip + 0.32, skirtLen: 3.2, onePiece: true,
    faces: feelings(Z0, DAD_EXPR, "calm", { fear: [{ mx: 0.6, curve: -0.9 }, { mx: 0.66, curve: -1.1, gap: 0.45 }], cry: [{ curve: -1.3 }, { curve: -1.6, mx: 0.85 }], scream: [{ gap: 0.85, mx: 0.62, curve: -1.1 }, { gap: 1.25, mx: 0.68, curve: -1.4 }], relief: [{ gap: 0.12 }, { line: 1.15 }], lie: [{}, { line: 1.1 }] }, 1, dadWords),
    top: { c: cl, marks: (q) => shade(q.S, q.n, c.robeD, 0.45) + scatter(q.S, q.k, { rows: 2, cols: 7, r: 0.15, i0: q.n * 0.3, i1: q.n * 0.74 }, "curl", c.cloud) + vline(q.S, 0, 0, q.n, INK, q.w * 2.6) + vline(q.S, 0, 0, q.n, c.gold, q.w * 1.5) },
    skirt: { rings: skirtOf([[0, 0.53, 0.4], [0.14, 0.55, 0.44], [0.4, 0.58, 0.48], [0.7, 0.62, 0.52], [1, 0.67, 0.57]]), c: cl, marks: (q) => shadeLow(q.Q, q.m, c.robeD, 0.4) + scatter(q.Q, q.k, { rows: 3, cols: 7, r: 0.16, i0: q.m * 0.24, i1: q.m * 0.74 }, "curl", c.cloud) + vline(q.Q, 0, 0, q.m, INK, q.w * 2.6) + vline(q.Q, 0, 0, q.m, c.gold, q.w * 1.5) + band(q, q.Q, q.m * 0.88, q.m * 0.94, c.gold) },
    seamArt: (q, X) => shadeLow(X, X.n, c.robeD, 0.4) + vline(X, 0, 0, X.n, INK, q.w * 2.6) + vline(X, 0, 0, X.n, c.gold, q.w * 1.5),
    collar: (q) => standCollar(q, go, { h: 0.12, gap: 7 }),
    arm: { widths: [0.235, 0.23, 0.215, 0.215], cloth: () => cl, cuff: 0, ...sleeves((q) => onSleeve([[0.5, 0], [1.2, 0.1]], "curl", 0.14, c.cloud)(q) + armBandArt(onArm(q, q.fore), q, 1.72, 1.84, c.gold)) },
    foot: { w: 0.17, h: 0.22, ankle: 0.14, shaft: 0.14, up: 0.2, ...SHOE },
    head: (st, a) => { JS.mood(st.mood ?? DAY); return dadHead({ ...a, expr: "calm", ...(st.face ?? {}), state: "awake", frost: 0, t: st.t ?? 0, seed: 2, blink: st.face?.blink ?? 0 }); },
  });
}
