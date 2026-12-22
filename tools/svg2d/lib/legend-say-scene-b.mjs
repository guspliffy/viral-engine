// La Sayona: THE SCENES, part B: shots 19-34 (SB, 22 Dec 2026). People = CAST/sayona, say-him, say-girl, say-wife, say-doll; car = legend-say-car, house = legend-say-house; FRONT + the people helpers = legend-say-scene-a.
// ============================== USAGE ==============================
//   import * as B from "./legend-say-scene-b.mjs";      B.draw(shot, t, x) -> the frame body (x = the kit of CLIP/board.mjs: it has done SY.resetIds + SY.mood and adds grade, vignette, grain)
//   Framings: st = plain numbers with defaults -> the whole frame body. Shared: t, x (teeth, bars come from it), amp, drive, headlights, cam { z, at, d, rot }, prev(q) (see scene-a's header: hair, veil, curls lag after it)
//     pedal({ u }) above({ u, headlights }) (19)      over(st) (20) her / him / girl            jaw(st) (26) her { jaw, dy ... }, him, girl { dx, dy, st, head }, doll { u, jaw, shake }, blanketU
//     jawFront(st) (27) = scene-a's front() with the doll in her teeth            dawn(st) (28) her seat empty, him + girl held, moths 0..1, wash 0..1
//     ash(st) (29) lid 0..1, hand 0..1 (away .. on the lid)            peek(st) (29 end) the girl's face over the bench edge
//     door(st) (30) open, wife { ... }, girl { x, y, phase, u }, him, ring 0..1            kitchen(st) (31)            pot(st) (32) jaw, smile            wife33(st) (33)            him34(st) (34)
//   draw(shot, t, x) = the acting of each shot, typed relative to x.t0 / x.cues / LINE. Pure functions of t: no random, no clock, no state.
// ===================================================================
import * as SY from "./legend-say-look.mjs";
import * as SP from "./legend-say-plan.mjs";
import * as SX from "./legend-say-props.mjs";
import * as SR from "./legend-say-road.mjs";
import * as SH from "./legend-say-house.mjs";
import { sayHead, sayBody } from "./folklore/cast/sayona.mjs";
import { sayGlass } from "./folklore/cast/sayona-glass.mjs";
import { himHead, himBody, blinkAt } from "./folklore/cast/say-him.mjs";
import { wifeHead, wifeBody } from "./folklore/cast/say-wife.mjs";
import { limb, path, arm, hand as handOf } from "./folklore/cast/say-hands.mjs";
import { girl, blanket } from "./folklore/cast/say-girl.mjs";
import { doll } from "./folklore/cast/say-doll.mjs";
import { front, setup, camera, herAt, himAt, girlAt, eio, mv, back as os, keys, drift, onWheel } from "./legend-say-scene-a.mjs";
const { M, E, lerp, clamp, mix } = SY, V = SP.VIEWS, S = Math.sin;
const L2 = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));
const bump = (t, at, d) => { const u = (t - at) / d; return u > 0 && u < 1 ? S(Math.PI * u) ** 2 : 0; };                       // one soft push and back
const rimIn = (side = -1, a = 0.85) => ({ side, col: E.rim, a });                                                               // the house: sunrise
export const SHOTS = [19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34];

// ================================================================= FRAMINGS: the car
const roadView = (view, st, o) => { const R = SR.road(view, st.t, o); return camera(st, R.back + R.glassTop + R.front + R.light); };
export const pedal = (st) => roadView("PEDAL", st, { u: st.u ?? 0 });
export const above = (st) => roadView("ABOVE", st, { u: st.u ?? 0, headlights: st.headlights ?? 0, wind: 0.6 });

// 20: she, four teeth, over him; the girl comes up behind the bench. My own places (the caption lies at y 1440)
const O20 = { her: { x: 768, y: 590, k: 516, yaw: -26 }, him: { x: 226, y: 848, k: 420, yaw: 66 }, girl: { x: 590, y: 1262, k: 220, yaw: 30 }, benchY: 1655 };
export function over(st = {}) {
  const X = setup("OVER", st), { R } = X, h0 = O20.her;
  const him = himAt(X, "cower", { armR: null, armL: null, ...(st.him ?? {}) }, O20.him), chin = him.h.at.chin;
  const o = st.her ?? {}, lift = o.lift ?? 0, her = herAt(X, "over", { hair: { side: 1 }, ...o, armL: lift > 0 ? { pose: "point", grip: [chin[0] + 6, chin[1] + 12], aim: -160, elbow: [860, 1330], u: lift, ...(o.armL ?? {}) } : { hide: true }, armR: { hide: true }, body: { benchY: O20.benchY } }, h0);
  const g = st.girl ? girlAt(X, { pose: "count", ...st.girl, st: { blanket: false, doll: false, benchY: O20.benchY + 6, ...(st.girl.st ?? {}) } }, O20.girl) : null;
  const s = R.out + R.back + R.glassTop + R.wrap(her.back + her.b.front + her.h.front + him.back + him.front + him.hands + her.hands + (g ? g.back + g.front : "")) + R.front + R.wrap(g ? g.hands : "") + R.light + (st.over ? st.over(R) : "");
  return camera(st, s);
}

