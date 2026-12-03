// Character kit: the moves (SPEC.md). Every move is move(t, o, prop) -> pose: t in seconds from its own start, a FULL pose back (skeleton.mjs).
// layer(base, over, w) overrides only the fields `over` has; blend(A, B, u) moves from one move to the next without sliding a planted foot.
// Sources are named per move in MOVES.md. Feet and hands are targets; the skeleton solves the limbs with bones that never stretch.
import { NOD_LYING, propOf, PROPS, torso, footFrame, solve, project, unproject, ik2, add, sub, mul, mix3, len, dist3, unit, Ry, Rz, mv, lerp, clamp, smooth, D2R, REACH } from "./skeleton.mjs";
import { gripTarget } from "../contacts.mjs";
import { dot, Rx } from "./skeleton.mjs";

const TAU = Math.PI * 2;
const CRAWL_NOD = -40, CRAWL_DY = 0.3;   // Sol r2 #44 (3 Dec): the crawl's head is lifted (nod -30 -> -40, +0.3 hh, hag +0.0025 x hunch) so the chin clears the far shoulder (>= 0.15 hh above its joint in 3/4), the far upper arm no longer runs into the head
const G0 = 0.14;   // crawl: the share of a cycle in which all four contacts are down between two swings (0.14 of a 0.9 hh / 0.8 hh/s cycle = 0.16 s)

// ================================================================ walk: PORTED from legend-mary.mjs (the GAITS table and gaitAt, numbers and comments as they were)
// ---------------------------------------------------------------- the walk rig (Sol r1 FIX 5 / 6 / 24, 2 Dec 2026)
// fig({ ..., walk: { gait, t, steps, lead, gap, dz, root, arms, tune } }) -> legs, feet, bob, lean, arm swing, travel.
// Lengths are fractions of L = hip to floor (Sol's unit); Sol's px numbers given at one L are converted (bob 18 px at
// L = 420 -> 0.043L). Per foot: contact (BALL first; the ball is the lock point, fixed in floor coordinates until toe
// off), heel settles over `settle`, heel rises about the ball for `heelUp` before toe off, swing (clearance `clear`
// at the pass). Pelvis: constant speed step / (T/2) with a 0.3 s ease-in from the first toe off and out after the last
// contact; it settles over the mid of the feet. Times in s, angles in deg. dir -1 = backward (backpedal).
// Sol r2 (2 Dec 2026): run FIX 4 = 0.28 s between contacts, the ball pinned 0.15 s, 0.13 s of flight with both soles 20-30 px
// up for ~0.08 s (liftPow: the swing lift is sin^p, so the foot leaves and arrives steeply), 14 px pelvis excursion (0.033L
// at L 420, lowest mid-stance), the back elbow 22 deg behind the 13 deg torso line at the plant; quiet FIX 5 = 72 px steps,
// 15 px clearance, 6 px bob; shut FIX 7 = heel release 0.14 s into double support; back FIX 16 = 15 px clearance, the hip
// moves 12 px over the new stance foot at turn 0.55 (lat 0.059 x cos-projection). Shots override per shot via walk.tune.
export const GAITS = {
  run:   { T: 0.56, step: 0.62, ahead: 0.18, stance: 0.15, heelUp: 0.07, settle: 0.05, land: 6, push: 30, bob: 0.125, bobPh: 0.075, lean: 13, clear: 0.13, liftPow: 0.6, arm: [28, -35], elbow: 90, armLean: 0, armRoot: 0.45, armIn: [30, 76], hand: "grip", width: 0, lat: 0, yaw: 0, chin: 0 },
  quiet: { T: 0.80, step: 0.23, stance: 0.52, heelUp: 0.06, settle: 0.10, land: 10, push: 15, bob: 0.075, bobPh: 0.04, lean: 5, clear: 0.048, arm: [8, -8], elbow: 12, width: 0, lat: 0, yaw: 0, chin: 0 },
  shut:  { T: 1.42, step: 0.27, stance: 0.95, heelUp: 0.10, settle: 0.10, land: 10, push: 15, bob: 0.016, bobPh: 0.08, lean: 4, clear: 0.055, arm: [5, -5], elbow: 10, width: 0.22, lat: 0.023, yaw: 3, chin: 6 },
  back:  { T: 1.20, step: 0.25, stance: 0.80, heelUp: 0.05, settle: 0.10, land: 12, push: 10, bob: 0.019, bobPh: 0.05, lean: 0, clear: 0.047, arm: [4, -4], elbow: 10, width: 0, lat: 0.059, yaw: 0, chin: 0, dir: -1, steps: 2 },
};
const sstep = (u) => { u = clamp(u); return u * u * (3 - 2 * u); }, sInt = (u) => { u = clamp(u); return u * u * u - u * u * u * u / 2; };
// the gait at time t (s) for hip-to-floor L (any unit): contacts at j * T/2 (j even = foot A, odd = B); the first foot to
// lift is B, landing at T/2 (so t = T/2 - (T - stance) is the first toe off; before it the figure stands, A ahead)
export function gaitAt(name, t, L, o = {}) {
  const G = { ...(GAITS[name] ?? GAITS.quiet), ...(o.tune ?? {}) }, half = G.T / 2, sw = G.T - G.stance, dir = G.dir ?? 1, step = G.step * L, v = step / half;
  const n = o.steps ?? G.steps ?? Infinity, tl = half - sw, rin = Math.min(0.3, half), rout = 0.3, tn = n * half, fin = Number.isFinite(n);
  const Fr = (x, x0, r) => x <= x0 ? 0 : x < x0 + r ? r * sInt((x - x0) / r) : r * 0.5 + (x - x0 - r);
  // Sol r1 #6 (3 Dec 2026): a finite gait's last two half-steps shrink to 0.6 and 0.3 of a step (speed ramps over rs at tn - 2 half and tn - half; each ramp keeps the plants P(j) = X(j half) + ahead, so the feet follow)
  const rs = Math.min(0.2, half * 0.7), ta = fin ? Math.max(tn - 2 * half, tl + rin * 0.5) : 0, tb = fin ? Math.max(tn - half, ta + 0.1) : 0;
  const X = (x) => dir * v * (Fr(x, tl, rin) - (fin ? 0.4 * Fr(x, ta, rs) + 0.3 * Fr(x, tb, rs) + 0.3 * Fr(x, tn, rout) : 0)), sp = clamp(sstep((t - tl) / rin) * (fin ? 1 - sstep((t - tn) / rout) : 1));
  const bo = 0.11 * L, ahead = G.ahead != null ? dir * G.ahead * L : dir * step / 2 + bo;   // ball ahead of the pelvis at contact
  const P = (j) => j <= 0 ? X(0) + ahead - (j < 0 ? dir * step : 0) : (j === n && o.gap != null ? P(j - 1) + dir * o.gap * L : X(j * half) + ahead);
  const rest = fin ? (P(n) + P(n - 1)) / 2 - bo : 0, sw0 = 0.03 * L, soft = (x) => { const a = dir * x, r = dir * rest; return dir * (a < r - sw0 ? a : r - sw0 * Math.exp(-(a - r + sw0) / sw0)); };   // Sol r2: the pelvis eases INTO its rest over the ankles, never past it and back
  const Xt = fin && t > tn ? lerp(soft(X(t)), rest, sstep((t - tn) / SETTLE)) : fin ? soft(X(t)) : X(t);
  const foot = (p) => {
    let jc = Math.floor(t / half); if ((((jc % 2) + 2) % 2) !== p) jc -= 1; if (fin) while (jc > n) jc -= 2; jc = Math.max(jc, p ? -1 : 0);   // before the start: A on P(0), B on P(-1)
    const jn = jc + 2, tc = jc * half, ts = jn * half - sw, moving = !fin || jn <= n;
    if (moving && t >= ts) {   // swing: ball eased from plant to plant, lifted on a sine (peak at the pass), pitch push -> land
      const u = (t - ts) / sw, e = sstep(u);
      return { x: lerp(P(jc), P(jn), e), lift: G.clear * L * Math.pow(Math.sin(Math.PI * u), G.liftPow ?? 1), pitch: lerp(G.push, G.land, sstep(u * 1.4)), planted: false, scale: 1 + 0.05 * sstep((u - 0.5) / 0.5), u };
    }
    let pitch = 0, scale = 1;
    if (jc >= 1 && t - tc < G.settle) { const q = sstep((t - tc) / G.settle); pitch = G.land * (1 - q); scale = 1 + 0.05 * (1 - q); }   // ball first, the heel settles
    if (moving && t > ts - G.heelUp) pitch = Math.max(pitch, G.push * sstep((t - ts + G.heelUp) / G.heelUp));   // the heel rises about the locked ball
    return { x: P(jc), lift: 0, pitch, planted: true, scale, u: 0 };
  };
  // bob = the DROP of the pelvis below its top (0 .. G.bob L): lowest at bobPh after each contact (walk: double support; run: mid-stance), highest half a step later (Sol r1 #1, #5)
  const th = (q) => (q * (G.arm[0] - G.arm[1]) / 2 + (G.arm[0] + G.arm[1]) / 2) * sp, cy = Math.cos(TAU * t / G.T);
  return { x: Xt, sp, bob: G.bob * L * (0.5 + 0.5 * Math.cos(TAU * (t - G.bobPh) / half)) * sp, lat: G.lat * L / 2 * Math.cos(TAU * (t / G.T - 0.3)) * sp, yaw: G.yaw * Math.sin(TAU * t / G.T) * sp,
    lean: G.lean * sp, chin: G.chin, feet: [foot(0), foot(1)], arm: [th(-cy), th(cy)], elbow: G.elbow, width: G.width * L, G };
}

// ================================================================ helpers
const ease = (u) => smooth(u);
const standY = (P) => P.ankle + (P.hip - P.ankle) * 0.985;           // the legs never quite straight: 0.995 is the IK cap
const gapX = (P) => ((P.sw < 0.85 ? 0.12 : 0.25) / 2 + 0.2);        // feet 0.25 hh apart (0.12 for a woman's / child's set): half gap + half a foot
const bz0 = (P) => 0.47 * P.foot;                                   // a foot's ball this far ahead of the pelvis puts the ankle right under the hip (no lean, no bent knee)
const planted = (x, z = 0, y = 0) => ({ ball: [x, y, z], pitch: 0, planted: true, yaw: 0 });
const blinkAt = (t, blinks = []) => blinks.reduce((m, b) => Math.max(m, clamp(1 - Math.abs(t - b) / 0.09)), 0);
const wrap = (a) => ((a + 180) % 360 + 360) % 360 - 180;

// the base pose every move starts from
function basePose(P) {
  const g = gapX(P);
  return { root: [0, standY(P), 0], yaw: 0, twist: 0, pitch: 0, bend: 0, side: 0, head: { yaw: 0, tilt: 0, nod: 0 }, feet: { L: planted(g, bz0(P)), R: planted(-g, bz0(P)) }, hands: {}, breath: 0, blink: 0, expr: "calm", talk: 0 };
}
// the root drops until neither leg is stretched past `cap` of its length (a pelvis over a long stride dips, as a real one does)
function fitRoot(P, pose, cap = 0.985) {
  let y = pose.root[1];
  for (const [S, sd] of [["L", 1], ["R", -1]]) {
    const a = footFrame(pose.feet[S], P).ankle, hp = hipAt(P, { ...pose, root: [pose.root[0], 0, pose.root[2]] }, S), dx = hp[0] - a[0], dz = hp[2] - a[2], r = cap * (P.thigh + P.shin);   // roll-aware (the hip is sd x hw out and tilts with pose.roll)
    const q = r * r - dx * dx - dz * dz; if (q > 0) y = Math.min(y, a[1] + Math.sqrt(q) - hp[1]);
  }
  pose.root = [pose.root[0], y, pose.root[2]];
  return pose;
}
// an arm by forward kinematics from its shoulder: swing = upper arm angle forward of straight down (deg), bend = forearm bend beyond it
// (never under 14 deg: the IK cap of 0.995 of the arm length is a bend of about 11 deg). -> { at: wrist, elbow }
function armFK(P, sh, sd, swing = 0, bend = 14, out = 4) {
  const dirv = (a) => unit([sd * Math.sin(out * D2R), -Math.cos(a * D2R), Math.sin(a * D2R)]), E = add(sh, mul(dirv(swing), P.ua));
  return { at: add(E, mul(dirv(swing + Math.max(14, bend)), P.fa)), elbow: E };
}
const armsHang = (pose, P, swing = [0, 0], bend = [14, 14], hp = "open") => {
  const T = torso(pose, P);
  pose.hands.L = { ...armFK(P, T.sL, 1, swing[0], bend[0]), pose: hp }; pose.hands.R = { ...armFK(P, T.sR, -1, swing[1], bend[1]), pose: hp };
  return pose;
};

// ================================================================ layer / blend
function mixVal(a, b, u) {
  if (b === undefined) return a;
  if (a === undefined) return b;
  if (typeof a === "number" && typeof b === "number") return lerp(a, b, u);
  if (Array.isArray(a) && Array.isArray(b) && a.length === b.length && a.every((v) => typeof v === "number") && b.every((v) => typeof v === "number")) return a.map((v, i) => lerp(v, b[i], u));
  if (a && b && typeof a === "object" && typeof b === "object" && !Array.isArray(a) && !Array.isArray(b)) {
    const o = {}; for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) o[k] = mixVal(a[k], b[k], u);
    return o;
  }
  return u >= 0.5 ? b : a;
}
// layer(base, over, w = 1): `over` overrides only the fields it has (hands.R from a reach on top of a walk), blending numbers and points by w
export const layer = (base, over, w = 1) => mixVal(base, over, w);
// blend(A, B, u): a move-to-move transition (u 0..1, eased inside: give it >= 0.25 s). A foot planted in both keeps A's position, so a blend cannot slide it.
export function blend(A, B, u) {
  const e = ease(u), P = mixVal(A, B, e);
  if (e < 1) for (const S of ["L", "R"]) if (A.feet?.[S]?.planted && B.feet?.[S]?.planted) P.feet[S] = { ...A.feet[S] };
  return P;
}

// ================================================================ 1. stand
// idle breath (3.4 s), blink at o.blinks, weight on one leg (o.contra -1 / 1), feet planted, arms hanging (crime-walls.mjs person: shoes on the floor line first, then legs, hips, torso)
// Sol r1 #7 / #8 (3 Dec): the pelvis sits 0.12 hh over the standing foot, the hips tilt 4 deg (the free hip drops: pose.roll), the free foot a step forward and in so its knee is bent
// more than the standing one, the shoulders tilt 2 deg the other way (pose.side); the chest rises 0.05 hh and the shoulders 0.03 hh (period 3.4 s), a slow sway of the pelvis 0.02 hh (period 5 s).
export const STAND = { fin: 0.5, fwd: 0.2, shift: 0.18, side: 3.5, roll: 5.5, chest: 0.05, sh: 0.05 };   // Sol r2 #7 #8: the weight on one leg and the breath, tuned to read at phone size (see the comment above)
export function stand(t, o = {}, prop = "adult") {
  const P = propOf(prop), c = o.contra ?? 1, p = basePose(P), free = c > 0 ? "R" : "L", fx = p.feet[free].ball[0];
  p.feet[free] = planted(fx * STAND.fin, bz0(P) + STAND.fwd);   // the free foot forward and in: its knee bends
  p.root = [c * STAND.shift + 0.02 * Math.sin(TAU * t / 5), standY(P), 0]; p.side = c * STAND.side; p.roll = -STAND.roll * c;
  p.breath = 0.5 - 0.5 * Math.cos(TAU * t / 3.4); p.breathAmp = STAND.chest; p.breathSh = STAND.sh; p.blink = blinkAt(t, o.blinks);
  fitRoot(P, p);
  return armsHang(p, P, [0, 0], [8, 8]);
}

