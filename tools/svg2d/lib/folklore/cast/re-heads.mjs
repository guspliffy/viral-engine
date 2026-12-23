// The Red Envelope: THE FOUR HEADS (junHead, linHead, motherHead, fatherHead), living and paper. Typed off key-I1b / I4 / I6 / I8 and the bride sheet. H1, 22 Dec 2026.
// ============================== USAGE ==============================
//   import { junHead, linHead, motherHead, fatherHead, blinkAt } from "./folklore/cast/re-heads.mjs";      RE.resetIds() + RE.mood() first, once per frame
//   const h = linHead({ x, y, k, yaw: 35, pitch: 0, roll: 0, expr: "joy", look: [lx, ly], talk: 0..1, blink: blinkAt(t, 2), t, seed })   -> { back, front, at }
//   draw: h.back, body.back, body.front (its neck), h.front, body.hands
//   x, y = head centre (px); k = px per hh (crown to chin); yaw + = faces screen right (0 front, 35 three-quarter, 90 profile, 180 from behind; minus = the other side), pitch + = looks down (-25..25),
//   roll + = tips clockwise. look -1..1 in SCREEN directions (x right, y down); it adds to the look an expression has of its own.
//   expr: a name | { from, to, u } (a blend, always use it for a change) | { name, ...overrides } (fields: see B0)
//     JUN_EXPR     lucky puzzled uneasy startled honest ashamed love lying afraid crying plead empty bliss calm
//     LIN_EXPR     laugh joy doubt bliss puzzled fright hurt scream numb no rage relief worry calm
//     MOTHER_EXPR  joy proud tender hope sadSmile grave fallen scream calm          FATHER_EXPR  joy grief still
//   tears 0..1: the drop wells (0-.2), runs down the cheek (1 = at the jaw). shake 0..1 (any expr): one head shake "no", 0 and 1 = rest, plan 24-30 f.
//   talk opens the mouth of every expression; feed it 0..1 per syllable (.3 slit, .6 oval, 1 wide). blink works on every expression.
//   paper: p 0..1, from: "right" | "left" | "neck" (screen side the paper comes from). p .5 = the torn edge stands on the middle of the face (reads best at yaw 8-14). 0 = no cost.
//   rim: a colour (E.rim, E.moonRim) or { col, side: "left" | "right" }: a light edge on the hair. Default none.
//   past: (t) => ({ x, y, roll, yaw }) = the same head at an earlier time: braid and loose strands lag behind it (5-8 f, one small overshoot). Leave out = a slow sway only.
//   lin: braid: { side: "front" | "back", shoulder: "left" (default) | "right" (SCREEN side; keep it for a whole shot; key-I4 = "right"), len: 1 (tie at 1.1 hh), lean: hh the tip drifts to screen right, none: true }
//     front = over the shoulder (in `front`, under the jaw); back = down her back (behind the body; from behind, yaw past 100, it lies over it)
//   at = { crown, chin, mouth, eyeL, eyeR (screen left / right), ear (the near one: changes sides at yaw 0), earL, earR, neckTop, braidTie } screen px
//   POSES of the keys: see KEYS in re-heads-proof.mjs
// ===================================================================
import * as RE from "../../legend-re-look.mjs";
import { logHead } from "../../limbs.mjs";
import { curve, brush } from "./kun-heads.mjs";
const { M, E, lerp, clamp, hash, mix, uid } = RE;
export { blinkAt } from "./kun-heads.mjs";
const D2R = Math.PI / 180, R1 = (v) => Math.round(v * 10) / 10;
const sm = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); };
const fillP = (d, c, op = 1) => op <= .01 ? "" : `<path d="${d}" fill="${c}"${op < 1 ? ` opacity="${Math.round(op * 100) / 100}"` : ""}/>`;
const line = (d, w, c = E.ink) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${R1(w)}" stroke-linejoin="round" stroke-linecap="round"/>`;
const both = (d, c, w) => `<path d="${d}" fill="${c}" stroke="${E.ink}" stroke-width="${R1(w)}" stroke-linejoin="round"/>`;
const poly = (p) => "M" + p.map(([x, y]) => `${R1(x)},${R1(y)}`).join("L") + "Z";
const oval = (cx, cy, rx, ry, rot = 0) => { const c = Math.cos(rot), s = Math.sin(rot); return Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4, x = Math.cos(a) * rx, y = Math.sin(a) * ry; return [cx + x * c - y * s, cy + x * s + y * c]; }); };

// ---------- outlines (hh, origin = head centre) at these yaws; minus yaw = mirrored ----------
const YAWS = [0, 35, 60, 90, 135, 180];
// skin, 20 points: 0 top, 1-9 far side down (1 forehead 2 brow 3 bridge 4 nose tip 5 nose base 6 upper lip 7 mouth 8 lower lip 9 chin front), 10 chin, 11-19 near side up. sym = give the far side, mirror it
const sym = (a, N) => { const o = a.slice(); for (let i = a.length; i < N; i++) { const [x, y] = a[N - i]; o.push([-x, y]); } return o; };
const BACKSKIN = sym([[0, -.2], [.1, -.18], [.18, -.1], [.2, -.03], [.21, .05], [.21, .12], [.2, .18], [.18, .22], [.15, .26], [.1, .3], [0, .33]], 20);
const JSKIN = [
  sym([[0, -.4], [.235, -.31], [.305, -.13], [.318, -.03], [.32, .06], [.318, .14], [.31, .21], [.292, .28], [.26, .35], [.182, .435], [0, .493]], 20),
  [[.02, -.4], [.24, -.32], [.332, -.14], [.346, -.045], [.348, .05], [.344, .13], [.334, .2], [.314, .27], [.284, .34], [.225, .425], [.105, .488], [-.025, .482], [-.128, .437], [-.205, .367], [-.248, .285], [-.268, .2], [-.268, .1], [-.26, 0], [-.235, -.14], [-.14, -.32]],
  [[.08, -.4], [.25, -.31], [.333, -.14], [.332, -.04], [.342, .06], [.345, .14], [.333, .2], [.32, .275], [.298, .345], [.25, .435], [.15, .5], [.05, .49], [-.02, .455], [-.08, .4], [-.125, .32], [-.15, .22], [-.155, .1], [-.14, 0], [-.1, -.14], [-.02, -.32]],
  [[.1, -.38], [.24, -.29], [.305, -.12], [.306, -.03], [.395, .155], [.348, .203], [.356, .262], [.33, .305], [.34, .35], [.31, .455], [.22, .505], [.12, .49], [.035, .45], [-.035, .4], [-.08, .32], [-.1, .22], [-.095, .1], [-.07, 0], [-.02, -.14], [.03, -.3]],
  [[.25, -.3], [.3, -.23], [.335, -.12], [.342, -.03], [.352, .06], [.354, .14], [.345, .21], [.328, .28], [.3, .35], [.25, .42], [.2, .435], [.17, .42], [.15, .38], [.14, .32], [.135, .25], [.135, .18], [.14, .1], [.15, 0], [.17, -.12], [.2, -.23]],
  BACKSKIN];
const LSKIN = [
  sym([[0, -.4], [.225, -.31], [.3, -.13], [.318, -.03], [.326, .06], [.324, .14], [.312, .21], [.288, .285], [.248, .355], [.165, .44], [0, .495]], 20),
  [[.02, -.4], [.235, -.32], [.33, -.14], [.35, -.045], [.358, .05], [.356, .13], [.344, .2], [.322, .275], [.286, .35], [.22, .432], [.095, .493], [-.03, .482], [-.128, .437], [-.202, .366], [-.246, .285], [-.268, .195], [-.272, .1], [-.262, 0], [-.235, -.14], [-.14, -.32]],
  [[.08, -.4], [.25, -.31], [.335, -.14], [.338, -.04], [.352, .06], [.358, .14], [.348, .205], [.335, .28], [.31, .355], [.255, .445], [.15, .498], [.045, .485], [-.03, .445], [-.09, .385], [-.13, .31], [-.152, .21], [-.155, .1], [-.14, 0], [-.1, -.14], [-.02, -.32]],
  [[.1, -.38], [.24, -.29], [.303, -.12], [.3, -.03], [.378, .165], [.342, .205], [.355, .262], [.328, .305], [.34, .35], [.305, .45], [.215, .498], [.115, .485], [.03, .445], [-.04, .39], [-.085, .31], [-.1, .21], [-.095, .1], [-.07, 0], [-.02, -.14], [.03, -.3]],
  [[.25, -.3], [.3, -.23], [.335, -.12], [.345, -.03], [.36, .06], [.364, .14], [.355, .21], [.335, .285], [.305, .355], [.25, .42], [.2, .435], [.17, .42], [.15, .38], [.14, .32], [.135, .25], [.135, .18], [.14, .1], [.15, 0], [.17, -.12], [.2, -.23]],
  BACKSKIN];
