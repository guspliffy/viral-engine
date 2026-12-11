// Jorōgumo F2 proof board: the leg rig (joroLeg IK over its whole range, both arch sides).
//   node tools/svg2d/limbgate.mjs storyboards/series/legend/jorogumo/proof/legs-rig.mjs
import { board } from "./legs-scenes.mjs";
const B = board(["rig-reach"]);
export const W = B.W, H = B.H, FPS = B.FPS, HEAD = "", TIMELINE = B.TIMELINE, DUR = B.DUR, SUBS = B.SUBS, draw = B.draw;
