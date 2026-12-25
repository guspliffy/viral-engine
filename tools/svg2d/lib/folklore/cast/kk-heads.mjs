// Say "black": THE HEADS. gulHead (10: big dark eyes, strong brows, ears showing, very long loose dark brown hair, middle parting) and motherHead (~34: Gul's eyes and brows, tired and kind, hair pinned up). K1, 24 Dec 2026. Typed off design/ref/key-i1-v2 and key-i6-v2.
// ============================== USAGE ==============================
//   import { gulHead, motherHead, KK_EXPR, blinkAt } from "./folklore/cast/kk-heads.mjs";      per frame KK.resetIds(); KK.mood(..) first
//   gulHead({ x, y, k, yaw, pitch, roll, bodyYaw, expr, look, talk, blink, tear, frozenTear, frost, snowIn, wind, combAt, neck, light, rim, past, t, seed }) -> { back, front, at }     DRAW: back, body, front. Never front alone: the hair is one drawing in two layers
//   x, y = head centre (px), k = px per hh (skull top to chin, no hair). yaw + = faces screen right, -90..90 and 130..180 from behind. pitch + = looks down (-26..26). roll + = tips clockwise. bodyYaw = where the shoulders face (the long hair lies on them)
//   expr: a name | { from, to, u } (a blend: ALWAYS use it for a change) | { name, ...fields of B0 }
//     calm stiff afraid terror scream shout blurt clever relief smile joy listening lipsShut eyesShut sleepy asleep yawn waking frozen pleading      waking takes u by itself: { from: "asleep", to: "waking", u }, then to: "frozen"
//   talk 0..1 opens the mouth of every expression; blink 0..1; look [x, y] SCREEN directions -1..1 (stiff has none of its own: give look)
//   tear 0..1: .3 = it wells, 1 = it has run down; frozenTear: true = it stands still as ice      frost 0..1 ice in lashes, brows, hair      snowIn 0..1 flakes in the hair
//   wind -1..1 blows the long hair to screen left / right (0 = hangs; .25 = a breeze; 1 = straight out)      past(t) -> { x, y, roll } = the head earlier: the hair lags behind
//   combAt [x, y] screen: the locks under the comb are pulled up toward that point (combPull 0..1, default 1)      neck [x, y] screen = where the neck meets the shoulders (default straight below)
//   light: 1 | -1 = the light comes from screen right / left; rim: a colour = a hard light edge on that jaw and in the hair
//   at = { crown, top, chin, mouth, eyeL, eyeR (screen left / right), nose, neckTop, ear, throat } screen px.       Weight: 45 to 60 KB
// ===================================================================
import * as KK from "../../legend-kk-look.mjs";
import { logHead } from "../../limbs.mjs";
import { curve, brushD, brush, fillP, line, blinkAt, sm } from "./tu-heads.mjs";
import { hairOf } from "./kk-hair.mjs";
export { curve, brushD, brush, fillP, line, blinkAt, sm };
const { M, E, INK, lerp, clamp, hash, mix, uid } = KK;
const D2R = Math.PI / 180, R1 = (v) => { const q = Math.round(v * 10) / 10; return Object.is(q, -0) ? 0 : q; }, op1 = (o) => (o < 1 ? ` opacity="${Math.round(o * 100) / 100}"` : "");
const oval = (cx, cy, rx, ry, c, op = 1) => (op < .02 ? "" : `<ellipse cx="${R1(cx)}" cy="${R1(cy)}" rx="${R1(rx)}" ry="${R1(ry)}" fill="${c}"${op1(op)}/>`);
export const clip = (d, inner) => { if (!inner) return ""; const id = uid("h"); return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`; };
const L2 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
export const along = (P, u) => { const n = P.length - 1, x = clamp(u) * n, i = Math.min(n - 1, Math.floor(x)), f = x - i, g = (j) => P[clamp(j, 0, n)], [a, b, c, d] = [g(i - 1), g(i), g(i + 1), g(i + 2)]; return [0, 1].map((q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * f + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * f * f + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * f ** 3)); };

// one hair: a line that swells and thins, from 4 points of a longer one
export function hairD(Q, w) { const n = Q.length - 1; if (n < 1) return ""; const P = [0, 1 / 3, 2 / 3, 1].map((u) => along(Q, u)), a = Math.hypot(P[2][0] - P[1][0], P[2][1] - P[1][1]) || 1, nx = -(P[2][1] - P[1][1]) / a * w * .5, ny = (P[2][0] - P[1][0]) / a * w * .5, x0 = R1(P[0][0]), y0 = R1(P[0][1]), x3 = R1(P[3][0]), y3 = R1(P[3][1]);
  const ct = (g) => { const A = [P[1][0] + nx * g, P[1][1] + ny * g], B = [P[2][0] + nx * g, P[2][1] + ny * g]; return [0, 1].map((q) => [(-5 * P[0][q] + 18 * A[q] - 9 * B[q] + 2 * P[3][q]) / 6, (2 * P[0][q] - 9 * A[q] + 18 * B[q] - 5 * P[3][q]) / 6]); }, [ax, ay] = ct(1), [bx, by] = ct(-1), N = (...v) => v.map((z) => { const q = R1(z); return q < 0 ? String(q) : " " + q; }).join("").trimStart();
  return `M${x0} ${y0}c${N(ax[0] - x0, ay[0] - y0, ax[1] - x0, ay[1] - y0, x3 - x0, y3 - y0)}c${N(bx[1] - x3, by[1] - y3, bx[0] - x3, by[0] - y3, x0 - x3, y0 - y3)}Z`; }
// shorter numbers for a finished picture: same drawing, a quarter less
export const slimD = (svg) => svg.replace(/ d="([^"]*)"/g, (m, d) => ` d="${d.replace(/ -/g, "-").replace(/(^|[^\d.])0\.(\d)/g, "$1.$2").replace(/(c[^a-zA-Z]*)(?:c([^a-zA-Z]*))+/g, (q) => q[0] + q.slice(1).split("c").map((v, i) => (i && v[0] !== "-" ? " " + v : v)).join(""))}"`);
export const flake = (p, r, i = 0) => { const a = r * (1 + .4 * hash(i * 1.3)), b = r * (.8 + .4 * hash(i * 2.9)); return `M${R1(p[0] - a)} ${R1(p[1])}q${R1(a * .1)} ${R1(-b)} ${R1(a)} ${R1(-b)}t${R1(a * .9)} ${R1(b * .9)}t${R1(-a * .7)} ${R1(b * .95)}t${R1(-a * 1.2)} ${R1(-b * .85)}Z`; };
const part = (Q, a, b) => [0, .25, .5, .75, 1].map((u) => along(Q, lerp(a, b, u)));
// ---------- the key drawings, hh, origin = head centre, crown -.5, chin .5, at yaw 0, 40, 85, 130, 180 ----------
const YAWS = [0, 40, 85, 130, 180];
const keyed = (T, a) => { let i = 0; while (i < YAWS.length - 2 && a > YAWS[i + 1]) i++; const u = clamp((a - YAWS[i]) / (YAWS[i + 1] - YAWS[i])), G = (p, q) => (Array.isArray(p) ? p.map((v, j) => G(v, q[j])) : lerp(p, q, u)); return G(T[i], T[i + 1] ?? T[i]); };
// skin: 0 top far 1 forehead 2 brow 3 eye 4 cheek 5 under the nose 6 upper lip 7 mouth 8 lower lip 9 chin front 10 chin 11 jaw 12 jaw corner 13 before the ear 14 temple 15 top near
const face = (H) => H.concat([[-H[9][0], H[9][1]], [-H[7][0], H[7][1]], [-H[4][0], H[4][1]], [-H[2][0], H[2][1]], [-H[0][0], H[0][1]]]);
const BACK = [[[.33, -.3], [.37, -.15], [.38, -.03], [.385, .06], [.385, .13], [.375, .2], [.36, .26], [.34, .31], [.31, .36], [.27, .42], [.2, .45], [.12, .42], [.09, .36], [.08, .25], [.12, .0], [.22, -.28]],
  [[.28, -.3], [.32, -.15], [.33, -.03], [.33, .06], [.33, .13], [.32, .2], [.31, .24], [.3, .26], [.29, .28], [.27, .3], [.25, .3], [.24, .3], [.23, .28], [.22, .2], [.22, .0], [.22, -.28]]];
const P_EYE = [[.42, .0, .05, .08, 1], [.42, .0, .03, .08, 1]], P_NOSE = [Array(9).fill([.4, .1]), Array(9).fill([.35, .1])];
const GUL = {
  id: "gul", skin: [
    face([[.22, -.38], [.303, -.22], [.323, -.07], [.331, .03], [.33, .115], [.317, .195], [.291, .27], [.252, .338], [.196, .404], [.112, .472], [0, .5]]),
    [[.3, -.38], [.366, -.22], [.374, -.08], [.379, .03], [.389, .11], [.38, .185], [.357, .262], [.328, .33], [.28, .4], [.208, .466], [.105, .5], [-.015, .455], [-.125, .365], [-.215, .195], [-.21, -.04], [-.05, -.4]],
    [[.3, -.39], [.372, -.23], [.384, -.1], [.362, .01], [.378, .12], [.376, .2], [.4, .272], [.378, .325], [.386, .372], [.362, .438], [.262, .495], [.12, .45], [.02, .375], [-.055, .22], [-.04, -.02], [.08, -.4]], ...BACK],
  eyeN: [[-.162, .05, .172, .13, 0], [.043, .05, .168, .132, 0], [.279, .05, .104, .132, 1], ...P_EYE], eyeF: [[.162, .05, .172, .13, 0], [.305, .047, .126, .128, 0], [.41, .055, .03, .1, 0], ...P_EYE],
  nose: [[[-.022, .06], [-.026, .15], [-.058, .2], [-.05, .23], [0, .244], [.05, .23], [.058, .2], [.026, .15], [.022, .06]], [[.19, .05], [.206, .145], [.18, .198], [.194, .23], [.256, .246], [.326, .224], [.34, .184], [.295, .125], [.256, .04]], [[.35, -.01], [.345, .13], [.328, .198], [.342, .23], [.4, .24], [.45, .214], [.457, .175], [.41, .11], [.368, .005]], ...P_NOSE],
  nw: [[0, 0, .75, .8, .16, .8, .75, 0, 0], [0, 0, .65, .8, .3, .75, .8, .25, 0], [0, 0, .4, .8, .9, 1, 1, 1, .8]], nostril: [[-.026, .026], [.226, .284], [.385, .43]],
  mouth: [[0, .352, .092, .092], [.234, .352, .092, .06], [.374, .334, .08, .012], [.4, .3, .03, .01], [.35, .3, .02, .01]], ear: [[-.352, .125, 1.1], [-.245, .13, 1.16], [-.05, .125, 1.14], [.18, .13, 1.08], [.4, .12, 1.0]], earF: [[.352, .125, 1.1], [.4, .125, .6], [.3, .12, .4], [-.32, .12, .7], [-.4, .12, 1.0]], earR: .076,
  browY: -.121, brow: { o: [-.118, .046], m: [-.018, -.004], i: [.09, .004], w: .04 }, irisR: .057, lash: .029, blushAt: [[-.2, .19, .072], [-.03, .19, .072], [.23, .18, .064]], neck: [[0, .42], [-.02, .42], [-.06, .38], [-.03, .38], [0, .38]], lip: 1.12, thin: .55, soft: true,
};
const MOTHER = {
  id: "mother", skin: [
    face([[.21, -.4], [.312, -.25], [.33, -.08], [.334, .02], [.338, .1], [.33, .18], [.31, .26], [.282, .335], [.232, .41], [.135, .485], [0, .51]]),
    [[.28, -.4], [.366, -.24], [.374, -.08], [.38, .01], [.398, .1], [.392, .185], [.376, .262], [.356, .335], [.31, .41], [.236, .485], [.11, .512], [-.03, .465], [-.135, .375], [-.21, .18], [-.2, -.05], [-.05, -.42]],
    [[.29, -.41], [.37, -.25], [.39, -.11], [.364, -.01], [.38, .1], [.38, .185], [.404, .262], [.383, .322], [.394, .37], [.386, .445], [.28, .508], [.13, .465], [.03, .385], [-.05, .2], [-.03, -.04], [.08, -.42]], ...BACK],
  eyeN: [[-.155, -.004, .164, .102, 0], [.052, -.004, .158, .104, 0], [.28, -.002, .1, .102, 1], ...P_EYE], eyeF: [[.155, -.004, .164, .102, 0], [.314, -.008, .118, .1, 0], [.41, .0, .03, .08, 0], ...P_EYE],
  nose: [[[-.026, -.04], [-.03, .08], [-.062, .15], [-.05, .192], [0, .21], [.05, .192], [.062, .15], [.03, .08], [.026, -.04]], [[.19, -.04], [.214, .08], [.192, .15], [.206, .19], [.276, .212], [.36, .192], [.376, .148], [.318, .07], [.266, -.05]], [[.35, -.07], [.35, .08], [.332, .15], [.348, .192], [.42, .21], [.5, .19], [.512, .145], [.446, .06], [.374, -.05]], ...P_NOSE],
  nw: [[0, 0, .5, 1.05, .55, 1.05, .5, 0, 0], [0, 0, .5, 1, .75, 1, 1, .8, .1], [0, 0, .3, .8, .9, 1, 1, 1, .8]], nostril: [[-.026, .026], [.24, .306], [.4, .48]],
  mouth: [[0, .33, .092, .092], [.25, .33, .092, .06], [.383, .322, .086, .012], [.4, .3, .03, .01], [.35, .3, .02, .01]], ear: [[-.365, .06, 1.05], [-.24, .08, 1.12], [-.045, .07, 1.1], [.16, .08, 1.02], [.38, .07, .95]], earF: [[.365, .06, 1.05], [.4, .07, .5], [.3, .07, .4], [-.3, .07, .6], [-.38, .07, .95]], earR: .098,
  browY: -.116, brow: { o: [-.112, .045], m: [-.018, -.01], i: [.085, .004], w: .036 }, irisR: .043, lash: .024, blushAt: [[-.21, .13, .06], [-.035, .135, .062], [.225, .13, .055]], neck: [[0, .44], [-.01, .44], [-.05, .4], [-.03, .4], [0, .4]], lip: 1.35, up: true,
};

// ---------- expressions. open = upper lid, low = lower lid up, bi bo ba = brow inner / outer / arch up, kn = brows together, mo = mouth open, ms = smile, mw = width, mr = round, my = down, lau = the mouth hangs from its upper line, shut = lids closed,
// hap = they close in an upward bow, press = lips pressed, bl = blush, sk = one brow and one mouth corner up, te = teeth, tr = trembles, sq = squeezed ----------
export const B0 = { open: .95, low: 0, bi: 0, bo: 0, ba: 0, kn: 0, mo: 0, ms: .05, mw: .92, mr: 0, my: 0, lau: 0, shut: 0, hap: 0, press: 0, bl: .55, sk: 0, te: 0, tr: 0, lx: 0, ly: 0, iris: 1, tear: 0, cheek: 0, sq: 0 };
export const KK_EXPR = {
  calm: {}, stiff: { open: 1.1, bi: .034, bo: -.014, ms: -.5, mw: .86, press: .3, iris: .94, bl: .5, kn: .2 }, afraid: { open: 1.12, bi: .044, bo: -.014, mo: .026, ms: -.5, mw: .84, iris: .9, bl: .45, te: .7, kn: .2, tr: .25 },
  terror: { open: 1.32, low: -.12, bi: .05, bo: .006, ba: .012, mo: .15, ms: -.3, mw: .86, mr: .55, iris: .72, bl: .2, te: .9, tr: .8 }, scream: { open: .62, low: .3, bi: .012, bo: -.02, kn: 1, mo: .3, ms: -.15, mw: 1.2, mr: .35, te: 1, iris: .84, bl: 1, sq: 1, cheek: .5, tr: .7 },
  shout: { open: .98, low: .1, bi: -.012, bo: .012, kn: .8, mo: .17, ms: -.1, mw: 1.08, mr: .25, te: 1, iris: .92, bl: .9, sq: .4 }, blurt: { open: 1.06, bi: .024, bo: .016, ba: .012, mo: .062, ms: .25, mw: .9, mr: .2, te: .8, bl: .6 }, clever: { open: 1.04, low: .1, bi: .008, bo: .02, ba: .022, ms: .62, mw: .95, sk: .9, bl: .75, cheek: .2 },
  relief: { open: .74, low: .2, bi: .036, bo: -.012, ms: .55, mw: .98, mo: .03, bl: .8, cheek: .3, te: .6 }, smile: { open: .92, low: .2, bi: .012, bo: .002, ba: .012, ms: .72, mw: 1.0, mo: .05, lau: .8, te: 1, bl: .9, cheek: .5 }, joy: { open: .62, low: .4, bi: .048, bo: -.014, ms: 1.05, mw: 1.24, mo: .1, lau: .85, te: 1, bl: 1, cheek: 1, tear: .3 },
  listening: { open: 1.06, bi: .018, bo: .004, ba: .008, ms: -.12, mw: .8, mo: .012, bl: .5, iris: .96 }, lipsShut: { open: 1.3, low: -.1, bi: .046, bo: -.002, ba: .008, ms: -.3, mw: .82, press: 1, iris: .74, bl: .4, tr: .4 }, eyesShut: { shut: 1, low: .3, bi: .04, bo: -.026, kn: .7, ms: -.5, mw: .82, press: .5, bl: .4, sq: .5, tr: .3 },
  sleepy: { open: .46, low: .12, bi: .018, bo: -.008, ms: .5, mw: .9, bl: .9, ly: .12 }, asleep: { shut: 1, bi: .012, bo: -.008, ms: .5, mw: .88, bl: .9 }, yawn: { shut: 1, low: .3, bi: .034, bo: .0, ba: .012, mo: .32, ms: -.1, mw: .8, mr: 1, te: .5, bl: .95, sq: .6 },
  waking: { open: .82, low: .02, bi: .014, bo: .0, ms: .0, mw: .84, bl: .7, iris: .96 }, frozen: { open: 1.14, low: -.04, bi: .04, bo: -.004, ms: -.35, mw: .78, mo: .014, iris: .84, bl: .7, tr: .15 }, pleading: { open: 1.04, low: .16, bi: .062, bo: -.026, mo: .045, ms: -.6, mw: .86, te: .5, bl: .6, kn: .3 },
};
export function expression(e) {
  const named = (n) => { if (!KK_EXPR[n]) throw new Error(`kk-heads: no expr "${n}" (have ${Object.keys(KK_EXPR).join(", ")})`); return { ...B0, ...KK_EXPR[n] }; }, blend = (a, b, u) => { const o = {}; for (const q in B0) o[q] = lerp(a[q], b[q], clamp(u)); return o; };
  const one = (q) => (q == null ? named("calm") : typeof q === "string" ? named(q) : q.from !== undefined ? blend(one(q.from), one(q.to), q.u ?? 0) : { ...named(q.name ?? "calm"), ...q }); return one(e);
}
// skin and coat as they are painted on people: a little warmer and lighter than the plain colour of the mood (head, neck, hands, coat all take these)
export const tone = () => ({ skin: mix(mix(M.skin, M.skinL, .32), M.blush, .08), skinS: mix(M.skinS, M.blush, .22), skinL: M.skinL, coat: mix(M.coat, M.knit, .36), coatS: mix(M.coatS, M.knitS, .32), coatL: mix(M.coatL, M.knit, .2) });
const colours = () => ({ f: tone().skin, s: tone().skinS, l: M.skinL, line: mix(M.skinS, INK, .5), hair: M.hair, hairS: M.hairS, hairL: M.hairL, hairD: mix(M.hairS, INK, .6), brow: mix(M.hairS, INK, .35), white: mix(M.white, E.glint, .8), whiteS: mix(M.skinS, M.white, .5), iris: mix(M.iris, M.hairL, .12), irisL: mix(M.hairL, M.skin, .1), lip: M.lip, blush: mix(M.blush, M.scarfL, .35) });

function head(o, G) {
  const k = o.k ?? 200, t = o.t ?? 0, seed = o.seed ?? 1, X = expression(o.expr), C = colours(), talk = clamp(o.talk ?? 0), small = k < 130, lt = (o.light ?? 1) >= 0 ? 1 : -1, rim = o.rim ?? null, frost = clamp(o.frost ?? 0), snow = clamp(o.snowIn ?? 0), wd = clamp(o.wind ?? 0, -1, 1);
  const wrap = (v) => ((((v + 540) % 360) + 360) % 360) - 180, yaw = wrap(o.yaw ?? 0), s = yaw < 0 ? -1 : 1, a = Math.abs(yaw), pitch = clamp(o.pitch ?? 0, -30, 30), trm = X.tr ? Math.sin(t * 43 + seed) * .3 * X.tr : 0, roll = (o.roll ?? 0) + trm, cr = Math.cos(roll * D2R), sr = Math.sin(roll * D2R), sp = Math.sin(pitch * D2R) * .85, front = Math.max(0, Math.cos(a * D2R)), cy = Math.cos(yaw * D2R), sy = Math.sin(yaw * D2R);
  const scr = (x, y) => [o.x + (x * cr - y * sr) * k, o.y + (x * sr + y * cr) * k], P = ([x, y], z = 0) => scr(x * s, y + sp * z), P3 = (Xx, Y, Z) => { const x = Xx * cy + Z * sy, z = -Xx * sy + Z * cy; const p = scr(x, Y + sp * z); p.push(z); return p; };
  const zf = (x, y) => .38 * Math.sqrt(Math.max(.05, 1 - (y / .75) ** 2)) * (.35 + .65 * front) + .04, Pf = (p) => P(p, zf(p[0], p[1])), K = (q) => keyed(G[q], a), lw = Math.max(2.4, (G.soft ? .0162 : .0185) * k), li = Math.max(1.4, .0125 * k), at = {};
  const H = hairOf({ o, G, C, k, t, seed, yaw, cy, sy, scr, P3, lw, li, small, lt, rim, frost, snow, wd, wrap, roll, cr, sr });
  // ---- the skin: the jaw drops with the mouth ----
  const sk = K("skin").map((p) => [...p]), jaw = talk * .032 + X.mo * .36; for (const [i, w] of [[7, .15], [8, .5], [9, .95], [10, 1], [11, .8], [12, .3]]) sk[i][1] += jaw * w; if (a < 40) sk[11 + 0][1] += 0; if (X.cheek) for (const i of [5, 6]) sk[i][0] += .008 * X.cheek;
  if (a < 1e9) { const m = 1 - sm(0, 40, a); for (const [i, w] of [[12, .15], [11, .95]]) sk[i][1] += jaw * (w - (i === 11 ? .8 : .3)) * m; }
  const skz = [.36, .3, .16, .14, .13, .13, .14, .15, .16, .18, .22, .26, .2, .1, .02, .3], skP = sk.map((p, i) => P(p, skz[i] * (a > 100 ? .4 : 1))), skD = curve(skP, [0, 15]);
  let last = ""; const edge = (w) => `<use href="#${last}" fill="none" stroke="${INK}" stroke-width="${R1(w)}" stroke-linejoin="round"/>`;
  const shaded = (d, f, sh, w = .055, inner = "") => { const id = last = uid("s"); return `<defs><path id="${id}" d="${d}"/></defs><clipPath id="${id}c"><use href="#${id}"/></clipPath><use href="#${id}" fill="${sh}"/><g clip-path="url(#${id}c)"><use href="#${id}" x="${R1(w * k * lt)}" y="${R1(-w * .5 * k)}" fill="${mix(f, sh, .42)}"/><use href="#${id}" x="${R1(w * 1.75 * k * lt)}" y="${R1(-w * .95 * k)}" fill="${f}"/>${inner}</g>`; };
  // ---- ears: in front of the hair ----
  const ear = (key, far) => {
    const [ex, ey, es] = K(key); if (far && a > 26 && a < (G.up ? 158 : 140)) return ""; const r = G.earR * es, d = far ? 1 : -1, q = a > 100 ? -d : d, Q = ([x, y]) => P([ex + q * x * r * .74, ey + y * r], -.05); if (!far) at.ear = P([ex, ey], -.05);
    const D = curve([[-.6, -.5], [.0, -1.0], [.62, -.92], [1, -.34], [.86, .36], [.4, .98], [-.2, 1.04], [-.6, .5]].map(Q));
    return shaded(D, C.f, mix(C.f, C.s, .75), .02, fillP(curve([[-.6, -.3], [-.1, -.66], [.5, -.5], [.56, .1], [.16, .5], [-.4, .7]].map(Q)), C.s, .85) + fillP(curve([[-.6, -.1], [-.05, -.34], [.22, -.1], [.0, .3], [-.5, .5]].map(Q)), mix(C.s, INK, .3), .6)) + edge(lw * .9) + (small ? "" : brush([[.6, -.4], [.12, -.62], [-.2, -.24], [.1, .04], [-.04, .42]].map(Q), [.2, .9, 1.1, .8, .1].map((v) => v * li), C.line, .9));
  };
  const ears = ear("earF", true) + ear("ear", false);
  let f = "", eyeSvg = ""; const eyeAt = {}, op = 1 - sm(52, 80, a), nb = K("nose");
  if (a < 146) {
    // shadows that lie on the skin: under the hair, beside the eyes, under nose and lip
    let ins = H.shade ? `<g transform="translate(${R1(-.012 * k * lt)} ${R1(.038 * k)})">${fillP(H.shade, C.s, .8)}</g>` : "";
    if (a < 112) {
      const F2 = [[-.12, -.33], [.1, -.33], [.13, -.2], [.05, -.13], [-.08, -.14], [-.15, -.22]].map(([x, y]) => Pf([x + keyed([0, .2, .33, .33, .33], a), y])); ins += fillP(curve(F2), C.l, .28);
      if (X.bl > .02) for (const [b, w] of [[-1, 1], [1, 1 - sm(20, 55, a)]]) { if (w < .05) continue; const [bx, by, br] = b < 0 ? keyed([...G.blushAt, [.38, .1, .06], [.38, .1, .05]], a) : keyed([[-G.blushAt[0][0], G.blushAt[0][1], G.blushAt[0][2]], [.4, G.blushAt[1][1], .045], [.5, .1, .03], [.5, .1, .02], [.5, .1, .02]], a), wx = b > 0 ? .5 + .5 * front : 1, c = Pf([bx, by - .02 * X.cheek]); ins += oval(c[0], c[1], br * 1.15 * k * wx, br * .72 * k, C.blush, X.bl * w * (G.soft ? .46 : .36)) + oval(c[0], c[1], br * .75 * k * wx, br * .45 * k, C.blush, X.bl * w * .3); if (!small) { let d = ""; for (let i = 0; i < 7; i++) { const u = i / 6 * 2 - 1, h = .034 * (1 - .5 * u * u), x = bx + u * br * .9 * wx, p = Pf([x + .014, by - h - .02 * X.cheek]), q = Pf([x - .014, by + h * .8 - .02 * X.cheek]); d += brushD([p, L2(p, q, .5), q], [.3, li * .55, .3]); } ins += fillP(d, mix(C.blush, C.lip, .5), X.bl * w * .6); } }
      for (const [key, side] of [["eyeN", -1], ["eyeF", 1]]) { const e = K(key); eyeAt[key] = Pf(e); if (key === "eyeF" && a > 60) continue; const w = e[2], q = (u, v) => Pf([e[0] - side * u * w, e[1] + v]), top = G.browY - .5 * (X.bi + X.ba) + .02; ins += fillP(curve([q(.42, top + .03), q(.68, top + .045), q(.78, .0), q(.7, .055), q(.54, .02), q(.36, -e[3] * .52)], [0, 3]), C.s, G.soft ? .38 : .46) + fillP(curve([q(-.5, -.03), q(-.3, -e[3] * .62), q(.05, -e[3] * .78), q(.4, top + .035), q(-.02, top + .04), q(-.45, top + .065)], [0, 3]), C.s, .2) + fillP(curve([q(-.42, e[3] * .5), q(-.05, e[3] * .6 + .012), q(.36, e[3] * .48), q(.3, e[3] * .5 + .02), q(-.05, e[3] * .68 + .022), q(-.36, e[3] * .56 + .014)], [0, 2]), C.s, G.up ? .75 : .32); }
      ins += fillP(curve([nb[2], nb[3], nb[4], nb[5], nb[6], [nb[5][0] - .004, nb[5][1] + .02], [nb[4][0] - .008, nb[4][1] + .036], [nb[3][0], nb[3][1] + .018]].map(Pf), [0, 4]), C.s, .8);
    }
    f = shaded(skD, C.f, mix(C.f, C.s, .82), .045, ins);
    if (rim && a < 146) { const id = last, dx = -.028 * k * lt; f += `<g clip-path="url(#${id}c)"><path d="${skD}M${R1(o.x - 9 * k)} ${R1(o.y - 9 * k)}h${R1(18 * k)}v${R1(18 * k)}h${R1(-18 * k)}Z" fill-rule="evenodd" fill="${rim}" opacity=".85" transform="translate(${R1(dx)} ${R1(-.012 * k)})"/></g>`; }
    const out = (op > .5 ? [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13] : [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]).map((i) => skP[i]); const lf = lw * (G.thin ?? 1); f += line(curve(out, [], false), lf) + brush([skP[8], skP[9], skP[10], skP[11]], [.2, lf * 1.0, lf * 1.5, .2], INK) + (op <= .5 ? brush([skP[11], L2(skP[11], skP[12], .6), skP[12]], [lf, lf * .7, .4], INK) : "");
    if (a < 112) {
      const q = { Pf, k, C, li, lw, small, frost, seed, up: G.up, look: [clamp((o.look?.[0] ?? 0) * s * cr + (o.look?.[1] ?? 0) * sr * s + X.lx * s, -1.15, 1.15), clamp((o.look?.[1] ?? 0) * cr - (o.look?.[0] ?? 0) * sr + X.ly, -1.1, 1.1)], blink: Math.max(clamp(o.blink ?? 0), X.shut), s, lt, a, tear: o.tear ?? X.tear }; let g = "", br = "";
      for (const [key, side] of [["eyeN", -1], ["eyeF", 1]]) { if (key === "eyeF" && a > 60) continue; g += eye(K(key), side, G, X, q); br += brow(K(key), side, G, X, q); }
      if (!small && X.kn > .15) { const mx = keyed([0, .22, .36, .36, .36], a), by = G.browY + G.eyeN[0][1]; for (const z of [-1, 1]) br += brush([[mx + z * .024, by - .03], [mx + z * .018, by + .005], [mx + z * .028, by + .034]].map(Pf), [.1, li * X.kn, .1], C.line, .8); }
      if (X.sq > .1 && !small) for (const z of [-1, 1]) { if (z > 0 && a > 45) continue; const n = z < 0 ? nb[2] : nb[6]; br += brush([[n[0] - z * .012, n[1] - .035], [n[0] + z * .02, n[1] - .012], [n[0] + z * .05, n[1] + .045]].map(Pf), [.1, li * 1.1 * X.sq, .1], C.line, .85) + brush([[n[0] - z * .03, .1], [n[0] - z * .012, .085]].map(Pf), [li * X.sq, .2], C.line, .7); }
      if (G.up && !small) { const m = K("mouth"); for (const z of [-1, 1]) { if (z > 0 && a > 40) continue; const n = z < 0 ? nb[2] : nb[6]; br += brush([[n[0] + z * .02, n[1] + .02], [n[0] + z * .045, n[1] + .07], [m[0] + z * (z < 0 ? m[2] : m[3]) * 1.35, m[1] - .02]].map(Pf), [.1, li * .75, .1], C.line, .55); } }
      const mt = mouth(K("mouth"), X, talk, q, G); at.nose = Pf(nb[4]);
      f += clip(skD, g + mt) + nose(nb, keyed([...G.nw, G.nw[2], G.nw[2]], a), keyed([...G.nostril, G.nostril[2], G.nostril[2]], a), q) + br;
      const tv = o.tear ?? X.tear; if (tv > 0) for (const [key, side] of [["eyeN", -1], ["eyeF", 1]]) if (key === "eyeN" || a < 50) f += tearOf(K(key), side, key === "eyeN" ? tv : clamp(tv * 1.05 - .12), Pf, k, C, o.frozenTear);
    }
  }
  const [mx, my] = K("mouth"); Object.assign(at, { chin: skP[10], mouth: Pf([mx, my]), neckTop: P(K("neck"), -.02), crown: H.crown, top: H.crown, throat: P([K("neck")[0], .66], 0) }); at.ear ??= P(K("ear").slice(0, 2)); at.nose ??= at.mouth;
  at.eyeL = (s > 0 ? eyeAt.eyeN : eyeAt.eyeF) ?? P([0, 0]); at.eyeR = (s > 0 ? eyeAt.eyeF : eyeAt.eyeN) ?? P([0, 0]); void eyeSvg;
  logHead({ owner: o.owner ?? G.id, head: [o.x, o.y], rot: roll, headH: k, headW: .95 * k, jaw: at.neckTop, neckTop: at.neckTop, neckBase: P([K("neck")[0], K("neck")[1] + .4], -.05), k: 1, view: a < 60 ? "front" : a < 110 ? "side" : "back", hidden: true });
  const fr = a > 112 ? f + (G.up ? H.under + H.cap + ears : ears + H.under + H.cap) : G.up ? H.under + f + H.cap + ears + H.over : H.under + f + ears + H.cap + H.over;
  return { back: slimD(H.back), front: slimD(fr), at };
}

// ---------- the eye ----------
function eye([cx, cy, w, h, pr], side, G, X, q) {
  const { Pf, k, C, li, small, frost } = q, B = clamp(q.blink), tl = .014, up = h * .56 * X.open + h * .06, lo = h * .44 * (1 - X.low), c = (u, v) => [cx + side * u * w, cy + v], base = (u) => -tl * u;
  const U = [[-.5 + .06 * pr, 0], [-.37, -.6 - pr * .25], [-.12, -.96], [.15, -.97], [.37, -.6], [.5, 0]], L = [[.5, 0], [.33, .62], [.04, .98], [-.27, .84 + pr * .1], [-.5 + .06 * pr, 0]], ha = X.hap, dip = Math.max(h, .1);
  const close = (u) => base(u) + lerp(dip * .24, -dip * .4, ha) * (1 - 4 * u * u) + ha * dip * .2, Up = U.map(([u, v]) => c(u, lerp(base(u) + v * up, close(u), B))), Lo = L.map(([u, v]) => c(u, lerp(base(u) + v * lo, close(u), B * (ha ? 1 : .85)))); let s = "";
  if (B > .5) s += fillP(curve([...U.map(([u, v]) => c(u * 1.02, base(u) + v * h * .5)), ...Lo.slice(1, -1)].map(Pf), [0, 5]), mix(C.f, C.s, .38), sm(.5, 1, B));   // the closed lid is a little darker than the cheek
  if (B < .97) {
    const D = curve(Up.concat(Lo.slice(1, -1)).map(Pf), [0, 5]); let i0 = fillP(D, C.white);
    const ir = G.irisR * X.iris, ix = cx + q.look[0] * (w * .5 - ir * .55) * .92 + (pr > .5 ? .012 : 0), iy = cy - h * .04 + q.look[1] * h * .3, sq = lerp(1, .58, pr), [x, y] = Pf([ix, iy]), r = ir * k;
    i0 += oval(x, y, r * sq, r * 1.04, INK) + oval(x, y + r * .03, r * .86 * sq, r * .88, C.iris) + (small ? "" : oval(x, y + r * .36, r * .6 * sq, r * .42, C.irisL, .8)) + oval(x, y, r * .52 * sq, r * .54, INK);
    i0 += fillP(curve(Up.concat(U.slice().reverse().map(([u, v]) => c(u, base(u) + v * up * .66))).map(Pf), [0, 5, 6, 11]), C.whiteS, .62) + oval(x - r * .34 * sq, y - r * .4, .27 * r * sq, .32 * r, E.glint) + (small ? "" : oval(x + r * .42 * sq, y + r * .42, .13 * r, .13 * r, E.glint, .85)); if (q.tear > 0) i0 += fillP(curve([c(-.44, h * .06), c(-.2, h * .3), c(.1, h * .34), c(.4, h * .1), c(.34, h * .7), c(-.34, h * .7)].map(Pf), [0, 3]), E.tear, .75 * clamp(q.tear / .3)); s += clip(D, i0);
  }
  if (!small) s += brush(Lo.map(Pf), [.4, .7, .8, .6, .4].map((v) => v * li * (B > .9 ? .15 : 1)), mix(C.line, INK, .4));
  const W = G.lash * k * (1 + .2 * B), e5 = Up[5]; s += brush([...Up.slice(0, 5), [e5[0], e5[1] - .003], c(.57, e5[1] - cy - .002 + .012 * B)].map(Pf), [.12, .6, .92, 1, 1, .7, .08].map((v) => v * W), INK);
  // lashes: one small bunch at the outer corner
  if (!small && !(pr > .5 && side > 0)) { let d = "", ice = ""; const fl = lerp(-1, .55, sm(.3, 1, B)); [[.3, .30], [.4, .36], [.47, .42], [.52, .38]].forEach(([u, l], i) => { const j = clamp(u + .5) * 5, p0 = Up[Math.min(5, Math.round(lerp(2, 5, i / 3)))], q0 = Up[Math.min(5, Math.round(lerp(2, 5, i / 3)) + (i < 3 ? 1 : 0))], b = [lerp(p0[0], q0[0], .5), lerp(p0[1], q0[1], .5)]; void j; const le = l * .1 * (G.up ? .75 : 1), T = [b[0] + side * le * (.5 + .16 * i), b[1] + fl * le * (.95 - .22 * i)]; d += brushD([b, [lerp(b[0], T[0], .55) + side * .004, lerp(b[1], T[1], .5) + .004 * -fl], T].map(Pf), [W * .55, W * .36, .3]); if (frost > .05) ice += brushD([L2(b, T, .3), T, [T[0] + side * .006, T[1]]].map(Pf), [.4, W * .5 * frost, .3]); }); s += fillP(d, INK) + fillP(ice, M.snowL, .95); }
  if (!small && B < .7) s += brush(U.slice(1, 6).map(([u, v], i) => Pf(c(u * 1.03, base(u) + v * up - .021 - (i === 4 ? .012 : 0)))), [.1, .8, 1, .8, .1].map((v) => v * li * .85), C.line, .85 * (1 - B));   // the fold over the lid
  if (G.up && !small) s += brush([c(-.4, h * .62), c(-.05, h * .8), c(.3, h * .66)].map(Pf), [.1, li * .7, .1], C.line, .5);
  return s;
}
function brow([cx, cy, w], side, G, X, q) {
  const { Pf, k, C, li, small, frost } = q, b = G.brow, f = w / G.eyeN[0][2], up = X.open > 1 ? (X.open - 1) * .07 : 0, sk = X.sk * (side < 0 ? .026 : -.006) + X.cheek * .004, p = ([x, y], l, kn = 0) => Pf([cx - side * (x + kn * .02 * X.kn) * f, cy + G.browY + y - l - sk - up + (X.shut - X.hap * X.shut) * .012 + .02 * X.sq]);
  const e = G.soft ? 1.4 : 1.2, o = p(b.o, X.bo * e), m = p(b.m, X.ba + (X.bi + X.bo) * .4), i = p(b.i, X.bi * e, 1), om = p([(b.o[0] + b.m[0]) / 2, (b.o[1] + b.m[1]) / 2 - .008], X.bo * .75 + X.ba * .7), mi = p([(b.m[0] + b.i[0]) / 2, (b.m[1] + b.i[1]) / 2 - .003], X.bi * .75 + X.ba * .6, .5), L = [o, om, m, mi, i], ww = b.w * k; let s = brush(L, [.1, .62, .9, 1, .82].map((v) => v * ww), C.brow);
  if (small) return s;
  // single hairs: they stand up at the inner end, lie along the brow further out
  let d = "", lg = ""; const iu = [[-.06, .6], [-.01, .75]]; for (const [x, z] of iu) { const A = p([b.i[0] + x * .32, b.i[1] + .012], X.bi * e, 1), T = p([b.i[0] + x * .32 + .006, b.i[1] - .02 * z], X.bi * e, 1); d += brushD([A, L2(A, T, .55), T], [li * .5, li * .75, .2]); }
  for (let j = 0; j < 7; j++) { const u = .12 + j * .125, A = along(L, u), T = along(L, u - .13); lg += brushD([[A[0], A[1] + ww * .1], [T[0], T[1] - ww * (.36 - .03 * j)]], [li * .55, .2]); if (j > 3) d += brushD([[A[0], A[1] - ww * .3], L2([A[0], A[1] - ww * .6], T, .45)], [li * .7, .2]); }
  s += fillP(d, C.brow) + fillP(lg, C.hairL, .3); if (frost > .05) { let c = ""; for (let j = 0; j < 9; j++) { const A = along(L, .1 + j * .1), r = ww * (.16 + .2 * hash(j * 3.3)) * frost; c += brushD([[A[0] - r, A[1] - ww * .2], [A[0] + r * .4, A[1] - ww * .5], [A[0] + r * 1.2, A[1] - ww * .3]], [.2, r * 1.3, .2]); } s += fillP(c, M.snowL, .9); }
  return s;
}
function nose(p, wd, [n0, n1], q) {
  const { Pf, k, C, lw, li, small, a } = q, P = p.map(Pf), [bx, by] = L2(p[4], L2(p[2], p[6], .5), .7), tip = Pf([bx, by]), r = Math.hypot(P[6][0] - P[2][0], P[6][1] - P[2][1]) / 2, D = curve(a > 60 ? P : [P[1], P[2], P[3], P[4], P[5], P[6], P[7]], [0, a > 60 ? 8 : 6]); let s = "";
  s += fillP(D, C.f, sm(25, 55, a)) + clip(D, oval(tip[0], tip[1] + r * .1, r * 1.05, r * .85, mix(C.f, C.blush, .5), .6)) + fillP(curve([P[2], P[3], P[4], P[5], P[6], L2(P[5], tip, .3), L2(P[4], tip, .34), L2(P[3], tip, .3)], [0, 4]), C.s, .55);
  if (!small) s += oval(tip[0] + r * .05, tip[1] - r * .12, r * .16, r * .42, C.l, .95) + oval(tip[0] - r * .28, tip[1] + r * .2, r * .1, r * .14, C.l, .8);
  // nostrils: two small soft commas
  for (const [x, z] of [[n0, -1], [n1, 1]]) { if (z < 0 && a > 70) continue; const y = p[4][1] - .014, w = a > 60 ? .014 : .017; s += fillP(curve([[x - w, y + .003], [x - w * .1, y - .0095], [x + w, y + .001], [x + w * .1, y + .006]].map(Pf)), mix(C.s, INK, .72)); }
  const N = 24, L = Array.from({ length: N + 1 }, (_, i) => along(P, i / N)), W = Array.from({ length: N + 1 }, (_, i) => { const x = i / N * 8, j = Math.min(7, Math.floor(x)); return lerp(wd[j], wd[j + 1], x - j) * lw * .85; }); void li; void k; const i0 = W.findIndex((w) => w > .4), i1 = N - W.slice().reverse().findIndex((w) => w > .4); return s + brush(L.slice(i0, i1 + 1).filter((_, i) => i % 2 === 0 || i === i1 - i0), W.slice(i0, i1 + 1).filter((_, i) => i % 2 === 0 || i === i1 - i0), mix(C.line, INK, .55));
}
function mouth([cx, cy, wn, wf], X, talk, q, G) {
  const { Pf, k, C, li, a, small } = q, prof = sm(58, 85, a), mo = X.mo * (1 - .3 * talk * (X.lau ? 1 : .4)) + talk * .075, wide = X.mw * (1 - talk * .1), N = 13, mid = (N - 1) / 2, up = [], lo = [], ut = [], lt2 = [], share = lerp(.36 + .1 * X.mr, .06, X.lau), bow = X.ms * (X.ms < 0 && G.soft ? .017 : .036) * (1 - .35 * prof) * (1 - .35 * X.lau), Wd = (u) => (u < 0 ? wn : wf) * wide * (1 - X.mr * .3 * clamp(mo * 9)), y0 = cy + X.my - X.lau * .012 + mo * .06, th = .026 * G.lip * (1 - .75 * X.press), tl = .028 * G.lip * (1 - .7 * X.press);
  for (let i = 0; i < N; i++) { const u = i / (N - 1) * 2 - 1, x = cx + u * Wd(u), b = y0 + bow * (1 - 2 * Math.abs(u) ** lerp(2, 2.6, X.lau)) - X.sk * .016 * (u < 0 ? -u : -u * .4) + (mo < .02 ? .0035 * Math.cos(u * 9) * (1 - u * u) : 0), f = Math.max(0, 1 - Math.abs(u) ** lerp(2.1, 2.8, X.lau)) ** .55, e = Math.max(0, 1 - u * u); up.push([x, b - f * mo * share]); lo.push([x - prof * mo * .22 * f, b + f * mo * (1 - share) * (1 + .12 * X.lau)]); ut.push([x, b - f * mo * share - th * e ** .7 * (1 - .3 * Math.exp(-((u / .2) ** 2))) * (G.soft ? 1.12 : 1)]); lt2.push([x - prof * mo * .22 * f, b + f * mo * (1 - share) * (1 + .12 * X.lau) + tl * Math.max(0, 1 - (u / .86) ** 2) ** .75]); }
  const upC = G.soft ? mix(C.lip, C.s, .12) : mix(C.lip, C.s, .22), loC = G.soft ? mix(mix(C.lip, C.blush, .55), C.f, .34) : mix(C.lip, C.f, .42), PP = (L) => L.map(Pf); let s = "";
  s += fillP(curve(PP([...ut, ...up.slice(1, -1).reverse()]), [0, N - 1]), upC, .95) + fillP(curve(PP([...lo, ...lt2.slice(1, -1).reverse()]), [0, N - 1]), loC, .95);
  if (!small && X.press < .6) s += brush(PP([[lerp(lt2[3][0], lt2[4][0], .5), lerp(lo[4][1], lt2[4][1], .55)], [lt2[6][0], lerp(lo[6][1], lt2[6][1], .55)], [lt2[8][0], lerp(lo[8][1], lt2[8][1], .55)]]), [.2, .0085 * k * G.lip, .2], C.l, .75);
  if (mo > .004) {
    const D = curve(PP([...up, ...lo.slice(1, -1).reverse()]), X.mr > .55 ? [] : [0, N - 1]), tt = Math.min(.04, mo * .34) * clamp(X.te), ty = Math.max(...lo.map((p) => p[1])); let i0 = "";
    if (mo > .02) { const [tx, tty] = Pf([cx + (wf - wn) * .25 * wide - prof * .03, ty - mo * .04]); i0 += oval(tx, tty, (wn + wf) * .4 * wide * k, mo * .34 * k, mix(C.lip, C.blush, .5)) + (small ? "" : oval(tx, tty + mo * .06 * k, (wn + wf) * .24 * wide * k, mo * .17 * k, mix(mix(C.lip, C.blush, .5), C.l, .3), .6)); if (tt > .003) i0 += fillP(curve(PP([...up, ...up.slice().reverse().map(([x, y], i) => [x, y + tt * (1 - .35 * ((i - mid) / mid) ** 2)])]), [0, N - 1, N, 2 * N - 1]), C.white) + (small ? "" : line(curve(PP(up.map(([x, y], i) => [x, y + tt * (1 - .35 * ((i - mid) / mid) ** 2)])), [], false), li * .6, C.whiteS)); }
    s += fillP(D, mix(C.hairD, C.lip, .12)) + clip(D, i0) + line(D, li * lerp(.5, 1.15, clamp(mo / .06)));
  } else s += brush(PP(up), [.2, .55, .8, .95, 1, .9, .95, .9, 1, .95, .8, .55, .2].map((v) => v * (G.soft ? .0125 : .0165) * k * (1 + .2 * X.press)), INK);
  if (!small) { s += brush(PP([lt2[3], lt2[6], lt2[9]].map(([x, y]) => [x, y + .014])), [.2, .012 * k, .2], C.s, .95) + brush(PP(ut), ut.map((_, i) => li * .5 * Math.sin(Math.PI * i / (N - 1))), C.line, .55); if (X.press > .5) for (const g of [-1, 1]) { const e = g < 0 ? up[0] : up[N - 1]; s += brush(PP([[e[0] + g * .012, e[1] - .024], [e[0] + g * .026, e[1]], [e[0] + g * .01, e[1] + .026]]), [.1, 1.2 * li * X.press, .1], C.line); } if (X.cheek > .1) for (const g of [-1, 1]) { const e = g < 0 ? up[0] : up[N - 1]; s += brush(PP([[e[0] + g * .02, e[1] - .035], [e[0] + g * .034, e[1] - .002], [e[0] + g * .018, e[1] + .03]]), [.1, li * X.cheek, .1], C.line, .8); } }
  return s;
}
function tearOf([cx, cy, w, h], side, v, Pf, k, C, ice) {
  if (v < .02) return ""; const y0 = cy + h * .44, x0 = cx + side * w * .1; if (v <= .3) { const p = Pf([x0, y0]), r = .018 * k * v / .3; return `<path d="M${R1(p[0] - r * 2.6)} ${R1(p[1] - r * .9)}Q${R1(p[0])} ${R1(p[1] + r * 1.7)} ${R1(p[0] + r * 2.6)} ${R1(p[1] - r * .9)}Q${R1(p[0])} ${R1(p[1] + r * .2)} ${R1(p[0] - r * 2.6)} ${R1(p[1] - r * .9)}Z" fill="${E.tear}" opacity=".95"/>`; }
  const u = clamp((v - .3) / .7), y = lerp(y0 + .03, .36, u * u * .6 + u * .4), x = x0 + side * w * .16 * u, r = .021, q = (dx, dy) => Pf([x + dx * r, y + dy * r]), tr = [Pf([x0, y0]), Pf([lerp(x0, x, .5) + side * .004, (y + y0) / 2]), q(0, -1)], drop = curve([q(0, -2.4), q(.75, -.4), q(.8, .6), q(0, 1.2), q(-.8, .6), q(-.75, -.4)], [0]);
  if (!ice) return brush(tr, [.004, .011, .009].map((z) => z * k), E.tear, .55) + `<path d="${drop}" fill="${E.tear}" stroke="${mix(C.s, INK, .3)}" stroke-width="${R1(.006 * k)}"/>` + oval(q(-.25, .2)[0], q(-.25, .2)[1], .005 * k, .008 * k, E.glint);
  // frozen: a white crust along the way, little spikes, a hard bead
  let d = brushD(tr, [.008, .022, .024].map((z) => z * k)), sp = ""; for (let i = 0; i < 6; i++) { const p = along(tr, .1 + i * .17), l = (.012 + .014 * hash(i * 3.7)) * k; sp += brushD([p, [p[0] + side * (i % 2 ? 1 : -1) * l, p[1] + l * .7]], [.009 * k, .2]); } return fillP(sp + d, M.iceL ?? E.tear, .95) + brush(tr.map((p) => [p[0] - .004 * k, p[1]]), [.2, .005 * k, .2], E.glint) + `<path d="${drop}" fill="${M.iceL ?? E.tear}" stroke="${mix(C.s, INK, .3)}" stroke-width="${R1(.006 * k)}"/>` + oval(q(-.25, .0)[0], q(-.25, .0)[1], .005 * k, .009 * k, E.glint);
}
export const gulHead = (o) => head(o, GUL);
export const motherHead = (o) => head(o, MOTHER);
