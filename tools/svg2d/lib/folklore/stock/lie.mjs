// Folklore stock: people on the ground (K2, 11 Dec 2026, Jorogumo, DESIGN.md section 4): lieSide, futonLie, dragFeetFirst. Any person (child / man / woman / elder, presets, layers).
//
//   import { lieSide, drawLie, futonLie, drawFuton, dragFeetFirst, drawDrag } from "./lie.mjs";
//   const A = actor(person, { dir: 1 });                      // only A.person and A.P are read
//   const s = lieSide(A, t, o);  svg += drawLie(person, s);   // or futonLie + drawFuton(person, s), dragFeetFirst + drawDrag(person, s)
//
// All three take t in s and screen px (k = px per head height hh, default 88); the pose is solved from numbers: no random, no clock. Units: hh, px, deg, s. `val` = a number OR a
// function of t (s). Every returned point is a screen px [x, y]. The layout solves are silent (no limb logs): only the figure the draw call paints writes arm / hand / leg / head logs.
// The body is a front / profile figure ROLLED on screen by at.rot about the pelvis (the lieInBed idea), so the face, hair, hem and head tilt turn with it; legs that must stay put while the
// torso turns (sitting up) are aimed at screen points. What lies on a surface is placed by its own joints (lowest point of the body = the surface line), never by eye.
//
// lieSide(A, t, o)  the girl asleep on a flat warm rock on her side (key-I1), ON the rock (X4 fix, 11 Dec 2026): bottom shoulder, bottom hip, bottom thigh and the elbow touch the surface line (gap 0 +-0.03 hh; returned in
//   .gaps and the points in .contacts), torso axis within 5 deg of the rock (.tilt, deg), knees bent 40 deg and stacked, head resting on the bottom arm folded under the cheek (elbow ahead of the head, 0.3 hh from it), top arm along her side.
//   o = { k 88, x 540 (pelvis x at t 0), y 1000 (the rock top), dir +1 (the feet lie toward screen right, head left; -1 mirrors), view "side" (yaw 12 from front) | "above" (yaw 38, 3/4 from above), yaw,
//         edge (px x where the rock ends on the feet side; default none), water (px y of the water surface; default y + 0.5 k),
//         footIn 0..1 val: the TOP foot goes over the edge: ankle at edge + dir (0.22 k + footDx k), 0.2 k under the water line (the shin hangs down); sink 0..1 val: ankle 0.4 k deeper (legs in to the knees);
//         slide { t0 0, dur 2, d hh }: the body slides d hh toward the feet (eased), the foot follows 0.4 d; curl 0.444 (knee bend 0..1; x 90 = deg: the default is 40 deg),
//         lids "fakeSleep" (default) | "slit" | "open", pulse [t, ...]: lids slit for 4 f (1/7.5 s) at each time (needs the girl face: colours browC), wake 0..1 val: head + shoulders only: the torso lifts up to 25 deg about the SAME pelvis (no pelvis travel), she props on the bottom hand, expr shout,
//         the top wrist goes to o.grabAt [x, y] px (the father's grip); on: surface id }
//   -> { kind, pose, at, dir, view, surf, edge, water, x, tilt, gaps { hip, shoulder, thigh, arm, headOnArm } (hh, + = above the rock, at rest), contacts { hip, shoulder, thigh, arm, head } (px), ankle { L, R }, foot (the hanging ankle: tie the thread here), toe, headAt, wrist (top wrist), hip, cut { y, x }, state }.
//   Draw: drawLie(person, s) clips the figure with s.cut when a foot is in the water (everything past the edge and under the water line is hidden): draw it BEFORE the water's front ripples, AFTER
//   the rock. Out of reach (foot target farther than the leg) the leg just stretches to 0.995: choose x so the knee is near the edge (x = edge - 1.3 k for a child (both knees then bend ~40 deg at rest; farther out the hanging leg stretches); a longer slide needs a larger gap).
//
// futonLie(A, t, o)  on the back, head on a pillow, quilt over the body; sits up; sits against a wall with the knees up and an axe across them; head drops onto it.
//   o = { k 88, dir +1 (feet right, head left; -1 mirrors), view "side" | "above34" (3/4 from above) | "feet" (looking up the futon from its foot end) | "above" (straight above),
//         pillow [x, y] (the HEAD CENTRE, px), pillowH 0.35 hh (the home builder's pillow thickness), mat (px y of the mattress top; default pillow y + (pillowH + 0.5) k), quilt "indigo" | "rust" | "pink" | "girl" (#b8323a, cream dots #f1e9d8 r 0.09 hh every 0.5 hh) | "#hex" (X4: every quilt is a rounded rectangle 2.2 x the shoulder width = 2 hh wide, from 0.15 hh under the chin to 0.4 hh past the feet, top parallel to the mat while he lies, a fold band 0.25 hh at the top, square end, arms under it),
//         eyes "shut" (default) | "open" | "look" (+ lookAt [x, y]: pupils toward it), expr (a state for open eyes), arm "under" (default: both arms under the quilt) | "out" (the near arm lies on top of it),
//         sitUp t0 s (14 f: the torso rises, the quilt slides to the lap, the hands rest in the lap; pelvis and legs stay), sitDur 14/30, sitAng -4 (deg from upright, - = leans back),
//         knees 0..1 val (legs from straight to knees up, feet flat; default: eases in over 0.8 s from wallSit), wallSit t0 s (= knees up from there, sitAng -8), wall (px x of the wall behind the head end:
//         he scoots back, over scootDur 0.7 s from the end of the sit-up, until the back of the pelvis touches it), axe true (both hands carry the axe from the sit-up: lap, then ON the knee mound: the haft touches the quilt top, both grips on it),
//         doze t0 s (dozeDur 1.0 s: the head drops dozeDeg 20 deg, the back rounds 8 deg; hands and haft stay on the mound), on }
//   -> { kind, pose, at, dir, view, mat, pel (the pelvis, fixed), uS (sit-up 0..1), knees, dozeU, quilt, head, pillow, knee ([x, y of the quilt top over the knees] = where the haft lies), backX (the wall x), wrist { L, R }, near (the arm
//   nearer the camera: "R" when dir 1), state }.  Hold the axe with hold.mjs: holdProp(person, s.pose, s.at, s.near, prop) (turn: false, rot0: 0 = the haft level; the proof draws a stand-in).
//   Draw order: drawFuton(person, s) = body, quilt (a draped hull round chest-or-lap, pelvis, knees, ankles, toes; turned cuff, 3 quilting lines), the out-arm again over the quilt (mask of its own
//   outline). DRAW THE PILLOW AND MATTRESS BEFORE IT, the wall before it, the axe AFTER it. Views "feet" / "above" are posed in 3D on the mattress (at.dz 0.5 / 0.95): shut / open / look / out / sitUp work,
//   wallSit / axe / doze are side + above34 only.
//
// dragFeetFirst(A, t, o)  prone on her front, chest and belly ON the mat (X4: the torso rests on its own joints), head turned 55 deg (o.headTurn) and lifted (o.headLift 62 deg roll: clear of the arms), arms lying nearly straight ahead (the flat arm needs full reach
//   to keep the elbow off the mat) clawing in turn (a hand lifts 0.15 hh and lands, 8 f each), pulled by the ankles feet first; the hair locks and two hem lobes trail 4-8 f behind the pull (away from it, flipping when she is pulled back); then pulled back out by the arms.
//   o = { k 88, view "side" (profile, floor line y) | "above" (back view 3/4, pelvis at [x, pelY], no floor), heading 0 (deg: the screen direction the FEET lead, 0 = right, 90 = down; side: 0 or 180),
//         x 540, y 1000 (the floor) / pelY (above: the pelvis y; default y - 0.4 k), speed 1.2 hh/s (the pelvis moves along `heading`), t0 0, period 16 f (a hand every 8 f: planted + sliding 0.6 of the body's
//         speed, then lifted 0.12 hh and reaching ahead), reverseAt t s (from there over revDur 0.5 s the pull turns round: she is pulled back by the arms, hands held at s.handsAt, ankles drop to the floor),
//         handsTo [x, y] (override of s.handsAt: default straight ahead of her one reach (0.9 arm) from her pelvis), expr "fear", cut { c: [x, y], n: [nx, ny] } (the dark corner: keep (p - c) . n < 0), on }
//   -> { kind, pose, at, view, heading, dir, floor, x (pelvis x), vel [vx, vy] hh/s, kneeMid, tt, rev 0..1, travel (hh along the heading), ankle { L, R }, ankleMid (the thread is tied here), headAt, wrist { L, R }, handsAt (where the father's
//   hands must be while rev > 0), hip, cut, state }.  drawDrag(person, s) clips the legs by s.cut (the half plane): paint the black corner over that side yourself. Knees stay straight (the stock only bends
//   knees forward = down on a prone body). The nightshirt hem and the bob follow the body (no lag).
//
// Stock limits: lying = at.rot +-90 about the pelvis, so a layer that draws from the vertical (hat, rucksack) lies with her; the head tilt carries its own 3D swing, undone with pose.head.dy (headTilt()).
// Proof: stock/proof/lie.mjs (one 12 fps TIMELINE: lieSide, futon.man, futon.cast, futon.views, drag; every move start to end and into the next), gates limbgate + headcheck + facecheck + contactcheck.
import { solve, add, sub, mul, len, unit, project, unproject, clamp, smooth, D2R, lerp } from "../../kit/skeleton.mjs";
import { stand } from "../../kit/moves.mjs";
import { INK, n, smoothD, pathD, mix, shadeOf, uid, inkW } from "./draw.mjs";
import { drawStock } from "./stock.mjs";
import { drawLayered } from "./layers.mjs";
import { holdProp } from "./hold.mjs";

