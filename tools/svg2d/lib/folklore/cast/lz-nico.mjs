// La Lechuza (new version): NICO, 10 months (task C, 22 Dec 2026). Soft puppet, typed off crop-I1-people, crop-I3-nico, crop-I6-people.
// ============================== USAGE ==============================
//   import { nico, nicoHead, nicoBody, foot, blinkAt, ease, NICO_EXPR, NICO_POSES } from "./folklore/cast/lz-nico.mjs";      per frame: LZ.resetIds(); LZ.mood(...) first.
//   THE SHORT WAY: nico(pose, st, head) -> { back, front, hands, svg (all in order), at }
//     st.x, st.y = the REST CENTRE OF HIS HEAD (LP.VIEWS[...].heads.nico), st.k = px per hh (his head is 1/4 of him). `head` only says what the face does; yaw, pitch and roll have a default per pose (head.yaw / pitch replace it, head.roll is added).
//   st for every pose: t, seed, flip (mirrors him), lean (deg), breath (1; 0 = held), cry 0..1 (the chest heaves), sockL / sockR: false = bare foot (HIS two feet: sockR = his right one = screen left when he faces us; in `held` the nearer foot at screen left),
//        armL / armR (SCREEN left / right arm before flip): [x, y] px = the wrist goes there | { to, u 0..1, fist 0..1, ang } | null, rim { side, col, a }
//   head: yaw (+ = screen right; every angle: 0 front, 40 three quarter, 85 profile, 135-180 from behind), pitch (+ down; -26 = laughs up), roll, expr: name | { from, to, u } | { name, ...fields }, look [x, y], blink: blinkAt(t, seed), talk 0..1 (opens the mouth: a laugh or a cry that pulses),
//        past: (t) => ({ x, y, roll, yaw }) (the tuft trails), wind 0..1      expr: laugh (eyes shut, I3) happy (I1) smile curious quiet (18b) cry (15c) sleepy
//   poses and their own numbers:
//      reach      (1) in the cradle, both arms up. PR.cradle: back, nico, front. The arms wave and the feet kick by themselves.
//      lookDown   (3a) the same seat, turned to the floor (armL on the rim if you like). reach -> lookDown: cut or turn the head first (head.yaw), then swap
//      crawlFront (3c) toward us: phase (1 = both hands once; 1.5 a second)          crawlSide (5a) profile to screen right, flip: true = left: phase; x, y is the head, he is 2.4 k long behind it, floor = y + 1.72 k. YOU move x with the phase (0.6 k per 1)
//      pullUp     (5c) from behind: u 0 crawls, .22 hands on the rim, .5 stands, .62-.78 falls forward with it, 1 crawls on (then hold u 1 and move x, y with phase). Basket: PR.basket({ x: st.x - .95 k, y: st.y + 1.05 k, w: 1.35 k, tip: at.tip }) drawn BEFORE him
//      sitLaugh   (6: I3) sits, arms up; up 0..1 (0 = hands on his knees), clap 0..1 (1 = hands together: go up and back in 0.6-0.8 s)
//      under      (the bump) draws nothing
//      foot       (15b) = foot({ x, y (centre), h 380, toes 0..1 (spread), rot, flip, t }): one bare foot, its ankle at the top runs into the feathers (at.ankle = Luz's hand)
//      held       (15c, 16-18b: I6) in arms or on a lap, three quarter: sockOn 0..1 = the sock goes on the near foot (0 bare, 1 on; at.footR = her hand), toes 0..1. Her forearm goes over at.waist, at.seat; his cheek at.cheek
//      hairBig    (17) the back of his head and shoulders, huge: at.crown, at.ear          arm (20) sits on Grandma's arm: armR [x, y] = her hair, grab 0..1; at.seat
//   at: headAt, neck, shoulderL / R, handL, handR, seat, + crown chin mouth ear cheek (far side) cheekN eyeL eyeR neckTop
//   nicoHead(o) -> { back, front, at }, nicoBody(pose, st) -> { back, front, hands, at }: the halves. Weight 10-45 KB. sockOn(C, k, u), bareFoot(C, k) = one sock / foot along shin, ankle, toe.
// Pure functions, no state, no random. Files: lz-family-kit.mjs (internal), proof + gate board: lz-family-proof.mjs
// ===================================================================
import * as LZ from "../../legend-lz-look.mjs";
import { logArm, logHand, logLeg, logHead } from "../../limbs.mjs";
import { D, TAU, sm, ease, L2, rot, fillP, line, clipTo, rimOf, headT, keyAt, exprOf, blinkAt, fold, lag, lean, path, sample, tubePts, tube, ink, shape, taperLine, f1 } from "./lz-family-kit.mjs";
export { blinkAt, ease };
const { M, E, clamp, lerp, mix, hash } = LZ;
const lwN = (k) => Math.max(3.4, 0.023 * k);

