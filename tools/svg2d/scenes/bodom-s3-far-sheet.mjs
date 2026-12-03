// Lake Bodom HK restyle, B6 far-sets sheet (builder, 3 Dec 2026; lib tools/svg2d/lib/bodom-s3-far.mjs, spec DESIGN-SETS-HK.md section 4 S3 / S4 / S5, section 7 cameras).
// Every shot (7, 8a, 8b, 8c, 25a, 25b, 32, 33, 34) at its first, mid and last frame (idx = shot * 3 + {0 first, 1 mid, 2 last}), then three 1-s camera strips of 8 frames
// (idx 30 + strip * 8 + frame): 8b (the rise and push), 34 (the arc up over their heads), 25a (the slerp turn from the line to the shoes). One still = idx * 100 + the local second.
//   node tools/svg2d/render.mjs tools/svg2d/scenes/bodom-s3-far-sheet.mjs out/bodom/sets3/far/s.mp4 --stills <SHEET_TIMES> --dir out/bodom/sets3/far
import { farFrame, LEN } from "../lib/bodom-s3-far.mjs";
export const FPS = 30, DUR = 60, W = 1080, H = 1920;
export const IDS = ["7", "8a", "8b", "8c", "25a", "25b", "32", "33", "34"];
export const STRIPS = [["8b", 1.0], ["34", 1.2], ["25a", 1.5]];
const local = (id, k) => (k === 0 ? 0 : k === 1 ? LEN[id] / 2 : LEN[id] - 1 / 30);
export const SHEET_TIMES = [
  ...IDS.flatMap((id, i) => [0, 1, 2].map((k) => ((i * 3 + k) * 100 + local(id, k)).toFixed(2))),
  ...STRIPS.flatMap(([id, t0], s) => Array.from({ length: 8 }, (_, f) => ((30 + s * 8 + f) * 100 + t0 + f / 7).toFixed(2))),
].join(",");
export function draw(t) {
  const idx = Math.floor(t / 100 + 1e-6), lt = t - idx * 100;
  if (idx >= 30) return farFrame(STRIPS[Math.floor((idx - 30) / 8)][0], lt);
  return farFrame(IDS[Math.floor(idx / 3)], lt);
}
export const probe = () => null;
