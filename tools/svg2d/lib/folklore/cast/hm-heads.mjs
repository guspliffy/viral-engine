// Hide your teeth: THE FIVE HEADS. youngHead (he, 22), oldHead (he, 82), rosaHead (20), rosaOldHead (80), girlHead (12). K1, 24 Dec 2026.
// ============================== USAGE ==============================
//   import { youngHead, oldHead, rosaHead, rosaOldHead, girlHead, HM_EXPR, blinkAt } from "./folklore/cast/hm-heads.mjs";      per frame first: HM.resetIds(); HM.mood(..)
//   youngHead(o) -> { back, front, at }      draw: back, body, front      (legend-hm-people.mjs does it; use the heads alone only for a face without a body)
//   o.x, o.y, o.k     head centre (px), px per hh (crown to chin, without hair)      o.yaw -180..180, + = faces screen right      o.pitch + = looks down (-26..26)      o.roll + = tips clockwise, any angle      o.bodyYaw: where the body looks (Rosa's tail and braid hang from the BODY)
//   o.expr            a name | { from, to, u } = a blend, ALWAYS for a change | { name, ...fields of B0 }
//                     calm smileClosed laugh fear terror dying pressed eyesShut asleep sad cry kind sees decide breath
//   o.shut 0..1       eyes screwed shut on top of ANY expression (17: expr "pressed", shut 1; 18: shut 1 -> 0)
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

// ---------- the key drawings, hh, origin = head centre, crown -.5, chin .5, at yaw 0, 40, 85, 130, 180. Every point keeps its meaning from view to view ----------
const YAWS = [0, 40, 85, 130, 180];
export const keyed = (T, a) => { let i = 0; while (i < YAWS.length - 2 && a > YAWS[i + 1]) i++; const u = clamp((a - YAWS[i]) / (YAWS[i + 1] - YAWS[i])), G = (p, q) => (Array.isArray(p) ? p.map((v, j) => G(v, q[j])) : lerp(p, q, u)); return G(T[i], T[i + 1] ?? T[i]); };
// skin: 0 top far 1 forehead 2 brow 3 eye 4 cheekbone 5 under the nose 6 upper lip 7 mouth 8 lower lip 9 chin dent 10 chin front 11 chin 12 jaw 13 jaw 14 jaw corner 15 before the ear 16 temple 17 top near
const front = (H) => H.concat([10, 9, 7, 4, 2, 0].map((i) => [-H[i][0], H[i][1]]));
const BACK = [[[.33, -.3], [.38, -.15], [.395, -.03], [.4, .06], [.4, .12], [.395, .18], [.385, .23], [.37, .28], [.35, .32], [.32, .37], [.26, .42], [.19, .42], [.15, .39], [.13, .34], [.12, .27], [.13, .1], [.16, .0], [.25, -.28]],
  [[.28, -.3], [.32, -.15], [.33, -.03], [.33, .06], [.33, .13], [.32, .2], [.31, .24], [.3, .27], [.28, .3], [.26, .33], [.22, .37], [.0, .4], [-.22, .37], [-.26, .33], [-.3, .27], [-.33, .13], [-.32, -.15], [-.28, -.3]]];
const E0 = [[.42, .0, .05, .08, 1], [.42, .0, .03, .08, 1]], N0 = [Array(9).fill([.4, .1]), Array(9).fill([.33, .1])];
const HE = {
  id: "young", skin: [
    front([[.22, -.4], [.318, -.24], [.332, -.1], [.33, .0], [.331, .08], [.318, .17], [.302, .235], [.284, .29], [.26, .34], [.216, .405], [.115, .48], [.0, .5]]),
    [[.29, -.4], [.365, -.25], [.375, -.11], [.361, -.02], [.377, .08], [.362, .17], [.35, .235], [.338, .285], [.325, .335], [.297, .4], [.235, .474], [.135, .503], [.02, .478], [-.085, .415], [-.16, .31], [-.205, .12], [-.19, -.08], [-.04, -.42]],
    [[.27, -.41], [.36, -.26], [.383, -.12], [.35, -.035], [.36, .08], [.372, .18], [.398, .238], [.372, .276], [.385, .316], [.36, .362], [.373, .43], [.29, .502], [.17, .478], [.06, .43], [-.03, .345], [-.07, .16], [-.05, -.06], [.07, -.42]], ...BACK],
  eyeN: [[-.162, -.03, .178, .108, 0], [.05, -.03, .172, .11, 0], [.27, -.028, .108, .106, 1], ...E0], eyeF: [[.162, -.03, .178, .108, 0], [.294, -.033, .118, .106, 0], [.4, -.03, .03, .08, 0], ...E0],
  nose: [[[-.036, -.1], [-.036, .03], [-.076, .128], [-.056, .172], [0, .192], [.056, .172], [.076, .128], [.036, .03], [.036, -.1]], [[.19, -.12], [.215, .02], [.196, .112], [.21, .165], [.288, .198], [.372, .182], [.396, .132], [.336, .015], [.278, -.12]], [[.34, -.12], [.345, .02], [.322, .108], [.336, .16], [.41, .184], [.482, .178], [.512, .134], [.436, .015], [.366, -.095]], ...N0],
  nw: [[0, .0, .5, .95, .7, .95, .5, .0, 0], [0, 0, .5, .9, .85, 1, 1, 1, .5], [0, 0, .4, .8, 1, 1, 1, 1, .8]],
  mouth: [[0, .298, .108, .108], [.252, .298, .102, .07], [.376, .277, .1, .014], [.4, .3, .03, .01], [.33, .3, .02, .01]], ear: [[-.345, .045, 1.05], [-.215, .06, 1.15], [-.045, .055, 1.16], [.14, .06, 1.05], [.34, .05, .9]], earF: [[.345, .045, 1.05], [.36, .05, .5], [.3, .04, .4], [-.3, .05, .5], [-.34, .05, .9]], earR: .108,
  browY: -.128, brow: { o: [-.108, .026], m: [-.018, -.014], i: [.086, .01], w: .05 }, irisR: .042, lash: .021, blushAt: [[-.215, .13, .062], [-.035, .13, .066], [.235, .13, .06]], neck: [[0, .42], [-.01, .42], [-.05, .38], [-.03, .38], [0, .36]], lipW: 0, smile: { mw: 1.72, mo: .115 },
};
const OLD = { ...HE, id: "old", eyeN: [[-.162, -.02, .172, .106, 0], [.05, -.02, .166, .108, 0], [.27, -.018, .104, .104, 1], ...E0], eyeF: [[.162, -.02, .172, .106, 0], [.294, -.023, .114, .104, 0], [.4, -.03, .03, .08, 0], ...E0], irisR: .037, browY: -.12, brow: { o: [-.112, .034], m: [-.02, -.012], i: [.09, .008], w: .046 }, blushAt: [[-.225, .1, .055], [-.045, .1, .058], [.235, .1, .055]], mouth: [[0, .312, .1, .1], [.25, .312, .096, .066], [.374, .29, .092, .014], [.4, .3, .03, .01], [.33, .3, .02, .01]], smile: { mw: 1.55, mo: .1 } };
const ROSA = {
  id: "rosa", skin: [
    front([[.2, -.4], [.29, -.24], [.303, -.1], [.303, .0], [.306, .08], [.294, .165], [.276, .23], [.256, .285], [.228, .338], [.178, .405], [.078, .482], [.0, .5]]),
    [[.27, -.4], [.342, -.25], [.35, -.11], [.337, -.015], [.356, .085], [.341, .17], [.328, .235], [.313, .285], [.297, .335], [.262, .402], [.2, .477], [.122, .502], [.03, .468], [-.07, .395], [-.14, .285], [-.18, .11], [-.17, -.08], [-.03, -.42]],
    [[.25, -.41], [.342, -.26], [.362, -.12], [.334, -.03], [.342, .08], [.35, .175], [.382, .232], [.354, .27], [.37, .308], [.336, .358], [.346, .43], [.266, .502], [.15, .468], [.05, .412], [-.02, .33], [-.055, .15], [-.04, -.06], [.08, -.42]], ...BACK],
  eyeN: [[-.155, -.01, .192, .122, 0], [.052, -.01, .184, .124, 0], [.262, -.008, .113, .12, 1], ...E0], eyeF: [[.155, -.01, .192, .122, 0], [.283, -.014, .126, .12, 0], [.4, -.02, .03, .08, 0], ...E0],
  nose: [[[-.028, -.1], [-.026, .04], [-.056, .118], [-.042, .152], [0, .168], [.042, .152], [.056, .118], [.026, .04], [.028, -.1]], [[.19, -.12], [.215, .03], [.206, .108], [.218, .148], [.278, .168], [.342, .155], [.36, .113], [.316, .02], [.268, -.12]], [[.33, -.12], [.335, .02], [.322, .1], [.336, .143], [.395, .158], [.452, .148], [.472, .11], [.404, .01], [.348, -.09]], ...N0],
  nw: [[0, 0, .3, .8, .55, .8, .3, 0, 0], [0, 0, .3, .75, .75, .95, .95, .9, .4], [0, 0, .3, .7, .9, 1, 1, 1, .8]],
  mouth: [[0, .272, .094, .094], [.245, .272, .09, .062], [.356, .27, .09, .014], [.4, .3, .03, .01], [.33, .3, .02, .01]], ear: [[-.316, .06, .92], [-.195, .07, 1.0], [-.03, .065, 1.02], [.14, .06, .9], [.31, .05, .8]], earF: [[.316, .06, .92], [.34, .05, .5], [.3, .04, .4], [-.3, .05, .5], [-.31, .05, .8]], earR: .098,
  browY: -.142, brow: { o: [-.108, .028], m: [-.02, -.014], i: [.082, .008], w: .031 }, irisR: .054, lash: .026, wing: 1, blushAt: [[-.215, .13, .068], [-.035, .13, .07], [.225, .13, .062]], neck: [[0, .42], [-.01, .42], [-.05, .38], [-.03, .38], [0, .36]], lipW: .024, smile: { mw: 1.62, mo: .098 },
};
const ROLD = { ...ROSA, id: "rosaOld", eyeN: [[-.155, -.002, .176, .108, 0], [.052, -.002, .17, .11, 0], [.262, .0, .105, .106, 1], ...E0], eyeF: [[.155, -.002, .176, .108, 0], [.283, -.006, .116, .106, 0], [.4, -.02, .03, .08, 0], ...E0], irisR: .048, wing: .5, lipW: .012, browY: -.132, brow: { o: [-.106, .034], m: [-.02, -.008], i: [.08, .008], w: .03 }, smile: { mw: 1.55, mo: .1 } };
const GIRL = {
  id: "girl", skin: [
    front([[.22, -.38], [.332, -.21], [.35, -.07], [.356, .03], [.36, .12], [.35, .2], [.334, .262], [.31, .315], [.276, .365], [.214, .425], [.1, .487], [.0, .5]]),
    [[.3, -.38], [.385, -.22], [.396, -.07], [.388, .02], [.413, .11], [.405, .19], [.388, .262], [.37, .315], [.348, .362], [.3, .42], [.225, .482], [.115, .502], [-.0, .478], [-.095, .42], [-.17, .335], [-.225, .17], [-.21, -.05], [-.05, -.4]],
    [[.3, -.39], [.376, -.23], [.39, -.1], [.364, .0], [.382, .11], [.38, .18], [.404, .243], [.378, .285], [.39, .325], [.36, .372], [.362, .43], [.27, .492], [.15, .465], [.05, .415], [-.02, .34], [-.055, .19], [-.045, -.04], [.08, -.4]], ...BACK],
  eyeN: [[-.176, .03, .205, .152, 0], [.044, .03, .197, .154, 0], [.278, .032, .12, .15, 1], ...E0], eyeF: [[.176, .03, .205, .152, 0], [.316, .026, .142, .15, 0], [.42, .04, .03, .1, 0], ...E0],
  nose: [[[-.02, .03], [-.024, .09], [-.05, .142], [-.038, .176], [0, .19], [.038, .176], [.05, .142], [.024, .09], [.02, .03]], [[.21, .02], [.215, .09], [.2, .14], [.212, .176], [.27, .193], [.337, .175], [.35, .134], [.306, .078], [.265, .01]], [[.35, .02], [.35, .09], [.336, .145], [.35, .182], [.4, .192], [.45, .17], [.46, .132], [.42, .078], [.376, .01]], ...N0],
  nw: [[0, 0, .15, .8, .7, .8, .15, 0, 0], [0, 0, .2, .75, .9, 1, .95, .6, 0], [0, 0, .3, .7, 1, 1, 1, 1, .8]],
  mouth: [[0, .305, .1, .1], [.248, .305, .094, .064], [.374, .285, .092, .012], [.4, .3, .03, .01], [.33, .3, .02, .01]], ear: [[-.375, .1, 1.05], [-.245, .115, 1.12], [-.045, .11, 1.1], [.16, .11, 1.05], [.36, .1, .95]], earF: [[.375, .1, 1.05], [.4, .1, .6], [.3, .1, .4], [-.3, .1, .6], [-.36, .1, .95]], earR: .1,
  browY: -.142, brow: { o: [-.106, .026], m: [-.02, -.014], i: [.082, .006], w: .031 }, irisR: .064, lash: .026, wing: .6, blushAt: [[-.235, .185, .07], [-.035, .19, .072], [.24, .185, .064]], neck: [[0, .42], [-.02, .42], [-.06, .38], [-.03, .38], [0, .36]], lipW: .013, smile: { mw: 1.72, mo: .115 },
};

