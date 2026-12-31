// Prop shelf sheet: one tile per prop (270 x 480 of a 1080 x 1920 frame), the prop in rest pose, up to 1100 x 420 px, at mood 0 (left half) and 0.8 (right half), on a mid grey card.
//   node tools/svg2d/lib/folklore/props/sheet.mjs [--out <dir>]   -> <out>/prop-shelf.png ; prints one line per prop; exit 1 if a prop throws or draws blank.
import { createRequire } from "node:module";
import { mkdirSync } from "node:fs";
import { PROPS } from "./index.mjs";

const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const OUT = arg("--out", "/mnt/project-files/videos/folklore-legend/base-v2/proof"), TW = 270, TH = 480, LAB = 34, COLS = 8;
const { chromium } = createRequire("/home/user/viral-engine/x.js")("playwright");
const b = await chromium.launch(), page = await b.newPage({ viewport: { width: TW, height: TH } });
const tiles = [], fails = [];
for (const p of PROPS) {
  let body = "";
  try {
    const k = Math.min(1100 / p.size.len, 420 / p.size.w), y = p.anchor === "top" ? 410 : p.anchor === "base" ? 1510 : 960;   // up to 1100 px long, 420 px wide: the shelf shows shape, not the video's scale
    for (const [i, th] of [[0, 0], [1, 0.8]]) { p.look.resetIds(); body += `<g clip-path="inset(0)">${p.draw({ x: 270 + i * 540, y, k, t: 1 }, { threat: th, dawn: 0 })}</g>`; }
  } catch (e) { fails.push(`${p.id}: throws ${String(e.message).slice(0, 120)}`); continue; }
  await page.setContent(`<body style="margin:0"><svg xmlns="http://www.w3.org/2000/svg" width="${TW}" height="${TH}" viewBox="0 0 1080 1920"><rect width="1080" height="1920" fill="#ff00ff"/>${body}</svg></body>`);
  const bare = await page.screenshot();
  const frac = await page.evaluate(async (b64) => { const im = new Image(); im.src = "data:image/png;base64," + b64; await im.decode(); const c = document.createElement("canvas"); c.width = im.width; c.height = im.height;
    const x = c.getContext("2d"); x.drawImage(im, 0, 0); const d = x.getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (!(d[i] > 250 && d[i + 1] < 5 && d[i + 2] > 250)) n++; return n / (d.length / 4); }, bare.toString("base64"));
  if (frac < 0.002) fails.push(`${p.id}: blank`);
  await page.setContent(`<body style="margin:0"><svg xmlns="http://www.w3.org/2000/svg" width="${TW}" height="${TH}" viewBox="0 0 1080 1920"><rect width="1080" height="1920" fill="#6a6470"/>${body}</svg></body>`);
  tiles.push({ p, png: await page.screenshot() }); console.log(`${p.id.padEnd(16)} ${(frac * 100).toFixed(1)} %`);
}
const cols = Math.min(COLS, tiles.length), rows = Math.ceil(tiles.length / cols), Wd = cols * (TW + 8) + 8, Ht = rows * (TH + LAB + 8) + 8;
const cells = tiles.map((t, i) => { const x = 8 + (i % cols) * (TW + 8), y = 8 + Math.floor(i / cols) * (TH + LAB + 8);
  return `<img src="data:image/png;base64,${t.png.toString("base64")}" style="position:absolute;left:${x}px;top:${y}px;width:${TW}px;height:${TH}px"><div style="position:absolute;left:${x}px;top:${y + TH + 2}px;width:${TW}px;font:12px/14px sans-serif;color:#ddd">${t.p.id}<br>${t.p.video}</div>`; }).join("");
const p2 = await b.newPage({ viewport: { width: Wd, height: Ht } });
await p2.setContent(`<body style="margin:0;background:#222"><div style="position:relative;width:${Wd}px;height:${Ht}px">${cells}</div></body>`);
mkdirSync(OUT, { recursive: true }); await p2.screenshot({ path: `${OUT}/prop-shelf.png` }); await b.close(); console.log(`${OUT}/prop-shelf.png`);
if (fails.length) { console.log("FAIL\n" + fails.join("\n")); process.exit(1); }
console.log(`OK: ${tiles.length} props draw, none blank`);