const scaleSkin = (S, f) => S.map((a, j) => j > 4 ? a : a.map(([x, y], i) => f(x, y, i, j)));
const FSKIN = scaleSkin(JSKIN, (x, y) => [x * (1 + .07 * sm(.0, .3, y) + .02), y]);   // the father: a squarer jaw
const MSKIN = scaleSkin(LSKIN, (x, y) => [x * (1 - .015 * sm(.05, .3, y)), y]);
// cap (outer hair), 14 points: 0 crown, 1-5 far side down, 6 far low (corner), 7 under, 8 near low (corner), 9-13 near side up
const JCAP = [
  sym([[0, -.5], [.15, -.487], [.29, -.42], [.375, -.295], [.408, -.15], [.392, -.03], [.335, .08], [0, .12]], 14),
  [[.04, -.515], [.2, -.475], [.33, -.38], [.405, -.25], [.425, -.11], [.392, 0], [.335, .085], [0, .2], [-.3, .33], [-.42, .22], [-.505, .06], [-.52, -.14], [-.43, -.35], [-.22, -.478]],
  [[.04, -.512], [.2, -.475], [.33, -.39], [.4, -.27], [.398, -.15], [.345, -.05], [.25, .03], [0, .2], [-.27, .36], [-.42, .25], [-.525, .08], [-.545, -.13], [-.45, -.35], [-.23, -.478]],
  [[.05, -.505], [.21, -.475], [.33, -.4], [.395, -.3], [.38, -.2], [.3, -.1], [.2, 0], [0, .2], [-.23, .38], [-.41, .28], [-.535, .1], [-.558, -.12], [-.46, -.35], [-.24, -.475]],
  [[0, -.505], [.17, -.48], [.32, -.39], [.405, -.25], [.425, -.08], [.4, .06], [.3, .2], [.05, .41], [-.2, .41], [-.39, .28], [-.505, .1], [-.52, -.12], [-.43, -.33], [-.22, -.47]],
  sym([[0, -.5], [.15, -.487], [.3, -.415], [.395, -.285], [.428, -.12], [.41, .04], [.32, .22], [0, .4]], 14)];
const LCAP = [
  sym([[0, -.5], [.17, -.485], [.32, -.4], [.41, -.25], [.445, -.05], [.435, .14], [.35, .33], [0, .4]], 14),
  [[.03, -.507], [.19, -.47], [.315, -.365], [.38, -.215], [.39, -.05], [.36, .12], [.25, .27], [0, .36], [-.36, .4], [-.49, .25], [-.555, .04], [-.54, -.16], [-.43, -.36], [-.22, -.478]],
  [[.04, -.507], [.2, -.472], [.32, -.38], [.385, -.25], [.38, -.1], [.32, .04], [.22, .18], [0, .36], [-.33, .41], [-.485, .27], [-.565, .06], [-.556, -.15], [-.45, -.355], [-.23, -.478]],
  [[.05, -.505], [.21, -.475], [.32, -.4], [.375, -.3], [.355, -.19], [.28, -.08], [.18, .03], [0, .3], [-.27, .41], [-.46, .29], [-.565, .08], [-.565, -.14], [-.46, -.355], [-.24, -.475]],
  [[0, -.505], [.17, -.48], [.32, -.39], [.41, -.25], [.432, -.07], [.41, .08], [.31, .24], [.05, .42], [-.23, .42], [-.42, .3], [-.53, .1], [-.54, -.12], [-.44, -.33], [-.22, -.475]],
  sym([[0, -.5], [.16, -.487], [.315, -.405], [.415, -.26], [.45, -.07], [.44, .1], [.33, .3], [0, .42]], 14)];
const MCAP = LCAP.map((a) => a.map(([x, y], i) => [x * .945, y > 0 ? y * .93 : y]));
// hairline, SIGNED points on the head (x right at yaw 0, y, z = toward us, 1 = corner): it slides over the skull with any yaw. First 7 or so = left temple .. right temple, then closed over the top
const TOP = [[.37, -.12, -.06], [.31, -.3, 0], [.16, -.425, .1], [0, -.45, .13], [-.16, -.425, .1], [-.31, -.3, 0], [-.37, -.12, -.06]];
const JLINE = [[-.312, .1, -.04, 1], [-.29, -.02, .05], [-.262, -.075, .13], [-.225, -.15, .21], [-.17, -.245, .27], [-.105, -.315, .3, 1], [-.03, -.265, .335], [.05, -.24, .345], [.13, -.22, .32], [.21, -.175, .26], [.262, -.115, .18], [.294, -.04, .07], [.314, .09, -.04, 1], ...TOP];
// Jun's loose locks over the hairline: signed points on the head, root to tip, + root width. The tips point where the key's do: away from the parting, one long strand between the brows
const JLOCKS = [[.066, [-.27, -.2, .12], [-.292, -.05, .04], [-.3, .135, -.02]], [.058, [-.2, -.24, .22], [-.262, -.09, .13], [-.262, .045, .125]], [.046, [-.13, -.3, .28], [-.212, -.17, .22], [-.236, -.05, .19]],
  [.064, [.0, -.31, .33], [.04, -.16, .36], [-.022, .035, .375]], [.046, [.1, -.3, .32], [.128, -.18, .34], [.112, -.05, .345]], [.05, [.17, -.28, .28], [.226, -.18, .25], [.236, -.07, .22]], [.056, [.21, -.24, .2], [.278, -.11, .13], [.296, .035, .08]]];
const LLINE = [[-.306, .215, -.05, 1], [-.29, .1, .03], [-.268, .0, .13], [-.19, -.125, .235], [-.09, -.235, .305], [.03, -.335, .335, 1], [.13, -.235, .295], [.215, -.12, .22], [.275, .0, .12], [.293, .1, .03], [.306, .215, -.05, 1], ...TOP];
const MLINE = [[-.318, .07, -.05, 1], [-.29, -.03, .06], [-.25, -.13, .17], [-.14, -.255, .27], [0, -.325, .32, 1], [.14, -.255, .27], [.25, -.13, .17], [.29, -.03, .06], [.318, .07, -.05, 1], ...TOP];
const FLINE = [[-.32, .09, -.05, 1], [-.298, -.05, .05], [-.288, -.14, .12], [-.262, -.27, .16, 1], [-.16, -.285, .26], [.02, -.33, .31], [.17, -.29, .26], [.262, -.27, .16, 1], [.288, -.14, .12], [.298, -.05, .05], [.32, .09, -.05, 1], ...TOP];
// light strokes in the hair: [lon, lat] degrees on the hair ball (lon 0 = front, 90 = screen right at yaw 0), + width
const JSHEEN = [[.026, [-128, 34], [-108, 56], [-62, 68], [-18, 60]], [.018, [-112, 22], [-92, 40], [-62, 50], [-30, 44]], [.02, [-104, 6], [-88, 22], [-70, 32], [-52, 32]], [.026, [-40, 82], [16, 76], [40, 58], [50, 34]], [.016, [4, 64], [28, 56], [42, 42], [49, 24]], [.022, [64, 74], [78, 54], [84, 32], [85, 8]], [.026, [104, 66], [114, 44], [117, 20], [114, -4]], [.026, [-124, 70], [-140, 46], [-146, 20], [-143, -4]], [.018, [-156, 72], [-170, 48], [-175, 20], [-174, 0]], [.024, [156, 70], [148, 46], [147, 18], [149, -2]]];
const LSHEEN = [[.07, [-16, 60], [-44, 52], [-72, 36], [-88, 16], [-93, -2]], [.04, [-42, 30], [-62, 20], [-76, 4], [-82, -12]], [.028, [-30, 80], [-78, 68], [-104, 46], [-110, 26]], [.07, [20, 60], [46, 52], [72, 36], [88, 16], [93, -2]], [.04, [44, 30], [63, 20], [76, 4], [82, -12]], [.028, [34, 80], [78, 68], [104, 46], [110, 26]], [.06, [-122, 58], [-134, 36], [-138, 12], [-140, -8]], [.06, [122, 58], [134, 36], [138, 12], [140, -8]], [.05, [-158, 50], [-164, 28], [-165, 4]], [.05, [158, 50], [164, 28], [165, 4]]];

// ---------- the four people ----------
const COMMON = { eye: [.152, .032], eyeW: .204, eyeH: .094, lift: .024, iris: .046, lash: .0235, wing: .12, brow: [[.252, -.074], [.202, -.106], [.148, -.117], [.096, -.105], [.052, -.077]], browW: .029, ear: [.345, .1, -.105], earR: .108, mouth: .298, mouthW: .078, noseY: -.012, lipW: .0125, lipFill: 0 };
const JUN = { ...COMMON, eyeH: .07, lash: .0185, wing: 0, iris: .043, lift: .02, browW: .035, brow: [[.256, -.066], [.204, -.092], [.152, -.1], [.1, -.093], [.05, -.076]], who: "jun", skin: JSKIN, cap: JCAP, line: JLINE, sheen: JSHEEN };
const LIN = { ...COMMON, who: "lin", skin: LSKIN, cap: LCAP, line: LLINE, sheen: LSHEEN, eyeW: .214, eyeH: .106, lift: .026, iris: .049, wing: .7, lash: .027, browW: .022, brow: [[.25, -.082], [.205, -.123], [.15, -.137], [.1, -.122], [.06, -.092]], ear: [.352, .175, -.1], earR: .102, mouthW: .074, lipW: .014, lipFill: 1 };
const MOTHER = { ...LIN, who: "mother", skin: MSKIN, cap: MCAP, line: MLINE, eyeW: .196, eyeH: .09, lift: .012, iris: .045, wing: .4, lash: .025, ear: [.326, .125, -.09], browW: .02, age: 1, bun: true };
const FATHER = { ...COMMON, who: "father", skin: FSKIN, cap: JCAP, line: FLINE, sheen: JSHEEN, eyeW: .182, eyeH: .082, lift: -.004, iris: .043, lash: .024, wing: .15, browW: .034, age: 1.15 };

