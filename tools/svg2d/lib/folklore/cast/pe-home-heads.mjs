// The rake or the broom (Pesta): THE FACES OF THE NEW HOME (P2, 24 Dec 2026): mother (35), father (40), grandfather (70), a boy (5), a little girl (3). Typed off design/ref/cast-sheet-v1.jpg, bottom row. Hand-cut key faces (0, 30, 85, 130, 180 deg) blended by yaw; hair, headcloth and hat lie on a round skull, so they turn without a pop.
// ============================== USAGE ==============================
//   import { mumHead, dadHead, grampsHead, boyHead, totHead, HOME_EXPR, blinkAt } from "./pe-home-heads.mjs";      per frame: PE.resetIds(); PE.mood(..) first      (whole people: pe-home.mjs; it calls these)
//   const h = mumHead({ x, y, k, yaw, pitch, roll, expr: "laugh", look: [1, 0], talk: 0, blink: blinkAt(t, 3), tear: 0, t, seed, light: 1 | -1, rim: { side: 1, col: PE.M.rimW, a: .8 } })  -> { back, front, at }
//   x, y      head centre in px, half way between crown and chin (beards run on under the chin).      k = px per hh (crown to chin). k 120 .. 700
//   yaw       + faces screen right: 0 front, 85 profile, 130 .. 180 from behind; minus = mirrored.      pitch + down, -25 .. 25.      roll any, + clockwise
//   expr      a name | { from, to, u 0..1 } | { name, ...overrides }
//             mum:    calm laugh (eyes shut, mouth wide) comb (soft smile) askName (brows up, asks) tender (29) curious (29, the knot) delight (31) loveLaugh (32, touched) sweepHappy (33)
//             dad:    calm worry (25) kind (26) laugh eat      gramps: calm laugh eat kind      boy, tot: calm laugh eat reach clap (= laugh, mouth wide) puzzled
//             overrides: open (upper lid, 0 shut, 1 normal), low (lower lid up), bi / bo / ba (brow inner / outer / middle, hh, + up), kn (knit), skew, mo (mouth open, hh), sq (wide below), mr (round), ms (corners up + / down -), mw (width), press, iris, bl (blush), lx ly (look added), tear
//   look      [lx, ly] -1..1 in SCREEN directions.   talk 0..1 works on every expr.   blink 0..1
//   past      (t) => ({ x, y, roll }): where this head was, loose hair and the knot's ends lag behind it.      drag [x, y] hh = the same by hand
//   dadHead   hat: false = indoors, the thick brown hair shows.
//   at = { crown, chin, mouth, teeth, nose, eyeL, eyeR (screen left / right), ear, neckTop, nape, jawF } screen px.
// She never looks sly: no expr of hers has one brow up, narrow eyes with low brows, or a one-sided smile.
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
// contour: 0 far temple* 1 brow 2 eye 3 cheek bone 4 cheek / nose tip 5 nose base 6 upper lip 7 lower lip 8 chin front 9 10 chin 11 12 near jaw 13 under the ear 14 near temple 15*
const FACE = [
  [[.2, -.36], [.33, -.2], [.366, -.06], [.386, .04], [.396, .14], [.39, .23], [.372, .312], [.32, .392], [.244, .456], [.124, .494], [0, .502], [-.124, .494], [-.32, .392], [-.396, .14], [-.366, -.06], [-.2, -.36]],
  [[.3, -.36], [.366, -.18], [.372, -.07], [.386, .02], [.404, .12], [.398, .21], [.372, .29], [.342, .364], [.288, .434], [.2, .485], [.09, .503], [-.09, .484], [-.236, .394], [-.29, .24], [-.236, 0], [-.05, -.36]],
  [[.33, -.34], [.414, -.18], [.418, -.06], [.402, .036], [.474, .15], [.432, .205], [.442, .262], [.424, .312], [.426, .37], [.384, .454], [.262, .502], [.08, .476], [-.02, .4], [-.06, .28], [0, 0], [.1, -.34]],
  [[.33, -.3], [.398, -.15], [.416, -.03], [.424, .055], [.452, .14], [.43, .2], [.42, .26], [.4, .32], [.374, .372], [.33, .43], [.25, .46], [.17, .43], [.13, .36], [.12, .25], [.16, 0], [.25, -.28]],
  [[.3, -.3], [.36, -.15], [.38, -.03], [.385, .06], [.385, .13], [.375, .2], [.36, .24], [.35, .26], [.34, .28], [.32, .3], [.3, .3], [.28, .3], [.27, .28], [.26, .2], [.26, 0], [.26, -.28]]];
