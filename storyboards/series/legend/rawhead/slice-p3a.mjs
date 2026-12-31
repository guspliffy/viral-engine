// Rawhead slice P3a: shot 21 (62.26-63.33 Tom clings and screams GRANNY!, dragged one tread), shot 22 (22a 63.33-65.33 Granny on the landing with the
// candle; 22b 65.33-67.35 her light finds the red arm round Tom's ankle). SHOT-SPEC-P3 lines 1-57.
// Mouths: Tom's L19 scream = x.talk("L19", t) (62.26-62.78). Granny speaks nothing here (L20 is the narrator); her mouth opens 0.2 at 64.6 (fear).
// Tom cling: both hands always grip (FINDINGS X9), the whole layer slides one tread down 62.56-62.96. Granny: candle in the R hand (spec: she faces W,
// the rail is on her L = south side), free L hand on the rail from 64.0. Departure: the doorway step 63.40-63.90 is a slide of her plan position
// (A.walk is an out-and-back profile clip), see the report.
import * as RS from "../../../../tools/svg2d/lib/legend-rawhead-sets.mjs";
import * as RA from "../../../../tools/svg2d/lib/legend-rawhead-arm.mjs";
import { LK, threatOf, LT, pools } from "../../../../tools/svg2d/lib/legend-rawhead-look.mjs";
import { candleBrass, flameLean } from "../../../../tools/svg2d/lib/legend-rawhead-props.mjs";
import { granny, tom, drawPerson } from "../../../../tools/svg2d/lib/legend-rawhead-people.mjs";
import { armTo, PRESET } from "../../../../tools/svg2d/lib/legend-rawhead-actions.mjs";
import { cling, drawCling } from "../../../../tools/svg2d/lib/legend-rawhead-actions2.mjs";
import { actor } from "../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { drawStock, resetIds as stockReset } from "../../../../tools/svg2d/lib/folklore/stock/stock.mjs";
import { solve, project } from "../../../../tools/svg2d/lib/kit/skeleton.mjs";
import { handPoints } from "../../../../tools/svg2d/lib/limbs.mjs";

const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = (u) => { u = cl(u); return u * u * (3 - 2 * u); };
const lerp = (a, b, u) => a + (b - a) * u;
const seg = (t, a, b) => cl((t - a) / (b - a));
const tent = (t, a, b, c) => seg(t, a, b) * (1 - seg(t, b, c));
const T21 = 62.26, T22 = 63.33, T_CUT = 65.33, T_END = 67.35, HH_G = 25.5, HH_T = 24;

const TM = tom("tom"), GR = granny("granny");
const KT = actor(TM, { dir: 1 }), GA = actor(GR, { dir: -1 });
function setUp(shot, t) { RS.resetIds(); RA.resetIds(); stockReset(); LK.mood(threatOf(shot, t)); }
const finish = (shot) => LK.grade() + LK.vignette() + LK.grain(shot);

// ================================================================================================ SHOT 21
const CL = cling(KT, { slideAt: 0.30, dur: 1.07, scream: [0.0, 0.52], yaw: 30 });
const CAM21 = (t) => RS.cam("clingDown", cl((t - T21) / (T22 - T21)), { push: [1300, 1360], pitch: 50, ...(process.env.P21 ? JSON.parse(process.env.P21) : {}), cy: 960 + 4 * tent(t, 62.56, 62.61, 62.66) });
function draw21(t, X) {
  setUp(21, t);
  const c = CAM21(t), u = t - T21;
  const r = RS.room(LK, c, t, { crack: 0.55, granDoor: LT.level("granDoor", t) });
  RS.surfaces(c);
  const st = CL.at(cl(u, 0, 1.07));
  const p = st.pose, sc = t >= 62.20 && t <= 62.78;
  const blink = tent(t, 63.0, 63.06, 63.14) * 0.6;
  p.expr = sc ? { state: "scream", talk: X.talk("L19", t), look: 0, up: 0.6 } : { state: "fear", look: 0, up: 0.6, blink };
  p.breath = t > 62.8 ? 0.5 + 0.5 * Math.sin((t - 62.8) * Math.PI) : 0.5;   // 0.5 Hz heave after 62.8
  // the whole flight collapses to y ~ 1384 in this camera: put the hand line ON the (sliding) tread nosing every frame (contactcheck)
  const uu = st.cling.u, Hn = c.project([226 - 20 * uu, 35, 141.6 - 23.6 * uu]), k = Hn.s * HH_T, Rr = 23.6 / HH_T * (1 - uu);
  const at = { x: Hn.x + (20 / HH_T) * uu * Math.sin(30 * Math.PI / 180) * k, y: Hn.y + Rr * k, k };
  let s = "";
  // fix1: the rail/post slab (r.front) filled half the frame in this camera: not drawn. Fingers hook over the far tread edge: the room is redrawn, clipped to
  // the strip above the projected nosing beside each hand, so the mittens end at the lip (no raised-arm read). The red arm is NOT shown here: in this
  // camera the ankle sits behind Tom's head and the arm is a 40 px sliver (see report); the drag carries the pull.
  const N0 = c.project([226 - 20 * uu, -40, 141.6 - 23.6 * uu]), N1 = c.project([226 - 20 * uu, 120, 141.6 - 23.6 * uu]);
  const ly = (x) => N0.y + (N1.y - N0.y) * (x - N0.x) / (N1.x - N0.x), cp = (x0, x1) => `${x0},${ly(x0).toFixed(1)} ${x1},${ly(x1).toFixed(1)} ${x1},${(ly(x1) - 160).toFixed(1)} ${x0},${(ly(x0) - 160).toFixed(1)}`;
  s = LK.defs() + r.back + drawCling(TM, drawStock, st, at, {});
  s += `<defs><clipPath id="p3a21c"><polygon points="${cp(0, 0.38 * 1080)}"/><polygon points="${cp(0.72 * 1080, 1080)}"/></clipPath></defs><g clip-path="url(#p3a21c)">${r.back}</g>`;
  const J = solve(p, TM.fig.P).J, hd = project(J.head, { ...at, yaw: st.Y }, st.Y, J.pelvis);
  X.face(hd[0], hd[1], 0.55 * k);
  // granny's door light: warm rim from the screen top on his hair, 0 -> 0.5 over 62.56-62.96; her candle fills in from 62.96
  const gd = LT.level("granDoor", t), cg = LT.level("candleGran", t);
  const gr = (id, a) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${LK.M.glowCandle}" stop-opacity="${a.toFixed(3)}"/><stop offset="1" stop-color="${LK.M.glowCandle}" stop-opacity="0"/></linearGradient>`;
  s += `<defs>${gr("p3a21", 0.34 * gd + 0.18 * cg)}</defs><rect width="1080" height="900" fill="url(#p3a21)"/>`;
  s += pools(LK, c, t, [{ light: "fire", plan: [250, 30, 30], k: 1 }]);
  return s + finish(21);
}

