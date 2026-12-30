// node tools/svg2d/emptycheck-selftest.mjs
import assert from "node:assert";
import { stretches, report } from "./emptycheck.mjs";
const rows = (f) => Array.from({ length: 60 }, (_, i) => ({ t: i / 6, seen: f(i / 6) }));
assert.deepEqual(stretches(rows((t) => t < 3 || t >= 5), { speed: 1 }).map((h) => [h.at, +h.s.toFixed(2)]), [[3, 2]]);
assert.equal(stretches(rows((t) => t < 3 || t >= 3.8), { speed: 1 }).length, 0);          // a quick look at a thing is fine
assert.equal(stretches(rows((t) => t < 8), { speed: 1 }).length, 1);                      // empty up to the last sample
const B = (f) => ({ DUR: 30, TIMELINE: [{ id: "S1", at: 0 }, { id: "S2", at: 3 }, { id: "S3", at: 6 }], draw: (t) => { if (f(t)) globalThis.__HEADLOG?.push({ head: [500, 500] }); } });
assert.match(report(B((t) => t < 3 || t > 6), { speed: 1 })[0], /WARN shot S2: nobody in the picture for 3\.0 s from 3\.0 s/);
assert.match(report(B(() => true))[0], /PASS/);
assert.match(report(B(() => false))[0], /NOT JUDGED/);
console.log("emptycheck-selftest: ok");
