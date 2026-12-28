// Proof harness & board-compatible module for Jobs C, C2 & C3 (living room wing chair).
// Does NO rendering on import (safe for purecheck.mjs / headcheck.mjs).
// CLI: node tools/svg2d/lib/legend-gr-room-chair-proof.mjs [s3.jpg] [near.jpg] [sheet.jpg]
import { createRequire } from "node:module";
import { mkdirSync, writeFileSync, unlinkSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import * as GR from "./legend-gr-look.mjs";
import * as RM from "./legend-gr-room.mjs";
import { armchair34, armchairFrontNear } from "./legend-gr-room-chair.mjs";

// Build full 1536x1024 s3 room SVG using the room backdrop & basket, replacing ONLY the chair
export function buildS3ChairSvg({ t = 0.4, pillow = true, throwBlanket = true } = {}) {
  GR.resetIds();
  GR.mood("tv");
  const R = RM.room("s3", { t, freeze: true, pillow, throwBlanket });
  const ch = armchair34({ x: 204, y: 310, scale: 1, tvGlow: 1, pillow, throwBlanket });
  const basket = R.front.slice(R.chairFront.length, R.front.length - R.tv.length);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1536 1024" width="1536" height="1024">`
    + GR.defs() + R.back + ch.back + ch.front + basket + R.tv + `</svg>`;
  return { svg, chairBytes: Buffer.byteLength(ch.back + ch.front, "utf8") };
}

export function buildNearChairSvg({ tvGlow = 1 } = {}) {
  GR.resetIds();
  GR.mood("tv");
  const ch = armchairFrontNear({ tvGlow });
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920" width="1080" height="1920">`
    + GR.defs() + `<rect width="1080" height="1920" fill="${GR.E.black}"/>` + ch.back + ch.front + `</svg>`;
  return { svg, chairBytes: Buffer.byteLength(ch.back + ch.front, "utf8") };
}

// Board-compatible exports for purecheck / headcheck (1080x1920 standard board format)
export const W = 1080, H = 1920, FPS = 30, DUR = 2;
export const TIMELINE = [
  { id: "A", at: 0, end: 1 },
  { id: "B", at: 1, end: 2 },
];
export const CUTS = TIMELINE.map((s) => s.at);

export function draw(t) {
  GR.resetIds();
  GR.mood("tv");
  if (t >= 1) {
    const ch = armchairFrontNear({ tvGlow: 1 });
    return GR.defs() + `<rect width="1080" height="1920" fill="${GR.E.black}"/>` + ch.back + ch.front;
  }
  const ch = armchair34({ x: 140, y: 420, scale: 1.5, tvGlow: 1, pillow: true, throwBlanket: true });
  return GR.defs() + `<rect width="1080" height="1920" fill="${GR.E.black}"/>` + ch.back + ch.front;
}

function cropBox(src, origW, origH, cx, cy, cw, ch, outW, outH, label) {
  const sx = outW / cw, sy = outH / ch;
  return `<div style="position:relative;width:${outW}px;height:${outH}px;overflow:hidden;background:#09060a;border:1px solid #3a2d28">`
    + `<img src="${src}" style="position:absolute;left:${(-cx * sx).toFixed(1)}px;top:${(-cy * sy).toFixed(1)}px;width:${(origW * sx).toFixed(1)}px;height:${(origH * sy).toFixed(1)}px"/>`
    + `<span style="position:absolute;left:6px;top:4px;background:rgba(0,0,0,0.72);color:#f0e2cf;font:bold 14px sans-serif;padding:2px 6px">${label}</span></div>`;
}

async function renderBoth(s3Out, nearOut, sheetOut) {
  const { chromium } = createRequire(import.meta.url)("playwright");
  const s3 = buildS3ChairSvg();
  const near = buildNearChairSvg();
  console.log(`armchair34=${(s3.chairBytes / 1024).toFixed(1)}KB armchairFrontNear=${(near.chairBytes / 1024).toFixed(1)}KB`);
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 1536, height: 1024 } });
    await page.setContent(`<body style="margin:0;background:#030207">${s3.svg}</body>`);
    mkdirSync(dirname(resolve(s3Out)), { recursive: true });
    await page.screenshot({ path: s3Out, type: "jpeg", quality: 92 });
    await page.setViewportSize({ width: 1080, height: 1920 });
    await page.setContent(`<body style="margin:0;background:#030207">${near.svg}</body>`);
    mkdirSync(dirname(resolve(nearOut)), { recursive: true });
    await page.screenshot({ path: nearOut, type: "jpeg", quality: 92 });
    if (sheetOut) {
      const k1Url = pathToFileURL(resolve("storyboards/series/legend/green-ribbon/design/ref/k1-first-v2.jpg")).href;
      const s3RefUrl = pathToFileURL(resolve("storyboards/series/legend/green-ribbon/design/ref/s3-room.jpg")).href;
      const nearUrl = pathToFileURL(resolve(nearOut)).href;
      const s3Url = pathToFileURL(resolve(s3Out)).href;
      const html = `<!doctype html><body style="margin:0;padding:12px;background:#110d10;font-family:sans-serif;color:#eee">`
        + `<div style="display:flex;gap:16px;align-items:flex-start">`
        + `<div style="display:flex;gap:6px">`
        + cropBox(nearUrl, 1080, 1920, 0, 0, 1080, 1920, 540, 960, "CLOSE VIEW (OURS)")
        + cropBox(k1Url, 1080, 1920, 0, 0, 1080, 1920, 540, 960, "k1-first-v2 (PAINTING)")
        + `</div>`
        + `<div style="display:flex;flex-direction:column;gap:10px">`
        + `<div style="display:flex;gap:6px">`
        + cropBox(s3Url, 1536, 1024, 190, 310, 560, 640, 520, 594, "ROOM CHAIR (OURS 190,310,560,640)")
        + cropBox(s3RefUrl, 1536, 1024, 190, 310, 560, 640, 520, 594, "s3-room (PAINTING 190,310,560,640)")
        + `</div>`
        + `<div style="display:flex;gap:6px">`
        + cropBox(s3Url, 1536, 1024, 290, 725, 210, 145, 520, 356, "ROOM FRINGE (OURS)")
        + cropBox(s3RefUrl, 1536, 1024, 290, 725, 210, 145, 520, 356, "ROOM FRINGE (PAINTING)")
        + `</div></div></div>`
        + `<div style="display:flex;gap:16px;margin-top:14px;align-items:flex-start">`
        + `<div style="display:flex;flex-direction:column;gap:10px">`
        + `<div style="display:flex;gap:6px">`
        + cropBox(nearUrl, 1080, 1920, 0, 505, 450, 250, 540, 300, "LACE ENLARGED (OURS)")
        + cropBox(k1Url, 1080, 1920, 0, 505, 450, 250, 540, 300, "LACE ENLARGED (PAINTING)")
        + `</div>`
        + `<div style="display:flex;gap:6px">`
        + cropBox(nearUrl, 1080, 1920, 0, 1690, 295, 230, 540, 421, "LEFT ARM ENLARGED (OURS)")
        + cropBox(k1Url, 1080, 1920, 0, 1690, 295, 230, 540, 421, "LEFT ARM ENLARGED (PAINTING)")
        + `</div></div>`
        + `<div style="display:flex;gap:6px">`
        + cropBox(nearUrl, 1080, 1920, 650, 1140, 175, 370, 345, 731, "WING LIGHT (OURS)")
        + cropBox(k1Url, 1080, 1920, 650, 1140, 175, 370, 345, 731, "WING LIGHT (PAINTING)")
        + `</div>`
        + `<div style="display:flex;flex-direction:column;gap:10px">`
        + cropBox(nearUrl, 1080, 1920, 420, 640, 400, 400, 340, 340, "BACK->WING OUTLINE (OURS)")
        + cropBox(k1Url, 1080, 1920, 420, 640, 400, 400, 340, 340, "BACK->WING OUTLINE (PAINTING)")
        + `</div></div></body>`;
      const tmpHtml = resolve(dirname(resolve(sheetOut)), "_c3_sheet.html");
      mkdirSync(dirname(resolve(sheetOut)), { recursive: true });
      writeFileSync(tmpHtml, html, "utf8");
      try {
        await page.setViewportSize({ width: 2180, height: 1735 });
        await page.goto(pathToFileURL(tmpHtml).href, { waitUntil: "load" });
        await page.screenshot({ path: sheetOut, type: "jpeg", quality: 90 });
      } finally {
        try { unlinkSync(tmpHtml); } catch {}
      }
    }
  } finally {
    await browser.close();
  }
}

if (process.argv[1]?.replace(/\\/g, "/").endsWith("legend-gr-room-chair-proof.mjs")) {
  const s3Out = process.argv[2] ?? "out/legend-gr/chair/s3.jpg";
  const nearOut = process.argv[3] ?? "out/legend-gr/chair/near.jpg";
  const sheetOut = process.argv[4] ?? "out/legend-gr/chair/c3-sheet.jpg";
  await renderBoth(s3Out, nearOut, sheetOut);
}
