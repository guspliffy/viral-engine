// Ready-made moments for every traced folklore actor (Resi, Mama, Papa, any `look` villager): a beat is one call, not
// per-shot pose code (Jonny 9 Dec 2026: a video is assembly, 3-4 h from story lock). Deterministic: pure functions of t.
//   const m = [walk(papaMod, { t0: 0, x0: 200, x1: 700, H }), reach({ t0: 2.4, t1: 4 }), scream({ t0: 4.2 })];
//   const s = play(t, ...m);  drawPapa({ view: s.view ?? "tq", x: s.x ?? 700, y, H, pose: s.pose, flip: s.flip });
// A moment is (t) => { view?, pose?, x?, flip? } | null (null = not active). play() merges in order: bone angles add,
// other pose keys (ground, mouth, under, view) and view / x / flip: the last active moment wins.
// Bones (rig.mjs BONES): + = counter-clockwise with y up, so for a figure facing screen-right (flip 1) + on an arm
// swings it forward and + on the torso or head leans it back.
export const ease = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));
// 0 before t0, eases in over a, holds, eases out over b to 0 at t1 (t1 Infinity = hold to the end of the shot)
export const env = (t, t0, t1 = Infinity, a = 0.3, b = 0.3) => Math.min(ease((t - t0) / a), t1 === Infinity ? 1 : ease((t1 - t) / b));

// walk from x0 to x1 at the character's own stride (mod = the character module: { walkPose, WALK }), so feet never
// slide: duration = distance / (WALK.cycle H) cycles of `cycle` s. Before t0 it stands at x0, after the end at x1 ("tq").
// Returns the moment; moment.end = the time it arrives.
export function walk(mod, { t0 = 0, x0, x1, H, cycle = 1.1, stand = "tq" }) {
  const dist = Math.abs(x1 - x0), cycles = dist / (mod.WALK.cycle * H), end = t0 + cycles * cycle, flip = x1 >= x0 ? 1 : -1;
  const m = (t) => {
    if (t < t0) return { view: stand, x: x0, flip };
    if (t >= end) return { view: stand, x: x1, flip };
    const u = (t - t0) / (end - t0);
    return { view: "walk", x: x0 + (x1 - x0) * u, flip, pose: mod.walkPose((u * cycles) % 1) };
  };
  return Object.assign(m, { end });
}
// reach toward something in front (a latch, a cradle, the water): arm forward to chest height, the body leans in, the
// head follows (amount <= 1: past it the traced sleeve stretches)
export function reach({ t0, t1 = Infinity, side = "N", amount = 1, lean = 1 }) {
  return (t) => { const k = env(t, t0, t1, 0.45, 0.4) * amount; if (k <= 0) return null;
    return { pose: { ["arm" + side]: 66 * k, ["fore" + side]: 12 * k, ["hand" + side]: -10 * k, torso: -6 * k * lean, head: -5 * k } }; };
}
// turn on the spot through the turnaround drawings, one drawing each `hold` s (drawn turns, not a rotated figure):
// order front - tq - profile - back; from/to any two of them
const AROUND = ["front", "tq", "profile", "back"];
export function turn({ t0, from = "profile", to = "front", hold = 0.12 }) {
  const a = AROUND.indexOf(from), b = AROUND.indexOf(to), dir = b >= a ? 1 : -1, steps = Math.abs(b - a);
  return (t) => { if (t < t0) return null; const i = Math.min(steps, Math.floor((t - t0) / hold)); return { view: AROUND[a + dir * i] }; };
}
// scream / recoil: jolt back a step, head and chest thrown back, arms flung a little back, mouth wide, a fast small
// shake while it holds. Arms stay inside the angles the traced sleeves bend cleanly (hands-to-face needs a sheet panel).
export function scream({ t0, t1 = Infinity, amount = 1, shake = 1 }) {
  return (t) => { const k = env(t, t0, t1, 0.12, 0.35) * amount; if (k <= 0) return null;
    const s = shake * k * Math.sin((t - t0) * 2 * Math.PI * 9);
    return { pose: { torso: 7 * k + 1.2 * s, head: 9 * k - 1.5 * s, neck: 3 * k, armN: -16 * k, foreN: 22 * k, armF: -12 * k, foreF: 18 * k,
      thighN: -6 * k, shinN: 8 * k, at: [-0.14 * k, 0], mouth: k, blink: 0, ground: true } }; };
}
// sit: knees bend and the body leans over the feet for `d` s, then the sheet's own sitting drawing takes over (`key`:
// Resi, Mama and Calum "sit", Papa "kneel"; key null = no drawing, it holds the crouch); stand: the reverse when t1 is given
export function sit({ t0, d = 0.45, t1 = Infinity, key = "sit" }) {
  const bend = (u) => ({ thighN: 24 * u, thighF: 24 * u, shinN: -46 * u, shinF: -46 * u, footN: 22 * u, footF: 22 * u, torso: -9 * u, ground: true });
  return (t) => {
    if (t < t0 || t >= t1 + d) return null;
    if (t < t0 + d) return { pose: bend(ease((t - t0) / d)) };
    if (t < t1) return key ? { view: key, pose: {} } : { pose: bend(1) };
    return { pose: bend(1 - ease((t - t1) / d)) };
  };
}
// merge the active moments at t
export function play(t, ...moments) {
  const out = { pose: {} };
  for (const m of moments) {
    const r = m(t); if (!r) continue;
    for (const [n, v] of Object.entries(r.pose ?? {})) out.pose[n] = typeof v === "number" && typeof out.pose[n] === "number" && !/^(mouth|blink)$/.test(n) ? out.pose[n] + v : v;
    for (const k of ["view", "x", "flip"]) if (r[k] !== undefined) out[k] = r[k];
  }
  return out;
}
