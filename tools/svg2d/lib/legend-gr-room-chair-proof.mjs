// Proof harness & board-compatible module for Job C (living room wing chair).
// Does NO rendering on import (safe for purecheck.mjs / headcheck.mjs).
// CLI: node tools/svg2d/lib/legend-gr-room-chair-proof.mjs [out/legend-gr/chair/s3.jpg]
import { createRequire } from "node:module";
import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import * as GR from "./legend-gr-look.mjs";
import * as RM from "./legend-gr-room.mjs";
import { armchair34, armchairFrontNear } from "./legend-gr-room-chair.mjs";

// Build full 1536x1024 s3 room SVG using the room backdrop & basket, replacing ONLY the chair with Job C's chair (no haze!).
export function buildS3ChairSvg({ t = 0.4, pillow = true, throwBlanket = true } = {}) {
  GR.resetIds();
  GR.mood("tv");
  const R = RM.room("s3", { t, freeze: true, pillow, throwBlanket });
  const ch = armchair34({ x: 204, y: 310, scale: 1, tvGlow: 1, pillow, throwBlanket });
  // Extract exact basket SVG sitting between R.chairFront and R.tv inside R.front without modifying legend-gr-room.mjs
  const basket = R.front.slice(R.chairFront.length, R.front.length - R.tv.length);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1536 1024" width="1536" height="1024">`
    + GR.defs()
    + R.back
    + ch.back
    + ch.front
    + basket
    + R.tv
    + `</svg>`;
}

// Board-compatible exports for purecheck / headcheck (1080x1920 standard board format)
export const W = 1080, H = 1920, FPS = 30, DUR = 2;
export const TIMELINE = [
  { id: "CHAIR_S3", at: 0, end: 1 },
  { id: "CHAIR_NEAR", at: 1, end: 2 },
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

async function renderS3(outPath) {
  const { chromium } = createRequire(import.meta.url)("playwright");
  const svg = buildS3ChairSvg();
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 1536, height: 1024 } });
    await page.setContent(`<body style="margin:0;background:#030207">${svg}</body>`);
    mkdirSync(dirname(resolve(outPath)), { recursive: true });
    await page.screenshot({ path: outPath, type: "jpeg", quality: 92 });
  } finally {
    await browser.close();
  }
}

if (process.argv[1]?.replace(/\\/g, "/").endsWith("legend-gr-room-chair-proof.mjs")) {
  const outPath = process.argv[2] ?? "out/legend-gr/chair/s3.jpg";
  await renderS3(outPath);
  console.log(`rendered ${outPath}`);
}
