// The Sandman v2: THE THREE HEADS (minaHead, emilHead, motherHead). Typed off key-I1 / key-I2 / sheet. The hero is a pair of SHUT lids. K1, 22 Dec 2026.
// ============================== USAGE ==============================
//   import { minaHead, emilHead, motherHead, blinkAt } from "./folklore/cast/sm-heads.mjs";      SM.resetIds() + SM.mood() first, once per frame
//   const h = minaHead({ x, y, k, yaw: -35, pitch: 0, roll: 0, expr: "listen", look: [lx, ly], talk: 0..1, lids: { L, R }, tremble, sand, t, seed })  -> { back, front, at }
//   draw: h.back, body.back, body.front (its neck), h.front, body.hands
//   x, y = head centre (px); k = px per hh (crown to chin); yaw + = faces screen right (0 front, 35 three-quarter, 60 forehead to forehead, 160 from behind); pitch + = looks down (-25..25); roll + = tips clockwise
//   expr: a name | { from, to, u } (a blend; use it for every change, 5-9 f) | { name, ...overrides } (fields: see B0)
//     MINA_EXPR    asleep listen afraid firm calm count felt glad blank strain desperate relief smileGoes (eyes OPEN, smile dead) hope smile (eyes OPEN, warm)
//     EMIL_EXPR    sleepy loud asleep joy puzzled amazed beam alarmed pressed quiet peace know       MOTHER_EXPR  warm tender tired
//   LIDS  every expression has its own (joy, beam, amazed, alarmed, smile, smileGoes, relief, hope are open; the rest shut). lids: { L, R } overrides it: 0 open, .5 half, .85 a slit, 1 shut. L / R = SCREEN left / right. A number = both.
//     look works shut too: the bulge of the eye wanders under the lid (eyes search). Move it in small jumps of 3-4 f, hold 8-20 f.
//     tremble 0..1 the shut lids flutter (never open). .3 = holding, 1 = nearly lost it.
//     flat 0..1 | { L, R }: THE EYE IS GONE: the lid lies smooth and a little sunken, no bulge, no tremble, calm.
//     iris "brown" | "blue" or { L, R }; Emil's brown one has the gold fleck. blink 0..1 only for open eyes: blinkAt(t, seed).
//   sand 0..1 | { L, R } gold grains on lids, lashes, cheek (go down to 0 one side at a time when he wipes: lay his sleeve over it). sandAt: one extra grain { at: "L" | "R", u } on the cheek (10)
//   talk opens the mouth of every expression: 0..1 per syllable (.3 slit, .6 oval, 1 wide)
//   light { from: [x, y], a } warm hard-edged light on that side; rim "left" | "right" thin cold moon line on the hair
//   past: (t) => ({ x, y, roll, yaw }) = the same head earlier: plaits and strands lag behind it (4-9 f). Left out = a slow sway only.
//   plaits (Mina): { L: [dx, dy], R: [dx, dy] } hh the tips are pushed aside (SCREEN sides), len 1, hide: "L" | "R" | "both"
//   at = { crown, chin, mouth, brow, eyeL, eyeR (middle of each closed lid), lashL, lashR (where a finger tip rests), earL, earR, neckTop, plaitL, plaitR } screen px
// ===================================================================
import * as SM from "../../legend-sm-look.mjs";
import { logHead } from "../../limbs.mjs";
import { curve as curveAbs, blinkAt } from "./kun-heads.mjs";
const { M, E, lerp, clamp, hash, mix, uid } = SM;
export { blinkAt };
export const D2R = Math.PI / 180, R1 = (v) => Math.round(v * 10) / 10;
export const sm = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); };
// the same curves as kun-heads.mjs, written in relative numbers (40 % smaller)
const num = (v) => { const q = Math.round(v * 10) / 10; return Object.is(q, -0) || q === 0 ? "0" : String(q).replace(/^(-?)0\./, "$1."); };
function rel(d) {
  let cx = 0, cy = 0; return d.replace(/([MC])([^MCZ]*)/g, (_, c, a) => { const v = a.trim().split(/[ ,]+/).map(Number); if (c === "M") { cx = v[0]; cy = v[1]; return `M${num(cx)} ${num(cy)}`; } let o = "c"; v.forEach((q, i) => { const s = num(q - (i % 2 ? cy : cx)); o += i && s[0] !== "-" ? " " + s : s; }); cx = v[4]; cy = v[5]; return o; });
}
export const curve = (pts, corners, closed, ten) => rel(curveAbs(pts, corners, closed, ten));
export function brush(pts, ws, col, op = 1) {
  if (op <= .02) return ""; const N = pts.length, A = [], B = [];
  for (let i = 0; i < N; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(N - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, w = Math.max(.3, ws[i]) / 2; A.push([pts[i][0] - dy / l * w, pts[i][1] + dx / l * w]); B.push([pts[i][0] + dy / l * w, pts[i][1] - dx / l * w]); }
  return `<path d="${curve(A.concat(B.reverse()), [0, N - 1, N, 2 * N - 1])}" fill="${col}"${op < 1 ? ` opacity="${Math.round(op * 100) / 100}"` : ""}/>`;
}
export const fillP = (d, c, op = 1) => op <= .01 ? "" : `<path d="${d}" fill="${c}"${op < 1 ? ` opacity="${Math.round(op * 100) / 100}"` : ""}/>`;
export const line = (d, w, c = E.ink) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${R1(w)}" stroke-linejoin="round" stroke-linecap="round"/>`;
export const both = (d, c, w) => `<path d="${d}" fill="${c}" stroke="${E.ink}" stroke-width="${R1(w)}" stroke-linejoin="round"/>`;
export const oval = (cx, cy, rx, ry, rot = 0) => { const c = Math.cos(rot), s = Math.sin(rot); return Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4, x = Math.cos(a) * rx, y = Math.sin(a) * ry; return [cx + x * c - y * s, cy + x * s + y * c]; }); };
export const SKIN = () => mix(M.skin, M.skinL, .35);   // the keys' faces are a touch lighter than the bodies' tone
const lerpP = (p, q, u) => [lerp(p[0], q[0], u), lerp(p[1], q[1], u)];

// ---------- outlines (hh, origin = head centre) at these yaws; minus yaw = mirrored ----------
const YAWS = [0, 35, 60, 90, 135, 180];
// skin, 20 points: 0 top, 1-9 far side down (1 forehead 2 brow 3 bridge 4 nose 5 nose base 6 cheek 7 mouth 8 9 chin front), 10 chin, 11-19 near side up
const sym = (a, N) => { const o = a.slice(); for (let i = a.length; i < N; i++) { const [x, y] = a[N - i]; o.push([-x, y]); } return o; };
const BACKSKIN = sym([[0, -.2], [.1, -.18], [.18, -.1], [.2, -.03], [.21, .05], [.21, .12], [.2, .18], [.18, .22], [.15, .26], [.1, .3], [0, .33]], 20);
const S135 = [[.27, -.3], [.33, -.23], [.375, -.12], [.385, -.03], [.4, .06], [.405, .14], [.395, .21], [.37, .28], [.33, .35], [.27, .42], [.21, .435], [.17, .42], [.15, .38], [.14, .32], [.135, .25], [.135, .18], [.14, .1], [.15, 0], [.17, -.12], [.2, -.23]];
const S90 = [[.1, -.38], [.26, -.29], [.345, -.12], [.345, -.03], [.43, .15], [.39, .205], [.4, .265], [.375, .31], [.375, .36], [.33, .455], [.22, .505], [.11, .49], [.02, .45], [-.06, .39], [-.11, .31], [-.13, .21], [-.12, .1], [-.09, 0], [-.03, -.14], [.03, -.3]];
const MISKIN = [
  sym([[0, -.42], [.26, -.33], [.365, -.14], [.39, -.03], [.4, .07], [.396, .16], [.376, .24], [.34, .315], [.282, .388], [.175, .463], [0, .5]], 20),
  [[.02, -.42], [.27, -.33], [.388, -.15], [.406, -.05], [.42, .05], [.422, .14], [.406, .215], [.374, .292], [.32, .365], [.23, .445], [.09, .497], [-.06, .485], [-.175, .44], [-.265, .37], [-.32, .285], [-.345, .195], [-.35, .1], [-.338, 0], [-.3, -.14], [-.17, -.33]],
  [[.08, -.41], [.28, -.32], [.378, -.15], [.38, -.055], [.402, .05], [.428, .142], [.396, .2], [.382, .28], [.34, .36], [.265, .45], [.15, .5], [.03, .488], [-.07, .445], [-.145, .38], [-.19, .3], [-.212, .2], [-.21, .1], [-.2, 0], [-.14, -.14], [-.02, -.33]],
  S90, S135, BACKSKIN];
