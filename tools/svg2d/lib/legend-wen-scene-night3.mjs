// The Wendigo, scenes SB: NIGHT 3 (shots 16-23) and THE MORNING CABIN (29-32). Opus 5.6, 22 Dec 2026. Read by the board: SHOTS, shot(n, t, x) -> whole frame body.
// Every framing = one function of a plain STATE; stateOf(n, t, x) = all motion as keyed values of board time (beats only from x.cues / x.word). Contacts copied from CLIP/proof/combine.mjs.
// Staging facts: in night 3 the five stumps stand on the table (behind the camera in 17, in front of Josie in 18), so shelf and sill are hidden; 19B: Josie holds no. 3, the brother no. 4 and 5.
// 30A and 30B are ONE scene (morningFrame), two cameras. 32 = WX.bowlShot, the camera of shot 3.
import * as WL from "./legend-wen-look.mjs";
import * as WP from "./legend-wen-plan.mjs";
import { walker } from "./legend-wen-walker.mjs";
import * as WR from "./legend-wen-room.mjs";
import * as WX from "./legend-wen-props.mjs";
import * as WO from "./legend-wen-outside.mjs";
import * as B from "./folklore/cast/wendigo.mjs";
import { dadHead, windowEye, blinkAt as dadBlink } from "./folklore/cast/wen-dad-head.mjs";
import { kid } from "./folklore/cast/wen-kids.mjs";
import { bowlJosie } from "./legend-wen-scene-bowl.mjs";
import { blinkAt } from "./folklore/cast/wen-kids-heads.mjs";
const { M, E, mix, lerp, clamp } = WL;
export const SHOTS = [16, 17, 18, 19, 20, 21, 22, 23, 29, 30, 31, 32];
const F = 1 / 30, TAU = Math.PI * 2;

// ---------------------------------------------------------------- time
const ez = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const on = (t, a, d = 0.4) => ez((t - a) / d);                                                   // 0 -> 1 from a over d
const go = (t, a, d = 0.4, os = 0.07) => { const v = (t - a) / d; return ez(v) + os * Math.sin(Math.PI * clamp((v - 0.72) / 0.9)); };   // the same with one small overshoot and a settle
const mixv = (a, b, u) => Array.isArray(a) ? a.map((v, i) => lerp(v, b[i], u)) : lerp(a, b, u);
// keys [[time, value, dur = .4, overshoot = .06], ...]: value moves to v from `time` on
const track = (t, v0, keys) => { let v = v0; for (const [a, b, d = 0.4, os = 0.06] of keys) v = mixv(v, b, go(t, a, d, os)); return v; };
const wave = (t, T, ph = 0) => Math.sin(TAU * t / T + ph);
// a solid zoom z0 -> z1 about [px, py] plus a drift, on room and people together
const cam = (s, u, z0, z1, [px, py], [dx, dy] = [0, 0]) => { const e = ez(u), z = lerp(z0, z1, e); return `<g transform="translate(${(px - px * z + dx * e).toFixed(2)} ${(py - py * z + dy * e).toFixed(2)}) scale(${z.toFixed(5)})">${s}</g>`; };
const fu = (t, x) => clamp((t - (x.f0 ?? x.t0)) / ((x.f1 ?? x.t1) - (x.f0 ?? x.t0)));
const at2 = (q) => Array.isArray(q) ? q : [q.x, q.y];
// people in the dark: a little more candle on them than on the room, so faces read on a phone; the room's mood comes back after fn
let MOOD = ["dying", "dying", 0];
const lit = (u, fn, to = "candle") => { const [a, b, q] = MOOD; WL.mood(q > 0.5 ? b : a, to, u); const v = fn(); WL.mood(a, b, q); return v; };
const redRim = () => mix(E.ember, M.rim, 0.45);

// ---------------------------------------------------------------- Dad in layers (combine.mjs)
const G = { giant: 3 };
function dad(pose, st, h = {}) {
  const b = B.dadBody(pose, st), q = dadHead({ expr: "smile", t: st.t ?? 0, seed: 1, light: st.light ?? 1, g: st.g ?? G[pose] ?? 0, ...b.at.headAt, ...h, yaw: h.yaw ?? b.at.headAt.yaw + (h.dyaw ?? 0), roll: h.roll ?? b.at.headAt.roll + (h.droll ?? 0), pitch: h.pitch ?? b.at.headAt.pitch + (h.dpitch ?? 0) });
  return { b, h: q, main: q.back + b.back + b.front + q.front, over: b.hands };
}
const STUMPS = (lit = [1, 1, 1, 1, 1]) => ({ n: 5, len: "stump", hide: [3, 4], lit });
const potBlanket = (o) => (b) => WX.pot({ ...b.at.pot, blanket: true, ...o }).svg;

// ================================================================ 16 the open door, the print
// he walks away to the last light, and with each step (cue `grow`) he gets bigger instead of smaller; g = steps done (2 Jan 2027: nobody was in these two pictures)
const stepsAt = (t, c) => c.reduce((v, a) => v + ez((t - a) / 0.34), 0);
const night = (fn) => lit(1, fn, "moon");
function f16A(s) {
  const R = WR.room("DOOR", s.t, { candles: { ...STUMPS(), duck: 0.5, wind: 0.8 }, farLights: 1, door: s.door, blown: 1, moon: 1 });
  const q = stepsAt(s.t, s.grow), G = [330, 430, 640, 940], i = Math.min(2, Math.floor(q)), h = lerp(G[i], G[i + 1], Math.min(1, q - i)), hole = R.openings.door, id = WL.uid("dr");
  const man = `<clipPath id="${id}"><path d="${hole}"/></clipPath><g clip-path="url(#${id})">${night(() => walker({ x: 392 + 9 * q, y: 1330 - 62 * q, h, g: q / 3, phase: q + 0.16 }))}</g>`;
  return cam(R.back + man + WO.snowBlow(s.t, 1, { from: [497, 1050], h: 900 }) + WO.snowBlow(s.t + 3.1, 0.7, { from: [420, 1500], h: 420, seed: 7 }) + R.light, s.u, 1, 1.05, [497, 1250]);
}
function f16B(s) {
  const R = WR.room("THRESH", s.t, { candles: STUMPS(), farLights: 1, pot: "out", blown: 1, moon: 1, over: { cy: 760 + 210 } });
  const q = ez((s.t - s.grow[3]) / 0.4), jolt = s.t > s.grow[3] + 0.36 ? 5 * Math.exp(-(s.t - s.grow[3] - 0.36) * 7) * Math.sin((s.t - s.grow[3]) * 60) : 0;
  const man = night(() => walker({ x: 262 + 10 * q, y: 560 - 46 * q, h: lerp(2150, 2300, q), g: 1, phase: 3.1 + q }));
  return cam(R.back + man + WO.snowBlow(s.t, 0.8, { from: [200, 500], h: 1000, len: 1200, seed: 4 }) + R.light, s.u, 1, 1.07, [560, 800], [jolt, 26 + jolt]);
}

