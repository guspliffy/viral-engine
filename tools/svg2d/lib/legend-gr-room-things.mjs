// Job E: Small things (lace doily, wedding frame, walnut dresser, wicker sewing basket) & rear dining table.
// Matches storyboards/series/legend/green-ribbon/design/ref/s3-room.jpg & TASK-ROOM-2.md.
// Pure deterministic SVG (no Math.random, no clock, no bitmaps). Repeats use <symbol> + <use> with GR.uid.
import * as GR from "./legend-gr-look.mjs";

const { M, E, INK, mix, lerp, hash, clamp, r1, swell } = GR;
const P = (x, y) => `${r1(x)},${r1(y)}`;
const jit = (s, a = 1) => (hash(s) * 2 - 1) * a;
const rimCol = () => GR.moodRim();
const opA = (a) => (a >= 0.995 ? "" : ` opacity="${Math.round(clamp(a) * 100) / 100}"`);
const fill = (d, c, a = 1) => (!d || a <= 0.005 ? "" : `<path d="${d}" fill="${c}"${opA(a)}/>`);
const stroke = (d, c, w, a = 1) =>
  (!d || a <= 0.005 || w < 0.15 ? "" : `<path d="${d}" fill="none" stroke="${c}" stroke-width="${r1(w)}" stroke-linecap="round" stroke-linejoin="round"${opA(a)}/>`);

function absPoly(pts, closed = true) {
  if (!pts.length) return "";
  let d = `M${P(pts[0][0], pts[0][1])}`;
  for (let i = 1; i < pts.length; i++) d += `L${P(pts[i][0], pts[i][1])}`;
  return closed ? d + "Z" : d;
}

function absCurve(pts, closed = true) {
  const N = pts.length;
  if (N < 3) return absPoly(pts, closed);
  const at = (i) => (closed ? pts[(i + N) % N] : pts[clamp(i, 0, N - 1)]);
  const T = (i) => { const a = at(i - 1), b = at(i + 1); return [(b[0] - a[0]) / 6, (b[1] - a[1]) / 6]; };
  let d = `M${P(pts[0][0], pts[0][1])}`;
  const end = closed ? N : N - 1;
  for (let i = 0; i < end; i++) {
    const q = at(i), p = at(i + 1), a = T(i), b = T(i + 1);
    d += `C${P(q[0] + a[0], q[1] + a[1])} ${P(p[0] - b[0], p[1] - b[1])} ${P(p[0], p[1])}`;
  }
  return closed ? d + "Z" : d;
}

function ovalD(cx, cy, rx, ry = rx) {
  return `M${P(cx - rx, cy)}C${P(cx - rx, cy - ry * 0.56)} ${P(cx - rx * 0.56, cy - ry)} ${P(cx, cy - ry)}C${P(cx + rx * 0.56, cy - ry)} ${P(cx + rx, cy - ry * 0.56)} ${P(cx + rx, cy)}C${P(cx + rx, cy + ry * 0.56)} ${P(cx + rx * 0.56, cy + ry)} ${P(cx, cy + ry)}C${P(cx - rx * 0.56, cy + ry)} ${P(cx - rx, cy + ry * 0.56)} ${P(cx - rx, cy)}Z`;
}

function lens(ax, ay, bx, by, w, bend = 0) {
  const dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
  const mx = (ax + bx) * 0.5, my = (ay + by) * 0.5;
  return `M${P(ax, ay)}Q${P(mx + nx * (bend + w), my + ny * (bend + w))} ${P(bx, by)}Q${P(mx + nx * (bend - w), my + ny * (bend - w))} ${P(ax, ay)}Z`;
}

function clipTo(d, inner) {
  if (!d || !inner) return "";
  const id = GR.uid("clE");
  return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`;
}

function inked(d, col, w = 3.2, inner = "", sh = [-1.2, 1.3]) {
  if (!d) return "";
  const shInk = `<path d="${d}" fill="${INK}" stroke="${INK}" stroke-width="${r1(w)}" stroke-linejoin="round" transform="translate(${r1(sh[0])} ${r1(sh[1])})"/>`;
  if (!inner) return shInk + `<path d="${d}" fill="${col}" stroke="${INK}" stroke-width="${r1(w * 0.84)}" stroke-linejoin="round"/>`;
  return shInk + `<path d="${d}" fill="${col}"/>` + clipTo(d, inner) + `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${r1(w * 0.86)}" stroke-linejoin="round"/>`;
}

function woodGrain(x0, y0, x1, y1, { n = 14, seed = 5, vert = false, colD = M.walnutD, colL = M.walnutL, scale = 1 } = {}) {
  let dk = "", lt = "";
  for (let i = 0; i < n; i++) {
    const h1 = hash(seed + i * 3.3), h2 = hash(seed + i * 7.1), h3 = hash(seed + i * 11.9);
    if (vert) {
      const gx = lerp(x0 + 2 * scale, x1 - 2 * scale, (i + 0.2 + 0.6 * h1) / n);
      const ya = lerp(y0, y1, h2 * 0.4), yb = lerp(ya + 18 * scale, y1, 0.45 + 0.55 * h3);
      const d = `M${P(gx, ya)}Q${P(gx + jit(seed + i, 2.2 * scale), (ya + yb) * 0.5)} ${P(gx + jit(seed + i + 5, 1.4 * scale), yb)}`;
      if (i % 4 === 0) lt += d; else dk += d;
    } else {
      const gy = lerp(y0 + 2 * scale, y1 - 2 * scale, (i + 0.2 + 0.6 * h1) / n);
      const xa = lerp(x0, x1, h2 * 0.35), xb = lerp(xa + 30 * scale, x1, 0.45 + 0.55 * h3);
      const d = `M${P(xa, gy)}Q${P((xa + xb) * 0.5, gy + jit(seed + i, 2.2 * scale))} ${P(xb, gy + jit(seed + i + 5, 1.2 * scale))}`;
      if (i % 4 === 0) lt += d; else dk += d;
    }
  }
  return stroke(dk, mix(colD, E.black, 0.52), 1.35 * scale, 0.72)
    + stroke(lt, mix(colL, colD, 0.35), 1.05 * scale, 0.36);
}

// ================================================================
// 1. CROCHETED LACE DOILY (antique ecru, dense floral openwork holes, picot scallops)
// ================================================================
export function laceDoily(cx, yTop, w, h, { scale = 1, tvGlow = 1, archTop = false, seed = 201 } = {}) {
  const half = w * 0.5;
  const lobes = 11;
  const pts = [];
  if (archTop) {
    for (let i = 0; i <= 8; i++) {
      const u = i / 8;
      pts.push([cx - half * 0.96 + w * 0.96 * u, yTop - Math.sin(u * Math.PI) * 6 * scale]);
    }
  } else {
    pts.push([cx - half, yTop], [cx + half, yTop]);
  }
  for (let i = lobes; i >= 0; i--) {
    const u = i / lobes;
    const t = Math.abs(u - 0.5) * 2;
    const env = Math.pow(1 - t * 0.88, 0.82);
    const px = cx + (u - 0.5) * w;
    const py = yTop + 5 * scale + (h - 5 * scale) * env;
    pts.push([px, py]);
    if (i > 0) {
      const um = (i - 0.5) / lobes;
      const tm = Math.abs(um - 0.5) * 2;
      const envm = Math.pow(1 - tm * 0.88, 0.82);
      pts.push([cx + (um - 0.5) * w, yTop + 5 * scale + (h - 5 * scale) * envm - 6.2 * scale * (0.4 + 0.6 * envm)]);
    }
  }
  const bodyD = absCurve(pts);

  // Dense authentic crochet cutwork: fine mesh grid + central floral medallion + scallop eyelets
  let holes = "", threads = "";
  const rows = [
    { yFrac: 0.14, n: 13, r: 1.8, span: 0.90 },
    { yFrac: 0.29, n: 11, r: 2.3, span: 0.78 },
    { yFrac: 0.45, n: 8, r: 2.5, span: 0.62 },
    { yFrac: 0.62, n: 5, r: 2.4, span: 0.42 },
    { yFrac: 0.78, n: 3, r: 2.0, span: 0.22 },
  ];
  for (const row of rows) {
    for (let j = 0; j < row.n; j++) {
      const u = row.n === 1 ? 0.5 : j / (row.n - 1);
      const t = Math.abs(u - 0.5) * 2;
      const hx = cx + (u - 0.5) * w * row.span;
      const hy = yTop + h * row.yFrac * (1 - t * 0.20);
      const hr = row.r * scale;
      holes += ovalD(hx, hy, hr * 1.05, hr * 0.86);
      if (row.yFrac > 0.2 && row.yFrac < 0.72) {
        holes += ovalD(hx + hr * 1.45, hy + hr * 0.95, hr * 0.52, hr * 0.46);
      }
    }
  }
  // Central crochet rosette eyelets
  const my = yTop + h * 0.42;
  for (let p = 0; p < 6; p++) {
    const a = (p / 6) * Math.PI * 2;
    holes += ovalD(cx + Math.cos(a) * 8.2 * scale, my + Math.sin(a) * 6.5 * scale, 1.8 * scale, 1.6 * scale);
  }
  // Fine crocheted thread ribs radiating into every scallop
  for (let i = 1; i < lobes; i++) {
    const u = i / lobes;
    const t = Math.abs(u - 0.5) * 2;
    const tx = cx + (u - 0.5) * w * 0.88;
    const ty = yTop + 5 * scale + (h - 8 * scale) * Math.pow(1 - t * 0.88, 0.82);
    threads += `M${P(cx + (u - 0.5) * w * 0.84, yTop + 2 * scale)}Q${P(tx, yTop + (ty - yTop) * 0.55)} ${P(tx, ty)}`;
  }

  // Warm antique ecru (harmonized with TV-night room, NOT stark white!)
  const ecruBase = mix(M.linenS, M.chairL, 0.16);
  const ecruMid = mix(ecruBase, M.walnut, 0.24);
  const ecruShade = mix(ecruMid, INK, 0.36);
  const ecruLit = mix(M.linen, M.chairL, 0.14);
  const eo = `${bodyD}${holes}`;
  const lid = GR.uid("ldo");
  return `<defs><symbol id="${lid}" overflow="visible"><path d="${eo}" fill-rule="evenodd"/></symbol></defs>`
    + `<use href="#${lid}" fill="${E.black}" transform="translate(${r1(-1.4 * scale)} ${r1(3.4 * scale)})" opacity="0.72"/>`
    + `<use href="#${lid}" fill="${ecruMid}"/>`
    + clipTo(bodyD,
      fill(absPoly([[cx - half - 4, yTop - 2], [cx - half * 0.08, yTop - 2], [cx - half * 0.08, yTop + h + 6], [cx - half - 4, yTop + h + 6]]), ecruShade, 0.42)
      + `<use href="#${lid}" fill="${ecruLit}" transform="translate(${r1(w * 0.04)} ${r1(-1.0 * scale)})" opacity="0.46"/>`
      + stroke(threads, ecruShade, 1.0 * scale, 0.65)
      + stroke(`M${P(cx - half, yTop + 2 * scale)}L${P(cx + half, yTop + 2 * scale)}`, ecruLit, 1.3 * scale, 0.55))
    + `<path d="${holes}" fill="none" stroke="${INK}" stroke-width="${r1(0.85 * scale)}" opacity="0.78"/>`
    + stroke(bodyD, INK, 1.75 * scale, 0.92)
    + swell([[cx + half * 0.35, yTop + h * 0.72], [cx + half * 0.94, yTop + h * 0.20]], 1.4 * scale, mix(ecruLit, rimCol(), 0.42), 0.42 * tvGlow);
}

