// The Yule Cat (Jólakötturinn, Icelandic folklore): SHARED BAÐSTOFA KITCHEN SET MODULE (1080x1920, Lechuza painterly standard).
// Continuity locked by Producer:
//   - DRIED HERBS ONLY on ceiling rafters (ZERO spare wool skeins, ZERO yarn basket beside hearth).
//   - ONE single breach point: low frosted glass casement window (intact | ajar | barred | cracked | shattered | demolished).
//   - Heavy timber table directly under casement window (normal | wedged | ripped | hidden).
//   - Glowing stone hearth + hand-cut nested lightBlobs (screen) & smooth Gaussian floorPool / air lighting.
//   - Mood-driven 4-stop M.* palette (warm golden relief -> mid-threat clash -> vivid cobalt-blue breach).
//   - Layered return { back, mid, front, behindWindow, interiorWall, windowFrame, foregroundTable, floorLights, anchors } (or flat string when opts.flat).
// Deterministic math only (hash() seeds only, no Math.random(), no Date.now()).

import {
  E,
  M,
  mood,
  threat,
  lightBlobs,
  patches,
  INK,
  W,
  H,
  clamp,
  wob,
  smoothPath,
  ink,
  hash,
  lerp,
  mix,
  uid,
} from "./legend-yule-look.mjs";
import { floorPool, air } from "./folklore/light.mjs";

const q = (v) => Math.round(v * 10) / 10;
const P = (x, y) => `${q(x)},${q(y)}`;

// ============================================================================
// EXACT 1080x1920 VIEW ANCHORS & CONTACT COORDINATES
// ============================================================================
export const ANCHORS = {
  wideWindow: {
    floorY: 1620,
    sillY: 1215,
    tableTopY: 1295,
    windowRect: { x: 470, y: 400, w: 590, h: 815 },
    clockPos: { x: 205, y: 740 },
    lampPos: { x: 540, y: 310 },
    stoolPos: { x: 400, y: 1590 },
    hearthPos: { x: 65, y: 1320 },
    tableRect: { x: 505, y: 1295, w: 575, h: 495 },
    catOutsidePos: { x: 765, y: 845 },
  },
  tableRecoil: {
    floorY: 1690,
    sillY: 1285,
    tableTopY: 1375,
    windowRect: { x: 54, y: 360, w: 390, h: 925 },
    clockPos: { x: 750, y: 690 },
    lampPos: { x: 650, y: 265 },
    stoolPos: { x: 780, y: 1620 },
    hearthPos: { x: 1010, y: 1170 },
    tableRect: { x: 255, y: 1375, w: 825, h: 545 },
    catLungePos: { x: 350, y: 960 },
  },
  interiorClimax: {
    floorY: 1645,
    sillY: 1195,
    tableTopY: 1580,
    windowRect: { x: 455, y: 380, w: 615, h: 815 },
    clockPos: { x: 200, y: 745 },
    lampPos: { x: 535, y: 350 },
    stoolPos: { x: 345, y: 1585 },
    hearthPos: { x: 60, y: 1330 },
    ammaPos: { x: 295, y: 1640 },
    solPos: { x: 585, y: 1685 },
    catInsidePos: { x: 805, y: 1560 },
  },
  hearthClose: {
    floorY: 1685,
    sillY: 1120,
    tableTopY: 1420,
    windowRect: { x: 960, y: 360, w: 120, h: 760 },
    clockPos: { x: 685, y: 540 },
    lampPos: { x: 760, y: 190 },
    stoolPos: { x: 645, y: 1645 },
    hearthPos: { x: 205, y: 1245 },
  },
  sillCrack: {
    floorY: 1860,
    sillY: 1045,
    tableTopY: 1085,
    windowRect: { x: 75, y: 185, w: 930, h: 860 },
    crackRect: { x: 75, y: 785, w: 930, h: 260 },
    clockPos: { x: -120, y: 400 },
    lampPos: { x: 540, y: 90 },
    stoolPos: { x: 240, y: 1820 },
    hearthPos: { x: -180, y: 1320 },
  },
  raftersOverhead: {
    floorY: 1920,
    sillY: 1860,
    tableTopY: 1920,
    windowRect: { x: 640, y: 1480, w: 440, h: 440 },
    clockPos: { x: 180, y: 1680 },
    lampPos: { x: 540, y: 775 },
    stoolPos: { x: 340, y: 1920 },
    hearthPos: { x: 40, y: 1780 },
  },
  floorStalk: {
    floorY: 1610,
    sillY: 790,
    tableTopY: 855,
    windowRect: { x: 560, y: 180, w: 495, h: 610 },
    clockPos: { x: 265, y: 465 },
    lampPos: { x: 540, y: 140 },
    stoolPos: { x: 330, y: 1185 },
    hearthPos: { x: 80, y: 840 },
    stalkTrackY: 1525,
  },
  darkClose: {
    floorY: 1880,
    sillY: 1220,
    tableTopY: 1460,
    windowRect: { x: 780, y: 260, w: 300, h: 960 },
    clockPos: { x: 540, y: 860 },
    lampPos: { x: 540, y: 220 },
    stoolPos: { x: 540, y: 1720 },
    hearthPos: { x: 70, y: 1240 },
  },
  exteriorRoof: {
    floorY: 1700,
    roofRidgeY: 965,
    roofWalkY: 1035,
    eavesY: 1165,
    sillY: 1520,
    windowRect: { x: 350, y: 1210, w: 380, h: 310 },
    moonPos: { x: 235, y: 340 },
    chimneyPos: { x: 185, y: 800 },
  },
  windowFaceSplit: {
    floorY: 1900,
    sillY: 1435,
    tableTopY: 1510,
    windowRect: { x: 36, y: 170, w: 745, h: 1265 },
    lampPos: { x: 920, y: 240 },
    stoolPos: { x: 760, y: 1860 },
  },
};

// ============================================================================
// LOW-LEVEL PAINTERLY HELPERS (Wood, Stone, Fire, Frost, Herbs)
// ============================================================================

function quadD(p0, p1, p2, p3, seed = 0, amp = 0) {
  if (amp > 0) {
    const pts = wob([p0, p1, p2, p3], seed, amp, 48);
    return `M${pts.map(([x, y]) => P(x, y)).join(" L")} Z`;
  }
  return `M${P(p0[0], p0[1])} L${P(p1[0], p1[1])} L${P(p2[0], p2[1])} L${P(p3[0], p3[1])} Z`;
}

// Painterly woodgrain lines clipped inside a plank or beam
function woodGrainLines(x0, y0, x1, y1, nx, ny, count, seed, col = M.wallT, alpha = 0.42) {
  let s = "";
  for (let i = 0; i < count; i++) {
    const u = (i + 0.5) / count + (hash(seed * 13 + i * 7) - 0.5) * 0.12;
    const ax = x0 + nx * u, ay = y0 + ny * u;
    const bx = x1 + nx * u, by = y1 + ny * u;
    const mx = (ax + bx) * 0.5 + nx * (hash(seed * 19 + i * 11) - 0.5) * 0.08;
    const my = (ay + by) * 0.5 + ny * (hash(seed * 23 + i * 17) - 0.5) * 0.08;
    const w = 1.1 + hash(seed + i * 5.3) * 1.4;
    s += `<path d="M${P(ax, ay)} Q${P(mx, my)} ${P(bx, by)}" fill="none" stroke="${col}" stroke-width="${q(w)}" stroke-linecap="round" opacity="${q(alpha)}"/>`;
  }
  return s;
}

// Horizontal or perspective mood-driven timber plank wall
function drawPlankWall(x, y, w, h, opts = {}) {
  const rows = opts.rows ?? 11;
  const seed = opts.seed ?? 17;
  const baseCol = opts.col ?? M.wall;
  const shadeCol = opts.shade ?? M.wallT;
  const tiltR = opts.tiltR ?? 0; // vertical offset on right edge for perspective
  const strokeW = opts.strokeW ?? 2.4;
  let s = "";
  const rowH = h / rows;
  for (let i = 0; i < rows; i++) {
    const y0L = y + i * rowH;
    const y1L = y0L + rowH;
    const u0 = i / rows, u1 = (i + 1) / rows;
    const y0R = y0L + tiltR * (u0 - 0.5);
    const y1R = y1L + tiltR * (u1 - 0.5);
    const v = hash(seed * 31 + i * 13);
    const fill = mix(baseCol, shadeCol, 0.12 + v * 0.38);
    const d = quadD([x, y0L], [x + w, y0R], [x + w, y1R], [x, y1L]);
    s += `<path d="${d}" fill="${fill}"/>`;
    // Subtle top edge highlight & underside crevice shadow
    s += `<path d="M${P(x, y0L + 2)} L${P(x + w, y0R + 2)}" stroke="${mix(baseCol, M.woodHi, 0.35)}" stroke-width="1.7" opacity="0.32"/>`;
    s += `<path d="M${P(x, y1L - 2)} L${P(x + w, y1R - 2)}" stroke="${INK}" stroke-width="${q(strokeW)}" opacity="0.72"/>`;
    // Woodgrain streaks
    s += woodGrainLines(x + 12, y0L, x + w - 12, y0R, 0, rowH, 2, seed * 7 + i * 19, shadeCol, 0.36);
    // Occasional plank end butt-joint & iron pegs
    if (hash(seed * 43 + i * 29) > 0.48) {
      const jx = x + w * (0.22 + hash(seed * 53 + i * 17) * 0.56);
      const ju = (jx - x) / w;
      const jy0 = lerp(y0L, y0R, ju), jy1 = lerp(y1L, y1R, ju);
      s += `<path d="M${P(jx, jy0)} L${P(jx, jy1)}" stroke="${INK}" stroke-width="2.1" opacity="0.72"/>`;
      s += `<circle cx="${q(jx - 8)}" cy="${q(lerp(jy0, jy1, 0.32))}" r="2.2" fill="${INK}" opacity="0.65"/>`;
      s += `<circle cx="${q(jx + 8)}" cy="${q(lerp(jy0, jy1, 0.68))}" r="2.2" fill="${INK}" opacity="0.65"/>`;
    }
  }
  return s;
}

// Perspective mood-driven baðstofa floorboards converging toward a vanishing point
function drawFloorboards(topY, botY, vpX, vpY, opts = {}) {
  const count = opts.count ?? 14;
  const seed = opts.seed ?? 91;
  const col = opts.col ?? M.floor;
  const dark = opts.dark ?? M.floorT;
  const xMin = opts.xMin ?? -260;
  const xMax = opts.xMax ?? W + 340;
  const cid = uid("flc");
  let s = `<clipPath id="${cid}"><rect x="-20" y="${q(topY)}" width="${W + 40}" height="${q(botY - topY + 20)}"/></clipPath>`;
  s += `<g clip-path="url(#${cid})">`;
  s += `<rect x="-20" y="${q(topY)}" width="${W + 40}" height="${q(botY - topY + 20)}" fill="${dark}"/>`;

  const span = xMax - xMin;
  for (let i = 0; i < count; i++) {
    const bx0 = xMin + (i / count) * span;
    const bx1 = xMin + ((i + 1) / count) * span;
    const tRatio = (topY - vpY) / Math.max(40, botY - vpY);
    const tx0 = vpX + (bx0 - vpX) * tRatio;
    const tx1 = vpX + (bx1 - vpX) * tRatio;
    const hVal = hash(seed * 17 + i * 23);
    const plankFill = mix(col, dark, 0.14 + hVal * 0.42);
    const d = quadD([tx0, topY], [tx1, topY], [bx1, botY + 8], [bx0, botY + 8]);
    s += `<path d="${d}" fill="${plankFill}"/>`;
    // Subtle lighter wood rib inside each plank
    const midTx = (tx0 + tx1) * 0.5, midBx = (bx0 + bx1) * 0.5;
    s += `<path d="M${P(midTx, topY)} L${P(midBx, botY + 8)}" stroke="${mix(col, M.woodHi, 0.3)}" stroke-width="${q(1.5 + hVal * 1.4)}" opacity="0.28"/>`;
    // Plank seam line
    s += `<path d="M${P(tx0, topY)} L${P(bx0, botY + 8)}" stroke="${INK}" stroke-width="${q(2.4 + (i % 3) * 0.35)}" opacity="0.82"/>`;
    // Cross plank joint
    const ju = 0.22 + hash(seed * 37 + i * 11) * 0.56;
    const jy = lerp(topY, botY, ju);
    const jx0 = lerp(tx0, bx0, ju), jx1 = lerp(tx1, bx1, ju);
    s += `<path d="M${P(jx0, jy)} L${P(jx1, jy)}" stroke="${INK}" stroke-width="2.0" opacity="0.65"/>`;
    s += `<circle cx="${q(lerp(jx0, jx1, 0.25))}" cy="${q(jy + 6)}" r="2.2" fill="${INK}" opacity="0.6"/>`;
    s += `<circle cx="${q(lerp(jx0, jx1, 0.75))}" cy="${q(jy + 6)}" r="2.2" fill="${INK}" opacity="0.6"/>`;
  }
  // Subtle depth darkening along the back wall baseboard
  const bgId = uid("fls");
  s += `<defs><linearGradient id="${bgId}" x1="0" y1="0" x2="0" y2="1">` +
    `<stop offset="0%" stop-color="${INK}" stop-opacity="0.58"/><stop offset="28%" stop-color="${INK}" stop-opacity="0.12"/><stop offset="100%" stop-color="${INK}" stop-opacity="0"/>` +
    `</linearGradient></defs>`;
  s += `<rect x="-20" y="${q(topY)}" width="${W + 40}" height="${q((botY - topY) * 0.45)}" fill="url(#${bgId})"/>`;
  s += `</g>`;
  // Baseboard shadow line
  s += `<path d="M-20,${q(topY)} L${W + 20},${q(topY)}" stroke="${INK}" stroke-width="4" opacity="0.88"/>`;
  return s;
}

// ============================================================================
// EXPORT 1: drawSnowBlizzard(rect, t, opts)
// ============================================================================
export function drawSnowBlizzard(rect, t = 0, opts = {}) {
  const { x = 0, y = 0, w = W, h = H } = rect;
  const seed = opts.seed ?? 31;
  const intensity = clamp(opts.intensity ?? 0.85, 0, 1.5);
  const dir = opts.dir ?? -1; // -1 blows right-to-left, +1 blows left-to-right
  const clip = opts.clip !== false;
  const cid = clip ? uid("snw") : "";
  let s = clip ? `<clipPath id="${cid}"><rect x="${q(x)}" y="${q(y)}" width="${q(w)}" height="${q(h)}"/></clipPath><g clip-path="url(#${cid})">` : `<g>`;

  // Swirling translucent wind snow-ribbons
  const gustCount = Math.round(5 * Math.max(0.5, intensity));
  for (let i = 0; i < gustCount; i++) {
    const gy = y + h * (0.12 + 0.76 * hash(seed * 7 + i * 19));
    const phase = (t * 0.55 + hash(seed * 11 + i * 29)) % 1;
    const gx0 = x - 60 + (dir < 0 ? (1 - phase) * w * 0.5 : phase * w * 0.5);
    const gx1 = gx0 + w * (0.55 + 0.35 * hash(seed + i * 13)) * (dir < 0 ? 1 : -1);
    const amp = 24 + 34 * hash(seed * 5 + i * 7);
    const d = `M${P(gx0, gy)} C${P(lerp(gx0, gx1, 0.33), gy - amp)} ${P(lerp(gx0, gx1, 0.67), gy + amp)} ${P(gx1, gy + amp * 0.35)}`;
    s += `<path d="${d}" fill="none" stroke="${E.snowBright}" stroke-width="${q(8 + hash(i * 17) * 12)}" stroke-linecap="round" opacity="${q(0.08 * intensity)}"/>`;
  }

  // Diagonal wind-driven snow streaks
  const streakCount = Math.round(34 * intensity);
  for (let i = 0; i < streakCount; i++) {
    const speed = 175 + hash(seed * 19 + i * 7.3) * 165;
    const u0 = hash(seed * 3 + i * 13.7);
    const v0 = hash(seed * 5 + i * 17.1);
    const px = x + (((u0 + dir * t * (speed / Math.max(200, w))) % 1) + 1) % 1 * (w + 90) - 45;
    const py = y + (((v0 + t * (speed * 0.42 / Math.max(200, h))) % 1) + 1) % 1 * (h + 70) - 35;
    const len = (14 + hash(seed + i * 23) * 28) * Math.min(1.2, 0.65 + intensity * 0.5);
    const dx = dir * len * 0.88;
    const dy = len * 0.46;
    const op = clamp((0.28 + hash(seed + i * 31) * 0.52) * intensity, 0.08, 0.88);
    s += `<path d="M${P(px, py)} L${P(px + dx, py + dy)}" stroke="${E.snowBright}" stroke-width="${q(1.3 + hash(i * 11) * 1.9)}" stroke-linecap="round" opacity="${q(op)}"/>`;
  }

  // Drifting round snow flakes (varied sizes)
  const flakeCount = Math.round(48 * intensity);
  for (let i = 0; i < flakeCount; i++) {
    const u0 = hash(seed * 29 + i * 9.1);
    const v0 = hash(seed * 37 + i * 5.9);
    const spd = 0.22 + hash(seed + i * 19.3) * 0.34;
    const px = x + (((u0 + dir * t * spd * 0.65 + Math.sin(t * 2.1 + i) * 0.03) % 1) + 1) % 1 * w;
    const py = y + (((v0 + t * spd * 0.45) % 1) + 1) % 1 * h;
    const r = 1.4 + hash(seed * 13 + i * 7) * 3.4;
    const op = clamp((0.35 + hash(seed + i * 41) * 0.55) * Math.min(1.1, intensity), 0.1, 0.92);
    s += `<circle cx="${q(px)}" cy="${q(py)}" r="${q(r)}" fill="${E.snowBright}" opacity="${q(op)}"/>`;
  }

  s += `</g>`;
  return s;
}