// ================================================================ 2. walk (gaitAt ported above)
// o: gait (run | quiet | shut | back), steps, gap, tune, from (start z), blinks. L = the set's hip height. Gait forward = +z.
// Track (Sol r1 #3, #4): every foot keeps a lateral track of +-(gapX + 0.12) hh (the stand's +-gapX plus 0.12, so the feet never superimpose in a 3/4 view); the swing foot passes beside the support foot.
// Pelvis (Sol r1 #1, #2, #5): it drops by G.bob L at each contact (walk: double support, run: mid-stance), is at its top half a step later; the hip on the swing side sits 2 deg low (pose.roll); the head rides on the pelvis.
// End (Sol r1 #6, #30): a FINITE walk or run ends with a settle. The last two half-steps shrink to 0.6 and 0.3 (gaitAt); from the last contact tn the trailing foot steps up beside the other (lift, SETTLE = 0.55 s), and the pelvis
// (height, x, z), trunk and arms ease to stand() over the same SETTLE (0.55 s); from tn + SETTLE the pose IS stand(t, { contra }) moved to where the walk ended, so the idle breath goes on (selftest: within 0.02 hh at tn + 0.6).
const VIEW_GAP = 0.45;   // hh: one foot width (0.4) and a little air, the least screen gap between the two foot centres (Sol r2 #3)
const SETTLE = 0.55;   // merge r1: 0.55 s (was 0.45): the shut / back child's knee over the nearly straight stand leg moved 0.41-0.46 hh per 1/12 s, over the ceiling 0.4
const shiftZ = (pose, dz) => {
  pose.root = [pose.root[0], pose.root[1], pose.root[2] + dz];
  for (const S of ["L", "R"]) { const f = pose.feet[S]; f.ball = [f.ball[0], f.ball[1], f.ball[2] + dz]; const h = pose.hands[S]; if (h) { h.at = [h.at[0], h.at[1], h.at[2] + dz]; h.elbow = [h.elbow[0], h.elbow[1], h.elbow[2] + dz]; } }
  return pose;
};
export function walk(t, o = {}, prop = "adult") {
  const P = propOf(prop), name = o.gait ?? "quiet", L = P.hip, g = gaitAt(name, t, L, { steps: o.steps, gap: o.gap, tune: o.tune }), G = g.G, z0 = o.from ?? 0, dir = G.dir ?? 1;
  // Sol r2 #3 #4 (3 Dec): o.view = the yaw (deg) the figure is drawn at on the sheet. In a 3/4 view (|cos| > 0.3) two feet one step apart in z cover each other on screen unless the track is wide:
  // the half track is raised until the screen gap between the two ball centres is at least VIEW_GAP (one foot width) at the plant (dx cos - step |sin| >= VIEW_GAP). Side views (cos ~ 0) and front views keep the plain track.
  const vy = (o.view ?? 90) * D2R, vTrack = Math.abs(Math.cos(vy)) > 0.3 ? (G.step * L * Math.abs(Math.sin(vy)) + VIEW_GAP) / (2 * Math.abs(Math.cos(vy))) : 0;
  const gs = gapX(P), gx = Math.max(G.width * L / 2, gs + 0.12, vTrack), p = basePose(P), sdI = (i) => (i === 0 ? -1 : 1);   // feet[0] = R, feet[1] = L
  const n = o.steps ?? G.steps ?? Infinity, fin = Number.isFinite(n), half = G.T / 2, tn = n * half, e = fin && t > tn ? sstep((t - tn) / SETTLE) : 0;
  // the end: which foot stays (the last plant, index n % 2), which steps up, where the stand puts the pelvis (the free foot of stand() is the one 0.1 hh ahead)
  let stay = 0, mover = 1, zr = 0, zm = 0, zMove0 = 0, xs = 0, xm = 0, contra = 1;
  if (fin) {
    const ge = gaitAt(name, tn + 0.01, L, { steps: o.steps, gap: o.gap, tune: o.tune });
    stay = n % 2; mover = 1 - stay; let freeI = dir > 0 ? stay : mover;
    // 3/4 view: the stand's free foot (0.2 hh ahead) goes on the side that opens the screen gap: left foot (index 1) ahead when the view yaw is > 0, right foot when < 0 (Sol r2 #3: the settled stand overlapped)
    if (Math.abs(Math.sin(vy)) > 0.3 && Math.abs(Math.cos(vy)) > 0.3) freeI = Math.sin(vy) > 0 ? 1 : 0;
    contra = freeI === 0 ? 1 : -1;
    const zS = z0 + ge.feet[stay].x; zMove0 = z0 + ge.feet[mover].x;
    const S0 = stand(t, { contra }, prop).feet, key = (i) => (i === 0 ? "R" : "L");   // merge r1: the targets are read from stand() itself (its free foot is 0.45 hh forward), not copied constants
    zr = zS - S0[key(stay)].ball[2]; zm = zr + S0[key(mover)].ball[2];
    xs = S0[key(stay)].ball[0]; xm = S0[key(mover)].ball[0];
  }
  const foot = (f, i) => {
    let x = sdI(i) * gx;
    if (fin && i === stay) { if (f.u > 0 && t > tn - (G.T - G.stance) - 1e-9) x = lerp(x, xs, sstep(f.u)); else if (t >= tn - 1e-9) x = xs; }   // the last swing lands on the stand's track
    if (fin && i === mover && t > tn) { const u = clamp((t - tn) / SETTLE), c = Math.min(G.clear, 0.045) * L; return { ball: [lerp(x, xm, sstep(u)), c * Math.sin(Math.PI * u) ** 2, lerp(zMove0, zm, sstep(u))], pitch: 25 * Math.sin(Math.PI * u) ** 2, planted: u >= 1, yaw: 0 }; }
    return { ball: [x, f.lift, z0 + f.x], pitch: f.pitch, planted: f.planted, yaw: 0 };
  };
  p.feet = { R: foot(g.feet[0], 0), L: foot(g.feet[1], 1) };
  const top = P.ankle + 0.975 * (P.hip - P.ankle);   // the highest the pelvis can be with the legs at 0.975 (fitRoot's cap)
  p.root = [g.lat, lerp(standY(P), top, g.sp) - g.bob, z0 + g.x];
  p.pitch = g.lean; p.side = g.lat / L * 30; p.twist = g.yaw; p.head.nod = g.chin;
  const swingW = (f) => (f.planted ? 0 : Math.sin(Math.PI * clamp(f.u))), rollA = 2 * g.sp * (swingW(g.feet[1]) - swingW(g.feet[0]));   // the pelvis drops 2 deg on the swing side
  p.roll = rollA;
  fitRoot(P, p, 0.975);
  p.breath = 0.5 - 0.5 * Math.cos(TAU * t / 3.4); p.blink = blinkAt(t, o.blinks);
  armsHang(p, P, [g.arm[1], g.arm[0]], [G.elbow, G.elbow], G.hand ?? "open");   // the arm opposite the leading foot swings forward
  if (!fin || t <= tn) return p;
  const F = shiftZ(stand(t, { contra, blinks: o.blinks }, prop), zr);
  if (e >= 1) return F;
  const feet = p.feet, q = mixVal(p, F, e);   // root, trunk, head, hands ease to the stand; the feet are the walk's own (stay planted, the mover steps up)
  q.feet = feet; q.roll = rollA * (1 - e);
  armsHang(q, P, [g.arm[1] * (1 - e), g.arm[0] * (1 - e)], [lerp(G.elbow, 8, e), lerp(G.elbow, 8, e)], e < 0.5 ? G.hand ?? "open" : "open");   // the arms hang from the mixed shoulders (a mix of two hand positions stretches the arm when the shoulders tilt differently, Sol r2 #7)
  return fitRoot(P, q, 0.985);
}

// ================================================================ 3. sit to stand
// o: seat (seat height, default the set's knee height: the thighs lie flat), t0, dur = 1.8, dir = "up" | "down", feetZ (ball z, default the seated hip's z + 0.55 hip: the shins stand about vertical). Feet planted the whole time.
export function sitToStand(t, o = {}, prop = "adult") {
  const P = propOf(prop), seat = o.seat ?? P.knee, t0 = o.t0 ?? 0, dur = o.dur ?? 1.8, up = (o.dir ?? "up") === "up", u = ease((t - t0) / dur), v = up ? u : 1 - u;
  const p = basePose(P), gx = 0.15 + 0.2, F = P.foot, sit = [0, seat + 0.05, -0.35 * P.hip];   // feet 0.3 hh apart (edge to edge, gapX's convention: half the gap + half a foot) in every set (Sol r1 #9)
  // the feet as far forward as the legs allow from the seat (the bones never stretch)
  const dx = P.hw - gx, dy = sit[1] - P.ankle, r = 0.985 * (P.thigh + P.shin), dzMax = Math.sqrt(Math.max(0, r * r - dx * dx - dy * dy));
  const bz = Math.min(o.feetZ ?? sit[2] + 0.55 * P.hip, sit[2] + dzMax + 0.47 * F);
  p.feet = { L: planted(gx, bz), R: planted(-gx, bz) };
  const stand0 = [0, standY(P), bz - 0.47 * F], e = ease((v - 0.35) / 0.45);
  p.root = v < 0.35 ? sit.slice() : mix3(sit, stand0, e);
  p.pitch = v < 0.35 ? 35 * ease(v / 0.35) : v < 0.8 ? 35 : 35 * (1 - ease((v - 0.8) / 0.2));
  p.head.nod = -0.55 * p.pitch;
  fitRoot(P, p);
  p.breath = 0.5 - 0.5 * Math.cos(TAU * t / 3.4);
  // each knee points straight ahead over its own foot (Sol r1 #9: knees flared over close-set feet): the pole x is found so the knee's x is its foot's x (as near as the circle of the leg allows)
  p.legPoles = {};
  for (const S of ["L", "R"]) {
    const hip = hipAt(P, p, S), an = footFrame(p.feet[S], P).ankle, kneeX = (px) => ik2(hip, an, P.thigh, P.shin, add(hip, [px, 0, 1])).joint[0];
    let lo = -3, hi = 3; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (kneeX(m) < an[0]) lo = m; else hi = m; }   // the knee's x grows with the pole's x
    p.legPoles[S] = [(lo + hi) / 2, 0, 1];
  }
  // arms: hands to the knees from 0.2 to 0.7 (push; merge r1: each ease takes 0.25 of v, was 0.2: the hag elbows moved 0.88 hh per 1/12 s), then hang
  const w = ease((v - 0.2) / 0.25) * (1 - ease((v - 0.5) / 0.25)), Tt = torso(p, P), S = solve(p, P).J;
  for (const [s, sd, sh] of [["L", 1, Tt.sL], ["R", -1, Tt.sR]]) {
    const hang = armFK(P, sh, sd, 0, 14), kn = add(S["knee" + s], [sd * 0.6, 0.35, -0.1]), kd = sub(kn, sh), kl = len(kd), knee = kl > 0.97 * (P.ua + P.fa) ? add(sh, mul(kd, 0.97 * (P.ua + P.fa) / kl)) : kn, pole = add(sh, [sd * 0.35, -0.5, -0.5]);
    p.hands[s] = { at: mix3(hang.at, knee, w), elbow: mix3(hang.elbow, pole, w), pose: "open" };
  }
  return p;
}

// ================================================================ 4. reach
// o: hand "R", target [x, y, z] (wrist, figure space) | grip { px: [x, y], at } (a prop's grip point on screen, `at` = the figure's placement),
// t0, dur = 0.6, back = null (when to return), lean = 20, pose = "grip", prop (id), hold (true: the hand holds the prop from the start),
// release (time the hand opens), base (a pose to put the reach on; default stand), contra,
// above (a contacts.mjs surface, e.g. the table top the grip point stands on; Sol r1 #10 / #11: a hand that wraps a prop on a table swung through the tabletop): the wrist goes to a waypoint 0.3 hh
// above the grip point (and never lower than 0.3 hh over the surface), then straight down onto the grip, and back up the same way on release; the hand is turned to its grip angle by the waypoint.
export function reach(t, o = {}, prop = "adult") {
  const P = propOf(prop), S = o.hand ?? "R", sd = S === "L" ? 1 : -1, t0 = o.t0 ?? 0, dur = o.dur ?? 0.6, lean = o.lean ?? 20, gp = o.pose ?? "grip";
  const p = o.base ? JSON.parse(JSON.stringify(o.base)) : stand(t, { contra: o.contra ?? 1, blinks: o.blinks }, prop);
  const eo = ease((t - t0) / dur), el = ease((t - t0 + 0.08) / dur), eb = o.back == null ? 0 : ease((t - o.back) / dur), e = Math.max(0, eo - eb), eL = Math.max(0, el - (o.back == null ? 0 : ease((t - o.back + 0.08) / dur)));
  // the target in figure space
  let Tg = o.target, angT = null;
  if (o.grip) {
    const at = o.grip.at, Y = (at.yaw ?? 0), S0 = torso(p, P), sp = project(S0[S === "L" ? "sL" : "sR"], at, Y, p.root), scale = P.hand * at.k / 280;
    const dirA = Math.atan2(o.grip.px[0] - sp[0], -(o.grip.px[1] - sp[1])) / D2R, gt = gripTarget({ grip: o.grip.px, pose: gp, scale, ang: dirA });
    Tg = unproject([gt.x, gt.y], at, Y, sp[2]); angT = dirA;
  }
  if (!Tg) Tg = [-sd * P.sw * 0.5, P.shoulder - 0.8, 0.8 * (P.ua + P.fa)];
  // lean toward the target: the least lean (up to o.lean) that brings it within 0.97 of the arm
  let a = 0;
  { const s0 = torso(p, P)[S === "L" ? "sL" : "sR"], hd = Math.atan2(Tg[0] - s0[0], Tg[2] - s0[2]);
    for (a = 0; a < lean; a += 1) { const q = { ...p, pitch: p.pitch + a * Math.cos(hd), side: p.side + a * Math.sin(hd) }, sh = torso(q, P)[S === "L" ? "sL" : "sR"]; if (dist3(sh, Tg) <= 0.97 * (P.ua + P.fa)) break; } }
  const hd2 = Math.atan2(Tg[0] - torso(p, P)[S === "L" ? "sL" : "sR"][0], Tg[2] - torso(p, P)[S === "L" ? "sL" : "sR"][2]);
  p.pitch += a * Math.cos(hd2) * eL; p.side += a * Math.sin(hd2) * eL; p.head.nod += -0.4 * a * Math.cos(hd2) * eL;
  const sh = torso(p, P)[S === "L" ? "sL" : "sR"], hang = armFK(P, sh, sd, 0, 14), pole = add(sh, [sd * 0.4, -1, -0.6]);
  let at = mix3(hang.at, Tg, e), angE = e, descend = false;
  if (o.above && e > 0 && e < 1) {   // hang -> waypoint W (0.3 hh over the grip, and over the surface) -> straight down onto the grip; the path is walked by arc length, so the hand never dips under the surface on the way
    let wy = Tg[1] + 0.3;
    if (o.grip) { const at0 = o.grip.at, Y0 = at0.yaw ?? 0, sf = o.above, sx = o.grip.px[0], ty = sf.a[1] + (sf.b[1] - sf.a[1]) * clamp((sx - sf.a[0]) / ((sf.b[0] - sf.a[0]) || 1)); wy = Math.max(wy, unproject([sx, ty], at0, Y0, 0)[1] + 0.3); }
    const W = [Tg[0], wy, Tg[2]], L1 = dist3(hang.at, W), L2 = dist3(W, Tg), sL = e * (L1 + L2), ewp = L1 / (L1 + L2 || 1);
    // leg 1 rises 0.45 hh over its straight line (merge r1: was 0.4, the new stand moved the hang) (a sine bump): a hand that still points down (fingers 0.65 hh below the wrist) must clear the tabletop before it is over it
    at = sL < L1 ? add(mix3(hang.at, W, sL / (L1 || 1)), [0, 0.45 * Math.sin(Math.PI * sL / (L1 || 1)), 0]) : mix3(W, Tg, (sL - L1) / (L2 || 1));
    angE = ewp > 0 ? smooth(e / (0.6 * ewp)) : e;   // the hand is turned to its grip angle by 0.6 of the way to the waypoint
    descend = e > ewp;
  }
  const can = dist3(sh, Tg) <= REACH * (P.ua + P.fa), near = can && dist3(at, Tg) < 0.12 * P.hand && e > 0.5, held = (o.hold || near) && !(o.release != null && t >= o.release);
  p.hands[S] = { at, elbow: mix3(hang.elbow, pole, e), pose: held || (descend && can) ? gp : "open", holds: held ? o.prop : undefined, reach: !held && e > 0 ? o.prop : undefined };   // above: the hand takes its grip shape for the way down (its tip is shorter: it stays over the tabletop)
  if (o.grip && angT != null) p.hands[S].ang = lerp(180, 180 + wrap(angT - 180), angE);
  const other = S === "L" ? "R" : "L", osh = torso(p, P)[other === "L" ? "sL" : "sR"];
  if (!p.hands[other]) p.hands[other] = { ...armFK(P, osh, other === "L" ? 1 : -1, 0, 14), pose: "open" };
  return p;
}

// handOver(t, o, prop): two figures, one prop. o: { a: { hand: "R", grip: { px, at }, prop }, b: { hand: "L", grip, prop }, t0, dur = 0.6, both = 0.2 } -> { a, b, holder }
// A holds the prop and brings it to the meeting point, B reaches there; the holder list is [A.R, B.L] for `both` seconds, then [B.L]; A's hand opens after that.
export function handOver(t, o = {}, prop = "adult") {
  const t0 = o.t0 ?? 0, dur = o.dur ?? 0.6, both = o.both ?? 0.2, tc = t0 + dur, pa = o.a.prop ?? prop, pb = o.b.prop ?? prop, id = o.id ?? "cup";
  const a = reach(t, { hand: o.a.hand ?? "R", grip: o.a.grip, t0, dur, back: tc + both + 0.15, lean: o.lean, prop: id, hold: true, release: tc + both, contra: o.a.contra ?? 1 }, pa);
  const b = reach(t, { hand: o.b.hand ?? "L", grip: o.b.grip, t0, dur, back: tc + both + 0.45, lean: o.lean, prop: id, pose: o.b.pose, contra: o.b.contra ?? -1 }, pb);
  const A = `${o.a.owner ?? "a"}.${o.a.hand ?? "R"}`, B = `${o.b.owner ?? "b"}.${o.b.hand ?? "L"}`;
  const holder = t < tc ? [A] : t < tc + both ? [A, B] : [B];
  return { a, b, holder };
}

