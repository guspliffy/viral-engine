// What are you eating, Grandma?: THE HEADS of the two children. girlHead (9: oval, thick home-cut fringe, two short black braids, straight serious brows, big dark eyes), boyHead (5: round, very short black hair with one tuft, BIG ears, eyes far apart, a missing milk tooth). K1, 26 Dec 2026.
// ============================== USAGE ==============================
//   The shot writer does not call this file: legend-tg-people.mjs does.     per frame TL.resetIds(); TL.mood(..) first
//   girlHead({ x, y, k, yaw, pitch, roll, expr, look, talk, blink, tear, under, top, light, fringe, hang, sweat, past, t, seed }) -> { back, front, at }      draw: back, body, braids, front
//   x, y = head centre (the line of the eyes), k = px from crown to chin WITHOUT the hair (.19 above it; the boy's .1 + his tuft). yaw + = faces screen right, -90..90 and 130..180 from behind. pitch + = looks down (-26..26). roll + = tips clockwise, any angle.
//   expr: a name | { from, to, u } (a blend: ALWAYS use it for a change) | { name, ...fields of B0 }
//     girl  calm stiff ask5 wet reach hangListen brave caught promise run relief empty up tears frozen hide
//     boy   calm hush rule count crawl biteHard spit listen lonely leanBack offer beam stare tear empty idea ({ name: "idea", step: 0..3 }: looks down, looks at the hand, brows, mouth shut firmly) still peanut
//   talk 0..1 opens the mouth of every expression (stiff, rule, peanut: hardly); blink 0..1; look [x, y] SCREEN directions -1..1, added to the expression's own look unless lookAbs
//   tear 0..1: .3 = it stands in the eye, 1 = it has run down to the jaw       sweat 0..1 a drop at the temple
//   under = lamp from below (default 1, .15 in the moon), top = light from above (0; 1 in the moon), light 1 | -1 = from the viewer's right / left (default: lamp 1, moon -1)
//   GIRL: hang 0..1 = she is upside down: the fringe falls off her forehead down the screen (with roll 180).   fringe 0..1 = it jumps
//   at (screen px) = { crown, top (hair), hairline, chin, mouth, nose, eyeL, eyeR, earL, earR, cheekL, cheekR (screen left / right), neckTop, neck, braids: [her right, her left] { p, z } }
//   braidArt({ P: points root -> end, k, r }) -> svg
// ===================================================================
import * as TL from "../../legend-tg-look.mjs";
import { logHead } from "../../limbs.mjs";
import { sm, curve, line, fillP, brushD as brushDT, blinkAt } from "./tu-heads.mjs";   // the pen only
export { blinkAt, curve, line, fillP, sm };
const { M, E, INK, lerp, clamp, hash, mix, uid } = TL, D2R = Math.PI / 180, TAU = Math.PI * 2, R1 = (v) => { const q = Math.round(v * 10) / 10; return Object.is(q, -0) ? 0 : q; };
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
const GIRL = {
  id: "girl", skin: [
    face([[.22, -.56], [.34, -.24], [.362, -.08], [.366, .03], [.374, .12], [.362, .2], [.33, .285], [.276, .358], [.196, .428], [.1, .482], [0, .502]]),
    [[.28, -.52], [.38, -.26], [.392, -.09], [.374, .01], [.402, .11], [.398, .195], [.38, .268], [.352, .338], [.304, .412], [.218, .482], [.095, .508], [-.045, .462], [-.16, .378], [-.23, .19], [-.215, -.05], [-.05, -.54]],
    [[.26, -.5], [.38, -.27], [.394, -.11], [.364, -.01], [.38, .1], [.386, .185], [.41, .252], [.38, .304], [.39, .35], [.368, .43], [.258, .5], [.115, .46], [.015, .382], [-.06, .21], [-.04, -.03], [.08, -.52]], ...backs(.95)],
  Z: [.4, .295, .03], eye: [.194, .006, .19, .158], irisR: .061, lash: .017, flick: 0,
  nose: [[[-.016, .08], [-.02, .13], [-.05, .186], [-.043, .216], [0, .23], [.043, .216], [.05, .186], [.02, .13], [.016, .08]], [[.18, .07], [.186, .13], [.158, .182], [.167, .212], [.215, .227], [.264, .211], [.275, .176], [.242, .125], [.215, .06]], [[.335, .05], [.332, .11], [.324, .172], [.336, .207], [.38, .22], [.436, .203], [.448, .168], [.412, .112], [.378, .01]], ...P_NOSE],
  nw: [[0, 0, .1, .4, 0, .4, .1, 0, 0], [0, 0, .1, .5, .6, .8, .62, .12, 0], [0, 0, .1, .55, .9, 1, 1, 1, .8]], nost: [[-.027, .211, .027, .211], [.19, .211, .24, .208], [.374, .205, .416, .193], [.4, .2, .4, .2], [.4, .2, .4, .2]], hatch: .125,
  mouth: [[0, .335, .092, .092], [.22, .336, .09, .06], [.362, .322, .084, .016], ...pM], lips: [.012, .02], ear: [[-.41, .09, .92], [-.24, .12, 1.0], [-.055, .11, 1.16], [.15, .11, 1.05], [.405, .1, .95]], earF: [[.41, .09, .92], [.395, .09, .45], [.3, .1, .4], [-.3, .1, .65], [-.405, .1, .95]], earR: .112,
  brow: { y: -.128, o: [-.112, .008], m: [-.006, -.006], i: [.106, .004], w: .021 }, blush: [.235, .16, .1],
  neck: [[0, .43], [-.02, .43], [-.06, .39], [-.03, .39], [0, .39]], neckW: .15,
  hair: { rx: .485, rz: .475, zc: -.07, yc: -.12, ry: .57, prof: [[-.12, 1], [.04, 1], [.2, .95], [.34, .82], [.5, .62]] },
};
const BOY = {
  id: "boy", skin: [
    face([[.24, -.42], [.372, -.24], [.4, -.08], [.408, .03], [.42, .13], [.415, .215], [.384, .296], [.32, .366], [.226, .428], [.116, .47], [0, .486]]),
    [[.3, -.42], [.405, -.24], [.418, -.08], [.406, .03], [.444, .13], [.446, .21], [.424, .28], [.386, .348], [.33, .412], [.236, .474], [.1, .496], [-.06, .462], [-.18, .39], [-.255, .21], [-.235, -.03], [-.05, -.46]],
    [[.3, -.42], [.398, -.24], [.41, -.09], [.388, .0], [.412, .11], [.418, .195], [.426, .258], [.398, .306], [.406, .35], [.384, .422], [.27, .488], [.12, .466], [.0, .395], [-.08, .22], [-.055, -.02], [.08, -.46]], ...backs(1.02)],
  Z: [.435, .3, .03], eye: [.226, .022, .184, .15], irisR: .067, lash: .016, flick: 0,
  nose: [[[-.012, .11], [-.016, .15], [-.05, .19], [-.044, .218], [0, .23], [.044, .218], [.05, .19], [.016, .15], [.012, .11]], [[.19, .1], [.192, .14], [.166, .186], [.176, .212], [.22, .225], [.266, .211], [.276, .18], [.244, .14], [.222, .09]], [[.36, .07], [.356, .12], [.346, .174], [.358, .204], [.4, .216], [.448, .2], [.456, .17], [.424, .128], [.396, .05]], ...P_NOSE],
  nw: [[0, 0, .1, .4, 0, .4, .1, 0, 0], [0, 0, .1, .5, .6, .8, .6, .1, 0], [0, 0, .1, .55, .9, 1, 1, 1, .8]], nost: [[-.027, .214, .027, .214], [.196, .212, .245, .209], [.392, .203, .43, .193], [.4, .2, .4, .2], [.4, .2, .4, .2]], hatch: .14,
  mouth: [[0, .332, .086, .086], [.228, .334, .084, .056], [.378, .32, .08, .016], ...pM], lips: [.011, .018], ear: [[-.47, .085, .98], [-.285, .12, 1.05], [-.08, .115, 1.2], [.18, .11, 1.12], [.455, .1, 1.02]], earF: [[.47, .085, .98], [.452, .09, .62], [.3, .1, .4], [-.33, .1, .8], [-.455, .1, 1.02]], earR: .152,
  brow: { y: -.112, o: [-.098, .02], m: [-.012, -.006], i: [.088, .0], w: .018 }, blush: [.265, .175, .105],
  neck: [[0, .42], [-.02, .42], [-.06, .38], [-.03, .38], [0, .38]], neckW: .16,
  hair: { rx: .468, rz: .47, zc: -.055, yc: -.1, ry: .53, prof: [[-.1, 1.01], [.0, .98], [.1, .87], [.2, .76], [.32, .62]] },
};

