// The Drop Bear: 1080x1920 CODE-DRAWN CREATURE MODEL SHEET PROOF.
// Renders Top: drawHang on peeling-bark ghost gum branch in front of pale moon;
// Middle row: drawProwl on rusty corrugated tin, drawDrop starfish fall, drawClimb on white gum bark;
// Bottom row: 4 drawHead expressions (calm, sniff, snarl, dark).
// Deterministic math only (no Math.random(), no Date.now()).
import * as LK from "./legend-dropbear-look.mjs";
import * as DB from "./legend-dropbear-creature.mjs";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { mkdirSync } from "node:fs";
import { dirname } from "node:path";

const { W, H, E, INK, n, lerp, hash, smoothPath, wob, lightBlobs, ink, grain, uid } = LK;
const f1 = (v) => Math.round(v * 10) / 10;
const P = (x, y) => `${f1(x)},${f1(y)}`;

// ---- Peeling-bark white ghost gum branch + hanging eucalyptus leaves ----
function drawGumLeaf(x, y, angDeg, len = 84, wid = 17, seed = 1) {
  const rad = (angDeg * Math.PI) / 180;
  const bend = (hash(seed * 19) - 0.5) * 18;
  const d = `M0,0 C${P(wid, len * 0.28)} ${P(wid * 0.85 + bend, len * 0.72)} ${P(bend * 0.8, len)} C${P(-wid * 0.85 + bend, len * 0.72)} ${P(-wid, len * 0.28)} 0,0 Z`;
  const sh = `M0,0 C${P(wid, len * 0.28)} ${P(wid * 0.85 + bend, len * 0.72)} ${P(bend * 0.8, len)} Q${P(bend * 0.35, len * 0.5)} 0,0 Z`;
  return `<g transform="translate(${P(x, y)}) rotate(${f1(angDeg)})">` +
    `<path d="${d}" fill="${E.gumLeaf}"/>` +
    `<path d="${sh}" fill="${E.gumLeafT}" opacity="0.72"/>` +
    `<path d="M0,2 Q${P(bend * 0.35, len * 0.5)} ${P(bend * 0.75, len - 3)}" fill="none" stroke="${INK}" stroke-width="1.5" opacity="0.72"/>` +
    `<path d="${d}" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/></g>`;
}

