// Folklore stock: EMBRACE (Jorogumo K1, 11 Dec 2026): a father kneels and holds his daughter to his chest. DESIGN rows 10, 12, 32-39.
//   import { embrace, drawEmbrace, embraceHeads } from "./embrace.mjs";
//   const F = actor(father, { dir: 1 }), K = actor(girl, { dir: 1 });      // father = a man preset (kit P man), girl = a child preset; both drawn with drawLayered
//   const s = embrace(F, K, t, { phase: "clutch", yaw: 35 });               // t = seconds INSIDE the phase (clamped to 0 .. s.dur)
//   svg += drawEmbrace(father, girl, s, { x: 540, y: FLOOR, k: 100, center: true });   // both people, in the right order (no shadows)
//   // by hand: drawLayered(father, s.F.pose, { x: x0 + s.F.x * k, y, k, yaw: s.F.yaw, on: "floor" }); the girl with k * 0.94, s.K; draw s.order[0] first.
// PARAMS (o): phase "kneel" | "clutch" (default) | "headUp" | "stroke" | "walk"; yaw = the FATHER's body yaw in deg (+90 faces screen right; default 35)
//   or "overShoulder" (= 155); head 0 | 1 (clutch only: 1 = her head stays on his shoulder, for after headUp / stroke); head0 0 | 1 (walk only: her face on his
//   chest / head on his shoulder when it starts, default 1); travel (walk, hh, default 3); exprF, exprK ("calm": stock pose.expr values); kRatio 0.94 (child k / man k).
// YAWS: 35 / -35 (3/4 both sides: the whole pair is MIRRORED, she always stands on the side of the shoulder she rests on, his front knee is on the other side),
//   90 / -90 (profile: UNUSED by Jorogumo, old arm logic, not fixed), 180 (back), "overShoulder" = 155 (camera behind and to the left of him: his shoulder with her face over it, looking at us; draw at k ~150,
//   shots 37-38). Her head rests on the shoulder NEARER to the camera (sin yaw >= 0: his right), so his face is never behind her hair. Front (0) is NOT supported
//   (a one-knee kneel seen from the front is not approved, ACTIONS.md). A turn between two yaws is a cut: start the next phase at the new yaw.
// PHASES (seconds; the brief's 30 fps frames: 12 f = 0.4 s, 18 f = 0.6 s). Each phase ENDS exactly where the next one starts (s.dur = its length):
//   kneel   1.8  starts at the stock kneel HOLD (F.kneel() at t 1.7 s: one knee, hands on thighs): his arms open 0.5 s, she steps in (2 steps, L then R, planted
//                feet, her arms at her sides) 0.4-1.3 s, her arms go round his neck in 10 f 1.2-1.53 s, his arms close round her back 1.3-1.8 s. Ends = clutch.
//   clutch  any  both arms round her back (hands ON her back: near hand mid-back, other hand low), her arms over his shoulders, her face against his chest, his chin
//                on her head (nod 22), breath 3.4 s. A constant pose: hold it as long as you like. o.head 1 keeps her head on his shoulder (the end of headUp / stroke).
//   headUp  0.4  (12 f) she rises on her toes (heels 38 deg), her head lifts from his chest and rests on his shoulder, tilted 22 deg, face looking past him along his
//                back; his head turns 26 deg to hers and tilts. Ends = clutch { head: 1 } = stroke start.
//   stroke  2.9  his far-side hand leaves her back (0.9 s, slow: a faster hand swings the flat elbow), strokes the back of her head 2 x 18 f = 1.2 s (down and up), returns
//                0.7 s. Ends in the headUp end state (head on shoulder, both hands on her back).
//   walk    ~5.7 BACK view, small k (<= 40): start it after a clutch / headUp played at yaw 125 (the walk turns him from 125 to 180 as he steps off). He stands (stock kneel
//                rise 2.0 s); in the first 1.4 s she is lifted onto his RIGHT hip (she turns to face forward, feet leave the floor, thighs forward, one arm round his neck, the
//                other on his shoulder) and his hands go under her seat / across her back; then walkTo (stock, feet planted) `travel` hh away from us. s.travel (hh) = how far he has
//                walked; the figure walks in place on screen (Y 180: his walk is along the view axis): move the drawing yourself (e.g. y -= travel * k * 0.1, k *= 1 - 0.03 * travel).
// RETURNS { F: { pose, yaw, x }, K: { pose, yaw, x }, order: ["F","K"] | ["K","F"] (draw the first one first), dur, phase, yaw, mirror (+1 | -1), travel,
//   pts: { handNear, handFar, back, hair, cheek, shoulder } in FATHER figure space (adult hh, origin = the floor under his rest pelvis, +x his left, +z forward) plus
//   pts.screen(p, { x, y, k }) -> [px, py] }. x is each person's OWN head heights from the shared origin (play()'s unit): px = x0 + x * k_own, k_girl = 0.94 k.
// drawEmbrace(father, girl, s, { x, y, k, kRatio 0.94, on "floor", center false }): center: true puts the pair's middle at x instead of his floor origin (the yaw of the
//   shot, so planted feet do not move: do not change `center` or the yaw inside a phase chain). From behind (|sin yaw| < 0.3) and overShoulder his forearms are in front of him: only the hanging upper arms are drawn (hangHand). In the 3/4 views drawEmbrace adds overArms(): his forearm + mitten over her back and his head over her hands (logs muted).
// ARM RULES (X5, 11 Dec 2026, FABLE-CHECK 4): every arm is drawn FLAT (stock flatArm: full bone length in the picture plane, elbow on the side its projected 3D elbow lies),
//   so each wrist target is squeezed into the picture plane through its shoulder (flat()) and each elbow pole is a point IN that plane on a FIXED screen side of the shoulder -> wrist
//   direction (pole2(), one side per arm for the whole shot, taken from the finished hug: his elbows go down, hers outward; from behind down). No side flip, no pop.
//   Yaw +-35 (3/4): her arms hang at her sides while she steps in; the WRAP is 10 f (kneel 1.2-1.53 s): forearm folds up first, then the arm swings out and up, hands meeting BEHIND his
//   neck (palms 0.46 hh past the wrists, his head and neck repainted over her hands, never over her head), her elbows at most 0.15 hh above his shoulder line. His arms close 1.3-1.8 s:
//   near arm round her waist, forearm across her BACK (repainted over her by overArms()), mitten flat on her far flank; far arm hangs behind her; in stroke the far hand goes to the back of her head.
//   Yaw 180 and overShoulder (155): his forearms are in front of him, so only his upper arms show, hanging with a 0.3 hh elbow flare (hangHand); she stands SIDE_OVER 0.8 hh out, so her face is
//   beside his head; her head yawed 33 deg to the camera (face turned toward him), roll <= 7 deg (lean 4 + tilt 3), her near arm passes UNDER her chin to the nape (elbows down).
//   The walk: his arms go from the hug to hanging, hers to a fixed screen vector up toward his neck (direction turns, never through zero).
//   NOT clean (armcheck --every 0.0833): the 10 f wrap itself (elbow / wrist 110-200 px per 1/12 s, one fast move) and the unused yaw 90. Triage: proof/embrace.limb-warns.txt.
// BODY RULES: feet never slide (he is planted in the stock kneel, she steps only in `kneel`, her toes lift in headUp (she stands up only 10 % of her crouch: G_RISE), the walk is the stock walkTo); the girl's pose is her own
//   kit pose (own frame, rotated 180 deg and scaled 0.94 to his); no turnTo inside the embrace.
// CONSTANTS: SIDE_X 0.38 (3/4 views: replaced by the centring below), SIDE_OVER 1.1 (180, overShoulder), G_RISE 0.1, NAPE_DY -0.2 (+0.1 in headUp) = her wrist height against his neck point, OVER_HEAD -8.
// L1 (lib-root, 11 Dec 2026; these win over the lines above where they differ): checked by facecheck / handcheck / headcheck with her touch ids TRUE (both her hands touch HIM;
//   one used to say her own id, which hid it from the gates).
//   3/4 (+-35): her head is centred on screen between his shoulders (her origin x is solved per yaw; once she has stepped in, a small lean keeps it there while her head lifts),
//     so neither of his upper arms starts inside it. She walks in along the camera axis (no screen travel: walking in from the side put her head over his far arm).
//     Her arms go round his CHEST, not his neck: elbows out at her sides, forearms in front of her body, hands on his back hidden by her own back (HUG_IN / HUG_DN / HUG_Z;
//     the wrap is the short way round). headUp in 3/4: she TURNS her cheek onto his chest (HEAD_TURN 35, no roll, no shoulder rest). Stroke in 3/4: the wrist strokes
//     the lower back of her head on her near side (STROKE_DY -0.6, STROKE_X 0.3), so his far elbow cannot swing round.
//   180 / overShoulder: she STANDS (no crouch) 1.1 hh out, her head over his shoulder line, clear of his hanging upper arm.
//   walk: she sits 0.32 hh higher on him (CARRY_UP); inner hand on his upper back (CARRY_L), outer arm hangs (CARRY_R): both under her face, elbows down.
//   heads: fitHead keeps head-neck <= 30 deg on screen (the stock rolls the head by pose.head.tilt but swings it off its neck by nod / tilt in 3/4 and back views): it scales
//     nod and tilt down, the head yaw stays. A slice that changes a pose after embrace() calls embraceHeads(s, F, K) last.
//   Not used by Jorogumo and still crossing: yaw 90 (profile) and the yaw-125 clutch before the walk (proof walk0 / walk1, first 1 s).
import { kneel as kitKneel } from "../../kit/moves.mjs";
import { solve, torso, ik2, dot, footFrame, add, sub, mul, unit, len, lerp, clamp, smooth, Ry, mv, project, D2R } from "../../kit/skeleton.mjs";
import { drawLayered } from "./layers.mjs";
import { walkTo } from "./feet.mjs";