const ease = smooth;
const solveQ = (person, pose, at) => quiet(() => person.fig.solve(pose, at));   // the layout solves are silent: only the drawn figure writes the limb logs
const val = (v, t, d = 0) => (typeof v === "function" ? v(t) : v ?? d);       // a number or a function of t (s)
const sdOf = (S) => (S === "L" ? 1 : -1);
// a head turned in the picture plane by `tilt` deg: the kit also swings the head centre round the neck by that angle (Rz), so lift it back along the body axis (dy) and the head stays one neck length from the shoulders
const headTilt = (P, tilt, nod, yaw = 0) => ({ yaw, nod, tilt, dy: (P.head - P.neck) * (1 - Math.cos(tilt * D2R)) });
const other = (S) => (S === "L" ? "R" : "L");
// a foot target given by its ANKLE (the stock foot is placed by its ball): heel up `pitch` deg about the ball
const ballFor = (ankle, pitch, P) => { const F = P.foot, c = Math.cos(pitch * D2R), s = Math.sin(pitch * D2R), a = -0.47 * F, b = P.ankle; return [ankle[0], ankle[1] - (-a * s + b * c), ankle[2] - (a * c + b * s)]; };
// a screen point -> the figure point at depth cz, undoing the whole-body roll at.rot (about the pelvis, which is `pivot`)
function toFig(sp, at, Y, pivot, cz = 0) {
  const un = (q) => { const c = Math.cos(Y * D2R), s = Math.sin(Y * D2R), z = -q[0] * s + q[2] * c; return [at.x + (q[0] * c + q[2] * s) * at.k, at.y - q[1] * at.k + z * at.k * (at.dz ?? 0)]; };
  let u = sp;
  if (at.rot) { const o = un(pivot), a = -at.rot * D2R, ca = Math.cos(a), sa = Math.sin(a), dx = sp[0] - o[0], dy = sp[1] - o[1]; u = [o[0] + dx * ca - dy * sa, o[1] + dx * sa + dy * ca]; }
  return unproject(u, at, Y, cz);
}
// half thickness (hh) of the body round each joint, for "lowest point of the body" (the contact with the surface is computed, never placed)
const RAD = { head: 0.52, shoulderL: 0.28, shoulderR: 0.28, chest: 0.3, waist: 0.3, pelvis: 0.3, hipL: 0.3, hipR: 0.3, kneeL: 0.24, kneeR: 0.24, ankleL: 0.17, ankleR: 0.17, toeL: 0.12, toeR: 0.12, elbowL: 0.2, elbowR: 0.2, wristL: 0.14, wristR: 0.14 };
// lowest screen y of the body (px) over the joints in `names`, each plus its radius
const lowest = (R, k, names) => Math.max(...names.map((nm) => R.P[nm][1] + (RAD[nm] ?? 0.2) * k));
const JN = Object.keys(RAD);
const TOP_POLE_IN = 0.4;   // lieSide top arm: the elbow pole lies this far (hh) inward of the shoulder, on the body side (L2: was 0.6 outward, the elbow flipped at the ELBOW_UP limit)