// ================================================================ 5. lie in bed
// the body pose in figure space (the board turns it with at.rot): legs straight with knees a little bent, arms on the quilt (hands at the hips),
// head rolled o.roll (30 deg) and sunk into the pillow; o.peek 0..1 curls the upper back up (bend solved per set, the shoulders 0.4 hh above the lying pose, pelvis and waist stay on the mattress) and head (nod -30), eased over 0.5 s from o.peekAt.
export const PEEK_LIFT = 0.7;   // hh the shoulders rise above the lying pose at full peek (Sol r2 #12: was 0.4, too small to read; the head comes ~1 hh up with it)
export function lieInBed(t, o = {}, prop = "adult") {
  const P = propOf(prop), p = basePose(P), rise = o.peekRise ?? 0.8, pk = (o.peek ?? 0) * ease((t - (o.peekAt ?? 0)) / rise) * (o.peekHold == null ? 1 : 1 - ease((t - (o.peekAt ?? 0) - rise - o.peekHold) / (o.peekBack ?? 0.6)));   // peekRise s up; o.peekHold (s held at full) then eased back over o.peekBack (0.6 s); no peekHold = stays up
  p.root = [0, standY(P) - 0.02, 0]; p.feet = { L: planted(gapX(P) * 0.6, bz0(P) + 0.12), R: planted(-gapX(P) * 0.6, bz0(P) + 0.12) };
  p.legPole = [1, 0, 0.1];   // lying: the knees fall a little outward (sideways in a side view), so they do not tent the quilt
  fitRoot(P, p, 0.975);
  // the peek (Sol r1 #12; director review r1): the upper back curls up (bend, solved per set) until the shoulders are 0.4 hh above their lying height; the lower back and pelvis stay put (pitch 0:
  // a pitch < 0 sank the waist, and the torso outline with it, 0.15 hh into the mattress, so a grey oval showed under the bed)
  const lift = (bd) => torso({ ...p, bend: bd }, P).sL[2] - torso(p, P).sL[2];
  let lo = 0, hi = 70; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (lift(m) < PEEK_LIFT) lo = m; else hi = m; }
  const peekBend = lo;
  p.head = { yaw: o.roll ?? 30, tilt: 0, nod: -5 + 10 * pk }; p.bend = peekBend * pk; p.breath = 0.5 - 0.5 * Math.cos(TAU * t / 3.4); p.blink = blinkAt(t, o.blinks);
  armsHang(p, P, [-8, -8], [14, 14]);   // the upper arm a little back into the quilt, so the forearm lies flat
  for (const s of ["L", "R"]) p.hands[s].pose = "palm";
  return p;
}

// ================================================================ 6. turn
// o: { from, to (yaw deg), t0, dur = 0.5 }. The head leads (0.12 s early), the chest follows, the hips come last (Mary Sol r2 FIX 6: shoulders against hips).
// Head (Sol r1 #14): its yaw speed never passes 360 deg/s (its ease takes max(dur, 1.5 |turn| / 360) s, so a 180 turn takes the head 0.75 s) and it is never more than 60 deg ahead of the chest,
// so every view between the start and the end is drawn (front, 3/4, side, back): the head cannot flip in one sample.
// Over 60 deg: two small steps in place (each foot lifts 0.06 hh and lands at the new stance). Under 60 (Sol r1 #16): one foot at a time pivots on its ball, the foot on the turn side
// over 0.0-0.9 of dur, the other over 0.4-1.3 (PIV); the pelvis shifts 0.06 hh over the foot that is NOT pivoting; each knee points the way its own foot does.
// pose.yaw is the hips' ABSOLUTE yaw: set at.yaw = 0. Planted feet are held still in the world by counter-turning them in figure space.
const HEAD_LEAD = 30;   // Sol r2 #14 (3 Dec): the head is never more than 30 deg ahead of the chest (was 60: it flipped from 3/4 to back in one sample)
const PIV_SHIFT = 0.18, PIV_LIFT = 0.08;   // x hip / 3.6 (the adult's size)   // hh: the pelvis moves over the loaded foot, the pivoting foot lifts (Sol r2 #16)
const PIV = 0.9;   // merge r1: a pivot takes 0.9 of dur (was 0.5): the heel of a 45 deg pivot travels 0.55 hh, at 0.5 it moved up to 0.24 hh per 1/12 s, over the speed ceiling of 0.15 (selftest 2c group C)
// HK sets (headK > 1, Bodom 3 Dec), timing only (the speed ceilings stay): under 60 deg each foot's PIVOT phase is TURN_HK.pivot x longer (the weight shifts keep
// their length): the big HK shoe swings its heel (0.72 foot from the ball) 0.22 hh per 1/12 s at 1.0 (ceiling 0.15), 0.145 at 1.6; a turn of 60+ (two steps) runs
// TURN_HK.step x dur (hkAdult's stepping toe 1.27 -> 1.16, ceiling 1.25). The kit sets keep their numbers. At dur 0.9 an HK 45 takes 2.44 s (kit 1.75), an HK 180 0.95 s.
export const TURN_HK = { pivot: 1.6, cross: 0.45, step: 1.06 };   // cross: the weight crossing between the pivots (tau; kit 0.35): at 0.35 hkWoman's pelvis moved 0.152
export function turn(t, o = {}, prop = "adult") {
  const P = propOf(prop), p = basePose(P), from = o.from ?? 0, to = o.to ?? 90, t0 = o.t0 ?? 0, tot = to - from, sg = tot >= 0 ? 1 : -1, HK = P.headK > 1;
  const dur = (o.dur ?? 0.9) * (HK && Math.abs(tot) >= 60 ? TURN_HK.step : 1);
  const at = (delay, d = dur) => from + tot * ease((t - t0 - delay) / d), dh = Math.max(dur, 1.5 * Math.abs(tot) / 300), chestA = at(0), hipA = at(0.08);   // Sol r2 #14: the head's own ease takes >= 1.5 |turn| / 300 s (0.9 s for 180 deg): at most 25 deg per 1/12 s
  const headA = chestA + sg * Math.min(sg * (at(-0.12, dh) - chestA), HEAD_LEAD);   // the lead over the chest is capped at 30 deg (a lag is not)
  p.yaw = hipA; p.twist = chestA - hipA; p.head.yaw = headA - chestA;
  const g = gapX(P), base = { L: [g, 0, bz0(P)], R: [-g, 0, bz0(P)] }, two = Math.abs(tot) >= 60, step = { L: [0.2, 0.5], R: [0.5, 0.8] }, tau = (t - t0) / dur;
  // Sol r2 #16 (3 Dec): under 60 deg the weight shifts first, then ONE foot at a time lifts 0.08 hh and pivots on its ball while the other leg carries the body (all windows in tau = (t - t0) / dur):
  // the pelvis moves 0.18 hh over the non-turning foot O (0-0.25), the turn-side foot T pivots lifted (0.25-0.75), the weight crosses to T (0.75-1.1), O pivots lifted (1.1-1.7), the pelvis comes back to the middle (1.7-1.95): 1.75 s at the default dur 0.9.
  const W = HK ? (() => { const a = 0.25 + 0.5 * TURN_HK.pivot, b = a + TURN_HK.cross, c = b + 0.6 * TURN_HK.pivot; return [a, b, c, c + 0.25]; })() : [0.75, 1.1, 1.7, 1.95];   // HK: longer pivots (see TURN_HK)
  const sT = sg > 0 ? "L" : "R", sO = other(sT), pivot = { [sT]: [0.25, W[0]], [sO]: [W[1], W[2]] }, e01 = (a, b) => ease((tau - a) / (b - a));
  if (!two) { const wO = e01(0, 0.25) * (1 - e01(W[0], W[1])), wT = e01(W[0], W[1]) * (1 - e01(W[2], W[3])); p.root = [PIV_SHIFT * (P.hip / 3.6) * (sdOf(sO) * wO + sdOf(sT) * wT), p.root[1], p.root[2]]; }
  for (const S of ["L", "R"]) {
    const w0 = mv(Ry(from), base[S]), w1 = mv(Ry(to), base[S]);
    let wp = w0, wy = hipA, lift = 0, pl = true;
    if (two) {
      const s = clamp((tau - step[S][0]) / (step[S][1] - step[S][0])), es = ease(s);
      wp = mix3(w0, w1, es); wy = lerp(from, to, es); lift = 0.06 * Math.sin(Math.PI * s); pl = !(s > 0 && s < 1);
    } else {
      const s = clamp((tau - pivot[S][0]) / (pivot[S][1] - pivot[S][0]));
      wy = lerp(from, to, ease(s)); lift = PIV_LIFT * (P.hip / 3.6) * Math.sin(Math.PI * s); pl = !(s > 0 && s < 1);   // the ball stays where it is (lifted 0.1 hh), the foot turns about it
      (p.legPoles ??= {})[S] = mv(Ry(wy - hipA), [sdOf(S) * 0.2, -0.4, 1]);
    }
    p.feet[S] = { ball: add(mv(Ry(-hipA), wp), [0, lift, 0]), pitch: 0, planted: pl, yaw: wy - hipA };
  }
  p.breath = 0.5 - 0.5 * Math.cos(TAU * t / 3.4);
  fitRoot(P, p);
  return armsHang(p, P, [0, 0], [14, 14]);
}


// ================================================================ PR 2 helpers: contacts that touch the floor (knees, palms), toe-tucked feet
// pose.contacts = { kneeL, kneeR, handL, handR }: each { p: [x, y, z] the contact point on its surface, planted, on }. body.mjs logs them (logFoot, owner `${owner}.kneeL` ...).
// A planted knee / palm is a TARGET the limbs are built to: the knee is exactly KNEE_Y above the floor point, the wrist PALM_Y above it (selftest checks the joints against p).
const KNEE_Y = 0.12, PALM_Y = 0.1, TUCK = 70;
// Sol r2 #18 (3 Dec): the kneel-over's bracing palm is drawn 0.28 hh over the floor (the flat palm is 0.54 hh wide on screen: at 0.1 its lower half dipped 0.19 hh below the floor line); its contact entry carries wy; the far hand rests higher on the thigh (0.35, was 0.6) so the two hands never merge
const LEAN_Y = 0.28, LEAN_FAR = 0.35;
const sdOf = (S) => (S === "L" ? 1 : -1), other = (S) => (S === "L" ? "R" : "L");
const tuck = (P, ball, pitch = TUCK) => footFrame({ ball, pitch, planted: true }, P).ankle;                  // the ankle of a toe-tucked foot
// the floor point a knee rests on when the foot (ball, pitch) is toe-tucked: the shin (fixed length) reaches from the ankle to the knee at KNEE_Y
function kneeSpot(P, ball, x, pitch = TUCK) { const A = tuck(P, ball, pitch), dx = x - A[0], dy = KNEE_Y - A[1]; return [x, KNEE_Y, A[2] + Math.sqrt(Math.max(0, P.shin * P.shin - dx * dx - dy * dy))]; }
// the inverse: the ball (planted on the floor y 0) of a toe-tucked foot whose knee is at K (knee point, y = KNEE_Y + lift), ball x = bx
function ballFor(P, K, bx, pitch = TUCK) {
  const o = tuck(P, [0, 0, 0], pitch), dx = K[0] - bx, dy = K[1] - o[1], dz = Math.sqrt(Math.max(0, P.shin * P.shin - dx * dx - dy * dy));
  return [bx, K[1] - KNEE_Y, K[2] - dz - o[2]];
}
const hipAt = (P, pose, S) => add(pose.root, mv(Rz(-(pose.roll ?? 0)), [sdOf(S) * P.hw, 0, 0]));
// the pelvis height at which the hip S is exactly one thigh from the floor point K (the knee): the bone never stretches
function rootYFor(P, pose, S, K) {
  const h = hipAt(P, { ...pose, root: [pose.root[0], 0, pose.root[2]] }, S), dx = h[0] - K[0], dz = h[2] - K[2];
  return K[1] + Math.sqrt(Math.max(0, P.thigh * P.thigh - dx * dx - dz * dz)) - h[1];
}
// a contact entry; the palm's contact point is the palm centre, 0.35 hand ahead of the wrist along dir
const contactK = (S, K, planted, on) => ({ ["knee" + S]: { p: [K[0], 0, K[2]], planted, on } });
const palmDir = [0, 0, 1];
const capReach = (sh, at, La, f = 0.97) => { const d = sub(at, sh), l = len(d); return l > f * La ? add(sh, mul(d, f * La / l)) : at; };   // a hand target never past 0.97 of the arm (no limb "short")
const palmWrist = (P, p) => [p[0] - palmDir[0] * 0.35 * P.hand, p[1] + PALM_Y, p[2] - palmDir[2] * 0.35 * P.hand];   // the wrist for a palm centre p
const handArm = (P, pose, S, wrist, pole, hp = "palm", flat = false) => {
  const T = torso(pose, P), sh = S === "L" ? T.sL : T.sR;
  pose.hands[S] = { at: wrist, elbow: pole ?? add(sh, [sdOf(S) * 1, 0.1, -0.35]), pose: hp, ...(flat ? { dir: palmDir } : {}) };
};