// ================================================================
// 2. CARVED GOLD WEDDING FRAME (antique bronze-gold, vintage sepia portrait, red-haired Nell, green ribbon #1f5a48)
// ================================================================
export function weddingFrame({ x = 25, y = 264, w = 162, h = 191, scale = 1, tvGlow = 1, photoFaces = "" } = {}) {
  // Exact leaning corners from TASK-ROOM-2.md: TL 28,280 · TR 158,290 · BR 185,452 · BL 58,455 ; crown 95,270 ; bouquet 110,418
  const TL = [x + w * 0.019, y + h * 0.084];
  const TR = [x + w * 0.821, y + h * 0.136];
  const BR = [x + w * 0.988, y + h * 0.984];
  const BL = [x + w * 0.204, y + h * 1.000];
  const qPt = (u, v) => [
    lerp(lerp(TL[0], TR[0], u), lerp(BL[0], BR[0], u), v),
    lerp(lerp(TL[1], TR[1], u), lerp(BL[1], BR[1], u), v),
  ];

  // Antique darkened bronze-gold matching s3-room.jpg (not bright yellow!)
  const goldBase = mix(M.frameGold, M.frameGoldS, 0.38);
  const goldDark = mix(M.frameGoldS, E.black, 0.52);
  const goldLit = mix(M.frameGoldL, M.frameGold, 0.26);
  const goldHi = mix(E.goldL, M.frameGoldL, 0.45);
  const goldRim = mix(goldHi, rimCol(), 0.40 * tvGlow);

  // Fine tight carved baroque scroll/leaf symbol integrated into the 14px rail
  const leafId = GR.uid("frLeaf");
  const cornerId = GR.uid("frCorn");
  const defs = `<defs>`
    + `<symbol id="${leafId}" viewBox="-12 -6 24 12" overflow="visible">`
    + `<path d="M-11,1C-7,-5 1,-5 7,-2C10,0 11,-1 11,1C7,4 0,4 -6,2C-9,1 -10,3 -11,1Z" fill="${goldLit}" stroke="${goldDark}" stroke-width="1.2"/>`
    + `<path d="M-8,1C-3,-2 3,-2 8,1" fill="none" stroke="${goldDark}" stroke-width="1.15" stroke-linecap="round"/>`
    + `<path d="M-4,-2C0,-3.5 4,-3 7,-1" fill="none" stroke="${goldHi}" stroke-width="0.85" opacity="0.72"/>`
    + `</symbol>`
    + `<symbol id="${cornerId}" viewBox="-14 -14 28 28" overflow="visible">`
    + `<path d="M-10,8C-12,0 -9,-10 0,-11C8,-11 11,-6 9,-2C5,-5 0,-4 -3,0C-5,3 -4,7 -10,8Z" fill="${goldBase}" stroke="${INK}" stroke-width="1.5"/>`
    + `<path d="M-7,5C-8,-1 -5,-7 1,-7C5,-7 7,-5 6,-2" fill="none" stroke="${goldLit}" stroke-width="1.4" stroke-linecap="round"/>`
    + `<path d="M-5,3C-5,-1 -3,-4 1,-4" fill="none" stroke="${goldDark}" stroke-width="1.2" stroke-linecap="round"/>`
    + `</symbol></defs>`;

  const outerPts = [
    qPt(-0.03, -0.015), qPt(0.18, -0.02), qPt(0.37, -0.035), qPt(0.51, -0.088),
    qPt(0.65, -0.03), qPt(0.84, -0.015), qPt(1.03, -0.01),
    qPt(1.02, 0.25), qPt(1.01, 0.50), qPt(1.02, 0.76), qPt(1.025, 1.01),
    qPt(0.76, 1.015), qPt(0.50, 1.005), qPt(0.24, 1.015), qPt(-0.025, 1.01),
    qPt(-0.02, 0.74), qPt(-0.01, 0.50), qPt(-0.02, 0.24),
  ];
  const outerD = absCurve(outerPts);
  const bu = 14 * scale / (w * 0.80), bv = 14 * scale / (h * 0.90);
  const innPts = [qPt(bu, bv), qPt(1 - bu, bv), qPt(1 - bu, 1 - bv), qPt(bu, 1 - bv)];
  const innD = absPoly(innPts);
  const midPts = [qPt(bu * 0.55, bv * 0.55), qPt(1 - bu * 0.55, bv * 0.55), qPt(1 - bu * 0.55, 1 - bv * 0.55), qPt(bu * 0.55, 1 - bv * 0.55)];

  const depthSide = absPoly([
    [TL[0] - 8 * scale, TL[1] + 2 * scale], TL, BL, [BL[0] - 9 * scale, BL[1] + 2 * scale],
  ]);
  const wallShadow = absPoly([
    [TL[0] - 13 * scale, TL[1] + 6 * scale], TR, [BR[0] + 5 * scale, BR[1] + 4 * scale], [BL[0] - 12 * scale, BL[1] + 4 * scale],
  ]);

  let carvings = "";
  const placeRail = (a, b, count, flip = 1) => {
    const ang = Math.atan2(b[1] - a[1], b[0] - a[0]) * (180 / Math.PI);
    for (let i = 0; i < count; i++) {
      const t = (i + 0.5) / count;
      const px = lerp(a[0], b[0], t), py = lerp(a[1], b[1], t);
      const sz = 0.56 * scale;
      carvings += `<use href="#${leafId}" x="-12" y="-6" width="24" height="12" transform="translate(${r1(px)} ${r1(py)}) rotate(${r1(ang)}) scale(${r1(sz)} ${r1(sz * flip)})"/>`;
    }
  };
  placeRail(qPt(0.14, 0.04), qPt(0.41, 0.04), 3, 1);
  placeRail(qPt(0.60, 0.04), qPt(0.86, 0.04), 3, 1);
  placeRail(qPt(0.14, 0.96), qPt(0.86, 0.96), 6, -1);
  placeRail(qPt(0.045, 0.14), qPt(0.045, 0.86), 7, -1);
  placeRail(qPt(0.955, 0.14), qPt(0.955, 0.86), 7, 1);
  const cSz = 0.68 * scale;
  carvings += `<use href="#${cornerId}" x="-14" y="-14" width="28" height="28" transform="translate(${r1(TL[0] + 4 * scale)} ${r1(TL[1] + 4 * scale)}) rotate(8) scale(${r1(cSz)})"/>`
    + `<use href="#${cornerId}" x="-14" y="-14" width="28" height="28" transform="translate(${r1(TR[0] - 3 * scale)} ${r1(TR[1] + 4 * scale)}) rotate(96) scale(${r1(cSz)})"/>`
    + `<use href="#${cornerId}" x="-14" y="-14" width="28" height="28" transform="translate(${r1(BR[0] - 4 * scale)} ${r1(BR[1] - 4 * scale)}) rotate(185) scale(${r1(cSz)})"/>`
    + `<use href="#${cornerId}" x="-14" y="-14" width="28" height="28" transform="translate(${r1(BL[0] + 5 * scale)} ${r1(BL[1] - 4 * scale)}) rotate(-82) scale(${r1(cSz)})"/>`;

  // Graceful low-relief foliate crown crest at (95, 270)
  const cr = qPt(0.51, -0.088);
  const crownD = absCurve([
    [cr[0] - 22 * scale, cr[1] + 15 * scale], [cr[0] - 13 * scale, cr[1] + 6 * scale],
    [cr[0] - 5 * scale, cr[1] + 4 * scale], [cr[0], cr[1] - 2 * scale],
    [cr[0] + 6 * scale, cr[1] + 4 * scale], [cr[0] + 14 * scale, cr[1] + 6 * scale],
    [cr[0] + 22 * scale, cr[1] + 16 * scale], [cr[0], cr[1] + 17 * scale],
  ]);
  const crownSvg = inked(crownD, goldBase, 2.0 * scale,
    fill(ovalD(cr[0], cr[1] + 6 * scale, 5.5 * scale, 5 * scale), goldLit, 0.78)
    + stroke(`M${P(cr[0] - 15 * scale, cr[1] + 12 * scale)}Q${P(cr[0], cr[1] + 3 * scale)} ${P(cr[0] + 15 * scale, cr[1] + 13 * scale)}`, goldDark, 1.5 * scale, 0.85)
    + stroke(`M${P(cr[0] - 3 * scale, cr[1] + 2 * scale)}Q${P(cr[0] + 9 * scale, cr[1] + 6 * scale)} ${P(cr[0] + 16 * scale, cr[1] + 13 * scale)}`, goldRim, 1.2 * scale, 0.72));

  // Vintage sepia-warm wedding photograph (matches s3-room.jpg tonal mood + red-haired Nell + #1f5a48 green bouquet ribbon)
  const pPt = (u, v) => qPt(lerp(bu, 1 - bu, u), lerp(bv, 1 - bv, v));
  const bgCol = mix(M.walnut, M.linenS, 0.16);
  const bgDark = mix(M.walnutD, E.black, 0.56);
  const skinJ = mix(M.jackSkin, M.walnut, 0.34);
  const skinN = mix(M.linenS, M.jackSkin, 0.34);
  const gownCol = mix(M.linenS, M.chairL, 0.14);
  const gownHi = mix(M.linen, M.chairL, 0.12);
  const gownSh = mix(M.walnut, M.linenS, 0.32);
  const nellRed = mix(M.cop, M.copS, 0.30);
  const nellRedS = mix(M.copS, M.copD, 0.35);
  const nellRedL = mix(M.copB, M.copL, 0.35);

  let portrait = `<path d="${innD}" fill="${bgCol}"/>`
    + fill(ovalD(...pPt(0.50, 0.45), w * 0.38, h * 0.38), mix(bgCol, M.linenS, 0.18), 0.42)
    + fill(absPoly([pPt(0, 0), pPt(1, 0), pPt(1, 0.24), pPt(0, 0.24)]), bgDark, 0.62)
    + fill(absPoly([pPt(0, 0), pPt(0.16, 0), pPt(0.16, 1), pPt(0, 1)]), bgDark, 0.46)
    + fill(absPoly([pPt(0.84, 0), pPt(1, 0), pPt(1, 1), pPt(0.84, 1)]), bgDark, 0.42);

  if (photoFaces) {
    portrait += photoFaces;
  } else {
    // JACK (left): refined 1960s proportions, black formal suit, warm vintage cream shirt, black silk tie
    const jSuit = absCurve([
      pPt(-0.04, 1.04), pPt(0.04, 0.58), pPt(0.19, 0.48), pPt(0.34, 0.45),
      pPt(0.49, 0.52), pPt(0.54, 0.76), pPt(0.52, 1.04),
    ]);
    const jShirt = absPoly([pPt(0.26, 0.46), pPt(0.39, 0.46), pPt(0.35, 0.69), pPt(0.30, 0.69)]);
    const jTie = absPoly([pPt(0.315, 0.48), pPt(0.35, 0.48), pPt(0.36, 0.68), pPt(0.33, 0.71), pPt(0.305, 0.68)]);
    const jHead = absCurve([
      pPt(0.24, 0.27), pPt(0.28, 0.18), pPt(0.37, 0.19), pPt(0.41, 0.29),
      pPt(0.39, 0.39), pPt(0.33, 0.43), pPt(0.26, 0.39),
    ]);
    const jHair = absCurve([
      pPt(0.23, 0.30), pPt(0.22, 0.21), pPt(0.29, 0.15), pPt(0.40, 0.17),
      pPt(0.43, 0.25), pPt(0.40, 0.27), pPt(0.36, 0.22), pPt(0.27, 0.23),
    ]);
    portrait += inked(jSuit, M.suitS, 1.5 * scale,
      stroke(absPoly([pPt(0.24, 0.48), pPt(0.31, 0.69), pPt(0.40, 0.49)], false), M.suitL, 1.3 * scale, 0.65)
      + stroke(`M${P(...pPt(0.16, 0.62))}L${P(...pPt(0.12, 0.98))}`, M.suitL, 1.1 * scale, 0.4)
      + fill(absPoly([pPt(0.14, 0.65), pPt(0.21, 0.65), pPt(0.20, 0.68), pPt(0.14, 0.68)]), gownCol, 0.82))
      + fill(jShirt, gownHi, 0.92)
      + fill(jTie, E.black, 0.96)
      + fill(absPoly([pPt(0.29, 0.40), pPt(0.36, 0.40), pPt(0.37, 0.48), pPt(0.28, 0.48)]), mix(skinJ, INK, 0.22), 1)
      + inked(jHead, skinJ, 1.25 * scale,
        fill(absPoly([pPt(0.24, 0.20), pPt(0.30, 0.20), pPt(0.30, 0.44), pPt(0.24, 0.44)]), mix(skinJ, INK, 0.26), 0.48))
      + inked(jHair, M.jackHairS, 1.1 * scale, stroke(absPoly([pPt(0.27, 0.19), pPt(0.37, 0.19)], false), M.jackHairL, 1.0 * scale, 0.52))
      + stroke(absPoly([pPt(0.28, 0.28), pPt(0.31, 0.28)], false), INK, 1.15 * scale, 0.9)
      + stroke(absPoly([pPt(0.35, 0.28), pPt(0.38, 0.28)], false), INK, 1.15 * scale, 0.9)
      + stroke(`M${P(...pPt(0.33, 0.30))}L${P(...pPt(0.335, 0.345))}M${P(...pPt(0.30, 0.375))}Q${P(...pPt(0.335, 0.398))} ${P(...pPt(0.37, 0.372))}`, INK, 1.0 * scale, 0.85);

    // NELL (right): tulle bridal veil, vivid RED hair, BARE neck, vintage cream satin gown
    const veilBack = absCurve([
      pPt(0.56, 0.24), pPt(0.76, 0.23), pPt(0.91, 0.46), pPt(0.95, 0.85), pPt(0.51, 0.83),
    ]);
    const nHairBack = absCurve([
      pPt(0.55, 0.33), pPt(0.65, 0.24), pPt(0.78, 0.28), pPt(0.83, 0.47),
      pPt(0.80, 0.58), pPt(0.55, 0.56), pPt(0.52, 0.44),
    ]);
    const nDress = absCurve([
      pPt(0.46, 1.04), pPt(0.50, 0.65), pPt(0.59, 0.59), pPt(0.75, 0.60),
      pPt(0.87, 0.72), pPt(0.92, 1.04),
    ]);
    const nNeck = absPoly([pPt(0.62, 0.47), pPt(0.70, 0.47), pPt(0.72, 0.61), pPt(0.60, 0.61)]);
    const nHead = absCurve([
      pPt(0.58, 0.36), pPt(0.62, 0.28), pPt(0.71, 0.29), pPt(0.75, 0.38),
      pPt(0.72, 0.47), pPt(0.66, 0.50), pPt(0.59, 0.46),
    ]);
    const nHairTop = absCurve([
      pPt(0.57, 0.39), pPt(0.58, 0.29), pPt(0.66, 0.25), pPt(0.76, 0.30),
      pPt(0.77, 0.42), pPt(0.72, 0.36), pPt(0.67, 0.32), pPt(0.60, 0.34),
    ]);
    portrait += fill(veilBack, gownCol, 0.58)
      + stroke(absCurve([pPt(0.76, 0.25), pPt(0.89, 0.47), pPt(0.92, 0.82)], false), gownHi, 1.3 * scale, 0.72)
      + inked(nHairBack, nellRedS, 1.2 * scale,
        fill(absCurve([pPt(0.59, 0.29), pPt(0.76, 0.32), pPt(0.79, 0.54), pPt(0.58, 0.53)]), nellRed, 0.90))
      + inked(nDress, gownCol, 1.35 * scale,
        fill(absPoly([pPt(0.46, 0.60), pPt(0.60, 0.60), pPt(0.56, 1.04), pPt(0.46, 1.04)]), gownSh, 0.36)
        + stroke(absCurve([pPt(0.58, 0.61), pPt(0.66, 0.66), pPt(0.76, 0.61)], false), gownSh, 1.3 * scale, 0.88)
        + stroke(`M${P(...pPt(0.57, 0.72))}L${P(...pPt(0.54, 0.98))}M${P(...pPt(0.78, 0.72))}L${P(...pPt(0.83, 0.98))}`, gownSh, 1.2 * scale, 0.68))
      + fill(nNeck, skinN, 1) // explicitly BARE neck
      + inked(nHead, skinN, 1.2 * scale)
      + inked(nHairTop, nellRed, 1.1 * scale,
        stroke(absCurve([pPt(0.61, 0.29), pPt(0.68, 0.28), pPt(0.74, 0.33)], false), nellRedL, 1.2 * scale, 0.85))
      + stroke(absCurve([pPt(0.60, 0.26), pPt(0.67, 0.23), pPt(0.74, 0.27)], false), gownHi, 1.9 * scale, 0.92)
      + stroke(absPoly([pPt(0.615, 0.37), pPt(0.64, 0.37)], false), INK, 1.05 * scale, 0.9)
      + stroke(absPoly([pPt(0.68, 0.37), pPt(0.705, 0.37)], false), INK, 1.05 * scale, 0.9)
      + stroke(`M${P(...pPt(0.635, 0.435))}Q${P(...pPt(0.66, 0.455))} ${P(...pPt(0.695, 0.435))}`, M.nellLip, 1.1 * scale, 0.88);

    // WHITE BOUQUET at (110, 418) + ONE long GREEN ribbon (#1f5a48) running down out of the picture
    const bq = pPt(0.47, 0.82);
    const ribA = pPt(0.47, 0.86), ribB = pPt(0.43, 0.93), ribC = pPt(0.50, 0.99), ribD = pPt(0.46, 1.07);
    const ribDPath = `M${P(ribA[0] - 2.3 * scale, ribA[1])}C${P(ribB[0] - 2.6 * scale, ribB[1])} ${P(ribC[0] - 2.6 * scale, ribC[1])} ${P(ribD[0] - 2.8 * scale, ribD[1])}L${P(ribD[0] + 2.8 * scale, ribD[1])}C${P(ribC[0] + 2.6 * scale, ribC[1])} ${P(ribB[0] + 2.6 * scale, ribB[1])} ${P(ribA[0] + 2.3 * scale, ribA[1])}Z`;
    portrait += inked(ribDPath, "#1f5a48", 1.2 * scale,
      stroke(`M${P(ribA[0] + 0.5 * scale, ribA[1])}C${P(ribB[0] + 0.7 * scale, ribB[1])} ${P(ribC[0] + 0.7 * scale, ribC[1])} ${P(ribD[0] + 0.7 * scale, ribD[1])}`, "#347d64", 1.1 * scale, 0.82));
    const blooms = [
      [-9, 2, 4.4], [9, 1, 4.4], [-5, -6, 4.6], [5, -6, 4.5],
      [-4, 5, 4.2], [4, 5, 4.2], [0, -1, 5.2], [0, -8.5, 3.8], [-10, -4, 3.6], [10, -3, 3.6],
    ];
    for (const [dx, dy, rr] of blooms) {
      const fx = bq[0] + dx * scale, fy = bq[1] + dy * scale;
      portrait += inked(ovalD(fx, fy, rr * scale, rr * 0.88 * scale), gownHi, 1.0 * scale,
        stroke(ovalD(fx + 0.3 * scale, fy, rr * 0.45 * scale, rr * 0.4 * scale), gownSh, 0.8 * scale, 0.72));
    }
  }
  portrait += fill(lens(...pPt(0.10, 0.88), ...pPt(0.86, 0.16), 4.5 * scale), E.tvL, 0.11 * tvGlow)
    + fill(lens(...pPt(0.28, 0.92), ...pPt(0.92, 0.34), 2.0 * scale), E.tvL, 0.08 * tvGlow);

  const frameInner = fill(absPoly([TL, TR, innPts[1], innPts[0]]), goldLit, 0.28)
    + fill(absPoly([innPts[3], innPts[2], BR, BL]), goldDark, 0.58)
    + fill(absPoly([TL, innPts[0], innPts[3], BL]), goldDark, 0.38)
    + stroke(absPoly(midPts), goldDark, 2.0 * scale, 0.82)
    + carvings
    + stroke(innD, goldLit, 2.0 * scale, 0.72);

  return defs
    + fill(wallShadow, E.black, 0.62)
    + inked(depthSide, goldDark, 2.4 * scale)
    + inked(outerD, goldBase, 3.0 * scale, frameInner, [-1.8 * scale, 2.0 * scale])
    + crownSvg
    + clipTo(innD, portrait)
    + stroke(innD, INK, 2.2 * scale, 0.94)
    + swell([TR, BR], 2.0 * scale, goldRim, 0.54 * tvGlow);
}

