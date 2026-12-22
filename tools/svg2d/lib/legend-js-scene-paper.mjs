// Jiangshi scenes SA, shots 1-10: THE PAPER. Contract: CLIP/briefs/S0-scenes.md. SA (Opus 5.6), 22 Dec 2026.
// ============================== USAGE ==============================
//   import * as SA from "./legend-js-scene-paper.mjs";
//   SA.HAS, SA.draw(shot, t, x) -> svg body          SA.cloudsOf(shot, t, x) -> ["girl", "walker", "mom"]: who has a visible cloud now (Dad never)
//   Shared cameras (plain state in, no clock but t; JS.mood() first):
//   SA.POST({ t, z (push 1..1.06), hall: { door, candle, .. }, dadPose: "hang" | "snap", dad: { any dad() option }, girl: { any girlBody() option }, girlHead: { any girlHead() option }, behind (svg before his far arm), before (svg after the girl), air (svg, breath) })
//        -> { svg, dad (his at), girl (her body at), head (her head at), gap (px: her crown under his lowest point) }        shot 31: dad: { state: "empty", .. }, hall: { door: 0, candle: .06, night: .7 }
//   SA.TWO({ t, z, c (push centre), hall, dad, girl: { bow, .. }, girlHead, before, air }) -> the same       (4B, 5)
//   SA.person(who "girl" | "mom" | "walker", pose, bodyState, headState) -> { back, front (whole body and head), hands, svg, b (body.at), h (head.at) }
import * as JS from "./legend-js-look.mjs";
import * as JP from "./legend-js-plan.mjs";
import * as JH from "./legend-js-hall.mjs";
import * as JX from "./legend-js-props.mjs";
import * as BR from "./folklore/cast/js-breath.mjs";
import { girlHead, momHead, walkerHead, blinkAt } from "./folklore/cast/js-heads.mjs";
import { girlBody, momBody, walkerBody } from "./folklore/cast/js-bodies.mjs";
import { dad, jerk, liftHand } from "./folklore/cast/js-dad.mjs";
import { limb } from "./folklore/cast/js-hands.mjs";
const { clamp, lerp, E, M } = JS, TAU = Math.PI * 2;
export const HAS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

// ---------------------------------------------------------------- tools
const sm = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); };
const out = (a, b, v) => 1 - (1 - clamp((v - a) / (b - a))) ** 3;          // fast start, soft end
const over = (a, b, v, k = 1.4) => { const u = clamp((v - a) / (b - a)) - 1; return v <= a ? 0 : 1 + (k + 1) * u ** 3 + k * u * u; };   // one small overshoot
const l2 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
const shake = (t, a, f = 9) => [a * Math.sin(t * TAU * f) * .7 + a * .4 * Math.sin(t * TAU * f * 1.71 + 1), a * .6 * Math.sin(t * TAU * f * 1.31 + 2)];
const HEADS = { girl: girlHead, mom: momHead, walker: walkerHead }, BODIES = { girl: girlBody, mom: momBody, walker: walkerBody };
const V = (view, who) => { const [x, y, k] = JP.VIEWS[view].people[who]; return { head: [x, y], k }; };
export function person(who, pose, st, ho = {}) {
  const b = BODIES[who](pose, st), a = b.at.headAt, { dx = 0, dy = 0, ...h0 } = ho;
  const h = HEADS[who]({ blink: blinkAt(st.t, st.seed ?? 2), ...a, t: st.t, seed: st.seed ?? 2, light: st.light, ...h0, x: a.x + dx, y: a.y + dy });
  const front = h.back + b.back + b.front + h.front;
  return { front, hands: b.handsUnder + b.hands, svg: front + b.handsUnder + b.hands, b: b.at, h: h.at };
}
let AIR = [];   // the clouds of the frame being drawn: filled by air(), read by cloudsOf()
const air = (who, o) => { const p = BR.puffs(o); if (p.some((q) => q.u > .02 && q.u < .9)) AIR.push(who); return BR.breathing(o); };
const cloud1 = (who, o) => { if (o.u > .02 && o.u < .9) AIR.push(who); return BR.cloud(o); };
const wrap = (z, c, s, dx = 0, dy = 0) => `<g transform="${JP.push(z, c, dx, dy)}">${s}</g>`;
const lowest = (d, off) => Math.max(d.at.chin[1], ...(off ? [] : [d.at.paper?.bottom?.[1] ?? 0]));

