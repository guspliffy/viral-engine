// The coin game: THE HEADS. mioHead (10: round face, straight black bob with a fringe, yellow star clip on HER left, very big dark eyes), yuiHead (14: slim oval face, centre parting, loose strands, light grey-brown eyes with much white; o.dead = the same girl afterwards). K1, 25 Dec 2026.
// ============================== USAGE ==============================
//   import { mioHead, yuiHead, KO_EXPR } from "./folklore/cast/ko-heads.mjs";      per frame KL.resetIds(); KL.mood(..) first. The shot writer does not call this file: legend-ko-people.mjs does.
//   mioHead({ x, y, k, yaw, pitch, roll, expr, look, talk, blink, tear, under, top, fringe, hairLift, sweat, t, seed }) -> { back, front, at }      draw: back, body, front
//   x, y = head centre (px; the line of the eyes), k = px from crown to chin WITHOUT the hair (hair stands .23 above it). yaw + = faces screen right, -90..90 and 130..180 from behind. pitch + = looks down (-26..26). roll + = tips clockwise, any angle.
//   expr: a name | { from, to, u } (a blend: ALWAYS use it for a change) | { name, ...fields of B0 }
//     mio  calm ask stopped hurt sniff laugh shock screamShut glaze small relief hope smileGoes ({ name: "smileGoes", step: 0..3 }: mouth, cheeks, eyes) cry down frozen side alone
//     yui  calm scared fakeSmile clench jerked pretend caught laugh shock notBreathing oh tooLoud swallow seen soft beg gentle
//   talk 0..1 opens the mouth of every expression; blink 0..1; look [x, y] SCREEN directions -1..1 (added to the expression's own look unless lookAbs)
//   tear 0..1: .3 = it stands in the eye, 1 = it has run down to the jaw (undefined = the expression's own)      sweat 0..1 a drop at the temple
//   under 0..1 light from below (default 1, .35 in the moon), top 0..1 light from straight above (default 0, 1 in the moon)
//   MIO: fringe 0..1 = it jumps (a drop hits).   hairLift { x, y, a } = breath from the screen point x, y lifts the locks near it (a 0..1)
//   light 1 | -1: the candle stands at screen right / left (default 1; MIO views -1, YUI views 1)
//   YUI: strands lag with past(t) -> { x, y, roll }.   dead: true = pale skin, black eyes with one tiny light; hang: deg = where "down" is for loose strands (screen, 90 = down)
//   at (screen px) = { crown, top (hair), hairline, chin, mouth, nose, eyeL, eyeR, earL, earR (screen left / right), neckTop, neck (its base), braidRoot, star }
// ===================================================================
import * as KL from "../../legend-ko-look.mjs";
import { logHead } from "../../limbs.mjs";
import { sm, curve, line, fillP, brushD as brushDT, blinkAt } from "./tu-heads.mjs";   // the pen only
export { blinkAt, curve, line, fillP, sm };
const { M, E, INK, lerp, clamp, hash, mix, uid } = KL, D2R = Math.PI / 180, TAU = Math.PI * 2, R1 = (v) => { const q = Math.round(v * 10) / 10; return Object.is(q, -0) ? 0 : q; };
const op1 = (o) => (o < 0.995 ? ` opacity="${Math.round(o * 100) / 100}"` : ""), oval = (x, y, rx, ry, c, op = 1, rot = 0) => (op <= .01 ? "" : `<ellipse cx="${R1(x)}" cy="${R1(y)}" rx="${R1(rx)}" ry="${R1(ry)}" fill="${c}"${op1(op)}${rot ? ` transform="rotate(${R1(rot)} ${R1(x)} ${R1(y)})"` : ""}/>`);
const L2 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)], wrap = (v) => ((v + 540) % 360 + 360) % 360 - 180;
const clipG = (d, inner) => { if (!inner) return ""; const id = uid("h"); return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`; };
// a stroke thin at both ends = one lens; many of them in one path = `lens(P, w)` returns only d
export const lens = (P, w) => {
  const a = P[0], d = P[P.length - 1], g = (p, x, y) => { const q = R1(p[0] - x), h = R1(p[1] - y); return `${q}${h < 0 ? "" : " "}${h}`; }, X = R1(a[0]), Y = R1(a[1]);
  let C1, C2; if (P.length === 2) { C1 = L2(a, d, .33); C2 = L2(a, d, .67); } else if (P.length === 3) { const m = P[1], q = [2 * m[0] - (a[0] + d[0]) / 2, 2 * m[1] - (a[1] + d[1]) / 2]; C1 = L2(a, q, .667); C2 = L2(d, q, .667); } else { const [, b, c] = P; C1 = [0, 1].map((i) => (-5 * a[i] + 18 * b[i] - 9 * c[i] + 2 * d[i]) / 6); C2 = [0, 1].map((i) => (2 * a[i] - 9 * b[i] + 18 * c[i] - 5 * d[i]) / 6); }
  const l = Math.hypot(d[0] - a[0], d[1] - a[1]) || 1, n = [-(d[1] - a[1]) / l * w * .66, (d[0] - a[0]) / l * w * .66], o = (p, e) => [p[0] + n[0] * e, p[1] + n[1] * e], dx = R1(X + R1(d[0] - X)), dy = R1(Y + R1(d[1] - Y));
  return `M${X} ${Y}c${g(o(C1, 1), X, Y)} ${g(o(C2, 1), X, Y)} ${g(d, X, Y)}c${g(o(C2, -1), dx, dy)} ${g(o(C1, -1), dx, dy)} ${g(a, dx, dy)}z`;
};
export const brush = (P, ws, col, op = 1) => fillP(P.length <= 4 && Math.max(ws[0], ws[ws.length - 1]) <= .26 * Math.max(...ws) ? lens(P, Math.max(...ws)) : brushDT(P, ws), col, op);
// a pot of strokes: put(color, d) then flush() writes one path per colour
export const pot = () => { const S = new Map(); return { put(c, d, op = 1) { const q = c + "|" + op; S.set(q, (S.get(q) ?? "") + d); }, flush() { const o = [...S].map(([q, d]) => { const [c, op] = q.split("|"); return fillP(d, c, +op); }).join(""); S.clear(); return o; } }; };

// ---------- key drawings, hh, origin = head centre (the eyes), chin .5, at yaw 0, 40, 85, 130, 180
const YAWS = [0, 40, 85, 130, 180];
const keyed = (T, a) => { let i = 0; while (i < YAWS.length - 2 && a > YAWS[i + 1]) i++; const u = clamp((a - YAWS[i]) / (YAWS[i + 1] - YAWS[i])), G = (p, q) => (Array.isArray(p) ? p.map((v, j) => G(v, q[j])) : lerp(p, q, u)); return G(T[i], T[i + 1] ?? T[i]); };
// skin: 0 top far 1 forehead 2 brow 3 eye 4 cheekbone 5 under the nose 6 upper lip 7 mouth 8 lower lip 9 chin front 10 chin 11 jaw 12 jaw corner 13 before the ear 14 temple 15 top near
const face = (H) => H.concat([[-H[9][0], H[9][1]], [-H[7][0], H[7][1]], [-H[4][0], H[4][1]], [-H[2][0], H[2][1]], [-H[0][0], H[0][1]]]);
const backs = (w) => [[[.33, -.3], [.39, -.15], [.41, -.03], [.42, .06], [.425, .13], [.42, .2], [.41, .26], [.395, .3], [.365, .335], [.32, .37], [.25, .385], [.17, .37], [.13, .34], [.12, .25], [.16, .0], [.25, -.28]], [[.3, -.3], [.35, -.15], [.36, -.03], [.36, .06], [.36, .13], [.35, .2], [.34, .24], [.33, .26], [.32, .28], [.3, .3], [.28, .3], [.27, .3], [.26, .28], [.25, .2], [.25, .0], [.25, -.28]]].map((T) => T.map(([x, y]) => [x * w, y]));
const P_NOSE = [Array(9).fill([.4, .16]), Array(9).fill([.35, .16])], pM = [[.4, .3, .03, .01], [.35, .3, .02, .01]];
const MIO = {
  id: "mio", skin: [
    face([[.22, -.56], [.355, -.24], [.38, -.08], [.386, .03], [.392, .12], [.384, .195], [.356, .272], [.302, .345], [.218, .413], [.115, .465], [0, .486]]),
    [[.3, -.54], [.4, -.24], [.41, -.09], [.394, .02], [.425, .12], [.424, .195], [.404, .262], [.376, .33], [.326, .4], [.236, .468], [.1, .5], [-.05, .462], [-.17, .385], [-.25, .2], [-.23, -.04], [-.05, -.56]],
    [[.3, -.52], [.392, -.25], [.405, -.1], [.378, .0], [.398, .1], [.4, .18], [.418, .245], [.392, .295], [.402, .342], [.378, .42], [.262, .49], [.12, .462], [.01, .39], [-.07, .22], [-.05, -.02], [.08, -.54]], ...backs(1)],
  Z: [.42, .3, .03], eye: [.206, .01, .186, .143], irisR: .066, lash: .019, flick: 0,
  nose: [[[-.016, .08], [-.02, .13], [-.057, .182], [-.049, .213], [0, .228], [.049, .213], [.057, .182], [.02, .13], [.016, .08]], [[.19, .07], [.195, .13], [.165, .18], [.175, .21], [.225, .225], [.275, .209], [.287, .174], [.252, .125], [.225, .06]], [[.35, .05], [.345, .11], [.335, .17], [.347, .204], [.394, .217], [.45, .2], [.461, .166], [.424, .115], [.39, .02]], ...P_NOSE],
  nw: [[0, 0, .12, .4, 0, .4, .12, 0, 0], [0, 0, .1, .55, .6, .8, .62, .12, 0], [0, 0, .1, .55, .9, 1, 1, 1, .8]], nost: [[-.032, .207, .032, .207], [.2, .207, .252, .204], [.388, .202, .43, .19], [.4, .2, .4, .2], [.4, .2, .4, .2]], hatch: .125,
  mouth: [[0, .328, .092, .092], [.225, .33, .09, .06], [.372, .318, .084, .016], ...pM], lips: [.012, .02], ear: [[-.435, .1, .9], [-.262, .13, 1.0], [-.07, .12, 1.2], [.16, .12, 1.1], [.43, .11, 1.0]], earF: [[.435, .1, .9], [.42, .1, .5], [.3, .1, .4], [-.3, .11, .7], [-.43, .11, 1.0]], earR: .112,
  brow: { y: -.118, o: [-.112, .02], m: [-.012, -.006], i: [.104, -.004], w: .021 }, blush: [.25, .15, .1],
  neck: [[0, .42], [-.02, .42], [-.06, .38], [-.03, .38], [0, .38]], neckW: .165,
  hair: { rx: .53, rz: .49, zc: -.075, yc: -.1, ry: .615, prof: [[-.1, 1], [.08, 1.03], [.24, 1.03], [.36, .985], [.47, .9]] },
};
const YUI = {
  id: "yui", skin: [
    face([[.2, -.6], [.305, -.27], [.335, -.09], [.338, .02], [.336, .1], [.322, .185], [.292, .268], [.248, .34], [.182, .414], [.092, .478], [0, .502]]),
    [[.3, -.56], [.352, -.32], [.362, -.11], [.346, -.005], [.372, .09], [.368, .18], [.352, .255], [.33, .325], [.29, .395], [.21, .474], [.1, .504], [-.03, .455], [-.13, .36], [-.205, .16], [-.195, -.07], [-.05, -.6]],
    [[.28, -.54], [.352, -.32], [.376, -.14], [.345, -.02], [.355, .1], [.36, .185], [.4, .256], [.372, .312], [.388, .358], [.366, .44], [.265, .502], [.12, .448], [.03, .37], [-.05, .19], [-.03, -.06], [.08, -.58]], ...backs(.88)],
  Z: [.375, .29, .03], eye: [.184, .004, .19, .16], irisR: .047, lash: .019, flick: 0,
  nose: [[[-.02, .03], [-.024, .11], [-.058, .186], [-.05, .222], [0, .24], [.05, .222], [.058, .186], [.024, .11], [.02, .03]], [[.17, .03], [.177, .12], [.148, .188], [.158, .226], [.216, .242], [.278, .225], [.296, .186], [.254, .1], [.225, .02]], [[.315, .01], [.31, .11], [.308, .182], [.324, .224], [.374, .238], [.436, .22], [.452, .174], [.412, .09], [.362, .0]], ...P_NOSE],
  nw: [[0, 0, 0, .08, 0, .08, 0, 0, 0], [0, 0, 0, .35, .35, .65, .72, .3, 0], [0, 0, .3, .7, .9, 1, 1, 1, .8]], nost: [[-.032, .224, .032, .224], [.184, .226, .262, .222], [.376, .222, .42, .21], [.4, .2, .4, .2], [.4, .2, .4, .2]], hatch: .13,
  mouth: [[0, .335, .108, .108], [.226, .335, .104, .068], [.354, .314, .092, .014], ...pM], lips: [.011, .019], ear: [[-.385, .07, .92], [-.225, .1, 1.0], [-.045, .1, 1.14], [.14, .1, 1.0], [.38, .09, .9]], earF: [[.385, .07, .92], [.37, .08, .42], [.3, .08, .4], [-.3, .09, .6], [-.38, .09, .9]], earR: .112,
  brow: { y: -.152, o: [-.118, .022], m: [-.01, -.006], i: [.112, -.004], w: .018 }, blush: [.215, .17, .09],
  neck: [[0, .44], [-.01, .44], [-.05, .4], [-.03, .4], [0, .4]], neckW: .145,
  hair: { rx: .505, rz: .475, zc: -.075, yc: -.14, ry: .55, prof: [[-.14, 1], [.04, 1], [.18, .97], [.32, .88], [.44, .72], [.56, .5]] },
};

// ---------- expressions. open = upper lid, low = lower lid up, bi bo ba = brow inner / outer / arch up, kn = brows together, mo = mouth open, ms = smile, mw = width, mr = round, sq = one corner up, shut = lids closed, arc = closed lids bow up (laughing), press = lips pressed, bl = blush,
//            te = teeth, clen = clenched teeth, tr = the face trembles, iris, tear, cheek = cheeks push up, band = the shadow comes down over the eyes, crs = creases round pressed eyes, lq = lips quiver, nw = wet nose, lx ly = own look, dull = no light in the eyes, hold = no own blink ----------
export const B0 = { open: .95, low: 0, bi: 0, bo: 0, ba: 0, kn: 0, mo: 0, ms: 0, mw: .8, mr: 0, my: 0, sq: 0, shut: 0, arc: 0, press: 0, bl: .7, te: 0, clen: 0, tr: 0, lx: 0, ly: 0, iris: 1, tear: 0, cheek: 0, band: .25, crs: 0, lq: 0, nw: 0, dull: 0, hold: 0 };
const X0 = {
  mio: {
    calm: { open: .86, bi: .008 }, ask: { open: 1.1, bi: .046, bo: -.012, mo: .042, ms: -.42, mw: .92, te: .6, tear: 1, tr: .15, bl: .85 }, stopped: { open: 1.08, bi: .03, mo: .018, ms: -.2, mw: .66, iris: .96, tear: .3, bl: .6 },
    hurt: { open: .98, low: .04, bi: .06, bo: -.02, kn: .35, ms: -.6, mw: .92, press: .1, tear: 1, bl: .9, lq: .5 }, sniff: { open: 1.02, low: .06, bi: .022, bo: -.006, kn: .2, ms: -.12, mw: .56, mr: .3, press: .25, tear: .3, nw: 1, bl: 1 },
    laugh: { shut: 1, arc: 1, bi: .03, bo: .006, ba: .02, mo: .15, ms: .85, mw: 1.18, te: 1, cheek: 1, tear: 1, bl: 1.1 }, shock: { open: 1.34, low: -.14, bi: .056, bo: .012, ba: .014, mo: .115, ms: -.25, mw: .8, mr: .55, te: .3, iris: .74, tr: .5, tear: .3, bl: .45, hold: 1 },
    screamShut: { shut: 1, arc: .3, low: .3, bi: .034, bo: -.03, kn: 1.2, ms: -.3, mw: .78, press: 1.3, my: -.012, crs: 1, tear: 1, tr: 1, bl: 1.1, cheek: .5 }, glaze: { open: .84, low: .0, bi: .012, bo: -.014, mo: .014, mw: .6, iris: 1.14, bl: .2, tear: .3, dull: 1, hold: 1, band: .75 },
    small: { open: .9, low: .0, bi: .062, bo: -.026, ms: -.3, mw: .6, ly: .75, tear: .3, bl: .7 }, relief: { open: .78, low: .28, bi: .044, bo: -.012, mo: .055, ms: .6, mw: .98, te: .8, cheek: .55, tear: 1, bl: 1 },
    hope: { open: 1.0, low: .36, bi: .044, bo: .006, ba: .022, mo: .1, ms: 1, mw: 1.3, te: 1, cheek: .95, bl: 1.25, iris: 1.12, tear: .3 }, smileGoes: {}, cry: { open: .72, low: .26, bi: .066, bo: -.026, kn: .6, mo: .062, ms: -.85, mw: 1.04, te: .6, tear: 1, lq: 1, bl: 1.1, tr: .5 },
    down: { open: .84, low: .0, bi: .06, bo: -.026, mo: .012, ms: -.3, mw: .62, ly: 1, iris: .98, tear: .3, bl: .6 }, frozen: { open: 1.3, low: -.1, bi: .048, bo: .0, ms: -.25, mw: .62, press: .3, iris: .72, bl: .3, tr: .25, tear: .3, hold: 1, band: .6 },
    side: { open: 1.22, low: -.06, bi: .046, bo: -.004, mo: .014, ms: -.2, mw: .56, iris: .82, lx: -.95, ly: .12, bl: .35, tear: .3, tr: .3, hold: 1, band: .5 }, alone: { open: 1.02, low: .06, bi: .066, bo: -.022, mo: .03, ms: -.5, mw: .82, te: .4, tear: 1, tr: .3, bl: .6, iris: .95 },
  },
  yui: {
    calm: { open: .78, bi: .01, bl: .4 }, scared: { open: 1.2, low: -.12, bi: .05, bo: -.006, ba: .004, kn: .4, mo: .03, ms: -.18, mw: .72, iris: .84, ly: -.95, bl: .15, tr: .4, band: 1, hold: 1 },
    fakeSmile: { open: 1.14, low: -.12, bi: .062, bo: -.014, kn: .6, ms: .46, mw: .86, press: .1, iris: .94, ly: -.9, bl: .15, tr: .35, band: 1, hold: 1 }, clench: { open: 1.12, low: .12, bi: .02, bo: .0, kn: 1, mo: .05, ms: -.35, mw: 1.12, clen: 1, iris: .92, ly: .8, bl: .5, tr: 1, band: .8, hold: 1 },
    jerked: { open: 1.3, low: -.06, bi: .036, bo: -.01, kn: .8, mo: .11, ms: -.45, mw: 1.0, te: 1, iris: .84, bl: .2, tr: .7, band: .9, hold: 1 }, pretend: { open: .9, low: .06, bi: .03, bo: -.004, ms: .3, mw: .84, iris: .9, bl: .3, band: .7 },
    caught: { open: 1.28, low: -.04, bi: .03, bo: .024, ba: .024, mo: .05, ms: .05, mw: .7, mr: .3, te: .5, iris: .84, bl: 1, sq: .6, band: .35 }, laugh: { shut: 1, arc: 1, bi: .034, bo: .01, ba: .02, mo: .16, ms: .85, mw: 1.14, te: 1, cheek: 1, tear: .3, bl: 1, band: .15 },
    shock: { open: 1.4, low: -.16, bi: .05, bo: .012, ba: .01, mo: .13, ms: -.2, mw: .78, mr: .6, te: .4, iris: .62, bl: .1, tr: .6, band: .9, hold: 1 }, notBreathing: { open: 1.2, low: -.04, bi: .03, bo: -.002, mo: .034, ms: -.12, mw: .62, iris: .82, bl: .15, band: .85, hold: 1 },
    oh: { open: .86, low: .0, bi: .06, bo: -.024, ms: -.26, mw: .7, mo: .016, ly: .8, iris: 1.12, bl: .5, band: .5, tear: .3, lq: .3, hold: 1 }, tooLoud: { open: 1.24, low: .0, bi: .044, bo: .02, ba: .016, mo: .06, ms: .32, mw: 1.0, te: 1, iris: .86, bl: .6, band: .5 }, swallow: { open: .86, low: .08, bi: .036, bo: -.012, kn: .3, ms: -.15, mw: .62, press: .9, lx: .7, ly: .3, bl: .5, band: .6 },
    seen: { open: 1.26, low: -.08, bi: .042, bo: .004, kn: .5, mo: .055, ms: -.3, mw: .82, te: .7, iris: .84, ly: .7, bl: .2, tr: .4, band: .9, hold: 1 }, soft: { open: .74, low: .16, bi: .064, bo: -.026, ms: .4, mw: .84, tear: .3, iris: 1.16, bl: .7, band: .35 },
    beg: { open: .98, low: .2, bi: .078, bo: -.028, kn: .6, mo: .075, ms: -.7, mw: 1.0, te: .9, tear: 1, tr: .8, bl: .7, lq: 1, iris: 1.12, band: .5 }, gentle: { open: .82, low: .2, bi: .036, bo: -.02, ms: .62, mw: 1.0, cheek: .1, bl: 0, band: .2, hold: 1 },
  },
};
export const KO_EXPR = X0;
export function expression(e, who) {
  const T = X0[who], named = (n) => { if (!T[n]) throw new Error(`ko-heads: ${who} has no expr "${n}" (have ${Object.keys(T).join(", ")})`); return { ...B0, ...T[n] }; };
  const one = (q) => {
    if (q == null) return named("calm"); if (typeof q === "string") return q === "smileGoes" ? one({ name: q, step: 0 }) : named(q);
    if (q.from !== undefined) { const a = one(q.from), b = one(q.to), o = {}; for (const z in B0) o[z] = lerp(a[z], b[z], clamp(q.u ?? 0)); return o; }
    if (q.name === "smileGoes") { const s = clamp(q.step ?? 0, 0, 3), a = named("hope"), b = named("hurt"), g = { mouth: ["mo", "ms", "mw", "te", "press", "lq"], cheek: ["cheek", "low", "bl", "tr", "tear"], eyes: ["bi", "bo", "ba", "kn", "open", "iris", "band"] }, o = { ...a }; Object.values(g).forEach((L, i) => { const u = sm(0, 1, clamp(s - i)); for (const z of L) o[z] = lerp(a[z], b[z], u); }); return { ...o, ...q }; }
    return { ...named(q.name ?? "calm"), ...q };
  };
  return one(e);
}
export const holdOf = (e, who) => expression(e, who).hold;
const colours = (who, dead) => {
  let [f, s, l, lip, blush, h, hs, hl] = dead ? [M.dskin, M.dskinS, M.dskinL, M.dlip, M.dskinS, M.yhair, M.yhairS, M.yhairL] : who === "mio" ? [M.mskin, M.mskinS, M.mskinL, M.mlip, M.mblush, M.mhair, M.mhairS, M.mhairL] : [M.yskin, M.yskinS, M.yskinL, M.ylip, M.yblush, M.yhair, M.yhairS, M.yhairL];
  if (!dead) { f = mix(f, blush, .13); l = mix(l, f, .22); } return { f, s, l, lip, blush, line: mix(s, INK, .55), deep: mix(s, INK, .28), hair: mix(hs, E.vig, .55), hairM: mix(h, hl, .38), hairS: mix(hs, E.vig, .75), hairL: mix(h, hl, .95), hairH: mix(hl, l, .3), hairW: mix(h, mix(s, l, .3), .52), white: dead ? E.hole : M.white, whiteS: dead ? E.hole : mix(s, M.white, .5), iris: who === "mio" ? mix(E.iris, E.pupil, .38) : mix(E.irisY, mix(hl, M.white, .55), .5), dark: mix(lip, INK, .85), tongue: mix(lip, blush, .5) };
};

function head(o, G) {
  const who = G.id, mio = who === "mio", dead = !!o.dead, k = o.k ?? 200, t = o.t ?? 0, seed = o.seed ?? 1, X = expression(o.expr, who), C = colours(who, dead), talk = clamp(o.talk ?? 0), small = k < 130, tiny = k < 70, md = KL.moodNow(), mo = md.b === "moon" ? md.u : 0, moA = md.a === "moon" ? 1 - md.u + mo : mo;
  const top = clamp(o.top ?? moA), under = clamp(o.under ?? lerp(1, .15, moA)), yaw = wrap(o.yaw ?? 0), s = yaw < 0 ? -1 : 1, a = Math.abs(yaw), pitch = clamp(o.pitch ?? 0, -30, 30), roll = (o.roll ?? 0) + (X.tr ? Math.sin(t * 43 + seed) * .35 * X.tr : 0), cr = Math.cos(roll * D2R), sr = Math.sin(roll * D2R), sp = Math.sin(pitch * D2R) * .85, cy = Math.cos(yaw * D2R), sy = Math.sin(yaw * D2R), ca = Math.cos(a * D2R), sa = Math.sin(a * D2R);
  const scr = (x, y) => [o.x + (x * cr - y * sr) * k, o.y + (x * sr + y * cr) * k], P = ([x, y], z = 0) => scr(x * s, y + sp * z), P3 = (Xx, Y, Z) => { const x = Xx * cy + Z * sy, z = -Xx * sy + Z * cy, p = scr(x, Y + sp * z); p.push(z); return p; };
  // the face as a surface: x, y as they are drawn from the front -> the screen. x is counted toward the far side when she turns
  const [zr, zd, z0] = G.Z, depth = (x, y) => zd * Math.sqrt(Math.max(.04, 1 - (x / zr) ** 2)) * (1 - .22 * Math.max(0, y - .1) ** 1.2) + z0, cLim = keyed(G.skin, a)[3][0] - .012, soft = (x) => { const m = cLim - .11, q = sm(5, 28, a) * (a < 112 ? 1 : 0); return x > m && q ? lerp(x, m + .11 * Math.tanh((x - m) / .11), q) : x; }, fx = (x, z) => soft(x * ca + z * sa), F3 = (x, y, dz = 0) => { const z = depth(x, y) + dz; return scr(fx(x, z) * s, y + sp * (z * ca - x * sa) * .8); }, faces = (x) => { const e = .02; return (fx(x + e, depth(x + e, 0)) - fx(x - e, depth(x - e, 0))) / (2 * e); };
  const zf = (y) => .38 * Math.sqrt(Math.max(.05, 1 - (y / .75) ** 2)) * (.35 + .65 * Math.max(0, ca)) + .04, Pf = (p) => P(p, zf(p[1])), K = (q) => keyed(G[q], a), lw = Math.max(tiny ? 2 : 3, .0155 * k), li = Math.max(1.2, .0085 * k), at = {}, ink = pot();
  const lag = o.past ? clamp((o.past(t - .1).x - o.past(t).x) / k * .8, -.14, .14) + clamp(((o.past(t - .1).roll ?? 0) - (o.past(t).roll ?? 0)) * .012, -.1, .1) : 0, lagY = o.past ? clamp((o.past(t - .1).y - o.past(t).y) / k * .6, -.1, .1) : 0, sway = Math.sin(t * 1.7 + seed) * .006;
  // ---- skin: the jaw drops with the mouth ----
  const sk = K("skin").map((p) => [...p]), jaw = talk * .026 + X.mo * .3 - X.press * .006; for (const [i, w] of [[7, .15], [8, .5], [9, .95], [10, 1], [11, .8], [12, .3]]) sk[i][1] += jaw * w; if (X.cheek > .05 || X.crs) for (const [i, w] of [[4, .5], [5, 1], [6, .7], [13, .8]]) sk[i][0] += (i === 13 && a < 60 ? -1 : 1) * .012 * w * Math.max(X.cheek, X.crs * .6);
  const skz = [.36, .3, .16, .14, .13, .13, .14, .15, .16, .18, .22, .26, .2, .1, .02, .3], skP = sk.map((p, i) => P(p, skz[i] * (a > 100 ? .4 : 1))), skD = curve(skP, [0, 15]), showSkin = a < 146;
  const cN = scr(0, .5), cT = scr(0, -.42), lg = uid("g"), gr = (stops) => `<linearGradient id="${lg}" gradientUnits="userSpaceOnUse" x1="${R1(cN[0])}" y1="${R1(cN[1])}" x2="${R1(cT[0])}" y2="${R1(cT[1])}">${stops.map(([q, c]) => `<stop offset="${q}" stop-color="${c}"/>`).join("")}</linearGradient>`;
  const lit = mix(C.f, C.l, .85 * under), hi = mix(C.f, C.s, .34 * under), skinG = gr([[0, mix(lit, C.s, .3 * top)], [.3, mix(mix(C.f, C.l, .4 * under), C.f, top)], [.55, C.f], [1, mix(hi, C.l, .5 * top)]]), skinF = `url(#${lg})`;
  // ---- hair: a shell in true 3-D, so nothing jumps when the head turns. th = round the head (0 = her nose, + = HER left = our right from the front) ----
  const h = G.hair, prof = (y) => { if (y < h.yc) return Math.sqrt(Math.max(0, 1 - ((h.yc - y) / h.ry) ** 2)); const T = h.prof; let i = 0; while (i < T.length - 2 && y > T[i + 1][0]) i++; const u = (y - T[i][0]) / (T[i + 1][0] - T[i][0]); return lerp(T[i][1], T[i + 1][1], Math.max(0, u)); }, up = h.yc - h.ry;
  const at3 = (th, y, out = 0) => { const c = prof(y) + out, q = th * D2R, q0 = wrap(th), w = Math.abs(q0); return P3(h.rx * c * Math.sin(q), y, h.zc + h.rz * c * Math.cos(q) - .15 * sm(-.3, -.06, y) * sm(18, 40, w) * (1 - sm(62, 92, w)) * (q0 * s < 0 ? sm(0, 30, a) * (1 - sm(95, 118, a)) : 0)); }, tR = Math.atan2(h.rx * cy, h.rz * sy) / D2R, tL = tR - 180;
  const lift = o.hairLift && o.hairLift.a > .001 ? o.hairLift : null, blow = (p, w = 1) => { if (!lift) return p; const dx = p[0] - lift.x, dy = p[1] - lift.y, d = Math.hypot(dx, dy) / k, q = lift.a * w * Math.exp(-((d / .42) ** 2)); return [p[0] + q * (dx / (d * k || 1) * .2 + .05 * s) * k, p[1] + q * (dy / (d * k || 1) * .1 - .13 - .03 * Math.sin(t * 21 + th0(p))) * k, p[2]]; }, th0 = (p) => (p[0] + p[1]) * .02;
  const fr = clamp(o.fringe ?? 0), fj = (i) => fr * (.05 + .055 * hash(i * 3.3 + 1));
  // locks of the lower edge: [th0, th1, y at th0, y at th1, depth of the slit after it, kind (0 blunt, 1 pointed)]
  const LOCKS = mio ? mioLocks(fj) : yuiLocks();
  const hemOf = (list, lo, hi) => { const pts = [], cor = []; list.forEach(([a0, a1, y0, y1, slit, kind, out = 0], i) => { if (a1 <= lo + .01 || a0 >= hi - .01) return; const c = (v) => clamp(v, lo, hi), put = (th, y, o2, corner, w) => { const p = blow(at3(c(th), y, o2), w); if (corner) cor.push(pts.length); pts.push(p); }, w = a1 - a0, sg = Math.sin(t * 1.3 + i) * .003;
      if (kind === 2) { put(a0, y0, out, false, .3); put((a0 + a1) / 2, (y0 + y1) / 2 - .006, out, false, .3); if (hi < a1 + .01) put(a1, y1, out, false, .3); }
      else if (kind === 3) { const f = a0 < 0 ? 1 : 0, y = Math.max(y0, y1) + sg, q = f ? [[.1, -.04], [.45, -.006], [.86, .008]] : [[.14, .008], [.55, -.006], [.9, -.04]]; q.forEach(([v, d]) => put(a0 + w * v, y + d, out, d > 0, .9)); }   // a broad soft lock, its tip bent to the face
      else if (kind === 0) { const e = .1 + .1 * hash(i * 6.1); put(a0 + w * e, y0, out, true, .4); put(a0 + w * .5, (y0 + y1) / 2 + .004, out, false, .4); put(a1 - w * (.26 - e), y1, out, true, .4); }
      else { put(a0 + w * .08, lerp(y0, y1, .1) - .055, out, false, .6); put(a0 + w * (.35 + .3 * hash(i * 1.9)), Math.max(y0, y1) + sg, out + .012, true, 1.1); put(a1 - w * .1, lerp(y0, y1, .9) - .05, out, false, .6); }
      if (slit) put(a1, Math.min(y0, y1) - slit, out, kind !== 3 || slit > .03, .3); }); return { pts, cor }; };
  const edgeY = (list, th) => { const v = list === LOCKS.back ? (wrap(th) < 0 ? wrap(th) + 360 : wrap(th)) : th; for (const L of list) if (v >= L[0] && v <= L[1]) return lerp(L[2], L[3], (v - L[0]) / (L[1] - L[0])) - (L[5] ? .05 : 0); return LOCKS.low; };
  const full = [...LOCKS.back.map((L) => [L[0] - 360, L[1] - 360, ...L.slice(2)]), ...LOCKS.front, ...LOCKS.back, ...LOCKS.front.map((L) => [L[0] + 360, L[1] + 360, ...L.slice(2)])].map((L) => (o.hang === undefined ? L : [L[0], L[1], ...[L[2], L[3]].map((v) => (v > .1 ? .1 + (v - .1) * .42 : v)), L[4] * .35, 0, L[6] ?? 0])), yAt = (th) => { for (const L of full) if (th >= L[0] && th <= L[1]) return lerp(L[2], L[3], (th - L[0]) / (L[1] - L[0])) - (L[5] ? .05 : 0); return LOCKS.low; };
  const sideL = (th, n = 7) => { const y1 = yAt(th); return Array.from({ length: n }, (_, i) => blow(at3(th, lerp(y1, up, Math.sin((i + .35) / n * Math.PI / 2))), .7 * (1 - i / n))); };
  const topP = at3(0, up + .016), near = hemOf(full, tL, tR), far = hemOf(full, tR, tR + 180), Rs = sideL(tR), Ls = sideL(tL).reverse();
  const capD = curve([...near.pts, ...Rs, topP, ...Ls], near.cor.concat([0, near.pts.length, near.pts.length + Rs.length + Ls.length])), bkD = curve([...far.pts, ...sideL(tL), topP, ...Rs.slice().reverse()], far.cor.concat([0, far.pts.length, far.pts.length + 14]));
  Object.assign(at, { crown: scr(0, -.5), top: topP.slice(0, 2) }); void edgeY;
  // light on the hair: many thin strokes along the locks; a ring high up (cool), a second one just over the lower edge (warm, the candle)
  const shine = () => {
    if (tiny) { for (let j = 0; j < 8; j++) { const th = tL + 25 + j * 18; ink.put(C.hairL, lens([at3(th, -.56), at3(th, -.46), at3(th, -.36)], .02 * k)); } return ink.flush(); }
    // one stroke along a strand: bobs fall straight from the crown, parted hair swings outward
    const F = (th, y0, y1, w, col, op = 1, tw = 0) => { const q = wrap(th), g = mio ? 0 : (q < 0 ? -1 : 1) * 15 * Math.exp(-((Math.abs(q) / 80) ** 2)), T = (y) => q + g * ((y - y0) / .3) + tw * (y - y0) / Math.max(.05, y1 - y0), m = lerp(y0, y1, .5), p = [y0, m, y1].map((y) => at3(T(y), y, .002)), z = Math.min(p[0][2], p[2][2]); if (z < .03) return; ink.put(col, lens(p, w * k * Math.min(1, z * 5)), op); };
    // ONE broken band: bundles of wide strokes that run together, ragged at both ends, black between them; warm where it comes near the candle
    const BN = mio ? [[-60, 8, .7], [-41, 10, 1], [-22, 9, .85], [-7, 5, .5], [8, 9, .95], [27, 10, .9], [47, 8, .7], [62, 5, .45], [74, 9, .8], [101, 6, .5], [124, 10, .95], [150, 7, .6], [172, 9, .9], [-160, 6, .55], [-136, 9, .9], [-110, 7, .6], [-84, 9, .85]]
      : [[-66, 10, .8], [-42, 9, 1], [-22, 6, .7], [20, 6, .6], [40, 9, .95], [63, 9, .75], [90, 7, .5], [116, 10, .9], [142, 7, .6], [168, 9, .85], [-166, 6, .6], [-140, 9, .9], [-114, 7, .55], [-90, 8, .7]], yb0 = mio ? -.53 : -.53;
    BN.forEach(([c0, wd, big], c) => { const m = Math.round(wd * (small ? .8 : 1.7));
      for (let j = 0; j <= m; j++) { const v = j / m * 2 - 1, th = c0 + v * wd, r = hash(c * 13.1 + j * 2.7), q = hash(c * 4.1 + j * 5.3), e = Math.sqrt(1 - .8 * v * v) * big, y0 = yb0 + .07 * (1 - e) + .045 * r, len = (.07 + .19 * q * q + .04 * r) * e; if (!mio && Math.abs(th) < 9) continue;
        F(th, y0, y0 + len, .0135 * (.75 + .5 * r), C.hairM, 1); if (r > .42) F(th + .3, y0 + .02, y0 + len * .72, .0075, C.hairL, 1); if (q > .72) F(th - .3, y0 + .03, y0 + len * .5, .0045, C.hairH, .9);
        if (under > .1 && q > .3) F(th + .2, y0 + len * .6, y0 + len * 1.18, .0085, C.hairW, .85 * under); } });
    if (top > .1) for (let c = 0; c < 26; c++) { const q = hash(c * 3.1); F(c * 13.8, up + .02 + .03 * q, up + .09 + .12 * q, .007 + .009 * q, C.hairH, .8 * top); }
    // quiet everywhere else: a few long single strokes, some short warm ones over the hem
    for (let j = 0; j < (small ? 9 : 20); j++) { const th = wrap(j * 18.3 + 9 * hash(j)), r = hash(j * 5.1), q = hash(j * 1.7), e = yAt(th); if (e > .2) { F(th, .02 + .1 * r, .2 + .14 * q, .0042, C.hairL, .55, mio ? 2 : 0); if (under > .1 && q > .35) F(th + 5, e - .2 - .06 * r, e - .06, .0055, C.hairW, .75 * under, mio ? 0 : 2); } else F(th, up + .03, up + .11 + .05 * q, .004, C.hairM, .8); }
    if (mio) for (let i = 0; i < 7; i++) F(-27 + 9 * i + 3 * hash(i), up + .012, up + .05 + .05 * hash(i * 3), .0045, C.hairM, .9);
    // the blue edge of the night: short, broken, only high up
    for (const [L, i0, i1] of [[Rs, 2, 5], [Ls, 1, 4]]) { const Q = L.slice(i0, i1).map((p) => [lerp(p[0], o.x, .03), lerp(p[1], o.y, .024)]); if (Q.length > 2) ink.put(C.hairL, lens(Q, .011 * k), .75); }
    if (!mio) { const pp = [at3(0, up + .03), at3(0, up + .12), at3(0, -.44)]; if (pp[2][2] > .05) { ink.put(mix(C.s, C.hair, .55), lens(pp, .009 * k)); for (let i = 0; i < 8; i++) for (const g of [-1, 1]) { const y = up + .03 + (i + .6 * hash(i * 2.3 + g)) * .026, z = 4 + 9 * hash(i * 3.7 + g);  ink.put(C.hairM, lens([at3(g * .6, y), at3(g * z * .6, y + .012), at3(g * z * 1.3, y + .06)], .0045 * k), .7); } } }
    return ink.flush();
  };
  const thick = lw * 1.5, cap = () => { const id = uid("c"); return `<defs><path id="${id}" d="${capD}"/></defs><clipPath id="${id}c"><use href="#${id}"/></clipPath><use href="#${id}" fill="${C.hair}" stroke="${INK}" stroke-width="${R1(li * 1.2)}" stroke-linejoin="round"/>${line(curve([...Rs, topP, ...Ls], [], false), thick * .8)}<g clip-path="url(#${id}c)">${shine()}</g>`; };
  // ---- ears ----
  const ear = (key, isFar) => {
    const [ex, ey, es] = K(key); at[(isFar ? 1 : -1) * s > 0 ? "earR" : "earL"] = P([ex, ey], -.05); if (isFar && a > 28) return ""; const r = G.earR * es, d = isFar ? 1 : -1, q = a > 100 ? -d : d, Q = ([x, y]) => P([ex + q * x * r * .7, ey + y * r], -.05);
    const D = curve([[-.55, -.55], [.0, -1.05], [.62, -.95], [.98, -.3], [.78, .38], [.36, .84], [.1, 1.12], [-.3, 1.0], [-.6, .4]].map(Q)), ef = mix(C.f, C.l, .35 * under), id = uid("e");
    return `<defs><path id="${id}" d="${D}"/></defs><clipPath id="${id}c"><use href="#${id}"/></clipPath><use href="#${id}" fill="${ef}" stroke="${INK}" stroke-width="${R1(lw * 1.5)}" stroke-linejoin="round"/><g clip-path="url(#${id}c)">${fillP(curve([[-1, -1.2], [1.2, -1.2], [1.2, -.6], [.5, -.72], [.0, -.45], [-.3, .1], [-1, .3]].map(Q)), C.s, .55)}${fillP(curve([[-.45, -.35], [.05, -.6], [.42, -.36], [.3, .1], [.05, .4], [-.5, .5]].map(Q)), C.s, .6)}</g>` + (small ? "" : brush([[.52, -.3], [.18, -.6], [-.22, -.32]].map(Q), [.2, .9, .1].map((v) => v * li), C.line, .8));
  };
  // ---- the face ----
  let f = ""; const op = 1 - sm(52, 80, a), Fl = (L, dz) => L.map(([x, y]) => F3(x, y, dz)), FF = (L, c, op2, cor = []) => fillP(curve(Fl(L), cor), c, op2);
  const [ex, ey, ew, eh] = G.eye, eyeAt = {};
  if (showSkin) {
    let ins = "";
    if (a < 118) {
      // light from below: the hard shadow of brow and forehead. its lower edge sinks from over the brows (band 0) to under the eyes (band 1), only the nose stands up out of it
      const b = X.band, w = clamp(.35 + .5 * under + .1 * top), E0 = [[-.5, -.2], [-.36, -.165], [-.25, -.15], [-.13, -.17], [-.05, -.135], [0, -.12], [.05, -.135], [.13, -.17], [.25, -.15], [.36, -.165], [.5, -.2]], E1 = [[-.5, .03], [-.34, .085], [-.235, .125], [-.13, .112], [-.055, .052], [0, .02], [.055, .052], [.13, .112], [.235, .125], [.34, .085], [.5, .03]], ed = E0.map((p, i) => L2(p, E1[i], sm(.2, 1, b)));
      // cut by hand: three thin steps at the lower edge, then a few strokes of the pen that leave it
      const SH = mio ? C.s : mix(C.s, C.hairL, .3 * b), WW = w * (mio ? .4 : lerp(.42, .9, b)); for (const [d, q] of small ? [[0, 1]] : [[.02, .3], [.01, .42], [0, .8]]) ins += FF([[-.6, -.6], ...ed.map(([x, y], i) => [x, y + d * (1 + .5 * Math.sin(i * 2.3)) + .005 * Math.sin(x * 31)]), [.6, -.6]], SH, WW * q, [0, 12]);
      if (!small && b > .45) { const L = []; for (let i = 0; i < 26; i++) { const x = -.33 + .0264 * i, j = ed.findIndex((p) => p[0] > x), y = lerp(ed[j - 1][1], ed[j][1], (x - ed[j - 1][0]) / (ed[j][0] - ed[j - 1][0])), q = hash(i * 3.3); if (q > .3 && Math.abs(x) > .05) L.push(lens(Fl([[x, y - .012], [x + .012 * (x < 0 ? 1 : -1), y + .018 + .024 * q]]), .009 * k)); } ins += fillP(L.join(""), SH, WW * .3 * sm(.45, .8, b)); }
      // the shade under the hair, cut like the fringe
      if (!small || mio) ins += `<g transform="translate(${R1(-.0 * k)} ${R1(.05 * k)})">${fillP(capD, C.s, .5 + .15 * top)}</g>`;
      // eye sockets, inner corner
      for (const g of [-1, 1]) { if (g > 0 && a > 58) continue; const x = (u) => g * (ex + u * ew); ins += FF([[x(-.52), ey - .0], [x(-.74), ey - .06], [x(-.72), ey - .125], [x(-.42), ey - .13], [x(-.1), ey - .1], [x(-.36), ey - .07]], C.s, .36) + FF([[x(-.5), ey - .02], [x(-.64), ey - .06], [x(-.6), ey - .105], [x(-.42), ey - .1], [x(-.44), ey - .06]], C.s, .3); }
      if (top > .05) ins += FF([[-.07, .2], [0, .225], [.07, .2], [.045, .265], [0, .275], [-.045, .265]], C.s, .7 * top) + FF([[-.09, .392], [0, .4], [.09, .392], [.06, .425], [0, .432], [-.06, .425]], C.s, .6 * top);
    }
    { const g = (o.light ?? 1) * s, W = (.16 + .16 * under) * (1 - sm(12, 34, a)); ins += FF([[-g * .6, -.5], [-g * .31, -.3], [-g * .335, -.1], [-g * .315, .03], [-g * .335, .12], [-g * .33, .24], [-g * .3, .36], [-g * .24, .44], [-g * .2, .6], [-g * .6, .6]], C.s, W); }
    // cheeks: warm light and the pen's short strokes over it
    for (const g of [-1, 1]) { if (a > 112 || (g > 0 && a > 62)) continue; const [bx, by, br] = G.blush, q = .92 * X.bl * (g > 0 ? Math.max(.2, 1 - a / 90) : 1), y0 = by - .02 * X.cheek; { const [px, py] = F3(g * bx, y0), id = uid("b"), sq = clamp(faces(g * bx), .3, 1); ins += `<radialGradient id="${id}"><stop offset="0" stop-color="${C.blush}" stop-opacity="${R1(.62 * q)}"/><stop offset=".55" stop-color="${C.blush}" stop-opacity="${R1(.4 * q)}"/><stop offset="1" stop-color="${C.blush}" stop-opacity="0"/></radialGradient>` + oval(px, py, br * 1.7 * k * sq, br * 1.15 * k, `url(#${id})`, 1, roll); } }
    if (a < 112 && under > .15) { const far = [3, 4, 5, 6, 7, 8, 9].map((i) => P([sk[i][0] - .03, sk[i][1] - (i > 7 ? .02 : 0)], skz[i])); ins += brush(far, far.map((_, i) => (i === 0 || i === 6 ? .001 : .02) * k), C.l, .7 * under); if (a < 70) { const nr = [13, 12, 11].map((i) => P([sk[i][0] + .035, sk[i][1] - .02], skz[i])); ins += brush([L2(nr[0], nr[1], .2), nr[1], nr[2]], [.001, .016 * k, .001], C.l, .6 * under); } }
    f += skinG + `<path d="${skD}" fill="${skinF}"/>` + clipG(skD, ins);
    const out = (op > .5 ? [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13] : [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]).map((i) => skP[i]), ow = out.map((_, i, L) => lw * (.62 + .55 * Math.sin(Math.PI * clamp((i + .3) / (L.length - .4)))));
    f += fillP(brushDT(out, ow), INK) + (op <= .5 ? brush([skP[11], L2(skP[11], skP[12], .6), skP[12]], [lw, lw * .7, .4], INK) : "");
    if (a < 112) {
      const q = { F3, Fl, FF, Pf, P, k, C, li, lw, small, tiny, a, who, mio, G, dead, t, scr, faces, under, top, look: [clamp(((o.lookAbs ? 0 : X.lx * (mio ? 1 : 1)) + (o.look?.[0] ?? 0)) * s * cr + ((o.look?.[1] ?? 0)) * sr * s, -1.15, 1.15), clamp((o.lookAbs ? 0 : X.ly) + (o.look?.[1] ?? 0) * cr - (o.look?.[0] ?? 0) * sr, -1.1, 1.1)], blink: Math.max(clamp(o.blink ?? 0), X.shut) };
      let g = "", br = ""; for (const sd of [-1, 1]) { eyeAt[sd] = F3(sd * ex, ey); if (sd > 0 && a > 60) continue; g += eye(sd, X, q); br += brow(sd, X, q); }
      const nb = K("nose"), nz = nose(nb, keyed([...G.nw, G.nw[2], G.nw[2]], a), K("nost"), X, q), mt = mouth(K("mouth"), X, talk, q); at.nose = Pf(nb[4]);
      f += clipG(skD, g + lines(X, q, K)) + (a > 60 ? "" : "") + nz + clipG(skD, mt) + br;
      const tv = o.tear ?? X.tear; if (tv > 0) for (const sd of [-1, 1]) if (sd < 0 || a < 55) f += tearOf(sd, clamp(tv - (sd > 0 ? .1 : 0) * sm(.3, .5, tv) * (tv < 1 ? 1 : 0)), X, q);
      if ((o.sweat ?? 0) > .02) { const u = o.sweat, y = lerp(-.16, .02, u), z = .024, Q = (dx, dy) => F3(-(.3) + dx * z, y + dy * z); f += `<path d="${curve([Q(0, -2.4), Q(.8, -.3), Q(.8, .7), Q(0, 1.3), Q(-.8, .7), Q(-.8, -.3)], [0])}" fill="${E.tear}" stroke="${mix(C.s, INK, .4)}" stroke-width="${R1(li * .7)}"${op1(sm(0, .2, u))}/>` + oval(...Q(-.25, .3), .3 * z * k, .4 * z * k, "#ffffff", .9); }
    }
  }
  // ---- what hangs in front ----
  const wisp = (L, w, c = C.hair) => fillP(brushDT(L, L.map((_, i) => (i === L.length - 1 ? .06 : i === 0 ? .4 : lerp(1, .5, i / L.length)) * w * k)), c);
  let wisps = "", clipOn = "";
  if (mio) {
    const q = (th, y0, y1, w, dx = 0) => { const p = [0, .35, .7, 1].map((u) => blow(at3(th + dx * u * u, lerp(y0, y1, u), .012), 1.2 * u)); if (p[1][2] > -.01) wisps += wisp(p, w); };
    if (!tiny) { // single strands: two over each cheek, one that crosses the forehead, soft uneven tips, a few that stand off
      q(-43, -.12, .19, .013, 6); q(-48, .04, .37, .016, 7); q(42, -.14, .13, .011, -6); q(47, .02, .35, .015, -7); q(-8, -.44, -.165, .011, -7); q(20, -.42, -.17, .01, 5);
      for (const [th, y0, y1, w, dx] of [[-52, .2, .47, .02, 8], [-60, .12, .465, .018, 5], [-74, .2, .488, .022, 7], [-88, .15, .475, .018, 6], [-103, .2, .492, .02, 6], [-120, .2, .478, .018, 5], [-138, .2, .49, .02, 5], [-158, .2, .478, .018, 4], [177, .2, .49, .02, 3], [54, .2, .465, .02, -8], [63, .12, .48, .017, -5], [79, .2, .478, .022, -7], [93, .15, .49, .018, -6], [110, .2, .476, .02, -6], [131, .2, .49, .018, -5], [150, .2, .478, .02, -4]]) q(th, y0, y1, w, dx); }
    if (lift) for (let i = 0; i < 5; i++) { const sd = lift.x < o.x ? -1 : 1, th = sd * (48 + 9 * i), b = at3(th * 1, .02 + .05 * i); if (b[2] < -.05) continue; const v = lift.a, wv = Math.sin(t * 17 + i * 1.7) * .03 * v; wisps += wisp([b, [b[0] - sd * .05 * v * k, b[1] + (.16 - .05 * v) * k], [b[0] - sd * (.16 * v - wv) * k, b[1] + (.26 - .12 * v) * k], [b[0] - sd * (.26 * v + wv) * k, b[1] + (.36 - .24 * v + wv) * k]], .014); }
    // the star clip, on HER left
    const sp0 = at3(43, -.262 - .4 * fj(9), .02); at.star = sp0.slice(0, 2); if (sp0[2] > .03) { const n0 = at3(40, -.262, .02), n1 = at3(46, -.262, .02), fx = clamp(Math.hypot(n1[0] - n0[0], n1[1] - n0[1]) / k / .05, .3, 1), r = .072 * k, ang = (roll + 8) * D2R, T = (x, y) => { const X1 = x * fx, c = Math.cos(ang), n = Math.sin(ang); return [sp0[0] + (X1 * c - y * n) * r, sp0[1] + (X1 * n + y * c) * r]; }, star = (z, dx = 0) => curve(Array.from({ length: 10 }, (_, i) => { const v = -Math.PI / 2 + i * Math.PI / 5, R = (i % 2 ? .53 : 1) * z; return T(Math.cos(v) * R + dx, Math.sin(v) * R); }), [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]), bar = [T(-1.75, .52), T(1.7, -.62)];
      clipOn = line(`M${R1(bar[0][0])} ${R1(bar[0][1])}L${R1(bar[1][0])} ${R1(bar[1][1])}`, r * .2 + lw * 1.1, INK) + line(`M${R1(bar[0][0])} ${R1(bar[0][1])}L${R1(bar[1][0])} ${R1(bar[1][1])}`, r * .2, mix(M.clipS, M.clip, .3)) + `<path d="${star(1)}" fill="${M.clip}" stroke="${INK}" stroke-width="${R1(lw * 1.1)}" stroke-linejoin="round"/>` + (tiny ? "" : fillP(curve([T(-.95, -.31), T(-.4, -.32), T(0, -1), T(0, 0), T(-.62, .85), T(-.47, .15)], [0, 1, 2, 3, 4, 5]), M.clipS, .55) + fillP(curve([T(.1, -.5), T(.32, -.2), T(.62, -.18), T(.25, .02)], [0, 2]), mix(M.clip, "#ffffff", .6), .9)); }
  } else {
    // strands that came loose: from the parting over the forehead, before the ears, down beside the neck
    const hg = o.hang === undefined ? null : [Math.cos(o.hang * D2R), Math.sin(o.hang * D2R)], loose = (th, y0, th1, y1, w, bend = 0) => { const p = [0, .3, .65, 1].map((u) => { const q = at3(lerp(th, th1, u) + bend * Math.sin(u * 3), lerp(y0, y1, u), .015 + .02 * u), g = (lag * 1.4 + sway * 1.5 * Math.sin(th)) * u * u; return hg ? [q[0] * (1 - u * 0) + hg[0] * u * u * (y1 - y0) * .9 * k - (scr(0, y1)[0] - scr(0, y0)[0]) * u * u * .9, q[1] + hg[1] * u * u * (y1 - y0) * .9 * k - (scr(0, y1)[1] - scr(0, y0)[1]) * u * u * .9, q[2]] : [q[0] + g * k, q[1] + lagY * u * u * k, q[2]]; }); if (p[1][2] > .0) wisps += wisp(p, w); };
    if (!tiny) for (const [g, m] of [[-1, 0], [1, .025]]) {   // locks with long points over the forehead, single strands before the ears
      loose(g * 5, -.47, g * (g < 0 ? 10 : 15), g < 0 ? -.15 : -.1, .022, g * 1.2); loose(g * 7, -.5, g * (g < 0 ? 18 : 10), g < 0 ? -.095 : -.2, .02, g * 1.5); loose(g * 13, -.4, g * (g < 0 ? 26 : 23), g < 0 ? -.11 : -.14, .024, g * 2);
      loose(g * 30, -.24, g * 39, .1 - m, .024, g * 2); loose(g * 36, -.1, g * 42, .44 + 3 * m, .026, g * 1.5); loose(g * 41, .05, g * 43, .56 + 3 * m, .02, g * 1.5); loose(g * 88, -.1, g * 96, .46, .009, g * 10); }
    loose(70, .15, 58, .55, .016, 5); loose(-104, .1, -112, .5, .01, -5); loose(150, .2, 146, .55, .012); loose(-170, .2, -166, .54, .012);
  }
  const ears = ear("earF", true) + ear("ear", false), earLock = (() => { if (tiny || a > 118) return ""; let q = ""; for (const g of [-1, 1]) { const near1 = g * s < 0; if (!near1 && a > 28) continue; const p = mio ? [[g * 60, -.16], [g * 51, -.03], [g * 50, .12], [g * 52, .34]] : [[g * 46, -.16], [g * 56, -.05], [g * 70, -.02], [g * 90, .03]]; const L = p.map(([th, y]) => at3(th, y, .01)); q += fillP(brushDT(L, [.02, mio ? .07 : .07, mio ? .055 : .05, .004].map((v) => v * k)), C.hair); } return q; })();
  const [mx, my] = K("mouth"), nk = K("neck"); Object.assign(at, { hairline: F3(0, mio ? -.19 : -.48), chin: skP[10], mouth: Pf([mx, my]), neckTop: P(nk, -.02), neck: P([nk[0] - .02 * sa, .62], -.04), star: at.star }); at.nose ??= at.mouth; for (const [n, sd] of [["eyeL", -s], ["eyeR", s]]) at[n] = eyeAt[sd * 1] ?? F3(sd * ex * (s > 0 ? 1 : 1), ey);
  at.eyeL = eyeAt[s > 0 ? -1 : 1] ?? P([0, 0]); at.eyeR = eyeAt[s > 0 ? 1 : -1] ?? P([0, 0]); { const r = P3(-.36, .44, -.06); at.braidRoot = r.slice(0, 2); at.braidZ = r[2]; }
  logHead({ owner: o.owner ?? who, head: [o.x, o.y], rot: roll, headH: k, headW: .86 * k, jaw: at.neckTop, neckTop: at.neckTop, neckBase: P([nk[0], nk[1] + .3], -.05), k: 1, view: a < 60 ? "front" : a < 110 ? "side" : "back", hidden: true });
  const bkS = `<path d="${bkD}" fill="${C.hairS}" stroke="${INK}" stroke-width="${R1(thick)}" stroke-linejoin="round"/>`;
  if (a > 112) return { back: "", front: bkS + f + cap() + ears + earLock + wisps + clipOn, at };
  return { back: bkS, front: f + cap() + ears + earLock + wisps + clipOn, at };
}
// the lower edges of the hair
function mioLocks(fj) {
  // the fringe: nine locks of unequal width, narrow slits of skin that reach high up between them
  const F = [-39, -32, -24, -14, -7, 3, 11, 17, 26, 33, 39], SL = [.1, .2, .06, .17, .22, .07, .19, .11, .15], front = [];
  for (let i = 0; i < F.length - 1; i++) { const e = Math.abs((F[i] + F[i + 1]) / 2) / 39, y = -.212 + .026 * (hash(i * 2.7) - .5) + .016 * e * e; front.push([F[i], F[i + 1], y - fj(i) + (i % 3 === 1 ? .012 : 0), y - fj(i) + (i % 3 === 2 ? .012 : 0), i === F.length - 2 ? 0 : SL[i], 0, fj(i) * .7]); }
  // beside the face: broad soft locks that bend in under the jaw
  const side = (g) => [[39, 42, -.175, -.08, 0, 2], [42, 46, -.08, .06, 0, 2], [46, 48, .06, .2, 0, 2], [48, 51, .2, .36, 0, 2], [51, 64, .43, .43, .03, 3], [64, 78, .45, .45, .02, 3], [78, 90, .45, .46, .035, 3]].map(([a, b, y, z, q, kd]) => (g > 0 ? [a, b, y, z, q, kd] : [-b, -a, z, y, q, kd]));
  const L = side(-1).reverse(), sl = L.map((q) => q[4]); L.forEach((q, i) => { q[4] = i < L.length - 1 && q[5] === 3 ? sl[i + 1] : 0; });
  const back = [], B = [90]; for (let i = 0; B.at(-1) < 268; i++) B.push(Math.min(270, B.at(-1) + 10 + 12 * hash(i * 2.9))); for (let i = 0; i < B.length - 1; i++) back.push([B[i], B[i + 1], .452 + .02 * hash(i * 3.1), .452 + .02 * hash(i * 1.7 + 2), .004 + .012 * hash(i), 3]);
  return { front: [...L, ...front, ...side(1)], back, low: .46 };
}
function yuiLocks() {
  // the opening over the forehead, then one smooth edge: the hair is gathered behind the neck into the braid
  const H = [[0, -.405], [4, -.41], [7, -.395], [10, -.335], [14, -.275], [21, -.215], [29, -.165], [36, -.1], [40, .02], [43, .15], [47, .28], [54, .38], [66, .44], [78, .475], [90, .5]];
  const r = []; for (let i = 0; i < H.length - 1; i++) r.push([H[i][0], H[i + 1][0], H[i][1], H[i + 1][1], 0, 2]);
  const flip = r.map(([a, b, y, z, q, kd]) => [-b, -a, z, y, 0, kd]).reverse(), back = []; for (let i = 0; i < 12; i++) back.push([90 + 15 * i, 105 + 15 * i, .5 + .06 * Math.sin(Math.PI * i / 12) ** .6, .5 + .06 * Math.sin(Math.PI * (i + 1) / 12) ** .6, 0, 2]);
  return { front: [...flip, ...r], back, low: .5 };
}
// ---------- the eye. sd -1 = the near one. u -.5 inner .. .5 outer corner
function eye(sd, X, q) {
  const { F3, Fl, k, C, li, small, tiny, G, a, mio, dead, faces, t } = q, [cx, cy, w, h] = G.eye, B = clamp(q.blink), dn = clamp(q.look[1]), up = (h * .56 * X.open + h * .03) * (1 - .3 * dn), lo = h * .45 * (1 - X.low) * (1 - .16 * dn) , tl = (mio ? .012 : .016) - .034 * dn, c = (u, v) => [sd * (cx + u * w), cy + v], base = (u) => -tl * u * 2 + (mio ? 0 : -.002);
  const U = [[-.5, .08], [-.4, -.56], [-.16, -.96], [.12, -1], [.36, -.7], [.5, -.06]], L = [[.5, -.06], [.39, .56], [.16, .95], [-.14, .96], [-.38, .62], [-.5, .08]], dip = Math.max(h, .11), arc = X.arc, close = (u) => base(u) + dip * (.27 - .72 * arc) * (1 - 4 * u * u) + dip * .22 * arc + X.crs * .012;
  const Up = U.map(([u, v]) => c(u, lerp(base(u) + v * up, close(u), B))), Lo = L.map(([u, v]) => c(u, lerp(base(u) + v * lo, close(u), B * .94))); let s = "";
  if (B > .02) s += fillP(curve(Fl(Up.concat(U.slice().reverse().map(([u, v]) => c(u, base(u) + v * h * .62)))), [0, 5, 6, 11]), mix(C.f, C.s, .45), .8 * sm(.02, .4, B) * (1 - arc));
  if (B < .97) {
    const D = curve(Fl(Up.concat(Lo.slice(1, -1))), [5]); let i0 = fillP(D, C.white);
    if (!dead) i0 += fillP(curve(Fl(Up.concat(U.slice().reverse().map(([u, v]) => c(u, base(u) + v * up * .6 + .004)))), [0, 5, 6, 11]), C.whiteS, .62);
    const ir = G.irisR * X.iris, lx = q.look[0] * sd, ix = lx * (w * .5 - ir * .55) * .92 / w + .02, iy = cy - h * .01 + (q.look[1] > 0 ? q.look[1] * Math.max(.04, h * .45 * (1 - X.low) - G.irisR * X.iris * .72 + .012) : q.look[1] * h * .34), pc = c(ix, 0), [x, y] = F3(pc[0], iy), r = ir * k, sq = clamp(faces(pc[0]) * 1.03, .34, 1);
    if (dead) { i0 += oval(x, y, r * .34 * Math.max(.6, sq), r * .34, E.light) + oval(x, y, r * .62 * Math.max(.6, sq), r * .62, E.light, .18); }
    else {
      i0 += oval(x, y, r * sq, r * 1.03, mix(C.iris, INK, .82)) + oval(x, y, r * .88 * sq, r * .91, C.iris);
      if (!tiny) { const RL = [], n = small ? 7 : 16; for (let j = 0; j < n; j++) { const v = TAU * (j + .3 * hash(j)) / n, e = .55 + .1 * hash(j * 3); RL.push(lens([[x + Math.cos(v) * r * e * sq, y + Math.sin(v) * r * e], [x + Math.cos(v) * r * .84 * sq, y + Math.sin(v) * r * .87]], r * .07)); } i0 += fillP(RL.join(""), mix(C.iris, INK, .55), .8) + fillP(curve([[x - r * .7 * sq, y + r * .22], [x, y + r * .42], [x + r * .7 * sq, y + r * .22], [x + r * .42 * sq, y + r * .74], [x, y + r * .86], [x - r * .42 * sq, y + r * .74]]), mix(C.iris, mio ? C.l : M.white, mio ? .3 : .42), mio ? .7 : .5); }
      i0 += oval(x, y, r * (mio ? .66 : .36) * sq, r * (mio ? .68 : .38), E.pupil) + oval(x - r * .3 * sq, y - r * .36, r * (mio ? .32 : .27) * sq, r * (mio ? .35 : .29), E.glint, 1 - X.dull) + (tiny ? "" : oval(x + r * .36 * sq, y + r * .4, r * .15 * sq, r * .16, E.glint, .85 * (1 - X.dull)) + (q.under > .2 ? oval(x + r * .02, y + r * .66, r * .2 * sq, r * .09, E.flameL, .7 * q.under * (1 - X.dull)) : ""));
    }
    s += clipG(D, i0);
  }
  if (!tiny) s += brush(Fl(Lo), [.4, .8, .9, .8, .6, .3].map((v) => v * li * 1.1 * (B > .9 ? .1 : 1)), C.line);
  // upper lid: one swelling black stroke that ends in one short soft point
  const W = G.lash * k * (1 + .15 * B + .25 * arc), e5 = Up[5], wing = c(.555, e5[1] - cy + .002 + .012 * B * (1 - arc)); s += fillP(brushDT(Fl([...Up.slice(0, 5), [e5[0], e5[1] - .004], wing]), [.1, .62, .95, 1.12, 1.15, .7, .08].map((v) => v * W * (mio ? .92 : .82))), M.lash);
  if (!small && B < .7) s += brush(Fl([[-.3, .72], [.02, 1], [.3, .74]].map(([u, v]) => c(u, base(u) + v * lo + .016))), [.1, 1, .1].map((v) => v * li * .8), mix(C.s, C.lip, .3), .5);   // the wet edge of the lower lid
  void t; void a; return s;
}
function brow(sd, X, q) {
  const { Fl, C, G, li, k, tiny } = q, b = G.brow, cx = G.eye[0], lift = X.open > 1 ? (X.open - 1) * .06 : 0, p = ([x, y], l, kn = 0) => [sd * (cx - x - kn * .026 * X.kn), b.y + y - l - lift - .012 * X.cheek + X.crs * .03];
  const o = p(b.o, X.bo * 1.2), m = p(b.m, X.ba + (X.bi + X.bo) * .42), i = p(b.i, X.bi * .92, 1), om = p([(b.o[0] + b.m[0]) / 2, (b.o[1] + b.m[1]) / 2 - .01], X.bo * .75 + X.ba * .7), mi = p([(b.m[0] + b.i[0]) / 2, (b.m[1] + b.i[1]) / 2 - .003], X.bi * .68 + X.ba * .6, .5), ww = b.w * k, L = Fl([o, om, m, mi, i], .02);
  return fillP(brushDT(L, [.06, .6, .95, 1.1, .35].map((v) => v * ww)), mix(C.hair, INK, .3));
}
function lines(X, q, K) {   // where the face really folds
  if (q.small) return ""; const { Fl, Pf, C, li, a, G, F3 } = q, l = (P, w, op = .9) => brush(P, P.map((_, i) => (i === 0 || i === P.length - 1 ? .1 : 1) * li * w), C.line, op); let s = "";
  const v = q.mio ? X.crs * .8 : Math.max(X.kn, (X.bi - .04) * 24) * .7; if (v > .1) for (const g of [-1, 1]) { if (g > 0 && a > 62) continue; s += l(Fl([[g * .034, -.215], [g * .024, -.18], [g * .036, -.14]]), 1.1 * clamp(v)); if (X.kn > .9) s += l(Fl([[g * .062, -.205], [g * .05, -.18], [g * .058, -.15]]), .8 * X.kn); }
  if (X.crs) for (const g of [-1, 1]) { if (g > 0 && a > 55) continue; const cx = G.eye[0], w = G.eye[2]; for (const [u, y, du, dy] of [[.57, .01, .2, -.04], [.57, .045, .2, .02]]) s += l(Fl([[g * (cx + u * w), y], [g * (cx + (u + du * .5) * w), y + dy * .4], [g * (cx + (u + du) * w), y + dy]]), 1.2 * X.crs); s += l(Fl([[g * .09, .03], [g * .07, .07], [g * .1, .11]]), 1.2 * X.crs) + l(Fl([[g * .04, .09], [g * .058, .12], [g * .05, .15]]), X.crs); }
  if (X.cheek > .1) for (const g of [-1, 1]) { if (g > 0 && a > 55) continue; const cx = G.eye[0]; s += l(Fl([[g * (cx - .07), .108], [g * cx, .092], [g * (cx + .08), .1]]), 1.0 * X.cheek, .8); }
  const m = K("mouth"), n = K("nose"), ch = q.mio ? 0 : X.shut * X.cheek * .4; if (ch > .3) for (const g of [-1, 1]) { if (g > 0 && a > 38) continue; const wn = g < 0 ? m[2] : m[3], x0 = (g < 0 ? n[2][0] : n[6][0]) + g * .03; s += l([[x0, n[3][1] - .01], [m[0] + g * wn * 1.45, lerp(n[3][1], m[1], .5)], [m[0] + g * wn * 1.62, m[1] + .005]].map(Pf), .9 * clamp(ch), .75); }
  void F3; return s;
}
function nose(p, wd, nost, X, q) {
  const { Pf, F3, Fl, k, C, lw, li, small, tiny, a, who, G, under, top } = q, P = p.map(Pf), D = curve(P, [0, 8]); let s = "";
  // the ball of the nose catches the light from below. One small soft shadow under it, one short stroke on the bridge, two dots
  const tip = L2(P[4], L2(P[2], P[6], .5), .62), r = Math.hypot(P[6][0] - P[2][0], P[6][1] - P[2][1]) / 2, tn = sm(14, 40, a), sd = mix(C.s, C.blush, .4);
  if (a > 14) s += clipG(D, fillP(D, mix(C.f, C.l, .35 * under), tn) + fillP(curve([P[0], P[1], P[2], L2(P[2], P[3], .7), L2(P[3], tip, .5), L2(P[2], tip, .5), L2(P[1], P[7], .4), P[0]], [0, 3]), C.s, .4 * tn));
  s += oval(tip[0], tip[1] - r * .08, r * .8, r * .62, mix(C.f, C.l, .75 * under + .2 * top), .6);
  for (const [z, op] of small ? [[1, .5]] : [[1.18, .22], [1, .42]]) s += fillP(curve([[-.72, .12], [-.42, .42], [0, .5], [.42, .42], [.72, .12], [.62, .62], [.2, .86], [-.2, .86], [-.62, .62]].map(([X0, Y0]) => [tip[0] + X0 * r * z, tip[1] + (Y0 * z - .02) * r]), [0, 4]), sd, op);
  s += oval(tip[0] - r * .12, tip[1] - r * .12, r * .26, r * .18, "#fff6e4", .45 * under + .25 * top) + (X.nw ? oval(tip[0] + r * .3, tip[1] + r * .2, r * .2, r * .13, E.glint, .95 * X.nw) : "");
  if (!small && a < 62) { const y = G.hatch, q = 1 - sm(40, 62, a); s += [[.03, .2], [.021, .3]].map(([z, op]) => fillP(curve([F3(-z, y - .03, .05), F3(0, y - .062 - z * .3, .05), F3(z, y - .03, .05), F3(z * .8, y + .012, .05), F3(0, y + .004 + z * .5, .05), F3(-z * .8, y + .012, .05)]), C.s, op * q * (who === "mio" ? .3 : .62))).join("") + fillP(lens([F3(.006, y - .05, .05), F3(.012, y - .02, .05), F3(.009, y + .008, .05)], li * .9), mix(C.s, C.line, .4), .6 * q); }
  for (const [i, g] of [[0, -1], [2, 1]]) { if (tiny || (g > 0 && a > 60)) continue; const [x, y] = Pf([nost[i], nost[i + 1]]), z = (who === "mio" ? .013 : .012) * k * (g < 0 ? 1 - .5 * sm(30, 80, a) : 1 - sm(30, 60, a)); if (z > 1) s += fillP(curve([[x - z, y + .18 * z], [x - .1 * z, y - .5 * z], [x + z, y + .12 * z], [x, y + .3 * z]]), mix(C.s, INK, .7), .95); }
  const N = 20, at = (u) => { const x = clamp(u) * 8, i = Math.min(7, Math.floor(x)), f = x - i, g = (j) => P[clamp(j, 0, 8)], [A, B, Q, W] = [g(i - 1), g(i), g(i + 1), g(i + 2)]; return [0, 1].map((z) => .5 * (2 * B[z] + (Q[z] - A[z]) * f + (2 * A[z] - 5 * B[z] + 4 * Q[z] - W[z]) * f * f + (3 * B[z] - A[z] - 3 * Q[z] + W[z]) * f ** 3)); }, L = Array.from({ length: N + 1 }, (_, i) => at(i / N)), W = Array.from({ length: N + 1 }, (_, i) => { const x = i / N * 8, j = Math.min(7, Math.floor(x)); return lerp(wd[j], wd[j + 1], x - j) * lw * .72; });
  return s + fillP(brushDT(L, W), mix(C.line, INK, .5));
}
const FFd = (Fl, L) => curve(Fl(L));
function mouth([cx, cy, wn, wf], X, talk, q) {
  const { Pf, k, C, li, a, small, tiny, G, t, dead } = q, prof = sm(58, 85, a), mo = Math.max(0, X.mo * (1 - .35 * talk) + talk * (.055 + .02 * X.te)), wide = X.mw * (1 - talk * .08), N = 11, up = [], lo = [], mid = (N - 1) / 2, share = lerp(.42, .12, clamp(X.ms)) + .06 * X.mr, bow = X.ms * (X.ms < 0 ? .024 : .042) * (1 - .35 * prof) * (1 - .5 * clamp(X.ms * mo * 12)), W = (u) => (u < 0 ? wn : wf) * wide * (1 - X.mr * .3 * clamp(mo * 12)), qv = X.lq ? .004 * X.lq * Math.sin(t * 31) : 0, y0 = cy + X.my - (X.ms > 0 ? .006 * X.ms : 0) - .012 * clamp(X.press), [lu, ll] = G.lips.map((v) => v * (1 - .5 * clamp(X.press)));
  for (let i = 0; i < N; i++) { const u = i / (N - 1) * 2 - 1, x = cx + u * W(u), b = y0 + bow * (1 - 2 * Math.abs(u) ** lerp(2, 2.9, clamp(X.ms * 1.6 - mo * 8))) - X.sq * .02 * (u > 0 ? u : 0) + qv * Math.sin(u * 5) + (X.press > .6 ? .005 * Math.sin(u * 9) * X.press : 0), f = Math.max(0, 1 - Math.abs(u) ** (X.ms > .3 ? 2.6 : 2.1)) ** .55; up.push([x, b - f * mo * share]); lo.push([x - prof * mo * .22 * f, b + f * mo * (1 - share)]); }
  let s = ""; const bump = (u, v) => v * Math.max(0, 1 - Math.abs(u) ** 2.2), upL = up.map(([x, y], i) => { const u = (i - mid) / mid; return [x + prof * .012 * (1 - u * u), y - bump(u, lu) * (1 - .25 * Math.exp(-((u / .18) ** 2)))]; }), loL = lo.map(([x, y], i) => { const u = (i - mid) / mid; return [x + prof * .008 * (1 - u * u), y + bump(u, ll)]; });
  s += fillP(curve([...upL, ...up.slice().reverse()].map(Pf), [0, N - 1, N, 2 * N - 1]), mix(C.lip, C.f, .5), .6) + fillP(curve([...lo, ...loL.slice().reverse()].map(Pf), [0, N - 1, N, 2 * N - 1]), mix(C.lip, C.f, .58), .6);
  if (!small) s += oval(...Pf([cx + (wf - wn) * .2, lerp(lo[5][1], loL[5][1], .55)]), (wn + wf) * .2 * wide * k, ll * .28 * k, C.l, .55 * (1 - clamp(X.press))) + brush([-.32, 0, .32].map((u) => Pf([cx + u * W(u), loL[5][1] + .022])), [.1, 1.1, .1].map((v) => v * li), C.line, .85);
  if (mo > .004) {
    const D = curve([...up, ...lo.slice(1, -1).reverse()].map(Pf), X.mr > .55 ? [] : [0, N - 1]), ty = Math.max(...lo.map((p) => p[1])); let i0 = "";
    if (mo > .018) { const [tx, tty] = Pf([cx + (wf - wn) * .25 * wide - prof * .03, ty - mo * .02]); i0 += oval(tx, tty, (wn + wf) * .4 * wide * k, mo * .42 * k, C.tongue) + (small ? "" : oval(tx, tty + mo * .05 * k, (wn + wf) * .22 * wide * k, mo * .2 * k, mix(C.tongue, C.l, .3), .6));
      const th = Math.min(.036, mo * .36) * clamp(Math.max(X.te, talk * .7)); if (th > .003) i0 += fillP(curve([...up, ...up.slice().reverse().map(([x, y], i) => [x, y + th * (1 - .4 * ((i - mid) / mid) ** 2)])].map(Pf), [0, N - 1, N, 2 * N - 1]), dead ? M.dskinL : M.white); }
    if (X.clen > .02) { i0 += `<g${op1(clamp(X.clen * (1 - talk * .3)))}>` + fillP(D, M.white); const my2 = up.map((p, i) => [p[0], lerp(p[1], lo[i][1], .5)]); i0 += brush(my2.map(Pf), my2.map((_, i) => (i === 0 || i === N - 1 ? .2 : 1) * li), C.line) + fillP([1.4, 2.6, 3.8, 5, 6.2, 7.4, 8.6].map((j) => { const i = Math.floor(j), f = j - i, A = L2(up[i], up[i + 1], f), B = L2(lo[i], lo[i + 1], f); return lens([Pf(A), Pf(B)], li * .7); }).join(""), C.line, .75) + "</g>"; }
    s += fillP(D, C.dark) + clipG(D, i0) + fillP(brushDT(up.map(Pf), [.3, .8, 1, 1.1, 1.1, 1, 1.1, 1.1, 1, .8, .3].map((v) => v * .0125 * k)), INK) + fillP(brushDT(lo.map(Pf), lo.map((_, i) => (.5 + .3 * Math.sin(Math.PI * i / (N - 1))) * .0125 * k)), INK);
  } else s += fillP(brushDT(up.map(Pf), [.3, .95, .95, .75, .55, .48, .55, .75, .95, .95, .3].map((v) => v * .0112 * k)), INK);
  if (!tiny && X.ms > .1) for (const g of [-1, 1]) { const e = g < 0 ? up[0] : up[N - 1]; if (g > 0 && a > 45) continue; s += brush([[e[0] + g * .002, e[1] - .012], [e[0] + g * .009, e[1] - .001], [e[0] + g * .004, e[1] + .01]].map(Pf), [.1, 1, .1].map((v) => v * li * clamp(X.ms * 2)), C.line, .8); }
  if (X.press > .9 && !small) for (const g of [-.5, 0, .5]) s += brush([Pf([cx + g * wn, y0 + .04]), Pf([cx + g * wn * 1.1, y0 + .055]), Pf([cx + g * wn * 1.3, y0 + .058])], [.1, 1, .1].map((v) => v * li), C.line, .8);
  return s;
}
// a tear: v .3 = it stands on the lower lid, 1 = it has run down over the cheek and hangs at the jaw
function tearOf(sd, v, X, q) {
  const { Fl, F3, k, C, G, li, tiny } = q, [cx, cy, w, h] = G.eye, wl = Math.min(1, v / .3), lo = h * .45 * (1 - X.low) * (X.shut ? .5 : 1), x = (u) => sd * (cx + u * w), y0 = cy + lo + .004, wh = mix(E.tear, "#ffffff", .5);
  const pool = curve(Fl([[x(-.36), cy + lo * .72], [x(-.05), y0 - .006], [x(.38), cy + lo * .5], [x(.32), y0 + .006], [x(.02), y0 + .016], [x(-.26), y0]]), [0, 2]); let s = fillP(pool, E.tear, .55 * wl) + (tiny ? "" : fillP(lens(Fl([[x(-.3), y0 - .008], [x(.0), y0 + .002], [x(.3), y0 - .012]]), .007 * k), "#ffffff", .9 * wl)); if (v <= .3) return s;
  const u = clamp((v - .3) / .7), T = [[.22, y0], [.34, .15], [.36, .24], [.3, .33], [.12, .418]], n = 12, ptA = (z) => { const e = z * 4, i = Math.min(3, Math.floor(e)), f = e - i; const [a, b] = [T[i], T[i + 1]]; return [sd * (cx + lerp(a[0], b[0], f) * w * (G.id === "yui" ? .9 : 1.1)), lerp(a[1], b[1], f)]; }, L = Array.from({ length: n + 1 }, (_, i) => ptA(u * i / n));
  const wd = L.map((_, i) => (i === 0 ? .3 : 1) * (.013 + .004 * Math.sin(i * 1.9)) * k), A = Fl(L), end = A[n]; s += fillP(brushDT(A, wd), E.tear, .34);
  const side = (g) => L.map(([a, b], i) => [a + g * (.0065 + .002 * Math.sin(i * 1.9)) * (i ? 1 : .3), b]); s += fillP(brushDT(Fl(side(1)), L.map((_, i) => (i === 0 ? .3 : .9) * .006 * k)), wh, .95) + fillP(brushDT(Fl(side(-1)), L.map((_, i) => (i === 0 ? .3 : .75) * .005 * k)), wh, .8);
  const r = .014 * k * (.6 + .4 * u); s += `<path d="${curve([[end[0], end[1] - 2.1 * r], [end[0] + .8 * r, end[1] - .2 * r], [end[0] + .62 * r, end[1] + .8 * r], [end[0], end[1] + 1.1 * r], [end[0] - .62 * r, end[1] + .8 * r], [end[0] - .8 * r, end[1] - .2 * r]], [0])}" fill="${E.tear}" stroke="${mix(C.s, INK, .35)}" stroke-width="${R1(li * .35)}"/>` + (tiny ? "" : oval(end[0] - r * .25, end[1] + r * .15, r * .25, r * .35, "#ffffff", .95));
  void F3; return s;
}
export const mioHead = (o) => head(o, MIO);
export const yuiHead = (o) => head(o, YUI);
export const HEADS = { mio: mioHead, yui: yuiHead };