const EMSKIN = [
  sym([[0, -.41], [.27, -.32], [.388, -.14], [.418, -.02], [.434, .08], [.438, .175], [.42, .26], [.378, .338], [.308, .408], [.19, .473], [0, .5]], 20),
  [[.02, -.41], [.28, -.32], [.402, -.15], [.422, -.05], [.44, .05], [.452, .14], [.444, .22], [.412, .3], [.35, .378], [.25, .453], [.1, .5], [-.06, .488], [-.185, .445], [-.28, .375], [-.338, .29], [-.366, .2], [-.366, .1], [-.352, 0], [-.31, -.14], [-.17, -.32]],
  [[.08, -.4], [.29, -.31], [.39, -.15], [.39, -.055], [.408, .045], [.432, .135], [.408, .195], [.4, .28], [.36, .362], [.285, .452], [.16, .502], [.03, .49], [-.075, .45], [-.155, .385], [-.205, .3], [-.228, .2], [-.224, .1], [-.205, 0], [-.15, -.14], [-.02, -.32]],
  S90, S135, BACKSKIN];
const MOSKIN = MISKIN.map((a, j) => a.map(([x, y]) => [j < 3 ? x * (.905 - .03 * sm(.05, .3, y)) : x * .92, y]));
// cap (outer hair), 14 points: 0 crown, 1-5 far side down, 6 far low (corner), 7 under, 8 near low (corner), 9-13 near side up
const MICAP = [
  sym([[0, -.512], [.19, -.468], [.355, -.36], [.473, -.2], [.522, -.01], [.505, .16], [.455, .33], [0, .36]], 14),
  [[0, -.518], [.2, -.468], [.355, -.355], [.436, -.21], [.445, -.05], [.4, .13], [.28, .31], [0, .34], [-.44, .36], [-.565, .22], [-.62, .05], [-.587, -.17], [-.45, -.365], [-.23, -.485]],
  [[0, -.518], [.2, -.472], [.345, -.372], [.424, -.25], [.415, -.1], [.345, .05], [.23, .2], [0, .34], [-.41, .39], [-.56, .25], [-.63, .07], [-.6, -.16], [-.465, -.36], [-.24, -.485]],
  [[.05, -.507], [.23, -.476], [.35, -.4], [.41, -.3], [.39, -.19], [.3, -.08], [.19, .03], [0, .3], [-.3, .43], [-.51, .31], [-.625, .09], [-.625, -.14], [-.51, -.355], [-.26, -.48]],
  [[0, -.507], [.19, -.48], [.36, -.39], [.46, -.25], [.485, -.07], [.46, .08], [.35, .25], [.05, .43], [-.26, .43], [-.47, .31], [-.59, .1], [-.6, -.12], [-.49, -.33], [-.25, -.476]],
  sym([[0, -.5], [.2, -.487], [.38, -.4], [.49, -.24], [.53, -.04], [.5, .15], [.38, .33], [0, .43]], 14)];
const EMCAP = [
  sym([[0, -.512], [.17, -.476], [.315, -.38], [.425, -.245], [.472, -.1], [.462, .03], [.41, .13], [0, .2]], 14),
  [[0, -.515], [.19, -.474], [.345, -.37], [.438, -.235], [.465, -.1], [.445, .0], [.39, .08], [0, .2], [-.36, .27], [-.485, .18], [-.555, .04], [-.553, -.14], [-.44, -.345], [-.23, -.475]],
  [[.04, -.482], [.22, -.45], [.37, -.37], [.44, -.255], [.436, -.14], [.38, -.04], [.28, .04], [0, .2], [-.3, .33], [-.46, .235], [-.58, .07], [-.6, -.12], [-.5, -.33], [-.26, -.452]],
  [[.05, -.478], [.23, -.45], [.36, -.38], [.43, -.285], [.415, -.19], [.33, -.1], [.22, 0], [0, .2], [-.25, .36], [-.45, .27], [-.585, .1], [-.61, -.11], [-.505, -.33], [-.27, -.45]],
  [[0, -.478], [.19, -.455], [.35, -.37], [.45, -.24], [.475, -.08], [.45, .06], [.34, .19], [.05, .39], [-.22, .39], [-.43, .27], [-.56, .1], [-.575, -.11], [-.475, -.31], [-.24, -.445]],
  sym([[0, -.475], [.17, -.462], [.34, -.39], [.445, -.265], [.478, -.11], [.456, .04], [.35, .21], [0, .38]], 14)];
const MOCAP = MICAP.map((a, j) => a.map(([x, y], i) => [x * (j < 3 ? .87 : .89) * (i > 5 && i < 9 ? .8 : 1), y > 0 ? y * .66 : y * 1.02]));
// hairline, SIGNED points on the head (x right at yaw 0, y, z = toward us, 1 = corner), left temple .. right temple, then closed over the top (7 points)
const top = (w) => [[w * .92, -.12, -.07], [w * .78, -.295, 0], [w * .36, -.385, .08], [0, -.418, .1], [-w * .36, -.385, .08], [-w * .78, -.295, 0], [-w * .92, -.12, -.07]];
const mirL = (L, W) => [...L, ...L.slice(0, -1).reverse().map(([x, ...r]) => [-x, ...r]), ...top(W)];
const MILINE = mirL([[-.41, .17, -.07, 1], [-.392, .05, .0], [-.355, -.07, .1], [-.27, -.2, .21], [-.14, -.315, .29], [0, -.405, .31, 1]], .455);
const MOLINE = mirL([[-.36, .1, -.05, 1], [-.345, .0, .05], [-.3, -.11, .15], [-.2, -.235, .25], [-.09, -.3, .3], [0, -.335, .31, 1]], .4);
// Emil's fringe: notch / tip pairs swept from the crown, root to tip bends a little
const EMZ = [[-.415, .15, -.05], [-.385, -.06, .06], [-.375, .03, .09], [-.325, -.17, .17], [-.32, -.105, .19], [-.235, -.225, .25], [-.24, -.14, .27], [-.13, -.245, .31], [-.125, -.15, .32], [-.03, -.255, .34], [.005, -.165, .35], [.07, -.255, .34], [.185, -.085, .3], [.195, -.225, .28], [.285, -.125, .23], [.3, -.18, .19], [.365, .01, .1], [.385, -.07, .05], [.418, .15, -.05]];
const EMLINE = (() => { const o = []; EMZ.forEach((p, i) => { o.push(i % 2 ? [...p] : [...p, 1]); const q = EMZ[i + 1]; if (q) { const dn = q[1] > p[1]; o.push([(p[0] + q[0]) / 2 + (dn ? .018 : -.004) + (i % 4 ? 0 : -.008), (p[1] + q[1]) / 2 + .008, (p[2] + q[2]) / 2 + .008]); } }); return [...o, ...top(.45)]; })();
// strokes in the hair on the hair ball: [width, dark 1 | light 0, [lon, lat] ...]   lon 0 = front, 90 = screen right at yaw 0
const twin = (L) => L.flatMap((q) => [q, [q[0], q[1], ...q.slice(2).map(([a, b]) => [-a, b])]]);
const MISTR = twin([[.014, 1, [8, 66], [36, 55], [66, 32], [88, 2], [98, -28]], [.011, 1, [14, 60], [42, 42], [66, 18], [84, -12]], [.013, 1, [12, 78], [66, 66], [98, 38], [112, 2], [116, -28]], [.01, 1, [30, 84], [106, 66], [128, 34], [134, -4], [130, -30]], [.028, 0, [20, 70], [52, 54], [79, 26], [93, -4]], [.02, 0, [30, 78], [84, 62], [108, 32], [119, -4]], [.013, 1, [160, 72], [160, 40], [156, 8], [150, -24]], [.022, 0, [172, 66], [170, 40], [166, 14]]]);
const EMSTR = [[.014, 1, [-10, 74], [-44, 60], [-66, 36]], [.012, 1, [-24, 66], [-40, 48], [-50, 28]], [.013, 1, [6, 66], [2, 48], [-8, 32]], [.012, 1, [20, 70], [34, 52], [40, 32]], [.013, 1, [30, 76], [62, 58], [76, 34], [82, 16]], [.03, 0, [-20, 78], [-58, 66], [-80, 44], [-90, 24]], [.026, 0, [14, 74], [20, 58], [20, 42]], [.022, 0, [44, 72], [56, 52], [60, 32]], [.03, 0, [-120, 66], [-134, 40], [-140, 14]], [.014, 1, [-104, 60], [-114, 34], [-116, 8]], [.014, 1, [-150, 70], [-160, 44], [-160, 16], [-156, -8]], [.014, 1, [172, 66], [174, 38], [172, 8]], [.028, 0, [150, 68], [146, 42], [146, 14]], [.014, 1, [120, 64], [128, 36], [130, 6]], [.02, 0, [96, 58], [102, 32], [104, 8]]];

