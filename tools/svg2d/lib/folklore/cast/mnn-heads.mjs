// Manananggal: THE TWO FACES (mateoHead, nanayHead). Typed off key-I1 / I7 / I8; the engine (outlines at six yaws, features on a turning head) is the way of re-heads.mjs. D3, 22 Dec 2026.
// ============================== USAGE ==============================
//   import { mateoHead, nanayHead, blinkAt, MATEO_EXPR, NANAY_EXPR } from "./folklore/cast/mnn-heads.mjs";      MN.resetIds() + MN.mood(..) first, once per frame
//   const h = mateoHead({ x, y, k, yaw: 35, pitch: 0, roll: 0, expr: "tender", look: [lx, ly], talk: 0..1, blink: blinkAt(t, 2), t, seed })   -> { back, front, at }
//   draw: h.back, body.back, body.front (its neck), h.front, body.hands.   With a body: mateoHead({ ...body.at.headAt, expr, look, ... })
//   x, y = head centre (px); k = px per hh (crown to chin); yaw + = faces screen right (0 front, 35 three-quarter, 85 profile, 180 from behind; minus = the other side; every angle between is drawn),
//   pitch + = looks down (-25..35), roll + = tips clockwise. look -1..1 in SCREEN directions (x right, y down); it adds to the look an expression has of its own.
//   expr: a name | { from, to, u } (a blend, always use it for a change) | { name, ...overrides } (fields: B0)
//     MATEO_EXPR  calm tender crying shock afraid lost torn breathless lie stunned shut plead sure love shakeNo kiss
//     NANAY_EXPR  calm shout urgent search puzzled broken stern shut knows tenderCry beg blind hope joy smileStays
//   talk opens the mouth of every expression: .3 slit, .6 oval, 1 wide. blink works on every expression (not on eyes that are shut).
//   shake 0..1 = one head shake "no" (0 and 1 = rest; plan 24-30 f).   up 0..1 (nanay, smileStays, shot 34): her eyes go slowly up, the smile stays.
//   tears 0..1: a drop wells (0-.2) and runs down the cheek (1 = at the jaw).   wet: true = the tracks of old tears + a wet lower lid.
//   greySkin 0..1 (mateo): Tala's skin creeps up the neck to the jaw (.5 = under the chin, 1 = the jaw and the ear lobe).
//   light: -1 | 1 = the lamp / sun stands screen left / right: a hand-cut shadow on the other half of the face and a light side (key-I8). Left out = only the shadow under the hair and the near jaw.
//   rim: { side: -1 | 1, col, a } one hand-cut light edge on the hair.   past: (t) => ({ x, y, roll }) the same head earlier: loose hair lags behind it.
//   at = { crown, chin, mouth, eyeL, eyeR (screen left / right), ear (the near one), neckTop, nape } screen px
//   KEY POSES  I1: mateo yaw 64 pitch 8 roll 26 "tender" look [.3, 1] | I7: mateo yaw -80 pitch -10 "love" greySkin .6 | I8: nanay yaw 34 pitch -14 roll 10
//   Cost at k 300: Mateo 22 KB, Nanay 24 KB.
// ===================================================================
import * as MN from "../../legend-mnn-look.mjs";
import { logHead } from "../../limbs.mjs";
import { curve, brush } from "./kun-heads.mjs";
export { blinkAt } from "./kun-heads.mjs";
const { M, E, lerp, clamp, mix, uid } = MN;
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
const JCAP = [
  sym([[0, -.5], [.15, -.487], [.29, -.42], [.375, -.295], [.408, -.15], [.392, -.03], [.335, .08], [0, .12]], 14),
  [[.04, -.515], [.2, -.475], [.33, -.38], [.405, -.25], [.425, -.11], [.392, 0], [.335, .085], [0, .2], [-.28, .28], [-.41, .19], [-.505, .06], [-.52, -.14], [-.43, -.35], [-.22, -.478]],
  [[.04, -.512], [.2, -.475], [.33, -.39], [.4, -.27], [.398, -.15], [.345, -.05], [.25, .03], [0, .2], [-.25, .28], [-.41, .2], [-.525, .08], [-.545, -.13], [-.45, -.35], [-.23, -.478]],
  [[.05, -.505], [.21, -.475], [.33, -.405], [.39, -.32], [.36, -.23], [.27, -.13], [.17, 0], [0, .2], [-.22, .3], [-.4, .22], [-.535, .1], [-.558, -.12], [-.46, -.35], [-.24, -.475]],
  [[0, -.505], [.17, -.48], [.32, -.39], [.405, -.25], [.425, -.08], [.4, .06], [.3, .2], [.05, .41], [-.2, .41], [-.39, .28], [-.505, .1], [-.52, -.12], [-.43, -.33], [-.22, -.47]],
  sym([[0, -.5], [.15, -.487], [.3, -.415], [.395, -.285], [.428, -.12], [.41, .04], [.32, .22], [0, .4]], 14)];
const TOP = [[.37, -.12, -.06], [.31, -.3, 0], [.16, -.425, .1], [0, -.45, .13], [-.16, -.425, .1], [-.31, -.3, 0], [-.37, -.12, -.06]];
const JLINE = [[-.312, .1, -.04, 1], [-.29, -.02, .05], [-.262, -.075, .13], [-.225, -.15, .21], [-.17, -.245, .27], [-.105, -.315, .3, 1], [-.03, -.265, .335], [.05, -.24, .345], [.13, -.22, .32], [.21, -.175, .26], [.262, -.115, .18], [.294, -.04, .07], [.314, .09, -.04, 1], ...TOP];
const JLOCKS = [[.066, [-.27, -.2, .12], [-.292, -.05, .04], [-.3, .135, -.02]], [.058, [-.2, -.24, .22], [-.262, -.09, .13], [-.262, .045, .125]], [.046, [-.13, -.3, .28], [-.212, -.17, .22], [-.236, -.05, .19]],
  [.064, [.0, -.31, .33], [.04, -.16, .36], [-.022, .035, .375]], [.046, [.1, -.3, .32], [.128, -.18, .34], [.112, -.05, .345]], [.05, [.17, -.28, .28], [.226, -.18, .25], [.236, -.07, .22]], [.056, [.21, -.24, .2], [.278, -.11, .13], [.296, .035, .08]]];
