// Movement base: THE HUSBAND of Izanami (32, cream tunic with leaves, blue sash, green beads, wreath and comb).   makeHusband({ id, colours, vine: false, comb: null, beads: false })
import * as IZ from "../../../legend-iz-look.mjs";
import { himHead, HIM_EXPR, NEU } from "../../cast/iz-him.mjs";
import { person, SHAPE, ringsFor, skirtOf, vNeck, throat, sprig, sleeveArt, armBandArt, taperLine, mixc, lerp, INK, f1, blob } from "../wardrobe.mjs";

const SK = { f: "#f2b484", s: "#c98660", l: "#fcd0a0" };
export const HUSBAND_PROP = { H: 6.35, hip: 3.18, knee: 1.7, ankle: 0.24, shoulder: 4.86, neck: 5.08, head: 5.86, sw: 0.52, hw: 0.23, ua: 1.09, fa: 0.97, hand: 0.55, foot: 0.68, hunch: 0 };
export function makeHusband(o = {}) {
  const c = { tunic: "#f4e4c0", tunicD: "#c0a478", pat: "#b08444", sash: "#3a3a90", sashD: "#222258", pants: "#dcc49c", pantsD: "#a48662", bead: "#2c9468", beadD: "#1c5c4c", beadL: "#90e0b4", cord: "#e0302c", tie: "#8c6a44", ...(o.colours ?? {}) }, tu = { f: c.tunic, d: c.tunicD, l: c.tunic }, sash = { f: c.sash, d: c.sashD, l: c.sash }, prop = { ...HUSBAND_PROP };
  const dots = (X, i, k, step = 15) => { let s = ""; for (let f = -180; f < 180; f += step) if (X.seen(f, i) > 0.15 && !X.folded(f, i)) { const p = X.pt(f, i); s += `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(0.02 * k)}" fill="${c.pat}"/>`; } return s; };
  const twig = (X, f, a, b, k, n = 4, l = 0.125) => sprig((u) => { const p = f + 4 * Math.sin(u * 3), i = lerp(a, b, u); return X.seen(p, i) > 0.2 && !X.folded(p, i) ? X.pt(p, i) : null; }, { n, l: l * k, c: c.pat });
  return person({
    id: o.id ?? "husband", kind: "man", prop, handLen: 0.55, headSize: 1.02, skin: SK, colours: c, hangOut: 0.17, neckR: 0.165, rings: ringsFor(prop, SHAPE.man, { w: 0.98 }), waist: prop.hip + 0.32, skirtLen: 1.42,
    faces: { B0: NEU, E: HIM_EXPR, calm: "neutral", fear: ["dread", { name: "scared", op: 0.5, brim: 0.6 }], cry: [{ name: "torn", lid: 0.5, brim: 1 }, { name: "shame", op: 0.42, wd: 1, lid: 0.4, brim: 1, tr: 0, bi: 0.1 }], scream: [{ name: "recoil", op: 1.05, brim: 0.3, te: 0.25, wd: 0.66, sm: -0.05, bi: 0.06 }, { name: "recoil", op: 1.4, te: 0.25, wd: 0.72, sm: -0.055, bi: 0.07, fur: 0.5, lid: 1.42 }], lie: [{ name: "listen", te: 0, op: 0, sm: 0.018 }, { name: "smile", lid: 1.02, bi: 0.036, op: 0.12 }], relief: [{ name: "sniffed", op: 0.2, sm: 0.004, lid: 0.7 }, { name: "sink", lid: 0.8 }] },
    top: { c: tu, marks: (q) => {
      const { S, n, iOf, k, w } = q; let s = `<path d="${S.patch(66, 120, 0, n * 0.75, 6)}${S.patch(-120, -66, 0, n * 0.75, 6)}" fill="${c.tunicD}" opacity=".45"/>`; const l = S.line(Array.from({ length: 6 }, (_, i) => [0, lerp(0, iOf(prop.shoulder - 0.62), i / 5)])); if (l) s += taperLine(l, w * 0.65, { a: 0, b: 0 });
      return s + [40, -40, 152, -152].map((f) => twig(S, f, n * 0.1, n * 0.66, k)).join("") + vNeck(q, { h0: prop.shoulder - 0.62, w: 40, skin: SK, band: 13, c: mixc(c.tunic, "#ffffff", 0.35), dots: c.pat }); },
      over: o.beads === false ? null : (q) => beads(q, c, prop) },
    belt: { c: sash, low: -0.1, high: 0.11, wide: 1.06, art: (q) => { const { S, k, w } = q; if (S.seen(20, 0.2) < 0.2) return ""; const p = S.pt(20, 0.1), r = 0.1 * k, v = Math.max(0.5, S.seen(20, 0.2)); return blob([`M${[[-1, -0.8], [0.9, -0.95], [1.1, 0.75], [-0.85, 1]].map(([x, y]) => `${f1(p[0] + x * r * v)} ${f1(p[1] + y * r)}`).join("L")}Z`], sash, q.cam, "", { sh: 0.02, w: w * 0.8 }); } },
    skirt: { rings: skirtOf([[0, 0.5, 0.37], [0.25, 0.52, 0.42], [0.55, 0.56, 0.45], [1, 0.62, 0.5]], 12), c: tu, marks: ({ Q, m, k, w }) => { const l = Q.line(Array.from({ length: 37 }, (_, i) => [Q.at(m * 0.82).mid - 88 + i * 176 / 36, m * 0.82]), 0), v = (f, i) => Q.seen(f, i) > 0.1; void v; return dots(Q, m * 0.91, k) + (l ? taperLine(l, w * 0.5, { a: 0, b: 0, col: c.pat }) : "") + [-58, 62, 130, -130, 180].map((f) => twig(Q, f, m * 0.72, m * 0.12, k, 3)).join("") + [[14, 25, 0.98], [24, 35, 0.8]].map(([a, b, e]) => ((d) => (d ? `<path d="${d}" fill="${c.sash}" stroke="${INK}" stroke-width="${f1(w)}" stroke-linejoin="round"/>` : ""))(Q.patch(a, b, 0, m * e, 8, 4))).join(""); } },
    leg: { top: { h: prop.hip + 0.3, w: 0.48, d: 0.36 }, r: [0.29, 0.25, 0.2], hem: 0.74 }, legC: { f: c.pants, d: c.pantsD },
    legOver: ({ G, cam, w, k, s, J, a }) => { void s; void J; void a; const r = G.at(G.n * 0.83), E = [0.96, 1].map((v, i) => { const q = G.at(G.n * (0.8 + i * 0.045)); return { ...q, a: q.a.map((x) => x * v), b: q.b.map((x) => x * v) }; }); void r; return blob([hullOf(E, cam)], { f: c.tie, d: mixc(c.tie, INK, 0.4) }, cam, "", { sh: 0.02, w: w * 0.7 }); void k; },
    collar: (q) => ({ front: throat(q, { w: 40, skin: SK }) }),
    arm: { widths: [0.225, 0.215, 0.19, 0.18], cloth: () => tu, cuff: 0.17, ...sleeveArt((A, q) => sprig((u) => A(lerp(0.9, 0.3, u), 0)?.p ?? null, { n: 3, l: 0.12 * q.k, c: c.pat }) + sprig((u) => A(lerp(1.62, 1.12, u), 0)?.p ?? null, { n: 3, l: 0.115 * q.k, c: c.pat }) + [-0.7, -0.35, 0, 0.35, 0.7].map((v) => A(1.9, v)).filter(Boolean).map((r) => `<circle cx="${f1(r.p[0])}" cy="${f1(r.p[1])}" r="${f1(0.018 * q.k)}" fill="${c.pat}"/>`).join("") + (q.S === "R" ? armBandArt(A, q, 1.945, 2, c.cord) : "")) },
    foot: { w: 0.15, h: 0.2, ankle: 0.125, shaft: 0.13, up: 0.62, toes: true, col: () => ({ f: SK.f, d: SK.s }) },
    head: (st, a) => { IZ.mood(st.mood ?? "day"); return himHead({ ...a, expr: "neutral", ...(st.face ?? {}), t: st.t ?? 0, seed: 8, noBlink: true, light: { kind: "day" }, vine: o.vine, comb: o.comb === null ? null : { side: "his left", ...(o.comb ?? {}) } }); },
  });
}
import { ringPts, chainHulls } from "../wardrobe.mjs";
const hullOf = (E, cam) => chainHulls(E.map((r) => ringPts(r, cam)))[0];
// the green beads: round ones and comma-shaped ones on a string over the chest
function beads(q, c, prop) {
  const { S, iOf, k, w } = q; let s = "", pts = []; for (let j = -4; j <= 4; j++) { const f = j * 13.5, h = prop.shoulder + 0.16 - 0.62 * Math.cos((j / 4.6) * Math.PI / 2) ** 0.8, i = iOf(h); if (S.seen(f, i) > 0.12) pts.push([j, S.pt(f, i), S.seen(f, i)]); }
  if (pts.length > 2) s += taperLine(pts.map((p) => p[1]), w * 0.7, { a: 0, b: 0 });
  for (const [j, p, v] of pts) { const big = j % 2 === 0, r = (big ? 0.062 : 0.042) * k, x = r * Math.max(0.55, v), W = `stroke="${INK}" stroke-width="${f1(w * 0.75)}" stroke-linejoin="round"`;
    s += big ? `<path d="M${f1(p[0] - x)} ${f1(p[1])}A${f1(x)} ${f1(r)} 0 1 1 ${f1(p[0] + x)} ${f1(p[1])}Q${f1(p[0] + x * 1.1)} ${f1(p[1] + r * 1.9)} ${f1(p[0] - x * 0.7)} ${f1(p[1] + r * 2.4)}Q${f1(p[0] + x * 0.1)} ${f1(p[1] + r * 1.4)} ${f1(p[0] - x * 0.3)} ${f1(p[1] + r * 0.95)}Q${f1(p[0] - x)} ${f1(p[1] + r * 0.8)} ${f1(p[0] - x)} ${f1(p[1])}Z" fill="${c.bead}" ${W}/><circle cx="${f1(p[0] - x * 0.25)}" cy="${f1(p[1] - r * 0.25)}" r="${f1(r * 0.28)}" fill="${c.beadL}"/>` : `<ellipse cx="${f1(p[0])}" cy="${f1(p[1])}" rx="${f1(x)}" ry="${f1(r)}" fill="${c.beadD}" ${W}/>`; }
  return s;
}

