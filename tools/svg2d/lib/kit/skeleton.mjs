// Character kit: skeleton (3 Dec 2026, SPEC.md). Proportion sets, bone lengths, 3D two-bone IK, solve(pose, prop) -> joints, projection.
// Figure space: unit = one head height (hh); origin = floor point under the pelvis at rest; +y up, +z the figure's forward,
// +x the figure's LEFT. Pure functions: no Math.random, no wall clock.
export const D2R = Math.PI / 180;
export const n = (v) => Math.round(v * 10) / 10;
export const lerp = (a, b, u) => a + (b - a) * u;
export const clamp = (u, a = 0, b = 1) => Math.min(b, Math.max(a, u));
export const smooth = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };

// joint heights at rest (hh) and the bone lengths they give. Bone lengths are FIXED per set.
const mk = (H, hip, knee, ankle, shoulder, neck, head, sw, hw, ua, fa, hand, foot, hunch) => ({ H, hip, knee, ankle, shoulder, neck, head, sw, hw, ua, fa, hand, foot, hunch });
export const PROPS = {
  adult: mk(7.0, 3.6, 1.95, 0.28, 5.75, 5.9, 6.5, 0.95, 0.6, 1.35, 1.2, 0.75, 1.0, 0),
  woman: mk(6.8, 3.5, 1.9, 0.27, 5.6, 5.75, 6.3, 0.82, 0.62, 1.3, 1.15, 0.7, 0.92, 0),
  child: mk(5.6, 2.75, 1.5, 0.24, 4.35, 4.45, 5.1, 0.7, 0.48, 1.0, 0.92, 0.6, 0.8, 0),
  elder: mk(6.8, 3.5, 1.9, 0.27, 5.55, 5.7, 6.25, 0.88, 0.6, 1.3, 1.15, 0.72, 0.95, 14),
  hag: mk(6.4, 3.3, 1.8, 0.26, 5.2, 5.3, 5.75, 0.8, 0.58, 1.3, 1.15, 0.75, 1.0, 34),
  tall: mk(9.5, 5.0, 2.7, 0.36, 7.9, 8.05, 8.75, 1.1, 0.7, 1.95, 1.75, 1.0, 1.3, 0),
  // the folklore first look (SKIN-RULES): slim bodies, longer limbs, smaller heads; slimmer drawing widths
  slim: mk(7.8, 4.05, 2.2, 0.3, 6.55, 6.7, 7.3, 0.92, 0.56, 1.55, 1.35, 0.75, 1.05, 0),
  slimWoman: mk(7.6, 3.95, 2.15, 0.29, 6.38, 6.52, 7.1, 0.8, 0.62, 1.5, 1.3, 0.7, 0.95, 0),
  slimChild: mk(6.4, 3.2, 1.75, 0.26, 5.15, 5.28, 5.9, 0.72, 0.5, 1.2, 1.08, 0.62, 0.85, 0),
};
for (const k of ["slim", "slimWoman", "slimChild"]) Object.assign(PROPS[k], { armW: 0.3, legW: 0.42, neckW: 0.28 });
// the Hinterkaifeck crime look (DESIGN-PEOPLE-HK section 1, Bodom 3 Dec 2026): kit-sized bodies with a big DRAWN head. headK = the drawn head height in
// body units (hh): `head` is the drawn head's centre, so the chin is head - headK / 2 and the head scales about the chin (body.mjs draws, logs and necks it at headK).
const hk = (headK, H, head, chin, neck, shoulder, hip, knee, ankle, sw, hw, ua, fa, hand, foot, hunch, armW, legW, neckW, torsoDepth) => ({ ...mk(H, hip, knee, ankle, shoulder, neck, head, sw, hw, ua, fa, hand, foot, hunch), headK, armW, legW, neckW, torsoDepth });
Object.assign(PROPS, {
  hkTeen: hk(2.1, 7.77, 6.72, 5.67, 5.55, 5.43, 2.75, 1.48, 0.28, 0.90, 0.60, 1.22, 1.10, 0.72, 1.10, 0, 0.46, 0.60, 0.5, 0.7),
  hkGirl: hk(2.05, 7.28, 6.255, 5.23, 5.12, 5.00, 2.55, 1.38, 0.26, 0.78, 0.62, 1.12, 1.02, 0.64, 0.95, 0, 0.40, 0.54, 0.42, 0.7),
  hkAdult: hk(2.15, 7.31, 6.235, 5.16, 5.30, 5.26, 2.45, 1.32, 0.28, 1.10, 0.82, 1.22, 1.10, 0.76, 1.15, 6, 0.54, 0.68, 0.5, 0.9),
  hkWoman: hk(2.05, 6.87, 5.845, 4.82, 4.92, 4.88, 2.30, 1.24, 0.26, 0.92, 0.84, 1.10, 1.00, 0.66, 0.98, 4, 0.46, 0.56, 0.5, 0.9),
  hkBoy: hk(2.0, 6.40, 5.40, 4.40, 4.34, 4.26, 2.15, 1.16, 0.25, 0.72, 0.54, 0.98, 0.90, 0.60, 0.90, 0, 0.40, 0.52, 0.5, 0.7),
  hkElder: hk(2.1, 7.55, 6.50, 5.45, 5.38, 5.28, 2.70, 1.45, 0.28, 0.92, 0.66, 1.22, 1.10, 0.72, 1.10, 10, 0.46, 0.60, 0.5, 0.9),
  hkKiller: hk(1.75, 8.70, 7.825, 6.95, 7.00, 7.00, 3.75, 2.02, 0.34, 1.50, 1.00, 1.75, 1.58, 1.05, 1.45, 8, 0.70, 0.85, 0.8, 1.05),
});
export const HK_SETS = ["hkTeen", "hkGirl", "hkAdult", "hkWoman", "hkBoy", "hkElder", "hkKiller"];
const DEF = { armW: 0.36, legW: 0.5, neckW: 0.32, torsoDepth: 0.55, headK: 1 };
// a set by name, or a board's own object with the same fields; defaults for the drawing widths; derived bones
export function propOf(prop = "adult") {
  const P = typeof prop === "string" ? PROPS[prop] : prop;
  if (!P) throw new Error(`kit: unknown proportion set ${prop}`);
  if (P._d) return P;
  const Q = { ...DEF, ...P };
  Q.thigh = Q.hip - Q.knee; Q.shin = Q.knee - Q.ankle; Q.waistH = Q.hip + 0.7; Q.upper = Q.shoulder - Q.waistH;
  // headK: the drawn head is headK hh tall about its centre `head`, so the chin sits at head - headK / 2; a chin on (or under) the collar
  // (a headK set with under 0.05 drawn head heights of neck at rest: HK adults, the woman, boy, elder, killer) is a neck hidden on purpose (headcheck judges no neck length)
  Q.chin = Q.head - Q.headK / 2; if (Q.neckHidden == null) Q.neckHidden = Q.headK !== 1 && Q.chin - Q.neck < 0.05 * Q.headK;   // only big-head sets: the kit's own sets keep their neck judged
  Object.defineProperty(Q, "_d", { value: true });
  return Q;
}

