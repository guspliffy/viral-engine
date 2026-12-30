// Movement base: THE PEOPLE of Okiku (Hokkaido, Japan). Opus 5.6, 30 Dec 2026. Tailoring as in rozafa.mjs, wardrobe.mjs, garments.mjs.
//   MAKE[who]({ id, size, snow, jacket }) -> a person every move of the base understands; shot writers use legend-ok-people.mjs.   who: hana girl (same body; snow: scarf + straw boots) | mama (snow: wool shawl) | now (light blue coat, jeans)
//   Colours come from OK.C at the moment of the call: mood(..) first, then make the person new in every frame.
import * as OK from "../../../legend-ok-look.mjs";
import { TAILOR, MAN_PROP, WOMAN_PROP } from "./bowl-of-rings.mjs";
import { head } from "../../cast/ok-heads.mjs";
import { person, ringsFor, grow, skirtOf, vNeck, throat, sleeveArt, shawl, mixc, lerp, INK, f1 } from "../wardrobe.mjs";
import { trousers, colour, scatter, scarf, wrap, bootTop, onSleeve } from "../garments.mjs";
const { BODY, vline, cline, round, ltOf, shadow, foldOn, falls, folds, lean, faces, sc } = TAILOR;
const C = OK.C, tri = (k) => colour(C[k], C[k + "S"] ?? mixc(C[k], INK, .4), C[k + "L"]), headOf = (who) => (st, a) => head({ who, ...a, expr: "calm", ...(st.face ?? {}), t: st.t ?? 0, owner: st.P.id });
const scale = (R, z, w = 1) => R.map((r) => ({ ...r, w: r.w * z * w, d: r.d * z * w })), sheet = (d, c, w) => `<path d="${d}" fill="${INK}" stroke="${INK}" stroke-width="${f1(w * 2)}" stroke-linejoin="round"/><path d="${d}" fill="${c.f}" stroke="${c.f}" stroke-width="1.5"/>`;
const ln = (P, c, w) => `<path d="M${P.map((p) => p.map(f1).join(" ")).join("L")}" stroke="${c}" stroke-width="${f1(w)}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
export const skinTones = (who) => (who === "mama" ? { f: C.mskin, s: C.mskinS, l: C.mskinL } : { f: C.skin, s: C.skinS, l: C.skinL });
const sock = (z, k = "sock") => { const c = tri(k); return { w: .15 * z, h: .19 * z, ankle: .125 * z, shaft: .13 * z, up: .42, toes: false, col: () => ({ f: c.f, d: c.d }) }; };
const straw = (z) => { const c = tri("boot"); return { w: .2 * z, h: .24 * z, ankle: .19 * z, shaft: .2 * z, up: .8, sole: c.d, top: bootTop(c, .9, .1), col: () => ({ f: c.f, d: c.d }) }; };
const KID = { H: 5.0, hip: 2.3, knee: 1.26, ankle: .2, shoulder: 3.72, neck: 3.88, head: 4.5, sw: .4, hw: .17, ua: .92, fa: .82, hand: .46, foot: .54, hunch: 0 };
// ---------- the padded house jacket: open in front, soft fat edge, small white stars, two pockets
const jackTop = (r, c, z) => { const { S, n, w, k, cam } = r, dk = mixc(c.d, INK, .2), d = [S.strip?.((v) => lerp(17, 24, v), () => 180, 0, n * .985, 12, true), S.strip?.(() => -180, (v) => lerp(-17, -24, v), 0, n * .985, 12, true)].filter(Boolean);
  return d.map((q) => sheet(q, c, w)).join("") + shadow(S, cam, 0, n, c.d, .42) + scatter(S, k * z, { rows: 5, cols: 11, r: .052, i0: n * .07, i1: n * .9, skip: (f) => Math.abs(f) < 30 }, "star", C.star) + [-1, 1].map((g) => vline(S, (v) => g * lerp(25, 32, v), 0, n * .97, dk, w * .55) + vline(S, (v) => g * lerp(17, 24, v), 0, n * .97, INK, w * .8) + foldOn(S, g * 72, n * .74, g * 46, n * .2, .06 * k * z, w, c, ltOf(cam), { light: 1 })).join(""); };
const jackLow = (r, c, z, low) => { const { Q, m, w, k, cam } = r, i1 = m * low, dk = mixc(c.d, INK, .2), d = [Q.strip((v) => lerp(17, 23, v), () => 180, 0, i1, 12, true), Q.strip(() => -180, (v) => lerp(-17, -23, v), 0, i1, 12, true)].filter(Boolean);
  return d.map((q) => sheet(q, c, w)).join("") + shadow(Q, cam, 0, i1, c.d, .42) + scatter(Q, k * z, { rows: 3, cols: 11, r: .052, i0: i1 * .2, i1: i1 * .82, turn: .5, skip: (f) => Math.abs(f) < 30 }, "star", C.star) + [-1, 1].map((g) => vline(Q, (v) => g * lerp(17, 23, v), 0, i1, INK, w * .8) + vline(Q, (v) => g * lerp(25, 31, v), 0, i1, dk, w * .55) + cline(Q, [[g * 38, i1 * .42], [g * 38, i1 * .86], [g * 66, i1 * .86], [g * 66, i1 * .42], [g * 38, i1 * .42]], dk, w * .7)).join("") + round(Q, i1 * .9, dk, w * .6); };
const bow = (r, c, z) => { const { S, k, w, n } = r, i = n * .1; if (S.seen(0, i) < .25) return ""; const [x, y] = S.pt(0, i), K = k * z, L = (g) => `<path d="M${f1(x)} ${f1(y)}q${f1(g * .1 * K)} ${f1(-.1 * K)} ${f1(g * .19 * K)} ${f1(-.03 * K)}q${f1(-g * .02 * K)} ${f1(.09 * K)} ${f1(-g * .19 * K)} ${f1(.03 * K)}z" fill="${c.f}" stroke="${INK}" stroke-width="${f1(w * .8)}" stroke-linejoin="round"/>` + ln([[x, y], [x + g * .05 * K, y + .13 * K], [x + g * .1 * K, y + .25 * K]], INK, .045 * K + w) + ln([[x, y], [x + g * .05 * K, y + .13 * K], [x + g * .1 * K, y + .25 * K]], c.f, .045 * K); return L(-1) + L(1) + `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(.045 * K)}" fill="${c.l}" stroke="${INK}" stroke-width="${f1(w * .8)}"/>`; };
function kid(o, q) {
  const z = o.size ?? 1, prop = grow({ ...MAN_PROP, ...KID }, z), SK = skinTones(q.who), g = tri("gown"), j = tri("jacket"), dk = mixc(g.d, INK, .25), NECK = { h0: prop.shoulder - .14 * z, w: 18, pow: .8, skin: SK }, sleeve = sleeveArt((A, r) => folds(A, r, j, 1)), stars = onSleeve([[.2, -.4], [.36, .35], [.55, -.3], [.72, .4], [.88, -.25]], "star", .05 * z, C.star), on = o.jacket !== false;
  const c = on ? j : g;
  return Object.assign(lean(person({
    id: o.id ?? q.who, kind: "child", prop, handLen: .47 * z, headSize: z, skin: SK, hangOut: .23 * z, neckR: .13 * z, rings: ringsFor(prop, BODY.man, { w: (on ? .94 : .82) * z, d: (on ? .96 : .82) * z, n: 13 }), waist: prop.hip + .3 * z, skirtLen: 2.2 * z, onePiece: true, faces: faces(),
    top: { c: g, marks: (r) => shadow(r.S, r.cam, 0, r.n, g.d, .5) + vNeck(r, NECK) + vline(r.S, 0, r.n * .1, r.n * .8, dk, r.w * .6), over: (r) => (on ? jackTop(r, j, z) + bow(r, j, z) : "") },
    skirt: { rings: scale(skirtOf([[0, .42, .36], [.2, .47, .41], [.6, .52, .44], [1, .58, .5]], 12), z, 1), c: g, marks: (r) => shadow(r.Q, r.cam, 0, r.m, g.d, .45) + falls(r.Q, r.m, r.k, r.w, g, [[-8, .3, 1, 7], [16, .35, 1, 6], [-34, .4, 1, 7], [42, .3, 1, 6], [66], [-64], [96], [-98], [130], [-132], [176]]) + round(r.Q, r.m * .94, dk, r.w * .6), over: (r) => (on ? jackLow(r, j, z, .4) : "") },
    belt: { c: { f: c.f, d: c.d }, low: -.02 * z, high: .02 * z, wide: 1.0 }, collar: (r) => ({ front: throat(r, { w: 16, skin: SK, up: .12 * z }) + (o.snow ? scarf(r, tri("scarf"), { wide: .92, tail: 30, len: .9 * z, half: 13 }) : "") }),
    arm: { widths: sc(on ? [.23, .26, .27, .22] : [.19, .2, .2, .15], z), cloth: () => c, cuff: .1 * z, inside: (r) => (sleeve.inside?.(r) ?? "") + (on ? stars(r) : ""), foreInside: (r) => (sleeve.foreInside?.(r) ?? "") + (on ? stars({ ...r, fore: true }) : "") }, leg: { top: { h: prop.hip + .1 * z, w: .24 * z, d: .22 * z }, r: [.14 * z, .115 * z, .1 * z], hem: .98 }, foot: o.snow ? straw(z) : sock(z), bareLegs: true, legC: { f: C.sock, d: C.sockS }, head: headOf(q.who),
  })), { who: q.who, wears: q.who, armC: c });
}
// ---------- Mama: indigo work kimono with a small pattern, white collar, white apron with a cloth band
function mama(o) {
  const z = o.size ?? 1, prop = grow({ ...WOMAN_PROP, H: 6.3 }, z), SK = skinTones("mama"), c = tri("indigo"), ap = tri("apron"), dk = mixc(c.d, INK, .3), dash = (X, k, i0, i1, rows) => scatter(X, k * z, { rows, cols: 15, r: .034, i0, i1 }, "cross", C.indigoL);
  const apron = (r) => { const { Q, m, k, w } = r, e = (v) => lerp(40, 46, v), i1 = m * .8, d = Q.strip((v) => -e(v), (v) => e(v), 0, i1, 12, true); return d ? sheet(d, ap, w) + shadow(Q, r.cam, 0, i1, ap.d, .3) + [-26, -9, 10, 27].map((f, j) => foldOn(Q, f * .8, .02 * m, f * 1.1, i1 * (.5 + .1 * j), .035 * k * z, w * .8, ap, ltOf(r.cam), { light: j % 2, wob: 1 })).join("") + cline(Q, Array.from({ length: 9 }, (_, i) => [lerp(-44, 44, i / 8), i1 * .95]), ap.d, w * .6) : ""; };
  return Object.assign(lean(person({
    id: o.id ?? "mama", kind: "woman", prop, handLen: .5 * z, headSize: z, skin: SK, hangOut: .25 * z, neckR: .13 * z, rings: ringsFor(prop, BODY.woman, { w: 1.06 * z, d: 1.04 * z, n: 15 }), waist: prop.hip + .42 * z, skirtLen: 3.1 * z, onePiece: true, faces: faces(),
    top: { c, marks: (r) => { const { S, n, k, w, cam } = r; return shadow(S, cam, 0, n, c.d, .5) + dash(S, k, n * .1, n * .9, 5) + wrap(r, { h0: prop.shoulder - .62 * z, w: 27, band: 11, c: C.apron, skin: SK, to: -34 }) + [-1, 1].map((g) => foldOn(S, g * 40, n * .5, g * 22, n * .06, .05 * k * z, w, c, ltOf(cam))).join(""); }, over: (r) => (o.snow ? shawl(r, { c: tri("shawl"), pat: mixc(C.shawl, INK, .35), front: prop.shoulder - .95 * z, back: prop.shoulder - .8 * z, side: prop.shoulder - .5 * z }) : "") },
    skirt: { rings: scale(skirtOf([[0, .42, .35], [.12, .5, .42], [.35, .56, .47], [1, .55, .48]], 14), z, 1), c, marks: (r) => shadow(r.Q, r.cam, 0, r.m, c.d, .45) + dash(r.Q, r.k, r.m * .06, r.m * .95, 7) + vline(r.Q, (v) => 26 - 6 * v, 0, r.m, dk, r.w * .9) + falls(r.Q, r.m, r.k, r.w, c, [[52, .3, 1, 7], [-52, .3, 1, 7], [84], [-84], [120], [-124], [170]]) + round(r.Q, r.m * .96, dk, r.w * .7), over: apron },
    belt: { c: { f: ap.f, d: ap.d }, low: -.14 * z, high: .12 * z, wide: 1.06 }, collar: (r) => ({ front: throat(r, { w: 24, skin: SK, up: .12 * z }) }),
    arm: { widths: sc([.23, .27, .28, .24], z), cloth: () => c, cuff: .1 * z, ...sleeveArt((A, q) => folds(A, q, c, 1)) }, leg: { top: { h: prop.hip + .1 * z, w: .3 * z, d: .26 * z }, r: [.16 * z, .12 * z, .1 * z], hem: .98 }, foot: o.snow ? straw(z * 1.05) : sock(z, "gown"), bareLegs: true, legC: { f: C.gown, d: C.gownS }, head: headOf("mama"),
  })), { who: "mama", wears: "mama", armC: c });
}
// ---------- the girl of today: a light blue puffer coat, jeans, boots
function now(o) {
  const z = o.size ?? 1, prop = grow({ ...MAN_PROP, ...KID }, z), SK = skinTones("now"), c = tri("coat"), lo = tri("jeans"), dk = mixc(c.d, INK, .25);
  return Object.assign(lean(person({
    id: o.id ?? "now", kind: "child", prop, handLen: .47 * z, headSize: z, skin: SK, hangOut: .25 * z, neckR: .13 * z, rings: ringsFor(prop, BODY.man, { w: 1.02 * z, d: 1.04 * z, n: 13 }), waist: prop.hip + .3 * z, skirtLen: .62 * z, onePiece: true, faces: faces(),
    top: { c, marks: (r) => { const { S, n, k, w, cam } = r; return shadow(S, cam, 0, n, c.d, .5) + [.16, .36, .56, .76].map((v) => round(S, n * v, dk, w * .9) + round(S, n * (v + .035), c.l, w * .6)).join("") + vline(S, 0, 0, n, INK, w * .8) + vNeck(r, { h0: prop.shoulder - .06 * z, w: 16, pow: .8, skin: SK }); } },
    skirt: { rings: scale(skirtOf([[0, .52, .45], [1, .55, .48]], 5), z, 1), c, marks: (r) => shadow(r.Q, r.cam, 0, r.m, c.d, .5) + round(r.Q, r.m * .45, dk, r.w * .9) + round(r.Q, r.m * .93, dk, r.w * .7) + vline(r.Q, 0, 0, r.m, INK, r.w * .8) },
    belt: { c: { f: c.f, d: c.d }, low: -.02 * z, high: .02 * z, wide: 1 }, collar: (r) => ({ front: throat(r, { w: 15, skin: SK, up: .12 * z }) + scarf(r, c, { wide: .9, tail: null }) }),
    arm: { widths: sc([.25, .28, .28, .2], z), cloth: () => c, cuff: .1 * z, ...sleeveArt((A, q) => folds(A, q, c, 1)) }, leg: trousers(prop, { up: .1 * z, w: .44 * z, d: .38 * z, r: sc([.22, .17, .14], z), hem: .86 }), legC: { f: lo.f, d: lo.d }, foot: { w: .17 * z, h: .22 * z, ankle: .15 * z, shaft: .16 * z, up: .5, sole: mixc(C.woodD, INK, .4), col: () => ({ f: C.woodL, d: C.woodD }) }, head: headOf("now"),
  })), { who: "now", wears: "now", armC: c });
}
export const MAKE = { hana: (o) => kid(o, { who: "hana" }), girl: (o) => kid(o, { who: "girl" }), mama, now };