const JSHEEN = [[.026, [-128, 34], [-108, 56], [-62, 68], [-18, 60]], [.018, [-112, 22], [-92, 40], [-62, 50], [-30, 44]], [.02, [-104, 6], [-88, 22], [-70, 32], [-52, 32]], [.026, [-40, 82], [16, 76], [40, 58], [50, 34]], [.016, [4, 64], [28, 56], [42, 42], [49, 24]], [.022, [64, 74], [78, 54], [84, 32], [85, 8]], [.026, [104, 66], [114, 44], [117, 20], [114, -4]], [.026, [-124, 70], [-140, 46], [-146, 20], [-143, -4]], [.018, [-156, 72], [-170, 48], [-175, 20], [-174, 0]], [.024, [156, 70], [148, 46], [147, 18], [149, -2]]];
const keyed = (T, a) => { let i = 0; while (i < YAWS.length - 2 && a > YAWS[i + 1]) i++; const u = clamp((a - YAWS[i]) / (YAWS[i + 1] - YAWS[i])); return T[i].map((p, j) => [lerp(p[0], T[i + 1][j][0], u), lerp(p[1], T[i + 1][j][1], u)]); };
const surf = (x, y) => .335 * Math.sqrt(Math.max(.04, 1 - (x / .36) ** 2)) * (1 - .3 * ((y - .08) / .5) ** 2);   // the front of the face: depth at a point
const ballPts = (L) => L.map(([lo, la]) => { const c = Math.cos(la * D2R); return [Math.sin(lo * D2R) * c * .375, -.055 - Math.sin(la * D2R) * .41, Math.cos(lo * D2R) * c * .44 - .02]; });
function ballStroke(G, L, w) { const q = ballPts(L), v = q.map((p) => sm(-.02, .14, G.Z(p))), N = q.length, ws = q.map((_, i) => (i === 0 || i === N - 1 ? .1 : 1) * w * G.k * v[i]); let i0 = 0, i1 = N - 1; while (i0 < i1 && ws[i0 + 1] < .6) i0++; while (i1 > i0 && ws[i1 - 1] < .6) i1--; return i1 - i0 < 1 ? null : { pts: q.slice(i0, i1 + 1).map((p) => G.Q(p)), ws: ws.slice(i0, i1 + 1) }; }
const lerpP = (p, q, u) => [lerp(p[0], q[0], u), lerp(p[1], q[1], u)];
const strandLag = (o, k) => { if (!o.past) return Math.sin((o.t ?? 0) * 1.9 + (o.seed ?? 1)) * .004 * k; const q = o.past((o.t ?? 0) - .13), r = o.past((o.t ?? 0) - .3); return clamp(((q.x ?? o.x) - o.x) * .5 - ((r.x ?? o.x) - (q.x ?? o.x)) * .25, -.05 * k, .05 * k); };

// Nanay: fuller cheeks, a soft jaw; the hair combed back tight, the ear free, the bun high at the back (key-I8)
const bump = (y, c, r) => Math.exp(-(((y - c) / r) ** 2));
for (const [j, d] of [[1, .015], [2, .055], [3, .075]]) for (const [i, w] of [[13, .35], [14, .8], [15, 1], [16, 1], [17, .8], [18, .5]]) JSKIN[j][i][0] -= d * w;   // the cheek runs under the ear
const NSKIN = JSKIN.map((a, j) => j > 4 ? a : a.map(([x, y], i) => [x * (1 + .035 * bump(y, .24, .14) - .01), y]));
const NCAP = [
  sym([[0, -.5], [.16, -.487], [.3, -.412], [.383, -.275], [.402, -.12], [.38, .03], [.335, .13], [0, .2]], 14),
  [[.03, -.505], [.19, -.468], [.31, -.365], [.37, -.225], [.375, -.08], [.345, .03], [.28, .1], [0, .24], [-.27, .345], [-.4, .24], [-.485, .05], [-.495, -.15], [-.41, -.35], [-.21, -.476]],
  [[.04, -.505], [.2, -.47], [.315, -.38], [.378, -.255], [.37, -.13], [.31, -.02], [.22, .08], [0, .26], [-.245, .365], [-.4, .25], [-.505, .06], [-.52, -.14], [-.435, -.35], [-.22, -.476]],
  [[.05, -.503], [.21, -.473], [.32, -.4], [.375, -.305], [.35, -.2], [.27, -.1], [.17, 0], [0, .24], [-.2, .37], [-.37, .27], [-.505, .09], [-.525, -.13], [-.445, -.35], [-.23, -.475]],
  [[0, -.505], [.17, -.48], [.31, -.39], [.395, -.25], [.41, -.08], [.385, .06], [.28, .2], [.05, .36], [-.19, .37], [-.36, .25], [-.48, .08], [-.495, -.12], [-.42, -.33], [-.22, -.472]],
  sym([[0, -.5], [.15, -.487], [.3, -.41], [.388, -.27], [.41, -.1], [.38, .06], [.27, .24], [0, .34]], 14)];
const NLINE = [[-.32, .05, -.05, 1], [-.292, -.05, .06], [-.255, -.16, .165], [-.15, -.275, .265], [0, -.335, .315], [.15, -.275, .265], [.255, -.16, .165], [.292, -.05, .06], [.32, .05, -.05, 1], ...TOP];
const BUN = [0, -.36, -.46];
// the combed strands: from a point of the hairline (degrees: lon, lat) over the skull to the bun, + width + tone (0 a dark groove, 1 a light band)
const NSTRANDS = [[-78, 14, .009, 0], [-66, 24, .036, 1], [-54, 33, .008, 0], [-38, 42, .01, 0], [-26, 48, .042, 1], [-13, 51, .008, 0], [4, 52, .009, 0], [18, 50, .03, 1], [31, 46, .009, 0], [46, 38, .008, 0], [58, 31, .04, 1], [70, 21, .01, 0], [86, 6, .008, 0], [-94, -2, .009, 0], [104, -16, .03, 1], [-108, -18, .026, 1], [122, -32, .009, 0], [-126, -34, .009, 0], [148, -42, .022, 1], [-152, -42, .009, 0], [174, -45, .009, 0]];

// ---------- the two people ----------
const COMMON = { eye: [.152, .032], ear: [.345, .1, -.105], mouth: .298, noseY: -.012 };
const MATEO = { ...COMMON, who: "mateo", ear: [.336, .1, -.05], skin: JSKIN, cap: JCAP, line: JLINE, sheen: JSHEEN, eyeW: .204, eyeH: .09, lift: .024, iris: .05, lash: .0225, earR: .112, mouthW: .08, lipW: .0135, brow: [[.262, -.062], [.206, -.096], [.152, -.106], [.1, -.097], [.048, -.075]], browW: .04 };
const NANAY = { ...COMMON, who: "nanay", skin: NSKIN, cap: NCAP, line: NLINE, sheen: [], eyeW: .2, eyeH: .084, lift: .004, iris: .047, lash: .024, ear: [.335, .125, -.09], earR: .118, mouthW: .084, lipW: .0135, brow: [[.258, -.07], [.206, -.1], [.15, -.112], [.1, -.1], [.05, -.076]], browW: .021, age: 1 };

