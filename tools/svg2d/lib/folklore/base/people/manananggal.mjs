// Movement base: MATEO (twenty, open cream shirt, yellow trousers) and NANAY (his mother: grey bun, purple blouse with leaves, woven red skirt) of the Manananggal.
//   makeMateo({ id, colours })      makeNanay({ id, colours })
import * as MN from "../../../legend-mnn-look.mjs";
import { mateoHead, nanayHead, MATEO_EXPR, NANAY_EXPR, B0 } from "../../cast/mnn-heads.mjs";
import { person, SHAPE, ringsFor, skirtOf, shirtCollar, vNeck, throat, mixc, INK, onArm } from "../wardrobe.mjs";
import { shade, shadeLow, vline, hline, buttons, scatter, plaid, folds, feelings, trousers, skinFrom, colour, SKIRTS, MOTIF } from "../garments.mjs";
import { TOM_PROP } from "./grave.mjs";
import { GRAN_PROP } from "./dullahan.mjs";
const DAY = "lamp";
export function makeMateo(o = {}) {
  const c = { shirt: "#f0d8b4", shirtD: "#b98f86", trousers: "#e2a42e", trousersD: "#a96a28", button: "#8a6a5a", ...(o.colours ?? {}) }, sh = colour(c.shirt, c.shirtD), prop = { ...TOM_PROP, H: 6.4 }, SK = skinFrom(MN, DAY), li = mixc(c.shirtD, INK, 0.35);
  return person({
    id: o.id ?? "mateo", kind: "man", prop, handLen: 0.53, headSize: 0.99, skin: SK, colours: c, hangOut: 0.15, neckR: 0.15, rings: ringsFor(prop, SHAPE.man, { w: 0.93 }), waist: prop.hip + 0.3, skirtLen: 0.62, onePiece: true,
    faces: feelings(B0, MATEO_EXPR, "calm", {}, 0.95),
    top: { c: sh, marks: (q) => shade(q.S, q.n, c.shirtD, 0.45) + vline(q.S, 0, 0, q.iOf(prop.shoulder - 0.3), li, q.w * 0.7) + buttons(q, q.S, 5, [0.1, 0.3, 0.5].map((v) => v * q.n), c.button, 0.022) + vNeck(q, { h0: prop.shoulder - 0.36, w: 24, skin: SK }) },
    skirt: { rings: skirtOf([[0, 0.455, 0.345], [0.5, 0.48, 0.37], [1, 0.5, 0.385]], 12), c: sh, marks: (q) => shadeLow(q.Q, q.m, c.shirtD, 0.4) + vline(q.Q, 0, 0, q.m, li, q.w * 0.7) + hline(q.Q, q.m * 0.86, li, q.w * 0.4) },
    seamArt: (q, X) => shadeLow(X, X.n, c.shirtD, 0.45) + vline(X, 0, 0, X.n, li, q.w * 0.7),
    collar: (q) => shirtCollar(q, sh, SK, 0.84),
    arm: { widths: [0.13, 0.15, 0.135, 0.105], cloth: () => ({ f: SK.f, d: SK.s, l: SK.l }), cuff: 0, over: { to: 1.0, widths: [0.215, 0.215, 0.215, 0.225], cloth: () => sh, cuff: 0.16 } },
    leg: trousers(prop, { up: 0.1, w: 0.42, d: 0.31, r: [0.26, 0.205, 0.175], hem: 0.84 }), legC: { f: c.trousers, d: c.trousersD },
    foot: { w: 0.15, h: 0.2, ankle: 0.115, shaft: 0.115, up: 0.42, toes: true, col: () => ({ f: SK.f, d: SK.s }) },
    head: (st, a) => { MN.mood(st.mood ?? DAY); return mateoHead({ ...a, expr: "calm", ...(st.face ?? {}), t: st.t ?? 0, seed: 2, blink: st.face?.blink ?? 0 }); },
  });
}
export function makeNanay(o = {}) {
  const c = { blouse: "#3b3772", blouseD: "#241f4a", leaf: "#f0dcc0", skirt: "#81343f", skirtD: "#51212f", weave: "#b9655c", mark: "#d99a7c", ...(o.colours ?? {}) }, bl = colour(c.blouse, c.blouseD), prop = { ...GRAN_PROP }, SK = skinFrom(MN, DAY);
  const row = (q, a, n = 5) => { const A = onArm(q); return Array.from({ length: n }, (_, i) => A(a, -0.8 + 1.6 * i / (n - 1))).filter(Boolean).map((e) => MOTIF.dot(e.p, 0.02 * q.k, 1)).join(""); };
  return person({
    id: o.id ?? "nanay", kind: "elder", prop, handLen: 0.51, headSize: 0.98, skin: SK, colours: c, hangOut: 0.21, neckR: 0.135, rings: ringsFor(prop, [[0.02, 0.46, 0.38], [0.16, 0.44, 0.36], ...SHAPE.woman.slice(1)], { w: 1.03 }), waist: prop.hip + 0.36, skirtLen: 2.85,
    faces: feelings(B0, NANAY_EXPR, "calm", { fear: [{ kn: 0.012, wr: 0.7 }, { kn: 0.016, wr: 0.9 }], cry: [{ wr: 0.8, bag: 0.6 }, { wr: 0.9, bag: 0.8 }], scream: [{ kn: 0.02, wr: 0.9, te: 0.6 }, { kn: 0.022, wr: 1, te: 1 }] }, 0.9),
    top: { c: bl, marks: (q) => shade(q.S, q.n, c.blouseD, 0.55) + hline(q.S, q.n * 0.06, c.leaf, q.w * 0.7) + scatter(q.S, q.k, { rows: 1, cols: 6, r: 0.075, i0: q.n * 0.58, turn: 0.5 }, "leaf", c.leaf) + vNeck(q, { h0: prop.shoulder - 0.2, w: 40, pow: 0.45, skin: SK, band: 11, c: c.blouse, dots: c.leaf }) },
    skirt: { rings: skirtOf(SKIRTS.narrow), c: colour(c.skirt, c.skirtD), marks: (q) => plaid(q, q.Q, 0, q.m * 0.96, { cols: 14, rows: 8, c: c.weave, mark: c.mark, op: 0.75 }) + shadeLow(q.Q, q.m, c.skirtD, 0.4) + folds(q.Q, q.m, c.skirtD, [34, -30, 150, -150], 0.5, 0.3) + hline(q.Q, q.m * 0.96, c.leaf, q.w * 0.5) },
    collar: (q) => ({ front: throat(q, { w: 40, up: 0.07, skin: SK }) }),
    arm: { widths: [0.125, 0.12, 0.115, 0.095], cloth: () => ({ f: SK.f, d: SK.s, l: SK.l }), cuff: 0, over: { to: 0.86, widths: [0.215, 0.25, 0.255, 0.225], cloth: () => bl, cuff: 0.0, inside: (q) => { const A = onArm(q), e = A(0.52, 0), z = [A(0.76, -1.2), A(0.76, 1.2)]; return (e ? `<path d="${MOTIF.leaf(e.p, 0.07 * q.k, 1)}" fill="${c.leaf}"/>` : "") + `<path d="${row(q, 0.7)}" fill="${c.leaf}"/>` + (z.every(Boolean) ? `<path d="M${z.map((r) => r.p.map((v) => v.toFixed(1)).join(" ")).join("L")}" stroke="${c.leaf}" stroke-width="${(0.022 * q.k).toFixed(1)}"/>` : ""); } } },
    foot: { w: 0.135, h: 0.18, ankle: 0.105, shaft: 0.105, up: 0.42, toes: true, col: () => ({ f: SK.f, d: SK.s }) },
    head: (st, a) => { MN.mood(st.mood ?? DAY); return nanayHead({ ...a, expr: "calm", ...(st.face ?? {}), t: st.t ?? 0, seed: 4, blink: st.face?.blink ?? 0 }); },
  });
}
