// Kishi props sheet (builder D). node storyboards/series/legend/kishi/proof/props-sheet.mjs [outdir]
// Writes props-sheet-k4-t0.png, -k4-t08.png (every kind, k 4) and props-sheet-k12-t0.png, -k12-t08.png (close kinds, k 12), 1200 px long edge. Deterministic.
import { createRequire } from "node:module";
import { writeFileSync } from "node:fs";
import * as LK from "../../../../../tools/svg2d/lib/legend-kishi-look.mjs";
import * as KP from "../../../../../tools/svg2d/lib/legend-kishi-props.mjs";
const require = createRequire(import.meta.url);
let chromium; try { ({ chromium } = require("playwright")); } catch { ({ chromium } = require("/opt/node-tools/node_modules/playwright")); }
const OUT = process.argv[2] || new URL("./", import.meta.url).pathname;
// [kind, st, cx, baseline y, label]
const K4 = [
  ["stool", {}, 70, 250], ["stool2", { lit: 1 }, 170, 250], ["threeStones", { fire: 0.7 }, 300, 250], ["blackPot", { glow: 1 }, 420, 250], ["honeyGourd", { honey: 1 }, 500, 250],
  ["henBasket", { headYaw: [0.9, -0.9, 0] }, 610, 250], ["hen", { dir: 1, yaw: 0.6 }, 740, 218], ["hen", { dir: -1, pose: "sit", yaw: 0, kind: 1 }, 810, 250], ["mortar", {}, 900, 250], ["pestle", { rot: 12 }, 1000, 250], ["pot", {}, 1110, 250],
  ["smallPot", {}, 70, 480], ["broom", {}, 150, 480], ["gourdHang", { n: 3 }, 270, 330], ["milletBundle", {}, 400, 345], ["grindStone", {}, 520, 480], ["winnow", {}, 680, 480], ["spindle", { thread: [12, -24] }, 780, 480], ["bar", { rot: 0 }, 900, 440], ["bar", { state: "lean" }, 1010, 470], ["herbBundle", {}, 1110, 340],
  ["beads", { state: "worn" }, 80, 700], ["beads", { state: "rolling", u: 0.55, to: [0, -150] }, 190, 730], ["beads", { state: "onGround" }, 330, 700], ["lusona", {}, 500, 690], ["footprints", { n: 6, step: 40 }, 700, 770], ["lusona", { draw: 0.5 }, 880, 690], ["threeStones", { fire: 0.5, still: true, sq: 0.55 }, 1060, 700],
];
const K12 = [
  ["henBasket", { headYaw: [0.9, -0.9, 0.2] }, 370, 600], ["hen", { dir: 1, yaw: 0.2, s: 0.8 }, 990, 400],
  ["honeyGourd", { honey: 1 }, 110, 1150], ["stool", { lit: -1 }, 380, 1150], ["beads", { state: "worn" }, 690, 1000], ["spindle", { thread: [14, -22] }, 880, 1150], ["herbBundle", {}, 1070, 780],
];
const k4 = 4, k12 = 12;
async function sheet(name, list, k, th, W, H, br) {
  LK.resetIds(); LK.mood(th); KP.resetIds();
  let body = `<defs>${LK.defs ? "" : ""}</defs><rect width="${W}" height="${H}" fill="${LK.M.yard}"/>`;
  for (let y = 0; y < H; y += 40) body += `<rect y="${y}" width="${W}" height="20" fill="${LK.M.yardShadow}" opacity=".12"/>`;
  list.forEach(([kind, st, cx, by]) => { body += KP.prop(kind, cx, by, k, st, 0.4); body += `<text x="${cx - 36}" y="${by + 14}" font-size="11" font-family="monospace" fill="#fff" stroke="#000" stroke-width="0.4">${kind}${st.state ? ":" + st.state : ""}</text>`; });
  body += `<text x="6" y="14" font-size="13" font-family="monospace" fill="#fff" stroke="#000" stroke-width="0.4">k ${k}  threat ${th}</text>`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${LK.defs()}${body}</svg>`;
  const pg = await br.newPage({ viewport: { width: W, height: H } });
  await pg.setContent(`<body style="margin:0;background:#000">${svg}</body>`);
  writeFileSync(OUT + name, await pg.screenshot({ type: "png" })); await pg.close(); console.log("wrote", OUT + name);
}
const br = await chromium.launch();
for (const [tn, th] of [["t0", 0], ["t08", 0.8]]) { await sheet(`props-sheet-k4-${tn}.png`, K4, k4, th, 1200, 820, br); await sheet(`props-sheet-k12-${tn}.png`, K12, k12, th, 1200, 1200, br); }
await br.close();
