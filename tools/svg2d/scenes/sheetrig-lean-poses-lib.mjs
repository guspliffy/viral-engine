// Base poses of the lean sheet rig as JOINT ANGLES (SHEET-RIG-PLAN step 4): named poses deskRest, kneelReach, stairStep, carryBox, umbrellaWalk, handoffGive, handoffTake.
//   import { POSE_ANGLES, poseOf, legFK, armFK } from "./sheetrig-lean-poses-lib.mjs";   poseOf(name, prop) -> a kit pose (root, bend, feet, hands) for sheetrig's drawSheetFigure.
// Angles (deg), figure space (+z forward, +x the figure's left, y up):
//   leg   { h: hip flexion (0 = hanging, + thigh forward), a: hip abduction (+ outward), k: knee flexion (+ shin back), p: foot pitch (heel up), fy: foot yaw }
//   arm   { f: shoulder flexion (0 = hanging, + forward raise), a: abduction (+ outward), e: elbow flexion (+ forearm toward w), w: bend direction (default forward) }
// The angles are turned into the kit's IK targets by forward kinematics with the sheet's own bone lengths (feet: the ball; hands: the wrist; the elbow / knee as the pole), so the kit
// solve gives back exactly these joints. `root` is the pelvis [x, y, z]; `bend`, `pitch` the torso lean. Poses carry what the scene needs to draw: yaw (the sheet's view), props.
import { propOf, D2R, add, sub, mul, dot, unit } from "../lib/kit/skeleton.mjs";
import { restPose, handAnchor } from "../lib/kit/sheetrig.mjs";

// leg FK: hip -> knee -> ankle -> ball (sagittal chain, with abduction), the foot flat unless pitched
export function legFK(P, hip, sd, g) {
  const a = (g.a ?? 0) * D2R, h = g.h * D2R, b = (g.h - g.k) * D2R, p = (g.p ?? 0) * D2R;
  const knee = add(hip, mul([sd * Math.sin(a), -Math.cos(a) * Math.cos(h), Math.cos(a) * Math.sin(h)], P.thigh));
  const ankle = add(knee, mul([sd * Math.sin(a), -Math.cos(a) * Math.cos(b), Math.cos(a) * Math.sin(b)], P.shin));
  const F = P.foot, c = Math.cos(p), s = Math.sin(p), loc = [-0.47 * F * c + P.ankle * s, 0.47 * F * s + P.ankle * c];   // ankle relative to the ball (forward, up), as footFrame
  const ball = [ankle[0], ankle[1] - loc[1], ankle[2] - loc[0]];
  return { knee, ankle, ball, foot: { ball, pitch: g.p ?? 0, planted: g.planted !== false, yaw: g.fy ?? 0 }, pole: sub(knee, hip) };
}
// arm FK: shoulder -> elbow -> wrist
export function armFK(P, sh, sd, g) {
  const a = (g.a ?? 0) * D2R, f = g.f * D2R, e = g.e * D2R;
  const u1 = [sd * Math.sin(a), -Math.cos(a) * Math.cos(f), Math.cos(a) * Math.sin(f)], w = g.w ?? [0, 0, 1], t = unit(sub(w, mul(u1, dot(w, u1))));
  const u2 = unit(add(mul(u1, Math.cos(e)), mul(t, Math.sin(e)))), elbow = add(sh, mul(u1, P.ua)), wrist = add(elbow, mul(u2, P.fa));
  return { elbow, wrist, u2 };
}
const THIGH_UP = 0.02;   // the contact lies this far above the thigh bone axis (measured on the drawn trouser: the thigh outline top sits ~ at the bone axis in the profile node)
const shoulderAt = (P, root, bend = 0) => { const r = bend * D2R; return [root[0], root[1] + (P.shoulder - P.hip) * Math.cos(r), root[2] + (P.shoulder - P.hip) * Math.sin(r)]; };   // chest-level point above the pelvis, the torso leaned forward by bend

