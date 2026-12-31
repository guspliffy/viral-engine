// The Yule Cat (Jólakötturinn): 1200x1600 CODE-DRAWN CREATURE PROOF SHEET (2x3 dark-framed grid).
// Tiles:
//  (1) Full window breach (key-I1 pose)      (2) Table recoil head+forelegs (key-I2 pose)
//  (3) Interior rearing climax (key-I3 pose) (4) Head expressions 2x2 (grin / sniff / hiss / darkEyes)
//  (5) Close-up 5-clawed forepaw + mist      (6) Full crouched stalk + hearth-lit wall shadow
// Deterministic math only (no Math.random(), no Date.now()).
import * as LK from "./legend-yule-look.mjs";
import * as YC from "./legend-yule-creature.mjs";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { mkdirSync } from "node:fs";
import { dirname } from "node:path";

const { E, INK, hash, lightBlobs, grain, uid } = LK;
const f1 = (v) => Math.round(v * 10) / 10;
const P = (x, y) => `${f1(x)},${f1(y)}`;

const SHEET_W = 1200;
const SHEET_H = 1600;

// ---- Minimal dark-timber & polar-night props to stage each proof tile authentically ----

function drawNightSky(x, y, w, h, moonX = null, moonY = null, moonR = 95) {
  let s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${E.skyTop}"/>`;
  s += `<rect x="${x}" y="${y + h * 0.42}" width="${w}" height="${h * 0.58}" fill="${E.skyMid}" opacity="0.65"/>`;
  s += `<rect x="${x}" y="${y + h * 0.72}" width="${w}" height="${h * 0.28}" fill="${E.skyLow}" opacity="0.55"/>`;
  // Deterministic drifting snow dots
  for (let i = 0; i < 28; i++) {
    const sx = x + hash(100 + i * 13) * w;
    const sy = y + hash(200 + i * 19) * h * 0.85;
    const sr = 1.4 + hash(300 + i * 7) * 2.2;
    s += `<circle cx="${f1(sx)}" cy="${f1(sy)}" r="${f1(sr)}" fill="${E.snowBright}" opacity="${f1(0.45 + hash(400 + i * 5) * 0.45)}"/>`;
  }
  if (moonX !== null && moonY !== null) {
    s += lightBlobs(moonX, moonY, [moonR * 1.45, moonR * 1.18], E.moonHalo, [0.16, 0.14], 17, 1);
    s += `<circle cx="${f1(moonX)}" cy="${f1(moonY)}" r="${f1(moonR)}" fill="${E.moonDisc}"/>`;
  }
  return s;
}

function drawCasementFrame(x, y, w, h, brokenSide = "left") {
  let s = "";
  // Snow bank outside window
  s += `<path d="M${P(x, y + h - 38)} Q${P(x + w * 0.45, y + h - 56)} ${P(x + w, y + h - 28)} L${P(x + w, y + h)} L${P(x, y + h)} Z" fill="${E.snowBright}"/>`;
  s += `<path d="M${P(x, y + h - 22)} Q${P(x + w * 0.5, y + h - 34)} ${P(x + w, y + h - 14)} L${P(x + w, y + h)} L${P(x, y + h)} Z" fill="${E.snowShade}" opacity="0.72"/>`;
  // Jagged broken glass shards along inner frame edges
  const shards = brokenSide === "left"
    ? [
      `M${P(x + 14, y + 14)} L${P(x + 84, y + 14)} L${P(x + 52, y + 72)} L${P(x + 14, y + 98)} Z`,
      `M${P(x + w - 14, y + 14)} L${P(x + w - 76, y + 14)} L${P(x + w - 34, y + 86)} L${P(x + w - 14, y + 132)} Z`,
      `M${P(x + w - 14, y + h - 18)} L${P(x + w - 64, y + h - 18)} L${P(x + w - 26, y + h - 78)} L${P(x + w - 14, y + h - 104)} Z`,
    ]
    : [
      `M${P(x + 14, y + 14)} L${P(x + 92, y + 14)} L${P(x + 48, y + 92)} L${P(x + 14, y + 124)} Z`,
      `M${P(x + w - 14, y + 14)} L${P(x + w - 82, y + 14)} L${P(x + w - 42, y + 74)} L${P(x + w - 14, y + 108)} Z`,
      `M${P(x + 14, y + h - 18)} L${P(x + 76, y + h - 18)} L${P(x + 36, y + h - 68)} L${P(x + 14, y + h - 94)} Z`,
    ];
  shards.forEach((d) => {
    s += `<path d="${d}" fill="${E.glassTint}" opacity="0.46" stroke="${E.glassFrost}" stroke-width="2" stroke-linejoin="round"/>`;
  });
  // Thick oak casement frame & heavy timber sill
  s += `<rect x="${x}" y="${y}" width="${w}" height="18" fill="${E.frameOak}" stroke="${INK}" stroke-width="3"/>`;
  s += `<rect x="${x}" y="${y}" width="18" height="${h}" fill="${E.frameOak}" stroke="${INK}" stroke-width="3"/>`;
  s += `<rect x="${x + w - 18}" y="${y}" width="18" height="${h}" fill="${E.frameOak}" stroke="${INK}" stroke-width="3"/>`;
  s += `<rect x="${x - 16}" y="${y + h - 22}" width="${w + 32}" height="28" rx="3" fill="${E.frameOakHi}" stroke="${INK}" stroke-width="3.2"/>`;
  return s;
}

