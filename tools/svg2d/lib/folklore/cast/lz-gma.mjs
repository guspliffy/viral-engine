// La Lechuza (new version): GRANDMA, about 70 (task C, 22 Dec 2026). Soft puppet, typed off crop-I4-people (profile, shawl, cord) and key-I6.
// ============================== USAGE ==============================
//   import { gma, gmaHead, gmaBody, handIn, blinkAt, ease, GMA_EXPR, GMA_POSES } from "./folklore/cast/lz-gma.mjs";      per frame: LZ.resetIds(); LZ.mood(...) first.
//   THE SHORT WAY: gma(pose, st, head) -> { back, front, hands, svg (all in order), at }     what she holds or carries goes between front and hands (the cord of her own poses is in `hands` already).
//     st.x, st.y = the REST CENTRE OF HER HEAD (LP.VIEWS[...].heads.gma), st.k = px per hh. She leans from the hips, the head stays there (st.pin: "hips" = the hips stay, the head moves).
//   st for every pose: t, seed, flip (mirrors her), lean (deg, added), twist -1..1 (chest to screen left / right), breath (1; 0 = held), swing -1..1 (fringe and cord ends, give it 6 f late), hx (head shifted, hh), legs: false (no skirt: when it is out of frame),
//        cord: true | false (round her waist), rim { side, col, a }, armL / armR (SCREEN left / right arm before flip): [x, y] px = the hand's grip lands there | { to, u 0..1 (from the pose's place to it), pose, aim, elbow [x, y], bend } | null = no arm
//   head: yaw (+ = screen right, every angle: 0 front, 15-60 three quarter, 85 profile, 130-180 from behind), pitch (+ down), roll, expr: name | { from, to, u } | { name, ...fields }, look [x, y], talk 0..1, blink: blinkAt(t, seed), under 0..1 (lit from below by a candle: 2),
//        lit -1 | 1 (the light side), past: (t) => ({ x, y, roll, yaw }) (the earring and the bun trail)      expr: calm knowing narrowed (2, on "not") command (5a) whisper (5b, 5c) grim (9a) strain (10-12) afraid (12b) away (15a) horror (18a) empty (19b) thankful (20) alarm (20 end)
//   poses and their own numbers:
//      door     (2) bust; the candle stands on her palm: PR.candle({ x: at.handR[0], y: at.handR[1], h: .5 k }) between front and hands; head { under: 1 }
//      throw    (3a) from behind; u 0..1 the arms fling out; armL / armR = the leaves
//      clamp    (5a) her hand comes down on Luz's: armL [x, y] = Luz's hands (default 1.2 k left, 1.2 k down)
//      ear      (5b) armL [x, y] = the cupped hand beside Luz's ear; armR = Luz's shoulder
//      backPair (5c) from behind, armL on Luz's back
//      pull     (9a) u 0..1: the cord comes off her waist in one pull. tie: u 0..1: the loop goes round (0-.45), is drawn small, the knot closes at .92 and hits (at.knot, at.knotR); knots = how many hang below already; shake 0..1. enter 0..1 (default 1) with u 0 = the way from pull's end into tie (both hands and the cord, ~6 f)
//      rope     (10-12) view "side" (default: whole body, leans back; pull 0..1 = how hard, to [x, y] = where the cord goes) | "front" (12b: big; to = the right edge; slip 0..1 = a knot slides). both: knots 12, loose, shake 0..1, drawCord: false = you draw it with PR.cord to at.handL / R
//      tiny     (3c "back", 15a "away", 18a / 18b "front") view: ...; knots
//      unravel  (19b) u 0..1: the twelve knots run open one by one (to .45), then the strands part and fall through her fingers
//      carry    (20) Nico on her arm: order g.back, g.front, nico.svg, g.hands (her forearm over his bottom: at.seat, the other hand on his side); Nico at LP.VIEWS.HOME, his armR = her hair (at.crown .. at.ear)
//      handIn   (22a) handIn({ to [x, y] = Luz's shoulder, from [x, y] = off screen, k, u 0..1 }): one arm and hand, nothing else
//   at: headAt, neck, shoulderL / R, handL, handR (grips), waist, + crown chin mouth ear cheek eyeL eyeR bun neckTop
//   gmaHead(o) -> { back, front, at }, gmaBody(pose, st) -> { back, front, hands, at }: the halves. Weight 55-105 KB, 125 KB with twelve knots at k 440.
// Pure functions, no state, no random. Files: lz-family-kit.mjs (internal), proof + gate board: lz-family-proof.mjs
// ===================================================================
import * as LZ from "../../legend-lz-look.mjs";
import { logHead, logLeg } from "../../limbs.mjs";
import { D, TAU, sm, ease, L2, rot, fillP, line, clipTo, rimOf, headT, keyAt, exprOf, blinkAt, fold, lag, path, sample, tubePts, tube, ink, shape, taperLine, lw, f1, rope, cord, knotAt, lean } from "./lz-family-kit.mjs";
import { limb } from "./lz-hands.mjs";
export { blinkAt, ease };
const { M, E, clamp, lerp, mix, hash } = LZ;
const lwG = (k) => Math.min(11, lw(k));

