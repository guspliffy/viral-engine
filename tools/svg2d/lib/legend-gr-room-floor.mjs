// Living-room carpet (Job B): deep red plush pile (coarse in front, dense behind),
// soft fanned blue-white television light patches torn into single fibres at the edges,
// and deep soft furniture shadows. Drop-in replacement for rustCarpet() in legend-gr-room.mjs.
import * as GR from "./legend-gr-look.mjs";

const { clamp, lerp, hash, mix, r1 } = GR;
const P = (x, y) => `${r1(x)},${r1(y)}`;
const r3 = (v) => { const q = Math.round(v * 1000) / 1000; return Object.is(q, -0) ? 0 : q; };

// Own carpet palette constants (TASK-ROOM-2: #4f1922 dark pile, #32111b lit pile base, #9fb2f0 brightest tips)
const C_CREVICE = "#22080e";
const C_DARK_BASE = "#3a1019";
const C_DARK = "#4f1922";
const C_DARK_MID = "#5f1f2a";
const C_DARK_HI = "#702632";
const C_LIT_BASE = "#32111b";
const C_LIT_CREV = "#210a16";
const C_TIP_MAUVE = "#684870";
const C_TIP_DIM = "#7682ba";
const C_TIP_MID = "#8b9edc";
const C_TIP_HI = "#9fb2f0";
const C_TIP_HOT = "#bfd0fb";
const C_BLACK = "#030207";

function absPoly(pts) {
  if (!pts.length) return "";
  let d = `M${P(pts[0][0], pts[0][1])}`;
  for (let i = 1; i < pts.length; i++) d += `L${P(pts[i][0], pts[i][1])}`;
  return d + "Z";
}

function sm(a, b, x) {
  const u = clamp((x - a) / ((b - a) || 1));
  return u * u * (3 - 2 * u);
}

// Smooth deterministic 2D value noise in [0, 1]
function noise2(x, y, s = 0) {
  const xi = Math.floor(x), yi = Math.floor(y);
  const fx = x - xi, fy = y - yi;
  const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
  const h = (ix, iy) => hash(ix * 127.1 + iy * 311.7 + s * 74.7);
  const a = lerp(h(xi, yi), h(xi + 1, yi), ux);
  const b = lerp(h(xi, yi + 1), h(xi + 1, yi + 1), ux);
  return lerp(a, b, uy);
}