// Painterly Icelandic aurora borealis vertical-curtain ribbon (gently undulating with t)
function drawAuroraRibbon(x, y, w, h, t = 0, opts = {}) {
  const seed = opts.seed ?? 83;
  const op = clamp(opts.opacity ?? 0.22, 0.05, 0.42);
  const gid = uid("aur");
  const gid2 = uid("aurh");
  const ptsBot = [];
  const ptsTop = [];
  const ptsCore = [];
  const steps = 10;
  for (let i = 0; i <= steps; i++) {
    const u = i / steps;
    const px = x + u * w;
    const wave = Math.sin(u * Math.PI * 2.1 + t * 0.65 + hash(seed) * 6) * h * 0.16 +
      Math.cos(u * Math.PI * 1.2 - t * 0.42) * h * 0.10;
    const baseY = y + h * (0.72 - u * 0.26) + wave;
    const bandH = h * (0.44 + 0.18 * Math.sin(u * Math.PI * 1.6 + t * 0.5));
    ptsBot.push([px, baseY]);
    ptsTop.push([px, baseY - bandH]);
    ptsCore.push([px, baseY - bandH * 0.26]);
  }
  const curtainPts = [...ptsBot, ...ptsTop.slice().reverse()];
  const corePts = [...ptsBot, ...ptsCore.slice().reverse()];
  let s = `<defs>` +
    `<linearGradient id="${gid}" x1="0" y1="1" x2="0" y2="0">` +
    `<stop offset="0%" stop-color="${E.auroraHi}" stop-opacity="0.92"/>` +
    `<stop offset="28%" stop-color="${E.aurora}" stop-opacity="0.62"/>` +
    `<stop offset="100%" stop-color="${E.aurora}" stop-opacity="0"/>` +
    `</linearGradient>` +
    `<linearGradient id="${gid2}" x1="0" y1="1" x2="0" y2="0">` +
    `<stop offset="0%" stop-color="${E.auroraHi}" stop-opacity="0.82"/>` +
    `<stop offset="100%" stop-color="${E.aurora}" stop-opacity="0"/>` +
    `</linearGradient></defs>`;
  s += `<g style="mix-blend-mode:screen">`;
  s += `<path d="${smoothPath(curtainPts, true, 0.46)}" fill="url(#${gid})" opacity="${q(op)}"/>`;
  s += `<path d="${smoothPath(corePts, true, 0.46)}" fill="url(#${gid2})" opacity="${q(op * 0.72)}"/>`;
  // Soft tapered vertical aurora shimmer folds (fading cleanly to 0 at top via gradient)
  const rays = opts.rays ?? 9;
  for (let i = 0; i < rays; i++) {
    const u = (i + 0.5) / rays;
    const idx = Math.min(steps - 1, Math.floor(u * steps));
    const f = u * steps - idx;
    const rx = lerp(ptsBot[idx][0], ptsBot[idx + 1][0], f);
    const ry = lerp(ptsBot[idx][1], ptsBot[idx + 1][1], f);
    const topY = lerp(ptsTop[idx][1], ptsTop[idx + 1][1], f) - h * (0.04 + 0.08 * hash(seed + i * 13));
    const halfW = (w / rays) * (0.16 + 0.14 * hash(seed * 3 + i * 7));
    const swayX = (hash(i * 19) - 0.5) * 18;
    const rop = op * (0.28 + 0.24 * (0.5 + 0.5 * Math.sin(t * 1.1 + i * 1.4)));
    const foldD = `M${P(rx - halfW, ry)} Q${P(rx - halfW * 0.4 + swayX * 0.4, lerp(ry, topY, 0.5))} ${P(rx + swayX, topY)} Q${P(rx + halfW * 0.4 + swayX * 0.4, lerp(ry, topY, 0.5))} ${P(rx + halfW, ry)} Z`;
    s += `<path d="${foldD}" fill="url(#${gid})" opacity="${q(rop)}"/>`;
  }
  s += `</g>`;
  return s;
}

// ============================================================================
// EXPORT 2: drawWindowExterior(rect, t, opts)
// ============================================================================
export function drawWindowExterior(rect, t = 0, opts = {}) {
  const { x = 0, y = 0, w = 540, h = 760 } = rect;
  const seed = opts.seed ?? 47;
  const moonX = opts.moonX ?? x + w * 0.66;
  const moonY = opts.moonY ?? y + h * 0.26;
  const moonR = opts.moonR ?? Math.min(w, h) * 0.18;
  const blizzard = opts.blizzard ?? 0.78;
  const skewY = opts.skewY ?? 0;
  const cx = x + w * 0.5, cy = y + h * 0.5;
  const pad = skewY ? 90 : 4;
  const skyId = uid("sky");
  const cid = uid("wex");
  const skewTransform = skewY ? ` transform="translate(${P(cx, cy)}) skewY(${q(skewY)}) translate(${P(-cx, -cy)})"` : "";

  let s = `<defs><linearGradient id="${skyId}" x1="0" y1="0" x2="0" y2="1">` +
    `<stop offset="0%" stop-color="${M.skyTop}"/><stop offset="56%" stop-color="${M.skyMid}"/><stop offset="100%" stop-color="${M.skyLow}"/>` +
    `</linearGradient></defs>`;
  s += `<clipPath id="${cid}"><rect x="${q(x)}" y="${q(y)}" width="${q(w)}" height="${q(h)}"${skewTransform}/></clipPath>`;
  s += `<g clip-path="url(#${cid})">`;
  s += `<rect x="${q(x - pad)}" y="${q(y - pad)}" width="${q(w + pad * 2)}" height="${q(h + pad * 2)}" fill="url(#${skyId})"/>`;

  // Subtle polar night cloud strata
  for (let i = 0; i < 4; i++) {
    const ccy = y + h * (0.14 + i * 0.14);
    const ccx = x + w * (0.1 + 0.7 * hash(seed * 13 + i * 17));
    const cw = w * (0.42 + 0.35 * hash(seed * 7 + i * 23));
    const ch = 22 + 24 * hash(seed + i * 11);
    const pts = [
      [ccx - cw * 0.5, ccy], [ccx - cw * 0.2, ccy - ch * 0.55], [ccx + cw * 0.25, ccy - ch * 0.35],
      [ccx + cw * 0.5, ccy + ch * 0.1], [ccx + cw * 0.18, ccy + ch * 0.55], [ccx - cw * 0.28, ccy + ch * 0.45],
    ];
    s += `<path d="${smoothPath(pts, true, 0.5)}" fill="${mix(M.skyMid, M.skyLow, 0.45)}" opacity="0.36"/>`;
  }

  // Painterly Icelandic aurora borealis curtain across upper sky
  if (opts.aurora !== false) {
    s += drawAuroraRibbon(x - w * 0.08, y + h * 0.05, w * 1.16, h * 0.42, t, {
      seed: seed + 71,
      opacity: opts.auroraOpacity ?? 0.22,
      rays: 9,
    });
  }

  // Crisp Arctic stars
  for (let i = 0; i < 34; i++) {
    const sx = x + hash(seed * 11 + i * 3.7) * w;
    const sy = y + hash(seed * 17 + i * 6.1) * h * 0.68;
    const sr = 0.9 + hash(seed + i * 2.9) * 1.7;
    const tw = 0.35 + 0.5 * hash(seed * 5 + i * 8.3) * (0.85 + 0.15 * Math.sin(t * 2.4 + i));
    s += `<circle cx="${q(sx)}" cy="${q(sy)}" r="${q(sr)}" fill="${E.moonDisc}" opacity="${q(tw)}"/>`;
  }

  // Pale cream winter moon + smooth Gaussian air() halo
  if (moonR > 0 && opts.showMoon !== false) {
    s += air({ x: moonX, y: moonY, r: moonR * 2.9, col: E.moonHalo, a: 0.44 });
    s += `<circle cx="${q(moonX)}" cy="${q(moonY)}" r="${q(moonR)}" fill="${E.moonDisc}"/>`;
    s += `<circle cx="${q(moonX - moonR * 0.25)}" cy="${q(moonY - moonR * 0.15)}" r="${q(moonR * 0.22)}" fill="#ddd4ad" opacity="0.48"/>`;
    s += `<circle cx="${q(moonX + moonR * 0.24)}" cy="${q(moonY + moonR * 0.22)}" r="${q(moonR * 0.15)}" fill="#ddd4ad" opacity="0.4"/>`;
    s += `<circle cx="${q(moonX + moonR * 0.08)}" cy="${q(moonY - moonR * 0.34)}" r="${q(moonR * 0.1)}" fill="#ddd4ad" opacity="0.35"/>`;
  }

  // Rolling snowy Icelandic hills along lower 30% of window
  const hillY1 = y + h * 0.74;
  const hillY2 = y + h * 0.84;
  const backHill = `M${P(x - 10, y + h + 10)} L${P(x - 10, hillY1 + 22)} ` +
    `Q${P(x + w * 0.26, hillY1 - 28)} ${P(x + w * 0.56, hillY1 + 14)} ` +
    `Q${P(x + w * 0.82, hillY1 + 42)} ${P(x + w + 10, hillY1 - 12)} L${P(x + w + 10, y + h + 10)} Z`;
  s += `<path d="${backHill}" fill="${M.snowS}" stroke="${INK}" stroke-width="1.6" opacity="0.94"/>`;

  const frontHill = `M${P(x - 10, y + h + 10)} L${P(x - 10, hillY2 - 12)} ` +
    `Q${P(x + w * 0.32, hillY2 + 34)} ${P(x + w * 0.65, hillY2 - 18)} ` +
    `Q${P(x + w * 0.88, hillY2 - 36)} ${P(x + w + 10, hillY2 + 12)} L${P(x + w + 10, y + h + 10)} Z`;
  s += `<path d="${frontHill}" fill="${M.snow}" stroke="${INK}" stroke-width="1.8"/>`;
  // Snowdrift shadow fold
  s += `<path d="M${P(x, hillY2 + 26)} Q${P(x + w * 0.45, hillY2 + 52)} ${P(x + w, hillY2 + 18)}" fill="none" stroke="${M.snowS}" stroke-width="5" opacity="0.68"/>`;

  // Swirling blizzard outside
  if (blizzard > 0) {
    s += drawSnowBlizzard(rect, t, { intensity: blizzard, dir: opts.windDir ?? -1, seed: seed + 101, clip: false });
  }

  s += `</g>`;
  return s;
}

// ============================================================================
// EXPORT 3: drawCasementFrame(rect, opts)
// Supports ALL 6 windowStates: intact | ajar | barred | cracked | shattered | demolished
// ============================================================================
function drawFrostPane(x, y, w, h, seed, opts = {}) {
  const mode = opts.mode ?? "intact"; // intact | cracked | shattered
  const crackAmt = clamp(opts.crackProgress ?? 0.85, 0, 1);
  let s = "";
  if (mode === "intact" || mode === "cracked") {
    // Pale icy glass wash + soft diagonal sheen
    s += `<rect x="${q(x)}" y="${q(y)}" width="${q(w)}" height="${q(h)}" fill="${E.glassTint}" opacity="0.14"/>`;
    s += `<path d="M${P(x + w * 0.14, y + h * 0.86)} L${P(x + w * 0.54, y + h * 0.12)} L${P(x + w * 0.66, y + h * 0.12)} L${P(x + w * 0.26, y + h * 0.86)} Z" fill="${E.glassFrost}" opacity="0.11"/>`;
    // Asymmetrical, delicate corner frost rime patches (keeping center glass crystal clear!)
    const r0 = 0.14 + 0.12 * hash(seed * 3 + 1);
    const r1 = 0.12 + 0.11 * hash(seed * 3 + 2);
    const r2 = 0.16 + 0.13 * hash(seed * 3 + 3);
    const r3 = 0.13 + 0.12 * hash(seed * 3 + 4);
    const corners = [
      [[x, y], [x + w * r0, y], [x + w * (r0 * 0.48), y + h * (r0 * 0.42)], [x, y + h * (r0 * 0.88)]],
      [[x + w, y], [x + w, y + h * (r1 * 0.82)], [x + w * (1 - r1 * 0.44), y + h * (r1 * 0.36)], [x + w * (1 - r1), y]],
      [[x, y + h], [x, y + h * (1 - r2 * 0.86)], [x + w * (r2 * 0.52), y + h * (1 - r2 * 0.38)], [x + w * (r2 * 1.15), y + h]],
      [[x + w, y + h], [x + w * (1 - r3 * 1.1), y + h], [x + w * (1 - r3 * 0.46), y + h * (1 - r3 * 0.4)], [x + w, y + h * (1 - r3 * 0.82)]],
    ];
    corners.forEach((pts, i) => {
      const d = smoothPath(wob(pts, seed * 17 + i * 9, 3, 22), true, 0.42);
      s += `<path d="${d}" fill="${E.glassFrost}" opacity="${q(0.22 + 0.08 * hash(seed + i * 7))}"/>`;
    });
    // Delicate frost fern crystals along bottom edge
    for (let i = 0; i < 6; i++) {
      const fx = x + w * (0.08 + 0.84 * hash(seed * 19 + i * 11));
      const fy = y + h - 2;
      const fh = (12 + hash(seed + i * 7) * 20) * (0.7 + 0.4 * (i % 2));
      s += `<path d="M${P(fx, fy)} L${P(fx + (hash(i * 13) - 0.5) * 12, fy - fh)}" stroke="${E.glassFrost}" stroke-width="1.4" opacity="0.48"/>`;
    }
    // Spider-web frost cracks in 'cracked' state
    if (mode === "cracked") {
      const cx = x + w * (0.38 + 0.24 * hash(seed * 23));
      const cy = y + h * (0.38 + 0.24 * hash(seed * 29));
      const rays = 8;
      for (let i = 0; i < rays; i++) {
        const ang = (i / rays) * Math.PI * 2 + (hash(seed + i * 17) - 0.5) * 0.38;
        const len = Math.min(w, h) * (0.42 + 0.48 * hash(seed * 7 + i * 13)) * crackAmt;
        const mx = cx + Math.cos(ang) * len * 0.52 + (hash(seed + i * 5) - 0.5) * 18;
        const my = cy + Math.sin(ang) * len * 0.52 + (hash(seed + i * 9) - 0.5) * 18;
        const ex = clamp(cx + Math.cos(ang) * len, x + 2, x + w - 2);
        const ey = clamp(cy + Math.sin(ang) * len, y + 2, y + h - 2);
        s += `<path d="M${P(cx, cy)} L${P(mx, my)} L${P(ex, ey)}" fill="none" stroke="${E.glassFrost}" stroke-width="2.4" opacity="0.92"/>`;
        s += `<path d="M${P(cx + 1.5, cy + 1.5)} L${P(mx + 1.5, my + 1.5)} L${P(ex + 1.5, ey + 1.5)}" fill="none" stroke="${INK}" stroke-width="1.2" opacity="0.68"/>`;
        if (i % 2 === 0 && crackAmt > 0.45) {
          const fa = ang + (i % 4 === 0 ? 0.55 : -0.55);
          const fx = clamp(mx + Math.cos(fa) * len * 0.36, x + 2, x + w - 2);
          const fy = clamp(my + Math.sin(fa) * len * 0.36, y + 2, y + h - 2);
          s += `<path d="M${P(mx, my)} L${P(fx, fy)}" fill="none" stroke="${E.glassFrost}" stroke-width="1.6" opacity="0.82"/>`;
        }
      }
      if (crackAmt > 0.35) {
        const r = Math.min(w, h) * 0.16 * crackAmt;
        const ringPts = Array.from({ length: 7 }, (_, i) => {
          const a = (i / 7) * Math.PI * 2;
          const rr = r * (0.8 + 0.4 * hash(seed * 41 + i * 7));
          return [cx + Math.cos(a) * rr, cy + Math.sin(a) * rr];
        });
        s += `<path d="M${ringPts.map(([px, py]) => P(px, py)).join(" L")} Z" fill="none" stroke="${E.glassFrost}" stroke-width="1.7" opacity="0.85"/>`;
      }
    }
  } else if (mode === "shattered") {
    // Organic, asymmetrical jagged broken glass teeth around frame perimeter (leaving 75%+ jagged open breach!)
    const h0 = 0.18 + 0.24 * hash(seed * 7 + 1);
    const h1 = 0.12 + 0.28 * hash(seed * 7 + 2);
    const h2 = 0.14 + 0.22 * hash(seed * 7 + 3);
    const h3 = 0.16 + 0.26 * hash(seed * 7 + 4);
    const shards = [
      // Top-left irregular jagged tooth
      [[x, y], [x + w * (0.24 + h0 * 0.5), y], [x + w * (0.14 + h0 * 0.25), y + h * (0.06 + h1 * 0.22)], [x + w * (0.22 * h1), y + h * (0.12 + h0 * 0.28)], [x, y + h * (0.16 + h2 * 0.4)]],
      // Top-right jagged tooth
      [[x + w, y], [x + w, y + h * (0.18 + h1 * 0.45)], [x + w * (1 - 0.12 - h2 * 0.22), y + h * (0.1 + h3 * 0.24)], [x + w * (1 - 0.28 * h0 - 0.08), y + h * 0.05], [x + w * (1 - 0.22 - h3 * 0.48), y]],
      // Bottom-left jagged tooth
      [[x, y + h], [x, y + h * (1 - 0.14 - h3 * 0.36)], [x + w * (0.1 + h0 * 0.24), y + h * (1 - 0.11 - h1 * 0.18)], [x + w * (0.18 + h2 * 0.35), y + h]],
      // Bottom-right jagged tooth
      [[x + w, y + h], [x + w * (1 - 0.18 - h1 * 0.42), y + h], [x + w * (1 - 0.12 - h0 * 0.2), y + h * (1 - 0.09 - h2 * 0.2)], [x + w, y + h * (1 - 0.16 - h3 * 0.34)]],
    ];
    shards.forEach((pts, i) => {
      if (hash(seed * 31 + i * 17) < 0.16) return;
      const d = `M${pts.map(([px, py]) => P(px, py)).join(" L")} Z`;
      s += `<path d="${d}" fill="${E.glassTint}" opacity="0.34"/>`;
      s += `<path d="${d}" fill="${E.glassFrost}" opacity="0.28" stroke="${E.glassFrost}" stroke-width="2.0" stroke-linejoin="miter"/>`;
      s += `<path d="${d}" fill="none" stroke="${INK}" stroke-width="1.6" stroke-linejoin="miter" opacity="0.82"/>`;
    });
  }
  return s;
}

