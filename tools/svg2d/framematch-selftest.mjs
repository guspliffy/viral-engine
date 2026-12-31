// node tools/svg2d/framematch-selftest.mjs : the field score and the runs (no browser, no video)
import assert from "node:assert/strict";
import { worst, runs } from "./framematch.mjs";
const w = 60, h = 100, A = Buffer.alloc(w * h * 3, 100), B = Buffer.from(A);
assert.equal(worst(A, B, w, h).score, 0);
for (let y = 90; y < 100; y++) for (let x = 50; x < 60; x++) for (let c = 0; c < 3; c++) B[(y * w + x) * 3 + c] = 0;   // one empty field of sixty
assert.deepEqual(worst(A, B, w, h), { score: 100, field: [5, 9] });
assert.deepEqual(runs([3, 6, 9, 30, 33, 90], 3), [[3, 9], [30, 33], [90, 90]]); assert.deepEqual(runs([], 3), []);
console.log("framematch-selftest: ok");
