// Movement base: THE GIRL (about nine, yellow blouse, red sarong, two plaits) and MAMA (warm, alive; green kebaya, long heavy hair) of Kuntilanak. The ghost is a monster and stays in her film.
//   makeGirl({ id, colours: { blouse, sarong ... } })      makeMama({ id, colours: { blouse, sarong ... }, hair: "front" | "back" })
import * as KU from "../../../legend-kun-look.mjs";
import { girlHead, kunHead, GIRL_EXPR, MAMA_EXPR, B0 } from "../../cast/kun-heads.mjs";
import { lock } from "../../cast/kun-hair.mjs";
import { person, SHAPE, ringsFor, grow, skirtOf, scallops, vNeck, throat, sprig, diamonds, loose, onArm, sleeveArt, taperLine, mixc, lerp, clamp, INK, f1 } from "../wardrobe.mjs";
import { KATE_PROP } from "./kate.mjs";
import { braidArt } from "../braid.mjs";

const SK = { f: "#eaa06a", s: "#c87a50", l: "#f8bc84" }, B1 = { ...B0, kn: 0, skew: 0 };
const buttons = ({ S, n, k, w }, L, c, f = 4) => L.map((u) => { if (S.seen(f, u * n) < 0.2) return ""; const p = S.pt(f, u * n); return `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(0.024 * k)}" fill="${c}" stroke="${INK}" stroke-width="${f1(w * 0.45)}"/>`; }).join("");
const placket = ({ S, w }, i1) => { const l = S.line(Array.from({ length: 8 }, (_, i) => [0, lerp(0, i1, i / 7)])); return l ? taperLine(l, w * 0.7, { a: 0, b: 0 }) : ""; };
const flower = ([x, y], r, c) => { let d = ""; for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.78; d += `M${f1(x)} ${f1(y)}L${f1(x + Math.cos(a - 0.4) * r * 0.8)} ${f1(y + Math.sin(a - 0.4) * r * 0.8)}L${f1(x + Math.cos(a) * r * 1.15)} ${f1(y + Math.sin(a) * r * 1.15)}L${f1(x + Math.cos(a + 0.4) * r * 0.8)} ${f1(y + Math.sin(a + 0.4) * r * 0.8)}Z`; } return `<path d="${d}" fill="${c}"/>`; };

