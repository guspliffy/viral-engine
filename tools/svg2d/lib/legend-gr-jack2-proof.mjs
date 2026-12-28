// Proof sheet & board harness for Jack's head (HEAD-4: the frightened face, last run).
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
const FEAR_PAINTINGS = path.join(DESIGN_DIR, "jack/fear-paintings.jpg");

export const SHOT1_OPTS = { mode: "tv", expr: "asleep", yaw: 35, pitch: -15, roll: -25, light: -1 };
const K9_BASE = { mode: "tv", expr: "frightened", yaw: 10, pitch: -22, roll: -12, light: -1, look: [-.08, -.38] };
const K7_BASE = { mode: "tv", expr: "screaming", yaw: 12, pitch: -14, roll: -18, light: -1, look: [-.14, -.32] };

const TALK_VIEWS = [0, .3, .6, 1].map((talk) => [`frightened talk ${talk}`, "#3b2419", { ...K9_BASE, talk }]);
const BLINK_VIEWS = [0, .4, .7, 1].map((blink) => [`frightened blink ${blink}`, "#2b2430", { mode: "tv", expr: "frightened", yaw: 8, pitch: -14, roll: -8, light: -1, look: [-.08, -.28], blink }]);
const TRANS_VIEWS = [0, .25, .5, .75, 1].map((u) => [`warm → frightened ${u}`, "#323a4c", { mode: "tv", expr: { from: "warm", to: "frightened", u }, yaw: 0, pitch: 0, roll: 0, light: -1, look: [0, 0] }]);
const COMP_VIEWS = [
  ["Jack2 screaming (talk 0)", "#2c2228", { ...K7_BASE, talk: 0 }],
  ["Jack2 screaming (talk .85)", "#2c2228", { ...K7_BASE, talk: .85 }],
  ["Jack2 frightened (k9)", "#4c2c1b", { ...K9_BASE, talk: 0 }],
];

const SHEET_BG = "#3a2d35";
const SHEET_VIEWS = [
  ["screaming", { ...K7_BASE, talk: 0 }],
  ["frightened", { ...K9_BASE, talk: 0 }],
  ["frightened talk .8", { ...K9_BASE, talk: .8 }],
  ["warm to frightened .5", { mode: "tv", expr: { from: "warm", to: "frightened", u: .5 }, yaw: 0, pitch: 0, roll: 0, light: -1, look: [0, 0] }],
  ["frightened front", { mode: "tv", expr: "frightened", yaw: 0, pitch: 0, roll: 0, light: -1, look: [0, 0] }],
  ["screaming front", { mode: "tv", expr: "screaming", yaw: 0, pitch: 0, roll: 0, light: -1, look: [0, 0] }],
  ["turned left", { mode: "tv", expr: "frightened", yaw: -28, pitch: -10, roll: 0, light: -1, look: [0, -.12] }],
  ["warm", { mode: "tv", expr: "warm", yaw: 0, pitch: 0, roll: 0, light: -1, look: [0, 0] }],
];

function renderViewSvg(bg, opts, k, dispW, dispH, reset = false) {
  if (reset) BR.resetIds();
  const s = k / 420;
  const vw = Math.round(580 * s), vh = Math.round(590 * s);
  const res = head({ ...opts, x: vw * .53, y: vh * .52, k });
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${dispW}" height="${dispH}" viewBox="0 0 ${vw} ${vh}"><rect width="${vw}" height="${vh}" fill="${bg}"/>${res.back}${res.front}</svg>`;
}

// ---- Board-compatible exports for purecheck / headcheck
const BOARD_VIEWS = [
  ["Asleep (shot 1)", "#4c2c1b", SHOT1_OPTS],
  ["Front warm", "#3a4962", { mode: "warm", expr: "warm", yaw: 0, pitch: 0, roll: 0, light: -1, look: [0, 0] }],
  ["Laughing", "#3a4962", { mode: "warm", expr: "laughing", yaw: 6, pitch: 0, roll: 2, light: -1, look: [0, 0] }],
  ...COMP_VIEWS,
  ...TALK_VIEWS.slice(1),
];

export const W = 1080, H = 1920, FPS = 30, DUR = BOARD_VIEWS.length + 2;
export const TIMELINE = [
  ...BOARD_VIEWS.map(([label], i) => ({ id: `V${i + 1}`, label, at: i, end: i + 1 })),
  { id: "FBLINK", label: "Frightened blink 0..1", at: BOARD_VIEWS.length, end: BOARD_VIEWS.length + 1 },
  { id: "W2F", label: "Warm to frightened 0..1", at: BOARD_VIEWS.length + 1, end: BOARD_VIEWS.length + 2 },
];
export const CUTS = TIMELINE.map((s) => s.at);

export function draw(t) {
  BR.resetIds();
  const n = BOARD_VIEWS.length;
  if (t >= n + 1) {
    const u = BR.clamp(t - (n + 1), 0, 1);
    const res = head({ mode: "tv", expr: { from: "warm", to: "frightened", u }, x: W * .5, y: H * .46, k: 443, yaw: 0, pitch: 0, roll: 0, light: -1, t });
    return `<rect width="${W}" height="${H}" fill="#323a4c"/>${res.back}${res.front}`;
  }
  if (t >= n) {
    const u = BR.clamp(t - n, 0, 1);
    const res = head({ mode: "tv", expr: "frightened", x: W * .5, y: H * .46, k: 443, yaw: 8, pitch: -14, roll: -8, look: [-.08, -.28], blink: u, light: -1, t });
    return `<rect width="${W}" height="${H}" fill="#2b2430"/>${res.back}${res.front}`;
  }
  const idx = Math.min(n - 1, Math.max(0, Math.floor(t)));
  const [, bg, opts] = BOARD_VIEWS[idx];
  const res = head({ ...opts, x: W * .5, y: H * .46, k: 443, t });
  return `<rect width="${W}" height="${H}" fill="${bg}"/>${res.back}${res.front}`;
}

function imgDataUri(imgPath) {
  return `data:image/jpeg;base64,${fs.readFileSync(imgPath).toString("base64")}`;
}

function panel(title, inner) {
  return `<div style="display:flex;flex-direction:column;background:#1c202a;border:2px solid #394052;border-radius:6px;overflow:hidden">`
    + `<div style="padding:5px 8px;font:600 15px/1.2 system-ui,sans-serif;color:#eef1f6;background:#141820">${title}</div>`
    + `<div>${inner}</div></div>`;
}

function buildSheetHtml() {
  BR.resetIds();
  const cellW = 472, cellH = 480;
  const topH = 480;
  const topBlock = `<div style="display:flex;justify-content:center;background:#141820;border:2px solid #394052;border-radius:6px;margin-bottom:14px;padding:8px">`
    + `<img src="${imgDataUri(FEAR_PAINTINGS)}" style="height:${topH}px;width:auto;display:block"/></div>`;
  const mkRow = (items) => `<div style="display:flex;gap:12px;margin-bottom:12px;align-items:flex-start">`
    + items.map(([label, opts]) => panel(label, renderViewSvg(SHEET_BG, opts, 420, cellW, cellH))).join("")
    + `</div>`;
  const row1 = mkRow(SHEET_VIEWS.slice(0, 4));
  const row2 = mkRow(SHEET_VIEWS.slice(4, 8));
  const html = `<!doctype html><html><body style="margin:0;padding:16px;background:#10131a;font-family:system-ui,sans-serif">${topBlock}${row1}${row2}</body></html>`;
  return { html, w: 1972, h: 1580 };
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
