//HEADER//
import * as IZ from "../../legend-iz-look.mjs";
import { logHead, logLeg } from "../../limbs.mjs";
import * as HA from "./iz-hands.mjs";
import { comb as combArt, leaf } from "./iz-held.mjs";
const { M, E, clamp, lerp, hash, uid } = IZ, { path, sample, tubePts, taperLine, ink, mixc, f1, smooth } = HA, D = Math.PI / 180;
const ss = (a, b, v) => smooth((v - a) / (b - a)), lw = (k) => clamp(0.0185 * k, 3.5, 12);

// ===================================================================  THE FACE
// bi / bo / by: brows' inner end, outer end, all (hh up) | fur: frown | lid: how open | low: lower lid pushed up | sh: a shut eye's curve (+ = smiling) | sm: mouth corners up (hh) | op: open | wd: width | pu: pursed | te: upper teeth | cl: teeth shut | ch: smile crease | bl: blush | brim: water on the lid | tr: a wet track | puff: cheeks round | pp: pupil size
const NEU = { bi: 0, bo: 0, by: 0, fur: 0, lid: 1, low: 0, sh: 0, sm: 0.005, op: 0, wd: 1, pu: 0, te: 0, cl: 0, ch: 0, bl: 0.35, brim: 0, tr: 0, puff: 0, pp: 1 };
const X = (o) => ({ ...NEU, ...o });
export const HIM_EXPR = {
  neutral: X({}), bliss: X({ bi: 0.03, by: 0.012, lid: 1.04, low: 0.26, sm: 0.034, wd: 0.98, ch: 0.6, bl: 0.95, brim: 1, tr: 1 }),
  sink: X({ bi: 0.038, by: 0.004, lid: 0.9, low: 0.34, sm: 0.044, wd: 1.05, ch: 0.9, bl: 1, brim: 1, tr: 0.7 }),
  talkLove: X({ bi: 0.03, by: 0.008, lid: 1, low: 0.18, sm: 0.032, op: 0.2, wd: 1, te: 0.8, ch: 0.5, bl: 0.75, brim: 0.8 }),
  sniffed: X({ bi: 0.026, by: 0.014, lid: 0.46, low: 0.1, sm: 0.02, op: 0.09, wd: 0.85, bl: 0.95, brim: 0.4 }),
  touched: X({ bi: 0.046, by: 0.012, lid: 1.04, low: 0.2, sm: 0.03, op: 0.12, te: 0.5, wd: 0.95, ch: 0.5, bl: 0.8, brim: 1 }),
  open: X({ bi: 0.022, by: 0.012, lid: 0.84, low: 0.06, sm: 0.008, op: 0.85, wd: 0.92, te: 0.7, bl: 0.5 }),
  stop: X({ bi: 0.004, by: 0.03, lid: 1.18, sm: 0, op: 0.42, wd: 0.84, te: 0.6, bl: 0.3 }),
  listen: X({ bi: 0.03, bo: -0.012, by: 0.012, lid: 1.12, sm: 0.022, op: 0.1, wd: 0.92, te: 0.4, ch: 0.25, bl: 0.35 }),
  smile: X({ bi: 0.026, by: 0.006, lid: 0.96, low: 0.2, sm: 0.04, op: 0.16, te: 1, wd: 1.06, ch: 0.8, bl: 0.7, brim: 0.15 }),
  frozen: X({ bi: 0.03, by: 0.01, lid: 1.32, low: 0, sm: 0.04, op: 0.16, te: 1, wd: 1.06, ch: 0.8, bl: 0.25, brim: 1, pp: 0.84 }),
  dread: X({ bi: 0.055, by: 0.012, lid: 1.24, sm: -0.018, op: 0.26, wd: 0.84, te: 0.5, bl: 0.1, brim: 0.8, pp: 0.9 }),
  torn: X({ bi: 0.06, by: 0, fur: 0.8, lid: 1.06, low: 0.1, sm: -0.024, op: 0.1, wd: 0.84, te: 0.4, bl: 0.2, brim: 1 }),
  decide: X({ bi: -0.012, by: -0.022, fur: 1, lid: 0.72, low: 0.3, sm: -0.012, wd: 0.86, bl: 0.2, brim: 0.3 }),
  blow: X({ by: 0.012, bi: 0.012, lid: 0.86, low: 0.1, pu: 1, op: 0.12, wd: 0.4, puff: 1, bl: 0.5 }),
  wonder: X({ bi: 0.026, by: 0.034, lid: 1.2, sm: 0.012, op: 0.26, wd: 0.76, te: 0.4, bl: 0.5 }),
  awe: X({ bi: 0.034, by: 0.04, lid: 1.22, sm: 0.006, op: 0.4, wd: 0.7, te: 0.4, bl: 0.4 }),
  longing: X({ bi: 0.05, by: 0.006, lid: 0.96, low: 0.12, sm: 0.012, op: 0.12, wd: 0.84, te: 0.3, bl: 0.6, brim: 0.9 }),
  recoil: X({ bi: 0.04, by: 0.045, lid: 1.4, sm: -0.02, op: 0.85, wd: 0.95, te: 1, bl: 0, pp: 0.6 }),
  run: X({ bi: 0.046, by: 0.006, fur: 0.7, lid: 1.24, sm: -0.016, op: 0.66, wd: 0.98, te: 1, bl: 0.3 }),
  scared: X({ bi: 0.058, by: 0.012, fur: 0.3, lid: 1.28, sm: -0.028, op: 0.3, wd: 1, te: 1, bl: 0, brim: 0.4, pp: 0.8 }),
  down: X({ bi: 0.044, lid: 0.44, low: 0.05, sm: -0.018, wd: 0.82, bl: 0.35, brim: 0.6 }),
  shame: X({ bi: 0.06, fur: 0.7, lid: 0.32, low: 0.12, sm: -0.03, op: 0.08, wd: 0.82, te: 0.3, bl: 0.6, brim: 1, tr: 0.8 }),
  push: X({ bi: 0.03, by: -0.03, fur: 1, lid: 0.16, low: 0.3, sh: -0.2, sm: -0.018, op: 0.34, wd: 1.12, cl: 1, te: 1, bl: 0.7, brim: 1, tr: 1 }),
  scream: X({ bi: 0.056, by: -0.012, fur: 1, lid: 0.4, low: 0.32, sm: -0.02, op: 1.35, wd: 1.12, te: 1, bl: 0.7, brim: 1, tr: 1 }),
  old: X({ bi: 0.03, by: 0, lid: 0.78, low: 0.1, sm: 0.004, wd: 0.92, bl: 0.2 }),
  smileShut: X({ bi: 0.034, by: 0.006, lid: 0, sh: 0.15, sm: 0.034, wd: 1, ch: 0.6, bl: 0.6, brim: 0.3 }),
  blissOld: X({ bi: 0.034, by: 0.01, lid: 0, sh: 0.55, sm: 0.036, wd: 0.98, ch: 0.8, bl: 0.9, brim: 0.7, tr: 1 }),
};
function exprOf(e) {
  const one = (n) => { const r = typeof n === "object" ? { ...(HIM_EXPR[n.name ?? "neutral"]), ...n } : HIM_EXPR[n]; if (!r) throw new Error(`iz-him: no expr "${n}" (have ${Object.keys(HIM_EXPR).join(", ")})`); return r; };
  if (e && typeof e === "object" && e.from) { const a = one(e.from), b = one(e.to), u = clamp(e.u ?? 0), r = {}; for (const q of Object.keys(NEU)) r[q] = lerp(a[q], b[q], u); return r; }
  return one(e ?? "neutral");
}
export function blinkAt(t, seed = 1) { const S = 3.3, i = Math.floor(t / S); let v = 0; for (const j of [i - 1, i]) { const t0 = (j + 0.1 + 0.78 * hash(seed * 3.1 + j * 7.7)) * S, u = (t - t0) * 30; if (u > 0 && u < 8) v = Math.max(v, u < 3 ? smooth(u / 3) : 1 - smooth((u - 3.6) / 4.4)); } return v; }

