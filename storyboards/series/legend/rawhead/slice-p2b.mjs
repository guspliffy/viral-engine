// Rawhead slice P2b: shot 13 (13a 41.30-43.55, 13b 43.55-45.55) and 14 (45.55-47.95). SHOT-SPEC-P2 lines 87-139.
// Granny kneels by the bed (436, 312) as in 11/12, L hand on Tom's hair, R on the quilt edge. L12 "He only takes liars, Tom. Anything you
// want to tell me?" = x.talk("L12", t) on her mouth for 13a and 13b (Tom silent: L13 is narration). 13a/13b: bedSide close two-shot, her head
// turns back to Tom on "Tom.", 13b centred on her face waiting; 14: Tom's quilt rises to the nose, eyes slide to the cupboard, her hand to the crown.
import * as RS from "../../../../tools/svg2d/lib/legend-rawhead-sets.mjs";
import * as RF from "../../../../tools/svg2d/lib/legend-rawhead-furniture.mjs";
import * as RG from "../../../../tools/svg2d/lib/legend-rawhead-furniture2.mjs";
import { LK, threatOf, LT, pools } from "../../../../tools/svg2d/lib/legend-rawhead-look.mjs";
import { candleBrass } from "../../../../tools/svg2d/lib/legend-rawhead-props.mjs";
import { granny, tom, drawPerson, tomPillow } from "../../../../tools/svg2d/lib/legend-rawhead-people.mjs";
import { armTo } from "../../../../tools/svg2d/lib/legend-rawhead-actions.mjs";
import { actor } from "../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { resetIds as stockReset } from "../../../../tools/svg2d/lib/folklore/stock/stock.mjs";
import { logSurface } from "../../../../tools/svg2d/lib/contacts.mjs";

const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = (u) => { u = cl(u); return u * u * (3 - 2 * u); };
const lerp = (a, b, u) => a + (b - a) * u;
const T13 = 41.30, T13B = 43.55, T14 = 45.55, T_END = 47.95, T_STOP = 39.61;   // board seconds (timing.json / spec)
const GK = [436, 312], GYAW = 120, HAIR = [451, 352, 52], QUILT_EDGE = [430, 322, 40], TOM_HEAD = [451, 356, 50], LEDGE = [456, 330, 60], HH = 25.5;

// ------------------------------------------------------------------------------------------------ cast (one each, built once)
const GR = granny("granny"), TM = tom("tom");
const GA = actor(GR, { dir: 1 });
const KN = GA.kneel(8), KNEEL_AT = 0.45 + 1.6 + 0.4;
const hold = (Y) => ({ name: "kneelhold", dur: 5, at: () => { const s = KN.at(KNEEL_AT); return { ...s, pose: structuredClone(s.pose), Y, x: 0 }; } });
const screenYaw = (c, worldYaw) => 180 - (worldYaw - c.v.yaw);

// the three views: 13a (close two-shot), 13b (on her face), 14 (bedSide push + drift C x +10)
const PP = JSON.parse(process.env.P2B_PP || "[[790,1140],[988,1283],[640,1060]]");   // principal point per view (frames the faces where the spec says)
const CAM_13A = (u) => RS.cam("bedSide", u, { C: [275, 350, 85], push: [2000, 2080], drift: null, cx: PP[0][0], cy: PP[0][1] });
const CAM_13B = (u) => RS.cam("bedSide", u, { C: [275, 350, 85], push: [2600, 2680], drift: null, cx: PP[1][0], cy: PP[1][1] });
const CAM_14 = (u) => RS.cam("bedSide", u, { push: [1500, 1580], drift: [10, 0, 0], cx: PP[2][0], cy: PP[2][1] });
const sub = (t) => (t < T13B ? "a" : t < T14 ? "b" : "c");
const CAMS = { a: [CAM_13A, T13, T13B], b: [CAM_13B, T13B, T14], c: [CAM_14, T14, T_END] };
const camOf = (t) => { const [f, a, b] = CAMS[sub(t)]; return f(cl((t - a) / (b - a))); };

// the hand on the hair (cm offset, plan x = along the hair; z up): frozen at the hum's stop value, stroke resumes 41.8 (+-4 cm, 0.4 Hz),
// slows to rest by 43.55, still in 13b, slides to the crown 46.9-47.4, lifts 3 cm 47.5 and starts back (ends 47.95)
const S0 = (() => { const tau = (T_STOP - 0.1 - 36.25) + 0.1 * 0.5; return 6 * Math.sin(2 * Math.PI * 0.5 * tau); })();
function handOff(t) {
  let x = 0, z = 0;
  if (t < 43.55) {
    const r = ease((t - 41.8) / 0.3), amp = 4 * (1 - ease((t - 43.1) / 0.45));
    x = t < 41.8 ? S0 : S0 * (1 - r) + amp * Math.sin(2 * Math.PI * 0.4 * (t - 41.8)) * r;
  } else {
    x = 0.3 * Math.sin(2 * Math.PI * 0.25 * (t - 43.55));
    x += 5 * ease((t - 46.9) / 0.5) - 3 * ease((t - 47.5) / 0.45);
    z = 3 * ease((t - 47.5) / 0.3);
  }
  return [x, z];
}

