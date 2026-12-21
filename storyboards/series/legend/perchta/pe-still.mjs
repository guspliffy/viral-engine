// stills at given times: node storyboards/series/legend/perchta/pe-still.mjs <outdir> t1 t2 ...   env SUBS=0 no captions, LUM=1 print mean luminance %
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { mkdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
const require = createRequire(resolve("tools/svg2d/render.mjs"));
const { chromium } = require("playwright");
const S = await import("./pe.mjs");
const [dir, ...ts] = process.argv.slice(2); mkdirSync(dir, { recursive: true });
const browser = await chromium.launch(), page = await browser.newPage({ viewport: { width: S.W, height: S.H } });
await page.setContent(`<html><head>${S.HEAD}</head><body style="margin:0;overflow:hidden;background:#000"><div id="r"></div></body></html>`);
await page.evaluate(() => document.fonts.ready);
for (const t of ts.map(Number)) {
  const svg = process.env.SUBS === "0" ? S.parts(t).pic + "</svg>" : S.draw(t);
  await page.evaluate((s) => { document.getElementById("r").innerHTML = s; }, svg);
  const f = `${dir}/t${t.toFixed(2)}.png`;
  await page.screenshot({ path: f, clip: { x: 0, y: 0, width: S.W, height: S.H } });
  if (process.env.LUM === "1") console.log(f, "mean luminance %", execFileSync("convert", [f, "-colorspace", "Gray", "-format", "%[fx:mean*100]", "info:"]).toString());
}
await browser.close();
