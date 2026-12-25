// One drop, one coin (the Toyol): THE SCENES of composer SC: the jar, the night, the counted toes, the marble game, the return (shots 6, 15, 17a, 17b, 18a, 18b, 19, 20, 21, 22a, 22b, 23, 24a, 24b, 24c, 28, 29). 23 Dec 2026.
// ============================== USAGE ==============================
//   import * as C from "./legend-toy-scene-c.mjs";     draw(shot, t, x) -> the inner svg of the frame (t = board seconds, x = the kit of CLIP/board.mjs; the board has set mood and ids, adds grade, vignette, grain, captions).
//   shotIds = the shots of this file.
//   One function per framing, each takes a plain state and gives the whole frame body (every number has a default):
//     jarOut(s)   JAR 6        jarRoom(s)  JARW 15, 17a, 18b, the middle of 24c        eyes(s)  EYES 17b, 18a        side(s)  SIDE 19, 20, 28        tent(s)  TENT 21, 22a
//     neck(s)     NECK 22b     floorv(s)   FLOOR 23, 24b                              flick(s) FLICK 24a, 24c       pillow(s) PILLOW 29
//   s.cam = [z, [px, py], [dx, dy], rot] goes round set, creature and people together. Light H.light lies inside the camera.
//   draw() below holds the acting of each shot: keyed numbers relative to x.cues / x.t0 / x.LINE. Pure functions of board time; no random, no clock.
import * as TY from "./legend-toy-look.mjs";
import * as TP from "./legend-toy-plan.mjs";
import * as TH from "./legend-toy-house.mjs";
import * as PR from "./legend-toy-props.mjs";
import * as T from "./folklore/cast/toyol.mjs";
import * as TK from "./folklore/cast/toyol-kit.mjs";
import * as TM from "./folklore/cast/toyol-moves.mjs";
import { toyolFold } from "./folklore/cast/toyol-fold.mjs";
import * as FT from "./folklore/cast/ty-feet.mjs";
import { mamaLying } from "./folklore/cast/ty-mama.mjs";
import { mamaSkin } from "./folklore/cast/ty-mama-head.mjs";
import { adiAt, adi } from "./folklore/cast/ty-adi.mjs";
import * as LZH from "./folklore/cast/lz-hands.mjs";
import * as CF from "./legend-toy-scene-c-figs.mjs";
import { logArm } from "./limbs.mjs";
const { M, E, lerp, clamp, mix, hash } = TY, V = TP.VIEWS, { path, sample, tubePts } = PR;
// ---------------------------------------------------------------- time
const sm = (u) => { u = clamp(u); return u * u * (3 - 2 * u); }, S = (t, a, b) => sm((t - a) / (b - a)), lin = (t, a, b) => clamp((t - a) / (b - a)), out3 = (u) => 1 - (1 - clamp(u)) ** 3;
const snap = TM.snapTo, L2 = (a, b, u) => a.map((v, i) => lerp(v, b[i], u)), jolt = (t, a, d = .3) => (t < a ? 0 : Math.exp(-(t - a) / d * 3) * Math.cos((t - a) * 60)), r1 = (v) => Math.round(v * 10) / 10;
const add2 = (a, b) => [a[0] + b[0], a[1] + b[1]];
const wrap = (c, s) => (c ? `<g transform="${TP.cam(...c)}">${s}</g>` : s);
const g = (dx, dy, s) => (dx || dy ? `<g transform="translate(${r1(dx)} ${r1(dy)})">${s}</g>` : s), op = (a, s) => (a <= .01 ? "" : a >= .99 ? s : `<g opacity="${Math.round(a * 100) / 100}">${s}</g>`);
const moonRim = (a = .9, side = -1) => ({ side, col: E.moonRim, a }), sunRim = (a = .95, side = 1) => ({ side, col: E.sunRim, a });
const all = (z) => z.back + z.front + (z.hands ?? "");
// a dark leaf of shadow that slides over the picture (something passes in front of the moon)
const shadowBand = (x, w, a, tilt = 160) => (a < .02 ? "" : PR.fillP(path([[x - w, -60], [x + w * .8, -60], [x + w * 1.1 - tilt * .5, 900], [x + w * .7 - tilt, 1990], [x - w * 1.2 - tilt, 1990], [x - w * .8 - tilt * .4, 800]]), "#050a16", a));
// dust knocked out of the boards: small hand-cut puffs that grow and thin out. u 0..1
const puffs = (x, y, w, u, seed = 1, n = 7) => (u <= 0 || u >= 1 ? "" : Array.from({ length: n }, (_, i) => { const d = (i / (n - 1) - .5) * 2, r = w * (.05 + .09 * u) * (.7 + .6 * hash(seed + i)), px = x + d * w * (.5 + .35 * out3(u)), py = y - w * .16 * out3(u) * (.4 + hash(seed * 3 + i)) * (1.2 - Math.abs(d)); return PR.fillP(path(PR.oval(px, py, r * 1.3, r * .8, seed + i, .09, 8)), M.floorL, .5 * (1 - u) ** 1.3); }).join(""));
// a hole broken out of the edge of a board, on a gap of the set: here the marbles fall through. x, y = its middle, w = its width; vp = where the boards run to (the gap goes on through it both ways)
export function notch(x, y, w, depth = .5, vp = [540, 760]) {
  const h = w * depth, sk = (b) => 1 + b * h / Math.max(60, y - vp[1]), at = (a, b) => { const yy = y + b * h; return [vp[0] + (x - vp[0]) * (yy - vp[1]) / (y - vp[1]) + a * w * sk(b), yy]; }, Q = (L) => L.map(([a, b, c]) => [...at(a, b), ...(c ? [c] : [])]);
  const P = Q([[-.44, -.34, 1], [-.12, -.52], [.1, -.44, 1], [.34, -.5], [.47, -.2, 1], [.42, .16], [.5, .42, 1], [.2, .5], [.02, .4, 1], [-.3, .52], [-.5, .2, 1]]), gap = Q([[-.05, -2.2, 1], [.05, -2.2, 1], [.08, 2.1, 1], [-.08, 2.1, 1]]);
  return PR.fillP(path(gap), "#04060c") + PR.shape(path(P), "#04060c", "", Math.max(3, w * .035)) + PR.brush(Q([[-.5, .3], [-.3, .62], [.02, .5]]), w * .05, M.floorL, .9) + PR.brush(Q([[.08, .52], [.28, .6], [.5, .5]]), w * .045, M.floorL, .7) + PR.brush(Q([[-.4, -.3], [-.12, -.44], [.08, -.36], [.36, -.42]]), w * .05, M.floorD, 1);
}
// Mama's arm in her rose sleeve, from outside the frame to a hand that works; k = px per hh
function mamaArm({ from, to, pose = "relax", poseTo, u = 0, k = 300, side = 1, aim, bend = 1, name = "R", state = 0, elbow, holds, rim }) {
  const sk = mamaSkin(state), a = LZH.limb({ from, to, pose, poseTo, u, aim, side, bend, k, size: "woman", sleeve: null, skin: { f: sk.f, s: sk.s, l: sk.l }, elbow, holds, slack: .06, owner: undefined }), A = a.a, w = A.wrist, e = A.elbow, W = L2(e, w, .9);
  const C = sample([from, L2(from, e, .5), e, L2(e, W, .5), W], 4), P = tubePts(C, (v) => k * lerp(.2, .155, v), { tip: false, root: true }), d = path(P), lw = TY.lerp(4, 6.5, clamp((k - 200) / 200)), n = C.length, low = P.slice(0, n), fl = [];
  for (let i = 0; i < 26; i++) { const c = C[Math.floor(hash(i * 3.1) * (n - 1))], r = k * .032; const x = c[0] + (hash(i * 5.7) - .5) * k * .34, y = c[1] + (hash(i * 7.3) - .5) * k * .34; fl.push(PR.fillP(path(PR.oval(x, y, r, r * .8, i, .3, 5)), M.blouseF, .85) + PR.fillP(path(PR.oval(x, y, r * .3, r * .3, i, .1, 5)), M.sarongL, 1)); }
  logArm({ owner: `mom.${name}`, shoulder: from, elbow: e, wrist: w, headH: k, headW: .84 * k, handLen: .58 * k, sleeveW: .4 * k, cuff: W, edge: true, holding: true });
  const sleeve = PR.shape(d, M.blouse, fl.join("") + PR.fillP(path([...low, ...low.map((p, i) => L2(p, P[2 * n + 2 - i] ?? p, .36)).reverse()]), M.blouseD, .55) + PR.brush(sample([L2(P[n - 1], W, .2), W, L2(W, P[n - 1], -.8)], 2), k * .02, M.blouseD), lw, { rim });
  return { svg: a.arm + a.hand.svg + sleeve, at: a.hand.at };
}

