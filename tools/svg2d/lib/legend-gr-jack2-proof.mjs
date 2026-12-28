// Proof sheet & board harness for Jack's head (HEAD-3: the frightened face lives).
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
const REF_K7 = path.join(DESIGN_DIR, "ref/k7-body.jpg");
const REF_K9 = path.join(DESIGN_DIR, "ref/k9-last.jpg");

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

const K190_VIEWS = [
  ["k7 scr 0", "#2c2228", { ...K7_BASE, talk: 0 }],
  ["k7 scr .85", "#2c2228", { ...K7_BASE, talk: .85 }],
  ...TALK_VIEWS.map(([l, bg, o]) => [l.replace("frightened ", ""), bg, o]),
  ...BLINK_VIEWS.map(([l, bg, o]) => [l.replace("frightened ", ""), bg, o]),
  ...TRANS_VIEWS.map(([l, bg, o]) => [l.replace("warm → frightened ", "w→f "), bg, o]),
];

function renderViewSvg(bg, opts, k, dispW, dispH, reset = false) {
  if (reset) BR.resetIds();
  const s = k / 443;
  const vw = Math.round(520 * s), vh = Math.round(560 * s);
  const res = head({ ...opts, x: vw * .5, y: vh * .53, k });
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

function refCropDataUri(imgPath, crop, dstW, dstH) {
  const [cx, cy, cw, ch] = crop;
  const sx = dstW / cw, sy = dstH / ch;
  return `<div style="width:${dstW}px;height:${dstH}px;overflow:hidden;position:relative;background:#111">`
    + `<img src="${imgDataUri(imgPath)}" style="position:absolute;left:${-cx * sx}px;top:${-cy * sy}px;transform-origin:0 0;transform:scale(${sx},${sy})"/></div>`;
}

function panel(title, inner) {
  return `<div style="display:flex;flex-direction:column;background:#1c202a;border:2px solid #394052;border-radius:6px;overflow:hidden">`
    + `<div style="padding:5px 8px;font:600 15px/1.2 system-ui,sans-serif;color:#eef1f6;background:#141820">${title}</div>`
    + `<div>${inner}</div></div>`;
}

function buildSheetHtml() {
  BR.resetIds();
  // Row 1: beside k7 and k9 (5 large panels @ k=443)
  const r1W = 396, r1H = 426;
  const row1 = `<div style="display:flex;gap:12px;margin-bottom:14px;align-items:flex-start">`
    + panel("Painting: k7-body (screaming)", refCropDataUri(REF_K7, [315, 420, 315, 338], r1W, r1H))
    + panel("Jack2: screaming (talk 0)", renderViewSvg(COMP_VIEWS[0][1], COMP_VIEWS[0][2], 443, r1W, r1H))
    + panel("Jack2: screaming (talk .85)", renderViewSvg(COMP_VIEWS[1][1], COMP_VIEWS[1][2], 443, r1W, r1H))
    + panel("Painting: k9-last (frightened)", refCropDataUri(REF_K9, [305, 515, 243, 261], r1W, r1H))
    + panel("Jack2: frightened (k9, talk 0)", renderViewSvg(COMP_VIEWS[2][1], COMP_VIEWS[2][2], 443, r1W, r1H))
    + `</div>`;

  // Row 2: frightened talk 0, .3, .6, 1 (4 large panels @ k=443)
  const r2W = 498, r2H = 440;
  const row2 = `<div style="display:flex;gap:14px;margin-bottom:14px;align-items:flex-start">`
    + TALK_VIEWS.map(([label, bg, opts]) => panel(label, renderViewSvg(bg, opts, 443, r2W, r2H))).join("")
    + `</div>`;

  // Row 3: frightened blink 0, .4, .7, 1 (4 large panels @ k=443)
  const row3 = `<div style="display:flex;gap:14px;margin-bottom:14px;align-items:flex-start">`
    + BLINK_VIEWS.map(([label, bg, opts]) => panel(label, renderViewSvg(bg, opts, 443, r2W, r2H))).join("")
    + `</div>`;

  // Row 4: warm to frightened 0, .25, .5, .75, 1 (5 large panels @ k=443)
  const row4 = `<div style="display:flex;gap:12px;margin-bottom:14px;align-items:flex-start">`
    + TRANS_VIEWS.map(([label, bg, opts]) => panel(label, renderViewSvg(bg, opts, 443, r1W, r1H))).join("")
    + `</div>`;

  // Row 5: all once at k=190 (15 compact panels)
  const sW = 128, sH = 140;
  const row5 = `<div style="display:flex;gap:6px;align-items:flex-start">`
    + K190_VIEWS.map(([label, bg, opts]) => panel(`${label} (190)`, renderViewSvg(bg, opts, 190, sW, sH))).join("")
    + `</div>`;

  const html = `<!doctype html><html><body style="margin:0;padding:16px;background:#10131a;font-family:system-ui,sans-serif">${row1}${row2}${row3}${row4}${row5}</body></html>`;
  return { html, w: 2080, h: 2040 };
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