function drawGumBranch() {
  let s = "";
  // Background hanging leaf sprays left & right
  const leftLeaves = [
    [52, 112, 16, 130, 18], [94, 138, 12, 152, 20], [148, 152, 8, 146, 19],
    [192, 184, 20, 128, 16], [238, 224, 14, 140, 17], [282, 212, 18, 124, 16],
    [16, 208, -8, 138, 18], [64, 242, -12, 142, 17], [116, 232, 6, 154, 18],
    [164, 228, -4, 126, 15], [22, 40, -24, 120, 16], [118, 42, -32, 115, 16],
    [176, 48, -28, 108, 15], [228, 62, -20, 100, 15],
  ];
  const rightLeaves = [
    [1028, 118, -14, 136, 18], [984, 154, -10, 152, 20], [932, 178, -8, 146, 18],
    [884, 194, -18, 132, 16], [834, 226, -12, 126, 16], [1054, 226, 8, 142, 18],
    [998, 256, 12, 138, 17], [946, 244, -6, 150, 18], [898, 236, 6, 124, 15],
    [844, 48, 30, 118, 16], [902, 34, 24, 114, 16], [964, 38, 18, 118, 16],
    [1036, 48, 12, 122, 16],
  ];
  // Organic tapered woody side-twigs framing left & right foliage sprays
  const twigs = [
    "M-12,154 Q118,216 286,200 Q122,228 -12,172 Z",
    "M82,126 Q134,58 198,-12 L214,-12 Q148,66 96,136 Z",
    "M1092,150 Q952,222 818,206 Q956,236 1092,168 Z",
    "M998,128 Q940,56 878,-12 L862,-12 Q926,64 984,138 Z",
  ];
  twigs.forEach((td) => {
    s += `<path d="${td}" fill="${E.gumBarkT}" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>`;
  });

  leftLeaves.concat(rightLeaves).forEach(([lx, ly, a, len, w], i) => {
    s += drawGumLeaf(lx, ly, a, len, w, 100 + i);
  });

  // Main horizontal twisting white ghost gum branch at y ~ 196..220
  const branchPts = [
    [-20, 46], [120, 144], [260, 182], [420, 178], [540, 174], [660, 178], [820, 180], [955, 114], [1100, 14],
    [1100, 94], [975, 184], [835, 238], [670, 232], [540, 238], [410, 232], [248, 244], [108, 200], [-20, 118],
  ];
  const branchD = smoothPath(branchPts, true, 0.45);
  const bcid = uid("gmb");
  s += `<clipPath id="${bcid}"><path d="${branchD}"/></clipPath>`;
  s += `<path d="${branchD}" fill="${E.gumBark}"/>`;
  s += `<g clip-path="url(#${bcid})">`;
  // Shaded lower belly of branch
  s += `<path d="M-20,96 Q140,192 280,222 Q540,212 820,218 Q960,166 1100,68 L1100,280 L-20,280 Z" fill="${E.gumBarkT}" opacity="0.88"/>`;
  // Peeling pink-taupe bark patches (classic ghost gum signature!)
  const barkPatches = [
    [[42, 102], [116, 148], [134, 178], [76, 162], [32, 126]],
    [[224, 198], [308, 192], [316, 218], [242, 224]],
    [[486, 188], [592, 192], [608, 224], [526, 228], [472, 212]],
    [[748, 188], [842, 176], [858, 208], [764, 220]],
    [[922, 128], [1028, 62], [1048, 88], [946, 156]],
  ];
  barkPatches.forEach((pts, i) => {
    const pd = smoothPath(wob(pts, 300 + i * 17, 5, 28), true, 0.45);
    s += `<path d="${pd}" fill="${E.gumPatch}" stroke="${INK}" stroke-width="1.8" opacity="0.82"/>`;
  });
  // Bark grain & peeling curls
  s += `<path d="M168,176 Q216,184 252,196 M340,194 Q388,196 426,204 M632,196 Q684,192 722,198 M868,174 Q912,150 956,120" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round" opacity="0.65"/>`;
  s += `</g>`;
  s += ink(branchD, 3.6, 401, 0.7, INK);

  // Foreground drooping twigs overlapping branch ends
  s += drawGumLeaf(158, 214, 24, 118, 15, 201);
  s += drawGumLeaf(932, 204, -22, 118, 15, 202);
  return s;
}

