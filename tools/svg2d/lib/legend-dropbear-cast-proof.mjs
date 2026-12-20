// The Drop Bear — Cast & Props Code Proof Sheet (1080x1920 PNG)
// Renders Band 1 (Girl front / 3/4 / profile + behind-ear inset), Band 2 (Grandpa hat / no-hat / seated with torch & bat),
// Band 3 (Jar openFull, Torch w/ beam, CricketBat, Slashed Hammock). ZERO text or labels anywhere.
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import {
  resetIds,
  makeGirl,
  drawGirl,
  drawEarInset,
  makeGrandpa,
  drawGrandpa,
  drawJar,
  drawTorch,
  drawCricketBat,
  drawVerandaHammock,
} from "./legend-dropbear-cast.mjs";
import { grain } from "./folklore/look.mjs";
import { sitToStand } from "./kit/moves.mjs";

const require = createRequire(import.meta.url);
const OUT = "d:\\viral engine\\drop-bear\\code-proofs\\code-02-cast-props-sheet.png";
const W = 1080, H = 1920;

// Simple wooden folding stool for Grandpa seated pose
function drawFoldingStool(cx, seatY) {
  const sw = 3.2, ink = "#15111c";
  return (
    `<g stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round">` +
    // Back crossed leg
    `<line x1="${cx - 48}" y1="${seatY + 14}" x2="${cx + 58}" y2="${seatY + 188}" stroke="#6c5036" stroke-width="14"/>` +
    `<line x1="${cx + 52}" y1="${seatY + 14}" x2="${cx - 56}" y2="${seatY + 188}" stroke="#6c5036" stroke-width="14"/>` +
    `<line x1="${cx - 48}" y1="${seatY + 14}" x2="${cx + 58}" y2="${seatY + 188}" stroke="${ink}" stroke-width="3" fill="none"/>` +
    // Front crossed legs
    `<line x1="${cx - 64}" y1="${seatY + 12}" x2="${cx + 42}" y2="${seatY + 194}" stroke="#8a6848" stroke-width="16"/>` +
    `<line x1="${cx + 46}" y1="${seatY + 12}" x2="${cx - 60}" y2="${seatY + 194}" stroke="#8a6848" stroke-width="16"/>` +
    `<line x1="${cx - 64}" y1="${seatY + 12}" x2="${cx + 42}" y2="${seatY + 194}" stroke="${ink}" stroke-width="3"/>` +
    `<line x1="${cx + 46}" y1="${seatY + 12}" x2="${cx - 60}" y2="${seatY + 194}" stroke="${ink}" stroke-width="3"/>` +
    // Horizontal crossbars
    `<rect x="${cx - 72}" y="${seatY - 4}" width="144" height="22" rx="5" fill="#9a7652"/>` +
    `<line x1="${cx - 52}" y1="${seatY + 140}" x2="${cx + 50}" y2="${seatY + 140}" stroke="#7a5a3a" stroke-width="10"/>` +
    `</g>`
  );
}

