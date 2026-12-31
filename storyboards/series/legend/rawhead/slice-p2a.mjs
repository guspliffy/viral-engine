// Rawhead slice P2a: shots 11 (11a 36.25-38.45, 11b 38.45-40.30) and 12 (40.30-41.30). SHOT-SPEC-P2 lines 34-84.
// Granny kneels by the bed (436, 312) facing 120, L hand strokes Tom's hair, R hand on the quilt edge; hums closed-mouth to 39.61
// (x.speaking(t).open), stops, both turn to the door. Shot 12 = bedToDoor POV (nobody drawn), door crack breathing, the flame lean in the pool.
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
const D2R = Math.PI / 180;
const T0 = 36.25, T_CUT = 38.45, T_END = 40.30, T_12 = 41.30, T_STOP = 39.61;   // board seconds (timing.json / spec)
const GK = [436, 312], GYAW = 120, HAIR = [451, 352, 52], QUILT_EDGE = [430, 322, 40], TOM_HEAD = [451, 356, 50], LEDGE = [456, 330, 60], HH = 25.5;

// ------------------------------------------------------------------------------------------------ cast (one each, built once)
const GR = granny("granny"), TM = tom("tom");
const GA = actor(GR, { dir: 1 });
const KN = GA.kneel(8), KNEEL_AT = 0.45 + 1.6 + 0.4;   // kneel clip; the pose after the sink is complete (held)
// the kneeling pose held for ever, body yaw Y (screen deg)
const hold = (Y) => ({ name: "kneelhold", dur: 5, at: () => { const s = KN.at(KNEEL_AT); return { ...s, pose: structuredClone(s.pose), Y, x: 0 }; } });

// screen yaw of a world facing (0 east, 90 south) for a camera yaw: facing the camera = 0, facing screen right = +90
const screenYaw = (c, worldYaw) => 180 - (worldYaw - c.v.yaw);

// stroke offset (cm along plan x) of Granny's hand on the hair: 0.5 Hz +-6 cm from 36.25, frozen at the stop (3 f decel ending at 39.61)
const STROKE_A = 6, DEC = 0.1;
const strokeTau = (t) => (t < T_STOP - DEC ? t - T0 : (T_STOP - DEC - T0) + (DEC * ((t - (T_STOP - DEC)) / DEC - ((t - (T_STOP - DEC)) / DEC) ** 2 / 2)));
const strokeAt = (t) => STROKE_A * Math.sin(2 * Math.PI * 0.5 * strokeTau(cl(t, T0, T_STOP)));

// the two views of the kneeling pair: 11a (bedSide, push) and 11b (close)
const CAM_A = (u) => RS.cam("bedSide", u, { push: [1150, 1250], yaw: -1, pitch: 6 });
const CAM_B = (u) => RS.cam("bedSide", u, { push: [2700, 2800], C: [275, 350, 85], drift: null, yaw: -4, pitch: 4 });
const camOf = (t) => (t < T_CUT ? CAM_A(cl((t - T0) / (T_CUT - T0))) : CAM_B(cl((t - T_CUT) / (T_END - T_CUT))));

// figure-space target of a plan point: screen offset from Granny's origin in head heights, depth by the camera's z
function figTarget(cf, P) {
  const O = cf.project([GK[0], GK[1], 0]), S = cf.project(P), k = O.s * HH;
  return (c) => c.toFig([(S.x - O.x) / k, (O.y - S.y) / k, (O.z - S.z) / HH]);
}
// Granny's two arms for a sub-shot (cache by camera key): L on the hair (stroke), R on the quilt edge
const ARMS = {};
function armsFor(key, camAt, t0, t1) {
  if (ARMS[key]) return ARMS[key];
  const Y = screenYaw(camAt(t0), GYAW), host = hold(Y);
  const cfAt = (t) => camAt(t);
  const tgtL = (t, c) => { const cf = cfAt(t), p = [HAIR[0] + strokeAt(t), HAIR[1], HAIR[2]]; return figTarget(cf, p)(c); };
  const tgtR = (t, c) => figTarget(cfAt(t), QUILT_EDGE)(c);
  // time inside the clip is local; the target needs board time: the clip starts at t0 (the table is built over local 0..dur at 1/60 s)
  const L = armTo(GA, host, "L", (u, c) => tgtL(u + t0, c), { pose: "hold", ramp: 0, vmax: 90 });
  const R = armTo(GA, L, "R", (u, c) => tgtR(u + t0, c), { pose: "open", ramp: 0 });
  return (ARMS[key] = { clip: R, Y, t0 });
}

// ------------------------------------------------------------------------------------------------ one frame helpers
function setUp(t, shot, c) { RS.resetIds(); RF.resetIds(); RG.resetIds(); stockReset(); LK.mood(threatOf(shot, t)); }
const candleLean = (t) => (t < 40.1 ? 0 : -25 * ease((t - 40.1) / 0.5));   // flame leans screen-left toward the door from 40.1 (11b), full 40.9
function pool(c, t, planLean = 0) {
  const lean = planLean;
  return pools(LK, c, t, [{ light: "fire", plan: RF.FIRE_AT }, { light: "candleGran", plan: [LEDGE[0] - 5 * lean, LEDGE[1] - 7.5 * lean, LEDGE[2] + 22] }]);
}
function furniture(c, t) {
  return RF.rug(c, {}) + RF.hearth(c, t, { fire: LT.level("fire", t) }) + RF.stool(c, {}) + RF.beamHerbs(c, t, {});
}

