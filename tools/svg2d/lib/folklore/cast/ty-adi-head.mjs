// One drop, one coin: ADI'S HEAD (B2). Eight, wide awake: big round ears that stand out, black hair with a tuft at the back, a missing front tooth.
// ============================== USAGE ==============================
//   import { adiHead, ADI_EXPR, blinkAt } from "./folklore/cast/ty-adi-head.mjs";      call TY.resetIds() and TY.mood() first
//   adiHead({ x, y (head centre, px), k (px per hh, crown to chin), yaw (0 front, 35, 85 profile, 180 from behind; + = faces screen right), pitch (+ down), roll (+ clockwise),
//             expr, look: [-1..1, -1..1] (screen), talk 0..1, blink 0..1 | "auto" (seeded, uneven), t, seed, rim: { side: 1 | -1, col, a }, lying: true (hair spreads on a pillow, the fringe falls aside),
//             past: (t) => ({ x, y, yaw, roll }) (the head's own way: tuft and fringe trail it), grain 0..1 (rice grain on the nose; expr "chew" brings its own) })
//     -> { back, front, at: { crown, chin, mouth, eyeL, eyeR, ear, neckTop, cheek } }        draw: back, body, front
//   expr = a name | { from, to, u } | { name, ...numbers }:
//     calm  hiddenEyes (huge eyes, for a blanket up to the nose)  asleep  laugh (the gap!)  chew (cheeks full, chews with t)  worried  frightened  holdBreath  breatheOut  eyesOpenSuddenly
//     playFear (concentrated, trembles by itself)  brave  sadEyesFull (eyes full of water, nothing runs)  secretSmile  lookAway (looks to `away`: add look yourself)  shutTight (lids pressed, NOT asleep)
//   A head on a pillow seen from above: yaw 0..60, roll +-60..90, lying: true. The profile and the look from behind are drawings of their own; turns between them are smooth.
// ===================================================================
import * as TY from "../../legend-toy-look.mjs";
import { logHead } from "../../limbs.mjs";
import { follow } from "../stock/life.mjs";
import { path, sample, tubePts } from "./kun-hands.mjs";
const { M, E, lerp, clamp, hash, mix, uid } = TY, D = Math.PI / 180;
export { path, sample, tubePts };
export const R1 = (v) => { const q = Math.round(v * 10) / 10; return Object.is(q, -0) ? 0 : q; };
export const sm = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); };
export const LW = (k) => Math.max(3.5, .0205 * k ** .985);
// ---------- marks (px). a point [x, y, 1] = a cut corner
export const fillP = (d, c, op = 1) => `<path d="${d}" fill="${c}"${op < 1 ? ` opacity="${Math.round(op * 100) / 100}"` : ""}/>`;
export const line = (d, w, c = E.ink) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${R1(w)}" stroke-linejoin="round" stroke-linecap="round"/>`;
export const inkP = (d, w, c = E.ink) => { const i = uid("i"), o = R1(w * .2); return `<g fill="none" stroke="${c}" stroke-width="${R1(w)}" stroke-linejoin="round" stroke-linecap="round"><path id="${i}" d="${d}"/><use href="#${i}" x="${o}" y="${o}"/></g>`; };
export function brush(P, ws, col = E.ink, op = 1) {
  const N = P.length, A = [], B = [];
  for (let i = 0; i < N; i++) { const a = P[Math.max(0, i - 1)], b = P[Math.min(N - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, w = Math.max(.4, ws[i]) / 2, e = i === 0 || i === N - 1 ? 1 : 0; A.push([P[i][0] - dy / l * w, P[i][1] + dx / l * w, e]); B.push([P[i][0] + dy / l * w, P[i][1] - dx / l * w, e]); }
  return fillP(path(A.concat(B.reverse())), col, op);
}
export const stroke = (P, w, col = E.ink, op = 1) => brush(P, P.map((_, i) => w * (.18 + .82 * Math.sin(Math.PI * clamp((i + .55) / P.length)))), col, op);
export const blob = (cx, cy, rx, ry, seed, amp = .06, N = 10) => Array.from({ length: N }, (_, i) => { const a = i / N * Math.PI * 2, r = 1 + (hash(seed + i * 3.7) * 2 - 1) * amp; return [cx + Math.cos(a) * rx * r, cy + Math.sin(a) * ry * r]; });
export const clipped = (d, inside) => { if (!inside) return ""; const id = uid("c"); return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${inside}</g>`; };
// what a shape loses when it is pushed by (dx, dy): a hand-cut crescent (rim light, cel shadow); goes inside clipped()
export const crescent = (P, dx, dy, col, op = 1) => `<path fill-rule="evenodd" d="${path(P)}${path(P.map(([x, y, c]) => [x + dx, y + dy, ...(c ? [c] : [])]))}" fill="${col}"${op < 1 ? ` opacity="${Math.round(op * 100) / 100}"` : ""}/>`;
export const rimIn = (P, rim, w = 4) => rim ? crescent(P, -(rim.side ?? 1) * w, w * .6, rim.col ?? E.moonRim, rim.a ?? .9) : "";

// ---------- the key drawings (hh; origin = head centre, crown of the hair -.52, chin .5; facing screen right)
const YAWS = [0, 32, 58, 85, 118, 150, 180];
const K = {
  // 0 hairline 1 2 far 3 far temple 4 forehead 5 bridge 6 cheek / nose tip 7 8 9 lip, lower cheek 10 chin 11 chin 12 13 jaw 14 under the ear 15 temple near 16 17 hairline near
  skin: [
    [[0, -.375], [.13, -.36], [.25, -.29], [.32, -.12], [.334, .02], [.337, .105], [.333, .185], [.32, .26], [.288, .335], [.235, .402], [.125, .474], [0, .5], [-.125, .474], [-.235, .402], [-.333, .185], [-.32, -.12], [-.25, -.29], [-.13, -.36]],
    [[.115, -.385], [.215, -.35], [.285, -.26], [.318, -.12], [.316, .01], [.334, .085], [.342, .17], [.335, .25], [.31, .328], [.27, .395], [.175, .47], [.055, .5], [-.09, .478], [-.215, .405], [-.31, .2], [-.29, -.08], [-.18, -.27], [-.03, -.36]],
    [[.195, -.39], [.255, -.35], [.3, -.27], [.322, -.16], [.32, -.045], [.318, .045], [.352, .135], [.364, .205], [.362, .275], [.34, .35], [.285, .44], [.165, .495], [.03, .478], [-.09, .41], [-.2, .24], [-.17, -.04], [-.06, -.22], [.075, -.33]],
    [[.235, -.38], [.275, -.34], [.312, -.275], [.338, -.18], [.345, -.075], [.326, .04], [.41, .168], [.366, .218], [.381, .275], [.364, .332], [.328, .442], [.235, .497], [.12, .47], [.02, .405], [-.06, .26], [-.02, .0], [.07, -.17], [.155, -.29]],
    [[.26, -.34], [.288, -.295], [.316, -.23], [.337, -.15], [.345, -.07], [.342, .01], [.375, .11], [.388, .18], [.388, .25], [.376, .32], [.335, .42], [.25, .487], [.16, .47], [.105, .415], [.05, .29], [.11, .12], [.155, -.02], [.205, -.2]],
    [[.3, -.27], [.318, -.24], [.342, -.19], [.366, -.12], [.384, -.05], [.394, .02], [.4, .09], [.4, .16], [.39, .23], [.37, .3], [.318, .385], [.255, .43], [.205, .445], [.15, .43], [.075, .31], [.165, .19], [.235, .03], [.268, -.14]],
    [[.37, -.2], [.375, -.17], [.38, -.13], [.385, -.08], [.39, -.02], [.39, .03], [.39, .08], [.38, .14], [.37, .19], [.36, .23], [.35, .26], [.34, .27], [.335, .26], [.34, .22], [.35, .15], [.37, .05], [.37, -.05], [.365, -.13]]],
  cap: [
    [[0, -.522], [.19, -.5], [.33, -.405], [.412, -.24], [.415, -.04], [.372, .14], [0, .3], [-.372, .14], [-.415, -.04], [-.412, -.24], [-.33, -.405], [-.19, -.5]],
    [[.04, -.522], [.2, -.49], [.318, -.395], [.372, -.25], [.352, -.05], [.3, .1], [0, .3], [-.33, .27], [-.448, .11], [-.48, -.12], [-.415, -.34], [-.215, -.485]],
    [[.04, -.525], [.19, -.49], [.3, -.4], [.35, -.265], [.28, -.04], [.18, .1], [0, .28], [-.27, .33], [-.46, .19], [-.535, -.06], [-.475, -.325], [-.245, -.495]],
    [[0, -.525], [.16, -.5], [.285, -.418], [.355, -.28], [.25, -.02], [.08, .14], [-.1, .28], [-.29, .33], [-.47, .2], [-.55, -.05], [-.5, -.315], [-.27, -.487]],
    [[-.04, -.525], [.12, -.5], [.265, -.41], [.355, -.26], [.3, 0], [.14, .22], [-.06, .33], [-.26, .35], [-.45, .24], [-.54, 0], [-.5, -.285], [-.29, -.482]],
    [[-.04, -.522], [.14, -.495], [.29, -.395], [.38, -.21], [.36, .04], [.22, .25], [.02, .35], [-.2, .36], [-.38, .25], [-.485, .03], [-.47, -.26], [-.29, -.468]],
    [[0, -.522], [.18, -.5], [.335, -.4], [.43, -.19], [.41, .05], [.3, .24], [0, .36], [-.3, .24], [-.41, .05], [-.43, -.19], [-.335, -.4], [-.18, -.5]]],
  // cx cy w h, profile 0..1
  eyeN: [[-.17, .072, .192, .172, 0], [-.06, .072, .194, .172, 0], [.1, .066, .176, .17, .15], [.232, .066, .112, .165, 1], [.352, .04, .07, .14, 1], [.392, .02, .06, .12, 1], [.4, 0, .02, .1, 1]],
  eyeF: [[.17, .072, .192, .172, 0], [.222, .072, .16, .168, 0], [.3, .062, .078, .155, .3], [.37, .04, .02, .12, 1], [.4, .02, .01, .1, 1], [.4, .02, .01, .1, 1], [.4, .02, .01, .1, 1]],
  // the button nose: far wing, tip, near wing
  nose: [[.002, .205, .062, .062], [.158, .205, .062, .036], [.31, .2, .058, .01], [.362, .2, .05, .0], [.37, .16, .03, 0], [.4, .12, .01, 0], [.4, .1, .01, 0]],
  mouth: [[0, .335, .098, .098], [.112, .335, .095, .074], [.268, .325, .08, .042], [.342, .306, .074, .012], [.38, .285, .04, .016], [.4, .2, .01, .01], [.4, .2, .01, .01]],
  blN: [[-.225, .215], [-.16, .222], [.04, .215], [.185, .215], [.27, .16], [.36, .14], [.4, .1]], blF: [[.225, .215], [.262, .215], [.335, .2], [.4, .2], [.4, .2], [.4, .2], [.4, .1]],
  neck: [[0, .4], [-.04, .4], [-.07, .39], [-.1, .38], [-.03, .38], [.03, .37], [0, .36]],
};
const keyed = (T, a) => { let i = 0; while (i < YAWS.length - 2 && a > YAWS[i + 1]) i++; const u = clamp((a - YAWS[i]) / (YAWS[i + 1] - YAWS[i])); const L = (p, q) => Array.isArray(p) ? p.map((v, j) => L(v, q[j])) : lerp(p, q, u); return L(T[i], T[i + 1]); };

// ---------- the hair: locks on the skull in 3-D (x to HIS screen right at yaw 0, y down, z to us). [root, middle, tip, half width, how loose, sheen]
// fringe (five uneven teeth), temples, over the ears, crown flicks, the tuft, the nape
const LOCKS = [
  ["f", [-.28, -.34, .2], [-.315, -.25, .25], [-.315, -.13, .27], .06, .5, 1], ["f", [-.18, -.38, .24], [-.22, -.27, .31], [-.255, -.165, .325], .078, .55, 0], ["f", [-.05, -.39, .27], [-.085, -.28, .345], [-.075, -.18, .372], .078, .6, 1], ["f", [.07, -.39, .27], [.075, -.25, .345], [.03, -.085, .378], .082, .7, 0],
  ["f", [.18, -.37, .23], [.19, -.26, .31], [.205, -.165, .335], .08, .6, 1], ["f", [.28, -.34, .18], [.305, -.24, .24], [.33, -.125, .25], .064, .5, 0],
  ["s", [-.32, -.3, .06], [-.4, -.22, .06], [-.475, -.135, .04], .08, .35, 0], ["s", [.32, -.3, .06], [.4, -.22, .06], [.478, -.145, .04], .08, .35, 0],
  ["s", [-.36, -.18, .1], [-.372, -.06, .11], [-.35, .055, .1], .052, .2, 0], ["s", [.36, -.18, .1], [.372, -.06, .11], [.35, .055, .1], .052, .2, 0],
  ["s", [-.35, -.15, -.15], [-.415, -.02, -.17], [-.425, .08, -.21], .07, .2, 1], ["s", [.35, -.15, -.15], [.415, -.02, -.17], [.425, .08, -.21], .07, .2, 1],
  // the tuft and what sticks up beside it
  ["t", [-.12, -.4, -.12], [-.2, -.55, -.16], [-.085, -.69, -.2], .06, 1, 1], ["t", [-.18, -.37, -.18], [-.28, -.47, -.24], [-.4, -.44, -.28], .05, .9, 0], ["t", [-.05, -.43, -.18], [-.085, -.555, -.24], [.01, -.625, -.3], .046, 1, 0], ["t", [.17, -.4, -.05], [.3, -.465, -.08], [.425, -.505, -.1], .064, .6, 1], ["t", [-.12, -.36, -.3], [-.17, -.46, -.4], [-.15, -.57, -.45], .05, .9, 0], ["t", [.05, -.42, -.25], [.12, -.52, -.34], [.22, -.535, -.38], .046, .9, 0],
  // the back and the nape
  ["s", [-.22, -.02, -.34], [-.29, .18, -.36], [-.33, .35, -.29], .085, .15, 1], ["s", [.22, -.02, -.34], [.29, .18, -.36], [.33, .35, -.29], .085, .15, 1], ["s", [-.1, .02, -.4], [-.13, .26, -.41], [-.17, .44, -.35], .085, .15, 0], ["s", [.06, .02, -.4], [.06, .26, -.41], [.0, .45, -.35], .085, .15, 1], ["s", [.16, .0, -.38], [.18, .24, -.4], [.16, .42, -.34], .07, .15, 0],
];
// single hairs that never lie down: [root, middle, tip]
const WISPS = [[[-.1, -.44, -.12], [-.2, -.6, -.16], [-.235, -.7, -.17]], [[-.02, -.46, -.15], [.02, -.6, -.22], [.09, -.655, -.26]], [[.2, -.42, -.12], [.33, -.53, -.16], [.4, -.575, -.18]]];
// what lies round the head on a pillow (hh, flat, only with lying)
const SPREAD = [[-122, .1, .15], [-88, .13, .16], [-52, .11, .15], [-158, .08, .13], [-20, .07, .12]];

// ---------- expressions. open upper lid, low lower lid up, shut 0..1 + arc (1 laughing arc, -1 hanging, sleeping arc), bi / bo / ba brow inner / outer / arch (+ up), kn brows together, ms corners up, mo mouth open, mr round, mw width, my down, press, bite, bl blush,
// iris size, wet water on the lid, sq lids pressed (wrinkles), pf / pn cheek blown up (far / near), shake, grain, chew
const B0 = { open: .97, low: .02, shut: 0, arc: 0, bi: 0, bo: 0, ba: 0, kn: 0, ms: .2, mo: 0, mr: 0, mw: .8, my: 0, press: 0, bite: 0, bl: 1, iris: 1, wet: 0, sq: 0, pf: 0, pn: 0, shake: 0, grain: 0, chew: 0, rings: 0 };
export const ADI_EXPR = {
  calm: {},
  hiddenEyes: { open: 1.26, low: -.14, bi: .05, bo: .004, kn: .006, ms: -.35, mo: .012, mw: .5, iris: .88, bl: .8 },
  asleep: { open: .8, shut: 1, arc: -.7, bi: .02, bo: .006, ms: .05, mo: .018, mr: .7, mw: .52, bl: 1.15 },
  laugh: { open: 1, low: .24, bi: .022, bo: .02, ba: .012, ms: 1, mo: .128, mw: 1.75, my: -.03, bl: 1.35 },
  chew: { open: .9, low: .3, bi: .03, bo: .016, ms: .75, mw: .7, my: -.004, pf: .75, pn: 1, grain: 1, chew: 1, bl: 1.45 },
  worried: { open: 1.04, bi: .05, bo: -.022, kn: .008, ms: -.65, mo: .0, mw: .7, iris: .95, bl: .9 },
  frightened: { open: 1.24, low: -.12, bi: .062, bo: -.012, kn: .01, ms: -.55, mo: .085, mw: 1.02, iris: .8, bl: .7, rings: .5 },
  holdBreath: { open: 1.16, low: -.04, bi: .036, bo: .018, ms: -.1, mw: .42, press: 1, pf: .85, pn: .85, iris: .84, bl: 1.2 },
  breatheOut: { open: .55, low: .12, bi: .05, bo: -.006, ms: 0, mo: .036, mr: 1, mw: .44, bl: 1 },
  eyesOpenSuddenly: { open: 1.34, low: -.2, bi: .062, bo: .03, ba: .01, ms: -.05, mo: .022, mr: .6, mw: .42, iris: .7, bl: .7 },
  playFear: { open: 1.1, low: .02, bi: .03, bo: -.02, kn: .026, ms: -.45, mw: .74, press: .6, bite: 1, iris: .84, bl: .85, wet: .25, shake: 1, rings: .4 },
  brave: { open: .88, low: .12, bi: -.026, bo: .012, kn: .014, ms: -.12, mw: .62, press: 1, bl: 1.05 },
  sadEyesFull: { open: 1.08, low: .02, bi: .066, bo: -.02, kn: .006, ms: -.6, mw: .6, press: .3, wet: 1, bl: 1.1, iris: 1.06 },
  secretSmile: { open: .8, low: .26, bi: .024, bo: .004, ms: 1.05, mw: .82, press: .2, bl: 1.4 },
  lookAway: { open: .72, low: .1, bi: .034, bo: -.006, ms: .22, mw: .6, bl: 1.2 },
  shutTight: { open: 1, shut: 1, arc: -.12, bi: -.034, bo: .004, kn: .03, ms: -.5, mw: .62, press: 1, sq: 1, bl: 1.1 },
};
export function expression(e, def = "calm") {
  const one = (q) => { if (q == null) return { ...B0, ...ADI_EXPR[def] }; if (typeof q === "string") { if (!ADI_EXPR[q]) throw new Error(`ty-adi: no expr "${q}" (have ${Object.keys(ADI_EXPR).join(", ")})`); return { ...B0, ...ADI_EXPR[q] }; } if (q.from !== undefined) { const a = one(q.from), b = one(q.to), u = clamp(q.u ?? 0), o = {}; for (const f of Object.keys(B0)) o[f] = lerp(a[f], b[f], u); return o; } const { name, ...r } = q; return { ...B0, ...ADI_EXPR[name ?? def], ...r }; };
  return one(e);
}
export function blinkAt(t, seed = 1) { const S = 3.2, i = Math.floor(t / S); let v = 0; for (const j of [i - 1, i]) { const u = (t - (j + .1 + .75 * hash(seed * 3.1 + j * 7.7)) * S) * 30; if (u > 0 && u < 8) v = Math.max(v, u < 3 ? sm(0, 3, u) : 1 - sm(3.6, 8, u)); } return v; }

// ---------- the head
export function adiHead(o = {}) {
  const k = o.k ?? 240, t = o.t ?? 0, seed = o.seed ?? 8, X = expression(o.expr), roll = o.roll ?? 0, pitch = o.pitch ?? 0, blink = clamp(o.blink === "auto" ? blinkAt(t, seed) : (o.blink ?? 0));
  const sh = X.shake * .0055 * k, ox = o.x + sh * (Math.sin(t * 61) * .7 + Math.sin(t * 43 + 1) * .5), oy = o.y + sh * .6 * Math.sin(t * 53 + 2);
  let yaw = (((o.yaw ?? 12) % 360) + 540) % 360 - 180; const s = yaw < 0 ? -1 : 1, a = Math.abs(yaw), cr = Math.cos(roll * D), sr = Math.sin(roll * D), sp = Math.sin(pitch * D), front = Math.cos(a * D), ca = Math.cos(a * D), sa = Math.sin(a * D);
  const P = ([x, y, c], z = 0) => { const yy = y * (1 - .1 * sp * sp) + sp * z * .9, xx = x * s, q = [ox + (xx * cr - yy * sr) * k, oy + (xx * sr + yy * cr) * k]; if (c) q.push(1); return q; };
  const V = ([x, y, z]) => ({ p: P([x * s * ca + z * sa, y], z * ca - x * s * sa), d: z * ca - x * s * sa });   // skull -> screen; x keeps HIS side while he turns either way
  const zf = ([, y]) => .38 * Math.sqrt(Math.max(.05, 1 - (y / .75) ** 2)) * (.4 + .6 * Math.max(0, front)) + .03, Pf = (p) => P(p, zf(p));
  const g = (n) => keyed(K[n], a), lw = LW(k), li = Math.max(2, lw * .55), at = {}, rim = o.rim, rw = Math.max(4, .017 * k);
  // the tuft and the fringe trail the head: how far the head was behind itself (hh), softly limited
  let lagX = 0, lagY = 0; if (o.past) { const f = follow((q) => { const p = o.past(q); return [p.x / k + (p.yaw ?? yaw) * .0045 + (p.roll ?? roll) * -.008, p.y / k]; }, t, { hz: 2, damp: .32 }), n0 = o.past(t); lagX = .075 * Math.tanh((f[0] - (n0.x / k + (n0.yaw ?? yaw) * .0045 + (n0.roll ?? roll) * -.008)) / .11); lagY = .06 * Math.tanh((f[1] - n0.y / k) / .1); }
  const HC = mix(M.hair, E.ink, .5), lie = o.lying ? 1 : 0, grav = lie ? [Math.sign(roll || s) * .05 * cr, .0] : [0, 0], idle = .005 * Math.sin(t * 1.7 + seed);
  // ---- hair ----
  const locks = LOCKS.map(([kind, r, m, tp, w, loose, sheen], i) => {
    const R = V(r), Mi = V(m), T = V(tp), mv = (q, u) => [q[0] + (lagX * u + idle * loose * u) * k + (kind === "f" ? grav[0] * u * k * s : 0), q[1] + lagY * u * k], m2 = mv(Mi.p, loose * .4), t2 = mv(T.p, loose), dx = t2[0] - R.p[0], dy = t2[1] - R.p[1], l = Math.hypot(dx, dy) || 1, n = [-dy / l, dx / l], fl = clamp(l / (Math.hypot(tp[0] - r[0], tp[1] - r[1], tp[2] - r[2]) * k * .55)), W = w * k * (.72 + .28 * fl);
    const L = [[R.p[0] - n[0] * W, R.p[1] - n[1] * W], [m2[0] - n[0] * W * .74, m2[1] - n[1] * W * .74], [t2[0], t2[1], 1], [m2[0] + n[0] * W * .56, m2[1] + n[1] * W * .56], [R.p[0] + n[0] * W, R.p[1] + n[1] * W]];
    return { kind, d: Mi.d, L, path: path([[...L[0], 1], ...L.slice(1, 4), [...L[4], 1]]), R: R.p, m: m2, T: t2, W, sheen, i };
  });
  const cap = g("cap").map((p, i) => P(p, i > 3 && i < 9 ? -.16 : -.04)), capD = path(cap), spread = lie ? SPREAD.map(([an, l, w], i) => { const q = (an + (i % 2 ? 4 : -3)) * D, b = [Math.cos(q) * .4, Math.sin(q) * .42 - .06], e = [Math.cos(q + .16) * (.44 + l), Math.sin(q + .16) * (.44 + l) - .05], n = [-Math.sin(q) * w, Math.cos(q) * w]; return path([P([b[0] - n[0], b[1] - n[1], 1]), P([(b[0] + e[0]) / 2 - n[0] * .6, (b[1] + e[1]) / 2 - n[1] * .6]), P([e[0], e[1], 1]), P([(b[0] + e[0]) / 2 + n[0] * .7, (b[1] + e[1]) / 2 + n[1] * .7]), P([b[0] + n[0], b[1] + n[1], 1])]); }) : [];
  // one union of forms: ink under all, then all the black, then sheen; the rim only along the outer edge of the whole head of hair
  const mass = (ds, inside = "", rm = null, bare = false) => { if (!ds.length) return ""; const id = uid("h"), use = ds.map((_, i) => `<use href="#${id}_${i}"/>`).join(""); return `<defs>${ds.map((d, i) => `<path id="${id}_${i}" d="${d}"/>`).join("")}</defs>${bare ? "" : `<g fill="${E.ink}" stroke="${E.ink}" stroke-width="${R1(lw * 1.5)}" stroke-linejoin="round">${use}</g>`}<g fill="${HC}">${use}</g>` + (inside || rm ? `<clipPath id="${id}c">${use}</clipPath><g clip-path="url(#${id}c)">${inside}${rm ? `<mask id="${id}m" maskUnits="userSpaceOnUse" x="${R1(ox - k)}" y="${R1(oy - k)}" width="${R1(2 * k)}" height="${R1(2 * k)}"><rect x="${R1(ox - k)}" y="${R1(oy - k)}" width="${R1(2 * k)}" height="${R1(2 * k)}" fill="#fff"/><g fill="#000" transform="translate(${R1(-(rm.side ?? 1) * rw * 1.1)} ${R1(rw * .8)})">${use}</g></mask><g mask="url(#${id}m)" fill="${rm.col ?? E.moonRim}" opacity="${rm.a ?? .9}">${use}</g>` : ""}</g>` : ""); };
  const shine = (q) => q.sheen ? stroke([[lerp(q.R[0], q.m[0], .35), lerp(q.R[1], q.m[1], .35)], q.m, [lerp(q.m[0], q.T[0], .55), lerp(q.m[1], q.T[1], .55)]], q.W * .16, M.sheen, .55) : "";
  // light over the crown: bands that lie on the skull (3-D), broken by hand
  let bands = ""; for (const [th, y0, y1, w, op] of [[-48, -.42, -.2, .022, .55], [-34, -.46, -.28, .011, .5], [22, -.46, -.27, .026, .6], [38, -.42, -.2, .011, .5], [100, -.42, -.02, .032, .7], [-100, -.42, -.04, .032, .7], [140, -.43, .02, .022, .7], [-150, -.42, .04, .03, .7], [178, -.44, .06, .016, .6]]) {
    const L = [], W = []; for (let j = 0; j <= 6; j++) { const y = lerp(y0, y1, j / 6), r = Math.sqrt(Math.max(.02, 1 - ((y + .06) / .47) ** 2)), q = V([Math.sin(th * D) * r * .42, y, Math.cos(th * D) * r * .45 - .03]); L.push(q.p); W.push(w * k * clamp(q.d * 6 + .1) * Math.sin(Math.PI * clamp((j + .7) / 7.4))); }
    if (Math.max(...W) > .004 * k) bands += brush(L, W, M.sheen, op);
  }
  const isF = (q) => q.kind === "f" ? a < 118 : q.kind === "s" ? q.d > .02 : false, backL = locks.filter((q) => !isF(q)), frontL = a > 104 ? [] : locks.filter(isF), sideOver = a > 104 ? locks.filter((q) => q.d > .02 && q.kind !== "f") : [];
  const wisps = WISPS.map((L) => { const q = L.map((p, i) => { const v = V(p).p; return [v[0] + (lagX * i * .55 + idle * i) * k, v[1] + lagY * i * .5 * k]; }); return brush(sample(q, 4), [1, 1, 1, .9, .8, .65, .5, .35, .2].map((v) => v * Math.max(2, .013 * k)), HC); }).join("");
  const capArt = wisps + mass([...spread, ...backL.map((q) => q.path), capD], bands + backL.filter((q) => q.d > 0 || q.kind === "t").map(shine).join(""), rim);
  // the hairline is closed: a band on the skull from temple to temple, so no skin shows over the roots
  const arc = (y, y1) => Array.from({ length: 9 }, (_, j) => { const th = (-78 + j * 19.5) * D, yy = y + (y1 - y) * Math.abs(Math.sin(th)) ** 3; return V([Math.sin(th) * .345, yy, Math.cos(th) * (yy < -.35 ? .26 : .315)]); }), A0 = arc(-.435, -.34), A1 = arc(-.262, -.2), vis = (q) => q.d > -.12, bandD = a > 104 ? "" : path([...A0.filter(vis).map((q) => q.p), ...A1.filter(vis).reverse().map((q) => q.p)]);
  // ---- skin ----
  const sk = g("skin").map((p) => [...p]), talk = clamp(o.talk ?? 0), chew = X.chew * (.5 + .5 * Math.sin(t * 9.4)), jaw = talk * .014 + X.mo * .12 + chew * .012; for (const [i, w] of [[8, .2], [9, .5], [10, .95], [11, 1], [12, .8], [13, .35]]) sk[i][1] += jaw * w;
  const pf = X.pf * (1 + .12 * X.chew * Math.sin(t * 9.4 + 1)), pn = X.pn * (1 + .12 * X.chew * Math.sin(t * 9.4)); for (const [i, w] of [[6, .3 * sm(70, 40, a)], [7, .95], [8, 1.15], [9, .6]]) { sk[i][0] += .042 * w * pf * (a > 70 ? .5 : 1); } for (const [i, w] of [[13, 1], [14, .7], [12, .35]]) sk[i][0] -= .046 * w * pn;
  const zs = [.34, .32, .24, .16, .14, .13, .15, .17, .18, .2, .25, .28, .22, .12, .02, .06, .18, .28], S = sk.map((p, i) => P(p, zs[i] * (a > 100 ? .55 : 1)));
  const show = a < 172, skD = path(S), body = path([[...S[3], 1], ...S.slice(4, 14), [...S[14], 1]], false), id = uid("f");
  // the fringe melts into the cap: its ink stays only where it hangs over the skin
  const hid = uid("k"), box = `M${R1(ox - k)} ${R1(oy - k)}h${R1(2 * k)}v${R1(2 * k)}h${R1(-2 * k)}Z`, fringe = frontL.length ? mass([...frontL.map((q) => q.path), bandD]) + `<clipPath id="${hid}"><path d="${capD}"/></clipPath><path clip-path="url(#${hid})" fill-rule="evenodd" fill="${HC}" d="${box}${skD}"/><path d="${bandD}" fill="${HC}"/><g clip-path="url(#${hid})">${bands}</g>` + frontL.map(shine).join("") : "";
  // ---- ears: round leaves that stand out from the skull ----
  const ear = (sd) => {   // sd -1 near (while s > 0), 1 far
    const near = sd < 0, wx = sd * .9 * ca - .5 * sa, fx = near ? Math.min(wx, -lerp(.9, .62, sm(50, 90, a)) * (1 - sm(95, 150, a) * .0)) : Math.max(wx, .12 * (1 - sm(28, 48, a))); if (!near && a > 50 && a < 128) return null;
    const rx = sd * .318 * ca - (-.02) * sa - (near ? sm(40, 85, a) * .035 : 0) + (a > 90 ? 0 : 0), r0 = [rx, .145], n0 = near ? .82 * ca + .57 * sa : .82 * ca - .57 * sa, inner = sm(-.1, .25, n0), Q = (u, v) => P([r0[0] + (near ? fx : wx === fx ? wx : fx) * u * .192 + (near ? sm(40, 85, a) * .05 * (1 - u) : 0), r0[1] + v * .142 - u * .022], -.02 - u * .06);
    const ru = near ? lerp(.02, -.18, sm(38, 62, a)) : -.18, L = [Q(ru, -.62 - .1 * (.18 + ru)), Q(.12, -.88), Q(.5, -1.04), Q(.86, -.78), Q(1.02, -.2), Q(.92, .36), Q(.6, .82), Q(.18, 1.0), Q(ru + .02, .82 + .3 * (.18 + ru))], d = path(L), open = path([[...L[0], 1], ...L.slice(1, 8), [...L[8], 1]], false); if (near) at.ear = Q(.5, 0);
    const shell = [Q(.12, -.4), Q(.42, -.68), Q(.74, -.5), Q(.82, -.05), Q(.66, .4), Q(.36, .66), Q(.26, .3), Q(.1, .1)];
    return fillP(d, M.skin) + clipped(d, (inner > .05 ? fillP(path(shell), M.skinS, .8 * inner) + stroke([Q(.1, -.36), Q(.42, -.66), Q(.74, -.48), Q(.82, -.04), Q(.7, .3)], .017 * k, mix(M.skinS, E.ink, .45), inner) + stroke([Q(.42, -.1), Q(.24, .04), Q(.3, .3), Q(.42, .4)], .018 * k, mix(M.skinS, E.ink, .4), inner) + stroke([Q(.9, -.5), Q(.95, -.1), Q(.86, .32)], .02 * k, M.skinL, .75 * inner) : fillP(path([Q(-.2, -.7), Q(.4, -.8), Q(.5, 0), Q(.4, .8), Q(-.2, .9)]), M.skinS, .55)) + rimIn(L, rim && (rim.side ?? 1) === sd * s ? rim : null, rw)) + inkP(open, lw);
  };
  const earN = ear(-1) ?? "", earF = ear(1) ?? "";
  at.ear ??= P(g("skin")[14], 0);
  // ---- face ----
  let f = "", fe = "", brows = ""; const eyeAt = {};
  if (show) {
    let i = ""; const w0 = .55 + .45 * sm(0, 25, a);
    // the shadow side: one cut shape from the near temple over the cheek to the chin; a soft-edged second tone, the light on the far cheek
    const j = [11, 12, 13, 14, 15].map((q) => sk[q]); i += fillP(path([...j.map((p) => P([p[0] - .03, p[1] + .02], .1)), ...[...j].reverse().map(([x, y], q) => P([x + [.02, .05, .085, .08, -.03][q] * w0, y - [-.01, .0, .045, .05, .012][q] * w0], .1))]), M.skinS, .55);
    if (a < 110) i += fillP(path([[-.6, -.6], [.6, -.6], [.6, -.12], [.33, -.02], [.25, -.075], [.12, -.03], [.05, .02], [-.05, -.08], [-.17, -.03], [-.28, -.04], [-.6, .1]].map(([x, y]) => { const q = V([x * .95, y, .4]); return q.p; })), M.skinS, .42);   // what the fringe throws on the forehead
    for (const n of ["blN", "blF"]) { const p = g(n), sq = n === "blF" ? lerp(1, .4, sm(0, 60, a)) : lerp(1, .8, sm(60, 100, a)), [x, y] = Pf(p), pp = n === "blF" ? pf : pn; i += fillP(path(blob(0, 0, .082 * k * sq * (1 + .15 * pp), .06 * k * (1 + .2 * pp), seed + 4, .05, 9).map(([u, v]) => [x + u * cr - v * sr, y + u * sr + v * cr])), M.blush, .36 * Math.min(1.4, X.bl)); if (pp > .2 && a < 80) i += stroke([[.07 * sq, -.05], [.085 * sq, 0], [.06 * sq, .05]].map(([u, v]) => Pf([p[0] + (n === "blF" ? -u : u), p[1] + v + .02])), .012 * k, mix(M.skinS, E.ink, .3), pp * .7); }
    if (rim) { const L = (rim.side ?? 1) * s > 0 ? [2, 3, 4, 5, 6, 7, 8, 9, 10] : [15, 14, 13, 12, 11]; i += stroke(L.map((q) => S[q]), rw * 1.9, rim.col ?? E.moonRim, rim.a ?? .9); }
    f = `<clipPath id="${id}"><path d="${skD}"/></clipPath>` + fillP(skD, M.skin) + `<g clip-path="url(#${id})">${i}</g>`;
    for (const [n, side] of [["eyeN", -1], ["eyeF", 1]]) { const e = g(n); eyeAt[n] = Pf(e); if (n === "eyeN" ? a < 150 : a < 72) fe += eye(e, side, X, { Pf, k, blink, look: [clamp((o.look?.[0] ?? 0) * s, -1, 1), clamp(o.look?.[1] ?? 0, -1, 1)], a, lw }); }
    if (a < 112) fe += nose(g("nose"), Pf, k, a, X, clamp((o.grain ?? 0) + X.grain), seed);
    if (a < 135) fe += mouth(g("mouth"), X, talk, Pf, k, lw, a, chew);
    fe = `<g clip-path="url(#${id})">${fe}</g>`;
    for (const [n, side] of [["eyeN", -1], ["eyeF", 1]]) if (n === "eyeN" ? a < 150 : a < 66) brows += brow(g(n), side, X, Pf, k, blink);
    if (a > 45) brows = `<g clip-path="url(#${id})">${brows}</g>`;
  }
  const w1 = lw * (1 - .5 * sm(150, 172, a)), contour = show ? inkP(body, w1) : "";
  at.crown = P(g("cap")[0]); at.chin = S[11]; at.mouth = Pf(g("mouth")); at.neckTop = P(g("neck"), -.05); at.cheek = Pf(g("blN"));
  at.eyeL = (s > 0 ? eyeAt.eyeN : eyeAt.eyeF) ?? at.crown; at.eyeR = (s > 0 ? eyeAt.eyeF : eyeAt.eyeN) ?? at.crown;
  logHead({ owner: o.owner ?? "adi", head: [o.x, o.y], rot: roll, headH: k, headW: .84 * k, jaw: at.neckTop, neckTop: at.neckTop, neckBase: P([g("neck")[0], g("neck")[1] + .3], -.05), k: 1, view: a < 60 ? "front" : a < 110 ? "side" : "back", hidden: true });
  const face = f + contour + fe;
  const art = a <= 104 ? capArt + earF + (a < 38 ? earN + face : face) + brows + fringe + (a < 38 ? "" : earN) : a < 146 ? earF + face + brows + capArt + mass(sideOver.map((q) => q.path), sideOver.map(shine).join(""), null, true) + earN : earF + earN + face + brows + capArt + mass(sideOver.map((q) => q.path), sideOver.map(shine).join(""), null, true);
  return { back: "", front: art, at };
}

function eye(e, side, X, q) {
  const [cx, cy, w, h, pr] = e, { Pf, k } = q, B = Math.max(q.blink, X.shut), op = X.open, up = h * .47 * op + h * .03, lo = h * .45 * (1 - X.low), arc = lerp(-.45, X.arc, clamp(X.shut * 1.2));
  const c = (u, v) => [cx + side * u * w, cy + v];
  const U = pr > .5 ? [[-.5, -.25], [-.4, -.78], [-.12, -1], [.18, -.86], [.4, -.42], [.5, .02]] : [[-.5, .02], [-.405, -.6], [-.14, -.98], [.17, -.99], [.42, -.6], [.5, -.02]], L = pr > .5 ? [[.5, .02], [.3, .58], [0, .95], [-.3, .92], [-.48, .5], [-.5, -.25]] : [[.5, -.02], [.4, .56], [.15, .97], [-.16, .96], [-.4, .54], [-.5, .02]];
  const shut = (u) => h * (.2 - arc * .34 * (1 - 4.1 * u * u)) - X.sq * h * .1, Up = U.map(([u, v]) => c(u, lerp(v * up, shut(u), B))), Lo = L.map(([u, v]) => c(u, lerp(v < 0 ? v * up : v * lo, shut(u), B)));
  const pts = [...Up, ...Lo.slice(1, -1)].map(Pf); if (B > .25 || X.open < .8) { pts[0][2] = 1; pts[5][2] = 1; } const D0 = path(pts); let s = "";
  if (q.a > 126) return stroke([Up[1], Up[3], Up[4], [Up[5][0] + .02, Up[5][1]]].map(Pf), .026 * k);
  if (B < .93) {
    let i = fillP(D0, E.white); const ir = .065 * X.iris * Math.min(1, w / .15 + .25), sq = lerp(1, .62, pr), ix = cx + q.look[0] * (w * .5 - ir * .75 * sq) * .9, iy = cy + h * .02 + q.look[1] * h * .27;
    const el = (x, y, rx, ry, sd, col, op1 = 1) => { const p = Pf([x, y]); return fillP(path(blob(p[0], p[1], rx * k, ry * k, sd, .02, 10)), col, op1); };
    i += el(ix, iy, ir * sq, ir * 1.04, 3, E.ink) + el(ix, iy + ir * .3, ir * .74 * sq, ir * .58, 5, E.iris) + el(ix, iy - ir * .06, ir * .56 * sq, ir * .62, 7, E.black);
    i += fillP(path([...Up.map(Pf), ...[...Up].reverse().map(([x, y]) => Pf([x, y + h * .11]))]), mix(M.skinS, E.white, .35), .6);   // the lid's shade
    i += el(ix - ir * .3 * sq, iy - ir * .36, ir * .3 * sq, ir * .33, 4, E.glint) + el(ix + ir * .34 * sq, iy + ir * .42, ir * .13 * sq, ir * .14, 2, E.white);
    if (X.wet > .05) { const wl = Lo.map(([x, y], n) => [x, y - h * .17 * X.wet * Math.sin(Math.PI * n / 5)]); i += fillP(path([...Lo.map(Pf), ...[...wl].reverse().map(Pf)]), "#d8ecf4", .92) + stroke(wl.slice(1, 5).map(Pf), .009 * k * X.wet, "#ffffff") + el(ix + ir * .75 * sq, iy + ir * .8, ir * .2 * X.wet, ir * .14 * X.wet, 9, "#ffffff"); }
    s += clipped(D0, i);
  }
  if (B < .97) s += stroke(Lo.map(Pf), .014 * k);
  s += brush(Up.map(Pf), (pr > .5 ? [.012, .024, .028, .027, .022, .012] : [.01, .021, .027, .029, .026, .016]).map((v) => v * k * (1 + .25 * X.sq)));
  if (pr <= .5 && B > .4) for (const [u, dx, dy] of X.sq > .5 ? [] : [[.44, .05, .008]]) { const p = c(u, shut(u)); s += stroke([p, [p[0] + side * dx * .6, p[1] + dy * .4 + .004], [p[0] + side * dx, p[1] + dy]].map(Pf), .016 * k * B); }
  if (X.sq > .1) { const c0 = shut(.5), ln = (P0, w2) => stroke(P0.map(([u, v]) => Pf(c(u, v))), w2 * k * X.sq, mix(M.skinS, E.ink, .55)); s += ln([[.5, c0], [.62, c0 - .026], [.7, c0 - .038]], .017) + ln([[.5, c0 + .004], [.64, c0 + .014], [.72, c0 + .03]], .015) + ln([[-.32, c0 + .036], [-.02, c0 + .05], [.28, c0 + .044]], .011) + ln([[-.5, c0 - .02], [-.55, c0 - .042], [-.52, c0 - .068]], .012); }
  if (X.open > .7 && B < .5 && pr < .6) s += stroke(U.slice(1, 5).map(([u, v]) => Pf(c(u * .96, v * up - .024))), .008 * k, M.skinS, .9);
  if (X.rings > .05 || X.open > 1.15) s += stroke([[-.3, .13], [.02, .15], [.3, .128]].map(([u, v]) => Pf(c(u, v * (1 + .1 * (1 - X.low))))), .01 * k, M.skinS, .85);
  return s;
}
function brow(e, side, X, Pf, k, B) {
  const [cx, cy, w] = e, f = w / .192, p = (x, y, l) => Pf([cx + side * x * f, cy + y - l - Math.max(0, X.open - 1) * .045 + Math.max(B, X.shut) * .012]), kn = X.kn;
  const L = [p(.11, -.108, X.bo), p(.05, -.143, X.bo * .6 + X.bi * .2 + X.ba), p(-.03, -.146, X.bi * .6 + X.bo * .2 + X.ba), p(-.088 - kn, -.128, X.bi)];
  return brush(L, [.006, .023, .031, .021].map((v) => v * k), M.hairS) + (kn > .012 && f > .7 ? stroke([p(-.112 - kn, -.135, X.bi * .8), p(-.12 - kn, -.115, X.bi * .8), p(-.114 - kn, -.095, X.bi * .8)], .011 * k * clamp(kn / .025), mix(M.skinS, E.ink, .4)) : "");
}
function nose(m, Pf, k, a, X, grain, seed) {
  const [x, y, wn, wf] = m, c = mix(M.skinS, E.ink, .66), ln = (L, w) => stroke(L.map(Pf), w * k, c), pr = sm(62, 84, a); let s = "";
  s += fillP(path([[x - wn * .7, y + .006], [x, y + .012], [x + wf * .8, y + .006], [x + wf * .3, y + .03], [x - wn * .3, y + .03]].map(Pf)), M.skinS, .6 * (1 - pr));
  s += ln([[x - wn * .82, y - .032], [x - wn * 1.02, y - .008], [x - wn * .82, y + .014], [x - wn * .5, y + .008]], .015);   // near wing
  if (wf > .012) s += ln([[x + wf * .82, y - .032], [x + wf * 1.02, y - .008], [x + wf * .82, y + .014], [x + wf * .5, y + .008]], .015 * clamp(wf / .04));
  if (a < 70) s += ln([[x - wn * .34, y + .014], [x + (wf - wn) * .2, y + .024], [x + wf * .36, y + .014]], .013);
  s += stroke([[x - .012 + .03 * sm(0, 40, a), y - .045], [x + .004 + .03 * sm(0, 40, a), y - .055], [x + .02 + .03 * sm(0, 40, a), y - .046]].map(Pf), .013 * k, M.skinL, .9);
  if (grain > .02) { const g = Pf([x + lerp(.012, .03, sm(0, 85, a)), y - .03]), r = .021 * k * grain, d = path([[-1.5, .2], [-.5, -.75], [.9, -.7], [1.45, .1], [.5, .8], [-.8, .85]].map(([u, v]) => [g[0] + (u * .92 - v * .38) * r, g[1] + (u * .38 + v * .92) * r * .8])); s += fillP(d, M.rice) + line(d, Math.max(1.6, .007 * k), mix(M.riceD, E.ink, .6)); }
  return s;
}
function mouth(m, X, talk, Pf, k, lw, a, chew) {
  const [cx, cy, wn, wf] = m, rd = clamp(X.mr + sm(.55, .95, talk) * .55 * (1 - sm(.0, .12, X.mo))), mo = Math.max(X.mo * (1 - .35 * talk), 0) + talk * (.058 + .35 * X.mo), wide = X.mw * (1 - talk * .2 * (1 - Math.min(1, X.mo * 3))) * (1 - .12 * chew), N = 9, up = [], lo = [], bow = X.ms * lerp(.027, .036, clamp((X.mw - .8) / .5)) * (1 - .55 * sm(.05, .13, mo)), smile = clamp(X.ms - .4), share = lerp(.34 + .16 * rd, .08, smile), sad = clamp(-X.ms - .3), my = cy + X.my + chew * .008;
  for (let i = 0; i < N; i++) { const u = i / (N - 1) * 2 - 1, x = cx + (u < 0 ? u * wn : u * wf) * wide, ac = 1 - u * u, y = my + bow * (ac * 2 - 1), po = lerp(lerp(.62, .5, rd), .36, sad), b = Math.pow(Math.max(0, ac), po) * mo; up.push([x, y - b * share]); lo.push([x, y + Math.pow(Math.max(0, ac), lerp(po, .5, smile)) * mo * (1 - share)]); }
  const inkc = mix("#5a2428", E.ink, .55);
  if (mo > .008) {
    const L = [...up, ...lo.slice(1, -1).reverse()].map(Pf); if (rd < .6) { L[0][2] = 1; L[N - 1][2] = 1; } const d = path(L); let s = fillP(d, mix("#5a2428", E.ink, .35)), i = "";
    if (mo > .03) { const c = Pf([cx, my + mo * (1 - share) * 1.02 + bow * .4]); i = fillP(path(blob(c[0], c[1], (wn + wf) * .34 * wide * k, mo * .36 * k, 4, .05)), "#b4584e"); }
    if (mo > .045 && rd < .75) { const th = Math.min(.05, mo * .34), T = up.map(([x, y]) => [x, y + th]), at = (A, u) => { const q = (u + 1) / 2 * (N - 1), j = Math.min(N - 2, Math.floor(q)); return [lerp(A[j][0], A[j + 1][0], q - j), lerp(A[j][1], A[j + 1][1], q - j)]; };   // two pieces of teeth, the gap where the front tooth was
      const row = (u0, u1) => { const m2 = (u0 + u1) / 2, q = path([[...Pf(at(up, u0)), 1], Pf(at(up, m2)), [...Pf(at(up, u1)), 1], [...Pf(at(T, u1)), 1], Pf(at(T, m2)), [...Pf(at(T, u0)), 1]]); return fillP(q, "#fdf6e6") + line(q, .008 * k, inkc); };
      i += row(-.78, -.06) + row(.24, .8) + stroke([at(up, -.42), at(T, -.42)].map(Pf), .006 * k, "#c9b8a4") ; }
    return s + clipped(d, i) + line(d, lw * .72, inkc) + (X.ms > .7 ? corners(cx, my - bow, wn * wide, wf * wide, Pf, k) : "") + stroke([[-.3, .034], [0, .042], [.3, .034]].map(([u, v]) => Pf([cx + u * (u < 0 ? wn : wf), my + mo * (1 - share) + bow + v])), .012 * k, M.skinS, .85);
  }
  const th = .022 * k * (1 - .1 * X.press); let s = brush(up.map(Pf), [.25, .62, .85, 1, 1, 1, .85, .62, .25].map((v) => v * th), inkc);
  if (X.bite > .3) { const b = [[-.1, .0], [.14, .0], [.13, .021], [-.09, .021]].map(([x, y]) => Pf([cx + x * (x < 0 ? wn : wf) * 3 * wide, my + bow + y])); const d = path(b.map((p) => [...p, 1])); s += fillP(d, "#fdf6e6", X.bite) + line(d, .007 * k, inkc); }
  s += stroke([[-.34, .046], [0, .056], [.34, .046]].map(([u, v]) => Pf([cx + u * (u < 0 ? wn : wf) * wide, my + Math.max(0, bow) + v])), .013 * k, M.skinS, .85);
  if (X.press > .4) for (const [d2, w] of [[-1, wn], [1, wf]]) if (w > .03) s += stroke([[cx + d2 * (w * wide + .008), my - bow - .02], [cx + d2 * (w * wide + .018), my - bow], [cx + d2 * (w * wide + .008), my - bow + .02]].map(Pf), .011 * k * X.press, mix(M.skinS, E.ink, .35));
  return s + (X.ms > .7 ? corners(cx, my - bow, wn * wide, wf * wide, Pf, k) : "");
}
const corners = (cx, y, wn, wf, Pf, k) => [[-1, wn], [1, wf]].map(([d, w]) => w < .03 ? "" : stroke([[cx + d * (w + .004), y - .022], [cx + d * (w + .016), y + .002], [cx + d * (w + .006), y + .022]].map(Pf), .012 * k, mix(M.skinS, E.ink, .35))).join("");
