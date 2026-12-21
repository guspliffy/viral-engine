// node storyboards/series/legend/llorona/ll-still.mjs <outdir> <T1,T2,...> [--short]   (stills with captions, T = long time)
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { mkdirSync } from "node:fs";
const require = createRequire(resolve("tools/svg2d/render.mjs"));
const { chromium } = require("playwright");
const S = await import("./ll.mjs");
const [dir, ts, ...rest] = process.argv.slice(2); mkdirSync(dir, { recursive: true });
const short = rest.includes("--short");
const browser = await chromium.launch(), page = await browser.newPage({ viewport: { width: S.W, height: S.H } });
await page.setContent(`<html><head>${S.HEAD}</head><body style="margin:0;overflow:hidden;background:#000"><div id="r"></div></body></html>`);
await page.evaluate(() => document.fonts.ready);
for (const t of ts.split(",").map(Number)) { await page.evaluate((s) => { document.getElementById("r").innerHTML = s; }, S.draw(t, short)); await page.screenshot({ path: `${dir}/t${t.toFixed(2)}.png`, clip: { x: 0, y: 0, width: S.W, height: S.H } }); console.log(t); }
await browser.close();