// ---- the poses. Each: { yaw, root, bend, pitch, legs: { L, R }, arms: { L, R }, hand: { L, R } (measured hand names, hands.json), note }. Sides: R = the figure's right (the near side at yaw 90), L = left.
export const POSE_ANGLES = {
  // seated on a chair (profile node), thighs flat, shins down, both forearms and flat hands on the desk (the far hand just behind the near one). The sheet's lap hand cannot be reproduced with the sheet's own arm length:
  // the shoulder sits 2.3-2.5 hh above the lap and the arm is 2.19 hh, so a lap hand either floats 0.3-0.6 hh above the thigh or hangs with the wrist bent 90 deg (measured, 9 Dec); the far hand lies on the desk instead, tilted 10 deg to follow its forearm (bend 24 deg)
  deskRest: { yaw: 90, root: [0, 1.77, 0.3], bend: 3, head: { nod: -2 },
    legs: { R: { h: 90, k: 90, a: 3 }, L: { h: 90, k: 90, a: 3 } },
    arms: { R: { f: 40, a: 4, e: 44 }, L: { f: 56, a: 5, e: 4, rot: 10 } }, hand: { R: "flatRest", L: "flatRest" }, desk: { top: 3.27, edge: 1.15 }, seat: 1.55 },
  // one knee down (far leg: thigh upright, shin back along the floor), the near foot planted ahead, the torso leaned, the near arm reaching forward-down to a low shelf
  kneelReach: { yaw: 90, root: [0, 1.5, 0.3], bend: 22, head: { nod: -4 }, noFit: true,
    legs: { R: { h: 82, k: 100, a: 2, p: 0 }, L: { h: 4, k: 96, a: 4, p: 30 } },
    arms: { R: { f: 60, a: 2, e: 6 }, L: { f: 6, a: 6, e: 10 } }, hand: { R: "pinchPalm", L: "relaxed" }, shelf: { y: 2.45, z: 3.7 } },   // the far arm hangs forward of the leaned torso, hand relaxed (a hand flat on the knee is out of reach: the shoulder is 2.35 hh above it, the arm 2.19)
  // walking up stairs (profile): the near foot a step up, the far foot on the lower step with the heel lifting, the near hand on the rail at hip-chest height
  stairStep: { yaw: 90, root: [0, 3.2, 0.35], bend: 8, head: { nod: -3 },
    legs: { R: { h: 70, k: 78, a: 3, p: 0 }, L: { h: -16, k: 20, a: 3, p: 42 } },
    arms: { R: { f: 60, a: 4, e: 8 }, L: { f: -22, a: 6, e: 14 } }, hand: { R: "railGrip" }, step: { rise: 0.55, run: 1.05 } },
  // two hands under a box held at the belt / lower chest (the interior sheet, 3/4 view): the elbows by the body, the forearms angled a little down to the front and slightly in, the hands under the box's lower side corners
  carryBox: { yaw: 40.2, root: [0, 3.1, 0.05], bend: 3, head: { nod: 0 },
    legs: { R: { h: 8, k: 6, a: 3 }, L: { h: -8, k: 12, a: 3 } },
    arms: { R: { to: [-1.15, 4.25, 1.3], pole: [-0.35, -1, -0.4] }, L: { to: [1.15, 4.25, 1.3], pole: [0.35, -1, -0.4] } }, hand: { R: "boxSupport", L: "boxSupportFar" }, box: { y: 4.0, w: 1.9, h: 0.85, z: 1.2 } },
  // umbrella walk (3/4 view, the walk's contact pose): the near hand beside the body at chest height round a vertical shaft: upper arm 28 deg forward of hanging, forearm folded up to 28 deg off vertical (the movement sheet)
  umbrellaWalk: { yaw: 40.2, walk: 0.35, arms: { R: { f: 28, a: 2, e: 124 } }, hand: { R: "shaftGrip" } },
  // envelope handoff (profile, facing right = the giver; facing left = the taker): both hands on one envelope at chest-waist height: upper arm 45 deg forward of hanging, forearm level (the interior sheet), the shoulders 5.5 hh apart
  handoffGive: { yaw: 90, root: [0, 3.2, 0], bend: 3, head: { nod: 0 },
    legs: { R: { h: 5, k: 4, a: 3 }, L: { h: -4, k: 8, a: 3 } }, arms: { R: { f: 45, a: 3, e: 45 }, L: { f: 6, a: 6, e: 12 } }, hand: { R: "pinchGive" }, env: true },
  handoffTake: { yaw: 270, root: [0, 3.2, 0], bend: 2, head: { nod: 2 },
    legs: { R: { h: 4, k: 4, a: 3 }, L: { h: -3, k: 6, a: 3 } }, arms: { L: { f: 45, a: 3, e: 45 }, R: { f: 6, a: 6, e: 12 } }, hand: { L: "pinchTake" }, env: true },
};