// ================================================================ 6. the jar opens (view JAR)
export function jarOut({ t = 0, cam, string = 1, lid = 1, pull = [760, 1200], handR = null, handL = null, free = null, loose = false, out = 0, face = 0, lamp = 1, shake = 0 } = {}) {
  const H = TH.room("JAR", t, { lamp }), J = V.JAR.jar, j = PR.jar(J.x, J.y, J.w, { h: J.h, mode: "whip", string: free || loose ? null : string, lid, pull, t, shake, lit: -1, rim: { side: -1, col: E.rim, a: .8 } }), at = H.at("lamp"), L = PR.lamp(at.x, at.y, V.JAR.lamp.h, { flame: 1, t });
  const z = out > 0 ? CF.jarRise({ u: out, face, mouth: [j.mouth[0], j.mouth[1], 230], k: 430, t, floor: 1660, rim: moonRim(.7, 1), lamp: { side: -1, a: .85 } }) : { behind: "", inside: "", front: "" };
  return wrap(cam, H.out + H.back + H.mid + L.back + L.front + z.behind + j.back + j.front + z.inside + z.front + (free ? PR.redString(free, J.w * .038, { frayB: 1 }) : "") + (handL ? mamaArm(handL).svg : "") + (handR ? mamaArm(handR).svg : "") + H.front + H.light);
}

// ================================================================ 15, 17a, 18b, 24c: the jar by the north wall (view JARW)
// its feet let go of the boards and are pulled into the jar in 3-4 frames: the smear each foot leaves on its way + the dust where it stood. v = 0 (whole) .. 1 (gone), the windows are toyolFold's own
function footSmear(v, [mx, my, mw], k, X, fl, col) {
  let s = ""; for (const [g, a] of [[-1, .24], [1, .3]]) {
    const at = (w) => { const lf = sm(clamp(w) / .45), P = [[X + g * .98 * k, fl], [mx + g * .74 * k, my - .5 * k], [mx + g * mw * .24, my - .62 * k]], u = clamp(lf / .72) * 2, i = Math.min(1, Math.floor(u)); return L2(P[i], P[i + 1], u - i); }, w = (v - a) / .42; if (w <= .02) continue;
    if (w < .4) for (const [dx, l, wd, op2] of [[-34, .09, 7, .3], [0, .13, 11, .4], [32, .08, 6, .3]]) { const Q = [0, .25, .5, .75, 1].map((q) => { const p = at(w - l + l * q); return [p[0] + dx * (1 - q * .4) * g, p[1] + Math.abs(dx) * .6]; }); if (Math.hypot(Q[0][0] - Q[4][0], Q[0][1] - Q[4][1]) > 30) s += PR.brush(Q, wd, col, op2); }
    s += puffs(X + g * 1.02 * k, fl + 14, 190, w / 1.3, 9 + g, 6);
  }
  return s;
}
export function jarRoom({ t = 0, cam, room = {}, jar = {}, dust = 0, stoneFloor = null, torn = null, rag = null, fold = null, boy = null, boyRag = false, over = "" } = {}) {
  const H = TH.room("JARW", t, room), J = V.JARW.jar, j = PR.jar(J.x, J.y, J.w, { h: J.h, t, ...jar }), bot = J.y + J.h / 2;
  const z = fold ? toyolFold({ dir: "in", mouth: [j.mouth[0], j.mouth[1], 190], k: 330, x: 540, y: 780, floor: 1560, t, coat: .9, ...fold }) : { behind: "", inside: "", front: "" };
  const b = boy ? adiAt("jarThrow", t, (q) => ({ x: V.JARW.heads.adi.x, y: V.JARW.heads.adi.y, k: 210, jar: { x: J.x, y: j.mouth[1] - 10, w: J.w, h: bot - j.mouth[1] + 10 }, ...boy(q) }), () => boy(t).head ?? {}) : { back: "", front: "", hands: "", at: {} };
  const lie = (rag ? PR.jarLid(rag[0], rag[1], J.w, { rot: 14 }) : "") + (torn ? PR.stringTorn(torn[0], torn[1], torn[2] ?? 210) : "") + (stoneFloor ? PR.stone(stoneFloor[0], stoneFloor[1], stoneFloor[2] ?? 200, { rot: stoneFloor[3] ?? -4, rim: moonRim(.8) }) : "");
  const cloth = boyRag && b.at.handR ? PR.jarLid(b.at.handR[0] + 40, b.at.handR[1] + 34, J.w * .9, { rot: 30, flat: 0 }) : "";
  return wrap(cam, H.out + H.back + H.mid + z.behind + (fold ? footSmear(1 - fold.u, [j.mouth[0], j.mouth[1], 190], 330, 540, 1560, mix(M.wallL, M.coinL, .6)) : "") + b.back + j.back + j.front + z.inside + z.front + cloth + b.front + b.hands + puffs(J.x, bot, J.w * 1.3, dust, 3) + lie + H.front + H.light + over);
}

