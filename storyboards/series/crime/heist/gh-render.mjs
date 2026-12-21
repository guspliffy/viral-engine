// The Gardner heist rough draft 1: silent picture with word-by-word captions (the mix goes on in gh-make.sh). Copy of villisca/vl-render.mjs, board path changed.
//   node storyboards/series/crime/heist/gh-render.mjs <out.mp4> [--from s --to s] [--stills shots|t1,t2,..|id,id:dt --dir d] [--nocap]
//   --stills: seconds (board time), "shots" (the middle of every shot) or shot ids ("3b" = its middle, "3b:0.4" = 0.4 s into it)
import { createRequire } from "node:module";
import { spawn } from "node:child_process";
import { resolve } from "node:path";
import { mkdirSync, writeFileSync } from "node:fs";
const require = createRequire(resolve("tools/svg2d/render.mjs"));
const { chromium } = require("playwright");
const S = await import("./heist.mjs");
const [out, ...rest] = process.argv.slice(2);
const opt = (k, d) => { const i = rest.indexOf(k); return i >= 0 ? rest[i + 1] : d; };
// Frames are big SVG: the tab's memory grows until Chromium kills it ("Target crashed"). So a fresh page every 150 frames, and a crashed frame is
// retried on a new browser (up to 3 times) instead of failing the shard.
let browser = await chromium.launch(), page = null, used = 0;
const newPage = async () => { if (page) await page.close().catch(() => {}); page = await browser.newPage({ viewport: { width: S.W, height: S.H } }); used = 0;
  await page.setContent(`<html><head>${S.HEAD}</head><body style="margin:0;overflow:hidden;background:#000"><div id="r"></div></body></html>`); await page.evaluate(() => document.fonts.ready); };
await newPage();
const shot1 = async (svg) => { if (++used > 150) await newPage(); await page.evaluate((s) => { document.getElementById("r").innerHTML = s; }, svg); return page.screenshot({ type: "png", clip: { x: 0, y: 0, width: S.W, height: S.H } }); };
const shot = async (svg) => { for (let k = 0; ; k++) { try { return await shot1(svg); } catch (e) { if (k >= 2) throw e; console.log("page crashed, new browser:", String(e).slice(0, 80)); await browser.close().catch(() => {}); browser = await chromium.launch(); page = null; await newPage(); } } };
if (opt("--stills")) {
  const dir = opt("--dir", "out/heist-stills"); mkdirSync(dir, { recursive: true });
  const tok = (s) => { if (/^[0-9.]+$/.test(s)) return +s; const [id, dt] = s.split(":"), x = S.TIMELINE.find((q) => q.id === id); if (!x) throw new Error("no shot " + id); return dt != null ? +(x.at + +dt).toFixed(2) : +((x.at + x.end) / 2).toFixed(2); };
  const ts = opt("--stills") === "shots" ? S.TIMELINE.map((s) => +((s.at + s.end) / 2).toFixed(2)) : opt("--stills").split(",").map(tok);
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
