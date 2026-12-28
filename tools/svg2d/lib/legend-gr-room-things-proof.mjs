// Proof board for Job E (small things + rear dining table) in The Green Ribbon.
// Exports W, H, FPS, DUR, TIMELINE, draw(t) for purecheck/headcheck, and renderRoomS3() for match.mjs sheet.
import * as GR from "./legend-gr-look.mjs";
import { room } from "./legend-gr-room.mjs";
import { weddingFrame, walnutDresser, wickerBasket, rearDiningTable } from "./legend-gr-room-things.mjs";

export const W = 1080, H = 1920, FPS = 30, DUR = 3;
export const TIMELINE = [
  { id: "A", at: 0, end: 1 },
  { id: "B", at: 1, end: 2 },
  { id: "C", at: 2, end: 3 },
];

// Build our Job E pieces in s3 (1536x1024) room space, returning parts & total byte size.
export function buildJobE({ tvGlow = 1 } = {}) {
  const dr = walnutDresser({ tvGlow });
  const fr = weddingFrame({ tvGlow });
  const tb = rearDiningTable({ tvGlow });
  const bk = wickerBasket({ tvGlow });
  const bytes = Buffer.byteLength(dr + fr + tb + bk.svg, "utf8");
  return { dr, fr, tb, bk, bytes };
}

// Composite our Job E parts cleanly into the s3 (1536x1024) room without modifying legend-gr-room.mjs.
export function renderRoomS3({ tvGlow = 1 } = {}) {
  GR.resetIds();
  GR.mood("tv");
  const r = room("s3", { tvGlow });
  const e = buildJobE({ tvGlow });
  // Mask out the old table region from r.wall (behind the table is pitch black #030207 above y=622)
  // and cover the tiny old weddingFrame right-corner peek (156..196, 260..330) with wall oxblood before placing our parts.
  const wallClip = GR.uid("wMask");
  const maskDefs = `<defs><clipPath id="${wallClip}" clip-rule="evenodd">`
    + `<path d="M-400,-200L2000,-200L2000,1200L-400,1200ZM856,396L1214,396L1214,660L856,660Z"/>`
    + `</clipPath></defs>`;
  const oldFramePatch = `<path d="M18,248L198,248L198,325L18,325Z" fill="#3a1019"/><path d="M148,315L198,315L198,452L148,452Z" fill="#3a1019"/>`;

  const inner = maskDefs
    + `<rect x="-400" y="-200" width="2400" height="1400" fill="#030207"/>`
    + r.hall
    + `<g clip-path="url(#${wallClip})">${r.wall}</g>`
    + oldFramePatch
    + r.floor
    + e.tb
    + e.dr
    + e.fr
    + r.chairBack
    + r.chairFront
    + r.tv
    + e.bk.svg;

  return {
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1536 1024" width="1536" height="1024">${inner}</svg>`,
    bytes: e.bytes,
    scissorsAt: e.bk.scissorsAt,
  };
}

// Board frame renderer (1080x1920): A = left cut (frame, drawers, basket), B = table cut, C = whole room.
export function draw(t) {
  GR.resetIds();
  GR.mood("tv");
  const r = room("s3", { tvGlow: 1 });
  const e = buildJobE({ tvGlow: 1 });
  const wallClip = GR.uid("wMask");
  const maskDefs = `<defs><clipPath id="${wallClip}" clip-rule="evenodd">`
    + `<path d="M-400,-200L2000,-200L2000,1200L-400,1200ZM856,396L1214,396L1214,660L856,660Z"/>`
    + `</clipPath></defs>`;
  const oldFramePatch = `<path d="M18,248L198,248L198,325L18,325Z" fill="#3a1019"/><path d="M148,315L198,315L198,452L148,452Z" fill="#3a1019"/>`;
  const roomInner = maskDefs
    + `<rect x="-400" y="-200" width="2400" height="1400" fill="#030207"/>`
    + r.hall
    + `<g clip-path="url(#${wallClip})">${r.wall}</g>`
    + oldFramePatch
    + r.floor
    + e.tb
    + e.dr
    + e.fr
    + r.chairBack
    + r.chairFront
    + r.tv
    + e.bk.svg;

  let tf;
  if (t < 1) {
    // Shot A: left cut 0,270,330,700 zoomed to fill 1080x1920
    const sc = 1920 / 700;
    tf = `translate(${GR.r1((1080 - 330 * sc) * 0.5)} ${GR.r1(-270 * sc)}) scale(${GR.r1(sc)})`;
  } else if (t < 2) {
    // Shot B: table cut 850,400,360,280 zoomed into 1080x1920
    const sc = 1080 / 360;
    tf = `translate(${GR.r1(-850 * sc)} ${GR.r1((1920 - 280 * sc) * 0.5 - 400 * sc)}) scale(${GR.r1(sc)})`;
  } else {
    // Shot C: whole room centered in 1080x1920
    const sc = 1080 / 1536;
    tf = `translate(0 ${GR.r1((1920 - 1024 * sc) * 0.5)}) scale(${GR.r1(sc)})`;
  }
  return `<rect width="1080" height="1920" fill="#030207"/><g transform="${tf}">${roomInner}</g>`;
}
