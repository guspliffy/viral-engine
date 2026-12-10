// legend-rawhead-talk.mjs — word-driven mouths for Rawhead's on-screen dialogue (board time, 1x).
// Jonny on Kishi (10 Dec): "sometimes mouths arent moving while people talk". Every on-screen spoken line drives the
// speaker's mouth from its real take's word times (vo/Lxx.words.json), never a static talk value.
// Use: expr: { state: "talk", talk: talkAt("L07", t) }  or  const s = speaking(t); if (s?.who === "G") ...
// Rawhead's L16 mouth is in the creature lib (L16_TIMES). Narrator lines (N) move no mouth.
// Deterministic: no random, no clock.

const W = {
  L07: { at: 23.5, who: "G", w: [[0, 0.33], [1.078, 1.6], [1.6, 2.191], [2.191, 2.435]] },
  L08: { at: 26.28, who: "T", w: [[0, 0.087], [0.087, 0.33], [0.33, 0.591], [0.591, 0.8], [0.8, 1.026]] },
  L10: { at: 31.09, who: "G", w: [[0, 0.522], [0.522, 0.835], [0.835, 1.13], [1.13, 1.635], [2.017, 3.148], [3.148, 3.461], [3.461, 3.722], [3.722, 3.983], [3.983, 4.313]] },
  L12: { at: 41.3, who: "G", w: [[0, 0.191], [0.191, 0.4], [0.4, 0.713], [0.713, 1.235], [1.235, 1.513], [2.626, 2.904], [2.904, 3.148], [3.148, 3.287], [3.287, 3.409], [3.409, 3.53], [3.53, 3.704]] },
  L19: { at: 62.26, who: "T", w: [[0, 0.522]], scream: true },
  L21: { at: 67.35, who: "G", w: [[0, 0.313], [0.313, 0.557], [0.557, 0.835], [1.183, 1.287], [1.287, 1.617], [1.617, 1.861], [2.591, 2.748], [2.748, 2.991], [2.991, 3.217], [3.217, 3.461]], loud: true },
};
// Granny hums (L11 is narration over it): closed-mouth hum 36.25-39.61, a tiny breathing lip move.
export const HUM = { from: 36.25, to: 39.61, who: "G" };
export const LINES = W;

const RAMP = 0.06; // s, mouth opens/closes over this at word edges

// 0..1 mouth open for line `id` at board time t (0 outside the line).
export function talkAt(id, t) {
  const L = W[id]; if (!L) return 0;
  const r = t - L.at; if (r < -RAMP || r > L.w[L.w.length - 1][1] + RAMP) return 0;
  let best = 0;
  for (const [a, b] of L.w) {
    if (r < a - RAMP || r > b + RAMP) continue;
    const d = Math.max(0.05, b - a), k = Math.max(1, Math.round(d / 0.16)); // ~one flap per syllable
    const u = Math.min(1, Math.max(0, (r - a) / d));
    const edge = Math.min(1, (r - (a - RAMP)) / RAMP, ((b + RAMP) - r) / RAMP);
    const flap = 0.3 + 0.7 * Math.abs(Math.sin(Math.PI * k * u));
    const peak = L.scream ? 1 : L.loud ? 0.85 : 0.65;
    best = Math.max(best, Math.max(0, edge) * flap * peak);
  }
  return Math.min(1, best);
}

// Who is speaking on screen at t: { id, who, open } or null. Includes Granny's hum (open 0.04-0.08).
export function speaking(t) {
  for (const id in W) { const o = talkAt(id, t); if (o > 0) return { id, who: W[id].who, open: o }; }
  if (t >= HUM.from && t <= HUM.to) return { id: "HUM", who: "G", open: 0.04 + 0.04 * Math.abs(Math.sin(t * 5.2)) };
  return null;
}

// For a check: every [t0,t1] board range in which `who` speaks (word spans, merged when < 0.3 s apart).
export function speechSpans(who) {
  const out = [];
  for (const id in W) if (W[id].who === who) for (const [a, b] of W[id].w) {
    const s = [W[id].at + a, W[id].at + b], p = out[out.length - 1];
    if (p && s[0] - p[1] < 0.3) p[1] = s[1]; else out.push(s);
  }
  return out;
}
