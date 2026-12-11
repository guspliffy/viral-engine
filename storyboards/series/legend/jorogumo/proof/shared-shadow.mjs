// Jorōgumo SHARED piece proof: joroShadow (shots 1, 39) over its whole range: cliff (F1's woman in profile, hands spinning), tatami (a drawn
// stock girl, flattened) and wall (polygons, flip, clip, within); each opens 0 -> 1 and goes on into the flex that follows.
//   node tools/svg2d/limbgate.mjs storyboards/series/legend/jorogumo/proof/shared-shadow.mjs
//   node tools/svg2d/headcheck.mjs storyboards/series/legend/jorogumo/proof/shared-shadow.mjs --fps 12
import { board } from "./legs-scenes.mjs";
const B = board(["cliff", "tatami", "wall"]);
export const W = B.W, H = B.H, FPS = B.FPS, HEAD = "", TIMELINE = B.TIMELINE, DUR = B.DUR, SUBS = B.SUBS, draw = B.draw;
