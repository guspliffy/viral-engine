// Movement base: every move with the people it was tuned for. basecheck.mjs walks through this list; a new move or person adds a line here.
import { MOVES } from "./moves.mjs";
import { makeKate } from "./people/kate.mjs";
import { makeDad } from "./people/wendigo-dad.mjs";
import { makeTom, makeNell } from "./people/grave.mjs";
import { makeLittleTom, makeGran } from "./people/dullahan.mjs";
import { makeGirl, makeMama } from "./people/kuntilanak.mjs";
import { makeHusband } from "./people/izanami.mjs";
import { makeNico } from "./people/nico.mjs";
export const PEOPLE = { kate: makeKate, dad: makeDad, tom: makeTom, nell: makeNell, "little tom": makeLittleTom, grandma: makeGran, girl: makeGirl, mama: makeMama, husband: makeHusband, nico: makeNico };
export const CASES = () => {
  const dad = makeDad(), nico = makeNico(), kate = makeKate(), man = makeDad({ id: "man", patch: null }), NEW = Object.fromEntries(["tom", "nell", "little tom", "grandma", "girl", "mama", "husband"].map((n) => [n, PEOPLE[n]()])), c = (id, move, o) => ({ id, move: MOVES[move](o) });
  return [c("stand dad", "stand", { a: dad }), c("stand kate", "stand", { a: kate }), c("pot dad", "pot", { a: dad }), c("pot kate", "pot", { a: kate }), c("give dad kate", "give", { a: dad, b: kate }), c("give kate dad", "give", { a: kate, b: dad }),
    c("table dad", "table", { a: dad }), c("table kate", "table", { a: kate }), c("hug dad kate", "hug", { a: dad, b: kate }),
    c("hand in hand", "handInHand", { a: dad, b: kate }), c("hand in hand men", "handInHand", { a: dad, b: man }), c("hug kneel", "hugKneel", { a: dad, b: kate }), c("hug adults", "hugAdults", { a: dad, b: man }), c("shoulder", "touch", { a: dad, b: kate }), c("shoulder up", "touch", { a: kate, b: dad }), c("shoulder men", "touch", { a: dad, b: man, hand: "L" }), c("cheek", "touch", { a: dad, b: kate, to: "face" }), c("carry", "carry", { a: dad, b: kate }), c("carry walk", "carry", { a: dad, b: kate, walk: true, side: "R" }), c("pull", "pull", { a: dad, b: kate }),
    ...[["dad", dad], ["kate", kate]].flatMap(([n, a]) => solo(c, n, a)),
    // the eight of 23 Dec: every move alone, and the moves for two in the pairs their films had
    ...Object.entries(NEW).flatMap(([n, a]) => [c("stand " + n, "stand", { a }), c("pot " + n, "pot", { a }), c("table " + n, "table", { a }), ...solo(c, n, a)]),
    ...[[NEW.tom, NEW.nell], [NEW.grandma, NEW["little tom"]], [NEW.mama, NEW.girl], [NEW.husband, NEW.girl]].flatMap(([a, b]) => { const n = `${a.id} ${b.id}`; return [c("give " + n, "give", { a, b }), c("hug " + n, "hug", { a, b }), c("hand in hand " + n, "handInHand", { a, b }), c("hug kneel " + n, "hugKneel", { a, b }), c("shoulder " + n, "touch", { a, b }), c("cheek " + n, "touch", { a, b, to: "face" }), c("carry " + n, "carry", { a, b }), c("pull " + n, "pull", { a, b })]; }),
    c("hug adults husband mama", "hugAdults", { a: NEW.husband, b: NEW.mama }), c("hug adults tom grandma", "hugAdults", { a: NEW.tom, b: NEW.grandma }),
    ...["clap", "reach", "cry", "look"].map((does) => c("baby " + does, "baby", { a: nico, does })), c("baby crawls", "babyCrawl", { a: nico }), ...[NEW.mama, dad, NEW.nell, NEW.grandma].map((a) => c("baby held " + a.id, "babyHeld", { a, b: nico })), c("baby held cries", "babyHeld", { a: NEW.mama, b: nico, cry: true, side: "R" }), c("baby carried", "babyHeld", { a: dad, b: nico, walk: true })];
};
// every move for one person
const solo = (c, n, a) => [...["fear", "cry", "scream", "lie", "relief"].map((mood) => c(`feel ${mood} ${n}`, "feel", { a, mood })), c("feel scream2 " + n, "feel", { a, mood: "scream", hands: a.kind === "child" ? "fists" : "cheeks" }), c("turn " + n, "turn", { a }), c("turn right " + n, "turn", { a, deg: -110 }), c("walk " + n, "walk", { a }), c("run " + n, "run", { a }), c("kneel " + n, "kneel", { a }), c("kneel one " + n, "kneel", { a, one: true }), c("crawl " + n, "crawl", { a }), c("stairs " + n, "stairs", { a }), c("stairs down " + n, "stairs", { a, down: true }), c("fall " + n, "fall", { a }), c("crouch " + n, "crouch", { a }), c("crouch head " + n, "crouch", { a, hands: "head" }), c("floor " + n, "sitFloor", { a }), c("bed " + n, "bedEdge", { a }), c("bed rest " + n, "bedEdge", { a, rest: "bed", head: "R" }),
      c("drink " + n, "drink", { a }), c("eat " + n, "eat", { a }), c("candle " + n, "candle", { a }), c("candle walk " + n, "candle", { a, walk: true }), c("lantern " + n, "lantern", { a }), c("lantern walk " + n, "lantern", { a, walk: true }), c("match " + n, "match", { a }), c("comb " + n, "comb", { a }), c("cut " + n, "cut", { a }), c("door " + n, "door", { a }), c("door push " + n, "door", { a, bolt: false, hand: "L" }), c("blanket " + n, "blanket", { a }), c("blanket right " + n, "blanket", { a, head: "R" })];