// ---- Rusty corrugated tin roof for drawProwl panel ----
function drawTinRoof(x0, y0, w, h) {
  let s = "";
  // Sloped corrugated tin polygon (sloping down-right like Model Sheet v3)
  const poly = [[x0 - 10, y0 + 26], [x0 + w - 58, y0 + 82], [x0 + w + 18, y0 + h + 20], [x0 - 10, y0 + h + 20]];
  const d = `M${poly.map((p) => P(p[0], p[1])).join(" L")} Z`;
  const cid = uid("tin");
  s += `<clipPath id="${cid}"><path d="${d}"/></clipPath>`;
  s += `<path d="${d}" fill="${E.tinRoof}"/>`;
  s += `<g clip-path="url(#${cid})">`;
  // Corrugated ribs
  for (let i = -2; i < 20; i++) {
    const rx = x0 + i * 20;
    s += `<path d="M${P(rx, y0)} L${P(rx + 42, y0 + h + 30)}" stroke="#9a98a4" stroke-width="7.5" opacity="0.72"/>`;
    s += `<path d="M${P(rx + 8, y0)} L${P(rx + 50, y0 + h + 30)}" stroke="#4b4956" stroke-width="6.5" opacity="0.82"/>`;
  }
  // Organic feathered rust streaks along the tin corrugation grooves
  for (let i = 0; i < 16; i++) {
    const rx = x0 + 8 + i * 21;
    const h1 = hash(510 + i * 11), h2 = hash(530 + i * 17);
    if (h1 < 0.25) continue;
    const ry = y0 + 44 + i * 3.1 + h2 * 24;
    const len = 36 + h1 * 72;
    s += `<path d="M${P(rx, ry)} L${P(rx + len * 0.22, ry + len)}" stroke="${E.tinRust}" stroke-width="${f1(10 + h2 * 10)}" stroke-linecap="round" opacity="${f1(0.42 + h1 * 0.34)}"/>`;
  }
  // Subtle darker rust crust near ridge
  s += `<path d="M${P(x0 + 36, y0 + 52)} Q${P(x0 + 135, y0 + 78)} ${P(x0 + 258, y0 + 96)} L${P(x0 + 242, y0 + 122)} Q${P(x0 + 128, y0 + 102)} ${P(x0 + 24, y0 + 84)} Z" fill="${E.tinRust}" opacity="0.34"/>`;
  // Top ridge capping sheet
  s += `<path d="M${P(x0 - 10, y0 + 20)} L${P(x0 + w - 54, y0 + 78)} L${P(x0 + w - 58, y0 + 94)} L${P(x0 - 10, y0 + 36)} Z" fill="#8f8d98" stroke="${INK}" stroke-width="2.6"/>`;
  s += `</g>`;
  // Side bargeboard trim on right slope
  s += `<path d="M${P(x0 + w - 58, y0 + 82)} L${P(x0 + w + 14, y0 + h + 18)}" stroke="#a4a2b0" stroke-width="14"/>`;
  s += `<path d="${d}" fill="none" stroke="${INK}" stroke-width="3.2"/>`;
  return s;
}

// ---- Vertical white peeling-bark ghost gum trunk for drawClimb panel ----
function drawVerticalTrunk(x0, y0, w, h) {
  let s = "";
  const trunkPts = [[x0 + 82, y0 - 10], [x0 + w - 18, y0 - 10], [x0 + w - 68, y0 + h + 10], [x0 + 22, y0 + h + 10]];
  const d = smoothPath(wob(trunkPts, 611, 6, 48), true, 0.4);
  const cid = uid("trk");
  s += `<clipPath id="${cid}"><path d="${d}"/></clipPath>`;
  s += `<path d="${d}" fill="${E.gumBark}"/>`;
  s += `<g clip-path="url(#${cid})">`;
  // Shaded right edge of trunk
  s += `<path d="M${P(x0 + w - 62, y0 - 10)} L${P(x0 + w + 10, y0 - 10)} L${P(x0 + w - 40, y0 + h + 10)} L${P(x0 + w - 106, y0 + h + 10)} Z" fill="${E.gumBarkT}" opacity="0.88"/>`;
  // Peeling pinkish-taupe bark ribbons
  const ribbons = [
    [[x0 + 112, y0 + 18], [x0 + 146, y0 + 26], [x0 + 132, y0 + 112], [x0 + 102, y0 + 98]],
    [[x0 + 128, y0 + 220], [x0 + 162, y0 + 240], [x0 + 142, y0 + 340], [x0 + 112, y0 + 322]],
    [[x0 + 78, y0 + 326], [x0 + 116, y0 + 340], [x0 + 98, y0 + 448], [x0 + 62, y0 + 432]],
    [[x0 + 146, y0 + 390], [x0 + 178, y0 + 402], [x0 + 164, y0 + 485], [x0 + 134, y0 + 472]],
  ];
  ribbons.forEach((pts, i) => {
    const rd = smoothPath(wob(pts, 640 + i * 19, 4, 24), true, 0.45);
    s += `<path d="${rd}" fill="${E.gumPatch}" stroke="${INK}" stroke-width="1.6" opacity="0.82"/>`;
  });
  s += `</g>`;
  s += ink(d, 3.2, 611, 0.7, INK);
  return s;
}

