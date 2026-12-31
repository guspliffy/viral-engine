// Black-Eyed Children proof board (P1): breath, the blanket in every state (cape -> bundle -> fall -> heap -> wrap -> worn) and the wall telephone, at 12 fps, each state into the next in story order.
//   node tools/svg2d/limbgate.mjs storyboards/series/legend/black-eyed/proof/shared-props.mjs ; node tools/svg2d/headcheck.mjs storyboards/series/legend/black-eyed/proof/shared-props.mjs --fps 12
//   Scenes live in tools/svg2d/lib/legend-bek-props-proof.mjs; the sheet: node tools/svg2d/lib/legend-bek-props-proof.mjs
import { makeBoard } from "../../../../../tools/svg2d/lib/legend-bek-props-proof.mjs";
const B = makeBoard();
export const W = B.W, H = B.H, FPS = B.FPS, HEAD = "", TIMELINE = B.TIMELINE, DUR = B.DUR, draw = B.draw;