const face = (f) => FACE.map((L, v) => L.map((p, i) => f(p[0], p[1], i, v)));
const between = (y, a, b) => sm(a, b, y);
// skull: front half (crown, far side down, middle under) and the side view (0 crown 1-4 front 5 front low 6 under 7 nape 8-11 back, up)
const CAPF = [[0, -.5], [.19, -.47], [.35, -.36], [.434, -.17], [.45, .05], [.404, .27], [0, .34]], CAPS = [[0, -.5], [.17, -.473], [.322, -.386], [.408, -.262], [.41, -.13], [.2, .05], [0, .28], [-.21, .37], [-.42, .22], [-.474, -.02], [-.415, -.27], [-.224, -.456]];
const eyes = (x0, y, w, hh) => ({ eyeN: [[-x0, y, w, hh], [-x0 + .13, y, w * .98, hh], [.474 - x0, y, w * .56, hh], [.42, y, .03, hh * .9], [.42, y, .02, hh * .9]], eyeF: [[x0, y, w, hh], [x0 + .1, y + .003, w * .78, hh * .96], [.43, y, .02, hh * .9], [.5, y, .02, hh * .9], [.5, y, .02, hh * .9]] });
const ROUND = { eyeU: [[-.5, .1], [-.415, -.26], [-.2, -.46], [.06, -.5], [.31, -.37], [.47, -.08], [.5, .12]], eyeL: [[.5, .12], [.41, .36], [.16, .5], [-.14, .5], [-.4, .36], [-.5, .1]], eyeP: [[-.5, .06], [-.34, -.32], [-.06, -.48], [.24, -.5], [.46, -.42], [.54, -.18], [.5, .06]], eyePL: [[.5, .06], [.48, .34], [.3, .48], [0, .44], [-.3, .28], [-.5, .06]] };
const ALMOND = { eyeU: [[-.52, .14], [-.4, -.24], [-.2, -.45], [.07, -.48], [.31, -.34], [.46, -.05], [.52, .16]], eyeL: [[.52, .16], [.38, .38], [.13, .5], [-.14, .49], [-.38, .36], [-.52, .14]], eyeP: ROUND.eyeP, eyePL: ROUND.eyePL };
const mouthAt = (y, w) => [[0, y, w, w], [.112, y, w * 1.02, w * .76], [.4, y - .022, w * .95, .014], [.4, y - .02, .02, 0], [.36, y - .05, .01, 0]];
const cheeks = (x, y) => ({ blush: [[-x, y], [-x + .15, y], [.47 - x, y + .01], [.38, y], [.38, y]], blushF: [[x, y], [x + .076, y], [.5, y], [.5, y], [.5, y]] });
const EARS = (y, z = 1) => ({ ear: [[-.392, y, .92 * z], [-.316, y, 1.06 * z], [-.05, y + .005, 1.1 * z], [.165, y, .98 * z], [.392, y, .8 * z]], earF: [[.392, y, .92 * z], [.33, y, .5 * z], [.2, y, .3 * z], [-.33, y, .5 * z], [-.392, y, .8 * z]], earR: .1 });
const NECK = { neck: [[0, .44], [.0, .44], [-.05, .4], [-.03, .4], [0, .42]], nape: [[0, .44], [-.14, .42], [-.2, .4], [-.12, .42], [0, .47]] };
const MUM = {   // round, full cheeks, a small round nose, a soft second chin
  skin: face((x, y, i, v) => [x * (1 + .012 * between(y, .05, .2)), y]), capF: CAPF.map(([x, y]) => [x * 1.02, y]), capS: [[0, -.5], [.17, -.473], [.322, -.386], [.408, -.262], [.41, -.13], [.2, .05], [0, .3], [-.2, .4], [-.44, .3], [-.515, .06], [-.45, -.24], [-.24, -.456]],
  ...eyes(.158, .035, .152, .118), ...ROUND, iris: .054, irisP: .034, lash: .02, sag: .24, lashes: true,
  brow: [[-.104, .018], [-.05, -.014], [.012, -.021], [.064, -.01], [.096, .01]], browW: [.007, .02, .025, .025, .017], browY: -.112,
  nose: [[[.01, .07], [.022, .12], [.036, .162], [-.026, .18]], [[.184, .06], [.2, .112], [.226, .158], [.13, .186]], [[.43, .06], [.45, .11], [.47, .16], [.44, .2]], [[.43, .1], [.43, .15], [.43, .19], [.43, .22]], [[.4, .1], [.4, .15], [.4, .19], [.4, .22]]],
  mouth: mouthAt(.312, .1), ...EARS(.075), ...cheeks(.232, .175), blushR: .1, ...NECK,
};
const DAD = {   // long broad face, big straight nose, kind tired eyes
  man: true, skin: face((x, y, i, v) => [v === 2 && i === 4 ? .5 : x * (.93 - .06 * between(y, .2, .5)), v === 2 && i === 4 ? .13 : y]), capF: CAPF.map(([x, y]) => [x * .99, y * (y < 0 ? 1 : 1.1)]), capS: CAPS.map(([x, y]) => [x, y * (y < 0 ? 1 : 1.12)]),
  ...eyes(.146, .012, .146, .094), ...ALMOND, iris: .043, irisP: .028, lash: .021, sag: .16,
  brow: [[-.116, .032], [-.066, -.006], [0, -.018], [.066, -.008], [.104, .012]], browW: [.012, .032, .042, .046, .036], browY: -.094,
  nose: [[[.026, -.01], [.04, .07], [.062, .146], [-.03, .178]], [[.154, -.01], [.19, .07], [.238, .142], [.14, .182]], [[.4, .0], [.44, .08], [.492, .142], [.42, .188]], [[.42, .1], [.42, .14], [.42, .18], [.42, .2]], [[.4, .1], [.4, .14], [.4, .18], [.4, .2]]],
  mouth: mouthAt(.302, .094), ...EARS(.05), ...cheeks(.215, .118), blushR: .072, ...NECK,
};
const GRAMPS = {   // narrow bald head, long round nose, apple cheeks, laughing folds
  man: true, old: true, skin: face((x, y, i, v) => [v === 2 && i === 4 ? .512 : x * (.92 - .05 * between(y, .2, .5) + .02 * between(y, .05, .16)), v === 2 && i === 4 ? .16 : y]), capF: CAPF.map(([x, y]) => [x * .95, y]), capS: CAPS,
  ...eyes(.146, .02, .132, .086), ...ALMOND, iris: .04, irisP: .026, lash: .019, sag: .2,
  brow: [[-.124, .038], [-.07, -.006], [0, -.02], [.068, -.008], [.108, .018]], browW: [.016, .042, .052, .05, .034], browY: -.092,
  nose: [[[.022, .02], [.036, .1], [.066, .17], [-.04, .204]], [[.158, .02], [.19, .1], [.246, .166], [.14, .208]], [[.41, .02], [.45, .1], [.505, .17], [.43, .212]], [[.42, .1], [.42, .14], [.42, .18], [.42, .2]], [[.4, .1], [.4, .14], [.4, .18], [.4, .2]]],
  mouth: mouthAt(.318, .09), ...EARS(.06, 1.14), ...cheeks(.22, .13), blushR: .088, ...NECK,
};
const kid = (z) => ({ ...ROUND, iris: .062, irisP: .039, lash: .019, sag: .22, lashes: z, brow: [[-.09, .016], [-.044, -.01], [.01, -.018], [.054, -.01], [.08, .006]], browW: [.006, .017, .023, .023, .016] });
const BOY = {   // square cheeky face, big eyes, a gap in the teeth
  skin: face((x, y, i, v) => [x * (.985 - .05 * between(y, .3, .5)) - (v === 2 && i === 4 ? .02 : 0), y]), capF: CAPF, capS: CAPS, ...eyes(.164, .09, .156, .14), ...kid(false), browY: -.128, gap: true,
  nose: [[[.01, .16], [.018, .196], [.03, .232], [-.022, .246]], [[.182, .16], [.196, .2], [.21, .238], [.126, .256]], [[.42, .12], [.44, .155], [.45, .182], [.42, .21]], [[.43, .1], [.43, .15], [.43, .19], [.43, .22]], [[.4, .1], [.4, .15], [.4, .19], [.4, .22]]],
  mouth: mouthAt(.355, .098), ...EARS(.12, 1.16), ...cheeks(.236, .225), blushR: .082, ...NECK,
};
const TOT = {   // all cheeks: the face is widest under the eyes
  skin: face((x, y, i, v) => [x * (1 + .05 * between(y, .06, .2) - .05 * between(y, .36, .5)) - (v === 2 && i === 4 ? .035 : 0), y]), capF: CAPF.map(([x, y]) => [x * 1.02, y]), capS: CAPS, ...eyes(.174, .118, .15, .142), ...kid(true), browY: -.126,
  nose: [[[.006, .2], [.012, .222], [.022, .244], [-.022, .254]], [[.186, .2], [.196, .222], [.206, .246], [.136, .26]], [[.42, .14], [.43, .17], [.436, .196], [.41, .22]], [[.43, .1], [.43, .15], [.43, .19], [.43, .22]], [[.4, .1], [.4, .15], [.4, .19], [.4, .22]]],
  mouth: mouthAt(.362, .08), ...EARS(.14, .92), ...cheeks(.25, .262), blushR: .108, ...NECK,
};
// beards: 0 far sideburn* 1-5 far side down 6 bottom 7-11 near side up 12 near sideburn* 13* inside 14 15 cheek line 16 17 18 under the nose 19 20 21*
const symB = (half) => half.concat(half.slice(1, -1).reverse().map(([x, y]) => [-x, y]));
const BEARD = [
  [[.36, -.04], [.378, .1], [.39, .24], [.366, .39], [.292, .51], [.16, .59], [0, .62], [-.16, .59], [-.292, .51], [-.366, .39], [-.39, .24], [-.378, .1], [-.36, -.04], [-.312, -.02], [-.306, .1], [-.244, .2], [-.13, .225], [0, .235], [.13, .225], [.244, .2], [.306, .1], [.312, -.02]],
  [[.352, 0], [.376, .1], [.4, .23], [.39, .37], [.336, .5], [.23, .59], [.09, .62], [-.06, .592], [-.19, .51], [-.286, .39], [-.318, .24], [-.308, .1], [-.27, -.05], [-.214, -.03], [-.2, .1], [-.13, .2], [.02, .23], [.16, .24], [.27, .222], [.33, .186], [.35, .09], [.352, .01]],
  [[.38, .21], [.43, .26], [.45, .35], [.442, .46], [.396, .56], [.31, .62], [.2, .625], [.09, .585], [.0, .5], [-.066, .39], [-.1, .25], [-.098, .08], [-.07, -.07], [.0, -.05], [.014, .1], [.08, .2], [.2, .225], [.29, .216], [.325, .208], [.345, .2], [.36, .196], [.37, .2]],
  [[.37, .17], [.41, .23], [.424, .32], [.41, .42], [.372, .5], [.3, .55], [.23, .55], [.17, .51], [.13, .45], [.1, .37], [.092, .27], [.104, .14], [.13, -.08], [.2, -.08], [.21, .05], [.236, .14], [.284, .16], [.312, .16], [.33, .155], [.345, .15], [.35, .15], [.36, .16]],
  symB([[0, .2], [.2, .1], [.3, .14], [.33, .22], [.33, .3], [.3, .37], [.25, .42], [.2, .44], [.14, .45], [.08, .455], [.04, .457], [0, .46]])];
// his is long and runs out into two soft points
const BEARD_OLD = BEARD.map((L, v) => L.map(([x, y], i) => { const d = i > 1 && i < 11 && v < 4 ? between(y, .22, .62) : 0; return [x * (.94 - .1 * d) + (v === 2 ? .03 * d : 0), y + .2 * d]; }));
const SKZ = [.36, .3, .16, .14, .13, .13, .13, .14, .15, .17, .22, .26, .2, .1, .02, .3];

// ---------- expressions ----------
const B0 = { open: 1, low: 0, bi: 0, bo: 0, ba: 0, kn: 0, skew: 0, mo: 0, sq: 0, mr: 0, ms: .3, mw: 1, my: 0, press: 0, bl: .7, tear: 0, wet: 0, iris: 1, lx: 0, ly: 0, nw: 0, teeth: 0, bag: .25 };
const LAUGH = { open: .0, low: .62, bi: .03, bo: .01, ba: .024, mo: .14, mw: 1.3, ms: 1.35, sq: .5, teeth: 1, bl: 1 };
export const HOME_B0 = B0;
export const HOME_EXPR = {
  mum: { calm: { low: .1, ms: .7, bi: .01, bl: .85 }, laugh: { ...LAUGH, mo: .125 }, comb: { open: .82, low: .26, bi: .02, bo: .004, ba: .014, ms: 1, mw: 1.08, bl: 1 }, askName: { open: 1.12, low: .12, bi: .044, bo: .012, ba: .034, ms: .9, mw: 1.02, mo: .034, teeth: 1, bl: .95, iris: 1.06 },
    tender: { open: .72, low: .22, bi: .04, bo: -.008, ba: .012, ms: .75, mw: .94, bl: .85 }, curious: { open: 1.06, low: .06, bi: .036, bo: .008, ba: .03, ms: .6, mw: .84, mo: .012, bl: .8, iris: 1.04 }, delight: { open: 1.1, low: .16, bi: .04, bo: .016, ba: .034, ms: 1.15, mw: 1.18, mo: .062, sq: .3, teeth: 1, bl: 1, iris: 1.08 },
    loveLaugh: { open: .3, low: .52, bi: .05, bo: -.002, ba: .02, ms: 1.25, mw: 1.24, mo: .088, sq: .4, teeth: 1, bl: 1, wet: .25 }, sweepHappy: { open: .8, low: .26, bi: .024, bo: .008, ba: .02, ms: 1.05, mw: 1.12, bl: 1 } },
  dad: { calm: { ms: .35, low: .08 }, worry: { open: 1.08, low: .06, bi: .05, bo: -.012, ba: .008, kn: .6, ms: -.25, mw: .84, mo: .018 }, kind: { open: .86, low: .28, bi: .034, bo: -.004, ba: .012, ms: .95, mw: 1.1, bl: .85 }, laugh: { ...LAUGH, mo: .11, mw: 1.2 }, eat: { open: .7, low: .3, ms: .5, mw: .8, press: .6 } },
  gramps: { calm: { open: .8, low: .3, ms: .7, bi: .014 }, laugh: { ...LAUGH, low: .7, mo: .15, bi: .04 }, eat: { open: .5, low: .4, ms: .6, mw: .8, press: .6 }, kind: { open: .72, low: .4, bi: .03, ms: 1, mw: 1.05 } },
  boy: { calm: { ms: .45 }, laugh: { ...LAUGH, mo: .15, mw: 1.24 }, eat: { open: 1.04, low: .16, ms: .5, mw: .74, press: .8, bl: 1 }, reach: { open: 1.2, low: .06, bi: .03, bo: .01, ba: .03, ms: .75, mw: .86, mo: .04, iris: 1.06, teeth: 1 }, clap: { ...LAUGH, open: .16, mo: .17, mw: 1.3 }, puzzled: { open: 1.14, bi: .036, bo: -.006, ba: .016, kn: .4, ms: -.25, mw: .7, mo: .02 } },
  tot: { calm: { ms: .5, bl: 1 }, laugh: { ...LAUGH, mo: .13, mw: 1.3 }, eat: { open: 1.06, low: .22, ms: .6, mw: .7, press: 1, bl: 1.1 }, reach: { open: 1.2, ba: .03, bi: .03, ms: .6, mo: .03, mw: .8 }, clap: { ...LAUGH, open: .12, mo: .15, mw: 1.36 }, puzzled: { open: 1.16, bi: .04, bo: -.01, ba: .014, ms: -.2, mw: .7 } },
};
function expression(T, b0, e, def) {
  const one = (q) => { if (q == null) return { ...b0, ...T[def] }; if (typeof q === "string") { if (!T[q]) throw new Error(`pe-home-heads: no expr "${q}" (have ${Object.keys(T).join(", ")})`); return { ...b0, ...T[q] }; } if (q.from !== undefined) return expression(T, b0, q, def); return { ...b0, ...(q.name ? one(q.name) : T[def]), ...q }; };
  if (e && typeof e === "object" && e.from !== undefined) { const a = one(e.from), b = one(e.to), u = clamp(e.u ?? 0), o = {}; for (const q in b0) o[q] = lerp(a[q], b[q], u); return o; } return one(e);
}