// ================================================================ 17, 18 what the old story says
const stoveRoom = (t, over, o = {}) => WR.room("STOVE", t, { over, candles: STUMPS(), stove: 0.55, farLights: 1, pot: "stove", steam: 0.7, tin: "down", ...o });
function f17A(s) {
  const over = WP.push("STOVE", 1.32, [247, 973], [215, 10]), R = stoveRoom(s.t, over);
  const q = lit(0.45, () => kid("brother", "stove", { x: 470, y: 2790, k: 400, t: s.t, seed: 3, u: 0, lean: s.lean, near: { grip: s.fist, pose: "fist" } }, { expr: s.expr, look: s.look, blink: s.blink, talk: s.talk, dyaw: s.yaw, pitch: s.pitch }));
  return cam(R.back + q.svg + R.light, s.u, 1, 1.045, [500, 960]);
}
function f17B(s) {
  const R = stoveRoom(s.t, WP.push("STOVE", 1, [540, 960], [62, 0])), q = lit(0.45, () => kid("brother", "stove", { x: 324, y: 2290, k: 300, t: s.t, seed: 3, u: s.open, lean: s.lean }, { expr: s.expr, look: s.look, blink: s.blink, talk: s.talk, dyaw: s.yaw, pitch: s.pitch }));
  const j = lit(0.45, () => kid("josie", "stoveBust", { act: "drop", x: 672, y: 1215, k: 325, t: s.t, seed: 1, u: 0, sleeve: 0.4, lean: s.jlean, near: { grip: [562, 1700], pose: "rest", ang: 80 } }, { expr: s.jexpr, look: s.jlook, blink: s.jblink, dyaw: s.jyaw, pitch: s.jpitch }));
  return cam(R.back + q.svg + j.svg + R.light, s.u, 1, 1.04, [430, 960]);
}
// five small flames in an eye: a bent row of dots over the iris
const inEye = ([x, y], r, t, a, sd) => [0, 1, 2, 3, 4].map((i) => { const v = (i - 2) / 2, h = r * (0.44 + 0.08 * Math.sin(t * 9 + i * 2.3 + sd)), px = x + v * r * 0.66, py = y + r * (0.3 - 0.16 * v * v), w = r * 0.12; return `M${(px - w).toFixed(1)},${py.toFixed(1)}Q${(px - w * 1.3).toFixed(1)},${(py - h * 0.5).toFixed(1)} ${px.toFixed(1)},${(py - h).toFixed(1)}Q${(px + w * 1.3).toFixed(1)},${(py - h * 0.5).toFixed(1)} ${(px + w).toFixed(1)},${py.toFixed(1)}Z`; }).join("").replace(/^(.*)$/, (d) => `<path d="${d}" fill="${E.flame}" stroke="${E.flameCore}" stroke-width="${(r * 0.05).toFixed(1)}" opacity="${a.toFixed(2)}"/>`);
function f18(s) {
  const over = WP.push("STOVE", 1.32, [562, 1021], [-22, -30]), R = stoveRoom(s.t, over, { steam: 0.4 });
  const j = lit(0.6, () => kid("josie", "stoveBust", { act: "drop", x: 540, y: 1265, k: 440, t: s.t, seed: 1, u: 0, sleeve: 0.4, lean: s.lean, near: { grip: [380, 1960], pose: "rest", ang: 80 } }, { expr: s.expr, look: s.look, blink: s.blink, talk: s.talk, yaw: s.yaw, pitch: s.pitch, light: 1 }));
  let fr = `<path d="M-20,1790C200,1776 500,1796 760,1780C900,1774 1010,1786 1100,1780V1950H-20Z" fill="${M.table}" stroke="${WL.INK}" stroke-width="10"/><path d="M-20,1800C300,1790 700,1806 1100,1792L1100,1822C700,1834 300,1818 -20,1830Z" fill="${M.tableL}" opacity=".6"/>`;
  [[120, 1850, 1], [318, 1880, 2], [545, 1858, 3], [762, 1884, 4], [965, 1852, 5]].forEach(([a, b, sd]) => { fr += WX.candle({ x: a, y: b, k: 15, len: "stump", t: s.t, seed: sd, light: -1 }).svg; });
  const eyes = s.shine > 0.02 ? inEye(j.h.at.eyeL, 25, s.t, s.shine, 0) + inEye(j.h.at.eyeR, 25, s.t, s.shine, 1.1) : "";
  return cam(R.back + j.svg + eyes + R.light + fr, s.u, 1, 1.05, [540, 1000]);
}

