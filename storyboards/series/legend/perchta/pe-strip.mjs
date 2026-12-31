// 12 fps strips (subtitles on): node storyboards/series/legend/perchta/pe-strip.mjs <outdir> <shot id | t0-t1>...   [env FPS=12 COLS=12 TW=270]
// "3" = shot 3's whole range, "5.2-7" = a time window. Writes <outdir>/strip-<id>.jpg
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { mkdirSync, rmSync } from "node:fs";
import { execFileSync } from "node:child_process";
const require = createRequire(resolve("tools/svg2d/render.mjs"));
const { chromium } = require("playwright");
const S = await import("./pe.mjs");
const [dir, ...ids] = process.argv.slice(2); mkdirSync(dir, { recursive: true });
const fps = +(process.env.FPS || 12), cols = +(process.env.COLS || 12), tw = +(process.env.TW || 270), th = Math.round(tw * 16 / 9);
const browser = await chromium.launch(), page = await browser.newPage({ viewport: { width: S.W, height: S.H } });
await page.setContent(`<html><head>${S.HEAD}</head><body style="margin:0;overflow:hidden;background:#000"><div id="r"></div></body></html>`);
await page.evaluate(() => document.fonts.ready);
for (const id of ids) {
  let a, b; if (/^[\d.]+-[\d.]+$/.test(id)) [a, b] = id.split("-").map(Number); else { const sh = S.TIMELINE.find((s) => s.id === id); if (!sh) throw new Error("no shot " + id); a = sh.at; b = sh.end; }
  const tmp = `${dir}/.tmp-${id}`; mkdirSync(tmp, { recursive: true }); const files = [];
  for (let t = a, i = 0; t < b - 0.01; t += 1 / fps, i++) {
    await page.evaluate((s) => { document.getElementById("r").innerHTML = s; }, S.draw(t));
    const f = `${tmp}/f${String(i).padStart(3, "0")}.png`; await page.screenshot({ path: f, clip: { x: 0, y: 0, width: S.W, height: S.H } }); files.push(f);
  }
  execFileSync("montage", [...files, "-geometry", `${tw}x${th}+2+2`, "-tile", `${cols}x`, "-background", "#222", "-quality", "82", `${dir}/strip-${id}.jpg`]);
  rmSync(tmp, { recursive: true, force: true });
  console.log(id, files.length, "frames", a.toFixed(2) + "-" + b.toFixed(2));
}
await browser.close();
