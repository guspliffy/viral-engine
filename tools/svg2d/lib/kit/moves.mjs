// Character kit: the moves (SPEC.md). Every move is move(t, o, prop) -> pose: t in seconds from its own start, a FULL pose back (skeleton.mjs).
// layer(base, over, w) overrides only the fields `over` has; blend(A, B, u) moves from one move to the next without sliding a planted foot.
// Sources are named per move in MOVES.md. Feet and hands are targets; the skeleton solves the limbs with bones that never stretch.
import { propOf, PROPS, torso, footFrame, solve, project, unproject, ik2, add, sub, mul, mix3, len, dist3, unit, Ry, mv, lerp, clamp, smooth, D2R, REACH } from "./skeleton.mjs";
import { gripTarget } from "../contacts.mjs";

const TAU = Math.PI * 2;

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
  run:   { T: 0.56, step: 0.62, ahead: 0.18, stance: 0.15, heelUp: 0.07, settle: 0.05, land: 6, push: 30, bob: 0.033, bobPh: 0.075, lean: 13, clear: 0.13, liftPow: 0.6, arm: [28, -35], elbow: 90, armLean: 0, armRoot: 0.45, armIn: [30, 76], hand: "grip", width: 0, lat: 0, yaw: 0, chin: 0 },
  quiet: { T: 0.80, step: 0.23, stance: 0.52, heelUp: 0.06, settle: 0.10, land: 10, push: 15, bob: 0.02, bobPh: 0.04, lean: 5, clear: 0.048, arm: [8, -8], elbow: 12, width: 0, lat: 0, yaw: 0, chin: 0 },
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
  const X = (x) => dir * v * (Fr(x, tl, rin) - (fin ? Fr(x, tn, rout) : 0)), sp = clamp(sstep((t - tl) / rin) * (fin ? 1 - sstep((t - tn) / rout) : 1));
  const bo = 0.11 * L, ahead = G.ahead != null ? dir * G.ahead * L : dir * step / 2 + bo;   // ball ahead of the pelvis at contact
  const P = (j) => j <= 0 ? X(0) + ahead - (j < 0 ? dir * step : 0) : (j === n && o.gap != null ? P(j - 1) + dir * o.gap * L : X(j * half) + ahead);
  const rest = fin ? (P(n) + P(n - 1)) / 2 - bo : 0, sw0 = 0.03 * L, soft = (x) => { const a = dir * x, r = dir * rest; return dir * (a < r - sw0 ? a : r - sw0 * Math.exp(-(a - r + sw0) / sw0)); };   // Sol r2: the pelvis eases INTO its rest over the ankles, never past it and back
  const Xt = fin && t > tn ? lerp(soft(X(t)), rest, sstep((t - tn) / 0.45)) : fin ? soft(X(t)) : X(t);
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
  const th = (q) => (q * (G.arm[0] - G.arm[1]) / 2 + (G.arm[0] + G.arm[1]) / 2) * sp, cy = Math.cos(TAU * t / G.T);
  return { x: Xt, sp, bob: G.bob * L / 2 * Math.cos(TAU * (t - G.bobPh) / half) * sp, lat: G.lat * L / 2 * Math.cos(TAU * (t / G.T - 0.3)) * sp, yaw: G.yaw * Math.sin(TAU * t / G.T) * sp,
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
    const a = footFrame(pose.feet[S], P).ankle, hx = pose.root[0] + sd * P.hw, dx = hx - a[0], dz = pose.root[2] - a[2], r = cap * (P.thigh + P.shin);
    const q = r * r - dx * dx - dz * dz; if (q > 0) y = Math.min(y, a[1] + Math.sqrt(q));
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
export function stand(t, o = {}, prop = "adult") {
  const P = propOf(prop), c = o.contra ?? 1, p = basePose(P), free = c > 0 ? "R" : "L", fx = p.feet[free].ball[0];
  p.feet[free] = planted(fx * 0.9, bz0(P) + 0.1);   // the free foot a little forward and in: its knee bends
  p.root = [c * 0.08, standY(P), 0]; p.side = c * 2;
  p.breath = 0.5 - 0.5 * Math.cos(TAU * t / 3.4); p.blink = blinkAt(t, o.blinks);
  fitRoot(P, p);
  return armsHang(p, P, [0, 0], [8, 8]);
}

// ================================================================ 2. walk (gaitAt ported above)
// o: gait (run | quiet | shut | back), steps, gap, tune, from (start z). L = the set's hip height. Gait forward = +z. A finite walk ends with both feet planted.
export function walk(t, o = {}, prop = "adult") {
  const P = propOf(prop), name = o.gait ?? "quiet", L = P.hip, g = gaitAt(name, t, L, { steps: o.steps, gap: o.gap, tune: o.tune }), G = g.G, z0 = o.from ?? 0;
  const gx = G.width > 0 ? G.width * L / 2 : gapX(P), p = basePose(P);
  const foot = (f, sx) => ({ ball: [sx, f.lift, z0 + f.x], pitch: f.pitch, planted: f.planted, yaw: 0 });
  p.feet = { R: foot(g.feet[0], -gx), L: foot(g.feet[1], gx) };
  p.root = [g.lat, standY(P) + g.bob, z0 + g.x];
  p.pitch = g.lean; p.side = g.lat / L * 30; p.twist = g.yaw; p.head.nod = g.chin;
  fitRoot(P, p, 0.975);
  p.breath = 0.5 - 0.5 * Math.cos(TAU * t / 3.4); p.blink = blinkAt(t, o.blinks);
  return armsHang(p, P, [g.arm[1], g.arm[0]], [G.elbow, G.elbow], G.hand ?? "open");   // the arm opposite the leading foot swings forward
}

// ================================================================ 3. sit to stand
// o: seat (seat height, default the set's knee height: the thighs lie flat), t0, dur = 1.8, dir = "up" | "down", feetZ (ball z, default the seated hip's z + 0.55 hip: the shins stand about vertical). Feet planted the whole time.
export function sitToStand(t, o = {}, prop = "adult") {
  const P = propOf(prop), seat = o.seat ?? P.knee, t0 = o.t0 ?? 0, dur = o.dur ?? 1.8, up = (o.dir ?? "up") === "up", u = ease((t - t0) / dur), v = up ? u : 1 - u;
  const p = basePose(P), gx = gapX(P), F = P.foot, sit = [0, seat + 0.05, -0.35 * P.hip];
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
  // arms: hands to the knees from 0.2 to 0.6 (push), then hang
  const w = ease((v - 0.2) / 0.2) * (1 - ease((v - 0.5) / 0.2)), Tt = torso(p, P), S = solve(p, P).J;
  for (const [s, sd, sh] of [["L", 1, Tt.sL], ["R", -1, Tt.sR]]) {
    const hang = armFK(P, sh, sd, 0, 14), kn = add(S["knee" + s], [0, 0.35, -0.1]), kd = sub(kn, sh), kl = len(kd), knee = kl > 0.97 * (P.ua + P.fa) ? add(sh, mul(kd, 0.97 * (P.ua + P.fa) / kl)) : kn, pole = add(sh, [sd * 0.6, -0.5, -0.5]);
    p.hands[s] = { at: mix3(hang.at, knee, w), elbow: mix3(hang.elbow, pole, w), pose: "open" };
  }
  return p;
}

// ================================================================ 4. reach
// o: hand "R", target [x, y, z] (wrist, figure space) | grip { px: [x, y], at } (a prop's grip point on screen, `at` = the figure's placement),
// t0, dur = 0.6, back = null (when to return), lean = 20, pose = "grip", prop (id), hold (true: the hand holds the prop from the start),
// release (time the hand opens), base (a pose to put the reach on; default stand), contra.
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
  const at = mix3(hang.at, Tg, e), can = dist3(sh, Tg) <= REACH * (P.ua + P.fa), near = can && dist3(at, Tg) < 0.12 * P.hand && e > 0.5, held = (o.hold || near) && !(o.release != null && t >= o.release);
  p.hands[S] = { at, elbow: mix3(hang.elbow, pole, e), pose: held ? gp : "open", holds: held ? o.prop : undefined, reach: !held && e > 0 ? o.prop : undefined };
  if (o.grip && angT != null) p.hands[S].ang = lerp(180, 180 + wrap(angT - 180), e);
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
// head rolled o.roll (30 deg) and sunk into the pillow; o.peek 0..1 lifts the chest (bend 25) and head (nod -20), eased over 0.5 s from o.peekAt.
export function lieInBed(t, o = {}, prop = "adult") {
  const P = propOf(prop), p = basePose(P), pk = (o.peek ?? 0) * ease((t - (o.peekAt ?? 0)) / 0.5);
  p.root = [0, standY(P) - 0.02, 0]; p.feet = { L: planted(gapX(P) * 0.6, bz0(P) + 0.12), R: planted(-gapX(P) * 0.6, bz0(P) + 0.12) };
  p.legPole = [1, 0, 0.1];   // lying: the knees fall a little outward (sideways in a side view), so they do not tent the quilt
  fitRoot(P, p, 0.975);
  p.head = { yaw: o.roll ?? 30, tilt: 0, nod: -5 + -15 * pk }; p.bend = 25 * pk; p.breath = 0.5 - 0.5 * Math.cos(TAU * t / 3.4); p.blink = blinkAt(t, o.blinks);
  armsHang(p, P, [-8, -8], [14, 14]);   // the upper arm a little back into the quilt, so the forearm lies flat
  for (const s of ["L", "R"]) p.hands[s].pose = "palm";
  return p;
}

// ================================================================ 6. turn
// o: { from, to (yaw deg), t0, dur = 0.5 }. The head leads (0.12 s early), the chest follows, the hips come last (Mary Sol r2 FIX 6: shoulders against hips).
// Over 60 deg: two small steps in place (each foot lifts 0.06 hh and lands at the new stance); under 60 the feet pivot on their balls.
// pose.yaw is the hips' ABSOLUTE yaw: set at.yaw = 0. Planted feet are held still in the world by counter-turning them in figure space.
export function turn(t, o = {}, prop = "adult") {
  const P = propOf(prop), p = basePose(P), from = o.from ?? 0, to = o.to ?? 90, t0 = o.t0 ?? 0, dur = o.dur ?? 0.5, tot = to - from;
  const at = (delay) => from + tot * ease((t - t0 - delay) / dur), headA = at(-0.12), chestA = at(0), hipA = at(0.08);
  p.yaw = hipA; p.twist = chestA - hipA; p.head.yaw = headA - chestA;
  const g = gapX(P), base = { L: [g, 0, bz0(P)], R: [-g, 0, bz0(P)] }, two = Math.abs(tot) >= 60, step = { L: [0.2, 0.5], R: [0.5, 0.8] };
  for (const S of ["L", "R"]) {
    const w0 = mv(Ry(from), base[S]), w1 = mv(Ry(to), base[S]), tau = (t - t0) / dur;
    let wp = w0, wy = hipA, lift = 0, pl = true;
    if (two) {
      const s = clamp((tau - step[S][0]) / (step[S][1] - step[S][0])), es = ease(s);
      wp = mix3(w0, w1, es); wy = lerp(from, to, es); lift = 0.06 * Math.sin(Math.PI * s); pl = !(s > 0 && s < 1);
    }
    p.feet[S] = { ball: add(mv(Ry(-hipA), wp), [0, lift, 0]), pitch: 0, planted: pl, yaw: wy - hipA };
  }
  p.breath = 0.5 - 0.5 * Math.cos(TAU * t / 3.4);
  fitRoot(P, p);
  return armsHang(p, P, [0, 0], [14, 14]);
}

export const MOVES = { stand, walk, sitToStand, reach, lieInBed, turn };
