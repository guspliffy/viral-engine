// Pesta: THE GIRL'S FACE (nine, freckles, watchful grey eyes, pale blond), three states of her hair, one hand-typed face. After design/ref/cast-sheet-v1.jpg, top row. 24 Dec 2026.
// ============================== USAGE ==============================
//   import { girlHead, GIRL_EXPR, blinkAt, jerk } from "./pe-girl-head.mjs";      per frame: PE.resetIds(); PE.mood(..) first      (whole girl: pe-girl.mjs; it calls this)
//   const h = girlHead({ x, y, k, state: "home" | "wild" | "new", yaw, pitch, roll, expr: "hush", look: [1, 0], talk: 0, blink: blinkAt(t, 3), t, dust: 0, rim: { side: 1, col: PE.M.rimW, a: .8 } })  -> { back, front, at }
//   LAYERS    h.back (the wild hair behind neck and shoulders) -> neck, body -> h.front.      home / new: back is empty; the braids hang on the base (people/pesta-girl.mjs), not here
//   x, y      head centre in px, half way between crown and chin.      k = px per hh (crown to chin), 80 .. 760; lashes, iris rays, hair strands come by themselves with the size
//   yaw       + faces screen right: 0 front, 85 profile, 180 from behind; minus = mirrored.      pitch + down, -25 .. 25.      roll any, + clockwise (lying on her cheek: -70); loose hair always falls DOWN THE SCREEN
//   expr      a name | { from, to, u 0..1 } | { name, ...overrides }
//             home:  calm worry hush peek frozen dare strain exposed playDead mama (hope) empty hollow        wild:  walk laugh cluck happySweep wait understand dig stiff        new:  shy sleep wake search birdScream smile
//             overrides: open (upper lid, 0 shut, 1 normal, 1.3 wide), low (lower lid up), bi / bo / ba (brow inner / outer / middle, hh, + up), kn (brows knit), skew, mo (mouth open, hh), sq (wide below), mr (round), ms (corners up + / down -),
//             mw (width), press, iris (size), bl (blush), nw (nose wrinkled), beak (0..1 lips pushed out like a small beak), lx ly (look added), tear, teeth
//   cluck     0..1 the beak opens (the call: 0 -> 1 -> 0 in about 0.12 s), works on every expr.      talk 0..1 works on every expr.      tear 0..1 water on the lid, a wet track, drops that run.      blink 0..1
//   look      [lx, ly] -1..1 in SCREEN directions
//   dust      0..1 grey dust on hair and face (shots 12-17); tears wash a clean track
//   past      (t) => ({ x, y, roll }): where this head was, loose hair lags behind it.      drag [x, y] hh = the same by hand (a jerk, a wind)
//   jerk(t, seed, amp = 1) -> { yaw, pitch, roll } (deg) to ADD to the head: a bird's small quick turns (2-3 frames) with stops of 0.35 .. 1 s between them
//   at = { crown, chin, mouth, teeth, nose, eyeL, eyeR (screen left / right), ear, neckTop, nape, jawF, top (where a bird sits) } screen px
// ===================================================================
import * as PE from "../../legend-pe-look.mjs";
import { curve, brush } from "./sk-inga-head.mjs";
import { logHead } from "../../limbs.mjs";
const { lerp, clamp, hash, mix, uid, INK } = PE;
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
const FACE = {
  // 0 far temple* 1 brow 2 eye 3 bridge 4 cheek / nose tip 5 nose base 6 upper lip 7 lower lip 8 chin front 9 10 chin 11 12 near jaw 13 under the ear 14 near temple 15*
  skin: [
    [[.2, -.36], [.34, -.2], [.37, -.06], [.38, .04], [.386, .13], [.38, .205], [.36, .275], [.322, .344], [.268, .404], [.156, .472], [0, .494], [-.156, .472], [-.322, .344], [-.386, .13], [-.37, -.06], [-.2, -.36]],
    [[.3, -.36], [.366, -.18], [.38, -.06], [.382, .03], [.392, .115], [.386, .19], [.364, .262], [.33, .332], [.278, .402], [.2, .462], [.094, .495], [-.07, .456], [-.196, .356], [-.258, .22], [-.23, 0], [-.05, -.36]],
    [[.33, -.34], [.418, -.17], [.424, -.05], [.414, .06], [.468, .168], [.438, .216], [.448, .268], [.428, .314], [.43, .366], [.38, .45], [.26, .495], [.085, .46], [-.012, .39], [-.055, .28], [0, 0], [.1, -.34]],
    [[.33, -.3], [.398, -.15], [.418, -.03], [.424, .055], [.456, .15], [.432, .2], [.422, .26], [.408, .31], [.384, .36], [.336, .42], [.25, .452], [.17, .42], [.13, .36], [.12, .25], [.16, 0], [.25, -.28]],
    [[.3, -.3], [.36, -.15], [.38, -.03], [.38, .06], [.38, .13], [.37, .2], [.36, .24], [.35, .26], [.34, .28], [.32, .3], [.3, .3], [.28, .3], [.27, .28], [.26, .2], [.26, 0], [.26, -.28]]],
  // eyes: cx, cy, width, height
  eyeN: [[-.176, .092, .172, .152], [-.038, .092, .168, .152], [.306, .092, .092, .15], [.42, .09, .03, .14], [.42, .09, .02, .14]],
  eyeF: [[.176, .092, .172, .152], [.272, .094, .128, .146], [.43, .09, .02, .13], [.5, .09, .02, .13], [.5, .09, .02, .13]],
  eyeU: [[-.5, .1], [-.415, -.24], [-.2, -.45], [.06, -.5], [.31, -.38], [.47, -.1], [.5, .12]], eyeL: [[.5, .12], [.41, .37], [.16, .5], [-.14, .5], [-.4, .36], [-.5, .1]], eyeP: [[-.5, .06], [-.34, -.32], [-.06, -.48], [.24, -.5], [.46, -.42], [.54, -.18], [.5, .06]], eyePL: [[.5, .06], [.48, .34], [.3, .48], [0, .44], [-.3, .28], [-.5, .06]],
  iris: .061, irisP: .038, lash: .0205, sag: .22,
  brow: [[-.092, .03], [-.046, .002], [.01, -.01], [.058, -.006], [.09, .012]], browW: [.008, .019, .025, .026, .016], browY: -.14,
  nose: [[[.03, .2], [.036, .218], [.03, .244], [-.034, .238]], [[.168, .165], [.186, .2], [.194, .238], [.112, .256]], [[.43, .1], [.45, .14], [.47, .17], [.45, .2]], [[.43, .1], [.43, .15], [.43, .19], [.43, .22]], [[.4, .1], [.4, .15], [.4, .19], [.4, .22]]],
  mouth: [[0, .362, .09, .09], [.11, .362, .092, .068], [.408, .334, .084, .014], [.41, .33, .02, 0], [.36, .3, .01, 0]],
  ear: [[-.392, .14, .98], [-.31, .14, 1.08], [-.045, .145, 1.12], [.17, .15, .95], [.4, .16, .2]], earF: [[.392, .14, .98], [.37, .12, .05], [.4, .1, .3], [.2, .1, .3], [-.33, .15, .6]], earR: .104,
  blush: [[-.236, .232], [-.092, .234], [.24, .246], [.38, .25], [.38, .25]], blushF: [[.236, .232], [.318, .234], [.5, .24], [.5, .25], [.5, .25]], blushR: .09,
  neck: [[0, .44], [.02, .44], [-.03, .4], [-.02, .4], [0, .42]], nape: [[0, .44], [-.14, .42], [-.2, .4], [-.12, .42], [0, .47]],
  corners: [5, 9, 10, 12, 14, 15, 19], hem: [5, 19],
  backPart: [[[0, -.5], [0, -.5], [0, -.5]], [[-.1, -.49], [-.12, -.48], [-.14, -.47]], [[-.3, -.42], [-.36, -.35], [-.42, -.26]], [[-.12, -.485], [-.32, -.1], [-.24, .36]], [[0, -.49], [.008, -.05], [0, .4]]],
};
// all of the hair, behind the face. 0 crown 1-4 far side 5 far low 6 under 7 near low 8-11 near side up
const CAP = [
  sym([[0, -.5], [.19, -.47], [.35, -.362], [.436, -.17], [.446, .05], [.36, .27], [0, .3]]),
  [[.03, -.503], [.2, -.474], [.34, -.378], [.43, -.215], [.448, -.02], [.37, .26], [.02, .32], [-.3, .33], [-.448, .12], [-.43, -.14], [-.33, -.355], [-.165, -.476]],
  [[0, -.5], [.17, -.47], [.318, -.386], [.408, -.262], [.41, -.13], [.2, .05], [0, .28], [-.19, .345], [-.41, .2], [-.475, -.01], [-.41, -.27], [-.21, -.456]],
  [[0, -.5], [.18, -.466], [.335, -.355], [.42, -.19], [.41, .02], [.27, .26], [.05, .36], [-.22, .37], [-.41, .22], [-.48, .02], [-.415, -.25], [-.21, -.458]],
  sym([[0, -.5], [.19, -.468], [.35, -.36], [.435, -.17], [.446, .05], [.34, .28], [0, .36]])];