// ================================================= HEAD
const YAWS = [0, 40, 85, 135, 180];
const H = {
  skin: [
    [[0, -.35], [.17, -.345], [.33, -.27], [.44, -.14], [.5, .01], [.515, .14], [.465, .29], [.35, .41], [.185, .482], [0, .5], [-.185, .482], [-.35, .41], [-.465, .29], [-.515, .14], [-.5, .01], [-.44, -.14], [-.33, -.27], [-.17, -.345]],
    [[.12, -.36], [.27, -.34], [.385, -.25], [.45, -.12], [.462, .02], [.5, .15], [.475, .28], [.385, .4], [.245, .475], [.08, .5], [-.09, .478], [-.225, .415], [-.325, .32], [-.36, .2], [-.3, .08], [-.25, -.06], [-.17, -.2], [-.03, -.32]],
    [[.2, -.4], [.33, -.34], [.425, -.23], [.455, -.09], [.435, .03], [.5, .105], [.455, .175], [.465, .235], [.425, .33], [.36, .44], [.22, .485], [.05, .45], [-.06, .35], [-.1, .22], [-.02, .1], [.02, -.06], [.06, -.2], [.12, -.32]],
    [[.36, -.22], [.4, -.17], [.43, -.1], [.455, -.02], [.47, .06], [.485, .16], [.47, .26], [.43, .34], [.36, .4], [.29, .43], [.22, .43], [.15, .4], [.1, .33], [.1, .25], [.16, .16], [.22, .06], [.27, -.06], [.32, -.16]],
    [[.46, -.08], [.47, -.06], [.48, -.03], [.49, 0], [.5, .06], [.5, .14], [.49, .2], [.47, .26], [.45, .3], [.43, .32], [.41, .32], [.4, .3], [.4, .26], [.41, .2], [.42, .12], [.43, .04], [.44, -.02], [.45, -.06]]],
  cap: [
    [[0, -.5], [.2, -.475], [.37, -.38], [.47, -.25], [.525, -.08], [.535, .06], [.5, .16], [.3, .2], [0, .2], [-.3, .2], [-.5, .16], [-.535, .06], [-.525, -.08], [-.47, -.25], [-.37, -.38], [-.2, -.475]],
    [[0, -.5], [.2, -.47], [.35, -.385], [.42, -.28], [.42, -.15], [.3, 0], [.1, .15], [-.08, .3], [-.22, .38], [-.36, .39], [-.47, .31], [-.53, .15], [-.55, -.02], [-.5, -.2], [-.38, -.36], [-.2, -.465]],
    [[0, -.5], [.17, -.475], [.3, -.4], [.36, -.3], [.34, -.2], [.25, 0], [.1, .15], [0, .28], [-.12, .38], [-.27, .42], [-.42, .36], [-.53, .2], [-.57, 0], [-.54, -.2], [-.42, -.37], [-.22, -.475]],
    [[0, -.5], [.2, -.475], [.34, -.39], [.43, -.26], [.46, -.12], [.42, .05], [.33, .2], [.2, .34], [.05, .41], [-.14, .42], [-.33, .37], [-.47, .24], [-.53, .06], [-.51, -.16], [-.4, -.35], [-.21, -.47]],
    [[0, -.5], [.21, -.47], [.38, -.37], [.49, -.22], [.53, -.04], [.5, .14], [.42, .28], [.27, .37], [0, .41], [-.27, .37], [-.42, .28], [-.5, .14], [-.53, -.04], [-.49, -.22], [-.38, -.37], [-.21, -.47]]],
  // the skull under the hair, seen from behind: cheeks and nape
  under: [[0, .1, .4], [-.05, .1, .4], [-.12, .1, .38], [0, .13, .46], [0, .13, .48]],
  eyeN: [[-.19, .03, 1], [.015, .03, 1], [.305, .03, .62], [.44, .03, .05], [.45, .03, 0]],
  eyeF: [[.19, .03, 1], [.335, .03, .74], [.43, .03, .02], [.45, .03, 0], [.45, .03, 0]],
  nose: [[0, .135], [.235, .135], [.45, .13], [.48, .13], [.48, .13]],
  mouth: [[0, .27, 1], [.2, .275, .9], [.365, .285, .56], [.46, .29, .05], [.47, .29, 0]],
  chN: [[-.33, .2, 1], [-.12, .22, 1], [.19, .235, .9], [.4, .22, .5], [.45, .2, .2]],
  chF: [[.33, .2, 1], [.425, .19, .6], [.47, .2, .02], [.47, .2, 0], [.47, .2, 0]],
  ear: [[-.535, .1, .5], [-.36, .17, .95], [-.06, .14, 1.05], [.3, .12, .8], [.515, .1, .5]],
  earF: [[.535, .1, .5], [.45, .1, .02], [.3, .1, .02], [-.4, .1, .02], [-.515, .1, .5]],
  tuft: [[.03, -.44], [.13, -.43], [.2, -.42], [.16, -.44], [-.02, -.45]],
};
// eo eye open, arc: the lid's curve when shut (+ laughing up, - weeping down), wide iris, bi / bo brow inner / outer lift, mo mouth open, ms corners up, mw width, sq square mouth, low cheeks push the lower lid, tear
const B0 = { eo: 1, arc: 1, wide: 1, bi: 0, bo: 0, mo: 0, ms: .5, mw: 1, sq: 0, low: 0, tear: 0, tng: 1 };
export const NICO_EXPR = {
  laugh: { eo: 0, mo: .19, ms: 1, mw: 1.2, low: 1, bi: .03, bo: .025 }, happy: { eo: 1, mo: .15, ms: .95, mw: 1.1, low: .35, bi: .02, bo: .02 }, smile: { mo: 0, ms: 1, mw: 1.05, low: .3, bi: .01 },
  curious: { eo: 1.08, wide: 1.06, mo: .035, ms: .2, mw: .5, bi: .035, bo: .02, tng: 0 }, quiet: { eo: 1.12, wide: 1.05, mo: 0, ms: -.12, mw: .55, bi: .02, bo: 0 },
  cry: { eo: 0, arc: -.55, mo: .2, ms: -.55, mw: 1.12, sq: 1, low: .4, bi: .06, bo: -.03, tear: 1 }, sleepy: { eo: 0, arc: -.8, ms: .3, mw: .6 },
};
const EARP = [[-.1, -1], [.55, -.9], [.98, -.35], [.86, .3], [.42, .78], [-.04, 1], [-.55, .72], [-.94, .06], [-.8, -.65]];
export function nicoHead(o) {
  const k = o.k, w = lwN(k), t = o.t ?? 0, sg = (o.yaw ?? 0) < 0 ? -1 : 1, yaw = Math.min(180, Math.abs(((o.yaw ?? 0) + 540) % 360 - 180)), G = keyAt(YAWS, yaw), e = exprOf(NICO_EXPR, B0, o.expr ?? "happy", "nico");
  const pf = sm(45, 82, yaw), bk = sm(95, 170, yaw), vis = yaw < 97, roll = (o.roll ?? 0) + sg * (o.pitch ?? 0) * pf * (1 - bk) * .9, pp = (o.pitch ?? 0) * (1 - pf * .85) / 90, T = headT(o, sg, roll), P = (L, c) => path(L.map(T), c), lg = lag(o);
  const dy = pp * .52, up = clamp(-pp * 3), sk = { f: M.skin, s: M.skinS, l: M.skinL };
  const S0 = G(H.skin), SK = S0.map((p, i) => { const hl = i <= 2 || i >= 16; if (i === 3 || i === 15) return [p[0], p[1] + dy * .8]; if (hl) { const y = p[1] + dy * 1.05, r = Math.hypot(p[0], y) / .485; return r > 1 && dy < 0 ? [p[0] / r, y / r] : [p[0], y]; } return [p[0],  p[1] + (i <= 4 || i >= 14 ? dy * .5 : 0) + (i > 6 && i < 12 ? Math.max(0, e.mo - .08) * .12 : 0)]; });
  const capP = G(H.cap).map((p) => [p[0], p[1]]), capD = P(capP), skD = P(SK);
  // the skull from behind
  const [ux, uy, ur] = G(H.under), under = bk > .02 ? shape([[-1, -.2], [-.96, .3], [-.62, .72], [0, .84], [.62, .72], [.96, .3], [1, -.2], [0, -.6]].map(([a, b]) => T([ux + a * ur, uy + b * ur * .92])), sk.f, fillP(P([[ux - ur, .32], [ux, .36], [ux + ur, .28], [ux + ur, .6], [ux - ur, .6]]), sk.s, .55), w) : "";
  // hair: one dark form, a few combed strands, a cut light
  const sheen = yaw < 25 ? "" : fold([[-.2, -.4], [-.36, -.26], [-.44, -.06], [-.42, .1]].map(([x, y]) => T([x + pf * .02 + bk * .06, y])), k * .035, mix(M.sheen, M.hair, .15));
  let str = ""; if (k > 150 && yaw > 25) for (const L of [[[-.05, -.34], [-.2, -.24], [-.28, -.06], [-.28, .12]], [[.02, -.24], [-.1, -.12], [-.16, .04], [-.17, .18]], [[-.3, .14], [-.32, .24], [-.3, .32], [-.26, .37]]]) str += fold(L.map(([x, y]) => T([x + bk * .14, y])), k * .013, M.sheen, .7);
  const cap = () => shape(capP.map(T), M.hair, sheen + str + rimOf(capD, o.rim, w), w);
  if (k > 330 && yaw > 100) for (let i = 0; i < 11; i++) { const a = -.4 + i * .075, z = hash(i * 3.1); str += fold([[a * .5 + .06, -.42 + .02 * i % .05], [a * .95 + .02, -.2 - z * .06], [a * 1.1, .06 + z * .05], [a * .95 + .03, .28 + z * .06]].map(T), k * (.006 + .006 * z), i % 3 ? M.hairS : M.sheen, .75); }
  // nape: a few soft points of hair over the neck
  const nape = yaw > 30 ? [[-.3, .36, 0], [-.18, .39, 1], [-.05, .38, 2]].map(([x, y, j]) => { const q = x + bk * [.08, .2, .34][j]; return `<path d="${P([[q - .07, y - .08, 1], [q - .05, y + .02], [q - .005 + bk * .01, y + .065, 1], [q + .035, y + .01], [q + .06, y - .08, 1]])}" fill="${M.hair}"/>`; }).join("") : "";
  const ear = (A) => { const [ex, ey, s] = A; if (s < .12) return ""; const f = (q) => q.map(([a, b]) => T([ex + a * .105 * s, ey + dy * -.35 + b * .125 * (.6 + .4 * s)])); return shape(f(EARP), sk.f, fillP(path(f(EARP.map(([a, b]) => [a + .3, b + .4]))), sk.s, .4) + (s > .6 ? taperLine(f([[-.3, -.45], [.25, -.55], [.45, 0], [.1, .45]]), w * .7, { col: mix(sk.s, E.ink, .5), a: .3, b: .3 }) : ""), w * lerp(.95, .7, sm(90, 120, yaw))); };
  let front = "";
  // face: shadow tone below, light tone pushed to the light, blush, features
  const inFace = fillP(P(SK.map((p) => [p[0] + (o.rim?.side ?? -1) * sg * .035 * (1 - .4 * pf), p[1] - .035])), sk.f);
  let blush = ""; if (vis) for (const A of [G(H.chN), G(H.chF)]) if (A[2] > .15) blush += `<path d="${P([[-1, .05], [-.7, -.68], [.05, -.98], [.75, -.66], [1, .08], [.66, .72], [-.04, .97], [-.72, .7]].map(([a, b]) => [A[0] + a * .1 * A[2], A[1] + dy + b * .096 - e.low * .012]))}" fill="${M.blush}" opacity=".42"/>`;
  front += under + cap() + nape;
  const farEar = ear(G(H.earF)), nearEar = ear(G(H.ear));
  if (yaw < 30) front = farEar + nearEar + front;
  if (yaw < 168) front += shape(SK.map(T), sk.s, inFace + blush + rimOf(skD, o.rim, w), 0) + ink(P([...SK.slice(2, 15)], false), w, { swell: .16 }) + ink(P([...SK.slice(14), ...SK.slice(0, 3)], false), w * .7, { swell: 0 });
  // the hairline: soft points combed to one side
  if (yaw < 120) {
    const hl = sample([SK[15], SK[16], SK[17], SK[0], SK[1], SK[2], SK[3]].map((p) => p.slice(0, 2)), 6), N = 4, low = [], a = 1 - up * .55 - pf * .3; low.push([...hl[1], 1]);
    for (let i = 0; i < N; i++) { const q0 = hl[[2, 11, 19, 26][i]], q1 = hl[[13, 21, 27, 33][i]], d = [.035, .1, .06, .035][i] * a; low.push([q0[0] + .015, q0[1] + d * .1], [lerp(q0[0], q1[0], .6), lerp(q0[1], q1[1], .6) + d * .45], [q1[0] + .02, q1[1] + d, 1]); }
    const upE = hl.slice().reverse().filter((_, i) => i % 3 === 0).map((p) => [p[0] * 1.04, Math.max(p[1] - .06, -.49)]);
    front += clipTo(P([...capP.slice(0, 6).map((p) => [p[0] * 1.02, p[1] * 1.02]), [.55, .5], [-.55, .5], ...capP.slice(10).map((p) => [p[0] * 1.02, p[1] * 1.02])]), fillP(P([...low, ...upE]), M.hair));
  }
  if (yaw >= 30) front += nearEar + farEar;
  // tuft: soft blades, they trail the head
  const [tx, ty] = G(H.tuft), sw = clamp(lg.roll * .9 + lg.x * 120, -38, 38) * sg + (o.wind ?? 0) * 14 * Math.sin(t * 7 + 1) , tb = (b, a, c) => rot([tx + a, ty + dy * .3 + c, ...b], [tx, ty], 0);
  const bl = (x0, ang, len, wd) => { const a0 = (ang + sw * .35) * D, a1 = (ang + 26 + sw) * D, r = [tx + x0, Math.max(ty + dy * .35, -.46)], m = [r[0] + Math.sin(a0) * len * .55, r[1] - Math.cos(a0) * len * .55], e2 = [m[0] + Math.sin(a1) * len * .5, m[1] - Math.cos(a1) * len * .5]; return path(tubePts(sample([r, m, e2].map(T), 4), (s) => k * wd * (1 - s * .93), { tip: false })); };
  const tufts = [[-.05, -30, .13, .036], [.0, -10, .21, .046], [.06, 22, .15, .04]].map((b) => fillP(bl(...b), M.hair)).join("");
  front += tufts;
  // eyes, brows, nose, mouth
  const at = { eyeL: null, eyeR: null }, bkk = clamp(o.blink ?? 0), lk = [clamp(o.look?.[0] ?? 0, -1, 1) * sg, clamp(o.look?.[1] ?? 0, -1, 1)];
  const eye = (A, far) => {
    const s = A[2], c = [A[0], A[1] + dy]; at[(far ? sg : -sg) < 0 ? "eyeL" : "eyeR"] = T(c).slice(0, 2); if (!vis || s < .15) return "";
    const rx = .068 * s, ry = .083, op = e.eo * (1 - bkk), side = far ? 1 : -1; let r = "";
    if (op > .16) {
      const h = ry * Math.min(1.12, op), lowr = 1 - e.low * .28, pts = [[-1.12, .1], [-.75, -.72], [0, -1.02], [.76, -.7], [1.12, .12], [.72, .74 * lowr], [0, .98 * lowr], [-.72, .76 * lowr]].map(([a, b]) => [c[0] + a * rx, c[1] + b * h]), d = P(pts), ix = c[0] + lk[0] * rx * .3 + pf * .008, iy = c[1] + lk[1] * ry * .3, R = .062 * e.wide, circ = (q) => P([[0, -1], [.72, -.7], [1, 0], [.7, .72], [0, 1.02], [-.73, .69], [-1, -.02], [-.7, -.72]].map(([a, b]) => [ix + a * R * q * (s * .3 + .7) * (1 - pf * .2), iy + b * R * 1.12 * q]));
      r += shape(d, E.white, fillP(circ(1), E.iris) + fillP(circ(.74), E.ink) + fillP(P([[ix - R * .55, iy - R * .55], [ix - R * .1, iy - R * .72], [ix + R * .05, iy - R * .3], [ix - R * .35, iy - R * .12]]), E.white) + fillP(P([[ix + R * .3, iy + R * .35], [ix + R * .5, iy + R * .3], [ix + R * .42, iy + R * .55]]), E.white, .8));
      r += `<path d="${path(tubePts(sample([[c[0] - rx * 1.22, c[1] + h * .1], ...pts.slice(1, 4), [c[0] + rx * 1.22, c[1] + h * .1]].map(T), 4), (v) => w * .62 * (.45 + .75 * Math.sin(Math.PI * v)), {}))}" fill="${E.ink}"/>` + taperLine([pts[5], pts[6], pts[7]].map(T), w * .5, { col: mix(sk.s, E.ink, .5), a: .3, b: .3 });
    } else { const h = e.eo < .16 ? e.arc * .055 : -.03; r += `<path d="${path(tubePts(sample([[c[0] - rx * 1.25, c[1] + h * .55], [c[0] - rx * .6, c[1] - h * .45], [c[0], c[1] - h * .85], [c[0] + rx * .6, c[1] - h * .45], [c[0] + rx * 1.25, c[1] + h * .55]].map(T), 4), (v) => w * .62 * (.4 + .75 * Math.sin(Math.PI * clamp(v))), {}))}" fill="${E.ink}"/>`; }
    if (e.tear > .05) r += shape([[0, -.9], [.5, 0], [.35, .8], [-.3, .82], [-.5, .05]].map(([a, b]) => T([c[0] + side * rx * 1.15 + a * .035, c[1] + .09 + .03 * Math.sin(t * 5) + b * .05])), E.tear, "", w * .5, { swell: 0 });
    const by = c[1] - .155 - .02, q = [[-side * -.06, e.bi * -1 + .012], [0, -(e.bi + e.bo) / 2 - .012], [side * .07, -e.bo + .012]]; const Lb = [[c[0] - side * .065 * s, by - e.bi + .008], [c[0], by - (e.bi + e.bo) / 2 - .016], [c[0] + side * .07 * s, by - e.bo + .01]];
    return r + `<path d="${path(tubePts(sample(Lb.map(T), 5), (v) => w * .55 * (.4 + .7 * Math.sin(Math.PI * v)), {}))}" fill="${M.hair}"/>`;
  };
  if (vis) {
    front += eye(G(H.eyeN), false) + eye(G(H.eyeF), true);
    const [nx, ny0] = G(H.nose), ny = ny0 + dy * 1.1; if (pf < .8) front += taperLine([[nx - .035, ny - .004], [nx - .012, ny + .022], [nx + .02, ny + .02], [nx + .038, ny - .008]].map(T), w * .8, { col: mix(sk.s, E.ink, .45), a: .3, b: .3 }) + fillP(P([[nx - .03, ny - .03], [nx, ny - .048], [nx + .028, ny - .03], [nx, ny - .012]]), sk.l, .7);
    front += mouth();
  }
  function mouth() {
    const [mx, my0, ms0] = G(H.mouth), my = my0 + dy * .9, tk = clamp(o.talk ?? 0), mo = Math.max(e.mo * (1 - .35 * (o.talk === undefined ? 0 : 1 - tk)), tk * .1), hw = .115 * e.mw * ms0, c = e.ms * .045, XR = pf > .5 ? SK[7][0] - .006 : 9; if (ms0 < .15) return "";
    const X = (v) => Math.min(XR, mx + v * hw), top = (v) => my - c * (Math.abs(v) ** 1.7) + c * .35 - e.sq * .02 * (1 - v * v); let r = "";
    if (mo < .012) return taperLine([-1, -.5, 0, .5, 1].map((v) => T([X(v), top(v)])), w * 1.05, { a: .15, b: .15 }) + (e.ms > .6 ? taperLine([[X(-1.1), top(-1) - .02], [X(-1.18), top(-1) + .012], [X(-1.05), top(-1) + .03]].map(T), w * .6, { col: mix(sk.s, E.ink, .4) }) : "");
    const bot = (v) => top(v) + mo * (lerp(Math.pow(Math.max(0, 1 - v * v), .55), Math.pow(Math.max(0, 1 - v ** 6), .5), e.sq)), U = [-1, -.5, 0, .5, 1], out = [...U.map((v, i) => [X(v), top(v), ...(i % 4 ? [] : [1])]), ...[.82, .45, 0, -.45, -.82].map((v) => [X(v), bot(v)])];
    const by = bot(0), tn = e.tng ? fillP(P([[X(-.62), by + .02], [X(-.45), by - mo * .3], [X(-.05), by - mo * .4], [X(.4), by - mo * .33], [X(.6), by + .02]]), "#d9605a") : "";
    const tooth = (v) => shape([[X(v) - .021 * ms0, by - .004, 1], [X(v) - .02 * ms0, by - .035], [X(v), by - .042], [X(v) + .02 * ms0, by - .035], [X(v) + .021 * ms0, by - .004, 1]].map(T), E.white, "", w * .32, { swell: 0 });
    r = shape(out.map(T), "#571a2a", tn + (mo > .06 ? tooth(-.17) + tooth(.2) : ""), w * .9, { swell: .1 });
    return r + (pf < .6 ? taperLine([[X(-1.12), top(-1) - .028], [X(-1.2), top(-1) + .004], [X(-1.1), top(-1) + .03]].map(T), w * .7) + taperLine([[X(1.12), top(1) - .028], [X(1.2), top(1) + .004], [X(1.1), top(1) + .03]].map(T), w * .7) : "");
  }
  const G2 = (p) => T(p).slice(0, 2); Object.assign(at, { crown: G2([0, -.5]), chin: G2(SK[9]), mouth: G2([G(H.mouth)[0], .29 + dy]), ear: G2(G(H.ear)), neckTop: G2([lerp(0, -.05, pf), .42]), cheek: G2([G(H.chF)[0], .22]), cheekN: G2([G(H.chN)[0], .22]) });
  logHead({ owner: "nico", head: [o.x, o.y], rot: roll, headH: k, headW: k, jaw: at.neckTop, neckTop: at.neckTop, neckBase: o.neckBase ?? G2([0, .52]), k: 1, view: yaw > 120 ? "back" : yaw > 60 ? "side" : "front", hidden: true });
  return { back: "", front: lean(front), at };
}