// ================================================================================================ SHOT 22a
const GK0 = [330, 20, 236], GK1 = [322, 62, 236], GYAW = 180;   // door -> landing spot; she faces W (world yaw 180)
const CAM22A = (t) => RS.cam("landingUp", cl((t - T22) / (T_CUT - T22)), { yaw: -38, pitch: -54, push: [1700, 1800] });
const GP = (t) => { const e = ease(seg(t, 63.40, 63.90)); return [lerp(GK0[0], GK1[0], e), lerp(GK0[1], GK1[1], e), 236]; };
const gOrigin = (c, t) => { const O = c.project(GP(t)); return { x: O.x, y: O.y, k: O.s * HH_G }; };
const GY = -38, HEADY = -20;   // body screen yaw; head screen yaw
const host = { name: "standhold", dur: 5, at: (t) => { const s = GA.stand(5).at(t); return { ...s, pose: structuredClone(s.pose), Y: GY, x: 0 }; } };
// the rail-top target in figure space (hh): plan (322, 85, 236 + 85) from her standing spot, seen by the camera of board time t
const railTgt = (t, ctx) => { const cf = CAM22A(t), O = cf.project(GK1), S = cf.project([GK1[0] - 6, 85, 236 + 85]), k = O.s * HH_G; return ctx.toFig([(S.x - O.x) / k, (O.y - S.y) / k, (O.z - S.z) / HH_G]); };
const wR = (u) => ease(seg(u + T22, 63.6, 64.1)), wL = (u) => ease(seg(u + T22, 64.0, 64.4));
const ARM_R = armTo(GA, host, "R", PRESET.high, { pose: "hold", holds: "brass", ramp: 0, w: wR, place: (u) => gOrigin(CAM22A(u + T22), u + T22) });
const ARM_L = armTo(GA, ARM_R, "L", railTgt, { pose: "hold", ramp: 0, w: wL, place: (u) => gOrigin(CAM22A(u + T22), u + T22) });
const gripOf = (st, at, side = "R", pose = "hold") => {
  const h = st.pose.hands[side], P = GR.fig.P, w = project(h.at, at, st.Y, st.pose.root), sc = P.hand * at.k / 280;
  return { ...handPoints({ x: w[0], y: w[1] }, h.ang ?? 0, sc, pose), ang: h.ang ?? 0, scale: sc, wrist: w };
};
function draw22a(t, X) {
  setUp(22, t);
  const c = CAM22A(t), u = cl(t - T22, 0, 1.99);
  const r = RS.room(LK, c, t, { crack: 0.55, granDoor: LT.level("granDoor", t) });
  RS.surfaces(c);
  const at = gOrigin(c, t), st = ARM_L.at(u), pose = st.pose;
  const look = t < 64.6 ? { look: -0.6, up: -0.2 } : { look: -0.8, up: -0.6 };
  const fear = t >= 64.6, blink = tent(t, 63.5, 63.55, 63.63);
  pose.head = { yaw: HEADY - GY, nod: lerp(15, 18, seg(t, 64.4, 64.9)), tilt: 0 };
  pose.expr = fear ? { state: "fear", talk: 0.2 * ease(seg(t, 64.6, 64.75)), ...look } : { state: "talk", talk: 0, ...look, blink };
  pose.breath = 0.5 + 0.5 * Math.sin((t - T22) * 2 * Math.PI * 0.3);
  const A = { ...at, yaw: GY, on: "landing" };
  let s = LK.defs() + r.back;
  const hp = gripOf({ pose, Y: GY }, at, "R", "hold");
  s += drawPerson(GR, pose, A);
  const R = GR.fig.solve(pose, A);
  X.face(R.head.x, R.head.y, 0.55 * at.k);
  const hp1 = gripOf(ARM_L.at(Math.max(0, u - 1 / 30)), at, "R", "hold"), vx = (hp.grip[0] - hp1.grip[0]) * 30;
  const lit = LT.level("candleGran", t);
  s += candleBrass({ id: "brass", k: at.k / HH_G, t, state: "lean", leanDeg: flameLean(vx), lit, hand: hp, by: "gran.R", turn: false });
  s += r.front;
  const e = ease(seg(t, 63.6, 64.1));
  s += pools(LK, c, t, [{ light: "candleGran", plan: [lerp(318, 298, e), 55, lerp(236 + 100, 236 + 135, e)], k: 1, r: 80, core: 30 }, { light: "candleGran", plan: [330, 20, 236 + 80], k: 0.4, r: 60, core: 15, seed: 31 }, { light: "fire", plan: [250, 30, 30], k: 1 }]);
  return s + finish(22);
}

