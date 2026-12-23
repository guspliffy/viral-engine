// Movement base: LITTLE TOM (6, nightshirt) and GRANDMA (75) of The Dullahan. Kate has her own file.
//   makeLittleTom({ id, colours: { shirt, patch }, patch: false })      makeGran({ id, wear: "coat" (red, long) | "shawl" (grey dress, lilac shawl), colours })
import * as DU from "../../../legend-dul-look.mjs";
import { tomHead, granHead, TOM_EXPR, GRAN_EXPR, B0 } from "../../cast/dul-heads.mjs";
import { person, SHAPE, ringsFor, grow, skirtOf, roundCollar, standCollar, shawl, shawlArm, sleeveArt, armBandArt, taperLine, mixc, lerp, INK, f1 } from "../wardrobe.mjs";
import { KATE_PROP } from "./kate.mjs";
import { braidArt } from "../braid.mjs";

const SK = { f: "#f7bd8e", s: "#d98c66", l: "#ffd6a8" };
const hemLine = ({ Q, m, w }, c, v = 0.9) => { const l = Q.line(Array.from({ length: 37 }, (_, i) => [Q.at(m * v).mid - 88 + i * 176 / 36, m * v]), 0); return l ? taperLine(l, w * 0.6, { a: 0, b: 0, col: mixc(c, INK, 0.3) }) : ""; };
const folds = ({ Q, m }, c, at, op = 0.5, i0 = 0.25) => `<path d="${at.map((f) => Q.strip((v) => f + 1 - 4 * v, (v) => f + 2 + 6 * v, m * i0, m, 12, true)).join("")}" fill="${c}" opacity="${op}"/>`;

export function makeLittleTom(o = {}) {
  const c = { shirt: "#f3e0c2", shirtD: "#b8988e", patch: "#7c9ab4", ...(o.colours ?? {}) }, cl = { f: c.shirt, d: c.shirtD, l: c.shirt }, prop = { ...grow(KATE_PROP, 0.83), ua: 0.65, fa: 0.59, neck: 3.1, head: 3.83, H: 4.3 };
  return person({
    id: o.id ?? "ltom", kind: "child", prop, handLen: 0.42, headSize: 0.94, skin: SK, colours: c, hangOut: 0.24, neckR: 0.115, rings: ringsFor(prop, SHAPE.child, { w: 0.95, n: 14 }), waist: prop.hip + 0.5, skirtLen: 1.5, onePiece: true,
    faces: { B0, E: TOM_EXPR, calm: "calm", fear: ["scared", { name: "scared", open: 1.28, mo: 0.09, iris: 0.74, mr: 0.6, mw: 0.9 }], cry: [{ name: "tearful", open: 0.7, low: 0.24, mo: 0.014 }, { name: "tearful", open: 0.7, mo: 0.09, ms: -0.7, mw: 1.35, mr: 0.45, bi: 0.08, kn: 0.008 }], scream: [{ name: "scared", mo: 0.15, mw: 1.35, mr: 0.6, ms: -0.1, open: 1.24 }, { name: "scared", mo: 0.21, mw: 1.5, mr: 0.6, open: 1.34, bi: 0.066 }], lie: [{ name: "honest", ms: 0.34, bl: 0.95 }, { name: "calm", ms: 1.05, mw: 1.1, bi: 0.036, bl: 1 }], relief: [{ name: "relief", mo: 0.026, mr: 0.7, mw: 0.62, ms: 0.1 }, "relief"] },
    top: { c: cl, marks: ({ S, n, w, k }) => { const l = S.line(Array.from({ length: 6 }, (_, i) => [0, lerp(n * 0.42, n, i / 5)])); let s = l ? taperLine(l, w * 0.7, { a: 0.3, b: 0 }) : ""; for (const i of [0.55, 0.74, 0.92]) if (S.seen(5, n * i) > 0.2) { const p = S.pt(6, n * i); s += `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(0.026 * k)}" fill="${c.shirtD}" stroke="${INK}" stroke-width="${f1(w * 0.45)}"/>`; } return s; } },
    skirt: { rings: skirtOf([[0, 0.35, 0.29], [0.2, 0.4, 0.34], [0.45, 0.44, 0.38], [0.72, 0.48, 0.42], [1, 0.52, 0.46]], 15), c: cl, marks: (q) => folds(q, c.shirtD, [-140, -95, 95, 140, 55, -50, 8]) + hemLine(q, c.shirtD, 0.92) + (o.patch === false ? "" : patch(q, c.patch)) },
    collar: (q) => ({ front: roundCollar(q, { f: mixc(c.shirt, "#ffffff", 0.25), d: c.shirtD }, { y: -0.02 }) }),
    arm: { widths: [0.17, 0.165, 0.15, 0.135], cloth: () => cl, cuff: 0.08 },
    bareLegs: true, leg: { top: { h: prop.hip + 0.1, w: 0.3, d: 0.2 }, r: [0.15, 0.13, 0.1], hem: 0.86 }, legC: { f: SK.f, d: SK.s },
    foot: { w: 0.115, h: 0.16, ankle: 0.095, shaft: 0.095, up: 0.42, toes: true, col: () => ({ f: SK.f, d: SK.s }) },
    head: (st, a) => { DU.mood(st.mood ?? "room"); return tomHead({ ...a, expr: "calm", ...(st.face ?? {}), t: st.t ?? 0, seed: 4 }); },
  });
}
function patch({ Q, m, w, k }, col) { const d = Q.patch(18, 46, m * 0.5, m * 0.76, 4, 6); return d ? `<path d="${d}" fill="${col}" stroke="${INK}" stroke-width="${f1(w * 0.8)}" stroke-dasharray="${f1(0.055 * k)} ${f1(0.03 * k)}" stroke-linejoin="round"/>` : ""; }