// ---------- the three people ----------
const MINA = { who: "mina", skin: MISKIN, cap: MICAP, line: MILINE, str: MISTR, sw: .45, eye: [.198, .058], eyeW: .2, eyeH: .172, iris: .064, lash: .026, brow: [[.3, -.075], [.25, -.112], [.198, -.125], [.146, -.115], [.1, -.088]], browW: .024, ear: [.398, .145, -.07], earR: .092, mouth: .322, mouthW: .072, lipW: .0125, noseY: 0, blush: [.255, .205, .075, .055, .34], hair: ["hairM", "hairMS", "hairML"], line0: .8 };
const EMIL = { who: "emil", skin: EMSKIN, cap: EMCAP, line: EMLINE, str: EMSTR, sw: .47, eye: [.205, .07], eyeW: .204, eyeH: .188, iris: .07, lash: .0235, brow: [[.29, -.062], [.248, -.09], [.205, -.1], [.162, -.093], [.125, -.074]], tick: .55, browW: .022, ear: [.428, .12, -.05], earR: .1, mouth: .315, mouthW: .076, lipW: .0125, noseY: .012, blush: [.272, .215, .096, .088, .72], hair: ["hairE", "hairES", "hairEL"], fleck: true };
const MOTHER = { who: "mother", skin: MOSKIN, cap: MOCAP, line: MOLINE, str: MISTR, sw: .41, eye: [.172, .045], eyeW: .186, eyeH: .124, iris: .05, lash: .024, brow: [[.272, -.068], [.226, -.104], [.176, -.117], [.126, -.107], [.084, -.08]], browW: .022, ear: [.348, .13, -.07], earR: .092, mouth: .315, mouthW: .08, lipW: .014, noseY: .0, blush: [.215, .19, .07, .05, .42], hair: ["hairW", "hairWS", "hairWL"], bun: true, age: 1, lips: 1 };

// ---------- expressions. open 0..1 (0 = shut), wide = eyes torn open, bi / bo / ba = brow inner / outer / arch lift (+ up), kn = drawn together, squ = lids squeezed (creases), sm = cheeks push the lower lid up,
//   mo = mouth open, ms = corners (+ smile), mw width, mr round, mx one-sided, pr = lips pressed in, wob = the line shivers, teeth, bl blush, iris size, lx ly = its own look, tk = how far talk opens, hang = how far a shut lid's curve hangs ----------
export const B0 = { open: 0, wide: 0, bi: 0, bo: 0, ba: 0, kn: 0, squ: 0, sm: 0, mo: 0, ms: .1, mw: 1, mr: 0, mx: 0, pr: 0, wob: 0, teeth: 0, bl: 1, iris: 1, lx: 0, ly: 0, tk: 1, hang: 1, skew: 0 };
export const MINA_EXPR = {
  asleep: { bi: .006, bo: -.008, mo: .022, mw: .42, mr: 1, ms: -.2 }, calm: { ms: .15, mw: .8 }, listen: { bi: .03, bo: -.004, kn: .012, ms: -.3, mw: .62, skew: .5, squ: .15 },
  afraid: { bi: .062, bo: -.022, kn: .02, ms: -.75, mw: .72, mo: .012, squ: .45, wob: .5, bl: .4 }, firm: { bi: -.034, bo: .01, kn: .022, ms: -.35, mw: .78, pr: .45, squ: .35 },
  count: { bi: .014, bo: .008, ba: .012, ms: 1.15, mw: 1.12, sm: .55, bl: 1.5, hang: .8 }, felt: { bi: .05, bo: .012, ba: .01, ms: .5, mw: .8, mo: .008, squ: .1, bl: .8 }, glad: { bi: .02, bo: .01, ba: .014, ms: 1.4, mw: 1.3, mo: .042, teeth: 1, sm: .7, bl: 1.7, hang: .7 },
  blank: { ms: 0, mw: .7, bl: .35, hang: 1 }, strain: { bi: -.012, bo: -.012, kn: .034, squ: 1, ms: -.5, mw: .95, pr: .8, wob: .4, bl: 1 }, desperate: { bi: .058, bo: -.026, kn: .034, squ: .9, ms: -.85, mw: .95, mo: .026, teeth: .7, wob: .5, bl: 1 },
  relief: { open: .62, bi: .044, bo: -.004, ms: .9, mw: .95, mo: .012, sm: .3, bl: 1.2 }, hope: { open: .85, bi: .05, bo: .004, ms: .45, mw: .8, mo: .01, bl: 1 }, smile: { open: .9, bi: .03, bo: .008, ba: .012, ms: 1.1, mw: 1.3, mo: .034, teeth: 1, sm: .35, bl: 1.5 },
  smileGoes: { open: 1, wide: .55, bi: .07, bo: -.004, kn: .012, ms: -.35, mw: .66, mo: .03, mr: .5, iris: .84, bl: .1 },
};
export const EMIL_EXPR = {
  sleepy: { bi: .022, bo: .012, ms: -.1, mo: .02, mw: .5, mr: .9 }, loud: { bi: .034, bo: .018, ba: .008, ms: .2, mo: .052, mw: .8, mr: .6, teeth: .5, tk: 1.3 }, asleep: { mo: .024, mw: .42, mr: 1, ms: -.2 },
  joy: { open: 1, wide: .12, bi: .03, bo: .022, ba: .014, ms: 1.45, mw: 1.4, mo: .056, teeth: 1, sm: .22, bl: 1.3 }, puzzled: { bi: .042, bo: .004, kn: .008, skew: 1.1, ms: -.35, mw: .56, mo: .01, mr: .3 },
  amazed: { open: 1, wide: .4, bi: .05, bo: .04, ba: .014, ms: .3, mw: .62, mo: .05, mr: .9, bl: 1.1 }, beam: { open: .92, bi: .034, bo: .016, ba: .016, ms: 1.7, mw: 1.55, mo: .07, teeth: 1, sm: .45, bl: 1.5 },
  alarmed: { open: 1, wide: .5, bi: .062, bo: .004, kn: .01, ms: -.6, mw: .85, mo: .05, mr: .3, iris: .88, bl: .5, tk: 1.3 }, pressed: { bi: .056, bo: -.02, kn: .022, squ: .6, ms: -.4, mw: .7, pr: 1, bl: 1.2 },
  quiet: { bi: .012, ms: -.05, mw: .6 }, peace: { bi: .018, bo: .004, ba: .01, ms: 1.25, mw: 1.2, sm: .2, bl: 1.15 }, know: { bi: .03, bo: -.006, ba: .008, ms: 1, mw: 1.02, sm: .1, bl: 1 },
};
export const MOTHER_EXPR = { warm: { open: .82, bi: .022, bo: -.004, ms: 1.05, mw: 1.1, sm: .35, bl: 1.2 }, tender: { open: .56, bi: .034, bo: -.01, ms: .85, mw: 1, sm: .25, ly: .3, bl: 1 }, tired: { open: .6, bi: .03, bo: -.02, ms: .35, mw: .9, ly: .2, bl: .7 } };
const TABLES = { mina: [MINA_EXPR, "calm"], emil: [EMIL_EXPR, "quiet"], mother: [MOTHER_EXPR, "warm"] };
export function expression(who, e) {
  const [T, def] = TABLES[who], one = (q) => { if (q && typeof q === "object" && q.from !== undefined) return expression(who, q); const nm = typeof q === "string" ? q : q?.name ?? def; if (!T[nm]) throw new Error(`sm-heads: ${who} has no expr "${nm}" (have ${Object.keys(T).join(", ")})`); return { ...B0, ...T[nm], ...(q && typeof q === "object" ? q : {}) }; };
  if (e && typeof e === "object" && e.from !== undefined) { const a = one(e.from), b = one(e.to), u = clamp(e.u ?? 0), o = {}; for (const q of Object.keys(a)) if (typeof a[q] === "number") o[q] = lerp(a[q], b[q] ?? a[q], u); return o; }
  return one(e);
}
const keyed = (T, a) => { let i = 0; while (i < YAWS.length - 2 && a > YAWS[i + 1]) i++; const u = clamp((a - YAWS[i]) / (YAWS[i + 1] - YAWS[i])); return T[i].map((p, j) => [lerp(p[0], T[i + 1][j][0], u), lerp(p[1], T[i + 1][j][1], u)]); };
const pick = (v, sd, def) => v === undefined || v === null ? def : typeof v === "object" ? (sd < 0 ? v.L : v.R) ?? def : v;