// 26: key-I7
const J = { her: { x: 772, y: 640, k: 452, yaw: -36 }, him: { x: 160, y: 880, k: 340, yaw: 58 }, girl: { x: 330, y: 1108, k: 345, yaw: 58 } };
export function jaw(st = {}) {
  const X = setup("JAW", st), { R } = X, o = st.her ?? {}, jw = o.jaw ?? 0;
  const her = herAt(X, "jaw", { flip: true, true: 1, split: true, roll: 4, look: [-0.5, 0.5], armR: { hide: true }, ...o, body: { benchY: V.JAW.benchTop + 10 } }, J.her), hh = her.h;
  const hold = hh.at.hold, tips = [-2, -1, 0, 1, 2].map((i) => { const p = hh.at.tooth(i); return [p[0], p[1] + (0.42 * 0.5 * jw - 0.075 * eio(jw / 0.4)) * J.her.k]; });
  const him = himAt(X, "cower", { armR: null, ...(st.him ?? {}) }, J.him);
  const D0 = st.doll ?? {}, du = D0.u ?? 1, sk = D0.shake ?? [0, 0], add = (p) => [p[0] + sk[0], p[1] + sk[1]];
  const d = D0.hide ? null : doll({ pose: "jaw", k: J.girl.k, size: 1.22, neck: add(L2(D0.from ?? [250, 1480], [hold[0] - 168, hold[1] + 2], du)), hem: add(L2(D0.fromHem ?? [330, 1640], [hold[0] + 100, hold[1] + 4], du)), teeth: du > 0.98 ? tips : undefined, jaw: D0.jaw ?? 0, t: X.t, swing: D0.swing ?? 0 });
  const G = st.girl, g = G ? girlAt(X, { pose: "push", ...G, st: { ...(d ? { armL: d.at.handL, armR: d.at.handR } : {}), blanket: false, ...(G.st ?? {}) } }, J.girl) : null;
  let s = R.out + R.back + R.glassTop + R.mid + R.wrap(her.back + her.b.front) + R.front + R.wrap(her.hands + hh.front + him.back + him.front + him.hands);
  s += R.wrap((g ? g.back + g.front : "") + (d && du > 0.9 ? d.svg + hh.teeth + d.over : hh.teeth + (d ? d.svg : "")) + (g ? g.hands : ""));
  s += blanket({ mode: "heap", x: 214, y: 1752 + 120 * (1 - (st.blanketU ?? 1)), k: 372, t: X.t, u: 0.2 }).svg + R.light + (st.over ? st.over(R) : "");
  return camera(st, s);
}

// 28: first light, her seat is empty
export function dawn(st = {}) {
  const X = setup("FRONT", { amp: 0, drive: 0, headlights: 0, ...st, car: { doorOpen: 1, ...(st.car ?? {}) } }), { R } = X, hm = { x: 720, y: 868, k: 385, yaw: -22 };
  const gx = 512, gy = 1176, him = himAt(X, "hold", { armL: null, armR: { to: [612, 1452], pose: "spreadBack", aim: 200 }, ...(st.him ?? {}) }, hm);
  // his right arm goes round behind her: the arm under her, the hand over her back
  const La = limb({ from: him.b.at.shoulderL, to: [366, 1432], pose: "spreadBack", aim: 22, side: 1, bend: 1, k: hm.k, sleeve: "shirt", size: "man", owner: "him.L", holds: "girl" });
  const gd = girl("held", { t: X.t, x: gx, y: gy, k: 300, blanket: false, doll: false, rim: rimIn(-1, 0.7), ...(st.girl?.st ?? {}) }, { blink: 1, ...(st.girl?.head ?? {}) });
  const s = R.out + R.back + R.glassTop + R.mid + R.wrap(him.back + him.front + gd.back + gd.front + gd.hands + him.hands) + R.front + R.light + SX.dawnWash(st.wash ?? 1) + SX.moths({ x: 170, y: 1360, w: 250, h: 1150, u: st.moths ?? 0.3, t: X.t, n: 7, k: 74 }).svg;
  return camera(st, s);
}

// the stars of her pyjamas for an arm drawn alone (say-hands' weave)
const starCloth = (id, z = 1) => `<defs><pattern id="${id}" width="118" height="96" patternUnits="userSpaceOnUse" patternTransform="rotate(-28) scale(${z})"><path d="${[[30, 26], [88, 70]].map(([a, b]) => `M${a} ${b - 18}l5 12 13 1-10 9 3 13-11-7-11 7 3-13-10-9 13-1Z`).join("")}" fill="${M.star}"/></pattern></defs>`;
// 29: the ashtray, a small hand on the lid
export function ash(st = {}) {
  const X = setup("ASH", { amp: 0, drive: 0, ...st, car: { lid: st.lid ?? 0, ringIn: 0, ...(st.car ?? {}) } }), { R } = X, a = R.at("ash"), l = R.at("lid"), u = st.hand ?? 1, to = [lerp(820, l.x + 46, u), lerp(1980, l.y + 14, u)];
  // where the ring lay: a dark round mark in the dust
  const mk = (rx, ry, c, op) => `<ellipse cx="${a.x - 26}" cy="${a.y + 34}" rx="${rx}" ry="${ry}" fill="none" stroke="${c}" stroke-width="13" opacity="${op}"/>`, mark = (st.lid ?? 0) > 0.6 ? mk(76, 33, M.chromeL, 0.42 * mv(st.lid, 0.6, 0.35)) + mk(62, 25, E.ink, 0.95 * mv(st.lid, 0.6, 0.35)) : "";
  const sid = SY.uid("star"), stars = starCloth(sid, 1);
  const h = limb({ from: [1010, 2150], to, pose: "rest", poseTo: "pinch", u: st.pinch ?? u, aim: lerp(-120, -108, u), side: -1, bend: -1, k: 470, sleeve: "pyjama", size: "child", owner: "girl.R", touch: { id: "lid", at: to }, weave: `url(#${sid})` });
  return camera(st, R.out + R.back + R.glassTop + mark + R.mid + R.front + stars + h.arm + h.hand.svg + R.light + SX.dawnWash((st.wash ?? 1) * 0.6));
}
// 29 end: her face over the bench edge
export function peek(st = {}) {
  const X = setup("FRONT", { amp: 0, drive: 0, headlights: 0, ...st, car: { doorOpen: 1, ...(st.car ?? {}) } }), { R } = X, by = V.FRONT.frontBench.y + 12;
  const g = girlAt(X, { pose: "count", x: 560, y: 1040, k: 300, ...(st.girl ?? {}), st: { blanket: false, doll: false, benchY: by, armL: [486, by - 30], armR: [664, by - 30], ...(st.girl?.st ?? {}) } });
  return camera(st, R.out + R.back + R.glassTop + g.back + g.front + g.hands + R.mid + R.light + SX.dawnWash(st.wash ?? 1));
}

