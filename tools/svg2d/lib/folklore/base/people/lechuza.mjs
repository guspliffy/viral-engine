// Movement base: LUZ (eleven, white gown with red stitching, one plait with a marigold bow) and GRANDMA (grey bun, rust shawl, green dress, rope belt) of La Lechuza.   makeLuz({ id, colours })      makeLechuzaGran({ id, colours, shawl: false })
import * as LZ from "../../../legend-lz-look.mjs";
import { luzHead, EXPR as LUZ_EXPR, B0 } from "../../cast/lz-luz-head.mjs";
import { gmaHead, GMA_EXPR, B0 as G0 } from "../../cast/lz-gma.mjs";
import { person, SHAPE, ringsFor, skirtOf, roundCollar, shawl, shawlArm, throat, vNeck, mixc, INK, f1, taperLine } from "../wardrobe.mjs";
import { shade, shadeLow, folds, hline, vline, scatter, onSleeve, sleeves, feelings, skinFrom, colour, onePlait, hairFrom, SHAPES, MOTIF } from "../garments.mjs";
import { KATE_PROP } from "./kate.mjs";
import { GRAN_PROP } from "./dullahan.mjs";
import { braidArt } from "../braid.mjs";
const DAY = "home";
export function makeLuz(o = {}) {
  const c = { gown: "#f3e6d2", gownD: "#b9a0a0", stitch: "#c23a34", stitch2: "#e09a3c", tie: "#eda52e", ...(o.colours ?? {}) }, cl = colour(c.gown, c.gownD), prop = { ...KATE_PROP }, SK = skinFrom(LZ, DAY), HA = hairFrom(LZ, DAY, c.tie);
  return person({
    id: o.id ?? "luz", kind: "child", braid: true, prop, handLen: 0.47, headSize: 0.98, skin: SK, colours: c, hangOut: 0.27, neckR: 0.12, rings: ringsFor(prop, SHAPES.dress, { w: 0.96, n: 15 }), waist: prop.hip + 0.46, skirtLen: 2.12, onePiece: true,
    hang: onePlait(1, { len: 1.36, r: 0.115 }), hair: (st, cam, i) => braidArt(st, cam, HA, i),
    faces: feelings(B0, LUZ_EXPR, "calm", {}, 1),
    top: { c: cl, marks: (q) => shade(q.S, q.n, c.gownD, 0.4) + hline(q.S, q.n * 0.6, c.stitch, q.w * 0.5) + scatter(q.S, q.k, { rows: 1, cols: 15, r: 0.045, i0: q.n * 0.69 }, "cross", c.stitch) + scatter(q.S, q.k, { rows: 1, cols: 15, r: 0.03, i0: q.n * 0.78, turn: 0.5 }, "blossom", c.stitch2) },
    skirt: { rings: 0 || skirtOf([[0, 0.42, 0.34], [0.2, 0.46, 0.4], [0.45, 0.51, 0.45], [0.72, 0.57, 0.51], [1, 0.63, 0.57]]), c: cl, marks: (q) => shadeLow(q.Q, q.m, c.gownD, 0.3) + folds(q.Q, q.m, c.gownD, [-150, 150, 72, -74, 30, -34], 0.55, 0.3) + scatter(q.Q, q.k, { rows: 1, cols: 18, r: 0.05, i0: q.m * 0.91 }, "cross", c.stitch) + hline(q.Q, q.m * 0.86, c.stitch, q.w * 0.5) + hline(q.Q, q.m * 0.955, c.stitch, q.w * 0.5) },
    seamArt: (q, X) => shadeLow(X, X.n, c.gownD, 0.4),
    collar: (q) => ({ front: roundCollar(q, { f: mixc(c.gown, c.stitch, 0.25), d: c.gownD }, { y: -0.03, h: 0.0 }) }),
    arm: { widths: [0.18, 0.185, 0.18, 0.185], cloth: () => cl, cuff: 0.07, ...sleeves(onSleeve([[1.66, -0.62], [1.66, -0.2], [1.66, 0.22], [1.66, 0.64]], "cross", 0.036, c.stitch)) },
    foot: { w: 0.12, h: 0.165, ankle: 0.098, shaft: 0.098, up: 0.42, toes: true, col: () => ({ f: SK.f, d: SK.s }) },
    head: (st, a) => { LZ.mood(st.mood ?? DAY); return luzHead({ ...a, expr: "calm", ...(st.face ?? {}), plait: false, t: st.t ?? 0, seed: 2, blink: st.face?.blink ?? 0 }); },
  });
}
const gmaWords = ({ open, iris, bi, ...e }) => ({ ...e, bi: bi * 0.8, bm: bi * 0.3, ...(open !== undefined ? { eo: open * 0.94 } : {}), ...(iris ? { ir: iris } : {}), fold: 0.8 });
export function makeLechuzaGran(o = {}) {
  const c = { dress: "#2a6a54", dressD: "#173f3e", shawl: "#b04a34", shawlD: "#6c2a34", shawlPat: "#e8a04e", rope: "#e6d6b4", ropeD: "#a68f74", shoe: "#6a4030", shoeD: "#3c241e", ...(o.colours ?? {}) }, dr = colour(c.dress, c.dressD), sh = colour(c.shawl, c.shawlD), prop = { ...GRAN_PROP }, SK = skinFrom(LZ, DAY, "gskin"), on = o.shawl !== false;
  const ropeEnds = (q) => { const { Q, k, w, m } = q; let s = ""; for (const [f, e] of [[16, 0.42], [26, 0.33]]) { if (Q.seen(f, 1) < 0.15) continue; const L = Array.from({ length: 6 }, (_, i) => Q.pt(f + Math.sin(i) * 1.2, m * e * i / 5)); s += taperLine(L, 0.085 * k + w * 1.4, { a: 0, b: 0 }) + taperLine(L, 0.085 * k, { a: 0, b: 0, col: c.rope }) + L.slice(1, 5).map((p) => `<path d="M${f1(p[0] - 0.035 * k)} ${f1(p[1] + 0.025 * k)}l${f1(0.07 * k)} ${f1(-0.05 * k)}" stroke="${c.ropeD}" stroke-width="${f1(w * 0.6)}"/>`).join(""); } return s; };
  return person({
    id: o.id ?? "lechuzagran", kind: "elder", prop, handLen: 0.52, headSize: 1, skin: SK, colours: c, hangOut: 0.2, neckR: 0.14, rings: ringsFor(prop, SHAPE.woman, { w: 1.06 }), waist: 3.3, skirtLen: 2.95,
    faces: feelings(G0, GMA_EXPR, "calm", { cry: [{ arc: -1 }, { arc: -1 }] }, 0.9, gmaWords),
    top: { c: dr, marks: (q) => shade(q.S, q.n, c.dressD, 0.45) + vNeck(q, { h0: prop.shoulder - 0.12, w: 30, skin: SK }) },
    belt: { c: colour(c.rope, c.ropeD), low: -0.05, high: 0.06, wide: 1.06, art: ({ S, w, T, k }) => { void T; let d = ""; for (let f = -175; f < 180; f += 14) if (S.seen(f, 0) > 0.15) { const p = S.pt(f, 0), v = S.seen(f, 0); d += `M${f1(p[0] - 0.045 * k * v)} ${f1(p[1] + 0.045 * k)}l${f1(0.09 * k * v)} ${f1(-0.09 * k)}`; } return `<path d="${d}" stroke="${c.ropeD}" stroke-width="${f1(w * 0.7)}" fill="none"/>`; } },
    skirt: { rings: skirtOf([[0, 0.4, 0.33], [0.12, 0.49, 0.41], [0.38, 0.57, 0.49], [0.7, 0.66, 0.58], [1, 0.76, 0.68]]), c: dr, marks: (q) => folds(q.Q, q.m, c.dressD, undefined, 0.6, 0.12) + ropeEnds(q) },
    collar: (q) => ({ front: throat(q, { w: 30, skin: SK }) + (on ? shawl(q, { c: sh, pat: c.shawlPat, front: prop.hip + 0.72, side: prop.shoulder - 0.8, back: prop.hip + 0.5 }) : "") }),
    arm: { widths: [0.2, 0.195, 0.17, 0.15], cloth: () => dr, cuff: 0.09, over: on ? shawlArm(sh, c.shawlPat, { to: 0.76, widths: [0.225, 0.245, 0.25, 0.255] }) : null },
    foot: { w: 0.14, h: 0.19, ankle: 0.11, shaft: 0.11, up: 0.3, sole: "#1c1014", col: () => ({ f: c.shoe, d: c.shoeD }) },
    head: (st, a) => { LZ.mood(st.mood ?? DAY); return gmaHead({ ...a, expr: "calm", ...(st.face ?? {}), t: st.t ?? 0, seed: 5, blink: st.face?.blink ?? 0 }); },
  });
}
void MOTIF; void vline; void INK;
