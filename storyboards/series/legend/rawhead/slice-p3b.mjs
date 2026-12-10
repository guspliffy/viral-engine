// Rawhead slice P3-B: shot 23 (23a 67.35-69.80, 23b 69.80-71.46) and 24a (71.46-73.40). SHOT-SPEC-P3 lines 60-104.
// 23a  Granny comes down the flight (landing -> tread 9 -> 8) toward the hand, candle out, shouting L21 (mouth = x.talk("L21", t)); camera landingUp.
// 23b  ankle crop: the arm "hold" on Tom's ankle, the four nails lift 1 cm on "broke" (70.10), Granny's shoe lands on tread 7 at top right (71.05).
// 24a  granClose: Granny's face, fear, eyes on the hand (down-left), candle under the chin. L22 is narration: her mouth stays shut (a 0.05 tremble 72.9-73.4).
// The export for shot 24 is { shot: 24, part: "a", draw } and the draw returns "" after 73.40 (24b / 24c belong to slice p3c).
// Candle hand: CANDLE_SIDE below (slice notes: LEFT; SHOT-SPEC-P3 says R). The free hand is on the rail (the other side).
import * as RS from "../../../../tools/svg2d/lib/legend-rawhead-sets.mjs";
import * as RA from "../../../../tools/svg2d/lib/legend-rawhead-arm.mjs";
import { LK, threatOf, LT, pools } from "../../../../tools/svg2d/lib/legend-rawhead-look.mjs";
import { resetIds as stockReset } from "../../../../tools/svg2d/lib/folklore/stock/stock.mjs";
import { actor } from "../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { granny, tom, drawPerson } from "../../../../tools/svg2d/lib/legend-rawhead-people.mjs";
import { stairs, armTo, logStairFeet, PRESET, CM } from "../../../../tools/svg2d/lib/legend-rawhead-actions.mjs";
import { candleBrass, LAST } from "../../../../tools/svg2d/lib/legend-rawhead-props.mjs";
import { solve, project } from "../../../../tools/svg2d/lib/kit/skeleton.mjs";

const W = 1080, H = 1920, FPS = 30;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const sm = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const seg = (t, a, b) => sm((t - a) / (b - a));
const lerp = (a, b, u) => a + (b - a) * u;
const D2R = Math.PI / 180;

// ---------------------------------------------------------------- numbers (board seconds, SHOT-SPEC-P3)
const CANDLE_SIDE = "L", RAIL_SIDE = CANDLE_SIDE === "L" ? "R" : "L";
const T23 = 67.35, T23B = 69.80, T24 = 71.46, T24_END = 73.40, T_CLIP = 67.45;   // T_CLIP = the N1 clip's start (0.4 s lead-in before the first lift)
const LANE = 62, LANDING = 236, CMG = CM.elder, CMT = CM.child;
const ANKLE_T = [232, 35, 148], ARM_T0 = 65.33, LIFT_T = 70.10 - ARM_T0;         // Tom's held ankle; the arm beat's own clock starts with 22b
const GO_T = 67.91, LIE_T = 68.97;                                             // head pushes (the words "go" / "lie")

// ---------------------------------------------------------------- cast: Granny on the flight (N1 down, 3 steps), candle arm by N2
const GR = granny("granny"), TM = tom("tom");
const GA = actor(GR, { dir: -1 }), TA = actor(TM, { dir: 1 });
const HOST = stairs(GA, { dir: "down", steps: 3, frames: 32, tempo: "elder", rail: RAIL_SIDE, close: false, from: 10 });
const INFO = HOST.info;
// figure frame -> plan: z along the flight (the landing lip is at zn(1) = plan x 310), y = height above the landing
const planX = (z) => 312.4 - (z - INFO.bz0 - INFO.run) * CMG;
const planOf = (p) => [planX(p[2]), LANE, LANDING + p[1] * CMG];
const CANDLE_TARGET = (t, c) => {
  const tb = t + T_CLIP, f = sm((tb - T23) / 0.4), back = sm((tb - 70.9) / 0.7);
  const a = PRESET.carry(t, c), b = PRESET.forward(t, c), r = [0, 1, 2].map((i) => lerp(lerp(a[i], b[i], f), a[i], back));
  return r;
};
const CLIP = armTo(GA, HOST, CANDLE_SIDE, CANDLE_TARGET, { pose: "hold", holds: "brass", ramp: 0 });
const stateAt = (t) => { const s = CLIP.at(clamp(t - T_CLIP, 0, CLIP.dur)); return { ...s, pose: structuredClone(s.pose) }; };