// ---------- expressions. open = upper lid, low = lower lid pushed up, arc = where shut lids meet (+1 a happy bow, -1 a resting one), bi / bo / ba = brow inner / outer / arch lift (+ up), kn = brows drawn together,
//   mo = mouth open, ms = corners (+ smile, - down), mw = width, mr = roundness, mx = one-sided corner, tk = how far talk opens the mouth, jw = jaw forward, sq = square crying mouth, te = upper teeth, bl = blush, iris = size, lx / ly = its own look, wet, wr = brow wrinkles, bag = hollows under the eyes ----------
export const B0 = { open: 1, low: 0, arc: -.35, bi: 0, bo: 0, ba: 0, kn: 0, mo: 0, ms: .25, mw: 1, mr: 0, mx: 0, sq: 0, te: 0, bl: .3, iris: 1, lx: 0, ly: 0, wet: 0, tk: 1, jw: 0, wr: 0, bag: 0, skew: 0 };
export const MATEO_EXPR = {
  calm: {}, tender: { open: .66, low: .1, bi: .036, bo: -.012, ms: .72, mw: .95, ly: .55, bl: .55 }, crying: { open: .76, low: .22, bi: .074, bo: -.036, ms: .62, mw: .98, ly: .6, wet: 1, bl: .8 },
  shock: { open: 1.36, bi: .046, bo: .03, ba: .014, mo: .075, mw: .66, mr: .85, ms: -.1, iris: .74, bl: 0 }, afraid: { open: 1.26, bi: .062, bo: -.014, mo: .026, ms: -.6, mw: .8, mr: .1, iris: .8, bl: 0 },
  lost: { open: 1.06, bi: .046, bo: -.018, mo: .016, ms: -.3, mw: .68, mr: .3, iris: .9, bl: .1, lx: .15, ly: .1 }, torn: { open: .84, low: .16, bi: .07, bo: -.034, kn: .014, ms: -.75, mw: .76, wet: .9, bl: .35 },
  breathless: { open: 1.14, bi: .056, bo: -.012, mo: .046, mw: .6, mr: .75, ms: -.15, iris: .86, bl: .2 }, lie: { open: .86, bi: .004, bo: -.004, ms: .3, mw: .86, mx: .3, lx: .55, ly: .12, iris: .96, bl: .05 },
  stunned: { open: 1.24, bi: .034, bo: .016, mo: .026, mw: .54, mr: .6, ms: .05, iris: .82, bl: .25 }, shut: { open: 0, arc: -.7, bi: .03, bo: -.012, ms: .55, mw: .92, bl: .55 },
  plead: { open: 1.14, low: .08, bi: .076, bo: -.034, mo: .07, ms: -1.1, mw: 1.08, sq: .8, te: .5, wet: 1, bl: .4 }, sure: { open: .94, low: .12, bi: .012, bo: .004, kn: .01, ms: .42, mw: .92, wet: .8, bl: .4 },
  love: { open: .86, low: .2, bi: .022, bo: 0, ms: 1.1, mw: 1.06, ly: -.1, bl: .8 }, shakeNo: { open: .72, low: .22, bi: .06, bo: -.026, ms: .15, mw: .86, wet: 1, bl: .5 }, kiss: { open: 0, arc: -.6, bi: .02, bo: -.006, ms: .1, mw: .6, mo: .01, bl: .5 },
};
export const NANAY_EXPR = {
  calm: { ms: .2 }, shout: { open: 1.2, bi: -.014, bo: .012, kn: .022, mo: .115, ms: -.35, mw: 1.1, sq: .55, te: 1, iris: .82, bl: .35, wr: 1, tk: .45 }, urgent: { open: 1.12, bi: .02, bo: -.004, kn: .022, mo: .024, ms: -.5, mw: .86, iris: .86, bl: .1, wr: .8 },
  search: { open: 1.1, bi: .034, bo: -.006, kn: .012, mo: .012, ms: -.35, mw: .74, iris: .86, bl: .1, wr: .6 }, puzzled: { open: .86, low: .12, bi: -.01, bo: .008, kn: .016, ms: -.3, mw: .74, skew: 1, ly: .4, wr: .5 },
  broken: { open: 1.02, low: .24, bi: .084, bo: -.044, kn: .014, mo: .05, ms: -1.45, mw: 1.0, sq: .75, wet: 1, bl: .45, wr: 1, bag: 1, iris: .9 }, stern: { open: .82, low: .12, bi: -.034, bo: .004, ba: -.012, kn: .028, ms: -.5, mw: .92, bl: .05, wr: .5, iris: .92, tk: .85 },
  shut: { open: 0, arc: -.55, bi: .05, bo: -.024, kn: .014, ms: -.6, mw: .82, bl: .2, wr: .8, bag: .5 }, knows: { open: .66, low: .1, bi: -.004, bo: -.02, kn: .016, ms: -.55, mw: .86, ly: .6, bl: 0, wr: .5, bag: .6 },
  tenderCry: { open: .62, low: .24, bi: .072, bo: -.036, ms: .3, mw: .9, ly: .45, wet: 1, bl: .5, wr: .8, bag: .8 }, beg: { open: 1.12, low: .1, bi: .084, bo: -.034, kn: .008, mo: .072, ms: -1.05, mw: 1.0, sq: .7, te: .7, wet: 1, bl: .35, wr: 1, bag: .6, iris: .88 },
  blind: { open: .44, low: .34, bi: .014, bo: -.026, kn: .03, mo: .03, ms: -.35, mw: .84, bl: .2, wr: .9, iris: .84, lx: .1 }, hope: { open: 1.14, low: .06, bi: .058, bo: -.006, mo: .024, ms: .42, mw: .9, wet: .8, bl: .4, wr: .8, iris: .92 },
  joy: { open: 0, low: .3, arc: 1, bi: .042, bo: -.004, mo: .062, ms: 1.45, mw: 1.34, te: 1, wet: 1, bl: .9, wr: .4 }, smileStays: { open: .96, low: .14, bi: .034, bo: 0, ms: 1.15, mw: 1.16, wet: .7, bl: .6, wr: .5 },
};
const TABLES = { mateo: MATEO_EXPR, nanay: NANAY_EXPR };
function expression(who, e) {
  const T = TABLES[who], one = (q) => { if (q && typeof q === "object" && q.from !== undefined) return expression(who, q); const nm = typeof q === "string" ? q : q?.name ?? "calm"; if (!T[nm]) throw new Error(`mnn-heads: ${who} has no expr "${nm}" (have ${Object.keys(T).join(", ")})`); return { ...B0, ...T[nm], ...(q && typeof q === "object" ? q : {}) }; };
  if (e && typeof e === "object" && e.from !== undefined) { const a = one(e.from), b = one(e.to), u = clamp(e.u ?? 0), o = {}; for (const q of Object.keys(a)) if (typeof a[q] === "number") o[q] = lerp(a[q], b[q] ?? a[q], u); return o; }
  return one(e);
}

