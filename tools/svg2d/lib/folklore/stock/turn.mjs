// Folklore stock: the turn through 3/4 (base v2, T3, 11 Dec 2026). Kuchisake S07 snapped from the back view to profile in one frame: the
// stock draw switches view looks at fixed yaw bands, so a yaw jump skips the 3/4 drawing. turnTo walks the yaw through every band.
//   import { turnTo, yawSnap, yawsOf } from "./turn.mjs";
//   const A = actor(person, { dir: 1 });
//   const clip = turnTo(A, A.rest(0), 90, { via: "front" });   // a clip { name, dur, at(t) -> { pose, Y, x } } like the actions.mjs clips
//   const { pose, yaw, x } = play(t, clip);                      // play() wraps Y into yaw; drawStock(person, pose, { x, y, k, yaw, on })
// turnTo(A, fromState, toYaw, o)
//   A          the actor (only A.rest(0) is used, when fromState is missing)
//   fromState  { pose, Y, x } (Y total yaw in deg, +90 faces screen right, 0 front, 180 back; x in head heights) or A.rest(0). The pose is
//              kept (hands, expr, cloth, head nod/tilt, head.yaw offset): only the yaw, the feet and the head lead change.
//   toYaw      deg, any value (wrapped). The clip ends in the same pose at Y = from + delta (continuous, not wrapped: play() wraps).
//   o.via      undefined = the shortest way round (a tie of exactly 180 turns to the screen right, +); "front" = the way that passes
//              yaw 0 (front view), "back" = the other way round (passes 180, the back view)
//   o.dur      s the BODY takes (default max(0.35, 0.3 * |delta| / 90)); the clip is `lead` longer (the head starts first)
//   o.lead     s the head is ahead of the body (default 0.1 = 3 frames at 30 fps)
//   o.first    "L" | "R" the foot that steps first (default: the foot on the turning side, L for a turn to +yaw, R to -yaw)
//   o.win      step windows of the two feet { L: [a, b], R: [a, b] } in body-turn progress 0..1 (default bridge's: first [0.02, 0.38], second [0.62, 0.98])
// Rules: the head's yaw (Y + pose.head.yaw, which the kit adds to the body yaw) reaches every in-between `lead` s before the body does; both
// run on a constant-speed profile with 0.08 s ramps (at most ~11.5 deg per frame at 30 fps for 90..180 deg in the default time, so no
// 15 deg band of the draw is skipped); the feet step with the turn through bridge() (progress = the body's turn): a turn > 40 deg is two steps,
// the turning-side foot first; a foot is re-expressed in the turned body's frame so it stays where bridge put it in the world.
// yawSnap(yaws, cuts, max = 15): the frames i where the drawn yaw jumps more than `max` deg from frame i - 1 with no cut. yaws = number per frame
// (the person's drawn yaw: body Y, or the head's Y + head.yaw from yawsOf), cuts = frame indexes (or a Set) where a cut starts (default none).
// yawsOf(state): { body, head } drawn yaw of a state { pose, Y } (deg, wrapped to -180..180).
import { Ry, mv } from "../../kit/skeleton.mjs";
import { bridge } from "./actions.mjs";

const wrap = (y) => y - 360 * Math.ceil((y - 180) / 360);   // (-180, 180]; both +-180 give 180
const clone = (o) => JSON.parse(JSON.stringify(o));
const toW = (Y, x, p) => { const q = mv(Ry(Y), p); return [q[0] + x, q[1], q[2]]; };
const toL = (Y, x, w) => mv(Ry(-Y), [w[0] - x, w[1], w[2]]);

// 0..1 progress of a constant-speed turn with parabolic ramps r s long at both ends, total T s
function prof(s, T, r) {
  if (s <= 0) return 0;
  if (s >= T) return 1;
  r = Math.min(r, T / 4);
  const v = 1 / (T - r), a = v / r;
  return s < r ? 0.5 * a * s * s : s <= T - r ? 0.5 * v * r + v * (s - r) : 1 - 0.5 * a * (T - s) * (T - s);
}

// the state s re-expressed at body yaw Y2: the feet and the pelvis keep their world spots, their yaw in the world, the head its relative offset
function reYaw(s, Y2) {
  const q = clone(s.pose), dY = s.Y - Y2;
  for (const S of ["L", "R"]) { const f = s.pose.feet[S]; q.feet[S] = { ...f, ball: toL(Y2, s.x, toW(s.Y, s.x, f.ball)), yaw: (f.yaw ?? 0) + dY }; }
  q.root = toL(Y2, s.x, toW(s.Y, s.x, s.pose.root));
  q.legPoles = undefined;
  return { pose: q, Y: Y2, x: s.x };
}

export function turnTo(A, fromState, toYaw, o = {}) {
  const f0 = fromState ?? A.rest(0), py = f0.pose.yaw ?? 0;
  const S0 = py ? { ...f0, Y: f0.Y + py, pose: { ...clone(f0.pose), yaw: 0 } } : f0;
  const Fw = wrap(S0.Y), Tw = wrap(toYaw), d0 = Tw - Fw;
  const delta = o.via === "front" ? d0 : o.via === "back" ? (d0 > 0 ? d0 - 360 : d0 + 360) : wrap(d0);
  const T = o.dur ?? Math.max(0.35, 0.3 * Math.abs(delta) / 90), lead = o.lead ?? 0.1, dur = T + lead, ramp = 0.08;
  const Y1 = S0.Y + delta, E = { ...S0, Y: Y1, pose: clone(S0.pose) };
  const first = o.first ?? (delta >= 0 ? "L" : "R"), h0 = S0.pose.head?.yaw ?? 0;
  const b = { name: "turnTo", dur };
  b.at = (t) => {
    const pb = prof(t - lead, T, ramp), ph = prof(t, T, ramp);   // the head runs the body's profile `lead` s earlier
    if (Math.abs(delta) < 0.5) return { pose: clone(S0.pose), Y: S0.Y, x: S0.x };
    const br = bridge(S0, E, pb, { first, win: o.win }), Yb = S0.Y + delta * pb;
    const r = reYaw(br, Yb);
    r.pose.head = { ...(r.pose.head ?? {}), yaw: h0 + delta * (ph - pb) };
    return r;
  };
  return b;
}

export const yawsOf = (s) => {
  const pose = s.pose ?? {}, Y = s.Y + (pose.yaw ?? 0) + (pose.twist ?? 0);
  return { body: wrap(s.Y + (pose.yaw ?? 0)), head: wrap(Y + Math.max(-80, Math.min(80, pose.head?.yaw ?? 0))) };
};

export function yawSnap(yaws, cuts = [], max = 15) {
  const cut = cuts instanceof Set ? cuts : new Set(cuts), out = [];
  for (let i = 1; i < yaws.length; i++) if (!cut.has(i) && Math.abs(wrap(yaws[i] - yaws[i - 1])) > max + 1e-9) out.push(i);
  return out;
}