function drawHangingLamp(cx, cy) {
  let s = "";
  s += lightBlobs(cx, cy + 44, [110, 66], E.lampGlow, [0.22, 0.24], 31, 1);
  // Chain from ceiling beam
  s += `<path d="M${P(cx, cy - 80)} L${P(cx, cy)}" stroke="${INK}" stroke-width="4.5" stroke-linecap="round"/>`;
  // Brass cap + glass chimney + base
  s += `<path d="M${P(cx - 22, cy + 16)} Q${P(cx, cy - 4)} ${P(cx + 22, cy + 16)} Z" fill="${E.lampBrass}" stroke="${INK}" stroke-width="2.6"/>`;
  s += `<ellipse cx="${f1(cx)}" cy="${f1(cy + 44)}" rx="20" ry="28" fill="${E.lampGlow}" opacity="0.42" stroke="${INK}" stroke-width="2.6"/>`;
  s += `<ellipse cx="${f1(cx)}" cy="${f1(cy + 46)}" rx="10" ry="15" fill="${E.lampCore}"/>`;
  s += `<path d="M${P(cx - 24, cy + 72)} L${P(cx + 24, cy + 72)} L${P(cx + 18, cy + 88)} L${P(cx - 18, cy + 88)} Z" fill="${E.lampBrassS}" stroke="${INK}" stroke-width="2.6"/>`;
  return s;
}

function drawTimberPlanks(x, y, w, h, horizontal = true) {
  let s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${E.floorBoard}"/>`;
  if (horizontal) {
    const rows = 7;
    for (let i = 0; i < rows; i++) {
      const py = y + (i * h) / rows;
      const shade = i % 2 === 0 ? E.floorDark : E.tableShade;
      s += `<rect x="${x}" y="${f1(py)}" width="${w}" height="${f1(h / rows)}" fill="${shade}" opacity="${i % 2 === 0 ? 0.36 : 0.16}"/>`;
      s += `<line x1="${x}" y1="${f1(py)}" x2="${x + w}" y2="${f1(py)}" stroke="${INK}" stroke-width="2.4" opacity="0.72"/>`;
    }
  } else {
    const cols = 8;
    for (let i = 0; i < cols; i++) {
      const px = x + (i * w) / cols;
      s += `<line x1="${f1(px)}" y1="${y}" x2="${f1(px)}" y2="${y + h}" stroke="${INK}" stroke-width="2.2" opacity="0.62"/>`;
    }
  }
  return s;
}

function drawTileLabel(x, y, text) {
  return `<rect x="${x + 12}" y="${y + 12}" width="${f1(text.length * 9.4 + 22)}" height="28" rx="4" fill="#0d0c16" opacity="0.82" stroke="${E.catFrostMaskS}" stroke-width="1.2"/>` +
    `<text x="${x + 23}" y="${y + 31}" font-family="Consolas, monospace" font-size="14" font-weight="700" fill="${E.catFrostMask}" letter-spacing="0.6">${text}</text>`;
}

