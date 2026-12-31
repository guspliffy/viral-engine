// The footprints (Curupira): THE TWO HEADS. hunterHead (~35: narrow face, high cheekbones, short black beard, dark friendly eyes, worn straw hat with a broken brim), ninaHead (6: round face, big eyes, fringe, two short black braids with yellow threads). 24 Dec 2026.
// ============================== USAGE ==============================
//   import { hunterHead, ninaHead, CU_EXPR, blinkAt } from "./folklore/cast/cu-heads.mjs";      per frame CU.resetIds(); CU.mood(..) first
//   hunterHead({ x, y, k, yaw, pitch, roll, expr, look, talk, blink, wet, drips (false: no drops), hat, tear, t, seed, light, rim, past }) -> { back, front, at }      draw: back, body, front      ninaHead: the same without hat, + braids: false (the body hangs its own), swing (deg)
//   x, y = head centre (px), k = px per hh (crown to chin, without hat). yaw + = faces screen right, -90..90 and 130..180 from behind. pitch + = looks down (-26..26). roll + = tips clockwise.
//   expr: a name | { from, to, u } (a blend: ALWAYS use it for a change) | { name, ...fields of B0 }
//     hunter: calm tired amazed promise laugh easy listen afraid relief terror horror search dread hug asleep startled        nina: calm joy call wait sleepy laughSmall
//     terror = mouth open; horror = he understands: eyes wider still, mouth SHUT; dread: lift the eyes with look [0, .6] -> [-.5, -.8]; easy looks past us by itself; asleep: mouth really shut (pass no talk)
//   talk 0..1 opens the mouth of every expression; blink 0..1; look [x, y] SCREEN directions -1..1; wet 0..1 (rain: strands on the forehead, drops that run); tear 0..1 (.3 wells, 1 has run down)
//   hat: false = off, the hair is pressed flat where it sat; 0..1 = pushed back off the forehead, so the brows show.      light: 1 | -1 = the lamp stands at screen right / left; rim: a colour = a hard light edge on the side away from it
//   at = { crown, top (hat), chin, mouth, eyeL, eyeR (screen left / right), nose, neckTop, ear, throat } screen px.        Weight: hunter 25 to 32 KB, nina 20
// ===================================================================
import * as CU from "../../legend-cu-look.mjs";
import { logHead } from "../../limbs.mjs";
const { M, E, INK, lerp, clamp, hash, mix, uid } = CU;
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
export function brushD(pts, ws) { { let L = 0; for (let i = 1; i < pts.length; i++) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); const st = Math.floor(9 * (pts.length - 1) / Math.max(1, L)); if (st > 1 && pts.length > 5) { const keep = (_, i) => i % st === 0 && i + st <= pts.length - 1 || i === pts.length - 1, w0 = ws; ws = w0.filter(keep); pts = pts.filter(keep); } }   // small heads: fewer points
  const N = pts.length, A = [], B = []; for (let i = 0; i < N; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(N - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, w = Math.max(0.3, ws[i]) / 2; A.push([pts[i][0] - dy / l * w, pts[i][1] + dx / l * w]); B.push([pts[i][0] + dy / l * w, pts[i][1] - dx / l * w]); } return curve(A.concat(B.reverse()), [0, N - 1, N, 2 * N - 1]); }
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
const tab = (T, a) => keyed([...T, T[2], T[2]], a), DARK = () => mix(E.hole, M.lip, .16);
const HUNTER = {
  id: "hunter", skin: [
    face([[.2, -.4], [.312, -.25], [.33, -.1], [.334, .0], [.354, .085], [.334, .175], [.308, .255], [.283, .325], [.24, .4], [.15, .478], [0, .508]]),
    [[.27, -.4], [.35, -.25], [.362, -.1], [.364, .0], [.396, .085], [.374, .175], [.355, .255], [.342, .325], [.305, .4], [.235, .478], [.115, .508], [-.02, .462], [-.13, .36], [-.205, .15], [-.195, -.06], [-.05, -.42]],
    [[.29, -.41], [.376, -.26], [.402, -.12], [.366, -.03], [.384, .075], [.378, .165], [.408, .238], [.382, .29], [.396, .335], [.382, .425], [.285, .502], [.12, .458], [.02, .378], [-.05, .18], [-.03, -.05], [.08, -.42]], ...BACK],
  eyeN: [[-.152, -.018, .176, .138, 0], [.05, -.018, .17, .14, 0], [.274, -.016, .108, .136, 1], ...P_EYE], eyeF: [[.152, -.018, .176, .138, 0], [.312, -.023, .124, .137, 0], [.4, -.03, .03, .09, 0], ...P_EYE],
  nose: [[[-.026, -.1], [-.03, .03], [-.066, .12], [-.054, .166], [0, .188], [.054, .166], [.066, .12], [.03, .03], [.026, -.1]], [[.19, -.1], [.212, .02], [.2, .115], [.214, .164], [.295, .192], [.372, .172], [.384, .13], [.324, .02], [.262, -.108]], [[.342, -.1], [.346, .02], [.33, .106], [.344, .158], [.42, .178], [.488, .17], [.51, .134], [.452, .01], [.402, -.115]], ...P_NOSE],
  nw: [[0, 0, .2, .85, .75, .85, .2, .3, .05], [0, 0, .35, .85, .9, 1, 1, .8, .2], [0, 0, .4, .8, 1, 1, 1, 1, .8]],
  mouth: [[0, .312, .092, .092], [.266, .312, .092, .06], [.388, .294, .092, .014], [.4, .3, .03, .01], [.35, .3, .02, .01]], ear: [[-.362, .03, 1.02], [-.228, .055, 1.12], [-.045, .05, 1.14], [.14, .06, 1.0], [.37, .05, .85]], earF: [[.362, .03, 1.02], [.36, .04, .5], [.3, .04, .4], [-.3, .05, .5], [-.37, .05, .85]], earR: .102,
  beard: [[[-.375, .1], [-.318, .24], [-.25, .33], [-.165, .32], [-.075, .232], [.075, .232], [.165, .32], [.25, .33], [.318, .24], [.375, .1]], [[-.235, .1], [-.165, .25], [-.05, .335], [.1, .325], [.215, .235], [.325, .235], [.356, .29], [.37, .29], [.38, .24], [.42, .12]], [[-.07, .1], [-.03, .24], [.07, .335], [.2, .33], [.315, .238], [.4, .23], [.43, .23], [.45, .22], [.47, .2], [.5, .16]]],
  browY: -.128, brow: { o: [-.108, .024], m: [-.02, -.014], i: [.088, .004], w: .046 }, irisR: .053, lash: .022, blushAt: [[-.215, .1, .062], [-.04, .105, .066], [.22, .1, .06]],
  neck: [[0, .44], [.0, .44], [-.05, .4], [-.03, .4], [0, .4]],
  hair: { rx: .4, rz: .47, zc: -.03, yc: -.1, ry: .43, hem: [[0, -.262], [24, -.27], [44, -.21], [58, -.1], [72, .035], [90, .0], [120, .08], [180, .13]], n: 12, tip: .032 },
  tufts: [[-20, 30, -34, 14, .52, .1], [12, 34, 26, 12, .53, .11], [-52, 60, -76, 62, .555, .07], [150, 60, 176, 58, .55, .07], [112, 8, 122, -10, .51, .1], [-116, 8, -126, -10, .51, .1], [168, 6, 176, -12, .52, .1]],
};
const NINA = {
  id: "nina", skin: [
    face([[.22, -.38], [.345, -.22], [.374, -.07], [.386, .03], [.4, .13], [.392, .22], [.366, .29], [.33, .352], [.27, .415], [.16, .475], [0, .5]]),
    [[.31, -.38], [.4, -.22], [.414, -.07], [.426, .03], [.452, .12], [.446, .21], [.424, .285], [.394, .35], [.34, .412], [.25, .474], [.11, .5], [-.045, .472], [-.175, .4], [-.262, .21], [-.235, -.04], [-.05, -.4]],
    [[.3, -.39], [.384, -.23], [.402, -.1], [.382, .0], [.412, .11], [.412, .19], [.43, .252], [.402, .3], [.41, .342], [.39, .42], [.275, .488], [.13, .462], [.02, .395], [-.06, .22], [-.04, -.02], [.08, -.4]], ...BACK],
  eyeN: [[-.175, .035, .186, .178, 0], [.042, .035, .18, .18, 0], [.285, .038, .112, .176, 1], ...P_EYE], eyeF: [[.175, .035, .186, .178, 0], [.334, .03, .138, .175, 0], [.42, .04, .03, .1, 0], ...P_EYE],
  nose: [[[-.02, .05], [-.024, .11], [-.046, .15], [-.034, .184], [0, .196], [.034, .184], [.046, .15], [.024, .11], [.02, .05]], [[.21, .04], [.215, .11], [.2, .15], [.212, .184], [.27, .2], [.334, .182], [.348, .144], [.305, .09], [.265, .03]], [[.37, .04], [.366, .1], [.352, .15], [.368, .188], [.424, .196], [.466, .174], [.474, .142], [.44, .09], [.414, .02]], ...P_NOSE],
  nw: [[0, 0, .15, .8, .8, .8, .15, 0, 0], [0, 0, .2, .75, .9, 1, .95, .6, 0], [0, 0, .3, .7, 1, 1, 1, 1, .8]],
  mouth: [[0, .33, .084, .084], [.24, .33, .084, .056], [.39, .306, .084, .012], [.4, .3, .03, .01], [.35, .3, .02, .01]], ear: [[-.425, .1, 1.05], [-.285, .115, 1.14], [-.055, .105, 1.12], [.18, .11, 1.05], [.44, .1, .95]], earF: [[.425, .1, 1.05], [.44, .1, .6], [.3, .1, .4], [-.32, .1, .7], [-.44, .1, .95]], earR: .095,
  browY: -.135, brow: { o: [-.1, .022], m: [-.02, -.012], i: [.08, .004], w: .026 }, irisR: .069, lash: .027, blushAt: [[-.245, .185, .075], [-.03, .19, .078], [.25, .185, .066]],
  neck: [[0, .42], [-.02, .42], [-.06, .38], [-.03, .38], [0, .38]],
  hair: { rx: .435, rz: .485, zc: -.03, yc: -.06, ry: .47, hem: [[0, -.185], [26, -.175], [44, -.13], [58, -.05], [72, .05], [90, .0], [116, .08], [146, .17], [180, .16]], n: 13, tip: .026 },
  tufts: [[40, 60, 62, 62, .56, .07], [-150, 58, -128, 64, .565, .07], [8, 66, -20, 74, .55, .06]],
};

