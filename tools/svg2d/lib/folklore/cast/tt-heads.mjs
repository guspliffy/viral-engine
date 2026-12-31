// Teke Teke: THE HEADS of Mika, Hana (living and in her stages) and Grandma. Typed off crop-girls, crop-I1-heads, crop-I8-heads, crop-hana3 (A2, 22 Dec 2026). Engine of re-heads.mjs, own outlines, hair, eyes.
// ============================== USAGE ==============================
//   import { mikaHead, hanaHead, blinkAt, puff } from "./tt-girls.mjs";   import { granHead } from "./tt-gran.mjs";      TT.resetIds() + TT.mood() first, once per frame
//   const h = mikaHead({ x, y, k, yaw, pitch, roll, expr, look: [lx, ly], talk, blink, t, seed, past, rim, snow, tear, shake })   -> { back, front, at }
//   draw: h.back, body.back, body.front, scarf, h.front, body.hands
//   x, y = head centre (px); k = px per hh (crown to chin). yaw + = faces screen right: 0 front, 35 three-quarter, 90 profile, 180 from behind; minus = the other side. Any value works, best -60..60, 75..95, 130..180. pitch + = down (-25..25). roll + = tips clockwise.
//   look  [-1..1, -1..1] SCREEN directions: +-1 = the iris stands in the corner of the eye (shots 4 and 26: { expr: "idea", look: [lerp(0, 1, u), .1] }, 0.5 s, head still).
//   expr  a name | { from, to, u } (a blend: ALWAYS use it for a change, 4-8 f) | { name, ...overrides } (fields at B0)
//     MIKA_EXPR   calm laugh listen terror idea blurt shame joycry uneasy blank relief broken wonder scream hopeful stare cry
//     HANA_EXPR   calm smile laugh puzzled hurt kindSmile smileGone advise cheerful open calmKind watch wait playful sad talkless scared
//     GRAN_EXPR   calm grave dread relieved heavy tender
//   talk 0..1 per syllable (.3 slit, .6 oval, 1 wide), works on every expr. blink 0..1: blinkAt(t, seed); Hana: NO blink from stage 1.5 on (it is ignored there).
//   tear  0..1 (one number or [screen left eye, screen right eye]): the drop wells, runs down the cheek (1 = at the jaw). snow 0..1 on hair and lashes. shake 0..1 = one head shake "no" (24-30 f).
//   past  (t) => ({ x, y, yaw, roll }) = the same head at an earlier time: plaits swing behind it (5-8 f, one overshoot). Leave out = a slow sway only.
//   rim   { side: -1 | 1, col, a }: a 4 px light edge on hair and face of that SCREEN side.
//   stage (Hana) 1 living, rosy | 1.5 a little pale | 2 grey blue, frost on lashes and plaits, eyes a little too big | 3 colder, round eyes with a small iris, smile a little too wide. Any value between = a blend.
//   plait (Hana) { len: 1, lean: hh the tips drift to screen right, front: [L, R] 1 | 0 = hangs before | behind the shoulder }      hand: x, y, k: a plait never touches the ground
//   at = { crown, chin, mouth, eyeL, eyeR (screen left / right), ear, neckTop, cheekL, cheekR, tieL, tieR } screen px
//   puff({ x, y, k, u 0..1, dir 1 | -1, seed }) -> svg: one white breath from the mouth, rises and thins out (outside only; never Hana after shot 9, never Teke Teke). breathAt(t, seed) -> u of the running breath, 3.4 s
// ===================================================================
import * as TT from "../../legend-tt-look.mjs";
import { logHead } from "../../limbs.mjs";
import { skin as skinOf } from "./tt-hands.mjs";
const { M, E, lerp, clamp, hash, mix, uid } = TT, D2R = Math.PI / 180;
const R1 = (v) => { const q = Math.round(v * 10) / 10; return Object.is(q, -0) ? 0 : q; };
const sm = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); };

// ---------- drawing (screen px)
// a closed or open curve through typed points, corners = indices that stay sharp
export function curve(pts, corners = [], closed = true, ten = 1) {
  const N = pts.length, C = new Set(corners), at = (i) => pts[(i + N) % N]; let px = R1(pts[0][0]), py = R1(pts[0][1]), d = `M${px} ${py}`; const g = (v) => { const q = R1(v); return q < 0 ? `${q}` : ` ${q}`; };
  const tan = (i, side) => { const open = !closed && (i === 0 || i === N - 1); if (C.has(i) || open) { const j = i + side, q = at(j), z = at(i), n2 = at(j + side), c = [(q[0] - z[0]) * side, (q[1] - z[1]) * side]; if (C.has((j + N) % N) || (!closed && (j <= 0 || j >= N - 1))) return c; const m = [(n2[0] - z[0]) / 2 * side, (n2[1] - z[1]) / 2 * side]; return [c[0] * 1.5 - m[0] * .5, c[1] * 1.5 - m[1] * .5]; } const a = at(i - 1), b = at(i + 1); return [(b[0] - a[0]) / 2, (b[1] - a[1]) / 2]; };
  for (let i = 0; i < (closed ? N : N - 1); i++) {
    const p = at(i), q = at(i + 1), j = (i + 1) % N, a = tan(i, 1), b = tan(j, -1), L = Math.hypot(q[0] - p[0], q[1] - p[1]), cap = (v) => { const l = Math.hypot(v[0], v[1]) || 1, s = Math.min(1, L * 1.25 / l) * ten / 3; return [v[0] * s, v[1] * s]; }, A = cap(a), B = cap(b), ex = R1(q[0]), ey = R1(q[1]);
    d += "c" + (g(p[0] + A[0] - px) + g(p[1] + A[1] - py) + g(q[0] - B[0] - px) + g(q[1] - B[1] - py) + g(ex - px) + g(ey - py)).trimStart(); px = ex; py = ey;
  }
  return closed ? d + "Z" : d;
}
export function brush(pts, ws, col, op = 1) {
  const N = pts.length, A = [], B = []; for (let i = 0; i < N; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(N - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, w = Math.max(.3, ws[i]) / 2; A.push([pts[i][0] - dy / l * w, pts[i][1] + dx / l * w]); B.push([pts[i][0] + dy / l * w, pts[i][1] - dx / l * w]); }
  return `<path d="${curve(A.concat(B.reverse()), [0, N - 1, N, 2 * N - 1])}" fill="${col}"${op < 1 ? ` opacity="${R2(op)}"` : ""}/>`;
}
const R2 = (v) => Math.round(v * 100) / 100;
export const fillP = (d, c, op = 1) => op <= .01 ? "" : `<path d="${d}" fill="${c}"${op < 1 ? ` opacity="${R2(op)}"` : ""}/>`;
export const line = (d, w, c = E.ink) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${R1(w)}" stroke-linejoin="round" stroke-linecap="round"/>`;
export const both = (d, c, w, i = E.ink) => `<path d="${d}" fill="${c}" stroke="${i}" stroke-width="${R1(w)}" stroke-linejoin="round"/>`;
const poly = (p) => "M" + p.map(([x, y]) => `${R1(x)} ${R1(y)}`).join("L") + "Z";
const oval = (cx, cy, rx, ry, rot = 0) => { const c = Math.cos(rot), s = Math.sin(rot); return Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4, x = Math.cos(a) * rx, y = Math.sin(a) * ry; return [cx + x * c - y * s, cy + x * s + y * c]; }); };
const blob = (cx, cy, rx, ry, seed, amp = .1, N = 9) => Array.from({ length: N }, (_, i) => { const a = i / N * Math.PI * 2, r = 1 + (hash(seed + i * 3.7) * 2 - 1) * amp; return [cx + Math.cos(a) * rx * r, cy + Math.sin(a) * ry * r]; });
export function blinkAt(t, seed = 1) {   // one blink per 2.2-4.8 s slot, 7 f long
  const S = 3.4, i = Math.floor(t / S); let v = 0; for (const j of [i - 1, i]) { const t0 = (j + .1 + .75 * hash(seed * 3.1 + j * 7.7)) * S, u = (t - t0) * 30; if (u > 0 && u < 8) v = Math.max(v, u < 3 ? sm(0, 3, u) : 1 - sm(3.6, 8, u)); } return v;
}