const ease = smooth, clone = (o) => JSON.parse(JSON.stringify(o));
const lerp3 = (a, b, u) => a.map((v, i) => v + (b[i] - v) * u);
const win = (t, a, b) => ease((t - a) / (b - a));
const KR_DEFAULT = 0.94;
export const EMBRACE_YAW = { overShoulder: 155 };
const DUR = { kneel: 1.8, clutch: 1.0, headUp: 0.4, stroke: 2.9 };
const wrapY = (y) => ((((y % 360) + 540) % 360) - 180);

// ---------------------------------------------------------------- the scene constants (father frame, adult hh)
const KNEEL_HOLD = 1.7;                // s into the stock kneel clip where the one-knee hold is reached
const GAP = 0.02;                      // air between his chest and hers
const SIDE_OVER = 1.1;               // overShoulder / 180: she stands further out, so her face is beside his head, not behind it (L1b: 0.8 -> 1.1, clear of his upper arm)
const SIDE_X = 0.38;                   // she stands this far to the side of his centre (the shoulder side)
const F_PITCH = 6, G_PITCH = [9, 13];  // his forward lean; hers at clutch / headUp
const G_DROP = 0.4;                   // her crouch at clutch (child hh); headUp stands her up on her toes
const G_RISE = 0.1;                    // headUp stands her up only this much of her crouch (her shoulders stay under his nape: her elbows keep one side)
const G_FEET = 0.28;                   // her ball of foot ahead of her hip (child hh)
const OVER_HEAD = -8;
const HUG_IN = 0.12, HUG_DN = 0.42, HUG_Z = 0.35;      // 3/4: her wrist from her shoulder (father hh, picture plane): inward, down, toward him (L1a/b)
const CARRY_UP = 0.32, CARRY_L = [-0.8, -0.1], CARRY_R = [0.2, -1.45];   // walk (L1b): she sits 0.32 hh higher on him (her head over his shoulder line, not on it); her arm vectors (child hh, screen)
const STROKE_DY = -0.6, STROKE_X = 0.3;    // 3/4 stroke (L1b): the hand's path on the back of her head, lower and toward his near side (child hh)
const HEAD_TURN = 35;                  // 3/4 headUp: her head turns this far (deg) toward his near shoulder, cheek on his chest (L1c: no roll)
const NAPE_DY = -0.2;                  // her wrists' height against his neck point (hh)
const HEEL = 38;                       // heel lift at headUp (deg)

