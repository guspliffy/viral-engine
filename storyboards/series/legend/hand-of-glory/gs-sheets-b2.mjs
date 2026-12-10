// Hand of Glory B2 sheets: door (+ bar 0/.5/1, open), stairsSide, stairsDown, chair x their light states, section 5/6 moods.
//   node storyboards/series/legend/hand-of-glory/gs-sheets-b2.mjs [--only door|stairsSide|stairsDown|chair] [--full <case> ]
// Writes proof/b2-sheet-<view>.png (3 x 2 cells of 320 x 569, <= 1200 px), prints mean luminance + near-black % per case, and with --full
// proof/b2-full-<case>.png (1080 x 1920 frame). Stills only.
import { createRequire } from "node:module";
import { writeFileSync, mkdirSync } from "node:fs";
import { LK } from "../../../../tools/svg2d/lib/legend-glory-sets.mjs";
import { HOUSE, resetIds } from "../../../../tools/svg2d/lib/legend-glory-sets-house.mjs";
import { cam } from "../../../../tools/svg2d/lib/folklore/sets.mjs";
const require = createRequire(import.meta.url);
let chromium; try { ({ chromium } = require("playwright")); } catch { ({ chromium } = require("/opt/node-tools/node_modules/playwright")); }
const DIR = new URL("./proof/", import.meta.url).pathname; mkdirSync(DIR, { recursive: true });
let OUT = null; try { OUT = await import("../../../../tools/svg2d/lib/legend-glory-sets-out.mjs"); } catch { OUT = null; }
const moorPlate = OUT?.moor ? (C) => { try { const S = OUT.moor(LK, C, { light: "MOON" }); return S.back + S.mid + S.front + S.light; } catch (e) { return ""; } } : undefined;

// [id, view, opts, threat, cam]   (threat from DESIGN-SETS section 6)
const CASES = [
  ["door-barred", "door", { bar: 0, light: { fire: 0.85, hand: 1, door: 1 } }, 0.7, cam(1, 540, 960)],
  ["door-bar.5", "door", { bar: 0.5, light: { fire: 0.85, door: 1 } }, 0.9, cam(1, 540, 960)],
  ["door-bar1", "door", { bar: 1, bounce: 3, light: { fire: 0.45, door: 1 } }, 0.6, cam(1, 540, 960)],
  ["door-open", "door", { bar: 0.5, open: 0.8, moor: moorPlate, light: { door: 1, dark: 0.5, fire: 0.85 } }, 0.9, cam(1, 540, 960)],
  ["door-blows", "door", { bar: 0, jump: 5, dust: 0.6, light: { door: 1, fire: 0.45 } }, 0.7, cam(1.6, 540, 986)],
  ["door-dark", "door", { bar: 0, light: { dark: 1, fire: 0.15 } }, 0.5, cam(1, 700, 960)],
  ["stairsSide-hand", "stairsSide", { light: { hand: 1, fire: 0.35 }, shadow: { x: 540, y: 1330, h: 1250 } }, 0.75, cam(1, 700, 1150)],
  ["stairsSide-spread", "stairsSide", { light: { spread: 1, fire: 0.35 }, spread: 0.7 }, 0.8, cam(1.2, 700, 900)],
  ["stairsSide-wide", "stairsSide", { light: { hand: 1, fire: 0.35 } }, 0.85, cam(0.62, 700, 1000)],
  ["stairsSide-top", "stairsSide", { light: { hand: 1 }, shadow: { x: 1210, y: 760, h: 1100 } }, 0.75, cam(1, 1250, 700)],
  ["stairsDown-spread", "stairsDown", { light: { fire: 0.85, spread: 1 } }, 0.7, cam(1, 540, 960)],
  ["stairsDown-calm", "stairsDown", { light: { fire: 0.85 } }, 0.7, cam(1, 540, 960)],
  ["chair-spread", "chair", { light: { spread: 1 } }, 0.7, cam(1, 540, 960)],
  ["chair-face", "chair", { light: { spread: 1 } }, 0.85, cam(1.7, 520, 800)],
  ["chair-dark", "chair", { light: { dark: 1 } }, 0.5, cam(1, 540, 960)],
  ["chair-gun", "chair", { light: { dark: 1 } }, 0.5, cam(1.3, 600, 760)],
];
const args = process.argv.slice(2), only = args.includes("--only") ? args[args.indexOf("--only") + 1] : null, full = args.includes("--full") ? args[args.indexOf("--full") + 1] : null;
const browser = await chromium.launch(), pg = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
const frame = (view, o, th, C) => {
  resetIds(); LK.mood(th); const S = HOUSE[view](LK, C, o);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920"><defs>${LK.defs()}</defs><rect width="1080" height="1920" fill="${LK.M.under}"/>${S.back}${S.mid}${S.front}${S.light}${LK.grade()}${LK.vignette()}${LK.grain(5)}</svg>`;
};
const shot = async (svg) => { await pg.setContent(`<body style="margin:0;background:#000">${svg}</body>`); return pg.screenshot({ type: "png" }); };
const stats = (png) => pg.evaluate(async (b64) => {
  const im = new Image(); im.src = "data:image/png;base64," + b64; await im.decode();
  const c = document.createElement("canvas"); c.width = 270; c.height = 480; const x = c.getContext("2d"); x.drawImage(im, 0, 0, 270, 480); const d = x.getImageData(0, 0, 270, 480).data; let s = 0, nb = 0;
  for (let i = 0; i < d.length; i += 4) { const l = 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]; s += l; if (l < 25.5) nb++; }
  return { lum: +(s / (d.length / 4) / 2.55).toFixed(1), black: +(nb / (d.length / 4) * 100).toFixed(1) };
}, png.toString("base64"));
const cells = {};
for (const [id, view, o, th, C] of CASES) {
  if (only && view !== only) continue; if (full && id !== full) continue;
  const png = await shot(frame(view, o, th, C)), st = await stats(png); (cells[view] ??= []).push({ id, png, ...st });
  if (full) writeFileSync(DIR + `b2-full-${id}.png`, png);
  console.log(`${id.padEnd(20)} th ${String(th).padEnd(4)} lum ${String(st.lum).padStart(5)}%  near-black ${String(st.black).padStart(5)}%  ${st.lum < 22 ? "LOW" : ""}${st.black > 30 ? " BLACK" : ""}`);
}
if (!full) for (const [view, cs] of Object.entries(cells)) {
  const cw = 320, ch = 569, cols = 3, rows = Math.ceil(cs.length / cols), Wd = cw * cols, Ht = ch * rows;
  let body = cs.map((c, i) => `<image x="${(i % cols) * cw}" y="${Math.floor(i / cols) * ch}" width="${cw}" height="${ch}" href="data:image/png;base64,${c.png.toString("base64")}"/><text x="${(i % cols) * cw + 6}" y="${Math.floor(i / cols) * ch + 18}" font-size="14" fill="#fff" stroke="#000" stroke-width="3" paint-order="stroke" font-family="monospace">${c.id} ${c.lum}%</text>`).join("");
  const p2 = await browser.newPage({ viewport: { width: Wd, height: Ht } }); await p2.setContent(`<body style="margin:0"><svg xmlns="http://www.w3.org/2000/svg" width="${Wd}" height="${Ht}">${body}</svg></body>`);
  writeFileSync(DIR + `b2-sheet-${view}.png`, await p2.screenshot({ type: "png" })); await p2.close(); console.log("wrote", `proof/b2-sheet-${view}.png`, Wd + "x" + Ht);
}
await browser.close();
