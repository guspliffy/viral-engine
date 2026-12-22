// The Selkie's skin, proof of part B (CB): the board cut to shots 17-30 for the gates, and the hero frames beside their keys.   (run from the repo root)
//   gates:   node tools/svg2d/limbgate.mjs storyboards/series/legend/selkie/proof/scene-b.mjs      node tools/svg2d/headcheck.mjs storyboards/series/legend/selkie/proof/scene-b.mjs
//   sheets:  node storyboards/series/legend/selkie/proof/scene-b.mjs [out dir]      scene-key-I7.jpg, scene-key-I8.jpg + KB per shot
import * as B from "../board.mjs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { readFileSync, mkdirSync } from "node:fs";
export const TIMELINE = B.TIMELINE.filter((s) => parseInt(s.id.slice(1), 10) >= 17), START = TIMELINE[0].at, DUR = B.DUR;
export const HEAD = B.HEAD, W = B.W, H = B.H, FPS = B.FPS;
const at = (t) => Math.max(START, Math.min(t, DUR - 1e-4));
export const draw = (t) => B.draw(at(t)), parts = (t) => B.parts(at(t)), probe = (t) => B.probe(at(t));
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const OUT = process.argv[2] ?? "/mnt/project-files/videos/folklore-legend/selkie/sheets", REF = "storyboards/series/legend/selkie/design/ref/", w = 560, h = Math.round(w * 16 / 9), C = B.kitAt(78).cues; mkdirSync(OUT, { recursive: true });
  const kb = {}; for (let t = START + .02; t < DUR; t += .1) { const s = B.kitAt(t).shot; kb[s] = Math.max(kb[s] ?? 0, Math.round(B.parts(t).pic.length / 1024)); } console.log("KB max per shot", JSON.stringify(kb));
  const { chromium } = createRequire("/opt/node-tools/")("playwright"), b = await chromium.launch();
  for (const [key, t] of [["I7", C.jawOpen + 1.3], ["I8", B.T[27] + .6]]) {
    const pg = await b.newPage({ viewport: { width: w, height: h } }); await pg.setContent(`<body style="margin:0"><style>svg{display:block}body>svg{width:${w}px;height:${h}px}</style>${B.HEAD}${B.draw(t)}</body>`); const u = (await pg.screenshot()).toString("base64"); await pg.close();
    const p2 = await b.newPage({ viewport: { width: w * 2 + 6, height: h } }); await p2.setContent(`<body style="margin:0;background:#111;display:flex;gap:6px"><img width=${w} height=${h} src="data:image/jpeg;base64,${readFileSync(`${REF}key-${key}.jpg`).toString("base64")}"><img width=${w} height=${h} src="data:image/png;base64,${u}"></body>`); await p2.evaluate(() => Promise.all([...document.images].map((i) => i.decode())));
    await p2.screenshot({ path: `${OUT}/scene-key-${key}.jpg`, type: "jpeg", quality: 88 }); await p2.close(); console.log(`${OUT}/scene-key-${key}.jpg`, "t", t);
  }
  await b.close();
}