// ---------- expressions. open = upper lid, low = lower lid up, bi bo ba = brow inner / outer / arch up, kn = brows together, mo = mouth open, ms = smile, mw = width, mr = round, sq = one corner up, shut = lids closed, arc = closed lids bow up, press = lips pressed, bl = blush,
//            te = teeth, clen = clenched teeth, tr = the face trembles, iris, tear, cheek = cheeks push up, puff = cheeks stuffed, tng = tongue out, gap = the missing milk tooth, band = the shadow comes down over the eyes, crs = creases round pressed eyes, lq = lips quiver, lx ly = own look, dull = no light in the eyes, tk = how far talk opens this mouth, hold = no own blink ----------
export const B0 = { open: .95, low: 0, bi: 0, bo: 0, ba: 0, kn: 0, mo: 0, ms: 0, mw: .8, mr: 0, my: 0, sq: 0, shut: 0, arc: 0, press: 0, bl: .7, te: 0, clen: 0, tr: 0, lx: 0, ly: 0, iris: 1, tear: 0, cheek: 0, puff: 0, tng: 0, gap: 0, band: .2, crs: 0, lq: 0, nw: 0, dull: 0, tk: 1, hold: 0 };
const X0 = {
  girl: {
    calm: { open: .9, bi: .008 }, stiff: { open: 1.22, low: -.08, bi: .046, bo: -.004, kn: .35, mo: .014, ms: -.18, mw: .6, iris: .84, lx: -.62, ly: -.82, bl: .55, tr: .2, tk: .45, band: .35, hold: 1 },
    ask5: { open: 1.06, bi: .052, bo: -.006, kn: .3, mo: .03, ms: -.25, mw: .74, te: .4, ly: -.5, bl: .6 }, wet: { open: 1.0, low: .1, bi: .074, bo: -.026, kn: .45, ms: -.6, mw: .78, press: .2, lq: .8, tear: .3, bl: .95 },
    reach: { open: 1.04, low: .02, bi: .034, bo: .002, kn: .6, ms: -.12, mw: .66, press: .4, bl: .7 }, hangListen: { open: 1.24, low: -.06, bi: .03, bo: .012, ba: .006, mo: .026, ms: -.1, mw: .58, iris: .86, bl: 1.45, band: 0, hold: 1 },
    brave: { open: 1.0, low: .06, bi: .0, bo: .014, kn: 1, ms: -.08, mw: .7, press: .5, bl: .85, band: .3 }, caught: { open: 1.36, low: -.12, bi: .052, bo: .012, ba: .012, mo: .1, ms: -.3, mw: .82, mr: .4, te: .5, iris: .72, tr: .5, bl: .3, band: .6, hold: 1 },
    promise: { open: 1.0, low: .06, bi: .058, bo: -.014, kn: .25, mo: .026, ms: .2, mw: .8, te: .5, tear: .3, bl: .8 }, run: { open: 1.1, low: .04, bi: .022, bo: .008, kn: .95, mo: .085, ms: -.4, mw: 1.04, te: 1, bl: 1.3, hold: 1 },
    relief: { open: .82, low: .26, bi: .054, bo: -.014, mo: .05, ms: .58, mw: .96, te: .9, cheek: .45, tear: .3, bl: 1.1 }, empty: { open: 1.18, low: .0, bi: .06, bo: -.006, kn: .3, mo: .042, ms: -.25, mw: .66, mr: .3, ly: .3, iris: .88, bl: .25, dull: .35, band: .5, hold: 1 },
    up: { open: 1.3, low: .04, bi: .064, bo: -.004, kn: .5, mo: .03, ms: -.3, mw: .66, ly: -.92, iris: .78, bl: .2, tr: .4, tear: .3, band: .7, hold: 1 }, tears: { open: .92, low: .24, bi: .078, bo: -.024, kn: .35, mo: .026, ms: .28, mw: .88, te: .5, lq: .8, tear: 1, bl: 1 },
    frozen: { open: 1.32, low: -.1, bi: .05, bo: .0, kn: .3, ms: -.2, mw: .6, press: .3, iris: .72, bl: .25, tr: .25, tear: .3, hold: 1, band: .6 }, hide: { open: 1.18, low: .14, bi: .076, bo: -.02, kn: .7, ms: -.5, mw: .72, press: .5, ly: -.6, iris: .84, tear: .3, tr: .6, bl: .5, band: .5, hold: 1 },
  },
  boy: {
    calm: { open: .92, bi: .008, mw: .72 }, hush: { open: 1.16, low: -.02, bi: .03, bo: .014, ba: .006, mo: .018, mr: .8, mw: .42, bl: .9 }, rule: { open: 1.26, low: -.06, bi: .042, bo: -.006, kn: .45, mo: .02, ms: -.1, mw: .56, te: .4, iris: .84, lx: .92, ly: -.12, bl: .6, tr: .15, tk: .55, band: .35, hold: 1 },
    count: { open: .9, bi: .012, kn: .6, mw: .5, press: .3, ly: .9, bl: .8 }, crawl: { open: 1.12, bi: .046, bo: -.004, kn: .25, mo: .03, ms: .05, mw: .6, te: .4, bl: .9 },
    biteHard: { shut: 1, arc: .1, low: .35, bi: -.012, bo: -.004, kn: 1.5, mo: .11, ms: -.1, mw: 1.3, te: 1, clen: 1, puff: 1, cheek: .7, crs: 1, bl: 1.35, tr: 1 }, spit: { open: .5, shut: .42, low: .4, bi: -.006, bo: .012, kn: 1.2, mo: .085, ms: -.75, mw: .98, tng: 1, cheek: .6, crs: .6, sq: .5, bl: 1 },
    listen: { open: 1.1, bi: .034, bo: .012, ba: .006, ms: -.05, mw: .48, mo: .012, lx: .85, bl: .8, hold: 1 }, lonely: { open: .92, low: .04, bi: .072, bo: -.026, kn: .3, ms: -.4, mw: .58, ly: .5, tear: .3, bl: .8 },
    leanBack: { open: 1.44, low: -.16, bi: .052, bo: .012, ba: .008, mo: .04, ms: -.2, mr: .4, mw: .62, my: .01, iris: .64, tr: .6, bl: .2, band: .6, hold: 1 }, offer: { open: 1.22, low: .02, bi: .066, bo: -.014, kn: .7, press: .6, ms: -.35, mw: .6, iris: .8, tr: .5, bl: .5, tear: .2, band: .3, hold: 1 },
    beam: { open: .94, low: .4, bi: .032, bo: .014, ba: .026, mo: .125, ms: 1, mw: 1.5, te: 1, gap: 1, cheek: 1, bl: 1.45, iris: 1.14, band: 0 }, stare: { open: 1.2, low: -.04, bi: .054, bo: -.008, mo: .05, mr: .35, ms: -.15, mw: .6, iris: .84, dull: .9, bl: .15, lx: .55, band: .6, hold: 1 },
    tear: { open: .94, low: .16, bi: .074, bo: -.026, kn: .35, ms: -.6, mw: .72, press: .2, lq: .7, tear: 1, bl: 1.1 }, empty: { open: 1.12, low: .02, bi: .068, bo: -.016, kn: .45, mo: .014, ms: -.35, mw: .56, iris: .84, tear: .3, bl: .4, tr: .3, hold: 1 },
    idea: {}, still: { open: 1.18, low: -.02, bi: .036, bo: .004, kn: .3, ms: -.05, mw: .5, press: .4, iris: .86, bl: .4, band: .45, hold: 1 }, peanut: { open: 1.18, low: .1, bi: .08, bo: -.022, kn: .35, mo: .024, ms: -.4, mw: .56, te: .4, tear: .3, lq: 1, tr: .7, ly: -.9, tk: .6, bl: .7, hold: 1 },
  },
};
// 28: he looks down at the tail (0), at the open hand (1), the brows go up (2), then down, the mouth shut firmly (3)
const IDEA = [{ lx: -.25, ly: 1, open: .96 }, { lx: .9, ly: -.2, open: 1.12 }, { lx: .8, ly: -.1, open: 1.32, low: -.08, bi: .044, bo: .036, ba: .026, kn: 0, ms: .05, mo: .03, iris: .94, tr: 0 }, { lx: .5, ly: -.05, open: .96, low: .16, bi: -.014, bo: .014, kn: 1.3, ms: .0, mo: 0, mw: .66, press: 1, iris: 1.04, tr: 0, bl: .8 }];
export const TG_EXPR = X0;
export function expression(e, who) {
  const T = X0[who], named = (n) => { if (!T[n]) throw new Error(`tg-heads: ${who} has no expr "${n}" (have ${Object.keys(T).join(", ")})`); return { ...B0, ...T[n] }; };
  const one = (q) => {
    if (q == null) return named("calm"); if (typeof q === "string") return q === "idea" ? one({ name: q, step: 0 }) : named(q);
    if (q.from !== undefined) { const a = one(q.from), b = one(q.to), o = {}; for (const z in B0) o[z] = lerp(a[z], b[z], clamp(q.u ?? 0)); return o; }
    if (q.name === "idea") { const s = clamp(q.step ?? 0, 0, 3), i = Math.min(2, Math.floor(s)), a = { ...named("empty"), ...IDEA[i] }, b = { ...named("empty"), ...IDEA[i + 1] }, o = {}, u = sm(0, 1, s - i); for (const z in B0) o[z] = lerp(a[z], b[z], u); return { ...o, ...q }; }
    return { ...named(q.name ?? "calm"), ...q };
  };
  return one(e);
}
export const holdOf = (e, who) => expression(e, who).hold;
// lamplight on skin times moonlight = mud. So in the moon (and in the yard) her skin is mixed anew: pale blue-rose, one clean blue shadow, rose cheeks. Head, neck, hands and feet all take it from here
export const moonNow = () => { const m = TL.moodNow(); return (m.a === "lamp" ? 0 : 1 - m.u) + (m.b === "lamp" ? 0 : m.u); };
const moonSkin = () => { const f = mix(M.skinL, M.mark, .2); return { f, s: mix(mix(f, M.nightL, .46), M.mark, .06), l: mix(M.skinL, "#ffffff", .5), blush: mix(M.mark, M.skinL, .2), lip: mix(M.mark, INK, .22) }; };
export const skinOf = () => { const m = moonNow(), q = m > 0 ? moonSkin() : null, k = mix(M.skin, M.blush, .1); return q ? { f: mix(k, q.f, m), s: mix(M.skinS, q.s, m), l: mix(M.skinL, q.l, m) } : { f: k, s: M.skinS, l: M.skinL }; };
const colours = () => {
  const { f, s, l: l0 } = skinOf(), mn = moonNow(), ms = mn > 0 ? moonSkin() : null, blush = ms ? mix(M.blush, ms.blush, mn) : M.blush, lip = ms ? mix(M.lip, ms.lip, mn) : M.lip, h = M.khair, hs = M.khairS, hl = M.khairL, l = mix(l0, f, .2);
  return { f, s, l, lip, blush, line: mix(s, INK, .6), deep: mix(s, INK, .3), hair: mix(hs, h, .35), hairM: mix(h, hl, .4), hairS: mix(hs, E.vig, .5), hairL: mix(h, hl, .95), hairH: mix(hl, l, .4), hairW: mix(h, mix(s, l, .3), .5), white: mix(mix(M.white, E.moonL, mn), "#ffffff", .55 * mn), whiteS: mix(mix(s, M.white, .5), E.moonL, .4 * mn), iris: mix(E.iris, E.pupil, .3), dark: mix(lip, INK, .85), tongue: mix(lip, blush, .5) };
};

