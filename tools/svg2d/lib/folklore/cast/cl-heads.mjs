// We don't have a clown: THE THREE HEADS. jessHead (17, the key picture: warm brown skin, big eyes, full dark brows, dark curls in a high bun, loose curls at temples and neck), tobyHead (5: round face, short curls, very big eyes with dark rings), policeHead (~50: kind and tired, grey hair, short moustache). K1, 24 Dec 2026.
// ============================== USAGE ==============================
//   import { jessHead, tobyHead, policeHead, CL_EXPR, blinkAt } from "./folklore/cast/cl-heads.mjs";      per frame CL.resetIds(); CL.mood(..) first. The shot writer does not call this file: legend-cl-people.mjs does.
//   jessHead({ x, y, k, yaw, pitch, roll, expr, look, talk, blink, lids, tear, red, t, seed, light, rim, past }) -> { back, front, at }      draw: back, body, front
//   x, y = head centre (px), k = px per hh (crown to chin, without the bun). yaw + = faces screen right, -90..90 and 130..180 from behind. pitch + = looks down (-26..26). roll + = tips clockwise.
//   expr: a name | { from, to, u } (a blend: ALWAYS use it for a change) | { name, ...fields of B0 }
//     jess    calm ask stopped fear terror stare whisper focus almostSmile panic eyesShut relief puzzled tender tears sleepy
//     toby    calm watch horror push hide red tired asleep          police   calm kind puzzled
//   talk 0..1 opens the mouth of every expression; blink 0..1 (stare, watch, red: the lids do not move by themselves); look [x, y] SCREEN directions -1..1
//   lids 0..1  the lids sink, 1 = shut, asleep (33: with expr "sleepy")      tear 0..1  .3 = it stands in the eye, 1 = it has run down (both eyes when she faces us)      red 0..1  red, wet rims
//   light: 1 | -1 = the light stands at screen right / left; rim: a colour = a hard light edge on the side away from it;   past(t) -> { x, y, roll } = the head earlier (curls lag)
//   at = { crown, top (bun), chin, mouth, eyeL, eyeR (screen left / right), nose, neckTop, ear, neckL, neckR } screen px
// ===================================================================
import * as CL from "../../legend-cl-look.mjs";
import { logHead } from "../../limbs.mjs";
import { sm, curve, brush as brushT, brushD as brushDT, line, fillP, blinkAt } from "./tu-heads.mjs";   // the pen only
export { blinkAt, curve, line, fillP };
const { M, E, INK, lerp, clamp, hash, mix, uid } = CL, D2R = Math.PI / 180, TAU = Math.PI * 2, R1 = (v) => { const q = Math.round(v * 10) / 10; return Object.is(q, -0) ? 0 : q; };
const op1 = (o) => (o < 1 ? ` opacity="${Math.round(o * 100) / 100}"` : ""), oval = (x, y, rx, ry, c, op = 1) => (op <= .01 ? "" : `<ellipse cx="${R1(x)}" cy="${R1(y)}" rx="${R1(rx)}" ry="${R1(ry)}" fill="${c}"${op1(op)}/>`);
const clip = (d, inner) => { if (!inner) return ""; const id = uid("h"); return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`; };
// one shape written once: ink round it (w = the whole stroke), then its colour
const inked = (d, w, f, id = uid("i")) => `<defs><path id="${id}" d="${d}"/></defs><use href="#${id}" fill="${INK}" stroke="${INK}" stroke-width="${R1(w)}" stroke-linejoin="round"/>` + (f ? `<use href="#${id}" fill="${f}"/>` : "");
const L2 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)], wrap = (v) => ((v + 540) % 360 + 360) % 360 - 180;

// a stroke that is thin at both ends = one lens of two curves (a fifth of the weight of a full brush stroke); every other stroke keeps the brush
export const lensD = (P, w) => {
  const n = P.length, q = n === 3 ? [P[0], L2(P[0], P[1], .667), L2(P[2], P[1], .667), P[2]] : P, [a, b, c, d] = q, z = n === 3 ? 1.12 : 0, C1 = n === 3 ? [b[0] + (P[1][0] - (P[0][0] + P[2][0]) / 2) * .36 * z, b[1] + (P[1][1] - (P[0][1] + P[2][1]) / 2) * .36 * z] : [0, 1].map((i) => (-5 * a[i] + 18 * b[i] - 9 * c[i] + 2 * d[i]) / 6), C2 = n === 3 ? [c[0] + (P[1][0] - (P[0][0] + P[2][0]) / 2) * .36 * z, c[1] + (P[1][1] - (P[0][1] + P[2][1]) / 2) * .36 * z] : [0, 1].map((i) => (2 * a[i] - 9 * b[i] + 18 * c[i] - 5 * d[i]) / 6);
  const nr = (u, v) => { const l = Math.hypot(v[0] - u[0], v[1] - u[1]) || 1; return [-(v[1] - u[1]) / l * w * .66, (v[0] - u[0]) / l * w * .66]; }, n1 = nr(a, C2), n2 = nr(C1, d), X = R1(a[0]), Y = R1(a[1]), f = (p, x, y) => { const g = R1(p[0] - x), h = R1(p[1] - y); return `${g}${h < 0 ? "" : " "}${h}`; }, dx = R1(X + R1(d[0] - X)), dy = R1(Y + R1(d[1] - Y)), o = (p, m, e) => [p[0] + m[0] * e, p[1] + m[1] * e];
  return `M${X} ${Y}c${f(o(C1, n1, 1), X, Y)} ${f(o(C2, n2, 1), X, Y)} ${f(d, X, Y)}c${f(o(C2, n2, -1), dx, dy)} ${f(o(C1, n1, -1), dx, dy)} ${f(a, dx, dy)}z`;
};
const thinEnds = (P, ws) => (P.length === 3 || P.length === 4) && Math.max(ws[0], ws[ws.length - 1]) <= .26 * Math.max(...ws), brushD = (P, ws) => (thinEnds(P, ws) ? lensD(P, Math.max(...ws)) : brushDT(P, ws));
export const brush = (P, ws, col, op = 1) => (thinEnds(P, ws) ? fillP(lensD(P, Math.max(...ws)), col, op) : brushT(P, ws, col, op));

// ---------- key drawings, hh, origin = head centre, crown -.5, chin .5, at yaw 0, 40, 85, 130, 180 (the way of tu-heads) ----------
const YAWS = [0, 40, 85, 130, 180];
const keyed = (T, a) => { let i = 0; while (i < YAWS.length - 2 && a > YAWS[i + 1]) i++; const u = clamp((a - YAWS[i]) / (YAWS[i + 1] - YAWS[i])), G = (p, q) => (Array.isArray(p) ? p.map((v, j) => G(v, q[j])) : lerp(p, q, u)); return G(T[i], T[i + 1] ?? T[i]); };
// skin: 0 top far 1 forehead 2 brow 3 eye 4 cheekbone 5 under the nose 6 upper lip 7 mouth 8 lower lip 9 chin front 10 chin 11 jaw 12 jaw corner 13 before the ear 14 temple 15 top near
const face = (H) => H.concat([[-H[9][0], H[9][1]], [-H[7][0], H[7][1]], [-H[4][0], H[4][1]], [-H[2][0], H[2][1]], [-H[0][0], H[0][1]]]);
const back = (w) => [[[.33, -.3], [.39, -.15], [.41, -.03], [.42, .06], [.425, .13], [.42, .2], [.41, .26], [.395, .31], [.365, .36], [.32, .42], [.25, .45], [.17, .42], [.13, .36], [.12, .25], [.16, .0], [.25, -.28]], [[.3, -.3], [.35, -.15], [.36, -.03], [.36, .06], [.36, .13], [.35, .2], [.34, .24], [.33, .26], [.32, .28], [.3, .3], [.28, .3], [.27, .3], [.26, .28], [.25, .2], [.25, .0], [.25, -.28]]].map((T) => T.map(([x, y]) => [x * w, y]));
const pE = (h) => [[.42, .06, .05, h, 1], [.42, .06, .03, h, 1]], P_NOSE = [Array(9).fill([.4, .16]), Array(9).fill([.35, .16])], pM = [[.4, .3, .03, .01], [.35, .3, .02, .01]];
const JESS = {
  id: "jess", skin: [
    face([[.2, -.4], [.284, -.24], [.298, -.08], [.302, .03], [.305, .12], [.294, .2], [.274, .27], [.246, .335], [.2, .405], [.108, .478], [0, .505]]),
    [[.3, -.335], [.345, -.25], [.35, -.09], [.338, .01], [.362, .11], [.357, .2], [.348, .27], [.33, .335], [.295, .4], [.225, .476], [.11, .504], [-.02, .455], [-.118, .36], [-.19, .17], [-.18, -.06], [-.05, -.42]],
    [[.3, -.345], [.346, -.26], [.37, -.12], [.34, .0], [.35, .12], [.358, .2], [.398, .272], [.366, .325], [.386, .372], [.362, .45], [.268, .502], [.12, .448], [.03, .37], [-.05, .2], [-.03, -.05], [.08, -.42]], ...back(.86)],
  eyeN: [[-.153, .058, .178, .118, 0], [.035, .058, .176, .12, 0], [.248, .058, .102, .12, 1], ...pE(.1)], eyeF: [[.153, .058, .178, .118, 0], [.258, .054, .128, .116, 0], [.37, .06, .03, .09, 0], ...pE(.1)],
  nose: [[[-.022, .06], [-.026, .14], [-.07, .205], [-.06, .247], [0, .262], [.06, .247], [.07, .205], [.026, .14], [.022, .06]], [[.17, .06], [.175, .15], [.14, .205], [.152, .247], [.215, .264], [.29, .246], [.31, .205], [.262, .13], [.226, .05]], [[.31, .04], [.305, .13], [.302, .2], [.318, .244], [.366, .258], [.424, .24], [.44, .196], [.404, .12], [.356, .03]], ...P_NOSE],
  nw: [[0, 0, .75, .85, .3, .85, .75, 0, 0], [0, 0, .6, .9, .6, .9, .95, .45, 0], [0, 0, .6, .85, .9, 1, 1, 1, .8]], nost: [[-.03, .24, .03, .24], [.175, .244, .262, .24], [.375, .24, .42, .23], [.4, .2, .4, .2], [.4, .2, .4, .2]],
  mouth: [[0, .342, .106, .106], [.222, .342, .104, .068], [.348, .323, .092, .014], ...pM], lips: [.038, .052], ear: [[-.345, .1, .9], [-.215, .12, 1.05], [-.045, .11, 1.12], [.14, .12, 1.0], [.37, .11, .85]], earF: [[.345, .1, .9], [.36, .1, .4], [.3, .1, .4], [-.3, .11, .5], [-.37, .11, .85]], earR: .098,
  browY: -.106, brow: { o: [-.104, .026], m: [-.03, -.014], i: [.092, .004], w: .038 }, irisR: .05, lash: .019, flick: 1, blushAt: [[-.2, .19, .07], [-.03, .195, .07], [.2, .19, .06]],
  neck: [[0, .44], [-.01, .44], [-.05, .4], [-.03, .4], [0, .4]], neckW: .16,
  hair: { rx: .388, rz: .445, zc: -.07, yc: -.06, ry: .45, hem: [[0, -.285], [14, -.302], [34, -.27], [54, -.215], [66, -.12], [76, .0], [83, .07], [94, .03], [106, .1], [130, .17], [180, .2]], n: 15, tip: .012, puff: .032 },
};
const TOBY = {
  id: "toby", skin: [
    face([[.22, -.38], [.35, -.22], [.372, -.07], [.38, .04], [.392, .14], [.384, .22], [.354, .3], [.305, .37], [.235, .43], [.13, .484], [0, .502]]),
    [[.3, -.38], [.405, -.22], [.415, -.07], [.418, .04], [.448, .14], [.445, .22], [.424, .29], [.392, .355], [.342, .415], [.25, .475], [.11, .5], [-.05, .47], [-.17, .395], [-.255, .21], [-.225, -.04], [-.05, -.4]],
    [[.3, -.39], [.395, -.23], [.412, -.09], [.385, .02], [.41, .14], [.41, .21], [.43, .27], [.4, .32], [.41, .362], [.386, .435], [.27, .492], [.12, .465], [.01, .4], [-.07, .23], [-.05, -.02], [.08, -.4]], ...back(1.0)],
  eyeN: [[-.183, .075, .222, .2, 0], [.035, .075, .216, .202, 0], [.285, .077, .13, .2, 1], ...pE(.16)], eyeF: [[.183, .075, .222, .2, 0], [.335, .072, .15, .196, 0], [.43, .08, .03, .14, 0], ...pE(.16)],
  nose: [[[-.016, .14], [-.02, .18], [-.044, .215], [-.034, .245], [0, .256], [.034, .245], [.044, .215], [.02, .18], [.016, .14]], [[.2, .13], [.205, .17], [.186, .215], [.198, .246], [.25, .26], [.312, .243], [.322, .208], [.285, .165], [.25, .1]], [[.37, .1], [.365, .16], [.352, .21], [.366, .244], [.42, .256], [.482, .236], [.492, .2], [.448, .15], [.408, .06]], ...P_NOSE],
  nw: [[0, 0, .2, .7, .8, .7, .2, 0, 0], [0, 0, .2, .7, .9, 1, .95, .5, 0], [0, 0, .3, .7, 1, 1, 1, 1, .8]], nost: [[-.017, .238, .017, .238], [.222, .242, .28, .24], [.41, .238, .455, .225], [.4, .2, .4, .2], [.4, .2, .4, .2]],
  mouth: [[0, .365, .092, .092], [.235, .365, .09, .06], [.392, .334, .078, .012], ...pM], lips: [.014, .024], ear: [[-.425, .13, 1.06], [-.28, .15, 1.18], [-.07, .14, 1.16], [.18, .14, 1.1], [.43, .13, 1.06]], earF: [[.425, .13, 1.06], [.45, .13, .55], [.3, .13, .4], [-.32, .13, .7], [-.43, .13, 1.06]], earR: .108,
  browY: -.148, brow: { o: [-.112, .026], m: [-.02, -.014], i: [.09, .006], w: .031 }, irisR: .068, lash: .021, flick: .25, ring: 1, blushAt: [[-.25, .25, .07], [-.05, .255, .075], [.24, .25, .065]],
  neck: [[0, .42], [-.02, .42], [-.06, .38], [-.03, .38], [0, .38]], neckW: .13,
  hair: { rx: .425, rz: .455, zc: -.05, yc: -.07, ry: .455, hem: [[0, -.24], [30, -.235], [48, -.18], [62, -.08], [80, .02], [108, .06], [140, .16], [180, .19]], n: 11, tip: .02 },
};
const POLICE = {
  id: "police", skin: [
    face([[.22, -.4], [.33, -.26], [.348, -.08], [.352, .02], [.362, .11], [.358, .19], [.348, .26], [.33, .33], [.285, .4], [.17, .482], [0, .51]]),
    [[.3, -.3], [.368, -.225], [.39, -.08], [.386, .01], [.408, .1], [.402, .18], [.392, .26], [.378, .33], [.345, .4], [.27, .482], [.12, .512], [-.04, .475], [-.155, .385], [-.215, .17], [-.2, -.06], [-.05, -.42]],
    [[.3, -.31], [.37, -.225], [.408, -.1], [.372, -.02], [.39, .09], [.392, .18], [.41, .25], [.388, .312], [.402, .36], [.396, .44], [.29, .51], [.12, .475], [.02, .395], [-.05, .2], [-.03, -.05], [.08, -.42]], ...back(.94)],
  eyeN: [[-.155, -.0, .15, .088, 0], [.05, -.0, .148, .09, 0], [.28, .002, .094, .088, 1], ...pE(.08)], eyeF: [[.155, -.0, .15, .088, 0], [.318, -.004, .108, .088, 0], [.41, .0, .03, .08, 0], ...pE(.08)],
  nose: [[[-.036, -.08], [-.042, .06], [-.092, .14], [-.078, .192], [0, .212], [.078, .192], [.092, .14], [.042, .06], [.036, -.08]], [[.19, -.09], [.205, .05], [.17, .14], [.185, .19], [.26, .214], [.355, .19], [.375, .135], [.32, .03], [.262, -.09]], [[.35, -.09], [.345, .04], [.33, .13], [.345, .186], [.42, .206], [.505, .186], [.522, .135], [.462, .03], [.398, -.09]], ...P_NOSE],
  nw: [[0, .15, .85, 1, .7, 1, .85, .35, 0], [0, 0, .7, 1, .9, 1, 1, .95, .4], [0, 0, .5, .9, 1, 1, 1, 1, .8]], nost: [[-.035, .186, .035, .186], [.21, .19, .315, .186], [.43, .184, .48, .176], [.4, .2, .4, .2], [.4, .2, .4, .2]],
  mouth: [[0, .345, .1, .1], [.248, .345, .1, .066], [.378, .322, .096, .014], ...pM], lips: [.012, .024], ear: [[-.385, .05, 1.02], [-.25, .07, 1.14], [-.05, .06, 1.16], [.14, .07, 1.02], [.4, .06, .9]], earF: [[.385, .05, 1.02], [.385, .05, .5], [.3, .05, .4], [-.3, .06, .5], [-.4, .06, .9]], earR: .108,
  browY: -.1, brow: { o: [-.105, .03], m: [-.03, -.008], i: [.09, .012], w: .036 }, irisR: .034, lash: .013, bag: 1, blushAt: [[-.23, .13, .08], [-.05, .135, .08], [.22, .13, .07]],
  neck: [[0, .44], [.0, .44], [-.05, .4], [-.03, .4], [0, .4]], neckW: .19,
  hair: { rx: .39, rz: .445, zc: -.06, yc: -.09, ry: .435, hem: [[0, -.31], [20, -.33], [40, -.335], [52, -.2], [62, -.06], [72, .06], [84, .02], [96, -.03], [116, .06], [145, .12], [180, .14]], n: 17, tip: .009, puff: .008 },
};

// ---------- expressions. open = upper lid, low = lower lid up, bi bo ba = brow inner / outer / arch up, kn = brows together, mo = mouth open, ms = smile, mw = width, mr = round, shut = lids closed, press = lips pressed, bl = blush, sk = one brow and one corner up, te = teeth, tr = the face trembles, red = red rims, cheek ----------
export const B0 = { open: .92, low: 0, bi: 0, bo: 0, ba: 0, kn: 0, mo: 0, ms: .1, mw: .85, mr: 0, my: 0, shut: 0, press: 0, bl: .6, sk: 0, te: 0, tr: 0, lx: 0, ly: 0, iris: 1, tear: 0, cheek: 0, red: 0, hold: 0 };
const X0 = {
  jess: {
    calm: { open: .86, bi: .008 }, ask: { open: .8, low: .12, ba: .014, mo: .012, ms: .55, mw: .92, sk: .8, bl: .8, cheek: .2 }, stopped: { open: .98, low: .0, bi: .036, bo: -.006, ba: .006, mo: .014, ms: -.35, mw: .72, iris: .94, bl: .45 },
    fear: { open: 1.2, low: -.06, bi: .046, bo: -.014, ms: -.42, mw: .78, press: .2, iris: .84, bl: .3, tr: .35 }, terror: { open: 1.36, low: -.16, bi: .054, bo: .002, ba: .014, mo: .15, ms: -.25, mw: .86, mr: .6, te: .7, iris: .7, bl: .15, tr: .8 }, stare: { open: 1.32, low: -.12, bi: .03, bo: -.004, ba: .008, ms: -.28, mw: .74, press: .4, iris: .82, bl: .35, tr: .2, hold: 1 },
    whisper: { open: 1.08, low: .02, bi: .03, bo: -.004, mo: .03, ms: -.15, mw: .62, mr: .45, bl: .45 }, focus: { open: .9, low: .2, bi: -.014, bo: .004, kn: .8, ms: -.3, mw: .74, press: .8, bl: .7 }, almostSmile: { open: .94, low: .14, bi: .024, bo: -.004, ms: .7, mw: .9, bl: .8, cheek: .25 },
    panic: { open: 1.3, low: -.1, bi: .05, bo: -.008, kn: .6, mo: .075, ms: -.5, mw: 1.1, te: 1, iris: .76, bl: .7, tr: .8 }, eyesShut: { shut: 1, bi: .05, bo: -.018, ba: .014, ms: -.5, mw: .76, press: .9, bl: .4, tr: .4 }, relief: { open: .68, low: .24, bi: .038, bo: -.012, ms: .55, mw: .95, mo: .03, te: .5, bl: .8, cheek: .3 },
    puzzled: { open: .98, low: .1, bi: -.002, kn: .6, sk: 1, ms: -.15, mw: .7, mo: .01 }, tender: { open: .72, low: .18, bi: .038, bo: -.012, ms: .6, mw: .84, bl: .9, cheek: .2 }, tears: { open: .88, low: .22, bi: .056, bo: -.022, ms: -.05, mw: .78, press: .35, tear: .3, red: .5, bl: .8 }, sleepy: { open: .6, low: .1, bi: .012, bo: -.012, ms: .12, mw: .74, bl: .7 },
  },
  toby: {
    calm: { open: 1.0, bi: .01, ms: -.05, mw: .7 }, watch: { open: 1.1, low: -.02, bi: .014, ms: -.25, mw: .66, press: .25, iris: .95, bl: .4, hold: 1 }, horror: { open: 1.24, low: -.08, bi: .052, bo: -.004, mo: .125, ms: -.2, mw: .78, mr: .6, te: .5, iris: .76, bl: .3, tr: .6 }, push: { open: .9, low: .18, bi: -.036, bo: .016, kn: 1, mo: .055, ms: -.45, mw: 1.05, te: 1, bl: 1 },
    hide: { shut: 1, low: .3, bi: -.012, bo: -.008, kn: .9, ms: -.55, mw: .7, press: .7, bl: .6, tr: .5 }, red: { open: 1.12, low: .04, bi: .02, ms: -.3, mw: .66, press: .25, iris: .95, bl: .5, red: 1, tear: .2, hold: 1 }, tired: { open: .5, low: .1, bi: .034, bo: -.02, ms: -.25, mw: .64, red: .6, bl: .5 }, asleep: { shut: 1, bi: .012, bo: -.01, mo: .032, mr: .6, ms: 0, mw: .56, bl: .8 },
  },
  police: { calm: { bi: .008, ms: .0 }, kind: { open: .8, low: .2, bi: .022, bo: -.008, ms: .6, cheek: .35, bl: .8 }, puzzled: { open: .98, low: .08, bi: -.008, kn: .7, sk: 1, ms: -.25, mw: .8 } },
};
export const CL_EXPR = X0;
export function expression(e, who) {
  const T = X0[who], named = (n) => { if (!T[n]) throw new Error(`cl-heads: ${who} has no expr "${n}" (have ${Object.keys(T).join(", ")})`); return { ...B0, ...T[n] }; }, one = (q) => { if (q == null) return named("calm"); if (typeof q === "string") return named(q); if (q.from !== undefined) { const a = one(q.from), b = one(q.to), o = {}; for (const z in B0) o[z] = lerp(a[z], b[z], clamp(q.u ?? 0)); return o; } return { ...named(q.name ?? "calm"), ...q }; };
  return one(e);
}
const colours = (who) => { const [f, s, l, lip, blush, h, hs, hl] = who === "jess" ? [M.skin, M.skinS, M.skinL, M.lip, M.blush, mix(M.hair, M.hairS, .5), mix(M.hairS, INK, .3), M.hairL] : who === "toby" ? [M.tskin, M.tskinS, M.tskinL, M.tlip, M.tblush, M.thair, M.thairS, M.thairL] : [M.pskin, M.pskinS, M.pskinL, mix(M.pskinS, M.lip, .5), mix(M.pskin, M.lip, .45), M.phair, M.phairS, M.phairL]; return { f, s, l, lip, blush, line: mix(s, INK, .5), hair: h, hairS: hs, hairL: hl, hairD: mix(hs, INK, .55), white: M.white, whiteS: mix(s, M.white, .5), iris: who === "police" ? mix(M.coatL, M.white, .25) : mix(M.hairS, M.hairL, .4), irisL: who === "police" ? mix(M.coatL, M.white, .5) : mix(M.hairL, M.tskinL, .15), dark: mix(lip, INK, .82), tongue: mix(lip, blush, .5), ring: M.ring }; };

// curls of the bun and of Toby: [lon, lat, r on the ball, size]; deterministic, no sorting: one soft form
const BUN = [[0, 80, .1, .105], [60, 52, .13, .1], [120, 50, .13, .1], [180, 52, .13, .1], [-120, 50, .13, .1], [-60, 52, .13, .1], [20, 14, .17, .098], [62, 6, .175, .1], [104, 12, .17, .098], [146, 6, .175, .1], [-170, 14, .17, .098], [-128, 6, .175, .1], [-86, 12, .17, .098], [-40, 4, .175, .1], [40, -30, .15, .085], [130, -30, .15, .085], [-130, -30, .15, .085], [-40, -30, .15, .085]];
const TCURL = (() => { const o = []; const row = (lat, n, off, r, R) => { for (let i = 0; i < n; i++) { const h = hash(i * 3.7 + lat); o.push([wrap(off + 360 * i / n + 9 * (h - .5)), lat + 7 * (hash(i * 5.1 + lat * 2) - .5), R + .014 * (h - .5), r * (.92 + .22 * hash(i * 2.3 + lat))]); } }; row(86, 1, 0, .13, .475); row(62, 7, 10, .125, .468); row(38, 11, 0, .118, .462); for (const [lon, r] of [[72, .1], [-74, .1], [98, .112], [-100, .112], [126, .115], [-128, .115], [154, .115], [-156, .115], [180, .115]]) o.push([lon, 12 + 4 * hash(lon * 1.3), .455, r]); return o; })();
const TLOW = [[-2, .11], [19, .098], [-23, .1], [41, .094], [-45, .098], [61, .078], [-63, .08], [98, .072], [-98, .074], [116, .09], [-117, .088], [138, .096], [-139, .094], [160, .092], [-160, .096], [181, .1]];   // the edge of his hair: [lon, size]
// loose curls: [lon, y0 (null = the hairline), length, swing out, waves, width, phase]
const CURLS = [[15, null, .25, .05, .95, .026, .3], [-19, null, .3, .055, 1.05, .028, 3.4], [56, null, .58, .062, 1.5, .03, .2], [-58, null, .46, .062, 1.3, .029, 3.2], [68, .02, .26, .05, 1.0, .02, 2.4], [110, .1, .3, .06, 1.1, .024, 1], [-112, .1, .26, .06, 1.0, .022, 4], [152, .17, .26, .06, 1.1, .024, .6], [-160, .18, .2, .055, .9, .022, 3]];
const FLY = [[74, -8, .17, 40], [-80, 0, .19, -36], [150, 6, .15, 30], [-150, 10, .16, -30], [-30, 60, .13, -50]];   // little hairs round the bun: [lon, lat, length, bend]

function head(o, G) {
  const who = G.id, k = o.k ?? 200, t = o.t ?? 0, seed = o.seed ?? 1, X = expression(o.expr, who), C = colours(who), talk = clamp(o.talk ?? 0), small = k < 120, lt = (o.light ?? 1) >= 0 ? 1 : -1, rim = o.rim ?? null;
  const yaw = wrap(o.yaw ?? 0), s = yaw < 0 ? -1 : 1, a = Math.abs(yaw), pitch = clamp(o.pitch ?? 0, -30, 30), roll = (o.roll ?? 0) + (X.tr ? Math.sin(t * 43 + seed) * .3 * X.tr : 0), cr = Math.cos(roll * D2R), sr = Math.sin(roll * D2R), sp = Math.sin(pitch * D2R) * .85, front = Math.max(0, Math.cos(a * D2R)), cy = Math.cos(yaw * D2R), sy = Math.sin(yaw * D2R);
  const scr = (x, y) => [o.x + (x * cr - y * sr) * k, o.y + (x * sr + y * cr) * k], P = ([x, y], z = 0) => scr(x * s, y + sp * z), P3 = (Xx, Y, Z) => { const x = Xx * cy + Z * sy, z = -Xx * sy + Z * cy, p = scr(x, Y + sp * z); p.push(z); return p; };
  const zf = (x, y) => .38 * Math.sqrt(Math.max(.05, 1 - (y / .75) ** 2)) * (.35 + .65 * front) + .04, Pf = (p) => P(p, zf(p[0], p[1])), K = (q) => keyed(G[q], a), lw = Math.max(2.6, .023 * k), li = Math.max(1.4, .0125 * k), at = {};
  const lag = o.past ? clamp((o.past(t - .1).x - o.past(t).x) / k * .8, -.12, .12) + clamp(((o.past(t - .1).roll ?? 0) - (o.past(t).roll ?? 0)) * .012, -.1, .1) : 0, sway = Math.sin(t * 1.7 + seed) * .006;
  // ---- skin: the jaw drops with the mouth ----
  const sk = K("skin").map((p) => [...p]), jaw = talk * .03 + X.mo * .34; for (const [i, w] of [[7, .15], [8, .5], [9, .95], [10, 1], [11, .8], [12, .3]]) sk[i][1] += jaw * w;
  const skz = [.36, .3, .16, .14, .13, .13, .14, .15, .16, .18, .22, .26, .2, .1, .02, .3], skP = sk.map((p, i) => P(p, skz[i] * (a > 100 ? .4 : 1))), skD = curve(skP, [0, 15]), showSkin = a < 146;
  let last = ""; const edge = (w) => `<use href="#${last}" fill="none" stroke="${INK}" stroke-width="${R1(w)}" stroke-linejoin="round"/>`;
  const shaded = (d, f, sh, w = .055, inner = "", ow = 0) => { const id = last = uid("s"); return `<defs><path id="${id}" d="${d}"/></defs><clipPath id="${id}c"><use href="#${id}"/></clipPath>${ow ? `<use href="#${id}" fill="${INK}" stroke="${INK}" stroke-width="${R1(ow)}" stroke-linejoin="round"/>` : ""}<use href="#${id}" fill="${sh}"/><g clip-path="url(#${id}c)">${rim ? `<use href="#${id}" fill="${rim}"/><use href="#${id}" x="${R1(.02 * k * lt)}" y="${R1(-.006 * k)}" fill="${sh}"/>` : ""}<use href="#${id}" x="${R1(w * k * lt)}" y="${R1(-w * .45 * k)}" fill="${f}"/>${inner}</g>`; };
  // ---- ears ----
  const ear = (key, far) => {
    const [ex, ey, es] = K(key); if (far && a > 24 && a < 140) return ""; const r = G.earR * es, d = far ? 1 : -1, q = a > 100 ? -d : d, Q = ([x, y]) => P([ex + q * x * r * .74, ey + y * r], -.05); if (!far) at.ear = P([ex, ey], -.05);
    const D = curve([[-.55, -.55], [.0, -1.02], [.62, -.92], [1, -.3], [.8, .38], [.36, .82], [.12, 1.1], [-.3, 1.0], [-.6, .4]].map(Q)); return shaded(D, C.f, mix(C.f, C.s, .7), .025, fillP(curve([[-.6, -.4], [.0, -.7], [.56, -.56], [.62, .0], [.3, .4], [.0, .6], [-.5, .7]].map(Q)), C.s, .85) + (small ? "" : fillP(curve([[-.5, .1], [-.1, -.1], [.1, .2], [-.1, .52], [-.5, .5]].map(Q)), mix(C.s, INK, .35), .8))) + edge(lw * .85) + (small ? "" : brush([[.62, -.42], [.2, -.66], [-.2, -.34], [.16, .0], [.02, .4]].map(Q), [.2, .9, 1, .8, .1].map((v) => v * li), C.line, .85));
  };
  const ears = ear("earF", true) + ear("ear", false);
  // ---- hair: a shell in true 3-D, so nothing jumps when the head turns ----
  const h = G.hair, tR = Math.atan2(h.rx * cy, h.rz * sy) / D2R, hem = (th) => { const f = Math.abs(wrap(th)); let i = 0; while (i < h.hem.length - 2 && f > h.hem[i + 1][0]) i++; const [x0, y0] = h.hem[i], [x1, y1] = h.hem[i + 1], u = clamp((f - x0) / (x1 - x0)); return lerp(y0, y1, u * u * (3 - 2 * u)); };
  const at3 = (th, y, out = 0) => { const c = (y < h.yc ? Math.sqrt(Math.max(0, 1 - ((h.yc - y) / h.ry) ** 2)) : 1 - .4 * ((y - h.yc) / .4) ** 2) * (1 + (h.puff ?? 0) * Math.sin(th * .16 + 1) * Math.sin(y * 17 + th * .05)) + out, q = th * D2R; return P3(h.rx * c * Math.sin(q), y, h.zc + h.rz * c * Math.cos(q)); }, up = h.yc - h.ry;
  const side = (th) => { const y1 = hem(th); return Array.from({ length: 7 }, (_, i) => at3(th, lerp(y1, up, Math.sin(i / 7 * Math.PI / 2)))); }, R = side(tR), Lf = side(tR - 180).reverse(), top = at3(0, up), hl = [], cor = [], st = 360 / (h.n * 2), j0 = Math.floor((tR - 180) / st) + 1, j1 = Math.ceil(tR / st) - 1;
  for (let j = j0; j <= j1; j++) { const th = j * st, od = ((j % 2) + 2) % 2, e = Math.min(1, Math.min(th - (tR - 180), tR - th) / st), v = hash(Math.abs(wrap(th)) * .37 + (th > 0 ? 1 : 0)) - .5; hl.push(at3(th + 5 * v * od, hem(th) + e * (od ? h.tip * (1 + v) : -h.tip * .8), od ? .008 : 0)); if (od) cor.push(hl.length - 1); }
  const capD = curve([...hl, ...R, top, ...Lf], cor.concat([hl.length, hl.length + R.length + Lf.length])), hemLine = () => line(curve([R[2], R[1], R[0], ...hl.slice().reverse(), Lf[Lf.length - 1], Lf[Lf.length - 2], Lf[Lf.length - 3]], cor.map((i) => hl.length - 1 - i + 3).concat([2, hl.length + 3]), false), lw * .85);
  const bk = (() => { const L = Array.from({ length: 9 }, (_, i) => { const th = tR + 180 * i / 8; return at3(th, hem(th)); }); return curve([...L, ...side(tR - 180), top, ...side(tR).reverse()], [0, 8, 9, 23]); })();   // the far half of the shell: hair behind the face and the ears
  const strand = (th, u0, u1, w, col, op, tw = 0) => { const y0 = hem(th), L = [0, .33, .67, 1].map((u) => { const v = lerp(u0, u1, u); return at3(th + tw * v, lerp(y0, up + .012, Math.sin(v * Math.PI / 2)), .004); }), z = Math.min(...L.map((q) => q[2])), f = op * sm(.0, .12, z); if (f > .08) (SG[col] ??= []).push(brushD(L, [.12, 1, .9, .1].map((v) => v * w * k * f))); return ""; }, SG = {}, flush = () => { const o2 = Object.entries(SG).map(([c, d]) => `<path d="${d.join("")}" fill="${c}"/>`).join(""); for (const q of Object.keys(SG)) delete SG[q]; return o2; }, put = (P0, w, col, f = 1) => { const n = P0.length; if (f > .08) (SG[col] ??= []).push(brushD(P0, P0.map((_, i) => (i === 0 || i === n - 1 ? .1 : 1) * w * k * f))); };
  at.crown = top; at.top = top; let hairB = "", hairF = "", must = "";
  const under = fillP(curve([...Array.from({ length: 9 }, (_, i) => { const th = lerp(tR - 180, tR, i / 8); return at3(th, lerp(hem(th), up, .16)); }), ...Array.from({ length: 9 }, (_, i) => { const th = lerp(tR, tR - 180, i / 8); return at3(th, hem(th) + .06); })], [0, 8, 9, 17]), C.hairS, .55);
  const wavy = (pt, L, waves, w, ph, col = C.hair) => { const N = 12, pts = Array.from({ length: N }, (_, i) => pt(i / (N - 1))), ws = pts.map((_, i) => w * k * (i === 0 ? .55 : lerp(1, .06, (i / (N - 1)) ** 1.8))); void L; void waves; void ph; return inked(brushDT(pts, ws), lw * 1.05, col) + (small ? "" : brush([2, 3, 4, 5].map((i) => [pts[i][0] + lt * w * k * .16, pts[i][1]]), [.1, .34, .3, .1].map((v) => v * w * k), C.hairL, .9)); };
  if (who === "jess") {
    let ins = under; for (let j = 0; j < 26; j++) { const th = j * 360 / 26 + 7 * hash(j * 2.3), z = hash(j * 5.1), q = hash(j * 1.7), tw = (wrap(th) < 0 ? -1 : 1) * (14 + 16 * z); strand(th, .02 + .1 * z, .7 + .28 * q, .015, C.hairD, 1, tw); if (j % 2) { strand(th + 5, .3 + .14 * z, .62 + .14 * q, .024, C.hairL, 1, tw); strand(th + 9, .4 + .1 * z, .58 + .1 * q, .012, mix(C.hairL, C.l, .35), 1, tw); } } ins += flush();
    // the bun
    const bc = [0, -.575, -.13], bp = ([lon, lat, r], d = 0) => { const c = Math.cos(lat * D2R) * (r + d); return P3(c * 1.12 * Math.sin(lon * D2R) + lag * .3, bc[1] - (r + d) * .8 * Math.sin(lat * D2R), bc[2] + c * Math.cos(lon * D2R)); };
    const lob = (p, r, i) => { const n = 7; return curve(Array.from({ length: n }, (_, j) => { const v = -TAU * j / n + i, q = r * k * (1 + .07 * Math.sin(3 * v + i * 2)); return [p[0] + Math.cos(v) * q, p[1] + Math.sin(v) * q * .92]; })); }, bunD = BUN.map((b, i) => lob(bp(b), b[3], i)).join("") + lob(P3(...bc), .17, 2);
    let fly = ""; if (!small) BUN.forEach((b, i) => { const p = bp(b, .04), f = sm(-.13, .02, p[2] - (bc[2] * cy)); if (f < .08) return; const r = b[3] * k, d0 = i * 2.4, arc = (v0, v1, q) => [0, .33, .67, 1].map((u) => { const v = lerp(v0, v1, u) + d0; return [p[0] + Math.cos(v) * r * q, p[1] + Math.sin(v) * r * q * .9]; }); put(arc(0, 2, 1), .021, C.hairD, f); put(arc(.9, 2.9, .6), .014, C.hairD, f); put(arc(3.6, 5.3, .62), .024, C.hairL, f); }); const bi = flush();
    const bun = shaded(bunD, C.hair, C.hairS, .06, bi, lw * 1.9);
    FLY.forEach(([lon, lat, len, bend], i) => { const L = [0, .3, .6, .85, 1].map((u) => bp([lon + bend * u * u, lat + 26 * Math.sin(u * 2.6 + i) * u + 3 * Math.sin(t * 1.3 + i) * u, .23 + len * (u - .35 * u * u)])); fly += brush(L, [.024, .022, .018, .012, .004].map((v) => v * k + lw * .3), C.hairD); });
    const tie = brush([-80, -40, 0, 40, 80].map((q) => { const th = wrap(yaw * 1 + q); return P3(.17 * Math.sin(th * D2R), -.475, bc[2] + .03 + .17 * Math.cos(th * D2R)); }), [.2, 1, 1.1, 1, .2].map((v) => v * .05 * k), C.hairD, .9);
    // curls that came loose
    let cB = "", cF = ""; CURLS.forEach(([lon, y0, len, out, waves, w, ph], i) => { const ys = y0 ?? hem(lon) - .02, f = (u) => { const y = ys + len * u, z = (Math.sin(u * TAU * waves + ph) - Math.sin(ph) * (1 - u)) * out * (.4 + .6 * u) * .7, th = (lon + (y0 === null && Math.abs(lon) < 50 ? Math.sign(lon) * 14 * Math.sin(u * 1.9) : 0)) * D2R, r = (y0 === null ? 1.0 : .82) + .1 * u + Math.cos(u * TAU * waves + ph) * out * .7 * (.3 + .7 * u), sw = (lag * 1.6 + sway * 2) * u * u; return P3(h.rx * r * Math.sin(th) + z * Math.cos(th) + sw * cy, y, h.zc + h.rz * r * Math.cos(th) - z * Math.sin(th) + sw * sy); }, m = f(.3), q = wavy(f, len, waves, w, ph, i % 2 ? C.hair : mix(C.hair, C.hairS, .4)); if (m[2] < -.02) cB += q; else cF += q; });
    const cap = inked(bk, lw * 1.9, mix(C.hairS, INK, .3)) + inked(capD, lw * 1.9, C.hairS), capF = shaded(capD, C.hair, C.hairS, .06, ins) + hemLine();
    if (a > 95) { hairB = ""; hairF = cB.length ? cap + capF + tie + fly + bun + cB + cF : cap + capF + tie + fly + bun + cF; hairB = ""; } else { hairB = fly + bun + cB + cap; hairF = capF + cF; }
    if (a > 95) at.backHair = true; at.top = P3(0, bc[1] - .2, bc[2]);
  } else if (who === "toby") {
    const pos = (lon, lat, r) => { const c = Math.cos(lat * D2R) * r; return P3(c * .9 * Math.sin(lon * D2R) + (lag + sway) * .15, -.055 - r * Math.sin(lat * D2R) * .94, -.03 + c * Math.cos(lon * D2R)); };
    const L = [...TCURL.map(([lon, lat, r, q]) => ({ p: pos(lon, lat, r), q })), ...TLOW.map(([lon, q]) => { const p = at3(lon, hem(lon) - .055, .02); return { p, q, low: true }; })];
    const lob = (p, r, i) => { const n = 7; return curve(Array.from({ length: n }, (_, j) => { const v = -TAU * j / n + i * 1.3, q = r * k * (1 + .06 * Math.sin(3 * v + i * 2)); return [p[0] + Math.cos(v) * q, p[1] + Math.sin(v) * q]; })); };
    const all = L.map(({ p, q }, i) => lob(p, q, i)).join(""), fr = L.map(({ p, q }, i) => { const f = sm(-.16, .04, p[2]); return f > .05 ? lob(p, q * f, i) : ""; }).join("");
    L.forEach(({ p, q }, i) => { const f = sm(-.02, .16, p[2]); if (f < .08) return; const r = q * k, d0 = 2.1 + i * 2.17, arc = (v0, v1, z) => [0, .33, .67, 1].map((u) => { const v = lerp(v0, v1, u) + d0, zz = z * (1 - .25 * u); return [p[0] + Math.cos(v) * r * zz, p[1] + Math.sin(v) * r * zz]; }); put(arc(0, 1.9, .95), .02, C.hairD, f); if (!small) { put(arc(3.5, 5.3, .66), .024, C.hairL, f); put(arc(1.2, 3.2, .52), .014, C.hairD, f); } }); const ins = flush();
    hairB = inked(bk, lw * 1.9) + inked(all, lw * 1.9, C.hairS) + fillP(bk, C.hairS); 
    hairF = inked(fr, lw * 1.5) + shaded(capD, C.hair, C.hairS, .05) + shaded(fr, C.hair, C.hairS, .05, ins); at.top = P3(0, -.62, -.03);
  } else {
    let ins = under; for (let j = 0; j < 30; j++) { const th = j * 12 + 5 * hash(j * 2.3), z = hash(j * 5.1), q = hash(j * 1.7), tw = Math.abs(wrap(th)) < 60 ? 60 : 10; strand(th, .02 + .14 * z, .5 + .4 * q, .011, j % 3 === 1 ? C.hairS : C.hairD, 1, tw); if (j % 2) strand(th + 6, .2 + .2 * z, .6 + .2 * q, .018, C.hairL, 1, tw); } ins += flush();
    hairB = inked(bk, lw * 1.9, C.hairS) + inked(capD, lw * 1.9); hairF = shaded(capD, C.hair, C.hairS, .055, ins) + hemLine();
    if (a > 95) { hairF = hairB + hairF; hairB = ""; }
  }
  // ---- the face ----
  let f = ""; const eyeAt = {}, op = 1 - sm(52, 80, a);
  if (showSkin) {
    let ins = `<g transform="translate(${R1(-.02 * k * lt)} ${R1(.042 * k)})">${fillP(capD, C.s, .8)}</g>`;   // the shade under the hair
    for (const [b, w] of [[-1, 1], [1, 1 - sm(20, 55, a)]]) { if (a > 112 || w < .05) continue; const T = G.blushAt, [bx, by, br] = b < 0 ? keyed([...T, [.38, .2, .06], [.38, .2, .05]], a) : keyed([[-T[0][0], T[0][1], T[0][2]], [.4, T[1][1], .05], [.5, .2, .03], [.5, .2, .02], [.5, .2, .02]], a), [px, py] = Pf([bx, by - .02 * X.cheek]); ins += oval(px, py, br * k * (b > 0 ? .5 + .5 * front : 1), br * .72 * k, C.blush, X.bl * w * .5); if (!small) for (const i of [0, 1, 2]) ins += brush([Pf([bx - .035 + .03 * i, by + .02]), Pf([bx - .02 + .03 * i, by - .024])], [li * .5, li * .3], mix(C.blush, C.lip, .5), X.bl * w * .5); }
    if (a < 112) { const far = lt * s > 0, L = (far ? [2, 3, 4, 5, 6, 7, 8] : [14, 13, 12, 11]).map((i) => P([sk[i][0] + (far ? -.026 : .026), sk[i][1] - (i > 6 ? .012 : 0)], skz[i])); ins += brush(L, L.map((_, i) => (i === 0 || i === L.length - 1 ? .001 : .013) * k), C.l, .85); }
    for (const [key, sd] of [["eyeN", -1], ["eyeF", 1]]) { const e = K(key); eyeAt[key] = Pf(e); if (key === "eyeN" ? a > 112 : a > 60) continue; const q = (u, v) => Pf([e[0] - sd * u * e[2], e[1] + v * e[3]]);
      ins += fillP(curve(who === "police" ? [q(.56, -.95), q(.44, -.3), q(.54, .12), q(.76, -.1), q(.74, -.95)] : [q(.4, -1.3), q(.36, -.85), q(.52, -.2), q(.66, -.5), q(.62, -1.1)], [0, 2]), C.s, who === "police" ? .42 : who === "jess" ? .4 : 0);
      if (G.ring) { ins += fillP(curve([q(-.66, -.1), q(-.6, .55), q(-.2, .98), q(.3, .92), q(.62, .4), q(.6, -.2), q(.44, -.55), q(.1, -.78), q(-.36, -.66)]), C.ring, .26) + fillP(curve([q(-.5, .3), q(-.2, .6), q(.2, .58), q(.46, .3), q(.44, .62), q(.2, .92), q(-.12, .96), q(-.42, .72)], [0, 3]), mix(C.ring, C.s, .15), .92) + (small ? "" : brush([q(-.36, .9), q(-.05, 1.06), q(.26, .94)], [.1, 1, .1].map((v) => v * li), mix(C.ring, INK, .45), .8)); }
      if (G.bag) ins += fillP(curve([q(-.46, .55), q(-.1, .8), q(.4, .6), q(.3, 1.05), q(-.08, 1.25), q(-.42, .85)], [0, 2]), C.s, .6); }
    const nb = K("nose"); if (a < 112) ins += `<g transform="translate(${R1(-.026 * k * lt)} ${R1(.02 * k)})">${fillP(curve(nb.map(Pf)), C.s, who === "police" ? .5 : .3 * sm(12, 40, a))}</g>`;
    f = shaded(skD, C.f, mix(C.f, C.s, .86), .056, ins);
    const out = (op > .5 ? [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13] : [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]).map((i) => skP[i]); f += line(curve(out, [], false), lw) + (op <= .5 ? brush([skP[11], L2(skP[11], skP[12], .6), skP[12]], [lw, lw * .7, .4], INK) : "");
    if (a < 112) {
      const q = { Pf, k, C, li, lw, small, s, lt, a, who, G, look: [clamp((o.look?.[0] ?? 0) * s * cr + (o.look?.[1] ?? 0) * sr * s + X.lx * s, -1.15, 1.15), clamp((o.look?.[1] ?? 0) * cr - (o.look?.[0] ?? 0) * sr + X.ly, -1.1, 1.1)], blink: Math.max(clamp(o.blink ?? 0), X.shut, clamp(o.lids ?? 0)), red: Math.max(X.red, clamp(o.red ?? 0)) };
      let g = "", br = ""; for (const [key, sd] of [["eyeN", -1], ["eyeF", 1]]) { if (key === "eyeF" && a > 60) continue; g += eye(K(key), sd, X, q); br += brow(K(key), sd, X, q); }
      g += lines(X, q, K); const nz = nose(nb, keyed([...G.nw, G.nw[2], G.nw[2]], a), K("nost"), q), mt = mouth(K("mouth"), X, talk, q, t); at.nose = Pf(nb[4]); must = mt.must;
      f += clip(skD, g + mt.svg) + nz + mt.must + br;
      const tv = o.tear ?? X.tear; if (tv > 0 && tv < 1.001) for (const [key, sd] of [["eyeN", -1], ["eyeF", 1]]) if (key === "eyeN" || a < 50) f += tearOf(K(key), sd, clamp(tv - (sd > 0 ? .12 : 0) * sm(.3, .5, tv)), Pf, k, C);
    }
  }
  const [mx, my] = K("mouth"); Object.assign(at, { chin: skP[10], mouth: Pf([mx, my]), neckTop: P(K("neck"), -.02), neckL: P([K("neck")[0] * s - G.neckW, .56], -.02), neckR: P([K("neck")[0] * s + G.neckW, .56], -.02) }); if (s < 0) { at.neckL = scr(K("neck")[0] * s - G.neckW, .56); at.neckR = scr(K("neck")[0] * s + G.neckW, .56); } at.ear ??= P(K("ear").slice(0, 2)); at.nose ??= at.mouth;
  at.eyeL = (s > 0 ? eyeAt.eyeN : eyeAt.eyeF) ?? P([0, 0]); at.eyeR = (s > 0 ? eyeAt.eyeF : eyeAt.eyeN) ?? P([0, 0]);
  logHead({ owner: o.owner ?? who, head: [o.x, o.y], rot: roll, headH: k, headW: .86 * k, jaw: at.neckTop, neckTop: at.neckTop, neckBase: P([K("neck")[0], K("neck")[1] + .4], -.05), k: 1, view: a < 60 ? "front" : a < 110 ? "side" : "back", hidden: true });
  let nape = ""; if (a > 100) { const [nx] = K("neck"), q = sm(100, 125, a), w = G.neckW * 1.12 * q, D = curve([[nx - w, -.05], [nx - w, .2], [nx - w * .96, .34], [nx - w * .9, .44], [nx + w * .9, .44], [nx + w * .96, .34], [nx + w, .2], [nx + w, -.05]].map((p) => P(p, -.05)), [0, 3, 4, 7]); nape = shaded(D, mix(C.f, C.s, .4), C.s, .05, fillP(curve([[nx - .3, h.hem.at(-1)[1] - .1], [nx + .3, h.hem.at(-1)[1] - .1], [nx + .3, h.hem.at(-1)[1] + .06], [nx, h.hem.at(-1)[1] + .1], [nx - .3, h.hem.at(-1)[1] + .06]].map((p) => P(p, -.05)), [0, 1]), C.s, .9)) + [-1, 1].map((g) => line(curve([[nx + g * w, .1], [nx + g * w * .97, .3], [nx + g * w * .9, .45]].map((p) => P(p, -.05)), [], false), lw * .9)).join(""); }   // the nape between the hair and the collar
  const body = a > 112 ? hairB + nape + f + (who === "jess" ? ears + hairF : hairF + ears) : hairB + f + (who === "toby" ? hairF + ears : ears + hairF); void must;
  return { back: "", front: body, at };
}
// ---------- the eye ----------
function eye([cx, cy, w, h, pr], side, X, q) {
  const { Pf, k, C, li, small, who, G } = q, B = clamp(q.blink), tl = who === "jess" ? .016 : .01, up = h * .56 * X.open + h * .05, lo = h * .44 * (1 - X.low), c = (u, v) => [cx + side * u * w, cy + v], base = (u) => -tl * u;
  const U = [[-.5 + .06 * pr, .02], [-.37, -.6 - pr * .25], [-.12, -.98], [.16, -.97], [.37, -.58], [.5, 0]], L = [[.5, 0], [.32, .6], [.02, .96], [-.28, .82 + pr * .1], [-.5 + .06 * pr, .02]], dip = Math.max(h, .1);
  const close = (u) => base(u) + dip * .3 * (1 - 4 * u * u), Up = U.map(([u, v]) => c(u, lerp(base(u) + v * up, close(u), B))), Lo = L.map(([u, v]) => c(u, lerp(base(u) + v * lo, close(u), B * .9))); let s = "";
  if (B > .02) s += fillP(curve(Up.concat(U.slice().reverse().map(([u, v]) => c(u, base(u) + v * h * .6))).map(Pf), [0, 5, 6, 11]), mix(C.f, G.ring ? C.ring : C.s, G.ring ? .6 : .4), .9 * sm(.02, .4, B));   // the lid itself
  if (B < .97) {
    const D = curve(Up.concat(Lo.slice(1, -1)).map(Pf), [0, 5]); let i0 = fillP(D, C.white) + (q.red > .02 ? fillP(curve(Lo.concat(L.slice().reverse().map(([u, v]) => c(u, base(u) + v * lo * .55))).map(Pf), [0, 4, 5, 9]), mix(M.white, E.eyeV, .5), .8 * q.red) : "") + fillP(curve(Up.concat(U.slice().reverse().map(([u, v]) => c(u, base(u) + v * up * .64))).map(Pf), [0, 5, 6, 11]), C.whiteS, .75);
    if (q.red > .02 && !small) for (const [u, v, du, dv] of [[-.42, .1, .16, -.14], [-.4, .3, .2, .08], [.4, .1, -.14, -.1], [.38, .28, -.18, .1]]) i0 += brush([Pf(c(u, v * h)), Pf(c(u + du * .5, (v + dv * .9) * h)), Pf(c(u + du, (v + dv) * h))], [li * .55, li * .45, .4], E.eyeV, .6 * q.red);
    const ir = G.irisR * X.iris, ix = cx + q.look[0] * (w * .5 - ir * .6) * .92 + (pr > .5 ? .012 : 0), iy = cy - h * .03 + q.look[1] * h * .28, sq = lerp(1, .58, pr), [x, y] = Pf([ix, iy]), r = ir * k;
    i0 += oval(x, y, r * sq, r * 1.05, INK) + oval(x, y + r * .06, r * .84 * sq, r * .86, C.iris) + oval(x, y + r * .42, r * .56 * sq, r * .38, C.irisL, .75) + oval(x, y, r * .5 * sq, r * .52, E.pupil) + oval(x + r * .34 * q.lt * sq, y - r * .36, .29 * r * sq, .31 * r, E.glint) + (small ? "" : oval(x - r * .38 * q.lt * sq, y + r * .42, .13 * r, .13 * r, E.glint, .75)); s += clip(D, i0);
    if (q.red > .02) s += brush(Lo.map(([a0, b0]) => Pf([a0, b0 + .006])), [.4, 1, 1.2, 1, .4].map((v) => v * .02 * k * q.red), mix(C.f, E.eyeV, .6), .9);
  }
  if (!small) s += brush(Lo.map(Pf), [.3, .8, .8, .6, .3].map((v) => v * li * (B > .9 ? .15 : 1)), C.line);
  const W = G.lash * k * (1 + .3 * B), e5 = Up[5], wing = .57; s += brush([...Up.slice(0, 5), [e5[0], e5[1] - .003], c(wing, e5[1] - cy - .004 + .012 * B)].map(Pf), [.12, .6, .95, 1.05, 1.05, .75, .08].map((v) => v * W), INK);
  if (G.flick && !small) for (const [i, du, dv] of [[3, .1, -.02], [4, .17, -.012], [5, .17, .004]]) { const p = Up[i], n = B > .5 ? 1 : 0; if (pr > .5 && i === 3) continue; s += brush([Pf(p), Pf([p[0] + side * du * w * .6, p[1] + (n ? .012 : dv * 1.1)]), Pf([p[0] + side * du * w * 1.15 * (.6 + .4 * G.flick), p[1] + (n ? .024 : dv * 1.9 - .006)])], [.7, .5, .06].map((v) => v * W * .8 * G.flick), INK); }
  if (!small && B < .7) s += brush(U.slice(1, 5).map(([u, v]) => Pf(c(u * 1.02, base(u) + v * up - (who === "toby" ? .024 : .026)))), [.1, .8, .9, .1].map((v) => v * li * .85), C.line, .85 * (1 - B));   // the fold over the lid
  return s;
}
function brow([cx, cy, w], side, X, q) {
  const { Pf, C, G, li, k } = q, b = G.brow, f = w / G.eyeN[0][2], lift = X.open > 1 ? (X.open - 1) * .07 : 0, sk = X.sk * (side < 0 ? .024 : -.006) + X.cheek * .004, p = ([x, y], l, kn = 0) => Pf([cx - side * (x + kn * .024 * X.kn) * f, cy + G.browY + y - l - sk - lift + X.shut * .012]);
  const o = p(b.o, X.bo * 1.3), m = p(b.m, X.ba + (X.bi + X.bo) * .4), i = p(b.i, X.bi * 1.3, 1), om = p([(b.o[0] + b.m[0]) / 2, (b.o[1] + b.m[1]) / 2 - .01], X.bo * .75 + X.ba * .7), mi = p([(b.m[0] + b.i[0]) / 2, (b.m[1] + b.i[1]) / 2 - .005], X.bi * .75 + X.ba * .6, .5), L = [o, om, m, mi, i], ww = b.w * k, col = q.who === "police" ? C.hairS : C.hairD;
  return brush(L, [.1, .68, .95, 1.05, .78].map((v) => v * ww), col) + (q.small ? "" : brush([L2(om, m, .3), L2(m, mi, .5), L2(mi, i, .7)].map(([x, y]) => [x, y - ww * .16]), [.1, .9, .1].map((v) => v * li), q.who === "police" ? C.hairL : C.hairL, .6));
}
function lines(X, q, K) {   // where the face really folds
  if (q.small) return ""; const { Pf, C, li, who, a } = q, l = (P, w, op = .85) => brush(P.map(Pf), P.map((_, i) => (i === 0 || i === P.length - 1 ? .1 : 1) * li * w), C.line, op), mx = keyed([0, .2, .33, .33, .33], a); let s = "";
  if (X.kn > .1 || X.bi > .035) { const v = Math.max(X.kn, (X.bi - .03) * 30), y = K("eyeN")[1] - .12; for (const g of [-1, 1]) s += l([[mx + g * .03, y - .03], [mx + g * .022, y], [mx + g * .034, y + .034]], .9 * clamp(v)); }
  const m = K("mouth"), n = K("nose"), ch = X.cheek + (who === "police" ? .5 : 0); if (ch > .1) for (const g of [-1, 1]) { if (g > 0 && a > 38) continue; const wn = g < 0 ? m[2] : m[3], x0 = (g < 0 ? n[2][0] : n[6][0]) + g * .03; s += l([[x0, n[3][1] - .02], [m[0] + g * wn * 1.4, lerp(n[3][1], m[1], .5)], [m[0] + g * wn * 1.55, m[1]]], .9 * clamp(ch), .75); }
  if (who === "police") { for (const [key, sd] of [["eyeN", -1], ["eyeF", 1]]) { if (key === "eyeF" && a > 45) continue; const [cx, cy, wd] = K(key); for (const [y0, dy, z] of [[-.01, -.03, .28], [.014, .004, .32], [.036, .036, .26]]) s += l([[cx + sd * wd * .62, cy + y0], [cx + sd * wd * (.62 + z * .5), cy + y0 + dy * .45], [cx + sd * wd * (.62 + z), cy + y0 + dy]], .8); } for (const [y, z] of [[-.2, .12], [-.235, .09]]) s += l([[mx - z, y + .01], [mx - z * .3, y - .004], [mx + z * .4, y - .003], [mx + z * lerp(1, .5, clamp(a / 80)), y + .01]], .8, .6); }
  return s;
}
function nose(p, wd, nost, q) {
  const { Pf, k, C, lw, small, lt, a, who } = q, P = p.map(Pf), D = curve(P, [0, 8]), [tx, ty] = L2(P[4], L2(P[2], P[6], .5), .7), r = Math.hypot(P[6][0] - P[2][0], P[6][1] - P[2][1]) / 2; let s = clip(D, fillP(D, C.f, sm(14, 40, a)) + fillP(curve([L2(P[2], P[3], .3), P[3], P[4], P[5], L2(P[6], P[5], .3), [L2(P[5], P[6], .1)[0] - .012 * k, L2(P[5], P[6], .1)[1] - .01 * k], L2(P[4], [tx, ty], .42), L2(P[3], P[2], .15)], [0, 4]), mix(C.s, C.blush, .3), .85) + (who === "police" ? oval(tx, ty, r, r * .9, C.blush, .3) : ""));
  for (const [i, g] of [[0, -1], [2, 1]]) { if (small || (g > 0 && a > 60 && a < 75)) continue; const [x, y] = Pf([nost[i], nost[i + 1]]), z = (who === "jess" ? .02 : who === "toby" ? .012 : .024) * k * (g < 0 ? 1 - .6 * sm(30, 80, a) : 1 - sm(30, 58, a)); if (z > 1) s += fillP(curve([[x - z, y + .15 * z], [x - .1 * z, y - .5 * z], [x + z, y + .1 * z], [x, y + .3 * z]]), mix(C.s, INK, .7), .95); }
  s += oval(tx + lt * r * .2, ty - r * .22, r * .2, r * .16, C.l, .95);
  const N = 24, G3 = (u) => { const n = 8, x = clamp(u) * n, i = Math.min(n - 1, Math.floor(x)), f = x - i, g = (j) => P[clamp(j, 0, n)], [A, B, Q, W] = [g(i - 1), g(i), g(i + 1), g(i + 2)]; return [0, 1].map((z) => .5 * (2 * B[z] + (Q[z] - A[z]) * f + (2 * A[z] - 5 * B[z] + 4 * Q[z] - W[z]) * f * f + (3 * B[z] - A[z] - 3 * Q[z] + W[z]) * f ** 3)); }, L = Array.from({ length: N + 1 }, (_, i) => G3(i / N)), W = Array.from({ length: N + 1 }, (_, i) => { const x = i / N * 8, j = Math.min(7, Math.floor(x)); return lerp(wd[j], wd[j + 1], x - j) * lw * .85; });
  return s + brush(L, W, mix(C.line, INK, .55));
}
function mouth([cx, cy, wn, wf], X, talk, q, t) {
  const { Pf, k, C, li, a, small, who, G } = q, prof = sm(58, 85, a), mo = X.mo * (1 - .4 * talk) + talk * .07, wide = X.mw * (1 - talk * .1), N = 11, up = [], lo = [], share = .4 + .1 * X.mr, bow = X.ms * .038 * (1 - .35 * prof), W = (u) => (u < 0 ? wn : wf) * wide * (1 - X.mr * .28 * clamp(mo * 12)), y0 = cy + X.my, mid = (N - 1) / 2, [lu, ll] = G.lips.map((v) => v * (1 - .5 * X.press) * (1 - .12 * talk));
  for (let i = 0; i < N; i++) { const u = i / (N - 1) * 2 - 1, x = cx + u * W(u), b = y0 + bow * (1 - 2 * u * u) - X.sk * .014 * (u < 0 ? -u : -u * .4), f = Math.max(0, 1 - Math.abs(u) ** 2) ** .55; up.push([x, b - f * mo * share]); lo.push([x - prof * mo * .22 * f, b + f * mo * (1 - share)]); }
  let s = ""; const bump = (u, h2) => h2 * Math.max(0, 1 - Math.abs(u) ** 2.2), cup = (u) => 1 - .22 * Math.exp(-((u / .16) ** 2)), nrm = who === "jess";
  const upL = up.map(([x, y], i) => { const u = (i - mid) / mid; return [x + prof * .012 * (1 - u * u), y - bump(u, lu) * cup(u)]; }), loL = lo.map(([x, y], i) => { const u = (i - mid) / mid; return [x + prof * .008 * (1 - u * u), y + bump(u, ll)]; }), upC = nrm ? C.lip : mix(C.lip, C.f, .45), loC = nrm ? mix(C.lip, C.blush, .55) : mix(C.lip, C.f, .5);
  s += fillP(curve([...upL, ...up.slice().reverse()].map(Pf), [0, N - 1, N, 2 * N - 1]), upC) + fillP(curve([...lo, ...loL.slice().reverse()].map(Pf), [0, N - 1, N, 2 * N - 1]), loC);
  if (!small) s += fillP(curve([3, 4, 5, 6, 7].map((i) => [lo[i][0] + .004, lerp(lo[i][1], loL[i][1], .28)]).concat([6, 5, 4].map((i) => [lo[i][0] + .004, lerp(lo[i][1], loL[i][1], .62)])).map(Pf), [0, 4]), mix(loC, C.l, .55), .8) + brush([2, 4, 5, 6, 8].map((i) => Pf([loL[i][0], loL[i][1] + .004])), [.1, 1, 1.1, 1, .1].map((v) => v * li * .8), C.line, .85) + brush([1, 3, 4, 5, 6, 7, 9].map((i) => Pf(upL[i])), [.1, .5, .7, .6, .7, .5, .1].map((v) => v * li * .7), C.line, nrm ? .7 : .35) + fillP(curve([[-.5, .018], [0, .024], [.5, .018], [0, .045]].map(([u, d]) => Pf([cx + u * W(u), loL[5][1] + d]))), C.s, .8);
  if (mo > .004) {
    const D = curve([...up, ...lo.slice(1, -1).reverse()].map(Pf), X.mr > .55 ? [] : [0, N - 1]), th = Math.min(.04, mo * .34) * clamp(Math.max(X.te, talk * .7)), ty = Math.max(...lo.map((p) => p[1])); let i0 = "";
    if (mo > .02) { const [tx, tty] = Pf([cx + (wf - wn) * .25 * wide - prof * .03, ty - mo * .05]); i0 += oval(tx, tty, (wn + wf) * .4 * wide * k, mo * .36 * k, C.tongue); if (th > .003) i0 += fillP(curve([...up, ...up.slice().reverse().map(([x, y], i) => [x, y + th * (1 - .35 * ((i - mid) / mid) ** 2)])].map(Pf), [0, N - 1, N, 2 * N - 1]), C.white); }
    s += fillP(D, C.dark) + clip(D, i0) + line(D, li * 1.2, mix(INK, C.lip, .1));
  } else s += brush(up.map(Pf), [.2, .7, .85, .95, .9, .8, .9, .95, .85, .7, .2].map((v) => v * .0165 * k), mix(INK, C.lip, .15));
  if (!small) for (const g of [-1, 1]) { const e = g < 0 ? up[0] : up[N - 1]; if (g > 0 && a > 45) continue; s += brush([[e[0] - g * .004, e[1] - .012], [e[0] + g * .012, e[1]], [e[0] + g * .004, e[1] + .016]].map(Pf), [.1, 1, .1].map((v) => v * li * (.7 + X.press * .7)), C.line); }
  let mu = ""; if (who === "police") {   // a short brush of a moustache, rides on the upper lip
    const lift = mo * share * .7, yM = cy - .078 - lift + bow * .4 + talk * .008 * Math.sin(t * 17), T = (u, v) => Pf([cx + u * (u < 0 ? wn : wf * 1.05), yM + v]), D = curve([[-1.38, .062], [-1.2, .012], [-.6, -.032], [0, -.024], [.6, -.032], [1.2, .012], [1.38, .062], [.9, .064], [.45, .052], [0, .04], [-.45, .052], [-.9, .064]].map(([u, v]) => T(u, v)), [0, 6]);
    let st = ""; for (let i = 0; i < 15; i++) { const u = -1.15 + 2.3 * i / 14, y = -.022 + .03 * Math.abs(u) ** 2; st += brush([T(u * .9, y), T(u * .97, y + .032), T(u * 1.03, y + .06)], [.1, 1, .2].map((v) => v * li * 1.1), i % 3 ? C.hairS : C.hairL, .9); } mu = `<path d="${D}" fill="${INK}" stroke="${INK}" stroke-width="${R1(li * 2.4)}" stroke-linejoin="round"/>` + fillP(D, C.hair) + (small ? "" : clip(D, st));
  }
  return { svg: s, must: mu };
}
function tearOf([cx, cy, w, h], side, v, Pf, k, C) {
  const wl = Math.min(1, v / .3), y0 = cy + h * .4, x0 = cx + side * w * .06, pool = brush([Pf([cx - side * w * .34, cy + h * .27]), Pf([x0, y0]), Pf([cx + side * w * .36, cy + h * .24])], [.004, .022, .004].map((z) => z * k * wl), E.tear, .9); if (v <= .3) return pool;
  const u = (v - .3) / .7, y = lerp(y0 + .03, .4, u * u * .6 + u * .4), x = cx + side * w * (.06 + .16 * u), r = .023 * (u > .85 ? (1 - u) / .15 : 1), q = (dx, dy) => Pf([x + dx * r, y + dy * r]);
  return pool + brush([Pf([x0, y0]), Pf([x - side * .004, (y + y0) / 2]), q(0, -1)], [.006, .011, .009].map((z) => z * k), E.tear, .65) + (r > .001 ? `<path d="${curve([q(0, -2.2), q(.75, -.4), q(.8, .6), q(0, 1.2), q(-.8, .6), q(-.75, -.4)], [0])}" fill="${E.tear}" stroke="${mix(C.s, INK, .3)}" stroke-width="${R1(.005 * k)}"/>` : "");
}
export const jessHead = (o) => head(o, JESS);
export const tobyHead = (o) => head(o, TOBY);
export const policeHead = (o) => head(o, POLICE);
export const HEADS = { jess: jessHead, toby: tobyHead, police: policeHead };