// ================================================================ 17b, 18a: his face on the pillow (view EYES)
export function eyes({ t = 0, cam, head = {}, breath = 1, u = 0, shadow = null } = {}) {
  const H = TH.room("EYES", t, {}), h = V.EYES.heads.adi, k = h.k, bf = typeof breath === "function" ? breath : () => breath, a = adiAt("face", t, (q) => ({ x: h.x, y: h.y + 26, k, breath: bf(q), rim: moonRim(.9) }), typeof head === "function" ? head : () => head), c = PR.cover("EYES", "adi", { from: 214, breath: u });
  return wrap(cam, H.out + H.back + H.mid + a.back + a.front + c.back + c.front + a.hands + H.front + H.light + (shadow ? shadowBand(...shadow) : ""));
}

// ================================================================ 19, 20, 28: her bed from the side (view SIDE)
export function side({ t = 0, cam, toy = null, mom = {}, arm = "rest", cover = {}, foot = {}, held = false, dots = 5, reach = null, marble = null, over = "", room = {} } = {}) {
  const H = TH.room("SIDE", t, room), h = V.SIDE.heads.mom, m = mamaLying("side", { x: h.x, y: h.y, k: h.k, t, state: 2, expr: "asleep", breath: 1, arm, rim: moonRim(.85, 1), ...mom });
  const z = toy ? TM.toyolSide({ pose: "bent", ...V.SIDE.toyBent, t, coat: .9, rim: moonRim(1, -1), lamp: null, ...toy }) : null, f = !foot ? { svg: "" } : FT.foot("side", { who: "mom", state: 2, dots, t, ...FT.SPOTS.side, ...foot, rim: moonRim(.8, 1) }), c = PR.cover("SIDE", "mom", { from: 205, breath: .5 + .5 * Math.sin(t * 1.7), rim: moonRim(.8), ...cover });
  const ft = f.svg + c.back + c.front, again = held ? (() => { const id = TY.uid("h"); return `<clipPath id="${id}"><path d="M690 700H1200V1400H690Z"/></clipPath><g clip-path="url(#${id})">${f.svg}</g>`; })() : "";
  const r = reach ? CF.smallHand({ t, ...reach }) : null, mb = marble ? PR.marble(marble.x, marble.y, marble.r, { col: "red", ...marble }) : "";
  return wrap(cam, H.out + H.back + (z ? z.behind : "") + H.mid + m.back + m.front + ft + (z ? z.body + z.hands.farUnder + z.hands.farOver + z.front + z.hands.under + again + z.hands.over : "") + m.hands + mb + (r ? r.svg : "") + H.front + H.light + over);
}

// ================================================================ 21, 22a: under the blanket (view TENT, key I4)
// what lies behind the lifted blanket: nothing. Black with a breath of blue, one weak edge of moon on a post far back
const tentNight = () => PR.fillP("M-60 -60H1140V1980H-60Z", "#050810") + PR.fillP(path([[150, 1190], [190, 760], [330, 520], [560, 440], [800, 460], [920, 720], [960, 1190]]), "#080d19") + PR.lineP("M392 392V1200M742 400V1200", "#0d1526", 5, .8) + PR.brush([[905, 470], [908, 690], [902, 900]], 5, mix(M.gapL, "#050810", .55), .8);
export function tent({ t = 0, cam, lift = 1, toy = null, hook = 0, tap = null, curl = [0, 0], glow = .35, board = true, warm = .5 } = {}) {
  TY.mood("moon", "lamp", warm);   // the key is warm from below: his skin, the board and the patches keep their colours under the blanket
  const H = TH.room("TENT", t, {}), q = PR.tent({ lift, hooks: [700, 800], t, dim: .05, rays: 0, night: tentNight() }), f = FT.foot("own", { ...FT.SPOTS.own, curl, t, rim: moonRim(.9), glow });
  let z = null, R = null; if (toy) { const seam = q.at.hook(765); z = T.toyolFront({ x: 540, y: 800, k: 430, t, coat: .85, legs: true, cloth: false, rim: moonRim(1), lamp: { side: 0, a: .9 }, ...toy, armL: tap ? { to: tap, hand: "poke", turn: 62, elbow: .75, touch: true, size: 1.05 } : null, armR: null });
    const sh = [798, 748]; R = hook ? TK.reach({ from: [sh[0] + 6, sh[1] + 10], to: [seam[0], seam[1] + 6], pose: "lift", bend: .9, k: 430, ang: -112, side: 1, coat: .85, coins: 6, crust: 2, seed: 5, rim: moonRim(1), lamp: { side: 0, a: .5 }, owner: "toy.R", dark: toy.dark ?? 0, out: 1 }) : null; }
  // the low foot board of his bed (key I4): its body stands behind it, its chin and hands come over it
  const wd = mix(M.woodD, "#6a4028", .55), bw = (a) => mix(wd, "#0c1018", a), top = (x) => 1218 - 52 * Math.exp(-(((x - 540) / 330) ** 2)), P = [[-60, 1236, 1], ...[60, 200, 350, 540, 730, 880, 1020].map((x) => [x, top(x)]), [1140, 1236, 1], [1140, 1330, 1], [-60, 1330, 1]], bd = !board ? "" : PR.shape(path(P), wd, PR.fillP(path([...[-60, 60, 200, 350, 540, 730, 880, 1020, 1140].map((x) => [x, top(x) + 3]), ...[1140, 1020, 880, 730, 540, 350, 200, 60, -60].map((x) => [x, top(x) + 26])]), mix(wd, "#d09050", .4), .8) + [[90, 1262, 430], [470, 1278, 760], [700, 1250, 1010], [150, 1302, 620]].map(([a, y, b]) => PR.brush([[a, y], [(a + b) / 2, y - 7], [b, y + 3]], 6, bw(.5), .8)).join("") + PR.fillP(path([[300, 1236], [540, 1210], [790, 1236], [860, 1332], [240, 1332]]), bw(.6), .5), 7);
  return wrap(cam, H.out + H.back + q.back + (z ? z.back : "") + (R ? R.arm + R.hand.under : "") + bd + (z ? z.armsBehind + z.head : "") + q.front + (R ? R.hand.over : "") + f.svg + (z ? z.armsFront + z.under + z.over : ""));
}
export const tentToes = () => FT.foot("own", { ...FT.SPOTS.own }).at.toes;

// ================================================================ 22b: the bag (view NECK)
export function neck({ t = 0, cam, st = {}, head = {}, marble = null } = {}) {
  const H = TH.room("NECK", t, {}), h = V.NECK.heads.adi, Q = PR.quilt((u, v) => [-120 + u * 1320 + Math.sin(v * 5 + u * 3) * 26, -160 + v * 2300 + Math.sin(u * 7) * 40], { nu: 6, nv: 9, seed: 9, dim: .62, fade: () => .55 }), a = CF.bagChest({ x: h.x, y: h.y, k: h.k, t, rim: moonRim(.95), ...st }, head);
  return wrap(cam, H.out + H.back + Q.under + Q.body + Q.over + PR.fillP("M-300 -300H1400V2300H-300Z", "#0a1428", .5) + a.back + a.front + a.hands + (marble ? (marble.streak ?? "") + PR.marble(marble.x, marble.y, marble.r, { col: "blue", shadow: 0, ...marble }) : ""));
}
// a figure asked only for its points: nothing of it is drawn, so nothing goes into the gates' logs
const quiet = (f) => { const K = ["__ARMLOG", "__HANDLOG", "__LEGLOG", "__HEADLOG"], v = K.map((k) => globalThis[k]); K.forEach((k) => { globalThis[k] = undefined; }); try { return f(); } finally { K.forEach((k, i) => { globalThis[k] = v[i]; }); } };
export const bagMouth = (st, t) => { const h = V.NECK.heads.adi; return quiet(() => CF.bagChest({ x: h.x, y: h.y, k: h.k, t, ...st }, null)).at.mouth; };

