// Hide your teeth: THE FIVE HEADS. youngHead (he, 22), oldHead (he, 82), rosaHead (20), rosaOldHead (80), girlHead (12). K1, 24 Dec 2026.
// ============================== USAGE ==============================
//   import { youngHead, oldHead, rosaHead, rosaOldHead, girlHead, HM_EXPR, blinkAt } from "./folklore/cast/hm-heads.mjs";      per frame first: HM.resetIds(); HM.mood(..)
//   youngHead(o) -> { back, front, at }      draw: back, body, front      (legend-hm-people.mjs does it; use the heads alone only for a face without a body)
//   o.x, o.y, o.k     head centre (px), px per hh (crown to chin, without hair)      o.yaw -180..180, + = faces screen right      o.pitch + = looks down (-26..26)      o.roll + = tips clockwise, any angle      o.bodyYaw: where the body looks (Rosa's tail and braid hang from the BODY)
//   o.expr            a name | { from, to, u } = a blend, ALWAYS for a change | { name, ...fields of B0 }
//                     calm smileClosed laugh fear terror dying pressed eyesShut asleep sad cry kind sees decide breath
//   o.shut 0..1       eyes screwed shut on top of ANY expression (17: expr "pressed", shut 1; 18: shut 1 -> 0)      warmSkin(): the skins of M get their warm tone once per mood() (heads, bodies and hands call it themselves)
//   o.smile 0..1      THE SMILE over any expression: the lips tremble open, all front teeth, the eyes keep the fear (18: expr "fear"; 32: expr "cry"). o.spark 0..1 = the star on a tooth, at.spark = its place
//   o.look [x, y]     -1..1 screen directions      o.talk 0..1      o.blink 0..1      o.tear 0..1 (.3 = it wells, 1 = it has run; the tracks stay)      o.tears false = one eye only
//   o.sweat 0..1      a drop from the hairline over the temple to the jaw, at.sweat      o.beads 0..1 small beads on the forehead (18)
//   o.burn 0..1       Rosa's two bars at the corners of her mouth (rosaOld: 1 = faint marks)      o.ember 0..1 = they glow      o.soot o.dust 0..1 smudges
//   o.light 1 | -1    the light stands screen right / left      o.rim: a colour = hard light edge, o.rimSide 1 | -1 (default: away from the light)      o.wind -1..1 hair blows to screen right / left      o.t seconds, o.seed
//   o.tail false      Rosa without the gathered hair in front (a very near face)      o.dark 0..1 = the whole head sinks to a silhouette (backOver)
//   at = { crown, chin, mouth, mouthL, mouthR, eyeL, eyeR (screen left / right), nose, ear, neckTop, spark, sweat, ribbon }      screen px
//   Teeth are drawn only while the mouth is open. Weight 12 to 46 KB.      Proof: legend-hm-people-proof.mjs heads
// ===================================================================
import * as HM from "../../legend-hm-look.mjs";
import { logHead } from "../../limbs.mjs";
const { M, E, INK, lerp, clamp, hash, mix, uid } = HM;
const D2R = Math.PI / 180, R1 = (v) => { const q = Math.round(v * 10) / 10; return Object.is(q, -0) ? 0 : q; };
export const sm = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); };