// Build one seamless wrapped SVG <pattern> tile of short left-leaning wool carpet pile tufts
function buildPilePattern({ id, tw, th, step, lenMin, lenMax, sw, seed, scale, ox = 0, oy = 0 }) {
  const cols = Math.max(8, Math.round(tw / step));
  const rows = Math.max(6, Math.round(th / step));
  const cw = tw / cols, ch = th / rows;
  let pCrev = "", pMain = "", pMid = "", pHi = "";

  const pushStroke = (bucket, x, y, dx, dy) => {
    const seg = `M${r1(x)},${r1(y)}l${r1(dx)},${r1(dy)}`;
    if (bucket === 0) pCrev += seg;
    else if (bucket === 1) pMain += seg;
    else if (bucket === 2) pMid += seg;
    else pHi += seg;
  };

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const k = seed + r * 37.3 + c * 19.7;
      const h1 = hash(k + 1.1);
      const h2 = hash(k + 5.7);
      const h3 = hash(k + 11.3);
      const h4 = hash(k + 17.9);
      const h5 = hash(k + 23.5);

      const x = (c + 0.06 + h1 * 0.88) * cw;
      const y = (r + 0.06 + h2 * 0.88) * ch;
      const len = lerp(lenMin, lenMax, h3 * h3 * 0.4 + h3 * 0.6) * scale;
      // Plush short wool tufts leaning a little to the left on average, with organic angle spread
      const lean = lerp(-0.56, 0.14, h4);
      const dx = lean * len;
      const dy = -Math.sqrt(Math.max(0.32, 1 - lean * lean)) * len * lerp(0.55, 0.92, hash(k + 31.1));
      const bucket = h5 < 0.34 ? 0 : h5 < 0.66 ? 1 : h5 < 0.88 ? 2 : 3;

      pushStroke(bucket, x, y, dx, dy);
      const x2 = x + dx, y2 = y + dy;
      const wrapL = x2 < 1 || x < 1;
      const wrapR = x2 > tw - 1 || x > tw - 1;
      const wrapT = y2 < 1 || y < 1;
      const wrapB = y > th - 1;
      if (wrapL) pushStroke(bucket, x + tw, y, dx, dy);
      if (wrapR) pushStroke(bucket, x - tw, y, dx, dy);
      if (wrapT) pushStroke(bucket, x, y + th, dx, dy);
      if (wrapB) pushStroke(bucket, x, y - th, dx, dy);
      if (wrapL && wrapT) pushStroke(bucket, x + tw, y + th, dx, dy);
    }
  }

  const wC = r1(sw * 1.18 * scale), wM = r1(sw * 1.08 * scale), wD = r1(sw * 0.98 * scale), wH = r1(sw * 0.86 * scale);
  return `<pattern id="${id}" width="${r1(tw)}" height="${r1(th)}" patternUnits="userSpaceOnUse" patternTransform="translate(${r1(ox)} ${r1(oy)})">`
    + `<path d="${pCrev}" fill="none" stroke="${C_CREVICE}" stroke-width="${wC}" stroke-linecap="round" opacity="0.74"/>`
    + `<path d="${pMain}" fill="none" stroke="${C_DARK}" stroke-width="${wM}" stroke-linecap="round" opacity="0.94"/>`
    + `<path d="${pMid}" fill="none" stroke="${C_DARK_MID}" stroke-width="${wD}" stroke-linecap="round" opacity="0.82"/>`
    + `<path d="${pHi}" fill="none" stroke="${C_DARK_HI}" stroke-width="${wH}" stroke-linecap="round" opacity="0.60"/>`
    + `</pattern>`;
}

// 8 fanned soft light-patch rows from (1290, 790) out to x=700, y=690..985 (in s3 coordinates, mapped via lightBox).
// Tighter ry on right lobes preserves dark wine-plum valleys between streaks even right next to the TV leg.
const FAN_LOBES = [
  // Row 1 (highest, subtle mauve-blue wisp, y ~ 694..716)
  { x: 1170, y: 716, rx: 98,  ry: 8.8,  ang: 4.2, w: 0.24, ph: 0.4 },
  { x: 965,  y: 704, rx: 118, ry: 8.2,  ang: 3.2, w: 0.19, ph: 1.7 },
  // Row 2 (upper-mid, soft, y ~ 728..754)
  { x: 1218, y: 749, rx: 88,  ry: 9.8,  ang: 2.5, w: 0.44, ph: 2.1 },
  { x: 1030, y: 741, rx: 124, ry: 9.8,  ang: 1.8, w: 0.35, ph: 3.4 },
  { x: 838,  y: 734, rx: 98,  ry: 8.8,  ang: 1.2, w: 0.22, ph: 4.2 },
  // Row 3 (upper-core, distinct bright streak, y ~ 768..786)
  { x: 1236, y: 778, rx: 78,  ry: 10.6, ang: -1.4, w: 0.80, ph: 0.9 },
  { x: 1062, y: 776, rx: 128, ry: 11.4, ang: -1.8, w: 0.60, ph: 2.8 },
  { x: 858,  y: 774, rx: 122, ry: 10.6, ang: -1.0, w: 0.42, ph: 5.1 },
  { x: 744,  y: 774, rx: 56,  ry: 8.5,  ang: -0.5, w: 0.20, ph: 1.3 },
  // Row 4 (MAIN HOT CORE, brightest #9fb2f0 at 1150..1290, 798..824)
  { x: 1232, y: 810, rx: 84,  ry: 12.6, ang: -4.8, w: 1.04, ph: 0.2 },
  { x: 1052, y: 819, rx: 136, ry: 13.4, ang: -4.6, w: 0.80, ph: 1.9 },
  { x: 854,  y: 824, rx: 126, ry: 12.0, ang: -3.4, w: 0.54, ph: 3.8 },
  { x: 740,  y: 825, rx: 56,  ry: 9.2,  ang: -2.0, w: 0.24, ph: 4.9 },
  // Row 5 (strong mid-lower sweep down-left, cleanly separated from Row 4 by a dark wine valley!)
  { x: 1206, y: 847, rx: 82,  ry: 11.8, ang: -9.5, w: 0.88, ph: 2.4 },
  { x: 1020, y: 868, rx: 136, ry: 13.2, ang: -9.0, w: 0.74, ph: 0.7 },
  { x: 826,  y: 886, rx: 120, ry: 11.8, ang: -7.8, w: 0.46, ph: 3.1 },
  { x: 730,  y: 894, rx: 52,  ry: 9.0,  ang: -6.5, w: 0.20, ph: 5.3 },
  // Row 6 (prominent diagonal sweep across D6 -> C7)
  { x: 1172, y: 883, rx: 84,  ry: 11.4, ang: -13.2, w: 0.66, ph: 4.5 },
  { x: 986,  y: 914, rx: 134, ry: 12.6, ang: -12.8, w: 0.60, ph: 1.1 },
  { x: 814,  y: 938, rx: 104, ry: 10.8, ang: -11.4, w: 0.34, ph: 2.9 },
  // Row 7 (lower diagonal across D7 -> C7/C8)
  { x: 1138, y: 918, rx: 78,  ry: 10.8, ang: -15.8, w: 0.44, ph: 5.5 },
  { x: 958,  y: 952, rx: 116, ry: 11.4, ang: -15.0, w: 0.40, ph: 0.6 },
  { x: 828,  y: 974, rx: 76,  ry: 9.4,  ang: -13.8, w: 0.20, ph: 2.2 },
  // Row 8 (bottom-most soft patch, y ~ 950..986)
  { x: 1085, y: 956, rx: 80,  ry: 10.0, ang: -17.0, w: 0.28, ph: 3.6 },
  { x: 968,  y: 978, rx: 74,  ry: 9.2,  ang: -16.2, w: 0.22, ph: 1.8 },
];

