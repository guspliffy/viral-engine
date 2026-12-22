// Proof board of shots 18-34 for the gates (SB): the film's own board from shot 18 on, no captions.   node tools/svg2d/limbgate.mjs <this>  |  node tools/svg2d/headcheck.mjs <this>
import * as B from "../board.mjs";
const T0 = B.T[18];
export const W = 1080, H = 1920, FPS = 30, HEAD = "", DUR = B.DUR - T0;
export const TIMELINE = B.TIMELINE.filter((s) => s.at >= T0 - 1e-6).map((s) => ({ ...s, at: s.at - T0, end: s.end - T0 }));
export const draw = (t) => B.parts(t + T0).pic + "</svg>";
