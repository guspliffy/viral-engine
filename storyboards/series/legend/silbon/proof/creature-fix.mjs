// El Silbón proof board 3 (fix pass, 11 Dec 2026): the moves the fix pass changed, called the way a slice calls them now (S.eaveBend o.tip + whistle,
// rise, gapArm, untie, S.layBones, sweep -> hover with o.fromPose, holdOver, setGently, gapBend).
//   node tools/svg2d/armcheck.mjs storyboards/series/legend/silbon/proof/creature-fix.mjs --every 0.1   (+ handcheck, facecheck --every 0.1): 0 ARM_POP, 0 HAND_POP, 0 FACE_CROSS
import { board, FIXB } from "../../../../../tools/svg2d/lib/folklore/cast/silbon-proof.mjs";
const B = board(FIXB);
export const W = B.W, H = B.H, FPS = B.FPS, HEAD = "", TIMELINE = B.TIMELINE, DUR = B.DUR, SUBS = B.SUBS, draw = B.draw;
