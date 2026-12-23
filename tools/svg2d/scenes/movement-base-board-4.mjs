// Movement base, step 2, the people: seven from the films of 21-22 Dec and baby Nico. Everybody once round, then moves, then one feeling each.
import { MOVES } from "../lib/folklore/base/moves.mjs";
import { makeTom, makeNell } from "../lib/folklore/base/people/grave.mjs";
import { makeLittleTom, makeGran } from "../lib/folklore/base/people/dullahan.mjs";
import { makeGirl, makeMama } from "../lib/folklore/base/people/kuntilanak.mjs";
import { makeHusband } from "../lib/folklore/base/people/izanami.mjs";
import { makeNico } from "../lib/folklore/base/people/nico.mjs";
import { reel, HEAD, W, H, FPS } from "../lib/folklore/base/showreel.mjs";
const tom = makeTom(), nell = makeNell(), little = makeLittleTom(), gran = makeGran(), girl = makeGirl(), mama = makeMama(), man = makeHusband(), nico = makeNico();
const s = (id, label, move, o, t, yaw, k, eye) => ({ id, label, move: typeof move === "string" ? MOVES[move](o) : move, t, yaw, k, eye });
const together = (L) => ({ id: "all", dur: 20, at: (t) => { const f = L.map((m) => m.at(t)); return { people: f.flatMap((q) => q.people), solids: f.flatMap((q) => q.solids) }; } });
const everybody = together([["stand", man, -2.0, -1.5], ["stand", mama, -0.68, -1.5], ["stand", tom, 0.68, -1.5], ["stand", gran, 2.0, -1.5], ["stand", girl, -1.75, 0.3], ["stand", little, 0.62, 0.3], ["stand", nell, 1.8, 0.3], ["baby", nico, -0.55, 0.9]].map(([m, a, x, z]) => MOVES[m]({ a, x, z, does: "clap" })));
const big = [0, 3.2, 0], small = [0, 2.5, 0], round = (n, a, eye, k) => s("round-" + a.id, n, "stand", { a }, [0, 2.8], [-30, 330], k, eye), feel = (a, mood, label, k, eye, y1 = 60) => s(`${mood}-${a.id}`, label, "feel", { a, mood }, [0.2, 3.6], [0, y1], k, eye);
export const SHOTS = [
  s("all", "The eight new ones", everybody, null, [0.6, 3.4], [-7, 7], 172, [0, 3.1, 0]),
  round("Tom", tom, big, 215), round("Nell", nell, small, 275), round("Grandma", gran, big, 220), round("Little Tom", little, [0, 2.2, 0], 290), round("Mama", mama, big, 215), round("The girl", girl, small, 275), round("The husband", man, big, 215),
  s("nico", "Baby Nico", "baby", { a: nico, does: "clap" }, [0.3, 4.2], [-25, 60], 360, [0, 1.4, 0]),
  s("crawl", "Crawling", "babyCrawl", { a: nico }, [0.3, 3.3], [70, 25], 340, [0, 1.3, 0]),
  s("held", "On her arm", "babyHeld", { a: mama, b: nico }, [0.2, 4.4], [5, 75], 250, [0, 4.0, 0]),
  s("hug", "A hug on the knees", "hugKneel", { a: tom, b: nell }, [0.8, 5.3], [-20, 15], 205, [0, 2.6, 0]),
  s("give", "Giving and taking", "give", { a: gran, b: little }, [0.4, 4.8], [100, 70], 200, [0, 3.0, 0]),
  s("run", "Running", "run", { a: girl, dist: 26 }, [0.2, 2.6], [88, 60], 220, small),
  s("lantern", "With a lantern", "lantern", { a: man, walk: true }, [0.3, 3.4], [55, 25], 200, big),
  s("knee", "On one knee", "kneel", { a: girl, one: true }, [0.3, 3.0], [60, 35], 270, [0, 2.2, 0]),
  s("blanket", "Under the blanket", "blanket", { a: little }, [0.5, 4.6], [-12, 8], 250, [1.0, 1.9, 0]),
  feel(tom, "cry", "Crying", 340, [0, 5.0, 0]), feel(nell, "scream", "Screaming", 400, [0, 3.6, 0]), feel(gran, "relief", "Relief", 370, [0, 4.6, 0]), feel(little, "fear", "Fear", 430, [0, 3.0, 0]), feel(mama, "cry", "Crying", 340, [0, 4.8, 0]), feel(girl, "lie", "Lying", 400, [0, 3.5, 0]), feel(man, "scream", "Screaming", 330, [0, 4.8, 0]),
  s("nicocry", "Crying", "babyHeld", { a: mama, b: nico, cry: true }, [0.6, 3.6], [10, 45], 330, [0, 4.6, 0]),
];
export const { TIMELINE, DUR, draw } = reel(SHOTS);
export { HEAD, W, H, FPS };
