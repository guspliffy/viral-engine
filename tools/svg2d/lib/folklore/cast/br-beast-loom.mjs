// The bowl of rings: THE MONSTER THAT READS AT ONE GLANCE (shot 20, small in 21). Fix pass, 27 Dec 2026, beside key-20-v2 + monster-sheet: a giant hunched woman-thing bends down over him, HEAD first.
// ============================== USAGE ==============================
//   The shot writer calls BB.beast({ style: "loom", .. }) in LIB/legend-br-beast.mjs, not this file.
//   loomBody({ rise 0..1, near 0..1, arms 0..1, t, breath, C, head: [x, y, k], talk, haze 0..1, sleeve }) in its own px (= the MONSTER frame)
//        -> { far (cold haze on the wall, dress, back, hair cloak, upper arms), hands (forearms + hands, before the people's chair), at }
//   Values, from dark to light: hair and the gap round the head < dress and back < arms < head. Gold only in the throat, thin on the hem. 5 bundles of hair, never more.
// ===================================================================
import * as BR from "../../legend-br-look.mjs";
import * as H from "./br-beast-head.mjs";
import * as B from "./br-beast-body.mjs";
const { M, E, INK, lerp, clamp, hash, mix, uid } = BR, { sm, curve, tube, brush, fillP, lineP, lens, solid, clipIn, L2, r1, rotP, D2R, orient } = H, sin = Math.sin, cos = Math.cos, TAU = Math.PI * 2;
export const glow = (x, y, rx, ry, c, a, soft = .45) => { if (a < .01) return ""; const id = uid("lg"); return `<radialGradient id="${id}"><stop offset="0" stop-color="${c}" stop-opacity="${r1(a * 100) / 100}"/><stop offset="${soft}" stop-color="${c}" stop-opacity="${r1(a * 55) / 100}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient><ellipse cx="${r1(x)}" cy="${r1(y)}" rx="${r1(rx)}" ry="${r1(ry)}" fill="url(#${id})"/>`; };
const ang = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]) / D2R;
const ball = (p, r, a, f = 1.1) => curve(orient([[f, 0], [.72, .7], [0, .92], [-.74, .7], [-f, 0], [-.72, -.72], [0, -.96], [.76, -.68]].map(([x, y]) => { const q = rotP([x * r, y * r], a); return [p[0] + q[0], p[1] + q[1]]; })));

