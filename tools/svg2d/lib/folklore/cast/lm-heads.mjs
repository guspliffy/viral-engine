// Until one o'clock (Lady Midday): THE THREE HEADS: lmBoy (12, straw-blond mop, freckles, sunburn), lmLittle (7, round, fox-red), lmFarmer (45, heavy, fox-brown full beard, black hat). K1, 24 Dec 2026.
// ============================== USAGE ==============================
//   import { lmBoy, lmLittle, lmFarmer, LM_EXPR, blinkAt } from "./folklore/cast/lm-heads.mjs";      per frame LL.resetIds(); LL.mood(..) first
//   lmBoy({ x, y, k, yaw, pitch, roll, expr, look, talk, blink, hat, hatOff, sweat, dust, tear, tearSide, lids, t, seed, light, past }) -> { back, front, at }      draw: back, body, front
//   x, y = head centre (px), k = px per hh (crown to chin, without hat and tufts). yaw + = faces screen right, -90..90 and 130..180 from behind. pitch + = looks down (-26..26). roll + = tips clockwise.
//   expr: a name | { from, to, u } (a blend: ALWAYS use it for a change) | { name, ...fields of B0 }
//     boy:    calm talk breathless beam proud freeze stammer think squint nothing idea unsure realise hope joy empty torn say
//     little: calm smile call careful beam puff            farmer: calm kind away cry            (every head knows every name)
//   talk 0..1 opens the mouth of every expression; blink 0..1; look [x, y] SCREEN directions -1..1 (added to the expression's own look)
//   sweat 0..1 beads that run (needs t)     dust 0..1 earth on cheeks and brow     tear 0..1: .25 = it wells, 1 = it has run down to the jaw and stays; it washes the dust away.  tearSide "both" (default) | "L" | "R" (screen)
//   lids 0..1 closes the eyes softly ("say", 28)      nose 0..1 sunburn (boy, 1)
//   hat: true | false.  Boy: straw hat (default false), hatOff 0..1 = it lifts off along at.hat, 1 = gone (somebody else draws it); hatGo [dx, dy] px more on its way. Farmer: black hat (default true); hatDown: true = the brim hides his eyes, from every side (5-7)
//   eyeFigure: true (farmer) = a small white hooded figure stands in both eyes (17); a number > 1 = that much bigger iris, the figure whole under the lid
//   light: 1 | -1 = the sun stands at screen right / left;   past(t) -> { x, y, roll } = the head earlier (locks lag)
//   at = { crown, top, chin, chinTip, mouth, eyeL, eyeR (screen left / right), nose, neckTop, ear, throat, hat (where fingers hold it: rear edge of the crown), hatBrimL, hatBrimR } screen px.      Weight 20 to 30 KB, with straw hat + 24
// ===================================================================
import * as LL from "../../legend-lm-look.mjs";
import { logHead } from "../../limbs.mjs";
import { curve, brush, brushD, fillP, line, sm, blinkAt } from "./tu-heads.mjs";
import { hatOnHead, pack } from "../../legend-lm-hat.mjs";
const { M, E, INK, lerp, clamp, hash, mix, uid } = LL, D2R = Math.PI / 180, R1 = (v) => { const q = Math.round(v * 10) / 10; return Object.is(q, -0) ? 0 : q; };
export { blinkAt, curve, brush, fillP, line, sm };
const op1 = (o) => (o < 1 ? ` opacity="${Math.round(o * 100) / 100}"` : "");
const oval = (cx, cy, rx, ry, c, op = 1) => `<ellipse cx="${R1(cx)}" cy="${R1(cy)}" rx="${R1(rx)}" ry="${R1(ry)}" fill="${c}"${op1(op)}/>`;
const clip = (d, inner) => { if (!inner) return ""; const id = uid("h"); return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`; };
const L2 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
const along = (P, u) => { const n = P.length - 1, x = clamp(u) * n, i = Math.min(n - 1, Math.floor(x)), f = x - i, g = (j) => P[clamp(j, 0, n)], [a, b, c, d] = [g(i - 1), g(i), g(i + 1), g(i + 2)]; return [0, 1].map((q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * f + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * f * f + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * f ** 3)); };

// ---------- the key drawings, hh, origin = head centre, crown -.5, chin .5, at yaw 0, 40, 85, 130, 180. Every point keeps its meaning from view to view
const YAWS = [0, 40, 85, 130, 180];
const keyed = (T, a) => { let i = 0; while (i < YAWS.length - 2 && a > YAWS[i + 1]) i++; const u = clamp((a - YAWS[i]) / (YAWS[i + 1] - YAWS[i])), G = (p, q) => (Array.isArray(p) ? p.map((v, j) => G(v, q[j])) : lerp(p, q, u)); return G(T[i], T[i + 1] ?? T[i]); };
// skin: 0 top far 1 forehead 2 brow 3 eye 4 cheekbone 5 under the nose 6 upper lip 7 mouth 8 lower lip 9 chin front 10 chin 11 jaw 12 jaw corner 13 before the ear 14 temple 15 top near
const face = (H) => H.concat([[-H[9][0], H[9][1]], [-H[7][0], H[7][1]], [-H[4][0], H[4][1]], [-H[2][0], H[2][1]], [-H[0][0], H[0][1]]]);
const backOf = (g) => [[[.33, -.3], [.385, -.15], [.4, -.03], [.41, .06], [.415, .13], [.41, .2], [.395, .26], [.38, .31], [.35, .36], [.31, .42], [.24, .45], [.17, .42], [.13, .36], [.12, .25], [.16, .0], [.25, -.28]], [[.3, -.3], [.33, -.15], [.34, -.03], [.34, .06], [.34, .13], [.33, .2], [.32, .24], [.31, .26], [.3, .28], [.28, .3], [.26, .3], [.25, .3], [.24, .28], [.23, .2], [.23, .0], [.23, -.28]]].map((L) => L.map(([x, y]) => [x * g, y]));
const P_EYE = [[.42, .0, .05, .08, 1], [.42, .0, .03, .08, 1]], P_NOSE = [Array(9).fill([.4, .1]), Array(9).fill([.35, .1])];
const BOY = {
  id: "boy", skin: [
    face([[.21, -.38], [.33, -.22], [.356, -.07], [.364, .03], [.37, .12], [.355, .2], [.33, .27], [.292, .335], [.236, .4], [.138, .47], [0, .5]]),
    [[.29, -.38], [.372, -.22], [.38, -.07], [.39, .04], [.405, .12], [.396, .21], [.378, .29], [.352, .35], [.306, .41], [.226, .472], [.1, .5], [-.035, .462], [-.142, .38], [-.222, .2], [-.205, -.04], [-.05, -.4]],
    [[.29, -.39], [.366, -.23], [.383, -.1], [.36, .0], [.38, .12], [.376, .232], [.397, .288], [.372, .325], [.386, .365], [.364, .44], [.25, .495], [.115, .452], [.02, .38], [-.05, .22], [-.04, -.02], [.08, -.4]], ...backOf(1)],
  eyeN: [[-.176, .04, .2, .18, 0], [.028, .04, .194, .18, 0], [.268, .042, .118, .174, 1], ...P_EYE], eyeF: [[.176, .04, .2, .18, 0], [.306, .038, .14, .176, 0], [.4, .05, .03, .1, 0], ...P_EYE],
  nose: [[[-.024, .07], [-.03, .14], [-.064, .19], [-.05, .234], [0, .252], [.05, .234], [.064, .19], [.03, .14], [.024, .07]], [[.196, .06], [.202, .145], [.176, .195], [.19, .236], [.258, .256], [.328, .236], [.344, .188], [.298, .128], [.252, .05]], [[.35, .05], [.345, .14], [.326, .2], [.345, .24], [.41, .252], [.49, .224], [.498, .18], [.44, .11], [.39, .02]], ...P_NOSE],
  nw: [[0, 0, .5, .95, .9, .95, .5, 0, 0], [0, 0, .3, .85, .95, 1, .95, .6, 0], [0, 0, .3, .7, 1, 1, 1, 1, .8]],
  mouth: [[0, .35, .1, .1], [.228, .35, .1, .066], [.37, .33, .09, .012], [.4, .3, .03, .01], [.35, .3, .02, .01]], ear: [[-.4, .1, 1.2], [-.25, .11, 1.24], [-.045, .1, 1.2], [.17, .1, 1.14], [.4, .1, 1.1]], earF: [[.4, .1, 1.2], [.41, .1, .6], [.3, .1, .4], [-.3, .1, .7], [-.4, .1, 1.1]], earR: .094,
  browY: -.128, brow: { o: [-.1, .03], m: [-.02, -.012], i: [.08, -.007], w: .036 }, irisR: .055, lash: .028, blushAt: [[-.215, .19, .105], [-.03, .195, .105], [.225, .195, .09]], neck: [[0, .42], [-.02, .42], [-.06, .38], [-.03, .38], [0, .38]],
  // hem of the hair: [lon, y, out]: tip, valley, tip ...; lon 0 over the nose, + his left (screen right). Long uneven bangs, locks before the ears, a ragged nape
  hair: { rx: .47, rz: .49, zc: -.02, yc: -.08, ry: .465, hem: [[-170, .32, .0], [-154, .24, 0], [-138, .33, .01], [-120, .16, 0], [-107, .1, .0], [-96, .02, .0], [-88, -.02, .0], [-74, .06, .0], [-61, -.12, .0], [-43, -.02, .02], [-37, -.24, .0], [-15, -.09, .02], [-10, -.29, 0], [12, -.1, .02], [15, -.28, 0], [35, -.11, .02], [38, -.23, .0], [54, -.03, .02], [62, -.12, .0], [76, .06, .0], [88, -.02, .0], [97, .02, .0], [110, .1, .0], [126, .16, 0], [142, .33, .01], [158, .25, 0], [174, .33, .0], [182, .24, 0]],
    tufts: [[-22, 78, -80, 58, .56, .06, .3], [26, 82, 62, 78, .63, .055, .3], [40, 72, 88, 48, .59, .062, .24], [170, 62, 192, 50, .56, .06, .2]] },
};
const LITTLE = {
  id: "little", skin: [
    face([[.24, -.4], [.37, -.22], [.395, -.06], [.402, .05], [.415, .15], [.413, .235], [.392, .31], [.352, .372], [.29, .43], [.17, .484], [0, .5]]),
    [[.3, -.4], [.415, -.22], [.42, -.06], [.428, .05], [.458, .15], [.452, .235], [.424, .305], [.394, .362], [.345, .422], [.25, .484], [.11, .5], [-.04, .478], [-.17, .4], [-.255, .2], [-.235, -.04], [-.05, -.4]],
    [[.3, -.4], [.39, -.24], [.4, -.1], [.38, .02], [.402, .13], [.396, .205], [.41, .262], [.386, .305], [.394, .345], [.375, .43], [.27, .492], [.12, .465], [.02, .39], [-.06, .22], [-.045, -.02], [.08, -.4]], ...backOf(1.06)],
  eyeN: [[-.186, .078, .15, .14, 0], [.036, .078, .147, .14, 0], [.278, .078, .092, .138, 1], ...P_EYE], eyeF: [[.186, .078, .15, .14, 0], [.332, .076, .11, .138, 0], [.42, .08, .03, .1, 0], ...P_EYE],
  nose: [[[-.02, .1], [-.024, .14], [-.05, .165], [-.04, .198], [0, .212], [.04, .198], [.05, .165], [.024, .14], [.02, .1]], [[.222, .09], [.226, .14], [.205, .165], [.215, .2], [.27, .216], [.326, .2], [.338, .162], [.302, .12], [.268, .08]], [[.37, .08], [.365, .13], [.35, .165], [.365, .2], [.42, .212], [.474, .19], [.48, .155], [.44, .11], [.4, .05]], ...P_NOSE],
  nw: [[0, 0, .4, .9, .95, .9, .4, 0, 0], [0, 0, .3, .8, .95, 1, .95, .5, 0], [0, 0, .3, .7, 1, 1, 1, 1, .8]],
  mouth: [[0, .31, .1, .1], [.25, .31, .1, .066], [.38, .29, .09, .014], [.4, .3, .03, .01], [.35, .3, .02, .01]], ear: [[-.435, .17, 1.12], [-.27, .18, 1.2], [-.05, .17, 1.16], [.18, .16, 1.1], [.435, .15, 1.04]], earF: [[.435, .17, 1.12], [.44, .16, .6], [.3, .1, .4], [-.32, .15, .7], [-.435, .15, 1.04]], earR: .1,
  browY: -.128, brow: { o: [-.07, .012], m: [-.008, -.016], i: [.058, -.002], w: .021 }, irisR: .062, lash: .024, blushAt: [[-.27, .225, .088], [-.05, .23, .09], [.24, .225, .078]], neck: [[0, .42], [-.02, .42], [-.06, .38], [-.03, .38], [0, .38]],
  hair: { rx: .452, rz: .485, zc: -.03, yc: -.07, ry: .45, hem: [[-170, .22, .01], [-158, .17, 0], [-146, .22, .02], [-133, .16, 0], [-113, .2, .03], [-97, .03, .02], [-86, .02, .02], [-70, .15, .03], [-55, -.13, .01], [-44, -.12, .04], [-33, -.2, .01], [-17, -.13, .04], [-7, -.19, .01], [18, -.215, .04], [25, -.27, .01], [46, -.15, .04], [56, -.14, .01], [71, .14, .03], [86, .02, .02], [97, .03, .02], [114, .2, .03], [134, .16, 0], [148, .22, .02], [160, .17, 0], [172, .22, .01], [181, .17, 0]],
    tufts: [[36, 82, 40, 84, .565, .035, .28], [40, 80, 84, 66, .54, .045, .3], [28, 84, -66, 74, .52, .04, .3]] },
};
const FARMER = {
  id: "farmer", skin: [
    face([[.22, -.4], [.34, -.24], [.36, -.08], [.364, .02], [.37, .11], [.364, .19], [.35, .26], [.325, .33], [.28, .4], [.18, .475], [0, .5]]),
    [[.3, -.4], [.392, -.24], [.408, -.09], [.412, .0], [.428, .1], [.416, .18], [.4, .26], [.38, .33], [.34, .4], [.26, .475], [.12, .5], [-.04, .465], [-.155, .37], [-.232, .16], [-.215, -.08], [-.05, -.42]],
    [[.3, -.4], [.392, -.25], [.425, -.11], [.392, -.025], [.412, .08], [.41, .17], [.425, .235], [.4, .285], [.415, .33], [.4, .42], [.3, .49], [.13, .45], [.03, .38], [-.05, .19], [-.035, -.06], [.08, -.42]], ...backOf(1.02)],
  eyeN: [[-.152, -.005, .134, .108, 0], [.045, -.005, .13, .108, 0], [.284, -.002, .086, .106, 1], ...P_EYE], eyeF: [[.152, -.005, .134, .108, 0], [.312, -.008, .096, .106, 0], [.42, .0, .03, .08, 0], ...P_EYE],
  nose: [[[-.042, -.08], [-.05, .05], [-.1, .118], [-.086, .172], [0, .206], [.086, .172], [.1, .118], [.05, .05], [.042, -.08]], [[.192, -.09], [.2, .05], [.165, .115], [.182, .172], [.29, .21], [.39, .176], [.405, .115], [.344, .03], [.28, -.1]], [[.35, -.1], [.345, .04], [.322, .115], [.34, .176], [.455, .204], [.545, .172], [.555, .112], [.492, .0], [.41, -.11]], ...P_NOSE],
  nw: [[0, .1, .7, 1, .8, 1, .8, .55, .1], [0, 0, .6, 1, .9, 1, 1, 1, .4], [0, 0, .5, .9, 1, 1, 1, 1, .8]],
  mouth: [[0, .312, .1, .1], [.25, .312, .1, .066], [.4, .3, .1, .016], [.4, .26, .03, .01], [.35, .26, .02, .01]], ear: [[-.4, .06, 1.15], [-.25, .08, 1.22], [-.045, .07, 1.2], [.15, .07, 1.12], [.395, .06, 1.0]], earF: [[.4, .06, 1.15], [.43, .06, .55], [.3, .04, .4], [-.3, .05, .6], [-.395, .06, 1.0]], earR: .108,
  browY: -.095, brow: { o: [-.108, .036], m: [-.02, -.012], i: [.08, .004], w: .056 }, irisR: .047, lash: .024, blushAt: [[-.235, .1, .078], [-.06, .1, .08], [.21, .1, .07]], neck: [[0, .42], [.01, .42], [-.04, .38], [-.02, .38], [0, .38]],
  hair: { rx: .4, rz: .47, zc: -.03, yc: -.07, ry: .44, hem: [[-170, .29, .01], [-158, .24, 0], [-146, .3, .01], [-133, .23, 0], [-113, .2, .02], [-97, .0, .01], [-87, .02, .01], [-72, .12, .02], [-56, -.22, .0], [-36, -.3, .0], [-18, -.33, .01], [0, -.33, .0], [18, -.33, .01], [36, -.3, .0], [56, -.22, .0], [72, .12, .02], [87, .02, .01], [97, .0, .01], [113, .2, .02], [134, .23, 0], [148, .3, .01], [160, .24, 0], [172, .29, .01], [181, .24, 0]], tufts: [] },
};

// ---------- expressions. open = upper lid, low = lower lid up, bi bo ba = brow inner / outer / arch up, kn = brows together, mo = mouth open, ms = smile, mw = width, mr = round, my = down, lau = laughing mouth hangs from its upper line, shut = lids closed,
// hap = they close in an upward bow, press, bl = blush, sk = one corner up, te = teeth, tr = the face trembles, lx ly = own look, hunt = eyes run left and right, wet = water in the eyes, tong = tip of the tongue in the corner, bag = tired folds ----------
export const B0 = { open: .96, low: 0, bi: 0, bo: 0, ba: 0, kn: 0, mo: 0, ms: .12, mw: .9, mr: 0, my: 0, lau: 0, shut: 0, hap: 0, press: 0, bl: .7, sk: 0, te: 0, tr: 0, lx: 0, ly: 0, iris: 1, hunt: 0, wet: 0, tong: 0, cheek: 0, bag: 0 };
const X0 = {
  calm: {}, talk: { open: 1.12, low: -.03, bi: .048, bo: -.014, kn: .25, mo: .07, ms: -.12, mw: 1.0, mr: .1, te: .9, lx: .55, iris: .92, tr: .25, bl: .8 },
  breathless: { open: .94, low: .12, bi: .056, bo: -.024, kn: .3, mo: .075, mr: .55, ms: -.25, mw: .8, te: .5, lx: .2, bl: 1, tr: .2, bag: .4 },
  beam: { open: .9, low: .2, bi: .012, ba: .03, mo: .085, ms: 1.05, mw: 1.42, lau: .95, te: 1, bl: 1, cheek: .8, wet: .25 }, proud: { open: .82, low: .16, ba: .02, ms: .85, mw: 1.12, bl: .95, cheek: .45 },
  freeze: { open: 1.26, low: -.1, bi: .042, bo: .0, ba: .02, ms: -.12, mw: .66, press: .6, iris: .78, bl: .25, tr: .3 }, stammer: { open: 1.1, bi: .054, bo: -.022, kn: .35, mo: .04, ms: -.2, mw: .86, mr: .25, te: .6, lx: -.35, ly: .05, bl: .5, iris: .92, tr: .3 },
  think: { open: 1.0, low: .06, bi: .032, bo: -.012, kn: .6, mo: .022, ms: -.12, mw: .8, hunt: 1, bl: .5, te: .3 }, squint: { open: .44, low: .36, bi: -.022, bo: -.004, kn: .9, mo: .05, ms: .1, mw: 1.12, te: 1, lx: .75, ly: -.1, bl: .85, cheek: .5 },
  nothing: { open: 1.2, low: -.08, bi: .06, bo: -.006, ba: .008, kn: .3, mo: .09, ms: -.2, mw: .74, mr: .55, iris: .76, bl: .1, te: .3, tr: .6 }, idea: { open: 1.2, low: -.06, bi: .012, ba: .045, bo: .012, mo: .11, ms: .35, mw: 1.12, te: .9, lau: .3, iris: .92, bl: .85 },
  unsure: { open: .88, low: .1, bi: .05, bo: -.022, kn: .35, ms: -.2, mw: .78, mo: .022, te: .3, lx: -.3, ly: .3, bl: .6 }, realise: { open: 1.0, low: .12, bi: .076, bo: -.036, kn: .4, mo: .055, ms: -.3, mw: .98, te: .9, bl: .5, tr: .4, wet: 1, bag: .6 },
  hope: { open: 1.2, low: -.02, bi: .054, bo: -.004, ba: .026, mo: .036, ms: .22, mw: .84, te: .4, wet: .8, ly: -.3, bl: .7 }, joy: { shut: 1, hap: 1, low: .3, bi: .036, bo: -.008, ba: .02, mo: .15, ms: .95, mw: 1.45, lau: 1, te: 1, bl: 1, cheek: 1 },
  empty: { open: .72, low: .06, bi: .04, bo: -.034, mo: .03, ms: -.18, mw: .84, te: .3, iris: .84, bl: .1, bag: .8, lx: 0, ly: .1 }, torn: { open: 1.1, low: .04, bi: .07, bo: -.026, kn: .6, mo: .042, ms: -.3, mw: .9, te: .5, wet: 1, tr: .5, bl: .4, bag: .5 },
  say: { open: .66, low: .14, bi: .074, bo: -.044, kn: .35, mo: .036, ms: -.34, mw: .86, te: .5, wet: .8, ly: .3, bl: .6, bag: .4 },
  smile: { open: .98, low: .06, ba: .008, ms: .95, mw: 1.3, bl: 1, cheek: .25 }, call: { open: 1.04, ba: .026, bi: .014, mo: .14, ms: .5, mw: 1.05, mr: .15, te: 1, lau: .5, bl: 1 },
  careful: { open: .56, low: .04, bi: .0, ba: .012, ms: .2, mw: .72, tong: 1, ly: .9, bl: .9 }, puff: { open: .84, low: .1, bi: .034, bo: -.012, mo: .055, mr: .7, ms: .1, mw: .66, ly: .6, bl: 1.2 },
  kind: { open: .7, low: .1, bi: .026, bo: -.014, ms: .1, bag: .7 }, away: { open: .62, low: .08, bi: .044, bo: -.02, kn: .4, ms: -.4, lx: .8, ly: .25, bag: .9 },
  cry: { open: 1.02, low: .08, bi: .066, bo: -.034, kn: .7, mo: .036, ms: -.65, mw: 1.05, te: .9, wet: 1, lx: .3, bag: 1, bl: .9, tr: .3 },
};
export const LM_EXPR = X0;
const OWN = { little: { beam: { mo: .1, mw: 1.5, open: .94, low: .14 }, calm: { ms: .3, open: 1 } }, farmer: { calm: { open: .74, bi: .02, bo: -.016, ms: -.12, bag: .7 }, beam: { mo: .05, mw: 1.1 } } };
function expression(e, who) {
  const named = (n) => { if (!X0[n]) throw new Error(`lm-heads: no expr "${n}" (have ${Object.keys(X0).join(", ")})`); return { ...B0, ...X0[n], ...(OWN[who]?.[n] ?? {}) }; }, blend = (a, b, u) => { const o = {}; for (const q in B0) o[q] = lerp(a[q], b[q], clamp(u)); return o; };
  const one = (q) => (q == null ? named("calm") : typeof q === "string" ? named(q) : q.from !== undefined ? blend(one(q.from), one(q.to), q.u ?? 0) : { ...named(q.name ?? "calm"), ...q }); return one(e);
}
const colours = (who) => { const p = who[0], g = (n) => M[p + n]; return { f: g("skin"), s: g("skinS"), l: g("skinL"), line: mix(g("skinS"), INK, .42), hair: who === "boy" ? mix(g("hair"), g("hairS"), .16) : g("hair"), hairS: g("hairS"), hairL: g("hairL"), hairD: mix(g("hairS"), INK, .45), white: E.white, whiteS: mix(g("skinS"), E.white, .5), iris: who === "boy" ? mix(E.iris, INK, .14) : who === "farmer" ? E.irisF : E.irisL, blush: g("blush"), lip: mix(M.blip, g("skin"), .45), mouth: mix(E.hole, M.blip, .3), tongue: mix(M.blip, g("blush"), .5) }; };

function head(o, G) {
  const who = G.id, k = o.k ?? 200, t = o.t ?? 0, seed = o.seed ?? 1, X = expression(o.expr, who), C = colours(who), talk = clamp(o.talk ?? 0), small = k < 110, lt = (typeof o.light === "number" ? o.light : 1) >= 0 ? 1 : -1; if (o.lids) X.shut = Math.max(X.shut, clamp(o.lids));
  const yaw = ((((o.yaw ?? 0) + 540) % 360) + 360) % 360 - 180, s = yaw < 0 ? -1 : 1, a = Math.abs(yaw), pitch = clamp(o.pitch ?? 0, -30, 30), trm = X.tr ? Math.sin(t * 43 + seed) * .3 * X.tr : 0, roll = (o.roll ?? 0) + trm, cr = Math.cos(roll * D2R), sr = Math.sin(roll * D2R), sp = Math.sin(pitch * D2R) * .85, front = Math.max(0, Math.cos(a * D2R)), cy = Math.cos(yaw * D2R), sy = Math.sin(yaw * D2R);
  const wx = who === "farmer" ? 1.09 : 1, scr = (x, y) => [o.x + (x * wx * cr - y * sr) * k, o.y + (x * wx * sr + y * cr) * k], P = ([x, y], z = 0) => scr(x * s, y + sp * z), P3 = (Xx, Y, Z) => { const x = Xx * cy + Z * sy, z = -Xx * sy + Z * cy, p = scr(x, Y + sp * z); p.push(z); return p; };
  const zf = (x, y) => .38 * Math.sqrt(Math.max(.05, 1 - (y / .75) ** 2)) * (.35 + .65 * front) + .04, Pf = (p) => P(p, zf(p[0], p[1])), K = (q) => keyed(G[q], a), lw = k > 560 ? 12 + .01 * (k - 560) : Math.max(small ? 2 : 3, .0215 * k), li = k > 560 ? 7 + .004 * (k - 560) : Math.max(1.3, .0125 * k), at = {};
  const lag = o.past ? clamp((o.past(t - .1).x - o.past(t).x) / k * .8, -.12, .12) + clamp(((o.past(t - .1).roll ?? 0) - (o.past(t).roll ?? 0)) * .012, -.1, .1) : 0, sway = Math.sin(t * 1.7 + seed) * .007;
  // ---- the skin: the jaw drops with the mouth ----
  const sk = K("skin").map((p) => [...p]), jaw = talk * .028 + X.mo * .34; for (const [i, w] of [[7, .15], [8, .5], [9, .95], [10, 1], [11, .8], [12, .3]]) sk[i][1] += jaw * w;
  const skz = [.36, .3, .16, .14, .13, .13, .14, .15, .16, .18, .22, .26, .2, .1, .02, .3], skP = sk.map((p, i) => P(p, skz[i] * (a > 100 ? .4 : 1))), skD = curve(skP, [0, 15]), showSkin = a < 146;
  let last = ""; const edge = (w) => `<use href="#${last}" fill="none" stroke="${INK}" stroke-width="${R1(w)}" stroke-linejoin="round"/>`;
  const shaded = (d, f, sh, w = .055, inner = "") => { const id = last = uid("s"), e = Math.abs(w); return `<defs><path id="${id}" d="${d}"/></defs><clipPath id="${id}c"><use href="#${id}"/></clipPath><use href="#${id}" fill="${sh}"/><g clip-path="url(#${id}c)"><use href="#${id}" x="${R1(e * k * lt)}" y="${R1(-e * .45 * k)}" fill="${f}"/>${inner}</g>`; };   // a flat shape with one hard shadow on the side away from the sun
  // ---- ears, big and sunburnt ----
  const ear = (key, far) => {
    const [ex, ey, es] = K(key); if (far && a > 24 && a < 140) return ""; const r = G.earR * es, d = far ? 1 : -1, q = a > 100 ? -d : d, Q = ([x, y]) => P([ex + q * x * r * .68, ey + y * r], -.05); if (!far) at.ear = P([ex, ey], -.05);
    const D = curve([[-.55, -.6], [.0, -1.0], [.66, -.92], [1.02, -.3], [.8, .4], [.3, 1.0], [-.32, .9], [-.62, .4]].map(Q)), hot = mix(C.f, C.blush, who === "little" ? .25 : .45); return shaded(D, mix(C.f, C.blush, who === "little" ? .06 : .2), mix(C.f, C.s, .7), .025, fillP(curve([[-.5, -.4], [.1, -.68], [.62, -.5], [.62, .1], [.2, .5], [-.4, .6]].map(Q)), mix(hot, C.s, .3), .8)) + edge(lw * .9) + (small ? "" : brush([[.58, -.42], [.12, -.6], [-.16, -.2], [.14, .06], [-.05, .42]].map(Q), [.2, .9, 1, .8, .1].map((v) => v * li), C.line, .85));
  };
  // ---- the hat (its place decides how the hair lies) ----
  const hatOff = clamp(o.hatOff ?? 0), straw = who === "boy" && o.hat && hatOff < 1, felt = who === "farmer" && o.hat !== false; let H = null, hatShade = "";
  if (straw || felt) { const e = hatOff * hatOff * (3 - 2 * hatOff); H = felt ? hatOnHead({ x: o.x, y: o.y, k, yaw, pitch: pitch + (o.hatDown ? 25 * cy : 0), roll: roll + (o.hatDown ? 25 * sy : 0), kind: "felt", seat: o.hatDown ? -.2 : -.27, tip: o.hatDown ? 0 : -3 }) : hatOnHead({ x: o.x, y: o.y, k, yaw, pitch, roll, wear: o.wear, t, lift: [(.1 * e * cr + 1.05 * e * sr) * k + (o.hatGo?.[0] ?? 0), (-1.05 * e * cr + .1 * e * sr) * k + (o.hatGo?.[1] ?? 0)], tip: -7 - 8 * e }); at.hat = H.at.crown; at.hatBrimL = H.at.brimL; at.hatBrimR = H.at.brimR; }
  const pressed = H ? 1 - sm(.02, .4, hatOff) : 0;
  // ---- hair on the skull, in true 3-D so nothing jumps when he turns ----
  let hairB = "", hairF = "", frD = "";
  {
    const h = G.hair, ry = lerp(h.ry, .27, pressed), rx = h.rx * (1 - .04 * pressed), rz = h.rz * (1 - .04 * pressed), tR = Math.atan2(rx * cy, rz * sy) / D2R, hemAll = h.hem, NH = hemAll.length;
    const at3 = (th, y, out = 0) => { const c = (y < h.yc ? Math.sqrt(Math.max(0, 1 - ((h.yc - y) / ry) ** 2)) : 1 - .2 * ((y - h.yc) / .45) ** 2) + out, q = th * D2R, sw = (lag + sway) * sm(-.25, .3, y); return P3(rx * c * Math.sin(q) + sw * cy, y, h.zc + rz * c * Math.cos(q)); };
    const hemY = (th) => { const v = ((th + 180) % 360 + 360) % 360 - 180; let i = NH - 1; for (let j = 0; j < NH; j++) if (hemAll[j][0] <= v) i = j; if (v < hemAll[0][0]) i = NH - 1; const A = hemAll[i], B = hemAll[(i + 1) % NH], bx = B[0] + (i === NH - 1 ? 360 : 0), ax = A[0], x = v < ax ? v + 360 : v, u = clamp((x - ax) / Math.max(1, bx - ax)); return [lerp(A[1], B[1], u), lerp(A[2], B[2], u)]; };
    const up = h.yc - ry, side = (th) => { const [y1, o1] = hemY(th); return Array.from({ length: 6 }, (_, i) => at3(th, lerp(y1, up, Math.sin(i / 6 * Math.PI / 2)), o1 * (1 - i / 5) * (i < 5 ? 1 : 0))); }, R = side(tR), Lf = side(tR - 180).reverse(), top = at3(0, up), hl = [], cor = [], vis = [];
    for (const g of [-360, 0, 360]) for (let i = 0; i < NH; i++) { const th = hemAll[i][0] + g; if (th > tR - 180 + 7 && th < tR - 7) vis.push([th, hemAll[i][1], hemAll[i][2], i]); }
    vis.forEach((v0, j) => { const d0 = Math.min(v0[0] - (tR - 180), tR - v0[0]), sm0 = sm(5, 26, d0), A0 = vis[j - 1] ?? v0, B0 = vis[j + 1] ?? v0; v0[4] = lerp((v0[1] * 2 + A0[1] + B0[1]) / 4, v0[1], sm0); });   // a lock that turns away melts into its neighbours, no black sliver at the rim
    vis.forEach((v0) => { v0[1] = v0[4]; });
    vis.forEach(([th, y, out], j) => { const e = Math.min(1, Math.min(th - (tR - 180), tR - th) / 9), sd = vis[j + 1] ? vis[j + 1] : null; const [y0, o0] = [y, out]; hl.push(at3(th, y0, o0 * e)); cor.push(hl.length - 1); if (sd) { const m = (th + sd[0]) / 2, tipFirst = y > sd[1], ym = tipFirst ? lerp(y, sd[1], .42) : lerp(y, sd[1], .58); hl.push(at3(m + (tipFirst ? .5 : -.5), ym, (out + sd[2]) * .5)); } });
    const pts = [...hl, ...R, top, ...Lf], capD = curve(pts, cor.concat([hl.length, pts.length - 1])); frD = capD;
    // ink lines from the valleys up into the hair, folds and light strokes along the locks
    let ins = ""; const rise = (th, y0, y1, bend, ws, col, op) => { const L = [0, .34, .67, 1].map((u) => at3(th + bend * u * u, lerp(y0, y1, u), .004)); return Math.min(...L.map((q) => q[2])) < .02 ? "" : brush(L, ws.map((v) => v * k), col, op); };
    ins += fillP(curve([...hl.filter((_, i) => i % 2 === 0), ...hl.filter((_, i) => i % 2 === 0).reverse().map((p) => [p[0], p[1] - .055 * k])], true), C.hairS, .45);
    hemAll.forEach(([th, y, out], i) => { const j = hash(i * 3.7 + 1), nxt = hemAll[(i + 1) % NH], tip = y > nxt[1], tw = th > 0 ? -1 : 1; if (small && i % 3) return; void out; if (!tip) ins += rise(th, y, y - .1 - .09 * j, tw * 9, [.016, .013, .008, .002], INK, 1); else { ins += rise(th + 3 * tw, y - .05, y - .2 - .1 * j, tw * 8, [.002, .012, .012, .002], C.hairS, .9); if (!small) ins += rise(th - 3 * tw, y - .09, y - .24, tw * 8, [.002, .009, .009, .002], C.hairD, .65); } });
    if (!small) for (let i = 0; i < 26; i++) { const th = -180 + i * 360 / 26 + 8 * hash(i * 1.9), y0 = lerp(h.yc - .16, h.yc - .24, hash(i * 5.3)) + (who === "farmer" ? .16 : 0), len = .06 + .07 * hash(i * 2.3), tw = Math.sin(th * D2R) > 0 ? -1 : 1; if (i % 5 === 4 || (who === "farmer" && Math.abs(th) < 70)) continue; ins += rise(th, y0, y0 - len, tw * 6, [.002, .02, .016, .002], i % 4 === 3 ? C.hairS : C.hairL, i % 4 === 3 ? .7 : .95); }
    const cap = shaded(capD, C.hair, mix(C.hair, C.hairS, .85), .045, ins), hemLine = line(curve([R[1], R[0], ...hl.slice().reverse(), Lf[Lf.length - 1], Lf[Lf.length - 2]], cor.map((i) => hl.length - 1 - i + 2).concat([1, hl.length + 2]), false), lw * .95);
    const leaf = (A, B, W, bow) => { const dx = B[0] - A[0], dy = B[1] - A[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, sp2 = (u) => [lerp(A[0], B[0], u) + nx * bow * l * Math.sin(Math.PI * u ** .8), lerp(A[1], B[1], u) + ny * bow * l * Math.sin(Math.PI * u ** .8)], S = [.0, .35, .7].map(sp2), ww = [1.1, .95, .55]; return curve([...S.map((q, i) => [q[0] + nx * W * ww[i], q[1] + ny * W * ww[i]]), B, ...S.map((q, i) => [q[0] - nx * W * ww[i], q[1] - ny * W * ww[i]]).reverse()], [0, 3, 6]); };
    const S3 = (lon, lat, r) => { const c = Math.cos(lat * D2R) * r; return P3(c * Math.sin(lon * D2R), h.yc - r * Math.sin(lat * D2R), h.zc + c * Math.cos(lon * D2R)); };
    let bd = "", bh = ""; h.tufts.forEach(([l0, b0, l1, b1, r1, w, bow], i) => { if (pressed > .98 && b0 > 10) return; const g = b0 > 10 ? 1 - pressed : 1, A = S3(l0, b0, b0 > 62 ? .42 : .43), B = S3(l1 + (lag + sway) * 70, b1, lerp(.36, r1, g)); if (B[2] < -.36) return; bd += leaf(A, B, w * k * (.4 + .6 * g), -bow); bh += brush([L2(A, B, .5), L2(A, B, .72), L2(A, B, .9)], [.003, .014, .003].map((v) => v * k), i % 2 ? C.hairS : C.hairL, .85); });
    hairB = `<path d="${bd}${capD}" fill="${C.hair}" stroke="${INK}" stroke-width="${R1(lw * 1.9)}" stroke-linejoin="round"/>`; hairF = cap + hemLine + (bd ? `<path d="${bd}" fill="${C.hair}"/>` + (small ? "" : bh) : ""); at.crown = P3(0, -.5, 0).slice(0, 2);
    // the nape: dark hair behind the neck, seen under the ears from the front
    if (who !== "farmer" && a < 60) { const n = 9, L = Array.from({ length: n }, (_, i) => { const u = i / (n - 1) * 2 - 1, x = u * .37, z = -.24; return P3(x, (i % 2 ? .41 : .3) - (who === "little" ? .07 : .02) - .07 * Math.abs(u), z).slice(0, 2); }), D = curve([P3(-.42, -.12, -.12).slice(0, 2), ...L, P3(.42, -.12, -.12).slice(0, 2)], true); hairB = `<path d="${D}" fill="${mix(C.hair, C.hairS, .8)}" stroke="${INK}" stroke-width="${R1(lw)}" stroke-linejoin="round"/>` + hairB; }
  }
  if (H) { const q = H.at, up = (e, d) => [e[0] + sr * d, e[1] - cr * d], y0 = felt ? (o.hatDown ? .13 : -.17) : -.12; hatShade = curve([scr(-.7, -.7), scr(.7, -.7), scr(.55, y0 + sp * .2), scr(0, y0 + .035 + sp * .3), scr(-.55, y0 + sp * .2)], [0, 1]); void q; void up; }
  // ---- the face ----
  let f = "", over = ""; const eyeAt = {}, op = 1 - sm(52, 80, a);
  if (showSkin) {
    let ins = ""; const nb = K("nose"), burn = who === "boy" ? (o.nose ?? 1) : .35;
    ins += `<g transform="translate(${R1(-.015 * k * lt)} ${R1(.045 * k)})">${fillP(frD, C.s, .8)}</g>` + (hatShade ? fillP(hatShade, C.s, who === "farmer" && o.hatDown ? .95 : .6 * (1 - sm(0, .5, hatOff))) : "");
    for (const [b, w] of [[-1, 1], [1, 1 - sm(20, 55, a)]]) { if (a > 112 || w < .05) continue; const [bx, by, br] = b < 0 ? keyed([...G.blushAt, [.38, .1, .06], [.38, .1, .05]], a) : keyed([[-G.blushAt[0][0], G.blushAt[0][1], G.blushAt[0][2]], [.42, G.blushAt[1][1], .05], [.5, .1, .03], [.5, .1, .02], [.5, .1, .02]], a), [px, py] = Pf([bx, by - .02 * X.cheek]); ins += oval(px, py, br * k * (b > 0 ? .5 + .5 * front : 1), br * .78 * k, C.blush, clamp(X.bl, 0, 1.2) * w * .42); }
    if (who === "boy" && a < 112 && burn > 0) ins += fillP(curve([[nb[2][0] - .1, .14], [nb[4][0], .1], [nb[6][0] + .1 * (1 - sm(20, 60, a)), .14], [nb[6][0] + .06 * (1 - sm(20, 60, a)), .22], [nb[4][0], .25], [nb[2][0] - .06, .22]].map(Pf)), C.blush, .34 * burn);   // the sun has sat on his nose for weeks
    if (!small && a < 112) { const L = [2, 3, 4, 5, 6].map((i) => { const j = lt * s > 0 ? i : [14, 14, 13, 13, 12][i - 2], d = lt * s > 0 ? -.03 : .03; return P([sk[j][0] + d, lerp(sk[2][1], sk[6][1], (i - 2) / 4)], .12); }); ins += brush(L, [.002, .012, .016, .01, .002].map((v) => v * k), C.l, .8); }
    if (a < 112) ins += `<g transform="translate(${R1(-.028 * k * lt)} ${R1(.026 * k)})">${fillP(curve(nb.map(Pf)), C.s, .6)}</g>`;
    if (who === "farmer" && a < 112) for (const [key, side] of [["eyeN", -1], ["eyeF", 1]]) { if (key === "eyeF" && a > 60) continue; const e = K(key), q = (u, v) => Pf([e[0] - side * u * e[2], e[1] + v]); ins += fillP(curve([q(.62, -.07), q(.5, .0), q(.56, .04), q(.82, .02), q(.8, -.07)], [0, 2]), C.s, .55) + fillP(curve([q(-.48, .05), q(-.1, .076), q(.42, .058), q(.32, .092), q(-.08, .115), q(-.44, .08)], [0, 2]), C.s, .5); }
    if (o.dust > 0 && a < 112) { const db = clamp(o.dust), sh = (cx, cy2, r, i) => fillP(curve(Array.from({ length: 9 }, (_, j) => { const q = j / 9 * Math.PI * 2, v = r * (.7 + .55 * hash(i * 7 + j * 3.1)); return Pf([cx + Math.cos(q) * v * 1.25, cy2 + Math.sin(q) * v * .8]); })), mix(M.earth, C.s, .3), .52 * db); const m = nb[4][0], w = lerp(1, .6, sm(20, 80, a)); [[-.24, .23, .06], [.2, .27, .055], [-.13, .4, .045], [.12, -.13, .04], [-.29, .1, .03], [.27, .14, .035], [-.05, -.12, .025], [.08, .43, .03]].forEach(([x, y, r], i) => { const X1 = a > 50 && x > 0 ? m - .2 - x * .4 : m + x * w; ins += sh(X1, y, r * w, i); if (!small) ins += oval(...Pf([X1 + .07 * w, y - .05]), .006 * k, .006 * k, M.earthD, .55 * db) + oval(...Pf([X1 - .06 * w, y + .045]), .0045 * k, .0045 * k, M.earthD, .55 * db); }); }
    f = shaded(skD, C.f, mix(C.f, C.s, .8), .055, ins);
    const out = (op > .5 ? [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13] : [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]).map((i) => skP[i]); f += line(curve(out, [], false), lw) + (op <= .5 ? brush([skP[11], L2(skP[11], skP[12], .6), skP[12]], [lw, lw * .7, .4], INK) : "");
    if (a < 112) {
      const hunt = X.hunt * Math.sin(t * 5.2 + .8 * Math.sin(t * 2.1)), lx0 = (o.look?.[0] ?? 0) + hunt * .85 + (o.look ? 0 : X.lx), ly0 = (o.look?.[1] ?? 0) + (o.look ? 0 : X.ly);
      const q = { Pf, k, C, li, lw, small, look: [clamp(lx0 * s * cr + ly0 * sr * s, -1.15, 1.15), clamp(ly0 * cr - lx0 * sr, -1.1, 1.1)], blink: Math.max(clamp(o.blink ?? 0), X.shut), s, lt, a, who, fig: o.eyeFigure, tv: clamp(o.tear ?? 0), t }; let g = "", br = "", tr = ""; const blind = who === "farmer" && o.hatDown;
      for (const [key, side] of [["eyeN", -1], ["eyeF", 1]]) { eyeAt[key] = Pf(K(key)); if (key === "eyeF" && a > 60 || blind) continue; g += eye(K(key), side, G, X, q); br += brow(K(key), side, G, X, q); }
      if (!blind) g += wrinkles(X, q, K, a, who);
      if (who === "boy") for (let i = 0; i < 34; i++) { const sd = i % 2 ? 1 : -1, r = i >> 1, lon = sd * (5 + 3.1 * ((r * 7) % 17) * (.8 + .3 * hash(i * 1.3))), y = .128 + .026 * (r % 5) + .02 * (hash(i * 3) - .5) + .0004 * Math.abs(lon), z = .44, p = P3(z * Math.sin(lon * D2R) * .86, y, z * Math.cos(lon * D2R)); if (p[2] > .18) { const r2 = .0052 + .0042 * hash(i * 7.7); g += oval(p[0], p[1], r2 * k, r2 * .92 * k, mix(C.s, M.blip, .62), .9); } }
      const nz = nose(nb, keyed([...G.nw, G.nw[2], G.nw[2]], a), q, who), mt = mouth(K("mouth"), X, talk, q, who, G); at.nose = Pf(nb[4]); at.mouthOpen = mt.open;
      if (q.tv > 0) for (const [key, side] of [["eyeN", -1], ["eyeF", 1]]) { const sc = side * s < 0 ? "L" : "R"; if ((key === "eyeF" && a > 50) || (o.tearSide && o.tearSide !== "both" && o.tearSide !== sc)) continue; tr += tearOf(K(key), side, q.tv, q, sk, o.dust ?? 0); }
      if (who === "farmer") f += beardOf() + mt.svg + stache(mt.lift) + clip(skD, g) + nz + br + tr; else f += clip(skD, g + mt.svg) + nz + br + tr;
      if (o.sweat > 0) over += sweatOf();
    }
  }
  function sweatOf() {   // beads that well up, hang, and run down a little way: each has its own clock
    const L = [[-.33, -.03, .17], [.33, .06, .2], [.2, .32, .09], [-.3, .2, .16], [.27, .25, .13], [-.17, .3, .12]]; let r = "";
    L.forEach(([x, y, run], i) => { if (i / L.length > clamp(o.sweat) + .02) return; const R = who === "boy" ? .4 : .44, lon = Math.asin(clamp(x / R, -.98, .98)) / D2R + a; if (lon > 68 || lon < -72) return; const X2 = R * Math.sin(lon * D2R), T = 1.7 + 1.1 * hash(i * 3.1), u = ((t / T + hash(i * 7.3) + .35) % 1 + 1) % 1, sz = .021 * sm(0, .3, u) * (1 - sm(.86, 1, u)) * (.8 + .4 * hash(i)), yy = y + run * sm(.35, 1, u) ** 1.5; if (sz < .003) return; r += drop([X2, yy], sz, { Pf, k, C }); }); return r;
  }
  function beardOf() {   // the fox beard, one mass, from ear to ear
    const tab = (T) => keyed([...T, T[2], T[2]], a);
    const O = tab([[[-.372, -.1], [-.398, .04], [-.412, .18], [-.405, .33], [-.352, .47], [-.21, .585], [0, .625], [.21, .585], [.352, .47], [.405, .33], [.412, .18], [.398, .04], [.372, -.1]], [[-.225, -.1], [-.25, .04], [-.265, .18], [-.24, .34], [-.15, .49], [0, .59], [.16, .628], [.32, .575], [.43, .45], [.466, .31], [.45, .2], [.425, .11], [.4, .0]], [[-.02, -.1], [-.05, .05], [-.065, .2], [-.035, .36], [.05, .5], [.18, .59], [.32, .625], [.43, .56], [.49, .44], [.495, .34], [.47, .27], [.45, .235], [.43, .2]]]).map((p) => [...p]);
    const I = tab([[[-.335, -.1], [-.325, .05], [-.262, .165], [-.15, .205], [0, .19], [.15, .205], [.262, .165], [.325, .05], [.335, -.1]], [[-.15, -.1], [-.15, .05], [-.08, .16], [.06, .205], [.25, .19], [.385, .2], [.415, .16], [.412, .08], [.395, .0]], [[.07, -.1], [.08, .04], [.14, .14], [.24, .19], [.33, .18], [.405, .175], [.42, .185], [.43, .195], [.432, .2]]]);
    const mv = (p) => { const g = sm(.2, .42, p[1]), h = sm(.32, .7, p[1]), dx = (lag + sway * .8) * h * s; return [p[0] + dx, p[1] + jaw * g]; }, z = (p) => .16 + .2 * sm(.0, .4, p[1]) * (1 - .4 * sm(.5, .8, p[1])), Q = (p) => P(mv(p), z(p)), n = 17, pts = [], cor = []; let str = "";
    for (let j = 0; j < n; j++) { const m = Math.min(j, n - 1 - j), dn = clamp((8 - m) / 8), sd = j < 8 ? -1 : j > 8 ? 1 : .4, am = (.009 + .013 * (1 - dn)) * (.6 + .9 * hash(m * 3.1 + 2)), A = along(O, j / n), B = along(O, (j + .5 + .28 * (j < 8 ? dn : j > 8 ? -dn : 0)) / n); pts.push(Q(A), Q([B[0] + sd * am * .7 * dn, B[1] + am])); cor.push(pts.length - 2, pts.length - 1); }
    pts.push(Q(O[12])); cor.push(pts.length - 1); const i0 = pts.length; for (let j = 12; j >= 0; j--) pts.push(Q(along(I, j / 12))); cor.push(i0, pts.length - 1); const D = curve(pts, cor);
    const ln = (u, v0, v1, w, col, opq, i) => { const L = [0, .33, .66, 1].map((x) => { const v = lerp(v0, v1, x), A = along(I, .04 + .92 * u), B = along(O, .04 + .92 * u), p = L2(A, B, v); return Q([p[0] + .012 * Math.sin(v * 9 + i * 1.9) * (u < .5 ? 1 : -1), p[1]]); }); return brush(L, [.2, 1, .8, .1].map((q) => q * w * k), col, opq); };
    if (!small) for (let i = 0; i < 17; i++) { const u = (i + .5) / 17, m = Math.min(i, 16 - i), h = hash(m * 4.7), h2 = hash(m * 2.9 + 5); str += ln(u, .3 + .3 * h, .65 + .3 * h2, .013, i % 3 === 0 ? C.hairD : C.hairS, i % 3 === 0 ? .75 : .9, m); if (i % 2) str += ln(u + .012, .35 + .25 * h2, .62 + .25 * h, .013, C.hairL, .95, m + 3); }
    return shaded(D, C.hair, C.hairS, .06, str) + line(curve(pts.slice(0, i0), cor.filter((v) => v < i0), false), lw * .95) + line(curve(pts.slice(i0), [], false), li * 1.2, mix(C.hairS, INK, .5));
  }
  function stache(lift) {   // the moustache runs over into the beard: only its upper line and two soft halves
    const [cx, cy0, wn, wf] = K("mouth"), y = cy0 - .078 - lift * .6, one = (g) => { const w = (g < 0 ? wn : wf * 1.1) / .1, dn = -X.ms * .03 - X.cheek * .02, L = [[.004, -.006], [.05, -.004], [.11, .026], [.165, .075], [.195, .13]].map(([u, v], i) => Pf([cx + g * u * w, y + v + dn * i / 4])), W = [.05, .08, .08, .05, .006].map((v) => v * k * clamp(.4 + .6 * w)); return brush(L, W.map((v, i) => v + (i < 4 ? li * 1.5 : 0)), C.hairD, .9) + brush(L, W, C.hair) + (small ? "" : brush(L.slice(0, 4).map(([x, v]) => [x, v - .014 * k]), [.002, .012, .012, .002].map((v) => v * k), C.hairL, .9) + brush(L.map(([x, v]) => [x, v + .014 * k]), [.002, .011, .013, .008, .002].map((v) => v * k), C.hairS)); };
    return one(1) + one(-1);
  }
  const [mx, my] = K("mouth"); Object.assign(at, { chin: skP[10], chinTip: skP[10], mouth: Pf([mx, my]), neckTop: P(K("neck"), -.02) }); at.top = H ? H.at.crown : at.crown; at.throat ??= P([K("neck")[0], .6], .0); at.ear ??= P(K("ear").slice(0, 2)); at.nose ??= at.mouth;
  at.eyeL = (s > 0 ? eyeAt.eyeN : eyeAt.eyeF) ?? P([0, 0]); at.eyeR = (s > 0 ? eyeAt.eyeF : eyeAt.eyeN) ?? P([0, 0]);
  logHead({ owner: o.owner ?? who, head: [o.x, o.y], rot: roll, headH: k, headW: .95 * k, jaw: at.neckTop, neckTop: at.neckTop, neckBase: P([K("neck")[0], K("neck")[1] + .4], -.05), k: 1, view: a < 60 ? "front" : a < 110 ? "side" : "back", hidden: true });
  const ears = ear("earF", true) + ear("ear", false), body = hairB + f + ears + hairF + over; return { back: "", front: (H ? H.back : "") + pack(body) + (H ? H.front : ""), at };
}
const drop = ([x, y], r, { Pf, k, C }) => { const q = (dx, dy) => Pf([x + dx * r, y + dy * r]); return `<path d="${curve([q(0, -1.9), q(.72, -.2), q(.78, .5), q(0, 1.15), q(-.78, .5), q(-.72, -.2)], [0])}" fill="${E.tear}" stroke="${mix(C.s, INK, .25)}" stroke-width="${R1(Math.max(1, .007 * k))}"/>` + oval(...q(-.25, .35), r * .24 * k, r * .34 * k, E.tearL); };
// ---------- the eye: big, round, white, the lid a thick line
function eye([cx, cy, w, h, pr], side, G, X, q) {
  const { Pf, k, C, li, small, who } = q, B = clamp(q.blink), up = h * .52 * X.open + h * .02, lo = h * .48 * (1 - X.low), c = (u, v) => [cx + side * u * w, cy + v], ha = X.hap;
  const U = [[-.5 + .06 * pr, 0], [-.43, -.5], [-.24, -.88], [.02, -1], [.27, -.85], [.45, -.45], [.5, 0]], L = [[.5, 0], [.44, .5], [.24, .88], [0, 1], [-.25, .87], [-.43, .5], [-.5 + .06 * pr, 0]], close = (u) => lerp(h * .3, -h * .26, ha) * (1 - 4 * u * u) + h * .08, Up = U.map(([u, v]) => c(u, lerp(v * up, close(u), B))), Lo = L.map(([u, v]) => c(u, lerp(v * lo, close(u), B))); let s = "";
  if (B < .97) {
    const D = curve(Up.concat(Lo.slice(1, -1)).map(Pf), X.open < .8 ? [0, 6] : []); let i0 = fillP(D, C.white) + fillP(curve(Up.concat(U.slice().reverse().map(([u, v]) => c(u, v * up * .66))).map(Pf), [0, 6, 7, 13]), C.whiteS, .6);
    const ir = G.irisR * X.iris * (q.fig ? 1.12 * (+q.fig || 1) : 1), ix = cx + q.look[0] * (w * .5 - ir * .6) * .95 + (pr > .5 ? .008 : 0), iy = cy + q.look[1] * h * .27, sq = lerp(1, .6, pr), [x, y] = Pf([ix, iy]);
    i0 += oval(x, y, ir * 1.04 * k * sq, ir * 1.08 * k, INK);
    if (q.fig) {   // her, small and white, in his eye
      const R = ir * .92 * k; i0 += oval(x, y, R, R * 1.04, mix(C.iris, INK, .35)) + oval(x, y + R * .2, R * .86, R * .8, C.iris) + oval(x, y, R * .66, R * .84, E.pupil) + `<path d="${curve([[0, -1.0], [.17, -.72], [.24, -.42], [.17, -.26], [.34, .1], [.44, .92], [-.44, .92], [-.34, .1], [-.17, -.26], [-.24, -.42], [-.17, -.72]].map(([u, v]) => (q.fig > 1 ? [x + u * R * 1.02, y + R * .16 + v * R * .74] : [x + u * R * 1.02, y + v * R * .9])), [0, 5, 6])}" fill="${E.glintL}"/>` + (q.fig > 1 ? oval(x, y - R * .2, R * .12, R * .15, E.pupil) : oval(x, y - R * .42, R * .1, R * .15, E.pupil)) + oval(x + R * .5 * q.lt, y - R * .55, R * .16, R * .16, E.glintL);
    } else i0 += oval(x, y + ir * .04 * k, ir * .86 * k * sq, ir * .9 * k, C.iris) + oval(x, y - ir * .3 * k, ir * .84 * k * sq, ir * .55 * k, mix(C.iris, INK, .45), .8) + (k > 560 ? Array.from({ length: 22 }, (_, i) => { const q0 = i / 22 * Math.PI * 2 + .1, u0 = ir * .62 * k, u1 = ir * (.78 + .09 * hash(i * 3.3)) * k; return brush([[x + Math.cos(q0) * u0 * sq, y + Math.sin(q0) * u0], [x + Math.cos(q0) * u1 * sq, y + Math.sin(q0) * u1]], [.009 * k, .001 * k], mix(C.iris, E.white, i % 3 ? .35 : .6), .8); }).join("") : "") + oval(x, y, ir * (who === "little" ? .68 : who === "boy" ? .7 : .58) * k * sq, ir * (who === "little" ? .72 : who === "boy" ? .74 : .62) * k, E.pupil) + oval(x + ir * .34 * k * q.lt * sq, y - ir * .38 * k, .3 * ir * k * sq, .32 * ir * k, E.glintL) + (small ? "" : oval(x - ir * .42 * k * q.lt * sq, y + ir * .42 * k, .15 * ir * k, .15 * ir * k, E.glintL, .85)) + (k > 560 ? brush([[-.5, .34], [-.2, .56], [.2, .56], [.5, .34]].map(([u, v]) => [x + u * ir * k * sq, y + v * ir * k]), [.002, .012, .012, .002].map((v) => v * k), M.wheat, .55) : "");   // from near: the streaks of the iris, the wheat mirrored in it
    const wet = Math.max(X.wet, sm(0, .2, q.tv)); if (wet > .05) i0 += fillP(curve([...Lo.slice(1, 6), ...Lo.slice(1, 6).reverse().map(([px, py], i) => [px, py - .02 * wet * [.2, .9, 1.1, .9, .2][i]])].map(Pf), [0, 4, 5, 9]), E.tear, .9) + (small ? "" : brush(Lo.slice(2, 5).map(([px, py]) => Pf([px, py - .012 * wet])), [.2, .8, .2].map((v) => v * li), E.tearL)); s += clip(D, i0);
  }
  s += brush(Lo.map(Pf), [.3, .6, .8, .8, .7, .5, .3].map((v) => v * li * (B > .9 ? .15 : 1)), mix(C.line, INK, .5));
  const W = G.lash * k * (1 + .2 * B), e6 = Up[6]; s += brush([...Up.slice(0, 6), e6].map(Pf), [.25, .6, .9, 1, .95, .7, .3].map((v) => v * W), INK) + (B > .6 && !small && who !== "farmer" ? [0, 1].map((i) => brush([Pf(Up[5 - i]), Pf([Up[5 - i][0] + side * .02, Up[5 - i][1] + .022 * (ha ? -.4 : 1)])], [li, .3], INK)).join("") : "");
  if (!small && B < .7 && X.open > .5) s += brush(U.slice(1, 6).map(([u, v]) => Pf(c(u, v * up - .022))), [.1, .6, .7, .6, .1].map((v) => v * li * .75), C.line, .75);
  const bag = Math.max(X.bag, X.low > .1 ? .5 : 0); if (!small && bag > .1) s += brush([[-.4, .75], [-.15, 1.12], [.18, 1.14]].map(([u, v]) => Pf(c(u, v * lo + .022))), [.1, .8, .1].map((v) => v * li * bag), C.line, .75);
  return s;
}
function brow([cx, cy, w], side, G, X, q) {
  const { Pf, k, C, lw, who } = q, b = G.brow, f = w / G.eyeN[0][2], up = X.open > 1 ? (X.open - 1) * .06 : 0, sk = X.sk * (side < 0 ? .022 : -.006) + X.cheek * .004, p = ([x, y], l, kn = 0) => Pf([cx - side * (x + kn * .02 * X.kn) * f, cy + G.browY + y - l - sk - up + (X.shut - X.hap * X.shut) * .012]);
  const o = p(b.o, X.bo * 1.2), m = p(b.m, X.ba + (X.bi + X.bo) * .45), i = p(b.i, X.bi * 1.1, 1), om = p([(b.o[0] + b.m[0]) / 2, (b.o[1] + b.m[1]) / 2 - .01], X.bo * .75 + X.ba * .7), mi = p([(b.m[0] + b.i[0]) / 2, (b.m[1] + b.i[1]) / 2 - .004], X.bi * .75 + X.ba * .6, .5), L = [o, om, m, mi, i], ww = b.w * k;
  if (who === "little") return brush(L, [.15, .8, 1, .95, .4].map((v) => v * ww), mix(C.hairS, INK, .55));
  const W = (who === "farmer" ? [.3, .85, 1.05, 1.05, .75] : [.15, .75, 1, .95, .55]).map((v) => v * ww), c = who === "farmer" ? mix(C.hair, C.hairS, .25) : mix(C.hair, C.hairS, .5); let s = brush(L, W.map((v) => v + lw * 1.25), INK) + brush(L, W, c);
  if (!q.small) s += brush(L.slice(1).map(([x, y]) => [x, y - W[2] * .14]), [.05, .3, .3, .05].map((v) => v * W[2]), who === "farmer" ? C.hairL : C.hairL, .8) + (who === "farmer" ? [1, 2, 3].map((j) => { const A = L[j], B2 = L[j + 1]; return brush([L2(A, B2, .1), [lerp(A[0], B2[0], .6), lerp(A[1], B2[1], .6) + W[2] * .24]], [.012 * k, .003 * k], C.hairD, .8); }).join("") : "");
  return s;
}
function wrinkles(X, q, K, a, who) {
  if (q.small) return ""; const { Pf, C, li } = q, l = (P, w, op = .85) => brush(P.map(Pf), P.map((_, i) => (i === 0 || i === P.length - 1 ? .1 : 1) * li * w), C.line, op), mx = keyed([0, .2, .355, .36, .36], a), z = lerp(1, .5, sm(20, 80, a)); let s = "";
  if (X.kn > .1 || X.bi > .045) for (const g of a > 60 ? [-1] : [-1, 1]) { const v = Math.max(X.kn, sm(.04, .08, X.bi)); s += l([[mx + g * .03 * z, -.13], [mx + g * .022 * z, -.09], [mx + g * .034 * z, -.045]], v * .9); }
  if (who === "boy") { if (X.bi > .06 && a < 60) s += l([[mx - .06, -.2], [mx, -.21], [mx + .06, -.2]], .5); return s; }
  if (who === "little") return s;
  const fr = clamp((X.bi + X.ba * .5) * 22); for (const [y, w] of [[-.205, .15], [-.245, .11]]) if (fr > .1) s += l([[mx - w * z, y + .014], [mx - w * .3 * z, y - .006], [mx + w * .4 * z, y - .004], [mx + w * z, y + .014]], .8 * fr);
  for (const [key, side] of [["eyeN", -1], ["eyeF", 1]]) { if (key === "eyeF" && a > 45) continue; const [cx, cy, wd] = K(key); for (const [y0, dy, w] of [[-.01, -.026, .3], [.016, .012, .36]]) s += l([[cx + side * wd * .62, cy + y0], [cx + side * wd * (.62 + w * .5), cy + y0 + dy * .45], [cx + side * wd * (.62 + w), cy + y0 + dy]], .8); }
  const n = K("nose"); for (const g of [-1, 1]) { if (g > 0 && a > 38) continue; const x0 = (g < 0 ? n[2][0] : n[6][0]) + g * .015; s += l([[x0, .1], [x0 + g * .045, .15], [x0 + g * .075, .2]], .9); }
  return s;
}
function nose(p, wd, q, who) {
  const { Pf, k, C, lw, small, lt, a } = q, P = p.map(Pf), D = curve(P, [0, 8]), [tx, ty] = L2(P[4], L2(P[2], P[6], .5), .62), r = Math.hypot(P[6][0] - P[2][0], P[6][1] - P[2][1]) / 2, kid = who !== "farmer"; let s = "";
  const low = curve([L2(P[2], P[3], .4), P[3], P[4], P[5], L2(P[6], P[5], .4), L2(P[4], [tx, ty], .5)], [0, 4]);
  if (kid) s += clip(D, fillP(D, mix(C.f, C.blush, who === "boy" ? .3 : .06), sm(18, 45, a)) + fillP(low, mix(C.s, C.blush, .45), .85)); else s += clip(D, fillP(D, mix(C.f, C.blush, .16)) + fillP(low, mix(C.s, C.blush, .3), .9) + (small ? "" : brush([P[8], P[7], P[6]].map(([x, y]) => [x - lt * .02 * k, y]), [.004, .016, .004].map((v) => v * k), C.l, .8)));
  s += oval(tx + lt * r * .28, ty - r * .18, r * .26, r * .22, C.l, .85);
  const N = 24, L = Array.from({ length: N + 1 }, (_, i) => along(P, i / N)), W = Array.from({ length: N + 1 }, (_, i) => { const x = i / N * 8, j = Math.min(7, Math.floor(x)); return lerp(wd[j], wd[j + 1], x - j) * lw * (kid ? .75 : .9); }); s += brush(L, W, mix(C.line, INK, .75));
  if (!small && a < 60) for (const g of kid ? [-1, 1] : [-1, 1]) { const b = P[4], x = b[0] + g * r * .42, y = b[1] - r * .16; s += brush([[x - r * .14, y + r * .04], [x, y - r * .06], [x + r * .14, y + r * .05]], [.2, 1, .2].map((v) => v * .02 * k), mix(C.line, INK, .6)); }
  if (kid && !small && a < 25) s += brush([[ -.035 * q.lt, .08], [-.026 * q.lt, .02], [-.05 * q.lt, -.035]].map(([x, y]) => Pf([p[4][0] + x, y + .03])), [.1, .8, .1].map((v) => v * li2(k)), C.line, .55 * (1 - a / 25));
  return s;
}
const li2 = (k) => .0125 * k;
function mouth([cx, cy, wn, wf], X, talk, q, who, G) {
  const { Pf, k, C, li, lw, a, small } = q, prof = sm(58, 85, a), mo = X.mo * (1 - .3 * talk * (X.lau ? 1 : .4)) + talk * .07, wide = X.mw * (1 - talk * .08), N = 11, up = [], lo = [], share = lerp(.42 + .1 * X.mr, .06, X.lau), bow = X.ms * .042 * (1 - .35 * prof) * (1 - .4 * X.lau), W = (u) => (u < 0 ? wn : wf) * wide * (1 - X.mr * .26 * clamp(mo * 12)), y0 = cy + X.my - X.lau * .03 + (X.ms > .4 ? .012 : 0);
  for (let i = 0; i < N; i++) { const u = i / (N - 1) * 2 - 1, x = cx + u * W(u), b = y0 + bow * (1 - 2 * u * u) - X.sk * .016 * (u < 0 ? -u : -u * .4), f = Math.max(0, 1 - Math.abs(u) ** lerp(2.4, 3.2, X.lau)) ** lerp(.55, .48, X.lau); up.push([x, b - f * mo * share]); lo.push([x - prof * mo * .22 * f, b + f * mo * (1 - share) * (1 + .12 * X.lau)]); }
  const mid = (N - 1) / 2, far = who === "farmer"; let s = "", near = "";
  if (mo > .004) {
    const D = curve([...up, ...lo.slice(1, -1).reverse()].map(Pf), X.mr > .5 ? [] : [0, N - 1]), th = Math.min(.04, mo * .34) * clamp(X.te), ty = Math.max(...lo.map((p) => p[1]));
    if (mo > .014) s += fillP(curve([...lo.slice(1, -1).map(([x, y]) => [x, y - .006]), ...lo.slice(1, -1).reverse().map(([x, y], i) => [x, y + (far ? .03 : k > 560 ? .026 : .016) * (1 - ((i - 4) / 5) ** 2)])].map(Pf), [0, 8, 9, 17]), C.lip);
    if (k > 560 && !far && !prof) { const uu = [-1, -.72, -.34, -.12, .02, .16, .38, .74, 1], hi = uu.map((u, i) => { const p = along(up, (u + 1) / 2), h = [0, .016, .03, .03, .022, .03, .03, .016, 0][i]; return [p[0], p[1] - h]; }); s += fillP(curve([...hi, ...up.slice(1, -1).reverse()].map(Pf), [0, 8]), mix(C.lip, C.s, .35), .85); const cr = (u, y0, y1, i) => { const p = along(lo, (u + 1) / 2); return brush([[p[0], p[1] + y0], [p[0] + .004 * (i % 2 ? 1 : -1), p[1] + (y0 + y1) / 2], [p[0] + .001, p[1] + y1]].map(Pf), [.001, .0055, .001].map((v) => v * k), mix(C.lip, INK, .55), .85); }; near = [-.5, -.3, -.12, .06, .22, .42].map((u, i) => cr(u, .003, .013 + .005 * (i % 3 === 1), i)).join("") + brush([[-.36, .004], [-.2, .008], [-.05, .009]].map(([u, d]) => { const p = along(lo, (u + 1) / 2); return Pf([p[0], p[1] + d]); }), [.001, .007, .001].map((v) => v * k), mix(C.lip, E.white, .55), .8); }   // from near: both lips, dry, with small cracks
    let i0 = ""; if (mo > .02) { const [tx, tty] = Pf([cx + (wf - wn) * .25 * wide - prof * .03, ty - mo * .05]); i0 += oval(tx, tty, (wn + wf) * .38 * wide * k, mo * .36 * k, C.tongue) + (small ? "" : oval(tx, tty + mo * .08 * k, (wn + wf) * .22 * wide * k, mo * .16 * k, mix(C.tongue, C.l, .3), .6)); if (th > .003) i0 += fillP(curve([...up, ...up.slice().reverse().map(([x, y], i) => [x, y + th * (1 - .35 * ((i - mid) / mid) ** 2)])].map(Pf), [0, N - 1, N, 2 * N - 1]), C.white); }
    s += fillP(D, C.mouth) + clip(D, i0) + line(D, lw * .8) + near;
    if (!small && !far && !X.lau) s += brush([[-.4, .036], [0, .044], [.4, .036]].map(([u, d]) => Pf([cx + u * W(u), Math.max(...lo.map((p) => p[1])) + d])), [.1, 1, .1].map((v) => v * .011 * k), mix(C.s, C.line, .3), .9);
  } else {
    s += brush(up.map(Pf), [.2, .55, .85, 1, 1, 1, 1, 1, .85, .55, .2].map((v) => v * .02 * k * (1 + .2 * X.press)), mix(INK, C.lip, .1));
    if (!small && (X.press > .1 || (X.ms > .5 && far) || X.ms > .5)) for (const g of a > 60 ? [-1] : [-1, 1]) { const e = g < 0 ? up[0] : up[N - 1]; s += brush([[e[0] - g * .006, e[1] - .024], [e[0] + g * .014, e[1] - .002], [e[0] + g * .008, e[1] + .014]].map(Pf), [.2, .9, .2].map((v) => v * li), INK); }
    if (far) s += fillP(curve([[-.62, .012], [0, .016], [.62, .012], [.4, .045], [0, .056], [-.4, .045]].map(([u, d]) => Pf([cx + u * W(u), y0 + bow * (1 - 2 * u * u) + d])), [0, 2]), C.lip); else if (!small) s += brush([[-.4, .05], [0, .06], [.4, .05]].map(([u, d]) => Pf([cx + u * W(u), y0 + bow * .6 + d])), [.1, 1, .1].map((v) => v * .011 * k), C.s, .9);
    if (X.tong > .05) { const e = up[8], r = .026 * X.tong; s += `<path d="${curve([[-1, -.35], [1, -.45], [1.15, .5], [.3, 1.25], [-.8, .8]].map(([u, v]) => Pf([e[0] + u * r, e[1] + v * r + .006])))}" fill="${mix(C.tongue, C.blush, .4)}" stroke="${INK}" stroke-width="${R1(li)}"/>`; }
  }
  return { svg: s, lift: mo * share, open: [Pf(up[mid]), Pf(lo[mid])] };
}
// tears run, they do not hang there: a wet band with one light edge, from the lid over the cheek to the jaw
function tearOf([cx, cy, w, h], side, v, q, sk, dust) {
  const { Pf, k, C, small } = q, y0 = cy + h * .44, x0 = cx + side * w * .2, u = sm(0, 1, clamp((v - .2) / .8)); let s = "";
  if (u < .01) return ""; const yj = q.who === "farmer" ? .3 : .44, yE = lerp(y0, yj, u), path = (y) => { const z = clamp((y - y0) / (yj - y0)); return x0 + side * (.035 * Math.sin(z * Math.PI * .75) - .012 * z) * (w / .15) + .004 * Math.sin(z * 9); }, L = Array.from({ length: 6 }, (_, i) => { const y = lerp(y0, yE, i / 5); return Pf([path(y), y]); }), W = [.6, .85, .8, .85, .8, lerp(1, .25, sm(.8, 1, u))].map((z) => z * .023 * k);
  if (dust > .05) s += brush(L, W.map((z) => z * 1.9), C.f, .9 * clamp(dust)); s += brush(L, W.map((z) => z + Math.max(1.6, .008 * k)), mix(C.s, C.line, .35), .75) + brush(L, W, E.tear, .9) + (small ? "" : brush(L.map(([x, y]) => [x - W[2] * .22, y]), [.1, .3, .32, .3, .34, .1].map((z) => z * W[2]), E.tearL)); if (u < .985) s += drop([path(yE), yE], .02, q); return s;
}
export const lmBoy = (o) => head(o, BOY), lmLittle = (o) => head(o, LITTLE), lmFarmer = (o) => head(o, FARMER);
