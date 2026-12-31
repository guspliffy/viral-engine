// Jorōgumo F2 proof board: the true form on the ceiling (joroCeiling: folded, the TWANG unfold, sway, re-plants) at k 130 and k 60.
//   node tools/svg2d/limbgate.mjs storyboards/series/legend/jorogumo/proof/legs-ceiling.mjs   (+ headcheck --fps 12)
import { board } from "./legs-scenes.mjs";
const B = board(["ceiling", "ceiling-wide"]);
export const W = B.W, H = B.H, FPS = B.FPS, HEAD = "", TIMELINE = B.TIMELINE, DUR = B.DUR, SUBS = B.SUBS, draw = B.draw;
