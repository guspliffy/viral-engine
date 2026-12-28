// Movement base: THE PEOPLE of The Demon Lover (Child 243). Opus 5.6, 28 Dec 2026. Tools: bowl-of-rings.mjs (TAILOR), wardrobe.mjs.
// ============================== USAGE ==============================
//   import { MAKE } from "./folklore/base/people/demon-lover.mjs";      MAKE[who]({ id, size, ...options }) -> a person every move of the base understands. The shot writer uses legend-dl-people.mjs instead.
//   Colours come from DL.M at the moment of the call: DL.mood(..) first, then make the person new in every frame.
//   jane   { shawl: false }  long cream nightgown with a small ruffled collar, the saffron shawl       tom   { apron: true }  brown wool shirt over breeches, stockings, shoes; by day a leather apron
//   ned    long white nightshirt, bare feet       james   open linen shirt, long dark blue coat with pewter buttons, dark breeches, bare feet (or { hoof: true }: nothing below the coat)
// ===================================================================
import * as DL from "../../../legend-dl-look.mjs";
import { TAILOR, MAN_PROP, WOMAN_PROP } from "./bowl-of-rings.mjs";
import { CHILD_PROP } from "./bride-no-ring.mjs";
import { head, skinOf } from "../../cast/dl-heads.mjs";
import { person, ringsFor, grow, skirtOf, vNeck, throat, shawl, shawlArm, sleeveArt, mixc, lerp, clamp, INK, f1 } from "../wardrobe.mjs";
import { trousers, colour } from "../garments.mjs";
const { BODY, stroke, vline, cline, round, ltOf, shadow, btn, foldOn, falls, folds, lean, faces, sc, h01 } = TAILOR;
const tri = (k) => colour(DL.M[k], DL.M[k + "S"], DL.M[k + "L"]), headOf = (who) => (st, a) => head({ who, ...a, expr: "calm", ...(st.face ?? {}), t: st.t ?? 0, owner: st.P.id }), set = (o) => ({ M: DL.M, z: o.size ?? 1 });
const bareFoot = (z, w, h, SK) => ({ w: w * z, h: h * z, ankle: w * .76 * z, shaft: w * .76 * z, up: .42, toes: false, col: () => ({ f: SK.f, d: SK.s }) }), shoe = (z, M, w = .17) => ({ w: w * z, h: .22 * z, ankle: .13 * z, shaft: .14 * z, up: .45, sole: mixc(M.bootS, INK, .4), col: () => ({ f: M.boot, d: M.bootS }) });
const KID = [[.1, .43, .35], [.26, .41, .33], [.4, .41, .33], [.6, .43, .335, .01], [.82, .45, .33, .01], [1, .42, .28], [1.1, .32, .22, -.01], [1.18, .19, .17], [1.24, .14, .145]];
const ruffle = (q, c, z, up = .075) => { const { S, n, w, k } = q, A = [], B = []; for (let i = 0; i <= 16; i++) { const f = -96 + 12 * i; if (S.seen(f, n * .97) < 0) continue; const p = S.pt(f, n * .96), u = S.pt(f, n); A.push([p[0], p[1] + .025 * k * z]); B.push([lerp(u[0], p[0], .35), u[1] - (up + (i % 2 ? .022 : -.006)) * k * z]); } if (A.length < 3) return ""; const d = `M${[...A, ...B.slice().reverse()].map((p) => `${f1(p[0])} ${f1(p[1])}`).join("L")}Z`; return `<path d="${d}" fill="${mixc(c.f, c.l, .5)}" stroke="${INK}" stroke-width="${f1(w * .85)}" stroke-linejoin="round"/>` + B.filter((_, i) => i % 2).map((p, i) => stroke([p, A[Math.min(A.length - 1, i * 2 + 1)]], w * .5, c.d)).join(""); };
const plainSleeve = (c, a = 1) => sleeveArt((A, q) => folds(A, q, c, a));
export function makeJane(o = {}) {
  const { M, z } = set(o), prop = grow({ ...WOMAN_PROP, H: 6.2, hip: 3.1, knee: 1.68, shoulder: 4.74, neck: 4.92, head: 5.64, sw: .46 }, z), SK = skinOf("jane"), c = tri("gown"), dk = mixc(c.d, INK, .25), sw = tri("saff"), on = o.shawl !== false;
  return Object.assign(lean(person({
    id: o.id ?? "jane", kind: "woman", prop, handLen: .5 * z, headSize: z, skin: SK, hangOut: .22 * z, neckR: .13 * z, rings: ringsFor(prop, BODY.woman, { w: 1.03 * z, d: z, n: 15 }), waist: prop.hip + .42 * z, skirtLen: 3.2 * z, onePiece: true, faces: faces(),
    top: { c, marks: (q) => { const { S, n, k, w, cam } = q; return shadow(S, cam, 0, n, c.d, .42) + [6, 16, 28, 44].flatMap((f) => [f, -f]).map((f) => vline(S, (v) => f * lerp(1, .8, v), n * .06, n * .94, dk, w * .5)).join("") + [-1, 1].map((g) => foldOn(S, g * 58, n * .7, g * 34, n * .08, .06 * k * z, w, c, ltOf(cam), { light: 1 })).join(""); },
      ...(on ? { over: (q) => shawl(q, { front: lerp(prop.hip, prop.shoulder, .36), back: lerp(prop.hip, prop.shoulder, -.12), side: lerp(prop.hip, prop.shoulder, .34), c: sw, pat: M.saffE, zigzag: false }) } : {}) },
    skirt: { rings: skirtOf([[0, .38, .31], [.12, .46, .38], [.3, .52, .43], [.6, .6, .48], [1, .7, .54]], 13).map((r) => ({ ...r, w: r.w * z, d: r.d * z })), c, marks: (q) => shadow(q.Q, q.cam, 0, q.m, c.d, .4) + falls(q.Q, q.m, q.k, q.w, c, [[-6, .03, 1, 6], [14], [-28, .03, 1, 7], [34, .04, 1, 6], [54], [-52, .03, 1, 8], [74], [-76, .04, 1, 7], [98], [-100, .03, 1, 7], [124], [-126], [150, .03, 1, 8], [-152], [176]]) },
    seamArt: (q, X) => shadow(X, q.cam, 0, X.n, c.d, .42) + [-52, -30, -10, 12, 34, 56, 98, -98, 140, -140].map((f) => vline(X, f, 0, X.n, dk, q.w * .6, .8)).join(""), collar: (q) => ({ front: ruffle(q, c, z) }),
    arm: { widths: sc([.18, .19, .2, .13], z), cloth: () => c, cuff: .09 * z, ...plainSleeve(c), ...(on ? { over: { ...shawlArm(sw, M.saffE, { to: .7, widths: sc([.23, .25, .25, .24], z) }) } } : {}) },
    foot: shoe(z, M, .14), head: headOf("jane"),
  })), { who: "jane", wears: "jane" });
}
export function makeTom(o = {}) {
  const { M, z } = set(o), prop = grow({ ...MAN_PROP, sw: .7, H: 6.6, hip: 3.24, shoulder: 5.1, neck: 5.28, head: 5.98 }, z), SK = skinOf("tom"), c = tri("wool"), dk = mixc(c.d, INK, .4), ap = tri("apr"), NECK = { h0: prop.shoulder - .34 * z, w: 13, pow: .8, skin: SK };
  const bib = (q) => { if (!o.apron) return ""; const { S, n, w, cam } = q, d = S.strip?.((v) => -26, () => 26, 0, n * .72, 8, true); if (!d) return ""; return `<path d="${d}" fill="${ap.f}" stroke="${INK}" stroke-width="${f1(w)}" stroke-linejoin="round"/>` + [-1, 1].map((g) => vline(S, (v) => g * lerp(24, 34, v), n * .7, n * .98, ap.d, w * 3, 1)).join("") + shadow(S, cam, 0, n * .01, ap.d, 0); };
  return Object.assign(lean(person({
    id: o.id ?? "tom", kind: "man", prop, handLen: .58 * z, headSize: z, skin: SK, hangOut: .27 * z, neckR: .2 * z, rings: ringsFor(prop, BODY.man, { w: 1.12 * z, d: 1.1 * z, n: 14 }), waist: prop.hip + .34 * z, skirtLen: 1.1 * z, onePiece: true, faces: faces(),
    top: { c, marks: (q) => { const { S, n, k, w, cam } = q; return shadow(S, cam, 0, n, c.d, .5) + vNeck(q, NECK) + [-1, 1].map((g) => foldOn(S, g * 62, n * .74, g * 34, n * .1, .07 * k * z, w, c, ltOf(cam), { light: 1 }) + foldOn(S, g * 30, n * .5, g * 16, n * .04, .05 * k * z, w, c, ltOf(cam)) + vline(S, (v) => g * lerp(48, 56, v), n * .5, n * .9, dk, w * .5)).join("") + [.72, .8, .88].map((v) => cline(S, [[-7, n * v], [0, n * (v - .03)], [7, n * v]], M.sash, w * .9, .6)).join(""); }, over: bib },
    skirt: { rings: skirtOf([[0, .55, .44], [.4, .59, .47], [1, .66, .52]], 8).map((r) => ({ ...r, w: r.w * z * 1.04, d: r.d * z })), c, marks: (q) => shadow(q.Q, q.cam, 0, q.m, c.d, .5) + falls(q.Q, q.m, q.k, q.w * .9, c, [[-30, .1, 1, 7], [12], [38, .05, 1, 8], [-66], [72], [100], [-104], [140], [-144]]) + round(q.Q, q.m * .94, dk, q.w * .5) },
    seamArt: (q, X) => shadow(X, q.cam, 0, X.n, c.d, .45), belt: { c: { f: M.boot, d: M.bootS }, low: .04 * z, high: .16 * z, wide: 1.05 }, collar: (q) => ({ front: throat(q, { w: 13, skin: SK, up: .15 * z }) }),
    arm: { widths: sc([.25, .25, .23, .165], z), cloth: () => c, cuff: .1 * z, ...plainSleeve(c) },
    leg: trousers(prop, { up: .1 * z, w: .56 * z, d: .42 * z, r: sc([.29, .22, .15], z), hem: .9 }), legC: { f: M.breech, d: M.breechS }, sock: true, foot: shoe(z, M), head: headOf("tom"),
  })), { who: "tom", wears: "tom" });
}
export function makeNed(o = {}) {
  const { M, z } = set(o), prop = grow({ ...CHILD_PROP, H: 4.5, hip: 1.95, knee: 1.06, shoulder: 3.2, neck: 3.36, head: 4.0, sw: .38, ua: .74, fa: .68, hand: .4, foot: .48 }, z), SK = skinOf("ned"), c = tri("night"), dk = mixc(c.d, INK, .25);
  return Object.assign(lean(person({
    id: o.id ?? "ned", kind: "child", prop, handLen: .4 * z, headSize: z, skin: SK, hangOut: .22 * z, neckR: .11 * z, rings: ringsFor(prop, KID, { w: z, d: z, n: 14 }), waist: prop.hip + .3 * z, skirtLen: 1.78 * z, onePiece: true, faces: faces(),
    top: { c, marks: (q) => { const { S, n, k, w, cam } = q; return shadow(S, cam, 0, n, c.d, .42) + vline(S, 0, n * .5, n * .95, dk, w * .7) + btn(S, 0, [.6, .8].map((v) => v * n), M.pewter, .024 * k * z, w * .5) + [12, 26, 44].flatMap((f) => [f, -f]).map((f) => vline(S, (v) => f * lerp(1.1, .8, v), n * .1, n * .92, dk, w * .5)).join(""); } },
    skirt: { rings: skirtOf([[0, .42, .34], [.3, .47, .38], [.65, .54, .43], [1, .61, .48]], 11).map((r) => ({ ...r, w: r.w * z, d: r.d * z })), c, marks: (q) => shadow(q.Q, q.cam, 0, q.m, c.d, .42) + falls(q.Q, q.m, q.k, q.w, c, [[-8], [20, .03, 1, 7], [-34, .03, 1, 7], [48], [-62], [80, .04, 1, 8], [-90], [120], [-124], [156], [-160]]) + round(q.Q, q.m * .95, dk, q.w * .5) },
    seamArt: (q, X) => shadow(X, q.cam, 0, X.n, c.d, .42) + [-52, -30, -10, 12, 34, 56, 98, -98, 140, -140].map((f) => vline(X, f, 0, X.n, dk, q.w * .6, .8)).join(""), collar: (q) => ({ front: ruffle(q, c, z, .05) }),
    arm: { widths: sc([.18, .185, .19, .13], z), cloth: () => c, cuff: .08 * z, ...plainSleeve(c) },
    bareLegs: true, leg: { top: { h: prop.hip + .1 * z, w: .32 * z, d: .24 * z }, r: sc([.15, .11, .085], z), hem: .985 }, legC: { f: SK.f, d: SK.s }, foot: bareFoot(z, .115, .16, SK), head: headOf("ned"),
  })), { who: "ned", wears: "ned" });
}
// the coat stands open from the neck to the hem: linen shirt, a sash, dark breeches between its two edges
const JACK = [[-.1, .52, .41, .01], [.1, .49, .4], [.3, .49, .385], [.5, .54, .39, .01], [.73, .61, .4, .01], [.92, .64, .365], [1.04, .55, .3, -.02], [1.12, .36, .235, -.03], [1.19, .215, .18, -.02]];
export function makeJames(o = {}) {
  const { M, z } = set(o), prop = grow({ ...MAN_PROP, sw: .56, H: 6.7, hip: 3.4, knee: 1.86, shoulder: 5.18, neck: 5.38, head: 6.08 }, z), SK = skinOf("james"), c = tri("coat"), sh = tri("shirt"), dk = mixc(c.d, INK, .4), NECK = { h0: prop.shoulder - .62 * z, w: 15, pow: .8, skin: SK }, e = (v) => lerp(20, 30, v);
  const edge = (X, n, f, i0, i1, w) => [-1, 1].map((g) => vline(X, (v) => g * f(v), i0, i1, INK, w * 1.1, .9, 8) + vline(X, (v) => g * (f(v) + 3), i0, i1, c.l, w * .9, .4, 8)).join("");
  const open = (q) => { const { S, n, w, cam } = q; let s = ""; const d = S.patch((v) => -e(v), (v) => e(v), 0, n, 14); if (d) s += `<path d="${d}" fill="${sh.f}"/>` + `<path d="${S.patch((v) => -e(v), (v) => -e(v) * .55, 0, n, 14)}" fill="${sh.d}" opacity=".6"/>` + vNeck(q, NECK) + [-9, -4, 6, 11].map((f, j) => vline(S, (v) => f * lerp(1.1, .7, v), n * .04, n * (.5 + .06 * j), sh.d, w * 1.1)).join(""); void cam; return s + edge(S, n, e, 0, n * .94, w); };
  const lapel = (q) => { const { S, n, w } = q; return [-1, 1].map((g) => { const L = [[e(.55), .56], [e(.7) + 18, .66], [e(.86) + 26, .82], [e(.9) + 14, .87], [e(.95) + 20, .95], [e(1), 1]].map(([f, v]) => [g * f, n * v]); if (L.filter(([a, b]) => S.seen(a, b) > .03).length < 4) return ""; const P = L.map(([a, b]) => S.pt(a, b)); return `<path d="M${P.map((p) => `${f1(p[0])} ${f1(p[1])}`).join("L")}Z" fill="${mixc(c.f, c.l, .35)}" stroke="${INK}" stroke-width="${f1(w * .9)}" stroke-linejoin="round"/>`; }).join(""); };
  const buttons = (X, L, k, w, f) => [-1, 1].map((g) => btn(X, g * f, L, M.pewter, .046 * k * z, w * .6)).join("");
  const eS = (v) => lerp(20, 34, v);
  return Object.assign(lean(person({
    id: o.id ?? "james", kind: "man", prop, handLen: .56 * z, headSize: z, skin: SK, hangOut: .25 * z, neckR: .165 * z, rings: ringsFor(prop, JACK, { w: z, d: z, n: 16 }), waist: prop.hip + .3 * z, skirtLen: 2.7 * z, onePiece: true, faces: faces(),
    top: { c, marks: (q) => { const { S, n, k, w, cam } = q; return shadow(S, cam, 0, n, c.d, .55) + [-1, 1].map((g) => foldOn(S, g * 74, n * .7, g * 52, n * .1, .07 * k * z, w, c, ltOf(cam), { light: 1 }) + vline(S, g * 96, 0, n * .8, dk, w * .6)).join("") + open(q) + buttons(S, [.12, .32, .52].map((v) => v * n), k, w, 38) + lapel(q); } },
    skirt: { rings: skirtOf([[0, .5, .4], [.15, .54, .44], [.4, .62, .5], [.7, .72, .56], [1, .84, .62]], 13).map((r) => ({ ...r, w: r.w * z, d: r.d * z })), c, marks: (q) => { const { Q, m, k, w } = q; let s = shadow(Q, q.cam, 0, m, c.d, .55) + falls(Q, m, k, w, c, [[-46, .03, 1, 8], [50, .03, 1, 8], [-70], [76, .04, 1, 7], [102], [-104, .03, 1, 8], [132], [-134], [160], [-162]]); const d = Q.strip?.((v) => -eS(v), (v) => eS(v), 0, m, 12, true); if (d) s += `<path d="${d}" fill="${M.breechS}"/>` + [-14, -5, 6, 15].map((f) => vline(Q, f, m * .06, m * .96, M.breech, w * 1.6)).join("") + edge(Q, m, eS, 0, m, w); return s + buttons(Q, [.1, .24, .38].map((v) => v * m), k, w, 37); } },
    seamArt: (q, X) => { let s = shadow(X, q.cam, 0, X.n, c.d, .5); const d = X.patch((v) => -20, (v) => 20, 0, X.n, 8); if (d) s += `<path d="${d}" fill="${M.breechS}"/>` + `<path d="${X.patch((v) => -20, (v) => 20, X.n * .3, X.n, 6)}" fill="${sh.f}"/><path d="${X.patch((v) => -20, (v) => 20, 0, X.n * .34, 6)}" fill="${M.sash}"/>` + [-11, -3, 8].map((f) => vline(X, f, X.n * .36, X.n, sh.d, q.w)).join("") + edge(X, X.n, () => 20, 0, X.n, q.w); return s; },
    collar: (q) => { const { S, n, w } = q; return { front: throat(q, { w: 17, skin: SK, up: .15 * z }) + [-1, 1].map((g) => { const L = [[g * 10, .93], [g * 6, .74], [g * 34, .8], [g * 52, .97], [g * 40, 1]].map(([f, v]) => [f, n * v]); if (L.filter(([a, b]) => S.seen(a, b) > .02).length < 4) return ""; const P = L.map(([a, b]) => S.pt(a, b)); P[3][1] -= .06 * q.k; P[4][1] -= .1 * q.k; return `<path d="M${P.map((p) => `${f1(p[0])} ${f1(p[1])}`).join("L")}Z" fill="${sh.f}" stroke="${INK}" stroke-width="${f1(w * .9)}" stroke-linejoin="round"/>`; }).join("") }; },
    arm: { widths: sc([.23, .22, .23, .215], z), cloth: () => c, cuff: .16 * z, ...plainSleeve(c, 1.1) },
    leg: trousers(prop, { up: .1 * z, w: .5 * z, d: .38 * z, r: sc([.24, .19, .15], z), hem: .86 }), legC: { f: M.breech, d: M.breechS }, foot: bareFoot(z, .14, .2, SK), head: headOf("james"),
  })), { who: "james", wears: "james" });
}
void h01; void clamp;
export const MAKE = { jane: makeJane, tom: makeTom, ned: makeNed, james: makeJames };