// ---------- the shared head: places, lines, contour ----------
function setup(o, G, T, b0, def, who) {
  const M = PE.M, k = o.k ?? 200, t = o.t ?? 0, seed = o.seed ?? 1, small = k < 170, close = k >= 480, X = expression(T, b0, o.expr, def); if (o.tear != null) X.tear = o.tear; X.tear = Math.max(X.tear, X.wet * .8);
  const yaw = (((o.yaw ?? 0) + 540) % 360 + 360) % 360 - 180, s = yaw < 0 ? -1 : 1, a = Math.abs(yaw), pitch = o.pitch ?? 0, roll = o.roll ?? 0, cr = Math.cos(roll * D2R), sr = Math.sin(roll * D2R), sp = Math.sin(pitch * D2R), front = Math.max(0, Math.cos(a * D2R));
  const P = ([x, y], z = 0) => { const yy = y + sp * z * .85, xx = x * s; return [o.x + (xx * cr - yy * sr) * k, o.y + (xx * sr + yy * cr) * k]; }, zf = (x, y) => .36 * Math.sqrt(Math.max(.05, 1 - (y / .75) ** 2)) * (.35 + .65 * front) + .04, Pf = (p) => P(p, zf(p[0], p[1])), aK = a, K = (q) => keyed(G[q], aK);
  const lw = Math.max(3.2, .021 * k * (close ? .86 : 1)), li = Math.max(1.6, .0115 * k * (close ? .82 : 1)), talk = clamp(o.talk ?? 0), blink = clamp(o.blink ?? 0), side0 = sm(0, 16, a);
  const lk = o.look ?? [0, 0], look = [clamp((lk[0] * cr + lk[1] * sr) * s + X.lx * side0, -1.15, 1.15), clamp(-lk[0] * sr + lk[1] * cr + X.ly, -1.15, 1.15)];
  let sway = [Math.sin(t * 1.5 + seed) * .006, 0]; if (o.past) { const q = o.past(t - .1); sway = [sway[0] + clamp((q.x - o.x) / k * .5 + (roll - (q.roll ?? roll)) * -.004, -.07, .07), clamp(((q.y ?? o.y) - o.y) / k * .4, -.07, .07)]; } if (o.drag) sway = [sway[0] + o.drag[0], sway[1] + o.drag[1]];
  // the contour; in profile the nose comes late, so it never swells out of a round cheek
  const sk = K("skin").map((p) => [...p]); if (a > 30 && a < 85) { const w = (a - 30) / 55, v = w ** 2.4; for (const i of [2, 3, 4, 5, 6, 7, 8]) { const A = G.skin[1][i], B = G.skin[2][i]; sk[i] = [lerp(A[0], B[0], i === 4 ? v : lerp(v, w, .5)), lerp(A[1], B[1], w)]; } }
  const moA = X.mo + talk * .05 * (1 - .5 * sm(.05, .12, X.mo)), jaw = moA * .42; for (const [i, w] of [[7, .15], [8, .5], [9, .95], [10, 1], [11, .8], [12, .3]]) sk[i][1] += jaw * w;
  const skP = sk.map((p, i) => P(p, SKZ[i] * (a > 100 ? .4 : 1)));
  const fr2 = Math.sin(a * D2R) ** 2, capL = sym(G.capF).map((p, i) => L2(p, G.capS[i], fr2)), cap = capL.map((p, i) => P(p, i > 3 && i < 9 ? -.1 : .02)), at = {};
  return { o, G, M, X, k, kl: k * Math.min(1, 700 / k) ** .5, t, seed, small, close, yaw, s, a, pitch, roll, P, Pf, K, lw, li, talk, moA, jaw, blink, side0, front, look, sway, sk, skP, capL, cap, capD: curve(cap), at, who, light: o.light ?? 1 };
}
function finish(h, far) {
  const { K, P, Pf, at, skP, s, sk, o, k, a, roll } = h, [mx, my] = K("mouth"), eN = Pf(K("eyeN")), eF = Pf(K("eyeF"));
  Object.assign(at, { crown: P(h.capL[0], .02), chin: skP[10], mouth: Pf([mx, my + h.moA * .3]), teeth: Pf([mx, my - h.moA * .2]), nape: P(K("nape"), -.12), neckTop: P(K("neck"), -.02), jawF: P(sk[11], .2), nose: Pf(K("nose")[2]), eyeL: s > 0 ? eN : eF, eyeR: s > 0 ? eF : eN }); at.ear ??= P(K("ear").slice(0, 2), -.04); void far;
  logHead({ owner: o.owner ?? h.who, head: [o.x, o.y], rot: roll, headH: k, headW: .9 * k, jaw: at.neckTop, neckTop: at.neckTop, neckBase: P([K("neck")[0], K("neck")[1] + .4], -.05), k: 1, view: a < 60 ? "front" : a < 110 ? "side" : "back", hidden: true });
}
function ear(h, key, far, C) {
  const { K, P, a, G, lw, li, small, at } = h, [ex, ey, es] = K(key); if (far ? a > 24 && a < 152 : false) return ""; const r = G.earR * es * (far && a < 40 ? 1 - .6 * sm(8, 24, a) : 1), d = far ? 1 : -1, b = a > 100 ? -1 : 1;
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
  if (!small) s += fillP(curve([...U.map(([u, v]) => c([u * 1.04, Math.min(v, .1) - .2 - .12 * (1 - 4 * u * u) * (G.man ? 1.5 : 1)])), ...U.slice().reverse().map(c)], [0, 6, 7, 13]), C.skinS, G.man ? .5 : .28);
  if (G.man) { const b = X.bag * (small ? .7 : 1), low = (u) => L0.reduce((m, p) => Math.max(m, lo(p)[1] * (1 - (2 * (p[0] - u)) ** 2)), .1); s += fillP(curve([[-.5, .34], [-.18, low(-.18) + .12], [.2, low(.2) + .12], [.54, .3], [.42, .84], [.08, 1.06], [-.3, .84]].map(c), [0, 3]), C.bag, .62 * b); if (!small) s += brush([[.52, .5], [.3, .96], [0, 1.1], [-.26, .92]].map(c), [.2, 1, .8, .1].map((v) => v * li * .85), mix(C.skinS, INK, .45), b); }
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
  const W = G.lash * k * (G.lashes ? 1 + .25 * (1 - open) : 1), end = c([U[0][0] - .07, U[0][1] + .04 + .1 * (1 - open)]);
  s += brush([end, ...U.map(c)], [.08, .75, 1, 1, .92, .7, .4, .15].map((v) => v * W), INK);
  if (G.lashes && !small && a < 62) for (const [i, l] of open > .3 ? [[1, .9]] : [[1, 1], [2, .8]]) { const [u, v] = U[i]; s += brush([c([u, v]), c([u - .11 * l, v + (open > .3 ? -.09 : .13) * l])], [W * .5, .3], INK); }
  if (!small && op < .9 && op > .1 && open > .1) s += brush(U.slice(1, 6).map(([u, v]) => c([u, v - .16])), [.1, .8, 1, .7, .1].map((v) => v * li * .8), mix(C.skinS, INK, .5), .9);
  if (cheer > .2 && !small) s += brush([[-.42, .52], [-.05, .66], [.36, .5]].map(c), [.1, 1, .1].map((v) => v * li * .7), mix(C.skinS, INK, .4), cheer);
  if (X.tear > .04) s += tears(h, c, L, sd, C); return s;
}
function tears(h, c, L, side, C) {   // the track stays, two drops run down it (each eye its own clock); his end in the beard
  const { X, k, li, t, small, seed, G } = h, amt = X.tear * (small ? .8 : 1), n = G.man ? 1.75 : 2.9, y0 = L[2][1], way = [[-.05, y0 - .02], [-.14, y0 + n * .18], [-.12, y0 + n * .42], [-.02, y0 + n * .72], [.1, y0 + n]], at = (u) => { const x = clamp(u) * 3.999, i = Math.floor(x); return c(L2(way[i], way[i + 1], x - i)); };
  let s = brush([0, .25, .5, .75, .97].map(at), [.7, 1, .9, .7, .1].map((v) => v * .015 * k * amt), PE.E.tear, .6);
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
  const { G, a, Pf, k, X, li, small, s } = h, op = 1 - sm(56, 74, a), pa = G.man, col = mix(C.skinS, INK, .82), base = G.nose[0]; let p = h.K("nose"); if (a < 16) { const u = .5 + a / 32, z = 2 * u - 1; p = p.map(([x, y], i) => [lerp(i === 3 ? -.0 : .004, x, .35 + .65 * z) , y]); }   // it straightens as the face passes the front
  void base; if (op <= .02) return a < 104 ? brush((pa ? [[.4, .19], [.375, .17], [.362, .196]] : [[.436, .208], [.42, .196], [.408, .21]]).map(Pf), [.2, 1, .2].map((v) => v * li), col) : "";
  let r = fillP(curve([p[0], [p[1][0] - .012, p[1][1]], [p[2][0], p[2][1] + .006], [p[3][0], p[3][1]], [p[3][0] + .004, p[3][1] - .034], [lerp(p[1][0], p[3][0], .45), p[1][1] + .02]].map(Pf), [0, 3]), C.skinS, op * (pa ? .6 : .32));
  r += pa ? brush([L2(p[0], p[1], .25), p[1], [p[2][0] - .012, lerp(p[1][1], p[2][1], .62)], p[2], [lerp(p[2][0], p[3][0], .22), p[2][1] + .036], p[3], [p[3][0] - .018, p[3][1] - .02]].map(Pf), [.15, .8, 1, 1.15, 1.2, .8, .15].map((v) => v * .0135 * h.kl), col, op) : brush([p[0], p[1], [p[2][0], p[2][1] - .004], [lerp(p[2][0], p[3][0], .4), p[3][1] + .008], p[3]].map(Pf), [.15, .85, 1.2, 1.1, .15].map((v) => v * .0125 * h.kl), col, op);
  if (!pa) r += oval(...Pf([p[2][0] - .02, p[2][1] - .045]), .012 * k, .01 * k, C.skinL, .8 * op);
  if (X.nw > .05 && !small) for (const [x0, y0, x1, y1] of [[-.034, -.03, .03, -.05], [-.036, -.002, .024, -.02]]) r += brush([[p[0][0] + x0 - .01, p[0][1] + y0], [p[0][0] + (x0 + x1) / 2 - .01, p[0][1] + (y0 + y1) / 2 - .012], [p[0][0] + x1 - .01, p[0][1] + y1]].map(Pf), [.1, 1, .1].map((v) => v * li * .9), mix(C.skinS, INK, .4), X.nw); void s;
  return r;
}
const three = (v) => (v <= .3 ? lerp(1, .84, v / .3) : v <= .65 ? lerp(.84, 1.08, (v - .3) / .35) : lerp(1.08, .74, (v - .65) / .35));   // talk: small, open, round
function mouth(h, C) {
  const { X, talk, Pf, k, kl, a, li, G, moA: mo } = h; if (a > 112) return ""; const [cx, cy, wn, wf] = h.K("mouth"), pa = G.man, rd = Math.max(X.mr, sm(.72, 1, talk) * .8), wide = X.mw * lerp(1, three(talk), Math.min(1, talk * 4)), N = 9, prof = sm(60, 85, a), bow = X.ms * .026 * (1 - .4 * prof), up = [], lo = [];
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
const blush = (h, C, key, w) => { const { k, Pf, X, G, seed, small, a, front } = h, p = Pf(h.K(key)), rx = G.blushR * k * (key === "blushF" ? Math.max(.5, front) * w : lerp(1, .95, sm(60, 90, a))), ry = G.blushR * k; return (small ? [[1, .34]] : [[1.4, .1], [1.14, .11], [.88, .12], [.58, .1]]).map(([z, op]) => fillP(curve(egg(p[0], p[1], rx * z * 1.08, ry * z * .84, seed + z * 3, .045, 12)), C.blush, Math.min(1, X.bl * op * 1.8 * w))).join(""); };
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
// ---------- hair, cloth and hat lie on a round skull: a place = [phi deg (0 = over the nose, + = far side, 180 = nape), y] ----------
const R0 = .45, ball = (h, phi, y, z0 = 1) => { const r = (y < -.02 ? Math.sqrt(Math.max(0, 1 - ((y + .02) / .492) ** 2)) : 1 - .1 * y) * z0, an = phi * D2R, l = R0 * r * Math.sin(an), d = .472 * r * Math.cos(an) - .012, c = Math.cos(h.a * D2R), s = Math.sin(h.a * D2R); return [l * c + d * s, y, d * c - l * s]; };
const wrapA = (v) => ((v + 540) % 360 + 360) % 360 - 180;
// a line on the skull, cut where it goes round the back; its ends run out thin
function onSkull(h, L, w, c, op = 1, z0 = 1) { const Q = L.map(([f, y]) => ball(h, f * 1, y, z0)), runs = []; let g = []; Q.forEach((q) => { if (q[2] > .015) g.push(q); else if (g.length) { runs.push(g); g = []; } }); if (g.length) runs.push(g); return runs.filter((r) => r.length > 2).map((r) => brush(r.map((q) => h.P(q, q[2])), r.map((q, i) => w * Math.min(1, .15 + 1.1 * Math.sin(Math.PI * (i + .15) / (r.length - .3 + 1e-6))) * sm(0, .12, q[2]) ** .5), c, op)).join(""); }
// an edge round the skull, L = [[phi, y, corner?], ..] once round: the part we see from left to right, with its two ends on the outline
function edgeOf(h, L, z0 = 1) {
  const S = [-360, 0, 360].flatMap((o) => L.map(([f, y, c]) => ({ th: f + o + h.a, y, c }))).sort((a, b) => a.th - b.th), lim = 88, out = [], at = (th) => { let i = 0; while (S[i + 1].th < th) i++; const a = S[i], b = S[i + 1], u = sm(0, 1, (th - a.th) / (b.th - a.th || 1)); return lerp(a.y, b.y, a.c || b.c ? (th - a.th) / (b.th - a.th || 1) : u); };
  const put = (th, y, c) => { const q = ball(h, th - h.a, y, z0); out.push({ p: h.P([q[0] + (c ? h.sway[0] * h.s * .8 : 0), q[1]], Math.max(0, q[2])), c }); }; put(-lim, at(-lim)); for (const q of S) if (q.th > -lim + 2 && q.th < lim - 2) put(q.th, q.y, q.c); put(lim, at(lim)); return out;
}
// the cloth over (dir -1) or under (dir 1) an edge, as a closed shape far out over the outline -> { d, line }
function sideOf(h, E, dir = -1) { const p = E.map((e) => e.p), n = p.length, far = (q, dx, dy) => { const cr = Math.cos(h.roll * D2R), sr = Math.sin(h.roll * D2R), X = dx * h.k * h.s, Y = dy * h.k; return [q[0] + X * cr - Y * sr, q[1] + X * sr + Y * cr]; }, cor = E.flatMap((e, i) => (e.c ? [i] : [])); return { d: curve([...p, far(p[n - 1], .5, 0), far(p[n - 1], .5, dir * 1.6), far(p[0], -.5, dir * 1.6), far(p[0], -.5, 0)], [...cor, 0, n - 1, n, n + 1, n + 2, n + 3]), line: curve(p, cor, false) }; }
const both = (half) => [...half.slice(1).filter(([f]) => f < 180).reverse().map(([f, y, c]) => [-f, y, c]), ...half];   // one side typed, the other mirrored
const skullSil = (h, amt = 1) => (h.G.locks ? outline(h, amt) : curve(h.cap));
const underShade = (h, C, op = .42) => fillP(curve([4.1, 4.7, 5.4, 6, 6.6, 7.3, 7.9, 8.3].map((v) => { const j = Math.floor(v), p = L2(h.capL[j], h.capL[j + 1], v - j); return h.P([p[0] * .88, p[1] * .97 - .01], -.1); }).concat([h.P([-.3, .05], -.1), h.P([0, 0], -.1), h.P([.3, .05], -.1)])), C.hairS, op * (1 - sm(50, 84, h.a)));
const smile = (h, C) => {   // the folds a laugh makes: beside the mouth, at the eyes
  const { X, G, a, K, Pf, li, small, front } = h, u = clamp((X.ms - .45) * 1.4) * (1 - sm(80, 105, a)); if (small || u < .08) return ""; const [mx, my, wn, wf] = K("mouth"), nz = K("nose"), c = mix(C.skinS, INK, G.old ? .4 : .28), wide = X.mw; let s = "";
  if (!G.man) for (const [d, w] of [[-1, wn], [1, wf]]) { if (d > 0 && a > 45) continue; const x = mx + d * (w * wide + .036); s += brush([[x - d * .014, my - .062], [x + d * .004, my - .02], [x - d * .006, my + .024]].map(Pf), [.1, 1, .1].map((v) => v * li * .9), c, u); }
  else for (const [d, w] of [[-1, wn], [1, wf]]) { if (d > 0 && a > 40) continue; s += brush([[nz[3][0] + (d > 0 ? .085 : -.0) + d * .034, my - .15], [mx + d * w * 1.02, my - .118], [mx + d * w * 1.3, my - .074]].map(Pf), [.1, 1, .2].map((v) => v * li), c, u); }
  if (G.old || G === MUM) for (const [key, d] of [["eyeN", -1], ["eyeF", 1]]) { if (d > 0 && a > 30) continue; const [x, y, w] = K(key), z = G.old ? 1 : .62; for (const [dx, dy, ex, ey] of [[.06, -.012, .115, -.034], [.064, .012, .125, .012], [.054, .036, .106, .06]].slice(0, G.old ? 3 : 2)) s += brush([[x + d * (w * .5 + dx * .55), y + dy * .8], [x + d * (w * .5 + (dx + ex) * .4 * z), y + (dy + ey) * .5], [x + d * (w * .5 + ex * .8 * z), y + ey]].map(Pf), [.8, .8, .1].map((v) => v * li * .8), c, u * Math.max(.4, front)); }
  return s;
};
const glow = (h, C) => band(h, [14, 13, 12, 11, 10], [.05, .05, .06, .05, .01], 1, C.skinS, .5) + (h.a < 100 ? band(h, [2, 4, 5, 6, 7, 8, 9], [.01, .022, .026, .026, .024, .02, .006], -1, C.skinL, .85) : "");
function faceOf(h, C, under = "") {   // skin, cheeks, eyes, nose, mouth, contour. under = the shadow of hair or cloth on it
  const { a, skP, G, lw } = h; if (a >= 150) return ""; const D = curve(skP, [0, 15]), eN = a < 112 ? eye(h, "eyeN", -1, C) : "", eF = a < 56 ? eye(h, "eyeF", 1, C) : "", op = 1 - sm(50, 78, a), out = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => skP[i]);
  const chin = !G.man && !h.small && a < 70 ? brush([[-.1, .455], [0, .472], [.1, .455]].map(([x, y]) => h.P([x + .19 * sm(0, 40, a), y - .012 + h.jaw * .8], .2)), [.1, 1, .1].map((v) => v * h.li * .8), C.skinS, G === MUM ? .9 : 0) : "";
  return earFar(h, C) + fillP(D, C.skin) + clip(D, glow(h, C) + under + blush(h, C, "blush", 1) + (a < 62 ? blush(h, C, "blushF", 1 - sm(24, 60, a) * .5) : "") + chin + eN + eF + (G.man ? "" : nose(h, C) + mouth(h, C) + teethGap(h, C)) + smile(h, C)) + line(curve(G === GRAMPS && a < 66 ? out.slice(3) : out, [], false), lw, INK) + brush([out[10], skP[12], skP[13]], [lw, lw * lerp(.3, 1, op), lw * .4 * op + .3], INK) + (a < 112 ? brow(h, "eyeN", -1, C) : "") + (a < 56 ? brow(h, "eyeF", 1, C) : "");
}
function teethGap(h, C) { const { G, X, moA, a, K, Pf, k } = h; if (!G.gap || moA < .05 || a > 70) return ""; const [x, y] = K("mouth"), w = .013, t = y + X.ms * .026 * .6 - .012 - moA * .19 * (1 - .55 * clamp(X.ms - .4)) * 2 * .5; void k; return fillP(curve([[x - w, t - .012], [x + w, t - .012], [x + w * .8, t + .044], [x - w * .8, t + .044]].map(Pf), [0, 1, 2, 3]), C.mouth); }
const rimAll = (h, skipFace) => rimOf(h, [[5, 4, 3, 2, 1].map((i) => h.cap[i]), [8, 9, 10, 11].map((i) => h.cap[i]), !skipFace && h.a < 100 && h.s * (h.o.rim?.side ?? 1) > 0 ? [3, 4, 5, 6, 7, 8, 9].map((i) => h.skP[i]) : []]);
const cols = (sk, skS, skL, ha, haS, haL, iris) => { const M = PE.M; return { skin: sk, skinS: skS, skinL: skL, blush: mix(M.blush, "#e0586a", .3), lip: mix(M.lip2, "#a8403c", .35), hair: ha, hairS: haS, hairL: haL, brow: mix(haS, INK, .22), bag: mix(skS, "#7a5a70", .3), white: PE.E.white, whiteS: mix(PE.E.white, skS, .45), iris: mix(iris, "#9a5c30", .3), irisD: mix(iris, INK, .5), irisL: mix(iris, "#c88848", .6), mouth: mix(M.lip2, INK, .74), tongue: mix(M.lip2, M.blush, .55), tearS: "#7fa6d4" }; };
const ears2 = (h, C) => ear(h, "ear", false, C) + (h.a > 104 ? ear(h, "earF", true, C) : ""), earFar = (h, C) => (h.a > 104 ? "" : ear(h, "earF", true, C));