function buildSvg() {
  resetIds();
  const girl = makeGirl("girl");
  const grandpa = makeGrandpa("grandpa");

  let s = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">`;
  // Warm parchment background
  s += `<defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">` +
    `<stop offset="0%" stop-color="#f7f1de"/><stop offset="100%" stop-color="#efe6ca"/>` +
    `</linearGradient></defs>`;
  s += `<rect width="${W}" height="${H}" fill="url(#bg)"/>`;

  // Subtle divider lines between bands (matching v3 sheet)
  s += `<line x1="68" y1="640" x2="1012" y2="640" stroke="#3a3228" stroke-width="4" stroke-linecap="round" opacity="0.82"/>`;
  s += `<line x1="68" y1="1335" x2="1012" y2="1335" stroke="#3a3228" stroke-width="4" stroke-linecap="round" opacity="0.82"/>`;

  // ---------------- BAND 1: GIRL (front, 3/4, profile) + behind-ear smear inset
  const gFloor = 585;
  const gK = 80;
  // Front
  s += drawGirl(girl, { expr: "calm" }, { x: 185, y: gFloor, k: gK, yaw: 0 }, { earSmear: false });
  // 3/4 view (showing ear smear lightly behind ear)
  s += drawGirl(girl, { expr: "calm" }, { x: 405, y: gFloor, k: gK, yaw: 42 }, { earSmear: true });
  // Profile view (yaw -86 facing left)
  s += drawGirl(girl, { expr: "calm" }, { x: 615, y: gFloor, k: gK, yaw: -86 }, { earSmear: true });
  // Circular behind-ear close-up inset
  s += drawEarInset(865, 315, 138, true);

  // ---------------- BAND 2: GRANDPA (front w/ bush hat, 3/4 w/o hat, seated w/ torch & bat)
  const mFloor = 1280;
  const mK = 78;
  // Front with battered wide-brimmed bush hat
  s += drawGrandpa(grandpa, { expr: "stern" }, { x: 195, y: mFloor, k: mK, yaw: 0 }, { hat: true });
  // 3/4 view without hat
  s += drawGrandpa(grandpa, { expr: "calm" }, { x: 485, y: mFloor, k: mK, yaw: 42 }, { hat: false });

  // Seated Grandpa with folding stool, torch & cricket bat
  const seatX = 835, seatY = 1090;
  s += drawFoldingStool(seatX + 38, seatY);
  const sitPose = sitToStand(0, { dir: "up" }, grandpa.def.prop);
  sitPose.expr = "stern";
  s += drawGrandpa(
    grandpa,
    sitPose,
    { x: seatX + 20, y: seatY + 195, k: 78, yaw: -52 },
    { hat: false }
  );
  // Torch held raised on left side, Cricket bat resting across lap
  s += drawTorch(715, 985, 0.54, { rot: 36, on: true, onLight: true, beamLen: 155, beamSpread: 72 });
  s += drawCricketBat(795, 1110, 0.72, { rot: 4 });

  // ---------------- BAND 3: 4 HERO PROPS (zero text/labels!)
  // 1. Open brown glass jar full of glossy dark paste + detached yellow lid
  s += drawJar(295, 1525, 1.18, { state: "openFull" });
  // 2. Vintage silver-grey ribbed torch with flat golden beam
  s += drawTorch(825, 1510, 1.25, { rot: -4, on: true, onLight: true, beamLen: 340, beamSpread: 135 });
  // 3. Pale willow cricket bat with dark cross-taped handle
  s += drawCricketBat(295, 1775, 1.18, { rot: -26 });
  // 4. Striped veranda hammock cleanly ripped by 5 jagged parallel claw slashes
  s += drawVerandaHammock([515, 1695], [1005, 1695], { mode: "slashedEmpty", k: 78, floor: 1965, seat: 2.2 });

  // Subtle paper grain across sheet
  s += grain(7, 0.028);
  s += `</svg>`;
  return s;
}

async function render() {
  const svg = buildSvg();
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  const svgPath = OUT.replace(/\.png$/i, ".svg");
  fs.writeFileSync(svgPath, svg, "utf8");

  let playwright;
  try {
    playwright = require("playwright-core");
  } catch {
    playwright = require("D:\\viral-engine-repo\\node_modules\\playwright-core");
  }

  const browser = await playwright.chromium.launch({
    executablePath: "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    headless: true,
  });
  try {
    const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
    await page.setContent(`<!doctype html><html><body style="margin:0;padding:0;overflow:hidden;background:#f7f1de">${svg}</body></html>`);
    await page.screenshot({ path: OUT, fullPage: false });
  } finally {
    await browser.close();
  }
  console.log(`Rendered ${OUT} (${fs.statSync(OUT).size} bytes)`);
}

render().catch((err) => {
  console.error(err);
  process.exit(1);
});
