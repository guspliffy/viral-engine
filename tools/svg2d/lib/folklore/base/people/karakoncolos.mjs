// Movement base: GUL (10, dark green wool coat with wide lapels, brown jumper, red knitted scarf, brown boots) and HER MOTHER (~34, plum-brown long dress, white collar, red flowered shawl). K1, 24 Dec 2026.
//   makeGul({ id, size, scarf: "slipped" | "on" | "off" })      makeMother({ id, size })      her shawl is laid over her by legend-kk-people.mjs (it lies over the arms)
//   Colours come from KK.M at the moment of the call: KK.mood(..) first, a new person in every frame (cheap; legend-kk-people.mjs does it).
//   st.face goes to the head as it is (kk-heads.mjs); st.headArt(a) draws another head; st.noLegs leaves the legs out; st.scarfOpt = { wind, past, snow } for the scarf
import * as KK from "../../../legend-kk-look.mjs";
import { gulHead, motherHead, KK_EXPR, B0, tone as tn } from "../../cast/kk-heads.mjs";
import { scarfArt } from "../../cast/kk-bust.mjs";
import { path, person, ringsFor, grow, skirtOf, roundCollar, throat, vNeck, sleeveArt, taperLine, mixc, lerp, INK, f1 } from "../wardrobe.mjs";
import { shade, shadeLow, folds, hline, vline, buttons, jacket, trousers, colour, feelings } from "../garments.mjs";
export { shawlCloth } from "../../cast/kk-shawl.mjs";
export const GUL_PROP = { H: 5.2, hip: 2.5, knee: 1.36, ankle: 0.2, shoulder: 3.86, neck: 4.08, head: 4.7, sw: 0.4, hw: 0.17, ua: 0.84, fa: 0.76, hand: 0.45, foot: 0.52, hunch: 0 };
export const MOTHER_PROP = { H: 6.3, hip: 3.2, knee: 1.7, ankle: 0.25, shoulder: 4.82, neck: 5.05, head: 5.72, sw: 0.46, hw: 0.21, ua: 1.06, fa: 0.95, hand: 0.5, foot: 0.62, hunch: 0 };
const sc = (v, z) => (Array.isArray(v) ? v.map((x) => sc(x, z)) : v * z), light = (P) => ({ ...P, draw: ((d) => (st, cam) => { const r = d(st, cam); return st.noLegs ? { ...r, lower: "" } : r; })(P.draw) });
const headOf = (H, seed) => (st, a) => { const f = st.face ?? {}, q = { ...a, expr: "calm", ...f, t: st.t ?? 0, seed, blink: f.blink ?? 0, owner: st.P.id }; return st.headArt ? { back: "", at: {}, ...st.headArt(q) } : H(q); };
const faces = () => feelings(B0, KK_EXPR, "calm", {}, 1);
const cloth = (c, l) => sleeveArt((A, q) => { const w = Math.max(1.6, 0.013 * q.k), st = (L, col, z) => { const P = L.map(([a, v]) => A(a, v)); return P.every(Boolean) ? taperLine(P.map((r) => r.p), w * z, { a: 0.4, b: 0.5, col }) : ""; }, dk = mixc(c.d, INK, 0.45); return st([[0.2, -0.55], [0.42, -0.4], [0.66, -0.55]], l, 1.6) + st([[0.72, 0.8], [0.86, 0.3], [0.94, -0.1]], dk, 1.2) + st([[1.12, 0.8], [1.06, 0.3], [1.1, -0.2]], dk, 1.2) + st([[1.3, -0.55], [1.5, -0.4], [1.72, -0.55]], l, 1.5) + st([[1.8, -0.98], [1.83, 0], [1.8, 0.98]], dk, 0.9); });
// the coat's collar without the scarf: open in front, standing up a little at the back, the jumper's rolled edge inside
function collarOpen(q, M, z) {
  const { S, T, n, k, w, cam, s } = q, up = (phi, y, r) => { const f = phi * Math.PI / 180, t = T[n]; return cam.px([0, 1, 2].map((i) => t.c[i] + t.a[i] * r * Math.sin(f) + t.b[i] * r * Math.cos(f) + s.Ru[i % 3][1] * 0 + (i === 1 ? y * z : 0))); }, roll = Array.from({ length: 7 }, (_, i) => up(-60 + 20 * i, 0.015 - 0.05 * Math.cos((-60 + 20 * i) * Math.PI / 180), 1.02)), front = S.seen(0, n) > 0; let o = front ? taperLine(roll, 0.075 * k * z, { a: 0.1, b: 0.1 }) + taperLine(roll, 0.05 * k * z, { a: 0.1, b: 0.1, col: M.knit }) : "";
  const leaf = (g) => { const L = [[g * 32, -0.13, 1.5], [g * 58, 0.0, 1.6], [g * 95, 0.05, 1.5], [g * 140, 0.09, 1.45], [g * 179, 0.1, 1.42], [g * 179, -0.07, 1.75], [g * 140, -0.09, 1.95], [g * 95, -0.12, 2.0], [g * 60, -0.2, 2.0]]; const z0 = cam.z([0, 1, 2].map((i) => T[n].a[i] * Math.sin(g * 1.57))); return { z: z0, d: `<path d="${path(L.map((p) => up(...p)))}" fill="${mixc(tn().coat, tn().coatL, 0.2)}" stroke="${INK}" stroke-width="${f1(w * 0.9)}" stroke-linejoin="round"/>` }; };
  return o + [leaf(-1), leaf(1)].sort((a, b) => a.z - b.z).map((l) => l.d).join("");
}
export function makeGul(o = {}) {
  const { M } = KK, SK = { f: tn().skin, s: tn().skinS, l: tn().skinL }, z = o.size ?? 1, prop = grow(GUL_PROP, z), co = colour(tn().coat, tn().coatS, tn().coatL), dk = mixc(tn().coatS, INK, 0.45), kn = { f: M.knit, d: M.knitS }, e = (v) => (v < 0.42 ? 0.4 : 27 * ((v - 0.42) / 0.58) ** 0.85), mode = o.scarf ?? "slipped";
  return light(person({
    id: o.id ?? "gul", kind: "child", prop, handLen: 0.45 * z, headSize: z, skin: SK, colours: M, hangOut: 0.24 * z, neckR: 0.13 * z, rings: ringsFor(prop, [[0.36, 0.46, 0.37], [0.5, 0.45, 0.36], [0.68, 0.46, 0.35, 0.01], [0.86, 0.49, 0.34, 0.01], [1, 0.485, 0.3], [1.1, 0.42, 0.235, -0.01], [1.19, 0.27, 0.185, -0.01], [1.24, 0.185, 0.16]], { w: z, d: z, n: 13 }), waist: prop.hip + 0.44 * z, skirtLen: 1.5 * z, onePiece: true, faces: faces(),
    top: { c: co, marks: (q) => { const { S, n, w, k } = q, lap = (g) => { const d = g > 0 ? S.patch((v) => e(lerp(0.42, 1, v)), (v) => e(lerp(0.42, 1, v)) + 21 * Math.sin(Math.PI * Math.min(1, 0.12 + v * 0.8)) + 2, n * 0.42, n * 0.98, 10) : S.patch((v) => -e(lerp(0.42, 1, v)) - 21 * Math.sin(Math.PI * Math.min(1, 0.12 + v * 0.8)) - 2, (v) => -e(lerp(0.42, 1, v)), n * 0.42, n * 0.98, 10); return d ? `<path d="${d}" fill="${mixc(tn().coat, tn().coatL, 0.25)}" stroke="${INK}" stroke-width="${f1(w * 0.8)}" stroke-linejoin="round"/>` : ""; }; void k;
      return shade(S, n, tn().coatS, 0.55) + jacket(q, { e, inner: kn, marks: () => [-12, -6, 0, 6, 12].map((a) => vline(S, a, n * 0.5, n, M.knitS, w * 0.5)).join("") }) + lap(-1) + lap(1) + [[-46, 0.1, -36, 0.4], [44, 0.05, 36, 0.36], [150, 0.1, 158, 0.6], [-150, 0.1, -160, 0.6]].map(([a, i, b, j]) => vline(S, (u) => lerp(a, b, u), n * i, n * j, dk, w * 0.7, { a: 0.3, b: 0.6 })).join("") + vline(S, (u) => -58 + 6 * u, n * 0.3, n * 0.75, tn().coatL, w * 0.9, { a: 0.5, b: 0.5 }) + vline(S, 180, 0, n * 0.95, dk, w * 0.6); } },
    seamArt: (q, X) => shadeLow(X, X.n, tn().coatS, 0.5) + vline(X, 0, 0, X.n, INK, q.w * 0.95),
    skirt: { rings: skirtOf(sc([[0, 0.47, 0.38], [0.3, 0.51, 0.43], [0.65, 0.56, 0.48], [1, 0.6, 0.53]], 1).map(([h, a, b]) => [h, a * z, b * z]), 12), c: co, marks: (q) => { const { Q, m, w } = q; return shadeLow(Q, m, tn().coatS, 0.5) + folds(Q, m, tn().coatS, [-150, 150, 76, -78, 40, -42], 0.6, 0.15) + vline(Q, 0, 0, m, INK, w * 0.95) + hline(Q, m * 0.94, dk, w * 0.45) + [-1, 1].map((g) => { const L = [[g * 26, 0.2], [g * 56, 0.16]]; return L.every(([a, b]) => Q.seen(a, b * m) > 0.1) ? taperLine(L.map(([a, b]) => Q.pt(a, b * m)), w * 1.0, { a: 0, b: 0 }) + taperLine(L.map(([a, b]) => Q.pt(a, (b + 0.05) * m)), w * 0.6, { a: 0, b: 0, col: tn().coatL }) : ""; }).join("") + buttons(q, Q, -7, [0.18, 0.5].map((v) => v * m), M.bootL, 0.036 * z); } },
    collar: (q) => { if (mode === "off") return { back: "", front: collarOpen(q, M, z) }; const { st, cam, T, n } = q, p = cam.px(T[n].c), N = [p[0], p[1] - 0.02 * cam.k * z], s = scarfArt({ N, k: cam.k * z, yaw: st.yaw, mode, t: st.t, seed: 3, light: cam.lt, ...(st.scarfOpt ?? {}) }); st.scarfAt = s.at; return { back: s.back, front: s.front }; },
    arm: { widths: sc([0.205, 0.205, 0.19, 0.165], z), cloth: () => co, cuff: 0.05 * z, ...cloth(co, tn().coatL) },
    leg: trousers(prop, { up: 0.1 * z, w: 0.36 * z, d: 0.27 * z, r: sc([0.2, 0.155, 0.13], z), hem: 0.97 }), legC: { f: M.knitS, d: mixc(M.knitS, INK, 0.45) }, sock: true,
    foot: { w: 0.168 * z, h: 0.25 * z, ankle: 0.165 * z, shaft: 0.18 * z, up: 0.62, sole: M.bootS, col: () => ({ f: M.boot, d: M.bootS }) },
    head: headOf(gulHead, 3),
  }));
}
export function makeMother(o = {}) {
  const { M } = KK, SK = { f: tn().skin, s: tn().skinS, l: tn().skinL }, z = o.size ?? 1, prop = grow(MOTHER_PROP, z), dr = colour(M.mdress, M.mdressS, M.mdressL), dk = mixc(M.mdressS, INK, 0.45), wh = { f: M.white, d: mixc(M.white, tn().skinS, 0.45), l: M.white };
  return light(person({
    id: o.id ?? "mother", kind: "woman", prop, handLen: 0.5 * z, headSize: z, skin: SK, colours: M, hangOut: 0.2 * z, neckR: 0.125 * z, rings: ringsFor(prop, [[0.2, 0.43, 0.35], [0.34, 0.41, 0.33], [0.54, 0.45, 0.36, 0.02], [0.76, 0.52, 0.4, 0.04], [0.94, 0.54, 0.35, 0.01], [1.05, 0.46, 0.28, -0.01], [1.13, 0.3, 0.21, -0.02], [1.19, 0.2, 0.18, -0.01]], { w: z, d: z, n: 13 }), waist: prop.hip + 0.42 * z, skirtLen: 3.35 * z, faces: faces(),
    top: { c: dr, marks: (q) => shade(q.S, q.n, M.mdressS, 0.5) + vline(q.S, 0, 0, q.n * 0.8, dk, q.w * 0.6) + buttons(q, q.S, 0, [0.3, 0.5, 0.7].map((v) => v * q.n), M.brass, 0.026 * z) + [[-40, 0.05, -28, 0.4], [40, 0.05, 28, 0.4]].map(([a, i, b, j]) => vline(q.S, (u) => lerp(a, b, u), q.n * i, q.n * j, dk, q.w * 0.7, { a: 0.3, b: 0.6 })).join("") },
    belt: { c: { f: M.mdressS, d: dk }, low: -0.06 * z, high: 0.08 * z, wide: 1.05 },
    skirt: { rings: skirtOf([[0, 0.43, 0.35], [0.12, 0.52, 0.44], [0.4, 0.62, 0.54], [0.7, 0.7, 0.62], [1, 0.78, 0.7]].map(([h, a, b]) => [h, a * z, b * z]), 14), c: dr, marks: ({ Q, m, w }) => shadeLow(Q, m, M.mdressS, 0.5) + folds(Q, m, M.mdressS, [-150, 150, 76, -78, 36, -40, 6], 0.7, 0.04) + hline(Q, m * 0.93, M.mdressL, w * 0.6) + [24, -22, 58, -60].map((f) => vline(Q, f, m * 0.05, m * 0.55, dk, w * 0.6, { a: 0, b: 0.7 })).join("") },
    collar: (q) => ({ front: throat(q, { w: 20, up: 0.06, skin: SK }) + roundCollar(q, wh, { y: -0.03, h: 0.06 * z }) }),
    arm: { widths: sc([0.21, 0.205, 0.185, 0.15], z), cloth: () => dr, cuff: 0.12 * z, ...cloth(dr, M.mdressL) },
    foot: { w: 0.15 * z, h: 0.2 * z, ankle: 0.13 * z, shaft: 0.14 * z, up: 0.5, sole: M.bootS, col: () => ({ f: M.boot, d: M.bootS }) },
    head: headOf(motherHead, 5),
  })); void vNeck;
}
export const MAKE = { gul: makeGul, mother: makeMother };