// leg lengths (the root is lowered until both legs reach with 2 % to spare)
function fitRootY(P, root, legs) {
  for (let i = 0; i < 80; i++) {
    let ok = true;
    for (const [S, sd] of [["L", 1], ["R", -1]]) { const g = legs[S], hip = [root[0] + sd * P.hw, root[1], root[2]], fk = legFK(P, hip, sd, g); if (Math.hypot(...sub(fk.ankle, hip)) > 0.99 * (P.thigh + P.shin)) ok = false; }
    if (ok) break; root = [root[0], root[1] - 0.02, root[2]];
  }
  return root;
}
// poseOf(name, prop, o): the kit pose; o.root overrides the pelvis; the pose keeps `yaw` and its drawing extras (desk, step, ...) as p.extra
export function poseOf(name, sheet, walkFn = null) {
  const A = POSE_ANGLES[name], P = propOf(sheet.prop);
  if (A.walk != null) {   // umbrella walk: the kit walk at the contact, the near arm overridden
    const T = 0.7, p = walkFn(A.walk + 2 * T, { gait: "quiet", view: A.yaw, tune: { T, step: 0.5, arm: [24, -24], elbow: 22, clear: 0.07, push: 25, land: 14, lean: 7, bob: 0.1 } }, sheet.prop);
    const hand = (S, sd, g) => { const sh = [sd * P.sw + p.root[0], p.root[1] + P.waistUp + P.upper, p.root[2]], fk = armFK(P, sh, sd, g); return { at: fk.wrist, elbow: fk.elbow, pose: "relax" }; };
    for (const [S, g] of Object.entries(A.arms)) p.hands[S] = { ...hand(S, S === "L" ? 1 : -1, g), hand: A.hand[S], shaft: [0, 1, 0] };
    p.extra = { yaw: A.yaw, umbrella: true }; return p;
  }
  const p = restPose(sheet), legs = A.legs;
  const root = (A.noFit || name === "deskRest" ? A.root : fitRootY(P, A.root, legs)).slice();
  // the lower foot's ball stands on the floor (y = 0): the whole pose is moved up or down by what its FK gave
  const balls = [["L", 1], ["R", -1]].map(([S, sd]) => legFK(P, [root[0] + sd * P.hw, root[1], root[2]], sd, legs[S]).ball[1]), dyF = -Math.min(...balls);
  root[1] += dyF;
  p.root = root; p.bend = A.bend ?? 0; p.pitch = A.pitch ?? 0; p.head = A.head ?? {};
  for (const [S, sd] of [["L", 1], ["R", -1]]) {
    const hip = [root[0] + sd * P.hw, root[1], root[2]], fk = legFK(P, hip, sd, legs[S]);
    p.feet[S] = fk.foot; p.legPoles = { ...(p.legPoles ?? {}), [S]: fk.pole };
  }
  // the chest sits above the pelvis, leaned by bend; the shoulders are at +-sw about it (the kit: torso())
  const rb = (A.bend ?? 0) * D2R;
  for (const [S, sd] of [["L", 1], ["R", -1]]) {
    const sh = [root[0] + sd * P.sw, root[1] + P.waistUp + P.upper * Math.cos(rb), root[2] + P.upper * Math.sin(rb)], g = A.arms?.[S] ?? { f: 0, e: 8 };
    if (g.on) {   // a hand resting on a thigh: on = { leg, t (0 hip .. 1 knee), up (the thigh's half thickness, default THIGH_UP), pole: where the elbow points from the shoulder }. The measured hand lies with its grip axis along the thigh
      // and its contact point ON the thigh's top: the wrist is put where handAnchor says (profile plane: screen x = +z, y up)
      const sl = g.on.leg === "L" ? 1 : -1, hip = [root[0] + sl * P.hw, root[1], root[2]], fkl = legFK(P, hip, sl, legs[g.on.leg]), th = unit(sub(fkl.knee, hip)), nm = A.hand[S], ax = [th[2], th[1]];
      const surf = add(add(hip, mul(sub(fkl.knee, hip), g.on.t)), mul([0, th[2], -th[1]], g.on.up ?? THIGH_UP)), an = handAnchor(nm, S, 1, [0.6, -0.8], ax), q = [surf[0], surf[1] - an.off[1], surf[2] - an.off[0]];
      p.hands[S] = { at: q, elbow: add(sh, g.on.pole ?? [0, -1, -0.8]), pose: "relax", hand: nm, shaft: [0, th[1], th[2]] }; continue;
    }
    if (g.to) {   // a wrist target in the figure's frame (x from the pelvis centre, y up from the floor, z forward) and the elbow's pole direction from the shoulder: the kit's IK solves the elbow
      p.hands[S] = { at: [root[0] + g.to[0], g.to[1], root[2] + g.to[2]], elbow: add(sh, g.pole ?? [0, -1, 0]), pose: "relax", hand: A.hand[S], ...(g.rot ? { rot: g.rot } : {}) }; continue;
    }
    const fk = armFK(P, sh, sd, g);
    p.hands[S] = { at: fk.wrist, elbow: fk.elbow, pose: "relax", ...(A.hand?.[S] ? { hand: A.hand[S] } : {}), ...(g.rot ? { rot: g.rot } : {}) };
  }
  if (A.seat != null) p.contacts = { seat: { planted: true } };   // seated: the pelvis is carried by the chair, legcheck FOOT_OFF does not apply
  p.extra = { yaw: A.yaw, ...Object.fromEntries(["desk", "shelf", "step", "box", "env", "seat"].filter((k) => A[k] != null).map((k) => [k, A[k]])) };
  return p;
}
export const POSE_NAMES = Object.keys(POSE_ANGLES);