// the father's one-knee kneel hold from the stock clip (cached per actor)
const BASES = new WeakMap();
function baseOf(F) {
  if (!BASES.has(F)) { const c = F.kneel(); const s = c.at(KNEEL_HOLD); BASES.set(F, { pose: clone(s.pose), Y: s.Y, near: "R" }); }
  return BASES.get(F);
}
// the wrist that puts the PALM (0.46 hh along the forearm from the wrist) on the point p: two passes of the arm IK (elbow direction from the pole)
const PALM = 0.46;
function wristFor(P, sh, p, pole, palm = PALM) {
  let w = p;
  for (let i = 0; i < 2; i++) { const e = ik2(sh, w, P.ua, P.fa, pole), d = unit(sub(e.end, e.joint)); w = sub(p, mul(d, palm)); }
  return w;
}
// an elbow pole IN THE PICTURE PLANE on a FIXED screen side of the shoulder-wrist line (X5): the stock draws every arm flat, full bone length, on the side its projected 3D
// elbow lies, so the side is the only thing a pole decides. side +1 = left of the shoulder -> wrist direction (y up), -1 = right. Fixed per arm: no side flip, no pop.
// the wrist target squeezed into the picture plane through the shoulder (same screen point, no depth offset): the arm is drawn flat anyway, and a 3D arm out of the plane puts its
// IK elbow on the wrong side of the projected line (the stock then flips it: 60-90 px pops)
const flat = (sh, p, Y) => { const c = Math.cos(Y * D2R), sn = Math.sin(Y * D2R), d = sub(p, sh), x = d[0] * c + d[2] * sn; return add(sh, [x * c, d[1], x * sn]); };
function pole2(sh, at, Y, side, amt = 2) {
  const c = Math.cos(Y * D2R), sn = Math.sin(Y * D2R), ex = [c, 0, sn], d = sub(at, sh), dx = d[0] * ex[0] + d[2] * ex[2], dy = d[1], L = Math.hypot(dx, dy) || 1;
  const nx = (-dy / L) * side, ny = (dx / L) * side, mid = lerp3(sh, at, 0.5);
  const pl = add(mid, add(mul(ex, amt * nx), [0, amt * ny, 0]));
  if (at[1] < sh[1] && pl[1] > sh[1] - 0.25) pl[1] = sh[1] - 0.25;   // the stock's ELBOW_UP guard replaces a pole above the shoulder-0.2 when the hand is lower: keep it under that line ourselves, on the same side
  return pl;
}
// his arm seen from behind: hanging from the shoulder, the elbow flared 0.3 hh outward (0.975 of the arm length), the forearm hidden in front of him (<= 0.3 hh outside the torso)
function hangHand(P, sh, neck, Y) {
  const c = Math.cos(Y * D2R), sn = Math.sin(Y * D2R), outS = Math.sign((sh[0] - neck[0]) * c + (sh[2] - neck[2]) * sn) || 1, at = add(sh, [0, -0.98 * (P.ua + P.fa), 0]);
  return { at, elbow: pole2(sh, at, Y, outS) };
}
// L1c (11 Dec 2026): the stock draws the head rolled by pose.head.tilt on screen and the neck from the projected neck point to the skull base
// (0.32 hh under the head centre): a nod / tilt that swings the head centre sideways on screen (3/4 and back views) leaves the head rolled far
// off its neck (headcheck HEAD_TILT). headGap = that angle (deg) exactly as headcheck measures it; fitHead tilts the neck less (scales nod and
// tilt down) until it is <= HEAD_LIM, the head turn (yaw) stays; a lean the body alone causes is met by rolling the head with the neck.
const HEAD_LIM = 30;
function headGap(pose, P, Y) {
  const T = torso(pose, P), at = { x: 0, y: 0, k: 1 }, nk = project(T.neck, at, Y), hd = project(T.head, at, Y), tl = (pose.head?.tilt ?? 0) * D2R;
  const sb = [hd[0] - 0.32 * Math.sin(tl), hd[1] + 0.32 * Math.cos(tl)], nd = Math.atan2(sb[0] - nk[0], -(sb[1] - nk[1])) / D2R;
  return wrapY(nd - (pose.head?.tilt ?? 0));
}
function fitHead(pose, P, Y, lim = HEAD_LIM) {
  const h0 = { yaw: 0, tilt: 0, nod: 0, ...(pose.head ?? {}) };
  if (Math.abs(headGap(pose, P, Y)) <= lim) return pose;
  for (let i = 19; i >= 0; i--) { const f = i / 20; pose.head = { ...h0, tilt: h0.tilt * f, nod: h0.nod * f }; if (Math.abs(headGap(pose, P, Y)) <= lim) return pose; }
  let best = 0, bg = 1e9;
  for (let a = -40; a <= 40; a++) { pose.head = { ...h0, tilt: a, nod: 0 }; const g = Math.abs(headGap(pose, P, Y)); if (g < bg - 1e-9) { bg = g; best = a; } }
  pose.head = { ...h0, tilt: best, nod: 0 };
  return pose;
}
const sdOf = (S) => (S === "L" ? 1 : -1);
const other = (S) => (S === "L" ? "R" : "L");
const yawOf = (y) => (typeof y === "string" ? EMBRACE_YAW[y] ?? 155 : y ?? 35);

// ---------------------------------------------------------------- the girl in her own frame
// p = approach 0..1 (she steps in), h = head lift 0..1, o.legLift = feet off the floor (walk)
function girlPose(K, p, h, extra = {}) {
  const P = K.P, R = K.rest(0).pose, g = clone(R);
  const drop = extra.stand ? 0 : G_DROP * (1 - G_RISE * h), heel = HEEL * h, ankleLift = 0.47 * P.foot * Math.sin(heel * D2R) + P.ankle * (Math.cos(heel * D2R) - 1);
  const d0 = extra.approach ?? 1.15;               // child hh she starts behind (her -z)
  const sA = win(p, 0.0, 0.5), sB = win(p, 0.5, 1.0), m = 0.5 * (sA + sB);
  const zOff = -d0 * (1 - m);
  const hipX = P.hw, legY = 2.31 - drop + ankleLift * 0.9;
  const lk = extra.latK ?? 0;                       // L1b: she walks in along the camera axis (her screen x stays put): lateral hh per hh of approach
  g.root = [-zOff * lk, legY, zOff];
  g.pitch = lerp(G_PITCH[0], G_PITCH[1], h); g.bend = 0; g.twist = 0; g.roll = 0; g.side = 0; g.yaw = 0;
  const fz = (s) => G_FEET - d0 * (1 - s);
  const foot = (S, s, first) => {
    const lift = 0.22 * Math.sin(Math.PI * (first ? sA : sB)) * (p > 0 && p < 1 ? 1 : 0);
    return { ball: [sdOf(S) * hipX * 0.95 + d0 * (1 - (first ? sA : sB)) * lk, lift, fz(first ? sA : sB)], pitch: heel + (lift > 0 ? 20 * Math.sin(Math.PI * (first ? sA : sB)) : 0), planted: lift === 0, yaw: 0 };
  };
  g.feet = { L: foot("L", sA, true), R: foot("R", sB, false) };
  g.legPoles = undefined;
  g.cloth = { run: 0, kneel: 0, sit: 0 }; g.sway = 0;
  return g;
}

