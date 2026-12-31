// node tools/svg2d/openinghold-selftest.mjs
import assert from "node:assert";
import { longHolds, pace, report } from "./openinghold.mjs";
const o = { speed: 1.08 };
// the Toyol's first render: shots 2 and 3 stood 3.0 and 2.65 s
assert.deepEqual(longHolds([0, 1.7333, 4.9667, 7.8333, 9.6, 11.3667], 112.3, o).map((h) => +h.s.toFixed(2)), [2.99, 2.65]);
// after the fix: none
assert.equal(longHolds([0, 1.7333, 3.8333, 4.9667, 7.6667, 9.6, 11.3667], 112.3, o).length, 0);
// a long shot after the first 10 s is not its business; a film of one shot is
assert.equal(longHolds([0, 2, 4, 6, 8, 10, 12], 60, o).length, 0);
assert.equal(longHolds([0], 60, o).length, 1);
// by hand: names the shot, a cut inside a shot counts
const B = { DUR: 60, TIMELINE: [{ id: "S1", at: 0 }, { id: "S2", at: 2 }, { id: "S3", at: 6 }, { id: "S4", at: 8 }, { id: "S5", at: 10 }, { id: "S6", at: 12 }] };
assert.match(report(B, o).join("|"), /^openinghold: shot S2 stands 3\.70 s from 1\.85 s/);
assert.match(report({ ...B, CUTS: [4] }, o)[0], /PASS/);
// the whole film: a picture over 2.5 s and one under 0.6 s are named with their shot, a calm film gets one line
assert.deepEqual(pace({ DUR: 12, TIMELINE: [{ id: "S1", at: 0 }, { id: "S2", at: 2 }, { id: "S3", at: 6 }], CUTS: [6.5, 8.5, 10.5] }, o), ["pace: 6 pictures, 1.9 s each (posted speed)", "  over 2.5 s: S2 3.7 s at 1.9", "  under 0.6 s, too short to read: S3 0.5 s at 5.6"]);
assert.equal(pace({ DUR: 4, TIMELINE: [{ id: "S1", at: 0 }, { id: "S2", at: 2 }] }, o).length, 1);
console.log("openinghold-selftest: ok");