// ---------------------------------------------------------------- Granny, placed by the head (23a / 23b: the plan point of a figure joint) or by a screen point (24a)
const jointsOf = (pose, P) => solve(pose, P).J;
function granFig(c, t, o) {
  const s = stateAt(t), pose = s.pose, J = jointsOf(pose, GR.fig.P), Y = o.Y;
  pose.head = { yaw: o.headYaw - Y, tilt: o.tilt ?? 0, nod: o.nod ?? 8 };
  pose.expr = o.expr;
  pose.pitch = (pose.pitch ?? 0) + (o.pitch ?? 0);
  pose.breath = o.breath ?? 0.5 + 0.5 * Math.sin(2 * Math.PI * 0.25 * t);
  let at;
  if (o.screen) { at = { x: 0, y: 0, k: o.k, yaw: Y }; const h = project(J.head, at, Y, J.pelvis); at = { ...at, x: o.screen[0] - h[0], y: o.screen[1] - h[1] }; }
  else {
    const anchor = o.anchor === "ankle" ? [(J.ankleL[0] + J.ankleR[0]) / 2, (J.ankleL[1] + J.ankleR[1]) / 2, (J.ankleL[2] + J.ankleR[2]) / 2] : J.head;
    const S = c.project(planOf(anchor)), sA = c.project(planOf([0, J.ankleL[1], J.ankleL[2]])).s, sH = c.project(planOf(J.head)).s;
    const k = (o.anchor === "ankle" ? sA : 0.7 * sH + 0.3 * sA) * CMG, P0 = project(anchor, { x: 0, y: 0, k }, Y, J.pelvis);
    at = { x: S.x - P0[0], y: S.y - P0[1], k, yaw: Y };
  }
  stockReset();
  const hl = (globalThis.__HANDLOG ??= []), n0 = hl.length;
  const R = GR.fig.solve(pose, at);
  const svg = drawPerson(GR, pose, at);
  logStairFeet(GR, pose, at, Y, CLIP);
  const hand = hl.slice(n0).reverse().find((h) => h.owner === `granny.${CANDLE_SIDE}`) ?? null;
  return { svg, hand, head: R.head, k: at.k, at, J, pose, Y };
}
// the lit brass candle in her hand + its pool (flame screen point)
function candle(g, t, id, lean) {
  if (!g.hand) return { svg: "", flame: null };
  const svg = candleBrass({ id, k: g.k / CMG * 1.1, t, state: "lean", leanDeg: lean, hand: { grip: g.hand.grip, ang: 0 }, by: `granny.${CANDLE_SIDE}`, turn: false });
  return { svg, flame: LAST.brass?.flame ?? null };
}
const flamePlan = (g) => { const h = g.pose.hands[CANDLE_SIDE].at; return planOf([h[0], h[1] + 22 / CMG, h[2]]); };

// ---------------------------------------------------------------- frame helpers
function setUp(t, shot) { RS.resetIds(); RA.resetIds(); stockReset(); LK.mood(threatOf(shot, t)); }
const FIRE = { light: "fire", plan: [455, 210, 45] };
const lipOf = (t) => Math.min(1, 0.4 + LT.level("candleGran", t) * 0.3 + LT.level("fire", t) * 0.4);
const finish = (t, shot) => LK.grade() + LK.vignette() + LK.grain(shot * 100 + Math.round(t * FPS) % 97);
const blinkAt = (t, a) => (t >= a && t < a + 4 / FPS ? 1 : 0);
const wordT = (x, id, w, dflt) => { try { const v = x.word(id, w); return Number.isFinite(v) ? v : dflt; } catch { return dflt; } };

// ---------------------------------------------------------------- shot 23a
function shot23a(t, x) {
  setUp(t, 23);
  const p = clamp((t - T23) / (T23B - T23)), c = RS.cam("landingUp", p, { yaw: -38, pitch: -54, push: [1700, 1950] });
  const r = RS.room(LK, c, t, { crack: 0.55, lip: lipOf(t) });
  const goT = wordT(x, "L21", "go", GO_T), lieT = wordT(x, "L21", "lie", LIE_T);
  const push = 4 * (Math.sin(Math.PI * clamp((t - goT) / 0.25)) + Math.sin(Math.PI * clamp((t - lieT) / 0.25)));
  const expr = { state: "stern", talk: x.talk("L21", t), look: 0.45, blink: blinkAt(t, 68.55) };
  const g = granFig(c, t, { Y: -38, headYaw: -22, nod: 10, tilt: 2, pitch: push, expr, breath: 0.5 + 0.5 * Math.sin(2 * Math.PI * 0.6 * t) });
  x.face(g.head.x, g.head.y, 0.55 * g.k);
  // flame leans back as she comes down: opposite her screen velocity (lean from the head's screen motion over 1/30 s)
  const g1 = null; void g1;
  const lean = clamp(-6 - 14 * Math.sin(Math.PI * clamp((t - T23) / 2.45)), -30, 30);
  const cd = candle(g, t, "c23", lean);
  const flames = [FIRE];
  let pool = pools(LK, c, t, flames);
  if (cd.flame) pool += pools(LK, { project: () => ({ x: cd.flame[0], y: cd.flame[1], s: g.k / CMG }) }, t, [{ light: "candleGran", plan: [0, 0, 0], r: 85, core: 28 }]);
  return `${LK.defs()}<rect width="${W}" height="${H}" fill="#0c0a0c"/>${r.back}${r.inside}${r.leaf}${pool}${g.svg}${cd.svg}${r.front}${finish(t, 23)}`;
}

