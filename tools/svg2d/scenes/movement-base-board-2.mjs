// The movement base, second board (step 2): on the ground, moves for two, hands and things.
//   node tools/svg2d/board-render.mjs tools/svg2d/scenes/movement-base-board-2.mjs out/movement-base-2.mp4 --live
import { reel } from "../lib/folklore/base/showreel.mjs";
import { MOVES } from "../lib/folklore/base/moves.mjs";
import { makeKate } from "../lib/folklore/base/people/kate.mjs";
import { makeDad } from "../lib/folklore/base/people/wendigo-dad.mjs";
export { W, H, FPS, HEAD } from "../lib/folklore/base/showreel.mjs";
const dad = makeDad(), kate = makeKate(), man = makeDad({ id: "man", patch: null, colours: { shirt: "#5c8a72", shirtD: "#2f5148", bar: "#1f3a3c", trousers: "#6a5238", trousersD: "#3d2c24" } });
const s = (id, label, move, o, t, yaw, k, eye) => ({ id, label, move: MOVES[move](o), t, yaw, k, eye });
const SHOTS = [
  s("walk", "Walk", "walk", { a: dad, dist: 9 }, [0, 2.4], [95, 45], 185, [0, 3.2, 0]),
  s("run", "Run", "run", { a: kate, dist: 14 }, [0, 1.8], [-90, -55], 210, [0, 2.6, 0]),
  s("stairs", "Up the stairs", "stairs", { a: dad }, [0.1, 3.4], [75, 105], 175, [0, 3.4, 0]),
  s("fall", "Trip and fall", "fall", { a: kate }, [0, 3.1], [70, 50], 200, [0.2, 2.2, 0.9]),
  s("crawl", "Crawl", "crawl", { a: kate }, [0, 2.6], [-85, -45], 210, [0, 1.8, 0]),
  s("knee", "Down on one knee", "kneel", { a: dad, one: true }, [0.2, 3.4], [-45, -80], 190, [0, 2.8, 0]),
  s("hide", "Crouch and hide", "crouch", { a: kate, hands: "head" }, [0.2, 3.9], [50, 10], 220, [0, 2.3, 0]),
  s("floor", "Sit on the floor", "sitFloor", { a: dad }, [0.2, 3.9], [35, 70], 190, [0, 2.7, 0]),
  s("bed", "Sit on the bed", "bedEdge", { a: kate }, [0.2, 3.3], [40, -20], 200, [0, 2.6, 0]),
  s("hand", "Hand in hand", "handInHand", { a: dad, b: kate, cycles: 4 }, [0, 3], [35, -35], 185, [0, 3.2, 0]),
  s("hugkneel", "Kneeling hug", "hugKneel", { a: dad, b: kate }, [0.4, 4.6], [-15, -60], 215, [0, 2.6, 0]),
  s("hugmen", "Hug of two adults", "hugAdults", { a: dad, b: man }, [0.2, 4.4], [15, 70], 180, [0, 3.3, 0]),
  s("cheek", "A hand on the cheek", "touch", { a: dad, b: kate, to: "face", hand: "L" }, [0.2, 3.6], [2, 16], 200, [0, 3, 0]),
  s("carry", "Carry a child", "carry", { a: dad, b: kate, walk: true }, [0, 3], [60, 20], 180, [0, 3.4, 0]),
  s("pull", "Pull along", "pull", { a: dad, b: kate, cycles: 4 }, [0, 3], [70, 25], 185, [0, 3.1, 0]),
  s("drink", "Drink", "drink", { a: dad }, [0.4, 4.9], [-45, -15], 225, [0, 3, 0.6]),
  s("eat", "Eat", "eat", { a: kate }, [0, 4], [-10, 50], 245, [0, 2.8, 0.6]),
  s("candle", "Shield a candle", "candle", { a: kate, walk: true }, [0, 3], [55, 0], 230, [0, 2.7, 0]),
  s("lantern", "Lift a lantern", "lantern", { a: dad }, [0.2, 5.4], [25, -40], 195, [0, 3.3, 0]),
  s("match", "Light a match", "match", { a: dad }, [0.9, 5.4], [-10, 40], 235, [0, 3.5, 0.6]),
  s("comb", "Comb the hair", "comb", { a: kate }, [0.6, 4.6], [60, 25], 270, [0, 3.2, 0]),
  s("cut", "Cut the bread", "cut", { a: dad }, [0.4, 4.7], [85, 40], 210, [0, 3.2, 0.6]),
  s("door", "Draw the bolt, open the door", "door", { a: dad }, [0.2, 5.6], [145, 185], 185, [0, 3.4, 0.8]),
  s("blanket", "Pull up the blanket", "blanket", { a: kate }, [0.2, 5.3], [0, 38], 150, [0, 2.2, 0]),
];
export const { TIMELINE, DUR, draw } = reel(SHOTS);
