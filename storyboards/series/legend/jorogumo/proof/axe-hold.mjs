// Jorōgumo proof board (P3): THE AXE in hands: carry in a run (stock man), flat on a tall woman's two open palms, across a seated man's knees (3/4), the strike (A.strike).
//   node tools/svg2d/limbgate.mjs storyboards/series/legend/jorogumo/proof/axe-hold.mjs ; headcheck --fps 12 ; armcheck --every 0.1
import { makeBoard, AXE_SHOTS } from "../../../../../tools/svg2d/lib/legend-joro-props-proof.mjs";
const B = makeBoard(AXE_SHOTS);
export const W = B.W, H = B.H, FPS = B.FPS, HEAD = "", TIMELINE = B.TIMELINE, DUR = B.DUR, draw = B.draw;