// ================================================================
// 3. WALNUT CHEST OF DRAWERS (dark aged walnut grain, moldings, antique brass knobs, crocheted lace)
// ================================================================
export function walnutDresser({ x0 = -360, x1 = 240, xSide = 264, yTop = 453, yBot = 860, scale = 1, tvGlow = 1 } = {}) {
  const wallDark = mix(M.walnutD, E.black, 0.48);
  const woodMid = mix(M.walnutD, M.walnut, 0.34);
  const woodFace = mix(M.walnutD, M.walnut, 0.46);
  const woodHi = mix(M.walnut, M.walnutL, 0.35);

  // Reusable turned antique bronze-brass knob symbol (diameter 18 -> r = 9)
  const knobId = GR.uid("drKnob");
  const brMid = mix(M.frameGold, M.frameGoldS, 0.32);
  const brDark = mix(M.frameGoldS, E.black, 0.44);
  const brLit = mix(M.frameGoldL, M.frameGold, 0.24);
  const defs = `<defs><symbol id="${knobId}" viewBox="-14 -14 28 28" overflow="visible">`
    + `<path d="${ovalD(-1.4, 2.6, 9.2, 9.2)}" fill="${E.black}" opacity="0.72"/>`
    + `<path d="${ovalD(0, 0, 10.0, 10.0)}" fill="${brDark}" stroke="${INK}" stroke-width="1.7"/>`
    + `<path d="${ovalD(0.3, -0.3, 8.2, 8.2)}" fill="${brMid}" stroke="${INK}" stroke-width="1.8"/>`
    + `<path d="${ovalD(-2.0, 2.0, 5.8, 5.8)}" fill="${brDark}" opacity="0.62"/>`
    + `<path d="${ovalD(2.2, -2.2, 3.6, 3.2)}" fill="${brLit}" opacity="0.82"/>`
    + `<path d="${ovalD(3.4, -2.8, 1.5, 1.3)}" fill="${E.goldL}" opacity="0.88"/>`
    + `<path d="M4.8,-4.8Q8.2,-0.5 4.6,4.8" fill="none" stroke="${mix(brLit, rimCol(), 0.45 * tvGlow)}" stroke-width="1.3" stroke-linecap="round" opacity="${r1(0.28 + 0.48 * tvGlow)}"/>`
    + `</symbol></defs>`;

  const xCorniceR = x1 + 10 * scale; // 250
  const xCornerL = x1 - 212 * scale; // 28
  const ySlab = yTop + 5 * scale;    // 458
  const yRail1 = yTop + 122 * scale; // 575
  const yRail2 = yTop + 207 * scale; // 660
  const yRail3 = yTop + 318 * scale; // 771
  const yApron = yBot - 16 * scale;  // 844

  const footL = inked(absPoly([
    [xCornerL - 16 * scale, yApron - 6 * scale], [xCornerL + 18 * scale, yApron - 6 * scale],
    [xCornerL + 11 * scale, yBot + 36 * scale], [xCornerL - 11 * scale, yBot + 36 * scale],
  ]), wallDark, 2.6 * scale, woodGrain(xCornerL - 16 * scale, yApron, xCornerL + 18 * scale, yBot + 36 * scale, { n: 5, vert: true, seed: 111, scale }));

  const sideR = [[x1, ySlab + 12 * scale], [xSide, ySlab + 4 * scale], [xSide, yBot - 20 * scale], [x1, yBot]];
  const frontPts = [[x0, ySlab + 10 * scale], [x1, ySlab + 10 * scale], [x1, yApron + 12 * scale], [x0, yApron + 12 * scale]];
  const leftSidePts = [[x0, ySlab + 10 * scale], [xCornerL, ySlab + 10 * scale], [xCornerL, yApron + 12 * scale], [x0, yApron + 12 * scale]];

  const dBounds = [
    [ySlab + 24 * scale, yRail1 - 6 * scale, yTop + 82 * scale],  // drawer 1: knob at 535
    [yRail1 + 6 * scale, yRail2 - 6 * scale, yTop + 167 * scale], // drawer 2: knob at 620
    [yRail2 + 6 * scale, yRail3 - 6 * scale, yTop + 260 * scale], // drawer 3: behind basket
  ];
  let frontDetail = woodGrain(xCornerL, ySlab + 12 * scale, x1, yApron, { n: 16, seed: 121, scale })
    + fill(absPoly(leftSidePts), wallDark, 0.72)
    + woodGrain(x0, ySlab + 14 * scale, xCornerL, yApron, { n: 10, vert: true, seed: 129, scale })
    + stroke(`M${P(xCornerL, ySlab + 12 * scale)}L${P(xCornerL, yApron + 10 * scale)}`, INK, 2.6 * scale, 0.94)
    + stroke(`M${P(xCornerL + 3.2 * scale, ySlab + 14 * scale)}L${P(xCornerL + 3.2 * scale, yApron + 8 * scale)}`, woodHi, 1.3 * scale, 0.32)
    + fill(absPoly([[x1 - 54 * scale, ySlab + 10 * scale], [x1, ySlab + 10 * scale], [x1, yApron + 12 * scale], [x1 - 54 * scale, yApron + 12 * scale]]), E.black, 0.52)
    + fill(absPoly([[x1 - 24 * scale, ySlab + 10 * scale], [x1, ySlab + 10 * scale], [x1, yApron + 12 * scale], [x1 - 24 * scale, yApron + 12 * scale]]), E.black, 0.45);

  const dx0 = xCornerL + 12 * scale, dx1 = x1 - 14 * scale;
  const kx = x1 - 150 * scale; // 90
  for (let i = 0; i < 3; i++) {
    const [dy0, dy1, ky] = dBounds[i];
    const dp = [[dx0, dy0], [dx1, dy0], [dx1, dy1], [dx0, dy1]];
    const innerP = [[dx0 + 7 * scale, dy0 + 6 * scale], [dx1 - 7 * scale, dy0 + 6 * scale], [dx1 - 7 * scale, dy1 - 6 * scale], [dx0 + 7 * scale, dy1 - 6 * scale]];
    frontDetail += inked(absPoly(dp), woodFace, 2.4 * scale,
      woodGrain(dx0, dy0, dx1, dy1, { n: 12, seed: 141 + i * 11, scale })
      + stroke(absPoly(innerP), wallDark, 1.7 * scale, 0.78)
      + stroke(`M${P(dx0 + 8 * scale, dy0 + 7.5 * scale)}L${P(dx1 - 8 * scale, dy0 + 7.5 * scale)}`, woodHi, 1.15 * scale, 0.34)
      + stroke(`M${P(dx0 + 3 * scale, dy1 - 2.5 * scale)}L${P(dx1 - 3 * scale, dy1 - 2.5 * scale)}`, E.black, 2.2 * scale, 0.56));
    frontDetail += stroke(`M${P(xCornerL + 6 * scale, dy1 + 4.5 * scale)}L${P(x1 - 6 * scale, dy1 + 4.5 * scale)}`, woodHi, 1.1 * scale, 0.25);
    frontDetail += `<use href="#${knobId}" x="-14" y="-14" width="28" height="28" transform="translate(${r1(kx)} ${r1(ky)}) scale(${r1(scale)})"/>`;
  }
  frontDetail += inked(absPoly([[x0, yApron - 6 * scale], [x1 + 2 * scale, yApron - 6 * scale], [x1 + 2 * scale, yApron + 12 * scale], [x0, yApron + 12 * scale]]), wallDark, 2.4 * scale,
    stroke(`M${P(x0, yApron - 3 * scale)}L${P(x1, yApron - 3 * scale)}`, woodHi, 1.2 * scale, 0.30));

  const topSlab = [
    [x0, ySlab - 3 * scale], [xCorniceR + 2 * scale, ySlab - 6 * scale],
    [xCorniceR + 5 * scale, ySlab + 3 * scale], [xCorniceR, ySlab + 12 * scale], [x0, ySlab + 12 * scale],
  ];
  const topDetail = fill(absPoly([[x0, ySlab - 3 * scale], [xCorniceR + 2 * scale, ySlab - 6 * scale], [xCorniceR + 3 * scale, ySlab + 2 * scale], [x0, ySlab + 2 * scale]]), woodHi, 0.30)
    + woodGrain(x0, ySlab - 3 * scale, xCorniceR, ySlab + 11 * scale, { n: 6, seed: 167, scale })
    + stroke(`M${P(x0, ySlab + 3.5 * scale)}L${P(xCorniceR + 2 * scale, ySlab + 3.5 * scale)}`, INK, 1.6 * scale, 0.85)
    + stroke(`M${P(x0, ySlab + 5.5 * scale)}L${P(xCorniceR, ySlab + 5.5 * scale)}`, woodHi, 1.2 * scale, 0.36);

  const laceCx = x1 - 82.5 * scale; // 157.5 (85..230)
  const laceW = 145 * scale;
  const laceY = ySlab + 5 * scale;  // 463
  const laceH = 54 * scale;         // deepest 517

  return defs
    + footL
    + inked(absPoly(sideR), mix(M.walnutD, E.black, 0.64), 2.6 * scale, woodGrain(x1, ySlab + 8 * scale, xSide, yBot - 20 * scale, { n: 6, vert: true, seed: 137, scale }))
    + inked(absPoly(frontPts), woodMid, 3.0 * scale, frontDetail)
    + inked(absPoly(topSlab), mix(M.walnut, M.walnutD, 0.32), 2.8 * scale, topDetail)
    + swell([[xCorniceR + 2 * scale, ySlab - 4 * scale], [xCorniceR + 4 * scale, ySlab + 3 * scale], [xCorniceR, ySlab + 12 * scale]], 1.8 * scale, rimCol(), 0.42 * tvGlow)
    + laceDoily(laceCx, laceY, laceW, laceH, { scale, tvGlow, seed: 205 });
}

