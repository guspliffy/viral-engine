// Painted Skin props bench (builder D). node storyboards/series/legend/painted-skin/proof/props-bench.mjs [outdir] [--mood th]
// Writes props.jpg (1200 x 1200): top = each prop at hero size (+ the torn whisk, strands, lamp stand, flame states), bottom = each prop in a stock hand (a crop round the hand).
// Also props-hand-<kind>.png (the crop, 600 x 600) for a close look. Deterministic: no random, no clock.
import { createRequire } from "node:module";
import { writeFileSync } from "node:fs";
import * as PK from "../../../../../tools/svg2d/lib/legend-pskin-look.mjs";
import * as PP from "../../../../../tools/svg2d/lib/legend-pskin-props.mjs";
import { makeStock, resetIds as stockReset } from "../../../../../tools/svg2d/lib/folklore/stock/stock.mjs";
import { actor } from "../../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { preset } from "../../../../../tools/svg2d/lib/folklore/stock/presets.mjs";
import { drawLayered } from "../../../../../tools/svg2d/lib/folklore/stock/layers.mjs";
import { reachTo, holdProp } from "../../../../../tools/svg2d/lib/folklore/stock/hold.mjs";
const require = createRequire(import.meta.url);
let chromium; try { ({ chromium } = require("playwright")); } catch { ({ chromium } = require("/opt/node-tools/node_modules/playwright")); }
const args = process.argv.slice(2), OUT = (args[0] && !args[0].startsWith("--") ? args[0] : new URL("./", import.meta.url).pathname).replace(/\/?$/, "/");
const TH = args.includes("--mood") ? +args[args.indexOf("--mood") + 1] : -0.3;
PK.resetIds(); PK.mood(TH);
const M = PK.M;
const lab = (t, x, y) => `<text x="${x}" y="${y}" font-size="15" font-family="monospace" fill="#fff" stroke="#000" stroke-width="0.5" text-anchor="middle">${t}</text>`;
const cellBg = () => `<rect width="300" height="300" fill="${M.bwall}"/><rect y="236" width="300" height="64" fill="${M.bfloor}"/>`;
// ---- top: hero props, 4 x 2 cells of 300 x 300 (grip point marked with a small cross)
const HERO = [
  ["brush", { k: 9.5, rot: 90, x: 150, y: 150 }], ["whisk (swing .6)", { k: 3.2, x: 150, y: 55, swing: 0.6 }, "whisk"], ["whisk torn", { k: 5, x: 150, y: 60, torn: 1, swing: -0.3 }, "whisk"], ["sword", { k: 2.4, x: 150, y: 200 }, "sword"],
  ["gourd cork in / out", { k: 6, x: 90, y: 175 }, "gourd"], ["lamp + stand fallen", { k: 10, x: 130, y: 100 }, "lamp"], ["candle + silk", { k: 10, x: 80, y: 150 }, "candle"], ["stick", { k: 1.9, x: 150, y: 130 }, "stick"],
];
let body = "", cells = [];
HERO.forEach(([name, st, kind], i) => {
  kind = kind || name; const cx = (i % 4) * 300, cy = Math.floor(i / 4) * 300;
  let s = cellBg();
  const t = 0.4;
  if (name.startsWith("gourd")) s += PP.gourd({ ...st, t }) + PP.gourd({ k: 6, x: 215, y: 175, cork: 0.7, jump: 0.5, t });
  else if (name.startsWith("lamp")) s += PP.lamp({ ...st, t, level: 1 }) + PP.lampStand({ k: 1.45, x: 230, y: 285, t, level: 0.5 }) + PP.lamp({ k: 10, x: 130, y: 220, level: 0, t });
  else if (name.startsWith("candle")) s += PP.candle({ ...st, t }) + PP.silk({ k: 2.8, x: 220, y: 40, sway: 0.5, t });
  else if (name.startsWith("whisk")) s += PP[kind]({ ...st, t }) + (name === "whisk (swing .6)" ? PP.whiskStrands(t, { x: 250, y: 150, k: 2.2, n: 4 }) : "");
  else s += PP[kind]({ ...st, t });
  s += `<path d="M${st.x - 5},${st.y} h10 M${st.x},${st.y - 5} v10" stroke="#f0f" stroke-width="1"/>`;
  cells.push(`<svg x="${cx}" y="${cy}" width="300" height="300" viewBox="0 0 300 300">${s}${lab(name, 150, 292)}</svg>`);
});
// ---- bottom: in a stock hand (crop 300 x 300 round the hand; k person 120)
const WHO = { brush: "wife-pine", whisk: "taoist-grey", sword: "taoist-grey", gourd: "taoist-grey", lamp: "wife-pine", candle: "girl-loops", silk: "girl-loops", stick: "beggar-rags" };
const HAND = {};
const bottom = [];
const KP = 120;   // person head height px
const kinds = ["brush", "whisk", "sword", "gourd", "lamp", "candle", "silk", "stick"];
const stFor = { whisk: { swing: 0.2 }, gourd: {}, lamp: { level: 1 }, candle: { level: 1 }, silk: { sway: 0.3 }, sword: {}, brush: {}, stick: {} };
for (let i = 0; i < 8; i++) {
  const kind = kinds[i], P = preset(WHO[kind], { owner: kind }), A = actor(P, { dir: 1 });
  const aim = { sword: [1.0, 4.4], brush: [1.0, 4.6], stick: [1.0, 3.3], whisk: [1.0, 3.9], gourd: [1.0, 3.6], lamp: [1.0, 3.7], candle: [1.0, 3.7], silk: [1.0, 4.0] }[kind];
  const st0 = reachTo(A, A.rest(0), "R", () => aim, { t: 0, ramp: 0.01, t0: 0, pose: "hold" });
  const at = { x: 150 - 40, y: 440, k: KP, yaw: 35, on: "floor" };
  const kk = KP / 25.5;
  const spec = PP.holdSpec(kind, kk, { ...stFor[kind], t: 0.4 });
  const fig = drawLayered(P, st0.pose, at), h = holdProp(P, st0.pose, at, "R", spec);
  const cx = (i % 4) * 300, cy = 600 + Math.floor(i / 4) * 300;
  // crop window: centre on the hand
  const ox = 150 - h.x, oy = 150 - h.y;
  HAND[kind] = `<svg x="${cx}" y="${cy}" width="300" height="300" viewBox="0 0 300 300"><g transform="translate(${ox.toFixed(1)} ${oy.toFixed(1)})">${fig}${h.svg}</g>${lab(kind + " in hand", 150, 292)}</svg>`;
  bottom.push([kind, cx, cy]);
}
const wall = `<rect width="1200" height="1200" fill="${M.bwall}"/>`;
const sheetSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="1200" viewBox="0 0 1200 1200">${PK.defs()}${wall}${cells.join("")}${kinds.map((k) => HAND[k].replace("<svg ", `<svg style="background:${M.bwall}" `)).join("")}</svg>`;
const br = await chromium.launch();
const pg = await br.newPage({ viewport: { width: 1200, height: 1200 } });
await pg.setContent(`<body style="margin:0;background:#000">${sheetSvg}</body>`);
writeFileSync(OUT + "props.jpg", await pg.screenshot({ type: "jpeg", quality: 90 }));
console.log("wrote", OUT + "props.jpg");
await br.close();