// ---------- one head's geometry ----------
function geo(o, C) {
  const k = o.k ?? 200; let yaw = (((o.yaw ?? 0) + 540) % 360) - 180; if (yaw === -180) yaw = 180;
  const s = yaw < 0 ? -1 : 1, a = Math.abs(yaw), roll = o.roll ?? 0, pitch = o.pitch ?? 0, cr = Math.cos(roll * D2R), sr = Math.sin(roll * D2R), cp = Math.cos(pitch * D2R), sp = Math.sin(pitch * D2R), cy = Math.cos(yaw * D2R), sy = Math.sin(yaw * D2R);
  const surf = (x, y) => .35 * Math.sqrt(Math.max(.04, 1 - (x / C.sw) ** 2)) * (1 - .3 * ((y - .08) / .5) ** 2);
  const put = (x, y) => [o.x + (x * cr - y * sr) * k, o.y + (x * sr + y * cr) * k];
  const P = ([x, y], z = 0) => put(x * s, y * cp + z * sp), Z = ([x, , z]) => (z - .04) * cy - x * sy;
  const Q = ([x, y, z]) => put(x * cy + (z - .04) * sy, y * cp + Z([x, y, z]) * sp), F = ([x, y], up = 0) => Q([x, y, surf(x, y) + up]);
  return { k, yaw, s, a, roll, pitch, P, Q, Z, F, put, surf, lw: Math.max(3.2, .024 * k), cy, sy };
}
const SKZ = [.15, .14, .1, .08, .07, .07, .07, .08, .09, .1, .11, .1, .08, .06, .04, .02, 0, 0, .05, .1];
function ballStroke(G, L, w, wx) {
  const q = L.map(([lo, la]) => { const c = Math.cos(la * D2R); return [Math.sin(lo * D2R) * c * wx, -.045 - Math.sin(la * D2R) * .415, Math.cos(lo * D2R) * c * .47 - .03]; }), v = q.map((p) => sm(-.02, .16, G.Z(p))), N = q.length, ws = q.map((_, i) => (i === 0 || i === N - 1 ? .1 : 1) * w * G.k * v[i]);
  let i0 = 0, i1 = N - 1; while (i0 < i1 && ws[i0 + 1] < .6) i0++; while (i1 > i0 && ws[i1 - 1] < .6) i1--; return i1 - i0 < 1 ? null : [q.slice(i0, i1 + 1).map((p) => G.Q(p)), ws.slice(i0, i1 + 1)];
}
const strandLag = (o, k) => { if (!o.past) return Math.sin((o.t ?? 0) * 1.7 + (o.seed ?? 1)) * .004 * k; const q = o.past((o.t ?? 0) - .13), r = o.past((o.t ?? 0) - .3); return clamp(((q.x ?? o.x) - o.x) * .5 - ((r.x ?? o.x) - (q.x ?? o.x)) * .25, -.05 * k, .05 * k); };

// Emil's tousled outline: every stretch of the cap grows one or two pointed tufts that lean away from the crown
function tousle(cap, G, tip) {
  const pts = [], cor = []; const N = cap.length, add = (p, c) => { if (c) cor.push(pts.length); const q = G.P(p, -.06); pts.push([q[0] + (p[2] ?? 0) * tip, q[1]]); };
  for (let i = 0; i < N; i++) {
    const a = cap[i], b = cap[(i + 1) % N]; if (i === 6 || i === 7) { add(a, false); continue; }
    const dn = i < 7 ? 1 : -1, l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = (b[1] - a[1]) / l, ny = -(b[0] - a[0]) / l, h = .03 + .026 * hash(i * 3.7 + 1), at = (u, o) => [lerp(a[0], b[0], u) + nx * o, lerp(a[1], b[1], u) + ny * o];
    add([...at(0, -.008)], false); add([...at(dn > 0 ? .5 : .5, h * .52)], false); add([...at(dn > 0 ? .93 : .07, h), 1], true); if (dn < 0) { const z = pts.splice(-2); cor.pop(); pts.push(z[1], z[0]); cor.push(pts.length - 2); }
  }
  return curve(pts, cor);
}

