// Tailypo: THE TWO FACES. Ada (8) and Pa (38), typed off key-I8 / I1 (her) and key-I9 (him, from behind), 23 Dec 2026. Hand-cut key drawings (0, 30, 85, 130, 180 deg) blended by yaw.
// ============================== USAGE ==============================
//   import { adaHead, paHead, ADA_EXPR, PA_EXPR, blinkAt } from "./tp-heads.mjs";      per frame: TP.resetIds(); TP.mood(..) first      (whole people: tp-people.mjs; it calls these)
//   const h = adaHead({ x, y, k, yaw, pitch, roll, expr: "feel", look: [1, 0], talk: 0, blink: blinkAt(t, 3), tear: 0, t, seed, light: 1 | -1, rim: { side: 1, col: TP.M.rimW, a: .8 } })  -> { back, front, at }
//   x, y      head centre in px, half way between crown and chin (Pa: the lower edge of the beard lies 5 % under the chin line).      k = px per hh (crown to chin). k 150 .. 700; lashes, iris rays, hair strands come by themselves with the size
//   yaw       + faces screen right: 0 front, 30 the keys, 85 profile, 130 .. 180 from behind; minus = mirrored.      pitch + down, -25 .. 25.      roll any, + clockwise
//   expr      a name | { from, to, u 0..1 } | { name, ...overrides }
//             ADA_EXPR: awake sleepSmile feel frozen scaredUp happyEat trust cross discover plead shout lost brave terror ow puzzled gold smile
//             PA_EXPR:  tired strike empty ashamed aboutToSpeak warmTired away decide offer dread beg listen laughCry smile horror
//             overrides: open (upper lid, 0 shut, 1 normal, 1.3 wide), low (lower lid up), bi / bo / ba (brow inner / outer / middle, hh, + up), kn (brows knit), skew (one brow up), mo (mouth open, hh), sq (wide below), mr (round), ms (corners up + / down -),
//             mw (width), press, iris (size), bl (blush), nw (nose wrinkled), lx ly (look added), tear
//   look      [lx, ly] -1..1 in SCREEN directions.   talk 0..1 works on every expr.   tear 0..1: water on the lid, a wet track, drops that run (Pa: into the beard).   blink 0..1
//   past      (t) => ({ x, y, roll }): where this head was, the loose locks lag behind it (leave out = a slow sway).      drag [x, y] hh = the same by hand (a jerk, a wind)
//   sniff     0..1 two loose hairs on top lift (Ada, shot 7)
//   at = { crown, chin, mouth, teeth, nose, eyeL, eyeR (screen left / right), ear, neckTop, nape, jawF } screen px.      Her plaits hang on the base (people/tailypo.mjs), not here.
// ===================================================================
import * as TP from "../../legend-tp-look.mjs";
import { curve, brush } from "./sk-inga-head.mjs";
import { logHead } from "../../limbs.mjs";
const { lerp, clamp, hash, mix, uid, INK } = TP;
const R1 = (v) => Math.round(v * 10) / 10, D2R = Math.PI / 180, sm = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); };
const fillP = (d, c, op = 1) => op <= .01 || !d ? "" : `<path d="${d}" fill="${c}"${op < 1 ? ` opacity="${Math.round(op * 100) / 100}"` : ""}/>`;
const line = (d, w, c) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${R1(w)}" stroke-linejoin="round" stroke-linecap="round"/>`;
const oval = (cx, cy, rx, ry, c, op = 1) => `<ellipse cx="${R1(cx)}" cy="${R1(cy)}" rx="${R1(rx)}" ry="${R1(ry)}" fill="${c}"${op < 1 ? ` opacity="${Math.round(op * 100) / 100}"` : ""}/>`;
const clip = (d, inner) => { const id = uid("h"); return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`; };
const egg = (cx, cy, rx, ry, seed, amp = .08, N = 11) => Array.from({ length: N }, (_, i) => { const a = i / N * Math.PI * 2, r = 1 + (hash(seed + i * 3.7) * 2 - 1) * amp; return [cx + Math.cos(a) * rx * r, cy + Math.sin(a) * ry * r]; });
const L2 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
const YAWS = [0, 30, 85, 130, 180], keyed = (T, a) => { let i = 0; while (i < YAWS.length - 2 && a > YAWS[i + 1]) i++; const u = clamp((a - YAWS[i]) / (YAWS[i + 1] - YAWS[i])), L = (p, q) => Array.isArray(p) ? p.map((v, j) => L(v, q[j])) : lerp(p, q, u); return L(T[i], T[i + 1]); };
const sym = (half) => half.concat(half.slice(1, -1).reverse().map(([x, y]) => [-x, y]));   // half = from the top middle down the far side to the bottom middle
export function blinkAt(t, seed = 1) { const S = 3.3, i = Math.floor(t / S); let v = 0; for (const j of [i - 1, i]) { const t0 = (j + .1 + .75 * hash(seed * 3.1 + j * 7.7)) * S, u = (t - t0) * 30; if (u > 0 && u < 8) v = Math.max(v, u < 3 ? sm(0, 3, u) : 1 - sm(3.6, 8, u)); } return v; }

// ---------- the key drawings (hh; origin = head centre, crown -.5, chin .5; the face looks right) ----------
const ADA = {
  // 0 far temple* 1 brow 2 eye 3 bridge 4 cheek / nose tip 5 nose base 6 upper lip 7 lower lip 8 chin front 9 10 chin 11 12 near jaw 13 under the ear 14 near temple 15*
  skin: [
    [[.2, -.36], [.33, -.2], [.362, -.06], [.374, .04], [.382, .13], [.374, .205], [.35, .275], [.306, .346], [.25, .404], [.14, .474], [0, .5], [-.14, .474], [-.306, .346], [-.382, .13], [-.362, -.06], [-.2, -.36]],
    [[.3, -.36], [.362, -.18], [.376, -.06], [.38, .03], [.386, .115], [.378, .19], [.354, .262], [.318, .33], [.264, .4], [.192, .464], [.09, .5], [-.066, .456], [-.186, .354], [-.254, .22], [-.23, 0], [-.05, -.36]],
    [[.33, -.34], [.416, -.17], [.42, -.05], [.412, .055], [.478, .16], [.442, .214], [.45, .268], [.428, .314], [.428, .366], [.374, .452], [.25, .5], [.08, .462], [-.012, .39], [-.055, .28], [0, 0], [.1, -.34]],
    [[.33, -.3], [.398, -.15], [.418, -.03], [.42, .055], [.462, .145], [.43, .2], [.42, .26], [.404, .31], [.378, .36], [.33, .42], [.25, .45], [.17, .42], [.13, .36], [.12, .25], [.16, 0], [.25, -.28]],
    [[.3, -.3], [.36, -.15], [.38, -.03], [.38, .06], [.38, .13], [.37, .2], [.36, .24], [.35, .26], [.34, .28], [.32, .3], [.3, .3], [.28, .3], [.27, .28], [.26, .2], [.26, 0], [.26, -.28]]],
  // all of the hair, behind the face. 0 crown 1-4 far side 5 far low 6 under 7 near low 8-11 near side up
  cap: [
    sym([[0, -.5], [.19, -.468], [.345, -.36], [.43, -.17], [.45, .06], [.412, .335], [0, .36]]),
    [[.03, -.503], [.2, -.474], [.34, -.378], [.43, -.215], [.452, -.02], [.405, .3], [.02, .36], [-.355, .385], [-.465, .12], [-.425, -.14], [-.33, -.355], [-.165, -.476]],
    [[0, -.5], [.17, -.47], [.318, -.386], [.408, -.262], [.41, -.13], [.2, .05], [0, .3], [-.22, .4], [-.43, .24], [-.475, -.01], [-.41, -.27], [-.21, -.456]],
    [[0, -.5], [.18, -.466], [.335, -.355], [.42, -.19], [.415, .02], [.3, .28], [.06, .37], [-.23, .42], [-.42, .27], [-.48, .02], [-.415, -.25], [-.21, -.458]],
    sym([[0, -.5], [.19, -.468], [.35, -.36], [.435, -.17], [.452, .06], [.405, .37], [0, .335]])],
  // the front of the hair: two loose curtains from a middle parting. 0-4 outside, 5 far tail* 6 7 8 far edge 9 slit* 10 tip* 11 12 parting* 13 14 tip* 15 slit* 16 17 18 near edge 19 near tail* 20-23 outside
  hairF: [
    [[0, -.5], [.19, -.468], [.345, -.36], [.43, -.17], [.442, -.03], [.33, .07], [.336, -.02], [.326, -.06], [.3, -.11], [.23, -.2], [.216, -.075], [.128, -.2], [0, -.32], [-.128, -.2], [-.216, -.075], [-.23, -.2], [-.3, -.11], [-.326, -.06], [-.336, -.02], [-.33, .07], [-.442, -.03], [-.43, -.17], [-.345, -.36], [-.19, -.468]],
    [[.03, -.503], [.2, -.474], [.34, -.378], [.43, -.215], [.45, -.03], [.388, .28], [.396, .15], [.384, .03], [.346, -.11], [.272, -.215], [.284, -.085], [.234, -.21], [.165, -.31], [.108, -.175], [.006, -.075], [.056, -.205], [-.09, -.145], [-.2, -.03], [-.226, .03], [-.232, .1], [-.32, -.03], [-.44, -.06], [-.33, -.355], [-.165, -.476]],
    [[0, -.5], [.17, -.47], [.318, -.386], [.408, -.262], [.43, -.205], [.424, -.165], [.416, -.17], [.408, -.175], [.396, -.18], [.372, -.205], [.4, -.06], [.336, -.145], [.29, -.215], [.258, -.11], [.196, 0], [.192, -.135], [.118, -.04], [.062, .05], [.046, .13], [.038, .2], [-.09, .02], [-.27, .4], [-.465, -.06], [-.3, -.4]],
    [[0, -.5], [.18, -.466], [.335, -.355], [.42, -.19], [.44, -.1], [.43, .01], [.418, -.03], [.41, -.05], [.4, -.06], [.386, -.07], [.382, -.01], [.35, -.04], [.33, -.06], [.312, 0], [.292, .06], [.284, 0], [.266, .05], [.256, .1], [.252, .16], [.246, .24], [.1, .36], [-.36, .36], [-.47, -.1], [-.3, -.41]],
    [[0, -.5], [.19, -.468], [.35, -.36], [.435, -.17], [.45, 0], [.452, .03], [.452, .05], [.452, .07], [.451, .09], [.45, .11], [.449, .13], [.447, .15], [.445, .17], [.443, .19], [.44, .21], [.437, .23], [.433, .25], [.429, .27], [.424, .29], [.418, .32], [0, .33], [-.405, .37], [-.452, .06], [-.3, -.41]]],
  corners: [5, 9, 10, 12, 14, 15, 19], hem: [5, 19],
  asym: { 9: [.02, -.02], 10: [.012, .03], 11: [.01, 0], 12: [.022, 0], 13: [.016, -.006], 14: [.03, -.02], 15: [.02, .008] },
  backPart: [[[0, -.5], [0, -.5], [0, -.5]], [[-.1, -.49], [-.12, -.48], [-.14, -.47]], [[-.3, -.42], [-.36, -.35], [-.42, -.26]], [[-.12, -.485], [-.32, -.1], [-.24, .36]], [[0, -.49], [.008, -.05], [0, .4]]],
  // eyes: cx, cy, width, height
  eyeN: [[-.166, .088, .158, .146], [-.034, .088, .156, .146], [.312, .088, .088, .146], [.42, .09, .03, .14], [.42, .09, .02, .14]],
  eyeF: [[.166, .088, .158, .146], [.268, .092, .122, .14], [.43, .09, .02, .13], [.5, .09, .02, .13], [.5, .09, .02, .13]],
  eyeU: [[-.5, .1], [-.415, -.26], [-.2, -.46], [.06, -.5], [.31, -.37], [.47, -.08], [.5, .12]], eyeL: [[.5, .12], [.41, .36], [.16, .5], [-.14, .5], [-.4, .36], [-.5, .1]], eyeP: [[-.5, .06], [-.34, -.32], [-.06, -.48], [.24, -.5], [.46, -.42], [.54, -.18], [.5, .06]], eyePL: [[.5, .06], [.48, .34], [.3, .48], [0, .44], [-.3, .28], [-.5, .06]],
  iris: .06, irisP: .037, lash: .021, sag: .22,
  brow: [[-.098, .022], [-.046, -.01], [.012, -.018], [.06, -.01], [.09, .008]], browW: [.006, .019, .025, .027, .02], browY: -.135,
  nose: [[[.012, .15], [.02, .19], [.028, .236], [-.016, .25]], [[.176, .15], [.19, .195], [.2, .238], [.12, .258]], [[.43, .1], [.45, .14], [.47, .17], [.45, .2]], [[.43, .1], [.43, .15], [.43, .19], [.43, .22]], [[.4, .1], [.4, .15], [.4, .19], [.4, .22]]],
  mouth: [[0, .356, .086, .086], [.108, .356, .088, .066], [.41, .33, .082, .014], [.41, .33, .02, 0], [.36, .3, .01, 0]],
  ear: [[-.372, .125, .9], [-.3, .13, 1.08], [-.045, .14, 1.12], [.17, .15, .95], [.4, .16, .2]], earF: [[.372, .125, .9], [.36, .11, .05], [.4, .1, .3], [.2, .1, .3], [-.33, .15, .6]], earR: .1,
  locks: [[1.25, .95, .04], [2.95, .62, .03], [3.82, .66, .062], [4.6, .4, .07], [10.75, -1.0, .034], [9.3, -.75, .055], [8.45, -.6, .05], [7.95, -.62, .085], [7.36, -.32, .05]],
  blush: [[-.235, .22], [-.092, .225], [.24, .24], [.38, .25], [.38, .25]], blushF: [[.235, .22], [.315, .225], [.5, .24], [.5, .25], [.5, .25]], blushR: .088,
  neck: [[0, .44], [.02, .44], [-.03, .4], [-.02, .4], [0, .42]], nape: [[0, .44], [-.14, .42], [-.2, .4], [-.12, .42], [0, .47]],
};
const PA = {
  skin: [
    [[.27, -.3], [.292, -.16], [.3, -.06], [.302, .03], [.304, .11], [.3, .18], [.29, .25], [.27, .32], [.22, .4], [.13, .455], [0, .48], [-.13, .455], [-.27, .32], [-.304, .11], [-.3, -.06], [-.27, -.3]],
    [[.3, -.3], [.33, -.17], [.318, -.055], [.332, .02], [.34, .1], [.332, .17], [.32, .24], [.3, .31], [.25, .4], [.17, .455], [.06, .48], [-.07, .44], [-.18, .33], [-.235, .15], [-.22, -.05], [-.09, -.3]],
    [[.31, -.3], [.36, -.17], [.33, -.06], [.352, .02], [.452, .142], [.385, .182], [.378, .23], [.36, .29], [.352, .36], [.29, .44], [.18, .47], [.05, .42], [-.03, .33], [-.055, .15], [-.03, -.05], [.03, -.3]],
    [[.34, -.26], [.388, -.15], [.402, -.075], [.388, .01], [.458, .115], [.402, .165], [.38, .23], [.36, .29], [.34, .34], [.3, .38], [.24, .38], [.19, .34], [.17, .26], [.17, .14], [.19, -.03], [.27, -.24]],
    [[.32, -.2], [.33, -.1], [.33, -.03], [.33, .06], [.32, .12], [.31, .18], [.3, .22], [.29, .25], [.28, .27], [.27, .28], [.25, .28], [.24, .26], [.23, .2], [.23, .1], [.24, 0], [.27, -.18]]],
  cap: [
    sym([[0, -.5], [.17, -.492], [.306, -.41], [.37, -.25], [.368, -.08], [.318, .05], [0, .1]]),
    [[.04, -.5], [.2, -.482], [.32, -.392], [.375, -.24], [.352, -.09], [.2, .05], [0, .12], [-.27, .24], [-.42, .06], [-.44, -.14], [-.37, -.35], [-.18, -.478]],
    [[.02, -.502], [.2, -.486], [.33, -.41], [.392, -.29], [.34, -.13], [.15, .05], [0, .2], [-.2, .32], [-.4, .2], [-.472, -.03], [-.42, -.29], [-.23, -.458]],
    [[.02, -.5], [.19, -.478], [.33, -.385], [.41, -.21], [.385, .02], [.235, .39], [.02, .465], [-.19, .46], [-.35, .3], [-.44, .02], [-.405, -.27], [-.22, -.455]],
    sym([[0, -.5], [.175, -.48], [.32, -.385], [.39, -.2], [.376, .04], [.285, .36], [0, .475]])],
  hairF: [
    [[0, -.5], [.17, -.492], [.306, -.41], [.37, -.25], [.366, -.09], [.302, .04], [.288, -.07], [.272, -.15], [.262, -.2], [.232, -.255], [.19, -.165], [.1, -.27], [0, -.285], [-.1, -.27], [-.19, -.165], [-.232, -.255], [-.262, -.2], [-.272, -.15], [-.288, -.07], [-.302, .04], [-.366, -.09], [-.37, -.25], [-.306, -.41], [-.17, -.492]],
    [[.04, -.5], [.2, -.482], [.32, -.392], [.375, -.24], [.352, -.13], [.33, -.06], [.322, -.12], [.312, -.17], [.3, -.21], [.282, -.265], [.262, -.165], [.2, -.275], [.12, -.29], [.05, -.262], [-.03, -.15], [-.05, -.25], [-.125, -.19], [-.155, -.14], [-.17, -.07], [-.19, .05], [-.27, -.03], [-.42, -.02], [-.37, -.35], [-.18, -.478]],
    [[.02, -.502], [.2, -.486], [.33, -.41], [.392, -.29], [.384, -.23], [.372, -.2], [.362, -.215], [.352, -.225], [.342, -.235], [.33, -.262], [.36, -.17], [.27, -.27], [.23, -.27], [.18, -.25], [.13, -.15], [.11, -.23], [.055, -.17], [.03, -.12], [.015, -.05], [-.01, .06], [-.09, 0], [-.44, .06], [-.42, -.29], [-.23, -.458]],
    [[.02, -.5], [.19, -.478], [.33, -.385], [.41, -.21], [.412, -.13], [.4, -.08], [.385, -.12], [.372, -.13], [.36, -.14], [.35, -.15], [.345, -.09], [.31, -.14], [.29, -.14], [.27, -.12], [.25, -.06], [.236, -.1], [.21, -.07], [.2, -.03], [.195, .1], [.235, .39], [.02, .46], [-.35, .3], [-.44, -.12], [-.29, -.42]],
    [[0, -.5], [.175, -.48], [.32, -.385], [.39, -.2], [.386, -.06], [.38, 0], [.378, .02], [.376, .04], [.372, .07], [.368, .1], [.364, .12], [.36, .14], [.355, .16], [.35, .18], [.345, .2], [.338, .22], [.33, .245], [.32, .27], [.31, .3], [.288, .355], [0, .47], [-.285, .36], [-.385, -.1], [-.24, -.44]]],
  corners: [5, 9, 10, 11, 13, 14, 15, 19], hem: [5, 19],
  asym: { 9: [-.01, .01], 10: [-.02, .035], 11: [-.03, -.012], 12: [-.06, .07], 13: [-.06, -.01], 14: [-.01, .05], 15: [.01, -.01] },
  backPart: null, locks: [[4.35, .3, .035], [4.85, .34, .05], [5.3, .3, .042], [5.72, .34, .06], [6.12, .3, .04], [6.5, .36, .062], [6.98, .34, .045], [7.5, .3, .05], [9.4, -.5, .045], [10.3, -.5, .05], [11.3, -.55, .055], [1.35, -.6, .06], [2.5, -.5, .05]],
  eyeN: [[-.142, .015, .158, .092], [-.018, .015, .152, .092], [.246, .016, .092, .092], [.38, .02, .03, .08], [.38, .02, .02, .08]],
  eyeF: [[.142, .015, .158, .092], [.224, .018, .122, .088], [.35, .02, .02, .08], [.4, .02, .02, .08], [.4, .02, .02, .08]],
  eyeU: [[-.5, .16], [-.38, -.24], [-.18, -.45], [.08, -.48], [.31, -.33], [.45, -.05], [.52, .16]], eyeL: [[.52, .16], [.36, .4], [.12, .5], [-.14, .48], [-.36, .36], [-.5, .16]], eyeP: [[-.5, .1], [-.34, -.26], [-.06, -.44], [.24, -.46], [.44, -.36], [.52, -.12], [.5, .1]], eyePL: [[.5, .1], [.46, .36], [.28, .48], [0, .44], [-.3, .3], [-.5, .1]],
  iris: .037, irisP: .024, lash: .02, sag: .14,
  brow: [[-.12, .036], [-.07, -.008], [0, -.02], [.066, -.006], [.106, .014]], browW: [.014, .034, .042, .046, .038], browY: -.088,
  nose: [[[.024, -.02], [.038, .06], [.056, .14], [-.02, .172]], [[.15, -.02], [.182, .062], [.226, .138], [.142, .178]], [[.33, 0], [.38, .08], [.44, .145], [.38, .19]], [[.39, .1], [.39, .14], [.39, .18], [.39, .2]], [[.38, .1], [.38, .14], [.38, .18], [.38, .2]]],
  mouth: [[0, .3, .092, .092], [.142, .3, .094, .066], [.336, .286, .09, .012], [.36, .3, .02, 0], [.36, .3, .01, 0]],
  ear: [[-.322, .05, .85], [-.258, .055, 1.05], [-.07, .05, 1.1], [.145, .05, 1.02], [.35, .04, .75]], earF: [[.322, .05, .85], [.2, .05, .45], [.2, .05, .3], [-.3, .05, .5], [-.35, .04, .75]], earR: .1,
  blush: [[-.2, .1], [-.075, .1], [.2, .11], [.34, .12], [.34, .12]], blushF: [[.2, .1], [.27, .1], [.4, .11], [.4, .12], [.4, .12]], blushR: .066,
  neck: [[0, .36], [-.05, .36], [-.09, .35], [-.03, .34], [0, .36]], nape: [[0, .36], [-.12, .36], [-.2, .34], [-.1, .36], [0, .4]],
  // 0 far sideburn* 1-5 far side down 6 bottom 7-11 near side up 12 near sideburn* 13* inside 14 15 cheek line 16 17 18 under the nose 19 20 21*
  beard: [
    [[.302, -.08], [.324, .09], [.334, .22], [.306, .35], [.24, .455], [.126, .53], [0, .555], [-.126, .53], [-.24, .455], [-.306, .35], [-.334, .22], [-.324, .09], [-.302, -.08], [-.262, -.06], [-.262, .08], [-.216, .185], [-.12, .215], [0, .23], [.12, .215], [.216, .185], [.262, .08], [.262, -.06]],
    [[.33, -.05], [.35, .08], [.364, .21], [.342, .34], [.288, .45], [.196, .53], [.08, .556], [-.046, .532], [-.156, .46], [-.236, .355], [-.262, .23], [-.256, .1], [-.222, -.07], [-.168, -.05], [-.16, .08], [-.1, .185], [.03, .215], [.16, .23], [.25, .215], [.312, .18], [.332, .08], [.33, -.04]],
    [[.372, .2], [.41, .25], [.424, .33], [.414, .42], [.372, .505], [.29, .556], [.19, .56], [.096, .522], [.016, .45], [-.044, .36], [-.076, .24], [-.076, .08], [-.056, -.09], [.012, -.07], [.024, .08], [.09, .185], [.2, .212], [.28, .206], [.31, .2], [.33, .194], [.345, .19], [.36, .19]],
    [[.36, .16], [.392, .22], [.402, .3], [.388, .39], [.35, .464], [.29, .5], [.23, .5], [.18, .47], [.146, .42], [.122, .35], [.112, .26], [.122, .14], [.15, -.1], [.215, -.1], [.222, .04], [.244, .13], [.284, .15], [.312, .15], [.33, .145], [.34, .14], [.345, .14], [.35, .15]],
    sym([[0, .2], [.2, .1], [.27, .14], [.285, .2], [.28, .26], [.255, .31], [.22, .35], [.18, .38], [.13, .39], [.08, .395], [.04, .397], [0, .4]])],
};
const SKZ = [.36, .3, .16, .14, .13, .13, .13, .14, .15, .17, .22, .26, .2, .1, .02, .3];

// ---------- expressions ----------
const B0 = { open: 1, low: 0, bi: 0, bo: 0, ba: 0, kn: 0, skew: 0, mo: 0, sq: 0, mr: 0, ms: .15, mw: 1, my: 0, press: 0, bl: .55, tear: 0, wet: 0, iris: 1, lx: 0, ly: 0, nw: 0, teeth: 0, bag: .6 };
export const ADA_B0 = B0, PA_B0 = { ...B0, ms: 0, bl: .3, bag: .8 };
export const ADA_EXPR = {
  awake: {}, smile: { ms: .7, bl: .7, low: .1, bi: .008 }, sleepSmile: { open: 0, low: .06, bi: .012, bo: -.004, ba: .006, ms: .85, mw: 1.02, bl: .8 }, feel: { open: 0, low: .1, bi: .034, bo: -.012, ba: .006, kn: .8, skew: .45, ms: -.15, mw: .74, bl: .7 },
  frozen: { open: 1.24, low: -.04, bi: .034, bo: .006, ba: .026, ms: -.2, mw: .6, iris: .74, bl: .25, mo: .008 }, scaredUp: { open: 1.32, low: -.08, bi: .05, bo: -.008, ba: .024, kn: .5, mo: .044, mw: .72, ms: -.6, iris: .68, bl: .15 },
  happyEat: { open: 0, low: .5, bi: .034, bo: .008, ba: .024, ms: 1.05, mw: .84, press: .5, bl: 1 }, trust: { open: 1.06, low: .06, bi: .022, bo: -.004, ba: .012, ms: .5, mw: .66, bl: .75, iris: 1.1 },
  cross: { open: .74, low: .24, bi: -.03, bo: .012, ba: -.012, kn: 1, nw: .9, ms: -.65, mw: .66, press: .7, bl: .75 }, discover: { open: 1.2, low: -.02, bi: .05, bo: -.018, ba: .014, kn: .7, mo: .03, mw: .6, ms: -.7, iris: .74, bl: .12 },
  plead: { open: 1.04, low: .18, bi: .06, bo: -.036, ba: 0, kn: .8, mo: .066, mw: 1.02, ms: -.9, sq: .6, tear: .9, bl: .95 }, shout: { open: .78, low: .3, bi: .05, bo: -.034, ba: -.006, kn: 1, mo: .13, mw: 1.24, ms: -.6, sq: .8, tear: .9, bl: 1, teeth: 1 },
  lost: { open: .84, low: .14, bi: .06, bo: -.044, ba: -.002, kn: .6, mo: .022, mw: .74, ms: -1, tear: .8, bl: .6, ly: .1 }, brave: { open: .94, low: .16, bi: -.036, bo: .008, ba: -.016, kn: 1, mo: .15, mw: 1.3, ms: -.35, sq: .8, tear: .45, bl: .95, teeth: 1 },
  terror: { open: 1.4, low: -.14, bi: .06, bo: .008, ba: .04, kn: .4, mo: .1, mr: .55, mw: .86, ms: -.6, iris: .56, bl: .05 }, ow: { open: 1.3, low: -.02, bi: .05, bo: .002, ba: .032, kn: .7, mo: .07, mr: .9, mw: .72, ms: -.1, iris: .72, bl: .65, nw: .3 },
  puzzled: { open: 1.1, low: .04, bi: .044, bo: -.014, ba: .012, kn: .6, skew: .5, mo: .04, mw: .84, ms: -.55, iris: .82, bl: .55, teeth: 1 }, gold: { open: .34, low: .12, bi: .018, bo: -.004, ba: .01, ms: .85, mw: 1, bl: .85 },
};
export const PA_EXPR = {
  tired: { open: .82, low: .1, bi: .01, bo: -.012, ms: -.15 }, strike: { open: 1.04, low: .22, bi: -.04, bo: .014, ba: -.016, kn: 1, mo: .074, mw: 1.24, ms: -.5, sq: .7, teeth: 1, nw: .8, iris: .86 }, empty: { open: .62, low: .06, bi: .036, bo: -.026, kn: .2, ms: -.45, mw: .84, ly: .3 },
  ashamed: { open: .56, low: .16, bi: .05, bo: -.034, ba: -.004, kn: .7, ms: -.6, mw: .78, press: .8, ly: .25 }, aboutToSpeak: { open: 1.02, low: .06, bi: .052, bo: -.022, ba: .004, kn: .6, mo: .036, mw: .84, ms: -.35 }, warmTired: { open: .68, low: .3, bi: .022, bo: -.012, ms: .75, mw: 1.02, bl: .5 },
  away: { open: .5, low: .2, bi: .034, bo: -.034, ba: -.012, kn: .8, ms: -.75, mw: .76, press: 1, lx: .5, ly: .35 }, decide: { open: .7, low: .16, bi: -.014, bo: -.014, ba: -.018, kn: 1, ms: -.5, mw: .8, press: 1, ly: .2 }, offer: { open: 1.08, low: .04, bi: .042, bo: -.004, ba: .01, kn: .5, mo: .05, mw: .96, ms: -.35 },
  dread: { open: 1.3, low: -.1, bi: .05, bo: .004, ba: .022, kn: .5, mo: .03, mw: .74, ms: -.5, iris: .7, bl: .05 }, beg: { open: 1.12, low: .16, bi: .07, bo: -.034, ba: .004, kn: .9, mo: .12, mw: 1.2, ms: -.7, sq: .7, teeth: 1, tear: .7, iris: .84 }, listen: { open: 1.12, low: 0, bi: .036, bo: .004, ba: .014, kn: .4, ms: -.2, mw: .72, press: .3, iris: .86 },
  laughCry: { open: .34, low: .5, bi: .05, bo: -.012, ba: .012, kn: .2, mo: .1, mw: 1.3, ms: 1.25, teeth: 1, tear: .9, bl: .7 }, smile: { open: .76, low: .36, bi: .018, bo: -.002, ba: .008, ms: 1.1, mw: 1.14, bl: .55 }, horror: { open: 1.4, low: -.14, bi: .06, bo: .006, ba: .03, kn: .4, mo: .054, mw: .72, mr: .5, ms: -.5, iris: .58, bl: 0 },
};
function expression(T, b0, e, def) {
  const one = (q) => { if (q == null) return { ...b0, ...T[def] }; if (typeof q === "string") { if (!T[q]) throw new Error(`tp-heads: no expr "${q}" (have ${Object.keys(T).join(", ")})`); return { ...b0, ...T[q] }; } if (q.from !== undefined) return expression(T, b0, q, def); return { ...b0, ...(q.name ? one(q.name) : T[def]), ...q }; };
  if (e && typeof e === "object" && e.from !== undefined) { const a = one(e.from), b = one(e.to), u = clamp(e.u ?? 0), o = {}; for (const q in b0) o[q] = lerp(a[q], b[q], u); return o; } return one(e);
}

// ---------- the shared head: places, lines, contour ----------
function setup(o, G, T, b0, def, who) {
  const M = TP.M, k = o.k ?? 200, t = o.t ?? 0, seed = o.seed ?? 1, small = k < 170, close = k >= 480, X = expression(T, b0, o.expr, def); if (o.tear != null) X.tear = o.tear; X.tear = Math.max(X.tear, X.wet * .8);
  const yaw = (((o.yaw ?? 0) + 540) % 360 + 360) % 360 - 180, s = yaw < 0 ? -1 : 1, a = Math.abs(yaw), pitch = o.pitch ?? 0, roll = o.roll ?? 0, cr = Math.cos(roll * D2R), sr = Math.sin(roll * D2R), sp = Math.sin(pitch * D2R), front = Math.max(0, Math.cos(a * D2R));
  const P = ([x, y], z = 0) => { const yy = y + sp * z * .85, xx = x * s; return [o.x + (xx * cr - yy * sr) * k, o.y + (xx * sr + yy * cr) * k]; }, zf = (x, y) => .36 * Math.sqrt(Math.max(.05, 1 - (y / .75) ** 2)) * (.35 + .65 * front) + .04, Pf = (p) => P(p, zf(p[0], p[1])), aK = G === PA && a > 130 ? 130 + 50 * ((a - 130) / 50) ** 1.7 : a, K = (q) => keyed(G[q], aK);
  const lw = Math.max(3.2, .021 * k * (close ? .86 : 1)), li = Math.max(1.6, .0115 * k * (close ? .82 : 1)), talk = clamp(o.talk ?? 0), blink = clamp(o.blink ?? 0), side0 = sm(0, 16, a);
  const lk = o.look ?? [0, 0], look = [clamp((lk[0] * cr + lk[1] * sr) * s + X.lx * side0, -1.15, 1.15), clamp(-lk[0] * sr + lk[1] * cr + X.ly, -1.15, 1.15)];
  let sway = [Math.sin(t * 1.5 + seed) * .006, 0]; if (o.past) { const q = o.past(t - .1); sway = [sway[0] + clamp((q.x - o.x) / k * .5 + (roll - (q.roll ?? roll)) * -.004, -.07, .07), clamp(((q.y ?? o.y) - o.y) / k * .4, -.07, .07)]; } if (o.drag) sway = [sway[0] + o.drag[0], sway[1] + o.drag[1]];
  // the contour; in profile the nose comes late, so it never swells out of a round cheek
  const sk = K("skin").map((p) => [...p]); if (a > 30 && a < 85) { const w = (a - 30) / 55, v = w ** 2.4; for (const i of [2, 3, 4, 5, 6, 7, 8]) { const A = G.skin[1][i], B = G.skin[2][i]; sk[i] = [lerp(A[0], B[0], i === 4 ? v : lerp(v, w, .5)), lerp(A[1], B[1], w)]; } }
  const moA = X.mo + talk * .05 * (1 - .5 * sm(.05, .12, X.mo)), jaw = moA * .42; for (const [i, w] of [[7, .15], [8, .5], [9, .95], [10, 1], [11, .8], [12, .3]]) sk[i][1] += jaw * w;
  const skP = sk.map((p, i) => P(p, SKZ[i] * (a > 100 ? .4 : 1)));
  const flip = (L) => (i) => { const q = s > 0 ? L[i] : L[(24 - i) % 24]; return q ? [q[0] * s, q[1]] : [0, 0]; }, as = flip(G.asym), wa = 1 - sm(10, 70, a), hzOf = ([, y]) => .24 * front * clamp((.1 - y) * 3);
  const hf = K("hairF").map((p, i) => { const d = as(i); return [p[0] + d[0] * wa, p[1] + d[1] * wa]; }), hang = (i) => (G.corners.includes(i) ? 1 : i > 5 && i < 19 ? .45 : 0);
  const hP = hf.map((p, i) => P([p[0] + sway[0] * s * hang(i), p[1] + sway[1] * hang(i)], i > 4 && i < 20 ? hzOf(p) : .02)), hD = curve(hP, G.corners);
  const capL = K("cap"), cap = capL.map((p, i) => P(p, i > 3 && i < 9 ? -.1 : .02)), at = {};
  return { o, G, M, X, k, kl: k * Math.min(1, 700 / k) ** .5, t, seed, small, close, yaw, s, a, pitch, roll, P, Pf, K, lw, li, talk, moA, jaw, blink, side0, front, look, sway, sk, skP, hf, hP, hD, capL, cap, capD: curve(cap), at, who, light: o.light ?? 1 };
}
function finish(h, far) {
  const { K, P, Pf, at, skP, s, sk, o, k, a, roll } = h, [mx, my] = K("mouth"), eN = Pf(K("eyeN")), eF = Pf(K("eyeF"));
  Object.assign(at, { crown: P(K("cap")[0], .02), chin: skP[10], mouth: Pf([mx, my + h.moA * .3]), teeth: Pf([mx, my - h.moA * .2]), nape: P(K("nape"), -.12), neckTop: P(K("neck"), -.02), jawF: P(sk[11], .2), nose: Pf(K("nose")[2]), eyeL: s > 0 ? eN : eF, eyeR: s > 0 ? eF : eN }); at.ear ??= P(K("ear").slice(0, 2), -.04); void far;
  logHead({ owner: o.owner ?? h.who, head: [o.x, o.y], rot: roll, headH: k, headW: .9 * k, jaw: at.neckTop, neckTop: at.neckTop, neckBase: P([K("neck")[0], K("neck")[1] + .4], -.05), k: 1, view: a < 60 ? "front" : a < 110 ? "side" : "back", hidden: true });
}
function ear(h, key, far, C) {
  const { K, P, a, G, lw, li, small, at } = h, [ex, ey, es] = K(key); if (far ? a > (G === PA ? 20 : 11.5) && a < 152 : a > 168 && G !== PA) return ""; if (G !== PA && a > 156) return ""; const r = G.earR * es * (G !== PA ? 1 - sm(146, 158, a) : 1) * (far && G !== PA ? 1 - sm(3, 12, a) : 1), d = far ? 1 : -1, b = a > 100 ? -1 : 1;
  const E = (l) => l.map(([x, y]) => P([ex + d * b * x * r, ey + y * r], -.04)); if (!far) at.ear = P([ex, ey], -.04);
  const D = curve(E([[-.5, -.45], [-.08, -1], [.52, -.9], [.86, -.3], [.7, .4], [.26, .94], [-.3, .98], [-.62, .4]]));
  return fillP(D, C.skin) + clip(D, fillP(curve(E([[-.9, .1], [-.2, .2], [.1, .65], [.7, .3], [1, .6], [.2, 1.4], [-1, 1.1]])), C.skinS, .5)) + line(D, lw * .9, INK) + (small ? "" : brush(E([[.5, -.52], [.1, -.62], [-.18, -.2], [.12, .06], [-.02, .42]]), [.2, .9, 1, .8, .1].map((v) => v * li), INK));
}
// a band of tone inside the contour (idx along the outline, w = its width in hh)
const band = (h, idx, w, dir, col, op) => { const A = idx.map((i) => h.skP[i]), B = idx.map((i, j) => h.P([h.sk[i][0] + dir * w[j], h.sk[i][1] - .004], SKZ[i])).reverse(), n = idx.length; return fillP(curve(A.concat(B), [0, n - 1, n, 2 * n - 1]), col, op); };

// ---------- features ----------
function eye(h, key, sd, C) {
  const { G, X, k, li, small, close, a, Pf, blink: B0_, look } = h, [cx, cy, w, hh] = h.K(key), pr = key === "eyeN" ? sm(38, 80, a) : 0, near = sd < 0 ? 1 : -1, B = B0_, mixp = (A, Z) => A.map((p, i) => L2(p, Z[i], pr)), op = Math.max(0, X.open);
  const U0 = mixp(G.eyeU, G.eyeP), L0 = mixp(G.eyeL, G.eyePL), c = ([u, v]) => Pf([cx + near * u * w, cy + v * hh]), cheer = clamp((X.low - .25) * 2) * (op < .4 ? 1 : 0), shut = (u) => .16 + G.sag * (1 - 4 * u * u) * (1 - 2.2 * cheer) - .1 * cheer;
  const up = ([u, v]) => [u, lerp(lerp(shut(u), v * (op > 1 ? 1 + (op - 1) * .55 : 1), Math.min(1, op)), shut(u), B)], lo = ([u, v]) => [u, lerp(lerp(shut(u), v * (1 - .7 * X.low), clamp(.2 + op * 1.6)), shut(u), B * .9)];
  const U = U0.map(up), L = L0.map(lo), D = curve(U.concat(L.slice(1, -1)).map(c), []), open = Math.min(1, op) * (1 - B); let s = "";
  // the socket: a soft tone over the lid, for him the bag under the eye
  if (!small) s += fillP(curve([...U.map(([u, v]) => c([u * 1.04, Math.min(v, .1) - .2 - .12 * (1 - 4 * u * u) * (G === PA ? 1.5 : 1)])), ...U.slice().reverse().map(c)], [0, 6, 7, 13]), C.skinS, G === PA ? .5 : .28);
  if (G === PA) { const b = X.bag * (small ? .7 : 1), low = (u) => L0.reduce((m, p) => Math.max(m, lo(p)[1] * (1 - (2 * (p[0] - u)) ** 2)), .1); s += fillP(curve([[-.5, .34], [-.18, low(-.18) + .12], [.2, low(.2) + .12], [.54, .3], [.42, .84], [.08, 1.06], [-.3, .84]].map(c), [0, 3]), C.bag, .62 * b); if (!small) s += brush([[.52, .5], [.3, .96], [0, 1.1], [-.26, .92]].map(c), [.2, 1, .8, .1].map((v) => v * li * .85), mix(C.skinS, INK, .45), b); }
  if (open > .04) {
    const rr = lerp(G.iris, G.irisP, pr) * X.iris * (sd > 0 ? .82 + .18 * clamp(w / G.eyeF[0][2]) : 1), ry = G.iris * X.iris, ix = cx + lerp(0, .22 * w, pr) + look[0] * (w * .5 - rr * .82) * lerp(1, look[0] > 0 ? .3 : 1, pr), iy = cy + (.02 + look[1] * .25) * hh + (1 - Math.min(1, op)) * .1 * hh, [x, y] = Pf([ix, iy]), rx = rr * k, r2 = ry * k;
    let q = fillP(D, C.white) + oval(x, y, rx, r2, C.irisD) + oval(x, y + r2 * .05, rx * .84, r2 * .85, C.iris) + (small ? "" : fillP(curve([[-.66, .22], [0, .46], [.66, .22], [.42, .7], [0, .82], [-.42, .7]].map(([p, r]) => [x + p * rx, y + r * r2]), [0, 2]), C.irisL)) + oval(x, y, rx * .48, r2 * .5, TP.E.pin);
    if (close) q += Array.from({ length: 12 }, (_, i) => { const an = i / 12 * 6.283 + .2 * hash(i + 3), r0 = .56, r1 = .74 + .1 * hash(i * 3.1); return brush([[r0, 0], [(r0 + r1) / 2, .02], [r1, 0]].map(([r, d]) => [x + Math.cos(an + d) * r * rx, y + Math.sin(an + d) * r * r2]), [.4, 1, .1].map((v) => v * .004 * k), C.irisD, .8); }).join("");
    const g = G.iris * k * (small ? .34 : .28); q += oval(x - rx * .36, y - r2 * .38, g * lerp(1, .7, pr), g, TP.E.glint) + (small ? "" : oval(x + rx * .36, y + r2 * .36, g * .42, g * .42, TP.E.glint, .85));
    q += fillP(curve([...U.map(c), ...U.slice().reverse().map(([u, v]) => c([u, v + .13]))], [0, 6, 7, 13]), C.whiteS, .75);
    if (X.tear > .05) q += brush(L.map(([u, v]) => c([u, v - .06])), [.1, .8, 1, 1, .8, .1].map((v) => v * .02 * k * X.tear), TP.E.tear, .9);
    s += clip(D, q);
  }
  // lower rim: thin; upper lash line: thick over the iris, a small wing outside
  if (!small || open > .3) s += brush(L.map(c), [.4, .8, 1, 1, .8, .3].map((v) => v * li * (open > .06 ? .8 : .15)), mix(C.skinS, INK, .72));
  const W = G.lash * k * (G === ADA ? 1 + .25 * (1 - open) : 1), end = c([U[0][0] - .07, U[0][1] + .04 + .1 * (1 - open)]);
  s += brush([end, ...U.map(c)], [.08, .75, 1, 1, .92, .7, .4, .15].map((v) => v * W), INK);
  if (G === ADA && !small && a < 62) for (const [i, l] of open > .3 ? [[1, .9]] : [[1, 1], [2, .8]]) { const [u, v] = U[i]; s += brush([c([u, v]), c([u - .11 * l, v + (open > .3 ? -.09 : .13) * l])], [W * .5, .3], INK); }
  if (!small && op < .9 && op > .1 && open > .1) s += brush(U.slice(1, 6).map(([u, v]) => c([u, v - .16])), [.1, .8, 1, .7, .1].map((v) => v * li * .8), mix(C.skinS, INK, .5), .9);
  if (cheer > .2 && !small) s += brush([[-.42, .52], [-.05, .66], [.36, .5]].map(c), [.1, 1, .1].map((v) => v * li * .7), mix(C.skinS, INK, .4), cheer);
  if (X.tear > .04) s += tears(h, c, L, sd, C); return s;
}
function tears(h, c, L, side, C) {   // the track stays, two drops run down it (each eye its own clock); his end in the beard
  const { X, k, li, t, small, seed, G } = h, amt = X.tear * (small ? .8 : 1), n = G === PA ? 1.75 : 2.9, y0 = L[2][1], way = [[-.05, y0 - .02], [-.14, y0 + n * .18], [-.12, y0 + n * .42], [-.02, y0 + n * .72], [.1, y0 + n]], at = (u) => { const x = clamp(u) * 3.999, i = Math.floor(x); return c(L2(way[i], way[i + 1], x - i)); };
  let s = brush([0, .25, .5, .75, .97].map(at), [.7, 1, .9, .7, .1].map((v) => v * .015 * k * amt), TP.E.tear, .6);
  for (const d of [0, .52]) { const p = (((t / 1.9 + d + side * .16 + seed * .13) % 1) + 1) % 1, u = p * p * .55 + p * .45, z = sm(0, .16, p) * (1 - sm(.88, 1, p)) * amt; if (z < .05) continue; const [x, y] = at(u), r = .021 * k * z; const D = curve([[x, y - r * 2.1], [x + r * .75, y - r * .3], [x + r * .7, y + r * .7], [x, y + r], [x - r * .7, y + r * .7], [x - r * .75, y - r * .3]], [0]); s += fillP(D, TP.E.tear) + (small ? "" : line(D, li * .55, C.tearS)); }
  return s;
}
function brow(h, key, sd, C) {
  const { G, X, k, Pf, blink } = h, [cx, cy, w] = h.K(key), f = w / G.eyeN[0][2], near = sd < 0 ? 1 : -1, lift = [X.bo, X.bo * .6 + X.ba * .5, X.ba + (X.bi + X.bo) * .3, X.bi * .75 + X.ba * .3, X.bi], bd = blink * .008 + (X.open < .4 ? .012 : 0) - Math.max(0, X.open - 1) * .03, sk = X.skew * (sd < 0 ? .04 : -.012);
  const pts = G.brow.map(([x, y], i) => Pf([cx + near * (x + X.kn * [0, 0, .003, .012, .02][i]) * f, cy + G.browY + y - lift[i] * 1.15 - sk + bd])), W = G.browW.map((v) => v * k * lerp(1, f, .35)); let s = brush(pts, W, C.brow);
  if (G === PA && !h.small) for (let i = 0; i < 6; i++) { const u = .12 + i * .15, j = Math.min(3, Math.floor(u * 4)), p = L2(pts[j], pts[j + 1], u * 4 - j), l = .034 * k, an = (near * h.s > 0 ? -1.9 : -1.24) + (i - 2.5) * .1 * near * h.s; s += brush([[p[0], p[1] + .012 * k], [p[0] + Math.cos(an) * l, p[1] + Math.sin(an) * l]], [.014 * k, .3], C.brow); }   // bristles break the upper edge
  if (X.kn > .4 && !h.small && Math.abs(cx) < .34) { const q = (x, y) => Pf([cx + near * x * f, cy + y]); s += brush([q(.115, G.browY - .012 - X.bi), q(.108, G.browY + .03 - X.bi), q(.12, G.browY + .066)], [.1, 1, .1].map((v) => v * h.li * .95), mix(C.skinS, INK, .55), clamp(X.kn * 1.2 - .3)); }
  return s;
}
function nose(h, C) {
  const { G, a, Pf, k, X, li, small, s } = h, op = 1 - sm(56, 74, a), pa = G === PA, col = mix(C.skinS, INK, .82), base = G.nose[0]; let p = h.K("nose"); if (a < 16) { const u = .5 + a / 32, z = 2 * u - 1; p = p.map(([x, y], i) => [lerp(i === 3 ? -.0 : .004, x, .35 + .65 * z) , y]); }   // it straightens as the face passes the front
  void base; if (op <= .02) return a < 104 ? brush((pa ? [[.4, .19], [.375, .17], [.362, .196]] : [[.436, .208], [.42, .196], [.408, .21]]).map(Pf), [.2, 1, .2].map((v) => v * li), col) : "";
  let r = fillP(curve([p[0], [p[1][0] - .012, p[1][1]], [p[2][0], p[2][1] + .006], [p[3][0], p[3][1]], [p[3][0] + .004, p[3][1] - .034], [lerp(p[1][0], p[3][0], .45), p[1][1] + .02]].map(Pf), [0, 3]), C.skinS, op * (pa ? .6 : .32));
  r += pa ? brush([L2(p[0], p[1], .25), p[1], [p[2][0] - .012, lerp(p[1][1], p[2][1], .62)], p[2], [lerp(p[2][0], p[3][0], .22), p[2][1] + .036], p[3], [p[3][0] - .018, p[3][1] - .02]].map(Pf), [.15, .8, 1, 1.15, 1.2, .8, .15].map((v) => v * .0135 * h.kl), col, op) : brush([p[0], p[1], [p[2][0], p[2][1] - .004], [lerp(p[2][0], p[3][0], .4), p[3][1] + .008], p[3]].map(Pf), [.15, .85, 1.2, 1.1, .15].map((v) => v * .0125 * h.kl), col, op);
  if (!pa) r += oval(...Pf([p[2][0] - .02, p[2][1] - .045]), .012 * k, .01 * k, C.skinL, .8 * op);
  if (X.nw > .05 && !small) for (const [x0, y0, x1, y1] of [[-.034, -.03, .03, -.05], [-.036, -.002, .024, -.02]]) r += brush([[p[0][0] + x0 - .01, p[0][1] + y0], [p[0][0] + (x0 + x1) / 2 - .01, p[0][1] + (y0 + y1) / 2 - .012], [p[0][0] + x1 - .01, p[0][1] + y1]].map(Pf), [.1, 1, .1].map((v) => v * li * .9), mix(C.skinS, INK, .4), X.nw); void s;
  return r;
}
const three = (v) => (v <= .3 ? lerp(1, .84, v / .3) : v <= .65 ? lerp(.84, 1.08, (v - .3) / .35) : lerp(1.08, .74, (v - .65) / .35));   // talk: small, open, round
function mouth(h, C) {
  const { X, talk, Pf, k, kl, a, li, G, moA: mo } = h; if (a > 112) return ""; const [cx, cy, wn, wf] = h.K("mouth"), pa = G === PA, rd = Math.max(X.mr, sm(.72, 1, talk) * .8), wide = X.mw * lerp(1, three(talk), Math.min(1, talk * 4)), N = 9, prof = sm(60, 85, a), bow = X.ms * .026 * (1 - .4 * prof), up = [], lo = [];
  for (let i = 0; i < N; i++) { const u = i / (N - 1) * 2 - 1, arc = 1 - u * u, wu = u < 0 ? wn : wf, xu = cx + u * wu * wide, y0 = cy + bow * (arc * 2 - 1), cu = Math.sqrt(Math.max(0, arc)), cl = Math.sqrt(Math.max(0, lerp(arc, 1 - u ** 4, X.sq + .2))); up.push([xu, y0 - cu * mo * (.42 + .12 * rd) * (1 - .55 * clamp(X.ms - .4))]); lo.push([xu, y0 + cl * mo * (.66 + .25 * clamp(X.ms - .4))]); }
  if (prof > 0 && mo > .004) for (let i = 0; i < N; i++) { const u = i / (N - 1); lo[i][1] += prof * mo * .2 * (1 - u); up[i][1] += prof * mo * .45 * (1 - u); }
  let s = ""; const dark = mix(C.lip, INK, .66), th = .0145 * kl;
  if (mo > .012) {
    const D = curve([...up, ...lo.slice(1, -1).reverse()].map(Pf), rd > .5 ? [] : [0, N - 1]), [tx, ty] = Pf([cx + (wf - wn) * .2 * wide, Math.max(...lo.map((q) => q[1]))]), tt = clamp(Math.max(X.teeth, (X.ms - .5) * 2) + .5 * talk) * sm(.03, .06, mo);
    s += fillP(D, C.mouth) + clip(D, (mo > .03 ? fillP(curve(egg(tx, ty + .1 * mo * k, (wn + wf) * .4 * wide * k, mo * .42 * k, 4, .04)), C.tongue) : "") + (tt > .05 ? fillP(curve(up.slice(1, 8).map(([x, y]) => Pf([x, y - .012])).concat(up.slice(1, 8).reverse().map(([x, y], i) => Pf([x, y + .026 * Math.sin((i + 1) / 8 * Math.PI) ** .4]))), [0, 6, 7, 13]), C.white, tt) : "")) + line(D, li * 1.25, INK);
    if (!pa && !h.small) s += brush([[cx - wn * .4, Math.max(...lo.map((q) => q[1])) + .034], [cx, Math.max(...lo.map((q) => q[1])) + .04], [cx + wf * .4, Math.max(...lo.map((q) => q[1])) + .034]].map(Pf), [.1, 1, .1].map((v) => v * .011 * k), C.skinS, .8);
  } else {
    s += brush(up.map(Pf), [.25, .7, .95, 1, 1, 1, .95, .7, .25].map((v) => v * th * (1 + .15 * X.press)), dark) + (pa ? "" : brush(up.slice(3, 6).map(([x, y]) => Pf([x, y + .042])), [.1, 1, .1].map((v) => v * .012 * k), C.skinS, .9));
    const g = clamp(Math.max((X.ms - .35) * 1.2, .5 * X.press)); if (g > .05) for (const [i, j] of [[0, 1], [N - 1, N - 2]]) { if (i && prof > .4) continue; const c = up[i], d = Math.sign(up[i][0] - up[j][0]); s += brush([[c[0] - d * .008, c[1] - .014], [c[0] + d * .003, c[1] - .001], [c[0] + d * .012, c[1] + .01]].map(Pf), [.15, 1, .1].map((v) => v * th * .85 * g), dark); }
  }
  return s;
}
const blush = (h, C, key, w) => { const { k, Pf, X, G, seed, small, a, front } = h, p = Pf(h.K(key)), rx = G.blushR * k * (key === "blushF" ? Math.max(.5, front) * w : lerp(1, .95, sm(60, 90, a))), ry = G.blushR * k; return (small ? [[1, .34]] : [[1.4, .1], [1.14, .11], [.88, .12], [.58, .1]]).map(([z, op]) => fillP(curve(egg(p[0], p[1], rx * z * 1.08, ry * z * .84, seed + z * 3, .045, 12)), C.blush, Math.min(1, X.bl * op * 1.45 * w))).join(""); };
const FR = [[-.085, -.034, 1], [-.05, -.056, .8], [-.042, -.008, 1.1], [-.005, -.044, .9], [0, .012, 1], [.04, -.034, 1.15], [.046, .014, .8], [-.078, .022, .8], [.084, -.014, 1], [-.03, .042, .7], [.078, .036, .7], [-.112, -.006, .7]];
function freckles(h, C) {
  const { a, k, small, close, Pf, front } = h; if (a > 112) return ""; const nb = h.K("blush"), fb = h.K("blushF"), ns = h.K("nose")[1], out = [], r0 = (small ? .012 : .0092) * k, put = (cx, cy, sx, [x, y, r], f) => { const p = Pf([cx + x * sx * f, cy - .03 + y]); out.push(`<ellipse cx="${R1(p[0])}" cy="${R1(p[1])}" rx="${R1(r0 * r * Math.max(.6, sx))}" ry="${R1(r0 * r * .86)}"/>`); };
  for (let i = 0; i < (small ? 5 : FR.length); i++) { put(nb[0] + .02, nb[1], 1, FR[i], 1); if (a < 62) put(fb[0] - .012, fb[1], Math.max(.3, front * .95), FR[i], -1); }
  if (a < 70) for (const q of [[-.03, -.03, 1], [.006, -.008, .9], [-.012, -.05, .8], [.026, -.04, .7]].slice(0, small ? 2 : 4)) put(ns[0] - .012, ns[1] + .02, 1, q, 1);
  return `<g fill="${C.freckle}" opacity="${close ? .72 : .85}">${out.join("")}</g>`;
}
const rimOf = (h, runs) => { const { o, k, lw } = h; if (!(o.rim?.a > 0)) return ""; const d = o.rim.side ?? 1, w = Math.max(3.2, .0125 * k); return runs.map((Q) => { const G2 = []; let g = []; for (const q of Q) { if ((q[0] - o.x) * d > .16 * k) g.push(q); else if (g.length) { G2.push(g); g = []; } } if (g.length) G2.push(g); return G2.filter((z) => z.length > 1).map((z) => brush(z.map((q) => [q[0] - d * (lw * .7 + w * .5), q[1] + (lw * .5) * (q[1] < o.y ? .8 : -.2)]), z.map((_, i) => (i === 0 || i === z.length - 1 ? .15 : 1 - .3 * (i % 2)) * w), o.rim.col ?? TP.M.rimW, o.rim.a)).join(""); }).join(""); };
// a loose spike of hair on the outline: ci = place on the cap (0 .. 12), out / along in hh; ink first, then the hair
function flick(h, ci, out, along, w, C, sw = 1) {
  const n = 12, v = ((ci % n) + n) % n, j = Math.floor(v), p = L2(h.capL[j], h.capL[(j + 1) % n], v - j), l = Math.hypot(p[0], p[1] + .05) || 1, nx = p[0] / l, ny = (p[1] + .05) / l, tx = -ny, ty = nx, z = .02, q = (a, b, e = 0) => h.P([p[0] + nx * a + tx * b + h.sway[0] * h.s * e * sw, p[1] + ny * a + ty * b + h.sway[1] * e * sw], z), g = Math.sign(along) || 1;
  const A = [q(-.03, -along * .5), q(out * .4, along * .2, .5), q(out, along, 1.6)]; return brush(A, [w * h.k + h.lw * 1.7, w * h.k * .8 + h.lw * 1.6, .8], INK) + brush([q(-.045, -along * .5 - g * .01), A[1], L2(A[1], A[2], .84)], [w * h.k, w * h.k * .76, .6], C);
}
// the hair's outline in one hand-cut line: soft locks leave the cap and bend down (+c = far side, -c = near side), the tuft at the crown is part of it
function outline(h, amt = 1) {
  const C = h.capL, n = 12, cat = (a, b, c, d, u) => .5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u ** 3), at = (v) => { const w = ((v % n) + n) % n, j = Math.floor(w), g = (i) => C[(i + n) % n]; return [0, 1].map((q) => cat(g(j - 1)[q], g(j)[q], g(j + 1)[q], g(j + 2)[q], w - j)); };
  const put = (v, out, sw = 0) => { const p = at(v), a = at(v - .05), b = at(v + .05), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, w = ((v % n) + n) % n; return h.P([p[0] + (b[1] - a[1]) / l * out + h.sway[0] * h.s * sw, p[1] - (b[0] - a[0]) / l * out + h.sway[1] * sw], w > 3.5 && w < 8.5 ? -.1 : .02); };
  const L = h.G.locks.map(([c, r, o]) => ({ c, r, o: o * amt, lo: Math.min(c, c + r * .56), hi: Math.max(c, c + r * .56) })).sort((a, b) => a.lo - b.lo), pts = [], cor = [], add = (p, c) => { if (c) cor.push(pts.length); pts.push(p); };
  const free = (v) => !L.some((q) => v > q.lo - .22 && v < q.hi + .22), I = Array.from({ length: 24 }, (_, i) => i / 2).filter(free).map((v) => ({ lo: v, v })), all = [...L, ...I].sort((a, b) => a.lo - b.lo);
  for (const q of all) { if (q.v !== undefined) { add(put(q.v, 0)); continue; } const { c, r, o } = q, S = [[put(c, 0), 0], [put(c + r * .5, o * .5, .5), 0], [put(c + r, o, 1.5), 1], [put(c + r * .8, o * .3, .6), 0], [put(c + r * .56, -.004), 1]]; for (const [p, k] of r > 0 ? S : S.reverse()) add(p, k); }
  return curve(pts, cor);
}
// a strand from the parting: out over the round of the skull, then down
const comb = (S, E, side, n = 5) => { const c = [lerp(S[0], E[0], .86) + side * .02, lerp(S[1], E[1], .2)]; return Array.from({ length: n }, (_, i) => { const u = i / (n - 1), v = 1 - u; return [v * v * S[0] + 2 * u * v * c[0] + u * u * E[0], v * v * S[1] + 2 * u * v * c[1] + u * u * E[1]]; }); };
const seam = (h) => { const i = [], [a, b0] = h.G.hem, b = h.G === PA && h.a > 112 ? 17 : b0; for (let j = a; j <= b; j++) i.push(j); return line(curve(i.map((j) => h.hP[j]), h.G.corners.map((c) => c - a), false), h.lw * .82 * (1 - (h.G === PA ? sm(164, 179, h.a) : sm(137, 146, h.a))), INK); };

// ============================== ADA ==============================
const ADAC = () => { const M = TP.M; return { skin: M.skin, skinS: M.skinS, skinL: M.skinL, blush: M.blush, lip: M.lip, freckle: mix(M.blush, M.skinS, .55), hair: M.hair, hairS: M.hairS, hairL: M.hairL, brow: mix(M.hairS, INK, .25), white: TP.E.white, whiteS: mix(TP.E.white, M.skinS, .45), iris: mix(TP.E.iris, "#7a4a2a", .45), irisD: mix(TP.E.iris, INK, .5), irisL: "#96623a", mouth: mix(M.lip, INK, .72), tongue: mix(M.lip, M.blush, .4), tearS: "#7fa6d4" }; };
export function adaHead(o) {
  const h = setup({ owner: "ada", ...o }, ADA, ADA_EXPR, ADA_B0, "awake", "ada"), C = ADAC(), { a, k, K, P, Pf, lw, li, small, X, s, hf, hP, hD, skP, sk, side0 } = h, skD = curve(skP, [0, 15]);
  let f = "";
  if (a < 150) {
    let g = band(h, [14, 13, 12, 11, 10], [.05, .05, .062, .05, .01], 1, C.skinS, .55) + (a < 100 ? band(h, [2, 4, 5, 6, 7, 8, 9], [.01, .022, .026, .026, .024, .02, .006], -1, C.skinL, .85) : "");
    g += `<g transform="translate(0,${R1(.026 * k)})">${fillP(hD, C.skinS, .62)}</g>` + blush(h, C, "blush", 1) + (a < 62 ? blush(h, C, "blushF", 1 - sm(24, 60, a) * .5) : "") + freckles(h, C);
    if (X.nw > .3 && !small) g += "";
    const eN = a < 112 ? eye(h, "eyeN", -1, C) : "", eF = a < 56 ? eye(h, "eyeF", 1, C) : "", br = (a < 112 ? brow(h, "eyeN", -1, C) : "") + (a < 56 ? brow(h, "eyeF", 1, C) : "");
    const op = 1 - sm(50, 78, a), out = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => skP[i]), near = [12, 13].map((i) => skP[i]);
    f = fillP(skD, C.skin) + clip(skD, g + eN + eF + nose(h, C) + mouth(h, C)) + line(curve(out, [], false), lw, INK) + brush([out[10], ...near], [lw, lw * lerp(.3, 1, op), lw * .4 * op + .3], INK) + br;
  }
  // hair: the mass, a cut shade under the crown and along the parting, strands, light strokes
  const part = [hf[0], [lerp(hf[0][0], hf[12][0], .5) + .012, lerp(hf[0][1], hf[12][1], .5)], hf[12]], z = (p) => .24 * h.front * clamp((.1 - p[1]) * 3), Q = (p) => P(p, z(p)), fr = 1 - sm(98, 122, a), bk = sm(112, 134, a);
  const dark = mix(C.hairS, INK, .12), root = (sd) => (sd > 0 ? hf[a < 100 ? 6 : 5] : [lerp(hf[19][0], h.capL[8][0], .55), lerp(hf[19][1], h.capL[8][1], .55)]), end = (sd, v) => (sd > 0 ? L2(hf[9], hf[4], v) : v < .5 ? L2(hf[16], hf[19], v * 2) : L2(hf[20], hf[21], v * 2 - 1)); void root;
  let hs = "";
  hs += fillP(curve([15, 16, 17, 18, 19].map((i) => hP[i]).concat([19, 18, 17, 16, 15].map((i, j) => Q([hf[i][0] - .045 - .015 * (j % 2), hf[i][1] - .03 - .03 * (j > 0 ? 1 : 0)]))), [0, 4, 5, 9]), C.hairS, .42 * fr) + (a < 100 ? fillP(curve([5, 6, 7, 8, 9].map((i) => hP[i]).concat([9, 8, 7, 6, 5].map((i, j) => Q([hf[i][0] + .03 + .01 * (j % 2), hf[i][1] - .02]))), [0, 4, 5, 9]), C.hairS, .42) : "");
  if (!small) {
    const st = (L, w, c, op) => brush(L.map(Q), L.map((_, i) => [.15, .8, 1, .8, .1][i] * w), c, op);
    if (fr > .05) { for (const [sd, u, v, w] of [[-1, .04, .97, 1], [-1, .12, .8, .9], [-1, .24, .62, 1.1], [-1, .38, .46, .9], [-1, .55, .3, 1], [-1, .74, .12, .8], [1, .06, .96, 1], [1, .18, .72, .9], [1, .34, .5, 1], [1, .52, .28, .9], [1, .72, .1, .8]]) { if (sd > 0 && a > 70) continue; hs += st(comb(L2(part[0], part[2], u), end(sd, v), sd), .0085 * k * w, dark, .85 * fr); }
      for (const [sd, u, v, p0] of [[-1, .16, .72, .34], [-1, .3, .56, .3], [1, .24, .62, .36]]) { if (sd > 0 && a > 70) continue; const L = comb(L2(part[0], part[2], u), end(sd, v), sd, 13).slice(Math.round(p0 * 12), Math.round(p0 * 12) + 5); hs += st(L, .017 * k, C.hairL, .95 * fr); } }
    // from behind: down from the parting to the root of each plait
    if (bk > .05) { const B = K("backPart"), c9 = h.capL; for (const sd of [-1, 1]) { const e = sd < 0 ? L2(c9[7], c9[8], .12) : a > 150 ? L2(c9[5], c9[4], .12) : [Math.max(hf[19][0], .2), hf[19][1] + .02], o = sd < 0 ? L2(c9[8], c9[9], .35) : L2(c9[4], c9[3], .35); for (let i = 0; i < 7; i++) { const v = i / 6, u = .02 + .3 * v, S = L2(B[0], B[1], u), G0 = L2(e, o, .25 * (1 - v)), E = [lerp(G0[0], B[2][0], .52 * v ** 1.2), G0[1] - .02 * v], cx = lerp(S[0], E[0], lerp(1.02, .34, v)), cy = lerp(S[1], E[1], lerp(.06, .66, v)), L = Array.from({ length: 13 }, (_, j) => { const w = j / 12, z1 = 1 - w; return [z1 * z1 * S[0] + 2 * w * z1 * cx + w * w * E[0], z1 * z1 * S[1] + 2 * w * z1 * cy + w * w * E[1]]; }), W = (n) => Array.from({ length: n }, (_, j) => Math.sin(Math.PI * (.06 + .9 * j / (n - 1))));
        hs += brush(L.filter((_, j) => j % 3 === 0).map((p) => P(p, -.1)), W(5).map((q) => q * .0095 * k), dark, bk * .9); if (i === 1 || i === 3 || (i === 0 && sd > 0)) hs += brush(L.slice(4, 8).map((p) => P([p[0] - sd * .022, p[1]], -.1)), W(4).map((q) => q * .017 * k), C.hairL, bk * .9); } } }
  }
  if (bk > .05) { const B = K("backPart"); hs += brush(B.map((p) => P(p, -.12)), [.3, 1, .7].map((q) => q * li * 1.3), mix(C.hairS, INK, .5), bk); }
  if (fr > .05) hs += brush(part.map(Q), [.2, .9, .8].map((q) => q * li), mix(C.hairS, INK, .45), fr);
  // the fringe: three soft pointed locks fall from the parting over the forehead (they lag behind the head)
  const wisp = (L, w, sw) => { const V = L.map(([x, y], i) => Q([x + h.sway[0] * s * sw * i, y + h.sway[1] * sw * i])); return brush(V, [.1, .8, 1, .74, .06].map((v, i) => v * w * k + lw * [.1, .7, 1.1, 1.1, .6][i]), INK) + brush(V, [.3, .92, 1, .7, .02].map((v) => v * w * k), C.hair) + (small ? "" : brush(V.slice(1, 4).map(([x, y]) => [x - .006 * k, y]), [.05, .22, .05].map((v) => v * w * k), dark, .8)); };
  const pr = hf[12], fT = hf[10], nT = hf[14], mixQ = (T, u, v, dx = 0) => [lerp(pr[0], T[0], u) + dx, lerp(pr[1], T[1], v)], loose = (a < 72 ? wisp([L2(part[0], part[2], .5), mixQ(nT, .16, -.12), mixQ(nT, .5, .3), mixQ(nT, .62, .72), mixQ(nT, .5, 1.12)], .05, 1) : "") + (a < 50 ? wisp([L2(part[0], part[2], .56), mixQ(fT, .12, -.1), mixQ(fT, .5, .32), mixQ(fT, .72, .75), mixQ(fT, .74, 1.2)], .046, 1) : "");
  const c0 = K("cap")[0], tx = c0[0] - .17 * Math.sin(a * D2R), up = 1 + .5 * clamp(h.o.sniff ?? 0), tufts = [[-.05, -.135, .018, .04], [-.02, -.095, .072, .046], [.025, .07, .034, .034]].map(([x, dx, y, w]) => { const r = [tx + x, c0[1] + .035 + .25 * tx * tx], e = [r[0] + dx + h.sway[0] * s * 1.6, c0[1] - y * up]; return [[r, [r[0] + dx * .2, lerp(r[1], e[1], .62)], [r[0] + dx * .58, e[1] + .004], e], w]; }), tuft = (c, g) => tufts.map(([L, w]) => brush(L.map((p) => P(p, .02)), [1, .8, .5, .04].map((v) => v * w * k + g * (v < .1 ? .7 : 1)), c)).join("");
  const sil = outline(h), under = a > 140 ? "" : fillP(curve([4.1, 4.7, 5.4, 6, 6.6, 7.3, 7.9, 8.3].map((v) => { const j = Math.floor(v), p = L2(h.capL[j], h.capL[j + 1], v - j); return P([p[0] * .88, p[1] * .97 - .01], -.1); }).concat([P([-.3, .05], -.1), P([0, 0], -.1), P([.3, .05], -.1)])), C.hairS, .42 * (1 - sm(50, 84, a))) + (small ? "" : [[8.7, 7.25, .9], [8.2, 7.05, .84], [3.4, 4.85, .9]].map(([c0, c1, z], i) => { if (i === 2 && a > 40) return ""; const at = (v) => { const j = Math.floor(v); return L2(h.capL[j], h.capL[(j + 1) % 12], v - j); }, p = at(c0), q = at(c1), m = L2(at((c0 + c1) / 2), [0, .1], .06); return brush([[p[0] * z, p[1]], [m[0] * z, m[1]], [q[0] * z, q[1] * .97]].map((v) => P(v, -.05)), [.1, 1, .1].map((v) => v * .009 * k), dark, 1 - sm(60, 85, a)); }).join(""));
  const over = a > 72, ears = ear(h, "ear", false, C) + ear(h, "earF", true, C), hairIn = clip(sil, fillP(hD, C.hair) + clip(hD, hs) + seam(h));
  const front = tuft(INK, lw * 1.5) + line(sil, lw * 1.55, INK) + fillP(sil, C.hair) + tuft(C.hair, 0) + clip(sil, under) + (over ? f : ears + f) + hairIn + (over ? ears : "") + loose + rimOf(h, [[5, 4, 3, 2, 1].map((i) => h.cap[i]), [8, 9, 10, 11].map((i) => h.cap[i]), a < 100 && s * (o.rim?.side ?? 1) > 0 ? [3, 4, 5, 6, 7, 8, 9].map((i) => skP[i]) : []]);
  void sk; void side0; void Pf; void hP; finish(h); return { back: "", front, at: h.at };
}

// ============================== PA ==============================
const PAC = () => { const M = TP.M; return { skin: M.pskin, skinS: M.pskinS, skinL: M.pskinL, blush: mix(M.blush, M.pskinS, .4), lip: mix(M.pskinS, M.lip, .4), hair: M.phair, hairS: M.phairS, hairL: M.phairL, brow: mix(M.phairS, INK, .4), bag: mix(M.pskinS, "#6a4a6a", .35), white: mix(TP.E.white, M.pskinL, .12), whiteS: mix(TP.E.white, M.pskinS, .55), iris: mix(TP.E.iris, "#6a4228", .4), irisD: mix(TP.E.iris, INK, .5), irisL: "#8a5a36", mouth: mix(M.lip, INK, .78), tongue: mix(M.lip, M.pskinS, .3), tearS: "#7fa6d4" }; };
export function paHead(o) {
  const h = setup({ owner: "pa", ...o }, PA, PA_EXPR, PA_B0, "tired", "pa"), C = PAC(), { a, k, kl, K, P, Pf, lw, li, small, X, s, hf, hD, skP, jaw, moA } = h, skD = curve(skP, [0, 15]), inkH = INK; let f = "", bd = "";
  const zb = [.05, .1, .12, .16, .2, .24, .26, .24, .2, .12, .02, 0, 0, .04, .14, .24, .3, .33, .3, .24, .16, .06], raw = K("beard"), jw = [0, 0, .15, .5, .85, 1, 1, 1, .85, .5, .15, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], B = raw.map((p, i) => [p[0], p[1] + jaw * jw[i]]);
  if (a < 152) {
    let g = band(h, [14, 13, 12], [.055, .06, .05], 1, C.skinS, .6) + (a < 100 ? band(h, [1, 2, 3, 4, 5], [.016, .02, .026, .03, .02], -1, C.skinL, .75) : "");
    g += `<g transform="translate(0,${R1(.024 * k)})">${fillP(hD, C.skinS, .7)}</g>` + blush(h, C, "blush", .8) + (a < 62 ? blush(h, C, "blushF", .7) : "");
    // the tired face: a hollow cheek line from the nose, two forehead lines
    if (!small && a < 90) { const e = K("eyeN"), nz = K("nose"); g += brush([[nz[3][0] - .026, nz[3][1] - .03], [nz[3][0] - .07, nz[3][1] + .012], [nz[3][0] - .098, nz[3][1] + .06]].map(Pf), [.1, 1, .3].map((v) => v * li), mix(C.skinS, INK, .3), .8); const w = clamp(.25 + X.bi * 14), c = lerp(e[0], K("eyeF")[0], .5), wd = Math.max(.35, h.front); for (const [y, l] of [[-.172, .11], [-.205, .08]]) g += brush([[c - l * wd, y + .012 - X.bi * .3], [c - .02, y - X.bi * .5], [c + l * wd, y + .012 - X.bi * .3]].map(Pf), [.1, 1, .1].map((v) => v * li * .85), mix(C.skinS, INK, .25), w * .8); }
    const eN = a < 108 ? eye(h, "eyeN", -1, C) : "", eF = a < 52 ? eye(h, "eyeF", 1, C) : "";
    f = fillP(skD, C.skin) + clip(skD, g + eN + eF) + line(curve([1, 2, 3, 4, 5, 6, 7, 8].map((i) => skP[i]), a > 60 ? [4] : [], false), lw, INK) + (a < 108 ? brow(h, "eyeN", -1, C) : "") + (a < 52 ? brow(h, "eyeF", 1, C) : "");
  }
  // the beard: one ragged mass over jaw and cheeks, a lip patch, the moustache on top
  { const N = B.length, out = [], cor = []; const push = (p, zz, c) => { if (c) cor.push(out.length); out.push(P(p, zz * (a > 100 ? .5 : 1))); };
    for (let i = 0; i < N; i++) {
      const p = B[i], q = B[(i + 1) % N]; push(p, zb[i], i === 0 || i === 12 || i === 13 || i === 21);
      if (i >= 1 && i <= 10) for (const [u, d] of [[.42, .5], [.62, 1]]) { const m = L2(p, q, u), l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, nx = -(q[1] - p[1]) / l, ny = (q[0] - p[0]) / l, e = d * (.016 + .02 * hash(i * 3.3)) * clamp(l / .07); push([m[0] - nx * e * (d > .9 ? 1 : -.1), m[1] - ny * -e * (d > .9 ? -1 : .1) + (d > .9 ? .012 : 0)], zb[i], d > .9); }   // tufts on the outer edge
      if (i >= 13 && i <= 19 && a < 100) { const m = L2(p, q, .5); push([m[0], m[1] - .012 * hash(i * 1.7)], zb[i], false); } }
    const D = curve(out, cor), sh = (x, y) => P([x, y], .2); let ins = "";
    const mid = K("mouth"), low = [4, 5, 6, 7, 8].map((i) => P(B[i], zb[i])), up = [8, 7, 6, 5, 4].map((i) => { const p = B[i]; return P([lerp(p[0], mid[0], .3), p[1] - .1 - .02 * (i % 2)], zb[i]); }); ins += fillP(curve(low.concat(up), [0, 4, 5, 9]), C.hairS, .8);
    if (!small) for (let i = 0; i < 17; i++) { const u = i / 16, j = 1 + u * 10, q = Math.floor(j), E = L2(B[q], B[Math.min(12, q + 1)], j - q), S = [lerp(mid[0], E[0], .52 + .2 * hash(i)), lerp(mid[1] + .02, E[1], .5 + .2 * hash(i * 1.3))], m = L2(S, E, .5); ins += brush([S, [m[0] + .012 * Math.sign(E[0] - mid[0]), m[1]], L2(S, E, .82)].map((p) => sh(...p)), [.1, 1, .1].map((v) => v * (i % 3 ? li * .8 : .012 * k)), i % 3 ? C.hairL : C.hairS, i % 3 ? .75 : .9); }
    bd = fillP(D, C.hair) + clip(D, ins) + line(D, lw * .9, inkH); }
  let mo = "";
  if (a < 112) {
    const [cx, cy, wn, wf] = K("mouth"), lip = cy + moA * .7 + .03, dn = clamp(moA * 8);
    mo = fillP(curve([[cx - wn * .62 * X.mw, cy + .004], [cx, cy + .0], [cx + wf * .62 * X.mw, cy + .004], [cx + wf * .4, lip + .012], [cx, lip + .02], [cx - wn * .4, lip + .012]].map(Pf), [0, 2]), mix(C.lip, C.skin, .35)) + mouth(h, C) + brush([[cx - wn * .4, lip + .026], [cx, lip + .034], [cx + wf * .4, lip + .026]].map(Pf), [.1, 1, .1].map((v) => v * li * 1.1), INK, .8);
    for (const [d, w0] of [[1, wf], [-1, wn]]) { if (w0 < .02 && a > 60 && d > 0) continue; const w = Math.max(w0, .02) * 1.72 * (1 + .1 * (X.mw - 1)), tip = .036 - X.ms * .018 + .55 * moA * (1 - .4 * clamp(X.ms)), T = (u, v) => Pf([cx + d * u * w, cy - .036 + v - .012 * dn]);
      const pts = [[0, -.026], [.2, -.05], [.5, -.046], [.8, -.012], [1.02, tip + .012], [.82, tip + .004], [.78, tip + .022], [.6, .02 + .15 * tip], [.5, .036], [.32, .018], [.2, .032], [0, .012]], D = curve(pts.map((p) => T(...p)), [0, 4, 6, 8, 10, 11]);
      mo += fillP(D, C.hair) + (small ? "" : clip(D, [.18, .36, .54, .72].map((u, i) => brush([T(u - .06, -.05 + u * u * .03), T(u + .05, -.012 + u * u * .03), T(u + .1, .028 + u * tip)], [.1, 1, .1].map((v) => v * li * .85), i % 2 ? C.hairS : C.hairL, .9)).join(""))) + line(D, lw * .72, INK); }
    if (a > 62) { }
    mo += nose(h, C);
  }
  // hair: tousled, spikes on the outline and over the forehead
  const capC = C.hair, edge = [[.55, .07, .09, .06], [1.35, .055, .1, .055], [2.35, .045, .08, .05], [11.6, .055, -.07, .055], [10.75, .06, -.09, .055], [9.8, .05, -.08, .05], [8.8, .045, -.09, .05], [3.3, .03, .07, .04], [8.1, .04, -.08, .045]].map(([ci, ot, al, w], i) => { const z = 1 - sm(98, 122, a); return z < .03 ? "" : flick(h, ci, ot * z * (1 + .25 * hash(i)), al * z, w * lerp(.6, 1, z), C.hair, .5); }).join(""), sil = outline(h, sm(100, 124, a));
  const Q = (p) => P(p, .24 * h.front * clamp((.1 - p[1]) * 3)); let hs = fillP(curve([15, 16, 17, 18, 19].map((i) => h.hP[i]).concat([19, 18, 17, 16, 15].map((i, j) => Q([hf[i][0] - .05 - .02 * (j % 2), hf[i][1] - .035]))), [0, 4, 5, 9]), C.hairS, .85 * (1 - sm(110, 130, a)));
  if (!small) { const c = [hf[0][0] - .05, -.36]; for (let i = 0; i < 20; i++) { const an = (i / 20) * 360 + 14 * hash(i), r0 = .34 + .16 * hash(i * 2.1), ca = Math.cos(an * D2R), sa = Math.sin(an * D2R), E = [ca * .4, -.12 + sa * .38], S = L2(c, E, r0), T = L2(c, E, r0 + .3 + .15 * hash(i * 1.9)), m = [(S[0] + T[0]) / 2 - sa * .025, (S[1] + T[1]) / 2 + ca * .025]; hs += brush([S, m, T].map((p) => P(p, .02)), [.1, 1, .1].map((v) => v * (i % 3 ? li * 1.1 : .02 * k)), i % 3 ? C.hairL : C.hairS, i % 3 ? .8 : .9); } }
  const nape = a > 118 ? "" : "", over = a > 122, ears = ear(h, "ear", false, C) + ear(h, "earF", true, C), hair = clip(sil, fillP(hD, C.hair) + clip(hD, hs) + seam(h));
  const front = edge + line(sil, lw * 1.8, INK) + fillP(sil, capC) + nape + (over ? f + bd + mo + hair + ears : (a > 20 ? "" : ears) + f + bd + mo + hair + (a > 20 ? ears : "")) + rimOf(h, [[4, 3, 2, 1].map((i) => h.cap[i]), [8, 9, 10, 11].map((i) => h.cap[i]), a < 100 && s * (o.rim?.side ?? 1) > 0 ? [1, 2, 3, 4].map((i) => skP[i]) : []]);
  void kl; finish(h); return { back: "", front, at: h.at };
}