// ---------- expressions. open = upper lid, low = lower lid up, bi bo ba = brow inner / outer / arch up, kn = brows together, mo = mouth open, ms = smile, mw = width, mr = round, my = down, lau = laughing mouth hangs from its upper line, shut = lids closed, hap = in an upward bow,
// sq = screwed up, press = lips rolled in, bl = blush, te = upper teeth, tr = trembles, lx ly = eyes, iris, cheek = cheeks up, sorrow = lines of grief ----------
export const B0 = { open: .94, low: 0, bi: 0, bo: 0, ba: 0, kn: 0, mo: 0, ms: .14, mw: .9, mr: 0, my: 0, lau: 0, shut: 0, hap: 0, sq: 0, press: 0, bl: .5, te: 0, tr: 0, lx: 0, ly: 0, iris: 1, cheek: 0, grin: 0 };
export const HM_EXPR = {
  calm: {}, smileClosed: { open: .86, low: .16, ba: .01, bi: .01, ms: 1, mw: 1.18, bl: .8, cheek: .45 }, laugh: { shut: 1, hap: 1, low: .3, ba: .022, bo: -.004, mo: .19, ms: .8, mw: 1.42, lau: 1, te: 1, bl: 1, cheek: 1 },
  fear: { open: 1.2, low: -.06, bi: .046, bo: -.016, mo: .06, ms: -.35, mw: .82, mr: .3, iris: .86, bl: .15, tr: .5, te: .5, kn: .3 }, terror: { open: 1.42, low: -.18, bi: .058, bo: .006, ba: .014, mo: .16, ms: -.25, mw: .92, mr: .6, iris: .7, bl: .05, te: .8, tr: 1 },
  dying: { open: 1.16, low: .0, bi: .082, bo: -.036, kn: .6, mo: .095, ms: -.45, mw: .95, mr: .35, te: .6, iris: .95, bl: .1, tr: .45 }, pressed: { open: 1.22, low: -.06, bi: .046, bo: -.008, kn: .4, ms: -.2, mw: .98, press: 1, iris: .82, bl: .3, tr: .5 },
  eyesShut: { shut: 1, sq: 1, bi: .022, bo: -.02, kn: 1, ms: -.35, mw: .86, press: .5, bl: .25, tr: .4 }, asleep: { shut: 1, bi: .004, bo: -.006, mo: .018, mr: .6, ms: -.04, mw: .72, bl: .55 }, sad: { open: .78, low: .1, bi: .05, bo: -.026, ms: -.55, mw: .82, ly: .25, bl: .4 },
  cry: { open: .98, low: .22, bi: .062, bo: -.032, kn: .4, ms: -.75, mw: .92, mo: .02, te: .3, bl: .7, tr: .7, iris: .94 }, kind: { open: .84, low: .18, bi: .022, bo: -.008, ms: .72, mw: 1.0, bl: .7, cheek: .25 }, sees: { open: 1.12, low: .06, bi: .05, bo: -.02, ms: -.24, mw: .78, bl: .2, iris: .95 },
  decide: { open: .98, low: .16, bi: -.004, bo: -.008, kn: .7, ms: -.12, mw: .84, press: .35, bl: .45 }, breath: { open: 1.08, low: .02, bi: .036, bo: -.014, mo: .034, mr: .7, ms: -.1, mw: .68, bl: .25, iris: .92, tr: .3 },
};
const OWN = { girl: { laugh: { mo: .165, mw: 1.32 }, terror: { mo: .11, mw: .76, open: 1.24, iris: .8 }, fear: { open: 1.12, mo: .045, mw: .7 }, pressed: { open: 1.12 } }, rosa: { terror: { open: 1.28 }, calm: { ms: .05 } }, old: { asleep: { mo: .03 } }, rosaOld: { laugh: { mo: .175, mw: 1.36 }, smileClosed: { mw: 1.1 } } };
export function expression(e, who) {
  const named = (n) => { if (!HM_EXPR[n]) throw new Error(`hm-heads: no expr "${n}" (have ${Object.keys(HM_EXPR).join(", ")})`); return { ...B0, ...HM_EXPR[n], ...(OWN[who]?.[n] ?? {}) }; }, blend = (a, b, u) => { const o = {}; for (const q in B0) o[q] = lerp(a[q], b[q], clamp(u)); return o; };
  const one = (q) => (q == null ? named("calm") : typeof q === "string" ? named(q) : q.from !== undefined ? blend(one(q.from), one(q.to), q.u ?? 0) : { ...named(q.name ?? "calm"), ...q }); return one(e);
}
const colours = (who, dark) => {
  const c = { young: [M.skinY, M.skinYS, M.skinYL], rosa: [M.skinR, M.skinRS, M.skinRL], girl: [M.skinG, M.skinGS, M.skinGL], old: [M.skinO, M.skinOS, M.skinOL], rosaOld: [M.skinO, M.skinOS, M.skinOL] }[who], g = who === "old" || who === "rosaOld", h = g ? [M.silver, M.silverS, M.silverL] : [M.hair, M.hairS, M.hairL], D = (v, u = 1) => (dark ? mix(v, INK, dark * .82 * u) : v);
  const f = D(c[0]), s = D(c[1]); return { f, s, l: D(c[2]), line: mix(s, INK, .5), hair: D(h[0]), hairS: D(h[1]), hairL: D(h[2], .9), hairD: mix(D(h[1]), INK, .45), white: D(M.white), whiteS: mix(s, D(M.white), .5), tooth: D(M.tooth), iris: mix(c[1], INK, who === "young" || who === "old" ? .18 : .42), lip: mix(D(M.lip), f, g ? .45 : .25), blush: M.blush, tongue: mix(M.lip, M.blush, .6), mouth: mix(M.lip, INK, .78), rib: D(M.rib), ribS: D(M.ribS), ribL: D(M.ribL) };
};