// ================================================================ 23, 24b: flat on its belly, from the boards (view FLOOR)
export function floorv({ t = 0, cam, toy = {}, marble = null, hole = null, boy = null, room = {} } = {}) {
  const H = TH.room("FLOOR", t, room), z = TM.toyolBelly({ view: "front", x: 560, y: 1000, k: 350, pitch: 16, t, coat: .9, rim: moonRim(1), lamp: null, ...toy });
  const m = marble ? PR.marble(marble.x, marble.y, marble.r, { col: "red", ...marble }) : "", b = boy ? PR.noseEdge(...boy.edge).front : "";
  return wrap(cam, H.out + H.back + H.mid + b + z.behind + z.body + z.front + (hole ? notch(...hole) : "") + z.hands.under + m + z.hands.over + H.front + H.light);
}

// ================================================================ 24a, 24c: the game (view FLICK)
export function flick({ t = 0, cam, toy = {}, boy = () => ({}), head = {}, marbles = [], holes = [], room = {}, jar = true, over = "" } = {}) {
  const H = TH.room("FLICK", t, room), h = V.FLICK.heads, jp = H.at("jar"), jw = jp.s * 34, j = jar ? PR.jar(jp.x, jp.y - jw * .55, jw, { h: jw * 1.1, t }).svg : "";
  const z = toy ? TM.toyolBelly({ view: "side", ...h.toy, pitch: 12, t, coat: .9, rim: moonRim(1), lamp: null, yaw: undefined, ...toy }) : null, a = adiAt("kneelPlay", t, (q) => ({ x: h.adi.x, y: h.adi.y, k: h.adi.k, floor: V.FLICK.floor, shake: .8, rim: moonRim(.95), ...boy(q) }), typeof head === "function" ? head : () => head);
  return wrap(cam, H.out + H.back + j + H.mid + (z ? z.behind + z.body + z.front : "") + holes.map((q) => notch(...q)).join("") + (z ? z.hands.under : "") + a.back + a.front + marbles.map((m) => PR.marble(m.x, m.y, m.r, m)).join("") + (z ? z.hands.over : "") + a.hands + H.front + H.light + over);
}

// ================================================================ 29: beside his face (view PILLOW)
export function pillow({ t = 0, cam, head = {}, breath = 1, dark = 1, red = 1, glint = 0, silver = 1, jaw = .22, coin = 1, count = 0, hand = 0, toy = {} } = {}) {
  const H = TH.room("PILLOW", t, { moonLines: .7 }), h = V.PILLOW.heads.adi, q = V.PILLOW.heads.toy, a = adiAt("face", t, () => ({ x: h.x, y: h.y, k: h.k, breath, rim: moonRim(.95) }), typeof head === "function" ? head : () => head), c = PR.cover("PILLOW", "adi", { from: 206 });
  let f = ""; if (red > 0) { const o = { x: q.x, y: q.y, k: q.k, yaw: q.yaw, t, jaw, coins: coin, glint, lamp: null, rim: moonRim(1), ...toy };
    if (dark > .5) { const z = T.toyolHead({ ...o, dark: 1, ears: 0, ear: false, coins: 0 }), e = z.at.red ?? z.at.eyeL, id = TY.uid("e"), ry = q.k * .16 * red, X = e[0], Y = e[1]; f += op(clamp((dark - .5) / .3), `<clipPath id="${id}"><path d="M${r1(X - 110)} ${r1(Y)}Q${r1(X)} ${r1(Y - ry * 2)} ${r1(X + 110)} ${r1(Y)}Q${r1(X)} ${r1(Y + ry * 2)} ${r1(X - 110)} ${r1(Y)}Z${silver > .5 ? `M${r1(X + 115)} 300H1300V1400H${r1(X + 115)}Z` : ""}"/></clipPath><g clip-path="url(#${id})">${z.front}${PR.fillP(path(PR.oval(X, Y, 11 * red, 12 * red, 4, .06, 9)), E.red)}${PR.fillP(path(PR.oval(X - 3, Y - 4, 3, 3, 5, .06, 6)), E.bloodL)}</g>`); }
    if (dark < .99) f = op(clamp((1 - dark) / .3), T.toyolFace({ ...o, coat: .8, dark: Math.min(dark, .9) }).svg) + f; }
  const y0 = 2060 - 470 * hand, hd = hand > 0 ? T.toyolHand({ x: 905, y: y0, h: 400, count, ang: -92, black: .35, gold: { side: -1, col: E.moonRim, a: 1 }, arm: [985, y0 + 700] }).svg : "";
  return wrap(cam, H.out + H.back + [[330, .26], [400, .34], [470, .5], [560, .5]].map(([X, a], i) => PR.fillP(path([[X + 60, -60, 1], [1200, -60, 1], [1200, 2000, 1], [X + 40, 2000, 1], [X + 90 - i * 12, 1500], [X - 10 + i * 9, 1130], [X + 46, 760], [X + 6 + i * 14, 380]]), "#03060f", a)).join("") + f + H.mid + a.back + a.front + c.back + c.front + a.hands + hd + H.front + H.light);
}