// ---- small 3D vector helpers (arrays [x, y, z])
export const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const len = (a) => Math.hypot(a[0], a[1], a[2]);
export const dist3 = (a, b) => len(sub(a, b));
export const unit = (a) => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
export const mix3 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
// rotations as 3x3 row arrays; Ry(a) is the same turn the projection uses (+ turns +z toward +x)
const mat = (...r) => r;
export const Rx = (d) => { const c = Math.cos(d * D2R), s = Math.sin(d * D2R); return mat([1, 0, 0], [0, c, -s], [0, s, c]); };
export const Ry = (d) => { const c = Math.cos(d * D2R), s = Math.sin(d * D2R); return mat([c, 0, s], [0, 1, 0], [-s, 0, c]); };
export const Rz = (d) => { const c = Math.cos(d * D2R), s = Math.sin(d * D2R); return mat([c, -s, 0], [s, c, 0], [0, 0, 1]); };
export const mm = (A, B) => A.map((r) => [0, 1, 2].map((j) => r[0] * B[0][j] + r[1] * B[1][j] + r[2] * B[2][j]));
export const mv = (A, v) => [dot(A[0], v), dot(A[1], v), dot(A[2], v)];

// ---- IK: two bones of fixed length (the Villisca rule: a reaching arm is as long as the hanging one).
// A = start (shoulder / hip), T = target, pole = a point the middle joint bends toward. -> { joint, end, short }
// Past 0.995 (L1 + L2) the end stops on the line to the target at 0.995 (L1 + L2) and short = true; bones never stretch or shrink.
export const REACH = 0.995;
export function ik2(A, T, L1, L2, pole) {
  let d = sub(T, A), D = len(d), short = false;
  const max = REACH * (L1 + L2), min = Math.abs(L1 - L2) + 1e-3;
  if (D < 1e-9) { d = [0, -1, 0]; D = 1e-9; }
  let u = [d[0] / D, d[1] / D, d[2] / D];
  if (D > max) { D = max; short = true; } else if (D < min) D = min;
  const end = add(A, mul(u, D)), a = (L1 * L1 - L2 * L2 + D * D) / (2 * D), h = Math.sqrt(Math.max(0, L1 * L1 - a * a));
  let pv = sub(pole ?? [0, 0, 1], A); pv = sub(pv, mul(u, dot(pv, u)));
  if (len(pv) < 1e-6) { pv = cross(u, [1, 0, 0]); if (len(pv) < 1e-6) pv = cross(u, [0, 0, 1]); }
  const joint = add(add(A, mul(u, a)), mul(unit(pv), h));
  return { joint, end, short };
}

