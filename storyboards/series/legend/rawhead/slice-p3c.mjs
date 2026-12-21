// Rawhead slice P3c: shot 24 part "bc" (24b 73.40-75.05 the hand still holds; 24c 75.05-76.63 Granny's eyes go to the cupboard) and shot 25
// (76.63-78.86 the hand lets go of Tom, the arm slides back under the stairs). SHOT-SPEC-P3 lines 105-148. Shot 24a (71.46-73.40) is slice-p3b's.
// Mouths: L22 / L23 are the narrator's: Granny's mouth stays shut in 24c (talk 0, jaw set 75.6); no other face is on screen (24b / 25 are the ankle crop).
// 24b / 25: the ankle crop (RS.cam "ankle", yaw -105 pitch -29: ankle (554,1164) k 18 at F 2350, spec (553,1151) k 17). Tom = the shin stand-in of slice-p3a 22b
// (his body is never in frame); Granny = her real figure from the hem up, planted on tread 7 at the top right (~(947,537)), candle off frame.
// 24c: Granny's face on tread 7 (plan 258,62,165.2) in the granClose camera; the principal point (cx, cy) is set so her face centre sits at (521, 884).
import * as RS from "../../../../tools/svg2d/lib/legend-rawhead-sets.mjs";
import * as RA from "../../../../tools/svg2d/lib/legend-rawhead-arm.mjs";
import { LK, threatOf, LT, pools } from "../../../../tools/svg2d/lib/legend-rawhead-look.mjs";
import { candleBrass, flameLean, LAST } from "../../../../tools/svg2d/lib/legend-rawhead-props.mjs";
import { granny, drawPerson } from "../../../../tools/svg2d/lib/legend-rawhead-people.mjs";
import { armTo, PRESET } from "../../../../tools/svg2d/lib/legend-rawhead-actions.mjs";
import { actor } from "../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { resetIds as stockReset } from "../../../../tools/svg2d/lib/folklore/stock/stock.mjs";
import { project } from "../../../../tools/svg2d/lib/kit/skeleton.mjs";
import { handPoints } from "../../../../tools/svg2d/lib/limbs.mjs";

const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = (u) => { u = cl(u); return u * u * (3 - 2 * u); };
const lerp = (a, b, u) => a + (b - a) * u;
const seg = (t, a, b) => cl((t - a) / (b - a));
const tent = (t, a, b, c) => seg(t, a, b) * (1 - seg(t, b, c));
const T24B = 73.40, T24C = 75.05, T25 = 76.63, T_END = 78.86, HH_G = 25.5;

const GR = granny("granny");
const GA = actor(GR, { dir: -1 });
function setUp(shot, t) { RS.resetIds(); RA.resetIds(); stockReset(); LK.mood(threatOf(shot, t)); }
const finish = (shot) => LK.grade() + LK.vignette() + LK.grain(shot);
const G7 = [258, 62, 165.2];   // Granny on tread 7 (plan x, y, floor h)
const SLOPE = [20 / Math.hypot(20, 23.6), 23.6 / Math.hypot(20, 23.6)];

// ---------------------------------------------------------------- Tom's shin stand-in (as slice-p3a 22b), world cm in the plane y = A[1]
function shin(c, A, toe) {
  const P = (x, h) => { const z = c.project([x, A[1], h]); return `${z.x.toFixed(1)},${z.y.toFixed(1)}`; }, x = A[0], s = A[2] - 7, ink = LK.M.ink ?? "#1a1328";
  const body = `<path d="M${P(x - 2.8, s + 44)}L${P(x - 2.8, s + 3)}L${P(x - 4.2, s)}L${P(x + 14, s)}L${P(x + 15, s + 2.5 + toe)}L${P(x + 3.0, s + 7)}L${P(x + 2.8, s + 44)}Z" fill="#a98774" stroke="${ink}" stroke-width="3" stroke-linejoin="round"/>`;
  return body + `<path d="M${P(x + 11, s + 0.5 + toe)}L${P(x + 11.2, s + 3)}M${P(x + 13, s + 0.6 + toe)}L${P(x + 13.2, s + 3)}" stroke="${ink}" stroke-width="1.5" fill="none"/>`;
}
// Granny's legs at the top right of the ankle crop: the stand pose at the camera's body yaw, planted on tread 7 (shifts 1 cm at 74.5)
function grannyLegs(c, t) {
  const w = ease(seg(t, 74.5, 74.8)), O = c.project([G7[0] - 1.0 * w, G7[1], G7[2]]), s = GA.stand(5).at(t % 5), pose = structuredClone(s.pose), Y = c.v.yaw;
  pose.breath = 0.5 + 0.5 * Math.sin(t * 2 * Math.PI * 0.25);
  pose.expr = { state: "calm", talk: 0 };
  return drawPerson(GR, pose, { x: O.x, y: O.y, k: O.s * HH_G, yaw: Y });
}

