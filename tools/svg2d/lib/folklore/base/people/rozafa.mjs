// Movement base: THE PEOPLE of Rozafa (Shkodër, Albania). Opus 5.6, 29 Dec 2026. Tailoring from planchada.mjs / bowl-of-rings.mjs, wardrobe.mjs.
//   MAKE[who]({ id, size }) -> a person every move of the base understands; shot writers use legend-roz-people.mjs.   who: luan (long shirt, red sash, bare feet) father mo (bell skirt, red apron with black zigzags) aunt w2 b1 b2
//   Colours come from SL.M at the moment of the call: mood(..) first, then make the person new in every frame.
import * as SL from "../../../legend-roz-look.mjs";
import { TAILOR, MAN_PROP, WOMAN_PROP } from "./bowl-of-rings.mjs";
import { head, skinOf } from "../../cast/roz-heads.mjs";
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

// a woven sash, wrapped twice, its fringe hanging at the hip
const sashOn = (q, c, z, side = 1) => { const { S, k, w } = q; if (S.seen(side * 40, 0) < .1) return ""; const p = S.pt(side * 40, 0), g = [[0, 0], [.13, 0], [.17, .5], [.12, .56], [.05, .52], [-.01, .57], [-.05, .5]].map(([x, y]) => `${f1(p[0] + x * k * z)} ${f1(p[1] + y * k * z)}`); return `<path d="M${g.join("L")}Z" fill="${c.f}" stroke="${INK}" stroke-width="${f1(w)}" stroke-linejoin="round"/>` + ln([[p[0] + .02 * k * z, p[1] + .36 * k * z], [p[0] + .14 * k * z, p[1] + .36 * k * z]], c.d, w * .8); };
const ln = (P, c, w) => `<path d="M${P.map((p) => p.map(f1).join(" ")).join("L")}" stroke="${c}" stroke-width="${f1(w)}" fill="none" stroke-linecap="round"/>`;
// HER apron: bright red wool, three black bands of zigzag. The same cloth lies on Luan's bed every night (legend-roz-set: quilt)
function apronOn(q, c, z, o = {}) { const { Q, m, k, w } = q, e = (v) => lerp(30, 40, v), i1 = m * (o.low ?? .86), d = Q.strip((v) => -e(v), (v) => e(v), 0, i1, 12, true); if (!d) return ""; let s = sheet(d, c, w); const zz = tri("zig");
  if (o.zig) for (const v of [.3, .56, .84]) { const h = .055, f = (u) => u * e(v) * .93; for (const g of [-1, 1]) s += cline(Q, Array.from({ length: 9 }, (_, i) => [f(i / 4 - 1), i1 * (v + g * h)]), zz.f, w * 1.5); s += cline(Q, Array.from({ length: 13 }, (_, i) => [f(i / 6 - 1), i1 * (v + (i % 2 ? 1 : -1) * h * .55)]), zz.f, w * 1.9); }
  return s + [-24, -7, 12, 26].map((f, j) => foldOn(Q, f * .8, .02 * m, f * 1.1, i1 * (.5 + .4 * h01(j)), .04 * k * z, w * .8, c, ltOf(q.cam), { light: j % 2, wob: 1 })).join(""); }
