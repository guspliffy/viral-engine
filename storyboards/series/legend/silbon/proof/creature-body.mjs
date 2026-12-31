// El Silbón proof board 1 (K1): views, lineup next to girl-llano + abuela-shawl, eaveBend (profile + yaw 30), rise (shot 4: low behind, head turn), stare, swipe, farWalk, door crack.
//   node tools/svg2d/limbgate.mjs storyboards/series/legend/silbon/proof/creature-body.mjs   (+ armcheck / legcheck / facecheck --every 0.1)
import { board, BODY } from "../../../../../tools/svg2d/lib/folklore/cast/silbon-proof.mjs";
const B = board(BODY);
export const W = B.W, H = B.H, FPS = B.FPS, HEAD = "", TIMELINE = B.TIMELINE, DUR = B.DUR, SUBS = B.SUBS, draw = B.draw;