// ---------------------------------------------------------------- the whole scene at a parameter state
// s = { ao: arms open 0..1, a: arms round 0..1, p: approach 0..1, h: head up 0..1, st: stroke 0..1 (hand on hair), sy: stroke phase (deg-ish 0..4pi) }
function scene(F, K, o, s) {
  const PF = F.P, PK = K.P, KR = o.kRatio ?? KR_DEFAULT, Y = yawOf(o.yaw), m = Math.sin(Y * D2R) >= -1e-9 ? 1 : -1;
  const sS = m > 0 ? "R" : "L", sO = other(sS), back = Math.abs(Math.sin(Y * D2R)) < 0.3 && Math.cos(Y * D2R) < 0, over = !back && Math.abs(Y - 155) < 25;            // sS = his arm / shoulder on the girl's side
  const base = baseOf(F), fp = clone(base.pose);
  // ---- him: the kneel hold (mirrored when m < 0), body lean, head
  const mir = (v) => [v[0] * m, v[1], v[2]];
  if (m < 0) {   // mirror the whole lower body across x: left <-> right
    const q = fp; const L = q.feet.L, R = q.feet.R;
    q.feet = { L: { ...R, ball: mir(R.ball) }, R: { ...L, ball: mir(L.ball) } };
    q.root = mir(q.root);
    if (q.legPoles) q.legPoles = { L: mir(q.legPoles.R), R: mir(q.legPoles.L) };
    if (q.contacts) { const c = q.contacts; q.contacts = { ...(c.R ? { L: mirC(c.R) } : {}), ...(c.L ? { R: mirC(c.L) } : {}) }; }
  }
  fp.pitch = F_PITCH; fp.side = 0; fp.roll = 0; fp.twist = 0; fp.bend = 0;
  fp.cloth = { run: 0, kneel: 1, sit: 0 }; fp.sway = 0; fp.expr = o.exprF ?? "calm";
  const hu = s.h;
  fp.head = { ...(fp.head ?? {}), yaw: -m * 26 * hu, tilt: -m * 9 * hu, nod: lerp(22, 15, hu) };
  fitHead(fp, PF, Y);   // L1c: head-neck <= 30 deg on screen
  const TF = torso(fp, PF);
  // ---- her frame: origin O (father frame, on the floor), rotated 180 about y, scaled KR
  const front = TF.chest[2] + 0.275;                       // his chest front surface z
  const gChestZ = (PK.shoulder - 0.2) * Math.sin(G_PITCH[0] * D2R) * 0 + 0;
  const gx = { ...(over || back ? { stand: 1 } : {}), latK: clamp(Math.sin(Y * D2R) / (Math.abs(Math.cos(Y * D2R)) > 0.2 ? Math.cos(Y * D2R) : 1), -1, 1) };   // L1b: from behind she STANDS (no crouch), so her head is over his shoulder line, not on it (his upper arm started inside it)
  const kp0 = girlPose(K, 1, 0, gx), tg0 = torso(kp0, PK);
  const zChestK = tg0.chest[2];                            // her chest centre z in her own frame at clutch (child hh)
  const O = [-m * (over || back ? SIDE_OVER : SIDE_X), 0, front + GAP + 0.26 * KR + zChestK * KR];   // so that her chest centre = front + GAP + half her depth
  const c3 = Math.cos(Y * D2R), s3 = Math.sin(Y * D2R);
  let xMid = null;
  if (!over && !back && Math.abs(c3) > 0.3) {   // L1b (3/4): her head sits on screen exactly between his shoulders, so neither of his upper arms starts inside it (FACE_CROSS)
    const q = tg0.head; xMid = 0.5 * ((TF.sL[0] + TF.sR[0]) * c3 + (TF.sL[2] + TF.sR[2]) * s3);
    O[0] = (xMid - (O[2] - q[2] * KR) * s3) / c3 + q[0] * KR;
  }
  const toK = (p) => [-(p[0] - O[0]) / KR, p[1] / KR, -(p[2] - O[2]) / KR];     // father frame -> her frame
  const fromK = (q) => [O[0] - q[0] * KR, q[1] * KR, O[2] - q[2] * KR];          // her frame -> father frame
  const kp = girlPose(K, s.p, s.h, gx);
  if (!over && !back) kp.pitch = G_PITCH[0];   // L1b: in 3/4 her head stays between his shoulders when it lifts (only the rise and the turn)
  kp.side = m * 4 * hu;   // a small lean toward his shoulder (+x = her left = his sS side when m > 0); L1c: 3/4 was 14 (her head on his shoulder = inside his upper arm)
  kp.head = { yaw: m * (over ? OVER_HEAD : back ? -33 : HEAD_TURN) * hu, tilt: m * 3 * hu, nod: over || back ? lerp(14, 0, hu) : 14 };   // over / back: her face 30-35 deg to the camera, roll <= 8; 3/4: she TURNS her cheek onto his chest (was a 22 deg tilt onto his shoulder)
  kp.expr = o.exprK ?? "calm";
  if (xMid != null) {   // L1b (3/4): once she has stepped in, her lean keeps her head centred between his shoulders while it lifts and turns (a secant step on kp.side)
    const hx = (sd) => { kp.side = sd; const q = fromK(torso(kp, PK).head); return q[0] * c3 + q[2] * s3 - xMid; };
    const a0 = kp.side, f0 = hx(a0), a1 = a0 + 2, f1 = hx(a1), a2 = Math.abs(f1 - f0) > 1e-9 ? a1 - f1 * (a1 - a0) / (f1 - f0) : a0;
    kp.side = lerp(a0, clamp(a2, -12, 12), win(s.p, 0.6, 1));
  }
  fitHead(kp, PK, wrapY(Y + 180));   // L1c
  const TK = torso(kp, PK);
  const JK0 = solve(kp, PK).J;
  // ---- her back points (father frame): spine u (0 = waist, 1 = chest), lateral lx (her frame), 0.26 behind the spine
  const spine = (u) => lerp3(TK.waist, TK.chest, u);
  const backPt = (u, lx, dz = 0.26) => fromK(add(add(spine(u), [lx, 0, 0]), [0, 0, -dz]));
  const hairPt = (dy, back = 0.4) => fromK(add(TK.head, [0, dy, -back]));
  // the stroking hand's target: the back of her head, down and up 0.2 hh. L1b (3/4): her head is centred now, close to his far shoulder on screen; the hand strokes lower and on
  // her near side (STROKE_DY, STROKE_X), so the far arm's shoulder -> wrist line stays long and its elbow cannot swing round (ARM_POP)
  const strokePt = (sy) => xMid == null ? hairPt(0.2 * Math.cos(sy), 0.46) : fromK(add(TK.head, [m * STROKE_X, STROKE_DY + 0.2 * Math.cos(sy), -0.46]));
  // ---- his arms (X5, 11 Dec 2026): every elbow pole is a 3D point that stays on the OUTWARD / DOWN side of the shoulder-wrist line in every phase, so no elbow crosses it (no pops)
  const shF = { L: TF.sL, R: TF.sR };
  const thigh = (S) => baseThigh(F, S, m);
  const open = (S) => add(shF[S], [sdOf(S) * 0.22, -1.05, 0.95]);
  const farLat = -m * 0.3;                                           // her far flank (her frame): his near hand lies flat on it
  const tgtBack = { [sS]: backPt(0.3, farLat, 0.3), [sO]: backPt(0.5, -farLat * 0.4, 0.3) };
  const cA = Math.cos(Y * D2R), sA = Math.sin(Y * D2R), dxOf = (S, p) => (p[0] - shF[S][0]) * cA + (p[2] - shF[S][2]) * sA;
  const sideF = {};   // his elbows go DOWN: the side is fixed per arm from where its hand ends (left of the shoulder -> hand direction = +1)
  const backRef = (u, lx, dz) => fromK(add(add(lerp3(tg0.waist, tg0.chest, u), [lx, 0, 0]), [0, 0, -dz])), ref = { [sS]: backRef(0.3, farLat, 0.3), [sO]: backRef(0.5, -farLat * 0.4, 0.3) };   // the sides come from the finished hug (she may still be walking in)
  for (const S of ["L", "R"]) sideF[S] = -(Math.sign(dxOf(S, ref[S])) || 1);
  const hands = {}, cY0 = Math.cos(Y * D2R), sY0 = Math.sin(Y * D2R);
  for (const S of ["L", "R"]) {
    const tOpen = lerp3(thigh(S), open(S), s.ao), pB = pole2(shF[S], tgtBack[S], Y, sideF[S]);
    let at = flat(shF[S], lerp3(tOpen, wristFor(PF, shF[S], tgtBack[S], pB), s.a), Y);
    if (S === sO && s.st > 0) {   // the far hand strokes: from her back to the back of her head, down and up again
      const pk = pole2(shF[S], strokePt(s.sy), Y, sideF[S]), stroke = xMid == null ? wristFor(PF, shF[S], strokePt(s.sy), pk) : strokePt(s.sy);   // 3/4: the wrist itself on her head (the palm IK near his shoulder swung the wrist round)
      at = flat(shF[S], lerp3(at, stroke, ease(s.st)), Y);
    }
    const pole = pole2(shF[S], at, Y, sideF[S]);
    hands[S] = { ...(fp.hands?.[S] ?? {}), at, elbow: pole, pose: s.a > 0.5 ? "open" : fp.hands?.[S]?.pose ?? "open", ...(S === sO && s.st > 0 ? { touch: { id: K.person.owner } } : {}) };   // the stroking hand meant to touch her head
  }
  if (back || over) for (const S of ["L", "R"]) hands[S] = { ...hands[S], ...hangHand(PF, shF[S], TF.neck, Y), pose: "open" };   // seen from behind his forearms are IN FRONT of him (round her): only the upper arms show
  fp.hands = hands;
  // ---- her arms: at her sides while she steps in; then (s.w, 10 f) up and round his neck, hands meeting BEHIND it (palms 0.46 hh past the wrists, mittens overlapping at the nape)
  const kh = {}, sidesK = {}, cY = Math.cos(Y * D2R), sY = Math.sin(Y * D2R), exs = [cY, 0, sY], ezs = [-sY, 0, cY];
  const nape = (lat) => add(TF.neck, [lat * 0.05, NAPE_DY + 0.1 * s.h, -0.2]);
  // L1a/b (3/4 views): her arms go round his CHEST under his arms (elbows out at her sides, forearms in front of her body, hands on his back, hidden by her own
  // back): from behind her the hands never end inside her head and her forearms stay under her face (round his neck they lay behind her head on screen:
  // HAND_IN_FACE, FACE_CROSS). The wrist is set in the picture plane from her shoulder: HUG_IN inward, HUG_DN down, HUG_Z toward him (father hh).
  const hug3 = (shf, oScr) => add(add(shf, mul(exs, -oScr * HUG_IN)), add([0, -HUG_DN, 0], mul(ezs, -HUG_Z)));
  for (const SK of ["L", "R"]) {
    const sh = SK === "L" ? TK.sL : TK.sR, hisSide = (SK === "L") === (m > 0) ? sS : sO, shf = fromK(sh);
    const sh0 = fromK(SK === "L" ? tg0.sL : tg0.sR), oScr = Math.sign((sh0[0] - O[0]) * cY + (sh0[2] - O[2]) * sY) || 1;     // screen side of her body this shoulder is on: its elbow stays on that side
    const N = over || back ? nape(hisSide === sS ? m : -m) : hug3(shf, oScr), hang = fromK(add(sh, [sdOf(SK) * 0.05, -(PK.ua + PK.fa) * 0.975, 0.04]));
    const side = over || back ? -(Math.sign((N[0] - shf[0]) * cY + (N[2] - shf[2]) * sY) || 1) : oScr;   // from behind her elbows stay DOWN (the near arm passes under her chin); else outward (L1: the hands are under the shoulder now, so + oScr)
    const wf = over || back ? fromK(wristFor(PK, sh, toK(N), toK(pole2(shf, N, Y, side)), 0.46)) : N;
    // the wrist travels on an arc round the shoulder IN THE PICTURE PLANE: down -> out (her side) -> up -> in to the nape, the radius never under ~1.2 until the last third (a straight line
    // passes the shoulder at 0.3 hh and the elbow flips sides: 130-180 px pops)
    const pol = (q) => { const d = sub(q, shf), x = d[0] * exs[0] + d[2] * exs[2], y = d[1]; return { th: Math.atan2(y, x) / D2R, r: Math.hypot(x, y), z: d[0] * ezs[0] + d[2] * ezs[2] }; };
    const h0 = pol(hang), h1 = pol(wf), u = ease(s.w);
    let dth = ((((h1.th - h0.th) % 360) + 360) % 360); if (oScr < 0) dth -= 360;
    if (dth > 180) dth -= 360; if (dth < -180) dth += 360;   // the short way round (L1: in 3/4 too, the hands no longer go up to his neck)
    const th = (h0.th + dth * ease((s.w - 0.1) / 0.9)) * D2R, r = lerp(h0.r, h1.r, ease(s.w / 0.45)), zz = 0;   // the forearm folds up first (radius), then the arm swings out and up: never a straight arm out to the side (T)
    const bezW = add(add(shf, mul(exs, r * Math.cos(th))), add([0, r * Math.sin(th), 0], mul(ezs, zz)));
    sidesK[SK] = side;
    kh[SK] = { at: toK(bezW), elbow: toK(pole2(shf, bezW, Y, side)), pose: "open", touch: { id: F.person.owner } };
  }
  kp.hands = kh;
  const px = (v) => v;
  // ---- the draw frame: both figures share the origin of HIS figure; her x offset = her origin's screen offset
  const c = Math.cos(Y * D2R), sn = Math.sin(Y * D2R), Yk = wrapY(Y + 180);
  const xK = (O[0] * c + O[2] * sn) / KR;                    // in her hh
  const dep = (q) => -q[0] * sn + q[2] * c, cz = dep(fromK(TK.chest)) - dep(TF.chest);   // her depth vs his (chests): > 0 = she is nearer
  const pts = {
    handNear: fp.hands[sS].at, handFar: fp.hands[sO].at, back: backPt(0.5, 0), hair: hairPt(0.5), shoulder: shF[sS],
    cheek: add(shF[sS], [-m * 0.05, 0.28, 0.0]),
  };
  const out = { over: s.a > 0.5 ? (s.st > 0.05 ? [sS, sO] : [sS]) : [], F: { pose: fp, yaw: wrapY(Y), x: 0 }, K: { pose: kp, yaw: Yk, x: xK }, order: cz > 0 ? ["F", "K"] : ["K", "F"], Yf: Y, mirror: m, yaw: wrapY(Y), pts, raw: { fp, kp, O, TF, TK, fromK, toK, hands, kh, shF, sidesK, sideF } };
  pts.screen = (p, at) => { const r = project(p, { x: at.x, y: at.y, k: at.k }, Y); return [r[0], r[1]]; };
  if (!o._noFlat && Math.abs(Math.sin(Y * D2R)) > 0.97) applyFlat(F, K, out, refSides(F, K, o));   // profile only (unused): the other yaws keep their 3D poles
  return out;
}