function draw(o, C) {
  const G = geo(o, C), { k, a, s, P, Q, Z, F, lw } = G, X = expression(C.who, o.expr), t = o.t ?? 0, seed = o.seed ?? 1, at = {}, [hair, hairS, hairL] = C.hair.map((q) => M[q]), skin = SKIN(), skinS = M.skinS;
  const talk = clamp(o.talk ?? 0), mo = X.mo + talk * .056 * X.tk, tip = strandLag(o, k);
  // ---- outer hair ----
  const cap = keyed(C.cap, a), capP = cap.map((p, i) => P(p, i > 3 && i < 11 ? -.1 : -.05)), capD = C.who === "emil" ? tousle(cap, G, tip) : curve(capP, []);
  const capI = uid("k"); let cp = `<path id="${capI}" d="${capD}" fill="${hair}" stroke="${E.ink}" stroke-width="${R1(lw * 1.05)}" stroke-linejoin="round"/>`;
  const rimmed = () => { if (!o.rim) return ""; const id = uid("r"), sd = o.rim === "left" ? -1 : 1, w = Math.max(2.6, .009 * k); return `<clipPath id="${id}"><use href="#${capI}"/></clipPath><g clip-path="url(#${id})"><path d="${capD}" fill="none" stroke="${E.moonRim}" stroke-width="${R1(lw + 2 * w)}" transform="translate(${R1(-sd * w * 1.2)} ${R1(w * .5)})" clip-path="url(#${id}s)"/></g><clipPath id="${id}s"><rect x="${R1(sd < 0 ? o.x - k : o.x + .02 * k)}" y="${R1(o.y - k)}" width="${R1(.98 * k)}" height="${R1(1.12 * k)}"/></clipPath>` + line(capD, lw * 1.05); };
  { const e = [10, 9, 8, 7, 6], out = e.map((i) => P(cap[i], -.1)), into = e.slice().reverse().map((i) => P(i === 10 || i === 6 ? cap[i] : [cap[i][0] * .84 + .02, cap[i][1] * .84 - .03], -.08)); cp += rimmed() + fillP(curve(out.concat(into), [0, 4, 5, 9]), hairS, .42); }
  const lock = (q, w, lead = .75) => { const A = [], B = []; q.slice(0, -1).forEach((p, i) => { const n = q[i + 1], b = q[Math.max(0, i - 1)], dx = n[0] - b[0], dy = n[1] - b[1], l = Math.hypot(dx, dy) || 1, h = w * k * [.46, .4][i]; A.push([p[0] - dy / l * h, p[1] + dx / l * h]); B.push([p[0] + dy / l * h, p[1] - dx / l * h]); }); const P2 = [...A, q[q.length - 1], ...B.reverse()]; return fillP(curve(P2, [A.length]), hair) + line(curve(P2.slice(0), [A.length], false), lw * lead); };
  if (C.who === "emil") { const tq = (q, f) => { const z = Q(q); return [z[0] + tip * f, z[1]]; }; cp = lock([tq([-.02, -.36, -.12], 0), tq([-.1, -.49, -.04], .5), tq([-.2, -.555, .02], 1.4)], .1) + lock([tq([.03, -.36, -.14], 0), tq([.06, -.5, -.06], .5), tq([.13, -.575, .02], 1.6)], .1) + cp; }
  let bunB = "", bunF = "";
  if (C.bun) { const c = [0, -.36, -.34], b = Q(c), r = .2 * k, rot = G.roll * D2R, pp = (x, y) => [b[0] + (x * Math.cos(rot) - y * Math.sin(rot)) * r * s, b[1] + (x * Math.sin(rot) + y * Math.cos(rot)) * r];
    const g = both(curve(oval(...b, r, r * .8, rot + .1 * s), []), hair, lw) + brush([pp(-.7, .2), pp(-.3, -.5), pp(.4, -.42), pp(.7, .1)], [.004, .014, .014, .004].map((v) => v * k), hairS) + brush([pp(-.45, .35), pp(-.1, -.1), pp(.4, .1)], [.003, .013, .003].map((v) => v * k), hairS) + brush([pp(-.5, -.3), pp(0, -.62), pp(.45, -.55)], [.004, .024, .004].map((v) => v * k), hairL) + brush([pp(.82, -.4), pp(1.12, -.62), pp(1.2, -.9)], [.012, .01, .002].map((v) => v * k), hair);
    if (Z(c) > .05) bunF = g; else bunB = g; }
  // ---- ears ----
  const ear = (side) => {
    const [ex, ey, ez] = C.ear, c = [side * ex, ey, ez], w = .62 + .38 * Math.abs(G.sy), cr = Math.cos(G.roll * D2R), sr = Math.sin(G.roll * D2R), q = Q(c), out = side === -s ? -s : s, p = ([u, v]) => { const x = u * out * w * C.earR * k, y = v * C.earR * k; return [q[0] + x * cr - y * sr, q[1] + x * sr + y * cr]; };
    return both(curve([[-.5, -.6], [.0, -1.02], [.62, -.92], [1, -.35], [.86, .35], [.45, .95], [-.05, 1.12], [-.5, .75]].map(p)), skin, lw * .9) + fillP(curve([[.0, -.6], [.5, -.62], [.62, -.1], [.3, .5], [-.1, .6]].map(p)), skinS, .55) + brush([[.05, -.6], [.5, -.62], [.62, -.15], [.36, .3], [.1, .3]].map(p), [.003, .008, .01, .008, .002].map((v) => v * k), mix(skinS, E.ink, .5));
  };
  at.earL = Q([-C.ear[0], C.ear[1], C.ear[2]]); at.earR = Q(C.ear);
  const ears = a < 150 ? (a < 42 ? ear(s) : "") + ear(-s) : "", earsB = a >= 150 ? ear(-s) + ear(s) : "";
  // ---- hairline over the face ----
  let fr = "", frL = "", lp = null; const LN = C.line.length - 7, lco = C.line.map((p, i) => p[3] ? i : -1).filter((i) => i >= 0), sk = keyed(C.skin, a).map((p, i) => a < 120 && i === 1 ? [p[0] * .96 + .075 * sm(6, 30, a) * (1 - sm(62, 85, a)), p[1] * .97] : a < 120 && i === 19 ? [p[0] * .92, p[1] * .92] : [...p]);
  if (a < 150) {   // a point that turns past the far edge of the face slides out into the hair behind it
    const edge = sk[2][0] + .05, ty = lerp(.0, -.17, sm(45, 88, a)), amp = C.who === "emil" ? 1 : 0;
    const fars = []; const onHead = (p, i) => { const z = Z(p), v = Q(p[2] > .27 && a > 30 ? [p[0], lerp(p[1], Math.min(p[1], -.17), sm(34, 66, a)), p[2]] : p); if (amp && p[3] && i % 4 === 0) v[0] += tip * .8; const far = p[0] * s > 0 ? sm(.17, .0, z) * sm(3, 22, a) : a > 90 ? sm(.0, -.12, z) : 0; fars[i] = far; if (far <= 0) return v; const y0 = Math.min(p[1], ty), T = P([Math.max(edge - Math.max(0, -.2 - y0) * .55, .1), y0], .05); return [lerp(v[0], T[0], far), lerp(v[1], T[1], far)]; };
    lp = C.line.map(onHead); const ic = uid("c"), it = uid("c"); fr = `<clipPath id="${ic}"><use href="#${capI}"/></clipPath><g clip-path="url(#${ic})">${fillP(curve(lp, lco), hair)}</g><clipPath id="${it}"><path d="${curve([[-.9, -1], [.9, -1], [.9, -.19], [-.9, -.19]].map((p) => P(p)), [0, 1, 2, 3])}"/></clipPath><g clip-path="url(#${it})">${line(capD, lw * 1.05)}</g>`; frL = (() => { let i0 = 0, i1 = LN - 1; const fm = C.who === "emil" ? .5 : 1.01; while (i0 < i1 && fars[i0] > fm) i0++; while (i1 > i0 && fars[i1] > fm) i1--; return line(curve(lp.slice(i0, i1 + 1), lco.map((i) => i - i0).filter((i) => i >= 0 && i <= i1 - i0), false), lw * .8); })();
  }
  // ---- the face ----
  [[8, .3], [9, .8], [10, 1], [11, .9], [12, .5], [13, .2]].forEach(([i, w]) => { sk[i][1] += mo * .34 * w; });
  const skP = sk.map((p, i) => P(p, SKZ[i])); let f = "";
  for (const sd of [-1, 1]) { const q = lidPoint(C, X, sd), K = sd < 0 ? "L" : "R"; at["eye" + K] = F([sd * C.eye[0], C.eye[1] - .012]); at["lash" + K] = F([sd * q[0], q[1]]); }
  if (a < 150) {
    const d = curve(skP, []), id = uid("f"), n0 = sm(4, 26, a); let inn = "", feat = "";
    f += `<clipPath id="${id}"><path d="${d}"/></clipPath>` + fillP(d, skin);
    inn += fillP(curve([...lp.slice(0, LN).map(([x, y]) => [x, y + .04 * k]), ...lp.slice(LN)], lco), skinS, .6);   // the hair's shadow
    { const e = [18, 17, 16, 15, 14, 13, 12, 11, 10], out = e.map((i) => skP[i]), into = e.slice().reverse().map((i, j) => P([sk[i][0] + [.0, .03, .04, .046, .05, .046, .036, .02, .01][j] * n0, sk[i][1] - [.012, .02, .025, .02, .012, 0, 0, 0, 0][j]], SKZ[i])); if (n0 > .05) inn += fillP(curve(out.concat(into), [0, 8, 9, 17]), skinS, .55); }
    for (const sd of [-1, 1]) { const [bx, by, br, bh, bo] = C.blush, vis = sm(-.04, .12, Z([sd * bx, by, .24])); inn += fillP(curve(oval(...F([sd * bx, by]), br * k * (.4 + .6 * vis), bh * k)), M.blush, clamp(X.bl * bo * vis, 0, .85)); if (vis > .5 && C.who === "emil") inn += brush([F([sd * (bx - .03), by - .015]), F([sd * (bx - .045), by + .02])], [.004, .004].map((v) => v * k), M.skinL, .8 * vis) + brush([F([sd * (bx + .0), by - .02]), F([sd * (bx - .015), by + .015])], [.004, .004].map((v) => v * k), M.skinL, .8 * vis); }
    if (o.light?.a > .01) { const dx = o.light.from[0] - o.x, dy = o.light.from[1] - o.y, l = Math.hypot(dx, dy) || 1, c = [o.x - dx / l * .3 * k, o.y - dy / l * .3 * k], r = .62 * k; inn += `<path fill-rule="evenodd" d="M${R1(o.x - k)} ${R1(o.y - k)}h${R1(2 * k)}v${R1(2 * k)}h${R1(-2 * k)}Z${curve(oval(...c, r * 1.02, r, .4))}" fill="${E.lampRim}" opacity="${R1(o.light.a * .55 * 10) / 10}"/>`; }
    for (const sd of [-1, 1]) { const vis = sm(-.05, .05, Z([sd * C.eye[0], C.eye[1], .28])); if (vis > .1) feat += eye(C, G, X, sd, o); }
    feat += nose(C, G) + ages(C, G, X) + mouth(C, G, X, mo, talk, t) + grains(C, G, o);
    f += `<g clip-path="url(#${id})">${inn}${feat}</g>`;
    const w = skP.map((_, i) => lw * (i === 1 ? 0 : i <= 10 ? 1 : i < 14 ? 1.08 : i === 14 ? lerp(1, .8, n0) : lerp(.9, i === 15 ? .3 : 0, n0))); f += brush(skP.slice(1), w.slice(1), E.ink);
    for (const sd of [-1, 1]) if (Z([sd * C.eye[0], C.eye[1], .28]) > -.03) f += brow(C, G, X, sd, o);
  }
  at.brow = F([0, -.1]);
  // ---- strokes in the hair ----
  let sh = ""; for (const [w, dk, ...L] of C.str) { const b = ballStroke(G, L, w * (C.bun ? .85 : 1), C.who === "mother" ? .43 : .495); if (b) sh += brush(b[0], b[1], dk ? hairS : hairL, dk ? 1 : .85); }
  if (C.bun) for (const [sd, ...L] of [[-1, [-.3, -.2, .2], [-.375, .02, .12], [-.35, .2, .1], [-.4, .33, .06]], [1, [.29, -.22, .2], [.385, -.02, .12], [.36, .16, .1], [.385, .27, .08]], [1, [.12, -.3, .3], [.2, -.2, .32], [.26, -.06, .3], [.25, .02, .29]]]) if (Z(L[1]) > -.12) { const q = L.map((p, i) => { const v = Q(p); return [v[0] + tip * i * .8, v[1]]; }); sh += brush(q, [.01, .024, .022, .008].map((v) => v * k), E.ink) + brush(q, [.006, .012, .01, .003].map((v) => v * k), hair); }
  Object.assign(at, { crown: P([cap[0][0], -.5], -.05), chin: skP[10], mouth: F([0, C.mouth]), neckTop: P([lerp(-.02, -.1, sm(0, 60, a)) * (1 - sm(100, 180, a)), .4], -.02) });
  let pl = ""; if (C.who === "mina") for (const sd of [s, -s]) { const b = plait(o, C, G, sd, [hair, hairS, hairL]); if (b) { pl += b.svg; at[sd < 0 ? "plaitL" : "plaitR"] = b.tip; } }
  return { G, back: bunB, front: cp + pl + earsB + ears + f + fr + sh + frL + bunF, at };
}

