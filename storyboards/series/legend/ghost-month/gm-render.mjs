// One export with subtitles (Jonny 28 Nov: one subtitled version only), silent picture; the mix goes on in tg-pack.sh.
//   node storyboards/series/legend/tiger-door/tg-render.mjs <out.mp4> [--from s --to s] [--stills t1,t2,.. --dir d]
import { createRequire } from "node:module";
import { spawn } from "node:child_process";
import { resolve } from "node:path";
import { mkdirSync, writeFileSync } from "node:fs";
const require = createRequire(resolve("tools/svg2d/render.mjs"));
const { chromium } = require("playwright");
const S = await import("./gm.mjs");
const [out, ...rest] = process.argv.slice(2);
const opt = (k, d) => { const i = rest.indexOf(k); return i >= 0 ? rest[i + 1] : d; };
const browser = await chromium.launch(), page = await browser.newPage({ viewport: { width: S.W, height: S.H } });
await page.setContent(`<html><head>${S.HEAD}</head><body style="margin:0;overflow:hidden;background:#000"><div id="r"></div></body></html>`);
await page.evaluate(() => document.fonts.ready);
const shot = async (svg) => { await page.evaluate((s) => { document.getElementById("r").innerHTML = s; }, svg); return page.screenshot({ type: "png", clip: { x: 0, y: 0, width: S.W, height: S.H } }); };
if (opt("--stills")) {
  const dir = opt("--dir", "out/legend-ghost/stills"); mkdirSync(dir, { recursive: true });
  const ts = opt("--stills") === "shots" ? S.TIMELINE.map((s) => +((s.at + s.end) / 2).toFixed(2)) : opt("--stills").split(",").map(Number);
  for (const t of ts) { const p = S.parts(t); writeFileSync(`${dir}/${t.toFixed(2).padStart(6, "0")}.png`, await shot(p.pic + (rest.includes("--nocap") ? "" : p.cap) + "</svg>")); }
  console.log("stills", ts.length, dir); await browser.close(); process.exit(0);
}
const f0 = Math.round(+opt("--from", 0) * S.FPS), f1 = Math.min(Math.round(S.DUR * S.FPS), Math.round(+opt("--to", 1e9) * S.FPS));
const enc = spawn("ffmpeg", ["-v", "error", "-y", "-f", "image2pipe", "-framerate", String(S.FPS), "-i", "-", "-c:v", "libx264", "-preset", "medium", "-crf", "17", "-pix_fmt", "yuv420p", out], { stdio: ["pipe", "inherit", "inherit"] });
const put = async (b) => { if (!enc.stdin.write(b)) await new Promise((r) => enc.stdin.once("drain", r)); };
const t0 = Date.now();
for (let f = f0; f < f1; f++) { const p = S.parts(f / S.FPS); await put(await shot(p.pic + p.cap + "</svg>")); if (f % 300 === 0) console.log("frame", f, "/", f1, ((Date.now() - t0) / 1000).toFixed(0) + "s"); }
enc.stdin.end(); await new Promise((r) => enc.on("close", r));
console.log("done", ((Date.now() - t0) / 1000).toFixed(0) + "s"); await browser.close();