export function drawCasementFrame(rect, opts = {}) {
  const { x = 470, y = 400, w = 590, h = 815 } = rect;
  const state = opts.windowState ?? "intact"; // intact | ajar | barred | cracked | shattered | demolished
  const seed = opts.seed ?? 61;
  const frameW = opts.frameW ?? Math.max(24, Math.round(Math.min(w, h) * 0.055));
  const mulW = opts.mulW ?? Math.max(16, Math.round(frameW * 0.62));
  const sillH = opts.sillH ?? Math.round(frameW * 1.18);
  const skewY = opts.skewY ?? 0; // degrees for subtle 3/4 wall perspective
  const cx = x + w * 0.5, cy = y + h * 0.5;
  const transform = skewY ? ` transform="translate(${P(cx, cy)}) skewY(${q(skewY)}) translate(${P(-cx, -cy)})"` : "";

  const ix = x + frameW;
  const iy = y + frameW;
  const iw = w - frameW * 2;
  const ih = h - frameW - sillH * 0.65;
  const midX = ix + iw * 0.5;
  const midY = iy + ih * 0.47;

  let s = `<g${transform}>`;

  // 1) Glass panes & mullions depending on state
  if (state === "intact" || state === "barred" || state === "cracked" || state === "shattered") {
    const paneMode = state === "cracked" ? "cracked" : state === "shattered" ? "shattered" : "intact";
    const pw = (iw - mulW) * 0.5;
    const phTop = midY - iy - mulW * 0.5;
    const phBot = iy + ih - (midY + mulW * 0.5);
    const panes = [
      [ix, iy, pw, phTop],
      [midX + mulW * 0.5, iy, pw, phTop],
      [ix, midY + mulW * 0.5, pw, phBot],
      [midX + mulW * 0.5, midY + mulW * 0.5, pw, phBot],
    ];
    panes.forEach(([px, py, pw0, ph0], i) => {
      s += drawFrostPane(px, py, pw0, ph0, seed + i * 19, { mode: paneMode, crackProgress: opts.crackProgress });
    });

    // Narrow wooden central mullions (INTACT even in 'shattered' state to funnel jaws in S09-S20!)
    // Horizontal muntin bar
    s += `<rect x="${q(ix)}" y="${q(midY - mulW * 0.5)}" width="${q(iw)}" height="${q(mulW)}" fill="${M.wood}" stroke="${INK}" stroke-width="2.6"/>`;
    s += `<path d="M${P(ix + 2, midY - mulW * 0.5 + 3)} L${P(ix + iw - 2, midY - mulW * 0.5 + 3)}" stroke="${M.woodHi}" stroke-width="2.2" opacity="0.65"/>`;
    // Vertical central mullion
    s += `<rect x="${q(midX - mulW * 0.5)}" y="${q(iy)}" width="${q(mulW)}" height="${q(ih)}" fill="${M.wood}" stroke="${INK}" stroke-width="2.8"/>`;
    s += `<path d="M${P(midX - mulW * 0.5 + 3, iy + 2)} L${P(midX - mulW * 0.5 + 3, iy + ih - 2)}" stroke="${M.woodHi}" stroke-width="2.2" opacity="0.62"/>`;
    if (state === "shattered") {
      // Slight splinter chip on horizontal bar (still intact & continuous!)
      s += `<path d="M${P(midX + pw * 0.35, midY - mulW * 0.5)} L${P(midX + pw * 0.42, midY - 1)} L${P(midX + pw * 0.52, midY - mulW * 0.5)}" fill="${M.woodT}" stroke="${INK}" stroke-width="1.6"/>`;
    }
  } else if (state === "ajar") {
    // Left sash flung wide open at dramatic angle; right sash still glazed
    const pw = (iw - mulW) * 0.5;
    const phTop = midY - iy - mulW * 0.5;
    const phBot = iy + ih - (midY + mulW * 0.5);
    // Right closed half
    s += drawFrostPane(midX + mulW * 0.5, iy, pw, phTop, seed + 19, { mode: "intact" });
    s += drawFrostPane(midX + mulW * 0.5, midY + mulW * 0.5, pw, phBot, seed + 57, { mode: "intact" });
    s += `<rect x="${q(midX + mulW * 0.5)}" y="${q(midY - mulW * 0.5)}" width="${q(pw)}" height="${q(mulW)}" fill="${M.wood}" stroke="${INK}" stroke-width="2.4"/>`;
    s += `<rect x="${q(midX - mulW * 0.5)}" y="${q(iy)}" width="${q(mulW)}" height="${q(ih)}" fill="${M.wood}" stroke="${INK}" stroke-width="2.6"/>`;
    // Swung-open left casement sash protruding inward/outward in perspective
    const openW = pw * 0.56;
    const shiftY = 26;
    const dSash = quadD(
      [ix, iy], [ix + openW, iy + shiftY],
      [ix + openW, iy + ih - shiftY], [ix, iy + ih]
    );
    s += `<path d="${dSash}" fill="${E.glassTint}" opacity="0.22" stroke="${M.wood}" stroke-width="${q(mulW * 0.9)}" stroke-linejoin="round"/>`;
    s += `<path d="${dSash}" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>`;
    s += `<path d="M${P(ix, midY)} L${P(ix + openW, midY)}" stroke="${M.wood}" stroke-width="${q(mulW * 0.72)}"/>`;
    s += `<path d="M${P(ix, midY)} L${P(ix + openW, midY)}" stroke="${INK}" stroke-width="2"/>`;
  } else if (state === "demolished") {
    // Entire central mullions & glass blown wide open: dramatic jagged splintered oak stubs with pale inner wood!
    const stubs = [
      // Top broken vertical mullion stub
      `M${P(midX - mulW * 0.6, iy)} L${P(midX + mulW * 0.6, iy)} L${P(midX + mulW * 0.42, iy + 92)} L${P(midX + 4, iy + 52)} L${P(midX - mulW * 0.38, iy + 114)} L${P(midX - mulW * 0.6, iy + 64)} Z`,
      // Bottom broken vertical mullion stub
      `M${P(midX - mulW * 0.6, iy + ih)} L${P(midX + mulW * 0.6, iy + ih)} L${P(midX + mulW * 0.35, iy + ih - 86)} L${P(midX - 5, iy + ih - 44)} L${P(midX - mulW * 0.48, iy + ih - 104)} Z`,
      // Left broken horizontal muntin stub
      `M${P(ix, midY - mulW * 0.55)} L${P(ix + 108, midY - mulW * 0.34)} L${P(ix + 72, midY + 4)} L${P(ix + 124, midY + mulW * 0.46)} L${P(ix, midY + mulW * 0.55)} Z`,
      // Right broken horizontal muntin stub
      `M${P(ix + iw, midY - mulW * 0.55)} L${P(ix + iw - 116, midY - mulW * 0.42)} L${P(ix + iw - 74, midY + 5)} L${P(ix + iw - 96, midY + mulW * 0.48)} L${P(ix + iw, midY + mulW * 0.55)} Z`,
    ];
    stubs.forEach((d) => {
      s += `<path d="${d}" fill="${M.wood}" stroke="${INK}" stroke-width="2.6" stroke-linejoin="miter"/>`;
      s += `<path d="${d}" fill="${M.woodHi}" opacity="0.38"/>`;
    });
    // Tiny residual glass splinters in extreme corners
    const tinyCorners = [
      `M${P(ix, iy)} L${P(ix + 64, iy)} L${P(ix + 26, iy + 36)} L${P(ix, iy + 72)} Z`,
      `M${P(ix + iw, iy)} L${P(ix + iw, iy + 78)} L${P(ix + iw - 36, iy + 28)} L${P(ix + iw - 68, iy)} Z`,
    ];
    tinyCorners.forEach((d) => {
      s += `<path d="${d}" fill="${E.glassFrost}" opacity="0.54" stroke="${INK}" stroke-width="1.6"/>`;
    });
  }

  // 2) Heavy outer oak window jambs (top, left, right)
  // Top beam
  s += `<rect x="${q(x - 10)}" y="${q(y)}" width="${q(w + 20)}" height="${q(frameW)}" fill="${M.wood}" stroke="${INK}" stroke-width="3"/>`;
  s += `<path d="M${P(x - 6, y + 4)} L${P(x + w + 6, y + 4)}" stroke="${M.woodHi}" stroke-width="2.6" opacity="0.55"/>`;
  // Left & Right jambs
  s += `<rect x="${q(x)}" y="${q(y + frameW - 2)}" width="${q(frameW)}" height="${q(h - frameW - sillH * 0.5)}" fill="${M.wood}" stroke="${INK}" stroke-width="3"/>`;
  s += `<rect x="${q(x + w - frameW)}" y="${q(y + frameW - 2)}" width="${q(frameW)}" height="${q(h - frameW - sillH * 0.5)}" fill="${M.wood}" stroke="${INK}" stroke-width="3"/>`;
  s += woodGrainLines(x + 4, y + frameW + 8, x + 4, y + h - sillH, frameW - 8, 0, 2, seed + 3, M.woodT, 0.45);
  s += woodGrainLines(x + w - frameW + 4, y + frameW + 8, x + w - frameW + 4, y + h - sillH, frameW - 8, 0, 2, seed + 9, M.woodT, 0.45);

  // Heavy protruding oak window sill
  const sillTopY = y + h - sillH;
  s += `<rect x="${q(x - 20)}" y="${q(sillTopY)}" width="${q(w + 40)}" height="${q(sillH)}" rx="3" fill="${M.woodHi}" stroke="${INK}" stroke-width="3.2"/>`;
  s += `<rect x="${q(x - 16)}" y="${q(sillTopY + sillH * 0.52)}" width="${q(w + 32)}" height="${q(sillH * 0.48)}" fill="${M.woodT}" opacity="0.72"/>`;
  s += `<path d="M${P(x - 18, sillTopY + 4)} L${P(x + w + 18, sillTopY + 4)}" stroke="${E.glassFrost}" stroke-width="2.4" opacity="0.32"/>`;
  // Snow/frost dusting on sill in ajar/shattered/demolished states
  if (state === "ajar" || state === "shattered" || state === "demolished") {
    const snowPts = wob([
      [x + frameW * 0.5, sillTopY + 4], [x + w * 0.3, sillTopY - 8],
      [x + w * 0.65, sillTopY - 4], [x + w - frameW * 0.5, sillTopY + 5],
      [x + w - frameW * 0.6, sillTopY + 12], [x + frameW * 0.6, sillTopY + 11],
    ], seed + 77, 4, 42);
    s += `<path d="${smoothPath(snowPts, true, 0.45)}" fill="${M.snow}" opacity="0.82"/>`;
  }

  // 3) Forged iron latch & crossbar brackets (consistent across states!)
  const bracketY = midY + ih * 0.08;
  // Left & Right iron U-brackets mounted on outer jambs
  const drawBracket = (bx, by) =>
    `<rect x="${q(bx)}" y="${q(by - 18)}" width="16" height="36" rx="2" fill="${E.ironLatch}" stroke="${INK}" stroke-width="2.2"/>` +
    `<circle cx="${q(bx + 8)}" cy="${q(by - 10)}" r="2.2" fill="#687288"/><circle cx="${q(bx + 8)}" cy="${q(by + 10)}" r="2.2" fill="#687288"/>`;
  s += drawBracket(x + 4, bracketY);
  s += drawBracket(x + w - 20, bracketY);

  // Iron casement latch on central mullion (absent when demolished)
  if (state !== "demolished") {
    const lx = midX, ly = midY + 44;
    s += `<rect x="${q(lx - 8)}" y="${q(ly - 20)}" width="16" height="40" rx="3" fill="${E.ironLatch}" stroke="${INK}" stroke-width="2"/>`;
    if (state === "ajar") {
      // Popped open latch lever
      s += `<path d="M${P(lx, ly)} L${P(lx + 30, ly - 16)}" stroke="${E.ironLatch}" stroke-width="6.5" stroke-linecap="round"/>`;
      s += `<path d="M${P(lx, ly)} L${P(lx + 30, ly - 16)}" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>`;
    } else {
      // Seated closed latch lever
      s += `<path d="M${P(lx, ly - 4)} L${P(lx, ly + 22)} L${P(lx + 14, ly + 26)}" fill="none" stroke="${E.ironLatch}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`;
      s += `<path d="M${P(lx, ly - 4)} L${P(lx, ly + 22)} L${P(lx + 14, ly + 26)}" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>`;
    }
  }

  // 4) Heavy removable oak crossbar (seated across brackets in 'barred' & 'cracked' states)
  if (state === "barred" || state === "cracked") {
    const barH = Math.max(28, Math.round(frameW * 0.92));
    s += `<rect x="${q(x - 14)}" y="${q(bracketY - barH * 0.5)}" width="${q(w + 28)}" height="${q(barH)}" rx="4" fill="${M.wood}" stroke="${INK}" stroke-width="3.2"/>`;
    s += `<rect x="${q(x - 12)}" y="${q(bracketY + 2)}" width="${q(w + 24)}" height="${q(barH * 0.44)}" fill="${M.woodT}" opacity="0.65"/>`;
    s += woodGrainLines(x - 4, bracketY - barH * 0.4, x + w + 4, bracketY - barH * 0.4, 0, barH * 0.8, 3, seed + 51, M.woodT, 0.5);
    // Iron bracket strap clasps looping OVER the crossbar
    s += `<rect x="${q(x + 2)}" y="${q(bracketY - barH * 0.58)}" width="20" height="${q(barH * 1.16)}" rx="2" fill="${E.ironLatch}" stroke="${INK}" stroke-width="2.4"/>`;
    s += `<rect x="${q(x + w - 22)}" y="${q(bracketY - barH * 0.58)}" width="20" height="${q(barH * 1.16)}" rx="2" fill="${E.ironLatch}" stroke="${INK}" stroke-width="2.4"/>`;
  }

  // 5) Shattered glass shards resting on sill / flying inward
  if (state === "shattered") {
    const sillShards = [
      [x + w * 0.18, sillTopY - 4, 28, -14, 12],
      [x + w * 0.34, sillTopY + 3, 22, -10, -18],
      [x + w * 0.62, sillTopY - 2, 30, -12, 8],
      [x + w * 0.81, sillTopY + 4, 20, -9, -24],
    ];
    sillShards.forEach(([sx, sy, sw, sh, rot]) => {
      s += `<g transform="translate(${P(sx, sy)}) rotate(${q(rot)})">` +
        `<polygon points="0,0 ${q(sw)},${q(sh * 0.35)} ${q(sw * 0.45)},${q(sh)}" fill="${E.glassFrost}" opacity="0.78" stroke="${INK}" stroke-width="1.8"/></g>`;
    });
  }

  s += `</g>`;
  return s;
}

// ============================================================================
// EXPORT 4: drawHerbRafters(opts) — DRIED HERBS ONLY! ZERO WOOL SKEINS!
// ============================================================================
function drawSingleHerbBunch(x, y, scale = 1, seed = 1, opts = {}) {
  const dry = opts.dry ?? (hash(seed * 13) > 0.52);
  const sway = opts.sway ?? 0;
  const colMain = dry ? E.herbDry : E.herbGreen;
  const colDark = dry ? mix(E.herbDry, E.herbShadow, 0.58) : E.herbShadow;
  const colHi = dry ? "#b29c5c" : "#6c7f4e";

  let s = `<g transform="translate(${P(x, y)}) rotate(${q(sway)}) scale(${q(scale)})">`;
  // Suspension twine cord up to beam
  s += `<path d="M0,-44 L0,6" stroke="#8a744e" stroke-width="3.6" stroke-linecap="round"/>`;
  s += `<path d="M0,-44 L0,6" stroke="${INK}" stroke-width="1.4" opacity="0.65"/>`;
  // Tied upside-down stem butts above the knot
  for (let i = -3; i <= 3; i++) {
    const ang = i * 6.5;
    s += `<path d="M${q(i * 2.2)},8 L${q(i * 4.5 + Math.sin(ang) * 2)},-22" stroke="${colDark}" stroke-width="2.6" stroke-linecap="round"/>`;
  }

  // Hanging fanned botanical herb sprigs & pointed leaves
  const sprigs = 11;
  for (let i = 0; i < sprigs; i++) {
    const u = i / (sprigs - 1) - 0.5; // -0.5 .. +0.5
    const len = 108 + hash(seed * 19 + i * 7) * 58 - Math.abs(u) * 32;
    const tipX = u * 110 + (hash(seed + i * 11) - 0.5) * 18;
    const midX = tipX * 0.55;
    const midY = len * 0.48;
    const fill = i % 3 === 0 ? colDark : i % 3 === 1 ? colMain : colHi;
    // Central woody stem
    s += `<path d="M0,12 Q${P(midX, midY)} ${P(tipX, len)}" fill="none" stroke="${colDark}" stroke-width="2.4" stroke-linecap="round"/>`;
    // Clustered opposite herb leaflets along each stem
    const leafPairs = dry ? 5 : 6;
    for (let j = 1; j <= leafPairs; j++) {
      const lu = j / (leafPairs + 0.5);
      const lx = (1 - lu) * (1 - lu) * 0 + 2 * (1 - lu) * lu * midX + lu * lu * tipX;
      const ly = 12 + (len - 12) * lu;
      const lSize = (dry ? 11 : 14) * (1.15 - lu * 0.42);
      const side = (j + i) % 2 === 0 ? 1 : -1;
      for (const sgn of [-1, 1]) {
        const ax = lx + sgn * lSize * 0.92;
        const ay = ly + lSize * 1.15;
        const lf = `M${P(lx, ly)} Q${P(lx + sgn * lSize * 1.25, ly + lSize * 0.35)} ${P(ax, ay)} Q${P(lx + sgn * lSize * 0.2, ly + lSize * 0.9)} ${P(lx, ly)} Z`;
        s += `<path d="${lf}" fill="${sgn === side ? fill : colDark}" stroke="${INK}" stroke-width="1.35" stroke-linejoin="round"/>`;
      }
    }
  }

  // Twine wrap knot holding the herb bundle together
  s += `<rect x="-11" y="4" width="22" height="11" rx="3" fill="#9c8256" stroke="${INK}" stroke-width="2.2"/>`;
  s += `<path d="M-10,8 L10,8 M-9,12 L9,12" stroke="#6c5634" stroke-width="1.6"/>`;
  s += `</g>`;
  return s;
}