// ---------------------------------------------------------------- flat elbows (no side flips)
// The stock draws a flat arm on the side its PROJECTED elbow lies; an elbow that crosses the shoulder-wrist line on screen flips the arm by up to 3 hh
// in 1/12 s (armcheck ARM_POP). So every elbow pole is put IN THE PICTURE PLANE, off the shoulder-wrist line on a FIXED side per arm (chosen once, from
// the clutch pose: outward and, for him, down; for her outward), which a moving hand can never change.
const CLUTCH_REF = { ao: 0, a: 1, w: 1, p: 1, h: 0.5, st: 0, sy: 0 };
function flatPole(sh, at, Y, side, pref, neck) {
  const c = Math.cos(Y * D2R), sn = Math.sin(Y * D2R), ex = [c, 0, sn], d = sub(at, sh), dx = d[0] * ex[0] + d[2] * ex[2], dy = d[1], L = Math.hypot(dx, dy);
  const mid = lerp3(sh, at, 0.5), w = clamp((L - 0.2) / 0.5);
  const dp = prefDir(sh, neck, Y, pref);                                    // where this arm's elbow likes to point on screen (x right, y up)
  let vx = w * (-dy / (L || 1)) * side + (1 - w) * dp[0], vy = w * (dx / (L || 1)) * side + (1 - w) * dp[1];   // short line: the preferred direction; long line: off the line on the fixed side
  const vl = Math.hypot(vx, vy); if (vl < 0.15) { vx = dp[0]; vy = dp[1]; } else { vx /= vl; vy /= vl; }
  return add(mid, add(mul(ex, 2 * vx), [0, 2 * vy, 0]));
}
const prefDir = (sh, neck, Y, pref) => {   // pref = { ax, ay }: his elbows like to hang (down, a little out), hers go out
  const c = Math.cos(Y * D2R), sn = Math.sin(Y * D2R), sx = (sh[0] - neck[0]) * c + (sh[2] - neck[2]) * sn, outX = Math.abs(sx) > 0.2 ? Math.sign(sx) : -Math.sign(sn || 1), l = Math.hypot(pref.ax, pref.ay);
  return [outX * pref.ax / l, pref.ay / l];
};
const PREF = { F: { ax: 0.3, ay: -1 }, K: { ax: 0.8, ay: 0 } };
const sideOf = (sh, at, neck, Y, pref) => {
  const c = Math.cos(Y * D2R), sn = Math.sin(Y * D2R), ex = [c, 0, sn], d = sub(at, sh), dx = d[0] * ex[0] + d[2] * ex[2], dy = d[1], L = Math.hypot(dx, dy) || 1, v = prefDir(sh, neck, Y, pref);
  return (-dy / L) * v[0] + (dx / L) * v[1] >= 0 ? 1 : -1;
};
const SIDES = new Map();
function refSides(F, K, o) {
  const key = `${yawOf(o.yaw)}|${o.walkRef ? "w" : "h"}|${F.person.owner}|${K.person.owner}`;
  if (!SIDES.has(key)) {
    const r = o.walkRef ?? scene(F, K, { ...o, _noFlat: true }, CLUTCH_REF), sd = {};
    for (const [who, A, st] of [["F", F, r.F], ["K", K, r.K]]) {
      const T = torso(st.pose, A.P), pref = PREF[who];
      sd[who] = {}; for (const S of ["L", "R"]) sd[who][S] = sideOf(S === "L" ? T.sL : T.sR, st.pose.hands[S].at, T.neck, st.yaw, pref);
    }
    SIDES.set(key, sd);
  }
  return SIDES.get(key);
}
function applyFlat(F, K, out, sides) {
  for (const [who, A, st] of [["F", F, out.F], ["K", K, out.K]]) {
    const T = torso(st.pose, A.P), pref = PREF[who];
    for (const S of ["L", "R"]) { const h = st.pose.hands[S]; h.elbow = flatPole(S === "L" ? T.sL : T.sR, h.at, st.yaw, sides[who][S], pref, T.neck); }
  }
}
const mirC = (c) => c;   // contacts are bookkeeping for the kit's own checks; the planted feet carry the rule here

