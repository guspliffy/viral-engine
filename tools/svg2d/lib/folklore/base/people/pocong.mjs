// Movement base: THE LIVING PEOPLE of The Pocong (Indonesia). Opus 5.6, 30 Dec 2026. Tailoring from soucouyant.mjs / bowl-of-rings.mjs, wardrobe.mjs.
//   MAKE[who]({ id, size }) -> a person every move of the base understands; shot writers use legend-pcg-people.mjs.   who: ayu (yellow shirt, green gecko, blue trousers, bare feet) mama (batik dress with a patch) gran (alive, blue nightdress) g1 .. g5 (burial guests, dark)
//   Colours come from SL.M at the moment of the call: mood(..) first, then make the person new in every frame.
import * as SL from "../../../legend-pcg-look.mjs";
import { TAILOR, MAN_PROP, WOMAN_PROP } from "./bowl-of-rings.mjs";
import { head, skinOf } from "../../cast/pcg-heads.mjs";
import { person, ringsFor, grow, skirtOf, vNeck, throat, roundCollar, sleeveArt, mixc, lerp, clamp, INK, f1 } from "../wardrobe.mjs";
import { trousers, colour, scatter, sewn } from "../garments.mjs";
const { BODY, vline, round, btn, ltOf, shadow, foldOn, falls, folds, lean, faces, sc } = TAILOR;
const tri = (k) => colour(SL.M[k], SL.M[k + "S"], SL.M[k + "L"]), headOf = (who) => (st, a) => head({ who, ...a, expr: "calm", ...(st.face ?? {}), t: st.t ?? 0, owner: st.P.id });
const bareFoot = (z, w, h, SK) => ({ w: w * z, h: h * z, ankle: w * .76 * z, shaft: w * .76 * z, up: .42, toes: false, col: () => ({ f: SK.f, d: SK.s }) });
const plainSleeve = (c, a = 1) => sleeveArt((A, q) => folds(A, q, c, a)), scale = (R, z, w = 1) => R.map((r) => ({ ...r, w: r.w * z * w, d: r.d * z * w }));
const deep = (c, S, cam, n) => shadow(S, cam, 0, n, c.d, .5);
const skinArm = (SK, z, c, to, ws) => ({ widths: sc([.135, .13, .115, .085], z), cloth: () => ({ f: SK.f, d: SK.s, l: SK.l }), cuff: 0, bare: true, over: { to, widths: sc(ws, z), cloth: () => c, cuff: .05 * z } });
// ---------- Ayu: her yellow sleep shirt with the faded green gecko
const KID = { H: 5.0, hip: 2.24, knee: 1.22, ankle: .2, shoulder: 3.66, neck: 3.84, head: 4.46, sw: .4, hw: .17, ua: .86, fa: .8, hand: .44, foot: .54, hunch: 0 };
function gecko(r, z) { const { S, n, k, w } = r, v = S.seen(0, n * .42); if (r.noGecko || v < .12) return ""; const p = S.pt(0, n * .44), u = S.pt(0, n * .8), up = Math.atan2(u[0] - p[0], -(u[1] - p[1])), g = tri("geck"), s = k * z * .0043, limb = (P) => `<path d="M${P.map((q) => q.join(" ")).join("L")}" fill="none" stroke="${g.d}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/><path d="M${P.map((q) => q.join(" ")).join("L")}" fill="none" stroke="${g.f}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`;
  return `<g transform="translate(${f1(p[0])} ${f1(p[1])}) rotate(${f1(up * 57.3 + 14)}) scale(${(s * Math.min(1, v * 1.15)).toFixed(3)} ${s.toFixed(3)})">` + limb([[8, -26], [30, -34], [38, -50]]) + limb([[-8, -24], [-32, -22], [-42, -36]]) + limb([[8, 18], [32, 20], [40, 36]]) + limb([[-8, 18], [-30, 28], [-32, 46]]) + [[38, -50], [-42, -36], [40, 36], [-32, 46]].map(([x, y]) => [-1, 0, 1].map((a) => `<circle cx="${x + a * 7}" cy="${y - 4 + Math.abs(a) * 4}" r="3.6" fill="${g.d}"/>`).join("")).join("") + `<path d="M0-74C16-74 20-58 12-46C22-20 16 14 8 28C14 56 34 62 40 84C26 82 0 70-6 30C-18 10-20-24-12-46C-20-58-16-74 0-74Z" fill="${g.f}" stroke="${g.d}" stroke-width="3.4" stroke-linejoin="round"/><path d="M-4-44C-10-14-6 14 0 28" fill="none" stroke="${g.l}" stroke-width="4" stroke-linecap="round"/><circle cx="-7" cy="-61" r="3" fill="${INK}"/><circle cx="7" cy="-61" r="3" fill="${INK}"/>` + [[4, -30], [6, -8], [3, 12]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="${g.d}"/>`).join("") + `</g>` + (void w, ""); }
function kid(o, q) {
  const z = o.size ?? 1, prop = grow({ ...MAN_PROP, ...KID }, z), SK = skinOf(q.who), c = tri("shirtY"), dk = mixc(c.d, INK, .3), lo = tri("pants");
  return Object.assign(lean(person({
    id: o.id ?? q.who, kind: "child", prop, handLen: .46 * z, headSize: z, skin: SK, hangOut: .22 * z, neckR: .12 * z, rings: ringsFor(prop, BODY.man, { w: .86 * z, d: .86 * z, n: 13 }), waist: prop.hip + .3 * z, skirtLen: .62 * z, onePiece: true, faces: faces(),
    top: { c, marks: (r) => { const { S, n, k, w, cam } = r; return deep(c, S, cam, n) + gecko(r, z) + [-1, 1].map((g) => foldOn(S, g * 62, n * .74, g * 40, n * .14, .06 * k * z, w, c, ltOf(cam), { light: 1 }) + foldOn(S, g * 48, n * .4, g * 34, n * .04, .05 * k * z, w, c, ltOf(cam))).join(""); } },
    skirt: { rings: scale(skirtOf([[0, .39, .33], [.5, .45, .37], [1, .5, .42]], 6), z, 1), c, marks: (r) => shadow(r.Q, r.cam, 0, r.m, c.d, .45) + falls(r.Q, r.m, r.k, r.w, c, [[-30, .1, 1, 6], [26, .1, 1, 6], [58], [-60], [96], [-98], [132], [-134], [176]]) + round(r.Q, r.m * .86, dk, r.w * .6) },
    seamArt: (r, X) => shadow(X, r.cam, 0, X.n, c.d, .45), collar: (r) => ({ front: roundCollar(r, { ...c, f: mixc(c.f, c.d, .45) }, { y: -.03 * z, h: .02 * z }) + throat(r, { w: 17, skin: SK, up: .1 * z }) }),
    arm: skinArm(SK, z * .92, c, .74, [.21, .235, .25, .25]), leg: trousers(prop, { up: .1 * z, w: .44 * z, d: .36 * z, r: sc([.22, .185, .165], z), hem: .93 }), legC: { f: lo.f, d: lo.d }, legMarks: ({ G, a, k, w }) => foldOn(G, a === "L" ? -14 : 14, G.n * .52, a === "L" ? 26 : -26, G.n * .45, .035 * k * z, w, lo, 1) + foldOn(G, a === "L" ? 20 : -20, G.n * .86, a === "L" ? -24 : 24, G.n * .8, .03 * k * z, w, lo, 1), foot: bareFoot(z, .14, .17, SK), head: headOf(q.who),
  })), { who: q.who, wears: q.who });
}
// ---------- a long house dress: Mama's batik with a patch, Grandma's nightdress, the guests' dark clothes
function lady(o, q) {
  const z = o.size ?? 1, prop = grow({ ...WOMAN_PROP, H: 6.3, ...(q.prop ?? {}) }, z), SK = skinOf(q.who), c = tri(q.wear), dk = mixc(c.d, INK, .35), W = q.wide ?? 1, up = q.sleeve ?? 1, NECK = { h0: prop.shoulder - .24 * z, w: 26, pow: .7, skin: SK }, fl = q.flowers ? tri("flow") : null, deepF = q.flowers ? mixc(c.d, INK, .2) : null;
  const print = (X, k, i0, i1, rows, turn = 0) => (!fl ? "" : scatter(X, k, { rows, cols: 9, r: .078 * z, i0, i1, turn: turn + .25 }, "leaf", deepF) + scatter(X, k, { rows, cols: 9, r: .115 * z, i0, i1, turn }, "blossom", fl.f, mixc(c.d, INK, .25)) + scatter(X, k, { rows: rows * 2, cols: 14, r: .018 * z, i0, i1, turn: .12 }, "dot", fl.l));
  return Object.assign(lean(person({
    id: o.id ?? q.who, kind: "woman", prop, handLen: .5 * z, headSize: z, skin: SK, hangOut: .24 * z * W, neckR: .13 * z, rings: ringsFor(prop, BODY.woman, { w: 1.08 * z * W, d: 1.05 * z * W, n: 15 }), waist: prop.hip + .42 * z, skirtLen: (q.len ?? 2.85) * z, onePiece: true, faces: faces(),
    top: { c, marks: (r) => { const { S, n, k, w, cam } = r; return print(S, k, n * .02, n * .86, 3, .1) + deep(c, S, cam, n) + vNeck(r, NECK) + vline(S, 0, n * .02, n * .62, dk, w * .7) + (q.buttons ? btn(S, 0, [.14, .32, .5].map((v) => v * n), c.l, .02 * k * z, w * .5) : "") + [-1, 1].map((g) => foldOn(S, g * 58, n * .7, g * 32, n * .08, .06 * k * z, w, c, ltOf(cam), { light: 1 }) + foldOn(S, g * 24, n * .42, g * 14, n * .04, .05 * k * z, w, c, ltOf(cam))).join(""); } },
    skirt: { rings: scale(skirtOf([[0, .41, .35], [.12, .5, .42], [.3, .58, .48], [.6, .64, .52], [1, .72, .58]], 12), z, W), c, marks: (r) => print(r.Q, r.k, r.m * .05, r.m * .9, 6) + shadow(r.Q, r.cam, 0, r.m, c.d, .45) + (q.patch ? sewn(r, r.Q, 20, 42, r.m * .42, r.m * .58, SL.M.patch) : "") + falls(r.Q, r.m, r.k, r.w, c, [[-6, .03, 1, 6], [14], [-28, .03, 1, 7], [38, .04, 1, 6], [58], [-52, .03, 1, 8], [74], [-76, .04, 1, 7], [98], [-100, .03, 1, 7], [124], [-126], [150, .03, 1, 8], [-152], [176]]) + round(r.Q, r.m * .95, dk, r.w * .6) },
    seamArt: (r, X) => shadow(X, r.cam, 0, X.n, c.d, .45) + [-52, -30, -10, 12, 34, 56, 98, -98, 140, -140].map((f) => vline(X, f, 0, X.n, dk, r.w * .6, .8)).join(""),
    collar: (r) => ({ front: roundCollar(r, fl ? { ...c, f: fl.d } : c, { y: -.02 * z, h: .025 * z }) + throat(r, { w: 22, skin: SK, up: .12 * z }) }),
    arm: up < 1 ? skinArm(SK, z, c, up, [.21, .23, .25, .25]) : { widths: sc([.2, .21, .2, .15], z * lerp(1, W, .6)), cloth: () => c, cuff: .1 * z, ...plainSleeve(c) }, foot: bareFoot(z, .13, .17, SK), bareLegs: true, legC: { f: SK.f, d: SK.s }, head: headOf(q.who),
  })), { who: q.who, wears: q.who });
}
function gent(o, q) {
  const z = o.size ?? 1, W = q.wide ?? 1, prop = grow({ ...MAN_PROP, ...(q.prop ?? {}) }, z), SK = skinOf(q.who), c = tri(q.wear), dk = mixc(c.d, INK, .4), lo = tri(q.low ?? "clothD"), NECK = { h0: prop.shoulder - .26 * z, w: 13, pow: .8, skin: SK };
  return Object.assign(lean(person({
    id: o.id ?? q.who, kind: "man", prop, handLen: .56 * z, headSize: z, skin: SK, hangOut: .27 * z * W, neckR: .18 * z, rings: ringsFor(prop, BODY.man, { w: 1.08 * z * W, d: 1.06 * z * W, n: 14 }), waist: prop.hip + .34 * z, skirtLen: .5 * z, onePiece: true, faces: faces(),
    top: { c, marks: (r) => { const { S, n, k, w, cam } = r; return deep(c, S, cam, n) + vNeck(r, NECK) + vline(S, 0, n * .05, n * .72, dk, w * .7) + btn(S, 0, [.2, .4, .6].map((v) => v * n), c.l, .024 * k * z, w * .5) + [-1, 1].map((g) => foldOn(S, g * 62, n * .74, g * 34, n * .1, .07 * k * z, w, c, ltOf(cam), { light: 1 }) + foldOn(S, g * 30, n * .5, g * 16, n * .04, .05 * k * z, w, c, ltOf(cam))).join(""); } },
    skirt: { rings: scale(skirtOf([[0, .52, .42], [1, .55, .45]], 4), z, W), c, marks: (r) => shadow(r.Q, r.cam, 0, r.m, c.d, .5) + falls(r.Q, r.m, r.k, r.w * .9, c, [[-30], [12], [38], [-66], [72], [104], [-104]]) },
    seamArt: (r, X) => shadow(X, r.cam, 0, X.n, c.d, .45), collar: (r) => ({ front: roundCollar(r, c, { y: -.02 * z, h: .03 * z }) + throat(r, { w: 13, skin: SK, up: .14 * z }) }),
    arm: { widths: sc([.24, .24, .22, .165], z * lerp(1, W, .7)), cloth: () => c, cuff: .12 * z, ...plainSleeve(c) }, leg: trousers(prop, { up: .1 * z, w: .54 * z * W, d: .42 * z, r: sc([.27, .2, .16], z), hem: .9 }), legC: { f: lo.f, d: lo.d }, foot: bareFoot(z, .16, .19, SK), head: headOf(q.who),
  })), { who: q.who, wears: q.who });
}
export const MAKE = {
  ayu: (o) => kid(o, { who: "ayu" }), mama: (o) => lady(o, { who: "mama", wear: "batik", flowers: true, patch: true, sleeve: .86, wide: 1.06 }), gran: (o) => lady(o, { who: "gran", wear: "nightB", wide: .8, buttons: true, prop: { hunch: 8 } }),
  g1: (o) => gent(o, { who: "g1", wear: "clothA", wide: 1.1 }), g2: (o) => lady(o, { who: "g2", wear: "clothB", wide: 1.2 }), g3: (o) => gent(o, { who: "g3", wear: "clothC", low: "clothA", wide: .95 }), g4: (o) => lady(o, { who: "g4", wear: "clothC", wide: .95, prop: { hunch: 10, H: 5.9 } }), g5: (o) => gent(o, { who: "g5", wear: "clothD", low: "clothB" }),
};
void clamp;
