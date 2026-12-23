// Movement base: every move with the people it was tuned for. basecheck.mjs walks through this list; a new move or person adds a line here.
import { MOVES } from "./moves.mjs";
import { makeKate } from "./people/kate.mjs";
import { makeDad } from "./people/wendigo-dad.mjs";
export const PEOPLE = { kate: makeKate, dad: makeDad };
export const CASES = () => {
  const dad = makeDad(), kate = makeKate(), man = makeDad({ id: "man", patch: null }), c = (id, move, o) => ({ id, move: MOVES[move](o) });
  return [c("stand dad", "stand", { a: dad }), c("stand kate", "stand", { a: kate }), c("pot dad", "pot", { a: dad }), c("pot kate", "pot", { a: kate }), c("give dad kate", "give", { a: dad, b: kate }), c("give kate dad", "give", { a: kate, b: dad }),
    c("table dad", "table", { a: dad }), c("table kate", "table", { a: kate }), c("hug dad kate", "hug", { a: dad, b: kate }),
    c("hand in hand", "handInHand", { a: dad, b: kate }), c("hand in hand men", "handInHand", { a: dad, b: man }), c("hug kneel", "hugKneel", { a: dad, b: kate }), c("hug adults", "hugAdults", { a: dad, b: man }), c("shoulder", "touch", { a: dad, b: kate }), c("shoulder up", "touch", { a: kate, b: dad }), c("shoulder men", "touch", { a: dad, b: man, hand: "L" }), c("cheek", "touch", { a: dad, b: kate, to: "face" }), c("carry", "carry", { a: dad, b: kate }), c("carry walk", "carry", { a: dad, b: kate, walk: true, side: "R" }), c("pull", "pull", { a: dad, b: kate }),
    ...[["dad", dad], ["kate", kate]].flatMap(([n, a]) => [c("walk " + n, "walk", { a }), c("run " + n, "run", { a }), c("kneel " + n, "kneel", { a }), c("kneel one " + n, "kneel", { a, one: true }), c("crawl " + n, "crawl", { a }), c("stairs " + n, "stairs", { a }), c("stairs down " + n, "stairs", { a, down: true }), c("fall " + n, "fall", { a }), c("crouch " + n, "crouch", { a }), c("crouch head " + n, "crouch", { a, hands: "head" }), c("floor " + n, "sitFloor", { a }), c("bed " + n, "bedEdge", { a }), c("bed rest " + n, "bedEdge", { a, rest: "bed", head: "R" }),
      c("drink " + n, "drink", { a }), c("eat " + n, "eat", { a }), c("candle " + n, "candle", { a }), c("candle walk " + n, "candle", { a, walk: true }), c("lantern " + n, "lantern", { a }), c("lantern walk " + n, "lantern", { a, walk: true }), c("match " + n, "match", { a }), c("comb " + n, "comb", { a }), c("cut " + n, "cut", { a }), c("door " + n, "door", { a }), c("door push " + n, "door", { a, bolt: false, hand: "L" }), c("blanket " + n, "blanket", { a }), c("blanket right " + n, "blanket", { a, head: "R" })])];
};
