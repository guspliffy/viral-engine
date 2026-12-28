// Proof sheet & board harness for Jack's head (second way).
// Board exports: W, H, FPS, DUR, TIMELINE, CUTS, draw(t) — draws nothing on import.
// CLI usage (from repo root): node tools/svg2d/lib/legend-gr-jack2-proof.mjs [step|proof]
import fs from "fs";
import path from "path";
import { chromium } from "playwright";
import * as BR from "./legend-br-look.mjs";
import { head } from "./legend-gr-jack2.mjs";

const OUT_DIR = path.resolve("out/legend-gr/jack2");
const CHROME = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const REF_ASLEEP = path.resolve("storyboards/series/legend/green-ribbon/design/ref/k1-first-v2.jpg");
const REF_AWAKE = path.resolve("storyboards/series/legend/green-ribbon/design/ref/s2-cast.jpg");

function svgWrap(w, h, bg, body) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect width="${w}" height="${h}" fill="${bg}"/>${body}</svg>`;
}

export function renderAsleepSvg(w = 720, h = 816, reset = true) {
  if (reset) BR.resetIds();
  const res = head({
    mode: "tv", expr: "asleep",
    x: w * 0.505, y: h * 0.578, k: h * 1.03,
    yaw: 29, pitch: -20, roll: -31, light: -1,
  });
  return svgWrap(w, h, "#4c2c1b", res.back + res.front);
}

export function renderAwakeSvg(w = 702, h = 832, reset = true) {
  if (reset) BR.resetIds();
  const res = head({
    mode: "warm", expr: "warm",
    x: w * 0.535, y: h * 0.382, k: h * 0.625,
    yaw: 6, pitch: 2, roll: 3.5, light: -1, look: [0.04, 0.06],
  });
  return svgWrap(w, h, "#2c3242", res.back + res.front);
}

const PROOF_POSES = [
  ["Asleep", "#4c2c1b", { mode: "tv", expr: "asleep", yaw: 29, pitch: -20, roll: -31 }],
  ["Awake", "#2c3242", { mode: "warm", expr: "warm", yaw: 6, pitch: 2, roll: 3.5, look: [0.04, 0.06] }],
  ["Frightened", "#272d3c", { expr: "frightened", yaw: -14, pitch: -4, roll: 2, look: [0.22, -0.06] }],
  ["Laughing", "#2c3242", { expr: "laughing", yaw: 16, pitch: -5, roll: -5, look: [-0.08, 0] }],
  ["Screaming", "#252936", { expr: "screaming", yaw: -8, pitch: -10, roll: 4, talk: 0.4, look: [0, -0.14] }],
  ["Side (yaw +84)", "#2c3242", { expr: "warm", yaw: 84, pitch: 0, roll: 0, dx: -0.02 }],
  ["Back (yaw 176)", "#2c3242", { expr: "warm", yaw: 176, pitch: 0, roll: 0 }],
  ["From below (pitch -28)", "#2c3242", { expr: "warm", yaw: 14, pitch: -28, roll: 0, dy: 0.03, look: [0, 0.25] }],
  ["From above (pitch +26)", "#2c3242", { expr: "warm", yaw: -16, pitch: 26, roll: 0, dy: -0.02, look: [0.1, -0.25] }],
  ["On his own left shoulder (roll +34)", "#322828", { mode: "tv", expr: "asleep", yaw: 14, pitch: -6, roll: 34, dx: 0.04, dy: 0.03 }],
];

function renderPoseInner(w, h, bg, opts, kFrac = 0.54) {
  const { dx = 0, dy = 0, ...rest } = opts;
  const res = head({
    mode: "warm",
    x: w * (0.5 + dx), y: h * (0.42 + dy), k: h * kFrac,
    light: -1, ...rest,
  });
  return `<rect width="${w}" height="${h}" fill="${bg}"/>` + res.back + res.front;
}

// ---- Board-compatible exports for purecheck / headcheck (10 proof views @ 1s each + 1s eyes closing 0 -> 1 = 11s)
export const W = 1080, H = 1920, FPS = 30, DUR = 11;
export const TIMELINE = [
  ...PROOF_POSES.map(([label], i) => ({ id: `V${i + 1}`, label, at: i, end: i + 1 })),
  { id: "BLINK", label: "Eyes closing 0..1", at: 10, end: 11 },
];
export const CUTS = TIMELINE.map((s) => s.at);

export function draw(t) {
  BR.resetIds();
  if (t >= 10) {
    const u = BR.clamp(t - 10, 0, 1);
    return renderPoseInner(W, H, "#2c3242", { mode: "warm", expr: "warm", yaw: 6, pitch: 2, roll: 3.5, look: [0.04, 0.06], blink: u, t }, 0.36);
  }
  const idx = Math.min(PROOF_POSES.length - 1, Math.max(0, Math.floor(t)));
  const [, bg, opts] = PROOF_POSES[idx];
  return renderPoseInner(W, H, bg, { ...opts, t }, 0.36);
}

// ---- Proof sheet rendering (CLI only)
async function renderSvgsToJpg(jobs) {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const browser = await chromium.launch({ executablePath: CHROME });
  try {
    const page = await browser.newPage();
    for (const { svg, html, w, h, out } of jobs) {
      await page.setViewportSize({ width: w, height: h });
      await page.setContent(html ?? `<!doctype html><html><body style="margin:0;padding:0;overflow:hidden;background:#000">${svg}</body></html>`);
      await page.screenshot({ path: out, type: "jpeg", quality: 94 });
    }
  } finally {
    await browser.close();
  }
}

function refCropDataUri(imgPath, crop, dstW, dstH) {
  const b64 = fs.readFileSync(imgPath).toString("base64");
  const [cx, cy, cw, ch] = crop;
  const sx = dstW / cw, sy = dstH / ch;
  return `<div style="width:${dstW}px;height:${dstH}px;overflow:hidden;position:relative;background:#111">`
    + `<img src="data:image/jpeg;base64,${b64}" style="position:absolute;left:${-cx * sx}px;top:${-cy * sy}px;transform-origin:0 0;transform:scale(${sx},${sy});image-rendering:auto"/></div>`;
}

function panelHtml(title, contentHtml) {
  return `<div style="display:flex;flex-direction:column;background:#1c202a;border:2px solid #394052;border-radius:8px;overflow:hidden">`
    + `<div style="padding:10px 14px;font:600 20px/1.2 system-ui,sans-serif;color:#eef1f6;background:#141820">${title}</div>`
    + `<div>${contentHtml}</div></div>`;
}

function buildProofHtml() {
  BR.resetIds();
  const asleepPainting = refCropDataUri(REF_ASLEEP, [90, 610, 300, 340], 720, 816);
  const awakePainting = refCropDataUri(REF_AWAKE, [206, 4, 216, 256], 702, 832);
  const asleepOurs = renderAsleepSvg(720, 816, false);
  const awakeOurs = renderAwakeSvg(702, 832, false);

  const row1 = [
    panelHtml("Painting: Asleep (k1-first-v2, 720x816)", asleepPainting),
    panelHtml("Jack2: Asleep (720x816)", asleepOurs),
    panelHtml("Painting: Awake (s2-cast, 702x832)", awakePainting),
    panelHtml("Jack2: Awake (702x832)", awakeOurs),
  ];

  const pw = 700, ph = 740;
  const mkRow = (specs) => specs.map(([label, bg, opts]) =>
    panelHtml(label, `<svg xmlns="http://www.w3.org/2000/svg" width="${pw}" height="${ph}" viewBox="0 0 ${pw} ${ph}">${renderPoseInner(pw, ph, bg, opts, 0.54)}</svg>`)
  );
  const row2 = mkRow(PROOF_POSES.slice(2, 6));
  const row3 = mkRow(PROOF_POSES.slice(6, 10));

  const wrapPage = (rowsHtml) => `<!doctype html><html><body style="margin:0;padding:24px;background:#10131a;font-family:system-ui,sans-serif">`
    + rowsHtml.map((r) => `<div style="display:flex;gap:20px;margin-bottom:24px;align-items:flex-start">${r.join("")}</div>`).join("")
    + `</body></html>`;

  return {
    full: { html: wrapPage([row1, row2, row3]), w: 2980, h: 2560 },
    r1: { html: wrapPage([row1]), w: 2980, h: 920 },
    r2: { html: wrapPage([row2]), w: 2940, h: 830 },
    r3: { html: wrapPage([row3]), w: 2940, h: 830 },
    asleepSvg: asleepOurs,
    awakeSvg: awakeOurs,
  };
}

if (process.argv[1]?.replace(/\\/g, "/").endsWith("legend-gr-jack2-proof.mjs")) {
  const cmd = process.argv[2] ?? "proof";
  if (cmd === "step") {
    const asleepSvg = renderAsleepSvg(600, 680);
    const awakeSvg = renderAwakeSvg(648, 768);
    await renderSvgsToJpg([
      { svg: asleepSvg, w: 600, h: 680, out: path.join(OUT_DIR, "step-asleep.jpg") },
      { svg: awakeSvg, w: 648, h: 768, out: path.join(OUT_DIR, "step-awake.jpg") },
    ]);
    console.log("Rendered step-asleep.jpg and step-awake.jpg");
  } else if (cmd === "proof") {
    const P = buildProofHtml();
    await renderSvgsToJpg([
      { svg: P.asleepSvg, w: 720, h: 816, out: path.join(OUT_DIR, "asleep.jpg") },
      { svg: P.awakeSvg, w: 702, h: 832, out: path.join(OUT_DIR, "awake.jpg") },
      { html: P.r1.html, w: P.r1.w, h: P.r1.h, out: path.join(OUT_DIR, "proof-row1.jpg") },
      { html: P.r2.html, w: P.r2.w, h: P.r2.h, out: path.join(OUT_DIR, "proof-row2.jpg") },
      { html: P.r3.html, w: P.r3.w, h: P.r3.h, out: path.join(OUT_DIR, "proof-row3.jpg") },
      { html: P.full.html, w: P.full.w, h: P.full.h, out: path.join(OUT_DIR, "proof-sheet.jpg") },
    ]);
    console.log("Rendered full proof sheet and row crops in out/legend-gr/jack2/");
  }
}