export function makeGirl(o = {}) {
  const c = { blouse: "#e8aa3a", blouseD: "#a86c2a", blousePat: "#f8e09a", sarong: "#b04630", sarongD: "#742a26", sarongPat: "#f4d49c", tie: "#d8782c", ...(o.colours ?? {}) }, bl = { f: c.blouse, d: c.blouseD, l: c.blouse }, sa = { f: c.sarong, d: c.sarongD, l: c.sarong }, prop = { ...grow(KATE_PROP, 0.97) };
  const shape = [[0.12, 0.42, 0.345], [0.26, 0.375, 0.305], [0.44, 0.355, 0.285], [0.64, 0.385, 0.295, 0.01], [0.84, 0.43, 0.305, 0.01], [1, 0.44, 0.275], [1.116, 0.385, 0.215, -0.01], [1.196, 0.26, 0.175, -0.01], [1.246, 0.17, 0.155]];
  const H = [[-1, 1], [1, 1]].map(([g]) => ({ root: [g * 0.36, 0.3 * -1 + 0.05, -0.02], back: [g * 0.28, -0.3, -0.2], backPhi: g * 148, len: 0.98, r: 0.088, side: "front", phi: [50, 36] }));
  return person({
    id: o.id ?? "girl", kind: "child", braid: true, prop, handLen: 0.46, headSize: 0.96, skin: SK, colours: c, hangOut: 0.23, neckR: 0.115, rings: ringsFor(prop, shape), waist: prop.hip + 0.46, skirtLen: 2.12,
    hang: H, hair: (st, cam, i) => braidArt(st, cam, { f: "#1e1526", d: "#110c1a", l: "#5a3e64", tie: { f: c.tie, d: mixc(c.tie, INK, 0.4), l: mixc(c.tie, "#ffffff", 0.3) } }, i),
    faces: { B0: B1, E: GIRL_EXPR, calm: "calm", fear: ["fear", { name: "fear", mo: 0.085, mw: 0.8, open: 1.3, iris: 0.72 }], cry: [{ name: "tearful", open: 0.72, low: 0.2 }, { name: "tearful", open: 0.7, mo: 0.08, mw: 0.95, mr: 0.4, ms: -0.7, bi: 0.07 }], scream: [{ name: "fear", mo: 0.13, mw: 1.0, mr: 0.6, open: 1.24 }, { name: "fear", mo: 0.18, mw: 1.12, mr: 0.6, open: 1.34, bi: 0.07 }],
      lie: [{ name: "swallowSmile", press: 0, bi: 0.02, bo: 0 }, { name: "sweetSmile", ms: 1, bi: 0.03, bl: 1 }], relief: [{ name: "tender", mo: 0.022, mr: 0.8, mw: 0.5, ms: 0.1, bi: 0.03 }, { name: "tender", ms: 0.95, mw: 1.1, tear: 0.6 }] },
    top: { c: bl, extra: (q) => scallops(q, q.T, 0.062, 20), marks: (q) => {
      const { S, n, iOf, k } = q; let s = `<path d="${S.patch(64, 118, 0, n * 0.6, 6)}${S.patch(-118, -64, 0, n * 0.6, 6)}" fill="${c.blouseD}" opacity=".35"/>`; for (const [f, u] of [[-28, 0.14], [30, 0.16], [-62, 0.13], [64, 0.13], [100, 0.15], [-100, 0.15], [150, 0.14], [-150, 0.14], [180, 0.15], [-26, 0.66], [28, 0.68], [152, 0.7], [-152, 0.7]]) if (S.seen(f, u * n) > 0.25) s += flower(S.pt(f, u * n), 0.062 * k * Math.max(0.5, S.seen(f, u * n)), c.blousePat);
      return s + placket(q, iOf(prop.shoulder - 0.12)) + buttons(q, [0.2, 0.42, 0.62], c.blousePat) + vNeck(q, { h0: prop.shoulder - 0.12, w: 44, skin: SK, band: 7, c: c.blouse }); } },
    skirt: { rings: skirtOf([[0, 0.33, 0.27], [0.18, 0.41, 0.35], [0.42, 0.42, 0.36], [0.7, 0.42, 0.36], [1, 0.43, 0.37]]), c: sa, marks: ({ Q, m, k, w }) => diamonds(Q, m, k, c.sarongPat, { rows: 9, cols: 12, r: 0.07 }) + ((l) => (l ? taperLine(l, w * 0.75, { a: 0, b: 0 }) : ""))(Q.line(Array.from({ length: 10 }, (_, i) => [34 - 6 * i / 9, lerp(m * 0.1, m, i / 9)]))) },
    collar: (q) => ({ front: throat(q, { w: 44, skin: SK }) }),
    arm: { widths: [0.135, 0.118, 0.105, 0.09], cloth: () => ({ f: SK.f, d: SK.s, l: SK.l }), cuff: 0, over: { to: 0.66, widths: [0.18, 0.185, 0.19, 0.2], cloth: () => bl, cuff: 0.045, inside: (q) => { const A = onArm(q); return [[0.6, -0.3], [0.68, 0.42]].map(([a, v]) => A(a, v)).filter(Boolean).map((r) => flower(r.p, 0.055 * q.k, c.blousePat)).join(""); } } },
    foot: { w: 0.12, h: 0.165, ankle: 0.095, shaft: 0.095, up: 0.42, toes: true, col: () => ({ f: SK.f, d: SK.s }) },
    head: (st, a) => { KU.mood(st.mood ?? "calm"); return girlHead({ ...a, expr: "calm", ...(st.face ?? {}), hair: { mode: "none" }, t: st.t ?? 0, seed: 6, blink: st.face?.blink ?? 0 }); },
  });
}