// ================================================================================================ SHOT 24b
const CAM24B = (t) => RS.cam("ankle", seg(t, T24B, T24C), { yaw: -105, pitch: -29, push: [2350, 2450] });
const ANK = [232, 35, 148];
function draw24b(t) {
  setUp(24, t);
  const c = CAM24B(t), u = t - 65.33;   // the hold's breathing phase continues from shot 22b
  const r = RS.room(LK, c, t, { crack: 0.55, granDoor: LT.level("granDoor", t) });
  RS.surfaces(c);
  const sl = 2 * tent(t, 74.0, 74.15, 74.3), A = [ANK[0] + SLOPE[0] * sl, ANK[1], ANK[2] + SLOPE[1] * sl];
  const toe = 0.6 * tent(t, 74.0, 74.12, 74.25);
  const a = RA.arm(LK, c, u, "hold", { ankle: A, crack: 0.55, rim: 1 });
  let s = LK.defs() + r.back + r.inside + r.leaf + a.back + shin(c, A, toe) + a.front + grannyLegs(c, t) + r.front;
  s += pools(LK, c, t, [{ light: "candleGran", plan: [226, 38, 158], k: 1, r: 80, core: 30 }, { light: "fire", plan: [250, 30, 30], k: 1 }]);
  return s + finish(24);
}

// ================================================================================================ SHOT 24c
const GY = -50, HEAD_H = 143;   // body screen yaw (3/4); head centre height above the tread (cm)
const PUSH24C = [2450, 2600];
const camP = (p, o = {}) => RS.cam("granClose", p, { C: [200, 130, 210], yaw: -56, pitch: -37, push: PUSH24C, ...o });
const PP = (() => {   // principal point: her face centre at (521, 884) at the middle of the push
  const q = camP(0.5).project([G7[0], G7[1], G7[2] + HEAD_H]);
  return { cx: 540 + 521 - q.x, cy: 960 + 884 - q.y };
})();
const CAM24C = (t) => camP(seg(t, T24C, 76.63), PP);
// figure origin so that the head centre rides the projected head point (the figure is drawn upright on screen); HOFF = head centre height in hh
const HOFF = 5.01, XOFF = 0.48;   // measured: the solved head sits 5.01 hh above and 0.48 hh left of the origin
const atG = (t) => { const c = CAM24C(t), q = c.project([G7[0], G7[1], G7[2] + HEAD_H]), k = q.s * HH_G; return { x: q.x + XOFF * k, y: q.y + HOFF * k, k }; };
const host = { name: "standhold", dur: 5, at: (t) => { const s = GA.stand(5).at(t); return { ...s, pose: structuredClone(s.pose), Y: GY, x: 0 }; } };
const ARM_R = armTo(GA, host, "R", PRESET.carry, { pose: "hold", holds: "brass", ramp: 0, w: () => 1, place: (u) => atG(u + T24C) });
const gripOf = (st, at, side = "R", pose = "hold") => {
  const h = st.pose.hands[side], P = GR.fig.P, w = project(h.at, at, st.Y, st.pose.root), sc = P.hand * at.k / 280;
  return { ...handPoints({ x: w[0], y: w[1] }, h.ang ?? 0, sc, pose), ang: h.ang ?? 0, scale: sc, wrist: w };
};
function draw24c(t, X) {
  setUp(24, t);
  const c = CAM24C(t), at = atG(t), u = cl(t - T24C, 0, 1.5);
  const r = RS.room(LK, c, t, { crack: 0.55, granDoor: LT.level("granDoor", t) });
  RS.surfaces(c);
  const st = ARM_R.at(u), pose = st.pose;
  // 75.3 her eyes leave the hand (down-left) for the cupboard door (down-left, iris 0.6 x half W); the head follows 8 deg by 75.9
  const g = ease(seg(t, 75.3, 75.6)), look = lerp(-0.3, -0.6, g), up = lerp(-0.75, -0.5, g);
  const headYaw = lerp(-22, -30, ease(seg(t, 75.3, 75.9)));
  const blink = 0.6 * tent(t, 75.12, 75.18, 75.26);
  const b0 = 0.5 + 0.5 * Math.sin((75.6 - 74.0) * 2 * Math.PI * 0.25);   // breath stops 75.6-76.4 (held), then out
  pose.breath = t < 75.6 ? 0.5 + 0.5 * Math.sin((t - 74.0) * 2 * Math.PI * 0.25) : lerp(b0, 0.1, ease(seg(t, 76.4, 76.63)));
  pose.head = { yaw: headYaw - GY, nod: lerp(12, 15, g), tilt: 0 };
  pose.expr = { state: "fear", talk: 0, look, up, blink };
  const A = { ...at, yaw: GY, on: undefined };
  let s = LK.defs() + r.back + r.front;   // r.front first: the stair fronts are behind her in this close view (they sliced the face)
  s += pools(LK, c, t, [{ light: "candleGran", plan: [G7[0] - 8, G7[1] - 14, G7[2] + 100], k: 1, r: 45, core: 18 }, { light: "fire", plan: [250, 30, 30], k: 1 }]);   // under her, not over her face
  const hp = gripOf({ pose, Y: GY }, at, "R", "hold");
  s += drawPerson(GR, pose, A);
  const R = GR.fig.solve(pose, A);
  X.face(R.head.x, R.head.y, 0.55 * at.k);
  const u1 = Math.max(0, u - 1 / 30), at1 = atG(u1 + T24C), st1 = ARM_R.at(u1), hp1 = gripOf({ pose: st1.pose, Y: GY }, at1, "R", "hold");
  const vx = (hp.grip[0] - hp1.grip[0]) * 30;
  s += candleBrass({ id: "brass", k: at.k / HH_G, t, state: "lean", leanDeg: flameLean(vx), lit: LT.level("candleGran", t), hand: hp, by: "gran.R", turn: false });
  // the key: the candle under-lights her face from below-left (a soft warm radial over the figure, strongest on the chin and cheeks)
  const fl = LAST.brass?.flame ?? [100, 700], lit = LT.level("candleGran", t), gid = "p3c24c", gr = 0.34 * lit;
  s += `<defs><radialGradient id="${gid}" gradientUnits="userSpaceOnUse" cx="${fl[0] + 60}" cy="${fl[1] - 40}" r="520"><stop offset="0" stop-color="${LK.M.glowCandle}" stop-opacity="${gr.toFixed(3)}"/><stop offset="0.55" stop-color="${LK.M.glowCandle}" stop-opacity="${(gr * 0.35).toFixed(3)}"/><stop offset="1" stop-color="${LK.M.glowCandle}" stop-opacity="0"/></radialGradient></defs><rect x="0" y="640" width="1080" height="1280" fill="url(#${gid})"/>`;
  return s + finish(24);
}