export function drawHerbRafters(opts = {}) {
  const mode = opts.mode ?? "wideLeft"; // wideLeft | recoilTop | climaxTop | overhead
  const t = opts.t ?? 0;
  const seed = opts.seed ?? 73;
  const dustT = opts.dustT ?? 0;
  const dustAmt = opts.dustAmt ?? (dustT > 0 ? 0.85 : 0);
  const drawCeiling = opts.drawCeiling !== false;
  let s = "";

  const ceilBg = mix(M.wallT, INK, 0.35);

  if (drawCeiling) {
    if (mode === "wideLeft" || mode === "climaxTop") {
      // Sloped mood-driven timber ceiling & heavy receding diagonal rafters (matching key-I1 & key-I3)
      const ceilPoly = `M-20,-20 L${W + 20},-20 L${W + 20},260 L320,415 L-20,310 Z`;
      s += `<path d="${ceilPoly}" fill="${ceilBg}" stroke="${INK}" stroke-width="3"/>`;
      // Ceiling board planks converging to left-back
      for (let i = 0; i < 8; i++) {
        const u = i / 7;
        const x1 = lerp(-20, W + 20, u);
        const y1 = lerp(290, 220, u);
        const x0 = lerp(-20, 360, u);
        const y0 = lerp(-20, 390, u * 0.55);
        s += `<path d="M${P(x0, y0)} L${P(x1, y1)}" stroke="${INK}" stroke-width="2.4" opacity="0.65"/>`;
      }
      // Heavy sloped rafters
      const beams = [
        [[-30, 120], [345, 385], [345, 430], [-30, 182]],
        [[180, -25], [645, 315], [685, 290], [265, -25]],
        [[560, -25], [960, 245], [1015, 215], [655, -25]],
        [[860, -25], [1110, 145], [1110, 88], [945, -25]],
      ];
      beams.forEach((pts, i) => {
        const d = quadD(pts[0], pts[1], pts[2], pts[3]);
        s += `<path d="${d}" fill="${M.rafter}" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>`;
        s += `<path d="M${P(pts[0][0], pts[0][1] + 5)} L${P(pts[1][0], pts[1][1] + 5)}" stroke="${M.rafterHi}" stroke-width="3.2" opacity="0.52"/>`;
        s += woodGrainLines(pts[0][0], pts[0][1], pts[1][0], pts[1][1], 18, 22, 2, seed + i * 17, M.wallT, 0.45);
      });
      // Wall-top fascia beam across back-right wall
      s += `<path d="M315,405 L${W + 20},235 L${W + 20},292 L315,452 Z" fill="${M.rafter}" stroke="${INK}" stroke-width="3.2"/>`;
      s += `<path d="M315,409 L${W + 20},239" stroke="${M.rafterHi}" stroke-width="2.6" opacity="0.48"/>`;
    } else if (mode === "recoilTop") {
      // Sloped timber ceiling & horizontal cross-rafter beam suspended with thick rope (matching key-I2-recoil.jpg!)
      s += `<path d="M-20,-20 L${W + 20},-20 L${W + 20},340 L520,420 L-20,255 Z" fill="${ceilBg}" stroke="${INK}" stroke-width="3"/>`;
      // Diagonal rafters
      const beams = [
        [[115, -25], [475, 340], [535, 325], [190, -25]],
        [[460, -25], [820, 280], [885, 260], [540, -25]],
        [[790, -25], [1110, 215], [1110, 155], [860, -25]],
      ];
      beams.forEach((pts, i) => {
        s += `<path d="${quadD(pts[0], pts[1], pts[2], pts[3])}" fill="${M.rafter}" stroke="${INK}" stroke-width="3.2"/>`;
        s += `<path d="M${P(pts[0][0], pts[0][1] + 6)} L${P(pts[1][0], pts[1][1] + 6)}" stroke="${M.rafterHi}" stroke-width="2.8" opacity="0.48"/>`;
      });
      // Heavy horizontal herb-drying beam suspended by braided ropes from ceiling
      s += `<path d="M735,-10 L758,242 M788,-10 L810,232" stroke="#786346" stroke-width="9" stroke-linecap="round"/>`;
      s += `<path d="M735,-10 L758,242 M788,-10 L810,232" stroke="${INK}" stroke-width="2.4" opacity="0.72"/>`;
      s += `<path d="M415,310 L${W + 20},178 L${W + 20},258 L415,374 Z" fill="${M.rafter}" stroke="${INK}" stroke-width="3.4"/>`;
      s += `<path d="M415,315 L${W + 20},183" stroke="${M.rafterHi}" stroke-width="3" opacity="0.54"/>`;
      // Rope wrap loops tightly hugging the angled drying beam
      for (const [rx, ry] of [[758, 274], [810, 263]]) {
        s += `<ellipse cx="${rx}" cy="${ry}" rx="12" ry="42" fill="none" stroke="#8a7250" stroke-width="8"/>`;
        s += `<ellipse cx="${rx}" cy="${ry}" rx="12" ry="42" fill="none" stroke="${INK}" stroke-width="2.2"/>`;
      }
    } else if (mode === "overhead") {
      // Looking up at full dramatic pitched baðstofa roof & cross-beams (S06-S08)
      s += `<rect x="-20" y="-20" width="${W + 40}" height="${H + 40}" fill="${ceilBg}"/>`;
      // Sloping roof planks with slight frost light leaking between seams
      for (let i = 0; i < 14; i++) {
        const y0 = -20 + i * 145;
        const fill = mix(M.rafter, M.wallT, 0.35 + 0.45 * hash(seed + i * 11));
        s += `<path d="M-20,${q(y0)} L${W + 20},${q(y0 - 45)} L${W + 20},${q(y0 + 100)} L-20,${q(y0 + 145)} Z" fill="${fill}" stroke="${INK}" stroke-width="3"/>`;
        if (i === 2 || i === 5) {
          // Thin polar moonlight frost crack along high roof seam
          s += `<path d="M${q(120 + i * 40)},${q(y0 - 8)} L${q(520 + i * 35)},${q(y0 - 24)}" stroke="${E.coldPool}" stroke-width="2.4" opacity="0.38"/>`;
        }
      }
      // Massive structural timber ridge beam & 4 heavy cross-rafters
      s += `<rect x="475" y="-20" width="130" height="${H + 40}" fill="${M.rafter}" stroke="${INK}" stroke-width="4"/>`;
      s += `<path d="M482,-20 L482,${H + 20}" stroke="${M.rafterHi}" stroke-width="4" opacity="0.48"/>`;
      for (const ry of [190, 560, 960, 1410]) {
        s += `<path d="M-20,${ry} L${W + 20},${ry - 35} L${W + 20},${ry + 72} L-20,${ry + 108} Z" fill="${M.rafter}" stroke="${INK}" stroke-width="4"/>`;
        s += `<path d="M-20,${ry + 6} L${W + 20},${ry - 29}" stroke="${M.rafterHi}" stroke-width="3.6" opacity="0.52"/>`;
        s += woodGrainLines(0, ry + 12, W, ry - 20, 0, 80, 3, seed + ry, M.wallT, 0.5);
      }
    }
  }

  // Hanging DRIED HERBS ONLY (explicitly NO wool skeins!)
  const swayBase = Math.sin(t * 1.45) * 2.8;
  if (mode === "wideLeft") {
    // Wooden drying bar slung from upper-left rafters (same placement as key-I1, DRIED HERBS ONLY!)
    s += `<path d="M98,170 L108,332 M224,225 L228,386 M355,288 L354,435" stroke="#7d6748" stroke-width="4.5" stroke-linecap="round"/>`;
    s += `<path d="M62,315 L418,455" stroke="${M.wood}" stroke-width="14" stroke-linecap="round"/>`;
    s += `<path d="M62,315 L418,455" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`;
    s += drawSingleHerbBunch(138, 385, 0.96, seed + 1, { dry: false, sway: swayBase });
    s += drawSingleHerbBunch(246, 428, 0.92, seed + 2, { dry: true, sway: swayBase * 0.85 + 1.2 });
    s += drawSingleHerbBunch(348, 466, 0.84, seed + 3, { dry: false, sway: swayBase * 1.1 - 1.0 });
  } else if (mode === "recoilTop") {
    // 4 tied herb bunches matching key-I2-recoil.jpg!
    s += drawSingleHerbBunch(590, 420, 1.08, seed + 11, { dry: false, sway: swayBase });
    s += drawSingleHerbBunch(676, 400, 0.82, seed + 12, { dry: true, sway: -swayBase * 0.7 });
    s += drawSingleHerbBunch(782, 378, 1.04, seed + 13, { dry: true, sway: swayBase * 0.9 });
    s += drawSingleHerbBunch(872, 360, 0.92, seed + 14, { dry: false, sway: swayBase * 0.75 });
  } else if (mode === "climaxTop") {
    // Herb bunches tucked naturally on upper-left drying bar & upper-right fascia beam (keeping center clear for lamp!)
    s += `<path d="M58,288 L315,382" stroke="${M.wood}" stroke-width="12" stroke-linecap="round"/>`;
    s += `<path d="M58,288 L315,382" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>`;
    s += drawSingleHerbBunch(128, 355, 0.88, seed + 21, { dry: false, sway: swayBase });
    s += drawSingleHerbBunch(238, 394, 0.84, seed + 22, { dry: true, sway: swayBase * 0.8 });
    s += drawSingleHerbBunch(935, 315, 0.82, seed + 23, { dry: false, sway: -swayBase * 0.9 });
  } else if (mode === "overhead") {
    // Lush hanging dried herb bunches across the overhead beams + iron lamp hook at center
    s += drawSingleHerbBunch(195, 650, 1.22, seed + 31, { dry: false, sway: swayBase * 1.4 });
    s += drawSingleHerbBunch(340, 620, 1.08, seed + 32, { dry: true, sway: swayBase * 1.2 + 1 });
    s += drawSingleHerbBunch(770, 585, 1.18, seed + 33, { dry: true, sway: -swayBase * 1.3 });
    s += drawSingleHerbBunch(915, 560, 1.12, seed + 34, { dry: false, sway: swayBase * 1.1 });
    s += drawSingleHerbBunch(245, 1085, 1.1, seed + 35, { dry: true, sway: swayBase });
    s += drawSingleHerbBunch(845, 1030, 1.05, seed + 36, { dry: false, sway: -swayBase * 0.8 });
    // Forged iron hook & suspension chain down to lampPos (540, 775)
    s += `<path d="M540,565 L540,765" stroke="${E.ironLatch}" stroke-width="7" stroke-dasharray="14 8" stroke-linecap="round"/>`;
    s += `<circle cx="540" cy="770" r="11" fill="none" stroke="${E.ironLatch}" stroke-width="4.5"/>`;
  }

  // Optional falling dust particles shaken loose by rooftop paws (Valley 1 S06-S08!)
  if (dustAmt > 0) {
    const count = Math.round(46 * clamp(dustAmt, 0, 1.5));
    const fallY = opts.dustY ?? (mode === "overhead" ? 1850 : 960);
    for (let i = 0; i < count; i++) {
      const u0 = hash(seed * 41 + i * 13.3);
      const v0 = hash(seed * 53 + i * 7.9);
      const spd = 0.28 + hash(seed + i * 17.7) * 0.44;
      const dx = 70 + u0 * (W - 140) + Math.sin(dustT * 2.2 + i * 1.7) * 16;
      const dy = 140 + (((v0 + dustT * spd) % 1) + 1) % 1 * (fallY - 140);
      const r = 1.6 + hash(seed + i * 29) * 3.2;
      const op = clamp((0.28 + hash(seed + i * 37) * 0.48) * dustAmt, 0.08, 0.82);
      const col = i % 3 === 0 ? "#c8b89a" : "#9c8e78";
      s += `<circle cx="${q(dx)}" cy="${q(dy)}" r="${q(r)}" fill="${col}" opacity="${q(op)}"/>`;
    }
    // Thin vertical dust sifting streaks near beams
    for (let i = 0; i < 9; i++) {
      const sx = 180 + hash(seed * 19 + i * 23) * (W - 360);
      const sy = 210 + ((dustT * 220 + hash(i * 31) * 420) % 480);
      s += `<path d="M${P(sx, sy)} L${P(sx + 2, sy + 42)}" stroke="#cbbca0" stroke-width="1.5" opacity="${q(0.24 * dustAmt)}"/>`;
    }
  }

  return s;
}

// ============================================================================
// STONE HEARTH & FIREBOX (Left side in wideWindow/interiorClimax, Right in tableRecoil, Hero in hearthClose)
// ============================================================================
function drawStoneHearth(opts = {}) {
  const side = opts.side ?? "left"; // left | right | close
  const t = opts.t ?? 0;
  const fire = clamp(opts.fire ?? 1, 0, 1.3);
  const seed = opts.seed ?? 113;
  const flick = 0.92 + 0.08 * Math.sin(t * 9.4) + 0.05 * Math.cos(t * 15.1);

  let s = "";
  if (side === "left") {
    // Stepped stone chimney breast & hearth arch on left edge (x: 0..205, matching key-I1 & key-I3; ZERO yarn basket!)
    const chimneyD = "M-15,240 L60,295 L82,530 L125,840 L180,1045 L180,1455 L-15,1510 Z";
    s += `<path d="${chimneyD}" fill="${M.stoneT}" stroke="${INK}" stroke-width="3.4"/>`;

    // Individual painted basalt stones up chimney & around firebox
    const stones = [
      [[-10, 320], [58, 338], [62, 412], [-10, 402]],
      [[-10, 412], [66, 424], [74, 512], [-10, 502]],
      [[-10, 514], [78, 526], [88, 622], [-10, 610]],
      [[-10, 624], [92, 636], [105, 738], [-10, 725]],
      [[-10, 738], [108, 750], [122, 855], [-10, 845]],
      [[-10, 858], [126, 868], [148, 955], [-10, 945]],
      [[-10, 958], [150, 966], [166, 1035], [-10, 1028]],
      // Lower hearth arch surround stones
      [[2, 1110], [88, 1116], [108, 1178], [4, 1172]],
      [[90, 1116], [174, 1122], [176, 1188], [110, 1180]],
      [[105, 1190], [178, 1194], [178, 1272], [118, 1265]],
      [[116, 1274], [178, 1278], [180, 1362], [118, 1355]],
      [[116, 1364], [180, 1368], [182, 1445], [110, 1440]],
    ];
    stones.forEach((pts, i) => {
      const d = smoothPath(wob(pts, seed + i * 19, 3, 28), true, 0.35);
      const fill = mix(M.stone, M.stoneT, 0.22 + 0.5 * hash(seed * 7 + i * 13));
      s += `<path d="${d}" fill="${fill}" stroke="${INK}" stroke-width="2.4"/>`;
      // Warm amber hearthlight edge highlight on lower stones
      if (i >= 7 && fire > 0.1) {
        s += `<path d="${d}" fill="${E.hearthGlow}" opacity="${q(0.16 * fire)}"/>`;
      }
    });

    // Heavy horizontal oak mantel slab
    s += `<path d="M-15,1035 L208,1045 L204,1112 L-15,1104 Z" fill="${M.wood}" stroke="${INK}" stroke-width="3.4"/>`;
    s += `<path d="M-15,1042 L202,1051" stroke="${M.woodHi}" stroke-width="3" opacity="0.55"/>`;

    // Dark recessed firebox opening
    s += `<path d="M-15,1170 Q76,1168 106,1255 L108,1445 L-15,1475 Z" fill="#181214" stroke="${INK}" stroke-width="3.2"/>`;

    // Burning logs & layered painted fire tongues
    if (fire > 0.05) {
      s += `<path d="M-8,1412 L94,1434 L86,1456 L-10,1436 Z" fill="#3a2216" stroke="${INK}" stroke-width="2.4"/>`;
      s += `<path d="M-6,1438 L78,1394 L88,1412 L2,1456 Z" fill="#4c2c1a" stroke="${INK}" stroke-width="2.4"/>`;
      // Glowing ember bed
      s += `<ellipse cx="32" cy="1434" rx="56" ry="20" fill="${E.hearthGlow}" opacity="${q(0.75 * fire)}"/>`;
      const fH = 165 * fire * flick;
      const outerFlame = `M-8,1425 Q18,${q(1425 - fH * 0.72)} 10,${q(1425 - fH)} Q46,${q(1425 - fH * 0.65)} 68,${q(1425 - fH * 0.88)} Q92,${q(1425 - fH * 0.35)} 76,1432 Z`;
      const innerFlame = `M-4,1428 Q20,${q(1428 - fH * 0.45)} 26,${q(1428 - fH * 0.68)} Q56,${q(1428 - fH * 0.32)} 60,1430 Z`;
      s += `<path d="${outerFlame}" fill="${E.hearthGlow}" opacity="0.95"/>`;
      s += `<path d="${innerFlame}" fill="${E.hearthCore}" opacity="0.96"/>`;
    }

    // Raised basalt hearth apron slab on floor
    s += `<path d="M-15,1475 L155,1438 L228,1468 L-15,1548 Z" fill="${M.stone}" stroke="${INK}" stroke-width="3.2"/>`;
    s += `<path d="M-15,1548 L228,1468 L228,1502 L-15,1585 Z" fill="${M.stoneT}" stroke="${INK}" stroke-width="3"/>`;
    s += `<path d="M62,1458 L118,1506 M124,1445 L178,1486" stroke="${INK}" stroke-width="2" opacity="0.65"/>`;
  } else if (side === "right") {
    // Far-right stone hearth for tableRecoil view (matching key-I2-recoil.jpg!)
    s += `<path d="M${W + 15},250 L995,290 L945,595 L895,790 L880,1440 L${W + 15},1480 Z" fill="${M.stoneT}" stroke="${INK}" stroke-width="3.4"/>`;
    const rStones = [
      [[990, 315], [W + 10, 305], [W + 10, 405], [974, 412]],
      [[966, 418], [W + 10, 410], [W + 10, 515], [948, 520]],
      [[938, 524], [W + 10, 518], [W + 10, 622], [920, 625]],
      [[912, 628], [W + 10, 625], [W + 10, 725], [898, 728]],
      [[892, 732], [W + 10, 728], [W + 10, 815], [888, 818]],
      [[885, 895], [985, 895], [978, 975], [884, 972]],
      [[884, 980], [976, 980], [972, 1068], [884, 1066]],
      [[884, 1074], [972, 1074], [970, 1170], [884, 1168]],
    ];
    rStones.forEach((pts, i) => {
      const d = smoothPath(wob(pts, seed + 50 + i * 17, 3, 24), true, 0.35);
      const fill = mix(M.stone, M.stoneT, 0.22 + 0.45 * hash(seed * 11 + i * 19));
      s += `<path d="${d}" fill="${fill}" stroke="${INK}" stroke-width="2.4"/>`;
    });
    // Wooden mantel & subtle brass plate leaning on mantel (matching key-I2)
    s += `<ellipse cx="1048" cy="765" rx="46" ry="54" fill="${E.lampBrassS}" stroke="${INK}" stroke-width="2.6"/>`;
    s += `<ellipse cx="1044" cy="765" rx="34" ry="42" fill="${E.lampBrass}" opacity="0.72"/>`;
    s += `<path d="M845,818 L${W + 15},818 L${W + 15},888 L852,888 Z" fill="${M.wood}" stroke="${INK}" stroke-width="3.4"/>`;
    // Firebox opening on right edge
    s += `<path d="M${W + 15},995 Q995,998 972,1095 L970,1360 L${W + 15},1385 Z" fill="#181214" stroke="${INK}" stroke-width="3.2"/>`;
    if (fire > 0.05) {
      const fH = 195 * fire * flick;
      s += `<path d="M${W + 10},1335 L985,1315 L992,1342 L${W + 10},1360 Z" fill="#462818" stroke="${INK}" stroke-width="2.4"/>`;
      s += `<path d="M${W + 10},1330 Q1018,${q(1330 - fH * 0.72)} 1028,${q(1330 - fH)} Q1058,${q(1330 - fH * 0.55)} ${W + 10},${q(1330 - fH * 0.8)} Z" fill="${E.hearthGlow}"/>`;
      s += `<path d="M${W + 10},1335 Q1034,${q(1335 - fH * 0.46)} 1044,${q(1335 - fH * 0.65)} Q1066,${q(1335 - fH * 0.35)} ${W + 10},1335 Z" fill="${E.hearthCore}"/>`;
    }
  } else if (side === "close") {
    // Hero close-up stone hearth for hearthClose view (x: 0..510, y: 0..1690)
    s += `<path d="M-20,-20 L485,-20 L495,1610 L-20,1660 Z" fill="${M.stoneT}" stroke="${INK}" stroke-width="4"/>`;
    // Courses of large carved fieldstones around arch
    const rows = [
      [0, 120], [120, 260], [260, 390], [500, 650], [650, 810], [810, 980], [980, 1160], [1160, 1340], [1340, 1540],
    ];
    rows.forEach(([y0, y1], r) => {
      const xStart = r >= 4 ? 320 : -15;
      const cols = r >= 4 ? 2 : 4;
      const span = 492 - xStart;
      for (let c = 0; c < cols; c++) {
        const bx0 = xStart + (c / cols) * span + (r % 2 ? 14 : 0) * (c > 0 ? 1 : 0);
        const bx1 = Math.min(492, xStart + ((c + 1) / cols) * span);
        const d = smoothPath(wob([[bx0, y0], [bx1, y0], [bx1, y1], [bx0, y1]], seed + r * 31 + c * 13, 4, 34), true, 0.34);
        const fill = mix(M.stone, M.stoneT, 0.2 + 0.55 * hash(seed * 7 + r * 17 + c * 11));
        s += `<path d="${d}" fill="${fill}" stroke="${INK}" stroke-width="2.8"/>`;
        if (r >= 4 && c === 0 && fire > 0.1) {
          s += `<path d="${d}" fill="${E.hearthGlow}" opacity="${q(0.18 * fire)}"/>`;
        }
      }
    });
    // Heavy carved timber mantel beam
    s += `<rect x="-20" y="388" width="548" height="114" rx="5" fill="${M.wood}" stroke="${INK}" stroke-width="4"/>`;
    s += `<path d="M-20,398 L524,398" stroke="${M.woodHi}" stroke-width="4" opacity="0.58"/>`;
    s += woodGrainLines(0, 405, 515, 405, 0, 92, 4, seed + 88, M.woodT, 0.45);

    // Wide arched firebox
    s += `<path d="M-20,765 Q235,750 325,945 L335,1555 L-20,1595 Z" fill="#161012" stroke="${INK}" stroke-width="4"/>`;
    // Curved basalt voussoir arch stones framing the upper firebox curve + warm soot shadow
    const archStones = [
      [[-12, 680], [110, 678], [105, 768], [-12, 766]],
      [[112, 678], [238, 702], [208, 785], [108, 768]],
      [[240, 704], [344, 786], [285, 855], [210, 788]],
      [[346, 788], [412, 912], [326, 945], [286, 858]],
    ];
    archStones.forEach((pts, i) => {
      const d = smoothPath(wob(pts, seed + 220 + i * 19, 3, 24), true, 0.32);
      const fill = mix(M.stone, M.stoneT, 0.18 + 0.45 * hash(seed + i * 29));
      s += `<path d="${d}" fill="${fill}" stroke="${INK}" stroke-width="2.8"/>`;
      if (fire > 0.1) s += `<path d="${d}" fill="${E.hearthGlow}" opacity="${q(0.14 * fire)}"/>`;
    });
    // Firebox inner stone brick glow
    s += `<path d="M-20,860 Q190,855 268,990 L275,1530 L-20,1565 Z" fill="#2c1610" opacity="${q(0.65 * fire)}"/>`;

    if (fire > 0.05) {
      // Glowing ember bed behind & under logs
      s += `<ellipse cx="145" cy="1532" rx="158" ry="42" fill="${E.hearthGlow}" opacity="${q(0.82 * fire)}"/>`;
      // Rich layered painted flames rising from behind the foreground logs
      const fH = 385 * fire * flick;
      const fl1 = `M-5,1500 Q45,${q(1500 - fH * 0.72)} 78,${q(1500 - fH)} Q148,${q(1500 - fH * 0.52)} 195,${q(1500 - fH * 0.88)} Q275,${q(1500 - fH * 0.35)} 258,1508 Z`;
      const fl2 = `M20,1505 Q82,${q(1505 - fH * 0.55)} 115,${q(1505 - fH * 0.76)} Q175,${q(1505 - fH * 0.42)} 215,1505 Z`;
      const fl3 = `M55,1508 Q115,${q(1508 - fH * 0.36)} 145,${q(1508 - fH * 0.48)} Q185,${q(1508 - fH * 0.25)} 185,1508 Z`;
      s += `<path d="${fl1}" fill="#f05a1a" opacity="0.92"/>`;
      s += `<path d="${fl2}" fill="${E.hearthGlow}" opacity="0.95"/>`;
      s += `<path d="${fl3}" fill="${E.hearthCore}" opacity="0.98"/>`;
      // Charred split birch & driftwood firelogs clearly silhouetted in front of the lower flame base
      s += `<path d="M-12,1475 L258,1522 L242,1564 L-16,1520 Z" fill="#321b12" stroke="${INK}" stroke-width="3.2"/>`;
      s += `<path d="M18,1552 L282,1440 L300,1476 L42,1582 Z" fill="#462616" stroke="${INK}" stroke-width="3.2"/>`;
      s += `<path d="M62,1515 L235,1468" stroke="#ff8224" stroke-width="4.5" stroke-linecap="round" opacity="0.82"/>`;
      // Small front flame lick curling over logs
      s += `<path d="M98,1520 Q126,1435 152,1468 Q174,1425 188,1512 Z" fill="${E.hearthCore}" opacity="0.88"/>`;
      // Floating sparks
      for (let i = 0; i < 9; i++) {
        const sx = 35 + hash(seed + i * 19) * 230 + Math.sin(t * 4 + i) * 14;
        const sy = 1480 - (((t * 140 + hash(i * 31) * 420) % 440));
        s += `<circle cx="${q(sx)}" cy="${q(sy)}" r="${q(2.2 + hash(i * 7) * 2.6)}" fill="${E.hearthCore}" opacity="0.88"/>`;
      }
    }
    // Stone hearth apron slab
    s += `<path d="M-20,1580 L485,1545 L575,1635 L-20,1715 Z" fill="${M.stone}" stroke="${INK}" stroke-width="3.6"/>`;
    s += `<path d="M-20,1715 L575,1635 L575,1690 L-20,1775 Z" fill="${M.stoneT}" stroke="${INK}" stroke-width="3.4"/>`;
  }
  return s;
}

