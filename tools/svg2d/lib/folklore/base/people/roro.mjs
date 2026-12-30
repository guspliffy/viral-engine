// Movement base: THE PEOPLE of Nyi Roro Kidul (Parangtritis, Java). Opus 5.6, 29 Dec 2026. Tailoring from rozafa.mjs / kuntilanak.mjs, wardrobe.mjs.
//   MAKE[who]({ id, size }) -> a person every move of the base understands; shot writers use legend-rk-people.mjs.
//   who: sari (plain white cotton dress, long sleeves, high round collar, NO belt, thick opaque cloth, bare feet) mama (brown long blouse, blue and brown batik wrap skirt, bare feet) bima (white shirt, brown shorts, Mama's big ochre shawl) bimaN (the same, no shawl) dead1 .. dead8 (green clothes of many years)
//   Colours come from RK.M at the moment of the call: mood(..) first, then make the person new in every frame.
import * as RK from "../../../legend-rk-look.mjs";
import { TAILOR, MAN_PROP, WOMAN_PROP } from "./bowl-of-rings.mjs";
import { head, skinOf } from "../../cast/rk-heads.mjs";
import { person, ringsFor, grow, skirtOf, vNeck, throat, roundCollar, sleeveArt, mixc, lerp, INK, f1 } from "../wardrobe.mjs";
import { trousers, colour } from "../garments.mjs";
const { BODY, stroke, vline, cline, round, ltOf, shadow, btn, foldOn, falls, folds, lean, faces, sc, h01 } = TAILOR;
const tri = (k) => colour(RK.M[k], RK.M[k + "S"], RK.M[k + "L"]), headOf = (who) => (st, a) => head({ who, ...a, expr: "calm", ...(st.face ?? {}), t: st.t ?? 0, owner: st.P.id });
const bareFoot = (z, w, h, SK) => ({ w: w * z, h: h * z, ankle: w * .76 * z, shaft: w * .76 * z, up: .42, toes: true, col: () => ({ f: SK.f, d: SK.s }) }), scale = (R, z, w = 1) => R.map((r) => ({ ...r, w: r.w * z * w, d: r.d * z * w }));
const plainSleeve = (c, a = 1) => sleeveArt((A, q) => folds(A, q, c, a)), deep = (c, S, cam, n) => shadow(S, cam, 0, n, c.d, .5);
// what runs on over the hidden waist of a one-piece: the shade and the folds of the cloth; the ankle: no line between shin and bare foot
const seamFold = (c, L = [-34, -12, 13, 36]) => (q, X) => shadow(X, q.cam, 0, X.n, c.d, .5) + L.map((f, i) => vline(X, (v) => f * (1 - .08 * v), X.n * (.04 * (i % 3)), X.n, c.d, q.w * 1.5, .5)).join("");
const ankle = (SK) => ({ G, a, k, w }) => { const m = G.at(G.n).mid, g = a === "L" ? 1 : -1, up = [-62, -30, 0, 30, 62].map((f) => G.pt(m + f, G.n - .9)), dn = [62, 30, 0, -30, -62].map((f) => { const p = G.pt(m + f, G.n); return [p[0], p[1] + .045 * k]; }); void g; void w; return `<path d="M${[...up, ...dn].map((p) => `${f1(p[0])} ${f1(p[1])}`).join("L")}Z" fill="${SK.f}"/>`; };
// a big plain cloth round the shoulders, held together in front: no pattern, no fringe, heavy folds
function wrapOn(q, o) {
  const { S, n, cam, k, w, iOf } = q, c = o.c, mid = S.at(n * .6).mid, iF = iOf(o.front), iB = iOf(o.back), iS = iOf(o.side), low = (f) => { const a = Math.abs(((f + 540) % 360) - 180); return a <= 90 ? lerp(iF, iS, Math.min(1, a / 80)) : lerp(iB, iS, Math.min(1, (180 - a) / 80)); }, P = (f, i, out = .06) => { const p = S.p3(f, i), z = S.at(i).c, v = [p[0] - z[0], p[1] - z[1], p[2] - z[2]], l = Math.hypot(...v) || 1; return cam.px([p[0] + v[0] * out / l, p[1] + v[1] * out / l, p[2] + v[2] * out / l]).slice(0, 2); };
  const F = Array.from({ length: 25 }, (_, j) => mid - 92 + j * 184 / 24), dn = o.drop ?? 0, lo = F.map((f, j) => { const p = P(f, Math.max(0, low(f)), .1); return [p[0], p[1] + (dn + .035 * Math.sin(j * 1.35)) * k]; }), edge = (f) => Array.from({ length: 9 }, (_, j) => P(f, lerp(Math.max(0, low(f)), n - .1, (j + .5) / 9), .07)), hi = [...edge(F[0]), ...F.map((f) => P(f, n - .1, .06)), ...edge(F[24]).reverse()], D = `M${[...hi, ...lo.slice().reverse()].map((p) => `${f1(p[0])} ${f1(p[1])}`).join("L")}Z`, dk = mixc(c.d, INK, .3); let s = "";
  for (const [f0, f1_, i1, ww, col] of [[-16, -70, .12, .07, c.d], [-10, -34, .02, .05, c.d], [14, 40, .04, .06, c.d], [18, 76, .16, .06, c.d], [-20, -52, .2, .02, c.l], [22, 58, .14, .02, c.l], [-6, -8, .05, .05, c.d]]) { const L = Array.from({ length: 7 }, (_, i) => { const u = i / 6, f = lerp(f0, f1_, u), y = lerp(n * .96, Math.max(0, low(f)) + n * i1, u); return S.seen(f, y) > .05 ? P(f, y) : null; }).filter(Boolean).map((p, i) => [p[0], p[1] + dn * k * i / 6]); if (L.length > 3) s += stroke(L, ww * k, col); }
  const id = "w" + Math.round(lo[0][0] * 7 + lo[3][1] * 3); const front = [[4, .985], [7, .8], [3, .55], [9, .28], [5, .05]].map(([f, v]) => { const p = P(f, lerp(iF, n, v)); return [p[0], p[1] + dn * k * (1 - v)]; }), seenF = S.seen(4, n * .7) > .1;
  return `<path d="${D}" fill="${INK}" stroke="${INK}" stroke-width="${f1(w * 2)}" stroke-linejoin="round"/><path d="${D}" fill="${c.f}"/><clipPath id="${id}"><path d="${D}"/></clipPath><g clip-path="url(#${id})">${shadow(S, cam, 0, n, c.d, .5)}${s}</g>` + (seenF ? stroke(front, w * 1.6, dk, .5) : "");
}
const wrapArm = (c, o) => ({ to: o.to, widths: o.widths, cloth: () => c, cuff: .02, ...sleeveArt((A, q) => folds(A, q, c, 1)) });
const TEEN = { H: 6.0, hip: 3.0, knee: 1.62, ankle: .21, shoulder: 4.62, neck: 4.8, head: 5.5, sw: .43, hw: .19, ua: 1.08, fa: .95, hand: .48, foot: .6, hunch: 0 };
// batik: slanting bands of parang waves, dark blue and brown
function batikOn(r, c, z) { const { Q, m, k, w } = r, br = tri("batikP"); let s = ""; for (let j = -4; j < 16; j++) { const L = Array.from({ length: 9 }, (_, i) => { const v = i / 8; return [-180 + 24 * j + 74 * v, m * (.04 + .94 * v)]; }); s += cline(Q, L, j % 2 ? br.f : br.d, Math.max(2, .05 * k * z)); if (k > 70) for (let i = 1; i < 8; i++) { const [f, y] = L[i]; if (Q.seen(f, y) < .2) continue; const p = Q.pt(f + 12, y), e = .05 * k * z; s += `<path d="M${f1(p[0] - e)} ${f1(p[1])}q${f1(e)} ${f1(-e * 1.6)} ${f1(e * 2)} 0" fill="none" stroke="${br.l}" stroke-width="${f1(Math.max(1.4, .018 * k))}" stroke-linecap="round"/>`; } } void c; void w; return s; }
// ---------- Sari: one long white dress. Straight, heavy, thick cloth; wet it is darker below, never see-through
function dressed(o, q) {
  const z = o.size ?? 1, prop = grow({ ...WOMAN_PROP, ...(q.prop ?? {}) }, z), SK = skinOf(q.who), c = q.c ?? tri(q.wear), dk = mixc(c.d, INK, .35), W = q.wide ?? 1;
  return Object.assign(lean(person({
    id: o.id ?? q.who, kind: "woman", prop, handLen: (q.hand ?? .48) * z, headSize: z, skin: SK, hangOut: .2 * z, neckR: .125 * z, rings: ringsFor(prop, BODY.woman, { w: .98 * z * W, d: 1.0 * z * W, n: 15 }), waist: prop.hip + .42 * z, skirtLen: (q.len ?? 3.1) * z, onePiece: true, faces: faces(),
    top: { c, marks: (r) => { const { S, n, k, w, cam } = r; return deep(c, S, cam, n) + [-1, 1].map((g) => foldOn(S, g * 58, n * .72, g * 30, n * .1, .05 * k * z, w, c, ltOf(cam), { light: 1 }) + foldOn(S, g * 22, n * .5, g * 12, n * .02, .045 * k * z, w, c, ltOf(cam))).join("") + round(S, n * .965, dk, w * .7); } },
    skirt: { rings: scale(skirtOf([[0, .37, .31], [.12, .43, .36], [.35, .5, .42], [.65, .58, .49], [1, .68, .58]], 12), z, W), c, marks: (r) => shadow(r.Q, r.cam, 0, r.m, c.d, .45) + falls(r.Q, r.m, r.k, r.w, c, [[-8, .04, 1, 8], [18, .1, 1, 7], [-36, .05, 1, 8], [44, .08, 1, 7], [68, .05, 1, 8], [-66, .06, 1, 8], [96], [-98], [128], [-130], [160], [-164]]) + round(r.Q, r.m * .955, dk, r.w * .7) },
    seamArt: seamFold(c), collar: (r) => ({ front: roundCollar(r, c, { y: .0 * z, h: .05 * z }) }),
    arm: { soft: true, widths: sc([.17, .185, .19, .15], z), cloth: () => c, cuff: .07 * z, ...plainSleeve(c) }, leg: { top: { h: prop.hip + .1 * z, w: .28 * z, d: .24 * z }, r: [.15 * z, .112 * z, .082 * z], hem: .99 }, foot: bareFoot(z, .135, .16, SK), bareLegs: true, legOver: ankle(SK), legC: { f: SK.f, d: SK.s }, head: headOf(q.who),
  })), { who: q.who, wears: q.who });
}
// ---------- Mama: kebaya over a batik wrap
function mother(o, q) {
  const z = o.size ?? 1, prop = grow({ ...WOMAN_PROP }, z), SK = skinOf(q.who), c = q.c ?? tri("blouse"), sa = q.sa ?? tri("batik"), un = tri("under"), dk = mixc(c.d, INK, .4), W = q.wide ?? 1.04, NECK = { h0: prop.shoulder - .42 * z, w: 26, pow: .8, skin: SK, band: 9, c: c.l };
  return Object.assign(lean(person({
    id: o.id ?? q.who, kind: "woman", prop, handLen: .5 * z, headSize: z, skin: SK, hangOut: .2 * z, neckR: .13 * z, rings: ringsFor(prop, BODY.woman, { w: 1.06 * z * W, d: 1.06 * z * W, n: 15 }), waist: prop.hip + .4 * z, skirtLen: 3.2 * z, onePiece: false, faces: faces(),
    top: { c, marks: (r) => { const { S, n, k, w, cam } = r; return deep(c, S, cam, n) + [-1, 1].map((g) => foldOn(S, g * 60, n * .74, g * 34, n * .12, .055 * k * z, w, c, ltOf(cam), { light: 1 }) + foldOn(S, g * 26, n * .46, g * 15, n * .03, .05 * k * z, w, c, ltOf(cam))).join("") + vNeck(r, NECK) + vline(S, 0, 0, n * .7, dk, w * .9) + btn(S, 3, [n * .56, n * .4, n * .22], c.l, k * .028, w * .5); } },
    skirt: { rings: scale(skirtOf([[0, .4, .33], [.1, .5, .42], [.25, .53, .44], [.6, .5, .42], [1, .5, .43]], 12), z, W), c: sa, marks: (r) => (q.sa ? "" : batikOn(r, sa, z)) + shadow(r.Q, r.cam, 0, r.m, sa.d, .5) + falls(r.Q, r.m, r.k, r.w, sa, [[-28, .1, 1, 8], [40, .2, 1, 7], [80], [-80], [120], [-130]]), over: (r) => peplum(r, c, z) },
    collar: (r) => ({ front: throat(r, { w: 24, skin: SK, up: .12 * z }) }),
    arm: { soft: true, widths: sc([.2, .2, .185, .145], z), cloth: () => c, cuff: .07 * z, ...plainSleeve(c) }, leg: { top: { h: prop.hip + .1 * z, w: .3 * z, d: .26 * z }, r: [.16 * z, .12 * z, .088 * z], hem: .99 }, foot: bareFoot(z, .14, .165, SK), bareLegs: true, legOver: ankle(SK), legC: { f: SK.f, d: SK.s }, head: headOf(q.who),
  })), { who: q.who, wears: q.who });
}
// the blouse hangs over the hips: a strip of its cloth over the top of the wrap
function peplum(r, c, z) { const { Q, m, w, k, cam } = r, i1 = m * .2, e = (f) => 3 + .0 * f; const d = [Q.strip(() => 0, () => 180, 0, i1, 10, true), Q.strip(() => -180, () => 0, 0, i1, 10, true)].filter(Boolean); void e; void z; return d.map((p) => `<path d="${p}" fill="${INK}" stroke="${INK}" stroke-width="${f1(w * 2)}" stroke-linejoin="round"/>`).join("") + d.map((p) => `<path d="${p}" fill="${c.f}" stroke="${c.f}" stroke-width="1.5"/>`).join("") + shadow(Q, cam, 0, i1, c.d, .5) + round(Q, i1 * .88, mixc(c.d, INK, .3), w * .7) + vline(Q, 0, 0, i1, mixc(c.d, INK, .4), w * .9) + [-46, 46, -84, 84].map((f) => vline(Q, f, i1 * .1, i1 * .9, c.d, .018 * k + w * .3)).join(""); }
// ---------- Bima: shirt, shorts, the shawl. Bare legs and feet
const KID = { H: 4.4, hip: 1.86, knee: 1.02, ankle: .18, shoulder: 3.12, neck: 3.28, head: 3.9, sw: .37, hw: .16, ua: .78, fa: .7, hand: .4, foot: .48, hunch: 0 };
function boy(o, q) {
  const z = o.size ?? 1, prop = grow({ ...MAN_PROP, ...KID }, z), SK = skinOf(q.who), c = q.c ?? tri("shirt"), sh = q.sh ?? tri("short"), wl = tri("shawl"), dk = mixc(c.d, INK, .4), NECK = { h0: prop.shoulder - .2 * z, w: 15, pow: .8, skin: SK }, cape = q.shawl;
  return Object.assign(lean(person({
    id: o.id ?? q.who, kind: "child", prop, handLen: .42 * z, headSize: z, skin: SK, hangOut: cape ? .1 * z : .18 * z, neckR: .125 * z, rings: ringsFor(prop, BODY.man, { w: .8 * z, d: .84 * z, n: 13 }), waist: prop.hip + .28 * z, skirtLen: .52 * z, onePiece: true, faces: faces(),
    top: { c, marks: (r) => { const { S, n, k, w, cam } = r; return deep(c, S, cam, n) + vNeck(r, NECK) + vline(S, 0, n * .02, n * .72, dk, w * .7) + [-1, 1].map((g) => foldOn(S, g * 30, n * .55, g * 16, n * .1, .05 * k * z, w, c, ltOf(cam))).join(""); }, ...(cape ? { over: (r) => wrapOn(r, { c: wl, front: prop.hip + .05 * z, back: prop.hip - .1 * z, side: prop.hip + .2 * z, drop: .3 * z }) } : {}) },
    skirt: { rings: scale(skirtOf([[0, .4, .34], [.5, .43, .36], [1, .45, .38]], 5), z, 1), c, marks: (r) => shadow(r.Q, r.cam, 0, r.m, c.d, .45) + vline(r.Q, 0, 0, r.m, dk, r.w * .6) + falls(r.Q, r.m, r.k, r.w, c, [[-30, .1, 1, 5], [34, .1, 1, 5], [80], [-80]]) },
    seamArt: seamFold(c, [-34, 34]), collar: (r) => ({ front: throat(r, { w: 14, skin: SK, up: .1 * z }) }),
    arm: cape ? { soft: true, widths: sc([.2, .24, .24, .22], z), cloth: () => c, cuff: .06 * z, ...plainSleeve(c), over: wrapArm(wl, { to: 1.35, widths: sc([.24, .29, .31, .32], z) }) } : { soft: true, widths: sc([.18, .2, .19, .15], z), cloth: () => c, cuff: .07 * z, ...plainSleeve(c) },
    leg: { top: { h: prop.hip + .1 * z, w: .33 * z, d: .3 * z }, r: [.15 * z, .108 * z, .08 * z], hem: .99 }, bareLegs: true, shorts: { c: { f: sh.f, d: sh.d }, from: 0, to: .58, skin: .36, wide: 1.36 }, legOver: ankle(SK), legC: { f: SK.f, d: SK.s }, foot: bareFoot(z, .125, .15, SK), head: headOf(q.who),
  })), { who: q.who, wears: q.who });
}
// ---------- the drowned: every one in another green
const G3 = (f, s, l) => colour(f, s, l), GR = [G3("#2f7d4c", "#174a34", "#5cae70"), G3("#4c8a3a", "#28522a", "#7cba5c"), G3("#1f6a58", "#0f3f3a", "#46a08a"), G3("#6a9a4a", "#3a5e30", "#9cc870"), G3("#2a7a3a", "#144a28", "#58b060"), G3("#3a8468", "#1c4e44", "#6cbc98"), G3("#58a04a", "#2c5c30", "#88cc6c"), G3("#2c6a44", "#143e2e", "#589a6a")];
const dead = (n) => (o) => { const who = "dead" + n, c = GR[n - 1], sa = GR[(n + 2) % 8]; return n === 7 ? boy(o, { who, c, sh: sa }) : n % 2 ? dressed(o, { who, c, prop: n === 1 ? {} : TEEN, wide: 1 + .1 * h01(n) }) : mother(o, { who, c, sa, wide: 1.1 + .12 * h01(n) }); };
export const MAKE = { sari: (o) => dressed(o, { who: "sari", wear: "dress", prop: TEEN, len: 2.86 }), mama: (o) => mother(o, { who: "mama" }), bima: (o) => boy(o, { who: "bima", shawl: true }), bimaN: (o) => Object.assign(boy(o, { who: "bima" }), {}), ...Object.fromEntries([1, 2, 3, 4, 5, 6, 7, 8].map((n) => ["dead" + n, dead(n)])) };
void trousers; void lerp;