// ---- foot frame: ankle from the ball. heel-to-ball = 0.72 foot, ball-to-toe = 0.28 foot, ankle 0.25 foot ahead of the heel at
// ankle height. foot = { ball, pitch (heel up about the ball, deg), planted, yaw (deg, default 0) }
export function footFrame(foot, P) {
  const F = P.foot, p = (foot.pitch ?? 0) * D2R, c = Math.cos(p), s = Math.sin(p), yw = (foot.yaw ?? 0) * D2R;
  const f = [Math.sin(yw), 0, Math.cos(yw)];
  let ball = foot.ball.slice();
  // local (forward, up) offsets from the ball; the heel rises about the ball
  const loc = (a, b) => [a * c + b * s, -a * s + b * c];
  let heel = loc(-0.72 * F, 0), ank = loc(-0.47 * F, P.ankle), toe = loc(0.28 * F, 0);
  if (foot.planted !== false || foot.flat) toe = [0.28 * F, 0];         // a planted foot keeps ball and toe on the floor (foot.flat: a free foot keeps its forefoot flat too, e.g. a crawling toe-trail)
  else if (toe[1] + 0 < 0) { const lift = -toe[1]; ball[1] += lift; }  // a free foot never sinks its toe
  const at = (q) => [ball[0] + f[0] * q[0], ball[1] + q[1], ball[2] + f[2] * q[0]];
  return { ball, heel: at(heel), ankle: at(ank), toe: at(toe), f };
}

// ---- the torso: spine, shoulders, neck, head from the pose (no limbs). Returns the frames too.
// the head lifts (nod < 0) at most 40 deg; a LYING pose (pose.lying, e.g. lieProne) up to 75: a flat body looks forward only with the head tipped far back on the neck (Bodom 3 Dec)
export const NOD_LYING = -75;
export function torso(pose, prop) {
  const P = propOf(prop), root = pose.root ?? [0, P.hip, 0], ba = pose.breathAmp ?? 0.03, br = (pose.breath ?? 0) * ba, brS = (pose.breath ?? 0) * (pose.breathSh ?? ba);   // breathAmp: how far the chest rises (hh, default 0.03); breathSh: the shoulders (default the same)
  const bend = (pose.bend ?? 0) + P.hunch, Rl = mm(Rz(-(pose.side ?? 0)), Rx(pose.pitch ?? 0));
  const Ru = mm(mm(Rl, Rx(bend)), Ry(pose.twist ?? 0));
  const waist = add(root, mv(Rl, [0, 0.7, 0])), chest = add(add(waist, mv(Ru, [0, P.upper, 0])), [0, br, 0]);
  const neck = add(chest, mv(Ru, [0, P.neck - P.shoulder, 0]));
  const hd = pose.head ?? {}, hy = clamp(hd.yaw ?? 0, -80, 80), hn = clamp(hd.nod ?? 0, pose.lying ? NOD_LYING : -40, 50);
  const Rh = mm(mm(mm(Ru, Rx(-0.6 * bend)), Ry(hy)), mm(Rz(-(hd.tilt ?? 0)), Rx(hn)));
  const head = add(add(neck, mv(Rh, [0, P.head - P.neck, 0])), [0, hd.dy ?? 0, 0]);   // hd.dy: the head bobs on the neck (hh, default 0)
  const sL = add(add(chest, mv(Ru, [P.sw, 0, 0])), [0, brS - br, 0]), sR = add(add(chest, mv(Ru, [-P.sw, 0, 0])), [0, brS - br, 0]);
  return { P, root, waist, chest, neck, head, sL, sR, Ru, Rl, Rh };
}

