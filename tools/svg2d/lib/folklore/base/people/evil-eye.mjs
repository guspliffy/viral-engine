// Movement base: THE PEOPLE of The Evil Eye (Mexico). Opus 5.6, 30 Dec 2026. Tailoring from rozafa.mjs / bowl-of-rings.mjs, wardrobe.mjs.
//   MAKE[who]({ id, size }) -> a person every move of the base understands; shot writers use legend-ee-people.mjs.   who: elena (yellow Sunday dress, a year too small) elenaN (long ivory nightdress, bare feet) mama gran g1 (green) g2 (vest) g3 (white shirt, sandals)
//   Colours come from SL.M at the moment of the call: mood(..) first, then make the person new in every frame.
import * as SL from "../../../legend-ee-look.mjs";
import { TAILOR, MAN_PROP, WOMAN_PROP } from "./bowl-of-rings.mjs";
import { head, skinOf } from "../../cast/ee-heads.mjs";
import { person, ringsFor, grow, skirtOf, vNeck, throat, roundCollar, sleeveArt, mixc, lerp, clamp, INK, f1 } from "../wardrobe.mjs";
import { trousers, colour, zigzag } from "../garments.mjs";
const { BODY, stroke, vline, cline, round, band, ltOf, shadow, btn, foldOn, falls, folds, lean, faces, sc, h01 } = TAILOR;
const tri = (k) => colour(SL.M[k], SL.M[k + "S"], SL.M[k + "L"]), headOf = (who) => (st, a) => head({ who, ...a, expr: "calm", ...(st.face ?? {}), t: st.t ?? 0, owner: st.P.id });
const bareFoot = (z, w, h, SK) => ({ w: w * z, h: h * z, ankle: w * .76 * z, shaft: w * .76 * z, up: .42, toes: false, col: () => ({ f: SK.f, d: SK.s }) }), shoe = (z, k = "shoeB", w = .15) => { const c = tri(k); return { w: w * z, h: .2 * z, ankle: .12 * z, shaft: .13 * z, up: .4, sole: mixc(c.d, INK, .4), col: () => ({ f: c.f, d: c.d }) }; };
const plainSleeve = (c, a = 1) => sleeveArt((A, q) => folds(A, q, c, a)), scale = (R, z, w = 1) => R.map((r) => ({ ...r, w: r.w * z * w, d: r.d * z * w }));
const sheet = (d, c, w) => `<path d="${d}" fill="${INK}" stroke="${INK}" stroke-width="${f1(w * 2)}" stroke-linejoin="round"/><path d="${d}" fill="${c.f}" stroke="${c.f}" stroke-width="1.5"/>`;
const deep = (c, S, cam, n) => shadow(S, cam, 0, n, c.d, .5);
const skinArm = (SK, z, c, to, ws) => ({ widths: sc([.135, .13, .115, .085], z), cloth: () => ({ f: SK.f, d: SK.s, l: SK.l }), cuff: 0, bare: true, over: { to, widths: sc(ws, z), cloth: () => c, cuff: .05 * z } });
function cardiOn(r, c, z) { const { S, n, w, k, cam } = r, dk = mixc(c.d, INK, .25), d = [S.strip?.((v) => lerp(33, 26, v), () => 180, 0, n * .985, 10, true), S.strip?.(() => -180, (v) => lerp(-33, -26, v), 0, n * .985, 10, true)].filter(Boolean); return d.map((q) => sheet(q, c, w)).join("") + [44, 60, 78, 100, 126, 152, 176].flatMap((f) => [f, -f]).map((f) => vline(S, f, 0, n * .9, c.d, w * .55, .55)).join("") + [-1, 1].map((g) => vline(S, (v) => g * lerp(36, 30, v), 0, n * .97, dk, w * .6) + foldOn(S, g * 70, n * .74, g * 44, n * .1, .06 * k * z, w, c, ltOf(cam), { light: 1 })).join("") + round(S, n * .1, dk, w * .6); }

const ln = (P, c, w) => `<path d="M${P.map((p) => p.map(f1).join(" ")).join("L")}" stroke="${c}" stroke-width="${f1(w)}" fill="none" stroke-linecap="round"/>`;

