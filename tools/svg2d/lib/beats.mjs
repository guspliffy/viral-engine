// Camera beats (base step 2, 4 Dec 2026; shared by folklore + crime, no look in here). A SCENE is one built set seen through a
// camera that keeps moving and re-framing inside it: a new framing every <= 2.5 s costs one line, not one new build.
// A track is a list of keys; each key is the camera state REACHED at its time, eased from the key before it:
//   const cam = beats([
//     { at: 0,   cam: { C: [0, 1.5, 6], T: [0, 1.2, 0], f3: 1000 } },   // the first key gives every field
//     { at: 2.2, cam: { f3: 1300 } },                                    // only what changes: a slow zoom in
//     { at: 2.2, cut: true, cam: { C: [1, 1.4, 3] } },                   // a cut inside the scene (same time, new framing)
//     { at: 4.6, cam: { C: [1.4, 1.6, 3.2] }, ease: "out" },             // move
//   ]);
//   cam(t) -> the state at t (a plain object: the same fields the keys carry)
//   cam.framings(t0, t1) -> [{ at, kind: "cut" | "move" | "hold", dur }]  cam.longestHold(t0, t1) -> seconds without a cut or a move
// Arrays interpolate element-wise, numbers linearly; anything else switches at the key. ease: "inout" (default) | "in" | "out" | "lin".
// key.arc = [x, y, z]: the position field `C` swings around that point (an orbit) instead of moving on the straight chord.
// Deterministic: a pure function of t.
const clamp = (u) => Math.min(1, Math.max(0, u));
export const EASE = {
  lin: (u) => clamp(u),
  inout: (u) => { u = clamp(u); return u * u * (3 - 2 * u); },
  in: (u) => { u = clamp(u); return u * u; },
  out: (u) => { u = clamp(u); return 1 - (1 - u) * (1 - u); },
};
const mixv = (a, b, u) => (Array.isArray(a) && Array.isArray(b) ? a.map((v, i) => mixv(v, b[i], u)) : typeof a === "number" && typeof b === "number" ? a + (b - a) * u : u < 1 ? a : b);
function arcMix(a, b, c, u) {   // position a -> b swinging around centre c (yaw + height + radius interpolated)
  const ra = Math.hypot(a[0] - c[0], a[2] - c[2]), rb = Math.hypot(b[0] - c[0], b[2] - c[2]);
  let ya = Math.atan2(a[0] - c[0], a[2] - c[2]), yb = Math.atan2(b[0] - c[0], b[2] - c[2]);
  if (yb - ya > Math.PI) yb -= 2 * Math.PI; else if (ya - yb > Math.PI) yb += 2 * Math.PI;
  const y = ya + (yb - ya) * u, r = ra + (rb - ra) * u;
  return [c[0] + Math.sin(y) * r, a[1] + (b[1] - a[1]) * u, c[2] + Math.cos(y) * r];
}

export function beats(keys, o = {}) {
  if (!keys.length || !keys[0].cam) throw new Error("beats: the first key needs a full cam");
  const K = [...keys].map((k, i) => ({ ...k, i })).sort((a, b) => a.at - b.at || a.i - b.i);
  // resolve every key to a full state (fields not given carry over)
  let st = { ...K[0].cam };
  const S = K.map((k) => (st = { ...st, ...(k.cam || {}) }));
  const ease = (k) => EASE[k.ease || o.ease || "inout"];
  const at = (t) => {
    if (t <= K[0].at) return { ...S[0] };
    for (let i = 1; i < K.length; i++) {
      const k = K[i];
      if (t < k.at || (t === k.at && !k.cut)) {
        if (k.cut || t < K[i - 1].at) return { ...S[i - 1] };
        const u = ease(k)((t - K[i - 1].at) / ((k.at - K[i - 1].at) || 1)), a = S[i - 1], b = S[i], out = {};
        for (const f of new Set([...Object.keys(a), ...Object.keys(b)])) out[f] = f === "C" && k.arc ? arcMix(a.C, b.C, k.arc, u) : mixv(a[f], b[f], u);
        return out;
      }
    }
    return { ...S[S.length - 1] };
  };
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  at.keys = K;
  at.framings = (t0 = K[0].at, t1 = K[K.length - 1].at) => {
    const out = [];
    for (let i = 0; i < K.length; i++) {
      const k = K[i], prev = i ? S[i - 1] : null;
      if (k.at < t0 || k.at > t1) continue;
      const kind = i === 0 ? "start" : k.cut ? "cut" : same(prev, S[i]) ? "hold" : "move";
      out.push({ at: k.at, kind, dur: i ? +(k.at - K[i - 1].at).toFixed(3) : 0 });
    }
    return out;
  };
  // the longest stretch in [t0, t1] with neither a cut nor a camera move
  at.longestHold = (t0 = K[0].at, t1 = K[K.length - 1].at) => {
    let last = t0, worst = 0;
    for (let i = 1; i < K.length; i++) {
      const k = K[i], moving = !k.cut && !same(S[i - 1], S[i]);
      if (k.at <= t0) continue;
      if (moving) { worst = Math.max(worst, Math.max(t0, K[i - 1].at) - last); last = Math.min(t1, k.at); }
      else if (k.cut) { worst = Math.max(worst, Math.min(t1, k.at) - last); last = Math.min(t1, k.at); }
      if (k.at >= t1) break;
    }
    return +Math.max(worst, t1 - last).toFixed(3);
  };
  return at;
}
