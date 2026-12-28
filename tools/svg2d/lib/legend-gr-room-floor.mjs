// Living-room carpet (Job B): deep red plush pile (coarse in front, dense behind),
// soft fanned blue-white television light patches torn into single fibres at the edges,
// and deep soft furniture shadows. Drop-in replacement for rustCarpet() in legend-gr-room.mjs.
import * as GR from "./legend-gr-look.mjs";

const { clamp, lerp, hash, mix, r1 } = GR;
const P = (x, y) => `${r1(x)},${r1(y)}`;
const r3 = (v) => { const q = Math.round(v * 1000) / 1000; return Object.is(q, -0) ? 0 : q; };

// Own carpet palette constants (J2: front #43151d, bare valley #39111b, tufts #2b0c12..#62232d, no pink;
// light tufts: near #92a8dc on #584770, half way #746291, far #572435)
const C_CREVICE = "#2b0c12";
const C_DARK_BASE = "#39111b";
const C_DARK = "#43151d";
const C_DARK_MID = "#511b25";
const C_DARK_HI = "#62232d";
const C_LIT_UNDER = "#584770";
const C_LIT_NEAR = "#92a8dc";
const C_LIT_BRIDGE = "#8385b6";
const C_LIT_MID = "#746291";
const C_LIT_FAR = "#572435";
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
    const seg = `M${r1(x)},${r1(y)}l${r1(dx)},${r1(Math.min(-0.5, dy))}`;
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

