// C's proof sheets: node wen-kids-proof.mjs <sheet ...> [--out dir] [--tag n]   (heads | kids-1 | kids-2 | kids-3 | kids-motion | weight)
import { createRequire } from "node:module";
import { mkdirSync, writeFileSync, readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import * as WL from "../../legend-wen-look.mjs";
import { josieHead, broHead, blinkAt, KID_EXPR } from "./wen-kids-heads.mjs";
const { M } = WL, REF = "/home/user/viral-engine/storyboards/series/legend/wendigo/design/ref/";
const key = (n) => "data:image/jpeg;base64," + readFileSync(`${REF}${n}.jpg`).toString("base64");
const cell = (x, y, w, h, inner, lab, bg) => `<svg x="${x}" y="${y}" width="${w - 6}" height="${h - 6}" viewBox="0 0 ${w - 6} ${h - 6}"><rect width="${w}" height="${h}" fill="${bg}"/>${inner}<text x="8" y="24" font-family="Georgia" font-size="21" fill="#fff">${lab}</text></svg>`;
const grid = (L, cols, w, h, bg = "#5a2f40", y0 = 0) => { let s = ""; L.forEach(([lab, inner], i) => { s += cell((i % cols) * w, y0 + Math.floor(i / cols) * h, w, h, inner, lab, bg); }); return [cols * w, y0 + Math.ceil(L.length / cols) * h, s]; };
const crop = (n, [x, y, w, h], X, Y, W, H) => `<svg x="${X}" y="${Y}" width="${W}" height="${H}" viewBox="${x} ${y} ${w} ${h}" preserveAspectRatio="xMidYMid slice"><image href="${key(n)}" width="619" height="1100"/></svg>`;
export const SHEETS = {
  heads() {
    WL.mood("candle"); const L = [], w = 340, h = 400;
    for (const [n, F] of [["josie", josieHead], ["bro", broHead]]) for (const y of [0, 18, 35, 60, 85, 130, 180, -35]) { const q = F({ x: 170, y: 195, k: 240, yaw: y, t: .4 }); L.push([`${n} ${y}`, q.back + q.front]); }
    for (const [F, e, y, p, r, lk] of [[josieHead, "uneasy", 35, -18, -8, [.6, -.8]], [josieHead, "hungry", 0, 6, 8, [0, 0]], [josieHead, "smallSmile", 0, 0, 0, [0, 0]], [josieHead, "tearful", 35, 20, 0, [0, .5]], [broHead, "afraid", 35, -8, -8, [.9, -.4]], [broHead, "laughing", 20, -10, -8, [0, 0]], [broHead, "serious", 0, 0, 0, [0, 0]], [broHead, "shock", -35, 0, 0, [0, 0]]]) { const q = F({ x: 170, y: 195, k: 240, yaw: y, pitch: p, roll: r, look: lk, expr: e, t: .4 }); L.push([e, q.back + q.front]); }
    return grid(L, 8, w, h);
  },
};
export const page = (w, h, body, bg = "#2a1c38") => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"><rect width="${w}" height="${h}" fill="${bg}"/>${body}</svg>`;
export async function shoot(jobs) {
  const { chromium } = createRequire("/home/user/viral-engine/x.js")("playwright"), b = await chromium.launch();
  for (const [svg, w, h, file, sc = 1] of jobs) { const p = await b.newPage({ viewport: { width: Math.ceil(w * sc), height: Math.ceil(h * sc) } }); await p.setContent(`<body style="margin:0"><style>svg{display:block}body>svg{width:${w * sc}px;height:${h * sc}px}</style>${svg}</body>`); await p.screenshot({ path: file, type: "jpeg", quality: 88 }); await p.close(); }
  await b.close();
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const a = process.argv.slice(2), take = (f, d) => { const i = a.indexOf(f); return i >= 0 ? a.splice(i, 2)[1] : d; }, out = take("--out", "/mnt/project-files/videos/folklore-legend/wendigo/sheets"), tag = take("--tag", ""); mkdirSync(out, { recursive: true });
  const jobs = []; for (const n of a) { WL.resetIds(); const r = SHEETS[n](); if (!r) continue; const [w, h, s, bg] = r, svg = page(w, h, s, bg); jobs.push([svg, w, h, `${out}/${n}${tag}.jpg`, Math.min(1, 1200 / Math.max(w, h))]); console.log(n, w, h, Math.round(svg.length / 1024) + " KB"); }
  await shoot(jobs);
}
