// Proof sheet & board harness for Jack's head (second pass).
// Board exports: W, H, FPS, DUR, TIMELINE, CUTS, draw(t) — draws nothing on import.
// CLI usage (from repo root): node tools/svg2d/lib/legend-gr-jack2-proof.mjs
import fs from "fs";
import path from "path";
import { chromium } from "playwright";
import * as BR from "./legend-br-look.mjs";
import { head } from "./legend-gr-jack2.mjs";

const OUT_DIR = path.resolve("out/legend-gr/jack2");
const CHROME = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const REF_DIR = path.resolve("storyboards/series/legend/green-ribbon/design/ref");
const REF_ASLEEP = path.join(REF_DIR, "k1-first-v2.jpg");
const REF_AWAKE = path.join(REF_DIR, "s2-cast.jpg");
const REF_K7 = path.join(REF_DIR, "k7-body.jpg");
const REF_K9 = path.join(REF_DIR, "k9-last.jpg");

// Shot 1 sleeping pose: exact film coordinates x=243, y=915, k=443, yaw=35, pitch=-15, roll=-25
export const SHOT1_OPTS = { mode: "tv", expr: "asleep", yaw: 35, pitch: -15, roll: -25, light: -1 };

const VIEWS = [
  ["Asleep (shot 1)", "#4c2c1b", SHOT1_OPTS, "asleep"],
  ["Front warm", "#2c3242", { mode: "warm", expr: "warm", yaw: 0, pitch: 0, roll: 0, light: -1, look: [0, 0] }],
  ["Fear (k7)", "#2c2228", { mode: "tv", expr: "screaming", yaw: 12, pitch: -14, roll: -18, light: -1, look: [-.14, -.32] }],
  ["Looks up (k9)", "#261f28", { mode: "tv", expr: "frightened", yaw: 10, pitch: -22, roll: -12, light: -1, look: [-.08, -.38] }],
  ["yaw -90", "#2c3242", { mode: "warm", expr: "warm", yaw: -90, pitch: 0, roll: 0, light: -1 }],
  ["yaw -45", "#2c3242", { mode: "warm", expr: "warm", yaw: -45, pitch: 0, roll: 0, light: -1 }],
  ["yaw 45", "#2c3242", { mode: "warm", expr: "warm", yaw: 45, pitch: 0, roll: 0, light: -1 }],
  ["yaw 90", "#2c3242", { mode: "warm", expr: "warm", yaw: 90, pitch: 0, roll: 0, light: -1 }],
  ["yaw 135", "#2c3242", { mode: "warm", expr: "warm", yaw: 135, pitch: 0, roll: 0, light: -1 }],
  ["yaw 180", "#2c3242", { mode: "warm", expr: "warm", yaw: 180, pitch: 0, roll: 0, light: -1 }],
];

function renderAsleepSvg(k = 443, reset = true) {
  if (reset) BR.resetIds();
  const s = k / 443;
  const w = Math.round(450 * s), h = Math.round(500 * s);
  const res = head({ ...SHOT1_OPTS, x: 243 * s, y: 265 * s, k });
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect width="${w}" height="${h}" fill="#4c2c1b"/>${res.back}${res.front}</svg>`;
}

function renderViewSvg(bg, opts, k, dispW, dispH, reset = false) {
  if (reset) BR.resetIds();
  const s = k / 443;
  const vw = Math.round(520 * s), vh = Math.round(560 * s);
  const res = head({ ...opts, x: vw * .5, y: vh * .52, k });
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${dispW}" height="${dispH}" viewBox="0 0 ${vw} ${vh}"><rect width="${vw}" height="${vh}" fill="${bg}"/>${res.back}${res.front}</svg>`;
}

// ---- Board-compatible exports for purecheck / headcheck (10 views @ 1s each + 1s blink = 11s)
export const W = 1080, H = 1920, FPS = 30, DUR = 11;
export const TIMELINE = [
  ...VIEWS.map(([label], i) => ({ id: `V${i + 1}`, label, at: i, end: i + 1 })),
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
  const idx = Math.min(VIEWS.length - 1, Math.max(0, Math.floor(t)));
  const [, bg, opts] = VIEWS[idx];
  const res = head({ ...opts, x: W * .5, y: H * .46, k: 443, t });
  return `<rect width="${W}" height="${H}" fill="${bg}"/>${res.back}${res.front}`;
}