// 27: the doll in the closing jaw, seen from the front
export function jawFront(st = {}) {
  const jw = st.her?.jaw ?? 0, sh = st.shake ?? [0, 0], fall = st.fall ?? 0;
  const home = V.FRONT.heads.her, hk = home.k, mx = home.x + (st.her?.dx ?? 0) + 0.2 * hk, my = home.y + (st.her?.dy ?? 0) + (0.262 + lerp(0.3, 0.55, jw)) * hk - 0.12 * hk;
  const nk = [mx + 112 + sh[0] + fall * 60, my + 26 + sh[1] + fall * 150], hm = [mx - 74 + sh[0] + fall * 190, my + 14 + sh[1] + fall * 330];
  const d = doll({ pose: "jaw", k: 285, neck: nk, hem: hm, jaw: st.dollJaw ?? 0.7, t: st.t, teeth: fall > 0.02 ? undefined : [-0.14, -0.07, 0, 0.07, 0.13].map((q) => [mx + q * hk, my + 0.06 * hk]) });
  return front({ ...st, her: { split: true, ...st.her }, girl: { top: true, ...st.girl, st: { doll: false, armL: { px: d.at.handL, pose: "hold", el: [-0.12, 1.5] }, armR: null, ...(st.girl?.st ?? {}) } }, mouth: (h) => (fall > 0.02 ? h.teeth + d.svg + d.over : d.svg + h.teeth + d.over) });
}

// ================================================================= FRAMINGS: the house
const deepCloth = () => { M.check = mix(M.check, M.chiliD, 0.3); };
const person = (body, head, blinkSeed) => (pose, st, hd = {}) => { const b = body(pose, st), h = head({ k: st.k, t: st.t, blink: blinkAt(st.t, blinkSeed), ...hd, neckBase: b.at.neck, x: b.at.headAt.x, y: b.at.headAt.y, roll: (hd.roll ?? 0) + b.at.headAt.roll }); return { b, h, back: h.back + b.back, front: b.front + h.front, hands: b.hands }; };
const wifeAt = person(wifeBody, wifeHead, 7), manAt = person(himBody, himHead, 2);
const guest = (st, hd = {}) => { const b = sayBody("table", st), ha = b.at.headAt, h = sayHead({ t: st.t, shake: 0, blink: blinkAt(st.t, 5), expr: "kitchen", ...hd, ...ha, roll: (hd.roll ?? 0) + ha.roll, teeth: st.teeth ?? 0, hair: { side: -1, ...ha.hair }, veil: { ...ha.veil } }); return { b, h, back: h.back + b.back + b.front, front: b.hands + h.front }; };