// key drawings at yaw 0 / 38 / 62 (faces right), one quadratic through the three
const K3 = (a, b, c) => (y) => { const l0 = (y - 38) * (y - 62) / (38 * 62), l1 = y * (y - 62) / (38 * -24), l2 = y * (y - 38) / (62 * 24); return a.map((p, i) => p.map((v, j) => v * l0 + b[i][j] * l1 + c[i][j] * l2)); };
const K1 = (a, b, c) => { const f = K3([[a]], [[b]], [[c]]); return (y) => f(y)[0][0]; };
const FACE = K3(
  [[0, -.4], [.21, -.37], [.315, -.22], [.328, -.04], [.322, .11], [.3, .275], [.228, .412], [.115, .484], [0, .5], [-.115, .484], [-.228, .412], [-.3, .275], [-.322, .11], [-.328, -.04], [-.315, -.22], [-.21, -.37]],
  [[.08, -.42], [.24, -.36], [.318, -.22], [.312, -.045], [.338, .085], [.316, .255], [.278, .398], [.222, .474], [.145, .5], [.045, .485], [-.085, .418], [-.222, .305], [-.264, .12], [-.275, -.05], [-.22, -.24], [-.1, -.37]],
  [[.12, -.42], [.27, -.36], [.337, -.22], [.32, -.045], [.342, .085], [.326, .25], [.306, .395], [.268, .476], [.2, .5], [.09, .482], [-.045, .408], [-.165, .295], [-.205, .12], [-.21, -.05], [-.16, -.24], [-.04, -.38]]);
const HAIRF = K3(   // the parted front hair: outer edge near ear -> crown -> far ear, then the hairline back
  [[-.368, .12], [-.432, -.08], [-.412, -.28], [-.285, -.44], [0, -.518], [.285, -.44], [.412, -.28], [.432, -.08], [.368, .12], [.336, .03], [.33, -.1], [.262, -.225], [.13, -.3], [0, -.352], [-.13, -.3], [-.262, -.225], [-.33, -.1], [-.336, .03]],
  [[-.3, .14], [-.478, -.04], [-.485, -.26], [-.35, -.445], [-.05, -.522], [.2, -.462], [.338, -.33], [.378, -.17], [.35, -.02], [.325, -.04], [.322, -.14], [.3, -.235], [.255, -.3], [.195, -.345], [.075, -.285], [-.085, -.2], [-.185, -.07], [-.215, .06]],
  [[-.23, .15], [-.462, 0], [-.512, -.2], [-.405, -.42], [-.11, -.522], [.16, -.47], [.318, -.35], [.374, -.2], [.352, -.05], [.333, -.06], [.332, -.15], [.318, -.24], [.292, -.305], [.255, -.345], [.145, -.285], [.01, -.19], [-.075, -.05], [-.115, .08]]);
const HAIRB = K3(   // the mass behind the neck
  [[-.4, -.1], [-.4, .1], [-.3, .24], [0, .28], [.3, .24], [.4, .1], [.4, -.1], [0, -.3]], [[-.47, -.1], [-.44, .1], [-.34, .25], [-.12, .29], [.12, .22], [.3, .08], [.34, -.1], [0, -.3]], [[-.5, -.1], [-.46, .1], [-.36, .24], [-.16, .28], [.04, .2], [.2, .06], [.3, -.1], [0, -.3]]);
const VINE = K3([[-.44, -.13], [-.3, -.315], [0, -.42], [.3, -.315], [.44, -.13]], [[-.49, .0], [-.365, -.215], [-.08, -.385], [.2, -.405], [.385, -.235]], [[-.505, .06], [-.405, -.16], [-.14, -.355], [.14, -.415], [.365, -.29]]);
const EYEN = { x: K1(-.152, .005, .1), w: K1(.099, .099, .088) }, EYEF = { x: K1(.152, .24, .283), w: K1(.099, .073, .041) };
const BRN = { x: K1(-.158, -.008, .09), w: K1(.108, .106, .096) }, BRF = { x: K1(.158, .245, .287), w: K1(.108, .078, .042) };
const MOX = K1(0, .148, .222), MOW = K1(.108, .094, .07), NOB = K1(.02, .155, .225), NOT = K1(.0, .245, .372), NOU = K1(.045, .19, .285);
const EAR = K1(-.338, -.27, -.2), LOOPN = K1(-.376, -.312, -.235), LOOPF = K1(.376, .33, .25);

const PROF = [[-.06, -.3], [.16, -.38], [.285, -.27], [.33, -.13], [.342, -.06], [.316, .0], [.358, .08], [.41, .152], [.398, .186], [.342, .2], [.336, .225], [.354, .262], [.348, .29], [.312, .3], [.342, .314], [.338, .35], [.312, .38], [.334, .425], [.315, .482], [.23, .508], [.08, .478], [-.075, .39], [-.145, .255], [-.15, .06]];

