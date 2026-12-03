// Lake Bodom HK restyle, B8 sheet (builder, 3 Dec 2026; spec storyboards/series/crime/bodom/DESIGN-SETS-HK.md S9, S10, S11 + camera rows 6, 29, 30, 31).
// Each shot at its first frame, middle and last frame (the camera travel is visible). The page draws ONE still: t = shot index * 100 + local seconds.
//   node tools/svg2d/render.mjs tools/svg2d/scenes/bodom-s3-2004-sheet.mjs out/bodom/sets3/2004/s.mp4 --stills <list below> --dir out/bodom/sets3/2004
import * as M from "../lib/bodom-s3-2004.mjs";
import { DEPTH_DEFS, resetIds } from "../lib/crime-bodom-sets3.mjs";
export const FPS = 30, DUR = 30, W = 1080, H = 1920;
export const SHOTS = [6, 29, 30, 31];
// the 12 stills: first, middle, last of each shot
export const STILLS = SHOTS.flatMap((sh, i) => { const d = M.CAMS[sh].dur; return [0, d / 2, d - 0.03].map((x) => +(i * 100 + x).toFixed(2)); });
export const draw = (t) => {
  const i = Math.min(SHOTS.length - 1, Math.floor(t / 100 + 1e-6)), lt = t - i * 100; resetIds();
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs>${DEPTH_DEFS}</defs>${M.shotFrame(SHOTS[i], lt).svg}</svg>`;
};
export const probe = () => null;
if (process.argv[1] && process.argv[1].endsWith("bodom-s3-2004-sheet.mjs")) console.log(STILLS.join(","));