// ---------- IZANAMI ALIVE: whole and lovely, as he remembers her (white robe with grape twigs, red sash, green beads, hair down to her knees). Never the goddess of below.   makeIzanami({ id, colours, beads: false })
import * as RE from "../../../legend-re-look.mjs";
import { headWith, B0 as W0, LIN_EXPR } from "../../cast/re-heads.mjs";
import { looseHang, looseHair, inColours, feelings, shade, shadeLow, folds, hline, scatter, colour } from "../garments.mjs";
import { MAMA_PROP } from "./kuntilanak.mjs";
const izFace = headWith({ who: "lin", eyeW: 0.2, eyeH: 0.092, lift: 0.024, wing: 0.55, iris: 0.044, browW: 0.0165, brow: [[0.246, -0.098], [0.203, -0.134], [0.15, -0.145], [0.1, -0.133], [0.058, -0.108]], mouthW: 0.064, lipW: 0.017 });
export function makeIzanami(o = {}) {
  const c = { robe: "#f8f0e0", robeD: "#c4b4bc", pat: "#8a6cb0", gold: "#cc9c50", sash: "#cc3c34", sashD: "#842630", bead: "#2c9468", beadD: "#1c5c4c", beadL: "#90e0b4", cord: "#e0302c", hair: "#241a3a", hairD: "#130d22", hairL: "#4e4a88", ...(o.colours ?? {}) }, ro = colour(c.robe, c.robeD), sa = colour(c.sash, c.sashD), prop = { ...MAMA_PROP, H: 6.4, head: 5.86 }, SKW = { f: "#fbd8b4", s: "#dcaa88", l: "#fff0d8" }, CALM = { open: 0.94, ms: 0.5, mw: 0.92, bl: 0.45 };
  const twig = (X, f, a, b, k, n = 4, l = 0.12) => sprig((u) => { const p = f + 4 * Math.sin(u * 3), i = lerp(a, b, u); return X.seen(p, i) > 0.2 && !X.folded(p, i) ? X.pt(p, i) : null; }, { n, l: l * k, c: c.pat });
  const L = (g, side, z) => ({ ...looseHang(g, { len: z.len, side }), root: z.root, back: z.back, backPhi: z.backPhi, phi: z.phi ?? [50, 40] });
  return person({
    id: o.id ?? "izanami", kind: "woman", braid: true, prop, handLen: 0.52, headSize: 1.02, skin: SKW, colours: c, hangOut: 0.21, neckR: 0.118, rings: ringsFor(prop, SHAPE.woman, { w: 1.02 }), waist: prop.hip + 0.42, skirtLen: 3.3,
    hang: [L(-1, "back", { len: 3.1, root: [-0.24, -0.1, -0.2], back: [-0.14, -0.16, -0.32], backPhi: -164 }), L(1, "back", { len: 3.1, root: [0.24, -0.1, -0.2], back: [0.14, -0.16, -0.32], backPhi: 164 })], hair: looseHair({ f: c.hair, d: c.hairD, l: c.hairL }, { n: 5, lw: 0.17, w0: 0.11, w1: 0.21, taper: 0.45 }),
    faces: feelings(W0, LIN_EXPR, CALM, {}, 0.86),
    top: { c: ro, marks: (q) => shade(q.S, q.n, c.robeD, 0.4) + [38, -38, 150, -150].map((f) => twig(q.S, f, q.n * 0.14, q.n * 0.7, q.k)).join("") + vNeck(q, { h0: prop.shoulder - 0.56, w: 34, skin: SKW, band: 13, c: "#fffaf0", dots: c.gold }), over: o.beads === false ? null : (q) => beads(q, c, prop) },
    belt: { c: sa, low: -0.08, high: 0.1, wide: 1.06 },
    skirt: { rings: skirtOf([[0, 0.4, 0.33], [0.12, 0.48, 0.4], [0.36, 0.57, 0.49], [0.7, 0.69, 0.61], [1, 0.84, 0.76]]), c: ro, marks: (q) => { const { Q, m, k, w } = q; return shadeLow(Q, m, c.robeD, 0.3) + folds(Q, m, c.robeD, undefined, 0.45, 0.05) + [-62, 64, 118, -118, 180, 26, -28].map((f) => twig(Q, f, m * 0.76, m * 0.2, k, 5, 0.13)).join("") + hline(Q, m * 0.82, c.gold, w * 0.55) + hline(Q, m * 0.95, c.gold, w * 0.55) + scatter(Q, k, { rows: 1, cols: 22, r: 0.04, i0: m * 0.885 }, "dot", c.pat) + [[-7, 3, 0.62], [6, 15, 0.52]].map(([a, b, e]) => { const d = Q.patch(a, b, 0, m * e, 10); return d ? `<path d="${d}" fill="${c.sash}" stroke="${INK}" stroke-width="${f1(w * 0.8)}" stroke-linejoin="round"/>` : ""; }).join(""); } },
    collar: (q) => ({ front: throat(q, { w: 34, up: 0.09, skin: SKW }) }),
    arm: { widths: [0.205, 0.225, 0.265, 0.33], cloth: () => ro, cuff: 0.16, ...sleeveArt((A, q) => sprig((u) => A(lerp(0.9, 0.25, u), 0)?.p ?? null, { n: 3, l: 0.12 * q.k, c: c.pat }) + sprig((u) => A(lerp(1.72, 1.1, u), 0)?.p ?? null, { n: 3, l: 0.125 * q.k, c: c.pat }) + [-0.75, -0.45, -0.15, 0.15, 0.45, 0.75].map((v) => A(1.9, v)).filter(Boolean).map((r) => `<circle cx="${f1(r.p[0])}" cy="${f1(r.p[1])}" r="${f1(0.02 * q.k)}" fill="${c.gold}"/>`).join("")) },
    foot: { w: 0.135, h: 0.18, ankle: 0.105, shaft: 0.105, up: 0.42, toes: true, col: () => ({ f: SKW.f, d: SKW.s }) },
    head: (st, a) => { RE.mood("door"); return inColours(RE, { skin: SKW.f, skinS: SKW.s, skinL: SKW.l, hair: c.hair, hairS: c.hairD, sheen: c.hairL }, () => izFace({ ...a, restLids: 1, expr: CALM, ...(st.face ?? {}), braid: { none: true }, t: st.t ?? 0, seed: 5, blink: st.face?.blink ?? 0 })); },
  });
}