function head(o, G) {
  const who = G.id, k = o.k ?? 200, t = o.t ?? 0, seed = o.seed ?? 1, X = expression(o.expr, who), dark = clamp(o.dark ?? 0), C = colours(who, dark), talk = clamp(o.talk ?? 0), small = k < 110, lt = o.light?.from !== undefined ? 1 : (o.light ?? 1) >= 0 ? 1 : -1, rim = o.rim ?? null, rimSide = o.rimSide ?? -lt, aged = who === "old" || who === "rosaOld";
  const sh0 = clamp(o.shut ?? 0); if (sh0) { X.shut = Math.max(X.shut, sh0); X.sq = Math.max(X.sq, sh0); X.kn = Math.max(X.kn, .9 * sh0); X.bi = lerp(X.bi, .018, sh0 * .7); X.bo = lerp(X.bo, -.02, sh0 * .7); }
  const S = clamp(o.smile ?? 0), Sq = S * S * (3 - 2 * S), wob = (f, p) => Math.sin(t * f + seed * 1.7 + p) * .6 + Math.sin(t * f * 1.63 + p * 2.1) * .4;
  if (S > 0) { const tq = 1 + .1 * wob(31, 0) + .05 * wob(47, 2); X.mo = lerp(X.mo, G.smile.mo * tq, Sq); X.ms = lerp(X.ms, .86 + .06 * wob(27, 1), Sq); X.mw = lerp(X.mw, G.smile.mw * (1 + .012 * wob(29, 3)), sm(.05, 1, S)); X.mr *= 1 - Sq; X.lau = lerp(X.lau, .9, Sq); X.te = lerp(X.te, 1, sm(0, .3, S)); X.grin = Sq; X.press *= 1 - sm(0, .25, S); X.cheek = lerp(X.cheek, .42, Sq); X.kn *= 1 - .85 * Sq; X.bi = lerp(X.bi, .068, Sq); X.bo = lerp(X.bo, -.03, Sq); X.bl = lerp(X.bl, .4, S); }
  const yaw = ((((o.yaw ?? 0) + 540) % 360) + 360) % 360 - 180, s = yaw < 0 ? -1 : 1, a = Math.abs(yaw), pitch = clamp(o.pitch ?? 0, -30, 30), trm = X.tr ? Math.sin(t * 43 + seed) * .3 * X.tr : 0, roll = (o.roll ?? 0) + trm, cr = Math.cos(roll * D2R), sr = Math.sin(roll * D2R), sp = Math.sin(pitch * D2R) * .85, frontal = Math.max(0, Math.cos(a * D2R)), cy = Math.cos(yaw * D2R), sy = Math.sin(yaw * D2R);
  const scr = (x, y) => [o.x + (x * cr - y * sr) * k, o.y + (x * sr + y * cr) * k], wide = who === "young" ? 1 + .075 * frontal * frontal : 1, P = ([x, y], z = 0) => scr(x * s * wide, y + sp * z), P3 = (Xx, Y, Z) => { const x = Xx * cy + Z * sy, z = -Xx * sy + Z * cy, p = scr(x * wide, Y + sp * z); p.push(z); return p; };
  const zf = (x, y) => .38 * Math.sqrt(Math.max(.05, 1 - (y / .75) ** 2)) * (.35 + .65 * frontal) + .04, Pf = (p) => P(p, zf(p[0], p[1])), K = (q) => keyed(G[q], a), lw = Math.max(2.6, .0225 * k), li = Math.max(1.4, .0125 * k), at = {};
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
    let ins = H.shade ? `<g transform="translate(${R1(-.02 * k * lt)} ${R1(.045 * k)})">${fillP(H.shade, C.s, .75)}</g>` : "";
    for (const [b, w] of [[-1, 1], [1, 1 - sm(20, 55, a)]]) { if (a > 112 || w < .05) continue; const [bx, by, br] = b < 0 ? keyed([...G.blushAt, [.38, .1, .06], [.38, .1, .05]], a) : keyed([[-G.blushAt[0][0], G.blushAt[0][1], G.blushAt[0][2]], [.4, G.blushAt[1][1], .05], [.5, .1, .03], [.5, .1, .02], [.5, .1, .02]], a), [px, py] = Pf([bx, by - .02 * X.cheek]); ins += oval(px, py, br * k * (b > 0 ? .5 + .5 * frontal : 1), br * .72 * k, C.blush, X.bl * w * .5 * (1 - dark)); }
    if (!small && a < 112) { const L = [2, 3, 4, 5, 6].map((i) => { const j = lt * s > 0 ? i : [16, 16, 15, 15, 14][i - 2], d = lt * s > 0 ? -.034 : .034; return P([sk[j][0] + d, lerp(sk[2][1], sk[6][1], (i - 2) / 4)], .12); }); ins += brush(L, [.002, .012, .016, .011, .002].map((v) => v * k), C.l, .8); }   // the light on the cheekbone
    for (const [key, side] of [["eyeN", -1], ["eyeF", 1]]) { const e = K(key); eyeAt[key] = Pf(e); if (key === "eyeN" ? a > 112 : a > 60) continue; const q = (u, v) => Pf([e[0] - side * u * e[2], e[1] + v]);   // the socket: a cut shadow between brow and nose; bags under old eyes
      ins += fillP(curve([q(.6, -.085), q(.5, -.02), q(.56, .03), q(.76, .02), q(.76, -.09)], [0, 2]), C.s, who === "girl" ? .22 : .5) + (aged ? fillP(curve([q(-.46, e[3] * .5), q(-.1, e[3] * .74), q(.4, e[3] * .56), q(.3, e[3] * .56 + .034), q(-.08, e[3] * .72 + .036), q(-.42, e[3] * .5 + .02)], [0, 2]), C.s, .5) : ""); }
    if (who === "old") for (const [q, w] of [[-1, 1], [1, 1 - sm(25, 50, a)]]) { if (w < .05 || a > 112) continue; const c = q < 0 ? keyed([[-.25, .17], [-.06, .18], [.2, .17], [.3, .2], [.3, .2]], a) : keyed([[.25, .17], [.36, .17], [.4, .2], [.4, .2], [.4, .2]], a), d = (x, y) => Pf([c[0] + q * x, c[1] + y]); ins += fillP(curve([d(.085, -.1), d(.02, -.02), d(-.07, .05), d(-.04, .09), d(.05, .08), d(.1, .0)], [0, 2]), C.s, .6 * w); }   // hollow cheeks
    const nb = K("nose"); if (a < 112) ins += `<g transform="translate(${R1(-.028 * k * lt)} ${R1(.032 * k)})">${fillP(curve(nb.map(Pf)), C.s, .7)}</g>`;
    for (const [amt, col, z] of [[clamp(o.soot ?? 0), mix(M.char ?? E.char, INK, .1), 3], [clamp(o.dust ?? 0), mix(M.earthD, M.dust, .35), 11]]) if (amt > .02 && a < 112) for (let i = 0; i < 7; i++) { const lon = [-38, 30, -8, 46, -52, 12, 34][i] + 6 * hash(z + i), y = [.17, .1, -.24, .28, -.12, .42, -.2][i] + .03 * hash(z * 2 + i), wd = .034 + .022 * hash(z + i * 3), L = [-1, -.5, 0, .5, 1].map((q, j) => P3(.33 * Math.sin((lon + q * 11) * D2R), y + q * .03 * (i % 2 ? 1 : -1) + .008 * (j % 2), .36 * Math.cos((lon + q * 11) * D2R))); if (L[2][2] < .1) continue; ins += brush(L, [.1, .85, 1, .7, .08].map((v) => v * wd * k), col, (z === 3 ? .34 : .5) * amt) + (small ? "" : brush([L[0], L[2], L[4]].map((p, q) => [p[0] + .02 * k, p[1] + (.036 + .008 * q) * k]), [.002, .012, .002].map((v) => v * k), col, .4 * amt)); }
    f = form((H.skull ?? "") + cv(who === "old" ? skP.map((p, i) => (i < 2 || i > 16 ? L2(p, P([K("mouth")[0] * .6, -.1]), .16) : p)) : skP, [0, 17]), C.f, mix(C.f, C.s, .85), { ...fo, w: 0, off: .06, ins: (H.hiS ?? "") + ins }) + (H.dome ?? "");
    const outl = (op > .5 ? [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15] : [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]).slice(who === "old" ? 1 : 0).map((i) => skP[i]); f += line(curve(outl, [], false), lw) + (op <= .5 ? brush([skP[12], skP[13], L2(skP[13], skP[14], .7)], [lw, lw * .8, .4], INK) : "");
    if (a < 112) {
      const q = { Pf, P3, k, C, li, lw, small, look: [clamp((o.look?.[0] ?? 0) * s * cr + (o.look?.[1] ?? 0) * sr * s + X.lx * s, -1.15, 1.15), clamp((o.look?.[1] ?? 0) * cr - (o.look?.[0] ?? 0) * sr + X.ly, -1.1, 1.1)], blink: Math.max(clamp(o.blink ?? 0), X.shut), s, lt, a, who, aged, t, seed }; let g = "", br = "";
      for (const [key, side] of [["eyeN", -1], ["eyeF", 1]]) { if (key === "eyeF" && a > 60) continue; g += eye(K(key), side, G, X, q, clamp(o.tear ?? 0)); br += brow(K(key), side, G, X, q); }
      g += lines(X, q, K, a, frontal, who); const nz = nose(nb, keyed([...G.nw, G.nw[2], G.nw[2]], a), q), mt = mouth(K("mouth"), X, talk, q, G, o); at.nose = Pf(nb[4]); at.mouthL = s > 0 ? mt.cN : mt.cF; at.mouthR = s > 0 ? mt.cF : mt.cN; at.spark = mt.spark;
      if (H.beard) f += clipTo(skD, g) + H.beard + mt.svg + H.must + nz + br; else f += clipTo(skD, g + (who === "rosa" || who === "rosaOld" ? burns(K("mouth"), X, mt, q, clamp(o.burn ?? 0), clamp(o.ember ?? 0)) : "") + mt.svg) + nz + br;
      const tv = clamp(o.tear ?? 0); if (tv > .02) for (const [key, side] of [["eyeN", -1], ["eyeF", 1]]) if (key === "eyeN" || (o.tears !== false && a < 50)) f += tearOf(K(key), side, key === "eyeN" ? tv : clamp(tv * 1.08 - .08), q);
      if ((o.beads ?? 0) > .02) for (const [x, y, r] of [[-.2, -.26, .016], [-.155, -.29, .01], [.22, -.2, .013], [.245, -.02, .012], [-.25, .06, .01]]) { const p = P3(x, y, .33); if (p[2] > .1) f += dropAt(p, r * k * clamp(o.beads), q); }
      const sv = o.sweat ?? 0; if (sv > .01 && sv < 1) { const L = keyed([[[-.235, -.3], [-.262, -.16], [-.29, .02], [-.302, .16], [-.27, .3]], [[-.02, -.3], [-.07, -.17], [-.12, .0], [-.13, .15], [-.08, .33]], [[.17, -.31], [.12, -.18], [.08, -.02], [.07, .14], [.1, .34]], [[.3, -.3], [.3, -.1], [.3, .0], [.3, .1], [.3, .2]], [[.3, -.3], [.3, -.1], [.3, .0], [.3, .1], [.3, .2]]], a).map(Pf), u = sm(.12, 1, sv), p = along(L, u), r = .027 * k * sm(0, .15, sv); over += brush([along(L, 0), along(L, u * .5), p], [.003, .008, .012].map((v) => v * k), E.sweat, .5) + dropAt(p, r, q); at.sweat = p; }
      if ((o.spark ?? 0) > .01 && at.spark) { const z = clamp(o.spark), r = .072 * k * z; over += fillP(star(at.spark[0], at.spark[1], r * 1.18, 6), M.orangeL, .9) + fillP(star(at.spark[0], at.spark[1], r, 6), E.star) + oval(at.spark[0], at.spark[1], r * .17, r * .17, E.star); }
    }
  }
  const [mx, my] = K("mouth"); Object.assign(at, { chin: skP[11], mouth: Pf([mx, my]), neckTop: P(K("neck"), -.02) }); at.crown = P3(0, -.5, 0).slice(0, 2); at.ear ??= P(K("ear").slice(0, 2)); at.nose ??= at.mouth; at.mouthL ??= at.mouth; at.mouthR ??= at.mouth;
  at.eyeL = (s > 0 ? eyeAt.eyeN : eyeAt.eyeF) ?? P([0, 0]); at.eyeR = (s > 0 ? eyeAt.eyeF : eyeAt.eyeN) ?? P([0, 0]);
  logHead({ owner: o.owner ?? who, head: [o.x, o.y], rot: roll, headH: k, headW: .8 * k, jaw: at.neckTop, neckTop: at.neckTop, neckBase: P([K("neck")[0], K("neck")[1] + .4], -.05), k: 1, view: a < 60 ? "front" : a < 110 ? "side" : "back", hidden: true });
  const bodyBack = a > 112 ? f + ears + (H.mid ?? "") + H.front : (H.mid ?? "") + (H.earsOver ? f + H.front + ears : f + ears + H.front);
  return { back: rimDef + H.back, front: bodyBack + over + (H.tail ?? ""), at };
}
// ---------- drops
function dropAt(p, r, q) { if (r < .6) return ""; const c = (x, y) => [p[0] + x * r, p[1] + y * r]; return `<path d="${curve([c(0, -2), c(.72, -.35), c(.85, .5), c(0, 1.15), c(-.85, .5), c(-.72, -.35)], [0])}" fill="${E.sweat}" stroke="${mix(q.C.s, INK, .35)}" stroke-width="${R1(Math.max(1, r * .22))}"/>` + oval(p[0] - .25 * r, p[1] + .2 * r, r * .2, r * .34, E.star); }
function tearOf([cx, cy, w, h], side, v, q) {
  const { Pf, k, C, s, t } = q, wl = Math.min(1, v / .3), y0 = cy + h * .4, pool = [[-.4, -.1], [-.15, .16], [.12, .2], [.42, -.02]].map(([u, d]) => Pf([cx + side * u * w, y0 + d * h])); let z = brush(pool, [.004, .021, .024, .006].map((r) => r * k * wl), E.tear, .92) + brush(pool.map(([x, y]) => [x, y - .003 * k]), [.001, .006, .008, .001].map((r) => r * k * wl), E.star, .9);
  if (v > .3) { const u = (v - .3) / .7, L = [[.12, .025], [.3, .075], [.43, .14], [.45, .215], [.37, .295], [.22, .365]].map(([a, b]) => Pf([cx + side * a * w, y0 + b])), e = sm(0, 1, u) * .98, n = 7, S = Array.from({ length: n }, (_, i) => along(L, e * i / (n - 1))); z += brush(S, [.012, .017, .012, .009, .012, .015, .012].map((r) => r * k), E.tear, .5) + brush(S.slice(0, 3).map(([x, y]) => [x - .003 * k * s, y]), [.001, .006, .001].map((r) => r * k), E.star, .85) + brush(S.slice(4).map(([x, y]) => [x - .002 * k * s, y]), [.001, .005, .001].map((r) => r * k), E.star, .8); if (u < .95) z += dropAt(S[n - 1], .02 * k * (1 + .1 * Math.sin(t * 7)), q); } return z;
}
// ---------- the eye ----------
function eye([cx, cy, w, h, pr], side, G, X, q, tear) {
  const { Pf, k, C, li, lw, small, who, aged } = q, B = clamp(q.blink), tl = who === "old" ? -.004 : aged ? .0 : .012, up = h * .56 * X.open + h * .06, lo = h * .44 * (1 - X.low), c = (u, v) => [cx + side * u * w, cy + v], base = (u) => -tl * u * 2;
  const U = [[-.5 + .06 * pr, .06], [-.37, -.6 - pr * .25], [-.12, -.98], [.15, -.97], [.37, -.6], [.5, 0]], L = [[.5, 0], [.3, .64], [.02, .98], [-.28, .82 + pr * .1], [-.5 + .06 * pr, .06]], ha = X.hap, dip = Math.max(h, .1);
  const close = (u) => base(u) + lerp(dip * lerp(.3, .08, X.sq), -dip * .4, ha) * (1 - 4 * u * u) + ha * dip * .2, Up = U.map(([u, v]) => c(u, lerp(base(u) + v * up, close(u), B))), Lo = L.map(([u, v]) => c(u, lerp(base(u) + v * lo, close(u), B * (ha ? 1 : .85)))); let s = "";
  if (B < .97) {
    const D = curve(Up.concat(Lo.slice(1, -1)).map(Pf), [0, 5]); let i0 = fillP(D, C.white) + fillP(curve(Up.concat(U.slice().reverse().map(([u, v]) => c(u, lerp(base(u) + v * up * .66, close(u), B)))).map(Pf), [0, 5, 6, 11]), C.whiteS, .75);
    const ir = G.irisR * X.iris, ix = cx + q.look[0] * (w * .5 - ir * .6) * .92 + (pr > .5 ? .012 : 0), iy = cy - h * .02 + q.look[1] * h * .3, sq = lerp(1, .58, pr), [x, y] = Pf([ix, iy]);
    i0 += oval(x, y, ir * k * sq, ir * 1.05 * k, INK) + oval(x, y + ir * .06 * k, ir * .82 * k * sq, ir * .84 * k, C.iris) + oval(x, y + ir * .3 * k, ir * .56 * k * sq, ir * .4 * k, mix(C.iris, C.l, .45), .8) + oval(x, y, ir * .52 * k * sq, ir * .55 * k, INK) + oval(x + ir * .34 * k * q.lt * sq, y - ir * .38 * k, .32 * ir * k * sq, .32 * ir * k, E.star) + (small ? "" : oval(x - ir * .42 * k * q.lt * sq, y + ir * .42 * k, .15 * ir * k, .15 * ir * k, E.star, .8)) + (tear > .05 && !small ? brush([[-.4, .7], [0, 1.0], [.4, .6]].map(([u, v]) => Pf(c(u, base(u) + v * lo * .92))), [.002, .016, .002].map((v) => v * k * Math.min(1, tear * 3)), E.tear, .85) : ""); s += clipTo(D, i0);
  }
  if (!small) s += brush(Lo.map(Pf), [.3, .75, .85, .6, .3].map((v) => v * li * (B > .9 ? .1 : 1)), mix(C.line, INK, .3));
  const W = G.lash * k * (1 + .25 * B), wing = .56 + .04 * (G.wing ?? 0), e5 = Up[5]; s += brush([...Up.slice(0, 5), [e5[0], e5[1] - .002], c(wing, e5[1] - cy - .008 * (G.wing ?? 0) + .012 * B * (1 - ha))].map(Pf), [.12, .6, .95, 1, .95, .7, .08].map((v) => v * W), INK);
  if (G.wing && !small && !pr) for (const [u, dx, dy] of [[4, .05, -.02], [5, .056, -.004]]) { const p = Up[u]; s += brush([p, [p[0] + side * dx * .6, p[1] + dy * .8 + .008 * B], [p[0] + side * dx, p[1] + dy * 1.4 + .012 * B]].map(Pf), [.7, .5, .06].map((v) => v * W * .7 * (.5 + .5 * G.wing)), INK); }
  if (!small && B < .75) s += brush(U.slice(1, 5).map(([u, v]) => Pf(c(u, base(u) + v * up * (1 - .4 * B) - .021))), [.1, .8, .8, .1].map((v) => v * li * .8), C.line, .85);   // the fold over the lid
  if (X.sq > .1 && B > .4 && !small) for (const [u, dy0, dx, dy] of [[.6, -.012, .07, -.028], [.62, .01, .075, .004], [.58, .032, .06, .034]]) s += brush([c(u, dy0), c(u + dx * 2.6, dy0 + dy * .5), c(u + dx * 5, dy0 + dy * 1.3)].map(Pf), [.1, 1, .1].map((v) => v * li * X.sq), C.line);
  return s;
}
function brow([cx, cy, w], side, G, X, q) {
  const { Pf, k, C, lw, who, aged } = q, b = G.brow, f = w / G.eyeN[0][2], up = X.open > 1 ? (X.open - 1) * .07 : 0, p = ([x, y], l, kn = 0) => Pf([cx - side * (x + kn * .022 * X.kn) * f, cy + G.browY + y - l - up + (X.shut - X.hap * X.shut) * .012 + X.sq * (.02 + kn * .02)]);
  const o = p(b.o, X.bo * 1.2), m = p(b.m, X.ba + (X.bi + X.bo) * .4), i = p(b.i, X.bi * 1.2, 1), om = p([(b.o[0] + b.m[0]) / 2, (b.o[1] + b.m[1]) / 2 - .008], X.bo * .75 + X.ba * .7), mi = p([(b.m[0] + b.i[0]) / 2, (b.m[1] + b.i[1]) / 2 - .004], X.bi * .75 + X.ba * .6, .5), L = [o, om, m, mi, i], W = [.1, .72, 1, .98, .6].map((v) => v * b.w * k);
  if (!aged) return brush(L, W, mix(C.hairS, INK, .5));
  const d = brushD(L, W.map((v) => v * (who === "old" ? 1.05 : .8)));   // white brows need ink round them
  return `<path d="${d}" fill="${C.hair}" stroke="${INK}" stroke-width="${R1(lw * .95)}" stroke-linejoin="round"/><path d="${d}" fill="${C.hair}"/>` + (q.small ? "" : [[.1, .3, .52], [.4, .62, .86]].map((V, i) => brush(V.map((u, j) => { const p = along(L, u); return [p[0], p[1] + (.012 - .012 * j) * k]; }), [.002, .009, .002].map((v) => v * k), i ? C.hairS : C.hairS)).join(""));
}
// lines of life and of fear: only where the face really folds
function lines(X, q, K, a, frontal, who) {
  if (q.small) return ""; const { Pf, C, li, aged } = q, l = (P, w, op = .85) => brush(P.map(Pf), (P.length === 3 ? [.1, 1, .1] : [.1, 1, .8, .1]).map((v) => v * li * w), C.line, op), mx = keyed([0, .21, .36, .36, .36], a), w = lerp(1, .5, sm(20, 80, a)); let s = "";
  const fr = clamp((X.bi + X.ba * .5) * 22), F = aged ? Math.max(.7, fr) : who === "young" ? fr * .75 : 0; for (const [y, z] of aged ? [[-.215, .15], [-.265, .13], [-.312, .09]] : [[-.215, .085]]) if (F > .1) s += l([[mx - z * w, y + .014], [mx - z * .35 * w, y - .006], [mx + z * .35 * w, y - .003], [mx + z * w, y + .014]], .9 * F, aged ? .8 : .7);
  if (X.kn > .1) for (const g of [-1, 1]) s += l([[mx + g * .026 * w, -.155], [mx + g * .02 * w, -.115], [mx + g * .03 * w, -.075]], X.kn * (who === "girl" ? .5 : 1.1));
  for (const [key, side] of [["eyeN", -1], ["eyeF", 1]]) { if (key === "eyeF" && a > 45) continue; const [cx, cy, wd] = K(key), c = clamp(X.cheek * .8 + (aged ? .7 : 0)); for (const [y0, dy, z] of [[-.012, -.03, .3], [.012, .004, .36], [.034, .036, .28]]) if (c > .2) s += l([[cx + side * wd * .64, cy + y0], [cx + side * wd * (.64 + z * .5), cy + y0 + dy * .45], [cx + side * wd * (.64 + z), cy + y0 + dy]], .8 * c); }
  const m = K("mouth"), n = K("nose"), c = clamp((aged ? .8 : 0) + X.cheek * .8 + X.grin * .5 + (X.ms < -.5 ? .35 : 0)); if (c > .12) for (const g of [-1, 1]) { if (g > 0 && a > 38) continue; const wn = g < 0 ? m[2] : m[3], x0 = (g < 0 ? n[2][0] : n[6][0]) + g * .024, z = 1.22 + .5 * (X.mw - .9); s += l([[x0, n[3][1] - .04], [m[0] + g * wn * z * 1.02, lerp(n[3][1], m[1], .45)], [m[0] + g * wn * (z + .16), m[1] + .015]], c); }
  if (who === "rosaOld") for (const g of [-1, 1]) { if (g > 0 && a > 38) continue; const wn = g < 0 ? m[2] : m[3]; s += l([[m[0] + g * wn * 1.18, m[1] + .05], [m[0] + g * wn * 1.24, m[1] + .1], [m[0] + g * wn * 1.12, m[1] + .15]], .7); }
  return s;
}
function nose(p, wd, q) {
  const { Pf, k, C, lw, small, lt, a, who } = q, P = p.map(Pf), D = curve(P, [0, 8]), id = uid("n"), girl = who === "girl", [tx, ty] = L2(P[4], L2(P[2], P[6], .5), .7), r = Math.hypot(P[6][0] - P[2][0], P[6][1] - P[2][1]) / 2;
  let s = `<clipPath id="${id}"><path d="${D}"/></clipPath><g clip-path="url(#${id})">${fillP(D, C.f, sm(18, 45, a))}${fillP(curve([L2(P[2], P[3], .4), P[3], P[4], P[5], L2(P[6], P[5], .4), [P[5][0], P[5][1] - .014 * k], [tx + lt * .01 * k, P[4][1] - .032 * k], [P[3][0], P[3][1] - .014 * k]], [0, 4]), mix(C.s, C.blush, .2), .8)}</g>`;
  if (!small) s += oval(tx + lt * r * .22, ty - r * .16, r * .24, r * .3, C.l, .85) + (girl ? "" : [[P[3], P[4], .5], ...(a < 60 ? [[P[5], P[4], .5]] : [])].map(([A, B, u]) => { const z = L2(A, B, u); return oval(z[0], z[1] - .006 * k, .012 * k, .007 * k, mix(C.s, INK, .55), .9); }).join(""));   // nostrils
  const N = 24, L = Array.from({ length: N + 1 }, (_, i) => along(P, i / N)), W = Array.from({ length: N + 1 }, (_, i) => { const x = i / N * 8, j = Math.min(7, Math.floor(x)); return lerp(wd[j], wd[j + 1], x - j) * lw * .92; }), br = !girl && a < 30 ? brush([[-.03, -.06], [-.034, .0], [-.03, .055]].map(([x, y]) => Pf([x * lt, y])), [.1, .8, .1].map((v) => v * lw * (1 - a / 30)), C.line, .9) : ""; return s + br + brush(L, W, mix(C.line, INK, .65));
}
function mouth([cx, cy, wn, wf], X, talk, q, G, o) {
  const { Pf, k, C, li, lw, a, small, who } = q, prof = sm(58, 85, a), mo = X.mo * (1 - .3 * talk * (X.lau ? 1 : .4)) + talk * .075, wide = X.mw * (1 - talk * .08), wideF = lerp(wide, 1 + (wide - 1) * .4, sm(10, 40, a)), N = 13, mid = (N - 1) / 2, up = [], lo = [], share = lerp(.42 + .1 * X.mr, .1, X.lau), bow = X.ms * .042 * (1 - .35 * prof), W = (u) => (u < 0 ? wn * wide : wf * wideF) * (1 - X.mr * .28 * clamp(mo * 12)), y0 = cy + X.my - X.lau * .022 - (X.grin * .004);
  for (let i = 0; i < N; i++) { const u = i / (N - 1) * 2 - 1, x = cx + u * W(u), b = y0 + bow * (1 - 2 * u * u), f = Math.max(0, 1 - Math.abs(u) ** lerp(2, 3.4, X.lau)) ** .6, jt = X.grin * .004 * Math.sin(q.t * 37 + i * 1.3 + q.seed); up.push([x, b - f * mo * share]); lo.push([x - prof * mo * .22 * f, b + f * mo * (1 - share) * (1 + .1 * X.lau) + jt * f]); }
  const lipC = C.lip, lwU = G.lipW, cN = Pf(up[0]), cF = Pf(up[N - 1]); let s = "", spark = null;
  const lips = (Lu, Ll, amt) => { if (amt <= 0) return ""; const th = amt; return fillP(curve([...Lu, ...Lu.slice(1, -1).reverse().map(([x, y], i) => { const u = Math.abs((i + 1) / mid - 1) * 1.0, cup = Math.exp(-((u / .14) ** 2)) * .28; return [x, y - th * (1 - u ** 2.2) * (1 - cup)]; })].map(Pf), [0, N - 1]), mix(lipC, INK, .1)) + fillP(curve([...Ll, ...Ll.slice(1, -1).reverse().map(([x, y], i) => { const u = Math.abs((i + 1) / mid - 1); return [x, y + th * 1.35 * (1 - u ** 2.4)]; })].map(Pf), [0, N - 1]), lipC) + (small ? "" : brush([-.4, 0, .4].map((u) => Pf([cx + u * W(u), Ll[mid][1] + th * .7 - .1 * th * u * u])), [.1, 1, .1].map((v) => v * .012 * k), mix(lipC, C.l, .6), .8)); };
  if (mo > .004) {
    const D = curve([...up, ...lo.slice(1, -1).reverse()].map(Pf), X.mr > .55 && X.lau < .5 ? [] : [0, N - 1]); s += lips(up, lo, lwU * (1 - .25 * X.grin)); if (!lwU && mo > .02 && !small) s += brush([-.6, 0, .6].map((u) => { const p = lo[Math.round((u + 1) * mid)]; return Pf([p[0], p[1] + .03]); }), [.1, 1.2, .1].map((v) => v * li), C.line, .8);
    let i0 = fillP(D, C.mouth); const bite = X.grin, th = Math.min(.05, mo * .36) * clamp(X.te), M1 = up.map(([x, y], i) => { const L = lo[i], u = i / mid - 1, half = lerp(y, L[1], .6), teeth = y + th * (1 - .3 * u * u); return [lerp(x, lerp(x, L[0], .6), bite), lerp(teeth, half, bite)]; });
    if (mo > .02) {
      const ty = Math.max(...lo.map((p) => p[1])), [tx, tty] = Pf([cx + (wf - wn) * .25 * wide - prof * .03, ty - mo * .05]); if (bite < .6) i0 += oval(tx, tty, (wn + wf) * .4 * wide * k, mo * .36 * k, C.tongue) + (small ? "" : oval(tx, tty + mo * .08 * k, (wn + wf) * .22 * wide * k, mo * .16 * k, mix(C.tongue, C.l, .3), .6));
      if (bite > .05) i0 += fillP(curve([...M1.map(([x, y], i) => [x, y + .004]), ...lo.slice().reverse().map(([x, y]) => [x, y + .02])].map(Pf), [0, N - 1, N, 2 * N - 1]), mix(C.tooth, C.whiteS, .28), sm(.05, .6, bite));   // the lower row
      if (th > .003) {
        const top = up.map(([x, y]) => [x, y - .02]), D2 = curve([...top, ...M1.slice().reverse()].map(Pf), [0, N - 1, N, 2 * N - 1]); i0 += fillP(D2, C.tooth); if (!small) i0 += line(curve(M1.map(Pf), [], false), li * lerp(.5, .95, bite), mix(C.whiteS, INK, .35 + .4 * bite));
        const U = (u) => { const x = (u + 1) * mid, i = Math.min(N - 2, Math.floor(x)), f = x - i; return [L2(up[i], up[i + 1], f), L2(M1[i], M1[i + 1], f)]; };
        if (!small) for (const u of [-.72, -.5, -.27, .27, .5, .72]) { const [A, B] = U(u); i0 += brush([Pf([A[0], A[1] - .004]), Pf(L2(A, B, .55)), Pf(L2(A, B, .97))], [.5, .8, 1].map((v) => v * li * .55), C.whiteS, .85); }
        const [A, B] = U(0), gp = who === "young" || who === "old"; if (gp) i0 += fillP(curve([[A[0] - .008, A[1] - .01], [A[0] + .008, A[1] - .01], [B[0] + .0125, B[1] + .004], [B[0] - .0125, B[1] + .004]].map(Pf), true), C.mouth); else if (!small) i0 += brush([Pf(A), Pf(B)], [li * .5, li * .6], C.whiteS, .9);   // HIS GAP
        const q0 = U(lerp(.52, .2, prof)); spark = Pf(L2(q0[0], q0[1], .42));
      }
    }
    s += clipTo(D, i0) + line(D, li * (1.35 + .25 * X.grin)); if (X.grin > .1 && !small) for (const e of [up[0], up[N - 1]]) { const g = e[0] < cx ? -1 : 1; if (g > 0 && a > 45) continue; s += brush([[e[0] - g * .004, e[1] - .022], [e[0] + g * .016, e[1] - .002], [e[0] + g * .008, e[1] + .026]].map(Pf), [.1, 1.5, .1].map((v) => v * li * X.grin), INK); }
  } else {
    const pr = X.press; s += lips(up, up, lwU * (1 - .92 * pr)) + brush(up.map(Pf), [.15, .5, .8, .95, 1, 1, 1, 1, 1, .95, .8, .5, .15].map((v) => v * .0165 * k * (1 + .2 * pr)), mix(INK, C.lip, .12));
    if (!small && pr > .1) { for (const e of [up[0], up[N - 1]]) { const g = e[0] < cx ? -1 : 1; s += brush([[e[0] + g * .008, e[1] - .034], [e[0] + g * .024, e[1]], [e[0] + g * .008, e[1] + .034]].map(Pf), [.1, 1.3, .1].map((v) => v * li * pr), C.line); } s += fillP(curve([[-.7, -.02], [0, -.03], [.7, -.02], [0, -.008]].map(([u, d]) => Pf([cx + u * W(u), y0 + d])), [0, 2]), C.s, .55 * pr) + fillP(curve([[-.7, .016], [0, .012], [.7, .016], [0, .05]].map(([u, d]) => Pf([cx + u * W(u), y0 + d])), [0, 2]), C.s, .7 * pr) + brush([[-.3, .095], [0, .078], [.3, .095]].map(([u, d]) => Pf([cx + u * W(u), y0 + d])), [.1, 1, .1].map((v) => v * li * pr), C.line, .8); }
    if (!lwU && !small && pr < .6) s += brush([[-.45, .045], [0, .056], [.45, .045]].map(([u, d]) => Pf([cx + u * W(u), y0 + d])), [.1, 1, .1].map((v) => v * .013 * k), mix(C.s, C.line, .4), .95 * (1 - pr));
  }
  return { svg: s, cN, cF, uN: up[0], uF: up[N - 1], spark };
}
// ---------- the two burns: short clear dark straight bars from the corners of her mouth outwards; faint when she is old
function burns([cx, cy, wn, wf], X, mt, q, burn, ember) {
  if (burn < .02 && ember < .02) return ""; const { Pf, k, C, a, who } = q, old = who === "rosaOld", len = [keyed([.15, .147, .125, .05, .05], a), keyed([.15, .036, 0, 0, 0], a)]; let s = "";
  [[mt.uN, -1, len[0]], [mt.uF, 1, len[1]]].forEach(([p, g, l]) => { if (l < .02) return; const y = p[1] - .004, A = [p[0] + g * .006, y], B = [p[0] + g * l, y - .012], w = old ? .02 : .03, bar = (W, x0, x1) => { const q0 = L2(A, B, x0), q1 = L2(A, B, x1), P = [Pf(q0), Pf(q1)], dx = P[1][0] - P[0][0], dy = P[1][1] - P[0][1], m = Math.hypot(dx, dy) || 1, nx = -dy / m * W * k / 2, ny = dx / m * W * k / 2; return "M" + [[P[0][0] + nx * .82, P[0][1] + ny * .82], [P[1][0] + nx, P[1][1] + ny], [P[1][0] - nx, P[1][1] - ny], [P[0][0] - nx * .82, P[0][1] - ny * .82]].map((v) => `${R1(v[0])} ${R1(v[1])}`).join("L") + "Z"; };
    if (!old) s += fillP(bar(w * 2, -.05, 1.07), mix(C.blush, C.s, .35), .6 * burn * (1 - ember)); if (ember > .02) s += fillP(bar(w * 3.4, -.12, 1.12), E.ember, .22 * ember) + fillP(bar(w * 2.1, -.06, 1.06), E.flame, .4 * ember);
    s += `<path d="${bar(w, 0, 1)}" fill="${mix(old ? mix(C.s, E.burn, .55) : E.burn, E.flameR, ember)}" stroke="${mix(old ? C.s : E.burnD, E.flameD, ember)}" stroke-width="${R1((old ? .005 : .009) * k)}" stroke-linejoin="round"${op1(Math.max(burn * (old ? .8 : 1), ember))}/>`; 
    if (ember > .02) s += fillP(bar(w * .62, .05, .95), E.emberL, ember) + fillP(bar(w * .26, .14, .8), E.core, ember); });
  return s;
}