// Soft radial shadow helper (multi-stop smooth falloff, zero hard edge)
function softShadow(defs, cx, cy, rx, ry, a, ang = 0) {
  if (a <= 0.01) return "";
  const id = GR.uid("flsh");
  const tf = `translate(${r1(cx)} ${r1(cy)})${ang ? ` rotate(${r1(ang)})` : ""} scale(1 ${r3(ry / (rx || 1))})`;
  defs.push(
    `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="${r1(rx)}" gradientTransform="${tf}">`
    + `<stop offset="0" stop-color="${C_BLACK}" stop-opacity="${r3(a)}"/>`
    + `<stop offset="0.34" stop-color="${C_BLACK}" stop-opacity="${r3(a * 0.76)}"/>`
    + `<stop offset="0.64" stop-color="${C_BLACK}" stop-opacity="${r3(a * 0.34)}"/>`
    + `<stop offset="0.86" stop-color="${C_BLACK}" stop-opacity="${r3(a * 0.08)}"/>`
    + `<stop offset="1" stop-color="${C_BLACK}" stop-opacity="0"/></radialGradient>`
  );
  const pad = Math.max(rx, ry) * 1.15;
  return `<rect x="${r1(cx - pad)}" y="${r1(cy - pad)}" width="${r1(pad * 2)}" height="${r1(pad * 2)}" fill="url(#${id})"/>`;
}