// ---------------------------------------------------------------- shared cameras
export const POSTDAD = { head: [486, 660], k: 424, neckTo: [470, 612], near: { wrist: [250, 836] }, far: { wrist: [168, 1024] } }, POSTGIRL = { head: [306, 1268], k: 286 };   // her a little lower than the plan: room for two beams under his chin
export function POST(s) {
  const R = JH.hall("POST", s.t, s.hall ?? { door: 1 }), d = dad(s.dadPose ?? "hang", { ...POSTDAD, t: s.t, ...s.dad });
  const g = person("girl", "bust", { ...POSTGIRL, t: s.t, light: 1, ...s.girl }, { yaw: 30, pitch: -9, roll: -4, ...s.girlHead });
  return { svg: wrap(s.z ?? 1, s.c ?? [400, 900], R.back + (s.behind?.(R) ?? "") + d.back + R.mid + d.front + R.light + g.svg + (s.before?.(d, g, R) ?? "") + R.front + (s.air?.(d, g, R) ?? "")), dad: d.at, girl: g.b, head: g.h, gap: g.h.crown[1] - lowest(d) };
}
export function TWO(s) {
  const R = JH.hall("TWO", s.t, { door: 1, ...s.hall }), DV = V("TWO", "dad"), GV = V("TWO", "girl");
  const d = dad("plank", { ...DV, t: s.t, yaw: -14, pitch: 6, ...s.dad }), g = person("girl", "standUp", { ...GV, t: s.t, light: -1, ...s.girl }, s.girlHead);
  const sh = R.shadowUnder(DV.head[0], d.at.feet[1], DV.k * 1.5, {}) + R.shadowUnder(g.b.feet?.[0]?.[0] ?? GV.head[0] - 10, GV.head[1] + GV.k * 5.1, GV.k * 1.2, {});
  return { svg: wrap(s.z ?? 1, s.c ?? [480, 800], R.back + R.mid + R.light + sh + d.front + (s.between?.(d, g, R) ?? "") + g.svg + (s.before?.(d, g, R) ?? "") + R.front + (s.air?.(d, g, R) ?? "")), dad: d.at, girl: g.b, head: g.h, gap: g.h.crown[1] - lowest(d) };
}