// ---------- outlines (hh, origin = head centre) at these yaws; minus yaw = mirrored
const YAWS = [0, 35, 60, 90, 135, 180];
// skin, 20 points: 0 top, 1-9 far side down (1 forehead 2 brow 3 bridge 4 nose tip 5 nose base 6 upper lip 7 mouth 8 lower lip 9 chin front), 10 chin, 11-19 near side up. sym = give the far side, mirror it
const sym = (a, N) => { const o = a.slice(); for (let i = a.length; i < N; i++) { const [x, y, c] = a[N - i]; o.push([-x, y, c]); } return o; };
const BACKSKIN = sym([[0, -.2], [.1, -.18], [.18, -.1], [.2, -.03], [.21, .05], [.21, .12], [.2, .18], [.18, .22], [.15, .26], [.1, .3], [0, .33]], 20);
const BASESKIN = [
  sym([[0, -.4], [.225, -.31], [.3, -.13], [.318, -.03], [.326, .06], [.324, .14], [.312, .21], [.288, .285], [.243, .36], [.155, .445], [0, .497]], 20),
  [[.02, -.4], [.235, -.32], [.33, -.14], [.35, -.045], [.358, .05], [.356, .13], [.344, .2], [.322, .275], [.284, .352], [.215, .438], [.095, .495], [-.03, .482], [-.128, .437], [-.202, .366], [-.246, .285], [-.268, .195], [-.272, .1], [-.262, 0], [-.235, -.14], [-.14, -.32]],
  [[.08, -.4], [.25, -.31], [.335, -.14], [.338, -.04], [.352, .06], [.358, .14], [.348, .205], [.335, .28], [.31, .355], [.255, .445], [.15, .498], [.045, .485], [-.03, .445], [-.09, .385], [-.13, .31], [-.152, .21], [-.155, .1], [-.14, 0], [-.1, -.14], [-.02, -.32]],
  [[.1, -.38], [.24, -.29], [.303, -.12], [.3, -.03], [.382, .16], [.342, .205], [.355, .262], [.328, .305], [.34, .35], [.305, .45], [.215, .498], [.115, .485], [.03, .445], [-.04, .39], [-.085, .31], [-.1, .21], [-.095, .1], [-.07, 0], [-.02, -.14], [.03, -.3]],
  [[.25, -.3], [.3, -.23], [.335, -.12], [.345, -.03], [.36, .06], [.364, .14], [.355, .21], [.335, .285], [.305, .355], [.25, .42], [.2, .435], [.17, .42], [.15, .38], [.14, .32], [.135, .25], [.135, .18], [.14, .1], [.15, 0], [.17, -.12], [.2, -.23]],
  BACKSKIN];
const shape = (f) => BASESKIN.map((a, j) => j > 4 ? a : a.map(([x, y]) => [x * f(y, j), y]));
const MSKIN = shape((y) => 1.03 + .075 * sm(.08, .32, y) - .02 * sm(.42, .5, y)), HSKIN = shape((y) => .985 - .03 * sm(.1, .42, y)), GSKIN = shape((y) => 1.03 + .13 * sm(.12, .4, y));
// outer hair, 14 points: 0 crown, 1-5 far side down, 6 far low, 7 under, 8 near low, 9-13 near side up
const MCAP = [
  sym([[0, -.5], [.17, -.485], [.325, -.4], [.42, -.25], [.462, -.05], [.482, .14], [.515, .285], [0, .32]], 14),
  [[.03, -.507], [.19, -.475], [.325, -.375], [.395, -.22], [.41, -.05], [.412, .1], [.42, .235], [0, .32], [-.56, .335], [-.572, .16], [-.565, -.03], [-.515, -.21], [-.41, -.37], [-.21, -.48]],
  [[.04, -.507], [.2, -.475], [.325, -.385], [.385, -.25], [.37, -.08], [.33, .06], [.3, .18], [0, .32], [-.555, .345], [-.585, .17], [-.58, -.03], [-.525, -.21], [-.425, -.365], [-.225, -.48]],
  [[.05, -.505], [.21, -.477], [.33, -.4], [.392, -.28], [.385, -.17], [.32, -.08], [.18, .08], [0, .32], [-.505, .36], [-.572, .18], [-.58, -.03], [-.53, -.21], [-.43, -.37], [-.24, -.477]],
  [[0, -.505], [.17, -.483], [.325, -.395], [.42, -.25], [.462, -.05], [.478, .13], [.49, .275], [.05, .4], [-.51, .36], [-.555, .17], [-.555, -.03], [-.5, -.2], [-.4, -.36], [-.22, -.477]],
  sym([[0, -.5], [.17, -.487], [.325, -.405], [.425, -.25], [.47, -.05], [.49, .15], [.515, .31], [0, .37]], 14)];
const HCAP = [
  sym([[0, -.5], [.165, -.485], [.31, -.4], [.395, -.25], [.425, -.06], [.41, .12], [.34, .29], [0, .36]], 14),
  [[.03, -.507], [.19, -.47], [.315, -.365], [.38, -.215], [.388, -.05], [.355, .11], [.25, .26], [0, .34], [-.33, .37], [-.455, .23], [-.52, .04], [-.515, -.16], [-.415, -.36], [-.21, -.478]],
  [[.04, -.507], [.2, -.472], [.32, -.38], [.385, -.25], [.38, -.1], [.32, .04], [.22, .18], [0, .34], [-.3, .38], [-.45, .25], [-.535, .06], [-.535, -.15], [-.435, -.355], [-.23, -.478]],
  [[.05, -.505], [.21, -.475], [.32, -.4], [.375, -.3], [.355, -.19], [.28, -.08], [.18, .03], [0, .3], [-.25, .38], [-.43, .27], [-.54, .08], [-.545, -.14], [-.45, -.355], [-.24, -.475]],
  [[0, -.505], [.17, -.48], [.32, -.39], [.405, -.25], [.425, -.07], [.4, .08], [.3, .24], [.05, .4], [-.22, .4], [-.4, .28], [-.51, .1], [-.52, -.12], [-.43, -.33], [-.22, -.475]],
  sym([[0, -.5], [.16, -.487], [.31, -.405], [.4, -.26], [.43, -.07], [.42, .1], [.32, .29], [0, .4]], 14)];
const GCAP = HCAP.map((a) => a.map(([x, y]) => [x * .955, y > 0 ? y * .9 : y]));
// hairline, SIGNED points on the head (x right at yaw 0, y, z = toward us, 1 = corner): it slides over the skull with any yaw; the last 7 close it over the top
const TOP = [[.37, -.12, -.06], [.31, -.3, 0], [.16, -.425, .1], [0, -.45, .13], [-.16, -.425, .1], [-.31, -.3, 0], [-.37, -.12, -.06]], RT = (L) => { const h = L.slice(0, -1).map(([x, y, z, c]) => [-x, y, z, c]).reverse(); return [...L, ...h, ...TOP]; };
const FR = -.12;   // the straight fringe
const MLINE = RT([[-.45, .285, -.12, 1], [-.315, .318, .03, 1], [-.27, .12, .13], [-.262, -.02, .17], [-.25, FR - .005, .2, 1], [-.17, FR + .006, .27], [-.08, FR + .01, .315], [0, FR + .012, .33]]);
const HLINE = RT([[-.306, .19, -.05, 1], [-.29, .09, .03], [-.268, -.01, .13], [-.2, -.13, .235], [-.105, -.235, .3], [0, -.345, .335, 1]]);
const GLINE = RT([[-.325, .06, -.05, 1], [-.3, -.06, .06], [-.262, -.17, .17], [-.15, -.272, .27], [0, -.322, .32]]);
const NOTCH = [[-.13, .02, .13], [.035, .024, .165], [.15, .018, .115]];   // cuts in the fringe: x, half width at the edge, height
// light strokes in the hair: [lon, lat] degrees on the hair ball (lon 0 = front, 90 = screen right at yaw 0), + width
const MSHEEN = [[.075, [-20, 72], [-52, 62], [-80, 42], [-94, 18], [-99, -10]], [.032, [-34, 48], [-58, 38], [-76, 18], [-84, -4]], [.03, [-10, 62], [-22, 48], [-28, 34], [-30, 24]], [.026, [14, 60], [22, 46], [26, 32], [27, 22]], [.075, [24, 72], [54, 62], [80, 42], [94, 18], [99, -10]], [.032, [42, 46], [62, 36], [78, 18], [86, -4]], [.06, [-124, 60], [-136, 36], [-140, 10], [-142, -24]], [.06, [124, 60], [136, 36], [140, 10], [142, -24]], [.05, [-160, 52], [-166, 26], [-167, -6], [-167, -26]], [.05, [160, 52], [166, 26], [167, -6], [167, -26]]];
const HSHEEN = [[.07, [-14, 70], [-44, 56], [-72, 36], [-88, 14], [-92, -6]], [.036, [-22, 48], [-46, 34], [-66, 14], [-76, -6]], [.028, [-30, 80], [-78, 68], [-104, 46], [-110, 26]], [.07, [14, 70], [44, 56], [72, 36], [88, 14], [92, -6]], [.036, [22, 48], [46, 34], [66, 14], [76, -6]], [.028, [34, 80], [78, 68], [104, 46], [110, 26]], [.055, [-122, 58], [-134, 36], [-140, 12], [-146, -14]], [.055, [122, 58], [134, 36], [140, 12], [146, -14]], [.045, [-158, 50], [-162, 28], [-160, 2]], [.045, [158, 50], [162, 28], [160, 2]]];