// ---------- expressions. open = upper lid, low = lower lid pushed up, arc = where shut lids meet (+1 a happy bow, -1 a resting one), bi / bo / ba = brow inner / outer / arch lift (+ up), kn = brows drawn together,
//   mo = mouth open, ms = corners (+ smile, - down), mw = width, mr = roundness, mx = one-sided corner, tk = how far talk opens the mouth, jw = jaw pushed forward, sq = square crying mouth, bl = blush, iris = size, lx / ly = its own look, line = age lines ----------
export const B0 = { open: 1, low: 0, arc: -.35, bi: 0, bo: 0, ba: 0, kn: 0, mo: 0, ms: .3, mw: 1, mr: 0, mx: 0, sq: 0, bl: .35, iris: 1, lx: 0, ly: 0, wet: 0, tk: 1, jw: 0 };
export const JUN_EXPR = {
  calm: {}, lucky: { open: .84, low: 0, ms: 1, mw: 1.05, bi: .004, ly: .85, bl: .6 }, puzzled: { bi: .02, bo: -.012, ms: -.25, mw: .7, mx: .5, skew: 1 }, uneasy: { open: 1.04, bi: .042, bo: -.022, ms: -.45, mw: .72, iris: .94 },
  startled: { open: 1.3, bi: .036, bo: .026, ba: .012, mo: .055, mw: .56, mr: .9, ms: 0, iris: .82, bl: .1 }, honest: { open: .98, bi: .024, bo: -.008, ms: .2, mw: .85, bl: .4 },
  ashamed: { open: .74, low: .08, bi: .046, bo: -.026, ms: -.4, mw: .72, lx: -.55, ly: .75, bl: .8 }, love: { open: .9, low: .14, bi: .016, bo: -.002, ms: 1.05, mw: 1.05, ly: -.25, bl: .8 },
  lying: { open: 1.05, bi: .03, bo: -.012, ms: .95, mw: 1.0, mx: .35, lx: .8, ly: .05, iris: .92, bl: .15 }, afraid: { open: 1.26, bi: .06, bo: -.012, mo: .028, ms: -.6, mw: .8, mr: .1, iris: .8, bl: 0 },
  crying: { open: .72, low: .28, bi: .072, bo: -.04, kn: .008, mo: .058, ms: -1.3, mw: 1.1, sq: .7, wet: 1, bl: .7 }, plead: { open: 1.12, low: .06, bi: .07, bo: -.034, mo: .058, ms: -1.2, mw: 1.08, sq: .8, wet: 1, bl: .45 },
  empty: { open: .72, ms: -.12, mw: .8, bi: .012, bo: -.012, bl: 0, iris: .96 }, bliss: { open: 0, arc: 1, ms: .95, mw: 1, bi: .004, bl: .8 },
};
export const LIN_EXPR = {
  calm: {}, laugh: { open: 0, arc: 1, mo: .062, ms: 1.5, mw: 1.35, bi: .014, bl: .9 }, joy: { open: .88, low: .22, arc: 1, bi: .045, bo: -.006, mo: .034, ms: 1.3, mw: 1.2, wet: 1, bl: 1 },
  doubt: { open: .84, low: .1, bi: -.012, bo: .012, ms: -.2, mw: .72, mx: .6, skew: 1, lx: .3 }, bliss: { open: 0, arc: 1, ms: 1, mw: 1.05, bi: .006, bl: 1 }, puzzled: { bi: .022, bo: -.012, ms: -.15, mw: .66, skew: .8 },
  fright: { open: 1.3, bi: .062, bo: -.004, mo: .05, ms: -.4, mw: .66, mr: .7, iris: .78, bl: 0 }, hurt: { open: .8, low: .18, bi: .068, bo: -.034, ms: -.75, mw: .78, wet: 1, bl: .5 },
  scream: { open: 0, arc: .55, bi: -.03, bo: -.012, kn: .03, mo: .125, ms: -.7, mw: 1.05, mr: .55, sq: .5, bl: .6 }, numb: { open: .92, low: .08, bi: .076, bo: -.03, mo: .046, ms: -1.2, mw: 1.1, sq: .6, wet: 1, bl: .5 },
  no: { open: .74, low: .2, bi: .06, bo: -.03, kn: .01, mo: .03, ms: -.8, mw: .85, sq: .4, wet: 1, bl: .5 }, rage: { open: .92, low: .22, bi: -.078, bo: .018, ba: -.022, kn: .034, mo: .07, ms: -.9, mw: 1.18, sq: 1, iris: .84, bl: 1, tk: 1.6, jw: 1 },
  relief: { open: 0, arc: -.75, bi: .024, bo: -.012, ms: .9, mw: 1, bl: .9 }, worry: { open: 1.02, bi: .055, bo: -.024, ms: -.4, mw: .7, bl: .3 },
};
export const MOTHER_EXPR = {
  calm: { ms: .3 }, joy: { open: .74, low: .3, arc: 1, bi: .06, bo: -.012, mo: .05, ms: 1.2, mw: 1.3, wet: 1, bl: .8 }, proud: { open: .82, low: .14, arc: 1, bi: .006, bo: .006, ms: 1.05, mw: 1.12, bl: .6 }, tender: { open: .74, low: .18, bi: .032, bo: -.012, ms: .8, mw: 1, bl: .7 },
  hope: { open: 1.06, low: .06, bi: .046, bo: -.004, ms: .55, mw: .95, mo: .012, wet: .6, bl: .5 }, sadSmile: { open: .7, low: .12, bi: .056, bo: -.03, ms: .22, mw: .84, wet: .5, ly: .4, bl: .25 }, grave: { open: .92, bi: -.018, bo: -.014, kn: .012, ms: -.35, mw: .8, bl: 0 },
  fallen: { open: 1.22, bi: .064, bo: -.024, mo: .034, ms: -.75, mw: .76, mr: .3, iris: .82, bl: 0 }, scream: { open: 1.2, bi: .05, bo: -.01, kn: .012, mo: .1, ms: -.3, mw: 1, mr: .5, iris: .82, bl: .3 },
};
export const FATHER_EXPR = {
  still: { open: .84, ms: -.1, mw: .95, bi: .012, bo: -.016, bl: .1 }, calm: { open: .84, ms: -.1, mw: .95, bi: .012, bo: -.016, bl: .1 }, joy: { open: .66, low: .3, arc: 1, bi: .036, bo: -.012, mo: .03, ms: 1.2, mw: 1.3, wet: 1, bl: .6 }, grief: { open: .56, low: .14, bi: .056, bo: -.04, ms: -.65, mw: .92, ly: .6, wet: .8, bl: 0 },
};
const TABLES = { jun: [JUN_EXPR, "calm"], lin: [LIN_EXPR, "calm"], mother: [MOTHER_EXPR, "calm"], father: [FATHER_EXPR, "still"] };
function expression(who, e) {
  const [T, def] = TABLES[who];
  const one = (q) => { if (q && typeof q === "object" && q.from !== undefined) return expression(who, q); const nm = typeof q === "string" ? q : q?.name ?? def; if (!T[nm]) throw new Error(`re-heads: ${who} has no expr "${nm}" (have ${Object.keys(T).join(", ")})`); return { skew: 0, ...B0, ...T[nm], ...(q && typeof q === "object" ? q : {}) }; };
  if (e && typeof e === "object" && e.from !== undefined) { const a = one(e.from), b = one(e.to), u = clamp(e.u ?? 0), o = {}; for (const q of Object.keys(a)) if (typeof a[q] === "number") o[q] = lerp(a[q], b[q] ?? a[q], u); return o; }
  return one(e);
}
const keyed = (T, a) => { let i = 0; while (i < YAWS.length - 2 && a > YAWS[i + 1]) i++; const u = clamp((a - YAWS[i]) / (YAWS[i + 1] - YAWS[i])); return T[i].map((p, j) => [lerp(p[0], T[i + 1][j][0], u), lerp(p[1], T[i + 1][j][1], u)]); };
const surf = (x, y) => .335 * Math.sqrt(Math.max(.04, 1 - (x / .36) ** 2)) * (1 - .3 * ((y - .08) / .5) ** 2);   // the front of the face: depth at a point

