// SB proof board: shots 19-34 as they stand in the film (real board, real times). Run from the repo root.
//   node storyboards/series/legend/sayona/proof/scene-b.mjs at <t ...> [--cols 6] [--w 196] [--out file.jpg]      stills of board times (+ KB each)          keys = the hero frames beside their keys
//   Gates: node tools/svg2d/limbgate.mjs <this file> ; node tools/svg2d/headcheck.mjs <this file>
import { createRequire } from "node:module";
import { readFileSync, mkdirSync } from "node:fs";
import { dirname } from "node:path";
import * as B from "../board.mjs";
export const W = 1080, H = 1920, FPS = 30, HEAD = B.HEAD, SUBS = [];
const A0 = B.T[19], A1 = [].concat(B.kitAt(1).cues.black)[0];
export const DUR = A1 - A0, TIMELINE = B.TIMELINE.filter((s) => s.at >= A0 - 1e-6).map((s) => ({ id: s.id, at: s.at - A0, start: s.at - A0, end: Math.min(s.end, A1) - A0, dur: Math.min(s.end, A1) - s.at }));
export const draw = (t) => B.draw(Math.min(A0 + t, A1 - 1e-4));
export async function sheet(cells, { cols = 6, w = 196, out }) {
  const { chromium } = createRequire("/home/user/viral-engine/x.js")("playwright"), b = await chromium.launch(), h = Math.round(w * 16 / 9), pg = await b.newPage({ viewport: { width: w, height: h } }), pics = [];
  for (const [l, svg, img] of cells) { await pg.setContent(`<body style="margin:0;background:#000"><style>svg{display:block}body>svg,body>img{width:${w}px;height:${h}px}</style>${B.HEAD}${img ? `<img src="data:image/jpeg;base64,${readFileSync(img).toString("base64")}">` : svg}</body>`); pics.push([l + (svg ? ` ${Math.round(svg.length / 1024)}K` : ""), (await pg.screenshot({ type: "jpeg", quality: 90 })).toString("base64")]); if (svg && /NaN|undefined/.test(svg)) console.log("!! NaN / undefined at", l, svg.match(/.{80}(NaN|undefined).{20}/)?.[0]); }
  const rows = Math.ceil(pics.length / cols), p = await b.newPage({ viewport: { width: cols * (w + 3), height: rows * (h + 17) } });
  await p.setContent(`<body style="margin:0;background:#111;font:12px sans-serif;color:#eee">` + pics.map(([l, d], i) => `<div style="position:absolute;left:${(i % cols) * (w + 3)}px;top:${Math.floor(i / cols) * (h + 17)}px">${l}<br><img src="data:image/jpeg;base64,${d}" width="${w}" height="${h}"></div>`).join("") + "</body>");
  await p.evaluate(() => Promise.all([...document.images].map((i) => i.decode()))); mkdirSync(dirname(out), { recursive: true }); await p.screenshot({ path: out, type: "jpeg", quality: 86 }); await b.close(); console.log(out, pics.map((q) => q[0]).join(" | "));
}
if (process.argv[1]?.endsWith("scene-b.mjs")) {
  const a = process.argv.slice(2), opt = (k, d) => { const i = a.indexOf(k); return i < 0 ? d : a.splice(i, 2)[1]; }, cols = +opt("--cols", 6), w = +opt("--w", 196), out = opt("--out", "/tmp/claude-0/sb/at.jpg"), REF = "/home/user/viral-engine/storyboards/series/legend/sayona/design/ref/", SHD = "/mnt/project-files/videos/folklore-legend/sayona/sheets/";
  if (a[0] === "at") await sheet(a.slice(1).map((t) => [t, B.draw(+t)]), { cols, w, out });
  if (a[0] === "keys") for (const [k, t] of [["I7", B.T[26] + 1.6], ["I9", B.T[31] + 1]]) await sheet([["key " + k, null, `${REF}key-${k}.jpg`], [`ours ${t.toFixed(2)}`, B.draw(t)]], { cols: 2, w: 560, out: `${SHD}scene-key-${k}.jpg` });
}
