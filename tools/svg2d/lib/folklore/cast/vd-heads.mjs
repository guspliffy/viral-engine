// He is already home (vardøger): THE FOUR HEADS. dadHead (~38: broad, short reddish-blond full beard, thick straight brows, a broad nose that was broken once), motherHead (~33: brown hair in a loose knot), astridHead (10: two short plaits, big honest eyes), nilsHead (5: white-blond mop, round cheeks). K1, 24 Dec 2026.
// ============================== USAGE ==============================
//   import { dadHead, motherHead, astridHead, nilsHead, VD_EXPR, blinkAt } from "./folklore/cast/vd-heads.mjs";      per frame VD.resetIds(); VD.mood(..) first
//   dadHead({ x, y, k, yaw, pitch, roll, expr, look, talk, blink, t, seed, light, rim, tear, snow, pale, slack, still, past }) -> { back, front, at }      draw: back, body, front
//   x, y = head centre (px), k = px per hh (crown to chin). yaw + = faces screen right, -90..90 and 130..180 from behind. pitch + = looks down (-26..26). roll + = tips clockwise, any angle (90 = lies on the side, shot 22).
//   expr: a name | { from, to, u } (a blend: ALWAYS use it for a change) | { name, ...fields of B0 }
//     all four: calm smile laugh joy stare afraid terror listen doubt plead cry brave relief understand shut        Dad also: blank (the man at the table) cannotSpeak (25: the mouth tries by itself, needs t) frozen (22)
//     understand looks up by itself; cry brings its tear; shut = the mouth is seen to be shut (3, 30)
//   talk 0..1 opens the mouth of every expression (beard and moustache go along); blink 0..1; look [x, y] SCREEN directions -1..1; tear 0..1: .3 = it wells, 1 = it has run down (tearSide: "both")
//   DAD   snow 0..1 = snow on hair and brows, frost and small icicles in beard and moustache (shoulders: the coat does it).   pale 0..1 cold skin (all four).   slack 0..1 (32) = the face lets go: one lid, one corner of the mouth, the cheeks.
//   still: true = nothing moves by itself: no sway of the hair, no trembling (the man at the table)
//   ASTRID plaits: false = without them (the body hangs them itself)
//   light: 1 | -1 = the light stands at screen right / left;   rim: a colour = a hard light edge on the side away from it;   past(t) -> { x, y, roll } = the head earlier (plaits, strands lag)
//   at = { crown, top, chin, mouth, eyeL, eyeR (screen left / right), nose, neckTop, ear, throat } screen px.        Weight: 12 to 24 KB
// ===================================================================
import * as VD from "../../legend-vd-look.mjs";
import { logHead } from "../../limbs.mjs";
const { M, E, INK, lerp, clamp, hash, mix, uid } = VD;
const D2R = Math.PI / 180, R1 = (v) => { const q = Math.round(v * 10) / 10; return Object.is(q, -0) ? 0 : q; };
export const sm = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); };
// ---------- the pen ----------
export function curve(pts, corners = [], closed = true) {   // Catmull-Rom with real corners, relative steps
  const N = pts.length, C = corners === true ? { has: () => true } : new Set(corners), at = (i) => pts[(i + N) % N]; let cx = R1(pts[0][0]), cy = R1(pts[0][1]), d = `M${cx} ${cy}`; const pr = (x, y) => { const f = (v) => String(R1(v)).replace(/^(-?)0\./, "$1."), a = f(x), b = f(y); return a + (b[0] === "-" ? b : " " + b); };
  const tan = (i, side) => { const z = at(i), open = !closed && (i === 0 || i === N - 1); if (C.has(i) || open) { const q = at(i + side); return [(q[0] - z[0]) * side, (q[1] - z[1]) * side]; } const a = at(i - 1), b = at(i + 1); return [(b[0] - a[0]) / 2, (b[1] - a[1]) / 2]; };
  for (let i = 0; i < (closed ? N : N - 1); i++) {
    const p = at(i), q = at(i + 1), j = (i + 1) % N, a = tan(i, 1), b = tan(j, -1), L = Math.hypot(q[0] - p[0], q[1] - p[1]), cap = (v) => { const l = Math.hypot(v[0], v[1]) || 1, s = Math.min(1, L * 1.25 / l) / 3; return [v[0] * s, v[1] * s]; }, A = cap(a), B = cap(b), ex = R1(q[0]), ey = R1(q[1]), c3 = pr(ex - cx, ey - cy), c2 = pr(q[0] - B[0] - cx, q[1] - B[1] - cy);
    d += `c${pr(p[0] + A[0] - cx, p[1] + A[1] - cy)}${c2[0] === "-" ? "" : " "}${c2}${c3[0] === "-" ? "" : " "}${c3}`; cx = ex; cy = ey;
  }
  return d + (closed ? "Z" : "");
}
const op1 = (o) => (o < 1 ? ` opacity="${Math.round(o * 100) / 100}"` : "");
export const fillP = (d, c, op = 1) => (op <= 0.01 || !d ? "" : `<path d="${d}" fill="${c}"${op1(op)}/>`);
export function brushD(pts, ws) {   // a line that swells and thins; a thin end is one point (half the weight)
  const N = pts.length, A = [], B = [], mx = Math.max(...ws), t0 = ws[0] < .35 * mx, t1 = ws[N - 1] < .35 * mx;
  for (let i = 0; i < N; i++) { if ((i === 0 && t0) || (i === N - 1 && t1)) { A.push(pts[i]); continue; } const a = pts[Math.max(0, i - 1)], b = pts[Math.min(N - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, w = Math.max(0.3, ws[i]) / 2; A.push([pts[i][0] - dy / l * w, pts[i][1] + dx / l * w]); B.push([pts[i][0] + dy / l * w, pts[i][1] - dx / l * w]); }
  const n = A.length, m = B.length; return curve(A.concat(B.reverse()), [0, n - 1, ...(t1 ? [] : [n]), ...(t0 ? [] : [n + m - 1])]);
}
export const brush = (pts, ws, col, op = 1) => fillP(brushD(pts, ws), col, op);
export const line = (d, w, c = INK) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${R1(w)}" stroke-linejoin="round" stroke-linecap="round"/>`;
const oval = (cx, cy, rx, ry, c, op = 1) => `<ellipse cx="${R1(cx)}" cy="${R1(cy)}" rx="${R1(rx)}" ry="${R1(ry)}" fill="${c}"${op1(op)}/>`;
const clip = (d, inner) => { if (!inner) return ""; const id = uid("h"); return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`; };
export const L2 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
export const along = (P, u) => { const n = P.length - 1, x = clamp(u) * n, i = Math.min(n - 1, Math.floor(x)), f = x - i, g = (j) => P[clamp(j, 0, n)], [a, b, c, d] = [g(i - 1), g(i), g(i + 1), g(i + 2)]; return [0, 1].map((q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * f + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * f * f + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * f ** 3)); };
export function blinkAt(t, seed = 1, S = 3.4) { const i = Math.floor(t / S); let v = 0; for (const j of [i - 1, i]) { const t0 = (j + 0.1 + 0.75 * hash(seed * 3.1 + j * 7.7)) * S; for (const q of hash(seed + j * 1.9) > 0.82 ? [0, 0.3] : [0]) { const u = (t - t0 - q) * 30; if (u > 0 && u < 8) v = Math.max(v, u < 3 ? sm(0, 3, u) : 1 - sm(3.6, 8, u)); } } return v; }
export const slowBlink = (t, S = 6) => { const u = (((t - 3.1) % S) + S) % S; return u > 0.62 ? 0 : u < 0.24 ? sm(0, 0.24, u) : 1 - sm(0.3, 0.62, u); };   // the man at the table: once in six seconds, and too slowly

// ---------- a plait: P = [x, y, front] px from the root to the tip, W = half its width px. Used by the head alone and by the body (people/vardoger.mjs)
export function plait(P, W, c, lw, o = {}) {
  const n = P.length - 1, at = (u) => { const p = along(P, u), a = along(P, u - .04), b = along(P, u + .04); return { x: p[0], y: p[1], an: Math.atan2(b[1] - a[1], b[0] - a[0]) }; }, front = (u) => P[Math.round(clamp(u) * n)][2] !== false, Len = P.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - P[i][0], p[1] - P[i][1]), 0), out = { back: "", front: "" }, put = (u, s) => { out[front(u) ? "front" : "back"] += s; }, T = (q, w, h) => (m, v) => [q.x + Math.cos(q.an) * v * h - Math.sin(q.an) * m * w, q.y + Math.sin(q.an) * v * h + Math.cos(q.an) * m * w];
  const uT = o.uT ?? .76, N = o.n ?? 6, st = uT / (N + .3), inked = (d, f) => `<path d="${d}" fill="${f}" stroke="${INK}" stroke-width="${R1(lw)}" stroke-linejoin="round"/>`;
  const Q = T(at(uT), W, (1 - uT) * Len * 1.12); put(uT + .1, inked(curve([Q(.4, 0), Q(.86, .3), Q(.8, .62), Q(.5, .8), Q(.42, .62), Q(.06, 1.04), Q(-.1, .74), Q(-.5, .92), Q(-.8, .56), Q(-.8, .26), Q(-.4, 0)], [0, 3, 4, 5, 6, 7, 10]), c.f) + brush([Q(-.5, .2), Q(-.58, .5), Q(-.45, .78)], [.05, .3, .04].map((v) => v * W), c.d, .9) + brush([Q(.3, .14), Q(.48, .42), Q(.42, .66)], [.04, .2, .04].map((v) => v * W), c.l, .9) + brush([Q(0, .1), Q(-.04, .4), Q(.02, .74)], [.03, .1, .02].map((v) => v * W), INK));
  for (let j = N - 1; j >= 0; j--) {
    const u = (j + .5) * st, q = at(u), z = j % 2 ? 1 : -1, w = W * (.94 + .16 * Math.sin(Math.PI * clamp(u / uT))) * (1 - .1 * u), L = T(q, w, st * Len);
    put(u, inked(curve([L(-z * .74, -.86), L(z * .1, -1.0), L(z * .74, -.7), L(z * 1.12, -.05), L(z * .98, .56), L(z * .5, 1.04), L(-z * .12, 1.26), L(-z * .4, 1.04), L(-z * .34, .5), L(-z * .5, .0), L(-z * .8, -.36)]), c.f)
      + fillP(curve([L(z * .92, .4), L(z * .5, .97), L(-z * .1, 1.17), L(-z * .32, .98), L(-z * .26, .56), L(z * .24, .62)], [0]), c.d, .85) + brush([L(-z * .1, -.74), L(z * .5, -.5), L(z * .84, -.04), L(z * .8, .3)], [.03, .2, .2, .03].map((v) => v * W), c.l, .9) + brush([L(-z * .44, -.5), L(z * .14, -.14), L(z * .42, .36)], [.02, .09, .02].map((v) => v * W), mix(c.d, INK, .4)));
  }
  const R = T(at(uT), W, W); put(uT, inked(curve([R(-.62, -.3), R(0, -.38), R(.62, -.3), R(.68, .26), R(0, .34), R(-.68, .26)], [0, 2, 3, 5]), c.tie) + brush([R(-.4, -.1), R(0, -.16), R(.36, -.1)], [.04, .16, .04].map((v) => v * W), mix(c.tie, "#ffffff", .4)));
  return out;
}

// ---------- the key drawings, hh, origin = head centre, crown -.5, chin .5, at yaw 0, 40, 85, 130, 180. Every point keeps its meaning from view to view ----------
const YAWS = [0, 40, 85, 130, 180];
const keyed = (T, a) => { let i = 0; while (i < YAWS.length - 2 && a > YAWS[i + 1]) i++; const u = clamp((a - YAWS[i]) / (YAWS[i + 1] - YAWS[i])), G = (p, q) => (Array.isArray(p) ? p.map((v, j) => G(v, q[j])) : lerp(p, q, u)); return G(T[i], T[i + 1] ?? T[i]); };
// skin: 0 top far 1 forehead 2 brow 3 eye 4 cheekbone 5 under the nose 6 upper lip 7 mouth 8 lower lip 9 chin front 10 chin 11 jaw 12 jaw corner 13 before the ear 14 temple 15 top near
const face = (H) => H.concat([[-H[9][0], H[9][1]], [-H[7][0], H[7][1]], [-H[4][0], H[4][1]], [-H[2][0], H[2][1]], [-H[0][0], H[0][1]]]);
const BACK = [[[.33, -.3], [.38, -.15], [.392, -.03], [.4, .06], [.41, .13], [.405, .2], [.395, .26], [.38, .31], [.35, .36], [.31, .42], [.25, .45], [.17, .42], [.13, .36], [.12, .25], [.16, .0], [.25, -.28]],
  [[.3, -.3], [.33, -.15], [.33, -.03], [.33, .06], [.33, .13], [.32, .2], [.31, .24], [.3, .26], [.3, .28], [.29, .3], [.28, .3], [.27, .3], [.26, .28], [.25, .2], [.25, .0], [.25, -.28]]];
const P_EYE = [[.42, .0, .05, .08, 1], [.42, .0, .03, .08, 1]], P_NOSE = [Array(9).fill([.4, .1]), Array(9).fill([.35, .1])];
const DAD = {
  id: "dad", skin: [
    face([[.25, -.4], [.345, -.25], [.362, -.09], [.366, .01], [.374, .1], [.366, .18], [.355, .25], [.335, .32], [.29, .395], [.185, .468], [0, .495]]),
    [[.29, -.4], [.385, -.25], [.398, -.09], [.402, .005], [.418, .095], [.406, .18], [.392, .255], [.374, .325], [.335, .4], [.255, .47], [.12, .495], [-.03, .455], [-.145, .365], [-.225, .17], [-.21, -.06], [-.05, -.42]],
    [[.28, -.41], [.378, -.26], [.408, -.115], [.378, -.03], [.396, .085], [.394, .175], [.412, .245], [.39, .295], [.402, .34], [.39, .425], [.29, .495], [.13, .455], [.03, .38], [-.05, .2], [-.03, -.05], [.08, -.42]], ...BACK],
  eyeN: [[-.148, -.036, .146, .116, 0], [.052, -.036, .142, .118, 0], [.29, -.032, .096, .116, 1], ...P_EYE], eyeF: [[.148, -.036, .146, .116, 0], [.32, -.04, .108, .115, 0], [.42, -.03, .03, .08, 0], ...P_EYE],
  nose: [[[-.038, -.1], [-.042, .0], [-.08, .078], [-.07, .134], [0, .156], [.07, .134], [.08, .078], [.042, .0], [.038, -.1]], [[.21, -.1], [.216, .01], [.19, .08], [.202, .136], [.288, .162], [.37, .14], [.383, .08], [.336, .0], [.284, -.105]], [[.36, -.1], [.354, .01], [.342, .08], [.356, .136], [.436, .156], [.518, .136], [.534, .08], [.482, .0], [.412, -.11]], ...P_NOSE],
  nw: [[0, .1, .7, 1, .8, 1, .8, .7, .35], [0, 0, .6, .95, .9, 1, 1, 1, .5], [0, 0, .45, .85, 1, 1, 1, 1, .8]], crook: .014,
  mouth: [[0, .29, .098, .098], [.262, .29, .098, .064], [.398, .276, .096, .016], [.4, .27, .03, .01], [.35, .27, .02, .01]], ear: [[-.385, .02, 1.0], [-.24, .045, 1.1], [-.045, .04, 1.12], [.14, .045, 1.02], [.375, .04, .82]], earF: [[.385, .02, 1.0], [.375, .03, .5], [.3, .04, .4], [-.3, .04, .5], [-.375, .04, .82]], earR: .1,
  browY: -.125, brow: { o: [-.1, .022], m: [-.02, -.008], i: [.09, .006], w: .056 }, irisR: .043, lash: .019, blushAt: [[-.235, .075, .075], [-.04, .08, .078], [.215, .08, .07]], sock: .42, bag: .3,
  neck: [[0, .42], [.02, .42], [-.03, .38], [-.02, .38], [0, .38]],
  beard: {
    O: [[[-.366, -.09], [-.383, .05], [-.392, .16], [-.384, .27], [-.35, .37], [-.275, .46], [-.15, .52], [0, .538], [.15, .52], [.275, .46], [.35, .37], [.384, .27], [.392, .16], [.383, .05], [.366, -.09]],
      [[-.2, -.09], [-.222, .05], [-.226, .17], [-.2, .29], [-.135, .39], [-.03, .47], [.09, .525], [.2, .542], [.3, .522], [.372, .46], [.41, .38], [.425, .29], [.428, .2], [.425, .12], [.418, .05]],
      [[-.012, -.09], [-.05, .05], [-.058, .17], [-.034, .28], [.03, .375], [.11, .45], [.2, .51], [.3, .538], [.385, .515], [.432, .455], [.45, .39], [.45, .33], [.446, .28], [.438, .24], [.424, .205]],
      [[.165, -.09], [.135, .05], [.12, .15], [.122, .26], [.14, .35], [.18, .42], [.24, .465], [.3, .47], [.345, .445], [.38, .4], [.404, .35], [.42, .29], [.426, .24], [.424, .2], [.416, .16]], [[.25, -.09], [.25, .0], [.25, .1], [.25, .2], [.25, .25], [.26, .28], [.27, .3], [.28, .3], [.29, .3], [.3, .29], [.31, .26], [.31, .22], [.31, .18], [.31, .15], [.31, .12]]],
    I: [[[-.32, -.09], [-.318, .04], [-.292, .135], [-.225, .2], [-.13, .21], [0, .185], [.13, .21], [.225, .2], [.292, .135], [.318, .04], [.32, -.09]], [[-.145, -.09], [-.142, .05], [-.1, .145], [-.01, .212], [.09, .222], [.25, .19], [.35, .212], [.39, .19], [.408, .14], [.414, .09], [.416, .04]],
      [[.04, -.09], [.042, .04], [.085, .135], [.165, .2], [.24, .218], [.33, .2], [.385, .182], [.405, .178], [.415, .178], [.418, .182], [.422, .195]], [[.215, -.09], [.2, .06], [.225, .14], [.275, .185], [.32, .195], [.36, .185], [.385, .175], [.4, .168], [.408, .162], [.412, .158], [.414, .155]], [[.26, -.09], [.26, .0], [.26, .1], [.27, .12], [.28, .12], [.29, .12], [.3, .12], [.3, .12], [.3, .12], [.305, .12], [.31, .12]]],
  },
  hair: { rx: .394, rz: .478, zc: -.03, yc: -.1, ry: .4, hem: [[0, -.282], [22, -.294], [42, -.288], [54, -.25], [61, -.13], [66, .05], [76, .07], [82, -.02], [91, -.045], [99, .07], [114, .18], [150, .235], [180, .24]], n: 24, tip: .012, ear: true, part: 34, tuck: .4 },
};
const MOTHER = {
  id: "mother", skin: [
    face([[.2, -.4], [.312, -.25], [.336, -.08], [.342, .02], [.347, .11], [.333, .19], [.31, .26], [.277, .33], [.222, .4], [.128, .475], [0, .5]]),
    [[.2, -.37], [.348, -.25], [.387, -.08], [.393, .02], [.408, .1], [.398, .18], [.38, .26], [.356, .33], [.31, .4], [.23, .472], [.1, .5], [-.03, .455], [-.135, .37], [-.21, .18], [-.2, -.05], [-.05, -.42]],
    [[.17, -.36], [.33, -.25], [.39, -.11], [.366, -.01], [.382, .095], [.381, .17], [.404, .24], [.382, .29], [.394, .335], [.376, .42], [.27, .49], [.13, .45], [.03, .38], [-.05, .21], [-.04, -.04], [.08, -.42]], ...BACK],
  eyeN: [[-.15, .022, .172, .138, 0], [.046, .022, .166, .14, 0], [.282, .024, .104, .138, 1], ...P_EYE], eyeF: [[.15, .022, .172, .138, 0], [.31, .018, .124, .136, 0], [.42, .04, .03, .1, 0], ...P_EYE],
  nose: [[[-.022, -.02], [-.026, .08], [-.05, .152], [-.04, .19], [0, .204], [.04, .19], [.05, .152], [.026, .08], [.022, -.02]], [[.212, -.03], [.222, .08], [.202, .15], [.215, .19], [.282, .21], [.352, .19], [.364, .15], [.314, .07], [.268, -.04]], [[.362, -.03], [.357, .08], [.342, .15], [.356, .184], [.416, .196], [.482, .18], [.492, .142], [.442, .07], [.4, -.05]], ...P_NOSE],
  nw: [[0, 0, .15, .8, .8, .8, .5, .3, 0], [0, 0, .2, .75, .9, 1, 1, .8, .1], [0, 0, .3, .7, 1, 1, 1, 1, .8]],
  mouth: [[0, .335, .1, .1], [.255, .333, .098, .066], [.384, .308, .09, .014], [.4, .3, .03, .01], [.35, .3, .02, .01]], ear: [[-.372, .1, .92], [-.232, .12, 1.0], [-.05, .11, 1.0], [.15, .12, .9], [.38, .1, .8]], earF: [[.372, .1, .92], [.38, .1, .5], [.3, .1, .4], [-.3, .1, .5], [-.38, .1, .8]], earR: .098,
  browY: -.13, brow: { o: [-.105, .03], m: [-.02, -.014], i: [.08, .004], w: .027 }, irisR: .05, lash: .025, blushAt: [[-.215, .165, .07], [-.03, .17, .072], [.232, .165, .064]], sock: .2, bag: .2,
  neck: [[0, .42], [-.02, .42], [-.06, .38], [-.03, .38], [0, .38]],
  hair: { rx: .425, rz: .478, zc: -.045, yc: -.05, ry: .46, hem: [[0, -.37], [9, -.335], [24, -.262], [37, -.17], [48, -.06], [58, .06], [68, .15], [82, .205], [100, .22], [125, .18], [180, .17]], smooth: true, part: 0, tuck: .36 },
};
const ASTRID = {
  id: "astrid", skin: [
    face([[.21, -.38], [.328, -.22], [.352, -.07], [.36, .03], [.367, .12], [.357, .2], [.335, .27], [.3, .335], [.246, .405], [.145, .474], [0, .5]]),
    [[.22, -.35], [.372, -.22], [.402, -.07], [.414, .03], [.43, .11], [.423, .19], [.404, .27], [.378, .335], [.33, .405], [.244, .472], [.11, .5], [-.03, .465], [-.145, .385], [-.23, .2], [-.21, -.04], [-.05, -.4]],
    [[.2, -.35], [.35, -.23], [.395, -.09], [.374, .01], [.394, .11], [.392, .18], [.413, .245], [.39, .292], [.4, .335], [.38, .422], [.27, .492], [.13, .457], [.03, .387], [-.05, .22], [-.04, -.02], [.08, -.4]], ...BACK],
  eyeN: [[-.166, .038, .192, .176, 0], [.045, .038, .186, .178, 0], [.285, .04, .114, .176, 1], ...P_EYE], eyeF: [[.166, .038, .192, .176, 0], [.322, .034, .138, .173, 0], [.42, .04, .03, .1, 0], ...P_EYE],
  nose: [[[-.018, .06], [-.022, .12], [-.044, .158], [-.034, .192], [0, .203], [.034, .192], [.044, .158], [.022, .12], [.018, .06]], [[.212, .05], [.217, .115], [.202, .155], [.214, .19], [.272, .206], [.335, .188], [.347, .15], [.302, .1], [.262, .04]], [[.36, .05], [.355, .115], [.343, .16], [.358, .196], [.418, .206], [.484, .184], [.494, .145], [.444, .095], [.404, .03]], ...P_NOSE],
  nw: [[0, 0, .1, .8, .8, .8, .3, 0, 0], [0, 0, .15, .75, .9, 1, .95, .5, 0], [0, 0, .3, .7, 1, 1, 1, 1, .8]],
  mouth: [[0, .335, .08, .08], [.242, .335, .08, .054], [.382, .306, .08, .012], [.4, .3, .03, .01], [.35, .3, .02, .01]], ear: [[-.392, .085, 1.0], [-.255, .105, 1.08], [-.05, .1, 1.08], [.18, .1, 1.0], [.4, .09, .9]], earF: [[.392, .085, 1.0], [.41, .1, .6], [.3, .1, .4], [-.32, .1, .6], [-.4, .09, .9]], earR: .098,
  browY: -.142, brow: { o: [-.105, .026], m: [-.02, -.014], i: [.082, .004], w: .034 }, irisR: .06, lash: .025, blushAt: [[-.225, .185, .074], [-.03, .19, .076], [.235, .185, .068]], sock: .12, bag: 0,
  neck: [[0, .42], [-.02, .42], [-.06, .38], [-.03, .38], [0, .38]],
  hair: { rx: .412, rz: .474, zc: -.03, yc: -.08, ry: .422, hem: [[0, -.375], [8, -.325], [20, -.245], [34, -.165], [47, -.085], [58, .0], [68, .05], [80, .03], [92, .06], [108, .15], [140, .21], [180, .2]], smooth: true, part: 0, ear: true, tuck: .3 },
};
const NILS = {
  id: "nils", skin: [
    face([[.22, -.38], [.335, -.22], [.362, -.05], [.376, .05], [.392, .145], [.386, .225], [.362, .295], [.322, .36], [.26, .422], [.152, .48], [0, .5]]),
    [[.3, -.38], [.392, -.22], [.405, -.05], [.42, .04], [.445, .135], [.44, .215], [.42, .29], [.39, .35], [.34, .415], [.252, .477], [.12, .5], [-.03, .472], [-.155, .4], [-.24, .22], [-.21, -.03], [-.05, -.4]],
    [[.3, -.39], [.378, -.22], [.392, -.07], [.374, .03], [.398, .13], [.397, .205], [.41, .265], [.388, .308], [.398, .348], [.38, .427], [.27, .495], [.13, .467], [.02, .4], [-.06, .23], [-.04, .0], [.08, -.4]], ...BACK],
  eyeN: [[-.166, .062, .184, .176, 0], [.042, .062, .178, .178, 0], [.283, .064, .11, .176, 1], ...P_EYE], eyeF: [[.166, .062, .184, .176, 0], [.32, .058, .132, .172, 0], [.42, .05, .03, .1, 0], ...P_EYE],
  nose: [[[-.014, .11], [-.018, .145], [-.042, .172], [-.034, .204], [0, .216], [.034, .204], [.042, .172], [.018, .145], [.014, .11]], [[.214, .1], [.218, .14], [.204, .17], [.214, .202], [.268, .217], [.328, .2], [.34, .166], [.296, .13], [.262, .09]], [[.36, .1], [.356, .14], [.345, .175], [.358, .207], [.412, .216], [.472, .194], [.482, .158], [.44, .12], [.404, .08]], ...P_NOSE],
  nw: [[0, 0, 0, .8, .8, .8, 0, 0, 0], [0, 0, .15, .75, .9, 1, .9, .3, 0], [0, 0, .3, .7, 1, 1, 1, .9, .6]],
  mouth: [[0, .345, .076, .076], [.238, .345, .076, .052], [.382, .318, .078, .012], [.4, .3, .03, .01], [.35, .3, .02, .01]], ear: [[-.405, .11, 1.06], [-.268, .13, 1.14], [-.055, .12, 1.14], [.18, .12, 1.06], [.41, .11, .96]], earF: [[.405, .11, 1.06], [.42, .12, .6], [.3, .12, .4], [-.32, .12, .66], [-.41, .11, .96]], earR: .102,
  browY: -.142, brow: { o: [-.095, .022], m: [-.018, -.012], i: [.075, .006], w: .027 }, irisR: .062, lash: .024, blushAt: [[-.24, .205, .085], [-.045, .21, .088], [.23, .205, .078]], sock: .08, bag: 0,
  neck: [[0, .42], [-.02, .42], [-.06, .38], [-.03, .38], [0, .38]],
  hair: { rx: .418, rz: .476, zc: -.03, yc: -.075, ry: .425, hem: [[0, -.16], [24, -.175], [42, -.13], [56, -.05], [70, .02], [84, .0], [98, .05], [120, .14], [150, .21], [180, .23]], n: 9, tip: .05, ear: true, part: 12, tuck: .36 },
};
// locks tied to the skull (true turn, never mirrored): [root lon, root lat, tip lon, tip lat, tip radius, half width]; lon 0 = over the nose, + = his left, lat 90 = crown
const TUFTS = {
  dad: [[52, 58, 6, 52, .53, .12], [40, 48, -4, 40, .52, .1], [38, 72, -30, 62, .545, .14], [10, 66, -46, 50, .53, .13], [-16, 76, -84, 58, .53, .13], [-34, 58, -72, 36, .5, .1], [60, 56, 82, 36, .5, .1], [100, 60, 118, 40, .505, .12], [-104, 60, -118, 38, .505, .12], [160, 64, 172, 40, .505, .13], [-150, 40, -160, 14, .5, .1], [136, 34, 146, 10, .5, .1]],
  nils: [[14, 74, -34, 48, .57, .16], [20, 68, 50, 40, .58, .15], [6, 62, 2, 30, .535, .13], [-20, 62, -58, 26, .55, .14], [34, 58, 74, 22, .555, .13], [-52, 58, -92, 26, .565, .15], [60, 56, 104, 24, .56, .14], [10, 82, 30, 90, .59, .14], [-60, 78, -120, 62, .575, .15], [110, 72, 140, 44, .565, .16], [-120, 56, -146, 26, .56, .15], [170, 62, 186, 28, .56, .16], [130, 26, 142, -4, .54, .11], [-134, 26, -146, -6, .54, .11], [180, 14, 190, -14, .54, .11], [-88, 10, -98, -12, .52, .08], [92, 8, 102, -12, .52, .08]],
};

// ---------- expressions. open = upper lid, low = lower lid up, bi bo ba = brow inner / outer / arch up, kn = brows together, mo = mouth open, ms = smile, mw = width, mr = round, my = down, lau = laughing mouth hangs from its upper line, shut = lids closed,
// hap = they close in an upward bow, press, bl = blush, sk = one brow and one mouth corner up, te = teeth, tr = the face trembles ----------
export const B0 = { open: .94, low: 0, bi: 0, bo: 0, ba: 0, kn: 0, mo: 0, ms: .1, mw: .85, mr: 0, my: 0, lau: 0, shut: 0, hap: 0, press: 0, bl: .7, sk: 0, te: 0, tr: 0, lx: 0, ly: 0, iris: 1, tear: 0, cheek: 0 };
const X0 = {
  calm: {}, smile: { open: .88, low: .17, bi: .012, ba: .006, ms: .95, mw: 1.08, bl: .9, cheek: .4 }, laugh: { shut: 1, hap: 1, low: .3, bi: .008, bo: -.002, ba: .03, mo: .16, ms: .85, mw: 1.32, lau: 1, te: 1, bl: 1, cheek: 1 }, joy: { open: 1.0, low: .16, bi: .026, ba: .026, mo: .115, ms: 1, mw: 1.26, lau: 1, te: 1, bl: 1, cheek: .7 },
  stare: { open: 1.17, low: -.05, bi: .016, ba: .014, ms: -.06, mw: .72, iris: .86, bl: .45 }, afraid: { open: 1.16, low: -.04, bi: .046, bo: -.016, mo: .03, ms: -.4, mw: .74, iris: .84, bl: .3, tr: .4, te: .3 }, terror: { open: 1.34, low: -.16, bi: .06, bo: .008, ba: .016, mo: .14, ms: -.25, mw: .84, mr: .62, iris: .68, bl: .12, te: .7, tr: 1 },
  listen: { open: 1.02, low: .04, bi: .02, bo: .004, ba: .012, mo: .016, ms: -.05, mw: .62, mr: .3, bl: .6 }, doubt: { open: .82, low: .16, bi: -.004, bo: .004, kn: .85, sk: .9, ms: -.35, mw: .72, bl: .6 }, plead: { open: 1.02, low: .14, bi: .066, bo: -.028, mo: .045, ms: -.5, mw: .8, te: .3, bl: .5 },
  cry: { open: .68, low: .28, bi: .072, bo: -.034, kn: .5, mo: .05, ms: -1.0, mw: .98, te: .4, tear: .7, bl: .95, tr: .3 }, brave: { open: .96, low: .14, bi: -.012, bo: -.004, kn: .55, ms: -.15, mw: .78, press: .6, bl: .65 }, relief: { open: .72, low: .22, bi: .034, bo: -.012, ms: .75, mw: .98, mo: .024, bl: .85, cheek: .3, te: .5 },
  understand: { open: 1.13, low: -.04, bi: .05, bo: -.004, mo: .02, ms: -.2, mw: .62, mr: .2, iris: .8, ly: -.72, bl: .2 }, shut: { open: .98, bi: .008, ms: -.12, mw: .92, press: 1, bl: .6 },
  blank: { open: .95, ms: .04, mw: .84, bl: .5 }, cannotSpeak: { open: .98, low: .2, bi: .07, bo: -.02, kn: .9, mo: .034, ms: -.5, mw: .82, te: .3, bl: .45 }, frozen: { open: .92, low: .2, bi: .06, bo: -.014, kn: .55, mo: .022, ms: -.35, mw: .8, bl: .35, te: .3, tr: .35 },
};
export const VD_EXPR = X0;
const OWN = { astrid: { terror: { mo: .11 }, doubt: { kn: 1 } }, nils: { laugh: { mo: .15, mw: 1.35 }, joy: { mo: .125, mw: 1.34, open: .94 }, terror: { mo: .1 } }, dad: { laugh: { mo: .15, mw: 1.3 }, joy: { mo: .1 }, smile: { ms: 1.15, mw: 1.16, cheek: .65, low: .24 }, stare: { open: 1.12 }, afraid: { open: 1.14 }, calm: { ms: .16 } }, mother: { smile: { ms: .62, mw: 1.0 }, relief: { ms: .5, mw: .9 }, laugh: { mo: .13, mw: 1.24 }, joy: { mo: .09, mw: 1.2 }, stare: { open: 1.12 } } };
function expression(e, who) {
  const named = (n) => { if (!X0[n]) throw new Error(`vd-heads: no expr "${n}" (have ${Object.keys(X0).join(", ")})`); return { ...B0, ...X0[n], ...(OWN[who][n] ?? {}) }; };
  const one = (q) => { if (q == null) return named("calm"); if (typeof q === "string") return named(q); if (q.from !== undefined) { const a = one(q.from), b = one(q.to), o = {}; for (const z in B0) o[z] = lerp(a[z], b[z], clamp(q.u ?? 0)); o.cs = lerp(a.cs ?? 0, b.cs ?? 0, clamp(q.u ?? 0)); return o; } return { ...named(q.name ?? "calm"), ...q, cs: q.name === "cannotSpeak" ? 1 : 0 }; };
  const r = one(typeof e === "string" ? { name: e } : e?.from !== undefined ? { ...e, from: typeof e.from === "string" ? { name: e.from } : e.from, to: typeof e.to === "string" ? { name: e.to } : e.to } : e); return r;
}
const colours = (who, pale) => { const h = { dad: ["hairD", "hairDS", "hairDL"], mother: ["hairM", "hairMS", "hairML"], astrid: ["hairL", "hairLS", "hairLL"], nils: ["hairN", "hairNS", "hairNL"] }[who].map((q) => M[q]), cold = (c, a) => (pale ? mix(c, M.ice, a * pale) : c), f = cold(M.skin, .34), s = cold(M.skinS, .26);
  return { f, s, l: cold(M.skinL, .4), line: mix(s, INK, .45), hair: who === "dad" ? mix(h[0], h[2], .34) : h[0], hairS: who === "dad" ? mix(h[1], h[0], .25) : h[1], hairL: h[2], hairD: mix(h[1], INK, .45), beard: who === "dad" ? mix(h[0], h[2], .12) : h[0], beardS: h[1], white: M.white, whiteS: mix(s, M.white, .5), iris: { dad: mix(M.knitL, M.dot, .1), mother: mix(M.hairML, M.hairDL, .2), astrid: mix(M.knitL, M.knit, .2), nils: M.knitL }[who], lip: pale ? mix(M.lip, M.iceD, .4 * pale) : M.lip, blush: M.blush, tongue: mix(M.lip, M.blush, .55), tie: M.card }; };

function head(o, G) {
  const who = G.id, k = o.k ?? 200, t = o.t ?? 0, seed = o.seed ?? 1, still = !!o.still, X = expression(o.expr, who), pale = clamp(o.pale ?? 0), snow = clamp(o.snow ?? 0), slack = clamp(o.slack ?? 0), C = colours(who, pale), talk = clamp(o.talk ?? 0), small = k < 130, lt = (typeof o.light === "number" ? o.light : 1) >= 0 ? 1 : -1, rim = o.rim ?? null;
  const yaw = ((((o.yaw ?? 0) + 540) % 360) + 360) % 360 - 180, s = yaw < 0 ? -1 : 1, a = Math.abs(yaw), pitch = clamp(o.pitch ?? 0, -30, 30), trm = X.tr && !still ? Math.sin(t * 43 + seed) * .35 * X.tr : 0, roll = (o.roll ?? 0) + trm, cr = Math.cos(roll * D2R), sr = Math.sin(roll * D2R), sp = Math.sin(pitch * D2R) * .85, front = Math.max(0, Math.cos(a * D2R)), cy = Math.cos(yaw * D2R), sy = Math.sin(yaw * D2R);
  if (X.cs) { X.mo += X.cs * (still ? 0 : .034 * Math.sin(t * 5.2) + .012 * Math.sin(t * 13)); X.mw += X.cs * .05 * Math.sin(t * 5.2 + 1); }
  X.bl *= 1 - .5 * pale; if (slack) { X.low -= .16 * slack; X.my += .012 * slack; X.bl *= 1 - .4 * slack; X.cheek *= 1 - .6 * slack; }
  const scr = (x, y) => [o.x + (x * cr - y * sr) * k, o.y + (x * sr + y * cr) * k], P = ([x, y], z = 0) => scr(x * s, y + sp * z), P3 = (Xx, Y, Z) => { const x = Xx * cy + Z * sy, z = -Xx * sy + Z * cy, p = scr(x, Y + sp * z); p.push(z); return p; };
  const zf = (x, y) => .38 * Math.sqrt(Math.max(.05, 1 - (y / .75) ** 2)) * (.35 + .65 * front) + .04, Pf = (p) => P(p, zf(p[0], p[1])), K = (q) => keyed(G[q], a), lw = Math.max(2.4, .022 * k), li = Math.max(1.3, .0125 * k), at = {};
  const lag = o.past && !still ? clamp((o.past(t - .1).x - o.past(t).x) / k * .8, -.12, .12) + clamp(((o.past(t - .1).roll ?? 0) - (o.past(t).roll ?? 0)) * .012, -.1, .1) : 0, sway = still ? 0 : Math.sin(t * 1.7 + seed) * .006;
  // ---- the skin: the jaw drops with the mouth ----
  const sk = K("skin").map((p) => [...p]), jaw = talk * .03 + X.mo * .34 + slack * .014; for (const [i, w] of [[7, .15], [8, .5], [9, .95], [10, 1], [11, .8], [12, .3]]) sk[i][1] += jaw * w;
  if (slack && a < 110) for (const [i, w] of [[12, 1], [11, .7], [7, .5], [8, .8]]) { sk[i][1] += .014 * w * slack; }
  const skz = [.36, .3, .16, .14, .13, .13, .14, .15, .16, .18, .22, .26, .2, .1, .02, .3], skP = sk.map((p, i) => P(p, skz[i] * (a > 100 ? .4 : 1))), skD = curve(skP, [0, 15]), showSkin = a < 146;
  let last = ""; const edge = (w) => `<use href="#${last}" fill="none" stroke="${INK}" stroke-width="${R1(w)}" stroke-linejoin="round"/>`;   // the ink round the shape shaded() has just drawn
  const shaded = (d, f, sh, w = .055, inner = "") => { const id = last = uid("s"), e = Math.abs(w); return `<defs><path id="${id}" d="${d}"/></defs><clipPath id="${id}c"><use href="#${id}"/></clipPath><use href="#${id}" fill="${sh}"/><g clip-path="url(#${id}c)">${rim ? `<use href="#${id}" fill="${rim}"/><use href="#${id}" x="${R1(.022 * k * lt)}" y="${R1(-.006 * k)}" fill="${sh}"/>` : ""}<use href="#${id}" x="${R1(e * k * lt)}" y="${R1(-e * .45 * k)}" fill="${f}"/>${inner}</g>`; };
  // ---- ears ----
  const ear = (key, far) => {
    const [ex, ey, es] = K(key); if (far && a > 24 && a < 140) return ""; const r = G.earR * es, d = far ? 1 : -1, q = a > 100 ? -d : d, Q = ([x, y]) => P([ex + q * x * r * .8, ey + y * r], -.05); if (!far) at.ear = P([ex, ey], -.05);
    const cold = pale * .5, D = curve([[-.55, -.55], [.0, -1.02], [.62, -.92], [1, -.3], [.82, .42], [.32, .98], [-.3, .92], [-.6, .4]].map(Q)); return shaded(D, mix(C.f, C.blush, .12 + cold * .5), mix(C.f, C.s, .75), .03, fillP(curve([[-.5, -.4], [.1, -.68], [.6, -.5], [.62, .1], [.2, .5], [-.4, .6]].map(Q)), C.s, .6)) + edge(lw * .85) + (small ? "" : brush([[.55, -.5], [.1, -.62], [-.18, -.2], [.12, .06], [-.05, .42]].map(Q), [.2, .9, 1, .8, .1].map((v) => v * li), C.line, .85));
  };
  const ears = ear("earF", true) + ear("ear", false);
  // ---- hair on the skull, in true 3-D so nothing jumps when he turns ----
  const h = G.hair, tR = Math.atan2(h.rx * cy, h.rz * sy) / D2R, up = h.yc - h.ry, S3 = (lon, lat, r, zc = -.03) => { const c = Math.cos(lat * D2R) * r; return P3(c * Math.sin(lon * D2R) * .93, -.035 - r * Math.sin(lat * D2R), zc + c * Math.cos(lon * D2R)); };
  const hem = (th0) => { const th = (((th0 - (h.part && h.smooth ? h.part : 0)) + 540) % 360 + 360) % 360 - 180, f = Math.abs(th); let i = 0; while (i < h.hem.length - 2 && f > h.hem[i + 1][0]) i++; const [x0, y0] = h.hem[i], [x1, y1] = h.hem[i + 1], u = clamp((f - x0) / (x1 - x0)); return lerp(y0, y1, h.smooth ? u : u * u * (3 - 2 * u)); };
  const at3 = (th, y, out = 0) => { const c = (y < h.yc ? Math.sqrt(Math.max(0, 1 - ((h.yc - y) / h.ry) ** 2)) : 1 - h.tuck * (Math.max(0, y + .08) / .3) ** 2 * (.35 + .65 * sm(60, 130, Math.abs(((th + 540) % 360) - 180)))) + out, q = th * D2R, sw = y > 0 ? (lag + sway) * (y / .25) : 0; return P3(h.rx * c * Math.sin(q) + sw * cy, y - (y < h.yc ? out * .8 * ((h.yc - y) / h.ry) : 0), h.zc + h.rz * c * Math.cos(q)); };
  const sideOf = (hm, out) => (th) => { const y1 = hm(th); return Array.from({ length: 7 }, (_, i) => at3(th, lerp(y1, up, Math.sin(i / 7 * Math.PI / 2)), out)); };
  const farHem = (th) => hem(th) - .15 * sm(18, 40, a) * (1 - sm(88, 100, a)) * (1 - sm(0, 34, s > 0 ? tR - th : th - tR + 180)); // the far side of combed hair ends high, so no black sliver stands beside the cheek
  const hl = [], cor = [], n = h.smooth ? 20 : h.n, st = 360 / (n * 2), j0 = Math.floor((tR - 180) / st) + 1, j1 = Math.ceil(tR / st) - 1;
  for (let j = j0; j <= j1; j++) { const th = j * st, od = ((j % 2) + 2) % 2, e = Math.min(1, Math.min(th - (tR - 180), tR - th) / st) * (who === "dad" ? .45 + .55 * sm(96, 120, Math.abs(((th + 540) % 360) - 180)) : 1 - .55 * sm(90, 130, Math.abs(((th + 540) % 360) - 180))), v = hash(Math.abs(((j + n) % (2 * n) + 2 * n) % (2 * n) - n) * 3.7) - .5; if (h.smooth) { hl.push(at3(th, farHem(th))); if (j === 0) cor.push(hl.length - 1); } else { hl.push(at3(th + (od ? 5 * v : 0) + (who === "nils" && od ? 5 * e : 0), hem(th) + e * (od ? h.tip * (1 + v) : -h.tip * .9), od ? .012 : 0)); if (e > .15) cor.push(hl.length - 1); } }
  const sd = sideOf(hem, 0), sf = h.smooth ? sideOf(farHem, 0) : sd, R = sf(tR), Lf = sf(tR - 180).reverse(), topP = at3(0, up), pts = [...hl, ...R, topP, ...Lf], capD = curve(pts, cor.concat([hl.length, pts.length - 1])); at.crown = topP; at.top = topP;
  // where the comb went: lines on the shell. each head has its own way
  const onShell = (lon, lat, out = .004) => at3(lon, lat >= 0 ? h.yc - h.ry * Math.sin(lat * D2R) : h.yc - lat / 90 * .5, out), comb = (L, ws, col, op) => { const Q = Array.from({ length: 8 }, (_, i) => { const [x, y] = along(L, i / 7); return onShell(x, y); }); let b = [], c = []; for (const q of Q) { if (q[2] > .015) c.push(q); else c = []; if (c.length > b.length) b = c.slice(); } if (b.length < 3) return ""; const m = b.length - 1, w = Math.max(...ws), e = [0, Math.round(m / 3), Math.round(2 * m / 3), m].filter((v, i, z) => !i || v !== z[i - 1]).map((i) => b[i]); const d = brushD(e, e.map((_, i) => (i && i < e.length - 1 ? w : .1 * w) * k)), key = `${col}" opacity="${op}`; tones[key] = (tones[key] ?? "") + d; return ""; }, tones = {}, combed = () => Object.entries(tones).map(([c, d]) => `<path d="${d}" fill="${c}"/>`).join("");
  const flow = []; if (who === "dad") for (let i = 0; i < 17; i++) { const z = hash(i * 2.3), z2 = hash(i * 5.1); if (i < 6) { const b = 84 - i * 6; flow.push([[34, b], [34 - 24 - 18 * z, b + 1], [-36 - 30 * z, b - 10 - 8 * z2], [-74 - 20 * z, b - 32 - 10 * z2]]); } else { const l = 56 + (i - 6) * 22; flow.push([[l - 8, 72 - 10 * z], [l, 48], [l + 5, 22], [l + 7, 4 - 8 * z2]]); } }
  else if (who === "nils") for (let i = 0; i < 22; i++) { const l = i * 360 / 22 + 8 * hash(i), z = hash(i * 3.3); flow.push([[l * .9 + 6, 78 - 12 * z], [l + 4, 54], [l + 9, 28], [l + 8, 6 - 12 * z]]); }
  else { for (let i = 0; i < 22; i++) { const g = i % 2 ? 1 : -1, u = (i >> 1) / 10, z = hash(i * 2.9), b = who === "mother"; flow.push(b ? (i > 11 ? [[g * (180 - 9 * (i - 11)), -20], [g * (180 - 8.4 * (i - 11)), 4], [g * (180 - 6 * (i - 11)), 30], [g * (180 - 2 * (i - 11)), 50]] : [[g * (3 + 4 * u), 40 + 48 * u], [g * (34 + 8 * u), 26 + 46 * u], [g * (74 + 14 * u), 14 + 38 * u], [g * (118 + 34 * u), 34 + 26 * u + 6 * z]]) : [[g * (3 + 3 * u), 42 + 46 * u], [g * (32 + 10 * u), 27 + 44 * u - 6 * z], [g * (66 + 16 * u), 4 + 38 * u], [g * (104 + 14 * u), -30 + 18 * u + 6 * z]]); } if (who === "astrid") for (let i = 0; i < 14; i++) { const g = i % 2 ? 1 : -1, u = (i >> 1) / 6; flow.push([[g * 176, 84 - 76 * u], [g * (160 - 6 * u), 62 - 74 * u], [g * (142 - 4 * u), 26 - 50 * u], [g * 126, -14 - 22 * u]]); } }
  let ins = ""; { const N8 = Array.from({ length: 11 }, (_, i) => lerp(tR - 180, tR, i / 10)); ins += fillP(curve(N8.map((th) => at3(th, Math.max(hem(th) - .07 - .03 * Math.sin(th * .09), up + .1), .3 * (Math.abs(th - tR + 90) > 85 ? 1 : 0))).concat(N8.slice().reverse().map((th) => at3(th, hem(th) + .08))), [0, 10, 11, 21]), C.hairS, .55); }
  flow.forEach((L, i) => { ins += comb(L, [.002, .013, .011, .002], i % 3 === 1 ? C.hairS : i % 3 ? C.hairD : C.hairS, i % 3 === 2 ? .55 : .85); if (i % 2 && !small) ins += comb(L.map(([x, y], j) => [x + 6, y + (j ? 4 : 2)]), [.003, .022, .018, .003], C.hairL, .85); });
  if (h.smooth && !small) ins += comb([[0, 40], [0, 58], [0, 76], [0, 89]], [.012, .012, .01, .004], C.hairD, .8) + (who === "astrid" ? comb([[180, 88], [180, 60], [180, 20], [180, -30]], [.012, .014, .012, .004], C.hairD, .9) : "");
  ins += combed();
  const bow = () => curve([R[0], ...hl.slice().reverse(), Lf[Lf.length - 1]], cor.map((i) => hl.length - 1 - i + 1), false);
  let hairF = shaded(capD, C.hair, mix(C.hair, C.hairS, .85), .05, ins) + line(bow(), lw * .85), hairB = "";
  const leaf = (A, B, W, bw) => { const dx = B[0] - A[0], dy = B[1] - A[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, m = [lerp(A[0], B[0], .52) + nx * bw * l, lerp(A[1], B[1], .52) + ny * bw * l]; return curve([[A[0] + nx * W, A[1] + ny * W], [m[0] + nx * W * .8, m[1] + ny * W * .8], B, [m[0] - nx * W * .6, m[1] - ny * W * .6], [A[0] - nx * W, A[1] - ny * W]], [0, 2, 4]); };
  let bd = "", bf = "", bh = ""; for (const [i, [l0, b0, l1, b1, r1, w]] of (TUFTS[who] ?? []).entries()) { const A = S3(l0, b0, .36), B = S3(l1 + (lag + sway) * 60, b1, r1 + (hash(i * 3.3) - .5) * .02); if (B[2] < -.34) continue; const D = leaf(A, B, w * k, i % 2 ? .16 : -.16); bd += D; if (B[2] > .06 && who === "nils" && i > 1 && i < 7) { bf += shaded(leaf(L2(A, B, .3), B, w * .62 * k, i % 2 ? .16 : -.16), C.hair, C.hairS, .02, brush([L2(A, B, .45), L2(A, B, .7), L2(A, B, .9)], [.003, .02, .003].map((v) => v * k), C.hairL, .9)) + brush([L2(A, B, .42), L2(A, B, .7), B, L2(B, A, .3)].slice(0, 3).map(([x, y]) => [x + w * .3 * k * (i % 2 ? 1 : -1) * (1 - 0), y]), [.1, .8, .3].map((v) => v * lw), C.hairD, .0); } else bh += brush([L2(A, B, .5), L2(A, B, .72), L2(A, B, .92)], [.003, .02, .003].map((v) => v * k), C.hairL, .8); }
  hairB = `<path d="${bd}${capD}" fill="${C.hair}" stroke="${INK}" stroke-width="${R1(lw * 1.6)}" stroke-linejoin="round"/>` + (bd ? `<path d="${bd}" fill="${C.hair}"/>` : "") + (small ? "" : bh);
  if (who === "dad") for (const [i, [L, w]] of [[[[36, 80], [-6, 80], [-60, 58], [-84, 34]], .085], [[[37, 70], [-2, 70], [-44, 48], [-66, 26]], .09], [[[38, 60], [8, 61], [-26, 44], [-46, 25]], .09], [[[39, 50], [18, 52], [-6, 41], [-24, 24]], .085], [[[38, 54], [54, 50], [66, 32], [70, 12]], .075], [[[30, 84], [-50, 78], [-84, 50], [-98, 22]], .085], [[[-40, 62], [-62, 48], [-76, 30], [-84, 14]], .07]].entries()) {
    const Q = L.map(([x, y], j) => S3(x, y, [.47, .53, .525, .49][j])); if (Math.min(...Q.map((q) => q[2])) < -.13) continue; const ws = [.35, 1, .85, .06].map((v) => v * w * k); hairB = brush(Q, ws.map((v) => v + lw * (a > 100 ? 1.5 : 2.2)), INK) + (a > 100 ? brush(Q, ws, C.hair) : "") + hairB; bf += brush(Q, ws.map((v) => v + lw * .9), C.hairD) + brush(Q, ws, C.hair) + brush(Q.map(([x, y]) => [x, y + w * .27 * k]), ws.map((v) => v * .3), C.hairS, .9) + brush(Q.map(([x, y]) => [x, y - w * .16 * k]), ws.map((v) => v * .24), C.hairL, .9); void i; }
  // the knot of the mother: a loose coil high at the back, two strands that got away at the temples
  let knotB = "", knotF = "", loose = "";
  if (who === "mother") {
    const [kx, ky, kz] = P3(.0, -.42, -.37), r = .2 * k, T = (x, y) => { const q = roll * D2R; return [kx + (x * Math.cos(q) - y * Math.sin(q)) * r, ky + (x * Math.sin(q) + y * Math.cos(q)) * r * .92]; }, w = .5 + .5 * Math.sin(yaw * D2R) * s;
    const D = curve([[-.98, .1], [-.86, -.55], [-.3, -.97], [.36, -.92], [.9, -.5], [1.02, .14], [.74, .74], [.1, 1], [-.6, .82]].map(([x, y]) => T(x, y))), arc = (L, ww, c, op) => brush(L.map(([x, y]) => T(x * (s || 1), y)), ww.map((v) => v * k), c, op);
    const knot = shaded(D, C.hair, C.hairS, .05, arc([[-.8, .5], [-.62, -.3], [0, -.62], [.6, -.3], [.62, .3], [.1, .52], [-.2, .2]], [.004, .02, .024, .024, .02, .014, .003], C.hairD, .85) + arc([[-.92, .1], [-.7, -.55], [-.1, -.84]], [.004, .026, .004], C.hairL, .8) + arc([[-.3, .0], [.0, -.3], [.36, -.12]], [.004, .026, .004], C.hairL, .85) + arc([[.86, -.2], [.84, .3], [.5, .72]], [.004, .02, .004], C.hairS, .9) + arc([[-.5, .72], [.1, .84], [.62, .5]], [.004, .02, .003], C.hairD, .7)) + edge(lw) + brush([T(.5 * s, -.8), T(.9 * s, -1.05), T(1.16 * s, -.95)], [.012, .012, .003].map((v) => v * k), C.hairD) + brush([T(-.6 * s, -.75), T(-.86 * s, -1.02), T(-1.0 * s, -1.0)], [.012, .01, .003].map((v) => v * k), C.hairD); void w;
    if (a < 96) knotB = knot; else knotF = knot;
    for (const g of [-1, 1]) for (const [th, len, z0] of [[53, .3, 0]]) { const y0 = hem(g * th) - .02, L = [0, .3, .65, 1].map((u) => at3(g * (th + 5 * u + 4 * Math.sin(u * 5 + z0)) + (lag * 90 + sway * 200) * u, y0 + len * u, .05 + .03 * Math.sin(u * 4))); const zz = sm(.02, .16, L[1][2]); if (zz < .03 || a > 120) continue; loose += brush(L, [.018, .026, .02, .003].map((v) => (v * k + li * 1.7) * zz), INK) + brush(L, [.018, .026, .02, .003].map((v) => zz * v * k), C.hair); }
  }
  if (who === "astrid" && !small && a < 120) for (const [th, len] of [[-30, .1], [24, .12]]) { const y0 = hem(th) - .015, L = [0, .5, 1].map((u) => at3(th + 7 * u * Math.sign(th), y0 + len * u, .02)); if (L[0][2] > .1) loose += brush(L, [.02, .016, .003].map((v) => v * k), C.hairS); }
  // snow on the hair: a second cap over the first, higher up, with soft bumps
  let snowTop = ""; if (snow > .02) {
    const hs = (th) => lerp(-.5, -.375, snow) + .035 * Math.sin(th * .11 + 2) + .02 * Math.sin(th * .05), N = 14, L = Array.from({ length: N + 1 }, (_, i) => { const th = lerp(tR - 180, tR, i / N); return at3(th, hs(th) + (i % 2 ? .03 : -.008) * snow, .1); }), so = sideOf(hs, .1), D = curve([...L, ...so(tR).slice(1), at3(0, up - .035 * snow, .1), ...so(tR - 180).slice(1).reverse()], [0, N]);
    snowTop = shaded(D, M.snow, M.snowD, .045, [0, 1, 2].map((i) => { const th = tR - 90 + (i - 1) * 40; return brush([at3(th - 12, hs(th) - .02, .1), at3(th, hs(th) + .0, .1), at3(th + 12, hs(th) - .02, .1)], [.003, .014, .003].map((v) => v * k), M.snowD, .7); }).join("")) + edge(lw * .85);
    for (let i = 0; i < 9; i++) { const th = tR - 90 + (i - 4) * 19, y = hs(th) + .06 + .07 * hash(i * 3.7), q = at3(th, Math.min(y, hem(th) - .02), .02); if (q[2] > .06) snowTop += oval(q[0], q[1], .014 * k * (0.6 + hash(i)), .011 * k * (0.6 + hash(i)), M.snow, snow); }
  }
  // ---- the face ----
  let f = "", over = ""; const eyeAt = {}, op = 1 - sm(52, 80, a);
  const beardOf = () => {
    const B = G.beard, O = keyed(B.O, a).map((p) => [...p]), I = keyed(B.I, a), mv = (p) => [p[0], p[1] + (jaw + slack * .012) * sm(.2, .42, p[1])], z = (p) => .14 + .14 * sm(.0, .4, p[1]), Q = (p) => P(mv(p), z(p) * (a > 100 ? .4 : 1)), N = 34, L = [], co = [];
    for (let j = 0; j <= N; j++) { const u = j / N, p = along(O, u), q = along(O, Math.min(1, u + .01)), od = j % 2, dx = p[0] - along(O, .5)[0], v = hash(Math.min(j, N - j) * 3.1) - .5, e = Math.min(1, Math.min(j, N - j) / 5), r = od ? .012 * e * (1 + v) : -.005 * e, c = [.02, .16], l = Math.hypot(p[0] - keyed([[0, 0], [.18, 0], [.2, 0], [.3, 0], [.28, 0]], a)[0], p[1] - c[1]) || 1; void dx; void q; L.push(Q([p[0] + (p[0] - keyed([0, .18, .2, .3, .28], a)) / l * r, p[1] + (p[1] - c[1]) / l * r + (od ? .006 * e : 0)])); if (od) co.push(j); }
    const i0 = L.length; for (let j = 0; j <= 20; j++) { const p = along(I, 1 - j / 20); L.push(Q([p[0], p[1] + (j % 2 ? .006 : -.004)])); } const D = curve(L, [0, i0 - 1, i0, L.length - 1, ...co]); let str = "", sA = "", sB = "", sC = ""; const m0 = small ? 12 : 21;
    for (let i = 0; i < m0; i++) { const u = (i + .5) / m0, z1 = hash(Math.min(i, m0 - 1 - i) * 4.7), z2 = hash(Math.min(i, m0 - 1 - i) * 2.9 + 5), row = i % 3, v0 = [.16, .42, .66][row] + .1 * z1, len = .2 + .1 * z2, A = along(I, u), B2 = along(O, u), pt = (v) => { const q = L2(A, B2, v); return Q([q[0] + .01 * Math.sin(v * 7 + i), q[1]]); }; { const d = brushD([pt(v0), pt(v0 + len * .5), pt(v0 + len)], [.002, .012, .002].map((w) => w * k)); if (i % 4) sA += d; else sB += d; } if (!small && i % 2) sC += brushD([pt(v0 + .08), pt(v0 + .08 + len * .5), pt(v0 + .08 + len)].map(([x, y]) => [x + .018 * k, y]), [.002, .013, .002].map((w) => w * k)); } str = fillP(sA, C.beardS, .9) + fillP(sB, mix(C.beardS, INK, .35), .9) + fillP(sC, C.hairL, .9);
    let ice = ""; if (snow > .02) { for (let i = 0; i < 16; i++) { const u = (i + .5) / 16, A = along(I, u), B2 = along(O, u), z1 = hash(i * 5.3), v = .3 + .55 * z1, p = Q(L2(A, B2, v)), p2 = Q(L2(A, B2, v + .12)); str += brush([p, L2(p, p2, .5), p2], [.004, .026, .004].map((w) => w * k * (.6 + .6 * hash(i))), M.snow, clamp(snow * 1.4 - z1 * .4)); }
      for (let i = 0; i < 7; i++) { const u = .27 + i * .077, p = Q(along(O, u)), l = (.035 + .05 * hash(i * 7.1)) * snow * k, w = .013 * k; ice += `<path d="${curve([[p[0] - w, p[1] - w], [p[0], p[1] + l], [p[0] + w, p[1] - w]], true)}" fill="${M.ice}" stroke="${mix(C.beardS, INK, .3)}" stroke-width="${R1(li * .7)}" stroke-linejoin="round"/>`; } }
    const inn = Array.from({ length: 21 }, (_, j) => L[i0 + j]); void inn;
    return shaded(D, C.beard, C.beardS, .06, str) + `<path d="${curve(L.slice(0, i0), co, false)}" fill="none" stroke="${INK}" stroke-width="${R1(lw)}" stroke-linejoin="round" stroke-linecap="round"/>` + line(curve(L.slice(i0), [], false), li * .8, mix(C.beardS, INK, .25)) + ice;
  };
  if (showSkin) {
    let i2 = `<g transform="translate(${R1(-.02 * k * lt)} ${R1(.04 * k)})">${fillP(capD, C.s, .75)}</g>`;
    for (const [b, w] of [[-1, 1], [1, 1 - sm(20, 55, a)]]) { if (a > 112 || w < .05) continue; const [bx, by, br] = b < 0 ? keyed([...G.blushAt, [.38, .1, .06], [.38, .1, .05]], a) : keyed([[-G.blushAt[0][0], G.blushAt[0][1], G.blushAt[0][2]], [.43, G.blushAt[1][1], .05], [.5, .1, .03], [.5, .1, .02], [.5, .1, .02]], a), [px, py] = Pf([bx, by - .02 * X.cheek]); i2 += oval(px, py, br * k * (b > 0 ? .5 + .5 * front : 1), br * .8 * k, C.blush, X.bl * w * .55) + (small || X.bl < .3 ? "" : [0, 1, 2].map((i) => brush([Pf([bx - .035 + .03 * i - .01, by + .026]), Pf([bx - .035 + .03 * i + .012, by - .026])], [li * .7, li * .4], mix(C.blush, C.lip, .35), X.bl * w * .6)).join("")); }
    if (!small && a < 112) { const L = [2, 3, 4, 5, 6].map((i) => { const j = lt * s > 0 ? i : [14, 14, 13, 13, 12][i - 2], d = lt * s > 0 ? -.035 : .035; return P([sk[j][0] + d, lerp(sk[2][1], sk[6][1], (i - 2) / 4)], .12); }); i2 += brush(L, [.002, .014, .018, .012, .002].map((v) => v * k), C.l, .75); }   // the light on the cheekbone
    for (const [key, side] of [["eyeN", -1], ["eyeF", 1]]) { const e = K(key); eyeAt[key] = Pf(e); if (key === "eyeN" ? a > 112 : a > 60) continue; const q = (u, v) => Pf([e[0] - side * u * e[2], e[1] + v]), bg = clamp(G.bag + .25 * pale + .45 * slack);   // the socket: a cut shadow between brow and nose, tired lids of the parents
      i2 += fillP(curve([q(.6, -.085), q(.5, .0), q(.56, .04), q(.78, .02), q(.76, -.09)], [0, 2]), C.s, G.sock) + (bg ? fillP(curve([q(-.44, e[3] * .52), q(-.1, e[3] * .66), q(.4, e[3] * .56), q(.3, e[3] * .56 + .034), q(-.08, e[3] * .66 + .036 + .012 * slack), q(-.42, e[3] * .52 + .02)], [0, 2]), C.s, bg) : ""); }
    const nb = K("nose").map((p) => [...p]); if (G.crook) for (const [i, w] of [[0, .3], [1, 1], [7, 1], [8, .3], [2, -.35], [3, -.35], [4, -.35], [5, -.35], [6, -.35]]) nb[i][0] += G.crook * w * s * front;
    if (a < 112) i2 += `<g transform="translate(${R1(-.028 * k * lt)} ${R1(.032 * k)})">${fillP(curve(nb.map(Pf)), C.s, .7)}</g>`;
    f = shaded(skD, C.f, mix(C.f, C.s, .82), .06, i2);
    const out = (op > .5 ? [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13] : [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]).map((i) => skP[i]); f += line(curve(out, [], false), lw) + (op <= .5 ? brush([skP[11], L2(skP[11], skP[12], .6), skP[12]], [lw, lw * .7, .4], INK) : "");
    if (a < 112) {
      const q = { Pf, k, C, li, lw, small, look: [clamp((o.look?.[0] ?? 0) * s * cr + (o.look?.[1] ?? 0) * sr * s + X.lx * s, -1.15, 1.15), clamp((o.look?.[1] ?? 0) * cr - (o.look?.[0] ?? 0) * sr + X.ly, -1.1, 1.1)], blink: Math.max(clamp(o.blink ?? 0), X.shut), s, lt, a, who, slack, snow, jaw }; let g = "", br = "";
      for (const [key, side] of [["eyeN", -1], ["eyeF", 1]]) { if (key === "eyeF" && a > 60) continue; const lazy = slack && side * s > 0 ? slack : 0, X2 = lazy ? { ...X, open: X.open * (1 - .3 * lazy), low: X.low - .08 * lazy } : X; g += eye(K(key), side, G, X2, q); br += brow(K(key), side, G, X, q); }
      g += wrinkles(X, q, K, a, front, who);
      const nz = nose(nb, keyed([...G.nw, G.nw[2], G.nw[2]], a), q, who), mt = mouth(K("mouth"), X, talk, q, who, t); at.nose = Pf(nb[4]);
      f += who === "dad" ? clip(skD, g) + beardOf() + mt.svg + mt.must + nz + br : clip(skD, g + mt.svg) + nz + br;
      const tv = o.tear ?? X.tear; if (tv > 0 && tv < 1.001) for (const [key, side] of [["eyeN", -1], ["eyeF", 1]]) if (key === "eyeN" || (o.tearSide === "both" && a < 50)) f += tearOf(K(key), side, tv, Pf, k, C);
    } else if (who === "dad") f += beardOf();
  }
  const [mx, my] = K("mouth"); Object.assign(at, { chin: skP[10], mouth: Pf([mx, my]), neckTop: P(K("neck"), -.02) }); at.throat = P([K("neck")[0], .66], 0); at.ear ??= P(K("ear").slice(0, 2)); at.nose ??= at.mouth;
  at.eyeL = (s > 0 ? eyeAt.eyeN : eyeAt.eyeF) ?? P([0, 0]); at.eyeR = (s > 0 ? eyeAt.eyeF : eyeAt.eyeN) ?? P([0, 0]);
  logHead({ owner: o.owner ?? who, head: [o.x, o.y], rot: roll, headH: k, headW: .95 * k, jaw: at.neckTop, neckTop: at.neckTop, neckBase: P([K("neck")[0], K("neck")[1] + .4], -.05), k: 1, view: a < 60 ? "front" : a < 110 ? "side" : "back", hidden: true });
  // the plaits when the head stands alone: they fall straight down, whatever the head does
  let pb = "", pf = ""; if (who === "astrid" && o.plaits !== false) for (const g of [-1, 1]) { const A = P3(g * .37, .2, -.12), L = Array.from({ length: 8 }, (_, i) => { const u = i / 7, z = -g * (.42 + .1 * Math.sin(u * 2.6)) * sy + (-.1 + .26 * u) * cy, x = (g * (.4 + .11 * Math.sin(u * 2.6)) * cy + (-.1 + .26 * u) * sy + (lag * 1.6 + sway * 2) * u) * k; return [lerp(A[0], o.x + x, sm(0, .3, u)), A[1] + u * .84 * k, z > -.04]; }), r = plait(L, .092 * k, { f: C.hair, d: C.hairS, l: C.hairL, tie: C.tie }, lw * .9); pb += r.back; pf += r.front; }
  // seen from behind the neck starts under the hair: a piece of nape closes the gap to the neck of the body
  if (a > 96) { const nk = K("neck"), hw = { dad: .2, mother: .135, astrid: .128, nils: .122 }[who], end = who === "dad" ? .275 : nk[1] - .01, L = [[nk[0] - hw, .02], [nk[0] + hw, .02], [nk[0] + hw, end], [nk[0] - hw, end]].map((p) => P(p, -.05)), l = (i, j) => `M${R1(L[i][0])} ${R1(L[i][1])}L${R1(L[j][0])} ${R1(L[j][1])}`; hairB = `<path d="${l(0, 1)}L${R1(L[2][0])} ${R1(L[2][1])}L${R1(L[3][0])} ${R1(L[3][1])}Z" fill="${C.s}"/><path d="${l(1, 2)}${l(0, 3)}" stroke="${INK}" stroke-width="${R1(lw)}" fill="none"/>` + hairB; }
  const backView = a > 112, F = who === "mother" ? hairB + f + ears + hairF + loose : backView ? hairB + f + (h.ear ? hairF + ears : ears + hairF) : hairB + f + hairF + bf + loose + ears;
  return { back: pb + knotB, front: F + (who === "mother" ? knotF : "") + snowTop + pf, at };
}
// ---------- the eye ----------
function eye([cx, cy, w, h, pr], side, G, X, q) {
  const { Pf, k, C, li, small, who } = q, B = clamp(q.blink), kid = who === "astrid" || who === "nils", tl = kid ? .012 : .008, up = h * .52 * X.open + h * .02, lo = h * .48 * (1 - X.low), c = (u, v) => [cx + side * u * w, cy + v], base = (u) => -tl * u;
  const U = [[-.5 + .06 * pr, 0], [-.41, -.64 - pr * .2], [-.15, -.99], [.15, -.98], [.4, -.62], [.5, 0]], L = [[.5, 0], [.39, .62], [.13, .98], [-.17, .96 + pr * .04], [-.42, .62], [-.5 + .06 * pr, 0]], ha = X.hap, dip = Math.min(h, .125);
  const close = (u) => base(u) + lerp(dip * .34, -dip * .4, ha) * (1 - 4 * u * u) + ha * dip * .2, Up = U.map(([u, v]) => c(u, lerp(base(u) + v * up, close(u), B))), Lo = L.map(([u, v]) => c(u, lerp(base(u) + v * lo, close(u), B * (ha ? 1 : .85)))); let s = "";
  if (B < .97) {
    const D = curve(Up.concat(Lo.slice(1, -1)).map(Pf), [0, 5]); let i0 = fillP(D, C.white) + fillP(curve(Up.concat(U.slice().reverse().map(([u, v]) => c(u, base(u) + v * up * .62))).map(Pf), [0, 5, 6, 11]), C.whiteS, .7);
    const ir = G.irisR * X.iris, ix = cx + q.look[0] * (w * .5 - ir * .7) * .95 + (pr > .5 ? .012 : 0), iy = cy - h * .03 + q.look[1] * h * .3, sq = lerp(1, .6, pr), [x, y] = Pf([ix, iy]);
    i0 += oval(x, y, ir * k * sq, ir * 1.04 * k, INK) + oval(x, y + ir * .12 * k, ir * .82 * k * sq, ir * .8 * k, C.iris) + oval(x, y - ir * .04 * k, ir * .7 * k * sq, ir * .74 * k, E.mouth) + oval(x + ir * .34 * k * q.lt * sq, y - ir * .4 * k, .28 * ir * k * sq, .28 * ir * k, E.glint) + (small ? "" : oval(x - ir * .42 * k * q.lt * sq, y + ir * .46 * k, .13 * ir * k, .13 * ir * k, E.glint, .75)); s += clip(D, i0);
  }
  s += brush(Lo.map(Pf), [.4, .8, .9, .8, .6, .4].map((v) => v * li * (B > .9 ? .15 : 1)), C.line);
  const W = G.lash * k * (1 + .3 * B), e5 = Up[5], wing = who === "mother" ? .6 : .55; s += brush([...Up.slice(0, 5), [e5[0], e5[1] - .003], c(wing, e5[1] - cy - (who === "mother" ? .012 : .002) + .01 * B)].map(Pf), [.25, .7, .95, 1, .95, .65, .08].map((v) => v * W), INK);
  if (!small && B < .6 && !kid) s += brush(U.slice(1, 5).map(([u, v]) => Pf(c(u, base(u) + v * up - .022))), [.1, .8, .8, .1].map((v) => v * li * .8), C.line, .75);   // the fold over the lid
  return s;
}
function brow([cx, cy, w], side, G, X, q) {
  const { Pf, k, C, lw, who } = q, b = G.brow, f = w / G.eyeN[0][2], up = X.open > 1 ? (X.open - 1) * .07 : 0, one = side * q.s < 0, sk = X.sk * (one ? .026 : -.004) + X.cheek * .004 - (one ? 0 : q.slack * .012), p = ([x, y], l, kn = 0) => Pf([cx - side * (x + kn * .022 * X.kn) * f, cy + G.browY + y - l - sk - up + (X.shut - X.hap * X.shut) * .012]), e = who === "dad" ? 1.05 : 1.3;
  const o = p(b.o, X.bo * e), m = p(b.m, X.ba + (X.bi + X.bo) * .4), i = p(b.i, X.bi * e, 1), om = p([(b.o[0] + b.m[0]) / 2, (b.o[1] + b.m[1]) / 2 - .01], X.bo * .75 + X.ba * .7), mi = p([(b.m[0] + b.i[0]) / 2, (b.m[1] + b.i[1]) / 2 - .004], X.bi * .75 + X.ba * .6, .5), L = [o, om, m, mi, i], ww = b.w * k;
  if (who === "nils") return brush(L, [.12, .75, 1, .95, .5].map((v) => v * (ww + li2(k))), C.hairD) + brush(L, [.05, .7, 1, .9, .4].map((v) => v * ww * .8), C.hairS);
  if (who !== "dad") return brush(L, [.12, .75, 1, .95, .5].map((v) => v * ww), who === "mother" ? C.hairD : mix(C.hairS, INK, .42));
  const W = [.3, .9, 1, 1, .72].map((v) => v * ww); let r = brush(L, W.map((v) => v + lw * 1.3), INK) + brush(L, W, C.beard); if (!q.small) for (let j = 0; j < 4; j++) { const u = .12 + j * .22, A = along(L, u), B = along(L, clamp(u + .12)); r += brush([[A[0], A[1] + ww * .22], [B[0], B[1] - ww * .26]], [.012 * k, .002 * k], j % 2 ? C.hairL : C.beardS, .95); }
  if (q.snow > .02) r += brush(L.map(([x, y]) => [x, y - ww * .34]), [.1, .6, .75, .6, .1].map((v) => v * ww * q.snow), M.snow) ;
  return r;
}
const li2 = (k) => .012 * k;
// lines of life: only where the face really folds
function wrinkles(X, q, K, a, front, who) {
  const kid = who === "astrid" || who === "nils"; if (q.small || (kid && X.kn < .1 && X.bi < .03)) return ""; const { Pf, C, li, slack } = q, l = (P, w, op = .85) => brush(P.map(Pf), (P.length === 3 ? [.1, 1, .1] : [.1, 1, .8, .1]).map((v) => v * li * w), C.line, op); let s = "";
  const mx = keyed([0, .21, .36, .36, .36], a), fr = clamp((X.bi + X.ba * .5) * 26), w = lerp(1, .5, sm(20, 80, a)), by = K("eyeN")[1] + G4(who); if (!kid) for (const [y, z] of who === "dad" ? [[-.205, .12], [-.238, .09]] : [[-.17, .09]]) if (fr > .1) s += l([[mx - z * w, y + .012], [mx - z * .3 * w, y - .006], [mx + z * .4 * w, y - .004], [mx + z * w, y + .012]], .9 * fr, .7);
  if (X.kn > .1) for (const g of [-1, 1]) s += l([[mx + g * .02, by - .04], [mx + g * .015, by - .005], [mx + g * .024, by + .026]], X.kn * (kid ? 1.1 : 1));
  if (kid) return s;
  for (const [key, side] of [["eyeN", -1], ["eyeF", 1]]) { if (key === "eyeF" && a > 45) continue; const [cx, cy, wd] = K(key), c = clamp(X.cheek + X.low * .8 + (who === "dad" ? .34 : .0)); for (const [y0, dy, z] of [[-.008, -.026, .24], [.016, .004, .28], [.038, .034, .22]]) if (c > .1) s += l([[cx + side * wd * .6, cy + y0], [cx + side * wd * (.6 + z * .5), cy + y0 + dy * .45], [cx + side * wd * (.6 + z), cy + y0 + dy]], .85 * c); }
  const m = K("mouth"), n = K("nose"), top = who === "dad" ? .12 : .17; for (const g of [-1, 1]) { if (g > 0 && a > 38) continue; const wn = g < 0 ? m[2] : m[3], x0 = (g < 0 ? n[2][0] : n[6][0]) + g * .022, am = who === "dad" ? .55 + .5 * X.cheek + .5 * slack : .35 * X.cheek + (X.ms < -.6 ? .4 : 0); if (am > .1) s += l([[x0, top], [m[0] + g * wn * (1.3 + .3 * X.cheek), lerp(top, m[1], .5)], [m[0] + g * wn * (1.5 + .4 * X.cheek), m[1] + .01 + .03 * slack]], am); }
  return s;
}
const G4 = (who) => (({ dad: DAD, mother: MOTHER, astrid: ASTRID, nils: NILS })[who].browY);
function nose(p, wd, q, who) {
  const { Pf, k, C, lw, small, lt, a } = q, P = p.map(Pf), D = curve(P, [0, 8]), id = uid("n"), dad = who === "dad", c = mix(C.f, C.blush, dad ? .26 : .1), [tx, ty] = L2(P[4], L2(P[2], P[6], .5), .62), r = Math.hypot(P[6][0] - P[2][0], P[6][1] - P[2][1]) / 2; let s = `<clipPath id="${id}"><path d="${D}"/></clipPath><g clip-path="url(#${id})">`;
  if (!dad) s += fillP(D, C.f, sm(18, 45, a)) + fillP(curve([L2(P[2], P[3], .5), P[3], P[4], P[5], L2(P[6], P[5], .5), L2(P[4], [tx, ty], .45)], [0, 4]), mix(C.s, C.blush, .3), .7); else s += fillP(D, C.f) + fillP(curve([P[1], P[2], P[3], P[4], P[5], P[6], P[7], L2(P[7], P[1], .5)]), c, .9) + fillP(curve([L2(P[2], P[3], .2), P[3], P[4], P[5], L2(P[6], P[5], .2), [P[5][0], P[5][1] - .018 * k], [tx + lt * .02 * k, P[4][1] - .035 * k], [P[3][0], P[3][1] - .02 * k]], [0, 4]), mix(C.s, C.blush, .25), .85);
  s += `</g>`; if (!small || dad) s += oval(tx + lt * r * .3, ty - r * (dad ? .3 : .2), r * .26, r * (dad ? .2 : .32), C.l, dad ? .9 : .7);
  const N = 24, L = Array.from({ length: N + 1 }, (_, i) => along(P, i / N)), W = Array.from({ length: N + 1 }, (_, i) => { const x = i / N * 8, j = Math.min(7, Math.floor(x)); return lerp(wd[j], wd[j + 1], x - j) * lw * (dad ? .9 : .8); }); return s + brush(L, W, mix(C.line, INK, dad ? .75 : .45));
}
function mouth([cx, cy, wn, wf], X, talk, q, who, t) {
  const { Pf, k, C, li, lw, a, small, slack } = q, dad = who === "dad", prof = sm(58, 85, a), mo = X.mo * (1 - .3 * talk * (X.lau ? 1 : .4)) + talk * (dad ? .068 : .072), wide = X.mw * (1 - talk * .1), N = 11, up = [], lo = [], share = lerp(.42 + .1 * X.mr, .06, X.lau), bow = X.ms * .04 * (1 - .35 * prof), W = (u) => (u < 0 ? wn : wf) * wide * (1 - X.mr * .28 * clamp(mo * 12)), y0 = cy + X.my - (X.lau * .03);
  for (let i = 0; i < N; i++) { const u = i / (N - 1) * 2 - 1, x = cx + u * W(u), us = u * q.s, b = y0 + bow * (1 - 2 * u * u) - X.sk * .012 * (us < 0 ? -us : -us * .4) + slack * .026 * Math.max(0, us) ** 1.5, f = Math.max(0, 1 - Math.abs(u) ** lerp(2, 2.8, X.lau)) ** .55; up.push([x, b - f * mo * share]); lo.push([x - prof * mo * .22 * f, b + f * mo * (1 - share) * (1 + .12 * X.lau)]); }
  const lipC = mix(C.lip, C.f, dad ? .42 : who === "mother" ? .32 : .55), mid = (N - 1) / 2; let s = "";
  if (mo > .004) {
    const D = curve([...up, ...lo.slice(1, -1).reverse()].map(Pf), X.mr > .55 ? [] : [0, N - 1]), th = Math.min(.04, mo * .32) * clamp(X.te), ty = Math.max(...lo.map((p) => p[1]));
    if (mo > .012) { const w = dad ? .03 : .022; s += fillP(curve([...lo.slice(1, -1).map(([x, y]) => [x, y - .006]), ...lo.slice(1, -1).reverse().map(([x, y], i) => [x, y + w * (1 - ((i - 4) / 5) ** 2)])].map(Pf), [0, 8, 9, 17]), lipC) + (dad ? line(curve(lo.slice(1, -1).map(([x, y], i) => [x, y + w * (1 - ((i - 4) / 5) ** 2)]).map(Pf), [], false), li * .8, mix(C.beardS, INK, .5)) : ""); }
    let i0 = ""; if (mo > .02) { const [tx, tty] = Pf([cx + (wf - wn) * .25 * wide - prof * .03, ty - mo * .05]); i0 += oval(tx, tty, (wn + wf) * .4 * wide * k, mo * .36 * k, C.tongue) + (small ? "" : oval(tx, tty + mo * .08 * k, (wn + wf) * .22 * wide * k, mo * .16 * k, mix(C.tongue, C.l, .3), .6));
      if (th > .003) { const low = (i) => th * (1 - .35 * ((i - mid) / mid) ** 2); i0 += fillP(curve([...up, ...up.slice().reverse().map(([x, y], i) => [x, y + low(i)])].map(Pf), [0, N - 1, N, 2 * N - 1]), C.white) + (small ? "" : line(curve(up.map(([x, y], i) => [x, y + low(i)]).map(Pf), [], false), li * .55, C.whiteS));
        if (who === "nils") { const g = q.s > 0 ? [5.2, 6.7] : [3.3, 4.8], A = (u) => { const i = Math.floor(u), w = u - i; return [lerp(up[i][0], up[i + 1][0], w), lerp(up[i][1], up[i + 1][1], w)]; }, [p1, p2] = g.map(A); i0 += fillP(curve([[p1[0], p1[1] - .01], [p2[0], p2[1] - .01], [p2[0], p2[1] + th * 1.25], [p1[0], p1[1] + th * 1.25]].map(Pf), true), E.mouth); } } }   // the milk tooth that is gone
    s += fillP(D, E.mouth) + clip(D, i0) + line(D, li * 1.2);
  } else {
    s += brush(up.map(Pf), [.15, .5, .8, .95, 1, 1, 1, .95, .8, .5, .15].map((v) => v * .017 * k * (1 + .3 * X.press)), mix(INK, C.lip, .15));
    if (!small && X.press > .1) for (const g of [-1, 1]) { const e = g < 0 ? up[0] : up[N - 1]; s += brush([[e[0] + g * .012, e[1] - .03], [e[0] + g * .026, e[1]], [e[0] + g * .01, e[1] + .032]].map(Pf), [.1, 1.2, .1].map((v) => v * li * X.press), dad ? INK : C.line); }
    const L = [[-.62, .012], [0, .016], [.62, .012], [.4, .04], [0, .05], [-.4, .04]].map(([u, d]) => Pf([cx + u * W(u), y0 + bow * (1 - 2 * u * u) + d * (1 - .45 * X.press)]));
    if (dad) s += fillP(curve(L, [0, 2]), lipC) + line(curve([L[0], L[5], L[4], L[3], L[2]], [], false), li * .75, mix(C.beardS, INK, .5));
    else if (who === "mother") s += fillP(curve(L, [0, 2]), lipC, .85) + (small ? "" : brush([L[5], [L[4][0], L[4][1] + .004 * k], L[3]], [.1, .9, .1].map((v) => v * li), C.line, .7)); else if (!small) s += brush([[-.45, .042], [0, .052], [.45, .042]].map(([u, d]) => Pf([cx + u * W(u), y0 + d])), [.1, 1, .1].map((v) => v * .011 * k), C.s, .9);
  }
  // ---- the moustache rides on the upper lip, cut short, one form with the beard ----
  let mu = ""; if (dad) {
    const lift = mo * share * .7 + X.lau * .008, yM = cy - .052 - lift, one = (g) => { const wd = (g < 0 ? wn : wf * 1.08) * (1 + .12 * (X.mw - .85)), dn = -X.ms * .016 - X.cheek * .016 + (slack && g * q.s > 0 ? .018 * slack : 0), L = [[-.04, -.028], [.42, -.022], [.92, .008], [1.32, .06], [1.5, .115]].map(([u, v], i) => Pf([cx + g * u * wd, yM + v * (1 - .2 * X.cheek) + dn * (i / 4)])), w = [.05, .07, .07, .05, .008].map((v) => v * k * (.2 + .8 * sm(.01, .05, wd))); let r = brush(L, w.map((v) => v + lw * 1.2), mix(C.beardS, INK, .25)) + brush(L, w, mix(C.beard, C.hairL, .12));
      if (!small) { r += brush(L.slice(0, 4).map(([x, y]) => [x, y - .012 * k]), [.002, .013, .011, .002].map((v) => v * k), C.hairL, .9) + brush(L.slice(0, 5).map(([x, y]) => [x, y + .014 * k]), [.002, .011, .012, .01, .002].map((v) => v * k), C.beardS, .95); for (const u of [.2, .42, .64, .82]) { const A = along(L, u); r += brush([[A[0] - g * q.s * .006 * k, A[1] - .02 * k], [A[0] + g * q.s * .014 * k, A[1] + .022 * k]], [.009 * k, .002 * k], C.beardS, .9); } }
      if (q.snow > .02) { r += brush(L.slice(0, 4).map(([x, y]) => [x, y - .02 * k]), [.004, .022, .024, .004].map((v) => v * k * q.snow), M.snow, .95); for (const [u, l] of [[.93, .02]]) {   /* no icicles over the lips: they read as fangs */ const p0 = along(L, u), w0 = .012 * k, y1 = p0[1] + .022 * k; r += `<path d="${curve([[p0[0] - w0, y1 - w0], [p0[0], y1 + l * k * q.snow], [p0[0] + w0, y1 - w0]])}" fill="${M.ice}" stroke="${mix(C.beardS, INK, .3)}" stroke-width="${R1(li * .7)}" stroke-linejoin="round"/>`; } } return r; };
    mu = one(1) + one(-1); void t;
  }
  return { svg: s, must: mu };
}
function tearOf([cx, cy, w, h], side, v, Pf, k, C) {
  const wl = Math.min(1, v / .3), y0 = cy + h * .46, x0 = cx + side * w * .08; if (v <= .3) { const p = Pf([x0, y0]), r = .02 * k * wl; return `<path d="M${R1(p[0] - r * 2.6)} ${R1(p[1] - r * .9)}Q${R1(p[0])} ${R1(p[1] + r * 1.7)} ${R1(p[0] + r * 2.6)} ${R1(p[1] - r * .9)}Q${R1(p[0])} ${R1(p[1] + r * .2)} ${R1(p[0] - r * 2.6)} ${R1(p[1] - r * .9)}Z" fill="${E.tear}" opacity=".95"/>`; }
  const u = (v - .3) / .7, y = lerp(y0 + .03, .42, u * u * .6 + u * .4), x = cx + side * w * (.08 + .14 * u), r = .026 * (u > .85 ? (1 - u) / .15 : 1), q = (dx, dy) => Pf([x + dx * r, y + dy * r]); return brush([Pf([x0, y0]), Pf([x - side * .004, (y + y0) / 2]), q(0, -1)], [.004, .01, .008].map((z) => z * k * (1 - u * .4)), E.tear, .6) + (r > .001 ? `<path d="${curve([q(0, -2.4), q(.75, -.4), q(.8, .6), q(0, 1.2), q(-.8, .6), q(-.75, -.4)], [0])}" fill="${E.tear}" stroke="${mix(C.s, INK, .3)}" stroke-width="${R1(.006 * k)}"/>` : "");
}
export const dadHead = (o) => head(o, DAD);
export const motherHead = (o) => head(o, MOTHER);
export const astridHead = (o) => head(o, ASTRID);
export const nilsHead = (o) => head(o, NILS);