// a light stroke on the hair ball: cut where the ball turns away (a brush never thinner than a hair would leave threads)
const ballPts = (L) => L.map(([lo, la]) => { const c = Math.cos(la * D2R); return [Math.sin(lo * D2R) * c * .375, -.055 - Math.sin(la * D2R) * .41, Math.cos(lo * D2R) * c * .44 - .02]; });
function ballStroke(G, L, w) { const q = ballPts(L), v = q.map((p) => sm(-.02, .14, G.Z(p))), N = q.length, ws = q.map((_, i) => (i === 0 || i === N - 1 ? .1 : 1) * w * G.k * v[i]); let i0 = 0, i1 = N - 1; while (i0 < i1 && ws[i0 + 1] < .6) i0++; while (i1 > i0 && ws[i1 - 1] < .6) i1--; return i1 - i0 < 1 ? null : { pts: q.slice(i0, i1 + 1).map((p) => G.Q(p)), ws: ws.slice(i0, i1 + 1) }; }
// ---------- one head's geometry ----------
function geo(o, C) {
  const k = o.k ?? 200; let yaw = (((o.yaw ?? 35) + 540) % 360) - 180; if (yaw === -180) yaw = 180;
  if (o.shake) { const u = clamp(o.shake); yaw += 15 * Math.sin(u * Math.PI * 4) * sm(0, .12, u) * (1 - sm(.6, 1, u) * .8) * (1 - sm(.92, 1, u)); }
  const s = yaw < 0 ? -1 : 1, a = Math.abs(yaw), roll = o.roll ?? 0, pitch = o.pitch ?? 0, cr = Math.cos(roll * D2R), sr = Math.sin(roll * D2R), cp = Math.cos(pitch * D2R), sp = Math.sin(pitch * D2R), cy = Math.cos(yaw * D2R), sy = Math.sin(yaw * D2R);
  const put = (x, y) => [o.x + (x * cr - y * sr) * k, o.y + (x * sr + y * cr) * k];
  const P = ([x, y], z = 0) => put(x * s, y * cp + z * sp);              // a point of an outline drawing
  const Z = ([x, , z]) => (z - .04) * cy - x * sy;                       // depth after the turn
  const Q = ([x, y, z]) => put(x * cy + (z - .04) * sy, y * cp + Z([x, y, z]) * sp);   // a signed point on the head
  const F = ([x, y], up = 0) => Q([x, y, surf(x, y) + up]);              // a signed point on the face
  return { k, yaw, s, a, roll, pitch, P, Q, Z, F, put, front: Math.max(0, cy), lw: Math.max(3.2, .024 * k), cy, sy };
}
const SKZ = [.15, .14, .1, .08, .07, .07, .07, .08, .09, .1, .11, .1, .08, .06, .04, .02, 0, 0, .05, .1];