// ================================================= HANDS, ARMS, LEGS (hh; the caller's F puts them on screen)
const MITT = [[0, -.29], [.2, -.4], [.5, -.46], [.82, -.45], [.98, -.31], [.93, -.18], [.8, -.145, 1], [.96, -.13], [1.07, .01], [.98, .15], [.81, .16, 1], [.92, .18], [.98, .32], [.83, .45], [.5, .45], [.2, .38], [0, .29]];
const FIST = [[0, -.29], [.2, -.42], [.48, -.48], [.7, -.42], [.8, -.28], [.79, -.17], [.74, -.13, 1], [.82, -.1], [.86, .02], [.8, .14], [.74, .15, 1], [.8, .18], [.78, .32], [.66, .44], [.44, .46], [.2, .38], [0, .29]];
const HL = .36;
function mitt(X, Y, deg, k, side, o = {}) {   // wrist, direction (deg, screen), thumb on the side: -1 = left of the way it points
  const u = clamp(o.fist ?? 0), S = HL * k * (o.hs ?? 1), a = deg * D, c = Math.cos(a), s = Math.sin(a), sx = o.sx ?? 1, q = (p) => { const x = p[0] * S * sx, y = p[1] * S * side * -1 * .92; return [X + x * c - y * s, Y + x * s + y * c, ...p.slice(2)]; }, w = lwN(k);
  const L = L2(MITT, FIST, u).map(q), d = path(L), th = L2([[.2, -.26], [.38, -.55], [.56, -.76]], [[.3, -.3], [.56, -.38], [.74, -.2]], u).map(q), hw = (v) => S * lerp(.175, .15, v), id = LZ.uid("h"), TC = sample(th, 4);
  const thumb = `<path d="${tube(TC.slice(1), (v) => hw(v) + w * .85 * clamp(v * 3 + .1))}" fill="${E.ink}"/><path d="${tube(TC, hw, { root: true })}" fill="${M.skin}"/>`;
  const palm = `<path d="${d}" fill="${M.skin}" stroke="${E.ink}" stroke-width="${f1(w * 1.7)}" stroke-linejoin="round"/><path d="${d}" fill="${M.skinS}"/><clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${M.skin}" clip-path="url(#${id})" transform="translate(${f1(-.05 * S)} ${f1(-.06 * S)})"/>`;
  return { svg: (o.thumbBack ? thumb + palm : palm + thumb), at: { wrist: [X, Y], tip: q([1, 0]).slice(0, 2), grip: q([.45, 0]).slice(0, 2) } };
}
// two bones to the wrist; the elbow on its fixed side
function ik(S, W, l1, l2, bend) { let dx = W[0] - S[0], dy = W[1] - S[1], d = Math.hypot(dx, dy) || .001; const mx = (l1 + l2) * .985; if (d > mx) { W = [S[0] + dx / d * mx, S[1] + dy / d * mx]; d = mx; } const m = Math.max(d, Math.abs(l1 - l2) + .08), a = Math.atan2(dy, dx) + bend * Math.acos(clamp((l1 * l1 + m * m - l2 * l2) / (2 * l1 * m), -1, 1)); return [[S[0] + Math.cos(a) * l1, S[1] + Math.sin(a) * l1], W]; }
const bendC = (A, Bb, C, r = .4) => { const p = [lerp(Bb[0], A[0], r), lerp(Bb[1], A[1], r)], q = [lerp(Bb[0], C[0], r), lerp(Bb[1], C[1], r)]; return [A, p, [(p[0] + q[0] + 2 * Bb[0]) / 4, (p[1] + q[1] + 2 * Bb[1]) / 4], q, C]; };
function armN(F, k, o) {   // o: s shoulder, h hand target (wrist, hh), bend, side, ang (deg from the forearm), fist, sx, l, name
  const w = lwN(k), l = o.l ?? 1, [e, W] = o.e ? [o.e, o.h] : ik(o.s, o.h, .5 * l, .47 * l, o.bend ?? 1), C = bendC(o.s, e, W).map(F), sc = o.scale ?? 1, all = sample(C, 4), Wp = all[all.length - 1], q = all[all.length - 3], fd = Math.atan2(Wp[1] - q[1], Wp[0] - q[0]) / D;
  const fw = (v) => k * sc * lerp(.135, .098, v * v), fore = tube(all.slice(6), fw, { root: true, tip: false }), hd = mitt(Wp[0], Wp[1], fd + (o.ang ?? 0), k * sc, o.side ?? 1, o);
  // the sleeve: wide, cut straight, flows out of the shirt (no ink at the shoulder)
  const n = 11, cs = all.slice(0, n), sw = (v) => k * sc * (lerp(.185, .235, v)), pts = tubePts(cs, sw, { tip: false }), L = pts.slice(0, n), R = pts.slice(n), d = path([...L.map((p, i) => i === n - 1 ? [...p, 1] : p), ...R.map((p, i) => i === 0 ? [...p, 1] : p)]), mid = [(L[n - 1][0] + R[0][0]) / 2 + Math.cos(fd * D) * k * .02, (L[n - 1][1] + R[0][1]) / 2 + Math.sin(fd * D) * k * .02];
  const lit = o.lit ?? 1, sh = [cs[2], cs[6], cs[10]].map(([x, y]) => [x + lit * k * .1, y + k * .05]);
  const skin = `<path d="${fore}" fill="${M.skin}" stroke="${E.ink}" stroke-width="${f1(w * 1.7)}"/>` + clipTo(fore, fillP(fore, M.skinS) + `<path d="${fore}" fill="${M.skin}" transform="translate(${f1(-.03 * k)} ${f1(-.03 * k)})"/>`);
  const crease = taperLine([-.8, 0, .8].map((v) => { const a = (fd + 90) * D; return [Wp[0] + Math.cos(a) * v * k * .07 - Math.cos(fd * D) * k * .035, Wp[1] + Math.sin(a) * v * k * .07 - Math.sin(fd * D) * k * .035]; }), w * .6, { col: mix(M.skinS, E.ink, .3), a: .3, b: .3 });
  const joint = `<path d="${tube([q, Wp, hd.at.grip].map((p) => p.slice(0, 2)), () => k * sc * .088, { root: true })}" fill="${M.skin}"/>`;
  const sleeve = fillP(d, M.nshirt) + clipTo(d, fold([[cs[3][0], cs[3][1]], sh[1], sh[2]], k * .05, M.nshirtD, .8) + fillP(path([L[n - 1], mid, R[0], [R[1][0], R[1][1]], [mid[0] - Math.cos(fd * D) * k * .06, mid[1] - Math.sin(fd * D) * k * .06], L[n - 2]]), M.nshirtD, .45)) + ink(path([L[n - 1], mid, R[0]], false), w, { swell: .16 }) + taperLine(L.slice((o.seam ?? 3) - 1), w * 1.12, { a: .45, b: 0 }) + taperLine(R.slice(0, n - (o.seam ?? 3) + 1), w * 1.12, { a: 0, b: .45 });
  if (o.name) { const p = (z) => z.slice(0, 2); logArm({ owner: "nico." + o.name, shoulder: p(C[0]), elbow: p(F(e)), wrist: p(Wp), k: 1, headH: k * .8, headW: k * .8, handLen: HL * k, sleeveW: .4 * k, cuff: p(Wp), glove: p(Wp), side: true, fore: o.fore ?? l }); logHand({ owner: "nico." + o.name, wrist: p(Wp), tip: hd.at.tip, grip: hd.at.grip, pose: "open", headH: k * .9, touch: o.touch, holds: o.holds, big: true, cover: o.cover }); }
  return { arm: skin + crease + sleeve, hand: hd.svg + joint, svg: skin + hd.svg + joint + crease + sleeve, at: hd.at };
}
// a knitted sock or a bare foot on a centre line shin -> ankle -> toe
export function sockOn(C, k, u = 1, o = {}) {   // C = 3 screen points, u 0..1 pulled on
  const w = lwN(k), all = sample(C, 8), n = all.length, a0 = Math.round(lerp(n * .66, 0, clamp(u))), part = all.slice(a0, n), loose = (1 - clamp(u)), end = part[part.length - 1], pr = part[Math.max(0, part.length - 3)], dx = end[0] - pr[0], dy = end[1] - pr[1], dl = Math.hypot(dx, dy) || 1;
  if (loose > .02) part.push([end[0] + dx / dl * k * .22 * loose, end[1] + dy / dl * k * .22 * loose + k * .04 * loose]);
  const W = (v) => { const q = (a0 + v * (n - a0)) / n; return k * (o.s ?? 1) * (.158 + .05 * Math.sin(Math.PI * clamp((q - .3) / .75)) - .012 * sm(.8, 1, q)); }, pts = tubePts(part, W, {}), d = path(pts), at = (v, s) => { const i = clamp(v) * (part.length - 1), j = Math.min(part.length - 2, Math.floor(i)), z = i - j, p = part[j], q = part[j + 1], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, h = W(clamp(v)) * s; return [lerp(p[0], q[0], z) - (q[1] - p[1]) / l * h * -1, lerp(p[1], q[1], z) - (q[0] - p[0]) / l * h]; };
  let ins = fillP(path([at(0, -.35), at(.35, -.3), at(.7, -.2), at(1, -.1), at(1, -1.4), at(.5, -1.4), at(0, -1.4)]), M.sockD, .75);
  const zz = (v0, amp, m, col, ww) => { let q = []; for (let i = 0; i <= m; i++) q.push([...at(v0 + (i % 2 ? amp : -amp), -1.05 + 2.1 * i / m), 1]); return `<path d="M${q.map((p) => f1(p[0]) + " " + f1(p[1])).join("L")}" fill="none" stroke="${col}" stroke-width="${f1(ww)}" stroke-linejoin="round"/>`; };
  const cream = mix(M.nshirt, M.sockL, .25);
  if (k > 70) ins += zz(.3, .03, 8, cream, w * .62) + line(path([-1, 0, 1].map((s) => at(.2, s)), false), w * .5, cream) + line(path([-1, 0, 1].map((s) => at(.4, s)), false), w * .5, cream);
  if (k > 110) { let v = ""; for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) { const p = at(.52 + r * .13, -.75 + c * .5 + (r % 2) * .2), g = k * .026; v += `M${f1(p[0] - g)} ${f1(p[1] - g * .6)}L${f1(p[0])} ${f1(p[1] + g * .5)}L${f1(p[0] + g)} ${f1(p[1] - g * .6)}`; } ins += line(v, w * .38, M.sockD); for (let i = 0; i < 5; i++) { const s = -.8 + i * .4; ins += line(path([at(0, s), at(.12, s)], false), w * .4, M.sockD); } }
  return shape(d, M.sock, ins, w) + fold([at(.05, .55), at(.4, .62), at(.75, .6)], w * .8, M.sockL, .8);
}
export function bareFoot(C, k, o = {}) {   // the same centre line, five small lobes
  const w = lwN(k), all = sample(C, 8), n = all.length, s = o.s ?? 1, W = (v) => k * s * (.125 + .045 * Math.sin(Math.PI * clamp((v - .2) / .9)) - .01 * v), end = all[n - 1], pr = all[n - 4], a = Math.atan2(end[1] - pr[1], end[0] - pr[0]), side = o.side ?? 1, sp = o.spread ?? .3;
  const toe = (i) => { const f = [-.92, -.36, .1, .5, .85][i] * side, r = [.066, .05, .046, .042, .037][i] * k * s, an = a + (f * .5 + (i ? 0 : -.1 * side)) * (.6 + sp), b = [end[0] - Math.sin(a) * f * W(1) * (1 + .2 * sp) + Math.cos(a) * W(1) * .55, end[1] + Math.cos(a) * f * W(1) * (1 + .2 * sp) + Math.sin(a) * W(1) * .55], ln = [.12, .1, .09, .075, .055][i] * k * s * (.8 + .3 * sp); return tube([b, [b[0] + Math.cos(an) * ln * .5, b[1] + Math.sin(an) * ln * .5], [b[0] + Math.cos(an) * ln, b[1] + Math.sin(an) * ln]], () => r, { root: true }); };
  const d = tube(all, W, {}), ds = [0, 1, 2, 3, 4].map(toe), id = LZ.uid("f");
  return `<g fill="${M.skin}" stroke="${E.ink}" stroke-width="${f1(w * 1.8)}" stroke-linejoin="round"><path d="${d}"/>${ds.map((q) => `<path d="${q}"/>`).join("")}</g><g fill="${M.skin}">${ds.map((q) => `<path d="${q}"/>`).join("")}<path d="${d}"/></g>` + clipTo(d, `<path d="${d}" fill="${M.skinS}"/><path d="${d}" fill="${M.skin}" transform="translate(${f1(-.035 * k * s)} ${f1(-.03 * k * s)})"/>`) + ds.map((q, i) => i && i < 5 ? "" : "").join("");
}
function legN(F, k, o) {   // o: a (thigh root), b knee, c ankle, t toe, w scale, sock true | false | 0..1, side
  const w = lwN(k), s = o.w ?? 1, C = bendC(o.a, o.b, o.c, .45).map(F), all = sample(C, 4), wd = (v) => k * s * lerp(.235, .15, sm(.25, 1, v)), d = tube(all, wd, { root: true });
  const skin = shape(d, M.skinS, `<path d="${d}" fill="${M.skin}" transform="translate(${f1(-.045 * k)} ${f1(-.045 * k)})"/>`, w);
  const c = F(o.c), sh = all[Math.round(all.length * .72)], t = F(o.t), heel = [c[0] + (c[0] - sh[0]) * .12, c[1] + (c[1] - sh[1]) * .12], line3 = [sh, heel, t], sock = o.sock === undefined ? 1 : +o.sock;
  let f = ""; if (sock < 1) f += bareFoot([[lerp(sh[0], c[0], .5), lerp(sh[1], c[1], .5)], heel, t], k * s, { side: o.side ?? 1, spread: o.spread ?? .3 }); if (sock > 0) f += sockOn(line3, k * s, sock);
  if (o.name) logLeg({ owner: "nico." + o.name, fig: "nico", hip: F(o.a).slice(0, 2), knee: F(o.b).slice(0, 2), ankle: c.slice(0, 2), toe: t.slice(0, 2), k: 1, headH: k * .7, fwd: [0, 0], fore: .5, creature: true });
  return skin + f;
}
function shirt(F, k, P, o = {}) {   // the shirt body: outline points, folds, a shadow side
  const w = lwN(k), L = P.map(F), d = path(L), xs = P.map((p) => p[0]), mx = Math.max(...xs), mn = Math.min(...xs), ys = P.map((p) => p[1]), y0 = Math.min(...ys), y1 = Math.max(...ys), sd = o.dark ?? 1, X = (v) => sd > 0 ? lerp(mn, mx, v) : lerp(mx, mn, v), Y = (v) => lerp(y0, y1, v);
  const shd = o.shade ?? [[X(.8), Y(-.1)], [X(.76), Y(.3)], [X(.82), Y(.55)], [X(.7), Y(.78)], [X(.45), Y(.93)], [X(.2), Y(1.1)], [X(1.2), Y(1.2)], [X(1.2), Y(-.1)]];
  return shape(L, M.nshirt, fillP(path(shd.map(F)), M.nshirtD, .55) + (o.folds ?? []).map(([a, b, c, ww = .03]) => fold([a, b, c].map(F), k * ww, mix(M.nshirtD, E.ink, .12))).join("") + rimOf(d, o.rim, w), w) + (o.after ?? "");
}