// ---------- women: blouse, sleeveless vest, the bell-shaped wool skirt with its wavy hem (xhubleta)
function lady(o, q) {
  const z = o.size ?? 1, prop = grow({ ...WOMAN_PROP, H: 6.4, ...(q.prop ?? {}) }, z), SK = skinOf(q.who), c = tri(q.wear), sk = tri(q.skirt), vs = tri(q.vest), dk = mixc(sk.d, INK, .35), W = q.wide ?? 1, ap = q.apron ? tri(q.apron) : null, NECK = { h0: prop.shoulder - .22 * z, w: 24, pow: .7, skin: SK };
  return Object.assign(lean(person({
    id: o.id ?? q.who, kind: "woman", prop, handLen: .5 * z, headSize: z, skin: SK, hangOut: .26 * z * W, neckR: .13 * z, rings: ringsFor(prop, BODY.woman, { w: 1.05 * z * W, d: 1.02 * z * W, n: 15 }), waist: prop.hip + .42 * z, skirtLen: (q.len ?? 2.95) * z, onePiece: true, faces: faces(),
    top: { c, marks: (r) => { const { S, n, k, w, cam } = r; return deep(c, S, cam, n) + vNeck(r, NECK) + [-1, 1].map((g) => foldOn(S, g * 24, n * .42, g * 14, n * .04, .05 * k * z, w, c, ltOf(cam))).join(""); }, over: (r) => cardiOn(r, vs, z) },
    skirt: { rings: scale(skirtOf([[0, .4, .33], [.12, .5, .42], [.35, .62, .52], [.62, .78, .64], [.85, .98, .8], [1, 1.1, .92]], 14), z, W), c: sk, marks: (r) => shadow(r.Q, r.cam, 0, r.m, sk.d, .45) + [.16, .3, .44, .58, .72, .86].map((v, i) => round(r.Q, r.m * v, i % 2 ? sk.l : dk, r.w * (i % 2 ? .6 : 1))).join("") + falls(r.Q, r.m, r.k, r.w, sk, [[-6, .3, 1, 9], [22, .4, 1, 9], [-34, .35, 1, 10], [50, .3, 1, 10], [-62, .4, 1, 9], [78, .35, 1, 9], [-90], [106, .3, 1, 9], [-120], [140, .3, 1, 9], [-152], [176]]), ...(ap ? { over: (r) => apronOn(r, ap, z, { zig: q.zig }) } : {}) },
    belt: { c: { f: (ap ?? sk).d, d: INK }, low: -.17 * z, high: .06 * z, wide: 1.05 },
    collar: (r) => ({ front: roundCollar(r, c, { y: -.02 * z, h: .03 * z }) + throat(r, { w: 22, skin: SK, up: .12 * z }) }),
    arm: { widths: sc([.23, .25, .25, .17], z * lerp(1, W, .6)), cloth: () => c, cuff: .1 * z, ...plainSleeve(c) }, leg: { top: { h: prop.hip + .1 * z, w: .3 * z, d: .26 * z }, r: [.16 * z, .12 * z, .09 * z], hem: .98 }, foot: shoe(z, "shoeB", .14), bareLegs: true, legC: { f: SK.f, d: SK.s }, head: headOf(q.who),
  })), { who: q.who, wears: q.who });
}
// ---------- men: white shirt, black sleeveless vest, white wool trousers with black braid, sash, soft leather shoes
function gent(o, q) {
  const z = o.size ?? 1, W = q.wide ?? 1, prop = grow({ ...MAN_PROP, ...(q.prop ?? {}) }, z), SK = skinOf(q.who), c = tri("shirt"), dk = mixc(c.d, INK, .4), lo = tri("wool"), vs = tri(q.vest ?? "vest"), sa = tri(q.sash ?? "wine"), br = tri("braidB"), NECK = { h0: prop.shoulder - .34 * z, w: 14, pow: .8, skin: SK };
  return Object.assign(lean(person({
    id: o.id ?? q.who, kind: "man", prop, handLen: .58 * z, headSize: z, skin: SK, hangOut: .27 * z * W, neckR: .18 * z, rings: ringsFor(prop, BODY.man, { w: 1.08 * z * W, d: 1.06 * z * W, n: 14 }), waist: prop.hip + .34 * z, skirtLen: .42 * z, onePiece: true, faces: faces(),
    top: { c, marks: (r) => { const { S, n, k, w, cam } = r; return deep(c, S, cam, n) + vNeck(r, NECK) + vline(S, 0, n * .05, n * .72, dk, w * .7) + [-1, 1].map((g) => foldOn(S, g * 20, n * .5, g * 12, n * .04, .05 * k * z, w, c, ltOf(cam))).join(""); }, over: (r) => cardiOn(r, vs, z) + [-1, 1].map((g) => vline(r.S, (v) => g * lerp(41, 35, v), 0, r.n * .95, sa.f, r.w * .9)).join("") },
    skirt: { rings: scale(skirtOf([[0, .52, .42], [1, .54, .45]], 4), z, W), c: lo, marks: (r) => shadow(r.Q, r.cam, 0, r.m, lo.d, .5) + falls(r.Q, r.m, r.k, r.w * .9, lo, [[12], [-20], [-66], [72], [104], [-104]]) + [-1, 1].map((g) => vline(r.Q, g * 86, 0, r.m, br.f, r.w * 3)).join("") },
    belt: { c: { f: sa.f, d: sa.d }, low: -.08 * z, high: .16 * z, wide: 1.06, art: (r) => sashOn(r, sa, z, q.sashSide ?? 1) }, collar: (r) => ({ front: throat(r, { w: 13, skin: SK, up: .14 * z }) }),
    arm: { widths: sc([.26, .28, .27, .18], z * lerp(1, W, .7)), cloth: () => c, cuff: .12 * z, ...plainSleeve(c) },
    leg: trousers(prop, { up: .1 * z, w: .54 * z * W, d: .42 * z, r: sc([.28, .2, .14], z), hem: .9 }), legC: { f: lo.f, d: lo.d }, legMarks: ({ G, a, k, w }) => vline(G, a === "L" ? 62 : -62, 0, G.n * .97, br.f, .05 * k * z + w) + foldOn(G, a === "L" ? -10 : 10, G.n * .5, a === "L" ? 24 : -24, G.n * .44, .03 * k * z, w, lo, 1), foot: shoe(z, "shoeB", .16), head: headOf(q.who),
  })), { who: q.who, wears: q.who });
}
// ---------- Luan: his father's old shirt down to the knees, a dark red sash, bare legs and feet
const KID = { H: 5.0, hip: 2.24, knee: 1.22, ankle: .2, shoulder: 3.72, neck: 3.9, head: 4.5, sw: .4, hw: .17, ua: .92, fa: .82, hand: .46, foot: .56, hunch: 0 };
function kid(o, q) {
  const z = o.size ?? 1, prop = grow({ ...MAN_PROP, ...KID }, z), SK = skinOf(q.who), c = tri("shirt"), dk = mixc(c.d, INK, .4), sa = tri("sash"), NECK = { h0: prop.shoulder - .26 * z, w: 16, pow: .8, skin: SK };
  return Object.assign(lean(person({
    id: o.id ?? q.who, kind: "child", prop, handLen: .48 * z, headSize: z, skin: SK, hangOut: .2 * z, neckR: .13 * z, rings: ringsFor(prop, BODY.man, { w: .84 * z, d: .84 * z, n: 13 }), waist: prop.hip + .3 * z, skirtLen: 1.45 * z, onePiece: true, faces: faces(),
    top: { c, marks: (r) => { const { S, n, k, w, cam } = r; return deep(c, S, cam, n) + vNeck(r, NECK) + vline(S, 0, n * .34, n * .72, dk, w * .7) + [-1, 1].map((g) => foldOn(S, g * 58, n * .74, g * 34, n * .14, .06 * k * z, w, c, ltOf(cam), { light: 1 }) + foldOn(S, g * 26, n * .5, g * 14, n * .1, .05 * k * z, w, c, ltOf(cam))).join(""); } },
    skirt: { rings: scale(skirtOf([[0, .38, .32], [.2, .43, .36], [.6, .48, .4], [1, .53, .45]], 8), z, 1), c, marks: (r) => shadow(r.Q, r.cam, 0, r.m, c.d, .45) + falls(r.Q, r.m, r.k, r.w, c, [[-8, .05, 1, 7], [16, .1, 1, 6], [-34, .06, 1, 7], [42, .08, 1, 6], [66], [-64], [96], [-98], [130], [-132], [176]]) + round(r.Q, r.m * .93, dk, r.w * .6) },
    belt: { c: { f: sa.f, d: sa.d }, low: -.06 * z, high: .11 * z, wide: 1.06, art: (r) => sashOn(r, sa, z * .8, -1) }, collar: (r) => ({ front: throat(r, { w: 15, skin: SK, up: .12 * z }) }),
    arm: { widths: sc([.2, .22, .22, .16], z), cloth: () => c, cuff: .09 * z, ...plainSleeve(c) }, leg: { top: { h: prop.hip + .1 * z, w: .24 * z, d: .22 * z }, r: [.14 * z, .105 * z, .078 * z], hem: .98 }, foot: bareFoot(z, .13, .16, SK), bareLegs: true, legC: { f: SK.f, d: SK.s }, head: headOf(q.who),
  })), { who: q.who, wears: q.who });
}
export const MAKE = {
  luan: (o) => kid(o, { who: "luan" }), father: (o) => gent(o, { who: "father", wide: .92, sash: "wine" }), b1: (o) => gent(o, { who: "b1", wide: 1.2, vest: "brownV", sash: "braidB", sashSide: -1 }), b2: (o) => gent(o, { who: "b2", wide: 1.1, sash: "sash" }),
  mo: (o) => lady(o, { who: "mo", wear: "shirt", vest: "vest", skirt: "skirtB", apron: "apron", zig: true, wide: .96 }),
  aunt: (o) => lady(o, { who: "aunt", wear: "lin", vest: "brownV", skirt: "scarfB", wide: .92 }), w2: (o) => lady(o, { who: "w2", wear: "shirt", vest: "wine", skirt: "brownV", apron: "green", wide: 1.3 }),
};
void stroke; void btn; void clamp; void skinArm; void zigzag;