// ================================================================ 7. kneel (and kneelOver)
// kneel(t, o): o = { t0, dur = 1.2, dir: "down" | "up", knees: "both" | "one", lean = 0 (0..1), near = "R" (the figure's leg / hand that kneels first and plants) }.
// From stand, the balls stay planted. Phases of the eased progress v: 0-0.4 hips go back and down (torso pitch 20); 0.4-0.75 the near knee lowers to the floor (knee y 0.12 hh, its foot
// turns up onto the toes, pitch 70); 0.75-1 ("both") the other knee comes down and the hips settle back over the heels, torso upright; ("one") the far foot stays flat with the shin vertical:
// a proposal kneel. "up" = the same reversed. lean (kneelOver, legend-yuki.mjs): torso pitches to 55 x lean, the near hand plants PALM-DOWN on the floor ahead of the knees (wrist 0.1 hh above
// it, fingers forward), the head stays up (nod -25). The knees come down AHEAD of the toes (the shin, a fixed bone, lies along the floor): see MOVES.md.
export function kneel(t, o = {}, prop = "adult") {
  const P = propOf(prop), t0 = o.t0 ?? 0, dur = o.dur ?? 1.2, down = (o.dir ?? "down") === "down", one = (o.knees ?? "both") === "one", lean = clamp(o.lean ?? 0), N = o.near ?? "R", Fa = other(N);
  const v = down ? ease((t - t0) / dur) : 1 - ease((t - t0) / dur), g = gapX(P), sc = P.hip / 3.6, F = P.foot, p = basePose(P);
  const B = { L: [g, 0, bz0(P)], R: [-g, 0, bz0(P)] };
  // the knee spot of the near leg, the foot of the far leg, and the final hips
  let Bn = B[N], Kn, thB = 35, thF, rootF, Kf = null;
  const tF = tuck(P, B[N])[2];
  if (!one) { Kn = kneeSpot(P, Bn, sdOf(N) * P.hw); thF = Math.asin(clamp((Kn[2] - (tF + 0.1 * sc)) / P.thigh, 0, 0.95)) / D2R; }
  else {   // the far foot stays flat; the hips go back so the far shin is vertical and the near thigh nearly so
    const Af = footFrame({ ball: B[Fa], pitch: 0, planted: true }, P).ankle, th = 12, hy = KNEE_Y + P.thigh * Math.cos(th * D2R), dxf = Af[0] - sdOf(Fa) * P.hw;
    const hz = Af[2] - Math.sqrt(Math.max(0, P.thigh * P.thigh - dxf * dxf - (hy - (Af[1] + P.shin)) ** 2));
    Kn = [sdOf(N) * P.hw, KNEE_Y, hz + P.thigh * Math.sin(th * D2R)]; thF = th; Bn = ballFor(P, Kn, sdOf(N) * g);
  }
  const circle = (th) => [0, Kn[1] + P.thigh * Math.cos(th * D2R), Kn[2] - P.thigh * Math.sin(th * D2R)];
  // HK sets (headK > 1, Bodom 3 Dec): the hips sit wider than the feet (hw 0.82 over a 0.33 half gap on hkAdult), so standY stretched both legs past reach at the start / end; the standing height is fitRoot's (the kit sets keep standY)
  const HK = P.headK > 1, y0 = HK ? fitRoot(P, basePose(P)).root[1] : standY(P);
  const rootA = [0, y0 - 1.1 * sc, -0.3 * sc], rootB = circle(thB), rootE = circle(thF);
  const aA = ease(v / 0.4), aB = ease((v - 0.4) / 0.35), aC = ease((v - 0.75) / 0.25);
  const stand0 = [0, y0, 0], th = lerp(thB, thF, aC);
  p.root = v < 0.4 ? mix3(stand0, rootA, aA) : v < 0.75 ? mix3(rootA, rootB, aB) : circle(th);
  const pitchE = 55 * lean;
  p.pitch = v < 0.75 ? 20 * aA : lerp(20, pitchE, aC);
  p.head.nod = -25 * lean * aC; p.breath = 0.5 - 0.5 * Math.cos(TAU * t / 3.4);
  // feet
  const pn = TUCK * ease((v - 0.4) / 0.35), pf = TUCK * ease((v - 0.45) / 0.35);
  if (!one) { p.feet[N] = { ball: Bn.slice(), pitch: pn, planted: true, yaw: 0 }; p.feet[Fa] = { ball: B[Fa].slice(), pitch: pf, planted: true, yaw: 0 }; }
  else {   // the near foot steps back (lift, swing, plant on the toes) while the hips go back; the far foot stays flat
    const s = ease(v / 0.4), lift = 0.35 * sc * Math.sin(Math.PI * clamp(v / 0.4));
    p.feet[N] = { ball: [Bn[0], lift, lerp(B[N][2], Bn[2], s)], pitch: TUCK * ease((v - 0.05) / 0.35), planted: v >= 0.4, flat: true, yaw: 0 };
    p.feet[Fa] = { ball: B[Fa].slice(), pitch: 0, planted: true, yaw: 0 };
  }
  const Kfar = one ? [sdOf(Fa) * P.hw, P.knee, tuck(P, B[Fa], 0)[2]] : kneeSpot(P, B[Fa], sdOf(Fa) * P.hw);
  p.contacts = { ...contactK(N, Kn, v >= 0.75, null), ...(one ? {} : contactK(Fa, Kfar, v >= 0.8, null)) };
  p.legPoles = { [N]: sub(Kn, hipAt(P, p, N)), [Fa]: sub(Kfar, hipAt(P, p, Fa)) };   // each knee bends toward its floor spot (the circle of the leg has one point there)
  // arms: hang; with lean the near hand reaches down and plants (palm, wrist PALM_Y above the floor, fingers forward)
  armsHang(p, P, [0, 0], [14, 14]);
  // a hand never hangs in a kneel (Sol r1 #17: it dropped under the floor line): from the moment the hips leave standing height each hand rests on its thigh, the wrist at 0.6 of the way from hip to knee (+0.22 hh on top),
  // the elbow below and behind the shoulder, the fingers along the thigh. u = 0 standing (the hanging arm) .. 1 resting.
  const La = P.ua + P.fa, uR = ease(v / 0.3), Jr = solve(p, P).J;
  const rest = (S, frac = 0.6) => {
    const sh = torso(p, P)[S === "L" ? "sL" : "sR"], hg = armFK(P, sh, sdOf(S), 0, 14), hipF = Jr["hip" + S], knF = Jr["knee" + S], th = unit(sub(knF, hipF));
    if (HK) return restHK(S, sh, hg, hipF, knF, th, frac);
    const onThigh = add(add(hipF, mul(sub(knF, hipF), frac)), [0, 0.22, 0]), pole = mix3(hg.elbow, add(sh, [sdOf(S) * 0.3, -1.2, -1.0]), uR);
    const at = capReach(sh, mix3(hg.at, onThigh, uR), La), e = ik2(sh, at, P.ua, P.fa, pole), fd = unit(sub(e.end, e.joint));
    return { at, elbow: pole, pose: "open", dir: unit(mix3(fd, th, 0.6 * uR)) };
  };
  // HK sets (Bodom 3 Dec): the arm (2.3 hh on hkAdult) is shorter than shoulder-to-hip (2.85), so no wrist reaches a thigh of an upright kneel (it missed by 0.5-0.9 hh).
  // The hand rests ON the thigh top (0.44 legW over the bone) as far toward the knee as the PALM centre (0.35 hand past the wrist) still reaches: the point is solved along
  // hip -> frac of the thigh, continuously (no jumps), the wrist goes there capped to 0.97 of the arm, the fingers point at the thigh 0.35 hand further on (they land on it).
  const restHK = (S, sh, hg, hipF, knF, th, frac) => {
    const top = [0, 0.44 * P.legW, 0], Tf = (f) => add(add(hipF, mul(sub(knF, hipF), f)), top), ex = (f) => dist3(sh, Tf(f)) - 0.97 * La, ok = 0.35 * P.hand;
    let lo = 0, hi = frac; for (let i = 0; i < 30; i++) { const a = lo + (hi - lo) / 3, b = hi - (hi - lo) / 3; if (ex(a) <= ex(b)) hi = b; else lo = a; }   // the reachable-most point (ex is convex along the segment)
    let f = (lo + hi) / 2;
    if (ex(f) < ok) { if (ex(frac) <= ok) f = frac; else { let a = f, b = frac; for (let i = 0; i < 30; i++) { const m = (a + b) / 2; if (ex(m) <= ok) a = m; else b = m; } f = a; } }   // toward the knee while the palm still reaches
    const T = Tf(f), pole = mix3(hg.elbow, add(sh, [sdOf(S) * 0.3, -1.2, -1.0]), uR), at = capReach(sh, mix3(hg.at, T, uR), La), e = ik2(sh, at, P.ua, P.fa, pole), fd = unit(sub(e.end, e.joint));
    const aim = sub(add(T, mul(th, ok)), at), dir = len(aim) > 1e-6 ? unit(aim) : th;
    return { at, elbow: pole, pose: "open", dir: unit(mix3(fd, dir, uR)) };
  };
  if (!lean) for (const S of ["L", "R"]) p.hands[S] = rest(S);
  if (lean > 0) {
    const Tn = (vv) => { const q = { ...p, root: vv < 0.75 ? p.root : circle(lerp(thB, thF, ease((vv - 0.75) / 0.25))), pitch: lerp(20, pitchE, ease((vv - 0.75) / 0.25)), ...(HK ? { breath: 0 } : {}) }; return torso(q, P)[N === "L" ? "sL" : "sR"]; };   // HK: the palm spot from the breath-free shoulder (hkElder's hunch carried the breath into a 0.012 hh palm slide)
    const shE = Tn(1), dyh = shE[1] - PALM_Y, dz = Math.sqrt(Math.max(0, (0.9 * La) ** 2 - dyh * dyh)), wr = [shE[0], LEAN_Y, shE[2] + dz];
    let vp = 1; for (let vv = 0.75; vv <= 1.0001; vv += 0.01) if (dist3(Tn(vv), wr) <= 0.955 * La) { vp = vv; break; }
    const sh = torso(p, P)[N === "L" ? "sL" : "sR"], hang = rest(N), w = ease((v - 0.5) / Math.max(0.05, vp - 0.5)), planted = v >= vp;   // the near hand starts from its thigh, never from a hanging arm
    const toward = mix3(hang.at, wr, w), dd = sub([toward[0], Math.max(toward[1], LEAN_Y), toward[2]], sh), dl = len(dd), capd = 0.97 * La, tgt = planted ? wr : dl > capd ? add(sh, mul(dd, capd / dl)) : add(sh, dd);   // the wrist never goes under floor + PALM_Y (the hanging arm of a low shoulder would); the hand never goes past the reach of the arm on its way down
    // the hand turns flat over the last 0.25 s before the touch (and stays flat until 0.25 s after the lift): a = 0 along the forearm, 1 flat. Its fingers never go under the floor.
    const invS = (y) => { let lo = 0, hi = 1; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (ease(m) < y) lo = m; else hi = m; } return (lo + hi) / 2; };
    const aF = down ? ease((t - (t0 + invS(vp) * dur - 0.25)) / 0.25) : 1 - ease((t - (t0 + invS(1 - vp) * dur)) / 0.25), pole = mix3(hang.elbow, add(sh, [sdOf(N) * 1, 0.1, -0.35]), w);
    const fd = (() => { const e = ik2(sh, tgt, P.ua, P.fa, pole); return unit(sub(e.end, e.joint)); })();
    let hd = unit(mix3(fd, palmDir, clamp(aF))); const minY = -(tgt[1] - 0.03) / P.hand; if (hd[1] < minY) { const h = Math.sqrt(Math.max(1e-9, 1 - hd[0] ** 2 - hd[2] ** 2)), hz = Math.sqrt(Math.max(0, 1 - minY * minY)) / (Math.hypot(hd[0], hd[2]) || 1); hd = [hd[0] * hz, minY, hd[2] * hz]; void h; }
    p.hands[N] = { at: tgt, elbow: pole, pose: planted || aF >= 0.5 ? "palm" : "open", dir: hd };
    p.contacts["hand" + N] = { p: [wr[0], 0, wr[2] + 0.35 * P.hand], planted, wy: LEAN_Y };
    p.hands[Fa] = rest(Fa, LEAN_FAR);   // the far arm rests on its thigh the whole way down
  }
  return p;
}

// ================================================================ 8. crawl
// crawl(t, o): hands and knees along +z. o = { speed = 0.8 (hh/s), stride = 0.9 (hh per full cycle), steps = Infinity (strides; finite ends with all four contacts planted), z0 = 0, ramp = 0.5 (s) }.
// The cycle phase is the DISTANCE travelled / stride (Yuki Sol FIX 27, 44): diagonal pairs, left hand with right knee, then right hand with left knee. Each contact is planted while the
// body passes over it (0.5 + 0.14 of a cycle), then lifts (hand 0.15, knee foot 0.1 hh, sine arc) and lands ahead; 0.14 of a cycle with all four down separates two swings (Sol r1 #19 / #20). The planted knee is a point: the pelvis height follows from the thigh (a fixed bone),
// so it dips and rises over the knee. Against the stiff torso (Yuki FIX 44): spine bend +-6 deg with every step, pelvis and shoulders roll opposite (+-4 deg), the head bobs 0.03 hh,
// chest low (pitch 78 from upright). The feet trail on the toes (pitch 70) and lift WITH their knee.
export function crawl(t, o = {}, prop = "adult") {
  const P = propOf(prop), v = o.speed ?? 0.8, S = o.stride ?? 0.9, rin = o.ramp ?? 0.5, z0 = o.z0 ?? 0, N = o.steps ?? Infinity, fin = Number.isFinite(N), tot = N * S, g = gapX(P);
  // distance travelled: eased start, (finite) eased stop with all four planted at the end
  const tEnd = fin ? tot / v + 0.5 * (rin + rin) : Infinity;
  const dz = fin && t >= tEnd ? tot : fin && t > tEnd - rin ? tot - v * rin * sInt((tEnd - t) / rin) : t < rin ? v * rin * sInt(t / rin) : v * rin * 0.5 + v * (t - rin);
  const ph = Math.round(Math.max(0, dz) / S * 1e9) / 1e9, fr = (x) => x - Math.floor(x), b = 0.25 * S + G0 * S / 2, La = P.ua + P.fa;
  const p = basePose(P), c2 = Math.cos(2 * TAU * ph);
  // the support shift (Sol r1 #19 / #20): +1 while the right-hand / left-knee pair swings (the weight is on the left hand and the right knee), -1 in the other half; it changes only in the gap
  // where all four contacts are down, blended over 0.15 s (a smoothed square wave: the blend is centred on the gap, its ends faded in at the start and out at the stop)
  const u2 = 2 * ph - G0, bnd = Math.round(u2), dd = u2 - bnd, hw = 0.15 * v / S, sgn = (j) => (((j % 2) + 2) % 2 === 0 ? 1 : -1);
  let q = Math.abs(dd) < hw ? lerp(sgn(bnd - 1), sgn(bnd), sstep((dd + hw) / (2 * hw))) : sgn(dd < 0 ? bnd - 1 : bnd);
  q *= sstep(ph / G0) * (fin ? sstep((N - ph) / G0) : 1);
  p.pitch = 78 - 0.5 * P.hunch; p.bend = 6 * c2; p.side = 5 * q; p.roll = -0.6 * q; p.twist = 0; p.head.nod = CRAWL_NOD + 1.7 * c2; p.head.dy = CRAWL_DY + 0.0025 * P.hunch; p.breath = 0.5 - 0.5 * Math.cos(TAU * t / 3.4);
  const rz = z0 + dz, rx = -0.08 * q;
  p.root = [rx, 0, rz];
  // the shoulder's reach: where a hand lands in front of its shoulder (a fraction of the arm), at the neutral torso
  const T0 = torso({ ...p, root: [0, 1.6, 0], bend: 0, side: 0, roll: 0 }, P), shz = T0.sL[2], hOff = shz + 0.24 * La + 0.35 * P.hand + G0 * S / 2, hOff1 = shz + 0.06 * La + 0.35 * P.hand;
  // a pair: L hand + R knee (A, lands at phase n), R hand + L knee (B, lands at n + 0.5). Planted for 0.5 + G0 of a cycle since landing, then it swings for the rest (the other pair is down the whole time);
  // after it lands, G0 of a cycle passes with all four down before the other pair starts. -> { planted, spotZ, lift }
  const pair = (l) => {
    const m = Math.floor(ph - l), pl = m + l, s = ph - pl;   // s 0..1 since landing
    if (s <= 0.5 + G0 + 1e-9) return { m, planted: true, s: 0, z: (k) => z0 + (pl) * S + k, k0: 0 };
    const u = (s - 0.5 - G0) / (0.5 - G0), e = ease(u);
    return { m, planted: false, s: u, e, z: (k) => z0 + pl * S + k + S * e, k0: 0 };
  };
  const PA = pair(0), PB = pair(0.5), pairs = { L: PB, R: PA }, handP = { L: PA, R: PB };   // knee L / hand R in B; knee R / hand L in A
  p.contacts = {}; const ys = [];
  for (const Sx of ["L", "R"]) {
    const sd = sdOf(Sx), q_ = pairs[Sx], lift = q_.planted ? 0 : 0.1 * Math.sin(Math.PI * q_.s), kz = q_.z(b), K = [sd * P.hw, KNEE_Y + lift, kz];   // the swing knee rises 0.1 hh at mid-swing (sine arc)
    const bx = sd * g, ball = ballFor(P, K, bx);
    p.feet[Sx] = { ball, pitch: TUCK, planted: q_.planted, flat: true, yaw: 0 };
    p.contacts["knee" + Sx] = { p: [K[0], 0, K[2]], planted: q_.planted };
    (p.legPoles ??= {})[Sx] = K;   // fixed up below: the pole is K - hip
    if (q_.planted) ys.push(rootYFor(P, { ...p, root: [rx, 0, rz] }, Sx, K));
  }
  p.root[1] = ys.reduce((a, b) => a + b, 0) / ys.length;   // two planted knees (the gap between swings): the pelvis takes the mean height, each thigh is off by under 0.01 hh
  for (const Sx of ["L", "R"]) p.legPoles[Sx] = sub(p.legPoles[Sx], hipAt(P, p, Sx));
  for (const Sx of ["L", "R"]) {   // hands: planted palm down, fingers forward; the swing hand rises 0.15 hh at mid-swing (sine arc) and lands ahead
    const q_ = handP[Sx], lift = q_.planted ? 0 : 0.15 * Math.sin(Math.PI * q_.s), sd = sdOf(Sx), hz = q_.z(hOff);
    const pc = [sd * P.sw * 0.9, lift, hz];
    const wr = [pc[0], PALM_Y + lift, hz - 0.35 * P.hand];
    handArm(P, p, Sx, wr, null, "palm", true);
    p.contacts["hand" + Sx] = { p: [pc[0], 0, hz], planted: q_.planted };
  }
  void hOff1;
  return p;
}

