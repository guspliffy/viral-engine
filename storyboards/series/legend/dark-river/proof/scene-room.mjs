// Proof of legend-dr-scene-room.mjs. Run from the repo root: node <this> <outdir> sheet | key | strip:<t0>:<name> | at:<t,t,..>[:w]
// Also a "board" for the gates (limbgate / headcheck): exports draw + TIMELINE with every framing as its own shot.
import { createRequire } from "node:module"; import fs from "node:fs"; import path from "node:path"; import { pathToFileURL } from "node:url";
import * as B from "../board.mjs";
export const W = 1080, H = 1920, FPS = 30, DUR = B.DUR, HEAD = B.HEAD;
export const TIMELINE = [["S16A", 45.6, 47.2], ["S17A", 49.6, 50.7], ["S17B", 50.7, 53.1], ["S18A", 53.1, 54.9], ["S18C", 56.8, 58.6], ["S19", 58.6, 63.1], ["S20", 63.1, 69.6], ["S23A", 78.9334, 81.9333], ["S23B", 81.9334, 83.6666]].map(([id, at, end]) => ({ id, at, end }));
export const draw = (t) => B.draw(t), parts = B.parts, probe = B.probe;
const SHEET = [45.62, 46.2, 47.05, 49.95, 50.62, 51.2, 52.2, 53.75, 54.7, 57.1, 57.95, 58.9, 60.2, 62.8, 63.8, 65.0, 66.1, 67.1, 68.3, 69.35, 79.5, 80.3, 81.4, 82.1, 83.3];
if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const { chromium } = createRequire(import.meta.url)("/opt/node-tools/node_modules/playwright"), out = process.argv[2], what = process.argv[3] ?? "sheet"; fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch(), pg = await b.newPage(), uniq = (s, i) => s.replace(/id="([^"]+)"/g, `id="f${i}_$1"`).replace(/url\(#([^)]+)\)/g, `url(#f${i}_$1)`).replace(/href="#([^"]+)"/g, `href="#f${i}_$1"`);
  async function grid(ts, w, cols, file, extra = "") {
    const h = Math.round(w * 16 / 9); let html = HEAD, mx = 0;
    ts.forEach((t, i) => { const s = draw(t); mx = Math.max(mx, s.length); html += `<div style="position:absolute;left:${(i % cols) * (w + 3)}px;top:${Math.floor(i / cols) * (h + 3)}px;width:${w}px;height:${h}px;overflow:hidden">${uniq(s, i).replace(/width="1080" height="1920"/, `width="${w}" height="${h}"`)}<b style="position:absolute;left:3px;top:2px;font:11px sans-serif;color:#fff">${t.toFixed(2)}</b></div>`; });
    await pg.setViewportSize({ width: cols * (w + 3) + (extra ? w : 0), height: Math.ceil(ts.length / cols) * (h + 3) }); await pg.setContent(`<body style="margin:0;background:#000">${html}${extra}`); await pg.waitForTimeout(200); await pg.screenshot({ path: path.join(out, file), type: "jpeg", quality: 84 }); console.log(file, "max", Math.round(mx / 1024), "KB");
  }
  const [cmd, a, c] = what.split(":");
  if (cmd === "sheet") await grid(SHEET, 163, 7, "scene-room.jpg");
  if (cmd === "at") { const ts = a.split(",").map(Number); await grid(ts, +(c ?? 390), Math.min(ts.length, 3), "at.jpg"); }
  if (cmd === "strip") await grid(Array.from({ length: 10 }, (_, i) => +a + i / 12), 236, 5, `scene-room-strip-${c}.jpg`);
  if (cmd === "fine") await grid(Array.from({ length: 15 }, (_, i) => +a + i / 30), 236, 5, `fine-${c}.jpg`);
  if (cmd === "key") await grid([51.95], 540, 1, "scene-room-key.jpg", `<img src="data:image/jpeg;base64,${fs.readFileSync("storyboards/series/legend/dark-river/design/ref/key-I6.jpg").toString("base64")}" style="position:absolute;left:543px;top:0;width:540px">`);
  await b.close();
}