// the front of the hair. 0-4 outside, 5 far tail* 6 7 8 far edge 9 slit* 10 tip* 11 12 parting* 13 14 tip* 15 slit* 16 17 18 near edge 19 near tail* 20-23 outside
const LOOSE = [   // home, wild: a loose fringe that falls to both sides of a crooked parting
  [[0, -.5], [.19, -.47], [.35, -.362], [.436, -.17], [.444, -.03], [.352, .08], [.35, 0], [.336, -.045], [.296, -.085], [.176, -.165], [.19, -.08], [.082, -.215], [0, -.335], [-.082, -.215], [-.19, -.08], [-.176, -.165], [-.296, -.085], [-.336, -.045], [-.35, 0], [-.352, .08], [-.444, -.03], [-.436, -.17], [-.35, -.362], [-.19, -.47]],
  [[.03, -.503], [.2, -.474], [.34, -.378], [.43, -.215], [.448, -.03], [.39, .2], [.394, .1], [.386, .02], [.35, -.09], [.29, -.17], [.292, -.075], [.236, -.2], [.165, -.32], [.108, -.19], [.0, -.07], [.03, -.165], [-.1, -.11], [-.2, -.02], [-.228, .03], [-.236, .1], [-.32, -.03], [-.44, -.06], [-.33, -.355], [-.165, -.476]],
  [[0, -.5], [.17, -.47], [.318, -.386], [.408, -.262], [.43, -.205], [.424, -.165], [.416, -.17], [.408, -.175], [.396, -.18], [.372, -.205], [.4, -.06], [.336, -.15], [.29, -.235], [.258, -.12], [.196, 0], [.186, -.11], [.118, -.03], [.062, .05], [.046, .11], [.038, .17], [-.09, .02], [-.27, .3], [-.465, -.06], [-.3, -.4]],
  [[0, -.5], [.18, -.466], [.335, -.355], [.42, -.19], [.44, -.1], [.43, .01], [.418, -.03], [.41, -.05], [.4, -.06], [.386, -.07], [.382, -.01], [.35, -.04], [.33, -.06], [.312, 0], [.292, .06], [.284, .02], [.266, .06], [.256, .1], [.252, .14], [.246, .2], [.1, .3], [-.34, .3], [-.47, -.1], [-.3, -.41]],
  [[0, -.5], [.19, -.468], [.35, -.36], [.435, -.17], [.448, 0], [.446, .03], [.446, .05], [.444, .07], [.44, .09], [.436, .11], [.43, .13], [.422, .15], [.414, .17], [.404, .19], [.394, .21], [.384, .23], [.372, .25], [.36, .265], [.35, .28], [.334, .296], [0, .34], [-.33, .29], [-.446, .05], [-.3, -.41]]];
const COMBED = [   // new: a straight middle parting, both halves combed behind the ears
  [[0, -.5], [.19, -.47], [.35, -.362], [.436, -.17], [.444, -.02], [.39, .05], [.376, -.03], [.352, -.075], [.314, -.118], [.258, -.16], [.188, -.205], [.092, -.268], [0, -.352], [-.092, -.268], [-.188, -.205], [-.258, -.16], [-.314, -.118], [-.352, -.075], [-.376, -.03], [-.39, .05], [-.444, -.02], [-.436, -.17], [-.35, -.362], [-.19, -.47]],
  [[.03, -.503], [.2, -.474], [.34, -.378], [.43, -.215], [.446, -.05], [.392, .02], [.384, -.04], [.372, -.08], [.35, -.118], [.316, -.162], [.274, -.212], [.222, -.274], [.165, -.346], [.09, -.262], [.012, -.2], [-.06, -.154], [-.122, -.112], [-.172, -.07], [-.21, -.02], [-.236, .05], [-.32, .03], [-.44, -.02], [-.33, -.355], [-.165, -.476]],
  [[0, -.5], [.17, -.47], [.318, -.386], [.408, -.262], [.426, -.23], [.422, -.2], [.416, -.215], [.41, -.226], [.402, -.238], [.39, -.25], [.374, -.266], [.35, -.29], [.318, -.318], [.262, -.23], [.206, -.17], [.158, -.122], [.114, -.076], [.074, -.03], [.04, .02], [.01, .09], [-.09, .06], [-.27, .27], [-.465, -.04], [-.3, -.4]],
  [[0, -.5], [.18, -.466], [.335, -.355], [.42, -.19], [.44, -.12], [.428, -.06], [.42, -.075], [.413, -.085], [.404, -.095], [.394, -.1], [.38, -.096], [.362, -.08], [.344, -.058], [.326, -.03], [.31, 0], [.296, .03], [.282, .064], [.27, .1], [.26, .14], [.25, .19], [.1, .28], [-.34, .28], [-.47, -.08], [-.3, -.41]],
  LOOSE[4]];
const G_HOME = { ...FACE, cap: CAP, hairF: LOOSE, asym: { 9: [-.06, .0], 10: [-.05, -.005], 11: [-.075, .01], 12: [-.105, 0], 13: [-.098, -.03], 14: [-.085, .004], 15: [-.09, .02], 16: [-.02, .02] }, locks: [[1.6, .8, .07], [3.0, .6, .03], [3.9, .6, .05], [10.9, -.8, .03], [9.1, -.7, .045], [8.3, -.62, .05]] };
const G_WILD = { ...G_HOME, cap: CAP.map((c) => c.map(([x, y], i) => [x * 1.075, i === 0 || i === 1 || i === 11 ? y * 1.05 : y * 1.03])), hairF: LOOSE.map((c, j) => c.map(([x, y], i) => (i < 5 || i > 19 ? [x * 1.075, y * (i < 2 || i > 22 ? 1.05 : 1.03)] : j < 3 && (i === 10 || i === 14) ? [x, y - .01] : [x, y]))), asym: { ...G_HOME.asym, 9: [.068, .05], 10: [.0, -.03], 14: [-.085, -.03] },
  locks: [[1.0, .8, .06], [1.9, .75, .085], [2.7, .6, .07], [3.45, .6, .09], [4.2, .5, .06], [11.1, -.75, .055], [10.2, -.7, .08], [9.45, -.6, .07], [8.75, -.62, .1], [8.0, -.5, .06]] };
const G_NEW = { ...FACE, cap: CAP, hairF: COMBED, asym: {}, locks: [], corners: [5, 12, 19] };
const STATE = { home: G_HOME, wild: G_WILD, new: G_NEW };
// loose hair that hangs from the head, sorted by its true place round the skull: [phi (0 = face, + = screen right in the front view), y of the root, length, half width, how far it stands off, bend]
const HANG = {
  home: [[-66, -.1, .52, .021, .02, .03], [-60, -.12, .36, .013, .0, -.02], [66, -.1, .46, .02, .02, -.03], [160, .22, .24, .035, .03, .03], [-140, .24, .2, .04, .02, -.04]],
  new: [[-72, -.02, .1, .008, .02, .02], [150, .2, .2, .02, .02, .02]],
  wild: [[-72, -.1, 1.0, .062, .07, .05], [-84, -.02, .82, .07, .13, -.05], [-97, -.08, 1.06, .085, .2, .08], [-112, 0, .92, .085, .22, -.06], [-127, .02, 1.12, .09, .18, .05], [-143, .05, .98, .095, .14, -.05], [-160, .05, 1.1, .1, .1, .04], [-177, .05, .98, .1, .08, -.04], [166, .05, 1.12, .1, .1, .05], [149, .05, .95, .095, .14, -.05], [133, .02, 1.08, .09, .18, .05], [116, 0, .9, .085, .22, .07], [99, -.08, 1.02, .085, .19, -.06], [85, -.02, .76, .07, .12, .06], [73, -.1, .96, .058, .06, -.05]],
};