// ================================================= POSES
const POSE = {};
export const NICO_POSES = ["reach", "lookDown", "crawlFront", "crawlSide", "pullUp", "sitLaugh", "under", "foot", "held", "hairBig", "arm"];
const wob = (t, s, hz = 1) => Math.sin(t * TAU * hz + s);
const neckline = (F, k, P) => ink(path(P.map(F), false), lwN(k) * .7, { swell: 0 });
// one arm's target: the caller's [x, y] px beats the pose's own hh point
POSE.reach = (c) => {   // I1: in the cradle, arms up
  const { F, k, st, t, look } = c, j = .05 * wob(t, 0, 1.6), j2 = .05 * wob(t, 1.4, 1.6), u = c.down;
  const L = c.arm("armL", { s: [-.36, .66], h: L2([-.8 + j * .4, -.18 + j], [-.74, 1.36], u), e: u ? [-.72, .98] : undefined, bend: -1, side: 1, ang: L2(4 + j * 120, -10, u), name: "L", lit: 1 }), R = c.arm("armR", { s: [.36, .66], h: L2([.76 + j2 * .3, -.02 + j2], [.74, 1.34], u), e: u ? [.7, .96] : undefined, bend: 1, side: -1, ang: L2(-2 + j2 * 120, -20, u), name: "R" });
  const kick = .035 * wob(t, .6, 1.3) * (1 - u), body = shirt(F, k, [[-.28, .4], [-.46, .62], [-.55, .9], [-.68, 1.14], [-.95, 1.3], [-1.06, 1.5], [-.98, 1.68], [-.7, 1.78], [-.3, 1.84], [.15, 1.82], [.5, 1.7], [.6, 1.46], [.53, 1.14], [.5, .9], [.44, .62], [.27, .4]], { folds: [[[-.28, 1.24], [-.12, 1.36], [.12, 1.34], .035], [[.2, .82], [.18, 1.0], [.1, 1.12], .03], [[-.4, .84], [-.42, 1.0], [-.5, 1.12], .03]], rim: st.rim });
  return { back: "", front: body + neckline(F, k, [[-.2, .5], [0, .575], [.2, .5]]) + legN(F, k, { a: [-.7, 1.5], b: [-.78, 1.46], c: [-.76, 1.74 + kick], t: [-1.02, 1.82 + kick * 2], w: .92, sock: st.sockR, name: "legL", side: -1 }) + legN(F, k, { a: [.24, 1.52], b: [.16, 1.5], c: [.04, 1.76 - kick], t: [-.12, 1.98 - kick * 2], w: .92, sock: st.sockL, name: "legR" }) + L.arm + R.arm, hands: L.hand + R.hand, L, R };
};
POSE.lookDown = (c) => POSE.reach({ ...c, down: 1 });
POSE.sitLaugh = (c) => {   // I3: on the ground, arms up, looks up; clap 0..1 = hands together before the chest
  const { F, k, st, t } = c, cl = clamp(st.clap ?? 0), up = clamp(st.up ?? 1), j = .045 * wob(t, 0, 1.7) * (1 - cl) * up, j2 = .045 * wob(t, 1.2, 1.7) * (1 - cl) * up, rs = [-.62, 1.28];
  const hl = L2(L2([-.62, 1.3], [-.77 + j * .5, -.17 + j], up), [-.16, .98], cl), hr = L2(L2([.62, 1.3], [.79 + j2 * .5, -.05 + j2], up), [.16, .98], cl); hl[0] -= .3 * Math.sin(Math.PI * cl); hr[0] += .3 * Math.sin(Math.PI * cl);
  const L = c.arm("armL", { s: [-.4, .7], h: hl, bend: -1 + 0 * cl, side: 1, ang: lerp(6 + j * 130, -52, cl), name: "L", e: L2(L2([-.72, 1.0], [-.76, .34], up), [-.7, 1.14], cl) }), R = c.arm("armR", { s: [.4, .7], h: hr, bend: 1, side: -1, ang: lerp(-4 + j2 * 130, 52, cl), name: "R", e: L2(L2([.72, 1.0], [.8, .42], up), [.7, 1.14], cl) });
  const body = shirt(F, k, [[-.28, .4], [-.46, .6], [-.58, .86], [-.7, 1.14], [-.92, 1.3], [-1.04, 1.54], [-.96, 1.78], [-.72, 1.84], [-.4, 1.78], [0, 1.82], [.4, 1.78], [.72, 1.84], [.96, 1.78], [1.04, 1.54], [.92, 1.3], [.7, 1.14], [.58, .86], [.46, .6], [.28, .4]], { folds: [[[-.34, .84], [-.38, 1.04], [-.5, 1.2], .04], [[.16, .66], [.1, .9], [-.14, 1.18], .045], [[.2, 1.24], [.06, 1.42], [-.2, 1.52], .035], [[-.62, 1.22], [-.4, 1.26], [-.2, 1.36], .03]], rim: st.rim });
  const ki = .03 * wob(t, .3, 1.4);
  return { back: "", front: body + neckline(F, k, [[-.26, .5], [-.1, .6], [.1, .6], [.26, .48]]) + legN(F, k, { a: [-.74, 1.58], b: [-.68, 1.55], c: [-.53, 1.76], t: [-.41 - ki, 1.9 + ki], sock: st.sockR, name: "legL", side: -1 }) + legN(F, k, { a: [.74, 1.58], b: [.68, 1.55], c: [.53, 1.76], t: [.41 + ki, 1.9 - ki], sock: st.sockL, name: "legR" }) + L.arm + R.arm, hands: L.hand + R.hand, L, R };
};
POSE.crawlFront = (c) => {   // toward us, low camera; phase: 1 = both hands once
  const { F, k, st } = c, ph = (st.phase ?? 0) * TAU, wag = .1 * Math.sin(ph), g = (a) => { const s = Math.sin(a), lift = Math.max(0, Math.cos(a)); return { x: 0, y: .085 * s - .16 * lift, lift, s }; }, a = g(ph), b = g(ph + Math.PI), r = c.reachU;
  const hips = shape([[-.5, -.1], [-.7, .1], [-.77, .42], [-.7, .74], [-.4, .86], [.4, .86], [.7, .74], [.77, .42], [.7, .1], [.5, -.1], [0, -.26]].map(([x, y]) => F([x + wag, y - .02 * Math.cos(ph * 2)])), M.nshirtD, fillP(path([[-.3, -.3], [-.64, .1], [-.68, .46], [-.5, .5], [-.4, 0]].map(([x, y]) => F([x + wag, y]))), M.nshirt, .8), lwN(k));
  const foot = (s, q) => sockOn([[s * .7 + wag * .7, .52], [s * .84 + wag * .5, .68], [s * .86 + wag * .4, .84 + .03 * q.s]].map(F), k * .8);
  const knee = (s, q) => legN(F, k, { a: [s * .5 + wag * .6, .7], b: [s * .54 + wag * .4, .86], c: [s * .5, 1.0 + .06 * q.s - .05 * q.lift], t: [s * .5, 1.02], w: .95, sock: 0, name: s < 0 ? "legL" : "legR" });
  const kneeOnly = (s, q) => { const P = [[s * .5 + wag * .6, .66], [s * .55 + wag * .35, .84], [s * .54, 1.0 + .06 * q.s - .06 * q.lift]].map(F), d = tube(sample(P, 4), (v) => k * lerp(.25, .2, v), { root: true }); logLeg({ owner: "nico." + (s < 0 ? "legL" : "legR"), fig: "nico", hip: P[0], knee: P[1], ankle: P[2], toe: P[2], k: 1, headH: k * .7, fwd: [0, 0], fore: .4, creature: true }); return shape(d, M.skinS, `<path d="${d}" fill="${M.skin}" transform="translate(${f1(-.05 * k)} ${f1(-.05 * k)})"/>`, lwN(k)); };
  const ch = shirt(F, k, [[-.3, .3], [-.52, .4], [-.62, .6], [-.58, .85], [-.4, 1.02], [0, 1.08], [.4, 1.02], [.58, .85], [.62, .6], [.52, .4], [.3, .3]], { folds: [[[-.2, .72], [-.05, .86], [.16, .84], .03], [[-.36, .6], [-.4, .74], [-.36, .9], .03]], rim: st.rim, shade: [[-.7, .3], [-.5, .56], [0, .7], [.5, .56], [.7, .3], [.8, 1.2], [0, 1.0], [-.45, 1.2]].map((p) => [p[0], p[1] + (p[1] > .9 ? 0 : .1)]) });
  const L = c.arm("armL", { s: [-.42, .62], h: [-.62 - .05 * a.lift + r * .1, 1.32 + a.y - r * .0], e: [-.66 - .05 * a.lift, .98 + a.y * .5], side: 1, ang: -8, sx: .82, scale: 1.04 + .07 * a.s, name: "L", seam: 2 }), R = c.arm("armR", { s: [.42, .62], h: [.62 + .05 * b.lift, 1.32 + b.y], e: [.66 + .05 * b.lift, .98 + b.y * .5], side: -1, ang: 8, sx: .82, scale: 1.04 + .07 * b.s, name: "R", seam: 2 });
  return { back: foot(-1, b) + foot(1, a) + hips + kneeOnly(-1, b) + kneeOnly(1, a), front: ch + L.arm + R.arm, hands: L.hand + R.hand, L, R, head: { x: .035 * Math.sin(ph), y: -.03 * Math.cos(ph * 2), roll: 4 * Math.sin(ph) } };
};
POSE.crawlSide = (c) => {   // profile, faces screen right
  const { F, k, st } = c, ph = (st.phase ?? 0) * TAU, cyc = (a) => { const s = Math.sin(a), l = Math.max(0, Math.cos(a)); return [s, l]; }, bob = .025 * Math.cos(ph * 2);
  const arm = (a, far, nm) => { const [s, l] = cyc(a); return c.arm(far ? "armL" : "armR", { s: [far ? -.3 : -.42, .72], h: [-.26 + .3 * s + (far ? .06 : 0), 1.5 - .16 * l], bend: 1, side: 1, ang: lerp(-72, -55, l), name: nm, seam: 3 }); };
  const leg = (a, far, nm) => { const [s, l] = cyc(a), kx = -1.42 + .26 * s, ky = 1.5 - .08 * l; return legN(F, k, { a: [-1.62, .98], b: [kx, ky], c: [kx - .58, 1.56 - .1 * l], t: [kx - .86, 1.6 - .16 * l], w: far ? .9 : .98, sock: far ? st.sockL : st.sockR, name: nm }); };
  const fa = arm(ph + Math.PI, true, "L"), na = arm(ph, false, "R");
  const body = shirt(F, k, [[-.12, .3], [-.42, .24], [-.8, .22 + bob], [-1.25, .22 + bob], [-1.65, .34], [-1.95, .62], [-2.0, .95], [-1.82, 1.22], [-1.5, 1.28], [-1.1, 1.18], [-.72, 1.14], [-.38, 1.0], [-.16, .74], [-.04, .5]], { shade: [[-2.1, 1.0], [-1.7, 1.0], [-1.2, .92], [-.7, .88], [-.3, .7], [0, .5], [.1, 1.4], [-2.1, 1.4]], folds: [[[-.62, .5], [-.72, .7], [-.68, .9], .035], [[-1.5, .5], [-1.36, .72], [-1.4, .96], .04], [[-1.78, .66], [-1.7, .84], [-1.76, 1.02], .03]], rim: st.rim });
  return { back: fa.hand + fa.arm + leg(ph, true, "legL"), front: leg(ph + Math.PI, false, "legR") + body + na.arm, hands: na.hand, L: fa, R: na, head: { x: -.1, y: .05 + .03 * Math.cos(ph * 2 + .6), roll: 2.5 * Math.sin(ph) } };
};
// from behind three-quarter. joints: h head, S shirt half (mirrored by side values), hips, feet, hands. A crawl, B reach, C stand, D on the hands over the basket
const PB = {
  A: { h: [0, 0], sh: [[-.3, .34], [-.5, .55], [-.66, .9], [-.68, 1.2], [-.4, 1.38], [0, 1.42], [.4, 1.38], [.68, 1.2], [.66, .9], [.5, .55], [.3, .34]], dy: [0, 1.44, .5], lA: [-.42, 1.24], lB: [-.46, 1.36], lC: [-.44, 1.5], lT: [-.42, 1.68], rA: [.42, 1.24], rB: [.46, 1.36], rC: [.44, 1.5], rT: [.42, 1.68], sL: [-.4, .62], sR: [.4, .62], hL: [-.78, 1.02], hR: [.78, 1.02] },
  B: { h: [-.06, -.3], sh: [[-.34, .04], [-.54, .26], [-.66, .7], [-.68, 1.1], [-.42, 1.34], [0, 1.4], [.42, 1.34], [.66, 1.08], [.6, .62], [.44, .22], [.22, .04]], dy: [0, 1.4, .5], lA: [-.36, 1.2], lB: [-.44, 1.36], lC: [-.42, 1.5], lT: [-.4, 1.68], rA: [.4, 1.2], rB: [.48, 1.36], rC: [.46, 1.5], rT: [.44, 1.68], sL: [-.46, .36], sR: [-.02, .36], hL: [-1.18, .37], hR: [-.74, .4] },
  C: { h: [-.2, -1.04], sh: [[-.48, -.68], [-.66, -.46], [-.7, -.02], [-.68, .42], [-.4, .58], [-.02, .62], [.36, .58], [.6, .38], [.5, -.1], [.3, -.5], [.06, -.68]], dy: [-.04, .62, .5], lA: [-.3, .56], lB: [-.38, .96], lC: [-.33, 1.36], lT: [-.46, 1.6], rA: [.22, .56], rB: [.32, .96], rC: [.27, 1.36], rT: [.22, 1.62], sL: [-.54, -.34], sR: [-.14, -.32], hL: [-1.18, .37], hR: [-.74, .4] },
  D: { h: [-.5, -.62], sh: [[-.78, -.28], [-.94, -.04], [-.94, .32], [-.8, .66], [-.44, .8], [-.06, .82], [.3, .72], [.42, .44], [.28, .08], [.02, -.2], [-.24, -.3]], dy: [-.26, .8, .5], lA: [-.56, .72], lB: [-.6, .96], lC: [-.5, 1.22], lT: [-.44, 1.42], rA: [.08, .72], rB: [.18, .98], rC: [.26, 1.24], rT: [.34, 1.44], sL: [-.84, .04], sR: [-.3, .04], hL: [-1.3, .6], hR: [-.74, .66] },
};
const PK = [["A", 0], ["B", .22], ["C", .5], ["C", .62], ["D", .78], ["A2", 1]];
{ const m = (p) => Array.isArray(p[0]) ? p.map(m) : typeof p[0] === "number" ? [p[0] - .08, p[1] + .42, ...p.slice(2)] : p; for (const q of Object.keys(PB.D)) PB.D[q] = q === "dy" ? [PB.D.dy[0] - .08, PB.D.dy[1] + .42, .5] : m(PB.D[q]); }
PB.A2 = Object.fromEntries(Object.entries(PB.A).map(([q, v]) => { const m = (p) => Array.isArray(p[0]) ? p.map(m) : [p[0] - .72, p[1] - .74, ...p.slice(2)]; return [q, q === "dy" ? [v[0] - .72, v[1] - .74, v[2]] : m(v)]; }));
POSE.pullUp = (c) => {
  const { F, k, st, t } = c, u = clamp(st.u ?? 0); let i = 0; while (i < PK.length - 2 && u > PK[i + 1][1]) i++; const z = clamp((u - PK[i][1]) / (PK[i + 1][1] - PK[i][1])), J = L2(PB[PK[i][0]], PB[PK[i][0]], 0), ez = i === 3 ? z * z : ease(z), Q = {}; for (const q of Object.keys(J)) Q[q] = L2(PB[PK[i][0]][q], PB[PK[i + 1][0]][q], ez);
  const ph = (st.phase ?? 0) * TAU, cr = Math.max(1 - sm(0, .16, u), sm(.86, 1, u)), wg = .07 * Math.sin(ph) * cr, stp = (s) => { const a = ph + (s < 0 ? 0 : Math.PI), l = Math.max(0, Math.cos(a)); return [0, (-.07 * l + .06 * Math.sin(a)) * cr]; }, ad = (p, q, m = 1) => [p[0] + q[0] * m, p[1] + q[1] * m], strain = Math.sin(t * 26) * .008 * sm(.25, .35, u) * (1 - sm(.45, .52, u));
  const sc = (F2) => (p) => F2([p[0] + wg * clamp((p[1] - Q.h[1]) / 1.2) + strain, p[1]]), G = sc(F), [x0, y0, wd] = Q.dy;
  const L = c.arm("armL", { s: Q.sL, h: ad(Q.hL, stp(1), 1.4), bend: 1, side: 1, name: "L", ang: lerp(0, 20, 1 - cr) }), R = c.arm("armR", { s: Q.sR, h: ad(Q.hR, stp(-1), 1.4), bend: 1 - 2 * 0, e: elR(Q, cr), side: -1, name: "R" });
  const diaper = shape([[-.5, -.14], [-.52, .04], [-.3, .16], [0, .2], [.3, .16], [.52, .04], [.5, -.14]].map(([a, b]) => G([x0 + a * wd * 2, y0 + b])), M.nshirtD, fillP(path([[-.55, -.2], [-.5, .02], [-.1, .1], [.2, .06], [.4, -.2]].map(([a, b]) => G([x0 + a * wd * 2, y0 + b]))), M.nshirt), lwN(k));
  const legs = legN(G, k, { a: Q.lA, b: ad(Q.lB, stp(-1), .4), c: ad(Q.lC, stp(-1)), t: ad(Q.lT, stp(-1)), w: .9, sock: st.sockL, name: "legL" }) + legN(G, k, { a: Q.rA, b: ad(Q.rB, stp(1), .4), c: ad(Q.rC, stp(1)), t: ad(Q.rT, stp(1)), w: .9, sock: st.sockR, name: "legR" });
  const cx = (Q.sh[0][0] + Q.sh[10][0]) / 2, y1 = Q.sh[5][1], y2 = Q.sh[0][1], Y = (v) => lerp(y2, y1, v), bx = Q.sh[5][0], body = shirt(G, k, Q.sh, { folds: [[[cx - .22, Y(.4)], [cx - .1, Y(.6)], [bx - .16, Y(.86)], .035], [[cx + .2, Y(.3)], [cx + .2, Y(.55)], [bx + .28, Y(.8)], .035], [[bx - .4, Y(.72)], [bx - .34, Y(.84)], [bx - .4, Y(.95)], .03]], rim: st.rim });
  return { back: L.arm + L.hand + R.arm + R.hand, front: legs + diaper + body, hands: "", L, R, head: { x: Q.h[0] + strain, y: Q.h[1], roll: (cr ? 3 * Math.sin(ph) * cr : 0) - 6 * sm(.2, .5, u) * (1 - sm(.8, 1, u)) }, more: { tip: ease(clamp((u - .6) / .16)) } };
};
const elR = (Q, cr) => { const o = Q.hR[0] > Q.sR[0] ? 1 : -1, m = [(Q.sR[0] + Q.hR[0]) / 2, (Q.sR[1] + Q.hR[1]) / 2]; return [m[0] + .12 * o * clamp(Math.abs(Q.hR[0] - Q.sR[0]) * 5), m[1] + .1]; };
POSE.held = (c) => {   // I6: in arms or on a lap, three-quarter to screen right; her forearm goes over his waist (at.seat, at.back)
  const { F, k, st, t } = c, j = .02 * wob(t, .4, .5), A = c.arm("armR", { s: [.2, .72], h: [.72 + j, .76], e: [.44, .92], side: -1, ang: -12, name: "R", l: .8, sx: .85, seam: 2 });
  const body = shirt(F, k, [[-.16, .38], [-.34, .6], [-.44, .95], [-.6, 1.3], [-.68, 1.58], [-.56, 1.82], [-.28, 1.94], [.06, 1.96], [.3, 1.86], [.44, 1.56], [.5, 1.2], [.5, .84], [.4, .56], [.26, .4]], { folds: [[[-.1, .86], [-.2, 1.04], [-.36, 1.16], .035], [[.3, 1.2], [.12, 1.4], [-.14, 1.46], .035]], rim: st.rim });
  const sk = st.sockOn ?? (st.sockR === false ? 0 : 1), sw = .03 * wob(t, 1, .6);
  return { back: "", front: legN(F, k, { a: [.12, 1.72], b: [.12, 1.84], c: [.04 + sw, 2.12], t: [-.06 + sw, 2.42], w: .86, sock: st.sockL, name: "legL" }) + legN(F, k, { a: [-.36, 1.68], b: [-.36, 1.8], c: [-.42 - sw, 2.04], t: [-.42 - sw, 2.36], w: .86, sock: sk, spread: .3 + .5 * (st.toes ?? 0), name: "legR" }) + body + A.arm, hands: A.hand, L: A, R: A, more: { footR: F([-.42 - sw, 2.2]), seat: F([-.1, 1.84]), waist: F([-.06, 1.3]) } };
};
POSE.arm = (c) => {   // upright on Grandma's forearm; armR [x, y] = her hair
  const { F, k, st, t } = c, j = .04 * wob(t, 0, 1.2), L = c.arm("armL", { s: [-.36, .7], h: [-.66, 1.24 + j], bend: 1, side: 1, name: "L", ang: -10 }), R = c.arm("armR", { s: [.36, .68], h: [.82, -.06 + j], bend: 1, side: -1, name: "R", fist: st.grab ?? .6 });
  const body = shirt(F, k, [[-.28, .4], [-.46, .6], [-.56, .9], [-.62, 1.25], [-.68, 1.56], [-.52, 1.78], [-.2, 1.86], [.2, 1.86], [.52, 1.76], [.64, 1.5], [.56, 1.2], [.52, .9], [.45, .6], [.28, .4]], { folds: [[[-.3, .9], [-.36, 1.1], [-.46, 1.26], .035], [[.2, .78], [.14, 1.0], [-.04, 1.18], .035], [[.3, 1.4], [.1, 1.52], [-.16, 1.54], .03]], rim: st.rim }), sw = .04 * wob(t, .5, .8);
  return { back: "", front: legN(F, k, { a: [-.32, 1.64], b: [-.36, 1.82], c: [-.38 + sw, 2.12], t: [-.48 + sw, 2.38], w: .88, sock: st.sockR, name: "legL" }) + legN(F, k, { a: [.24, 1.64], b: [.24, 1.84], c: [.2 - sw, 2.14], t: [.1 - sw, 2.42], w: .88, sock: st.sockL, name: "legR" }) + body + neckline(F, k, [[-.24, .5], [0, .6], [.24, .5]]) + L.arm + R.arm, hands: L.hand + R.hand, L, R, more: { seat: F([0, 1.8]) } };
};
POSE.hairBig = (c) => {   // 17: the back of his head, the top of the shirt
  const { F, k, st } = c; return { back: shirt(F, k, [[-.3, .36], [-.52, .54], [-.68, .84], [-.74, 1.3], [-.8, 2.0], [.62, 2.0], [.6, 1.3], [.54, .8], [.4, .52], [.24, .38]], { folds: [[[-.4, .8], [-.5, 1.0], [-.46, 1.3], .035], [[.2, .76], [.3, 1.0], [.2, 1.24], .035]], rim: st.rim }), front: "", hands: "" };
};
const YAW0 = { reach: -15, lookDown: 40, crawlFront: 0, crawlSide: 82, pullUp: -160, sitLaugh: -18, held: 38, hairBig: 142, arm: 14 }, PIT0 = { reach: -16, lookDown: 24, crawlFront: -4, crawlSide: -12, sitLaugh: -26, held: -6, pullUp: 0 }, ROLL0 = { reach: -8, sitLaugh: 10, held: 8, lookDown: 8, arm: 4 }, EX0 = { reach: "happy", lookDown: "curious", crawlFront: "happy", crawlSide: "happy", sitLaugh: "laugh", held: "happy", arm: "happy" }, HIP = { reach: [-.1, 1.6], sitLaugh: [0, 1.7], lookDown: [-.1, 1.6], held: [0, 1.7], arm: [0, 1.7], crawlSide: [-1.6, 1.0] };
export function nicoBody(pose, st = {}) {
  if (pose === "under") return { back: "", front: "", hands: "", at: { headAt: { x: st.x, y: st.y, roll: 0, k: st.k } } };
  if (!POSE[pose]) throw new Error(`lz-nico: no pose "${pose}" (have ${NICO_POSES.join(", ")})`);
  const k = st.k ?? 200, t = st.t ?? 0, fl = st.flip ? -1 : 1, hip = HIP[pose] ?? [0, 1.7], ln = st.lean ?? 0, cry = st.cry ?? 0, br = (st.breath ?? 1) * (Math.sin(t / 2.1 * TAU + (st.seed ?? 1)) * .012 + cry * .03 * Math.sin(t * TAU * 1.5));
  const B = (p) => { const v = clamp((hip[1] - p[1]) / hip[1]), ch = Math.exp(-(((p[1] - .9) / .4) ** 2)), q = [p[0] * (1 + br * ch * 1.2), p[1] - br * v * .8, ...p.slice(2)]; return ln ? rot(q, hip, ln * v) : q; };
  const F = (p) => { const q = B(p); return [st.x + q[0] * k * fl, st.y + q[1] * k, ...p.slice(2)]; };
  const inv = (p) => { const q = [(p[0] - st.x) / k * fl, (p[1] - st.y) / k]; return ln ? rot(q, hip, -ln * clamp((hip[1] - q[1]) / hip[1])) : q; };
  const arm = (nm, o) => { const own = st[nm], a = { ...o }; a.side = (o.side ?? 1) * -fl * -1; if (own === null) return { arm: "", hand: "", svg: "", at: {} }; if (Array.isArray(own)) { a.h = inv(own); delete a.e; } else if (own) { Object.assign(a, own); if (own.to) { a.h = own.u === undefined ? inv(own.to) : L2(o.h, inv(own.to), ease(own.u)); if (own.u === undefined || own.u > .02) delete a.e; } } a.ang = (a.ang ?? 0) * fl; return armN(F, k, a); };
  const r = POSE[pose]({ F, k, t, st, arm, down: 0, reachU: st.reach ?? 0 }), h = r.head ?? {}, hp = F([h.x ?? 0, h.y ?? 0]);
  return { back: lean(r.back), front: lean(r.front), hands: lean(r.hands ?? ""), at: { neck: F(pose === "crawlSide" ? [-.5, .62] : [(h.x ?? 0) * .9, (h.y ?? 0) + .9]), headAt: { x: hp[0], y: hp[1], roll: ((ROLL0[pose] ?? 0) + (h.roll ?? 0) + ln) * fl, k }, shoulderL: F([-.4, .66]), shoulderR: F([.4, .66]), handL: (r.L ?? r.R)?.at?.grip, handR: (r.R ?? r.L)?.at?.grip, seat: F([0, 1.75]), ...(r.more ?? {}) } };
}
export function nico(pose, st = {}, head = {}) {
  if (pose === "under") return { back: "", front: "", hands: "", svg: "", at: {} };
  if (pose === "foot") return foot(st);
  const b = nicoBody(pose, st), fl = st.flip ? -1 : 1, a = b.at.headAt, h = nicoHead({ t: st.t ?? 0, seed: st.seed ?? 5, rim: st.rim, k: a.k, yaw: (YAW0[pose] ?? 0) * fl, pitch: PIT0[pose] ?? 0, expr: EX0[pose] ?? "happy", ...head, x: head.x ?? a.x, y: head.y ?? a.y, roll: (head.roll ?? 0) + a.roll, neckBase: b.at.neck });
  const beh = pose === "pullUp" ; return { back: b.back, front: b.front + h.front, hands: b.hands, svg: b.back + b.front + h.front + b.hands, at: { ...b.at, ...h.at }, b, h, beh };
}
// 15b: one small bare foot + ankle, big. x, y = its centre, h = height in px
export function foot(o = {}) {
  const h = o.h ?? 380, u = h, X = o.x ?? 540, Y = o.y ?? 1000, an = o.rot ?? 0, T = (p) => { const q = rot(p, [0, 0], an); return [X + q[0] * u * (o.flip ? -1 : 1), Y + q[1] * u, ...p.slice(2)]; }, w = o.lw ?? Math.max(6, h * .024), sp = clamp(o.toes ?? 0), wg = .02 * Math.sin((o.t ?? 0) * 9) * sp;
  // seen from the front: the ankle comes down out of the feathers, the short fat instep, five toes in a fan; big toe at screen left
  const body = [[-.13, -.62, 1], [-.135, -.42], [-.155, -.3], [-.19, -.2], [-.205, -.08], [-.225, .05], [-.255, .16], [-.23, .27], [-.1, .31], [.05, .3], [.18, .25], [.25, .16], [.245, .04], [.215, -.08], [.2, -.2], [.165, -.3], [.145, -.42], [.14, -.62, 1]];
  const toes = [[-.17, .24, 104, .088, .16], [-.055, .28, 94, .063, .135], [.05, .275, 85, .06, .125], [.145, .245, 74, .056, .11], [.22, .185, 60, .052, .095]].map(([x, y, a, r, l], i) => { const a2 = (a + [15, 7, -4, -16, -30][i] * sp) * D + wg * (i - 2) * 2, L = l * (.85 + .3 * sp), c = Math.cos(a2), s2 = Math.sin(a2), q = (d, h) => T([x + c * d - s2 * h, y + s2 * d + c * h]); return path([q(-.05, -r * .8), q(L * .4, -r * .92), q(L * .85, -r * .98), q(L * 1.12, -r * .55), q(L * 1.16, r * .1), q(L * 1.05, r * .7), q(L * .7, r * .98), q(L * .3, r * .86), q(-.05, r * .8)]); });
  const d = path(body.map(T)), all = toes.map((q) => `<path d="${q}"/>`).join("");
  let s = `<g fill="${M.skin}" stroke="${E.ink}" stroke-width="${f1(w * 2)}" stroke-linejoin="round">${all}<path d="${d}"/></g>`;
  s += toes.map((q) => clipTo(q, `<path d="${q}" fill="${M.skinS}"/><path d="${q}" fill="${M.skin}" transform="translate(${f1(-.024 * u)} ${f1(-.02 * u)})"/>`)).join("") + `<path d="${d}" fill="${M.skin}"/>` + clipTo(d, `<path d="${path([[.02, -.7], [.05, -.4], [.09, -.22], [.12, -.06], [.13, .1], [.1, .24], [.4, .3], [.4, -.7]].map(T))}" fill="${M.skinS}" opacity=".75"/>` + rimOf(d, o.rim, w));
  s += [[[-.11, .2], [-.112, .25], [-.108, .3]], [[-.002, .22], [-.002, .27], [0, .31]], [[.1, .2], [.103, .245], [.108, .28]], [[.18, .16], [.188, .2], [.2, .23]]].map((l) => taperLine(l.map(T), w * .75, { a: .5, b: .05 })).join("");
  s += taperLine([[-.15, -.285], [-.03, -.25], [.13, -.29]].map(T), w * .75, { col: mix(M.skinS, E.ink, .35), a: .1, b: .3 }) + taperLine([[-.11, -.335], [-.02, -.31], [.08, -.335]].map(T), w * .5, { col: mix(M.skinS, E.ink, .3), a: .25, b: .3 }) + fold([[-.15, -.1], [-.175, .04], [-.16, .14]].map(T), w * .9, M.skinL, .8);
  return { back: "", front: s, hands: "", svg: s, at: { ankle: T([0, -.38]).slice(0, 2), toes: T([0, .38]).slice(0, 2) } };
}