// ---------------------------------------------------------------- 1, 4A: over her
function walkerFar(s, R, o) {   // he kneels in the snow light and gropes for the bell
  const K0 = V("POST", "walker"), K = { ...K0, head: [K0.head[0], K0.head[1] + 62] }, [bx, by] = R.at("bell"), DX = o.dx ?? 0, DY = o.dy ?? 0, g = [bx + 14 + DX, by - 38 + DY];
  const w = person("walker", "kneelReach", { ...K, head: [K.head[0] + (o.dx ?? 0), K.head[1] + (o.dy ?? 0)], flip: true, t: s, seed: 5, u: 1, light: -1, near: { grip: l2([bx + 70, by - 62], g, o.u), pose: "flat" } }, { expr: "urgent", talk: o.talk ?? 0, look: [-.4, .5] });
  return R.shadowUnder(K.head[0] + 40 + (o.dx ?? 0), by + 6, 190, {}) + (o.bell === false ? "" : JX.bell({ x: bx, y: by, k: 92, stand: !(o.ring > 0), ...(o.ring > 0 ? { x: g[0], y: g[1] - 26, ring: o.ring < 1 ? o.ring : null } : {}) }).svg) + w.svg;
}
const SCARED = { name: "terror", open: 1.74, bi: .15, bo: -.02, kn: .05, iris: .6, bl: .22 };
function shot1(t, x) {
  const s = x.s, nos = clamp(.55 + .45 * sm(0, .12, s) - .5 * sm(.95, 1.25, s) + .5 * sm(1.4, 1.6, s));
  const suck = jerk(s, [[0, 1], [.9, .15], [1.6, 1]], 4), [tx, ty] = shake(s, 2.4), tk = x.talk("L01", t);
  const r = POST({ t: s, z: lerp(1, 1.055, sm(0, x.d, s)), c: [420, 900], hall: { door: 1 },
    dad: { state: "asleep", nostril: nos, sniff: suck, slit: lerp(-.6, .5, sm(.2, 2.4, s)), paper: { state: "sucked", u: suck }, pitch: 12, neckTo: [470, 612 + 5 * suck] },
    girl: { sh: 1, breath: 0, seed: 2 }, girlHead: { dx: tx, dy: ty, expr: SCARED, hold: 1, strain: .4 + .5 * s / x.d, look: [lerp(.1, .35, sm(0, .3, s)), lerp(-.55, -1, sm(0, .25, s))], pale: .35, tears: .4 + .55 * sm(.5, 2.6, s), blink: 0 },
    behind: (R) => walkerFar(s, R, { u: sm(.1, .9, s) * .72 - .3 * sm(1.0, 1.25, s) + .5 * sm(1.7, 2.6, s), talk: tk }),
    air: () => air("walker", { t: s, x: 762, y: 1324, dir: 190, size: 58, period: 2.2, phase: -.35, seed: 4, words: x.LINE.L01.abs.map((w) => [w[1] - x.t0, w[2] - x.t0]) }) });
  return r.svg;
}
function shot4A(t, x) {
  const s = x.s, W = jerk(s, [[0, -32], [.17, 97]], 3), slap = jerk(s, [[0, 0], [1.27, 1]], 2), drop = jerk(s, [[0, 0], [1.36, 1]], 3), [tx, ty] = shake(s, 2.4 * (1 - .5 * sm(1.4, 1.8, s)));
  const inA = out(1.08, 1.27, s), outA = sm(1.75, 2.1, s), scr = sm(.55, .95, s);
  const r = POST({ t: s + 2.7, z: 1.055, c: [420, 900], hall: { door: 1 }, dadPose: "snap",
    dad: { state: "asleep", u: drop, yaw: W, pitch: lerp(12, 0, jerk(s, [[0, 0], [.17, 1]])), roll: 0, nostril: lerp(.9, .2, drop), slit: .4, neckTo: l2([470, 612], [500, 600], jerk(s, [[0, 0], [.17, 1]])), near: drop > 0 ? {} : POSTDAD.near, far: drop > 0 ? {} : POSTDAD.far, paper: { state: ["hangL", "flat", slap] } },
    girl: { sh: 1 - .3 * sm(1.4, 2, s), breath: 0, seed: 2 }, girlHead: { dx: tx, dy: ty, expr: SCARED, hold: 1, strain: 1, look: [.45, -1], tears: 1 - sm(0, .1, s), blink: s > 1.25 && s < 1.42 ? 1 : 0 },
    behind: (R) => scr >= 1 ? "" : walkerFar(s, R, { u: 1, ring: clamp((s - .1) / .7), dx: 260 * scr, dy: -40 * scr, talk: x.talk("L03", t) }),
    before: (d) => { if (s < 1.05 || outA >= 1) return ""; const fh = d.at.forehead, g = l2([1240, 520], [fh[0] + 6, fh[1] + 40], Math.min(inA, 1 - outA)); const w = walkerBody("slapArm", { k: 300, t: s, x: 1180, y: 520, grip: g, from: [1330, 760], u: 1 }); return w.back + w.front + w.handsUnder + w.hands + (s > 1.27 ? JX.frostFlakes({ x: fh[0] - 10, y: fh[1] + 70, k: 330, u: (s - 1.27) / .7, n: 5, spread: .35, seed: 3 }) : ""); },
    air: () => scr > .1 ? "" : air("walker", { t: s, x: 762, y: 1324, dir: 190, size: 58, period: 2.2, phase: -.2, seed: 4 }) });
  return r.svg;
}
// ---------------------------------------------------------------- 2, 7A: his face
function DADFRONT(s, o) {
  const R = JH.hall("DADFRONT", s, { candle: 1, dish: false }), d = dad("plank", { ...V("DADFRONT", "dad"), t: s, state: "asleep", ...o.dad });
  return wrap(o.z, o.c ?? [540, 1000], R.back + R.mid + d.front + (o.before?.(d) ?? "") + R.front + R.light);
}
function shot2(t, x) {
  const s = x.s, sn = x.word("L02", "smells") - x.t0, dr = x.word("L02", "drinks") - x.t0, a = Math.max(.4, sn + .1);
  const suck = jerk(s, [[0, .06], [a, 1], [dr + .1, 0]], 4), fall = s - dr - .1, nos = jerk(s, [[0, .35], [a - .12, 1], [dr, .5], [dr + .75, .9]], 4);
  return DADFRONT(s, { z: lerp(1, 1.07, sm(0, x.d, s)), c: [540, 1020], dad: { yaw: -5, pitch: 3, roll: 1.5, nostril: nos, sniff: suck, breath: jerk(s, [[0, 0], [dr, 1]], 6), slit: lerp(-.9, .9, sm(dr + .15, dr + .75, s)), look: [0, .3 * sm(dr + .15, dr + .75, s)], neckTo: [540, 980 + 8 * suck], paper: { state: "sucked", u: suck, swing: fall > 0 ? 7 * Math.exp(-3 * fall) * Math.sin(fall * 11) : 0 } } });
}
function shot7A(t, x) {
  const s = x.s, w = x.word("L06", "last") - x.t0, tw = Math.max(jerk(s, [[0, 0], [w, 1], [w + .14, 0], [w + .42, 1], [w + .54, 0]], 2));
  return DADFRONT(s + 6, { z: lerp(1.03, 1.1, sm(0, x.d, s)), dad: { yaw: -7, pitch: 3, nostril: .45 + .3 * tw, slit: lerp(0, .8, tw), blink: tw ? .0 : .0, paper: { state: "last", draught: .55, t: s } } });
}
// ---------------------------------------------------------------- 3: her breath goes into him
function shot3(t, x) {
  const s = x.s, [tx, ty] = shake(s, 5), R = JH.hall("GIRLCLOSE", s, {}), DV = V("GIRLCLOSE", "dad"), leak = clamp((s - .45) / .95), suck = jerk(s, [[0, .3], [.42, .95]], 5);
  const d = dad("hang", { ...DV, t: s, state: "asleep", yaw: -24, pitch: 14, roll: 3, nostril: .8 + .2 * sm(.4, .6, s), sniff: suck, slit: -.4, near: { hide: true }, far: { wrist: [150, 700] }, paper: { state: "sucked", u: suck } });
  const g = person("girl", "bust", { ...V("GIRLCLOSE", "girl"), t: s, seed: 2, sh: 1, breath: 0, light: 1 }, { yaw: 30, dx: tx, dy: ty, expr: "terror", hold: 1 - .25 * sm(.5, 1.9, s), strain: 1, look: [.3, -1], blink: 0, tears: .3 + .5 * sm(0, 1.8, s), frost: sm(1.1, 1.85, s), frostSide: "right" });
  const c = g.h.corner, m = d.at.mouth; if (leak > 0) AIR.push("girl");
  const th = leak > 0 ? BR.thread({ from: c, via: [[c[0] + 190, c[1] - 120], [c[0] + 170, c[1] - 330], [m[0] + 60, m[1] + 190]], to: [m[0] + 6, m[1] + 20], u: leak ** 1.5, t: s, w: 26, thin: 1, seed: 3 }) : "";
  return wrap(lerp(1, 1.05, sm(0, x.d, s)), [540, 1150], R.back + d.back + R.mid + d.front + g.svg + R.front + th + R.light);
}
// ---------------------------------------------------------------- 4B, 5: monster and child
function shot4B(t, x) {
  const s = t - x.f0, w = x.word("L03", "dad.") ?? x.word("L03", 7), k = sm(w - x.f0 - .1, w - x.f0 + .3, s);
  return TWO({ t: s + 1, z: lerp(1, 1.03, sm(0, 1.77, s)), c: [500, 860], dad: { state: "asleep", nostril: .25, paper: { state: "flat" } },
    girl: { sh: 1 - out(0, .35, s), seed: 2 }, girlHead: { expr: { from: "worry", to: "love", u: k }, look: [.5, -.8], tears: .3 + .6 * sm(.2, 1.7, s), hold: 0, talk: .7 * (1 - sm(.1, .45, s)) },
    air: (d, g) => cloud1("girl", { x: g.h.mouth[0], y: g.h.mouth[1], dir: -20, u: .1 + s / 1.5, size: 430, seed: 7 }) + air("girl", { t: s, x: g.h.mouth[0], y: g.h.mouth[1], dir: -20, size: 170, period: 2, phase: 1.3, seed: 8 }) }).svg;
}
function shot5(t, x) {
  const s = x.s, w = x.word("L04", 8) - x.t0, bk = x.word("L04", 10) - x.t0, bow = sm(w, w + .45, s), curl = over(bk, bk + .3, s, 1.6);
  return TWO({ t: s + 3, z: lerp(1.03, 1.3, sm(.3, x.d - .3, s)), c: [560, 620], dad: { state: "asleep", nostril: .25, paper: { state: ["flat", "loose1", clamp(curl, 0, 1)] } },
    girl: { seed: 2, bow }, girlHead: { expr: { from: "crying", to: "ashamed", u: bow }, look: [lerp(.5, 0, bow), lerp(-.8, .9, bow)], tears: (.2 + s / 1.9) % 1, ...(bow > 0 ? {} : {}) },
    before: (d) => { const c = d.at.paper?.corners?.br ?? d.at.chin; return s > bk ? JX.pasteFlake({ x: c[0], y: c[1], k: 300, u: (s - bk) / .75, seed: 2 }) : ""; },
    air: (d, g) => air("girl", { t: s, x: g.h.mouth[0], y: g.h.mouth[1], dir: -15, size: 150, period: 1.45, phase: .15, seed: 9 }) }).svg;
}
// ---------------------------------------------------------------- 6: behind their backs
function shot6(t, x) {
  const s = x.s, R = JH.hall("TALK", s, {}), nv = x.word("L05", 0) - x.t0, pp = x.word("L05", 3) - x.t0, slp = x.word("L05", 8) - x.t0, tk = x.talk("L05", t);
  const up = over(nv - .2, nv + .2, s), dn = sm(pp + .5, pp + 1, s), beat = .05 * Math.sin(s * 7) * (1 - dn);
  const D = { head: [612, 800], k: 150 }, G = { head: [478, 972], k: 126 }, curl = clamp(over(pp + .1, pp + .4, s, 1.5));
  const d = dad("plank", { ...D, t: s, state: "asleep", yaw: -12, nostril: jerk(s, [[0, .2], [pp + .7, 1], [pp + 1.2, .3]]), paper: { state: ["loose1", "loose2", curl] } });
  const look = sm(.3, .6, s), g = person("girl", "standUp", { ...G, t: s, seed: 2, light: 1 }, { expr: "worry", yaw: 40, look: [.8 * look, -.1] });
  const w = person("walker", "bust", { head: [188, 800], k: 300, t: s, seed: 5, light: 1, lean: 2 * up, near: { pose: "point", wrist: l2([338, 1185], [352, 1090 + 400 * beat], clamp(up) * (1 - .4 * dn)), ang: -84 }, far: { pose: "grip", wrist: [338, 1500], ang: 90 } }, { yaw: 42, expr: { from: "rule", to: "grave", u: dn }, talk: tk, look: [.5, 0], pitch: 2 + 5 * Math.max(0, Math.sin(s * 5)) * tk });
  const nod = clamp((s - slp + .25) / .9), m = person("mom", "bust", { head: [905, 830], k: 285, flip: true, t: s, seed: 7, light: -1, near: { pose: "flat", grip: [862, 1070], ang: 200 } }, { yaw: -40, expr: "listen", look: [-.6, .05], nod: nod > 0 && nod < 1 ? nod : 0 });
  const L = w.b.far?.grip ?? [338, 1540], lamp = JX.lantern({ x: L[0], y: L[1], k: 300, t: s, swing: 2 * Math.sin(s * 2.1), on: 1 });
  const words = x.LINE.L05.abs.map((q) => [q[1] - x.t0, q[2] - x.t0]);
  const ft = D.head[1] + D.k * 6.1 - 20;
  return wrap(lerp(1, 1.05, sm(0, x.d, s)), [560, 860], R.back + R.shadowUnder(D.head[0], ft, 190, {}) + R.shadowUnder(G.head[0], ft, 140, {}) + d.front + g.svg + air("girl", { t: s, x: g.h.mouth[0], y: g.h.mouth[1], dir: -10, size: 74, period: 1.7, phase: .2, seed: 3 }) + R.mid + m.svg + w.front + lamp.svg + w.hands + R.front
    + air("walker", { t: s, x: w.h.mouth[0], y: w.h.mouth[1], dir: 25, size: 170, period: 3.2, phase: 2.5, words, seed: 4 }) + air("mom", { t: s, x: m.h.mouth[0], y: m.h.mouth[1], dir: 155, size: 130, period: 2.4, phase: .5, seed: 6 }) + R.light);
}
// ---------------------------------------------------------------- 7B: the hand and the braid
function shot7B(t, x) {
  const s = t - x.f0, h = x.word("L06", "hunger's") - x.f0, R = JH.hall("BRAID", s, {});
  const lf = jerk(s, [[0, 0], [.55, .42], [1.15, .74], [1.65, 1], [h + .32, 0]], 4), turn = sm(h, h + .3, s);
  const g = person("girl", "backView", { ...V("BRAID", "girl"), view: "34", t: s, seed: 2, light: 1 }, { yaw: lerp(150, 128, turn), braid: { side: "back", len: .82 }, look: [.6, 0] });
  const e = g.h.braidEnd, to = [e[0] + 205, e[1] - 50], hd = lf > .01 ? liftHand({ to, k: 400, lift: lf, t: s }).svg : "";
  return wrap(lerp(1, 1.05, sm(0, 3.3, s)), [560, 1150], R.back + R.mid + g.svg + hd + R.front + air("girl", { t: s, x: g.h.crown[0] + 190, y: 860, dir: -12, size: 190, period: 2.1, phase: .35, seed: 5 }) + R.light);
}
// ---------------------------------------------------------------- 8: the door shuts
function shot8(t, x) {
  const s = x.s, door = 1 - sm(1.15, 1.95, s) ** 1.4, wind = s < 1.95 ? .25 * Math.sin(s * 5) * door : Math.exp(-1.6 * (s - 1.95)) * Math.cos((s - 1.95) * 7), R = JH.hall("LEAVE", s, { door, wind });
  const d = dad("plank", { head: [806, 820], k: 410, t: s, state: "asleep", yaw: -30, nostril: .25, paper: { state: "last", draught: .15, swing: s > 1.95 ? 26 * Math.exp(-.9 * (s - 1.95)) * Math.sin((s - 1.95) * 6.2) : 2 * Math.sin(s * 2) } });
  const go = sm(0, 1.5, s), W = V("LEAVE", "walker"), wk = W.k * lerp(1, .74, go), w = s < 1.9 ? person("walker", "leave", { head: [lerp(452, 478, go), lerp(905, 1000, go)], k: wk, t: s, seed: 5, phase: .3 + s * 1.9 }, {}) : null;
  const L = w ? w.b.near?.grip ?? w.b.near?.wrist : null, lamp = w ? JX.lantern({ x: L[0], y: L[1], k: wk, t: s, swing: 7 * Math.sin(s * 6), on: 1 }).svg : "";
  const tu = sm(2.1, 2.45, s), big = sm(2.45, 2.65, s);
  const g = person("girl", "small", { ...V("LEAVE", "girl"), t: s, seed: 2, light: -1, phase: 0 }, { yaw: lerp(118, 48, tu), expr: { from: "worry", to: "wide", u: big }, look: [.6, -.7], blink: s > 2.12 && s < 2.24 ? 1 : 0 });
  const gx = JP.VIEWS.LEAVE.people.girl;
  return wrap(lerp(1, 1.05, sm(0, x.d, s)), [620, 900], R.back + (w ? w.svg + lamp : "") + R.shadowUnder(gx[0], gx[1] + gx[2] * 5.1, gx[2] * 1.1, {}) + g.svg + R.mid + d.front + R.front
    + air("girl", { t: s, x: g.h.mouth[0], y: g.h.mouth[1], dir: -20, size: 110, period: 1.5, phase: .9, seed: 5 }) + R.light);
}
// ---------------------------------------------------------------- 9: Mom sleeps
function shot9(t, x) {
  const s = x.s, D = { head: [830, 606], k: 132 }, G = { head: [440, 760], k: 118 }, DN = 112, ph = .35, br = { t: s, period: 3.2, phase: ph }, ex = BR.exhale(s, { period: 3.2, phase: ph });
  const p = s * .62, lb = sm(1.45, 1.75, s) - sm(2.35, 2.6, s), fl = G.head[1] + G.k * 5.1;
  const R = JH.hall("MOMFRONT", s, { breath: 1 - ex });
  const d = dad("plank", { ...D, t: s, state: "asleep", yaw: -34, nostril: .2, paper: { state: "last", draught: .3 } });
  const g = person("girl", "small", { ...G, t: s, seed: 2, light: 1, push: 1, phase: p }, { expr: { from: "stubborn", to: "worry", u: lb }, yaw: lerp(70, 10, lb), look: [lerp(.6, -.3, lb), lerp(.2, .8, lb)] });
  const sx = (g.b.near?.grip?.[0] ?? G.head[0] + 150) + .62 * G.k, st = JX.stool({ x: sx, y: fl, k: G.k, push: 1, t: s });
  const m = person("mom", "lie", { ...V("MOMFRONT", "mom"), t: s, seed: 7, light: 1, breath: 0 }, { expr: "asleep", blink: 0, talk: .12 * ex });
  return wrap(lerp(1, 1.04, sm(0, x.d, s)), [430, 1250], R.back + R.light + R.shadowUnder(D.head[0], D.head[1] + D.k * 6.1, D.k * 1.5, {}) + d.front + R.shadowUnder(sx, fl, 150, {}) + g.front + st.svg + g.hands + air("girl", { t: s, x: g.h.mouth[0], y: g.h.mouth[1], dir: 0, size: 80, period: 1.3, phase: .1, seed: 3 }) + `<g transform="translate(0 ${DN})">` + R.mid + m.svg + R.front + "</g>"
    + air("mom", { ...br, x: m.h.mouth[0], y: m.h.mouth[1] + DN, dir: -75, size: 330, seed: 6 }));
}
// ---------------------------------------------------------------- 10: she takes it off
function shot10A(t, x) {
  const s = x.s, D = V("STOOL", "dad"), G = V("STOOL", "girl"), step = sm(-.1, .5, s), fl = G.head[1] + G.k * 4.75, R = JH.hall("STOOL", s, { stool: false });
  const d = dad("plank", { ...D, t: s, state: "asleep", yaw: -36, nostril: .2, paper: { state: "last", draught: .12 * (1 - sm(.7, 1.1, s)) } }), f = d.at.paper.finger;
  const reach = sm(.5, 1.15, s), g = person("girl", "stool", { ...G, t: s, seed: 2, light: 1, step, sh: .7, breath: 0, near: { pose: "press", grip: f, mix: reach, touch: { id: "dad" } } }, { expr: "curious", hold: sm(.1, .5, s), look: [.8, .1], blink: 0, yaw: 62 });
  const st = JX.stool({ x: G.head[0], y: g.b.feet?.[1]?.[1] ?? fl, k: G.k, t: 0 });
  return wrap(lerp(1, 1.06, sm(0, 1.6, s)), [640, 780], R.back + R.mid + R.light + d.front + st.svg + g.svg + R.front);
}
function shot10B(t, x) {
  const s = t - x.f0, sorry = x.voEnd("L09") - x.f0, u = s < sorry + .1 ? .3 * out(0, .2, s) : .3 + .2 * sm(sorry + .1, sorry + .45, s) + .5 * sm(sorry + .55, 1.12, s), off = clamp((s - 1.12) / .75), R = JH.hall("PAPER", s, {});
  const d = dad("plank", { ...V("PAPER", "dad"), t: s, state: "asleep", yaw: -12, pitch: 2, nostril: .2, slit: 0, blink: 1, paper: off > 0 ? { state: "off", u: off } : { state: "finger", u } }), f = d.at.paper.finger ?? d.at.forehead;
  const let0 = off > 0 ? f0(dad("plank", { ...V("PAPER", "dad"), t: s, state: "asleep", yaw: -12, pitch: 2, paper: { state: "finger", u: 1 } })) : f, tip = [let0[0] - 105 * sm(1.14, 1.76, s), let0[1] + 190 * sm(1.14, 1.76, s)];   // she lets go; the hand stays in the air beside his face
  const h = limb({ who: "girl", from: [-420, 1750], grip: tip, pose: "press", k: 560, bend: -1, side: 1, light: 1, owner: "girl.near", touch: { id: "dad" }, t: s });
  return wrap(lerp(1, 1.06, sm(0, 1.8, s)), [560, 960], R.back + d.front + h.arm + h.under + h.over + R.front + R.light);
}
const f0 = (d) => d.at.paper?.finger ?? d.at.forehead;

const SHOT = { 1: shot1, 2: shot2, 3: shot3, 4: (t, x) => x.framing === "B" ? shot4B(t, x) : shot4A(t, x), 5: shot5, 6: shot6, 7: (t, x) => x.framing === "B" ? shot7B(t, x) : shot7A(t, x), 8: shot8, 9: shot9, 10: (t, x) => x.framing === "B" ? shot10B(t, x) : shot10A(t, x) };
export function draw(shot, t, x) { AIR = []; return SHOT[shot](t, x); }
export function cloudsOf(shot, t, x) { draw(shot, t, x); return [...new Set(AIR)]; }