// ================================================================ THE ACTING
const SHOTS = {
  "6"(t, x) {
    const c = x.cues, o0 = c.out0, pulled = lin(t, c.string, c.stringOff - .1), off = S(t, c.stringOff - .1, c.stringOff + .1), back = S(t, o0 + .06, o0 + .42), out = lin(t, o0, o0 + 2.8);
    const tug = Math.sin(clamp(pulled) * Math.PI * 3) ** 2 * 18 * (1 - pulled), h0 = L2(L2([636, 1294], [742, 1330], sm(pulled)), [842, 1210], off), hr = [h0[0] + tug + 470 * back, h0[1] + 150 * back], hl = [404 - 330 * back, 1372 + 330 * back], J = V.JAR.jar;
    // when the last turn is off, the loose end swings down and hangs from her fingers
    const u2 = S(t, c.stringOff + .1, c.stringOff + .34), sw = Math.sin((t - c.stringOff) * 11) * Math.exp(-(t - c.stringOff) * 2.2) * 40, end = L2([hr[0] + (J.x - hr[0]) * 1.1, 1294], [hr[0] - 60 + sw, hr[1] + 330], u2), free = t >= c.stringOff + .1 && back < .99 ? Array.from({ length: 11 }, (_, i) => { const v = i / 10; return [lerp(hr[0], end[0], v), lerp(hr[1], end[1], v) + Math.sin(v * 9 - 9) * J.w * .17 * v * .7 * (1 - .7 * u2)]; }) : null;
    const z = lerp(lerp(1.62, 1.54, lin(t, x.t0, o0)), 1, S(t, o0 + .2, o0 + 1.9)), w = S(t, o0 + .1, o0 + 1.9);
    // and then the camera goes to the face
    const push = S(t, o0 + 2.2, x.t1 + .12), face = S(t, o0 + 2.12, o0 + 2.52), cam = push > 0 ? [lerp(1, 1.42, push), [540, 690], [0, lerp(0, 150, push)]] : [z, [lerp(560, 540, w), lerp(1330, 1480, w)], [lerp(-20, 0, w), lerp(-60, 0, w)]];
    return jarOut({ t, face, cam, string: 1 - Math.max(.001, sm(pulled) * .55 + .45 * off), free, loose: t >= c.stringOff + .1, lid: 1 - S(t, c.stringOff + .02, c.stringOff + .34), pull: hr, out,
      shake: .16 * (1 - S(t, o0, o0 + .2)) * S(t, o0 - .22, o0), handR: back < .99 ? { from: [1085 + 300 * back, 1640], to: hr, pose: "pinch", aim: lerp(196, 214, off), side: -1, bend: -1, k: 285, name: "R", holds: "string", rim: { side: -1, col: E.rim, a: .9 } } : null, handL: back < .99 ? { from: [40 - 300 * back, 1700], to: hl, pose: "grip", poseTo: "open", u: back, aim: -24, side: 1, bend: 1, k: 285, name: "L", rim: { side: -1, col: E.rim, a: .9 } } : null });
  },
  "15"(t, x) {
    const c = x.cues, [f0, f1] = c.foldIn, hit = c.sunHit, on = c.lidOn, jump = (q) => clamp((q - (on - .46)) / .46), after = Math.max(0, t - on), bump = after > 0 ? .8 * Math.exp(-after * 5) * Math.abs(Math.sin(after * 18)) : 0;
    return jarRoom({ t, cam: [lerp(1.04, 1.3, S(t, f0 + .2, x.t1)), [540, lerp(1200, 1330, S(t, f0 + .2, x.t1))], [0, -60 * S(t, f0 + .2, x.t1)]], room: { sunLine: lin(t, x.t0, hit), sunAt: [lerp(960, lerp(590, 455, S(t, f0 + .5, on)), out3(lin(t, x.t0, hit))), lerp(520, lerp(620, 1150, S(t, f0 + .3, on)), lin(t, x.t0, hit))] },
      jar: { lid: t >= on - .02 ? 1 : 0, shake: bump, rim: sunRim(.8) }, dust: lin(t, on, on + .5), rag: t < on - .46 ? [760, 1650] : null,
      fold: t < f1 + .02 ? { u: 1 - lin(t, f0, f1), burn: lin(t, hit, hit + .133), x: 540 + 9 * jolt(t, hit, .25), y: 780 - 16 * S(t, hit, hit + .06), head: { jaw: .5 * lin(t, hit, hit + .1) }, rim: sunRim(1), lamp: null } : null,
      boy: t > on - .47 ? (q) => ({ x: -120, y: 980, u: jump(q), breath: 1, rim: sunRim(.9) }) : null, boyRag: t < on - .02 });
  },
  "17a"(t, x) {
    const [a, b] = x.cues.shake, q = x.cues.quiet, p = t < a || t > q ? 0 : t < a + .3 ? .5 : t < a + .46 ? .04 : lerp(.8, 2.1, lin(t, a + .46, b)), hit = [a + .02, a + .5, a + .72, b - .15].reduce((v, h) => (t >= h ? h : v), 0);
    return jarRoom({ t, cam: [lerp(1.82, 1.92, S(t, x.t0, x.t1)), [540, 1440], [0, -270]], jar: { lid: 1, string: 1, stone: 1, shake: p, rim: moonRim(.95) }, dust: hit ? lin(t, hit, hit + .5) : 0 });
  },
  "17b"(t, x) { return SHOTS.eyesBoth(t, x); }, "18a"(t, x) { return SHOTS.eyesBoth(t, x); },
  eyesBoth(t, x) {
    const c = x.cues, b = c.breatheOut, o = c.eyesOpen, a0 = x.T["17b"], end = x.T["18b"], shut = S(t, b + .3, b + .62), e = lin(t, o, o + .1);
    const expr = t < b + .3 ? { from: "holdBreath", to: "breatheOut", u: S(t, b, b + .3) } : t < o ? { from: "breatheOut", to: "asleep", u: shut } : { from: "asleep", to: "eyesOpenSuddenly", u: e };
    return eyes({ t, cam: [lerp(1.0, 1.07, S(t, a0, end)), [540, 960], [0, 0]], breath: 1, u: t < b ? .8 : .8 - .8 * S(t, b, b + .7), head: () => ({ expr, blink: 0, look: t < o ? [.45 * (1 - shut), -.05] : [.75 * S(t, o + .2, o + .3), -.1], yaw: 9 * S(t, o + .3, o + .42) }), shadow: t > o - .5 ? [lerp(-420, 1650, lin(t, o - .45, o + .12)), 300, .5] : null });
  },
  "18b"(t, x) {
    const k = x.cues.click18, sh = lin(t, k - .55, k + .35);
    return jarRoom({ t, cam: [lerp(1.52, 1.62, S(t, x.t0, x.t1)), [520, 1480], [10, -190]], jar: { rim: moonRim(.95) }, stoneFloor: [420, 1730, 230, -5], torn: [668, 1700, 190], rag: [770, 1622], over: sh > 0 && sh < 1 ? shadowBand(lerp(1500, -500, sh), 150, .42, -240) : "" });
  },
  "19"(t, x) {
    const c = x.cues, [d0, d1] = c.footDown, F = FT.SPOTS.side, down = S(t, d0 + .55, d0 + 1.05), rise = 74 * (1 - down), pull = S(t, d0 + 1.15, d1 - .02), pat = c.pat, turn = c.headTurn, step = c.step19;
    const footAt = [F.x, F.y - rise], hold = [footAt[0] + 30, footAt[1] + 62], hem = [lerp(700, 862, pull), lerp(1092, 1104, pull)], patY = 1078 - 34 * S(t, pat - .16, pat - .05) + 34 * lin(t, pat - .05, pat + .02), go = S(t, d0 + 1.0, d0 + 1.18), to = L2(L2(hold, hem, go), [760, patY], S(t, d1 - .04, pat - .1)), flat = S(t, d1 - .04, pat - .1);
    const yaw = snap(t, [[0, 50], [turn, 0]], 5), pitch = snap(t, [[0, 22], [turn, 0]], 5);
    return side({ t, cam: [lerp(1.5, 1.2, S(t, d0 + .9, turn)), [lerp(700, 560, S(t, d0 + .9, turn)), 1010], [lerp(-60, -20, S(t, d0 + .9, turn)), 0]], dots: 5, held: t < d0 + 1.06, foot: pull > .94 ? null : { len: 172, y: F.y - 14 - rise + 26 * pull, rot: 8 * (1 - down) + 46 * S(pull, .1, .8), from: [F.from[0], F.from[1] - rise * .15] }, cover: { to: lerp(262, 316, pull), pat: { p: Math.max(0, lin(t, pat - .04, pat + .02) - .7 * S(t, pat + .1, pat + .35)), at: { a: 27, y: 296 } } },
      toy: { yaw, pitch, look: t < turn ? [.8, .8] : [0, .25], jaw: .06, head: { yawAt: (q) => snap(q, [[0, 50], [turn, 0]], 5), glint: t > turn + .16 ? 1 - S(t, turn + .3, turn + .7) * .6 : .15 }, dark: .12, step: .8 * lin(t, step, step + .95), body: [0, .02 * jolt(t, turn + .27, .2)],
        armN: { to, hand: go < .5 ? "hold" : "lift", poseTo: "flat", u: flat, ang: go < .5 ? 180 : lerp(165, 172, flat) } } });
  },
  "20"(t, x) {
    // his fingertips come up under her hand and stop: one hand's width is missing, however far he stretches
    const c = x.cues, u = S(t, c.reach - .1, c.reach + .75), st = S(t, c.reach + .8, x.t1 - .3), W = L2(L2([-170, 2010], [112, 1628], u), [134, 1604], st), aim = lerp(-34, -52, u);
    return side({ t, cam: [lerp(1.46, 1.52, S(t, x.t0, x.t1)), [250, 1320], [108, 40]], arm: "hang", foot: null, mom: { sway: .25 }, cover: { from: 205, to: 316 }, dots: 0, toy: { yaw: 0, pitch: 4, look: [-.45, .7], jaw: .06, dark: .42, step: .8 + .2 * lin(t, x.t0, x.t0 + .3), head: { glint: 0, yawAt: () => 0 } },
      reach: { x: W[0], y: W[1], k: 205, aim, from: [W[0] - 190, W[1] + 330], spread: lerp(.25, .75, u) + .25 * st, stretch: S(t, c.reach + .55, c.reach + .85), rim: moonRim(.95) } });
  },
  "21"(t, x) { return SHOTS.count(t, x, 0); }, "22a"(t, x) { return SHOTS.count(t, x, 1); },
  count(t, x, close) {
    const c = x.cues, [l0, l1] = c.lift21, lift = .06 + .94 * out3(lin(t, l0, l1)) * (.55 + .45 * S(t, l0, l1)), toes = tentToes(), tp = c.taps, face = S(t, c.face21 - .2, c.face21 + .55);
    // where the claw taps: ten toes, then faster on the last big one: this one
    const seq = tp.map((_, i) => (Math.min(i, 9))), P = (i) => { const n = seq[clamp(i, 0, seq.length - 1)], p = toes[n]; return [p[0], p[1] + (n % 5 === 4 ? 26 : 0)]; }; let i = -1; for (const q of tp) if (t >= q) i++;
    const t0 = i < 0 ? tp[0] - .35 : tp[i], t1 = tp[i + 1] ?? 1e9, gap = Math.min(t1 - t0, .33), v = i + 1 < tp.length ? S(t, t1 - Math.min(gap * .75, .16), t1) : 0, A = i < 0 ? [P(0)[0] - 40, P(0)[1] - 210] : P(i), B = P(Math.min(i + 1, tp.length - 1)), hop = i < 0 ? 0 : Math.sin(Math.PI * v) * Math.min(58, 24 + gap * 110), up = i >= 0 && i + 1 < tp.length ? 8 : 0;
    const inn = S(t, c.face21 + .15, tp[0] - .12), claw = L2([110, 1330], L2(A, B, v), inn); claw[1] -= hop + up * 0;
    if (close) { const q = S(t, c.jaw22 - .05, c.jaw22 + .3); claw[0] -= 58 * q; claw[1] += 4 * q; }
    const press = (n) => { const hitT = tp.reduce((q, z, k) => (t >= z && (seq[k] < 5 ? 1 : 0) === n ? z : q), -9); return .5 * Math.exp(-(t - hitT) * 7); }, wait = .55 * (1 - S(t, x.T["21"] + .1, x.T["21"] + .3)) + .75 * S(t, x.T["21"] + .25, x.T["21"] + .5) * (1 - .55 * S(t, tp[0] - .3, tp[0] - .1));
    const jaw = close ? lerp(.2, .93, S(t, c.jaw22, c.jaw22 + .55)) : lerp(.1, .2, S(t, tp[6], tp[12])), end = x.T["22b"];
    return tent({ t, cam: close ? [lerp(1.12, 1.24, S(t, x.T["22a"], end)), [510, 1220], [20, -60]] : [lerp(1.0, 1.05, S(t, x.T["21"], x.T["22a"])), [540, 1100], [0, 0]], lift, curl: [clamp(wait + press(0)), clamp(wait + press(1))], hook: true, tap: inn > .01 ? claw : null, glow: .55,
      toy: { y: 800, jaw, dark: .55 * (1 - face), bodyDark: .35, look: close ? [-.2, .9] : [clamp((claw[0] - 540) / 400, -1, 1) * inn, .85], pitch: 6, glint: close ? .8 * S(t, c.jaw22 + .3, c.jaw22 + .6) : .3 * face, coins: 0, spit: close ? S(t, c.jaw22 + .2, end) : 0, armL: null } });
  },
  "22b"(t, x) {
    // fist, snap, the second hand comes too late: one marble hops out of the mouth and falls past us, out of the picture when it hits the boards (tok22)
    const c = x.cues, st = (q) => ({ fist: S(q, c.fist - .15, c.fist + .12), snap: q - c.tear, tip: S(q, c.tear + .02, c.tear + .2), catch: S(q, c.tear, c.tear + .34), breath: q < c.tok22 ? 0 : 1 }), rel = c.tear + .1, fl = t - rel, at = bagMouth(st(rel), rel), m0 = bagMouth(st(t), t), z = lerp(1.5, 1.58, S(t, x.t0, x.t1));
    const u = clamp(fl / (c.tok22 + .02 - rel)), mx = at[0] + 40 + 34 * u, my = at[1] - 190 * u + 960 * u * u, r = lerp(40, 92, u ** 1.4), look = clamp((my - 760) / 520);
    return neck({ t, cam: [z, [540, 780], [0, 60]], st: st(t), head: { expr: "frightened", look: t < rel ? [0, lerp(.15, .5, S(t, c.fist, c.tear))] : [.3 * (1 - .4 * u), lerp(.45, 1, look)], blink: 0, pitch: 8 + 9 * S(t, rel + .04, c.tok22 + .06) },
      marble: t < c.tear + .04 || u >= 1 ? null : fl < 0 ? { x: m0[0], y: m0[1], r: 40, roll: 0, dir: 0 } : { x: lerp(m0[0], mx, clamp(fl / .06)), y: my, r, roll: u * 7, dir: 70, streak: u > .45 ? [[-.7, 1.7], [.1, 2.3], [.75, 1.6]].map(([a, b], i) => PR.brush([[mx + a * r, my - r * .9], [mx + a * r * .96, my - r * .9 - b * r * (u - .3)]], r * (i === 1 ? .16 : .1), E.moonRim, .5)).join("") : "" } });
  },
  "23"(t, x) {
    const c = x.cues, sn = c.snap23, [p0, p1] = c.push23, m0 = PR.marbleRoll({ points: [[-60, 1330, 40], [250, 1430, 54], [500, 1500, 64]], t, t0: x.t0 - .25, dur: .95, bounces: 2, first: .15 });
    const u = clamp((t - p0 - .12) / 1.25), e = 1 - (1 - u) ** 1.7, my = 1500 + 104 * e, mr = 64 + 30 * e, mxx = 500 + 118 * e, rock = t > c.snap23 + 1.62 && t < p0 ? 9 * Math.sin(Math.PI * lin(t, sn + 1.62, sn + 2.0)) : 0, m = u > 0 ? { x: mxx, y: my - mr * .92, r: mr, gy: my, roll: 1.4 + e * 2.6, dir: .6 } : { ...m0, x: m0.x + rock, roll: m0.roll + rock / 64 };
    const come = S(t, sn + .75, sn + 1.5), push = lin(t, p0, p0 + .24), tip = t < p0 ? add2(L2([392, 1392], [434, 1470], come), [14 * S(t, sn + 1.5, sn + 1.64) - 14 * S(t, sn + 1.9, sn + 2.1) + 12 * S(t, p0 - .12, p0), 0]) : L2([446, 1470], [540, 1520], out3(push)), yawTo = clamp((m.x - 540) / 9, -24, 24), yaw = t < sn ? -52 : lerp(-52, yawTo, lin(t, sn, sn + .1));
    return floorv({ t, cam: [lerp(1.15, 1.25, S(t, x.t0, x.t1)), [540, 1250], [0, -40]], marble: { ...m, col: "blue" }, toy: { yaw, pitch: lerp(2, 16, lin(t, sn, sn + .1)), look: t < sn ? [-.7, .1] : [clamp((m.x - 540) / 260, -1, 1), .9], jaw: t > p1 ? .14 * Math.sin(Math.PI * lin(t, p1, p1 + .16)) : .04, dark: .08, knees: [snap(t, [[0, 0], [sn + .3, 1], [p1 - .15, .4]], 4), snap(t, [[0, 0], [sn + .5, 1], [p0 + .4, .5]], 4)], twitch: lin(t, p0 + .5, p0 + .95), reach: t > sn + .7 ? tip : undefined, head: { glint: t > p0 + .2 ? .7 : .1, yawAt: (q) => (q < sn ? -52 : 0) } } });
  },
  "24a"(t, x) {
    // one round (0.5 s): his finger snaps, the marble shoots over, a claw comes down before the hole and stops it dead, lets go: it tips in and is gone
    const F = x.cues.flicks, cols = ["gold", "green", "plum"], from = (() => { const h = V.FLICK.heads.adi; return quiet(() => adi("kneelPlay", { ...h, floor: V.FLICK.floor, t: 0, shake: 0 }, null)).at.flick; })(), gy = 1514, r = 33, HX = 600, hole = [HX, gy + 8, 132, .46, [540, 1065]], stopX = HX - 78, fly = .19, let0 = .29, marbles = []; let over = "";
    F.forEach((q, i) => { const d = t - q, col = cols[i % 3]; if (d < -.26 || d > .6) return;
      if (d < 0) { const v = sm((d + .26) / .1); marbles.push({ x: lerp(from[0] - 74, from[0] + 6, v), y: gy - r, r, gy, roll: v * 2, dir: 0, col }); return; }   // the next one comes out from under his hand
      const u = clamp(d / fly), X = lerp(from[0] + 6, stopX, 1 - (1 - u) ** 1.25); if (d < let0) { marbles.push({ x: X, y: gy - r - Math.abs(Math.sin(u * Math.PI * 2)) * 20 * (1 - u), r, gy, roll: 2 + u * 7, dir: 0, col }); if (u < .95) over += [[-.45, .9], [0, 1.25], [.42, .8]].map(([a, l], n) => PR.brush([[X - r * 1.15, gy - r + a * r], [X - r * (1.2 + l * 2.4 * Math.min(1, u * 3)), gy - r + a * r]], n === 1 ? 7 : 5, E.moonRim, .7)).join(""); }
      else { const v = clamp((d - let0) / .25), dr = v < .35 ? 0 : ((v - .35) / .65) ** 1.8; if (v < 1) marbles.push({ x: lerp(stopX, HX - 4, sm(v / .55)), y: gy - r + 6 * sm(v / .4), r: r * (1 - .1 * dr), roll: 9 + v * 3, dir: 0, col, drop: Math.max(.001, dr * 1.25), gapY: gy + 30, shadow: 0 }); } });
    let near = -9; for (const q of F) if (t >= q - .26) near = q; const d = t - near, flickU = d < 0 ? .38 * S(d, -.22, -.03) : d < .1 ? .38 + .3 * lin(d, 0, .05) : .68 + .32 * S(d, .14, .26), n = F.filter((q) => t >= q).length;
    const down = lin(d, .1, fly) ** 2 * (1 - S(d, let0 - .02, let0 + .12)), beat = d > fly && d < fly + .1 ? 1 : 0, swat = lerp(58, 118, down), tip = [stopX + 118 + 158 * Math.cos(swat * Math.PI / 180), gy - 144 + 158 * Math.sin(swat * Math.PI / 180)];
    return flick({ t, cam: [lerp(1.62, 1.7, S(t, x.t0, x.t1)), [480, 1245], [60 + 3 * jolt(d, fly, .12), -285 + 5 * jolt(d, fly, .12)]], holes: [hole], marbles, over, boy: (q) => ({ flick: q > near - .26 ? flickU : 0, shake: .8, bag: clamp(.95 - .28 * n, .1, 1) }), head: () => ({ expr: "playFear", look: d > .02 && d < .5 ? [.8, .55] : [.55, .75], blink: 0 }),
      toy: { x: V.FLICK.heads.toy.x - 42, reach: tip, hand: "poke", ang: swat, yaw: -56, look: [-lerp(.9, .35, clamp(d / fly)), .85], jaw: .06 + .14 * beat, knees: [n % 2 ? 1 : 0, n % 2 ? 0 : 1], dark: .05 } });
  },
  "24b"(t, x) {
    const [a, b] = x.cues.lastRoll, L = b - a, u = clamp((t - a) / (L * .74)), e = 1 - (1 - u) ** 2.3, hx = 807, edge = 712, w = t - (a + L * .74), teeter = w > 0 ? 11 * Math.sin(w * 13) * Math.exp(-w * 1.6) + 12 * sm(w / .3) : 0, X = lerp(70, edge, e) + teeter, r = 62, gy = 1522, z = S(t, a, b);
    const yawAt = (q) => { const v = clamp((q - a) / (L * .74)); return clamp((lerp(70, edge, 1 - (1 - v) ** 2.3) - 560) / 13, -36, 13); };
    return floorv({ t, cam: [lerp(1.2, 1.4, z), [640, 1390], [lerp(20, -90, z), -40]], hole: [hx, gy + 4, 158, .42], marble: { x: X, y: gy - r * .94, r, gy, roll: (X - 70) / r, dir: 0, col: "red" }, toy: { yaw: yawAt(t), pitch: 17, look: [clamp((X - 560) / 260, -1, 1), .95], jaw: .05, dark: .16, reach: undefined, knees: [1, 0], twitch: lin(t, b - .4, b), head: { yawAt, glint: .15 } } });
  },
  "24c"(t, x) {
    const c = x.cues, [f0, f1] = c.fold24, hit = c.sun24, HOLE = [608, 1512, 82, .5, [540, 1065]], red = { x: 558, y: 1512 - 27, r: 27, gy: 1512, roll: 1.2, dir: 0, col: "red" };
    if (t < f0) return flick({ t, cam: [1.27, [500, 1290], [30, -60]], holes: [HOLE], marbles: [red], room: { sunLine: S(t, x.t0, hit), sunAt: [905, 1090] }, boy: () => ({ shake: .5, bag: null, rim: sunRim(.95) }), head: () => ({ expr: { from: "playFear", to: "eyesOpenSuddenly", u: lin(t, hit, hit + .12) }, look: [.8, .1], blink: 0 }), toy: { burn: lin(t, hit, hit + .12), curl: S(t, hit + .1, f0), x: V.FLICK.heads.toy.x + 10 * jolt(t, hit, .2), y: V.FLICK.heads.toy.y - 14 * lin(t, hit, hit + .05), yaw: -52, jaw: .5 * lin(t, hit, hit + .1), look: [.6, -.6], rim: sunRim(1), knees: [1, 1] } });
    if (t < f1 + .04) return jarRoom({ t, cam: [lerp(1.12, 1.24, S(t, f0, f1)), [540, 1260], [0, 0]], room: { sunLine: 1, sunAt: [560, lerp(700, 1050, S(t, f0, f1))] }, jar: { rim: sunRim(.8) }, dust: lin(t, f1 - .1, f1 + .4), fold: { u: 1 - lin(t, f0, f1), burn: 1, head: { jaw: .35 }, rim: sunRim(1), lamp: null } });
    const u = S(t, f1 + .04, x.t1), o = S(t, f1 + .12, f1 + .6);
    return flick({ t, cam: [lerp(1.7, 1.76, u), [0, 1230], [0, -160]], toy: null, holes: [HOLE], marbles: [red], room: { sunLine: 1, sunAt: [lerp(232, 172, o), 1240], rays: .7 }, jar: true, boy: () => ({ back: .5 * o, shake: .2 * (1 - o), bag: null, rim: sunRim(1) }), head: () => ({ expr: { from: "eyesOpenSuddenly", to: "breatheOut", u: o }, look: [lerp(.8, .55, o), lerp(.1, .35, o)], blink: 0 }) });
  },
  "28"(t, x) {
    const c = x.cues, [a, b] = c.roll28, stop = c.stop28, q = PR.marbleRoll({ points: [[1040, 1500, 34], [900, 1520, 40], [690, 1560, 54], [560, 1622, 74]], t, t0: x.t0 + .05, dur: stop - x.t0 - .05, bounces: 0 }), dr = c.drip28;
    const drop = t > dr - .28 && t < dr ? PR.fillP(path(PR.oval(q.x + q.r * .5, lerp(q.y + q.r * .4, q.gy, lin(t, dr - .28, dr) ** 2), 6, 9, 2, .05, 8)), E.glint, .9) : "", ring = t >= dr ? PR.lineP(path(PR.oval(q.x + q.r * .5, q.gy + 6, 14 + 60 * lin(t, dr, dr + .4), 4 + 14 * lin(t, dr, dr + .4), 5, .03, 12)), E.moonRim, 3.5, .8 * (1 - lin(t, dr, dr + .4))) : "", dark = PR.fillP("M880 -80H1300V2000H960C900 1500 1010 1200 930 800 890 500 900 200 880 -80Z", "#040814", .55);
    // still in the dark: its window of light, turning over, and the wet line behind it catch the moon first
    const inDark = clamp((q.x - 850) / 70), wink = .55 + .45 * Math.sin(q.roll * 2), glim = inDark > 0 ? PR.fillP(path(PR.oval(q.x - q.r * .3, q.y - q.r * .4, q.r * .3, q.r * .2, 3, .08, 8, -30)), E.glint, inDark * (.4 + .6 * wink)) + PR.brush([[q.x - q.r * .9, q.y - q.r * .2], [q.x - q.r * .72, q.y - q.r * .72], [q.x - q.r * .1, q.y - q.r * .98]], 5, E.moonRim, inDark * .9) + (q.trail?.length > 1 ? PR.brush(q.trail.filter((_, i, A) => i % 4 === 0 || i === A.length - 1).map((p) => [p[0], p[1] - 2]), 7, E.moonRim, inDark * .55) : "") : "";
    const lead = S(t, x.t0 + .3, stop);
    return side({ t, cam: [lerp(1.16, 1.5, lead), [lerp(540, 500, lead), lerp(1240, 1440, lead)], [lerp(0, 60, lead), lerp(0, -60, lead)]], mom: { state: 1.2 }, foot: null, cover: { from: 205, to: 316 }, marble: t > x.t0 + .05 ? { ...q, wet: 1, weed: 1, t, trail: q.trail } : null, over: dark + glim + drop + ring });
  },
  "29"(t, x) {
    const c = x.cues, r = c.red29, gl = c.glint29, mo = c.moon29, one = c.one29, see = S(t, gl - .1, gl + .05), turn = S(t, r + .12, r + .3);
    return pillow({ t, cam: [lerp(1.0, 1.06, S(t, x.t0, x.t1)), [600, 1000], [0, 0]], red: S(t, r, r + .16), silver: see, glint: t < mo ? .9 * see : lerp(.9, .75, S(t, mo, mo + .3)), dark: t < mo ? 1 : lerp(.96, .36, S(t, mo, mo + .45)), jaw: .24, coin: 1, hand: S(t, one - .28, one - .02), count: S(t, one, one + .13),
      breath: t < r + .1 ? 1 : 0, head: () => ({ yaw: 35, expr: { from: "calm", to: "holdBreath", u: turn }, look: L2([-.2, -.5], [.95, -.35], turn), blink: t < r - .1 ? "auto" : 0 }) });
  },
};
export const shotIds = ["6", "15", "17a", "17b", "18a", "18b", "19", "20", "21", "22a", "22b", "23", "24a", "24b", "24c", "28", "29"];
export function draw(shot, t, x) { const f = shotIds.includes(String(shot)) && SHOTS[shot]; if (!f) throw new Error(`toy scene c: no shot "${shot}" (have ${shotIds.join(", ")})`); return f(t, x); }
void lin; void all; void op; void g; void mix; void TK;
