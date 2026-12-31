// SB's stills: node storyboards/series/legend/dullahan/proof/scene-room.mjs <out.jpg> [--w 300] [--cols 6] [--key I4] t1 t2 ...   (from the repo root; frames come through board.mjs, KB printed)
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import * as BD from "../board.mjs";
// also a board of SB's shots only, for the gates: node tools/svg2d/limbgate.mjs storyboards/series/legend/dullahan/proof/scene-room.mjs
export const W = 1080, H = 1920, FPS = 30, HEAD = BD.HEAD, SUBS = BD.SUBS, DUR = BD.DUR, draw = BD.draw, TIMELINE = BD.TIMELINE.filter((s) => { const n = +s.id.slice(1); return n >= 13 && n <= 33 && n !== 23; }).map((s) => (s.id === "S20" ? { ...s, at: 46.1 } : s));
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
const a = process.argv.slice(2), out = a.shift(), opt = { w: 300, cols: 6, key: null, crop: null }, T = [];
while (a.length) { const v = a.shift(); if (v.startsWith("--")) opt[v.slice(2)] = a.shift(); else T.push(+v); }
const w = +opt.w, h = Math.round(w * 16 / 9), { chromium } = createRequire(import.meta.url)("playwright"), b = await chromium.launch(), pg = await b.newPage({ viewport: { width: w, height: h } }), cells = [];
if (opt.key) cells.push([readFileSync(new URL(`../design/ref/key-${opt.key}.jpg`, import.meta.url)).toString("base64"), "key " + opt.key]);
for (const t of T) { const s = BD.draw(t), kb = Math.round(s.length / 1024); if (/NaN|undefined/.test(s)) console.log(t, "NaN / undefined in the svg"); await pg.setContent(`<body style="margin:0"><style>svg{display:block}body>svg{width:${w}px;height:${h}px}</style>${BD.HEAD}${s}</body>`); await pg.evaluate(() => document.fonts.ready); cells.push([(await pg.screenshot({ type: "jpeg", quality: 90 })).toString("base64"), `${t} ${kb}K`]); }
const cols = Math.min(+opt.cols, cells.length), rows = Math.ceil(cells.length / cols), sh = await b.newPage({ viewport: { width: cols * (w + 4), height: rows * (h + 4) } });
await sh.setContent(`<body style="margin:0;background:#111;display:flex;flex-wrap:wrap;font:13px sans-serif;color:#fff">${cells.map(([u, l]) => `<div style="position:relative;margin:2px;width:${w}px;height:${h}px"><img src="data:image/jpeg;base64,${u}" width=${w} height=${h}><b style="position:absolute;left:2px;bottom:1px;background:#000a">${l}</b></div>`).join("")}</body>`);
await sh.evaluate(() => Promise.all([...document.images].map((i) => i.decode()))); await sh.screenshot({ path: out, type: "jpeg", quality: 86 }); await b.close(); console.log(out, cells.map((c) => c[1]).join(" | "));
}
