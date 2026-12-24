// Nobody touches her neck: THE HEADS. motherHead (sixty, square, a face that has worked all its life), husbandHead (35, wet parting, small neat moustache), sheriffHead (walrus moustache, tired lids), girlHead (freckles, red-brown hair up), guestHead (six mourners). K1, 24 Dec 2026.
// ============================== USAGE ==============================
//   import { motherHead, husbandHead, sheriffHead, girlHead, guestHead, GB_EXPR, hatArt } from "./folklore/cast/gb-heads.mjs";      per frame GB.resetIds(); GB.mood(..) first
//   motherHead({ x, y, k, yaw, pitch, roll, expr, look, talk, blink, hair, bonnet, tear, t, seed, light, rim, past }) -> { back, front, at }      draw: back, body, front
//   x, y = head centre (px), k = px per hh (crown to chin, without knot or hat). yaw + = faces screen right, -90..90 and 130..180 from behind. pitch + = looks down (-26..26). roll + = tips clockwise.
//   expr: a name | { from, to, u } (a blend: ALWAYS use it for a change) | { name, ...fields of B0 }
//     mother   calm grief lateLook seeing scared hope laughCry tender startled knowing love sleeping iron
//     husband  calm smile hard soft warmLie amused smileGoes (+ out 0..1, 1 = the smile is gone) terror begging hollow (cell)
//     sheriff  calm tired shaken hardTruth        girl  calm laugh vain bride doubt horror (nineteen: no lines in any of them)        guests  calm sad stare        every name works for everybody
//   talk 0..1 opens the mouth of every expression (moustaches go along); blink 0..1; look [x, y] SCREEN directions -1..1; tear 0..1: .25 = wet eyes, 1 = it has run down; tearSide "both"
//   mother   hair "knot" | "plait" (loose round the face, the plait itself hangs on the body) | "neat"; bonnet true (7)
//   husband  hat true, hatLift 0..1 (7: he lifts it), prison true = unshaven, hair fallen out of its parting
//   sheriff  hat true (default) | false (28, 30), hatLift.   girl  wreath true (bride)
//   guest    n 0..5 (0 old man with whiskers, 1 woman in a bonnet, 2 young man, 3 old woman with a black headscarf, 4 broad man with a beard, 5 young woman)
//   light: 1 | -1 = the lamp stands at screen right / left; rim: a colour = a hard light edge on the side away from the lamp;  past(t) -> { x, y, roll } = the head earlier (loose hair lags)
//   at = { crown, top (hat, knot), chin, mouth, eyeL, eyeR (screen left / right), nose, neckTop, ear, throat, brimL, brimR (hat) } screen px.      Weight 18 to 46 KB
//   hatArt("husband" | "sheriff", { x, y, k, yaw, pitch, roll }) -> svg: the hat alone, x, y = the middle of its opening (in a hand, on a grave)
// ===================================================================
import * as GB from "../../legend-gb-look.mjs";
import { logHead } from "../../limbs.mjs";
import { curve, brushD, brush, fillP, blinkAt, sm } from "./tu-heads.mjs";
const { M, E, INK, lerp, clamp, hash, mix, uid } = GB;
export { curve, brushD, brush, fillP, blinkAt, sm };
const D2R = Math.PI / 180, R1 = (v) => { const q = Math.round(v * 10) / 10; return Object.is(q, -0) ? 0 : q; };
export const line = (d, w, c = INK, op = 1) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${R1(w)}" stroke-linejoin="round" stroke-linecap="round"${op < 1 ? ` opacity="${op}"` : ""}/>`;
const oval = (cx, cy, rx, ry, c, op = 1) => (op <= 0.01 ? "" : `<ellipse cx="${R1(cx)}" cy="${R1(cy)}" rx="${R1(rx)}" ry="${R1(ry)}" fill="${c}"${op < 1 ? ` opacity="${Math.round(op * 100) / 100}"` : ""}/>`);
const clip = (d, inner) => { if (!inner) return ""; const id = uid("h"); return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`; };
const L2 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
const polyD = (L) => { let x = 0, y = 0; return "M" + L.map((p, i) => { const a = R1(p[0] - x), b = R1(p[1] - y); x = R1(x + a); y = R1(y + b); return `${a} ${b}${i ? "" : "l"}`; }).join(" ") + "z"; };
const hull = (P) => { const A = P.map((p) => [p[0], p[1]]).sort((p, q) => p[0] - q[0] || p[1] - q[1]), h = (L) => { const u = []; for (const p of L) { while (u.length > 1 && (u.at(-1)[0] - u.at(-2)[0]) * (p[1] - u.at(-2)[1]) - (u.at(-1)[1] - u.at(-2)[1]) * (p[0] - u.at(-2)[0]) <= 0) u.pop(); u.push(p); } u.pop(); return u; }; return [...h(A), ...h(A.slice().reverse())]; };
const along = (P, u) => { const n = P.length - 1, x = clamp(u) * n, i = Math.min(n - 1, Math.floor(x)), f = x - i, g = (j) => P[clamp(j, 0, n)], [a, b, c, d] = [g(i - 1), g(i), g(i + 1), g(i + 2)]; return a.map((_, q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * f + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * f * f + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * f ** 3)); };

// ---------- the key drawings: hh, origin = head centre, crown -.5, chin .5, at yaw 0, 40, 85, 130, 180. Every point keeps its meaning from view to view ----------
const YAWS = [0, 40, 85, 130, 180];
const keyed = (T, a) => { let i = 0; while (i < YAWS.length - 2 && a > YAWS[i + 1]) i++; const u = clamp((a - YAWS[i]) / (YAWS[i + 1] - YAWS[i])), G = (p, q) => (Array.isArray(p) ? p.map((v, j) => G(v, q[j])) : lerp(p, q, u)); return G(T[i], T[i + 1] ?? T[i]); };
// skin: 0 top far 1 forehead 2 brow 3 eye 4 cheekbone 5 under the nose 6 upper lip 7 mouth 8 lower lip 9 chin front 10 chin 11 jaw 12 jaw corner 13 before the ear 14 temple 15 top near
const face = (H) => H.concat([[-H[9][0], H[9][1]], [-H[7][0], H[7][1]], [-H[4][0], H[4][1]], [-H[2][0], H[2][1]], [-H[0][0], H[0][1]]]);
const back = (z) => [[[.33, -.3], [.39, -.15], [.41, -.03], [.42, .06], [.425, .13], [.42, .2], [.41, .26], [.395, .31], [.365, .36], [.32, .42], [.25, .45], [.17, .42], [.13, .36], [.12, .25], [.16, .0], [.25, -.28]],
  [[.3, -.3], [.35, -.15], [.36, -.03], [.36, .06], [.36, .13], [.35, .2], [.34, .24], [.33, .26], [.32, .28], [.3, .3], [.28, .3], [.27, .3], [.26, .28], [.25, .2], [.25, .0], [.25, -.28]]].map((L) => L.map(([x, y]) => [x * z, y]));
const EB = [[.42, .0, .05, .08, 1], [.42, .0, .03, .08, 1]], NB = [Array(9).fill([.4, .1]), Array(9).fill([.35, .1])];
const nose = (n0, n1, n2) => [[...n0, ...n0.slice(0, 4).reverse().map(([x, y]) => [-x, y])], n1, n2, ...NB];
const MOTHER = {
  id: "mother", skin: [
    face([[.24, -.4], [.325, -.24], [.343, -.08], [.352, .02], [.364, .11], [.362, .19], [.348, .26], [.32, .335], [.266, .41], [.16, .478], [0, .5]]),
    [[.29, -.4], [.375, -.24], [.385, -.08], [.392, .01], [.412, .1], [.402, .18], [.388, .26], [.366, .335], [.325, .41], [.24, .478], [.1, .502], [-.05, .466], [-.17, .375], [-.235, .18], [-.215, -.06], [-.05, -.41]],
    [[.29, -.4], [.385, -.25], [.407, -.11], [.378, -.01], [.39, .09], [.392, .18], [.41, .255], [.386, .31], [.402, .355], [.396, .43], [.295, .5], [.13, .47], [.01, .4], [-.05, .2], [-.03, -.05], [.08, -.41]], ...back(.95)],
  eyeN: [[-.165, .035, .148, .084, 0], [.035, .035, .146, .086, 0], [.275, .038, .096, .084, 1], ...EB], eyeF: [[.165, .035, .148, .084, 0], [.312, .03, .106, .084, 0], [.41, .04, .03, .07, 0], ...EB],
  nose: nose([[-.03, -.06], [-.034, .06], [-.07, .152], [-.055, .196], [0, .216]], [[.165, -.07], [.18, .06], [.15, .152], [.166, .2], [.25, .22], [.324, .2], [.338, .152], [.296, .04], [.252, -.08]], [[.335, -.1], [.34, .04], [.318, .145], [.332, .196], [.412, .208], [.478, .198], [.502, .155], [.44, .04], [.4, -.11]]),
  mouth: [[0, .33, .098, .098], [.245, .33, .098, .062], [.38, .312, .09, .014], [.4, .3, .03, .01], [.35, .3, .02, .01]], ear: [[-.385, .1, 1.05], [-.262, .13, 1.12], [-.06, .12, 1.12], [.15, .1, 1.02], [.39, .1, .85]], earF: [[.385, .1, 1.05], [.41, .1, .5], [.3, .1, .4], [-.3, .1, .5], [-.39, .1, .85]], earR: .1,
  browY: -.105, brow: { o: [-.092, .028], m: [-.018, -.012], i: [.082, .006], w: .03 }, irisR: .04, lash: .02, blushAt: [[-.235, .16, .075], [-.05, .165, .078], [.225, .16, .07]], neck: [[0, .42], [-.0, .42], [-.05, .38], [-.03, .38], [0, .38]], age: 1,
};
const HUSBAND = {
  id: "husband", skin: [
    face([[.17, -.4], [.258, -.26], [.276, -.08], [.279, .02], [.283, .11], [.272, .19], [.26, .26], [.24, .335], [.205, .405], [.12, .482], [0, .505]]),
    [[.25, -.4], [.325, -.25], [.337, -.08], [.34, .01], [.352, .095], [.34, .18], [.332, .26], [.32, .335], [.292, .405], [.23, .48], [.115, .507], [-.02, .462], [-.125, .365], [-.18, .17], [-.17, -.06], [-.05, -.42]],
    [[.26, -.41], [.345, -.26], [.367, -.12], [.338, -.03], [.352, .09], [.352, .18], [.374, .25], [.354, .305], [.37, .352], [.378, .44], [.285, .505], [.13, .455], [.02, .375], [-.05, .2], [-.03, -.05], [.08, -.42]], ...back(.78)],
  eyeN: [[-.133, -.008, .124, .07, 0], [.055, -.008, .122, .072, 0], [.25, -.004, .084, .07, 1], ...EB], eyeF: [[.133, -.008, .124, .07, 0], [.28, -.012, .088, .07, 0], [.37, .0, .03, .07, 0], ...EB],
  nose: nose([[-.026, -.1], [-.03, .04], [-.06, .145], [-.048, .186], [0, .206]], [[.17, -.11], [.19, .03], [.162, .135], [.178, .183], [.27, .209], [.352, .194], [.37, .148], [.31, .02], [.236, -.115]], [[.31, -.11], [.315, .03], [.292, .125], [.308, .176], [.39, .192], [.466, .19], [.494, .152], [.428, .02], [.36, -.115]]),
  mouth: [[0, .312, .092, .092], [.245, .312, .092, .058], [.356, .302, .085, .014], [.4, .3, .03, .01], [.35, .3, .02, .01]], ear: [[-.303, .06, .98], [-.2, .09, 1.1], [-.045, .08, 1.12], [.12, .07, 1.0], [.31, .06, .8]], earF: [[.303, .06, .98], [.33, .06, .5], [.28, .06, .4], [-.25, .06, .5], [-.31, .06, .8]], earR: .098,
  browY: -.092, brow: { o: [-.088, .022], m: [-.02, -.012], i: [.074, .004], w: .04 }, irisR: .036, lash: .02, blushAt: [[-.19, .13, .055], [-.03, .135, .058], [.2, .13, .052]], neck: [[0, .44], [.0, .44], [-.05, .4], [-.03, .4], [0, .4]], age: .22,
};
const SHERIFF = {
  id: "sheriff", skin: [
    face([[.22, -.4], [.32, -.25], [.338, -.08], [.344, .02], [.354, .11], [.36, .19], [.366, .27], [.362, .34], [.325, .42], [.205, .485], [0, .505]]),
    [[.28, -.4], [.372, -.25], [.383, -.08], [.39, .01], [.408, .1], [.404, .18], [.402, .26], [.402, .34], [.378, .42], [.295, .485], [.13, .507], [-.07, .488], [-.215, .41], [-.255, .18], [-.225, -.07], [-.05, -.42]],
    [[.29, -.4], [.382, -.25], [.41, -.11], [.375, -.02], [.39, .09], [.39, .18], [.408, .25], [.392, .3], [.402, .35], [.4, .43], [.305, .5], [.12, .485], [-.02, .425], [-.065, .2], [-.03, -.05], [.08, -.42]], ...back(.95)],
  eyeN: [[-.145, .018, .13, .066, 0], [.04, .018, .128, .068, 0], [.272, .02, .088, .066, 1], ...EB], eyeF: [[.145, .018, .13, .066, 0], [.302, .013, .1, .066, 0], [.4, .02, .03, .07, 0], ...EB],
  nose: nose([[-.042, -.08], [-.052, .03], [-.104, .12], [-.086, .178], [0, .204]], [[.17, -.09], [.18, .03], [.125, .12], [.145, .182], [.262, .208], [.366, .18], [.39, .105], [.316, .01], [.258, -.09]], [[.335, -.1], [.335, .03], [.306, .12], [.326, .186], [.43, .204], [.512, .176], [.53, .11], [.458, .0], [.398, -.11]]),
  mouth: [[0, .345, .1, .1], [.25, .345, .1, .066], [.384, .33, .09, .014], [.4, .3, .03, .01], [.35, .3, .02, .01]], ear: [[-.375, .06, 1.2], [-.265, .09, 1.28], [-.07, .08, 1.3], [.15, .07, 1.2], [.385, .06, .95]], earF: [[.375, .06, 1.2], [.4, .06, .6], [.3, .06, .4], [-.3, .06, .6], [-.385, .06, .95]], earR: .104,
  browY: -.086, brow: { o: [-.098, .034], m: [-.02, -.01], i: [.084, .012], w: .05 }, irisR: .034, lash: .02, blushAt: [[-.24, .12, .08], [-.05, .13, .084], [.22, .12, .076]], neck: [[0, .42], [0, .42], [-.03, .38], [-.02, .38], [0, .38]], age: .95,
};
const GIRL = {
  id: "girl", skin: [
    face([[.2, -.38], [.31, -.22], [.335, -.07], [.342, .03], [.356, .12], [.356, .2], [.338, .275], [.298, .345], [.234, .41], [.13, .47], [0, .49]]),
    [[.29, -.38], [.374, -.22], [.386, -.07], [.396, .03], [.416, .11], [.412, .19], [.396, .27], [.368, .34], [.316, .41], [.23, .47], [.1, .492], [-.045, .468], [-.17, .39], [-.24, .2], [-.205, -.04], [-.05, -.4]],
    [[.29, -.39], [.37, -.23], [.386, -.1], [.364, .0], [.382, .11], [.38, .18], [.402, .25], [.38, .3], [.39, .345], [.37, .425], [.265, .482], [.12, .462], [.0, .395], [-.05, .22], [-.04, -.02], [.08, -.4]], ...back(.92)],
  eyeN: [[-.165, .045, .164, .136, 0], [.04, .045, .16, .138, 0], [.28, .046, .1, .134, 1], ...EB], eyeF: [[.165, .045, .164, .136, 0], [.314, .041, .12, .134, 0], [.41, .05, .03, .1, 0], ...EB],
  nose: nose([[-.02, .04], [-.022, .1], [-.046, .148], [-.034, .184], [0, .196]], [[.205, .03], [.21, .1], [.192, .148], [.204, .184], [.262, .2], [.322, .18], [.335, .14], [.296, .085], [.258, .02]], [[.35, .02], [.346, .09], [.332, .145], [.348, .182], [.408, .192], [.472, .168], [.482, .13], [.432, .075], [.394, .0]]),
  mouth: [[0, .328, .106, .106], [.235, .328, .106, .068], [.37, .303, .084, .012], [.4, .3, .03, .01], [.35, .3, .02, .01]], ear: [[-.37, .1, .95], [-.25, .12, 1.05], [-.05, .11, 1.05], [.16, .11, 1.0], [.38, .1, .85]], earF: [[.37, .1, .95], [.4, .11, .5], [.3, .11, .4], [-.3, .11, .5], [-.38, .1, .85]], earR: .095,
  browY: -.126, brow: { o: [-.1, .024], m: [-.02, -.014], i: [.08, .002], w: .026 }, irisR: .057, lash: .026, blushAt: [[-.225, .175, .078], [-.035, .18, .08], [.23, .175, .072]], neck: [[0, .42], [-.02, .42], [-.06, .38], [-.03, .38], [0, .38]], age: 0,
};
const lids = (G, z) => ({ ...G, eyeN: G.eyeN.map((e) => [e[0], e[1], e[2] * z, e[3] * z * z, e[4]]), eyeF: G.eyeF.map((e) => [e[0], e[1], e[2] * z, e[3] * z * z, e[4]]), irisR: G.irisR * z });

// ---------- the hair: a shell round the skull in true 3-D, so nothing jumps when they turn. hem = [longitude (0 over the nose, + = screen right when they face us), y of the lower edge]; vol(lon, y) = how far it stands off
const HAIR = {
  knot: { rx: .455, ry: .43, rz: .49, yc: -.075, zc: -.03, hem: [[0, -.32], [7, -.30], [20, -.225], [38, -.14], [54, -.05], [68, .04], [84, .08], [104, .09], [130, .17], [180, .23]], vol: (l, b) => .05 * sm(0, 30, b), nape: .8, flow: "knot", at: [0, -.545, -.16], r: [.215, .15], tip: 0 },
  plait: { rx: .47, ry: .43, rz: .5, yc: -.075, zc: -.03, hem: [[0, -.32], [9, -.29], [22, -.19], [38, -.06], [50, .1], [62, .25], [78, .35], [100, .4], [140, .44], [180, .46]], flow: "fall", tip: .03, nape: .42, long: true },
  neat: { rx: .425, ry: .43, rz: .475, yc: -.07, zc: -.03, hem: [[0, -.34], [10, -.31], [28, -.2], [46, -.11], [60, -.03], [74, .07], [90, .1], [112, .17], [140, .24], [180, .26]], flow: "low", at: [0, .2, -.42], r: [.3, .15], tip: 0 },
  parting: { rx: .335, ry: .44, rz: .475, yc: -.06, zc: -.03, signed: true, hem: [[-180, .2], [-128, .13], [-106, .03], [-92, .0], [-84, .07], [-72, .06], [-65, -.08], [-54, -.22], [-40, -.345], [-28, -.33], [-8, -.275], [12, -.225], [28, -.185], [42, -.19], [54, -.14], [64, -.06], [72, .06], [84, .07], [92, .0], [106, .03], [128, .13], [180, .2]], flow: "side", part: -40, vol: (l, b) => .13 * sm(8, 42, b) * Math.exp(-(((l + 4) / 58) ** 2)) + .035 * sm(0, 40, b), tip: 0, nape: 1.15 },
  cell: { rx: .345, ry: .44, rz: .475, yc: -.06, zc: -.03, signed: true, hem: [[-180, .27], [-128, .24], [-106, .1], [-92, .02], [-84, .1], [-72, .09], [-65, -.04], [-54, -.16], [-40, -.29], [-28, -.24], [-8, -.18], [12, -.15], [28, -.13], [42, -.12], [54, -.09], [64, -.02], [72, .09], [84, .1], [92, .02], [106, .1], [128, .24], [180, .27]], flow: "side", part: -40, vol: (l, b) => .07 * sm(5, 45, b), tip: .035, nape: .2, long: true },
  grey: { rx: .4, ry: .435, rz: .475, yc: -.065, zc: -.03, hem: [[0, -.36], [14, -.335], [30, -.365], [46, -.25], [58, -.1], [70, .03], [84, .06], [96, .0], [112, .1], [140, .19], [180, .22]], flow: "back", nape: .7, tip: .008 },
  up: { rx: .425, ry: .43, rz: .475, yc: -.075, zc: -.03, signed: true, hem: [[-180, .24], [-130, .19], [-104, .11], [-84, .08], [-68, .03], [-54, -.06], [-40, -.15], [-24, -.24], [-12, -.32], [2, -.265], [18, -.195], [34, -.13], [50, -.06], [66, .02], [84, .08], [104, .11], [130, .19], [180, .24]], flow: "knot", part: -12, at: [.02, -.53, -.12], r: [.215, .165], tip: 0, nape: .8 },
  short: { rx: .37, ry: .435, rz: .47, yc: -.065, zc: -.03, hem: [[0, -.26], [30, -.24], [48, -.18], [60, -.05], [72, .06], [84, .06], [94, .0], [110, .08], [140, .17], [180, .2]], flow: "back", nape: .8, tip: .01 },
  bun: { rx: .42, ry: .43, rz: .475, yc: -.07, zc: -.03, hem: [[0, -.33], [12, -.29], [30, -.18], [48, -.08], [62, .0], [78, .08], [104, .14], [140, .22], [180, .25]], flow: "low", at: [0, -.02, -.5], r: [.17, .17], tip: 0 },
};

// ---------- expressions. open = upper lid, low = lower lid up, bi bo ba = brow inner / outer / arch up, kn = brows together, mo = mouth open, ms = smile, mw = width, mr = round, my = down, lau = a laughing mouth hangs from its upper line, shut = lids closed,
// hap = they close in an upward bow, press = lips together, bl = blush, sk = one brow and one mouth corner up, te = teeth, tr = the face trembles, wet = shine on the lower lid ----------
export const B0 = { open: .9, low: .04, bi: 0, bo: 0, ba: 0, kn: 0, mo: 0, ms: 0, mw: 1, mr: 0, my: 0, lau: 0, shut: 0, hap: 0, press: 0, bl: .5, sk: 0, te: 0, tr: 0, lx: 0, ly: 0, iris: 1, cheek: 0, wet: 0 };
const X0 = {
  calm: {}, sad: { open: .7, low: .1, bi: .034, bo: -.02, ms: -.45, ly: .3, bl: .35 }, stare: { open: 1.04, low: .02, bi: -.006, kn: .3, ms: -.25, bl: .3 },
  grief: { shut: 1, low: .3, bi: .06, bo: -.03, kn: .7, ms: -.9, mw: 1, mo: .02, bl: .8, tr: .5, wet: 1 }, lateLook: { open: 1, low: .06, bi: .05, bo: -.018, kn: .2, ms: -.5, mw: .92, bl: .6, wet: 1 }, seeing: { open: .98, low: .1, bi: .012, bo: -.004, kn: .35, ms: -.28, mw: .92, press: .35, bl: .4, wet: .6 },
  scared: { open: 1.62, low: -.34, bi: .062, bo: -.006, kn: .3, mo: .045, mr: .3, ms: -.5, mw: .95, te: .5, iris: .74, bl: .12, tr: .5 }, hope: { open: 1.2, low: -.02, bi: .056, bo: -.008, mo: .024, ms: .15, mw: .88, te: .5, bl: .5, wet: .8 },
  laughCry: { open: .62, low: .4, bi: .066, bo: -.03, mo: .085, ms: .85, mw: 1.3, lau: .8, te: 1, cheek: .8, bl: .9, wet: 1, tr: .3 }, tender: { open: .76, low: .16, bi: .03, bo: -.012, ms: .55, mw: 1, cheek: .3, bl: .65, wet: .3 }, startled: { open: 1.42, low: -.18, bi: .046, bo: .012, ba: .01, mo: .05, mr: .55, ms: -.1, mw: .8, iris: .82, bl: .3 },
  knowing: { open: .84, low: .12, bi: .022, bo: -.012, kn: .45, ms: -.32, mw: .94, press: .3, bl: .35, wet: .7, ly: .12 }, love: { open: .86, low: .2, bi: .044, bo: -.016, ms: .6, mw: 1.02, cheek: .35, bl: .7, wet: 1 }, sleeping: { shut: 1, bi: .004, bo: -.006, ms: .02, bl: .5 },
  iron: { open: .9, low: .16, bi: -.004, bo: -.002, kn: .7, ms: -.16, mw: .96, press: .6, bl: .3 },
  smile: { open: .84, low: .22, ba: .012, bi: .008, ms: .95, mw: 1.18, cheek: .5, bl: .7 }, hard: { open: .7, low: .24, bi: -.026, bo: .012, kn: .9, ms: -.3, mw: .9, press: .7, bl: .3 }, soft: { open: .8, low: .2, bi: .05, bo: -.024, kn: .2, ms: .1, mw: .92, bl: .6, wet: 1 }, warmLie: { open: .8, low: .24, bi: .04, bo: -.016, ms: .8, mw: 1.1, cheek: .4, bl: .7, wet: 1 },
  amused: { open: .68, low: .28, bi: .004, ba: .014, ms: .62, mw: 1.05, sk: 1, cheek: .4, bl: .6 }, gone: { open: 1.12, low: -.02, bi: .012, bo: .0, ms: -.35, mw: .86, mo: .016, iris: .9, bl: .15 }, terror: { open: 1.72, low: -.4, bi: .064, bo: .004, mo: .12, mr: .4, ms: -.5, mw: 1, te: .8, iris: .66, bl: .05, tr: 1 }, begging: { open: 1.2, low: .1, bi: .072, bo: -.034, kn: .4, mo: .055, ms: -.7, mw: 1.05, te: .7, bl: .2, wet: 1, tr: .6 }, hollow: { open: .76, low: .12, bi: .014, bo: -.01, kn: .2, ms: -.3, mw: .9, bl: .1 },
  tired: { open: .6, low: .2, bi: .02, bo: -.02, ms: -.35, bl: .6 }, shaken: { open: 1.12, low: .0, bi: .04, bo: -.014, kn: .3, mo: .018, ms: -.45, bl: .3, wet: .4 }, hardTruth: { open: .8, low: .2, bi: -.016, bo: .01, kn: .9, ms: -.3, press: .5, bl: .4 },
  laugh: { shut: 1, hap: 1, low: .3, ba: .026, bi: .006, mo: .135, ms: .9, mw: 1.42, lau: 1, te: 1, cheek: 1, bl: 1 }, vain: { open: .78, low: .16, ba: .022, bo: .006, ms: .7, mw: 1.02, cheek: .3, bl: .9 }, bride: { open: .98, low: .12, ba: .01, bi: .014, ms: .85, mw: 1.12, cheek: .4, bl: 1 }, doubt: { open: 1.04, low: .06, bi: .034, bo: -.012, kn: .5, ms: -.3, mw: .82, sk: -.6, mo: .012, bl: .5 }, horror: { open: 1.4, low: -.14, bi: .062, bo: -.004, mo: .1, mr: .7, ms: -.3, mw: .86, iris: .72, bl: .1, tr: .7, te: .5 },
};
export const GB_EXPR = X0;
// what a face adds to the shared words: her mouth hangs a little at rest, his brows are straight, the sheriff's lids are heavy
const OWN = { mother: { ms: -.16, bi: .004 }, husband: { ms: .06 }, sheriff: { open: -.08, low: .06, bi: .012, bo: -.008 }, girl: { ms: .06, bl: .25, mw: -.04 } };
function expression(e, who, out) {
  const own = (o) => { const r = { ...o }; for (const [q, v] of Object.entries(OWN[who] ?? {})) r[q] += v * (o.shut && q === "open" ? 0 : 1); return r; }, blend = (a, b, u) => { const o = {}; for (const q in B0) o[q] = lerp(a[q], b[q], clamp(u)); return o; };
  const named = (n) => { if (n === "smileGoes") return blend(named("smile"), named("gone"), out ?? 1); if (!X0[n]) throw new Error(`gb-heads: no expr "${n}" (have smileGoes, ${Object.keys(X0).join(", ")})`); return own({ ...B0, ...X0[n] }); };
  const one = (q) => (q == null ? named("calm") : typeof q === "string" ? named(q) : q.from !== undefined ? blend(one(q.from), one(q.to), q.u ?? 0) : { ...named(q.name ?? "calm"), ...q });
  return one(e);
}
const HAIRC = { M: ["hairM", "hairMS", "hairML"], H: ["hairH", "hairHS", "hairHL"], S: ["hairS", "hairSS", "hairSL"], G: ["hairG", "hairGS", "hairGL"], B: ["brownS", "hatS", "brownL"] };
const toneOf = (tn = 0) => (tn ? { f: mix(M.skin, M.brownS, tn), s: mix(M.skinS, M.brownS, tn), l: mix(M.skinL, M.brown, tn) } : { f: M.skin, s: M.skinS, l: M.skinL });
export const skinOf = (who, n = 0) => { const s = toneOf(who === "guest" ? [0, 0, .62, 0, .5, 0][n] : 0); return who === "mother" ? { f: mix(s.f, M.hairML, .12), s: mix(s.s, M.hairMS, .1), l: s.l } : who === "sheriff" ? { f: mix(s.f, M.blush, .12), s: mix(s.s, M.blush, .08), l: s.l } : who === "girl" ? { f: mix(s.f, M.skinL, .3), s: mix(s.s, M.blush, .2), l: s.l } : who === "husband" ? { f: mix(s.f, M.skinL, .12), s: s.s, l: s.l } : s; };
function colours(o, G) {
  const h = HAIRC[G.tone].map((q) => M[q]), sk = skinOf(G.id, o.n ?? 0);
  return { ...sk, line: mix(sk.s, INK, .5), hair: h[0], hairS: h[1], hairL: h[2], hairD: mix(h[1], INK, .55), white: M.white, whiteS: mix(sk.s, M.white, .5), iris: G.tone === "G" ? mix(M.hairG, M.hairGS, .35) : G.tone === "H" ? mix(M.hairH, M.brownS, .4) : mix(M.hairMS, M.brownS, .45), lip: G.age > .5 ? mix(M.lip, sk.s, .4) : M.lip, blush: M.blush, tongue: mix(M.lip, M.blush, .5) };
}

function head(o, G) {
  const who = G.id, k = o.k ?? 200, t = o.t ?? 0, seed = o.seed ?? 1, X = expression(o.expr, who, o.out), C = colours(o, G), talk = clamp(o.talk ?? 0), small = k < 122, lt = o.light?.from !== undefined ? 1 : (o.light ?? 1) >= 0 ? 1 : -1, rim = o.rim ?? null;
  const yaw = ((((o.yaw ?? 0) + 540) % 360) + 360) % 360 - 180, s = yaw < 0 ? -1 : 1, a = Math.abs(yaw), pitch = clamp(o.pitch ?? 0, -30, 30), roll = (o.roll ?? 0) + (X.tr ? Math.sin(t * 41 + seed) * .3 * X.tr : 0), cr = Math.cos(roll * D2R), sr = Math.sin(roll * D2R), sp = Math.sin(pitch * D2R) * .85, front = Math.max(0, Math.cos(a * D2R)), cy = Math.cos(yaw * D2R), sy = Math.sin(yaw * D2R), bk = a > 112;
  const scr = (x, y) => [o.x + (x * cr - y * sr) * k, o.y + (x * sr + y * cr) * k], P = ([x, y], z = 0) => scr(x * s, y + sp * z), P3 = (Xx, Y, Z, tl = 0) => { const x = Xx * cy + Z * sy, z = -Xx * sy + Z * cy, p = scr(x, Y + (sp + tl) * z); p.push(z); return p; };
  const zf = (x, y) => .38 * Math.sqrt(Math.max(.05, 1 - (y / .75) ** 2)) * (.35 + .65 * front) + .04, Pf = (p) => P(p, zf(p[0], p[1])), K = (q) => keyed(G[q], a), lw = Math.max(small ? 2.2 : 3, .0225 * k), li = Math.max(1.3, .0115 * k), at = {};
  const lag = o.past ? clamp((o.past(t - .1).x - o.past(t).x) / k * .8, -.12, .12) + clamp(((o.past(t - .1).roll ?? 0) - (o.past(t).roll ?? 0)) * .012, -.1, .1) : 0, sway = Math.sin(t * 1.7 + seed) * .005;
  // ---- the skin: the jaw drops with the mouth ----
  const sk = K("skin").map((p) => [...p]), jaw = talk * .028 + X.mo * .3; for (const [i, w] of [[7, .15], [8, .5], [9, .95], [10, 1], [11, .8], [12, .3]]) sk[i][1] += jaw * w;
  const skz = [.36, .3, .16, .14, .13, .13, .14, .15, .16, .18, .22, .26, .2, .1, .02, .3], skP = sk.map((p, i) => P(p, skz[i] * (a > 100 ? .4 : 1))), skD = curve(skP, [0, 15]), showSkin = a < 146;
  let last = ""; const edge = (w) => `<use href="#${last}" fill="none" stroke="${INK}" stroke-width="${R1(w)}" stroke-linejoin="round"/>`;
  const shaded = (d, f, sh, w = .055, inner = "") => { const id = last = uid("s"), e = Math.abs(w); return `<defs><path id="${id}" d="${d}"/></defs><clipPath id="${id}c"><use href="#${id}"/></clipPath><use href="#${id}" fill="${sh}"/><g clip-path="url(#${id}c)">${rim ? `<use href="#${id}" fill="${rim}"/><use href="#${id}" x="${R1(.022 * k * lt)}" y="${R1(-.006 * k)}" fill="${sh}"/>` : ""}<use href="#${id}" x="${R1(e * k * lt)}" y="${R1(-e * .45 * k)}" fill="${f}"/>${inner}</g>`; };
  const inked = (d, f, sh, w, inner, l = lw) => { const q = shaded(d, f, sh, w, inner); return `<path d="${d}" fill="${INK}" stroke="${INK}" stroke-width="${R1(l * 2)}" stroke-linejoin="round"/>` + q; };
  // ---- ears ----
  const ear = (key, far) => {
    const [ex, ey, es] = K(key); if (far && a > 24 && a < 140) return ""; const r = G.earR * es, d = far ? 1 : -1, q = bk ? -d : d, Q = ([x, y]) => P([ex + q * x * r * .74, ey + y * r], -.05); if (!far) at.ear = P([ex, ey], -.05);
    return shaded(curve([[-.6, -.5], [.02, -1.02], [.62, -.9], [.96, -.3], [.74, .4], [.3, .96], [-.26, .92], [-.6, .4]].map(Q)), C.f, mix(C.f, C.s, .7), .03, bk ? "" : fillP(curve([[-.5, -.4], [.1, -.68], [.6, -.5], [.6, .1], [.2, .5], [-.4, .6]].map(Q)), C.s, .5)) + edge(lw * .9) + (small || bk ? "" : brush([[.52, -.5], [.1, -.64], [-.18, -.2], [.12, .06], [-.05, .42]].map(Q), [.2, .9, 1, .8, .1].map((v) => v * li), C.line, .9));
  };
  const ears = ear("earF", true) + ear("ear", false);
  // ---- the hair ----
  const h = G.hair, tR = Math.atan2(h.rx * cy, h.rz * sy) / D2R, hem = (l0) => { let l = ((l0 + 540) % 360) - 180; for (const e of [tR, tR - 180]) if (Math.abs(e) < 95) { const z = 24 * sm(95, 66, Math.abs(e)), d = e - l, sg = e > 0 || (e === tR && tR > -5) ? 1 : -1; if (d * sg >= 0 && d * sg < z) l = e - sg * z; } let v = ((l + 540) % 360) - 180; if (!h.signed) v = Math.abs(v); let i = 0; while (i < h.hem.length - 2 && v > h.hem[i + 1][0]) i++; const [x0, y0] = h.hem[i], [x1, y1] = h.hem[i + 1], u = clamp((v - x0) / (x1 - x0)); return lerp(y0, y1, u * u * (3 - 2 * u)); };
  // the shell: a point by longitude and latitude (90 = the crown, a path may run over it); vol lifts it off the skull, nape draws it in below
  const latOf = (y) => Math.asin(clamp((h.yc - y) / h.ry, -.999, 1)) / D2R, volAt = (lon, lat) => { if (!h.vol || lat < -10) return 0; const v = ((lon + 540) % 360) - 180, w = sm(60, 90, lat); return lerp(h.vol(v, clamp(lat, 0, 90)), h.vol(0, 90) * .5, w); };
  const sph = (lon, lat, out = 0, np = h.nape ?? .3) => { const y0 = -h.ry * Math.sin(lat * D2R), e = 1 + out + volAt(lon, lat), c = lat >= 0 ? Math.max(0, Math.cos(lat * D2R)) ** .84 : 1 - np * clamp(y0 / .33) ** 1.7, y = h.yc + y0 * (lat > 0 ? e : 1), sw = y > .1 ? (lag * 1.5 + sway) * (y / .25) : 0, q = lon * D2R; return P3(h.rx * c * e * Math.sin(q) + sw * cy, y, h.zc + h.rz * c * e * Math.cos(q)); };
  const at3 = (th, y, out = 0, np) => sph(th, latOf(y), out, np), side = (th) => { const l0 = latOf(hem(th)); return Array.from({ length: 8 }, (_, i) => sph(th, lerp(l0, 90, i / 8))); }, R = side(tR), Lf = side(tR - 180).reverse(), top = sph(0, 90);
  const seen = (L) => { const o2 = [[]]; for (const p of L) if (p[2] > .02) o2.at(-1).push(p); else if (o2.at(-1).length) o2.push([]); return o2.sort((p, q) => q.length - p.length)[0]; };   // the longest run that looks at us
  const flowLine = (Q3, n = 9) => seen(Array.from({ length: n }, (_, i) => { const [x, y] = along(Q3, i / (n - 1)); return sph(x, y, .002); }));
  const pen = (L0, w, col, op = 1) => { if (L0.length < 3) return ""; const L = L0.length > 5 ? [0, .28, .52, .76, 1].map((u) => along(L0, u)) : L0; return brush(L, L.map((_, i) => w * k * Math.max(.08, Math.sin(Math.PI * clamp(.04 + .92 * i / (L.length - 1))) ** .7)), col, op); };
  const flows = (j, n) => {   // how the hair lies: a path [[lon, lat] ..] for strand j of n
    const u = (j + .5) / n, g = j % 2 ? 1 : -1, v = Math.floor(j / 2) / (n / 2), pt = h.part ?? 0, z = hash(j * 3.7 + 1);
    if (h.flow === "knot") return v < .72 ? [[pt + g * 3, 44 + 40 * v], [pt + g * (36 + 14 * v), 38 + 28 * v], [g * (78 + 12 * z), 24 + 34 * v], [g * (128 + 10 * z), 44 + 22 * v], [g * 165, 62]] : [[g * (100 + 200 * (v - .72)), -30 + 6 * z], [g * (120 + 170 * (v - .72)), 5], [g * (140 + 110 * (v - .72)), 40], [g * 172, 62]];
    if (h.flow === "fall") return [[g * 3, 44 + 60 * v], [g * (30 + 34 * v), 40 + 26 * v], [g * (50 + 100 * v), 12 + 10 * v], [g * (58 + 112 * v), -22], [g * (62 + 112 * v), -52]];
    if (h.flow === "low") return [[g * 2, 42 + 62 * v], [g * (40 + 20 * v), 38 + 30 * v], [g * (84 + 20 * v), 14 + 30 * v], [g * (126 + 14 * v), -8 + 16 * v], [g * 166, -24]];
    if (h.flow === "side") { if (u < .6) { const w = u / .6; return [[pt + 2, 44 + 58 * w], [pt + 34 + 10 * w, 46 + 40 * w], [pt + 74 + 26 * w, 34 + 30 * w], [pt + 108 + 36 * w, 8 + 20 * w], [pt + 122 + 60 * w, -18]]; } const w = (u - .6) / .4; return [[pt - 3, 44 + 58 * w], [pt - 16 - 40 * w, 30 + 30 * w], [pt - 32 - 72 * w, 8 + 14 * w], [pt - 48 - 82 * w, -18]]; }
    return [[-60 + 120 * u, 48], [-64 + 128 * u, 72], [(u < .5 ? -1 : 1) * (110 + 60 * Math.abs(u - .5)), 62], [(u < .5 ? -1 : 1) * (112 + 130 * Math.abs(u - .5) * .9), 20], [(u < .5 ? -1 : 1) * (112 + 130 * Math.abs(u - .5) * .9), -16]];
  };
  const shell = (from, to, n, tip) => Array.from({ length: n + 1 }, (_, i) => { const th = lerp(from, to, i / n), od = i % 2, e = Math.min(1, Math.min(i, n - i) / 2), v = hash(Math.round(((th % 360) + 360) % 360 / 9) * 3.7) - .5; return at3(th, hem(th) + e * tip * (od ? 1 + v : -.7), od ? .01 : 0); });
  const headless = o.noHair, bon = o.bonnet && !headless, hatOn = !!o.hat && !headless, HT = hatOn ? hatGeo(HATS[G.hat ?? who] ?? HATS.husband, { P3, scr, sp, k, lw, lt, rim, shaded, edge, small }, o.hatLift ?? 0) : null;
  let hairB = "", hairF = "", frD = "";
  if (!headless) {
    const n = h.tip > .03 ? 22 : 14, fr = shell(tR - 180, tR, n, h.tip), bh = shell(tR, tR + 180, 14, h.tip * .8), capD = curve([...fr, ...R, top, ...Lf], (h.long ? [] : [0, n]).concat(h.tip > .03 ? Array.from({ length: n / 2 }, (_, i) => 2 * i + 1) : [])); frD = capD;
    let ins = "", thin = ""; const N = small ? 10 : 28; for (let j = 0; j < N; j++) { const F = flows(j, N), L = flowLine(F), z = hash(j * 5.1 + 2); if (L.length < 3) continue; if (z <= .66 && k < 330) { const [p0, p1, p2] = [0, .5, 1].map((u) => along(L, u)); thin += `M${R1(p0[0])} ${R1(p0[1])}q${R1(2 * p1[0] - (p0[0] + p2[0]) / 2 - p0[0])} ${R1(2 * p1[1] - (p0[1] + p2[1]) / 2 - p0[1])} ${R1(p2[0] - p0[0])} ${R1(p2[1] - p0[1])}`; } else ins += pen(L, z > .66 ? .02 : .009, z > .66 ? C.hairS : C.hairD, z > .66 ? .75 : .8); } if (thin) ins += line(thin, .0065 * k, C.hairD, .75);
    if (!small) for (let j = 0; j < 11; j++) { const F = flows(j * 2 + (j % 2), 22).map(([x, y], i) => [x + 4, y + 2 * (i % 2)]), a0 = hash(j * 2.3) * .25, L = seen(Array.from({ length: 7 }, (_, i) => { const [x, y] = along(F, lerp(.12 + a0, .5 + a0, i / 6)); return sph(x, y, .002); })); ins += pen(L, G.wet && !o.prison ? .034 : .03, C.hairL, G.wet ? .75 : .85); }   // broad lights, the wet hair shines
    const partL = h.flow === "back" ? "" : (() => { const L = seen(Array.from({ length: 7 }, (_, i) => sph(h.part ?? 0, lerp(latOf(hem(h.part ?? 0)) - 2, h.flow === "side" ? 86 : 100, i / 6), .003))); return pen(L, .014, h.flow === "side" ? mix(C.f, C.s, .5) : C.hairD, .95); })();
    const under = `<g transform="translate(0 ${R1(-.05 * k)})">${line(curve(fr, [], false), .05 * k, C.hairS, .6)}</g>`;   // the edge turns under
    hairF = shaded(capD, C.hair, mix(C.hair, C.hairS, .85), .05, (small ? "" : under) + ins + partL) + edge(lw);
    if (h.long) hairB = `<path d="${curve([...bh, ...R.slice(0, 5), ...Lf.slice(-5)].map((p) => [p[0], p[1]]))}" fill="${mix(C.hairS, INK, .3)}" stroke="${INK}" stroke-width="${R1(lw)}" stroke-linejoin="round"/>`;
    // the knot, its own ball
    if (h.at && !bon) {
      const c = P3(...h.at), [rx, ry] = h.r, w = lerp(rx, Math.min(rx, .16), Math.abs(sy)), mess = who === "girl" || G.hairName === "knot", T = (x, y) => { const q = [c[0] + (x * w * cr - y * ry * sr) * k, c[1] + (x * w * sr + y * ry * cr) * k]; return q; };
      const D = curve(Array.from({ length: 14 }, (_, i) => { const q = i / 14 * Math.PI * 2, r = 1 + (mess ? .07 * Math.sin(q * 3 + 1) + .04 * Math.sin(q * 5 + seed) : 0); return T(Math.cos(q) * r, Math.sin(q) * r); }));
      let g = ""; for (const [r, q0, q1, ww, col, op] of [[.78, 150, 20, .012, C.hairD, .9], [.55, -20, -170, .012, C.hairD, .9], [.32, 190, -30, .01, C.hairD, .85], [.86, -40, -160, .026, C.hairL, .8], [.62, 160, 60, .03, C.hairS, .8], [.44, -60, -150, .02, C.hairL, .7], [.9, 100, 20, .03, C.hairS, .7]]) g += brush(Array.from({ length: 5 }, (_, i) => { const q = lerp(q0, q1, i / 4) * D2R; return T(Math.cos(q) * r, Math.sin(q) * r); }), [.1, .8, 1, .7, .1].map((v) => v * ww * k), col, op);
      const ball = shaded(D, C.hair, C.hairS, .035, small ? "" : g) + edge(lw * .95); if (c[2] > -.02) hairF += ball; else hairB = ball + hairB; at.top = T(0, -1);
    }
    // loose hair: thin ends that stand off, and one lock before each ear
    if (!small && !hatOn && !bon) {
      const W = { mother: G.hairName === "neat" ? [] : [[62, 22, 82, 14, 96, 2, .1], [-60, 26, -80, 20, -97, 9, .1], [150, 70, 60, 74, 40, 62, .28], [-150, 66, -70, 74, -48, 66, .26], [170, 62, 120, 66, 100, 60, .3]], girl: [[150, 66, 80, 70, 60, 60, .3], [-150, 66, -80, 72, -56, 64, .3]] }[who] ?? [];
      for (const [l0, b0, l1, b1, l2, b2, r] of W) { const L = [sph(l0, b0, .0), sph(l1 + lag * 60, b1, r * .8), sph(l2 + (lag + sway) * 90, b2, r)]; if (L[2][2] > -.25) hairF += brush(L, [.9, 1, .25].map((v) => v * .011 * k), mix(C.hairS, INK, .5)); }
      const lock = (l, y0, y1, w, bow) => { const L = [at3(l, y0, .0, .3), at3(l + bow * .6, lerp(y0, y1, .4), .05, .3), at3(l + bow, lerp(y0, y1, .75), .06, .3), at3(l + bow * .3 + lag * 50, y1, .0, .3)]; return L[1][2] < 0 ? "" : brush(L, [.03, w, w * .8, .004].map((v) => v * k + lw * 1.5), INK) + brush(L, [.028, w, w * .8, .002].map((v) => v * k), C.hair) + brush(L.slice(0, 3), [.004, w * .4, .003].map((v) => v * k), C.hairL, .8); };
      if (who === "girl") hairF += lock(-64, -.02, .27, .034, -9) + lock(64, -.02, .25, .034, 9); else if (who === "mother" && G.hairName !== "neat") hairF += lock(-66, .02, .3, .03, -8) + lock(68, .03, .26, .026, 9) + (G.hairName === "plait" ? lock(-40, -.1, .12, .026, -6) + lock(30, -.18, -.02, .022, 7) : "");
    }
  }
  at.crown = top; at.top ??= top;
  // ---- the bonnet: a lathe round the axis of her look; what turns away from us is its dark lining, behind the head
  let bonB = "", bonF = "", ribbon = "";
  if (bon) {
    const RG = [[.27, .6, -.05, 1], [.17, .56, -.05, 1], [.06, .53, -.05, .98], [-.08, .525, -.05, .97], [-.26, .5, -.04, .96], [-.42, .4, -.02, .96], [-.52, .24, .0, 1], [-.56, .05, .01, 1]], NN = 24, F0 = -138, ring = RG.map(([z, r, yo, sq]) => Array.from({ length: NN + 1 }, (_, i) => { const q = lerp(F0, -F0, i / NN) * D2R; return P3(r * .94 * Math.sin(q), yo - r * sq * Math.cos(q) * (z > .1 ? .98 : 1), z + .06 * Math.cos(q) * (z > 0 ? 1 : 0)); })), fro = [], bac = [];
    for (let i = 0; i < RG.length - 1; i++) { let run = null, sg = 0; const flush = (j) => { if (run === null) return; const d = [...ring[i].slice(run, j + 1), ...ring[i + 1].slice(run, j + 1).reverse()]; (sg > 0 ? fro : bac).push(polyD(d)); }; for (let j = 0; j < NN; j++) { const [p, q, r] = [ring[i][j], ring[i][j + 1], ring[i + 1][j]], c = -Math.sign((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0])) || 1; if (c !== sg) { flush(j); run = j; sg = c; } } flush(NN); }
    const surf = (L, f, d, inn) => { if (!L.length) return ""; const id = uid("b"), D = L.join(""); return `<defs><path id="${id}" d="${D}"/></defs><use href="#${id}" fill="${INK}" stroke="${INK}" stroke-width="${R1(lw * 2)}" stroke-linejoin="round"/><use href="#${id}" fill="${d}"/><clipPath id="${id}c"><use href="#${id}"/></clipPath><g clip-path="url(#${id}c)"><use href="#${id}" x="${R1(.05 * k * lt)}" y="${R1(-.03 * k)}" fill="${f}"/>${inn}</g>`; };
    const arcs = (i, w, col, op) => { const L = seen(ring[i].map((p) => [p[0], p[1], 1])); return brush(L.filter((_, j) => j % 2 === 0), Array(13).fill(w * k), col, op); };
    let pl = ""; for (let j = 2; j < NN - 1; j += 2) pl += brush([ring[2][j], ring[3][j], ring[4][j], ring[5][j]].map((p) => [p[0], p[1]]), [.004, .012, .01, .003].map((v) => v * k), M.blackS, .9) + (j % 4 === 0 ? brush([ring[3][j], ring[4][j], ring[5][j]].map((p) => [p[0] + .02 * k, p[1]]), [.003, .014, .003].map((v) => v * k), M.blackL, .8) : "");
    bonB = surf(bac, M.blackS, mix(M.blackS, INK, .5), ""); bonF = surf(fro, M.black, M.blackS, arcs(2, .02, INK, 1) + arcs(1, .012, M.blackL, .8) + pl);
    if (!bk) { const e = [P3(-.37, .27, .16), P3(-.27, .44, .2), P3(-.05, .53 + jaw, .22)], f = [P3(.37, .27, .16), P3(.27, .44, .2), P3(.05, .53 + jaw, .22)], kn = P3(0, .55 + jaw, .24), T = (x, y) => [kn[0] + (x * cr - y * sr) * k, kn[1] + (x * sr + y * cr) * k], w = lerp(1, .6, Math.abs(sy)), band = (L) => (L[0][2] < -.05 ? "" : brush(L, [.04, .042, .036].map((v) => v * k + lw * 1.4), INK) + brush(L, [.04, .042, .036].map((v) => v * k), M.black) + brush(L.map(([x, y]) => [x, y - .006 * k]), [.002, .011, .002].map((v) => v * k), M.blackL, .9)); ribbon = band(e) + band(f) + [[[0, 0], [-.05 * w, .1], [-.09 * w, .2], [-.03 * w, .19], [.01, .06]], [[0, 0], [.06 * w, .09], [.08 * w, .18], [.12 * w, .16], [.04, .02]], [[0, 0], [-.09 * w, -.055], [-.17 * w, -.03], [-.16 * w, .05], [-.06 * w, .04]], [[0, 0], [.09 * w, -.05], [.17 * w, -.02], [.15 * w, .055], [.06 * w, .04]]].map((q) => inked(curve(q.map((p) => T(...p)), [0]), M.black, M.blackS, .02, "", lw * .75)).join("") + inked(curve([T(-.035, -.035), T(.035, -.035), T(.04, .035), T(-.04, .035)]), M.blackL, M.black, .015, "", lw * .7); }
  }
  // ---- the face ----
  let f = "", must = ""; const eyeAt = {}, op = 1 - sm(52, 80, a);
  if (showSkin) {
    let ins = frD ? `<g transform="translate(${R1(-.018 * k * lt)} ${R1(.036 * k)})">${fillP(frD, C.s, .7)}</g>` : ""; if (HT?.shade) ins += fillP(HT.shade, C.s, .85);
    for (const [b, w] of [[-1, 1], [1, 1 - sm(20, 55, a)]]) { if (a > 112 || w < .05) continue; const [bx, by, br] = b < 0 ? keyed([...G.blushAt, [.38, .1, .06], [.38, .1, .05]], a) : keyed([[-G.blushAt[0][0], G.blushAt[0][1], G.blushAt[0][2]], [G.blushAt[2][0] + .16, G.blushAt[1][1], .05], [.5, .1, .03], [.5, .1, .02], [.5, .1, .02]], a), [px, py] = Pf([bx, by - .02 * X.cheek]); ins += oval(px, py, br * k * (b > 0 ? .5 + .5 * front : 1), br * .72 * k, C.blush, clamp(X.bl) * w * .5); }
    if (!small && !bk) { const L = [2, 3, 4, 5, 6].map((i) => { const j = lt * s > 0 ? i : [14, 14, 13, 13, 12][i - 2], d = lt * s > 0 ? -.034 : .034; return P([sk[j][0] + d, lerp(sk[2][1], sk[6][1], (i - 2) / 4)], .12); }); ins += brush(L, [.002, .013, .017, .011, .002].map((v) => v * k), C.l, .8); }
    const hollow = o.prison ? .75 : 0; if (hollow && a < 112) for (const [q, w] of [[-1, 1], [1, 1 - sm(25, 50, a)]]) { if (w < .05) continue; const c = q < 0 ? keyed([[-.215, .24], [-.03, .25], [.19, .24], [.3, .2], [.3, .2]], a) : keyed([[.215, .24], [.315, .24], [.4, .24], [.4, .2], [.4, .2]], a), d = (x, y) => Pf([c[0] + q * x, c[1] + y]); ins += fillP(curve([d(.07, -.12), d(.015, -.02), d(-.05, .06), d(-.035, .1), d(.03, .1), d(.075, .02)], [0, 2]), C.s, hollow * w); }
    for (const [key, sd] of [["eyeN", -1], ["eyeF", 1]]) { const e = K(key); eyeAt[key] = Pf(e); if (key === "eyeN" ? a > 112 : a > 60) continue; const q = (u, v) => Pf([e[0] - sd * u * e[2], e[1] + v]), hh = e[3];   // the socket: a cut shadow between brow and nose, bags under tired eyes
      if (G.age >= .1) ins += fillP(curve([q(.6, -.08), q(.46, -.03), q(.52, .02), q(.76, .02), q(.76, -.08)], [0, 2]), C.s, .55); const bag = G.age < .1 ? 0 : clamp(G.age * .6 + hollow * .7 + X.shut * .1); ins += fillP(curve([q(-.44, hh * .52), q(-.1, hh * .78), q(.4, hh * .6), q(.32, hh * .6 + .034), q(-.06, hh * .78 + .04), q(-.42, hh * .52 + .018)], [0, 2]), C.s, bag); }
    const nb = K("nose"); if (!bk) ins += `<g transform="translate(${R1(-.03 * k * lt)} ${R1(.03 * k)})">${fillP(curve(nb.map(Pf)), C.s, G.age < .1 ? .3 : .62)}</g>`;
    if (!bk && !small && G.age >= .1) ins += fillP(curve([[-.5, .012], [0, .02], [.5, .012], [.3, .05], [-.3, .05]].map(([u, v]) => { const m = K("mouth"); return Pf([m[0] + u * (u < 0 ? m[2] : m[3]) * 1.3, m[1] + v + .034 + jaw * .7]); })), C.s, .45);   // under the lower lip
    if (o.prison && a < 112) ins += fillP(curve([...[5, 6, 7, 8, 9, 10, 11, 12, 13].map((i) => skP[i]), ...[[-.2, .2], [-.12, .26], [0, .235], [.12, .26]].map(([x, y]) => { const m = K("mouth"); return Pf([m[0] + x, y]); })]), mix(C.s, C.hairS, .5), .42);
    f = shaded(skD, C.f, mix(C.f, C.s, .82), .058, ins);
    const out = (op > .5 ? [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13] : [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]).map((i) => skP[i]); f += line(curve(out, [], false), lw) + (op <= .5 ? brush([skP[11], L2(skP[11], skP[12], .6), skP[12]], [lw, lw * .7, .4], INK) : "");
    if (!bk) {
      const q = { Pf, P3, k, C, li, lw, small, look: [clamp((o.look?.[0] ?? 0) * s * cr + (o.look?.[1] ?? 0) * sr * s + X.lx * s, -1.15, 1.15), clamp((o.look?.[1] ?? 0) * cr - (o.look?.[0] ?? 0) * sr + X.ly, -1.1, 1.1)], blink: Math.max(clamp(o.blink ?? 0), X.shut), s, lt, a, who, t }; let g = "", br = "";
      for (const [key, sd] of [["eyeN", -1], ["eyeF", 1]]) { if (key === "eyeF" && a > 60) continue; g += eye(K(key), sd, G, X, q); br += brow(K(key), sd, G, X, q); }
      g += wrinkles(X, q, K, a, G);
      if (who === "girl") for (let i = 0; i < 19; i++) { const sd = i % 2 ? 1 : -1, r = i >> 1, lon = i === 18 ? 0 : sd * (9 + 6 * (r % 5) + 4 * hash(i)), y = .13 + .03 * (r % 3) + .014 * hash(i * 3), p = P3(.43 * Math.sin(lon * D2R) * .86, y, .43 * Math.cos(lon * D2R)); if (p[2] > .16) g += oval(p[0], p[1], .0075 * k, .0065 * k, M.freck, .85); }
      if (o.prison && !small) { let d = ""; for (let i = 0; i < 74; i++) { const u = (i % 25) / 24, lon = lerp(-72, 72, u) + 5 * hash(i), y = .3 + .062 * Math.floor(i / 25) + .05 * Math.cos((u - .5) * 3) - .05 + .04 * (hash(i * 2.7) - .5) + jaw * .7, p = P3(.3 * Math.sin(lon * D2R), y, .37 * Math.cos(lon * D2R)); if (p[2] > .06) d += `M${R1(p[0])} ${R1(p[1])}l${R1(.004 * k)} ${R1(.013 * k)}`; } g += `<path d="${d}" stroke="${C.hairS}" stroke-width="${R1(li * .65)}" stroke-linecap="round" opacity=".8"/>`; }
      const nz = noseArt(nb, q, G), mt = mouth(K("mouth"), X, talk, q, G); at.nose = Pf(nb[4]); must = mt.must; f += clip(skD, g + (a < 58 ? mt.svg : "")) + (a < 58 ? "" : mt.svg) + mt.must + nz + br;
      const tv = o.tear ?? 0, wet = Math.max(X.wet, clamp(tv * 3)); if (wet > .05 && !small) for (const [key, sd] of [["eyeN", -1], ["eyeF", 1]]) if (key === "eyeN" || a < 55) f += wetLid(K(key), sd, wet * (1 - .7 * clamp(q.blink)), X, q, G); if (tv > .3 && tv < 1.001) for (const [key, sd] of [["eyeN", -1], ["eyeF", 1]]) if (key === "eyeN" || (o.tearSide === "both" && a < 50)) f += tearOf(K(key), sd, tv, Pf, k, C);
    }
  }
  // ---- flowers in the bride's hair ----
  let wrB = "", wrF = ""; if (o.wreath && !headless) for (let i = 0; i < 14; i++) { const th = i * 360 / 14 + 6, p = sph(th, 33 + 5 * Math.sin(i * 2.3), .06), w = (.056 + .014 * hash(i)) * k, sx = Math.max(.45, Math.min(1, .55 + Math.abs(p[2]) * 1.4)), fl = Array.from({ length: 5 }, (_, j) => { const q = (j * 72 + i * 31) * D2R; return [p[0] + Math.cos(q) * w * .62 * sx, p[1] + Math.sin(q) * w * .62]; }), lf = [[-1, .5], [1, -.3]].map(([g, v]) => brush([[p[0], p[1]], [p[0] + g * w * .9, p[1] + v * w], [p[0] + g * w * 1.6, p[1] + v * w * 1.7]], [.01, .03, .004].map((v2) => v2 * k), M.apronL)).join(""), sv = lf + `<path d="${fl.map(([x, y]) => `M${R1(x - w * .46 * sx)} ${R1(y)}a${R1(w * .46 * sx)} ${R1(w * .46)} 0 1 0 ${R1(w * .92 * sx)} 0a${R1(w * .46 * sx)} ${R1(w * .46)} 0 1 0 ${R1(-w * .92 * sx)} 0`).join("")}" fill="${M.flower}" paint-order="stroke" stroke="${mix(M.brideS, INK, .45)}" stroke-width="${R1(li * 2)}"/>` + oval(p[0], p[1], w * .26 * sx, w * .26, M.wood); if (p[2] > -.02) wrF += sv; else wrB += sv; }
  const [mx, my] = K("mouth"); Object.assign(at, { chin: skP[10], mouth: Pf([mx, my]), neckTop: P(K("neck"), -.02), throat: P([K("neck")[0], .66], 0) }); at.ear ??= P(K("ear").slice(0, 2)); at.nose ??= at.mouth;
  at.eyeL = (s > 0 ? eyeAt.eyeN : eyeAt.eyeF) ?? P([0, 0]); at.eyeR = (s > 0 ? eyeAt.eyeF : eyeAt.eyeN) ?? P([0, 0]); if (HT) Object.assign(at, HT.at);
  logHead({ owner: o.owner ?? who, head: [o.x, o.y], rot: roll, headH: k, headW: .84 * k, jaw: at.neckTop, neckTop: at.neckTop, neckBase: P([K("neck")[0], K("neck")[1] + .4], -.05), k: 1, view: a < 60 ? "front" : a < 110 ? "side" : "back", hidden: true });
  // the nape: skin between hair and collar, seen from the side; from the front it lies behind the jaw
  const nw = { mother: .15, husband: .125, sheriff: .19, girl: .11 }[who] ?? .14, nE = (g, L) => L.map(([y, z, w]) => { const p = P3(0, y, z); return [p[0] + g * w * nw * k * cr, p[1] + g * w * nw * k * sr]; }), nL = [[-.02, -.17, 1.15], [.14, -.14, 1.02], [.3, -.1, .94], [.42, -.09, .98]], nA = nE(-1, nL), nB = nE(1, nL), nape = fillP(curve([...nA, ...nB.slice().reverse()], [0, 3, 4, 7]), mix(C.f, C.s, .6)) + line(curve(nA, [], false) + curve(nB, [], false), lw);
  const over = G.earOver ? hairF + ears : ears + hairF, body = bk ? hairB + nape + f + (G.earOver ? hairF + ears : ears + hairF) : G.earOver ? hairB + nape + f + over : hairB + nape + ears + f + hairF, veil = G.veil ? headscarf(G, { P3, k, lw, inked, M, bk, a, s, li, seen, jaw }) : { b: "", f: "" };
  return { back: "", front: bonB + veil.b + (HT?.b ?? "") + wrB + (HT?.clip ? clip(HT.clip, body) : body) + (HT?.f ?? "") + wrF + veil.f + ribbon + bonF, at };
}
// ---------- the eye ----------
const lidOf = ([cx, cy, w, h, pr], side, X, B) => { const up = h * .56 * X.open + h * .04, lo = h * .44 * (1 - X.low), base = (u) => -.012 * u, ha = X.hap, dip = Math.max(h, .08), c = (u, v) => [cx + side * u * w, cy + v], close = (u) => base(u) + lerp(dip * .3, -dip * .4, ha) * (1 - 4 * u * u) + ha * dip * .2; return { up, lo, base, c, close, hh: h }; };
function eye(e, side, G, X, q) {
  const { Pf, k, C, li, small } = q, [cx, cy, w, h, pr] = e, B = clamp(q.blink), { up, lo, base, c, close } = lidOf(e, side, X, B), yg = G.age < .1, round = clamp((X.open - 1.1) * 1.6);
  const U = [[-.5 + .06 * pr, 0], [-.36, -.62 - pr * .25 - .12 * round], [-.1, -.98], [.16, -.95 - .04 * round], [.36, -.55 - .15 * round], [.5, 0]], L = [[.5, 0], [.3, .62 + .15 * round], [.02, .98], [-.28, .82 + pr * .1], [-.5 + .06 * pr, 0]];
  const Up = U.map(([u, v]) => c(u, lerp(base(u) + v * up, close(u), B))), Lo = L.map(([u, v]) => c(u, lerp(base(u) + v * lo, close(u), B * (X.hap ? 1 : .85)))); let s = "";
  if (B < .97) {
    const D = curve(Up.concat(Lo.slice(1, -1)).map(Pf), [0, 5]); let i0 = fillP(D, C.white) + fillP(curve(Up.concat(U.slice().reverse().map(([u, v]) => c(u, base(u) + v * up * .56))).map(Pf), [0, 5, 6, 11]), C.whiteS, .75);
    const ir = G.irisR * X.iris, ix = cx + q.look[0] * (w * .5 - ir * .55) * .92 + (pr > .5 ? .012 : 0), iy = cy - h * .05 + q.look[1] * h * .32, sq = lerp(1, .58, pr), [x, y] = Pf([ix, iy]);
    i0 += oval(x, y, ir * k * sq, ir * 1.04 * k, INK) + oval(x, y + ir * .08 * k, ir * .78 * k * sq, ir * .78 * k, C.iris) + oval(x, y, ir * .5 * k * sq, ir * .52 * k, E.mouth) + oval(x + ir * .34 * k * q.lt * sq, y - ir * .38 * k, .28 * ir * k * sq, .28 * ir * k, E.glint) + (small ? "" : oval(x - ir * .38 * k * q.lt * sq, y + ir * .42 * k, .15 * ir * k, .15 * ir * k, E.glint, .7)); s += clip(D, i0);
  }
  if (!small) s += brush(Lo.map(Pf), [.3, .8, .9, .7, .3].map((v) => v * li * (B > .9 ? .15 : 1)), C.line);
  const W = G.lash * k * (1 + .2 * B), e5 = Up[5], wing = yg ? .6 : .54; s += brush([...Up.slice(0, 5), [e5[0], e5[1] - .003], c(wing, e5[1] - cy - (yg ? .012 : .0) + .01 * B)].map(Pf), [.14, .7, .95, 1, .95, .7, .08].map((v) => v * W), INK);
  if (yg && !small) for (const [u, dy] of [[.42, -.034], [.52, -.022]]) { const p = c(u, lerp(base(u) - up * .4, close(u), B)); s += brush([Pf(p), Pf([p[0] + side * .032, p[1] + dy * (1 - 1.7 * B)])], [.012 * k, .002 * k], INK); }
  if (!small && !yg && B < .8) s += brush(U.slice(0, 6).map(([u, v]) => Pf(c(u * 1.02, base(u) + v * up * (1 - .4 * B) - .017 - .006 * G.age))), [.1, .7, 1, 1, .8, .1].map((v) => v * li * .85), C.line, .85);
  if (!small && yg && B < .6) s += brush(U.slice(1, 5).map(([u, v]) => Pf(c(u, base(u) + v * up - .02))), [.1, .8, .8, .1].map((v) => v * li * .7), C.line, .7);
  return s;
}
function wetLid(e, side, v, X, q) { const { Pf, k } = q, { lo, base, c } = lidOf(e, side, X, 0), L = [-.36, -.14, .1, .32].map((u) => Pf(c(u, base(u) + lo * (1 - 3.6 * u * u) * .98 - .004))); return brush(L, [.002, .013, .015, .003].map((w) => w * k * v), E.tear, .95) + (v > .5 ? ((p) => oval(p[0], p[1], .008 * k, .008 * k, E.glint, v))(Pf(c(.2, base(.2) + lo * .8))) : ""); }
function brow([cx, cy, w], side, G, X, q) {
  const { Pf, k, C, lw } = q, b = G.brow, f = w / G.eyeN[0][2], up = X.open > 1 ? (X.open - 1) * .05 : 0, sk = X.sk * (side < 0 ? .024 : -.008) + X.cheek * .004, p = ([x, y], l, kn = 0) => Pf([cx - side * (x + kn * .02 * X.kn) * f, cy + G.browY + y - l - sk - up + (X.shut - X.hap * X.shut) * .01 + .008 * X.kn * kn]);
  const o = p(b.o, X.bo * 1.15), m = p(b.m, X.ba + (X.bi + X.bo) * .4), i = p(b.i, X.bi * 1.15, 1), om = p([(b.o[0] + b.m[0]) / 2, (b.o[1] + b.m[1]) / 2 - .01], X.bo * .75 + X.ba * .7), mi = p([(b.m[0] + b.i[0]) / 2, (b.m[1] + b.i[1]) / 2 - .004], X.bi * .75 + X.ba * .6, .5), L = [o, om, m, mi, i], W = [.14, .72, 1, 1, .62].map((v) => v * b.w * k);
  if (G.tone === "H" || G.tone === "G" || G.tone === "B") return brush(L, W, G.tone === "H" ? mix(C.hairS, C.hair, .3) : C.hairD);
  let s = brush(L, W.map((v) => v + lw * 1.25), mix(C.hairD, INK, .5)) + brush(L, W, C.hair); if (q.small) return s;
  for (let j = 0; j < 6; j++) { const u = .12 + .14 * j, A = along(L, u), B = along(L, u + .1), w2 = b.w * k; s += brush([[A[0], A[1] + w2 * .3], [B[0], B[1] - w2 * .3]], [.007 * k, .003 * k], j % 2 ? C.hairL : C.hairS, .95); }
  return s;
}
// the lines of a life: they are always there on the mother and the sheriff, and deepen with what they feel
function wrinkles(X, q, K, a, G) {
  const { Pf, C, li, small } = q, A = G.age; if (small || A < .1) return "";   // the girl is nineteen: not one line beside eyes, nose or mouth, in no expression
  const l = (P, w, op = .9) => (w < .06 ? "" : brush(P.map(Pf), P.map((_, i) => (i === 0 || i === P.length - 1 ? .12 : 1) * li * Math.min(1.35, w)), C.line, op)); let s = "";
  const mx = keyed([0, .21, .36, .36, .36], a), fr = clamp(A * .55 + (X.bi + X.ba * .5) * 14 * (.3 + A), 0, 1.3), w = lerp(1, .5, sm(20, 80, a)), up = clamp((X.bi + X.ba) * .3, 0, .02);
  for (const [y, z, d] of A > .5 ? [[-.165, .12, 1], [-.205, .1, .8], [-.24, .07, .55]] : [[-.2, .1, .7]]) if (fr > .1) s += l([[mx - z * w, y + .008 - up], [mx - z * .3 * w, y - .005 - up * 1.6], [mx + z * .4 * w, y - .003 - up * 1.5], [mx + z * w, y + .01 - up]], .95 * fr * d);
  if (X.kn > .1) for (const g of [-1, 1]) s += l([[mx + g * .026, -.12 + G.browY + .1], [mx + g * .017, -.085 + G.browY + .1], [mx + g * .026, -.045 + G.browY + .1]], X.kn * (.5 + A));
  for (const [key, side] of [["eyeN", -1], ["eyeF", 1]]) { if (key === "eyeF" && a > 45) continue; const [cx, cy, wd, h] = K(key), c = clamp(X.cheek * .8 + A * .75 + X.shut * .15, 0, 1.2);
    for (const [y0, dy, z] of [[-.006, -.022, .26], [.014, .008, .3], [.032, .036, .24]]) s += l([[cx + side * wd * .64, cy + y0], [cx + side * wd * (.64 + z * .5), cy + y0 + dy * .4], [cx + side * wd * (.64 + z), cy + y0 + dy]], .75 * c * (A > .1 || X.cheek > .3 ? 1 : 0));
    if (A > .5) { const y = cy + h * .5; s += l([[cx - side * wd * .44, y + .018], [cx - side * wd * .1, y + .048], [cx + side * wd * .3, y + .036]], .95) + l([[cx - side * wd * .3, y + .055], [cx - side * wd * .02, y + .07], [cx + side * wd * .22, y + .06]], .5); } }
  const m = K("mouth"), n = K("nose"), c = clamp(A * .9 + X.cheek * .6 + Math.max(0, X.ms - .3) * .5 + Math.max(0, -X.ms) * .15, 0, 1.3), top = n[3][1] - .035; if (c > .12) for (const g of [-1, 1]) { if (g > 0 && a > 40) continue; const wn = g < 0 ? m[2] : m[3], x0 = (g < 0 ? n[2][0] : n[6][0]) + g * .02; s += l([[x0, top], [m[0] + g * wn * (1.22 + .3 * X.cheek), lerp(top, m[1], .5)], [m[0] + g * wn * (1.42 + .35 * X.cheek), m[1] - .004 + .02 * A]], c); if (A > .9 && G.id !== "sheriff") s += l([[m[0] + g * wn * (1.22 + .12 * X.ms), m[1] + .028], [m[0] + g * wn * 1.28, m[1] + .055], [m[0] + g * wn * 1.2, m[1] + .085]], .8) + l([[m[0] + g * wn * 2.0, m[1] - .11], [m[0] + g * wn * 2.12, m[1] - .06], [m[0] + g * wn * 2.05, m[1] - .01]], .5); }
  if (A > .5) s += l([[m[0] - m[2] * .5, .435], [m[0], .425], [m[0] + m[3] * .5, .435]], .5);
  return s;
}
// the nose: no drawn outline from the front, only the plane, the tip, the wings and ONE long edge on the side of the shadow; from the side it is part of the profile
function noseArt(p, q, G) {
  const { Pf, k, C, lw, li, lt, a, s } = q, Q = p.map(Pf), D = curve(Q, [0, 8]), id = uid("n"), [tx, ty] = L2(Q[4], L2(Q[2], Q[6], .5), .7), r = Math.hypot(Q[6][0] - Q[2][0], Q[6][1] - Q[2][1]) / 2, sh = -lt * s, turn = sm(8, 36, a), fr = 1 - sm(4, 34, a), yg = G.age < .1;
  let g = fillP(D, C.f, .55 + .45 * turn) + fillP(curve([L2(Q[2], Q[3], .2), Q[3], Q[4], Q[5], L2(Q[6], Q[5], .2), [Q[5][0], Q[5][1] - .02 * k], [Q[4][0], Q[4][1] - .034 * k], [Q[3][0], Q[3][1] - .02 * k]], [0, 4]), mix(C.s, C.blush, .25), .8);
  if (G.id === "sheriff" || G.id === "mother" || G.red) g += oval(tx, ty, r * .95, r * .7, C.blush, G.id === "sheriff" ? .5 : .3);
  const i0 = sh > 0 ? 8 : 0, i1 = sh > 0 ? 7 : 1, i2 = sh > 0 ? 6 : 2; g += yg ? "" : fillP(curve([Q[i0], Q[i1], Q[i2], L2(Q[i2], Q[4], .5), L2(Q[i1], Q[sh > 0 ? 1 : 7], .35)], [0]), C.s, .55 * (sh > 0 ? 1 : fr));
  let o = `<clipPath id="${id}"><path d="${D}"/></clipPath><g clip-path="url(#${id})">${g}</g>` + oval(tx + lt * r * .22, ty - r * .22, r * .2, r * (yg ? .2 : .3), C.l, yg ? .6 : .85); if (!yg && !q.small) o += brush([along(Q, .5), [0, 0]].length ? [L2(Q[1], Q[7], .5 + .2 * lt * s), L2(L2(Q[1], Q[7], .5 + .2 * lt * s), [tx + lt * r * .2, ty - r * .5], .55), [tx + lt * r * .22, ty - r * .5]] : [], [.002, .012, .003].map((v) => v * k), C.l, .8 * fr + .3);
  const N = 32, one = [0, 0, .55, 1, .85, 1, .55, 0, 0], ridge = Array(9).fill(0); if (!yg) { ridge[i0] = .35; ridge[i1] = .85; ridge[i2] = .9; } const far = [0, 0, .5, 1, .9, 1, 1, 1, .85], wd = one.map((v, i) => Math.max(v * (1 - turn), ridge[i] * fr, far[i] * turn)), base = lerp(yg ? .52 : .58, 1, sm(34, 80, a));
  const L = Array.from({ length: N + 1 }, (_, i) => along(Q, i / N)), W = L.map((_, i) => { const x = i / N * 8, j = Math.min(7, Math.floor(x)); return lerp(wd[j], wd[j + 1], x - j) * lw * base; }), col = mix(C.line, INK, yg ? .35 : .7); let run = []; for (let i = 0; i <= N; i++) { if (W[i] > .28) run.push(i); if ((W[i] <= .28 || i === N) && run.length) { if (run.length > 1) { const m = Math.min(run.length, Math.max(4, Math.round(run.length * .42))), J = Array.from({ length: m }, (_, i) => run[Math.round(i * (run.length - 1) / (m - 1))]); o += brush(J.map((j) => L[j]), J.map((j) => W[j]), col); } run = []; } }
  void li; return o;
}
function mouth([cx, cy, wn, wf], X, talk, q, G) {
  const { Pf, k, C, li, lw, a, small, t } = q, who = G.id, st = G.must, prof = sm(58, 85, a), mo = X.mo * (1 - .3 * talk * (X.lau ? 1 : .4)) + talk * .066, wide = X.mw * (1 - talk * .08), N = 11, up = [], lo = [], share = lerp(.42 + .1 * X.mr, .06, X.lau), bow = X.ms * .036 * (1 - .35 * prof), W = (u) => (u < 0 ? wn : wf) * wide * (1 - X.mr * .3 * clamp(mo * 12)), y0 = cy + X.my - X.lau * .024;
  for (let i = 0; i < N; i++) { const u = i / (N - 1) * 2 - 1, x = cx + u * W(u), b = y0 + bow * (1 - 2 * u * u) - X.sk * .015 * (u < 0 ? -u : -u * .4), f = Math.max(0, 1 - Math.abs(u) ** lerp(2, 2.8, X.lau)) ** .55; up.push([x, b - f * mo * share]); lo.push([x - prof * mo * .22 * f, b + f * mo * (1 - share) * (1 + .12 * X.lau)]); }
  const lipC = mix(C.lip, C.f, G.age > .5 ? .6 : who === "girl" ? .3 : .5), mid = (N - 1) / 2; let s = "";
  if (mo > .004) {
    const D = curve([...up, ...lo.slice(1, -1).reverse()].map(Pf), X.mr > .55 ? [] : [0, N - 1]), th = Math.min(.04, mo * .32) * clamp(X.te), ty = Math.max(...lo.map((p) => p[1]));
    if (mo > .014) { const w = .022; s += fillP(curve([...lo.slice(1, -1).map(([x, y]) => [x, y - .006]), ...lo.slice(1, -1).reverse().map(([x, y], i) => [x, y + w * (1 - ((i - 4) / 5) ** 2)])].map(Pf), [0, 8, 9, 17]), lipC); }
    let i0 = ""; if (mo > .02) { const [tx, tty] = Pf([cx + (wf - wn) * .25 * wide - prof * .03, ty - mo * .05]); i0 += oval(tx, tty, (wn + wf) * .4 * wide * k, mo * .34 * k, C.tongue) + (small ? "" : oval(tx, tty + mo * .08 * k, (wn + wf) * .22 * wide * k, mo * .15 * k, mix(C.tongue, C.l, .3), .6)); if (th > .003) i0 += fillP(curve([...up, ...up.slice().reverse().map(([x, y], i) => [x, y + th * (1 - .35 * ((i - mid) / mid) ** 2)])].map(Pf), [0, N - 1, N, 2 * N - 1]), C.white); }
    s += fillP(D, E.mouth) + clip(D, i0) + line(D, li * 1.35);
  } else {
    if (who === "girl") s += fillP(curve([[-.7, .004], [0, .008], [.7, .004], [.4, .032], [0, .04], [-.4, .032]].map(([u, d]) => Pf([cx + u * W(u), y0 + bow * (1 - 2 * u * u) + d])), [0, 2]), lipC, .8);
    s += brush(up.map(Pf), [.15, .55, .85, .95, 1, 1, 1, .95, .85, .55, .15].map((v) => v * .0155 * k * (1 + .2 * X.press)), mix(INK, C.lip, .15));
    if (!small && G.age >= .1) { for (const g of [-1, 1]) { const e = g < 0 ? up[0] : up[N - 1], z = Math.max(X.press, Math.abs(X.ms) * .6); if (g > 0 && a > 60 || z < .1) continue; s += brush([[e[0] + g * .01, e[1] - .02], [e[0] + g * .019, e[1] + .002], [e[0] + g * .008, e[1] + .022]].map(Pf), [.1, 1.1, .1].map((v) => v * li * z), C.line); } s += brush([[-.45, .042], [0, .05], [.45, .042]].map(([u, d]) => Pf([cx + u * W(u), y0 + d])), [.1, 1, .1].map((v) => v * .012 * k), C.s, .9); }
  }
  // ---- the moustaches ride on the upper lip ----
  let mu = ""; const lift = mo * share * .7 + X.lau * X.lau * .008, wob = talk * .01 * Math.sin(t * 17);
  if (st === "neat") {   // small, black, brushed outward from the middle, its ends turned up a hair
    const yM = cy - .062 - lift, one = (g) => { const wd = g < 0 ? wn : wf * 1.06, dn = -X.ms * .02 - X.cheek * .018 + wob * g, L = [[.0, .006], [.34, -.012], [.8, -.006], [1.24, .016], [1.62, .014]].map(([u, v], i) => Pf([cx + g * u * wd * (1 + .08 * (X.mw - 1)), yM + v + dn * (i / 4) ** 1.5])), w = [.022, .05, .052, .034, .004].map((v) => v * k * (.2 + .8 * sm(.01, .055, wd))); return brush(L, w.map((v) => v + lw * .5), INK) + brush(L, w, C.hair) + (small ? "" : brush(L.slice(0, 4).map(([x, y]) => [x, y - .009 * k]), [.002, .01, .009, .002].map((v) => v * k), C.hairL, .9)); };
    mu = one(1) + one(-1);
  } else if (st === "walrus") {   // it hides the mouth and hangs down past its corners
    const y = cy - .098 - lift * .8, dn = -X.ms * .02 + wob, dr = mo * .5, w = (g) => (g < 0 ? wn : lerp(wf, wn, .12 * (1 - prof))), Q = ([u, v, d]) => { const g = u < 0 ? -1 : 1; return Pf([cx + u * w(g), y + v + (d ?? 0) * dr + dn * Math.abs(u) * .4]); };
    const TT = [[0, -.024], [.62, -.034], [1.3, -.004], [1.92, .068], [2.2, .168], [2.02, .218, .4], [1.68, .176, .4], [1.46, .186, .6], [1.14, .134, .6], [.94, .146, .8], [.62, .104, .8], [.42, .116, 1], [.16, .088, 1], [0, .094, 1]], S = [...TT, ...TT.slice(1, -1).reverse().map(([u, v, d]) => [-u, v, d])], D = curve(S.map(Q), [5, 7, 9, 11, 15, 17, 19, 21]), id = uid("w"); let g2 = "";
    if (!small) for (const g of [-1, 1]) for (let i = 0; i < 8; i++) { const u = .16 + .23 * i, L = [Q([g * u * .62, -.02 + .012 * i]), Q([g * u * .96, .034 + .012 * i]), Q([g * u * 1.08, .09 + .016 * i, .6])]; g2 += brush(L, [.002, i % 3 === 1 ? .018 : .01, .002].map((v) => v * k), i % 3 === 1 ? C.hairL : i % 3 ? C.hairS : C.hairD, .95); }
    mu = `<defs><path id="${id}" d="${D}"/></defs><clipPath id="${id}c"><use href="#${id}"/></clipPath><use href="#${id}" fill="${C.hairS}" stroke="${INK}" stroke-width="${R1(lw * 1.7)}" stroke-linejoin="round"/><g clip-path="url(#${id}c)"><use href="#${id}" x="${R1(.02 * k * q.lt)}" y="${R1(-.03 * k)}" fill="${C.hair}"/>${g2}</g>`;
  } else if (st === "beard" || st === "whiskers") {
    const { P3 } = q, dn = mo * .3 + talk * .02, sph = (l, y, r = .37) => P3(r * Math.sin(l * D2R) * .98, y, r * 1.02 * Math.cos(l * D2R)), full = st === "beard", A = full ? [[-88, .02], [-74, .16], [-50, .24], [-24, .27], [0, .265], [24, .27], [50, .24], [74, .16], [88, .02]] : null; const draw = (L) => { const V = L.filter((p) => p[2] > -.03); return V.length > 4 ? ((D) => `<path d="${D}" fill="${C.hair}" stroke="${INK}" stroke-width="${R1(lw)}" stroke-linejoin="round"/>`)(curve(V)) : ""; };
    if (full) mu = draw([...A.map(([l, y]) => sph(l, y, .385)), ...A.slice().reverse().map(([l, y], i) => sph(l * .92, y + lerp(.16, .36, Math.cos(l * D2R)) + dn + (i % 2 ? .025 : 0), .4))]) + brush([-1, -.5, 0, .5, 1].map((u) => Pf([cx + u * (u < 0 ? wn : wf) * 1.1, cy - .05 + .02 * u * u])), [.01, .05, .045, .05, .01].map((v) => v * k), C.hair) + brush([-1, 0, 1].map((u) => Pf([cx + u * (u < 0 ? wn : wf) * .7, cy + .008 + mo * .5])), [.2, 1, .2].map((v) => v * .018 * k), INK);
    else for (const g of [-1, 1]) mu += draw([[88, -.02], [70, -.02], [62, .12], [52, .24], [46, .33], [60, .38], [78, .3], [90, .14]].map(([l, y]) => sph(g * l, y, .39)));
  }
  return { svg: s, must: mu };
}
function tearOf([cx, cy, w, h], side, v, Pf, k, C) {
  const y0 = cy + h * .42, x0 = cx + side * w * .08, u = clamp((v - .3) / .7), y = lerp(y0 + .03, .42, u * u * .6 + u * .4), x = cx + side * w * (.08 + .14 * u), r = .024 * (u > .85 ? (1 - u) / .15 : 1), q = (dx, dy) => Pf([x + dx * r, y + dy * r]);
  return brush([Pf([x0, y0]), Pf([x - side * .004, (y + y0) / 2]), q(0, -1)], [.004, .01, .008].map((z) => z * k * (1 - u * .4)), E.tear, .6) + (r > .001 ? `<path d="${curve([q(0, -2.4), q(.75, -.4), q(.8, .6), q(0, 1.2), q(-.8, .6), q(-.75, -.4)], [0])}" fill="${E.tear}" stroke="${mix(C.s, INK, .3)}" stroke-width="${R1(.006 * k)}"/>` : "");
}

// ---------- hats: rings round the upright axis, right from every side. Y0 = the brim's height on the head
const HATS = {
  husband: { col: "coat", colS: "coatS", colL: "coatL", band: "blackS", Y0: -.27, brim: [.62, .66], curl: [-.075, .03], in: [.375, .5], crown: [[.375, .5, 0], [.385, .51, -.1], [.375, .495, -.22], [.35, .46, -.33], [.27, .37, -.4], [.12, .18, -.425]], dent: 1 },
  sheriff: { col: "hat", colS: "hatS", colL: "brownL", band: "hatS", Y0: -.25, brim: [.84, .78], curl: [-.13, .045], in: [.43, .515], crown: [[.43, .515, 0], [.44, .525, -.12], [.41, .5, -.27], [.36, .46, -.41], [.27, .38, -.5], [.1, .2, -.5]], dent: 1.25 },
  round: { col: "black", colS: "blackS", colL: "blackL", band: "blackS", Y0: -.26, brim: [.6, .64], curl: [-.05, .02], in: [.4, .5], crown: [[.4, .5, 0], [.41, .51, -.12], [.38, .48, -.24], [.28, .36, -.33], [.1, .14, -.36]], dent: 0 },
};
function hatGeo(H, q, liftV = 0) {
  const { P3, scr, k, lw, lt, shaded, edge, small } = q, tl = .06, up = q.sp + tl, off = liftV * .62, Y0 = H.Y0 - off, NR = 28, ring = (rx, rz, Y, w = 0) => Array.from({ length: NR }, (_, i) => { const th = i / NR * Math.PI * 2, yy = Y + w * (H.curl[0] * Math.sin(th) ** 2 + H.curl[1] * Math.cos(th)); return P3(rx * Math.sin(th), yy, -.03 + rz * Math.cos(th), tl); });
  const c = M[H.col], cS = M[H.colS], cL = M[H.colL], outer = ring(...H.brim, Y0, 1), inn = ring(H.brim[0] - .03, H.brim[1] - .03, Y0 - .02, 1), cont = ring(H.in[0], H.in[1], Y0 - .015), RR = H.crown, RS = Array.from({ length: 13 }, (_, i) => along(RR, i / 12)).map(([x, z, y]) => ring(x, z, Y0 - .015 + y)), crownD = polyD(hull(RS.flat()));
  const strip = (y0, y1) => { const g = 1.01, vis = (y, j) => ring(RR[j][0] * g, RR[j][1] * g, y).filter((p) => p[2] > -.03).sort((p, r) => p[0] - r[0]); return polyD([...vis(y0, 0), ...vis(y1, 1).reverse()]); }, h = -RR.at(-1)[2], tp = P3(0, Y0 - .015 - h, .2, tl), T = (x, y) => [tp[0] + x * k, tp[1] + y * k], dn = [[-.2, .06], [-.08, .1], [.06, .1], [.19, .05]].map(([x, y]) => T(x * (H.dent || 1), y));
  const crown = shaded(crownD, c, mix(c, cS, .85), .06, fillP(strip(Y0 + .01, Y0 - .1), M[H.band]) + (H.dent && !small ? brush(dn, [.004, .034, .04, .004].map((v) => v * k * H.dent), cS) + brush(dn.map(([x, y]) => [x, y + .036 * k]), [.002, .012, .013, .002].map((v) => v * k), cL, .75) : "") + (small ? "" : brush([.3, .34, .33, .28].map((x, i) => T(lt * x, .12 + .08 * i)), [.002, .024, .026, .002].map((v) => v * k), cL, .7))) + edge(lw * 1.05);
  const below = up < 0, brim = shaded(curve(outer), below ? cS : c, below ? mix(cS, INK, .4) : mix(c, cS, .8), .03, below ? "" : fillP(curve(inn), cL, .22) + fillP(curve(cont), cS, .9)) + edge(lw * 1.05), fr = outer.filter((p) => p[2] > -.05).sort((p, r) => p[0] - r[0]), w = [scr(-1.2, -1.2), scr(1.2, -1.2)], L = outer.slice().sort((p, r) => p[0] - r[0]), at = { top: P3(0, Y0 - .02 - h, 0, tl), brimL: L[0].slice(0, 2), brimR: L.at(-1).slice(0, 2), hatIn: P3(0, Y0, 0, tl) };
  const shade = below || liftV > .5 ? "" : curve([...fr.filter((_, i) => i % 2 === 0).map((p) => [p[0], p[1] + (.06 + off) * k]), w[1], w[0]], [0]);
  if (below) { const ca = cont.filter((p) => p[2] > -.02).sort((p, r) => p[0] - r[0]); return { b: crown + brim, f: "", at, shade: curve([...ca.filter((_, i) => i % 2 === 0).map((p) => [p[0], p[1] + .05 * k]), w[1], w[0]], [0]), clip: liftV > .02 ? "" : polyD([...ca, scr(1.6, Y0), scr(1.6, 3), scr(-1.6, 3), scr(-1.6, Y0)]) }; }
  const dark = liftV > .02 ? fillP(curve(outer), INK) : ""; return { b: dark, f: brim + crown, at, shade, clip: "" };
}
export function hatArt(who, o = {}) {
  const H = HATS[who] ?? HATS.husband, k = o.k ?? 200, y = (o.yaw ?? 0) * D2R, sp = Math.sin((o.pitch ?? 0) * D2R) * .85, r = (o.roll ?? 0) * D2R, cr = Math.cos(r), sr = Math.sin(r), cy = Math.cos(y), sy = Math.sin(y), lt = (o.light ?? 1) >= 0 ? 1 : -1, scr = (x, v) => [o.x + (x * cr - (v - H.Y0) * sr) * k, o.y + (x * sr + (v - H.Y0) * cr) * k], P3 = (X, Y, Z, tl = 0) => { const x = X * cy + Z * sy, z = -X * sy + Z * cy, p = scr(x, Y + (sp + tl) * z); p.push(z); return p; }; let last = "";
  const shaded = (d, f, sh, w, inner = "") => { const id = last = uid("s"); return `<defs><path id="${id}" d="${d}"/></defs><clipPath id="${id}c"><use href="#${id}"/></clipPath><use href="#${id}" fill="${sh}"/><g clip-path="url(#${id}c)"><use href="#${id}" x="${R1(w * k * lt)}" y="${R1(-w * .45 * k)}" fill="${f}"/>${inner}</g>`; }, edge = (w) => `<use href="#${last}" fill="none" stroke="${INK}" stroke-width="${R1(w)}" stroke-linejoin="round"/>`, g = hatGeo(H, { P3, scr, sp, k, lw: Math.max(3, .0225 * k), lt, shaded, edge, small: k < 110 }); return g.b + g.f;
}
// a black scarf over an old woman's hair (guest 3)
function headscarf(G, { P3, k, lw, inked, bk, a, s, jaw }) {
  void G; void s; void a; const ring = (z, r, sq, lo) => Array.from({ length: 17 }, (_, i) => { const q = lerp(-lo, lo, i / 16) * D2R; return P3(r * Math.sin(q), -.04 - r * sq * Math.cos(q), z); }), F = ring(.16, .44, 1.1, 150), B = [ring(-.02, .5, 1.05, 150), ring(-.25, .5, 1, 150), ring(-.45, .32, 1, 150)], all = hull([F, ...B].flat()), c = P3(0, .5 + jaw, .2);
  if (bk) return { b: "", f: inked(polyD(all), M.black, M.blackS, .05, "", lw) }; const ri = P3(0, 0, 1)[0] >= P3(0, 0, 0)[0], inn = F.map((p) => [p[0], p[1]]); void ri;
  const D = polyD(all) + polyD(inn.slice().reverse()), id = uid("v"); return { b: inked(polyD(all), M.blackS, mix(M.blackS, INK, .5), .03, "", lw), f: `<path id="${id}" d="${D}" fill="${M.black}" fill-rule="evenodd" stroke="${INK}" stroke-width="${R1(lw)}" stroke-linejoin="round"/>` + inked(curve([[c[0] - .12 * k, c[1] - .03 * k], [c[0], c[1] - .06 * k], [c[0] + .12 * k, c[1] - .03 * k], [c[0] + .1 * k, c[1] + .16 * k], [c[0], c[1] + .05 * k], [c[0] - .1 * k, c[1] + .15 * k]], [0, 2, 3, 5]), M.black, M.blackS, .03, "", lw * .8) };
}

// ---------- who is who ----------
const with_ = (G, hair, x) => ({ ...G, hairName: hair, hair: HAIR[hair], ...x });
export const motherHead = (o) => head(o, with_(MOTHER, o.hair ?? "knot", { tone: "M" }));
export const husbandHead = (o) => head(o, with_(HUSBAND, o.prison ? "cell" : "parting", { tone: "H", must: "neat", earOver: true, wet: true }));
export const sheriffHead = (o) => head({ ...o, hat: o.hat ?? true }, with_(SHERIFF, "grey", { tone: "S", must: "walrus", earOver: true }));
export const girlHead = (o) => head(o, with_(GIRL, "up", { tone: "G" }));
const GUESTS = [
  { G: SHERIFF, hair: "grey", x: { tone: "S", must: "whiskers", earOver: true, hat: "round" } }, { G: lids(MOTHER, 1.05), hair: "knot", x: { tone: "B", age: .4 }, o: { bonnet: true } }, { G: lids(HUSBAND, 1.1), hair: "short", x: { tone: "H", earOver: true, hat: "round" } },
  { G: MOTHER, hair: "neat", x: { tone: "S", veil: true }, o: {} }, { G: SHERIFF, hair: "short", x: { tone: "H", must: "beard", earOver: true, age: .5, hat: "round" } }, { G: lids(GIRL, .86), hair: "bun", x: { tone: "B" } },
];
export const guestHead = (o) => { const g = GUESTS[(o.n ?? 0) % 6]; return head({ ...(g.o ?? {}), ...o }, with_(g.G, g.hair, { ...g.x, id: "guest" })); };
export const HEAD = { mother: motherHead, husband: husbandHead, sheriff: sheriffHead, girl: girlHead, guest: guestHead };