// ============================================================================
// HEAVY TIMBER TABLE (normal | wedged | ripped | hidden)
// ============================================================================
function drawTimberTable(view, tableState = "normal", seed = 151) {
  if (tableState === "hidden") return "";
  let s = "";

  if (view === "wideWindow") {
    if (tableState === "normal") {
      // Heavy plank Icelandic timber table standing directly under right casement window
      // Back & front legs
      s += `<path d="M565,1375 L605,1375 L600,1710 L558,1710 Z" fill="${M.woodT}" stroke="${INK}" stroke-width="3"/>`;
      s += `<path d="M985,1415 L1032,1415 L1030,1780 L982,1780 Z" fill="${M.woodT}" stroke="${INK}" stroke-width="3"/>`;
      s += `<path d="M645,1395 L685,1395 L682,1630 L642,1630 Z" fill="${mix(M.woodT, INK, 0.34)}" stroke="${INK}" stroke-width="2.6"/>`;
      // Apron rail
      s += `<path d="M552,1350 L1085,1392 L1085,1445 L552,1400 Z" fill="${M.woodT}" stroke="${INK}" stroke-width="3"/>`;
      // Thick plank slab tabletop
      s += `<path d="M510,1322 L620,1270 L1095,1298 L1095,1378 L510,1345 Z" fill="${M.wood}" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>`;
      // Plank seams across slab top
      s += `<path d="M565,1296 L1092,1326 M538,1310 L1092,1352" stroke="${INK}" stroke-width="1.8" opacity="0.62"/>`;
      // Thick front bevel edge
      s += `<path d="M510,1322 L1095,1365 L1095,1404 L510,1358 Z" fill="${M.woodT}" stroke="${INK}" stroke-width="3.2"/>`;
      s += `<path d="M512,1324 L1095,1367" stroke="${M.woodHi}" stroke-width="2.8" opacity="0.65"/>`;
      // Cool moonlight rim along top edge from window above
      s += `<path d="M618,1274 L1090,1302" stroke="${E.glassFrost}" stroke-width="3" opacity="0.32"/>`;
    } else if (tableState === "wedged") {
      // Table tilted 90 deg upright & jammed solidly onto the protruding oak window sill across the broken casement (S13-S19!)
      // Main heavy plank underside slab resting solidly on sill (y: 445..1235, x: 488..1038 — 100% clear of seated Grandma at x <= 440!)
      s += `<path d="M496,490 L1038,435 L1026,1232 L486,1246 Z" fill="${M.woodT}" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/>`;
      for (let i = 1; i <= 3; i++) {
        const lx = lerp(496, 1038, i / 4);
        const bx = lerp(486, 1026, i / 4);
        s += `<path d="M${P(lx, lerp(490, 435, i / 4))} L${P(bx, lerp(1246, 1232, i / 4))}" stroke="${INK}" stroke-width="2.4" opacity="0.72"/>`;
      }
      // Sturdy recessed apron frame & two horizontal cross-battens
      s += `<path d="M518,540 L1012,490 L1002,1185 L508,1198 Z" fill="none" stroke="${INK}" stroke-width="2.6" opacity="0.55"/>`;
      s += `<path d="M494,655 L1032,602 L1030,660 L492,712 Z" fill="${M.wood}" stroke="${INK}" stroke-width="3"/>`;
      s += `<path d="M489,1065 L1024,1028 L1022,1085 L487,1124 Z" fill="${M.wood}" stroke="${INK}" stroke-width="3"/>`;
      // Four crisp 3D foreshortened table legs jutting out into the room toward viewer with square end-grain caps
      const legs3d = [
        { rx: 534, ry: 642, tx: 486, ty: 736, w: 36 },
        { rx: 958, ry: 598, tx: 918, ty: 692, w: 34 },
        { rx: 526, ry: 1082, tx: 478, ty: 1178, w: 36 },
        { rx: 948, ry: 1046, tx: 908, ty: 1142, w: 34 },
      ];
      for (const lg of legs3d) {
        // Shaft top & side faces
        s += `<path d="M${P(lg.rx, lg.ry)} L${P(lg.rx + lg.w, lg.ry - 3)} L${P(lg.tx + lg.w, lg.ty - 3)} L${P(lg.tx, lg.ty)} Z" fill="${M.wood}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`;
        s += `<path d="M${P(lg.rx + lg.w, lg.ry - 3)} L${P(lg.rx + lg.w + 12, lg.ry + 18)} L${P(lg.tx + lg.w + 12, lg.ty + 18)} L${P(lg.tx + lg.w, lg.ty - 3)} Z" fill="${M.woodT}" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>`;
        // Square foreshortened end-grain foot cap
        s += `<path d="M${P(lg.tx, lg.ty)} L${P(lg.tx + lg.w, lg.ty - 3)} L${P(lg.tx + lg.w + 12, lg.ty + 18)} L${P(lg.tx + 12, lg.ty + 21)} Z" fill="${M.woodHi}" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>`;
      }
    } else if (tableState === "ripped") {
      // Splintered & overturned sideways across lower-right floorboards (S19-S33!)
      s += `<path d="M685,1520 L1095,1435 L1095,1790 L760,1880 L660,1690 Z" fill="${M.woodT}" stroke="${INK}" stroke-width="3.6"/>`;
      s += `<path d="M700,1525 L790,1715 L750,1735 L665,1550 Z" fill="${M.wood}" stroke="${INK}" stroke-width="2.8"/>`;
      // Snapped leg & wood splinters
      s += `<path d="M845,1595 L985,1470 L1012,1505 L872,1628 Z" fill="${M.wood}" stroke="${INK}" stroke-width="3"/>`;
      s += `<path d="M620,1745 L710,1725 L698,1752 L630,1762 Z" fill="${M.woodHi}" stroke="${INK}" stroke-width="2.2"/>`;
    }
  } else if (view === "tableRecoil") {
    if (tableState === "normal") {
      // Hero heavy foreground timber table (matching key-I2-recoil.jpg!)
      // Stout left & far-right table legs
      s += `<path d="M356,1545 L418,1552 L426,1935 L368,1935 Z" fill="${M.woodT}" stroke="${INK}" stroke-width="3.4"/>`;
      s += `<path d="M385,1550 L414,1554 L422,1935 L395,1935 Z" fill="${M.wood}" opacity="0.45"/>`;
      // Apron rail under tabletop
      s += `<path d="M325,1495 L1095,1660 L1095,1745 L335,1562 Z" fill="${M.woodT}" stroke="${INK}" stroke-width="3.4"/>`;
      // Massive angled timber tabletop slab
      s += `<path d="M256,1432 L638,1322 L1095,1372 L1095,1638 L256,1486 Z" fill="${M.wood}" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/>`;
      // Plank seams across slab top
      s += `<path d="M372,1400 L1095,1468 M495,1362 L1095,1414 M305,1452 L1095,1554" stroke="${INK}" stroke-width="2.1" opacity="0.62"/>`;
      s += woodGrainLines(310, 1425, 1060, 1515, 0, 75, 4, seed + 17, M.woodT, 0.36);
      // Thick front bevel edge
      s += `<path d="M256,1432 L1095,1618 L1095,1672 L256,1496 Z" fill="${M.woodT}" stroke="${INK}" stroke-width="3.6"/>`;
      s += `<path d="M258,1436 L1095,1622" stroke="${M.woodHi}" stroke-width="3.2" opacity="0.72"/>`;
      // Warm hearth bounce light on right half of table
      s += `<path d="M640,1326 L1092,1374 L1092,1580 L760,1510 Z" fill="${E.hearthGlow}" opacity="0.14"/>`;
    } else if (tableState === "wedged") {
      // Tilted upright jammed against left casement window
      s += `<path d="M125,365 L515,430 L500,1365 L110,1335 Z" fill="${M.woodT}" stroke="${INK}" stroke-width="3.8"/>`;
      s += `<path d="M465,680 L675,1095 L635,1115 L425,700 Z" fill="${M.wood}" stroke="${INK}" stroke-width="3.4"/>`;
      s += `<path d="M455,1120 L690,1620 L645,1640 L415,1140 Z" fill="${M.wood}" stroke="${INK}" stroke-width="3.4"/>`;
    } else if (tableState === "ripped") {
      // Splintered sideways & tilted across lower right
      s += `<path d="M430,1560 L1095,1425 L1095,1930 L540,1930 Z" fill="${M.woodT}" stroke="${INK}" stroke-width="3.8"/>`;
      s += `<path d="M430,1560 L1095,1425 L1095,1475 L455,1610 Z" fill="${M.wood}" stroke="${INK}" stroke-width="3.2"/>`;
    }
  } else if (view === "interiorClimax") {
    if (tableState === "ripped") {
      // Overturned/splintered table pushed out of center floor to far lower-right corner (keeps center clear for Amma, Sól & Cat!)
      s += `<path d="M845,1665 L1095,1560 L1095,1935 L895,1935 L820,1785 Z" fill="${M.woodT}" stroke="${INK}" stroke-width="3.4"/>`;
      s += `<path d="M845,1665 L1095,1560 L1095,1602 L865,1706 Z" fill="${M.wood}" stroke="${INK}" stroke-width="3"/>`;
      s += `<path d="M920,1745 L1055,1655 L1075,1688 L940,1778 Z" fill="${M.wood}" stroke="${INK}" stroke-width="2.8"/>`;
    } else if (tableState === "normal") {
      s += `<path d="M695,1345 L1095,1385 L1095,1445 L695,1405 Z" fill="${M.wood}" stroke="${INK}" stroke-width="3.2"/>`;
      s += `<path d="M725,1405 L762,1405 L760,1685 L722,1685 Z" fill="${M.woodT}" stroke="${INK}" stroke-width="3"/>`;
    }
  } else if (view === "sillCrack") {
    // Top jammed heavy timber tabletop blocking upper 41% of frame (y: -20..785):
    s += `<path d="M-20,-20 L${W + 20},-20 L${W + 20},765 L-20,808 Z" fill="${M.woodT}" stroke="${INK}" stroke-width="4.2"/>`;
    // Heavy plank seams & cross-battens on underside of wedged table
    for (let i = 1; i <= 4; i++) {
      const px = i * 216;
      s += `<path d="M${px},-20 L${px - 18},795" stroke="${INK}" stroke-width="3.2" opacity="0.78"/>`;
      s += woodGrainLines(px - 180, 40, px - 190, 740, 140, 0, 2, seed + i * 23, M.floorT, 0.45);
    }
    // Cross-batten & pegged apron bar across the wedged tabletop
    s += `<path d="M-20,515 L${W + 20},478 L${W + 20},595 L-20,632 Z" fill="${M.wood}" stroke="${INK}" stroke-width="3.8"/>`;
    // Thick bevelled bottom edge of wedged tabletop forming the TOP lip of the sill crack!
    s += `<path d="M-20,762 L${W + 20},720 L${W + 20},775 L-20,816 Z" fill="${M.woodHi}" stroke="${INK}" stroke-width="4"/>`;
    // Two angled table legs jutting out into foreground darkness at left & right edges
    s += `<path d="M55,540 L145,532 L92,895 L12,895 Z" fill="${M.wood}" stroke="${INK}" stroke-width="3.6" opacity="0.92"/>`;
    s += `<path d="M935,470 L1028,462 L1068,855 L985,855 Z" fill="${M.wood}" stroke="${INK}" stroke-width="3.6" opacity="0.92"/>`;
    // Heavy frosted window sill & lower plank wall BELOW the sill crack (y: 1045..1920)
    s += `<rect x="-20" y="1045" width="${W + 40}" height="115" fill="${M.wood}" stroke="${INK}" stroke-width="4"/>`;
    s += `<rect x="-20" y="1045" width="${W + 40}" height="28" fill="${M.woodHi}" stroke="${INK}" stroke-width="2.6"/>`;
    // Frost rime & scattered shattered glass shards along the sill
    const snowLip = smoothPath(wob([
      [20, 1052], [240, 1036], [520, 1046], [840, 1034], [1060, 1052],
      [1040, 1072], [540, 1068], [40, 1072],
    ], seed + 91, 5, 55), true, 0.45);
    s += `<path d="${snowLip}" fill="${M.snow}" opacity="0.86"/>`;
    const shards = [[185, 1046, 46, -18, 8], [410, 1054, 38, -14, -12], [725, 1048, 52, -20, 15], [885, 1052, 34, -14, -8]];
    shards.forEach(([sx, sy, sw, sh, rot]) => {
      s += `<g transform="translate(${P(sx, sy)}) rotate(${q(rot)})">` +
        `<polygon points="0,0 ${q(sw)},${q(sh * 0.3)} ${q(sw * 0.45)},${q(sh)}" fill="${E.glassFrost}" opacity="0.84" stroke="${INK}" stroke-width="2"/></g>`;
    });
    // Lower plank interior wall under the sill
    s += drawPlankWall(-20, 1160, W + 40, H - 1140, { rows: 7, seed: seed + 120, col: M.wall, shade: M.wallT });
  }
  return s;
}

// ============================================================================
// SCATTERED FLOOR GLASS SHARDS (for shattered & demolished states)
// ============================================================================
function drawFloorShards(cx, cy, spreadX, spreadY, seed = 211) {
  let s = "";
  for (let i = 0; i < 12; i++) {
    const sx = cx + (hash(seed + i * 17) - 0.5) * spreadX;
    const sy = cy + (hash(seed * 3 + i * 23) - 0.5) * spreadY;
    const sz = 14 + hash(seed * 7 + i * 11) * 28;
    const rot = hash(seed + i * 31) * 360;
    s += `<g transform="translate(${P(sx, sy)}) rotate(${q(rot)})">` +
      `<polygon points="0,0 ${q(sz)},${q(sz * 0.25)} ${q(sz * 0.55)},${q(sz * 0.62)}" fill="${E.glassFrost}" opacity="0.72" stroke="${INK}" stroke-width="1.6"/>` +
      `</g>`;
  }
  return s;
}