// ================================ HAIR ================================
// a place on the skull: lon 0 = over the nose, + = towards HIS LEFT (screen right when he faces us), lat 90 = crown, r 1 = on the skin
const onSkull = (lon, lat, r = 1) => { const c = Math.cos(lat * D2R) * r; return [.345 * c * Math.sin(lon * D2R), -.03 - .47 * r * Math.sin(lat * D2R), -.03 + .42 * c * Math.cos(lon * D2R)]; };
const LW = [.55, 1, 1.05, .8, .45, .06];
// one lock: L = [[lon, lat, r] ...], w = half width hh. -> { d, z, hi } silhouettes and one light stroke
function lockOf(T, L, w, o = {}) {
  const n = 6, A = Array.from({ length: n }, (_, i) => { const u = i / (n - 1), q = along(L, u), p = o.xyz ? q : onSkull(q[0], q[1], q[2]), sw = T.sway * u * u * (o.sway ?? 2.2) * Math.max(0, .6 - p[1]); return T.P3(p[0] + sw * T.cy, p[1], p[2] + sw * T.sy); }), z = A.slice(1, 5).reduce((m, p) => m + p[2], 0) / 4, W = (o.ws ?? LW).map((v) => v * w * 2 * T.k);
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
const YOUNG_LOCKS = [   // [points, half width, light stroke]: parted on his right, a big wave to his left, flicks at the ears and the nape
  [[[-16, 70, 1.04], [14, 70, 1.2], [42, 52, 1.25], [60, 34, 1.2], [78, 20, 1.3]], .085, 1], [[[-14, 62, 1.04], [12, 60, 1.2], [36, 49, 1.23], [51, 31, 1.14], [58, 12, 1.17]], .07, 1], [[[-12, 55, 1.04], [4, 52, 1.16], [18, 45, 1.18], [30, 32, 1.1], [31, 18, 1.12]], .05, 1], [[[-34, 66, 1.05], [-10, 84, 1.17], [36, 84, 1.25], [66, 70, 1.29], [82, 58, 1.42]], .085, 1], [[[20, 66, 1.05], [-30, 84, 1.15], [-80, 74, 1.23], [-94, 58, 1.36]], .07, 1],
  [[[-20, 70, 1.04], [-38, 62, 1.17], [-54, 44, 1.19], [-62, 30, 1.13], [-78, 18, 1.26]], .075, 1], [[[-20, 60, 1.04], [-34, 52, 1.15], [-45, 41, 1.15], [-50, 26, 1.1], [-44, 13, 1.13]], .052, 1],
  [[[-14, 76, 1.04], [20, 86, 1.17], [70, 70, 1.22], [86, 48, 1.26], [98, 34, 1.42]], .08, 1], [[[-22, 76, 1.02], [-60, 76, 1.16], [-84, 58, 1.2], [-94, 40, 1.24], [-108, 30, 1.4]], .075, 1], [[[20, 80, 1.0], [70, 62, 1.12], [92, 38, 1.16], [100, 20, 1.13], [112, 12, 1.24]], .07, 0], [[[-30, 78, 1.0], [-78, 56, 1.12], [-94, 34, 1.16], [-101, 18, 1.13], [-113, 9, 1.24]], .07, 0],
  [[[0, 84, 1.0], [140, 76, 1.14], [138, 50, 1.2], [134, 26, 1.2], [122, 12, 1.28]], .1, 1], [[[0, 84, 1.0], [-140, 76, 1.14], [-138, 50, 1.2], [-134, 26, 1.2], [-122, 12, 1.28]], .1, 1], [[[0, 88, 1.0], [180, 72, 1.16], [172, 46, 1.22], [176, 20, 1.18], [190, 6, 1.26]], .11, 1],
  [[[116, 20, 1.1], [118, 0, 1.12], [119, -18, 1.06], [112, -30, 1.1], [98, -36, 1.26]], .052, 0], [[[-116, 20, 1.1], [-118, 0, 1.12], [-119, -18, 1.06], [-112, -30, 1.1], [-98, -36, 1.26]], .052, 0], [[[140, 14, 1.12], [146, -10, 1.1], [148, -28, 1.02], [142, -40, 1.06], [130, -47, 1.2]], .062, 0], [[[-140, 14, 1.12], [-146, -10, 1.1], [-148, -28, 1.02], [-142, -40, 1.06], [-130, -47, 1.2]], .062, 0], [[[170, 14, 1.12], [172, -10, 1.1], [174, -32, 1.02], [182, -44, 1.06], [196, -50, 1.16]], .066, 0],
  [[[82, 14, 1.06], [80, 4, 1.07], [78, -6, 1.05], [76, -13, 1.04], [72, -18, 1.05]], .022, 0], [[[-82, 14, 1.06], [-80, 4, 1.07], [-78, -6, 1.05], [-76, -13, 1.04], [-72, -18, 1.05]], .022, 0],
];
const symc = (H) => H.concat(H.slice(0, -1).reverse().map(([x, y]) => [-x, y])), OLD_CAP = [symc([[.336, -.1], [.324, -.26], [.236, -.42], [.12, -.485], [0, -.5]]), [[.375, -.11], [.366, -.25], [.288, -.41], [.16, -.485], [.02, -.5], [-.18, -.475], [-.35, -.34], [-.41, -.12], [-.39, .1]], [[.383, -.12], [.362, -.26], [.268, -.42], [.13, -.49], [-.02, -.5], [-.22, -.46], [-.39, -.31], [-.45, -.06], [-.41, .16]], [[.41, .05], [.405, -.15], [.31, -.36], [.16, -.47], [0, -.5], [-.2, -.46], [-.37, -.29], [-.43, -.03], [-.4, .15]], symc([[.34, .1], [.335, -.12], [.28, -.33], [.15, -.465], [0, -.5]])];
const HAIR = {
  young(T) {
    const S = shell(T, { rx: .37, rz: .455, zc: -.04, yc: -.1, ry: .44, hem: [[0, -.36], [35, -.33], [54, -.24], [70, -.1], [90, -.055], [108, .04], [135, .2], [180, .27]], n: 12, tip: .024 }), F = [S.front.d], B = [S.back.d], hF = [], hB = [];
    for (const [L, w, hi] of YOUNG_LOCKS) { const q = lockOf(T, L, w), fr = q.z > -.06; (fr ? F : B).push(q.d); if (hi && fr && !T.small && q.z > .02) hF.push([q.H, .02], [q.H.slice(1).map(([x, y]) => [x + .022 * T.k, y + .018 * T.k]), .009]); }
    void hB; return { back: "", mid: mass(T, B), front: mass(T, F, hF), shade: F.slice(0, 7).join("") };
  },
  old(T) {
    const { P3, C, k, lw, P, s, cy, sy, a, sk, jaw, frontal, lt } = T, cap = keyed(OLD_CAP, a), hw = .36, cx = cap[4][0], dome = cap.map((p) => P(p, .02)), capD = cv([...dome, P([cap[8][0] * .6, .2], 0), P([cap[0][0] * .6, .2], 0)], [0, 8, 9, 10]);
    const dl = line(curve(dome, [], false), lw), hiS = fillP(curve([[.1, -.44], [.42, -.4], [.66, -.29], [.5, -.34], [.2, -.4]].map(([x, y]) => T.scr(cx + x * hw * 1.3 * lt, y))), C.l, .55), skull = a < 146 ? "" : form(capD, C.f, mix(C.f, C.s, .85), { ...T, w: 0, off: .06, ins: hiS }) + dl;
    // tufts round the sides and the back: small soft white locks, two rows
    const F = [], B = [], hi = []; for (const row of [0, 1]) for (let i = 0; i <= 13; i++) { const lon = lerp(80, 280, i / 13) + (row ? 0 : 6), h = hash(i * 3.1 + row * 7), e = Math.min(1, Math.min(i, 13 - i) / 2 + .55), sg = lon < 180 ? 1 : -1, L = row ? [[lon, 18 * e, 1.02], [lon + sg * 2, 8 * e, 1.08], [lon + sg * 6, -6, 1.1], [lon + sg * 12, -14 - 12 * e * h, 1.12 + .05 * h]] : [[lon, 30 * e, 1.0], [lon + sg * 2, 24 * e, 1.07], [lon + sg * 7, 12, 1.12 + .05 * h], [lon + sg * 16, 4 + 6 * h, 1.18 + .1 * h]], q = lockOf(T, L, .05 + .012 * h, { sway: 1 }); (q.z > -.08 ? F : B).push(q.d); if (i % 2 && q.z > .0 && !T.small) hi.push([q.H, .012, C.hairS, .9]); }
    const wis = T.small ? "" : [[-20, 8], [4, 14], [26, 6], [-44, 4]].map(([lon, d], i) => { const p = [[lon, 66, 1], [lon + d, 76, 1.09 + .02 * i], [lon + d * 2.4, 74, 1.16]].map((v) => { const q = onSkull(...v); return P3(q[0] + T.sway, q[1], q[2]); }); return brush(p, [.012, .01, .003].map((v) => v * k), INK) + brush(p, [.006, .005, .001].map((v) => v * k), C.hairL); }).join("");
    // the short beard and the moustache
    let beard = "", must = ""; if (a < 128) {
      const tab = (Q) => keyed([...Q, Q[2].map(([x, y]) => [x - .03, y]), Q[2].map(([x, y]) => [x - .06, y])], a), O = tab([[[.336, .02], [.346, .18], [.328, .33], [.258, .47], [.14, .57], [0, .605], [-.14, .57], [-.258, .47], [-.328, .33], [-.346, .18], [-.336, .02]], [[.386, .15], [.39, .24], [.384, .34], [.358, .455], [.285, .562], [.165, .61], [.02, .575], [-.1, .49], [-.19, .36], [-.232, .2], [-.218, .02]], [[.388, .205], [.41, .26], [.41, .34], [.415, .45], [.362, .565], [.25, .608], [.12, .565], [.02, .485], [-.06, .385], [-.1, .22], [-.085, .02]]]).map(([x, y]) => [x, y + jaw * sm(.22, .42, y)]);
      const I = tab([[[.31, .0], [.284, .15], [.205, .215], [.1, .206], [0, .204], [-.1, .206], [-.205, .215], [-.284, .15], [-.31, .0]], [[.374, .14], [.37, .175], [.352, .206], [.31, .206], [.262, .206], [.155, .21], [.035, .225], [-.1, .17], [-.182, .0]], [[.378, .19], [.378, .19], [.377, .19], [.374, .19], [.36, .194], [.285, .205], [.17, .225], [.045, .17], [-.045, .0]]]), z = (p) => .1 + .14 * sm(.0, .45, p[1]), Q = (p) => P(p, z(p)), pts = [], cor = [], n = 21;
      for (let j = 0; j <= n; j++) { const u = j / n, A = along(O, u), m = Math.min(j, n - j), v = hash(m * 3.3 + 1), od = j % 2, l = Math.hypot(A[0] - .1 * sy, A[1] - .2) || 1; pts.push(Q([A[0] + (od ? .02 * (.7 + .8 * v) * (A[0] - .1 * Math.abs(sy)) / l : 0), A[1] + (od ? .024 * (.7 + .8 * v) : -.004)])); if (od) cor.push(j); }
      cor.push(n); for (let j = 12; j >= 0; j--) pts.push(Q(along(I, j / 12))); cor.push(n + 1, pts.length - 1); const D = curve(pts, cor); let st = ""; if (!T.small) for (let i = 0; i < 17; i++) { const u = (i + .5) / 17, m = Math.min(i, 16 - i), h = hash(m * 4.7), A = along(I, .05 + .9 * u), B = along(O, .05 + .9 * u), L = [0, .5, 1].map((v) => Q(L2(A, B, lerp(.25 + .3 * h, .62 + .34 * h, v)))); st += brush(L, [.002, .013, .002].map((v) => v * k), i % 3 ? C.hairS : C.hairD, i % 3 ? .95 : .7); }
      beard = form(D, C.hair, C.hairS, { ...T, w: lw * .5, off: .05, ins: st });
      const [mx, my, wn, wf] = keyed(OLD.mouth, a), lift = T.X.mo * .2 * (1 - T.X.lau * .4) + (T.o.talk ?? 0) * .01, one = (g) => { const w0 = g < 0 ? wn : wf, L = [[.0, -.075], [.55, -.068], [1.15, -.03], [1.62, .03]].map(([u, v]) => P([mx + g * u * w0, my + v - lift - T.X.ms * .012 * u], .3 * frontal + .1)), W = [.036, .056, .046, .006].map((v) => v * k * (.3 + .7 * sm(.01, .06, w0))); return { d: brushD(L, W), h: [L.map(([x, y]) => [x, y + .008 * k]), .009, C.hairS] }; }, A = one(-1), B = one(1);
      if (a < 112) must = `<path d="${A.d}${B.d}" fill="${INK}" stroke="${INK}" stroke-width="${R1(lw * .95)}" stroke-linejoin="round"/>${fillP(A.d + B.d, C.hair)}` + (T.small ? "" : [A.h, B.h].map(([L, w, c]) => brush(L, [.1, 1, 1, .1].map((v) => v * w * k), c)).join(""));
    }
    void s; void sk; return { back: "", mid: mass(T, B) + skull, front: wis + mass(T, F, hi), beard: beard || null, must, skull: capD, dome: dl, hiS, earsOver: true };
  },
  rosa(T) { return longHair(T, false); }, rosaOld(T) { return longHair(T, true); },
  girl(T) {
    const { P3, k, C, small } = T, bump = (c, r, n, ph, sq = 1) => { const p = P3(...c), P = []; for (let i = 0; i < n * 2; i++) { const an = (i / n * 180 + ph) * D2R, q = r * (i % 2 ? .9 : 1.03 + .05 * hash(i * 1.7 + ph)); P.push([p[0] + Math.cos(an) * q * k, p[1] + Math.sin(an) * q * k * sq]); } return { d: cv(P), p }; };
    const S = shell(T, { rx: .385, rz: .45, zc: -.04, yc: -.08, ry: .45, hem: [[0, -.27], [24, -.27], [44, -.21], [60, -.11], [78, .0], [100, .06], [130, .17], [180, .22]], n: 9, tip: .0 }), F = [S.front.d], B = [S.back.d], hi = [];
    const Lz = [[8, 78], [46, 66], [-46, 66], [100, 60], [-100, 60], [160, 62], [-160, 62], [26, 47], [-26, 47], [66, 38], [-66, 38], [0, 40], [88, 20], [-88, 20], [122, 32], [-122, 32], [150, 22], [-150, 22], [180, 34], [132, 2], [-132, 2], [160, -6], [-160, -6], [180, 4], [48, 30], [-48, 30]];
    Lz.forEach(([lo, la], i) => { const q = bump(onSkull(lo, la, 1.03 + .03 * hash(i * 2.3)), .085 + .02 * hash(i * 5.1), 5, 72 * hash(i)); (q.p[2] > -.07 ? F : B).push(q.d); if (!small && q.p[2] > .05 && i % 2) hi.push([[[-.055, .012], [-.02, -.042], [.045, -.045]].map(([x, y]) => [q.p[0] + x * k * -T.lt, q.p[1] + y * k]), .014]); });
    const curl = [[2, 46, 1.06], [10, 38, 1.14], [3, 31, 1.12], [-5, 27, 1.1], [1, 22, 1.12], [7, 23, 1.12]], cu = lockOf(T, curl, .022, { ws: [1.2, 1, 1, .9, .7, .2] }); if (cu.z > .05) F.push(cu.d);   // the one curl on her forehead
    const puff = [1, -1].map((g) => { const j = Math.sin(T.t * 2.1 + g + T.seed) * .006, c = [g * .47 + T.sway * T.cy * 1.5, .27 + j, -.13 + T.sway * T.sy], p = P3(...c), ds = [bump(c, .205, 9, 13 * g).d], h = []; for (let i = 0; i < 6; i++) { const an = (i * 60 + 20 * g) * D2R, x = p[0] + Math.cos(an) * .1 * k, y = p[1] + Math.sin(an) * .1 * k; if (!small) h.push([[[-.04, .02], [-.01, -.03], [.04, -.02]].map(([u, v]) => [x + u * k, y + v * k]), .011, C.hairL, .8]); } const tie = P3(g * .335, .19, -.1), dx = p[0] - tie[0], dy = p[1] - tie[1], l = Math.hypot(dx, dy) || 1; return { z: p[2], svg: mass(T, ds, h) + (l > .06 * k ? brush([[tie[0] + dx * .12 - dy / l * .06 * k, tie[1] + dy * .12 + dx / l * .06 * k], [tie[0] + dx * .12, tie[1] + dy * .12], [tie[0] + dx * .12 + dy / l * .06 * k, tie[1] + dy * .12 - dx / l * .06 * k]], [.03, .036, .03].map((v) => v * k), INK) + brush([[tie[0] + dx * .12 - dy / l * .05 * k, tie[1] + dy * .12 + dx / l * .05 * k], [tie[0] + dx * .12, tie[1] + dy * .12], [tie[0] + dx * .12 + dy / l * .05 * k, tie[1] + dy * .12 - dx / l * .05 * k]], [.012, .018, .012].map((v) => v * k), C.ribS) : "") }; });
    const pb = puff.filter((p) => p.z < -.02).map((p) => p.svg).join(""), pf = puff.filter((p) => p.z >= -.02).map((p) => p.svg).join("");
    return { back: "", mid: pb + mass(T, B), front: mass(T, F, hi) + pf, shade: F[0] + F.slice(8, 14).join("") };
  },
};
// Rosa's waves [X her left, Y down, Z to the front]: free on her right, drawn over to the ribbon on her left
const ROSA_LOCKS = [
  [[[-.24, -.34, .12], [-.41, -.1, .06], [-.42, .12, .02], [-.375, .3, .0], [-.45, .47, .0], [-.4, .6, .02]], .07, 1], [[[-.2, -.4, -.05], [-.45, -.06, -.1], [-.47, .18, -.13], [-.42, .36, -.15], [-.5, .54, -.14], [-.44, .7, -.12]], .085, 1], [[[-.1, -.1, -.4], [-.34, .2, -.3], [-.3, .4, -.24], [-.36, .58, -.2], [-.27, .74, -.18]], .09, 0],
  [[[.24, -.34, .12], [.41, -.1, .06], [.43, .12, .02], [.385, .3, .0], [.4, .46, .04], [.29, .62, .12]], .07, 1], [[[.2, -.4, -.05], [.45, -.06, -.1], [.475, .18, -.13], [.43, .36, -.1], [.42, .5, .0], [.28, .62, .1]], .085, 1], [[[.1, -.1, -.4], [.3, .2, -.32], [.34, .42, -.2], [.3, .6, .0]], .09, 0], [[[.0, -.2, -.45], [-.04, .15, -.42], [.03, .4, -.3], [-.03, .66, -.2]], .11, 1],
  [[[-.22, -.33, .16], [-.3, -.16, .1], [-.315, .02, .06], [-.28, .2, .06], [-.32, .36, .05]], .021, 0], [[[.22, -.33, .16], [.3, -.16, .1], [.32, .0, .06], [.285, .16, .06], [.32, .3, .05]], .021, 0],
];
// ---------- Rosa: a middle part, heavy waves, all of it gathered over HER LEFT shoulder in the yellow ribbon; old: smooth silver, a braid with the same ribbon at its end
function longHair(T, old) {
  const { P3, k, C, lw, li, lt, small, t, seed, by, at, cy, sy } = T, c = Math.cos(by), s = Math.sin(by), PB = ([X, Y, Z], sw = 0) => { const x = X * c + Z * s + sw, z = -X * s + Z * c, r = T.roll * D2R; void r; return [T.o.x + (x + (Y - .4) * 0) * k, T.o.y + (Y + .12 * Math.sin(T.pitch * D2R) * 0) * k, z]; };   // hangs from the body, not from the head
  const S = shell(T, old ? { rx: .355, rz: .44, zc: -.04, yc: -.1, ry: .425, hem: [[0, -.392], [14, -.36], [28, -.31], [42, -.235], [56, -.14], [70, -.05], [90, .01], [122, .18], [180, .3]], n: 9, tip: 0 } : { rx: .4, rz: .465, zc: -.04, yc: -.1, ry: .455, hem: [[0, -.385], [18, -.355], [38, -.27], [56, -.15], [72, -.03], [88, .03], [118, .26], [180, .4]], n: 9, tip: 0 });
  const F = [S.front.d], B = [S.back.d], hi = [], wave = (y, p) => .018 * Math.sin(y * 15 + p);
  // the mass that falls behind the ears and the neck
  const R = old ? [[-.1, .36, .42, -.05], [.08, .375, .4, -.07], [.22, .36, .34, -.12], [.36, .25, .2, -.17], [.46, .1, .08, -.16], [.5, .03, .03, -.14]] : [[-.12, .41, .46, -.05], [.06, .44, .44, -.07], [.2, .445, .36, -.13], [.34, .42, .28, -.18], [.48, .35, .2, -.2], [.6, .22, .13, -.18]], Lx = [], Rx = [];
  for (let i = 0; i <= 8; i++) { const [y, rx, rz, cz] = along(R, i / 8), h = Math.sqrt((rx * cy) ** 2 + (rz * sy) ** 2), m = cz * sy + T.sway * Math.max(0, y) * 2, w = old ? 0 : 1; Lx.push(T.scr(m - h - w * wave(y, 1), y - T.sp * .15)); Rx.push(T.scr(m + h + w * wave(y, 3.4), y - T.sp * .15)); }
  const massD = cv([...Lx, ...Rx.reverse()], [0, 17]), back = T.a > 112, strands = []; if (!small) for (let i = 0; i < (back ? 7 : 5); i++) { const u = (i + .6) / (back ? 7 : 5), L = [2, 4, 6, 8].map((j) => L2(Lx[j], Rx[8 - j], u)); strands.push([L, old ? .01 : .015, old ? C.hairS : C.hairL, .85]); }
  // the part and the streams of hair on the crown
  if (!small) for (const lon of old ? [-70, -48, -26, 26, 48, 70, 110, -110, 150, -150] : [-64, -40, 34, 58, 108, -108, 145, -145]) { const L = [.12, .4, .7, .94].map((u) => S.at3(lon * lerp(.35, 1, u), lerp(S.up + .03, S.hem(lon) - .015, u), .004)); if (Math.min(...L.map((p) => p[2])) > .02) hi.push([L, old ? .01 : .018, old ? C.hairS : C.hairL, .9]); }
  const pt = [.0, .5, 1].map((u) => S.at3(0, lerp(S.up + .02, -.36, u), .004)); if (pt[1][2] > .05) hi.push([pt, .012, old ? C.hairS : mix(C.hairS, INK, .5), 1]);
  if (!old) ROSA_LOCKS.forEach(([L, w, h]) => { const q = lockOf(T, L, w, { xyz: true, ws: [.7, 1, .95, .95, .6, .06], sway: 1.4 }); (q.z > .0 ? F : B).push(q.d); if (h && !small && q.z > -.12) (q.z > 0 ? hi : strands).push([q.H, .017], [q.H.map(([x, y]) => [x - .03 * k * lt, y + .01 * k]), .008]); });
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
  return { back: tailB + mass(T, [massD, ...B], strands), mid: "", front: mass(T, F, hi), shade: S.front.d, tail, _: m && "" };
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