// ---- solve(pose, prop) -> { J, short }. J = named joints (figure space), short = limbs whose target was out of reach.
export function solve(pose, prop) {
  const T = torso(pose, prop), P = T.P, J = { pelvis: T.root, waist: T.waist, chest: T.chest, neck: T.neck, head: T.head, shoulderL: T.sL, shoulderR: T.sR }, short = [];
  const feet = pose.feet ?? {}, hands = pose.hands ?? {};
  for (const [S, sd] of [["L", 1], ["R", -1]]) {
    // leg
    const hip = add(T.root, mv(Rz(-(pose.roll ?? 0)), [sd * P.hw, 0, 0])), ft = footFrame(feet[S] ?? { ball: [sd * 0.3, 0, 0], planted: true }, P);
    const k = ik2(hip, ft.ankle, P.thigh, P.shin, add(hip, pose.legPoles?.[S] ?? (pose.legPole ? [sd * pose.legPole[0], pose.legPole[1], pose.legPole[2]] : [sd * 0.2, -0.4, 1])));   // pose.legPole: where the knees bend toward (x mirrored per leg; default forward)
    if (k.short) short.push("leg" + S);
    // the ankle that came out of the IK may be short of the target: the foot follows the ankle, so the shoe never floats off the leg
    const dA = sub(k.end, ft.ankle);
    J["hip" + S] = hip; J["knee" + S] = k.joint; J["ankle" + S] = k.end; J["heel" + S] = add(ft.heel, dA); J["ball" + S] = add(ft.ball, dA); J["toe" + S] = add(ft.toe, dA);
    if (feet[S]?.planted !== false && k.short) { J["heel" + S] = ft.heel; J["ball" + S] = ft.ball; J["toe" + S] = ft.toe; }
    // arm
    const sh = S === "L" ? T.sL : T.sR, h = hands[S] ?? {}, tgt = h.at ?? add(sh, [sd * 0.05, -(P.ua + P.fa) * 0.985, 0]);
    const e = ik2(sh, tgt, P.ua, P.fa, h.elbow ?? add(sh, [sd * 0.4, -1, -0.6]));
    if (e.short) short.push("arm" + S);
    J["elbow" + S] = e.joint; J["wrist" + S] = e.end;
  }
  return { J, short, T };
}

// ---- a point on the figure's OWN body for a reach (Bodom 3 Dec 2026, KIT NEEDS 5: Seppo's hand to his own hip pocket). reach() with a fixed `target`
// leaves the hand behind when the body sways or shifts (stand sways the pelvis ~0.02 hh; a layered move can move it more), and a hip-height wrist target is out of
// reach for the short-armed HK sets (the hand hangs at the hip): so the target is taken from the SAME base pose every frame, at the pocket MOUTH:
//   const base = stand(t, o, set), pk = pocketAt(base, set, "R");  reach(t, { base, target: pk.wrist, hand: "R", pose: "pinch" }, set)
// pocketAt(pose, prop, S = "R", o = {}) -> { mouth, wrist } (figure space). mouth = the front trouser pocket opening on side S: o.up (0.45 hh) over the hip joint
// (a front pocket opens between the hip and the waistband), o.out (0.5 legW) out of it, o.fwd (0.3 torsoDepth) forward; it follows the pelvis and its roll.
// wrist = where the wrist goes so the fingers (pointing down) dip o.dip (0.3 hand) into the pocket. Reachable in every set (kit-selftest 2h); hkAdult / hkWoman (arms end at
// the hip) need a 6-7 deg lean: drop the OTHER hand from the base (`delete base.hands.L`) so reach re-hangs it from the leaned chest, or it goes short.
export function pocketAt(pose, prop, S = "R", o = {}) {
  const P = propOf(prop), sd = S === "L" ? 1 : -1, root = pose.root ?? [0, P.hip, 0], R = Rz(-(pose.roll ?? 0));
  const mouth = add(root, mv(R, [sd * (P.hw + (o.out ?? 0.5) * P.legW), o.up ?? 0.45, (o.fwd ?? 0.3) * P.torsoDepth]));
  return { mouth, wrist: add(mouth, [0, (o.dip ?? 0.3) * P.hand, 0]) };
}

// ---- projection. p = [x, y, z] figure space; Y = at.yaw + pose.yaw (deg). -> [sx, sy, depth]. depth = cz (bigger = nearer).
// pivot = the figure point the whole-body roll at.rot turns about (the pelvis); default the origin.
export function project(p, at, Y = 0, pivot = null) {
  const c = Math.cos(Y * D2R), s = Math.sin(Y * D2R), k = at.k, dz = at.dz ?? 0;
  const one = (q) => { const cx = q[0] * c + q[2] * s, cz = -q[0] * s + q[2] * c; return [at.x + cx * k, at.y - q[1] * k + cz * k * dz, cz]; };
  const r = one(p);
  if (!at.rot) return r;
  const o = one(pivot ?? [0, 0, 0]), a = at.rot * D2R, ca = Math.cos(a), sa = Math.sin(a), dx = r[0] - o[0], dy = r[1] - o[1];
  return [o[0] + dx * ca - dy * sa, o[1] + dx * sa + dy * ca, r[2]];
}
// the inverse at a given depth cz (no roll): screen px -> figure point
export function unproject(px, at, Y, cz, y = null) {
  const c = Math.cos(Y * D2R), s = Math.sin(Y * D2R), k = at.k, dz = at.dz ?? 0, cx = (px[0] - at.x) / k;
  const yy = (at.y - px[1] + cz * k * dz) / k;
  return [cx * c - cz * s, y ?? yy, cx * s + cz * c];
}
// a figure point in WORLD (the frame of at.yaw = 0): used to compare planted feet while the figure turns
export const world = (p, Ytot) => mv(Ry(Ytot), p);