// ============================================================================
// EXPORT 5: drawBadstofa(view, t, opts = {})
// Returns { back, mid, front, behindWindow, interiorWall, windowFrame, foregroundTable, anchors }
// (or flat SVG string when opts.flat === true)
// ============================================================================
export function drawBadstofa(view = "wideWindow", t = 0, opts = {}) {
  if (opts.threat != null) mood(opts.threat);
  const th = threat();
  const anchors = ANCHORS[view] ?? ANCHORS.wideWindow;
  const windowState = opts.windowState ?? (
    view === "tableRecoil" ? "shattered"
      : view === "interiorClimax" ? "demolished"
        : view === "sillCrack" ? "shattered"
          : "intact"
  );
  const tableState = opts.tableState ?? (
    view === "sillCrack" ? "wedged"
      : view === "interiorClimax" ? "ripped"
        : "normal"
  );
  const fire = clamp(opts.fire ?? (view === "sillCrack" ? 0.45 : 1.0), 0, 1.3);
  const flick = 0.92 + 0.08 * Math.sin(t * 9.4) + 0.05 * Math.cos(t * 15.1);
  const faces = opts.faces ?? [];
  const seed = opts.seed ?? 101;
  const blizzard = opts.blizzard ?? (windowState === "demolished" ? 1.15 : windowState === "ajar" || windowState === "shattered" ? 0.95 : 0.72);
  const dustT = opts.dustT ?? 0;
  const dustAmt = opts.dustAmt ?? (dustT > 0 ? 0.85 : 0);

  // Mood-coupled warm vs cold screen lighting balance (lush golden in relief, localized ember + vivid cobalt flood in breach)
  const warmScale = clamp(lerp(1.22, 0.54, clamp((th + 0.55) / 1.45, 0, 1)), 0.48, 1.26);
  const isBreached = windowState === "ajar" || windowState === "shattered" || windowState === "demolished";
  const coldAmt = isBreached
    ? (windowState === "demolished" ? 1.18 : 0.96)
    : th > 0.45
      ? clamp(0.32 + (th - 0.45) * 1.35, 0.32, 0.92)
      : 0.28;
  const leftWallCol = mix(M.iwall, M.wall, 0.36);
  const leftWallShade = mix(M.iwallT, M.wallT, 0.38);

  let behindWindow = "";
  let interiorWall = "";
  let windowFrame = "";
  let floorLights = "";
  let foregroundTable = "";
  let front = "";

  if (view === "wideWindow") {
    const wr = anchors.windowRect;
    behindWindow = drawWindowExterior(wr, t, {
      seed: seed + 1,
      blizzard,
      moonX: wr.x + wr.w * 0.64,
      moonY: wr.y + wr.h * 0.27,
      moonR: 118,
      aurora: opts.aurora,
    });

    // Interior walls WITH window cutout (so Cat outside placed after behindWindow shows strictly through window!)
    // Left plaster/panel wall behind clock & hearth (x: -20..470) — warm golden-ochre in relief, royal cobalt in breach!
    interiorWall += `<rect x="-20" y="210" width="490" height="1230" fill="${M.iwall}"/>`;
    interiorWall += drawPlankWall(-20, 210, 490, 1230, { rows: 12, seed: seed + 10, col: leftWallCol, shade: leftWallShade, strokeW: 1.8 });
    interiorWall += patches([-20, 220, 468, 1430], [M.iwall, M.wall, M.iwallT], seed + 11, 4, 0.22);
    // Right wall sections around the window cutout
    interiorWall += drawPlankWall(wr.x - 10, 190, W - wr.x + 30, wr.y - 185, { rows: 3, seed: seed + 12, col: M.wall, shade: M.wallT });
    interiorWall += drawPlankWall(wr.x - 10, wr.y + wr.h - 10, W - wr.x + 30, 1450 - (wr.y + wr.h), { rows: 4, seed: seed + 14, col: M.wall, shade: M.wallT });
    interiorWall += drawPlankWall(wr.x + wr.w - 4, wr.y - 10, W - (wr.x + wr.w) + 30, wr.h + 20, { rows: 8, seed: seed + 16, col: M.wall, shade: M.wallT });
    // Vertical structural corner timber post separating left hearth wall & window wall
    interiorWall += `<rect x="424" y="340" width="48" height="1105" fill="${M.rafter}" stroke="${INK}" stroke-width="3.2"/>`;
    interiorWall += `<path d="M432,345 L432,1440" stroke="${M.rafterHi}" stroke-width="2.6" opacity="0.48"/>`;
    // Floorboards (y: 1410..1920)
    interiorWall += drawFloorboards(1410, H + 20, 140, 920, { count: 14, seed: seed + 20 });
    // Stone hearth on left edge (ZERO yarn basket!)
    interiorWall += drawStoneHearth({ side: "left", t, fire, seed: seed + 30 });
    // Ceiling & rafters with DRIED HERBS ONLY
    interiorWall += drawHerbRafters({ mode: "wideLeft", t, seed: seed + 40, dustT, dustAmt });

    // Casement window frame (all 6 states supported!)
    windowFrame = drawCasementFrame(wr, { windowState, seed: seed + 50, crackProgress: opts.crackProgress });

    // Hand-cut nested screen lightBlobs + smooth Gaussian floor pools
    if (fire > 0.05) {
      floorLights += lightBlobs(255, 1595, [440 * warmScale, 285 * warmScale, 155 * warmScale], E.hearthPool, [0.16 * fire, 0.22 * fire, 0.26 * fire], seed + 71, 0.56);
      floorLights += floorPool({ x: 310, y: 1625, rx: 420 * warmScale, ry: 210 * warmScale, col: E.hearthGlow, a: 0.42, k: fire * flick });
      floorLights += floorPool({ x: 210, y: 1575, rx: 240 * warmScale, ry: 130 * warmScale, col: E.hearthCore, a: 0.28, k: fire * flick });
    }
    if (opts.lampGlow !== false && th < 0.78) {
      const la = clamp(lerp(1.0, 0.35, clamp((th + 0.2) / 1.0, 0, 1)), 0.3, 1.0);
      floorLights += lightBlobs(anchors.lampPos.x, anchors.lampPos.y + 115, [350 * warmScale, 220 * warmScale, 115 * warmScale], E.lampPool, [0.14 * la, 0.18 * la, 0.22 * la], seed + 72, 0.86);
    }
    if (isBreached || th > 0.45) {
      floorLights += lightBlobs(790, 1625, [445, 295, 160], E.coldPool, [0.15 * coldAmt, 0.20 * coldAmt, 0.24 * coldAmt], seed + 73, 0.54);
      floorLights += lightBlobs(765, 1345, [330, 210, 110], E.doorGlow, [0.09 * coldAmt, 0.12 * coldAmt, 0.15 * coldAmt], seed + 74, 0.34);
    }
    floorLights += floorPool({ x: 830, y: 1690, rx: 380, ry: 195, col: E.coldPool, a: 0.22 * coldAmt, k: windowState === "demolished" ? 1.15 : 0.85 });
    if (windowState === "shattered" || windowState === "demolished") {
      floorLights += drawFloorShards(725, 1520, 380, 180, seed + 66);
    }

    foregroundTable = drawTimberTable("wideWindow", tableState, seed + 70);

    // Front atmospheric Gaussian air glows (never veiling faces!) + blowing snow wisps if breached
    if (fire > 0.05) {
      front += air({ x: 85, y: 1345, r: 340 * warmScale, col: E.hearthGlow, a: 0.34 * fire * flick, faces });
    }
    if (isBreached) {
      front += drawSnowBlizzard({ x: wr.x - 110, y: wr.y + 40, w: wr.w + 130, h: wr.h + 160 }, t, { intensity: 0.45, dir: -1, seed: seed + 88 });
    }
  } else if (view === "tableRecoil") {
    const wr = anchors.windowRect;
    const skewY = 6.5;
    behindWindow = drawWindowExterior(wr, t, {
      seed: seed + 101,
      blizzard,
      skewY,
      moonX: wr.x + wr.w * 0.36,
      moonY: wr.y + wr.h * 0.22,
      moonR: 86,
      showMoon: opts.showMoon ?? false,
      aurora: opts.aurora,
    });

    // Timber log walls WITH skewed window opening hole (using evenodd mask so perspective window matches zero-gap!)
    const wallMaskId = uid("trm");
    const cx = wr.x + wr.w * 0.5, cy = wr.y + wr.h * 0.5;
    interiorWall += `<defs><mask id="${wallMaskId}"><rect x="-40" y="-40" width="${W + 80}" height="${H + 80}" fill="#fff"/>` +
      `<rect x="${q(wr.x + 12)}" y="${q(wr.y + 12)}" width="${q(wr.w - 24)}" height="${q(wr.h - 24)}" fill="#000" transform="translate(${P(cx, cy)}) skewY(${skewY}) translate(${P(-cx, -cy)})"/></mask></defs>`;
    interiorWall += `<g mask="url(#${wallMaskId})">`;
    interiorWall += drawPlankWall(-20, 175, 675, 1480, { rows: 15, seed: seed + 110, col: M.wall, shade: M.wallT });
    interiorWall += `</g>`;
    // Right timber back wall (behind Amma & hearth)
    interiorWall += drawPlankWall(645, 210, W - 615, 1400, { rows: 15, seed: seed + 116, col: leftWallCol, shade: leftWallShade, tiltR: -35 });
    interiorWall += patches([650, 240, W, 1420], [M.iwall, M.wall, M.iwallT], seed + 117, 3, 0.2);
    // Vertical corner post between window wall & hearth wall
    interiorWall += `<rect x="642" y="340" width="38" height="1140" fill="${M.rafter}" stroke="${INK}" stroke-width="3"/>`;
    interiorWall += `<path d="M648,345 L648,1475" stroke="${M.rafterHi}" stroke-width="2.4" opacity="0.48"/>`;
    // Floorboards visible bottom-left & under table
    interiorWall += drawFloorboards(1480, H + 20, 820, 950, { count: 12, seed: seed + 120 });
    // Stone hearth far right
    interiorWall += drawStoneHearth({ side: "right", t, fire, seed: seed + 130 });
    // Ceiling rafters + suspended crossbeam with 4 lush DRIED HERB BUNCHES (matching key-I2!)
    interiorWall += drawHerbRafters({ mode: "recoilTop", t, seed: seed + 140, dustT, dustAmt });

    windowFrame = drawCasementFrame(wr, { windowState, seed: seed + 150, skewY, crackProgress: opts.crackProgress });

    if (fire > 0.05) {
      floorLights += lightBlobs(915, 1470, [420 * warmScale, 270 * warmScale, 145 * warmScale], E.hearthPool, [0.18 * fire, 0.22 * fire, 0.26 * fire], seed + 171, 0.66);
      floorLights += floorPool({ x: 895, y: 1640, rx: 390 * warmScale, ry: 220 * warmScale, col: E.hearthGlow, a: 0.38, k: fire * flick });
    }
    if (opts.lampGlow !== false) {
      floorLights += lightBlobs(anchors.lampPos.x, anchors.lampPos.y + 130, [310 * warmScale, 195 * warmScale, 105 * warmScale], E.lampPool, [0.13, 0.17, 0.21], seed + 172, 0.88);
    }
    if (isBreached || th > 0.45) {
      floorLights += lightBlobs(245, 1060, [370, 240, 130], E.doorGlow, [0.15 * coldAmt, 0.20 * coldAmt, 0.24 * coldAmt], seed + 173, 1.22);
      floorLights += lightBlobs(255, 1690, [410, 265, 140], E.coldPool, [0.17 * coldAmt, 0.22 * coldAmt, 0.26 * coldAmt], seed + 174, 0.56);
    }
    floorLights += floorPool({ x: 245, y: 1730, rx: 320, ry: 170, col: E.coldPool, a: 0.22 * coldAmt, k: 0.9 });
    if (windowState === "shattered" || windowState === "demolished") {
      floorLights += drawFloorShards(190, 1730, 290, 220, seed + 166);
      // Broken timber board leaning on left floor (matching key-I2 bottom-left detail!)
      floorLights += `<path d="M24,1592 L95,1558 L142,1750 L72,1778 Z" fill="${M.woodT}" stroke="${INK}" stroke-width="3"/>`;
      floorLights += `<path d="M52,1582 L94,1758" stroke="${INK}" stroke-width="1.6" opacity="0.55"/>`;
    }

    foregroundTable = drawTimberTable("tableRecoil", tableState, seed + 170);

    if (fire > 0.05) {
      front += air({ x: 1020, y: 1185, r: 360 * warmScale, col: E.hearthGlow, a: 0.38 * fire * flick, faces });
    }
    if (isBreached) {
      front += drawSnowBlizzard({ x: wr.x - 20, y: wr.y + 40, w: wr.w + 180, h: wr.h + 120 }, t, { intensity: 0.42, dir: 1, seed: seed + 188 });
    }
  } else if (view === "interiorClimax") {
    const wr = anchors.windowRect;
    behindWindow = drawWindowExterior(wr, t, {
      seed: seed + 201,
      blizzard,
      moonX: wr.x + wr.w * 0.72,
      moonY: wr.y + wr.h * 0.22,
      moonR: 98,
      showMoon: opts.showMoon ?? false,
      aurora: opts.aurora,
    });

    // Low-angle dramatic baðstofa walls (matching key-I3-climax.jpg!)
    interiorWall += `<rect x="-20" y="210" width="350" height="1200" fill="${M.iwall}"/>`;
    interiorWall += drawPlankWall(-20, 210, 350, 1200, { rows: 12, seed: seed + 210, col: leftWallCol, shade: leftWallShade, strokeW: 1.8 });
    interiorWall += patches([-20, 220, 330, 1400], [M.iwall, M.wall, M.iwallT], seed + 211, 3, 0.22);
    // Right wall sections framing the demolished window
    interiorWall += drawPlankWall(315, 190, W - 295, wr.y - 185, { rows: 3, seed: seed + 212, col: M.wall, shade: M.wallT });
    interiorWall += drawPlankWall(315, wr.y - 10, wr.x - 310, wr.h + 25, { rows: 8, seed: seed + 213, col: M.wall, shade: M.wallT });
    interiorWall += drawPlankWall(315, wr.y + wr.h - 10, W - 295, 1420 - (wr.y + wr.h), { rows: 4, seed: seed + 214, col: M.wall, shade: M.wallT });
    // Tall corner timber post (x: 300..348)
    interiorWall += `<rect x="300" y="340" width="48" height="1065" fill="${M.rafter}" stroke="${INK}" stroke-width="3.2"/>`;
    interiorWall += `<path d="M308,345 L308,1400" stroke="${M.rafterHi}" stroke-width="2.5" opacity="0.48"/>`;
    // Wide open floorboards for Amma, Sól & towering Yule Cat (y: 1365..1920)
    interiorWall += drawFloorboards(1365, H + 20, 180, 860, { count: 15, seed: seed + 220 });
    // Left stone hearth & fire
    interiorWall += drawStoneHearth({ side: "left", t, fire, seed: seed + 230 });
    // Rafters with DRIED HERBS ONLY + hanging iron lamp chain hook (supports opts.lampChainY for S33 climax!)
    interiorWall += drawHerbRafters({ mode: "climaxTop", t, seed: seed + 240, dustT, dustAmt });
    if (opts.showLampChain !== false) {
      const chainY = opts.lampChainY ?? 342;
      interiorWall += `<path d="M535,145 L535,${q(chainY)}" stroke="${E.ironLatch}" stroke-width="5.5" stroke-linecap="round"/>`;
      interiorWall += `<circle cx="535" cy="${q(chainY + 6)}" r="8" fill="none" stroke="${E.ironLatch}" stroke-width="3.5"/>`;
    }

    windowFrame = drawCasementFrame(wr, { windowState, seed: seed + 250, crackProgress: opts.crackProgress });

    if (fire > 0.05) {
      floorLights += lightBlobs(240, 1580, [410 * warmScale, 255 * warmScale, 135 * warmScale], E.hearthPool, [0.16 * fire, 0.22 * fire, 0.26 * fire], seed + 271, 0.56);
      floorLights += floorPool({ x: 300, y: 1625, rx: 450 * warmScale, ry: 230 * warmScale, col: E.hearthGlow, a: 0.45, k: fire * flick });
      floorLights += floorPool({ x: 215, y: 1575, rx: 245 * warmScale, ry: 135 * warmScale, col: E.hearthCore, a: 0.28, k: fire * flick });
    }
    if (opts.lampGlow !== false) {
      floorLights += lightBlobs(anchors.lampPos.x, anchors.lampPos.y + 150, [330 * warmScale, 205 * warmScale, 108 * warmScale], E.lampPool, [0.14, 0.18, 0.22], seed + 272, 0.88);
    }
    if (isBreached || th > 0.45) {
      floorLights += lightBlobs(795, 1585, [485, 325, 180], E.coldPool, [0.16 * coldAmt, 0.22 * coldAmt, 0.26 * coldAmt], seed + 273, 0.52);
      floorLights += lightBlobs(765, 1315, [355, 225, 120], E.doorGlow, [0.09 * coldAmt, 0.12 * coldAmt, 0.15 * coldAmt], seed + 274, 0.34);
    }
    floorLights += floorPool({ x: 840, y: 1640, rx: 410, ry: 210, col: E.coldPool, a: 0.25 * coldAmt, k: 1.0 });
    if (windowState === "shattered" || windowState === "demolished") {
      floorLights += drawFloorShards(775, 1485, 420, 190, seed + 266);
    }

    foregroundTable = drawTimberTable("interiorClimax", tableState, seed + 270);

    if (fire > 0.05) {
      front += air({ x: 85, y: 1355, r: 345 * warmScale, col: E.hearthGlow, a: 0.34 * fire * flick, faces });
    }
    if (opts.lampGlow !== false) {
      front += air({ x: anchors.lampPos.x, y: anchors.lampPos.y + 40, r: 285, col: E.lampGlow, a: 0.28 * flick, faces });
    }
    if (windowState === "demolished" || windowState === "shattered") {
      front += drawSnowBlizzard({ x: wr.x - 160, y: wr.y + 20, w: wr.w + 180, h: wr.h + 260 }, t, { intensity: 0.52, dir: -1, seed: seed + 288 });
    }
  } else if (view === "hearthClose") {
    // Intimate warm golden hearth & stool close-up (ZERO yarn basket!)
    interiorWall += drawPlankWall(465, -20, W - 445, 1660, { rows: 14, seed: seed + 310, col: mix(M.iwall, M.wall, 0.45), shade: M.wallT });
    interiorWall += patches([475, 160, W, 1560], [M.iwall, M.wall, M.iwallT], seed + 312, 4, 0.24);
    // Warm amber firelight wash painted smoothly on right plank wall
    const wGrad = uid("hww");
    interiorWall += `<defs><linearGradient id="${wGrad}" x1="0" y1="0.5" x2="1" y2="0.5">` +
      `<stop offset="0%" stop-color="${E.hearthGlow}" stop-opacity="${q(0.32 * fire)}"/><stop offset="100%" stop-color="${E.hearthGlow}" stop-opacity="0"/>` +
      `</linearGradient></defs>`;
    interiorWall += `<rect x="465" y="320" width="615" height="1280" fill="url(#${wGrad})" style="mix-blend-mode:screen"/>`;
    // Floorboards
    interiorWall += drawFloorboards(1560, H + 20, 420, 1080, { count: 10, seed: seed + 320 });
    // Hero close-up stone hearth
    interiorWall += drawStoneHearth({ side: "close", t, fire, seed: seed + 330 });
    // Top rafter overhang edge
    interiorWall += `<path d="M465,-20 L${W + 20},-20 L${W + 20},140 L465,85 Z" fill="${M.rafter}" stroke="${INK}" stroke-width="3.6"/>`;
    interiorWall += `<path d="M465,78 L${W + 20},133" stroke="${M.rafterHi}" stroke-width="2.8" opacity="0.48"/>`;
    interiorWall += drawSingleHerbBunch(895, 145, 1.05, seed + 340, { dry: false, sway: Math.sin(t * 1.4) * 2 });
    interiorWall += drawSingleHerbBunch(1015, 168, 0.94, seed + 341, { dry: true, sway: Math.sin(t * 1.4 + 1) * 2 });

    if (fire > 0.05) {
      floorLights += lightBlobs(420, 1420, [520 * warmScale, 345 * warmScale, 190 * warmScale], E.hearthPool, [0.19 * fire, 0.24 * fire, 0.28 * fire], seed + 371, 0.78);
      floorLights += lightBlobs(585, 1730, [460 * warmScale, 295 * warmScale, 160 * warmScale], E.lampPool, [0.18 * fire, 0.22 * fire, 0.25 * fire], seed + 372, 0.52);
      floorLights += floorPool({ x: 560, y: 1740, rx: 520 * warmScale, ry: 260 * warmScale, col: E.hearthGlow, a: 0.48, k: fire * flick });
      floorLights += floorPool({ x: 430, y: 1690, rx: 320 * warmScale, ry: 170 * warmScale, col: E.hearthCore, a: 0.32, k: fire * flick });
      front += air({ x: 185, y: 1320, r: 440 * warmScale, col: E.hearthGlow, a: 0.42 * fire * flick, faces });
    }
    if (th > 0.45) {
      floorLights += lightBlobs(1060, 760, [280, 175, 90], E.coldPool, [0.12 * coldAmt, 0.16 * coldAmt, 0.20 * coldAmt], seed + 373, 1.35);
    }
  } else if (view === "sillCrack") {
    // Tight dramatic framing on wedged timber table top & narrow frosted sill crack (S15-S16)
    const wr = anchors.windowRect;
    behindWindow = drawWindowExterior(wr, t, {
      seed: seed + 401,
      blizzard: 1.05,
      moonX: 785,
      moonY: 865,
      moonR: 72,
      showMoon: opts.showMoon ?? false,
      aurora: opts.aurora,
    });
    // Side window jambs flanking the crack
    interiorWall += `<rect x="-20" y="-20" width="102" height="1180" fill="${M.wood}" stroke="${INK}" stroke-width="4"/>`;
    interiorWall += `<rect x="${W - 82}" y="-20" width="102" height="1180" fill="${M.wood}" stroke="${INK}" stroke-width="4"/>`;
    // Jagged frosted glass shards clinging to sides of the sill crack + narrow central mullion stub visible in gap
    windowFrame = `<rect x="526" y="745" width="28" height="310" fill="${M.wood}" stroke="${INK}" stroke-width="3.2"/>` +
      drawFrostPane(82, 755, 444, 295, seed + 450, { mode: "shattered" }) +
      drawFrostPane(554, 755, W - 636, 295, seed + 463, { mode: "shattered" });

    // Wedged heavy timber table (in MID layer so Cat eyes/snout can sit BEHIND wedged table & PEEK THROUGH the sill crack!)
    foregroundTable = drawTimberTable("sillCrack", "wedged", seed + 470);

    // Vivid icy cobalt lightBlobs pouring through narrow sill crack + faint warm ember bounce below left
    floorLights += lightBlobs(540, 920, [520, 340, 185], E.coldPool, [0.20 * coldAmt, 0.24 * coldAmt, 0.28 * coldAmt], seed + 471, 0.42);
    floorLights += lightBlobs(540, 1260, [420, 260, 135], E.doorGlow, [0.12 * coldAmt, 0.16 * coldAmt, 0.19 * coldAmt], seed + 472, 0.56);
    if (fire > 0.05) {
      floorLights += lightBlobs(115, 1680, [320 * warmScale, 195 * warmScale, 100 * warmScale], E.hearthPool, [0.12 * fire, 0.16 * fire, 0.19 * fire], seed + 473, 0.78);
    }

    // Swirling icy cold mist & snow pouring right through the narrow horizontal crack!
    front += air({ x: 540, y: 920, r: 430, col: E.coldPool, a: 0.28, faces });
    front += drawSnowBlizzard({ x: 40, y: 760, w: W - 80, h: 360 }, t, { intensity: 1.05, dir: -1, seed: seed + 488 });
    // Swirling frosty breath/draft ribbons creeping over the sill
    for (let i = 0; i < 4; i++) {
      const my = 965 + i * 32;
      const mx = 110 + ((t * 140 + i * 240) % 720);
      front += `<path d="M${P(mx - 120, my)} Q${P(mx, my - 26)} ${P(mx + 140, my + 12)}" fill="none" stroke="${E.catMist}" stroke-width="${q(14 + i * 4)}" stroke-linecap="round" opacity="0.18"/>`;
    }
  } else if (view === "raftersOverhead") {
    // Looking up at herb-hung rafters & swaying lamp hook + sifting dust from rooftop paws (S06-S08)
    interiorWall += drawHerbRafters({ mode: "overhead", t, seed: seed + 540, dustT: dustT || t * 0.65, dustAmt: opts.dustAmt ?? 0.9 });
    if (opts.lampGlow !== false) {
      floorLights += lightBlobs(anchors.lampPos.x, anchors.lampPos.y + 45, [440 * warmScale, 280 * warmScale, 145 * warmScale], E.lampPool, [0.16, 0.20, 0.24], seed + 571, 0.92);
      front += air({ x: anchors.lampPos.x, y: anchors.lampPos.y + 45, r: 420, col: E.lampGlow, a: 0.34 * flick, faces });
    }
    floorLights += lightBlobs(260, 210, [340, 215, 110], E.coldPool, [0.12 * coldAmt, 0.16 * coldAmt, 0.18 * coldAmt], seed + 572, 0.78);
    front += air({ x: 260, y: 210, r: 340, col: E.coldPool, a: 0.16, faces });
  } else if (view === "floorStalk") {
    // Low dramatic floorboard perspective (S24-S25 silent claw stalk & S20/S22 creeping cut yarn tail)
    const wr = anchors.windowRect;
    behindWindow = drawWindowExterior(wr, t, {
      seed: seed + 601,
      blizzard: 0.95,
      moonX: wr.x + wr.w * 0.62,
      moonY: wr.y + wr.h * 0.3,
      moonR: 78,
      aurora: opts.aurora,
    });
    // Distant back wall (upper 46% of frame)
    interiorWall += `<rect x="-20" y="-20" width="585" height="920" fill="${M.iwall}"/>`;
    interiorWall += drawPlankWall(-20, -20, 585, 920, { rows: 10, seed: seed + 610, col: leftWallCol, shade: leftWallShade, strokeW: 1.8 });
    interiorWall += patches([-20, 0, 560, 900], [M.iwall, M.wall, M.iwallT], seed + 611, 3, 0.2);
    interiorWall += drawPlankWall(550, -20, W - 530, wr.y + 25, { rows: 3, seed: seed + 612, col: M.wall, shade: M.wallT });
    interiorWall += drawPlankWall(550, wr.y + wr.h - 10, W - 530, 920 - (wr.y + wr.h), { rows: 3, seed: seed + 614, col: M.wall, shade: M.wallT });
    interiorWall += drawPlankWall(wr.x + wr.w - 4, wr.y - 10, W - (wr.x + wr.w) + 30, wr.h + 20, { rows: 6, seed: seed + 616, col: M.wall, shade: M.wallT });
    // Distant hearth fire glow on far left
    interiorWall += `<path d="M-20,560 L155,580 L165,910 L-20,945 Z" fill="${M.stoneT}" stroke="${INK}" stroke-width="3"/>`;
    interiorWall += `<path d="M-20,660 Q90,665 105,745 L108,895 L-20,920 Z" fill="#181214" stroke="${INK}" stroke-width="3"/>`;
    if (fire > 0.05) {
      interiorWall += `<path d="M-10,885 Q35,765 60,740 Q95,820 82,890 Z" fill="${E.hearthGlow}" opacity="${q(0.9 * fire)}"/>`;
      interiorWall += `<path d="M0,890 Q35,815 50,790 Q72,845 64,892 Z" fill="${E.hearthCore}" opacity="${q(0.92 * fire)}"/>`;
    }
    // Huge cinematic low-angle floorboards (y: 880..1920)
    interiorWall += drawFloorboards(880, H + 20, 485, 635, { count: 12, seed: seed + 620, xMin: -540, xMax: W + 540 });
    windowFrame = drawCasementFrame(wr, { windowState: opts.windowState ?? "demolished", seed: seed + 650, frameW: 20, mulW: 14 });

    // Dramatic warm-left / cold-right nested lightBlobs, floor pools & scattered glass shards
    if (fire > 0.05) {
      floorLights += lightBlobs(195, 1280, [410 * warmScale, 255 * warmScale, 135 * warmScale], E.hearthPool, [0.16 * fire, 0.21 * fire, 0.25 * fire], seed + 671, 0.58);
      floorLights += floorPool({ x: 205, y: 1290, rx: 430 * warmScale, ry: 250 * warmScale, col: E.hearthGlow, a: 0.36, k: fire * flick });
    }
    floorLights += lightBlobs(785, 1380, [490, 325, 175], E.coldPool, [0.18 * coldAmt, 0.24 * coldAmt, 0.28 * coldAmt], seed + 672, 0.56);
    floorLights += floorPool({ x: 760, y: 1380, rx: 460, ry: 265, col: E.coldPool, a: 0.28 * coldAmt, k: 1.0 });
    floorLights += drawFloorShards(670, 1280, 560, 320, seed + 666);

    front += air({ x: 80, y: 810, r: 300 * warmScale, col: E.hearthGlow, a: 0.28 * fire * flick, faces });
    front += air({ x: 868, y: 365, r: 220, col: E.moonHalo, a: 0.16, faces });
    front += drawSnowBlizzard({ x: 460, y: 200, w: 620, h: 900 }, t, { intensity: 0.45, dir: -1, seed: seed + 688 });
  } else if (view === "darkClose") {
    // Rich painted mood-driven timber interior backdrop for extreme close-ups (~22-32% luminance, NEVER dead black!)
    interiorWall += drawPlankWall(-20, -20, W + 40, H + 40, {
      rows: 13,
      seed: seed + 710,
      col: mix(M.wall, M.iwall, 0.22),
      shade: M.wallT,
      strokeW: 1.6,
    });
    interiorWall += patches([-20, -20, W + 40, H + 40], [M.iwall, M.wall, M.wallT], seed + 715, 5, 0.24);
    // Warm-left / cold-right nested lightBlobs behind foreground close-up subjects (broad atmospheric pools)
    if (fire > 0.05) {
      floorLights += lightBlobs(110, 1380, [660 * warmScale, 445 * warmScale, 255 * warmScale], E.hearthPool, [0.10 * fire, 0.13 * fire, 0.16 * fire], seed + 771, 0.92);
      front += air({ x: 90, y: 1220, r: 660 * warmScale, col: E.hearthGlow, a: 0.42 * fire * flick, faces });
      front += air({ x: 140, y: 1480, r: 440 * warmScale, col: E.hearthCore, a: 0.16 * fire * flick, faces });
    }
    floorLights += lightBlobs(960, 560, [640, 435, 245], E.coldPool, [0.09 * coldAmt, 0.12 * coldAmt, 0.15 * coldAmt], seed + 772, 1.05);
    front += air({ x: 960, y: 540, r: 640, col: E.coldPool, a: 0.28 * coldAmt, faces });
    // Subtle floating embers / frost motes
    for (let i = 0; i < 16; i++) {
      const mx = hash(seed * 17 + i * 29) * W;
      const my = (((hash(seed * 23 + i * 13) - t * 0.08 * (i % 2 ? 1 : -1)) % 1) + 1) % 1 * H;
      const col = mx < W * 0.48 ? E.hearthCore : E.glassFrost;
      front += `<circle cx="${q(mx)}" cy="${q(my)}" r="${q(1.6 + hash(i * 11) * 2.4)}" fill="${col}" opacity="0.42"/>`;
    }
  } else if (view === "exteriorRoof") {
    // Full 1080x1920 Icelandic winter night exterior: snow-blanketed turf cottage under moon, aurora & blizzard (S01, S06, S08a!)
    const wr = anchors.windowRect;
    const moonX = opts.moonX ?? anchors.moonPos.x;
    const moonY = opts.moonY ?? anchors.moonPos.y;
    const moonR = opts.moonR ?? 138;
    const extBliz = opts.blizzard ?? 0.95;

    // 1) behindWindow: polar night sky, stars, big luminous moon, aurora curtain, distant volcanic peaks, AND warm glowing interior inside windowRect!
    const skyId = uid("exsky");
    behindWindow += `<defs><linearGradient id="${skyId}" x1="0" y1="0" x2="0" y2="1">` +
      `<stop offset="0%" stop-color="${M.skyTop}"/><stop offset="48%" stop-color="${M.skyMid}"/><stop offset="100%" stop-color="${M.skyLow}"/>` +
      `</linearGradient></defs>`;
    behindWindow += `<rect x="-20" y="-20" width="${W + 40}" height="${H + 40}" fill="url(#${skyId})"/>`;

    // Polar night cloud strata
    for (let i = 0; i < 5; i++) {
      const ccy = 120 + i * 155;
      const ccx = 120 + 840 * hash(seed * 19 + i * 23);
      const cw = 360 + 380 * hash(seed * 7 + i * 17);
      const ch = 28 + 30 * hash(seed + i * 13);
      const pts = [
        [ccx - cw * 0.5, ccy], [ccx - cw * 0.22, ccy - ch * 0.55], [ccx + cw * 0.24, ccy - ch * 0.36],
        [ccx + cw * 0.5, ccy + ch * 0.1], [ccx + cw * 0.18, ccy + ch * 0.52], [ccx - cw * 0.28, ccy + ch * 0.44],
      ];
      behindWindow += `<path d="${smoothPath(pts, true, 0.5)}" fill="${mix(M.skyMid, M.skyLow, 0.42)}" opacity="0.34"/>`;
    }

    // Crisp Arctic stars across upper sky
    for (let i = 0; i < 48; i++) {
      const sx = hash(seed * 13 + i * 5.7) * W;
      const sy = hash(seed * 23 + i * 9.3) * 1020;
      const sr = 1.0 + hash(seed + i * 3.1) * 2.0;
      const tw = 0.35 + 0.55 * hash(seed * 7 + i * 11.3) * (0.85 + 0.15 * Math.sin(t * 2.2 + i));
      behindWindow += `<circle cx="${q(sx)}" cy="${q(sy)}" r="${q(sr)}" fill="${E.moonDisc}" opacity="${q(tw)}"/>`;
    }

    // Emerald-teal Icelandic aurora borealis curtain waving across upper-right sky (clear of moon disc!)
    if (opts.aurora !== false) {
      behindWindow += drawAuroraRibbon(345, 75, 785, 520, t, {
        seed: seed + 809,
        opacity: opts.auroraOpacity ?? 0.24,
        rays: 11,
      });
    }

    // Big luminous cream winter moon + smooth Gaussian air halo
    if (moonR > 0 && opts.showMoon !== false) {
      behindWindow += air({ x: moonX, y: moonY, r: moonR * 3.1, col: E.moonHalo, a: 0.46 });
      behindWindow += `<circle cx="${q(moonX)}" cy="${q(moonY)}" r="${q(moonR)}" fill="${E.moonDisc}"/>`;
      behindWindow += `<circle cx="${q(moonX - moonR * 0.25)}" cy="${q(moonY - moonR * 0.14)}" r="${q(moonR * 0.23)}" fill="#ddd4ad" opacity="0.46"/>`;
      behindWindow += `<circle cx="${q(moonX + moonR * 0.24)}" cy="${q(moonY + moonR * 0.22)}" r="${q(moonR * 0.15)}" fill="#ddd4ad" opacity="0.38"/>`;
      behindWindow += `<circle cx="${q(moonX + moonR * 0.08)}" cy="${q(moonY - moonR * 0.33)}" r="${q(moonR * 0.11)}" fill="#ddd4ad" opacity="0.34"/>`;
    }

    // Distant snow-draped Icelandic volcanic mountains across the winter horizon
    const mtnBack = `M-20,1680 L-20,1045 L115,910 L245,980 L415,825 L570,935 L745,795 L920,920 L1100,855 L1100,1680 Z`;
    behindWindow += `<path d="${mtnBack}" fill="${M.turfRoof}" stroke="${INK}" stroke-width="2.4"/>`;
    // Moonlit snowy upper ridges on the distant volcanic peaks
    const ridgePatches = [
      `M115,910 L185,955 L140,975 L92,948 Z`,
      `M415,825 L515,905 L445,922 L380,882 Z`,
      `M745,795 L855,880 L780,898 L705,855 Z`,
      `M1100,855 L1035,895 L1100,928 Z`,
    ];
    ridgePatches.forEach((d) => {
      behindWindow += `<path d="${d}" fill="${M.snowS}" opacity="0.72"/>`;
    });
    // Mid-ground snow moorland sweep behind cottage
    behindWindow += `<path d="M-20,1700 L-20,1360 Q280,1275 560,1335 Q840,1385 1100,1315 L1100,1700 Z" fill="${M.snowS}" stroke="${INK}" stroke-width="2.2"/>`;

    // Warm glowing golden cottage interior strictly inside windowRect (x:350, y:1210, w:380, h:310)
    // Slices can insert tiny indoor silhouettes right after behindWindow so they read backlit inside the glowing panes!
    const winGid = uid("exwg");
    const winCid = uid("exwc");
    behindWindow += `<defs><radialGradient id="${winGid}" cx="44%" cy="56%" r="68%">` +
      `<stop offset="0%" stop-color="#fff0ae"/><stop offset="46%" stop-color="#ffcf74"/><stop offset="86%" stop-color="#e89238"/><stop offset="100%" stop-color="#b85d1c"/>` +
      `</radialGradient></defs>`;
    behindWindow += `<clipPath id="${winCid}"><rect x="${q(wr.x - 4)}" y="${q(wr.y - 4)}" width="${q(wr.w + 8)}" height="${q(wr.h + 8)}"/></clipPath>`;
    behindWindow += `<g clip-path="url(#${winCid})">`;
    behindWindow += `<rect x="${q(wr.x - 4)}" y="${q(wr.y - 4)}" width="${q(wr.w + 8)}" height="${q(wr.h + 8)}" fill="url(#${winGid})"/>`;
    // Subtle cozy interior rafters & warm hearth bloom inside the window
    behindWindow += `<path d="M${P(wr.x, wr.y + 42)} L${P(wr.x + wr.w, wr.y + 28)}" stroke="#8d4618" stroke-width="9" opacity="0.38"/>`;
    behindWindow += `<path d="M${P(wr.x + 70, wr.y)} L${P(wr.x + 115, wr.y + 52)} M${P(wr.x + 250, wr.y)} L${P(wr.x + 295, wr.y + 45)}" stroke="#7a3b14" stroke-width="7" opacity="0.34"/>`;
    behindWindow += `<ellipse cx="${q(wr.x + wr.w * 0.28)}" cy="${q(wr.y + wr.h * 0.72)}" rx="120" ry="75" fill="#fff3be" opacity="${q(0.55 * fire * flick)}"/>`;
    behindWindow += `</g>`;

    // 2) interiorWall: stone chimney + snow-blanketed Icelandic turf-and-timber cottage (with cutout for windowRect) + blue-lit snowdrifts!
    // Stone chimney on left (x: 145..235, y: 780..1040) + subtle warm smoke wisp
    const chX = 145, chW = 90, chTop = 780;
    // Drifting chimney smoke wisp rising into polar sky
    const smDrift = Math.sin(t * 1.15) * 16;
    interiorWall += `<path d="M${P(190, 782)} C${P(196 + smDrift, 710)} ${P(235 - smDrift * 0.6, 650)} ${P(275 + smDrift, 575)} C${P(305 + smDrift * 0.8, 515)} ${P(345, 470)} ${P(395 + smDrift, 415)}" fill="none" stroke="${M.snow}" stroke-width="26" stroke-linecap="round" opacity="0.14"/>`;
    interiorWall += `<path d="M${P(188, 780)} C${P(194 + smDrift * 0.7, 725)} ${P(222 - smDrift * 0.4, 670)} ${P(254 + smDrift * 0.8, 610)}" fill="none" stroke="${E.catMist}" stroke-width="14" stroke-linecap="round" opacity="0.22"/>`;
    // Chimney masonry body
    interiorWall += `<rect x="${chX}" y="${chTop}" width="${chW}" height="260" fill="${M.stoneT}" stroke="${INK}" stroke-width="3.2"/>`;
    for (let r = 0; r < 6; r++) {
      const sy0 = chTop + 14 + r * 38;
      const split = chX + chW * (r % 2 ? 0.56 : 0.42);
      const st1 = smoothPath(wob([[chX + 3, sy0], [split, sy0], [split, sy0 + 34], [chX + 3, sy0 + 34]], seed + 810 + r * 7, 2, 18), true, 0.3);
      const st2 = smoothPath(wob([[split + 2, sy0], [chX + chW - 3, sy0], [chX + chW - 3, sy0 + 34], [split + 2, sy0 + 34]], seed + 820 + r * 7, 2, 18), true, 0.3);
      interiorWall += `<path d="${st1}" fill="${mix(M.stone, M.stoneT, 0.25 + 0.4 * hash(seed + r * 11))}" stroke="${INK}" stroke-width="2.1"/>`;
      interiorWall += `<path d="${st2}" fill="${mix(M.stone, M.stoneT, 0.3 + 0.4 * hash(seed + r * 17))}" stroke="${INK}" stroke-width="2.1"/>`;
    }
    // Snow cap perched on chimney rim
    interiorWall += `<rect x="${chX - 8}" y="${chTop - 4}" width="${chW + 16}" height="22" rx="4" fill="${M.stone}" stroke="${INK}" stroke-width="2.8"/>`;
    interiorWall += `<path d="${smoothPath(wob([[chX - 10, chTop - 2], [chX + chW * 0.35, chTop - 16], [chX + chW * 0.72, chTop - 12], [chX + chW + 10, chTop - 1], [chX + chW + 4, chTop + 8], [chX - 4, chTop + 8]], seed + 825, 3, 24), true, 0.45)}" fill="${M.snow}" stroke="${INK}" stroke-width="2"/>`;

    // Turf-and-stone angled side buttresses flanking the timber cottage (x: 75..128 and 952..1005)
    interiorWall += `<path d="M75,1688 L112,1165 L140,1165 L140,1688 Z" fill="${M.turfRoof}" stroke="${INK}" stroke-width="3.2"/>`;
    interiorWall += `<path d="M940,1165 L968,1165 L1005,1688 L940,1688 Z" fill="${M.turfRoof}" stroke="${INK}" stroke-width="3.2"/>`;

    // Dark timber front cottage wall (x: 118..962, y: 1160..1690) cleanly framing cutout hole for windowRect (350..730, 1210..1520)
    const cotCol = M.cottageWall;
    const cotShade = mix(M.cottageWall, INK, 0.46);
    interiorWall += drawPlankWall(118, 1158, 236, 534, { rows: 9, seed: seed + 830, col: cotCol, shade: cotShade });
    interiorWall += drawPlankWall(726, 1158, 236, 534, { rows: 9, seed: seed + 832, col: cotCol, shade: cotShade });
    interiorWall += drawPlankWall(348, 1158, 384, 56, { rows: 2, seed: seed + 834, col: cotCol, shade: cotShade });
    interiorWall += drawPlankWall(348, 1516, 384, 176, { rows: 4, seed: seed + 836, col: cotCol, shade: cotShade });
    // Heavy vertical corner timber posts
    interiorWall += `<rect x="112" y="1162" width="34" height="528" fill="${M.woodT}" stroke="${INK}" stroke-width="3.2"/>`;
    interiorWall += `<rect x="934" y="1162" width="34" height="528" fill="${M.woodT}" stroke="${INK}" stroke-width="3.2"/>`;
    // Subtle warm golden light bounce on timber planks right beside window
    interiorWall += `<path d="M312,1208 L352,1208 L352,1524 L312,1540 Z" fill="${E.lampPool}" opacity="${q(0.22 * fire)}" style="mix-blend-mode:screen"/>`;
    interiorWall += `<path d="M728,1208 L768,1208 L768,1540 L728,1524 Z" fill="${E.lampPool}" opacity="${q(0.22 * fire)}" style="mix-blend-mode:screen"/>`;

    // Broad pitched Icelandic turf-and-timber roof (y ~ 955..1175) designed so colossal Yule Cat stands naturally at y ~ 1035..1155!
    const roofBase = `M66,1176 L236,964 L844,964 L1014,1176 Z`;
    interiorWall += `<path d="${roofBase}" fill="${M.turfRoof}" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/>`;
    // Weathered timber shingle courses peeking under snowdrifts (matching yule-cat-sheet.jpg texture!)
    for (let i = 0; i < 11; i++) {
      const u = i / 10;
      const rxTop = lerp(248, 832, u);
      const rxBot = lerp(96, 984, u);
      interiorWall += `<path d="M${P(rxTop, 972)} L${P(rxBot, 1166)}" stroke="${INK}" stroke-width="2.4" opacity="0.58"/>`;
      if (i % 2 === 0 && i < 10) {
        const shFill = mix(M.woodT, M.turfRoof, 0.45);
        interiorWall += `<path d="${quadD([rxTop + 6, 1020], [lerp(248, 832, (i + 1) / 10) - 4, 1020], [lerp(96, 984, (i + 1) / 10) - 4, 1120], [rxBot + 6, 1120])}" fill="${shFill}" opacity="0.45"/>`;
      }
    }
    // Deep blue snowdrift shadow blanket across roof slope
    const roofSnowShadow = smoothPath(wob([
      [68, 1168], [150, 1068], [242, 962], [540, 956], [838, 962], [932, 1066], [1012, 1168],
      [965, 1178], [760, 1164], [540, 1176], [315, 1164], [115, 1178],
    ], seed + 840, 5, 65), true, 0.42);
    interiorWall += `<path d="${roofSnowShadow}" fill="${M.snowS}" stroke="${INK}" stroke-width="3.2" opacity="0.95"/>`;
    // Bright pillowy sunlit/moonlit snow crest across upper ridge & walkable roof slope (y: 955..1075)
    const roofSnowCrest = smoothPath(wob([
      [148, 1066], [242, 958], [415, 952], [655, 954], [838, 960], [924, 1052],
      [810, 1066], [625, 1044], [435, 1062], [255, 1046],
    ], seed + 842, 5, 58), true, 0.45);
    interiorWall += `<path d="${roofSnowCrest}" fill="${M.snow}" stroke="${INK}" stroke-width="2.4"/>`;
    // Overhanging thick pillowy snow eaves directly above the eaves line (y: 1138..1176)
    const eavesSnow = smoothPath(wob([
      [62, 1164], [220, 1142], [440, 1152], [645, 1140], [860, 1150], [1018, 1164],
      [1008, 1180], [830, 1174], [540, 1182], [250, 1174], [74, 1180],
    ], seed + 844, 4, 62), true, 0.45);
    interiorWall += `<path d="${eavesSnow}" fill="${M.snow}" stroke="${INK}" stroke-width="2.8"/>`;
    // Dark timber eaves shadow lip directly under the snow overhang
    interiorWall += `<path d="M88,1176 L992,1176" stroke="${INK}" stroke-width="6" opacity="0.72"/>`;

    // Deep blue-lit snowdrifts across the ground (y: 1640..1920, floorY: 1700)
    const bankBack = `M-20,1940 L-20,1648 Q220,1625 460,1662 Q760,1695 1100,1640 L1100,1940 Z`;
    interiorWall += `<path d="${bankBack}" fill="${M.snowS}" stroke="${INK}" stroke-width="2.8"/>`;
    const bankMid = `M-20,1940 L-20,1695 Q280,1668 540,1698 Q820,1725 1100,1682 L1100,1940 Z`;
    interiorWall += `<path d="${bankMid}" fill="${M.snow}" stroke="${INK}" stroke-width="2.6"/>`;
    // Sculpted wind-carved foreground snowdrift shadows
    interiorWall += `<path d="M-20,1785 Q260,1745 530,1805 Q810,1858 1100,1795 L1100,1940 L-20,1940 Z" fill="${M.snowS}" opacity="0.58"/>`;
    interiorWall += `<path d="M-20,1845 Q340,1815 660,1865 Q900,1895 1100,1850" fill="none" stroke="${M.snow}" stroke-width="6" opacity="0.65"/>`;

    // 3) windowFrame: exterior oak casement frame over windowRect + sharp translucent icicles along snowy eaves (y ~ 1165)!
    windowFrame = drawCasementFrame(wr, { windowState, seed: seed + 850, crackProgress: opts.crackProgress, frameW: 20, mulW: 13 });
    // Row of sharp translucent icicles hanging from snowy eaves directly over cottage front & window
    for (let i = 0; i < 24; i++) {
      const ix = 96 + i * 38.5 + (hash(seed + 860 + i * 7) - 0.5) * 14;
      const overWindow = ix > wr.x - 28 && ix < wr.x + wr.w + 28;
      const iw = (overWindow ? 10 : 8) + hash(seed + 862 + i * 11) * 7;
      const ih = (overWindow ? 32 : 22) + hash(seed + 864 + i * 13) * (overWindow ? 34 : 26);
      const iy = 1172 + (hash(seed + 866 + i * 5) - 0.5) * 5;
      const tipX = ix + (hash(seed + 868 + i * 9) - 0.5) * 4;
      const icD = `M${P(ix - iw * 0.5, iy)} L${P(ix + iw * 0.5, iy)} L${P(tipX, iy + ih)} Z`;
      windowFrame += `<path d="${icD}" fill="${E.glassFrost}" opacity="0.86" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>`;
      windowFrame += `<path d="M${P(ix - iw * 0.18, iy + 2)} L${P(tipX, iy + ih * 0.85)}" stroke="#ffffff" stroke-width="1.3" opacity="0.68"/>`;
    }

    // 4) floorLights: vivid warm golden trapezoid light spill + nested lightBlobs across blue snowdrifts!
    if (fire > 0.05) {
      const trapId = uid("extrp");
      floorLights += `<defs><linearGradient id="${trapId}" x1="0.5" y1="0" x2="0.5" y2="1">` +
        `<stop offset="0%" stop-color="#ffd278" stop-opacity="${q(0.58 * fire * flick)}"/>` +
        `<stop offset="52%" stop-color="${E.lampPool}" stop-opacity="${q(0.28 * fire * flick)}"/>` +
        `<stop offset="100%" stop-color="${E.lampPool}" stop-opacity="0"/>` +
        `</linearGradient></defs>`;
      floorLights += `<path d="M${P(wr.x + 8, wr.y + wr.h)} L${P(wr.x + wr.w - 8, wr.y + wr.h)} L915,1870 L165,1870 Z" fill="url(#${trapId})" style="mix-blend-mode:screen"/>`;
      floorLights += lightBlobs(540, 1690, [340, 225, 125], E.lampPool, [0.22 * fire, 0.26 * fire, 0.30 * fire], seed + 871, 0.44);
      floorLights += lightBlobs(540, 1595, [225, 145, 78], "#ffd278", [0.18 * fire, 0.22 * fire, 0.26 * fire], seed + 872, 0.48);
    }
    // Crisp moonlight sheen along moon-facing snow roof ridge
    floorLights += lightBlobs(310, 1025, [295, 185, 98], E.coldPool, [0.12, 0.15, 0.18], seed + 873, 0.48);

    // 5) front: warm window air glow + dynamic diagonal snow blizzard!
    if (fire > 0.05) {
      front += air({ x: 540, y: 1365, r: 340, col: E.lampGlow, a: 0.28 * fire * flick, faces });
    }
    if (extBliz > 0) {
      front += drawSnowBlizzard({ x: 0, y: 0, w: W, h: H }, t, { intensity: extBliz, dir: opts.windDir ?? -1, seed: seed + 888 });
    }
  } else if (view === "windowFaceSplit") {
    // Tight graphic medium-close interior casement window framing (S02 face-to-face hook & S03 gift hands vs shadow behind glass!)
    const wr = anchors.windowRect;
    behindWindow = drawWindowExterior(wr, t, {
      seed: seed + 901,
      blizzard,
      moonX: wr.x + wr.w * 0.28,
      moonY: wr.y + wr.h * 0.20,
      moonR: 112,
      aurora: opts.aurora,
    });

    // Interior plank wall cleanly framing windowRect (x:36..781, y:170..1435), leaving windowRect 100% open!
    // Top lintel wall (y: -20..176)
    interiorWall += drawPlankWall(-20, -20, W + 40, 196, { rows: 3, seed: seed + 910, col: M.wall, shade: M.wallT });
    interiorWall += `<rect x="-20" y="142" width="${W + 40}" height="34" fill="${M.rafter}" stroke="${INK}" stroke-width="3.2"/>`;
    interiorWall += `<path d="M-20,148 L${W + 20},148" stroke="${M.rafterHi}" stroke-width="2.6" opacity="0.52"/>`;
    // Left jamb margin (x: -20..40)
    interiorWall += drawPlankWall(-20, 170, 60, 1272, { rows: 10, seed: seed + 912, col: M.wall, shade: M.wallT });
    // Right warm-lit timber wall (x: 778..1100)
    interiorWall += drawPlankWall(778, 170, 325, 1272, { rows: 11, seed: seed + 914, col: leftWallCol, shade: leftWallShade });
    interiorWall += patches([780, 180, 1090, 1435], [M.iwall, M.wall, M.iwallT], seed + 915, 3, 0.24);
    // Lower wall below heavy frosted sill (y: 1435..1940)
    interiorWall += drawPlankWall(-20, 1435, W + 40, 505, { rows: 5, seed: seed + 916, col: M.wall, shade: M.wallT });
    // One hanging dried herb bunch in upper-right (x ~ 955, y ~ 155) for instant cottage grounding (DRIED HERBS ONLY!)
    interiorWall += `<path d="M900,152 L1035,148" stroke="${M.wood}" stroke-width="11" stroke-linecap="round"/>`;
    interiorWall += `<path d="M900,152 L1035,148" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>`;
    interiorWall += drawSingleHerbBunch(955, 155, 1.04, seed + 940, { dry: false, sway: Math.sin(t * 1.45) * 2.4 });

    // Window casement frame + cold frost mist curling off the sill
    windowFrame = drawCasementFrame(wr, { windowState, seed: seed + 950, crackProgress: opts.crackProgress, frameW: 32, mulW: 20 });
    for (let i = 0; i < 3; i++) {
      const my = 1412 + i * 24;
      const mx = 120 + i * 210 + Math.sin(t * 1.3 + i * 1.9) * 24;
      windowFrame += `<path d="M${P(mx - 115, my)} Q${P(mx, my - 22)} ${P(mx + 135, my + 10)}" fill="none" stroke="${E.catMist}" stroke-width="${q(14 + i * 3)}" stroke-linecap="round" opacity="0.20"/>`;
    }

    // Stark warm-right vs cold-left nested lightBlobs collision (kept on solid sill/wall surfaces so panes stay 100% clear for Yule Cat face!)
    floorLights += lightBlobs(395, 1525, [455, 295, 155], E.coldPool, [0.15 * coldAmt, 0.19 * coldAmt, 0.22 * coldAmt], seed + 971, 0.46);
    floorLights += lightBlobs(390, 1445, [355, 220, 110], E.doorGlow, [0.10 * coldAmt, 0.14 * coldAmt, 0.17 * coldAmt], seed + 972, 0.28);
    if (fire > 0.05) {
      floorLights += lightBlobs(935, 1565, [490 * warmScale, 325 * warmScale, 175 * warmScale], E.hearthPool, [0.14 * fire, 0.18 * fire, 0.22 * fire], seed + 973, 0.86);
    }
    if (opts.lampGlow !== false) {
      floorLights += lightBlobs(anchors.lampPos.x + 10, anchors.lampPos.y + 165, [365 * warmScale, 235 * warmScale, 125 * warmScale], E.lampPool, [0.12 * warmScale, 0.16 * warmScale, 0.19 * warmScale], seed + 974, 0.92);
    }

    if (fire > 0.05) {
      front += air({ x: 960, y: 1560, r: 420 * warmScale, col: E.hearthGlow, a: 0.34 * fire * flick, faces });
    }
    if (opts.lampGlow !== false) {
      front += air({ x: anchors.lampPos.x, y: anchors.lampPos.y + 25, r: 300, col: E.lampGlow, a: 0.24 * flick, faces });
    }
    front += air({ x: 240, y: 1320, r: 380, col: E.coldPool, a: 0.22 * coldAmt, faces });
    if (isBreached) {
      front += drawSnowBlizzard({ x: wr.x, y: wr.y + 40, w: wr.w + 140, h: wr.h + 80 }, t, { intensity: 0.48, dir: 1, seed: seed + 988 });
    }
  }

  const back = `${behindWindow}${interiorWall}${windowFrame}${floorLights}`;
  const mid = foregroundTable;

  if (opts.flat) {
    return `${back}${mid}${front}`;
  }
  return {
    back,
    mid,
    front,
    behindWindow,
    interiorWall,
    windowFrame,
    foregroundTable,
    floorLights,
    anchors,
  };
}