const D2R = Math.PI / 180, lin = (r) => ltOf(r.cam);
// a lace collar: two soft rounds with a scalloped edge
const laceCollar = (r, z, big = 1) => { const { S, n, w } = r, c = tri("lace"), e = (f) => n * (.985 - (.2 + .07 * Math.cos(f * D2R)) * big), d = S.strip?.(() => -74, () => 74, 0, 1, 2, true); void d; const P = Array.from({ length: 23 }, (_, i) => { const f = lerp(-104, 104, i / 22); return S.pt(f, e(f) - (i % 2 ? .022 : 0) * n); }), T = Array.from({ length: 9 }, (_, i) => S.pt(lerp(100, -100, i / 8), n * 1.0)); return `<path d="M${[...P, ...T].map((p) => p.slice(0, 2).map(f1).join(" ")).join("L")}Z" fill="${c.f}" stroke="${INK}" stroke-width="${f1(w * .9)}" stroke-linejoin="round"/>` + cline(S, Array.from({ length: 9 }, (_, i) => [lerp(-70, 70, i / 8), n * (1 - .12 * big)]), c.d, w * .55); };
// ---------- women: a dress of one colour, tight above, wide below
function lady(o, q) {
  const z = o.size ?? 1, prop = grow({ ...WOMAN_PROP, H: 6.4, ...(q.prop ?? {}) }, z), SK = skinOf(q.who), c = tri(q.wear), sk = tri(q.skirt ?? q.wear), dk = mixc(sk.d, INK, .35), W = q.wide ?? 1, ap = q.apron ? tri(q.apron) : null, NECK = { h0: prop.shoulder - (q.neck ?? .14) * z, w: q.neckW ?? 24, pow: .7, skin: SK };
  const apr = (r) => { const { Q, m, k, w } = r, e = (v) => lerp(34, 44, v), i1 = m * .84, d = Q.strip((v) => -e(v), (v) => e(v), 0, i1, 12, true); if (!d) return ""; const pk = Q.strip(() => 4, () => 30, m * .3, m * .5, 6, true); return sheet(d, ap, w) + [-26, -8, 14, 32].map((f, j) => foldOn(Q, f * .8, .02 * m, f * 1.1, i1 * (.5 + .4 * h01(j)), .04 * k * z, w * .8, ap, ltOf(r.cam), { light: j % 2, wob: 1 })).join("") + (pk ? sheet(pk, ap, w * .7) + cline(Q, [[4, m * .33], [17, m * .335], [30, m * .33]], ap.d, w * .7) : ""); };
  const shawl = (r) => { const { S, n, w, k, cam } = r, s0 = tri("shawl"), st = tri("stripe"), d = [S.strip?.((v) => lerp(30, 6, v), () => 180, n * .2, n * 1.0, 10, true), S.strip?.(() => -180, (v) => lerp(-6, -30, v), n * .2, n * 1.0, 10, true), S.strip?.((v) => lerp(-60, -36, v), (v) => lerp(40, -4, v), n * .22, n * .98, 10, true)].filter(Boolean); return d.map((e) => sheet(e, s0, w)).join("") + [-1, 1].flatMap((g) => [.08, .2, .34, .5].map((e) => vline(S, (v) => g * lerp(38 + e * 130, 10 + e * 150, v), n * .24, n * .96, e === .2 ? st.f : st.d, w * (e === .2 ? .9 : .5)))).join("") + cline(S, Array.from({ length: 9 }, (_, i) => [lerp(-50, 34, i / 8), n * lerp(.3, .94, i / 8)]), st.d, w * .5) + cline(S, Array.from({ length: 9 }, (_, i) => [lerp(-54, 26, i / 8), n * lerp(.4, .95, i / 8)]), st.f, w * .8) + foldOn(S, 60, n * .8, 24, n * .3, .06 * k * z, w, s0, ltOf(cam), { light: 1 }); };
  return Object.assign(lean(person({
    id: o.id ?? q.who, kind: "woman", prop, handLen: .5 * z, headSize: z, skin: SK, hangOut: .26 * z * W, neckR: .13 * z, rings: ringsFor(prop, BODY.woman, { w: 1.05 * z * W, d: 1.02 * z * W, n: 15 }), waist: prop.hip + .42 * z, skirtLen: (q.len ?? 2.95) * z, faces: faces(),
    top: { c, marks: (r) => { const { S, n, k, w, cam } = r; return deep(c, S, cam, n) + vNeck(r, NECK) + [-1, 1].map((g) => foldOn(S, g * 24, n * .42, g * 14, n * .04, .05 * k * z, w, c, ltOf(cam)) + foldOn(S, g * 52, n * .7, g * 30, n * .2, .05 * k * z, w, c, ltOf(cam), { light: 1 })).join(""); }, over: (r) => (q.lace ? laceCollar(r, z) : "") + (q.shawl ? shawl(r) : "") },
    skirt: { rings: scale(skirtOf([[0, .4, .33], [.12, .5, .42], [.35, .62, .52], [.62, .76, .62], [.85, .9, .74], [1, .98, .8]], 14), z, W), c: sk, marks: (r) => shadow(r.Q, r.cam, 0, r.m, sk.d, .45) + falls(r.Q, r.m, r.k, r.w, sk, [[-6, .1, 1, 9], [22, .2, 1, 9], [-34, .12, 1, 10], [50, .15, 1, 10], [-62, .2, 1, 9], [78, .15, 1, 9], [-90], [106, .3, 1, 9], [-120], [140, .3, 1, 9], [-152], [176]]) + round(r.Q, r.m * .965, dk, r.w * .7), ...(ap ? { over: apr } : {}) },
    belt: { c: { f: (ap ?? sk).d, d: INK }, low: -.12 * z, high: .03 * z, wide: 1.04 },
    collar: (r) => ({ front: throat(r, { w: q.neckW ? 26 : 22, skin: SK, up: .12 * z }) }),
    arm: { widths: sc(q.puff ? [.3, .3, .24, .15] : [.23, .25, .24, .16], z * lerp(1, W, .6)), cloth: () => c, cuff: .1 * z, ...plainSleeve(c) }, leg: { top: { h: prop.hip + .1 * z, w: .3 * z, d: .26 * z }, r: [.16 * z, .12 * z, .09 * z], hem: .98 }, foot: shoe(z, "shoeB", .14), bareLegs: true, legC: { f: SK.f, d: SK.s }, head: headOf(q.who),
  })), { who: q.who, wears: q.who });
}
// ---------- men
function gent(o, q) {
  const z = o.size ?? 1, W = q.wide ?? 1, prop = grow({ ...MAN_PROP, ...(q.prop ?? {}) }, z), SK = skinOf(q.who), c = tri("shirt"), dk = mixc(c.d, INK, .4), lo = tri("trouM"), vs = q.vest ? tri(q.vest) : null, NECK = { h0: prop.shoulder - .24 * z, w: 13, pow: .8, skin: SK };
  return Object.assign(lean(person({
    id: o.id ?? q.who, kind: "man", prop, handLen: .58 * z, headSize: z, skin: SK, hangOut: .27 * z * W, neckR: .18 * z, rings: ringsFor(prop, BODY.man, { w: 1.08 * z * W, d: 1.06 * z * W, n: 14 }), waist: prop.hip + .34 * z, skirtLen: .4 * z, onePiece: !!q.out, faces: faces(),
    top: { c, marks: (r) => { const { S, n, k, w, cam } = r; return deep(c, S, cam, n) + vNeck(r, NECK) + vline(S, 0, n * .05, n * .72, dk, w * .7) + [-1, 1].map((g) => foldOn(S, g * 20, n * .5, g * 12, n * .04, .05 * k * z, w, c, ltOf(cam))).join(""); }, over: (r) => (vs ? cardiOn(r, vs, z) : "") + roundCollar(r, c, { y: -.02 * z, h: .05 * z }) },
    skirt: { rings: scale(skirtOf([[0, .5, .4], [1, .52, .43]], 4), z, W), c: q.out ? c : lo, marks: (r) => shadow(r.Q, r.cam, 0, r.m, (q.out ? c : lo).d, .5) + falls(r.Q, r.m, r.k, r.w * .9, q.out ? c : lo, [[12], [-20], [-66], [72], [104], [-104]]) },
    belt: { c: q.out ? { f: c.d, d: c.d } : { f: M2("shoeB"), d: INK }, low: q.out ? -.01 * z : -.05 * z, high: q.out ? .01 * z : .07 * z, wide: 1.03 }, collar: (r) => ({ front: throat(r, { w: 13, skin: SK, up: .14 * z }) }),
    arm: { widths: sc([.26, .28, .26, .17], z * lerp(1, W, .7)), cloth: () => c, cuff: .12 * z, ...plainSleeve(c) },
    leg: trousers(prop, { up: .1 * z, w: .54 * z * W, d: .42 * z, r: sc([.28, .2, .15], z), hem: .92 }), legC: { f: lo.f, d: lo.d }, legMarks: ({ G, a, k, w }) => foldOn(G, a === "L" ? -10 : 10, G.n * .5, a === "L" ? 24 : -24, G.n * .44, .03 * k * z, w, lo, 1), foot: shoe(z, "shoeB", .16), head: headOf(q.who),
  })), { who: q.who, wears: q.who });
}
const M2 = (k) => SL.M[k];
// ---------- Elena: the yellow dress (wrists and knees show) or the long nightdress
const KID = { H: 5.0, hip: 2.24, knee: 1.22, ankle: .2, shoulder: 3.72, neck: 3.9, head: 4.5, sw: .38, hw: .17, ua: .92, fa: .82, hand: .46, foot: .5, hunch: 0 };
function girl(o, night) {
  const z = o.size ?? 1, prop = grow({ ...WOMAN_PROP, ...KID }, z), SK = skinOf("elena"), c = tri(night ? "ivory" : "yel"), dk = mixc(c.d, INK, .3), NECK = { h0: prop.shoulder - .06 * z, w: 18, pow: .8, skin: SK };
  const sleeve = night ? { widths: sc([.2, .23, .24, .15], z), cloth: () => c, cuff: .07 * z, ...plainSleeve(c) } : skinArm(SK, z, c, .56, [.24, .27, .24, .16]);
  return Object.assign(lean(person({
    id: o.id ?? "elena", kind: "child", prop, handLen: .46 * z, headSize: z, skin: SK, hangOut: .2 * z, neckR: .115 * z, rings: ringsFor(prop, BODY.woman, { w: .82 * z, d: .84 * z, n: 13 }), waist: prop.hip + (night ? .62 : .44) * z, skirtLen: (night ? 2.42 : 1.36) * z, faces: faces(),
    top: { c, marks: (r) => { const { S, n, k, w, cam } = r; return deep(c, S, cam, n) + vNeck(r, NECK) + vline(S, 0, n * .2, n * .8, dk, w * .55) + [.35, .55, .75].map((v) => { const p = S.pt(0, n * v); return S.seen(0, n * v) > .2 ? `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(.022 * k * z)}" fill="${c.l}" stroke="${dk}" stroke-width="${f1(w * .5)}"/>` : ""; }).join("") + [-1, 1].map((g) => foldOn(S, g * 58, n * .74, g * 34, n * .14, .06 * k * z, w, c, ltOf(cam), { light: 1 }) + foldOn(S, g * 26, n * .5, g * 14, n * .1, .05 * k * z, w, c, ltOf(cam))).join(""); }, over: (r) => laceCollar(r, z, night ? .55 : .95) },
    skirt: { rings: scale(skirtOf(night ? [[0, .36, .31], [.3, .46, .38], [.7, .56, .46], [1, .62, .5]] : [[0, .36, .3], [.15, .5, .42], [.5, .6, .5], [1, .68, .56]], 10), z, 1), c, marks: (r) => shadow(r.Q, r.cam, 0, r.m, c.d, .42) + falls(r.Q, r.m, r.k, r.w, c, [[-8, .0, 1, 7], [16, .05, 1, 6], [-34, .02, 1, 7], [42, .04, 1, 6], [66], [-64], [96], [-98], [130], [-132], [176]]) + round(r.Q, r.m * .9, dk, r.w * .6) + (night ? "" : round(r.Q, r.m * .8, c.d, r.w * .6)) },
    belt: { c: night ? { f: c.d, d: c.d } : { f: c.d, d: dk }, low: night ? -.01 * z : -.05 * z, high: night ? .012 * z : .06 * z, wide: 1.03 }, collar: (r) => ({ front: throat(r, { w: 17, skin: SK, up: .1 * z }) }),
    arm: sleeve, leg: { top: { h: prop.hip + .1 * z, w: .24 * z, d: .22 * z }, r: [.135 * z, .1 * z, .074 * z], hem: .98 }, foot: night ? bareFoot(z, .125, .15, SK) : shoe(z, "shoeB", .125), bareLegs: true, legC: { f: SK.f, d: SK.s }, head: headOf("elena"),
  })), { who: "elena", wears: night ? "elenaN" : "elena" });
}
export const MAKE = {
  elena: (o) => girl(o, false), elenaN: (o) => girl(o, true),
  mama: (o) => lady(o, { who: "mama", wear: "petrol", lace: true, neckW: 26, neck: .2 }),
  gran: (o) => lady(o, { who: "gran", wear: "shawl", skirt: "skirtG", apron: "apronG", shawl: true, wide: 1.22, len: 2.5, prop: { H: 5.5, hip: 2.62, knee: 1.42, shoulder: 4.2, neck: 4.4, head: 5.0, ua: 1.05, fa: .95 } }),
  g1: (o) => lady(o, { who: "g1", wear: "greenD", neckW: 34, neck: .3, puff: true, wide: .96 }), g2: (o) => gent(o, { who: "g2", vest: "vestM", wide: 1.16 }), g3: (o) => gent(o, { who: "g3", wide: .92, out: true }),
};
void stroke; void btn; void clamp; void zigzag; void lin; void band; void ln;