const draw24bc = (t, X) => (t < T24B ? "" : t < T24C ? draw24b(t) : draw24c(t, X));

// ================================================================================================ SHOT 25
// fix1: the 22b ankle crop (yaw -105) saw the arm plane edge-on: the arm was slivers. Side-on view (yaw -55, pitch -8, C (125,170,125)) with the
// principal point set so that LOOK (between the open hand and window 4) sits at (440, 1000); the push runs 1650 -> 1750.
const LOOK = [207, 35, 116];

const camQ = (p, o = {}) => RS.cam("ankle", p, { C: [125, 170, 125], yaw: -55, pitch: -8, push: [1650, 1750], ...o });
const PP25 = (() => { const q = camQ(0.5).project(LOOK); return { cx: 540 + 440 - q.x, cy: 960 + 1000 - q.y }; })();
const CAM25 = (t) => camQ(seg(t, T25, T_END), PP25);
function draw25(t) {
  setUp(25, t);
  const c = CAM25(t), u = t - T25;
  const r = RS.room(LK, c, t, { crack: 0.55, granDoor: LT.level("granDoor", t) });
  RS.surfaces(c);
  // Tom's foot: pulled up out of the open hand 77.40-77.70 (12 cm up the slope), then up and out of frame (top right) by 78.10
  const sl = 12 * ease(seg(t, 77.40, 77.70)) + 88 * Math.pow(seg(t, 77.70, 78.10), 1.6);
  const A = [ANK[0] + SLOPE[0] * sl, ANK[1], ANK[2] + SLOPE[1] * sl], toe = 0.8 * tent(t, 77.30, 77.45, 77.60);
  const a = RA.arm(LK, c, u, "release", { ankle: ANK, crack: 0.55, rim: 1 });   // the hand keeps the old grip place; Tom's shin leaves on its own
  const tomOut = sl > 95;

  let s = LK.defs() + r.back + r.inside + r.leaf + a.back + (tomOut ? "" : shin(c, A, toe)) + a.front + grannyLegs(c, t) + r.front;
  s += pools(LK, c, t, [{ light: "candleGran", plan: [216, 42, 140], k: 1, r: 62, core: 24 }, { light: "fire", plan: [250, 30, 30], k: 1 }]);
  return s + finish(25);
}

export const shots = [{ shot: 24, part: "bc", draw: draw24bc }, { shot: 25, draw: draw25 }];
