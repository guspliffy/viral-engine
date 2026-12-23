// The doll in the hut: THE THREE HEADS. masterHead (~50, loud: felt hat, heavy brows, potato nose, big iron-grey beard), secondHead (~30, nervous: long face, long straight nose, bowl of straw hair, drooping moustache), boyHead (13: short tousled hair, freckles, honest eyes). K1, 23 Dec 2026.
// ============================== USAGE ==============================
//   import { masterHead, secondHead, boyHead, TU_EXPR, blinkAt } from "./folklore/cast/tu-heads.mjs";      per frame TU.resetIds(); TU.mood(..) first
//   masterHead({ x, y, k, yaw, pitch, roll, expr, look, talk, blink, thin, gulp, hat, tear, t, seed, light, rim, past, bodyYaw }) -> { back, front, at }      draw: back, body, front
//   x, y = head centre (px), k = px per hh (crown to chin, without hat). yaw + = faces screen right, -90..90 and 130..180 from behind. pitch + = looks down (-26..26). roll + = tips clockwise.
//   expr: a name | { from, to, u } (a blend: ALWAYS use it for a change) | { name, ...fields of B0 }
//     all three: calm laugh smirk stopped chew afraid terror shout pressed gulp sly pleading asleep relief grin        boy also: grinOut (+ out 0..1, 1 = the grin is gone) kind sorry brave eyesShut lookBack
//   talk 0..1 opens the mouth of every expression (moustache and beard go along); blink 0..1; look [x, y] SCREEN directions -1..1
//   thin 0..1  hollow cheeks and eye shadows (0 at first, about .5 from shot 16, 1 at the end)
//   gulp 0..1  a lump that goes down the throat. MASTER: pass gulp for the WHOLE shot (0 before, 1 after) and lift the chin (pitch -18): the lifted chin lays the beard aside and bares the throat; bare 0..1 sets that by hand. SECOND: his Adam's apple jumps.
//   hat: false = master without the hat (bald, a thin grey fringe).      tear 0..1: .3 = it wells, 1 = it has run down (boy, all others too)
//   light: 1 | -1 = the lamp stands at screen right / left; rim: a colour = a hard light edge on the side away from the lamp;   past(t) -> { x, y, roll } = the head earlier (beard and locks lag)
//   at = { crown, top (hat), chin, mouth, eyeL, eyeR (screen left / right), nose, neckTop, ear, beard (its tip), throat } screen px.        Weight: 14 to 34 KB
// ===================================================================
import * as TU from "../../legend-tu-look.mjs";
import { logHead } from "../../limbs.mjs";
const { M, E, INK, lerp, clamp, hash, mix, uid } = TU;
const D2R = Math.PI / 180, R1 = (v) => { const q = Math.round(v * 10) / 10; return Object.is(q, -0) ? 0 : q; };
export const sm = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); };
// ---------- the pen ----------
export function curve(pts, corners = [], closed = true) {   // Catmull-Rom with real corners, relative steps
  const N = pts.length, C = corners === true ? { has: () => true } : new Set(corners), at = (i) => pts[(i + N) % N]; let cx = R1(pts[0][0]), cy = R1(pts[0][1]), d = `M${cx} ${cy}`;
  const tan = (i, side) => { const z = at(i), open = !closed && (i === 0 || i === N - 1); if (C.has(i) || open) { const q = at(i + side); return [(q[0] - z[0]) * side, (q[1] - z[1]) * side]; } const a = at(i - 1), b = at(i + 1); return [(b[0] - a[0]) / 2, (b[1] - a[1]) / 2]; };
  for (let i = 0; i < (closed ? N : N - 1); i++) {
    const p = at(i), q = at(i + 1), j = (i + 1) % N, a = tan(i, 1), b = tan(j, -1), L = Math.hypot(q[0] - p[0], q[1] - p[1]), cap = (v) => { const l = Math.hypot(v[0], v[1]) || 1, s = Math.min(1, L * 1.25 / l) / 3; return [v[0] * s, v[1] * s]; }, A = cap(a), B = cap(b), ex = R1(q[0]), ey = R1(q[1]);
    d += `c${R1(p[0] + A[0] - cx)} ${R1(p[1] + A[1] - cy)} ${R1(q[0] - B[0] - cx)} ${R1(q[1] - B[1] - cy)} ${R1(ex - cx)} ${R1(ey - cy)}`; cx = ex; cy = ey;
  }
  return d + (closed ? "Z" : "");
}
const op1 = (o) => (o < 1 ? ` opacity="${Math.round(o * 100) / 100}"` : "");
export const fillP = (d, c, op = 1) => (op <= 0.01 || !d ? "" : `<path d="${d}" fill="${c}"${op1(op)}/>`);
export function brushD(pts, ws) { const N = pts.length, A = [], B = []; for (let i = 0; i < N; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(N - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, w = Math.max(0.3, ws[i]) / 2; A.push([pts[i][0] - dy / l * w, pts[i][1] + dx / l * w]); B.push([pts[i][0] + dy / l * w, pts[i][1] - dx / l * w]); } return curve(A.concat(B.reverse()), [0, N - 1, N, 2 * N - 1]); }
export const brush = (pts, ws, col, op = 1) => fillP(brushD(pts, ws), col, op);
export const line = (d, w, c = INK) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${R1(w)}" stroke-linejoin="round" stroke-linecap="round"/>`;
const oval = (cx, cy, rx, ry, c, op = 1) => `<ellipse cx="${R1(cx)}" cy="${R1(cy)}" rx="${R1(rx)}" ry="${R1(ry)}" fill="${c}"${op1(op)}/>`;
const clip = (d, inner) => { if (!inner) return ""; const id = uid("h"); return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`; };
const lock = (pts, ws, col, w, ink = INK) => brush(pts, ws.map((v) => v + w * 1.7), ink) + brush(pts, ws, col);   // one inked lock of hair
const L2 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
const along = (P, u) => { const n = P.length - 1, x = clamp(u) * n, i = Math.min(n - 1, Math.floor(x)), f = x - i, g = (j) => P[clamp(j, 0, n)], [a, b, c, d] = [g(i - 1), g(i), g(i + 1), g(i + 2)]; return [0, 1].map((q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * f + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * f * f + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * f ** 3)); };
export function blinkAt(t, seed = 1) { const S = 3.5, i = Math.floor(t / S); let v = 0; for (const j of [i - 1, i]) { const t0 = (j + 0.1 + 0.75 * hash(seed * 3.1 + j * 7.7)) * S; for (const q of hash(seed + j * 1.9) > 0.82 ? [0, 0.3] : [0]) { const u = (t - t0 - q) * 30; if (u > 0 && u < 8) v = Math.max(v, u < 3 ? sm(0, 3, u) : 1 - sm(3.6, 8, u)); } } return v; }

// ---------- the key drawings, hh, origin = head centre, crown -.5, chin .5, at yaw 0, 40, 85, 130, 180. Every point keeps its meaning from view to view ----------
const YAWS = [0, 40, 85, 130, 180];
const keyed = (T, a) => { let i = 0; while (i < YAWS.length - 2 && a > YAWS[i + 1]) i++; const u = clamp((a - YAWS[i]) / (YAWS[i + 1] - YAWS[i])), G = (p, q) => (Array.isArray(p) ? p.map((v, j) => G(v, q[j])) : lerp(p, q, u)); return G(T[i], T[i + 1] ?? T[i]); };
const sym = (H) => H.concat(H.slice(0, -1).reverse().map(([x, y]) => [-x, y]));   // from the far side over the middle (last point) to the near side
// skin: 0 top far 1 forehead 2 brow 3 eye 4 cheekbone 5 under the nose 6 upper lip 7 mouth 8 lower lip 9 chin front 10 chin 11 jaw 12 jaw corner 13 before the ear 14 temple 15 top near
const face = (H) => { const f = H.concat([[-H[9][0], H[9][1]], [-H[7][0], H[7][1]], [-H[4][0], H[4][1]], [-H[2][0], H[2][1]], [-H[0][0], H[0][1]]]); return f; };
const BACK = [[[.33, -.3], [.39, -.15], [.41, -.03], [.42, .06], [.425, .13], [.42, .2], [.41, .26], [.395, .31], [.365, .36], [.32, .42], [.25, .45], [.17, .42], [.13, .36], [.12, .25], [.16, .0], [.25, -.28]],
  [[.3, -.3], [.35, -.15], [.36, -.03], [.36, .06], [.36, .13], [.35, .2], [.34, .24], [.33, .26], [.32, .28], [.3, .3], [.28, .3], [.27, .3], [.26, .28], [.25, .2], [.25, .0], [.25, -.28]]];
const P_EYE = [[.42, .0, .05, .08, 1], [.42, .0, .03, .08, 1]], P_NOSE = [Array(9).fill([.4, .1]), Array(9).fill([.35, .1])];
const MASTER = {
  id: "master", skin: [
    face([[.24, -.4], [.39, -.24], [.425, -.08], [.437, .02], [.452, .11], [.45, .19], [.43, .26], [.4, .33], [.34, .4], [.21, .475], [0, .5]]),
    [[.32, -.4], [.43, -.24], [.452, -.08], [.462, .01], [.482, .1], [.474, .18], [.458, .26], [.43, .33], [.38, .4], [.29, .475], [.13, .5], [-.05, .465], [-.18, .37], [-.255, .16], [-.235, -.08], [-.05, -.42]],
    [[.31, -.4], [.415, -.25], [.45, -.11], [.415, -.02], [.44, .08], [.445, .16], [.46, .22], [.43, .27], [.445, .31], [.43, .4], [.32, .48], [.14, .44], [.03, .37], [-.05, .18], [-.03, -.06], [.09, -.42]], ...BACK],
  cap: [sym([[.46, .06], [.468, -.12], [.4, -.335], [.235, -.462], [0, -.5]]), [[.45, .02], [.478, -.13], [.42, -.34], [.26, -.462], [.03, -.5], [-.23, -.46], [-.45, -.3], [-.53, -.06], [-.49, .14]], [[.37, .0], [.425, -.18], [.37, -.36], [.2, -.47], [-.01, -.5], [-.25, -.455], [-.46, -.3], [-.54, -.05], [-.48, .16]], [[.42, .05], [.45, -.13], [.36, -.34], [.18, -.465], [.0, -.5], [-.23, -.455], [-.43, -.28], [-.51, -.02], [-.47, .16]], sym([[.455, .1], [.47, -.12], [.4, -.335], [.22, -.46], [0, -.5]])],
  eyeN: [[-.17, -.035, .155, .088, 0], [.045, -.035, .152, .09, 0], [.3, -.03, .1, .09, 1], ...P_EYE], eyeF: [[.17, -.035, .155, .088, 0], [.348, -.04, .108, .088, 0], [.44, -.03, .03, .08, 0], ...P_EYE],
  nose: [[[-.05, -.11], [-.06, -.03], [-.128, .035], [-.115, .118], [0, .152], [.115, .118], [.128, .035], [.06, -.03], [.05, -.11]], [[.2, -.11], [.2, -.02], [.155, .045], [.17, .122], [.285, .158], [.4, .125], [.42, .035], [.345, -.03], [.292, -.115]], [[.36, -.11], [.35, -.01], [.33, .05], [.35, .128], [.47, .152], [.59, .112], [.605, .02], [.525, -.045], [.43, -.12]], ...P_NOSE],
  nw: [[0, .3, .85, 1, .8, 1, .85, .3, 0], [0, 0, .7, 1, .9, 1, 1, 1, .5], [0, 0, .5, .9, 1, 1, 1, 1, .8]],
  mouth: [[0, .262, .1, .1], [.27, .262, .1, .066], [.428, .252, .1, .016], [.4, .26, .03, .01], [.35, .26, .02, .01]], ear: [[-.45, .02, 1.02], [-.29, .06, 1.12], [-.055, .05, 1.16], [.15, .06, 1.02], [.43, .05, .85]], earF: [[.45, .02, 1.02], [.44, .04, .5], [.3, .04, .4], [-.3, .05, .5], [-.43, .05, .85]], earR: .105,
  browY: -.118, brow: { o: [-.115, .035], m: [-.025, -.012], i: [.095, .012], w: .064 }, irisR: .034, lash: .02, blushAt: [[-.27, .085, .1], [-.075, .09, .1], [.2, .09, .09]],
  neck: [[0, .42], [.02, .42], [-.03, .38], [-.02, .38], [0, .38]],
};
const SECOND = {
  id: "second", skin: [
    face([[.18, -.4], [.3, -.26], [.33, -.08], [.334, .02], [.34, .11], [.326, .19], [.31, .26], [.288, .33], [.245, .4], [.15, .478], [0, .505]]),
    [[.27, -.4], [.355, -.25], [.37, -.08], [.376, .01], [.39, .095], [.378, .18], [.366, .26], [.352, .33], [.315, .4], [.245, .478], [.12, .508], [-.02, .46], [-.125, .365], [-.2, .17], [-.19, -.06], [-.05, -.42]],
    [[.28, -.41], [.37, -.26], [.392, -.12], [.362, -.03], [.378, .09], [.378, .18], [.4, .255], [.38, .312], [.392, .358], [.388, .44], [.29, .505], [.13, .46], [.03, .385], [-.05, .2], [-.03, -.05], [.08, -.42]], ...BACK],
  eyeN: [[-.15, -.045, .15, .092, 0], [.055, -.045, .148, .094, 0], [.275, -.042, .098, .092, 1], ...P_EYE], eyeF: [[.15, -.045, .15, .092, 0], [.31, -.05, .108, .092, 0], [.4, -.04, .03, .08, 0], ...P_EYE],
  nose: [[[-.03, -.13], [-.034, .02], [-.068, .125], [-.06, .182], [0, .212], [.06, .182], [.068, .125], [.034, .02], [.03, -.13]], [[.19, -.13], [.215, .02], [.2, .12], [.215, .18], [.315, .222], [.425, .2], [.442, .15], [.36, .02], [.27, -.135]], [[.33, -.13], [.34, .02], [.325, .115], [.34, .175], [.44, .2], [.6, .208], [.64, .168], [.525, .03], [.385, -.135]], ...P_NOSE],
  nw: [[0, .22, .55, 1, .85, 1, .6, .5, .15], [0, 0, .5, .9, .9, 1, 1, 1, .5], [0, 0, .4, .8, 1, 1, 1, 1, .8]],
  mouth: [[0, .336, .088, .088], [.262, .336, .088, .058], [.382, .312, .088, .014], [.4, .3, .03, .01], [.35, .3, .02, .01]], ear: [[-.36, .03, .98], [-.225, .06, 1.1], [-.045, .055, 1.12], [.14, .06, 1.0], [.36, .05, .8]], earF: [[.36, .03, .98], [.36, .04, .5], [.3, .04, .4], [-.3, .05, .5], [-.36, .05, .8]], earR: .1,
  browY: -.1, brow: { o: [-.1, .025], m: [-.02, -.012], i: [.085, .004], w: .034 }, irisR: .036, lash: .022, blushAt: [[-.22, .11, .065], [-.045, .115, .068], [.215, .11, .062]],
  neck: [[0, .44], [.0, .44], [-.05, .4], [-.03, .4], [0, .4]],
  hair: { rx: .45, rz: .5, zc: -.02, yc: -.1, ry: .47, hem: [[0, -.205], [25, -.2], [48, -.165], [66, -.06], [82, .06], [100, .13], [130, .2], [180, .235]], n: 17, tip: .03 },
};
const BOY = {
  id: "boy", skin: [
    face([[.21, -.38], [.325, -.22], [.348, -.07], [.356, .03], [.362, .12], [.352, .2], [.33, .27], [.298, .335], [.25, .4], [.155, .468], [0, .5]]),
    [[.3, -.38], [.388, -.22], [.4, -.07], [.412, .03], [.426, .11], [.42, .19], [.402, .27], [.378, .335], [.332, .4], [.25, .468], [.115, .5], [-.03, .465], [-.145, .385], [-.23, .2], [-.21, -.04], [-.05, -.4]],
    [[.3, -.39], [.378, -.23], [.395, -.1], [.374, .0], [.394, .11], [.392, .18], [.415, .245], [.39, .292], [.4, .335], [.382, .42], [.27, .49], [.13, .455], [.03, .385], [-.05, .22], [-.04, -.02], [.08, -.4]], ...BACK],
  eyeN: [[-.176, .035, .196, .165, 0], [.04, .035, .19, .168, 0], [.285, .038, .112, .165, 1], ...P_EYE], eyeF: [[.176, .035, .196, .165, 0], [.322, .03, .142, .162, 0], [.42, .04, .03, .1, 0], ...P_EYE],
  nose: [[[-.02, .03], [-.024, .09], [-.048, .135], [-.036, .172], [0, .184], [.036, .172], [.048, .135], [.024, .09], [.02, .03]], [[.21, .02], [.215, .09], [.198, .135], [.21, .172], [.27, .188], [.335, .17], [.348, .13], [.305, .075], [.265, .01]], [[.36, .02], [.355, .09], [.342, .14], [.358, .178], [.42, .188], [.487, .165], [.497, .125], [.445, .07], [.405, .0]], ...P_NOSE],
  nw: [[0, 0, .15, .8, .8, .8, .15, 0, 0], [0, 0, .2, .75, .9, 1, .95, .6, 0], [0, 0, .3, .7, 1, 1, 1, 1, .8]],
  mouth: [[0, .322, .08, .08], [.24, .322, .08, .054], [.382, .297, .08, .012], [.4, .3, .03, .01], [.35, .3, .02, .01]], ear: [[-.4, .09, 1.14], [-.262, .11, 1.22], [-.05, .1, 1.18], [.18, .11, 1.12], [.425, .1, 1.04]], earF: [[.4, .09, 1.14], [.425, .1, .6], [.3, .1, .4], [-.32, .1, .7], [-.425, .1, 1.04]], earR: .1,
  browY: -.125, brow: { o: [-.105, .025], m: [-.02, -.014], i: [.085, .004], w: .03 }, irisR: .058, lash: .027, blushAt: [[-.225, .165, .07], [-.03, .17, .072], [.235, .165, .065]],
  neck: [[0, .42], [-.02, .42], [-.06, .38], [-.03, .38], [0, .38]],
  hair: { rx: .415, rz: .475, zc: -.03, yc: -.07, ry: .46, hem: [[0, -.2], [30, -.19], [50, -.13], [68, -.03], [90, .02], [115, .08], [145, .17], [180, .2]], n: 13, tip: .035 },
};
// the boy's locks, tied to the skull (true turn, never mirrored): [root lon, root lat, tip lon, tip lat, tip radius, half width]; lon 0 = over the nose, + = his left, lat 90 = crown
const BFRINGE = [[-60, 36, -64, 6, .48, .07], [-40, 42, -46, 13, .49, .085], [-20, 44, -22, 9, .5, .09], [2, 44, -6, 14, .5, .085], [20, 44, 24, 7, .5, .09], [40, 42, 38, 14, .49, .085], [58, 36, 62, 5, .48, .07]];
const BTUFTS = [[10, 72, -14, 80, .57, .12], [40, 58, 62, 62, .55, .11], [-40, 60, -66, 62, .57, .12], [-82, 48, -98, 40, .54, .11], [84, 46, 100, 38, .54, .11], [-130, 60, -150, 58, .58, .12], [150, 58, 168, 60, .57, .12], [-118, 22, -126, 6, .53, .11], [122, 20, 130, 4, .53, .11], [-165, 26, -170, 10, .54, .12], [168, 4, 172, -14, .52, .1], [-150, 0, -152, -18, .52, .1], [140, -2, 142, -18, .51, .1], [180, -8, 190, -26, .51, .1]];
// the master's thin hair round the sides and the back
const MSIDE = [];
for (let i = 0; i < 19; i++) { const lon = 66 + i * 228 / 18; MSIDE.push([lon, lerp(-.13, -.05, Math.sin(i / 18 * Math.PI)), lon + (i < 9 ? 9 : i > 9 ? -9 : 0), .1 + .09 * Math.sin(i / 18 * Math.PI) + .03 * (i % 2), .505, .075]); }

// ---------- expressions. open = upper lid, low = lower lid up, bi bo ba = brow inner / outer / arch up, kn = brows together, mo = mouth open, ms = smile, mw = width, mr = round, my = down, lau = laughing mouth hangs from its upper line, shut = lids closed,
// hap = they close in an upward bow, press, bl = blush, sk = one brow and one mouth corner up, te = teeth, tr = the face trembles ----------
export const B0 = { open: .92, low: 0, bi: 0, bo: 0, ba: 0, kn: 0, mo: 0, ms: .1, mw: .85, mr: 0, my: 0, lau: 0, shut: 0, hap: 0, press: 0, bl: .7, sk: 0, te: 0, tr: 0, lx: 0, ly: 0, iris: 1, chew: 0, tear: 0, cheek: 0 };
const X0 = {
  calm: {}, laugh: { shut: 1, hap: 1, low: .3, bi: .006, bo: -.004, ba: .03, mo: .2, ms: .85, mw: 1.42, lau: 1, te: 1, bl: 1, cheek: 1 }, grin: { open: .86, low: .28, ba: .018, bo: .004, mo: .045, ms: 1.1, mw: 1.3, lau: .9, te: 1, bl: .95, cheek: .6 }, smirk: { open: .7, low: .22, ba: .01, ms: .75, mw: 1.05, sk: 1, bl: .85, cheek: .35 },
  stopped: { open: 1.16, low: -.04, bi: .03, bo: -.002, ba: .012, mo: .05, ms: -.15, mw: .78, mr: .3, iris: .9, bl: .45 }, chew: { open: .78, low: .12, ms: .05, mw: .72, chew: 1, bl: .75 }, afraid: { open: 1.2, low: -.05, bi: .046, bo: -.016, mo: .026, ms: -.4, mw: .82, iris: .82, bl: .25, tr: .5, te: .4 },
  terror: { open: 1.42, low: -.18, bi: .06, bo: .008, ba: .016, mo: .175, ms: -.25, mw: .92, mr: .62, iris: .68, bl: .1, te: .8, tr: 1 }, shout: { open: .98, low: .1, bi: -.028, bo: .016, kn: 1, mo: .17, ms: -.1, mw: 1.12, mr: .2, te: 1, iris: .92, bl: 1 }, pressed: { open: 1.4, low: -.14, bi: .05, bo: .0, ba: .012, ms: -.35, mw: .98, press: 1, iris: .72, bl: .5, tr: .7 },
  gulp: { open: .5, low: .34, bi: .04, bo: -.03, kn: .7, ms: -.8, mw: .9, press: .7, my: .006, bl: .2, lx: 0, ly: -.2, tr: .4 }, sly: { open: .6, low: .22, bi: -.012, bo: .008, kn: .4, ms: .42, mw: .92, sk: .8, lx: .0, bl: .6 }, pleading: { open: 1.02, low: .16, bi: .066, bo: -.03, mo: .05, ms: -.55, mw: .86, te: .4, bl: .4, tear: 0 },
  asleep: { shut: 1, bi: .004, bo: -.006, mo: .045, mr: .7, ms: -.05, mw: .7, bl: .75 }, relief: { open: .66, low: .24, bi: .034, bo: -.012, ms: .75, mw: 1.0, mo: .024, bl: .8, cheek: .3, te: .5 },
  kind: { open: .9, low: .16, bi: .024, bo: -.006, ms: .7, mw: .92, bl: .85 }, sorry: { open: .72, low: .14, bi: .056, bo: -.028, ms: -.6, mw: .76, ly: .3, bl: .6 }, brave: { open: .98, low: .14, bi: -.012, bo: -.006, kn: .5, ms: -.18, mw: .78, press: .55, bl: .6 }, eyesShut: { shut: 1, low: .3, bi: .046, bo: -.03, kn: .5, ms: -.55, mw: .74, press: .35, bl: .35, tr: .4 }, lookBack: { open: 1.12, low: .06, bi: .058, bo: -.02, mo: .022, ms: -.32, mw: .7, mr: .2, bl: .5 },
};
export const TU_EXPR = X0;
const OWN = { boy: { laugh: { mo: .165, mw: 1.3 }, terror: { mo: .11, mw: .74, open: 1.24 }, afraid: { open: 1.12 }, pressed: { open: 1.2 }, stopped: { mo: .034, mw: .62, open: 1.12 }, shout: { mo: .14 } }, second: { laugh: { mo: .19, mw: 1.32 }, smirk: { ms: .6 } }, master: { grin: { mo: .06 }, calm: { ms: .16, bi: -.006 }, pressed: { mw: .9 } } };
function expression(e, who, out) {
  const named = (n) => { if (!X0[n] && n !== "grinOut") throw new Error(`tu-heads: no expr "${n}" (have grinOut, ${Object.keys(X0).join(", ")})`); return n === "grinOut" ? blend(named("grin"), named("stopped"), out ?? 1) : { ...B0, ...X0[n], ...(OWN[who][n] ?? {}) }; };
  const blend = (a, b, u) => { const o = {}; for (const q in B0) o[q] = lerp(a[q], b[q], clamp(u)); return o; };
  const one = (q) => (q == null ? named("calm") : typeof q === "string" ? named(q) : q.from !== undefined ? blend(one(q.from), one(q.to), q.u ?? 0) : { ...named(q.name ?? "calm"), ...q });
  return one(e);
}
const colours = (who) => { const h = who === "master" ? [M.hairG, M.hairGS, M.hairGL] : who === "second" ? [M.hairY, M.hairYS, M.hairYL] : [M.hairB, M.hairBS, M.hairBL]; return { f: M.skin, s: M.skinS, l: M.skinL, line: mix(M.skinS, INK, .45), hair: h[0], hairS: h[1], hairL: h[2], hairD: mix(h[1], INK, .5), white: M.white, whiteS: mix(M.skinS, M.white, .45), iris: who === "boy" ? mix(M.hairBL, M.hairB, .45) : who === "second" ? mix(M.smockL, M.hairGL, .2) : mix(M.hairGS, M.smock, .35), lip: M.lip, blush: M.blush, tongue: mix(M.lip, M.blush, .55) }; };

function head(o, G) {
  const who = G.id, k = o.k ?? 200, t = o.t ?? 0, seed = o.seed ?? 1, X = expression(o.expr, who, o.out), C = colours(who), thin = clamp(o.thin ?? 0), talk = clamp(o.talk ?? 0), small = k < 120, lt = o.light?.from !== undefined ? 1 : (o.light ?? 1) >= 0 ? 1 : -1, rim = o.rim ?? null;
  const yaw = ((((o.yaw ?? 0) + 540) % 360) + 360) % 360 - 180, s = yaw < 0 ? -1 : 1, a = Math.abs(yaw), pitch = clamp(o.pitch ?? 0, -30, 30), trm = X.tr ? Math.sin(t * 43 + seed) * .35 * X.tr : 0, roll = (o.roll ?? 0) + trm, cr = Math.cos(roll * D2R), sr = Math.sin(roll * D2R), sp = Math.sin(pitch * D2R) * .85, front = Math.max(0, Math.cos(a * D2R)), cy = Math.cos(yaw * D2R), sy = Math.sin(yaw * D2R);
  const scr = (x, y) => [o.x + (x * cr - y * sr) * k, o.y + (x * sr + y * cr) * k], P = ([x, y], z = 0) => scr(x * s, y + sp * z), P3 = (Xx, Y, Z, tl = 0) => { const x = Xx * cy + Z * sy, z = -Xx * sy + Z * cy; const p = scr(x, Y + (sp + tl) * z); p.push(z); return p; };
  const zf = (x, y) => .38 * Math.sqrt(Math.max(.05, 1 - (y / .75) ** 2)) * (.35 + .65 * front) + .04, Pf = (p) => P(p, zf(p[0], p[1])), K = (q) => keyed(G[q], a), lw = Math.max(2.4, .023 * k), li = Math.max(1.4, .0135 * k), at = {};
  if (X.chew) { const c = Math.sin(t * Math.PI * 2 * 1.45 + seed); X.my += .012 * c * X.chew; X.mw *= 1 + .1 * c * X.chew; X.sk += .5 * c * X.chew; }
  const lag = o.past ? clamp((o.past(t - .1).x - o.past(t).x) / k * .8, -.12, .12) + clamp(((o.past(t - .1).roll ?? 0) - (o.past(t).roll ?? 0)) * .012, -.1, .1) : 0, sway = Math.sin(t * 1.7 + seed) * .006;
  const gulp = o.gulp ?? (who === "master" ? null : 0), bare = who === "master" ? clamp(o.bare ?? (gulp === null ? 0 : sm(6, 16, -pitch))) : 0;
  // ---- the skin: the jaw drops with the mouth, hunger takes the cheeks away ----
  const sk = K("skin").map((p) => [...p]), jaw = talk * .03 + X.mo * .34 + X.chew * .01 * (1 + Math.sin(t * Math.PI * 2 * 1.45 + seed)); for (const [i, w] of [[7, .15], [8, .5], [9, .95], [10, 1], [11, .8], [12, .3]]) sk[i][1] += jaw * w; if (thin && a < 110) { for (const [i, w] of [[5, .6], [6, 1], [7, .9], [8, .5]]) sk[i][0] -= .022 * w * thin * (a < 60 ? 1 : .3); for (const [i, w] of [[12, 1], [11, .4]]) sk[i][0] += .022 * w * thin; }
  const skz = [.36, .3, .16, .14, .13, .13, .14, .15, .16, .18, .22, .26, .2, .1, .02, .3], skP = sk.map((p, i) => P(p, skz[i] * (a > 100 ? .4 : 1))), skD = curve(skP, [0, 15]), showSkin = a < 146;
  const shaded = (d, f, sh, w = .055, inner = "") => { const id = uid("s"), e = Math.abs(w); return `<defs><path id="${id}" d="${d}"/></defs><clipPath id="${id}c"><use href="#${id}"/></clipPath><use href="#${id}" fill="${sh}"/><g clip-path="url(#${id}c)">${rim ? `<use href="#${id}" fill="${rim}"/><use href="#${id}" x="${R1(.022 * k * lt)}" y="${R1(-.006 * k)}" fill="${sh}"/>` : ""}<use href="#${id}" x="${R1(e * k * lt)}" y="${R1(-e * .45 * k)}" fill="${f}"/>${inner}</g>`; };   // a flat shape with one hard shadow on the side away from the lamp
  // ---- ears ----
  const ear = (key, far) => {
    const [ex, ey, es] = K(key); if (far && a > 24 && a < 140) return ""; const r = G.earR * es, d = far ? 1 : -1, q = a > 100 ? -d : d, Q = ([x, y]) => P([ex + q * x * r * .8, ey + y * r], -.05); if (!far) at.ear = P([ex, ey], -.05);
    const D = curve([[-.55, -.55], [.0, -1.02], [.62, -.92], [1, -.3], [.82, .42], [.32, .98], [-.3, .92], [-.6, .4]].map(Q)); return shaded(D, C.f, mix(C.f, C.s, .7), .03, fillP(curve([[-.5, -.4], [.1, -.68], [.6, -.5], [.62, .1], [.2, .5], [-.4, .6]].map(Q)), C.s, .55)) + line(D, lw * .85) + (small ? "" : brush([[.55, -.5], [.1, -.62], [-.18, -.2], [.12, .06], [-.05, .42]].map(Q), [.2, .9, 1, .8, .1].map((v) => v * li), C.line, .85));
  };
  const ears = ear("earF", true) + ear("ear", false);
  // ---- hair on the skull, in true 3-D so nothing jumps when he turns ----
  let hairB = "", hairF = "", dome = "", hemD = ""; const S3 = (lon, lat, r, zc = -.02) => { const c = Math.cos(lat * D2R) * r; return [c * Math.sin(lon * D2R), -.035 - r * Math.sin(lat * D2R), zc + c * Math.cos(lon * D2R)]; };
  const leaf = (A, B, W, bow, i) => { const dx = B[0] - A[0], dy = B[1] - A[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, m = [lerp(A[0], B[0], .52) + nx * bow * l, lerp(A[1], B[1], .52) + ny * bow * l]; void i; return curve([[A[0] + nx * W * 1.05, A[1] + ny * W * 1.05], [m[0] + nx * W * .75, m[1] + ny * W * .75], B, [m[0] - nx * W * .6, m[1] - ny * W * .6], [A[0] - nx * W * 1.05, A[1] - ny * W * 1.05]], [0, 2, 4]); };
  if (G.hair) {
    const h = G.hair, tR = Math.atan2(h.rx * cy, h.rz * sy) / D2R, hem = (th) => { const f = Math.abs(((th + 540) % 360) - 180); let i = 0; while (i < h.hem.length - 2 && f > h.hem[i + 1][0]) i++; const [x0, y0] = h.hem[i], [x1, y1] = h.hem[i + 1], u = clamp((f - x0) / (x1 - x0)); return lerp(y0, y1, u * u * (3 - 2 * u)); };
    const at3 = (th, y, out = 0) => { const c = (y < h.yc ? Math.sqrt(Math.max(0, 1 - ((h.yc - y) / h.ry) ** 2)) : 1 - .16 * ((y - h.yc) / .4) ** 2) + out, q = th * D2R, sw = y > 0 ? (lag + sway) * (y / .25) : 0; return P3(h.rx * c * Math.sin(q) + sw * cy, y, h.zc + h.rz * c * Math.cos(q)); };
    const up = h.yc - h.ry, side = (th) => { const y1 = hem(th); return Array.from({ length: 7 }, (_, i) => at3(th, lerp(y1, up, Math.sin(i / 7 * Math.PI / 2)))); }, R = side(tR), Lf = side(tR - 180).reverse(), top = at3(0, up), hl = [], cor = [];
    const n = h.n, st = 360 / (n * 2), j0 = Math.floor((tR - 180) / st) + 1, j1 = Math.ceil(tR / st) - 1; for (let j = j0; j <= j1; j++) { const th = j * st, od = ((j % 2) + 2) % 2, edge = Math.min(1, Math.min(th - (tR - 180), tR - th) / st), v = (hash(Math.abs(((j + n) % (2 * n) + 2 * n) % (2 * n) - n) * 3.7) - .5); hl.push(at3(th + (od ? 5 * v : 0), hem(th) + edge * (od ? h.tip * (1 + v) : -h.tip * .9), od ? .015 : 0)); if (od) cor.push(hl.length - 1); else cor.push(hl.length - 1); }
    const pts = [...hl, ...R, top, ...Lf], capD = curve(pts, cor.concat([hl.length, pts.length - 1])); hemD = curve([...hl, P3(0, -.9, .5), P3(0, -.9, -.5)]); void hemD;
    const strand = (th, u0, u1, w, col, op) => { const y0 = hem(th), L = [0, .25, .5, .75, 1].map((u) => at3(th + 7 * Math.sin(th * .11) * (1 - u), lerp(lerp(y0, up + .012, u0), lerp(y0, up + .012, u1), 1 - u) , .004)); return Math.min(...L.map((q) => q[2])) < .03 ? "" : brush(L, [.15, .8, 1, .8, .1].map((v) => v * w * k), col, op); };
    let ins = fillP(curve(Array.from({ length: 9 }, (_, i) => at3(lerp(tR - 180, tR, i / 8), lerp(hem(lerp(tR - 180, tR, i / 8)) - .1, -.2, .35))).concat(Array.from({ length: 9 }, (_, i) => at3(lerp(tR, tR - 180, i / 8), hem(lerp(tR, tR - 180, i / 8)) + .06))), [0, 8, 9, 17]), C.hairS, .42);   // the under side of the bowl turns dark
    const m = who === "second" ? 24 : 18; for (let j = 0; j < m; j++) { const th = j * 360 / m + 7 * hash(j * 2.3), z = hash(j * 5.1); ins += strand(th, .02 + .2 * z, .62 + .34 * hash(j * 1.7), who === "second" ? .013 : .011, j % 3 === 1 ? C.hairS : C.hairD, j % 3 === 1 ? .8 : .75); if (j % 2) ins += strand(th + 8, .3 + .15 * z, .8 + .1 * z, .024, C.hairL, .85); }
    const cap = shaded(capD, C.hair, mix(C.hair, C.hairS, .85), .05, ins) + line(capD, lw);
    if (who === "boy") {
      let bd = "", fd = "", hd = ""; const bl = ([l0, b0, l1, b1, r1, w], i, fr) => { const A3 = S3(l0, b0, fr ? .44 : .39), B3 = S3(l1 + (lag + sway) * 60, b1, r1 + (hash(i * 3.3) - .5) * .03), A = P3(...A3), B = P3(...B3), W = w * k * (fr ? clamp(.35 + A[2] * 1.9, .1, 1) : 1); return { z: (A[2] + B[2]) / 2, zr: A[2], A, B, d: leaf(A, B, W, i % 2 ? .12 : -.12) }; };
      BTUFTS.forEach((q, i) => { const b = bl(q, i + 20); if (b.z > .08 && q[1] > 30 || b.z > 0 && a > 100) { fd += b.d; } else bd += b.d; }); BFRINGE.forEach((q, i) => { const b = bl(q, i, true); if (b.zr > .02) { hd += b.d; if (!small) hairF += brush([L2(b.A, b.B, .15), L2(b.A, b.B, .5), L2(b.A, b.B, .85)], [.1, .02, .004].map((v) => v * k * .8), C.hairL, .7); } else bd += b.d; });
      const hs = `stroke="${INK}" stroke-width="${R1(lw * .8)}" stroke-linejoin="round"`; hairB = (bd ? `<path d="${bd}" fill="${mix(C.hair, C.hairS, .6)}" ${hs}/>` : "") + cap + (fd ? `<path d="${fd}" fill="${C.hair}" ${hs.replace(R1(lw * .8), R1(li * .9))}/>` : ""); hairF = hd ? `<path d="${hd}" fill="${C.hair}" stroke="${INK}" stroke-width="${R1(li * 1.15)}" stroke-linejoin="round"/>${clip(hd, hairF)}` : ""; at.fr = hd;
    } else { hairB = `<!---->`; hairB = ""; hairF = cap; dome = cap; at.fr = capD; }
    at.crown = top;
  }
  const hatOn = who === "master" && o.hat !== false; let hatB = "", hatF = "", brimSh = "", headClip = "";
  if (who === "master") {
    const cap = K("cap").map((p) => P(p, .02)), capD = curve([...cap, P([-.2, .3], 0), P([.2, .3], 0)]); at.crown = P(K("cap")[4], .02);
    dome = fillP(capD, a > 100 ? mix(C.f, C.s, .35) : C.f) + (a < 146 ? clip(capD, fillP(curve([.62, .4, .1, -.3, -.62].map((x) => scr(x, -.33 + .1 * x * x)).concat([scr(-.7, -.7), scr(.7, -.7)])), C.l, .35)) : "") + line(curve(cap, [], false), lw);
    let bd = "", fd = "", fl = ""; const sw = lag + sway; MSIDE.forEach(([l0, y0, l1, y1, r, w], i) => { const q = l0 * D2R, q1 = l1 * D2R, A = P3(.435 * Math.sin(q), y0, -.02 + .5 * Math.cos(q)), B = P3((r - .03) * Math.sin(q1) + sw * cy, y1, -.02 + (r + .04) * Math.cos(q1)), z = Math.min(A[2], B[2]), d = leaf(A, B, w * k, i % 2 ? .1 : -.1); if (z > -.06) { fd += d; if (!small) fl += brush([L2(A, B, .1), L2(A, B, .5), L2(A, B, .9)], [.004, .016, .003].map((v) => v * k), i % 2 ? C.hairL : C.hairS, .9); } else bd += d; });
    const hs = `stroke="${INK}" stroke-width="${R1(lw * .8)}" stroke-linejoin="round"`; hairB = (bd ? `<path d="${bd}" fill="${C.hairS}" ${hs}/>` : "") + dome; hairF = fd ? `<path d="${fd}" fill="${C.hair}" ${hs}/>${clip(fd, fl)}` : "";
    if (hatOn) {
      const tl = .13, Y0 = -.25, up = sp + tl, ring = (rx, rz, Y, w = 0) => Array.from({ length: 40 }, (_, i) => { const th = i / 40 * Math.PI * 2, yy = Y + w * (-.075 * Math.sin(th) ** 2 + .035 * Math.cos(th) + .012 * Math.sin(th * 3 + 1)); return P3(rx * Math.sin(th), yy, -.02 + rz * Math.cos(th), tl); });
      const outer = ring(.79, .8, Y0, 1), inn = ring(.77, .78, Y0 - .02, 1), cont = ring(.478, .535, Y0 - .02), hullOf = (R) => { const A = R.flat().map((p) => [p[0], p[1]]).sort((p, q) => p[0] - q[0] || p[1] - q[1]), h = (L) => { const u = []; for (const p of L) { while (u.length > 1 && (u.at(-1)[0] - u.at(-2)[0]) * (p[1] - u.at(-2)[1]) - (u.at(-1)[1] - u.at(-2)[1]) * (p[0] - u.at(-2)[0]) <= 0) u.pop(); u.push(p); } u.pop(); return u; }; return [...h(A), ...h(A.slice().reverse())]; }, polyD = (L) => "M" + L.map((p) => `${R1(p[0])} ${R1(p[1])}`).join("L") + "Z";
      const RR = [[.478, .535, 0], [.482, .54, -.12], [.462, .515, -.27], [.42, .47, -.39], [.33, .38, -.475], [.16, .2, -.51]].map(([x, z, y]) => ring(x, z, Y0 - .02 + y)), crownD = polyD(hullOf(RR)), strip = (y0, y1, g = 1.01) => { const A = ring(.48 * g, .537 * g, y0), B = ring(.482 * g, .54 * g, y1), vis = (L) => { const i0 = L.reduce((b, p, i) => (p[0] < L[b][0] ? i : b), 0), o2 = []; for (let i = 0; i <= 40; i++) { const p = L[(i0 + i) % 40]; if (p[2] > -.03 && (i < 21 || s > -2)) o2.push(p); } return o2.sort((p, q) => p[0] - q[0]); }; return polyD([...vis(A), ...vis(B).reverse()]); };
      const hs2 = mix(M.hat, M.hatS, .8), dent = [[.26, .0], [.12, .045], [-.05, .04], [-.24, -.01]].map(([x, y]) => scr(x + .1 * sy, Y0 - .43 + y - up * .1));
      const crown = shaded(crownD, M.hat, hs2, .07, fillP(strip(Y0 + .01, Y0 - .11), M.hatS) + (small ? "" : brush([[-.99, 0], [0, .0], [.99, 0]].map(([x]) => scr(x * .47 + .0, Y0 - .115 + up * (1 - x * x) * .5)), [2, 3, 2].map((v) => v * .005 * k), M.hatL, .7)) + brush(dent, [.004, .03, .036, .004].map((v) => v * k), M.hatS) + brush(dent.map(([x, y]) => [x, y + .035 * k]), [.002, .012, .014, .002].map((v) => v * k), M.hatL, .7) + [0, 1, 2, 3, 4, 5].map((i) => { const x = lt * (.36 - .05 * i), y = Y0 - .16 - .045 * i; return brush([scr(x, y + .05), scr(x + lt * .012, y), scr(x - lt * .004, y - .05)], [.002, .011, .002].map((v) => v * k), M.hatL, .65); }).join("")) + line(crownD, lw * 1.05);
      const oD = curve(outer), below = up < 0, brim = shaded(oD, below ? M.hatS : M.hat, below ? mix(M.hatS, INK, .4) : hs2, .03, below ? "" : fillP(curve(inn), M.hatL, .16) + fillP(curve(cont), M.hatS, .9)) + line(oD, lw * 1.05) + (small ? "" : brush(outer.slice(0, 40).filter((p) => p[2] > .1).sort((p, q) => p[0] - q[0]).filter((_, i) => i % 3 === 0).map(([x, y]) => [x, y - .022 * k]), Array(9).fill(.006 * k), M.hatL, .6));
      const fr = outer.map((p) => [...p]).filter((p) => p[2] > -.05).sort((p, q) => p[0] - q[0]), w = [scr(-1, -1.1), scr(1, -1.1)]; brimSh = below ? "" : curve([...fr.filter((_, i) => i % 2 === 0).map((p) => [p[0], p[1] + .065 * k]), w[1], w[0]], [0]);
      if (below) { hatB = crown + brim; const ca = cont.filter((p) => p[2] > -.02).sort((p, q) => p[0] - q[0]); headClip = polyD([...ca, scr(1.4, Y0), scr(1.4, 3), scr(-1.4, 3), scr(-1.4, Y0)]); brimSh = curve([...ca.filter((_, i) => i % 2 === 0).map((p) => [p[0], p[1] + .05 * k]), w[1], w[0]], [0]); } else hatF = brim + crown;
      at.top = scr(0, Y0 - .55);
    }
  }
  // ---- the face ----
  let f = "", beard = "", neck = ""; const eyeAt = {}, op = 1 - sm(52, 80, a);
  if (showSkin) {
    let ins = "";
    const hs = `<g transform="translate(${R1(-.02 * k * lt)} ${R1(.045 * k)})">${at.fr ? fillP(at.fr, C.s, .75) : ""}</g>`; ins += hs + (brimSh ? fillP(brimSh, C.s, .8) : "");
    for (const [b, w] of [[-1, 1], [1, 1 - sm(20, 55, a)]]) { if (a > 112 || w < .05) continue; const [bx, by, br] = b < 0 ? keyed([...G.blushAt, [.38, .1, .06], [.38, .1, .05]], a) : keyed([[-G.blushAt[0][0], G.blushAt[0][1], G.blushAt[0][2]], [.43, G.blushAt[1][1], .05], [.5, .1, .03], [.5, .1, .02], [.5, .1, .02]], a), [px, py] = Pf([bx, by - .02 * X.cheek]); ins += oval(px, py, br * k * (b > 0 ? .5 + .5 * front : 1), br * .8 * k, C.blush, X.bl * w * .62 * (1 - .5 * thin)) + (who === "master" && !small ? [0, 1, 2].map((i) => brush([Pf([bx - .05 + .035 * i, by + .03]), Pf([bx - .035 + .035 * i, by - .035])], [li * .5, li * .3], mix(C.blush, C.lip, .4), X.bl * w * .7)).join("") : ""); }
    if (!small && a < 112) { const L = [2, 3, 4, 5, 6].map((i) => { const j = lt * s > 0 ? i : [14, 14, 13, 13, 12][i - 2], d = lt * s > 0 ? -.035 : .035; return P([sk[j][0] + d, lerp(sk[2][1], sk[6][1], (i - 2) / 4)], .12); }); ins += brush(L, [.002, .014, .018, .012, .002].map((v) => v * k), C.l, .75); }   // the lamp on the cheekbone
    if (thin > .02 && a < 112) { for (const [q, w] of [[-1, 1], [1, 1 - sm(25, 50, a)]]) { if (w < .05) continue; const c = q < 0 ? keyed([[-.27, .24], [-.06, .25], [.2, .24], [.3, .2], [.3, .2]], a) : keyed([[.27, .24], [.41, .24], [.45, .24], [.4, .2], [.4, .2]], a), d = (x, y) => Pf([c[0] + q * x, c[1] + y]); ins += fillP(curve([d(.09, -.13), d(.02, -.02), d(-.07, .06), d(-.05, .1), d(.03, .1), d(.1, .02)], [0, 2]), C.s, .8 * thin * w); } }
    for (const [key, side] of [["eyeN", -1], ["eyeF", 1]]) { const e = K(key); eyeAt[key] = Pf(e); if (key === "eyeN" ? a > 112 : a > 60) continue; const q = (u, v) => Pf([e[0] - side * u * e[2], e[1] + v]), sh = who === "boy" ? .16 : .5;   // the socket: a cut shadow between brow and nose, bags under the eyes of the men
      ins += fillP(curve([q(.62, -.075), q(.5, .0), q(.56, .04), q(.8, .02), q(.78, -.08)], [0, 2]), C.s, sh) + fillP(curve([q(-.46, e[3] * .5), q(-.1, e[3] * .72), q(.4, e[3] * .56), q(.3, e[3] * .56 + .035), q(-.08, e[3] * .72 + .035), q(-.42, e[3] * .5 + .02)], [0, 2]), C.s, clamp((who === "boy" ? .0 : .34) + .6 * thin)); }
    const nb = K("nose"); if (a < 112) ins += `<g transform="translate(${R1(-.03 * k * lt)} ${R1(.035 * k)})">${fillP(curve(nb.map(Pf)), C.s, .72)}</g>`;
    f = shaded(skD, C.f, mix(C.f, C.s, .82), .062, ins);
    const out = (op > .5 ? [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13] : [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]).map((i) => skP[i]); f += line(curve(out, [], false), lw) + (op <= .5 ? brush([skP[11], L2(skP[11], skP[12], .6), skP[12]], [lw, lw * .7, .4], INK) : "");
    if (a < 112) {
      const q = { Pf, k, C, li, lw, small, look: [clamp((o.look?.[0] ?? 0) * s * cr + (o.look?.[1] ?? 0) * sr * s + X.lx * s, -1.15, 1.15), clamp((o.look?.[1] ?? 0) * cr - (o.look?.[0] ?? 0) * sr + X.ly, -1.1, 1.1)], blink: Math.max(clamp(o.blink ?? 0), X.shut), s, lt, a, who, thin }; let g = "", br = "";
      for (const [key, side] of [["eyeN", -1], ["eyeF", 1]]) { if (key === "eyeF" && a > 60) continue; g += eye(K(key), side, G, X, q); br += brow(K(key), side, G, X, q); }
      g += wrinkles(X, q, K, a, front, who);
      if (who === "boy") for (let i = 0; i < 15; i++) { const sd = i % 2 ? 1 : -1, r = i >> 1, lon = sd * (12 + 6.5 * (r % 4) + 3 * hash(i)), y = .1 + .028 * (r % 3) + .012 * hash(i * 3), z = .44, p = P3(z * Math.sin(lon * D2R) * .86, y, z * Math.cos(lon * D2R)); if (p[2] > .16) g += oval(p[0], p[1], .0085 * k, .0075 * k, M.freck, .85); }
      if (who === "second" && !small) { let d = ""; for (let i = 0; i < 26; i++) { const u = i / 25, lon = lerp(-58, 58, u) + 4 * hash(i), y = .4 + .035 * Math.cos((u - .5) * 3) + .035 * (hash(i * 2.7) - .5) * 2 + jaw * .8, p = P3(.33 * Math.sin(lon * D2R), y, .36 * Math.cos(lon * D2R)); if (p[2] > .1) d += `M${R1(p[0])} ${R1(p[1])}l${R1(.004 * k)} ${R1(.012 * k)}`; } g += `<path d="${d}" stroke="${C.hairS}" stroke-width="${R1(li * .6)}" stroke-linecap="round" opacity=".7"/>`; }
      const nz = nose(nb, keyed([...G.nw, G.nw[2], G.nw[2]], a), q, who), mt = mouth(K("mouth"), X, talk, q, who, G, t); at.nose = Pf(nb[5]);
      if (who === "master") { const B = beardOf(); beard = B.svg; at.beard = B.tip; f += clip(skD, g) + beard + mt.svg + mt.must + nz + br; }
      else f += clip(skD, g + mt.svg) + mt.must + nz + br;
      const tv = o.tear ?? X.tear; if (tv > 0 && tv < 1.001) for (const [key, side] of [["eyeN", -1], ["eyeF", 1]]) if (key === "eyeN" || (o.tearSide === "both" && a < 50)) f += tearOf(K(key), side, tv, Pf, k, C);
    }
  }
  function beardOf() {
    const tab = (T) => keyed([...T, T[2], T[2]], a);
    const O = tab([[[-.445, -.1], [-.468, .06], [-.485, .22], [-.462, .42], [-.37, .63], [-.2, .8], [0, .87], [.2, .8], [.37, .63], [.462, .42], [.485, .22], [.468, .06], [.445, -.1]], [[-.235, -.1], [-.27, .06], [-.29, .24], [-.25, .45], [-.14, .65], [.03, .8], [.19, .86], [.35, .78], [.47, .6], [.525, .4], [.52, .22], [.492, .1], [.468, .0]], [[-.01, -.1], [-.05, .06], [-.07, .24], [-.03, .44], [.07, .62], [.2, .76], [.35, .84], [.47, .76], [.545, .6], [.56, .44], [.535, .32], [.48, .27], [.455, .22]]]).map((p) => [...p]);
    const I = tab([[[-.4, -.1], [-.385, .06], [-.31, .15], [-.2, .175], [0, .15], [.2, .175], [.31, .15], [.385, .06], [.4, -.1]], [[-.18, -.1], [-.18, .06], [-.1, .15], [.05, .18], [.25, .16], [.41, .175], [.445, .15], [.462, .08], [.455, .0]], [[.06, -.1], [.07, .05], [.13, .14], [.23, .175], [.34, .16], [.42, .155], [.438, .17], [.445, .19], [.448, .2]]]);
    const mv = (p) => { const g = sm(.2, .42, p[1]), h = sm(.32, .9, p[1]), dx = (-Math.sin(roll * D2R) * .5 * (p[1] - .3) * h + (lag * 1.4 + sway * 1.5) * h) * s; return [p[0] + dx - .3 * bare * sm(.25, .75, p[1]) * (1 + .6 * Math.max(0, p[0])), p[1] + jaw * g - bare * .34 * sm(.3, .85, p[1])]; }, z = (p) => .16 + .2 * sm(.0, .4, p[1]) * (1 - .4 * sm(.5, .9, p[1])), Q = (p) => P(mv(p), z(p) * (a > 100 ? .3 : 1)), n = 19, pts = [], cor = []; let str = "", tipAt = null;
    for (let j = 0; j < n; j++) { const u0 = j / n, u1 = (j + .56) / n, m = Math.min(j, n - 1 - j), v = hash(m * 3.1 + 2) - .5, am = .018 + .06 * Math.sin(Math.PI * (j + .5) / n) ** 1.5, A = along(O, u0), B = along(O, u1), T = [B[0] + Math.sign(B[0] - .5 * (O[0][0] + O[12][0])) * am * .35 * Math.min(1, Math.abs(m - 9)), B[1] + am * (1 + .8 * v)]; pts.push(Q(A), Q(L2(A, T, .55).map((c, i) => c + (i ? .012 : 0))), Q(T)); cor.push(pts.length - 3, pts.length - 1); if (j === 9) tipAt = Q(T); }
    pts.push(Q(O[12])); cor.push(pts.length - 1); const i0 = pts.length; for (let j = 12; j >= 0; j--) pts.push(Q(along(I, j / 12))); cor.push(i0, pts.length - 1); const D = curve(pts, cor);
    const ln = (u, v0, v1, w, col, op, i) => { const L = [0, .33, .66, 1].map((x) => { const v = lerp(v0, v1, x), A = along(I, .04 + .92 * u), B = along(O, .04 + .92 * u); A[1] += .06; const p = L2(A, B, v); return Q([p[0] + .012 * Math.sin(v * 9 + i * 1.9) * (u < .5 ? 1 : -1), p[1]]); }); return brush(L, [.2, 1, .8, .1].map((q) => q * w * k), col, op); };
    if (!small) for (let i = 0; i < 27; i++) { const u = (i + .5) / 27, m = Math.min(i, 26 - i), h = hash(m * 4.7), h2 = hash(m * 2.9 + 5); str += ln(u, .12 + .4 * h, .55 + .4 * h2, .015, i % 3 === 0 ? C.hairD : C.hairS, i % 3 === 0 ? .8 : .95, m); if (i % 2) str += ln(u + .012, .25 + .3 * h2, .72 + .2 * h, .013, C.hairL, .95, m + 3); } else for (let i = 0; i < 9; i++) str += ln((i + .5) / 9, .3, .85, .016, i % 2 ? C.hairL : C.hairS, .9, i);
    let th = ""; if (bare > .02) {   // the bared throat, the beard laid aside by the lifted chin; the lump goes down it
      const [nx, ny] = K("neck"), cx = nx + .07 * Math.sin(a * D2R), w = .235, y0 = ny - .04, y1 = 1.04 + .02 * bare, T = (x, y) => scr((cx + x) * s, y + sp * .2 * (1 - sm(.4, 1, y))), body = curve([T(-w * 1.05, y0), T(-w * .94, .66), T(-w * 1.1, y1), T(w * 1.1, y1), T(w * .94, .66), T(w * 1.05, y0)], [0, 2, 3, 5]); let l = "";
      if (gulp !== null && gulp > .005 && gulp < .995) { const y = lerp(.4, 1.0, gulp), r = .155 * sm(0, .12, gulp) * (1 - .8 * sm(.88, 1, gulp)), [lx, ly] = T(.015 * Math.sin(a * D2R) + .1 * Math.sin(a * D2R), y), D2 = curve([[-1, .1], [-.72, -.6], [0, -.92], [.72, -.6], [1, .1], [.7, .78], [0, 1.02], [-.7, .78]].map(([x, v]) => [lx + x * r * k, ly + v * r * .86 * k])); l = fillP(curve([[-1, .3], [0, 1.5], [1, .3], [.8, 1.3], [0, 1.9], [-.8, 1.3]].map(([x, v]) => [lx + x * r * k, ly + v * r * .86 * k])), C.s, .9) + shaded(D2, mix(C.f, C.l, .3), C.s, .05, brush([[-.45, -.45], [0, -.62], [.45, -.42]].map(([x, v]) => [lx + (x + .1 * lt) * r * k, ly + v * r * k]), [.006, .03, .006].map((v) => v * k), C.l)) + line(D2, lw * .95) + [-1, 1].map((g) => brush([[1.12, -.7], [1.34, .1], [1.12, .85]].map(([x, v]) => [lx + g * x * r * k, ly + v * r * .9 * k]), [.1, 1, .1].map((v) => v * li), C.line)).join(""); at.lump = [lx, ly]; }
      const cords = [-.55, .5].map((x) => brush([T(w * x * 1.5, .5), T(w * x * 1.1, .74), T(w * x * .5, .98)], [.1, 1, .1].map((v) => v * li * 1.2), C.line, .7)).join("");
      th = shaded(body, C.f, mix(C.f, C.s, .8), .07, fillP(curve([T(-w * 1.2, y0 - .1), T(w * 1.2, y0 - .1), T(w * 1.1, y0 + .1), T(0, y0 + .17), T(-w * 1.1, y0 + .1)], [0, 1]), C.s, .85) + cords + l) + [-1, 1].map((g) => line(curve([T(g * w * 1.05, y0), T(g * w * .94, .66), T(g * w * 1.1, y1)], [], false), lw)).join("") + l; at.throat = T(0, .7); }
    neck = th; return { tip: tipAt, svg: shaded(D, C.hair, C.hairS, .075, str) + line(D, lw) };
  }
  // ---- the second man's Adam's apple: jumps when he swallows ----
  if (who === "second" && a < 112) { const by = (o.bodyYaw ?? yaw) * D2R, g = clamp(gulp ?? 0), hop = -.075 * Math.sin(Math.PI * sm(0, 1, g)) - .01 * X.chew * Math.sin(t * 9), sx = Math.sin(by), y = .66 + hop + .05 * talk * Math.sin(t * 11), c = scr(.02 * sx + .125 * sx, y), F = Math.abs(sx); neck = F > .5 ? fillP(curve([[-.09, -.13], [.02, -.07], [.075, .0], [.03, .07], [-.09, .12]].map(([x, v]) => [c[0] + Math.sign(sx) * (x - .01) * k, c[1] + v * k]), [0, 4]), mix(C.f, C.s, .3)) + brush([[-.02, -.12], [.035, -.055], [.07, .0], [.03, .065], [-.02, .11]].map(([x, v]) => [c[0] + Math.sign(sx) * (x - .01) * k, c[1] + v * k]), [.3, 1, 1.1, 1, .3].map((v) => v * lw), INK) : fillP(curve([[-.04, -.05], [0, -.075], [.04, -.05], [.045, .03], [0, .065], [-.045, .03]].map(([x, v]) => [c[0] + x * k, c[1] + v * k])), C.l, .55) + brush([[-.055, -.0], [-.03, .055], [0, .07], [.03, .055], [.055, .0]].map(([x, v]) => [c[0] + x * k, c[1] + v * k]), [.2, 1, 1.2, 1, .2].map((v) => v * li * 1.2), C.line); at.throat = c; }
  const [mx, my] = K("mouth"); Object.assign(at, { chin: skP[10], mouth: Pf([mx, my]), neckTop: P(K("neck"), -.02) }); at.top ??= at.crown; at.throat ??= P([K("neck")[0], .66], .0); at.ear ??= P(K("ear").slice(0, 2)); at.nose ??= at.mouth; delete at.fr;
  at.eyeL = (s > 0 ? eyeAt.eyeN : eyeAt.eyeF) ?? P([0, 0]); at.eyeR = (s > 0 ? eyeAt.eyeF : eyeAt.eyeN) ?? P([0, 0]);
  logHead({ owner: o.owner ?? who, head: [o.x, o.y], rot: roll, headH: k, headW: .95 * k, jaw: at.neckTop, neckTop: at.neckTop, neckBase: P([K("neck")[0], K("neck")[1] + .4], -.05), k: 1, view: a < 60 ? "front" : a < 110 ? "side" : "back", hidden: true });
  const backView = a > 112, core = who === "master" ? hairB + (backView ? f + ears + hairF : ears + f + (a < 60 ? "" : "") ) : who === "boy" ? hairB + ears + f + hairF : backView ? f + ears + hairF : dome + ears + f;
  const side = who === "master" && !backView ? hairF : "", body = who === "master" ? (backView ? core : hairB + side + ears + f) : who === "second" ? (backView ? core : f + hairF + (a < 100 ? ears : ears)) : core;
  return { back: "", front: hatB + neck + (headClip ? clip(headClip, body) : body) + hatF, at };
}
// ---------- the eye ----------
function eye([cx, cy, w, h, pr], side, G, X, q) {
  const { Pf, k, C, li, small, who } = q, B = clamp(q.blink), tl = who === "boy" ? .016 : .01, up = h * .56 * X.open + h * .06, lo = h * .44 * (1 - X.low), c = (u, v) => [cx + side * u * w, cy + v], base = (u) => -tl * u;
  const U = [[-.5 + .06 * pr, 0], [-.36, -.62 - pr * .25], [-.1, -.98], [.16, -.95], [.36, -.55], [.5, 0]], L = [[.5, 0], [.3, .62], [.02, .98], [-.28, .82 + pr * .1], [-.5 + .06 * pr, 0]], ha = X.hap, dip = Math.max(h, .1);
  const close = (u) => base(u) + lerp(dip * .26, -dip * .4, ha) * (1 - 4 * u * u) + ha * dip * .2, Up = U.map(([u, v]) => c(u, lerp(base(u) + v * up, close(u), B))), Lo = L.map(([u, v]) => c(u, lerp(base(u) + v * lo, close(u), B * (ha ? 1 : .85)))); let s = "";
  if (B < .97) {
    const D = curve(Up.concat(Lo.slice(1, -1)).map(Pf), [0, 5]); let i0 = fillP(D, C.white) + fillP(curve(Up.concat(U.slice().reverse().map(([u, v]) => c(u, base(u) + v * up * .6))).map(Pf), [0, 5, 6, 11]), C.whiteS, .7);
    const ir = G.irisR * X.iris * (who === "boy" ? 1 : 1.05), ix = cx + q.look[0] * (w * .5 - ir * .55) * .92 + (pr > .5 ? .012 : 0), iy = cy - h * .06 + q.look[1] * h * .3, sq = lerp(1, .58, pr), [x, y] = Pf([ix, iy]);
    i0 += oval(x, y, ir * k * sq, ir * 1.04 * k, INK) + oval(x, y + ir * .05 * k, ir * .8 * k * sq, ir * .82 * k, C.iris) + oval(x, y, ir * .46 * k * sq, ir * .48 * k, E.mouth) + oval(x + ir * .34 * k * q.lt * sq, y - ir * .38 * k, .3 * ir * k * sq, .3 * ir * k, E.glint) + (small ? "" : oval(x - ir * .4 * k * q.lt * sq, y + ir * .4 * k, .15 * ir * k, .15 * ir * k, E.glint, .7)); s += clip(D, i0);
  }
  if (!small) s += brush(Lo.map(Pf), [.3, .7, .8, .6, .3].map((v) => v * li * (B > .9 ? .15 : 1)), C.line);
  const W = G.lash * k * (1 + .35 * B), e5 = Up[5], wing = who === "boy" ? .57 : .56; s += brush([...Up.slice(0, 5), [e5[0], e5[1] - .003], c(wing, e5[1] - cy - .002 + .01 * B)].map(Pf), [.12, .65, .95, 1, .95, .65, .08].map((v) => v * W), INK);
  if (!small && B < .6 && who !== "boy") s += brush(U.slice(1, 5).map(([u, v]) => Pf(c(u, base(u) + v * up - .02))), [.1, .8, .8, .1].map((v) => v * li * .8), C.line, .8);   // the fold over the lid
  return s;
}
function brow([cx, cy, w], side, G, X, q) {
  const { Pf, k, C, lw, who } = q, b = G.brow, f = w / G.eyeN[0][2], up = X.open > 1 ? (X.open - 1) * .07 : 0, sk = X.sk * (side < 0 ? .022 : -.006) + X.cheek * .004, p = ([x, y], l, kn = 0) => Pf([cx - side * (x + kn * .022 * X.kn) * f, cy + G.browY + y - l - sk - up + (X.shut - X.hap * X.shut) * .012]);
  const e = who === "boy" ? 1.3 : 1.15, o = p(b.o, X.bo * e), m = p(b.m, X.ba + (X.bi + X.bo) * .4), i = p(b.i, X.bi * e, 1), om = p([(b.o[0] + b.m[0]) / 2, (b.o[1] + b.m[1]) / 2 - .01], X.bo * .75 + X.ba * .7), mi = p([(b.m[0] + b.i[0]) / 2, (b.m[1] + b.i[1]) / 2 - .004], X.bi * .75 + X.ba * .6, .5), L = [o, om, m, mi, i], ww = b.w * k;
  if (who === "boy") return brush(L, [.12, .75, 1, .95, .5].map((v) => v * ww), C.hairD);
  if (who === "second") return lock(L, [.15, .75, 1, .95, .55].map((v) => v * ww * .72), C.hairS, lw * .55);
  // the master's: bushes, hairs stick out over the eye
  const W = [.3, .85, 1, 1, .72].map((v) => v * ww), n = 6, pt = (u) => along(L, u); let hr = "", ho = ""; for (let j = 0; j < n; j++) { const u = .08 + j * .165, A = pt(u + .06), out = side * -1, T = [A[0] + out * q.s * -.0 * k, A[1] - ww * (.72 + .3 * hash(j * 3.3))], dx = (pt(clamp(u - .1))[0] - A[0]) * .55; hr += curve([pt(u), [T[0] + dx, T[1]], pt(clamp(u + .17))], true); ho += brush([pt(u + .1), [A[0] + dx * .5, A[1] - ww * .28]], [li2(k), .4], j % 2 ? C.hairS : C.hairL); }
  return `<path d="${hr}${brushD(L, W)}" fill="${C.hair}" stroke="${INK}" stroke-width="${R1(lw * 1.1)}" stroke-linejoin="round"/>` + `<path d="${hr}${brushD(L, W)}" fill="${C.hair}"/>` + (q.small ? "" : ho);
}
const li2 = (k) => .016 * k;
// lines of life: only where the face really folds
function wrinkles(X, q, K, a, front, who) {
  if (q.small || who === "boy" && X.kn < .2 && X.bi < .03) return ""; const { Pf, C, li, thin } = q, l = (P, w, op = .85) => brush(P.map(Pf), [.1, 1, .8, .1].slice(0, P.length === 3 ? 0 : 4).concat(P.length === 3 ? [.1, 1, .1] : []).map((v) => v * li * w), C.line, op); let s = "";
  const mx = keyed([0, .21, .36, .36, .36], a), fr = clamp((X.bi + X.ba * .5) * 26), w = lerp(1, .5, sm(20, 80, a)); if (who !== "boy") for (const [y, z] of who === "master" ? [[-.205, .13], [-.245, .1]] : [[-.17, .1]]) if (fr > .1) s += l([[mx - z * w, y + .012], [mx - z * .3 * w, y - .006], [mx + z * .4 * w, y - .004], [mx + z * w, y + .012]], .9 * fr);
  if (X.kn > .1) for (const g of [-1, 1]) s += l([[mx + g * .022, -.15], [mx + g * .018, -.115], [mx + g * .026, -.08]], X.kn);
  if (who === "boy") return s;
  for (const [key, side] of [["eyeN", -1], ["eyeF", 1]]) { if (key === "eyeF" && a > 45) continue; const [cx, cy, wd] = K(key), c = clamp(X.cheek + X.low * .8 + (who === "master" ? .35 : 0)); for (const [y0, dy, z] of [[-.012, -.03, .3], [.012, .004, .36], [.034, .036, .28]]) if (c > .1) s += l([[cx + side * wd * .62, cy + y0], [cx + side * wd * (.62 + z * .5), cy + y0 + dy * .45], [cx + side * wd * (.62 + z), cy + y0 + dy]], .85 * c); }
  const m = K("mouth"), n = K("nose"), top = who === "master" ? .11 : .15; for (const g of [-1, 1]) { if (g > 0 && a > 38) continue; const wn = g < 0 ? m[2] : m[3], x0 = (g < 0 ? n[2][0] : n[6][0]) + g * .02; s += l([[x0, top], [m[0] + g * wn * (1.25 + .35 * X.cheek), lerp(top, m[1], .5)], [m[0] + g * wn * (1.42 + .4 * X.cheek), m[1] + .02]], (who === "second" ? .9 : 1) * (.6 + .5 * X.cheek + .4 * thin)); }
  if (who === "second") { const c = keyed([-.24, -.03, .2, .2, .2], a); s += l([[c - .01, .16], [c + .02, .25], [c + .055, .32]], .8 * (.35 + X.cheek * .6 + thin)); }
  return s;
}
function nose(p, wd, q, who) {
  const { Pf, k, C, lw, small, lt } = q, P = p.map(Pf), D = curve(P, [0, 8]), id = uid("n"), red = who === "master" ? .42 : who === "second" ? .2 : .1, c = mix(C.f, C.blush, red), [tx, ty] = L2(P[4], L2(P[2], P[6], .5), .62), r = Math.hypot(P[6][0] - P[2][0], P[6][1] - P[2][1]) / 2; let s = `<clipPath id="${id}"><path d="${D}"/></clipPath><g clip-path="url(#${id})">`;
  if (who === "boy") s += fillP(curve([P[2], P[4], P[6], L2(P[6], P[4], .4), L2(P[4], P[2], .4)]), C.s, .3); else s += fillP(D, C.f) + fillP(curve([P[1], P[2], P[3], P[4], P[5], P[6], P[7], L2(P[7], P[1], .5)].map((v, i) => (i === 7 ? v : v))), c, .95) + fillP(curve([L2(P[2], P[3], .2), P[3], P[4], P[5], L2(P[6], P[5], .2), [P[5][0], P[5][1] - .018 * k], [tx + lt * .02 * k, P[4][1] - .035 * k], [P[3][0], P[3][1] - .02 * k]], [0, 4]), mix(C.s, C.blush, .25), .85);
  s += `</g>`; if (!small || who === "master") s += oval(tx + lt * r * .3, ty - r * (who === "master" ? .28 : .2), r * .3, r * (who === "master" ? .2 : .34), C.l, who === "boy" ? .7 : .95);
  const N = 8 * 3, L = Array.from({ length: N + 1 }, (_, i) => along(P, i / N)), W = Array.from({ length: N + 1 }, (_, i) => { const x = i / N * 8, j = Math.min(7, Math.floor(x)); return lerp(wd[j], wd[j + 1], x - j) * lw * (who === "boy" ? .8 : .95); }); return s + brush(L, W, who === "boy" ? mix(C.line, INK, .4) : mix(C.line, INK, .8));
}
function mouth([cx, cy, wn, wf], X, talk, q, who, G, t) {
  const { Pf, k, C, li, lw, a, small } = q, prof = sm(58, 85, a), mo = X.mo * (1 - .3 * talk * (X.lau ? 1 : .4)) + talk * .075, wide = X.mw * (1 - talk * .1), N = 11, up = [], lo = [], share = lerp(.42 + .1 * X.mr, .06, X.lau), bow = X.ms * .04 * (1 - .35 * prof), W = (u) => (u < 0 ? wn : wf) * wide * (1 - X.mr * .28 * clamp(mo * 12)), y0 = cy + X.my - (X.lau * .03);
  for (let i = 0; i < N; i++) { const u = i / (N - 1) * 2 - 1, x = cx + u * W(u), b = y0 + bow * (1 - 2 * u * u) - X.sk * .016 * (u < 0 ? -u : -u * .4), f = Math.max(0, 1 - Math.abs(u) ** lerp(2, 2.8, X.lau)) ** .55; up.push([x, b - f * mo * share]); lo.push([x - prof * mo * .22 * f, b + f * mo * (1 - share) * (1 + .12 * X.lau)]); }
  const adult = who !== "boy", lipC = mix(C.lip, C.f, adult ? .3 : .55), mid = (N - 1) / 2; let s = "";
  if (mo > .004) {
    const D = curve([...up, ...lo.slice(1, -1).reverse()].map(Pf), X.mr > .55 ? [] : [0, N - 1]), th = Math.min(.042, mo * .32) * clamp(X.te), ty = Math.max(...lo.map((p) => p[1]));
    if (mo > .016) { const w = who === "master" ? .034 : .022; s += fillP(curve([...lo.slice(1, -1).map(([x, y], i) => [x, y - .006]), ...lo.slice(1, -1).reverse().map(([x, y], i) => [x, y + w * (1 - ((i - 4) / 5) ** 2)])].map(Pf), [0, 8, 9, 17]), lipC) + (who === "master" ? line(curve(lo.slice(1, -1).map(([x, y], i) => [x, y + w * (1 - ((i - 4) / 5) ** 2)]).map(Pf), [], false), li * .9) : ""); }
    let i0 = ""; if (mo > .02) { const [tx, tty] = Pf([cx + (wf - wn) * .25 * wide - prof * .03, ty - mo * .05]); i0 += oval(tx, tty, (wn + wf) * .4 * wide * k, mo * .36 * k, C.tongue) + (small ? "" : oval(tx, tty + mo * .08 * k, (wn + wf) * .22 * wide * k, mo * .16 * k, mix(C.tongue, C.l, .3), .6)); if (th > .003) i0 += fillP(curve([...up, ...up.slice().reverse().map(([x, y], i) => [x, y + th * (1 - .35 * ((i - mid) / mid) ** 2)])].map(Pf), [0, N - 1, N, 2 * N - 1]), C.white) + (small ? "" : line(curve(up.map(([x, y], i) => [x, y + th * (1 - .35 * ((i - mid) / mid) ** 2)]).map(Pf), [], false), li * .55, C.whiteS)); }
    s += fillP(D, E.mouth) + clip(D, i0) + line(D, li * 1.25);
  } else {
    s += brush(up.map(Pf), [.15, .5, .8, .95, 1, 1, 1, .95, .8, .5, .15].map((v) => v * .017 * k * (1 + .25 * X.press)), mix(INK, C.lip, .15));
    if (!small && X.press > .1) { for (const g of [-1, 1]) { const e = g < 0 ? up[0] : up[N - 1]; s += brush([[e[0] + g * .012, e[1] - .03], [e[0] + g * .026, e[1]], [e[0] + g * .01, e[1] + .032]].map(Pf), [.1, 1.2, .1].map((v) => v * li * X.press), C.line); } if (who !== "master") s += fillP(curve([[-.6, .016], [0, .024], [.6, .016], [0, .06]].map(([u, d]) => Pf([cx + u * W(u), y0 + d]))), mix(C.s, C.lip, .2), .6 * X.press); }
    if (who === "master") s += fillP(curve([[-.62, .012], [0, .016], [.62, .012], [.4, .045], [0, .056], [-.4, .045]].map(([u, d]) => Pf([cx + u * W(u), y0 + bow * (1 - 2 * u * u) + d * (1 - .4 * X.press)])), [0, 2]), lipC) + line(curve([[-.62, .014], [-.4, .045], [0, .056], [.4, .045], [.62, .014]].map(([u, d]) => Pf([cx + u * W(u), y0 + bow * (1 - 2 * u * u) + d * (1 - .4 * X.press)])), [], false), li * .8);
    else if (!small) s += brush([[-.45, .04], [0, .05], [.45, .04]].map(([u, d]) => Pf([cx + u * W(u), y0 + d])), [.1, 1, .1].map((v) => v * .011 * k), C.s, .9);
  }
  // ---- the moustaches ride on the upper lip ----
  let mu = ""; const lift = mo * share * .7 + (X.lau ? .008 : 0) * X.lau, sm1 = bow * .55, wob = talk * .012 * Math.sin(t * 17);
  if (who === "master") {
    const cyM = cy - .102 - lift + (1 - X.lau) * talk * -.004, one = (g) => { const wd = (g < 0 ? wn : lerp(wf, wf * 1.15, 1)) * (1 + .1 * (X.mw - 1)), z = wd / .1, e = [[.02, .0], [.55, -.012], [1.25, .052], [1.95, .128], [2.55, .115], [2.95, .05]], dn = -X.ms * .028 - X.cheek * .02 + wob * g + .02 * X.press, L = e.map(([u, v], i) => Pf([cx + g * u * wd, cyM + v * (1 - .1 * X.cheek) + dn * (i / 5)])); void z; const w = [.052, .108, .112, .08, .042, .006].map((v) => v * k * clamp(.55 + .45 * wd / .1)); let q2 = lock(L, w, C.hair, lw); if (!small) { const off = (d, i0, i1, c, wq, o2) => { const A = L.slice(i0, i1 + 1).map((p, i) => { const j = i + i0, a0 = L[Math.max(0, j - 1)], b0 = L[Math.min(5, j + 1)], l = Math.hypot(b0[0] - a0[0], b0[1] - a0[1]) || 1; return [p[0] - (b0[1] - a0[1]) / l * w[j] * d, p[1] + (b0[0] - a0[0]) / l * w[j] * d]; }); return brush(A, A.map((_, i) => wq * k * [.2, 1, .9, .5, .1][Math.min(4, i)]), c, o2); }; q2 += off(-.26 * g * q.s, 0, 4, C.hairL, .016, .95) + off(.04, 0, 4, C.hairS, .013, .95) + off(.3 * g * q.s, 0, 4, C.hairS, .022, .8) + off(-.08 * g * q.s, 1, 5, C.hairD, .009, .8); } return q2; };
    mu = one(1) + one(-1);
  } else if (who === "second") {
    const yM = cy - .086 - lift, one = (g) => { const wd = g < 0 ? wn : wf * 1.05, dn = -X.ms * .02 - X.cheek * .03 + wob * g * .8, L = [[.02, .0], [.5, .004], [1.0, .034], [1.4, .088], [1.55, .155]].map(([u, v], i) => Pf([cx + g * u * wd * (1 + .06 * X.cheek), yM + v * (1 - .25 * X.cheek) + dn * (i / 4)])), w = [.03, .052, .047, .03, .005].map((v) => v * k); return lock(L, w, C.hair, lw * .85) + (small ? "" : brush(L.slice(0, 4).map(([x, y]) => [x, y - .008 * k]), [.002, .011, .009, .002].map((v) => v * k), C.hairL) + brush(L.slice(0, 4).map(([x, y]) => [x, y + .011 * k]), [.002, .009, .009, .002].map((v) => v * k), C.hairS)); }; mu = one(1) + one(-1);
  }
  return { svg: s, must: mu };
}
function tearOf([cx, cy, w, h], side, v, Pf, k, C) {
  const wl = Math.min(1, v / .3), y0 = cy + h * .42, x0 = cx + side * w * .08; if (v <= .3) { const p = Pf([x0, y0]), r = .02 * k * wl; return `<path d="M${R1(p[0] - r * 2.6)} ${R1(p[1] - r * .9)}Q${R1(p[0])} ${R1(p[1] + r * 1.7)} ${R1(p[0] + r * 2.6)} ${R1(p[1] - r * .9)}Q${R1(p[0])} ${R1(p[1] + r * .2)} ${R1(p[0] - r * 2.6)} ${R1(p[1] - r * .9)}Z" fill="${E.tear}" opacity=".95"/>`; }
  const u = (v - .3) / .7, y = lerp(y0 + .03, .42, u * u * .6 + u * .4), x = cx + side * w * (.08 + .14 * u), r = .026 * (u > .85 ? (1 - u) / .15 : 1), q = (dx, dy) => Pf([x + dx * r, y + dy * r]); return brush([Pf([x0, y0]), Pf([x - side * .004, (y + y0) / 2]), q(0, -1)], [.004, .01, .008].map((z) => z * k * (1 - u * .4)), E.tear, .6) + (r > .001 ? `<path d="${curve([q(0, -2.4), q(.75, -.4), q(.8, .6), q(0, 1.2), q(-.8, .6), q(-.75, -.4)], [0])}" fill="${E.tear}" stroke="${mix(C.s, INK, .3)}" stroke-width="${R1(.006 * k)}"/>` : "");
}
export const masterHead = (o) => head(o, MASTER);
export const secondHead = (o) => head(o, SECOND);
export const boyHead = (o) => head(o, BOY);