// ================================================================== lieSide
export function lieSide(A, t, o = {}) {
  const person = A.person, P = A.P, k = o.k ?? 88, dir = o.dir ?? 1, view = o.view ?? "side", x0 = o.x ?? 540, surf = o.y ?? 1000;
  const edge = o.edge ?? 1e9 * dir, water = o.water ?? surf + 0.5 * k, S0 = o.slide ?? {}, sl = S0.d ? S0.d * ease((t - (S0.t0 ?? 0)) / (S0.dur ?? 2)) : 0;
  const footIn = clamp(val(o.footIn, t)), sink = clamp(val(o.sink, t)), wake = clamp(val(o.wake, t)), curl = o.curl ?? 40 / 90, flex = clamp(curl) * 90;   // flex = the knee bend in deg (curl 0.444 = 40 deg)
  const rot0 = -90 * dir, Y = (o.yaw ?? (view === "above" ? -38 : -12)) * dir, B = dir > 0 ? "R" : "L", T = other(B);   // B = the bottom side, T = the top side
  const x = x0 + dir * sl * k, th = P.thigh + P.shin, sinY = Math.sin(Y * D2R);
  const pl = (z) => -z * sinY * dir * k;   // the rock top is a plane: from above (yaw 38) a point toward the camera sits lower on screen by this (px), so contact heights shift with the figure depth z
  const lids = o.lids ?? "fakeSleep", pulse = (o.pulse ?? []).some((tp) => t >= tp && t < tp + 4 / 30);
  // the body lies ON the rock: shoulder, hip, thigh (knee) and the arm under the head touch the surface line (gap 0 +-0.03 hh, returned in .gaps); the torso axis is within 5 deg of the rock
  const build = (atY, tau, w, ht = 0, ah = 0.3, dD = 0) => {
    const rot = rot0 + dir * tau, at = { x, y: atY, k, yaw: Y, rot, on: o.on }, p = stand(t, { contra: dir, blinks: [] }, P), pivot = [0, P.hip, 0];
    p.root = [0, P.hip, 0]; p.yaw = 0; p.twist = 0; p.pitch = 0; p.side = dir * 25 * w; p.bend = 0; p.roll = 0; p.legPole = [0, 0, 1];
    p.head = headTilt(P, dir * ht * (1 - w) + 0.5 * p.side, 8 - 6 * w);
    p.expr = w > 0.25 ? "shout" : lids === "open" ? "calm" : lids === "slit" || pulse ? { state: "slit", slit: 1 } : "fakeSleep";
    p.cloth = { run: 0, kneel: 0, sit: 0 }; p.sway = 0;
    const pel = project([0, P.hip, 0], at, Y, pivot), hipB = project([sdOf(B) * P.hw, P.hip, 0], at, Y, pivot), hipT = project([sdOf(T) * P.hw, P.hip, 0], at, Y, pivot);
    // legs: both knees bent `flex` deg (thigh up toward the camera by half of it, shin back), the bottom leg ON the rock (ankle 0.17 hh over it), the top leg stacked on it (or hanging over the edge into the pool)
    const a1 = P.thigh, b1 = P.shin, D3 = Math.sqrt(a1 * a1 + b1 * b1 + 2 * a1 * b1 * Math.cos(flex * D2R));   const dD0 = 0;
    // the bottom leg: knee bent `flex` deg (the ankle at 3D distance D3 from the hip, its toe kept level with the ball: foot.flat, so the stock "free toe never sinks" clamp does not lift it), ankle 0.15 hh over the rock
    const lat = (surf - 0.15 * k - hipB[1]) / k, zB = 0.05;
    const ankB = [hipB[0] + dir * Math.sqrt(Math.max(0.01, D3 * D3 - lat * lat - zB * zB)) * k, surf - 0.15 * k + pl(zB)];
    const restT = [ankB[0] + dir * 0.05 * k, ankB[1] - 0.34 * k - pl(zB) * 0 + pl(0.2) - pl(zB)];
    const hangT = [edge + dir * (0.22 * k + (o.footDx ?? 0) * k) + sl * k * 0.4 * dir, lerp(surf - 0.1 * k, water + (0.2 + 0.4 * sink) * k, 1)];
    const inW = footIn > 0 || sink > 0;
    p.feet = {};
    for (const S of [B, T]) {
      let tg = S === B ? ankB : inW ? [lerp(restT[0], hangT[0], footIn), lerp(restT[1], hangT[1], footIn)] : restT, cz = S === B ? 0.02 : 0.2;
      const hp = S === B ? hipB : hipT, reach = (th * 0.995) * k, d = Math.hypot(tg[0] - hp[0], tg[1] - hp[1]);
      if (d > reach) tg = [hp[0] + ((tg[0] - hp[0]) * reach) / d, hp[1] + ((tg[1] - hp[1]) * reach) / d];
      const an = toFig(tg, at, Y, pivot, S === B ? zB : cz);
      an[2] = S === B ? zB : Math.max(an[2], 0.02);
      p.feet[S] = { ball: ballFor(an, 66, P), pitch: 66, planted: false, flat: true, yaw: 0 };
    }
    // arms: the bottom arm lies on the rock, the elbow ahead of the head, the forearm folded back under the cheek (her pillow); the top arm lies along her side over the hip
    const T0 = solve({ ...p, hands: {} }, P).T, shB = B === "L" ? T0.sL : T0.sR, shT = T === "L" ? T0.sL : T0.sR, sB = sdOf(B), sT = sdOf(T);
    const shS = project(shB, at, Y, pivot), hd0 = project([0, P.head, 0], at, Y, pivot);
    // the arm is drawn flat (folkFigure flatArm: full bone lengths in the picture plane): a wrist right beside the shoulder puts the elbow ua away along the rock, ahead of the head, with the forearm folded back over the upper arm
    const wS = [shS[0] - dir * 0.1 * k, surf - ah * k + pl(0.5)], eP = [shS[0] - dir * 1.0 * k, surf - 0.14 * k + pl(0.1)];
    const hBrest = { at: toFig(wS, at, Y, pivot, 0.55), elbow: toFig(eP, at, Y, pivot, 0.1), pose: "open", touch: { id: person.owner } };
    const push = [shS[0] - dir * 0.35 * k, surf - 0.14 * k];   // waking: she props herself on the hand under the shoulder, the elbow behind it
    const hB = w > 0 ? { at: toFig([lerp(wS[0], push[0], w), lerp(wS[1], push[1], w)], at, Y, pivot, lerp(0.55, 0.3, w)), elbow: toFig([lerp(eP[0], shS[0] + dir * 0.3 * k, w), lerp(eP[1], surf - 0.5 * k, w)], at, Y, pivot, lerp(0.1, -0.2, w)), pose: "open", touch: { id: person.owner } } : hBrest;
    // L2 (11 Dec 2026): the top arm is nearly straight and its elbow bent to the TOP side, 0.1 hh under the stock's ELBOW_UP limit (folklimbs flatArm: wrist below the
    // shoulder -> an elbow over shoulder - 0.1 hh is flipped down); the slide rotated the line until it crossed that limit (114 px ARM_POP, S03). The pole now lies on the
    // body side (the elbow rests on her flank, under the line), so the guard never fires and the elbow follows the slide
    const wrT = [sT * 0.46, P.hip - 0.4, 0.4], hT = { at: wrT, elbow: add(shT, [-sT * TOP_POLE_IN, -0.9, 0.2]), pose: "open" };
    if (w > 0 && o.grabAt) { const g = toFig(o.grabAt, at, Y, pivot, 0.3); hT.at = add(wrT, mul(sub(g, wrT), w)); hT.elbow = add(hT.elbow, mul(sub(add(shT, [sT * 0.5, 0.1, 0.6]), hT.elbow), w)); }
    p.hands = { [B]: hB, [T]: hT };
    return { at, p };
  };
  const solveR = (F) => solveQ(person, F.p, F.at), RS = 0.14, RH = 0.24, RK = 0.18;
  const bot = (R) => ({ sh: R.P["shoulder" + B][1] + RS * k, hp: R.P["hip" + B][1] + RH * k, kn: R.P["knee" + B][1] + RK * k - pl(R.J["knee" + B][2]) });
  // rest contact (wake 0): tilt the torso axis (at most 5 deg) so shoulder and hip rest on the rock together, then drop the body onto it. Waking lifts head + shoulders about the SAME pelvis (no travel)
  const dD = 0;
  const f = (tau) => { const b = bot(solveR(build(surf - 0.6 * k, tau, 0, 0, 0.3, dD))); return b.sh - b.hp; };
  const headY = (ht) => solveR(build(atY, tau, 0, ht, ah, dD)).P.head[1] + 0.5 * k - (surf - 0.3 * k + pl(0.5));   // the head's lowest point vs the top of the arm under it (> 0: sunk in)
  const f0 = f(-5), f1 = f(5), tau = clamp(f0 === f1 ? 0 : -5 + (10 * -f0) / (f1 - f0), -5, 5);
  let atY = surf - 0.6 * k; for (let i = 0; i < 5; i++) { const b = bot(solveR(build(atY, tau, 0, 0, 0.3, dD))); atY += surf - Math.max(b.sh, b.hp); }   // the ankles are screen targets: settle in a few passes
  let a0 = 0, a1 = 0.9;   // the elbow rests on the rock (its lowest point on the plane): bisect the height of the wrist target (the flat arm's fold decides where the elbow lands)
  const elbowDown = (a) => { const Rr = solveR(build(atY, tau, 0, 0, a, dD)); return Rr.P["elbow" + B][1] + 0.13 * k - pl(Rr.J["elbow" + B][2]) - surf; };
  for (let i = 0; i < 20; i++) { const m = (a0 + a1) / 2; if (elbowDown(m) > 0) a0 = m; else a1 = m; }
  const ah = (a0 + a1) / 2;
  let h0 = -25, h1 = 25;   // the head rests on the arm: head bottom = arm top (bisect on the head roll; at most 25 deg)
  for (let i = 0; i < 24; i++) { const m = (h0 + h1) / 2; if (headY(m) > 0) h0 = m; else h1 = m; }
  const ht = (h0 + h1) / 2, F = build(atY, tau, wake, ht, ah, dD); let R = solveR(F);
  if (wake > 0.05) {   // waking: the head follows the neck line (headcheck HEAD_TILT): turn it to the neck -> head direction, three damped passes
    for (let i = 0; i < 3; i++) {
      const nk = R.P.neck, hc = R.P.head, a = (Math.atan2(hc[0] - nk[0], -(hc[1] - nk[1])) / D2R), cur = F.p.head.tilt + F.at.rot;
      F.p.head = headTilt(P, F.p.head.tilt + (wrap(a - cur)) * 0.5 * wake, F.p.head.nod); R = solveR(F);
    }
  }
  const pt = (nm) => [R.P[nm][0], R.P[nm][1]], gp = (nm, r) => +((surf - (R.P[nm][1] + r * k)) / k).toFixed(3);
  const rest = solveR(build(atY, tau, 0, ht, ah, dD)), gap = (nm, r) => +((surf + (/knee|wrist|elbow/.test(nm) ? pl(rest.J[nm][2]) : 0) - (rest.P[nm][1] + r * k)) / k).toFixed(3);
  // gaps (hh, + = above the rock, at rest): hip, shoulder, thigh (knee), forearm under the head (wrist; its top touches the head: head bottom - forearm top)
  const gaps = { hip: gap("hip" + B, RH), shoulder: gap("shoulder" + B, RS), thigh: gap("knee" + B, RK), arm: gap("elbow" + B, 0.13), headOnArm: +(((surf - 0.28 * k + pl(0.5)) - (rest.P.head[1] + 0.5 * k)) / k).toFixed(3) };
  void gp;
  return { kind: "lieSide", pose: F.p, at: F.at, dir, view, surf, edge, water, x, tilt: tau, gaps,
    contacts: { hip: pt("hip" + B), shoulder: pt("shoulder" + B), thigh: pt("knee" + B), arm: pt("wrist" + B), head: pt("head") },
    ankle: { L: pt("ankleL"), R: pt("ankleR") }, foot: pt("ankle" + T), toe: pt("toe" + T), headAt: pt("head"), wrist: pt("wrist" + T), hip: pt("pelvis"),
    cut: footIn > 0 || sink > 0 ? { y: water, x: edge, keep: "above" } : null, dirOf: dir, state: { pose: F.p } };
}