// ---------- one head's geometry ----------
function geo(o) {
  const k = o.k ?? 200; let yaw = (((o.yaw ?? 35) + 540) % 360) - 180; if (yaw === -180) yaw = 180;
  if (o.shake) { const u = clamp(o.shake); yaw += 15 * Math.sin(u * Math.PI * 4) * sm(0, .12, u) * (1 - sm(.6, 1, u) * .8) * (1 - sm(.92, 1, u)); }
  const s = yaw < 0 ? -1 : 1, a = Math.abs(yaw), roll = o.roll ?? 0, pitch = o.pitch ?? 0, cr = Math.cos(roll * D2R), sr = Math.sin(roll * D2R), cp = Math.cos(pitch * D2R), sp = Math.sin(pitch * D2R), cy = Math.cos(yaw * D2R), sy = Math.sin(yaw * D2R);
  const put = (x, y) => [o.x + (x * cr - y * sr) * k, o.y + (x * sr + y * cr) * k];
  const P = ([x, y], z = 0) => put(x * s, y * cp + z * sp), Z = ([x, , z]) => (z - .04) * cy - x * sy, Q = ([x, y, z]) => put(x * cy + (z - .04) * sy, y * cp + Z([x, y, z]) * sp), F = ([x, y], up = 0) => Q([x, y, surf(x, y) + up]);
  return { k, yaw, s, a, roll, pitch, P, Q, Z, F, put, lw: Math.max(3.2, .0235 * k), cy, sy };
}
const SKZ = [.15, .14, .1, .08, .07, .07, .07, .08, .09, .1, .11, .1, .08, .06, .04, .02, 0, 0, .05, .1];

