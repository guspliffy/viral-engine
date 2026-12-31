// La Lechuza, part B: gate board (shots 8-12c) + the hero frame beside its key + KB per shot.
//   gates:   node tools/svg2d/limbgate.mjs storyboards/series/legend/lechuza-redo/proof/scene-b.mjs      node tools/svg2d/headcheck.mjs storyboards/series/legend/lechuza-redo/proof/scene-b.mjs
//   sheets:  node storyboards/series/legend/lechuza-redo/proof/scene-b.mjs [out dir]      (run from the repo root)
import * as B from "../board.mjs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { readFileSync, mkdirSync } from "node:fs";
const MINE = B.TIMELINE.filter((s) => { const n = parseInt(s.id.slice(1), 10); return n >= 8 && n <= 12; }), T0 = MINE[0].at;
export const TIMELINE = MINE.map((s) => ({ id: s.id, at: s.at - T0, end: s.end - T0 })), DUR = TIMELINE.at(-1).end;
export const HEAD = B.HEAD, W = B.W, H = B.H, FPS = B.FPS;
const at = (t) => T0 + Math.min(t, DUR - 1e-4);
export const draw = (t) => B.draw(at(t)), parts = (t) => B.parts(at(t)), probe = (t) => B.probe(at(t));
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const OUT = process.argv[2] ?? "/mnt/project-files/videos/folklore-legend/lechuza-redo/sheets", REF = "storyboards/series/legend/lechuza-redo/design/ref/", w = 560, h = Math.round(w * 16 / 9); mkdirSync(OUT, { recursive: true });
  const kb = {}; for (let t = 0.02; t < DUR; t += 0.1) { const s = B.kitAt(at(t)).shot; kb[s] = Math.max(kb[s] ?? 0, Math.round(B.parts(at(t)).pic.length / 1024)); } console.log("KB max per shot", JSON.stringify(kb));
  const { chromium } = createRequire("/home/user/viral-engine/x.js")("playwright"), b = await chromium.launch(), t = B.kitAt(51.5).cues.yours + 0.2;
  const pg = await b.newPage({ viewport: { width: w * 2 + 6, height: h } }); await pg.setContent(`<body style="margin:0;background:#111;display:flex;gap:6px"><style>div>svg{width:${w}px;height:${h}px;display:block}</style><img width=${w} height=${h} src="data:image/jpeg;base64,${readFileSync(`${REF}key-I4.jpg`).toString("base64")}">${B.HEAD}<div>${B.draw(t)}</div></body>`); await pg.evaluate(() => Promise.all([...document.images].map((i) => i.decode())));
  await pg.screenshot({ path: `${OUT}/scene-key-I4.jpg`, type: "jpeg", quality: 88 }); console.log(`${OUT}/scene-key-I4.jpg`, "t", t); await b.close();
}