// ---------------------------------------------------------------- shot 23b: the ankle crop
const TOM_POSE = TA.rest(0).pose;
function tomLeg(c, t) {
  const A = c.project(ANKLE_T), k = A.s * CMT, Y = 180 - (0 - c.v.yaw);   // Tom's toes point up the flight (east)
  const curl = Math.sin(Math.PI * clamp((t - 70.15) / 0.1)), pose = structuredClone(TOM_POSE);
  for (const S of ["L", "R"]) pose.feet[S] = { ...pose.feet[S], pitch: (pose.feet[S].pitch ?? 0) + (S === "R" ? 12 * curl : 0) };
  const J = jointsOf(pose, TM.fig.P), a0 = project(J.ankleR, { x: 0, y: 0, k }, Y, J.pelvis);
  const breath = 0.35 * Math.sin(2 * Math.PI * 0.3 * t) * A.s, at = { x: A.x - a0[0], y: A.y - a0[1] + breath, k, yaw: Y };
  stockReset();
  const svg = drawPerson(TM, pose, at);
  const top = c.project([ANKLE_T[0], ANKLE_T[1], ANKLE_T[2] + 34]), mid = c.project([ANKLE_T[0], ANKLE_T[1], ANKLE_T[2] + 11]);
  const gid = "p3bg";
  return `<defs><linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="0" y1="${top.y.toFixed(1)}" x2="0" y2="${mid.y.toFixed(1)}"><stop offset="0" stop-color="#000"/><stop offset="1" stop-color="#fff"/></linearGradient>`
    + `<mask id="${gid}m" maskUnits="userSpaceOnUse" x="-2000" y="-2000" width="5000" height="6000"><rect x="-2000" y="-2000" width="5000" height="6000" fill="url(#${gid})"/></mask></defs><g mask="url(#${gid}m)">${svg}</g>`;
}
function shot23b(t, x) {
  setUp(t, 23);
  const p = seg(t, T23B, T24), c = RS.cam("ankle", p, { yaw: -105, pitch: -29, push: [2200, 2350] });
  const r = RS.room(LK, c, t, { crack: 0.55, lip: lipOf(t) });
  const a = RA.arm(LK, c, t - ARM_T0, "hold", { ankle: ANKLE_T, lift: LIFT_T, crack: 0.55, rim: 0.7 });
  const expr = { state: "stern", talk: x.talk("L21", t), look: 0.45 };
  const g = granFig(c, t, { Y: -105, headYaw: -105, nod: 8, expr, anchor: "ankle" });   // her feet only (the body is above the frame)
  // the candle is off frame top: its pool follows the flame's plan point down the flight
  const fp = flamePlan(g);
  const pool = pools(LK, c, t, [FIRE, { light: "candleGran", plan: fp, r: 120, core: 45 }]);
  return `${LK.defs()}<rect width="${W}" height="${H}" fill="#0c0a0c"/>${r.back}${r.inside}${r.leaf}${a.back}${tomLeg(c, t)}${a.front}${g.svg}${pool}${r.front}${finish(t, 23)}`;
}

// ---------------------------------------------------------------- shot 24a: Granny's face
function shot24a(t, x) {
  if (t >= T24_END) return "";
  setUp(t, 24);
  const p = seg(t, T24, T24_END), c = RS.cam("granClose", p, { C: [200, 130, 210], yaw: -56, pitch: -37, push: [2300, 2380] });
  const r = RS.room(LK, c, t, { crack: 0.55, lip: lipOf(t) });
  const trem = t >= 72.9 ? 0.05 * (0.5 + 0.5 * Math.sin(2 * Math.PI * 4 * (t - 72.9))) : 0;
  const blink = t >= 72.2 && t < 72.5 ? Math.sin(Math.PI * (t - 72.2) / 0.3) : 0;
  const look = t < 72.6 ? -0.45 : -0.45;
  const expr = { state: t < 71.6 ? "stern" : "fear", talk: trem, look, blink };
  const k = 17 * CMG * (1 + 0.035 * p);
  const g = granFig(c, t, { Y: -30, headYaw: -26, nod: 12, tilt: 2, expr, screen: [521, 884], k, breath: 0.5 + 0.5 * Math.sin(2 * Math.PI * 0.25 * t) });
  x.face(g.head.x, g.head.y, 0.55 * g.k);
  const cd = candle(g, t, "c24", -3 + 2 * Math.sin(2 * Math.PI * 0.7 * t));
  let pool = pools(LK, c, t, [FIRE]);
  if (cd.flame) pool += pools(LK, { project: () => ({ x: cd.flame[0], y: cd.flame[1], s: g.k / CMG }) }, t, [{ light: "candleGran", plan: [0, 0, 0], r: 85, core: 28 }]);
  return `${LK.defs()}<rect width="${W}" height="${H}" fill="#0c0a0c"/>${r.back}${r.inside}${r.leaf}${pool}${g.svg}${cd.svg}${r.front}${finish(t, 24)}`;
}

const draw23 = (t, x) => (t < T23B ? shot23a(t, x) : shot23b(t, x));
export const shots = [{ shot: 23, draw: draw23 }, { shot: 24, part: "a", draw: shot24a }];
