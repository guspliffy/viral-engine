// La Lechuza, proof of part A (SA): the board cut to shots 1-7b, 20, 21a, 22a for the gates, and the hero frames beside their keys. Run from the repo root.
//   gates:   node tools/svg2d/limbgate.mjs storyboards/series/legend/lechuza-redo/proof/scene-a.mjs      node tools/svg2d/headcheck.mjs storyboards/series/legend/lechuza-redo/proof/scene-a.mjs
//   sheets:  node storyboards/series/legend/lechuza-redo/proof/scene-a.mjs [out dir]      scene-key-I1 / I3.jpg + KB per shot
import * as B from "../board.mjs";
import { shotIds } from "../../../../../tools/svg2d/lib/legend-lz-scene-a.mjs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { readFileSync, mkdirSync } from "node:fs";
// the board's own clock with the other composers' shots cut out: each of ours keeps its id, the gap between 7b and 20 is closed
let c0 = 0; const MAP = B.TIMELINE.filter((s) => shotIds.includes(s.id.replace(/^S0?/, ""))).map((s) => { const m = { id: s.id, at: c0, end: c0 + s.end - s.at, src: s.at }; c0 = m.end; return m; });
export const TIMELINE = MAP.map(({ id, at, end }) => ({ id, at, end })), DUR = c0;
export const HEAD = B.HEAD, W = B.W, H = B.H, FPS = B.FPS;
const src = (t) => { const s = MAP.find((q) => t >= q.at && t < q.end) ?? MAP.at(-1); return Math.min(s.src + t - s.at, s.src + s.end - s.at - 1e-4); };
export const draw = (t) => B.draw(src(t)), parts = (t) => B.parts(src(t)), probe = (t) => B.probe(src(t));
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const OUT = process.argv[2] ?? "/mnt/project-files/videos/folklore-legend/lechuza-redo/sheets", REF = "storyboards/series/legend/lechuza-redo/design/ref/", w = 560, h = Math.round(w * 16 / 9); mkdirSync(OUT, { recursive: true });
  const kb = {}; for (let t = 0.02; t < DUR; t += 0.15) { const p = parts(t); kb[p.shot] = Math.max(kb[p.shot] ?? 0, Math.round(p.pic.length / 1024)); } console.log("KB max per shot", JSON.stringify(kb));
  const { chromium } = createRequire(import.meta.url)("playwright"), b = await chromium.launch();
  for (const [key, t] of [["I1", 0], ["I3", B.TIMELINE.find((s) => s.id === "S06").at + 2]]) {
    const pg = await b.newPage({ viewport: { width: w, height: h } }); await pg.setContent(`<body style="margin:0"><style>svg{display:block}body>svg{width:${w}px;height:${h}px}</style>${B.HEAD}${B.draw(t)}</body>`); const u = (await pg.screenshot()).toString("base64"); await pg.close();
    const p2 = await b.newPage({ viewport: { width: w * 2 + 6, height: h } }); await p2.setContent(`<body style="margin:0;background:#111;display:flex;gap:6px"><img width=${w} height=${h} src="data:image/jpeg;base64,${readFileSync(`${REF}key-${key}.jpg`).toString("base64")}"><img width=${w} height=${h} src="data:image/png;base64,${u}"></body>`); await p2.evaluate(() => Promise.all([...document.images].map((i) => i.decode())));
    await p2.screenshot({ path: `${OUT}/scene-key-${key}.jpg`, type: "jpeg", quality: 88 }); await p2.close(); console.log(`${OUT}/scene-key-${key}.jpg`, "t", t);
  }
  await b.close();
}
