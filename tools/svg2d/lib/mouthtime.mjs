// When a mouth is open, from the word times of a voice line (22 Dec 2026, The wife who never eats).
//   import { mouthAt } from "../../../../tools/svg2d/lib/mouthtime.mjs";
//   mouthAt(words, t, end) -> 0 (shut) .. 1 (wide)      words = [[word, start s, end s], ...], t in the same clock, end = where the voice stops (optional)
// One opening per syllable, never faster than MIN_FLAP. Why: four boards carried a copy with 3 openings per 0.25 s; at 30 fps that is a mouth
// that changes every 2-3 frames, and a big mouth in close-up trembles instead of speaking. A gap of 0.12 s between words shuts the mouth.
export const MIN_FLAP = 0.17, GAP = 0.12, RAMP = 0.08;
const clamp = (v) => Math.max(0, Math.min(1, v));
export const syllables = (w) => Math.max(1, (w.toLowerCase().replace(/[^a-zäöüéèáíóú]/g, "").replace(/([^aeiouyäöü])e$/, "$1").match(/[aeiouyäöüéèáíóú]+/g) ?? [1]).length);
export function mouthAt(words, t, end = Infinity) {
  if (t > end) return 0;
  const runs = []; for (const q of words) { const r = runs[runs.length - 1]; if (r && q[1] - r.e < GAP) { r.e = q[2]; r.w.push(q); } else runs.push({ s: q[1], e: q[2], w: [q] }); }
  for (const r of runs) {
    if (t < r.s - RAMP / 2 || t > r.e + RAMP / 2) continue;
    const ramp = clamp((t - (r.s - RAMP / 2)) / RAMP) * clamp((r.e + RAMP / 2 - t) / RAMP); let q = r.w[0]; for (const x of r.w) if (t >= x[1]) q = x;
    const len = Math.max(0.05, q[2] - q[1]), n = Math.max(1, Math.min(syllables(q[0]), Math.floor(len / MIN_FLAP)));
    return ramp * (0.4 + 0.6 * Math.sin(clamp((t - q[1]) / len) * n * Math.PI) ** 2);
  }
  return 0;
}