// ================================================================ 19 the candles go into the pot
function f19pot(s) {
  const R = WR.room("POTTOP", s.t, { candles: STUMPS(s.lit), stove: 1 }), p = R.potAt;
  let g = WX.potTop({ x: p.x, y: p.y, k: p.k, fat: s.fat, wicks: s.wicks, melt: s.melt, gap: 1, t: s.t }).svg; if (s.drop > 0 && s.drop < 1) g += WX.candleDrop({ x: p.x, y: p.y, k: p.k, u: s.drop, i: s.i }).svg;
  return cam(R.back + g + R.light + WX.steam({ x: p.x + 60, y: p.y - 60, k: 22, t: s.t, amount: 0.5 + 0.5 * s.hiss, h: 38, dir: 0.3, n: 2, a: 0.65, seed: 3 }).svg, s.u, 1, 1.05, [p.x, p.y]);
}
function f19B(s) {
  const over = WP.push("STOVE", 1.42, [900, 829], [-20, 170]), R = WR.room("STOVE", s.t, { over, candles: STUMPS(s.lit), stove: s.stove, farLights: 0, pot: "stove", steam: 0.7, tin: "down" }), pt = R.at("stovePot"), rimY = pt.y - 15.5 * pt.s, rim = s.dark > 0.3 ? redRim() : null;
  const q = lit(0.4, () => kid("brother", "stove", { x: 205, y: 2400, k: 300, t: s.t, seed: 3, u: 0, lean: s.blean, near: { hide: true }, far: { grip: s.bhand, pose: "holdSpoon", ang: -30, top: true, bend: 1 } }, { expr: s.bexpr, look: s.blook, blink: s.bblink, dyaw: s.byaw, pitch: s.bpitch, talk: s.btalk, rim }));
  const j = lit(0.4, () => kid("josie", "stoveBust", { act: "drop", x: 470, y: 1105, k: 320, t: s.t, seed: 1, u: s.release, sleeve: 0.4, lean: s.lean, near: { grip: s.hand, ang: s.hang } }, { expr: s.jexpr, look: s.look, blink: s.blink, dyaw: s.yaw, pitch: s.pitch, talk: s.talk, rim }));
  let fall = ""; for (const [a, c] of s.falls) { const h = c * c, y = a[1] - 4 + 560 * h; if (y - 50 < rimY + 30) fall += WX.candle({ x: a[0] + 6 * c, y, k: 13, ang: 30 * c, len: "stump", saucer: false, lit: 1 - c, t: s.t, seed: 2 }).svg; }
  const id = WL.uid("f"); if (fall) fall = `<clipPath id="${id}"><rect x="0" y="0" width="1080" height="${(rimY + 14).toFixed(1)}"/></clipPath><g clip-path="url(#${id})">${fall}</g>`;
  const bc = at2(q.b.at.handR), bcan = s.bcandle ? WX.candle({ x: bc[0], y: bc[1] - 18, k: 12.5, len: "stump", saucer: false, lit: 1, t: s.t, seed: 3 }).svg : "", jc = at2(j.b.at.candle), jcan = s.inHand ? WX.candle({ x: jc[0], y: jc[1] - 4, k: 13, len: "stump", saucer: false, lit: 1, t: s.t, seed: s.no }).svg : "";
  return cam(R.back + q.back + q.b.front + q.h.front + fall + j.back + j.b.front + j.h.front + jcan + j.b.hands + bcan + q.b.hands + R.light, s.u, 1.09, 1.13, [600, 760]);
}

// ================================================================ 20 the lid, and not a sound
function f20(s) {
  const over = WP.push("STOVE", 1.12, [540, 1020], [0, -40]), R = WR.room("STOVE", s.t, { over, candles: { n: 0 }, stove: 1, farLights: 0, tin: "down" }), rim = redRim();
  const P = s.pot, q = lit(0.34, () => kid("brother", "onArm", { x: 262, y: 1330, k: 335, t: s.t, breath: s.breath, seed: 3, lean: s.blean, rim, near: { grip: [P[0] - 205, P[1] - 150] }, far: { grip: [P[0] - 190, P[1] - 225] } }, { expr: s.bexpr, look: s.blook, blink: s.bblink, dyaw: s.byaw, roll: s.broll, pitch: s.bpitch, rim }));
  const j = lit(0.34, () => kid("josie", "stoveBust", { act: "hugPot", x: 600, y: 1255, k: 365, t: s.t, breath: s.breath, seed: 1, sleeve: 0.4, lean: s.lean, rim, near: { grip: s.hn, pose: "onLid", to: "holdPot", u: s.hug, ang: lerp(35, 8, s.hug) }, far: { grip: s.hf, pose: "onLid", to: "holdPot", u: s.hug, ang: lerp(140, 176, s.hug) } }, { expr: s.jexpr, look: s.look, blink: s.blink, dyaw: s.yaw, pitch: s.pitch, roll: s.roll, rim }, (b) => WX.pot({ ...b.at.pot, blanket: true, lid: s.lid }).svg));
  return cam(R.back + j.back + j.b.front + j.h.front + q.back + q.b.front + q.h.front + WX.pot({ ...j.b.at.pot, blanket: true, lid: s.lid, in: "fat" }).svg + j.b.hands + q.b.hands + R.light, s.u, 1, 1.035, [540, 1050]);
}

// ================================================================ 21 the window
function f21(s) {
  const eye = windowEye({ x: 539, y: 807, w: 730, h: 870, lid: s.lid, look: s.look, smile: s.smile, t: s.t, ...(s.lid > 0.99 ? {} : {}) }), R = WR.room("WINDOW", s.t, { candles: { n: 0 }, stove: 1, farLights: 0, out: eye }), rim = redRim();
  const j = lit(0.42, () => kid("josie", "backSmall", { x: 440 + s.jx, y: 2190 + s.jy, k: 165, t: s.t, lean: s.jl, sleeve: 0.4, rim }, { rim, droll: s.jr })), q = lit(0.42, () => kid("brother", "backSmall", { x: 613 + s.bx, y: 2190 + s.jy, k: 158, t: s.t, seed: 3, lean: s.bl, rim }, { rim, droll: s.br }));
  return cam(R.back + R.mid + j.svg + q.svg + R.front + R.light, s.u, 1, 1.05, [540, 860]);
}

