// Rawhead slice P3f: shot 30 (30a 89.20-91.45 Tom kneels at the cupboard door at night, ear to the planks; 30b 91.45-95.75 the hummed lullaby
// from inside, camera pushes into the crack, end hold 93.95-95.75). SHOT-SPEC-P3 lines 225-252 + director notes (10 Dec).
// Mouths: no on-screen speaker (L26 is the narrator); Tom's mouth is closed (talk 0), Granny's hum is off screen (sound only).
// Decisions: Tom kneels WEST of the crack (body yaw 35, faces screen right = east, LEFT ear and palm on the leaf, eyes on the crack, face yaw 15);
// candle stub on the floor; the hum notes 92.15 / 92.70 / 93.25 / 93.80 each give one fog puff out of the crack, one breath of the crack's lip light
// and one small head tilt toward the door. End hold 93.95-95.75: slow accelerating push (never frozen), the crack stays the only key.
import * as RS from "../../../../tools/svg2d/lib/legend-rawhead-sets.mjs";
import { LK, threatOf, LT, pools } from "../../../../tools/svg2d/lib/legend-rawhead-look.mjs";
import { candleStub } from "../../../../tools/svg2d/lib/legend-rawhead-props.mjs";
import { tom, drawPerson } from "../../../../tools/svg2d/lib/legend-rawhead-people.mjs";
import { armTo } from "../../../../tools/svg2d/lib/legend-rawhead-actions.mjs";
import { actor } from "../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { resetIds as stockReset } from "../../../../tools/svg2d/lib/folklore/stock/stock.mjs";
import { solve, project } from "../../../../tools/svg2d/lib/kit/skeleton.mjs";
import { surface } from "../../../../tools/svg2d/lib/contacts.mjs";

const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = (u) => { u = cl(u); return u * u * (3 - 2 * u); };
const lerp = (a, b, u) => a + (b - a) * u;
const seg = (t, a, b) => cl((t - a) / (b - a));
const tent = (t, a, b, c) => seg(t, a, b) * (1 - seg(t, b, c));
const T30 = 89.20, T_CUT = 91.45, T_PUSH = 93.95, T_END = 95.75, HH_T = 24;
const NOTES = [92.15, 92.70, 93.25, 93.80];
const hum = (t) => Math.max(0, ...NOTES.map((n) => tent(t, n - 0.04, n + 0.10, n + 0.55)));   // one breath of light per note

const TM = tom("tom"), KT = actor(TM, { dir: 1 });
const KN = KT.kneel(5), HOLD = KN.at(2.0);               // kneel hold (lead-in 0.45 + down 1.2 + a little): the rest pose of the pose below
const YB = HOLD.Y;                                       // body screen yaw (35: faces screen right)
const HEAD_YAW = 15, DUR = T_END - T30;
const EAR = [294, 85, 70], HEADC = [291, 91, 70], PALM = [278, 83, 80], STUB = [305, 108, 0];   // world cm: ear on the leaf, head centre, left palm, candle stub

// ---------------------------------------------------------------- cameras (board time)
const CAM_A = (t) => RS.cam("floorTom", seg(t, T30, T_CUT), { pitch: -8, push: [1060, 1120] });
const E_VIEW = RS.VIEWS.earDoor;
const CAM_B = (t) => {
  const e = ease(seg(t, T_CUT, T_PUSH)), h = Math.pow(seg(t, T_PUSH, T_END), 1.7);   // hold: starts at speed ~0, never stops
  const C = [lerp(340, 299, e), lerp(150, 86, e), lerp(75, 62, e)];
  return RS.cam({ ...E_VIEW, C, yaw: lerp(-125, -90, e), pitch: 0, F: lerp(1500, 2600, e) + 520 * h, push: null, drift: null }, 0);
};
const CAM = (t) => (t < T_CUT ? CAM_A(t) : CAM_B(t));

