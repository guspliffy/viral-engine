// El Silbón proof board 2 (K1): the gap moves gapArm, untie, layBone x3, sweep, hover, holdOver, setGently, gapBend (wall + gap stand-ins).
//   node tools/svg2d/limbgate.mjs storyboards/series/legend/silbon/proof/creature-gap.mjs   (+ armcheck / legcheck / facecheck --every 0.1)
import { board, GAP } from "../../../../../tools/svg2d/lib/folklore/cast/silbon-proof.mjs";
const B = board(GAP);
export const W = B.W, H = B.H, FPS = B.FPS, HEAD = "", TIMELINE = B.TIMELINE, DUR = B.DUR, SUBS = B.SUBS, draw = B.draw;