// a tied loop of hair (mizura): two bulbs and a pale cord. top = [x, y] local
function loop(L, w, o) {
  const { P, k, x, y, s = 1, sw = 0, grey } = o, G = (p) => { const X0 = p[0] * s, Y0 = p[1] * s, a = sw * D * clamp(Y0 / 0.4, 0, 1.2); return [x + X0 * Math.cos(a) - Y0 * Math.sin(a), y + X0 * Math.sin(a) + Y0 * Math.cos(a), ...p.slice(2)]; };
  const lo = [[-.03, .25], [-.105, .32], [-.122, .42], [-.075, .505], [.015, .525], [.1, .475], [.118, .375], [.085, .295], [.03, .25]], up = [[-.02, -.075], [-.115, -.03], [-.15, .07], [-.12, .175], [-.045, .245], [.045, .245], [.125, .175], [.148, .06], [.105, -.04], [.03, -.08]];
  const b = (Q, hi) => { const d = P(Q.map(G)); return `<path d="${d}" fill="${M.hair}"/><path d="${P(hi[0].map(G))}" fill="${M.sheen}" opacity=".75"/><path d="${P(hi[1].map(G))}" fill="${M.hairS}" opacity=".9"/>` + ink(d, w); };
  L.push(P(lo.map(G)), P(up.map(G)));
  return b(lo, [[[.03, .3], [.085, .36], [.085, .44], [.045, .49], [.062, .42], [.055, .35]], [[-.02, .3], [-.07, .37], [-.065, .45], [-.03, .41]]]) + b(up, [[[.05, -.045], [.108, .0], [.118, .09], [.075, .18], [.082, .08]], [[-.03, .02], [-.085, .08], [-.07, .17], [-.03, .11]]]) +
    (grey ? taperLine([[.0, -.06], [.03, .05], [.0, .2]].map(G).map(o.T), 0.018 * k, { col: M.robe, a: 0.4, b: 0.5 }) : "") +
    [[-.075, .222, .075, .222], [-.07, .262, .07, .262]].map((c) => { const q = P([[c[0], c[1]], [0, c[1] + .022], [c[2], c[3]]].map(G), false); return `<path d="${q}" fill="none" stroke="${E.ink}" stroke-width="${f1(.034 * k + w * 1.1)}" stroke-linecap="round"/><path d="${q}" fill="none" stroke="${M.tunicL}" stroke-width="${f1(.034 * k)}" stroke-linecap="round"/>`; }).join("");
}

