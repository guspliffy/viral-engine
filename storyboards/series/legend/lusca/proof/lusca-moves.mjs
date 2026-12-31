// The Lusca proof board (K1): every move and every crowd, one after the other, for the gates.
//   node tools/svg2d/limbgate.mjs storyboards/series/legend/lusca/proof/lusca-moves.mjs --lib tools/svg2d/lib/folklore/cast/lusca.mjs
import { board } from "../../../../../tools/svg2d/lib/folklore/cast/lusca-proof.mjs";
const B = board(["snap", "feelHead", "ropeWalk", "ankle", "rimIn", "rimOut", "drag", "crowd", "forest", "shaft"]);
export const W = B.W, H = B.H, FPS = B.FPS, HEAD = "", TIMELINE = B.TIMELINE, DUR = B.DUR, SUBS = B.SUBS, draw = B.draw;
