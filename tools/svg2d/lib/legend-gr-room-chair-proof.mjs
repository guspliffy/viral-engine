// Proof harness & board-compatible module for Jobs C & C2 (living room wing chair).
// Does NO rendering on import (safe for purecheck.mjs / headcheck.mjs).
// CLI: node tools/svg2d/lib/legend-gr-room-chair-proof.mjs [out/legend-gr/chair/s3.jpg] [out/legend-gr/chair/near.jpg]
import { createRequire } from "node:module";
import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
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

async function renderBoth(s3Out, nearOut) {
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
  } finally {
    await browser.close();
  }
}

if (process.argv[1]?.replace(/\\/g, "/").endsWith("legend-gr-room-chair-proof.mjs")) {
  const s3Out = process.argv[2] ?? "out/legend-gr/chair/s3.jpg";
  const nearOut = process.argv[3] ?? "out/legend-gr/chair/near.jpg";
  await renderBoth(s3Out, nearOut);
}
