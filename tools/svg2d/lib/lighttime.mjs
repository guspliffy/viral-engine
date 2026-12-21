// Light timeline (4 Dec 2026, base step 2a, shared by folklore + crime; no look in here). Every light source in a video is on or
// off over TIME, once, in one table, and every pool, beam, window glow and lit face reads its level from it. Before, each shot
// set its own light, so a lamp blown out in one shot was lit again in the next, and fixes had to be found by eye.
//   const L = lightTimeline({
//     lamp:   { on: [[0, 41.2], [55, 70]], fade: 0.3, flicker: { hz: 7, amt: 0.12 } },   // on in those windows, fading in / out
//     moon:   { level: 0.6 },                                                            // always on at 0.6
//     hearth: { keys: [[0, 1], [30, 1], [32, 0.25]] },                                   // keyframes (time, level), eased between
//   });
//   L.level("lamp", t) -> 0..1      L.on("lamp", t) -> level > 0.02      L.at(t) -> { lamp, moon, hearth }
//   L.pool("lamp", t, 0.8) -> an opacity for a light pool drawn at 0.8 when the lamp is fully on
//   L.cues() -> [{ t, name, to: "on" | "off" }] every switch, for the cut-state table and the sound cues
// Deterministic: flicker is a sum of sines of t (no Math.random), so any frame renders the same in any order.
const clamp = (u, a = 0, b = 1) => Math.min(b, Math.max(a, u));
const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };

function oneSource(s) {
  const fade = s.fade ?? 0.25, base = s.level ?? 1;
  let f;
  if (s.keys) {
    const K = [...s.keys].sort((a, b) => a[0] - b[0]);
    f = (t) => {
      if (t <= K[0][0]) return K[0][1];
      for (let i = 1; i < K.length; i++) if (t <= K[i][0]) { const [t0, v0] = K[i - 1], [t1, v1] = K[i]; return v0 + (v1 - v0) * ease((t - t0) / ((t1 - t0) || 1)); }
      return K[K.length - 1][1];
    };
  } else if (s.on) {
    f = (t) => {
      let v = 0;
      for (const [a, b] of s.on) v = Math.max(v, fade > 0 ? Math.min(ease((t - a) / fade + 1), ease((b - t) / fade)) : (t >= a && t < b ? 1 : 0));
      return v * base;
    };
  } else f = () => base;
  const fl = s.flicker;
  if (!fl) return f;
  const hz = fl.hz ?? 6, amt = fl.amt ?? 0.1;
  return (t) => { const v = f(t); if (v <= 0) return 0; const w = 0.5 * Math.sin(2 * Math.PI * hz * t) + 0.3 * Math.sin(2 * Math.PI * hz * 1.7 * t + 1.3) + 0.2 * Math.sin(2 * Math.PI * hz * 3.1 * t + 2.1); return clamp(v * (1 - amt * (0.5 + 0.5 * w))); };
}

export function lightTimeline(spec = {}) {
  const S = Object.fromEntries(Object.entries(spec).map(([k, s]) => [k, oneSource(s)]));
  const level = (name, t) => { const f = S[name]; if (!f) throw new Error(`lightTimeline: no source "${name}" (have: ${Object.keys(S).join(", ")})`); return clamp(f(t)); };
  const cues = () => {
    const out = [];
    for (const [name, s] of Object.entries(spec)) {
      if (s.on) for (const [a, b] of s.on) { out.push({ t: a, name, to: "on" }); if (Number.isFinite(b)) out.push({ t: b, name, to: "off" }); }
      if (s.keys) { const K = [...s.keys].sort((a, b) => a[0] - b[0]); for (let i = 1; i < K.length; i++) if ((K[i - 1][1] > 0.02) !== (K[i][1] > 0.02)) out.push({ t: K[i][0], name, to: K[i][1] > 0.02 ? "on" : "off" }); }
    }
    return out.sort((a, b) => a.t - b.t);
  };
  return {
    names: Object.keys(S), level, on: (name, t) => level(name, t) > 0.02,
    at: (t) => Object.fromEntries(Object.keys(S).map((k) => [k, level(k, t)])),
    pool: (name, t, full = 1) => +(full * level(name, t)).toFixed(4),
    cues,
  };
}