// ---------- expressions. open = upper lid, low = lower lid up, bi bo ba = brow inner / outer / arch up, kn = brows together, mo = mouth open, ms = smile, mw = width, mr = round, my = down, lau = laughing mouth hangs from its upper line, shut = lids closed,
// hap = they close in an upward bow, wk = one eye shut, press, bl = blush, sk = one brow and one mouth corner up, te = teeth, tr = the face trembles, ly lx = where the eyes rest ----------
export const B0 = { open: .94, low: 0, bi: 0, bo: 0, ba: 0, kn: 0, mo: 0, ms: .14, mw: .85, mr: 0, my: 0, lau: 0, shut: 0, hap: 0, wk: 0, press: 0, bl: .5, sk: 0, te: 0, tr: 0, lx: 0, ly: 0, iris: 1, tear: 0, cheek: 0 };
const XH = {
  calm: {}, tired: { open: .72, low: .1, bi: .028, bo: -.018, ms: -.12, mw: .8, ly: .12, bl: .3 }, amazed: { open: 1.24, low: -.05, bi: .022, bo: .02, ba: .026, mo: .07, mr: .55, mw: .76, ms: .2, iris: .96, bl: .6 },
  promise: { open: .92, low: .14, bi: .034, bo: -.006, ms: .62, mw: .94, bl: .7, cheek: .15 }, laugh: { shut: 1, hap: 1, low: .3, bi: .01, ba: .028, mo: .15, ms: .9, mw: 1.34, lau: 1, te: 1, bl: .9, cheek: .9 },
  easy: { open: .6, low: .18, bi: .004, ba: .01, ms: .42, mw: .92, sk: .7, lx: .72, ly: -.12, bl: .6, cheek: .2 }, listen: { open: 1.12, bi: .014, ba: .012, kn: .35, ms: -.12, mw: .74, mo: .012, lx: .6, ly: -.1, iris: .94 },
  afraid: { open: 1.18, low: -.05, bi: .048, bo: -.014, mo: .034, ms: -.35, mw: .82, iris: .84, bl: .2, tr: .4, te: .5 }, relief: { open: .5, low: .2, bi: .034, bo: -.012, ms: .28, mw: .72, mo: .032, mr: .8, bl: .55 },
  terror: { open: 1.44, low: -.18, bi: .06, bo: .008, ba: .018, mo: .165, ms: -.2, mw: .94, mr: .6, iris: .68, bl: .05, te: .8, tr: 1 }, horror: { open: 1.52, low: -.22, bi: .056, bo: .012, ba: .022, ms: -.28, mw: .8, press: .3, iris: .62, bl: 0, tr: .3 },
  search: { open: .88, low: .12, bi: .03, bo: -.004, kn: .8, ms: -.3, mw: .82, mo: .022, ly: .55, bl: .4, te: .5 }, dread: { open: 1.2, low: -.05, bi: .058, bo: -.014, ms: -.3, mw: .74, mo: .026, mr: .4, iris: .82, bl: .1 },
  hug: { shut: 1, low: .3, bi: .054, bo: -.022, kn: .3, ms: .45, mw: 1.0, bl: .8, cheek: .35, tear: .28 }, asleep: { shut: 1, bi: .004, bo: -.006, ms: .02, mw: .78, bl: .4 }, startled: { open: 1.34, low: -.12, bi: .046, bo: .004, ba: .016, mo: .062, mr: .5, ms: -.1, mw: .78, iris: .78, bl: .25 },
};
const XN = {
  calm: { ms: .3, bl: .7 }, joy: { open: 1.0, low: .16, bi: .01, ba: .022, mo: .1, ms: 1, mw: 1.3, lau: .95, te: 1, bl: .95, cheek: .6 }, call: { open: .94, low: .1, bi: .02, ba: .026, mo: .15, ms: .75, mw: 1.24, lau: .8, te: 1, bl: .95, cheek: .4 },
  wait: { open: 1.04, bi: .046, bo: -.014, ms: -.36, mw: .66, iris: 1.04, bl: .55 }, sleepy: { open: .4, low: .06, bi: .012, bo: -.006, mo: .024, mr: .5, ms: .05, mw: .62, wk: .4, bl: .85 }, laughSmall: { shut: 1, hap: 1, low: .3, ba: .022, mo: .075, ms: .95, mw: 1.1, lau: 1, te: 1, bl: 1, cheek: .8 },
};
export const CU_EXPR = { hunter: XH, nina: XN };
function expression(e, who) {
  const T = CU_EXPR[who], named = (n) => { if (!T[n]) throw new Error(`cu-heads: ${who} has no expr "${n}" (have ${Object.keys(T).join(", ")})`); return { ...B0, ...T[n] }; };
  const one = (q) => { if (q == null) return named("calm"); if (typeof q === "string") return named(q); if (q.from !== undefined) { const a = one(q.from), b = one(q.to), u = clamp(q.u ?? 0), o = {}; for (const z in B0) o[z] = lerp(a[z], b[z], u); return o; } return { ...named(q.name ?? "calm"), ...q }; };
  return one(e);
}
const colours = () => ({ f: M.skin, s: M.skinS, l: M.skinL, line: mix(M.skinS, INK, .45), hair: M.hair, hairS: M.hairS, hairL: M.hairL, hairD: mix(M.hairS, INK, .5), white: M.white, whiteS: mix(M.skinS, M.white, .45), iris: mix(M.beard, M.skinS, .4), lip: M.lip, blush: M.blush, tongue: mix(M.lip, M.blush, .55) });

