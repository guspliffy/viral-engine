// The movement base on one board: every move of lib/folklore/base with its people, seen while the camera walks round them. For Jonny's look, and as the example of how a board uses the base.
//   node tools/svg2d/board-render.mjs tools/svg2d/scenes/movement-base-board.mjs out/movement-base.mp4
import { reel } from "../lib/folklore/base/showreel.mjs";
import { MOVES } from "../lib/folklore/base/moves.mjs";
import { makeKate } from "../lib/folklore/base/people/kate.mjs";
import { makeDad } from "../lib/folklore/base/people/wendigo-dad.mjs";
export { W, H, FPS, HEAD } from "../lib/folklore/base/showreel.mjs";
const dad = makeDad(), kate = makeKate(), pair = (a, b) => ({ dur: a.dur, at: (t) => { const p = a.at(t), q = b.at(t + 1.1); return { people: [...p.people, ...q.people], solids: [] }; } });
// at = [yaw from, yaw to], k = px per head, eye = [world x, y, z] that sits in the middle of the picture
const SHOTS = [
  { id: "stand", label: "Standing", move: pair(MOVES.stand({ a: dad, x: -0.95 }), MOVES.stand({ a: kate, x: 1.05, seed: 2 })), t: [0, 4.6], yaw: [-38, 42], k: 185, eye: [0, 3.1, 0] },
  { id: "give", label: "Give and take", move: MOVES.give({ a: dad, b: kate }), t: [0, 5], yaw: [100, 50], k: 185, eye: [0, 3.1, 0] },
  { id: "give2", label: "Give and take, the other way", move: MOVES.give({ a: kate, b: dad }), t: [0.3, 4.6], yaw: [-60, -125], k: 195, eye: [0, 3.1, 0] },
  { id: "pot", label: "Lift a heavy pot", move: MOVES.pot({ a: dad }), t: [0.1, 4.6], yaw: [50, -15], k: 185, eye: [0, 3.1, 0.7] },
  { id: "potclose", label: "The hands on the pot", move: MOVES.pot({ a: kate }), t: [0.9, 4.3], yaw: [30, 75], k: 330, eye: [0, 3.2, 0.7] },
  { id: "table", label: "Elbows on the table", move: MOVES.table({ a: kate }), t: [0.6, 5.4], yaw: [55, -20], k: 215, eye: [0, 2.7, 0.6] },
  { id: "table2", label: "Elbows on the table", move: MOVES.table({ a: dad }), t: [1.6, 5.4], yaw: [100, 140], k: 200, eye: [0, 2.8, 0.6] },
  { id: "hug", label: "Hug", move: MOVES.hug({ a: dad, b: kate }), t: [0, 5.4], yaw: [10, -60], k: 190, eye: [0.55, 3.1, 0] },
  { id: "hugback", label: "Hug from behind", move: MOVES.hug({ a: dad, b: kate }), t: [1.2, 5.4], yaw: [40, 120], k: 190, eye: [0.4, 3.1, 0] },
  { id: "hugclose", label: "The hands in the hug", move: MOVES.hug({ a: dad, b: kate }), t: [1.3, 5], yaw: [-75, -35], k: 300, eye: [0.5, 3.75, 0] },
];
export const { TIMELINE, DUR, draw } = reel(SHOTS);