// ---------------------------------------------------------------- Tom: world origin picked so his head sits at HEADC (a billboard figure at a floor point)
const hdOff = (pose) => { const J = solve(pose, TM.fig.P).J; const h = project(J.head, { x: 0, y: 0, k: 1, yaw: YB }, YB, J.pelvis); return h; };
let W0 = [286, 112];
{
  const c0 = CAM_A(T30), ho = hdOff(HOLD.pose), Ht = c0.project(HEADC);
  for (let i = 0; i < 40; i++) {   // fixed point: move the floor origin until the billboard head lands on the target screen point
    const O = c0.project([W0[0], W0[1], 0]), k = O.s * HH_T, hx = O.x + ho[0] * k, hy = O.y + ho[1] * k;
    const ex = Ht.x - hx, ey = Ht.y - hy, dxw = 0.5 * ex / O.s, dyw = 0.5 * ey / O.s, r = [-Math.sin(c0.v.yaw * Math.PI / 180), Math.cos(c0.v.yaw * Math.PI / 180)];
    // screen x ~ world along the right vector r; screen y (floor) ~ world along the forward vector (further = higher on screen)
    const fw = [Math.cos(c0.v.yaw * Math.PI / 180), Math.sin(c0.v.yaw * Math.PI / 180)];
    W0 = [W0[0] + r[0] * dxw - fw[0] * dyw * 0.8, W0[1] + r[1] * dxw - fw[1] * dyw * 0.8];
  }
}
const origin = (c) => { const O = c.project([W0[0], W0[1], 0]); return { x: O.x, y: O.y, k: O.s * HH_T, s: O.s }; };
const palmTgt = (u, ctx) => {   // figure-frame point (hh) of the palm spot on the leaf, seen by the camera of that moment
  const c = CAM(T30 + u), O = c.project([W0[0], W0[1], 0]), S = c.project(PALM), k = O.s * HH_T;
  return ctx.toFig([(S.x - O.x) / k, (O.y - S.y) / k, (O.z - S.z) / HH_T]);
};
const host = { name: "kneelhold", dur: DUR, at: () => ({ ...HOLD, pose: structuredClone(HOLD.pose), Y: YB, x: 0 }) };
const ARM = armTo(KT, host, "L", palmTgt, { pose: "palm", ramp: 0, w: () => 1, place: (u) => origin(CAM(T30 + u)) });

function setUp(t) { RS.resetIds(); stockReset(); LK.mood(threatOf(30, t)); }
const finish = () => LK.grade() + LK.vignette() + LK.grain(30);

// ---------------------------------------------------------------- one frame
function tomLayer(c, t, X) {
  const at = origin(c), u = cl(t - T30, 0, DUR - 0.01);
  if (c.depth([W0[0], W0[1], 40]) < 24) return "";                   // the camera has passed him
  const st = ARM.at(u), pose = st.pose;
  const closed = seg(t, 92.62, 92.76);                                 // eyes shut at "still hears" 92.7
  const breathHeld = seg(t, 92.7, 92.9) * (1 - seg(t, 93.6, 93.8));
  const blink = t < 92.6 ? (t > 90.4 ? tent(t, 90.4, 90.46, 90.56) : 0) * 0.9 + 0.3 : closed;
  pose.head = { yaw: HEAD_YAW - YB, nod: 6 + 3 * hum(t), tilt: 7 + 3 * hum(t) };   // listening: head leans to the door, one nudge per note
  pose.expr = t >= 93.1 ? { state: "calm", look: 0.6, blink: 1 } : { state: "talk", talk: 0, look: 0.7, up: -0.1, blink: Math.min(1, blink) };
  pose.breath = lerp(0.5 + 0.5 * Math.sin((t - T30) * 2 * Math.PI * 0.3), 0.9, breathHeld);
  const A = { x: at.x, y: at.y, k: at.k, yaw: st.Y, on: "floor" };
  const s = drawPerson(TM, pose, A);
  const R = TM.fig.solve(pose, A);
  if (R.head.x > -200 && R.head.x < 1280 && R.head.y > 650) X.face(R.head.x, R.head.y, 0.55 * at.k);
  return s;
}