function draw(o, C, paper) {
  const G = geo(o, C), { k, a, s, yaw, P, Q, Z, F, lw } = G, X = { ...expression(C.who, o.expr), shift: (o.paper ?? 0) > 0 && o.from !== "neck" ? (o.from === "left" ? 1 : -1) * .052 * sm(.15, .5, o.paper) : 0 }, seed = o.seed ?? 1, t = o.t ?? 0, at = {};
  const hair = C.who === "father" ? M.fhair : M.hair, sheen = C.who === "father" ? mix(M.fhair, M.white, .28) : M.sheen, skin = paper ? M.paper : M.skin, skinS = paper ? M.paperS : M.skinS;
  const S = (pts, corners, closed = true) => paper ? curve(pts, corners, closed, .5) : curve(pts, corners, closed);   // cut paper = straight facets
  const talk = paper ? 0 : clamp(o.talk ?? 0), blink = paper ? 0 : clamp(o.blink ?? 0), mo = paper ? 0 : X.mo + talk * .058 * X.tk;
  // ---- outer hair ----
  const cap = keyed(C.cap, a).map((p, i) => C.who === "jun" && (i < 2 || i === 13) ? [p[0], p[1] * .982] : p), capP = cap.map((p, i) => P(p, i > 3 && i < 11 ? -.1 : -.05)), capD = S(capP, [6, 8]);
  let cp = both(capD, hair, lw * 1.05);
  // one pointed lock along px points root..tip
  const lock = (p3, w, lead = .5) => { const pts = p3, N = pts.length, A = [], B2 = []; pts.slice(0, -1).forEach((q, i) => { const n = pts[i + 1], b = pts[Math.max(0, i - 1)], dx = n[0] - b[0], dy = n[1] - b[1], l = Math.hypot(dx, dy) || 1, h = w * k * [.46, .4][i]; A.push([q[0] - dy / l * h, q[1] + dx / l * h]); B2.push([q[0] + dy / l * h, q[1] - dx / l * h]); }); const P2 = [...A, pts[N - 1], ...B2.reverse()]; const n1 = A.length, edge = P2.slice(1, P2.length - 1); return fillP(paper ? poly(P2) : curve(P2, [n1 - 1]), hair) + line(paper ? "M" + edge.map((q) => q.map(R1).join(",")).join("L") : curve(edge, [n1 - 2], false), lw * lead); };   // no ink at the root: it melts into the hair
  let locksB = "";
  if (C.who === "jun") {   // locks that break the outline. Both sides alike at yaw 0, so nothing jumps when he looks across; the nape lock grows in with the turn
    const tl = strandLag(o, k), sway = (q, f = 1) => [q[0] + tl * f, q[1]], off = (q, f, dx = 0, dy = 0) => [q[0] * f + dx, q[1] * f + dy], prof = 1 - .8 * sm(58, 86, a) * (1 - sm(100, 130, a)), bk = 1 - .6 * sm(140, 180, a);
    for (const [sd, ix] of [[1, (i) => i], [-1, (i) => (14 - i) % 14]]) {
      const c = (i) => cap[ix(i)], f = sd > 0 ? prof : 1, pp = (q) => P(q, -.06), L = (u, v, w, W2) => lock([pp(u), pp(v), sway(pp(w))], W2, .8);
      locksB += L(off(c(1), .9), off(c(3), 1.0), off(lerpP(c(3), c(4), .8), 1.0, sd * .06 * f, .02), .13) + L(off(c(3), .86), off(c(4), .97), off(c(5), 1.0, sd * .05 * f * bk, .035 + .06 * f), .13);
      if (sd < 0) { const g = sm(8, 34, a) * (1 - sm(150, 178, a)); if (g > .02) locksB += L(off(c(5), .9), off(c(6), .95), off(c(6), 1, -.065 * g, .055 * g), .12) + L(off(c(5), .7), off(c(6), .82, .02), off(c(6), 1, .05 * g, .06 * g), .1); }
    }
    locksB += lock([Q([-.24, -.32, -.14]), Q([-.06, -.462, -.02]), Q([.17, -.54, .13])], .11, .8) + lock([Q([.02, -.34, -.16]), Q([.18, -.432, 0]), Q([.345, -.415, .12])], .12, .8);
  }
  cp = locksB + cp;
  let bun = "", bunF = "";
  if (C.bun) { const c = [0, .1, -.55], b = Q(c), r = .165 * k, bz = Z(c) > .1, d = S(oval(...b, r, r * .92, .3), []); const g = both(d, hair, lw) + brush([[-.1, -.05], [-.02, -.1], [.08, -.06]].map(([x, y]) => [b[0] + x * k * s, b[1] + y * k]), [.004, .02, .003].map((v) => v * k), sheen) + brush([[-.09, .05], [.0, .0], [.1, .04]].map(([x, y]) => [b[0] + x * k * s, b[1] + y * k]), [.003, .018, .003].map((v) => v * k), M.ghair); if (bz) bunF = g; else bun = g; }
  // ---- ears ----
  const ear = (side) => {
    const [ex, ey, ez] = C.ear, c = [side * ex, ey, ez], z = Z(c), w = .62 + .38 * Math.abs(G.sy), p = (u, v) => { const q = Q(c), cr = Math.cos(G.roll * D2R), sr = Math.sin(G.roll * D2R), dir = (side * G.cy >= 0 ? 1 : -1) * (Math.abs(G.sy) > .94 ? 1 : 1), out = a > 90 && side === -s ? -s : side === -s ? -s : s, x = u * out * w * C.earR * k, y = v * C.earR * k; return [q[0] + x * cr - y * sr, q[1] + x * sr + y * cr]; };
    const E1 = [[-.5, -.6], [.0, -1.02], [.62, -.92], [1, -.35], [.86, .35], [.45, .95], [-.05, 1.12], [-.5, .75]].map(([u, v]) => p(u, v));
    return { z, svg: both(S(E1, []), skin, lw * .9) + brush([[.05, -.55], [.45, -.6], [.6, -.2], [.4, .2], [.12, .35]].map(([u, v]) => p(u, v)), [.003, .009, .011, .009, .002].map((v) => v * k), mix(M.skinS, E.ink, .45)) };
  };
  const eN = ear(-s), eF = ear(s); at.ear = Q([-s * C.ear[0], C.ear[1], C.ear[2]]); at.earL = Q([-C.ear[0], C.ear[1], C.ear[2]]); at.earR = Q(C.ear);
  let ears = a < 150 ? (a < 40 ? eF.svg : "") + eN.svg : "", earsB = a >= 150 ? eN.svg + eF.svg : "";
  // ---- the fringe (drawn over the face) ----
  let fr = "", lp = null; const tip = strandLag(o, k), LN = C.line.length - 7, lco = C.line.map((p, i) => p[3] ? i : -1).filter((i) => i >= 0), sk = keyed(C.skin, a).map((p) => [...p]);
  if (a < 150) {
    // a point that turns past the far edge of the face slides out into the hair behind it (never folds back over the eye)
    const edge = sk[2][0] + .045, ty = lerp(.0, -.17, sm(45, 88, a));
    const onHead = (p) => { const z = Z(p), v = Q(p[2] > .27 && a > 28 ? [p[0], lerp(p[1], Math.min(p[1], -.19), sm(28, 62, a)), p[2]] : p); if (p[3] && p[2] > .34) v[0] += tip; const far = p[0] * s > 0 ? sm(.17, .0, z) : a > 90 ? sm(.0, -.12, z) : 0; if (far <= 0) return v; const y0 = Math.min(p[1], ty), T = P([Math.max(edge - Math.max(0, -.2 - y0) * .55, .1), y0], .05); return [lerp(v[0], T[0], far), lerp(v[1], T[1], far)]; };
    lp = C.line.map(onHead);
    fr = fillP(S(lp, lco), hair) + line(S(lp.slice(0, LN), lco, false), lw * .8);
    if (C.who === "jun") for (const [w, ...L] of JLOCKS) { const q = L.map(onHead); q[2] = [q[2][0] + tip * 1.5, q[2][1]]; if (Math.hypot(q[2][0] - q[0][0], q[2][1] - q[0][1]) > .05 * k) fr += lock(q, w); }
  }
  // ---- the face ----
  const showFace = a < 150, jd0 = 0; { const jd = mo * .32; [[8, .3], [9, .8], [10, 1], [11, .9], [12, .5], [13, .2]].forEach(([i, w]) => { sk[i][1] += jd * w + .014 * X.jw * w; sk[i][0] += .03 * X.jw * w * Math.abs(G.sy); }); }
  const skP = sk.map((p, i) => P(p, SKZ[i])); let f = "", feat = "";
  if (showFace) {
    const pick = paper ? [0, 2, 4, 6, 8, 10, 12, 14, 16, 18] : null, sp = pick ? pick.map((i) => skP[i]) : skP, d = S(sp, []), id = uid("f"), n0 = sm(4, 26, a);
    f += `<clipPath id="${id}"><path d="${d}"/></clipPath>` + fillP(d, skin);
    let inn = "";
    // one hard shadow: under the fringe and down the near jaw
    if (!paper) {
      const dy = .045 * k; inn += fillP(curve([...lp.slice(0, LN).map(([x, y]) => [x, y + dy]), ...lp.slice(LN)], lco), skinS, .55);
      const e = [18, 17, 16, 15, 14, 13, 12, 11], out = e.map((i) => skP[i]), into = e.slice().reverse().map((i, j) => P([sk[i][0] + [.02, .026, .034, .04, .04, .036, .03, .015][j] * n0, sk[i][1] - [0, .02, .02, .015, .01, 0, 0, 0][j]], SKZ[i])); if (n0 > .05) inn += fillP(curve(out.concat(into), [0, 7, 8, 15]), skinS, .5);
      for (const sd of [-1, 1]) { const b = F([sd * .2, .175]), vis = sm(-.02, .12, Z([sd * .2, .175, .25])); inn += fillP(curve(oval(...b, .085 * k * (.4 + .6 * vis), .055 * k)), M.blush, X.bl * (C.lipFill ? .26 : .13) * vis); }
    } else inn += paperFace(C, G, F, Q, Z, o.paper < 1 ? sm(.15, .4, Math.abs(o.paper - .5)) : 1);
    // features
    for (const sd of [-1, 1]) { const vis = sm(-.03, .06, Z([sd * C.eye[0], C.eye[1], .28])); at[sd < 0 ? "eyeL" : "eyeR"] = F(C.eye.map((v, i) => i ? v : v * sd)); if (vis > .1) feat += paper ? paintedEye(C, G, sd) : eye(C, G, X, sd, blink, o); }
    feat += paper ? "" : nose(C, G) + ages(C, G, X);
    feat += paper ? paintedMouth(C, G) : mouth(C, G, X, mo, talk);
    const ln = (pts, ws, col) => brush(pts, ws, col);
    f += `<g clip-path="url(#${id})">${inn}${feat}</g>`;
    if (paper) f += line(d, lw, E.ink); else { const w = skP.map((_, i) => lw * (i <= 9 || i === 10 ? 1 : i < 14 ? 1.05 : i === 14 ? lerp(1, .8, n0) : lerp(.9, i === 15 ? .3 : 0, n0))); f += brush(skP.slice(1), w.slice(1), E.ink); }
    if (!paper) for (const sd of [-1, 1]) { const vis = sm(-.05, .05, Z([sd * .15, -.1, .3])); if (vis > .1) f += brow(C, G, X, sd, blink); }
    if (!paper && (o.tears ?? 0) > 0) for (const sd of [-s, s]) if (Z([sd * .16, .1, .27]) > .04) f += tear(C, G, sd, o.tears * (sd === s ? .82 : 1));
  } else for (const sd of [-1, 1]) at[sd < 0 ? "eyeL" : "eyeR"] = F([sd * C.eye[0], C.eye[1]]);
  // ---- light strokes ----
  let sh = "";
  for (const [w, ...L] of C.sheen) { const b = ballStroke(G, L, w); if (!b || b.pts.length < 3 && paper) continue; const { pts: sp, ws } = b, n = ws.length; sh += paper ? fillP(poly([...sp, ...sp.slice(1, -1).reverse().map(([x, y], i) => [x + ws[n - 2 - i] * .7, y + ws[n - 2 - i] * .5])]), sheen) : brush(sp, ws, sheen); }
  if (C.who === "mother") for (const lo of [-1, 1]) for (const [d0, w] of [[0, .017], [16, .011]]) { const b = ballStroke(G, [[12 + d0, 62], [36 + d0, 46], [56 + d0, 24], [68 + d0, 2]].map(([l, la]) => [lo * l, la]), w); if (b) sh += brush(b.pts, b.ws, M.ghair); }
  let flower = ""; if (C.who === "mother") { const sd = o.flowerSide ?? 1, c = [sd * .345, -.13, -.02], z = Z(c); if (z > -.12) flower = bloom(...Q(c), .085 * k, lw * .6, .55 + .45 * sm(-.1, .25, z), G.roll); }
  if (o.rim) { const col = o.rim.col ?? o.rim, sd = o.rim.side === "left" ? -1 : o.rim.side === "right" ? 1 : s, idx = sd === s ? [0, 1, 2, 3, 4, 5] : [0, 13, 12, 11, 10, 9]; sh += brush(idx.map((i) => P([cap[i][0] * .965, cap[i][1] * .965], -.05)), [.002, .014, .02, .02, .014, .002].map((v) => v * k), col); }
  Object.assign(at, { crown: P([cap[0][0], -.5], -.05), chin: skP[10], mouth: F([0, C.mouth]), neckTop: P([lerp(-.02, -.1, sm(0, 60, a)) * (1 - sm(100, 180, a)), .4], -.02) });
  return { G, X, cap, capP, hairB: earsB + bun, hairCap: cp, face: ears + f + fr + sh + flower + bunF, at, hair, sheen, S };
}
function bloom(x, y, r, w, sq, roll) { let s = ""; const R = roll * D2R; for (let i = 0; i < 5; i++) { const a = i / 5 * 2 * Math.PI - Math.PI / 2 + R, c = [x + Math.cos(a) * r * .62 * sq, y + Math.sin(a) * r * .62]; s += both(curve(oval(...c, r * .5 * sq, r * .5)), M.mflower, w); } return s + fillP(curve(oval(x, y, r * .3 * sq, r * .3)), M.petalC); }
const lerpP = (p, q, u) => [lerp(p[0], q[0], u), lerp(p[1], q[1], u)];
const strandLag = (o, k) => { if (!o.past) return Math.sin((o.t ?? 0) * 1.9 + (o.seed ?? 1)) * .004 * k; const q = o.past((o.t ?? 0) - .13), r = o.past((o.t ?? 0) - .3); return clamp(((q.x ?? o.x) - o.x) * .5 - ((r.x ?? o.x) - (q.x ?? o.x)) * .25, -.05 * k, .05 * k); };

