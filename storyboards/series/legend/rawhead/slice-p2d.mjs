// Rawhead slice P2d: shots 17 (54.29-55.85) and 18 (55.85-58.28). SHOT-SPEC-P2 lines 202-239.
// 17: crackClose, the face in the crack (beat "speak") says Tom's lie, mouth = creature mouthAt on L16_TIMES (x1.25 from 54.29), crack 0.64 (faceDoor),
//     F 1500 -> 1650, eyes on Tom's bed, glow 0.6 -> 1 on "over". Rawhead's mouth is the only mouth (nobody else speaks on screen).
// 18: bedSit, Tom bolts upright (A.sit hold, hideFaceMouth hands at the mouth 56.46), fear, eyes screen left (cupboard behind camera). L17 is narrator: no on-screen speaker.
import * as RS from "../../../../tools/svg2d/lib/legend-rawhead-sets.mjs";
import * as RF from "../../../../tools/svg2d/lib/legend-rawhead-furniture.mjs";
import * as RG from "../../../../tools/svg2d/lib/legend-rawhead-furniture2.mjs";
import * as RC from "../../../../tools/svg2d/lib/legend-rawhead-creature.mjs";
import { LK, threatOf, LT, pools } from "../../../../tools/svg2d/lib/legend-rawhead-look.mjs";
import { bones, candleStub } from "../../../../tools/svg2d/lib/legend-rawhead-props.mjs";
import { tom, drawPerson } from "../../../../tools/svg2d/lib/legend-rawhead-people.mjs";
import { hideFaceMouth } from "../../../../tools/svg2d/lib/legend-rawhead-actions2.mjs";
import { actor } from "../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { resetIds as stockReset } from "../../../../tools/svg2d/lib/folklore/stock/stock.mjs";

const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = (u) => { u = cl(u); return u * u * (3 - 2 * u); };
const seg = (v, a, d) => cl((v - a) / d);
const lerp = (a, b, u) => a + (b - a) * u;
const T17 = 54.29, T18 = 55.85, T_END = 58.28, HH = 24;   // board seconds; Tom's head height cm

// ------------------------------------------------------------------------------------------------ shot 17
// L16 mouth: lib L16_TIMES (x1.25 from 54.29) but the final "shut" pulled to 1.36 s so the close ramp (10 f) lands at the cut (shot is 1.56 s)
const MOUTH17 = RC.L16_TIMES.map(([t, k]) => [k === "shut" ? 1.36 : t, k]);
function draw17(t, X) {
  const u = t - X.t0, dur = X.t1 - X.t0;
  const c = RS.cam("crackClose", 0, { push: null, F: lerp(1500, 1650, ease(u / dur)) });
  RS.resetIds(); RC.resetIds(); LK.mood(threatOf(17, t));
  const cand = LT.level("candleTom", t), fire = LT.level("fire", t);
  const dr = { ...RC.faceDoor("speak", u), swing: 0.3 };   // fix1 p2d: swing 0.3 opens the crack so eye + mouth read big
  const r = RS.room(LK, c, t, { crack: dr.crack, swing: dr.swing, lip: Math.min(1, cand * 0.3 + fire * 0.6) });
  const f = RC.rawhead(LK, c, u, "speak", { ...dr, ax: 286, mouth: MOUTH17, glow: lerp(0.6, 1, ease(seg(u, 1.09, 0.12))) });
  const hp = c.project([330, 40, 0]);
  const bn = RS.slitMask(c, dr.crack, dr.swing).wrap(bones({ id: "s17bones", k: hp.s, x: hp.x, y: hp.y, roll: 1 }));
  const pool = pools(LK, c, t, [{ light: "candleTom", plan: [240, 50, 175], k: 0.3 }]);
  const b = f.box ?? [340, 900, 740, 1300];
  X.face((b[0] + b[2]) / 2, Math.max(700, (b[1] + b[3]) / 2), (b[2] - b[0]) / 2);
  return `${LK.defs()}<rect width="1080" height="1920" fill="#0c0a0c"/>${r.back}${r.inside}${r.leaf}${pool}${f.fog}${r.front}${f.svg}${bn}${LK.grade()}${LK.vignette()}${LK.grain(1 + Math.round(t * 30))}`;
}