function refCropDataUri(imgPath, crop, dstW, dstH) {
  const b64 = fs.readFileSync(imgPath).toString("base64");
  const [cx, cy, cw, ch] = crop;
  const sx = dstW / cw, sy = dstH / ch;
  return `<div style="width:${dstW}px;height:${dstH}px;overflow:hidden;position:relative;background:#111">`
    + `<img src="data:image/jpeg;base64,${b64}" style="position:absolute;left:${-cx * sx}px;top:${-cy * sy}px;transform-origin:0 0;transform:scale(${sx},${sy})"/></div>`;
}

function panel(title, inner) {
  return `<div style="display:flex;flex-direction:column;background:#1c202a;border:2px solid #394052;border-radius:6px;overflow:hidden">`
    + `<div style="padding:6px 10px;font:600 16px/1.2 system-ui,sans-serif;color:#eef1f6;background:#141820">${title}</div>`
    + `<div>${inner}</div></div>`;
}

function buildSheetHtml() {
  BR.resetIds();
  const asleep443 = renderAsleepSvg(443, false);
  const row1 = [
    panel("Painting: Asleep (k1, 450x500)", refCropDataUri(REF_ASLEEP, [0, 566, 392, 435], 450, 500)),
    panel("Jack2: Asleep k=443 (450x500)", asleep443),
    panel("Painting: Front (s2-cast)", refCropDataUri(REF_AWAKE, [195, 0, 225, 250], 450, 500)),
    panel("Jack2: Front warm k=443", renderViewSvg("#2c3242", VIEWS[1][2], 443, 450, 500)),
  ];
  const row2 = [
    panel("Painting: Fear (k7-body)", refCropDataUri(REF_K7, [315, 420, 315, 350], 450, 500)),
    panel("Jack2: Fear k=443", renderViewSvg("#2c2228", VIEWS[2][2], 443, 450, 500)),
    panel("Painting: Looks up (k9-last)", refCropDataUri(REF_K9, [305, 515, 243, 270], 450, 500)),
    panel("Jack2: Looks up k=443", renderViewSvg("#261f28", VIEWS[3][2], 443, 450, 500)),
  ];
  const row3 = VIEWS.slice(4).map(([label, bg, opts]) =>
    panel(`${label} (k=443)`, renderViewSvg(bg, opts, 443, 296, 320))
  );
  const row4 = VIEWS.map(([label, bg, opts, kind]) => {
    const svg = kind === "asleep"
      ? renderAsleepSvg(190, false).replace(/width="\d+" height="\d+"/, 'width="174" height="193"')
      : renderViewSvg(bg, opts, 190, 174, 193);
    return panel(`${label} k=190`, svg);
  });
  const mkRow = (arr) => `<div style="display:flex;gap:14px;margin-bottom:16px;align-items:flex-start">${arr.join("")}</div>`;
  const html = `<!doctype html><html><body style="margin:0;padding:18px;background:#10131a;font-family:system-ui,sans-serif">`
    + mkRow(row1) + mkRow(row2) + mkRow(row3) + mkRow(row4) + `</body></html>`;
  return { html, w: 1920, h: 1760, asleepSvg: asleep443 };
}

if (process.argv[1]?.replace(/\\/g, "/").endsWith("legend-gr-jack2-proof.mjs")) {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const P = buildSheetHtml();
  const browser = await chromium.launch({ executablePath: CHROME });
  try {
    const page = await browser.newPage();
    await page.setViewportSize({ width: 450, height: 500 });
    await page.setContent(`<!doctype html><html><body style="margin:0;overflow:hidden">${P.asleepSvg}</body></html>`);
    await page.screenshot({ path: path.join(OUT_DIR, "asleep.jpg"), type: "jpeg", quality: 94 });
    await page.setViewportSize({ width: P.w, height: P.h });
    await page.setContent(P.html);
    await page.screenshot({ path: path.join(OUT_DIR, "proof-sheet.jpg"), type: "jpeg", quality: 92 });
  } finally {
    await browser.close();
  }
  console.log("Rendered proof-sheet.jpg and asleep.jpg");
}