// ---- Shaggy bust shoulders for bottom expression row ----
function drawBustShoulders(cx, cy, face) {
  const isDark = face === "dark";
  const fill = isDark ? "#080711" : E.bearFur;
  const belly = isDark ? "#080711" : E.bearBelly;
  const d = `M${P(cx - 156, cy + 160)} Q${P(cx - 144, cy + 88)} ${P(cx - 134, cy + 68)} L${P(cx - 142, cy + 56)} Q${P(cx - 118, cy + 20)} ${P(cx - 66, cy - 6)} L${P(cx + 66, cy - 6)} Q${P(cx + 118, cy + 20)} ${P(cx + 142, cy + 56)} L${P(cx + 134, cy + 68)} Q${P(cx + 144, cy + 88)} ${P(cx + 156, cy + 160)} Z`;
  let s = `<path d="${d}" fill="${fill}" stroke="${isDark ? "#151228" : INK}" stroke-width="3.6" stroke-linejoin="round"/>`;
  if (!isDark) {
    s += `<path d="M${P(cx - 80, cy + 160)} Q${P(cx - 72, cy + 36)} ${P(cx, cy + 16)} Q${P(cx + 72, cy + 36)} ${P(cx + 80, cy + 160)} Z" fill="${belly}" stroke="${INK}" stroke-width="2.4"/>`;
    // Two neat rows of scalloped chest fur tufts + curved shoulder ticks
    s += `<path d="M${P(cx - 56, cy + 82)} Q${P(cx - 38, cy + 98)} ${P(cx - 20, cy + 82)} Q${P(cx, cy + 100)} ${P(cx + 20, cy + 82)} Q${P(cx + 38, cy + 98)} ${P(cx + 56, cy + 82)}" fill="none" stroke="#231e2c" stroke-width="2.3" stroke-linecap="round"/>`;
    s += `<path d="M${P(cx - 46, cy + 114)} Q${P(cx - 24, cy + 128)} ${P(cx, cy + 114)} Q${P(cx + 24, cy + 128)} ${P(cx + 46, cy + 114)}" fill="none" stroke="#231e2c" stroke-width="2.2" stroke-linecap="round"/>`;
    s += `<path d="M${P(cx - 116, cy + 68)} L${P(cx - 124, cy + 86)} M${P(cx - 98, cy + 54)} L${P(cx - 106, cy + 72)} M${P(cx + 98, cy + 54)} L${P(cx + 106, cy + 72)} M${P(cx + 116, cy + 68)} L${P(cx + 124, cy + 86)}" fill="none" stroke="#231e2c" stroke-width="2.3" stroke-linecap="round"/>`;
  }
  return s;
}

