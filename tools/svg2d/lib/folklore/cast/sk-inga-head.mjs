// The Selkie's skin: INGA'S FACE, eight years old (P1, 22 Dec 2026). Truth: key-I7, crop-I7-heads, key-I1, key-I4. Hand-cut key drawings (0, 32, 85, 130, 180) blended by yaw; the line and the eyes come from the Doppelgaenger girl,
// the child does not: rounder, smaller chin, button nose, freckles, sandy hair parted on her side and swept over (forehead half free), loose hairs, two thin plaits, blue bows.
// ============================== USAGE ==============================
//   import { ingaHead, ingaCol, blinkAt, INGA_EXPR, braid, bow } from "./sk-inga.mjs";      per frame: SK.resetIds(); SK.mood(..)
//   const h = ingaHead({ x, y, k, yaw, pitch, roll, expr: "wonder", look: [1, 0], talk: 0, blink: blinkAt(t, 3), t, seed: 3, wet: 0, rim: { side: 1, col: SK.E.moonRim, a: .8 } })  -> { back, front, at }
//   x, y      head centre in px, half way between the crown of the hair and the chin.      k = px per hh (crown to chin). Fine from k 160 (few lines) to k 860 (iris light, wet lid edge, lashes come by themselves from k 520)
//   yaw       + faces screen right: 0 front, 32 three-quarter, 85 profile, 130 .. 180 from behind; minus = mirrored.      pitch + down, -25 .. 25.      roll any, + clockwise
//   lie       true = she lies: hair and plaits fall to the REAL floor whatever the roll (BED, PILLOWFACE, EYES, LULL, DADBED, CHEEK)
//   expr      a name | { from, to, u 0..1 } (both ends a name or object) | { name, ...overrides }.  INGA_EXPR: asleep pretend peek awake caught lie kissed watch uneasy sad brave guilty count amazed gasp scared stare tearful decide hope
//             crushed wonder joy secret moved small trust.   Useful overrides: open (upper lids), peek 0..1 (only the near eye opens), tear 0..1, bi / bo / ba (brow inner / outer / middle, + up), ms (corners), mo (mouth open), nw (nose wrinkle)
//   look      [lx, ly] -1..1 in SCREEN directions.   talk 0..1 = three shapes: small, open, round (corners keep the expression).   blink 0..1.   tear 0..1 (shortcut for the override)
//   wet       0..1 hair flat and dark, clumps on the forehead, water that runs down the face.      cheeks 0..1 full of air, mouth shut
//   float     0..1 under water: plaits and loose hairs rise and wave.      past (t) => ({ x, y, roll, yaw }) = where this head was: plaits follow late with one overshoot (leave out = slow sway)
//   bodyYaw   the plaits hang over THAT chest (default yaw).      plaits = length in hh (1.0; "short" .8 when a quilt is near);  hang: false = none.      plaitTo: { near: [[x, y] x 4], far: [...] } = screen points root .. bow (root is ignored: it stays at the head)
//   rim       { side -1 | 1, col, a } one hand-cut light edge
//   at = { crown, chin, mouth, nose, eyeL, eyeR (screen left / right), ear, neckTop, nape, jawF } screen px
//   Known: at yaw 110 .. 150 the face is a plain cheek (no eye): turn through it in 4 f or less, or stay at 150 and more (shot 22).
// ===================================================================
import * as LD from "../../legend-sk-look.mjs";
import { logHead } from "../../limbs.mjs";
const { lerp, clamp, hash, mix, uid, INK } = LD;
const R1 = (v) => Math.round(v * 10) / 10, D2R = Math.PI / 180;
const sm = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); };
export function ingaCol(wet = 0) {
  const M = LD.M, E = LD.E, w = clamp(wet) * .62, tn = LD.tint;
  return { skin: M.skin, skinS: M.skinS, skinL: M.skinL, blush: M.blush, freckle: M.freckle, hair: mix(M.hair, mix(M.hairS, INK, .18), w), hairS: mix(M.hairS, INK, w * .55), hairL: mix(M.hairL, M.wet, w * .8), brow: mix(M.hairS, INK, .5), white: tn(E.eyeWhite), whiteS: tn("#c9b4b4"), iris: tn("#4a2817", "in", .6), irisD: tn("#24120f", "in", .6), irisL: tn("#8a5530", "in", .6), pupil: "#140a0c", glint: E.point, lip: M.lip, mouth: mix(M.mouthD, M.lip, .18), tongue: mix(M.lip, M.blush, .35), bow: M.bow, bowS: mix(M.bow, INK, .4), tear: tn(E.tear), tearS: tn("#7fa6d4"), wet: M.wet, ink: INK };
}
// ---------- curves: Catmull-Rom with real corners ----------
export function curve(pts, corners = [], closed = true, ten = 1) {
  const N = pts.length, C = new Set(corners), at = (i) => pts[(i + N) % N];
  let X = R1(pts[0][0]), Y = R1(pts[0][1]), d = `M${X},${Y}`; const g = (v) => { const q = String(R1(v)).replace(/^(-?)0\./, "$1."); return q === "-0" ? " 0" : q[0] === "-" ? q : " " + q; };   // relative numbers: a quarter lighter
  const tan = (i, side) => {
    const open = !closed && (i === 0 || i === N - 1);
    if (C.has(i) || open) { const j = i + side, q = at(j), z = at(i), n2 = at(j + side), c = [(q[0] - z[0]) * side, (q[1] - z[1]) * side]; if (C.has((j + N) % N) || (!closed && (j <= 0 || j >= N - 1))) return c; const m = [(n2[0] - z[0]) / 2 * side, (n2[1] - z[1]) / 2 * side]; return [c[0] * 1.5 - m[0] * .5, c[1] * 1.5 - m[1] * .5]; }
    const a = at(i - 1), b = at(i + 1); return [(b[0] - a[0]) / 2, (b[1] - a[1]) / 2];
  };
  for (let i = 0; i < (closed ? N : N - 1); i++) {
    const p = at(i), q = at(i + 1), j = (i + 1) % N, a = tan(i, 1), b = tan(j, -1), L = Math.hypot(q[0] - p[0], q[1] - p[1]);
    const cap = (v) => { const l = Math.hypot(v[0], v[1]) || 1, s = Math.min(1, L * 1.25 / l) * ten / 3; return [v[0] * s, v[1] * s]; }, A = cap(a), B = cap(b);
const ex = R1(q[0]), ey = R1(q[1]); d += "c" + (g(p[0] + A[0] - X) + g(p[1] + A[1] - Y) + g(q[0] - B[0] - X) + g(q[1] - B[1] - Y) + g(ex - X) + g(ey - Y)).trimStart(); X = ex; Y = ey;
  }
  return d + (closed ? "Z" : "");
}
// a brush line: a polygon along pts whose width follows ws (px, one per point)
export function brush(pts, ws, col, op = 1) {
  const N = pts.length, A = [], B = [];
  for (let i = 0; i < N; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(N - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, w = Math.max(.3, ws[i]) / 2; A.push([pts[i][0] - dy / l * w, pts[i][1] + dx / l * w]); B.push([pts[i][0] + dy / l * w, pts[i][1] - dx / l * w]); }
  return `<path d="${curve(A.concat(B.reverse()), [0, N - 1, N, 2 * N - 1])}" fill="${col}"${op < 1 ? ` opacity="${Math.round(op * 100) / 100}"` : ""}/>`;
}
const fillP = (d, c, op = 1) => op <= .01 || !d ? "" : `<path d="${d}" fill="${c}"${op < 1 ? ` opacity="${Math.round(op * 100) / 100}"` : ""}/>`;
const line = (d, w, c) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${R1(w)}" stroke-linejoin="round" stroke-linecap="round"/>`;
const both = (d, f, w, c) => `<path d="${d}" fill="${f}" stroke="${c}" stroke-width="${R1(w)}" stroke-linejoin="round"/>`;
const blob = (cx, cy, rx, ry, seed, amp = .1, N = 11) => Array.from({ length: N }, (_, i) => { const a = i / N * Math.PI * 2, r = 1 + (hash(seed + i * 3.7) * 2 - 1) * amp; return [cx + Math.cos(a) * rx * r, cy + Math.sin(a) * ry * r]; });
const oval = (cx, cy, rx, ry, c, op = 1) => `<ellipse cx="${R1(cx)}" cy="${R1(cy)}" rx="${R1(rx)}" ry="${R1(ry)}" fill="${c}"${op < 1 ? ` opacity="${Math.round(op * 100) / 100}"` : ""}/>`;
const clip = (d, inner) => { const id = uid("h"); return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`; };
// ---------- the key drawings (hh; origin = head centre, crown -.5, chin .5; the face looks right) ----------
const YAWS = [0, 32, 85, 130, 180];
const sym = (half) => half.concat(half.slice(1, -1).reverse().map(([x, y]) => [-x, y]));   // half = from the top middle down the far side
const INGA = {
  skin: [
    [[.2, -.38], [.345, -.2], [.382, -.03], [.39, .06], [.392, .13], [.382, .195], [.354, .262], [.31, .326], [.252, .386], [.135, .466], [0, .492], [-.135, .466], [-.3, .338], [-.392, .13], [-.382, -.03], [-.2, -.38]],
    [[.3, -.38], [.438, -.17], [.462, -.02], [.47, .06], [.478, .13], [.47, .195], [.446, .256], [.41, .315], [.364, .368], [.268, .456], [.155, .492], [.02, .468], [-.115, .385], [-.21, .26], [-.19, -.01], [-.04, -.38]],
    [[.35, -.34], [.425, -.15], [.434, -.01], [.43, .085], [.5, .168], [.462, .226], [.468, .284], [.446, .326], [.442, .372], [.38, .455], [.255, .492], [.09, .452], [.0, .385], [-.045, .29], [.02, .0], [.12, -.34]],
    [[.33, -.3], [.4, -.15], [.42, -.03], [.43, .06], [.433, .13], [.43, .2], [.42, .26], [.405, .31], [.38, .36], [.33, .42], [.25, .45], [.17, .42], [.13, .36], [.12, .25], [.16, .0], [.25, -.28]],
    [[.3, -.3], [.36, -.15], [.38, -.03], [.38, .06], [.38, .13], [.37, .2], [.36, .24], [.35, .26], [.34, .28], [.32, .3], [.3, .3], [.28, .3], [.27, .28], [.26, .2], [.26, .0], [.26, -.28]]],
  // the whole hair, behind the face. 0 crown 1-4 far side down 5 far low 6 under 7 near low 8-11 near side up
  cap: [
    sym([[0, -.49], [.21, -.455], [.385, -.325], [.475, -.13], [.485, .06], [.41, .28], [0, .36]]),
    [[.04, -.505], [.24, -.466], [.405, -.345], [.505, -.14], [.52, .01], [.47, .15], [.05, .36], [-.36, .34], [-.5, .17], [-.535, -.05], [-.45, -.29], [-.23, -.462]],
    [[0, -.49], [.18, -.45], [.32, -.345], [.4, -.22], [.4, -.12], [.2, .05], [0, .3], [-.24, .345], [-.455, .23], [-.515, .0], [-.435, -.28], [-.23, -.455]],
    [[0, -.5], [.19, -.46], [.355, -.345], [.445, -.19], [.42, .02], [.3, .25], [.06, .41], [-.25, .39], [-.44, .24], [-.505, .02], [-.435, -.26], [-.225, -.455]],
    sym([[0, -.5], [.22, -.455], [.4, -.325], [.5, -.12], [.5, .1], [.37, .34], [0, .475]])],
  // the front of the hair. 0 crown 1-4 far side 5 far tail* 6 7 far inner edge 8 far temple* 9 slit* 10 slit tip* 11 slit* 12 hem 13 slit* 14 tip* 15 slit* 16 near temple* 17 18 over the ear 19 near tail* 20-23 near side up
  hairF: [
    [[0, -.49], [.21, -.455], [.385, -.325], [.475, -.13], [.485, .06], [.41, .3], [.42, .19], [.398, .08], [.366, .045], [.335, -.055], [.262, -.165], [.255, -.105], [.105, -.205], [-.02, -.275], [-.09, -.37], [-.155, -.26], [-.262, -.12], [-.34, -.02], [-.4, .06], [-.43, .3], [-.485, .06], [-.475, -.13], [-.385, -.325], [-.21, -.455]],
    [[.04, -.505], [.24, -.466], [.405, -.345], [.505, -.14], [.52, .01], [.478, .15], [.484, .08], [.478, .02], [.462, -.015], [.442, -.09], [.375, -.19], [.372, -.13], [.255, -.225], [.165, -.29], [.115, -.375], [.055, -.26], [-.035, -.11], [-.14, .02], [-.265, .055], [-.36, .32], [-.5, .17], [-.535, -.05], [-.45, -.29], [-.23, -.462]],
    [[0, -.49], [.18, -.456], [.335, -.365], [.43, -.26], [.448, -.19], [.437, -.17], [.425, -.165], [.412, -.165], [.4, -.16], [.375, -.185], [.33, -.26], [.33, -.165], [.275, -.13], [.225, -.115], [.185, -.21], [.18, -.075], [.115, .035], [.03, .06], [-.09, .08], [-.14, .32], [-.44, .23], [-.515, .0], [-.435, -.28], [-.23, -.455]],
    [[0, -.5], [.19, -.46], [.355, -.345], [.445, -.19], [.462, -.1], [.45, -.09], [.44, -.088], [.43, -.085], [.415, -.08], [.4, -.075], [.385, -.07], [.375, -.065], [.355, -.05], [.335, -.03], [.32, -.01], [.305, .01], [.28, .05], [.22, .18], [.1, .3], [-.12, .41], [-.44, .24], [-.505, .02], [-.435, -.26], [-.225, -.455]],
    [[0, -.5], [.22, -.455], [.4, -.325], [.5, -.12], [.5, .1], [.4, .31], [.37, .34], [.33, .37], [.29, .395], [.25, .415], [.2, .435], [.14, .455], [0, .475], [-.08, .468], [-.14, .455], [-.2, .435], [-.25, .415], [-.3, .39], [-.35, .355], [-.4, .31], [-.5, .1], [-.5, -.12], [-.4, -.325], [-.22, -.455]]],
  // the 3/4 of a head turned to screen LEFT (typed mirrored): the same parting, now on the far side
  hairFM1: [[.04, -.505], [.24, -.466], [.405, -.345], [.505, -.14], [.52, .01], [.478, .15], [.484, .08], [.478, .03], [.468, -.03], [.425, -.2], [.335, -.36], [.265, -.275], [.12, -.205], [-.03, -.125], [-.055, -.195], [-.12, -.06], [-.165, .025], [-.19, .03], [-.265, .055], [-.36, .32], [-.5, .17], [-.535, -.05], [-.45, -.29], [-.23, -.462]],
  hairFC: [5, 8, 9, 10, 11, 13, 14, 15, 16, 19],
  // strand lines inside the hair: five points a view + widths by view
  strands: [
    { m1: [[.34, -.42], [.39, -.36], [.43, -.27], [.46, -.16], [.475, -.04]], m: 1, w: [1, 1, .8, .2, .8], k: [[[-.07, -.42], [.09, -.4], [.24, -.31], [.35, -.17], [.4, -.02]], [[.12, -.43], [.25, -.4], [.36, -.31], [.44, -.19], [.472, -.07]], [[.14, -.42], [.24, -.39], [.33, -.33], [.385, -.265], [.41, -.2]], [[.3, -.25], [.29, -.15], [.27, -.06], [.23, .04], [.17, .13]], [[.2, .02], [.215, .12], [.235, .2], [.25, .28], [.27, .36]]] },
    { m1: [[.28, -.42], [.14, -.36], [-.02, -.25], [-.15, -.1], [-.24, .06]], m: 0, w: [1, 1, 1, .2, .8], k: [[[-.12, -.42], [-.24, -.38], [-.33, -.27], [-.385, -.14], [-.41, .0]], [[.06, -.43], [-.06, -.36], [-.15, -.22], [-.22, -.06], [-.26, .08]], [[.12, -.43], [.03, -.32], [-.06, -.17], [-.11, -.03], [-.12, .1]], [[.36, -.3], [.38, -.25], [.4, -.2], [.42, -.15], [.43, -.1]], [[-.2, .02], [-.215, .12], [-.235, .2], [-.25, .28], [-.27, .36]]] },
    { m1: [[.36, -.41], [.42, -.34], [.47, -.23], [.495, -.12], [.505, .0]], m: 3, w: [.7, .7, .9, .4, .9], k: [[[-.06, -.455], [.14, -.44], [.31, -.33], [.405, -.19], [.44, -.03]], [[.14, -.46], [.28, -.43], [.4, -.32], [.465, -.2], [.497, -.05]], [[.17, -.36], [.235, -.31], [.27, -.255], [.28, -.21], [.27, -.16]], [[.2, -.32], [.25, -.2], [.26, -.06], [.22, .08], [.14, .2]], [[.3, -.16], [.345, -.03], [.355, .1], [.335, .22], [.31, .33]]] },
    { m1: [[.2, -.45], [.02, -.41], [-.17, -.29], [-.29, -.12], [-.35, .06]], m: 2, w: [.7, .9, 1.1, 1.1, .9], k: [[[-.13, -.455], [-.27, -.41], [-.37, -.3], [-.43, -.16], [-.45, .0]], [[.02, -.45], [-.14, -.39], [-.26, -.26], [-.33, -.1], [-.36, .06]], [[.04, -.44], [-.11, -.33], [-.23, -.14], [-.27, .07], [-.19, .25]], [[.02, -.44], [-.05, -.26], [-.1, -.04], [-.14, .17], [-.12, .4]], [[-.3, -.16], [-.345, -.03], [-.355, .1], [-.335, .22], [-.31, .33]]] },
    { m: 2, w: [0, .8, 1, .9, 1], k: [[[-.13, -.455], [-.27, -.41], [-.37, -.3], [-.43, -.16], [-.45, .0]], [[-.08, -.45], [-.26, -.36], [-.4, -.2], [-.46, .02], [-.385, .22]], [[-.1, -.435], [-.27, -.32], [-.395, -.11], [-.385, .11], [-.25, .28]], [[-.13, -.42], [-.28, -.3], [-.38, -.13], [-.42, .03], [-.4, .17]], [[0, -.462], [-.004, -.34], [-.006, -.2], [-.004, -.06], [0, .1]]] }],
  // loose hairs: far / near pairs (m = partner), four points a view, w = width by view (hh)
  wisps: [
    { m1: [[.345, -.4], [.385, -.29], [.41, -.225], [.424, -.16]], m: 1, w: [.02, .02, .016, 0, 0], k: [[[-.07, -.4], [-.015, -.29], [.05, -.225], [.125, -.18]], [[.13, -.4], [.19, -.295], [.255, -.23], [.325, -.185]], [[.4, -.26], [.436, -.17], [.452, -.135], [.474, -.11]], [[.4, -.2], [.42, -.15], [.44, -.1], [.45, -.08]], [[.4, -.2], [.42, -.15], [.44, -.1], [.45, -.08]]] },
    { m1: [[.32, -.4], [.275, -.285], [.22, -.225], [.145, -.18]], m: 0, w: [.022, .022, .022, 0, 0], k: [[[-.11, -.4], [-.145, -.29], [-.155, -.22], [-.135, -.15]], [[.1, -.4], [.07, -.28], [.068, -.21], [.095, -.14]], [[.24, -.24], [.295, -.14], [.325, -.105], [.36, -.09]], [[.4, -.2], [.42, -.15], [.44, -.1], [.45, -.08]], [[.4, -.2], [.42, -.15], [.44, -.1], [.45, -.08]]] },
    { m: 3, w: [.018, .014, 0, 0, 0], k: [[[.35, -.09], [.378, .03], [.37, .11], [.35, .165]], [[.455, -.09], [.47, .01], [.464, .06], [.452, .1]], [[.42, -.04], [.43, .02], [.43, .06], [.42, .1]], [[.4, 0], [.4, .1], [.4, .15], [.4, .2]], [[.4, 0], [.4, .1], [.4, .15], [.4, .2]]] },
    { m: 2, w: [.018, .022, .024, 0, 0], k: [[[-.35, -.09], [-.378, .03], [-.375, .11], [-.35, .18]], [[-.1, -.06], [-.135, .06], [-.125, .15], [-.085, .22]], [[.16, -.06], [.13, .05], [.135, .13], [.18, .2]], [[.2, 0], [.2, .1], [.2, .15], [.2, .2]], [[.2, 0], [.2, .1], [.2, .15], [.2, .2]]] },
    { m: 5, w: [.014, .014, .014, .014, .014], k: [[[.1, -.47], [.16, -.508], [.22, -.515], [.28, -.495]], [[.14, -.48], [.2, -.518], [.26, -.52], [.32, -.495]], [[.1, -.465], [.16, -.505], [.22, -.505], [.27, -.48]], [[.1, -.465], [.16, -.505], [.22, -.505], [.27, -.48]], [[.1, -.465], [.16, -.505], [.22, -.505], [.27, -.48]]] },
    { m: 4, w: [.014, .014, .014, .014, .014], k: [[[-.18, -.45], [-.25, -.478], [-.32, -.47], [-.37, -.43]], [[-.2, -.455], [-.28, -.48], [-.35, -.465], [-.4, -.42]], [[-.3, -.4], [-.38, -.41], [-.44, -.385], [-.48, -.33]], [[-.3, -.4], [-.38, -.41], [-.44, -.385], [-.48, -.33]], [[-.2, -.44], [-.28, -.47], [-.35, -.45], [-.4, -.4]]] }],
  // eyes: cx, cy, width, height, profile 0..1
  eyeN: [[-.183, .045, .208, 1.08, 0], [.045, .04, .21, 1.08, 0], [.3, .05, .185, 1.12, 1], [.41, .05, .06, 1, 1], [.42, .05, .03, 1, 1]],
  eyeF: [[.183, .045, .208, 1.08, 0], [.38, .036, .165, 1.05, 0], [.47, .05, .03, 1, 0], [.5, .05, .02, 1, 0], [.5, .05, .02, 1, 0]],
  iris: [.056, .063], irisP: [.036, .061], lash: .029, lid: 0,
  browY: [-.13, -.13, -.13, -.13, -.13], brow: { o: [-.105, .034], m: [-.02, -.006], i: [.078, .012], w: .023 },
  nose: [[[.018, .07], [.026, .1], [.04, .14], [.012, .168]], [[.268, .085], [.282, .12], [.31, .16], [.27, .196]], [[.42, .1], [.44, .14], [.47, .17], [.45, .2]], [[.43, .1], [.43, .15], [.43, .19], [.43, .22]], [[.4, .1], [.4, .15], [.4, .19], [.4, .22]]],
  // mouth: cx, cy, near half width, far half width
  mouth: [[0, .315, .082, .082], [.215, .31, .08, .058], [.446, .306, .075, .02], [.41, .31, .02, 0], [.36, .28, .01, 0]],
  ear: [[-.4, .15, 1.02], [-.25, .17, 1.1], [-.035, .185, 1.12], [.16, .2, .9], [.3, .2, .6]], earF: [[.4, .15, 1.02], [.44, .13, .5], [.4, .1, .3], [.2, .1, .3], [-.2, .1, .3]], earR: .092,
  blush: [[-.245, .165], [-.045, .19], [.225, .2], [.38, .22], [.38, .22]], blushF: [[.245, .165], [.405, .165], [.5, .2], [.5, .22], [.5, .22]], blushR: .086,
  neck: [[0, .44], [.05, .44], [-.02, .4], [-.02, .4], [0, .42]], nape: [[0, .44], [-.14, .42], [-.2, .4], [-.12, .42], [0, .47]],
  shade: [[[-.4, .02], [-.33, .16], [-.27, .3], [-.12, .44], [0, .52], [-.2, .56], [-.45, .4]], [[-.24, .22], [-.13, .27], [-.04, .345], [.08, .43], [.2, .52], [-.02, .58], [-.3, .4]], [[-.06, .25], [.03, .3], [.085, .37], [.15, .44], [.24, .53], [.05, .56], [-.1, .35]], [[.2, .06], [.22, .2], [.24, .3], [.28, .4], [.32, .5], [.15, .5], [.05, .3]], [[.2, .06], [.22, .2], [.24, .3], [.28, .4], [.32, .5], [.15, .5], [.05, .3]]],
};
// the plaits' middle line from the root (behind the ear) to the bow; rows: near, far; five views
const PLAIT = {
  near: [[[-.36, .27], [-.315, .5], [-.3, .72], [-.3, .98]], [[-.31, .29], [-.255, .5], [-.19, .74], [-.19, 1.0]], [[-.2, .29], [-.15, .5], [-.09, .75], [-.085, 1.02]], [[.03, .37], [.05, .62], [.06, .87], [.06, 1.13]], [[.305, .36], [.31, .64], [.31, .93], [.305, 1.24]]],
  far: [[[.36, .27], [.315, .5], [.3, .72], [.3, .98]], [[.375, .26], [.36, .5], [.33, .73], [.32, .98]], [[.09, .4], [.108, .6], [.118, .8], [.11, 1.0]], [[-.24, .36], [-.25, .6], [-.25, .85], [-.25, 1.1]], [[-.305, .36], [-.31, .64], [-.31, .93], [-.305, 1.24]]],
};
// ---------- expressions ----------
// open upper lid 1 = normal, low = lower lid pushed up, peek = the near eye opens by itself, bi / bo / ba = brow inner / outer / middle (hh, + up), bk = brows knit, mo = mouth open (hh), sq = the open mouth is wide below, mr = round,
// ms = corners up (+) or down (-), mw = width, my = moved down, press = lips pressed, bl = blush, tear 0..1, iris = size, lx ly = look added (lx toward where the face looks), skew = one brow up, nw = nose wrinkled
const B0 = { open: 1, low: 0, peek: 0, bi: 0, bo: 0, ba: 0, bk: 0, mo: 0, sq: 0, mr: 0, ms: .3, mw: .8, my: 0, press: 0, bl: .55, tear: 0, iris: 1, lx: 0, ly: 0, skew: 0, nw: 0 };
export const INGA_EXPR = {
  asleep: { open: 0, low: .12, bi: -.012, bo: -.02, ba: -.012, ms: .1, mw: .62, mo: .008 }, pretend: { open: .02, low: .62, bi: -.05, bo: -.03, ba: -.036, bk: .8, nw: .75, ms: -.45, mw: .66, press: 1, bl: .7 },
  peek: { open: .02, low: .5, peek: .42, bi: -.03, bo: -.02, ba: -.02, bk: .5, nw: .3, ms: -.25, mw: .62, press: .8, bl: .7 }, awake: { open: 1.04, ms: -.05, mw: .66 },
  caught: { open: 1.24, low: -.06, bi: .026, bo: .004, ba: .022, bk: .3, mo: .026, mr: .6, mw: .5, ms: -.2, iris: .92, bl: .75 }, lie: { open: .96, low: .04, lx: -.75, ly: .25, bi: .024, bo: -.004, ba: .014, skew: .35, ms: .25, mw: .6, press: .4, bl: .85 },
  kissed: { open: 0, low: .3, bi: .01, bo: -.01, ms: .75, mw: .74, bl: .9 }, watch: { open: 1.12, low: -.02, bi: .012, bo: -.008, ba: .004, ms: -.12, mw: .6, iris: .97 },
  uneasy: { open: 1.05, bi: .022, bo: -.022, ba: .0, bk: .6, ms: -.45, mw: .66, press: .4, bl: .4 }, sad: { open: .8, low: .12, bi: .026, bo: -.032, ba: -.004, bk: .4, ms: -.75, mw: .7, ly: .15 },
  brave: { open: 1, low: .04, bi: -.024, bo: -.004, ba: -.012, bk: .6, ms: .15, mw: .7, press: .9 }, guilty: { open: .66, low: .05, ly: .6, lx: -.2, bi: .024, bo: -.028, bk: .4, ms: -.55, mw: .62, press: .6, bl: .8 },
  count: { open: .42, low: .03, ly: .8, bi: .006, bo: 0, ms: .2, mw: .58 }, amazed: { open: 1.26, low: -.06, bi: .034, bo: .026, ba: .04, mo: .066, mr: .9, mw: .56, ms: 0 },
  gasp: { open: .74, low: .3, bi: .024, bo: .01, ba: .024, mo: .13, sq: .15, mw: 1.12, ms: 1, bl: 1 }, scared: { open: 1.27, low: -.1, bi: .042, bo: -.012, ba: .02, bk: .7, mo: .036, mw: .7, ms: -.75, iris: .85, bl: .2 },
  stare: { open: 1.36, low: -.13, bi: .036, bo: .016, ba: .034, bk: .3, mo: .052, mr: .85, mw: .46, ms: -.1, iris: .8, bl: .1 }, tearful: { open: .92, low: .14, bi: .036, bo: -.03, ba: .004, bk: .6, ms: -.75, mw: .68, press: .3, tear: .75, bl: .8 },
  decide: { open: .94, low: .08, bi: -.036, bo: .004, ba: -.016, bk: 1, ms: -.15, mw: .7, press: 1, tear: .22, bl: .65 }, hope: { open: 1.13, bi: .034, bo: -.004, ba: .02, bk: .2, mo: .02, mw: .72, ms: .55, bl: .75 },
  crushed: { open: .84, low: .16, bi: .04, bo: -.042, ba: -.002, bk: .6, mo: .014, mw: .66, ms: -.95, tear: .5, bl: .45, ly: .1 }, wonder: { open: 1.2, low: -.04, bi: .03, bo: .012, ba: .028, mo: .05, mr: .7, mw: .58, ms: 0, bl: .6 },
  joy: { open: .8, low: .28, bi: .034, bo: .008, ba: .028, mo: .085, mw: 1.12, ms: 1.2, tear: .35, bl: 1 }, secret: { open: .84, low: .2, bi: .016, bo: .008, ba: .016, ms: 1, mw: .84, bl: .85 },
  moved: { open: .98, low: .12, bi: .034, bo: -.012, ba: .014, bk: .3, ms: .35, mw: .66, tear: .5, bl: .65 }, small: { open: 1.05, bi: .03, bo: -.014, ba: .01, bk: .3, ms: .3, mw: .56, press: .5, bl: .5 },
  trust: { open: 1, low: .06, bi: .014, bo: -.004, ba: .008, ms: .55, mw: .56, press: .7, bl: .7 },
};
function expression(T, e, def) {
  const one = (q) => { if (q == null) return { ...B0, ...T[def] }; if (typeof q === "string") { if (!T[q]) throw new Error(`sk-inga: no expr "${q}" (have ${Object.keys(T).join(", ")})`); return { ...B0, ...T[q] }; } if (q.from !== undefined) return expression(T, q, def); return { ...B0, ...(q.name ? T[q.name] : T[def]), ...q }; };
  if (e && typeof e === "object" && e.from !== undefined) { const a = one(e.from), b = one(e.to), u = clamp(e.u ?? 0), o = {}; for (const q in B0) o[q] = lerp(a[q], b[q], u); return o; }
  return one(e);
}
export function blinkAt(t, seed = 1) {   // one blink per 2.2-4.8 s slot, 7 f long, sometimes a double
  const S = 3.4, i = Math.floor(t / S); let v = 0;
  for (const j of [i - 1, i]) { const t0 = (j + .1 + .75 * hash(seed * 3.1 + j * 7.7)) * S; for (const q of hash(seed + j * 1.9) > .8 ? [0, .3] : [0]) { const u = (t - t0 - q) * 30; if (u > 0 && u < 8) v = Math.max(v, u < 3 ? sm(0, 3, u) : 1 - sm(3.6, 8, u)); } }
  return v;
}
const keyed = (T, a) => { let i = 0; while (i < YAWS.length - 2 && a > YAWS[i + 1]) i++; const u = clamp((a - YAWS[i]) / (YAWS[i + 1] - YAWS[i])); const L = (p, q) => Array.isArray(p) ? p.map((v, j) => L(v, q[j])) : lerp(p, q, u); return L(T[i], T[i + 1]); };

// ---------- the shared head ----------
function head(o, G) {
  const wet = clamp(o.wet ?? 0), C = o.colours ?? ingaCol(wet), k = o.k ?? 200, t = o.t ?? 0, seed = o.seed ?? 1, small = k < 190, close = k >= 520, puff = clamp(o.cheeks ?? 0);
  const X = { ...expression(INGA_EXPR, o.expr, "awake") }; if (o.tear != null) X.tear = o.tear;
  if (puff) { const u = puff; X.mw = lerp(X.mw, .42, u); X.mo *= 1 - u; X.press = lerp(X.press, 1, u); X.ms = lerp(X.ms, .1, u); X.bl = lerp(X.bl, .95, u); X.low = Math.max(X.low, .16 * u); X.my -= .006 * u; }
  let yaw = (((o.yaw ?? 32) + 540) % 360 + 360) % 360 - 180; const s = yaw < 0 ? -1 : 1, a = Math.abs(yaw), pitch = o.pitch ?? 0, roll = o.roll ?? 0;
  const cr = Math.cos(roll * D2R), sr = Math.sin(roll * D2R), sp = Math.sin(pitch * D2R), front = Math.max(0, Math.cos(a * D2R));
  const P = ([x, y], z = 0) => { const yy = y + sp * z * .85, xx = x * s; return [o.x + (xx * cr - yy * sr) * k, o.y + (xx * sr + yy * cr) * k]; };
  const zf = (x, y) => .36 * Math.sqrt(Math.max(.05, 1 - (y / .75) ** 2)) * (.35 + .65 * front) + .04, Pf = (p) => P(p, zf(p[0], p[1])), fall = o.lie ? .045 * Math.min(1, Math.abs(roll) / 30) * k : 0, FW = [0, 0, 0, 0, 0, .3, .8, 1, .7, .3, 0, 0];
  const K = (q) => keyed(G[q], a), lw = Math.max(3, .0185 * k * (close ? .86 : 1)), li = Math.max(1.6, .0115 * k * (close ? .8 : 1)), ink = C.ink ?? INK, talk = o.talk ?? 0, blink = clamp(o.blink ?? 0), side0 = sm(0, 16, a), at = {};
  const hz = (i, [x, y]) => .22 * front * clamp((.1 - y) * 3) ;                                              // the fringe sits in front of the skull: pitch moves it more than the back
  // skin, the jaw drops with the mouth; in profile the nose comes late so it never swells out of a round cheek
  const sk = K("skin").map((p) => [...p]); if (a > 32 && a < 85) { const w = (a - 32) / 53, v = w ** 2.4; for (const i of [3, 4, 5, 6, 7, 8]) { const A = G.skin[1][i], B = G.skin[2][i]; sk[i] = [lerp(A[0], B[0], i === 4 ? v : lerp(v, w, .5)), lerp(A[1], B[1], w)]; } }
  const jaw = talk * .022 + X.mo * .3; for (const [i, w] of [[7, .15], [8, .5], [9, .95], [10, 1], [11, .8], [12, .3]]) sk[i][1] += jaw * w;
  if (puff) { const N = [[3, .012, 0], [4, sm(60, 32, a) * .03, 0], [5, .035, .004], [6, .05, .006], [7, .055, .008], [8, .045, .01], [9, .02, .012], [11, -.03, .012], [12, -.055, 0], [13, -.02, 0]]; for (const [i, dx, dy] of N) { sk[i][0] += dx * puff * (i > 10 ? 1 - sm(40, 80, a) : 1) * (i < 9 && i > 3 ? 1 - .55 * sm(50, 85, a) : 1); sk[i][1] += dy * puff; } }
  const skz = [.36, .3, .16, .14, .13, .13, .13, .14, .15, .17, .22, .26, .2, .1, .02, .3], skP = sk.map((p, i) => P(p, skz[i] * (a > 100 ? .4 : 1))), skD = curve(skP, [0, 15]), showSkin = a < 150;
  const flat = 1 - .035 * wet, cap = K("cap").map((p, i) => { const q = P([p[0] * flat, p[1] * flat], i > 3 && i < 9 ? -.1 : .02); q[1] += fall * FW[i]; return q; }), capD = curve(cap), hf = (s < 0 ? keyed([HAIRFM, G.hairFM1, ...G.hairF.slice(2)], a) : K("hairF")).map((p, i) => i < 5 || i > 18 ? [p[0] * flat, p[1] * flat] : p), hP = hf.map((p, i) => { const q = P(p, hz(i, p)); if (i > 17 && i < 21) q[1] += fall * .7; return q; }), hD = curve(hP, G.hairFC);
  // front rows are not symmetrical (the parting): for a head turned to screen left the front row is the mirrored partner, so nothing jumps when the face passes the front
  const front0 = (T, q) => s > 0 ? q.k : [T[q.m ?? T.indexOf(q)].k[0].map(([x, y]) => [-x, y]), q.m1 ?? q.k[1], ...q.k.slice(2)];
  const strand = (T) => T.map((q) => { const ww = keyed(q.w, a) * 1.1; return ww < .08 || (small && ww < .85) ? "" : brush(keyed(front0(T, q), a).map((p) => P([p[0] * flat, p[1] * flat], hz(0, p))), [.12, .75, 1, .8, .1].map((v) => v * ww * li * (1 + .5 * wet)), wet > .3 ? C.hairS : mix(ink, C.hairS, .35)); }).join("");
  const fine = (T) => small ? "" : [[0, 1, .5], [0, 2, .4], [1, 3, .33], [1, 3, .7], [2, 0, -.35], [3, 4, .5], [3, 1, -.4]].map(([i, j, u], n1) => { const A = keyed(front0(T, T[i]), a), B = keyed(front0(T, T[j]), a); if (n1 === 0 && a < 40) return ""; return brush(A.map((p, m) => P([lerp(p[0], B[m][0], u) * flat, lerp(p[1], B[m][1], u) * flat + .012 * hash(n1 * 3 + m)], hz(0, p))), [.05, .7, 1, .7, .05].map((v) => v * li * 1.15), n1 % 3 === 1 ? C.hairL : C.hairS, n1 % 3 === 1 ? .75 : .8); }).join("");
  const float = clamp(o.float ?? 0), wisps = (sel) => G.wisps.map((q, j) => { if (!sel(j)) return ""; const w = keyed(q.w, a) * k * (1 + .5 * wet * (j < 4 ? 1 : 0)); if (w < 1.2 || (small && j > 3) || (wet > .5 && j > 3)) return ""; const sw = Math.sin(t * 1.7 + j * 1.9 + seed) * (.006 + .02 * float), p = keyed(front0(G.wisps, q), a).map(([x, y], i) => P([x + sw * i, y - float * .012 * i * i * (j > 3 ? 1 : .3)], j < 2 ? hz(0, [x, y]) : .1)), c = [.3, .95, .8, .1]; return brush(p, c.map((v, i) => v * w + (j > 3 ? 0 : li * (i ? 1.5 : 0))), j > 3 ? ink : mix(ink, C.hairS, .2)) + (j > 3 ? "" : brush(p, c.map((v) => v * w), wet > .4 ? C.hairS : C.hair)); }).join("");
  const rim = (pts, col, w, inset = .036) => brush(pts.map(([p, z]) => { const l = Math.hypot(p[0], p[1]) || 1, m = 1 - inset / l; return P([p[0] * m, p[1] * m], z); }), pts.map((_, i) => w * k * [.1, .8, 1, .9, .6, .1][i]), col);
  // ---- ears ----
  const ear = (key, far) => {
    const [ex, ey, es] = K(key); if (far ? a > 22 : a > 140) return ""; const r = G.earR * es, d = far ? 1 : -1, pf = .95;
    const E = (l) => l.map(([x, y]) => P([ex - (far ? -1 : 1) * x * r * pf, ey + y * r], -.04)); if (!far) at.ear = P([ex, ey], -.04);
    const D = curve(E([[-.55, -.5], [-.1, -1], [.55, -.86], [.92, -.2], [.72, .52], [.2, .98], [-.4, .86], [-.7, .35]]));
    return fillP(D, C.skin) + clip(D, fillP(curve(E([[-.9, -1.1], [.75, -1.1], [.35, -.3], [-.05, .05], [.05, .5], [-.35, 1], [-1, .8]])), C.skinS, .55)) + line(D, lw * .85, ink) + (small ? "" : brush(E([[.55, -.35], [.2, -.5], [-.1, -.2], [-.12, .2]]), [.2, 1, .9, .1].map((v) => v * li * .9), mix(C.skinS, C.lip, .55)));
  };
  // ---- face ----
  const mrg = sm(16, 32, a);                                                                       // from the 3/4 on the near ear runs into the cheek without a line between them
  const earIn = () => { if (mrg < .02 || a > 125) return ["", ""]; const [ex, ey, es] = K("ear"), r = G.earR * es, E = (l) => l.map(([x, y]) => P([ex + x * r, ey + y * r], -.02)); return [fillP(curve(E([[-.05, -.9], [.9, -1.3], [2, -1], [2, .5], [1.05, .85], [.5, .72], [-.1, .45]])), C.skin, mrg), small ? "" : brush(E([[.62, -.72], [.32, -.4], [.3, .0], [.55, .28]]), [.3, 1, .9, .1].map((v) => v * li * mrg), ink)]; };
  let face = "", fe = "", un = "", br = ""; const eyeAt = {};
  if (showSkin) {
    let f = fillP(curve(K("shade").map((p) => P(p, .08))), C.skinS, (o.shade ?? .5) * (1 - .55 * (1 - side0)));
    f += `<g transform="translate(0,${R1(.024 * k)})">${fillP(hD, C.skinS, .6)}</g>`;                       // the hair's shadow on the forehead and cheek
    if (!small) f += brush([2, 3, 4, 5].map((i) => P([sk[i][0] - .018, sk[i][1]], skz[i])), [.1, .8, 1, .1].map((v) => v * .014 * k * side0), C.skinL, .85);
    for (const [b, w] of [["blush", 1], ["blushF", 1 - sm(20, 60, a) * .6]]) if (a < 115 && !(b === "blushF" && a > 62)) { const p = Pf(K(b)), rx = G.blushR * k * (b === "blushF" ? w * Math.max(.5, front) : lerp(1, .95, sm(60, 90, a))), ry = G.blushR * k; f += (small ? [[1, .36]] : [[1.36, .1], [1.12, .11], [.86, .12], [.56, .1]]).map(([z, op]) => fillP(curve(blob(p[0] + (1 - z) * .02 * k, p[1] + (z - 1) * .02 * k, rx * z * 1.06, ry * z * .86, seed + z * 3, .045, 12)), C.blush, Math.min(1, X.bl * op * 1.35))).join(""); }
    for (const [key, side] of [["eyeN", -1], ["eyeF", 1]]) {
      const e = K(key), vis = key === "eyeN" ? a < 112 : a < 58; eyeAt[key] = Pf(e); if (!vis) continue;
      const q = { Pf, k, blink, look: [clamp((o.look?.[0] ?? 0) * s * cr + (o.look?.[1] ?? 0) * sr * s + X.lx * sm(0, 14, a), -1.2, 1.2), clamp((o.look?.[1] ?? 0) * cr - (o.look?.[0] ?? 0) * sr + X.ly, -1.2, 1.2)], s, C, ink, li, small, glint: !o.double, close, a, t, seed, wet };
      fe += eye(e, side, G, X, q); br += brow(e, side, G, X, q, keyed(G.browY, a));
    }
    fe += nose(K("nose"), Pf, k, a, yaw, G, C); f += freckles(K, Pf, k, a, G, C, small, close) + (X.nw > .05 && !small ? wrinkle(K("nose"), Pf, k, a, X.nw, C, li) : "");
  const mth = mouth(K("mouth"), X, talk, Pf, k, C, ink, lw, li, a) + (puff > .3 && !small ? puffs(K("mouth"), Pf, k, a, puff, C, li) : "");
    const [ep, el] = earIn(); face = fillP(skD, C.skin) + ep + clip(skD, f + fe + mth);
    // the outline: full round the face, thin and gone along the near jaw in profile (the neck begins there)
    const op = 1 - sm(50, 78, a), out = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => skP[i]), near = [11, 12, 13].map((i) => skP[i]);
    face += line(curve(op > .5 ? mrg > .9 ? out.concat(near.slice(1)) : out.concat(near.slice(1), [skP[14]]) : out, [], false), lw, ink) + (op > .5 && mrg > .9 ? brush([near[2], [lerp(near[2][0], skP[14][0], .22), lerp(near[2][1], skP[14][1], .22)]], [lw, .3], ink) : op <= .5 && op > .02 ? brush([out[9], ...near], [1, 1, .9, .7].map((v) => v * lw * op * 2), ink) : "");
    if (op <= .5) face += brush([out[10], [lerp(near[0][0], near[1][0], .5), lerp(near[0][1], near[1][1], .4)]], [lw, .3], ink);
    face += el + br + (wet > .1 ? clip(skD, runs(P, k, a, t, seed, wet, C, small)) : "");
  }
  const [mx, my] = K("mouth"), J = P(sk[11], .2);
  Object.assign(at, { crown: P(K("cap")[0], .02), chin: skP[10], mouth: Pf([mx, my]), nape: P(K("nape"), -.12), neckTop: P(K("neck"), -.02), jawF: J }); at.nose = Pf(K("nose")[2]);
  at.eyeL = (s > 0 ? eyeAt.eyeN : eyeAt.eyeF) ?? P([0, 0]); at.eyeR = (s > 0 ? eyeAt.eyeF : eyeAt.eyeN) ?? P([0, 0]); at.ear ??= P(K("ear").slice(0, 2), -.04);
  logHead({ owner: o.owner ?? "inga", head: [o.x, o.y], rot: roll, headH: k, headW: .95 * k, jaw: at.neckTop, neckTop: at.neckTop, neckBase: P([K("neck")[0], K("neck")[1] + .4], -.05), k: 1, view: a < 60 ? "front" : a < 110 ? "side" : "back", hidden: true });
  return { fine, C, G, X, P, K, k, a, s, wet, float, wisps, skP, close, yaw, roll, t, seed, small, ink, lw, li, front, side0, at, cap, capD, hf, hP, hD, strand, rim, ear, face, showSkin, o };
}

// ---------- eye: u -.5 = outer corner, +.5 = inner corner; v in hh ----------
const EU = [[-.5, .014], [-.36, -.043], [-.12, -.07], [.12, -.069], [.34, -.034], [.5, .032]], EL = [[.5, .032], [.3, .052], [.04, .06], [-.24, .05], [-.5, .014]];
const PU = [[-.45, -.004], [-.27, -.04], [0, -.058], [.26, -.058], [.44, -.044], [.5, -.012]], PL = [[.5, -.012], [.44, .05], [.33, .064], [-.03, .043], [-.45, -.004]];
function eye(e, side, G, X, q) {
  const [cx, cy, w, hs, pr] = e, { Pf, k, C, ink, li } = q, B = q.blink, near0 = side < 0;
  const near = side < 0 ? 1 : -1, c = ([u, v]) => Pf([cx + near * u * w, cy + v]);
  X = { ...X }; if (X.peek && near0) X.open = Math.max(X.open, X.peek), X.low = Math.min(X.low, .35);
  const mixp = (A, Z) => A.map((p, i) => [lerp(p[0], Z[i][0], pr), lerp(p[1], Z[i][1], pr) * hs]);
  const U0 = mixp(EU, PU), L0 = mixp(EL, PL), base = (u) => lerp(.018, -.004, pr) * hs + (u + .5) * lerp(.012, 0, pr);
  const shut = (u) => base(u) + .036 * hs * (1 - Math.min(1, 4 * u * u)) * (1 - 2.6 * Math.max(0, X.low - .25) * (X.open < .2 ? 1 : 0)) - X.low * .02;                                    // where the lids meet
  const lo = (p) => { const v = lerp(p[1], base(p[0]) + (p[1] - base(p[0])) * (1 - X.low * .75), 1); return [p[0], lerp(v, shut(p[0]), B * .8)]; };
  const up = (p) => { const op = X.open >= 1 ? 1 + (X.open - 1) * .55 : X.open, v = base(p[0]) + (p[1] - base(p[0])) * op, z = lerp(shut(p[0]), v, op < .35 ? clamp(op / .35) : 1); return [p[0], lerp(z, shut(p[0]), B)]; };
  const U = U0.map(up), L = L0.map(lo), D = curve(U.concat(L.slice(1, -1)).map(c), [0, 5]), openness = Math.min(1, X.open / .35) * (1 - B);
  let s = "";
  if (!q.small && openness > .4) s += brush(U.slice(1, 4).map(([u, v]) => c([u * .8 + .02, v - .034 - .01 * (X.open < 1 ? 1 : 0)])), [.1, .8, .1].map((v) => v * li * .6), mix(C.skinS, C.lip, .5), .8);
  if (openness > .06) {
    let i0 = fillP(D, C.white) + fillP(curve(U.concat(U.slice().reverse().map(([u, v]) => [u, v + .03 * openness])).map(c), [0, 5, 6, 11]), C.whiteS, .8);
    const rx = lerp(G.iris[0], G.irisP[0], pr) * X.iris * (side > 0 ? .75 + .25 * Math.min(1, w / G.eyeF[0][2]) : 1), ry = lerp(G.iris[1], G.irisP[1], pr) * X.iris * (pr > .5 ? 1 : 1);
    const ix = cx + lerp(0, .28 * w, pr) + q.look[0] * lerp(.24 * w, q.look[0] < 0 ? .3 * w : .06 * w, pr), iy = cy + lerp(-.004, .002, pr) * hs + q.look[1] * .026, [x, y] = Pf([ix, iy]);
    i0 += oval(x, y, rx * k, ry * k, C.irisD) + oval(x, y + ry * .06 * k, rx * .84 * k, ry * .86 * k, C.iris) + (q.small ? "" : fillP(curve([[-.62, .3], [0, .5], [.62, .3], [.4, .72], [0, .84], [-.4, .72]].map(([p, r]) => [x + p * rx * k, y + r * ry * k]), [0, 2]), C.irisL)) + (q.close ? Array.from({ length: 13 }, (_, i) => { const an = i / 13 * 6.283 + .2 * hash(i + 3), r0 = .56 + .06 * hash(i), r1 = .74 + .12 * hash(i * 3.1); return brush([[r0, 0], [(r0 + r1) / 2, .02], [r1, 0]].map(([r, d]) => [x + Math.cos(an + d) * r * rx * k, y + Math.sin(an + d) * r * ry * k]), [.5, 1, .1].map((v) => v * .0045 * k), Math.sin(an) > .1 ? mix(C.irisL, C.skinL, .3) : C.irisD, .8); }).join("") : "") + oval(x, y - ry * .02 * k, rx * .46 * k, ry * .48 * k, C.pupil);
    if (q.glint) { const g = (q.small ? .34 : .27) * G.iris[0] * k; i0 += oval(x - rx * .36 * k, y - ry * .36 * k, g * lerp(1, .72, pr), g, C.glint) + (q.small ? "" : oval(x + rx * .34 * k, y + ry * .34 * k, g * .42 * lerp(1, .7, pr), g * .42, C.glint, .85)); }
    s += clip(D, i0);
  }
  if (!q.small) s += brush((pr > .6 ? L.slice(1) : L).map(c), (pr > .6 ? [.1, .8, .8, .3] : [.3, .8, 1, .8, .5]).map((v) => v * li * (openness > .06 ? .8 : .1)), mix(C.skinS, ink, .5));
  if (q.close && openness > .3) s += brush(L.slice(1, 4).map(([u, v]) => c([u, v - .0065])), [.1, 1, .1].map((v) => v * .006 * k), C.glint, .75) + brush(L.map(([u, v]) => c([u * .96, v + .016])), [.1, .7, 1, .7, .1].map((v) => v * .005 * k), mix(C.skinS, C.lip, .4), .7);   // the wet edge of the lower lid
  // the upper lash line: a wing at the outer corner, thick over the iris; in profile a small lash points forward
  const W = G.lash * k * (1 - .25 * B) * (1 - .16 * pr) * (1 - .3 * clamp((X.open - 1) / .28)), wg = .7, u0 = U[0], u5 = U[5], wing = c([u0[0] - lerp(.17, .2, pr) * wg, u0[1] + lerp(-.004, .004, pr) + B * .008]), end = c([u5[0] + lerp(.02, .1, pr), u5[1] + lerp(.006, -.022, pr) * (1 - B)]);
  s += brush([wing, ...U.map(c), end], [.06, .5, .9, 1, .95, .7, .32, .05].map((v) => v * W), ink);
  if (!q.small && q.a < 60) for (const [uu, l] of q.close ? [[.5, 1], [.95, .85], [1.5, .6]] : [[.5, 1]]) { const i = Math.floor(uu), f = uu - i, m = c([lerp(U[i][0], U[i + 1][0], f), lerp(U[i][1], U[i + 1][1], f)]), z = c([lerp(U[i][0], U[i + 1][0], f) - .12 * l, lerp(U[i][1], U[i + 1][1], f) - .036 * l * (1 - B) + .024 * B]); s += brush([m, z], [W * .5 * l * (1 - sm(40, 60, q.a)), .3], ink); }
  if (openness < .3 && !q.small) for (const u of [-.3, -.05, .2]) { const v = shut(u); s += brush([c([u, v]), c([u - .035, v + .016])], [W * .42, .3], ink); }
  if (X.open < .2 && X.low > .4 && !q.small) s += brush([c([-.7, shut(-.5) + .012]), c([-.58, shut(-.5) + .024]), c([-.46, shut(-.5) + .03])], [.1, .8, .1].map((v) => v * li), ink) + brush([c([.6, shut(.5) - .03]), c([.52, shut(.5) - .004]), c([.54, shut(.5) + .022])], [.1, .8, .1].map((v) => v * li), mix(C.skinS, ink, .5));
  if (X.tear > .02) s += tears(c, q, X.tear, L, side, pr);
  return s;
}
// tears: water on the lower lid, a wet track down the cheek and drops that run down it (each eye its own clock)
function tears(c, q, amt, L, side, pr) {
  const { k, C, li } = q, t = q.t ?? 0; let s = ""; if (q.small) amt *= .8;
  const pool = L.slice(1).map(c), p2 = L.slice(1).reverse().map(([u, v]) => c([u, v - .016 * amt])); s += fillP(curve(pool.concat(p2), [0, 3, 4, 7]), C.tear, .9 * Math.min(1, amt * 1.5));
  const v0 = L[2][1], way = [[-.02, v0], [-.07, v0 + .08], [-.06, v0 + .17], [.0, v0 + .27], [.08, v0 + .4]], at = (u) => { const x = clamp(u) * 3.999, i = Math.floor(x), f = x - i; return c([lerp(way[i][0], way[i + 1][0], f), lerp(way[i][1], way[i + 1][1], f)]); };
  s += brush([0, .25, .5, .75, .95].map(at), [.8, 1, .9, .7, .1].map((v) => v * .013 * k * amt), C.tear, .55);                                     // the wet track stays
  for (const d of [0, .52]) { const p = (((t / 2.1 + d + side * .16 + q.seed * .13) % 1) + 1) % 1, u = p * p * .55 + p * .45, z = sm(0, .16, p) * amt, e = Math.max(.001, u), T0 = Math.max(0, e - .34) + sm(.8, 1, p) * .2; if (z < .03 || u > .985) continue;
    const [x, y] = at(e), rr = .02 * k * z, tr = [0, .33, .66, 1].map((f) => at(lerp(Math.min(T0, e), e, f))), D = `M${R1(x)},${R1(y - rr * 2.1)}C${R1(x + rr * .5)},${R1(y - rr * 1)} ${R1(x + rr)},${R1(y - rr * .4)} ${R1(x + rr)},${R1(y + rr * .15)}A${R1(rr)},${R1(rr)} 0 0 1 ${R1(x - rr)},${R1(y + rr * .15)}C${R1(x - rr)},${R1(y - rr * .4)} ${R1(x - rr * .5)},${R1(y - rr)} ${R1(x)},${R1(y - rr * 2.1)}Z`;
    s += (e > .05 ? brush(tr, [.2, .7, 1, 1].map((v) => v * rr * 1.05), C.tear, .85) : "") + fillP(D, C.tear) + (q.small ? "" : line(D, li * .5, C.tearS) + fillP(curve(blob(x - rr * .3, y + rr * .2, rr * .26, rr * .36, 2, .05, 7)), "#ffffff")); }
  return s;
}

function brow(e, side, G, X, q, by) {
  const [cx, cy, w, hs, pr] = e, { Pf, k, ink } = q, b = G.brow, f = w / G.eyeN[0][2], near = side < 0 ? 1 : -1, bd = q.blink * .006 + (X.open < .4 ? .006 : 0), sk = X.skew * (side < 0 ? .045 : -.004);
  const p = ([x, y], l, kn = 0) => Pf([cx + near * (x + kn * .02 * X.bk) * f, cy + by + y - l - sk + bd]);
  const o = p(b.o, X.bo), m = p(b.m, X.ba), i = p(b.i, X.bi, 1), om = p([(b.o[0] + b.m[0]) / 2, (b.o[1] + b.m[1]) / 2 - .008], (X.bo + X.ba) / 2), mi = p([(b.m[0] + b.i[0]) / 2, (b.m[1] + b.i[1]) / 2 - .003], (X.ba + X.bi) / 2);
  return brush([o, om, m, mi, i], [.1, .62, .92, 1, .62].map((v) => v * b.w * k + (v > .5 ? li2(k) * .3 : 0)), q.C.brow);
}
const li2 = (k) => Math.max(1.6, .012 * k);
// freckles: over the nose and both cheeks, each at its own place (hh around the cheek's middle)
const FR = [[-.085, -.03, 1], [-.05, -.052, .8], [-.04, -.008, 1.1], [-.005, -.04, .9], [.0, .012, 1], [.036, -.03, 1.1], [.045, .012, .8], [-.075, .02, .8], [.08, -.012, 1], [-.03, .038, .7], [.075, .032, .7], [-.11, -.005, .7]];
function freckles(K, Pf, k, a, G, C, small, close) {
  if (a > 112) return ""; const nb = K("blush"), fb = K("blushF"), ns = K("nose")[1], fr = Math.max(0, Math.cos(a * D2R)), pr = sm(60, 85, a), out = [], N = small ? 5 : FR.length, r0 = (small ? .0115 : .0088) * k;
  const put = (cx, cy, sx, [x, y, r], flip) => { const p = Pf([cx + x * sx * flip, cy - .022 + y]); out.push(`<ellipse cx="${R1(p[0])}" cy="${R1(p[1])}" rx="${R1(r0 * r * Math.max(.6, sx))}" ry="${R1(r0 * r * .86)}"/>`); };
  for (let i = 0; i < N; i++) { put(nb[0] + .02 * (1 - pr) + .02 * pr, nb[1], lerp(.95, 1.05, pr), FR[i], 1); if (a < 62) put(fb[0] - .015, fb[1], Math.max(.3, fr * .95), FR[i], -1); }
  if (a < 70) for (const [x, y, r] of [[-.022, -.02, 1], [.012, -.005, .9], [-.004, -.045, .8], [.03, -.036, .7]].slice(0, small ? 2 : 4)) put(ns[0] - .012, ns[1] + .02, 1, [x, y, r], 1);
  return `<g fill="${C.freckle}" opacity="${close ? .62 : .8}">${out.join("")}</g>`;
}
const wrinkle = (n, Pf, k, a, u, C, li) => [[-.028, -.012, .03, -.03], [-.03, .014, .028, -.004]].map(([x0, y0, x1, y1]) => brush([[n[0][0] + x0, n[0][1] + y0], [n[0][0] + (x0 + x1) / 2, n[0][1] + (y0 + y1) / 2 - .01], [n[0][0] + x1, n[0][1] + y1]].map(Pf), [.1, 1, .1].map((v) => v * li * .85), mix(C.skinS, C.lip, .45), u)).join("");
// full cheeks: a light on the ball of the cheek, a short soft fold under it
const puffs = ([mx, my, wn, wf], Pf, k, a, u, C, li) => [[-1, wn], [1, wf]].map(([d, w]) => d > 0 && a > 24 ? "" : brush([[mx + d * w * 2.1, my - .115], [mx + d * w * 2.6, my - .095], [mx + d * w * 2.95, my - .045]].map(Pf), [.1, 1, .1].map((v) => v * .024 * k), C.skinL, .75 * u) + brush([[mx + d * w * 1.25, my + .06], [mx + d * w * 1.8, my + .095], [mx + d * w * 2.45, my + .085]].map(Pf), [.1, 1, .1].map((v) => v * li), mix(C.skinS, C.lip, .35), u * .8)).join("");
// water that runs down a wet face: thin bright tracks with a bead, they stay on the skin (no falling drops)
function runs(P, k, a, t, seed, wet, C, small) {
  let s = ""; const A = [[-.12, -.2, .1], [.17, -.24, .45], [-.24, -.02, .75], [.3, -.05, .3], [.04, .12, .6]];
  A.slice(0, small ? 3 : 5).forEach(([x, y, ph], j) => { const x0 = x + .16 * Math.sin(a * D2R), u = ((t * .42 + ph + seed * .17) % 1 + 1) % 1, y1 = y + .1 + u * .34, z = Math.sin(Math.PI * clamp(u * 1.05)) * wet, wv = (v) => .012 * Math.sin(v * 21 + j); if (z < .06) return; const q = [Math.max(y, y1 - .16), y1 - .1, y1 - .04, y1].map((v) => P([x0 + wv(v), v], .3)); s += brush([...q, [q[3][0], q[3][1] + .012 * k]], [.1, .35, .7, 1.7, .9].map((v) => v * .012 * k), C.wet, .7 * z); });
  return s;
}
function nose(p0, Pf, k, a, yaw, G, C) {
  let p = p0; if (a < 14) { const u = yaw / 28 + .5, v = Math.abs(u - .5) * 2, z = keyed(G.nose, a); p = z.map((r, i) => [lerp(i === 3 ? 0 : i === 2 ? .012 : .006, r[0], .4 + .6 * v), r[1]]); }                      // it straightens as the face passes the front, so its mirror never jumps far
  const col = mix(C.line ?? mix(C.skinS, C.lip, .8), INK, .22), op = 1 - sm(58, 74, a), w = 1.05;
  if (op <= .02) return a < 105 ? fillP(curve(blob(...Pf([keyed(G.nose, a)[3][0] - .005, keyed(G.nose, a)[3][1] + .005]), .016 * k, .012 * k, 4, .1, 7)), mix(C.skinS, C.lip, .3), .7) : "";
  return brush(p.map(Pf), [.002, .009, .017, .004].map((v) => v * k * w), col, op);
}
const three = (v) => (v <= .3 ? lerp(1, .84, v / .3) : v <= .65 ? lerp(.84, 1.08, (v - .3) / .35) : lerp(1.08, .72, (v - .65) / .35));   // talk: small, open, round
function mouth(m, X, talk, Pf, k, C, ink, lw, li, a) {
  if (a > 112) return ""; const [cx, cy, wn, wf] = m, rd = Math.max(X.mr, sm(.72, 1, talk) * .8), wide = X.mw * lerp(1, three(talk) * (X.mw < .7 ? 1.18 : 1), Math.min(1, talk * 4)), mo = X.mo * (1 - .35 * talk) + talk * .066, N = 9, prof = sm(60, 85, a), bow = X.ms * .024 * (1 - .4 * prof), teeth = clamp((X.ms - .6) * 2) * sm(.05, .08, mo);
  const up = [], lo = [];
  for (let i = 0; i < N; i++) {
    const u = i / (N - 1) * 2 - 1, arc = 1 - u * u, wu = u < 0 ? wn : wf, xu = cx + u * wu * wide, y0 = cy + X.my + bow * (arc * 2 - 1) + (mo > .02 && X.ms < -.5 ? -.01 : 0), cu = Math.sqrt(Math.max(0, arc)), cl = Math.sqrt(Math.max(0, lerp(arc, 1 - u ** 4, X.sq + .2)));
    up.push([xu, y0 - cu * mo * (.42 + .1 * rd) * (1 - .6 * clamp(X.ms - .4)) + (mo > .02 && X.ms > .3 ? bow * arc * .3 : 0)]); lo.push([xu, y0 + cl * mo * (.62 + .25 * clamp(X.ms - .4))]);
  }
  if (prof > 0 && mo > .004) for (let i = 0; i < N; i++) { const u = i / (N - 1); lo[i][1] += prof * mo * .25 * (1 - u); up[i][1] += prof * mo * .5 * (1 - u); }
  let s = ""; const dark = mix(C.lip, INK, .3), th = .0145 * k;
  if (mo > .006) {
    const D = curve([...up, ...lo.slice(1, -1).reverse()].map(Pf), rd > .5 ? [] : [0, N - 1]), [tx, ty] = Pf([cx + (wf - wn) * .2 * wide - prof * .02, Math.max(...lo.map((q) => q[1])) + mo * .02]);
    s += fillP(D, C.mouth) + (mo > .022 ? clip(D, fillP(curve(blob(tx, ty, (wn + wf) * .42 * wide * k, mo * .38 * k, 4, .04)), C.tongue) + (teeth > .05 ? fillP(curve(up.slice(1, 8).map(([x, y]) => Pf([x, y - .01])).concat(up.slice(1, 8).reverse().map(([x, y], i) => Pf([x, y + .018 * Math.sin((i + 1) / 8 * Math.PI) ** .5]))), [0, 6, 7, 13]), C.white, teeth) : "")) : "") + line(D, li * 1.1, mix(C.lip, INK, .6));
  } else {
    s += brush(up.map(Pf), [.25, .6, .9, 1, 1, 1, .9, .6, .25].map((v) => v * th), dark) + brush(up.slice(3, 6).map(([x, y]) => Pf([x, y + .036])), [.1, 1, .1].map((v) => v * .009 * k), C.skinS, .9);
    const g = Math.max(clamp((X.ms - .5) * .9), .55 * X.press * clamp(1 - Math.abs(X.ms))); if (g > .05) for (const [i, j] of [[0, 1], [N - 1, N - 2]]) { if (i && prof > .4) continue; const c = up[i], d = Math.sign(up[i][0] - up[j][0]); s += brush([[c[0] - d * .008, c[1] - .013], [c[0] + d * .003, c[1] - .001], [c[0] + d * .012, c[1] + .009]].map(Pf), [.15, 1, .1].map((v) => v * th * .8 * g), dark); }
  }
  return s;
}
// ---------- braids and bows ----------
function along(pts, n) {   // n + 1 points evenly along a smooth line, with tangents
  const S = [], m = pts.length, at = (i) => pts[Math.max(0, Math.min(m - 1, i))];
  for (let i = 0; i < m - 1; i++) for (let j = 0; j < 10; j++) { const u = j / 10, a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2), f = (q) => .5 * (2 * b[q] + (c[q] - a[q]) * u + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * u * u + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * u ** 3); S.push([f(0), f(1)]); }
  S.push(pts[m - 1]); const L = [0]; for (let i = 1; i < S.length; i++) L.push(L[i - 1] + Math.hypot(S[i][0] - S[i - 1][0], S[i][1] - S[i - 1][1]));
  return (u) => { const q = u * L[L.length - 1]; let i = 1; while (i < S.length - 1 && L[i] < q) i++; const f = (q - L[i - 1]) / ((L[i] - L[i - 1]) || 1), a = S[i - 1], b = S[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return { x: lerp(a[0], b[0], f), y: lerp(a[1], b[1], f), dx: (b[0] - a[0]) / l, dy: (b[1] - a[1]) / l }; };
}
export function braid(pts, n, w, k, C, o = {}) {   // each strand: one hand-cut lobe (fill + line in one path), a shade on its far side, a light on the near one, the cut where the next strand comes over
  const f = along(pts, n), ink = C.ink ?? INK, lw = Math.max(2.6, .0165 * k), small = k < 190, side = o.side ?? 1; let s = "", A2 = "", B2 = "";
  for (let i = n - 1; i >= 0; i--) {
    const A = f(i / n), Z = f(Math.min(1, (i + 1.4) / n)), L = Math.hypot(Z.x - A.x, Z.y - A.y) || 1, dx = (Z.x - A.x) / L, dy = (Z.y - A.y) / L, ww = w * (i === 0 ? .94 : lerp(1, .84, i / n)), off = (i % 2 ? 1 : -1) * .1 * side;
    const T = ([u, v]) => [A.x + dx * u * L - dy * v * ww, A.y + dy * u * L + dx * v * ww];
    s += both(curve([[-.02, -.1], [.2, -.46], [.5, -.52], [.8, -.34 + off * .5], [1, off], [.8, .34 + off * .5], [.5, .52], [.2, .46], [-.02, .1]].map(T), [4]), C.hair, lw, ink); if (small) continue;
    s += fillP(curve([[.2, -.4], [.5, -.43], [.8, -.24 + off * .5], [.9, off], [.55, -.14]].map(T), [3]), C.hairS, .55) + line(curve([[.24, .37], [.48, .395], [.7, .31]].map(T), [], false), .012 * k, C.hairL) + line(`M${T([.98, off]).map(R1)}L${T([.62, off * .4]).map(R1)}`, .009 * k, ink);
  }
  return s;
}
export function bow(x, y, r, rot, k, C, sway = 0) {
  const a = rot * D2R, c = Math.cos(a), q = Math.sin(a), T = ([u, v]) => [x + (u * c - v * q) * r, y + (u * q + v * c) * r], ink = C.ink ?? INK, lw = Math.max(2.4, .015 * k), small = k < 190; let s = "";
  { const w = sway * .012, D = curve([[-.13, .1], [-.28 + w * 5, .8], [-.42 + w * 13, 1.68], [.02 + w * 14, 1.76], [.42 + w * 13, 1.66], [.27 + w * 5, .8], [.13, .1]].map(T), [0, 2, 4, 6]); s += small ? both(D, C.bow, lw, ink) : fillP(D, C.bow) + (small ? "" : fillP(curve([[.03, .2], [.02 + w * 5, .8], [.1 + w * 13, 1.72], [.42 + w * 13, 1.66], [.27 + w * 5, .8], [.13, .1]].map(T), [0, 2, 3, 5]), C.bowS, .45) + brush([[0, .3], [-.01 + w * 5, .8], [.02 + w * 10, 1.3]].map(T), [.4, 1, .1].map((v) => v * .012 * k), C.bowS)) + line(D, lw, ink); }
  for (const d of [-1, 1]) { const D = curve([[.1 * d, -.1], [.5 * d, -.42], [1.02 * d, -.5], [1.1 * d, .02], [.98 * d, .44], [.5 * d, .3], [.1 * d, .14]].map(T), [2, 4]); s += small ? both(D, C.bow, lw, ink) : fillP(D, C.bow) + (small ? "" : brush([[.2 * d, -.02], [.46 * d, -.08], [.7 * d, -.06]].map(T), [1, .8, .1].map((v) => v * .016 * k), C.bowS) + brush([[.2 * d, .08], [.4 * d, .13], [.56 * d, .18]].map(T), [.8, .6, .1].map((v) => v * .013 * k), C.bowS)) + line(D, lw, ink); }
  const D = curve([[-.17, -.17], [0, -.22], [.17, -.17], [.2, .05], [.13, .22], [0, .25], [-.13, .22], [-.2, .05]].map(T)); return s + both(D, C.bow, lw * .9, ink);
}
function lagged(o, t, d) {   // where the head was: a late follow with one small overshoot
  if (!o.past) return { x: 0, y: 0, roll: 0, yaw: null }; const n0 = { x: o.x, y: o.y, roll: o.roll ?? 0, yaw: o.yaw ?? 0 }, a = { ...n0, ...o.past(t - d) }, b = { ...n0, ...o.past(t - 2 * d) };
  return { x: 1.22 * a.x - .22 * b.x - o.x, y: 1.22 * a.y - .22 * b.y - o.y, roll: 1.22 * a.roll - .22 * b.roll - (o.roll ?? 0), yaw: 1.22 * a.yaw - .22 * b.yaw };
}
// lying: the plait runs over the pillow down onto her collar (key-I7): offsets from the head centre, hh, screen axes for a face turned right
const LIE = { near: [[0, 0], [-.1, .5], [.02, .7], [.2, .9]], far: [[0, 0], [.4, .5], [.46, .68], [.5, .86]], near0: [[0, 0], [-.42, .46], [-.44, .68], [-.36, .92]], far0: [[0, 0], [.4, .46], [.43, .68], [.36, .92]] };
function plaitPts(h, sd) {   // sd: +1 the plait on screen right when she faces us
  const { o, k, t, seed, P } = h, by = o.bodyYaw ?? h.yaw, row = (yaw) => { const y = (((yaw + 540) % 360) + 360) % 360 - 180, s = y < 0 ? -1 : 1, near = sd * s < 0; return keyed(PLAIT[near ? "near" : "far"], Math.abs(y)).map(([x, v]) => [x * s, v]); };
  const len = (o.plaits === "short" ? .8 : o.plaits) ?? 0, out = [], isN = sd * h.s < 0, give = o.plaitTo?.[isN ? "near" : "far"], fl = h.float;
  for (let i = 0; i < 4; i++) {
    const w = [0, .45, .85, 1][i], lg = lagged(o, t, [0, .07, .13, .19][i]), A = row(lg.yaw === null || !i ? h.yaw : lerp(h.yaw, lg.yaw, 1)), B = row(by), p = [lerp(A[i][0], B[i][0], w), lerp(A[i][1], B[i][1], w)];
    if (len && i) p[1] = p[1] * 1 + (len - 1) * (i / 3);
    const R = P([p[0] * h.s, p[1]], -.02), F = [o.x + p[0] * k, o.y + p[1] * k], sw = Math.sin(t * 1.9 + seed * 2.1 + sd * .7 - i * .55) * .012 * i * k, g = [0, .5, .85, 1][i];
    if (give && i) { const q = give[i]; out.push([q[0] + sw * .6, q[1]]); continue; }
    if (o.lie && i) { const e = sm(30, 80, h.a), z = [LIE[isN ? "near0" : "far0"][i], LIE[isN ? "near" : "far"][i]]; out.push([o.x + h.s * lerp(z[0][0], z[1][0], e) * k + lg.x * g * .5, o.y + (lerp(z[0][1], z[1][1], e) * (len ? 1 + (len - 1) * i / 3 : 1)) * k]); continue; }
    if (fl && i) { const d = Math.sign(p[0] * 1) || sd, ph = t * 1.5 + sd - i * .8, lf = [0, .1, .42, .82][i]; F[0] += fl * k * (d * [0, .1, .2, .24][i] + Math.sin(ph) * .035 * i); F[1] -= fl * k * (lf * .8 + Math.cos(ph * .8) * .02 * i); }
    out.push([lerp(R[0], F[0], g) + lg.x * g + sw - (lg.roll * D2R) * p[1] * k * .35 * (i ? 1 : 0), lerp(R[1], F[1], g) + lg.y * g * .5]);
  }
  return out;
}

const hemLine = (h, from, to, corners) => { const I = [], O = [], n = h.hP.length; for (let i = from; i <= to; i++) I.push(i); for (let i = to; i <= from + n; i++) O.push(i % n); return ((h.o.pitch ?? 0) > 5 && h.a < 60 ? "" : line(curve(O.map((i) => h.hP[i]), [], false), h.lw, h.ink)) + line(curve(I.map((i) => h.hP[i]), corners.map((c) => c - from), false), h.lw * .66 * (1 - .97 * sm(134, 146, h.a)), h.a > 145 ? h.C.hair : h.ink); };
const hz0 = (h, [, y]) => .22 * h.front * clamp((.1 - y) * 3);
const HAIRFM = INGA.hairF[0].map((_, i) => { const p = INGA.hairF[0][(24 - i) % 24]; return [-p[0], p[1]]; });
export function ingaHead(o) {
  const h = head(o, INGA), { C, P, K, k, a, s, ink, lw, li, small, hf, wet, wisps } = h, w0 = .14 * k * (1 - .16 * wet), by = Math.abs((((o.bodyYaw ?? h.yaw) + 540) % 360 + 360) % 360 - 180), n = 6;
  let back = "", near = "", far = "";
  if (o.hang !== false) for (const sd of [-1, 1]) {
    const isNear = sd * h.s < 0; if (o.lie && !isNear && a > 55 && !o.plaitTo?.far) continue;
    const pts = plaitPts(h, sd), e = pts[3], d = pts[2], rot = Math.atan2(e[0] - d[0], d[1] - e[1]) / D2R + 180, r = .09 * k * (isNear ? 1 : 1 - .15 * sm(50, 85, a)), sway = lagged(o, h.t, .22).x / k * -40 + Math.sin(h.t * 2.1 + sd) * 1.2, turn = clamp(((rot + 180) % 360) - 180, o.lie || h.float || o.plaitTo ? -130 : -40, o.lie || h.float || o.plaitTo ? 130 : 40);
    const nar = isNear ? 1 : 1 - .22 * sm(50, 85, a) * (1 - sm(95, 125, a)), dir = Math.atan2(e[1] - d[1], e[0] - d[0]), tail = tuft(e, dir, w0 * nar, k, C, li, lw, h.t + sd, small), z = tail + braid(pts, n, w0 * nar, k, C, { side: sd }) + bow(e[0], e[1], r, turn * (o.lie || h.float ? .8 : .5), k, C, sway); if (isNear) near = z; else far = z;
  }
  { const v = sm(50, 72, a) * (1 - sm(105, 122, a)); if (v > .02 && !o.lie && o.hang !== false) { const q = (x, y) => P([x + .16 * (1 - v), y - .16 * (1 - v)], -.1); back += braid([q(-.25, .24), q(-.3, .34), q(-.3, .46)], 1, .15 * k, k, C); } }
  const over = a > 122;
  let hair = fillP(h.hD, C.hair) + clip(h.hD, (() => {
    let z = fillP(curve([[23, .1], [22, .1], [21, .1], [20, .1], [19, .0]].map(([i]) => P(hf[i], 0)).concat([[19, .10], [20, .095], [21, .075], [22, .045], [23, .0]].map(([i, e]) => { const p = hf[i], l = Math.hypot(...p) || 1; return P([p[0] * (1 - e / l) + e * .3, p[1] * (1 - e / l)], 0); })), [0, 4, 5, 9]), C.hairS, .6);
    if (a < 110) { const B = [8, 9, 11, 12, 13, 14, 15, 16, 17].map((i) => P([hf[i][0], hf[i][1] - .05], hz0(h, hf[i]))); z += fillP(curve([...B, ...[17, 14, 12, 8].map((i) => P([hf[i][0], hf[i][1] + .1], hz0(h, hf[i])))], [0, 8, 9, 12]), C.hairS, .3); }
    // the lamp on her hair: two hand-cut light locks that follow the comb, not a halo
    const lk = (A, B, op) => fillP(curve(A.concat(B.slice().reverse()).map((p) => P(p, hz0(h, p) * .6)), [0, A.length - 1, A.length, A.length + B.length - 1]), C.hairL, op), st = keyed(INGA.strands[1].k, a), s2 = keyed(INGA.strands[3].k, a);
    if (a < 100 && !small) z += lk([1, 2, 3].map((i) => mid2(st[i], s2[i], .28)), [1, 2, 3].map((i) => mid2(st[i], s2[i], i === 2 ? .62 : .4)), wet > .4 ? .35 : .7);
    return z + h.rim([[hf[21], .02], [hf[22], .02], [hf[23], .02], [hf[0], .02], [hf[1], .02], [hf[2], .02]], C.hairL, .015, .021) + h.rim([[hf[0], .02], [hf[1], .02], [hf[2], .02], [hf[3], .02], [hf[3], .02], [hf[4], .02]], C.hairL, .013, .02);
  })()) + (a > 100 ? clip(h.hD, h.fine(INGA.strands) + h.strand(INGA.strands)) : h.fine(INGA.strands) + h.strand(INGA.strands)) + hemLine(h, 5, 19, [8, 9, 10, 11, 13, 14, 15, 16]) + ((o.pitch ?? 0) > 5 && a < 60 ? line(curve([8, 9, 10, 11, 0, 1, 2, 3, 4].map((i) => h.cap[i]), [], false), lw, ink) : "") + wisps((j) => j < 4);
  let light = ""; if (o.rim && o.rim.a > 0) { const d = o.rim.side ?? 1, w = Math.max(3.5, .011 * k), run = (Q, inn) => { const G2 = []; let g = []; for (const q of Q) { if ((q[0] - o.x) * d > .2 * k) g.push(q); else if (g.length) { G2.push(g); g = []; } } if (g.length) G2.push(g); return G2.filter((g) => g.length > 1).map((g) => brush(g.map((q) => [q[0] - d * inn, q[1] + inn * .25]), g.map((_, i) => (i === 0 || i === g.length - 1 ? .2 : 1 - .25 * (i % 2)) * w), o.rim.col ?? LD.E.rim, o.rim.a)).join(""); }; light = run([5, 4, 3, 2, 1].map((i) => h.cap[i]), lw * .75 + w * .5) + run([11, 10, 9, 8, 7].map((i) => h.cap[i]), lw * .75 + w * .5) + (h.showSkin && d * s > 0 ? run([2, 3, 4, 5, 6, 7, 8, 9].map((i) => h.skP[i]), lw * .75 + w * .5) : ""); }
  const front = fillP(h.capD, mix(mix(C.hairS, INK, .12), C.hair, Math.max(sm(126, 134, a), sm(3, 12, o.pitch ?? 0)))) + line(h.capD, lw, ink) + ((o.pitch ?? 0) > 5 && a < 60 ? crownTop(h, s > 0 ? 14 : 10) : "") + wisps((j) => j > 3) + (over ? "" : far + near) + h.ear("earF", true) + h.ear("ear", false) + h.face + hair + (over ? far + near : "") + light;
  return { back, front, at: h.at };
}
// where the neck goes into this head (screen px): bodies call it, so neck and head always meet
export function neckTopOf({ x, y, k, yaw = 32, pitch = 0, roll = 0 }) { const v = (((yaw + 540) % 360) + 360) % 360 - 180, s = v < 0 ? -1 : 1, p = keyed(INGA.neck, Math.abs(v)), yy = p[1] - Math.sin(pitch * D2R) * .02, xx = p[0] * s, c = Math.cos(roll * D2R), q = Math.sin(roll * D2R); return [x + (xx * c - yy * q) * k, y + (xx * q + yy * c) * k]; }
export function mouthOf({ x, y, k, yaw = 32, roll = 0 }) { const v = (((yaw + 540) % 360) + 360) % 360 - 180, s = v < 0 ? -1 : 1, p = keyed(INGA.mouth, Math.abs(v)), xx = p[0] * s, c = Math.cos(roll * D2R), q = Math.sin(roll * D2R); return [x + (xx * c - p[1] * q) * k, y + (xx * q + p[1] * c) * k]; }
// seen from above: the parting runs back over the crown, strands fall to both sides
const crownTop = (h, i) => { const p = h.hP[i], c = h.cap[0], L = (u, dx) => [lerp(p[0], c[0], u) + dx * h.k, lerp(p[1], c[1], u)]; return clip(h.capD, [0, -.12, .12, -.26, .26].map((d) => brush([L(1.05, d * .35), L(.7, d * .7), L(.2, d * 1.25)], [.5, 1, .8].map((v) => v * h.li * (d ? 1 : 1.3)), d ? h.C.hairS : h.ink)).join("")); };
const mid2 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
// the loose end of a plait under its bow
function tuft([x, y], dir, w, k, C, li, lw, t, small) {
  const c = Math.cos(dir), q = Math.sin(dir), sw = Math.sin(t * 1.8) * .05, T = ([u, v]) => [x + (u * c - (v + sw * u) * q) * w, y + (u * q + (v + sw * u) * c) * w], D = curve([[-.1, -.3], [.35, -.46], [.85, -.42], [1.2, -.16], [1.08, .04], [1.28, .2], [.95, .3], [.4, .44], [-.1, .3]].map(T), [3, 4, 5]);
  return fillP(D, C.hair) + (small ? "" : fillP(curve([[0, -.3], [.35, -.46], [.85, -.42], [1.2, -.16], [.8, -.16], [.3, -.16]].map(T), [3]), C.hairS, .55) + brush([[.2, .06], [.6, .1], [1.0, .06]].map(T), [.2, 1, .1].map((v) => v * li * .8), C.hairS)) + line(D, lw * .85, C.ink);
}