// ------------------------------------------------------------------------------------------------ shot 18
const TM = tom("tom"), TA = actor(TM, { dir: 1 });
const SIT = TA.sit(4.2), SIT_AT = 0.45 + 1.2 + 0.4;   // the pose after the sit-down, held
const hold = (Y) => ({ name: "sithold", dur: 6, info: SIT.info, at: () => { const s = SIT.at(SIT_AT); return { ...s, pose: structuredClone(s.pose), Y, x: 0 }; } });
const screenYaw = (c, worldYaw) => 180 - (worldYaw - c.v.yaw);
// OVERRIDE (departure): the stock bedSit view (C 330,285,75 yaw 50) puts Tom's head at x 250 (cropped at the left edge, 270 px); C moved to (350,300,75),
// yaw 31, pitch -11 centres the head at ~(555, 1000) and makes it >= 330 px (the spec's target)
const camOf = (t) => RS.cam("bedSit", 0, { push: null, C: [350, 300, 75], yaw: 31, pitch: -11, F: lerp(1300, 1380, ease((t - T18) / (T_END - T18))) });
const PEL_X = 412, PEL_H = 6;   // pelvis x 412 (spec 425): bedCover "sit" has the hips at x ~410, so the legs go under the quilt
const HIDE = {};
function hide(Y) { return (HIDE[Y] ??= hideFaceMouth(TA, { host: hold(Y), t0: 0.46, ramp: 0.15, t1: 50 })); }

function draw18(t, X) {
  const u = t - T18;
  RS.resetIds(); RF.resetIds(); RG.resetIds(); stockReset(); LK.mood(threatOf(18, t));
  const c = camOf(t), Y = Math.round(screenYaw(c, 180));
  const bump = t >= 55.88 ? 6 * (1 - seg(t, 55.88, 0.25)) ** 2 : 0;
  const r = RS.room(LK, c, t, { crack: 0.55 });
  const sf = RG.furnSurfaces(c);
  // Tom: pelvis at plan (425, 358) on the mattress (h 34); the figure origin sits (hip knee-high) below; rises its last 0.35 hh in 4 f, hidden under the quilt
  const rise = 0.35 * HH * (1 - ease(seg(u, 0, 4 / 30))), O = c.project([PEL_X, 358, PEL_H - rise]), k = O.s * HH;
  const s = hide(Y).at(cl(u, 0, 5.9)), pose = s.pose;
  const blink = t >= 57.4 && t < 57.52 ? 1 : 0;
  pose.head = { yaw: -20 - Y, tilt: 0, nod: 0 };   // screen yaw -20: toward the cupboard, screen left (behind the camera)
  pose.expr = { state: "fear", look: -0.85, blink };
  pose.breath = 0.5 + 0.5 * Math.sin(2 * Math.PI * u / 0.8); pose.breathAmp = 0.012;
  const at = { x: O.x, y: O.y, k, yaw: Y };
  const R = TM.fig.solve(pose, at);
  X.face(R.head.x, R.head.y, 0.55 * k);
  const jerk = t >= 55.88 ? 15 * (1 - seg(t, 55.88, 0.25)) : 0;
  const sp = c.project([440, 295, 31]);
  const candle = candleStub({ id: "s18stub", k: sp.s, t, on: sf.stool, x: sp.x, leanDeg: jerk + 2 * Math.sin(t * 9), lit: LT.level("candleTom", t) });
  let g = RF.rug(c, {}) + RF.hearth(c, t, { fire: LT.level("fire", t) }) + RF.stool(c, {}) + RF.beamHerbs(c, t, {});
  g += RG.bed(c, { layer: "back" }) + drawPerson(TM, pose, at) + RG.bedCover(c, { pose: "sit", slide: ease(seg(u, 0, 0.3)) }) + candle;
  g += pools(LK, c, t, [{ light: "fire", plan: RF.FIRE_AT }, { light: "candleTom", plan: [440, 295, 43] }]);
  return `${LK.defs()}<rect width="1080" height="1920" fill="#0c0a0c"/><g transform="translate(0 ${bump.toFixed(2)})">${r.back}${g}</g>${LK.grade()}${LK.vignette()}${LK.grain(18)}`;
}

export const shots = [{ shot: 17, draw: draw17 }, { shot: 18, draw: draw18 }];
