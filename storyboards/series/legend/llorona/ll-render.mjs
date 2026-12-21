// Sharded silent frame render of one cut (captions burned in). The mix (ll-mix.mjs) adds the sound.
//   node storyboards/series/legend/llorona/ll-render.mjs long|short <out.mp4> [--shards 4] [--from f --to f]
// Gate: framecheck on probe(T) of the cut first (FAIL stops). Each cut has its own timeline (ll.mjs draw(T, short)); frame f is time f / 30.
import { createRequire } from "node:module";
import { spawn } from "node:child_process";
import { resolve } from "node:path";
import { writeFileSync, mkdirSync } from "node:fs";
const require = createRequire(resolve("tools/svg2d/render.mjs"));
const S = await import("./ll.mjs");
const a = process.argv.slice(2), cut = a[0], out = a[1], opt = (k, d) => { const i = a.indexOf(k); return i >= 0 ? +a[i + 1] : d; };
const SHORT = cut === "short", NF = SHORT ? S.SHORT_FRAMES : Math.round(S.DUR * S.FPS);
const Tof = (f) => f / S.FPS;
if (a.includes("--child")) {
  const { chromium } = require("playwright"), f0 = opt("--from", 0), f1 = opt("--to", NF);
  const browser = await chromium.launch(), page = await browser.newPage({ viewport: { width: S.W, height: S.H } });
  await page.setContent(`<html><head>${S.HEAD}</head><body style="margin:0;overflow:hidden;background:#000"><div id="r"></div></body></html>`);
  await page.evaluate(() => document.fonts.ready);
  const ff = spawn("ffmpeg", ["-v", "error", "-y", "-f", "image2pipe", "-framerate", String(S.FPS), "-i", "-", "-c:v", "libx264", "-preset", "medium", "-crf", "17", "-pix_fmt", "yuv420p", out], { stdio: ["pipe", "inherit", "inherit"] });
  for (let f = f0; f < f1; f++) {
    await page.evaluate((s) => { document.getElementById("r").innerHTML = s; }, S.draw(Tof(f), SHORT));
    const buf = await page.screenshot({ type: "png", clip: { x: 0, y: 0, width: S.W, height: S.H } });
    if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once("drain", r));
  }
  ff.stdin.end(); await new Promise((r) => ff.on("close", r)); await browser.close(); process.exit(0);
}
if (!a.includes("--nogate")) {
  const { checkScene, report } = await import("../../../../tools/svg2d/framecheck.mjs"), r = report(checkScene(SHORT ? { probe: (t) => S.probe(t, true), DUR: S.SHORT_DUR, LINES: S.LINES_S } : S), "ll.mjs " + cut);
  console.log(r.text); if (r.fail) { console.log("render: STOP, framecheck FAIL"); process.exit(1); }
}
const N = opt("--shards", 4), t0 = Date.now(), dir = out.replace(/\.mp4$/, "") + "-parts"; mkdirSync(dir, { recursive: true });
const per = Math.ceil(NF / N), parts = [];
await Promise.all(Array.from({ length: N }, (_, i) => { const f0 = i * per, f1 = Math.min(NF, f0 + per), p = `${dir}/p${i}.mp4`; parts.push(p); return new Promise((res) => spawn("node", [new URL(import.meta.url).pathname, cut, p, "--child", "--from", f0, "--to", f1], { stdio: "inherit" }).on("close", res)); }));
writeFileSync(`${dir}/list.txt`, parts.map((p) => `file '${resolve(p)}'`).join("\n"));
await new Promise((r) => spawn("ffmpeg", ["-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", `${dir}/list.txt`, "-c", "copy", out], { stdio: "inherit" }).on("close", r));
console.log(`wrote ${out}: ${NF} frames, ${((Date.now() - t0) / 1000).toFixed(0)} s`);