// ---------- the pen ----------
export function curve(pts, corners = [], closed = true) {   // Catmull-Rom with real corners, relative steps
  const N = pts.length, C = corners === true ? { has: () => true } : new Set(corners), at = (i) => pts[(i + N) % N]; let cx = R1(pts[0][0]), cy = R1(pts[0][1]), d = `M${cx} ${cy}`;
  const tan = (i, side) => { const z = at(i), open = !closed && (i === 0 || i === N - 1); if (C.has(i) || open) { const q = at(i + side); return [(q[0] - z[0]) * side, (q[1] - z[1]) * side]; } const a = at(i - 1), b = at(i + 1); return [(b[0] - a[0]) / 2, (b[1] - a[1]) / 2]; };
  for (let i = 0; i < (closed ? N : N - 1); i++) {
    const p = at(i), q = at(i + 1), j = (i + 1) % N, a = tan(i, 1), b = tan(j, -1), L = Math.hypot(q[0] - p[0], q[1] - p[1]), cap = (v) => { const l = Math.hypot(v[0], v[1]) || 1, s = Math.min(1, L * 1.25 / l) / 3; return [v[0] * s, v[1] * s]; }, A = cap(a), B = cap(b), ex = R1(q[0]), ey = R1(q[1]);
    const g = [p[0] + A[0] - cx, p[1] + A[1] - cy, q[0] - B[0] - cx, q[1] - B[1] - cy, ex - cx, ey - cy].map(R1); d += "c" + g.map((v, n) => (n && v >= 0 ? " " : "") + v).join(""); cx = ex; cy = ey;
  }
  return d + (closed ? "Z" : "");
}
const op1 = (o) => (o < 1 ? ` opacity="${Math.round(o * 100) / 100}"` : "");
export const fillP = (d, c, op = 1) => (op <= 0.01 || !d ? "" : `<path d="${d}" fill="${c}"${op1(op)}/>`);
export function brushD(pts, ws) { const N = pts.length, A = [], B = []; for (let i = 0; i < N; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(N - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, w = Math.max(0.3, ws[i]) / 2; A.push([pts[i][0] - dy / l * w, pts[i][1] + dx / l * w]); B.push([pts[i][0] + dy / l * w, pts[i][1] - dx / l * w]); } return cv(A.concat(B.reverse()), [0, N - 1, N, 2 * N - 1]); }
// the same way round for every piece of one mass, or overlapping pieces cut holes into each other
export function cv(pts, cor = []) { let A = 0; const N = pts.length; for (let i = 0; i < N; i++) { const p = pts[i], q = pts[(i + 1) % N]; A += p[0] * q[1] - q[0] * p[1]; } return A >= 0 ? curve(pts, cor) : curve(pts.slice().reverse(), cor.map((i) => N - 1 - i)); }
export const brush = (pts, ws, col, op = 1) => fillP(brushD(pts, ws), col, op);
export const line = (d, w, c = INK) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${R1(w)}" stroke-linejoin="round" stroke-linecap="round"/>`;
// dirt on cloth or skin: a faint smudge and a few hatches over it, never a wound. at0(u, v) -> screen, w = its half width in the same unit, px = that unit on the screen
export function smudge(at0, w, px, col, op, seed = 1, n = 5) { let s = fillP(curve([[-1.1, .25], [-.5, -.42], [.4, -.6], [1.15, -.3], [.7, .3], [-.3, .6]].map(([u, v]) => at0(u * w, v * w))), col, .4 * op); for (let i = 0; i < n; i++) { const u = (i / (n - 1) - .5) * 1.8 * w, h = w * (.5 + .45 * hash(i * 3.7 + seed)); s += brush([at0(u + h * .45, -h * .75), at0(u, 0), at0(u - h * .4, h * .7)], [.02, .1, .02].map((v) => v * w * px), col, .8 * op); } return s; }
export const oval = (cx, cy, rx, ry, c, op = 1) => `<ellipse cx="${R1(cx)}" cy="${R1(cy)}" rx="${R1(Math.max(0, rx))}" ry="${R1(Math.max(0, ry))}" fill="${c}"${op1(op)}/>`;
export const clipTo = (d, inner) => { if (!inner) return ""; const id = uid("h"); return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`; };
export const L2 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
export const along = (P, u) => { const n = P.length - 1, x = clamp(u) * n, i = Math.min(n - 1, Math.floor(x)), f = x - i, g = (j) => P[clamp(j, 0, n)], [a, b, c, d] = [g(i - 1), g(i), g(i + 1), g(i + 2)]; return a.map((_, q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * f + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * f * f + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * f ** 3)); };
export function blinkAt(t, seed = 1) { const S = 3.5, i = Math.floor(t / S); let v = 0; for (const j of [i - 1, i]) { const t0 = (j + 0.1 + 0.75 * hash(seed * 3.1 + j * 7.7)) * S, u = (t - t0) * 30; if (u > 0 && u < 8) v = Math.max(v, u < 3 ? sm(0, 3, u) : 1 - sm(3.6, 8, u)); } return v; }
// a flat form with ink round it, one hard shadow on the side away from the light, and what lies on it (clipped)
export function form(d, f, sh, o = {}) {
  const id = uid("f"), w = o.w ?? 6, rimmed = o.rim && o.rimClip, dx = R1((o.off ?? 0.05) * (o.k ?? 200) * (o.lt ?? 1)), dy = R1(-(o.off ?? 0.05) * (o.k ?? 200) * (o.dn ?? 0.45)), rs = o.rimSide ?? -(o.lt ?? 1);
  return `<defs><path id="${id}" d="${d}"/></defs>` + (w > 0 ? `<use href="#${id}" fill="${o.ink ?? INK}" stroke="${o.ink ?? INK}" stroke-width="${R1(w * 2)}" stroke-linejoin="round"/>` : "") + `<clipPath id="${id}c"><use href="#${id}"/></clipPath><use href="#${id}" fill="${sh}"/><g clip-path="url(#${id}c)"><use href="#${id}" x="${dx}" y="${dy}" fill="${f}"/>${o.ins ?? ""}${rimmed ? edgeLight(id, o.rim, o.rimClip, -0.022 * o.k * rs, 0.006 * o.k) : ""}</g>`;
}
// a hard light edge: the shape minus itself pushed to the side, only on the outer side of the head
const edgeLight = (id, col, clip, dx, dy) => { const m = uid("e"); return `<mask id="${m}"><use href="#${id}" fill="#fff"/><use href="#${id}" x="${R1(dx)}" y="${R1(dy)}" fill="#000"/></mask><g clip-path="url(#${clip})"><use href="#${id}" fill="${col}" mask="url(#${m})"/></g>`; };
export const star = (x, y, r, a = 0) => { const P = []; for (let i = 0; i < 8; i++) { const q = i % 2 ? r * 0.17 : i % 4 ? r * 0.72 : r, z = (i * 45 + a - 90) * D2R; P.push([x + Math.cos(z) * q, y + Math.sin(z) * q]); } return "M" + P.map((p) => `${R1(p[0])} ${R1(p[1])}`).join("L") + "Z"; };

// the weight of the outline: .0225 hh, and slower than the head when it is very near
export const lineW = (k) => Math.max(2.6, k < 300 ? .0225 * k : 6.75 + (k - 300) * .0095);

// ---------- the key drawings, hh, origin = head centre, crown -.5, chin .5, at yaw 0, 40, 85, 130, 180. Every point keeps its meaning from view to view ----------
const YAWS = [0, 40, 85, 130, 180];
export const keyed = (T, a) => { let i = 0; while (i < YAWS.length - 2 && a > YAWS[i + 1]) i++; const u = clamp((a - YAWS[i]) / (YAWS[i + 1] - YAWS[i])), G = (p, q) => (Array.isArray(p) ? p.map((v, j) => G(v, q[j])) : lerp(p, q, u)); return G(T[i], T[i + 1] ?? T[i]); };
// skin: 0 top far 1 forehead 2 brow 3 eye 4 cheekbone 5 under the nose 6 upper lip 7 mouth 8 lower lip 9 chin dent 10 chin front 11 chin 12 jaw 13 jaw 14 jaw corner 15 before the ear 16 temple 17 top near
const front = (H) => H.concat([10, 9, 7, 4, 2, 0].map((i) => [-H[i][0], H[i][1]]));
const BACK = [[[.33, -.3], [.35, -.15], [.36, -.03], [.365, .06], [.365, .12], [.36, .18], [.355, .23], [.345, .28], [.33, .32], [.3, .37], [.24, .42], [.17, .42], [.13, .39], [.12, .34], [.12, .27], [.13, .1], [.16, .0], [.25, -.28]],
  [[.28, -.3], [.31, -.15], [.32, -.03], [.32, .06], [.32, .13], [.31, .2], [.3, .24], [.29, .27], [.27, .3], [.25, .33], [.21, .37], [.0, .4], [-.21, .37], [-.25, .33], [-.29, .27], [-.32, .13], [-.31, -.15], [-.28, -.3]]];
const E0 = [[.42, .0, .05, .08, 1], [.42, .0, .03, .08, 1]], N0 = [Array(9).fill([.38, .1]), Array(9).fill([.33, .1])];
const HE = {
  id: "young", skin: [
    front([[.2, -.41], [.292, -.26], [.317, -.1], [.32, .0], [.321, .08], [.315, .16], [.302, .235], [.282, .295], [.254, .35], [.196, .425], [.108, .487], [.0, .503]]),
    [[.27, -.41], [.335, -.26], [.348, -.12], [.336, -.03], [.35, .075], [.342, .16], [.328, .235], [.314, .29], [.296, .345], [.254, .42], [.19, .48], [.09, .504], [-.02, .482], [-.11, .415], [-.172, .31], [-.205, .12], [-.19, -.08], [-.04, -.42]],
    [[.26, -.41], [.345, -.26], [.36, -.13], [.34, -.04], [.345, .07], [.352, .178], [.374, .232], [.352, .272], [.365, .312], [.342, .36], [.346, .428], [.265, .5], [.15, .478], [.05, .428], [-.03, .345], [-.07, .16], [-.05, -.06], [.07, -.42]], ...BACK],
  eyeN: [[-.158, .002, .165, .102, 0], [.042, .002, .158, .102, 0], [.252, .002, .096, .098, 1], ...E0], eyeF: [[.158, .002, .165, .102, 0], [.262, -.001, .116, .098, 0], [.4, -.03, .03, .08, 0], ...E0],
  nose: [[[-.03, -.08], [-.03, .04], [-.073, .124], [-.058, .166], [0, .184], [.058, .166], [.073, .124], [.03, .04], [.03, -.08]], [[.165, -.1], [.182, .02], [.146, .112], [.16, .152], [.224, .176], [.288, .16], [.302, .116], [.258, .022], [.226, -.07]], [[.33, -.08], [.33, .02], [.31, .108], [.325, .15], [.388, .17], [.424, .156], [.438, .112], [.38, .015], [.344, -.075]], ...N0],
  nw: [[0, 0, .1, .85, .75, .85, .1, 0, 0], [0, 0, .2, .75, .75, .95, 1, .8, .1], [0, 0, .25, .8, .95, 1, 1, 1, .8]],
  mouth: [[0, .284, .102, .102], [.21, .284, .094, .064], [.345, .271, .078, .012], [.38, .3, .03, .01], [.33, .3, .02, .01]], ear: [[-.332, .055, 1.05], [-.215, .06, 1.1], [-.045, .055, 1.12], [.14, .06, 1.05], [.34, .05, .9]], earF: [[.332, .055, 1.05], [.35, .05, .5], [.3, .04, .4], [-.3, .05, .5], [-.34, .05, .9]], earR: .112,
  browY: -.114, brow: { o: [-.108, .032], m: [-.03, -.008], i: [.09, .004], w: .05 }, irisR: .0462, lash: .0195, blushAt: [[-.205, .125, .07], [-.045, .125, .07], [.215, .125, .062]], neck: [[0, .42], [-.01, .42], [-.05, .38], [-.03, .38], [0, .36]], lipW: 0, smile: { mw: 1.76, mo: .112 },
};
const OLD = { ...HE, id: "old", eyeN: [[-.155, -.002, .162, .104, 0], [.045, -.002, .158, .104, 0], [.252, .0, .1, .1, 1], ...E0], eyeF: [[.155, -.002, .162, .104, 0], [.262, -.004, .114, .1, 0], [.4, -.03, .03, .08, 0], ...E0], irisR: .0395, lash: .017, browY: -.112, brow: { o: [-.112, .036], m: [-.03, -.01], i: [.086, .006], w: .05 }, blushAt: [[-.215, .1, .06], [-.045, .1, .06], [.225, .1, .055]], mouth: [[0, .3, .098, .098], [.212, .3, .092, .062], [.35, .283, .082, .013], [.38, .3, .03, .01], [.33, .3, .02, .01]], smile: { mw: 1.55, mo: .1 } };
const ROSA = {
  id: "rosa", skin: [
    front([[.19, -.41], [.282, -.26], [.302, -.1], [.303, .0], [.304, .08], [.296, .16], [.28, .23], [.258, .29], [.226, .348], [.168, .418], [.08, .484], [.0, .5]]),
    [[.26, -.41], [.325, -.26], [.337, -.12], [.325, -.025], [.339, .08], [.329, .165], [.314, .235], [.298, .29], [.276, .345], [.23, .42], [.17, .478], [.09, .5], [.0, .47], [-.085, .395], [-.15, .285], [-.185, .11], [-.175, -.08], [-.03, -.42]],
    [[.25, -.41], [.335, -.26], [.348, -.13], [.328, -.035], [.334, .07], [.338, .168], [.362, .224], [.34, .264], [.354, .302], [.326, .352], [.324, .425], [.24, .498], [.13, .468], [.035, .412], [-.03, .33], [-.06, .15], [-.045, -.06], [.08, -.42]], ...BACK],
  eyeN: [[-.158, .008, .204, .13, 0], [.04, .008, .194, .13, 0], [.244, .01, .112, .122, 1], ...E0], eyeF: [[.158, .008, .204, .13, 0], [.254, .004, .138, .126, 0], [.4, -.02, .03, .08, 0], ...E0],
  nose: [[[-.022, -.06], [-.022, .05], [-.047, .122], [-.036, .153], [0, .168], [.036, .153], [.047, .122], [.022, .05], [.022, -.06]], [[.17, -.08], [.186, .03], [.166, .115], [.178, .146], [.224, .164], [.272, .15], [.285, .11], [.244, .02], [.214, -.06]], [[.32, -.07], [.318, .02], [.304, .108], [.316, .142], [.368, .157], [.408, .142], [.424, .1], [.366, .014], [.332, -.065]], ...N0],
  nw: [[0, 0, .05, .75, .7, .75, .05, 0, 0], [0, 0, .1, .65, .7, .9, .95, .75, .1], [0, 0, .2, .7, .9, 1, 1, 1, .8]],
  mouth: [[0, .287, .086, .086], [.202, .287, .08, .054], [.328, .264, .07, .012], [.38, .3, .03, .01], [.33, .3, .02, .01]], ear: [[-.308, .06, .9], [-.195, .07, .95], [-.03, .065, .98], [.14, .06, .9], [.31, .05, .8]], earF: [[.308, .06, .9], [.33, .05, .5], [.3, .04, .4], [-.3, .05, .5], [-.31, .05, .8]], earR: .098,
  browY: -.118, brow: { o: [-.112, .03], m: [-.03, -.01], i: [.086, .004], w: .033 }, irisR: .0535, lash: .0225, wing: 1, blushAt: [[-.2, .135, .072], [-.035, .135, .072], [.205, .135, .062]], neck: [[0, .42], [-.01, .42], [-.05, .38], [-.03, .38], [0, .36]], lipW: .025, smile: { mw: 1.62, mo: .1 },
};
const ROLD = { ...ROSA, id: "rosaOld", skin: ROSA.skin.map((V, i) => (i > 2 ? V : V.map(([x, y]) => [x * (y > 0 ? 1.055 : 1.02), y > .3 ? y - .1 * (y - .3) : y]))), eyeN: [[-.152, .008, .176, .104, 0], [.045, .008, .17, .104, 0], [.246, .01, .104, .1, 1], ...E0], eyeF: [[.152, .008, .176, .104, 0], [.255, .004, .122, .1, 0], [.4, -.02, .03, .08, 0], ...E0], irisR: .044, lash: .0185, wing: .35, lipW: .013, browY: -.12, brow: { o: [-.106, .036], m: [-.026, -.006], i: [.08, .008], w: .03 }, smile: { mw: 1.55, mo: .1 } };
const GIRL = {
  id: "girl", skin: [
    front([[.22, -.4], [.33, -.23], [.36, -.08], [.367, .02], [.37, .11], [.362, .19], [.344, .255], [.316, .312], [.28, .365], [.212, .43], [.104, .487], [.0, .498]]),
    [[.29, -.4], [.355, -.23], [.368, -.09], [.356, .01], [.376, .105], [.37, .185], [.354, .255], [.335, .31], [.308, .36], [.258, .425], [.185, .48], [.085, .5], [-.02, .475], [-.115, .415], [-.185, .325], [-.23, .16], [-.215, -.05], [-.05, -.4]],
    [[.27, -.4], [.352, -.24], [.366, -.1], [.342, -.0], [.35, .1], [.352, .19], [.374, .246], [.352, .286], [.364, .324], [.336, .372], [.332, .436], [.24, .492], [.13, .465], [.035, .415], [-.03, .335], [-.06, .19], [-.045, -.04], [.08, -.4]], ...BACK],
  eyeN: [[-.178, .035, .19, .148, 0], [.04, .035, .182, .148, 0], [.254, .037, .11, .146, 1], ...E0], eyeF: [[.178, .035, .19, .148, 0], [.281, .03, .134, .144, 0], [.42, .04, .03, .1, 0], ...E0],
  nose: [[[-.018, .05], [-.022, .1], [-.044, .15], [-.034, .18], [0, .194], [.034, .18], [.044, .15], [.022, .1], [.018, .05]], [[.19, .03], [.2, .1], [.18, .145], [.19, .18], [.234, .196], [.282, .182], [.294, .145], [.262, .085], [.228, .02]], [[.335, .02], [.335, .09], [.318, .145], [.33, .178], [.378, .19], [.404, .172], [.415, .136], [.376, .072], [.35, .01]], ...N0],
  nw: [[0, 0, .05, .75, .75, .75, .05, 0, 0], [0, 0, .1, .65, .75, .95, .9, .5, 0], [0, 0, .3, .7, 1, 1, 1, 1, .8]],
  mouth: [[0, .312, .094, .094], [.212, .312, .088, .06], [.342, .285, .078, .012], [.38, .3, .03, .01], [.33, .3, .02, .01]], ear: [[-.362, .1, 1.05], [-.24, .11, 1.08], [-.045, .11, 1.08], [.16, .11, 1.05], [.36, .1, .95]], earF: [[.362, .1, 1.05], [.38, .1, .6], [.3, .1, .4], [-.3, .1, .6], [-.36, .1, .95]], earR: .1,
  browY: -.138, brow: { o: [-.102, .034], m: [-.028, -.01], i: [.08, .002], w: .032 }, irisR: .066, lash: .021, wing: .5, blushAt: [[-.225, .185, .08], [-.04, .185, .08], [.222, .185, .068]], neck: [[0, .42], [-.02, .42], [-.06, .38], [-.03, .38], [0, .36]], lipW: .012, smile: { mw: 1.62, mo: .102 },
};

// ---------- expressions. open = upper lid, low = lower lid up, bi bo ba = brow inner / outer / arch up, kn = brows together, mo = mouth open, ms = smile, mw = width, mr = round, my = down, lau = laughing mouth hangs from its upper line, shut = lids closed, hap = in an upward bow,
// sq = screwed up, press = lips rolled in, bl = blush, te = upper teeth, tr = trembles, lx ly = eyes, iris, cheek = cheeks up, sorrow = lines of grief ----------
export const B0 = { open: .94, low: 0, bi: 0, bo: 0, ba: 0, kn: 0, mo: 0, ms: .14, mw: .9, mr: 0, my: 0, lau: 0, shut: 0, hap: 0, sq: 0, press: 0, bl: .5, te: 0, tr: 0, lx: 0, ly: 0, iris: 1, cheek: 0, grin: 0 };
export const HM_EXPR = {
  calm: {}, smileClosed: { open: .86, low: .16, ba: .01, bi: .01, ms: .66, mw: 1.34, bl: .8, cheek: .45 }, laugh: { shut: 1, hap: 1, low: .3, ba: .022, bo: -.004, mo: .19, ms: .8, mw: 1.42, lau: 1, te: 1, bl: 1, cheek: 1 },
  fear: { open: 1.12, low: -.03, bi: .046, bo: -.016, mo: .06, ms: -.35, mw: .82, mr: .3, iris: .96, bl: .3, tr: .5, te: .5, kn: .3 }, terror: { open: 1.24, low: -.08, bi: .058, bo: .006, ba: .014, mo: .16, ms: -.25, mw: .92, mr: .6, iris: .86, bl: .25, te: .8, tr: 1 },
  dying: { open: 1.16, low: .0, bi: .082, bo: -.036, kn: .6, mo: .095, ms: -.45, mw: .95, mr: .35, te: .6, iris: .95, bl: .1, tr: .45 }, pressed: { open: 1.14, low: -.06, bi: .046, bo: -.008, kn: .4, ms: -.12, mw: 1.12, press: 1, iris: .93, bl: .35, tr: .5 },
  eyesShut: { shut: 1, sq: 1, bi: .022, bo: -.02, kn: 1, ms: -.25, mw: .86, press: .5, bl: .25, tr: .4 }, asleep: { shut: 1, bi: .004, bo: -.006, mo: .018, mr: .6, ms: -.04, mw: .72, bl: .55 }, sad: { open: .8, low: .08, bi: .045, bo: -.026, ms: -.26, mw: .96, ly: .25, bl: .4 },
  cry: { open: .98, low: .22, bi: .062, bo: -.032, kn: .4, ms: -.34, mw: 1.0, mo: .02, te: .3, bl: .7, tr: .7, iris: .94 }, kind: { open: .84, low: .18, bi: .022, bo: -.008, ms: .5, mw: 1.18, bl: .7, cheek: .25 }, sees: { open: .98, low: .06, bi: .05, bo: -.02, ms: -.16, mw: .92, bl: .35, iris: .98 },
  decide: { open: .98, low: .16, bi: -.004, bo: -.008, kn: .7, ms: -.12, mw: .84, press: .35, bl: .45 }, breath: { open: 1.08, low: .02, bi: .036, bo: -.014, mo: .034, mr: .7, ms: -.1, mw: .68, bl: .25, iris: .92, tr: .3 },
};
const OWN = { girl: { laugh: { mo: .165, mw: 1.32 }, terror: { mo: .1, mw: .76, open: 1.14, iris: .9 }, fear: { open: 1.08, mo: .045, mw: .7 }, pressed: { open: 1.08 } }, rosa: { terror: { open: 1.16 }, calm: { ms: .05 } }, old: { asleep: { mo: .03 }, dying: { mo: .115, mw: 1.1, mr: .1, iris: 1, open: 1.1 } }, rosaOld: { laugh: { mo: .175, mw: 1.36 }, smileClosed: { mw: 1.28 } } };
export function expression(e, who) {
  const named = (n) => { if (!HM_EXPR[n]) throw new Error(`hm-heads: no expr "${n}" (have ${Object.keys(HM_EXPR).join(", ")})`); return { ...B0, ...HM_EXPR[n], ...(OWN[who]?.[n] ?? {}) }; }, blend = (a, b, u) => { const o = {}; for (const q in B0) o[q] = lerp(a[q], b[q], clamp(u)); return o; };
  const one = (q) => (q == null ? named("calm") : typeof q === "string" ? named(q) : q.from !== undefined ? blend(one(q.from), one(q.to), q.u ?? 0) : { ...named(q.name ?? "calm"), ...q }); return one(e);
}
// THE SKIN. The night pulls every colour to blue; in the pictures the faces stay warm. Once per mood(): the skins of M go toward the skin of the keys, the shadow is one light step darker. M.blush is the mark that this mood is done.
const WARMTO = { skinY: "#c98659", skinR: "#d19066", skinG: "#c68259", skinO: "#c38862" }, WARMBY = { lamp: .66, night: .74, fire: .68, morning: .35, sunset: .5, dawn: .5, gold: .35, dusk: .66 }; let MARK = "";
export function warmSkin() {
  if (M.blush === MARK) return; const q = HM.moodNow(), a = lerp(WARMBY[q.a], WARMBY[q.b], q.u), dim = lerp(q.a === "night" || q.a === "dusk" ? .1 : 0, q.b === "night" || q.b === "dusk" ? .1 : 0, q.u);
  for (const [n, c] of Object.entries(WARMTO)) { M[n] = mix(M[n], mix(c, "#4a3a6c", dim), a); M[n + "S"] = mix(M[n], "#5c2622", .46); M[n + "L"] = mix(M[n], "#f4b684", .42); }
  MARK = M.blush = mix(M.blush, "#cc5c44", .3);
}
const colours = (who, dark) => {
  warmSkin(); const c = { young: [M.skinY, M.skinYS, M.skinYL], rosa: [M.skinR, M.skinRS, M.skinRL], girl: [M.skinG, M.skinGS, M.skinGL], old: [M.skinO, M.skinOS, M.skinOL], rosaOld: [M.skinO, M.skinOS, M.skinOL] }[who], g = who === "old" || who === "rosaOld", h = g ? [mix(M.silver, "#f2ede8", .35), mix(M.silverS, M.silver, .3), M.silverL] : [mix(M.hair, "#17141c", .5), M.hairS, mix(M.hairL, "#5a5868", .4)], D = (v, u = 1) => (dark ? mix(v, INK, dark * .82 * u) : v);
  const f = D(c[0]), s = D(c[1]); return { f, s, m: mix(f, s, .5), l: D(c[2]), line: mix(s, INK, .5), hair: D(h[0]), hairS: D(h[1]), hairL: D(h[2], .9), hairD: mix(D(h[1]), INK, .45), white: D(mix(M.white, "#fffaf2", .72)), whiteS: mix(D(M.white), s, .3), tooth: D(mix(M.tooth, "#fffdf8", .8)), iris: D(g ? "#40271c" : who === "young" ? "#48271a" : "#391d14"), irisL: D(g ? "#6c4530" : who === "young" ? "#774228" : "#663621"), lip: mix(D(M.lip), f, g ? .5 : .3), blush: M.blush, tongue: mix(M.lip, M.blush, .6), mouth: mix(M.lip, INK, .8), rib: D(M.rib), ribS: D(M.ribS), ribL: D(M.ribL) };
};

function head(o, G) {
  const who = G.id, k = o.k ?? 200, t = o.t ?? 0, seed = o.seed ?? 1, X = expression(o.expr, who), dark = clamp(o.dark ?? 0), C = colours(who, dark), talk = clamp(o.talk ?? 0), small = k < 110, lt = o.light?.from !== undefined ? 1 : (o.light ?? 1) >= 0 ? 1 : -1, rim = o.rim ?? null, rimSide = o.rimSide ?? -lt, aged = who === "old" || who === "rosaOld";
  const sh0 = clamp(o.shut ?? 0); if (sh0) { X.shut = Math.max(X.shut, sh0); X.sq = Math.max(X.sq, sh0); X.kn = Math.max(X.kn, .9 * sh0); X.bi = lerp(X.bi, .018, sh0 * .7); X.bo = lerp(X.bo, -.02, sh0 * .7); }
  const S = clamp(o.smile ?? 0), Sq = S * S * (3 - 2 * S), wob = (f, p) => Math.sin(t * f + seed * 1.7 + p) * .6 + Math.sin(t * f * 1.63 + p * 2.1) * .4;
  if (S > 0) { const tq = 1 + .1 * wob(31, 0) + .05 * wob(47, 2); X.mo = lerp(X.mo, G.smile.mo * tq, Sq); X.ms = lerp(X.ms, .3 + .05 * wob(27, 1), Sq); X.mw = lerp(X.mw, G.smile.mw * (1 + .012 * wob(29, 3)), sm(.05, 1, S)); X.mr *= 1 - Sq; X.lau = lerp(X.lau, .9, Sq); X.te = lerp(X.te, 1, sm(0, .3, S)); X.grin = Sq; X.press *= 1 - sm(0, .25, S); X.cheek = lerp(X.cheek, .42, Sq); X.kn *= 1 - .85 * Sq; X.bi = lerp(X.bi, .058, Sq); X.bo = lerp(X.bo, -.03, Sq); X.ba = lerp(X.ba, -.022, Sq); X.open = lerp(X.open, who === "girl" ? 1.04 : 1.08, Sq); X.low = lerp(X.low, .06, Sq); X.iris = lerp(X.iris, 1, Sq); X.bl = lerp(X.bl, .4, S); }
  const yaw = ((((o.yaw ?? 0) + 540) % 360) + 360) % 360 - 180, s = yaw < 0 ? -1 : 1, a = Math.abs(yaw), pitch = clamp(o.pitch ?? 0, -30, 30), trm = X.tr ? Math.sin(t * 43 + seed) * .3 * X.tr : 0, roll = (o.roll ?? 0) + trm, cr = Math.cos(roll * D2R), sr = Math.sin(roll * D2R), sp = Math.sin(pitch * D2R) * .85, frontal = Math.max(0, Math.cos(a * D2R)), cy = Math.cos(yaw * D2R), sy = Math.sin(yaw * D2R);
  const scr = (x, y) => [o.x + (x * cr - y * sr) * k, o.y + (x * sr + y * cr) * k], wide = 1, P = ([x, y], z = 0) => scr(x * s * wide, y + sp * z), P3 = (Xx, Y, Z) => { const x = Xx * cy + Z * sy, z = -Xx * sy + Z * cy, p = scr(x * wide, Y + sp * z); p.push(z); return p; };
  const zf = (x, y) => .38 * Math.sqrt(Math.max(.05, 1 - (y / .75) ** 2)) * (.35 + .65 * frontal) + .04, Pf = (p) => P(p, zf(p[0], p[1])), K = (q) => keyed(G[q], a), lw = lineW(k), li = Math.max(1.4, k < 300 ? .0125 * k : 3.75 + (k - 300) * .006), at = {};
  const wind = o.wind ?? 0, sway = Math.sin(t * 1.7 + seed) * .006 + wind * (.05 + .012 * Math.sin(t * 9 + seed)) + (o.past ? clamp((o.past(t - .1).x - o.past(t).x) / k * .8, -.12, .12) : 0);
  // ---- the skin: the jaw drops with the mouth ----
  const sk = K("skin").map((p) => [...p]), jaw = talk * .03 + X.mo * (X.grin > .5 ? .2 : .34); for (const [i, w] of [[7, .15], [8, .5], [9, .8], [10, 1], [11, 1], [12, .9], [13, .6], [14, .25]]) sk[i][1] += jaw * w; if (aged && a < 110) { const c = who === "old" ? .016 : .006; for (const [i, w] of [[5, .7], [6, 1], [7, .8]]) sk[i][0] -= c * w * (a < 60 ? 1 : .2); if (a < 30) for (const [i, w] of [[14, 1], [13, .5]]) sk[i][0] += c * w; }
  const skz = [.36, .3, .16, .14, .13, .13, .14, .15, .16, .17, .19, .22, .25, .23, .18, .1, .02, .3], skP = sk.map((p, i) => P(p, skz[i] * (a > 100 ? .4 : 1))), skD = curve(skP, [0, 17]), showSkin = a < 146;
  const rimClip = rim ? uid("r") : null, rimDef = rim ? `<clipPath id="${rimClip}"><rect x="${R1(rimSide > 0 ? o.x + .13 * k : o.x - 3 * k)}" y="${R1(o.y - 2 * k)}" width="${R1(2.87 * k)}" height="${R1(5 * k)}"/></clipPath>` : "", fo = { k, lt, rim, rimSide, rimClip };
  // ---- ears ----
  const ear = (key, far) => {
    const [ex, ey, es] = K(key); if (far && a > 22 && a < 140) return ""; const r = G.earR * es, d = far ? 1 : -1, q = a > 100 ? -d : d, Q = ([x, y]) => P([ex + q * x * r * .74, ey + y * r], -.05); if (!far) at.ear = P([ex, ey], -.05);
    const D = curve([[-.55, -.55], [.0, -1.02], [.62, -.92], [1, -.3], [.82, .42], [.32, .98], [-.3, .92], [-.6, .4]].map(Q)); return form(D, C.f, mix(C.f, C.s, .75), { ...fo, w: lw * .5, off: .03, ins: fillP(curve([[-.5, -.4], [.1, -.68], [.6, -.5], [.62, .1], [.2, .5], [-.4, .6]].map(Q)), C.s, .6) + (small ? "" : brush([[.55, -.5], [.1, -.62], [-.18, -.2], [.12, .06], [-.05, .42]].map(Q), [.2, .9, 1, .8, .1].map((v) => v * li), C.line, .85)) });
  };
  const ears = ear("earF", true) + ear("ear", false);
  // ---- hair, in true 3-D so nothing jumps when he turns ----
  const T = { k, t, seed, a, s, cy, sy, sp, P, P3, scr, K, C, lw, li, small, sway, wind, lt, rim, rimSide, rimClip, jaw, at, yaw, by: (o.bodyYaw ?? yaw) * D2R, sk, skP, pitch, roll, o, frontal, X }, H = HAIR[who](T);
  let f = "", over = ""; const eyeAt = {}, op = 1 - sm(52, 80, a);
  if (showSkin) {
    let ins = H.shade ? `<g transform="translate(${R1(-.012 * k * lt)} ${R1(.026 * k)})">${fillP(H.shade, C.s, .62)}</g>` : "";
    for (const [b, w] of [[-1, 1], [1, 1 - sm(20, 55, a)]]) { if (a > 112 || w < .05) continue; const [bx, by, br] = b < 0 ? keyed([...G.blushAt, [.38, .1, .06], [.38, .1, .05]], a) : keyed([[-G.blushAt[0][0], G.blushAt[0][1], G.blushAt[0][2]], [.4, G.blushAt[1][1], .05], [.5, .1, .03], [.5, .1, .02], [.5, .1, .02]], a), [px, py] = Pf([bx, by - .02 * X.cheek]); for (const [z, q] of [[1.12, .2], [.8, .2]]) ins += oval(px, py, z * br * k * (b > 0 ? .5 + .5 * frontal : 1), z * br * .68 * k, C.blush, (.25 + X.bl * .75) * w * q * (1 - dark)); }
    if (!small && a < 112) { const L = [2, 3, 4, 5, 6].map((i) => { const j = lt * s > 0 ? i : [16, 16, 15, 15, 14][i - 2], d = lt * s > 0 ? -.034 : .034; return P([sk[j][0] + d, lerp(sk[2][1], sk[6][1], (i - 2) / 4)], .12); }); ins += brush(L, [.002, .008, .012, .008, .002].map((v) => v * k), C.l, .55); }   // the light on the cheekbone
    for (const [key, side] of [["eyeN", -1], ["eyeF", 1]]) { const e = K(key); eyeAt[key] = Pf(e); if (key === "eyeN" ? a > 112 : a > 60) continue; const q = (u, v) => Pf([e[0] - side * u * e[2], e[1] + v]);
      ins += aged ? fillP(curve([q(-.44, e[3] * .5), q(-.1, e[3] * .72), q(.38, e[3] * .56), q(.3, e[3] * .56 + .03), q(-.08, e[3] * .7 + .032), q(-.4, e[3] * .5 + .018)], [0, 2]), C.s, .38) : ""; }   // bags only under old eyes
    if (who === "old") for (const [q, w] of [[-1, 1], [1, 1 - sm(25, 50, a)]]) { if (w < .05 || a > 112) continue; const c = q < 0 ? keyed([[-.25, .17], [-.06, .18], [.2, .17], [.3, .2], [.3, .2]], a) : keyed([[.25, .17], [.36, .17], [.4, .2], [.4, .2], [.4, .2]], a), d = (x, y) => Pf([c[0] + q * x, c[1] + y]); ins += fillP(curve([d(.085, -.1), d(.02, -.02), d(-.07, .05), d(-.04, .09), d(.05, .08), d(.1, .0)], [0, 2]), C.s, .34 * w); }   // hollow cheeks
    const nb = K("nose");
    for (const [amt, col, z] of [[clamp(o.soot ?? 0), mix(M.char ?? E.char, C.s, .25), 3], [clamp(o.dust ?? 0), mix(C.s, mix(M.earthD, INK, .35), .6), 11]]) if (amt > .02 && a < 112) for (const [lon, y, w, n] of z === 3 ? [[-34, .19, .07, 5], [30, .12, .055, 4], [6, -.2, .06, 4], [40, .3, .05, 4], [-14, .42, .05, 3]] : [[-33, .17, .072, 5], [35, .19, .066, 5], [3, .135, .03, 3], [-20, -.25, .04, 3]]) {   // dirt: a soft smudge and a few hatches over it, never a wound
      const c = [.32 * Math.sin(lon * D2R), y, .37 * Math.cos(lon * D2R)], p = P3(...c); if (p[2] < .08) continue; const f = clamp(p[2] / .3, .35, 1), at0 = (u, v) => [p[0] + (u * f * cr - v * sr) * k, p[1] + (u * f * sr + v * cr) * k]; ins += fillP(curve([[-1.1, .25], [-.5, -.42], [.4, -.6], [1.15, -.3], [.7, .3], [-.3, .6]].map(([u, v]) => at0(u * w, v * w))), col, (z === 3 ? .3 : .2) * amt); if (!small) for (let i = 0; i < n; i++) { const u = (i / (n - 1) - .5) * 1.7 * w, h = w * (.55 + .4 * hash(i * 3.7 + z + lon)); ins += brush([at0(u + h * .45, -h * .75), at0(u, 0), at0(u - h * .4, h * .7)], [.002, .0075, .002].map((v) => v * k), col, (z === 3 ? .55 : .45) * amt); } }
    f = form((H.skull ?? "") + cv(who === "old" ? skP.map((p, i) => (i < 2 || i > 16 ? L2(p, P([K("mouth")[0] * .6, -.1]), .16) : p)) : skP, [0, 17]), C.f, mix(C.f, C.s, .72), { ...fo, w: 0, off: .052, dn: .3, ins: (H.hiS ?? "") + ins }) + (H.dome ?? "");
    const outl = (op > .5 ? [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15] : [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]).slice(who === "old" ? 1 : 0).map((i) => skP[i]); f += line(curve(outl, [], false), lw) + (op <= .5 ? brush([skP[12], skP[13], L2(skP[13], skP[14], .7)], [lw, lw * .8, .4], INK) : "");
    if (a < 112) {
      const q = { Pf, P3, k, C, li, lw, small, look: [clamp((o.look?.[0] ?? 0) * s * cr + (o.look?.[1] ?? 0) * sr * s + X.lx * s, -1.15, 1.15), clamp((o.look?.[1] ?? 0) * cr - (o.look?.[0] ?? 0) * sr + X.ly, -1.1, 1.1)], blink: Math.max(clamp(o.blink ?? 0), X.shut), s, lt, a, who, aged, t, seed }; let g = "", br = "";
      for (const [key, side] of [["eyeN", -1], ["eyeF", 1]]) { if (key === "eyeF" && a > 60) continue; g += eye(K(key), side, G, X, q, clamp(o.tear ?? 0)); br += brow(K(key), side, G, X, q); }
      g += lines(X, q, K, a, frontal, who); const nz = nose(nb, keyed([...G.nw, G.nw[2], G.nw[2]], a), q), mt = mouth(K("mouth"), X, talk, q, G, o); at.nose = Pf(nb[4]); at.mouthL = s > 0 ? mt.cN : mt.cF; at.mouthR = s > 0 ? mt.cF : mt.cN; at.spark = mt.spark;
      if (H.beard) f += clipTo(skD, g) + H.beard + mt.svg + H.must + nz + br; else f += clipTo(skD, g + (who === "rosa" || who === "rosaOld" ? burns(K("mouth"), X, mt, q, clamp(o.burn ?? 0), clamp(o.ember ?? 0)) : "") + mt.svg) + nz + br;
      const tv = clamp(o.tear ?? 0); if (tv > .02) for (const [key, side] of [["eyeN", -1], ["eyeF", 1]]) if (key === "eyeN" || (o.tears !== false && a < 50)) f += tearOf(K(key), side, key === "eyeN" ? tv : clamp(tv * 1.08 - .08), q, X);
      if ((o.beads ?? 0) > .02) for (const [x, y, r] of [[-.175, -.2, .015], [-.13, -.25, .009], [.225, -.105, .012], [-.262, .08, .01], [.262, .13, .01]]) { const p = P3(x, y, .33); if (p[2] > .1) f += dropAt(p, r * k * clamp(o.beads), q); }
      const sv = o.sweat ?? 0; if (sv > .01 && sv < 1) { const L = keyed([[[-.235, -.3], [-.262, -.16], [-.29, .02], [-.302, .16], [-.27, .3]], [[-.02, -.3], [-.07, -.17], [-.12, .0], [-.13, .15], [-.08, .33]], [[.17, -.31], [.12, -.18], [.08, -.02], [.07, .14], [.1, .34]], [[.3, -.3], [.3, -.1], [.3, .0], [.3, .1], [.3, .2]], [[.3, -.3], [.3, -.1], [.3, .0], [.3, .1], [.3, .2]]], a).map(Pf), u = sm(.12, 1, sv), p = along(L, u), r = .027 * k * sm(0, .15, sv); over += brush([along(L, 0), along(L, u * .5), p], [.003, .008, .012].map((v) => v * k), E.sweat, .5) + dropAt(p, r, q); at.sweat = p; }
      if ((o.spark ?? 0) > .01 && at.spark) { const z = clamp(o.spark), r = .052 * k * z; over += oval(at.spark[0], at.spark[1], r * .55, r * .55, E.emberL, .3) + fillP(star(at.spark[0], at.spark[1], r * 1.15, 6), M.ribL, .95) + fillP(star(at.spark[0], at.spark[1], r * .8, 6), E.star) + oval(at.spark[0], at.spark[1], r * .2, r * .2, E.star); }
    }
  }
  const [mx, my] = K("mouth"); Object.assign(at, { chin: skP[11], mouth: Pf([mx, my]), neckTop: P(K("neck"), -.02) }); at.crown = P3(0, -.5, 0).slice(0, 2); at.ear ??= P(K("ear").slice(0, 2)); at.nose ??= at.mouth; at.mouthL ??= at.mouth; at.mouthR ??= at.mouth;
  at.eyeL = (s > 0 ? eyeAt.eyeN : eyeAt.eyeF) ?? P([0, 0]); at.eyeR = (s > 0 ? eyeAt.eyeF : eyeAt.eyeN) ?? P([0, 0]);
  logHead({ owner: o.owner ?? who, head: [o.x, o.y], rot: roll, headH: k, headW: .8 * k, jaw: at.neckTop, neckTop: at.neckTop, neckBase: P([K("neck")[0], K("neck")[1] + .4], -.05), k: 1, view: a < 60 ? "front" : a < 110 ? "side" : "back", hidden: true });
  const bodyBack = a > 112 ? f + ears + (H.mid ?? "") + H.front : (H.mid ?? "") + (H.earsOver ? f + H.front + ears : f + ears + H.front);
  return { back: rimDef + H.back, front: bodyBack + over + (H.tail ?? ""), at };
}
// ---------- drops: clear water = a light edge, hardly any body
function dropAt(p, r, q) { if (r < .6) return ""; const c = (x, y) => [p[0] + x * r, p[1] + y * r]; return `<path d="${curve([c(0, -2.1), c(.62, -.5), c(.86, .42), c(0, 1.12), c(-.86, .42), c(-.62, -.5)], [0])}" fill="${mix(E.sweat, q.C.f, .45)}" stroke="${E.star}" stroke-width="${R1(Math.max(.8, r * .2))}" stroke-opacity=".85"/>` + oval(p[0] - .28 * r, p[1] + .1 * r, r * .2, r * .36, E.star); }
function tearOf([cx, cy, w, h], side, v, q, X) {
  const { Pf, k, C, s, t } = q, wl = Math.min(1, v / .3), y0 = cy + h * .44 * (1 - X.low) + .002, pool = [[-.22, -.0], [-.02, .07], [.18, .05], [.38, -.06], [.54, -.24]].map(([u, d]) => Pf([cx + side * u * w, y0 + d * h])), W = (L, a) => L.map((r) => r * k * a); let z = brush(pool, W([.002, .008, .013, .016, .005], wl), mix(E.tear, C.f, .3), .8) + brush(pool.map(([x, y]) => [x, y + .004 * k]), W([.001, .003, .005, .006, .001], wl), E.star, .9);
  if (v > .3) { const u = (v - .3) / .7, L = [[.45, -.02], [.505, .045], [.5, .105], [.475, .165], [.455, .225]].map(([a, b]) => Pf([cx + side * a * w, y0 + b])), e = sm(0, 1, u), n = 8, S = Array.from({ length: n }, (_, i) => along(L, e * i / (n - 1))), wd = [.014, .016, .012, .009, .009, .011, .013, .015].map((r) => r * k), edge = (g) => S.map((p, i) => [p[0] + g * wd[i] * .44, p[1]]);
    z += brush(S, wd, mix(E.tear, C.l, .4), .42) + brush(edge(-1), W([.002, .004, .003, .002, .002, .003, .004, .002], 1), E.star, .85) + brush(edge(1), W([.001, .002, .001, .001, .001, .002, .002, .001], 1), E.star, .5) + dropAt([S[n - 1][0], S[n - 1][1] + .008 * k], .0155 * k * (1 + .08 * Math.sin(t * 7)) * sm(0, .1, u), q); void s; } return z;
}
// ---------- the eye: round, dark, a big iris with one light in it ----------
function eye([cx, cy, w, h, pr], side, G, X, q, tear) {
  const { Pf, k, C, li, small, who, aged } = q, B = clamp(q.blink), tl = who === "old" ? -.004 : aged ? -.002 : .008, up = h * .56 * X.open + h * .04, lo = h * .46 * (1 - X.low), c = (u, v) => [cx + side * u * w, cy + v], base = (u) => -tl * u * 2;
  const U = [[-.5 + .06 * pr, .14], [-.38, -.52 - pr * .28], [-.13, -.98], [.16, -1], [.4, -.58], [.5, .0]], L = [[.5, .0], [.35, .62], [.04, 1], [-.29, .84 + pr * .1], [-.5 + .06 * pr, .14]], ha = X.hap, dip = Math.max(h, .1);
  const close = (u) => base(u) + lerp(dip * lerp(.34, .1, X.sq), -dip * .4, ha) * (1 - 4 * u * u) + ha * dip * .2, Up = U.map(([u, v]) => c(u, lerp(base(u) + v * up, close(u), B))), Lo = L.map(([u, v]) => c(u, lerp(base(u) + v * lo, close(u), B * (ha ? 1 : .85)))); let s = "";
  if (!small && B < .6) s += fillP(curve([...Up, ...U.slice().reverse().map(([u, v]) => c(u * 1.04, base(u) + v * up * (1 - .4 * B) - (aged ? .034 : .028) * (1 - 2.6 * u * u)))].map(Pf), [0, 5, 6, 11]), C.s, (aged ? .5 : .38) * (1 - B));   // the lid: one light step darker
  if (!small && B < .8 && !aged) { const g = clamp((X.bi + X.ba * .3) * 14) * .42 * (1 - B); if (g > .05) s += fillP(curve([c(-.38, -h * .62), c(-.6, -h * .1), c(-.68, -h * .8), c(-.62, G.browY * .82 - X.bi), c(-.3, G.browY * .72 - X.bi * .8), c(-.1, -h * .95)].map(Pf), [1, 3]), C.s, g); }
  if (B < .97) {
    const D = curve(Up.concat(Lo.slice(1, -1)).map(Pf), [0, 5]); let i0 = fillP(D, C.white) + fillP(curve(Up.concat(U.slice().reverse().map(([u, v]) => c(u, lerp(base(u) + v * up * .72, close(u), B)))).map(Pf), [0, 5, 6, 11]), C.whiteS, .8);
    const ir = G.irisR * X.iris, ix = cx + q.look[0] * (w * .5 - ir * .8) * .9 + (pr > .5 ? .012 : 0), iy = cy - h * .02 + q.look[1] * h * .24, sq = lerp(1, .6, pr), [x, y] = Pf([ix, iy]), r = ir * k, O = (dx, dy, rx, ry, col, op) => oval(x + dx * r * sq, y + dy * r, rx * r * sq, ry * r, col, op);
    i0 += O(0, 0, 1, 1.03, mix(C.iris, INK, .78)) + O(0, .02, .86, .89, C.iris) + O(0, .4, .62, .44, C.irisL, .85) + O(0, .0, .56, .58, mix(INK, C.iris, .08)) + O(.36 * q.lt, -.38, .31, .33, E.star) + (small ? "" : O(-.4 * q.lt, .44, .13, .13, E.star, .75)) + (tear > .05 && !small ? brush([[-.42, .62], [-.05, .9], [.4, .5]].map(([u, v]) => Pf(c(u, base(u) + v * lo))), [.002, .013, .002].map((v) => v * k * Math.min(1, tear * 3)), E.star, .7) : ""); s += clipTo(D, i0);
  }
  if (!small) s += brush(Lo.map(Pf), [.5, .7, .7, .6, .3].map((v) => v * li * (B > .9 ? .1 : 1)), mix(C.line, INK, .35));
  const W = G.lash * k * (1 + .2 * B), wing = .555 + .035 * (G.wing ?? 0), e5 = Up[5]; s += brush([...Up.slice(0, 5), [e5[0], e5[1] - .002], c(wing, e5[1] - cy - .01 * (G.wing ?? 0) + .012 * B * (1 - ha))].map(Pf), [.14, .6, .95, 1, .95, .7, .08].map((v) => v * W), INK);
  if (G.wing > .4 && !small && !pr) for (const [u, dx, dy] of [[4, .042, -.018], [5, .046, -.006]]) { const p = Up[u]; s += brush([p, [p[0] + side * dx * .6, p[1] + dy * .8 + .008 * B], [p[0] + side * dx, p[1] + dy * 1.4 + .012 * B]].map(Pf), [.6, .42, .06].map((v) => v * W * .7), INK); }
  if (!small && B < .75) s += brush(U.slice(1, 5).map(([u, v]) => Pf(c(u, base(u) + v * up * (1 - .4 * B) - .024))), [.1, .7, .7, .1].map((v) => v * li * .72), C.line, .8 * (1 - B));   // the fold over the lid
  if (X.sq > .1 && B > .4 && !small) for (const [dy0, dx, dy] of [[-.014, .05, -.02], [.012, .055, .006], [.036, .045, .028]]) s += brush([c(.6, dy0), c(.6, dy0), c(.6, dy0)].map(([x, y], i) => Pf([x + side * dx * i * .5, y + dy * i * .5])), [.1, 1, .1].map((v) => v * li * X.sq), C.line);
  return s;
}
function brow([cx, cy, w], side, G, X, q) {
  const { Pf, k, C, lw, who, aged } = q, b = G.brow, f = w / G.eyeN[0][2], up = X.open > 1 ? (X.open - 1) * .07 : 0, p = ([x, y], l, kn = 0) => Pf([cx - side * (x + kn * .022 * X.kn) * f, cy + G.browY + y - l - up + (X.shut - X.hap * X.shut) * .012 + X.sq * (.02 + kn * .02)]);
  const o = p(b.o, X.bo * 1.2), m = p(b.m, X.ba + (X.bi + X.bo) * .42), i = p(b.i, X.bi * 1.15, 1), om = p([(b.o[0] + b.m[0]) / 2, (b.o[1] + b.m[1]) / 2 - .008], X.bo * .75 + X.ba * .7), mi = p([(b.m[0] + b.i[0]) / 2, (b.m[1] + b.i[1]) / 2 - .004], X.bi * .75 + X.ba * .6, .5), L = [o, om, m, mi, i], W = [.08, .62, .95, 1, .78].map((v) => v * b.w * k);
  if (!aged) return brush(L, W, mix(C.hairS, INK, .5));
  const d = brushD(L, W.map((v) => v * (who === "old" ? 1.05 : .85)));   // white brows need ink round them
  return `<path d="${d}" fill="${C.hair}" stroke="${INK}" stroke-width="${R1(lw * .8)}" stroke-linejoin="round"/><path d="${d}" fill="${C.hair}"/>` + (q.small ? "" : [[.1, .3, .52], [.4, .62, .86]].map((V) => brush(V.map((u, j) => { const p = along(L, u); return [p[0], p[1] + (.012 - .012 * j) * k]; }), [.002, .008, .002].map((v) => v * k), C.hairS)).join(""));
}
// lines of life and of fear: only where the face really folds
function lines(X, q, K, a, frontal, who) {
  if (q.small) return ""; const { Pf, C, li, aged } = q, l = (P, w, op = .85) => brush(P.map(Pf), (P.length === 3 ? [.1, 1, .1] : [.1, 1, .8, .1]).map((v) => v * li * w), C.line, op), mx = keyed([0, .17, .34, .36, .36], a), w = lerp(1, .5, sm(20, 80, a)); let s = "";
  const fr = clamp((X.bi + X.ba * .5) * 18), F = aged ? Math.max(.6, fr) : 0; for (const [y, z] of [[-.215, .13], [-.258, .15], [-.302, .1]]) if (F > .1) s += l([[mx - z * w, y + .014], [mx - z * .35 * w, y - .006], [mx + z * .35 * w, y - .003], [mx + z * w, y + .014]], .8 * F, .7);
  if (X.kn > .1 || (fr > .3 && !aged)) for (const g of [-1, 1]) { const v = Math.max(X.kn, fr * .7) * (who === "girl" ? .55 : 1); s += l([[mx + g * .05 * w, -.205], [mx + g * .036 * w, -.17], [mx + g * .046 * w, -.135]], v) + (X.kn > .55 ? l([[mx + g * .022 * w, -.12], [mx + g * .016 * w, -.09], [mx + g * .024 * w, -.06]], X.kn * .8) : ""); }
  for (const [key, side] of [["eyeN", -1], ["eyeF", 1]]) { if (key === "eyeF" && a > 45) continue; const [cx, cy, wd, h] = K(key), c = clamp((X.cheek - .3) * 1.1 + (aged ? .7 : 0)); if (aged || X.hap > .5) for (const [y0, dy, z] of [[-.012, -.03, .24], [.012, .004, .28], [.034, .036, .22]]) if (c > .2) s += l([[cx + side * wd * .66, cy + y0], [cx + side * wd * (.66 + z * .5), cy + y0 + dy * .45], [cx + side * wd * (.66 + z), cy + y0 + dy]], .75 * c);
    const bag = aged ? .8 : clamp(X.cheek * 1.4 + X.low * 1.5) * .7; if (bag > .1 && X.shut < .5) s += l([[cx - side * wd * .3, cy + h * .66], [cx + side * wd * .05, cy + h * .82], [cx + side * wd * .36, cy + h * .62]], bag, .7); }
  const m = K("mouth"), n = K("nose"), c = clamp((aged ? .75 : 0) + (X.grin > .3 ? 0 : X.cheek * .5)), wx = (g) => (g < 0 ? m[2] : m[3]); if (c > .12) for (const g of [-1, 1]) { if (g > 0 && a > 38) continue; const wn = wx(g), x0 = (g < 0 ? n[2][0] : n[6][0]) + g * .024, z = 1.22 + .5 * (X.mw - .9); s += l([[x0, n[3][1] - .02], [m[0] + g * wn * z, lerp(n[3][1], m[1], .5)], [m[0] + g * wn * (z + .12), m[1] + .015]], c); }
  if (X.grin > .05) for (const g of [-1, 1]) { if (g > 0 && a > 42) continue; const e = m[0] + g * wx(g) * X.mw; s += l([[e + g * .012, m[1] - .068], [e + g * .034, m[1] - .036], [e + g * .034, m[1] + .006], [e + g * .018, m[1] + .034]], 1.05 * X.grin); }   // the cheeks are lifted: one soft fold each side
  if (who === "rosaOld") for (const g of [-1, 1]) { if (g > 0 && a > 38) continue; const wn = wx(g); s += l([[m[0] + g * wn * 1.18, m[1] + .05], [m[0] + g * wn * 1.24, m[1] + .1], [m[0] + g * wn * 1.12, m[1] + .15]], .7); }
  return s;
}
function nose(p, wd, q) {
  const { Pf, k, C, lw, li, small, lt, a, who, s: sg } = q, P = p.map(Pf), D = curve(P, [0, 8]), girl = who === "girl", [tx, ty] = L2(P[4], L2(P[2], P[6], .5), .62), r = Math.hypot(P[6][0] - P[2][0], P[6][1] - P[2][1]) / 2, dn = (z) => [P[z][0], P[z][1]];
  let s = fillP(D, C.f, sm(45, 70, a));
  // one small shadow under the tip, one light on it
  const id = uid("n"), up = Pf([p[4][0], p[4][1] - .024]); s += `<clipPath id="${id}"><path d="${D}"/></clipPath><g clip-path="url(#${id})">${fillP(curve([dn(2), dn(3), dn(4), dn(5), dn(6), L2(P[5], up, .35), up, L2(P[3], up, .35)], []), C.s, .5)}</g>`;
  if (!small) s += oval(tx + lt * r * .2, ty - r * .14, r * .26, r * .2, C.l, .9) + [[P[3], P[4], .42], ...(a < 60 ? [[P[5], P[4], .42]] : [])].map(([A, B, u]) => { const z = L2(A, B, u); return oval(z[0], z[1] - .008 * k, (girl ? .009 : .0125) * k, (girl ? .005 : .0068) * k, mix(C.s, INK, .6), .92); }).join("");   // nostrils
  const N = 24, L = Array.from({ length: N + 1 }, (_, i) => along(P, i / N)), W = Array.from({ length: N + 1 }, (_, i) => { const x = i / N * 8, j = Math.min(7, Math.floor(x)); return lerp(wd[j], wd[j + 1], x - j) * lw * lerp(.72, .95, sm(50, 80, a)); });
  const br = small || a > 32 || girl ? "" : brush((who === "rosa" ? [[-.052, -.09], [-.03, -.02], [-.028, .09]] : [[-.028, .02], [-.03, .055], [-.026, .09]]).map(([x, y]) => Pf([x * lt * sg + p[4][0], y])), [.1, .8, .1].map((v) => v * li * (1 - a / 34)), C.line, .7);   // one short soft line on the shadow side
  const cut = W.findIndex((v) => v > .06 * lw), end = W.length - [...W].reverse().findIndex((v) => v > .06 * lw); return s + br + (cut < 0 ? "" : brush(L.slice(Math.max(0, cut - 1), end + 1), W.slice(Math.max(0, cut - 1), end + 1), mix(C.line, INK, .7)));
}
function mouth([cx, cy, wn, wf], X, talk, q, G, o) {
  const { Pf, k, C, li, lw, a, small, who } = q, prof = sm(58, 85, a), mo = X.mo * (1 - .3 * talk * (X.lau ? 1 : .4)) + talk * .075, wide = X.mw * (1 - talk * .08), wideF = lerp(wide, 1 + (wide - 1) * .4, sm(10, 40, a)), N = 17, mid = (N - 1) / 2, up = [], lo = [], share = lerp(.42 + .1 * X.mr, .1, X.lau), bow = X.ms * .042 * (1 - .35 * prof), W = (u) => (u < 0 ? wn * wide : wf * wideF) * (1 - X.mr * .28 * clamp(mo * 12)), y0 = cy + X.my - X.lau * .022 - (X.grin * .004);
  for (let i = 0; i < N; i++) { const u = i / (N - 1) * 2 - 1, x = cx + u * W(u), b = y0 + bow * (1 - 2 * u * u), f = Math.max(0, 1 - Math.abs(u) ** lerp(lerp(2, 3.2, X.lau), 2.5, X.grin)) ** lerp(.6, .58, X.grin), jt = X.grin * .003 * Math.sin(q.t * 37 + i * 1.1 + q.seed); up.push([x, b - f * mo * share]); lo.push([x - prof * mo * .22 * f, b + f * mo * (1 - share) * (1 + .1 * X.lau) + jt * f]); }
  const lipC = C.lip, lwU = G.lipW, cN = Pf(up[0]), cF = Pf(up[N - 1]); let s = "", spark = null;
  const lips = (Lu, Ll, amt) => { if (amt <= 0) return ""; const th = amt; return fillP(curve([...Lu, ...Lu.slice(1, -1).reverse().map(([x, y], i) => { const u = Math.abs((i + 1) / mid - 1) * 1.0, cup = Math.exp(-((u / .14) ** 2)) * .28; return [x, y - th * (1 - u ** 2.2) * (1 - cup)]; })].map(Pf), [0, N - 1]), mix(lipC, INK, .1)) + fillP(curve([...Ll, ...Ll.slice(1, -1).reverse().map(([x, y], i) => { const u = Math.abs((i + 1) / mid - 1); return [x, y + th * 1.35 * (1 - u ** 2.4)]; })].map(Pf), [0, N - 1]), lipC) + (small ? "" : brush([-.4, 0, .4].map((u) => Pf([cx + u * W(u), Ll[mid][1] + th * .7 - .1 * th * u * u])), [.1, 1, .1].map((v) => v * .012 * k), mix(lipC, C.l, .6), .8)); };
  if (mo > .004) {
    const D = curve([...up, ...lo.slice(1, -1).reverse()].map(Pf), X.mr > .55 && X.lau < .5 ? [] : [0, N - 1]); s += lips(up, lo, lwU * (1 - .35 * X.grin)); if (!lwU && mo > .02 && !small) s += brush([-.4, 0, .4].map((u) => { const p = lo[Math.round((u + 1) * mid)]; return Pf([p[0], p[1] + lerp(.03, .038, X.grin)]); }), [.1, 1.2, .1].map((v) => v * li), C.line, .8);
    let i0 = fillP(D, C.mouth); const bite = X.grin, th = Math.min(.05, mo * .36) * clamp(X.te), M1 = up.map(([x, y], i) => { const L = lo[i], u = i / mid - 1, half = lerp(y, L[1], .64), teeth = y + th * (1 - .3 * u * u); return [lerp(x, lerp(x, L[0], .6), bite), lerp(teeth, half, bite)]; });
    if (mo > .02) {
      const ty = Math.max(...lo.map((p) => p[1])), [tx, tty] = Pf([cx + (wf - wn) * .25 * wide - prof * .03, ty - mo * .05]), at2 = (L, u) => { const x = clamp((u + 1) * mid, 0, N - 1), i = Math.min(N - 2, Math.floor(x)); return L2(L[i], L[i + 1], x - i); }; if (bite < .6) i0 += oval(tx, tty, (wn + wf) * .4 * wide * k, mo * .36 * k, C.tongue) + (small ? "" : oval(tx, tty + mo * .08 * k, (wn + wf) * .22 * wide * k, mo * .16 * k, mix(C.tongue, C.l, .3), .6));
      const U8 = [-.94, -.74, -.5, -.25, 0, .25, .5, .74, .94], soft = mix(C.tooth, C.s, .34);
      if (bite > .05) { const a1 = sm(.05, .6, bite), gapY = .012 * 0; i0 += fillP(curve([...M1.map(([x, y]) => [x, y + gapY]), ...lo.slice().reverse().map(([x, y]) => [x, y + .02])].map(Pf), [0, N - 1, N, 2 * N - 1]), mix(C.tooth, C.s, .13), a1); if (!small) for (const u of [-.6, -.36, -.12, .12, .36, .6]) { const A = at2(M1, u), B = at2(lo, u); i0 += brush([Pf([A[0], A[1] + gapY]), Pf(L2(A, B, .75))], [1, .5].map((v) => v * li * .4), soft, .75 * a1); } }   // the lower row
      if (th > .003) {
        // the upper row: even teeth, each with a softly rounded lower edge; between them only a soft shade
        const edge = []; for (let j = 0; j < 8; j++) { const A = at2(M1, U8[j]), B = at2(M1, U8[j + 1]), H0 = at2(up, (U8[j] + U8[j + 1]) / 2), d = Math.max(0, B[1] - H0[1]) * .07; edge.push([A[0], A[1] - d], [lerp(A[0], B[0], .28), lerp(A[1], B[1], .28) + d * .45], [lerp(A[0], B[0], .72), lerp(A[1], B[1], .72) + d * .45]); } edge.push(at2(M1, U8[8])); const eC = edge.map((_, i) => i).filter((i) => i % 3 === 0), top = [M1[0], ...up.map(([x, y]) => [x, y - .02]), M1[N - 1]], full = [...top, ...edge.slice().reverse()], cT = [0, top.length - 1, ...eC.map((i) => top.length + edge.length - 1 - i)];
        i0 += fillP(curve(full.map(Pf), cT), C.tooth) + (small ? "" : fillP(curve([...up.map(([x, y]) => [x, y - .02]), ...up.slice().reverse().map(([x, y]) => [x, y + .012])].map(Pf), [0, N - 1, N, 2 * N - 1]), mix(C.tooth, C.s, .25), .7) + line(curve(edge.map(Pf), eC, false), li * .42, mix(soft, INK, .22)));
        if (!small) for (const u of U8.slice(1, -1)) { if (!u && (who === "young" || who === "old")) continue; const A = at2(up, u), B = at2(M1, u); i0 += brush([Pf(L2(A, B, .1)), Pf(L2(A, B, .6)), Pf(L2(A, B, .95))], [.3, .5, 1].map((v) => v * li * .5), soft, .85); }
        const A = at2(up, 0), B = at2(M1, 0), gp = who === "young" || who === "old", gw = sm(.03, .1, Math.abs(at2(M1, 1)[0] - at2(M1, -1)[0]) - .1) * (.35 + .65 * Math.max(X.grin, sm(.3, .8, X.lau))); if (gp) i0 += fillP(curve([[A[0] - .0055 * gw, A[1] - .01], [A[0] + .0055 * gw, A[1] - .01], [B[0] + .0085 * gw, B[1] + .004], [B[0] - .0085 * gw, B[1] + .004]].map(Pf), true), C.mouth);   // HIS GAP
        const u0 = lerp(.63, .2, prof); spark = Pf(L2(at2(up, u0), at2(M1, u0), .42));
      }
    }
    s += clipTo(D, i0) + line(D, li * (1.2 + .3 * X.grin)); if (X.grin > .1 && !small) for (const e of [up[0], up[N - 1]]) { const g = e[0] < cx ? -1 : 1; if (g > 0 && a > 45) continue; s += brush([[e[0] - g * .004, e[1] - .014], [e[0] + g * .01, e[1] - .002], [e[0] + g * .004, e[1] + .016]].map(Pf), [.1, 1.4, .1].map((v) => v * li * X.grin), INK); }
  } else {
    const pr = X.press; s += lips(up, up, lwU * (1 - .92 * pr)) + brush(up.map(Pf), up.map((_, i) => { const u = Math.abs(i / mid - 1); return (.95 - .75 * u ** 4) * .0135 * k * (1 + .35 * pr); }), mix(INK, C.lip, .14));
    if (!small && pr > .1) { const PQ = (u, d) => Pf([cx + u * W(u), y0 + bow * (1 - 2 * u * u) + d]);   // the lips are gone behind the teeth: the skin is drawn in from above and below, short tense folds all round
      s += fillP(curve([PQ(-.95, -.008), PQ(-.5, -.036), PQ(0, -.04), PQ(.5, -.036), PQ(.95, -.008), PQ(.5, -.006), PQ(0, -.005), PQ(-.5, -.006)], [0, 4]), C.s, .55 * pr) + fillP(curve([PQ(-.95, .008), PQ(-.5, .034), PQ(0, .042), PQ(.5, .034), PQ(.95, .008), PQ(.5, .006), PQ(0, .005), PQ(-.5, .006)], [0, 4]), C.s, .55 * pr) + [-.45, 0, .45].map((u) => brush([PQ(u, -.014), PQ(u * 1.02, -.026), PQ(u * 1.05, -.037)], [.2, .7, .1].map((v) => v * li * pr), C.line, .42) + brush([PQ(u * .8, .014), PQ(u * .82, .026), PQ(u * .85, .037)], [.2, .7, .1].map((v) => v * li * pr), C.line, .42)).join("");
      for (const e of [up[0], up[N - 1]]) { const g = e[0] < cx ? -1 : 1; if (g > 0 && a > 45) continue; s += brush([[e[0] + g * .006, e[1] - .03], [e[0] + g * .022, e[1]], [e[0] + g * .006, e[1] + .032]].map(Pf), [.1, 1.2, .1].map((v) => v * li * pr), C.line); } s += brush([PQ(-.4, .1), PQ(0, .084), PQ(.4, .1)], [.1, 1.1, .1].map((v) => v * li * pr), C.line, .8); }
    if (!lwU && !small && pr < .6) s += brush([[-.36, .046], [0, .054], [.36, .046]].map(([u, d]) => Pf([cx + u * W(u), y0 + d])), [.1, 1, .1].map((v) => v * .0095 * k), mix(C.s, C.line, .4), .9 * (1 - pr));
  }
  return { svg: s, cN, cF, uN: up[0], uF: up[N - 1], spark };
}
// ---------- the two burns: short clear dark straight bars from the corners of her mouth outwards and a little up, never touching the lips; faint when she is old
function burns([cx, cy, wn, wf], X, mt, q, burn, ember) {
  if (burn < .02 && ember < .02) return ""; const { Pf, k, C, a, who } = q, old = who === "rosaOld", len = [keyed([.13, .128, .112, .05, .05], a), keyed([.13, .05, 0, 0, 0], a)]; let s = "";
  [[mt.uN, -1, len[0]], [mt.uF, 1, len[1]]].forEach(([p, g, l]) => { if (l < .02) return; const x0 = p[0] + g * .02, y = p[1] - .006, A = [x0, y], B = [x0 + g * l, y - .036 * l / .13], w = old ? .024 : .035, bar = (W, u0, u1, r = .3) => { const q0 = Pf(L2(A, B, u0)), q1 = Pf(L2(A, B, u1)), dx = q1[0] - q0[0], dy = q1[1] - q0[1], m = Math.hypot(dx, dy) || 1, h = W * k / 2, U = [dx / m, dy / m], V = [-U[1], U[0]], z = h * r, pt = (o0, e, n) => `${R1(o0[0] + U[0] * e + V[0] * n)} ${R1(o0[1] + U[1] * e + V[1] * n)}`; return `M${pt(q0, z, h)}L${pt(q1, -z, h)}Q${pt(q1, 0, h)} ${pt(q1, 0, h - z)}L${pt(q1, 0, z - h)}Q${pt(q1, 0, -h)} ${pt(q1, -z, -h)}L${pt(q0, z, -h)}Q${pt(q0, 0, -h)} ${pt(q0, 0, z - h)}L${pt(q0, 0, h - z)}Q${pt(q0, 0, h)} ${pt(q0, z, h)}Z`; };
    if (ember > .02) s += fillP(bar(w * 2.5, -.16, 1.16, .9), E.ember, .3 * ember); else if (!old) s += fillP(bar(w * 1.55, -.06, 1.06, .7), mix(C.blush, C.s, .4), .5 * burn);
    const op = Math.max(burn * (old ? .7 : 1), ember); s += fillP(bar(w, 0, 1), mix(old ? mix(C.s, E.burn, .5) : mix(E.burnD, "#5a2a1c", .5), E.flameD, .55 * ember), op) + (old || ember > .5 ? "" : fillP(bar(w * .42, .1, .9), mix(E.burnD, "#7a3c28", .6), .8 * op));
    if (ember > .02) s += fillP(bar(w * .68, .05, .95), E.flame, ember) + fillP(bar(w * .3, .13, .87), E.core, .95 * ember); });
  return s;
}

// ================================ HAIR ================================
// a place on the skull: lon 0 = over the nose, + = towards HIS LEFT (screen right when he faces us), lat 90 = crown, r 1 = on the skin
const onSkull = (lon, lat, r = 1) => { const c = Math.cos(lat * D2R) * r; return [.345 * c * Math.sin(lon * D2R), -.03 - .47 * r * Math.sin(lat * D2R), -.03 + .42 * c * Math.cos(lon * D2R)]; };
const LW = [.55, 1, 1.05, .8, .45, .06];
// one lock: L = [[lon, lat, r] ...], w = half width hh. -> { d, z, hi } silhouettes and one light stroke
function lockOf(T, L, w, o = {}) {
  const n = o.n ?? 6, A = Array.from({ length: n }, (_, i) => { const u = i / (n - 1), q = along(L, u), p = o.xyz ? [q[0], q[1], q[2] > .15 ? .15 + (q[2] - .15) * (1 - (o.pull ?? .2) * sm(38, 82, T.a)) : q[2]] : onSkull(q[0], q[1], q[2]), sw = T.sway * u * u * (o.sway ?? 2.2) * Math.max(0, .6 - p[1]); return T.P3(p[0] + sw * T.cy, p[1], p[2] + sw * T.sy); }), z = A.slice(1, n - 1).reduce((m, p) => m + p[2], 0) / (n - 2), W0 = o.ws ?? LW, W = Array.from({ length: n }, (_, i) => { const x = i / (n - 1) * 5, j = Math.min(4, Math.floor(x)); return lerp(W0[j], W0[j + 1], x - j) * w * 2 * T.k; });
  const side = o.hi ?? .28, H = A.slice(1, 5).map((p, i) => { const j = i + 1, a0 = A[j - 1], b0 = A[Math.min(n - 1, j + 1)], l = Math.hypot(b0[0] - a0[0], b0[1] - a0[1]) || 1; return [p[0] - (b0[1] - a0[1]) / l * W[j] * side * -T.lt, p[1] + (b0[0] - a0[0]) / l * W[j] * side * -T.lt]; });
  return { d: brushD(A.map((p) => [p[0], p[1]]), W), z, H, A };
}
// the visible half of a shell of hair: from the hem (a function of lon) up over the crown
function shell(T, h) {
  const { cy, sy, P3, k } = T, tR = Math.atan2(h.rx * cy, h.rz * sy) / D2R, wrap = (th) => ((th + 540) % 360) - 180, hem = (th) => { const f = h.asym ? wrap(th) : Math.abs(wrap(th)), H = h.hem; let i = 0; while (i < H.length - 2 && f > H[i + 1][0]) i++; const [x0, y0] = H[i], [x1, y1] = H[i + 1], u = clamp((f - x0) / (x1 - x0)); return lerp(y0, y1, u * u * (3 - 2 * u)); };
  const at3 = (th, y, out = 0) => { const c = (y < h.yc ? Math.sqrt(Math.max(0, 1 - ((h.yc - y) / h.ry) ** 2)) : 1 - (h.in ?? .16) * ((y - h.yc) / .4) ** 2) + out, q = th * D2R, sw = y > 0 ? T.sway * (y / .25) : 0; return P3(h.rx * c * Math.sin(q) + sw * cy, y, h.zc + h.rz * c * Math.cos(q) + sw * sy); };
  const up = h.yc - h.ry, side = (th) => { const y1 = hem(th); return Array.from({ length: 7 }, (_, i) => at3(th, lerp(y1, up, Math.sin(i / 7 * Math.PI / 2)))); }, half = (back) => {
    const A0 = back ? tR : tR - 180, B0_ = A0 + 180, R = side(B0_), Lf = side(A0).reverse(), n = h.n, st = 360 / (n * 2), hl = [], cor = [], j0 = Math.floor(A0 / st) + 1, j1 = Math.ceil(B0_ / st) - 1;
    for (let j = j0; j <= j1; j++) { const th = j * st, od = ((j % 2) + 2) % 2, e = Math.min(1, Math.min(th - A0, B0_ - th) / st), v = hash(Math.abs(((j % (2 * n)) + 2 * n) % (2 * n)) * 3.7) - .5; hl.push(at3(th + (od ? 5 * v : 0) * e, hem(th) + e * (od ? h.tip * (1 + v) : -h.tip * .6), od ? .012 : 0)); if (od && h.tip > .012) cor.push(hl.length - 1); }
    return { d: cv([...hl, ...R, at3(0, up), ...Lf], cor.concat([hl.length, hl.length + R.length + Lf.length])), hl, R, Lf }; };
  void k; return { front: half(false), back: half(true), hem, at3, up, tR };
}
// black or white hair as ONE inked mass with a hard shadow side and a few light strokes
function mass(T, ds, his = [], o = {}) {
  const D = ds.filter(Boolean).join(""); if (!D) return ""; const { C, k, lt, lw } = T, id = uid("m"), f = o.f ?? C.hair, sh = o.s ?? C.hairS;
  return `<defs><path id="${id}" d="${D}"/></defs><use href="#${id}" fill="${INK}" stroke="${INK}" stroke-width="${R1(lw * (o.w ?? 1.5))}" stroke-linejoin="round"/><clipPath id="${id}c"><use href="#${id}"/></clipPath><g clip-path="url(#${id}c)"><use href="#${id}" fill="${sh}"/><use href="#${id}" x="${R1((o.off ?? .045) * k * lt)}" y="${R1(-(o.off ?? .045) * .8 * k)}" fill="${f}"/>${o.ins ?? ""}${his.map(([L, w, c, op]) => brush(L, L.map((_, i) => (i === 0 || i === L.length - 1 ? .12 : 1) * w * k), c ?? C.hairL, op ?? .9)).join("")}${T.rim && T.rimClip ? edgeLight(id, T.rim, T.rimClip, -.024 * k * T.rimSide, .008 * k) : ""}</g>`;
}
// his hair, big soft waves in true 3-D [X his left, Y down, Z to the front]: parted on his right, the long side falls over the forehead. [points, half width, light strokes 0 | 1 | 2]
const mir = (L) => L.map(([x, y, z]) => [-x, y, z]);
const YOUNG_LOCKS = [
  [[[-.1, -.46, .2], [.01, -.43, .36], [.085, -.36, .41], [.09, -.27, .42], [.155, -.185, .4]], .066, 2], [[[-.06, -.48, .12], [.13, -.46, .3], [.235, -.37, .34], [.245, -.25, .32], [.33, -.165, .27]], .078, 2], [[[-.04, -.49, .02], [.18, -.48, .14], [.33, -.37, .16], [.345, -.25, .12], [.375, -.17, .1], [.47, -.18, .1]], .078, 1],
  [[[-.08, -.46, .2], [-.19, -.43, .3], [-.25, -.35, .3], [-.24, -.25, .3], [-.305, -.165, .26]], .07, 1], [[[-.09, -.44, .24], [-.14, -.4, .37], [-.16, -.35, .39], [-.125, -.29, .41]], .036, 0], [[[-.04, -.49, .02], [-.21, -.47, .12], [-.33, -.35, .12], [-.345, -.22, .08], [-.365, -.13, .06], [-.455, -.12, .06]], .076, 1],
  [[[-.16, -.45, .04], [.0, -.52, .1], [.15, -.53, .1], [.25, -.485, .1], [.33, -.48, .1]], .055, 0], [[[.0, -.45, .0], [-.12, -.51, .05], [-.19, -.5, .05], [-.26, -.47, .05]], .05, 0],
  [[[.2, -.42, -.1], [.36, -.26, -.05], [.365, -.1, -.03], [.33, .02, .0]], .055, 0], [mir([[.2, -.42, -.1], [.36, -.26, -.05], [.365, -.1, -.03], [.33, .02, .0]]), .055, 0],
  [[[.28, -.05, -.18], [.33, .1, -.14], [.315, .21, -.1], [.32, .29, -.06], [.4, .335, -.04]], .054, 0], [mir([[.28, -.05, -.18], [.33, .1, -.14], [.315, .21, -.1], [.32, .29, -.06], [.4, .335, -.04]]), .054, 0],
  [[[.05, -.48, -.08], [.2, -.37, -.31], [.25, -.1, -.37], [.21, .1, -.35], [.25, .22, -.33]], .1, 1], [mir([[.05, -.48, -.08], [.2, -.37, -.31], [.25, -.1, -.37], [.21, .1, -.35], [.25, .22, -.33]]), .1, 1], [[[.0, -.48, -.1], [.0, -.34, -.38], [.03, -.04, -.42], [-.02, .18, -.4], [.03, .3, -.4]], .11, 1],
  [[[.2, .1, -.3], [.21, .24, -.29], [.17, .34, -.26], [.23, .42, -.27]], .07, 0], [mir([[.2, .1, -.3], [.21, .24, -.29], [.17, .34, -.26], [.23, .42, -.27]]), .07, 0], [[[.05, .1, -.4], [.06, .26, -.36], [.0, .36, -.33], [.05, .44, -.35]], .075, 0], [[[-.07, .1, -.4], [-.08, .26, -.36], [-.12, .35, -.32], [-.09, .42, -.33]], .06, 0],
  [[[.12, -.47, -.05], [.28, -.35, -.2], [.32, -.12, -.23], [.29, .06, -.22], [.34, .17, -.22]], .09, 1], [mir([[.12, -.47, -.05], [.28, -.35, -.2], [.32, -.12, -.23], [.29, .06, -.22], [.34, .17, -.22]]), .09, 1],
  [[[.318, -.12, .1], [.325, .0, .11], [.318, .08, .12]], .02, 0], [mir([[.318, -.12, .1], [.325, .0, .11], [.318, .08, .12]]), .02, 0],
];
// a soft curl: a round shape with n small bows round its edge
function scallop([x, y], r, n, ph = 0, sq = 1) { const P = Array.from({ length: n }, (_, i) => { const a = (i / n * 360 + ph) * D2R; return [x + Math.cos(a) * r, y + Math.sin(a) * r * sq]; }), q = R1(r * Math.sin(Math.PI / n) * 1.16); return `M${R1(P[0][0])} ${R1(P[0][1])}` + P.map((_, i) => { const p = P[(i + 1) % n]; return `A${q} ${q} 0 0 1 ${R1(p[0])} ${R1(p[1])}`; }).join("") + "Z"; }
const symc = (H) => H.concat(H.slice(0, -1).reverse().map(([x, y]) => [-x, y])), OLD_CAP = [symc([[.336, -.1], [.324, -.26], [.236, -.42], [.12, -.485], [0, -.5]]), [[.375, -.11], [.366, -.25], [.288, -.41], [.16, -.485], [.02, -.5], [-.18, -.475], [-.35, -.34], [-.41, -.12], [-.39, .1]], [[.383, -.12], [.362, -.26], [.268, -.42], [.13, -.49], [-.02, -.5], [-.22, -.46], [-.39, -.31], [-.45, -.06], [-.41, .16]], [[.41, .05], [.405, -.15], [.31, -.36], [.16, -.47], [0, -.5], [-.2, -.46], [-.37, -.29], [-.43, -.03], [-.4, .15]], symc([[.34, .1], [.335, -.12], [.28, -.33], [.15, -.465], [0, -.5]])];
const HAIR = {
  young(T) {
    const S = shell(T, { rx: .358, rz: .43, zc: -.05, yc: -.1, ry: .42, hem: [[0, -.38], [30, -.36], [50, -.26], [64, -.13], [80, -.05], [100, .02], [130, .16], [180, .24]], n: 12, tip: 0 }), F = [S.front.d], B = [S.back.d], hF = [], n0 = [];
    YOUNG_LOCKS.forEach(([L, w, hi], i) => { const q = lockOf(T, L, w, { xyz: true, ws: [.5, .95, 1.08, .92, .56, .04], sway: 1.2 }), fr = q.z > -.05; (fr ? F : B).push(q.d); if (i < 6) n0.push(q.d); if (hi && fr && !T.small && q.z > .0) { const z = (u) => along(q.H, u), sh = (u0, u1, dx, w) => hF.push([[z(u0), z((u0 * 2 + u1) / 3), z((u0 + u1 * 2) / 3), z(u1)].map(([x, y]) => [x + dx * T.k, y]), w]); sh(.02, .62, 0, .026); if (hi > 1) { sh(.12, .85, .034 * T.lt, .015); sh(.0, .4, -.034 * T.lt, .012); } } });
    return { back: "", mid: mass(T, B), front: mass(T, F, hF), shade: n0.join("") };
  },
  old(T) {
    const { P3, C, k, lw, P, s, cy, sy, a, sk, jaw, frontal, lt } = T, cap = keyed(OLD_CAP, a), hw = .36, cx = cap[4][0], dome = cap.map((p) => P(p, .02)), capD = cv([...dome, P([cap[8][0] * .6, .2], 0), P([cap[0][0] * .6, .2], 0)], [0, 8, 9, 10]);
    const dl = line(curve(dome, [], false), lw), hiS = fillP(curve([[.1, -.44], [.42, -.4], [.66, -.29], [.5, -.34], [.2, -.4]].map(([x, y]) => T.scr(cx + x * hw * 1.3 * lt, y))), C.l, .55), skull = a < 146 ? "" : form(capD, C.f, mix(C.f, C.s, .85), { ...T, w: 0, off: .06, ins: hiS }) + dl;
    // tufts round the sides and the back: small soft white locks, two rows
    const F = [], B = [], hi = []; for (const row of [0, 1]) for (let i = 0; i <= 13; i++) { const lon = lerp(80, 280, i / 13) + (row ? 0 : 6), h = hash(i * 3.1 + row * 7), e = Math.min(1, Math.min(i, 13 - i) / 2 + .55), sg = lon < 180 ? 1 : -1, L = row ? [[lon, 18 * e, 1.02], [lon + sg * 2, 8 * e, 1.08], [lon + sg * 6, -6, 1.1], [lon + sg * 12, -14 - 12 * e * h, 1.12 + .05 * h]] : [[lon, 30 * e, 1.0], [lon + sg * 2, 24 * e, 1.07], [lon + sg * 7, 12, 1.12 + .05 * h], [lon + sg * 16, 4 + 6 * h, 1.18 + .1 * h]], q = lockOf(T, L, .058 + .012 * h, { sway: 1, ws: [.6, 1, 1.05, .95, .7, .22] }); (q.z > -.08 ? F : B).push(q.d); if (i % 2 && q.z > .0 && !T.small) hi.push([q.H, .012, C.hairS, .9]); }
    const wis = T.small ? "" : [[-24, .0, .1], [-6, .02, .13], [10, .01, .15], [26, .0, .11], [-40, .01, .08]].map(([lon, h, l]) => { const A = onSkull(lon, 70, 1), p = [[0, 0, 0], [.02 + l * .25, -.035 - h, 0], [.05 + l * .8, -.05 - h, 0], [.07 + l * 1.3, -.02 - h, 0]].map(([x, y]) => P3(A[0] + x * lt * s + T.sway, A[1] + y, A[2] * .8)); return brush(p, [.012, .014, .011, .004].map((v) => v * k), INK) + brush(p, [.007, .009, .006, .001].map((v) => v * k), C.hairL); }).join("");   // a few long white hairs drawn over the bald crown
    // the short beard and the moustache
    let beard = "", must = ""; if (a < 128) {
      const tab = (Q) => keyed([...Q, Q[2].map(([x, y]) => [x - .03, y]), Q[2].map(([x, y]) => [x - .06, y])], a), O = tab([[[.322, .02], [.332, .17], [.32, .3], [.268, .42], [.15, .515], [0, .545], [-.15, .515], [-.268, .42], [-.32, .3], [-.332, .17], [-.322, .02]], [[.352, .14], [.356, .23], [.352, .33], [.324, .43], [.25, .515], [.14, .55], [.01, .53], [-.1, .46], [-.18, .35], [-.22, .2], [-.21, .02]], [[.374, .2], [.392, .255], [.39, .33], [.384, .42], [.335, .515], [.23, .555], [.11, .53], [.01, .46], [-.065, .375], [-.095, .22], [-.08, .02]]]).map(([x, y]) => [x, y + jaw * sm(.22, .42, y)]);
      const I = tab([[[.298, .0], [.272, .15], [.2, .205], [.1, .2], [0, .2], [-.1, .2], [-.2, .205], [-.272, .15], [-.298, .0]], [[.342, .13], [.338, .165], [.32, .196], [.275, .2], [.225, .2], [.135, .205], [.025, .215], [-.1, .165], [-.178, .0]], [[.36, .18], [.36, .18], [.358, .18], [.352, .182], [.335, .188], [.265, .2], [.16, .218], [.045, .165], [-.045, .0]]]), z = (p) => .1 + .14 * sm(.0, .45, p[1]), Q = (p) => P(p, z(p)), pts = [], cor = [], n = 21;
      for (let j = 0; j <= n; j++) { const u = j / n, A = along(O, u), m = Math.min(j, n - j), v = hash(m * 3.3 + 1), od = j % 2, l = Math.hypot(A[0] - .1 * sy, A[1] - .2) || 1; pts.push(Q([A[0] + (od ? .014 * (.6 + .7 * v) * (A[0] - .1 * Math.abs(sy)) / l : 0), A[1] + (od ? .017 * (.6 + .7 * v) : -.002)])); if (od) cor.push(j); }
      cor.push(n); for (let j = 12; j >= 0; j--) pts.push(Q(along(I, j / 12))); cor.push(n + 1, pts.length - 1); const D = curve(pts, cor); let st = ""; if (!T.small) for (let i = 0; i < 17; i++) { const u = (i + .5) / 17, m = Math.min(i, 16 - i), h = hash(m * 4.7), A = along(I, .05 + .9 * u), B = along(O, .05 + .9 * u), L = [0, .5, 1].map((v) => Q(L2(A, B, lerp(.25 + .3 * h, .62 + .34 * h, v)))); st += brush(L, [.002, .013, .002].map((v) => v * k), i % 3 ? C.hairS : C.hairD, i % 3 ? .8 : .45); }
      beard = form(D, C.hair, C.hairS, { ...T, w: lw * .5, off: .05, ins: st });
      const [mx, my, wn, wf] = keyed(OLD.mouth, a), lift = T.X.mo * .2 * (1 - T.X.lau * .4) + (T.o.talk ?? 0) * .01, one = (g) => { const w0 = g < 0 ? wn : wf, L = [[.0, -.07], [.5, -.066], [1.0, -.03], [1.32, .04]].map(([u, v]) => P([mx + g * u * w0, my + v - lift - T.X.ms * .012 * u], .3 * frontal + .1)), W = [.036, .056, .046, .006].map((v) => v * k * (.3 + .7 * sm(.01, .06, w0))); return { d: brushD(L, W), h: [L.map(([x, y]) => [x, y + .008 * k]), .009, C.hairS] }; }, A = one(-1), B = one(1);
      if (a < 112) must = `<path d="${A.d}${B.d}" fill="${INK}" stroke="${INK}" stroke-width="${R1(lw * .95)}" stroke-linejoin="round"/>${fillP(A.d + B.d, C.hair)}` + (T.small ? "" : [A.h, B.h].map(([L, w, c]) => brush(L, [.1, 1, 1, .1].map((v) => v * w * k), c)).join(""));
    }
    void s; void sk; return { back: "", mid: mass(T, B) + skull, front: wis + mass(T, F, hi), beard: beard || null, must, skull: capD, dome: dl, hiS, earsOver: true };
  },
  rosa(T) { return longHair(T, false); }, rosaOld(T) { return longHair(T, true); },
  girl(T) {
    const { P3, k, small, lt } = T, S = shell(T, { rx: .39, rz: .44, zc: -.05, yc: -.07, ry: .41, hem: [[0, -.385], [10, -.35], [30, -.29], [48, -.2], [60, -.12], [72, -.05], [88, -.0], [105, .1], [180, .22]], n: 9, tip: 0 }), F = [S.front.d], B = [S.back.d], hi = [], shard = (lon, y0, y1, w) => { const L = [0, .33, .66, 1].map((u) => S.at3(lon * lerp(.72, 1, u), lerp(y0, y1, u), .02)); if (Math.min(...L.map((p) => p[2])) > .04) hi.push([L, w]); };
    // big soft waves lie round the head, a parting in the middle, the hairline rolls in small bows down to the temples
    [[20, 74, .1], [-20, 74, .1], [58, 58, .115], [-58, 58, .115], [110, 62, .11], [-110, 62, .11], [180, 60, .12], [92, 38, .11], [-92, 38, .11], [128, 36, .115], [-128, 36, .115], [160, 34, .115], [-160, 34, .115], [96, 16, .095], [-96, 16, .095], [110, 10, .11], [-110, 10, .11], [140, 8, .11], [-140, 8, .11], [172, 8, .11], [98, -6, .085], [-98, -6, .085], [122, -14, .09], [-122, -14, .09], [150, -16, .09], [-150, -16, .09], [180, -16, .09]].forEach(([lo, la, r], i) => { const c = onSkull(lo, la, 1.0), p = P3(c[0] * 1.1, c[1] + .03, c[2]); (p[2] > -.07 ? F : B).push(scallop(p, r * k, 6, 51 * hash(i * 2.7))); });
    for (const lon of [-64, -54, -43, -32, -21, 21, 32, 43, 54, 64]) { const p = S.at3(lon, S.hem(lon) - .028, .008); if (p[2] > .02) F.push(scallop(p, .046 * k, 5, lon)); }
    if (!small) for (const [lon, y0, y1, w] of [[40, -.42, -.27, .022], [48, -.41, -.3, .014], [30, -.44, -.34, .013], [-40, -.42, -.27, .022], [-48, -.41, -.3, .014], [-30, -.44, -.34, .013], [100, -.4, -.2, .02], [-100, -.4, -.2, .02], [140, -.4, -.15, .02], [-140, -.4, -.15, .02], [180, -.4, -.2, .02]]) shard(lon, y0, y1, w);
    if (!small) { const L = [-.475, -.45, -.42, -.39].map((y) => S.at3(0, y, .01)); if (L[1][2] > .05) hi.push([L, .009, INK, .9]); }   // the parting
    const cu = lockOf(T, [[-.005, -.42, .4], [-.03, -.355, .42], [.012, -.325, .43], [.045, -.285, .43], [.012, -.25, .43], [.035, -.215, .43], [.066, -.215, .43], [.066, -.175, .43]], .0115, { xyz: true, ws: [1.5, 1.2, 1, .9, .75, .15], n: 14 }); if (cu.z > .05) F.push(cu.d);   // the one curl on her forehead
    const puff = [1, -1].map((g) => { const j = Math.sin(T.t * 2.1 + g + T.seed) * .006, c = [g * .45 + T.sway * T.cy * 1.5, .315 + j, -.1 + T.sway * T.sy], p = P3(...c), h = []; if (!small) for (const [x, y, r] of [[-.06, -.07, .06], [.05, -.03, .055], [-.03, .05, .055], [.08, .07, .045], [-.1, .02, .045]]) h.push([[[-.8, .15], [-.35, -.6], [.35, -.7], [.75, -.1]].map(([u, v]) => [p[0] + (x - u * r * lt) * k, p[1] + (y + v * r) * k]), .009, T.C.hairL, .85]); const ds = [scallop(p, .178 * k, 10, 13 * g)], tie = P3(g * .33, .2, -.08); return { z: p[2], svg: mass(T, [brushD([tie, L2(tie, p, .5), p], [.07, .12, .16].map((v) => v * k)), ...ds], h) }; });
    const pb = puff.filter((p) => p.z < -.02).map((p) => p.svg).join(""), pf = puff.filter((p) => p.z >= -.02).map((p) => p.svg).join("");
    return { back: "", mid: pb + mass(T, B), front: mass(T, F, hi) + pf, shade: F[0] };
  },
};
// Rosa's waves [X her left, Y down, Z to the front]: free on her right, drawn over to the ribbon on her left
const ROSA_LOCKS = [
  [[[-.16, -.42, .14], [-.33, -.27, .08], [-.365, -.06, .02], [-.33, .12, .0], [-.39, .3, .0], [-.34, .46, .04], [-.39, .6, .08], [-.33, .7, .1]], .074, 1], [[[-.2, -.42, -.05], [-.395, -.18, -.1], [-.43, .04, -.13], [-.38, .22, -.15], [-.45, .4, -.14], [-.39, .56, -.12], [-.45, .68, -.1], [-.52, .7, -.1]], .076, 1], [[[-.1, -.1, -.4], [-.34, .2, -.3], [-.29, .38, -.26], [-.35, .54, -.22], [-.27, .68, -.2], [-.33, .8, -.2]], .085, 0], [[[-.24, .1, -.1], [-.31, .28, -.06], [-.25, .44, -.02], [-.3, .58, .02], [-.23, .7, .04]], .068, 0],
  [[[.16, -.42, .14], [.33, -.27, .08], [.365, -.06, .02], [.33, .12, .0], [.4, .28, .02], [.35, .44, .06], [.29, .58, .12]], .074, 1], [[[.2, -.42, -.05], [.395, -.18, -.1], [.43, .04, -.13], [.385, .22, -.1], [.43, .4, .0], [.32, .58, .1]], .076, 1], [[[.1, -.1, -.4], [.3, .2, -.32], [.34, .42, -.2], [.3, .58, .0]], .09, 0], [[[.0, -.2, -.45], [-.05, .15, -.44], [.04, .38, -.36], [-.04, .58, -.3], [.05, .74, -.28]], .1, 1], [[[.05, -.1, -.42], [.18, .18, -.4], [.12, .4, -.34], [.2, .6, -.26]], .09, 1], [[[-.05, -.1, -.42], [-.19, .18, -.4], [-.13, .42, -.34], [-.2, .62, -.28], [-.13, .76, -.27]], .09, 1],
  [[[-.03, -.485, .24], [-.15, -.435, .35], [-.25, -.31, .33], [-.285, -.17, .28], [-.27, -.04, .25], [-.315, .06, .22]], .04, 0], [[[.03, -.485, .24], [.15, -.435, .35], [.25, -.31, .33], [.285, -.17, .28], [.27, -.04, .25], [.315, .06, .22]], .04, 0],
  [[[-.12, -.42, .37], [-.205, -.32, .37], [-.232, -.22, .36], [-.215, -.13, .36], [-.245, -.07, .35]], .012, 0], [[[.12, -.42, .37], [.205, -.32, .37], [.232, -.22, .36], [.22, -.15, .36], [.25, -.1, .35]], .012, 0],
];
// ---------- Rosa: a middle part, heavy waves, all of it gathered over HER LEFT shoulder in the yellow ribbon; old: smooth silver, a braid with the same ribbon at its end
function longHair(T, old) {
  const { P3, k, C, lw, li, lt, small, t, seed, by, at, cy, sy } = T, c = Math.cos(by), s = Math.sin(by), PB = ([X, Y, Z], sw = 0) => { const x = X * c + Z * s + sw, z = -X * s + Z * c, r = T.roll * D2R; void r; return [T.o.x + (x + (Y - .4) * 0) * k, T.o.y + (Y + .12 * Math.sin(T.pitch * D2R) * 0) * k, z]; };   // hangs from the body, not from the head
  const S = shell(T, old ? { rx: .385, rz: .45, zc: -.04, yc: -.09, ry: .435, hem: [[0, -.425], [10, -.385], [26, -.32], [42, -.235], [56, -.13], [68, -.03], [80, .03], [94, .04], [122, .2], [180, .3]], n: 9, tip: 0 } : { rx: .4, rz: .465, zc: -.04, yc: -.1, ry: .455, hem: [[0, -.44], [10, -.4], [26, -.34], [44, -.24], [58, -.12], [72, -.03], [90, .02], [118, .26], [180, .4]], n: 9, tip: 0 });
  const F = [S.front.d], B = [S.back.d], hi = [], wave = (y, p) => .018 * Math.sin(y * 15 + p);
  // the mass that falls behind the ears and the neck
  const R = old ? [[-.1, .39, .42, -.05], [.08, .405, .4, -.07], [.22, .38, .34, -.12], [.36, .25, .2, -.17], [.46, .1, .08, -.16], [.5, .03, .03, -.14]] : [[-.12, .38, .44, -.05], [.06, .4, .42, -.07], [.2, .39, .34, -.13], [.34, .34, .26, -.18], [.46, .24, .18, -.2], [.55, .12, .1, -.18]], Lx = [], Rx = [];
  for (let i = 0; i <= 8; i++) { const [y, rx, rz, cz] = along(R, i / 8), h = (fw) => Math.sqrt((rx * cy) ** 2 + (Math.min(rz, fw ? .22 - cz * .5 : 9) * sy) ** 2), m = cz * sy + T.sway * Math.max(0, y) * 2, w = old ? 0 : 1; Lx.push(T.scr(m - h(sy < 0) - w * wave(y, 1), y - T.sp * .15)); Rx.push(T.scr(m + h(sy > 0) + w * wave(y, 3.4), y - T.sp * .15)); }   // never in front of the face in profile
  const massD = cv([...Lx, ...Rx.reverse()], [0, 17]), back = T.a > 112, strands = []; if (!small) for (let i = 0; i < (back ? 7 : 5); i++) { const u = (i + .6) / (back ? 7 : 5), L = [2, 4, 6, 8].map((j) => L2(Lx[j], Rx[8 - j], u)); strands.push([L, old ? .01 : .015, old ? C.hairS : C.hairL, .85]); }
  // the part and the streams of hair on the crown
  if (!small) for (const lon of old ? [-70, -48, -26, 26, 48, 70, 110, -110, 150, -150] : [-52, 46, 100, -112, 150]) { const L = [.12, .4, .7, .94].map((u) => S.at3(lon * lerp(.35, 1, u), lerp(S.up + .03, S.hem(lon) - .015, u), .004)); if (Math.min(...L.map((p) => p[2])) > .02) hi.push([L, old ? .009 : .02, old ? C.hairS : C.hairL, .9]); }
  const pt = [.0, .5, 1].map((u) => S.at3(0, lerp(S.up + .02, -.36, u), .004)); if (pt[1][2] > .05) hi.push([pt, .012, old ? C.hairS : mix(C.hairS, INK, .5), 1]);
  if (!old) ROSA_LOCKS.forEach(([L, w, h]) => { const q = lockOf(T, L, w, { xyz: true, ws: [.7, 1, .95, .95, .62, .06], sway: 1.4, pull: .75, n: L.length > 6 ? 9 : 7 }); (q.z > .0 ? F : B).push(q.d); if (h && !small && q.z > -.12) (q.z > 0 ? hi : strands).push([[.18, .32, .46, .6].map((u) => along(q.H, u)), .021], [[.3, .42, .54, .68].map((u) => along(q.H, u)).map(([x, y]) => [x - .028 * k * lt, y]), .011]); });
  else if (!small) for (const [L, w] of [[[[30, 40, 1.04], [48, 26, 1.1], [60, 10, 1.1], [68, -2, 1.1]], .012]]) { const q = lockOf(T, L, w); if (q.z > .05) F.push(q.d); }
  // the gathered hair in front of the shoulder
  let tail = "", tailB = ""; if (T.o.tail !== false) {
    const sw = (u) => (.02 * Math.sin(t * 1.35 + seed) + T.wind * (.16 + .03 * Math.sin(t * 8)) + T.sway) * u * u; let art = "", z = 0;
    const roll = clamp(T.roll, -30, 30) * D2R, off = (T.scr(0, .4)[0] - T.o.x) / k, ox = off * .5;   // the head tips: the root goes half the way with it
    if (!old) {
      const Ga = PB([.27 + ox * c, .62, .14]), A = [[.12, .4, -.14], [.24, .5, -.02], [.27, .62, .14]].map((p, i) => { const q = PB(p); return [q[0] + ox * k * (1 - i * .4), q[1]]; }); Ga[0] = A[2][0]; tailB = mass(T, [brushD([...A, [A[2][0], A[2][1] + .04 * k]], [.3, .28, .17, .13].map((v) => v * k))]);
      const Tl = [[.27, .6, .14], [.29, .76, .2], [.3, .94, .25], [.27, 1.1, .28], [.3, 1.26, .28]].map((p, i) => { const q = PB(p, sw(i / 4)); return [q[0] + ox * k * .3 * (1 - i / 4), q[1], q[2]]; }), W = [.12, .27, .29, .2, .02], n = Tl.length; z = Tl[2][2]; const Q2 = Tl.map(([x, y], i) => [x + .05 * k * (i > 2 ? 1 : 0), y - .02 * k * i]), hs = [-.28, .02, .3].map((v) => [Tl.map(([x, y], i) => [x + v * W[i] * k + .012 * k * Math.sin(i * 2 + v * 9), y]).slice(0, 4), .016, C.hairL, .9]);
      art = mass(T, [brushD(Tl, W.map((v) => v * k)), brushD(Q2.slice(1), [.2, .2, .12, .02].map((v) => v * k))], small ? [] : hs); void n; art += ribbon(T, [Tl[0][0], Tl[0][1] + .02 * k], .84, sw(1)); at.ribbon = Tl[0].slice(0, 2);
    } else {
      const A = [[.05, .3, -.2], [.2, .46, -.1], [.27, .6, .08]].map((p, i) => { const q = PB(p); return [q[0] + ox * k * (1 - i * .4), q[1]]; }); tailB = mass(T, [brushD(A, [.2, .17, .13].map((v) => v * k))]);
      const n = 8, Tl = Array.from({ length: n + 1 }, (_, i) => { const u = i / n, q = PB(along([[.26, .56, .08], [.29, .78, .2], [.29, 1.02, .27], [.27, 1.24, .29]], u), sw(u)); return [q[0] + ox * k * .3 * (1 - u), q[1], q[2]]; }); z = Tl[4][2]; const ds = [], hs = []; for (let i = 0; i < n; i++) for (const g of i % 2 ? [1, -1] : [-1, 1]) { const p = Tl[i], q = Tl[i + 1], w = lerp(.115, .075, i / n) * k, dy = (q[1] - p[1]), x = lerp(p[0], q[0], .5), y = lerp(p[1], q[1], .5); const d = curve([[x + g * w * .1, y + dy * .75], [x + g * w * .85, y + dy * .15], [x + g * w * .98, y - dy * .45], [x + g * w * .4, y - dy * .7], [x - g * w * .2, y - dy * .1]], [0]); ds.push(d); if (!small) hs.push([[[x + g * w * .15, y + dy * .4], [x + g * w * .6, y + dy * .0], [x + g * w * .66, y - dy * .35]], .009]); }
      art = ds.map((d, i) => form(d, C.hair, C.hairS, { ...T, w: lw * .45, off: .025, ins: hs[i] ? brush(hs[i][0], [.1, 1, .1].map((v) => v * hs[i][1] * k), i % 2 ? C.hairL : C.hairD, .8) : "" })).join("");
      const e = Tl[n]; art += mass(T, [brushD([[e[0], e[1]], [e[0] + .012 * k, e[1] + .08 * k], [e[0] + sw(1.2) * k * .2, e[1] + .17 * k]], [.09, .12, .01].map((v) => v * k))], small ? [] : [[[[e[0], e[1] + .02 * k], [e[0] + .008 * k, e[1] + .07 * k], [e[0], e[1] + .13 * k]], .012, C.hairS]]) + ribbon(T, [e[0], e[1] + .015 * k], .72, sw(1)); at.ribbon = [e[0], e[1]];
    }
    void roll; if (z < -.1) { tailB = art + tailB; art = ""; } tail = art;
  }
  void li; const m = mass(T, [massD, ...(old ? [] : [])], strands); if (back) return { back: tailB, mid: "", front: mass(T, [...B, ...F]) + mass(T, [massD, ...F], [...strands, ...hi]), tail };
  let fly = ""; if (old && !small) for (const [L, w] of [[[[.2, -.34, .33], [.265, -.24, .34], [.262, -.12, .33], [.285, -.02, .31]], .0095], [[[-.2, -.34, .33], [-.255, -.25, .34], [-.25, -.15, .33], [-.225, -.08, .33]], .0095], [[[-.24, -.3, .31], [-.292, -.2, .3], [-.29, -.08, .28], [-.31, .03, .27]], .008], [[[.02, -.5, .1], [.08, -.55, .1], [.16, -.54, .1], [.21, -.5, .1]], .006], [[[-.04, -.5, .1], [-.12, -.55, .1], [-.2, -.525, .08], [-.24, -.48, .08]], .006]]) { const A = L.map(([x, y, z]) => P3(x + T.sway * .5, y, z)); if (A[1][2] < .08) continue; const W = (v) => [.6, 1, .8, .1].map((q) => q * v * k); fly += brush(A, W(w * 2.1), INK) + brush(A, W(w), C.hair); }   // loose hairs at the temples and over the crown
  return { back: tailB + mass(T, [massD, ...B], strands), mid: "", front: mass(T, F, hi) + fly, shade: S.front.d, tail, _: m && "" };
}
// THE YELLOW RIBBON: a band, one round loop, two ends that hang
export function ribbon(T, [x, y], z = 1, sw = 0) {
  const { k, C, lt } = T, S = k * z, w = Math.max(1.6, .014 * k), q = (u, v) => [x + u * S, y + v * S], f = (P, cor, c = C.rib, cs = C.ribS, off = .02) => form(curve(P.map(([u, v]) => q(u, v)), cor), c, cs, { k, lt, w, off, ins: "" }), d = sw * .8 + .012 * Math.sin((T.t ?? 0) * 2.3);
  return f([[.02, .0], [.07, .08], [.12 + d, .2], [.13 + d, .33], [.19 + d, .31], [.225 + d, .33], [.2 + d, .17], [.12, .03]], [0, 3, 4, 5, 7]) + f([[-.02, .02], [-.02, .1], [.0 + d, .2], [-.02 + d, .3], [.03 + d, .285], [.075 + d, .31], [.075 + d, .18], [.05, .04]], [0, 3, 4, 5, 7], C.ribL, C.rib) + f([[.03, .0], [.1, -.07], [.2, -.075], [.225, -.01], [.16, .035], [.08, .025]], [0]) + f([[-.03, .0], [-.09, -.06], [-.15, -.045], [-.15, .015], [-.09, .035]], [0]) + f([[-.085, -.045], [.0, -.055], [.085, -.045], [.092, .035], [.0, .05], [-.092, .035]], [0, 2, 3, 5], C.rib, C.ribS, .015);
}
// where a point of the face lies on the screen without drawing the head: "mouth" | "eyeN" (near) | "nose" | "ear"
export function faceAt(who, o, part = "mouth") { const G = { young: HE, old: OLD, rosa: ROSA, rosaOld: ROLD, girl: GIRL }[who], yaw = ((((o.yaw ?? 0) + 540) % 360) + 360) % 360 - 180, s = yaw < 0 ? -1 : 1, q = keyed(G[part], Math.abs(yaw)), p = part === "nose" ? q[4] : q, y = p[1] + Math.sin(clamp(o.pitch ?? 0, -30, 30) * D2R) * .85 * .38, x = p[0] * s, r = (o.roll ?? 0) * D2R, c = Math.cos(r), z = Math.sin(r); return [o.x + (x * c - y * z) * o.k, o.y + (x * z + y * c) * o.k]; }
export const youngHead = (o) => head(o, HE);
export const oldHead = (o) => head(o, OLD);
export const rosaHead = (o) => head(o, ROSA);
export const rosaOldHead = (o) => head(o, ROLD);
export const girlHead = (o) => head(o, GIRL);
export const HEADS = { young: youngHead, old: oldHead, rosa: rosaHead, rosaOld: rosaOldHead, girl: girlHead };
