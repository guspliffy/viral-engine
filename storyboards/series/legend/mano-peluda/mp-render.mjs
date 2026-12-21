// One pass, two silent picture exports (same frames; the subtitle layer only where a caption shows):
//   node storyboards/series/legend/mano-peluda/mp-render.mjs <out-subs.mp4> <out-nosubs.mp4> [--from s --to s]
import { createRequire } from "node:module";
import { spawn } from "node:child_process";
import { resolve } from "node:path";
const require = createRequire(resolve("tools/svg2d/render.mjs"));
const { chromium } = require("playwright");
const S = await import("./mp.mjs");
const [outA, outB, ...rest] = process.argv.slice(2);
const opt = (k, d) => { const i = rest.indexOf(k); return i >= 0 ? +rest[i + 1] : d; };
const f0 = Math.round(opt("--from", 0) * S.FPS), f1 = Math.min(Math.round(S.DUR * S.FPS), Math.round(opt("--to", 1e9) * S.FPS));
let browser, page;
const open = async () => {
  if (browser) await browser.close().catch(() => {});
  browser = await chromium.launch(); page = await browser.newPage({ viewport: { width: S.W, height: S.H } });
  await page.setContent(`<html><head>${S.HEAD}</head><body style="margin:0;overflow:hidden;background:#000"><div id="r"></div></body></html>`);
  await page.evaluate(() => document.fonts.ready);
};
await open();
// A renderer crash (memory pressure on a busy box) relaunches the browser and retries the same frame.
const shot = async (svg) => {
  for (let k = 0; ; k++) {
    try { await page.evaluate((s) => { document.getElementById("r").innerHTML = s; }, svg); return await page.screenshot({ type: "png", clip: { x: 0, y: 0, width: S.W, height: S.H } }); }
    catch (e) { if (k >= 4) throw e; console.log("renderer lost, relaunch", k + 1, String(e.message).split("\n")[0]); await open(); }
  }
};
const enc = (o) => spawn("ffmpeg", ["-v", "error", "-y", "-f", "image2pipe", "-framerate", String(S.FPS), "-i", "-", "-c:v", "libx264", "-preset", "medium", "-crf", "17", "-pix_fmt", "yuv420p", o], { stdio: ["pipe", "inherit", "inherit"] });
const A = enc(outA), B = enc(outB), put = async (p, b) => { if (!p.stdin.write(b)) await new Promise((r) => p.stdin.once("drain", r)); };
const t0 = Date.now();
for (let f = f0; f < f1; f++) {
  const p = S.parts(f / S.FPS), bufB = await shot(p.pic + "</svg>");
  await put(B, bufB);
  await put(A, p.cap ? await shot(p.pic + p.cap + "</svg>") : bufB);
  if (f % 300 === 0) console.log("frame", f, "/", f1, ((Date.now() - t0) / 1000).toFixed(0) + "s");
}
A.stdin.end(); B.stdin.end();
await Promise.all([A, B].map((p) => new Promise((r) => p.on("close", r))));
console.log("done", ((Date.now() - t0) / 1000).toFixed(0) + "s");
await browser.close();