function head(o, C) {
  const G = geo(o), { k, a, s, P, Q, Z, F, put, lw } = G, X = expression(C.who, o.expr), t = o.t ?? 0, at = {}, mat = C.who === "mateo", up = clamp(o.up ?? 0);
  if (up) { X.ly -= up * 1.05; X.open += up * .16; X.low *= 1 - up; }
  if (o.wet) X.wet = Math.max(X.wet, .9);
  const hair = mat ? M.hair : M.grey, sheen = mat ? M.sheen : M.greyL, talk = clamp(o.talk ?? 0), blink = clamp(o.blink ?? 0), mo = X.mo + talk * .058 * X.tk, tl = strandLag(o, k);
  // ---- outer hair ----
  const cap = keyed(C.cap, a), capP = cap.map((p, i) => P(p, i > 3 && i < 11 ? -.1 : -.05)), capD = curve(capP, [6, 8]);
  // one pointed lock along px points root .. tip; no ink at the root: it melts into the hair
  const lock = (pts, w, lead = .5) => { const N = pts.length, A = [], B = []; pts.slice(0, -1).forEach((q, i) => { const n = pts[i + 1], b = pts[Math.max(0, i - 1)], dx = n[0] - b[0], dy = n[1] - b[1], l = Math.hypot(dx, dy) || 1, h = w * k * [.46, .4][i]; A.push([q[0] - dy / l * h, q[1] + dx / l * h]); B.push([q[0] + dy / l * h, q[1] - dx / l * h]); }); const L2 = [...A, pts[N - 1], ...B.reverse()], n1 = A.length, edge = L2.slice(1, L2.length - 1); return fillP(curve(L2, [n1 - 1]), hair) + line(curve(edge, [n1 - 2], false), lw * lead); };
  let locks = "", bun = "", bunF = "", ribs = "", strands = "";
  if (mat) {   // locks that break the outline; both sides alike at yaw 0, the nape locks grow in with the turn
    const sway = (q, f = 1) => [q[0] + tl * f, q[1]], off = (q, f, dx = 0, dy = 0) => [q[0] * f + dx, q[1] * f + dy], prof = 1 - .8 * sm(58, 86, a) * (1 - sm(100, 130, a)), bk = 1 - .6 * sm(140, 180, a);
    for (const [sd, ix] of [[1, (i) => i], [-1, (i) => (14 - i) % 14]]) {
      const c = (i) => cap[ix(i)], f = sd > 0 ? prof : 1, pp = (q) => P(q, -.06), L = (u, v, w, W2) => lock([pp(u), pp(v), sway(pp(w))], W2, .85);
      locks += L(off(c(1), .9), off(c(3), 1.0), off(lerpP(c(3), c(4), .7), 1.0, sd * .045 * f, .01), .12) + L(off(c(3), .86), off(c(4), .97), off(c(5), 1.0, sd * .035 * f * bk, .03 + .045 * f), .12);
      if (sd < 0) { const g = sm(8, 34, a) * (1 - sm(150, 178, a)); if (g > .02) locks += L(off(c(5), .9), off(c(6), .95), off(c(6), 1, -.075 * g, .06 * g), .12) + L(off(c(5), .7), off(c(6), .82, .02), off(c(6), 1, .04 * g, .085 * g), .11); }
    }
    // tousled ends on the crown: they lean forward, the back ones the other way (key-I7)
    const d = clamp(G.yaw / 28, -1, 1), T = (x, y) => put(x * d, y * (1 - .1 * (1 - Math.abs(d)))), e = tl * .6;
    locks += [[[-.02, -.4], [.12, -.49], [.31, -.545], .13], [[.12, -.38], [.25, -.44], [.4, -.46], .12], [[-.16, -.4], [-.02, -.5], [.13, -.575], .11], [[-.2, -.36], [-.32, -.42], [-.42, -.475], .12], [[-.32, -.24], [-.44, -.3], [-.545, -.31], .11]].map(([u, v, w, W2]) => { const q = T(...w); return lock([T(...u), T(...v), [q[0] + e, q[1]]], W2, .85); }).join("");
  } else {   // the bun: a coil at the back of the crown, two dark turns, a light one, a stray end
    const b = put(BUN[0] * G.cy + (BUN[2] - .04) * G.sy * 1.02, BUN[1] + Math.sin(G.pitch * D2R) * -.22), r = .195 * k, w = (u, v) => { const c = Math.cos(G.roll * D2R), n = Math.sin(G.roll * D2R), x = u * r * s, y = v * r; return [b[0] + x * c - y * n, b[1] + x * n + y * c]; };
    const B = [[-.1, -1.0], [.62, -.82], [1.02, -.2], [.92, .5], [.4, .95], [-.35, .96], [-.95, .5], [-1.04, -.2], [-.72, -.78]].map((p) => w(...p)), id = uid("b"), d = curve(B, []);
    const g = `<clipPath id="${id}"><path d="${d}"/></clipPath>` + fillP(d, M.grey) + `<g clip-path="url(#${id})">` + fillP(curve([[-1.2, .1], [-.6, .5], [.1, .62], [.8, .2], [1.2, .1], [1.1, 1.2], [-1.1, 1.2]].map((p) => w(...p)), []), M.greyS, .75) + brush([[-.62, -.36], [-.2, -.7], [.36, -.62]].map((p) => w(...p)), [.004, .042, .004].map((v) => v * k), M.greyL)
      + [[[-1, .22], [-.3, .3], [.35, .02], [.62, -.52], [.42, -.95]], [[-.72, .72], [.1, .62], [.72, .22], [1.0, -.3]], [[-.98, -.16], [-.42, -.12], [.06, -.36], [.16, -.98]]].map((L) => brush(L.map((p) => w(...p)), [.004, .009, .01, .009, .004].slice(0, L.length).map((v) => v * k), mix(M.greyS, E.ink, .5))).join("") + `</g>` + line(d, lw);
    if (Z(BUN) > .1) bunF = g; else bun = g;
  }
  const cid = uid("k"); let cp = locks + both(capD, hair, lw * 1.05);
  if (!mat) {   // the combed strands run over the skull into the bun
    const nz = ([x, y, z]) => { const l = Math.hypot(x, y, z); return [x / l, y / l, z / l]; }, B = nz([BUN[0] / .375, (BUN[1] + .055) / .41, (BUN[2] + .02) / .44]); let r = "";
    for (const [lo, la, w0, tone] of NSTRANDS) { const w = tone ? w0 : w0 * 1.35;
      const c = Math.cos(la * D2R), A = nz([Math.sin(lo * D2R) * c, -Math.sin(la * D2R), Math.cos(lo * D2R) * c]), om = Math.acos(clamp(A[0] * B[0] + A[1] * B[1] + A[2] * B[2], -1, 1)), so = Math.sin(om), n = 7, p3 = Array.from({ length: n }, (_, i) => { const u = i / (n - 1) * (tone ? .8 : .93) + (tone ? .06 : -.02), p = Math.sin((1 - u) * om) / so, q = Math.sin(u * om) / so; return [(A[0] * p + B[0] * q) * .39, -.055 + (A[1] * p + B[1] * q) * .425, (A[2] * p + B[2] * q) * .45 - .02]; });
      const v = p3.map((p) => sm(-.04, .08, Z(p))), ws = v.map((q, i) => (i === 0 || i === n - 1 ? .15 : 1) * w * k * q); let i0 = 0, i1 = n - 1; while (i0 < i1 && ws[i0 + 1] < .6) i0++; while (i1 > i0 && ws[i1 - 1] < .6) i1--; if (i1 - i0 < 1) continue;
      r += brush(p3.slice(i0, i1 + 1).map(Q), ws.slice(i0, i1 + 1), tone ? sheen : mix(M.greyS, E.ink, .42), tone ? .85 : 1);
    }
    const lo = [7, 8, 9, 10, 11], un = lo.map((i) => capP[i]); strands = r; r = fillP(curve([...un, ...lo.slice().reverse().map((i) => P([cap[i][0] * .62, cap[i][1] * .62 - .05], -.08))], []), M.greyS, .6) + r;
    ribs = `<clipPath id="${cid}"><path d="${capD}"/></clipPath><g clip-path="url(#${cid})">${r}</g>`; cp += ribs;
  }
  // ---- ears ----
  const ear = (side) => {
    const c = [side * C.ear[0], C.ear[1], C.ear[2]], q = Q(c), w = .62 + .38 * Math.abs(G.sy), cr = Math.cos(G.roll * D2R), sr = Math.sin(G.roll * D2R), out = side === -s ? -s : s, p = ([u, v]) => { const x = u * out * w * C.earR * k, y = v * C.earR * k; return [q[0] + x * cr - y * sr, q[1] + x * sr + y * cr]; };
    const E1 = [[-.5, -.45], [-.42, -.72], [.0, -1.02], [.62, -.92], [1, -.35], [.86, .35], [.45, .95], [-.05, 1.12], [-.42, .9], [-.5, .75]].map(p); return fillP(curve(E1, []), M.skin) + brush(E1, [.2, .7, 1, 1, 1, 1, 1, 1, .8, .2].map((v) => v * lw * .95), E.ink) + brush([[.05, -.55], [.45, -.6], [.6, -.2], [.4, .2], [.12, .35]].map(p), [.003, .009, .011, .009, .002].map((v) => v * k), mix(M.skinS, E.ink, .45));
  };
  const eN = ear(-s), eF = ear(s); at.ear = Q([-s * C.ear[0], C.ear[1], C.ear[2]]);
  const ears = a < 150 ? (a < 40 ? eF : "") + (a < 28 ? eN : "") : "", earN = a >= 28 && a < 150 ? eN : "", earsB = a >= 150 ? eN + eF : "";
  // ---- the hairline (drawn over the face) ----
  let fr = "", lp = null; const LN = C.line.length - 7, lco = C.line.map((p, i) => p[3] ? i : -1).filter((i) => i >= 0), sk = keyed(C.skin, a).map((p) => [...p]);
  if (a < 150) {
    // a point that turns past the far edge of the face slides out into the hair behind it (never folds back over the eye)
    const edge = sk[2][0] + .045, ty = lerp(.0, -.17, sm(45, 88, a));
    const onHead = (p) => { const z = Z(p), v = Q(p[2] > .27 && a > 28 ? [p[0], lerp(p[1], Math.min(p[1], -.19), sm(28, 62, a)), p[2]] : p), far = p[0] * s > 0 ? sm(.17, .0, z) : a > 90 ? sm(.0, -.12, z) : 0; if (far <= 0) return v; const y0 = Math.min(p[1], ty), T = P([Math.max(edge - Math.max(0, -.2 - y0) * .55, .1), y0], .05); return [lerp(v[0], T[0], far), lerp(v[1], T[1], far)]; };
    lp = C.line.map(onHead);
    if (mat) { fr = fillP(curve(lp, lco), hair) + line(curve(lp.slice(0, LN), lco, false), lw * .8); for (const [w, ...L] of JLOCKS) { const q = L.map(onHead), sh = sm(48, 82, a) * .62; q[2] = lerpP(q[2], q[1], sh); q[1] = lerpP(q[1], q[0], sh * .7); q[2] = [q[2][0] + tl * 1.5, q[2][1]]; if (Math.hypot(q[2][0] - q[0][0], q[2][1] - q[0][1]) > .05 * k) fr += lock(q, w * 1.08); } }
    else { fr = fillP(curve(lp, lco), hair) + `<clipPath id="${cid}h"><path d="${curve(lp, lco)}"/></clipPath><g clip-path="url(#${cid}h)">${strands}</g>` + line(curve(lp.slice(0, LN), lco, false), lw * .8);
      for (const [q0, q1, q2, w] of [[[-.2, .24, -.3], [-.215, .32, -.3], [-.17, .4, -.29], .008], [[.2, .24, -.3], [.215, .32, -.3], [.18, .39, -.29], .007], [[-.27, -.12, .15], [-.31, .0, .09], [-.285, .15, .05], .0085], [[.27, -.12, .15], [.315, .02, .08], [.3, .12, .03], .0085], [[.1, -.31, .29], [.16, -.27, .33], [.2, -.17, .29], .007]]) { const v = sm(.0, .1, Z(q1)); if (v > .2) fr += brush([Q(q0), Q(q1), [Q(q2)[0] + tl * 2, Q(q2)[1]]], [.4 * w, w, .001].map((e) => e * k * v), mix(M.greyS, E.ink, .3)); } }
  }
  // ---- the face ----
  const jd = mo * .32; [[8, .3], [9, .8], [10, 1], [11, .9], [12, .5], [13, .2]].forEach(([i, w]) => { sk[i][1] += jd * w + .014 * X.jw * w; });
  const skP = sk.map((p, i) => P(p, SKZ[i])); let f = "", feat = "";
  if (a < 150) {
    const d = curve(skP, []), id = uid("f"), n0 = sm(4, 26, a); let inn = "";
    f += `<clipPath id="${id}"><path d="${d}"/></clipPath>` + fillP(d, M.skin);
    if (o.light) {   // key-I8: one hard edge down the face; the lit half gets the light tone at its rim
      const L = o.light, E1 = [[.1, -.44], [.13, -.2], [.05, -.06], [.1, .06], [.05, .2], [.1, .27], [.07, .36], [.02, .54]].map(([x, y]) => F([x * -L - .02 * L, y])), far = [P([.9 * -L * s, .6]), P([.9 * -L * s, -.6])]; inn += fillP("M" + curve(E1, [2, 4], false).slice(1) + "L" + far.map((q) => q.map(R1).join(",")).join("L") + "Z", M.skinS, .5);
      const li = [[.3, -.3], [.27, -.12], [.25, .02], [.24, .16], [.2, .3], [.12, .44], [.36, .6], [.6, .2], [.55, -.35]].map(([x, y]) => F([x * L * .98, y], -.02)); inn += fillP(curve(li, [6, 8]), M.skinL, .75);
    }
    inn += fillP(curve([...lp.slice(0, LN).map(([x, y]) => [x, y + .05 * k]), ...lp.slice(LN)], lco), M.skinS, .55);
    const e = [18, 17, 16, 15, 14, 13, 12, 11], into = e.slice().reverse().map((i, j) => P([sk[i][0] + [.03, .05, .062, .062, .055, .045, .032, .015][j] * n0, sk[i][1] - [0, .03, .03, .02, .01, 0, 0, 0][j]], SKZ[i])); if (n0 > .05 && o.light !== -s) inn += fillP(curve(e.map((i) => skP[i]).concat(into), [0, 7, 8, 15]), M.skinS, .5);
    for (const sd of [-1, 1]) { const b = F([sd * .2, .175]), vis = sm(-.02, .12, Z([sd * .2, .175, .25])); inn += fillP(curve(oval(...b, .09 * k * (.4 + .6 * vis), .055 * k)), M.blush, X.bl * .2 * vis); }
    const gs = clamp(o.greySkin ?? 0); if (gs > .01) {   // Tala's skin: a hand-cut edge that climbs, two veins ahead of it
      const y0 = lerp(.58, .37, gs), sl = (x) => -.24 * sm(.02, -.34, x), ed = Array.from({ length: 15 }, (_, i) => { const x = -.56 + i * .08; return [x, y0 + sl(x) + [.012, -.02, .016, -.024, .008, -.014, .02, -.02, .014, -.02, .014, -.016, .01, -.01, .01][i]]; });
      inn += fillP(curve([...ed.map((p) => P(p, .02)), P([.7, .8]), P([-.7, .8])], [0, 14, 15, 16]), M.tskin) + [[-.1, 0], [-.22, .03], [.06, .05]].map(([x, j]) => brush([[x, y0 + .16 + sl(x)], [x - .02, y0 + .06 + sl(x)], [x + .02, y0 + sl(x) + j], [x + .008, y0 - .055 * gs + sl(x) + j]].map((p) => P(p, .02)), [.007, .008, .006, .001].map((v) => v * k), M.vein, .8)).join("");
    }
    for (const sd of [-1, 1]) { const vis = sm(-.03, .06, Z([sd * C.eye[0], C.eye[1], .28])); at[sd < 0 ? "eyeL" : "eyeR"] = F([C.eye[0] * sd, C.eye[1]]); if (vis > .1) feat += eye(C, G, X, sd, blink, o); }
    if (a < 112) feat += nose(C, G) + ages(C, G, X) + mouth(C, G, X, mo, talk);
    f += `<g clip-path="url(#${id})">${inn}${feat}</g>`;
    f += brush(skP.slice(1), skP.map((_, i) => lw * (i <= 10 ? 1 : i < 14 ? 1.05 : i === 14 ? lerp(1, .8, n0) : lerp(.9, i === 15 ? .3 : 0, n0))).slice(1), E.ink);
    for (const sd of [-1, 1]) if (Z([sd * .15, -.1, .3]) > -.03 + .08 * sm(52, 62, a)) f += brow(C, G, X, sd, blink);
    for (const sd of [-s, s]) if (Z([sd * .16, .1, .27]) > .04) { if (o.wet) f += track(C, G, sd); if ((o.tears ?? 0) > 0) f += tear(C, G, sd, o.tears * (sd === s ? .82 : 1)); }
  } else for (const sd of [-1, 1]) at[sd < 0 ? "eyeL" : "eyeR"] = F([sd * C.eye[0], C.eye[1]]);
  // ---- light strokes, rim ----
  let sh = "";
  for (const [w, ...L] of C.sheen) { const b = ballStroke(G, L, w * 1.55); if (b) sh += brush(b.pts, b.ws, sheen); }
  if (o.rim) { const col = o.rim.col ?? E.rim, sd = o.rim.side ?? s, idx = sd === s ? [0, 1, 2, 3, 4, 5] : [0, 13, 12, 11, 10, 9]; sh += brush(idx.map((i) => P([cap[i][0] * .966, cap[i][1] * .966], -.05)), [.1, .8, 1, 1, .7, .1].map((v) => v * Math.max(2.5, .015 * k)), col, o.rim.a ?? 1); }
  const nk = lerp(-.02, -.1, sm(0, 60, a)) * (1 - sm(100, 180, a));
  Object.assign(at, { crown: P([cap[0][0], -.5], -.05), chin: skP[10], mouth: F([0, C.mouth]), neckTop: P([nk, .4], -.02), nape: P([lerp(-.02, -.24, sm(0, 60, a)) * (1 - sm(100, 180, a)), .32], -.12) });
  logHead({ owner: o.owner ?? C.who, head: [o.x, o.y], rot: G.roll, headH: k, headW: .95 * k, jaw: at.neckTop, neckTop: at.neckTop, neckBase: [at.neckTop[0], at.neckTop[1] + .4 * k], k: 1, view: a < 60 ? "front" : a < 110 ? "side" : "back", hidden: true });
  return { back: "", front: earsB + bun + cp + ears + f + earN + fr + sh + bunF, at };
}