// the figure, with the water cut when the legs are in the pool: everything right of `edge` and under `water` is hidden (clip the whole figure)
export function drawLie(person, s, o = {}) {
  const ds = person.layers?.length ? drawLayered : drawStock, svg = ds(person, s.pose, s.at);
  if (!(s.cut && o.cut !== false)) return svg;
  const id = uid("lc"), W = 4000;   // keep everything except the quarter plane beyond the edge (x past it on the feet side) and under the water line
  const d = s.dir > 0 ? `M-${W},-${W} H${W} V${n(s.cut.y)} H${n(s.cut.x)} V${W} H-${W} Z` : `M-${W},-${W} H${W} V${W} H${n(s.cut.x)} V${n(s.cut.y)} H-${W} Z`;
  return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${svg}</g>`;
}

// ================================================================== futonLie
const QUILT = { indigo: "#4f5f8c", rust: "#a65a3a", pink: "#dba9a6", girl: "#b8323a" };   // "girl" = the girl's futon: #b8323a with cream dots #f1e9d8 r 0.09 hh every 0.5 hh (key-I10)
const DOT = "#f1e9d8";
const rotv = (d, a) => { const c = Math.cos(a * D2R), s = Math.sin(a * D2R); return [d[0] * c - d[1] * s, d[0] * s + d[1] * c]; };
const bisect = (f, lo, hi) => { let a = lo, b = hi; const fa = f(a) > 0; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if ((f(m) > 0) === fa) a = m; else b = m; } return (a + b) / 2; };
const mid2 = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
// the foot pitch (deg, heel up about the ball) that makes the foot's heel -> toe axis point `target` deg on SCREEN (0 = right, 90 = down) after the body is rolled by `rot` (a foot faces the figure's forward, which at yaw Y points screen right when sin Y > 0)
const wrap = (a) => ((a % 360) + 540) % 360 - 180;
function footPitchFor(Y, rot, target) {
  const f = Math.sin(Y * D2R) >= 0 ? 1 : -1; let best = 0, be = 1e9;
  for (let p = -85; p <= 85; p += 1) { const a = Math.atan2(Math.sin(p * D2R), f * Math.cos(p * D2R)) / D2R + rot, e = Math.abs(wrap(a - target)); if (e < be) { be = e; best = p; } }
  return best;
}

export function futonLie(A, t, o = {}) {
  if (o.view === "feet" || o.view === "above") return futonLie3D(A, t, o);
  const person = A.person, P = A.P, k = o.k ?? 88, dir = o.dir ?? 1, view = o.view ?? "side", Y = (view === "above34" ? 50 : 90) * dir;
  const pillow = o.pillow ?? [300, 800], pillowH = o.pillowH ?? 0.35, mat = o.mat ?? pillow[1] + (pillowH + 0.5) * k, rb = P.pelvisBack, nearS = dir > 0 ? "R" : "L", th = P.thigh + P.shin;
  // ---- the lying fit: the pelvis rests on the mattress, the head centre lands on the pillow point (the torso rises over the mattress by whatever that takes)
  const p0 = stand(0, { contra: dir, blinks: [] }, P); p0.root = [0, P.hip, 0]; p0.head = { yaw: 0, nod: -6, tilt: 0 };
  const J0 = solve(p0, P).J, at0 = { x: 0, y: 0, k, yaw: Y }, hs = project(J0.head, at0, Y, J0.pelvis), ps = project(J0.pelvis, at0, Y, J0.pelvis), d0 = [hs[0] - ps[0], hs[1] - ps[1]];
  const pelY = mat - rb * k, angLie = bisect((a) => pillow[1] - rotv(d0, dir * a)[1] - pelY, -89.9, -20);
  const pel = [pillow[0] - rotv(d0, dir * angLie)[0], pelY];                      // the pelvis on screen: fixed for the whole move
  // ---- phases
  const uS = o.sitUp == null ? 0 : ease((t - o.sitUp) / (o.sitDur ?? 14 / 30)), kn = clamp(val(o.knees, t, o.wallSit != null ? ease((t - o.wallSit) / 0.8) : 0));
  const angSit = o.sitAng ?? (o.wallSit != null ? -8 : -4), pel0 = [...pel];
  // o.wall (px x of the wall behind the head end): he scoots back until the back of his pelvis touches it, over o.scootDur (0.7 s) from the end of the sit-up; backX = that wall point
  const scT = o.wall == null ? 0 : ease((t - ((o.sitUp ?? 0) + (o.sitDur ?? 14 / 30) * 0.6)) / (o.scootDur ?? 0.7)), scD = o.wall == null ? 0 : pel0[0] - (o.wall + dir * (rb + 0.12) * k);
  pel[0] = pel0[0] - scD * scT;
  const atPel = (rot) => ({ x: pel[0], y: pel[1] + P.hip * k, k, yaw: Y, rot, on: o.on }), pivot = [0, P.hip, 0];
  const hipLie = (S) => { const q = project([sdOf(S) * P.hw, P.hip, 0], atPel(dir * angLie), Y, pivot); return q; };
  const pf = (rot) => footPitchFor(Y, rot, dir > 0 ? -75 : -105);   // the foot keeps its lying look on screen (toes up, 15 deg toward the feet end) while the body turns
  const make = (angN, dozeN, hands, lean = 0) => {
    const rot = dir * angN, at = atPel(rot), p = stand(t, { contra: dir, blinks: [] }, P);
    p.root = [0, P.hip, 0]; p.yaw = 0; p.twist = 0; p.pitch = 0; p.side = 0; p.bend = lean; p.roll = 0; p.cloth = { run: 0, kneel: 0, sit: 0 }; p.sway = 0;
    const eyes = o.eyes ?? "shut", look = o.lookAt ? clamp((o.lookAt[0] - pillow[0]) / (3 * k), -1, 1) : 0;
    p.expr = eyes === "shut" ? { state: "calm", blink: 1 } : eyes === "look" ? { state: "calm", look } : (o.expr ?? "calm");
    { const nd = lerp(-6, 6, uS) + 6 * dozeN; p.head = headTilt(P, dir * (lean + (o.dozeDeg ?? 20) * dozeN), nd); }
    p.feet = {}; p.legPoles = {};
    for (const S of ["L", "R"]) {
      const hl = hipLie(S), hp = project([sdOf(S) * P.hw, P.hip, 0], at, Y, pivot), D = lerp(0.97 * th, 0.82 * P.thigh, kn) * k, an = [hl[0] + dir * D, mat - (P.ankle + 0.08) * k];
      const tg = toFig(an, at, Y, pivot, hp[2]), q = pf(rot);
      p.feet[S] = { ball: ballFor(tg, q, P), pitch: q, planted: false, yaw: 0 };
      p.legPoles[S] = toFig([(hp[0] + an[0]) / 2, (hp[1] + an[1]) / 2 - k], at, Y, pivot, hp[2]);
    }
    p.hands = {};
    const T1 = solve({ ...p, hands: {} }, P).T, sdn = sdOf(nearS), shN = nearS === "L" ? T1.sL : T1.sR;
    if ((o.arm ?? "under") === "out" && uS < 0.5) p.hands[nearS] = { at: [sdn * 0.42, P.hip - 0.2, 0.5], elbow: add(shN, [sdn * 0.5, -0.4, 0.4]), pose: "open" };
    // sitting up: the hands rest in the lap (or hold the axe); the elbows bend down on screen, whatever the body's angle, so they never flip sides
    const shScr = (S) => project(S === "L" ? T1.sL : T1.sR, at, Y, pivot), down = (S, w) => { const sp = shScr(S); return toFig([(sp[0] + w[0]) / 2 - dir * 0.2 * k, (sp[1] + w[1]) / 2 + 0.9 * k], at, Y, pivot, sp[2]); };
    if (uS > 0 && !hands) for (const S of ["L", "R"]) {
      const sh = S === "L" ? T1.sL : T1.sR, hang = add(sh, [sdOf(S) * 0.05, -0.985 * (P.ua + P.fa), 0]), w = [pel[0] + dir * (0.55 + 0.35 * (S === nearS ? 0 : 1)) * k, pel[1] - 0.3 * k], lap = toFig(w, at, Y, pivot, shScr(S)[2]);
      p.hands[S] = { at: add(hang, mul(sub(lap, hang), uS)), elbow: uS > 0.3 ? down(S, w) : add(sh, [sdOf(S) * 0.4, -0.9, 0.2 + 0.4 * uS]), pose: "open" };
    }
    if (hands) for (const S of ["L", "R"]) p.hands[S] = { at: toFig(hands[S], at, Y, pivot, shScr(S)[2]), elbow: down(S, hands[S]), pose: o.axe ? "hold" : "open" };
    return { p, at, R: solveQ(person, p, at) };
  };
  const wantHands = o.axe && uS > 0;   // the axe is in both hands from the sit-up on: in the lap, then up on the knees as they rise (kn 0..1)
  let F = make(lerp(angLie, angSit, uS), 0, null);
  const hd = unit([hs[0] - ps[0], hs[1] - ps[1], 0]), hdir = rotv([hd[0], hd[1]], dir * angLie), dq = (P.head - 0.5 - P.hip - 0.15) * k;   // the quilt starts 0.15 hh under the chin
  // the quilt stations (screen): start (chin - 0.15 hh -> lap), pelvis, knees, ankles, toes, 0.4 hh past the feet; [centre, half thickness hh, half width hh 1.0 = 2.2 x the shoulder width]
  const stationsOf = (Rr) => {
    const q = (nm) => [Rr.P[nm][0], Rr.P[nm][1]], md = (a, b) => mid2(q(a), q(b)), s0 = [lerp(pel[0] + hdir[0] * dq, pel[0] + dir * 0.25 * k, uS), lerp(pel[1] + hdir[1] * dq, pel[1] - 0.05 * k, uS)];
    const toe9 = [lerp(md("ankleL", "ankleR")[0], md("toeL", "toeR")[0], 0.9), lerp(md("ankleL", "ankleR")[1], md("toeL", "toeR")[1], 0.9)];
    return [{ c: s0, th: lerp(0.3, 0.42, uS), w: 1.0 }, { c: [pel[0], pel[1] + 0.02 * k], th: lerp(0.36, 0.48, uS), w: 1.0 }, { c: md("kneeL", "kneeR"), th: 0.26, w: 1.0 }, { c: md("ankleL", "ankleR"), th: 0.2, w: 1.0 }, { c: toe9, th: 0.16, w: 1.0 }, { c: [toe9[0] + dir * 0.4 * k, toe9[1]], th: 0.16, w: 1.0 }];
  };
  // the knee mound: [x, y of the quilt top over the knees]: the axe rests ON it (handle touching the quilt), never above it
  const kneeTop = () => { const Rr = F.R, kx = (Rr.P.kneeL[0] + Rr.P.kneeR[0]) / 2, { top } = quiltOutline({ stations: stationsOf(Rr), mat0: mat, Y, uS, knees: kn, dir }, k); let y = 1e9; for (const q of top) if (Math.abs(q[0] - kx) < 0.35 * k) y = Math.min(y, q[1]); return [kx, y]; };
  let k0 = kneeTop(), ang = lerp(angLie, angSit, uS), dozeU = 0;
  const lapAt = (S) => [pel[0] + dir * (0.55 + 0.35 * (S === nearS ? 0 : 1)) * k, pel[1] - 0.3 * k];
  // the handle lies ON the mound: the haft (radius 0.05 hh) touches the quilt top; the hand is moved so its GRIP (not its wrist) lands there (hdy, measured once with the knees fully up)
  let hdy = 0;
  const handsAt = (kt, kk = kn) => { const kn2 = { R: [kt[0] - dir * 0.1 * k, kt[1] + hdy], L: [kt[0] + dir * 0.28 * k, kt[1] + hdy] }; return Object.fromEntries(["L", "R"].map((S) => [S, [lerp(lapAt(S)[0], kn2[S][0], kk), lerp(lapAt(S)[1], kn2[S][1], kk)]])); };
  if (wantHands) {
    const probe = { id: "probe", grip: [0, 0], k: 1, turn: false, rot0: 0, draw: () => "" }, Fk = make(ang, 0, handsAt(kneeTop(), 1));
    hdy = kneeTop()[1] - 0.05 * k - quiet(() => holdProp(person, Fk.p, Fk.at, nearS, probe)).y;   // grip y -> mound top - haft radius
    F = make(ang, 0, handsAt(k0)); k0 = kneeTop();
  }
  if (o.doze != null && uS >= 1) {   // the doze: the head drops 20 deg (o.dozeDeg) and the back rounds 8 deg; the hands stay on the haft, the haft stays ON the knee mound
    const hands = wantHands ? handsAt(k0) : null;
    dozeU = ease((t - o.doze) / (o.dozeDur ?? 1.0)); ang = angSit;
    F = make(ang, dozeU, hands, 8 * dozeU);
  }
  const R = F.R, pt = (nm) => [R.P[nm][0], R.P[nm][1]], mdp = (a, b) => mid2(pt(a), pt(b));
  const st = stationsOf(R);
  return { kind: "futonLie", pose: F.p, at: F.at, dir, view, mat, pel, ang, uS, knees: kn, dozeU, quilt: o.quilt ?? "indigo", head: pt("head"), pillow, knee: k0, backX: pel[0] - dir * (rb + 0.12) * k, scoot: scT,
    wrist: { L: pt("wristL"), R: pt("wristR") }, near: nearS, stations: st, Y, mat0: mat, state: { pose: F.p } };
}

// the quilt over the body from the chest (or the lap) to the toes: a draped hull round the stations, a turned cuff at the top, 3 quilting lines
// the quilt outline (screen): top and bottom point lists from the stations; shared by the drawing and by the axe (it rests on the knee mound)
function quiltOutline(s, k) {
  const sY = Math.abs(Math.sin(s.Y * D2R)), cY = Math.abs(Math.cos(s.Y * D2R)), sm = (u) => u * u * (3 - 2 * u), top = [], bot = [], N = 6, st = s.stations;
  for (let i = 0; i < st.length - 1; i++) for (let j = 0; j < N; j++) {
    const u = j / N, e = sm(u), a = st[i], b = st[i + 1], c = [lerp(a.c[0], b.c[0], u), lerp(a.c[1], b.c[1], u)], th = lerp(a.th, b.th, e), w = lerp(a.w, b.w, e), h = (th * sY + w * cY * 0.55 + 0.1) * k;
    top.push([c[0], c[1] - h]); bot.push([c[0], s.mat0 + (0.07 + w * cY * 0.3) * k]);
  }
  const e = st[st.length - 1], e0 = e.c, hE = (e.th * sY + e.w * cY * 0.55 + 0.1) * k;
  top.push([e0[0], e0[1] - hE]); bot.push([e0[0], s.mat0 + (0.07 + e.w * cY * 0.3) * k]);
  const soft = (a) => { for (let r = 0; r < 4; r++) for (let i = 1; i < a.length - 1; i++) a[i] = [a[i][0], 0.25 * a[i - 1][1] + 0.5 * a[i][1] + 0.25 * a[i + 1][1]]; };   // the cloth drapes: no sharp peaks over the knees
  soft(top); soft(bot);
  // lying: the quilt top is PARALLEL to the mat (0 deg), at the height of the chest it rests on; sitting or knees up: it follows the lap and the knee mound
  const free = Math.max(s.uS ?? 0, s.knees ?? 0), flat = Math.min(...top.slice(0, Math.ceil(top.length * 0.6)).map((q) => q[1]));
  for (let i = 0; i < top.length; i++) top[i] = [top[i][0], lerp(flat, top[i][1], free)];
  return { top, bot };
}
function quiltSvg(s, k, colour) {
  if (s.hull) return quilt3dSvg(s, k, colour);
  const base = QUILT[colour] ?? colour, shade = shadeOf(base), lite = mix(base, "#ffffff", 0.22), dir = s.dir, { top, bot } = quiltOutline(s, k);
  const eT = top.at(-1), eB = bot.at(-1), cu = Math.max(1, top.findIndex((q) => Math.hypot(q[0] - top[0][0], q[1] - top[0][1]) >= 0.25 * k));
  const pts = [...top, [eT[0] + dir * 0.02 * k, eT[1] + 0.07 * k], [eB[0] + dir * 0.02 * k, eB[1] - 0.05 * k], ...bot.slice().reverse()], d = smoothD(pts, true, 0.2), id = uid("qc");   // a rounded rectangle with a square end
  let g = `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${n(2 * inkW(k))}" stroke-linejoin="round"/><path d="${d}" fill="${base}"/><clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">`;
  // a soft shade low on the body side, a lighter band along the top, the fold band (0.25 hh) at the top end, quilting lines across; the girl's quilt carries the cream dots
  g += `<path d="${pathD([...top.map((q, i) => [q[0], lerp(q[1], bot[i][1], 0.55)]), ...bot.slice().reverse()])}" fill="${shade}" opacity="0.4"/>`;
  g += `<path d="${pathD([...top, ...top.map((q) => [q[0], q[1] + 0.13 * k]).reverse()])}" fill="${lite}" opacity="0.7"/>`;
  if (colour === "girl" || s.dots) for (let xs = 0.25, r = 0; xs < 20; xs += 0.5, r++) { const i = top.findIndex((q) => Math.abs(q[0] - top[0][0]) >= xs * k); if (i < 0 || i >= top.length - 1) break; for (const fr of r % 2 ? [0.3, 0.75] : [0.52]) g += `<circle cx="${n(top[i][0])}" cy="${n(lerp(top[i][1], bot[i][1], fr))}" r="${n(0.09 * k)}" fill="${DOT}"/>`; }
  g += `<path d="${pathD([top[0], top[cu], bot[cu], bot[0]])}" fill="${lite}"/><path d="${pathD([top[cu], bot[cu]], false)}" stroke="${shade}" stroke-width="${n(Math.max(1.5, 0.025 * k))}" fill="none"/>`;
  if (colour !== "girl" && !s.dots) for (const f of [0.3, 0.55, 0.8]) { const i = Math.round(f * (top.length - 1)); g += `<path d="M${n(top[i][0])},${n(top[i][1] + 0.1 * k)} Q${n(top[i][0] + dir * 0.06 * k)},${n((top[i][1] + bot[i][1]) / 2)} ${n(bot[i][0])},${n(bot[i][1])}" stroke="${shade}" stroke-width="${n(Math.max(1.2, 0.02 * k))}" fill="none" opacity="0.55"/>`; }
  return g + `</g>`;
}

// the person lying + the quilt over the body, in the right order; the arm that is out is drawn again over the quilt (clipped round its wrist)
export function drawFuton(person, s, o = {}) {
  const ds = person.layers?.length ? drawLayered : drawStock, k = s.at.k;
  let svg = ds(person, s.pose, s.at);
  if (o.quilt !== false) svg += quiltSvg(s, k, s.quilt);
  if (s.pose.hands?.[s.near] && s.uS < 0.5 && o.quilt !== false) {   // the arm that lies out is on top of the quilt: redraw it through a mask of its own outline
    const R = solveQ(person, s.pose, s.at), id = uid("fa"), pa = R.parts.find((p) => p.name === "arm" + s.near), ph = R.parts.find((p) => p.name === "hand" + s.near);
    const dd = [pa, ph].map((p) => pathD(p.outline)).join(" ");
    svg += `<mask id="${id}" maskUnits="userSpaceOnUse" x="-5000" y="-5000" width="10000" height="10000"><path d="${dd}" fill="#fff" stroke="#fff" stroke-width="${n(0.06 * k)}" stroke-linejoin="round"/></mask><g mask="url(#${id})">${quiet(() => ds(person, s.pose, s.at))}</g>`;
  }
  return svg;
}
const LOGS = ["__ARMLOG", "__HANDLOG", "__LEGLOG", "__HEADLOG", "__FOOTLOG", "__PROPLOG", "__SURFLOG"];
function quiet(fn) { const keep = LOGS.map((l) => globalThis[l]); LOGS.forEach((l) => { globalThis[l] = []; }); try { return fn(); } finally { LOGS.forEach((l, i) => { globalThis[l] = keep[i]; }); } }

// ================================================================== dragFeetFirst
// the girl on her front, dragged by the ankles: head and arms trail toward the head side, the feet lead. o.reverseAt (s): from there (over o.revDur 0.5 s) the pull
// turns round: she is pulled back out by the arms (hands held at s.handsAt), legs trail behind. The position is the integral of the speed, so the reversal has no seam.
export function dragFeetFirst(A, t, o = {}) {
  const person = A.person, P = A.P, k = o.k ?? 88, view = o.view ?? "side", speed = o.speed ?? 1.2, T = o.period ?? 16 / 30, t0 = o.t0 ?? 0, th = P.thigh + P.shin;
  const h = o.heading ?? (o.dir < 0 ? 180 : 0), fd = [Math.cos(h * D2R), Math.sin(h * D2R)], hd = [-fd[0], -fd[1]], dir = fd[0] >= 0 ? 1 : -1;   // fd = the screen direction the feet lead; hd = toward her head
  const rot = h - 90, Y = view === "above" ? (dir > 0 ? 150 : -150) : -90 * dir, floor = o.y ?? 1000, tt = t - t0;
  const rAt = (x) => (o.reverseAt == null ? 0 : ease((x - o.reverseAt) / (o.revDur ?? 0.5))), r = rAt(tt);
  let trav = 0; { const N = Math.max(0, Math.ceil(tt * 120)); for (let i = 0; i < N; i++) trav += speed * (1 - 2 * rAt((i + 0.5) * (tt / N))) * (tt / N); }   // hh travelled along fd
  const x0 = o.x ?? 540, y0 = o.pelY ?? (floor - 0.4 * k), pelX = x0 + fd[0] * trav * k, pelYa = y0 + fd[1] * trav * k;
  const pivot = [0, P.hip, 0], ankY = floor - (P.ankle + lerp(0.28, 0.06, r)) * k;
  // the claw: the arm is drawn flat at full length (an elbow may not rise over the shoulder while the hand is below it), so both arms lie almost straight on the mat; a hand takes 8 f: it lifts (0.15 hh), reaches 0.06 hh further and lands, then the other (grip = the fist closes while it is planted)
  const claw = (u) => { u = ((u % 1) + 1) % 1; const R0 = 0.997 * (P.ua + P.fa), drift = 0.02; return u < 0.5 ? { rel: R0 - drift * (u / 0.5), lift: 0, grip: true } : { rel: R0 - drift + 1.3 * drift * ease((u - 0.5) / 0.5) - 0.3 * drift * ease((u - 0.5) / 0.5) ** 2 * 0, lift: 0.15 * Math.sin(Math.PI * (u - 0.5) / 0.5), grip: false }; };
  let handsAt = null;
  const build = (atY) => {
    const at = { x: pelX, y: atY, k, yaw: Y, rot, on: o.on }, p = stand(tt, { contra: dir, blinks: [] }, P);
    p.root = [0, P.hip, 0]; p.yaw = 0; p.twist = 0; p.pitch = 0; p.side = 0; p.bend = 0; p.roll = 0; p.cloth = { run: 0, kneel: 0, sit: 0 }; p.sway = 0;
    p.expr = o.expr ?? "fear";
    p.head = { ...headTilt(P, view === "above" ? 0 : dir * (o.headLift ?? 62), -12), yaw: (o.headTurn ?? 55) * dir * (view === "above" ? 0.5 : 1) };   // the head turned to one side (cheek toward the camera), lifted a little off the mat
    p.feet = {}; p.legPoles = {};
    const q = footPitchFor(Y, rot, dir > 0 ? 12 : 168);   // toes trail along the floor, pointing away from the head
    for (const S of ["L", "R"]) {
      const hp = project([sdOf(S) * P.hw, P.hip, 0], at, Y, pivot), an = [hp[0] + fd[0] * 1.02 * th * k, view === "above" ? hp[1] + fd[1] * 1.02 * th * k : ankY];
      p.feet[S] = { ball: ballFor(toFig(an, at, Y, pivot, hp[2]), q, P), pitch: q, planted: false, yaw: 0 };
      p.legPoles[S] = [0, 0, 0.3];   // knees only bend forward (down on a prone body): the legs are drawn straight
    }
    p.hands = {};
    const T0 = solve({ ...p, hands: {} }, P).T, reach = (P.sw * 0 + (P.shoulder - P.hip) + 0.9 * (P.ua + P.fa)) * k;
    // where the father's hands are: straight ahead of her along her head direction, one reach from her pelvis (o.handsTo overrides)
    handsAt = o.handsTo ?? [pelX + hd[0] * reach, view === "above" ? pelYa + hd[1] * reach : floor - 0.14 * k];
    for (const S of ["L", "R"]) {
      const shS = project(S === "L" ? T0.sL : T0.sR, at, Y, pivot), cz = shS[2], sh3 = S === "L" ? T0.sL : T0.sR, c = claw(tt / T + (S === "L" ? 0 : 0.5));
      const wc = [shS[0] + hd[0] * c.rel * k, (view === "above" ? shS[1] + hd[1] * c.rel * k : floor - 0.14 * k) - c.lift * k];
      const side = (S === "L" ? 1 : -1) * 0.09 * k, wh = [handsAt[0] - hd[1] * side * 0 + (fd[1] ? side * 0.7 : 0), handsAt[1] + (fd[1] ? 0 : side * 0.0)];
      const w = [lerp(wc[0], wh[0], r), lerp(wc[1], wh[1], r)];
      p.hands[S] = { at: toFig(w, at, Y, pivot, cz), elbow: view === "above" ? add(sh3, [sdOf(S) * 0.5, 0.2, 0.9]) : add(sh3, [sdOf(S) * 0.2, 0, -0.9]), pose: c.grip && r < 0.5 ? "hold" : "open", touch: { id: person.owner } };
    }
    return { p, at };
  };
  let atY = (view === "above" ? pelYa : floor - 0.4 * k) + P.hip * k, F = build(atY), R;
  if (view !== "above") {
    const names = ['shoulderL', 'shoulderR', 'chest', 'waist', 'pelvis'];   // chest and belly ON the mat: the torso settles on its own joints (the wrists, elbows and head are placed on or over the floor)
    for (let i = 0; i < 4; i++) { R = solveQ(person, F.p, F.at); atY += floor - lowest(R, k, names); F = build(atY); }
  }
  R = solveQ(person, F.p, F.at);
  const pt = (nm) => [R.P[nm][0], R.P[nm][1]];
  const cut = o.cut ? { c: o.cut.c ?? o.cut, n: o.cut.n ?? fd } : null;   // the dark corner: keep what is behind the line (points p with (p - c) . n < 0)
  return { kind: "dragFeetFirst", pose: F.p, at: F.at, view, heading: h, dir, floor, x: pelX, rev: r, travel: trav, ankle: { L: pt("ankleL"), R: pt("ankleR") }, ankleMid: mid2(pt("ankleL"), pt("ankleR")), kneeMid: mid2(pt("kneeL"), pt("kneeR")), vel: [fd[0] * speed * (1 - 2 * r), fd[1] * speed * (1 - 2 * r)], tt, headAt: pt("head"), wrist: { L: pt("wristL"), R: pt("wristR") }, handsAt, hip: pt("pelvis"), cut, state: { pose: F.p } };
}
// hair and hem lag 4-8 f behind the pull (K2-2): the hair locks stream away from the pull from the head, the hem lobes lift off the thighs the same way, by speed x (4..8 f, breathing with the claw cycle);
// the whole figure is at rest when she is not moving. back = drawn before the figure (hair past the head), front = over it (hem lobes).
function lagSvg(person, s) {
  const k = s.at.k, v = s.vel, sp = Math.hypot(v[0], v[1]);
  if (sp < 0.05) return { back: "", front: "" };
  const lg = [-v[0] / sp, -v[1] / sp], nr = [-lg[1], lg[0]], ph = (s.tt * 30) / 16 * 2 * Math.PI, f8 = (6 + 2 * Math.sin(ph)) / 30, L = sp * f8 * k * (s.view === "above" ? 1 : 1);
  const hair = person.colours.hair ?? "#15111c", top = person.colours.top ?? "#e6e2ee", topS = person.colours.topS ?? shadeOf(top), sw = Math.max(1.5, 0.03 * k);
  const lock = (root, len, wid, wav, col, edge) => {   // a tapered lock from root along lg, bent by wav (px) sideways
    const tip = [root[0] + lg[0] * len, root[1] + lg[1] * len], mid = [(root[0] + tip[0]) / 2 + nr[0] * wav, (root[1] + tip[1]) / 2 + nr[1] * wav];
    const a1 = [root[0] + nr[0] * wid / 2, root[1] + nr[1] * wid / 2], a2 = [root[0] - nr[0] * wid / 2, root[1] - nr[1] * wid / 2];
    const m1 = [mid[0] + nr[0] * wid * 0.3, mid[1] + nr[1] * wid * 0.3], m2 = [mid[0] - nr[0] * wid * 0.3, mid[1] - nr[1] * wid * 0.3];
    return `<path d="M${n(a1[0])},${n(a1[1])} Q${n(m1[0])},${n(m1[1])} ${n(tip[0])},${n(tip[1])} Q${n(m2[0])},${n(m2[1])} ${n(a2[0])},${n(a2[1])} Z" fill="${col}" stroke="${edge}" stroke-width="${n(sw)}" stroke-linejoin="round"/>`;
  };
  let back = "", front = "";
  const hd = s.headAt, ct = 0.5 * k;
  for (const [i, off] of [-0.22, 0.02, 0.24].entries()) back += lock([hd[0] + nr[0] * off * k, hd[1] + nr[1] * off * k], ct + L * (1.1 - 0.25 * i) + 0.05 * k, 0.26 * k, Math.sin(ph + i * 1.7) * 0.07 * k, hair, INK);
  const kn = s.kneeMid;
  for (const [i, off] of [-0.13, 0.13].entries()) front += lock([kn[0] + nr[0] * off * k, kn[1] + nr[1] * off * k], 0.22 * k + L * (0.9 + 0.2 * i), 0.2 * k, Math.sin(ph + 2 + i * 2.1) * 0.05 * k, top, INK);
  void topS;
  return { back, front };
}
// the drag drawn, the legs swallowed by the dark corner: a half-plane cut (o.cut = { c: [x, y], n: [nx, ny] }), the figure kept where (p - c) . n < 0
export function drawDrag(person, s) {
  const ds = person.layers?.length ? drawLayered : drawStock, lag = lagSvg(person, s), svg = lag.back + ds(person, s.pose, s.at) + lag.front;
  if (!s.cut) return svg;
  const id = uid("dc"), c = s.cut.c, nn = unit([s.cut.n[0], s.cut.n[1], 0]), tg = [-nn[1], nn[0]], W = 5000;
  const a = [c[0] + tg[0] * W, c[1] + tg[1] * W], b = [c[0] - tg[0] * W, c[1] - tg[1] * W];
  return `<clipPath id="${id}"><path d="${pathD([a, b, [b[0] - nn[0] * W, b[1] - nn[1] * W], [a[0] - nn[0] * W, a[1] - nn[1] * W]])}"/></clipPath><g clip-path="url(#${id})">${svg}</g>`;
}

// ---- futonLie from the feet end (looking up the futon) and from straight above: the body is posed in 3D lying on the mattress (figure y 0 = the mattress top), the
// camera tilt is at.dz (depth moves a point down the screen: feet nearer = lower). No roll: the head stays upright on screen, the face is the front face.
function futonLie3D(A, t, o) {
  const person = A.person, P = A.P, k = o.k ?? 88, dir = o.dir ?? 1, view = o.view, dz = view === "feet" ? 0.5 : 0.95, Y = 0;   // front on: a yawed view shears the (flat-drawn) arms away from the quilt edge
  const pillow = o.pillow ?? [540, 800], pillowH = o.pillowH ?? 0.35, rb = P.pelvisBack, th = P.thigh + P.shin, uS = o.sitUp == null ? 0 : ease((t - o.sitUp) / (o.sitDur ?? 14 / 30));
  const hHead = pillowH + 0.5, L = P.head - P.hip, dLie = Math.asin(clamp((hHead - rb) / L, -1, 1)) / D2R;   // the torso rises this many deg over the mattress
  const pitchLie = -90 + dLie, pitchSit = o.sitAng ?? -4;
  const mk = (pitch) => {
    const p = stand(t, { contra: dir, blinks: [] }, P);
    p.root = [0, rb, 0]; p.yaw = 0; p.twist = 0; p.pitch = pitch; p.side = 0; p.bend = 0; p.roll = 0; p.cloth = { run: 0, kneel: 0, sit: 0 }; p.sway = 0;
    const eyes = o.eyes ?? "shut", look = o.lookAt ? clamp((o.lookAt[0] - pillow[0]) / (3 * k), -1, 1) : 0;
    p.expr = eyes === "shut" ? { state: "calm", blink: 1 } : eyes === "look" ? { state: "calm", look } : (o.expr ?? "calm");
    p.head = { yaw: 0, nod: lerp(-8, 4, uS), tilt: 0 }; p.feet = {}; p.legPole = [0, 1, 0.3];
    for (const S of ["L", "R"]) p.feet[S] = { ball: ballFor([sdOf(S) * 0.34, P.ankle + 0.1, 0.98 * th], -35, P), pitch: -35, planted: false, yaw: 0 };
    p.hands = {};
    if ((o.arm ?? "under") === "out" && uS < 0.5) { const sh = solve({ ...p, hands: {} }, P).T.sR; p.hands.R = { at: [-0.75, 1.3, 1.5], elbow: add(sh, [-0.6, 0.1, 0.3]), pose: "open" }; }
    return p;
  };
  // the screen anchor: the lying head centre lands on the pillow point; it stays for the whole move (the pelvis does not move while he sits up)
  let at = { x: 0, y: 0, k, yaw: Y, dz, rot: o.rot ?? 0, on: o.on };
  const JL = solve(mk(pitchLie), P).J, hs = project(JL.head, at, Y, JL.pelvis);
  at = { ...at, x: pillow[0] - hs[0], y: pillow[1] - hs[1] };
  const p = mk(lerp(pitchLie, pitchSit, uS)), R = solveQ(person, p, at), pt = (nm) => [R.P[nm][0], R.P[nm][1]], Jn = solve(p, P).J, pr = (q) => project(q, at, Y, Jn.pelvis);
  // the quilt: stations along z from the chest (or the lap) to the toes; each an arch of half width w and height h over the mattress; the screen hull of all arch points
  const dq = P.head - 0.5 - P.hip - 0.15, z0 = lerp(-dq * Math.cos(dLie * D2R), 0.25, uS), z1 = 0.98 * th + P.foot * 0.5 + 0.4, zs = [z0, 0, 0.5 * th, 0.98 * th, z1];   // from 0.15 hh under the chin to 0.4 hh past the feet
  const h0 = lerp(rb + dq * Math.sin(dLie * D2R) + 0.5, 0.85, uS), hts = [h0, h0, h0, h0, h0], ws = [1.0, 1.0, 1.0, 1.0, 1.0], pts = [];   // parallel to the mat: one height, one width (2.2 x the shoulder width = 2 hh), arms under it
  for (let i = 0; i < zs.length - 1; i++) for (let j = 0; j < 6; j++) {
    const u = j / 6, e = u * u * (3 - 2 * u), z = lerp(zs[i], zs[i + 1], u), h = lerp(hts[i], hts[i + 1], e), w = lerp(ws[i], ws[i + 1], e);
    for (let a = 0; a <= 12; a++) { const q = (Math.PI * a) / 12; pts.push(pr([w * Math.cos(q), h * Math.pow(Math.sin(q), 0.4), z])); }   // a boxy arch: flat top, rounded shoulders
    pts.push(pr([-w, 0, z]), pr([w, 0, z]));
  }
  const seams = [0.3, 0.55, 0.8].map((f) => { const i = Math.min(3, Math.floor(f * 4)), z = lerp(zs[i], zs[i + 1], f * 4 - i), h = lerp(hts[i], hts[i + 1], f * 4 - i), w = lerp(ws[i], ws[i + 1], f * 4 - i); return Array.from({ length: 13 }, (_, a) => pr([w * Math.cos((Math.PI * a) / 12), h * Math.pow(Math.sin((Math.PI * a) / 12), 0.4) + 0.02, z])); });
  const dots = []; for (let z = z0 + 0.5, r = 0; z < z1 - 0.3; z += 0.5, r++) for (let xx = r % 2 ? -0.75 : -0.5; xx <= 0.8; xx += 0.5) { const cs = Math.sqrt(1 - (xx / ws[0]) ** 2), hh = hts[0] * Math.pow(cs, 0.4); dots.push([...pr([xx, hh + 0.02, z]).slice(0, 2), 0.09 * k * (0.5 + 0.5 * cs)]); }
  const c0 = [-1, 1].map((sg) => pr([sg * ws[0], 0.02, z0])), c1 = [-1, 1].map((sg) => pr([sg * ws[0], 0.02, z0 + 0.25]));
  return { kind: "futonLie", pose: p, at, dir, view, mat: pillow[1], pel: pt("pelvis"), ang: p.pitch, uS, knees: 0, dozeU: 0, quilt: o.quilt ?? "indigo", head: pt("head"), pillow, knee: pt("kneeL"), backX: pt("pelvis")[0],
    wrist: { L: pt("wristL"), R: pt("wristR") }, near: "R", hull: convexHull(pts), seams, dots, cuff: [c0[0], c0[1], c1[1], c1[0]], Y, state: { pose: p } };
}
function convexHull(P) {
  const q = P.map((a) => [a[0], a[1]]).sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), lo = [], up = [];
  for (const p of q) { while (lo.length >= 2 && cr(lo.at(-2), lo.at(-1), p) <= 0) lo.pop(); lo.push(p); }
  for (const p of q.slice().reverse()) { while (up.length >= 2 && cr(up.at(-2), up.at(-1), p) <= 0) up.pop(); up.push(p); }
  return lo.slice(0, -1).concat(up.slice(0, -1));
}
function quilt3dSvg(s, k, colour) {
  const base = QUILT[colour] ?? colour, shade = shadeOf(base), lite = mix(base, "#ffffff", 0.22), d = smoothD(s.hull, true, 0.12), id = uid("qc");
  let g = `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${n(2 * inkW(k))}" stroke-linejoin="round"/><path d="${d}" fill="${base}"/><clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">`;
  g += `<path d="${pathD(s.cuff)}" fill="${lite}"/>`;
  if (colour === "girl" || s.dotsOn) for (const q of s.dots) g += `<circle cx="${n(q[0])}" cy="${n(q[1])}" r="${n(q[2])}" fill="${DOT}"/>`;
  else for (const sm of s.seams) g += `<path d="${smoothD(sm, false, 0.5)}" fill="none" stroke="${shade}" stroke-width="${n(Math.max(1.2, 0.022 * k))}" opacity="0.55"/>`;
  return g + `</g>`;
}