// ================================================================ 9. climbStairs
// climbStairs(t, o): o = { rise = 0.5, run = 0.75 (hh), steps = 5, dir: "up" | "down", T = 0.7 (s per step), t0, lead = "R", rail = null }. One foot per tread: the stance foot's sole on tread n (ball at the
// tread centre), the swing foot lifts over the nosing (arc top = destination tread + 0.15), comes DOWN onto n + 1 (Setagaya Sol r1 #16: lifts first, travels, comes down; each foot plants on
// each step); the pelvis rises by `rise` per step over the stance foot, torso pitch +8 up / -4 down, the knee clearly bent (r1 #2). The figure starts on tread 0 (the floor / landing), tread j
// is `run` deep with its ball centre at bz0 + (j + 0.5) run and its top at +-j rise (down: below). Feet log `on: "tread<j>"` (the sheet draws and logs every tread as a surface).
// rail: { sf: surface (contacts.mjs), at: the figure's placement, hand = "R" }: that hand holds the rail (pose "hold", wrist from gripTarget on the rail line, moving along it with the body).
// A foot is 1.0 hh long: a tread shallower than the foot leaves the heel over the nosing (pass run >= the foot for the whole sole on the tread).
// Sol r2 #23 (3 Dec): going down the first swing starts its drop earlier (a1 0.45 -> 0.35: the heel cleared the first nosing by 0.28 hh, now ~0.2) and every foot lands FLAT, heel down (Pland 10 -> 0); the other swings keep their proven path (heel 0.06-0.15 over the nosing)
export const DN = { lift: 0.1, pit: 22, a1: 0.35, a2: 0.2 };
export function climbStairs(t, o = {}, prop = "adult") {
  const P = propOf(prop), rise = o.rise ?? 0.5, run = o.run ?? 0.75, N = o.steps ?? 5, up = (o.dir ?? "up") === "up", T = o.T ?? 0.7, t0 = o.t0 ?? 0, sg = up ? 1 : -1, lead = o.lead ?? "R", g = gapX(P), sc = P.hip / 3.6;
  // Sol r1 #22 / #23 (3 Dec): a planted foot has its WHOLE SOLE on its tread. The ball stands 0.55 x run from the tread's back edge, kept where the heel (0.72 foot behind the ball) and the toe
  // (0.28 foot ahead) are both on the tread (0.02 hh margin; a tread shallower than the foot cannot hold it, then the middle). Tread j >= 1 spans [bz0 + j run, bz0 + (j + 1) run].
  const lo = 0.72 * P.foot + 0.02, hi = run - 0.28 * P.foot - 0.02, bOn = lo <= hi ? clamp(0.55 * run, lo, hi) : (lo + hi) / 2;
  const c = (j) => (j === 0 ? bz0(P) : bz0(P) + j * run + bOn), h = (j) => sg * j * rise;
  const tc = clamp((t - t0) / T, 0, N), i = Math.min(Math.floor(tc), N - 1), s = tc - i, e = ease(s);
  const p = basePose(P), Pland = 0, Tset = 0.1;   // going down: the swing foot lands toe first (pitch Pland), the heel settles within Tset s
  const settle = (k) => Pland * (1 - sstep((t - t0 - (k + 0.95) * T) / Tset));   // pitch of a foot that touched down in step k (down only)
  for (const Sx of ["L", "R"]) {
    const par = Sx === lead ? 0 : 1, sd = sdOf(Sx);
    if (i % 2 === par) {   // swing from tread i-1 (or the floor) to i+1
      const j0 = Math.max(i - 1, 0), j1 = i + 1, a = clamp((s - 0.05) / 0.9), zf = lerp(c(j0), c(j1), ease((a - 0.15) / 0.7));
      if (up) {
        const peak = Math.max(h(j0), h(j1)) + 0.15, y = a < 0.5 ? lerp(h(j0), peak, ease(a / 0.5)) : lerp(peak, h(j1), ease((a - 0.5) / 0.5));
        p.feet[Sx] = { ball: [sd * g, y, zf], pitch: 30 * Math.sin(Math.PI * a) * ease(clamp((y - Math.max(h(j0), h(j1))) / 0.2)), planted: a <= 0 || a >= 1, flat: true, yaw: 0, on: `tread${a <= 0 ? j0 : j1}` };
      } else {   // down: forward and DOWN, a lift of 0.1 hh at most over the line it drops along, toe-down; the drop starts at a1 of the swing (0.2 / 0.35 of it) because the heel must clear the nosing it leaves (scanned: no sole point under the stairs at run 1.3)
        const a1 = j1 - j0 === 2 && j0 > 0 ? DN.a2 : DN.a1, y = lerp(h(j0), h(j1), ease((a - a1) / (1 - a1))) + DN.lift * Math.sin(Math.PI * a), pit = DN.pit * Math.sin(Math.PI * a) + 14 * a * (1 - sstep((a - 0.8) / 0.2)), land = a >= 1;   // the toe-down tilt keeps the heel over the nosing it passes (as the old Pland 10 did), and fades to FLAT by the landing
        p.feet[Sx] = { ball: [sd * g, land ? h(j1) : y, zf], pitch: land ? settle(i) : pit, planted: a <= 0 || a >= 1, flat: true, yaw: 0, on: `tread${a <= 0 ? j0 : j1}` };
      }
    } else p.feet[Sx] = { ball: [sd * g, h(i), c(i)], pitch: !up && i >= 1 && (i - 1) % 2 === par ? settle(i - 1) : 0, planted: true, flat: true, yaw: 0, on: `tread${i}` };
  }
  const ft = clamp(tc / 0.4) * clamp((N - tc) / 0.4);
  p.root = [0, standY(P) + sg * rise * (i + e) - 0.1 * sc, run * (i + e) + (bOn - 0.5 * run) * clamp(tc)];   // the pelvis keeps its place over the stance foot (the ball moved from the tread's middle to bOn)
  p.pitch = (up ? 8 : -4) * ease(ft); p.breath = 0.5 - 0.5 * Math.cos(TAU * t / 3.4);
  fitRoot(P, p, 0.96);
  const sw = 14 * Math.cos(Math.PI * tc) * ease(ft);   // arms swing against the legs
  armsHang(p, P, [lead === "R" ? sw : -sw, lead === "R" ? -sw : sw], [24, 24]);
  if (o.rail) {   // the near hand holds the rail: its grip point on the rail line, ahead of the shoulder, moving with the body
    const { sf, at } = o.rail, S2 = o.rail.hand ?? "R", Y = (at.yaw ?? 0) + (p.yaw ?? 0), Tt = torso(p, P), sh = S2 === "L" ? Tt.sL : Tt.sR, La = P.ua + P.fa;
    const sp = project(sh, at, Y, p.root), gx = project([sh[0], sh[1], sh[2] + 0.5 * La], at, Y, p.root)[0], tl = (gx - sf.a[0]) / ((sf.b[0] - sf.a[0]) || 1), gy = sf.a[1] + (sf.b[1] - sf.a[1]) * tl;
    const ang = Math.atan2(gx - sp[0], -(gy - sp[1])) / D2R, gt = gripTarget({ grip: [gx, gy], pose: "hold", scale: P.hand * at.k / 280, ang }), wr = unproject([gt.x, gt.y], at, Y, sp[2]);
    p.hands[S2] = { at: wr, elbow: add(sh, [sdOf(S2) * 0.6, -0.9, -0.5]), pose: "hold", holds: "rail", ang };
  }
  return p;
}

// ================================================================ 10. hagWalk
// hagWalk(t, o): PORT of legend-perchta-hag.mjs gaitState (the step-slap limp, numbers as tuned in cm, converted by hip / 104 cm): phase g = t / T (T = 0.8 s, the beat of the Perchta mix), A = 50 cm of body
// travel per cycle, the shoe (L) swings g 0.00-0.30 with a lift of 4 cm and steps 0.7 A, the goose foot (R, feet.R.kind = "goose") swings 0.50-0.80 with a lift of 26 cm, a 2-frame hang at the top,
// toes down 30 deg; both feet slide back at the floor's speed when planted, so NOTHING glides (Perchta FIX 6: alternating plants, both feet down 0.3-0.5 and 0.8-1.0 of the cycle; FIX 28: one stride
// per foot, each on its own beat). Hips 2 cm down at each contact, 3 cm up at the goose mid-swing, trunk pitch 3 deg with the lift, nod 4 deg two frames after the slap. Steady state: start / stop with blend().
// o: { T = 0.8, g0 = 0.3 (the start phase: both feet down), from = 0 (start z), speed override none }. The hag set (hunch 34) is the default prop.
// Sol r2 #24 (3 Dec): the load of each step: the pelvis dips (sink: limping leg's stance, sinkS: the shoe leg's) and moves sideways onto the support leg (shift), the head dips further (head, headS), all in hh
export const HAG = { sink: 0.15, sinkS: 0.1, shift: 0.2, head: 0.06, headS: 0.03 };
export function hagWalk(t, o = {}, prop = "hag") {
  const P = propOf(prop), U = P.hip / 104, T = o.T ?? 0.8, A = 50 * U, sS = 0.7 * A, g0 = o.g0 ?? 0.3, gt = t / T + g0, g = ((gt % 1) + 1) % 1, p = basePose(P);
  const sm = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
  let sf, sh = 0, sp = 0;   // the shoe: swing 0.00-0.30 with a lift of 4 cm
  if (g < 0.3) { const s = g / 0.3, e = sm(0, 1, s); sf = lerp(-sS / 2, sS / 2, e); sh = Math.min(4 * U, 0.12) * Math.sin(Math.PI * s) ** 2; sp = -14 * Math.sin(2 * Math.PI * s) * (s < 0.5 ? 1 : 0.5); }   // Sol r2 #24: the shoe's pitch was -9 deg then +7 in one frame at s 0.5 (the swing knee jumped 0.3 hh): one continuous wave through 0 now
  else sf = sS / 2 - A * (g - 0.3);
  let gf, gh = 0, gp = 0, knee = 0;   // the goose foot: swing 0.50-0.80, lift 26 cm, a hang at the top, folded toes-down 30 deg
  const kn = (q) => { q = ((q % 1) + 1) % 1; if (q < 0.5 || q >= 0.8) return 0; return Math.sin(Math.PI * (q - 0.5) / 0.3) ** 2; };   // Sol r1 #24: the swing lift is one sine squared (it leaves and lands with zero speed: no hang at the top, no jerk), max 0.12 hh
  if (g >= 0.5 && g < 0.8) { const s = (g - 0.5) / 0.3; gf = lerp(-sS / 2, sS / 2, sm(0, 1, s)); knee = kn(g); gh = 0.12 * knee; gp = 30 * knee; }
  else { const gw = g >= 0.8 ? g : g + 1; gf = sS / 2 - A * (gw - 0.8); }
  // the load (Sol r1 #24): on the limping (goose) leg's single stance (the shoe swings, g 0-0.3) the pelvis drops 0.05 hh, the head bobs 0.04 hh further with it, the torso dips 3 deg toward the bad leg
  const load = g < 0.3 ? Math.sin(Math.PI * g / 0.3) : 0, loadS = g >= 0.5 && g < 0.8 ? Math.sin(Math.PI * (g - 0.5) / 0.3) : 0, sink = HAG.sink * load + HAG.sinkS * loadS, ga = ((g - 0.8 + 1) % 1) * 1.6;
  const nod = g >= 0.904 || g < 0.1 ? 4 * Math.sin(Math.PI * clamp(((g - 0.904 + 1) % 1) / 0.16)) : 0, z = (o.from ?? 0) + A * (gt - g0), gx = gapX(P);
  const foot = (f, lift, pitch, sx, kind) => ({ ball: [sx, lift, z + bz0(P) + f], pitch: Math.max(pitch, -Math.asin(clamp(lift / (0.72 * P.foot))) / D2R), planted: lift < 1e-9, flat: pitch < 0 || lift < 1e-9, yaw: 0, kind });
  p.feet = { L: foot(sf, sh, sp, gx), R: foot(gf, gh, gp, -gx, "goose") };
  if (gh > 0) p.feet.R.flat = false;
  p.root = [HAG.shift * (loadS - load), standY(P) - sink, z]; p.pitch = 3 * knee; p.side = -3 * load; p.head.nod = nod; p.head.dy = -HAG.head * load - HAG.headS * loadS; p.breath = 0.5 - 0.5 * Math.cos(TAU * t / 3.4);
  fitRoot(P, p, 0.975);
  const swing = clamp(gf / (sS / 2), -1, 1);
  void ga;
  return armsHang(p, P, [-8 * swing, 4 * swing], [30, 30]);   // the knife hand swings 8 deg against the goose leg
}

// ================================================================ 11. stumble
// stumble(t, o): a walk (the base: walk(t, { gait, steps, from })) until o.t0; then the swing foot catches: it drops and stops at its point (planted from t0 + 0.05 for good), the torso pitches forward
// 25 deg in 0.15 s, both arms swing forward and out (wrists ahead at chest height, "open"), the other foot takes a long recovery step (1.3 x the gait's step, landing 0.35 s after t0), then the body settles
// to stand over both feet (o.after = "stand", the only settle built; going on with the gait needs the walk re-timed to the new feet: blend() into a fresh walk). o: { t0, gait = "quiet", steps, from, foot (the one that catches) }
export function stumble(t, o = {}, prop = "adult") {
  const P = propOf(prop), t0 = o.t0 ?? 0.64, gait = o.gait ?? "quiet", wo = { gait, steps: o.steps, from: o.from }, W = (tt) => walk(tt, wo, prop);
  if (t <= t0) return W(t);
  const W0 = W(t0), tau = t - t0, G = GAITS[gait] ?? GAITS.quiet, step = G.step * P.hip, Cf = o.foot ?? (W0.feet.L.planted ? (W0.feet.R.planted ? "R" : "R") : "L"), Of = other(Cf), sc = P.hip / 3.6, p = basePose(P);
  const cb = W0.feet[Cf].ball, cz = cb[2], dropT = 0.05, tOff = 0.1, tl = 0.35;   // Sol r1 #25: the catching foot drops at t0 + 0.05, the recovery foot leaves at t0 + 0.1 and lands at t0 + 0.35
  p.feet[Cf] = { ball: [cb[0], lerp(cb[1], 0, ease(tau / dropT)), cz], pitch: lerp(W0.feet[Cf].pitch, 0, ease(tau / dropT)), planted: tau >= dropT, flat: true, yaw: 0 };
  const contra = Of === "R" ? 1 : -1, S0 = stand(t, { contra }, prop).feet, xs = S0[Of].ball[0], xm = S0[Cf].ball[0];   // Sol r2 #33: the stumble ENDS in stand(): the landed foot (free foot of the stand, 0.2 hh ahead) lands on the stand's track
  const ob = W0.feet[Of].ball, land = [xs, 0, cz + 1.3 * step], sFt = clamp((tau - tOff) / (tl - tOff)), lift = 0.2 * sc * Math.sin(Math.PI * sFt);
  p.feet[Of] = { ball: [lerp(ob[0], xs, ease(sFt)), lift, lerp(ob[2], land[2], ease(sFt))], pitch: lerp(W0.feet[Of].pitch, 0, ease(sFt)), planted: tau < tOff || tau >= tl, flat: true, yaw: 0 };
  if (tau < tOff) p.feet[Of] = { ...W0.feet[Of], ball: ob.slice() };
  // the body: carried on at the walking speed, then settles over the midpoint of the two feet
  const zRest = (cz - bz0(P) + land[2] - bz0(P)) / 2, v0 = (W(t0 + 0.01).root[2] - W0.root[2]) / 0.01, zl = W0.root[2] + v0 * tl, Td = 0.65, uu = clamp((tau - tl) / Td), h00 = 2 * uu ** 3 - 3 * uu ** 2 + 1, h10 = uu ** 3 - 2 * uu ** 2 + uu, h01 = -2 * uu ** 3 + 3 * uu ** 2;
  const rz = tau < tl ? W0.root[2] + v0 * tau : h00 * zl + h10 * v0 * Td + h01 * zRest;
  const rs = ease((tau - tl) / 0.9);
  p.root = [lerp(W0.root[0], 0, ease(tau / 0.4)), lerp(W0.root[1], standY(P) - 0.12 * sc, ease(tau / 0.3)), rz];
  p.pitch = tau < tl ? lerp(W0.pitch, W0.pitch + 25, ease(tau / tl)) : lerp(W0.pitch + 25, 0, ease((tau - tl) / 0.4));   // the pitch peaks AT the landing (25 deg) and returns over 0.4 s: no hold
  p.side = W0.side * (1 - ease(tau / 0.4)); p.twist = W0.twist * (1 - ease(tau / 0.4)); p.head.nod = lerp(W0.head.nod, 8, ease(tau / 0.2)) * (1 - rs); p.breath = W0.breath;
  fitRoot(P, p, 0.975);
  // arms forward and out, then back to hang
  const w = tau < tl ? ease(tau / tl) : 1 - ease((tau - tl) / 0.75), fromW = 1 - ease(tau / tl), Tt = torso(p, P), La = P.ua + P.fa;   // one swing out (peak at the landing) and back, no plateau
  for (const Sx of ["L", "R"]) {
    const sd = sdOf(Sx), shj = Sx === "L" ? Tt.sL : Tt.sR, hang = armFK(P, shj, sd, 0, 14), W0h = W0.hands[Sx], from = W0h ? add(shj, sub(W0h.at, add(torso(W0, P)[Sx === "L" ? "sL" : "sR"], [0, 0, 0]))) : hang.at;
    const tg = add(shj, [sd * 0.55, -0.55, 0.8 * La]), fw = mix3(mix3(hang.at, from, fromW), tg, w), pole = add(shj, [sd * 0.9, -0.5, -0.2]);
    p.hands[Sx] = { at: fw, elbow: mix3(hang.elbow, pole, w), pose: "open" };
  }
  // Sol r2 #33: once the arms are down (tl + 0.75) the feet step together and the knees straighten into the stand: the catching foot steps up beside the landed one (lift, 0.7 s), the body eases to stand(t, { contra }) over the same 0.7 s;
  // from tl + 1.45 the pose IS the stand moved to where the feet are (selftest: within 0.02 hh)
  const tS = tl + 0.75, TS = 0.7;
  if (tau > tS) {
    const e = sstep((tau - tS) / TS), zr = land[2] - S0[Of].ball[2], zm = zr + S0[Cf].ball[2], u = clamp((tau - tS) / TS);
    const F = shiftZ(stand(t, { contra }, prop), zr), feet = p.feet, q = mixVal(p, F, e);
    q.feet = feet; q.feet[Cf] = { ball: [lerp(cb[0], xm, sstep(u)), 0.2 * sc * Math.sin(Math.PI * u) ** 2, lerp(cz, zm, sstep(u))], pitch: 25 * Math.sin(Math.PI * u) ** 2, planted: u >= 1, flat: true, yaw: 0 };
    q.roll = (p.roll ?? 0) * (1 - e);
    armsHang(q, P, [0, 0], [lerp(14, 8, e), lerp(14, 8, e)], "open");
    return e >= 1 ? F : fitRoot(P, q, 0.985);
  }
  return p;
}