export function buildProofSvg() {
  LK.resetIds();
  LK.mood(0.42);

  const pad = 16;
  const gap = 14;
  const cols = 2;
  const rows = 3;
  const tileW = Math.floor((SHEET_W - pad * 2 - gap * (cols - 1)) / cols); // 577
  const tileH = Math.floor((SHEET_H - pad * 2 - gap * (rows - 1)) / rows); // 513

  const tilePos = (col, row) => ({
    x: pad + col * (tileW + gap),
    y: pad + row * (tileH + gap),
    w: tileW,
    h: tileH,
  });

  let s = `<rect width="${SHEET_W}" height="${SHEET_H}" fill="#0d0c16"/>`;

  // =========================================================================
  // TILE 1 (0,0): Full Window Breach (key-I1 pose — facing=-1, mode='reach')
  // =========================================================================
  {
    const t = tilePos(0, 0);
    const cid = uid("t1");
    s += `<clipPath id="${cid}"><rect x="${t.x}" y="${t.y}" width="${t.w}" height="${t.h}" rx="6"/></clipPath>`;
    s += `<g clip-path="url(#${cid})">`;
    // Baðstofa dark plaster wall around window
    s += `<rect x="${t.x}" y="${t.y}" width="${t.w}" height="${t.h}" fill="${E.wallPlaster}"/>`;
    s += `<rect x="${t.x}" y="${t.y + t.h - 140}" width="${t.w}" height="140" fill="${E.wallShadow}" opacity="0.72"/>`;
    // Casement window opening right-center
    const wx = t.x + 162, wy = t.y + 44, ww = 398, wh = 338;
    s += drawNightSky(wx, wy, ww, wh, wx + ww - 86, wy + 104, 78);
    s += drawCasementFrame(wx, wy, ww, wh, "left");
    // Hero Yule Cat breaching right-to-left through window!
    s += YC.drawYuleCatWindow({
      mode: "reach",
      x: t.x + 356,
      y: t.y + 236,
      scale: 0.84,
      facing: -1,
      reach: 0.82,
      jawOpen: 0.78,
      expr: "roar",
      breathPhase: 0.15,
      t: 0.4,
      seed: 11,
    });
    s += drawTileLabel(t.x, t.y, "1. WINDOW BREACH (key-I1)");
    s += `</g>`;
    s += `<rect x="${t.x}" y="${t.y}" width="${t.w}" height="${t.h}" rx="6" fill="none" stroke="#2c3348" stroke-width="2.4"/>`;
  }

  // =========================================================================
  // TILE 2 (1,0): Table Recoil Head+Forelegs (key-I2 pose — facing=1, mode='recoil')
  // =========================================================================
  {
    const t = tilePos(1, 0);
    const cid = uid("t2");
    s += `<clipPath id="${cid}"><rect x="${t.x}" y="${t.y}" width="${t.w}" height="${t.h}" rx="6"/></clipPath>`;
    s += `<g clip-path="url(#${cid})">`;
    s += drawTimberPlanks(t.x, t.y, t.w, t.h, true);
    s += `<rect x="${t.x}" y="${t.y}" width="${t.w}" height="${t.h}" fill="${E.wallShadow}" opacity="0.45"/>`;
    // Window on left side (key-I2 framing)
    const wx = t.x + 14, wy = t.y + 38, ww = 290, wh = 312;
    s += drawNightSky(wx, wy, ww, wh);
    s += drawCasementFrame(wx, wy, ww, wh, "right");
    // Timber kitchen table surface in foreground
    s += `<path d="M${P(t.x + 110, t.y + 412)} L${P(t.x + t.w + 10, t.y + 372)} L${P(t.x + t.w + 10, t.y + t.h + 10)} L${P(t.x + 110, t.y + t.h + 10)} Z" fill="${E.tableWood}" stroke="${INK}" stroke-width="3.2"/>`;
    s += `<path d="M${P(t.x + 110, t.y + 412)} L${P(t.x + t.w + 10, t.y + 372)} L${P(t.x + t.w + 10, t.y + 394)} L${P(t.x + 110, t.y + 434)} Z" fill="${E.tableShade}" opacity="0.82"/>`;
    // Yule Cat recoiling over timber table!
    s += YC.drawYuleCatWindow({
      mode: "recoil",
      x: t.x + 258,
      y: t.y + 244,
      scale: 0.84,
      facing: 1,
      reach: 0.72,
      jawOpen: 0.68,
      expr: "recoil",
      breathPhase: 0.55,
      t: 1.2,
      seed: 23,
    });
    s += drawTileLabel(t.x, t.y, "2. TABLE RECOIL (key-I2)");
    s += `</g>`;
    s += `<rect x="${t.x}" y="${t.y}" width="${t.w}" height="${t.h}" rx="6" fill="none" stroke="#2c3348" stroke-width="2.4"/>`;
  }

  // =========================================================================
  // TILE 3 (0,1): Interior Rearing Climax (key-I3 pose — mode='rear', facing=-1)
  // =========================================================================
  {
    const t = tilePos(0, 1);
    const cid = uid("t3");
    s += `<clipPath id="${cid}"><rect x="${t.x}" y="${t.y}" width="${t.w}" height="${t.h}" rx="6"/></clipPath>`;
    s += `<g clip-path="url(#${cid})">`;
    s += `<rect x="${t.x}" y="${t.y}" width="${t.w}" height="${t.h}" fill="${E.wallPlaster}"/>`;
    // Window behind beast
    const wx = t.x + 186, wy = t.y + 72, ww = 376, wh = 266;
    s += drawNightSky(wx, wy, ww, wh);
    s += drawCasementFrame(wx, wy, ww, wh, "left");
    // Dark kitchen floorboards
    s += drawTimberPlanks(t.x, t.y + 366, t.w, t.h - 366, true);
    // Warm hanging brass lamp overhead (target of claw swipe!)
    s += drawHangingLamp(t.x + 236, t.y + 48);
    // Towering rearing Yule Cat!
    s += YC.drawYuleCatStalk({
      mode: "rear",
      x: t.x + 346,
      y: t.y + 286,
      scale: 0.62,
      facing: -1,
      pawRaise: 0.92,
      tailWag: 0.25,
      jawOpen: 0.90,
      expr: "roar",
      breathPhase: 0.3,
      t: 0.8,
      seed: 37,
    });
    s += drawTileLabel(t.x, t.y, "3. REARING CLIMAX (key-I3)");
    s += `</g>`;
    s += `<rect x="${t.x}" y="${t.y}" width="${t.w}" height="${t.h}" rx="6" fill="none" stroke="#2c3348" stroke-width="2.4"/>`;
  }

  // =========================================================================
  // TILE 4 (1,1): Head Expressions 2x2 Grid (grin / sniff / hiss / darkEyes)
  // =========================================================================
  {
    const t = tilePos(1, 1);
    const cid = uid("t4");
    s += `<clipPath id="${cid}"><rect x="${t.x}" y="${t.y}" width="${t.w}" height="${t.h}" rx="6"/></clipPath>`;
    s += `<g clip-path="url(#${cid})">`;
    s += `<rect x="${t.x}" y="${t.y}" width="${t.w}" height="${t.h}" fill="#0e0f1a"/>`;

    const subGap = 8;
    const sw = Math.floor((t.w - subGap) / 2);
    const sh = Math.floor((t.h - 44 - subGap) / 2);
    const exprs = [
      { expr: "grin", label: "GRIN", col: 0, row: 0, bg: E.skyMid, mist: false, yaw: 0, tilt: 0 },
      { expr: "sniff", label: "SNIFF", col: 1, row: 0, bg: E.skyMid, mist: false, yaw: 0.28, tilt: 6 },
      { expr: "hiss", label: "HISS / RECOIL", col: 0, row: 1, bg: E.skyMid, mist: true, yaw: -0.18, tilt: -5 },
      { expr: "darkEyes", label: "DARK EYES", col: 1, row: 1, bg: "#05050a", mist: false, yaw: 0, tilt: 0 },
    ];

    exprs.forEach((item, i) => {
      const sx = t.x + item.col * (sw + subGap);
      const sy = t.y + 44 + item.row * (sh + subGap);
      const scid = uid(`ex${i}`);
      s += `<clipPath id="${scid}"><rect x="${sx}" y="${sy}" width="${sw}" height="${sh}" rx="4"/></clipPath>`;
      s += `<g clip-path="url(#${scid})">`;
      s += `<rect x="${sx}" y="${sy}" width="${sw}" height="${sh}" fill="${item.bg}"/>`;
      s += YC.drawYuleCatHead({
        x: sx + sw * 0.5,
        y: sy + sh * 0.50,
        scale: 0.72,
        yaw: item.yaw,
        tilt: item.tilt,
        expr: item.expr,
        eyeSlit: item.expr === "hiss" ? 0.14 : 0.22,
        breathPhase: 0.4,
        facing: 1,
        neck: item.expr !== "darkEyes",
        mist: item.mist,
        seed: 500 + i * 19,
      });
      s += `<rect x="${sx + 6}" y="${sy + sh - 24}" width="${f1(item.label.length * 7.5 + 14)}" height="19" rx="3" fill="#090910" opacity="0.82"/>`;
      s += `<text x="${sx + 13}" y="${sy + sh - 10}" font-family="Consolas, monospace" font-size="11.5" font-weight="700" fill="${E.catFrostMask}">${item.label}</text>`;
      s += `</g>`;
      s += `<rect x="${sx}" y="${sy}" width="${sw}" height="${sh}" rx="4" fill="none" stroke="#283044" stroke-width="1.6"/>`;
    });

    s += drawTileLabel(t.x, t.y, "4. HEAD EXPRESSIONS (4 STATES)");
    s += `</g>`;
    s += `<rect x="${t.x}" y="${t.y}" width="${t.w}" height="${t.h}" rx="6" fill="none" stroke="#2c3348" stroke-width="2.4"/>`;
  }

  // =========================================================================
  // TILE 5 (0,2): Close-Up 5-Clawed Forepaw + Curling Polar Breath Mist
  // =========================================================================
  {
    const t = tilePos(0, 2);
    const cid = uid("t5");
    s += `<clipPath id="${cid}"><rect x="${t.x}" y="${t.y}" width="${t.w}" height="${t.h}" rx="6"/></clipPath>`;
    s += `<g clip-path="url(#${cid})">`;
    s += drawNightSky(t.x, t.y, t.w, t.h);
    // Sloped frost-rimed dark timber roof/plank surface (matching yule-cat-sheet bottom-left!)
    s += `<path d="M${P(t.x - 10, t.y + 346)} L${P(t.x + t.w + 10, t.y + 210)} L${P(t.x + t.w + 10, t.y + t.h + 10)} L${P(t.x - 10, t.y + t.h + 10)} Z" fill="${E.tableWood}" stroke="${INK}" stroke-width="3.2"/>`;
    s += `<path d="M${P(t.x - 10, t.y + 412)} L${P(t.x + t.w + 10, t.y + 276)}" stroke="${INK}" stroke-width="2.8" opacity="0.65"/>`;
    s += `<path d="M${P(t.x - 10, t.y + 478)} L${P(t.x + t.w + 10, t.y + 342)}" stroke="${INK}" stroke-width="2.8" opacity="0.65"/>`;
    // Frost patches clinging to dark plank
    s += `<path d="M${P(t.x + 12, t.y + 338)} Q${P(t.x + 76, t.y + 306)} ${P(t.x + 126, t.y + 318)} Q${P(t.x + 86, t.y + 344)} ${P(t.x + 12, t.y + 354)} Z" fill="${E.snowBright}" stroke="${INK}" stroke-width="2"/>`;
    s += `<path d="M${P(t.x + 418, t.y + 394)} Q${P(t.x + 498, t.y + 356)} ${P(t.x + 566, t.y + 368)} L${P(t.x + 566, t.y + 408)} Q${P(t.x + 482, t.y + 414)} ${P(t.x + 418, t.y + 394)} Z" fill="${E.snowBright}" stroke="${INK}" stroke-width="2"/>`;
    // Hero 5-Clawed Forepaw digging & raking wood!
    s += YC.drawYuleCatPaw({
      x: t.x + 298,
      y: t.y + 224,
      scale: 1.22,
      rot: 36,
      spread: 0.78,
      slash: 0.28,
      side: 1,
      wrist: true,
      clawScratches: true,
      seed: 61,
    });
    // Curling polar breath mist ribbon sweeping cleanly inside upper-left of tile
    s += YC.drawBreathMist(t.x + 258, t.y + 138, {
      dir: -1,
      scale: 0.92,
      phase: 0.25,
      opacity: 0.92,
      seed: 73,
    });
    s += drawTileLabel(t.x, t.y, "5. 5-CLAWED FOREPAW + BREATH MIST");
    s += `</g>`;
    s += `<rect x="${t.x}" y="${t.y}" width="${t.w}" height="${t.h}" rx="6" fill="none" stroke="#2c3348" stroke-width="2.4"/>`;
  }

  // =========================================================================
  // TILE 6 (1,2): Full Crouched Stalk + Menacing Wall/Floor Shadow
  // =========================================================================
  {
    const t = tilePos(1, 2);
    const cid = uid("t6");
    s += `<clipPath id="${cid}"><rect x="${t.x}" y="${t.y}" width="${t.w}" height="${t.h}" rx="6"/></clipPath>`;
    s += `<g clip-path="url(#${cid})">`;
    // Warm hearth-lit timber wall behind + dark floorboards below
    s += drawTimberPlanks(t.x, t.y, t.w, 290, false);
    s += `<rect x="${t.x}" y="${t.y}" width="${t.w}" height="290" fill="${E.wallShadow}" opacity="0.34"/>`;
    // Warm amber hearth spotlight cone on timber wall (exact yule-cat-sheet bottom-right mood!)
    s += lightBlobs(t.x + 312, t.y + 178, [225, 148], E.hearthGlow, [0.32, 0.26], 83, 1);
    s += lightBlobs(t.x + 312, t.y + 178, [145, 92], E.hearthCore, [0.22, 0.16], 89, 1);
    // Menacing Yule Cat silhouette shadow cast across hearth-lit timber wall!
    s += YC.drawYuleCatShadow({
      x: t.x + 312,
      y: t.y + 188,
      scale: 0.62,
      facing: -1,
      opacity: 0.84,
      ribSlits: true,
      seed: 91,
    });
    // Floorboards foreground
    s += drawTimberPlanks(t.x, t.y + 290, t.w, t.h - 290, true);
    s += `<line x1="${t.x}" y1="${t.y + 290}" x2="${t.x + t.w}" y2="${t.y + 290}" stroke="${INK}" stroke-width="3.4"/>`;
    // Ground contact shadow ellipse under stalking paws
    s += `<ellipse cx="${f1(t.x + 306)}" cy="${f1(t.y + 448)}" rx="215" ry="22" fill="#09080f" opacity="0.62"/>`;
    // Full-body crouched stalking Yule Cat on floorboards!
    s += YC.drawYuleCatStalk({
      mode: "stalk",
      x: t.x + 316,
      y: t.y + 348,
      scale: 0.66,
      facing: -1,
      jawOpen: 0.48,
      expr: "snarl",
      tailWag: 0.2,
      breathPhase: 0.1,
      t: 0.3,
      seed: 97,
    });
    s += drawTileLabel(t.x, t.y, "6. CROUCHED STALK + FLOOR SHADOW");
    s += `</g>`;
    s += `<rect x="${t.x}" y="${t.y}" width="${t.w}" height="${t.h}" rx="6" fill="none" stroke="#2c3348" stroke-width="2.4"/>`;
  }

  // Subtle paper grain across full proof sheet
  s += grain(19, 0.032);

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${SHEET_W}" height="${SHEET_H}" viewBox="0 0 ${SHEET_W} ${SHEET_H}"><defs>${LK.defs()}</defs>${s}</svg>`;
}