// ================================================================
// 4. WOVEN WICKER SEWING BASKET (darker russet chestnut, 15 woven rows, rumpled antique lace, visible reel & big black scissors, NO bow)
// ================================================================
export function wickerBasket({ x = 77, y = 633, w = 236, h = 315, scale = 1, tvGlow = 1, scissors = true } = {}) {
  const bx0 = x + w * 0.013;    // 80
  const bx1 = x + w * 1.038;    // 322
  const bw = bx1 - bx0;         // 242
  const bcx = (bx0 + bx1) * 0.5;
  const rimY = y + h * 0.403;   // 760
  const botY = y + h * 1.006;   // 950
  const rimRy = h * 0.072;

  // Darker chestnut-russet wicker palette matching s3-room.jpg (not bright orange!)
  const wDeep = mix(M.wickerS, E.black, 0.52);
  const wDark = mix(M.wickerS, INK, 0.34);
  const wMid = mix(M.wicker, M.wickerS, 0.52);
  const wLit = mix(M.wicker, M.wickerL, 0.36);
  const wTvRim = mix(M.wickerL, rimCol(), 0.55 * tvGlow);

  const rdD = GR.uid("wkD"), rdM = GR.uid("wkM"), rdL = GR.uid("wkL");
  const makeReedSym = (id, col, hi, sh) =>
    `<symbol id="${id}" viewBox="-12 -6 24 12" overflow="visible">`
    + `<path d="M-11,-3.2Q0,-5.3 11,-3.2L11,3.2Q0,5.2 -11,3.2Z" fill="${col}" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>`
    + `<path d="M-9,-1.7Q0,-3.4 9,-1.7" fill="none" stroke="${hi}" stroke-width="1.25" stroke-linecap="round" opacity="0.68"/>`
    + `<path d="M-9,2.3Q0,3.8 9,2.3" fill="none" stroke="${sh}" stroke-width="1.25" stroke-linecap="round" opacity="0.72"/>`
    + `</symbol>`;
  const defs = `<defs>`
    + makeReedSym(rdD, mix(M.wickerS, E.black, 0.34), mix(M.wicker, M.wickerS, 0.35), E.black)
    + makeReedSym(rdM, wMid, wLit, wDeep)
    + makeReedSym(rdL, mix(wMid, wLit, 0.46), mix(wLit, rimCol(), 0.34 * tvGlow), wDark)
    + `</defs>`;

  let s = defs
    + fill(ovalD(bcx + 4 * scale, botY - 1 * scale, bw * 0.55, h * 0.082), E.black, 0.84)
    + fill(ovalD(bcx + 2 * scale, botY + 1 * scale, bw * 0.48, h * 0.055), E.black, 0.72);

  // 1. Open hinged wicker lid behind basket, reaching up to (285, 640), dark recessed interior
  const lidPts = [
    [bx0 + bw * 0.02, rimY + 5 * scale],
    [bx0 + bw * 0.06, y + h * 0.17],
    [bx0 + bw * 0.25, y + h * 0.048],
    [bx0 + bw * 0.65, y + h * 0.016],
    [bx0 + bw * 0.85, y + h * 0.022], // ~285, 640
    [bx0 + bw * 0.86, y + h * 0.14],
    [bx0 + bw * 0.79, rimY - 2 * scale],
    [bx0 + bw * 0.42, rimY + 8 * scale],
  ];
  const lidD = absCurve(lidPts);
  let lidInner = fill(absCurve(lidPts.map(([px, py]) => [lerp(px, bcx - 12 * scale, 0.10), lerp(py, y + h * 0.23, 0.10)])), wDeep, 0.88);
  for (let r = 0; r < 12; r++) {
    const v = (r + 0.5) / 12;
    const ry = lerp(y + h * 0.05, rimY + 2 * scale, v);
    const cols = 8;
    const shift = (r % 2) * 0.5;
    for (let c = 0; c < cols; c++) {
      const u = (c + 0.5 + shift) / (cols + 0.5);
      const lx = lerp(bx0 + bw * 0.07, bx0 + bw * 0.84, u);
      const ly = ry + Math.sin(u * Math.PI) * (-7 * scale) + (1 - u) * 8 * scale;
      const sym = u < 0.36 ? rdD : rdM;
      const sx = (bw * 0.80 / cols) / 21, sy = (h * 0.34 / 12) / 9.2;
      lidInner += `<use href="#${sym}" x="-12" y="-6" width="24" height="12" transform="translate(${r1(lx)} ${r1(ly)}) rotate(${r1(-4 + (u - 0.5) * 14)}) scale(${r1(sx)} ${r1(sy)})"/>`;
    }
  }
  lidInner += fill(absPoly([[bx0, y], [bx0 + bw * 0.42, y], [bx0 + bw * 0.36, rimY + 10 * scale], [bx0, rimY + 10 * scale]]), E.black, 0.16);
  for (const u of [0.22, 0.44, 0.66]) {
    const rx0 = bx0 + bw * (u + 0.05), rx1 = bx0 + bw * (u - 0.02);
    lidInner += stroke(`M${P(rx0, y + h * 0.02)}Q${P(lerp(rx0, rx1, 0.5) - 4 * scale, lerp(y, rimY, 0.5))} ${P(rx1, rimY + 6 * scale)}`, INK, 2.5 * scale, 0.82)
      + stroke(`M${P(rx0 + 2 * scale, y + h * 0.02)}Q${P(lerp(rx0, rx1, 0.5) - 2 * scale, lerp(y, rimY, 0.5))} ${P(rx1 + 2 * scale, rimY + 6 * scale)}`, wMid, 1.4 * scale, 0.52);
  }
  s += inked(lidD, wDark, 3.8 * scale, lidInner)
    + stroke(absCurve(lidPts.slice(0, 6), false), wLit, 2.0 * scale, 0.46)
    + swell([lidPts[3], lidPts[4], lidPts[5]], 2.0 * scale, wTvRim, 0.52 * tvGlow);

  // 2. Dark interior opening + rolled cream cloth, raised wooden thread reel, prominent black scissors
  const rimCy = rimY + 8 * scale;
  s += inked(ovalD(bcx, rimCy, bw * 0.48, rimRy), mix(wDeep, E.black, 0.62), 3.2 * scale);

  // Rolled cream fabric / wool bundle tucked visibly inside left-center
  const clothRoll = mix(M.linenS, M.chairL, 0.14);
  s += inked(ovalD(bx0 + bw * 0.34, rimCy - 6 * scale, bw * 0.18, h * 0.064), mix(clothRoll, M.walnut, 0.22), 2.2 * scale,
    fill(ovalD(bx0 + bw * 0.37, rimCy - 10 * scale, bw * 0.13, h * 0.040), clothRoll, 0.85)
    + stroke(`M${P(bx0 + bw * 0.22, rimCy - 6 * scale)}Q${P(bx0 + bw * 0.34, rimCy - 14 * scale)} ${P(bx0 + bw * 0.46, rimCy - 4 * scale)}`, INK, 1.3 * scale, 0.65)
    + stroke(`M${P(bx0 + bw * 0.25, rimCy - 1 * scale)}Q${P(bx0 + bw * 0.36, rimCy - 8 * scale)} ${P(bx0 + bw * 0.47, rimCy + 1 * scale)}`, INK, 1.2 * scale, 0.55));

  // Turned wooden thread reel at x = 190..230, y = 735..785 (clearly standing above front rim!)
  const spX = x + w * 0.564;  // 210
  const spY0 = y + h * 0.296; // 726 (top wooden flange clearly visible above rimY=760)
  const spW = w * 0.165;      // 39
  const spH = h * 0.178;      // 56
  let threadLines = "";
  for (let i = 1; i <= 11; i++) {
    const ty = spY0 + 7 * scale + (spH - 12 * scale) * (i / 12);
    threadLines += stroke(`M${P(spX - spW * 0.41, ty)}Q${P(spX, ty + 2.2 * scale)} ${P(spX + spW * 0.41, ty)}`,
      i % 2 === 0 ? mix(M.oxblood, M.walnutL, 0.45) : INK, 1.25 * scale, i % 2 === 0 ? 0.62 : 0.78);
  }
  s += inked(absPoly([
    [spX - spW * 0.40, spY0 + 6 * scale], [spX + spW * 0.40, spY0 + 6 * scale],
    [spX + spW * 0.40, spY0 + spH], [spX - spW * 0.40, spY0 + spH],
  ]), mix(M.oxbloodD, E.black, 0.20), 2.1 * scale,
    fill(absPoly([[spX + spW * 0.06, spY0 + 6 * scale], [spX + spW * 0.40, spY0 + 6 * scale], [spX + spW * 0.40, spY0 + spH], [spX + spW * 0.06, spY0 + spH]]), M.oxblood, 0.45)
    + threadLines)
    + inked(ovalD(spX, spY0 + 6 * scale, spW * 0.50, 6.4 * scale), mix(M.walnutL, M.wickerL, 0.35), 2.1 * scale,
      fill(ovalD(spX, spY0 + 6 * scale, spW * 0.17, 2.5 * scale), E.black, 0.94)
      + stroke(`M${P(spX - spW * 0.36, spY0 + 4 * scale)}Q${P(spX, spY0 + 1.5 * scale)} ${P(spX + spW * 0.38, spY0 + 4 * scale)}`, M.wickerL, 1.4 * scale, 0.78));

  // Heavy black tailor's scissors: prominent open iron handles up at (250, 720) & (275, 735)
  const scAt = [r1(x + w * 0.75), r1(y + h * 0.24)]; // [254, 708.6] preserved!
  if (scissors) {
    const l1x = x + w * 0.733, l1y = y + h * 0.236; // ~250, 707 (full oval clear above rim!)
    const l2x = x + w * 0.847, l2y = y + h * 0.282; // ~277, 722
    const pivX = x + w * 0.655, pivY = rimCy + 2 * scale;
    s += inked(absPoly([
      [pivX - 5 * scale, pivY + 12 * scale], [l1x - 5 * scale, l1y + 20 * scale],
      [l1x + 3 * scale, l1y + 23 * scale], [pivX + 4 * scale, pivY + 14 * scale],
    ]), M.handle, 2.4 * scale, stroke(`M${P(pivX - 1 * scale, pivY + 10 * scale)}L${P(l1x, l1y + 21 * scale)}`, M.steelL, 1.5 * scale, 0.68 * tvGlow))
      + inked(absPoly([
        [pivX + 1 * scale, pivY + 14 * scale], [l2x - 10 * scale, l2y + 18 * scale],
        [l2x - 1 * scale, l2y + 22 * scale], [pivX + 11 * scale, pivY + 14 * scale],
      ]), M.handle, 2.4 * scale, stroke(`M${P(pivX + 7 * scale, pivY + 12 * scale)}L${P(l2x - 4 * scale, l2y + 20 * scale)}`, mix(M.steelL, rimCol(), 0.45), 1.6 * scale, 0.80 * tvGlow));
    const ironLoop = (lx, ly, rx, ry, rot) => {
      const oL = ovalD(0, 0, rx, ry), iL = ovalD(0, 0, rx * 0.56, ry * 0.60);
      return `<g transform="translate(${r1(lx)} ${r1(ly)}) rotate(${rot})">`
        + `<path d="${oL}${iL}" fill="${M.handle}" fill-rule="evenodd" stroke="${INK}" stroke-width="${r1(2.4 * scale)}"/>`
        + stroke(`M${P(rx * 0.32, -ry * 0.84)}Q${P(rx * 0.96, -ry * 0.05)} ${P(rx * 0.40, ry * 0.80)}`, mix(M.steelL, rimCol(), 0.58), 2.1 * scale, 0.85 * tvGlow)
        + stroke(`M${P(-rx * 0.72, -ry * 0.42)}Q${P(-rx * 0.86, 0)} ${P(-rx * 0.62, ry * 0.52)}`, M.steelD, 1.2 * scale, 0.55)
        + `</g>`;
    };
    s += ironLoop(l1x, l1y, 17 * scale, 27 * scale, -12)
      + ironLoop(l2x, l2y, 18 * scale, 26 * scale, 22);
  }

  // 3. Basket body: 80..322, 760..950, 15 woven rows using <use> reed symbols (NO bow!)
  const bodyPts = [
    [bx0 + bw * 0.01, rimCy + 2 * scale],
    [bx1 - bw * 0.01, rimCy + 2 * scale],
    [bx1 + bw * 0.012, lerp(rimCy, botY, 0.48)],
    [bx1 - bw * 0.055, botY - 12 * scale],
    [bcx, botY + 3 * scale],
    [bx0 + bw * 0.055, botY - 12 * scale],
    [bx0 - bw * 0.012, lerp(rimCy, botY, 0.48)],
  ];
  const bodyD = absCurve(bodyPts);
  let weave = fill(absPoly([[bx0 - 8, rimCy], [bx1 + 8, rimCy], [bx1 + 8, botY + 8], [bx0 - 8, botY + 8]]), wDeep, 0.98);
  const NROWS = 15, NCOLS = 10;
  const bodyH = botY - (rimCy + 10 * scale);
  const rowH = bodyH / NROWS;
  for (let r = 0; r < NROWS; r++) {
    const v = (r + 0.5) / NROWS;
    const ry = rimCy + 10 * scale + v * bodyH;
    const bulge = 1 + 0.02 * Math.sin(v * Math.PI) - 0.075 * v * v;
    const rowW = bw * bulge;
    const xL = bcx - rowW * 0.5, xR = bcx + rowW * 0.5;
    const sag = (9.5 + 3.5 * Math.sin(v * Math.PI)) * scale;
    const shift = (r % 2) * 0.5;
    for (let c = -1; c <= NCOLS; c++) {
      const u = (c + 0.5 + shift) / NCOLS;
      if (u < -0.05 || u > 1.05) continue;
      const rx = lerp(xL, xR, u);
      const cu = clamp(u, 0, 1);
      const yOff = Math.sin(cu * Math.PI) * sag;
      const slope = Math.cos(cu * Math.PI) * 10;
      const sym = cu < 0.34 ? rdD : cu > 0.74 ? rdL : rdM;
      const sx = (rowW / NCOLS) / 20.5;
      const sy = (rowH * 1.12) / 9.2;
      weave += `<use href="#${sym}" x="-12" y="-6" width="24" height="12" transform="translate(${r1(rx)} ${r1(ry + yOff)}) rotate(${r1(slope)}) scale(${r1(sx)} ${r1(sy)})"/>`;
    }
  }
  for (let c = 1; c < NCOLS; c++) {
    const u = c / NCOLS;
    const vx = lerp(bx0 + 8 * scale, bx1 - 8 * scale, u);
    weave += stroke(`M${P(vx, rimCy + 6 * scale)}Q${P(vx + (u - 0.5) * 12 * scale, (rimCy + botY) * 0.5)} ${P(vx + (u - 0.5) * 3 * scale, botY + 2 * scale)}`, INK, 1.35 * scale, 0.45);
  }
  // Balanced left-side & bottom barrel shadows so woven reeds stay warmly legible even in shadow!
  weave += fill(absPoly([[bx0 - 10, rimCy], [bx0 + bw * 0.26, rimCy], [bx0 + bw * 0.22, botY + 10], [bx0 - 10, botY + 10]]), E.black, 0.24)
    + fill(absPoly([[bx0 - 10, botY - 22 * scale], [bx1 + 10, botY - 22 * scale], [bx1 + 10, botY + 10], [bx0 - 10, botY + 10]]), E.black, 0.22);

  s += inked(bodyD, wMid, 3.6 * scale, weave);

  // Thick braided front rim roll
  const rimFrontD = `M${P(bx0, rimCy - 3 * scale)}C${P(bx0, rimCy + rimRy * 1.05)} ${P(bx1, rimCy + rimRy * 1.05)} ${P(bx1, rimCy - 3 * scale)}C${P(bx1, rimCy + rimRy * 1.88)} ${P(bx0, rimCy + rimRy * 1.88)} ${P(bx0, rimCy - 3 * scale)}Z`;
  let rimTwists = "";
  for (let i = 1; i < 18; i++) {
    const u = i / 18;
    const tx = lerp(bx0 + 5 * scale, bx1 - 5 * scale, u);
    const ty = rimCy + rimRy * (0.95 + 0.42 * Math.sin(u * Math.PI));
    rimTwists += stroke(`M${P(tx - 4.5 * scale, ty - 7 * scale)}L${P(tx + 5.5 * scale, ty + 8 * scale)}`, INK, 1.7 * scale, 0.74)
      + stroke(`M${P(tx - 2.5 * scale, ty - 6 * scale)}L${P(tx + 6.5 * scale, ty + 6 * scale)}`, wLit, 1.1 * scale, 0.42);
  }
  s += inked(rimFrontD, mix(wMid, wLit, 0.22), 2.8 * scale, rimTwists)
    + swell([[bcx + bw * 0.18, rimCy + rimRy * 1.25], [bx1 - 3 * scale, rimCy + 2 * scale], [bx1 - 2 * scale, lerp(rimCy, botY, 0.64)]], 2.6 * scale, rimCol(), 0.56 * tvGlow);

  // 4. Softly rumpled antique-ecru crocheted lace cloth spilling over front-left down to (115, 880)
  // Scalloped wavy draped perimeter (NOT a smooth triangle!) + fine dense crochet holes (NO big polka dots!)
  const lcPts = [
    [bx0 + bw * 0.04, rimCy - 5 * scale],
    [bx0 + bw * 0.16, rimCy - 14 * scale],
    [bx0 + bw * 0.30, rimCy - 8 * scale],
    [bx0 + bw * 0.43, rimCy + 1 * scale],
    [bx0 + bw * 0.41, rimCy + 14 * scale],
    [bx0 + bw * 0.36, rimCy + 26 * scale],
    [bx0 + bw * 0.38, rimCy + 36 * scale],
    [bx0 + bw * 0.30, rimCy + 48 * scale],
    [bx0 + bw * 0.31, rimCy + 59 * scale],
    [bx0 + bw * 0.23, rimCy + 70 * scale],
    [bx0 + bw * 0.22, rimCy + 84 * scale],
    [bx0 + bw * 0.145, y + h * 0.784], // ~115, 880
    [bx0 + bw * 0.08, rimCy + 98 * scale],
    [bx0 + bw * 0.07, rimCy + 84 * scale],
    [bx0 + bw * 0.015, rimCy + 72 * scale],
    [bx0 + bw * 0.035, rimCy + 54 * scale],
    [bx0 + bw * 0.005, rimCy + 34 * scale],
    [bx0 + bw * 0.03, rimCy + 14 * scale],
  ];
  const lcD = absCurve(lcPts);
  let lcHoles = "", lcThreads = "";
  // Fine clustered crochet mesh eyelets & small floral holes
  const hGrid = [
    [0.14, 0.06, 1.7], [0.22, 0.04, 1.9], [0.30, 0.07, 1.7], [0.37, 0.11, 1.5],
    [0.10, 0.18, 2.0], [0.18, 0.17, 2.2], [0.27, 0.18, 2.1], [0.34, 0.22, 1.8],
    [0.08, 0.32, 2.0], [0.16, 0.30, 2.3], [0.24, 0.31, 2.1], [0.31, 0.36, 1.8],
    [0.07, 0.46, 1.9], [0.14, 0.45, 2.2], [0.22, 0.47, 2.0], [0.27, 0.54, 1.6],
    [0.08, 0.61, 1.9], [0.15, 0.60, 2.1], [0.21, 0.65, 1.7],
    [0.09, 0.74, 1.8], [0.16, 0.74, 1.9], [0.13, 0.85, 1.6],
    // Tiny secondary crochet lace dots between main holes
    [0.13, 0.24, 1.1], [0.21, 0.24, 1.1], [0.19, 0.38, 1.1], [0.11, 0.39, 1.1],
    [0.18, 0.53, 1.1], [0.11, 0.54, 1.1], [0.12, 0.68, 1.1],
  ];
  for (const [u, v, hr] of hGrid) {
    const hx = bx0 + bw * u, hy = rimCy + v * 112 * scale;
    lcHoles += ovalD(hx, hy, hr * scale, hr * 0.85 * scale);
  }
  lcThreads += `M${P(bx0 + bw * 0.18, rimCy - 6 * scale)}Q${P(bx0 + bw * 0.16, rimCy + 42 * scale)} ${P(bx0 + bw * 0.12, rimCy + 96 * scale)}`
    + `M${P(bx0 + bw * 0.30, rimCy - 2 * scale)}Q${P(bx0 + bw * 0.26, rimCy + 36 * scale)} ${P(bx0 + bw * 0.19, rimCy + 76 * scale)}`
    + `M${P(bx0 + bw * 0.08, rimCy + 8 * scale)}Q${P(bx0 + bw * 0.06, rimCy + 44 * scale)} ${P(bx0 + bw * 0.08, rimCy + 82 * scale)}`
    + `M${P(bx0 + bw * 0.06, rimCy + 22 * scale)}Q${P(bx0 + bw * 0.22, rimCy + 28 * scale)} ${P(bx0 + bw * 0.36, rimCy + 20 * scale)}`
    + `M${P(bx0 + bw * 0.05, rimCy + 44 * scale)}Q${P(bx0 + bw * 0.19, rimCy + 52 * scale)} ${P(bx0 + bw * 0.30, rimCy + 44 * scale)}`
    + `M${P(bx0 + bw * 0.07, rimCy + 68 * scale)}Q${P(bx0 + bw * 0.16, rimCy + 74 * scale)} ${P(bx0 + bw * 0.23, rimCy + 66 * scale)}`;

  const lcBase = mix(M.linenS, M.chairL, 0.18);
  const lcMid = mix(lcBase, M.walnut, 0.24);
  const lcSh = mix(lcMid, INK, 0.42);
  const lcLit = mix(M.linen, M.chairL, 0.14);
  const lcEo = `${lcD}${lcHoles}`;
  const lcId = GR.uid("bkLc");
  s += `<defs><symbol id="${lcId}" overflow="visible"><path d="${lcEo}" fill-rule="evenodd"/></symbol></defs>`
    + `<use href="#${lcId}" fill="${E.black}" transform="translate(${r1(-2.5 * scale)} ${r1(4.5 * scale)})" opacity="0.68"/>`
    + `<use href="#${lcId}" fill="${lcMid}"/>`
    + clipTo(lcD,
      fill(absPoly([[bx0, rimCy - 14 * scale], [bx0 + bw * 0.16, rimCy - 14 * scale], [bx0 + bw * 0.12, y + h * 0.82], [bx0, y + h * 0.82]]), lcSh, 0.46)
      + fill(lens(bx0 + bw * 0.18, rimCy - 4 * scale, bx0 + bw * 0.12, rimCy + 92 * scale, 7 * scale, -4 * scale), lcSh, 0.52)
      + fill(lens(bx0 + bw * 0.29, rimCy - 2 * scale, bx0 + bw * 0.21, rimCy + 74 * scale, 6 * scale, 2 * scale), lcLit, 0.44)
      + stroke(lcThreads, lcSh, 1.6 * scale, 0.72))
    + `<path d="${lcHoles}" fill="none" stroke="${INK}" stroke-width="${r1(0.85 * scale)}" opacity="0.78"/>`
    + stroke(lcD, INK, 2.0 * scale, 0.92);

  return { svg: s, scissorsAt: scAt };
}