// ---------- living features ----------
function eye(C, G, X, sd, B, o) {
  const { k, F, s } = G, [cx, cy] = C.eye, w = C.eyeW, h = C.eyeH, op = X.open, up = h * .6 * op, lo = h * .4 * (1 - X.low) * clamp(op * 3), shut = Math.max(B, 1 - clamp(op / .22));
  const pt = (u, v) => F([sd * (cx + u * w), cy + v]), rest = shut * (o.restLids ?? 0), base = (u) => (-C.lift * (1 - rest) + .03 * rest) * u * 1.4;   // u -.5 inner .. .5 outer; restLids 1 = shut lids hang down at the outer end (tired, sad), never like an angry frown
  const bow = lerp(X.arc, -.35, B * (1 - clamp(1 - op / .22))), meet = (u) => base(u) + (bow > 0 ? .012 : .022) * 1 - bow * h * .36 * (1 - 4 * u * u) + (bow > 0 ? bow * .008 : 0);
  const U = [[-.5, .04], [-.34, -.62], [-.08, -1], [.2, -.92], [.38, -.5], [.5, -.02]], L = [[.5, -.02], [.3, .66], [.02, 1], [-.28, .8], [-.5, .04]];
  const Up = U.map(([u, v]) => pt(u, lerp(base(u) + v * up, meet(u), shut))), Lo = L.map(([u, v]) => pt(u, lerp(base(u) + v * lo, meet(u) + .001, shut)));
  let r = "";
  if (shut < .96) {
    const D = curve([...Up, ...Lo.slice(1, -1)], [0, 5]), id = uid("e");
    const lx = clamp((o.look?.[0] ?? 0) + X.lx * (o.look ? .35 : 1) * (C.who === "jun" && !o.look ? 1 : 1), -1, 1), ly = clamp((o.look?.[1] ?? 0) + X.ly * (o.look ? .4 : 1), -1, 1), ir = C.iris * X.iris;
    const ic = F([sd * cx + lx * (w * .5 - ir * .8) * .8, cy - h * .1 + ly * h * .45 + (op < 1 ? (1 - op) * h * .18 : 0)]), sq = .5 + .5 * clamp(Math.hypot(pt(.25, 0)[0] - pt(-.25, 0)[0], pt(.25, 0)[1] - pt(-.25, 0)[1]) / (w * .5 * k));
    r += `<clipPath id="${id}"><path d="${D}"/></clipPath>` + fillP(D, M.white) + `<g clip-path="url(#${id})">` + fillP(curve(Up.concat(U.slice().reverse().map(([u, v]) => pt(u, lerp(base(u) + v * up * .7, meet(u), shut)))), [0, 5, 6, 11]), M.skinS, .5)
      + fillP(curve(oval(...ic, ir * k * sq, ir * k * 1.06)), E.iris) + fillP(curve(oval(ic[0] + ir * .32 * k * sq, ic[1] - ir * .36 * k, .0095 * k * (C.who === "jun" ? .8 : 1), .011 * k * (C.who === "jun" ? .8 : 1))), E.glint) + (X.wet > .1 && C.who !== "jun" ? fillP(curve(oval(ic[0] - ir * .3 * k * sq, ic[1] + ir * .5 * k, .009 * k * X.wet, .008 * k * X.wet)), E.glint, .85) : "") + `</g>`;
    r += brush(Lo, [.004, .0075, .008, .006, .003].map((v) => v * k), mix(E.ink, M.skinS, .15));
    if (X.wet > .1) r += brush([Lo[1], Lo[2], Lo[3]].map(([x, y]) => [x, y - .004 * k]), [.001, .008, .001].map((v) => v * k * X.wet), E.tear, .9);
  }
  const W = C.lash * k * lerp(1, .82, shut), wg = C.wing * (1 - .5 * shut * (bow > 0 ? 1 : 0)) * (1 - rest), e5 = U[5], y5 = lerp(base(.5) + e5[1] * up, meet(.5), shut), wing = bow > 0 && shut > .5 ? .012 : -.02 * wg;
  r += brush([...Up.slice(0, 5), pt(.5, y5), pt(.5 + .1 * wg, y5 + wing)], [.15, .7, 1, 1.05, .95, .7, .08].map((v) => v * W), E.ink);
  if (op > .5 && shut < .6 && C.who !== "jun") r += brush(U.slice(1).map(([u, v]) => pt(u, base(u) + v * up - .026)), [.0, .006, .007, .005, .001].map((v) => v * k * (1 - shut)), mix(M.skinS, E.ink, .35));   // lid crease
  return r;
}
function brow(C, G, X, sd, B) {
  const { k, F, s } = G, pv = sm(50, 88, G.a), up = (X.open > 1 ? (X.open - 1) * .07 : 0) - B * .008, sk = X.skew * (sd * s < 0 ? .026 : -.006), D = [X.bo, X.bo * .75 + X.ba * .6, X.ba + (X.bi + X.bo) * .5, X.bi * .75 + X.ba * .5, X.bi];
  return brush(C.brow.map(([x, y], i) => F([sd * (x - X.kn * (i / 4)), y - D[i] - up - sk * (i < 4 ? 1 : .5)], .012 + pv * ((.3 - (x - .055) * 1.2) - surf(x, y)))), [.12, .7, 1, .95, .45].map((v) => v * C.browW * k), C.who === "father" ? M.fhairS : E.ink);
}
function nose(C, G) {
  const { k, Q, yaw, a } = G, q = clamp(yaw / 12, -1, 1), v = Math.abs(q), op = 1 - sm(62, 80, a), col = mix(M.skinS, E.ink, .72), y = C.noseY; let r = "";
  if (op > .02) r += brush([[0, lerp(.165, .055, v) + y, .345], [0, .15 + y, .37], [.004 * q, .222 + y, .4], [-.03 * q - .012 * (1 - v), .243 + y, .355]].map((p, i) => Q(p)), [.003, .009, .013, .004].map((w) => w * k), col, op);
  if (a > 66) r += brush([[-.02 * q, .215, .33], [-.03 * q, .203, .345], [-.03 * q, .212, .362]].map(Q), [.003, .011, .003].map((w) => w * k * sm(66, 82, a)), col);
  return r;
}
function mouth(C, G, X, mo, talk) {
  const { k, lw, a, Q } = G, cy = C.mouth + .008 * X.jw, pv = sm(48, 88, a), mc = X.shift ?? 0, F = ([x0, y], up = 0) => { const x = x0 * G.s > 0 ? x0 * (1 - pv) : x0; return Q([x + mc, y, surf(x + mc, y) + up + pv * (.07 - 15 * x * x)]); }, w = C.mouthW * X.mw * lerp(1, .84, talk * (1 - X.mr) * (2 - X.tk)) * lerp(1, .8, X.mr * clamp(mo * 14)), N = 9, up = [], lo = [], jd = mo * .25, ink = mix(E.ink, M.lip, .28);
  for (let i = 0; i < N; i++) {
    const u = i / (N - 1) * 2 - 1, arc = 1 - u * u, side = 1 + X.mx * u * G.s, y = cy + X.ms * .021 * (arc * 1.5 - 1) * side, b = Math.sqrt(arc), o1 = lerp(b, Math.min(1, b * 1.35), X.sq);
    up.push([u * w, y - mo * o1 * lerp(.42, .55, X.mr) * (X.ms > .6 ? .35 : 1)]); lo.push([u * w * lerp(1, .97, X.sq), y + mo * o1 * (X.ms > .6 ? 1.25 : .95)]);
  }
  const Pu = up.map((p) => F(p, .008)), Pl = lo.map((p) => F(p, .008)); let r = "";
  const lipB = (pts, dy, op) => fillP(curve([...pts, ...pts.slice(1, -1).reverse().map(([x, y], i) => [x, y + dy * k * (1 - ((i - (N - 3) / 2) / ((N - 1) / 2)) ** 2)])], [0, N - 1]), M.lip, op);
  if (C.lipFill || mo < .006) r += lipB(Pl, (C.lipFill ? .026 : .013) * (1 - .4 * sm(.0, .03, mo)), C.lipFill ? .9 : .38);
  if (C.lipFill) r += lipB(Pu, -.012, .85);
  if (mo > .004) {
    const D = curve([...Pu, ...Pl.slice(1, -1).reverse()], [0, N - 1]), id = uid("m");
    r += `<clipPath id="${id}"><path d="${D}"/></clipPath>` + fillP(D, mix(E.ink, M.lip, .12)) + (mo > .02 ? `<g clip-path="url(#${id})">${fillP(curve(oval(...F([pv * w * .5 * G.s * -1, cy + mo * 1.05 + (X.ms > .6 ? mo * .35 : 0)], .0), w * .8 * k * (1 - pv * .3), mo * .5 * k)), M.lip, sm(.02, .035, mo))}</g>` : "") + line(D, Math.max(2, lw * .55), E.ink);
  } else r += brush(Pu, [.2, .6, .85, 1, 1, 1, .85, .6, .2].map((v) => v * C.lipW * k), ink);
  if (X.ms > .5) for (const i of [0, N - 1]) { const d = i ? 1 : -1, c = up[i]; r += brush([[c[0] - d * .01, c[1] + .006], [c[0] + d * .006, c[1] - .004], [c[0] + d * .008, c[1] - .016]].map((p) => F(p, .008)), [.002, .008, .001].map((v) => v * k * sm(.5, 1, X.ms) * (C.lipFill ? .6 : .75)), ink); }
  return r;
}
function ages(C, G, X) {
  if (!C.age) return ""; const { k, F, Z, s } = G, col = mix(M.skinS, E.ink, .3), sm1 = Math.max(0, X.ms) * .012; let r = "";
  for (const sd of [-1, 1]) {
    const v = sm(0, .12, Z([sd * .14, .25, .29])); if (v < .1) continue; const b = (pts, ws, c = col) => brush(pts.map(([x, y]) => F([sd * x, y])), ws.map((q) => q * k * v * C.age), c);
    r += b([[.062, .222], [.1 + sm1, .262], [.118 + sm1, .312]], [.002, .0085, .002]) + b([[.09, .118], [.14, .134], [.19, .118]], [.001, .0065, .001]);
    if (C.who === "father") r += b([[.262, .02], [.29, .012], [.305, -.004]], [.001, .006, .001]) + b([[.262, .034], [.29, .04], [.304, .05]], [.001, .006, .001]);
  }
  if (C.who === "father") r += brush([[-.12, -.2], [-.03, -.213], [.05, -.212], [.13, -.2]].map((p) => F(p)), [.001, .007, .007, .001].map((q) => q * k), col) + brush([[-.08, -.24], [0, -.249], [.08, -.24]].map((p) => F(p)), [.001, .006, .001].map((q) => q * k), col);
  return r;
}
function tear(C, G, sd, u) {
  if (u <= .02) return ""; const { k, F } = G, y0 = C.eye[1] + C.eyeH * .42, x0 = C.eye[0] + .015, run = sm(.15, 1, u) * .2, r = .025 * k * sm(0, .25, u), top = lerp(y0, y0 + run * .35, sm(.5, 1, u)), e = [sd * (x0 + run * .1), y0 + run];
  const p = F(e, .006); let s = ""; const m = F([sd * (x0 + run * .06), lerp(top, e[1], .5)], .006), q = F([sd * x0, top], .006);
  if (run > .02) s += brush([q, m, p], [.012, .019, .03].map((v) => v * k + Math.max(1.5, .006 * k)), mix(M.skinS, E.ink, .12), .75) + brush([q, m, p], [.012, .019, .03].map((v) => v * k), E.tear);
  const d = curve([[p[0], p[1] - r * 1.8], [p[0] + r * .95, p[1] + r * .2], [p[0], p[1] + r * 1.15], [p[0] - r * .95, p[1] + r * .2]], [0]);
  return s + `<path d="${d}" fill="${E.tear}" stroke="${mix(M.skinS, E.ink, .12)}" stroke-width="${R1(Math.max(1, .006 * k))}"/>` + brush([[p[0] - r * .5, p[1] - r * .1], [p[0] - r * .45, p[1] + r * .5], [p[0], p[1] + r * .8]], [.1, r * .3, .1], mix(E.tear, M.sheen, .35));
}
// ---------- the painted face ----------
function paperFace(C, G, F, Q, Z, cr) {
  const { k, P } = G, L = C.line.length - 7; let r = "";
  r += fillP(poly([...C.line.slice(0, L).map((p) => { const q = Q(p); return [q[0], q[1] + .035 * k]; }), ...C.line.slice(L).map((p) => Q(p))]), M.paperS, .7);
  const mid = [[0, -.4], [0, .02], [0, .13], [0, .3], [0, .5]].map(([x, y]) => Q([x, y, surf(0, y) + .02])), hz = [[-.33, .125], [-.16, .125], [0, .135], [.16, .125], [.33, .125]].map((p) => F(p));
  r += fillP(poly([Q([0, .13, .36]), Q([0, .52, .3]), P([-.4, .55]), P([-.42, .16])]), M.paperS, .35);
  if (cr > .05) r += brush(mid, [.006, .009, .008, .009, .006].map((v) => v * k * cr), M.crease) + brush(mid.map(([x, y]) => [x + .009 * k, y]), [.004, .006, .006, .006, .004].map((v) => v * k * cr), M.paperL);
  r += brush(hz, [.005, .008, .009, .008, .005].map((v) => v * k), M.crease) + brush(hz.map(([x, y]) => [x, y + .009 * k]), [.004, .006, .006, .006, .004].map((v) => v * k), M.paperL);
  for (const sd of [-1, 1]) { const c = [sd * .195, .185], v = sm(-.05, .15, Z([c[0], c[1], .26])), a = F(c), e = F([c[0] - .03, c[1]]), f = F([c[0] + .03, c[1]]); if (v > .05) r += fillP(curve(oval(...a, Math.hypot(f[0] - e[0], f[1] - e[1]) / .06 * .078, .078 * k)), M.cheek, .92); }
  return r;
}
function paintedEye(C, G, sd) {
  const { k, F } = G, [cx, cy0] = C.eye, cy = cy0 + .012, w = .225, pt = (u, v) => F([sd * (cx + u * w), cy + v - .022 * u]);
  const U = [[-.54, .022], [-.32, -.026], [-.04, -.048], [.22, -.04], [.42, -.014], [.58, -.008]], L = [[.58, -.008], [.3, .026], [.0, .04], [-.28, .036], [-.54, .022]], Up = U.map((p) => pt(...p)), Lo = L.map((p) => pt(...p)), D = curve([...Up, ...Lo.slice(1, -1)], [0, 5]), id = uid("q"), q = pt(-.02, -.012), sq = clamp(Math.hypot(pt(.25, 0)[0] - pt(-.25, 0)[0], pt(.25, 0)[1] - pt(-.25, 0)[1]) / (w * .5 * k));
  return `<clipPath id="${id}"><path d="${D}"/></clipPath>` + fillP(D, M.paperL) + `<g clip-path="url(#${id})">${fillP(curve(oval(...q, .047 * k * sq, .049 * k)), E.iris)}</g>` + brush(Lo, [.004, .008, .009, .008, .003].map((v) => v * k), E.ink) + brush(Up, [.12, .7, 1, 1, .7, .1].map((v) => v * .026 * k), E.ink)
    + brush([[.55, -.105], [.3, -.16], [.02, -.178], [-.22, -.155], [-.42, -.112]].map(([u, v]) => F([sd * (cx + u * .22), cy + v + .012], .012)), [.06, .7, 1, .85, .2].map((v) => v * .019 * k), E.ink);
}
function paintedMouth(C, G) {
  const { k, F } = G, y = C.mouth + .0, up = [[-.125, -.034], [-.06, .002], [0, .008], [.06, .002], [.125, -.034]], lo = [[.062, .036], [0, .05], [-.062, .036]];
  return fillP(curve([...up, ...lo].map(([x, v]) => F([x, y + v], .008)), [0, 4]), M.plip) + brush(up.map(([x, v]) => F([x, y + v], .008)), [.002, .006, .007, .006, .002].map((v) => v * k), M.redDD);
}

