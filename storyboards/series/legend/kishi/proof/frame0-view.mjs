// Frame 0 check (FX-L): node storyboards/series/legend/kishi/proof/frame0-view.mjs  -> frame0-view.png (set only, Y-BEHIND, night 1, threat .15, t 0)
import { createRequire } from "node:module";
import { writeFileSync } from "node:fs";
import * as LK from "../../../../../tools/svg2d/lib/legend-kishi-look.mjs";
import * as KY from "../../../../../tools/svg2d/lib/legend-kishi-yard.mjs";
const require = createRequire(import.meta.url);
let chromium; try { ({ chromium } = require("playwright")); } catch { ({ chromium } = require("/opt/node-tools/node_modules/playwright")); }
const dir = new URL("./", import.meta.url).pathname;
const browser = await chromium.launch(), pg = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
LK.resetIds(); LK.mood(0.15);
const S = KY.yard({}, 0, { view: "Y-BEHIND", night: 1, fire: 1 });
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920">${LK.defs()}${S.back}${S.mid}${S.front}${S.light}${LK.grade()}${LK.vignette()}${LK.grain(3)}</svg>`;
await pg.setContent(`<body style="margin:0;background:#000">${svg}</body>`);
await pg.setViewportSize({ width: 540, height: 960 }); await pg.setContent(`<body style="margin:0;background:#000"><div style="width:540px;height:960px;overflow:hidden"><div style="transform:scale(.5);transform-origin:0 0">${svg}</div></div></body>`);
writeFileSync(dir + "frame0-view.png", await pg.screenshot({ type: "png" }));
await browser.close();
