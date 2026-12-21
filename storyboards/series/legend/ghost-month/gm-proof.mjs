// design proof stills for the Ghost Month lib (legend-taiwan.mjs): node storyboards/series/legend/ghost-month/gm-proof.mjs <outdir> [names]
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { mkdirSync, writeFileSync } from "node:fs";
import * as L from "../../../../tools/svg2d/lib/legend.mjs";
import * as TW from "../../../../tools/svg2d/lib/legend-taiwan.mjs";
const require = createRequire(resolve("tools/svg2d/render.mjs"));
const { chromium } = require("playwright");
const { W, H } = L;
const frame = (inner) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${TW.defs()}${inner}${TW.grade()}${TW.vignette()}</svg>`;
const SC = {
  frame0: (t) => { L.resetIds(); TW.resetIds(); TW.mood("night"); const c = TW.LANE.cam.back, s = TW.lane(c, t, { ghosts: [{ X: -1.6, Z: 8.2, bow: 1, a: 0.35 }, { X: -2.6, Z: 9.6, a: 0.3 }, { X: 1.4, Z: 16, a: 0.3 }] });
    const b = TW.boy(c, { ...TW.LANE.boy, view: 0, fires: [1, 1, 1] }, t);
    return s.back + b.svg + TW.hand(b.fires.l.x - 24, b.fires.l.y - 30, 3.4, { rot: 24, sleeve: 220, t }) + s.front; },
  wide: (t) => { L.resetIds(); TW.resetIds(); TW.mood("night"); const c = TW.LANE.cam.wide, s = TW.lane(c, t, { gate: 0.7, ghosts: [{ X: -1.6, Z: 8.2, bow: 1, a: 0.45 }, { X: -2.6, Z: 9.6, a: 0.4 }, { X: 1.4, Z: 16, a: 0.4 }, { X: 0.2, Z: 26, a: 0.4 }] });
    return s.back + s.front; },
  front: (t) => { L.resetIds(); TW.resetIds(); TW.mood("night"); const c = TW.LANE.cam.table, s = TW.lane(c, t, {});
    return s.back + TW.boy(c, { X: -0.3, Z: 6.0, view: 1, dir: -1, fires: [1, 1, 1], whistle: 1 }, t).svg + TW.girl(c, { X: 0.8, Z: 8.6, dir: -1, part: 0 }, t).svg + s.front; },
  cast: (t) => { L.resetIds(); TW.resetIds(); TW.mood("inside"); const c = { x: 0, y: 1.0, z: 0, h0: 1100 };
    return `<rect width="${W}" height="${H}" fill="#3a1a1a"/>` + TW.ahma(c, { X: -0.75, Z: 3.2, dir: 1, count: 3, talk: 0.5 }, t).svg + TW.boy(c, { X: 0.05, Z: 3.2, view: 1, dir: -1, fires: [1, 1, 0], out: [0, 0, 0.3], hold: 1 }, t).svg + TW.girl(c, { X: 0.85, Z: 3.4, dir: -1, part: 1, reach: 0.7 }, t).svg; },
  rules: (t) => { L.resetIds(); TW.resetIds(); TW.mood("inside"); const c = TW.HOME.cam.room, s = TW.home(c, t, {});
    return s.back + TW.ahma(c, { ...TW.HOME.ahma, dir: 1, count: 3, talk: 0.5, stern: 0.8 }, t).svg + TW.boy(c, { ...TW.HOME.boy, view: 1, dir: -1, fires: [1, 1, 1], grin: 0.6 }, t).svg + s.front; },
  altar: (t) => { L.resetIds(); TW.resetIds(); TW.mood("inside", "dawn", 0.55); const c = TW.HOME.cam.room, s = TW.home(c, t, { dawn: 0.6, env: 1, food: 1 });
    return s.back + TW.girl(c, { X: 1.15, Z: 5.0, dir: -1, bow: 0.6, fade: 0.2 }, t).svg + TW.ahma(c, { X: 0.4, Z: 4.4, dir: 1, incense: 1, bow: 0.5 }, t).svg + TW.boy(c, { X: -0.6, Z: 3.7, view: 1, dir: 1, fires: [0, 0, 1], worry: 1 }, t).svg + s.front; },
  river: (t) => { L.resetIds(); TW.resetIds(); TW.mood("river"); const c = TW.RIVER.cam.bank, s = TW.river(c, t, {});
    return s.back + TW.boy(c, { ...TW.RIVER.boy, view: 0, fires: [0, 1, 1] }, t).svg + s.front; },
  water: (t) => { L.resetIds(); TW.resetIds(); TW.mood("river"); const c = { x: 0, y: 1.0, z: 0, h0: 1000 };
    const g = TW.girl(c, { X: 0.45, Z: 2.3, dir: -1, part: 1, glow: 1 }, t).svg, b2 = TW.boy(c, { X: -0.2, Z: 2.6, view: 1, dir: 1, fires: [0, 1, 1], shock: 0.6, look: 0.2 }, t).svg;
    return TW.water(t, { boySvg: b2, girlSvg: g }); },
  desk: (t) => { L.resetIds(); TW.resetIds(); TW.mood("modern"); const c = TW.ROOM.cam.desk, s = TW.room(c, t, { env: 1 });
    const nr = TW.narrator(c, { ...TW.ROOM.nar, fire: 0.6 }, t);
    return s.back + nr.svg + TW.hand(nr.shoulder.l.x + 6, nr.shoulder.l.y - 4, 4.2, { rot: 30, sleeve: 220, t }) + s.front; },
};
const out = process.argv[2] || "out/legend-ghost/proof", want = process.argv.slice(3);
mkdirSync(out, { recursive: true });
const browser = await chromium.launch(), page = await browser.newPage({ viewport: { width: W, height: H } });
for (const [k, fn] of Object.entries(SC)) { if (want.length && !want.includes(k)) continue; await page.setContent(`<html><body style="margin:0;background:#000">${frame(fn(1.3))}</body></html>`); writeFileSync(`${out}/${k}.png`, await page.screenshot({ type: "png" })); console.log(k); }
await browser.close();
