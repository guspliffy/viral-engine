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
import { actor } from "./folklore/stock/actions.mjs";
import { reachTo, holdProp } from "./folklore/stock/hold.mjs";
import { setVerandaHammock, setSleepOutScreen, setYardWide, setVerandaClimax } from "./legend-dropbear-sets.mjs";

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

  // ---------------- BAND 2: GRANDPA (front w/ bush hat, 3/4 w/o hat, seated w/ held torch & bat)
  const mFloor = 1280;
  const mK = 78;
  const calmEye = { state: "calm", look: 0, up: 0 };
  // Front with battered wide-brimmed bush hat
  s += drawGrandpa(grandpa, { expr: calmEye }, { x: 195, y: mFloor, k: mK, yaw: 0 }, { hat: true });
  // 3/4 view without hat (level calm gaze!)
  s += drawGrandpa(grandpa, { expr: calmEye, head: { nod: 0, turn: 0, tilt: 0 } }, { x: 485, y: mFloor, k: mK, yaw: 42 }, { hat: false });

  // Seated Grandpa with folding stool, torch & cricket bat HELD via reachTo + holdProp (ZERO floating props!)
  const seatX = 835, seatY = 1090;
  s += drawFoldingStool(seatX + 38, seatY);
  const sitPose = sitToStand(0, { dir: "up" }, grandpa.def.prop);
  sitPose.expr = calmEye;
  sitPose.head = { ...(sitPose.head ?? {}), nod: 0 };
  const A = actor(grandpa, { dir: -1 });
  let st = { pose: sitPose, Y: -52, x: 0 };
  // Right hand raises torch out forward-left
  st = reachTo(A, st, "R", () => [-1.35, 3.85, 0.3], { t: 0, t0: -1, t1: 10, ramp: 0.2, step: false, pose: "hold" });
  // Left hand grips cricket bat handle across lap
  st = reachTo(A, st, "L", () => [0.25, 2.35, 0.9], { t: 0, t0: -1, t1: 10, ramp: 0.2, step: false, pose: "hold" });
  const gpAt = { x: seatX + 20 + st.x * 78, y: seatY + 195, k: 78, yaw: st.Y };
  const torchHeld = holdProp(grandpa, st.pose, gpAt, "R", {
    id: "torch",
    grip: [20, 0],
    len: 100,
    turn: true,
    rot0: 180,
    k: 0.52,
    draw: (x, y, rot) => drawTorch(x, y, 0.52, { rot, on: true, onLight: true, beamLen: 180, beamSpread: 78 }),
  });
  const batHeld = holdProp(grandpa, st.pose, gpAt, "L", {
    id: "bat",
    grip: [68, 0],
    len: 200,
    turn: false,
    rot0: 2,
    k: 0.72,
    draw: (x, y, rot) => drawCricketBat(x, y, 0.72, { rot }),
  });
  s += drawGrandpa(grandpa, st.pose, gpAt, { hat: false });
  s += torchHeld.svg;
  s += batHeld.svg;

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

function buildSetsPreviewSvg() {
  const s1 = setVerandaHammock(0);
  const s2 = setSleepOutScreen(0);
  const s3 = setYardWide(0);
  const s4 = setVerandaClimax(0);
  const panel = (x, y, inner) =>
    `<g transform="translate(${x},${y}) scale(0.5)"><svg width="1080" height="1920" viewBox="0 0 1080 1920">${inner}</svg></g>`;
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">` +
    `<rect width="${W}" height="${H}" fill="#15111c"/>` +
    panel(0, 0, s1.back + s1.front) +
    panel(540, 0, s2.back + s2.mesh + s2.front) +
    panel(0, 960, s3.back + s3.front) +
    panel(540, 960, s4.back + s4.front) +
    `<line x1="540" y1="0" x2="540" y2="1920" stroke="#efe8c4" stroke-width="3" opacity="0.6"/>` +
    `<line x1="0" y1="960" x2="1080" y2="960" stroke="#efe8c4" stroke-width="3" opacity="0.6"/>` +
    `</svg>`
  );
}

async function render() {
  const svg = buildSvg();
  const setsSvg = buildSetsPreviewSvg();
  const setsOut = "d:\\viral engine\\drop-bear\\code-proofs\\code-00-sets-preview.png";
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  fs.writeFileSync(OUT.replace(/\.png$/i, ".svg"), svg, "utf8");
  fs.writeFileSync(setsOut.replace(/\.png$/i, ".svg"), setsSvg, "utf8");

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
    await page.setContent(`<!doctype html><html><body style="margin:0;padding:0;overflow:hidden;background:#15111c">${setsSvg}</body></html>`);
    await page.screenshot({ path: setsOut, fullPage: false });
  } finally {
    await browser.close();
  }
  console.log(`Rendered ${OUT} (${fs.statSync(OUT).size} bytes)`);
  console.log(`Rendered ${setsOut} (${fs.statSync(setsOut).size} bytes)`);
}

render().catch((err) => {
  console.error(err);
  process.exit(1);
});