// ---------- one short plait along any line of screen points: plump strands in turn, a yellow thread wound through, a tuft ----------
export function plait(P, W, seed = 1, o = {}) {
  const C = colours(), lw = o.lw ?? Math.max(2, W * .22), n = P.length - 1, L = P.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - P[i][0], p[1] - P[i][1]), 0), N = o.n ?? 5, uT = .74, at = (u) => { const p = along(P, u), a = along(P, u - .04), b = along(P, u + .04), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return { p, t: [(b[0] - a[0]) / l, (b[1] - a[1]) / l] }; }, st = uT / (N + .3), h = st * L; void n;
  const Q = (e, w, hh) => ([x, y]) => [e.p[0] - e.t[1] * x * w + e.t[0] * y * hh, e.p[1] + e.t[0] * x * w + e.t[1] * y * hh], e = at(uT), T = Q(e, W, (1 - uT) * L); let back = "", s = "", th = "";
  const D = curve([[-.42, -.05], [-.74, .28], [-.6, .7], [-.1, 1.05], [.05, .8], [.34, 1.0], [.72, .42], [.42, -.05]].map(T), [0, 3, 4, 5, 7]); back += `<path d="${D}" fill="${C.hair}" stroke="${INK}" stroke-width="${R1(lw * 2)}" stroke-linejoin="round"/>`; s += fillP(D, C.hair) + brush([[-.3, .1], [-.42, .4], [-.2, .75]].map(T), [.02, .3, .02].map((v) => v * W), C.hairL, .85);
  for (let j = N - 1; j >= 0; j--) { const u = (j + .5) * st, z = j % 2 ? 1 : -1, w = W * (1.06 - .2 * u), q = Q(at(u), w, h), d = curve([[-z * .72, -.9], [z * .2, -1.0], [z * .98, -.4], [z * 1.02, .3], [z * .56, 1.0], [-z * .1, 1.15], [-z * .62, .5]].map(q), [0, 5]); back += `<path d="${d}" fill="${INK}" stroke="${INK}" stroke-width="${R1(lw * 2)}" stroke-linejoin="round"/>`; s += `<path d="${d}" fill="${C.hair}" stroke="${INK}" stroke-width="${R1(lw * .9)}" stroke-linejoin="round"/>` + brush([[z * .05, -.62], [z * .62, -.25], [z * .6, .3]].map(q), [.03, .3, .03].map((v) => v * W), C.hairL, .9); if (j % 2 === (seed % 2)) th += brush([[-z * .7, -.5], [z * .1, .1], [z * .86, .62]].map(q), [.1, .2, .1].map((v) => v * W), M.thread); }
  const R = Q(e, W, W), band = curve([[-.62, -.34], [.62, -.34], [.66, .3], [-.66, .3]].map(R), true); return back + s + th + `<path d="${band}" fill="${M.thread}" stroke="${INK}" stroke-width="${R1(lw)}" stroke-linejoin="round"/>` + brush([[-.5, .14], [.5, .14]].map(R), [.16 * W, .16 * W], M.dressS);
}