// ---------- MAMA
export const MAMA_PROP = { H: 6.3, hip: 3.2, knee: 1.7, ankle: 0.25, shoulder: 4.82, neck: 5.05, head: 5.8, sw: 0.45, hw: 0.21, ua: 1.06, fa: 0.95, hand: 0.52, foot: 0.62, hunch: 0 };
export function makeMama(o = {}) {
  const c = { blouse: "#4fa184", blouseD: "#2f6c5a", blousePat: "#b0dcb8", sarong: "#5e352c", sarongD: "#36201f", sarongPat: "#e0a04a", ...(o.colours ?? {}) }, bl = { f: c.blouse, d: c.blouseD, l: c.blouse }, sa = { f: c.sarong, d: c.sarongD, l: c.sarong }, prop = { ...MAMA_PROP };
  const shape = [[0.02, 0.48, 0.4], [0.12, 0.44, 0.365], [0.3, 0.375, 0.3], [0.54, 0.41, 0.33, 0.02], [0.76, 0.48, 0.37, 0.04], [0.94, 0.51, 0.33, 0.01], [1.05, 0.44, 0.27, -0.01], [1.13, 0.29, 0.21, -0.02], [1.19, 0.195, 0.175, -0.01]];
  return person({
    id: o.id ?? "mama", kind: "woman", braid: true, prop, handLen: 0.53, headSize: 1, skin: SK, colours: c, hangOut: 0.16, neckR: 0.135, rings: ringsFor(prop, shape), waist: prop.hip + 0.4, skirtLen: 3.2,
    hang: { root: [0.27, -0.12, -0.22], back: [0, -0.2, -0.34], len: 2.35, r: 0.2, side: o.hair ?? "front", phi: [44, 26] },
    hair: (st, cam, i) => loose(st, cam, i, { n: 6, lw: 0.185, width: (u) => lerp(0.13, 0.17, clamp(u * 3)) * (1 - 0.75 * clamp((u - 0.55) / 0.45) ** 1.5), lock: (P, w, j) => lock(P, w, { k: cam.k, plain: j === 0 || j === 5, step: 0.16 }) }),
    faces: { B0: B1, E: MAMA_EXPR, calm: "warm", fear: ["frightened", { name: "frightened", mo: 0.07, mw: 0.85, open: 1.36, iris: 0.72, bi: 0.055 }], cry: [{ name: "cry", ms: -0.5, open: 0.6, tear: 1, bi: 0.05, bo: -0.02 }, { name: "cry", ms: -0.8, press: 0, mo: 0.06, mw: 1.05, open: 0.6, tear: 1, bi: 0.06, bo: -0.026, kn: 0.02 }], scream: [{ name: "frightened", mo: 0.13, mw: 1.1, mr: 0.6 }, { name: "frightened", mo: 0.18, mw: 1.22, mr: 0.6, open: 1.36, bi: 0.055, kn: 0.01 }],
      lie: [{ name: "blank", ms: 0.4, bl: 0.6, bi: 0.014 }, { name: "eager", ms: 1.05, bi: 0.03 }], relief: [{ name: "tender", mo: 0.028, mr: 0.6, mw: 0.66, ms: 0.1, bi: 0.034 }, { name: "tender", ms: 0.95, mw: 1.05, tear: 0.7 }] },
    top: { c: bl, extra: (q) => scallops(q, q.T, 0.07, 22), marks: (q) => {
      const { S, n, iOf, k } = q, i1 = iOf(prop.shoulder - 0.5); let s = `<path d="${S.patch(66, 118, 0, n * 0.7, 6)}${S.patch(-118, -66, 0, n * 0.7, 6)}" fill="${c.blouseD}" opacity=".4"/>`;
      for (const [f, a, b] of [[24, 0.05, 0.5], [-24, 0.05, 0.5], [150, 0.05, 0.42], [-150, 0.05, 0.42], [60, 0.6, 0.86], [-60, 0.6, 0.86]]) s += sprig((u) => { const p = f + 5 * Math.sin(u * 3), i = lerp(a, b, u) * n; return S.seen(p, i) > 0.22 && !S.folded(p, i) ? S.pt(p, i) : null; }, { n: 4, l: 0.13 * k, c: c.blousePat });
      return s + placket(q, i1) + buttons(q, [0.24, 0.4, 0.55], "#f0cf7a") + vNeck(q, { h0: prop.shoulder - 0.5, w: 34, skin: SK, band: 8, c: c.blouse, dots: c.blousePat }); } },
    skirt: { rings: skirtOf([[0, 0.36, 0.29], [0.12, 0.47, 0.38], [0.36, 0.48, 0.41], [0.7, 0.45, 0.39], [1, 0.45, 0.39]]), c: sa, marks: ({ Q, m, k, w }) => { let s = ""; for (let j = 0; j < 7; j++) for (const [a, b] of [[0.05, 0.31], [0.37, 0.63], [0.69, 0.95]]) { const f0 = -180 + 360 * (j + (a > 0.3 && a < 0.6 ? 0.5 : 0)) / 7; s += sprig((u) => { const f = f0 + 20 * u - 10, i = lerp(b, a, u) * m; return Q.seen(f, i) > 0.2 && !Q.folded(f, i, 1) ? Q.pt(f, i) : null; }, { n: 5, l: 0.2 * k, c: c.sarongPat }); } const l = Q.line(Array.from({ length: 10 }, (_, i) => [-30 + 8 * i / 9, lerp(m * 0.1, m, i / 9)])); return s + (l ? taperLine(l, w * 0.75, { a: 0, b: 0 }) : ""); } },
    collar: (q) => ({ front: throat(q, { w: 34, skin: SK }) }),
    arm: { widths: [0.18, 0.165, 0.14, 0.13], cloth: () => bl, cuff: 0.07, ...sleeveArt((A, q) => [[0.25, 0.85], [1.15, 1.78]].map(([a, b]) => sprig((u) => A(lerp(b, a, u), 0.25 * Math.sin(u * 3))?.p ?? null, { n: 3, l: 0.12 * q.k, c: c.blousePat })).join("")) },
    foot: { w: 0.14, h: 0.19, ankle: 0.11, shaft: 0.11, up: 0.4, toes: true, col: () => ({ f: SK.f, d: SK.s }) },
    head: (st, a) => { KU.mood(st.mood ?? "calm"); return kunHead({ ...a, expr: "warm", ...(st.face ?? {}), hair: { mode: "none" }, t: st.t ?? 0, seed: 7, blink: st.face?.blink ?? 0 }); },
  });
}
