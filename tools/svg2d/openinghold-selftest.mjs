// node tools/svg2d/openinghold-selftest.mjs
import assert from "node:assert";
import { longHolds } from "./openinghold.mjs";
const o = { speed: 1.08 };
// the Toyol's first render: shots 2 and 3 stood 3.0 and 2.65 s
assert.deepEqual(longHolds([0, 1.7333, 4.9667, 7.8333, 9.6, 11.3667], 112.3, o).map((h) => +h.s.toFixed(2)), [2.99, 2.65]);
// after the fix: none
assert.equal(longHolds([0, 1.7333, 3.8333, 4.9667, 7.6667, 9.6, 11.3667], 112.3, o).length, 0);
// a long shot after the first 10 s is not its business; a film of one shot is
assert.equal(longHolds([0, 2, 4, 6, 8, 10, 12], 60, o).length, 0);
assert.equal(longHolds([0], 60, o).length, 1);
console.log("openinghold-selftest: ok");
