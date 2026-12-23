// Movement base: every move with the people it was tuned for. basecheck.mjs walks through this list; a new move or person adds a line here.
import { MOVES } from "./moves.mjs";
import { makeKate } from "./people/kate.mjs";
import { makeDad } from "./people/wendigo-dad.mjs";
export const PEOPLE = { kate: makeKate, dad: makeDad };
export const CASES = () => {
  const dad = makeDad(), kate = makeKate(), c = (id, move, o) => ({ id, move: MOVES[move](o) });
  return [c("stand dad", "stand", { a: dad }), c("stand kate", "stand", { a: kate }), c("pot dad", "pot", { a: dad }), c("pot kate", "pot", { a: kate }), c("give dad kate", "give", { a: dad, b: kate }), c("give kate dad", "give", { a: kate, b: dad }),
    c("table dad", "table", { a: dad }), c("table kate", "table", { a: kate }), c("hug dad kate", "hug", { a: dad, b: kate }),
    ...[["dad", dad], ["kate", kate]].flatMap(([n, a]) => [c("walk " + n, "walk", { a }), c("run " + n, "run", { a }), c("kneel " + n, "kneel", { a }), c("kneel one " + n, "kneel", { a, one: true }), c("crawl " + n, "crawl", { a }), c("stairs " + n, "stairs", { a }), c("stairs down " + n, "stairs", { a, down: true }), c("fall " + n, "fall", { a }), c("crouch " + n, "crouch", { a }), c("crouch head " + n, "crouch", { a, hands: "head" }), c("floor " + n, "sitFloor", { a }), c("bed " + n, "bedEdge", { a }), c("bed rest " + n, "bedEdge", { a, rest: "bed", head: "R" })])];
};