// ============================== THE MOTHER ==============================
const HL = both([[0, -.34, 1], [9, -.3], [24, -.235], [40, -.15], [54, -.05], [64, .05], [70, .13, 1], [76, .06], [86, -.02], [96, .1], [108, .5], [180, .5]]), CLOTH = both([[0, -.392], [22, -.372], [42, -.312], [60, -.226], [76, -.13], [92, -.02], [108, .1], [126, .2], [148, .28], [180, .32]]);
export function mumHead(o) {
  const M = PE.M, h = setup({ owner: "mum", ...o }, MUM, HOME_EXPR.mum, B0, "calm", "mum"), C = cols(M.mskin, M.mskinS, M.mskinL, M.mhair, M.mhairS, mix(M.mhair, "#f0c080", .45), PE.E.irisB), { a, k, P, lw, li, small, s } = h, L = { f: M.linen, d: M.linenD, l: M.linenL }, ln = mix(L.d, INK, .35);
  const sil = skullSil(h), hair = sideOf(h, edgeOf(h, HL)), ce = edgeOf(h, CLOTH, 1.02), cl = sideOf(h, ce);
  const shadow = `<g transform="translate(0,${R1(.028 * k)})">${fillP(hair.d, C.skinS, .6)}</g>`; let hs = "", cs = "";
  // hair: from the parting over the temple back to the ear
  const lines = [[4, 10, 30, 58, -.02, 1], [8, 20, 40, 64, .06, 1], [12, 32, 52, 78, -.05, 0], [16, 42, 60, 84, -.07, 1]];
  for (const g of [-1, 1]) { if (!small) for (const [p0, p1, p2, p3, y1, z] of lines) hs += onSkull(h, Array.from({ length: 9 }, (_, i) => { const u = i / 8, v = 1 - u, f = v ** 3 * p0 + 3 * v * v * u * p1 + 3 * v * u * u * p2 + u ** 3 * p3; return [g * f, lerp(-.37 + .012 * p0 / 4, y1, u ** 1.35)]; }), (z ? .011 : .02) * k, z ? mix(C.hairS, INK, .1) : C.hairL, z ? .85 : .9);
    hs += onSkull(h, Array.from({ length: 9 }, (_, i) => { const u = i / 8; return [g * lerp(4, 80, u), lerp(-.35, -.06, u ** 1.4)]; }), .03 * k, C.hairS, .5); }
  hs += onSkull(h, [[0, -.41], [0, -.38], [0, -.36], [0, -.335]], li * 1.6, mix(C.hairS, INK, .5));
  // the linen: a rolled edge, folds that all run to the knot, a shade at the back
  const run = (f0, y0, w, c, op, u1 = .97) => [-1, 1].map((g) => onSkull(h, Array.from({ length: 12 }, (_, i) => { const u = i / 11 * u1; return [g * lerp(f0, 168, u ** 1.15), lerp(y0, .27, u ** 1.7) - .06 * Math.sin(Math.PI * u)]; }), w, c, op, 1.0)).join("");
  cs += fillP(curve([...[...Array(9)].map((_, i) => { const q = ball(h, -92 - a + 2 + i * 9, lerp(.36, .3, i / 8)); return P(q, q[2]); }), P([-.05, -.42], .1), P([-.32, -.5], 0), P([-.7, -.2], 0), P([-.6, .5], 0)], [0, 8]), L.d, .0);
  cs += run(26, -.42, .055 * k, L.d, .55) + run(60, -.36, .05 * k, L.d, .5) + run(8, -.47, .028 * k, L.l, .9, .7) + run(44, -.4, .024 * k, L.l, .9, .8);
  if (!small) cs += run(34, -.41, li * 1.2, ln, .9, .95) + run(70, -.31, li * 1.2, ln, .9, .95) + run(100, -.12, li * 1.1, ln, .85, .92) + run(14, -.46, li, ln, .7, .5);
  cs += clip(cl.d, `<path d="${cl.line}" fill="none" stroke="${L.d}" stroke-width="${R1(.05 * k)}" stroke-linecap="round" opacity=".75" transform="translate(0,${R1(-.008 * k)})"/>`);
  const cloth = clip(sil, `<g transform="translate(0,${R1(.02 * k)})">${fillP(cl.d, C.hairS, .7)}</g>` + fillP(cl.d, L.f) + clip(cl.d, cs) + line(cl.line, lw * .8, INK) + (small ? "" : `<path d="${cl.line}" fill="none" stroke="${ln}" stroke-width="${R1(li * .8)}" transform="translate(0,${R1(-.034 * k)})"/>`));
  // the knot in the nape and its two ends: they swing a little behind the head
  const kn = ball(h, 166 * s, .33, 1.06), kz = kn[2], C0 = P([kn[0], kn[1]], -.2), wv = h.sway[0] * 5, bend = (dx, dy) => [C0[0] + (dx + wv * dy * 3) * k, C0[1] + dy * k], face = lerp(1, .72, Math.abs(Math.cos(a * D2R)) < .5 ? 0 : 1), sd = kn[0] * s < 0 ? -1 : 1;
  const tail = (dx, l, w, tw) => { const A = [[dx * .1 - w * .3, .02], [dx * .62 - w * .5, l * .55], [dx - w * .55, l * .95], [dx + w * .1 + tw, l * 1.06], [dx + w * .6, l * .86], [dx * .7 + w * .52, l * .45], [dx * .1 + w * .35, .0]].map(([x, y]) => bend(x * face, y)), D = curve(A, [0, 2, 4, 6]); return line(D, lw * 1.7, INK) + fillP(D, L.f) + clip(D, brush([bend(dx * .1, .0), bend((dx * .6 + w * .2) * face, l * .5), bend((dx + w * .4) * face, l)], [w * .3 * k, w * .5 * k, w * .5 * k], L.d, .7)) + (small ? "" : brush([bend(dx * .15 * face, .04), bend((dx * .5 - w * .1) * face, l * .4), bend((dx * .8 - w * .2) * face, l * .74)], [li, li, .3], ln, .9)); };
  const nod = curve([[-.07, -.05], [.03, -.066], [.085, -.02], [.07, .045], [-.01, .062], [-.08, .03]].map(([x, y]) => bend(x, y))), knot = tail(sd * .15 - .02, .3, .13, .02) + tail(sd * .04 - .05, .235, .12, -.03) + line(nod, lw * 1.7, INK) + fillP(nod, L.f) + (small ? "" : brush([bend(-.05, .02), bend(0, .036), bend(.06, .0)], [li, li * 1.5, li].map((v) => v * .9), ln));
  // loose little curls that have got out of the cloth before the ear and in the nape
  const curl = (f, y, dx, l, w) => { const q = ball(h, f, y); if (q[2] < .02) return ""; const A = [[0, 0], [dx * .7, l * .4], [dx, l * .75], [dx * .5, l]].map(([x, z]) => P([q[0] + x + h.sway[0] * s * z * 6, q[1] + z], q[2])); return brush(A, [w * k + lw, w * k * .9 + lw, w * k * .7 + lw, .6], INK) + brush(A, [w * k, w * k * .9, w * k * .6, .2], C.hair); };
  const curls = a < 118 ? curl(-58, .0, .012, .15, .017) + curl(66, .04, .014, .14, .018) : "", f = faceOf(h, C, shadow), over = a > 20;
  const front = line(sil, lw * 1.55, INK) + fillP(sil, C.hair) + clip(sil, underShade(h, C)) + (over ? "" : ears2(h, C)) + f + clip(sil, fillP(hair.d, C.hair) + clip(hair.d, hs) + line(hair.line, lw * .72, INK)) + cloth + (over ? ears2(h, C) : "") + curls + (kz > 0 ? knot : "") + rimAll(h);
  finish(h); return { back: kz > 0 ? "" : knot, front, at: h.at };
}

