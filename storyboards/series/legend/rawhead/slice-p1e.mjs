// Rawhead slice P1-E: shots 9 + 10 (SHOT-SPEC-P1 lines 227-270). Board 27.96-36.25 s.
//   9  27.96-31.09  granLook push 1100 -> 1250: Granny steps in, looks at the cupboard, then back at Tom (L09 narration: mouths shut).
//   10 31.09-36.25  10a granLook push 1250 -> 1400 (Granny's hand on Tom's shoulder, Tom turns his back to the door);
//                   10b from "never" slitOut over { yaw 130, pitch -8 } push 1150 -> 1350 (shot FROM the crack, Granny looks into us).
// People are stock 2D rigs placed on the 3D camera: floor point = cam.project([x, y, 0]), k = cm per head height x px per cm,
// stock yaw = 180 - (world heading - bearing camera->person). Spec beats are moved by (x.t0 - spec start); word beats use x.word.
import * as RS from "../../../../tools/svg2d/lib/legend-rawhead-sets.mjs";
import * as RF from "../../../../tools/svg2d/lib/legend-rawhead-furniture.mjs";
import * as RF2 from "../../../../tools/svg2d/lib/legend-rawhead-furniture2.mjs";
import { LK, LT, pools } from "../../../../tools/svg2d/lib/legend-rawhead-look.mjs";
import { resetIds as stockReset } from "../../../../tools/svg2d/lib/folklore/stock/stock.mjs";
import { actor, play, bridge } from "../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { tom, granny, drawPerson } from "../../../../tools/svg2d/lib/legend-rawhead-people.mjs";
import { armTo, CM } from "../../../../tools/svg2d/lib/legend-rawhead-actions.mjs";
import { torso, project, smooth, D2R } from "../../../../tools/svg2d/lib/kit/skeleton.mjs";

// ---------------------------------------------------------------- helpers (local 3-arg clamp, easing)
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = (u) => smooth(cl(u));
const seg = (t, a, b) => ease((t - a) / (b - a));           // 0 before a, 1 after b, eased
const lerp = (a, b, u) => a + (b - a) * u;
const wrap = (a) => ((((a % 360) + 540) % 360) - 180);
const blink = (t, times, dur = 0.14) => { let m = 0; for (const b of times) { const u = (t - b) / dur; if (u > 0 && u < 1) m = Math.max(m, 1 - Math.abs(2 * u - 1)); } return m; };
const TAU = Math.PI * 2;

// ---------------------------------------------------------------- the staging (plan cm)
const GRAN_END = [208, 218], TOM_AT = [265, 165], WALK_CM = 14;   // 2 elder steps = 0.56 hh = 14 cm (the stock gait; the spec's 61 cm needs ~9 steps)
const HEAD_G = Math.atan2(TOM_AT[1] - GRAN_END[1], TOM_AT[0] - GRAN_END[0]) / D2R;       // Granny faces Tom: heading -43 (NE)
const HEAD_T0 = HEAD_G + 180;                                                           // Tom faces Granny: 137 (SW)
const HEAD_T1 = 90;                                                                      // Tom after the turn: faces S, back to the door
const GRAN_START = [GRAN_END[0] - WALK_CM * Math.cos(HEAD_G * D2R), GRAN_END[1] - WALK_CM * Math.sin(HEAD_G * D2R)];
const S9 = 27.96, S10 = 31.09, E10 = 36.25, SPEC9 = 27.66, SPEC10 = 30.89;   // board starts / spec starts
const D9 = S9 - SPEC9, D10 = S10 - SPEC10;                                    // 0.30, 0.20: spec beats move by these

const TOMP = tom(), GRP = granny();
const AT = actor(TOMP, { dir: 1 }), AG = actor(GRP, { dir: 1 });
const TSTAND = AT.stand(14), GWALK = AG.walk(2), GSTAND = AG.stand(14);
const WALK0 = 1.1, WALK1 = 2.5;        // stock walk(2) clip seconds: first step .. last landing (root travel 0.56 hh)

