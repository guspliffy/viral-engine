// Self-test for gapcheck.mjs (29 Dec 2026): node tools/svg2d/gapcheck-selftest.mjs
import { bare, runs } from "./gapcheck.mjs";

let bad = 0;
const ok = (name, cond) => { console.log(`${cond ? "ok  " : "FAIL"} ${name}`); if (!cond) bad++; };
const pic = (w, h, f) => { const px = new Uint8ClampedArray(w * h * 4); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) px.set([...(f(x, y) ? [255, 0, 255] : [120, 60, 40]), 255], (y * w + x) * 4); return px; };

ok("a covered picture has no gap", bare(pic(108, 192, () => false), 108, 192) === null);
const g = bare(pic(100, 200, (x, y) => y >= 180 && x >= 50), 100, 200);
ok("a strip at the bottom right: 5 %, right place", g && Math.abs(g.share - 5) < 1e-9 && g.box.join() === "50,90,100,100");
ok("one bare pixel is under the limit", bare(pic(108, 192, (x, y) => x === 3 && y === 3), 108, 192) === null);
ok("drawn purple is not a gap", bare(new Uint8ClampedArray([168, 96, 124, 255]), 1, 1) === null);
ok("works when it is sent to the browser as text", (0, eval)(`(${bare})`)(pic(100, 200, (x, y) => y >= 180), 100, 200, 0.05).share === 10);
const r = runs([[1, { share: 1 }], [1.25, { share: 3 }], [4, { share: 2 }]], 0.25);
ok("neighbours are one line with the worst sample", r.length === 2 && r[0].a === 1 && r[0].b === 1.25 && r[0].at === 1.25 && r[1].at === 4);
process.exit(bad ? 1 : 0);
