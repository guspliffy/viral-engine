// Movement base: GUDRUN (red hair in two plaits, blue Icelandic dress, red coat with white fur) and HER SISTER (nine, dark plaits, cream dress, woven shawl) of the Deacon of Dark River.
//   makeGudrun({ id, colours, coat: false })      makeSister({ id, colours, shawl: false })
import * as DR from "../../../legend-dr-look.mjs";
import { gudrunHead, sisterHead, GUDRUN_EXPR, SISTER_EXPR, B0 } from "../../cast/dr-heads.mjs";
import { person, SHAPE, ringsFor, skirtOf, roundCollar, shawl, shawlArm, mixc, INK } from "../wardrobe.mjs";
import { shade, shadeLow, folds, hline, vline, band, scatter, zigzag, jacket, openSkirt, furHem, cape, rollCollar, feelings, skinFrom, colour, twoPlaits, hairFrom, SHAPES } from "../garments.mjs";
import { armBandArt, onArm } from "../wardrobe.mjs";
import { KATE_PROP } from "./kate.mjs";
import { MAMA_PROP } from "./kuntilanak.mjs";
import { braidArt } from "../braid.mjs";
const DAY = "lamp", words = (e) => ({ ...e, bk: 0.3, ba: (e.bi ?? 0) * 0.4 });
const CALM = { open: 0.98, ms: 0.35, mw: 0.9, bl: 0.6 };
const OVER = { cry: [{ tear: 0.3, trem: 0.6 }, { tear: 0.3, trem: 1 }] };
export function makeGudrun(o = {}) {
  const on = o.coat !== false, c = { dress: "#2f4c80", dressD: "#1e3058", pat: "#f6e0b4", coat: "#d23a2a", coatD: "#962420", coatPat: "#f8b87c", fur: "#f8e4bc", furD: "#c0a080", silver: "#dccfb4", silverD: "#8e7c70", shoe: "#4a3034", shoeD: "#291d1b", tie: "#e0a23c", ...(o.colours ?? {}) };
  const dr = colour(c.dress, c.dressD), co = colour(c.coat, c.coatD), fur = colour(c.fur, c.furD), prop = { ...MAMA_PROP }, SK = skinFrom(DR, DAY), HA = hairFrom(DR, DAY, c.tie, "hair", "hairD"), z = on ? 1.08 : 1;
  const yoke = (q) => zigzag(q.S, q.n * 0.7, q.n * 0.03, 15, c.pat, q.w * 0.9) + scatter(q.S, q.k, { rows: 1, cols: 20, r: 0.02, i0: q.n * 0.63 }, "dot", c.pat) + zigzag(q.S, q.n * 0.83, q.n * 0.025, 13, c.pat, q.w * 0.8);
  const hem = (q) => zigzag(q.Q, q.m * 0.9, q.m * 0.018, 22, c.pat, q.w * 0.9) + scatter(q.Q, q.k, { rows: 1, cols: 26, r: 0.022, i0: q.m * 0.85 }, "dot", c.pat);
  const zig = (q) => { const A = onArm(q), L = Array.from({ length: 7 }, (_, i) => A(1.62 + (i % 2 ? 0.05 : -0.05), -0.95 + i * 0.317)); return L.every(Boolean) ? `<path d="M${L.map((e) => e.p.map((v) => v.toFixed(1)).join(" ")).join("L")}" stroke="${on ? c.coatPat : c.pat}" stroke-width="${(q.k * 0.024).toFixed(1)}" fill="none" stroke-linejoin="round"/>` : ""; };
  const skirtRings = skirtOf([[0, 0.4 * z, 0.33 * z], [0.14, 0.49 * z, 0.41 * z], [0.4, 0.57 * z, 0.49 * z], [0.7, 0.66 * z, 0.58 * z], [1, 0.75 * z, 0.67 * z]]), e = (v) => 15 + 5 * v;
  return person({
    id: o.id ?? "gudrun", kind: "woman", braid: true, prop, handLen: 0.53, headSize: 1, skin: SK, colours: c, hangOut: on ? 0.23 : 0.19, neckR: 0.125, rings: ringsFor(prop, SHAPE.woman, { w: z }), waist: prop.hip + 0.42, skirtLen: 2.95, onePiece: on,
    hang: twoPlaits({ len: 1.75, r: 0.1, x: 0.34 }), hair: (st, cam, i) => braidArt(st, cam, HA, i),
    faces: feelings(B0, GUDRUN_EXPR, CALM, OVER, 0.95, words),
    top: on ? { c: co, marks: (q) => shade(q.S, q.n, c.coatD, 0.45) + jacket(q, { e: (v) => 15 + 7 * v, inner: { f: c.dress, d: c.dressD }, edge: { c: c.fur, w: 9 } }) } : { c: dr, marks: (q) => shade(q.S, q.n, c.dressD, 0.5) + yoke(q) },
    skirt: on ? { rings: skirtRings, c: co, marks: (q) => shadeLow(q.Q, q.m, c.coatD, 0.35) + folds(q.Q, q.m, c.coatD, [-150, -115, 115, 150, 72, -72], 0.6, 0.1) + zigzag(q.Q, q.m * 0.8, q.m * 0.022, 20, c.coatPat, q.w) + scatter(q.Q, q.k, { rows: 1, cols: 26, r: 0.024, i0: q.m * 0.73 }, "dot", c.coatPat) + openSkirt(q, e, { f: c.dress, d: c.dressD }, { c: c.fur, w: 7 }), over: (q) => furHem(q, fur) }
      : { rings: skirtRings, c: dr, marks: (q) => shadeLow(q.Q, q.m, c.dressD, 0.4) + folds(q.Q, q.m, c.dressD, undefined, 0.6, 0.08) + hem(q) },
    seamArt: on ? (q, X) => shadeLow(X, X.n, c.coatD, 0.4) + openSkirt({ ...q, Q: X, m: X.n }, () => 15, { f: c.dress, d: c.dressD }, { c: c.fur, w: 8 }) : null,
    belt: on ? null : { c: colour("#2a2134", "#171422"), low: -0.05, high: 0.07, wide: 1.06, art: ({ S, w, k }) => [-13, 13].map((f) => { if (S.seen(f, 0) < 0.2) return ""; const p = S.pt(f, 0.05); return `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${(0.07 * k).toFixed(1)}" fill="${c.silver}" stroke="${INK}" stroke-width="${(w * 0.8).toFixed(1)}"/><circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${(0.03 * k).toFixed(1)}" fill="${c.silverD}"/>`; }).join("") },
    collar: (q) => ({ front: rollCollar(q, dr, { h: 0.09 }) + (on ? cape(q, fur, { low: (a) => prop.shoulder + (a < 90 ? 0.0 : 0.0) - 0.02, out: 0.1, top: 0.35, gap: 12, bumps: 0.075, fur: true, sh: 0.05 }) : "") }),
    arm: { widths: on ? [0.215, 0.215, 0.2, 0.21] : [0.19, 0.18, 0.16, 0.14], cloth: () => (on ? co : dr), cuff: on ? 0.17 : 0.08, inside: (q) => zig(q) + (on ? furCuff(q, c) : ""), foreInside: (q) => zig({ ...q, fore: true }) + (on ? furCuff(q, c) : "") },
    foot: { w: 0.14, h: 0.2, ankle: 0.11, shaft: 0.115, up: 0.3, sole: "#1c1014", col: () => ({ f: c.shoe, d: c.shoeD }) },
    head: (st, a) => { DR.mood(st.mood ?? DAY); return gudrunHead({ ...a, expr: CALM, ...(st.face ?? {}), plaits: false, t: st.t ?? 0, seed: 2, blink: st.face?.blink ?? 0 }); },
  });
}
const furCuff = (q, c) => armBandArt(onArm(q), q, 1.8, 2.02, c.fur);
export function makeSister(o = {}) {
  const on = o.shawl !== false, c = { dress: "#efe0c0", dressD: "#b59a88", shawl: "#96806f", shawlD: "#60504e", pat: "#f0dcb0", tie: "#e0a23c", ...(o.colours ?? {}) }, cl = colour(c.dress, c.dressD), sh = colour(c.shawl, c.shawlD), prop = { ...KATE_PROP }, SK = skinFrom(DR, DAY), HA = hairFrom(DR, DAY, c.tie, "shair", "shairD");
  return person({
    id: o.id ?? "sister", kind: "child", braid: true, prop, handLen: 0.46, headSize: 0.99, skin: SK, colours: c, hangOut: 0.26, neckR: 0.12, rings: ringsFor(prop, SHAPES.dress, { w: 0.95, n: 15 }), waist: prop.hip + 0.46, skirtLen: 2.1, onePiece: true,
    hang: twoPlaits({ len: 1.12, r: 0.09 }), hair: (st, cam, i) => braidArt(st, cam, HA, i),
    faces: feelings(B0, SISTER_EXPR, "calm", OVER, 0.9, words),
    top: { c: cl, marks: (q) => shade(q.S, q.n, c.dressD, 0.4) },
    skirt: { rings: skirtOf([[0, 0.41, 0.34], [0.2, 0.46, 0.4], [0.45, 0.51, 0.45], [0.72, 0.58, 0.52], [1, 0.64, 0.58]]), c: cl, marks: (q) => shadeLow(q.Q, q.m, c.dressD, 0.35) + folds(q.Q, q.m, c.dressD, [-150, 150, 74, -76, 32, -36], 0.55, 0.2) + hline(q.Q, q.m * 0.92, mixc(c.dressD, INK, 0.25), q.w * 0.5) },
    seamArt: (q, X) => shadeLow(X, X.n, c.dressD, 0.4),
    collar: (q) => ({ front: roundCollar(q, cl, { y: -0.02, h: 0.02 }) + (on ? shawl(q, { c: sh, pat: c.pat, zigzag: true, front: prop.hip + 0.5, side: prop.shoulder - 0.62, back: prop.hip + 0.34 }) : "") }),
    arm: { widths: [0.17, 0.165, 0.15, 0.145], cloth: () => cl, cuff: 0.08, over: on ? shawlArm(sh, c.pat, { to: 0.72, widths: [0.195, 0.21, 0.215, 0.22] }) : null },
    foot: { w: 0.12, h: 0.165, ankle: 0.098, shaft: 0.098, up: 0.42, toes: true, col: () => ({ f: SK.f, d: SK.s }) },
    head: (st, a) => { DR.mood(st.mood ?? DAY); return sisterHead({ ...a, expr: "calm", ...(st.face ?? {}), plaits: false, t: st.t ?? 0, seed: 3, blink: st.face?.blink ?? 0 }); },
  });
}
void band; void vline;