const SKZ = [.36, .3, .16, .14, .13, .13, .13, .14, .15, .17, .22, .26, .2, .1, .02, .3];


// ---------- expressions ----------
const B0 = { open: 1, low: 0, bi: 0, bo: 0, ba: 0, kn: 0, skew: 0, mo: 0, sq: 0, mr: 0, ms: .15, mw: 1, my: 0, press: 0, bl: .6, tear: 0, wet: 0, iris: 1, lx: 0, ly: 0, nw: 0, teeth: 0, beak: 0 };
export const GIRL_B0 = B0;
export const GIRL_EXPR = {
  calm: { mw: .8 }, smile: { ms: .8, bl: .8, low: .1, bi: .008 }, worry: { open: 1.06, bi: .05, bo: -.03, kn: .7, mo: .032, mw: .8, ms: -.75, teeth: 1, bl: .7 },
  hush: { open: 1.36, low: -.1, bi: .06, bo: 0, ba: .034, kn: .6, iris: .8, ms: -.3, mw: .6, bl: .3 }, peek: { open: 1.2, low: .02, bi: .042, bo: -.004, ba: .016, kn: .45, iris: .84, mw: .6, ms: -.3, bl: .25 }, frozen: { open: 1.28, low: -.05, bi: .036, bo: .008, ba: .028, ms: -.25, mw: .56, iris: .74, bl: .2, mo: .008 },
  dare: { open: .98, low: .2, bi: -.02, bo: .008, ba: -.008, kn: .95, press: .9, mw: .72, ms: -.2, iris: .95, bl: .5 }, strain: { open: .86, low: .3, bi: -.014, bo: .012, ba: .0, kn: 1, press: 1, mw: .7, ms: -.2, nw: .5, bl: .8, iris: .9 },
  exposed: { open: 1.42, low: -.14, bi: .066, bo: .004, ba: .042, kn: .5, mo: .062, mw: .76, ms: -.55, iris: .6, bl: .05 }, playDead: { open: 1.12, low: .02, bi: .05, bo: -.01, ba: .012, kn: .5, press: .7, mw: .56, ms: -.4, iris: .72, bl: .12 },
  mama: { open: 1.12, low: .08, bi: .056, bo: -.02, ba: .01, kn: .5, mo: .016, mw: .62, ms: -.06, bl: .35, iris: 1.05, wet: .4 }, empty: { open: .74, low: .04, bi: .04, bo: -.034, kn: .2, ms: -.4, mw: .68, bl: .08, iris: .95, ly: .2 }, hollow: { open: .86, low: .02, bi: .03, bo: -.026, ms: -.3, mw: .62, bl: .06, iris: .8 },
  walk: { open: .84, low: .16, bi: .012, bo: -.008, kn: .3, ms: -.35, mw: .72, bl: .7 }, laugh: { open: .78, low: .42, bi: .026, bo: .004, ba: .02, mo: .12, mw: 1.3, ms: 1.2, teeth: 1, bl: 1 }, cluck: { open: 1.14, low: .02, bi: .022, ba: .014, beak: 1, mw: .5, iris: .92, bl: .7 },
  happySweep: { open: .9, low: .24, bi: .012, ba: .008, ms: .95, mw: 1.02, bl: 1, press: .3 }, wait: { open: 1.16, low: .04, bi: .034, bo: .004, ba: .02, skew: .3, ms: .5, mw: .8, bl: .7 }, understand: { open: 1.34, low: -.02, bi: .07, bo: -.014, ba: .02, kn: .8, mo: .03, mw: .74, ms: -.9, iris: .7, bl: .05, wet: .5 },
  dig: { open: .74, low: .34, bi: -.026, bo: .006, ba: -.012, kn: 1, press: 1, mw: .86, ms: -.5, nw: .7, bl: .9 }, stiff: { open: 1.22, low: 0, bi: .04, bo: -.004, ba: .014, kn: .5, mw: .58, ms: -.4, iris: .76, bl: .25 },
  shy: { open: .96, low: .14, bi: .034, bo: -.012, ms: .35, mw: .62, lx: -.15, ly: .15, bl: 1 }, sleep: { open: 0, low: .06, bi: .012, bo: -.004, ba: .006, ms: .4, mw: .76, bl: .9 }, wake: { open: .5, low: .14, bi: .01, ms: .15, mw: .7, bl: .8 },
  search: { open: 1.34, low: -.06, bi: .05, bo: .002, ba: .03, kn: .6, mo: .026, mw: .7, ms: -.6, iris: .7, bl: .2 }, birdScream: { open: .92, low: .34, bi: .07, bo: -.04, ba: .002, kn: 1, mo: .27, mw: 1.2, ms: -.4, sq: .75, mr: .15, teeth: 1, tear: 1, bl: 1, nw: .5, iris: .82 },
};

function expression(T, b0, e, def) {
  const one = (q) => { if (q == null) return { ...b0, ...T[def] }; if (typeof q === "string") { if (!T[q]) throw new Error(`pe-girl-head: no expr "${q}" (have ${Object.keys(T).join(", ")})`); return { ...b0, ...T[q] }; } if (q.from !== undefined) return expression(T, b0, q, def); return { ...b0, ...(q.name ? one(q.name) : T[def]), ...q }; };
  if (e && typeof e === "object" && e.from !== undefined) { const a = one(e.from), b = one(e.to), u = clamp(e.u ?? 0), o = {}; for (const q in b0) o[q] = lerp(a[q], b[q], u); return o; } return one(e);
}