function head(o, G) {
  const who = G.id, boy = who === "boy", k = o.k ?? 200, t = o.t ?? 0, seed = o.seed ?? 1, X = expression(o.expr, who), C = colours(who), talk = clamp(o.talk ?? 0), small = k < 130, tiny = k < 70, moA = moonNow(), dry = 1 - moA;
  const top = clamp(o.top ?? moA), under = clamp(o.under ?? lerp(1, .15, moA)), yaw = wrap(o.yaw ?? 0), s = yaw < 0 ? -1 : 1, a = Math.abs(yaw), pitch = clamp(o.pitch ?? 0, -30, 30), roll = (o.roll ?? 0) + (X.tr ? Math.sin(t * 43 + seed) * .35 * X.tr : 0), cr = Math.cos(roll * D2R), sr = Math.sin(roll * D2R), sp = Math.sin(pitch * D2R) * .85, cy = Math.cos(yaw * D2R), sy = Math.sin(yaw * D2R), ca = Math.cos(a * D2R), sa = Math.sin(a * D2R);
  const scr = (x, y) => [o.x + (x * cr - y * sr) * k, o.y + (x * sr + y * cr) * k], P = ([x, y], z = 0) => scr(x * s, y + sp * z), P3 = (Xx, Y, Z) => { const x = Xx * cy + Z * sy, z = -Xx * sy + Z * cy, p = scr(x, Y + sp * z); p.push(z); return p; };
  // the face as a surface: x, y as they are drawn from the front -> the screen. x is counted toward the far side when she turns
  const [zr, zd, z0] = G.Z, depth = (x, y) => zd * Math.sqrt(Math.max(.04, 1 - (x / zr) ** 2)) * (1 - .22 * Math.max(0, y - .1) ** 1.2) + z0, cLim = keyed(G.skin, a)[3][0] - .012, soft = (x) => { const m = cLim - .11, q = sm(5, 28, a) * (a < 112 ? 1 : 0); return x > m && q ? lerp(x, m + .11 * Math.tanh((x - m) / .11), q) : x; }, fx = (x, z) => soft(x * ca + z * sa), F3 = (x, y, dz = 0) => { const z = depth(x, y) + dz; return scr(fx(x, z) * s, y + sp * (z * ca - x * sa) * .8); }, faces = (x) => { const e = .02; return (fx(x + e, depth(x + e, 0)) - fx(x - e, depth(x - e, 0))) / (2 * e); };
  const zf = (y) => .38 * Math.sqrt(Math.max(.05, 1 - (y / .75) ** 2)) * (.35 + .65 * Math.max(0, ca)) + .04, Pf = (p) => P(p, zf(p[1])), K = (q) => keyed(G[q], a), lw = Math.max(tiny ? 2 : 3, .0185 * k), li = Math.max(1.2, .0085 * k), at = {}, ink = pot();
  const lag = o.past ? clamp((o.past(t - .1).x - o.past(t).x) / k * .8, -.14, .14) + clamp(((o.past(t - .1).roll ?? 0) - (o.past(t).roll ?? 0)) * .012, -.1, .1) : 0, lagY = o.past ? clamp((o.past(t - .1).y - o.past(t).y) / k * .6, -.1, .1) : 0, sway = Math.sin(t * 1.7 + seed) * .006;
  // ---- skin: the jaw drops with the mouth ----
  const sk = K("skin").map((p) => [...p]), hide = clamp(-(o.pitch ?? 0) / 12) * clamp((a - 12) / 24) * clamp((112 - a) / 20); sk[0][1] += .2 * hide;      // turned and looking up: the top corner of her forehead came out behind the hair
  const jaw = talk * X.tk * .026 + X.mo * .3 - X.press * .006; for (const [i, w] of [[7, .15], [8, .5], [9, .95], [10, 1], [11, .8], [12, .3]]) sk[i][1] += jaw * w; if (X.cheek > .05 || X.crs) for (const [i, w] of [[4, .5], [5, 1], [6, .7], [13, .8]]) sk[i][0] += (i === 13 && a < 60 ? -1 : 1) * .012 * w * Math.max(X.cheek, X.crs * .6);
  if (X.puff) for (const [i, w] of [[4, .4], [5, .85], [6, 1], [7, .85], [8, .45], [11, .2], [12, .9], [13, .5]]) sk[i][0] += (a < 60 ? (i >= 11 ? -1 : 1) : i >= 11 ? -.3 : .6) * .085 * w * X.puff;
  const skz = [.36, .3, .16, .14, .13, .13, .14, .15, .16, .18, .22, .26, .2, .1, .02, .3], skP = sk.map((p, i) => P(p, skz[i] * (a > 100 ? .4 : 1))), skD = curve(skP, [0, 15]), showSkin = a < 146;
  const cN = scr(0, .5), cT = scr(0, -.42), lg = uid("g"), gr = (stops) => `<linearGradient id="${lg}" gradientUnits="userSpaceOnUse" x1="${R1(cN[0])}" y1="${R1(cN[1])}" x2="${R1(cT[0])}" y2="${R1(cT[1])}">${stops.map(([q, c]) => `<stop offset="${q}" stop-color="${c}"/>`).join("")}</linearGradient>`;
  const lit = mix(C.f, C.l, .85 * under), hi = mix(C.f, C.s, .34 * under), skinG = gr([[0, mix(lit, C.s, .3 * top)], [.3, mix(mix(C.f, C.l, .4 * under), C.f, top)], [.55, C.f], [1, mix(hi, C.l, .5 * top)]]), skinF = `url(#${lg})`;
  // ---- hair: a shell in true 3-D, so nothing jumps when the head turns. th = round the head (0 = her nose, + = HER left = our right from the front) ----
  const h = G.hair, prof = (y) => { if (y < h.yc) return Math.sqrt(Math.max(0, 1 - ((h.yc - y) / h.ry) ** 2)); const T = h.prof; let i = 0; while (i < T.length - 2 && y > T[i + 1][0]) i++; const u = (y - T[i][0]) / (T[i + 1][0] - T[i][0]); return lerp(T[i][1], T[i + 1][1], Math.max(0, u)); }, up = h.yc - h.ry;
  const at3 = (th, y, out = 0) => { const c = prof(y) + out, q = th * D2R, q0 = wrap(th), w = Math.abs(q0); return P3(h.rx * c * Math.sin(q), y, h.zc + h.rz * c * Math.cos(q) - .15 * sm(-.3, -.06, y) * sm(18, 40, w) * (1 - sm(62, 92, w)) * (q0 * s < 0 ? sm(0, 30, a) * (1 - sm(95, 118, a)) : 0)); }, tR = Math.atan2(h.rx * cy, h.rz * sy) / D2R, tL = tR - 180;
  const blow = (p) => p;
  const fr = clamp(o.fringe ?? 0), fj = (i) => fr * (.05 + .055 * hash(i * 3.3 + 1));
  // locks of the lower edge: [th0, th1, y at th0, y at th1, depth of the slit after it, kind (0 blunt, 1 pointed)]
  const HG = boy ? 0 : clamp(o.hang ?? 0), LOCKS = boy ? boyLocks(fj) : girlLocks(fj, HG);
  const hemOf = (list, lo, hi) => { const pts = [], cor = []; list.forEach(([a0, a1, y0, y1, slit, kind, out = 0], i) => { if (a1 <= lo + .01 || a0 >= hi - .01) return; const c = (v) => clamp(v, lo, hi), put = (th, y, o2, corner, w) => { const p = blow(at3(c(th), y, o2), w); if (corner) cor.push(pts.length); pts.push(p); }, w = a1 - a0, sg = Math.sin(t * 1.3 + i) * .003;
      if (kind === 2) { put(a0, y0, out, false, .3); put((a0 + a1) / 2, (y0 + y1) / 2 - .006, out, false, .3); if (hi < a1 + .01) put(a1, y1, out, false, .3); }
      else if (kind === 3) { const f = a0 < 0 ? 1 : 0, y = Math.max(y0, y1) + sg, q = f ? [[.1, -.04], [.45, -.006], [.86, .008]] : [[.14, .008], [.55, -.006], [.9, -.04]]; q.forEach(([v, d]) => put(a0 + w * v, y + d, out, d > 0, .9)); }   // a broad soft lock, its tip bent to the face
      else if (kind === 0) { const e = .1 + .1 * hash(i * 6.1); put(a0 + w * e, y0, out, true, .4); put(a0 + w * .5, (y0 + y1) / 2 + .004, out, false, .4); put(a1 - w * (.26 - e), y1, out, true, .4); }
      else { put(a0 + w * .08, lerp(y0, y1, .1) - .055, out, false, .6); put(a0 + w * (.35 + .3 * hash(i * 1.9)), Math.max(y0, y1) + sg, out + .012, true, 1.1); put(a1 - w * .1, lerp(y0, y1, .9) - .05, out, false, .6); }
      if (slit) put(a1, Math.min(y0, y1) - slit, out, kind !== 3 || slit > .03, .3); }); return { pts, cor }; };
  const edgeY = (list, th) => { const v = list === LOCKS.back ? (wrap(th) < 0 ? wrap(th) + 360 : wrap(th)) : th; for (const L of list) if (v >= L[0] && v <= L[1]) return lerp(L[2], L[3], (v - L[0]) / (L[1] - L[0])) - (L[5] ? .05 : 0); return LOCKS.low; };
  const full = [...LOCKS.back.map((L) => [L[0] - 360, L[1] - 360, ...L.slice(2)]), ...LOCKS.front, ...LOCKS.back, ...LOCKS.front.map((L) => [L[0] + 360, L[1] + 360, ...L.slice(2)])], yAt = (th) => { for (const L of full) if (th >= L[0] && th <= L[1]) return lerp(L[2], L[3], (th - L[0]) / (L[1] - L[0])) - (L[5] ? .05 : 0); return LOCKS.low; };
  const sideL = (th, n = 7) => { const y1 = yAt(th); return Array.from({ length: n }, (_, i) => blow(at3(th, lerp(y1, up, Math.sin((i + .35) / n * Math.PI / 2))), .7 * (1 - i / n))); };
  const topP = at3(0, up - .004), near = hemOf(full, tL, tR), far = hemOf(full, tR, tR + 180), Rs = sideL(tR), Ls = sideL(tL).reverse();
  const capD = curve([...near.pts, ...Rs, topP, ...Ls], near.cor.concat([0, near.pts.length, near.pts.length + Rs.length + Ls.length])), bkD = curve([...far.pts, ...sideL(tL), topP, ...Rs.slice().reverse()], far.cor.concat([0, far.pts.length, far.pts.length + 14]));
  Object.assign(at, { crown: scr(0, -.5), top: topP.slice(0, 2) }); void edgeY;
  // light on the hair: strokes along the locks; ONE broken band high up (cool), short warm strokes over the hem (the lamp)
  const shine = () => {
    if (tiny) { for (let j = 0; j < 8; j++) { const th = tL + 25 + j * 18; ink.put(C.hairL, lens([at3(th, up + .08), at3(th, up + .15), at3(th, up + .24)], .02 * k)); } return ink.flush(); }
    const F = (th, y0, y1, w, col, op = 1, tw = 0) => { const q = wrap(th), T = (y) => q + tw * (y - y0) / Math.max(.05, y1 - y0), m = lerp(y0, y1, .5), p = [y0, m, y1].map((y) => at3(T(y), y, .002)), z = Math.min(p[0][2], p[2][2]); if (z < .03) return; ink.put(col, lens(p, w * k * Math.min(1, z * 5)), op); };
    const BN = boy ? [[-56, 7, .5], [-34, 8, .9], [-12, 6, .7], [10, 8, .95], [34, 8, .75], [58, 7, .5], [80, 8, .8], [104, 7, .6], [128, 9, .9], [152, 7, .6], [176, 9, .8], [-154, 7, .6], [-130, 9, .85], [-106, 6, .5], [-82, 8, .8]]
      : [[-60, 8, .7], [-41, 9, 1], [-21, 8, .8], [-6, 5, .5], [9, 8, .95], [27, 9, .9], [47, 8, .7], [63, 6, .5], [82, 9, .85], [108, 8, .6], [132, 10, .95], [158, 7, .6], [-158, 7, .6], [-134, 10, .95], [-108, 7, .6], [-84, 9, .85]], y0b = up + (boy ? .06 : .13), dn = small ? .8 : 1.15;
    BN.forEach(([c0, wd, big], c) => { const m = Math.round(wd * dn);
      for (let j = 0; j <= m; j++) { const v = j / m * 2 - 1, th = c0 + v * wd, r = hash(c * 13.1 + j * 2.7), q = hash(c * 4.1 + j * 5.3), e = Math.sqrt(1 - .8 * v * v) * big, y0 = y0b + .07 * (1 - e) + .045 * r, len = (.07 + .17 * q * q + .04 * r) * e; if (!boy && Math.abs(th) > 172) continue;
        F(th, y0, y0 + len, .017 * (.75 + .5 * r), C.hairM); if (r > .5) F(th + .3, y0 + .02, y0 + len * .75, .009, C.hairL); if (q > .8) F(th - .3, y0 + .03, y0 + len * .5, .0055, C.hairH, .9);
        if (under > .1 && q > .55) F(th + .2, y0 + len * .6, y0 + len * 1.18, .01, C.hairW, .8 * under); } });
    if (top > .1) for (let c = 0; c < 20; c++) { const q = hash(c * 3.1); F(c * 18, up + .02 + .03 * q, up + .09 + .12 * q, .008 + .01 * q, C.hairH, .8 * top); }
    // a few long single strokes elsewhere
    for (let j = 0; j < (small ? 8 : 16); j++) { const th = wrap(j * 22.7 + 9 * hash(j)), r = hash(j * 5.1), q = hash(j * 1.7), e = yAt(th); if (e > .2) { F(th, .0 + .1 * r, .16 + .1 * q, .005, C.hairL, .55, 2); if (under > .1 && q > .35) F(th + 5, e - .18 - .06 * r, e - .05, .0065, C.hairW, .75 * under); } else F(th, up + .03, up + .11 + .05 * q, .005, C.hairM, .8); }
    if (!boy) for (let i = 0; i < 8; i++) { const th = -37 + 10.4 * i + 3 * hash(i), y = yAt(th); F(th, y - .11 - .05 * hash(i * 3), y - .02, .0055, C.hairM, .8 * (1 - HG)); }
    for (const [L, i0, i1] of [[Rs, 2, 5], [Ls, 1, 4]]) { const Q = L.slice(i0, i1).map((p) => [lerp(p[0], o.x, .03), lerp(p[1], o.y, .024)]); if (Q.length > 2) ink.put(C.hairL, lens(Q, .012 * k), .75); }
    if (!boy) { const pp = [at3(180, up + .06), at3(180, -.3), at3(180, .0), at3(180, yAt(180) - .01)]; if (pp[1][2] > .05) ink.put(mix(C.s, C.hair, .35), lens(pp, .016 * k)); }   // the parting at the back
    return ink.flush();
  };
  const thick = lw * 1.5, cap = () => { const id = uid("c"); return `<defs><path id="${id}" d="${capD}"/></defs><clipPath id="${id}c"><use href="#${id}"/></clipPath><use href="#${id}" fill="${C.hair}" stroke="${INK}" stroke-width="${R1(li * 1.2)}" stroke-linejoin="round"/>${line(curve([...Rs, topP, ...Ls], [], false), thick * .8)}<g clip-path="url(#${id}c)">${shine()}</g>`; };
  // ---- ears ----
  const ear = (key, isFar) => {
    const [ex, ey, es] = K(key); at[(isFar ? 1 : -1) * s > 0 ? "earR" : "earL"] = P([ex, ey], -.05); if (isFar && a > 28 && a < 150) return ""; const r = G.earR * es, d = isFar ? 1 : -1, q = a > 100 ? -d : d, Q = ([x, y]) => P([ex + q * x * r * .7, ey + y * r], -.05);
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
      const SH = C.s, WW = w * lerp(.42, .72, b) * dry; for (const [d, q] of small ? [[0, 1]] : [[.02, .3], [.01, .42], [0, .8]]) ins += FF([[-.6, -.6], ...ed.map(([x, y], i) => [x, y + d * (1 + .5 * Math.sin(i * 2.3)) + .005 * Math.sin(x * 31)]), [.6, -.6]], SH, WW * q, [0, 12]);
      if (!small && b > .45 && dry > .05) { const L = []; for (let i = 0; i < 26; i++) { const x = -.33 + .0264 * i, j = ed.findIndex((p) => p[0] > x), y = lerp(ed[j - 1][1], ed[j][1], (x - ed[j - 1][0]) / (ed[j][0] - ed[j - 1][0])), q = hash(i * 3.3); if (q > .3 && Math.abs(x) > .05) L.push(lens(Fl([[x, y - .012], [x + .012 * (x < 0 ? 1 : -1), y + .018 + .024 * q]]), .009 * k)); } ins += fillP(L.join(""), SH, WW * .3 * sm(.45, .8, b)); }
      // the shade under the hair, cut like the fringe
      ins += `<g transform="translate(${R1(-.0 * k)} ${R1(.05 * k)})">${fillP(capD, C.s, (.5 + .15 * top) * dry)}</g>`;
      // eye sockets, inner corner
      if (dry > .05) for (const g of [-1, 1]) { if (g > 0 && a > 58) continue; const x = (u) => g * (ex + u * ew); ins += FF([[x(-.52), ey - .0], [x(-.74), ey - .06], [x(-.72), ey - .125], [x(-.42), ey - .13], [x(-.1), ey - .1], [x(-.36), ey - .07]], C.s, .36 * dry) + FF([[x(-.5), ey - .02], [x(-.64), ey - .06], [x(-.6), ey - .105], [x(-.42), ey - .1], [x(-.44), ey - .06]], C.s, .3 * dry); }
      if (top * dry > .05) ins += FF([[-.07, .2], [0, .225], [.07, .2], [.045, .265], [0, .275], [-.045, .265]], C.s, .7 * top * dry) + FF([[-.09, .392], [0, .4], [.09, .392], [.06, .425], [0, .432], [-.06, .425]], C.s, .6 * top * dry);
    }
    { const g = (o.light ?? lerp(1, -1, moA > .5 ? 1 : 0)) * s, W = (.16 + .16 * under) * (1 - .6 * sm(12, 34, a)) * dry; ins += FF([[-g * .6, -.5], [-g * .31, -.3], [-g * .335, -.1], [-g * .315, .03], [-g * .335, .12], [-g * .33, .24], [-g * .3, .36], [-g * .24, .44], [-g * .2, .6], [-g * .6, .6]], C.s, W); }
    // cheeks: warm light and the pen's short strokes over it
    for (const g of [-1, 1]) { if (a > 112 || (g > 0 && a > 62)) continue; const [bx, by, br] = G.blush, q = .92 * lerp(X.bl, clamp(X.bl, .6, .95), moA) * (g > 0 ? Math.max(.2, 1 - a / 90) : 1), y0 = by - .02 * X.cheek; { const [px, py] = F3(g * bx, y0), id = uid("b"), sq = clamp(faces(g * bx), .3, 1); ins += `<radialGradient id="${id}"><stop offset="0" stop-color="${C.blush}" stop-opacity="${R1(.62 * q)}"/><stop offset=".55" stop-color="${C.blush}" stop-opacity="${R1(.4 * q)}"/><stop offset="1" stop-color="${C.blush}" stop-opacity="0"/></radialGradient>` + oval(px, py, br * 1.7 * k * sq, br * 1.15 * k, `url(#${id})`, 1, roll); } }
    // the moon: ONE hard shape on a clean skin: the hair's shade over the brow and the side away from the window, cut in one piece (one group, so nothing doubles up)
    if (moA > .02 && a < 118) { const g = (o.light ?? -1) * s, off = g < 0 ? .5 * sm(22, 60, a) : 0; ins += `<g${op1(.9 * moA)}><g transform="translate(0 ${R1(.045 * k)})">${fillP(capD, C.s)}</g>` + FF([[-g * .7, -.6], [-g * .3, -.6], [-g * .24, -.2], [-g * .22, -.1], [-g * .25, .0], [-g * .285, .065], [-g * .25, .12], [-g * .17, .17], [-g * .155, .24], [-g * .18, .31], [-g * .13, .38], [-g * .07, .43], [-g * .06, .6], [-g * .7, .6]].map(([x, y]) => [x + off, y]), C.s, off > .49 ? 0 : 1, [0, 1, 12, 13]) + "</g>"; }
    if (a < 112 && under > .15) { const far = [3, 4, 5, 6, 7, 8, 9].map((i) => P([sk[i][0] - .03, sk[i][1] - (i > 7 ? .02 : 0)], skz[i])); ins += brush(far, far.map((_, i) => (i === 0 || i === 6 ? .001 : .02) * k), C.l, .7 * under); if (a < 70) { const nr = [13, 12, 11].map((i) => P([sk[i][0] + .035, sk[i][1] - .02], skz[i])); ins += brush([L2(nr[0], nr[1], .2), nr[1], nr[2]], [.001, .016 * k, .001], C.l, .6 * under); } }
    f += skinG + `<path d="${skD}" fill="${skinF}"/>` + clipG(skD, ins);
    const out = (op > .5 ? [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13] : [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]).map((i) => skP[i]), ow = out.map((_, i, L) => lw * (.62 + .55 * Math.sin(Math.PI * clamp((i + .3) / (L.length - .4)))));
    f += fillP(brushDT(out, ow), INK) + (op <= .5 ? brush([skP[11], L2(skP[11], skP[12], .6), skP[12]], [lw, lw * .7, .4], INK) : "");
    if (a < 112) {
      const q = { F3, Fl, FF, Pf, P, k, C, li, lw, small, tiny, a, who, G, t, scr, faces, under, top, moA, look: [clamp(((o.lookAbs ? 0 : X.lx) + (o.look?.[0] ?? 0)) * s * cr + ((o.look?.[1] ?? 0)) * sr * s, -1.15, 1.15), clamp((o.lookAbs ? 0 : X.ly) + (o.look?.[1] ?? 0) * cr - (o.look?.[0] ?? 0) * sr, -1.1, 1.1)], blink: Math.max(clamp(o.blink ?? 0), X.shut) };
      let g = "", br = ""; for (const sd of [-1, 1]) { eyeAt[sd] = F3(sd * ex, ey); if (sd > 0 && a > 60) continue; g += eye(sd, X, q); br += brow(sd, X, q); }
      const nb = K("nose"), nz = nose(nb, keyed([...G.nw, G.nw[2], G.nw[2]], a), K("nost"), X, q), mt = mouth(K("mouth"), X, talk, q); at.nose = Pf(nb[4]);
      f += clipG(skD, g + lines(X, q, K)) + (a > 60 ? "" : "") + nz + clipG(skD, mt) + br;
      const tv = o.tear ?? X.tear; if (tv > 0) for (const sd of [-1, 1]) if (sd < 0 || a < 55) f += tearOf(sd, clamp(tv - (sd > 0 ? .1 : 0) * sm(.3, .5, tv) * (tv < 1 ? 1 : 0)), X, q);
      if ((o.sweat ?? 0) > .02) { const u = o.sweat, y = lerp(-.16, .02, u), z = .024, Q = (dx, dy) => F3(-(.3) + dx * z, y + dy * z); f += `<path d="${curve([Q(0, -2.4), Q(.8, -.3), Q(.8, .7), Q(0, 1.3), Q(-.8, .7), Q(-.8, -.3)], [0])}" fill="${E.tear}" stroke="${mix(C.s, INK, .4)}" stroke-width="${R1(li * .7)}"${op1(sm(0, .2, u))}/>` + oval(...Q(-.25, .3), .3 * z * k, .4 * z * k, "#ffffff", .9); }
    }
  }
  // ---- what hangs in front ----
  const wisp = (L, w, c = C.hair) => fillP(brushDT(L, L.map((_, i) => (i === L.length - 1 ? .06 : i === 0 ? .4 : lerp(1, .5, i / L.length)) * w * k)), c);
  let wisps = "", over = "";
  if (boy) {
    // the one tuft at the crown: three locks that stand up and bend over
    const wob_ = Math.sin(t * 5.1 + seed) * .006 + lag * .8, T = (th, w, h1, bx, b = 0) => { const p = at3(th, up + .03); if (p[2] < -.3 && a < 90) return ""; const [cx, cy2] = [p[0], p[1]], Q = (x, y) => [cx + (x * cr - y * sr) * k, cy2 + (x * sr + y * cr) * k], f = s; return curve([Q(-w * f, .05), Q((-w * .8 + bx * .25) * f, -h1 * .5), Q((bx * .7 + wob_) * f, -h1 * .95), Q((bx * 1.25 + wob_ * 1.6) * f, -h1 * (1 - b)), Q((w * .5 + bx * .55) * f, -h1 * .52), Q(w * f, .05)], [0, 3, 5]); };
    const D = [T(150, .05, .085, -.1, .1), T(170, .06, .12, -.03, .02), T(-174, .055, .135, .06, .08), T(-160, .045, .085, .13, .12)]; over = D.map((d) => (d ? `<path d="${d}" fill="${C.hair}" stroke="${INK}" stroke-width="${R1(li)}" stroke-linejoin="round"/>` : "")).join("");
    if (!tiny) { const q = (th, y0, y1, w, dx = 0) => { const p = [0, .35, .7, 1].map((u) => at3(th + dx * u * u, lerp(y0, y1, u), .012 + .012 * u)); if (p[1][2] > .02) wisps += wisp(p, w); };
      for (const [th, y0, y1, w, dx] of [[-30, -.44, -.215, .02, 6], [-14, -.44, -.205, .018, -5], [6, -.46, -.215, .022, 6], [24, -.44, -.2, .018, -4], [150, .02, .33, .02, 4], [-146, .02, .34, .02, -4], [180, .05, .34, .02, 3]]) q(th, y0, y1, w, dx); }
  } else {
    const q = (th, y0, y1, w, dx = 0) => { const b = at3(th, y0, .012), p = [0, .35, .7, 1].map((u) => { const v = at3(th + dx * u * u, lerp(y0, y1, u), .012 + .008 * u), g = (lag * 1.2 + sway * 2) * u * u * k, L = (y1 - y0) * k * 1.05; return [lerp(v[0] + g, b[0] + g * 2.5 + (hash(th) - .5) * .1 * u * k, HG), lerp(v[1], b[1] + u * L, HG), v[2]]; }); if (p[1][2] > -.01) wisps += wisp(p, w); };
    if (!tiny) for (const [th, y0, y1, w, dx] of [[-46, -.12, .24, .018, 4], [-51, -.04, .33, .014, 5], [45, -.14, .2, .014, -4], [50, -.02, .35, .018, -5], [-27, -.44, -.175, .02, 6], [-9, -.44, -.165, .018, -5], [13, -.42, -.17, .02, 5], [31, -.42, -.18, .018, -5], [150, .2, .42, .014, 5], [-155, .2, .42, .014, -4]]) q(th, y0, y1, w, dx);
    // upside down: the fringe falls away from the forehead, down the picture
    if (HG > .01) { const N = 15; for (let i = 0; i < N; i++) { const j = (i * 4) % N, th = -66 + 132 * j / (N - 1) + 6 * (hash(j) - .5), b = at3(th, -.44 - .07 * hash(j * 3) + .05 * (th / 66) ** 2, .0), L = (.3 + .16 * hash(j * 2.3)) * k * HG, w = (.034 + .022 * hash(j * 5)) * k, m = Math.sin(t * 1.5 + j) * .012 * k + lag * k * .8, x = -(b[0] - o.x) * .16 * hash(j * 1.3); if (b[2] < .0) continue; const e = [b[0] + x + m * 1.6, b[1] + L], A = [[b[0] - w * .2, b[1]], [b[0] - w * .8 + x * .1, b[1] + L * .18], [b[0] - w * 1.05 + x * .3 + m * .4, b[1] + L * .45], [e[0] - w * .45, b[1] + L * .8], e], Z = [[b[0] + w * .2, b[1]], [b[0] + w * .8 + x * .1, b[1] + L * .16], [b[0] + w * 1.05 + x * .3 + m * .4, b[1] + L * .42], [e[0] + w * .3, b[1] + L * .74], e];
        const d = curve([...A, ...Z.slice(0, -1).reverse()], [4]), sd = brushDT(A, [.1, .3, 1, 1.1, .3].map((v) => v * li * 1.3)) + brushDT(Z, [.1, .3, 1, 1.1, .3].map((v) => v * li * 1.3)); over += fillP(d, C.hair) + fillP(sd, INK) + (tiny || j % 3 === 1 ? "" : fillP(lens([[b[0] - w * .2, b[1] + L * .06], [b[0] - w * .3 + x * .3, b[1] + L * .3], [e[0] - w * .2, b[1] + L * .6]], (.008 + .01 * hash(j)) * k) + lens([[b[0] + w * .4, b[1] + L * .1], [b[0] + w * .4 + x * .3, b[1] + L * .28], [e[0] + w * .1, b[1] + L * .45]], .006 * k), C.hairL)); } }
  }
  const ears = ear("earF", true) + ear("ear", false), earLock = (() => { if (tiny || a > 118 || boy) return ""; let q = ""; for (const g of [-1, 1]) { const near1 = g * s < 0; if (!near1 && a > 28) continue; const L = [[g * 47, -.17], [g * 50, -.05], [g * 60, -.03], [g * 74, .0]].map(([th, y]) => at3(th, y, .01)); q += fillP(brushDT(L, [.02, .07, .05, .004].map((v) => v * k)), C.hair); } return q; })();
  const [mx, my] = K("mouth"), nk = K("neck"); Object.assign(at, { hairline: F3(0, -.19), chin: skP[10], mouth: Pf([mx, my]), neckTop: P(nk, -.02), neck: P([nk[0] - .02 * sa, .62], -.04) }); at.nose ??= at.mouth;
  at.eyeL = eyeAt[s > 0 ? -1 : 1] ?? F3(-ex * s, ey); at.eyeR = eyeAt[s > 0 ? 1 : -1] ?? F3(ex * s, ey); at.cheekL = F3(-.3 * s, .19); at.cheekR = F3(.3 * s, .19);
  // where the braids come out: behind the ears, HER right [0] and left [1]: { p: [x, y], z (toward us) }
  if (!boy) at.braids = [-1, 1].map((g) => { const r = P3(g * .335, .27, -.2); return { p: [r[0], r[1]], z: r[2] }; });
  logHead({ owner: o.owner ?? who, head: [o.x, o.y], rot: roll, headH: k, headW: .86 * k, jaw: at.neckTop, neckTop: at.neckTop, neckBase: P([nk[0], nk[1] + .3], -.05), k: 1, view: a < 60 ? "front" : a < 110 ? "side" : "back", hidden: true });
  const bkS = `<path d="${bkD}" fill="${C.hairS}" stroke="${INK}" stroke-width="${R1(thick)}" stroke-linejoin="round"/>`;
  if (a > 112) {   // from behind: the skull under short hair, the edges of the jaw
    const u = Math.sin((a - 180) * D2R) * .1, J = [[-.33, -.1], [-.385, .1], [-.36, .24], [-.27, .36], [-.16, .43], [.16, .43], [.27, .36], [.36, .24], [.385, .1], [.33, -.1]].map(([x, y]) => P([x * (boy ? 1.03 : .92) + (boy ? .5 : .3) * u, y])), d = curve(J, [0, 4, 5, 9]), nf = mix(C.f, C.s, .45);
    return { back: "", front: (a < 146 ? bkS + f : `<path d="${d}" fill="${nf}"/>` + (!boy && a < 165 ? "" : line(curve(J.slice(0, 5), [], false), lw * 1.2) + line(curve(J.slice(5), [], false), lw * 1.2))) + (boy ? over : "") + ears + cap() + wisps + (boy ? "" : over), at };
  }
  return { back: bkS, front: f + (boy ? over + ears + cap() : cap() + ears) + earLock + wisps + (boy ? "" : over), at };
}
// the lower edges of the hair: [th0, th1, y at th0, y at th1, depth of the slit after it, kind (0 blunt, 1 pointed, 2 smooth), out]
function girlLocks(fj, hg) {
  // a thick fringe cut at home: eleven locks of unequal width and length, some pointed
  const F = [-41, -34, -28, -19, -12, -4, 2, 11, 18, 26, 33, 41], SL = [.09, .16, .05, .13, .2, .06, .16, .1, .19, .07], KD = [0, 1, 0, 0, 1, 0, 0, 1, 0, 1, 0], front = [];
  for (let i = 0; i < F.length - 1; i++) { const e = Math.abs((F[i] + F[i + 1]) / 2) / 41, y = lerp(-.2 + .034 * (hash(i * 2.7 + 1) - .5) + .012 * e * e, -.45 + .06 * e * e, hg); front.push([F[i], F[i + 1], y - fj(i) + (i % 3 === 1 ? .012 : 0), y - fj(i) + (i % 3 === 2 ? .012 : 0), i === F.length - 2 ? 0 : SL[i] * (1 - hg), hg > .5 ? 0 : KD[i], fj(i) * .7]); }
  // beside the face the hair is drawn back behind the ears into the two braids
  const H = [[41, -.2], [43, -.1], [45, .03], [48, .14], [56, .24], [68, .3], [80, .33], [90, .345]].map(([a, y]) => [a, y < -.05 ? lerp(y, y - .16, hg) : y]), r = []; for (let i = 0; i < H.length - 1; i++) r.push([H[i][0], H[i + 1][0], H[i][1], H[i + 1][1], 0, 2]);
  const flip = r.map(([a, b, y, z, q, kd]) => [-b, -a, z, y, 0, kd]).reverse(), back = [], yb = (u) => .345 + .06 * Math.sin(Math.PI * clamp(u * 2.4)) * (u < .42 ? 1 : 0) - .1 * sm(.3, .5, u); for (let i = 0; i < 12; i++) { const y = (j) => yb(Math.min(j, 12 - j) / 12); back.push([90 + 15 * i, 105 + 15 * i, y(i), y(i + 1), 0, 2]); }
  return { front: [...flip, ...front, ...r], back, low: .3 };
}
function boyLocks(fj) {
  // very short: a jagged fringe high on the forehead, the ears free, close at the neck
  const F = [-46, -37, -27, -17, -8, 3, 13, 22, 32, 46], Y = [-.2, -.232, -.212, -.24, -.21, -.236, -.205, -.23, -.2], SL = [.07, .05, .1, .06, .11, .06, .09, .05], front = [];
  for (let i = 0; i < F.length - 1; i++) front.push([F[i], F[i + 1], Y[i] - fj(i), Y[i] - fj(i), i === F.length - 2 ? 0 : SL[i], 1]);
  const H = [[46, -.24], [49, -.12], [52, .02], [55, .05], [59, -.02], [64, -.1], [76, -.13], [90, -.09]], r = []; for (let i = 0; i < H.length - 1; i++) r.push([H[i][0], H[i + 1][0], H[i][1], H[i + 1][1], 0, 2]);
  const flip = r.map(([a, b, y, z, q, kd]) => [-b, -a, z, y, 0, kd]).reverse(), back = [], yb = (d) => lerp(-.09, .3, sm(0, 42, d)); for (let i = 0; i < 14; i++) { const a = 90 + 180 / 14 * i, b = 90 + 180 / 14 * (i + 1), y = (v) => yb(Math.min(v - 90, 270 - v)), in_ = i > 2 && i < 11; back.push([a, b, y(a) + (in_ ? .03 * hash(i) : 0), y(b) + (in_ ? .03 * hash(i) : 0), in_ ? .035 : 0, in_ ? 1 : 2]); }
  return { front: [...flip, ...front, ...r], back, low: .25 };
}
// a short braid along any chain of points (root -> end), px; r = half its thickness. A plain dark tie, a brush of hair under it
export function braidArt({ P, k, r = .075 * k, tail = .3 }) {
  const C = colours(), w = Math.max(2, .013 * k), n = P.length - 1, at = (u) => { const x = clamp(u) * n, i = Math.min(n - 1, Math.floor(x)), f = x - i, g = (j) => P[clamp(j, 0, n)], cat = (z) => { const [A, B, Q, W] = [g(i - 1)[z], g(i)[z], g(i + 1)[z], g(i + 2)[z]]; return .5 * (2 * B + (Q - A) * f + (2 * A - 5 * B + 4 * Q - W) * f * f + (3 * B - A - 3 * Q + W) * f ** 3); }; return [cat(0), cat(1)]; };
  let L = 0; for (let i = 0; i < n; i++) L += Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]); const fr = (u) => { const a = at(u - .04), b = at(u + .04), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return { p: at(u), c: (b[0] - a[0]) / l, n: (b[1] - a[1]) / l }; }, T = (q, rr, h) => ([m, v]) => [q.p[0] + q.c * v * h - q.n * m * rr, q.p[1] + q.n * v * h + q.c * m * rr];
  const uT = 1 - tail, N = Math.max(3, Math.min(6, Math.round(uT * L / (r * 1.45)))), st = uT / N, h = st * L, e = fr(uT + .02), Q = T(e, r, tail * L), ink = `stroke="${INK}" stroke-width="${R1(w * 1.6)}" stroke-linejoin="round"`;
  let s = `<path d="${curve([Q([-.42, 0]), Q([-.8, .3]), Q([-.72, .66]), Q([-.3, .9]), Q([.0, 1.12]), Q([.28, .86]), Q([.74, .62]), Q([.8, .28]), Q([.42, 0])], [0, 4, 8])}" fill="${C.hair}" ${ink}/>` + fillP([-.4, 0, .4].map((m) => lens([Q([m * .6, .14]), Q([m * 1.1, .42]), Q([m * .7, .74])], .1 * r)).join(""), C.hairL);
  for (let j = N - 1; j >= 0; j--) { const u = (j + .5) * st, q = fr(u), z = j % 2 ? 1 : -1, K = T(q, r * (1.05 - .18 * u), h); s += `<path d="${curve([[-z * .8, -.85], [-z * .1, -1.05], [z * .68, -.76], [z * 1.08, -.1], [z * 1.0, .5], [z * .58, 1.04], [-z * .05, 1.26], [-z * .42, 1.1], [-z * .34, .6], [-z * .5, .1]].map(K))}" fill="${C.hair}" ${ink}/>` + fillP([0, 1, 2].map((i) => lens([[-z * (.05 - i * .16), -.74 + i * .2], [z * (.55 - i * .1), -.4 + i * .24], [z * (.8 - i * .2), .2 + i * .2]].map(K), (.13 - .025 * i) * r)).join(""), j % 3 === 1 ? C.hairW : C.hairL, .95); }
  const R = T(fr(uT), r * .82, r * .5); s += `<path d="${curve([[-.8, -.5], [0, -.6], [.8, -.5], [.86, .5], [0, .62], [-.86, .5]].map(R), [0, 2, 3, 5])}" fill="${mix(M.khairL, INK, .35)}" ${ink}/>`;
  return s;
}
// ---------- the eye. sd -1 = the near one. u -.5 inner .. .5 outer corner
function eye(sd, X, q) {
  const { F3, Fl, k, C, li, small, tiny, G, faces } = q, [cx, cy, w, h] = G.eye, B = clamp(q.blink), dn = clamp(q.look[1]), up = (h * .56 * X.open + h * .03) * (1 - .3 * dn), lo = h * .45 * (1 - X.low) * (1 - .16 * dn) , tl = .012 - .034 * dn, c = (u, v) => [sd * (cx + u * w), cy + v], base = (u) => -tl * u * 2;
  const U = [[-.5, .08], [-.4, -.56], [-.16, -.96], [.12, -1], [.36, -.7], [.5, -.06]], L = [[.5, -.06], [.39, .56], [.16, .95], [-.14, .96], [-.38, .62], [-.5, .08]], dip = Math.max(h, .11), arc = X.arc, close = (u) => base(u) + dip * (.27 - .72 * arc) * (1 - 4 * u * u) + dip * .22 * arc + X.crs * .012;
  const Up = U.map(([u, v]) => c(u, lerp(base(u) + v * up, close(u), B))), Lo = L.map(([u, v]) => c(u, lerp(base(u) + v * lo, close(u), B * .94))); let s = "";
  if (B > .02) s += fillP(curve(Fl(Up.concat(U.slice().reverse().map(([u, v]) => c(u, base(u) + v * h * .62)))), [0, 5, 6, 11]), mix(C.f, C.s, .45), .8 * sm(.02, .4, B) * (1 - arc));
  if (B < .97) {
    const D = curve(Fl(Up.concat(Lo.slice(1, -1))), [5]); let i0 = fillP(D, C.white);
    i0 += fillP(curve(Fl(Up.concat(U.slice().reverse().map(([u, v]) => c(u, base(u) + v * up * .6 + .004)))), [0, 5, 6, 11]), C.whiteS, .62);
    const ir = G.irisR * X.iris, lx = q.look[0] * sd, ix = lx * (w * .5 - ir * .55) * .92 / w + .02, iy = cy - h * .01 + (q.look[1] > 0 ? q.look[1] * Math.max(.04, h * .45 * (1 - X.low) - G.irisR * X.iris * .72 + .012) : q.look[1] * h * .34), pc = c(ix, 0), [x, y] = F3(pc[0], iy), r = ir * k, sq = clamp(faces(pc[0]) * 1.03, .34, 1);
    {
      i0 += oval(x, y, r * sq, r * 1.03, mix(C.iris, INK, .82)) + oval(x, y, r * .88 * sq, r * .91, C.iris);
      if (!tiny) { const RL = [], n = small ? 7 : 16; for (let j = 0; j < n; j++) { const v = TAU * (j + .3 * hash(j)) / n, e = .55 + .1 * hash(j * 3); RL.push(lens([[x + Math.cos(v) * r * e * sq, y + Math.sin(v) * r * e], [x + Math.cos(v) * r * .84 * sq, y + Math.sin(v) * r * .87]], r * .07)); } i0 += fillP(RL.join(""), mix(C.iris, INK, .55), .8) + fillP(curve([[x - r * .7 * sq, y + r * .22], [x, y + r * .42], [x + r * .7 * sq, y + r * .22], [x + r * .42 * sq, y + r * .74], [x, y + r * .86], [x - r * .42 * sq, y + r * .74]]), mix(C.iris, C.l, .34), .7); }
      i0 += oval(x, y, r * .6 * sq, r * .62, E.pupil) + oval(x - r * .3 * sq, y - r * .36, r * .32 * sq, r * .35, E.glint, 1 - X.dull) + (tiny ? "" : oval(x + r * .36 * sq, y + r * .4, r * .15 * sq, r * .16, E.glint, .85 * (1 - X.dull)) + (q.under > .2 ? oval(x + r * .02, y + r * .66, r * .2 * sq, r * .09, E.flameL, .7 * q.under * (1 - X.dull)) : "") + oval(x + r * .3 * sq, y + r * .56, r * .3 * sq, r * .13, E.moonL, .75 * q.moA * (1 - .6 * X.dull), -24));
    }
    s += clipG(D, i0);
  }
  if (!tiny) s += brush(Fl(Lo), [.4, .8, .9, .8, .6, .3].map((v) => v * li * 1.1 * (B > .9 ? .1 : 1)), C.line);
  // upper lid: one swelling black stroke that ends in one short soft point
  const W = G.lash * k * (1 + .15 * B + .25 * arc), e5 = Up[5], wing = c(.555, e5[1] - cy + .002 + .012 * B * (1 - arc)); s += fillP(brushDT(Fl([...Up.slice(0, 5), [e5[0], e5[1] - .004], wing]), [.1, .62, .95, 1.12, 1.15, .7, .08].map((v) => v * W * .92)), M.lash);
  if (!small && B < .7) s += brush(Fl([[-.3, .72], [.02, 1], [.3, .74]].map(([u, v]) => c(u, base(u) + v * lo + .016))), [.1, 1, .1].map((v) => v * li * .8), mix(C.s, C.lip, .3), .5);   // the wet edge of the lower lid
  return s;
}
function brow(sd, X, q) {
  const { Fl, C, G, li, k, tiny } = q, b = G.brow, cx = G.eye[0], lift = X.open > 1 ? (X.open - 1) * .06 : 0, p = ([x, y], l, kn = 0) => [sd * (cx - x - kn * .026 * X.kn), b.y + y - l - lift - .012 * X.cheek + X.crs * .03];
  const o = p(b.o, X.bo * 1.25), m = p(b.m, X.ba + (X.bi + X.bo) * .42), i = p(b.i, X.bi * .92, 1), om = p([(b.o[0] + b.m[0]) / 2, (b.o[1] + b.m[1]) / 2 - .01], X.bo * .75 + X.ba * .7), mi = p([(b.m[0] + b.i[0]) / 2, (b.m[1] + b.i[1]) / 2 - .003], X.bi * .68 + X.ba * .6, .5), ww = b.w * k, L = Fl([o, om, m, mi, i], .02);
  return fillP(brushDT(L, [.06, .6, .95, 1.1, .35].map((v) => v * ww)), mix(C.hair, INK, .3));
}
function lines(X, q, K) {   // where the face really folds
  if (q.small) return ""; const { Fl, Pf, C, li, a, G, F3 } = q, l = (P, w, op = .9) => brush(P, P.map((_, i) => (i === 0 || i === P.length - 1 ? .1 : 1) * li * w), C.line, op); let s = "";
  const v = Math.max(X.crs * .8, X.kn > .55 ? X.kn * .6 : 0); if (v > .1) for (const g of [-1, 1]) { if (g > 0 && a > 62) continue; s += l(Fl([[g * .034, -.215], [g * .024, -.18], [g * .036, -.14]]), 1.1 * clamp(v)); if (X.kn > .9) s += l(Fl([[g * .062, -.205], [g * .05, -.18], [g * .058, -.15]]), .8 * X.kn); }
  if (X.crs) for (const g of [-1, 1]) { if (g > 0 && a > 55) continue; const cx = G.eye[0], w = G.eye[2]; for (const [u, y, du, dy] of [[.57, .01, .2, -.04], [.57, .045, .2, .02]]) s += l(Fl([[g * (cx + u * w), y], [g * (cx + (u + du * .5) * w), y + dy * .4], [g * (cx + (u + du) * w), y + dy]]), 1.2 * X.crs); s += l(Fl([[g * .09, .03], [g * .07, .07], [g * .1, .11]]), 1.2 * X.crs) + l(Fl([[g * .04, .09], [g * .058, .12], [g * .05, .15]]), X.crs); }
  if (X.cheek > .1) for (const g of [-1, 1]) { if (g > 0 && a > 55) continue; const cx = G.eye[0]; s += l(Fl([[g * (cx - .07), .108], [g * cx, .092], [g * (cx + .08), .1]]), 1.0 * X.cheek, .8); }
  void F3; void K; void Pf; return s;
}
function nose(p, wd, nost, X, q) {
  const { Pf, F3, Fl, k, C, lw, li, small, tiny, a, who, G, under, top, moA } = q, P = p.map(Pf), D = curve(P, [0, 8]); let s = "";
  // the ball of the nose catches the light from below. One small soft shadow under it, one short stroke on the bridge, two dots
  const tip = L2(P[4], L2(P[2], P[6], .5), .62), r = Math.hypot(P[6][0] - P[2][0], P[6][1] - P[2][1]) / 2, tn = sm(14, 40, a), sd = mix(C.s, C.blush, .4);
  if (a > 14) s += clipG(D, fillP(D, mix(C.f, C.l, .35 * under), tn) + fillP(curve([P[0], P[1], P[2], L2(P[2], P[3], .7), L2(P[3], tip, .5), L2(P[2], tip, .5), L2(P[1], P[7], .4), P[0]], [0, 3]), C.s, .4 * tn));
  s += oval(tip[0], tip[1] - r * .08, r * .8, r * .62, mix(C.f, C.l, .75 * under + .2 * top), .6);
  for (const [z, op] of small ? [[1, .5]] : [[1.18, .22], [1, .42]]) s += fillP(curve([[-.72, .12], [-.42, .42], [0, .5], [.42, .42], [.72, .12], [.62, .62], [.2, .86], [-.2, .86], [-.62, .62]].map(([X0, Y0]) => [tip[0] + X0 * r * z, tip[1] + (Y0 * z - .02) * r]), [0, 4]), sd, op);
  s += oval(tip[0] - r * .12, tip[1] - r * .12, r * .26, r * .18, "#fff6e4", .45 * under + .25 * top) + (X.nw ? oval(tip[0] + r * .3, tip[1] + r * .2, r * .2, r * .13, E.glint, .95 * X.nw) : "");
  if (!small && a < 62 && moA < .95) { const y = G.hatch, q = (1 - sm(40, 62, a)) * (1 - moA); s += [[.03, .2], [.021, .3]].map(([z, op]) => fillP(curve([F3(-z, y - .03, .05), F3(0, y - .062 - z * .3, .05), F3(z, y - .03, .05), F3(z * .8, y + .012, .05), F3(0, y + .004 + z * .5, .05), F3(-z * .8, y + .012, .05)]), C.s, op * q * .3)).join("") + fillP(lens([F3(.006, y - .05, .05), F3(.012, y - .02, .05), F3(.009, y + .008, .05)], li * .9), mix(C.s, C.line, .4), .6 * q); }
  for (const [i, g] of [[0, -1], [2, 1]]) { if (tiny || (g > 0 && a > 60)) continue; const [x, y] = Pf([nost[i], nost[i + 1]]), z = .012 * k * (g < 0 ? 1 - .5 * sm(30, 80, a) : 1 - sm(30, 60, a)); if (z > 1) s += fillP(curve([[x - z, y + .18 * z], [x - .1 * z, y - .5 * z], [x + z, y + .12 * z], [x, y + .3 * z]]), mix(C.s, INK, .7), .95); }
  const N = 20, at = (u) => { const x = clamp(u) * 8, i = Math.min(7, Math.floor(x)), f = x - i, g = (j) => P[clamp(j, 0, 8)], [A, B, Q, W] = [g(i - 1), g(i), g(i + 1), g(i + 2)]; return [0, 1].map((z) => .5 * (2 * B[z] + (Q[z] - A[z]) * f + (2 * A[z] - 5 * B[z] + 4 * Q[z] - W[z]) * f * f + (3 * B[z] - A[z] - 3 * Q[z] + W[z]) * f ** 3)); }, L = Array.from({ length: N + 1 }, (_, i) => at(i / N)), W = Array.from({ length: N + 1 }, (_, i) => { const x = i / N * 8, j = Math.min(7, Math.floor(x)); return lerp(wd[j], wd[j + 1], x - j) * lw * .72; });
  return s + fillP(brushDT(L, W), mix(C.line, INK, .5));
}
const FFd = (Fl, L) => curve(Fl(L));
function mouth([cx, cy, wn, wf], X, talk, q) {
  const { Pf, k, C, li, a, small, tiny, G, t } = q, prof = sm(58, 85, a), mo = Math.max(0, X.mo * (1 - .35 * talk) + talk * X.tk * (.055 + .02 * X.te)), wide = X.mw * (1 - talk * .08), N = 11, up = [], lo = [], mid = (N - 1) / 2, share = lerp(.42, .12, clamp(X.ms)) + .06 * X.mr, bow = X.ms * (X.ms < 0 ? .024 + .018 * clamp(X.mo * 15) : .042) * (1 - .35 * prof) * (1 - .5 * clamp(X.ms * mo * 12)), W = (u) => (u < 0 ? wn : wf) * wide * (1 - X.mr * .3 * clamp(mo * 12)), qv = X.lq ? .004 * X.lq * Math.sin(t * 31) : 0, y0 = cy + X.my - (X.ms > 0 ? .006 * X.ms : 0) - .012 * clamp(X.press), [lu, ll] = G.lips.map((v) => v * (1 - .5 * clamp(X.press)));
  for (let i = 0; i < N; i++) { const u = i / (N - 1) * 2 - 1, x = cx + u * W(u), b = y0 + bow * (1 - 2 * Math.abs(u) ** lerp(2, 2.9, clamp(X.ms * 1.6 - mo * 8))) - X.sq * .02 * (u > 0 ? u : 0) + qv * Math.sin(u * 5) + (X.press > .6 ? .005 * Math.sin(u * 9) * X.press : 0), f = Math.max(0, 1 - Math.abs(u) ** (X.ms > .3 ? 2.6 : 2.1)) ** .55; up.push([x, b - f * mo * share]); lo.push([x - prof * mo * .22 * f, b + f * mo * (1 - share)]); }
  let s = ""; const bump = (u, v) => v * Math.max(0, 1 - Math.abs(u) ** 2.2), upL = up.map(([x, y], i) => { const u = (i - mid) / mid; return [x + prof * .012 * (1 - u * u), y - bump(u, lu) * (1 - .25 * Math.exp(-((u / .18) ** 2)))]; }), loL = lo.map(([x, y], i) => { const u = (i - mid) / mid; return [x + prof * .008 * (1 - u * u), y + bump(u, ll)]; });
  s += fillP(curve([...upL, ...up.slice().reverse()].map(Pf), [0, N - 1, N, 2 * N - 1]), mix(C.lip, C.f, .5), .6) + fillP(curve([...lo, ...loL.slice().reverse()].map(Pf), [0, N - 1, N, 2 * N - 1]), mix(C.lip, C.f, .58), .6);
  if (!small) s += oval(...Pf([cx + (wf - wn) * .2, lerp(lo[5][1], loL[5][1], .55)]), (wn + wf) * .2 * wide * k, ll * .28 * k, C.l, .55 * (1 - clamp(X.press))) + brush([-.32, 0, .32].map((u) => Pf([cx + u * W(u), loL[5][1] + .022])), [.1, 1.1, .1].map((v) => v * li), C.line, .85);
  if (mo > .004) {
    const D = curve([...up, ...lo.slice(1, -1).reverse()].map(Pf), X.mr > .55 ? [] : [0, N - 1]), ty = Math.max(...lo.map((p) => p[1])); let i0 = "";
    if (mo > .018) { const [tx, tty] = Pf([cx + (wf - wn) * .25 * wide - prof * .03, ty - mo * .02]); i0 += oval(tx, tty, (wn + wf) * .4 * wide * k, mo * .42 * k, C.tongue) + (small ? "" : oval(tx, tty + mo * .05 * k, (wn + wf) * .22 * wide * k, mo * .2 * k, mix(C.tongue, C.l, .3), .6));
      const th = Math.min(.036, mo * .36) * clamp(Math.max(X.te, talk * .7)); if (th > .003) i0 += fillP(curve([...up, ...up.slice().reverse().map(([x, y], i) => [x, y + th * (1 - .4 * ((i - mid) / mid) ** 2)])].map(Pf), [0, N - 1, N, 2 * N - 1]), M.white); if (X.gap > .3) { const g = [6, 7].map((i) => lerp(0, 1, i / 10)), P0 = (u, d) => { const i = u * (N - 1), j = Math.floor(i), f = i - j, q = L2(up[j], up[Math.min(N - 1, j + 1)], f); return Pf([q[0], q[1] + d]); }; i0 += fillP(curve([P0(.56, -.004), P0(.665, -.004), P0(.66, th * 1.12 * X.gap), P0(.565, th * 1.12 * X.gap)], [0, 1, 2, 3]), C.dark) + fillP([.3, .45, .78].map((u) => lens([P0(u, .002), P0(u, th * .9)], li * .7)).join(""), C.line, .6); void g; } }
    if (X.clen > .02) { i0 += `<g${op1(clamp(X.clen * (1 - talk * .3)))}>` + fillP(D, M.white); const my2 = up.map((p, i) => [p[0], lerp(p[1], lo[i][1], .5)]); i0 += brush(my2.map(Pf), my2.map((_, i) => (i === 0 || i === N - 1 ? .2 : 1) * li), C.line) + fillP([1.4, 2.6, 3.8, 5, 6.2, 7.4, 8.6].map((j) => { const i = Math.floor(j), f = j - i, A = L2(up[i], up[i + 1], f), B = L2(lo[i], lo[i + 1], f); return lens([Pf(A), Pf(B)], li * .7); }).join(""), C.line, .75) + "</g>"; }
    s += fillP(D, C.dark) + clipG(D, i0) + fillP(brushDT(up.map(Pf), [.3, .8, 1, 1.1, 1.1, 1, 1.1, 1.1, 1, .8, .3].map((v) => v * .0125 * k)), INK) + fillP(brushDT(lo.map(Pf), lo.map((_, i) => (.5 + .3 * Math.sin(Math.PI * i / (N - 1))) * .0125 * k)), INK);
  } else s += fillP(brushDT(up.map(Pf), [.3, .95, .95, .75, .55, .48, .55, .75, .95, .95, .3].map((v) => v * .0112 * k)), INK);
  if (X.tng > .02) { const [lx, ly] = lo[5], T = (x, y) => Pf([lx + x * wn, ly + (y - .35) * .15 * X.tng]), d = curve([T(-.62, .0), T(-.72, .6), T(-.46, 1.12), T(0, 1.26), T(.46, 1.12), T(.72, .6), T(.62, .0), T(0, -.12)], [0, 6]); s += `<path d="${d}" fill="${mix(C.tongue, C.l, .22)}" stroke="${INK}" stroke-width="${R1(.012 * k)}" stroke-linejoin="round"/>` + fillP(lens([T(0, .1), T(.03, .5), T(0, .85)], .012 * k), C.line, .7) + fillP(lens([T(-.36, .35), T(-.36, .7), T(-.2, .92)], .02 * k), C.l, .5); }
  if (!tiny && X.ms > .1) for (const g of [-1, 1]) { const e = g < 0 ? up[0] : up[N - 1]; if (g > 0 && a > 45) continue; s += brush([[e[0] + g * .002, e[1] - .012], [e[0] + g * .009, e[1] - .001], [e[0] + g * .004, e[1] + .01]].map(Pf), [.1, 1, .1].map((v) => v * li * clamp(X.ms * 2)), C.line, .8); }
  return s;
}
// a tear: v .3 = it stands on the lower lid, 1 = it has run down over the cheek and hangs at the jaw
function tearOf(sd, v, X, q) {
  const { Fl, F3, k, C, G, li, tiny } = q, [cx, cy, w, h] = G.eye, wl = Math.min(1, v / .3), lo = h * .45 * (1 - X.low) * (X.shut ? .5 : 1), x = (u) => sd * (cx + u * w), y0 = cy + lo + .004, wh = mix(E.tear, "#ffffff", .5);
  const pool = curve(Fl([[x(-.36), cy + lo * .72], [x(-.05), y0 - .006], [x(.38), cy + lo * .5], [x(.32), y0 + .006], [x(.02), y0 + .016], [x(-.26), y0]]), [0, 2]); let s = fillP(pool, E.tear, .55 * wl) + (tiny ? "" : fillP(lens(Fl([[x(-.3), y0 - .008], [x(.0), y0 + .002], [x(.3), y0 - .012]]), .007 * k), "#ffffff", .9 * wl)); if (v <= .3) return s;
  const u = clamp((v - .3) / .7), T = [[.22, y0], [.34, .15], [.36, .24], [.3, .33], [.12, .418]], n = 12, ptA = (z) => { const e = z * 4, i = Math.min(3, Math.floor(e)), f = e - i; const [a, b] = [T[i], T[i + 1]]; return [sd * (cx + lerp(a[0], b[0], f) * w * 1.0), lerp(a[1], b[1], f)]; }, L = Array.from({ length: n + 1 }, (_, i) => ptA(u * i / n));
  const wd = L.map((_, i) => (i === 0 ? .3 : 1) * (.013 + .004 * Math.sin(i * 1.9)) * k), A = Fl(L), end = A[n]; s += fillP(brushDT(A, wd), E.tear, .34);
  const side = (g) => L.map(([a, b], i) => [a + g * (.0065 + .002 * Math.sin(i * 1.9)) * (i ? 1 : .3), b]); s += fillP(brushDT(Fl(side(1)), L.map((_, i) => (i === 0 ? .3 : .9) * .006 * k)), wh, .95) + fillP(brushDT(Fl(side(-1)), L.map((_, i) => (i === 0 ? .3 : .75) * .005 * k)), wh, .8);
  const r = .014 * k * (.6 + .4 * u); s += `<path d="${curve([[end[0], end[1] - 2.1 * r], [end[0] + .8 * r, end[1] - .2 * r], [end[0] + .62 * r, end[1] + .8 * r], [end[0], end[1] + 1.1 * r], [end[0] - .62 * r, end[1] + .8 * r], [end[0] - .8 * r, end[1] - .2 * r]], [0])}" fill="${E.tear}" stroke="${mix(C.s, INK, .35)}" stroke-width="${R1(li * .35)}"/>` + (tiny ? "" : oval(end[0] - r * .25, end[1] + r * .15, r * .25, r * .35, "#ffffff", .95));
  void F3; return s;
}
export const girlHead = (o) => head(o, GIRL);
export const boyHead = (o) => head(o, BOY);
export const HEADS = { girl: girlHead, boy: boyHead };
