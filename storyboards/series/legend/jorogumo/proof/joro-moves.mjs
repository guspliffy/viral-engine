// Jorōgumo proof board "moves" (F1): the scenes MOVES of tools/svg2d/lib/folklore/cast/jorogumo-proof.mjs back to back.
//   node tools/svg2d/limbgate.mjs storyboards/series/legend/jorogumo/proof/joro-moves.mjs   (+ armcheck --every 0.1, stock/proof/facecheck.mjs --every 0.1)
import { board, MOVES } from "../../../../../tools/svg2d/lib/folklore/cast/jorogumo-proof.mjs";
const B = board(MOVES);
export const W = B.W, H = B.H, FPS = B.FPS, HEAD = "", TIMELINE = B.TIMELINE, DUR = B.DUR, SUBS = B.SUBS, draw = B.draw;