// where the stock hands rest on the thighs (the kneel clip's own targets, mirrored with the pair)
function baseThigh(F, S, m) {
  const b = baseOf(F).pose.hands[m > 0 ? S : other(S)].at;
  return [b[0] * m, b[1], b[2]];
}

// ---------------------------------------------------------------- phases
function sched(ph, t, o) {
  const d = DUR[ph];
  t = clamp(t, 0, d ?? t);
  if (ph === "kneel") return { ao: win(t, 0, 0.5) * (1 - win(t, 1.3, 1.8)), a: win(t, 1.3, 1.8), w: win(t, 1.2, 1.2 + 10 / 30), p: win(t, 0.4, 1.3), h: 0, st: 0, sy: 0 };
  if (ph === "clutch") return { ao: 0, a: 1, w: 1, p: 1, h: clamp(o.head ?? 0), st: 0, sy: 0 };   // o.head 1 = her head stays on his shoulder (after headUp / stroke)
  if (ph === "headUp") return { ao: 0, a: 1, w: 1, p: 1, h: win(t, 0, 0.4), st: 0, sy: 0 };
  if (ph === "stroke") { const e = win(t, 0, 0.9) * (1 - win(t, 2.2, 2.9)), sy = clamp((t - 0.9) / 1.2, 0, 1) * 4 * Math.PI; return { ao: 0, a: 1, w: 1, p: 1, h: 1, st: e, sy }; }
  throw new Error(`embrace: unknown phase ${ph}`);
}

export function embrace(F, K, t, o = {}) {
  const ph = o.phase ?? "clutch";
  if (ph === "walk") return walkPhase(F, K, t, o);
  const s = scene(F, K, o, sched(ph, t, o)), r = s;
  const bt = 3.4;
  s.F.pose.breath = 0.5 - 0.5 * Math.cos(2 * Math.PI * (t + (ph === "headUp" ? 1.0 : 0)) / bt); s.K.pose.breath = 0.5 - 0.5 * Math.cos(2 * Math.PI * (t * 1.15) / bt);
  r.dur = DUR[ph]; r.phase = ph; r.travel = 0;
  return r;
}


