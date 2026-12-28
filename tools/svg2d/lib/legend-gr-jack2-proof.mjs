// Proof sheet & board harness for Jack's head (HEAD-2).
// Board exports: W, H, FPS, DUR, TIMELINE, CUTS, draw(t) — draws nothing on import.
// CLI usage (from repo root): node tools/svg2d/lib/legend-gr-jack2-proof.mjs
import fs from "fs";
import path from "path";
import { chromium } from "playwright";
import * as BR from "./legend-br-look.mjs";
import { head } from "./legend-gr-jack2.mjs";

const OUT_DIR = path.resolve("out/legend-gr/jack2");
const CHROME = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const DESIGN_DIR = path.resolve("storyboards/series/legend/green-ribbon/design");
const REF_TARGET = path.join(DESIGN_DIR, "jack/hair-target.jpg");
const REF_K7 = path.join(DESIGN_DIR, "ref/k7-body.jpg");
const REF_K9 = path.join(DESIGN_DIR, "ref/k9-last.jpg");

// Shot 1 sleeping pose: exact film coordinates x=243, y=915, k=443, yaw=35, pitch=-15, roll=-25
export const SHOT1_OPTS = { mode: "tv", expr: "asleep", yaw: 35, pitch: -15, roll: -25, light: -1 };

// Light background on -90, 90, 135, 180 so any hair hole shows immediately
const LIGHT_BG = "#dce4ee";

// The 9 views matching hair-target.jpg in exact order
export const TARGET9 = [
  ["Asleep (shot 1)", "#4c2c1b", SHOT1_OPTS],
  ["Front warm", "#3a4962", { mode: "warm", expr: "warm", yaw: 0, pitch: 0, roll: 0, light: -1, look: [0, 0] }],
  ["Looks up (k9)", "#4c2c1b", { mode: "tv", expr: "frightened", yaw: 10, pitch: -22, roll: -12, light: -1, look: [-.08, -.38] }],
  ["yaw -90", LIGHT_BG, { mode: "warm", expr: "warm", yaw: -90, pitch: 0, roll: 0, light: -1 }],
  ["yaw -45", "#3a4962", { mode: "warm", expr: "warm", yaw: -45, pitch: 0, roll: 0, light: -1 }],
  ["yaw 45", "#3a4962", { mode: "warm", expr: "warm", yaw: 45, pitch: 0, roll: 0, light: -1 }],
  ["yaw 90", LIGHT_BG, { mode: "warm", expr: "warm", yaw: 90, pitch: 0, roll: 0, light: -1 }],
  ["yaw 135", LIGHT_BG, { mode: "warm", expr: "warm", yaw: 135, pitch: 0, roll: 0, light: -1 }],
  ["yaw 180", LIGHT_BG, { mode: "warm", expr: "warm", yaw: 180, pitch: 0, roll: 0, light: -1 }],
];

export const FEAR_K7 = ["Fear (k7)", "#2c2228", { mode: "tv", expr: "screaming", yaw: 12, pitch: -14, roll: -18, light: -1, look: [-.14, -.32] }];

const ALL_VIEWS = [TARGET9[0], TARGET9[1], FEAR_K7, TARGET9[2], ...TARGET9.slice(3)];

function renderViewSvg(bg, opts, k, dispW, dispH, reset = false) {
  if (reset) BR.resetIds();
  const s = k / 443;
  const vw = Math.round(520 * s), vh = Math.round(560 * s);
  const res = head({ ...opts, x: vw * .5, y: vh * .53, k });
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${dispW}" height="${dispH}" viewBox="0 0 ${vw} ${vh}"><rect width="${vw}" height="${vh}" fill="${bg}"/>${res.back}${res.front}</svg>`;
}

// ---- Board-compatible exports for purecheck / headcheck (10 views @ 1s each + 1s blink = 11s)
export const W = 1080, H = 1920, FPS = 30, DUR = 11;
export const TIMELINE = [
  ...ALL_VIEWS.map(([label], i) => ({ id: `V${i + 1}`, label, at: i, end: i + 1 })),
  { id: "BLINK", label: "Eyes closing 0..1", at: 10, end: 11 },
];
export const CUTS = TIMELINE.map((s) => s.at);

export function draw(t) {
  BR.resetIds();
  if (t >= 10) {
    const u = BR.clamp(t - 10, 0, 1);
    const res = head({ mode: "warm", expr: "warm", x: W * .5, y: H * .44, k: 443, yaw: 6, pitch: 2, roll: 3.5, look: [.04, .06], blink: u, light: -1, t });
    return `<rect width="${W}" height="${H}" fill="#2c3242"/>${res.back}${res.front}`;
  }
  const idx = Math.min(ALL_VIEWS.length - 1, Math.max(0, Math.floor(t)));
  const [, bg, opts] = ALL_VIEWS[idx];
  const res = head({ ...opts, x: W * .5, y: H * .46, k: 443, t });
  return `<rect width="${W}" height="${H}" fill="${bg}"/>${res.back}${res.front}`;
}