// ---------- Lin's braid: hangs from behind the ear, 7 lobes, ochre tie, tuft ----------
function braid(o, D, paper) {
  const B = o.braid ?? {}; if (B.none) return null; const { G, hair, sheen } = D, { k, a, s, P, Q, lw } = G, t = o.t ?? 0, seed = o.seed ?? 1, side = B.side ?? "front", len = B.len ?? 1;
  const sh = B.shoulder === "right" ? 1 : -1;   // screen side; never flips by itself while the head turns
  const rootAt = (g) => side === "back" ? (a > 100 ? g.Q([0, .27, -.36]) : g.Q([-.1 * s, .3, -.3])) : (() => { const near = sh === -g.s, n = g.P([near ? lerp(-.36, -.3, sm(35, 90, g.a)) : lerp(.36, .24, sm(0, 40, g.a)), .3], -.1); return n; })();
  const now = rootAt(G), J = 15, off = (tt) => { if (!o.past || tt >= t) return now; const q = { ...o, shake: 0, ...o.past(tt) }; return rootAt(geo(q, LIN)); };
  const sway = B.sway ?? 1, c = [];
  for (let i = 0; i < J; i++) {
    const u = i / (J - 1), lag = u * .2, A = off(t - lag), A2 = off(t - lag - .17), ov = .32 * u, L = u * 1.42 * len * k;
    const x = A[0] + (A[0] - A2[0]) * ov + (sh * (.055 * Math.sin(u * 2.4)) - (side === "back" ? sh * .05 * u : 0) + (B.lean ?? 0) * u * u + Math.sin(t * 1.55 - u * 1.5 + seed) * .012 * u * sway) * k, y = lerp(now[1], A[1] + (A[1] - A2[1]) * ov, u) + L; c.push([x, y]);
  }
  const at = (u) => { const q = clamp(u) * (J - 1), i = Math.min(J - 2, Math.floor(q)), v = q - i, p = c[i], n = c[i + 1], l = Math.hypot(n[0] - p[0], n[1] - p[1]) || 1; return { p: [lerp(p[0], n[0], v), lerp(p[1], n[1], v)], d: [(n[0] - p[0]) / l, (n[1] - p[1]) / l] }; };
  const W = (u) => (.114 - .034 * u) * k, N = 7, tie = .76; let r = "", hl = "";
  const loc = (u, x, y) => { const q = at(u); return [q.p[0] - q.d[1] * x + q.d[0] * y, q.p[1] + q.d[0] * x + q.d[1] * y]; };
  // tuft under the tie first
  const w0 = W(tie), tf = [[-.45, 0], [-.85, .12], [-.75, .28], [-.2, .43], [.05, .47], [.3, .4], [.72, .25], [.8, .1], [.45, 0]].map(([x, y]) => loc(tie + y * .5 / 1, x * w0, 0));
  r += both(paper ? poly(tf) : curve(tf, [0, 4, 8]), hair, lw * .9) + brush([loc(tie + .04, -.2 * w0, 0), loc(tie + .1, -.3 * w0, 0), loc(tie + .17, -.1 * w0, 0)], [.004, .022, .003].map((v) => v * k), sheen);
  for (let i = N - 1; i >= 0; i--) {   // lobes, alternating, each a soft leaf lying over the one below
    const u0 = i / N * tie, L = tie / N * 1.42 * len * k, q = i % 2 ? 1 : -1, w = W(u0), pts = [[-.62, -.28], [.1, -.42], [.86, -.05], [1.02, .5], [.62, 1.08], [-.05, 1.2], [-.62, .85], [-.92, .3]].map(([x, y]) => loc(u0, x * w * q, y * L));
    r += both(paper ? poly(pts) : curve(pts), hair, lw * .85); const g = [[.28, -.02], [.6, .3], [.52, .72], [.2, .98]].map(([x, y]) => loc(u0, x * w * q, y * L)); r += brush(g, [.003, .026, .024, .003].map((v) => v * k * (1 - .3 * u0)), sheen);
  }
  const tb = [[-.62, -.018], [.62, -.018], [.66, .022], [-.66, .022]].map(([x, y]) => loc(tie + y, x * w0, 0)); r += both(paper ? poly(tb) : curve(tb, [0, 1, 2, 3]), M.tie, lw * .7);
  return { svg: r, back: side === "back" && a <= 100, tie: at(tie).p };
}
// ---------- joining the living and the painted drawing ----------
function drawAll(o, C, paper) {
  const D = draw(o, C, paper), b = C.who === "lin" ? braid(o, D, paper) : null;
  if (b) D.at.braidTie = b.tie;
  const over = D.G.a > 100 && b && !b.back && (o.braid?.side === "back");
  return { ...D, back: (b?.back ? b.svg : "") + "", front: D.hairB + (b && !b.back && !over ? b.svg : "") + D.hairCap + D.face + (over ? b.svg : "") };
}
function head(o, C) {
  const p = clamp(o.paper ?? 0), A = p < 1 ? drawAll(o, C, false) : null, B = p > 0 ? drawAll(o, C, true) : null, R = A ?? B, G = R.G; let back = R.back, front = R.front;
  if (A && B) { const J = joinPaper(A, B, G, p, o.from ?? "right", o); back = J.back; front = J.front; }
  const at = R.at; logHead({ owner: o.owner ?? C.who, head: [o.x, o.y], rot: G.roll, headH: G.k, headW: .95 * G.k, jaw: at.neckTop, neckTop: at.neckTop, neckBase: [at.neckTop[0], at.neckTop[1] + .4 * G.k], k: 1, view: G.a < 60 ? "front" : G.a < 110 ? "side" : "back", hidden: true });
  return { back, front, at };
}
// The torn edge of a face (its own drawing, not re-paper `turn`): long and short steps fixed to the head, cream fibre, a thin ink line and a narrow shadow on the living side, two small lifted flaps.
// It stands on the middle of the face at p .5 (following the bow of the nose line) and leaves the head at 0 and 1; only its place depends on p, so it glides.
const TEAR = {};
function tearSteps(seed) { if (TEAR[seed]) return TEAR[seed]; const T = []; let y = -.95, i = 0, v = 0; while (y < 2.2) { const h = hash(seed * 1.7 + i * 3.1), g = hash(seed * 2.3 + i * 5.9), big = h > .62; T.push([y, v, .5 + hash(seed + i * 7.3)]); y += big ? .075 + .07 * g : .018 + .03 * g; v = clamp(-v * .35 + (hash(seed * 3.7 + i * 2.3) - .5) * (big ? .095 : .05), -.045, .045); i++; } return TEAR[seed] = T; }
function joinPaper(A, B, G, p, from, o) {
  const { k, put, Q } = G, n = from === "neck", d = n ? 1 : from === "left" ? -1 : 1, w = 1 - Math.abs(2 * p - 1), c = Math.cos(G.roll * D2R), sn = Math.sin(G.roll * D2R), loc = (m) => ((m[0] - o.x) * c + (m[1] - o.y) * sn) / k, am = sm(0, .12, p) * sm(0, .12, 1 - p);
  const xs = A.capP.map(loc), x0 = Math.min(...xs) - .07, x1 = Math.max(...xs) + .07, a0 = d > 0 ? x1 : x0, a1 = d > 0 ? x0 : x1, bot = !n && p > .5 && B.at.braidTie ? 2.1 : .9;
  const mx = (y) => loc(Q([0, y, surf(0, y) + .02])) - d * .03, mid = (u) => n ? lerp(.7, -.7, p) - .05 * Math.cos(u * 3) : p < .5 ? lerp(a0, mx(clamp(u, -.45, .5)), p * 2) : lerp(mx(clamp(u, -.45, .5)), a1, p * 2 - 1);
  const at = (v, u) => { if (n) return put(u, v); const q = put(v, Math.min(u, .7)); return [q[0], q[1] + Math.max(0, u - .7) * k]; }, S = tearSteps(o.seed ?? 1).filter(([u]) => u < bot), E1 = S.map(([u, v]) => [mid(u) + v * am, u]), T = E1.map(([v, u]) => at(v, u)), sh = (f) => E1.map(([v, u], i) => at(v + d * f(i), u)), id = uid("j"), op = (L) => "M" + L.map((q) => `${R1(q[0])},${R1(q[1])}`).join("L");
  const uE = S[S.length - 1][0], side = (L, z) => { const e = L[L.length - 1], v = at(d * z, uE); return poly(n ? [...L, at(z, uE), at(z, -.95)] : [at(E1[0][0], -1.6), ...L, [e[0], e[1] + 3 * k], [v[0], v[1] + 3 * k], at(d * z, -1.6)]); }, li = Math.max(1.8, .0095 * k), fib = Math.max(2, .0085 * k) / k;
  let flaps = "";
  for (const [u0, len, z] of n ? [[-.17, .1, .075], [.19, .08, .06]] : [[-.17, .1, .075], [.37, .075, .055]]) {   // a corner that has come loose and folds back over the paper: its pale underside, one ink line, a sliver of shadow
    const g = (.8 + .2 * Math.sin((o.t ?? 0) * 2.1 + u0 * 9)) * am, near = (u) => { let j = 0; E1.forEach((e, i) => { if (Math.abs(e[1] - u) < Math.abs(E1[j][1] - u)) j = i; }); return j; }, i = near(u0), j = Math.max(i + 1, near(u0 + len)), a = E1[i], b = E1[j], m = [(a[0] + b[0]) / 2 + d * z * g, lerp(a[1], b[1], .3)], tri = [T[i], at(...m), T[j]];
    flaps += fillP(poly(tri.map(([x, y], q) => q === 1 ? [x + d * .012 * k, y + .018 * k] : [x, y + .008 * k])), E.ink, .28) + `<path d="${poly(tri)}" fill="${M.paperS}" stroke="${E.ink}" stroke-width="${R1(li * .8)}" stroke-linejoin="round"/>` + fillP(poly([tri[0], tri[1], lerpP(tri[0], tri[2], .4)]), M.paperL, .8);
  }
  const front = `<clipPath id="${id}a"><path d="${side(sh(() => .004), -3)}"/></clipPath><clipPath id="${id}b"><path d="${side(T, 3)}"/></clipPath><g clip-path="url(#${id}a)"><g id="${id}L">${A.front}</g></g><g clip-path="url(#${id}b)"><g id="${id}P">${B.front}</g></g>`
    + `<mask id="${id}m" maskUnits="userSpaceOnUse" x="${R1(o.x - 3 * k)}" y="${R1(o.y - 3 * k)}" width="${R1(6 * k)}" height="${R1(6 * k)}" style="mask-type:alpha"><use href="#${id}L"/><use href="#${id}P"/></mask><g mask="url(#${id}m)">`
    + fillP(poly([...T, ...sh((i) => -(.012 + .014 * (S[i][2] - .5))).map((q) => [q[0], q[1] + .008 * k]).reverse()]), E.ink, .34) + fillP(poly([...T, ...sh((i) => fib * (.6 + .9 * (S[i][2] - .5))).reverse()]), M.paperL) + `<path d="${op(T)}" fill="none" stroke="${E.ink}" stroke-width="${R1(li)}" stroke-linejoin="round"/>` + flaps + `</g>`;
  return { back: p > .5 ? B.back : A.back, front };
}
export const headWith = (own) => { const C = { ...LIN, ...own }; return (o) => head(o, C); };   // the same turnable woman's head with her own numbers (movement base: the wife who never eats, Izanami)
export const junHead = (o) => head(o, JUN), linHead = (o) => head(o, LIN), motherHead = (o) => head(o, MOTHER), fatherHead = (o) => head(o, FATHER);