function head(o, G) {
  const who = G.id, girl = who === "nina", k = o.k ?? 200, t = o.t ?? 0, seed = o.seed ?? 1, X = expression(o.expr, who), C = colours(), talk = clamp(o.talk ?? 0), wet = clamp(o.wet ?? 0), small = k < 120, mid = k < 270, lt = (typeof o.light === "number" ? o.light : 1) >= 0 ? 1 : -1, rim = o.rim ?? null;
  const yaw = ((((o.yaw ?? 0) + 540) % 360) + 360) % 360 - 180, s = yaw < 0 ? -1 : 1, a = Math.abs(yaw), pitch = clamp(o.pitch ?? 0, -30, 30), roll = (o.roll ?? 0) + (X.tr ? Math.sin(t * 43 + seed) * .35 * X.tr : 0), cr = Math.cos(roll * D2R), sr = Math.sin(roll * D2R), sp = Math.sin(pitch * D2R) * .85, front = Math.max(0, Math.cos(a * D2R)), cy = Math.cos(yaw * D2R), sy = Math.sin(yaw * D2R);
  const scr = (x, y) => [o.x + (x * cr - y * sr) * k, o.y + (x * sr + y * cr) * k], P = ([x, y], z = 0) => scr(x * s, y + sp * z), P3 = (Xx, Y, Z, tl = 0) => { const x = Xx * cy + Z * sy, z = -Xx * sy + Z * cy, p = scr(x, Y + (sp + tl) * z); p.push(z); return p; };
  const zf = (x, y) => .38 * Math.sqrt(Math.max(.05, 1 - (y / .75) ** 2)) * (.35 + .65 * front) + .04, Pf = (p) => P(p, zf(p[0], p[1])), K = (q) => keyed(G[q], a), lw = Math.max(2.4, .023 * k), li = Math.max(1.4, .0135 * k), at = {};
  const lag = o.past ? clamp((o.past(t - .1).x - o.past(t).x) / k * .8, -.12, .12) : 0, sway = Math.sin(t * 1.7 + seed) * .006;
  // ---- the skin: the jaw drops with the mouth ----
  const sk = K("skin").map((p) => [...p]), jaw = talk * .03 + X.mo * .34; for (const [i, w] of [[7, .15], [8, .5], [9, .95], [10, 1], [11, .8], [12, .3]]) sk[i][1] += jaw * w;
  const skz = [.36, .3, .16, .14, .13, .13, .14, .15, .16, .18, .22, .26, .2, .1, .02, .3], skP = sk.map((p, i) => P(p, skz[i] * (a > 100 ? .4 : 1))), skD = curve(skP, [0, 15]);
  let last = ""; const edge = (w) => `<use href="#${last}" fill="none" stroke="${INK}" stroke-width="${R1(w)}" stroke-linejoin="round"/>`;
  const shaded = (d, f, sh, w = .055, inner = "") => { const id = last = uid("s"), e = Math.abs(w); return `<defs><path id="${id}" d="${d}"/></defs><clipPath id="${id}c"><use href="#${id}"/></clipPath><use href="#${id}" fill="${sh}"/><g clip-path="url(#${id}c)">${rim ? `<use href="#${id}" fill="${rim}"/><use href="#${id}" x="${R1(.022 * k * lt)}" y="${R1(-.006 * k)}" fill="${sh}"/>` : ""}<use href="#${id}" x="${R1(e * k * lt)}" y="${R1(-e * .45 * k)}" fill="${f}"/>${inner}</g>`; };   // a flat shape with one hard shadow on the side away from the lamp
  // ---- ears ----
  const ear = (key, far) => {
    const [ex, ey, es] = K(key); if (far && a > 24 && a < 140) return ""; const r = G.earR * es, d = far ? 1 : -1, q = a > 100 ? -d : d, Q = ([x, y]) => P([ex + q * x * r * .8, ey + y * r], -.05); if (!far) at.ear = P([ex, ey], -.05);
    const D = curve([[-.55, -.55], [.0, -1.02], [.62, -.92], [1, -.3], [.82, .42], [.32, .98], [-.3, .92], [-.6, .4]].map(Q)); const eF = o.shade ? mix(C.f, DARK(), .84 * o.shade) : C.f; return shaded(D, eF, mix(eF, C.s, o.shade ? .3 : .7), .03, fillP(curve([[-.5, -.4], [.1, -.68], [.6, -.5], [.62, .1], [.2, .5], [-.4, .6]].map(Q)), C.s, .55)) + edge(lw * .85) + (small ? "" : brush([[.55, -.5], [.1, -.62], [-.18, -.2], [.12, .06], [-.05, .42]].map(Q), [.2, .9, 1, .8, .1].map((v) => v * li), C.line, .85));
  };
  const ears = ear("earF", true) + ear("ear", false);
  // ---- hair on the skull, in true 3-D so nothing jumps in a turn ----
  const h = G.hair, hatOn = !girl && o.hat !== false, S3 = (lon, lat, r) => { const c = Math.cos(lat * D2R) * r; return [c * Math.sin(lon * D2R), -.035 - r * Math.sin(lat * D2R), -.02 + c * Math.cos(lon * D2R)]; };
  const tR = Math.atan2(h.rx * cy, h.rz * sy) / D2R, hem = (th) => { const f = Math.abs(((th + 540) % 360) - 180); let i = 0; while (i < h.hem.length - 2 && f > h.hem[i + 1][0]) i++; const [x0, y0] = h.hem[i], [x1, y1] = h.hem[i + 1], u = clamp((f - x0) / (x1 - x0)); return lerp(y0, y1, u * u * (3 - 2 * u)) + (f < 60 ? wet * .02 : 0); };
  const at3 = (th, y, out = 0) => { const c = (y < h.yc ? Math.sqrt(Math.max(0, 1 - ((h.yc - y) / h.ry) ** 2)) : 1 - .16 * ((y - h.yc) / .4) ** 2) + out, q = th * D2R, sw = y > 0 ? (lag + sway) * (y / .25) : 0; return P3(h.rx * c * Math.sin(q) + sw * cy, y, h.zc + h.rz * c * Math.cos(q)); };
  const up = h.yc - h.ry, side = (th) => { const y1 = hem(th); return Array.from({ length: 7 }, (_, i) => at3(th, lerp(y1, up, Math.sin(i / 7 * Math.PI / 2)))); }, R = side(tR), Lf = side(tR - 180).reverse(), top = at3(0, up), hl = [], cor = [];
  const st = 360 / (h.n * 2), j0 = Math.floor((tR - 180) / st) + 1, j1 = Math.ceil(tR / st) - 1; for (let j = j0; j <= j1; j++) { const th = j * st, od = ((j % 2) + 2) % 2, ed = Math.min(1, Math.min(th - (tR - 180), tR - th) / st), v = hash(Math.abs(((j + h.n) % (2 * h.n) + 2 * h.n) % (2 * h.n) - h.n) * 3.7) - .5; hl.push(at3(th + (od ? 5 * v + (girl ? 0 : 6 * ed) : 0), hem(th) + ed * (od ? h.tip * (1 + v) : -h.tip * .9), od ? .015 : 0)); cor.push(hl.length - 1); }
  const pts = [...hl, ...R, top, ...Lf], capD = curve(pts, cor.concat([hl.length, pts.length - 1])); at.crown = top;
  const strand = (th, u0, u1, w, col, op) => { const y0 = hem(th), bend = girl ? 0 : 22 * (.6 + .5 * Math.sin(th * .11)), L = [0, .25, .5, .75, 1].map((u) => at3(th - bend * u, lerp(lerp(y0, up + .012, u0), lerp(y0, up + .012, u1), 1 - u), .004)); return Math.min(...L.map((q) => q[2])) < .03 ? "" : brush(L, [.15, .8, 1, .8, .1].map((v) => v * w * k), col, op); };
  let ins = fillP(curve(Array.from({ length: 9 }, (_, i) => at3(lerp(tR - 180, tR, i / 8), lerp(hem(lerp(tR - 180, tR, i / 8)) - .1, -.2, .35))).concat(Array.from({ length: 9 }, (_, i) => at3(lerp(tR, tR - 180, i / 8), hem(lerp(tR, tR - 180, i / 8)) + .06))), [0, 8, 9, 17]), C.hairS, .5);
  const m = mid ? 9 : 18; for (let j = 0; j < m; j++) { const th = j * 360 / m + 7 * hash(j * 2.3), z = hash(j * 5.1); if (j % 2) ins += strand(th, .02 + .2 * z, .62 + .34 * hash(j * 1.7), .012, C.hairD, .8); if (j % 3 !== 1) ins += strand(th + 8, (hatOn ? .04 : .26) + .15 * z, (hatOn ? .4 : .74) + .1 * z, .024 * (1 + .6 * wet), C.hairL, .85 + .15 * wet); }
  if (girl) for (const [l0, y0, y1] of [[0, hem(0) - .08, up], [180, up, .16]]) { const L = Array.from({ length: 9 }, (_, i) => at3(l0 === 0 ? 3 : 177, lerp(y0, y1, l0 ? 1 - Math.cos(i / 8 * Math.PI / 2) : Math.sin(i / 8 * Math.PI / 2)), .004)).filter((p) => p[2] > -.02); if (L.length > 2) ins += brush(L, L.map((_, i) => (i === 0 || i === L.length - 1 ? .004 : .015) * k), mix(C.f, C.s, .5)); }   // the parting
  if (!girl && !hatOn) { const L = Array.from({ length: 9 }, (_, i) => { const th = lerp(tR - 178, tR - 2, i / 8); return at3(th, -.235, .006); }); ins += brush(L, L.map((_, i) => (i % 8 ? .02 : .004) * k), C.hairS, .7); }   // where the hat sat all day
  const cap = shaded(capD, C.hair, mix(C.hair, C.hairS, .85), .05, ins) + line(curve([R[2], R[1], R[0], ...hl.slice().reverse(), Lf[Lf.length - 1], Lf[Lf.length - 2], Lf[Lf.length - 3]], cor.map((i) => hl.length - 1 - i + 3).concat([2, hl.length + 3]), false), lw * .95);
  const leaf = (A, B, W, bow) => { const dx = B[0] - A[0], dy = B[1] - A[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, q = [lerp(A[0], B[0], .52) + nx * bow * l, lerp(A[1], B[1], .52) + ny * bow * l]; return curve([[A[0] + nx * W, A[1] + ny * W], [q[0] + nx * W * .75, q[1] + ny * W * .75], B, [q[0] - nx * W * .6, q[1] - ny * W * .6], [A[0] - nx * W, A[1] - ny * W]], [0, 2, 4]); };
  let bd = "", bh = ""; if (!hatOn) G.tufts.forEach(([l0, b0, l1, b1, r1, w], i) => { const A = P3(...S3(l0, b0, .36)), B = P3(...S3(l1 + (lag + sway) * 60, b1 - 6 * wet, r1)); if (B[2] < -.34) return; bd += leaf(A, B, w * k, i % 2 ? .16 : -.16); bh += brush([L2(A, B, .5), L2(A, B, .72), L2(A, B, .92)], [.003, .018, .003].map((v) => v * k), C.hairL, .7); });
  const hairB = `<path d="${bd}${capD}" fill="${C.hair}" stroke="${INK}" stroke-width="${R1(lw * 1.7)}" stroke-linejoin="round"/>` + (bd ? fillP(bd, C.hair) + (small ? "" : bh) : ""), hairF = cap;
  // wet: thin strands stick to the forehead and the temples
  let strands = ""; if (wet > .05 && a < 125) for (const [i, [l0, l1, ln]] of [[-34, -26, .16], [-12, -18, .11], [6, 14, .17], [30, 24, .12], [58, 62, .2], [-60, -66, .2]].entries()) { const y0 = hem(l0) - .03, L = [0, .35, .7, 1].map((u) => at3(lerp(l0, l1, u) + 4 * Math.sin(u * 5 + i), y0 + ln * u * wet * (girl ? .8 : 1), -.012 - .05 * u)); if (L[0][2] > .06 && L[3][2] > .03) strands += brush(L, [.05, .046, .03, .003].map((v) => v * k + lw * (v > .01 ? .9 : .2)), INK) + brush(L, [.05, .046, .03, .001].map((v) => v * k), C.hair) + brush(L.map(([x, y]) => [x - .008 * k, y]), [.004, .013, .009, .001].map((v) => v * k), C.hairL, .9); }
  // ---- the straw hat: worn, bent, a piece of the brim broken out over his left temple ----
  let hatB = "", hatF = "", brimSh = "", headClip = "";
  if (hatOn) {
    const hb = typeof o.hat === "number" ? clamp(o.hat) : 0, tl = .13 - .2 * hb, Y0 = -.338 - .042 * hb, u0 = sp + tl, NR = 48, polyD = (L) => { let x = 0, y = 0; return "M" + L.map((p, i) => { const A = R1(p[0] - x), B = R1(p[1] - y); x = R1(x + A); y = R1(y + B); return `${A} ${B}${i ? "" : "l"}`; }).join(" ") + "z"; };
    const gap = (d) => (d > 38 && d < 74 ? [.86, .75, .84, .72, .8][Math.floor((d - 38) / 7.3)] ?? 1 : d > 196 && d < 212 ? .9 : 1), wave = (th) => -.05 * Math.sin(th) ** 2 + .004 * Math.cos(th) + .014 * Math.sin(th * 3 + 1) + .012 * Math.sin(th * 5);
    const ring = (rx, rz, Y, w = 0, brk = 0) => Array.from({ length: NR }, (_, i) => { const th = i / NR * Math.PI * 2, g = brk ? lerp(1, gap(i / NR * 360), brk) : 1; return P3(rx * g * Math.sin(th), Y + w * wave(th), -.02 + rz * g * Math.cos(th), tl); });
    const outer = ring(.77, .79, Y0, 1, 1), cont = ring(.425, .485, Y0 - .015), hull = (R2) => { const A = R2.flat().map((p) => [p[0], p[1]]).sort((p, q) => p[0] - q[0] || p[1] - q[1]), hh = (L) => { const u = []; for (const p of L) { while (u.length > 1 && (u.at(-1)[0] - u.at(-2)[0]) * (p[1] - u.at(-2)[1]) - (u.at(-1)[1] - u.at(-2)[1]) * (p[0] - u.at(-2)[0]) <= 0) u.pop(); u.push(p); } u.pop(); return u; }; return [...hh(A), ...hh(A.slice().reverse())]; };
    const RR = [[.41, .47, 0], [.408, .468, -.08], [.378, .434, -.165], [.332, .384, -.24], [.25, .29, -.288], [.115, .135, -.296]], RS = Array.from({ length: 11 }, (_, i) => { const u = i / 10 * (RR.length - 1), j = Math.min(RR.length - 2, Math.floor(u)), f = u - j, g = (q) => RR[clamp(q, 0, RR.length - 1)]; return [0, 1, 2].map((q) => { const [A, B, c, d] = [g(j - 1), g(j), g(j + 1), g(j + 2)].map((v) => v[q]); return .5 * (2 * B + (c - A) * f + (2 * A - 5 * B + 4 * c - d) * f * f + (3 * B - A - 3 * c + d) * f ** 3); }); }).map(([x, z, y]) => ring(x, z, Y0 - .015 + y)), crownD = polyD(hull(RS));
    const vis = (L) => { const i0 = L.reduce((b, p, i) => (p[0] < L[b][0] ? i : b), 0), q = []; for (let i = 0; i < NR; i++) { const p = L[(i0 + i) % NR]; if (p[2] > -.03) q.push(p); } return q.sort((p, r) => p[0] - r[0]); }, strip = (y0, y1) => polyD([...vis(ring(.415, .475, y0)), ...vis(ring(.413, .473, y1)).reverse()]);
    const s2 = mix(M.straw, M.strawS, .85), rows = (y, w, c, op) => { const V = vis(ring(.41 - .055 * (Math.max(0, -.07 - y) / .15) ** 1.4, .47 - .055 * (Math.max(0, -.07 - y) / .15) ** 1.4, Y0 + y)).filter((_, i) => i % (mid ? 4 : 2) === 0); return brush(V, V.map((_, i) => (i && i < V.length - 1 ? w : w * .2) * k), c, op); };
    const patch = (lon, y, n = 4) => { let q = ""; for (let i = 0; i < n; i++) { const A = (d, yy) => { const th = (lon + d) * D2R; return P3(.385 * Math.sin(th), Y0 + yy, -.02 + .44 * Math.cos(th), tl); }, p1 = A(i * 6 - 9, y - .05), p2 = A(i * 6 - 5, y + .05), p3 = A(-11, y - .036 + i * .025), p4 = A(13, y - .042 + i * .025); if (p1[2] > .08 && p2[2] > .08) q += brush([p1, p2], [li * .9, li * .6], M.strawD, .75) + brush([p3, p4], [li * .7, li * .9], M.strawD, .75); } return q; };
    const dent = [[.2, .012], [.08, .05], [-.06, .045], [-.2, .0]].map(([x, y]) => scr(x + .08 * sy, Y0 - .295 + y - u0 * .1)), bandD = strip(Y0 + .005, Y0 - .085);
    const crown = shaded(crownD, M.straw, s2, .06, (small ? "" : rows(-.13, .007, M.strawS, .8) + rows(-.175, .006, M.strawS, .7) + rows(-.22, .006, M.strawS, .7) + (mid ? patch(40, -.18, 3) + patch(150, -.17, 3) : patch(-32, -.17) + patch(40, -.19, 3) + patch(150, -.17) + patch(-140, -.19, 3))) + brush(dent, [.004, .03, .036, .004].map((v) => v * k), M.strawS) + brush(dent.map(([x, y]) => [x, y + .03 * k]), [.002, .011, .013, .002].map((v) => v * k), M.strawL, .8) + [0, 1, 2, 3].map((i) => { const x = lt * (.33 - .055 * i), y = Y0 - .15 - .045 * i; return brush([scr(x, y + .05), scr(x + lt * .012, y), scr(x - lt * .004, y - .05)], [.002, .012, .002].map((v) => v * k), M.strawL, .8); }).join("") + fillP(bandD, M.strap) + rows(-.075, .009, mix(M.strap, M.strawL, .35), .9)) + edge(lw * 1.02);
    const cr2 = []; outer.forEach((_, i) => { const d = i / NR * 360; if ((d > 34 && d < 78) || (d > 192 && d < 216)) cr2.push(i); }); const oD = curve(outer, cr2), below = u0 < 0;
    const inner = below || small ? "" : (mid ? [.68, .57] : [.7, .62, .54]).map((r, j) => { const q = ring(r, r * 1.03 + .01, Y0 - .008, r / .77).filter((_, i) => !mid || i % 3 === 0); return `<path d="${curve(q)}" fill="none" stroke="${M.strawS}" stroke-width="${R1((j ? .007 : .009) * k)}" opacity=".75"/>`; }).join("") + Array.from({ length: mid ? 13 : 26 }, (_, i) => { const th = (i * (mid ? 27.7 : 13.85) + 6 * hash(i * 3.1)) * D2R, r0 = .5 + .1 * hash(i * 1.3), r1 = r0 + .1 + .08 * hash(i * 2.9), q = (r) => P3(r * Math.sin(th), Y0 + wave(th) * r / .77, -.02 + r * 1.03 * Math.cos(th), tl); return brush([q(r0), q((r0 + r1) / 2), q(r1)], [li * .3, li * .8, li * .2], i % 3 ? M.strawS : M.strawL, .85); }).join("");
    // stalks that stick out: at the break and here and there round the edge
    const stalk = [[44, .16, 6], [51, .22, -10], [58, .15, 12], [66, .2, -6], [73, .13, 8], [20, .06, 30], [118, .07, -24], [168, .06, 20], [204, .12, 12], [250, .07, -22], [322, .06, 26], [286, .05, 30]].map(([d, l, tw]) => { const th = d * D2R, t2 = (d + tw) * D2R, r = .77 * gap(d) - .02, A = P3(r * Math.sin(th), Y0 + wave(th), -.02 + r * 1.02 * Math.cos(th), tl), B = P3(r * Math.sin(th) + l * Math.sin(t2), Y0 + wave(th) + .02, -.02 + r * 1.02 * Math.cos(th) + l * Math.cos(t2), tl); return [A, B]; }), sInk = stalk.map(([A, B]) => brush([A, B], [.018 * k + lw, .008 * k + lw * .9], INK)).join(""), sFill = stalk.map(([A, B], i) => brush([A, B], [.018 * k, .008 * k], i % 2 ? M.straw : M.strawL)).join("");
    const brim = sInk + shaded(oD, below ? M.strawS : M.straw, below ? mix(M.strawS, M.strawD, .5) : s2, .035, below ? "" : inner + fillP(curve(cont.map(([x, y]) => [x - .03 * lt * k, y + .03 * k])), M.strawS, .85)) + edge(lw) + sFill;
    const fr = outer.filter((p) => p[2] > -.05).sort((p, q) => p[0] - q[0]), w = [scr(-1, -1.1), scr(1, -1.1)]; brimSh = below ? "" : curve([...fr.filter((_, i) => i % 3 === 0).map((p) => [p[0], p[1] + .055 * k]), w[1], w[0]], [0]);
    if (below) { hatB = crown + brim; const ca = cont.filter((p) => p[2] > -.02).sort((p, q) => p[0] - q[0]); headClip = polyD([...ca, scr(1.4, Y0), scr(1.4, 3), scr(-1.4, 3), scr(-1.4, Y0)]); brimSh = curve([...ca.filter((_, i) => i % 3 === 0).map((p) => [p[0], p[1] + .05 * k]), w[1], w[0]], [0]); } else hatF = brim + crown;
    at.top = scr(0, Y0 - .36);
  }
  // ---- the face ----
  let f = ""; const eyeAt = {}, op = 1 - sm(52, 80, a);
  if (a < 146) {
    let g0 = `<g transform="translate(${R1(-.02 * k * lt)} ${R1(.045 * k)})">${fillP(capD, C.s, .75)}</g>` + (brimSh ? fillP(brimSh, C.s, .82) : "");
    for (const [b, w] of [[-1, 1], [1, 1 - sm(20, 55, a)]]) { if (a > 112 || w < .05) continue; const [bx, by, br] = b < 0 ? keyed([...G.blushAt, [.38, .1, .06], [.38, .1, .05]], a) : keyed([[-G.blushAt[0][0], G.blushAt[0][1], G.blushAt[0][2]], [.43, G.blushAt[1][1], .05], [.5, .1, .03], [.5, .1, .02], [.5, .1, .02]], a), [px, py] = Pf([bx, by - .02 * X.cheek]); g0 += oval(px, py, br * k * (b > 0 ? .5 + .5 * front : 1), br * .8 * k, C.blush, X.bl * w * (girl ? .6 : .3)); }
    if (!small && a < 112) { const L = [2, 3, 4, 5].map((i) => { const j = lt * s > 0 ? i : [14, 14, 13, 13][i - 2], d = lt * s > 0 ? -.035 : .035; return P([sk[j][0] + d, lerp(sk[2][1], sk[5][1], (i - 2) / 3)], .12); }); g0 += brush(L, [.002, .015, .016, .002].map((v) => v * k), C.l, .8); }   // the light on the cheekbone
    if (!girl && a < 112) for (const [q, w] of [[-1, 1], [1, 1 - sm(25, 50, a)]]) { if (w < .05) continue; const c = q < 0 ? keyed([[-.255, .2], [-.075, .21], [.19, .2], [.3, .2], [.3, .2]], a) : keyed([[.255, .2], [.395, .2], [.43, .2], [.4, .2], [.4, .2]], a), d = (x, y) => Pf([c[0] + q * x, c[1] + y]); g0 += fillP(curve([d(.085, -.09), d(.02, -.03), d(-.07, .03), d(-.05, .08), d(.03, .07), d(.09, .0)], [0, 2]), C.s, .3 * w); }   // the hollow under the high cheekbone
    for (const [key, sd] of [["eyeN", -1], ["eyeF", 1]]) { const e = K(key); eyeAt[key] = Pf(e); if (key === "eyeN" ? a > 112 : a > 60) continue; const q = (u, v) => Pf([e[0] - sd * u * e[2], e[1] + v]); g0 += fillP(curve([q(.62, -.075), q(.5, .0), q(.56, .04), q(.8, .02), q(.78, -.08)], [0, 2]), C.s, girl ? .14 : .45) + (girl ? "" : fillP(curve([q(-.46, e[3] * .5), q(-.1, e[3] * .72), q(.4, e[3] * .56), q(.3, e[3] * .56 + .03), q(-.08, e[3] * .72 + .03), q(-.42, e[3] * .5 + .02)], [0, 2]), C.s, .26)); }
    const nb = K("nose"); if (a < 112) g0 += `<g transform="translate(${R1(-.03 * k * lt)} ${R1(.035 * k)})">${fillP(curve(nb.map(Pf)), C.s, .72)}</g>`;
    if (!girl && a < 112) {   // the short beard: one flat shape with a ragged upper edge, short strokes in it
      const B = tab(G.beard, a).map((p, i) => [p[0], p[1] + jaw * (i > 2 && i < 7 ? .1 : .2)]), E0 = [], c2 = [], NB = k < 300 ? 20 : 30; for (let i = 0; i <= NB; i++) { const u = i / NB, p = along(B, u); E0.push(Pf([p[0], p[1] + (i % 2 ? -.016 - .012 * hash(i * 1.7) : .008)])); c2.push(i); } const D = curve([...E0, P([1.1, .4]), P([1.1, 1]), P([-1.1, 1]), P([-1.1, .4])], c2.concat([NB + 1, NB + 2, NB + 3, NB + 4])); let hs = "";
      if (!small) for (let i = 0; i < (mid ? 26 : 46); i++) { const u = hash(i * 2.31), v = hash(i * 5.17), p = along(B, .03 + .94 * u), y = lerp(p[1] + .02, .5 + jaw, v), x = p[0] * (1 - .35 * v * (a < 60 ? 1 : .4)) + (a > 60 ? .06 * v : 0), q0 = Pf([x, y]), q1 = Pf([x + .008 * Math.sign(x - .1), y + .034]); hs += `M${R1(q0[0])} ${R1(q0[1])}L${R1(q1[0])} ${R1(q1[1])}`; }
      g0 += fillP(D, mix(mix(C.f, C.s, .75), M.beard, .5)) + (hs ? `<path d="${hs}" stroke="${mix(M.beard, INK, .35)}" stroke-width="${R1(li * .95)}" stroke-linecap="round" opacity=".8"/>` : "");
      const mo = K("mouth"), z = (g, y, w) => Pf([mo[0] + g * w * (g < 0 ? mo[2] : mo[3]), mo[1] + y]); g0 += fillP(curve([z(-1, .02, .6), z(1, .02, .6), z(1, .075 + jaw * .8, .42), z(-1, .075 + jaw * .8, .42)]), C.f, .75);   // bare skin under the lip
    }
    f = shaded(skD, C.f, mix(C.f, C.s, .82), .062, g0);
    const out = (op > .5 ? [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13] : [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]).map((i) => skP[i]); f += line(curve(out, [], false), lw) + (op <= .5 ? brush([skP[11], L2(skP[11], skP[12], .6), skP[12]], [lw, lw * .7, .4], INK) : "");
    if (a < 112) {
      const q = { Pf, k, C, li, lw, small, look: [clamp((o.look?.[0] ?? 0) * s * cr + (o.look?.[1] ?? 0) * sr * s + X.lx * (o.look ? 0 : 1), -1.15, 1.15), clamp((o.look?.[1] ?? 0) * cr - (o.look?.[0] ?? 0) * sr + X.ly * (o.look ? .4 : 1), -1.1, 1.1)], blink: Math.max(clamp(o.blink ?? 0), X.shut), s, lt, a, who }; let g = "", br = "";
      for (const [key, sd] of [["eyeN", -1], ["eyeF", 1]]) { if (key === "eyeF" && a > 60) continue; g += eye(K(key), sd, G, X, sd < 0 && X.wk ? { ...q, blink: Math.max(q.blink, X.wk) } : q); br += brow(K(key), sd, G, X, q); }
      g += wrinkles(X, q, K, a, who);
      const nz = nose(nb, keyed([...G.nw, G.nw[2], G.nw[2]], a), q, who), mt = mouth(K("mouth"), X, talk, q, who, G, t); at.nose = Pf(nb[4]); f += clip(skD, g + mt.svg) + nz + br;
      const tv = o.tear ?? X.tear; if (tv > 0 && tv < 1.001) for (const [key, sd] of [["eyeN", -1], ["eyeF", 1]]) if (key === "eyeN" || (o.tearSide === "both" && a < 50)) f += tearOf(K(key), sd, tv, Pf, k, C);
      if (wet > .05 && o.drips !== false) { let d = ""; for (const [i, [x, y0, y1, T]] of [[-.24, .0, .4, 1.7], [.2, .06, .42, 2.3], [-.06, .2, .3, 2.9], [.29, -.05, .3, 2.0]].entries()) { const u = ((t / T + hash(i * 3.3)) % 1 + 1) % 1, y = lerp(y0, y1, u * u), xx = a > 60 ? .2 + x * .5 : x + .12 * Math.sin(a * D2R), r = .02 * wet * Math.min(1, u * 8, (1 - u) * 8), c = (dx, dy) => Pf([xx + dx * r, y + dy * r]); if (r > .002) d += `<path d="${curve([c(0, -2.2), c(.8, -.2), c(.7, .8), c(0, 1.2), c(-.7, .8), c(-.8, -.2)], [0])}" fill="${E.drop}" stroke="${C.line}" stroke-width="${R1(li * .5)}" opacity=".95"/>`; } f += clip(skD, d); const u = ((t / 1.3) % 1 + 1) % 1, cx = skP[10], r = .021 * wet * k * Math.min(1, u * 3); f += u < .7 ? oval(cx[0], cx[1] + r * .7, r * .8, r * (1 + u * .5), E.drop) : oval(cx[0], cx[1] + r + ((u - .7) * 1.3) ** 2 * 6 * k, r * .7, r * 1.3, E.drop, 1 - (u - .7) * 3); }
    }
  }
  // the false father (film 2): his eyes lie in the black shadow of the brim, only two hard points are left.  shade 0..1; points: [x, y] looks; pts 0..1 their size
  if (o.shade > .01 && a < 112) { const edge2 = (dy, nb) => [[-2.4, .17], [-.62, .15], [-.34, .125], [-.15, .1], [0, .1 - nb], [.15, .1], [.34, .125], [.62, .15], [2.4, .17]].map(([x, y]) => Pf([x * .8 + .16 * Math.sin(a * D2R), y + dy])), band = (L) => curve([scr(-2.2, -1), scr(2.2, -1), ...L.slice().reverse()], [0, 1, 2, 10]); const h2 = clamp(o.shade); f += clip(skD, fillP(band(edge2(.2, .0)), mix(C.s, DARK(), .3), .26 * h2) + fillP(band(edge2(.115, .012)), mix(C.s, DARK(), .5), .5 * h2) + fillP(band(edge2(.05, .03)), mix(C.s, DARK(), .75), .7 * h2) + fillP(band(edge2(0, .05)), DARK(), .97 * h2));
    for (const key of ["eyeN", "eyeF"]) { if (!eyeAt[key] || (key === "eyeF" && a > 60)) continue; const [ex, ey] = eyeAt[key], [lx, ly] = o.points ?? [0, 0], q = clamp(o.pts ?? 1) * (1 - clamp(o.blink ?? 0)); if (q > .03) f += oval(ex + (lx * .045) * k, ey + (ly * .03 - .012) * k, .026 * k, .026 * k * q, E.glint); } }
  let br = ""; if (girl && o.braids !== false) for (const g of [-1, 1]) { const A = P3(g * .37, .2, -.12), sw = (o.swing ?? 0) + 3 * Math.sin(t * 1.9 + g + seed) + lag * 200, L = [0, .2, .4, .6, .8, 1].map((u) => [A[0] + (g * cy * .1 * Math.sin(u * 2.4) + Math.sin(sw * D2R) * .62 * u) * k, A[1] + .62 * u * k * Math.cos(sw * D2R)]); const q = plait(L, .095 * k, g > 0 ? 1 : 2, { lw: lw * .85 }); if (A[2] > -.3 || a > 112) br += q; }
  const [mx, my] = K("mouth"); Object.assign(at, { chin: skP[10], mouth: Pf([mx, my]), neckTop: P(K("neck"), -.02) }); at.top ??= at.crown; at.throat = P([K("neck")[0], .66], .0); at.nose ??= at.mouth; at.eyeL = (s > 0 ? eyeAt.eyeN : eyeAt.eyeF) ?? P([0, 0]); at.eyeR = (s > 0 ? eyeAt.eyeF : eyeAt.eyeN) ?? P([0, 0]);
  logHead({ owner: o.owner ?? who, head: [o.x, o.y], rot: roll, headH: k, headW: .95 * k, jaw: at.neckTop, neckTop: at.neckTop, neckBase: P([K("neck")[0], K("neck")[1] + .4], -.05), k: 1, view: a < 60 ? "front" : a < 110 ? "side" : "back", hidden: true });
  const body = a > 112 ? hairB + f + ears + hairF + strands : hairB + (girl ? ears + f + hairF : f + hairF + ears) + strands;
  if (o.layers) return { hatB, hatF, bare: headClip ? clip(headClip, body) : body, skin: skD, at };   // film 2: the hat stays whole while the face under it splits
  return { back: "", front: (a > 112 ? "" : br) + hatB + (headClip ? clip(headClip, body) : body) + hatF + (a > 112 ? br : ""), at };
}
// ---------- the eye ----------
function eye([cx, cy, w, h, pr], side, G, X, q) {
  const { Pf, k, C, li, small, who } = q, B = clamp(q.blink), tl = who === "nina" ? .016 : .01, up = h * .56 * X.open + h * .06, lo = h * .44 * (1 - X.low), c = (u, v) => [cx + side * u * w, cy + v], base = (u) => -tl * u;
  const U = [[-.5 + .06 * pr, 0], [-.36, -.62 - pr * .25], [-.1, -.98], [.16, -.95], [.36, -.55], [.5, 0]], L = [[.5, 0], [.3, .62], [.02, .98], [-.28, .82 + pr * .1], [-.5 + .06 * pr, 0]], ha = X.hap, dip = Math.max(h, .1);
  const close = (u) => base(u) + lerp(dip * .26, -dip * .4, ha) * (1 - 4 * u * u) + ha * dip * .2, Up = U.map(([u, v]) => c(u, lerp(base(u) + v * up, close(u), B))), Lo = L.map(([u, v]) => c(u, lerp(base(u) + v * lo, close(u), B * (ha ? 1 : .85)))); let s = "";
  if (B < .97) {
    const D = curve(Up.concat(Lo.slice(1, -1)).map(Pf), [0, 5]); let i0 = fillP(D, C.white) + fillP(curve(Up.concat(U.slice().reverse().map(([u, v]) => c(u, base(u) + v * up * .6))).map(Pf), [0, 5, 6, 11]), C.whiteS, .7);
    const ir = G.irisR * X.iris * (who === "nina" ? 1 : 1.05), ix = cx + q.look[0] * (w * .5 - ir * .55) * .92 + (pr > .5 ? .012 : 0), iy = cy - h * .06 + q.look[1] * h * .3, sq = lerp(1, .58, pr), [x, y] = Pf([ix, iy]);
    i0 += oval(x, y, ir * k * sq, ir * 1.04 * k, INK) + oval(x, y + ir * .05 * k, ir * .8 * k * sq, ir * .82 * k, C.iris) + oval(x, y, ir * .46 * k * sq, ir * .48 * k, DARK()) + oval(x + ir * .34 * k * q.lt * sq, y - ir * .38 * k, .3 * ir * k * sq, .3 * ir * k, E.glint) + (small ? "" : oval(x - ir * .4 * k * q.lt * sq, y + ir * .4 * k, .15 * ir * k, .15 * ir * k, E.glint, .7)); s += clip(D, i0);
  }
  if (!small) s += brush(Lo.map(Pf), [.3, .7, .8, .6, .3].map((v) => v * li * (B > .9 ? .15 : 1)), C.line);
  const W = G.lash * k * (1 + .35 * B), e5 = Up[5], wing = who === "nina" ? .57 : .56; s += brush([...Up.slice(0, 5), [e5[0], e5[1] - .003], c(wing, e5[1] - cy - .002 + .01 * B)].map(Pf), [.12, .65, .95, 1, .95, .65, .08].map((v) => v * W), INK);
  if (!small && B < .6 && who !== "nina") s += brush(U.slice(1, 5).map(([u, v]) => Pf(c(u, base(u) + v * up - .02))), [.1, .8, .8, .1].map((v) => v * li * .8), C.line, .8);   // the fold over the lid
  return s;
}
function brow([cx, cy, w], side, G, X, q) {
  const { Pf, k, C, who } = q, b = G.brow, f = w / G.eyeN[0][2], up = X.open > 1 ? (X.open - 1) * .07 : 0, sk = X.sk * (side < 0 ? .022 : -.006) + X.cheek * .004, p = ([x, y], l, kn = 0) => Pf([cx - side * (x + kn * .022 * X.kn) * f, cy + G.browY + y - l - sk - up + (X.shut - X.hap * X.shut) * .012]);
  const e = who === "nina" ? 1.3 : 1.15, o = p(b.o, X.bo * e), m = p(b.m, X.ba + (X.bi + X.bo) * .4), i = p(b.i, X.bi * e, 1), om = p([(b.o[0] + b.m[0]) / 2, (b.o[1] + b.m[1]) / 2 - .01], X.bo * .75 + X.ba * .7), mi = p([(b.m[0] + b.i[0]) / 2, (b.m[1] + b.i[1]) / 2 - .004], X.bi * .75 + X.ba * .6, .5);
  return brush([o, om, m, mi, i], [.12, .75, 1, .95, .55].map((v) => v * b.w * k), C.hairD);
}
// lines of life: only where the face really folds
function wrinkles(X, q, K, a, who) {
  if (q.small || who === "nina") return ""; const { Pf, C, li } = q, l = (P, w, op = .8) => brush(P.map(Pf), (P.length === 3 ? [.1, 1, .1] : [.1, 1, .8, .1]).map((v) => v * li * w), C.line, op); let s = "";
  const mx = keyed([0, .21, .36, .36, .36], a), fr = clamp((X.bi + X.ba * .5 - .012) * 24), w = lerp(1, .5, sm(20, 80, a)); if (fr > .15) s += l([[mx - .1 * w, -.178], [mx - .03 * w, -.192], [mx + .04 * w, -.19], [mx + .1 * w, -.176]], .9 * fr);
  if (X.kn > .1) for (const g of [-1, 1]) s += l([[mx + g * .022, -.155], [mx + g * .018, -.12], [mx + g * .026, -.085]], X.kn);
  for (const [key, side] of [["eyeN", -1], ["eyeF", 1]]) { if (key === "eyeF" && a > 45) continue; const [cx, cy, wd] = K(key), c = clamp(X.cheek + X.low * .5); if (c > .12) for (const [y0, dy, z] of [[-.01, -.026, .28], [.014, .006, .32]]) s += l([[cx + side * wd * .62, cy + y0], [cx + side * wd * (.62 + z * .5), cy + y0 + dy * .45], [cx + side * wd * (.62 + z), cy + y0 + dy]], .85 * c); }
  const m = K("mouth"), n = K("nose"); for (const g of [-1, 1]) { if (g > 0 && a > 38) continue; const wn = g < 0 ? m[2] : m[3], x0 = (g < 0 ? n[2][0] : n[6][0]) + g * .02; s += l([[x0, .15], [m[0] + g * wn * (1.2 + .35 * X.cheek), .205], [m[0] + g * wn * (1.42 + .4 * X.cheek), .265]], .55 + .5 * X.cheek); }
  return s;
}
function nose(p, wd, q, who) {
  const { Pf, k, C, lw, small, lt, a } = q, P = p.map(Pf), D = curve(P, [0, 8]), id = uid("n"), red = who === "nina" ? .1 : .16, c = mix(C.f, C.blush, red), [tx, ty] = L2(P[4], L2(P[2], P[6], .5), .62), r = Math.hypot(P[6][0] - P[2][0], P[6][1] - P[2][1]) / 2; let s = `<clipPath id="${id}"><path d="${D}"/></clipPath><g clip-path="url(#${id})">`;
  if (who === "nina") s += fillP(D, C.f, sm(18, 45, a)) + fillP(curve([L2(P[2], P[3], .5), P[3], P[4], P[5], L2(P[6], P[5], .5), L2(P[4], [tx, ty], .45)], [0, 4]), mix(C.s, C.blush, .3), .7); else s += fillP(D, C.f) + fillP(curve([P[1], P[2], P[3], P[4], P[5], P[6], P[7], L2(P[7], P[1], .5)].map((v, i) => (i === 7 ? v : v))), c, .95) + fillP(curve([L2(P[2], P[3], .2), P[3], P[4], P[5], L2(P[6], P[5], .2), [P[5][0], P[5][1] - .018 * k], [tx + lt * .02 * k, P[4][1] - .035 * k], [P[3][0], P[3][1] - .02 * k]], [0, 4]), mix(C.s, C.blush, .25), .85);
  s += `</g>`; if (!small || who === "master") s += oval(tx + lt * r * .3, ty - r * (who === "master" ? .28 : .2), r * .3, r * (who === "master" ? .2 : .34), C.l, who === "nina" ? .7 : .95);
  const N = 8 * 3, L = Array.from({ length: N + 1 }, (_, i) => along(P, i / N)), W = Array.from({ length: N + 1 }, (_, i) => { const x = i / N * 8, j = Math.min(7, Math.floor(x)); return lerp(wd[j], wd[j + 1], x - j) * lw * (who === "nina" ? .8 : .95); }); return s + brush(L, W, who === "nina" ? mix(C.line, INK, .4) : mix(C.line, INK, .8));
}
function mouth([cx, cy, wn, wf], X, talk, q, who, G, t) {
  const { Pf, k, C, li, lw, a, small } = q, prof = sm(58, 85, a), mo = X.mo * (1 - .3 * talk * (X.lau ? 1 : .4)) + talk * .075, wide = X.mw * (1 - talk * .1), N = 11, up = [], lo = [], share = lerp(.42 + .1 * X.mr, .06, X.lau), bow = X.ms * .04 * (1 - .35 * prof), W = (u) => (u < 0 ? wn : wf) * wide * (1 - X.mr * .28 * clamp(mo * 12)), y0 = cy + X.my - (X.lau * .03);
  for (let i = 0; i < N; i++) { const u = i / (N - 1) * 2 - 1, x = cx + u * W(u), b = y0 + bow * (1 - 2 * u * u) - X.sk * .016 * (u < 0 ? -u : -u * .4), f = Math.max(0, 1 - Math.abs(u) ** lerp(2, 2.8, X.lau)) ** .55; up.push([x, b - f * mo * share]); lo.push([x - prof * mo * .22 * f, b + f * mo * (1 - share) * (1 + .12 * X.lau)]); }
  const adult = who !== "nina", lipC = mix(C.lip, C.f, adult ? .48 : .55), mid = (N - 1) / 2; let s = "";
  if (mo > .004) {
    const D = curve([...up, ...lo.slice(1, -1).reverse()].map(Pf), X.mr > .55 ? [] : [0, N - 1]), th = Math.min(.042, mo * .32) * clamp(X.te), ty = Math.max(...lo.map((p) => p[1]));
    if (mo > .016) { const w = who === "master" ? .034 : .022; s += fillP(curve([...lo.slice(1, -1).map(([x, y], i) => [x, y - .006]), ...lo.slice(1, -1).reverse().map(([x, y], i) => [x, y + w * (1 - ((i - 4) / 5) ** 2)])].map(Pf), [0, 8, 9, 17]), lipC) + (who === "master" ? line(curve(lo.slice(1, -1).map(([x, y], i) => [x, y + w * (1 - ((i - 4) / 5) ** 2)]).map(Pf), [], false), li * .9) : ""); }
    let i0 = ""; if (mo > .02) { const [tx, tty] = Pf([cx + (wf - wn) * .25 * wide - prof * .03, ty - mo * .05]); i0 += oval(tx, tty, (wn + wf) * .4 * wide * k, mo * .36 * k, C.tongue) + (small ? "" : oval(tx, tty + mo * .08 * k, (wn + wf) * .22 * wide * k, mo * .16 * k, mix(C.tongue, C.l, .3), .6)); if (th > .003) i0 += fillP(curve([...up, ...up.slice().reverse().map(([x, y], i) => [x, y + th * (1 - .35 * ((i - mid) / mid) ** 2)])].map(Pf), [0, N - 1, N, 2 * N - 1]), C.white) + (small ? "" : line(curve(up.map(([x, y], i) => [x, y + th * (1 - .35 * ((i - mid) / mid) ** 2)]).map(Pf), [], false), li * .55, C.whiteS)); }
    s += fillP(D, DARK()) + clip(D, i0) + line(D, li * 1.25);
  } else {
    s += brush(up.map(Pf), [.15, .5, .8, .95, 1, 1, 1, .95, .8, .5, .15].map((v) => v * .017 * k * (1 + .25 * X.press)), mix(INK, C.lip, .15));
    if (!small && X.press > .1) { for (const g of [-1, 1]) { const e = g < 0 ? up[0] : up[N - 1]; s += brush([[e[0] + g * .012, e[1] - .03], [e[0] + g * .026, e[1]], [e[0] + g * .01, e[1] + .032]].map(Pf), [.1, 1.2, .1].map((v) => v * li * X.press), C.line); } if (who !== "master") s += fillP(curve([[-.6, .016], [0, .024], [.6, .016], [0, .06]].map(([u, d]) => Pf([cx + u * W(u), y0 + d]))), mix(C.s, C.lip, .2), .6 * X.press); }
    if (who === "master") s += fillP(curve([[-.62, .012], [0, .016], [.62, .012], [.4, .045], [0, .056], [-.4, .045]].map(([u, d]) => Pf([cx + u * W(u), y0 + bow * (1 - 2 * u * u) + d * (1 - .4 * X.press)])), [0, 2]), lipC) + line(curve([[-.62, .014], [-.4, .045], [0, .056], [.4, .045], [.62, .014]].map(([u, d]) => Pf([cx + u * W(u), y0 + bow * (1 - 2 * u * u) + d * (1 - .4 * X.press)])), [], false), li * .8);
    else if (!small) s += brush([[-.45, .04], [0, .05], [.45, .04]].map(([u, d]) => Pf([cx + u * W(u), y0 + d])), [.1, 1, .1].map((v) => v * .011 * k), C.s, .9);
  }
  return { svg: s, must: "" };
}
function tearOf([cx, cy, w, h], side, v, Pf, k, C) {
  const wl = Math.min(1, v / .3), y0 = cy + h * .42, x0 = cx + side * w * .08; if (v <= .3) { const p = Pf([x0, y0]), r = .02 * k * wl; return `<path d="M${R1(p[0] - r * 2.6)} ${R1(p[1] - r * .9)}Q${R1(p[0])} ${R1(p[1] + r * 1.7)} ${R1(p[0] + r * 2.6)} ${R1(p[1] - r * .9)}Q${R1(p[0])} ${R1(p[1] + r * .2)} ${R1(p[0] - r * 2.6)} ${R1(p[1] - r * .9)}Z" fill="${E.tear}" opacity=".95"/>`; }
  const u = (v - .3) / .7, y = lerp(y0 + .03, .42, u * u * .6 + u * .4), x = cx + side * w * (.08 + .14 * u), r = .026 * (u > .85 ? (1 - u) / .15 : 1), q = (dx, dy) => Pf([x + dx * r, y + dy * r]); return brush([Pf([x0, y0]), Pf([x - side * .004, (y + y0) / 2]), q(0, -1)], [.004, .01, .008].map((z) => z * k * (1 - u * .4)), E.tear, .6) + (r > .001 ? `<path d="${curve([q(0, -2.4), q(.75, -.4), q(.8, .6), q(0, 1.2), q(-.8, .6), q(-.75, -.4)], [0])}" fill="${E.tear}" stroke="${mix(C.s, INK, .3)}" stroke-width="${R1(.006 * k)}"/>` : "");
}
export const hunterHead = (o) => head(o, HUNTER);
export const ninaHead = (o) => head(o, NINA);
