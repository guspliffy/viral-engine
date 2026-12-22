// Proof of legend-dr-scene-ride.mjs (shots 1-10, 25). Run from the repo root:
//   node <this> sheet | hero | strip <t0> <n> [name] [crop x,y,w,h] | one <t> [width] | kb          -> scratch, and sheets go to the director's folder
//   It is also a board for the gates (draw, TIMELINE of my shots): node tools/svg2d/limbgate.mjs <this>; node tools/svg2d/headcheck.mjs <this>
import { createRequire } from "node:module"; import fs from "node:fs"; import { pathToFileURL } from "node:url";
import * as B from "../board.mjs"; import * as DR from "../../../../../tools/svg2d/lib/legend-dr-look.mjs"; import * as SR from "../../../../../tools/svg2d/lib/legend-dr-scene-ride.mjs";
export const W = 1080, H = 1920, FPS = 30, DUR = B.DUR, MINE = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 25];
export const TIMELINE = B.TIMELINE.filter((s) => MINE.includes(+s.id.slice(1))).map((s) => ({ ...s, end: Math.min(s.end, 90) }));
export const draw = (t) => B.draw(t), parts = (t) => B.parts(t), probe = (t) => B.probe(t);
const OUT = process.env.OUT || "/tmp/claude-0/-home-user/263b45eb-2b3b-5d1c-bf17-7af86a3df789/scratchpad", SHEETS = "/mnt/project-files/videos/folklore-legend/dark-river/sheets", REF = "storyboards/series/legend/dark-river/design/ref";
const TS = [0, 1.3, 2.4, 2.7, 3.9, 4.9, 5.6, 6.6, 8.3, 9.2, 9.8, 11.0, 11.75, 12.4, 14.1, 14.8, 15.4, 16.7, 17.3, 18.7, 19.9, 20.6, 21.7, 23.3, 24.2, 24.62, 24.95, 25.7, 26.45, 27.1, 27.5, 27.84, 28.6, 29.0, 29.7, 30.2, 86.35, 87.8, 89.3, 89.97];
let br, page; async function shot(svg, w, h, file) { if (!br) { const { chromium } = createRequire(import.meta.url)(process.env.PW || "/opt/node-tools/node_modules/playwright"); br = await chromium.launch(); page = await br.newPage(); } await page.setViewportSize({ width: w, height: h }); await page.setContent(`<style>*{margin:0}svg{display:block}</style><svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">${svg}</svg>`); await page.screenshot({ path: file, type: "jpeg", quality: 88 }); return file; }
const cell = (t, x, y, w, h, vb = "0 0 1080 1920", i = 0) => { const s = B.draw(t).replace(/^<svg [^>]*>/, "").replace(/<\/svg>$/, ""); return `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${vb}">${s.replace(/((?:id|href)="#?|url\(#)([a-zA-Z])/g, `$1c${i}_$2`)}</svg><text x="${x + 6}" y="${y + 18}" font-size="15" fill="#fff" font-family="sans-serif">${t}</text>`; };
async function grid(ts, cols, cw, file, vb, hr = 16 / 9) { const ch = Math.round(cw * hr); const files = []; let s = ""; for (let i = 0; i < ts.length; i++) { s += `<image href="data:image/jpeg;base64,${fs.readFileSync(await shot(cell(ts[i], 0, 0, cw - 3, ch - 3, vb), cw - 3, ch - 3, `${OUT}/_c.jpg`)).toString("base64")}" x="${(i % cols) * cw}" y="${Math.floor(i / cols) * ch}" width="${cw - 3}" height="${ch - 3}"/>`; } return shot(s, cols * cw, Math.ceil(ts.length / cols) * ch, file); }
const send = (f) => { if (fs.existsSync(SHEETS)) fs.copyFileSync(f, `${SHEETS}/${f.split("/").pop()}`); console.log(f); };
async function main() {
  const [what = "sheet", ...r] = process.argv.slice(2);
  if (what === "sheet") { const ts = r[0] ? r[0].split(",").map(Number) : TS; send(await grid(ts, r[0] ? Math.min(ts.length, 5) : 10, r[0] ? 230 : 120, `${OUT}/scene-ride${r[0] ? "-part" : ""}.jpg`)); }
  if (what === "one") { const w = +(r[1] ?? 540); console.log(await shot(cell(+r[0], 0, 0, w, Math.round(w * 16 / 9)), w, Math.round(w * 16 / 9), `${OUT}/one.jpg`)); }
  if (what === "hero") for (const [t, k, n] of [[0, "key-I1-v2", "1"], [86.35, "key-I8", "25"]]) { const b = fs.readFileSync(`${REF}/${k}.jpg`).toString("base64"); send(await shot(cell(t, 0, 0, 597, 1062) + `<image href="data:image/jpeg;base64,${b}" x="600" width="597" height="1062"/>`, 1197, 1062, `${OUT}/scene-ride-hero-${n}.jpg`)); }
  if (what === "strip") { const [t0, n = 10, name = "strip", crop] = r, ts = Array.from({ length: +n }, (_, i) => Math.round((+t0 + i / 12) * 1000) / 1000), c = crop?.split(",").map(Number); send(await grid(ts, 5, 236, `${OUT}/scene-ride-${name}.jpg`, c?.join(" "), c ? c[3] / c[2] : 16 / 9)); }
  if (what === "kb") for (const t of TS) console.log(t, Math.round(B.draw(t).length / 1024));
  await br?.close();
}
if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) await main();