// ---------- THE LIDS ----------
const lidPoint = (C, X, sd) => [C.eye[0], C.eye[1] + .012 + .036 * X.hang * C.eyeH / .172];
function eye(C, G, X, sd, o) {
  const { k, F } = G, [cx, cy] = C.eye, w = C.eyeW, h = C.eyeH, z = h / .172, t = o.t ?? 0, seed = (o.seed ?? 1) + sd * 2.3, fl = clamp(pick(o.flat, sd, 0)), B = clamp(o.blink ?? 0);
  const shut = clamp(Math.max(fl, pick(o.lids, sd, 1 - X.open), B)), op = 1 - shut, wide = X.wide * op, up = h * .57 * (1 + .2 * wide), lo = h * .43 * (1 + .16 * wide) * (1 - X.sm * .45 * op);
  const tr = clamp(o.tremble ?? 0) * (1 - fl) * sm(.8, 1, shut), n1 = Math.sin(t * 38 + seed) * .55 + Math.sin(t * 57 + seed * 2.7) * .45, n2 = Math.sin(t * 46 + seed * 1.7), env = .55 + .45 * Math.sin(t * 5.3 + seed) ** 2, jy = tr * env * n1 * .011, jl = tr * env * n2 * .006, squ = X.squ * shut * (1 - fl);
  const pt = (u, v) => F([sd * (cx + u * w), cy + v]), tilt = (u) => -.012 * u, lx = clamp((o.look?.[0] ?? 0) + X.lx, -1, 1), ly = clamp((o.look?.[1] ?? 0) + X.ly, -1, 1), bu = (1 - fl) * shut;
  // where the lids meet: a curve that hangs like a cradle; the ball under it pushes it where it looks
  const hang = X.hang * lerp(1, .62, fl) * (1 - squ * .5), meet = (u) => { const arc = 1 - 4 * u * u; return (.01 + .038 * hang * arc + (squ ? Math.sin(u * 9) * .003 * squ : 0)) * z + tilt(u) + (jy + bu * (.007 * ly + .006 * Math.exp(-(((u * sd - lx * .24) / .2) ** 2)))) * arc - X.sm * .012 * arc; };
  const U = [[-.5, .06], [-.37, -.58], [-.1, -1], [.18, -.97], [.4, -.55], [.5, .0]], L = [[.5, .0], [.34, .7], [.04, 1], [-.28, .82], [-.5, .06]];
  const top0 = (u, v) => tilt(u) + v * up, edge = (u, v) => lerp(top0(u, v), meet(u), shut), Up = U.map(([u, v]) => pt(u, edge(u, v))), Lo = L.map(([u, v]) => pt(u, lerp(tilt(u) + v * lo, meet(u) + .002, shut)));
  let r = "";
  // the socket of a lid that lies flat: a calm shallow dip, one soft hard-edged tone, nothing under it
  const lidT = mix(SKIN(), M.skinS, .09), crease = U.slice(1, 5).map(([u, v]) => [u, lerp(top0(u, v) - .022, meet(u) - .07 * z * (1 - (u * 1.8) ** 2 * .75), shut * .94) + squ * .018]), cr = [[-.5, lerp(-.0, .012, shut)], ...crease, [.53, lerp(-.02, .0, shut)]];
  if (shut > .05) {
    const lidD = curve([...cr.map(([u, v]) => pt(u, v)), ...Up.slice().reverse()], [0, 5, 6, 11]);
    r += fillP(lidD, fl > 0 ? mix(lidT, mix(SKIN(), M.skinS, .3), fl) : lidT, sm(.05, .4, shut));
    if (fl > .02) r += fillP(curve([[-.5, .012], [-.3, -.028], [0, -.042], [.34, -.03], [.54, .0], [.34, -.006], [0, -.016], [-.3, -.004]].map(([u, v]) => pt(u, v * z)), [0, 4]), M.skinS, .7 * fl);   // shadow of the brow bone over the dip
    if (bu > .05) {   // the ball under the lid: a lit hump and its hard-edged shade; it wanders with look
      const bx = cx * sd + lx * .046, by = cy + lerp(-.03, .0, sm(.4, 1, shut)) * z + ly * .016 + jy * .6 - .008, q = F([bx, by]), q2 = F([bx, by + .012]), sq = Math.abs(F([bx + .05, by])[0] - F([bx - .05, by])[0]) / (.1 * k), v = sm(.35, .9, bu);
      const id = uid("l"); r += `<clipPath id="${id}"><path d="${lidD}"/></clipPath><g clip-path="url(#${id})">${fillP(curve(oval(...q2, .07 * k * sq * 1.1, .05 * k)), M.skinS, .5 * v)}${fillP(curve(oval(...q, .068 * k * sq, .042 * k)), SKIN(), v)}${fillP(curve(oval(q[0] - .012 * k, q[1] - .012 * k, .034 * k * sq, .015 * k)), M.skinL, .95 * v)}</g>`;
    }
  }
  if (op > .02) {
    const D = curve([...Up, ...Lo.slice(1, -1)], [0, 5]), id = uid("e"), col = pick(o.iris, sd, "brown"), ir = C.iris * X.iris * (1 - .08 * wide), sq = clamp(Math.abs(pt(.2, 0)[0] - pt(-.2, 0)[0]) / (w * .4 * k * Math.abs(Math.cos(G.roll * D2R)) || 1), .35, 1);
    const ic = F([sd * cx + lx * (w * .5 - ir * .75), cy - .004 + ly * h * .24 + X.sm * -.006]), e = (rr, dx = 0, dy = 0, ry = rr * 1.05) => curve(oval(ic[0] + dx * k * sq, ic[1] + dy * k, rr * k * sq, ry * k));
    r += `<clipPath id="${id}"><path d="${D}"/></clipPath>` + fillP(D, M.white) + `<g clip-path="url(#${id})">` + fillP(curve([...U.map(([u, v]) => pt(u, edge(u, v) - .02)), ...U.slice().reverse().map(([u, v]) => pt(u, edge(u, v) + .022 * op + .004))], [0, 5, 6, 11]), mix(M.white, M.skinS, .55), .8)
      + fillP(e(ir), M[col + "D"]) + fillP(e(ir * .84), M[col]) + fillP(curve([[-.72, .1], [-.4, .62], [0, .78], [.4, .62], [.72, .1], [.38, .34], [0, .44], [-.38, .34]].map(([x, y]) => [ic[0] + x * ir * k * sq, ic[1] + y * ir * k]), [0, 4]), M[col + "L"])
      + fillP(e(ir * .5), E.pupil) + (C.fleck && col === "brown" ? fillP(curve([[.42, .2], [.66, .24], [.62, .5], [.44, .58]].map(([x, y]) => [ic[0] + x * ir * k * sq, ic[1] + y * ir * k])), E.fleck) : "")
      + fillP(e(ir * .27, -ir * .36, -ir * .42), E.glint) + fillP(e(ir * .12, ir * .34, ir * .4), E.glint, .9) + `</g>`;
    r += brush(Lo, [.003, .0075, .009, .0075, .003].map((v) => v * k), mix(E.ink, M.skinS, .18), sm(.02, .2, op));
  }
  // crease of the lid, lash line, lashes
  r += brush(cr.map(([u, v]) => pt(u, v + jy * .3)), [.0005, .003, .0075, .0075, .003, .0005].map((v) => v * k * lerp(1, .8, fl)), mix(M.skinS, E.ink, .3), lerp(1, .7, shut) * lerp(1, .8, fl));
  const W = C.lash * k * lerp(1.05, .95, shut), dn = sm(.35, .85, shut);
  r += brush([...Up, pt(.59, lerp(-.03, .004, dn))], [.25, .8, 1, 1.05, 1, .85, .1].map((v) => v * W), E.ink);
  for (const [u, v, len] of [[.2, -.95, .8], [.35, -.68, 1], [.48, -.08, 1.05]]) { const y = edge(u, v), l = .034 * len * (1 - .1 * fl) * (C.tick ?? .85); r += brush([pt(u, y), pt(u + .1 * len * (C.tick ?? .85), y + lerp(-l * .6, l * .62, dn) + jl), pt(u + .16 * len * (C.tick ?? .85), y + lerp(-l * 1.15, l * .98, dn) + jl * 2)], [.011, .008, .002].map((q) => q * k), E.ink); }
  if (squ > .1) for (const [a, b, c] of [[[.62, .02], [.74, .0], [.84, .012]], [[.6, .045], [.71, .052], [.79, .075]], [[-.3, .085], [.0, .098], [.3, .085]], [[-.62, -.02], [-.7, -.045], [-.72, -.08]]]) r += brush([a, b, c].map(([u, v]) => pt(u, v * z)), [.001, .0085, .001].map((v) => v * k * squ), mix(M.skinS, E.ink, .4));
  if (X.sm > .15) r += brush([[-.34, .1], [0, .118 - .01 * X.sm], [.36, .098]].map(([u, v]) => pt(u, v * z)), [.001, .0075, .001].map((v) => v * k * clamp(X.sm * 1.6)), mix(M.skinS, E.ink, .3));
  return r;
}
function brow(C, G, X, sd, o) {
  const { k, F, s, a, surf } = G, pv = sm(52, 88, a), lift = X.wide * .03 - (o.blink ?? 0) * .008, sk = X.skew * (sd * s < 0 ? .03 : -.01), tr = (o.tremble ?? 0) * Math.sin((o.t ?? 0) * 31 + sd) * .004, D = [X.bo, X.bo * .75 + X.ba * .6, X.ba + (X.bi + X.bo) * .5, X.bi * .75 + X.ba * .5, X.bi + tr];
  let r = brush(C.brow.map(([x, y], i) => F([sd * (x - X.kn * (i / 4)), y - D[i] - lift - sk * (i < 4 ? 1 : .5)], .012 + pv * ((.3 - (x - .055) * 1.2) - surf(x, y)))), [.14, .75, 1, .95, .4].map((v) => v * C.browW * k), C.who === "emil" ? mix(M.hairES, E.ink, .62) : E.ink);
  if (X.kn > .018 && sd * s < 0) { const q = clamp((X.kn - .018) / .016), y = -.085 - X.bi * .8; for (const x of [-.022, .024]) r += brush([[x, y - .03], [x * .7, y], [x * .9, y + .022]].map((p) => F(p, .01)), [.001, .0095, .001].map((v) => v * k * q), mix(M.skinS, E.ink, .45)); }
  return r;
}
function nose(C, G) {
  const { k, Q, yaw, a } = G, q = clamp(yaw / 12, -1, 1), v = Math.abs(q), col = mix(M.skinS, E.ink, .78), y = C.noseY, op = 1 - sm(50, 66, a), ad = C.who === "mother" ? .015 : 0; let r = "";
  const g = q < 0 ? -1 : 1, V = Math.min(1, v * 1.4);
  r += brush([[lerp(.024 * g, 0, V), lerp(.194, .118 - ad * 1.6, V) + y, .37], [lerp(.01 * g, .004 * q, V), lerp(.21, .152, V) + y, .385], [lerp(-.01 * g, .008 * q, V), lerp(.21, .196 + ad * .3, V) + y, .4], [lerp(-.024 * g, -.044 * q, V), lerp(.194, .212 + ad * .3, V) + y, .36]].map(Q), [.003, .0095, .0125, .004].map((w) => w * k), col, op);
  if (a > 48) r += brush([[-.012 * q, .196, .335], [-.034 * q, .19, .35], [-.05 * q, .205, .35]].map(([x, v2, z]) => Q([x, v2 + y, z])), [.002, .012, .002].map((w) => w * k * sm(48, 62, a)), col);
  return r;
}
function mouth(C, G, X, mo, talk, t) {
  const { k, lw, a, Q, surf } = G, cy = C.mouth, pv = sm(52, 88, a), F = ([x0, y], up = 0) => { const x = x0 * G.s > 0 ? x0 * (1 - pv * .9) : x0; return Q([x, y, surf(x, y) + up + pv * .05]); };
  const w = C.mouthW * X.mw * lerp(1, .86, talk * (1 - X.mr)) * lerp(1, .8, X.mr * clamp(mo * 14)) * (1 - .12 * X.pr), N = 9, up = [], lo = [], ink = mix(E.ink, M.lip, .22), sml = sm(.4, .9, X.ms);
  for (let i = 0; i < N; i++) {
    const u = i / (N - 1) * 2 - 1, arc = 1 - u * u, y = cy + X.ms * .024 * (arc * 1.5 - 1) * (1 + X.mx * u * G.s) + X.wob * .0045 * Math.sin(u * 8 + t * 9), b = Math.sqrt(arc);
    up.push([u * w, y - mo * b * lerp(.45, .58, X.mr) * lerp(1, .3, sml)]); lo.push([u * w, (X.ms < 0 ? lerp(y, cy, .75 * clamp(mo / .02)) : y) + mo * b * lerp(.95, 1.12, sml)]);
  }
  const Pu = up.map((p) => F(p, .008)), Pl = lo.map((p) => F(p, .008)); let r = "";
  const lipB = (pts, dy, op) => fillP(curve([...pts, ...pts.slice(1, -1).reverse().map(([x, y], i) => [x, y + dy * k * (1 - ((i - (N - 3) / 2) / ((N - 1) / 2)) ** 2)])], [0, N - 1]), M.lip, op);
  if (C.lips) r += lipB(Pl, .024, .8) + lipB(Pu, -.013, .7); else r += lipB(Pl, .016 * (1 - .7 * X.pr), .34);
  if (mo > .004) {
    const D = curve([...Pu, ...Pl.slice(1, -1).reverse()], [0, N - 1]), id = uid("m"), tt = X.teeth * sm(.02, .035, mo), tg = sm(.03, .045, mo);
    r += `<clipPath id="${id}"><path d="${D}"/></clipPath>` + fillP(D, mix(E.ink, M.lip, .2)) + (tt > .05 || tg > .05 ? `<g clip-path="url(#${id})">${fillP(curve(oval(...F([0, cy + mo * (1.05 + .3 * sml)]), w * .72 * k, mo * .55 * k)), M.lip, tg)}${tt > .05 ? fillP(curve([...up, ...up.slice().reverse().map(([x, y]) => [x * .96, y + mo * .42 * tt])].map((p) => F(p, .008)), [0, N - 1, N, 2 * N - 1]), M.white, .96) : ""}</g>` : "") + line(D, Math.max(2, lw * .6), E.ink);
  } else r += brush(Pu, [.2, .65, .9, 1, 1, 1, .9, .65, .2].map((v) => v * C.lipW * (1 + .25 * X.pr) * k), ink);
  for (const i of [0, N - 1]) { const d = i ? 1 : -1, c = up[i]; if (X.ms > .5) r += brush([[c[0] - d * .008, c[1] + .008], [c[0] + d * .01, c[1] - .003], [c[0] + d * .013, c[1] - .02]].map((p) => F(p, .008)), [.002, .0085, .001].map((v) => v * k * sm(.5, 1, X.ms)), ink); if (X.pr > .1) r += brush([[c[0] + d * .012, c[1] - .02], [c[0] + d * .022, c[1]], [c[0] + d * .012, c[1] + .02]].map((p) => F(p, .008)), [.001, .008, .001].map((v) => v * k * X.pr), mix(M.skinS, E.ink, .45)); }
  if (X.pr > .1) r += brush([[-.035, cy + .042], [0, cy + .05], [.035, cy + .042]].map((p) => F(p, .008)), [.001, .008, .001].map((v) => v * k * X.pr), mix(M.skinS, E.ink, .4)) + brush([[-.03, cy - .03], [0, cy - .035], [.03, cy - .03]].map((p) => F(p, .008)), [.001, .005, .001].map((v) => v * k * X.pr), mix(M.skinS, E.ink, .3));
  else if (mo < .02) r += brush([[-.02, cy + .048], [0, cy + .054], [.02, cy + .048]].map((p) => F(p, .008)), [.001, .006, .001].map((v) => v * k), M.skinS);
  return r;
}
function ages(C, G, X) {
  if (!C.age) return ""; const { k, F, Z } = G, col = mix(M.skinS, E.ink, .25), g = Math.max(0, X.ms) * .012; let r = "";
  for (const sd of [-1, 1]) { const v = sm(0, .12, Z([sd * .14, .25, .29])); if (v < .1) continue; const b = (pts, ws) => brush(pts.map(([x, y]) => F([sd * x, y])), ws.map((q) => q * k * v), col); r += b([[.1 + g, .245], [.118 + g, .272], [.126 + g, .305]], [.001, .006, .001]) + b([[.12, .13], [.165, .14], [.21, .128]], [.001, .005, .001]); }
  return r;
}
// ---------- the sand: grains on the lid, thickest along the lashes, a few on the cheek ----------
function grains(C, G, o) {
  const { k, F, Z } = G, seed = (o.seed ?? 1) * 7.1; let dA = "", dB = "", dC = "", big = "";
  const grain = (p, r, j) => { const a0 = hash(j * 5.3) * 3, q = [0, 1, 2, 3].map((i) => { const an = a0 + i * Math.PI / 2, rr = r * (.75 + .5 * hash(j * 2.1 + i)); return [p[0] + Math.cos(an) * rr, p[1] + Math.sin(an) * rr]; }); return "M" + q.map(([x, y]) => `${R1(x)} ${R1(y)}`).join("L") + "Z"; };
  for (const sd of [-1, 1]) {
    const am = clamp(pick(o.sand, sd, 0)); if (am <= .01 || Z([sd * C.eye[0], .05, .28]) < -.03) continue; const N = 62;
    for (let i = 0; i < N; i++) { const h = (q) => hash(seed + sd * 31 + i * 3.77 + q * 11.3); if (h(9) > am) continue;
      const u = h(1) * 1.24 - .62, zone = h(2), v = zone < .62 ? .032 + .034 * (1 - 2.4 * u * u) + h(3) ** 1.7 * .05 : zone < .78 ? -.022 + (h(3) - .5) * .045 : .085 + h(3) ** 1.6 * .12, p = F([sd * (C.eye[0] + u * C.eyeW * (zone > .72 ? .85 : 1)), C.eye[1] + v], .004), r = (.0044 + .005 * h(4) ** 2) * k, g = grain(p, r, i + sd * 80);
      dC += grain([p[0] + r * .25, p[1] + r * .45], r * 1.05, i + sd * 80); if (h(5) > .4) dA += g; else dB += g; }
  }
  if (o.sandAt) { const sd = o.sandAt.at === "L" ? -1 : 1, u = clamp(o.sandAt.u ?? 1), p = F([sd * (C.eye[0] + .03), lerp(.1, .19, u)], .004); big = fillP(grain([p[0] + .004 * k, p[1] + .007 * k], .017 * k, 3), M.skinS) + fillP(grain(p, .016 * k, 3), E.sand) + fillP(grain([p[0] - .004 * k, p[1] - .004 * k], .007 * k, 5), E.sandL); }
  return (dC ? fillP(dC, mix(M.skinS, E.sandD, .5), .8) + fillP(dA, E.sand) + fillP(dB, E.sandL) : "") + big;
}
// ---------- Mina's plait: from behind the ear, fat loose lobes in two rows like an ear of wheat, thread, tuft ----------
function plait(o, C, G, sd, [hair, hairS, hairL]) {
  const B = o.plaits ?? {}, K = sd < 0 ? "L" : "R"; if (B.hide === "both" || B.hide === K || G.a > 100) return null;
  const { k, lw } = G, t = o.t ?? 0, seed = (o.seed ?? 1) + sd, len = .98 * (B.len ?? 1), [px, py] = B[K] ?? [0, 0];
  const rootAt = (g) => g.P([sd === -g.s ? lerp(-.405, -.36, sm(0, 60, g.a)) : lerp(.405, .17, sm(0, 50, g.a)), .3], -.1), now = rootAt(G), off = (tt) => !o.past || tt >= t ? now : rootAt(geo({ ...o, ...o.past(tt) }, C)), J = 13, c = [];
  for (let i = 0; i < J; i++) { const u = i / (J - 1), lag = u * .2, A = off(t - lag), A2 = off(t - lag - .17), ov = .32 * u, r2 = Math.sin(G.roll * D2R) * .35;
    c.push([A[0] + (A[0] - A2[0]) * ov + (sd * (.075 * Math.sin(u * 2.7) + .02 * u) + px * u * u - r2 * u * len + Math.sin(t * 1.5 - u * 1.5 + seed) * .008 * u) * k, lerp(now[1], A[1] + (A[1] - A2[1]) * ov, u) + (u * len + py * u * u) * k]); }
  const at = (u) => { const q = clamp(u) * (J - 1), i = Math.min(J - 2, Math.floor(q)), v = q - i, p = c[i], n = c[i + 1], l = Math.hypot(n[0] - p[0], n[1] - p[1]) || 1; return { p: lerpP(p, n, v), d: [(n[0] - p[0]) / l, (n[1] - p[1]) / l] }; };
  const loc = (u, x, y = 0) => { const q = at(u); return [q.p[0] - q.d[1] * x + q.d[0] * y, q.p[1] + q.d[0] * x + q.d[1] * y]; }, W = (u) => (.112 * (1 - .32 * u) * Math.min(1, .72 + u * 2.2)) * k, N = 9, tie = .79, w0 = W(tie); let r = "";
  const tf = [[-.45, 0], [-.92, .07], [-.8, .15], [-.3, .22], [.02, .245], [.32, .205], [.84, .13], [.85, .05], [.45, 0]].map(([x, y]) => loc(Math.min(1, tie + y), x * w0, Math.max(0, tie + y - 1) * len * k));
  r += both(curve(tf, [0, 4, 8]), hair, lw * .9) + brush([loc(tie + .03, -.25 * w0), loc(tie + .1, -.35 * w0), loc(tie + .17, -.12 * w0)], [.002, .012, .002].map((v) => v * k), hairS) + brush([loc(tie + .03, .25 * w0), loc(tie + .09, .42 * w0), loc(tie + .16, .2 * w0)], [.002, .02, .002].map((v) => v * k), hairL);
  for (let i = N - 1; i >= 0; i--) {
    const u0 = i / N * tie, L = tie / N * len * k, q = i % 2 ? 1 : -1, w = W(u0), g = (x, y) => loc(u0, x * w * q, y * L);
    r += both(curve([[-.55, -.35], [.15, -.55], [.88, -.2], [1.02, .55], [.66, 1.4], [.0, 1.95], [-.42, 1.7], [-.5, .8]].map(([x, y]) => g(x, y))), hair, lw * .82)
      + brush([g(.72, .1), g(.55, .8), g(.12, 1.5)], [.003, .012, .003].map((v) => v * k), hairS) + brush([g(.3, -.2), g(.3, .5), g(-.05, 1.2)], [.002, .009, .002].map((v) => v * k), hairS) + brush([g(.86, .15), g(.8, .7), g(.5, 1.25)], [.003, .018, .003].map((v) => v * k), hairL);
  }
  r += both(curve([[-.6, -.016], [.6, -.016], [.64, .018], [-.64, .018]].map(([x, y]) => loc(tie + y, x * w0)), [0, 1, 2, 3]), M.dress, lw * .7);
  return { svg: r, tip: at(1).p };
}
function head(o, C) {
  const D = draw(o, C), { G, at } = D;
  logHead({ owner: o.owner ?? C.who, head: [o.x, o.y], rot: G.roll, headH: G.k, headW: .95 * G.k, jaw: at.neckTop, neckTop: at.neckTop, neckBase: [at.neckTop[0], at.neckTop[1] + .3 * G.k], k: 1, view: G.a < 60 ? "front" : G.a < 110 ? "side" : "back", hidden: true });
  return { back: D.back, front: D.front, at };
}
export const minaHead = (o) => head(o, MINA), emilHead = (o) => head(o, EMIL), motherHead = (o) => head(o, MOTHER);
