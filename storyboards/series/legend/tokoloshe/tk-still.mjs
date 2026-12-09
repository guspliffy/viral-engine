// stills: node tk-still.mjs <outdir> <t | sID | sID@frac> ...   (env SUBS=0 for none; env SHEET=<out.jpg> also builds a labelled contact sheet; env COLS=7)
//   sID = the shot's key time (55 % into the shot, so the push and the acting show); sID@0.1 = 10 % into the shot; a bare number = seconds on the 1x timeline.
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { mkdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
const require = createRequire(resolve("tools/svg2d/render.mjs"));
const { chromium } = require("playwright");
const S = await import("./tk.mjs");
const [dir, ...args] = process.argv.slice(2); mkdirSync(dir, { recursive: true });
const browser = await chromium.launch(), page = await browser.newPage({ viewport: { width: S.W, height: S.H } });
await page.setContent(`<html><head>${S.HEAD}</head><body style="margin:0;overflow:hidden;background:#000"><div id="r"></div></body></html>`);
await page.evaluate(() => document.fonts.ready);
const files = [];
for (const a of args) {
  let t, name;
  if (a[0] === "s") { const [id, fr = "0.55"] = a.slice(1).split("@"), sh = S.TIMELINE.find((q) => q.id === id); if (!sh) throw new Error("no shot " + id); t = Math.min(sh.end - 0.02, sh.at + (sh.end - sh.at) * +fr); name = `s${id}${fr === "0.55" ? "" : "@" + fr}`; }
  else { t = +a; name = `t${t.toFixed(2)}`; }
  const svg = process.env.SUBS === "0" ? (() => { const p = S.parts(t); return p.pic + "</svg>"; })() : S.draw(t);
  await page.evaluate((s) => { document.getElementById("r").innerHTML = s; }, svg);
  const f = `${dir}/${name}.png`; await page.screenshot({ path: f, clip: { x: 0, y: 0, width: S.W, height: S.H } }); files.push([f, `${name} t${t.toFixed(2)}`]);
  console.log(name, t.toFixed(2));
}
if (process.env.SHEET) {
  const cols = process.env.COLS || "7";
  execFileSync("montage", ["-background", "#16141c", "-fill", "#ffe8c8", "-pointsize", "20", "-geometry", "270x480+4+4", "-tile", `${cols}x`, ...files.flatMap(([f, l]) => ["-label", l, f]), "-quality", "85", process.env.SHEET]);
  console.log("sheet", process.env.SHEET);
}
await browser.close();
