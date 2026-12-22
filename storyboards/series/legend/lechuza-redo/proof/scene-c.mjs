// La Lechuza, proof of part C (SC): the board cut to 13-19c, 21b, 22b, 23 for the gates, and the sheets for the director.
//   gates:   node tools/svg2d/limbgate.mjs storyboards/series/legend/lechuza-redo/proof/scene-c.mjs      node tools/svg2d/headcheck.mjs <the same>
//   sheets:  node storyboards/series/legend/lechuza-redo/proof/scene-c.mjs [out dir]     scene-key-I6 / I8.jpg + KB per shot        stills:  ... scene-c.mjs @ 62,64.1,... [width] [file]
import * as B from "../board.mjs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { readFileSync, mkdirSync } from "node:fs";
const MINE = new Set("13 14a 14b 15a 15b 15c 16 17 18a 18b 19a 19b 19c 21b 22b 23".split(" "));
// my shots, one after the other, on a time line of their own (board time = local + off)
let a0 = 0; const CUT = B.TIMELINE.filter((s) => MINE.has(s.id.replace(/^S0?/, ""))).map((s) => { const r = { id: s.id, at: a0, end: a0 + (s.end - s.at), off: s.at - a0 }; a0 = r.end; return r; });
export const TIMELINE = CUT.map(({ id, at, end }) => ({ id, at, end })), DUR = a0, HEAD = B.HEAD, W = B.W, H = B.H, FPS = B.FPS;
const T = (t) => { t = Math.min(t, DUR - 1e-4); const s = CUT.find((q) => t < q.end) ?? CUT.at(-1); return t + s.off; };
export const draw = (t) => B.draw(T(t)), parts = (t) => B.parts(T(t)), probe = (t) => B.probe(T(t));
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const REF = "storyboards/series/legend/lechuza-redo/design/ref/", { chromium } = createRequire("/home/user/viral-engine/x.js")("playwright"), b = await chromium.launch();
  const shot = async (t, w) => { const h = Math.round(w * 16 / 9), pg = await b.newPage({ viewport: { width: w, height: h } }); await pg.setContent(`<body style="margin:0"><style>svg{display:block}body>svg{width:${w}px;height:${h}px}</style>${B.HEAD}${B.draw(t)}</body>`); const u = (await pg.screenshot()).toString("base64"); await pg.close(); return `data:image/png;base64,${u}`; };
  const row = async (srcs, w, cols, file) => { const h = Math.round(w * 16 / 9), p = await b.newPage({ viewport: { width: cols * (w + 4), height: Math.ceil(srcs.length / cols) * (h + 4) } }); await p.setContent(`<body style="margin:0;background:#111;display:flex;flex-wrap:wrap;gap:4px;align-content:flex-start">${srcs.map((s) => `<img width=${w} height=${h} src="${s}">`).join("")}</body>`); await p.evaluate(() => Promise.all([...document.images].map((i) => i.decode()))); mkdirSync(file.replace(/\/[^/]*$/, ""), { recursive: true }); await p.screenshot({ path: file, type: "jpeg", quality: 86 }); await p.close(); console.log(file); };
  if (process.argv[2] === "@") { const ts = process.argv[3].split(",").map(Number), w = +(process.argv[4] ?? 236), S = []; for (const t of ts) { S.push(await shot(t, w)); console.log(t, B.kitAt(t).shot, Math.round(B.parts(t).pic.length / 1024), "KB"); } await row(S, w, Math.min(ts.length, Math.floor(1200 / (w + 4))), process.argv[5] ?? "out/lz/sc/at.jpg"); }
  else {
    const OUT = process.argv[2] ?? "/mnt/project-files/videos/folklore-legend/lechuza-redo/sheets", kb = {}; for (const s of CUT) for (let t = s.at + 0.02; t < s.end; t += 0.15) { const q = t + s.off; kb[s.id] = Math.max(kb[s.id] ?? 0, Math.round(B.parts(q).pic.length / 1024)); } console.log("KB max per shot", JSON.stringify(kb));
    for (const [key, t] of [["I6", B.T["18b"] + 1.2], ["I8", B.kitAt(100).cues.lastBreath + 0.4]]) await row([`data:image/jpeg;base64,${readFileSync(`${REF}key-${key}.jpg`).toString("base64")}`, await shot(t, 560)], 560, 2, `${OUT}/scene-key-${key}.jpg`);
  }
  await b.close();
}