// one long arm: shoulder, elbow, the elbow too many, wrist, hand. out = -1 (screen left) | 1. Bones thin, joints thick: the joints must be counted on a phone
function limb(S, E1, E2, Wr, { C, out, w = 9, seed = 1, curl = .3, spread = .7, hw = 118, turn = 0, len = 1.25, sleeveTo = .42, cloth }) {
  const seg = (a, b, W, bow) => { const n = [-(b[1] - a[1]), b[0] - a[0]], l = Math.hypot(...n) || 1; return tube([a, [lerp(a[0], b[0], .5) + n[0] / l * bow, lerp(a[1], b[1], .5) + n[1] / l * bow], b], W, 9); };
  const U = seg(S, E1, [54, 36, 27, 34], out * 14), D = seg(E1, E2, [33, 25, 23, 31], out * -10), F = seg(E2, Wr, [32, 27, 22, 23], out * 8), an = ang(E2, Wr) + turn, h = H.demonHand({ wrist: F.pos(.985), ang: an, w: hw, curl, spread, side: out > 0 ? 1 : -1, len, slim: .95 });
  const paint = (T, q, s) => { let c = ""; for (let i = 0; i < 4; i++) { const a = (i + .3 + .4 * hash(s + i * 3)) / 4, g = hash(s + i * 7) > .5 ? 1 : -1, z = 26 / T.len; c += H.poly(T.line([[a, g], [a + z * .5, g * .5], [a + z * .15, g * .15], [a + z * .9, -g * .2]]), false); }
    return fillP(curve(T.strip((u) => q * (.02 + .14 * sin(u * 11 + s)), q * 1.4, 0, 1, 9)), C.s) + fillP(curve(T.strip(q * .7, q * 1.4, 0, 1, 7)), C.d, .7) + fillP(curve(T.strip(-q * .32, -q * .52, .08, .92, 7)), C.l, .9) + lineP(c, C.crack, 2.4) + fillP(curve(T.strip(-q * .78, -q * 1.05, .02, .98, 7)), C.rim, .95); };
  const kn = (p, r, a) => fillP(curve([[-.5, -.5], [.1, -.74], [.62, -.36], [.2, -.24], [-.3, -.05]].map(([x, y]) => [p[0] + x * r, p[1] + y * r])), C.l, .95) + lineP(curve([[-.7, .5], [-.44, .05], [-.62, -.5]].map(([x, y]) => { const q = rotP([x * r, y * r], a); return [p[0] + q[0], p[1] + q[1]]; }), false), C.crack, 3);
  const q = -out, vein = H.many(curve(D.line([[0, .1], [.2, -.3], [.45, .25], [.7, -.2], [1, .1]]), false) + curve(F.line([[0, .1], [.3, -.25], [.6, .25], [1, 0]]), false), [{ c: C.vein, w: 4.4, o: .55 }, { c: C.veinL, w: 1.6, o: .8 }]);
  const upper = solid([U.d, ball(E1, 42, ang(S, E1))], { fill: C.b, w, inner: paint(U, q, seed) + kn(E1, 42, ang(S, E1)) });
  // what is left of the wedding sleeve: a torn dark tube, a thin gold edge
  const Sl = tube([[S[0] - out * 74, S[1] + 34], [S[0] - out * 22, S[1] - 2], L2(S, E1, .2), L2(S, E1, sleeveTo)], [30, 74, 62, 54], 9), n = 7, rag = []; for (let i = 0; i <= n; i++) { const c = 1 - 2 * i / n, p = Sl.at(1, c), v = Sl.at(.9, c), l = Math.hypot(p[0] - v[0], p[1] - v[1]) || 1, e = (i % 2 ? 14 : 42 + 66 * hash(seed + i * 3)); rag.push([p[0] + (p[0] - v[0]) / l * e, p[1] + (p[1] - v[1]) / l * e * .7 + e * .45]); }
  const L = [0, .22, .45, .7, .96].map((s) => Sl.at(s, -1)), Rr = [.96, .7, .45, .22, 0].map((s) => Sl.at(s, 1)), sl = solid(curve(orient([...L, ...rag.slice().reverse(), ...Rr]), true, .32), { fill: cloth.b, w, inner: fillP(curve(Sl.strip(q * .05, q * 1.5, 0, 1.2, 6)), cloth.s) + [-.5, .1, .55].map((c, i) => brush([Sl.at(.05, c), Sl.at(.5, c * .8), Sl.at(1, c)], [1, 4 + i, 1], cloth.d, .9)).join("") + fillP(curve(Sl.strip(-q * .8, -q * 1.02, 0, 1, 6)), C.rim, .55) + lineP(curve([Sl.at(.88, -1), Sl.at(.92, 0), Sl.at(.88, 1)], false), cloth.g, 7) });
  const fore = solid([D.d, F.d, ball(E1, 42, ang(E1, E2)), ball(E2, 40, ang(E1, E2)), ...h.ds], { fill: C.b, w, inner: paint(D, q, seed + 3) + paint(F, q, seed + 5) + vein + kn(E1, 42, ang(E1, E2)) + kn(E2, 40, ang(E1, E2)) + H.handInner(h, C, { veins: .8, rim: C.rim }) });
  // the nails are black before the dark: a cold edge along each
  const nail = h.fingers.map((f) => { const s = out > 0 ? -1 : 1; return brush([f.at(.6, s * .95), f.at(.8, s * 1.02), f.at(.99, s * .6)], [.8, 3.2, .6], C.rim, .95, 5); }).join("");
  return { upper, sleeve: sl, fore: fore + nail, h, wrist: Wr };
}

