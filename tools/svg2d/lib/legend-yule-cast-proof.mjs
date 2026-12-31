// The Yule Cat (Jólakötturinn) — Cast & Hero Props Code Proof Sheet (1200x1560 PNG)
// Proves: Sól (bare & clasped & shrug/profile, yaw 0/35/90, 3 expressions + tear),
// Amma (bare & clasped & kneeling, 3 open-eye expressions + tear, sleeve patch + cuff close-up),
// and all locked hero props (capelet, knitting 12 loops & 2 loops unraveling, yarn skein intact & slashed,
// carved wall clock 11:58 & 12:00 with ZERO numbers, hanging brass oil lamp lit & snuffed, wooden hearth stool).
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import {
  resetIds,
  makeSol,
  drawSol,
  makeAmma,
  drawAmma,
  drawCapelet,
  drawKnitting,
  drawYarnSkein,
  drawWallClock,
  drawOilLamp,
  drawHearthStool,
  drawPatchCuffClose,
  kneel,
  stand,
} from "./legend-yule-cast.mjs";
import { grain, INK } from "./legend-yule-look.mjs";

const require = createRequire(import.meta.url);
const OUT = "d:\\viral engine\\yule-cat\\code-proofs\\cast-proof.png";
const W = 1200;
const H = 1560;

// Helper to draw a clipped head-and-shoulders expression bust portrait (matching lookbook middle panels)
function drawBust(cx, cy, r, drawFn) {
  const cid = `bust_${Math.round(cx)}_${Math.round(cy)}`;
  return (
    `<defs><clipPath id="${cid}"><rect x="${cx - r}" y="${cy - r}" width="${r * 2}" height="${r * 2}" rx="12"/></clipPath></defs>` +
    `<rect x="${cx - r}" y="${cy - r}" width="${r * 2}" height="${r * 2}" rx="12" fill="#23203a" stroke="#4c4668" stroke-width="2"/>` +
    `<g clip-path="url(#${cid})">${drawFn()}</g>` +
    `<rect x="${cx - r}" y="${cy - r}" width="${r * 2}" height="${r * 2}" rx="12" fill="none" stroke="#4c4668" stroke-width="2"/>`
  );
}