// Tom's head: lids (blink = 1 - open), look target, turn to the door (25 deg) 39.8-40.3
function tomHead(c, t, shot) {
  const O = c.project(TOM_HEAD), k = O.s * 24;
  const eyes = t < 37.3 ? 0 : t < 38.3 ? 0.3 * ease((t - 37.3) / 1.0) : t < 39.65 ? 0.3 : 0.3 * (1 - cl((t - 39.65) / (4 / 30)));
  const look = t < 37.3 ? 0.6 : 0.6;
  const e = { state: "calm", look, blink: eyes };
  return { svg: tomPillow(t, { person: TM, x: O.x, y: O.y, k, dir: 1, door: 1, turn: 25, turnAt: 39.8, turnDur: 0.5, rise: 1e9, expr: e, breath: 0.006 }), at: O, k };
}

function grannyFig(t, c, shot, X) {
  const key = t < T_CUT ? "a" : "b", camAt = t < T_CUT ? (t2) => CAM_A(cl((t2 - T0) / (T_CUT - T0))) : (t2) => CAM_B(cl((t2 - T_CUT) / (T_END - T_CUT)));
  const [a, b] = t < T_CUT ? [T0, T_CUT] : [T_CUT, T_END];
  const A = armsFor(key, camAt, a, b), O = c.project([GK[0], GK[1], 0]), k = O.s * HH;
  const s = A.clip.at(cl(t - a, 0, 4.9)), pose = s.pose;
  // head: 11a on Tom (screen yaw 20, eyes toward him); 11b: 39.7 eyes to the door, 39.9-40.3 the head turns 25 deg toward it (screen left)
  const Y = A.Y;
  const turn = t < 39.9 ? 0 : ease((t - 39.9) / 0.4);
  const headYaw = lerp(22, -3, turn);   // screen yaw of the head: Tom (screen right) -> the door (screen left, near)
  const look = t < 39.7 ? 0.5 : lerp(0.5, -0.8, ease((t - 39.7) / 0.15));
  const sp = X.speaking(t), hum = t <= T_STOP && sp && sp.id === "HUM" ? sp.open : 0;
  pose.head = { yaw: headYaw - Y, tilt: 2 * Math.sin((t - T0) * Math.PI), nod: 8 };
  pose.expr = { state: "talk", talk: hum, look };
  pose.breath = t > 39.7 && t < 40.3 ? 0 : 0.5 + 0.5 * Math.sin((t - T0) * 2 * Math.PI / 3.8);
  const at = { x: O.x, y: O.y, k, yaw: Y, on: "floor" };
  logSurface({ id: "floor", a: [0, O.y], b: [1080, O.y] });
  const R = GR.fig.solve(pose, at);
  X.face(R.head.x, R.head.y, 0.55 * k);
  return { svg: drawPerson(GR, pose, at), head: R.head };
}

function candleOnLedge(c, t, lean) {
  const sf = RG.furnSurfaces(c).ledge, P = c.project(LEDGE);
  return candleBrass({ id: "brass", k: P.s, t, state: "lean", leanDeg: lean, on: sf, s: 0.5 });
}

// ------------------------------------------------------------------------------------------------ shot 11
function draw11(t, X) {
  setUp(t, 11);
  const c = camOf(t), sub = t < T_CUT ? "a" : "b";
  const r = RS.room(LK, c, t, { crack: 0.35 });
  let s = LK.defs() + r.back + furniture(c, t) + RG.bed(c, { layer: "back" });
  s += candleOnLedge(c, t, candleLean(t));
  s += pool(c, t, Math.min(1, -candleLean(t) / 25));
  const th = tomHead(c, t, 11);
  s += th.svg + RG.bedCover(c, {});
  const g = grannyFig(t, c, 11, X);
  s += g.svg;
  X.face(th.at.x, th.at.y, 0.6 * th.k);
  return s + LK.grade() + LK.vignette() + LK.grain(11);
}

// ------------------------------------------------------------------------------------------------ shot 12 (POV from the bed head, nobody drawn)
function draw12(t, X) {
  setUp(t, 12);
  const u = cl((t - T_END) / (T_12 - T_END)), p = ease(u);
  const c = RS.cam("bedToDoor", u, { push: [1050, 1100] });
  const lean = ease((t - T_END) / 0.6) * (1 - 0.35 * ease((t - 41.1) / 0.2)), breath = 0.35 + 0.05 * Math.sin(Math.PI * cl((t - T_END) / 1.0));
  const r = RS.room(LK, c, t, { crack: breath, lip: 0.45 + 0.35 * lean });
  let s = LK.defs() + r.back + furniture(c, t) + RG.bed(c, { layer: "back" }) + RG.bedCover(c, {});
  s += pool(c, t, lean);
  s += r.inside + r.leaf + r.front;
  return s + LK.grade() + LK.vignette() + LK.grain(12);
}

export const shots = [{ shot: 11, draw: draw11 }, { shot: 12, draw: draw12 }];
