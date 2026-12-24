// Movement base: THE TWELVE BROTHERS (White foam, red foam): white shirts with wide sleeves, vests, dark trousers, boots; three real people and nine more made of the same numbers.
// ============================== USAGE ==============================
//   import { makeEldest, makeYoung, makeHeavy, makeBrother } from "./folklore/base/people/eg-brothers.mjs";      ONCE each.
//   makeEldest({ band: true | false })    about 45, broad, blond-grey beard, kind wrinkles, black vest, woven sash.  band: the clean white bandage round his RIGHT forearm (27-29); st.band 0 | 1 does the same per frame; bandSide: "L" = the other arm (27-29 use it: that arm lies in front on the table)
//   makeYoung({ hat: true | false })      about 25, no beard; the felt hat only on the dune (9c, 12, 22)           makeHeavy({ hat })     heavy, walrus moustache, hat
//   makeBrother(i, { far, hat })          i 3..11: beards, hats, hair, heights and vests of their own (0..2 = the three above).  far: true = half the marks and a coarser cloth, for the rows at the back (<= 25 KB)
//   Feelings (st.face.expr): MAN_EXPR in cast/eg-heads.mjs.   st.wetSleeves 0..1 = wet to the elbow (27-29), st.wet, st.wind, st.rim, st.face as for Egle.   P.men = his row of MEN (hat, beard, seed).
// ===================================================================
import * as EG from "../../../legend-eg-look.mjs";
import { manHead, MAN_EXPR, MEN, B0 } from "../../cast/eg-heads.mjs";
import { person, SHAPE, ringsFor, roundCollar, throat, mixc, INK, f1, onArm, taperLine } from "../wardrobe.mjs";
import { shade, buttons, feelings, jacket, trousers, sleeves } from "../garments.mjs";
import { live, skinLive, headIn, dressed, sashArt, gathers, wetArm, hline, vline } from "./eg-egle.mjs";
const { M, hash } = EG;
// size of the head, height, breadth, belly, vest colour
const BODY = [
  { hs: 1.1, H: 6.9, w: 1.16, belly: 0.05, v: "black" }, { hs: 1.09, H: 6.65, w: 0.95, belly: 0, v: "wool" }, { hs: 1.17, H: 6.45, w: 1.3, belly: 0.26, v: "brown" }, { hs: 1.05, H: 6.85, w: 1.0, belly: 0, v: "green" }, { hs: 1.08, H: 6.4, w: 1.05, belly: 0.05, v: "wool" }, { hs: 1.05, H: 7.05, w: 1.0, belly: 0, v: "black" },
  { hs: 1.12, H: 6.6, w: 1.24, belly: 0.18, v: "green" }, { hs: 1.07, H: 6.75, w: 1.12, belly: 0, v: "brown" }, { hs: 1.04, H: 6.5, w: 0.96, belly: 0, v: "felt" }, { hs: 1.08, H: 6.6, w: 1.08, belly: 0.1, v: "wool" }, { hs: 1.05, H: 6.8, w: 1.0, belly: 0, v: "black" }, { hs: 1.10, H: 6.35, w: 1.14, belly: 0.08, v: "brown" },
];
const VCOL = { black: ["black", "blackD", "blackL"], wool: ["wool", "woolD"], brown: ["vbrown", "vbrownD"], green: ["vgreen", "vgreenD"], felt: ["felt", "feltD"] };
export const manProp = (H, hs, w) => { const sh = H - 1.43 * hs; return { H, hip: sh * 0.655, knee: sh * 0.35, ankle: 0.26, shoulder: sh, neck: sh + 0.18 * hs, head: H - 0.505 * hs, sw: 0.53 * (0.55 + 0.45 * w), hw: 0.235 * (0.7 + 0.3 * w), ua: sh * 0.222, fa: sh * 0.198, hand: 0.57, foot: 0.72, hunch: 0 }; };
// a clean bandage: white turns round the forearm, slanted lines, one loose end
const bandage = (q) => { const A = onArm(q, q.fore), a0 = 1.16, a1 = 1.74, L = [], R = [], n = 6; for (let i = 0; i <= n; i++) { const v = -1.3 + 2.6 * i / n, p = A(a0, v), r = A(a1, v); if (p && r) { L.push(p.p); R.push(r.p); } } if (L.length < 3) return ""; const P2 = (p) => `${f1(p[0])} ${f1(p[1])}`, w = 0.018 * q.k; let s = `<path d="M${[...L, ...R.reverse()].map(P2).join("L")}Z" fill="${M.band}" stroke="${INK}" stroke-width="${f1(w)}" stroke-linejoin="round"/>`; for (let j = 0; j < 4; j++) { const u = a0 + 0.1 + (a1 - a0) * j / 4.2, x = A(u, -1.2), y = A(Math.min(a1, u + 0.13), 1.2), m = A(u + 0.07, 0); if (x && y && m) s += taperLine([x.p, m.p, y.p], w * 0.8, { a: 0.1, b: 0.1, col: mixc(M.shirtD, "#ffffff", 0.15) }); } return s; };
export function makeBrother(i, o = {}) {
  const X = BODY[i], far = !!o.far, sp = MEN[i], prop = manProp(X.H, X.hs, X.w), sh = live("shirt", "shirtD", "shirt", 0.3), ve = live(...VCOL[X.v]), TR = [["trouser", "trouserD", 0], ["wool", "woolD", 0.45], ["vbrown", "vbrownD", 0.5]][[0, 1, 0, 2, 0, 1, 2, 0, 1, 0, 2, 1][i]], tr = live(() => mixc(M.trouser, M[TR[0]], TR[2]), () => mixc(M.trouserD, M[TR[1]], TR[2])), leather = [3, 5, 7, 8, 10].includes(i), bo = live("felt", "feltD"), SK = skinLive("bskin", "bskinS", "bskinL"), dk = (c) => mixc(c.d, INK, 0.3), seed = sp.seed, e0 = 9 + 8 * hash(seed), open = (v) => e0 + 20 * v ** 2.2, b = X.belly;
  const shp = SHAPE.man.map(([u, w, d, off], j) => [u, w * 0.94 + b * [1, 1, 0.8, 0.35, 0, 0, 0, 0][j] * 0.5, d * 0.98 + b * [0.9, 1.15, 1, 0.4, 0, 0, 0, 0][j] * 0.75, (off ?? 0) + b * [0.5, 0.6, 0.5, 0.2, 0, 0, 0, 0][j] * 0.6]), low = [[-0.12, shp[0][1] * 1.03, shp[0][2] * 1.05, (shp[0][3] ?? 0) * 0.8], [0.03, shp[0][1] * 1.02, shp[0][2] * 1.03, shp[0][3]], ...shp.slice(1)];
  const sleeve = (q) => { const wet = q.st?.wetSleeves ?? 0, A = onArm(q, q.fore); return wetArm(q, wet) + (far ? "" : [[0.45, -0.5, 0.9, -0.15], [0.9, 0.55, 1.3, 0.2], [1.2, -0.6, 1.62, -0.25], [0.2, 0.3, 0.6, 0.5]].map(([a, v, c, z]) => { const p = A(a, v), m = A((a + c) / 2, (v + z) / 2 + 0.14), r = A(c, z); return p && m && r ? taperLine([p.p, m.p, r.p], q.k * 0.015, { a: 0.4, b: 0.5, col: dk(sh) }) : ""; }).join("")) + (q.S === (o.bandSide ?? "R") && (q.st?.band ?? (o.band ? 1 : 0)) ? bandage(q) : ""); };
  const P = person({
    id: o.id ?? sp.name, kind: "man", prop, handLen: 0.58, headSize: X.hs, skin: SK, colours: { shirt: "#f0e8d6" }, hangOut: 0.2 + b * 0.3, neckR: 0.18 * X.hs, rings: ringsFor(prop, low, { w: X.w, n: far ? 12 : 17 }),
    faces: feelings(B0, MAN_EXPR, "calm", {}, 0.85),
    top: { c: ve, marks: (q) => shade(q.S, q.n, ve.d, 0.5) + jacket(q, { e: open, inner: sh, line: true, marks: () => vline(q.S, 0, q.n * 0.12, q.n, dk(sh), q.w * 0.65) + (far ? "" : gathers(q, dk(sh), [-16, -9, 9, 16], 0.16)) }) + (far ? "" : buttons(q, q.S, -open(0.2) - 4, [0.16, 0.32, 0.48, 0.64].map((v) => v * q.n), i === 0 ? "#c9b27a" : M.ironL, 0.03) + vline(q.S, 180, q.n * 0.05, q.n * 0.92, dk(ve), q.w * 0.6) + [[128, 0.1, 118, 0.42], [-128, 0.08, -120, 0.36], [44, 0.0, 56, 0.24], [-46, 0.02, -58, 0.2]].map(([a, x, c, y]) => vline(q.S, (v) => a + (c - a) * v, q.n * x, q.n * y, dk(ve), q.w * 0.7, { a: 0.1, b: 0.7 })).join("") + (i % 3 === 0 ? hline(q.S, q.n * 0.06, mixc(ve.l, ve.f, 0.4), q.w * 0.6) : "")),
      over: (q) => (far || leather ? "" : sashArt(q, { at: i === 0 ? 34 : i % 2 ? -40 : 48, low: 0.12, high: 0.32, wide: 1.035, n: i % 2 ? 18 : 22, tail: 0.6, tw: 0.8 })) },
    ...(leather ? { belt: { c: live(() => mixc(M.vbrownD, M.felt, 0.35), () => mixc(M.vbrownD, INK, 0.45)), low: 0.12, high: 0.27, wide: 1.035 } } : far ? { belt: { c: live(() => M.sash, () => M.sashD), low: 0.12, high: 0.3, wide: 1.04 } } : {}),
    collar: (q) => ({ front: throat(q, { w: 30, skin: SK }) + roundCollar(q, sh, { y: -0.05, h: 0.05 }) }),
    arm: { widths: [0.232, 0.24, 0.236, 0.162].map((v) => Math.min(0.235, v * (0.75 + 0.25 * X.w))), cloth: () => sh, cuff: 0.13, ...sleeves(sleeve) },
    leg: trousers(prop, { up: 0.2, w: 0.5 * X.w, d: 0.37 * X.w + b * 0.3, r: [0.29, 0.225, 0.18], hem: 0.8 }), legC: tr,
    foot: { w: 0.185, h: 0.27, ankle: 0.17, shaft: 0.18, up: 0.62, sole: "#14181a", col: () => ({ f: bo.f, d: bo.d }) },
    head: (st, a) => manHead({ i, far, hat: o.hat ?? st.hat, ...headIn(st, a), owner: o.id ?? sp.name, expr: st.face?.expr ?? "calm", look: st.face?.look, talk: st.face?.talk, blink: st.face?.blink, tears: st.face?.tears0 ?? 0, wet: st.wetFace, wind: st.wind, rim: st.rim, light: st._cam?.lt, t: st.t ?? 0 }),
  });
  P.men = sp; return dressed(P, [tr]);
}
export const makeEldest = (o = {}) => makeBrother(0, o), makeYoung = (o = {}) => makeBrother(1, { hat: false, ...o }), makeHeavy = (o = {}) => makeBrother(2, o);