// world -> screen
const bearing = (c, X, Y) => Math.atan2(Y - c.C[1], X - c.C[0]) / D2R;
const stockYaw = (c, X, Y, theta) => wrap(180 - wrap(theta - bearing(c, X, Y)));
const placeAt = (c, X, Y, cmHH) => { const p = c.project([X, Y, 0]); return { x: p.x, y: p.y, k: cmHH * p.s }; };

// ---------------------------------------------------------------- camera per sub-shot
// 9: granLook push 1100 -> 1250; 10a: granLook push 1250 -> 1400; 10b: slitOut over { yaw 130, pitch -8 } push 1150 -> 1350
export function camAt(t, x) {
  const never = x.word("L10", "never");
  if (t < S10) return { sub: "9", c: RS.cam("granLook", cl((t - S9) / (S10 - S9)), { push: [1100, 1250] }), crack: 0.3 };
  if (t < never) return { sub: "10a", c: RS.cam("granLook", cl((t - S10) / (never - S10)), { push: [1250, 1400] }), crack: 0.3 };
  return { sub: "10b", c: RS.cam("slitOut", cl((t - never) / (E10 - never)), { yaw: 130, pitch: -8, push: [1150, 1350] }), crack: 0.3 };
}

// ---------------------------------------------------------------- Tom: stand (idle breath), then a 47 deg turn away from the door
// Y = screen yaw (stock) computed in the current camera; the turn is a bridge between two stands (feet step), 0.8 s from spec 31.50 (+D10)
const TURN0 = 31.5 + D10, TURN1 = TURN0 + 0.8;
function tomState(t, c, x) {
  const base = play(t - S9, TSTAND), theta = lerp(HEAD_T0, HEAD_T1, ease((t - TURN0) / (TURN1 - TURN0)));
  const sA = { pose: base.pose, Y: 35, x: 0 };
  const u = cl((t - TURN0) / (TURN1 - TURN0));
  let st = sA;
  if (u > 0) { const sB = { pose: base.pose, Y: 35 + (HEAD_T0 - HEAD_T1), x: 0 }; st = u >= 1 ? sB : bridge(sA, sB, u); }
  const S = stockYaw(c, TOM_AT[0], TOM_AT[1], theta), pose = JSON.parse(JSON.stringify(st.pose));
  // eyes: on Granny; "cupboard"+0.16 follows her look to the crack (0.5 s), +0.66 drops to the floor, back+0.07 up to Granny, blink back+0.37
  const cup = x.word("L09", "cupboard"), back = x.word("L09", "back");
  const toCrack = seg(t, cup + 0.16, cup + 0.66) * (1 - seg(t, cup + 0.66, cup + 0.9)), floor = seg(t, cup + 0.66, cup + 1.0) * (1 - seg(t, back + 0.07, back + 0.4));
  const lookX = 0.55 * toCrack * -1 + 0.0, up = 0, down = floor;
  const bl = blink(t, [1.4 + S9, back + 0.37, S10 + 1.9, 33.3, 35.0]);
  pose.head = { ...(pose.head ?? {}), nod: (pose.head?.nod ?? 0) + 8 * floor };
  pose.expr = { state: "talk", talk: 0.12, look: lookX, up: -0.5 * down, blink: bl };
  if (t > TURN1) pose.breath = 0.5 - 0.5 * Math.cos(TAU * 0.33 * (t - TURN1));
  return { pose, Y: S + (st.Y - (base.yaw ?? 35) - (st.Y - 35) * 0), x: st.x, theta };
}

// ---------------------------------------------------------------- TODO (PARTIAL): Granny state + armTo, room/furniture/pools frame, draw for shots 9 + 10.
// tomState above is a first draft (its returned Y line is unfinished: Y should be S + (clipYaw offset), eyes sign unverified).
export const shots = [];
