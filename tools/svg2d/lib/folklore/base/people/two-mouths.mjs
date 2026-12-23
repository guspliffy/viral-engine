// Movement base: THE HUSBAND (patched work jacket, rope belt, topknot) and THE WIFE (plum kimono, orange obi, long dark hair) of the wife who never eats. The kind face only; the mouth on her head belongs to the film.
//   makeMiser({ id, colours, patches: false })      makeWife({ id, colours })
import * as TM from "../../../legend-tm-look.mjs";
import * as RE from "../../../legend-re-look.mjs";
import { manHead, MAN_EXPR } from "../../cast/tm-man.mjs";
import { headWith, B0, LIN_EXPR } from "../../cast/re-heads.mjs";
import { person, SHAPE, ringsFor, skirtOf, throat, mixc, INK, f1, blob, add, sub, mul, unit, taperLine } from "../wardrobe.mjs";
import { shade, shadeLow, vline, hline, scatter, onSleeve, sleeves, sleevePatch, sewn, wrap, feelings, trousers, skinFrom, colour, looseHang, looseHair, inColours, MOTIF, SKIRTS } from "../garments.mjs";
import { armBandArt, onArm } from "../wardrobe.mjs";
import { TOM_PROP } from "./grave.mjs";
import { MAMA_PROP } from "./kuntilanak.mjs";
const DAY = "morning";
const CALM = { lid: 0.3, mc: 0.15 };
const manWords = (e) => ({ ...(e.open !== undefined ? { lid: e.open > 1 ? 0 : (1 - e.open) * 1.05 + 0.04, er: e.open > 1 ? 1 + (e.open - 1) * 0.6 : 1 } : {}), bi: (e.bi ?? 0) * 18, bo: (e.bo ?? 0) * 16, mo: (e.mo ?? 0) * 5.4, mc: (e.ms ?? 0) * 0.9, mw: 0.85 * (e.mw ?? 1), ...(e.wet ? { wet: e.wet } : {}), low: Math.max(0, e.low ?? 0) * 0.6 });
// his head gives { x, y } points and calls the eye nearer to us "eyeL"; the base wants pairs, and L on the same side of him all round
const eyesOf = (h, yaw) => { const at = Object.fromEntries(Object.entries(h.at).map(([n, p]) => [n, p && p.x !== undefined ? [p.x, p.y] : p])); return { ...h, at: yaw < 0 ? { ...at, eyeL: at.eyeR, eyeR: at.eyeL } : at }; };
export function makeMiser(o = {}) {
  const c = { jacket: "#7486aa", jacketD: "#4a5a80", rope: "#e2b858", ropeD: "#96702e", patchA: "#d9a93c", patchB: "#c4513c", trousers: "#3b3452", trousersD: "#231e35", ...(o.colours ?? {}) }, ja = colour(c.jacket, c.jacketD), prop = { ...TOM_PROP, H: 6.45, hunch: 2 }, SK = skinFrom(TM, DAY), pat = o.patches !== false;
  return person({
    id: o.id ?? "miser", kind: "man", prop, handLen: 0.56, headSize: 1.02, skin: SK, colours: c, hangOut: 0.17, neckR: 0.135, rings: ringsFor(prop, SHAPE.man, { w: 0.94 }), waist: prop.hip + 0.34, skirtLen: 0.82,
    faces: feelings(MAN_EXPR.neutral, MAN_EXPR, CALM, { fear: [{ by: 0.35, wr: 0.9, mw: 0.62 }, { by: 0.4, wr: 1, mw: 0.66 }], cry: [{ wr: 0.9 }, { wr: 1, mt: 0.6 }], scream: [{ by: 0.5, wr: 1 }, { by: 0.55, wr: 1 }], lie: [{ wr: 0.6 }, { wr: 0.7, mt: 0.9, mo: 0.18 }], relief: [{ wr: 0.3 }, { wr: 0.2 }] }, 1, manWords),
    top: { c: ja, marks: (q) => shade(q.S, q.n, c.jacketD, 0.45) + wrap(q, { h0: prop.shoulder - 0.62, w: 30, band: 11, c: mixc(c.jacket, c.jacketD, 0.35), skin: SK, to: -44 }) + (pat ? sewn(q, q.S, 108, 158, q.n * 0.36, q.n * 0.62, c.patchA) : "") },
    belt: { c: colour(c.rope, c.ropeD), low: -0.06, high: 0.07, wide: 1.06, art: ({ S, w, k }) => { let d = ""; for (let f = -175; f < 180; f += 13) if (S.seen(f, 0) > 0.15) { const p = S.pt(f, 0), v = S.seen(f, 0); d += `M${f1(p[0] - 0.05 * k * v)} ${f1(p[1] + 0.05 * k)}l${f1(0.1 * k * v)} ${f1(-0.1 * k)}`; } const v = S.seen(16, 0), p = S.pt(16, 0); return `<path d="${d}" stroke="${c.ropeD}" stroke-width="${f1(w * 0.8)}" fill="none"/>` + (v > 0.2 ? [[-0.05, 0.3], [0.09, 0.24]].map(([x, l]) => { const L = [p, [p[0] + x * 0.6 * k, p[1] + l * 0.5 * k], [p[0] + x * k, p[1] + l * k]]; return taperLine(L, 0.075 * k + w * 1.4, { a: 0, b: 0 }) + taperLine(L, 0.075 * k, { a: 0, b: 0, col: c.rope }); }).join("") + `<ellipse cx="${f1(p[0])}" cy="${f1(p[1])}" rx="${f1(0.085 * k * Math.max(0.6, v))}" ry="${f1(0.075 * k)}" fill="${c.rope}" stroke="${INK}" stroke-width="${f1(w * 0.8)}"/>` : ""); } },
    skirt: { rings: skirtOf([[0, 0.46, 0.345], [0.4, 0.5, 0.4], [1, 0.55, 0.45]], 12), c: ja, marks: (q) => shadeLow(q.Q, q.m, c.jacketD, 0.4) + vline(q.Q, (v) => -40 + 10 * v, 0, q.m, INK, q.w * 0.8) + (pat ? sewn(q, q.Q, 22, 68, q.m * 0.24, q.m * 0.84, c.patchA) + sewn(q, q.Q, -164, -118, q.m * 0.24, q.m * 0.84, c.patchB) : "") },
    collar: (q) => ({ front: throat(q, { w: 30, skin: SK }) }),
    arm: { widths: [0.225, 0.225, 0.215, 0.215], cloth: () => ja, cuff: 0.09, ...sleeves((q) => (pat ? sleevePatch(q, 0.56, q.S === "R" ? c.patchA : c.patchB) + sleevePatch(q, 1.42, q.S === "R" ? c.patchB : c.patchA) : "")) },
    leg: trousers(prop, { up: 0.14, w: 0.43, d: 0.32, r: [0.28, 0.225, 0.19], hem: 0.72 }), legC: { f: c.trousers, d: c.trousersD },
    foot: { w: 0.16, h: 0.21, ankle: 0.105, shaft: 0.11, up: 0.62, toes: true, col: () => ({ f: SK.f, d: SK.s }) },
    head: (st, a) => { TM.mood(st.mood ?? DAY); return { back: "", ...eyesOf(manHead({ ...a, expr: CALM, ...(st.face ?? {}), still: true, t: st.t ?? 0, seed: 2, blink: st.face?.blink ?? 0 }), a.yaw) }; },
  });
}
// her face: a turnable head of our own drawing with her almond eyes and high thin brows, in her film's colours
const face = headWith({ who: "lin", eyeW: 0.208, eyeH: 0.088, lift: 0.032, wing: 0.9, iris: 0.045, browW: 0.0185, brow: [[0.25, -0.1], [0.205, -0.142], [0.15, -0.155], [0.1, -0.138], [0.062, -0.106]], mouthW: 0.072, lipW: 0.016 });
export function makeWife(o = {}) {
  const c = { kimono: "#8c3c5a", kimonoD: "#582640", pat: "#fce4c4", collar: "#fbeedc", collarD: "#c9aaa2", obi: "#ec8a3c", obiD: "#a9592a", obiPat: "#fccc6c", tie: "#fbeedc", hair: "#2c1d3a", hairD: "#170f22", hairL: "#5a4270", ...(o.colours ?? {}) }, ki = colour(c.kimono, c.kimonoD), ob = colour(c.obi, c.obiD), prop = { ...MAMA_PROP }; TM.mood(DAY);
  const SK = { f: TM.M.wskin, s: TM.M.wskinS, l: TM.M.wskinL }, pal = { skin: SK.f, skinS: SK.s, skinL: SK.l, hair: c.hair, hairS: c.hairD, sheen: c.hairL }, SOFT = { open: 0.94, ms: 0.45, mw: 0.92, bl: 0.45 };
  const four = (X, k, z) => scatter(X, k, { cols: z.cols, rows: z.rows, r: 0.062, i0: z.i0, i1: z.i1, turn: z.turn }, "blossom4", c.pat);
  const bow = (q) => { const { S, cam, w } = q, i = S.n * 0.2, p0 = S.p3(180, i), r = S.at(i), z = unit(sub(p0, r.c)), x = unit(r.a), up = unit(sub(S.at(S.n * 0.8).c, S.at(0).c)), C = add(add(p0, mul(z, 0.1)), mul(up, 0.12)), pad = (g, sx, sy, dx, dy) => `M${Array.from({ length: 20 }, (_, j) => { const a = Math.PI * 2 * j / 20, u = Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** 0.6 * sx, v = Math.sign(Math.sin(a)) * Math.abs(Math.sin(a)) ** 0.6 * sy; return cam.px(add(add(C, mul(z, 0.06 + 0.05 * Math.sin(a))), add(mul(x, dx * g + u), mul(up, dy + v)))); }).map((e) => `${f1(e[0])} ${f1(e[1])}`).join("L")}Z`, half = (g) => blob([pad(g, 0.19, 0.21, 0.19, 0)], ob, cam, "", { sh: 0.05, w: w * 0.95 }), m = [[-0.2, 0.08], [0.2, 0.08], [-0.2, -0.08], [0.2, -0.08], [-0.3, 0], [0.3, 0], [-0.1, 0], [0.1, 0]].map(([u, v]) => { const p = cam.px(add(C, add(add(mul(x, u), mul(up, v)), mul(z, 0.1)))); return MOTIF.diamond(p, 0.045 * q.k, Math.max(0.3, Math.abs(S.seen(180, i)))); }).join(""); return half(-1) + half(1) + `<path d="${m}" fill="${c.obiPat}"/>` + blob([pad(0, 0.08, 0.1, 0, 0)], ob, cam, "", { sh: 0.03, w: w * 0.9 }); };
  const away = ({ S, n }) => S.seen(180, n * 0.2) > 0;
  return person({
    id: o.id ?? "wife", kind: "woman", braid: true, prop, handLen: 0.51, headSize: 1, skin: SK, colours: c, hangOut: 0.2, neckR: 0.115, rings: ringsFor(prop, SHAPE.woman, { w: 1.02 }), waist: prop.hip + 0.42, skirtLen: 3.2,
    hang: { ...looseHang(1, { len: 2.5, side: "back" }), root: [0, -0.1, -0.24], back: [0, -0.18, -0.36], backPhi: 180, phi: [180, 180] }, hair: looseHair({ f: c.hair, d: c.hairD, l: c.hairL }, { n: 6, lw: 0.19, w0: 0.1, w1: 0.17, taper: 0.5 }),
    faces: feelings(B0, LIN_EXPR, SOFT, {}, 0.88),
    top: { c: ki, marks: (q) => shade(q.S, q.n, c.kimonoD, 0.45) + four(q.S, q.k, { rows: 3, cols: 9, i0: q.n * 0.46, i1: q.n * 0.82 }) + wrap(q, { h0: prop.shoulder - 0.44, w: 24, band: 9, c: c.collar, skin: SK, to: -34 }), over: (q) => obi(q, c, ob, prop) + (away(q) ? bow(q) : "") },
    skirt: { rings: skirtOf([[0, 0.4, 0.33], [0.14, 0.48, 0.4], [0.4, 0.49, 0.42], [0.7, 0.47, 0.41], [1, 0.5, 0.44]]), c: ki, back: (q) => (away(q) ? "" : bow(q)), marks: (q) => shadeLow(q.Q, q.m, c.kimonoD, 0.35) + four(q.Q, q.k, { rows: 7, cols: 9, i0: q.m * 0.08, i1: q.m * 0.72 }) + scatter(q.Q, q.k, { rows: 2, cols: 11, r: 0.12, i0: q.m * 0.82, i1: q.m * 0.9 }, "leaf", c.pat) + vline(q.Q, (v) => -20 + 14 * v, 0, q.m, INK, q.w * 0.85) + hline(q.Q, q.m * 0.975, c.collar, q.w * 1.6) },
    collar: (q) => ({ front: throat(q, { w: 24, up: 0.09, skin: SK }) }),
    arm: { widths: [0.2, 0.215, 0.235, 0.275], cloth: () => ki, cuff: 0, ...sleeves((q) => onSleeve([[0.3, 0.35], [0.6, -0.35], [0.95, 0.3], [1.3, -0.3], [1.55, 0.4]], "blossom4", 0.06, c.pat)(q) + armBandArt(onArm(q, q.fore), q, 1.88, 2.03, c.collar)) },
    foot: { w: 0.135, h: 0.18, ankle: 0.11, shaft: 0.11, up: 0.3, sole: "#8a5434", col: () => ({ f: "#f6ece0", d: "#b8a3a4" }) },
    head: (st, a) => { TM.mood(st.mood ?? DAY); const P = { ...pal, skin: TM.M.wskin, skinS: TM.M.wskinS, skinL: TM.M.wskinL }; RE.mood("door"); return inColours(RE, P, () => face({ ...a, restLids: 1, expr: SOFT, ...(st.face ?? {}), braid: { none: true }, t: st.t ?? 0, seed: 3, blink: st.face?.blink ?? 0 })); },
  });
}
// the wide sash: round the body from the waist to under the chest, woven diamonds
function obi(q, c, ob, prop) {
  const { S, cam, k, w, iOf } = q, i1 = iOf(prop.hip + 0.95), d = S.strip(-179.9, 179.9, 0, i1, 6), m = S.at(i1 / 2).mid, e = (i, z) => Array.from({ length: 25 }, (_, j) => { const f = m - 91 + 182 * j / 24, p = S.p3(f, i), v = sub(p, S.at(i).c), l = Math.hypot(...v) || 1; return cam.px(add(p, mul(v, z / l))); }), D = `M${[...e(-0.1, 0.045), ...e(i1, 0.045).reverse()].map((p) => `${f1(p[0])} ${f1(p[1])}`).join("L")}Z`; void d;
  return blob([D], ob, cam, scatter(S, k, { rows: 2, cols: 14, r: 0.062, i0: i1 * 0.27, i1: i1 * 0.73 }, "diamond", c.obiPat) + hline(S, i1 * 0.5, c.obiD, w * 0.9), { sh: 0.05, w: w * 0.95 });
}
void SKIRTS;