export function rustCarpet(polyPts, {
  tvFrom = [1355, 585],
  lightBox = [520, 650, 1340, 995],
  scale = 1,
  tvGlow = 1,
  dense = 1,
  seed = 101,
  t = 0,
  shadows = null,
} = {}) {
  const xs = polyPts.map((p) => p[0]), ys = polyPts.map((p) => p[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const [lx0, ly0, lx1, ly1] = lightBox;
  const lw = Math.max(120, lx1 - lx0), lh = Math.max(100, ly1 - ly0);
  const d = absPoly(polyPts);
  const defs = [];

  // Map s3 reference light coordinates (lightBox [515, 650, 1360, 1005]) onto any view's lightBox
  const sx = lw / 845, sy = lh / 355;
  const mapX = (rx) => lx0 + (rx - 515) * sx;
  const mapY = (ry) => ly0 + (ry - 650) * sy;

  // Perspective depth anchor: yBack (~620 in s3) to yFront (~1024 in s3), clamped gently into bleed
  const yBack = Math.min(ly0 - 30 * sy, y0 + 22 * scale);
  const yFront = ly1 + 19 * sy;
  const spanY = Math.max(120 * scale, yFront - yBack);
  const depthAt = (y) => clamp((y - yBack) / spanY, 0, 1.15);

  // Mood-aware tip highlight colour (exact #9fb2f0 in tv mood; subtle rim shift in other moods)
  const mName = GR.moodNow().a;
  const rim = GR.moodRim();
  const tipTint = (hex) => (mName === "tv" ? hex : mix(hex, rim, 0.35));

  // ---- 1. Base ground gradient (deep dark red-oxblood sinking toward black at back)
  const bgId = GR.uid("flbg");
  defs.push(
    `<linearGradient id="${bgId}" gradientUnits="userSpaceOnUse" x1="0" y1="${r1(y0)}" x2="0" y2="${r1(yFront)}">`
    + `<stop offset="0" stop-color="#0a0308"/>`
    + `<stop offset="0.14" stop-color="#22080e"/>`
    + `<stop offset="0.38" stop-color="${C_DARK_BASE}"/>`
    + `<stop offset="0.72" stop-color="#48161f"/>`
    + `<stop offset="1" stop-color="${C_DARK}"/></linearGradient>`
  );
  let inner = `<rect x="${r1(x0)}" y="${r1(y0)}" width="${r1(x1 - x0)}" height="${r1(y1 - y0)}" fill="url(#${bgId})"/>`;

  // Subtle brushed plush-nap mottle across the carpet so the dark pile has painterly richness
  for (let i = 0; i < 14; i++) {
    const mx = lerp(x0 + (x1 - x0) * 0.12, x1 - (x1 - x0) * 0.12, hash(seed + i * 13.7));
    const my = lerp(yBack + spanY * 0.22, Math.min(y1, yFront + 260 * scale), hash(seed + i * 29.3));
    const mrx = (90 + 130 * hash(seed + i * 7.1)) * scale;
    const mry = (26 + 38 * hash(seed + i * 19.1)) * scale;
    const col = i % 2 === 0 ? "#24080e" : "#64202b";
    const mid = GR.uid("flm");
    defs.push(
      `<radialGradient id="${mid}" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="${r1(mrx)}" gradientTransform="translate(${r1(mx)} ${r1(my)}) scale(1 ${r3(mry / mrx)})">`
      + `<stop offset="0" stop-color="${col}" stop-opacity="0.34"/>`
      + `<stop offset="0.6" stop-color="${col}" stop-opacity="0.12"/>`
      + `<stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient>`
    );
    inner += `<rect x="${r1(mx - mrx)}" y="${r1(my - mry)}" width="${r1(mrx * 2)}" height="${r1(mry * 2)}" fill="url(#${mid})"/>`;
  }

  // ---- 2. Dense perspective-scaled carpet pile (~1 stroke per 24 px², 2-4 px back -> 6-10 px front, leaning left)
  const dScale = 1 / Math.sqrt(clamp(dense, 0.7, 1.5));
  const bands = [
    { tw: 151, th: 79,  step: 4.8 * dScale, lenMin: 2.0, lenMax: 4.0, sw: 1.25, yA: y0,                 yB: yBack + spanY * 0.30, fadeIn: null,           ox: 0,  oy: 0 },
    { tw: 187, th: 97,  step: 5.0 * dScale, lenMin: 3.3, lenMax: 5.4, sw: 1.55, yA: yBack + spanY * 0.14, yB: yBack + spanY * 0.58, fadeIn: [0.14, 0.28], ox: 43, oy: 19 },
    { tw: 223, th: 113, step: 5.1 * dScale, lenMin: 4.6, lenMax: 7.4, sw: 1.85, yA: yBack + spanY * 0.40, yB: yBack + spanY * 0.84, fadeIn: [0.40, 0.54], ox: 79, oy: 37 },
    { tw: 257, th: 131, step: 5.0 * dScale, lenMin: 5.8, lenMax: 9.6, sw: 2.20, yA: yBack + spanY * 0.66, yB: y1,                   fadeIn: [0.66, 0.80], ox: 29, oy: 53 },
  ];

  bands.forEach((b, idx) => {
    const pid = GR.uid(`flp${idx}`);
    defs.push(buildPilePattern({
      id: pid,
      tw: b.tw * scale,
      th: b.th * scale,
      step: b.step * scale,
      lenMin: b.lenMin,
      lenMax: b.lenMax,
      sw: b.sw,
      seed: seed + idx * 131.7,
      scale,
      ox: b.ox * scale,
      oy: b.oy * scale,
    }));
    const rectY = Math.max(y0, b.yA), rectH = Math.max(1, Math.min(y1, b.yB) - rectY);
    if (!b.fadeIn) {
      inner += `<rect x="${r1(x0)}" y="${r1(rectY)}" width="${r1(x1 - x0)}" height="${r1(rectH)}" fill="url(#${pid})"/>`;
    } else {
      const mId = GR.uid(`flmk${idx}`), gId = GR.uid(`flmg${idx}`);
      const fy0 = yBack + spanY * b.fadeIn[0], fy1 = yBack + spanY * b.fadeIn[1];
      defs.push(
        `<linearGradient id="${gId}" gradientUnits="userSpaceOnUse" x1="0" y1="${r1(fy0)}" x2="0" y2="${r1(fy1)}">`
        + `<stop offset="0" stop-color="#000"/><stop offset="1" stop-color="#fff"/></linearGradient>`
        + `<mask id="${mId}" maskUnits="userSpaceOnUse" x="${r1(x0)}" y="${r1(rectY)}" width="${r1(x1 - x0)}" height="${r1(rectH)}">`
        + `<rect x="${r1(x0)}" y="${r1(rectY)}" width="${r1(x1 - x0)}" height="${r1(rectH)}" fill="url(#${gId})"/></mask>`
      );
      inner += `<rect x="${r1(x0)}" y="${r1(rectY)}" width="${r1(x1 - x0)}" height="${r1(rectH)}" fill="url(#${pid})" mask="url(#${mId})"/>`;
    }
  });

  // ---- 3. Television light fan: cool #32111b pile shift, soft irregular patches, torn blue-white fibres
  const glow = clamp(tvGlow, 0, 1.3);
  if (glow > 0.02) {
    // Map lobes to current view coordinates & add deterministic CRT-snow shimmer with t
    const lobes = FAN_LOBES.map((L, i) => {
      const pulse = 1 + 0.14 * Math.sin(t * 6.4 + L.ph) + 0.07 * Math.cos(t * 11.1 + i * 1.9);
      const driftX = Math.sin(t * 4.3 + L.ph) * 6 * sx;
      const driftY = Math.cos(t * 3.7 + i) * 1.8 * sy;
      const cx = mapX(L.x) + driftX, cy = mapY(L.y) + driftY;
      const rx = L.rx * sx, ry = L.ry * sy;
      const rad = (L.ang * Math.PI) / 180;
      return { cx, cy, rx, ry, ang: L.ang, cos: Math.cos(rad), sin: Math.sin(rad), w: L.w * pulse };
    });

    // 3a. Shift under-pile inside the fan from warm #4f1922 to cool deep #32111b + soft ambient mauve-blue bounce
    const coolId = GR.uid("flcl");
    const fanCx = mapX(1045), fanCy = mapY(842), fanRx = 415 * sx, fanRy = 186 * sy;
    defs.push(
      `<radialGradient id="${coolId}" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="${r1(fanRx)}" gradientTransform="translate(${r1(fanCx)} ${r1(fanCy)}) rotate(-9) scale(1 ${r3(fanRy / fanRx)})">`
      + `<stop offset="0" stop-color="${C_LIT_BASE}" stop-opacity="${r3(0.58 * clamp(glow))}"/>`
      + `<stop offset="0.56" stop-color="${C_LIT_BASE}" stop-opacity="${r3(0.36 * clamp(glow))}"/>`
      + `<stop offset="0.86" stop-color="${C_LIT_BASE}" stop-opacity="${r3(0.12 * clamp(glow))}"/>`
      + `<stop offset="1" stop-color="${C_LIT_BASE}" stop-opacity="0"/></radialGradient>`
    );
    inner += `<rect x="${r1(fanCx - fanRx * 1.1)}" y="${r1(fanCy - fanRy * 1.3)}" width="${r1(fanRx * 2.2)}" height="${r1(fanRy * 2.6)}" fill="url(#${coolId})"/>`;

    // Soft ambient blue-violet fill across the core fan (wide rect so radial gradient fades naturally to zero at x=700)
    const ambId = GR.uid("flam"), ambCol = tipTint("#58629c");
    const ambCx = mapX(1065), ambCy = mapY(854), ambRx = 355 * sx, ambRy = 128 * sy;
    defs.push(
      `<radialGradient id="${ambId}" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="${r1(ambRx)}" gradientTransform="translate(${r1(ambCx)} ${r1(ambCy)}) rotate(-11) scale(1 ${r3(ambRy / ambRx)})">`
      + `<stop offset="0" stop-color="${ambCol}" stop-opacity="${r3(0.30 * clamp(glow))}"/>`
      + `<stop offset="0.46" stop-color="${ambCol}" stop-opacity="${r3(0.18 * clamp(glow))}"/>`
      + `<stop offset="0.78" stop-color="${ambCol}" stop-opacity="${r3(0.06 * clamp(glow))}"/>`
      + `<stop offset="1" stop-color="${ambCol}" stop-opacity="0"/></radialGradient>`
    );
    inner += `<rect x="${r1(ambCx - ambRx * 1.15)}" y="${r1(ambCy - ambRy * 1.8)}" width="${r1(ambRx * 2.3)}" height="${r1(ambRy * 3.6)}" fill="url(#${ambId})" style="mix-blend-mode:screen"/>`;

    // 3b. Soft feathered blue-white patches for each lobe (controlled peak keeps dark valleys & true #9fb2f0 tint)
    const colGlowOut = tipTint("#6c76b6");
    const colGlowMid = tipTint("#8597d6");
    const colGlowHot = tipTint(C_TIP_HI);
    for (let i = 0; i < lobes.length; i++) {
      const L = lobes[i];
      const hot = sm(mapX(1080), mapX(1245), L.cx) * sm(mapY(750), mapY(790), L.cy) * (1 - sm(mapY(845), mapY(895), L.cy));
      const midF = sm(mapX(760), mapX(1100), L.cx);
      const col = mix(mix(colGlowOut, colGlowMid, midF), colGlowHot, hot);
      const peak = clamp(L.w * glow * (0.40 + 0.18 * hot), 0, 0.62);
      if (peak < 0.025) continue;
      const gid = GR.uid("flgl");
      const rxG = L.rx * 1.14, ryG = L.ry * 1.24;
      defs.push(
        `<radialGradient id="${gid}" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="${r1(rxG)}" gradientTransform="translate(${r1(L.cx)} ${r1(L.cy)}) rotate(${r1(L.ang)}) scale(1 ${r3(ryG / (rxG || 1))})">`
        + `<stop offset="0" stop-color="${col}" stop-opacity="${r3(peak)}"/>`
        + `<stop offset="0.30" stop-color="${col}" stop-opacity="${r3(peak * 0.74)}"/>`
        + `<stop offset="0.60" stop-color="${col}" stop-opacity="${r3(peak * 0.34)}"/>`
        + `<stop offset="0.85" stop-color="${col}" stop-opacity="${r3(peak * 0.09)}"/>`
        + `<stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient>`
      );
      const padX = rxG * 1.15, padY = ryG * 2.2 + Math.abs(L.sin) * rxG;
      inner += `<rect x="${r1(L.cx - padX)}" y="${r1(L.cy - padY)}" width="${r1(padX * 2)}" height="${r1(padY * 2)}" fill="url(#${gid})" style="mix-blend-mode:screen"/>`;
    }

    // 3c. Torn blue-white & mauve carpet fibres evaluated directly from the exact lobe field + organic noise breakup
    const xMin = mapX(696), xMax = mapX(1312);
    const yMin = mapY(684), yMax = mapY(994);
    const fxSpan = xMax - xMin, fySpan = yMax - yMin;

    const lightField = (px, py) => {
      const envL = sm(mapX(698), mapX(772), px);
      if (envL <= 0.002) return 0;
      const envR = 1 - sm(mapX(1268), mapX(1312), px);
      if (envR <= 0.002) return 0;
      let sum = 0;
      for (let i = 0; i < lobes.length; i++) {
        const L = lobes[i];
        const dx = px - L.cx, dy = py - L.cy;
        if (Math.abs(dx) > L.rx * 1.4 || Math.abs(dy) > L.ry * 2.6 + Math.abs(L.sin) * L.rx) continue;
        const u = (dx * L.cos + dy * L.sin) / L.rx;
        const v = (-dx * L.sin + dy * L.cos) / L.ry;
        const r2 = u * u + v * v;
        if (r2 < 1.55) sum += L.w * Math.exp(-r2 * 2.2);
      }
      if (sum <= 0.005) return 0;
      const breakup = 0.68 + 0.64 * noise2(px / (28 * sx), py / (11 * sy), seed * 0.13);
      return sum * breakup * envL * envR * glow;
    };

    const gStepX = 4.9 * Math.max(0.75, scale * dScale);
    const gStepY = 4.5 * Math.max(0.75, scale * dScale);
    const nCols = Math.round(fxSpan / gStepX);
    const nRows = Math.round(fySpan / gStepY);
    const cW = fxSpan / nCols, cH = fySpan / nRows;

    let fCrev = "", fMauve = "", fDim = "", fMid = "", fHi = "", fHot = "";
    for (let r = 0; r < nRows; r++) {
      for (let c = 0; c < nCols; c++) {
        const k = seed * 3.1 + r * 53.7 + c * 29.1;
        const px = xMin + (c + 0.06 + hash(k + 1.3) * 0.88) * cW;
        const py = yMin + (r + 0.06 + hash(k + 4.7) * 0.88) * cH;
        const I = lightField(px, py);
        if (I < 0.045) continue;

        const hPick = hash(k + 9.2);
        const hLen = hash(k + 13.8);
        const hLean = hash(k + 19.4);
        const dv = depthAt(py);
        // Short stubby plush wool tufts (not long sharp needles!) leaning slightly left
        const len = lerp(lerp(2.0, 3.6, hLen), lerp(4.8, 8.2, hLen), clamp(dv)) * scale;
        const lean = lerp(-0.52, 0.12, hLean);
        const dx = lean * len;
        const dy = -Math.sqrt(Math.max(0.32, 1 - lean * lean)) * len * lerp(0.55, 0.90, hash(k + 33.7));
        const seg = `M${r1(px)},${r1(py)}l${r1(dx)},${r1(dy)}`;

        // Interspersed dark #1d0914 wool crevices inside lit patches keep plush pile grain
        if (I > 0.22 && hPick > 0.84) {
          fCrev += seg;
          continue;
        }
        // Torn edge breakup: low I lights only scattered single fibres
        const prob = clamp((I - 0.03) * 1.45, 0, 0.92);
        if (hPick > prob) continue;

        const hotZone = sm(mapX(1110), mapX(1215), px) * sm(mapY(748), mapY(785), py) * (1 - sm(mapY(855), mapY(895), py));
        const tier = I + hotZone * 0.38 + (hash(k + 27.1) - 0.5) * 0.18;
        if (tier > 1.02) fHot += seg;
        else if (tier > 0.64) fHi += seg;
        else if (tier > 0.36) fMid += seg;
        else if (tier > 0.17) fDim += seg;
        else fMauve += seg;
      }
    }

    const baseSw = 1.90 * scale;
    if (fCrev)  inner += `<path d="${fCrev}" fill="none" stroke="${C_LIT_CREV}" stroke-width="${r1(baseSw * 1.10)}" stroke-linecap="round" opacity="0.64"/>`;
    if (fMauve) inner += `<path d="${fMauve}" fill="none" stroke="${tipTint(C_TIP_MAUVE)}" stroke-width="${r1(baseSw * 1.02)}" stroke-linecap="round" opacity="0.60"/>`;
    if (fDim)   inner += `<path d="${fDim}" fill="none" stroke="${tipTint(C_TIP_DIM)}" stroke-width="${r1(baseSw)}" stroke-linecap="round" opacity="0.66"/>`;
    if (fMid)   inner += `<path d="${fMid}" fill="none" stroke="${tipTint(C_TIP_MID)}" stroke-width="${r1(baseSw * 0.98)}" stroke-linecap="round" opacity="0.76"/>`;
    if (fHi)    inner += `<path d="${fHi}" fill="none" stroke="${tipTint(C_TIP_HI)}" stroke-width="${r1(baseSw * 1.02)}" stroke-linecap="round" opacity="0.82"/>`;
    if (fHot)   inner += `<path d="${fHot}" fill="none" stroke="${tipTint(C_TIP_HOT)}" stroke-width="${r1(baseSw * 1.02)}" stroke-linecap="round" opacity="0.82"/>`;
  }

  // ---- 4. Soft near-black shadows (far under-table darkness, chair, basket, drawers, TV cabinet)
  const backShId = GR.uid("flbk");
  defs.push(
    `<linearGradient id="${backShId}" gradientUnits="userSpaceOnUse" x1="0" y1="${r1(y0)}" x2="0" y2="${r1(yBack + spanY * 0.19)}">`
    + `<stop offset="0" stop-color="${C_BLACK}" stop-opacity="0.94"/>`
    + `<stop offset="0.34" stop-color="${C_BLACK}" stop-opacity="0.72"/>`
    + `<stop offset="0.68" stop-color="${C_BLACK}" stop-opacity="0.22"/>`
    + `<stop offset="1" stop-color="${C_BLACK}" stop-opacity="0"/></linearGradient>`
  );
  inner += `<rect x="${r1(x0)}" y="${r1(y0)}" width="${r1(x1 - x0)}" height="${r1(yBack + spanY * 0.21 - y0)}" fill="url(#${backShId})"/>`;

  // Default grounded furniture shadows for master room coordinate space (s3 & whole)
  const isMaster = scale <= 1.05 && lx0 >= 490 && lx0 <= 545 && lx1 >= 1320 && lx1 <= 1380;
  const shList = shadows ?? (isMaster ? [
    // Deep shadow under table & dining chairs in far background
    [1025, 624, 245, 48, 0.86, 0],
    [640,  626, 185, 44, 0.76, 0],
    // Soft shadow tucked under armchair belly & turned legs (leaves A6 foreground carpet warm #4f1922)
    [455,  822, 220, 56, 0.74, -5],
    [530,  892, 52,  14, 0.72, -2],
    [686,  842, 46,  14, 0.76, -3],
    [340,  855, 95,  36, 0.78, 4],
    // Soft deep shadow under sewing basket & chest of drawers
    [198,  930, 148, 36, 0.88, 2],
    [95,   866, 160, 52, 0.86, 0],
    // Deep shadow tucked underneath television cabinet & legs (kept right of bright light & above F8)
    [1428, 858, 142, 74, 0.88, 16],
    [1296, 839, 26,  10, 0.78, 0],
    [1480, 966, 34,  11, 0.84, 0],
  ] : [
    [(lx0 + lx1) * 0.52, yBack + 12 * scale, lw * 0.34, 46 * scale, 0.72, 0],
  ]);

  for (const [cx, cy, rx, ry, a, ang = 0] of shList) {
    inner += softShadow(defs, cx, cy, rx, ry, a, ang);
  }

  const clipId = GR.uid("flc");
  const defsSvg = `<defs>${defs.join("")}<clipPath id="${clipId}"><path d="${d}"/></clipPath></defs>`;
  return `${defsSvg}<path d="${d}" fill="${C_DARK_BASE}"/><g clip-path="url(#${clipId})">${inner}</g>`;
}
