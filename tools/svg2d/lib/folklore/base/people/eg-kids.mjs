// Movement base: THE FOUR CHILDREN (White foam, red foam): a row of four steps, all ash blond, linen shirts to the shin, bare feet, the father's yellow half-moon behind each ear.
// ============================== USAGE ==============================
//   import { makeKid } from "./folklore/base/people/eg-kids.mjs";      const kids = [0, 1, 2, 3].map((i) => makeKid(i));      ONCE.      0 oldest (11, thin, dark green vest) | 1 second (9, round, ears, brown vest) | 2 third (7, gap in the hair, grey vest much too big) | 3 THE GIRL (5, pale yellow dress, short white-blond plaits)
//   makeKid(i, { night: true })  = shots 16-20: linen shirt only, hair down a little.      Heads: kidHead in cast/eg-heads.mjs (its names of feelings go into st.face.expr)
//   They are built in Egle's measure: P.headSize = EP.KID[i].hh, so one camera shows the whole family in the right sizes. aimCam (eg-moves.mjs) takes k as px of THEIR OWN head, as EP.VIEWS gives it.
//   Per frame: st.wet, st.wind, st.rim, st.face as for Egle. The girl's trembling right hand: st.tremble 0..1 (eg-moves.mjs does it; it moves the hand, never the arm).     Budget: 40-60 KB.
// ===================================================================
import * as EG from "../../../legend-eg-look.mjs";
import { KID } from "../../../legend-eg-plan.mjs";
import { kidHead, KID_EXPR, B0 } from "../../cast/eg-heads.mjs";
import { person, ringsFor, skirtOf, roundCollar, throat, mixc, INK, blob, chainHulls, ringPts, add, mul, lerp, f1 } from "../wardrobe.mjs";
import { shade, shadeLow, folds, scatter, buttons, feelings, jacket, SHAPES } from "../garments.mjs";
import { live, skinLive, headIn, dressed, sashArt, gathers, hline, vline } from "./eg-egle.mjs";
const { M } = EG;
// the proportions of a child of height H with a head hs tall
export const kidProp = (H, hs, x = {}) => { const sh = H - 1.38 * hs, hip = sh * (0.585 + 0.012 * (H - 3.8)); return { H, hip, knee: hip * 0.54, ankle: 0.18 * hs, shoulder: sh, neck: sh + 0.2 * hs, head: H - 0.5 * hs, sw: 0.31 * hs + 0.012 * H, hw: 0.155 * hs + 0.004 * H, ua: sh * 0.208, fa: sh * 0.186, hand: 0.43 * hs, foot: 0.46 * hs, hunch: 0, ...x }; };
const VEST = [["vgreen", "vgreenD"], ["vbrown", "vbrownD"], ["vgrey", "vgreyD"]];
export function makeKid(i, o = {}) {
  const G = i === 3, NI = !!o.night, hs = KID[i].hh, prop = kidProp(6.3 * KID[i].size, hs), li = live("linen", "linenD", "linenL"), dr = live("dress", "dressD", "dressL"), ve = NI ? li : G ? dr : live(...VEST[i]), sk = G && !NI ? dr : li, SK = skinLive("skin", "skinS", "skinL"), z = prop.sw / 0.35 * (i === 1 ? 1.08 : i === 0 ? 0.95 : 1), dk = (c) => mixc(c.d, INK, 0.25), waist = prop.hip + 0.4 * hs, big = i === 2;
  const vestLow = NI || G ? 0 : big ? 0.4 : 0.17, open = (v) => (big ? 17 : 12) + 14 * v ** 2;
  const P = person({
    id: o.id ?? KID[i].who, kind: "child", prop, handLen: 0.45 * hs, headSize: hs, skin: SK, colours: { dress: "#f4ead2" }, hangOut: big ? 0.3 : 0.24, neckR: 0.118 * hs, rings: ringsFor(prop, SHAPES.dress, { w: z * (big ? 1.1 : 0.97), n: 15 }), waist, skirtLen: waist - prop.knee * 0.52, onePiece: NI || G,
    faces: feelings(B0, KID_EXPR, "calm", {}, 0.85),
    top: { c: ve, marks: (q) => shade(q.S, q.n, ve.d, 0.42) + (NI || G ? gathers(q, dk(ve)) + (G && !NI ? hline(q.S, q.n * 0.2, dk(ve), q.w * 0.6) + scatter(q.S, q.k, { rows: 1, cols: 16, r: 0.034, i0: q.n * 0.42 }, "diamond", M.sash) : "") : jacket(q, { e: open, inner: li, line: true, marks: () => vline(q.S, 0, q.n * 0.1, q.n, dk(li), q.w * 0.6) }) + buttons(q, q.S, -open(0.3) - 5, [0.2, 0.42, 0.64].map((v) => v * q.n), M.amber, 0.03 * hs) + (big ? vline(q.S, (v) => 60 + 6 * v, q.n * 0.1, q.n * 0.7, dk(ve), q.w * 0.7, { a: 0.5, b: 0.5 }) + vline(q.S, (v) => -66 - 6 * v, q.n * 0.05, q.n * 0.6, dk(ve), q.w * 0.7, { a: 0.5, b: 0.5 }) : "")),
      over: (q) => (NI ? "" : G ? sashArt(q, { at: -30, low: -0.05, high: 0.09, wide: 1.03, n: 22, tail: 0.5, tw: 0.62 }) : "") },
    skirt: { rings: skirtOf([[0, 0.4 * z, 0.33 * z], [0.2, 0.45 * z, 0.385 * z], [0.45, 0.51 * z, 0.45 * z], [0.72, 0.565 * z, 0.5 * z], [1, 0.62 * z, 0.555 * z]], 15), c: sk, marks: (q) => shadeLow(q.Q, q.m, sk.d, 0.32) + folds(q.Q, q.m, sk.d, [-150, 150, 72, -74, 28, -32, 110, -110], 0.55, vestLow ? vestLow : 0.12) + (G && !NI ? hline(q.Q, q.m * 0.87, M.sash, q.w * 1.1) + scatter(q.Q, q.k, { rows: 1, cols: 26, r: 0.034, i0: q.m * 0.93 }, "diamond", M.sash) : hline(q.Q, q.m * 0.95, dk(sk), q.w * 0.6)),
      over: (q) => { if (!vestLow) return ""; const n = Math.round(q.m * vestLow), R = q.K.slice(0, n + 1).map((r, j) => ({ ...r, a: mul(r.a, 1.07), b: mul(r.b, 1.07) })), e = open(0) + 5, X = q.Q, /* it goes on up under the vest: no gap at the waist in a jump */ up = { ...R[0], c: add(R[0].c, mul(add(R[0].c, mul(R[Math.min(2, n)].c, -1)), 0.3 / (Math.hypot(...add(R[0].c, mul(R[Math.min(2, n)].c, -1))) || 1))) }, s = blob(chainHulls([up, ...R].map((r) => ringPts(r, q.cam))), ve, q.cam, `<path d="${X.strip((v) => -e - 9 * (1 - v) * 0 - 6 * v, (v) => e + 6 * v, 0, n + 0.6, 8)}" fill="${li.f}"/>` + [-1, 1].map((g) => vline(X, (v) => g * (e + 6 * v), 0, n + 0.3, INK, q.w * 0.9)).join("") + vline(X, 180, 0, n, dk(ve), q.w * 0.6) + (big ? [55, -58].map((f) => { const a = [[f - 13, n * 0.42], [f + 13, n * 0.42]].map(([x, y]) => X.pt(x, y)); return X.seen(f, n * 0.4) > 0.3 ? `<path d="M${f1(a[0][0])} ${f1(a[0][1])}L${f1(a[1][0])} ${f1(a[1][1])}" stroke="${INK}" stroke-width="${f1(q.w)}"/>` : ""; }).join("") : ""), { sh: 0.04 }); return s; } },
    seamArt: (q, X) => shadeLow(X, X.n, sk.d, 0.36),
    collar: (q) => ({ front: throat(q, { w: 36, skin: SK }) + roundCollar(q, li, { y: -0.1 * hs, h: -0.02 }) }),
    arm: { widths: [0.165, 0.165, 0.15, 0.125].map((v) => v * (big ? 1.06 : 1) * hs), cloth: () => li, cuff: 0.1 * hs },
    foot: { w: 0.125 * hs, h: 0.17 * hs, ankle: 0.1 * hs, shaft: 0.1 * hs, up: 0.5, toes: true, col: () => ({ f: SK.f, d: SK.s }) },
    head: (st, a) => kidHead({ i, ...headIn(st, a), owner: o.id ?? KID[i].who, expr: st.face?.expr ?? "calm", look: st.face?.look, talk: st.face?.talk, blink: st.face?.blink, tears: st.face?.tears0 ?? 0, hairDown: NI, wet: st.wetFace, wind: st.wind, rim: st.rim, light: st._cam?.lt, t: st.t ?? 0 }),
  });
  P.kid = i; return dressed(P, [li]);
}
void lerp;
