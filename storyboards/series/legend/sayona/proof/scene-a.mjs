// La Sayona, proof of part A (SA): the board cut to shots 1-18 for the gates, and the sheets for the director.
//   gates:   node tools/svg2d/limbgate.mjs storyboards/series/legend/sayona/proof/scene-a.mjs      node tools/svg2d/headcheck.mjs storyboards/series/legend/sayona/proof/scene-a.mjs
//   sheets:  node storyboards/series/legend/sayona/proof/scene-a.mjs [out dir]      hero frames beside their keys (scene-key-I1 / I4 / I5.jpg) + KB per shot      (run from the repo root)
import * as B from "../board.mjs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { readFileSync, mkdirSync } from "node:fs";
export const TIMELINE = B.TIMELINE.filter((s) => parseInt(s.id.slice(1), 10) <= 18), DUR = TIMELINE.at(-1).end;
export const HEAD = B.HEAD, W = B.W, H = B.H, FPS = B.FPS;
export const draw = (t) => B.draw(Math.min(t, DUR - 1e-4));
export const parts = (t) => B.parts(Math.min(t, DUR - 1e-4)), probe = (t) => B.probe(Math.min(t, DUR - 1e-4));
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const OUT = process.argv[2] ?? "/mnt/project-files/videos/folklore-legend/sayona/sheets", REF = "storyboards/series/legend/sayona/design/ref/", w = 560, h = Math.round(w * 16 / 9); mkdirSync(OUT, { recursive: true });
  const kb = {}; for (let t = 0.02; t < DUR; t += 0.1) { const s = B.kitAt(t).shot; kb[s] = Math.max(kb[s] ?? 0, Math.round(B.parts(t).pic.length / 1024)); } console.log("KB max per shot", JSON.stringify(kb));
  const { chromium } = createRequire("/home/user/viral-engine/x.js")("playwright"), b = await chromium.launch(), C = B.TIMELINE.find((s) => s.id === "S18").at + 1.4;
  for (const [key, t] of [["I1", 0], ["I4", 36.85], ["I5", C]]) {
    const pg = await b.newPage({ viewport: { width: w, height: h } }); await pg.setContent(`<body style="margin:0"><style>svg{display:block}body>svg{width:${w}px;height:${h}px}</style>${B.HEAD}${B.draw(t)}</body>`); const u = (await pg.screenshot()).toString("base64"); await pg.close();
    const p2 = await b.newPage({ viewport: { width: w * 2 + 6, height: h } }); await p2.setContent(`<body style="margin:0;background:#111;display:flex;gap:6px"><img width=${w} height=${h} src="data:image/jpeg;base64,${readFileSync(`${REF}key-${key}.jpg`).toString("base64")}"><img width=${w} height=${h} src="data:image/png;base64,${u}"></body>`); await p2.evaluate(() => Promise.all([...document.images].map((i) => i.decode())));
    await p2.screenshot({ path: `${OUT}/scene-key-${key}.jpg`, type: "jpeg", quality: 88 }); await p2.close(); console.log(`${OUT}/scene-key-${key}.jpg`, "t", t);
  }
  await b.close();
}