export function loomBody(o) {
  const { rise = 1, near = 1, arms = 1, t = 0, breath = 0, C, head = [590, 745, 520], talk = 0, haze = 1, snatch = 0 } = o, br = sin(breath * TAU), up = sm(0, 1, rise), sw = sin(t * .7) * .8 + sin(t * 1.3 + 1) * .4, [hx, hy, hk] = head;
  // the back comes up out of the dark behind the chair: y above 900 is pressed together while she is still low
  const R = ([x, y]) => [560 + (x - 560) * lerp(.72, 1, up) + br * 3 * clamp((800 - y) / 500), (y < 1000 ? 1000 - (1000 - y) * lerp(.52, 1, up) : y) - br * 6 * clamp((900 - y) / 600)], P = (L) => L.map(R);
  const cl = { b: mix(M.hideD, M.ragS, .34), s: mix(M.hideD, M.maw, .3), l: mix(M.ragS, M.hideD, .28), d: mix(M.maw, M.hideD, .35), g: mix(M.ragG, M.hideD, .28) };
  let far = haze > 0 ? glow(570, 330 + 260 * (1 - up), 760, 560, mix(E.rim, M.ragL, .55), .62 * haze, .5) : "";
  // the skirt on the floor behind the chair
  const skirt = P([[270, 620], [180, 900], [120, 1180], [40, 1440], [-20, 1660], [90, 1718], [210, 1690], [330, 1730], [470, 1700], [620, 1732], [760, 1694], [890, 1726], [1010, 1690], [1100, 1650], [1050, 1420], [980, 1170], [930, 900], [860, 620]]), fold = (a, w) => brush(P(a), w, cl.d, .95, 7), fl = (a, w) => brush(P(a), w, cl.l, .55, 6);
  far += solid(curve(skirt, true, .34), { fill: mix(cl.b, cl.d, .35), w: 9, inner: [[[300, 800], [220, 1150], [120, 1640]], [[390, 860], [330, 1250], [280, 1720]], [[760, 860], [810, 1250], [850, 1720]], [[860, 800], [930, 1150], [1010, 1640]], [[500, 900], [470, 1300], [430, 1720]], [[660, 900], [680, 1300], [700, 1720]]].map((a, i) => fold(a, [4, 17 + 6 * hash(i), 26, 8])).join("") + [[[250, 900], [170, 1250], [70, 1600]], [[880, 900], [960, 1250], [1050, 1580]], [[345, 950], [290, 1300], [220, 1650]], [[815, 950], [870, 1300], [930, 1640]]].map((a) => fl(a, [1, 5, 1])).join("") });
  // back and shoulders: ONE dark shape, a hunched woman seen from the front, the spine only as knuckles on its edge
  const back = P([[250, 900], [170, 760], [128, 610], [140, 480], [205, 372], [300, 262], [410, 168], [540, 108], [670, 112], [790, 176], [880, 282], [950, 392], [992, 500], [992, 630], [940, 770], [850, 910], [700, 960], [560, 985], [400, 960]]), bd = curve(back, true, .46);
  let inn = fillP(curve(P([[120, 520], [260, 470], [330, 560], [420, 620], [420, 980], [120, 960]])), cl.s, .8) + fillP(curve(P([[1000, 520], [880, 470], [810, 560], [730, 620], [730, 980], [1010, 960]])), cl.s, .8);
  for (const [a, w] of [[[[540, 130], [400, 250], [290, 450], [250, 700]], [1, 9, 12, 2]], [[[600, 130], [470, 300], [400, 520], [380, 760]], [1, 7, 10, 2]], [[[690, 140], [760, 300], [790, 520], [800, 760]], [1, 8, 11, 2]], [[[760, 180], [870, 350], [910, 560], [900, 760]], [1, 8, 11, 2]]]) inn += fold(a, w);
  for (const [a, w] of [[[[480, 160], [330, 300], [215, 480]], [1, 5, 1]], [[[720, 150], [850, 300], [940, 480]], [1, 5, 1]], [[[640, 150], [690, 260], [720, 400]], [.6, 3, .6]]]) inn += fl(a, w);
  // shoulder blades and three ribs a side, barely there
  for (const q of [-1, 1]) { inn += brush(P([[566 + q * 150, 300], [566 + q * 262, 360], [566 + q * 300, 480], [566 + q * 236, 560]]), [1, 9, 10, 1], cl.d, .9, 7) + brush(P([[566 + q * 158, 290], [566 + q * 268, 345], [566 + q * 312, 460]]), [1, 4, 1], cl.l, .6, 6); }
  // worn gold hem with the bundles of hair: it hangs from the shoulders like a torn shawl
  const hemL = [[140, 560], [170, 700], [226, 830], [310, 930], [400, 985]], hemR = [[988, 570], [958, 700], [900, 820], [830, 910], [740, 975]], hem = (L) => { const a = P(L); return lineP(curve(a, false), INK, 26) + lineP(curve(a, false), cl.g, 15) + lineP(curve(a, false), mix(cl.g, INK, .55), 4); };
  far += solid(bd, { fill: cl.b, w: 9, inner: inn });
  // cold light along the ridge, a hard thin line: this draws the hunch
  far += brush(P([[136, 520], [205, 376], [304, 264], [412, 171], [540, 113], [668, 117], [786, 181], [874, 286], [944, 396], [986, 510]]).map(([x, y]) => [x, y + 7]), [1, 5, 7, 6, 7, 5, 1], mix(C.rim, cl.l, .25), .95, 22);
  for (const [x, y, z] of [[352, 218, 13], [424, 162, 17], [508, 122, 20], [600, 107, 21], [692, 122, 19], [774, 164, 16], [842, 226, 12]]) { const p = R([x, y]), a = (x - 575) * .13; far += solid(curve(orient([[-1.8, .9], [-1, .1], [-.45, -.55], [.35, -.6], [1, .05], [1.8, .9]].map(([u, v]) => { const q = rotP([u * z, v * z], a); return [p[0] + q[0], p[1] + q[1]]; })), true, .4), { fill: cl.b, w: 5, grain: false, swell: false, inner: "" }) + brush([[-1, .1], [-.42, -.48], [.3, -.52]].map(([u, v]) => { const q = rotP([u * z, v * z], a); return [p[0] + q[0], p[1] + q[1]]; }), [.6, 2.6, .6], C.rim, .9, 4); }
  const tf = [[hemL, .5, 96, 40], [hemL, .8, 90, 38], [hemR, .3, 88, 38], [hemR, .58, 98, 42], [hemR, .86, 88, 38]].map(([L, u, l, w], i) => { const p = tube(P(L), [1, 1]).pos(u); return B.tuft({ x: p[0], y: p[1] + 2, len: l, w, ang: 90 - sw * 3 + (hash(i) - .5) * 8, seed: 5 + i, C: { ...C, tuft: mix(M.tuftS, M.hideD, .34), tuftS: mix(M.tuftS, M.hideD, .62), ragD: cl.d, gold: cl.g }, ink: 5 }); }).join("");
  // arms. 0 = drawn in under the shoulders, 1 = out and down on both sides of the two people, a hand's width of air
  const ar = sm(0, 1, arms), bl = sin(t * .62) * 6, brr = sin(t * .57 + 1.4) * 6, jk = snatch > 0 ? sm(0, .07, snatch) * lerp(1, .5, sm(.5, 1, snatch)) : 0, mx = (a, b) => L2(a, b, ar);
  const SL = R([236, 452]), SR = R([904, 456]), EL1 = R([72 + bl * .4, 516]), ER1 = R([1004 - brr * .4, 534]);
  const aL = limb(SL, mx([130, 760], EL1), mx([200, 960], [170 + bl * .5, 868]), mx([150, 1060], [66 + bl, 1096]), { C, out: -1, seed: 9, cloth: cl, curl: lerp(.7, .34, ar) + .04 * sin(t * .8 + 2), spread: lerp(.3, .78, ar), turn: lerp(0, -44, ar), hw: 124 });
  const aR = limb(SR, mx([980, 780], ER1), mx([900, 980], [908 - brr * .5, 906]), mx([960, 1080], [996 - brr + jk * 60, 1140 - jk * 80]), { C, out: 1, seed: 5, cloth: cl, curl: lerp(.7, .36, ar) + jk * .4 + .04 * sin(t * .9), spread: lerp(.3, .78, ar), turn: lerp(0, 42, ar), hw: 124 });
  far += [hemL, hemR].map((L, i) => B.spray(P(L).map(([x, y]) => [x + (i ? -26 : 26), y - 46]), { size: 20, seed: 4 + i, C: { ragD: cl.d, gold: mix(cl.g, cl.b, .35) }, wear: .3, n: 9 })).join("") + hem(hemL) + hem(hemR) + tf + aL.upper + aR.upper + aL.sleeve + aR.sleeve;
  // round the head a hood of wet black hair: the dark gap that lifts the face off the back
  const S = hk / 400, hp = (x, y) => [hx + x * S, hy + y * S], hood = [[-30, -262], [90, -262], [190, -190], [236, -60], [232, 90], [214, 200], [190, 300], [150, 240], [96, 330], [40, 260], [-40, 300], [-96, 250], [-150, 330], [-196, 250], [-236, 130], [-252, -30], [-220, -170], [-130, -244]].map(([x, y], i) => hp(x + sw * 3 * clamp(y / 200), y));
  const nk = tube([R([575, 170]), R([572, 330]), hp(0, -170)], [74, 60, 56], 8); let nb = ""; for (let i = 0; i < 4; i++) { const p = nk.at(.12 + i * .2, 0), z = 24 + i * 3; nb += brush([[p[0] - z, p[1] + 9], [p[0], p[1] - 11], [p[0] + z, p[1] + 9]], [1, 6, 1], cl.l, .85, 5) + brush([[p[0] - z, p[1] + 18], [p[0], p[1] + 1], [p[0] + z, p[1] + 18]], [1, 5, 1], cl.d, .9, 5); }
  far += fillP(curve(orient(nk.strip(-1.25, 1.25, .1, 1, 6)), true, .5), cl.d, .5) + nb;
  { const vl = (q) => { const T1 = [[q * 30, -248], [q * 150, -252], [q * 262, -196], [q * 330, -60], [q * 372, 120], [q * 392, 300], [q * 372, 430], [q * 350, 330], [q * 322, 470], [q * 296, 330], [q * 262, 410], [q * 236, 260], [q * 214, 100], [q * 190, -80], [q * 120, -190]].map(([x, y]) => hp(x + sw * 9 * clamp((y + 200) / 500) ** 2, y)); const d = curve(orient(T1), true, .4); let e = ""; for (const [a, b, c] of [[60, 150, 300], [90, 230, 350], [110, 280, 372]]) e += curve([hp(q * a, -236), hp(q * b, -150), hp(q * (b + 50), 40), hp(q * c + sw * 7, 300)], false); return fillP(d, C.ragL, .2) + lineP(d, C.ragL, 3, .5) + lineP(e, C.ragL, 2.2, .3); }; far += vl(-1) + vl(1); }
  const loc = [], hi = []; for (const q of [-1, 1]) for (let i = 0; i < 9; i++) { const a = hash(i * 3.7 + q), b = hash(i * 5.9 + q * 3), w0 = 150 + i * 11, e = 300 + 250 * a, T = tube([hp(q * 10, -250 + i * 3), hp(q * (100 + i * 9), -232 + i * 7), hp(q * w0, -110), hp(q * (w0 + 14 * b) + sw * 2, 90), hp(q * (w0 - 40 + 60 * a) + sw * 6, e * .75), hp(q * (w0 - 60 + 90 * b) + sw * 10, e)], [4, 17, 25, 24, 13, .6], 9); loc.push(curve(orient(T.strip(-1, 1, 0, 1, 9)))); hi.push(curve(orient(T.strip(-.25, .02, .1, .9, 7)))); }
  far += solid([curve(orient(hood.slice(0, 11).concat([hp(-60, 120), hp(-200, 100)], hood.slice(14))), true, .5), ...loc], { fill: C.hair, w: 5, grain: false, swell: false, inner: fillP(hi.join(""), C.hairL, .75) });
  if (globalThis.__BRPROF) console.log({ loom: far.length, fore: aL.fore.length + aR.fore.length });
  const smk = jk > 0 ? [0, 1, 2].map((i) => B.smokeCurl({ x: aR.h.tips[i + 1][0], y: aR.h.tips[i + 1][1], u: clamp(snatch * 1.04 - i * .03), k: 210, t, n: 1, seed: 3 + i * 5 })).join("") : "";
  return { far, hands: aL.fore + aR.fore + smk, at: { collar: R([570, 330]), shoulders: [SL, SR], elbows: [EL1, [170, 868], ER1, [908, 906]], wrists: [aL.wrist, aR.wrist], handL: aL.h.mid, handR: aR.h.mid, tipL: aL.h.tip, tipR: aR.h.tip, cav: [566, 850] } };
}
// the bride's face that has come off: still warm, still kind, still speaking. Flowers of her crown hang on it
export function brideMask({ x, y, k, roll, t, talk = 0, C, expr = "kind" }) {
  let s = H.maskFace({ x, y, k, roll, t, C, expr, dead: .4, talk, warm: 1 }); const pt = (a, b) => { const q = rotP([a * k, b * k], roll); return [x + q[0], y + q[1]]; };
  [[-.24, -.3, .075], [-.09, -.365, .085], [.2, -.335, .07]].forEach(([a, b, r], j) => { const c = pt(a, b), R = r * k; let pe = ""; for (let i = 0; i < 5; i++) { const an = (i * 72 + j * 31 + roll) * D2R, e = (d, f) => [c[0] + cos(an + d) * R * f, c[1] + sin(an + d) * R * f]; pe += curve([c, e(-.52, .78), e(0, 1.05), e(.52, .78)]); } s += lineP(pe, INK, 6) + fillP(pe, mix(M.flower, C.b, .42)) + `<circle cx="${r1(c[0])}" cy="${r1(c[1])}" r="${r1(R * .27)}" fill="${mix(M.gold, C.d, .35)}"/>`; });
  return s;
}