// ================================================================
// 5. REAR DINING TABLE (dim twilight-slate scalloped cloth with 11 folds, ornate embroidery, 2 plates of brown/orange food, 2 whole slender splayed chairs with 5 bars each)
// ================================================================
export function rearDiningTable({ x = 865, y = 403, w = 336, h = 250, scale = 1, tvGlow = 1 } = {}) {
  const cX0 = x + w * 0.089;   // 895
  const cX1 = x + w * 0.923;   // 1175
  const cW = cX1 - cX0;        // 280
  const cCx = (cX0 + cX1) * 0.5;
  const topY = y + h * 0.228;  // 460
  const hemLo = y + h * 0.568; // 545
  const hemHi = y + h * 0.688; // 575
  const floorY = y + h * 0.96; // 643

  // Deep dark walnut for rear room chairs & legs
  const chWood = mix(M.walnutD, E.black, 0.36);
  const chDark = mix(M.walnutD, E.black, 0.64);
  const chHi = mix(M.walnut, M.walnutD, 0.52);

  // Cool dim twilight-slate tablecloth matching s3-room.jpg (#3b3544 mid, #1d1826 folds, #544e62 lit)
  const clothBase = mix(mix(M.mirror, M.linenS, 0.26), E.black, 0.14);
  const clothShade = mix(clothBase, E.black, 0.54);
  const clothLit = mix(clothBase, mix(M.linen, rimCol(), 0.34 * tvGlow), 0.34);
  const embCol = mix(M.oxbloodD, E.black, 0.56);

  // Reusable symbols: slender chair vertical bar + tall ornate floral tablecloth embroidery
  const barId = GR.uid("chBar");
  const embId = GR.uid("tbEmb");
  const defs = `<defs>`
    + `<symbol id="${barId}" viewBox="-3 0 6 100" preserveAspectRatio="none">`
    + `<path d="M-1.9,0L1.9,0L2.1,100L-2.1,100Z" fill="${chWood}" stroke="${INK}" stroke-width="1.2"/>`
    + `<path d="M0.6,2L0.7,98" fill="none" stroke="${chHi}" stroke-width="0.9" opacity="0.45"/>`
    + `</symbol>`
    + `<symbol id="${embId}" viewBox="-22 -38 44 42" overflow="visible">`
    + `<path d="M0,2C-1,-10 -1,-22 0,-34C1,-22 1,-10 0,2Z" fill="${embCol}"/>`
    + `<path d="M0,-8C-6,-10 -13,-15 -16,-22C-10,-19 -4,-14 0,-8Z" fill="${embCol}"/>`
    + `<path d="M0,-8C6,-10 13,-15 16,-22C10,-19 4,-14 0,-8Z" fill="${embCol}"/>`
    + `<path d="M0,-18C-5,-20 -10,-25 -12,-31C-7,-28 -3,-23 0,-18Z" fill="${embCol}"/>`
    + `<path d="M0,-18C5,-20 10,-25 12,-31C7,-28 3,-23 0,-18Z" fill="${embCol}"/>`
    + `<path d="M-18,-3Q-10,-10 0,-3Q10,-10 18,-3" fill="none" stroke="${embCol}" stroke-width="1.8" stroke-linecap="round"/>`
    + `<path d="M-14,1Q-7,-3 0,2Q7,-3 14,1" fill="none" stroke="${embCol}" stroke-width="1.2" stroke-linecap="round"/>`
    + `</symbol></defs>`;

  // Deep dark shadow pool grounding table & chairs on rear floor (no hard edge)
  let s = defs
    + fill(ovalD(cCx, floorY - 6 * scale, w * 0.56, 28 * scale), E.black, 0.72)
    + fill(ovalD(cCx, floorY - 2 * scale, w * 0.44, 18 * scale), E.black, 0.65);

  // 1. Two WHOLE slender splayed wooden chairs: left 868..945, right 1110..1205, 5 bars each
  const drawChair = (ax, bx, isRight) => {
    const outTopX = isRight ? bx : ax;
    const inTopX = isRight ? ax : bx;
    const dir = isRight ? -1 : 1;
    const outSeatX = outTopX + dir * 11 * scale; // subtle graceful outward flare at top!
    const inSeatX = inTopX + dir * 4 * scale;
    const seatY = y + h * 0.548; // 540
    const backTopY = y + 1 * scale;
    const legFloorOut = floorY - 4 * scale;
    const legFloorIn = floorY - 10 * scale;
    let ch = "";
    // Inner back post (whole, down to floor)
    ch += inked(absPoly([
      [inTopX - 3.0 * scale, backTopY + 5 * scale], [inTopX + 3.0 * scale, backTopY + 5 * scale],
      [inSeatX + 3.5 * scale, legFloorIn], [inSeatX - 3.0 * scale, legFloorIn],
    ]), chDark, 1.8 * scale);
    // 5 slender vertical spindle bars via <use>, following the slight splay
    for (let b = 0; b < 5; b++) {
      const u = (b + 1) / 6;
      const sxTop = lerp(outTopX, inTopX, u);
      const sxBot = lerp(outSeatX, inSeatX, u);
      const sy0 = lerp(backTopY + 13 * scale, backTopY + 16 * scale, u);
      const barH = seatY - sy0 - 4 * scale;
      const ang = Math.atan2(sxTop - sxBot, barH) * (180 / Math.PI);
      ch += `<use href="#${barId}" x="${r1(sxTop - 2.0 * scale)}" y="${r1(sy0)}" width="${r1(4.0 * scale)}" height="${r1(barH)}" transform="rotate(${r1(ang)} ${r1(sxTop)} ${r1(sy0)})"/>`;
    }
    // Lower back rail + gently arched slender top crest rail
    ch += inked(absPoly([
      [outSeatX, seatY - 10 * scale], [inSeatX, seatY - 9 * scale],
      [inSeatX, seatY - 3 * scale], [outSeatX, seatY - 4 * scale],
    ]), chWood, 1.7 * scale)
      + inked(absCurve([
        [outTopX - dir * 2 * scale, backTopY + 2 * scale],
        [lerp(outTopX, inTopX, 0.5), backTopY - 2 * scale],
        [inTopX + dir * 2 * scale, backTopY + 5 * scale],
        [inTopX + dir * 2 * scale, backTopY + 15 * scale],
        [lerp(outTopX, inTopX, 0.5), backTopY + 11 * scale],
        [outTopX - dir * 2 * scale, backTopY + 13 * scale],
      ]), chWood, 2.0 * scale,
        stroke(`M${P(outTopX, backTopY + 3.5 * scale)}Q${P(lerp(outTopX, inTopX, 0.5), backTopY)} ${P(inTopX, backTopY + 6.5 * scale)}`, chHi, 1.1 * scale, 0.48));
    // Outer back post (whole, top to floor, graceful splay)
    ch += inked(absPoly([
      [outTopX - 3.6 * scale, backTopY], [outTopX + 3.6 * scale, backTopY],
      [outSeatX + 3.2 * scale, seatY + 4 * scale], [outSeatX - 3.4 * scale, seatY + 4 * scale],
    ]), chWood, 2.0 * scale)
      + inked(absPoly([
        [outSeatX - 3.4 * scale, seatY + 4 * scale], [outSeatX + 3.2 * scale, seatY + 4 * scale],
        [outSeatX - dir * 7 * scale + 2.8 * scale, legFloorOut], [outSeatX - dir * 7 * scale - 2.8 * scale, legFloorOut],
      ]), chWood, 2.0 * scale);
    // Side stretcher + seat + front leg
    const frontLegX = lerp(outSeatX, inSeatX, 0.88);
    ch += inked(absPoly([
      [outSeatX - dir * 3 * scale, lerp(seatY, legFloorOut, 0.52)], [frontLegX, lerp(seatY, legFloorOut, 0.50)],
      [frontLegX, lerp(seatY, legFloorOut, 0.56)], [outSeatX - dir * 3 * scale, lerp(seatY, legFloorOut, 0.58)],
    ]), chDark, 1.6 * scale)
      + inked(absPoly([
        [outSeatX - dir * 2 * scale, seatY], [inSeatX + dir * 14 * scale, seatY - 2 * scale],
        [inSeatX + dir * 14 * scale, seatY + 9 * scale], [outSeatX - dir * 2 * scale, seatY + 10 * scale],
      ]), chWood, 2.0 * scale,
        stroke(`M${P(outSeatX, seatY + 2 * scale)}L${P(inSeatX + dir * 10 * scale, seatY)}`, chHi, 1.0 * scale, 0.40))
      + inked(absPoly([
        [frontLegX - 3.0 * scale, seatY + 9 * scale], [frontLegX + 3.0 * scale, seatY + 9 * scale],
        [frontLegX + 2.2 * scale + dir * 3 * scale, legFloorOut + 2 * scale], [frontLegX - 2.8 * scale + dir * 3 * scale, legFloorOut + 2 * scale],
      ]), chWood, 1.9 * scale);
    if (isRight) {
      ch += swell([[outTopX + 3.2 * scale, backTopY + 3 * scale], [outSeatX + 3 * scale, seatY + 4 * scale], [outSeatX + 9 * scale, legFloorOut - 4 * scale]], 1.6 * scale, rimCol(), 0.42 * tvGlow);
    }
    return ch;
  };
  s += drawChair(x + w * 0.009, x + w * 0.238, false) // 868..945
    + drawChair(x + w * 0.729, x + w * 1.012, true);  // 1110..1205

  // 2. Four tapered wooden table legs grounded under cloth
  const tLegs = [
    [0.24, 0.89, 0.65], [0.76, 0.89, 0.62],
    [0.14, 0.985, 0.36], [0.84, 0.995, 0.30],
  ];
  for (const [u, fy, dk] of tLegs) {
    const lx = lerp(cX0, cX1, u);
    const ly1 = y + h * fy;
    s += inked(absPoly([
      [lx - 4.8 * scale, hemLo - 10 * scale], [lx + 4.8 * scale, hemLo - 10 * scale],
      [lx + 3.0 * scale + (u - 0.5) * 9 * scale, ly1], [lx - 3.0 * scale + (u - 0.5) * 9 * scale, ly1],
    ]), mix(M.walnutD, E.black, dk), 2.0 * scale);
  }

  // 3. Dim cool twilight-slate scalloped tablecloth: 895..1175, top 460, hem 545..575, 11 folds
  const NFOLDS = 11;
  const clothPts = [
    [cX0 + 14 * scale, topY + 2 * scale],
    [cCx, topY - 4 * scale],
    [cX1 - 14 * scale, topY + 2 * scale],
    [cX1 + 2 * scale, hemLo - 6 * scale],
  ];
  for (let i = NFOLDS; i >= 0; i--) {
    const u = i / NFOLDS;
    const px = lerp(cX0 - 2 * scale, cX1 + 2 * scale, u);
    const arch = Math.sin(u * Math.PI);
    const dip = (i % 2 === 0 ? -6.5 : 9.5) * scale;
    const py = lerp(hemLo, hemHi - 5 * scale, arch) + dip * (0.45 + 0.55 * arch);
    clothPts.push([px, py]);
  }
  clothPts.push([cX0 - 2 * scale, hemLo - 6 * scale]);
  const clothD = absCurve(clothPts);

  let clothInner = fill(ovalD(cCx, topY + 3 * scale, cW * 0.47, 10.5 * scale), mix(clothBase, clothLit, 0.36), 0.92);
  // 11 deep sculptural vertical folds + subtle weave shading
  for (let i = 0; i < NFOLDS; i++) {
    const u = (i + 0.5) / NFOLDS;
    const fxTop = lerp(cX0 + 16 * scale, cX1 - 16 * scale, u);
    const fxBot = lerp(cX0 + 2 * scale, cX1 - 2 * scale, u);
    const arch = Math.sin(u * Math.PI);
    const fBotY = lerp(hemLo, hemHi, arch) + 5 * scale;
    const isRidge = i % 2 === 1;
    const fCol = isRidge
      ? mix(clothBase, clothLit, (0.24 + 0.40 * u) * (0.5 + 0.5 * tvGlow))
      : mix(clothBase, clothShade, 0.72 - 0.14 * u);
    clothInner += fill(lens(fxTop, topY + 9 * scale, fxBot, fBotY, (isRidge ? 8.2 : 6.4) * scale, (u - 0.5) * 4.5 * scale), fCol, 0.84);
    if (!isRidge) {
      clothInner += stroke(`M${P(fxTop, topY + 11 * scale)}Q${P(lerp(fxTop, fxBot, 0.5), lerp(topY, fBotY, 0.5))} ${P(fxBot, fBotY - 2 * scale)}`, INK, 1.35 * scale, 0.62);
    } else {
      // Fine vertical linen drapery highlight & subtle cloth texture lines along each fold ridge
      clothInner += stroke(`M${P(fxTop + 1.5 * scale, topY + 14 * scale)}Q${P(lerp(fxTop, fxBot, 0.5) + 1.5 * scale, lerp(topY, fBotY, 0.5))} ${P(fxBot + 1.5 * scale, fBotY - 12 * scale)}`, clothLit, 1.15 * scale, 0.38);
    }
  }
  // Fine horizontal woven linen texture threads across cloth skirt so folds never read as flat plastic
  let weaveH = "";
  for (let r = 0; r < 14; r++) {
    const v = (r + 0.5) / 14;
    const wy = lerp(topY + 16 * scale, hemHi - 8 * scale, v);
    weaveH += `M${P(cX0 + 4 * scale, wy)}Q${P(cCx, wy + 7 * scale)} ${P(cX1 - 4 * scale, wy)}`;
  }
  clothInner += stroke(weaveH, clothShade, 0.85 * scale, 0.32)
    + stroke(weaveH, clothLit, 0.65 * scale, 0.16);
  // Left-side subtle dim falloff + top crease + ornate dark botanical embroidery along scalloped hem
  clothInner += fill(absPoly([[cX0 - 6, topY], [cX0 + cW * 0.28, topY], [cX0 + cW * 0.24, hemHi + 10], [cX0 - 6, hemHi + 10]]), E.black, 0.24)
    + stroke(`M${P(cX0 + 12 * scale, topY + 6 * scale)}Q${P(cCx, topY + 15 * scale)} ${P(cX1 - 12 * scale, topY + 6 * scale)}`, clothShade, 1.8 * scale, 0.62);
  for (let i = 0; i < 6; i++) {
    const u = (i + 0.5) / 6;
    const ex = lerp(cX0 + 18 * scale, cX1 - 18 * scale, u);
    const arch = Math.sin(u * Math.PI);
    const ey = lerp(hemLo - 2 * scale, hemHi - 6 * scale, arch);
    const sx = (0.55 + 0.42 * arch) * scale;
    const sy = (0.68 + 0.34 * arch) * scale;
    clothInner += `<use href="#${embId}" x="-22" y="-38" width="44" height="42" transform="translate(${r1(ex)} ${r1(ey)}) scale(${r1(sx)} ${r1(sy)})"/>`;
  }
  // Delicate embroidered scallop-edge trim dots just inside bottom hem
  let hemTrim = "";
  for (let i = 1; i < 24; i++) {
    const u = i / 24;
    const tx = lerp(cX0 + 4 * scale, cX1 - 4 * scale, u);
    const arch = Math.sin(u * Math.PI);
    const ty = lerp(hemLo - 3 * scale, hemHi - 7 * scale, arch);
    hemTrim += ovalD(tx, ty, 1.2 * scale, 1.2 * scale);
  }
  clothInner += fill(hemTrim, embCol, 0.72);
  s += inked(clothD, clothBase, 2.6 * scale, clothInner)
    + swell([[cX1 - 14 * scale, topY + 3 * scale], [cX1 + 2 * scale, hemLo - 6 * scale]], 2.0 * scale, rimCol(), 0.46 * tvGlow);

  // 4. Two dim ceramic plates at (980, 455) and (1092, 455) with untouched BROWN & ORANGE food (ZERO green!)
  const plateCoords = [
    [x + w * 0.342, y + h * 0.208], // 980, 455
    [x + w * 0.676, y + h * 0.208], // 1092, 455
  ];
  for (const [px, py] of plateCoords) {
    const prx = 37 * scale, pry = 6.2 * scale;
    const plateCol = mix(M.plateS, E.black, 0.44);
    const plateHi = mix(M.plate, clothLit, 0.42);
    s += fill(ovalD(px - 2 * scale, py + 3.0 * scale, prx * 0.95, pry * 0.85), E.black, 0.58)
      + inked(ovalD(px, py, prx, pry), plateCol, 1.8 * scale,
        fill(ovalD(px + 2 * scale, py - 0.7 * scale, prx * 0.78, pry * 0.62), plateHi, 0.52)
        + stroke(ovalD(px, py, prx * 0.72, pry * 0.54), INK, 0.85 * scale, 0.46));
    const fB = mix(M.foodBrown, E.black, 0.32);
    const fBL = mix(M.foodBrown, M.foodOrange, 0.26);
    const fO = mix(M.foodOrange, E.black, 0.28);
    const fOL = mix(M.foodOrange, M.chairL, 0.28);
    s += inked(ovalD(px - prx * 0.26, py - 4.0 * scale, prx * 0.34, 4.8 * scale), fB, 1.4 * scale,
      fill(ovalD(px - prx * 0.20, py - 5.5 * scale, prx * 0.20, 2.4 * scale), fBL, 0.72)
      + stroke(`M${P(px - prx * 0.40, py - 3.8 * scale)}Q${P(px - prx * 0.26, py - 6.4 * scale)} ${P(px - prx * 0.12, py - 3.4 * scale)}`, INK, 0.9 * scale, 0.68))
      + inked(ovalD(px + prx * 0.25, py - 3.6 * scale, prx * 0.28, 4.2 * scale), fO, 1.4 * scale,
        fill(ovalD(px + prx * 0.28, py - 5.0 * scale, prx * 0.16, 2.0 * scale), fOL, 0.78))
      + inked(ovalD(px + prx * 0.02, py - 5.4 * scale, prx * 0.21, 3.8 * scale), mix(fB, fO, 0.44), 1.3 * scale,
        fill(ovalD(px + prx * 0.05, py - 6.5 * scale, prx * 0.11, 1.8 * scale), fOL, 0.68));
  }

  return s;
}