// ============================== beards ==============================
function beard(h, C, KEYS) {
  const { a, k, K, P, Pf, lw, li, small, X, jaw, moA, G } = h, old = G.old, raw = keyed(KEYS, a), jw = [0, 0, .15, .5, .85, 1, 1, 1, .85, .5, .15, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], sw = old ? h.sway[0] * h.s * 2.5 : 0, B = raw.map((p, i) => [p[0] + sw * jw[i], p[1] + jaw * jw[i]]), zb = [.05, .1, .12, .16, .2, .24, .26, .24, .2, .12, .02, 0, 0, .04, .14, .24, .3, .33, .3, .24, .16, .06], N = B.length, out = [], cor = [], mid = K("mouth");
  let e0 = 0, e1 = 0; const push = (p, zz, c) => { if (c) cor.push(out.length); out.push(P(p, zz * (a > 100 ? .5 : 1))); };
  for (let i = 0; i < N; i++) { const p = B[i], q = B[(i + 1) % N]; if (i === 1) e0 = out.length; if (i === 11) e1 = out.length; push(p, zb[i], i === 0 || i === 12 || i === 13 || i === 21);
    if (i >= 1 && i <= 10) for (const [u, d] of [[.42, .4], [.64, 1]]) { const m = L2(p, q, u), l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, nx = -(q[1] - p[1]) / l, ny = (q[0] - p[0]) / l, e = d * (.012 + .026 * hash(i * 2.7 + (old ? 4 : 1))) * clamp(l / .07) * (old ? 1.25 : 1); push([m[0] - nx * e * (d > .9 ? 1 : -.1), m[1] + ny * e * (d > .9 ? 1 : -.1) + (d > .9 ? .014 : 0)], zb[i], d > .9); }
    if (i >= 13 && i <= 19 && a < 100) { const m = L2(p, q, .5); push([m[0], m[1] - .014 * hash(i * 1.7)], zb[i], false); } }
  const D = curve(out, cor), sh = (p) => P(p, .2), low = [3, 4, 5, 6, 7, 8, 9], ed = low.map((i) => P(B[i], zb[i])), up = low.slice().reverse().map((i) => { const p = B[i]; return P([lerp(p[0], mid[0], .26), p[1] - (old ? .12 : .1) - .03 * (i % 2)], zb[i]); }); let ins = fillP(curve(ed.concat(up), [0, 6, 7, 13]), C.hairS, old ? .55 : .75);
  if (!small) for (let i = 0; i < 19; i++) { const u = i / 18, j = 1 + u * 10, q = Math.floor(j), E = L2(B[q], B[Math.min(12, q + 1)], j - q), S = [lerp(mid[0], E[0], .5 + .22 * hash(i)), lerp(mid[1] + .03, E[1], .42 + .22 * hash(i * 1.3))], m = L2(S, E, .5), g = Math.sign(E[0] - mid[0]); ins += brush([S, [m[0] + .016 * g, m[1]], L2(S, E, .86)].map(sh), [.1, 1, .1].map((v) => v * (i % 3 ? li * .95 : .017 * k)), i % 3 ? C.hairL : C.hairS, i % 3 ? .8 : .9); }
  const bd = fillP(D, C.hair) + clip(D, ins) + line(D, li * .9, mix(C.hairS, INK, .4)) + line(curve(out.slice(e0, e1 + 1), cor.filter((c) => c >= e0 && c <= e1).map((c) => c - e0), false), lw * .95, INK); let mo = "";
  if (a < 112) {
    const [cx, cy, wn, wf] = mid, lip = cy + moA * .72 + .032, dn = clamp(moA * 8), lm = mix(C.lip, C.skin, .3);
    mo = fillP(curve([[cx - wn * .66 * X.mw, cy - .004 - .02 * clamp(X.ms)], [cx, cy + .004], [cx + wf * .66 * X.mw, cy - .004 - .02 * clamp(X.ms)], [cx + wf * .44, lip + .008], [cx, lip + .018], [cx - wn * .44, lip + .008]].map(Pf), [0, 2]), lm) + mouth(h, C);
    for (const [d, w0] of [[1, wf], [-1, wn]]) { if (w0 < .02 && a > 60 && d > 0) continue; const w = Math.max(w0, .02) * (old ? 2.05 : 1.85) * (1 + .1 * (X.mw - 1)), tip = (old ? .07 : .05) - X.ms * .045 + .5 * moA * (1 - .6 * clamp(X.ms)), T = (u, v) => Pf([cx + d * u * w, cy - .03 + v - .03 * dn * clamp(X.ms) - .008 * dn]);
      const pts = [[0, -.034], [.2, -.058], [.5, -.05], [.8, -.014], [1.04, tip + .004], [.84, tip + .012], [.8, tip + .032], [.6, .03 + .2 * tip], [.5, .044], [.32, .02], [.2, .034], [0, .008]], E = curve(pts.map((p) => T(...p)), [0, 4, 6, 8, 10, 11]);
      mo += fillP(E, C.hair) + (small ? "" : clip(E, [.16, .34, .52, .7].map((u, i) => brush([T(u - .06, -.056 + u * u * .03), T(u + .05, -.014 + u * u * .03), T(u + .1, .03 + u * tip)], [.1, 1, .1].map((v) => v * li * .9), i % 2 ? C.hairS : C.hairL, .9)).join(""))) + line(E, lw * .72, INK); }
    mo += nose(h, C); }
  return { bd, mo };
}
// ============================== THE FATHER ==============================
const DLOCKS = [[1.1, .7, .03], [2.2, .6, .034], [3.1, .6, .03], [4.35, .3, .035], [4.9, .34, .045], [5.4, .3, .04], [6.0, .34, .05], [6.6, .3, .044], [7.2, .34, .05], [9.4, -.6, .034], [10.4, -.6, .036], [11.4, -.7, .032]]; DAD.locks = DLOCKS;
const DHAIR = both([[0, -.27], [7, -.2, 1], [16, -.29], [25, -.215, 1], [36, -.27], [45, -.13, 1], [56, -.17], [64, -.03, 1], [72, -.05], [79, .03, 1], [84, -.06], [96, .0], [106, .5], [180, .5]]).map(([f, y, c]) => [f + (Math.abs(f) < 60 ? 6 : 0), f < 0 && Math.abs(f) < 60 ? y + .02 : y, c]);
export function dadHead(o) {
  const M = PE.M, h = setup({ owner: "dad", ...o }, DAD, HOME_EXPR.dad, B0, "calm", "dad"), C = cols(M.fskin, M.fskinS, M.fskinL, M.fhair, M.fhairS, M.fhairL, PE.E.irisB), { a, k, P, Pf, lw, li, small, X, s, K } = h, on = o.hat !== false; C.brow = mix(C.hairS, INK, .15);
  const sil = skullSil(h, on ? .5 : 1), E = edgeOf(h, DHAIR), hr = sideOf(h, E); let hs = "", f = "";
  if (!small) for (let i = 0; i < 26; i++) { const f0 = -176 + i * 14 + 8 * hash(i), y0 = -.4 + .12 * hash(i * 1.7), y1 = y0 + .16 + .16 * hash(i * 2.3); hs += onSkull(h, Array.from({ length: 6 }, (_, j) => [f0 * (1 + .05 * j / 5) + 3 * j, lerp(y0, Math.abs(f0) > 90 ? y1 + .24 : y1, j / 5)]), (i % 3 ? .011 : .024) * k, i % 3 ? C.hairL : C.hairS, i % 3 ? .75 : .85); }
  const sh = `<g transform="translate(0,${R1((on ? .05 : .026) * k)})">${fillP(on ? sideOf(h, edgeOf(h, both([[0, -.21], [50, -.17], [100, -.05], [180, .02]]))).d : hr.d, C.skinS, .65)}</g>`, wr = !small && a < 80 ? [[-.19, .09], [-.222, .06]].map(([y, l]) => { const c = lerp(K("eyeN")[0], K("eyeF")[0], .5), wd = Math.max(.35, h.front); return brush([[c - l * wd, y + .012 - X.bi * .3], [c, y - X.bi * .5], [c + l * wd, y + .012 - X.bi * .3]].map(Pf), [.1, 1, .1].map((v) => v * li * .85), mix(C.skinS, INK, .25), clamp(X.bi * 14)); }).join("") : "";
  f = faceOf(h, C, sh + wr); const { bd, mo } = beard(h, C, BEARD), hair = clip(sil, fillP(hr.d, C.hair) + clip(hr.d, hs) + line(hr.line, lw * .78, INK)), over = a > 122, ea = ears2(h, C);
  let front = line(sil, lw * 1.7, INK) + fillP(sil, C.hair) + clip(sil, underShade(h, C, .7)) + (over ? f + bd + mo + hair + ea : (a > 20 ? "" : ea) + f + bd + mo + hair + (a > 20 ? ea : "")); front += on ? furHat(h) : rimAll(h, true);
  finish(h); if (on) h.at.crown = P([h.capL[0][0], -.7], .02); return { back: "", front, at: h.at };
}
// a soft leather dome with a broad fur band; the band is a real ring round the head, so it turns with him
function furHat(h) {
  const M = PE.M, { k, P, a, lw, li, small, s } = h, H = { f: M.hat, d: M.hatD, l: M.hatL }, F = { f: mix(M.hatL, "#c8a888", .35), d: mix(M.hat, M.hatL, .45), l: mix(M.hatL, "#f0dcc0", .62) }, ca = Math.cos(a * D2R), sa = Math.sin(a * D2R);
  const low = (th) => lerp(-.055, -.175, .5 + .5 * Math.cos((th - a) * D2R)), ring = (th, y, r) => { const x = Math.sin(th * D2R) * lerp(.455, .485, Math.abs(sa)) * r - .025 * sa * 1, z = Math.cos(th * D2R) * .46 * r; return P([x, y], z * .9); }, n = 15, T = Array.from({ length: n }, (_, i) => -90 + 180 * i / (n - 1)); void ca;
  const bump = (i, z) => (i % 2 ? .02 + .02 * hash(i * 3.1 + z) : -.004), lo = T.map((th, i) => ring(th, low(th) + bump(i, 1), 1.05)), hi = T.map((th, i) => ring(th, low(th) - .255 - bump(i, 5) * .8, 1.05)).reverse(), side = (th, g) => [.2, .5, .8].map((u, i) => { const p = ring(th, low(th) - .255 * (g > 0 ? u : 1 - u), 1.05 + (i === 1 ? .08 : .04)); return p; });
  const band = curve([...lo, ...side(90, 1), ...hi, ...side(-90, -1)], []), dome = curve([ring(-88, -.36, 1), P([-.4, -.56], 0), P([-.2, -.7], 0), P([.03 - .06 * sa, -.728], 0), P([.23, -.688], 0), P([.41, -.55], 0), ring(88, -.36, 1), P([0, -.3], .2)], [0, 6]);
  let d = fillP(curve([P([-.5, -.3], 0), P([-.42, -.55], 0), P([-.23, -.67], 0), P([-.2, -.5], 0), P([-.16, -.3], 0)], [0, 2, 4]), H.d, .75) + fillP(curve([P([.06, -.7], 0), P([.24, -.665], 0), P([.35, -.56], 0), P([.22, -.6], 0)], [0, 2]), H.l, .8); if (!small) for (const x of [-.17, .1]) d += brush([P([x - .1 * sa, -.72], 0), P([x * 1.5 - .06 * sa, -.6], .05), P([x * 1.9, -.44], .1)], [.2, 1, .8].map((v) => v * li * 1.1), mix(H.d, INK, .4), .9);
  const bandIn = fillP(curve([...lo, ...T.map((th, i) => ring(th, low(th) - .07 - (i % 2 ? .035 : 0), 1.05)).reverse()], []), F.d, .85) + fillP(curve([...T.slice(3, 12).map((th, i) => ring(th, low(th) - .235 + (i % 2 ? .0 : .02), 1.05)), ...T.slice(3, 12).map((th, i) => ring(th, low(th) - .18 - (i % 2 ? .03 : 0), 1.05)).reverse()], []), F.l, .7);
  let tuft = ""; if (!small) for (let i = 0; i < 22; i++) { const ph = -180 + i * 16.4 + 6 * hash(i), th = wrapA(ph + a); if (Math.abs(th) > 80) continue; const y = low(th) - .06 - .15 * hash(i * 1.9), q = (dx, dy) => ring(th + dx, y + dy, 1.06); tuft += brush([q(-3, -.026), q(0, .012), q(5, .034)], [.2, 1, .1].map((v) => v * li * (i % 2 ? 1.2 : 1.7)), i % 2 ? mix(F.d, INK, .35) : F.l, .9); } void s;
  return line(dome, lw * 1.7, INK) + fillP(dome, H.f) + clip(dome, d) + line(band, lw * 1.7, INK) + fillP(band, F.f) + clip(band, bandIn + tuft) + (h.o.rim?.a > 0 ? clip(band, brush([.02, .12, .22].map((y) => ring(83 * h.s * (h.o.rim.side ?? 1), low(83) - y, 1.07)), [.3, 1, .3].map((v) => v * .03 * k), h.o.rim.col, h.o.rim.a)) : "");
}
// ============================== THE GRANDFATHER ==============================
const WT = [[60, .0], [70, -.09], [82, -.17], [104, -.19], [130, -.17], [180, -.13]], WB = [[60, .03], [70, .06], [84, .09], [96, .1], [108, .4], [180, .44]];
GRAMPS.locks = [[4.35, .3, .04], [4.9, .34, .055], [5.4, .3, .045], [6.0, .34, .05], [6.6, .3, .044], [7.2, .34, .055], [7.8, .3, .05]];
export function grampsHead(o) {
  const M = PE.M, W = mix(M.linen, "#d8dce6", .35), h = setup({ owner: "gramps", ...o }, GRAMPS, HOME_EXPR.gramps, B0, "calm", "gramps"), C = cols(mix(M.fskin, M.mskinL, .35), mix(M.fskinS, M.mskinS, .4), M.mskinL, W, mix(W, "#7c7c94", .5), M.linenL, mix(PE.E.irisG, PE.E.irisB, .3)), { a, k, P, lw, li, small } = h; C.brow = mix(W, "#8a8894", .25);
  const sil = skullSil(h), f = faceOf(h, C, ""), { bd, mo } = beard(h, C, BEARD_OLD);
  // the wreath of white hair: from the temples round the back, one strip each side that meets in the nape
  const lvl = (T, p) => { let i = 0; while (i < T.length - 2 && T[i + 1][0] < p) i++; return lerp(T[i][1], T[i + 1][1], clamp((p - T[i][0]) / (T[i + 1][0] - T[i][0]))); }, strip = (s0, s1) => { const L = Array.from({ length: 27 }, (_, i) => lerp(s0, s1, i / 26)).map((p) => ({ p, th: wrapA(p + a) })).filter((q) => Math.abs(q.th) < 87); const R = []; for (const q of L) { const z = R[R.length - 1]; if (z && Math.abs(z[z.length - 1].th - q.th) < 40) z.push(q); else R.push([q]); } return R.filter((z) => z.length > 2 && (z.length > 5 || Math.min(...z.map((q) => Math.abs(q.th))) < 45)).map((L) => { L.sort((x, y) => x.th - y.th); const E = (T, z) => L.map(({ p, th }) => { const q = ball(h, p, lvl(T, Math.abs(wrapA(p)))); return P([q[0] * (Math.abs(th) > 78 ? 1.12 : 1), q[1] + z * (Math.round(Math.abs(p) / 8) % 2 ? .016 : -.012)], Math.max(0, q[2])); }); return { t: E(WT, 1), b: E(WB, 0) }; }); };
  let wreath = ""; for (const S of strip(66, 294)) { const D = curve([...S.t, ...S.b.reverse()], [0, S.t.length - 1, S.t.length, 2 * S.t.length - 1]); let hs = ""; if (!small) for (let i = 0; i < 26; i++) { const p = 72 + i * 8.6; hs += onSkull(h, Array.from({ length: 5 }, (_, j) => [p + 3 * j * (p > 180 ? -1 : 1), lerp(-.14 + .05 * hash(i), .08 + .2 * hash(i * 1.4), j / 4)]), (i % 3 ? .01 : .02) * k, i % 3 ? C.hairS : mix(C.hairS, INK, .12), .7); } wreath += clip(sil, fillP(D, C.hair) + clip(D, hs) + line(D, lw * .85, INK)); }
  const shine = clip(sil, fillP(curve([[-24, -.4], [-6, -.445], [16, -.42], [12, -.385], [-8, -.4], [-20, -.365]].map(([p, y]) => { const q = ball(h, p - a * .8, y); return P(q, Math.max(0, q[2])); }), [0, 2]), C.skinL, .95) + fillP(curve([h.cap[8], h.cap[9], h.cap[10], h.cap[11], P(L2(h.capL[11], [0, 0], .12)), P(L2(h.capL[10], [0, 0], .14)), P(L2(h.capL[9], [0, 0], .1))], [0, 3]), C.skinS, .5)), wrk = small || a > 80 ? "" : [[-.2, .13], [-.25, .11], [-.298, .07]].map(([y, l], i) => { const c = .27 * Math.sin(a * D2R); return brush([[c - l * h.front, y + .012], [c - .03, y - .006 - h.X.bi * .4], [c + .04, y + .004 - h.X.bi * .4], [c + l * h.front, y + .008]].map(h.Pf), [.1, 1, .8, .1].map((v) => v * li * .85), mix(C.skinS, INK, .3), .75 - .12 * i); }).join("");
  const over = a > 118, ea = ears2(h, C), tuftE = [-1, 1].map((g) => { const q = ball(h, g * 84, -.03, 1.04); if (q[2] < -.06) return ""; const A = [[0, -.1], [.075, -.075], [.05, -.02], [.1, .02], [.045, .045], [.065, .1], [-.02, .09], [-.045, 0]].map(([x, y]) => P([q[0] + (g > 0 ? 1 : -1) * x * lerp(1, .5, Math.sin(a * D2R)) , q[1] + y], q[2])), D = curve(A, [1, 3, 5]); return line(D, lw * 1.6, INK) + fillP(D, C.hair) + (small ? "" : brush([A[0], L2(A[7], A[3], .4), A[6]], [.1, 1, .1].map((v) => v * li), C.hairS)); }).join("");
  const front = line(sil, lw * 1.6, INK) + fillP(sil, a > 100 ? C.skin : C.skin) + (a > 58 ? "" : clip(sil, fillP(curve([[-.7, .1], [.7, .1], [.7, .9], [-.7, .9]].map((q) => P(q, .1)), [0, 1, 2, 3]), C.hair))) + (over ? f + shine + bd + mo + wreath + ea : (a > 20 ? "" : tuftE + ea) + f + shine + wrk + bd + mo + wreath + (a > 20 ? ea + tuftE : "")) + rimAll(h, true);
  finish(h); return { back: "", front, at: h.at };
}
// ============================== THE BOY ==============================
BOY.locks = [[.5, .6, .05], [1.4, .7, .045], [2.5, .6, .05], [3.5, .55, .045], [4.5, .3, .03], [5.2, .3, .04], [5.8, .34, .045], [6.4, .3, .04], [7.0, .34, .05], [7.7, .3, .04], [8.9, -.6, .045], [10, -.6, .05], [11.2, -.7, .05]];
const BHAIR = both([[0, -.2], [5, -.22], [12, -.12, 1], [22, -.23], [33, -.1, 1], [43, -.2], [53, -.02, 1], [61, -.1], [70, .07, 1], [77, .0], [85, .1, 1], [90, .0], [100, .5], [180, .5]]).map(([f, y, c]) => [f + (Math.abs(f) < 70 ? -7 : 0), f < 0 && Math.abs(f) < 70 ? y - .02 + (c ? .035 : 0) : y, c]);
export function boyHead(o) {
  const M = PE.M, ha = mix(M.mhair, M.hair, .42), h = setup({ owner: "boy", ...o }, BOY, HOME_EXPR.boy, B0, "calm", "boy"), C = cols(mix(M.skin, M.mskin, .5), mix(M.skinS, M.mskinS, .5), M.skinL, ha, mix(M.mhairS, M.hairS, .4), mix(ha, M.hairL, .6), PE.E.irisB), { a, k, P, lw, li, small, s } = h, sil = skullSil(h), hr = sideOf(h, edgeOf(h, BHAIR)); let hs = "";
  const dk = mix(C.hairS, INK, .1), sw = 24; if (!small) for (let i = 0; i < 30; i++) { const f0 = -178 + i * 12 + 7 * hash(i), y0 = -.47 + .1 * hash(i * 1.7), l = .14 + .2 * hash(i * 2.3); hs += onSkull(h, Array.from({ length: 6 }, (_, j) => [f0 + (sw - 34 * hash(i * 3)) * j / 5, lerp(y0, y0 + l + (Math.abs(f0) > 85 ? .2 : 0), j / 5)]), (i % 3 ? .011 : .026) * k, i % 3 ? dk : C.hairL, i % 3 ? .8 : .9); }
  hs += `<path d="${hr.line}" fill="none" stroke="${C.hairS}" stroke-width="${R1(.07 * k)}" opacity=".5"/>`;
  const f = faceOf(h, C, `<g transform="translate(0,${R1(.026 * k)})">${fillP(hr.d, C.skinS, .6)}</g>`), over = a > 20, ea = ears2(h, C), c0 = h.capL[0], tuft = [[-.09, -.12, .05, .05], [.0, -.06, .085, .05], [.05, .05, .07, .045]].map(([x, dx, y, w]) => { const r = [c0[0] + x - .1 * Math.sin(a * D2R), c0[1] + .05 + .3 * x * x], e = [r[0] + dx + h.sway[0] * s * 1.6, c0[1] - y], A = [r, [r[0] + dx * .15, lerp(r[1], e[1], .6)], [r[0] + dx * .6, e[1] + .006], e]; return [c => brush(A.map((p) => P(p, .02)), [1, .8, .5, .04].map((v) => v * w * k + (c === INK ? lw * 1.5 : 0) * (v < .1 ? .7 : 1)), c)]; });
  const front = tuft.map(([q]) => q(INK)).join("") + line(sil, lw * 1.55, INK) + fillP(sil, C.hair) + tuft.map(([q]) => q(C.hair)).join("") + clip(sil, underShade(h, C)) + (over ? "" : ea) + f + clip(sil, fillP(hr.d, C.hair) + clip(hr.d, hs) + line(hr.line, lw * .78, INK)) + (over ? ea : "") + rimAll(h);
  finish(h); return { back: "", front, at: h.at };
}
// ============================== THE LITTLE GIRL ==============================
const THAIR = both([[0, -.31, 1], [8, -.21], [17, -.13, 1], [25, -.2], [38, -.17], [52, -.07], [64, .05, 1], [72, -.03], [84, -.06], [94, .1], [102, .5], [180, .5]]);
export function totHead(o) {
  const M = PE.M, ha = mix(M.hair, M.mhair, .3), h = setup({ owner: "tot", ...o }, TOT, HOME_EXPR.tot, B0, "calm", "tot"), C = cols(mix(M.skin, M.mskin, .6), mix(M.skinS, M.mskinS, .6), M.skinL, ha, mix(M.hairS, M.mhairS, .25), M.hairL, PE.E.irisB), { a, k, P, lw, li, small, s } = h, sil = skullSil(h), hr = sideOf(h, edgeOf(h, THAIR)), dk = mix(C.hairS, INK, .1); let hs = "";
  // the hair runs from the parting to the two little tails
  for (const g of [-1, 1]) if (!small) for (let i = 0; i < 11; i++) { const u = i / 10, y0 = lerp(-.33, -.49, Math.sin(u * 1.57)), f0 = u < .5 ? 3 : 177; hs += onSkull(h, Array.from({ length: 8 }, (_, j) => { const v = j / 7; return [g * lerp(f0, 80, v ** .8), lerp(y0 + (u > .5 ? (u - .5) * 1.3 : 0), -.2 + .02 * (i % 3), v ** 1.4)]; }), (i % 3 ? .0105 : .02) * k, i % 3 ? dk : C.hairL, .85); }
  hs += onSkull(h, Array.from({ length: 7 }, (_, i) => [0, -.31 - .17 * i / 6]), li * 1.5, mix(C.hairS, INK, .45)) + onSkull(h, Array.from({ length: 9 }, (_, i) => [180, -.48 + .8 * i / 8]), li * 1.5, mix(C.hairS, INK, .45));
  const tails = [-1, 1].map((g) => { const q = ball(h, g * 82, -.24, 1.02), [cx, cy] = [q[0], q[1]], dir = Math.sign(q[0] || g) * Math.max(.25, Math.min(1, Math.abs(q[0]) / .34)), sw = h.sway[0] * s * 4, T = (x, y) => P([cx + (x * dir) + sw * x * 5, cy + y + h.sway[1] * 3 * x], q[2] * .9), D = curve([[.0, -.03], [.07, -.1], [.17, -.13], [.25, -.09], [.31, -.015], [.235, -.02], [.27, .06], [.18, .035], [.16, .08], [.07, .05], [0, .034]].map((p) => T(...p)), [4, 5, 6, 7, 8]), tie = curve([[-.015, -.052], [.045, -.062], [.055, .05], [-.01, .058]].map((p) => T(...p)));
    return { z: q[2], svg: line(D, lw * 1.6, INK) + fillP(D, C.hair) + clip(D, fillP(curve([[0, .0], [.1, .0], [.2, .02], [.28, .08], [.1, .12], [0, .08]].map((p) => T(...p))), C.hairS, .7)) + (small ? "" : brush([T(.06, -.03), T(.14, -.06), T(.22, -.05)], [.1, 1, .1].map((v) => v * .016 * k), C.hairL) + brush([T(.05, .0), T(.14, -.02), T(.24, .0)], [.1, 1, .1].map((v) => v * li), dk)) + line(tie, lw * 1.3, INK) + fillP(tie, M.h1) }; });
  const f = faceOf(h, C, `<g transform="translate(0,${R1(.024 * k)})">${fillP(hr.d, C.skinS, .55)}</g>`), over = a > 20, ea = ears2(h, C), pt = (on) => tails.filter((q) => q.z > .03 === on).map((q) => q.svg).join("");
  const front = pt(false) + line(sil, lw * 1.5, INK) + fillP(sil, C.hair) + clip(sil, underShade(h, C)) + (over ? "" : ea) + f + clip(sil, fillP(hr.d, C.hair) + clip(hr.d, hs) + line(hr.line, lw * .78, INK)) + (over ? ea : "") + pt(true) + rimAll(h);
  finish(h); return { back: "", front, at: h.at };
}
