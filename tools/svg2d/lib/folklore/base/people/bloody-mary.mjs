// Movement base: THE PEOPLE of Bloody Mary, "The third time". Opus 5.6, 30 Dec 2026. Tailoring from bowl-of-rings.mjs, licked-hand.mjs (pyjamas), roro.mjs (soft sleeves), wardrobe.mjs.
//   MAKE[who]({ id, size }) -> a person every move of the base understands; shot writers use legend-bm-people.mjs.   who: josie (moss-green pyjamas, yellow moons, bare feet) girl (blue pyjamas, white stars) bro (navy and white striped top, grey joggers, bare feet) man (dark jacket, sits in the car) mama (open yellow raincoat over nurse's blue) gran (dark green dress, long cardigan) maid (white nightgown, bare feet) bride (lace gown) groom (black suit)
//   Colours come from BL.M at the moment of the call: mood(..) first, then make the person new in every frame.
import * as SL from "../../../legend-bm-look.mjs";
import { TAILOR, MAN_PROP, WOMAN_PROP } from "./bowl-of-rings.mjs";
import { head, skinOf } from "../../cast/bm-heads.mjs";
import { person, ringsFor, grow, skirtOf, vNeck, throat, roundCollar, shirtCollar, sleeveArt, mixc, lerp, INK, f1 } from "../wardrobe.mjs";
import { trousers, colour } from "../garments.mjs";
const { BODY, vline, cline, round, ltOf, shadow, btn, foldOn, falls, folds, lean, faces, sc, h01 } = TAILOR, { clamp, cv } = SL;
const tri = (k) => colour(SL.M[k], SL.M[k + "S"], SL.M[k + "L"]), headOf = (who) => (st, a) => head({ who, ...a, expr: "calm", ...(st.face ?? {}), t: st.t ?? 0, owner: st.P.id });
const bareFoot = (z, w, h, SK) => ({ w: w * z, h: h * z, ankle: w * .76 * z, shaft: w * .76 * z, up: .42, toes: true, col: () => ({ f: SK.f, d: SK.s }) }), shoe = (z, k, w = .15) => { const c = tri(k); return { w: w * z, h: .2 * z, ankle: .12 * z, shaft: .13 * z, up: .4, sole: mixc(c.d, INK, .4), col: () => ({ f: c.f, d: c.d }) }; };
const plainSleeve = (c, a = 1) => sleeveArt((A, q) => folds(A, q, c, a)), scale = (R, z, w = 1) => R.map((r) => ({ ...r, w: r.w * z * w, d: r.d * z * w })), deep = (c, S, cam, n) => shadow(S, cam, 0, n, c.d, .5);
const sheet = (d, c, w) => `<path d="${d}" fill="${INK}" stroke="${INK}" stroke-width="${f1(w * 2)}" stroke-linejoin="round"/><path d="${d}" fill="${c.f}" stroke="${c.f}" stroke-width="1.5"/>`;
// a one-piece: shade and folds run on over the hidden waist
const seamFold = (c, L = [-34, -12, 13, 36]) => (q, X) => shadow(X, q.cam, 0, X.n, c.d, .5) + L.map((f, i) => vline(X, (v) => f * (1 - .08 * v), X.n * (.04 * (i % 3)), X.n, c.d, q.w * 1.5, .5)).join("");
// ---------- the pattern: moons, stars
const moonD = (p, r, a) => { const T = (x, y) => [p[0] + (x * Math.cos(a) - y * Math.sin(a)) * r, p[1] + (x * Math.sin(a) + y * Math.cos(a)) * r]; return cv([T(.35, -.95), T(-.45, -.78), T(-.95, 0), T(-.45, .78), T(.35, .95), T(-.12, .5), T(-.3, 0), T(-.12, -.5)], [0, 4]); }, starD = (p, r, a) => "M" + Array.from({ length: 10 }, (_, i) => { const e = a - Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .45 : r; return `${f1(p[0] + Math.cos(e) * q)} ${f1(p[1] + Math.sin(e) * q)}`; }).join("L") + "Z";
const draw = (L, kind) => { if (!L.length) return ""; const f = kind === "moon" ? moonD : starD, c = tri(kind === "moon" ? "moon" : "starW"), P = L.map(([p, r, s, a]) => f(p, r * (.45 + .55 * s), a)).join(""); return `<path d="${P}" fill="${c.f}"/>`; };
const dotsOn = (X, i0, i1, rows, cols, r, sd = 0) => { const L = []; for (let y = 0; y < rows; y++) for (let j = 0; j < cols; j++) { const q = y * 7.1 + j * 3.3 + sd, f = -180 + 360 * (j + (y % 2 ? .52 : .1) + .2 * (h01(q) - .5)) / cols, i = lerp(i0, i1, (y + .5 + .3 * (h01(q + 5) - .5)) / rows), s = X.seen(f, i); if (s < .16 || X.folded?.(f, i)) continue; L.push([X.pt(f, i), r * (.85 + .3 * h01(q + 2)), clamp(s), (h01(q + 9) - .5) * 1.6]); } return L; };
const dotsArm = (A, r) => [[.3, .3], [.62, -.4], [.95, .35], [1.25, -.35], [1.6, .25]].map(([a, v], i) => { const e = A(a, v); return e && [e.p, r, .9, e.dir + (i % 2 ? .6 : -.5)]; }).filter(Boolean);
const KID = { H: 5.0, hip: 2.3, knee: 1.24, ankle: .2, shoulder: 3.72, neck: 3.9, head: 4.5, sw: .39, hw: .17, ua: .9, fa: .8, hand: .44, foot: .52, hunch: 0 }, BOY = { H: 5.7, hip: 2.84, knee: 1.52, ankle: .21, shoulder: 4.38, neck: 4.56, head: 5.2, sw: .45, hw: .18, ua: 1.04, fa: .92, hand: .5, foot: .6, hunch: 0 };
const SHAPE = [[-.13, .44, .35], [-.03, .43, .34, .01], [.12, .41, .325, .01], [.3, .39, .31, .01], [.5, .385, .3], [.7, .39, .29], [.88, .385, .265], [1.0, .355, .228], [1.1, .255, .18], [1.17, .165, .145], [1.23, .12, .122]];
// trousers with folds, both legs
const legFolds = (c, more) => ({ G, a, k, w, cam }) => { const g = a === "L" ? 1 : -1, n = G.n, dk = mixc(c.d, INK, .3); return (more ? more(G, n, k, g) : "") + shadow(G, cam, 0, n, c.d, .5) + cline(G, [[-60 * g, n * .6], [-20 * g, n * .565], [16 * g, n * .585]], c.d, .05 * k) + cline(G, [[58 * g, n * .72], [20 * g, n * .68], [-8 * g, n * .7]], c.d, .04 * k) + cline(G, [[-52 * g, n * .25], [-14 * g, n * .33], [10 * g, n * .36]], c.d, .045 * k) + round(G, n * .93, dk, w * .55) + vline(G, 14 * g, n * .36, n * .56, c.l, w * .9); };
// ---------- pyjamas: Josie, her girl
function pyjama(o, q) {
  const z = o.size ?? 1, prop = grow({ ...WOMAN_PROP, ...KID }, z), SK = skinOf(q.who), c = tri(q.wear), dk = mixc(c.d, INK, .35), moon = q.dots === "moon", r0 = moon ? .085 : .066;
  return Object.assign(lean(person({
    id: o.id ?? q.who, kind: "child", prop, handLen: .45 * z, headSize: z, skin: SK, hangOut: .18 * z, neckR: .115 * z, rings: ringsFor(prop, SHAPE, { w: 1.02 * z, d: 1.02 * z, n: 16 }), faces: faces(),
    top: { c, marks: (r) => { const { S, n, k, w, cam } = r; return draw(dotsOn(S, n * .02, n * .9, 5, 9, r0 * k * z), q.dots) + deep(c, S, cam, n) + [-1, 1].map((g) => foldOn(S, g * 60, n * .74, g * 36, n * .14, .05 * k * z, w, c, ltOf(cam), { light: 1 }) + foldOn(S, g * 84, n * .4, g * 40, n * .3, .05 * k * z, w, c, ltOf(cam))).join("") + round(S, n * .05, dk, w * .6) + vline(S, 2, 0, n * .82, dk, w * .75) + btn(S, -3, [n * .64, n * .44, n * .24], SL.M.moonL, k * .024 * z, w * .5); } },
    collar: (r) => shirtCollar(r, { f: mixc(c.f, c.l, .35), d: c.d }, SK, .66 * z),
    arm: { soft: true, widths: sc([.17, .175, .165, .135], z), cloth: () => c, cuff: .07 * z, ...sleeveArt((A, r) => draw(dotsArm(A, r0 * r.k * z), q.dots) + folds(A, r, c, .7)) },
    leg: trousers(prop, { up: .12 * z, w: .43 * z, d: .34 * z, r: sc([.24, .185, .16], z), hem: .85 }), legC: { f: c.f, d: c.d }, legMarks: legFolds(c, (G, n, k, g) => draw(dotsOn(G, n * .1, n * .92, 5, 5, r0 * k * z, g + 3), q.dots)),
    foot: bareFoot(z, .118, .15, SK), head: headOf(q.who),
  })), { who: q.who, wears: q.who });
}
// ---------- the brother: stripes run round the body and round the sleeves
function boy(o, q) {
  const z = o.size ?? 1, prop = grow({ ...MAN_PROP, ...BOY }, z), SK = skinOf(q.who), c = tri("str"), nv = tri("navy"), jo = tri("jog"), dk = mixc(nv.d, INK, .3);
  const band = (X, i0, i1) => { const m = X.at((i0 + i1) / 2).mid, F = Array.from({ length: 19 }, (_, j) => m - 94 + j * 188 / 18), A = F.map((f) => X.pt(f, i0)), B = F.map((f) => X.pt(f, i1)).reverse(); return `<path d="M${[...A, ...B].map((p) => `${f1(p[0])} ${f1(p[1])}`).join("L")}Z" fill="${nv.f}"/>`; };
  const armBands = (A) => { let s = ""; for (let j = 0; j < 9; j++) { const a0 = .04 + j * .22, a1 = a0 + .115, L = [-1.1, -.6, 0, .6, 1.1].map((v) => A(a0, v)), Rr = [1.1, .6, 0, -.6, -1.1].map((v) => A(a1, v)); if ([...L, ...Rr].every(Boolean)) s += `<path d="M${[...L, ...Rr].map((e) => `${f1(e.p[0])} ${f1(e.p[1])}`).join("L")}Z" fill="${nv.f}"/>`; } if (!A(.5)) { const e = [A(1.045, -1.1), A(1.045, 1.1)]; if (e.every(Boolean)) { const q = e.map((r) => [r.p[0] - Math.cos(r.dir) * r.r * 2.4, r.p[1] - Math.sin(r.dir) * r.r * 2.4]); s += `<path d="M${[e[0].p, e[1].p, q[1], q[0]].map((p) => `${f1(p[0])} ${f1(p[1])}`).join("L")}Z" fill="${nv.f}"/>`; } } return s; };
  return Object.assign(lean(person({
    id: o.id ?? q.who, kind: "child", prop, handLen: .5 * z, headSize: z, skin: SK, hangOut: .19 * z, neckR: .14 * z, rings: ringsFor(prop, SHAPE, { w: 1.12 * z, d: 1.08 * z, n: 18 }), faces: faces(),
    top: { c, marks: (r) => { const { S, n, k, w, cam } = r; let s = ""; for (let j = 0; j < 8; j++) s += band(S, n * (.03 + j * .118), n * (.03 + j * .118 + .062)); return s + deep(c, S, cam, n) + [-1, 1].map((g) => foldOn(S, g * 60, n * .74, g * 36, n * .14, .04 * k * z, w, { ...c, d: nv.d }, ltOf(cam)) + foldOn(S, g * 84, n * .4, g * 40, n * .3, .035 * k * z, w, { ...c, d: nv.d }, ltOf(cam))).join("") + round(S, n * .04, dk, w * .6); } },
    collar: (r) => ({ front: throat(r, { w: 20, skin: SK, up: .06 * z }) + roundCollar(r, nv, { y: -.0 * z, h: .055 * z }) }),
    arm: { soft: true, widths: sc([.185, .19, .175, .14], z), cloth: () => ({ ...c, bands: true }), cuff: .07 * z, ...sleeveArt((A, r) => armBands(A) + folds(A, r, { ...c, d: nv.d }, .5)) },
    leg: trousers(prop, { up: .14 * z, w: .47 * z, d: .37 * z, r: sc([.26, .2, .17], z), hem: .86 }), legC: { f: jo.f, d: jo.d }, legMarks: legFolds(jo),
    foot: bareFoot(z, .13, .165, SK), head: headOf(q.who),
  })), { who: q.who, wears: q.who });
}
// ---------- men: the storyteller in his forties, the husband
function gent(o, q) {
  const z = o.size ?? 1, W = q.wide ?? 1, prop = grow({ ...MAN_PROP }, z), SK = skinOf(q.who), c = tri(q.wear), lo = tri(q.low), sh = tri("shirt"), dk = mixc(c.d, INK, .4), NECK = { h0: prop.shoulder - 1.0 * z, w: 20, pow: .7, skin: { ...sh, s: sh.d } };
  return Object.assign(lean(person({
    id: o.id ?? q.who, kind: "man", prop, handLen: .56 * z, headSize: z, skin: SK, hangOut: .25 * z * W, neckR: .17 * z, rings: ringsFor(prop, BODY.man, { w: 1.1 * z * W, d: 1.08 * z * W, n: 15 }), waist: prop.hip + .34 * z, skirtLen: (q.coat ?? .5) * z, onePiece: true, faces: faces(),
    top: { c, marks: (r) => { const { S, n, k, w, cam } = r; const lap = [-1, 1].map((g) => { const d = S.strip?.((v) => (g < 0 ? -lerp(20, 34, v) - 14 * Math.sin(v * 3) : lerp(4, 20, v)), (v) => (g < 0 ? -lerp(4, 20, v) : lerp(20, 34, v) + 14 * Math.sin(v * 3)), n * .34, n * .97, 8, true); return d ? sheet(d, { f: mixc(c.f, c.l, .22) }, w * .8) : ""; }).join(""); return deep(c, S, cam, n) + vNeck(r, NECK) + (q.tie ? vline(S, 0, n * .4, n * .93, SL.M.jet, .13 * k * z, .8) : "") + lap + vline(S, 0, 0, n * .36, dk, w * .9) + btn(S, 4, [n * .28, n * .12], c.l, k * .03, w * .5) + [-1, 1].map((g) => foldOn(S, g * 58, n * .6, g * 40, n * .08, .05 * k * z, w, c, ltOf(cam), { light: 1 })).join(""); } },
    skirt: { rings: scale(skirtOf([[0, .5, .4], [.5, .54, .43], [1, .57, .46]], 6), z, W), c, marks: (r) => shadow(r.Q, r.cam, 0, r.m, c.d, .5) + vline(r.Q, 0, 0, r.m, dk, r.w * .9) + falls(r.Q, r.m, r.k, r.w, c, [[-34, .1, 1, 5], [38, .1, 1, 5], [80], [-80]]) },
    seamArt: seamFold(c, [-34, 36]), collar: (r) => shirtCollar(r, sh, SK, .8 * z),
    arm: { soft: true, widths: sc([.24, .245, .22, .17], z * lerp(1, W, .7)), cloth: () => c, cuff: .08 * z, ...plainSleeve(c) },
    leg: trousers(prop, { up: .1 * z, w: .52 * z * W, d: .42 * z, r: sc([.28, .21, .17], z), hem: .92 }), legC: { f: lo.f, d: lo.d }, legMarks: legFolds(lo), foot: shoe(z, "shoeB", .16), head: headOf(q.who),
  })), { who: q.who, wears: q.who });
}
// ---------- Mama: the wet yellow raincoat, open in front, over nurse's blue. Trousers, white shoes, the badge
function mother(o, q) {
  const z = o.size ?? 1, prop = grow({ ...WOMAN_PROP }, z), SK = skinOf(q.who), c = tri("coat"), nu = tri("nurse"), nt = tri("nurseT"), dk = mixc(c.d, INK, .3), NECK = { h0: prop.shoulder - .34 * z, w: 24, pow: .8, skin: SK };
  const gapF = (X, n, r, f, i0, i1) => { const d = X.strip?.((v) => -f(v), f, n * i0, n * i1, 12, true); return d ? sheet(d, nu, r.w) + vline(X, (v) => f(v) * .3, n * i0, n * lerp(i0, i1, .8), nu.d, r.w) : ""; };
  const fol = (X, n, r, lo) => deep(c, X, r.cam, n) + [-1, 1].map((g) => foldOn(X, g * 60, n * (lo ? .04 : .8), g * 48, n * (lo ? .6 : .16), .06 * r.k * z, r.w, c, ltOf(r.cam), { light: 1 }) + foldOn(X, g * 96, n * (lo ? .1 : .7), g * 88, n * (lo ? .8 : .1), .06 * r.k * z, r.w, c, ltOf(r.cam)) + vline(X, (v) => g * (30 + 0 * v), n * .02, n * .95, c.d, r.w * .7)).join("");
  const wet = (X, n, r) => { let s = ""; const { k } = r; if (k < 230) return s;   /* far away the drops are only flicker */ for (let i = 0; i < 16; i++) { const f = -170 + 340 * h01(i * 3.7), y = n * (.05 + .9 * h01(i * 5.3)); if (X.seen(f, y) < .3 || Math.abs(f) < 30) continue; const p = X.pt(f, y), e = (.012 + .012 * h01(i)) * k * z; s += `<ellipse cx="${f1(p[0])}" cy="${f1(p[1])}" rx="${f1(e * .8)}" ry="${f1(e * 1.3)}" fill="${c.l}"/>`; } return s; };
  return Object.assign(lean(person({
    id: o.id ?? q.who, kind: "woman", prop, handLen: .5 * z, headSize: z, skin: SK, hangOut: .27 * z, neckR: .13 * z, rings: ringsFor(prop, BODY.woman, { w: 1.16 * z, d: 1.16 * z, n: 15 }), waist: prop.hip + .42 * z, skirtLen: 2.2 * z, faces: faces(),
    top: { c, marks: (r) => { const { S, n, k, w } = r, b = S.pt(-38, n * .56); return fol(S, n, r, false) + gapF(S, n, r, (v) => lerp(18, 26, v), 0, .985) + vNeck(r, NECK) + wet(S, n, r) + (S.seen(-38, n * .56) > .25 ? `<rect x="${f1(b[0] - .08 * k)}" y="${f1(b[1] - .06 * k)}" width="${f1(.16 * k)}" height="${f1(.2 * k)}" rx="${f1(.02 * k)}" fill="#f4f4ee" stroke="${INK}" stroke-width="${f1(w * .8)}"/><rect x="${f1(b[0] - .055 * k)}" y="${f1(b[1] - .035 * k)}" width="${f1(.06 * k)}" height="${f1(.07 * k)}" fill="${nu.f}"/><path d="M${f1(b[0] - .05 * k)} ${f1(b[1] + .08 * k)}h${f1(.1 * k)}" stroke="${nu.d}" stroke-width="${f1(w * .7)}"/>` : ""); } },
    belt: { c: { f: mixc(c.f, c.d, .45), d: dk }, low: -.16 * z, high: .05 * z, wide: 1.03 },   // the belt of the raincoat lies over the seam (in one piece the coat broke in steps at the waist)
    skirt: { rings: scale(skirtOf([[0, .5, .42], [.3, .58, .5], [.7, .65, .57], [1, .7, .61]], 12), z, 1), c, marks: (r) => fol(r.Q, r.m, r, true) + gapF(r.Q, r.m, r, (v) => lerp(18, 24, v), 0, 1) + wet(r.Q, r.m, r) + round(r.Q, r.m * .96, dk, r.w * .8) },
    collar: (r) => ({ front: throat(r, { w: 22, skin: SK, up: .12 * z }) + shirtCollar(r, { f: mixc(c.f, c.l, .3), d: c.d }, SK, 1.0 * z).front }),
    arm: { soft: true, widths: sc([.235, .24, .23, .19], z), cloth: () => c, cuff: .09 * z, ...plainSleeve(c) }, leg: trousers(prop, { up: .1 * z, w: .46 * z, d: .38 * z, r: sc([.26, .2, .17], z), hem: .92 }), legC: { f: nt.f, d: nt.d }, legMarks: legFolds(nt), foot: shoe(z, "shoeW", .14), head: headOf(q.who),
  })), { who: q.who, wears: q.who });
}
// ---------- women in long clothes: Grandma, the girl with the candle, the bride
function lady(o, q) {
  const z = o.size ?? 1, prop = grow({ ...WOMAN_PROP, H: 6.4, ...(q.prop ?? {}) }, z), SK = skinOf(q.who), c = tri(q.wear), ov = q.over ? tri(q.over) : null, dk = mixc(c.d, INK, .35), W = q.wide ?? 1, NECK = { h0: prop.shoulder - (q.neck ?? .14) * z, w: q.neckW ?? 24, pow: .7, skin: SK }, sl = ov ?? c;
  const cardi = (X, n, r, lo) => { const { w, k, cam } = r, e = (v) => (lo ? 26 : lerp(26, 20, v)), d = [X.strip?.(e, () => 180, 0, n * .985, 10, true), X.strip?.(() => -180, (v) => -e(v), 0, n * .985, 10, true)].filter(Boolean); return d.map((p) => sheet(p, ov, w)).join("") + shadow(X, cam, 0, n, ov.d, .3) + [40, 56, 74, 96, 120, 150].flatMap((f) => [f, -f]).map((f) => vline(X, f, n * .02, n * .94, ov.d, w * .6, .6)).join("") + [-1, 1].map((g) => vline(X, (v) => g * (e(v) + 6), 0, n * .97, ov.d, w * .8)).join("") + (lo ? round(X, n * .9, ov.d, w) : btn(X, 23, [n * .2, n * .44], mixc(ov.d, INK, .3), k * .03 * z, w * .5)); };
  const lace = (r) => { const { S, n, w } = r, l = tri("lace"), P = Array.from({ length: 25 }, (_, i) => { const f = lerp(-110, 110, i / 24); return S.pt(f, n * (.7 - .06 * Math.cos(f * .0349)) - (i % 2 ? .03 : 0) * n); }), T = Array.from({ length: 9 }, (_, i) => S.pt(lerp(104, -104, i / 8), n * 1.02)); return `<path d="M${[...P, ...T].map((p) => p.slice(0, 2).map(f1).join(" ")).join("L")}Z" fill="${l.f}" stroke="${l.d}" stroke-width="${f1(w * .8)}" stroke-linejoin="round"/>` + [.76, .84, .92].map((v) => cline(S, Array.from({ length: 9 }, (_, i) => [lerp(-76, 76, i / 8), n * v]), l.d, w * .5)).join("") + [-60, -36, -12, 12, 36, 60].map((f) => vline(S, f, n * .7, n, l.d, w * .4)).join(""); };
  return Object.assign(lean(person({
    id: o.id ?? q.who, kind: "woman", prop, handLen: .5 * z, headSize: z, skin: SK, hangOut: .22 * z * W, neckR: .13 * z, rings: ringsFor(prop, BODY.woman, { w: 1.03 * z * W, d: 1.03 * z * W, n: 15 }), waist: prop.hip + .42 * z, skirtLen: (q.len ?? 2.95) * z, onePiece: !!q.one, faces: faces(),
    top: { c, marks: (r) => { const { S, n, k, w, cam } = r; return deep(c, S, cam, n) + vNeck(r, NECK) + [-1, 1].map((g) => foldOn(S, g * 24, n * .42, g * 14, n * .04, .05 * k * z, w, c, ltOf(cam)) + foldOn(S, g * 52, n * .7, g * 30, n * .2, .05 * k * z, w, c, ltOf(cam), { light: 1 })).join(""); }, over: (r) => (q.lace ? lace(r) : "") + (ov ? cardi(r.S, r.n, r, false) : "") },
    skirt: { rings: scale(skirtOf(q.one ? [[0, .39, .33], [.12, .45, .38], [.35, .53, .45], [.65, .6, .52], [1, .7, .6]] : [[0, .4, .33], [.12, .5, .42], [.35, .62, .52], [.62, .76, .62], [.85, .9, .74], [1, .98, .8]], 14), z, W), c, marks: (r) => shadow(r.Q, r.cam, 0, r.m, c.d, .45) + falls(r.Q, r.m, r.k, r.w, c, [[-6, .1, 1, 9], [22, .2, 1, 9], [-34, .12, 1, 10], [50, .15, 1, 10], [-62, .2, 1, 9], [78, .15, 1, 9], [-90], [106], [-120], [140], [-152], [176]]) + round(r.Q, r.m * .965, dk, r.w * .7), ...(ov ? { over: (r) => cardi(r.Q, r.m * .36, r, true) } : {}) },
    ...(q.one ? { seamArt: seamFold(c) } : { belt: { c: { f: q.sash ? tri(q.sash).f : c.d, d: dk }, low: -.1 * z, high: .03 * z, wide: 1.03 } }),
    collar: (r) => ({ front: q.high ? roundCollar(r, tri("lace"), { y: .02 * z, h: .1 * z }) : throat(r, { w: 22, skin: SK, up: .12 * z }) }),
    arm: { soft: true, widths: sc(q.puff ? [.25, .24, .19, .13] : [.21, .215, .2, .155], z * lerp(1, W, .6)), cloth: () => sl, cuff: .09 * z, ...plainSleeve(sl) }, leg: { top: { h: prop.hip + .1 * z, w: .3 * z, d: .26 * z }, r: [.15 * z, .112 * z, .084 * z], hem: .99 }, foot: q.bare ? bareFoot(z, .135, .16, SK) : shoe(z, "shoeB", .14), bareLegs: true, legC: { f: SK.f, d: SK.s }, head: headOf(q.who),
  })), { who: q.who, wears: q.who });
}
const TEEN = { H: 6.0, hip: 3.0, knee: 1.62, ankle: .21, shoulder: 4.62, neck: 4.8, head: 5.5, sw: .43, hw: .19, ua: 1.08, fa: .95, hand: .48, foot: .6, hunch: 0 };
export const MAKE = {
  josie: (o) => pyjama(o, { who: "josie", wear: "moss", dots: "moon" }), girl: (o) => pyjama(o, { who: "girl", wear: "starB", dots: "star" }), bro: (o) => boy(o, { who: "bro" }), man: (o) => gent(o, { who: "man", wear: "jackD", low: "suit", wide: 1.06 }), groom: (o) => gent(o, { who: "groom", wear: "suit", low: "suit", tie: true, coat: .7 }), mama: (o) => mother(o, { who: "mama" }),
  gran: (o) => lady(o, { who: "gran", wear: "green", over: "card", sash: "card", wide: 1.12, len: 2.5, prop: { H: 5.9, hip: 2.85, knee: 1.55, shoulder: 4.5, neck: 4.7, head: 5.36, ua: 1.1, fa: 1.0 } }),
  maid: (o) => lady(o, { who: "maid", wear: "gown", one: true, bare: true, prop: TEEN, len: 2.75, high: true }), bride: (o) => lady(o, { who: "bride", wear: "gown", lace: true, high: true, puff: true, wide: .96 }),
};