// ---------- who
const COMMON = { eye: [.153, .098], eyeW: .22, eyeH: .134, lift: .018, iris: .057, lash: .025, wing: .85, brow: [[.252, -.03], [.205, -.056], [.15, -.066], [.1, -.054], [.058, -.03]], browW: .02, ear: [.345, .12, -.1], earR: .098, mouth: .333, mouthW: .07, noseY: .012, lipW: .013, lip: .5 };
const MIKA = { ...COMMON, who: "mika", skin: MSKIN, cap: MCAP, line: MLINE, sheen: MSHEEN, bob: true, eyeW: .222, mouth: .335 };
const HANA = { ...COMMON, who: "hana", skin: HSKIN, cap: HCAP, line: HLINE, sheen: HSHEEN, eye: [.15, .085], eyeW: .218, eyeH: .126, brow: [[.25, -.065], [.203, -.1], [.148, -.111], [.098, -.098], [.056, -.07]], mouth: .328, mouthW: .076, spot: [.205, .215] };
const GRAN = { ...COMMON, who: "gran", skin: GSKIN, cap: GCAP, line: GLINE, sheen: HSHEEN, eye: [.148, .062], eyeW: .186, eyeH: .088, lift: -.008, iris: .046, lash: .02, wing: .1, browW: .026, brow: [[.256, -.052], [.206, -.076], [.15, -.082], [.1, -.072], [.056, -.052]], ear: [.342, .1, -.1], earR: .112, mouth: .322, mouthW: .076, noseY: .006, lip: .35, age: 1.1, bun: true };

// ---------- expressions. open = upper lid, low = lower lid pushed up, arc = where shut lids meet (+1 a happy bow, -1 a resting one), bi / bo / ba = brow inner / outer / arch lift (+ up), kn = brows drawn together,
//   mo = mouth open, ms = corners (+ smile, - down), mw = width, mr = roundness, mx = one-sided corner, tk = how far talk opens the mouth, sq = square crying mouth, te = teeth, bl = blush, iris = size, lx / ly = its own look, skew = one brow higher
export const B0 = { open: 1, low: 0, arc: -.35, bi: 0, bo: 0, ba: 0, kn: 0, mo: 0, ms: .3, mw: 1, mr: 0, mx: 0, sq: 0, te: 0, bl: .5, iris: 1, lx: 0, ly: 0, wet: 0, tk: 1, skew: 0 };
export const MIKA_EXPR = {
  calm: {}, laugh: { open: 0, arc: 1, mo: .062, ms: 1.5, mw: 1.35, te: 1, bi: .014, bl: 1 }, listen: { open: 1.02, bi: .012, ms: .05, mw: .8, ly: .5, bl: .4 },
  terror: { open: 1.42, low: -.35, bi: .066, bo: .004, ba: .014, mo: .022, ms: -.4, mw: .56, mr: .5, iris: .66, bl: 0 }, idea: { open: 1.06, bi: .022, bo: -.006, mo: .016, ms: -.12, mw: .66, mr: .4, iris: .94, bl: .15 },
  blurt: { open: 1.16, bi: .05, bo: -.014, mo: .05, ms: -.3, mw: .8, mr: .4, iris: .86, bl: .2, tk: 1.2 }, shame: { open: .72, low: .1, bi: .05, bo: -.028, ms: -.5, mw: .7, ly: .8, bl: .9 },
  joycry: { open: .8, low: .28, arc: 1, bi: .05, bo: -.01, mo: .05, ms: 1.35, mw: 1.25, te: 1, wet: 1, bl: 1 }, uneasy: { open: 1.02, bi: .042, bo: -.02, ms: -.4, mw: .68, iris: .94, bl: .25 },
  blank: { open: .94, bi: -.004, bo: -.004, ms: -.04, mw: .72, bl: .05, iris: .96 }, relief: { open: 0, arc: -.75, bi: .024, bo: -.012, mo: .018, ms: .5, mw: .8, mr: .4, bl: .7 },
  broken: { open: .82, low: .2, bi: .072, bo: -.034, kn: .006, mo: .04, ms: -1.15, mw: .95, sq: .6, wet: 1, bl: .7 }, wonder: { open: 1.16, bi: .034, bo: .012, ba: .01, mo: .024, ms: -.05, mw: .56, mr: .7, iris: 1.02, bl: .5 },
  scream: { open: 0, arc: .55, bi: -.03, bo: -.01, kn: .03, mo: .13, ms: -.6, mw: 1.1, mr: .5, sq: .5, te: .6, bl: .9, tk: .4 }, hopeful: { open: 1.1, low: .04, bi: .044, bo: -.002, mo: .012, ms: .75, mw: .95, wet: .7, bl: .7 },
  stare: { open: 1.26, low: -.15, bi: .04, bo: .002, mo: .012, ms: -.2, mw: .62, mr: .4, iris: .8, bl: .05 }, cry: { open: .66, low: .3, bi: .075, bo: -.036, kn: .008, mo: .055, ms: -1.3, mw: 1.1, sq: .7, wet: 1, bl: 1 },
};
export const HANA_EXPR = {
  calm: { ms: .5 }, smile: { open: .92, low: .12, ms: 1.05, mw: 1.05, bi: .006, bl: .8 }, laugh: { open: 0, arc: 1, mo: .06, ms: 1.5, mw: 1.35, te: 1, bi: .014, bl: 1 }, puzzled: { open: 1.08, bi: .026, bo: -.008, mo: .012, ms: -.1, mw: .62, mr: .4, skew: .8, bl: .4 },
  hurt: { open: .98, low: .1, bi: .07, bo: -.03, mo: .014, ms: -.65, mw: .74, wet: 1, bl: .4 }, kindSmile: { open: .96, low: .1, bi: .012, bo: 0, ms: 1.15, mw: 1.12, bl: .6 }, smileGone: { open: .92, bi: .012, bo: -.012, ms: -.14, mw: .84, bl: .2 },
  advise: { open: .9, low: .08, bi: .03, bo: -.004, ms: .7, mw: .95, skew: .4, bl: .5 }, cheerful: { open: .8, low: .26, arc: 1, mo: .03, ms: 1.4, mw: 1.2, te: 1, bi: .016, bl: .8 }, open: { open: 1.04, bi: .034, bo: -.008, ms: .22, mw: .84, bl: .4 },
  calmKind: { open: .92, low: .06, bi: .02, bo: -.002, ms: .72, mw: 1, bl: .3 }, watch: { open: 1.02, ms: .3, mw: .9, bl: .2 }, wait: { open: .9, low: .1, ms: .85, mw: 1.02, bi: .01, bl: .35 }, playful: { open: .9, low: .16, ms: 1.2, mw: 1.1, mx: .3, skew: .9, bi: .01, bo: .006, bl: .5 },
  sad: { open: .96, low: .08, bi: .066, bo: -.028, mo: .006, ms: -.62, mw: .74, wet: .6, bl: .15 }, talkless: { open: 1.0, ms: .02, mw: .8, bl: .2 }, scared: { open: 1.26, bi: .062, bo: -.008, mo: .04, ms: -.4, mw: .6, mr: .7, iris: .76, bl: .1 },
};
export const GRAN_EXPR = {
  calm: { open: .86, ms: 0 }, grave: { open: .88, bi: -.012, bo: -.01, kn: .012, ms: -.42, mw: .86, bl: 0 }, dread: { open: 1.4, low: -.3, bi: .05, bo: -.006, kn: .008, mo: .026, ms: -.5, mw: .7, mr: .45, iris: .82, bl: 0 },
  relieved: { open: .56, low: .2, bi: .034, bo: -.014, ms: .5, mw: .95, bl: .4 }, heavy: { open: .62, low: .05, bi: .036, bo: -.03, ms: -.5, mw: .84, ly: .5, bl: 0 }, tender: { open: .68, low: .22, arc: .6, bi: .03, bo: -.012, ms: .8, mw: 1.05, bl: .5 },
};
const TABLES = { mika: MIKA_EXPR, hana: HANA_EXPR, gran: GRAN_EXPR };
function expression(who, e) {
  const T = TABLES[who], one = (q) => { if (q && typeof q === "object" && q.from !== undefined) return expression(who, q); const nm = typeof q === "string" ? q : q?.name ?? "calm"; if (!T[nm]) throw new Error(`tt-heads: ${who} has no expr "${nm}" (have ${Object.keys(T).join(", ")})`); return { ...B0, ...T[nm], ...(q && typeof q === "object" ? q : {}) }; };
  if (e && typeof e === "object" && e.from !== undefined) { const a = one(e.from), b = one(e.to), u = clamp(e.u ?? 0), o = {}; for (const q of Object.keys(a)) if (typeof a[q] === "number") o[q] = lerp(a[q], b[q] ?? a[q], u); return o; }
  return one(e);
}
const keyed = (T, a) => { let i = 0; while (i < YAWS.length - 2 && a > YAWS[i + 1]) i++; const u = clamp((a - YAWS[i]) / (YAWS[i + 1] - YAWS[i])); return T[i].map((p, j) => [lerp(p[0], T[i + 1][j][0], u), lerp(p[1], T[i + 1][j][1], u)]); };
const surf = (x, y) => .335 * Math.sqrt(Math.max(.04, 1 - (x / .36) ** 2)) * (1 - .3 * ((y - .08) / .5) ** 2);   // depth of the front of the face
const ballPts = (L) => L.map(([lo, la]) => { const c = Math.cos(la * D2R); return [Math.sin(lo * D2R) * c * .375, -.055 - Math.sin(la * D2R) * .41, Math.cos(lo * D2R) * c * .44 - .02]; });
function ballStroke(G, L, w, sx = 1) { const q = ballPts(L).map(([x, y, z]) => [x * sx, y, z]), v = q.map((p) => sm(-.02, .14, G.Z(p))), N = q.length, ws = q.map((_, i) => (i === 0 || i === N - 1 ? .1 : 1) * w * G.k * v[i]); let i0 = 0, i1 = N - 1; while (i0 < i1 && ws[i0 + 1] < .6) i0++; while (i1 > i0 && ws[i1 - 1] < .6) i1--; return i1 - i0 < 1 ? null : { pts: q.slice(i0, i1 + 1).map((p) => G.Q(p)), ws: ws.slice(i0, i1 + 1) }; }
function geo(o) {
  const k = o.k ?? 200; let yaw = (((o.yaw ?? 0) + 540) % 360 + 360) % 360 - 180; if (yaw === -180) yaw = 180;
  if (o.shake) { const u = clamp(o.shake); yaw += 15 * Math.sin(u * Math.PI * 4) * sm(0, .12, u) * (1 - sm(.6, 1, u) * .8) * (1 - sm(.92, 1, u)); }
  const s = yaw < 0 ? -1 : 1, a = Math.abs(yaw), roll = o.roll ?? 0, pitch = o.pitch ?? 0, cr = Math.cos(roll * D2R), sr = Math.sin(roll * D2R), cp = Math.cos(pitch * D2R), sp = Math.sin(pitch * D2R), cy = Math.cos(yaw * D2R), sy = Math.sin(yaw * D2R);
  const put = (x, y) => [o.x + (x * cr - y * sr) * k, o.y + (x * sr + y * cr) * k], P = ([x, y], z = 0) => put(x * s, y * cp + z * sp), Z = ([x, , z]) => (z - .04) * cy - x * sy, Q = ([x, y, z]) => put(x * cy + (z - .04) * sy, y * cp + Z([x, y, z]) * sp), F = ([x, y], up = 0) => Q([x, y, surf(x, y) + up]);
  return { k, yaw, s, a, roll, pitch, P, Q, Z, F, put, lw: Math.max(3.2, .021 * k), cy, sy };
}
const SKZ = [.15, .14, .1, .08, .07, .07, .07, .08, .09, .1, .11, .1, .08, .06, .04, .02, 0, 0, .05, .1];
const lerpP = (p, q, u) => [lerp(p[0], q[0], u), lerp(p[1], q[1], u)];

