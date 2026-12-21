// Set bank contact sheets (T6). One tile per entry x view, 270 x 480 (the 1080 x 1920 frame at 1/4), the label id/view under it, a grey ghost person
// (a stock woman at each views[v].people spot: feet x, y and head height k) so the scale reads.
//   node tools/svg2d/lib/folklore/sets/bank/sheet.mjs [--video <video>] [--only <entry id>] [--cols 8] [--out <dir>]
//   -> <out>/set-bank.png (every entry; only when no --video / --only), <out>/set-bank-<video>.png (one per video)   out default /mnt/project-files/videos/folklore-legend/base-v2/proof
// CHECK (printed, exit 1 on a failure): every view draws at t = 0 and t = 2 without throwing; the bank draw alone (no ghost, on magenta) covers > 3 % non-background pixels.
// Each tile is rendered on its own (the looks reuse element ids; one shared page would mix their defs), then the sheets are composed from the tile PNGs.
import { createRequire } from "node:module";
import { mkdirSync } from "node:fs";
import { BANK } from "./index.mjs";
import { makeStock, drawStock, resetIds } from "../../stock/stock.mjs";
import { actor } from "../../stock/actions.mjs";

const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const OUT = arg("--out", "/mnt/project-files/videos/folklore-legend/base-v2/proof"), COLS = +arg("--cols", 8), ONLY = arg("--only", null), VIDEO = arg("--video", null);
const TW = 270, TH = 480, LAB = 34;
const entries = BANK.filter((e) => (!ONLY || e.id === ONLY) && (!VIDEO || e.video === VIDEO));
const GHOST = makeStock("woman", { owner: "ghost" }), GPOSE = actor(GHOST, { dir: 1 }).rest(0).pose;
const ghost = (people) => {
  resetIds(); let s = "";
  for (const [x, y, k] of people) { try { s += drawStock(GHOST, GPOSE, { x, y, k, yaw: 0, on: "floor" }); } catch (e) { /* a spot the stock cannot draw: no ghost */ } }
  return s ? `<g opacity="0.55" style="filter:grayscale(1)">${s}</g>` : "";
};
const root = (body, extra = "") => `<svg xmlns="http://www.w3.org/2000/svg" width="${TW}" height="${TH}" viewBox="0 0 1080 1920"><rect width="1080" height="1920" fill="#ff00ff"/>${body}${extra}</svg>`;
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");

const { chromium } = createRequire("/home/user/viral-engine/x.js")("playwright");
const browser = await chromium.launch(), page = await browser.newPage({ viewport: { width: TW, height: TH } });
const tiles = [], fails = [];
for (const e of entries) for (const v of Object.keys(e.views)) {
  const tag = `${e.id}/${v}`;
  let body;
  try { e.draw(v, 2); body = e.draw(v, 0); } catch (err) { fails.push(`${tag}: throws ${String(err.message).slice(0, 120)}`); tiles.push({ e, v, png: null }); continue; }
  await page.setContent(`<body style="margin:0;background:#ff00ff">${root(body, ghost(e.views[v].people))}</body>`);
  await page.evaluate(() => document.querySelectorAll("svg g[opacity='0.55']").forEach((g) => (g.style.display = "none")));
  const bare = await page.screenshot();
  const frac = await page.evaluate(async (b64) => {
    const im = new Image(); im.src = "data:image/png;base64," + b64; await im.decode();
    const c = document.createElement("canvas"); c.width = im.width; c.height = im.height; const x = c.getContext("2d"); x.drawImage(im, 0, 0);
    const d = x.getImageData(0, 0, c.width, c.height).data; let n = 0;
    for (let i = 0; i < d.length; i += 4) if (!(d[i] > 250 && d[i + 1] < 5 && d[i + 2] > 250)) n++;
    return n / (d.length / 4);
  }, bare.toString("base64"));
  await page.evaluate(() => document.querySelectorAll("svg g[opacity='0.55']").forEach((g) => (g.style.display = "")));
  const png = await page.screenshot();
  if (frac <= 0.03) fails.push(`${tag}: blank (${(frac * 100).toFixed(1)} % non-background)`);
  console.log(`${tag.padEnd(40)} ${(frac * 100).toFixed(0).padStart(3)} %  people ${e.views[v].people.length}`);
  tiles.push({ e, v, png, frac });
}
await browser.close();

async function sheet(list, file) {
  const cols = Math.min(COLS, list.length), rows = Math.ceil(list.length / cols), Wd = cols * (TW + 8) + 8, Ht = rows * (TH + LAB + 8) + 8;
  const cells = list.map((t, i) => { const x = 8 + (i % cols) * (TW + 8), y = 8 + Math.floor(i / cols) * (TH + LAB + 8);
    return (t.png ? `<img src="data:image/png;base64,${t.png.toString("base64")}" style="position:absolute;left:${x}px;top:${y}px;width:${TW}px;height:${TH}px">` : `<div style="position:absolute;left:${x}px;top:${y}px;width:${TW}px;height:${TH}px;background:#a33;color:#fff">FAILED</div>`)
      + `<div style="position:absolute;left:${x}px;top:${y + TH + 2}px;width:${TW}px;font:12px/14px sans-serif;color:#ddd;overflow:hidden;height:${LAB}px">${esc(t.e.id)}<br><b>${esc(t.v)}</b> &middot; ${t.e.views[t.v].people.length} spot${t.e.views[t.v].people.length === 1 ? "" : "s"}</div>`; }).join("");
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: Wd, height: Ht } });
  await p.setContent(`<body style="margin:0;background:#222"><div style="position:relative;width:${Wd}px;height:${Ht}px">${cells}</div></body>`);
  await p.waitForLoadState("load"); mkdirSync(OUT, { recursive: true }); await p.screenshot({ path: file }); await b.close(); console.log(file);
}
if (!ONLY && !VIDEO) await sheet(tiles, `${OUT}/set-bank.png`);
if (!ONLY) for (const vid of [...new Set(tiles.map((t) => t.e.video))]) await sheet(tiles.filter((t) => t.e.video === vid), `${OUT}/set-bank-${vid}.png`);
else await sheet(tiles, `${OUT}/set-bank-${ONLY}.png`);
if (fails.length) { console.log("FAIL\n" + fails.join("\n")); process.exit(1); }
console.log(`OK: ${tiles.length} tiles, every view draws at t = 0 and t = 2, none blank`);
