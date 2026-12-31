// Pesta, the plague child: THE HEADS. Elsa 9, Mom 35, the old neighbour 70. P1, 28 Dec 2026. The posed bodies: lib/legend-pc-people.mjs (the shot writer calls only that file).
// ============================== USAGE ==============================
//   import { head, PC_EXPR, blinkAt, bow, plait } from "./folklore/cast/pc-heads.mjs";      per frame PC.resetIds(); PC.mood(..) first
//   head({ who: "elsa" | "mom" | "neighbour", x, y, k, yaw, pitch, roll, expr, look, talk, blink, tear, t, seed, light, rim, past, ... }) -> { back, front, at }      draw: back, body, front (Elsa's braids lie in front, over the chest)
//   x, y = head centre (px), k = px per head height (crown to chin). yaw + = faces screen right, -90..90 and 130..180 from behind. pitch + = looks down. roll + = clockwise (braids and loose hair keep hanging down).
//   expr: a name | { from, to, u } (ALWAYS for a change) | { name, ...fields of B0 }
//     elsa: calm horror plead frozen relief shout brave triumph dread decide love asleep      mom: warm melt soft tired yawn laugh loving asleep wake smileHold      neighbour: kind melt
//   eyes 0..1 (mom, shot 35): only the eyes stop smiling, the mouth, the dimple and the cheeks stay exactly as they are
//   look [x, y] SCREEN directions -1..1 (dread looks to screen right by itself; look: [-.9, 0] turns it); talk 0..1; blink 0..1; tear 0..1 (up to .3 it wells up and STANDS in the eye, above that it runs)
//   elsa: pull: { L | R: [x, y] } = that braid (screen side) is held out, its ribbon at the point; tie 0..1 = its bow drawn tight; braids: false (none: the bed draws its own); swing = extra swing of the braids (hh at the bow, + = right); bows: false      mom: undone 0..1 (night: the crown braid loosened, strands)
//   light 1 | -1 = the light stands at screen right / left; in the mood "ember" the face is modelled by itself: warm light from the lower LEFT, the rest dark wine; terror 0..1 = white shows ABOVE the iris (only againstDoor, wristHeld, jumpMouth: legend-pc-people sets it); fire 0..1 = the fire glints in the eyes; rim = a colour, hard light edge;   past(t) -> { x, y, roll } = the head earlier (loose hair lags)
//   at = { crown, chin, mouth, eyeL, eyeR (screen left / right), nose, neckTop, ear, neckL, neckR, hair, dimple, bowL, bowR, tipL, tipR (Elsa's ribbons and braid ends, screen left / right) } screen px
//   bow({ x, y, S (px, half a bow's width), rot, tight 0..1, t, lw }) = the red ribbon alone      plait(points [[x, y] ..], half widths px, colours { f, d, l }, { lw, n }) = a braid along any line      skinOf(who) -> { f, s, l }
// Weight: 35-90 KB
// ===================================================================
import * as PC from "../../legend-pc-look.mjs";
import { logHead } from "../../limbs.mjs";
const { M, E, INK, lerp, clamp, hash, mix, uid } = PC, D2R = Math.PI / 180, R1 = (v) => { const q = Math.round(v * 10) / 10; return Object.is(q, -0) ? 0 : q; };
export const sm = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); };
const L2 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)], wrap = (v) => ((v + 540) % 360 + 360) % 360 - 180;
// ---------- the pen ----------
export function curve(pts, corners = [], closed = true) {   // Catmull-Rom with real corners, relative steps
  const N = pts.length, C = new Set(corners), at = (i) => pts[(i + N) % N]; let cx = R1(pts[0][0]), cy = R1(pts[0][1]), d = `M${cx} ${cy}`; const f = (...v) => v.map(R1).map((q, i) => { const z = String(q).replace(/^(-?)0\./, "$1."); return (i && z[0] !== "-" ? " " : "") + z; }).join("");
  const tan = (i, side) => { const z = at(i), open = !closed && (i === 0 || i === N - 1); if (C.has(i) || open) { const q = at(i + side); return [(q[0] - z[0]) * side, (q[1] - z[1]) * side]; } const a = at(i - 1), b = at(i + 1); return [(b[0] - a[0]) / 2, (b[1] - a[1]) / 2]; };
  for (let i = 0; i < (closed ? N : N - 1); i++) { const p = at(i), q = at(i + 1), a = tan(i, 1), b = tan((i + 1) % N, -1), L = Math.hypot(q[0] - p[0], q[1] - p[1]), cap = (v) => { const l = Math.hypot(v[0], v[1]) || 1, s = Math.min(1, L * 1.25 / l) / 3; return [v[0] * s, v[1] * s]; }, A = cap(a), B = cap(b), ex = R1(q[0]), ey = R1(q[1]); d += "c" + f(p[0] + A[0] - cx, p[1] + A[1] - cy, q[0] - B[0] - cx, q[1] - B[1] - cy, ex - cx, ey - cy); cx = ex; cy = ey; }
  return d + (closed ? "z" : "");
}
const op1 = (o) => (o < 1 ? ` opacity="${Math.round(o * 100) / 100}"` : "");
export const fillP = (d, c, op = 1) => (op <= .01 || !d ? "" : `<path d="${d}" fill="${c}"${op1(op)}/>`);
const nrm = (P, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; };
export const brushD = (P, ws) => { const N = P.length, A = [], B = []; for (let i = 0; i < N; i++) { const n = nrm(P, i), w = ws[i] / 2; A.push([P[i][0] + n[0] * w, P[i][1] + n[1] * w]); B.push([P[i][0] - n[0] * w, P[i][1] - n[1] * w]); } return curve([...A, ...B.reverse()], [0, N - 1, N, 2 * N - 1]); };
export const brush = (P, ws, col, op = 1) => (Math.max(...ws) < .4 ? "" : fillP(brushD(P, ws), col, op));
const thinD = (P, w) => brushD(P, P.map((_, i) => (i === 0 || i === P.length - 1 ? .1 : 1) * w)), thin = (P, w, col, op) => (w < .4 ? "" : fillP(thinD(P, w), col, op));
export const blinkAt = (t, seed = 0, every = 3.4) => { const u = ((t + hash(seed) * every) % every + every) % every; return u < .06 ? u / .06 : u < .1 ? 1 : u < .2 ? 1 - (u - .1) / .1 : 0; };
const clip = (d, inner) => { if (!inner) return ""; const id = uid("h"); return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`; };
const oval = (x, y, rx, ry, c, op = 1) => (op <= .01 ? "" : `<ellipse cx="${R1(x)}" cy="${R1(y)}" rx="${R1(rx)}" ry="${R1(ry)}" fill="${c}"${op1(op)}/>`);
const tabS = (T, f) => { let i = 0; while (i < T.length - 2 && f > T[i + 1][0]) i++; const g = (j) => T[clamp(j, 0, T.length - 1)], [x0, y0] = g(i), [x1, y1] = g(i + 1), u = clamp((f - x0) / (x1 - x0)), m0 = i ? (y1 - g(i - 1)[1]) / (x1 - g(i - 1)[0]) * (x1 - x0) : (y1 - y0) * .5, m1 = (g(i + 2)[1] - y0) / ((g(i + 2)[0] - x0) || 1) * (x1 - x0), u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * y0 + (u3 - 2 * u2 + u) * m0 + (3 * u2 - 2 * u3) * y1 + (u3 - u2) * m1; };

// ---------- key drawings, hh, origin = head centre, crown -.5, chin .5, at yaw 0, 40, 85, 130, 180
const YAWS = [0, 40, 85, 130, 180];
const keyed = (T, a) => { let i = 0; while (i < YAWS.length - 2 && a > YAWS[i + 1]) i++; const u = clamp((a - YAWS[i]) / (YAWS[i + 1] - YAWS[i])), G = (p, q) => (Array.isArray(p) ? p.map((v, j) => G(v, q[j])) : lerp(p, q, u)); return G(T[i], T[i + 1] ?? T[i]); };
// skin: 0 top far 1 forehead 2 brow 3 eye 4 cheekbone 5 under the nose 6 upper lip 7 mouth 8 lower lip 9 chin front 10 chin 11 jaw 12 jaw corner 13 before the ear 14 temple 15 top near
const face = (H) => H.concat([[-H[9][0], H[9][1]], [-H[7][0], H[7][1]], [-H[4][0], H[4][1]], [-H[2][0], H[2][1]], [-H[0][0], H[0][1]]]);
const backs = (w) => [[[.3, -.36], [.36, -.2], [.375, -.06], [.375, .04], [.385, .11], [.38, .19], [.365, .26], [.345, .32], [.31, .38], [.265, .44], [.2, .46], [.13, .42], [.1, .34], [.1, .2], [.14, 0], [.2, -.36]], [[.28, -.36], [.32, -.2], [.33, -.06], [.33, .04], [.33, .11], [.32, .19], [.31, .24], [.3, .27], [.29, .29], [.28, .3], [.27, .3], [.26, .29], [.25, .26], [.24, .2], [.24, 0], [.24, -.3]]].map((T) => T.map(([x, y]) => [x * w, y]));
const OFF = (p) => Array(9).fill(p), W5 = [[0, 0, 0], [0, 0, 0]];
// nine years old: a big round forehead, eyes low and wide apart, full cheeks, a button of a nose, a short chin
const CHILD = {
  skin: [face([[.2, -.42], [.3, -.27], [.326, -.1], [.332, .02], [.352, .11], [.353, .195], [.32, .285], [.252, .368], [.158, .436], [.072, .474], [0, .484]]),
    [[.27, -.39], [.352, -.27], [.366, -.12], [.341, .02], [.37, .115], [.37, .195], [.336, .265], [.3, .33], [.262, .398], [.19, .456], [.09, .482], [-.03, .442], [-.146, .34], [-.206, .15], [-.19, -.06], [-.05, -.43]],
    [[.25, -.41], [.35, -.31], [.384, -.16], [.352, .0], [.346, .09], [.346, .19], [.362, .252], [.342, .3], [.346, .345], [.322, .43], [.236, .492], [.1, .455], [-.01, .36], [-.056, .17], [-.036, -.05], [.06, -.44]], ...backs(.98)],
  eyeN: [[-.164, .035, .226, .13, 0], [.056, .035, .212, .132, 0], [.228, .035, .122, .124, 1], [.34, .02, .04, .1, 1], [.34, .02, .03, .1, 1]], eyeF: [[.164, .035, .226, .13, 0], [.284, .033, .138, .127, 0], [.35, .035, .03, .11, 0], [.34, .02, .03, .1, 1], [.34, .02, .03, .1, 1]],
  nose: [[[-.02, .03], [-.016, .1], [-.032, .158], [-.027, .186], [0, .192], [.027, .186], [.032, .158], [.016, .1], [.02, .03]], [[.132, .03], [.146, .1], [.152, .156], [.166, .186], [.21, .192], [.25, .176], [.264, .144], [.222, .09], [.206, .02]], [[.32, .04], [.312, .1], [.302, .15], [.314, .186], [.36, .194], [.406, .17], [.42, .134], [.376, .082], [.346, .02]], OFF([.38, .12]), OFF([.33, .12])],
  NW: [[0, 0, 0, .25, .62, .62, .25, 0, 0], [0, 0, 0, .3, .8, 1, .85, .3, 0], [0, 0, 0, .5, .9, 1, 1, .95, .5]], nw: .62,
  mid: [0, .2, .335, .36, .3], mouth: [[0, .322, .104, .104], [.2, .322, .096, .064], [.33, .306, .078, .012], [.36, .3, .02, .01], [.3, .3, .02, .01]], lips: [.014, .024],
  ear: [[-.352, .135, .9], [-.225, .12, 1], [-.045, .085, 1.05], [.15, .08, 1], [.36, .08, .85]], earR: .088, browY: -.135, brow: { o: [-.112, .026], m: [-.03, -.018], i: [.084, .006], w: .029 }, irisR: .0715, lash: .0255, neckW: .098, RF: .345, lids: .3,
};
// Mom: a long friendly oval, a straight fine nose, soft lids, a wide warm mouth
const WOMAN = {
  skin: [face([[.19, -.42], [.268, -.27], [.29, -.11], [.29, .0], [.301, .07], [.286, .185], [.246, .283], [.19, .37], [.142, .442], [.074, .492], [0, .506]]),
    [[.26, -.385], [.328, -.27], [.342, -.13], [.324, -.015], [.342, .08], [.334, .175], [.316, .26], [.29, .335], [.258, .41], [.2, .478], [.11, .507], [-.016, .45], [-.124, .34], [-.19, .15], [-.182, -.06], [-.05, -.43]],
    [[.24, -.405], [.322, -.3], [.35, -.15], [.33, -.03], [.33, .08], [.334, .19], [.354, .256], [.334, .306], [.342, .356], [.328, .442], [.246, .5], [.112, .446], [.006, .345], [-.054, .17], [-.036, -.05], [.06, -.435]], ...backs(.92)],
  eyeN: [[-.146, -.006, .2, .112, 0], [.066, -.006, .186, .114, 0], [.218, -.006, .112, .106, 1], [.33, -.02, .04, .1, 1], [.33, -.02, .03, .1, 1]], eyeF: [[.146, -.006, .2, .112, 0], [.276, -.008, .118, .11, 0], [.342, -.006, .03, .1, 0], [.33, -.02, .03, .1, 1], [.33, -.02, .03, .1, 1]],
  nose: [[[-.024, -.03], [-.019, .06], [-.036, .172], [-.032, .204], [0, .216], [.032, .204], [.036, .172], [.019, .06], [.026, -.05]], [[.13, -.08], [.146, .06], [.158, .17], [.17, .204], [.218, .217], [.264, .204], [.278, .17], [.234, .05], [.204, -.1]], [[.312, -.02], [.308, .09], [.3, .162], [.311, .202], [.36, .215], [.41, .199], [.426, .162], [.39, .045], [.344, -.1]], OFF([.38, .1]), OFF([.33, .1])],
  NW: [[0, 0, 0, .3, .75, .75, .42, .26, .08], [0, 0, 0, .35, .85, 1, .95, .8, .45], [0, 0, 0, .7, .95, 1, 1, 1, .9]], nw: .66,
  mid: [0, .2, .325, .36, .3], mouth: [[0, .324, .122, .122], [.2, .324, .112, .074], [.32, .308, .092, .012], [.36, .3, .02, .01], [.3, .3, .02, .01]], lips: [.019, .031],
  ear: [[-.304, .04, .9], [-.2, .05, 1], [-.045, .045, 1.05], [.15, .05, 1], [.34, .05, .85]], earR: .085, browY: -.118, brow: { o: [-.116, .034], m: [-.036, -.018], i: [.088, .008], w: .027 }, irisR: .0585, lash: .0225, neckW: .112, RF: .328, lids: .38,
};
// the neighbour: a round apple, big soft nose, everything laughs
const OLD = {
  skin: [face([[.22, -.4], [.318, -.26], [.35, -.1], [.356, .0], [.378, .09], [.384, .18], [.366, .28], [.31, .375], [.216, .448], [.11, .49], [0, .5]]),
    [[.27, -.38], [.356, -.26], [.376, -.12], [.36, .0], [.396, .09], [.396, .18], [.36, .268], [.326, .335], [.29, .41], [.21, .475], [.1, .5], [-.05, .47], [-.19, .36], [-.232, .16], [-.206, -.06], [-.05, -.42]],
    [[.25, -.4], [.336, -.29], [.366, -.13], [.346, -.01], [.356, .08], [.36, .18], [.362, .25], [.334, .305], [.344, .355], [.338, .44], [.24, .5], [.08, .475], [-.05, .38], [-.09, .17], [-.05, -.05], [.06, -.42]], ...backs(1.04)],
  eyeN: [[-.158, .0, .17, .1, 0], [.06, .0, .16, .1, 0], [.226, .0, .098, .094, 1], [.34, -.02, .04, .1, 1], [.34, -.02, .03, .1, 1]], eyeF: [[.158, .0, .17, .1, 0], [.288, -.002, .1, .098, 0], [.354, .0, .03, .09, 0], [.34, -.02, .03, .1, 1], [.34, -.02, .03, .1, 1]],
  nose: [[[-.036, -.06], [-.034, .06], [-.072, .148], [-.064, .19], [0, .214], [.064, .19], [.072, .148], [.034, .06], [.036, -.06]], [[.13, -.05], [.146, .05], [.142, .14], [.158, .188], [.23, .212], [.302, .186], [.316, .138], [.262, .042], [.212, -.07]], [[.318, -.02], [.31, .07], [.292, .14], [.304, .19], [.376, .21], [.448, .182], [.462, .134], [.412, .03], [.356, -.08]], OFF([.38, .1]), OFF([.33, .1])],
  NW: [[0, 0, .3, .75, .9, .75, .3, .1, 0], [0, 0, .2, .6, .95, 1, 1, .8, .4], [0, 0, .3, .8, 1, 1, 1, 1, .85]], nw: .74,
  mid: [0, .205, .335, .36, .3], mouth: [[0, .312, .122, .122], [.205, .312, .114, .078], [.33, .298, .098, .012], [.36, .3, .02, .01], [.3, .3, .02, .01]], lips: [.012, .02],
  ear: [[-.372, .06, 1.05], [-.24, .07, 1.2], [-.06, .065, 1.25], [.15, .06, 1.1], [.4, .06, 1]], earR: .092, browY: -.116, brow: { o: [-.106, .03], m: [-.026, -.014], i: [.08, .012], w: .03 }, irisR: .05, lash: .018, neckW: .135, RF: .37, lids: .45,
};
const WHO = {
  elsa: { G: CHILD, old: 0, ears: 1, freck: 1, lashes: 2, shell: { rx: .432, rz: .46, zc: -.045, yc: -.02, ry: .5, low: .4, wave: .02, wf: 13, puff: .06, py: .0 } },
  mom: { G: WOMAN, old: .16, ears: 1, dimple: 1, lashes: 2, shell: { rx: .378, rz: .44, zc: -.05, yc: -.03, ry: .47, low: .26, wave: .012, wf: 13, puff: .02 } },
  neighbour: { G: OLD, old: 1, ears: 1, lashes: 0, shell: { rx: .402, rz: .44, zc: -.05, yc: -.02, ry: .48, low: .26 } },
};
const tones = (who) => (who === "neighbour" ? { f: mix(M.old, M.oldL, .2), s: M.oldS, l: M.oldL } : { f: mix(mix(M.skin, M.skinL, who === "elsa" ? .16 : .1), mix(M.blush, M.ochreL, .4), .2), s: M.skinS, l: M.skinL });
export const skinOf = (who) => tones(who);
// ---------- expressions. open = upper lid, low = lower lid up, bi bo ba = brow inner / outer / arch up, kn = brows together, mo = mouth open, ms = smile, mw = width, mr = round, shut = lids closed, arc = the closed lid: 1 hangs down (sleep), -1 = up (laughs), press = lips pressed, bl = blush, te = teeth, red = red rims, cheek = cheeks push the eyes up, fold = the smile's folds + the dimple, tr = trembles, lx ly = where the eyes go, hold = 1: hardly blinks ----------
export const B0 = { open: .92, low: 0, bi: 0, bo: 0, ba: 0, kn: 0, mo: 0, ms: .34, mw: .92, mr: 0, my: 0, shut: 0, arc: 1, press: 0, bl: .5, te: 0, tr: 0, iris: 1, tear: 0, cheek: 0, fold: 0, red: 0, lx: 0, ly: 0, dead: 0, hold: 0 };
export const PC_EXPR = {
  calm: {},
  // ---- Elsa
  horror: { open: 1.3, low: -.14, bi: .055, bo: .012, ba: .012, kn: .2, mo: .06, mr: .7, ms: -.15, mw: .7, iris: .78, bl: .15, tr: .5, hold: 1 },
  plead: { open: 1.08, low: .02, bi: .07, bo: -.012, kn: .35, mo: .034, ms: -.32, mw: .82, te: .4, tear: .14, bl: .75, hold: .5 },
  frozen: { open: 1.24, low: -.08, bi: .034, bo: .008, kn: .1, mo: .016, ms: -.06, mw: .66, mr: .3, iris: .8, bl: .2, hold: 1 },
  relief: { open: .6, low: .14, bi: .04, bo: -.014, mo: .03, mr: .55, ms: .22, mw: .72, bl: .8, cheek: .1 },
  shout: { open: 1.2, low: -.02, bi: -.012, bo: .014, kn: .9, mo: .15, mr: .25, ms: -.12, mw: 1.0, te: 1, iris: .86, bl: 1, hold: 1 },
  brave: { open: 1.1, low: .02, bi: .05, bo: -.004, kn: .5, ms: -.02, mw: .8, press: .7, iris: .88, bl: .5, tr: .5, hold: .7 },
  triumph: { open: .96, low: .26, bi: .03, bo: .012, ba: .014, mo: .055, ms: .95, mw: 1.1, te: .85, bl: 1, cheek: .55, fold: .5 },
  dread: { open: 1.26, low: -.08, bi: .058, bo: -.002, kn: .45, mo: .014, ms: -.32, mw: .72, iris: .74, lx: .92, ly: .04, bl: .08, tr: .45, hold: 1 },
  decide: { open: 1.0, low: .1, bi: .05, bo: -.004, kn: .45, ms: -.1, mw: .8, press: .85, tear: .28, red: .45, bl: .6, hold: .85 },
  love: { open: .86, low: .16, bi: .044, bo: -.01, ms: .46, mw: .88, tear: .22, red: .35, bl: .75, cheek: .15, hold: .6 },
  asleep: { shut: 1, bi: .012, bo: -.006, ms: .12, mw: .86, bl: .6 },
  // ---- Mom
  warm: { open: .92, low: .16, bi: .028, bo: .002, ba: .01, ms: .78, mw: 1.02, bl: .8, cheek: .22, fold: .7, hold: .3 },
  melt: { open: .98, low: .12, bi: .062, bo: -.012, ba: .004, ms: .4, mo: .02, mw: .9, bl: .7, fold: .3, red: .1, hold: .5 },
  soft: { open: .84, low: .1, bi: .036, bo: -.006, ms: .34, mw: .92, bl: .6, fold: .3 },
  tired: { open: .58, low: .1, bi: .022, bo: -.012, ms: .34, mw: .94, bl: .45, fold: .35 },
  yawn: { shut: 1, arc: .25, low: .3, bi: .03, bo: -.01, kn: .5, mo: .2, mr: .8, ms: -.05, mw: .86, te: .5, bl: .8, cheek: .55, fold: .5 },
  laugh: { shut: 1, arc: -1, bi: .022, bo: .002, ba: .012, mo: .07, ms: 1.05, mw: 1.12, te: 1, bl: 1, cheek: 1, fold: 1 },
  loving: { open: .92, low: .22, bi: .054, bo: -.002, ba: .012, ms: .86, mw: 1.02, bl: 1, cheek: .5, fold: .9, hold: .9 },
  wake: { open: .5, low: .2, bi: .022, bo: -.006, ms: .52, mw: .98, bl: .75, cheek: .2, fold: .5 },
  smileHold: { open: .86, low: .36, bi: .046, bo: .006, ba: .022, ms: .95, mw: 1.04, bl: .9, cheek: .9, fold: .9, hold: 1 },
  // ---- the neighbour
  kind: { open: .7, low: .26, bi: .024, bo: 0, ms: .85, mw: 1.0, bl: 1, cheek: .5, fold: .8 },
};
PC_EXPR.neighbourMelt = { shut: 1, arc: -1, bi: .056, bo: -.008, ba: .012, mo: .06, ms: 1.05, mw: 1.0, bl: 1, cheek: 1, fold: 1 };
// what the eyes of 35 become: the lids let go, the brows lose their arch, nothing below the lashes moves
const DEAD = { open: 1.16, low: -.06, bi: .004, bo: -.006, ba: -.008, cheek: 0, iris: .94, dead: 1 };
const named = (n) => { if (!PC_EXPR[n]) throw new Error(`pc-heads: no expr "${n}" (have ${Object.keys(PC_EXPR).join(", ")})`); return { ...B0, ...PC_EXPR[n] }; };
export const expression = (q) => { if (q == null) return named("calm"); if (typeof q === "string") return named(q); if (q.from !== undefined) { const a = expression(q.from), b = expression(q.to), o = {}; for (const z in B0) o[z] = lerp(a[z], b[z], clamp(q.u ?? 0)); return o; } const { eyes, ...r } = q, X = { ...named(q.name ?? "calm"), ...r }; if (eyes) for (const z in DEAD) X[z] = lerp(X[z], DEAD[z], clamp(eyes)); return X; };
const forWho = (who, q) => (who !== "neighbour" || q == null ? q : q === "melt" ? "neighbourMelt" : typeof q === "string" ? q : q.from !== undefined ? { ...q, from: forWho(who, q.from), to: forWho(who, q.to) } : q.name === "melt" ? { ...q, name: "neighbourMelt" } : q);

// ===================================================================
export function head(o) {
  const c0 = WHO[o.who]; if (!c0) throw new Error(`pc-heads: no person "${o.who}" (elsa mom neighbour)`); const c = { who: o.who, ...c0 }, G = c.G, k = o.k ?? 300, t = o.t ?? 0, seed = o.seed ?? 1, X = expression(forWho(o.who, o.expr)); if (o.eyes) for (const z in DEAD) X[z] = lerp(X[z], DEAD[z], clamp(o.eyes));
  const talk = clamp(o.talk ?? 0), small = k < 150, big = k > 400, lt = (o.light ?? 1) >= 0 ? 1 : -1, rim = o.rim ?? null, sk0 = tones(o.who), C = { ...sk0, lip: mix(M.lip, sk0.s, o.who === "neighbour" ? .3 : 0), blush: M.blush, line: mix(sk0.s, INK, .5), white: M.white, whiteS: mix(sk0.s, M.white, .45), iris: o.who === "elsa" ? mix(M.eyeE, M.wheatS, .04) : mix(M.eyeM, M.honeyS, .45), mouth: M.mouth };
  const mn = PC.moodNow(), em = clamp((mn.a === "ember" ? 1 - mn.u : 0) + (mn.b === "ember" ? mn.u : 0)), wine = mix(M.curtD, INK, .3), litAt = (p) => clamp(.5 - (p[0] - o.x) / k * 1.15 + (p[1] - o.y) / k * .45), emb = em < .02 ? (col) => col : (col, p) => { const v = litAt(p), g = (c1, a, b) => mix(c1, mix(mix(c1, wine, a), mix(c1, E.emberL, b), v), em); return { f: g(col.f, .58, .32), d: g(col.d, .6, .1), l: g(col.l, .62, .34) }; };
  const yaw = wrap(o.yaw ?? 0), s = yaw < 0 ? -1 : 1, a = Math.abs(yaw), pitch = clamp(o.pitch ?? 0, -30, 30), roll = (o.roll ?? 0) + (X.tr ? Math.sin(t * 43 + seed) * .25 * X.tr : 0), cr = Math.cos(roll * D2R), sr = Math.sin(roll * D2R), sp = Math.sin(pitch * D2R) * .85, front = Math.max(0, Math.cos(a * D2R)), cy = Math.cos(yaw * D2R), sy = Math.sin(yaw * D2R);
  const scr = (x, y) => [o.x + (x * cr - y * sr) * k, o.y + (x * sr + y * cr) * k], P = ([x, y], z = 0) => scr(x * s, y + sp * z), P3 = (Xx, Y, Z) => { const x = Xx * cy + Z * sy, z = -Xx * sy + Z * cy, p = scr(x, Y + sp * z); p.push(z); return p; };
  const zf = (y) => .36 * Math.sqrt(Math.max(.05, 1 - (y / .75) ** 2)) * (.35 + .65 * front) + .04, Pf = (p) => P(p, zf(p[1])), K = (q) => (q === "nose" && s < 0 ? keyed([G.nose[0].slice().reverse().map(([x, y]) => [-x, y]), ...G.nose.slice(1)], a) : keyed(G[q], a)), lw = Math.max(3.5, .022 * k * lerp(1, .74, clamp((k - 350) / 400))), li = Math.max(1.5, .52 * lw), at = {};
  const lag = o.past ? clamp((o.past(t - .1).x - o.past(t).x) / k * .8, -.16, .16) + clamp(((o.past(t - .1).roll ?? 0) - (o.past(t).roll ?? 0)) * .012, -.1, .1) : (o.fly ?? 0), sway = Math.sin(t * 1.7 + seed) * .006;
  const mx0 = keyed(G.mid, a), RF = G.RF, tap = (y) => (y < .2 ? 1 : lerp(1, .42, clamp((y - .2) / .32) ** 1.7)), FM = (phi, y, b = 0) => { const f = clamp(phi + a, -96, 96) * D2R, r = RF * tap(y); return [mx0 + r * (1 + b) * Math.sin(f) - r * Math.sin(a * D2R), y]; }, seenF = (phi) => Math.cos(clamp(phi + a, -180, 180) * D2R);
  // ---- skin ----
  const jaw = talk * .028 + X.mo * .4, fat = X.cheek * .012 + clamp(X.ms) * .006, sk = K("skin").map(([x, y], i) => [x + (a < 60 ? Math.sign(x || 1) : i > 2 && i < 7 ? 1 : 0) * fat * Math.exp(-(((y - .16) / .1) ** 2)), y]); for (const [i, w] of [[7, .15], [8, a < 20 ? .4 : .5], [9, .95], [10, 1], [11, lerp(.95, .8, sm(0, 40, a))], [12, lerp(.2, .3, sm(0, 40, a))]]) sk[i][1] += jaw * w;
  const skz = [.34, .28, .16, .14, .13, .13, .14, .15, .16, .18, .22, .26, .2, .1, .02, .28], skP = sk.map((p, i) => P(p, skz[i] * (a > 100 ? .4 : 1))), skD = curve(skP, [0, 15]), showSkin = a < 146;
  const form = (d, f, sh, w = .05, inner = "", ow = lw) => { const id = uid("s"); return `<defs><path id="${id}" d="${d}"/></defs><clipPath id="${id}c"><use href="#${id}"/></clipPath><use href="#${id}" fill="${sh}"${ow ? ` stroke="${INK}" stroke-width="${R1(ow * 2)}" stroke-linejoin="round"` : ""}/><g clip-path="url(#${id}c)">${rim ? `<use href="#${id}" fill="${rim}"/><use href="#${id}" x="${R1(.022 * k * lt)}" y="${R1(-.006 * k)}" fill="${sh}"/>` : ""}<use href="#${id}" x="${R1(w * k * lt)}" y="${R1(-w * .45 * k)}" fill="${f}"/>${inner}</g>`; };
  // ---- ears ----
  const ear = (far) => {
    if (!c.ears || (far && a > 26 && a < 140)) return ""; const [e0, ey, es] = K("ear"), ex = far ? (a < 90 ? lerp(-e0, .36, sm(0, 40, a)) : -e0) : e0, r = G.earR * es * (far ? 1 - .5 * sm(4, 26, a) * (a < 90 ? 1 : 0) : 1), q = (a > 100 ? -1 : 1) * (far ? 1 : -1), Q = ([x, y]) => P([ex + q * x * r * .74, ey + y * r], -.05); if (!far) at.ear = P([ex, ey], -.05);
    const D = curve([[-.55, -.55], [0, -1.02], [.62, -.92], [1, -.3], [.8, .38], [.36, .9], [.1, 1.16], [-.3, 1.0], [-.6, .4]].map(Q)), warm = mix(C.f, C.blush, .22);
    return form(D, warm, mix(C.f, C.s, .75), .02, fillP(curve([[-.6, -.35], [0, -.66], [.52, -.54], [.6, 0], [.3, .42], [0, .6], [-.5, .7]].map(Q)), mix(C.s, C.blush, .25), .85) + (small ? "" : brush([[.6, -.4], [.16, -.62], [-.2, -.3], [.16, .02], [0, .44]].map(Q), [.2, 1, 1, .8, .1].map((v) => v * li * 1.1), C.line)));
  };
  // ---- the shell the hair lies on ----
  const h = c.shell, at3 = (th, y, out0 = 0) => { const out = out0 + (h.wave ?? 0) * Math.sin(th * .09 + y * (h.wf ?? 9)) * clamp((y - h.yc + h.ry) * 5) + (h.puff ?? 0) * Math.exp(-(((y - (h.py ?? .1)) / .2) ** 2)), q = (y < h.yc ? Math.sqrt(Math.max(0, 1 - ((h.yc - y) / h.ry) ** 2)) : 1 - h.low * ((y - h.yc) / .4) ** 2) + out, b = th * D2R; return P3(h.rx * q * Math.sin(b), y - (y < h.yc ? out * h.ry * ((h.yc - y) / h.ry) ** 2 : 0), h.zc + h.rz * q * Math.cos(b)); }, tR = Math.atan2(h.rx * cy, h.rz * sy) / D2R, up = h.yc - h.ry;
  const capOf = (hemF, d = 0) => { const side = (th) => { const y1 = hemF(th); return Array.from({ length: 7 }, (_, i) => at3(th, lerp(y1, up, Math.sin(i / 7 * Math.PI / 2)), d)); }, hl = []; for (let j = 0; j <= 20; j++) { const th = lerp(tR - 180, tR, j / 20); hl.push(at3(th, hemF(th), d)); } return curve([...hl, ...side(tR).slice(1), at3(0, up, d), ...side(tR - 180).slice(1).reverse()], [0, 20]); };
  const hemOf = (T) => (th) => tabS(T, Math.abs(wrap(th)));
  at.crown = at3(0, up); at.hair = at3(20 * s, up + .02);
  const hang = (p0, p, u) => { const r = -(o.roll ?? 0) * D2R * .8 * u, dx = p[0] - p0[0], dy = p[1] - p0[1], co = Math.cos(r), n = Math.sin(r); return [p0[0] + dx * co - dy * n, p0[1] + dx * n + dy * co, p[2]]; };
  // one lock of hair: a band along points, ink round it, one dark and one light line in it. ws = half widths px. returns { ink, art }
  const lock = (L, ws, col0, q = {}) => {
    const col = emb(col0, L[L.length >> 1]), N = L.length, A = [], B = []; for (let i = 0; i < N; i++) { const n = nrm(L, i); A.push([L[i][0] + n[0] * ws[i], L[i][1] + n[1] * ws[i]]); B.push([L[i][0] - n[0] * ws[i], L[i][1] - n[1] * ws[i]]); }
    const id = uid("l"), g = nrm(L, N >> 1)[0] * lt >= 0 ? 1 : -1, W = Math.max(...ws), off = (e, i0, i1) => L.slice(i0, i1).map((p, j) => { const n = nrm(L, j + i0); return [p[0] + n[0] * ws[j + i0] * e, p[1] + n[1] * ws[j + i0] * e]; });
    let ar = `<use href="#${id}" fill="${col.f}" stroke="${mix(col.d, INK, q.dk ?? .6)}" stroke-width="${R1(Math.min(lw * (q.in ?? .5), W * .3))}" stroke-linejoin="round"/>`; if (!small || W > 6) ar += fillP(thinD(off(-.5 * g, 0, N - 1), W * .5), col.d, .8) + (q.noL ? "" : fillP(thinD(off(.42 * g, 1, N - 1), W * (q.hl ?? .34)), col.l, .95));
    const pd = `<path id="${id}" d="${curve([...A, ...B.reverse()], q.round ? [] : [N - 1, N])}"/>`; return { ink: W < lw * 1.6 ? `<g stroke-width="${R1(Math.max(1.6, W * 1.15))}">${pd}</g>` : pd, art: ar };
  };
  const pile = (L, ow = lw) => (L.length ? `<g fill="${INK}" stroke="${INK}" stroke-width="${R1(ow * 1.9)}" stroke-linejoin="round">${L.map((q) => q.ink).join("")}</g>${L.map((q) => q.art).join("")}` : "");
  const env = { em, emb, wine, o, c, C, k, t, seed, a, s, lt, lw, li, small, big, P, P3, Pf, FM, seenF, at3, h, up, tR, hang, lock, pile, form, capOf, hemOf, lag, sway, at, scr, X, talk, jaw, cy, sy, front, mx0, LEFT: s, sk, G, look: [((o.look?.[0]) ?? X.lx) * s, (o.look?.[1]) ?? X.ly], blink: clamp(Math.max(o.blink ?? 0, X.shut)), rim, fire: Math.max(clamp(o.fire ?? 0), .75 * em), terror: clamp(o.terror ?? 0) };
  const H = o.who === "elsa" ? elsaHair(env) : o.who === "mom" ? momHair(env) : oldHair(env);
  // ---- the face ----
  let f = "";
  if (showSkin) {
    const Ke = (key) => { const e = K(key).slice(); if (key === "eyeF") e[0] += .11 * sm(54, 78, a); return e; }, mc = K("mouth"), nb = K("nose"), W2 = (T, w, op = 1, col = C.line) => thin(T.map(([p, y]) => Pf(FM(p, y))), li * w, col, op); let ins = H.shade ?? "";
    const sideShade = curve([[-1, -.7], [-.33, -.7], [-.35, -.4], [-.335, -.15], [-.3, .02], [-.27, .17], [-.2, .31], [-.12, .42], [0, .6], [-1, .6]].map(([x, y]) => (lt * s > 0 ? P([lerp(x, x * .52, sm(0, 85, a)), y]) : P([mx0 + lerp(-x, -x * .42, sm(0, 85, a)) * (a > 20 ? .72 : 1), y]))), [0, 8, 9]); ins += em > .98 ? "" : fillP(sideShade, C.s, .5 * (1 - em));
    // the cheeks: two flat round spots, one in the other; the neighbour's are apples
    const red = o.who === "neighbour" ? 1.9 : o.who === "elsa" ? 1.15 : 1; if (X.bl > 0) for (const g of [-1, 1]) if (seenF(g * 34) > .1) { const p = Pf(FM(g * 34, G.eyeN[0][1] + .115 - .012 * X.cheek)), q = Math.max(.35, seenF(g * 34)), z = o.who === "neighbour" ? 1.15 : 1; ins += [1.15, .95, .75, .55, .35].map((e) => oval(p[0], p[1], .082 * k * q * z * e, .054 * k * z * e, C.blush, Math.min(.2, .085 * X.bl * red))).join(""); }
    if (c.freck && !small) ins += freckles(env);
    ins += wrinkles(env, W2, mc);
    if (em > .02) ins += emberFace(env, mx0, skP);
    const nN = Ke("eyeN"), nF = Ke("eyeF"), br = brow(nN, -1, env) + (a < 76 ? clip(skD, brow(nF, 1, env)) : ""), eyes = eye(nN, -1, env) + (a < 72 ? eye(nF, 1, env) : ""), nz = nose(nb, env, yaw), mt = mouth(mc, env); at.nose = Pf(nb[4]);
    let tears = ""; const tv = o.tear ?? X.tear; if (tv > 0 && env.blink < .95) for (const [e, sd] of [[nN, -1], [nF, 1]]) if (sd < 0 || a < 50) tears += tearOf(e, sd, clamp(tv - (sd > 0 ? .12 * sm(.3, .5, tv) * (1 - sm(.8, 1, tv)) : 0)), env);
    const sad = sm(112, 146, a), dm = c.dimple ? dimple(env, mt) : "";
    f = `<g${op1(1 - sad)}>` + form(skD, C.f, mix(C.f, C.s, .82), .03, ins) + clip(skD, eyes + mt.svg + dm) + nz + br + tears + `</g>`; if (a >= 146) f = "";
    at.eyeL = Pf((s > 0 ? nN : nF).slice(0, 2)); at.eyeR = Pf((s > 0 ? nF : nN).slice(0, 2)); at.mouth = Pf([mc[0], mc[1]]);
  }
  at.chin = skP[10]; at.mouth ??= P([mx0, .3]); at.eyeL ??= P([0, 0]); at.eyeR ??= P([0, 0]); at.nose ??= at.mouth;
  const ncx = keyed([0, -.03, -.08, -.03, 0], a); at.neckTop = P([ncx, .42], -.02); at.neckL = scr(ncx * s - G.neckW, .56); at.neckR = scr(ncx * s + G.neckW, .56);
  logHead({ owner: o.owner ?? o.who, fade: clamp(sm(112, 146, a)), head: [o.x, o.y], rot: roll, headH: k, headW: .84 * k, jaw: at.neckTop, neckTop: at.neckTop, neckBase: P([ncx, .84], -.05), k: 1, view: a < 60 ? "front" : a < 110 ? "side" : "back", hidden: true });
  let nape = ""; if (a > 100) { const q = sm(100, 125, a), w = G.neckW * 1.08 * q, x0 = -.02, D = [[x0 - w, -.05], [x0 - w, .25], [x0 - w * 1.02, .5], [x0 + w * 1.02, .5], [x0 + w, .25], [x0 + w, -.05]].map((p) => P(p, -.05)); nape = fillP(curve(D, [0, 2, 3, 5]), mix(C.f, C.s, .45)) + fillP(curve([[x0 - w, .1], [x0 + w, .1], [x0 + w, .3], [x0, .36], [x0 - w, .3]].map((p) => P(p, -.05)), [0, 1]), C.s) + [-1, 1].map((g) => brush([[x0 + g * w, .05], [x0 + g * w, .28], [x0 + g * w * 1.02, .5]].map((p) => P(p, -.05)), [1, 1, 1].map((v) => v * lw), INK)).join(""); }
  const E2 = ear(true) + ear(false), body = a > 112 ? (H.mid ?? "") + nape + f + E2 + H.front + (H.top ?? "") : (H.mid ?? "") + (H.far ?? "") + E2 + f + (H.near ?? "") + H.front + (H.top ?? "");
  return { back: H.back ?? "", front: body, at };
}
// the ember light: from the lower left. Lit: cheek, jaw, the near side of the nose, the brow's edge, a small triangle under the other eye; the rest falls into dark wine
function emberFace(env, mx0, skP) {
  const { scr, k, s, C, em, wine, a, li } = env, m = mx0 * s, f = sm(8, 40, a) * s, X = (x) => m + x * (x > 0 ? lerp(1, .62, Math.max(0, f)) : lerp(1, .62, Math.max(0, -f))), Q = (x, y) => scr(X(x), y);
  const edge = (e) => [[-.52, -.2 - e], [-.32, -.175 - e], [-.17, -.165 - e], [-.055, -.12 - e * .6], [-.012 + e * .5, -.02], [-.002 + e * .6, .08], [.034 + e * .6, .15], [.03 + e * .7, .2], [.045 + e, .25], [.115 + e, .33], [.1 + e, .4], [.07 + e, .47], [.09 + e, .6]].map(([x, y]) => Q(x, y)), dark = (e) => curve([...edge(e), Q(1.4, .6), Q(1.4, -.8), Q(-.52, -.8)], [0, 12, 13, 14, 15]);
  const tri = curve([Q(.085, .125), Q(.13, .13), Q(.2, .115), Q(.262, .08), Q(.25, .15), Q(.2, .215), Q(.14, .235), Q(.095, .19)], [3]), side = s > 0 ? [10, 11, 12, 13, 14] : [4, 5, 6, 7, 8, 9, 10], warm = mix(C.l, E.emberL, .45); void li;
  return fillP(curve([Q(-.6, -.12), Q(-.2, -.1), Q(-.1, .06), Q(-.03, .16), Q(-.06, .3), Q(-.02, .42), Q(-.1, .6), Q(-.6, .6)], [0, 6, 7]), E.emberL, .2 * em) + fillP(dark(0), mix(C.s, wine, .55), .5 * em) + fillP(dark(.05), wine, .52 * em) + fillP(tri, mix(mix(C.f, C.s, .45), E.emberL, .2), .42 * em) + brush(side.map((i) => skP[i]), side.map((_, i) => (i === 0 || i === side.length - 1 ? .1 : 1) * .05 * k), warm, .9 * em) + brush([Q(-.024, .0), Q(-.016, .09), Q(-.034, .15), Q(-.022, .182)], [.1, .6, 1, .1].map((v) => v * .016 * k), warm, .9 * em);
}
// ---------- the eye: an almond. A thick dark lash line that runs out at the outer corner, the lid lies over the top quarter of a big warm iris, a soft lower line, one catch light. terror = the lid leaves the iris
function eye([cx, cy, w, h, pr], side, env) {
  const { Pf, k, C, c, li, small, big, X, G, lt, look, blink, terror, em, wine } = env, fire = env.fire * (cx * env.s > 0 ? 1 - .72 * em : 1), B = blink, dead = X.dead, q = (u, v) => [cx + side * u * w, cy + v], tilt = c.who === "neighbour" ? .006 : -.02, base = (u) => tilt * u, ph = X.shut > .02 ? lerp(1, X.arc, X.shut) : 1;
  const r0 = G.irisR, ir = r0 * X.iris, iy = cy - r0 * .3 + look[1] * h * .24, cov = lerp(lerp(lerp(.27, .05, sm(.95, 1.3, X.open)), -.13, terror), .005, dead), up = clamp(Math.min(h * .5 * X.open * (1 - .22 * look[1]), cy - iy + ir - 2 * ir * cov), .012, h * .72), lo = h * .44 * (1 - X.low) * (1 + .12 * look[1]);
  const U = [[-.5 + .05 * pr, .012], [-.33, -.58 - pr * .2], [-.12, -.96], [.12, -1.0], [.34, -.66], [.5, 0]], L = [[.5, 0], [.33, .52], [.06, .97], [-.25, .74 + pr * .1], [-.5 + .05 * pr, .012]], dip = Math.max(h, .09), close = (u) => base(u) + (ph > 0 ? dip * .3 * ph : dip * .42 * ph) * (1 - 4 * u * u) + .02 * (ph < 0 ? 1 : 0);
  const Up = U.map(([u, v]) => q(u, lerp(base(u) + v * up, close(u), B))), Lo = L.map(([u, v]) => q(u, lerp(base(u) + v * lo, close(u), B * .92))); let s0 = "";
  const lid = U.slice().reverse().map(([u, v]) => q(u, base(u) + v * lerp(up, h * .5, .3) * lerp(1.16, 1.02, B) - (.02 - .006 * B) * (1 - 3.4 * u * u) - .004)); s0 += fillP(curve(Up.concat(lid).map(Pf), [0, 5, 6, 11]), mix(C.f, C.s, G.lids + .1), .8 * (1 - .5 * em));
  if (B < .97) {
    const D = curve(Up.concat(Lo.slice(1, -1)).map(Pf), [0, 5]), pink = mix(C.f, C.blush, .85), dim = em * (q(0, 0)[0] * env.s > 0 ? .34 : .08); let i0 = fillP(D, mix(mix(C.white, C.s, .1), wine, dim)) + (X.red > .02 ? fillP(curve(Lo.concat(L.slice().reverse().map(([u, v]) => q(u, base(u) + v * lo * .66))).map(Pf), [0, 4, 5, 9]), pink, .6 * X.red) : "");
    const ix = cx + look[0] * (w * .5 - ir * .62) * .9 + (pr > .5 ? .014 : 0), sq = lerp(1, .56, pr) * (side > 0 ? lerp(1, .84, sm(15, 50, env.a)) : 1), [x, y] = Pf([ix, iy]), r = ir * k, ic = mix(C.iris, mix(C.iris, M.white, .3), .7 * dead), li2 = mix(mix(ic, M.wheatL, .3), M.white, .14);
    i0 += oval(x, y, r * sq, r * 1.03, INK) + oval(x, y + r * .04, r * .88 * sq, r * .9, mix(ic, INK, .38)) + oval(x, y + r * .2, r * .83 * sq, r * .72, ic);
    if (!small) { i0 += oval(x, y + r * .48, r * .58 * sq, r * .37, li2, .8 * (1 - .75 * dead)); if (big) { let rd = "", rl = ""; for (let j = 0; j < 16; j++) { const g = j / 16 * 6.283 + .1, z = .74 + .1 * hash(j * 3.1), a0 = [x + Math.cos(g) * r * .46 * sq, y + Math.sin(g) * r * .48], a1 = [x + Math.cos(g) * r * z * sq, y + Math.sin(g) * r * z]; const d = brushD([a0, L2(a0, a1, .5), a1], [.08, .05, .01].map((v) => v * r)); if (j % 2) rd += d; else if (Math.sin(g) > -.2) rl += d; } i0 += fillP(rd, mix(ic, INK, .5), .7) + fillP(rl, li2, .8 * (1 - .8 * dead)); } }
    if (fire > .02 && !small) i0 += oval(x - r * .06, y + r * .6, r * .44 * sq, r * .2, E.pool, .8 * fire * (1 - dead)) + oval(x - r * .1, y + r * .62, r * .2 * sq, r * .1, E.flameL, .8 * fire * (1 - dead));
    i0 += oval(x, y + r * .03, r * .5 * sq * (1 - .38 * dead), r * .52 * (1 - .38 * dead), E.pupil) + fillP(curve(Up.concat(U.slice().reverse().map(([u, v]) => q(u, base(u) + v * up * .66))).map(Pf), [0, 5, 6, 11]), mix(C.s, INK, .55), .42 * (1 - .6 * dead));
    if (dead < .98) i0 += oval(x + r * .32 * lt * sq, y - r * .26, .25 * r * sq * (1 - .8 * dead), .27 * r * (1 - .8 * dead), E.glint, 1 - dead); s0 += clip(D, i0);
    if (pr < .5 && !small) { const p = Pf(q(-.46, .012)); s0 += oval(p[0], p[1], .01 * k, .007 * k, pink, 1 - B); }
    if (X.red > .02) s0 += thin(Lo.map(([x1, y1]) => Pf([x1, y1 + .008])), .015 * k * X.red, pink, .7);
  }
  if (!small) s0 += brush(Lo.map(Pf), [.9, 1, .75, .4, .1].map((v) => v * li * .9 * (B > .9 ? .1 : 1)), mix(C.line, INK, .2));
  const W = G.lash * k * (1 + .1 * B), wing = c.lashes ? .665 : .54, wy = lerp(base(.5) - (c.lashes ? .026 : .01), close(.5) + (ph < 0 ? .014 : .004), B); s0 += brush([...Up, q(wing, wy)].map(Pf), [.2, .58, .9, 1.12, 1.24, 1.0, .06].map((v) => v * W), INK);
  if (c.lashes && !small && pr < .5) { const p = Up[4], dn = B > .5 ? (ph < 0 ? .01 : .03) : -.03; s0 += brush([Pf(L2([p[0], p[1], 0], [Up[5][0], Up[5][1], 0], .45)), Pf([cx + side * .53 * w, L2(p, Up[5], .45)[1] + dn * .5]), Pf([cx + side * .62 * w, L2(p, Up[5], .45)[1] + dn * 1.05])], [.75, .5, .05].map((v) => v * W * .7), INK); }
  if (!small) s0 += thin(lid.slice(0, 5).map(Pf), li * .8 * (1 - .4 * B), C.line, .8 - .4 * B);
  if (X.cheek > .15 && !small) { const v = clamp((X.cheek - .15) / .5), y0 = (B > .5 && ph < 0 ? h * .3 : lo) + .014; s0 += brush([[-.32, y0 + .012], [-.05, y0 + .024], [.26, y0 + .012], [.42, y0 - .012]].map(([u, y]) => Pf(q(u, y))), [.05, .9, 1, .05].map((z) => z * li * 1.15 * v), C.line, .85 * v); }
  if (c.old > .5 && !small) s0 += thin([[-.36, .62], [-.05, 1.2], [.34, 1.0]].map(([u, v]) => Pf(q(u, v * h * .5 + .03))), li, C.line, .75);
  return s0;
}
function brow([cx, cy, w], side, env) {
  const { Pf, C, c, G, k, li, X, a, small, FM } = env, b = G.brow, f = w / G.eyeN[0][2] * lerp(1, .92, sm(20, 80, a)), lift = X.open > 1 ? (X.open - 1) * .06 : 0, p = ([x, y], l, kn = 0) => Pf([cx - side * (x + kn * .024 * X.kn) * f, cy + G.browY + y - l - lift + X.shut * .012]);
  const o = p(b.o, X.bo * 1.3), m = p(b.m, X.ba + (X.bi + X.bo) * .4), i = p(b.i, X.bi * 1.25, 1), om = p([(b.o[0] + b.m[0]) / 2, (b.o[1] + b.m[1]) / 2 - .012], X.bo * .75 + X.ba * .7), mi = p([(b.m[0] + b.i[0]) / 2, (b.m[1] + b.i[1]) / 2 - .003], X.bi * .75 + X.ba * .6, .5), L = [o, om, m, mi, i], ww = b.w * k, old = c.who === "neighbour", col = old ? mix(M.hoarS, INK, .35) : c.who === "elsa" ? mix(M.wheatD, INK, .42) : mix(M.honeyD, INK, .4);
  let s = brush(L, [.06, .55, .95, .95, .2].map((v) => v * ww), col); if (small) return s; void C;
  let d = ""; for (let j = 0; j < 7; j++) { const u = 1.1 + j / 6 * 2.2, n = Math.min(3, Math.floor(u)), e = L2(L[n], L[n + 1], u - n), z = ww * (.5 + .3 * hash(j * 3.1)), dx = (i[0] - o[0]) * .04; d += brushD([[e[0], e[1] + z * .3], [e[0] + dx * .2, e[1] - z * .4], [e[0] - dx, e[1] - z * .95]], [.8, .6, .1].map((v) => v * li)); } s += fillP(d, col);
  if (X.kn > .2 && side < 0 && a < 60) s += [[-7, 6, -6, 5.6, .9], [6, 6, 5, 5.2, .7]].map(([p0, , p1, , z]) => { const y0 = cy + G.browY + .0; return thin([Pf(FM(p0, y0 - .01)), Pf(FM((p0 + p1) / 2 * .8, y0 + .018)), Pf(FM(p1, y0 + .046))], li * z * X.kn, C.line); }).join("");
  return s;
}
// the nose: little line, mostly the shade under it; in profile it is the outline
function nose(p, env, yaw) {
  const { Pf, k, C, G, lw, small, lt, a, s, li, c } = env, P = p.map(Pf), D = curve(P, [0, 8]), rr = sm(-11, 3, yaw), far = s > 0 ? rr : 1 - rr, wt = keyed([...G.NW, G.NW[2], G.NW[2]], a), lite = 1 - sm(0, 26, a), wd = wt.map((v, i) => { const m = wt[8 - i]; return lerp(v, v * far + m * (1 - far), lite); }), kid = c.who === "elsa";
  let q = clip(D, fillP(D, C.f, sm(12, 36, a)) + fillP(curve([L2(P[2], P[3], .2), P[3], P[4], P[5], P[6], L2(P[5], P[4], .35), L2(P[4], P[6], .3), L2(P[3], P[2], .3)], [0, 4]), C.s, .8) + (kid ? "" : fillP(curve((far > .5 ? [P[8], P[7], P[6], P[5], L2(P[6], P[2], .3), L2(P[7], P[1], .32), L2(P[8], P[0], .35)] : [P[0], P[1], P[2], P[3], L2(P[2], P[6], .3), L2(P[1], P[7], .32), L2(P[0], P[8], .35)]), [0]), C.s, .4 * lite + .14)));
  const tip = L2(P[6], P[2], .4); if (!small) q += (kid ? "" : thin([L2(P[7], P[1], .4), L2(L2(P[7], P[6], .55), L2(P[1], P[2], .55), .36), L2(P[6], P[2], .4)], .012 * k, C.l, .9)) + oval(tip[0], tip[1] + .004 * k, .014 * k, .01 * k, C.l, .85);
  if (c.who === "neighbour") q += oval(L2(P[4], tip, .5)[0], L2(P[4], tip, .5)[1], .05 * k, .03 * k, C.blush, .4);
  if (!small) for (const [u, v] of [[.22, 1 - .5 * sm(30, 80, a)], [.78, 1 - sm(24, 50, a)]]) { const e = L2(P[3], P[5], u), z = (kid ? .012 : .015) * k * v; if (z > 1) q += thin([[e[0] - z, e[1] + .01 * k + z * .3], [e[0], e[1] + .003 * k], [e[0] + z, e[1] + .01 * k + z * .3]], li * 1.4, mix(C.s, INK, .7)); }
  const N = 26, G3 = (u) => { const n = 8, x = clamp(u) * n, i = Math.min(n - 1, Math.floor(x)), f = x - i, g = (j) => P[clamp(j, 0, n)], [A, B, Q, W] = [g(i - 1), g(i), g(i + 1), g(i + 2)]; return [0, 1].map((z) => .5 * (2 * B[z] + (Q[z] - A[z]) * f + (2 * A[z] - 5 * B[z] + 4 * Q[z] - W[z]) * f * f + (3 * B[z] - A[z] - 3 * Q[z] + W[z]) * f ** 3)); }, L = Array.from({ length: N + 1 }, (_, i) => G3(i / N)), side = lerp(G.nw, .95, sm(55, 85, a)), W = L.map((_, i) => { const x = i / N * 8, j = Math.min(7, Math.floor(x)); return lerp(wd[j], wd[j + 1], x - j) * lw * side * (i === 0 || i === N ? .3 : 1); }); void lt;
  let run = [], out = ""; const end = () => { if (run.length > 1) out += brushD(run.map((i) => L[i]), run.map((i) => W[i])); run = []; }; W.forEach((v, i) => { if (v > .05 * lw) run.push(i); else { if (run.length) run.push(i); end(); } }); end(); return q + fillP(out, mix(INK, C.line, .35 * (1 - sm(50, 85, a))));
}
function mouth([cx, cy, wn, wf], env) {
  const { Pf, k, C, c, X, talk, G, li, a, small, big } = env, old = c.who === "neighbour", prof = sm(58, 85, a), mo = X.mo * (1 - .4 * talk) + talk * .065, wide = X.mw * (1 - talk * .1), N = 13, mid = 6, share = .34 + .12 * X.mr, bow = X.ms * .036 * (1 - .3 * prof), W = (u) => (u < 0 ? wn : wf) * wide * (1 - X.mr * .34 * clamp(mo * 12)), y0 = cy + X.my + .008 * X.ms, [lu, ll] = G.lips.map((v) => v * (1 - .5 * X.press) * (1 - .1 * talk) * (1 - .12 * clamp(X.ms)));
  const U = (i) => (i - mid) / mid, up = [], lo = []; for (let i = 0; i < N; i++) { const u = U(i), x = cx + u * W(u), b = y0 + bow * (1 - 2 * u * u) + (X.press > .3 ? .003 * Math.cos(u * 5) * X.press : 0), f = Math.max(0, 1 - u * u) ** .55; up.push([x, b - f * mo * share]); lo.push([x - prof * mo * .22 * f, b + f * mo * (1 - share)]); }
  const bump = (u, h2) => h2 * Math.max(0, 1 - Math.abs(u) ** 2.3), cup = (u) => 1 - .34 * Math.exp(-((u / .17) ** 2)), upL = up.map(([x, y], i) => [x + prof * .012 * (1 - U(i) ** 2), y - bump(U(i), lu) * cup(U(i))]), loL = lo.map(([x, y], i) => [x + prof * .008 * (1 - U(i) ** 2), y + bump(U(i), ll)]), kid = c.who === "elsa", upC = mix(C.lip, C.f, kid ? .3 : old ? .45 : .16), loC = mix(mix(C.lip, C.blush, .5), C.f, kid ? .25 : old ? .4 : .12), ring = (A, B) => curve([...A, ...B.slice().reverse()].map(Pf), [0, N - 1, N, 2 * N - 1]);
  let s = fillP(ring(upL, up), upC) + fillP(ring(lo, loL), loC); if (!small) s += thin([3, 5, 7, 9].map((i) => Pf([lo[i][0], lerp(lo[i][1], loL[i][1], .42)])), .008 * k, mix(loC, C.l, .65), .85) + thin([4, 5, 6, 7, 8].map((i) => Pf([loL[i][0], loL[i][1] + .012])), li * .9, C.line, .75);
  if (mo > .004) {
    const D = curve([...up, ...lo.slice(1, -1).reverse()].map(Pf), X.mr > .5 ? [] : [0, N - 1]); let i0 = ""; if (mo > .02) { const [x, y] = Pf([cx + (wf - wn) * .25 * wide - prof * .03, lo[mid][1] - mo * .02]); i0 += oval(x, y, (wn + wf) * .36 * wide * k, mo * .34 * k, mix(C.lip, C.blush, .4)) + (big ? thin([[x - .02 * k, y - mo * .2 * k], [x, y - mo * .12 * k], [x + .004 * k, y + mo * .1 * k]], li * .7, mix(C.lip, C.mouth, .5)) : ""); }
    const te = old ? 0 : clamp(Math.max(X.te, talk * .7)) * clamp((mo - .004) / .016); if (te > .02) { const h = Math.min(.03, mo * .42) * te, A = up.map(([x, y]) => [x, y - .01]), B = up.map(([x, y], i) => [x, y + h * Math.max(0, 1 - U(i) ** 4)]); i0 += fillP(ring(A, B), mix(M.white, C.s, .1)); if (big && kid && mo > .03) i0 += thin([Pf([cx, up[mid][1] - .004]), Pf([cx, up[mid][1] + h * .5]), Pf([cx, up[mid][1] + h * .96])], li * .7, C.whiteS); }
    if (old && mo > .02) for (const u of [-.42, .3]) { const i = Math.round(mid + u * mid), h = Math.min(.022, mo * .3), x = up[i][0]; i0 += fillP(curve([[x - .013, up[i][1] - .006], [x + .013, up[i][1] - .006], [x + .011, up[i][1] + h], [x - .011, up[i][1] + h]].map(Pf)), mix(M.white, C.s, .2)); }
    s += fillP(D, mix(C.mouth, INK, .35)) + clip(D, i0) + `<path d="${D}" fill="none" stroke="${mix(INK, C.lip, .1)}" stroke-width="${R1(li * 1.15)}" stroke-linejoin="round"/>`;
  }
  if (mo <= .02) s += brush(up.map(Pf), up.map((_, i) => (.3 + .7 * Math.sqrt(1 - U(i) ** 2)) * .0155 * k * (1 - sm(.004, .02, mo))), mix(INK, C.lip, .14));
  if (!small) for (const g of [-1, 1]) { const e = g < 0 ? up[0] : up[N - 1]; if (g > 0 && a > 45) continue; s += thin([[e[0] - g * .006, e[1] - .012 + .012 * X.ms], [e[0] + g * .012, e[1] + .001], [e[0] + g * .007, e[1] + .017 - .01 * X.ms]].map(Pf), li * (.9 + X.press * .5), C.line); }
  return { svg: s, c0: up[0], c1: up[N - 1], top: upL, low: loL, mo };
}
// Mom's dimple: a small curved crease beside the corner of her smile (her left cheek), never a spot
function dimple(env, mt) {
  const { Pf, k, C, X, li, LEFT, a, small, at } = env, v = clamp(X.fold); if (small) return ""; const e = LEFT > 0 ? mt.c1 : mt.c0, g = LEFT > 0 ? 1 : -1, sq = g > 0 ? 1 - sm(30, 58, a) : 1; at.dimple = Pf([e[0] + g * .05, e[1] - .012]); if (v * sq < .05) return "";
  const T = (x, y) => Pf([e[0] + g * (.043 + x) * lerp(.6, 1, sq), e[1] - .01 + y]); return brush([T(.002, -.036), T(.02, -.018), T(.022, .006), T(.006, .028)], [.1, .7, .8, .05].map((q) => q * .012 * k * v), C.s, .5 * v * sq) + brush([T(-.004, -.036), T(.012, -.018), T(.014, .004), T(0, .026)], [.05, 1, .9, .05].map((q) => q * li * v), C.line, .9 * sq);
}
function freckles(env) {
  const { FM, Pf, seenF, C, k, big } = env, col = mix(M.freck, C.f, .12); let d = ""; const N = big ? 34 : 20; for (let j = 0; j < N; j++) { const g = j % 2 ? 1 : -1, ph = g * (3 + 45 * hash(j * 2.7 + 1) ** .8), y = .098 + .1 * hash(j * 5.3) + .03 * Math.abs(ph) / 48, v = seenF(ph); if (v < .15) continue; const p = Pf(FM(ph, y)), r = (.0044 + .0058 * hash(j * 1.9) ** 2) * k; d += `M${R1(p[0] - r * v)} ${R1(p[1])}a${R1(r * v)} ${R1(r * .85)} 0 1 0 ${R1(2 * r * v)} 0a${R1(r * v)} ${R1(r * .85)} 0 1 0 ${R1(-2 * r * v)} 0`; } return `<path d="${d}" fill="${col}" opacity=".85"/>`;
}
function wrinkles(env, W, mc) {
  const { c, X, a, seenF, small, G } = env, v = c.old; if (small && v < .5) return ""; let s = ""; const old = v > .5, up = clamp((X.bi + X.bo + X.ba) * 12), ey = G.eyeN[0][1]; void a; void mc;
  if (old) for (const [i, y] of [[0, -.3], [1, -.255], [2, -.21]]) s += W([[-26 + 4 * i, y + .014], [-12, y - .004], [3, y + .004], [16, y - .006], [27 - 3 * i, y + .014]], .6 + .4 * up, .85);
  for (const g of [-1, 1]) {
    if (seenF(g * 40) < .06) continue; const cf = clamp((old ? .9 : 0) + X.cheek * .5 * (c.who === "elsa" ? 0 : 1)); if (cf > .1) s += W([[g * 47, ey - .012], [g * 53, ey - .026], [g * 58, ey - .046]], .75 * cf + .2, cf) + W([[g * 47.5, ey + .012], [g * 54, ey + .014], [g * 60, ey + .006]], .75 * cf + .2, cf) + (cf > .5 ? W([[g * 46, ey + .034], [g * 52, ey + .05], [g * 58, ey + .054]], .7 * cf, cf) : "");
    const nl = clamp((old ? .8 : 0) + 0); if (nl > .1) s += old ? W([[g * 14, .15], [g * 24, .2], [g * 32, .27], [g * 30, .35]], 1.3, 1) : W([[g * 15, .2], [g * 22, .235], [g * 28, .285], [g * 28, .33]], .45 + .6 * nl, clamp(nl * 1.1));
    if (old) s += W([[g * 42, .2], [g * 46, .27], [g * 42, .34]], .8, .75) + W([[g * 17, .385], [g * 21, .42], [g * 18, .455]], .7, .7) + W([[g * 30, .43], [g * 14, .47], [0, .476]], .8, .7);
  }
  if (old) s += [-9, -3, 3, 9].map((p) => W([[p, .24], [p * 1.05, .262], [p * 1.02, .275]], .6, .6)).join("");
  return s;
}
// tears: up to .3 they well up and stand on the lower lid, thick and shining; above that they run
function tearOf([cx, cy, w, h], side, v, env) {
  const { Pf, k, t, C, lt, X, em } = env, tc = mix(E.tear, C.f, .3 + .3 * em), wl = sm(0, 1, v / .3), lo = h * .44 * (1 - X.low), y0 = cy + lo * .96, x0 = cx + side * w * .02, wb = .0012 * Math.sin(t * 2.3 + side), th = (.01 + .014 * wl) * Math.min(1, wl * 4), B = [[-.4, .5], [-.2, .84], [.02, 1], [.24, .8], [.42, .36]].map(([u, q]) => [cx + side * u * w, cy + lo * q]), T = B.map(([x, y], i) => [x, y - th * [.15, .8, 1 + 20 * wb, .85, .15][i]]), D = curve([...T, ...B.slice().reverse()].map(Pf), [0, 4, 5, 9]);
  const pool = fillP(D, tc, .8) + thin(T.map(Pf), .0055 * k, E.glint, .95) + (k > 200 ? clip(D, oval(...Pf([cx + side * w * (-.18 * lt * side), cy + lo * .8]), .013 * k * wl, .008 * k, E.glint) + thin(B.map(([x, y]) => Pf([x, y - .002])), .008 * k, mix(E.tear, C.s, .55), .9)) : "") + brush(B.map(([x, y]) => Pf([x, y + .001])), [.1, .8, 1, .8, .1].map((q) => q * .007 * k * wl), mix(C.s, INK, .5)); if (v <= .3) return pool;
  const way = (z) => [cx + side * w * (.05 + .22 * Math.sin(z * 1.5) - .03 * Math.sin(z * 7)), lerp(y0, .42, z)], drop = (z, r) => (r < .002 ? "" : dropAt(Pf(way(z)), r * k, C)), u = clamp((v - .3) / .5), z1 = u * u * .4 + u * .6, trail = [0, .25, .5, .75, 1].map((z) => Pf(way(z * z1))), run = sm(.8, 1, v), ph = ((t * .5 + (side > 0 ? .45 : 0)) % 1 + 1) % 1; void x0;
  return pool + brush(trail, [.007, .011, .013, .013, .01].map((z) => z * k), E.tear, .8) + drop(z1, .021 * (1 - .35 * run) * sm(0, .15, u)) + (run > 0 ? drop(.04 + .94 * ph * ph, .02 * run * Math.min(1, ph * 6, (1 - ph) * 7)) : "");
}
const dropAt = ([x, y], r, C) => `<path d="${curve([[x, y - 2.6 * r], [x + .75 * r, y - .4 * r], [x + .8 * r, y + .6 * r], [x, y + 1.2 * r], [x - .8 * r, y + .6 * r], [x - .75 * r, y - .4 * r]], [0])}" fill="${E.tear}" stroke="${mix(C.s, INK, .55)}" stroke-width="${R1(Math.max(1, .32 * r))}"/>` + (r > 3 ? oval(x - r * .25, y + r * .1, r * .2, r * .4, E.glint) : "");

// ===================================================================  HAIR
const meanZ = (L) => L.reduce((s, p) => s + (p[2] ?? 0), 0) / L.length;
const backShell = (env, hem, col) => { const { at3, tR, up, form } = env, L = Array.from({ length: 9 }, (_, i) => { const th = tR + 180 * i / 8; return at3(th, hem(th)); }), sd = (th) => Array.from({ length: 6 }, (_, i) => at3(th, lerp(hem(th), up, Math.sin(i / 6 * 1.57)))).slice(1); return form(curve([...L, ...sd(tR - 180), at3(0, up), ...sd(tR).reverse()], [0, 8]), col.d, mix(col.d, INK, .3), .04); };
const slerp = (A, B, u) => { const n = (v) => { const l = Math.hypot(...v) || 1; return v.map((x) => x / l); }, a = n(A), b = n(B), w = Math.acos(clamp(a[0] * b[0] + a[1] * b[1] + a[2] * b[2], -.999, .9999)), i = Math.sin((1 - u) * w) / Math.sin(w), j = Math.sin(u * w) / Math.sin(w); return a.map((x, z) => x * i + b[z] * j); };
// unit ball <-> the shell
const ball = (env, th, y) => { const { h } = env, d = (y - h.yc) / (y < h.yc ? h.ry : .4), r = Math.sqrt(Math.max(.02, 1 - d * d * (y < h.yc ? 1 : .8))), b = th * D2R; return [Math.sin(b) * r, d, Math.cos(b) * r]; }, onBall = (env, v, out = 0) => { const { h, at3 } = env; return at3(Math.atan2(v[0], v[2]) / D2R, v[1] < 0 ? h.yc + h.ry * Math.max(-1, v[1]) : h.yc + .4 * v[1], out); };
const hairline = (env, hem, col, C, w = 1) => { const { a, at3, tR, lw } = env; if (a > 105) return ""; const hl = Array.from({ length: 17 }, (_, i) => { const th = clamp(lerp(-76, 76, i / 16), tR - 180, tR); return at3(th, hem(th)); }); return brush(hl, hl.map((p) => lw * .8 * w * clamp((p[2] + .05) * 8)), INK); };
const hairShade = (env, hem, C) => { const { a, at3, tR } = env; return a < 100 ? fillP(curve([...Array.from({ length: 11 }, (_, i) => { const th = clamp(lerp(-80, 80, i / 10), tR - 180, tR); return at3(th, hem(th) + .034 + .008 * (i % 2), -.02); }), ...Array.from({ length: 11 }, (_, i) => at3(clamp(lerp(80, -80, i / 10), tR - 180, tR), -.4))], [0, 10, 11, 21]), C.s, .7) : ""; };
// big front locks: they start at the parting, swing out over the temple and end in a free tip. [lon0, y0, lon1, y1, how far out, half width, tip 1 = curls out]
const sweeps = (env, L, col, qo = {}) => { const { at3, k, a, small, lock, pile, lag, sway, hang, s } = env, F = [], B = []; for (const g of [1, -1].map((v) => v * s)) L.forEach(([l0, y0, l1, y1, o, w, tip], i) => { if (small && i % 2) return; const N = 9, P = Array.from({ length: N }, (_, j) => { const u = j / (N - 1), th = g * lerp(l0, l1, u ** .85), y = lerp(y0, y1, u ** (qo.wv ? 1.75 : 1.35)), p = at3(th, y, o * Math.sin(Math.min(1, u * 1.25) * 2.75) + tip * (.24 * sm(.66, 1, u) ** 1.3 - .03 * Math.exp(-(((u - .72) / .14) ** 2))) + (qo.wv ? .036 * Math.sin(u * 9.5 + i * 1.3) * Math.min(1, u * 2.5) : .014 * Math.sin(u * 8 + i))); if (qo.wv) p[1] -= .05 * tip * k * sm(.74, 1, u); p[0] += (lag + sway * 2) * u * u * k; return hang(at3(g * l0, y0), p, u * .5); }), z = meanZ(P.slice(2)); if (z < -.16) return; const cc = { f: mix(col.f, i % 2 ? col.d : col.l, i % 2 ? .08 : .24), d: col.d, l: col.l }; (z < .0 && a < 60 && g === s ? B : F).push(lock(P, [.12, .5, .85, 1, 1, .92, .74, .44, .05].map((v) => v * w * k), cc, { in: .55, dk: qo.dk, hl: qo.hl })); }); return { front: pile(F), back: pile(B) }; };
// a loose curl that hangs: [lon, y, length, sideways, wave, width]
const wisp = (env, [lon, y0, len, side, wv, w1], i, col) => {
  const { at3, k, small, lag, sway, hang, lt, lw } = env, w0 = w1 * (lon * env.s > 0 && Math.abs(lon) < 100 ? 1 - sm(50, 66, env.a) : 1); if ((small && i % 2) || w0 < .003) return null;
  const p0 = at3(lon, y0, .01), N = 9, cW = env.emb({ d: col.f, ...col }, at3(lon, Math.min(y0 + len * .5, .3))), g = Math.sign(lon) || 1, L = Array.from({ length: N }, (_, j) => { const u = j / (N - 1), y = y0 + len * u, b = Math.min(1, u * 2), r = at3(lon + 4 * b * g, Math.min(y, .16), .02 * b), free = Math.max(0, y - .16), x = r[0] + (g * side * u + wv * Math.sin(u * 7.5 + i * 1.7) * Math.min(1, u * 2) + g * .05 * sm(.72, 1, u) + lag * 1.8 * u * u + sway * 3 * u * u) * k * (1 - .4 * Math.abs(Math.sin(env.a * D2R))); return hang(p0, [x, r[1] + (free - .035 * sm(.78, 1, u)) * k, r[2]], u); }), ws = [.1, .75, 1, 1, .95, .82, .62, .38, .05].map((v) => v * w0 * k);
  return { back: L[2][2] < -.04, svg: brush(L, ws.map((v, j) => v + lw * (j === 0 || j === N - 1 ? .2 : .75)), INK) + brush(L, ws, cW.f) + (small ? "" : thin(L.slice(1, 8).map(([x, y]) => [x + lt * w0 * k * .2, y]), w0 * k * .4, cW.l)) };
};
// ---------- a braid along any line: left and right in turn, the upper one over the lower one
export function plait(P, ws, col, q = {}) {
  const lw = q.lw ?? 4, D = [0]; for (let i = 1; i < P.length; i++) D.push(D[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const T = D[D.length - 1], at = (u) => { const d = clamp(u) * T; let i = 0; while (i < P.length - 2 && D[i + 1] < d) i++; const f = (d - D[i]) / ((D[i + 1] - D[i]) || 1), g = (j) => P[clamp(j, 0, P.length - 1)], [A, B, Q, W] = [g(i - 1), g(i), g(i + 1), g(i + 2)]; return [0, 1].map((z) => .5 * (2 * B[z] + (Q[z] - A[z]) * f + (2 * A[z] - 5 * B[z] + 4 * Q[z] - W[z]) * f * f + (3 * B[z] - A[z] - 3 * Q[z] + W[z]) * f ** 3)).concat(lerp(ws[i], ws[Math.min(ws.length - 1, i + 1)], f)); };
  const N = q.n ?? Math.max(4, Math.round(T / (1.15 * Math.max(...ws)))), step = 1 / (N + .1), wd = Math.max(1.6, lw * .9); let s = "", ink = "";
  for (let j = N - 1; j >= 0; j--) {
    const u = (j + .5) * step, a = at(u - .04), b = at(u + .04), o = at(u), an = Math.atan2(b[1] - a[1], b[0] - a[0]), z = j % 2 ? 1 : -1, w = o[2], h = step * T, L = (m, v) => [o[0] + Math.cos(an) * v * h - Math.sin(an) * m * w, o[1] + Math.sin(an) * v * h + Math.cos(an) * m * w];
    const d = curve([L(z * .2, -1.12), L(z * .72, -1.0), L(z * 1.06, -.42), L(z * 1.02, .26), L(z * .66, .92), L(z * .1, 1.36), L(-z * .3, 1.44), L(-z * .4, 1.12), L(-z * .3, .5), L(-z * .16, -.2), L(-z * .02, -.8)]); ink += `<path d="${d}"/>`;
    s += `<path d="${d}" fill="${col.f}" stroke="${INK}" stroke-width="${R1(wd * .9)}" stroke-linejoin="round"/>` + fillP(curve([L(z * .94, .3), L(z * .6, .86), L(z * .08, 1.28), L(-z * .3, 1.36), L(-z * .3, .9), L(z * .3, .6)], [0]), col.d, .85) + brush([L(z * .3, -.8), L(z * .68, -.6), L(z * .82, -.1), L(z * .66, .4)], [.02, .2, .24, .02].map((v) => v * w), col.l) + (w < 9 ? "" : brush([L(z * .2, -.6), L(z * .42, -.05), L(z * .18, .8)], [.1, .9, .1].map((v) => v * wd * .5), mix(col.d, INK, .45)) + brush([L(z * .5, -.75), L(z * .74, .0), L(z * .44, .7)], [.1, .6, .1].map((v) => v * wd * .5), mix(col.d, INK, .3)));
  }
  return `<g fill="${INK}" stroke="${INK}" stroke-width="${R1(wd * 2)}" stroke-linejoin="round">${ink}</g>` + s;
}
// ---------- the red ribbon: two full loops, a knot, two ends. tight 0 = the loops still small and slack .. 1 pulled
export function bow({ x, y, S, rot = 0, tight = 1, t = 0, lw = 4, lt = 1, ends = 1 }) {
  const c = Math.cos(rot * D2R), n = Math.sin(rot * D2R), T = (u, v) => [x + (u * c - v * n) * S, y + (u * n + v * c) * S], r = { f: M.RED, d: M.redS, l: M.redL }, z = lerp(.62, 1, tight), sl = 1 - tight, wv = .04 * Math.sin(t * 2.1), pc = (d, inner, id = uid("b")) => `<defs><path id="${id}" d="${d}"/></defs><clipPath id="${id}c"><use href="#${id}"/></clipPath><use href="#${id}" fill="${r.f}" stroke="${INK}" stroke-width="${R1(lw * 2)}" stroke-linejoin="round"/><use href="#${id}" fill="${r.f}"/><g clip-path="url(#${id}c)">${inner}</g>`; let s = "";
  for (const g of [-1, 1]) { const e = g * (.36 + wv * g), L = 1.18 * ends * (g < 0 ? 1 : .94), d = curve([T(g * .02, .02), T(g * .2, .05), T(e + g * .32, L * .62), T(e + g * .42, L), T(e + g * .18, L * .9), T(e - g * .02, L * 1.04), T(g * .14, L * .55), T(-g * .04, .14)], [0, 3, 4, 5]); s += pc(d, fillP(curve([T(g * .0, .1), T(g * .1, L * .5), T(e - g * .02, L * 1.1), T(e + g * .08, L), T(g * .22, L * .5), T(g * .1, .1)], [0, 2]), r.d, .85) + brush([T(g * .16, .18), T(e + g * .12, L * .5), T(e + g * .28, L * .9)], [.02, .07, .02].map((v) => v * S), r.l)); }
  for (const g of [-1, 1]) { const d = curve([T(g * .06, -.1), T(g * .4 * z, (-.42 - .06 * wv) * z), T(g * .84 * z, -.5 * z + .3 * sl), T(g * 1.0 * z, -.12 * z + .34 * sl), T(g * .9 * z, .26 * z + .3 * sl), T(g * .5 * z, .24 * z + .1 * sl), T(g * .08, .12)], [0, 6]); s += pc(d, fillP(curve([T(g * .1, .02), T(g * .5 * z, .02), T(g * .86 * z, .0 + .3 * sl), T(g * 1.1 * z, .2 + .3 * sl), T(g * .8 * z, .42 + .2 * sl), T(g * .1, .3)], [0]), r.d, .75) + brush([T(g * .2, -.12), T(g * .5 * z, -.3 * z), T(g * .78 * z, -.32 * z + .28 * sl)], [.02, .09, .02].map((v) => v * S), r.l) + brush([T(g * .1, .0), T(g * .3 * z, -.04), T(g * .52 * z, -.02)], [.8, .8, .05].map((v) => v * lw * .7), INK) + brush([T(g * .12, .06), T(g * .28 * z, .1), T(g * .42 * z, .12)], [.8, .6, .05].map((v) => v * lw * .6), INK)); }
  const kn = curve([T(-.16, -.15), T(0, -.19), T(.16, -.15), T(.19, .02), T(.15, .18), T(0, .21), T(-.15, .18), T(-.19, .02)]); s += pc(kn, fillP(curve([T(-.2, .06), T(0, .1), T(.2, .04), T(.2, .3), T(-.2, .3)]), r.d, .8) + brush([T(-.08, -.09), T(.02 * lt, -.11), T(.09, -.07)], [.01, .06, .01].map((v) => v * S), r.l)); return s;
}
const HAIR = () => ({ elsa: { f: mix(M.wheat, M.wheatL, .1), d: mix(M.wheatS, M.wheat, .12), l: mix(M.wheatL, M.white, .15) }, mom: { f: mix(M.honey, M.honeyL, .34), d: mix(M.honeyS, M.honey, .15), l: mix(M.honeyL, M.white, .2) }, old: { f: M.hoar, d: M.hoarS, l: M.hoarL } });
export const hairOf = (who) => HAIR()[who === "neighbour" ? "old" : who];
// ---------- Elsa: parted in the middle, thick wheat-blond hair combed down over the ears into two braids; curls that won't stay
const HEM_E = [[0, -.35], [10, -.347], [20, -.325], [30, -.27], [39, -.18], [47, -.075], [55, .02], [64, .1], [75, .2], [88, .31], [100, .36], [114, .36], [132, .32], [152, .28], [180, .25]];
function elsaHair(env) {
  const { o, C, k, t, a, lw, li, small, big, P3, at3, h, up, hang, form, lock, capOf, hemOf, lag, sway, at, s, lt, emb } = env, col = HAIR().elsa, hem0 = hemOf(HEM_E), hem = (th) => hem0(th) + .012 * Math.sin(Math.abs(wrap(th)) * .19) * (Math.abs(wrap(th)) < 66 ? 1 : 0), out = { back: "", mid: "", front: "", top: "", far: "", near: "" }; void t; void lt;
  out.mid = backShell(env, hem, emb({ ...col, d: mix(col.d, INK, .15) }, [o.x, o.y])); const capD = capOf(hem), wv = (q, u) => .12 * Math.sin(u * 9.4 + q * 2.0) * Math.sin(Math.PI * Math.min(1, u * 1.1));
  // strands: soft waves from the parting (q 0 brow .. 1 nape) over the side of the head into the root of the braid; the first ones follow the hairline
  const root = (g) => ball(env, g * 88, .36), comb = (g, q0, u) => { const q = clamp(q0 + wv(q0, u) * (1 - .4 * q0), 0, 1), be = lerp(56, -84, q ** .9) * D2R, A = [g * .02, -Math.cos(be), Math.sin(be)], v = slerp(A, root(g), u), th = lerp(3, 80, u ** .82), F = ball(env, g * th, hem(th)), w = (1 - q) ** 3.2, m = v.map((x, z) => lerp(x, F[z], w)); return onBall(env, m, .012 * Math.sin(u * 6 + q0 * 3)); };
  const c1 = emb(col, [o.x, o.y]); out.front = form(capD, mix(c1.f, c1.d, .16), c1.d, .04);
  const NB = small ? 4 : 7, bands = []; for (const g of [-1, 1]) for (let j = NB - 1; j >= 0; j--) { const q = (j / (NB - 1)) ** 1.15 * .94 + .025, L = [0, .14, .28, .42, .57, .72, .86, 1].map((u) => comb(g, q, u)); if (meanZ(L.slice(1, 6)) < .0) continue; const w = (.06 + .021 * hash(j * 1.7 + g)) * k * (small ? 1.4 : 1); bands.push(lock(L, [.42, .78, 1, 1.04, 1, .86, .66, .4].map((v) => v * w), { f: mix(col.f, j % 2 ? col.d : col.l, j % 2 ? .08 : .3), d: col.d, l: col.l }, { round: true, in: .7, dk: .6, hl: .4 })); }
  let g1 = ""; if (!small) for (const g of [-1, 1]) for (let j = 0; j < (big ? 7 : 5); j++) { const q = .04 + .9 * hash(j * 2.3 + g), u0 = .06 + .4 * hash(j * 4.1), L = [0, .25, .5, .75, 1].map((v) => comb(g, q, lerp(u0, u0 + .44, v))); if (meanZ(L) < .06) continue; const cc = emb(col, L[2]); g1 += thin(L, (.009 + .009 * hash(j)) * k, j % 3 ? mix(cc.l, C.l, .3) : mix(cc.d, INK, .3), .95); }
  out.front += clip(capD, bands.map((q) => `<defs>${q.ink}</defs>` + q.art).join("") + g1) + hairline(env, hem, col, C, .7); out.shade = hairShade(env, hem, C);
  const pt = [[0, -.35], [0, -.42], [0, -.48], [0, up + .003], [180, -.5]].map(([th, y]) => at3(th, y)).filter((q) => q[2] > -.05); if (pt.length > 2 && !small) out.front += thin(pt, .013 * k, mix(C.f, C.s, .45)) + thin(pt.map(([x, y]) => [x + .008 * k, y]), li * .55, mix(c1.d, INK, .35));
  // loose locks: over the temple and past the ear, each with a tip that turns up
  const sw1 = sweeps(env, [[30, -.51, 112, .24, .055, .046, .3], [18, -.505, 98, .14, .08, .044, .6], [9, -.485, 82, .06, .08, .042, .8], [5, -.44, 64, -.05, .055, .034, 1.0]], col, { wv: 1, dk: .6, hl: .4 }); out.mid += sw1.back; out.top += sw1.front;
  // curls at the temples and in the neck
  [[-50, -.16, .46, .05, .042, .027], [51, -.14, .43, .055, .042, .026], [-66, .06, .36, .08, .045, .021], [68, .08, .38, .075, .045, .022]].forEach((w, i) => { const r = wisp(env, w, i, { f: mix(col.f, col.l, .3), d: col.d, l: col.l }); if (r) out[r.back ? "mid" : "top"] += r.svg; });
  if (!small && a < 120) for (const [th, y, dx, dy] of [[-24, up + .035, -.09, -.03]]) { const p = at3(th, y); if (p[2] < -.12) continue; out.top += brush([p, [p[0] + dx * .5 * k, p[1] + dy * k], [p[0] + dx * k, p[1] + dy * .4 * k]], [.5, .8, .05].map((v) => v * lw * .75), mix(c1.d, INK, .3)); }
  if (o.braids === false) return out;
  // the braids
  for (const g of [-1, 1]) {
    const len = 1.0, back = a > 112, sw = (o.swing ?? 0) + lag * 1.5 + sway * 2.4, y0 = .37, p0 = P3(g * .335, y0, back ? -.1 : -.03), L = Array.from({ length: 9 }, (_, i) => { const u = i / 8, y = y0 + len * u, z = back ? lerp(-.1, -.3, sm(0, .4, u)) : lerp(-.03, .3, sm(0, .55, u)), x = g * (.335 + .035 * Math.sin(u * 2.6) + (back ? -.05 : .0) * u), p = P3(x, y, z); return hang(p0, [p[0] + sw * u ** 1.5 * k, p[1] - Math.abs(sw) * .22 * u * u * k, p[2]], .3 + .7 * u); }), iB = 6, pl = o.pull?.[L[5][0] < o.x ? "L" : "R"], tie = pl ? clamp(o.tie ?? 1) : 1; if (pl) { const b0 = L[5].slice(), T0 = [p0[0], p0[1]]; for (let i = 0; i < 9; i++) { const u = Math.min(1, i / 5), v = 1 - u, m = [lerp(T0[0], pl[0], .35), Math.max(T0[1], pl[1]) + .1 * k]; L[i] = i < 6 ? [v * v * T0[0] + 2 * v * u * m[0] + u * u * pl[0], v * v * T0[1] + 2 * v * u * m[1] + u * u * pl[1], L[i][2]] : [pl[0] + (L[i][0] - b0[0]) * .8, pl[1] + (L[i][1] - b0[1]) * .9, L[i][2]]; } }
    const wB = .113 * k, bodyP = L.slice(0, iB), e = L[iB - 1], n1 = L[iB + 1], e8 = L[8], an = Math.atan2(e8[1] - e[1], e8[0] - e[0]), ln = Math.hypot(e8[0] - e[0], e8[1] - e[1]), Q = (m, v) => [e[0] + Math.cos(an) * v * ln - Math.sin(an) * m * wB, e[1] + Math.sin(an) * v * ln + Math.cos(an) * m * wB]; void n1;
    const tD = curve([Q(.4, -.04), Q(.72, .28), Q(.86, .6), Q(.5, .88), Q(.12, 1.08), Q(-.16, .9), Q(-.42, .98), Q(-.8, .62), Q(-.7, .26), Q(-.4, -.04)], [0, 4, 6, 9]), cB = emb(col, L[3]), tuft = form(tD, cB.f, cB.d, .02, [[-.4, 1], [-.1, .6], [.2, 1], [.48, .5]].map(([m, w]) => brush([Q(m * .5, .05), Q(m, .45), Q(m * .8, .9)], [.1, .1 * w, .02].map((v) => v * wB * 2), w === 1 ? mix(cB.d, INK, .2) : cB.l)).join("") + brush([Q(0, .05), Q(.04, .5), Q(.0, .95)], [.4, 1, .1].map((v) => v * li), INK));
    const S = .176 * k * (pl ? lerp(.62, 1, tie) : 1), bw = o.bows === false ? "" : bow({ x: e[0], y: e[1], S, rot: (an / D2R - 90) * .7, t: t + g, lw: lw * .85, lt, ...(pl ? { tight: tie } : {}) }), art = tuft + plait(bodyP, bodyP.map((_, i) => wB * lerp(1.04, .8, i / (iB - 1)) * (i === 0 ? .78 : 1)), cB, { lw, n: small ? 4 : 5 }) + bw, side = e[0] < o.x ? "L" : "R"; at["bow" + side] = [e[0], e[1]]; at["tip" + side] = [e8[0], e8[1]]; at[g * s > 0 ? "bowFar" : "bowNear"] = [e[0], e[1]];
    if (back) out.top += art; else if (g * s > 0 || a < 25) out.far += art; else out.near += art;
  }
  return out;
}
// ---------- Mom: a middle parting, waves swept back over the ears, a thick braid laid round the head like a crown; curls at the temples
const HEM_M = [[0, -.36], [10, -.345], [24, -.312], [38, -.232], [50, -.125], [60, -.02], [70, .05], [84, .085], [100, .13], [130, .24], [160, .31], [180, .33]];
function momHair(env) {
  const { o, C, k, a, lw, li, small, big, P3, at3, up, lock, form, capOf, hemOf, emb } = env, col = HAIR().mom, colB = { f: mix(col.f, col.d, .45), d: mix(col.d, INK, .2), l: mix(col.f, col.l, .4) }, hem = hemOf(HEM_M), und = clamp(o.undone ?? 0), out = { back: "", mid: "", front: "", top: "" };
  out.mid = backShell(env, hem, emb({ ...col, d: mix(col.d, INK, .15) }, [o.x, o.y])); const c1 = emb(col, [o.x, o.y]); const capD = capOf(hem);
  const comb = (g, q0, u) => { const q = clamp(q0 + .04 * Math.sin(u * 7 + q0 * 2.6) * Math.sin(Math.PI * u), 0, 1), be = lerp(56, -40, q) * D2R, A = [g * .02, -Math.cos(be), Math.sin(be)], le = lerp(84, 176, q ** .7), B = ball(env, g * le, hem(le)), v = slerp(A, B, u), th = lerp(3, 84, u ** .85), F = ball(env, g * th, hem(th)), w = (1 - q) ** 3, m = v.map((x, z) => lerp(x, F[z], w)); return onBall(env, m, .014 * Math.sin(u * 3)); };
  out.front = form(capD, mix(c1.f, c1.d, .18), c1.d, .04);
  const NB = small ? 4 : 6, bands = []; for (const g of [-1, 1]) for (let j = NB - 1; j >= 0; j--) { const q = j / (NB - 1) * .96 + .015, L = [0, .2, .4, .6, .8, 1].map((u) => comb(g, q, u)); if (meanZ(L.slice(1, 5)) < .02) continue; const w = (.062 + .02 * hash(j + g)) * k * (small ? 1.4 : 1); bands.push(lock(L, [.42, .8, 1, 1, .85, .5].map((v) => v * w), { f: mix(col.f, j % 2 ? col.d : col.l, j % 2 ? .14 : .22), d: col.d, l: col.l }, { round: true, in: .6, dk: .42, hl: .44 })); }
  let g1 = ""; if (!small) for (const g of [-1, 1]) for (let j = 0; j < (big ? 8 : 5); j++) { const q = .04 + .9 * hash(j * 2.3 + g), u0 = .1 + .4 * hash(j * 4.1), L = [0, .33, .67, 1].map((v) => comb(g, q, lerp(u0, u0 + .42, v))); if (meanZ(L) < .06) continue; g1 += thin(L, (.008 + .007 * hash(j)) * k, j % 3 ? mix(emb(col, L[1]).l, C.l, .25) : mix(c1.d, INK, .35), .95); }
  out.front += clip(capD, bands.map((q) => `<defs>${q.ink}</defs>` + q.art).join("") + g1) + hairline(env, hem, col, C); out.shade = hairShade(env, hem, C);
  const pt = [[0, -.36], [0, -.42], [0, -.47], [0, up + .003]].map(([th, y]) => at3(th, y)).filter((q) => q[2] > -.05); if (pt.length > 2 && !small) out.front += thin(pt, .011 * k, mix(C.f, C.s, .6));
  // the crown braid: an ellipse over the top of the head down behind the ears, seen as single plaits, each one sorted by depth
  const S = [], N = small ? 20 : 26, ctr = [0, -.17, -.2], A1 = .418 + .014 * und, ring = (f, w = 0) => { const r = f * D2R, sag = und * .03 * (1 - Math.cos(r)); return [ctr[0] + A1 * Math.sin(r) * (1 + w), ctr[1] - .33 * Math.cos(r) * (1 + w) + sag, ctr[2] + .27 * Math.cos(r) * (1 + w)]; };
  const seg = (p, q, W, z, i, fr) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]); if (l < .012 * k) return ""; const an = Math.atan2(q[1] - p[1], q[0] - p[0]), T = (m, v) => [(p[0] + q[0]) / 2 + Math.cos(an) * v * l - Math.sin(an) * m * W, (p[1] + q[1]) / 2 + Math.sin(an) * v * l + Math.cos(an) * m * W], D = curve([T(z * .15, -1.5), T(z * .7, -1.35), T(z * 1.05, -.5), T(z * 1.0, .4), T(z * .6, 1.15), T(z * .05, 1.6), T(-z * .32, 1.6), T(-z * .38, 1.0), T(-z * .28, .2), T(-z * .1, -.8)]), id = uid("p"), cc = emb(fr ? col : colB, p); void i; return `<path id="${id}" d="${D}" fill="${mix(cc.f, cc.l, .12)}" stroke="${INK}" stroke-width="${R1(lw * 1.05)}" stroke-linejoin="round"/>` + fillP(curve([T(z * .92, .45), T(z * .55, 1.05), T(z * .02, 1.45), T(-z * .3, 1.45), T(-z * .2, .9), T(z * .35, .6)], [0]), cc.d, .9) + (small ? "" : thin([T(z * .3, -1.0), T(z * .74, -.6), T(z * .74, .2)], W * .24, cc.l) + thin([T(z * .2, -.8), T(z * .44, .0), T(z * .16, .9)], li * .6, mix(cc.d, INK, .5))); };
  for (let i = 0; i < N; i++) { const f0 = i / N * 360 - 180, f1 = f0 + 360 / N, m = ring((f0 + f1) / 2), n0 = [m[0], m[1] + .02, m[2] + .05], p = P3(...ring(f0)), q = P3(...ring(f1)), mid = P3(...m), front = (-n0[0] * env.sy + n0[2] * env.cy) > -.2 + (Math.abs(f0 + 6) > 80 ? .12 : 0); S.push({ z: mid[2], front, s: seg(p, q, .084 * k * (1 + .06 * und + .05 * hash(i)), i % 2 ? 1 : -1, i, front) }); }
  S.sort((x, y) => x.z - y.z); out.mid = S.filter((q) => !q.front).map((q) => q.s).join("") + out.mid; out.top += S.filter((q) => q.front).map((q) => q.s).join("");
  const curl = { f: mix(col.f, col.l, .3), l: col.l }, sw1 = sweeps(env, [[7, -.43, 84, .1, .045, .046, .4], [5, -.39, 66, .05, .05, .036, .9]], col, { wv: 1, dk: .42, hl: .46 }); out.mid += sw1.back; out.top = sw1.front + out.top; [[-56, -.03, .56, .03, .042, .021], [57, -.03, .62, .035, .042, .022], [-70, .08, .44, .07, .044, .017], [71, .08, .4, .08, .042, .017], [150, .28, .26, .05, .03, .012], [-150, .28, .3, .05, .03, .013], ...(und > .3 ? [[-54, -.06, .86, .05, .032, .022], [56, -.04, .8, .06, .034, .02], [-86, .08, .66, .06, .032, .026], [34, -.25, .36, .1, .02, .013]] : [])].forEach((w, i) => { const r = wisp(env, w, i, curl); if (r) { if (r.back) out.mid = r.svg + out.mid; else out.top += r.svg; } });
  if (!small && a < 120) for (const [f, dx, dy] of []) { const p = P3(...ring(f, .16)); if (p[2] < -.2) continue; out.top = brush([p, [p[0] + dx * .5 * k, p[1] + dy * k], [p[0] + dx * 1.2 * k, p[1] + dy * .3 * k]], [.6, .8, .05].map((v) => v * lw * .7), mix(col.d, INK, .4)) + out.top; }
  return out;
}
// ---------- the neighbour: white hair swept back from the brow into a small round bun low at the back
const HEM_O = [[0, -.32], [18, -.32], [36, -.275], [50, -.18], [60, -.08], [70, -.02], [84, .0], [100, .08], [130, .2], [180, .26]];
function oldHair(env) {
  const { C, k, a, lw, li, small, big, P3, at3, lock, form, capOf, hemOf, tR, cy } = env, col = HAIR().old, hem = hemOf(HEM_O), out = { back: "", mid: "", front: "", top: "" }, capD = capOf(hem); out.mid = backShell(env, hem, { d: mix(col.d, INK, .1) });
  const bunB = ball(env, 180, .1), comb = (lon, u) => onBall(env, slerp(ball(env, lon, hem(lon)), bunB, u), .02 * Math.sin(u * 3)); out.front = form(capD, mix(col.f, col.d, .25), col.d, .05);
  const bands = [], N = small ? 10 : 20; for (let j = 0; j < N; j++) { const lon = (j % 2 ? 1 : -1) * lerp(150, 4, j / (N - 1)), L = [-.08, .1, .26, .44, .64, .82, 1].map((u) => comb(lon, u)); if (Math.max(...L.map((p) => p[2])) < -.02) continue; bands.push(lock(L, [.8, .95, 1.1, 1.15, .95, .6, .25].map((v) => v * .058 * k * (small ? 1.5 : 1)), { f: mix(col.f, j % 2 ? col.d : col.l, j % 2 ? .16 : .3), d: mix(col.f, col.d, .75), l: col.l }, { round: true, in: .55 })); }
  let g1 = ""; if (!small) for (let j = 0; j < (big ? 16 : 11); j++) { const lon = -85 + 170 * hash(j * 2.9), u0 = .02 + .25 * hash(j), L = [0, .33, .67, 1].map((v) => comb(lon, u0 + .28 * v)); if (meanZ(L) < 0) continue; g1 += thin(L, .008 * k, j % 2 ? mix(col.d, INK, .3) : col.l); }
  out.front += clip(capD, bands.map((q) => `<defs>${q.ink}</defs>` + q.art).join("") + g1) + hairline(env, hem, col, C, .8); out.shade = hairShade(env, hem, C); void tR;
  const cp = P3(0, .1, -.5), r = .165 * k, sq = lerp(.86, 1, Math.abs(cy)), e = (g, m) => [cp[0] + Math.cos(g) * r * sq * m, cp[1] + Math.sin(g) * r * m], bun = form(curve(Array.from({ length: 11 }, (_, i) => e(i / 11 * 6.283, 1 + .05 * Math.sin(i * 2.4)))), col.f, col.d, .035, Array.from({ length: small ? 5 : 8 }, (_, i) => { const g = i / 8 * 6.283 + .3; return thin([e(g, 1.05), e(g + .35, .72), e(g + .95, .36)], lw * .55, mix(col.d, INK, .6)) + thin([e(g + .2, .95), e(g + .55, .7), e(g + 1, .45)], .016 * k, col.l); }).join("") + oval(cp[0], cp[1], r * .26, r * .22, col.d)); if (a > 100) out.top += bun; else out.mid = bun + out.mid; void li;
  [[-62, -.06, .4, .1, .034, .014], [63, -.05, .46, .12, .036, .014], [-34, -.27, .26, .13, .016, .011], [80, .02, .3, .12, .03, .012], [-82, .02, .3, .1, .03, .011]].forEach((w, i) => { const q = wisp(env, w, i, { f: col.f, l: col.l }); if (q) { if (q.back) out.mid = q.svg + out.mid; else out.top += q.svg; } }); return out;
}