function head(o, C) {
  const G = geo(o), { k, a, s, P, Q, Z, F, lw } = G, st = C.who === "hana" ? o.stage ?? 1 : 1, s2 = sm(1.5, 2, st), s3 = sm(2, 3, st), X = { ...expression(C.who, o.expr) }, seed = o.seed ?? 1, t = o.t ?? 0, at = {}, gran = C.who === "gran";
  if (st > 1) { X.bl *= 1 - sm(1, 1.8, st); X.open = X.open * (1 + .06 * s2 + .1 * s3) + (X.open > .3 ? .02 * s2 + .06 * s3 : 0); X.low *= 1 - .6 * s3; X.iris *= 1 - .05 * s2 - .2 * s3; if (X.ms > .4) { X.mw *= 1 + .05 * s2 + .75 * s3; X.ms *= 1 + .25 * s3; } }
  const sk0 = skinOf(C.who, st), skin = sk0.f, skinS = sk0.s, skinL = sk0.l, hair = gran ? M.ghair : mix(M.hair, M.thair, s3 * .6), hairS = gran ? M.ghairS : M.hairS, sheen = gran ? mix(M.ghair, E.white, .45) : mix(M.sheen, M.tsheen, .8 * s3), CC = { ...C, skinS, skin, lipC: mix(M.lip, "#5a6a94", .9 * sm(1.4, 2, st)), st, s2, s3 };
  const talk = clamp(o.talk ?? 0), blink = st >= 1.45 ? 0 : clamp(o.blink ?? 0), mo = X.mo + talk * .056 * X.tk;
  // ---- outer hair
  const cap = keyed(C.cap, a), lag = tipLag(o, k), capP = cap.map((p, i) => { const q = P(p, i > 3 && i < 11 ? -.1 : -.05); return C.bob && i > 4 && i < 10 ? [q[0] + lag * (i === 7 ? .4 : 1), q[1]] : q; }), capD = curve(capP, [6, 8]);
  let cp = both(capD, hair, lw * 1.05);
  let bunB = "", bunF = ""; const faceUnder = a > 108;
  if (C.bun) { const c = [0, -.47, -.43], b = Q(c), r = .17 * k, d = curve(oval(...b, r, r * .92, .3)), g = both(d, hair, lw) + brush([[-.1, -.05], [-.02, -.1], [.08, -.06]].map(([x, y]) => [b[0] + x * k * s, b[1] + y * k]), [.004, .02, .003].map((v) => v * k), sheen) + brush([[-.1, .05], [.0, .0], [.1, .05]].map(([x, y]) => [b[0] + x * k * s, b[1] + y * k]), [.003, .013, .003].map((v) => v * k), hairS) + brush([[-.08, .1], [.0, .06], [.08, .1]].map(([x, y]) => [b[0] + x * k * s, b[1] + y * k]), [.003, .01, .003].map((v) => v * k), hairS); if (Z(c) > .1) bunF = g; else bunB = g; }
  // ---- ears
  const ear = (sd) => {
    const c = [sd * C.ear[0], C.ear[1], C.ear[2]], w = .62 + .38 * Math.abs(G.sy), cr = Math.cos(G.roll * D2R), sr = Math.sin(G.roll * D2R), p = (u, v) => { const q = Q(c), x = u * (sd === -s ? -s : s) * w * C.earR * k, y = v * C.earR * k; return [q[0] + x * cr - y * sr, q[1] + x * sr + y * cr]; };
    return both(curve([[-.5, -.6], [0, -1.02], [.62, -.92], [1, -.35], [.86, .35], [.45, .95], [-.05, 1.12], [-.5, .75]].map(([u, v]) => p(u, v))), skin, lw * .9) + brush([[.05, -.55], [.45, -.6], [.6, -.2], [.4, .2], [.12, .35]].map(([u, v]) => p(u, v)), [.003, .009, .011, .009, .002].map((v) => v * k), mix(skinS, E.ink, .45));
  };
  at.ear = Q([-s * C.ear[0], C.ear[1], C.ear[2]]);
  const ears = C.bob ? "" : a < 150 ? (a < 32 ? ear(s) : "") + ear(-s) : "", earsB = !C.bob && a >= 150 ? ear(-s) + ear(s) : "";
  // ---- the hair that lies over the face
  const LN = C.line.length - 7, lco = C.line.map((p, i) => p[3] ? i : -1).filter((i) => i >= 0), sk = keyed(C.skin, a).map((p) => [...p]), edge = sk[2][0] + .045, ty = lerp(0, -.17, sm(45, 88, a)), fw = sm(3, 20, a);
  // a point that turns past the far edge of the face slides out into the hair behind it (never folds back over the eye)
  const onHead = (p) => { const z = Z(p), v = Q(!C.bob && p[2] > .27 && a > 28 ? [p[0], lerp(p[1], Math.min(p[1], -.19), sm(28, 62, a)), p[2]] : p); if (C.bob && p[1] > 0) v[0] += lag * clamp(p[1] * 3); const far = (p[0] * s > 0 ? sm(.17, 0, z) : a > 90 ? sm(0, -.12, z) : 0) * fw; if (far <= 0) return v; const y0 = Math.min(p[1], C.bob ? Math.min(FR, ty) : ty), T = P([Math.max(edge - Math.max(0, -.2 - y0) * .55, .1), y0], .05); return [lerp(v[0], T[0], far), lerp(v[1], T[1], far)]; };
  let fr = "", lp = null;
  if (a < 150) {
    lp = C.line.map(onHead); const farOf = (p) => (p[0] * s > 0 ? sm(.17, 0, Z(p)) : 0) * fw, cutF = (L) => { let i0 = 0, i1 = LN; while (i0 < LN - 3 && farOf(C.line[i0]) > .85) i0++; while (i1 > 3 && farOf(C.line[i1 - 1]) > .85) i1--; return L.slice(i0, i1); }; const LL = lp.slice(0, LN); fr = fillP(curve(lp, lco), hair) + (gran ? "" : fillP(curve([...LL.slice(1, -1).map(([x, y]) => [x, y]), ...LL.slice(1, -1).reverse().map(([x, y]) => [x - s * .012 * k, y - .03 * k])], []), hairS, .8)) + line(curve(cutF(LL), [], false), lw * .8);
    if (C.bob) for (const [x, w, h] of NOTCH) { const z = Z([x, FR, .32]), v = sm(.02, .14, z); if (v < .05) continue; const p = (dx, dy) => onHead([x + dx, FR + .012 + dy, .32 - (x + dx) ** 2 * 1.6]), A = p(-w * v, .012), B = p(w * v, .012), T = p(w * .5 * v - s * .01, -h); fr += fillP(curve([A, T, B], [0, 1, 2]), mix(skin, skinS, .25)) + brush([A, lerpP(A, T, .5), T], [.8, .7, .1].map((q) => q * lw * .7), E.ink) + brush([B, lerpP(B, T, .5), T], [.5, .4, .1].map((q) => q * lw * .7), E.ink); }
    if (C.who === "hana" && a < 80) { const L = [[0, -.345, .335], [0, -.43, .24], [0, -.49, .1]].map((p) => Q(p)); fr += brush(L, [.01, .008, .002].map((v) => v * k), mix(skin, skinS, .4), 1 - sm(55, 80, a)); }
    if (C.who === "hana") for (const [d, w] of [[.02, .012], [.045, .008]]) for (const sd of [-1, 1]) { const L = [[sd * (.03 + d), -.36 - d * .2, .33], [sd * (.13 + d), -.24 - d, .3], [sd * (.225 + d * .8), -.12 - d, .22], [sd * (.29 + d * .4), .0 - d, .1]]; if (Z(L[2]) > .05) fr += brush(L.map(onHead), [.1, 1, .9, .1].map((v) => v * w * k), sheen, .75); }
  }
  if (C.who === "hana" && s2 > .05 && a < 110) for (const [w, ...L] of [[.02, [.02, -.36, .33], [-.07, -.2, .34], [-.085, .0, .345], [-.06, .09, .35]], [.016, [.05, -.35, .33], [.12, -.21, .32], [.165, -.06, .29], [.16, .04, .3]], [.022, [.2, -.16, .24], [.275, 0, .15], [.262, .2, .15], [.225, .33, .16]]]) { if (Z(L[1]) < .06) continue; const u = L === 0 ? 0 : s2 * .35 + s3 * .65, q = L.map((p) => Q(p)); const e = lerpP(q[2], q[3], u); q[3] = [e[0] + lag * 1.4, e[1]]; fr += brush(q, [.6, 1, .8, .06].map((v) => v * w * k * u), hair); }
  // ---- the face
  const jd = mo * .32; [[8, .3], [9, .8], [10, 1], [11, .9], [12, .5], [13, .2]].forEach(([i, w]) => { sk[i][1] += jd * w; });
  const skP = sk.map((p, i) => P(p, SKZ[i])); let f = "";
  for (const sd of [-1, 1]) at[sd * (G.cy >= 0 ? 1 : 1) < 0 ? "eyeL" : "eyeR"] = F([C.eye[0] * sd, C.eye[1]]);
  if (a < 150) {
    const d = curve(skP), id = uid("f"), n0 = sm(4, 26, a); f += `<clipPath id="${id}"><path d="${d}"/></clipPath>` + fillP(d, skin); let inn = "";
    // light on the cheek and nose side, one hard shadow under the hair and down the near jaw
    if (gran) inn += fillP(curve([[.3, .06], [.31, .16], [.27, .28], [.17, .36], [.21, .25], [.23, .12]].map(([x, y]) => P([sk[4][0] - .358 + x * (1 - .25 * sm(35, 90, a)), y], .1))), skinL, .3);
    const dy = .05 * k; inn += fillP(curve([...lp.slice(0, LN).map(([x, y]) => [x + s * .012 * k, y + dy]), ...lp.slice(LN)], lco), skinS, .5);
    const e = [18, 17, 16, 15, 14, 13, 12, 11], out = e.map((i) => skP[i]), into = e.slice().reverse().map((i, j) => P([sk[i][0] + [.02, .028, .038, .044, .044, .038, .03, .015][j] * n0, sk[i][1] - [0, .02, .02, .015, .01, 0, 0, 0][j]], SKZ[i])); if (n0 > .05) inn += fillP(curve(out.concat(into), [0, 7, 8, 15]), skinS, .5);
    for (const sd of [-1, 1]) { const b = F([sd * .215, .225]), vis = sm(-.02, .12, Z([sd * .2, .22, .25])); inn += fillP(curve(blob(...b, .078 * k * (.4 + .6 * vis), .048 * k, seed + sd, .08)), M.blush, X.bl * .24 * vis); at[sd < 0 ? "cheekL" : "cheekR"] = b; }
    if (gran) for (const sd of [-1, 1]) { const v = sm(0, .12, Z([sd * .2, .25, .29])); if (v > .1) inn += fillP(curve([[.2, .2], [.255, .22], [.25, .32], [.2, .38], [.185, .3]].map(([x, y]) => F([sd * x, y]))), skinS, .1 * v); }
    if (s2 > .02) for (const sd of [-1, 1]) if (Z([sd * .15, .1, .28]) > .02) inn += fillP(curve(oval(...F([sd * .15, C.eye[1] + .022]), .135 * k * (.45 + .55 * sm(0, .25, Z([sd * .15, .1, .28]))), .108 * k)), skinS, .3 * s2);   // the cold sits round the eyes
    let feat = ""; if (s3 > .02) feat += cracks(G, seed, s3, skinL);
    for (const sd of [-1, 1]) if (sm(-.03, .06, Z([sd * C.eye[0], C.eye[1], .28])) > .1) feat += eye(CC, G, X, sd, blink, o);
    feat += nose(CC, G) + ages(CC, G, X) + mouth(CC, G, X, mo, talk);
    if (C.spot) { const c = [...C.spot, .27], v = sm(.0, .06, Z(c)); if (v > .05) { const p = F(C.spot); feat += fillP(curve(oval(p[0], p[1], .0145 * k * (.5 + .5 * v), .0145 * k)), E.ink); } }
    f += `<g clip-path="url(#${id})">${inn}${feat}${o.rim ? rimFace(o.rim, skP, s, k) : ""}</g>`;
    const w = skP.map((_, i) => lw * (i <= 10 ? 1 : i < 14 ? 1.05 : i === 14 ? lerp(1, .8, n0) : lerp(.9, i === 15 ? .3 : 0, n0))); f += brush(skP.slice(1), w.slice(1), E.ink);
    for (const sd of [-1, 1]) if (sm(-.05, .05, Z([sd * .15, -.1, .3])) > .1) f += brow(CC, G, X, sd, blink);
    const T = Array.isArray(o.tear) ? o.tear : [o.tear ?? 0, (o.tear ?? 0) * .82]; for (const sd of [-1, 1]) if (a < 105 && Z([sd * .16, .1, .27]) > .04) f += tear(CC, G, sd, T[sd < 0 ? 0 : 1]);
  }
  // ---- light strokes, snow, rim
  let sh = ""; for (const [w, ...L] of C.sheen) { const b = ballStroke(G, L, w * (gran ? .5 : 1), C.bob ? 1.12 : gran ? .93 : 1); if (b) sh += brush(b.pts, b.ws, sheen); }
  if (gran) for (const [w, ...L] of HSHEEN) { const b = ballStroke(G, L.map(([lo, la]) => [lo + 9 * Math.sign(lo), la - 6]), w * .3, .93); if (b) sh += brush(b.pts, b.ws, hairS); }
  if (C.bob) {   // two cuts at the ends of the bob
    for (const sd of [-1, 1]) for (const [x, h] of [[.4, .12], [.36, .08]]) { const c = [sd * x, .29, -.02]; if (Z(c) < -.02 || a > 140) continue; const p = Q(c), q = Q([sd * (x - .012), .29 - h, .0]); sh += brush([[p[0] + lag, p[1]], lerpP([p[0] + lag, p[1]], q, .5), q], [.01, .008, .001].map((v) => v * k), hairS); }
  }
  if (o.rim) { const sd = o.rim.side ?? 1, idx = sd === s ? [0, 1, 2, 3, 4, 5, 6] : [0, 13, 12, 11, 10, 9, 8], w = Math.max(4, .014 * k); sh += brush(idx.map((i) => { const q = P([cap[i][0] * .97, cap[i][1] * .97], -.05); return [q[0] + (C.bob && i > 4 && i < 10 ? lag : 0), q[1]]; }), [.1, .7, 1, 1.1, 1, .8, .1].map((v) => v * w), o.rim.col, o.rim.a ?? .9); }
  if (o.snow > .02) sh += snowOn(G, cap, o.snow, seed);
  if (s2 > .02 && C.who === "hana") sh += frostHair(G, cap, s2 * .5 + s3 * .5, seed);
  Object.assign(at, { crown: P([cap[0][0], -.5], -.05), chin: skP[10], mouth: F([0, C.mouth]), neckTop: P([lerp(-.02, -.1, sm(0, 60, a)) * (1 - sm(100, 180, a)), .4], -.02) });
  // ---- plaits
  let pB = "", pF = "", pO = "";
  if (C.who === "hana") for (const sd of [-1, 1]) { const q = plait(o, G, sd, { hair, sheen, s2, s3, lw }); if (sd < 0 || q.tie[0] >= at.tieL[0]) at[sd < 0 ? "tieL" : "tieR"] = q.tie; else { at.tieR = at.tieL; at.tieL = q.tie; } if (q.layer === "back") pB += q.svg; else if (q.layer === "over") pO += q.svg; else pF += q.svg; }
  logHead({ owner: o.owner ?? C.who, head: [o.x, o.y], rot: G.roll, headH: G.k, headW: .95 * G.k, jaw: at.neckTop, neckTop: at.neckTop, neckBase: [at.neckTop[0], at.neckTop[1] + .4 * G.k], k: 1, view: a < 60 ? "front" : a < 110 ? "side" : "back", hidden: true });
  return { back: bunB + pB, front: earsB + pF + (faceUnder ? f + cp + ears : cp + ears + f + fr) + sh + bunF + pO, at };
}
const tipLag = (o, k) => { if (!o.past) return Math.sin((o.t ?? 0) * 1.9 + (o.seed ?? 1)) * .005 * k; const t = o.t ?? 0, q = o.past(t - .13), r = o.past(t - .3); return clamp(((q.x ?? o.x) - o.x) * .5 - ((r.x ?? o.x) - (q.x ?? o.x)) * .25, -.07 * k, .07 * k); };
const rimFace = (rim, skP, s, k) => { const far = (rim.side ?? 1) === s, L = (far ? [2, 3, 4, 5, 6, 7, 8, 9] : [17, 16, 15, 14, 13, 12, 11]).map((i) => skP[i]); return brush(L.map(([x, y]) => [x - (rim.side ?? 1) * .012 * k, y]), L.map((_, i) => (i === 0 || i === L.length - 1 ? .1 : 1) * Math.max(4, .018 * k)), rim.col, (rim.a ?? .9) * .85); };