// ================================================= HEAD
const YAWS = [0, 45, 85, 135, 180];
const H = {
  skin: [
    [[0, -.335], [.13, -.325], [.235, -.25], [.285, -.13], [.292, 0], [.302, .09], [.284, .2], [.25, .31], [.185, .41], [.095, .482], [0, .497], [-.095, .482], [-.185, .41], [-.25, .31], [-.284, .2], [-.302, .09], [-.292, 0], [-.285, -.13], [-.235, -.25], [-.13, -.325]],
    [[.12, -.335], [.205, -.31], [.268, -.235], [.294, -.13], [.27, -.02], [.299, .08], [.277, .19], [.256, .3], [.228, .39], [.165, .475], [.07, .498], [-.03, .472], [-.12, .405], [-.185, .32], [-.215, .22], [-.21, .1], [-.17, -.02], [-.13, -.14], [-.06, -.24], [.03, -.305]],
    [[.235, -.325], [.305, -.275], [.35, -.195], [.372, -.1], [.345, -.02], [.468, .13], [.385, .175], [.392, .25], [.38, .31], [.392, .41], [.33, .487], [.2, .468], [.09, .41], [.02, .33], [-.02, .22], [0, .1], [.04, -.02], [.075, -.13], [.125, -.23], [.175, -.29]],
    [[.27, -.2], [.3, -.16], [.32, -.1], [.33, -.03], [.325, .04], [.337, .1], [.325, .18], [.305, .26], [.275, .33], [.235, .39], [.18, .42], [.12, .41], [.08, .37], [.06, .31], [.06, .22], [.1, .13], [.15, .04], [.19, -.04], [.22, -.11], [.25, -.17]],
    [[.33, -.1], [.335, -.08], [.34, -.05], [.345, -.02], [.345, .02], [.345, .06], [.34, .1], [.33, .14], [.32, .17], [.31, .19], [.3, .19], [.29, .18], [.29, .16], [.29, .13], [.3, .09], [.305, .05], [.31, 0], [.315, -.04], [.32, -.07], [.325, -.09]]],
  cap: [
    [[0, -.5], [.14, -.485], [.26, -.42], [.335, -.31], [.365, -.17], [.365, -.02], [.335, .1], [.2, .2], [0, .25], [-.2, .2], [-.335, .1], [-.365, -.02], [-.365, -.17], [-.335, -.31], [-.26, -.42], [-.14, -.485]],
    [[.02, -.5], [.15, -.475], [.25, -.405], [.31, -.3], [.3, -.2], [.2, 0], [.1, .12], [-.05, .2], [-.18, .28], [-.32, .26], [-.42, .16], [-.47, 0], [-.47, -.17], [-.415, -.33], [-.3, -.445], [-.14, -.498]],
    [[0, -.5], [.14, -.48], [.26, -.41], [.335, -.3], [.3, -.2], [.2, -.05], [.1, .08], [.02, .18], [-.1, .28], [-.26, .3], [-.41, .2], [-.49, .04], [-.505, -.14], [-.45, -.32], [-.33, -.44], [-.17, -.495]],
    [[0, -.5], [.14, -.485], [.26, -.42], [.34, -.31], [.36, -.18], [.33, -.02], [.24, .12], [.14, .24], [.02, .3], [-.16, .31], [-.33, .22], [-.43, .07], [-.46, -.12], [-.41, -.31], [-.3, -.43], [-.16, -.49]],
    [[0, -.5], [.15, -.485], [.28, -.41], [.36, -.29], [.388, -.15], [.375, .02], [.31, .17], [.18, .28], [0, .31], [-.18, .28], [-.31, .17], [-.375, .02], [-.388, -.15], [-.36, -.29], [-.28, -.41], [-.15, -.485]]],
  str: [   // the combed strands: hairline .. bun
    [[[.04, -.345], [.06, -.41], [.09, -.46], [.11, -.485]], [[.15, -.315], [.2, -.365], [.245, -.39], [.28, -.38]], [[.245, -.235], [.29, -.25], [.325, -.235], [.35, -.19]], [[.29, -.1], [.315, -.1], [.34, -.06], [.35, .02]], [[-.08, -.34], [-.13, -.4], [-.17, -.44], [-.2, -.45]], [[-.21, -.275], [-.26, -.31], [-.3, -.31], [-.33, -.28]], [[-.28, -.15], [-.31, -.16], [-.335, -.12], [-.35, -.05]]],
    [[[.1, -.345], [-.04, -.43], [-.24, -.4], [-.39, -.22]], [[.03, -.3], [-.1, -.35], [-.28, -.26], [-.4, -.04]], [[-.06, -.22], [-.17, -.24], [-.3, -.12], [-.38, .06]], [[-.13, -.11], [-.2, -.11], [-.28, -.01], [-.345, .13]], [[.17, -.34], [.14, -.4], [.06, -.445], [-.06, -.47]], [[.22, -.31], [.225, -.36], [.2, -.405], [.15, -.44]], [[.26, -.26], [.275, -.3], [.27, -.33], [.25, -.37]]],
    [[[.22, -.32], [.05, -.42], [-.2, -.4], [-.43, -.14]], [[.17, -.27], [0, -.33], [-.22, -.26], [-.44, .01]], [[.11, -.18], [-.03, -.2], [-.2, -.12], [-.42, .1]], [[.05, -.06], [-.06, -.07], [-.2, .03], [-.37, .18]], [[.26, -.32], [.22, -.4], [.1, -.44], [-.05, -.465]], [[.28, -.31], [.27, -.36], [.23, -.395], [.17, -.43]], [[.3, -.29], [.3, -.32], [.3, -.34], [.28, -.37]]],
    [[[.27, -.28], [.13, -.24], [-.06, -.1], [-.26, .1]], [[.24, -.16], [.12, -.1], [-.04, .02], [-.22, .15]], [[.18, -.04], [.09, .02], [-.04, .11], [-.19, .2]], [[.1, .08], [.03, .13], [-.06, .18], [-.17, .24]], [[.18, -.43], [.04, -.35], [-.14, -.18], [-.29, .07]], [[.06, -.465], [-.08, -.37], [-.23, -.19], [-.33, .05]], [[-.08, -.475], [-.21, -.38], [-.32, -.2], [-.38, .04]]],
    [[[.2, -.42], [.17, -.24], [.1, -.06], [.03, .1]], [[.32, -.26], [.25, -.1], [.15, .04], [.05, .14]], [[.35, -.08], [.27, .04], [.17, .12], [.06, .18]], [[.3, .1], [.23, .14], [.14, .18], [.06, .22]], [[.03, -.48], [.03, -.3], [.01, -.1], [0, .05]], [[-.18, -.43], [-.15, -.25], [-.09, -.07], [-.03, .1]], [[-.32, -.24], [-.25, -.09], [-.15, .05], [-.05, .15]]]],
  bun: [[-.02, .2], [-.46, .24], [-.6, .26], [-.38, .26], [0, .19]],
  eyeN: [[-.138, -.005, 1, 0], [-.005, -.005, .95, 0], [.285, .005, .72, 1], [.33, 0, .05, 1], [.34, 0, 0, 1]],
  eyeF: [[.138, -.005, 1, 0], [.222, -.005, .56, 0], [.36, 0, .02, .5], [.34, 0, 0, 0], [.34, 0, 0, 0]],
  nose: [[[.022, -.05], [.042, .06], [.062, .13], [.045, .172], [-.005, .178]], [[.145, -.05], [.2, .045], [.272, .13], [.256, .172], [.19, .178]], [[.35, -.02], [.4, .05], [.45, .12], [.43, .16], [.39, .175]], [[.35, 0], [.36, .05], [.36, .1], [.36, .14], [.36, .15]], [[.35, 0], [.36, .05], [.36, .1], [.36, .14], [.36, .15]]],
  wing: [[-.05, .15], [.16, .155], [.365, .14], [.36, .14], [.36, .14]], wingF: [[.055, .15], [.285, .15], [.43, .14], [.36, .14], [.36, .14]],
  mouth: [[0, .305, .108], [.15, .305, .088], [.335, .295, .058], [.36, .3, .002], [.36, .3, 0]],
  ear: [[-.315, .05, .5], [-.235, .06, .95], [-.02, .06, 1.1], [.2, .07, .95], [.375, .05, .4]], earF: [[.315, .05, .5], [.2, .05, .3], [.3, .05, 0], [-.3, .05, .02], [-.375, .05, .4]],
};
// eo eye open, low lower lid up, bi / bm / bo brow inner / middle / outer lift, fr frown lines, mo mouth open, ms corners up (- down), mw width, mr round, teeth clenched, lx / ly look added, ir iris size, fold the lines beside the mouth, tear
export const B0 = { eo: .92, low: 0, bi: 0, bm: 0, bo: 0, fr: 0, mo: 0, ms: -.12, mw: 1, mr: 0, teeth: 0, lx: 0, ly: 0, ir: 1, fold: .7, tear: 0, arc: -1 };
export const GMA_EXPR = {
  calm: {}, knowing: { eo: .86, bi: -.008, bm: .004, ms: -.3 }, narrowed: { eo: .58, low: .25, bi: -.026, bm: -.012, fr: .7, ms: -.4, mw: .95 }, command: { eo: .98, bi: -.034, bm: -.004, bo: .012, fr: 1, ms: -.35 }, whisper: { eo: .7, low: .1, bi: -.012, fr: .5, ms: -.1, mw: .85 },
  grim: { eo: .74, low: .15, bi: -.032, bm: -.01, fr: 1, ms: -.65, mw: .95, fold: 1 }, strain: { eo: .42, low: .35, bi: -.04, bm: -.012, fr: 1, ms: -.5, mw: 1.12, teeth: 1, mo: .045, fold: 1 }, afraid: { eo: 1.28, low: -.05, bi: .042, bm: .02, bo: -.012, fr: .4, mo: .03, ms: -.4, mw: .82, ir: .86 },
  away: { eo: 0, bi: .034, bm: 0, bo: -.012, ms: -.6, mw: .9, fold: 1 }, horror: { eo: 1.48, low: -.15, bi: .055, bm: .045, bo: .012, mo: .105, ms: -.35, mw: .72, mr: .7, ir: .74, fold: .9 }, empty: { eo: .74, bi: .032, bm: .002, bo: -.018, ms: -.4, mo: .012, mw: .82, ly: .45, fold: .9 },
  thankful: { eo: 0, bi: .022, bm: .01, ms: .8, mw: 1.05, low: .3, arc: -1 }, alarm: { eo: 1.3, bi: .024, bm: .03, bo: .012, ms: -.25, mo: .016, mw: .8, ir: .85 },
};
const EARP = [[-.1, -1], [.5, -.92], [.98, -.4], [.9, .16], [.56, .55], [.3, 1.05], [-.2, 1.08], [-.55, .7], [-.92, .06], [-.8, -.62]];
export function gmaHead(o) {
  const k = o.k, w = lwG(k), t = o.t ?? 0, seed = o.seed ?? 8, sg = (o.yaw ?? 0) < 0 ? -1 : 1, yaw = Math.min(180, Math.abs(((o.yaw ?? 0) + 540) % 360 - 180)), G = keyAt(YAWS, yaw), e = exprOf(GMA_EXPR, B0, o.expr ?? "calm", "gma");
  const pf = sm(48, 82, yaw), bk = sm(95, 165, yaw), vis = yaw < 100, pit = o.pitch ?? 0, roll = (o.roll ?? 0) + sg * pit * pf * (1 - bk), pp = pit * (1 - pf * .88) * (1 - bk) / 90, T = headT(o, sg, roll), P = (L, c) => path(L.map(T), c), dy = pp * .45, lg = lag(o);
  const sk = { f: M.gskin, s: M.gskinS, l: M.gskinL }, deep = mix(sk.s, E.ink, .4), hD = mix(M.ghairS, E.ink, .62), tk = clamp(o.talk ?? 0), beat = t * 5.5, h2 = lerp(hash(Math.floor(beat) + seed * 3), hash(Math.floor(beat) + 1 + seed * 3), ease(beat % 1)), rn = sm(.55, .92, h2) * tk;
  const mo = Math.max(e.mo * (1 - tk * .4), tk * (.022 + .058 * tk)), mr = Math.max(e.mr, rn), jaw = Math.max(0, mo - .01) * .55 * (o.jaw ?? 1), slide = (p, f) => [p[0], p[1] + dy * f];
  const SK = G(H.skin).map((p, i) => { let q = i <= 2 || i >= 18 ? slide(p, .9) : i <= 5 || i >= 15 ? slide(p, .55) : [p[0], p[1] + dy * .12]; if (i >= 8 && i <= 13) q = [q[0], q[1] + jaw * [.55, .95, 1, 1, .75, .35][i - 8]]; return (i === 5 || i === 6) && pf > .55 ? [...q, 1] : q; }), skD = P(SK), capP = G(H.cap), capD = P(capP);
  // ---- hair: pale, swept to the bun, few dark strands (I4)
  const strands = G(H.str).map((L, i) => { const Q = L.map((p, j) => T([p[0], p[1] + dy * .9 * (1 - j / 3)])); return taperLine(Q, w * [.75, .85, .8, .7, .55, .55, .55][i], { col: hD, a: .35, b: .25 }); }).join("");
  const fine = k > 300 ? G(H.str).map((L, i) => { const N2 = G(H.str)[(i + 1) % 4], Q = L.map((p, j) => T([lerp(p[0], N2[j][0], i < 3 ? .45 : .2), lerp(p[1], N2[j][1], i < 3 ? .45 : .2) + dy * .9 * (1 - j / 3)])); return i > 3 ? "" : taperLine(Q, w * .45, { col: M.ghairS, a: .35, b: .35 }) + taperLine(Q.map((p) => [p[0] - w * .8, p[1] - w * .5]), w * .4, { col: M.ghairL, a: .4, b: .4 }); }).join("") : "";
  const capS = [[-.6, .4], [-.52, -.02], [-.36, .04], [-.16, .12], [.06, .1], [.24, .02], [.42, -.1], [.5, .4]].map(([x, y]) => [x, y + (1 - pf) * .02]);
  const cap = shape(capP.map(T), M.ghair, fillP(P(capS), M.ghairS, .75) + fillP(P(capP.map((p) => [p[0] * .9 - .035, p[1] * .9 - .035]).slice(12).concat([[0, -.47], [-.05, -.4], [-.26, -.3], [-.34, -.14]])), M.ghairL, .55) + fine + strands + rimOf(capD, o.rim, w), w);
  // ---- the bun
  const [bx, by] = G(H.bun), bl = clamp(lg.roll * .01, -.05, .05) * -sg, BN = [[-1, -.1], [-.86, -.62], [-.38, -.98], [.26, -.98], [.8, -.64], [1, -.02], [.86, .58], [.32, .97], [-.32, .98], [-.84, .6]].map(([a, b]) => [bx + bl + a * .225, by + b * .205]), bT = (L) => L.map(([a, b]) => T([bx + bl + a * .225, by + b * .205]));
  const bun = shape(BN.map(T), M.ghair, fillP(path(bT([[-1.1, .2], [-.5, .5], [.2, .5], [.8, .1], [1.2, -.3], [1.2, 1.2], [-1.1, 1.2]])), M.ghairS, .8) + fold(bT([[-.72, -.3], [-.4, -.72], [.1, -.8]]), w * 1.6, M.ghairL, .8) + taperLine(bT([[-.95, .3], [-.3, .42], [.35, .1], [.62, -.5], [.55, -.9]]), w * .75, { col: hD, a: .1, b: .2 }) + taperLine(bT([[-.6, -.72], [-.15, -.4], [.0, .05], [-.2, .42]]), w * .65, { col: hD, a: .2, b: .3 }) + taperLine(bT([[.1, .28], [.42, .5], [.62, .62]]), w * .6, { col: hD, a: .3, b: .3 }) + rimOf(P(BN), o.rim, w), w);
  // ---- ears with the gold drop
  const swing = clamp(lg.x * -90 + lg.roll * -.8, -30, 30) + 2 * Math.sin(t * 1.7 + 1), earAt = [];
  const ear = (A, far) => { const [ex, ey0, s] = A, ey = ey0 - dy * .25; if (s < .12) return ""; const f = (q) => q.map(([a, b]) => T([ex + a * .068 * s * (far ? -1 : 1) * (yaw > 110 ? -1 : 1), ey + b * .1])), r = shape(f(EARP), sk.f, fillP(path(f(EARP.map(([a, b]) => [a + .35, b + .35]))), sk.s, .5) + (s > .35 ? taperLine(f([[-.35, -.5], [.2, -.62], [.5, -.15], [.2, .35]]), w * .65, { col: deep, a: .3, b: .3 }) : ""), w * .95);
    const p = T([ex + .005, ey + .106]), an = swing, q = (x, y) => { const v = rot([x * k, y * k], [0, 0], an); return [p[0] + v[0], p[1] + v[1]]; }; earAt.push(p.slice(0, 2)); return r + shape([q(-.012, -.012), q(.012, -.012), q(.014, .02), q(.03, .06), q(.022, .094), q(0, .106), q(-.022, .094), q(-.03, .06), q(-.014, .02)], E.flame === "" ? "" : M.goldD, `<path d="${path([q(-.03, 0), q(.006, .01), q(.008, .06), q(-.004, .09), q(-.03, .09)])}" fill="${mix(M.gold, E.flameL, .35)}"/>`, w * .55, { swell: 0 }); };
  const farEar = ear(G(H.earF), true), nearEar = ear(G(H.ear), false);
  // ---- face
  let f = "";
  if (yaw < 170) {
    const lit = (o.lit ?? -1) * sg, sh = SK.map((p) => [p[0] + lit * .03 * (1 - .3 * pf), p[1] - .022]);
    let ins = fillP(P(sh), sk.f);
    if (vis) {
      const [cn, cf] = [G(H.eyeN), G(H.eyeF)], [mx, my] = G(H.mouth);
      // the hollow under the cheekbone and the plane beside the nose: long and lean, not soft
      ins += fillP(P([[cn[0] - .12 + pf * .04, .1 + dy * .5], [cn[0] - .07, .16 + dy * .5], [cn[0] - .01, .24], [cn[0] - .005, .32], [cn[0] - .04, .46], [cn[0] - .2, .4], [cn[0] - .22, .14]]), sk.s, .2);
      if (o.under) { const v = clamp(o.under); ins += fillP(P([[-.5, -.6], [.5, -.6], [.5, -.12 + dy], [cf[0] + .05, -.085 + dy], [cf[0] - .06, -.075 + dy], [(cn[0] + cf[0]) / 2 + .01, -.03 + dy], [cn[0] + .06, -.075 + dy], [cn[0] - .06, -.085 + dy], [-.5, -.1 + dy]]), sk.s, .62 * v); ins += [cn, cf].map((c) => c[2] < .3 ? "" : fillP(P([[c[0] - .09 * c[2], .06 + dy], [c[0], .045 + dy], [c[0] + .09 * c[2], .06 + dy], [c[0] + .06 * c[2], .1 + dy], [c[0] - .05 * c[2], .105 + dy]]), sk.l, .75 * v)).join("") + fillP(P([[mx - .1, .44], [mx, .425], [mx + .1, .44], [mx + .06, .485], [mx - .06, .485]].map((p) => [p[0], p[1] + jaw])), sk.l, .8 * v); }
      else ins += fillP(P([[cn[0] - .08, .075 + dy], [cn[0] - .02, .055 + dy], [cn[0] + .05, .07 + dy], [cn[0] + .01, .1 + dy], [cn[0] - .06, .105 + dy]]), sk.l, .55);
      ins += fillP(P([[mx - .2, .52 + jaw], [mx - .1, .455 + jaw], [mx, .47 + jaw], [mx + .1, .455 + jaw], [mx + .2, .52 + jaw]]), sk.s, .5);
    }
    f += shape(SK.map(T), sk.s, ins + rimOf(skD, o.rim, w), 0) + ink(P([...SK.slice(2, 16)], false), w, { swell: .16 }) + ink(P([...SK.slice(15), SK[0], SK[1], SK[2]], false), w * .75, { swell: 0 });
  }
  const at = {}, bkk = clamp(o.blink ?? 0), lk = [clamp((o.look?.[0] ?? 0) * sg + e.lx, -1, 1), clamp((o.look?.[1] ?? 0) + e.ly, -1, 1)];
  const eye = (A, far) => {
    const [cx, cy0, s, pr] = A, cy = cy0 + dy; at[(far ? sg : -sg) < 0 ? "eyeL" : "eyeR"] = T([cx, cy]).slice(0, 2); if (!vis || s < .2) return "";
    const sd = far ? 1 : -1, rx = .073 * s, ry = .04, op = e.eo * (1 - bkk), X = (a) => cx + a * rx * sd; let r = "";   // a: -1 = beside the nose, 1 = temple side
    if (pr > .5) {   // profile: a wedge that opens to the front
      const F2 = (a) => cx + a * rx, h = ry * op, L = [[1, -.35 * h / ry], [.55, -.95], [-.1, -.95], [-.9, -.1], [-.2, .55], [.72, .75 - e.low * .5]].map(([a, b], i) => [F2(a), cy + (i === 0 ? -.3 * h : b * h), ...(i === 0 || i === 5 ? [1] : [])]);
      if (op > .13) r += shape(L.map(T), E.white, fillP(P([[-.5, -1], [0, -1.15], [.42, -.8], [.5, 0], [.38, .8], [0, 1.05], [-.42, .8], [-.56, 0]].map(([a, b]) => [F2(.35 + lk[0] * .22) + a * .036 * e.ir, cy + lk[1] * ry * .3 - .005 + b * .04 * e.ir])), E.ink) + fillP(P([[-.2, -.2], [.1, -.3], [.12, .1], [-.12, .15]].map(([a, b]) => [F2(.36 + lk[0] * .22) + a * .03, cy - .012 + b * .03])), E.white), 0);
      const lid = op > .13 ? [[1.12, -.25 * h / ry], [.55, -1], [-.15, -1.02], [-1.15, .1]].map(([a, b]) => [F2(a), cy + b * (a === 1.12 ? ry : h)]) : [[1.05, .2], [.4, .55], [-.3, .5], [-1.1, .1]].map(([a, b]) => [F2(a), cy + b * ry]);
      return r + taperLine(lid.map(T), w * 1.35, { a: .1, b: .25 }) + (op > .13 ? taperLine([L[5], L[4], L[3]].map(T), w * .55, { col: deep }) : "") + taperLine([[.9, -1.5], [.2, -1.75], [-.7, -1.2]].map(([a, b]) => T([F2(a), cy + b * ry])), w * .55, { col: deep, a: .3, b: .3 }) + taperLine([[-1.35, .1], [-1.8, .5], [-2.05, 1.15]].map(([a, b]) => T([F2(a), cy + b * ry])), w * .5, { col: deep, a: .2, b: .4 }) + brow(F2(.75), F2(-1.15), cy, 1) + taperLine([[.5, 1.5], [-.2, 1.75], [-.9, 1.2]].map(([a, b]) => T([F2(a), cy + b * ry])), w * .5, { col: deep, a: .3, b: .4 });
    }
    const h = ry * op, lo = 1 - e.low * .7, L = [[-1, .28, 1], [-.55, -.62], [.05, -1], [.62, -.68], [1, .02, 1], [.55, .62 * lo], [-.05, .84 * lo], [-.6, .66 * lo]].map(([a, b, c]) => [X(a), cy + b * (b < 0 ? h : ry * Math.min(1, op + .12)), ...(c ? [c] : [])]);
    if (op > .13) {
      const ix = cx + lk[0] * rx * .42, iy = cy + lk[1] * ry * .4 - .003, R = .0385 * e.ir, C2 = (q) => P([[0, -1], [.72, -.7], [1, 0], [.7, .72], [0, 1.03], [-.73, .7], [-1, -.02], [-.7, -.72]].map(([a, b]) => [ix + a * R * q * (.55 + .45 * s), iy + b * R * 1.04 * q]));
      r += shape(L.map(T), E.white, fillP(C2(1), E.iris) + fillP(C2(.62), E.ink) + (k > 300 ? taperLine([[-.5, .55], [0, .78], [.5, .55]].map(([a, b]) => T([ix + a * R, iy + b * R])), w * .5, { col: mix(E.iris, "#b06a34", .6) }) : "") + fillP(P([[-.55, -.5], [-.12, -.66], [.02, -.28], [-.34, -.14]].map(([a, b]) => [ix + a * R, iy + b * R])), E.white) + fillP(P([...L.slice(0, 5), ...L.slice(1, 4).reverse().map((p) => [p[0], p[1] + .018])]), deep, .4), 0) + taperLine([L[4], L[5], L[6], L[7], L[0]].map((p) => T(p.slice(0, 2))), w * .6, { col: deep, a: .1, b: .1 });
    }
    // the heavy lid, falling to the outside; its fold; a line under the eye; two at the corner
    const cl = e.arc * .28, U = op > .13 ? [[X(-1.08), cy + .3 * ry], ...L.slice(1, 4), [X(1.12), cy + .06 * ry], [X(1.32), cy + .42 * ry]] : [[X(-1.08), cy + .3 * ry], [X(-.5), cy + (.42 - cl) * ry], [X(.05), cy + (.52 - cl * 1.2) * ry], [X(.6), cy + (.42 - cl * .8) * ry], [X(1.2), cy + .22 * ry]];
    r += `<path d="${path(tubePts(sample(U.map((p) => T(p.slice(0, 2))), 4), (v) => w * .74 * (.35 + .8 * Math.sin(Math.PI * clamp(v * .92 + .06))), {}))}" fill="${E.ink}"/>`;
    r += taperLine([[X(-.8), cy - Math.max(h, .012) * .8 - .016], [X(0), cy - Math.max(h, .014) - .03], [X(.75), cy - Math.max(h, .012) * .8 - .02], [X(1.15), cy - .004]].map(T), w * .55, { col: deep, a: .3, b: .3 });
    if (s > .5) r += taperLine([[X(-.7), cy + .06], [X(-.1), cy + .073], [X(.6), cy + .062]].map(T), w * .5, { col: deep, a: .3, b: .4 }) + [[1.42, .1, 1.85, -.25], [1.45, .6, 1.95, .72]].map(([a, b, c, d2]) => taperLine([[X(a), cy + b * ry], [X((a + c) / 2), cy + (b + d2) / 2 * ry + .002], [X(c), cy + d2 * ry]].map(T), w * .5, { col: deep, a: .2, b: .5 })).join("");
    if (e.tear > .05) r += shape([[0, -1], [.6, .1], [.35, .8], [-.35, .8], [-.6, .1]].map(([a, b]) => T([X(.5) + a * .013, cy + .05 + (t * .12 % .2) + b * .024])), E.tear, "", w * .35, { swell: 0 });
    return r + brow(X(-.95), X(1.12), cy, s);
  };
  function brow(xi, xo, cy, s) { const y = cy - .088, m = [lerp(xi, xo, .55), y - .022 - e.bm + dy * .15], L = [[xi, y + .012 - e.bi], [lerp(xi, xo, .28), y - .008 - lerp(e.bi, e.bm, .5)], m, [xo, y + .018 - e.bo]]; return `<path d="${path(tubePts(sample(L.map(T), 4), (v) => k * .0135 * (1.05 - .75 * v) * (v < .08 ? .7 : 1), {}))}" fill="${mix(M.ghairS, E.ink, .58)}"/>` + (e.fr > .3 && s > .5 ? taperLine([[xi + (cx0() - xi) * .45, y - .012], [xi + (cx0() - xi) * .5, y + .02], [xi + (cx0() - xi) * .42, y + .042]].map(T), w * .55, { col: deep, a: .3, b: .3, op: clamp(e.fr) }) : ""); }
  function cx0() { const a = G(H.eyeN), b = G(H.eyeF); return pf > .6 ? a[0] + .06 : (a[0] + b[0]) / 2; }
  if (vis) {
    f += eye(G(H.eyeN), false) + eye(G(H.eyeF), true);
    const N0 = G(H.nose).map((p) => slide(p, 1)), W1 = slide(G(H.wing), 1), W2 = slide(G(H.wingF), 1), [mx, my0, hw0] = G(H.mouth), my = my0 + dy * .75, na = 1 - sm(60, 78, yaw);
    // nose: one long line down the shadow side, the tip, the wings
    if (na > .05) f += `<g opacity="${f1(na * 10) / 10}">` + fillP(P([N0[0], N0[1], N0[2], N0[3], N0[4], [N0[4][0] + .02, N0[4][1] - .03], [N0[2][0] - .03, N0[2][1] - .02], [N0[1][0] - .015, N0[1][1]]]), sk.s, .55) + taperLine([N0[0], N0[1], N0[2], [N0[3][0] + .004, N0[3][1] - .01], N0[3], N0[4]].map(T), w * .85, { a: .4, b: .25 }) + `</g>`;
    f += taperLine([[W1[0] + .02, W1[1] - .03], [W1[0] - .008, W1[1] - .012], [W1[0] - .006, W1[1] + .018], [W1[0] + .022, W1[1] + .022]].map(T), w * .75, { a: .3, b: .3 }) + (na > .5 && yaw < 36 ? taperLine([[W2[0] + .012, W2[1] - .012], [W2[0] + .014, W2[1] + .014], [W2[0] - .012, W2[1] + .022]].map(T), w * .65, { a: .3, b: .3 }) : "");
    // the mouth
    const hw = hw0 * e.mw * (1 - mr * .4 * (1 - pf)), xr = pf > .5 ? Math.min(mx + hw, SK[7][0] - .004) : mx + hw, xl = mx - hw, X = (v) => lerp(xl, xr, (v + 1) / 2), c = e.ms * .038 * (hw0 / .1), top = (v) => my - c * Math.pow(Math.abs(v), 1.7) + c * .3 - .004 * Math.cos(v * 5) * (1 - Math.abs(v)) - mo * .18 * (1 - v * v), V = [-1, -.55, 0, .55, 1], U = V.map((v) => [X(v), top(v)]);
    if (mo > .008 || e.teeth > .3) {
      const op = Math.max(mo, e.teeth * .03), bot = (v) => top(v) + op * Math.pow(Math.max(0, 1 - Math.abs(v) ** (2.4 + e.teeth * 3)), .7), L = [...U.map((p, i) => i % 4 ? p : [...p, 1]), ...[.7, 0, -.7].map((v) => [X(v), bot(v)])], y2 = bot(0);
      const inn = e.teeth > .3 ? fillP(P([[X(-1), top(0) - .03], [X(1), top(0) - .03], [X(1), y2 + .01], [X(-1), y2 + .01]]), E.white) + line(P([[X(-.85), top(-.85) + op * .45], [X(0), top(0) + op * .52], [X(.85), top(.85) + op * .45]], false), w * .45, deep) + [-.5, -.17, .17, .5].map((v) => line(P([[X(v), top(v)], [X(v), bot(v)]], false), w * .32, deep)).join("") : (op > .03 ? fillP(P([...U.map((p) => [p[0], p[1] - .01]), ...U.slice().reverse().map((p) => [p[0], p[1] + op * .2])]), E.white) + fillP(P([[X(-.6), y2 + .02], [X(-.2), y2 - op * .3], [X(.35), y2 - op * .28], [X(.6), y2 + .02]]), mix(M.lip, "#e07a68", .3)) : "");
      f += fillP(P([...U.map((p, i) => [p[0], p[1] - [0, .013, .011, .013, 0][i]]), ...[.72, 0, -.72].map((v) => [X(v), bot(v) + .017])]), M.lip, .85) + shape(L.map(T), "#451322", inn, w * .7, { swell: 0 });
    } else f += fillP(P([...U.map((p, i) => [p[0], p[1] - [0, .012, .008, .012, 0][i]]), [X(.6), top(.6) + .013], [X(0), top(0) + .021], [X(-.6), top(-.6) + .013]]), M.lip, .72) + taperLine(U.map(T), w * .95, { a: .12, b: .12 });
    // few lines: from the nose past the mouth, under the lip, at the corners
    const fo = clamp(e.fold), nl = (s2, W0) => { const xm = s2 < 0 ? xl : xr; return taperLine([[W0[0] + s2 * .022, W0[1] + .022], [lerp(W0[0], xm, .7) + s2 * .036, my0 - .062 + dy * .8], [xm + s2 * .036, my - .008 + jaw * .3], [xm + s2 * .03, my + .038 + jaw * .5]].map(T), w * .72, { col: deep, a: .25, b: .4, op: .55 + .45 * fo }); };
    f += nl(-1, W1) + (yaw < 34 ? nl(1, W2) : "") + taperLine([[mx - hw0 * .4, my + .062 + jaw * .9], [mx, my + .053 + jaw * .9], [mx + hw0 * .4, my + .062 + jaw * .9]].map(T), w * .55, { col: deep, a: .3, b: .3 });
    f += taperLine([[xl - .012, my - c + .012], [xl - .02, my - c + .03], [xl - .016, my - c + .05]].map(T), w * .5, { col: deep, a: .2, b: .4 });
    if (yaw < 70) f += taperLine([[lerp(-.1, .06, yaw / 45), -.195 + dy], [lerp(0, .15, yaw / 45), -.205 + dy], [lerp(.1, .22, yaw / 45), -.193 + dy]].map(T), w * .45, { col: mix(sk.s, sk.f, .2), a: .3, b: .3 });
  }
  const bunFront = yaw > 100, G2 = (p) => T(p).slice(0, 2);
  Object.assign(at, { crown: G2([0, -.5]), chin: G2(SK[10]), mouth: G2([G(H.mouth)[0], .3 + dy]), ear: G2(G(H.ear)), neckTop: G2([lerp(0, -.05, pf) + bk * .05, .36]), bun: G2([bx, by]), cheek: G2([G(H.eyeN)[0] - .06, .2]) });
  logHead({ owner: "gma", head: [o.x, o.y], rot: roll, headH: k, headW: .72 * k, jaw: G2([0, .42]), neckTop: at.neckTop, neckBase: o.neckBase ?? G2([0, .74]), k: 1, view: yaw > 120 ? "back" : yaw > 60 ? "side" : "front", hidden: !!o.hidden });
  return { back: lean(bunFront ? "" : bun), front: lean((yaw < 90 ? farEar : "") + (yaw < 30 ? nearEar : "") + cap + (yaw < 170 ? f : "") + (yaw >= 90 ? farEar : "") + (yaw >= 30 ? nearEar : "") + (bunFront ? bun : "")), at };
}

