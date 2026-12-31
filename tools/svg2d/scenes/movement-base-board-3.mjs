// Movement base, step 3: hair and clothes that swing, five feelings with face and body, seen from the front and the side.
import { MOVES } from "../lib/folklore/base/moves.mjs";
import { makeKate } from "../lib/folklore/base/people/kate.mjs";
import { makeDad } from "../lib/folklore/base/people/wendigo-dad.mjs";
import { reel, HEAD, W, H, FPS } from "../lib/folklore/base/showreel.mjs";
const kate = makeKate(), dad = makeDad();
const s = (id, label, move, o, t, yaw, k, eye) => ({ id, label, move: MOVES[move](o), t, yaw, k, eye });
const low = [0, 2.6, 0], K = [0, 3.7, 0], D = [0, 5.0, 0], FEEL = [["fear", "Fear", 5, "", ""], ["cry", "Crying", 7, "", ""], ["scream", "Screaming", 5, "", ""], ["lie", "Lying", 6.6, "", ""], ["relief", "Relief", 5.5, "", ""]];
export const SHOTS = [
  s("run", "Running: braid and skirt", "run", { a: kate, dist: 26 }, [0.2, 2.6], [88, 60], 200, [0, 2.7, 0]),
  s("turn", "A quick turn", "turn", { a: kate }, [0.2, 3.1], [-15, -15], 240, low),
  s("turnback", "A quick turn", "turn", { a: kate, deg: -180 }, [0.2, 3.1], [165, 195], 240, low),
  s("round", "All the way round her", "stand", { a: kate }, [0, 6], [0, 360], 250, low),
  s("fall", "Falling", "fall", { a: kate }, [0.2, 2.8], [80, 55], 200, [0, 2.2, 0]),
  ...FEEL.flatMap(([m, l, d]) => [[kate, K, 400], [dad, D, 360]].map(([a, e, k]) => s(m + "-" + a.id, l, "feel", { a, mood: m }, [0.1, d - 0.4], [0, 85], m === "lie" && a === dad ? 320 : k, e))),
];
export const { TIMELINE, DUR, draw } = reel(SHOTS);
export { HEAD, W, H, FPS };