function figTarget(cf, P) {
  const O = cf.project([GK[0], GK[1], 0]), S = cf.project(P), k = O.s * HH;
  return (c) => c.toFig([(S.x - O.x) / k, (O.y - S.y) / k, (O.z - S.z) / HH]);
}
const ARMS = {};
function armsFor(key) {
  if (ARMS[key]) return ARMS[key];
  const [camF, t0, t1] = CAMS[key], camAt = (t) => camF(cl((t - t0) / (t1 - t0)));
  const Y = screenYaw(camAt(t0), GYAW), host = hold(Y);
  const tgtL = (t, c) => { const [dx, dz] = handOff(t); return figTarget(camAt(t), [HAIR[0] + dx, HAIR[1], HAIR[2] + dz])(c); };
  const tgtR = (t, c) => figTarget(camAt(t), QUILT_EDGE)(c);
  const L = armTo(GA, host, "L", (u, c) => tgtL(u + t0, c), { pose: "hold", ramp: 0, vmax: 90 });
  const R = armTo(GA, L, "R", (u, c) => tgtR(u + t0, c), { pose: "open", ramp: 0 });
  return (ARMS[key] = { clip: R, Y, t0 });
}

// ------------------------------------------------------------------------------------------------ frame helpers
function setUp(t, shot) { RS.resetIds(); RF.resetIds(); RG.resetIds(); stockReset(); LK.mood(threatOf(shot, t)); }
const pool = (c, t) => pools(LK, c, t, [{ light: "fire", plan: RF.FIRE_AT }, { light: "candleGran", plan: [LEDGE[0], LEDGE[1], LEDGE[2] + 22] }]);
const furniture = (c, t) => RF.rug(c, {}) + RF.hearth(c, t, { fire: LT.level("fire", t) }) + RF.stool(c, {}) + RF.beamHerbs(c, t, {});
const blinkAt = (t, list) => (list.some((b) => t >= b && t < b + 0.12) ? 1 : 0);

// Tom: 13 head turns back 25 -> 0 over 41.4-41.9 (eyes on Granny, look -0.5, worried talk 0.15, blink 42.2/44.8), 14 quilt rise 45.75 (0.5 s),
// on Granny 45.55-45.75, fear eyes 45.85, irises slide to the cupboard (look 1) by 46.3
function tomHead(c, t, shot) {
  const O = c.project(TOM_HEAD), k = O.s * 24;
  const turn = 25 * (1 - ease((t - 41.4) / 0.5));
  let e, rise = 1e9;
  if (shot === 13) e = { state: "talk", talk: 0.15, look: -0.5, blink: blinkAt(t, [42.2, 44.8]) };
  else { rise = 45.75; e = t < 45.85 ? { state: "talk", talk: 0.12, look: -0.5, blink: 0 } : { state: "fear", talk: 0, look: lerp(-0.5, 1, ease((t - 45.75) / 0.55)), blink: 0 }; }
  const breath = shot === 13 ? 0.008 : 0.01;
  return { svg: tomPillow(t, { person: TM, x: O.x, y: O.y, k, dir: 1, door: 1, turn: shot === 13 ? turn : 0, turnAt: -10, turnDur: 0.01, rise, riseDur: 0.5, expr: e, breath }), at: O, k };
}

function grannyFig(t, c, X) {
  const key = sub(t), [, a] = CAMS[key], A = armsFor(key), O = c.project([GK[0], GK[1], 0]), k = O.s * HH;
  const s = A.clip.at(cl(t - a, 0, 4.9)), pose = s.pose, Y = A.Y;
  // head (screen yaw): 13a turns from the door (-3) back to Tom (22) 41.3-41.6; then on Tom's eyes; 13b tilt 4 deg toward him 45.05-45.45
  const toTom = ease((t - 41.3) / 0.3), headYaw = lerp(-3, 22, toTom), look = lerp(-0.8, 0.5, toTom);
  const tilt = 1.5 + 4 * ease((t - 45.05) / 0.4);
  const talk = X.talk("L12", t);
  pose.head = { yaw: headYaw - Y, tilt, nod: 7 };
  pose.expr = { state: "talk", talk, look, blink: blinkAt(t, [42.4, 45.3]) };
  // breath; 14: small exhale 46.4 (shoulders drop 1 cm over 0.5 s)
  const ex = ease((t - 46.4) / 0.5) * (1 - ease((t - 46.95) / 0.6));
  pose.breath = cl(0.5 + 0.5 * Math.sin((t - T13) * 2 * Math.PI / 3.8) - 0.5 * ex);
  const at = { x: O.x, y: O.y, k, yaw: Y, on: "floor" };
  logSurface({ id: "floor", a: [0, O.y], b: [1080, O.y] });
  const R = GR.fig.solve(pose, at);
  X.face(R.head.x, R.head.y, 0.55 * k);
  return { svg: drawPerson(GR, pose, at), head: R.head };
}

function candleOnLedge(c, t) {
  const sf = RG.furnSurfaces(c).ledge, P = c.project(LEDGE);
  return candleBrass({ id: "brass", k: P.s, t, state: "lean", leanDeg: 0, on: sf, s: 0.5 });
}

function frame(t, X, shot, seed) {
  setUp(t, shot);
  const c = camOf(t), r = RS.room(LK, c, t, { crack: 0.35 });
  let s = LK.defs() + r.back + furniture(c, t) + RG.bed(c, { layer: "back" });
  s += candleOnLedge(c, t) + pool(c, t);
  const th = tomHead(c, t, shot);
  s += th.svg + RG.bedCover(c, {});
  s += grannyFig(t, c, X).svg;
  X.face(th.at.x, th.at.y, 0.6 * th.k);
  return s + LK.grade() + LK.vignette() + LK.grain(seed);
}

export const shots = [{ shot: 13, draw: (t, X) => frame(t, X, 13, 13) }, { shot: 14, draw: (t, X) => frame(t, X, 14, 14) }];