// ---------------------------------------------------------------- walk: he stands with her on his right hip and walks away (back view)
const WALK = new WeakMap();
const RISE = 2.0;
function walkOf(F, travel) {
  const key = `${travel}`;
  if (!WALK.has(F)) WALK.set(F, {});
  const c = WALK.get(F);
  if (!c[key]) {
    const kc = F.kneel(), rise = { clip: kc, t0: kc.dur - RISE };
    const wc = walkTo(F, F.rest(0), travel), cut = wc.dur - 0.75;   // the walk with its settle (both feet planted at the end), without the stock's last turn back to rest (0.75 s for a man)
    c[key] = { rise, wc, cut };
  }
  return c[key];
}
function blendPose(a, b, u) {
  const L = (x, y) => lerp(x, y, u), V = (p, q) => p.map((v, i) => lerp(v, q[i], u)), out = clone(a);
  out.root = V(a.root, b.root); for (const f of ["pitch", "side", "roll", "twist", "bend"]) out[f] = L(a[f] ?? 0, b[f] ?? 0);
  out.head = { yaw: L(a.head?.yaw ?? 0, b.head?.yaw ?? 0), tilt: L(a.head?.tilt ?? 0, b.head?.tilt ?? 0), nod: L(a.head?.nod ?? 0, b.head?.nod ?? 0) };
  out.feet = {}; out.hands = {};
  for (const S of ["L", "R"]) {
    const fa = a.feet[S], fb = b.feet[S];
    out.feet[S] = { ball: V(fa.ball, fb.ball), pitch: L(fa.pitch ?? 0, fb.pitch ?? 0), planted: u < 0.001 ? fa.planted : false, yaw: L(fa.yaw ?? 0, fb.yaw ?? 0) };
    out.hands[S] = { at: V(a.hands[S].at, b.hands[S].at), elbow: V(a.hands[S].elbow, b.hands[S].elbow), pose: u < 0.5 ? a.hands[S].pose : b.hands[S].pose, touch: b.hands[S].touch ?? a.hands[S].touch };
  }
  return out;
}
function walkPhase(F, K, t, o) {
  const PF = F.P, PK = K.P, KR = o.kRatio ?? KR_DEFAULT, Yf = 125, m = 1, sS = "R", sO = "L", w = walkOf(F, o.travel ?? 3);
  const tot = RISE + w.cut; t = clamp(t, 0, tot);
  const hug = scene(F, K, { ...o, yaw: Yf }, { ao: 0, a: 1, w: 1, p: 1, h: o.head0 ?? 1, st: 0, sy: 0 }).raw;
  // ---- the father: stock rise, then the stock walk; yaw + 90 (the stock walk is in the lane: figure +z = screen right at Y 90; ours is away from us)
  const st = t < RISE ? w.rise.clip.at(w.rise.t0 + t) : w.wc.at(t - RISE);
  const fp = clone(st.pose), Y = st.Y + 90, lead = win(t, 0, 0.8);
  fp.cloth = { ...(fp.cloth ?? {}), run: 0, sit: 0 };
  fp.pitch = (fp.pitch ?? 0) + F_PITCH * (1 - lead) * (t < RISE ? 1 : 0); fp.head = { ...(fp.head ?? {}), nod: lerp(hug.fp.head.nod, (fp.head?.nod ?? 0) + 4, lead), yaw: lerp(hug.fp.head.yaw, 0, lead), tilt: lerp(hug.fp.head.tilt, 0, lead) };
  fp.expr = o.exprF ?? "calm";
  const TF = torso(fp, PF), Ru = TF.Ru, R = (v) => mv(Ru, v), at3 = (p, v) => add(p, R(v));
  // ---- her carry pose (own frame: facing like him, rotY 0, origin under her pelvis)
  const lift = win(t, 0.0, 1.4);
  const Pp = at3(TF.root, [-0.72, 0.42 + CARRY_UP, 0.28]), Oc = [Pp[0], 0, Pp[2]], toC = (p) => [(p[0] - Oc[0]) / KR, p[1] / KR, (p[2] - Oc[2]) / KR];
  const ry = Pp[1] / KR, kc = clone(K.rest(0).pose);
  kc.root = [0, ry, 0]; kc.pitch = -3; kc.side = 8; kc.roll = 0; kc.twist = 0; kc.bend = 0; kc.head = { yaw: 0, tilt: 8, nod: 4 };
  const legs = { L: [0.24, 0], R: [-0.24, 0] };
  kc.feet = {}; for (const S of ["L", "R"]) kc.feet[S] = { ball: [sdOf(S) * 0.24, ry - 1.08 - 0.22, 1.05 + 0.32], pitch: 28, planted: false, yaw: 0 };
  kc.legPoles = { L: [0.05, -0.2, 1], R: [-0.05, -0.2, 1] }; kc.cloth = { run: 0, kneel: 0, sit: 1 }; kc.sway = 0; kc.expr = o.exprK ?? "calm";
  const TK = torso(kc, PK), kHands = {};
  const wIn = at3(TF.neck, [0, -0.1, 0.3]), wOut = at3(TF.sR, [-0.05, 0.0, 0.32]);
  for (const SK of ["L", "R"]) {   // her L = +x = toward his chest (she sits on his right hip)
    const sh = SK === "L" ? TK.sL : TK.sR, tgt = SK === "L" ? wIn : wOut, el = add(sh, [sdOf(SK) * 0.5, -0.3, 0.8]);
    kHands[SK] = { at: wristFor(PK, sh, toC(tgt), el), elbow: el, pose: "open", touch: { id: K.person.owner } };
  }
  kc.hands = kHands;
  const kp = blendPose(hug.kp, kc, lift);
  { const tk = torso(kp, PK), Ykk = Y + 180 - 180 * lift;   // her arms relative to her own shoulders, one fixed elbow side per arm (X5: no pops while she is lifted)
    for (const SK of ["L", "R"]) { const sh = SK === "L" ? tk.sL : tk.sR, rh = sub(hug.kp.hands[SK].at, SK === "L" ? hug.TK.sL : hug.TK.sR), rc = sub(kc.hands[SK].at, SK === "L" ? TK.sL : TK.sR);
      const cK = Math.cos(Ykk * D2R), sK = Math.sin(Ykk * D2R), sc = (v) => [v[0] * cK + v[2] * sK, v[1]], a0 = sc(rh), a1 = SK === "L" ? CARRY_L : CARRY_R;   // carried: a fixed SCREEN vector (no turning with his yaw); L1b: the inner hand on his upper back, the outer arm hangs (both under her face, elbows down)
      const t0 = Math.atan2(a0[1], a0[0]), t1 = Math.atan2(a1[1], a1[0]);
      let dd = ((t1 - t0 + Math.PI * 3) % (2 * Math.PI)) - Math.PI; const th = t0 + dd * lift, rr = Math.max(0.7, lerp(Math.hypot(...a0), Math.hypot(...a1), lift));   // the direction turns, never through zero (the elbow would flip)
      const at = add(sh, [rr * Math.cos(th) * cK, rr * Math.sin(th), rr * Math.cos(th) * sK]); kp.hands[SK] = { ...kp.hands[SK], at, elbow: pole2(sh, at, Ykk, hug.sidesK[SK]), touch: { id: F.person.owner } }; } }
  // ---- his arms: from her back to under her seat (near arm) and across her back (far arm)
  const shF = { L: TF.sL, R: TF.sR }, seat = add(Pp, [0, -0.38 * KR * 0.8, 0.0]), back = add(Pp, [0.0, 0.95 * KR, -0.26 * KR]);
  const carryW = { R: wristFor(PF, shF.R, seat, add(shF.R, [-1.0, -0.8, 0.4])), L: wristFor(PF, shF.L, back, add(shF.L, [0.2, -0.6, 1.2])) };
  const carryE = { R: add(shF.R, [-1.0, -0.8, 0.4]), L: add(shF.L, [0.2, -0.6, 1.2]) }, hands = {};
  for (const S of ["L", "R"]) {   // from the hug arms (yaw 125) to the hanging back-view arms: the carrying forearms are in front of him, hidden; the elbow side is fixed per arm (no pops)
    const rel0 = sub(hug.hands[S].at, hug.shF[S]), sx = Math.sign(rel0[0] * Math.cos(Yf * D2R) + rel0[2] * Math.sin(Yf * D2R)) || 1, cw = Math.cos(Y * D2R), sw = Math.sin(Y * D2R);
    const hangRel = add([sx * 0.3 * cw, 0, sx * 0.3 * sw], [0, -Math.sqrt((0.975 * (PF.ua + PF.fa)) ** 2 - 0.09), 0]);   // hangs a little toward the side the hug arm was on: the vector never crosses the vertical, the elbow keeps its side
    const at = flat(shF[S], add(shF[S], lerp3(rel0, hangRel, lift)), Y);   // relative to his shoulder as it rises
    hands[S] = { ...(fp.hands?.[S] ?? {}), at, elbow: pole2(shF[S], at, Y, hug.sideF[S]), pose: "open" };   // the same screen side as the hug (down)
  }
  fp.hands = hands;
  // ---- her origin and yaw: from her hug spot (facing him) to his hip (facing as he does)
  const Oh = hug.O, Om = lerp3(Oh, Oc, lift), Yk = Y + 180 - 180 * lift;
  const c = Math.cos(Y * D2R), sn = Math.sin(Y * D2R), dep = (q) => -q[0] * sn + q[2] * c;
  const xK = (Om[0] * c + Om[2] * sn) / KR, cz = dep(Pp) - dep(TF.chest);
  const bt = 3.4; fp.breath = 0.5 - 0.5 * Math.cos(2 * Math.PI * t / bt); kp.breath = 0.5 - 0.5 * Math.cos(2 * Math.PI * (t * 1.15) / bt);
  fitHead(fp, PF, Y); fitHead(kp, PK, Yk);   // L1c
  const travel = t < RISE ? 0 : Math.max(0, (fp.root?.[2] ?? 0) - (F.rest(0).pose.root?.[2] ?? 0));
  const pts = { handNear: carryW.R, handFar: carryW.L, back, hair: at3(TK.head, [0, 0, 0]), shoulder: shF.R, cheek: at3(TF.neck, [-0.15, 0.1, 0.2]) };
  pts.screen = (p, at2) => { const r = project(p, { x: at2.x, y: at2.y, k: at2.k }, Y); return [r[0], r[1]]; };
  return { F: { pose: fp, yaw: wrapY(Y), x: 0 }, K: { pose: kp, yaw: wrapY(Yk), x: xK }, order: cz > 0 ? ["F", "K"] : ["K", "F"], Yf: Y, Yc: Yf, mirror: m, yaw: wrapY(Y), dur: tot, phase: "walk", travel, pts };
}

