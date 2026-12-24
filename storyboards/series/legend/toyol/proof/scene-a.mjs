// One drop, one coin, proof of part A (SA): the board cut to shots 1, 2, 3, 5, 8, 9, 11, 13, 14, 34 for the gates, and the hero frames beside their keys. Run from the repo root.
//   gates:   node tools/svg2d/limbgate.mjs storyboards/series/legend/toyol/proof/scene-a.mjs      node tools/svg2d/headcheck.mjs storyboards/series/legend/toyol/proof/scene-a.mjs
//   sheets:  node storyboards/series/legend/toyol/proof/scene-a.mjs [out dir]      scene-key-i1 / i7.jpg + KB per shot + mean light and near-black per shot
import * as B from "../board.mjs";
import { shotIds } from "../../../../../tools/svg2d/lib/legend-toy-scene-a.mjs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { readFileSync, mkdirSync } from "node:fs";
let c0 = 0; const MAP = B.TIMELINE.filter((s) => shotIds.includes(s.id.replace(/^S0?/, ""))).map((s) => { const e = Math.min(s.end, 111.9), m = { id: s.id, at: c0, end: c0 + e - s.at, src: s.at }; c0 = m.end; return m; });
export const TIMELINE = MAP.map(({ id, at, end }) => ({ id, at, end })), DUR = c0;
export const HEAD = B.HEAD, W = B.W, H = B.H, FPS = B.FPS;
const src = (t) => { const s = MAP.find((q) => t >= q.at && t < q.end) ?? MAP.at(-1); return Math.min(s.src + t - s.at, s.src + s.end - s.at - 1e-4); };
export const draw = (t) => B.draw(src(t)), parts = (t) => B.parts(src(t)), probe = (t) => B.probe(src(t));
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const OUT = process.argv[2] ?? "/mnt/project-files/videos/folklore-legend/toyol/sheets", REF = "storyboards/series/legend/toyol/design/ref/", w = 560, h = Math.round(w * 16 / 9); mkdirSync(OUT, { recursive: true });
  const kb = {}; for (let t = 0.02; t < DUR; t += 0.15) { const p = parts(t); kb[p.shot] = Math.max(kb[p.shot] ?? 0, Math.round(p.pic.length / 1024)); } console.log("KB max per shot", JSON.stringify(kb));
  const { chromium } = createRequire(import.meta.url)("playwright"), b = await chromium.launch(), uri = {};
  const shot = async (t) => { const pg = await b.newPage({ viewport: { width: w, height: h } }); await pg.setContent(`<body style="margin:0"><style>svg{display:block}body>svg{width:${w}px;height:${h}px}</style>${B.HEAD}${B.draw(t)}</body>`); const u = (await pg.screenshot()).toString("base64"); await pg.close(); return u; };
  const p2 = await b.newPage({ viewport: { width: w * 2 + 6, height: h } });
  for (const [key, file, t] of [["i1", "key-i1-v2", 0], ["i7", "key-i7-mirrored", 111.3]]) {
    uri[key] = await shot(t); await p2.setContent(`<body style="margin:0;background:#111;display:flex;gap:6px"><img width=${w} height=${h} src="data:image/jpeg;base64,${readFileSync(`${REF}${file}.jpg`).toString("base64")}"><img width=${w} height=${h} src="data:image/png;base64,${uri[key]}"></body>`); await p2.evaluate(() => Promise.all([...document.images].map((i) => i.decode())));
    await p2.screenshot({ path: `${OUT}/scene-key-${key}.jpg`, type: "jpeg", quality: 88 }); console.log(`${OUT}/scene-key-${key}.jpg`, "t", t);
  }
  for (const s of MAP) { const u = await shot(s.src + (s.end - s.at) * .8), r = await p2.evaluate(async (u) => { const im = new Image(); im.src = "data:image/png;base64," + u; await im.decode(); const c = document.createElement("canvas"); c.width = 108; c.height = 192; const x = c.getContext("2d"); x.drawImage(im, 0, 0, 108, 192); const d = x.getImageData(0, 0, 108, 192).data; let a = 0, k = 0; for (let i = 0; i < d.length; i += 4) { const l = .299 * d[i] + .587 * d[i + 1] + .114 * d[i + 2]; a += l; if (l < 25) k++; } return [a / (d.length / 4) / 2.55, k / (d.length / 4) * 100]; }, u); console.log(s.id, `mean ${r[0].toFixed(0)} %  near-black ${r[1].toFixed(0)} %`); }
  await b.close();
}
