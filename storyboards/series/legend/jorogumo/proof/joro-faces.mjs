// Jorōgumo proof board "faces" (F1): the scenes FACES of tools/svg2d/lib/folklore/cast/jorogumo-proof.mjs back to back.
//   node tools/svg2d/limbgate.mjs storyboards/series/legend/jorogumo/proof/joro-faces.mjs   (+ armcheck --every 0.1, stock/proof/facecheck.mjs --every 0.1)
import { board, FACES } from "../../../../../tools/svg2d/lib/folklore/cast/jorogumo-proof.mjs";
const B = board(FACES);
export const W = B.W, H = B.H, FPS = B.FPS, HEAD = "", TIMELINE = B.TIMELINE, DUR = B.DUR, SUBS = B.SUBS, draw = B.draw;
