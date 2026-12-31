// Tailypo, proof of part B (SB): the board cut to shots 9a-18b for the gates, KB per shot, and every held thing at full size. Run from the repo root.
//   gates:   node tools/svg2d/limbgate.mjs storyboards/series/legend/tailypo/proof/scene-b.mjs      node tools/svg2d/headcheck.mjs storyboards/series/legend/tailypo/proof/scene-b.mjs
//   sheet:   node storyboards/series/legend/tailypo/proof/scene-b.mjs [out dir]      scene-b-hands.jpg + KB per shot         contact sheets: tools/svg2d/film.mjs board.mjs --from 25.8667 --to 69.0667
import * as B from "../board.mjs";
import { shotIds } from "../../../../../tools/svg2d/lib/legend-tp-scene-b.mjs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { mkdirSync } from "node:fs";
let c0 = 0; const MAP = B.TIMELINE.filter((s) => shotIds.includes(s.id.replace(/^S0?/, ""))).map((s) => { const m = { id: s.id, at: c0, end: c0 + s.end - s.at, src: s.at }; c0 = m.end; return m; });
export const TIMELINE = MAP.map(({ id, at, end }) => ({ id, at, end })), DUR = c0;
export const HEAD = B.HEAD, W = B.W, H = B.H, FPS = B.FPS;
const src = (t) => { const s = MAP.find((q) => t >= q.at && t < q.end) ?? MAP.at(-1); return Math.min(s.src + t - s.at, s.src + s.end - s.at - 1e-4); };
export const draw = (t) => B.draw(src(t)), parts = (t) => B.parts(src(t)), probe = (t) => B.probe(src(t));
// [board time, x, y (left top), size px, what]
const HOLD = [[30.2, 180, 1150, 560, "9b bowl"], [34, 230, 1150, 560, "10b bowl"], [40.8, 380, 960, 560, "12a back on trunk"], [43.3, 330, 1050, 560, "12b blanket"], [46.3, 560, 900, 520, "13a claws, her hand"], [47.3, 280, 640, 760, "13b lift"], [49.1, 380, 820, 640, "13c bowl"], [49.3, 300, 900, 760, "13c takes it"], [50.3, 160, 900, 760, "14a claws on bowl"], [51.2, 0, 760, 1080, "14b"], [55.9, 100, 960, 640, "15b hair"], [58, 480, 1420, 500, "15c hand"], [64.4, 380, 860, 620, "17 collar"], [65.4, 350, 1350, 560, "18a holds"], [66.7, 350, 1350, 640, "18a off"], [68.25, 200, 860, 720, "18b collar on the wrist"]];
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const OUT = process.argv[2] ?? "/mnt/project-files/videos/folklore-legend/tailypo/sheets", c = 400, n = 6; mkdirSync(OUT, { recursive: true });
  const kb = {}; for (let t = 0.02; t < DUR; t += 0.15) { const p = parts(t); kb[p.shot] = Math.max(kb[p.shot] ?? 0, Math.round(p.pic.length / 1024)); } console.log("KB max per shot", JSON.stringify(kb));
  const { chromium } = createRequire(import.meta.url)("playwright"), b = await chromium.launch(), pg = await b.newPage({ viewport: { width: c, height: c } }), im = [];
  for (const [t, x, y, w, what] of HOLD) { const k = c / w; await pg.setContent(`<body style="margin:0;overflow:hidden"><style>svg{display:block}body>svg{width:${W * k}px;height:${H * k}px;margin:${-y * k}px 0 0 ${-x * k}px}</style>${B.HEAD}${B.draw(t)}</body>`); im.push([(await pg.screenshot({ type: "jpeg", quality: 90 })).toString("base64"), what]); }
  const sh = await b.newPage({ viewport: { width: n * (c + 4), height: Math.ceil(im.length / n) * (c + 4) } }); await sh.setContent(`<body style="margin:0;background:#111;display:flex;flex-wrap:wrap;gap:4px;font:16px sans-serif;color:#fff">${im.map(([u, q]) => `<div style="position:relative;width:${c}px;height:${c}px"><img src="data:image/jpeg;base64,${u}"><b style="position:absolute;left:4px;top:2px;background:#000a">${q}</b></div>`).join("")}</body>`); await sh.evaluate(() => Promise.all([...document.images].map((i) => i.decode())));
  await sh.screenshot({ path: `${OUT}/scene-b-hands.jpg`, type: "jpeg", quality: 86 }); await b.close(); console.log(`${OUT}/scene-b-hands.jpg`);
}
