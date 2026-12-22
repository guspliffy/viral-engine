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
// ---- outside
const wash = (b) => b + WL.grade() + WL.vignette() + WL.grain(3), refImg = (nm, X, Y, w, h) => `<image href="data:image/jpeg;base64,${readFileSync(REF + nm).toString("base64")}" x="${X}" y="${Y}" width="${w}" height="${h}"/>`;
const full = (X, Y, z, name, md, fn) => { WL.mood(...[].concat(md)); return tile(X, Y, 1080, 1920, z, wash(fn()), name, WL.M.sky); };
const grey = (d, a = 0.94) => `<path d="${d}" fill="#7f7f8c" stroke="#17102a" stroke-width="9" stroke-linejoin="round" opacity="${a}"/>`;
const GIANT = grey("M640,1650C420,1660 360,1500 380,1200C390,980 480,930 600,950C560,800 600,560 700,480L880,420C1000,420 1060,560 1080,760L1080,1500L900,1660Z") + grey("M520,150C640,130 710,260 690,380C680,480 620,560 560,540C450,480 380,380 380,290C390,200 440,160 520,150Z") + grey("M600,960C500,1010 330,1100 270,1130C180,1040 60,900 60,780C70,640 180,560 230,620L330,800C370,900 330,1000 340,1040L560,860Z");
const HAND = grey("M900,1130L800,1330C700,1330 520,1420 510,1470C510,1530 620,1530 700,1510C800,1510 880,1440 900,1370L960,1200Z"), MAN = grey("M440,1530C400,1300 470,1130 540,1120C610,1130 690,1300 650,1530Z");
function outside() {
  let s = ""; WL.resetIds(); const z = 0.2778, W = 300, H = 533;
  const G = () => { const g = WO.giantNight(0); return g.back + GIANT + g.mid + HAND + g.front; }, F = () => { const g = WO.snowField({}); return g.back + MAN + g.front; };
  s += full(0, 0, z, "lake 2 lights, night 1", "moon", () => WO.lake({ lights: [1, 1] }).svg) + full(W, 0, z, "1 light, night 2", "moon", () => WO.lake({ lights: [1, 0], prints: { night: 2 } }).svg) + full(2 * W, 0, z, "morning, 0 lights", "morning", () => WO.lake({}).svg) + full(3 * W, 0, z, "handNight", "moon", () => WO.handNight().svg);
  s += refImg("key-I6.jpg", 0, H, W, H) + full(W, H, z, "giantNight + grey stand-in", "moon", G) + full(2 * W, H, z, "snowField night", "moon", F) + full(3 * W, H, z, "snowField morning", "morning", F);
  return svgRoot(1200, 1066, s);
}
const VIEWS = { bowl: () => WX.bowl({ x: 540, y: 700, k: 47.5, tilt: 0.3, growl: 0.45, shadow: true }).svg + WX.steamBurst({ from: [300, 1800], to: [600, 1200], w: 640, u: 0.45 }).svg, win: () => WO.lake({ box: [180, 380, 900, 1240], front: false, lights: [1, 0.4] }).svg, lake: () => WO.lake({ t: 1 }).svg, giant: () => { const g = WO.giantNight(0); return g.back + GIANT + g.mid + HAND + g.front; }, giantbare: () => WO.giantNight(0).svg, hand: () => WO.handNight().svg, field: () => { const g = WO.snowField({}); return g.back + MAN + g.front; }, aval: () => WO.snowField({}).svg + WO.avalanche({ u: 0.25 }) };
function motion() {
  let s = ""; WL.resetIds(); const F = 10, w = 119; const strip = (Y, cw, ch, name, md, bg, fn) => { WL.mood(md); const z = w / cw; for (let i = 0; i < F; i++) s += tile(i * 120, Y, cw, ch, z, fn(i / 12, i), i ? "" : name, WL.M[bg]); };
  strip(0, 850, 640, "rings 12 fps", "candle", "table", (t) => WX.bowl({ x: 425, y: 480, k: 47.5, tilt: 0.3, growl: (t + 0.04) / 0.9, t, shadow: true }).svg);
  strip(94, 1080, 1500, "steamBurst 25B", "moon", "sky", (t, i) => WX.steamBurst({ from: [300, 1250], to: [650, 560], w: 640, u: (i + 0.6) / 10.4, t: i / 8 }).svg);
  strip(264, 1080, 1920, "avalanche (every 1/5 s)", "moon", "sky", (t, i) => WO.snowField({}).svg + WO.avalanche({ u: (i + 0.7) / 10.4 }));
  strip(480, 720, 900, "pour 26C (every 1/7 s)", "moon", "sky", (t, i) => { const a = 78 * Math.min(1, (i + 2) / 3), p = WX.pot({ x: 160, y: 380, k: 11, ang: a, in: "fat", blanket: true, full: 0.8 - i * 0.05 }); return p.svg + WX.pourStream({ from: [p.at.lip.x, p.at.lip.y], to: [470, 840], u: (i - 0.5) / 9.2, t: i / 7, w: 30 }).svg; });
  strip(632, 720, 720, "candleDrop 24 fps", "stove", "stove", (t, i) => { const P = { x: 360, y: 360, k: 22 }; return i < 8 ? WX.potTop({ ...P, wicks: 1, t: i / 24 }).svg + WX.candleDrop({ ...P, u: i / 7, i: 1 }).svg : WX.potTop({ ...P, wicks: 1, melt: (i - 7) / 3, t: i / 24 }).svg; });
  strip(754, 1080, 900, "dust frame 0", "candle", "log", (t) => WO.dust(t * 2, { x0: 150, x1: 900, y: 60 }));
  strip(856, 1080, 1100, "snowBlow", "candle", "log", (t) => WO.snowBlow(t, 1, { from: [40, 500] }));
  return svgRoot(1200, 978, s);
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
  if (what === "outside") await shot([["outside" + tag, outside()]], dir);
  if (what === "motion") await shot([["outside-motion" + tag, motion()]], dir);
  if (what === "one") { WL.resetIds(); await shot([[a[1] + "-" + (a[2] ?? "moon") + (a[3] ?? ""), svgRoot(620, 1102, full(0, 0, 0.574, a[1], a[2] ?? "moon", VIEWS[a[1]]))]], dir); }
  console.log("KB: " + sizes.join(" | "));
}