// ---------------------------------------------------------------- drawing
export function drawEmbrace(father, girl, s, at) {
  const kk = (at.kRatio ?? KR_DEFAULT) * at.k, on = at.on ?? "floor";
  const sh0 = at.center ? -((-0.15 * s.mirror) * Math.cos((s.Yc ?? s.Yf) * D2R) + (-1.3) * Math.sin((s.Yc ?? s.Yf) * D2R)) * at.k : 0;   // at.center: x is the pair's middle, not his floor origin
  at = { ...at, x: at.x + sh0 };
  const atF = { x: at.x + s.F.x * at.k, y: at.y, k: at.k, yaw: s.F.yaw, on };
  const one = (who) => who === "F" ? drawLayered(father, s.F.pose, atF)
    : drawLayered(girl, s.K.pose, { x: at.x + s.K.x * kk, y: at.y, k: kk, yaw: s.K.yaw, on });
  return s.order.map(one).join("") + overArms(father, girl, s, atF);
}
// X5: when she is nearer the camera than he is (3/4 views), his arms go round HER BACK, i.e. in front of her on screen. The stock draws her over him, so the forearm
// (and mitten) that lies on her back is repainted over her: a copy of him clipped to a capsule round elbow -> wrist -> mitten tip (the sleeve of the shoulder and the torso stay behind).
function overArms(father, girl, s, at) {
  const Y = s.Yf ?? at.yaw, list = s.over;
  if (!list?.length || s.order[0] !== "F" || Math.abs(Math.sin(Y * D2R)) < 0.3) return "";
  const P = father.fig.P, J = solve(s.F.pose, P).J, pr = (p) => project(p, { x: at.x, y: at.y, k: at.k }, Y).slice(0, 2), k = at.k, f1 = (v) => v.toFixed(1);
  let clips = "";
  for (const S of list) {
    const sh = pr(J["shoulder" + S]), el = pr(J["elbow" + S]), wr = pr(J["wrist" + S]), d = [wr[0] - el[0], wr[1] - el[1]], dl = Math.hypot(d[0], d[1]) || 1;
    const tip = [wr[0] + d[0] / dl * P.hand * k * 0.95, wr[1] + d[1] / dl * P.hand * k * 0.95], a0 = [el[0] + (sh[0] - el[0]) * 0.25, el[1] + (sh[1] - el[1]) * 0.25], r = 0.22 * k;
    const pts = [a0, el, wr, tip];
    for (let i = 0; i < pts.length; i++) {
      clips += `<circle cx="${f1(pts[i][0])}" cy="${f1(pts[i][1])}" r="${f1(i === 3 ? 0.18 * k : r)}"/>`;
      if (i) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], l = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / l * (i === 3 ? 0.18 * k : r), ny = (x1 - x0) / l * (i === 3 ? 0.18 * k : r);
        clips += `<path d="M${f1(x0 + nx)},${f1(y0 + ny)} L${f1(x1 + nx)},${f1(y1 + ny)} L${f1(x1 - nx)},${f1(y1 - ny)} L${f1(x0 - nx)},${f1(y0 - ny)} Z"/>`; }
    }
  }
  // his head + neck go back over her hands (they lie BEHIND his neck), but never over her own head: a mask with her head disc cut out
  const kk = (at.kRatio ?? KR_DEFAULT) * at.k, hdF = pr(J.head), nkF = pr(J.neck), JK = solve(s.K.pose, girl.fig.P).J, kc = project(JK.head, { x: at.x + s.K.x * kk, y: at.y, k: kk }, s.K.yaw);
  const mid = `embm${Math.round(at.x)}`, hid = `embh${Math.round(at.x)}`;
  const headMask = `<mask id="${mid}" maskUnits="userSpaceOnUse" x="-5000" y="-5000" width="12000" height="12000"><rect x="-5000" y="-5000" width="12000" height="12000" fill="#000"/><g fill="#fff"><circle cx="${f1(hdF[0])}" cy="${f1(hdF[1])}" r="${f1(0.62 * k)}"/><path d="M${f1(hdF[0] - 0.3 * k)},${f1(hdF[1])} L${f1(nkF[0] - 0.3 * k)},${f1(nkF[1] + 0.12 * k)} L${f1(nkF[0] + 0.3 * k)},${f1(nkF[1] + 0.12 * k)} L${f1(hdF[0] + 0.3 * k)},${f1(hdF[1])} Z"/></g><circle cx="${f1(kc[0])}" cy="${f1(kc[1])}" r="${f1(0.64 * kk)}" fill="#000"/></mask>`;
  const id = `embo${Math.round(at.x)}`, LOGS = ["__ARMLOG", "__HANDLOG", "__LEGLOG", "__HEADLOG", "__FOOTLOG"], keep = LOGS.map((n) => globalThis[n]);
  LOGS.forEach((n) => { if (globalThis[n]) globalThis[n] = []; });
  let body, bodyH; try { body = drawLayered(father, s.F.pose, at); bodyH = drawLayered(father, s.F.pose, at); } finally { LOGS.forEach((n, i) => { globalThis[n] = keep[i]; }); }
  return `<clipPath id="${id}">${clips}</clipPath><g clip-path="url(#${id})">${body}</g>` + headMask + `<g mask="url(#${mid})">${bodyH}</g>`;
}
export const embraceSolve = scene;
// L1c (11 Dec 2026): a slice that changes a pose AFTER embrace() (reachTo leans him, an added head yaw) calls this last: it tilts the neck less again until
// head-neck <= 30 deg on screen (headcheck HEAD_TILT). Returns s.
export function embraceHeads(s, F, K) { fitHead(s.F.pose, F.P, s.F.yaw); fitHead(s.K.pose, K.P, s.K.yaw); return s; }