export function door(st = {}) {
  const t = st.t, H = SH.house("DOOR", t, { bars: 5, open: st.open ?? 1 }), Vd = V.DOOR.heads, w = st.wife ?? {}, wk = Vd.wife.k;
  const W = wifeAt("hug", { x: Vd.wife.x + 20 + (w.dx ?? 0), y: Vd.wife.y - 40 + (w.dy ?? 0), k: wk, t, lean: w.lean ?? 0, armR: w.armR, armL: w.armL }, { yaw: -25, expr: "worried", rim: rimIn(1, 0.8), ...(w.head ?? {}) });
  const g = st.girl ?? {}, G = girl("run", { t, x: g.x ?? 430, y: g.y ?? 1120, k: 250, phase: g.phase ?? 0, u: g.u ?? 0, blanket: false, doll: false, rim: rimIn(1, 0.7), ...(g.st ?? {}) }, { yaw: 80, expr: "relief", ...(g.head ?? {}) });
  const m = st.him ?? {}, him = manAt("stand", { x: 128 + (m.dx ?? 0), y: 770 + (m.dy ?? 0), k: 340, t, lean: m.lean ?? 0, shrug: m.shrug ?? 0 }, { yaw: 118, expr: "calm", rim: rimIn(1, 0.9), ...(m.head ?? {}) });
  const pal = W.b.at.handL, ring = (st.ring ?? 0) > 0 && pal ? SX.ring({ x: pal[0], y: pal[1] - 12, w: 66, ang: -8, tilt: 0.5, glint: st.glint ?? 0.4 }).svg : "";
  return camera(st, H.back + H.mid + W.back + G.b.far + W.front + ring + G.back + G.front + G.hands + W.hands + him.back + him.front + him.hands + H.front + H.light);
}
export function kitchen(st = {}) {
  deepCloth(); const t = st.t, H = SH.house("KITCHEN", t, { bars: st.bars ?? 5 }), Vk = V.KITCHEN.heads, her = guest({ ...Vk.her, t, tableY: 1000, lean: st.her?.lean ?? 0 }, { yaw: -8, look: [-0.3, 0.3], ...(st.her?.head ?? {}) });
  const refl = sayGlass("pot", { outline: H.glass.pts, head: { ...H.at("skull"), k: 168 }, expr: "kitchen", t, shake: 0, teeth: 0, look: [-0.3, 0.2] }).svg + H.glass.over;
  const q = st.walk ?? 1, off = -210 * (1 - q), bob = 9 * Math.abs(S(q * Math.PI * 2)) * (1 - q), hx = [212 + off * 0.9, 1716 - bob];
  const him = manAt("back", { x: 10 + off, y: 300 - bob, k: 400, t, armR: { to: hx } }, { yaw: 104, expr: "calm", rim: rimIn(1, 0.7), ...(st.him ?? {}) });
  const g = girl("stand9", { t, x: 520 + off * 0.85, y: 1520 + bob * 0.8, k: 330, armL: hx, rim: rimIn(-1, 0.7), ...(st.girl?.st ?? {}) }, { yaw: -122, expr: "ask", look: [-0.4, -0.6], ...(st.girl?.head ?? {}) });
  const d = doll({ x: 440, y: 1096, k: 340, pose: "sit", holes: true, t, rot: 2 });
  return camera(st, H.back + H.mid + her.back + H.table + refl + her.front + d.svg + him.back + him.front + g.back + g.front + him.hands + g.hands + H.front + H.light);
}
export function pot(st = {}) {
  deepCloth(); const H = SH.house("POT", st.t, {}), k = H.at("skull");
  return camera(st, H.back + H.mid + H.table + sayGlass("pot", { outline: H.glass.pts, head: { x: k.x, y: k.y - 70, k: 520, yaw: st.yaw ?? 0, roll: st.roll ?? 0 }, expr: { from: "calm", to: "charmed", u: st.smile ?? 0 }, jaw: st.jaw ?? 0, teeth: 0, look: st.look ?? [0, 0.1], t: st.t, shake: 0 }).svg + H.glass.over + H.front + H.light);
}
export function wife33(st = {}) {
  deepCloth(); const t = st.t, H = SH.house("WIFE", t, { turn: 0 }), w = st.wife ?? {}, to = w.ring ?? [452, 1262];
  const W = wifeAt("sitRing", { x: 640, y: 820, k: 470, t, lean: w.lean ?? 0, armL: { to } }, { yaw: -20, expr: "asking", rim: rimIn(-1, 0.85), ...(w.head ?? {}) }), gp = W.b.at.handL, ring = SX.ring({ x: gp[0], y: gp[1] - 34, w: 96, ang: w.ringAng ?? 0, tilt: w.tilt ?? 0.8, glint: w.glint ?? 0.3 });
  const him = manAt("back", { x: -70, y: 1010, k: 640, t, armR: null, armL: null, lean: st.him?.lean ?? 0 }, { yaw: 158, expr: "calm", rim: rimIn(1, 0.6), ...(st.him?.head ?? {}) });
  return camera(st, H.back + H.mid + W.back + W.front + H.table + ring.svg + W.hands + him.back + him.front + H.front + H.light);
}
export function him34(st = {}) {
  deepCloth(); const t = st.t, H = SH.house("WIFE", t, { turn: 1, bars: st.bars ?? 5 });
  const her = guest({ x: 962, y: 800, k: 214, t, teeth: st.tooth ?? 0, tableY: 1176, lean: st.her?.lean ?? 0, flip: true }, { yaw: -25, look: [-0.8, 0.1], ...(st.her?.head ?? {}) });
  const m = st.him ?? {}, him = manAt("sit34", { x: 590 + (m.dx ?? 0), y: 850 + (m.dy ?? 0), k: 480, t, lean: m.lean ?? 0, shrug: m.shrug ?? 0, breath: m.breath }, { yaw: -15, expr: "blank", rim: rimIn(-1, 0.95), ...(m.head ?? {}) });
  const g = girl("stand9", { t, turn: "front", x: 176, y: 1330, k: 318, rim: rimIn(-1, 0.8), ...(st.girl?.st ?? {}) }, { yaw: 40, expr: "no", ...(st.girl?.head ?? {}) });
  return camera(st, H.back + H.mid + her.back + H.table + her.front + him.back + him.front + him.hands + g.back + g.front + g.hands + H.front + H.light);
}