// ================================================================ 22 the arm
const brokenDoor = (t, br) => WR.room("DOOR", t, { candles: { n: 0 }, stove: 1, farLights: 0, broken: br, blown: ez(br) });
function f22A(s) {
  const R = brokenDoor(s.t, s.broken), rim = redRim(), a = s.reach > 0 ? lit(0.34, () => B.longArm({ from: [520, 860], to: s.palm, reach: s.reach, k: 440, rect: [232, 420, 1200, 2100], light: 1, rim, t: s.t, hand: { pose: "open" } })) : { front: "" };
  return cam(R.back + (s.snow > 0 ? WO.snowBlow(s.t, s.snow, { from: [480, 1000], h: 1000 }) : "") + R.mid + a.front + R.light, s.u, 1, 1.04, [540, 1000], s.shake);
}
function f22B(s) {
  const R = brokenDoor(s.t, 1), rim = redRim(), q = lit(0.34, () => kid("brother", "chestHeld", { x: 660, y: 2060 + s.sink, k: 262, t: s.t, seed: 3, lean: s.lean, rim }, { expr: s.expr, look: s.look, blink: s.blink, dyaw: s.yaw, pitch: s.pitch, rim })), C = at2(q.b.at.chest), T = [C[0] + s.off[0], C[1] + s.off[1]];
  const a = lit(0.34, () => B.longArm({ from: [-140, C[1] - 560], to: T, reach: 1, k: 500, l: [2, 1.5], light: 1, rim, hand: { ring: true, r: s.r, u: s.ring, ang: 14, wristAng: 215 }, t: s.t }));
  return cam(R.back + WO.snowBlow(s.t, 0.6, { from: [480, 1000], h: 900 }) + R.mid + a.under + q.svg + a.front + R.light, s.u, 1, 1.045, [620, 1050]);
}

// ================================================================ 23 all of her
function f23(s) {
  const R = WR.room("RING", s.t, { candles: { n: 0 }, stove: 1, farLights: 0 }), rim = redRim(), P = [640 + s.sx, 1160 - s.up];
  const j = lit(0.34, () => kid("josie", "held", { x: P[0], y: P[1], k: 265, sleeve: 0.8, t: s.t, sway: s.sway, rim, lean: s.lean }, { expr: s.expr, look: s.look, blink: s.blink, dyaw: s.yaw, pitch: s.pitch, rim }, potBlanket({ lid: 1 })));
  const a = lit(0.34, () => B.longArm({ from: [-160, 520 - s.up * 0.5], to: [P[0] + s.off[0], P[1] + s.off[1]], reach: 1, k: 580, l: [2, 1.25], light: 1, rim, hand: { ring: true, r: 110 * s.r, u: s.ring, ang: 14, wristAng: 230 }, t: s.t }));
  const fy = 1960, sh = `<ellipse cx="${640 + s.sx}" cy="${fy}" rx="${(150 - s.up * 0.7).toFixed(1)}" ry="${(22 - s.up * 0.1).toFixed(1)}" fill="${E.ink}" opacity="${(0.5 - s.up * 0.002).toFixed(2)}"/>`;
  return cam(R.back + R.mid + sh + a.under + j.svg + a.front + R.front + R.light, s.u, 1, 1.04, [600, 960]);
}

// ================================================================ 29, 30 the marks in the morning
// Josie's face takes the giant's grey, u 0..1 (2 Jan 2027: the danger stays in the picture after the rescue)
const ashen = (u, fn) => { const was = [M.skin, M.skinS, M.skinL], g = M.dskin(2.2); [M.skin, M.skinS, M.skinL] = was.map((v, i) => mix(v, g[i], u)); const v = fn(); [M.skin, M.skinS, M.skinL] = was; return v; };
const SH = 240;   // the FRAME camera moved: post x 816..958, the children's marks at 933
const morningRoom = (t, dx, o = {}) => WR.room("FRAME", t, { over: WP.push("FRAME", 1, [540, 960], [dx, 0]), candles: { n: 0 }, farLights: 0, door: 1, marks: { dad: 3, beam: true, josieToday: 1, josieNew: 0, old: true }, ...o });
function f29A(s) {
  const R = morningRoom(s.t, 110), d = dad("doorLook", { x: 330, y: 2190, k: 262, light: -1, t: s.t, sink: s.sink, lean: s.lean }, { yaw: s.yaw, pitch: s.pitch, expr: s.expr, look: s.look });
  const j = kid("josie", "standPost", { x: 770, y: 2240, k: 242, sleeve: 1, tall: 1, cold: 1, t: s.t, seed: 1, lean: s.jlean }, { expr: s.jexpr, look: s.jlook, blink: s.jblink, dyaw: s.jyaw });
  return cam(R.back + R.mid + j.svg + d.main + d.over + R.front + R.light, s.u, 1, 1.04, [400, 900]);
}
function morningFrame(s) {
  const R = morningRoom(s.t, SH, { marks: { dad: 3, beam: true, josieToday: 1, josieNew: 0, old: false } });
  const j = ashen(s.ash ?? 0, () => kid("josie", "standPost", { x: s.jx, y: 2212, k: 239, sleeve: 1, tall: 1, cold: 1, long: 1.5, t: s.t, seed: 1, breath: 0.4 }, { expr: s.jexpr, look: s.jlook, blink: s.jblink, dyaw: s.jyaw, pitch: s.jpitch, talk: 0 })), c = at2(j.b.at.crown);
  const m0 = at2(R.at("today")), cutD = `M${m0[0] - 88},${m0[1] - 7}C${m0[0] - 60},${m0[1] - 15} ${m0[0] - 20},${m0[1] - 10} ${m0[0] + 6},${m0[1] - 14}L${m0[0] + 3},${m0[1] + 9}C${m0[0] - 20},${m0[1] + 13} ${m0[0] - 56},${m0[1] + 8} ${m0[0] - 88},${m0[1] + 11}Z`, old = `<path d="${cutD}" fill="${M.cutNew}" stroke="${E.ink}" stroke-width="6" stroke-linejoin="round"/>`;
  // 29B: the knife hangs low in his hand. 30: it comes down from just over her crown (the cut hides the way up), whole arm in front, left of her face
  const top = [c[0] - 44, c[1] - 8], g = s.low ?? [top[0] - 26 * (1 - s.lay), top[1] - 96 * (1 - s.lay)], ang = s.low ? s.lowAng : -13 * (1 - s.lay);
  const d = dad("kneelMeasure", { x: s.dx, y: 2170, k: 300, light: 1, t: s.t, lean: s.dlean, far: { pose: "hold", grip: [g[0] - 6, g[1]], l: s.low ? [0.5, 0.46] : [0.74, 0.74], top: true, ang: s.low ? s.lowAng + 8 : -20 } }, { expr: s.expr, look: s.look, blink: s.blink, talk: s.talk, dyaw: s.yaw, dpitch: s.pitch, droll: s.roll });
  const q = s.bro ? kid("brother", "laughPot", { x: s.bx, y: 2010, k: 205, t: s.t, seed: 3, u: s.lift }, { expr: "laughing", talk: s.btalk }, (b) => WX.pot({ ...b.at.pot }).svg).svg : "";
  return R.back + R.mid + old + q + d.main + j.svg + WX.knife({ x: g[0], y: g[1], k: 11, ang, light: 1 }).svg + d.over + R.front + R.light;
}