// ---------- features ----------
function eye(C, G, X, sd, B, o) {
  const { k, F, s } = G, [cx, cy] = C.eye, w = C.eyeW, h = C.eyeH, op = X.open, up = h * .6 * op, lo = h * .4 * (1 - X.low) * clamp(op * 3), shut = Math.max(B, 1 - clamp(op / .22));
  const pt = (u, v) => F([sd * (cx + u * w), cy + v]), base = (u) => -C.lift * u * 1.4;   // u -.5 inner .. .5 outer
  const bow = lerp(X.arc, -.35, B * (1 - clamp(1 - op / .22))), meet = (u) => base(u) + (bow > 0 ? .012 : .022) * 1 - bow * h * .36 * (1 - 4 * u * u) + (bow > 0 ? bow * .008 : 0);
  const U = [[-.5, .04], [-.34, -.62], [-.08, -1], [.2, -.92], [.38, -.5], [.5, -.02]], L = [[.5, -.02], [.3, .66], [.02, 1], [-.28, .8], [-.5, .04]];
  const Up = U.map(([u, v]) => pt(u, lerp(base(u) + v * up, meet(u), shut))), Lo = L.map(([u, v]) => pt(u, lerp(base(u) + v * lo, meet(u) + .001, shut)));
  let r = "";
  if (shut < .96) {
    const D = curve([...Up, ...Lo.slice(1, -1)], [0, 5]), id = uid("e");
    const lx = clamp((o.look?.[0] ?? 0) + X.lx * (o.look ? .35 : 1) , -1, 1), ly = clamp((o.look?.[1] ?? 0) + X.ly * (o.look ? .4 : 1), -1, 1), ir = C.iris * X.iris;
    const ic = F([sd * cx + lx * (w * .5 - ir * .8) * .8, cy - h * .1 + ly * h * .45 + (op < 1 ? (1 - op) * h * .18 : 0)]), sq = .5 + .5 * clamp(Math.hypot(pt(.25, 0)[0] - pt(-.25, 0)[0], pt(.25, 0)[1] - pt(-.25, 0)[1]) / (w * .5 * k));
    r += `<clipPath id="${id}"><path d="${D}"/></clipPath>` + fillP(D, E.white) + `<g clip-path="url(#${id})">` + fillP(curve(Up.concat(U.slice().reverse().map(([u, v]) => pt(u, lerp(base(u) + v * up * .7, meet(u), shut)))), [0, 5, 6, 11]), M.skinS, .5)
      + fillP(curve(oval(...ic, ir * k * sq, ir * k * 1.06)), E.iris) + fillP(curve(oval(ic[0] + ir * .32 * k * sq, ic[1] - ir * .36 * k, .0095 * k * .9, .011 * k * .9)), E.white) + (X.wet > .1 ? fillP(curve(oval(ic[0] - ir * .3 * k * sq, ic[1] + ir * .5 * k, .009 * k * X.wet, .008 * k * X.wet)), E.white, .85) : "") + `</g>`;
    r += brush(Lo, [.004, .0075, .008, .006, .003].map((v) => v * k), mix(E.ink, M.skinS, .15));
    if (X.wet > .1) r += brush([Lo[1], Lo[2], Lo[3]].map(([x, y]) => [x, y - .004 * k]), [.001, .008, .001].map((v) => v * k * X.wet), E.tear, .9);
  }
  const W = C.lash * k * lerp(1, .82, shut), wg = 0 * (1 - .5 * shut * (bow > 0 ? 1 : 0)), e5 = U[5], y5 = lerp(base(.5) + e5[1] * up, meet(.5), shut), wing = bow > 0 && shut > .5 ? .012 : -.02 * wg;
  r += brush([...Up.slice(0, 5), pt(.5, y5), pt(.5 + .1 * wg, y5 + wing)], [.15, .7, 1, 1.05, .95, .7, .08].map((v) => v * W), E.ink);
  if (op > .5 && shut < .6) r += brush(U.slice(1).map(([u, v]) => pt(u, base(u) + v * up - .026)), [.0, .006, .007, .005, .001].map((v) => v * k * (1 - shut)), mix(M.skinS, E.ink, .35));   // lid crease
  return r;
}
function brow(C, G, X, sd, B) {
  const { k, F, s } = G, pv = sm(50, 88, G.a), up = (X.open > 1 ? (X.open - 1) * .07 : 0) - B * .008, sk = X.skew * (sd * s < 0 ? .026 : -.006), D = [X.bo, X.bo * .75 + X.ba * .6, X.ba + (X.bi + X.bo) * .5, X.bi * .75 + X.ba * .5, X.bi];
  return brush(C.brow.map(([x, y], i) => F([sd * (x - X.kn * (i / 4)), y - D[i] - up - sk * (i < 4 ? 1 : .5)], .012 + pv * ((.3 - (x - .055) * 1.2) - surf(x, y)))), [.12, .7, 1, .95, .45].map((v) => v * C.browW * k), C.who === "nanay" ? mix(M.greyS, E.ink, .62) : E.ink);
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
  r += lipB(Pl, (.015) * (1 - .4 * sm(.0, .03, mo)), .5);
  if (mo > .004) {
    const D = curve([...Pu, ...Pl.slice(1, -1).reverse()], [0, N - 1]), id = uid("m");
    r += `<clipPath id="${id}"><path d="${D}"/></clipPath>` + fillP(D, mix(E.ink, M.lip, .12)) + (mo > .02 ? `<g clip-path="url(#${id})">${fillP(curve(oval(...F([pv * w * .5 * G.s * -1, cy + mo * 1.05 + (X.ms > .6 ? mo * .35 : 0)], .0), w * .8 * k * (1 - pv * .3), mo * .5 * k)), M.lip, sm(.02, .035, mo))}${X.te > .05 ? fillP(curve([...Pu, ...Pu.slice(1, -1).reverse().map(([x, y], i) => [x, y + mo * k * .62 * X.te * (1 - .35 * ((i - (N - 3) / 2) / ((N - 1) / 2)) ** 2)])], [0, N - 1]), E.white, clamp(X.te * 1.4)) : ""}</g>` : "") + line(D, Math.max(2, lw * .55), E.ink);
  } else r += brush(Pu, [.2, .6, .85, 1, 1, 1, .85, .6, .2].map((v) => v * C.lipW * k), ink);
  if (X.ms > .5) for (const i of [0, N - 1]) { const d = i ? 1 : -1, c = up[i]; r += brush([[c[0] - d * .01, c[1] + .006], [c[0] + d * .006, c[1] - .004], [c[0] + d * .008, c[1] - .016]].map((p) => F(p, .008)), [.002, .008, .001].map((v) => v * k * sm(.5, 1, X.ms) * .75), ink); }
  return r;
}
function ages(C, G, X) {   // few clean lines: brow, crow's feet, under the eye, beside the mouth, cheek (key-I8)
  const { k, F, Z } = G, col = mix(M.line, E.ink, .22), sm1 = Math.max(0, X.ms) * .014, ln = (pts, ws, op = 1) => brush(pts.map((p) => F(p)), ws.map((q) => q * k), col, op); let r = "";
  if (X.wr > .1 && C.age || X.wr > .4) { const h = X.bi * .4; r += ln([[-.13, -.205 - h], [-.05, -.222 - h], [.05, -.222 - h], [.13, -.205 - h]], [.001, .008 * X.wr, .008 * X.wr, .001]) + ln([[-.08, -.252 - h], [0, -.262 - h], [.08, -.252 - h]], [.001, .006 * X.wr, .001]); }
  if (X.kn > .01) for (const d of [-1, 1]) r += ln([[d * .026, -.12], [d * .02, -.085], [d * .028, -.05]], [.001, .45 * X.kn, .001].map((v) => Math.min(v, .009)));
  for (const sd of [-1, 1]) {
    const v = sm(0, .12, Z([sd * .14, .25, .29])), b = (pts, ws) => ln(pts.map(([x, y]) => [sd * x, y]), ws.map((q) => q * v * 1.25)); if (v < .1) continue;
    if (C.age) r += b([[.066, .212], [.112 + sm1, .262], [.128 + sm1, .325 - sm1]], [.002, .0095, .002]) + b([[.09, .11], [.145, .128], [.2, .108]], [.001, .007 + .004 * X.bag, .001]) + b([[.268, .012], [.295, .0], [.31, -.02]], [.001, .007, .001]) + b([[.266, .034], [.292, .042], [.306, .056]], [.001, .007, .001]) + b([[.262, .19], [.252, .25], [.225, .31]], [.001, .006, .001]) + b([[.07, .372], [.092, .392], [.098, .415]], [.001, .005, .001]);
    else if (X.bag > .1) r += b([[.09, .11], [.145, .126], [.2, .108]], [.001, .008 * X.bag, .001]);
  }
  return r;
}
// the wet track of old tears
function track(C, G, sd) { const { k, F } = G, x = C.eye[0] + .02, y = C.eye[1] + C.eyeH * .45, L = [[x, y], [x + .012, y + .07], [x + .008, y + .15], [x - .012, y + .23]].map(([a, b]) => F([sd * a, b], .004)); return brush(L, [.006, .017, .015, .004].map((v) => v * k), mix(M.skinL, E.tear, .55), .8) + brush(L.slice(1).map(([a, b]) => [a - .004 * k, b]), [.001, .006, .001].map((v) => v * k), E.white, .85); }
function tear(C, G, sd, u) {
  if (u <= .02) return ""; const { k, F } = G, y0 = C.eye[1] + C.eyeH * .42, x0 = C.eye[0] + .015, run = sm(.15, 1, u) * .2, r = .025 * k * sm(0, .25, u), top = lerp(y0, y0 + run * .35, sm(.5, 1, u)), e = [sd * (x0 + run * .1), y0 + run];
  const p = F(e, .006); let s = ""; const m = F([sd * (x0 + run * .06), lerp(top, e[1], .5)], .006), q = F([sd * x0, top], .006);
  if (run > .02) s += brush([q, m, p], [.012, .019, .03].map((v) => v * k + Math.max(1.5, .006 * k)), mix(M.skinS, E.ink, .12), .75) + brush([q, m, p], [.012, .019, .03].map((v) => v * k), E.tear);
  const d = curve([[p[0], p[1] - r * 1.8], [p[0] + r * .95, p[1] + r * .2], [p[0], p[1] + r * 1.15], [p[0] - r * .95, p[1] + r * .2]], [0]);
  return s + `<path d="${d}" fill="${E.tear}" stroke="${mix(M.skinS, E.ink, .12)}" stroke-width="${R1(Math.max(1, .006 * k))}"/>` + brush([[p[0] - r * .5, p[1] - r * .1], [p[0] - r * .45, p[1] + r * .5], [p[0], p[1] + r * .8]], [.1, r * .3, .1], mix(E.tear, M.sheen, .35));
}

export const mateoHead = (o) => head(o, MATEO), nanayHead = (o) => head(o, NANAY);