// ---- CLI: Render 1200x1600 PNG via playwright-core + system Chrome ----
const DEFAULT_OUT = "d:\\viral engine\\yule-cat\\code-proofs\\creature-proof.png";
const CHROME_PATH = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";

async function renderPng(outPath = DEFAULT_OUT) {
  const svg = buildProofSvg();
  mkdirSync(dirname(outPath), { recursive: true });
  const req = createRequire(import.meta.url);
  const { chromium } = req("playwright-core");
  const browser = await chromium.launch({ executablePath: CHROME_PATH, headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: SHEET_W, height: SHEET_H }, deviceScaleFactor: 1 });
    await page.setContent(`<!doctype html><html><body style="margin:0;padding:0;overflow:hidden;background:#0d0c16">${svg}</body></html>`);
    await page.screenshot({ path: outPath, type: "png", clip: { x: 0, y: 0, width: SHEET_W, height: SHEET_H } });
    console.log(`Rendered ${SHEET_W}x${SHEET_H} Yule Cat proof -> ${outPath}`);
  } finally {
    await browser.close();
  }
}

if (process.argv[1] && fileURLToPath(import.meta.url).toLowerCase() === process.argv[1].toLowerCase()) {
  const idx = process.argv.indexOf("--out");
  const out = idx >= 0 && process.argv[idx + 1] ? process.argv[idx + 1] : DEFAULT_OUT;
  await renderPng(out);
}