// ================================================================ 31 the question
function f31A(s) {
  const R = WR.room("FACE", s.t, { candles: { n: 0 }, farLights: 0 }), d = dad("bust0", { x: 520, y: 1345 + s.dy, k: 620, light: 1, t: s.t, lean: s.lean }, { expr: s.expr, look: s.look, blink: 0, talk: s.talk, dyaw: s.yaw, dpitch: s.pitch });
  return cam(R.back + R.mid + d.main + R.front + R.light, s.u, 1, 1.05, [540, 1000]);
}
function f31B(s) {
  const over = WP.push("STOVE", 1.05, [540, 960], [40, 60]), R = WR.room("STOVE", s.t, { over, candles: { n: 0 }, farLights: 0, tin: "down" });
  const q = kid("brother", "laughPot", { x: 740, y: 2190 + s.hop, k: 285, t: s.t, seed: 3, u: s.lift, raise: s.raise }, { expr: s.expr, blink: s.blink, talk: s.talk, look: s.look, dyaw: s.yaw }, (b) => WX.pot({ ...b.at.pot }).svg);
  const d = dad("bustBack", { x: 80, y: 1340, k: 490, light: 1, t: s.t, lean: s.lean }, { yaw: s.dyaw, dpitch: 0, expr: "controlledFear" });
  return cam(R.back + q.svg + d.main + d.over + R.light, s.u, 1, 1.04, [700, 960]);
}

