// one strip sheet per shot (subtitles on): MAL_PARTIAL=1 node mal-strip.mjs <sID> <outdir> [fps 12]   [env COLS=12 TW=270 SUBS=0]
// -> <outdir>/shot-<sID>.jpg, every tile labelled with its time on the 1x timeline.
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { mkdirSync, rmSync } from "node:fs";
import { execFileSync } from "node:child_process";
const require = createRequire(resolve("tools/svg2d/render.mjs"));
const { chromium } = require("playwright");
const S = await import("./malloy.mjs");
const [id, dir, fpsArg] = process.argv.slice(2); if (!id || !dir) throw new Error("usage: mal-strip.mjs <sID> <outdir> [fps]");
mkdirSync(dir, { recursive: true });
const fps = +(fpsArg || process.env.FPS || 12), cols = +(process.env.COLS || 12), tw = +(process.env.TW || 270), th = Math.round(tw * 16 / 9);
const sh = S.TIMELINE.find((s) => s.id === id.replace(/^s/, "")); if (!sh) throw new Error("no shot " + id);
const browser = await chromium.launch(), page = await browser.newPage({ viewport: { width: S.W, height: S.H } });
await page.setContent(`<html><head>${S.HEAD}</head><body style="margin:0;overflow:hidden;background:#000"><div id="r"></div></body></html>`);
await page.evaluate(() => document.fonts.ready);
const tmp = `${dir}/.tmp-${sh.id}`; mkdirSync(tmp, { recursive: true }); const files = [];
for (let t = sh.at, i = 0; t < sh.end - 0.01; t += 1 / fps, i++) {
  const svg = process.env.SUBS === "0" ? S.parts(t).pic + "</svg>" : S.draw(t);
  await page.evaluate((s) => { document.getElementById("r").innerHTML = s; }, svg);
  const f = `${tmp}/f${String(i).padStart(3, "0")}.png`; await page.screenshot({ path: f, clip: { x: 0, y: 0, width: S.W, height: S.H } }); files.push([f, t.toFixed(2)]);
}
execFileSync("montage", ["-fill", "#ffe8c8", "-pointsize", "16", "-geometry", `${tw}x${th}+2+2`, "-tile", `${cols}x`, "-background", "#222", ...files.flatMap(([f, l]) => ["-label", l, f]), "-quality", "82", `${dir}/shot-${sh.id}.jpg`]);
rmSync(tmp, { recursive: true, force: true });
console.log(sh.id, files.length, "frames", sh.at.toFixed(2) + "-" + sh.end.toFixed(2), `${dir}/shot-${sh.id}.jpg`);
await browser.close();