export function himHead(o) {
  const k = o.k ?? 300, yaw0 = ((o.yaw ?? 0) + 540) % 360 - 180, m = (Math.abs(yaw0) === 180 ? 1 : yaw0 || (o.mir ? -1 : 1)) < 0 ? -1 : 1, yaw = Math.abs(yaw0), pit = clamp(o.pitch ?? 0, -30, 34), t = o.t ?? 0, sd = o.seed ?? 1, w = lw(k), roll = (o.roll ?? 0) * D, cr = Math.cos(roll), sr = Math.sin(roll), x0 = o.x, y0 = o.y, age = clamp(o.age ?? 0);
  const T = (p) => { const X1 = p[0] * m * k, Y1 = p[1] * k; return [x0 + X1 * cr - Y1 * sr, y0 + X1 * sr + Y1 * cr, ...p.slice(2)]; }, P = (Q, c = true) => path(Q.map(T), c), W = (p) => [p[0], p[1] + 0.0042 * pit * Math.max(0, 1 - (p[1] / .56) ** 2), ...p.slice(2)], PW = (Q, c) => P(Q.map(W), c);
  const e = exprOf(o.expr), blind = (o.eyes ?? "see") === "blind", talk = clamp(o.talk ?? 0), bk = clamp(o.blink ?? (o.noBlink ? 0 : blinkAt(t, sd))), open = Math.max(0, e.lid * (1 - bk)), op = Math.max(e.op, talk * 0.62) + (talk ? 0.1 * talk * Math.sin(t * 23) : 0);
  // the blind look: level into the dark, both the same way, a tiny slow drift; in the light the eyes go where look says
  const lk = o.look ?? [0, 0], dr = [0.05 * Math.sin(t * 0.9 + sd) + 0.03 * Math.sin(t * 2.3), 0.03 * Math.sin(t * 0.7 + 2)], look = blind ? [lk[0] * m + dr[0], lk[1] * 0.12 + dr[1]] : [lk[0] * m + dr[0] * 0.3, lk[1]];
  const li = o.light ?? { kind: "blue" }, flame = li.kind === "flame", src = li.from ? [(li.from[0] - x0) * m, li.from[1] - y0] : flame ? [0.4, 1] : [0.6, -0.8], sl = Math.hypot(src[0], src[1]) || 1, sx = src[0] / sl, sy = src[1] / sl, sway = (o.sway ?? 0) + 2.2 * Math.sin(t * 1.5 + sd) - (o.roll ?? 0) * m * 0.55;
  const skin = M.skin, skS = M.skinS, rimL = [], vine = o.vine !== false, cb = o.comb === null ? null : { teeth: 9, ...(o.comb ?? {}) }, at = {}, id = uid("f");
  let back = "", front = "";
  const strand = (Q, wd = .012, col = M.sheen, op1 = .8) => taperLine(Q.map(T), Math.max(1.6, wd * k), { col, a: 0.4, b: 0.5, op: op1 });
  const wreath = (V, n = 13, sgn = 1) => { const C = sample(V, 5), N = C.length - 1; let s = `<path d="${path(tubePts(C.map(T), () => .0165 * k + w * .75))}" fill="${E.ink}"/><path d="${path(tubePts(C.map(T), () => .0165 * k))}" fill="${M.leaf}"/>`; for (let i = 0; i < n; i++) { const j = Math.round((i + .4) / n * N), p = T(C[Math.min(N, j)]), q = T(C[Math.min(N, j + 1)]), r = T(C[Math.max(0, j - 1)]), h = hash(i * 3.7 + 11), a = Math.atan2(q[1] - r[1], q[0] - r[0]) / D; s += leaf(p[0], p[1], k * (.098 + .035 * h), a + (i % 2 ? 1 : -1) * (38 + 30 * h) * sgn + 3 * Math.sin(t * 1.9 + i) + (sway * 0.6), { dark: h > .62 }); } return s; };
  const combAt = (x, y, ang, size = .25) => { const p = T(W([x, y])), c = combArt({ x: p[0], y: p[1], size: size * k, ang: (ang * m) + (o.roll ?? 0), teeth: cb.teeth, snap: cb.snap }); at.comb = c.at; return c.svg; };
  const headInk = (d) => ink(d, w), tearOn = (ex, ey, hw, sgn, b, tr) => {   // water on the lower lid, then one wet track
    let s = ""; if (b > 0.03) { const L = [[ex - hw * .8, ey + .02], [ex - hw * .2, ey + .04], [ex + hw * .5, ey + .036], [ex + hw * .92, ey + .01], [ex + hw * .5, ey + .036 + .012 * b], [ex - hw * .1, ey + .04 + .014 * b], [ex - hw * .65, ey + .03 + .007 * b]]; s += `<path d="${PW(L)}" fill="${E.tear}" opacity=".95"/>`; }
    if (tr > 0.03) { const x1 = ex + hw * .35 * sgn, l = .06 + .2 * tr, wob = .008 * Math.sin(t * 3 + sgn), Q = [[x1, ey + .045], [x1 + .006 + wob, ey + .045 + l * .5], [x1 - .004, ey + .045 + l]].map(W).map(T); s += `<path d="${path(tubePts(sample(Q, 4), (u) => k * (.0036 + .0165 * u ** 5)))}" fill="${E.tear}" opacity=".92"/><path d="${path(tubePts(sample(Q.map(([a, b2]) => [a - .004 * k, b2]), 4).slice(4), (u) => k * .0036))}" fill="#fff" opacity=".9"/>`; } return s; };

  function eye(cx, cy, hw, d, prof) {   // d = which way the outer corner lies; hand-cut lids that close onto one curve
    const ho = .066, sc = o.eyeScale ?? 1, H = ho * sc, up0 = [[-1, .3], [-.68, -.42], [-.12, -.96], [.5, -.8], [1, -.08]], lo0 = [[.62, .5], [.02, .72], [-.6, .62]], shut = (u) => .34 - e.sh * .85 * (1 - u * u) + (1 - u * u) * .1, op1 = clamp(open, 0, 1.5), lowU = e.low * .55;
    const U = up0.map(([u, v], i) => [u, i === 0 || i === 4 ? lerp(shut(u), v, Math.min(1, op1)) : lerp(shut(u), v, op1)]), Lw = lo0.map(([u, v]) => [u, lerp(shut(u), v * (1 - lowU), Math.min(1, op1 * 1.15))]), q = ([u, v, c]) => W([cx + u * hw * d, cy + v * H, ...(c ? [c] : [])]), tq = (L) => L.map(q).map(T);
    const outline = [[...U[0], 1], ...U.slice(1, 4), [...U[4], 1], ...Lw], idE = uid("e"), dE = path(tq(outline)); let s = "";
    if (op1 > 0.06) {
      const ix = clamp(look[0], -1, 1) * .44 * (hw / .099), iy = clamp(look[1], -1, 1) * .34, irx = .051 * sc * (prof ? .5 : Math.max(.5, hw / .099)), iry = .054 * sc, C0 = W([cx + ix * .086, cy + (iy - .1) * H]), pr = (blind ? .76 : .55) * e.pp, el = (dx, dy, a, b, f, x = "") => { const c = T([C0[0] + dx, C0[1] + dy]); return `<ellipse cx="${f1(c[0])}" cy="${f1(c[1])}" rx="${f1(a * k)}" ry="${f1(b * k)}" fill="${f}" ${x}/>`; };
      s += `<clipPath id="${idE}"><path d="${dE}"/></clipPath><path d="${dE}" fill="${mixc(E.white, skin, .1)}"/><g clip-path="url(#${idE})">` + el(0, 0, irx * 1.09, iry * 1.09, E.ink) + el(0, 0, irx, iry, E.iris) + el(0, iry * .34, irx * .78, iry * .56, mixc(E.iris, M.combD, .62)) + el(0, iry * .56, irx * .5, iry * .28, mixc(E.iris, M.comb, .62)) + el(0, 0, irx * pr, iry * pr, E.pupil) +
        `<path d="${path(tq([[-1.1, .3], [-.68, -.42], [-.12, -.96], [.5, -.8], [1.1, -.08], [1, .16], [.5, -.42], [-.1, -.56], [-.7, .05]].map(([u, v]) => [u, lerp(shut(u), v, op1)])))}" fill="${skS}" opacity=".5"/>` +
        el(irx * .3 * sx - (m < 0 ? -.012 : .012) * 0, -iry * .36, irx * .27, iry * .24, E.glint) + el(-irx * .34, iry * .4, irx * .17, iry * .13, blind ? E.tear : flame ? E.flame : E.glint, `opacity="${blind ? .85 : .8}"`) + `</g>`;
    }
    // the lashes: thick over the middle, a small wing outside
    const UL = [U[0], U[1], U[2], U[3], U[4], [1.16, lerp(shut(1) + .1, U[4][1] + .12, Math.min(1, op1))]], C = sample(tq(UL), 4), uw = (v) => .5 * k * (.0085 + .0165 * Math.sin(Math.PI * clamp(.1 + v * .78))) * (v > .9 ? 1 - (v - .9) * 8 : 1);
    s += `<path d="${path(tubePts(C, uw, { tip: false }))}" fill="${E.ink}"/>`;
        s += taperLine(tq([[1, .02 + U[4][1]], ...Lw, [-.82, lerp(shut(.8), .5, Math.min(1, op1))]].slice(0, op1 > 0.06 ? 5 : 0).concat(op1 > 0.06 ? [] : [[1, shut(1)], [1.05, shut(1)]])), .0105 * k, { col: mixc(skS, E.ink, .55), a: .2, b: .5 });
    if (op1 > .3) s += taperLine(tq([[-.72, -.98 * op1 - .1], [-.1, -1.36 * op1 - .02], [.55, -1.18 * op1 - .02], [1.0, -.5 * op1 - .1]]), .009 * k, { col: mixc(skS, E.ink, .3), a: .4, b: .4 });   // the crease
    s += taperLine(tq([[-.55, 1.12 - e.low * .2], [.1, 1.34 - e.low * .2], [.7, 1.08 - e.low * .2]]), .008 * k, { col: skS, a: .4, b: .5, op: .6 + .4 * age });
    return s;
  }
  function brow(cx, hw, d) { const y = -.09 - e.by, Q = [[cx - hw * d, y + .022 - e.bi], [cx - hw * .35 * d, y - .006 - e.bi * .55], [cx + hw * .4 * d, y - .02 - e.bo * .6], [cx + hw * 1.04 * d, y + .016 - e.bo]].map(W).map(T); return `<path d="${path(tubePts(sample(Q, 4), (u) => k * .5 * (.026 + .026 * Math.sin(Math.PI * clamp(.24 + u * .66))) * (u > .75 ? 1 - (u - .75) * 2.6 : u < .14 ? .5 + u * 3.6 : 1) * (hw < .06 ? .8 : 1), { tip: false }))}" fill="${M.hair}"/>`; }
  function mouth(cx, hw0, y = .306) {
    const hw = 1.08 * hw0 * e.wd * (1 - .3 * talk * Math.abs(Math.sin(t * 9))), sm = e.sm, H = .088 * op, far = K1(1, .82, .66)(Math.min(yaw, 62)), q = (u, v) => W([cx + (u > 0 ? u * far : u) * hw, y + v]), Tq = (L) => L.map((p) => [...q(p[0], p[1]), ...(p[2] ? [1] : [])]).map(T); let s = "";
    const lipC = mixc(skin, M.lip, .2), lipD = mixc(skin, M.lip, .3);
    if (e.pu > .5) { const R = .026, C = q(0, .006), c = T(C); return `<path d="${path(Array.from({ length: 10 }, (_, i) => { const a = i / 10 * 2 * Math.PI; return T([C[0] + Math.cos(a) * R * 1.5, C[1] + Math.sin(a) * R * 1.55]); }))}" fill="${lipC}" stroke="${E.ink}" stroke-width="${f1(w * .55)}"/><ellipse cx="${f1(c[0])}" cy="${f1(c[1])}" rx="${f1(R * .62 * k)}" ry="${f1(R * .7 * k)}" fill="${M.throat}"/>` + taperLine(Tq([[-.9, -.03], [-.75, .0], [-.8, .035]]), w * .5, { a: .3, b: .3 }); }
    const up = [[-1, -sm, 1], [-.5, -sm * .35 - H * .12 + .004], [-.12, -H * .22 + .003], [0, -H * .2 + .007], [.12, -H * .22 + .003], [.5, -sm * .35 - H * .12 + .004], [1, -sm, 1]], lo = [[.72, -sm * .55 + H * .55 + .004], [.36, H * 1.02 + .01], [0, H * 1.18 + .013], [-.36, H * 1.02 + .01], [-.72, -sm * .55 + H * .55 + .004]];
    if (k > 170) { s += `<path d="${path(Tq([[-.8, -sm * .8, 1], [-.34, -.02 - H * .2 + .004], [-.1, -.026 - H * .2 + .004], [0, -.017 - H * .2 + .004], [.1, -.026 - H * .2 + .004], [.34, -.02 - H * .2 + .004], [.8, -sm * .8, 1], ...lo.map((p) => [p[0] * .9, p[1] + .002])]))}" fill="${lipD}" opacity=".8"/>` + `<path d="${path(Tq([[-.74, -sm * .4 + H * .5 + .003], [-.36, H * 1.02 + .006], [0, H * 1.18 + .008], [.36, H * 1.02 + .006], [.74, -sm * .4 + H * .5 + .003], [.4, H * 1.1 + .034], [0, H * 1.22 + .042], [-.4, H * 1.1 + .034]]))}" fill="${lipC}"/>`; }
    if (H > .006) {
      const idm = uid("m"), d = path(Tq([...up, ...lo])); s += `<clipPath id="${idm}"><path d="${d}"/></clipPath><path d="${d}" fill="${M.throat}"/><g clip-path="url(#${idm})">`;
      if (!e.cl && H > .03) s += `<path d="${path(Tq([[-.6, H * 1.25 + .02], [-.3, H * .72], [0, H * .64 + .006], [.3, H * .72], [.6, H * 1.25 + .02]]))}" fill="${mixc(M.lip, M.throat, .3)}"/>`;
      const te = Math.max(e.te, talk * .8); if (te > .05) { const h = e.cl ? H * 1.3 + .03 : Math.min(.034, .012 + H * .34) * te; s += `<path d="${path(Tq([[-1, -sm - .02, 1], [1, -sm - .02, 1], [.86, -sm * .5 + h * .7], [.4, h + .0], [0, h + .004], [-.4, h], [-.86, -sm * .5 + h * .7]]))}" fill="${E.white}"/>`; if (e.cl) s += taperLine(Tq([[-.95, -sm * .4 + H * .24], [0, H * .46], [.95, -sm * .4 + H * .24]]), w * .5, { a: .2, b: .2 }) + [-.62, -.32, 0, .32, .62].map((u) => taperLine(Tq([[u, -.02], [u, H * 1.3]]), w * .34, { a: 0, b: 0, col: mixc(skS, E.ink, .3) })).join(""); }
      s += `</g>` + ink(d, w * .72, { swell: .15 });
    } else s += `<path d="${path(tubePts(sample(Tq(up), 4), (u) => w * (.24 + .3 * Math.sin(Math.PI * u)), { tip: false }))}" fill="${E.ink}"/>`;
    for (const g of [-1, 1]) if (g < 0 || yaw < 50) s += taperLine(Tq([[g * 1.0, -sm - .008], [g * 1.13, -sm - .002 + (sm < 0 ? .016 : 0)], [g * 1.12, -sm + .02]]), w * .6, { a: .2, b: .5 });
    if (e.ch > .15 || age) for (const g of [-1, 1]) if (g < 0 || yaw < 44) { const r = Math.max(e.ch, age * .55); s += taperLine(Tq([[g * 1.16, -.085 - .01 * r], [g * 1.36, -.045], [g * 1.38, .0 + .01 * r]]), w * .5 * r, { col: mixc(skS, E.ink, age * .35), a: .5, b: .5 }); }
    at.mouth = T(q(0, H * .5)).slice(0, 2); return s;
  }
  const blush = (cx, cy, r, sq = 1) => { const g = uid("b"), c = T(W([cx, cy])); return e.bl < .05 ? "" : `<radialGradient id="${g}"><stop offset="0" stop-color="${M.blush}" stop-opacity="${f1(e.bl * 6.5) / 10}"/><stop offset="1" stop-color="${M.blush}" stop-opacity="0"/></radialGradient><ellipse cx="${f1(c[0])}" cy="${f1(c[1])}" rx="${f1(r * sq * k)}" ry="${f1(r * .72 * k)}" fill="url(#${g})"/>`; };
  // skin with its cel tones: shadow on the side away from the light, a warm lit edge from the flame; what = the features
  const faceArt = (F, inner, hl) => {
    const d = PW(F), cx = flame ? .055 : .034, off = T([sx * cx, sy * cx]), o0 = T([0, 0]), dx = f1(off[0] - o0[0]), dy = f1(off[1] - o0[1]); let s = `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${mixc(skin, skS, flame ? .85 : .62)}"/><g clip-path="url(#${id})"><path d="${d}" transform="translate(${dx} ${dy})" fill="${skin}"/>`;
    if (flame) s += `<path d="${d}M-9000,-9000H9000V9000H-9000Z" fill-rule="evenodd" transform="translate(${f1(-(off[0] - o0[0]) * .75)} ${f1(-(off[1] - o0[1]) * .75)})" fill="${M.skinL}" opacity=".9"/>`;
    if (hl) s += `<path d="${PW(hl)}" fill="${skS}" opacity=".5"/>`;   // the shadow under the fringe
    return s + inner + `</g>`;
  };

  if (yaw < 66) {   // ------------------------------------------------ front and three-quarter
    let F = FACE(yaw); const pf = e.puff, tk = op * .035;
    F = F.map(([a, b], i) => [a + (i >= 10 && i <= 12 ? -1 : i >= 4 && i <= 6 ? 1 : 0) * pf * .032 * (i === 11 || i === 5 ? 1.25 : .9) * (1) - age * (i >= 10 && i <= 12 ? -.014 : i >= 4 && i <= 6 ? .014 : 0), b + (i >= 6 && i <= 10 ? tk * (i === 8 ? 1 : .75) : 0)]);
    const Hf = HAIRF(yaw).map((p, i) => i >= 9 ? W(p) : p), Hb = HAIRB(yaw), ey = .028, xn = EYEN.x(yaw), xf = EYEF.x(yaw), wn = EYEN.w(yaw), wf = EYEF.w(yaw), hf = P(Hf.map((p, i) => i === 13 || i === 0 || i === 8 ? [...p, 1] : p)), hb = P(Hb);
    rimL.push(hf, hb); const lnX = LOOPN(yaw), lfX = LOOPF(yaw), hang = .005 * pit * .3, sx1 = K1(1, 1, 1)(yaw);
    const lp = (x, s, g) => loop(rimL, w, { P, T, k, x, y: .1 + hang, s: s * .84, sw: sway, grey: g });
    const near = lp(lnX, 1, age > .5), far = lp(lfX, .96, false);
    back = `<path d="${hb}" fill="${M.hairS}"/>` + headInk(hb) + (yaw > 14 ? far : "");
    const earA = (x, s) => { const Q = [[x + .05 * s, -.02], [x - .02 * s, -.035], [x - .062 * s, .03], [x - .05 * s, .13], [x - .012 * s, .2], [x + .05 * s, .19]], d = PW(Q); return `<path d="${d}" fill="${mixc(skin, skS, .25)}"/>` + ink(d, w * .9) + taperLine([[x - .028 * s, .03], [x - .012 * s, .08], [x - .026 * s, .13]].map(W).map(T), w * .55, { col: mixc(skS, E.ink, .5) }); };
    const nb = NOB(yaw), nt = NOT(yaw), nu = NOU(yaw), nv = ss(4, 24, yaw), nose = () => {
      const tip = [nt, .16 + .001 * pit], und = [nu, .196], br = [nb + .01, -.012], mid = [lerp(nb, nt, .42) + .004, .085], wing = [nu - K1(.09, .075, .07)(yaw), .18];
      let s = `<path d="${PW([[...br, 1], mid, tip, [lerp(nt, nu, .4), .194], und, [nu - .035, .15], [nb - .01, .06]])}" fill="${skin}"/>`;
      s += `<path d="${PW([[nb - .008, .03, 1], [lerp(nb, nt, .4) - .02, .1], [nt - .035 - .02 * nv, .155], [nu - .03, .19], [wing[0] + .005, .175], [lerp(nb, nt, .3) - .038, .1]])}" fill="${skS}" opacity="${f1((flame ? .5 : .32) * 10) / 10}"/>`;
      if (nv > .02) s += taperLine([br, mid, tip, [nt - .008, .187], und].map(W).map(T), w * (.35 + .4 * nv), { a: .45, b: .15, op: nv });
      s += taperLine([[wing[0] + .012, .155], [wing[0] - .006, .178], [wing[0] + .022, .194]].map(W).map(T), w * .6, { a: .3, b: .4 }) + taperLine([[nu - .03, .191], [nu - .006, .201], [nu + .02, .192]].map(W).map(T), w * .68, { a: .3, b: .3 });
      if (nv < .98) s += `<g opacity="${f1((1 - nv) * 10) / 10}">${taperLine([[.052, .155], [.07, .178], [.044, .194]].map(W).map(T), w * .6, { a: .3, b: .4 })}</g>`;
      return s; };
    const near2 = Hf.slice(9).map((p) => [p[0], p[1]]), fr = [...near2.map((p) => [p[0] + (p[0] > nb ? -.012 : .016), p[1] + .034]), ...near2.slice().reverse().map((p) => [p[0], p[1] - .06])].map(([a, b]) => [a, b - 0.0042 * pit * Math.max(0, 1 - (b / .56) ** 2)]);
    const stub = `<linearGradient id="${id}g" gradientUnits="userSpaceOnUse" x1="${f1(T([.1, .3])[0])}" y1="${f1(T([.1, .3])[1])}" x2="${f1(T([.1, .5])[0])}" y2="${f1(T([.1, .5])[1])}"><stop offset="0" stop-color="${M.hair}" stop-opacity="0"/><stop offset="1" stop-color="${M.hair}" stop-opacity="${age > .5 ? .26 : .18}"/></linearGradient><path d="${PW([F[11].map((v, i) => v + (i ? -.03 : .03)), F[10], F[9], F[8], F[7], F[6], F[5].map((v, i) => v + (i ? .02 : -.03)), [MOX(yaw) + .09, .39], [MOX(yaw), .4], [MOX(yaw) - .1, .385]])}" fill="url(#${id}g)"/>`;
    const neckS = o.noFrown ? "" : e.fur > .1 ? [-1, 1].map((g) => taperLine([[nb + g * .022, -.085], [nb + g * .017, -.052], [nb + g * .024, -.03]].map(W).map(T), w * .55 * e.fur, { col: mixc(skS, E.ink, .5) })).join("") : "";
    const inner = stub + blush(xn - .02, .155, .125) + blush(xf + .012, .155, .125, wf / .086) + (age ? taperLine([[xn - .16, .16], [xn - .11, .24], [xn - .05, .33]].map(W).map(T), w * .5, { col: skS, a: .5, b: .5 }) : "");
    const eyes = eye(xn, ey, wn, -1) + eye(xf, ey, wf, 1) + tearOn(xn, ey, wn, -1, e.brim, o.tears ?? e.tr) + tearOn(xf, ey, wf, 1, e.brim, (o.tears ?? e.tr) * .8) + brow(BRN.x(yaw), BRN.w(yaw), -1) + brow(BRF.x(yaw), BRF.w(yaw), 1) + neckS + (e.puff > .3 ? taperLine([[xn - .12, .2], [xn - .02, .19], [xn + .05, .235]].map(W).map(T), w * .5 * e.puff, { col: skS }) : "");
    front = (yaw <= 14 ? earA(-EAR(yaw), -1) : "") + earA(EAR(yaw), 1) + faceArt(F, inner, fr) + headInk(PW(F)) + `<g clip-path="url(#${id})">${eyes}</g>` + nose() + mouth(MOX(yaw), MOW(yaw));
    // fringe hair over the forehead
    const hid = uid("h"); front += `<clipPath id="${hid}"><path d="${hf}"/></clipPath><path d="${hf}" fill="${M.hair}"/><g clip-path="url(#${hid})">` + `<path d="${P([Hf[1], Hf[2], Hf[3], Hf[4], [Hf[4][0] - .02, -.46], [Hf[3][0] + .06, -.38], [Hf[2][0] + .055, -.22], [Hf[1][0] + .05, -.06]])}" fill="${M.sheen}" opacity=".55"/>` + [0, 1, 2, 3].map((i) => { const pt = Hf[13], b = [Hf[17], Hf[16], Hf[15], Hf[0]][i], q = [lerp(pt[0], b[0], .62), lerp(pt[1], b[1], .45) - .075 - .02 * i]; return strand([[pt[0] - .01, pt[1] - .02 - .02 * i], q, [b[0] - .025 - .012 * i, b[1] - .03]], .012, M.sheen, .7) + ""; }).join("") + [0, 1].map((i) => { const pt = Hf[13], b = [Hf[10], Hf[9]][i]; return strand([[pt[0] + .01, pt[1] - .02 - .02 * i], [lerp(pt[0], b[0], .7), lerp(pt[1], b[1], .4) - .055 - .02 * i], [b[0] + .02, b[1] - .02]], .011, M.sheen, .6); }).join("") + strand([Hf[13], [Hf[13][0] - .03, -.43], [Hf[4][0] + .01, -.52]], .014, M.hairS, 1) + (age > .5 ? strand([[Hf[13][0] - .02, Hf[13][1] - .03], [lerp(Hf[13][0], Hf[16][0], .6), -.32], [Hf[17][0] - .03, .0]], .02, M.robe, 1) + strand([[Hf[13][0] - .03, Hf[13][1] - .06], [lerp(Hf[13][0], Hf[16][0], .75), -.35], [Hf[0][0] - .04, .0]], .014, M.robe, .9) : "") + `</g>` + headInk(hf);
    front += (yaw <= 14 ? far : "") + near + (vine ? wreath(VINE(yaw).map(W)) : "");
    if (cb) { const s = cb.side === "far" ? 1 : -1; if (s < 0) front += combAt(lnX - .005 + .02 * (1 - nv), -.045, 24 + 8 * nv); else front += combAt(lfX, -.045, -24); }
    Object.assign(at, { eyeL: T(W([xn, ey])), eyeR: T(W([xf, ey])), nose: T(W([nt, .18])), chin: T(F[8]), throat: T([MOX(yaw) * .4, .6]), ear: T(W([EAR(yaw), .1])), loop: T([lnX, .3]), brow: T(W([xn, -.1])) });
  } else if (yaw < 110) {   // ------------------------------------------------ profile
    const j = op, F = PROF.map(([a, b], i) => i === 13 ? [a - .075 * Math.min(1, j * 1.6), b + .02 * j, 1] : i >= 14 && i <= 21 ? [a - .03 * j * (i < 20 ? 1 : .4), b + .085 * j * (i < 20 ? 1 : .5)] : i === 12 || i === 11 ? [a, b - .008 * j] : [a, b]).map((p, i) => i >= 11 && i <= 15 && e.pu ? [p[0] + .02 * e.pu, p[1]] : p);
    if (e.puff) for (const i of [16]) F[i] = [F[i][0] + .01, F[i][1]];
    const O = [[-.12, .2], [-.37, .13], [-.492, -.05], [-.478, -.28], [-.3, -.462], [-.02, -.522], [.2, -.458], [.322, -.34], [.338, -.235], [.3, -.215], [.215, -.235], [.12, -.18], [.045, -.08], [.005, .07]].map((p, i) => i >= 9 ? W(p) : p), hf = P(O.map((p, i) => i === 8 || i === 13 ? [...p, 1] : p)); rimL.push(hf);
    const lpN = loop(rimL, w, { P, T, k, x: -.13, y: .1, s: .86, sw: sway, grey: age > .5 }), ex = .215, ey = .028;
    const nb = [[-.36, -.05], [-.33, .16], [-.2, .28], [.0, .26], [0, -.1]], hb = P(nb); rimL.push(hb); back = `<path d="${hb}" fill="${M.hairS}"/>` + headInk(hb);
    const thr = `<path d="${PW([F[12], F[13].slice(0, 2), F[14], [F[14][0] - .02, F[14][1] + .02], [F[13][0] - .02, F[13][1]], [F[12][0] - .01, F[12][1] - .02]])}" fill="${M.throat}"/>`;
    const stub = `<linearGradient id="${id}g" gradientUnits="userSpaceOnUse" x1="${f1(T([.1, .3])[0])}" y1="${f1(T([.1, .3])[1])}" x2="${f1(T([.1, .5])[0])}" y2="${f1(T([.1, .5])[1])}"><stop offset="0" stop-color="${M.hair}" stop-opacity="0"/><stop offset="1" stop-color="${M.hair}" stop-opacity="${age > .5 ? .26 : .18}"/></linearGradient><path d="${PW([[-.1, .3], ...F.slice(15, 22).reverse().map((p) => p.slice(0, 2)), [.25, .39], [.1, .33]])}" fill="url(#${id}g)"/>`, inner = stub + blush(.12, .165, .13);
    const idp = uid("p"), U = clamp(open, 0, 1.4), sh = .012, eT = (u, v) => W([ex + u, ey + v]), up = [[-.075, .012 + sh * (1 - U)], [-.02, lerp(.022, -.036, U)], [.045, lerp(.02, -.046, U)], [.078, lerp(.018, -.022, U)]], front1 = [[.088, .004], [.07, .03 - .012 * e.low]], lo = [[.01, .036 - .02 * e.low], [-.045, .026 - .01 * e.low]], dE = path([[...eT(...up[0]), 1], ...up.slice(1).map((p) => eT(...p)), ...front1.map((p) => eT(...p)), ...lo.map((p) => eT(...p))].map(T));
    let eyeP = ""; if (U > .08) { const c = T(eT(.052 + .012 * look[0], -.006 + .012 * look[1])), el = (rx, ry, f, dx = 0, dy = 0) => `<ellipse cx="${f1(c[0] + dx * k * m)}" cy="${f1(c[1] + dy * k)}" rx="${f1(rx * k)}" ry="${f1(ry * k)}" fill="${f}" transform="rotate(${f1((o.roll ?? 0))} ${f1(c[0])} ${f1(c[1])})"/>`; eyeP = `<clipPath id="${idp}"><path d="${dE}"/></clipPath><path d="${dE}" fill="${mixc(E.white, skin, .1)}"/><g clip-path="url(#${idp})">` + el(.029, .053, E.ink) + el(.025, .048, E.iris) + el(.017, .026, mixc(E.iris, M.combD, .62), 0, .018) + el(.025 * (blind ? .78 : .56) * e.pp, .048 * (blind ? .78 : .56) * e.pp, E.pupil, .003) + el(.007, .012, E.glint, .006, -.018) + `</g>`; }
    eyeP += `<path d="${path(tubePts(sample([[-.095, .016 + .01 * (1 - U)], ...up, [.104, lerp(.03, -.03, U)]].map((p) => T(eT(...p))), 4), (v) => .5 * k * (.012 + .022 * Math.sin(Math.PI * clamp(.2 + v * .7))), { tip: false }))}" fill="${E.ink}"/>` + taperLine([[-.075, .014], ...lo.slice().reverse(), front1[1]].map((p) => T(eT(...p))), .0105 * k, { col: mixc(skS, E.ink, .55), a: .3, b: .3 }) + (U > .3 ? taperLine([[-.06, -.03 * U], [0, -.065 * U], [.06, -.068 * U]].map((p) => T(eT(...p))), .009 * k, { col: mixc(skS, E.ink, .3), a: .4, b: .4 }) : "");
    const bQ = [[.32, -.082 - e.by - e.bi], [.265, -.112 - e.by - e.bi * .6], [.19, -.122 - e.by - e.bo * .6], [.1, -.075 - e.by - e.bo]].map(W).map(T), brP = `<path d="${path(tubePts(sample(bQ, 4), (u) => k * .5 * (.022 + .022 * Math.sin(Math.PI * clamp(.22 + u * .72))) * (u > .75 ? 1 - (u - .75) * 2.6 : 1), { tip: false }))}" fill="${M.hair}"/>`;
    const tr = o.tears ?? e.tr, tears = tearOn(ex + .01, ey, .06, 1, e.brim, tr), mc = F[13], sm = e.sm;
    const mL = op > .06 ? taperLine([mc, [mc[0] - .02, mc[1] - sm * .7]].map(W).map(T), w * .7, { a: 0, b: .6 }) : taperLine([[.335, .304], [.29, .309], [.235, .305 - sm * .9]].map(W).map(T), w * .85, { a: .1, b: .4 }) + taperLine([[.23, .285 - sm], [.215, .3 - sm], [.225, .32 - sm]].map(W).map(T), w * .5, {});
    front = thr + faceArt(F, inner, null) + headInk(PW(F.map((p, i) => i === 13 ? [p[0], p[1], 1] : p))) + eyeP + tears + brP + taperLine([[.35, .185], [.327, .176], [.316, .195], [.33, .21]].map(W).map(T), w * .6, { a: .3, b: .4 }) + mL + (e.ch > .2 ? taperLine([[.235, .2], [.2, .24], [.19, .29]].map(W).map(T), w * .5, { col: mixc(skS, E.ink, .3) }) : "") + (op > .1 && e.te ? `<path d="${PW([[F[12][0] - .004, F[12][1] - .004, 1], [F[12][0] - .008, F[12][1] + .022], [F[13][0] + .03, F[13][1] + .004], [F[13][0] + .02, F[13][1] - .012]])}" fill="${E.white}"/>` : "");
    const earQ = [[-.05, .02], [-.12, .0], [-.15, .06], [-.13, .15], [-.08, .21], [-.03, .18]]; front += `<path d="${PW(earQ)}" fill="${mixc(skin, skS, .25)}"/>` + ink(PW(earQ), w * .9);
    const hid = uid("h"); front += `<clipPath id="${hid}"><path d="${hf}"/></clipPath><path d="${hf}" fill="${M.hair}"/><g clip-path="url(#${hid})"><path d="${P([[-.49, -.05], [-.48, -.28], [-.3, -.46], [-.02, -.52], [-.05, -.46], [-.27, -.38], [-.41, -.23], [-.42, -.03]])}" fill="${M.sheen}" opacity=".55"/>` + [[[.24, -.36], [.08, -.27], [-.06, -.02]], [[.2, -.4], [0, -.32], [-.16, -.02]], [[.14, -.44], [-.1, -.36], [-.26, -.0]], [[.0, -.48], [-.22, -.38], [-.36, -.0]]].map((q) => strand(q, .012, M.sheen, .7)).join("") + (age > .5 ? strand([[.22, -.38], [.03, -.29], [-.1, -.02]], .02, M.robe, 1) : "") + `</g>` + headInk(hf) + lpN + (vine ? wreath([[-.495, .1], [-.43, -.1], [-.2, -.31], [.08, -.4], [.345, -.36]]) : "") + (cb ? combAt(-.12, -.045, 30) : "");
    Object.assign(at, { mouth: T(W([.34, .305 + .04 * op])), eyeL: T(eT(0, 0)), eyeR: T(eT(.05, 0)), nose: T(W([.41, .175])), chin: T(F[18]), throat: T([.05, .56]), ear: T(W([-.09, .1])), loop: T([-.12, .3]), brow: T(W([.21, -.12])) });
  } else {   // ------------------------------------------------ from behind (110 .. 180)
    const v = (180 - yaw) / 50, g = clamp(v, 0, 1.4), S = (a, b) => lerp(a, b, g), H = [[-.36, .16], [S(-.435, -.46), -.06], [S(-.415, -.46), -.27], [S(-.29, -.33), -.45], [S(0, -.03), -.522], [S(.29, .26), -.45], [S(.415, .36), -.28], [S(.435, .365), -.08], [S(.37, .285), .13], [S(.22, .19), .29], [S(0, -.06), .335], [S(-.22, -.28), .28]], hf = P(H); rimL.push(hf);
    const xR = S(.385, .2), xL = S(-.385, -.33), lpR = loop(rimL, w, { P, T, k, x: xR, y: .1, s: .88, sw: sway, grey: age > .5 }), lpL = loop(rimL, w, { P, T, k, x: xL, y: .1, s: .88 - .05 * g, sw: sway });
    if (g > .3) {   // the cheek and jaw that still look past the hair
      const q = ss(.3, 1, g), C = [[.2, -.2], [lerp(.33, .372, q), -.14], [lerp(.335, .378, q), -.04], [lerp(.34, .392, q), .08], [lerp(.32, .365, q), .24], [lerp(.27, .315, q), .4], [lerp(.2, .235, q), .475], [.08, .44], [.02, .2]], d = PW(C); const idb = uid("f"); back += `<clipPath id="${idb}"><path d="${d}"/></clipPath><path d="${d}" fill="${mixc(skin, skS, .3)}"/>` + `<g clip-path="url(#${idb})"><path d="${PW([[.1, .1], [.3, .1], [.29, .3], [.2, .5], [0, .5]])}" fill="${skS}" opacity=".55"/></g>` + headInk(d) + taperLine([[lerp(.33, .372, q), .0], [lerp(.352, .398, q), .008], [lerp(.37, .425, q), -.012]].map(W).map(T), w * .9, { a: 0, b: .6 });
    }
    const hid = uid("h"); front = `<clipPath id="${hid}"><path d="${hf}"/></clipPath><path d="${hf}" fill="${M.hair}"/><g clip-path="url(#${hid})"><path d="${P([H[1], H[2], H[3], H[4], [H[4][0] - .03, -.46], [H[3][0] + .06, -.38], [H[2][0] + .06, -.24], [H[1][0] + .055, -.04]])}" fill="${M.sheen}" opacity=".55"/>`;
    const px = S(0, -.1); front += strand([[px, -.52], [px - .012, -.2], [px, .3]], .02, M.hairS, 1) + strand([[px + .014, -.5], [px + .002, -.2], [px + .014, .28]], .009, M.sheen, .7);
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const xe = s > 0 ? xR : xL; front += strand([[px + s * .02, -.46 + i * .14], [lerp(px, xe, .55), -.34 + i * .13], [xe - s * .03, .02 + i * .03]], .012, M.sheen, .7); }
    front += `</g>` + headInk(hf) + lpL + lpR + (vine ? wreath([[S(-.44, -.465), -.2], [S(-.25, -.3), -.13], [S(0, -.03), -.1], [S(.25, .21), -.15], [S(.44, .375), -.24]], 11) : "") + (cb ? combAt(S(.33, .17), -.06, S(20, 14)) : "");
    Object.assign(at, { chin: T([.2, .47]), throat: T([0, .4]), ear: T([xR, .1]), loop: T([xR, .3]), mouth: T([.36, .3]), eyeL: T([.36, .03]), eyeR: T([.36, .03]), nose: T([.4, .18]), brow: T([.35, -.1]) });
  }
  // thin lilac rim behind everything on the side away from us (blue), a warm one from the flame
  const rc = li.kind === "day" ? null : flame ? null : E.rimBlue; if (rc && o.rim !== false) { const off = w * .62; back = `<path d="${rimL.join("")}" transform="translate(${f1(-off * .8)} ${f1(-off)})" fill="${rc}" stroke="${rc}" stroke-width="${f1(w * 1.15)}" stroke-linejoin="round"/>` + back; }
  for (const q of Object.keys(at)) if (Array.isArray(at[q])) at[q] = at[q].slice(0, 2);
  Object.assign(at, { crown: T([0, -.52]), neck: T([0, .42]), head: { x: x0, y: y0, k } }); if (m < 0 && yaw < 110) [at.eyeL, at.eyeR] = [at.eyeR, at.eyeL];
  return { back, front, at, T };
}
//BODY//
