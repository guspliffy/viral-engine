// Hand of Glory shot sheet: frames of board.mjs for some shots, captions on, labelled. No render, no mp4.
//   HOG_SLICE=p1a node storyboards/series/legend/hand-of-glory/proof/shots-sheet.mjs 1,2 [--per 5] [--out <png>]
// HOG_SLICE loads only your slice (other builders' slices may be mid-edit). Writes proof/shots-<ids>.png (1200 px wide: look at it once)
// and prints per shot: frames, CAPFACE = probe faces inside the caption band (y 200-640) while a caption shows.
import { createRequire } from "node:module"; import { writeFileSync, readFileSync } from "node:fs";
const require = createRequire(import.meta.url);
let chromium; try { ({ chromium } = require("playwright")); } catch { ({ chromium } = require("/opt/node-tools/node_modules/playwright")); }
const a = process.argv.slice(2), ids = String(a[0] ?? "").split(","), o = { per: 5, out: null };
for (let i = 1; i < a.length; i++) if (a[i].startsWith("--")) o[a[i].slice(2)] = a[++i];
const DIR = "storyboards/series/legend/hand-of-glory", B = await import("../board.mjs");
const shots = JSON.parse(readFileSync(`${DIR}/timing.json`, "utf8")).shots.filter((s) => ids.includes(String(s.shot))), per = +o.per;
const browser = await chromium.launch(), pg = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
const cw = Math.floor(1200 / per), ch = Math.round(cw * 1920 / 1080), cells = [];
for (const s of shots) {
  let capface = 0;
  for (let i = 0; i < per; i++) {
    const t = +(s.t0 + (s.dur - 0.04) * (per === 1 ? 0.5 : i / (per - 1)) + (i === 0 ? 0.02 : 0)).toFixed(3);
    const svg = B.draw(t), pr = B.probe(t);
    if (pr.caption) capface += pr.faces.filter((f) => f.y > 200 && f.y < 640).length;
    await pg.setContent(`<body style="margin:0;background:#000">${svg}</body>`);
    cells.push({ b64: (await pg.screenshot({ type: "jpeg", quality: 80 })).toString("base64"), lab: `${s.shot} @${t.toFixed(2)}` });
  }
  console.log(`shot ${s.shot} ${s.t0}-${s.t1}: ${per} frames, CAPFACE ${capface}`);
}
const rows = Math.ceil(cells.length / per), html = `<body style="margin:0;background:#111;width:${per * cw}px">` + cells.map((c) => `<div style="position:relative;display:inline-block;width:${cw}px;height:${ch}px"><img src="data:image/jpeg;base64,${c.b64}" style="width:${cw}px;height:${ch}px"/><span style="position:absolute;left:4px;top:2px;color:#fff;font:14px sans-serif;background:#0008">${c.lab}</span></div>`).join("") + "</body>";
const p2 = await browser.newPage({ viewport: { width: per * cw, height: rows * ch } }); await p2.setContent(html);
const out = o.out ?? `${DIR}/proof/shots-${ids.join("-")}.png`; writeFileSync(out, await p2.screenshot({ type: "png", fullPage: true })); await browser.close();
console.log("sheet", out, per * cw + "x" + rows * ch);