function imgDataUri(imgPath) {
  return `data:image/jpeg;base64,${fs.readFileSync(imgPath).toString("base64")}`;
}

function refCropDataUri(imgPath, crop, dstW, dstH) {
  const [cx, cy, cw, ch] = crop;
  const sx = dstW / cw, sy = dstH / ch;
  return `<div style="width:${dstW}px;height:${dstH}px;overflow:hidden;position:relative;background:#111">`
    + `<img src="${imgDataUri(imgPath)}" style="position:absolute;left:${-cx * sx}px;top:${-cy * sy}px;transform-origin:0 0;transform:scale(${sx},${sy})"/></div>`;
}

function panel(title, inner) {
  return `<div style="display:flex;flex-direction:column;background:#1c202a;border:2px solid #394052;border-radius:6px;overflow:hidden">`
    + `<div style="padding:5px 8px;font:600 14px/1.2 system-ui,sans-serif;color:#eef1f6;background:#141820">${title}</div>`
    + `<div>${inner}</div></div>`;
}

function buildSheetHtml() {
  BR.resetIds();
  // Row 1: hair-target.jpg beside our 9 target views (same 5+4 grid) at k=443
  const cellW = 196, cellH = 210;
  const grid9 = `<div style="display:grid;grid-template-columns:repeat(5,${cellW}px);gap:4px;background:#141820;padding:4px">`
    + TARGET9.map(([label, bg, opts]) =>
      `<div style="position:relative;width:${cellW}px;height:${cellH}px;overflow:hidden">${renderViewSvg(bg, opts, 443, cellW, cellH)}`
      + `<div style="position:absolute;left:4px;top:3px;font:600 11px system-ui;color:#fff;text-shadow:0 1px 3px #000">${label}</div></div>`
    ).join("") + `</div>`;
  const targetBox = panel("Target: hair-target.jpg (9 views)", `<img src="${imgDataUri(REF_TARGET)}" style="width:996px;height:424px;object-fit:contain;display:block;background:#141820"/>`);
  const oursBox = panel("Jack2: 9 views at k=443 (light bg on -90, 90, 135, 180)", grid9);
  const row1 = `<div style="display:flex;gap:14px;margin-bottom:14px;align-items:flex-start">${targetBox}${oursBox}</div>`;

  // Row 2: screaming beside k7, frightened beside k9 (k=443)
  const fW = 486, fH = 510;
  const row2 = `<div style="display:flex;gap:14px;margin-bottom:14px;align-items:flex-start">`
    + panel("Painting: k7-body (screaming)", refCropDataUri(REF_K7, [315, 420, 315, 330], fW, fH))
    + panel("Jack2: screaming (k7) k=443", renderViewSvg(FEAR_K7[1], FEAR_K7[2], 443, fW, fH))
    + panel("Painting: k9-last (frightened)", refCropDataUri(REF_K9, [305, 515, 243, 255], fW, fH))
    + panel("Jack2: frightened (k9) k=443", renderViewSvg(TARGET9[2][1], TARGET9[2][2], 443, fW, fH))
    + `</div>`;

  // Row 3: all 10 views once more at k=190
  const sW = 186, sH = 200;
  const row3 = `<div style="display:flex;gap:10px;align-items:flex-start">`
    + ALL_VIEWS.map(([label, bg, opts]) => panel(`${label} k=190`, renderViewSvg(bg, opts, 190, sW, sH))).join("")
    + `</div>`;

  const html = `<!doctype html><html><body style="margin:0;padding:16px;background:#10131a;font-family:system-ui,sans-serif">${row1}${row2}${row3}</body></html>`;
  return { html, w: 2048, h: 1320 };
}

if (process.argv[1]?.replace(/\\/g, "/").endsWith("legend-gr-jack2-proof.mjs")) {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const P = buildSheetHtml();
  const browser = await chromium.launch({ executablePath: CHROME });
  try {
    const page = await browser.newPage();
    await page.setViewportSize({ width: P.w, height: P.h });
    await page.setContent(P.html);
    await page.screenshot({ path: path.join(OUT_DIR, "proof-sheet.jpg"), type: "jpeg", quality: 92 });
  } finally {
    await browser.close();
  }
  console.log("Rendered proof-sheet.jpg");
}