// fog: 4 small puffs out of the crack, one per note (150 px wide, drifting out toward the camera, 0.9 s)
function fog(c, t) {
  let s = "";
  NOTES.forEach((n, i) => {
    const u = (t - n) / 0.95; if (u < 0 || u > 1) return;
    const z = 58 + 6 * i, p0 = c.project([298.6, 81, z]), p1 = c.project([299.5 + 3 * (i % 2), 100, z + 9]);
    const cap = (v, lo, hi) => cl(v, lo, hi), e = ease(u);
    const x = cap(lerp(p0.x, p1.x, e), 60, 1020), y = cap(lerp(p0.y, p1.y, e), 400, 1700);
    const w = 150 * (0.6 + 0.9 * e), a = 0.34 * Math.sin(Math.PI * Math.pow(u, 0.6));
    const id = `fg${i}`;
    s += `<defs><radialGradient id="${id}"><stop offset="0" stop-color="#cfc8c4" stop-opacity="${a.toFixed(3)}"/><stop offset="0.6" stop-color="#a9a3a6" stop-opacity="${(a * 0.5).toFixed(3)}"/><stop offset="1" stop-color="#8d8a92" stop-opacity="0"/></radialGradient></defs>`
      + `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${(w / 2).toFixed(1)}" ry="${(w * 0.42).toFixed(1)}" fill="url(#${id})"/>`;
  });
  return s;
}

// the last frame's one long grey nail resting on the lip of the crack (fades in during the hold, 0.5 cm wide, tip out toward the room)
function nail(c, t) {
  const a = 0.85 * ease(seg(t, 94.2, 94.9)) ; if (a < 0.02) return "";
  const P = (x, y, z) => c.project([x, y, z]), base = P(298.2, 82.6, 50.5), tip = P(298.9, 86.5, 51.4), mid = P(298.6, 84.5, 51.1);
  const w = Math.max(6, 0.5 * base.s * 0.55);
  const d = `M${base.x.toFixed(1)},${base.y.toFixed(1)} Q${mid.x.toFixed(1)},${(mid.y - 6).toFixed(1)} ${tip.x.toFixed(1)},${tip.y.toFixed(1)}`;
  return `<g opacity="${a.toFixed(3)}"><path d="${d}" fill="none" stroke="#17121f" stroke-width="${(w + 6).toFixed(1)}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#8a8780" stroke-width="${w.toFixed(1)}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#c4bfb3" stroke-width="${(w * 0.28).toFixed(1)}" stroke-linecap="round" opacity="0.7"/></g>`;
}

function draw30(t, X) {
  setUp(t);
  const c = CAM(t), b = t >= T_CUT;
  const candle = LT.level("candleFloor", t), fire = LT.level("fire", t);
  const lip = b ? cl(0.35 * candle + 0.5 * hum(t) + (t >= T_PUSH ? 0.08 * Math.sin((t - T_PUSH) * 5.2) : 0), 0, 1) : 0.3 * candle;
  const r = RS.room(LK, c, t, { crack: 0.05, lip });
  const S = RS.surfaces(c, { floor: [STUB[0], STUB[1]], axis: "x" });
  let s = LK.defs() + r.back + r.inside + r.leaf;
  if (!b || t < T_PUSH) {
    const sp = c.project(STUB), flick = 0.85 + 0.15 * Math.sin(t * 7.3);
    s += candleStub({ id: "stub", k: sp.s, t, on: S.floor, x: sp.x, state: "lit", lit: flick });
  }
  s += tomLayer(c, t, X);
  s += r.front;
  if (b) s += fog(c, t) + (t >= T_PUSH ? nail(c, t) : "");
  s += pools(LK, c, t, [{ light: "candleFloor", plan: [STUB[0], STUB[1], 9], k: 1, r: 110, core: 30 }, { light: "fire", plan: [250, 30, 30], k: 0.3 }]);
  return s + finish();
}

export const shots = [{ shot: 30, draw: draw30 }];