function buildSvg() {
  resetIds();
  const sol = makeSol("sol");
  const amma = makeAmma("amma");

  let s = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">`;
  s += `<defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">` +
    `<stop offset="0%" stop-color="#1c1930"/><stop offset="55%" stop-color="#27223d"/><stop offset="100%" stop-color="#1a172c"/>` +
    `</linearGradient></defs>`;
  s += `<rect width="${W}" height="${H}" fill="url(#bg)"/>`;

  // Subtle band dividers & ground lines (clean studio sheet layout, zero text clutter)
  for (const dy of [452, 922, 1236]) {
    s += `<line x1="36" y1="${dy}" x2="${W - 36}" y2="${dy}" stroke="#4e486c" stroke-width="2.5" opacity="0.72"/>`;
  }
  s += `<line x1="56" y1="422" x2="735" y2="422" stroke="#5b5478" stroke-width="2" opacity="0.65"/>`;
  s += `<line x1="56" y1="896" x2="735" y2="896" stroke="#5b5478" stroke-width="2" opacity="0.65"/>`;

  // ================================================================ BAND 1: SÓL (yaw 0 bare, yaw 35 clasped, yaw 90 shrug + 3 expression busts)
  const solFloor = 422;
  const solK = 72;
  const solStand = stand(0, {}, sol.def.prop);

  // 1a. Sól bare (yaw 0): slate-blue dress, Peter-Pan collar, stitched patches, dark stockings, shoes
  s += drawSol(sol, { ...solStand, expr: "stern" }, { x: 145, y: solFloor, k: solK, yaw: 0 }, { capelet: "none" });
  // 1b. Sól clasped capelet (yaw 35): crimson Nordic-star wool capelet with front brass clasp snapped shut
  s += drawSol(sol, { ...solStand, expr: "calm" }, { x: 375, y: solFloor, k: solK, yaw: 35 }, { capelet: "clasped" });
  // 1c. Sól profile (yaw 90, shrugging capelet off shoulders, fear + teardrop)
  s += drawSol(sol, { ...solStand, expr: "fear" }, { x: 605, y: solFloor, k: solK, yaw: 90 }, { capelet: "shrug", capeletShrug: 0.85, tear: 0.65 });

  // 1d. Sól 3 expression busts (stern, calm, fear + crying tear) + unclasped capelet preview
  const bustR = 64;
  const bustK = 88;
  s += drawBust(832, 155, bustR, () =>
    drawSol(sol, { ...solStand, expr: "stern" }, { x: 832, y: 155 + bustK * 4.42, k: bustK, yaw: 0 }, { capelet: "none" })
  );
  s += drawBust(978, 155, bustR, () =>
    drawSol(sol, { ...solStand, expr: "calm" }, { x: 978, y: 155 + bustK * 4.42, k: bustK, yaw: 14 }, { capelet: "none" })
  );
  s += drawBust(1122, 155, bustR, () =>
    drawSol(sol, { ...solStand, expr: "fear" }, { x: 1122, y: 155 + bustK * 4.42, k: bustK, yaw: -12 }, { capelet: "none", tear: 0.65 })
  );
  // Sól bust wearing clasped & unclasped capelet closeup
  s += drawBust(905, 325, 76, () =>
    drawSol(sol, { ...solStand, expr: "fear" }, { x: 905, y: 325 + 94 * 4.35, k: 94, yaw: 18 }, { capelet: "clasped", tear: 0.45 })
  );
  s += drawBust(1080, 325, 76, () =>
    drawSol(sol, { ...solStand, expr: "scream" }, { x: 1080, y: 325 + 94 * 4.35, k: 94, yaw: -16 }, { capelet: "unclasped", tear: 0.75 })
  );

  // ================================================================ BAND 2: AMMA (yaw 0 bare, yaw 35 clasped, kneeling clasped + 3 busts + S16 cuff)
  const ammaFloor = 896;
  const ammaK = 70;
  const ammaStand = stand(0, {}, amma.def.prop);
  const ammaKneel = kneel(1.2, { dir: "down", knees: "both", lean: 0 }, amma.def.prop);
  ammaKneel.cloth = { kneel: 1 };

  // 2a. Amma bare (yaw 0, calm OPEN eyes!)
  s += drawAmma(amma, { ...ammaStand, expr: "calm" }, { x: 145, y: ammaFloor, k: ammaK, yaw: 0 }, { capelet: "none" });
  // 2b. Amma clasped capelet (yaw 35, stern OPEN eyes!)
  s += drawAmma(amma, { ...ammaStand, expr: "stern" }, { x: 375, y: ammaFloor, k: ammaK, yaw: 35 }, { capelet: "clasped" });
  // 2c. Amma kneeling in clasped capelet (key-I3-climax pose, fear + tear!)
  s += drawAmma(amma, { ...ammaKneel, expr: "fear" }, { x: 615, y: ammaFloor, k: ammaK, yaw: -42 }, { capelet: "clasped", tear: 0.6 });

  // 2d. Amma 3 expression busts (calm, stern, fear + tear — all OPEN eyes!)
  const aBustK = 82;
  s += drawBust(832, 570, bustR, () =>
    drawAmma(amma, { ...ammaStand, expr: "calm" }, { x: 832, y: 570 + aBustK * 5.02, k: aBustK, yaw: 0 }, { capelet: "none" })
  );
  s += drawBust(978, 570, bustR, () =>
    drawAmma(amma, { ...ammaStand, expr: "stern" }, { x: 978, y: 570 + aBustK * 5.02, k: aBustK, yaw: -16 }, { capelet: "none" })
  );
  s += drawBust(1122, 570, bustR, () =>
    drawAmma(amma, { ...ammaStand, expr: "fear" }, { x: 1122, y: 570 + aBustK * 5.02, k: aBustK, yaw: 16 }, { capelet: "clasped", tear: 0.65 })
  );

  // 2e. Tight close-up of Amma's worn patched charcoal-brown cuff (S16 sniff beat!)
  s += `<rect x="772" y="672" width="404" height="214" rx="14" fill="#23203a" stroke="#4c4668" stroke-width="2"/>`;
  s += drawPatchCuffClose(980, 779, 0.98, { rot: -4 });

  // ================================================================ BAND 3: HERO WOOL & KNITTING PROPS
  // 3a. Standalone capelet (worn clasped showcase)
  s += drawCapelet(148, 1086, 0.86, { state: "worn", claspOpen: false });
  // 3b. Standalone capelet (held dangled from hood + dynamic whip preview)
  s += drawCapelet(352, 1086, 0.76, { state: "held", claspOpen: false });
  s += drawCapelet(546, 1084, 0.62, { state: "whip", claspOpen: true, rot: -10 });
  // 3c. Knitting needles: 12 live loops + full frayed red yarn tail
  s += drawKnitting(738, 1082, 0.80, { loops: 12, tailLen: 0.92, unravel: 0, phase: 0 });
  // 3d. Knitting needles: 2 loops left + S22 unraveling cascade + short shrinking cut tail
  s += drawKnitting(948, 1082, 0.80, { loops: 2, tailLen: 0.28, unravel: 0.88, phase: 1.4 });
  // 3e. Single red yarn skein (S03-S05 ONLY: intact & slashed)
  s += drawYarnSkein(1118, 1020, 0.72, { state: "intact" });
  s += drawYarnSkein(1118, 1148, 0.72, { state: "slashed" });

  // ================================================================ BAND 4: CLOCKS, OIL LAMPS & HEARTH STOOL
  // 4a. Carved wall clock at 11:58 (tick marks only, zero numbers!)
  s += drawWallClock(148, 1388, 0.88, { hour: 11, minute: 58, pendulumDeg: -10 });
  // 4b. Carved wall clock at 12:00 midnight + chime vibration arcs!
  s += drawWallClock(362, 1388, 0.88, { hour: 12, minute: 0, pendulumDeg: 9, chimePulse: 0.55 });
  // 4c. Hanging brass oil lamp (lit + smooth Gaussian air() glow)
  s += drawOilLamp(588, 1412, 0.92, { swayDeg: 4, flicker: 0.8, glowR: 150, glowA: 0.50, chainLinks: 3 });
  // 4d. Hanging brass oil lamp (snuffed with curling S33 smoke wisp)
  s += drawOilLamp(792, 1412, 0.86, { swayDeg: -3, snuffed: 0.65, chainLinks: 3 });
  // 4e. Rustic wooden hearth stool + dropped capelet anchored directly to stool.seatPt!
  const stool = drawHearthStool(1024, 1502, 1.02);
  s += stool.svg;
  s += drawCapelet(stool.seatPt[0], stool.seatPt[1] - 18, 0.52, { state: "dropped" });

  // Subtle painterly paper grain across sheet
  s += grain(7, 0.024);
  s += `</svg>`;
  return s;
}

async function render() {
  const svg = buildSvg();
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  fs.writeFileSync(OUT.replace(/\.png$/i, ".svg"), svg, "utf8");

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
    await page.setContent(`<!doctype html><html><body style="margin:0;padding:0;overflow:hidden;background:#1c1930">${svg}</body></html>`);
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