// ---------- the shared head: places, lines, contour ----------
function setup(o, G, T, b0, def, who) {
  const M = PE.M, k = o.k ?? 200, t = o.t ?? 0, seed = o.seed ?? 1, small = k < 170, close = k >= 480, X = expression(T, b0, o.expr, def); if (o.tear != null) X.tear = o.tear; X.tear = Math.max(X.tear, X.wet * .8); if (o.cluck != null) { const c = clamp(o.cluck); X.beak = Math.max(X.beak, Math.min(1, c * 4)); X.mo = Math.max(X.mo * (1 - X.beak), .075 * c); }
  const yaw = (((o.yaw ?? 0) + 540) % 360 + 360) % 360 - 180, s = yaw < 0 ? -1 : 1, a = Math.abs(yaw), pitch = o.pitch ?? 0, roll = o.roll ?? 0, cr = Math.cos(roll * D2R), sr = Math.sin(roll * D2R), sp = Math.sin(pitch * D2R), front = Math.max(0, Math.cos(a * D2R));
  const P = ([x, y], z = 0) => { const yy = y + sp * z * .85, xx = x * s; return [o.x + (xx * cr - yy * sr) * k, o.y + (xx * sr + yy * cr) * k]; }, zf = (x, y) => .36 * Math.sqrt(Math.max(.05, 1 - (y / .75) ** 2)) * (.35 + .65 * front) + .04, Pf = (p) => P(p, zf(p[0], p[1])), K = (q) => keyed(G[q], a);
  const lw = Math.max(3.2, .021 * k * (close ? .86 : 1)), li = Math.max(1.6, .0115 * k * (close ? .82 : 1)), talk = clamp(o.talk ?? 0), blink = clamp(o.blink ?? 0), side0 = sm(0, 16, a);
  const lk = o.look ?? [0, 0], look = [clamp((lk[0] * cr + lk[1] * sr) * s + X.lx * side0, -1.15, 1.15), clamp(-lk[0] * sr + lk[1] * cr + X.ly, -1.15, 1.15)];
  let sway = [Math.sin(t * 1.5 + seed) * .006, 0]; if (o.past) { const q = o.past(t - .1); sway = [sway[0] + clamp((q.x - o.x) / k * .5 + (roll - (q.roll ?? roll)) * -.004, -.07, .07), clamp(((q.y ?? o.y) - o.y) / k * .4, -.07, .07)]; } if (o.drag) sway = [sway[0] + o.drag[0], sway[1] + o.drag[1]];
  // the contour; in profile the nose comes late, so it never swells out of a round cheek
  const sk = K("skin").map((p) => [...p]); if (a > 30 && a < 85) { const w = (a - 30) / 55, v = w ** 2.4; for (const i of [2, 3, 4, 5, 6, 7, 8]) { const A = G.skin[1][i], B = G.skin[2][i]; sk[i] = [lerp(A[0], B[0], i === 4 ? v : lerp(v, w, .5)), lerp(A[1], B[1], w)]; } }
  const moA = X.mo + talk * .05 * (1 - .5 * sm(.05, .12, X.mo)), jaw = moA * .42; for (const [i, w] of [[7, .15], [8, .5], [9, .95], [10, 1], [11, .8], [12, .3]]) sk[i][1] += jaw * w;
  const bk = X.beak * sm(40, 80, a); if (bk) { sk[6][0] += .05 * bk; sk[7][0] += .038 * bk; sk[6][1] += .012 * bk; sk[7][1] += .006 * bk; }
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
  const { K, P, a, G, lw, li, small, at } = h, [ex, ey, es] = K(key); if (far ? a > 11.5 && a < 152 : a > 168) return ""; if (a > 156) return ""; const r = G.earR * es * (1 - sm(146, 158, a)) * (far ? 1 - sm(3, 12, a) : 1), d = far ? 1 : -1, b = a > 100 ? -1 : 1;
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
  // the socket: a soft tone over the lid
  if (!small) s += fillP(curve([...U.map(([u, v]) => c([u * 1.04, Math.min(v, .1) - .2 - .12 * (1 - 4 * u * u)])), ...U.slice().reverse().map(c)], [0, 6, 7, 13]), C.skinS, .28);
  if (open > .04) {
    const rr = lerp(G.iris, G.irisP, pr) * X.iris * (sd > 0 ? .82 + .18 * clamp(w / G.eyeF[0][2]) : 1), ry = G.iris * X.iris, ix = cx + lerp(0, .22 * w, pr) + look[0] * (w * .5 - rr * .82) * lerp(1, look[0] > 0 ? .3 : 1, pr), iy = cy + (.02 + look[1] * .25) * hh + (1 - Math.min(1, op)) * .1 * hh, [x, y] = Pf([ix, iy]), rx = rr * k, r2 = ry * k;
    let q = fillP(D, C.white) + oval(x, y, rx, r2, C.irisD) + oval(x, y + r2 * .05, rx * .84, r2 * .85, C.iris) + (small ? "" : fillP(curve([[-.66, .22], [0, .46], [.66, .22], [.42, .7], [0, .82], [-.42, .7]].map(([p, r]) => [x + p * rx, y + r * r2]), [0, 2]), C.irisL)) + oval(x, y, rx * .48, r2 * .5, PE.E.pin);
    if (close) q += Array.from({ length: 12 }, (_, i) => { const an = i / 12 * 6.283 + .2 * hash(i + 3), r0 = .56, r1 = .74 + .1 * hash(i * 3.1); return brush([[r0, 0], [(r0 + r1) / 2, .02], [r1, 0]].map(([r, d]) => [x + Math.cos(an + d) * r * rx, y + Math.sin(an + d) * r * r2]), [.4, 1, .1].map((v) => v * .004 * k), C.irisD, .8); }).join("");
    const g = G.iris * k * (small ? .34 : .28); q += oval(x - rx * .36, y - r2 * .38, g * lerp(1, .7, pr), g, PE.E.glint) + (small ? "" : oval(x + rx * .36, y + r2 * .36, g * .42, g * .42, PE.E.glint, .85));
    q += fillP(curve([...U.map(c), ...U.slice().reverse().map(([u, v]) => c([u, v + .13]))], [0, 6, 7, 13]), C.whiteS, .75);
    if (X.tear > .05) q += brush(L.map(([u, v]) => c([u, v - .06])), [.1, .8, 1, 1, .8, .1].map((v) => v * .02 * k * X.tear), PE.E.tear, .9);
    s += clip(D, q);
  }
  // lower rim: thin; upper lash line: thick over the iris, a small wing outside
  if (!small || open > .3) s += brush(L.map(c), [.4, .8, 1, 1, .8, .3].map((v) => v * li * (open > .06 ? .8 : .15)), mix(C.skinS, INK, .72));
  const W = G.lash * k * (1 + .25 * (1 - open)), end = c([U[0][0] - .07, U[0][1] + .04 + .1 * (1 - open)]);
  s += brush([end, ...U.map(c)], [.08, .75, 1, 1, .92, .7, .4, .15].map((v) => v * W), INK);
  if (!small && a < 62) for (const [i, l] of open > .3 ? [[1, .9]] : [[1, 1], [2, .8]]) { const [u, v] = U[i]; s += brush([c([u, v]), c([u - .11 * l, v + (open > .3 ? -.09 : .13) * l])], [W * .5, .3], INK); }
  if (!small && op < .9 && op > .1 && open > .1) s += brush(U.slice(1, 6).map(([u, v]) => c([u, v - .16])), [.1, .8, 1, .7, .1].map((v) => v * li * .8), mix(C.skinS, INK, .5), .9);
  if (cheer > .2 && !small) s += brush([[-.42, .52], [-.05, .66], [.36, .5]].map(c), [.1, 1, .1].map((v) => v * li * .7), mix(C.skinS, INK, .4), cheer);
  if (X.tear > .04) s += tears(h, c, L, sd, C); return s;
}
function tears(h, c, L, side, C) {   // the track stays, two drops run down it (each eye its own clock); with dust they wash it off
  const { X, k, li, t, small, seed, G } = h, amt = X.tear * (small ? .8 : 1), n = 2.9, y0 = L[2][1], way = [[-.05, y0 - .02], [-.14, y0 + n * .18], [-.12, y0 + n * .42], [-.02, y0 + n * .72], [.1, y0 + n]], at = (u) => { const x = clamp(u) * 3.999, i = Math.floor(x), w = L2(way[i], way[i + 1], x - i); return Math.abs(h.roll) > 35 ? w : c(w); };
  if (Math.abs(h.roll) > 35) { const p0 = c([0, y0]), e = .5 * k; way.forEach((w, i) => { way[i] = [p0[0] + Math.sin(i * 1.7) * .012 * k, p0[1] + e * i / 4]; }); }   // on her cheek: they run down the screen, over the nose
  const lead = [0, .25, .5, .75, .97].map(at); let s = (h.o.dust > .05 ? brush(lead, [.8, 1, .9, .8, .3].map((v) => v * .042 * k * amt), C.clean, .75) : "") + brush(lead, [.7, 1, .9, .7, .1].map((v) => v * .015 * k * amt), PE.E.tear, .6);
  for (const d of [0, .52]) { const p = (((t / 1.9 + d + side * .16 + seed * .13) % 1) + 1) % 1, u = p * p * .55 + p * .45, z = sm(0, .16, p) * (1 - sm(.88, 1, p)) * amt; if (z < .05) continue; const [x, y] = at(u), r = .021 * k * z; const D = curve([[x, y - r * 2.1], [x + r * .75, y - r * .3], [x + r * .7, y + r * .7], [x, y + r], [x - r * .7, y + r * .7], [x - r * .75, y - r * .3]], [0]); s += fillP(D, PE.E.tear) + (small ? "" : line(D, li * .55, C.tearS)); }
  return s;
}
function brow(h, key, sd, C) {
  const { G, X, k, Pf, blink } = h, [cx, cy, w] = h.K(key), f = w / G.eyeN[0][2], near = sd < 0 ? 1 : -1, lift = [X.bo, X.bo * .6 + X.ba * .5, X.ba + (X.bi + X.bo) * .3, X.bi * .75 + X.ba * .3, X.bi], bd = blink * .008 + (X.open < .4 ? .012 : 0) - Math.max(0, X.open - 1) * .03, sk = X.skew * (sd < 0 ? .04 : -.012);
  const pts = G.brow.map(([x, y], i) => Pf([cx + near * (x + X.kn * [0, 0, .003, .012, .02][i]) * f, cy + G.browY + y - lift[i] * 1.15 - sk + bd])), W = G.browW.map((v) => v * k * lerp(1, f, .35)); let s = brush(pts, W, C.brow);
  if (X.kn > .4 && !h.small && Math.abs(cx) < .34) { const q = (x, y) => Pf([cx + near * x * f, cy + y]); s += brush([q(.115, G.browY - .012 - X.bi), q(.108, G.browY + .03 - X.bi), q(.12, G.browY + .066)], [.1, 1, .1].map((v) => v * h.li * .95), mix(C.skinS, INK, .55), clamp(X.kn * 1.2 - .3)); }
  return s;
}
function nose(h, C) {
  const { G, a, Pf, k, X, li, small, s } = h, op = 1 - sm(56, 74, a), pa = false, col = mix(C.skinS, INK, .82), base = G.nose[0]; let p = h.K("nose"); if (a < 16) { const u = .5 + a / 32, z = 2 * u - 1; p = p.map(([x, y], i) => [lerp(i === 3 ? -.0 : .004, x, .35 + .65 * z) , y]); }   // it straightens as the face passes the front
  void base; if (op <= .02) return a < 104 ? brush((pa ? [[.4, .19], [.375, .17], [.362, .196]] : [[.436, .208], [.42, .196], [.408, .21]]).map(Pf), [.2, 1, .2].map((v) => v * li), col) : "";
  let r = fillP(curve([p[0], [p[1][0] - .012, p[1][1]], [p[2][0], p[2][1] + .006], [p[3][0], p[3][1]], [p[3][0] + .004, p[3][1] - .034], [lerp(p[1][0], p[3][0], .45), p[1][1] + .02]].map(Pf), [0, 3]), C.skinS, op * (pa ? .6 : .32));
  r += pa ? brush([L2(p[0], p[1], .25), p[1], [p[2][0] - .012, lerp(p[1][1], p[2][1], .62)], p[2], [lerp(p[2][0], p[3][0], .22), p[2][1] + .036], p[3], [p[3][0] - .018, p[3][1] - .02]].map(Pf), [.15, .8, 1, 1.15, 1.2, .8, .15].map((v) => v * .0135 * h.kl), col, op) : brush([p[0], p[1], [p[2][0], p[2][1] - .004], [lerp(p[2][0], p[3][0], .4), p[3][1] + .008], p[3]].map(Pf), [.15, .85, 1.2, 1.1, .15].map((v) => v * .0125 * h.kl), col, op);
  if (!pa) r += oval(...Pf([p[2][0] - .02, p[2][1] - .045]), .012 * k, .01 * k, C.skinL, .8 * op);
  if (X.nw > .05 && !small) for (const [x0, y0, x1, y1] of [[-.034, -.03, .03, -.05], [-.036, -.002, .024, -.02]]) r += brush([[p[0][0] + x0 - .01, p[0][1] + y0], [p[0][0] + (x0 + x1) / 2 - .01, p[0][1] + (y0 + y1) / 2 - .012], [p[0][0] + x1 - .01, p[0][1] + y1]].map(Pf), [.1, 1, .1].map((v) => v * li * .9), mix(C.skinS, INK, .4), X.nw); void s;
  return r;
}
const three = (v) => (v <= .3 ? lerp(1, .84, v / .3) : v <= .65 ? lerp(.84, 1.08, (v - .3) / .35) : lerp(1.08, .74, (v - .65) / .35));   // talk: small, open, round
function mouth(h, C) {
  const { X, talk, Pf, k, kl, a, li, G, moA: mo } = h; if (a > 112) return ""; const [cx, cy, wn, wf] = h.K("mouth"), pa = false, rd = Math.max(X.mr, sm(.72, 1, talk) * .8), wide = X.mw * lerp(1, three(talk), Math.min(1, talk * 4)), N = 9, prof = sm(60, 85, a), bow = X.ms * .026 * (1 - .4 * prof), up = [], lo = [];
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
const rimOf = (h, runs) => { const { o, k, lw } = h; if (!(o.rim?.a > 0)) return ""; const d = o.rim.side ?? 1, w = Math.max(3.2, .0125 * k); return runs.map((Q) => { const G2 = []; let g = []; for (const q of Q) { if ((q[0] - o.x) * d > .16 * k) g.push(q); else if (g.length) { G2.push(g); g = []; } } if (g.length) G2.push(g); return G2.filter((z) => z.length > 1).map((z) => brush(z.map((q) => [q[0] - d * (lw * .7 + w * .5), q[1] + (lw * .5) * (q[1] < o.y ? .8 : -.2)]), z.map((_, i) => (i === 0 || i === z.length - 1 ? .15 : 1 - .3 * (i % 2)) * w), o.rim.col ?? PE.M.rimW, o.rim.a)).join(""); }).join(""); };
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
const seam = (h) => { const i = [], [a, b0] = h.G.hem, b = b0; for (let j = a; j <= b; j++) i.push(j); return line(curve(i.map((j) => h.hP[j]), h.G.corners.map((c) => c - a), false), h.lw * .82 * (1 - sm(137, 146, h.a)), INK); };
// a bird's head: it sits still, then it is somewhere else
export function jerk(t, seed = 1, amp = 1) {
  const at = (i) => [hash(seed * 5.3 + i * 3.1) * 2 - 1, hash(seed * 2.7 + i * 7.9) * 2 - 1, hash(seed * 9.1 + i * 1.7) * 2 - 1], S = .68, len = (i) => (.15 + .7 * hash(seed + i * 4.3)) * S;
  const i = Math.floor(t / S), t0 = i * S + len(i) * .9, u = clamp((t - t0) / .085), e = u * u * (3 - 2 * u), over = t > t0 + .085 ? .16 * Math.exp(-(t - t0 - .085) * 26) : 0, A = at(i), B = at(i + 1), v = A.map((q, j) => lerp(q, B[j], e + over));
  return { yaw: v[0] * 17 * amp, pitch: v[1] * 7 * amp, roll: v[2] * 9 * amp };
}
// ---------- loose hair: every lock has its place round the skull, falls down the screen, lags behind the head
function locksOf(h, list) {
  const { o, k, t, roll, look: _l, sway, seed } = h, rl = roll * D2R, dn = [-Math.sin(rl), Math.cos(rl)], g = [dn[0] * .22, dn[1] * .22 + .78], gl = Math.hypot(...g), G = [g[0] / gl, g[1] / gl], yaw = h.yaw; void _l;
  const J = o.jerkLag ?? [0, 0];
  return list.map(([phi, y, len, w, off, bend], i) => {
    const a = (phi + yaw) * D2R, x = Math.sin(a), z = Math.cos(a), R0 = .4 * (Math.abs(h.a - 90) < 90 ? 1 + .06 * Math.sin(h.a * D2R) : 1), R = h.P([x * R0 * h.s, y], 0), side = x < 0 ? -1 : 1, ax = Math.min(1, Math.abs(x) * 1.6), N = 6, pts = [], ws = [];
    for (let j = 0; j < N; j++) { const u = j / (N - 1), s = Math.sin(t * 1.4 + i * 1.9 + seed - u * 1.3) * .014 * u, out = off * ax * side * Math.sin(Math.min(1, u * 1.35) * Math.PI * .62) + bend * Math.sin(u * 5.2 + i) * u + s + (sway[0] * 1.5 + J[0]) * u * u, down = len * u + (sway[1] * 1.2 + J[1]) * u * u; pts.push([R[0] + (G[0] * down + G[1] * out) * k, R[1] + (G[1] * down - G[0] * out) * k]); ws.push(2 * w * k * (w < .03 ? [.25, .8, 1, .9, .6, .03] : [.8, 1, 1.02, .86, .52, .03])[j]); }
    return { pts, ws, z, x, i, w };
  });
}
// one group of locks is ONE mass: all ink first, then all fills, then each one's shade, line and light
function drawLocks(h, L, C, inkOnly) {
  const { lw, k, small } = h, fork = (l) => (l.i % 2 || l.w < .05 ? null : (() => { const p = l.pts[3], q = l.pts[5], s = l.i % 4 ? 1 : -1, d = [(q[0] - p[0]) * .8, (q[1] - p[1]) * .8]; return [[p, [p[0] + d[0] * .5 + s * .05 * k, p[1] + d[1] * .5], [p[0] + d[0] + s * .13 * k, p[1] + d[1]]], [.8, .55, .03].map((v) => v * l.w * 1.5 * k)]; })());
  const F = L.map(fork), one = !L.some((l) => l.w < .03), gd = one ? uid("L") : "", ink = one ? `<defs><path id="${gd}" d="${L.map((l, i) => brush(l.pts, l.ws, "") + (F[i] ? brush(...F[i], "") : "")).join("").replace(/<path d="|" fill=""\/>/g, "")}"/></defs><use href="#${gd}" fill="${INK}" stroke="${INK}" stroke-width="${R1(lw * 2)}" stroke-linejoin="round"/>` : L.map((l, i) => brush(l.pts, l.ws.map((v, j) => v + lw * (j === 5 ? .9 : l.w < .03 ? [.2, 1, 1.4, 1.5, 1.4][j] : 2)), INK) + (F[i] ? brush(F[i][0], F[i][1].map((v, j) => v + lw * (j === 2 ? .9 : 1.9)), INK) : "")).join(""); if (inkOnly) return ink;
  const fill = one ? `<use href="#${gd}" fill="${C.hair}"/>` : L.map((l, i) => brush(l.pts, l.ws, C.hair) + (F[i] ? brush(...F[i], C.hair) : "")).join(""), off = (l, d, a, b) => l.pts.slice(a, b).map(([x, y], j) => { const p = l.pts[Math.max(0, a + j - 1)], q = l.pts[Math.min(5, a + j + 1)], n = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [x + (q[1] - p[1]) / n * d * l.ws[a + j], y - (q[0] - p[0]) / n * d * l.ws[a + j]]; });
  const art = small && k < 110 ? "" : L.filter((l) => l.w > .03).map((l) => brush(off(l, h.light * -.3, 0, 6), l.ws.map((v, j) => v * [.1, .34, .4, .36, .4, .4][j]), C.hairS, .5) + brush(off(l, .06 - .14 * (l.i % 2), 1, 6), [.1, .8, 1, .7, .1].map((v) => v * .0085 * k), C.strand, .85) + (l.i % 2 && !small ? brush(off(l, h.light * .24, 1, 5), [.1, .9, .9, .1].map((v) => v * .017 * k), C.hairL, .9) : "")).join("");
  return { ink, fill: fill + art };
}
// ---------- what the forest left in her hair
function feather(h, [x, y], ang, len, C, seed = 0) {
  const L = len * h.k, c = Math.cos(ang * D2R), s = Math.sin(ang * D2R), q = ([u, v]) => [x + (c * u - s * v) * L, y + (s * u + c * v) * L], w = .19, bow = (u) => .05 * Math.sin(u * 3), V = [[.1, 0], [.24, -w * .8], [.45, -w * 1.05], [.66, -w * .86], [.72, -w * .5], [.76, -w * .78], [.92, -w * .34], [1.04, .03], [.9, w * .5], [.66, w * .92], [.58, w * .52], [.54, w * .98], [.32, w * .86], [.18, w * .5]].map(([u, v]) => q([u, v + bow(u)])), D = curve(V, [4, 5, 7, 10, 11]);
  let r = brush([[-.16, .01], [.05, 0], [.2, bow(.2)]].map(q), [h.lw * .7, h.lw * .9, h.lw * .5], INK) + line(D, h.lw * 1.5, INK) + fillP(D, C.feather) + clip(D, fillP(curve([[.05, .02], [.4, bow(.4) + .02], [.75, bow(.75) + .02], [1.05, .04], [.9, .3], [.4, .3]].map(q), [0, 3]), C.featherD, .6)) + brush([[.0, 0], [.35, bow(.35)], [.7, bow(.7)], [.96, .04]].map(q), [.9, 1, .7, .2].map((v) => v * h.li * 1.1), INK, .8);
  if (!h.small) r += [[.3, -1], [.48, -1], [.42, 1], [.62, 1]].map(([u, d]) => brush([q([u, bow(u)]), q([u + .13, d * w * .62])], [h.li * .7, .3], mix(C.featherD, INK, .35))).join(""); void seed; return r;
}
function twig(h, [x, y], ang, len, C, leaf) {
  const L = len * h.k, c = Math.cos(ang * D2R), s = Math.sin(ang * D2R), q = ([u, v]) => [x + (c * u - s * v) * L, y + (s * u + c * v) * L], B = [[[-.1, .02], [.3, -.02], [.62, .03], [1, -.02]], [[.48, 0], [.66, -.14], [.86, -.26]], [[.7, .02], [.84, .13], [.94, .15]]], W = [[1, .9, .75, .5], [.6, .5, .34], [.5, .42, .3]], w = .024 * h.k;
  const e = q([1.02, -.02]), le = leaf ? curve([q([.98, -.02]), q([1.06, -.14]), q([1.24, -.12]), q([1.16, .01])], [0, 2]) : ""; void e;
  return (leaf ? line(le, h.lw * 1.2, INK) + fillP(le, C.leaf) : "") + B.map((b, i) => brush(b.map(q), W[i].map((v) => v * w + h.lw * 1.15), INK)).join("") + B.map((b, i) => brush(b.map(q), W[i].map((v) => v * w), C.twig)).join("") + (h.small ? "" : brush([q([.0, -.0]), q([.3, -.045]), q([.6, .0])], [.2, .3, .1].map((v) => v * w), C.twigL));
}
const STUCK = {   // [kind, phi, y, angle in the front view (deg, 0 = screen right), length, leaf]
  wild: [["f", -52, -.36, -152, .3], ["f", -37, -.31, 132, .25], ["f", 62, -.27, 24, .25], ["t", 40, -.43, -42, .3, 1], ["t", -84, -.05, -196, .28], ["f", 150, -.2, 70, .28], ["f", 205, -.05, 120, .27], ["t", 172, -.36, -60, .26]],
  new: [["f", 86, .02, -62, .3]],
};
function stuck(h, C, behind) {
  return (STUCK[h.state] ?? []).map(([kind, phi, y, ang, len, leaf], i) => {
    const a = (phi + h.yaw) * D2R, x = Math.sin(a), z = Math.cos(a), x0 = Math.sin(phi * D2R); if (behind !== z < -.12) return ""; if (behind && Math.abs(x) < .72) return "";
    const p = h.P([x * .43 * h.s * Math.sqrt(Math.max(.2, 1 - (Math.min(0, y) / .56) ** 2)), y], .1), d = Math.cos(ang * D2R), q = Math.sin(ang * D2R), sg = Math.abs(x0) < .3 || Math.sign(x0) === Math.sign(x) ? 1 : -1, dx = d * sg * lerp(.45, 1, Math.min(1, Math.abs(x) + .25)), an = Math.atan2(q, dx) / D2R + h.roll + (h.sway[0] * 60 + Math.sin(h.t * 1.7 + i) * 1.2);
    return kind === "f" ? feather(h, p, an, len, C, i) : twig(h, p, an, len, C, leaf);
  }).join("");
}

// ============================== THE GIRL ==============================
const colours = (state, dust) => {
  const M = PE.M, d = (c, z = .5, to = M.ash) => (dust > 0 ? mix(c, to, dust * z) : c), hl = state === "wild" ? .06 : 0, H = (c) => (hl ? mix(c, "#b58a4a", hl) : c);
  return { skin: d(M.skin, .34), skinS: d(M.skinS, .34), skinL: d(M.skinL, .34, M.ashL), clean: M.skinL, blush: d(M.blush, .4), lip: d(M.lip2, .3), freckle: d(mix(M.blush, M.skinS, .55), .4), hair: d(H(M.hair), .56), hairS: d(H(M.hairS), .5), hairL: d(M.hairL, .5, M.ashL), strand: mix(d(M.hairS, .5), INK, .22), brow: mix(d(M.hairS, .4), INK, .12), white: PE.E.white, whiteS: mix(PE.E.white, M.skinS, .45), iris: mix(PE.E.irisG, "#74777a", .55), irisD: mix(PE.E.irisG, INK, .66), irisL: mix(PE.E.irisG, "#c9cdca", .5), mouth: mix(M.lip2, INK, .74), tongue: mix(M.lip2, M.blush, .4), tearS: "#7fa6d4",
    feather: M.feather, featherD: M.featherD, twig: mix(M.birchB, M.ropeD, .6), twigL: M.rope, leaf: mix(M.h2, "#6d8f3e", .4), smudge: mix(M.skinS, "#5a4a44", .55), ash: M.ash, ashL: M.ashL };
};
// lips pushed out like a small beak; open = the call
function beak(h, C) {
  const { X, Pf, k, a, li, front } = h; if (a > 112) return ""; const [cx, cy] = h.K("mouth"), o = X.mo, pr = sm(45, 82, a), w = .05 * lerp(1, .62, sm(0, 60, a)), ps = pr * .5;
  if (pr < .5) { const U = [[cx - w, cy], [cx - w * .4, cy - .028 - o * .55], [cx, cy - .018 - o * .5], [cx + w * .4, cy - .028 - o * .55], [cx + w, cy]], L = [[cx + w * .5, cy + .03 + o * .75], [cx, cy + .04 + o * .95], [cx - w * .5, cy + .03 + o * .75]], D = curve(U.concat(L).map(Pf), [0, 4]), I = curve([[cx - w * .66, cy + .003], [cx, cy - .004 - o * .42], [cx + w * .66, cy + .003], [cx, cy + .006 + o * .8]].map(Pf), [0, 2]);
    return `<g transform="translate(0,${R1(.012 * k)})">${fillP(D, C.skinS, .55)}</g>` + fillP(D, mix(C.lip, C.skin, .62)) + (o > .012 ? fillP(I, C.mouth) + line(I, li * .8, INK) : brush([[cx - w * .72, cy], [cx, cy + .006], [cx + w * .72, cy]].map(Pf), [.3, 1, .3].map((v) => v * li * 1.3), INK)) + line(D, li * .8, mix(C.lip, INK, .5)); }
  // from the side: two short lips that part like a bill, the ink of the face runs round them
  const x0 = .4, x1 = .484, y = .292, U = [[x0 - .03, y - .03], [x0 + .04, y - .024 - o * .35], [x1, y - .004 - o * .5], [x0 + .05, y + .0 - o * .1], [x0 - .02, y + .004]], L = [[x0 - .02, y + .004], [x0 + .046, y + .008 + o * .35], [x1 - .012, y + .012 + o * .75], [x0 + .035, y + .03 + o * .7], [x0 - .03, y + .034 + o * .3]], I = curve([[x0 - .025, y + .002], [x1 - .02, y - .002 - o * .46], [x1 - .03, y + .01 + o * .7]].map(Pf), [0, 1, 2]); void ps; void front;
  const Du = curve(U.map(Pf), [0, 2, 4]), Dl = curve(L.map(Pf), [0, 2, 4]), lip = mix(C.lip, C.skin, .66); return (o > .01 ? fillP(I, C.mouth) : "") + line(Dl, li * 1.5, INK) + line(Du, li * 1.5, INK) + fillP(Dl, lip) + fillP(Du, lip) + brush([[x0 - .035, y + .004], [x0 - .06, y + .012]].map(Pf), [li, .3], INK);
}
export function girlHead(o0) {
  const state = o0.state ?? "home", G = STATE[state]; if (!G) throw new Error(`pe-girl-head: no state "${state}"`);
  const o = o0, dust = clamp(o.dust ?? 0), h = setup({ owner: "girl", ...o }, G, GIRL_EXPR, B0, "calm", "girl", o.cluck), C = colours(state, dust), { a, k, K, P, Pf, lw, li, small, X, s, hf, hP, hD, skP } = h, skD = curve(skP, [0, 15]), wild = state === "wild", neu = state === "new"; h.state = state;
  let f = "";
  if (a < 150) {
    let g = band(h, [14, 13, 12, 11, 10], [.05, .05, .062, .05, .01], 1, C.skinS, .5) + (a < 100 ? band(h, [2, 4, 5, 6, 7, 8, 9], [.01, .02, .024, .024, .022, .018, .006], -1, C.skinL, .85) : "");
    g += `<g transform="translate(0,${R1((neu ? .018 : .026) * k)})">${fillP(hD, C.skinS, .58)}</g>` + blush(h, C, "blush", 1) + (a < 62 ? blush(h, C, "blushF", 1 - sm(24, 60, a) * .5) : "") + freckles(h, C);
    const spot = (x, y, rx, ry, c, op, sd) => { const p = Pf([x, y]); return fillP(curve(egg(p[0], p[1], rx * k, ry * k, sd, .2, 9)), c, op); }, nb = K("blush"), fb = K("blushF");
    if (wild) g += spot(nb[0] - .05, nb[1] + .055, .052, .036, C.smudge, .5, 3) + spot(nb[0] + .01, nb[1] + .1, .024, .018, C.smudge, .45, 7) + (a < 55 ? spot(fb[0] + .03 * h.front, fb[1] + .06, .046 * h.front, .028, C.smudge, .5, 5) : "") + spot(K("nose")[0][0] - .06, -.12, .04, .02, C.smudge, .32, 11);
    if (dust > .02) { const N = small ? 5 : 16; g += spot(nb[0] - .05, nb[1] + .02, .09, .05, C.ashL, .4 * dust, 13) + spot(nb[0] + .2, -.07, .12, .035, C.ashL, .42 * dust, 15) + (a < 55 ? spot(fb[0] + .02, fb[1] + .05, .07, .045, C.ashL, .38 * dust, 17) : "") + spot(K("mouth")[0], .44, .08, .03, C.ashL, .4 * dust, 19); for (let i = 0; i < N; i++) { const p = Pf([K("nose")[0][0] + (hash(i * 3.3) - .55) * .56, -.12 + hash(i * 7.1) * .52]); g += oval(p[0], p[1], (.004 + .006 * hash(i * 2.1)) * k, .005 * k, i % 3 ? C.ash : C.ashL, .75 * dust); } }
    const eN = a < 112 ? eye(h, "eyeN", -1, C) : "", eF = a < 56 ? eye(h, "eyeF", 1, C) : "", br = (a < 112 ? brow(h, "eyeN", -1, C) : "") + (a < 56 ? brow(h, "eyeF", 1, C) : "");
    const op = 1 - sm(50, 78, a), out = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => skP[i]), near = [12, 13].map((i) => skP[i]), bk = X.beak > .35;
    f = fillP(skD, C.skin) + clip(skD, g + eN + eF + nose(h, C) + (bk ? (a < 63 ? beak(h, C) : "") : mouth(h, C))) + line(curve(out, [], false), lw, INK) + brush([out[10], ...near], [lw, lw * lerp(.3, 1, op), lw * .4 * op + .3], INK) + br + (bk && a >= 63 ? beak(h, C) : "");
  }
  // hair: the mass, a cut shade under the crown and along the parting, strands, light strokes
  const part = [hf[0], [lerp(hf[0][0], hf[12][0], .5) + .012, lerp(hf[0][1], hf[12][1], .5)], hf[12]], z = (p) => .24 * h.front * clamp((.1 - p[1]) * 3), Q = (p) => P(p, z(p)), fr = 1 - sm(98, 122, a), bk = sm(112, 134, a), dark = C.strand, end = (sd, v) => (sd > 0 ? L2(hf[9], hf[4], v) : v < .5 ? L2(hf[16], hf[19], v * 2) : L2(hf[20], hf[21], v * 2 - 1));
  let hs = "";
  hs += fillP(curve([15, 16, 17, 18, 19].map((i) => hP[i]).concat([19, 18, 17, 16, 15].map((i, j) => Q([hf[i][0] - .045 - .015 * (j % 2), hf[i][1] - .03 - .03 * (j > 0 ? 1 : 0)]))), [0, 4, 5, 9]), C.hairS, .42 * fr) + (a < 100 ? fillP(curve([5, 6, 7, 8, 9].map((i) => hP[i]).concat([9, 8, 7, 6, 5].map((i, j) => Q([hf[i][0] + .03 + .01 * (j % 2), hf[i][1] - .02]))), [0, 4, 5, 9]), C.hairS, .42) : "");
  if (!small) {
    const st = (L, w, c, op) => brush(L.map(Q), L.map((_, i) => [.15, .8, 1, .8, .1][i] * w), c, op);
    if (fr > .05) { for (const [sd, u, v, w] of [[-1, .04, .97, 1], [-1, .16, .72, .9], [-1, .34, .5, 1.1], [-1, .58, .3, .9], [1, .06, .96, 1], [1, .2, .66, .9], [1, .44, .4, 1], [1, .7, .14, .8]]) { if (sd > 0 && a > 70) continue; hs += st(comb(L2(part[0], part[2], u), end(sd, v), sd), .0075 * k * w, dark, .75 * fr); }
      for (const [sd, u, v, p0] of [[-1, .16, .72, .3], [-1, .3, .56, .24], [1, .24, .62, .3], [1, .4, .5, .36]]) { if (sd > 0 && a > 70) continue; const L = comb(L2(part[0], part[2], u), end(sd, v), sd, 13).slice(Math.round(p0 * 12), Math.round(p0 * 12) + 5); hs += st(L, .026 * k, C.hairL, .95 * fr); } }
    if (bk > .05) { const B = K("backPart"), c9 = h.capL; for (const sd of [-1, 1]) { const e = sd < 0 ? L2(c9[7], c9[8], .12) : a > 150 ? L2(c9[5], c9[4], .12) : [Math.max(hf[19][0], .2), hf[19][1] + .02], q = sd < 0 ? L2(c9[8], c9[9], .35) : L2(c9[4], c9[3], .35); for (let i = 0; i < 6; i++) { const v = i / 5, u = .02 + .3 * v, S = L2(B[0], B[1], u), G0 = L2(e, q, .25 * (1 - v)), E = [lerp(G0[0], neu ? e[0] : B[2][0], (neu ? .3 : .52) * v ** 1.2), G0[1] - .02 * v], cx = lerp(S[0], E[0], lerp(1.02, .34, v)), cy = lerp(S[1], E[1], lerp(.06, .66, v)), L = Array.from({ length: 13 }, (_, j) => { const w = j / 12, z1 = 1 - w; return [z1 * z1 * S[0] + 2 * w * z1 * cx + w * w * E[0], z1 * z1 * S[1] + 2 * w * z1 * cy + w * w * E[1]]; }), W = (n) => Array.from({ length: n }, (_, j) => Math.sin(Math.PI * (.06 + .9 * j / (n - 1))));
        hs += brush(L.filter((_, j) => j % 3 === 0).map((p) => P(p, -.1)), W(5).map((w) => w * .0085 * k), dark, bk * .8); if (i === 1 || i === 3 || (i === 0 && sd > 0)) hs += brush(L.slice(4, 8).map((p) => P([p[0] - sd * .022, p[1]], -.1)), W(4).map((w) => w * .024 * k), C.hairL, bk * .9); } } }
  }
  if (bk > .05 && !wild) { const B = K("backPart"); hs += brush(B.map((p) => P(p, -.12)), [.3, 1, .7].map((q) => q * li * 1.3), mix(C.hairS, INK, .4), bk); }
  if (fr > .05) hs += brush(part.map(Q), [.2, .9, .8].map((q) => q * li * (neu ? 1.3 : .9)), mix(C.hairS, INK, .4), fr);
  if (dust > .02) { const c = K("cap"); for (const [i, j, r] of [[1, 2, .1], [11, 10, .12], [0, 1, .09], [9, 8, .08]]) { const p = L2(L2(c[i], c[j], .4), [0, 0], .2), q = P(p, .02); hs += fillP(curve(egg(q[0], q[1], r * 1.5 * k, r * .6 * k, i + 3, .2, 10)), C.ashL, .42 * dust); } for (let i = 0; i < (small ? 6 : 18); i++) { const q = P([(hash(i * 4.7) - .5) * .8, -.48 + hash(i * 8.3) * .4], .02); hs += oval(q[0], q[1], (.005 + .007 * hash(i)) * k, .005 * k, i % 3 ? C.ashL : C.ash, .8 * dust); } }
  // single pointed locks that fall from the parting over the forehead (they lag behind the head)
  const wisp = (L, w, sw) => { const V = L.map(([x, y], i) => Q([x + h.sway[0] * s * sw * i, y + h.sway[1] * sw * i])); return brush(V, [.1, .8, 1, .74, .06].map((v, i) => v * w * k + lw * [.1, .7, 1.1, 1.1, .6][i]), INK) + brush(V, [.3, .92, 1, .7, .02].map((v) => v * w * k), C.hair) + (small ? "" : brush(V.slice(1, 4).map(([x, y]) => [x - .006 * k, y]), [.05, .22, .05].map((v) => v * w * k), dark, .7)); };
  const pr = hf[12], fT = hf[10], nT = hf[14], mixQ = (T, u, v, dx = 0) => [lerp(pr[0], T[0], u) + dx, lerp(pr[1], T[1], v)];
  let loose = neu || wild ? "" : (a < 72 ? wisp([L2(part[0], part[2], .5), mixQ(nT, .16, -.12), mixQ(nT, .5, .3), mixQ(nT, .62, .72), mixQ(nT, .5, 1.12)], .05, 1) : "") + (a < 50 ? wisp([L2(part[0], part[2], .56), mixQ(fT, .12, -.1), mixQ(fT, .5, .32), mixQ(fT, .72, .75), mixQ(fT, .78, 1.12)], .046, 1) : "");
  if (wild && a < 78) { const w = 1 - sm(40, 78, a) * .6; loose += wisp([L2(part[0], part[2], .5), mixQ(nT, .3, -.1), mixQ(nT, .7, .3), mixQ(nT, .98, .62), mixQ(nT, 1.12, .96)], .05, 1) + wisp([L2(part[0], part[2], .6), mixQ(nT, .02, .2), [pr[0] + .03 * w, -.14], [pr[0] + .062 * w, .04], [pr[0] + .03, .2]], .036, 1.4) + (a < 50 ? wisp([L2(part[0], part[2], .7), mixQ(fT, .5, .0), mixQ(fT, 1.0, .5), [fT[0] + .12, -.03], [fT[0] + .13, .05]], .036, 1.2) : ""); }
  // the tuft at the crown
  const c0 = K("cap")[0], tx = c0[0] - (neu ? 0 : .1) * Math.cos(a * D2R) * s * 1 - .12 * Math.sin(a * D2R), tufts = (neu ? [] : wild ? [[-.04, -.17, .05, .045], [-.01, -.1, .085, .05], [.02, .06, .085, .045], [.05, .17, .05, .042], [.3, .1, -.02, .04]] : [[-.03, -.12, .02, .036], [0, -.03, .085, .042], [.03, .09, .06, .03]]).map(([x, dx, y, w]) => { const r = [tx + x, c0[1] + .035 + .25 * (tx + x) ** 2], e = [r[0] + dx + h.sway[0] * s * 1.6, c0[1] - y]; return [[r, [r[0] + dx * .2, lerp(r[1], e[1], .62)], [r[0] + dx * .58, e[1] + .004], e], w]; }), tuft = (c, g) => tufts.map(([L, w]) => brush(L.map((p) => P(p, .02)), [1, .8, .5, .04].map((v) => v * w * k + g * (v < .1 ? .7 : 1)), c)).join("");
  const sil = outline(h), under = a > 140 ? "" : fillP(curve([4.1, 4.7, 5.4, 6, 6.6, 7.3, 7.9, 8.3].map((v) => { const j = Math.floor(v), p = L2(h.capL[j], h.capL[j + 1], v - j); return P([p[0] * .88, p[1] * .97 - .01], -.1); }).concat([P([-.3, .05], -.1), P([0, 0], -.1), P([.3, .05], -.1)])), C.hairS, .42 * (1 - sm(50, 84, a)));
  // the hanging hair, by its place: behind the body | over the shoulders but behind the face | thin strands in front of the ears
  const HL = locksOf(h, HANG[state]), thinL = HL.filter((l) => l.w < .03), thick = HL.filter((l) => l.w >= .03), bl = thick.filter((l) => l.z <= 0), fl = thick.filter((l) => l.z > 0).sort((p, q) => q.x * q.x - p.x * p.x), back = bl.length ? drawLocks(h, bl, { ...C, hair: mix(C.hair, C.hairS, .4), hairL: C.hair }) : { ink: "", fill: "" }, front1 = fl.length ? drawLocks(h, fl, C) : { ink: "", fill: "" }, tl = thinL.filter((l) => l.z > .05), thin = tl.length ? drawLocks(h, tl, C) : { ink: "", fill: "" };
  const over = a > 72, ears = ear(h, "ear", false, C) + ear(h, "earF", true, C), hairIn = clip(sil, fillP(hD, C.hair) + clip(hD, hs) + seam(h));
  const front = stuck(h, C, true) + front1.ink + tuft(INK, lw * 1.5) + line(sil, lw * 1.55, INK) + front1.fill + fillP(sil, C.hair) + tuft(C.hair, 0) + clip(sil, under) + (over ? f : ears + f) + hairIn + (over ? ears : "") + thin.ink + thin.fill + loose + stuck(h, C, false) + rimOf(h, [(a > 48 ? [3, 2, 1] : [5, 4, 3, 2, 1]).map((i) => h.cap[i]), [8, 9, 10, 11].map((i) => h.cap[i]), a < 100 && s * (o.rim?.side ?? 1) > 0 ? (a > 48 ? [8, 9, 10] : [3, 4, 5, 6, 7, 8, 9]).map((i) => skP[i]) : []]);
  void hP; finish(h); h.at.top = P([K("cap")[0][0] - .02, K("cap")[0][1] + .02], .02); return { back: back.ink + back.fill, front, at: h.at };
}