// ================================================================ the states
export function stateOf(n, t, x) {
  const c = x.cues, w = x.word, L = (id, i) => w(id, i), u = fu(t, x), jb = blinkAt(t, 1), bb = blinkAt(t, 3), base = { t, u }, f = x.framing;
  if (n === 16) return f === "A" ? { ...base, grow: x.cues.grow, door: 0.97 - 0.05 * wave(t, 2.6, 1) * (0.6 + 0.4 * wave(t, 1.7)) } : { ...base, grow: x.cues.grow };
  if (n === 17) {
    const heart = L("L19", 1), melt = L("L19", 7), once = L("L19", 9), fat = L("L19", 12), ice = L("L19", 5);
    const look = track(t, [0.1, 0], [[heart - 0.1, [-0.45, 0.45], 0.2], [heart + 0.75, [0.35, -0.02], 0.2], [melt - 0.1, [-0.4, 0.4], 0.2], [once - 0.1, [0.9, -0.1], 0.2], [fat - 0.35, [0.95, -0.3], 0.2]]);
    const yaw = track(t, 4, [[heart, -12, 0.45], [heart + 0.85, 9, 0.5], [melt, -10, 0.45], [once, 18, 0.5], [fat - 0.25, 26, 0.4]]);
    if (f === "A") { const r = go(t, heart - 0.2, 0.56, 0.08); return { ...base, fist: [lerp(200, 214, r), lerp(1850, 1330, r) + 5 * wave(t, 3.4)], lean: 1.2 * wave(t, 3.7) + 1.4 * r, look, yaw, pitch: 2 + 2 * wave(t, 2.9), blink: Math.max(bb, 0), expr: "serious", talk: x.talk("L19", t) }; }
    return { ...base, open: clamp((t - melt + 0.05) / 0.55), look, yaw, pitch: track(t, 0, [[once, -5, 0.5]]), lean: track(t, 1, [[melt, -1, 0.5], [once, 2.4, 0.6]]) + 0.6 * wave(t, 3.7), blink: bb, expr: { from: "serious", to: "idea", u: on(t, melt, 0.5) * 0.7 }, talk: x.talk("L19", t),
      jexpr: { from: "puzzled", to: "idea", u: on(t, fat - 0.5, 0.5) }, jlook: track(t, [-0.75, 0.15], [[once + 0.35, [0.85, -0.35], 0.2]]), jyaw: track(t, -64, [[once + 0.45, 14, 0.7]]), jpitch: track(t, 4, [[once + 0.45, -4, 0.6]]), jlean: 0.8 * wave(t, 4.1) + track(t, -1, [[once + 0.5, 2, 0.8]]), jblink: Math.max(jb, bump(t, once + 0.45)) };
  }
  if (n === 18) { const a = L("L20", 0), h = on(t, a - 0.42, 0.22); return { ...base, look: [lerp(0.25, 0.05, h), lerp(0.95, -0.02, h)], pitch: track(t, 15, [[a - 0.34, 1, 0.5]]), yaw: track(t, 24, [[a - 0.34, 7, 0.55]]), lean: 0.9 * wave(t, 3.8) + track(t, 1.5, [[a - 0.24, 0, 0.6]]), blink: t < a + 0.1 ? bump(t, a - 0.45) : jb * 0.9, shine: on(t, a - 0.3, 0.25) * (1 - clamp((t < a + 0.1 ? bump(t, a - 0.45) : jb) * 2)), expr: { from: { name: "hungry", open: 0.62 }, to: "idea", u: on(t, a - 0.36, 0.4) }, talk: x.talk("L20", t) }; }
  if (n === 19) {
    const C = c.candles, lit = C.map((a) => 1 - on(t, a - 0.02, 0.35));
    if (f === "A" || f === "C") { const i = f === "C" ? 4 : t < C[1] - 0.24 ? 0 : 1, a = C[i], d0 = a - 0.21, drop = (t - d0) / 0.35, landed = drop >= 1, first = i === 1 ? 1 : 0; return { ...base, lit, i, drop: clamp(drop), fat: 0.72 + 0.056 * (i + on(t, a + 0.3, 1)), wicks: i, melt: landed ? clamp((t - d0 - 0.35) / (i === 0 ? 0.35 : 0.6)) * (i === 0 ? 1 : 1) : undefined, hiss: on(t, a, 0.15) * (1 - on(t, a + 0.3, 0.7)) + first * 0 }; }
    const a3 = C[2], a4 = C[3], over = [902, 790], r3 = [902, 800], take = [420, 1235];
    const hand = track(t, [760, 960], [[a3 - 0.5, r3, 0.32, 0.03], [a3 + 0.02, take, 0.4, 0.03], [a4 - 0.44, r3, 0.38, 0.03], [a4 + 0.05, [720, 1010], 0.4, 0.05]]), rel = Math.max(on(t, a3 - 0.16, 0.1) * (1 - on(t, a3 + 0.12, 0.26)), on(t, a4 - 0.16, 0.1)), took = a3 + 0.4;
    const inHand = t < a3 - 0.1 || (t >= took && t < a4 - 0.1), falls = []; for (const a of [a3, a4]) { const v = (t - a + 0.1) / 0.22; if (v >= 0 && v < 1) falls.push([r3, v]); }
    return { ...base, lit, dark: 1 - lit.reduce((p, q) => p + q, 0) / 5, stove: 0.55 + 0.45 * on(t, a3, 1.2), hand, hang: lerp(-20, 14, clamp((hand[0] - 380) / 500)), release: 0.68 + 0.14 * rel, inHand, no: t < a3 ? 2 : 3, falls,
      look: track(t, [0.8, -0.3], [[a3 + 0.0, [-0.8, 0.55], 0.16], [a4 - 0.42, [0.85, -0.25], 0.16]]), yaw: track(t, 6, [[a3 + 0.08, -52, 0.36], [a4 - 0.36, 8, 0.36]]), pitch: track(t, 4, [[a3 + 0.08, 10, 0.36], [a4 - 0.36, 4, 0.36]]), lean: track(t, 4, [[a3 + 0.04, -2, 0.4], [a4 - 0.38, 5, 0.38]]), blink: Math.max(bump(t, a3 + 0.1), bump(t, a4 + 0.12)), jexpr: "serious", talk: 0,
      bhand: track(t, [330, 1500], [[a3 - 0.35, [402, 1250], 0.4], [took + 0.02, [340, 1500], 0.45]]), bcandle: t < took, blean: 1.2 * wave(t, 3.7) + 1, bexpr: { from: "serious", to: "afraid", u: 0.35 + 0.3 * on(t, a4, 0.4) }, blook: track(t, [0.8, -0.35], [[a3 + 0.05, [0.7, 0.4], 0.18], [a4 - 0.35, [0.85, -0.35], 0.18]]), byaw: track(t, 26, [[a3 + 0.1, 34, 0.4], [a4 - 0.3, 28, 0.4]]), bpitch: track(t, -3, [[a3 + 0.1, 5, 0.4], [a4 - 0.3, -3, 0.4]]), bblink: bump(t, a3 + 0.55), btalk: x.talk("L21", t) };
  }
  if (n === 20) {
    const a = c.lid, P = [600 + 0.2 * 365, 1255 + 1.42 * 365], h = go(t, a + 0.32, 0.5, 0.05), pr = go(t, a - 0.14, 0.18, 0.05), kY = P[1] - 330 + 62 * pr, hold = on(t, a + 0.55, 0.4);
    return { ...base, pot: P, breath: 0.5 + 0.5 * wave(Math.min(t, a + 0.7), 1.5), lid: 0.35 + 0.65 * clamp(pr), hug: clamp(h), hn: mixv([P[0] - 70, kY], [P[0] - 78, P[1] - 82], h), hf: mixv([P[0] + 60, kY], [P[0] + 88, P[1] - 170], h), lean: track(t, 4, [[a - 0.1, 7, 0.2], [a + 0.3, 1.5, 0.5]]) + 0.4 * wave(t, 4.3) * (1 - 0.7 * hold), pitch: track(t, 15, [[a + 0.42, -2, 0.45]]), yaw: track(t, 0, [[a + 0.42, -58, 0.5]]), roll: track(t, 4, [[a + 0.45, -5, 0.5]]), look: track(t, [0.1, 0.9], [[a + 0.3, [-0.85, -0.25], 0.16], [a + 1.15, [-0.95, -0.55], 0.16]]), blink: bump(t, a + 0.32), jexpr: { from: "stubborn", to: "listening", u: on(t, a + 0.35, 0.3) },
      blean: 1 + 0.7 * wave(t, 3.9) * (1 - 0.7 * hold), blook: track(t, [0.75, 0.6], [[a + 0.42, [-0.7, -0.3], 0.16], [a + 1.2, [0.85, -0.4], 0.2]]), byaw: track(t, 6, [[a + 0.52, -48, 0.5], [a + 1.28, -26, 0.5]]), broll: track(t, 10, [[a + 0.52, 3, 0.5]]), bpitch: track(t, 8, [[a + 0.5, -4, 0.5]]), bblink: bump(t, a + 0.45), bexpr: { from: "serious", to: "afraid", u: on(t, a + 0.45, 0.35) } };
  }
  if (n === 21) {
    const o = c.blink, h = L("L22", 0), l = L("L22", 3), b2 = l - 0.62, st = go(t, o + 0.12, 0.28, 0.2), bl = bump(t, b2, 9);
    return { ...base, lid: on(t, o - 0.02, 0.34) * (1 - bl) * (1 - 0.08 * on(t, h, 0.5)), look: track(t, [0, 0.35], [[o + 0.42, [-0.3, 0.55], 0.35], [b2 + 0.3, [0.3, 0.55], 0.4], [l + 0.15, [-0.25, 0.6], 0.4]]), smile: 0.85 * on(t, h + 0.05, 0.55) + 0.15 * on(t, l, 0.4), jx: -10 * st, bx: -14 * st, jy: 16 * st + 1.2 * wave(t, 3.1), jl: 0.8 * wave(t, 4.2) - 2.4 * st, bl: -5 * st + 0.7 * wave(t, 3.6, 1), jr: 5 * st, br: -8 * st - 3 * on(t, h + 0.4, 0.5) };
  }
  if (n === 22) {
    if (f === "A") { const d = c.doorBreak, k = clamp((t - d) / 0.5), sh = t < d ? 0 : Math.exp(-(t - d) * 9) * 16; return { ...base, broken: t < d ? 0 : 0.04 + 0.96 * (1 - (1 - k) ** 2.4), reach: clamp((t - c.armIn[0] + 0.04) / 0.82), palm: [800, 1580 - 20 * on(t, 71.1, 0.3)], snow: on(t, d, 0.12), shake: [sh * Math.sin((t - d) * 62), sh * Math.cos((t - d) * 51)].map((v) => (fu(t, x) > 0.02 ? v / Math.max(0.02, ez(fu(t, x))) : 0)) }; }
    const a = c.armIn[1], g = c.boyLetGo, no = L("L23", 0), thin = L("L23", 2), ring = go(t, a - 0.16, 0.32, 0.05) * (1 - on(t, g, 0.24)), fe = on(t, a + 0.2, 0.15) * (1 - on(t, g - 0.15, 0.15)) * wave(t, 0.42), pat = Math.sin(Math.PI * clamp((t - g - 0.12) / 0.17));
    return { ...base, ring: clamp(ring), r: 118 - 7 * fe, off: [track(t, -95, [[a - 0.2, 0, 0.3], [g, -36, 0.26]]) + 10 * pat, track(t, 0, [[g, 6, 0.3]])], sink: track(t, 0, [[a - 0.04, -10, 0.2, 0.1], [g + 0.02, 8, 0.24, 0.12]]), lean: track(t, 0, [[a - 0.05, 3, 0.2, 0.15], [g + 0.12, 2, 0.12], [g + 0.26, -0.5, 0.2]]) + 0.4 * wave(t, 1.3), expr: { from: "shock", to: "afraid", u: on(t, no + 0.15, 0.5) * 0.7 }, look: track(t, [-0.7, 0.1], [[a + 0.1, [-0.5, 0.8], 0.14], [no + 0.1, [-0.6, -0.5], 0.18], [g + 0.05, [0.7, -0.05], 0.16]]), yaw: track(t, -18, [[a + 0.15, -8, 0.25], [no + 0.2, -22, 0.35], [g + 0.1, 16, 0.2]]), pitch: track(t, -6, [[a + 0.15, 6, 0.22], [no + 0.2, -10, 0.3]]), blink: bump(t, thin) };
  }
  if (n === 23) {
    const [a, b] = c.grab, l = 75.2, up = t < l ? 0 : 70 * ez((t - l) / (2.2 * (x.t1 - l))) * 2, th = L("L24", 0), yo = L("L24", 1);
    return { ...base, ring: clamp(on(t, a - 0.06, b - a + 0.06)), r: 1.12 - 0.12 * go(t, a, b - a, 0.1) - 0.02 * wave(t, 1.6) * on(t, b, 0.3), off: [track(t, -100, [[a - 0.1, 0, b - a, 0.03]]), 0], up, sx: track(t, 0, [[b - 0.12, 9, 0.22, 0.15]]), sway: 0.25 * wave(t, 1.9) + 0.9 * on(t, l, 0.3) * wave(t - l, 1.1), lean: track(t, 0, [[b - 0.14, 2.4, 0.25, 0.15], [l, -1.5, 0.3]]) + 0.3 * wave(t, 3.1), expr: { from: "shock", to: "afraid", u: on(t, b, 0.4) * 0.8 }, look: track(t, [-0.8, 0.1], [[a + 0.1, [-0.3, 0.9], 0.14], [th + 0.35, [-0.8, -0.45], 0.2], [l - 0.12, [0.1, 0.95], 0.14]]), yaw: track(t, -48, [[a + 0.15, -26, 0.25], [th + 0.42, -60, 0.4], [l - 0.04, -30, 0.3]]), pitch: track(t, -4, [[a + 0.15, 9, 0.25], [th + 0.42, -10, 0.4], [l - 0.04, 12, 0.3]]), blink: Math.max(bump(t, th + 0.3), bump(t, yo + 0.3)) };
  }
  if (n === 29 && f === "A") {
    const a = c.lookLake, v = c.turnFrame;
    return { ...base, sink: go(t, a + 0.62, 0.7, 0.05), lean: 0.5 * wave(t, 3.6), yaw: track(t, 196, [[a, 166, 0.5], [v, 118, 0.46]]), pitch: track(t, 0, [[a + 0.62, 8, 0.7]]), expr: "understands", look: track(t, [-0.4, 0], [[v - 0.1, [0.8, 0.1], 0.16]]), jlean: 0.7 * wave(t, 4), jexpr: { from: "smallSmile", to: "puzzled", u: on(t, a + 0.9, 0.4) }, jlook: [-0.85, -0.1], jyaw: -30 + 3 * wave(t, 3.3), jblink: jb };
  }
  if (n === 29 || n === 30) {
    const a = c.knife, s0 = L("L30", 0), bB = n === 30 && f === "B", sd = c.smileDies, die = clamp((t - sd[0]) / (sd[1] - sd[0]));
    const lay = go(t, a - 0.4, 0.42, 0.03), low = n === 29 ? [592 + 7 * wave(t, 3.3), 1560 + 6 * wave(t, 2.7)] : null;
    const s = { ...base, ash: 0.3 + 0.45 * (bB ? ez((t - sd[0] + 0.1) / 0.9) : 0), jx: 738, dx: 318, low, lowAng: 96 + 2 * wave(t, 3.1), lay: clamp(lay, 0, 1.04), cut: on(t, a + 0.45, 0.5), dlean: 0.5 * wave(t, 3.7) + (n === 30 ? 1.5 * on(t, a - 0.4, 0.6) : 0), bro: n === 30 && !bB, bx: 118, lift: 0.5 + 0.5 * wave(t, 1.3) * 0.6 + 0.2, btalk: x.talk("L31", t),
      jexpr: { from: "smallSmile", to: n === 30 ? "tender" : "relieved", u: on(t, a, 0.4) }, jlook: n === 29 ? track(t, [-0.8, 0.2], [[s0 + 1.0, [0.1, 0.1], 0.2]]) : [0.05, bB ? 0.15 : -0.15], jyaw: n === 29 ? track(t, -30, [[s0 + 1.05, -4, 0.5]]) : -4 + 2 * wave(t, 3.9), jpitch: n === 29 ? track(t, 4, [[s0 + 1.05, -3, 0.5]]) : -3, jblink: jb };
    if (n === 29) return { ...s, expr: { from: "understands", to: "forcedSmile", u: on(t, x.f0 + 0.1, 0.55) }, look: track(t, [-0.75, -0.05], [[x.f0 + 0.02, [0.8, 0.0], 0.2], [s0 + 1.5, [0.75, -0.35], 0.2]]), yaw: track(t, -44, [[x.f0 + 0.05, 4, 0.5]]), pitch: track(t, 5, [[x.f0 + 0.1, 0, 0.5]]), roll: 0.8 * wave(t, 4.1), blink: bump(t, x.f0 + 0.12), talk: x.talk("L30", t) };
    if (!bB) return { ...s, expr: { from: "forcedSmile", to: "loving", u: on(t, x.f0, 0.6) }, look: track(t, [0.8, -0.4], []), yaw: 2, pitch: -4, roll: 0.8 * wave(t, 4.1), blink: 0, talk: 0 };
    return { ...s, expr: { name: "smileDies", u: die }, mark: 1, look: [lerp(0.8, 0.95, ez(die * 2)), lerp(-0.45, 0.05, on(t, sd[0] + 0.3, 0.3))], yaw: track(t, 2, [[sd[0] + 0.45, 9, 0.5]]), pitch: track(t, -4, [[sd[0] + 0.5, 3, 0.6]]), roll: 0.5 * wave(t, 4.1), blink: 0, talk: 0 };
  }
  if (n === 31) {
    if (f === "A") { const a = L("L32", 0); return { ...base, dy: 6 * wave(t, 3.4) + 8 * on(t, x.f0 + 0.1, 1), lean: 0.5 * wave(t, 4.4), expr: { from: "grief", to: "controlledFear", u: 0.35 + 0.65 * on(t, x.f0, 0.3) }, look: track(t, [0.35, 0.75], [[x.f0 + 0.03, [0.62, 0.3], 0.16]]), yaw: track(t, 2, [[x.f0 + 0.12, 7, 0.45], [a + 1.25, 4, 0.4]]), pitch: track(t, 7, [[x.f0 + 0.12, 1, 0.45]]) + 0.6 * wave(t, 2.9), talk: x.talk("L32", t) }; }
    const a = L("L33", 0), all = L("L33", 4); return { ...base, lift: clamp((t - a + 0.12) / 0.5), raise: go(t, a - 0.06, 0.42, 0.08), hop: -14 * Math.sin(Math.PI * clamp((t - a) / 0.3)) - 9 * Math.sin(Math.PI * clamp((t - all) / 0.26)), expr: { from: "proud", to: "laughing", u: on(t, all + 0.12, 0.3) }, look: [-0.55, -0.1], yaw: -44 + 4 * wave(t, 1.7), blink: bb, talk: x.talk("L33", t), lean: 0.4 * wave(t, 3.9) - on(t, a + 0.1, 0.4), dyaw: track(t, 142, [[a + 0.02, 150, 0.4]]) };
  }
  return base;
}
// one deliberate blink from time a over f frames
function bump(t, a, f = 8) { const v = (t - a) * 30 / f; return v <= 0 || v >= 1 ? 0 : v < 0.4 ? ez(v / 0.4) : 1 - ez((v - 0.45) / 0.55); }

export function shot(n, t, x) {
  if (n === 32) return bowlJosie(t, x);
  MOOD = [x.mood, x.moodB, x.moodU];
  const s = stateOf(n, t, x), A = x.framing === "A";
  switch (n) {
    case 16: return A ? f16A(s) : f16B(s);
    case 17: return A ? f17A(s) : f17B(s);
    case 18: return f18(s);
    case 19: return x.framing === "B" ? f19B(s) : f19pot(s);
    case 20: return f20(s);
    case 21: return f21(s);
    case 22: return A ? f22A(s) : f22B(s);
    case 23: return f23(s);
    case 29: return A ? f29A(s) : cam(morningFrame(s), s.u, 1.34, 1.4, [560, 1010], [0, 0]);
    case 30: return A ? cam(morningFrame(s), s.u, 1, 1.04, [640, 860]) : cam(morningFrame(s), s.u, 1.615, 1.68, [704, 655], [0, 0]);
    case 31: return A ? f31A(s) : f31B(s);
  }
}
