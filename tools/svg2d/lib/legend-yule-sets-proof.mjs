// The Yule Cat (Jólakötturinn): BAÐSTOFA SET PROOF SHEET (<= 1600 px).
// Renders a 5x2 contact sheet (1560x1146) proving ALL 8 views + ALL 6 windowStates + ALL tableStates:
//   Row 1: wideWindow (intact/normal), wideWindow (ajar/normal), wideWindow (cracked+barred/normal),
//          tableRecoil (shattered/normal), interiorClimax (demolished/ripped)
//   Row 2: sillCrack (shattered/wedged), hearthClose, raftersOverhead (dustT), floorStalk (demolished), darkClose
// Deterministic math only (no Math.random(), no Date.now()).

import * as LK from "./legend-yule-look.mjs";
import { drawBadstofa } from "./legend-yule-sets.mjs";
import { resetIds as resetStockIds } from "./folklore/stock/draw.mjs";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { mkdirSync } from "node:fs";
import { dirname } from "node:path";

const { W, H, INK } = LK;

const TILES = [
  { label: "1. wideWindow | intact + normal", view: "wideWindow", t: 0.4, mood: -0.1, opts: { windowState: "intact", tableState: "normal", seed: 101 } },
  { label: "2. wideWindow | ajar + normal", view: "wideWindow", t: 1.2, mood: 0.35, opts: { windowState: "ajar", tableState: "normal", seed: 103 } },
  { label: "3. wideWindow | barred + cracked", view: "wideWindow", t: 2.0, mood: 0.48, opts: { windowState: "cracked", tableState: "normal", crackProgress: 0.92, seed: 105 } },
  { label: "4. tableRecoil | shattered + normal", view: "tableRecoil", t: 2.8, mood: 0.62, opts: { windowState: "shattered", tableState: "normal", seed: 201 } },
  { label: "5. interiorClimax | demolished + ripped", view: "interiorClimax", t: 4.1, mood: 0.85, opts: { windowState: "demolished", tableState: "ripped", seed: 301 } },
  { label: "6. sillCrack | shattered + wedged", view: "sillCrack", t: 3.4, mood: 0.72, opts: { windowState: "shattered", tableState: "wedged", seed: 401 } },
  { label: "7. hearthClose | warm hearth (no basket)", view: "hearthClose", t: 0.9, mood: -0.35, opts: { fire: 1.15, seed: 501 } },
  { label: "8. raftersOverhead | herbs + dust", view: "raftersOverhead", t: 1.8, mood: 0.42, opts: { dustT: 1.6, dustAmt: 1.1, seed: 601 } },
  { label: "9. floorStalk | demolished floor", view: "floorStalk", t: 5.0, mood: 0.78, opts: { windowState: "demolished", seed: 701 } },
  { label: "10. darkClose | moody close-up", view: "darkClose", t: 2.5, mood: 0.55, opts: { fire: 1.0, seed: 801 } },
];

const COLS = 5;
const ROWS = 2;
const TILE_W = 296;
const TILE_H = Math.round((TILE_W * H) / W); // 526
const PAD = 12;
const LABEL_H = 26;
const SHEET_W = COLS * TILE_W + (COLS + 1) * PAD; // 1552 <= 1600
const SHEET_H = ROWS * (TILE_H + LABEL_H) + (ROWS + 1) * PAD; // 1140 <= 1600

export function buildSheetSvg() {
  LK.resetIds();
  resetStockIds();
  LK.mood(0.15);

  let body = `<rect width="${SHEET_W}" height="${SHEET_H}" fill="#0f1018"/>`;

  TILES.forEach((tile, idx) => {
    const col = idx % COLS;
    const row = Math.floor(idx / COLS);
    const tx = PAD + col * (TILE_W + PAD);
    const ty = PAD + row * (TILE_H + LABEL_H + PAD);
    const scale = TILE_W / W;
    const cid = LK.uid("tile");

    LK.mood(tile.mood);
    const set = drawBadstofa(tile.view, tile.t, tile.opts);

    body += `<text x="${tx + 4}" y="${ty + 18}" font-family="Segoe UI, sans-serif" font-size="13.5" font-weight="700" fill="#e8e2d0">${tile.label}</text>`;
    body += `<clipPath id="${cid}"><rect x="${tx}" y="${ty + LABEL_H}" width="${TILE_W}" height="${TILE_H}" rx="4"/></clipPath>`;
    body += `<g clip-path="url(#${cid})">`;
    body += `<g transform="translate(${tx},${ty + LABEL_H}) scale(${scale.toFixed(6)})">`;
    body += `<rect width="${W}" height="${H}" fill="#141320"/>`;
    body += set.back + set.mid + set.front;
    body += LK.grade() + LK.vignette() + LK.grain(11 + idx, 0.032);
    body += `</g></g>`;
    body += `<rect x="${tx}" y="${ty + LABEL_H}" width="${TILE_W}" height="${TILE_H}" rx="4" fill="none" stroke="#3c4258" stroke-width="1.5"/>`;
  });

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${SHEET_W}" height="${SHEET_H}" viewBox="0 0 ${SHEET_W} ${SHEET_H}">${LK.defs()}${body}</svg>`;
}

const DEFAULT_OUT = "d:\\viral engine\\yule-cat\\code-proofs\\sets-proof.png";
const CHROME_PATH = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";

async function renderPng(outPath = DEFAULT_OUT) {
  const svg = buildSheetSvg();
  mkdirSync(dirname(outPath), { recursive: true });
  const req = createRequire(import.meta.url);
  const { chromium } = req("playwright-core");
  const browser = await chromium.launch({ executablePath: CHROME_PATH, headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: SHEET_W, height: SHEET_H }, deviceScaleFactor: 1 });
    await page.setContent(`<!doctype html><html><body style="margin:0;padding:0;overflow:hidden;background:#0f1018">${svg}</body></html>`);
    await page.screenshot({ path: outPath, type: "png", clip: { x: 0, y: 0, width: SHEET_W, height: SHEET_H } });
    console.log(`Rendered ${SHEET_W}x${SHEET_H} baðstofa sets proof -> ${outPath}`);
  } finally {
    await browser.close();
  }
}

if (process.argv[1] && fileURLToPath(import.meta.url).toLowerCase() === process.argv[1].toLowerCase()) {
  const idx = process.argv.indexOf("--out");
  const out = idx >= 0 && process.argv[idx + 1] ? process.argv[idx + 1] : DEFAULT_OUT;
  await renderPng(out);
}