// ================================================================= THE ACTING
// from 20 on the car is off the road: behind it only the pale track it cut (FRONT), ahead untouched grass (OVER, JAW)
const st0 = (t, x, o) => ({ t, x, ...o, car: { track: x.shot === 20 || x.shot === 26 ? 0.04 : 0.62, ...(o.car ?? {}) } });
const ACT = {
  19(t, x) {
    const q = t - x.t0, cut = 0.7;
    if (q < cut) return pedal({ t, u: keys(q, [[0, 0], [0.12, 0.22], [0.2, 0.3], [0.7, 1]]), cam: { z: 1.04 + 0.05 * q, at: [540, 900], d: [4 * S(q * 34) * Math.exp(-q * 6), 0] } });
    const u = (q - cut) / (x.t1 - x.t0 - cut); return above({ t, u: 0.06 + 0.94 * (0.35 * u + 0.65 * eio(u)), headlights: 1 - mv(q, cut + 0.12, 0.13), cam: { z: 1.12 + 0.04 * u, at: [540, 900], rot: lerp(-2, 2, u) } });
  },
  20(t, x) {
    const q = t - x.t0, L = x.LINE.L14, lift = mv(q, 0.08, 0.42), nod = [0.25, 0.55, 0.85, 1.12].reduce((s, a) => s + bump(q, a, 0.24), 0), up = os(q, -0.06, 0.34, 0.07);
    return over(st0(t, x, { amp: 1.4, drive: 0.6, headlights: 0, prev: (p) => ({ girl: { dy: 250 * (1 - os(p - x.t0, -0.06, 0.34, 0.07)) } }), cam: { z: 1.02 + 0.035 * x.u, at: [560, 800] },
      her: { lift, dx: -14 * mv(q, 0.1, 1.6), roll: 4 + 3 * mv(q, 0.3, 1.4) + drift(t, 1), yaw: -26, pitch: 4, expr: "hungry", look: [-0.7, 0.35], blink: 0 },
      him: { pitch: lerp(4, -12, lift), yaw: 84, expr: "fear", look: [lerp(0.8, 0.95, lift), lerp(-0.2, -0.7, lift)], dx: 1.5 * S(t * 41), blink: 0 },
      girl: { dy: 250 * (1 - up), head: { yaw: 44, pitch: -6 + 5 * nod, expr: { from: "wide", to: "shout", u: mv(t, L.at - 0.15, 0.2) }, look: [0.75, -0.5 + 0.25 * nod], talk: x.talk("L14", t) } } }));
  },
  21(t, x) {
    const L = x.LINE.L15, up = x.cues.true1, hope = mv(t, up + 0.1, 0.3);
    return front(st0(t, x, { drive: 0.6, headlights: 0, cam: { z: 1.4 + 0.05 * x.u, at: [620, 860], d: [-62, 150] },
      her: { dx: 38, lean: 0.35, yaw: 38, roll: 3 + drift(t, 0.8), expr: { from: "hungry", to: { name: "listening", brow: -0.036, lid: 1.05 }, u: mv(t, up, 0.35) }, look: [0.9, 0.05] },
      him: { dx: -8 * mv(t, L.at - 0.1, 0.2), lean: -0.25 * mv(t, L.at - 0.1, 0.18), yaw: -40, roll: -2 + 2 * hope, expr: { from: "fear", to: "startled", u: hope }, look: [-0.9, lerp(0, 0.18, hope)], talk: x.talk("L15", t), sweat: 0.7, blink: 0 },
      girl: { head: { yaw: lerp(20, -28, mv(t, up - 0.05, 0.25)), expr: { from: "uneasy", to: "hope", u: mv(t, up + 0.15, 0.3) }, look: [lerp(0.7, -0.8, mv(t, up - 0.14, 0.12)), 0.05] } } }));
  },
  22(t, x) {
    const L = x.LINE.L16, q = t - x.t0, r = mv(q, 0.2, 0.42), ck = x.cues.true2, stop = ck + 0.24, jl = bump(t, stop, 0.34) - 0.45 * bump(t, stop + 0.28, 0.36), mine = mv(t, L.voEnd - 0.12, 0.35), near = mv(t, x.cues.L16?.[0] ?? L.at + 1.0, 0.7) - 0.55 * mv(t, ck + 0.1, 0.4), hand = [572, 1322], rest = onWheel(-46);
    return front(st0(t, x, { drive: [[x.t0 - 4, 0.5], [stop - 0.5, 0.45], [stop, 0]], amp: 1 - mv(t, stop - 0.05, 0.12), headlights: 0, cam: { z: 1.2 + 0.03 * x.u, at: [690, 900], d: [-22, 90 + 10 * jl] },
      her: { dx: -112 + 52 * near, lean: 0.05 + 0.32 * near + 0.2 * jl, yaw: 34, roll: 9 * near, expr: { from: "listening", to: "cold", u: near }, look: [0.8, 0.12] },
      him: { dx: 26, lean: -0.3 * r - 0.25 * jl, yaw: lerp(-28, -46, mv(q, 0.12, 0.35)), pitch: 7 * r, roll: -3 * r, expr: { from: "startled", to: "love", u: mv(t, L.at + 0.5, 0.6) }, look: [-0.85, lerp(0, 0.35, r)], talk: x.talk("L16", t), armL: { to: L2(rest, hand, r), pose: "wheel", poseTo: "fist", u: r, aim: lerp(-52, -160, r), elbow: [lerp(640, 690, r), lerp(1455, 1430, r)], handScale: 0.85 } },
      extra: (R, P) => { const u = mv(q, 0.3, 0.42), sid = SY.uid("star"), f = [622 + 10 * jl, 1150], w = L2([600, 1246], [hand[0] + 6, hand[1] - 58], u), a = arm({ from: f, to: w, elbow: [lerp(f[0], w[0], 0.42) + 10, lerp(f[1], w[1], 0.42)], k: 270, sleeve: "pyjama", size: "child", w: 0.9, owner: "girl.L", weave: `url(#${sid})` }), hd = { svg: a.svg + handOf("rest", { x: a.wrist[0], y: a.wrist[1], k: 270, size: "child", side: -1, aim: 104, fdir: a.dir, stub: a.stub, owner: "girl.L", touch: { id: "him.L", at: hand } }).svg }; return R.wrap(starCloth(sid, 0.56) + a.svg + (u < 0.9 ? hd.svg : "") + P.him.hands); },
      girl: { dx: 14 + 10 * jl, dy: -34, st: { armL: null }, head: { yaw: 30, roll: -8, expr: mine > 0 ? { from: "hope", to: "relief", u: mine } : { from: "uneasy", to: "hope", u: r }, look: [0.8, -0.35] } } }));
  },
  23(t, x) {
    const L = x.LINE.L17, a1 = L.at - 0.8, a2 = L.at - 0.4, tap = bump(t, a1 - 0.12, 0.24) + bump(t, a2 - 0.12, 0.24), sp = (at) => (t > at ? 0.5 * Math.exp(-(t - at) * 1.1) : 0), mist = sp(a1) + sp(a2), turn = mv(t, L.at + 0.05, 0.6);
    return front(st0(t, x, { drive: 0, amp: 0, headlights: 0, glass: null, cam: { z: 1.7 + 0.05 * x.u, at: [300, 860], d: [236, 130] },
      her: { flip: true, dx: -88 - 8 * tap, dy: -104, yaw: -36, pitch: 3, roll: 7 + 2.6 * tap + drift(t, 0.7), expr: "sad", look: [-0.8, lerp(0.1, -0.15, turn)], talk: x.talk("L17", t), shake: 0, armL: { hide: true } },
      him: { dx: 60, yaw: -35, expr: "shame", look: [-0.6, 0.3] }, girl: { dx: 66, head: { yaw: -20, expr: "calm", look: [-0.7, 0] } },
      mid: () => (mist > 0.02 ? `<path d="${path([[62, 1000], [86, 968], [128, 962], [158, 992], [146, 1030], [96, 1036]])}" fill="${M.moonDisc}" opacity="${(0.4 * Math.min(1, mist)).toFixed(3)}"/>` : "") }));
  },
  24(t, x) {
    const L = x.LINE.L18, q = t - x.t0, tn = mv(q, 0.02, 0.45), pt = mv(t, x.word("L18", 1) - 0.12, 0.35), lk = t - (x.word("L18", 2) ?? L.at + 0.8), hd = mv(lk, 0.1, 0.35);
    return front(st0(t, x, { drive: 0, amp: 0, headlights: 0, cam: { z: 1.08 + 0.035 * x.u, at: [600, 900], d: [-20, 60] }, prev: (p) => ({ her: { yaw: lerp(-8, 32, mv(p - x.t0, 0.02, 0.45)), lean: 0.2 } }),
      her: { yaw: lerp(-8, 32, tn), roll: 4 * tn + drift(t, 0.9), lean: 0.2 + 0.12 * pt, expr: "sweet", blink: 0, look: [lerp(0.2, 0.9, mv(q, 0, 0.16)), 0.05], talk: x.talk("L18", t), armR: { pose: "point", grip: [600, 1196], aim: -14, u: pt }, hair: { side: -1 } },
      him: { yaw: lerp(-26, -44, hd), pitch: 6 * hd, roll: -3 * hd, expr: { from: "blank", to: "shame", u: mv(lk, 0.25, 0.6) }, look: [-0.8, lerp(0, 0.3, mv(lk, 0, 0.12))] },
      girl: { head: { yaw: lerp(-10, 30, mv(lk, 0.2, 0.35)), roll: -8, expr: { from: "uneasy", to: "hope", u: mv(lk, 0.35, 0.6) }, look: [lerp(-0.6, 0.85, mv(lk, 0.05, 0.14)), -0.25] } } }));
  },
  25(t, x) {
    const C = x.cues.L19, near = (p) => C.reduce((s, c) => s + os(p, c + 0.02, 0.26, 0.1), 0), n = near(t), w = (i) => x.word("L19", i), a2 = mv(t, w(4) - 0.3, 0.28), a3 = mv(t, w(6) - 0.28, 0.25), shut = mv(t, w(6) - 0.1, 0.14);
    return front(st0(t, x, { drive: 0, amp: 0, headlights: 0, cam: t > C[2] - 0.37 ? { z: 2.5 + 0.25 * (t - C[2] + 0.37), at: [470, 1010], d: [90, 60] } : { z: 1.2 + 0.1 * eio(x.u), at: [606, 890], d: [0, 120] }, prev: (p) => ({ her: { dx: 20 + 25 * near(p) } }),
      her: { dx: 20 + 25 * n, dy: -6 * n, lean: 0.12 * n, yaw: 32, pitch: 1.5 * n, roll: 2 * n + drift(t, 0.6), expr: { from: "sweet", to: "hungry", u: n / 2.4 }, look: [0.9, 0.02], blink: 0 },
      him: { yaw: lerp(lerp(-42, 12, a2), -8, a3), pitch: lerp(5, 9, a3), roll: lerp(-3, 2, a2), expr: { from: a3 > 0 ? "lie" : "shame", to: a3 > 0 ? "broken" : "lie", u: a3 > 0 ? a3 : a2 }, look: [lerp(lerp(-0.8, 0.8, mv(t, w(4) - 0.38, 0.14)), 0, a3), lerp(0.3, 0, a2)], blink: shut, talk: x.talk("L19", t), sweat: 0.9 },
      girl: { head: { yaw: 16 + 13 * S((t - x.t0) * 6.283 * 0.75) * mv(t, w(3), 0.4), expr: { from: "hope", to: "no", u: mv(t, w(3) + 0.1, 0.35) }, look: [0.75, -0.2] } } }));
  },
  26(t, x) {
    const q = t - x.t0, L = x.LINE.L20, open = os(q, 0, 0.36, 0.05), hit = 0.85, bite = mv(q, 0.67, 0.18), saw = q > hit ? S((q - hit) * 6.283 * 2.6) * mv(q, 1.05, 0.3) : 0, jw = lerp(0.02, 0.74, open) - 0.2 * bite + 0.028 * saw + (q < 0.85 ? 0.012 * S(q * 90) * open : 0);
    const bn = q > hit ? 12 * Math.exp(-(q - hit) * 7) * S((q - hit) * 26) : 0, u = eio((q - 0.37) / (hit - 0.37)), gy = (p) => 520 * (1 - os(p - x.t0, 0.31, 0.46, 0.05)), tn = mv(t, L.at - 0.3, 0.28), eye = mv(t, L.at - 0.4, 0.12), on = q > hit ? 1 : 0, sh = [on * (3 * saw + 2 * S(t * 47)), on * (2.4 * S(t * 39) + bn)], hY = (p) => -86 * os(p - x.t0, 0, 0.36, 0.05), pl = mv(t, L.at + 0.2, 0.3);
    return jaw(st0(t, x, { drive: 0, amp: 0, headlights: 0, cam: { z: 1 + 0.05 * eio(x.u), at: [560, 820], d: [sh[0] * 0.5, bn * 0.6] }, prev: (p) => ({ her: { dy: hY(p) }, girl: { dy: gy(p), head: { yaw: lerp(58, -34, mv(p, L.at - 0.3, 0.28)) } } }),
      her: { jaw: jw, dy: hY(t) + bn * 0.5, dx: -6 * saw, roll: 4 + 1.6 * saw, look: [-0.6, 0.55], veil: { wings: mv(q, 0.02, 0.5) } },
      him: { expr: { from: "fear", to: "shame", u: mv(t, L.at + 0.5, 0.5) }, yaw: lerp(58, 74, pl), pitch: lerp(-12, 6, pl), look: [0.8, lerp(-0.8, 0.5, mv(t, L.at + 0.1, 0.12))], blink: 0 },
      doll: { u, jaw: 0.72 * clamp((q - hit) / 2.7), shake: sh, swing: 8 * S(t * 9) * on },
      girl: { dy: gy(t), dx: 2 * S(t * 33) * on, head: { yaw: lerp(58, -34, tn), roll: lerp(-16, 7, tn), pitch: lerp(-4, 2, tn), expr: { from: "brave", to: "shout", u: tn }, look: [lerp(0.6, -0.9, eye), lerp(-0.4, -0.3, eye)], talk: x.talk("L20", t), blink: 0 } },
      over: () => SX.mothSpots(t, { a: 0.42, n: 9 }) }));
  },
  27(t, x) {
    const C = x.cues.L21, s1 = mv(t, C[0] + 0.05, 0.4), s2 = mv(t, C[1] + 0.05, 0.4), s3 = mv(t, C[2] - 0.05, 0.24), jw = 0.42 - 0.17 * s1 - 0.15 * s2 - 0.1 * s3, tr = 1 - mv(t, C[2] + 0.12, 0.3), fall = mv(t, C[2] + 0.02, 0.4), sw = S(t * 6.283 * 1.7) * (1 - 0.45 * s1 - 0.45 * s2) * (1 - s3), sh = [3.5 * sw, 2.5 * S(t * 23) * (1 - s2)], w = (i) => x.word("L21", i);
    return jawFront(st0(t, x, { drive: 0, amp: 0, headlights: 0, shake: sh, fall, dollJaw: 0.72, cam: t > w(6) - 0.08 && t < C[2] - 0.02 ? { z: 1.95 + 0.06 * (t - w(6)), at: [770, 900], d: [-190, 110] } : { z: 1.34 - 0.14 * eio(x.u), at: [590, 900], d: [0, 100] },
      her: { true: tr, jaw: jw, yaw: 30, dx: -10 - 26 * s3 + 2 * sw, roll: 1.5 * sw + 3 * s3, lean: 0.1, expr: { from: "calm", to: { name: "sad", brow: -0.02, lid: 1 }, u: s3 }, look: [0.85, 0.05], blink: 0 },
      him: { yaw: -42, pitch: 5 + 4 * bump(t, w(3) - 0.5, 0.9), roll: -4 + drift(t, 1), lean: -0.3, expr: { from: "shame", to: "broken", u: mv(t, w(3), 0.8) }, look: [-0.8, lerp(0.3, 0.12, mv(t, w(8), 0.4))], talk: x.talk("L21", t), tear: clamp((t - C[1]) / 2.4), blink: Math.max(blinkAt(t, 2), bump(t, w(3) - 0.35, 0.5)) },
      girl: { dx: 6, dy: -8, head: { yaw: lerp(-26, 28, mv(t, C[0] - 0.1, 0.35)), roll: -6, expr: { from: "brave", to: "tearful", u: mv(t, C[0], 0.6) }, look: [lerp(-0.7, 0.85, mv(t, C[0] - 0.2, 0.14)), -0.2], tear: clamp((t - C[1]) / 3) } } }));
  },
  28(t, x) {
    const u = x.u; return dawn(st0(t, x, { bars: 5, cam: { z: 1.12 + 0.05 * u, at: [520, 960], d: [lerp(-8, 14, u), 40] }, moths: 0.06 + 0.72 * u, wash: lerp(0.55, 1, eio(u)),
      him: { yaw: -26, pitch: 13, roll: -9 + drift(t, 0.8), expr: "love", blink: 1, look: [0, 0.8], breath: 0.5 - 0.5 * Math.cos(t * 1.6) }, girl: { head: { expr: "relief", blink: 1, yaw: 34 } } }));
  },
  29(t, x) {
    const q = t - x.t0, cut = 1.35, L = x.LINE.L23;
    if (q < cut) return ash(st0(t, x, { hand: mv(q, -0.25, 0.55), pinch: mv(q, 0.05, 0.25), lid: os(q, 0.36, 0.34, 0.03), wash: 1, cam: { z: 1.12 + 0.1 * eio(q / cut), at: [540, 1130], d: [0, -40] } }));
    const p = q - cut, lk = mv(p, 0.12, 0.14), hd = mv(p, 0.2, 0.3); return peek(st0(t, x, { cam: { z: 2.0 + 0.08 * p, at: [566, 1060], d: [-26, 30] }, prev: (z) => ({ girl: { head: { yaw: lerp(14, 34, mv(z - x.t0 - cut, 0.2, 0.3)) } } }),
      girl: { head: { yaw: lerp(14, 34, hd), pitch: lerp(12, -10, hd), roll: -3 + 5 * hd, expr: { from: "calm", to: "ask", u: hd }, look: [lerp(0, 0.7, lk), lerp(0.7, -0.6, lk)], talk: x.talk("L23", t) } } }));
  },
  30(t, x) {
    const q = t - x.t0, L = x.LINE.L24, open = q < 0.17 ? 0.62 + 0.44 * eio(q / 0.17) : 1 + 0.06 * Math.exp(-(q - 0.17) * 12), hug = mv(q, 0.36, 0.45), run = clamp((q + 0.1) / 0.72), rg = mv(t, L.at - 0.25, 0.4), push = mv(t, L.at + 0.1, 1.1), stiff = mv(t, L.at + 0.62, 0.16);
    const wy = V.DOOR.heads.wife.y - 40, wx = V.DOOR.heads.wife.x + 20, k = 300, palm = L2([wx - 0.62 * k, wy + 1.95 * k], [wx - 1.06 * k, wy + 0.74 * k], rg);
    return door({ t, x, open, ring: rg > 0.35 ? 1 : 0, glint: 0.4 + 0.6 * bump(t, L.at + 0.25, 0.7), cam: { z: 1.02 + 0.3 * push, at: [430, 1080], d: [lerp(0, 40, push), lerp(0, -40, push)] },
      wife: { dx: lerp(70, 0, mv(q, 0.05, 0.3)), dy: lerp(-20, 0, hug), lean: lerp(0.4, -0.3, hug) + 0.12 * rg, armL: { to: palm, behind: true, elbow: L2([wx - 0.62 * k + lerp(70, 0, mv(q, 0.05, 0.3)), wy + 1.42 * k], [wx - 0.72 * k, wy + 1.24 * k], rg) }, armR: { to: L2([wx - 0.1 * k, wy + 1.95 * k], [440, 1440], hug), pose: "rest", aim: 172 }, head: { yaw: lerp(-12, -30, mv(q, 0.1, 0.25)), pitch: lerp(0, 14, hug) - 14 * rg, expr: rg > 0 ? { from: "joy", to: "relief", u: rg } : { from: "worried", to: "joy", u: hug }, look: [-0.7, lerp(lerp(0.1, 0.8, hug), 0, rg)], talk: x.talk("L24", t) } },
      girl: { x: lerp(210, 498, eio(run)), y: 1185, phase: run * 2.6, u: mv(q, 0.42, 0.36), st: { farUnder: true, hugL: [782, 1395], hugR: [690, 1310], hugLen: 0.86 } },
      him: { lean: -0.12 * stiff, shrug: 0.75 * stiff, dy: -8 * stiff, head: { yaw: lerp(112, 104, stiff), expr: { from: "calm", to: "startled", u: stiff } } } });
  },
  31(t, x) {
    const q = t - x.t0; return kitchen({ t, bars: x.bars, walk: eio((q + 0.25) / 0.65), cam: { z: 1.02 + 0.13 * eio((q - 0.4) / 2.6), at: [600, 560] }, her: { lean: 0.1 * mv(q, 0.7, 0.8), head: { yaw: lerp(-3, -10, mv(q, 0.3, 0.5)), roll: -4 - 3 * mv(q, 0.6, 0.9), expr: { from: "calm", to: "kitchen", u: mv(q, 0.5, 0.5) }, look: [-0.5, lerp(0.05, 0.3, mv(q, 0.9, 0.3))] } } });
  },
  32(t, x) { const q = t - x.t0, e = x.t1 - x.t0; return pot({ t, smile: mv(q, 0.25, 0.4), jaw: 0.075 * mv(q, e - 0.55, 0.3), roll: drift(t, 1.4), yaw: -8 + 8 * mv(q, 0.1, 0.4), look: [0, 0.12], cam: { z: 1.02 + 0.08 * x.u, at: [540, 960] } }); },
  33(t, x) {
    const q = t - x.t0, w = x.word("L25", 1), up = mv(t, w - 0.32, 0.14), hd = mv(t, w - 0.24, 0.32);
    return wife33({ t, x, cam: { z: 1.02 + 0.06 * x.u, at: [620, 900] }, him: { lean: 0.05 * drift(t, 1) },
      wife: { lean: -0.12 * hd, ring: [452 + 6 * S(t * 2.1), 1262 - 14 * mv(q, 0, 0.6) + 5 * S(t * 3)], ringAng: 14 * S(q * 3.4), tilt: 0.55 + 0.4 * Math.cos(q * 3.4), glint: 0.3 + 0.7 * bump(q, 0.35, 0.6), head: { yaw: lerp(-32, -20, hd), pitch: lerp(12, 0, hd), roll: 4 * hd, expr: { from: "tired", to: "asking", u: hd }, look: [lerp(-0.5, -0.65, up), lerp(0.85, 0.05, up)], talk: x.talk("L25", t) } } });
  },
  34(t, x) {
    const q = t - x.t0, a = x.LINE.L26.at, g1 = mv(q, 0.2, 0.13), g2 = mv(q, 0.98, 0.13), g3 = mv(q, 1.42, 0.12), h1 = mv(q, 0.3, 0.32), h2 = mv(q, 1.06, 0.3), h3 = mv(q, 1.5, 0.26), sm = mv(t, a - 0.34, 0.4), br = bump(q, 1.35, 0.7), way = (U) => (...v) => v.slice(1).reduce((s, w, i) => lerp(s, w, U[i]), v[0]), lk = way([g1, g2, g3, mv(t, a - 0.26, 0.12)]), hd = way([h1, h2, h3, mv(t, a - 0.2, 0.26)]);
    return him34({ t, x, tooth: clamp((t - x.cues.tooth34) / 0.2), bars: x.bars, cam: { z: 1.02 + 0.09 * eio(q / 2.7), at: [590, 860] },
      him: { shrug: 0.3 * br, dy: -8 * br, breath: 0.5 + 0.5 * br, head: { yaw: hd(-4, -32, -3, 20, -6), pitch: hd(0, 9, 0, 3, -2), roll: hd(0, -4, 1, 2, -4), look: [lk(0, -0.8, 0.02, 0.85, 0.02), lk(0, 0.65, 0, 0.2, 0)], expr: sm > 0 ? { from: "blank", to: "charm", u: sm } : { from: "blank", to: "shame", u: h1 * (1 - h2) }, talk: x.talk("L26", t), blink: bump(q, 1.36, 0.2) } },
      her: { lean: 0.75 * mv(q, 1.0, 1.0), head: { expr: { from: "kitchen", to: "hungry", u: mv(q, 1.5, 0.6) } } },
      girl: { head: { yaw: 40 + 13 * S((q - 0.1) * 6.283 * 1.5) * mv(q, 0.1, 0.25), look: [0.75, -0.5] } } });
  },
};
// In the black mood the living keep some of their own colours (key-I7: yellow, teal, red against blue): a = how much of the amber night comes back into them. She stays cold.
const LIVING = ["skin", "skinS", "skinL", "paj", "pajD", "star", "dollSkin", "dollSkinD", "dollG", "dollGD", "wool", "woolD", "blanA", "blanB", "blanC", "shirt", "shirtD", "shirtL", "stuff"];
function pop(x, a) { const dark = x.mood === "black" ? (x.moodB === "black" ? 1 : 1 - x.moodU) : x.moodB === "black" ? x.moodU : 0; if (dark * a < 0.01) return; SY.mood("amber"); const am = Object.fromEntries(LIVING.map((k) => [k, M[k]])); SY.mood(x.mood, x.moodB, x.moodU); for (const k of LIVING) M[k] = mix(M[k], am[k], a * dark); }
export function draw(shot, t, x) { const f = ACT[shot]; pop(x, 0.55); if (!f) throw new Error(`scene-b: no shot ${shot} (have ${SHOTS.join(", ")})`); return f(t, x); }