// ---------- GRANDMA
export const GRAN_PROP = { H: 6.05, hip: 3.0, knee: 1.6, ankle: 0.25, shoulder: 4.55, neck: 4.76, head: 5.53, sw: 0.45, hw: 0.2, ua: 1.0, fa: 0.9, hand: 0.5, foot: 0.62, hunch: 3 };
export function makeGran(o = {}) {
  const coat = (o.wear ?? "coat") === "coat", c = { ...(coat ? { cloth: "#b03044", clothD: "#661a34", clothL: "#d6585a" } : { cloth: "#85829e", clothD: "#4e4a68", clothL: "#aca8bc" }), trim: "#f3dcb4", button: "#e0a040", shawl: "#b9b4cc", shawlD: "#6f6a8a", shawlPat: "#8d88a8", shoe: "#3a2a34", shoeD: "#1e151c", tie: "#e0a040", ...(o.colours ?? {}) };
  const cl = { f: c.cloth, d: c.clothD, l: c.cloth }, sh = { f: c.shawl, d: c.shawlD, l: c.shawl }, prop = { ...GRAN_PROP };
  // the coat's front: two cream edges with the line between them, one row of buttons
  const front = (X, i0, i1, k, w, btn) => { let s = ""; const L = (f) => X.line(Array.from({ length: 12 }, (_, i) => [f, lerp(i0, i1, i / 11)]), 0.02), a = L(-1), b = L(3.2); if (b) s += taperLine(b, 0.034 * k, { a: 0, b: 0, col: c.trim }); if (a) s += taperLine(a, w * 0.8, { a: 0, b: 0 }); for (const i of btn) if (X.seen(-9, i) > 0.2 && !X.folded(-9, i)) { const p = X.pt(-9, i); s += `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(0.044 * k)}" fill="${c.button}" stroke="${INK}" stroke-width="${f1(w * 0.6)}"/>`; } return s; };
  return person({
    id: o.id ?? "gran", kind: "elder", braid: true, prop, handLen: 0.52, headSize: 1, skin: SK, colours: c, hangOut: 0.18, neckR: 0.14, rings: ringsFor(prop, SHAPE.woman, { w: 1.02 }), waist: 3.3, skirtLen: 2.86, onePiece: coat, ...(coat ? {} : { belt: { c: cl, low: -0.05, high: 0.05, wide: 1.03 } }),
    hang: { root: [-0.3, -0.12, -0.18], back: [0, -0.3, -0.24], len: 1.42, r: 0.066, side: o.braid ?? "front" },
    hair: (st, cam, i) => braidArt(st, cam, { f: "#efe6d8", d: "#a89cb0", l: "#fffaf0", tie: { f: c.tie, d: "#8c5a2c", l: "#ffcf6a" } }, i),
    faces: { B0, E: GRAN_EXPR, calm: "calm", fear: [{ name: "hushFinger", open: 1.16, bi: 0.05, bo: -0.01, mo: 0.03, mw: 0.8, press: 0, iris: 0.86 }, { name: "hushFinger", open: 1.3, low: -0.1, bi: 0.06, mo: 0.07, mw: 0.9, press: 0, iris: 0.76 }], cry: [{ name: "tender", ms: -0.6, open: 0.6, bi: 0.06, bo: -0.03 }, { name: "tender", ms: -0.8, open: 0.6, bi: 0.07, bo: -0.034, mo: 0.06, mw: 1.15, kn: 0.012 }],
      scream: [{ name: "hushFinger", open: 1.22, mo: 0.13, mw: 1.25, mr: 0.5, press: 0, bi: 0.04, kn: 0.01, iris: 0.8 }, { name: "hushFinger", open: 1.34, mo: 0.18, mw: 1.4, mr: 0.5, press: 0, bi: 0.05, kn: 0.014, iris: 0.76 }], lie: [{ name: "firm", ms: 0.35, press: 0.2, kn: 0, bi: 0.01 }, { name: "warm", ms: 1.05, bi: 0.03 }], relief: [{ name: "farewell", ms: 0.2, mo: 0.026, mr: 0.6, mw: 0.7 }, { name: "farewell", open: 0.62 }] },
    top: { c: cl, marks: ({ S, n, k, w }) => (coat ? front(S, 0, n, k, w, [n * 0.3, n * 0.62, n * 0.9]) : "") + [58, -58].map((f) => { const l = S.line(Array.from({ length: 8 }, (_, i) => [f * (1 + 0.35 * (i / 7) ** 2), i / 7 * n * 0.8])); return l ? taperLine(l, w * 0.5, { col: mixc(c.clothD, INK, 0.3) }) : ""; }).join("") + ((l) => (l ? taperLine(l, w * 0.55, { col: mixc(c.clothD, INK, 0.3) }) : ""))(S.line(Array.from({ length: 8 }, (_, i) => [180, i / 7 * n * 0.92]))),
      over: coat ? ({ S, Q, k, w }) => { const L = (f) => { const a = Array.from({ length: 4 }, (_, i) => [f, 3 - i]).filter(([p, i]) => Q.seen(p, i) > 0.02).map(([p, i]) => Q.pt(p, i)), b = [0, 1, 2, 3].filter((i) => S.seen(f, i) > 0.02).map((i) => S.pt(f, i)), z = [...a, ...b]; return z.length > 5 ? z : null; }, a = L(-1), b = L(3.2); return (b ? taperLine(b, 0.034 * k, { a: 0, b: 0, col: c.trim }) : "") + (a ? taperLine(a, w * 0.8, { a: 0, b: 0 }) : ""); } : null },
    skirt: { rings: skirtOf([[0, 0.4, 0.32], [0.14, 0.47, 0.39], [0.38, 0.53, 0.45], [0.7, 0.6, 0.52], [1, 0.68, 0.6]]), c: cl, marks: (q) => folds(q, c.clothD, [-152, -118, 118, 152, 76, -74, 40, -44], 0.5, 0.12) + (coat ? front(q.Q, 0, q.m, q.k, q.w, [0.1, 0.26, 0.42, 0.58, 0.74].map((v) => v * q.m)) : hemLine(q, c.clothD, 0.93)) },
    collar: (q) => (coat ? standCollar(q, { f: c.cloth, d: c.clothD }, { h: 0.17, gap: 15 }) : { front: roundCollar(q, { f: c.cloth, d: c.clothD }) + shawl(q, { c: sh, pat: c.shawlPat, front: prop.hip + 0.62, side: prop.shoulder - 0.75, back: prop.hip + 0.6 }) }),
    arm: { widths: [0.195, 0.19, 0.16, 0.14], cloth: () => cl, cuff: coat ? 0 : 0.09, ...(coat ? sleeveArt((A, q) => armBandArt(A, q, 1.8, 1.86, c.trim)) : { over: shawlArm(sh, c.shawlPat, { to: 0.72, widths: [0.22, 0.24, 0.245, 0.25] }) }) },
    foot: { w: 0.15, h: 0.22, ankle: 0.12, shaft: 0.12, up: 0.3, sole: "#140e14", col: () => ({ f: c.shoe, d: c.shoeD }) },
    head: (st, a) => { DU.mood(st.mood ?? "room"); return granHead({ ...a, expr: "calm", ...(st.face ?? {}), hair: { none: true }, t: st.t ?? 0, seed: 5 }); },
  });
}
