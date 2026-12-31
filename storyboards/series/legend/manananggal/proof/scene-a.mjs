// Manananggal: composer SA's proof board (shots 1-17) for limbgate / headcheck + a still sheet at any times.   (repo root)
//   node storyboards/series/legend/manananggal/proof/scene-a.mjs <t,t,..> <out.jpg> [cell width 270] [columns 4]      prints the weight of every frame
import { createRequire } from "node:module"; import { fileURLToPath } from "node:url"; import { realpathSync } from "node:fs";
import * as B from "../board.mjs";
export const W = 1080, H = 1920, FPS = 30, HEAD = B.HEAD, TIMELINE = B.TIMELINE.filter((s) => +s.id.slice(1) <= 17), DUR = TIMELINE[TIMELINE.length - 1].end, draw = B.draw;
if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [ts, out, w0 = "270", c0 = "4"] = process.argv.slice(2), T = ts.split(",").map(Number), w = +w0, h = Math.round(w * 16 / 9), c = +c0, b = await createRequire(import.meta.url)("playwright").chromium.launch();
  const p = await b.newPage({ viewport: { width: w, height: h } }), im = [];
  for (const t of T) { const s = B.draw(t); im.push((await (await p.setContent(`<body style="margin:0"><style>svg{display:block}body>svg{width:${w}px;height:${h}px}</style>${HEAD}${s}</body>`), p.screenshot({ type: "jpeg", quality: 90 }))).toString("base64")); process.stdout.write(`${t}: ${Math.round(s.length / 1024)}KB  `); }
  const r = Math.ceil(T.length / c); await p.setViewportSize({ width: c * (w + 2), height: r * (h + 2) });
  await p.setContent(`<body style="margin:0;background:#111;display:flex;flex-wrap:wrap;font:14px sans-serif;color:#fff">${im.map((u, i) => `<div style="position:relative;margin:1px"><img src="data:image/jpeg;base64,${u}" width=${w} height=${h} style="display:block"><b style="position:absolute;left:2px;top:1px;background:#000a">${T[i]}</b></div>`).join("")}</body>`);
  await p.evaluate(() => Promise.all([...document.images].map((i) => i.decode()))); await p.screenshot({ path: out, type: "jpeg", quality: 84 }); await b.close(); console.log("-> " + out);
}
