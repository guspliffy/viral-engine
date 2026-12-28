// Proof & board for Job D (television and mirror): puts legend-gr-room-tv.mjs into the room.
import * as GR from "./legend-gr-look.mjs";
import { room } from "./legend-gr-room.mjs";
import { hallMirror, televisionSet } from "./legend-gr-room-tv.mjs";

export const W = 1080, H = 1920, FPS = 30, DUR = 3;
export const TIMELINE = [
  { id: "A", at: 0, end: 1 },
  { id: "B", at: 1, end: 2 },
  { id: "C", at: 2, end: 3 },
];

// Build the full 1536x1024 s3 room with our new mirror (behind the chair) and TV (replacing r.tv).
export function roomWithPart(t = 0) {
  GR.resetIds();
  GR.mood("tv");
  const r = room("s3", { t, freeze: false, snow: 1, tvGlow: 1 });
  const mir = hallMirror({ tvGlow: 1 });
  const tv = televisionSet({ t, freeze: false, snow: 1, flick: 1 });

  // Replace only the old mirror inside r.back (keeping the oxblood diamond wallpaper behind it intact)
  let back = r.back;
  const mgIdx = back.indexOf("mg");
  const mirClip = r.at?.mirror?.clipD;
  if (mgIdx > 0 && mirClip) {
    const anchor = back.lastIndexOf("M248.5,", mgIdx);
    const start = anchor >= 0 ? back.lastIndexOf("<path d=", anchor) : -1;
    const endClip = back.lastIndexOf(mirClip);
    const end = endClip > start ? back.indexOf("/>", endClip) + 2 : -1;
    if (start >= 0 && end > start) back = back.slice(0, start) + mir.svg + back.slice(end);
    else back += mir.svg;
  } else {
    back += mir.svg;
  }
  // Remove old television completely from r.front before placing our televisionSet
  const front = r.front && r.tv && r.front.includes(r.tv)
    ? r.front.replace(r.tv, tv.svg)
    : (r.chairFront || "") + tv.svg;

  return `<rect width="1536" height="1024" fill="${GR.E.black}"/>`
    + back + r.chairBack + front;
}

function cropPanel(inner, [cx, cy, cw, ch], [dx, dy, dw, dh], id) {
  const sx = dw / cw, sy = dh / ch;
  const sc = Math.min(sx, sy);
  const ox = dx + (dw - cw * sc) * 0.5 - cx * sc;
  const oy = dy + (dh - ch * sc) * 0.5 - cy * sc;
  return `<clipPath id="${id}"><rect x="${dx}" y="${dy}" width="${dw}" height="${dh}"/></clipPath>`
    + `<g clip-path="url(#${id})"><g transform="translate(${GR.r1(ox)} ${GR.r1(oy)}) scale(${GR.r1(sc * 100) / 100})">${inner}</g></g>`
    + `<rect x="${dx}" y="${dy}" width="${dw}" height="${dh}" fill="none" stroke="#2c2434" stroke-width="2"/>`;
}

export function draw(t = 0) {
  const bg = `<rect width="${W}" height="${H}" fill="${GR.E.black}"/>`;
  if (t < 1) {
    // Cut A: whole room across top + large mirror and large television below
    const full = roomWithPart(t);
    return bg
      + cropPanel(full, [0, 0, 1536, 1024], [18, 24, 1044, 696], "prA1")
      + cropPanel(full, [230, 30, 240, 310], [18, 744, 512, 1148], "prA2")
      + cropPanel(full, [1240, 370, 296, 620], [550, 744, 512, 1148], "prA3");
  }
  if (t < 2) {
    // Cut B: double-size glass of television and mirror
    const full = roomWithPart(t);
    return bg
      + cropPanel(full, [1285, 425, 150, 305], [24, 30, 504, 1024], "prB1")
      + cropPanel(full, [235, 65, 230, 255], [552, 30, 504, 560], "prB2")
      + cropPanel(full, [1240, 370, 296, 620], [552, 614, 504, 1276], "prB3");
  }
  // Cut C: large mirror + two consecutive snow frames side by side
  const f1 = roomWithPart(t);
  const f2 = roomWithPart(t + 1 / FPS);
  return bg
    + cropPanel(f1, [230, 30, 240, 310], [190, 24, 700, 904], "prC1")
    + cropPanel(f1, [1240, 370, 296, 620], [28, 956, 496, 940], "prC2")
    + cropPanel(f2, [1240, 370, 296, 620], [556, 956, 496, 940], "prC3");
}
