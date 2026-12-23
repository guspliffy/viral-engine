// Movement base: MAMA of One drop, one coin (Toyol): about 30, rose blouse with small white flowers, brown and indigo batik sarong, loose low bun, barefoot. (Adi = makeAdi, below.)
//   makeMama({ id = "mom", state = 0 })     her colours follow TY.mood() by themselves: call it first in every frame.   mama.state = 0..2 may be set at any time (0 healthy | 1 paler | 2 grey and thin): face, neck, hands and feet follow.
//   st.face = the options of mamaHead (cast/ty-mama-head.mjs): { expr, look, talk, blink, tear }. st.rim = { side, col, a } on the head.
import * as TY from "../../../legend-toy-look.mjs";
import { mamaHead, MAMA_EXPR, B0 as MB0, mamaSkin } from "../../cast/ty-mama-head.mjs";
import { person, ringsFor, skirtOf, scallops, throat, vNeck, onArm, mixc, lerp, INK, f1 } from "../wardrobe.mjs";
import { shade, shadeLow, vline, hline, buttons, folds, sleeves, feelings, MOTIF } from "../garments.mjs";
import { MAMA_PROP as KUN_MAMA_PROP } from "./kuntilanak.mjs";
const live = (o) => Object.defineProperties({}, Object.fromEntries(Object.entries(o).map(([k, get]) => [k, { get, enumerable: true }])));
const { M } = TY;
const ADULT = { fear: [{ mo: 0.03 }, { mo: 0.05 }], cry: [{ wet: 1 }, { wet: 1 }], lie: [{ name: "kindLie", ms: 0.5 }, { name: "kindLie" }], relief: [{ name: "warm", wet: 0.5 }, { name: "warm", ms: 1, wet: 0.6 }] };
// a five-petal flower with a dot in the middle; sx = how much of its width the turn of the body leaves
const petals = ([x, y], r, sx) => MOTIF.blossom([x, y], r, sx);
export const MAMA_PROP = { ...KUN_MAMA_PROP };
export function makeMama(o = {}) {
  let P; const skinNow = () => mamaSkin(P?.state ?? o.state ?? 0), SK = live({ f: () => skinNow().f, s: () => skinNow().s, l: () => skinNow().l });
  const bl = live({ f: () => M.blouse, d: () => M.blouseD, l: () => M.blouseL }), sa = live({ f: () => M.sarong, d: () => M.sarongD, l: () => M.sarongL }), prop = { ...MAMA_PROP }, V0 = prop.shoulder - 0.34;
  const flowers = (X, k, L, r) => { let d = "", m = ""; for (const [f, u, z = 1] of L) { const i = u * X.n, v = X.seen(f, i); if (v < 0.16 || X.folded(f, i, 1)) continue; const p = X.pt(f, i), sx = Math.max(0.35, v); d += petals(p, r * k * z, sx); m += MOTIF.dot(p, r * 0.26 * k * z, sx); } return `<path d="${d}" fill="${M.blouseF}"/><path d="${m}" fill="${M.blouseD}"/>`; };
  const TOP = [[-26, 0.1], [32, 0.13, 0.85], [-62, 0.24], [68, 0.27], [-22, 0.4, 0.9], [29, 0.46], [-52, 0.58, 0.9], [58, 0.6], [-28, 0.74, 0.8], [40, 0.82, 0.85], [104, 0.14], [-104, 0.12], [140, 0.3], [-140, 0.28], [172, 0.12], [178, 0.5], [146, 0.66], [-146, 0.68], [112, 0.48, 0.9], [-112, 0.46, 0.9], [-176, 0.82, 0.9]];
  const batik = (q) => {   // diagonal bands that climb round the cloth: indigo with little blossoms, gold lines, brown with slanting leaves
    const { Q, m, k, w } = q, S = 62; let s = "", d = "", g = "", l = "";
    for (let j = 0; j < 4; j++) { const f0 = -180 + 90 * j; for (const off of [-360, 0, 360]) { const a = (v) => f0 + off + S * v, b = (v) => a(v) + 40, z = Q.strip(a, b, 0, m, 14, true); if (!z) continue; s += z; for (const [e, ww] of [[a, 1.3], [b, 1.3], [(v) => a(v) - 5, 0.6], [(v) => b(v) + 5, 0.6]]) l += vline(Q, e, 0, m, M.sarongL, w * 0.42 * ww); } }
    for (let j = 0; j < 4; j++) for (let i = 0; i < 9; i++) { const v = (i + 0.5) / 9, fi = -180 + 90 * j + S * v, put = (f, i1, name, r) => { const ff = ((f + 540) % 360) - 180, y = i1 * m; if (Q.seen(ff, y) < 0.14 || Q.folded(ff, y, 1)) return ""; return MOTIF[name](Q.pt(ff, y), r * k, Math.max(0.35, Q.seen(ff, y))); }; d += put(fi + 20 + (i % 2 ? 7 : -7), v, i % 2 ? "blossom" : "spark", i % 2 ? 0.062 : 0.05); g += put(fi + 65 + (i % 2 ? 8 : -6), v, i % 2 ? "leaf" : "curl", 0.055); }
    return `<path d="${s}" fill="${M.sarongB}"/>` + l + `<path d="${d}" fill="${M.sarongL}" opacity=".9"/><path d="${g}" fill="${M.sarongL}" opacity=".62"/>` + shadeLow(Q, m, M.sarongD, 0.45) + folds(Q, m, M.sarongD, [30, -58, 118, -150], 0.5) + vline(Q, (v) => 16 - 7 * v, m * 0.06, m, INK, w * 0.85) + hline(Q, m * 0.955, M.sarongL, w * 0.5);
  };
  P = person({
    id: o.id ?? "mom", kind: "woman", prop, handLen: 0.53, headSize: 1, skin: SK, colours: live({ blouse: () => M.blouse, sarong: () => M.sarong }), hangOut: 0.19, neckR: 0.135,
    rings: ringsFor(prop, [[-0.05, 0.51, 0.43], [0.1, 0.48, 0.4], [0.32, 0.42, 0.33], [0.54, 0.435, 0.345, 0.02], [0.76, 0.49, 0.375, 0.04], [0.94, 0.51, 0.335, 0.01], [1.05, 0.44, 0.275, -0.01], [1.13, 0.29, 0.212, -0.02], [1.19, 0.195, 0.178, -0.01]]), waist: prop.hip + 0.4, skirtLen: 2.72,
    faces: feelings(MB0, MAMA_EXPR, "warm", ADULT, 0.8),
    top: { c: bl, marks: (q) => shade(q.S, q.n, M.blouseD, 0.45) + flowers(q.S, q.k, TOP, 0.078) + vline(q.S, 0, 0, q.iOf(V0), INK, q.w * 0.8) + buttons(q, q.S, 5, [0.2, 0.36, 0.52].map((v) => v * q.n), M.blouseL, 0.022) + folds(q.S, q.n * 0.5, M.blouseD, [46, -46, 150, -150], 0.4, 0) + vNeck(q, { h0: V0, w: 30, skin: SK, band: 9, c: M.blouseL }) },
    skirt: { rings: skirtOf([[0, 0.36, 0.29], [0.12, 0.47, 0.38], [0.36, 0.475, 0.405], [0.7, 0.425, 0.375], [1, 0.4, 0.36]]), c: sa, marks: batik },
    collar: (q) => ({ front: throat(q, { w: 30, skin: SK }) }),
    arm: { widths: [0.185, 0.175, 0.165, 0.175], cloth: () => bl, cuff: 0.06, ...sleeves((q) => { const A = onArm(q, q.fore); let d = "", m = ""; for (const [a, v] of [[0.36, 0.3], [0.7, -0.35], [1.08, 0.35], [1.42, -0.25], [1.74, 0.35]]) { const e = A(a, v); if (e) { d += petals(e.p, 0.066 * q.k, 1); m += MOTIF.dot(e.p, 0.018 * q.k, 1); } } return `<path d="${d}" fill="${M.blouseF}"/><path d="${m}" fill="${M.blouseD}"/>`; }) },
    bareLegs: true, foot: { w: 0.135, h: 0.18, ankle: 0.105, shaft: 0.105, up: 0.42, toes: true, col: () => ({ f: SK.f, d: SK.s }) },
    head: (st, a) => mamaHead({ ...a, expr: "warm", state: P.state, rim: st.rim, ...(st.face ?? {}), t: st.t ?? 0, seed: 4, blink: st.face?.blink ?? 0, owner: P.id }),
  });
  P.state = o.state ?? 0; return P;
}
void scallops; void lerp; void mixc; void f1;