// ================================================================ 12. recoil
// recoil(t, o): from stand: head and chest jerk back (pitch -12, nod -15) in 0.12 s, one foot (o.foot = "R") steps back 0.6 hh (lift, swing, plant), both wrists come up in front of the chest (pose "palm"),
// hold 0.4 s, settle over 0.6 s (the foot stays where it landed). o: { t0 = 0, foot = "R" }
const RECOIL_LIFT = 0.18;   // Sol r2 #29 (3 Dec): the back step lifts 0.18 hh at mid-swing (was 0.12, it read as a skim)
export function recoil(t, o = {}, prop = "adult") {
  const P = propOf(prop), t0 = o.t0 ?? 0, tau = t - t0, Fs = o.foot ?? "R", sc = P.hip / 3.6, p = stand(t, { contra: 1, blinks: o.blinks }, prop);
  if (tau <= 0) return p;
  const jerk = ease(tau / 0.12), settle = ease((tau - 0.52) / 0.6), amt = jerk * (1 - settle);
  p.pitch = -12 * clamp(tau / 0.12) * (1 - settle); p.head.nod = -15 * clamp(tau / 0.12) * (1 - settle); void amt;
  // Sol r1 #29: the back step LIFTS 0.12 hh at mid-swing (toe clear of the floor), lands 0.6 hh back toe first (pitch 10, the heel settles in 0.1 s), and is down at 0.33 s, before the hands peak (0.55 s)
  const sF = clamp((tau - 0.03) / 0.3), fb = p.feet[Fs].ball, back = ease(sF), land = sF >= 1, pit = land ? 10 * (1 - sstep((tau - 0.33) / 0.1)) : 25 * Math.sin(Math.PI * sF) + 10 * sF;
  p.feet[Fs] = { ball: [fb[0], RECOIL_LIFT * Math.sin(Math.PI * sF), fb[2] - 0.6 * back], pitch: pit, planted: sF <= 0 || land, flat: true, yaw: 0 };
  p.root = [lerp(p.root[0], 0, back), p.root[1], -0.3 * back]; p.roll = lerp(p.roll ?? 0, 0, back); p.side = lerp(p.side ?? 0, 0, back); fitRoot(P, p, 0.985);
  const Tt = torso(p, P), w = ease((tau - 0.05) / 0.5) * (1 - clamp((tau - 0.52) / 0.6));   // the hands come down at a constant speed (an ease would pop at k 150)
  for (const Sx of ["L", "R"]) {
    const sd = sdOf(Sx), shj = Sx === "L" ? Tt.sL : Tt.sR, hang = armFK(P, shj, sd, 0, 14), tg = add(Tt.chest, [sd * 0.8, -0.25, 0.7]);
    p.hands[Sx] = { at: mix3(hang.at, tg, w), elbow: mix3(hang.elbow, add(shj, [sd * 0.8, -0.8, -0.1]), w), pose: w > 0.5 ? "palm" : "open" };
  }
  return p;
}

// ================================================================ 13. fall
// fall(t, o): from stand (or from a stumble pose: o.from = a pose, or a function of t giving one) the body topples past recovery onto all fours and ENDS IN A STILL HOLD on all fours (the crawl start pose,
// all four contacts planted, breath only; Sol r1 #28), so blend() into crawl moves no planted contact. It goes on into the crawl only with o.then = "crawl" (o.crawl = the crawl's options, steps ...).
// o: { t0 = 0, dur = 2.0, from, then }. Times scale with q = dur / 2. Sol r1 #26 / #27 (3 Dec): no joint moves more than 0.6 hh per 1/12 s, so the topple takes 1.1 s q to the knees (the head travels about 6
// hh): the hips and the pitch move at a constant speed that eases off over the last 0.3 s (the knees ease down onto the floor, never snap), the knee poles stay forward (a mix of the default forward
// pole and the pole toward the crawl's knee spot, never flipped), the hips and the roll arrive together with the knees (1.1 q). The palms plant at 1.3 q; their wrists never go below PALM_Y
// and the hand turns flat as it comes down (dir), so no finger passes the floor; the impact is taken by the elbows bending as the shoulders sink 0.15 hh (1.3 q to the end). The right foot stays planted,
// the left foot shuffles back to the crawl stance (0.1-0.6 q).
const GRAV = 0.75;   // Sol r2 #34: the share of the topple that is u^2 (free fall)
export function fall(t, o = {}, prop = "adult") {
  const P = propOf(prop), t0 = o.t0 ?? 0, dur = o.dur ?? 2.0, q = dur / 2, tau = t - t0, from = o.from ?? ((tt) => stand(tt, { contra: 1 }, prop)), P0 = typeof from === "function" ? from(t0) : from;
  const c00 = crawl(0, { z0: 0 }, prop), z0 = P0.feet.R.ball[2] - c00.feet.R.ball[2], C = crawl(0, { z0 }, prop), tK = 1.1 * q, tP = 1.3 * q, breath = 0.5 - 0.5 * Math.cos(TAU * t / 3.4);
  if (tau >= dur) {
    if (o.then === "crawl") return crawl(tau - dur, { z0, ...(o.crawl ?? {}) }, prop);
    const h = JSON.parse(JSON.stringify(C)); h.breath = breath; h.breathAmp = 0.05; h.breathSh = 0.03; return h;
  }
  const sc = P.hip / 3.6, p = JSON.parse(JSON.stringify(C));
  // Sol r2 #34 (3 Dec): real gravity: the topple ACCELERATES (E = 0.25 u + 0.75 u^2: the speed at the knees is 1.75 x the average) and stops at the knees with an impact, no easing off
  const uK = clamp(tau / tK), E = (1 - GRAV) * uK + GRAV * uK * uK;
  // the sink: the pitch that lowers the shoulders 0.15 hh
  const sh0 = torso(C, P).sL[1]; let dp = 0; for (let a = 0; a < 25; a += 0.5) { dp = a; if (sh0 - torso({ ...C, pitch: C.pitch + a }, P).sL[1] >= 0.15) break; }
  p.root = mix3(P0.root, C.root, E);
  const pe = C.pitch, mid = 0.8 * pe;
  const imp = (x, up, down) => (x <= 0 ? 0 : x < up ? ease(x / up) : 1 - ease((x - up) / down));   // an impact: fast compression, slower settle (0 -> 1 -> 0)
  let dpK = 0; for (let a = 0; a < 25; a += 0.5) { dpK = a; if (sh0 - torso({ ...C, pitch: C.pitch + a }, P).sL[1] >= 0.12) break; }
  p.pitch = (tau < tK ? lerp(P0.pitch, mid, E) : tau < tP ? lerp(mid, pe, ease((tau - tK) / (tP - tK))) : pe) + dpK * imp(tau - tK, 0.08, 0.3) + dp * imp(tau - tP, 0.1, 0.5);   // the knees land (shoulders drop 0.12 hh, 0.38 s), then the hands land (0.15 hh, 0.6 s); both settle
  const eM = ease((tau - 0.3 * q) / (dur - 0.3 * q));
  for (const k of ["bend", "side", "twist"]) p[k] = lerp(P0[k] ?? 0, C[k] ?? 0, eM);
  p.roll = lerp(P0.roll ?? 0, C.roll ?? 0, E);   // the hips tilt with the root: done when the knees land
  p.head = { ...C.head, nod: lerp(P0.head.nod, C.head.nod, ease((tau - 0.1 * q) / (0.5 * q))) }; p.legPoles = {}; p.contacts = {}; p.breath = breath; p.breathAmp = 0.05; p.breathSh = 0.03;
  // feet: R stays; L steps back to the crawl stance
  const pit = (a) => lerp(a, TUCK, ease((tau - 0.1 * q) / (0.5 * q)));
  p.feet.R = { ...C.feet.R, pitch: pit(P0.feet.R.pitch ?? 0), planted: true };
  { const a = P0.feet.L.ball, b = C.feet.L.ball, sF = clamp((tau - 0.1 * q) / (0.5 * q)), moved = dist3(a, b) > 1e-6;
    p.feet.L = moved ? { ball: [lerp(a[0], b[0], ease(sF)), 0.15 * sc * Math.sin(Math.PI * sF), lerp(a[2], b[2], ease(sF))], pitch: pit(P0.feet.L.pitch ?? 0), planted: sF <= 0 || sF >= 1, flat: true, yaw: 0 } : { ...C.feet.L, pitch: pit(0), planted: true }; }
  // knees: the crawl's spots; they come down onto the floor (planted at tK). The pole: the default forward one, turning to the spot's direction as the knee comes down; always forward.
  for (const Sx of ["L", "R"]) { const K = C.contacts["knee" + Sx].p, sd = sdOf(Sx); p.contacts["knee" + Sx] = { p: K.slice(), planted: tau >= tK }; p.legPoles[Sx] = mix3([sd * 0.2, -0.4, 1], sub([K[0], KNEE_Y, K[2]], hipAt(P, p, Sx)), ease(tau / tK)); }
  // hands: from where they were to the crawl's palms, planted at tP. The wrist never below PALM_Y; the fingers turn flat on the way down (dir)
  const w = clamp((tau - 0.3 * q) / (tP - 0.3 * q)), Tt = torso(p, P), T0 = torso(P0, P), La = P.ua + P.fa;
  for (const Sx of ["L", "R"]) {
    const sd = sdOf(Sx), shj = Sx === "L" ? Tt.sL : Tt.sR, hang = armFK(P, shj, sd, 0, 14), h1 = C.hands[Sx], pl = tau >= tP, h0 = P0.hands[Sx], sh0p = Sx === "L" ? T0.sL : T0.sR;
    const a0 = h0 ? add(shj, sub(h0.at, sh0p)) : hang.at, e0 = h0?.elbow ? add(shj, sub(h0.elbow, sh0p)) : hang.elbow;   // the start hand and elbow ride WITH the shoulders (a hand left in the air stretches the arm as the body topples)
    const at = pl ? h1.at.slice() : mix3(a0, h1.at, ease(w)), el = mix3(e0, h1.elbow, ease(w)); at[1] = Math.max(at[1], PALM_Y + (pl ? 0 : 0.3 * (1 - ease((tau - (tP - 0.3)) / 0.3))));   // Sol r2 #27: in flight the wrist stays up to 0.3 hh higher, easing down to PALM_Y over the last 0.3 s (the palm is 0.54 hh wide on screen: at PALM_Y it dipped 0.21 hh under the floor line while turning), down to PALM_Y at the touch
    if (!pl) { const cp = capReach(shj, at, La); at[0] = cp[0]; at[1] = cp[1]; at[2] = cp[2]; }   // a hand in flight never past 0.97 of the arm (the shoulders run ahead of the blend)
    const ik = ik2(shj, at, P.ua, P.fa, el), fd = unit(sub(ik.end, ik.joint)), r = ease((w - 0.35) / 0.65);
    let dr = pl ? palmDir : r > 0 ? unit(mix3(fd, palmDir, r)) : null;
    if (dr && dr[1] * P.hand + at[1] < 0.02) { const d1 = (0.02 - at[1]) / P.hand, hz = Math.hypot(dr[0], dr[2]) || 1, sc2 = Math.sqrt(Math.max(0, 1 - d1 * d1)) / hz; dr = [dr[0] * sc2, d1, dr[2] * sc2]; }   // no fingertip under the floor
    p.hands[Sx] = { at, elbow: el, pose: w > 0.6 ? "palm" : "open", ...(dr ? { dir: dr } : {}) };
    p.contacts["hand" + Sx] = { p: C.contacts["hand" + Sx].p.slice(), planted: pl };
  }
  return p;
}

export const MOVES = { stand, walk, sitToStand, reach, lieInBed, turn, kneel, crawl, climbStairs, hagWalk, stumble, recoil, fall };

// ================================================================ HK moves (Lake Bodom, 3 Dec 2026): ride + pillion, helmetOff, lieSide, lieProne
// From DESIGN-PEOPLE-HK.md "KIT NEEDS" 1-4 and DESIGN-PEOPLE.md section 7 (M2, M5, M11). NEW moves (no harvest source); sheet shots `hk-*` in kit-moves.mjs, guards in
// tools/svg2d/kit-moves-hk-selftest.mjs. Every hand contact is computed: a hand's grip point (limbs.mjs: 120 of its 280 units from the wrist along the fingers) is put ON the
// prop's grip point (gripWrist); a prop the hands carry is reported in the pose (pose.helmet, pose.binoc) so the board hangs it from the hand with heldProp.
const GRIP_U = 120 / 280;
const mirX = (v, S) => (S === "L" ? v.slice() : [-v[0], v[1], v[2]]);
const rotXY = (v, a) => { const c = Math.cos(a * D2R), s = Math.sin(a * D2R); return [v[0] * c - v[1] * s, v[0] * s + v[1] * c, v[2]]; };
const slerpDir = (a, b, u) => { const A = unit(a), B = unit(b), w = Math.acos(clamp(dot(A, B), -1, 1)); if (w < 1e-6) return B; const s = Math.sin(w); return unit(add(mul(A, Math.sin((1 - u) * w) / s), mul(B, Math.sin(u * w) / s))); };
const valAt = (v, t, d = 0) => (typeof v === "function" ? v(t) : v ?? d);
// the wrist that puts a hand's grip point on G (figure space), the fingers along dir. With `at` (the figure's placement, no roll) the DRAWN grip lands exactly on G's
// projection (a hand is drawn flat on the screen, so a dir with a depth part would leave the drawn grip short of G); without it the grip is exact in figure space.
export function gripWrist(P, G, dir, at = null, Y = 0) {
  const g = GRIP_U * P.hand, d = unit(dir);
  if (!at || at.rot) return sub(G, mul(d, g));
  const gp = project(G, at, Y), o = project([0, 0, 0], at, Y), dp = project(d, at, Y), sx = dp[0] - o[0], sy = dp[1] - o[1], m = Math.hypot(sx, sy);
  if (m < 1e-6) return sub(G, mul(d, g));
  return unproject([gp[0] - sx / m * g * at.k, gp[1] - sy / m * g * at.k], at, Y, gp[2]);
}
// the grip point of a hand pose entry (figure space, exact without `at`)
export const gripOf = (P, h) => add(h.at, mul(unit(h.dir), GRIP_U * P.hand));

