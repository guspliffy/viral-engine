// node tools/svg2d/film-selftest.mjs : film.mjs cell times and sheet split (no browser)
import assert from "node:assert/strict";
import { times, sheets, list } from "./film.mjs";
assert.deepEqual(times(0, 1, 2), [0.25, 0.75]);
assert.deepEqual(times(10, 10.5, 4), [10.125, 10.375]);
const T = times(0, 10, 7), all = [0, 1, 2].flatMap((p) => sheets(T, 8, p, 3)).sort((a, b) => a.s - b.s);
assert.deepEqual(all.flatMap((s) => s.T), T);   // the parts together hold every cell once
assert.deepEqual(all.map((s) => s.s), sheets(T, 8).map((s) => s.s));
assert.deepEqual(list("0.02,36.6"), [0.02, 36.6]); assert.deepEqual(list(5), [5]); assert.deepEqual(list("0,10,500,500", 4), [0, 10, 500, 500]);
for (const bad of ["", "1,", "1,x", "-1"]) assert.equal(list(bad), null); assert.equal(list("1,2,3", 4), null);
console.log("film-selftest: ok");