// ================================================= CLOTH
const cat = (L, u) => { const n = L.length - 1, v = clamp(u) * n, i = Math.min(n - 1, Math.floor(v)), g = (j) => j < 0 ? L[0].map((q, m) => 2 * q - L[1][m]) : j > n ? L[n].map((q, m) => 2 * q - L[n - 1][m]) : L[j], z = v - i; return [0, 1].map((m) => { const a = g(i - 1)[m], b = g(i)[m], c = g(i + 1)[m], d = g(i + 2)[m]; return .5 * (2 * b + (c - a) * z + (2 * a - 5 * b + 4 * c - d) * z * z + (3 * b - a - 3 * c + d) * z * z * z); }); };
// the rust shawl: a band between two screen lines a (near the neck) and b (the hem). hem 0..1 = where the fringe starts and ends along b
function shawl(a, b, k, o = {}) {
  const w = lwG(k), t = o.t ?? 0, S = (u, v) => { const p = cat(a, u), q = cat(b, u), bow = Math.sin(Math.PI * v) * (o.bow ?? .04) * k; const dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1; return [lerp(p[0], q[0], v) + dy / l * bow * (o.out ?? 1), lerp(p[1], q[1], v) - dx / l * bow * (o.out ?? 1)]; }, R = (v, u0 = 0, u1 = 1, n = 9) => Array.from({ length: n }, (_, i) => S(lerp(u0, u1, i / (n - 1)), v)), len = R(1).reduce((s, p, i, L) => i ? s + Math.hypot(p[0] - L[i - 1][0], p[1] - L[i - 1][1]) : 0, 0);
  let fr = ""; if (o.fringe !== false) { const [h0, h1] = o.hem ?? [0, 1], n = Math.round(len * (h1 - h0) / k / .075), sw = o.swing ?? 0; let d = ""; for (let i = 0; i < n; i++) { const u = lerp(h0, h1, (i + .5) / n), p = S(u, .985), ln = (.2 + .03 * hash(i * 3.3 + 1)) * k * (o.fl ?? 1), g = Math.sin(t * 2.2 + i * .5) * .012 * k + sw * k * .09, ww = .021 * k, x2 = p[0] + g + (hash(i * 1.7) - .5) * .02 * k; d += path([[p[0] - ww, p[1], 1], [p[0] + ww, p[1], 1], [x2 + ww * 1.05, p[1] + ln * .6], [x2 + g * .5 + ww * .9, p[1] + ln, 1], [x2 + g * .5 - ww * .8, p[1] + ln * .97, 1], [x2 - ww * .9, p[1] + ln * .55]]); } fr = `<path d="${d}" fill="${M.shawl}" stroke="${E.ink}" stroke-width="${f1(w * .8)}" stroke-linejoin="round"/>`; }
  const top = R(0), bot = R(1), out = path([...top.map((p, i) => i === 0 || i === 8 ? [...p, 1] : p), ...R(1).reverse().map((p, i) => i === 0 || i === 8 ? [...p, 1] : p)]), pale = mix(M.shawlL, M.gskinL, .25);
  let ins = fillP(path([...R(.5), ...R(1.2).reverse()]), M.shawlD, o.dark ?? .28); const v0 = o.band ?? .72;
  ins += line(path(R(v0 - .13), false), Math.max(1.6, .011 * k), pale, .9) + line(path(R(v0 + .15), false), Math.max(1.6, .011 * k), pale, .9);
  const nf = Math.max(2, Math.round(len / k / .165)); if (k > 60) for (let i = 0; i < nf; i++) { const u = (i + .5) / nf, c = S(u, v0 + .01), q = S(Math.min(1, u + .02), v0 + .01), an = Math.atan2(q[1] - c[1], q[0] - c[0]), r = .055 * k * (o.fs ?? 1); let d = ""; for (let j = 0; j < 6; j++) { const g = an + j * TAU / 6 + .3, m = [c[0] + Math.cos(g) * r * .62, c[1] + Math.sin(g) * r * .62], n1 = [Math.cos(g), Math.sin(g)], P2 = [-n1[1], n1[0]]; d += `M${f1(c[0] + n1[0] * r * .16)} ${f1(c[1] + n1[1] * r * .16)}Q${f1(m[0] + P2[0] * r * .42)} ${f1(m[1] + P2[1] * r * .42)} ${f1(c[0] + n1[0] * r)} ${f1(c[1] + n1[1] * r)}Q${f1(m[0] - P2[0] * r * .42)} ${f1(m[1] - P2[1] * r * .42)} ${f1(c[0] + n1[0] * r * .16)} ${f1(c[1] + n1[1] * r * .16)}`; } ins += `<path d="${d}" fill="${pale}" opacity=".95"/>`; }
  for (const [u0, v1, u1, v2, ww = .05] of o.folds ?? []) { const L = [0, .33, .66, 1].map((z) => S(lerp(u0, u1, z), lerp(v1, v2, z) - .06 * Math.sin(Math.PI * z))); ins += fold(L, ww * k, M.shawlD, .75) + taperLine(L, w * .6, { col: mix(M.shawlD, E.ink, .6), a: .2, b: .4 }); }
  if (k > 150) { let d = ""; for (let i = 0; i < 22; i++) { const u = hash(i * 1.9 + 2), v = hash(i * 2.7 + 5) * (v0 - .2), p = S(u, v), q = S(Math.min(1, u + .035), v); d += `M${f1(p[0])} ${f1(p[1])}L${f1(q[0])} ${f1(q[1])}`; } ins += line(d, Math.max(1.2, .006 * k), M.shawlD, .5); }
  const all = shape(out, M.shawl, ins + rimOf(out, o.rim, w), 0), edge = o.open ? ink(path([...bot].reverse().concat(o.open === 2 ? [] : [])  , false), w, { swell: .16 }) + ink(path(top, false), w, { swell: .16 }) : ink(out, w, { swell: .16 });
  return { svg: fr + all + edge, S };
}
// the shawl over the upper arm: a soft tube that rides on it, its end cut and fringed
function flap(Q, S, El, k, o = {}) {
  const w = lwG(k), e = [lerp(S[0], El[0], o.len ?? .74), lerp(S[1], El[1], o.len ?? .74)], C = sample([Q, [lerp(Q[0], S[0], .6), lerp(Q[1], S[1], .6) - .035 * k], [S[0], S[1]], e], 4), pts = tubePts(C, (v) => k * lerp(.13, .222, sm(0, .6, v)), { tip: false }), n = C.length, L = pts.slice(0, n), R = pts.slice(n).reverse(), dx = e[0] - S[0], dy = e[1] - S[1], l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l, dn = [ux * .35, Math.max(.4, uy) * .9], pale = mix(M.shawlL, M.gskinL, .25);
  const at = (u, v) => { const i = clamp(v) * (n - 1), j = Math.min(n - 2, Math.floor(i)), z = i - j, a = [lerp(L[j][0], L[j + 1][0], z), lerp(L[j][1], L[j + 1][1], z)], b = [lerp(R[j][0], R[j + 1][0], z), lerp(R[j][1], R[j + 1][1], z)], bow = Math.sin(Math.PI * u) * .05 * k; return [lerp(a[0], b[0], u) + ux * bow, lerp(a[1], b[1], u) + uy * bow]; };
  let d = ""; for (let i = 0; i < 6; i++) { const p = at((i + .5) / 6, .97), ww = .021 * k, ln = .19 * k * (1 + .15 * hash(i * 2.2)), g = [dn[0] * ln + Math.sin((o.t ?? 0) * 2.2 + i) * .01 * k, dn[1] * ln], q = [-uy * ww, ux * ww]; d += path([[p[0] - q[0], p[1] - q[1], 1], [p[0] + q[0], p[1] + q[1], 1], [p[0] + q[0] + g[0], p[1] + q[1] + g[1], 1], [p[0] - q[0] * .8 + g[0], p[1] - q[1] * .8 + g[1], 1]]); }
  const cut = [0, .25, .5, .75, 1].map((u) => at(u, 1)), out = path([...L.map((p, i) => i === n - 1 ? [...p, 1] : p), ...cut.slice(1, 4), ...[...R].reverse().map((p, i) => i === 0 ? [...p, 1] : p)]), row = (v) => path([0, .25, .5, .75, 1].map((u) => at(u, v)), false); let fl = ""; for (let i = 0; i < 3; i++) { const c = at((i + .5) / 3, .82), r = .05 * k; for (let j = 0; j < 6; j++) { const g = j * TAU / 6 + i, a = [c[0] + Math.cos(g) * r, c[1] + Math.sin(g) * r]; fl += `M${f1(lerp(c[0], a[0], .25))} ${f1(lerp(c[1], a[1], .25))}L${f1(a[0])} ${f1(a[1])}`; } }
  return `<path d="${d}" fill="${M.shawl}" stroke="${E.ink}" stroke-width="${f1(w * .8)}" stroke-linejoin="round"/>` + shape(out, M.shawl, fillP(path([...R.slice(3).map((p) => [p[0] + ux * 9, p[1] + uy * 9]), ...R.slice(3).map((p, i) => at(.66, (i + 3) / (n - 1))).reverse()]), M.shawlD, .4) + line(row(.7), Math.max(1.6, .011 * k), pale, .9) + line(row(.94), Math.max(1.6, .011 * k), pale, .9) + line(fl, Math.max(2, .026 * k), pale, .95), 0) + (() => { const o1 = S[0] > Q[0], O = o1 ? L : R, I = o1 ? R : L, c2 = o1 ? cut : [...cut].reverse(), e9 = I.slice(9); return ink(path([...O.slice(0, n - 1), [...O[n - 1], 1], ...c2.slice(1, 4), [...I[n - 1], 1]], false), w, { swell: .16 }) + taperLine(e9, w * 1.1, { a: .5, b: 0 }); })();
}
const dressFold = (F, k, L, ww = .06, op = .8) => fold(L.map(F), k * ww, M.gdressD, op);
function belt(F, k, y, hw, o = {}) {   // the cord round her waist, two turns and two ends
  const w = .085 * k, sag = .05, L = (dy) => [[-hw, y + dy], [-hw * .5, y + dy + sag * .7], [0, y + dy + sag], [hw * .5, y + dy + sag * .7], [hw, y + dy]].map(F), kx = o.x ?? -.12, sw = (o.swing ?? 0) * .1, u = o.off ?? 0; if (u >= .98) return "";
  return rope(L(.09), w) + rope(L(0), w) + (o.back ? "" : rope([[kx, y + .08], [kx - .05 + sw * .4, y + .4], [kx - .02 + sw, y + .78]].map(F), w) + rope([[kx + .02, y + .08], [kx + .1 + sw * .4, y + .45], [kx + .1 + sw, y + .98]].map(F), w) + knotAt(...F([kx, y + .07]).slice(0, 2), 10, .1 * k, 3));
}
function neck(F, k, C, o = {}) {   // C = [base, top] centres (hh): the neck, two soft lines, the shadow of the chin
  const w = lwG(k), d = tube(sample([C[0], [(C[0][0] + C[1][0]) / 2, (C[0][1] + C[1][1]) / 2], C[1]].map(F), 4), (v) => k * lerp(.165, .13, v), { root: true, tip: false }), y = C[1][1], x = (v) => lerp(C[1][0], C[0][0], v);
  return shape(d, M.gskin, (o.back ? "" : fillP(path([[x(0) - .3, y - .1], [x(.3) - .16, y + .16], [x(.4), y + .21], [x(.3) + .16, y + .15], [x(0) + .3, y - .1]].map(F)), M.gskinS, .85)) + (o.back ? "" : taperLine([[x(.6) - .05, y + .2], [x(.7) - .045, y + .28], [x(.8) - .03, y + .36]].map(F), w * .55, { col: mix(M.gskinS, E.ink, .3), a: .3, b: .3 }) + taperLine([[x(.6) + .06, y + .2], [x(.7) + .05, y + .28], [x(.8) + .03, y + .35]].map(F), w * .5, { col: mix(M.gskinS, E.ink, .3), a: .3, b: .3 })), w);
}
function shoes(F, k, L) { const w = lwG(k); return L.map(([x, y, s, r = 0], i) => { const q = [[-.16, -.1], [.02, -.13], [.2, -.06], [.36, .02], [.4, .09], [.3, .13], [-.1, .13], [-.2, .08]].map(([a, b]) => F(rot([x + a * s, y + b], [x, y], r))); logLeg({ owner: "gma." + (i ? "legR" : "legL"), fig: "gma", hip: F([x * .4, 2.7]), knee: F([x * .7, 4.1]), ankle: F([x, y - .1]), toe: q[4].slice(0, 2), k: 1, headH: k, fwd: [0, 0], fore: 1, creature: true }); return shape(q, mix(E.ink, M.gskinS, .16), fold([[-.05, -.06], [.12, -.04], [.26, .03]].map(([a, b]) => F(rot([x + a * s, y + b], [x, y], r))), w, M.gskinS, .6), w); }).join(""); }