// ================================================================================================ SHOT 22b
const CAM22B = (t) => RS.cam("ankle", cl((t - T_CUT) / (T_END - T_CUT)), { C: [140, 150, 128], yaw: -48, pitch: -5, push: [2450, 2560], ...(process.env.P22 ? JSON.parse(process.env.P22) : {}) });
const SLOPE = [20 / Math.hypot(20, 23.6), 23.6 / Math.hypot(20, 23.6)];
function shin(c, A, toe) {   // Tom's bare shin + foot, world cm in the plane y = A[1] (stand-in shape of the arm board, skin colour)
  const P = (x, h) => { const z = c.project([x, A[1], h]); return `${z.x.toFixed(1)},${z.y.toFixed(1)}`; }, x = A[0], s = A[2] - 7, ink = LK.M.ink ?? "#1a1328";
  const body = `<path d="M${P(x - 2.8, s + 44)}L${P(x - 2.8, s + 3)}L${P(x - 4.2, s)}L${P(x + 14, s)}L${P(x + 15, s + 2.5 + toe)}L${P(x + 3.0, s + 7)}L${P(x + 2.8, s + 44)}Z" fill="#a98774" stroke="${ink}" stroke-width="3" stroke-linejoin="round"/>`;
  return body + `<path d="M${P(x + 11, s + 0.5 + toe)}L${P(x + 11.2, s + 3)}M${P(x + 13, s + 0.6 + toe)}L${P(x + 13.2, s + 3)}" stroke="${ink}" stroke-width="1.5" fill="none"/>`;
}
function draw22b(t, X) {
  setUp(22, t);
  const c = CAM22B(t), u = t - T_CUT;
  const r = RS.room(LK, c, t, { crack: 0.55, granDoor: LT.level("granDoor", t) });
  RS.surfaces(c);
  const strain = 2 * tent(t, 66.0, 66.15, 66.3) * 1 - 0 * seg(t, 66.4, 66.5), pulled = -1 * tent(t, 66.4, 66.45, 66.6);   // 2 cm up-slope 66.0-66.3, pulled back 66.4
  const sl = strain + pulled, A = [232 + SLOPE[0] * sl, 35, 148 + SLOPE[1] * sl];
  const toe = 0.8 * (tent(t, 65.6, 65.65, 65.7) + tent(t, 66.3, 66.35, 66.4));
  const e = ease(seg(t, 65.4, 66.0)), rim = lerp(0.25, 1, e);
  const a = RA.arm(LK, c, u, "hold", { ankle: A, crack: 0.55, rim });
  let s = LK.defs() + r.back + r.inside + r.leaf + a.back + shin(c, A, toe) + a.front + (process.env.DBG ? "" : r.front);
  if (!process.env.DBG) s += pools(LK, c, t, [{ light: "candleGran", plan: [lerp(262, 222, e), lerp(50, 38, e), lerp(180, 150, e)], k: 0.5, r: 45, core: 18 }, { light: "fire", plan: [250, 30, 30], k: 1 }]);
  return s + finish(22);
}

const draw22 = (t, X) => (t < T_CUT ? draw22a(t, X) : draw22b(t, X));
export const shots = [{ shot: 21, draw: draw21 }, { shot: 22, draw: draw22 }];
