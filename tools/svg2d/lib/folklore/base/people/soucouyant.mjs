// Movement base: THE PEOPLE of The Soucouyant (Trinidad). Opus 5.6, 28 Dec 2026. Tools: bowl-of-rings.mjs (TAILOR), wardrobe.mjs.
// ============================== USAGE ==============================
//   import { MAKE } from "./folklore/base/people/soucouyant.mjs";      MAKE[who]({ id, size, ...options }) -> a person every move of the base understands. The shot writer uses legend-sou-people.mjs instead.
//   Colours come from SL.M at the moment of the call: SL.mood(..) first, then make the person new in every frame.
//   gran mustard dress, apron, slippers    eli leaf-green shirt, high collar, one brass button (open: 0..1 = the collar has burst, marks 0..1 on his neck), brown shorts, bare feet    baker shirt, red-brown apron    teacher plum dress    mother coral dress (sleeves: "up" = to the elbow)    girl yellow dress, bare arms and feet    oldwoman dark green dress    man shirt, belt, trousers    c1..c10 neighbours (folklore/cast/sou-heads.mjs CROWD)
// ===================================================================
import * as SL from "../../../legend-sou-look.mjs";
import { TAILOR, MAN_PROP, WOMAN_PROP } from "./bowl-of-rings.mjs";
import { CHILD_PROP } from "./bride-no-ring.mjs";
import { head, skinOf, CROWD } from "../../cast/sou-heads.mjs";
import { person, ringsFor, grow, skirtOf, vNeck, throat, standCollar, roundCollar, sleeveArt, mixc, lerp, clamp, INK, f1 } from "../wardrobe.mjs";
import { trousers, colour } from "../garments.mjs";
const { BODY, stroke, vline, cline, round, band, ltOf, shadow, btn, foldOn, falls, folds, lean, faces, sc, h01 } = TAILOR;
const tri = (k) => colour(SL.M[k], SL.M[k + "S"], SL.M[k + "L"]), headOf = (who) => (st, a) => head({ who, ...a, expr: "calm", ...(st.face ?? {}), t: st.t ?? 0, owner: st.P.id });
const bareFoot = (z, w, h, SK) => ({ w: w * z, h: h * z, ankle: w * .76 * z, shaft: w * .76 * z, up: .42, toes: false, col: () => ({ f: SK.f, d: SK.s }) }), shoe = (z, k = "shoeB", w = .15) => { const c = tri(k); return { w: w * z, h: .2 * z, ankle: .12 * z, shaft: .13 * z, up: .4, sole: mixc(c.d, INK, .4), col: () => ({ f: c.f, d: c.d }) }; };
const KID = [[.1, .41, .33], [.26, .39, .31], [.4, .39, .31], [.6, .41, .32, .01], [.82, .44, .32, .01], [1, .42, .28], [1.1, .32, .22, -.01], [1.18, .19, .17], [1.24, .14, .145]];
const plainSleeve = (c, a = 1) => sleeveArt((A, q) => folds(A, q, c, a)), scale = (R, z, w = 1) => R.map((r) => ({ ...r, w: r.w * z * w, d: r.d * z * w }));
// an apron over the skirt, gathered at the waist, with a wide pocket; its strings tied at the back
function apronOn(q, c, z, low = .84, pocket = true) {
  const { Q, m, k, w, cam } = q, e = (v) => lerp(32, 44, v), i1 = m * low, d = Q.strip((v) => -e(v), (v) => e(v), 0, i1, 12, true); if (!d) return "";
  let s = sheet(d, c, w) + [-30, -18, -5, 9, 22, 33].map((f, j) => foldOn(Q, f * .8, .02 * m, f * 1.1, i1 * (.4 + .3 * h01(j)), .045 * k * z, w * .8, c, ltOf(cam), { light: j % 2, wob: 1 })).join("");
  if (pocket) s += [[-22, .34, .34], [22, .34, .34]].map(([f, a]) => (Q.seen(f, m * a) > .1 ? cline(Q, [[f - 11, m * a], [f - 10, m * (a + .2)], [f + 10, m * (a + .2)], [f + 11, m * a]], mixc(c.d, INK, .3), w * .7) + cline(Q, [[f - 12, m * a], [f + 12, m * a]], mixc(c.d, INK, .3), w) : "")).join(""); return s;
}
const tie = (q, c, z) => { const { S, Q, k, w } = q, i = q.iOf(q.P.waist + .01 * z), j = q.iOf(q.P.waist + .13 * z); let s = band(S, Math.max(0, i), j, c.f, w * .8) + round(S, lerp(i, j, .5), c.d, w * .4); if (Q && S.seen(178, j) > .02) { const p = S.pt(178, lerp(i, j, .4)), v = clamp(S.seen(178, j) * 1.4 + .25), l = (L) => `<path d="M${L.map(([x, y]) => `${f1(p[0] + x * k * z * v)} ${f1(p[1] + y * k * z)}`).join("L")}Z" fill="${c.f}" stroke="${INK}" stroke-width="${f1(w * .9)}" stroke-linejoin="round"/>`; s += l([[0, 0], [-.3, -.14], [-.36, .04], [-.24, .14]]) + l([[0, 0], [.3, -.14], [.36, .04], [.24, .14]]) + l([[-.03, 0], [-.16, .7], [-.05, .74], [.03, .1]]) + l([[.03, 0], [.18, .62], [.08, .68], [-.02, .1]]); } return s; };
const sheet = (d, c, w) => `<path d="${d}" fill="${INK}" stroke="${INK}" stroke-width="${f1(w * 2)}" stroke-linejoin="round"/><path d="${d}" fill="${c.f}" stroke="${c.f}" stroke-width="1.5"/>`;
const deep = (c, S, cam, n) => shadow(S, cam, 0, n, c.d, .5);
// a bare arm out of a short sleeve that ends at `to` (0..1 of the upper arm)
const skinArm = (SK, z, c, to, ws) => ({ widths: sc([.135, .13, .115, .085], z), cloth: () => ({ f: SK.f, d: SK.s, l: SK.l }), cuff: 0, bare: true, over: { to, widths: sc(ws, z), cloth: () => c, cuff: .05 * z } });
// a dress: long sleeves (or none), gathered skirt
function lady(o, q) {
  const z = o.size ?? 1, prop = grow({ ...WOMAN_PROP, H: 6.4, ...(q.prop ?? {}) }, z), SK = skinOf(q.who), c = tri(q.wear), dk = mixc(c.d, INK, .35), W = q.wide ?? 1, ap = q.apron ? tri(q.apron) : null, up = q.sleeve ?? 1, NECK = { h0: prop.shoulder - .2 * z, w: 26, pow: .7, skin: SK }, high = q.collar === "high";
  return Object.assign(lean(person({
    id: o.id ?? q.who, kind: "woman", prop, handLen: .5 * z, headSize: z, skin: SK, hangOut: .24 * z * W, neckR: .13 * z, rings: ringsFor(prop, BODY.woman, { w: 1.06 * z * W, d: 1.02 * z * W, n: 15 }), waist: prop.hip + .42 * z, skirtLen: (q.len ?? 2.75) * z, onePiece: true, faces: faces(),
    top: { c, marks: (r) => { const { S, n, k, w, cam } = r; return deep(c, S, cam, n) + (high ? vline(S, 0, n * .3, n * .97, dk, w * .7) + btn(S, 0, [.45, .6, .75, .9].map((v) => v * n), c.l, .022 * k * z, w * .5) : vNeck(r, NECK)) + [-1, 1].map((g) => foldOn(S, g * 58, n * .7, g * 32, n * .08, .06 * k * z, w, c, ltOf(cam), { light: 1 }) + foldOn(S, g * 24, n * .42, g * 14, n * .04, .05 * k * z, w, c, ltOf(cam))).join(""); } },
    skirt: { rings: scale(skirtOf([[0, .4, .33], [.12, .49, .41], [.3, .57, .47], [.6, .66, .53], [1, .76, .6]], 12), z, W), c, marks: (r) => shadow(r.Q, r.cam, 0, r.m, c.d, .45) + falls(r.Q, r.m, r.k, r.w, c, [[-6, .03, 1, 6], [14], [-28, .03, 1, 7], [34, .04, 1, 6], [54], [-52, .03, 1, 8], [74], [-76, .04, 1, 7], [98], [-100, .03, 1, 7], [124], [-126], [150, .03, 1, 8], [-152], [176]]) + round(r.Q, r.m * .94, dk, r.w * .5), ...(ap ? { over: (r) => apronOn(r, ap, z) } : {}) },
    seamArt: (r, X) => shadow(X, r.cam, 0, X.n, c.d, .45) + [-52, -30, -10, 12, 34, 56, 98, -98, 140, -140].map((f) => vline(X, f, 0, X.n, dk, r.w * .6, .8)).join(""), ...(ap ? { belt: { c: { f: ap.f, d: ap.d }, low: 0, high: .13 * z, wide: 1.04 } } : {}),
    collar: (r) => (high ? standCollar(r, c, { h: .15 * z, gap: 5 }) : { front: roundCollar(r, c, { y: -.02 * z, h: .02 * z }) + throat(r, { w: 22, skin: SK, up: .12 * z }) }),
    arm: up < 1 ? skinArm(SK, z, c, .98, [.2, .21, .215, .2]) : { widths: sc([.2, .21, .2, .15], z * lerp(1, W, .6)), cloth: () => c, cuff: .1 * z, ...plainSleeve(c) }, foot: q.bare ? bareFoot(z, .13, .17, SK) : shoe(z, q.shoe ?? "shoeB", .14), bareLegs: true, legC: { f: SK.f, d: SK.s }, head: headOf(q.who),
  })), { who: q.who, wears: q.who, ap, tie });
}
function gent(o, q) {
  const z = o.size ?? 1, W = q.wide ?? 1, prop = grow({ ...MAN_PROP, ...(q.prop ?? {}) }, z), SK = skinOf(q.who), c = tri(q.wear), dk = mixc(c.d, INK, .4), lo = tri(q.low ?? "pants"), ap = q.apron ? tri(q.apron) : null, NECK = { h0: prop.shoulder - .26 * z, w: 13, pow: .8, skin: SK };
  const bib = (r) => { if (!ap) return ""; const { S, n, w, k, cam } = r, d = S.strip?.(() => -31, () => 31, 0, n * .7, 8, true); if (!d) return ""; return sheet(d, ap, w) + [-1, 1].map((g) => vline(S, (v) => g * lerp(28, 36, v), n * .68, n * .98, ap.d, w * 3.4, 1) + foldOn(S, g * 22, n * .5, g * 10, n * .04, .05 * k * z, w, ap, ltOf(cam), { light: 1 })).join(""); };
  return Object.assign(lean(person({
    id: o.id ?? q.who, kind: "man", prop, handLen: .58 * z, headSize: z, skin: SK, hangOut: .27 * z * W, neckR: .19 * z, rings: ringsFor(prop, BODY.man, { w: 1.1 * z * W, d: 1.08 * z * W, n: 14 }), waist: prop.hip + .34 * z, skirtLen: (ap ? 1.35 : .5) * z, onePiece: true, faces: faces(),
    top: { c, marks: (r) => { const { S, n, k, w, cam } = r; return deep(c, S, cam, n) + vNeck(r, NECK) + vline(S, 0, n * .05, n * .72, dk, w * .7) + btn(S, 0, [.2, .4, .6].map((v) => v * n), c.l, .024 * k * z, w * .5) + [-1, 1].map((g) => foldOn(S, g * 62, n * .74, g * 34, n * .1, .07 * k * z, w, c, ltOf(cam), { light: 1 }) + foldOn(S, g * 30, n * .5, g * 16, n * .04, .05 * k * z, w, c, ltOf(cam))).join(""); }, over: bib },
    skirt: { rings: scale(skirtOf(ap ? [[0, .55, .44], [.4, .6, .48], [1, .66, .52]] : [[0, .52, .42], [1, .55, .45]], ap ? 8 : 4), z, W), c: ap ? lo : c, marks: (r) => shadow(r.Q, r.cam, 0, r.m, (ap ? lo : c).d, .5) + falls(r.Q, r.m, r.k, r.w * .9, ap ? lo : c, [[-30, .1, 1, 7], [12], [38, .05, 1, 8], [-66], [72], [104], [-104], [140], [-144]]), ...(ap ? { over: (r) => { const { Q, m, w } = r, d = Q.strip(() => -44, () => 44, 0, m * .96, 10, true); return d ? sheet(d, ap, w) + cline(Q, [[-26, m * .3], [-24, m * .62], [24, m * .62], [26, m * .3], [-26, m * .3]], mixc(ap.d, INK, .3), w * .8) : ""; } } : {}) },
    seamArt: (r, X) => shadow(X, r.cam, 0, X.n, c.d, .45), belt: { c: ap ? { f: ap.d, d: mixc(ap.d, INK, .3) } : { f: SL.M.shoeB, d: SL.M.shoeBS }, low: .02 * z, high: .13 * z, wide: 1.04 }, collar: (r) => { const w1 = r.w; return { front: throat(r, { w: 13, skin: SK, up: .14 * z }) + [-1, 1].map((g) => { const { S, n } = r, L = [[g * 7, .97], [g * 9, .84], [g * 34, .88], [g * 46, 1]].map(([f, v]) => [f, n * v]); if (L.filter(([a, b]) => S.seen(a, b) > .02).length < 3) return ""; const P = L.map(([a, b]) => S.pt(a, b)); P[0][1] -= .05 * r.k; P[3][1] -= .06 * r.k; return `<path d="M${P.map((p) => `${f1(p[0])} ${f1(p[1])}`).join("L")}Z" fill="${mixc(c.f, c.l, .35)}" stroke="${INK}" stroke-width="${f1(w1 * .9)}" stroke-linejoin="round"/>`; }).join("") }; },
    arm: { widths: sc([.24, .24, .22, .165], z * lerp(1, W, .7)), cloth: () => c, cuff: .12 * z, ...plainSleeve(c) },
    leg: trousers(prop, { up: .1 * z, w: .56 * z * W, d: .42 * z, r: sc([.28, .21, .16], z), hem: .9 }), legC: { f: lo.f, d: lo.d }, foot: shoe(z, "shoeB", .17), head: headOf(q.who),
  })), { who: q.who, wears: q.who });
}
const EP = { ...CHILD_PROP, H: 5.6, hip: 2.72, knee: 1.48, shoulder: 4.18, neck: 4.36, head: 5.02, sw: .43, ua: .98, fa: .9, hand: .44, foot: .58 };
export function makeEli(o = {}) {
  const z = o.size ?? 1, prop = grow(EP, z), SK = skinOf("eli"), c = tri("leaf"), sh = tri("short"), dk = mixc(c.d, INK, .4), op = clamp(o.open ?? 0), mk = clamp(o.marks ?? 0), B = tri("brass"), NECK = { h0: prop.shoulder - lerp(.1, .52, op) * z, w: lerp(8, 34, op), pow: .7, skin: SK };
  const spots = (r) => (mk * op < .05 ? "" : [[-9, .92, .15], [14, .85, .12], [-3, .72, .1]].map(([f, v, R]) => { const { S, n, k } = r; if (S.seen(f, n * v) < .1) return ""; const p = S.pt(f, n * v), a = R * k * z; return SL.bruise(p[0], p[1], a * 1.2, a, mk); }).join(""));
  return Object.assign(lean(person({
    id: o.id ?? "eli", kind: "child", prop, handLen: .44 * z, headSize: z, skin: SK, hangOut: .22 * z, neckR: .115 * z, rings: ringsFor(prop, KID, { w: 1.0 * z, d: z, n: 14 }), waist: prop.hip + .3 * z, skirtLen: .44 * z, onePiece: true, faces: faces(),
    top: { c, marks: (r) => { const { S, n, k, w, cam } = r; return deep(c, S, cam, n) + (op > .02 ? vNeck(r, NECK) + spots(r) : "") + vline(S, 0, 0, n * lerp(.97, .5, op), dk, w * .8) + [-1, 1].map((g) => foldOn(S, g * 60, n * .74, g * 32, n * .1, .06 * k * z, w, c, ltOf(cam), { light: 1 }) + foldOn(S, g * 26, n * .4, g * 12, n * .04, .045 * k * z, w, c, ltOf(cam))).join(""); } },
    skirt: { rings: scale(skirtOf([[0, .43, .35], [1, .48, .39]], 5), z), c, marks: (r) => shadow(r.Q, r.cam, 0, r.m, c.d, .45) + falls(r.Q, r.m, r.k, r.w, c, [[-30], [24], [-70], [76], [120], [-124]]) },
    seamArt: (r, X) => shadow(X, r.cam, 0, X.n, c.d, .45) + vline(X, 0, 0, X.n, dk, r.w * .8),
    collar: (r) => { const k = r.k, G = standCollar(r, c, { h: .17 * z, gap: lerp(4, 46, op) }); if (op > .02) return { back: G.back, front: throat(r, { w: lerp(8, 34, op), skin: SK, up: .16 * z }) + G.front }; const { S, n } = r, p = S.pt(0, n * .985), v = S.seen(0, n * .98), R = .07 * k * z; return { back: G.back, front: G.front + (v < .05 ? "" : `<ellipse cx="${f1(p[0])}" cy="${f1(p[1] - .045 * k)}" rx="${f1(R * clamp(v * 1.5))}" ry="${f1(R)}" fill="${B.f}" stroke="${INK}" stroke-width="${f1(r.w * .8)}"/><ellipse cx="${f1(p[0] - R * .25)}" cy="${f1(p[1] - .045 * k - R * .3)}" rx="${f1(R * .36 * clamp(v * 1.5))}" ry="${f1(R * .3)}" fill="${B.l}"/>`) }; },
    arm: { widths: sc([.17, .175, .165, .12], z), cloth: () => c, cuff: .09 * z, ...plainSleeve(c) },
    leg: { top: { h: prop.hip + .1 * z, w: .4 * z, d: .3 * z }, r: sc([.18, .13, .1], z), hem: .98 }, legC: { f: SK.f, d: SK.s }, bareLegs: true, shorts: { c: sh, from: 0, to: .56, skin: .42, wide: 1.28 }, foot: bareFoot(z, .12, .16, SK), head: headOf("eli"),
  })), { who: "eli", wears: "eli" });
}
export function makeGirl(o = {}) {
  const z = o.size ?? 1, prop = grow({ ...CHILD_PROP, H: 4.7, hip: 2.05, knee: 1.12, shoulder: 3.36, neck: 3.52, head: 4.16, sw: .37, ua: .78, fa: .72, hand: .38, foot: .48 }, z), SK = skinOf("girl"), c = tri("yell"), dk = mixc(c.d, INK, .25);
  return Object.assign(lean(person({
    id: o.id ?? "girl", kind: "child", prop, handLen: .38 * z, headSize: z, skin: SK, hangOut: .22 * z, neckR: .1 * z, rings: ringsFor(prop, KID, { w: .92 * z, d: .95 * z, n: 14 }), waist: prop.hip + .34 * z, skirtLen: 1.36 * z, onePiece: true, faces: faces(),
    top: { c, marks: (r) => { const { S, n, k, w, cam } = r; return deep(c, S, cam, n) + [12, 28, 46].flatMap((f) => [f, -f]).map((f) => vline(S, (v) => f * lerp(1, .8, v), n * .1, n * .5, dk, w * .5)).join("") + round(S, n * .12, dk, w * .8) + (void k, ""); } },
    skirt: { rings: scale(skirtOf([[0, .4, .33], [.2, .5, .41], [.6, .62, .5], [1, .74, .58]], 10), z), c, marks: (r) => shadow(r.Q, r.cam, 0, r.m, c.d, .42) + falls(r.Q, r.m, r.k, r.w, c, [[-8], [20, .03, 1, 7], [-34, .03, 1, 7], [48], [-62], [80, .04, 1, 8], [-90], [120], [-124], [156], [-160]]) + round(r.Q, r.m * .93, dk, r.w * .6) },
    seamArt: (r, X) => shadow(X, r.cam, 0, X.n, c.d, .42), collar: (r) => ({ front: roundCollar(r, { ...c, f: mixc(c.f, c.l, .6) }, { y: -.03 * z, h: .015 * z }) }),
    arm: skinArm(SK, z * .86, c, .42, [.2, .23, .24, .17]),
    bareLegs: true, leg: { top: { h: prop.hip + .1 * z, w: .3 * z, d: .24 * z }, r: sc([.14, .1, .08], z), hem: .985 }, legC: { f: SK.f, d: SK.s }, foot: bareFoot(z, .11, .15, SK), head: headOf("girl"),
  })), { who: "girl", wears: "girl" });
}
const OLDP = { H: 5.7, hip: 2.8, knee: 1.52, shoulder: 4.28, neck: 4.44, head: 5.12, sw: .47, hunch: 12, ua: 1.04, fa: .92 };
export const MAKE = { eli: makeEli, girl: makeGirl,
  gran: (o) => lady(o, { who: "gran", wear: "must", apron: o.apron === false ? null : "apron", prop: OLDP, wide: 1.2, len: 2.35, shoe: "wool" }), teacher: (o) => lady(o, { who: "teacher", wear: "plum", collar: "high", wide: .94, len: 2.95 }), mother: (o) => lady(o, { who: "mother", wear: "coral", sleeve: o.sleeves === "up" ? .52 : 1 }), oldwoman: (o) => lady(o, { who: "oldwoman", wear: "dgreen", collar: "high", len: 2.95, prop: { H: 6.6, shoulder: 5.0, neck: 5.2, head: 5.94, hunch: 2 } }),
  baker: (o) => gent(o, { who: "baker", wear: "shirtY", apron: "brick", wide: 1.18, low: "pants" }), man: (o) => gent(o, { who: "man", wear: "sand", low: "pants", wide: .92 }),
  ...Object.fromEntries(Object.entries(CROWD).map(([who, g]) => [who, (o) => (g.sex === "w" ? lady(o, { who, wear: g.wear, apron: g.apron ? "apron" : null, wide: g.old ? 1.1 : 1 }) : gent(o, { who, wear: g.wear, low: g.low, wide: g.old ? 1.04 : .98 }))])) };
void stroke;