export function buildSheetSvg() {
  LK.resetIds();
  LK.mood(0.35);

  const skyBg = "#1b1740";
  const skyLow = "#252052";
  const borderCol = "#120e24";

  let s = "";
  // Full 1080x1920 dark base frame
  s += `<rect width="${W}" height="${H}" fill="${borderCol}"/>`;

  // =========================================================================
  // 1. TOP HERO PANEL: drawHang on white gum branch in front of pale moon
  // =========================================================================
  const topH = 1096;
  const topCid = uid("top");
  s += `<clipPath id="${topCid}"><rect x="0" y="0" width="${W}" height="${topH}"/></clipPath>`;
  s += `<g clip-path="url(#${topCid})">`;
  // Deep indigo night sky gradient
  s += `<rect x="0" y="0" width="${W}" height="${topH}" fill="${skyBg}"/>`;
  s += `<rect x="0" y="620" width="${W}" height="${topH - 620}" fill="${skyLow}" opacity="0.45"/>`;
  // Subtle horizontal night cloud bands behind the moon
  s += `<path d="M-20,582 Q120,564 210,586 Q280,602 180,624 Q80,636 -20,622 Z" fill="#322d66" opacity="0.72"/>`;
  s += `<path d="M-10,648 Q160,634 260,656 Q220,676 90,676 L-10,674 Z" fill="#2b2658" opacity="0.75"/>`;
  s += `<path d="M845,576 Q965,556 1100,574 L1100,624 Q945,634 832,608 Z" fill="#322d66" opacity="0.72"/>`;
  s += `<path d="M895,642 Q995,634 1100,646 L1100,674 Q970,678 886,664 Z" fill="#2b2658" opacity="0.75"/>`;

  // Large luminous pale cream moon (#efe8c4) with soft painted halo
  s += lightBlobs(540, 444, [430, 392], E.moonHalo, [0.14, 0.16], 11, 1);
  s += `<circle cx="540" cy="444" r="362" fill="${E.moonDisc}"/>`;
  // Subtle painterly moon craters/texture patches
  s += `<circle cx="385" cy="316" r="56" fill="#dfd6aa" opacity="0.34"/>`;
  s += `<circle cx="712" cy="498" r="74" fill="#dfd6aa" opacity="0.28"/>`;
  s += `<circle cx="566" cy="242" r="42" fill="#dfd6aa" opacity="0.26"/>`;

  // Peeling-bark white ghost gum branch + hanging eucalyptus leaves
  s += drawGumBranch();

  // HERO DROP BEAR HANGING GENUINELY UPSIDE DOWN FROM THE BRANCH!
  s += DB.drawHang(540, 208, 1.18, { face: "snarl", armSpread: 1.02, t: 0 });
  s += `</g>`;

  // =========================================================================
  // 2. MIDDLE ROW (3 PANELS: drawProwl | drawDrop | drawClimb)
  // =========================================================================
  const midY = 1108, midH = 472, gap = 12;
  const colW = Math.floor((W - gap * 2) / 3); // 352 px each

  // ---- Panel 2A: drawProwl on rusty corrugated tin roof ----
  const p1x = 0, p1Cid = uid("m1");
  s += `<clipPath id="${p1Cid}"><rect x="${p1x}" y="${midY}" width="${colW}" height="${midH}"/></clipPath>`;
  s += `<g clip-path="url(#${p1Cid})">`;
  s += `<rect x="${p1x}" y="${midY}" width="${colW}" height="${midH}" fill="${skyBg}"/>`;
  // Distant bush canopy silhouette behind roof
  s += `<path d="M-10,${midY + 260} Q30,${midY + 148} 86,${midY + 190} Q136,${midY + 136} 186,${midY + 198} Q238,${midY + 165} 288,${midY + 235} L370,${midY + 340} L-10,${midY + 340} Z" fill="#131030"/>`;
  s += drawTinRoof(p1x, midY + 298, colW, 185);
  s += DB.drawProwl(p1x + 150, midY + 356, 0.84, { dir: 1, rot: 10, face: "sniff" });
  s += `</g>`;

  // ---- Panel 2B: drawDrop mid-air starfish plunge ----
  const p2x = colW + gap, p2Cid = uid("m2");
  s += `<clipPath id="${p2Cid}"><rect x="${p2x}" y="${midY}" width="${colW}" height="${midH}"/></clipPath>`;
  s += `<g clip-path="url(#${p2Cid})">`;
  s += `<rect x="${p2x}" y="${midY}" width="${colW}" height="${midH}" fill="${skyBg}"/>`;
  s += DB.drawDrop(p2x + colW * 0.5, midY + midH * 0.5, 0.72, { face: "snarl", streaks: true, leaves: true });
  s += `</g>`;

  // ---- Panel 2C: drawClimb on white peeling-bark gum trunk with 5 scratches ----
  const p3x = (colW + gap) * 2, p3Cid = uid("m3");
  s += `<clipPath id="${p3Cid}"><rect x="${p3x}" y="${midY}" width="${W - p3x}" height="${midH}"/></clipPath>`;
  s += `<g clip-path="url(#${p3Cid})">`;
  s += `<rect x="${p3x}" y="${midY}" width="${W - p3x}" height="${midH}" fill="${skyBg}"/>`;
  // Eucalyptus twig peeking top-left
  s += `<path d="M${p3x - 8},${midY + 56} Q${p3x + 58},${midY + 42} ${p3x + 114},${midY - 6}" fill="none" stroke="${E.gumBarkT}" stroke-width="5"/>`;
  s += drawGumLeaf(p3x + 26, midY + 44, 18, 86, 12, 701);
  s += drawGumLeaf(p3x + 62, midY + 34, 26, 82, 11, 702);
  s += drawGumLeaf(p3x + 92, midY + 18, 22, 78, 11, 703);
  // Thick white peeling-bark trunk on right side
  s += drawVerticalTrunk(p3x + 132, midY, 225, midH);
  // Extra twigs behind right edge of trunk
  s += drawGumLeaf(p3x + 332, midY + 286, -16, 84, 12, 704);
  s += drawGumLeaf(p3x + 312, midY + 318, 10, 80, 12, 705);
  // Climbing Drop Bear with 5 bark scratches & backward glare!
  s += DB.drawClimb(p3x + 178, midY + 296, 1.05, { dir: 1, scratches: true, face: "sniff" });
  s += `</g>`;

  // =========================================================================
  // 3. BOTTOM ROW: 4 drawHead expressions (calm | sniff | snarl | dark)
  // =========================================================================
  const botY = midY + midH + gap; // 1592
  const botH = H - botY; // 328
  const expW = Math.floor((W - gap * 3) / 4); // 261 px each
  const faces = ["calm", "sniff", "snarl", "dark"];

  faces.forEach((face, i) => {
    const bx = i * (expW + gap);
    const bw = i === 3 ? W - bx : expW;
    const cid = uid(`ex${i}`);
    s += `<clipPath id="${cid}"><rect x="${bx}" y="${botY}" width="${bw}" height="${botH}"/></clipPath>`;
    s += `<g clip-path="url(#${cid})">`;
    s += `<rect x="${bx}" y="${botY}" width="${bw}" height="${botH}" fill="${face === "dark" ? "#100d24" : skyBg}"/>`;
    const cx = bx + bw * 0.5;
    const cy = botY + 168;
    s += drawBustShoulders(cx, cy + 40, face);
    s += DB.drawHead(cx, cy, 1.06, { face, inverted: false, t: 0, seed: 800 + i * 29 });
    s += `</g>`;
  });

  // Subtle paper grain across full 1080x1920 sheet
  s += grain(17, 0.032);

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs>${LK.defs()}</defs>${s}</svg>`;
}

// ---- CLI: Render 1080x1920 PNG via playwright-core + system Chrome ----
const DEFAULT_OUT = "d:\\viral engine\\drop-bear\\code-proofs\\code-01-creature-sheet.png";
const CHROME_PATH = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";

async function renderPng(outPath = DEFAULT_OUT) {
  const svg = buildSheetSvg();
  mkdirSync(dirname(outPath), { recursive: true });
  const req = createRequire(import.meta.url);
  const { chromium } = req("playwright-core");
  const browser = await chromium.launch({ executablePath: CHROME_PATH, headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
    await page.setContent(`<!doctype html><html><body style="margin:0;padding:0;overflow:hidden;background:#120e24">${svg}</body></html>`);
    await page.screenshot({ path: outPath, type: "png", clip: { x: 0, y: 0, width: W, height: H } });
    console.log(`Rendered ${W}x${H} creature proof -> ${outPath}`);
  } finally {
    await browser.close();
  }
}

if (process.argv[1] && fileURLToPath(import.meta.url).toLowerCase() === process.argv[1].toLowerCase()) {
  const idx = process.argv.indexOf("--out");
  const out = idx >= 0 && process.argv[idx + 1] ? process.argv[idx + 1] : DEFAULT_OUT;
  await renderPng(out);
}