// ---------------------------------------------------------------- 15. ride + pillion (KIT NEEDS 1, M2; shot 7)
// The bike is a prop with named points (figure space of the riders, hh; L = +x, the R points are mirrored): seat (top of the seat under the rider's pelvis), peg (rider's
// left footpeg: the ball of the foot), bar (left bar end: the hold fist's bar centre), pillion (top of the pillion seat), pegP (pillion's left peg), wheel { r, front, rear } (z of
// the axles, for drawing). bikeFor(rider, pillion) is the PLACEHOLDER bike built to the two sets; a board passes its own bike object.
// Bumps: bump(t) in -1..1 moves the bike's sprung part (seat, pegs, bars) by amp (0.1 hh) x bump; the pelvis rides the seat with no lag (it sits on it), the chest follows
// lagBody frames late (2 at 30 fps: the spine gives), the head lagHead frames late (3). o.bumps: [times] builds bumpWave (each bump kicks up and rings down in ~0.4 s).
export const BUMP = { T: 0.32, tau: 0.22, norm: 0.714 };
export function bumpWave(times, t) { let s = 0; for (const ti of times ?? []) { const u = t - ti; if (u > 0) s += Math.sin(TAU * u / BUMP.T) * Math.exp(-u / BUMP.tau); } return clamp(s / BUMP.norm, -1, 1); }
const bumpFn = (o) => (typeof o.bump === "function" ? o.bump : (x) => bumpWave(o.bumps ?? [], x));
const seatUp = (P) => 0.45 * P.legW;   // the pelvis joint over the seat top: the thigh's underside rests on the seat
export function bikeFor(prop = "adult", pill = prop) {
  const P = propOf(prop), Q = propOf(pill), Lg = P.thigh + P.shin, Lq = Q.thigh + Q.shin, sy = 0.9 * P.hip, pz = -(0.5 * P.torsoDepth + 0.5 * Q.torsoDepth + 0.25);
  const arm = P.ua + P.fa;
  return {
    seat: [0, sy, 0], peg: [P.hw + 0.3, 0.32 * P.hip, 0.3 * Lg], bar: [P.sw + 0.35, sy + 0.42 * (P.shoulder - P.hip), 1.0 * arm],
    pillion: [0, sy + 0.12, pz], pegP: [Q.hw + 0.32, sy + 0.12 - 0.6 * Lq, pz + 0.3 * Lq],   // the pillion pegs fit HER legs
    wheel: { r: 0.36 * P.hip, front: 1.0 * arm + 0.75, rear: pz - 0.55 },
  };
}
// the bike's sprung points at a bump offset dy (hh)
export function bikeAt(bk, dy = 0) {
  const up = (v) => [v[0], v[1] + dy, v[2]];
  return { seat: up(bk.seat), pillion: up(bk.pillion), pegL: up(bk.peg), pegR: up(mirX(bk.peg, "R")), pegPL: up(bk.pegP), pegPR: up(mirX(bk.pegP, "R")), barL: up(bk.bar), barR: up(mirX(bk.bar, "R")), dy };
}
// shared by rider and pillion: seat offset now, chest and head lags
function rideBase(t, o, P, seatPt, pegPt) {
  const amp = o.amp ?? 0.1, fps = o.fps ?? 30, B = bumpFn(o), s = amp * B(t), sb = amp * B(t - (o.lagBody ?? 2) / fps), sh = amp * B(t - (o.lagHead ?? 3) / fps);
  const p = basePose(P);
  p.root = [seatPt[0], seatPt[1] + s + seatUp(P), seatPt[2]];
  p.feet = { L: { ball: add(pegPt, [0, s, 0]), pitch: 0, planted: true, yaw: 0 }, R: { ball: add(mirX(pegPt, "R"), [0, s, 0]), pitch: 0, planted: true, yaw: 0 } };
  p.legPoles = { L: [0.5, 0.15, 1], R: [-0.5, 0.15, 1] };   // the knees point forward and a little out (round the tank)
  p.breath = 1; p.breathAmp = (sb - s) + 0.02 * (0.5 - 0.5 * Math.cos(TAU * t / 3.4)); p.breathSh = p.breathAmp;   // the chest = the seat's move lagBody frames late (+ a small breath)
  p.head.dy = Math.max(0, sh - sb); p.head.nod = -60 * (sh - sb);   // the head one more frame late: up on the rebound, a small nod (deg per hh) as the chest drops (the neck never shortens: HK necks are at headcheck's limit)
  p.blink = blinkAt(t, o.blinks); p.ride = { dy: s };
  return p;
}
const bendLen = (P, deg) => Math.sqrt(P.ua * P.ua + P.fa * P.fa + 2 * P.ua * P.fa * Math.cos(deg * D2R));   // shoulder-to-wrist for an elbow bent `deg` off straight
// the torso pitch at which the rider's arms reach the bar ends with the elbows bent `elbow` deg (solved at rest, no bump)
function ridePitch(P, bk, elbow) {
  const p = basePose(P); p.root = [bk.seat[0], bk.seat[1] + seatUp(P), bk.seat[2]];
  const f = (pt) => { const sh = torso({ ...p, pitch: pt }, P).sR, bar = mirX(bk.bar, "R"); return dist3(sh, gripWrist(P, bar, sub(bar, sh))) - bendLen(P, elbow); };
  let lo = -15, hi = 60; if (f(lo) < 0) return lo; if (f(hi) > 0) return hi;
  for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (f(m) > 0) lo = m; else hi = m; }
  return (lo + hi) / 2;
}
// ride(t, o, prop): o = { bike (default bikeFor(prop)), bump (fn t -> -1..1) | bumps [times], amp = 0.1, fps = 30, lagBody = 2, lagHead = 3, elbow = 25, lean = 0 (extra pitch),
// look = 0 (head yaw), at (the figure's placement: the drawn fists land exactly on the bar ends), blinks }. Seated astride, feet planted on the pegs (they move with the bike),
// hands `hold` the bar ends (holds "bike.barL" / "bike.barR"), torso pitch solved so the elbows bend `elbow` deg at rest. pose.ride.dy = the bike's offset now (draw the bike with bikeAt).
export function ride(t, o = {}, prop = "adult") {
  const P = propOf(prop), bk = o.bike ?? bikeFor(prop), at = o.at ?? null, Y = (at?.yaw ?? 0), p = rideBase(t, o, P, bk.seat, bk.peg), s = p.ride.dy;
  p.pitch = ridePitch(P, bk, o.elbow ?? 25) + (o.lean ?? 0);
  p.head = { ...p.head, yaw: o.look ?? 0, nod: p.head.nod - 0.7 * p.pitch };
  // a bump that pulls the bars away from the lagging chest: the torso leans toward them (never a stretched arm: 0.985 of its length at most)
  const farOut = (pp) => Math.max(...["L", "R"].map((S) => { const T_ = torso(pp, P), sh = S === "L" ? T_.sL : T_.sR, bar = add(mirX(bk.bar, S), [0, s, 0]); return dist3(sh, gripWrist(P, bar, sub(bar, sh))) / (P.ua + P.fa); }));
  for (let i = 0; i < 40 && farOut(p) > 0.985; i++) p.pitch += 0.25;
  const T = torso(p, P);
  for (const S of ["L", "R"]) {
    const sd = sdOf(S), sh = S === "L" ? T.sL : T.sR, bar = add(mirX(bk.bar, S), [0, s, 0]), dir = unit(sub(bar, sh));
    p.hands[S] = { at: gripWrist(P, bar, dir, at, Y), elbow: add(sh, [sd * 0.9, -0.9, 0.2]), pose: "hold", dir, holds: `bike.bar${S}`, ...(at ? { bar: { d: 0.12 * at.k } } : {}) };
  }
  return p;
}
// the point on the rider's jacket where the pillion's hand S grips (his waist SIDE, just outside the outline), and the fingers' direction (forward along his flank, a little in)
export function waistGrip(rider, riderProp, S) {
  const R = propOf(riderProp), T = torso(rider, R), sd = sdOf(S);
  return { G: add(T.waist, mv(T.Rl, [sd * (0.95 * R.hw + 0.08), -0.12, -0.05])), dir: unit(mv(T.Rl, [-sd * 0.3, -0.2, 1])) };
}
// pillion(t, o, prop): o = ride's options + { rider (the rider's pose at t; default ride(t, o)), riderProp = "adult", far = "L" (the rider's shoulder her head goes beside: the one
// away from the camera; L for yaw 0..180), at }. Astride on the pillion seat, feet on the pillion pegs, each hand `grip`s the rider's jacket at his waist SIDE (holds
// "<riderOwner>.jacketL/R": o.riderOwner = "rider"), the forearms along his flanks (never across his trunk). Torso pitch / side lean solved so her head sits beside his far shoulder.
export function pillion(t, o = {}, prop = "woman") {
  const P = propOf(prop), rp = o.riderProp ?? "adult", Rp = propOf(rp), bk = o.bike ?? bikeFor(rp, prop), at = o.at ?? null, Y = (at?.yaw ?? 0);
  const rider = o.rider ?? ride(t, { ...o, at: null }, rp), p = rideBase(t, o, P, bk.pillion, bk.pegP), far = o.far ?? "L", sdF = sdOf(far), K = P.headK ?? 1;
  // her head's target (at rest, no bump): behind his far shoulder (x half way out to it), a quarter head above it; side lean at most 12 deg
  const r0 = o.rider0 ?? ride(0, { ...o, bump: () => 0, at: null }, rp), Tr0 = torso(r0, Rp), shF = far === "L" ? Tr0.sL : Tr0.sR;
  const tgt = [0.55 * shF[0], shF[1] + 0.25 * K, shF[2] - 0.6 * K];
  const q = { ...p, breath: 0 }, headAt = (pt, sdv) => torso({ ...q, pitch: pt, side: sdv }, P).head;
  let a = 15, b = 0;
  for (let i = 0; i < 12; i++) {   // Newton on (pitch, side) for the head's x and z
    const h = headAt(a, b), ha = headAt(a + 0.5, b), hb = headAt(a, b + 0.5), J11 = (ha[0] - h[0]) / 0.5, J12 = (hb[0] - h[0]) / 0.5, J21 = (ha[2] - h[2]) / 0.5, J22 = (hb[2] - h[2]) / 0.5;
    const ex = tgt[0] - h[0], ez = tgt[2] - h[2], det = J11 * J22 - J12 * J21; if (Math.abs(det) < 1e-9) break;
    a = clamp(a + (J22 * ex - J12 * ez) / det, -5, 40); b = clamp(b + (-J21 * ex + J11 * ez) / det, -12, 12);
  }
  p.pitch = a; p.side = b; p.head = { ...p.head, yaw: sdF * (o.headYaw ?? 25), tilt: -0.5 * b, nod: p.head.nod - 0.6 * a };
  const T = torso(p, P), who = o.riderOwner ?? "rider";
  for (const S of ["L", "R"]) {
    const sd = sdOf(S), sh = S === "L" ? T.sL : T.sR, wg = waistGrip(rider, rp, S), dir = wg.dir, up = mv(torso(rider, Rp).Rl, [0, 1, 0]);
    let G = wg.G; for (let i = 0; i < 16 && dist3(sh, gripWrist(P, G, dir)) > 0.95 * (P.ua + P.fa); i++) G = add(G, mul(up, 0.05));   // short arms (HK sets): the grip moves up his flank, never past 0.8 hh
    p.hands[S] = { at: gripWrist(P, G, dir, at, Y), elbow: add(sh, [sd * 1.3, -0.5, -0.4]), pose: "grip", dir, holds: `${who}.jacket${S}`, grip: G };
  }
  return p;
}

// ---------------------------------------------------------------- 16. helmetOff (KIT NEEDS 2, M5; shot 8)
// helmetOff(t, o, prop): o = { t0 = 0, dur (all three phases in dur s, split 0.8 : 0.5 : 1.4), reach = 0.8 (hands up to the rim), lift = 0.5, lower = 1.4 (to the hip; the free hand comes down in the same time), rise (hh the helmet lifts; default clears the head top by 0.15 head),
// duck = 5 (deg the head nods down while it comes off), keep = "R" (the hand that carries it), contra, blinks, at }. On `stand` (feet planted, breath). The helmet is reported in
// pose.helmet = { c (rim centre), U (dome axis), X (rim axis, keeper -> other hand), r (rim half width), h (dome height), worn, held: ["L", "R"] | [keep] | [], grips: { L, R } (the
// hands' grip points on the shell, figure space) }: the board draws it from these and hangs it from the keeper's hand with heldProp. Both hands grip the rim sides (fingers up the
// shell) at t0 + reach, lift it straight up over `lift` s, then the other hand lets go and the keeper rolls it outward and down to the hip (fingers down, the helmet hanging from
// the rim), always in at least one hand.
export const HELMET = { r: 0.47, h: 0.6, rim: -0.06, shell: 0.05 };   // x headK: rim half width, dome height over the rim, rim height under the head centre, shell thickness at the grips
export function helmetOff(t, o = {}, prop = "adult") {
  // o.dur (Bodom shot 8a, 3 Dec): the whole move (reach + lift + lower) in dur s, the three phases in the default proportions 0.8 : 0.5 : 1.4 (an explicit reach / lift / lower wins)
  const P = propOf(prop), K = P.headK ?? 1, t0 = o.t0 ?? 0, fd = o.dur != null ? o.dur / 2.7 : 1, dR = o.reach ?? 0.8 * fd, dL = o.lift ?? 0.5 * fd, dW = o.lower ?? 1.4 * fd, keep = o.keep ?? "R", oth = other(keep), sdK = sdOf(keep);
  const at = o.at ?? null, Y = at?.yaw ?? 0, tg = t0 + dR, tl = tg + dL;
  const so = { contra: o.contra ?? 1, blinks: o.blinks };
  const p = stand(t, so, prop), r = HELMET.r * K, h = HELMET.h * K, g = (HELMET.r + HELMET.shell) * K;
  // the helmet as worn (on the head of the pose at time tt)
  const worn = (pp) => { const T = torso(pp, P); return { c: add(T.head, mv(T.Rh, [0, HELMET.rim * K, 0.02 * K])), U: mv(T.Rh, [0, 1, 0]), X: mv(T.Rh, [-sdK, 0, 0]) }; };
  const Wg = worn(stand(tg, so, prop));   // where the hands find it
  const up = [0, 1, 0], Xk = [-sdK, 0, 0];
  const grips = (c, X) => ({ [keep]: sub(c, mul(X, g)), [oth]: add(c, mul(X, g)) });
  // the rise: the rim clears the head top by 0.15 head (o.rise), but never more than the arms reach (0.96 of the arm, fingers up: a big HK head is as tall as the arm is long)
  const rise = o.rise ?? (() => { const T = torso(stand(tg, so, prop), P), want = (0.5 - HELMET.rim + 0.15) * K; let m = want;
    for (const S of ["L", "R"]) { const sh = S === "L" ? T.sL : T.sR, G0 = grips(Wg.c, Xk)[S], dx = G0[0] - sh[0], dz = G0[2] - 0.05 * K - sh[2], q = (0.96 * (P.ua + P.fa)) ** 2 - dx * dx - dz * dz;
      m = Math.min(m, sh[1] + Math.sqrt(Math.max(0, q)) + GRIP_U * P.hand - G0[1]); }
    return m; })();
  const hangArm = (S, swing = 0, bend = 14, out = 4) => armFK(P, (S === "L" ? torso(p, P).sL : torso(p, P).sR), sdOf(S), swing, bend, out);
  let H, held, phase;
  if (t < tg) { H = worn(p); held = []; phase = "reach"; }
  else if (t < tl) {   // the lift: up (and 0.05 head back), the axes turn upright
    const u = ease((t - tg) / dL);
    H = { c: add(Wg.c, [0, rise * u, -0.05 * K * u]), U: slerpDir(Wg.U, up, u), X: slerpDir(Wg.X, Xk, u) }; held = ["L", "R"]; phase = "lift";
    p.head.nod += (o.duck ?? 5) * Math.sin(Math.PI * clamp((t - tg) / dL));
  } else {   // the keeper rolls it outward (rotation about the forward axis) and lowers it to the hip
    const v = ease((t - tl) / dW), th = 180 * ease((t - tl) / (0.85 * dW)), a = -sdK * th;
    const top = add(Wg.c, [0, rise, -0.05 * K]), Gtop = sub(top, mul(Xk, g));
    const hipArm = hangArm(keep, 6, 22, 14), Ghip = add(hipArm.at, [0, -GRIP_U * P.hand, 0]);
    const G = add(mix3(Gtop, Ghip, v), [sdK * (0.3 + 0.7 * K) * Math.sin(Math.PI * v), 0, 0.3 * Math.sin(Math.PI * v)]);   // out round the head (a head width) and the shoulder, never across the face
    const U = rotXY(up, a), X = rotXY(Xk, a), shK = keep === "L" ? torso(p, P).sL : torso(p, P).sR, Gc = add(capReach(shK, sub(G, mul(U, GRIP_U * P.hand)), P.ua + P.fa, 0.96), mul(U, GRIP_U * P.hand));   // a short arm (hkBoy) takes the curve tighter
    H = { c: add(Gc, mul(X, g)), U, X }; held = [keep]; phase = t < tl + dW ? "lower" : "carry";
  }
  const gp = grips(H.c, H.X);
  // hands
  for (const S of ["L", "R"]) {
    const sd = sdOf(S), T = torso(p, P), sh = S === "L" ? T.sL : T.sR, hang = hangArm(S, 0, 14, 4), poleUp = add(sh, [sd * 1.1, -0.3, 0.5]);
    if (phase === "reach") {   // hands rise from hanging to the rim sides (out and forward on the way); open, they close only on arrival
      const e = ease((t - t0) / dR), Gw = grips(worn(p).c, worn(p).X)[S], U0 = worn(p).U, W = gripWrist(P, Gw, U0, at, Y);
      const wr = add(mix3(hang.at, W, e), [sd * 0.15 * Math.sin(Math.PI * e), 0, 0.45 * Math.sin(Math.PI * e)]);
      const hd = unit(sub(hang.at, hang.elbow)), mid = [sd, 0.2, 0.4];   // the fingers turn from along the hanging forearm, through out-and-forward, to up the shell
      p.hands[S] = { at: wr, elbow: mix3(hang.elbow, poleUp, e), pose: e > 0.85 ? "grip" : "open", dir: e < 0.5 ? slerpDir(hd, mid, e * 2) : slerpDir(mid, U0, e * 2 - 1), reach: e > 0 && e < 0.85 ? "helmet" : undefined };
    } else if (held.includes(S)) {   // on the shell: fingers along the helmet's dome axis
      const dir = H.U, W = gripWrist(P, gp[S], dir, at, Y), lowerW = ease((t - tl) / dW);
      const pole = phase === "lift" ? poleUp : mix3(poleUp, add(sh, [sd * 0.5, -1, -0.6]), lowerW);
      p.hands[S] = { at: W, elbow: pole, pose: "grip", dir, holds: "helmet" };
    } else {   // the other hand lets go at the top and comes down outside the head to hang
      // the fingers open as it lets go (v 0.04, was 0.15: at dur 1.2 the hand was already moving 65 px per 1/12 s at the swap, handcheck HAND_SNAP)
      const v = ease((t - tl) / dW), Wtop = gripWrist(P, sub(add(add(Wg.c, [0, rise, -0.05 * K]), mul(Xk, g)), [0, 0, 0]), up, at, Y);
      const wr = add(mix3(Wtop, hang.at, v), [sd * 0.45 * Math.sin(Math.PI * v), 0, 0.2 * Math.sin(Math.PI * v)]), hd = unit(sub(hang.at, hang.elbow));
      p.hands[S] = { at: wr, elbow: mix3(poleUp, hang.elbow, v), pose: v < 0.04 ? "grip" : "open", dir: v < 0.5 ? slerpDir(up, [sd, 0, 0.2], v * 2) : slerpDir([sd, 0, 0.2], hd, v * 2 - 1) };
    }
  }
  p.helmet = { c: H.c, U: H.U, X: H.X, r, h, worn: phase === "reach", held, grips: { L: held.includes("L") ? gp.L : null, R: held.includes("R") ? gp.R : null }, phase };
  return p;
}