// ---------- features
function eye(C, G, X, sd, B, o) {
  const { k, F } = G, { s2, s3 } = C, [cx, cy] = C.eye, w = C.eyeW * (1 - .1 * s3 + .03 * s2 * (1 - s3)), h = C.eyeH * (1 + .1 * s2 + .12 * s3), op = X.open, up = h * .6 * op, lo = h * .4 * (1 - X.low) * clamp(op * 3) * (1 + .35 * s3), shut = Math.max(B, 1 - clamp(op / .22)), wg = C.wing * (1 - .5 * s3), lift = C.lift * (1 - s3 * .7);
  const pt = (u, v) => F([sd * (cx + u * w), cy + v]), base = (u) => -lift * u * 1.4, bow = lerp(X.arc, -.35, B * (1 - clamp(1 - op / .22))), meet = (u) => base(u) + (bow > 0 ? .012 : .022) - bow * h * .3 * (1 - 4 * u * u) + (bow > 0 ? bow * .008 : 0);
  const r3 = (A, Bb) => A.map(([u, v], i) => [lerp(u, Bb[i][0], .7 * s3), lerp(v, Bb[i][1], .7 * s3)]);
  const U = r3([[-.5, .1], [-.36, -.56], [-.1, -1], [.2, -.94], [.4, -.5], [.52, -.02]], [[-.5, 0], [-.38, -.68], [-.13, -1], [.15, -1], [.4, -.66], [.51, 0]]), L = r3([[.52, -.02], [.34, .7], [.04, 1], [-.28, .82], [-.5, .1]], [[.51, 0], [.36, .72], [0, 1.02], [-.36, .72], [-.5, 0]]);
  const Up = U.map(([u, v]) => pt(u, lerp(base(u) + v * up, meet(u), shut))), Lo = L.map(([u, v]) => pt(u, lerp(base(u) + v * lo, meet(u) + .001, shut))); let r = "";
  if (shut < .96) {
    const D = curve([...Up, ...Lo.slice(1, -1)], [0, 5]), id = uid("e"), lx = clamp((o.look?.[0] ?? 0) + X.lx * (o.look ? .35 : 1), -1, 1), ly = clamp((o.look?.[1] ?? 0) + X.ly * (o.look ? .4 : 1), -1, 1), ir = C.iris * X.iris;
    const ic = F([sd * cx + lx * (w * .5 - ir * .55) * .92, cy - h * .08 + ly * h * .42 + (op < 1 ? (1 - op) * h * .18 : 0) + Math.abs(lx) * .006]), sq = .5 + .5 * clamp(Math.hypot(pt(.25, 0)[0] - pt(-.25, 0)[0], pt(.25, 0)[1] - pt(-.25, 0)[1]) / (w * .5 * k)), wh = mix(E.white, C.skinS, .06 + .06 * s2), O = (dx, dy, rx, ry) => curve(oval(ic[0] + dx * ir * k * sq, ic[1] + dy * ir * k, rx * ir * k * sq, ry * ir * k));
    r += `<clipPath id="${id}"><path d="${D}"/></clipPath>` + fillP(D, wh) + `<g clip-path="url(#${id})">`
      + fillP(O(0, 0, 1, 1.05), mix(E.iris, "#33405c", s2 * .8)) + fillP(O(0, .1, .84, .82), mix(mix(E.iris, M.blush, .3), "#8ea6c4", s2 * .8), .7) + fillP(O(0, lerp(-.1, 0, s3), lerp(.86, .55, s3), lerp(.88, .56, s3)), mix(E.ink, E.iris, .25))
      + fillP(curve(Up.concat(U.slice().reverse().map(([u, v]) => pt(u, lerp(base(u) + v * up * .74, meet(u), shut)))), [0, 5, 6, 11]), mix(C.skinS, M.hair, .35), .5) + fillP(O(.32, -.38, .2, .22), "#ffffff") + (X.wet > .1 ? fillP(O(-.38, .5, .15, .13), "#ffffff", .85 * X.wet) : "") + `</g>`;
    r += brush(Lo, [.004, .008, .0085, .007, .003].map((v) => v * k), mix(E.ink, C.skinS, .12));
    if (X.wet > .1) r += brush([Lo[1], Lo[2], Lo[3]].map(([x, y]) => [x, y - .006 * k]), [.001, .011, .001].map((v) => v * k * X.wet), E.tear, .9);
  }
  const W = C.lash * k * lerp(1, .85, shut) * (1 - .25 * s3), y5 = lerp(base(.5) + U[5][1] * up, meet(.5), shut), wing = bow > 0 && shut > .5 ? .014 : -.022 * wg;
  r += brush([...Up.slice(0, 5), pt(.51, y5), pt(.52 + .11 * wg, y5 + wing)], [.2, .75, 1, 1.05, 1, .75, .08].map((v) => v * W), E.ink);
  if (op > .5 && shut < .6) r += brush(U.slice(1).map(([u, v]) => pt(u * .96, base(u) + v * up - .03)), [0, .006, .008, .006, .001].map((v) => v * k * (1 - shut)), mix(C.skinS, E.ink, .3));   // lid crease
  if (s3 > .05) r += brush([[-.38, .62], [-.05, 1], [.3, .74]].map(([u, v]) => pt(u, base(u) + v * lo + .035)), [.001, .007, .001].map((v) => v * k * s3), mix(C.skinS, E.ink, .3));
  const fr = Math.max(s2, (o.snow ?? 0) * (C.who === "gran" ? 0 : .85));   // frost or snow on the lashes
  if (fr > .1 && shut < 1.1) for (const [i, l] of [[.3, .8], [.5, 1], [.68, .85], [.86, 1.1]]) { const j = Math.min(4, Math.floor(i * 5)), q = lerpP(Up[j], Up[j + 1], i * 5 - j), n = pt(0, .02), dx = q[0] - n[0], dy = q[1] - n[1] - .06 * k, ln = Math.hypot(dx, dy) || 1, L2 = .032 * l * fr * k; r += brush([[q[0] - dx / ln * .004 * k, q[1] - .004 * k], [q[0] + dx / ln * L2 * .5, q[1] + dy / ln * L2 * .6], [q[0] + dx / ln * L2, q[1] + dy / ln * L2]], [.012, .01, .001].map((v) => v * k * fr), M.frost); }
  return r;
}
function brow(C, G, X, sd, B) {
  const { k, F, s } = G, pv = sm(50, 88, G.a), up = (X.open > 1 ? (X.open - 1) * .07 : 0) - B * .008, sk = X.skew * (sd * s < 0 ? .026 : -.006), D = [X.bo, X.bo * .75 + X.ba * .6, X.ba + (X.bi + X.bo) * .5, X.bi * .75 + X.ba * .5, X.bi], cut = C.who === "mika" ? FR + .03 : -1;
  return brush(C.brow.map(([x, y], i) => F([sd * (x - X.kn * (i / 4)), Math.max(cut, y - D[i] - up - sk * (i < 4 ? 1 : .5))], .012 + pv * ((.3 - (x - .055) * 1.2) - surf(x, y)))), [.12, .7, 1, .95, .4].map((v) => v * C.browW * k), C.who === "gran" ? mix(M.ghairS, E.ink, .3) : E.ink);
}
function nose(C, G) {
  const { k, Q, yaw, a } = G, q = clamp(yaw / 12, -1, 1), v = Math.abs(q), op = 1 - sm(62, 80, a), col = mix(C.skinS, E.ink, .8), y = C.noseY; let r = "";
  if (op > .02) r += brush([[.012 * q, lerp(.17, .06, v) + y, .33], [.004 * q, .15 + y, .368], [.004 * q, .222 + y, .4], [-.034 * q - .012 * (1 - v), .247 + y, .355]].map((p) => Q(p)), [.003, .009, .0135, .004].map((w) => w * k), col, op);
  if (a > 66) r += brush([[-.02 * q, .215, .33], [-.03 * q, .203, .345], [-.03 * q, .212, .362]].map(Q), [.003, .011, .003].map((w) => w * k * sm(66, 82, a)), col);
  return r;
}
function mouth(C, G, X, mo, talk) {
  const { k, lw, a, Q } = G, cy = C.mouth, pv = sm(48, 88, a), F = ([x0, y], up = 0) => { const x = x0 * G.s > 0 ? x0 * (1 - pv) : x0; return Q([x, y, surf(x, y) + up + pv * (.07 - 15 * x * x)]); }, w = C.mouthW * X.mw * lerp(1, .84, talk * (1 - X.mr)) * lerp(1, .8, X.mr * clamp(mo * 14)), N = 9, up = [], lo = [], ink = mix(E.ink, C.lipC, .2);
  for (let i = 0; i < N; i++) {
    const u = i / (N - 1) * 2 - 1, arc = 1 - u * u, side = 1 + X.mx * u * G.s, y = cy + X.ms * .023 * (arc * 1.5 - 1) * side * lerp(1, 1.5, C.s3), b = Math.sqrt(arc), o1 = lerp(b, Math.min(1, b * 1.35), X.sq);
    up.push([u * w, y - mo * o1 * lerp(.42, .55, X.mr) * (X.ms > .6 ? .35 : 1)]); lo.push([u * w * lerp(1, .97, X.sq), y + mo * o1 * (X.ms > .6 ? 1.25 : .95)]);
  }
  const Pu = up.map((p) => F(p, .008)), Pl = lo.map((p) => F(p, .008)); let r = "";
  const lipB = (pts, dy, op) => fillP(curve([...pts, ...pts.slice(1, -1).reverse().map(([x, y], i) => [x, y + dy * k * (1 - ((i - (N - 3) / 2) / ((N - 1) / 2)) ** 2)])], [0, N - 1]), C.lipC, op);
  r += lipB(Pl, .024 * (1 - .4 * sm(0, .03, mo)), .75 * C.lip + .15) + (mo > .004 ? lipB(Pu, -.011, .7 * C.lip) : "");
  if (mo > .004) {
    const D = curve([...Pu, ...Pl.slice(1, -1).reverse()], [0, N - 1]), id = uid("m"), mid = F([pv * w * .5 * G.s * -1, cy + mo * 1.05 + (X.ms > .6 ? mo * .35 : 0)]);
    r += `<clipPath id="${id}"><path d="${D}"/></clipPath>` + fillP(D, mix(E.ink, M.lip, .18)) + (mo > .018 ? `<g clip-path="url(#${id})">${fillP(curve(oval(...mid, w * .8 * k * (1 - pv * .3), mo * .55 * k)), mix(M.lip, M.blush, .4), sm(.018, .032, mo))}${X.te > .1 && mo > .025 ? fillP(curve([...Pu, ...Pu.slice().reverse().map(([x, y]) => [x, y + mo * .42 * X.te * k])], [0, N - 1, N, 2 * N - 1]), E.white) : ""}</g>` : "") + line(D, Math.max(2, lw * .62), E.ink);
  } else r += brush(Pu, [.2, .6, .85, 1, 1, 1, .85, .6, .2].map((v) => v * C.lipW * k), ink);
  if (X.ms > .5) for (const i of [0, N - 1]) { const d = i ? 1 : -1, c = up[i]; r += brush([[c[0] - d * .01, c[1] + .006], [c[0] + d * .006, c[1] - .004], [c[0] + d * .008, c[1] - .016]].map((p) => F(p, .008)), [.002, .009, .001].map((v) => v * k * sm(.5, 1, X.ms) * .75), ink); }
  return r;
}
function ages(C, G, X) {
  if (!C.age) return ""; const { k, F, Z } = G, col = mix(C.skinS, E.ink, .4), sm1 = Math.max(0, X.ms) * .012; let r = "";
  for (const sd of [-1, 1]) {
    const v = sm(0, .12, Z([sd * .14, .25, .29])); if (v < .1) continue; const b = (pts, ws, c = col) => brush(pts.map(([x, y]) => F([sd * x, y])), ws.map((q) => q * k * v * C.age), c);
    r += b([[.066, .232], [.108 + sm1, .272], [.126 + sm1, .335], [.118 + sm1, .37]], [.002, .0095, .008, .001]) + b([[.085, .13], [.14, .152], [.195, .132]], [.001, .008, .001]) + b([[.1, .152], [.145, .17], [.185, .156]], [.001, .005, .001]);
    r += b([[.262, .045], [.29, .034], [.308, .016]], [.001, .007, .001]) + b([[.262, .06], [.292, .066], [.308, .064]], [.001, .007, .001]) + b([[.1, .385], [.125, .41], [.13, .44]], [.001, .006, .001]);
  }
  r += brush([[-.13, -.185], [-.03, -.198], [.05, -.197], [.14, -.185]].map((p) => F(p)), [.001, .008, .008, .001].map((q) => q * k), col) + brush([[-.09, -.232], [0, -.242], [.09, -.232]].map((p) => F(p)), [.001, .007, .001].map((q) => q * k), col) + brush([[-.02, -.075], [-.024, -.045], [-.016, -.02]].map((p) => F(p)), [.001, .007, .001].map((q) => q * k * (1 + X.kn * 40)), col);
  return r;
}
function tear(C, G, sd, u) {
  if (!(u > .02)) return ""; const { k, F } = G, y0 = C.eye[1] + C.eyeH * .4, x0 = C.eye[0] + .01, run = sm(.15, 1, u) * .24, r = .024 * k * sm(0, .25, u), top = lerp(y0, y0 + run * .25, sm(.6, 1, u)), P2 = [0, .34, .68, 1].map((v, i) => F([sd * (x0 + run * [0, .16, .06, .2][i]), lerp(top, y0 + run, v)], .006)), p = P2[3], rim = mix(E.tear, mix(C.skinS, E.ink, .45), .7), col = mix(E.tear, "#ffffff", .25); let s = "";
  if (run > .02) s += brush(P2, [.016, .013, .02, .03].map((v) => v * k + Math.max(2, .009 * k)), rim) + brush(P2, [.016, .013, .02, .03].map((v) => v * k), col);
  const d = curve([[p[0], p[1] - r * 1.8], [p[0] + r * .95, p[1] + r * .2], [p[0], p[1] + r * 1.15], [p[0] - r * .95, p[1] + r * .2]], [0]);
  return s + `<path d="${d}" fill="${col}" stroke="${rim}" stroke-width="${R1(Math.max(1.4, .0055 * k))}"/>` + brush([[p[0] - r * .45, p[1] - r * .1], [p[0] - r * .4, p[1] + r * .5], [p[0] + r * .1, p[1] + r * .75]], [.1, r * .34, .1], "#ffffff");
}
// ---------- frost, snow
const twig = (F, x, y, ang, len, w, k, col, sd = 1) => { const p = (u, v) => { const a = ang * D2R; return F([x + (Math.cos(a) * u - Math.sin(a) * v) * len, y + (Math.sin(a) * u + Math.cos(a) * v) * len]); }; let d = `M${p(0, 0).map(R1).join(" ")}L${p(.55, .06 * sd).map(R1).join(" ")}L${p(1, -.02).map(R1).join(" ")}`; for (const [u, l, q] of [[.28, .3, 1], [.5, .34, -1], [.72, .22, 1]]) d += `M${p(u, .03).map(R1).join(" ")}L${p(u + l * .6, .03 + q * l * .8).map(R1).join(" ")}`; return `<path d="${d}" fill="none" stroke="${col}" stroke-width="${R1(w * k)}" stroke-linejoin="round" stroke-linecap="round"/>`; };
function cracks(G, seed, u, col) {
  const { k, F, Z } = G; let s = ""; for (const [x, y, a, l, q] of [[-.3, .3, -58, .19, 1], [-.29, .2, -24, .13, -1], [.31, .33, -130, .2, -1], [.3, .19, -165, .13, 1], [.08, -.33, 72, .17, 1], [-.07, -.29, 108, .12, -1], [.1, .47, -62, .1, 1]]) if (Z([x, y, .2]) > -.02) s += twig(F, x, y, a, l * u * .8, .0045, k, M.frost, q); return `<g opacity="${R2(.75 * u)}">${s}</g>`;
}
function frostHair(G, cap, u, seed) {   // rime along the edge of the hair: short uneven needles on one thin crust
  const { P, k } = G, N = 46, at = (q, off) => { const j = ((Math.floor(q) % 14) + 14) % 14, v = q - Math.floor(q), a = cap[j], b = cap[(j + 1) % 14], x = lerp(a[0], b[0], v), y = lerp(a[1], b[1], v), l = Math.hypot(x, y) || 1; return P([x * (1 + off / l), y * (1 + off / l)], -.05); }, inn = [], out = [];
  for (let i = 0; i <= N; i++) { const v = i / N, q = v * 8.2 - 4.1, m = Math.sin(Math.PI * v) ** .4, h = hash(seed + i * 5.1); out.push(at(q + (i % 2 ? (h - .5) * .16 : 0), (i % 2 ? .008 + .055 * h * h * (hash(i * 1.7 + seed) > .35 ? 1 : .3) : .004) * m * u)); if (i % 3 === 0) inn.push(at(q, -(.006 + .02 * hash(i * 2.9)) * m * u)); }
  return fillP(poly([...out, ...inn.reverse()]), M.frost, .92);
}
function snowOn(G, cap, u, seed) {   // ONE uneven crust of snow along the crown (a row of round lumps read as a pearl band: SA, 22 Dec) + loose flakes
  const { P, k } = G, N = 15, A = [], B = [], C = [], e = .4 + .6 * u; for (let i = 0; i <= N; i++) { const v = i / N, q = lerp(-1.9, 1.5, v), j = ((Math.floor(q) % 14) + 14) % 14, w = q - Math.floor(q), a = cap[j], b = cap[(j + 1) % 14], x = lerp(a[0], b[0], w), y = lerp(a[1], b[1], w), m = Math.sin(Math.PI * v) ** .55 * e, h = hash(seed + i * 5.7), g = hash(seed * 3 + i * 2.3), at = (r) => P([x * (1 + r), y * (1 + r)], -.05); A.push(at((.012 + .075 * h * h) * m)); B.push(at(-(.01 + .15 * g * g) * m)); C.push(at(-(.004 + .06 * g * g) * m)); }
  const d = curve([...A, ...[...B].reverse()]), d2 = curve([...A.slice(1, -1), ...[...C.slice(1, -1)].reverse()]);
  let s = `<path d="${d}" fill="${M.snow}" stroke="${mix(M.snowS, E.ink, .6)}" stroke-width="${R1(.012 * k)}" stroke-linejoin="round"/>` + fillP(d2, M.snowL, .9);
  for (let i = 0; i < 11; i++) { if (hash(seed * 3 + i) > .3 + u) continue; const a = -Math.PI / 2 + (hash(seed + i * 7.1) - .5) * 2.7, r = .22 + .2 * hash(seed + i * 3.3), p = P([Math.cos(a) * r * 1.05, Math.sin(a) * r * 1.05], .1), q = (.011 + .012 * hash(i * 9.1)) * k * u; if (p[1] < G.F([0, -.1])[1] - .05 * k) s += fillP(curve(blob(...p, q, q, i, .15, 6)), M.snowL); }
  return s;
}
// ---------- Hana's plaits: hang from under the ears, 5 lobes, orange tie, tuft; the end swings last
function plait(o, G, sd, c) {
  const B = o.plait ?? {}, { k, a, s, lw } = G, t = o.t ?? 0, seed = (o.seed ?? 1) + sd, len = B.len ?? 1, near = sd === -s, behind = a > 100;
  // where it starts: near side under the ear; far side at the edge of the cheek; from behind both hang down the back
  const rootAt = (g) => { const nr = sd === -g.s; if (g.a > 90) { const u = sm(90, 140, g.a), A = g.P([nr ? -.28 : .08, .3], -.1), Bb = g.P([nr ? lerp(-.24, -.2, sm(140, 180, g.a)) : lerp(.12, .2, sm(140, 180, g.a)), .3], -.12); return lerpP(A, Bb, u); } return g.P([nr ? lerp(-.36, -.28, sm(20, 90, g.a)) : lerp(.36, .08, sm(0, 90, g.a)), nr ? .27 : .29], -.06); };
  const now = rootAt(G), J = 12, off = (tt) => !o.past || tt >= t ? now : rootAt(geo({ ...o, shake: 0, ...o.past(tt) })), out = sd * clamp(G.cy * 4, -1, 1), P = [];
  for (let i = 0; i < J; i++) { const u = i / (J - 1), lg = u * .2, A = off(t - lg), A2 = off(t - lg - .17), ov = .32 * u; P.push([A[0] + (A[0] - A2[0]) * ov + (out * (.05 * Math.sin(u * 2.6) + .02 * u) + (B.lean ?? 0) * u * u + Math.sin(t * 1.55 - u * 1.5 + seed) * .012 * u) * k, lerp(now[1], A[1] + (A[1] - A2[1]) * ov, u) + u * .84 * len * k]); }
  const at = (u) => { const q = clamp(u) * (J - 1), i = Math.min(J - 2, Math.floor(q)), v = q - i, p = P[i], n = P[i + 1], l = Math.hypot(n[0] - p[0], n[1] - p[1]) || 1; return { p: lerpP(p, n, v), d: [(n[0] - p[0]) / l, (n[1] - p[1]) / l] }; }, W = (u) => (.106 - .03 * u) * k, N = 5, tie = .66, H = .84 * len * k;
  const loc = (u, x, y) => { const q = at(u); return [q.p[0] - q.d[1] * x + q.d[0] * y, q.p[1] + q.d[0] * x + q.d[1] * y]; }, w0 = W(tie); let r = "";
  const tf = [[-.5, 0], [-.92, .1], [-.86, .2], [-.98, .29], [-.42, .33], [-.12, .4], [.2, .33], [.86, .3], [.84, .18], [.86, .08], [.5, 0]].map(([x, y]) => loc(tie + y * .86, x * w0, 0));
  r += both(curve(tf, [0, 3, 5, 7, 10]), c.hair, lw * .9) + brush([loc(tie + .05, -.25 * w0, 0), loc(tie + .14, -.4 * w0, 0), loc(tie + .25, -.2 * w0, 0)], [.004, .022, .003].map((v) => v * k), c.sheen) + brush([loc(tie + .06, .3 * w0, 0), loc(tie + .15, .35 * w0, 0), loc(tie + .22, .3 * w0, 0)], [.002, .009, .002].map((v) => v * k), c.sheen);
  for (let i = N - 1; i >= 0; i--) { const u0 = i / N * tie, L = tie / N * H, q = i % 2 ? 1 : -1, w = W(u0), pts = [[-.5, -.42], [.25, -.52], [.95, -.18], [1.1, .4], [.74, .98], [.08, 1.36], [-.6, 1.42], [-.74, 1.02], [-.62, .35]].map(([x, y]) => loc(u0, x * w * q, y * L)); r += both(curve(pts), c.hair, lw * .9) + brush([[.4, -.08], [.78, .22], [.6, .72], [-.05, 1.12]].map(([x, y]) => loc(u0, x * w * q, y * L)), [.003, .03, .03, .003].map((v) => v * k * (1 - .25 * u0)), c.sheen); if (c.s2 > .1) r += brush([[.95, 0], [1.02, .45], [.7, .95]].map(([x, y]) => loc(u0, x * w * q, y * L)), [.002, .016, .002].map((v) => v * k * c.s2), M.frost, .9); }
  const tb = [[-.72, -.028], [.72, -.028], [.76, .05], [-.76, .05]].map(([x, y]) => loc(tie + y, x * w0, 0)); r += both(curve(tb, [0, 1, 2, 3]), mix(M.tie, M.frost, .75 * c.s3), lw * .8) + brush([loc(tie + .0, -.55 * w0, 0), loc(tie, .5 * w0, 0)], [.018 * k, .006 * k], mix(M.tie, "#ffffff", .45));
  if (c.s2 > .1) for (const [x, l] of [[-.3, .1], [.1, .15], [.45, .09]]) r += both(poly([loc(tie + .32, x * w0 - .014 * k, 0), [loc(tie + .32, x * w0, 0)[0], loc(tie + .32, x * w0, 0)[1] + l * k * c.s2], loc(tie + .32, x * w0 + .014 * k, 0)]), M.ice, Math.max(1.2, lw * .3), mix(M.ice, E.ink, .5));
  const fz = B.front?.[out < 0 ? 0 : 1] ?? 1;
  return { svg: r, tie: at(tie).p, layer: behind ? "over" : fz < .5 || (!near && a > 58) ? "back" : "front" };
}
// ---------- white breath
export const breathAt = (t, seed = 1) => { const S = 3.4, q = t / S + hash(seed * 2.7); return clamp((q - Math.floor(q)) / .55); };
export function puff({ x, y, k, u, dir = 1, seed = 1 }) {
  if (u <= .02 || u >= .99) return ""; const e = 1 - (1 - u) ** 2, cx = x + dir * (.1 + .3 * e) * k, cy = y - .02 * k - .14 * e * k, r = (.05 + .13 * e) * k, op = .62 * sm(0, .15, u) * (1 - sm(.45, 1, u)), L = [[-.9, .3, .55], [-.15, -.25, .8], [.65, .05, .62], [.15, .4, .6]], c = mix(M.snowL, "#ffffff", .5), p = (g, q) => L.map(([a, b, w]) => curve(blob(cx + a * r * dir, cy + b * r, w * r * g + q, w * r * g * .88 + q, seed + a, .07, 8))).join("");
  return `<g opacity="${R2(op)}"><path d="${p(1, 0)}" fill="${c}"/><path d="${p(.55, 0)}" fill="#ffffff" opacity=".55" transform="translate(${R1(-dir * r * .1)} ${R1(-r * .14)})"/></g>`;
}
export const mikaHead = (o) => head(o, MIKA), hanaHead = (o) => head(o, HANA), granHead = (o) => head(o, GRAN);