// ================================================= BODIES (hh from the head's centre)
const TR = {
  front: { neck: [[0, .82], [0, .4]], bod: [[-.15, .7], [-.38, .82], [-.55, 1.02], [-.54, 1.55], [-.45, 2.2], [0, 2.26], [.45, 2.2], [.54, 1.55], [.55, 1.02], [.38, .82], [.15, .7]], skirt: [[-.45, 2.14], [-.62, 2.5], [-.8, 3.3], [-.98, 4.4], [-1.08, 5.36], [-.6, 5.48], [0, 5.5], [.6, 5.48], [1.08, 5.36], [.98, 4.4], [.8, 3.3], [.62, 2.5], [.45, 2.14], [0, 2.2]], sh: [[-.55, 1.06], [.55, 1.06]], q: [[-.2, .8], [.2, .8]], waist: [2.16, .47],
    foot: [[-.42, 5.52, -.9], [.42, 5.52, .9]], folds: [[[-.2, 2.4], [-.32, 3.4], [-.44, 4.8], [-.46, 5.4]], [[.08, 2.5], [.1, 3.4], [.04, 4.6], [.06, 5.42]], [[.3, 2.4], [.44, 3.2], [.6, 4.4], [.64, 5.4]]] },
};
const shawlFront = (F, k, st, o = {}) => {   // two ends crossing on the breast
  const rim = st.rim, L = shawl([[-.1, .62], [-.23, .8], [-.22, 1.12], [-.06, 1.44], [.2, 1.72]].map(F), [[-.3, .7], [-.64, .86], [-.8, 1.26], [-.7, 1.72], [-.22, 2.02]].map(F), k, { t: st.t, swing: st.swing, hem: [.42, 1], out: -1, folds: [[.1, .5, .75, .3]], rim, bow: .02 }), R = shawl([[.1, .62], [.23, .8], [.22, 1.12], [.06, 1.44], [-.2, 1.72]].map(F), [[.3, .7], [.64, .86], [.8, 1.26], [.7, 1.72], [.22, 2.02]].map(F), k, { t: st.t, swing: st.swing, hem: [.42, 1], out: 1, folds: [[.1, .5, .75, .3]], rim, bow: .02 });
  return L.svg + R.svg;
};
const POSES = {};
export const GMA_POSES = ["door", "throw", "clamp", "ear", "backPair", "pull", "tie", "rope", "tiny", "unravel", "carry", "handIn"];
function frontBody(c, o = {}) {   // whole front figure; arms on top, shawl flaps on the arms
  const { F, k, st } = c, B = TR.front, w = lwG(k), full = st.legs !== false;
  let s = ""; if (full) s += shoes(F, k, B.foot) + shape(B.skirt.map(F), M.gdress, fillP(path([[.5, 2.2], [.3, 3], [.5, 4], [.42, 5.7], [1.4, 5.7], [1.2, 2.4]].map(F)), M.gdressD, .75) + B.folds.map((L) => dressFold(F, k, L, .13, .85)).join("") + fold([[-.5, 2.8], [-.66, 3.6], [-.8, 4.9]].map(F), k * .03, M.gdressL, .7) + rimOf(path(B.skirt.map(F)), st.rim, w), w);
  s += shape(B.bod.map(F), M.gdress, fillP(path([[.2, .7], [.24, 1.4], [.12, 2.3], [.8, 2.3], [.8, .7]].map(F)), M.gdressD, .7) + dressFold(F, k, [[-.2, 1.7], [-.16, 1.9], [-.2, 2.14]], .05) + dressFold(F, k, [[.02, 1.75], [.06, 1.95], [.02, 2.14]], .05), w);
  if (st.cord !== false) s += belt(F, k, 2.14, .47, { swing: st.swing, off: o.beltOff });
  s += neck(F, k, [[0, .84], [(st.hx ?? 0) * .5, .38]]) + shape([[-.17, .76], [-.1, .84], [0, .87], [.1, .84], [.17, .76], [.2, .86], [0, .98], [-.2, .86]].map(F), M.gdressL, "", w * .7);
  return s;
}
const mid = (a, b, u = .5) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
// front family: arms = { L: {...limb}, R }, which arm crosses in front
function front(c, L, R, o = {}) {
  const { F, k, st } = c, B = TR.front, body = frontBody(c, o) + shawlFront(F, k, st);
  const A = c.limb("armL", F(B.sh[0]), { side: 1, bend: 1, ...L }), Z = c.limb("armR", F(B.sh[1]), { side: -1, bend: -1, ...R });
  const fl = (a, q, i) => a ? flap(F(q), F(B.sh[i]), a.a.elbow, k, { t: st.t + i, len: a.flap }) : "";
  // hands before the chest: the forearm lies OVER the shawl from the elbow to the fist (22 Dec: without it the fists float on the shawl)
  const over = (a) => { if (!a || !o.fore) return ""; const L = a.a.elbow, W = a.a.wrist, w = lwG(k), dx = W[0] - L[0], dy = W[1] - L[1], C = [0, .25, .5, .75, 1].map((u) => { const b = Math.sin(Math.PI * u) * .03 * k; return [L[0] + dx * u, L[1] + dy * u + b]; }), S = sample(C, 4), T = (sc, oy = 0) => path(tubePts(S.map((p) => [p[0], p[1] + oy]), (v) => k * sc * lerp(.185, .125, sm(.05, 1, v)), { tip: false, root: true })); return `<path d="${T(1)}" fill="${M.gdress}" stroke="${E.ink}" stroke-width="${f1(w * 1.1)}" stroke-linejoin="round"/>` + `<path d="${T(.5, .06 * k)}" fill="${M.gdressD}" opacity=".6"/>`; };
  return { back: o.under ?? "", front: body + (A?.arm ?? "") + fl(A, B.q[0], 0) + (Z?.arm ?? "") + fl(Z, B.q[1], 1) + over(A) + over(Z), hands: (o.between ?? "") + (A?.hand.svg ?? "") + (Z?.hand.svg ?? "") + (o.over ?? ""), A, Z };
}
const REST = { L: { hh: [-.62, 2.42], pose: "relax" }, R: { hh: [.62, 2.42], pose: "relax" } };
POSES.door = (c) => front(c, { hh: [-.5, 2.35], pose: "relax" }, { hh: [.36, 1.32], pose: "cup", aim: 200 });   // the candle's dish stands on at.handR
POSES.clamp = (c) => { const r = front(c, { hh: [-1.2, 1.2], el: [-.74, 1.74], pose: "hold", aim: 178, side: -1 }, { hh: [.5, 2.2], pose: "relax" }); return { ...r, more: { armR: r.Z?.arm ?? "" } }; };
POSES.ear = (c) => front(c, { hh: [-.74, .3], el: [-.88, 1.3], pose: "open", aim: -92, side: -1 }, { hh: [-.4, 1.62], el: [.5, 1.86], pose: "spreadBack" });
POSES.pull = (c) => {   // u 0..1: the cord comes off the waist in one long pull
  const { F, k, st } = c, u = clamp(st.u ?? 0), v = ease(u), hR = L2([.1, 2.12], [.92, 1.18], v), hL = L2([-.42, 2.05], [-.4, 1.62], v), P = [[-.2, 2.9 - v * .5], [-.34, 2.3 - .1 * v], hL, [lerp(hL[0], hR[0], .5), Math.max(hL[1], hR[1]) + .34 * (1 - v * .75)], hR, [hR[0] + .06, hR[1] + .3], [hR[0] + .02, hR[1] + .3 + .5 * v]].map(F);
  return front(c, { hh: hL, el: [-.82, 1.72], pose: "fist", aim: 10, side: -1, holds: "cord" }, { hh: hR, el: L2([.78, 1.7], [1.04, 1.86], v), pose: "fist", aim: 180 + 30 * v, side: 1, holds: "cord" }, { fore: true, beltOff: v > .5 ? 1 : 0, between: st.drawCord === false ? "" : cord({ path: P, k, t: st.t, knots: 0 }).svg });
};
export function tiePath(u) {   // the loop that becomes the knot (hh, middle at 0, 1.36)
  const s = 1 - ease((u - .4) / .5), a = ease(u / .42), h = lerp(.42, .72, ease((u - .45) / .5)), z = .1 + .3 * s * a, y = 1.36, L = [[-h, y - .04], [-h * .5, y + .02]]; for (let i = 0; i <= 7; i++) { const an = (110 + 50 * i * a) * D; L.push([z * Math.cos(an) * -1 * (.4 + .6 * a), y - z * .9 * a + z * .95 * a * Math.sin(an) + .02]); } L.push([h * .5, y + .02], [h, y - .04]); return { L, h, s, tight: clamp((u - .62) / .3) };
}
POSES.tie = (c) => {
  const { F, k, st } = c, u = clamp(st.u ?? 0), Q = tiePath(u), hit = Math.exp(-(((u - .97) / .05) ** 2)), sh = st.shake ?? hit, j = sh * .012 * Math.sin((st.t ?? 0) * 80), round = Math.sin(Math.PI * clamp(u / .45)), en = ease(st.enter ?? 1), hL = L2([-.4, 1.62], [-Q.h + j, 1.32], en), hR = L2([.92, 1.18], [Q.h - .34 * round + j, 1.32 - .3 * round], en), n0 = st.knots ?? 0;
  const L = Q.L.slice(1, -1), end = [[...hR], [hR[0] + .16, hR[1] + .18], [hR[0] + .2, hR[1] + .7], [hR[0] + .12, hR[1] + 1.3]], lead = [[hL[0] - .1, 3.1], [hL[0] - .2, 2.3], [hL[0] - .14, 1.6], hL], P0 = [...lead, ...L, ...end], re = (Q2, m) => Array.from({ length: m }, (_, i) => { const f = i / (m - 1) * (Q2.length - 1), q = Math.min(Q2.length - 2, Math.floor(f)); return L2(Q2[q], Q2[q + 1], f - q); }), P = (en < 1 ? re([[-.2, 2.4], [-.34, 2.2], [-.4, 1.62], [.26, 1.7], [.92, 1.18], [.98, 1.48], [.94, 1.98]], P0.length).map((q, i) => L2(q, P0[i], en)) : P0).map(F), cr = st.drawCord === false ? { svg: "", at: {} } : cord({ path: P, k, t: st.t, knots: n0, pos: Array.from({ length: n0 }, (_, i) => .03 + i * .045) }), kn = F([j, 1.37]), kr = .16 * k * ease(Q.tight);
  const r = front(c, { hh: hL, el: [-.86 - .1 * (Q.h - .42), 1.86], pose: "fist", aim: -22, side: -1, holds: "cord" }, { hh: hR, el: [.86 + .1 * (Q.h - .42), 1.86 - .1 * round], pose: "fist", aim: 202, side: 1, holds: "cord" }, { fore: true, beltOff: 1, between: cr.svg + (kr > 2 && st.drawCord !== false ? knotAt(kn[0], kn[1], 0, kr, 4) : "") }); r.more = { knot: kn.slice(0, 2), knotR: kr }; return r;
};
POSES.unravel = (c) => {   // u 0..1: twelve knots run open, the cord falls to threads between her fists (arms as in `tie`: sleeves seen, elbows out)
  const { F, k, st } = c, u = clamp(st.u ?? 0), hL = [-.5, 1.34 + .08 * u], hR = [.5, 1.34 + .08 * u], P = [[-.66, 3.1], [-.74, 2.3], [-.66, 1.6], hL, [-.24, 1.46], [0, 1.52], [.24, 1.46], hR, [.66, 1.6], [.74, 2.3], [.66, 3.1]].map(F), cr = cord({ path: P, k, t: st.t, knots: st.knots ?? 12, loose: u, fall: st.fall ?? .6, pad: .02 });
  return front(c, { hh: hL, el: [-.88, 1.9], pose: "fist", aim: -22, side: -1, holds: "cord" }, { hh: hR, el: [.88, 1.9], pose: "fist", aim: 202, side: 1, holds: "cord" }, { fore: true, beltOff: 1, between: cr.svg });
};
POSES.ropeFront = (c) => {   // 12b: big, the cord pulled tight to the right edge of the frame
  const { F, k, st } = c, t = st.t ?? 0, sh = (st.shake ?? .6) * .012, j = sh * Math.sin(t * 70), j2 = sh * Math.sin(t * 83 + 1), hL = [-.36 + j, 1.5 + j2], hR = [.24 + j2, 1.3 + j], far = st.to ? c.inv(st.to) : [1.5, .8], P = [[-.3, 3.6], [-.62, 2.9], [-.7, 2.1], hL, [-.06 + j, 1.4], hR, [lerp(hR[0], far[0], .5), lerp(hR[1], far[1], .5) + .03], far].map(F), n = st.knots ?? 12;
  const cr = st.drawCord === false ? { svg: "", at: {} } : cord({ path: P, k, t, knots: n, shake: (st.shake ?? .6) * .014 * k, slip: st.slip, slipKnot: n - 3, loose: st.loose, pad: .03 });
  return front(c, { hh: hL, el: [-.86, 1.98], pose: "fist", aim: -28, side: -1, holds: "cord" }, { hh: hR, el: [.84, 1.9], pose: "fist", aim: 208, side: 1, holds: "cord" }, { fore: true, beltOff: 1, between: cr.svg });
};
// profile, leaning back against the pull (I4). Faces screen right
POSES.ropeSide = (c) => {
  const { F, k, st } = c, w = lwG(k), t = st.t ?? 0, pl = st.pull ?? .5, hU = [1.24 + .05 * pl, .98], hD = [.98 + .05 * pl, 1.62], sh = (st.shake ?? .2) * .012, j = sh * Math.sin(t * 74), a1 = [hU[0] + j, hU[1]], a2 = [hD[0] + j, hD[1]], far = st.to ? c.inv(st.to) : [2.3, -.5], gy = st.ground ?? 5.6;
  const P = [far, mid(far, a1, .5), a1, mid(a1, a2), a2, [1.0, 2.3], [1.22, 3.2], [1.6, 4.3], [1.95, gy - .12], [2.35, gy]].map(F), cr = st.drawCord === false ? { svg: "", at: {} } : cord({ path: P, k, t, knots: st.knots ?? 12, shake: (st.shake ?? .2) * .01 * k, loose: st.loose, slip: st.slip, pad: .035, r: .14 * k });
  const skirt = [[-.46, 2.0], [-.68, 2.6], [-.8, 3.5], [-.86, 4.6], [-.88, 5.3], [-.3, 5.46], [.4, 5.44], [1.1, 5.48], [1.78, 5.34], [1.5, 4.5], [1.08, 3.5], [.66, 2.6], [.38, 2.0], [0, 2.08]], bod = [[-.22, .66], [-.46, .9], [-.56, 1.3], [-.54, 1.8], [-.47, 2.16], [-.05, 2.24], [.4, 2.16], [.46, 1.7], [.42, 1.2], [.3, .86], [.12, .68]];
  const A = c.limb("armR", F([.12, 1.08]), { hh: a1, pose: "fist", aim: 0, bent: undefined, side: 1, bend: 1, holds: "cord", far: true }), Z = c.limb("armL", F([-.02, 1.14]), { hh: a2, pose: "fist", aim: -4, side: 1, bend: 1, holds: "cord" });
  let s = shoes(F, k, [[-.62, 5.52, .85, 10], [1.36, 5.52, 1.05]]) + shape(skirt.map(F), M.gdress, fillP(path([[-.5, 2.0], [-.34, 3.2], [-.4, 4.4], [-.3, 5.7], [-1.5, 5.7], [-1.3, 3]].map(F)), M.gdressD, .8) + [[[-.1, 2.3], [-.06, 3.4], [.02, 4.6], [.06, 5.4]], [[.12, 2.3], [.32, 3.4], [.52, 4.6], [.58, 5.4]], [[.28, 2.3], [.66, 3.3], [1.04, 4.4], [1.2, 5.4]]].map((L) => dressFold(F, k, L, .15, .85)).join("") + rimOf(path(skirt.map(F)), st.rim, w), w);
  s += shape(bod.map(F), M.gdress, fillP(path([[-.6, .7], [-.2, 1.2], [-.16, 2.3], [-.8, 2.3]].map(F)), M.gdressD, .7), w);
  if (st.cord === true) s += belt(F, k, 2.12, .42, { x: .16, swing: st.swing });
  s += neck(F, k, [[-.02, .82], [-.04 + (st.hx ?? 0) * .5, .36]]);
  const back = shawl([[.24, .7], [.3, 1.0], [.24, 1.36], [.12, 1.7]].map(F), [[.02, .66], [-.36, 1.3], [-.42, 1.9], [-.3, 2.4]].map(F), k, { t, fringe: false, rim: null, bow: 0 });
  const over = shawl([[.22, .72], [-.02, .6], [-.3, .66], [-.6, .94], [-.92, 1.44]].map(F), [[.5, 1.2], [.22, 1.6], [-.2, 2.0], [-.68, 2.34], [-1.16, 2.5]].map(F), k, { t, swing: (st.swing ?? 0) - .4, hem: [.1, 1], out: 1, bow: .06, folds: [[.12, .3, .9, .36, .05], [.35, .5, .95, .55, .04]], rim: st.rim });
  return { back: "", front: s + (A?.arm ?? "") + (Z?.arm ?? "") + over.svg, hands: cr.svg + (A?.hand.svg ?? "") + (Z?.hand.svg ?? ""), A: Z, Z: A, more: { knots: cr.at.knots } };
};
POSES.rope = (c) => (c.st.view ?? "side") === "front" ? POSES.ropeFront(c) : POSES.ropeSide(c);
function backBody(c, o = {}) {
  const { F, k, st } = c, B = TR.front, w = lwG(k); let s = "";
  if (st.legs !== false) s += shoes(F, k, B.foot) + shape(B.skirt.map(F), M.gdress, fillP(path([[.42, 2.2], [.3, 3], [.46, 4], [.4, 5.7], [1.4, 5.7], [1.2, 2.4]].map(F)), M.gdressD, .75) + B.folds.map((L) => dressFold(F, k, L, .13, .85)).join("") + rimOf(path(B.skirt.map(F)), st.rim, w), w);
  s += shape(B.bod.map(F), M.gdress, fillP(path([[.2, .7], [.24, 1.4], [.12, 2.3], [.8, 2.3], [.8, .7]].map(F)), M.gdressD, .7), w); if (st.cord !== false) s += belt(F, k, 2.14, .47, { back: true });
  return s + neck(F, k, [[0, .84], [(st.hx ?? 0) * .5, .3]], { back: true });
}
const shawlBack = (F, k, st) => shawl([[-.4, .74], [-.16, .62], [0, .66], [.16, .62], [.4, .74]].map(F), [[-.8, 1.62], [-.46, 2.0], [0, 2.34], [.46, 2.0], [.8, 1.62]].map(F), k, { t: st.t, swing: st.swing, out: 0, bow: 0, folds: [[.2, .1, .34, .52], [.8, .1, .66, .52], [.5, .12, .5, .5, .04]], rim: st.rim, dark: .22 }).svg;
function backFig(c, L, R, o = {}) {   // hands that work in front of her are hidden: arms first, then trunk and shawl
  const { F, k, st } = c, B = TR.front, A = c.limb("armL", F([-.52, 1.06]), { side: -1, bend: 1, ...L }), Z = c.limb("armR", F([.52, 1.06]), { side: 1, bend: -1, ...R }), fl = (a, q, i) => a ? flap(F(q), F(B.sh[i]), a.a.elbow, k, { t: st.t + i, len: .66 }) : "", arms = (A?.arm ?? "") + (Z?.arm ?? ""), hs = (A?.hand.svg ?? "") + (Z?.hand.svg ?? "");
  return { back: o.handsFront ? "" : hs + arms, front: backBody(c) + (o.handsFront ? arms : "") + (o.flat ? "" : fl(A, [-.24, .8], 0) + fl(Z, [.24, .8], 1)) + shawlBack(F, k, st) , hands: o.handsFront ? hs : "", A, Z };
}
POSES.throw = (c) => { const u = c.st.u ?? 1, v = ease(u); return backFig(c, { hh: L2([-.5, 1.3], [-1.35, .5], v), el: L2([-.8, 1.72], [-1.12, 1.24], v), pose: "push", bent: -14, bend: -1 }, { hh: L2([.5, 1.3], [1.35, .5], v), el: L2([.8, 1.72], [1.12, 1.24], v), pose: "push", bent: 14, bend: 1 }); };
POSES.backPair = (c) => backFig(c, { hh: [-.7, 1.7], pose: "spreadBack" }, { hh: [.5, 2.2], pose: "relax", aim: 95 }, { handsFront: false });
POSES.tiny = (c) => {   // small figures: view "back" (3c leaning on the shutters), "away" (15a), "front" (18a, 18b, the cord in both hands)
  const { F, k, st } = c, v = st.view ?? "front"; if (v === "back") return backFig(c, { hh: [-.62, .3], pose: "push", aim: -95 }, { hh: [.62, .36], pose: "push", aim: -85 });
  if (v === "away") return front(c, { hh: [-.3, 1.5], el: [-.8, 1.85], pose: "fist", aim: 20, side: -1 }, { hh: [.3, 1.56], el: [.8, 1.88], pose: "fist", aim: 160, side: 1 }, { beltOff: 1, between: st.drawCord === false ? "" : cord({ path: [[-.5, 3.4], [-.52, 2.4], [-.3, 1.52], [0, 1.6], [.3, 1.56], [.5, 2.4], [.46, 3.5]].map(F), k, knots: st.knots ?? 12 }).svg });
  return front(c, { hh: [-.36, 1.5], el: [-.84, 1.88], pose: "fist", aim: 20, side: -1 }, { hh: [.36, 1.5], el: [.84, 1.88], pose: "fist", aim: 160, side: 1 }, { beltOff: 1, between: st.drawCord === false ? "" : cord({ path: [[-.74, 4.4], [-.66, 3], [-.36, 1.5], [0, 1.72], [.36, 1.5], [.68, 3], [.8, 4.5]].map(F), k, knots: st.knots ?? 12, pad: .02 }).svg });
};
POSES.carry = (c) => {   // 20: Nico sits on her arm at the screen left of her: seat = her forearm, the other hand on his back. Draw his front between her front and her hands
  const { F, k, st } = c, { A, Z, ...r } = front(c, { hh: [-.14, 2.0], el: [-.92, 1.86], pose: "spreadBack", aim: 4 }, { hh: [-.2, 1.56], el: [.62, 1.86], pose: "spreadBack", aim: 188 });
  // the forearm under him goes over his shirt, the upper arm stays behind him
  const low = A ? clipTo(path([[-1.6, 1.66, 1], [-.5, 1.8, 1], [.6, 1.7, 1], [.6, 2.7, 1], [-1.6, 2.7, 1]].map(F)), A.arm) + A.hand.svg : "";
  return { ...r, hands: low + (Z?.hand.svg ?? ""), A, Z, more: { seat: F([-.405, 2.02]) } };
};
POSES.handIn = () => ({ front: "" });
const YAW0 = { door: 12, throw: 178, clamp: -40, ear: -62, backPair: -150, pull: 14, tie: 8, unravel: 4, carry: -20 }, EX0 = { door: "knowing", throw: "grim", clamp: "command", ear: "whisper", backPair: "whisper", pull: "grim", tie: "grim", rope: "strain", unravel: "empty", carry: "thankful" }, TW0 = { door: .2, clamp: -.55, ear: -.85, carry: -.3, pull: .15, backPair: -.3 }, LN0 = { ropeSide: -17, ear: -6, clamp: -4 }, PIT0 = { door: -2, tie: 6, unravel: 14, ear: 6 };
export function gmaBody(pose, st0 = {}) {
  const st = { t: 0, ...st0 }; if (!POSES[pose]) throw new Error(`lz-gma: no pose "${pose}" (have ${GMA_POSES.join(", ")})`);
  const k = st.k ?? 300, side = pose === "rope" && (st.view ?? "side") === "side", key = side ? "ropeSide" : pose, fl = st.flip ? -1 : 1, hip = [0, 2.2], ln = (LN0[key] ?? 0) * (st.pull !== undefined && side ? .6 + .8 * st.pull : 1) + (st.lean ?? 0), tw = st.twist ?? TW0[pose] ?? 0, br = (st.breath ?? 1) * Math.sin(st.t / 3.6 * TAU + (st.seed ?? 2)) * .011;
  // the head's rest centre is st.x, st.y whatever the lean: the hips shift instead
  const off = rot([0, 0], hip, ln), B = (p) => { const v = clamp((hip[1] - p[1]) / hip[1], 0, 1.05), ch = Math.exp(-(((p[1] - 1.15) / .5) ** 2)); p = [p[0], p[1] - .09 * sm(.5, .72, p[1]) * (1 - sm(2.6, 5, p[1])), ...p.slice(2)]; let q = [(p[0] * (1 - .1 * Math.abs(tw)) + (p[1] > .5 && p[1] < 2.6 ? tw * .1 * Math.max(0, 1 - Math.abs(p[0]) / .9) * sm(.5, .8, p[1]) * (1 - sm(1.9, 2.6, p[1])) : 0)) * (1 + br * ch * .9), p[1] - br * v * .7]; if (ln) q = rot(q, hip, ln * sm(0, .8, v)); return [q[0] - (st.pin === "hips" ? 0 : off[0]), q[1] - (st.pin === "hips" ? 0 : off[1]), ...p.slice(2)]; };
  const F = (p) => { const q = B(p); return [st.x + q[0] * k * fl, st.y + q[1] * k, ...p.slice(2)]; }, inv = (p) => { let q = [(p[0] - st.x) / k * fl + (st.pin === "hips" ? 0 : off[0]), (p[1] - st.y) / k + (st.pin === "hips" ? 0 : off[1])]; if (ln) q = rot(q, hip, -ln * sm(0, .8, clamp((hip[1] - q[1]) / hip[1], 0, 1.05))); return q; };
  const lim = (nm, from, o) => { let own = st[nm]; if (own === null) return null; if (Array.isArray(own)) own = { to: own }; const { hh, el, side: sd = 1, bend = 1, aim, u: u0, ...r } = o, base = F(hh).slice(0, 2), a = { ...r, ...(own ?? {}) }, to = own?.to ? (own.u === undefined ? own.to : L2(base, own.to, ease(own.u))) : base, am = own?.aim ?? aim; delete a.to; delete a.u; if (el && (!own?.to || (own.u !== undefined && own.u < 1)) && !a.elbow) { a.elbow = F(el).slice(0, 2); if (own?.to) a.elbow = L2(a.elbow, L2(from.slice(0, 2), own.to, .5).map((v, i) => v + (i ? .25 * k : 0)), ease(own.u)); } if (u0 !== undefined) a.u = u0; if (own?.poseU !== undefined) a.u = own.poseU;
    const R = limb({ from: from.slice(0, 2), k, sleeve: "gdress", size: "woman", owner: "gma", ...a, to, side: (own?.side ?? sd) * fl, bend: (own?.bend ?? bend) * fl, swing: 1, ...(am === undefined ? {} : { aim: own?.aim !== undefined ? am : fl > 0 ? am : 180 - am }) }); R.flap = own?.flap ?? r.flap; return R; };
  const r = POSES[pose]({ F, k, st, inv, limb: lim }), hp = F([st.hx ?? 0, 0]), ax = r.A, zx = r.Z, sd2 = fl > 0 ? [ax, zx] : [zx, ax];
  return { back: lean(r.back ?? ""), front: lean(r.front ?? ""), hands: lean(r.hands ?? ""), at: { neck: F([0, .72]).slice(0, 2), headAt: { x: hp[0], y: hp[1], roll: ln * .35 * fl, k }, shoulderL: F([-.55 * fl, 1.06]).slice(0, 2), shoulderR: F([.55 * fl, 1.06]).slice(0, 2), handL: sd2[0]?.grip, handR: sd2[1]?.grip, waist: F([0, 2.16]).slice(0, 2), ...(r.more ?? {}) } };
}
export function gma(pose, st = {}, head = {}) {
  if (pose === "handIn") return handIn(st);
  const b = gmaBody(pose, st), fl = st.flip ? -1 : 1, a = b.at.headAt, tiny = pose === "tiny" ? { back: { yaw: 178 }, away: { yaw: 62, expr: "away", pitch: 8 }, front: { yaw: 0, expr: "horror" } }[st.view ?? "front"] : pose === "rope" ? ((st.view ?? "side") === "side" ? { yaw: 78, pitch: -14 } : { yaw: 28, expr: "afraid" }) : {};
  const h = gmaHead({ t: st.t ?? 0, seed: st.seed ?? 8, rim: st.rim, k: a.k, pitch: PIT0[pose] ?? 0, expr: EX0[pose] ?? "calm", ...tiny, yaw: (tiny.yaw ?? YAW0[pose] ?? 0) * fl, ...head, x: head.x ?? a.x, y: head.y ?? a.y, roll: (head.roll ?? 0) + a.roll, neckBase: b.at.neck });
  return { back: b.back + h.back, front: b.front + h.front, hands: b.hands, svg: b.back + h.back + b.front + h.front + b.hands, at: { ...b.at, ...h.at }, b, h };
}
// 22a: her hand and sleeve alone, from behind onto a shoulder. to [x, y] = the shoulder, from = where the arm comes from
export function handIn(st = {}) {
  const k = st.k ?? 500, to = st.to ?? [st.x ?? 540, st.y ?? 960], from = st.from ?? [to[0] + 1.5 * k, to[1] - .3 * k], u = ease(st.u ?? 1), p = L2([to[0] + (from[0] - to[0]) * .6, to[1] + (from[1] - to[1]) * .6 - .1 * k], to, u), sd = from[0] > to[0] ? -1 : 1;
  const r = limb({ from, to: p, k, sleeve: "gdress", size: "woman", owner: "gma", pose: "relax", poseTo: "spreadBack", u, side: sd, bend: sd, bent: st.bent ?? 18 * sd, edge: true, touch: st.touch });
  return { back: "", front: r.arm, hands: r.hand.svg, svg: r.arm + r.hand.svg, at: { handL: r.grip, handR: r.grip, wrist: r.a.wrist, tip: r.hand.at.tip } };
}
