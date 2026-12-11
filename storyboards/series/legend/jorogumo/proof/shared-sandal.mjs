// Jorōgumo proof board (P3): THE SANDAL over its whole range at 12 fps: float -> taken under, strap swing (+ wet + drop), step -> drag -> out the gap (sill), onFoot at yaw 0 / 35 / 90 / 180, kneeling, wet + drop.
//   node tools/svg2d/limbgate.mjs storyboards/series/legend/jorogumo/proof/shared-sandal.mjs ; node tools/svg2d/headcheck.mjs storyboards/series/legend/jorogumo/proof/shared-sandal.mjs --fps 12
//   Scenes live in tools/svg2d/lib/legend-joro-props-proof.mjs; sheets: node tools/svg2d/lib/legend-joro-props-proof.mjs
import { makeBoard, SANDAL_SHOTS } from "../../../../../tools/svg2d/lib/legend-joro-props-proof.mjs";
const B = makeBoard(SANDAL_SHOTS);
export const W = B.W, H = B.H, FPS = B.FPS, HEAD = "", TIMELINE = B.TIMELINE, DUR = B.DUR, draw = B.draw;