// 16 long thin tufts starting together near (1290,840) and fanning out to (700,740)..(640,1010).
// They differ in length, overlap near the set, and dissolve into bare carpet #39111b at their far ends.
const LIGHT_TUFTS = [
  { oy: 806, tx: 700, ty: 740, len: 0.62, w: 0.72, ph: 0.4 },
  { oy: 810, tx: 696, ty: 756, len: 0.78, w: 0.84, ph: 1.7 },
  { oy: 814, tx: 692, ty: 772, len: 0.90, w: 0.92, ph: 2.5 },
  { oy: 818, tx: 688, ty: 789, len: 0.74, w: 0.96, ph: 0.9 },
  { oy: 822, tx: 684, ty: 806, len: 0.96, w: 1.00, ph: 3.1 },
  { oy: 826, tx: 680, ty: 824, len: 0.86, w: 1.00, ph: 1.2 },
  { oy: 830, tx: 676, ty: 842, len: 1.00, w: 1.00, ph: 4.3 },
  { oy: 834, tx: 672, ty: 860, len: 0.82, w: 0.98, ph: 2.0 },
  { oy: 838, tx: 668, ty: 878, len: 0.98, w: 0.96, ph: 5.1 },
  { oy: 842, tx: 664, ty: 896, len: 0.78, w: 0.94, ph: 0.7 },
  { oy: 846, tx: 660, ty: 915, len: 0.94, w: 0.90, ph: 3.8 },
  { oy: 850, tx: 656, ty: 934, len: 0.84, w: 0.86, ph: 1.5 },
  { oy: 854, tx: 652, ty: 953, len: 0.92, w: 0.80, ph: 4.6 },
  { oy: 858, tx: 648, ty: 972, len: 0.72, w: 0.74, ph: 2.9 },
  { oy: 862, tx: 644, ty: 991, len: 0.80, w: 0.66, ph: 5.4 },
  { oy: 866, tx: 640, ty: 1010, len: 0.60, w: 0.58, ph: 1.1 },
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

// Standing carpet base: deep red ground #43151d, fine plush pile (#2b0c12..#62232d, 1/3 stroke size), soft furniture shadows.
// Built once and cached by legend-gr-room.mjs.
export function carpetBase(polyPts, {
  lightBox = [520, 650, 1340, 995],
  scale = 1,
  dense = 1,
  seed = 101,
  shadows = null,
} = {}) {
  const xs = polyPts.map((p) => p[0]), ys = polyPts.map((p) => p[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const [lx0, ly0, lx1, ly1] = lightBox;
  const lw = Math.max(120, lx1 - lx0), lh = Math.max(100, ly1 - ly0);
  const d = absPoly(polyPts);
  const defs = [];
  const sy = lh / 355;

  const yBack = Math.min(ly0 - 30 * sy, y0 + 22 * scale);
  const yFront = ly1 + 19 * sy;
  const spanY = Math.max(120 * scale, yFront - yBack);

  // ---- 1. Base ground gradient (#39111b bare mid -> #43151d front, sinking toward black at back)
  const bgId = GR.uid("flbg");
  defs.push(
    `<linearGradient id="${bgId}" gradientUnits="userSpaceOnUse" x1="0" y1="${r1(y0)}" x2="0" y2="${r1(yFront)}">`
    + `<stop offset="0" stop-color="#0a0308"/>`
    + `<stop offset="0.16" stop-color="#22080e"/>`
    + `<stop offset="0.44" stop-color="${C_DARK_BASE}"/>`
    + `<stop offset="0.78" stop-color="${C_DARK}"/>`
    + `<stop offset="1" stop-color="${C_DARK}"/></linearGradient>`
  );
  let inner = `<rect x="${r1(x0)}" y="${r1(y0)}" width="${r1(x1 - x0)}" height="${r1(y1 - y0)}" fill="url(#${bgId})"/>`;

  // Subtle brushed plush-nap mottle across the carpet (strictly deep oxblood, zero pink)
  for (let i = 0; i < 12; i++) {
    const mx = lerp(x0 + (x1 - x0) * 0.12, x1 - (x1 - x0) * 0.12, hash(seed + i * 13.7));
    const my = lerp(yBack + spanY * 0.22, Math.min(y1, yFront + 260 * scale), hash(seed + i * 29.3));
    const mrx = (90 + 130 * hash(seed + i * 7.1)) * scale;
    const mry = (26 + 38 * hash(seed + i * 19.1)) * scale;
    const col = i % 2 === 0 ? "#2b0c12" : "#561d26";
    const mid = GR.uid("flm");
    defs.push(
      `<radialGradient id="${mid}" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="${r1(mrx)}" gradientTransform="translate(${r1(mx)} ${r1(my)}) scale(1 ${r3(mry / mrx)})">`
      + `<stop offset="0" stop-color="${col}" stop-opacity="0.22"/>`
      + `<stop offset="0.6" stop-color="${col}" stop-opacity="0.08"/>`
      + `<stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient>`
    );
    inner += `<rect x="${r1(mx - mrx)}" y="${r1(my - mry)}" width="${r1(mrx * 2)}" height="${r1(mry * 2)}" fill="url(#${mid})"/>`;
  }

  // ---- 2. Fine perspective-scaled carpet pile (strokes a third as large as before: #2b0c12..#62232d, no pink)
  const dScale = 1 / Math.sqrt(clamp(dense, 0.7, 1.5));
  const bands = [
    { tw: 56, th: 36, step: 3.6 * dScale, lenMin: 0.9, lenMax: 1.5, sw: 0.65, yA: y0,                 yB: yBack + spanY * 0.30, fadeIn: null,           ox: 0,  oy: 0 },
    { tw: 64, th: 40, step: 3.8 * dScale, lenMin: 1.3, lenMax: 2.1, sw: 0.78, yA: yBack + spanY * 0.14, yB: yBack + spanY * 0.58, fadeIn: [0.14, 0.28], ox: 27, oy: 13 },
    { tw: 72, th: 44, step: 4.0 * dScale, lenMin: 1.7, lenMax: 2.8, sw: 0.92, yA: yBack + spanY * 0.40, yB: yBack + spanY * 0.84, fadeIn: [0.40, 0.54], ox: 43, oy: 21 },
    { tw: 80, th: 48, step: 4.1 * dScale, lenMin: 2.1, lenMax: 3.4, sw: 1.05, yA: yBack + spanY * 0.66, yB: y1,                   fadeIn: [0.66, 0.80], ox: 19, oy: 31 },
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

  // ---- 3. Soft near-black furniture & back shadows
  const backShId = GR.uid("flbk");
  defs.push(
    `<linearGradient id="${backShId}" gradientUnits="userSpaceOnUse" x1="0" y1="${r1(y0)}" x2="0" y2="${r1(yBack + spanY * 0.19)}">`
    + `<stop offset="0" stop-color="${C_BLACK}" stop-opacity="0.94"/>`
    + `<stop offset="0.34" stop-color="${C_BLACK}" stop-opacity="0.72"/>`
    + `<stop offset="0.68" stop-color="${C_BLACK}" stop-opacity="0.22"/>`
    + `<stop offset="1" stop-color="${C_BLACK}" stop-opacity="0"/></linearGradient>`
  );
  inner += `<rect x="${r1(x0)}" y="${r1(y0)}" width="${r1(x1 - x0)}" height="${r1(yBack + spanY * 0.21 - y0)}" fill="url(#${backShId})"/>`;

  const isMaster = scale <= 1.05 && lx0 >= 490 && lx0 <= 545 && lx1 >= 1320 && lx1 <= 1380;
  const shList = shadows ?? (isMaster ? [
    [1025, 624, 245, 48, 0.86, 0],
    [640,  626, 185, 44, 0.76, 0],
    [455,  816, 172, 46, 0.66, -5],
    [530,  892, 46,  12, 0.68, -2],
    [684,  842, 34,  11, 0.64, -3],
    [340,  855, 95,  36, 0.78, 4],
    [198,  930, 148, 36, 0.88, 2],
    [95,   866, 160, 52, 0.86, 0],
    [1428, 858, 152, 78, 0.88, 16],
    [1445, 945, 190, 96, 0.74, 8],
    [1296, 839, 26,  10, 0.78, 0],
    [1480, 966, 38,  13, 0.86, 0],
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

// Dynamic per-frame carpet television light (J2 point 2: NO flat violet strip with an edge;
// 16 long thin tufts of short strokes 8..20 long x 1..2 high lying along each ray, drawn once in <symbol>s
// with GR.uid and placed with <use>, starting together at 1290,840 and opening to 700,740 and 640,1010.
// Near the set #92a8dc on #584770, half way #746291, far #572435 -> bare carpet #39111b between tufts).
export function carpetLight(polyPts, {
  lightBox = [520, 650, 1340, 995],
  scale = 1,
  tvGlow = 1,
  dense = 1,
  seed = 101,
  t = 0,
} = {}) {
  const glow = clamp(tvGlow, 0, 1.3);
  if (glow <= 0.02) return "";

  const mName = GR.moodNow().a;
  if (mName === "dinner" || mName === "morning" || mName === "kitchen") return "";

  const [lx0, ly0, lx1, ly1] = lightBox;
  const lw = Math.max(120, lx1 - lx0), lh = Math.max(100, ly1 - ly0);
  const d = absPoly(polyPts);
  const defs = [];

  const sx = lw / 845, sy = lh / 355;
  const mapX = (rx) => lx0 + (rx - 515) * sx;
  const mapY = (ry) => ly0 + (ry - 650) * sy;
  const sAvg = (sx + sy) * 0.5;

  // Build 4 reusable ray-aligned short-stroke <symbol>s (8..20 long, 1..2 high, tapered brush strokes)
  const strokeD = (x, y, L, H) => {
    const hw = L * 0.5, hh = H * 0.5;
    return `M${r1(x - hw)},${r1(y)}Q${r1(x)},${r1(y - hh)} ${r1(x + hw)},${r1(y)}Q${r1(x)},${r1(y + hh)} ${r1(x - hw)},${r1(y)}Z`;
  };
  const s0 = GR.uid("cs0"), s1 = GR.uid("cs1"), s2 = GR.uid("cs2"), sU = GR.uid("csu");
  defs.push(
    // Under-stroke cluster for #584770 near the set (soft overlapping strokes, 12..20 long, 1.8..2.4 high)
    `<symbol id="${sU}" overflow="visible"><path d="${
      strokeD(0, 0, 19 * sAvg, 2.3 * sAvg)
      + strokeD(9 * sAvg, -2.4 * sAvg, 15 * sAvg, 2.0 * sAvg)
      + strokeD(-8 * sAvg, 2.3 * sAvg, 14 * sAvg, 2.0 * sAvg)
    }"/></symbol>`,
    // Crisp ray-aligned 3-stroke cluster A (8..18 long, 1.2..1.8 high)
    `<symbol id="${s0}" overflow="visible"><path d="${
      strokeD(0, 0, 17 * sAvg, 1.6 * sAvg)
      + strokeD(8 * sAvg, -2.1 * sAvg, 12 * sAvg, 1.3 * sAvg)
      + strokeD(-7 * sAvg, 2.0 * sAvg, 10 * sAvg, 1.4 * sAvg)
    }"/></symbol>`,
    // Crisp ray-aligned 3-stroke cluster B (9..20 long, 1.1..1.9 high)
    `<symbol id="${s1}" overflow="visible"><path d="${
      strokeD(2 * sAvg, -0.6 * sAvg, 19 * sAvg, 1.8 * sAvg)
      + strokeD(-8 * sAvg, -2.4 * sAvg, 11 * sAvg, 1.2 * sAvg)
      + strokeD(10 * sAvg, 2.2 * sAvg, 13 * sAvg, 1.4 * sAvg)
    }"/></symbol>`,
    // Shorter dissolving 2-stroke cluster C (8..14 long, 1.0..1.5 high)
    `<symbol id="${s2}" overflow="visible"><path d="${
      strokeD(0, -0.8 * sAvg, 13 * sAvg, 1.4 * sAvg)
      + strokeD(7 * sAvg, 1.8 * sAvg, 9 * sAvg, 1.1 * sAvg)
    }"/></symbol>`
  );
  const syms = [s0, s1, s2];

  // Tight soft convergence mist ONLY right at the overlapping origin (1278,836) so valleys stay bare #39111b
  const origId = GR.uid("flor");
  const oxC = mapX(1278), oyC = mapY(836), oRx = 92 * sx, oRy = 44 * sy;
  defs.push(
    `<radialGradient id="${origId}" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="${r1(oRx)}" gradientTransform="translate(${r1(oxC)} ${r1(oyC)}) rotate(-6) scale(1 ${r3(oRy / (oRx || 1))})">`
    + `<stop offset="0" stop-color="${C_LIT_UNDER}" stop-opacity="${r3(0.46 * clamp(glow))}"/>`
    + `<stop offset="0.55" stop-color="${C_LIT_UNDER}" stop-opacity="${r3(0.20 * clamp(glow))}"/>`
    + `<stop offset="1" stop-color="${C_LIT_UNDER}" stop-opacity="0"/></radialGradient>`
  );
  let inner = `<rect x="${r1(oxC - oRx * 1.1)}" y="${r1(oyC - oRy * 1.4)}" width="${r1(oRx * 2.2)}" height="${r1(oRy * 2.8)}" fill="url(#${origId})"/>`;

  const dMul = clamp(dense, 0.8, 1.35);
  let gAll = "";

  for (let i = 0; i < LIGHT_TUFTS.length; i++) {
    const tf = LIGHT_TUFTS[i];
    const kBase = seed + i * 53.7;
    const ox = mapX(1290 + (hash(kBase + 1.1) - 0.5) * 14);
    const oy = mapY(tf.oy + (hash(kBase + 2.3) - 0.5) * 6);
    const tx = mapX(tf.tx + (hash(kBase + 3.7) - 0.5) * 14);
    const ty = mapY(tf.ty + (hash(kBase + 5.1) - 0.5) * 6);

    const dx = tx - ox, dy = ty - oy;
    const fullL = Math.hypot(dx, dy);
    const L = fullL * tf.len;
    const ang = Math.atan2(dy, dx) * (180 / Math.PI);
    const shim = Math.sin(t * 5.2 + tf.ph) * 4.5 * sAvg;

    let uUnder = "", uNear = "", uBridge = "", uMid = "", uFar = "";

    // 1. Soft #584770 under-tuft strokes near the set (u = 0.01..0.46), NO hard strip edge
    const nU = Math.round(9 * dMul * tf.w);
    for (let j = 0; j < nU; j++) {
      const k = kBase + 100 + j * 13.1;
      const u = lerp(0.01, 0.46, (j + 0.15 + 0.70 * hash(k + 1.7)) / nU);
      const px = u * L + shim * 0.5;
      const spread = lerp(2.2, 4.4, u / 0.46) * sy;
      const py = (hash(k + 4.3) - 0.5) * 2 * spread;
      uUnder += `<use href="#${sU}" x="${Math.round(px)}" y="${r1(py)}"/>`;
    }

    // 2. Ray-aligned short strokes from near (#92a8dc) -> bridge -> mid (#746291) -> far dissolving (#572435)
    const nS = Math.round(24 * dMul * (0.65 + 0.35 * tf.len));
    for (let j = 0; j < nS; j++) {
      const k = kBase + 300 + j * 17.9;
      // Non-uniform distribution: denser near the set, progressively sparser at the dissolving far end
      const raw = (j + 0.12 + 0.76 * hash(k + 1.3)) / nS;
      const u = Math.pow(raw, 1.18);
      if (u > 0.78 && hash(k + 9.7) > (1 - u) * 3.6) continue;

      const px = u * L + shim * (0.4 + 0.6 * u);
      // Keep tufts narrow so bare carpet #39111b stays clearly visible between adjacent tufts!
      const halfBand = lerp(2.0, 4.6, sm(0.05, 0.75, u)) * sy;
      const py = (hash(k + 5.1) - 0.5) * 2 * halfBand;
      const sym = u > 0.70 ? s2 : syms[Math.floor(hash(k + 7.3) * 2.99)];
      const tag = `<use href="#${sym}" x="${Math.round(px)}" y="${r1(py)}"/>`;

      const jitter = (hash(k + 11.3) - 0.5) * 0.11;
      const uc = u + jitter;
      if (uc < 0.32) uNear += tag;
      else if (uc < 0.46) uBridge += tag;
      else if (uc < 0.72) uMid += tag;
      else uFar += tag;
    }

    const opT = r3(clamp((0.88 + 0.10 * Math.sin(t * 6.4 + tf.ph)) * tf.w * glow, 0, 1));
    gAll += `<g transform="translate(${r1(ox)} ${r1(oy)}) rotate(${r1(ang)})" opacity="${opT}">`
      + (uUnder  ? `<g fill="${C_LIT_UNDER}" opacity="0.76">${uUnder}</g>` : "")
      + (uFar    ? `<g fill="${C_LIT_FAR}" opacity="0.88">${uFar}</g>` : "")
      + (uMid    ? `<g fill="${C_LIT_MID}" opacity="0.86">${uMid}</g>` : "")
      + (uBridge ? `<g fill="${C_LIT_BRIDGE}" opacity="0.88">${uBridge}</g>` : "")
      + (uNear   ? `<g fill="${C_LIT_NEAR}" opacity="0.92">${uNear}</g>` : "")
      + `</g>`;
  }

  inner += gAll;
  const clipId = GR.uid("fllc");
  return `<defs>${defs.join("")}<clipPath id="${clipId}"><path d="${d}"/></clipPath></defs><g clip-path="url(#${clipId})">${inner}</g>`;
}

export function rustCarpet(polyPts, opts = {}) {
  return carpetBase(polyPts, opts) + carpetLight(polyPts, opts);
}
