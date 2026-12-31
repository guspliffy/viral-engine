// node tools/svg2d/clipcheck-selftest.mjs      the pure parts: which paths are rectangles, and what counts as a straight cut (no browser)
import assert from "node:assert";
import { rectOf, run, cuts, stays } from "./clipcheck.mjs";
assert.deepEqual(rectOf("M10 20h30v40h-30Z"), [10, 20, 40, 60]);
assert.deepEqual(rectOf("M-200 600H640V1236H-200Z"), [-200, 600, 640, 1236]);
assert.deepEqual(rectOf("M0 0L10 0L10 5L0 5L0 0Z"), [0, 0, 10, 5]);
assert.equal(rectOf("M0 0a5 5 0 1 0 10 0Z"), null);                                   // a circle
assert.equal(rectOf("M0 0L10 2L12 9L1 8Z"), null);                                    // a slanted four-sided shape
assert.equal(rectOf("M0 0h10v5h-10ZM20 0h5v5h-5Z"), null);                            // two pieces
assert.deepEqual(run([0, 1, 1, 0, 1, 1, 0, 0, 0, 1].map(Boolean)), [1, 6]);           // small gaps don't break a run
const w = 80, h = 120, pic = (f) => { const p = new Uint8Array(w * h * 4); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const c = f(x, y); p.set([...c, 255], (y * w + x) * 4); } return p; };
const wall = [150, 120, 90], red = [180, 40, 50], ink = [20, 10, 25], arm = (to) => (x, y) => (y >= 40 && y < 80 && x < to ? red : wall);
const look = (f, a, b, c, min = 26) => stays(cuts(pic(f(a)), pic(f(b)), w, h, min), cuts(pic(f(a)), pic(f(c)), w, h, min));
const f = look(arm, 30, 44, 58); assert.equal(f.length, 1); assert.deepEqual([f[0].dir, f[0].at, f[0].len], ["upright", 30, 40]);   // a sleeve that stops at x 30, named once
const flat = (to) => (x, y) => arm(to)(y, x); assert.ok(look(flat, 30, 44, 58).some((c) => c.dir === "level" && c.at === 30));        // the same, lying
assert.equal(look(arm, 30, 30, 30).length, 0);                                         // nothing was hidden
assert.equal(look(arm, 30, 44, 58, 60).length, 0);                                     // shorter than --min
const edge = (to) => (x, y) => (x >= 28 && x < 31 ? ink : arm(to)(x, y)); assert.equal(look(edge, 28, 44, 58).length, 0);                // it ends at an inked line: a door frame
const slant = (d) => (x, y) => (y >= 40 && y < 80 && x < 20 + d + (y - 40) * .5 ? red : wall); assert.equal(look(slant, 0, 14, 28).length, 0); // no straight edge
console.log("clipcheck-selftest: ok");
