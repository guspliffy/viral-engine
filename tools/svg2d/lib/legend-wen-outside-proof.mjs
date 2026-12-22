// The Wendigo: D2's PROOF of props and outside. No people: grey stand-ins.
// ============================== USAGE ==============================
//   node tools/svg2d/lib/legend-wen-outside-proof.mjs props | outside | motion | one <name> <mood> [--out dir]     default out /mnt/project-files/videos/folklore-legend/wendigo/sheets. Prints KB of every tile.
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { readFileSync, mkdirSync, existsSync } from "node:fs";
import * as WL from "./legend-wen-look.mjs";
import * as WX from "./legend-wen-props.mjs";
const HERE = fileURLToPath(new URL(".", import.meta.url)), REF = HERE + "../../../storyboards/series/legend/wendigo/design/ref/";
const WO = existsSync(HERE + "legend-wen-outside.mjs") ? await import("./legend-wen-outside.mjs") : null;
const kb = (s) => Math.round(s.length / 102.4) / 10;
const sizes = [];
// a tile = a box of a scene drawn at its true film size, then shrunk by z
const tile = (X, Y, w, h, z, body, name, bg) => { sizes.push(`${name} ${kb(body)}`); return `<svg x="${X}" y="${Y}" width="${w * z}" height="${h * z}" viewBox="0 0 ${w} ${h}"><rect width="${w}" height="${h}" fill="${bg ?? WL.M.table}"/>${body}</svg><text x="${X + 5}" y="${Y + h * z - 5}" font-family="sans-serif" font-size="13" fill="#fff">${name}</text>`; };
const svgRoot = (w, h, b) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${b}</svg>`;
function props() {
  let s = ""; WL.resetIds(); WL.mood("candle"); const z = 0.35;
  [0, 0.3, 0.52, 0.8].forEach((g, i) => { s += tile(i * 300, 0, 850, 640, z, WX.bowl({ x: 425, y: 480, k: 47.5, tilt: 0.3, growl: g, shadow: true, t: g }).svg, `bowl growl ${g}`); });
  const P = [["broth, steam", { in: "broth", steam: 1, t: 1 }], ["licked clean", { clean: true, tilt: 0.42 }], ["lid on", { lid: 1 }], ["lid .5 + blanket", { lid: 0.5, blanket: true, in: "fat", steam: 0.5, t: 2 }], ["wrapped, lid on", { lid: 1, blanket: true }], ["pour 80", { ang: 80, blanket: true, in: "fat", y: 330, x: 260 }]];
  P.forEach(([nm, o], i) => { s += tile(i * 200, 230, 570, 660, z, WX.pot({ x: 285, y: 600, k: 13.5, shadow: !o.ang, ...o }).svg, nm, i > 2 ? WL.M.log : undefined); });
  [[0, 0.3], [2, 0.5], [5, null]].forEach(([w, m], i) => { s += tile(i * 200, 468, 660, 660, 0.3, WX.potTop({ x: 330, y: 330, k: 19, wicks: w, melt: m ?? undefined, t: 1 }).svg, `potTop ${w}${m ? ", melt " + m : ""}`, WL.M.stove); });
  [0.35, 0.72].forEach((u, i) => { s += tile(600 + i * 200, 468, 660, 660, 0.3, WX.potTop({ x: 330, y: 330, k: 19, wicks: 1 }).svg + WX.candleDrop({ x: 330, y: 330, k: 19, u, i: 1 }).svg, `candleDrop ${u}`, WL.M.stove); });
  s += tile(1000, 468, 660, 660, 0.3, WX.iceHeart({ x: 330, y: 560, k: 46, steam: 1, t: 1 }).svg, "iceHeart", WL.M.snow);
  let c = ""; [["long", 0], ["short", 0], ["stump", 0], ["long", 0.7]].forEach(([len, duck], i) => { c += WX.candle({ x: 110 + i * 170, y: 400, k: 15, len, duck, t: i, seed: i + 1, shadow: true }).svg; });
  s += tile(0, 676, 760, 460, 0.5, c + WX.candle({ x: 700, y: 400, k: 9, len: "stump", lit: 0, smoke: 0.5, t: 1 }).svg, "candles", WL.M.log);
  s += tile(385, 676, 860, 460, 0.5, WX.spoon({ x: 270, y: 80, k: 18, full: true }).svg + WX.spoon({ x: 200, y: 150, k: 12 }).svg + WX.knife({ x: 530, y: 100, k: 16 }).svg + WX.wick({ x: 800, y: 60, k: 14 }).svg + WX.cup({ x: 80, y: 400, k: 15, shadow: true }).svg + WX.lardTin({ x: 290, y: 410, k: 13, shadow: true }).svg + WX.lardTin({ x: 500, y: 400, k: 13, side: true, shadow: true }).svg + WX.lardTin({ x: 740, y: 410, k: 13, open: 0.6, shadow: true }).svg, "spoon knife wick cup lardTin");
  s += tile(820, 676, 760, 460, 0.5, WX.blanket({ x: 180, y: 430, k: 5 }).svg + WX.pillow({ x: 190, y: 250, k: 6 }).svg + WX.snowshoe({ x: 450, y: 30, k: 5.4 }).svg + WX.trap({ x: 640, y: 60, k: 9 }).svg, "blanket pillow snowshoe trap", WL.M.log);
  WL.mood("morning"); s += tile(0, 912, 850, 640, 0.35, WX.bowl({ x: 425, y: 480, k: 47.5, tilt: 0.3, growl: 0.45, shadow: true }).svg, "32 morning");
  WL.mood("moon"); s += tile(300, 912, 1080, 640, 0.35, WX.steamBurst({ from: [250, 560], to: [640, 260], w: 520, u: 0.45 }).svg, "steamBurst .45", WL.M.sky) + tile(685, 912, 720, 640, 0.35, WX.pot({ x: 160, y: 300, k: 9, ang: 78, in: "fat", blanket: true }).svg + WX.pourStream({ from: [250, 250], to: [430, 600], u: 0.5 }).svg, "pour", WL.M.sky) + tile(945, 912, 720, 640, 0.35, WX.pot({ x: 360, y: 560, k: 16, lid: 1, blanket: true }).svg, "moon pot", WL.M.sky);
  return svgRoot(1200, 1136, s);
}
async function shot(jobs, dir) {
  const { chromium } = createRequire(import.meta.url)("playwright"), b = await chromium.launch(), p = await b.newPage(); mkdirSync(dir, { recursive: true });
  for (const [name, svg] of jobs) { const [w, h] = svg.match(/viewBox="0 0 (\d+) (\d+)"/).slice(1).map(Number); await p.setViewportSize({ width: w, height: h }); await p.setContent(`<body style="margin:0;background:#000">${svg}`); await p.screenshot({ path: `${dir}/${name}.jpg`, type: "jpeg", quality: 88 }); }
  await b.close();
}
export { props, shot, svgRoot, tile, sizes, kb };
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const a = process.argv.slice(2), oi = a.indexOf("--out"), dir = oi >= 0 ? a.splice(oi, 2)[1] : "/mnt/project-files/videos/folklore-legend/wendigo/sheets", what = a[0] ?? "props", tag = a[1] ?? "";
  if (what === "props") await shot([["props" + tag, props()]], dir);
  console.log("KB: " + sizes.join(" | "));
}