// ---------------------------------------------------------------- 17. lieSide (KIT NEEDS 3; shots 3, 21)
// lieSide(t, o, prop): on the right side, rolled o.front (30) deg onto the front, knees bent o.knee (40) (hips flexed o.hip 45; the top leg further forward), both legs lying ON the
// ground, the right arm under the head (the forearm on the ground under the cheek, the head resting on it), the left arm forward, the open hand flat on the ground before the chest.
// The board: at.rot = -90, at.yaw = 0 (pose.yaw = -front rolls him): the ground is then a screen line under the body. pose.ground = { d (figure-space down), G (the plane: p.d = G) };
// the torso leans sideways (side, solved) so the bottom hip and the bottom shoulder both touch it; contacts ON it are logged (hipR, shoulderR, kneeR, kneeL, ankleR, ankleL, handL).
// Breath: the chest rolls o.breathDeg (8) deg about the spine (the top ribs rise ~0.06 hh, period 3.4 s; the head turns back by the same, so the face stays still). Fingers: o.curl
// 0..1 (number or fn t) or o.twitches [times] (each: curl over 0.12 s, hold 0.06, open over 0.12 s); curl >= 0.5 draws the hand `grip` (limbs.mjs has no partial curl), and the
// forearm slides o.slide (0.15 hh) toward the body with the curl so the twitch reads at phone size.
export const twitchCurl = (times, t) => (times ?? []).reduce((m, ti) => { const u = t - ti; return Math.max(m, u < 0 || u > 0.3 ? 0 : u < 0.12 ? ease(u / 0.12) : u < 0.18 ? 1 : 1 - ease((u - 0.18) / 0.12)); }, 0);
export function lieSide(t, o = {}, prop = "adult") {
  const P = propOf(prop), K = P.headK ?? 1, F = o.front ?? 30, hipA = o.hip ?? 45, kneeA = o.knee ?? 40;
  const curl = clamp(o.curl != null ? valAt(o.curl, t) : twitchCurl(o.twitches, t)), tw = (o.breathDeg ?? 8) * (0.5 - 0.5 * Math.cos(TAU * t / 3.4));
  const d = [-Math.cos(F * D2R), 0, Math.sin(F * D2R)];   // the ground direction in figure space (at.yaw 0, rot -90, pose.yaw -F)
  const p = basePose(P); p.root = [0, P.hip, 0]; p.yaw = -F; p.bend = o.curlBack ?? 10; p.legPoles = {};
  const supS = (pp) => dot(torso(pp, P).sR, d) + 0.6 * P.armW, supH = dot(hipAt(P, p, "R"), d) + 0.5 * P.legW;
  // the side lean that puts the bottom shoulder on the same plane as the bottom hip
  { let lo = -25, hi = 25; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (supS({ ...p, side: m }) > supH) lo = m; else hi = m; } p.side = (lo + hi) / 2; }
  const G = supH, onG = (q, off = 0) => add(q, mul(d, G - off - dot(q, d)));
  // a limb segment from A, length L, along v turned toward / away from the ground so its end lies `off` above the plane (it lies on the ground)
  const onPlane = (A, v, L, off) => { const vp = unit(sub(v, mul(d, dot(v, d)))), sb = clamp((G - off - dot(A, d)) / L, -1, 1); return add(A, mul(add(mul(vp, Math.sqrt(1 - sb * sb)), mul(d, sb)), L)); };
  for (const [S, a, kn] of [["R", hipA, kneeA], ["L", hipA + 16, kneeA + 4]]) {
    const hip = hipAt(P, p, S), Kn = onPlane(hip, [0, -Math.cos(a * D2R), Math.sin(a * D2R)], P.thigh, 0.42 * P.legW), b = (a - kn) * D2R;
    const A = onPlane(Kn, [0, -Math.cos(b), Math.sin(b)], P.shin * 0.999, 0.3 * P.legW), off = footFrame({ ball: [0, 0, 0], pitch: 35, planted: false, flat: true }, P).ankle;
    p.feet[S] = { ball: sub(A, off), pitch: 35, planted: false, flat: true, yaw: 0 }; p.legPoles[S] = sub(Kn, hip);
  }
  armsHang(p, P);
  // the right arm: the forearm on the ground under the cheek, the elbow overhead
  const T0 = torso(p, P), Hc = T0.head, fwd = unit(sub([0, 0, 1], mul(d, dot([0, 0, 1], d))));
  const Wr = onG(add(Hc, [0, -0.1 * K, 0.3 * K]), 0.5 * P.armW), poleR = onG(add(T0.sR, [0, 1.6, -0.2]), 0.5 * P.armW);
  p.hands.R = { at: capReach(T0.sR, Wr, P.ua + P.fa), elbow: poleR, pose: "open" };   // the hand goes on along the forearm, under the chin
  // the head rests on that forearm: tilt solved so its side touches the arm's top
  const armTop = G - P.armW, headSide = (tl) => dot(torso({ ...p, head: { ...p.head, tilt: tl, nod: 0 } }, P).head, d) + 0.4 * K;
  let lo = -45, hi = 30; if ((headSide(lo) - armTop) * (headSide(hi) - armTop) > 0) lo = hi = (Math.abs(headSide(lo) - armTop) < Math.abs(headSide(hi) - armTop) ? lo : hi);
  else for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if ((headSide(m) - armTop) * (headSide(lo) - armTop) > 0) lo = m; else hi = m; }
  p.head = { yaw: -tw, tilt: (lo + hi) / 2, nod: 0 };
  // the left arm forward, the open hand flat on the ground in front of the chest; the twitch slides it back toward the body
  // the fingers point forward and up the body (toward the head): flat on the ground, and never straight at the camera (a hand pointing into the view is drawn at no angle)
  const hd = unit(add(fwd, [0, 0.9, 0])), Q = onG(add(T0.chest, [0, -0.25, 0.62 * (P.ua + P.fa)]), 0), slide = (o.slide ?? 0.15) * curl;
  const Wl = add(add(Q, mul(hd, -0.35 * P.hand - slide)), mul(d, -0.1));
  p.hands.L = { at: capReach(T0.sL, Wl, P.ua + P.fa), elbow: add(add(T0.sL, mul(d, 1.6)), [0, -0.6, 0.2]), pose: curl >= 0.5 ? "grip" : "open", dir: hd };
  p.twist = tw; p.breath = 0; p.blink = blinkAt(t, o.blinks);
  const { J } = solve({ ...p, twist: 0 }, P);
  p.contacts = { hipR: { p: onG(J.hipR), planted: true }, shoulderR: { p: onG(T0.sR), planted: tw < 0.01 } };   // the bottom shoulder leaves the ground a hair as the chest rolls
  for (const nm of ["kneeR", "kneeL", "ankleR", "ankleL"]) p.contacts[nm] = { p: onG(J[nm]), planted: true };
  p.contacts.handL = { p: onG(add(Wl, mul(hd, 0.35 * P.hand))), planted: curl < 0.02 };
  p.ground = { d, G };
  return p;
}

// ---------------------------------------------------------------- 18. lieProne (KIT NEEDS 4, M11; shots 32, 34)
// lieProne(t, o, prop): on the stomach (figure space: lying along +z, the ground y 0; no at.rot), chest low, up on both elbows (planted contacts elbowL / elbowR, the joint ELBOW_Y
// over them), the elbows forward of the shoulders, the forearms up, both hands `grip` binoculars held to the eyes. o = { binoc: 0..1 (number or fn t; 0 at the eyes, 1 lowered 0.14 H)
// | lowerAt (s: eased 0 -> 1 over 0.5 s), push: 0..1 (number, fn t | pushAt: eased over 0.4 s; the shoulders rise 0.03 H, the elbows stay), armUp = 0.42 (rest shoulder height
// over the elbow, x upper arm), look (head yaw), at, blinks, noBinoc (true: the hands rest palm down on the ground) }. Each forearm turns about its planted elbow, so the binoculars'
// grips sit on a sphere of radius (forearm + grip) about it: the head's nod is solved so the eyes are where the grips are (a big HK head sits low and nods down; see MOVES.md).
// pose.binoc = { grips: { L, R }, c, F (forward axis), X (R -> L), w, len, r, drop } for the board (heldProp from the R hand).
const ELBOW_Y = 0.12, BINOC = { w: 0.22, len: 0.55, r: 0.12 };
export const BINOC_DROP = 0.55, PUSH_SLIDE = 0.05;   // BINOC_DROP: lowered share of the grips' height over the ground clearance; PUSH_SLIDE: hh the pelvis slides forward at push 1   // x H / 7: half the barrel spacing, length, barrel radius
export function lieProne(t, o = {}, prop = "adult") {
  const P = propOf(prop), K = P.headK ?? 1, sc = P.H / 7.0, g = GRIP_U * P.hand, bw = BINOC.w * sc, fg = P.fa + g, pit = o.pitch ?? 80;
  const lowerU = o.binoc != null ? clamp(valAt(o.binoc, t)) : o.lowerAt != null ? ease((t - o.lowerAt) / 0.5) : 0;
  const pushU = o.push != null ? clamp(valAt(o.push, t)) : o.pushAt != null ? ease((t - o.pushAt) / 0.4) : 0;
  const p = basePose(P), R0 = 0.42 * P.torsoDepth;
  p.root = [0, R0, 0]; p.blink = blinkAt(t, o.blinks); p.lying = true;   // lying: the head may lift to NOD_LYING (-75, skeleton.mjs)
  // legs straight back along the ground, toes tucked (planted), knees toward the ground
  const fp = 80, off = footFrame({ ball: [0, 0, 0], pitch: fp, planted: true }, P).ankle, Lr = 0.975 * (P.thigh + P.shin);
  for (const S of ["L", "R"]) {
    const hip = hipAt(P, p, S), bx = sdOf(S) * (P.hw + 0.05), dy = hip[1] - off[1], dx = hip[0] - bx - off[0];
    p.feet[S] = { ball: [bx, 0, hip[2] + PUSH_SLIDE - Math.sqrt(Math.max(0, Lr * Lr - dy * dy - dx * dx)) - off[2]], pitch: fp, planted: true, yaw: 0 };   // + PUSH_SLIDE: the legs reach 0.975 with the pelvis slid forward by a full push
  }
  p.legPoles = { L: [0, -1, -0.15], R: [0, -1, -0.15] };
  const base = (pt, bd, nod) => ({ ...p, pitch: pt, bend: bd, breath: 0, head: { yaw: 0, tilt: 0, nod } });
  // the binoculars at the eyes of a pose: eyepieces on the face front, barrels pointing forward (a little down)
  const gripsAt = (pp) => { const T = torso(pp, P), e = add(T.head, mv(T.Rh, [0, 0, 0.4 * K])), X = unit(mv(T.Rh, [1, 0, 0])), Fb = unit([0, -0.15, 1]), c = add(e, mul(Fb, (0.1 + 0.5 * BINOC.len) * sc));
    const dn = [0, -0.05 * sc, 0]; return { L: add(add(c, mul(X, bw)), dn), R: add(add(c, mul(X, -bw)), dn), c, F: Fb, X }; };
  // rest (push 0, binoc 0): the head as upright as the neck allows (nod -40), the bend solved so ONE elbow spot E (on the ground, x = ex) is an upper arm from the shoulder
  // (ahead of it) and (forearm + grip) from the binoculars' grip at the eyes (behind it): the two spheres meet on the ground
  let NOD = o.nod ?? -40; const ex = 0.5 * (0.9 * P.sw + bw), Ez = (pt, bd) => { const pp = base(pt, bd, NOD), S = torso(pp, P).sR, G = gripsAt(pp).R;
    const qa = P.ua * P.ua - (S[0] + ex) ** 2 - (S[1] - ELBOW_Y) ** 2, qb = fg * fg - (G[0] + ex) ** 2 - (G[1] - ELBOW_Y) ** 2;
    return qa < 0 || qb < 0 ? null : { f: S[2] + Math.sqrt(qa) - (G[2] - Math.sqrt(qb)), z: S[2] + Math.sqrt(qa), S }; };
  const solveBend = () => { let lo = -40 - P.hunch, hi = 40 - P.hunch, bd0 = -P.hunch;
    const f = (bd) => Ez(pit, bd)?.f ?? NaN, grid = []; for (let bd = lo; bd <= hi; bd += 2) grid.push([bd, f(bd)]);
    let br = null; for (let i = 1; i < grid.length; i++) if (Number.isFinite(grid[i - 1][1]) && Number.isFinite(grid[i][1]) && grid[i - 1][1] * grid[i][1] <= 0) { br = [grid[i - 1][0], grid[i][0]]; break; }
    if (br) { [lo, hi] = br; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (f(m) * f(lo) > 0) lo = m; else hi = m; } bd0 = (lo + hi) / 2; }
    else { let best = null; for (const [bd, v] of grid) if (Number.isFinite(v) && (best == null || Math.abs(v) < Math.abs(best[1]))) best = [bd, v]; bd0 = best ? best[0] : -P.hunch; }
    return bd0; };
  // Bodom 3 Dec (director): the face looks along the binoculars (their axis is 8.5 deg under level): the nod is solved with the bend (two rounds), capped at NOD_LYING (-75)
  // and never under -40; o.nod fixes it. (Before: nod -40 and a flat HK body looked 30-45 deg down through the binoculars.)
  const gazeOf = (bd) => { const R = torso(base(pit, bd, NOD), P).Rh; return Math.atan2(R[1][2], R[2][2]) / D2R; }, AIM = Math.atan2(-0.15, 1) / D2R;
  let bend0 = solveBend();
  if (o.nod == null) for (let i = 0; i < 2; i++) { NOD = clamp(NOD + (gazeOf(bend0) - AIM), NOD_LYING, -40); bend0 = solveBend(); }
  const ez0 = Ez(pit, bend0), S0 = ez0?.S ?? torso(base(pit, bend0, NOD), P).sR, ER = [-ex, ELBOW_Y, ez0 ? ez0.z : S0[2] + 0.5 * P.ua];
  const E = { R: ER, L: [ex, ER[1], ER[2]] };
  // push: the chest, neck and head rise 0.03 H x push (the breath channel lifts the chest point; breathSh 0 keeps the shoulder joints where they are, one upper arm from the
  // planted elbows). A fixed-length spine on a pelvis that stays on the ground cannot carry the shoulder JOINTS up 0.03 H with planted elbows (they would have to come ~0.3 hh
  // forward too): MOVES.md, deviations.
  // Bodom 3 Dec (director: the pelvis may slide <= 0.05 hh): the pelvis slides forward PUSH_SLIDE x push and the torso pitches up by the angle that keeps each shoulder one
  // upper arm from its planted elbow, so the shoulder JOINTS rise too (0.03-0.06 hh); the breath channel adds the rest, the chest still rises 0.03 H in all. The binoculars stay where the forearms hold them (the eyes rise off them, as with the breath lift before).
  const b = bend0, lift = 0.03 * P.H * pushU, dzOf = (d) => { const S = torso(base(pit + d, b, NOD), P).sR, dx = S[0] - ER[0], dy = S[1] - ER[1]; return ER[2] - Math.sqrt(Math.max(0, P.ua * P.ua - dx * dx - dy * dy)) - S[2]; };
  let da = 0;
  if (pushU > 0) { let lo = -8, hi = 0; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (dzOf(m) > PUSH_SLIDE * pushU) lo = m; else hi = m; } da = (lo + hi) / 2; }
  const slide = pushU > 0 ? dzOf(da) : 0, a = pit + da, chestUp = torso(base(a, b, NOD), P).chest[1] - torso(base(pit, b, NOD), P).chest[1];
  const nod = NOD;
  p.root = [0, R0, slide]; p.pitch = a; p.bend = b; p.head = { yaw: o.look ?? 0, tilt: 0, nod };
  p.breathAmp = 1; p.breathSh = 0; p.breath = Math.max(0, lift - chestUp) + 0.03 * (0.5 - 0.5 * Math.cos(TAU * t / 3.4));   // chest up by the push (pitch + breath channel) + a 0.03 hh breath
  // the grips: at the eyes, lowered 0.14 H x binoc (never under the barrels' radius over the ground: a big HK head's eyes are only ~0.14 H up, the binoculars then rest on the
  // ground); each grip lands on its elbow's sphere along the line to the wanted point
  // Bodom 3 Dec (director): the drop is BINOC_DROP of the grips' height over CLEAR (the barrels' radius + 0.15 hh x H / 7 over the ground): it scales with the eye height and the
  // binoculars never touch the ground (before: 0.14 H, so on the low HK eyes they rested on it)
  const want = gripsAt({ ...p, breath: 0, pitch: pit, root: [0, R0, 0] }), floorY = 1.15 * BINOC.r * sc + 0.15 * sc, gr = {};
  for (const S of ["L", "R"]) {   // the forearm turns down in its own vertical plane until the grip is `drop` lower (its x part kept, y set, z the rest: forward)
    const u0 = unit(sub(want[S], E[S])), y1 = want[S][1] - BINOC_DROP * lowerU * Math.max(0, want[S][1] - floorY), uy = clamp((y1 - E[S][1]) / fg, -1, 1), uz = Math.sqrt(Math.max(0, 1 - u0[0] * u0[0] - uy * uy));
    gr[S] = lowerU > 0 ? add(E[S], mul([u0[0], uy, uz], fg)) : add(E[S], mul(u0, fg));
  }
  const drop = want.R[1] - gr.R[1];
  const u0 = unit(sub(want.R, E.R)), u1 = unit(sub(gr.R, E.R)), tilt = Math.atan2(u1[1], u1[2]) - Math.atan2(u0[1], u0[2]);
  // both hands point the SAME way (the forearms' direction without its inward part): a hand is drawn flat on the screen, so two hands with one direction foreshorten alike and the
  // rigid binoculars, hung from the R hand, meet the L hand's drawn grip in any view. Each wrist is one forearm from its elbow, the grip a hand's grip beyond it.
  const dS = unit([0, u1[1], u1[2]]);
  for (const S of ["L", "R"]) { const w = add(E[S], mul(unit(sub(sub(gr[S], mul(dS, g)), E[S])), P.fa)); gr[S] = add(w, mul(dS, g)); }
  for (const S of ["L", "R"]) {
    const dir = dS;
    p.hands[S] = o.noBinoc ? { at: add(E[S], [0, PALM_Y - ELBOW_Y, 0.97 * P.fa]), elbow: E[S], pose: "palm", dir: [0, 0, 1] } : { at: sub(gr[S], mul(dir, g)), elbow: E[S], pose: "grip", dir, holds: "binoc" };
  }
  p.contacts = { elbowL: { p: [E.L[0], 0, E.L[2]], planted: true }, elbowR: { p: [E.R[0], 0, E.R[2]], planted: true } };
  p.binoc = { grips: { L: gr.L, R: gr.R }, c: mul(add(gr.L, gr.R), 0.5), F: unit(mv(Rx(-tilt / D2R), want.F)), X: unit(sub(gr.L, gr.R)), w: bw, len: BINOC.len * sc, r: BINOC.r * sc, drop, eyeGap: lowerU > 0 ? null : dist3(want.R, gr.R) };
  return p;
}
Object.assign(MOVES, { ride, pillion, helmetOff, lieSide, lieProne });
