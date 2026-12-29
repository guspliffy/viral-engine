// The Green Ribbon: Living room architectural shell (Job A of TASK-ROOM-2.md).
// Owns: oxblood wallpaper walls, planked ceiling & heavy walnut beams, carved hallway casing,
// pitch-black hallway interior with wainscot panelling & two faint pictures, rear dark alcove & kitchen door.
// Pure deterministic SVG (no Math.random, no Date/clock, no bitmaps, zero green).
import * as GR from "./legend-gr-look.mjs";

const { E, INK, mix, lerp, clamp, hash, r1, swell } = GR;
const rimCol = () => GR.moodRim();

// Target colours calibrated directly to design/ref/s3-room.jpg (zero green!)
export const SHELL_COL = {
  oxBase: "#43131c",
  oxLit: "#521a24",
  oxDark: "#320c13",
  oxPat: "#924a45",
  oxPatEdge: "#5e2a2c",
  walnut: "#3f2218",
  walnutL: "#734432",
  walnutD: "#21100c",
  walnutCheek: "#0e0606",
  ceilPlank: "#341a13",
  ceilDark: "#0f0707",
  voidBlack: "#030207",
  hallWood: "#120a0d",
  hallRail: "#211419",
  hallFrame: "#21171b",
  kitDark: "#030508",
  kitCab: "#080a10",
  kitCurtain: "#141822",
  kitGlass: "#05080f",
  kitDoor: "#0a0c12",
};

let PRE = null, N = 0;
const rid = (p = "s") => (PRE ? `${PRE}_${p}${N++}` : GR.uid("sh" + p));
export function withShellIds(prefix, fn) {
  const p0 = PRE, n0 = N;
  PRE = prefix; N = 0;
  try { return fn(); } finally { PRE = p0; N = n0; }
}

const P = (x, y) => `${r1(x)},${r1(y)}`;
const jit = (s, a = 1) => (hash(s) * 2 - 1) * a;
const opA = (a) => (a >= 0.995 ? "" : ` opacity="${Math.round(clamp(a) * 100) / 100}"`);
const fill = (d, c, a = 1, bl = "") => (!d || a <= 0.005 ? "" : `<path d="${d}" fill="${c}"${opA(a)}${bl ? ` style="mix-blend-mode:${bl}"` : ""}/>`);
const stroke = (d, c, w, a = 1) => (!d || a <= 0.005 || w < 0.15 ? "" : `<path d="${d}" fill="none" stroke="${c}" stroke-width="${r1(w)}" stroke-linecap="round" stroke-linejoin="round"${opA(a)}/>`);

function absPoly(pts, closed = true) {
  if (!pts.length) return "";
  let d = `M${P(pts[0][0], pts[0][1])}`;
  for (let i = 1; i < pts.length; i++) d += `L${P(pts[i][0], pts[i][1])}`;
  return closed ? d + "Z" : d;
}

function clipTo(d, inner) {
  if (!d || !inner) return "";
  const id = rid("cl");
  return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`;
}

const ovalD = (cx, cy, rx, ry = rx) =>
  `M${P(cx - rx, cy)}C${P(cx - rx, cy - ry * 0.56)} ${P(cx - rx * 0.56, cy - ry)} ${P(cx, cy - ry)}C${P(cx + rx * 0.56, cy - ry)} ${P(cx + rx, cy - ry * 0.56)} ${P(cx + rx, cy)}C${P(cx + rx, cy + ry * 0.56)} ${P(cx + rx * 0.56, cy + ry)} ${P(cx, cy + ry)}C${P(cx - rx * 0.56, cy + ry)} ${P(cx - rx, cy + ry * 0.56)} ${P(cx - rx, cy)}Z`;

function inked(d, col, w = 3.2, inner = "") {
  if (!d) return "";
  if (!inner) return `<path d="${d}" fill="${col}" stroke="${INK}" stroke-width="${r1(w)}" stroke-linejoin="round"/>`;
  return `<path d="${d}" fill="${col}"/>` + clipTo(d, inner) + `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${r1(w)}" stroke-linejoin="round"/>`;
}

// Perspective quad wood-grain strokes (follows exact slope of ceiling beams, planks & pilasters)
export function woodGrainQuad(quadPts, { lines = 9, seed = 5, along = "u", scale = 1, dark = 0.76, light = 0.36 } = {}) {
  const [A, B, C, D] = quadPts;
  const mapQ = (u, v) => {
    const p0 = [lerp(A[0], B[0], u), lerp(A[1], B[1], u)];
    const p1 = [lerp(D[0], C[0], u), lerp(D[1], C[1], u)];
    return [lerp(p0[0], p1[0], v), lerp(p0[1], p1[1], v)];
  };
  let dk = "", lt = "";
  for (let i = 0; i < lines; i++) {
    const h1 = hash(seed + i * 3.7), h2 = hash(seed + i * 7.3), h3 = hash(seed + i * 11.1);
    const v0 = (i + 0.22 + 0.54 * h1) / lines;
    const t0 = h2 * 0.28, t1 = lerp(t0 + 0.38, 1.0, 0.35 + 0.65 * h3);
    let d = "";
    for (let k = 0; k <= 5; k++) {
      const s = lerp(t0, t1, k / 5);
      const wv = v0 + (0.26 / lines) * Math.sin(s * 6.5 + seed + i * 1.1);
      const pt = along === "u" ? mapQ(s, clamp(wv, 0.03, 0.97)) : mapQ(clamp(wv, 0.03, 0.97), s);
      d += (k === 0 ? "M" : "L") + P(pt[0], pt[1]);
    }
    if (i % 3 === 0) lt += d; else dk += d;
  }
  return stroke(dk, mix(SHELL_COL.walnutD, INK, 0.55), 1.6 * scale, dark)
    + stroke(lt, SHELL_COL.walnutL, 1.3 * scale, light);
}

// Oxblood wallpaper with crisp 4-lozenge clusters (drawn once in <symbol> with GR.uid, placed with <use>).
// J2 measured grid: columns every 32 px, motif every 94 px, next column 47 px lower, rows sink 7 px/col right.
// Motif 34 high x 21 wide: four 13x7 lozenges with ~3 px wall between them. #924a45 left wall, #5e2a2c right of TV.
// Wall #43131c with fine grain #320c13 to #521a24; NO vertical stripes.
export function oxbloodWall(quadPts, {
  cols = 23, rows = 11, foreshorten = 0.62, sinkDir = "right",
  seed = 11, holeD = "", holeBox = null, scale = 1, darkTop = 0, darkFar = 0.72,
  focalPt = null, fadeRadius = 560,
  colStep = 32, rowStep = 94, sinkPerCol = null, motifCol = SHELL_COL.oxPat,
  phaseX = 14, phaseY = 45, farStart = 0.86,
} = {}) {
  const [TL, TR, BR, BL] = quadPts;
  const outerD = absPoly(quadPts);
  const r2 = (v) => { const q = Math.round(v * 100) / 100; return Object.is(q, -0) ? 0 : q; };

  const cStep = colStep * scale;
  const rStep = rowStep * scale;
  const sink = (sinkPerCol !== null ? sinkPerCol : (sinkDir === "right" ? 7 : sinkDir === "left" ? -7 : 0)) * scale;

  // One reusable 4-lozenge motif <symbol> (34 high x 21 wide: four 13x7 lozenges in a small cross)
  const symId = rid("dm");
  const loz = (cx, cy, rx = 3.5, ry = 6.5) => {
    const x = cx * scale, y = cy * scale, wx = rx * scale, wy = ry * scale;
    return `M${r1(x)},${r1(y - wy)}L${r1(x + wx)},${r1(y)}L${r1(x)},${r1(y + wy)}L${r1(x - wx)},${r1(y)}Z`;
  };
  const symD = loz(0, -10) + loz(-7, 0) + loz(7, 0) + loz(0, 10);
  const symDef = `<symbol id="${symId}" overflow="visible"><path d="${symD}"/></symbol>`;

  // Fine paper grain <pattern> (#320c13 to #521a24, NO vertical stripes!)
  const patId = rid("wg");
  let gDk = "", gLt = "";
  for (let i = 0; i < 150; i++) {
    const gx = hash(seed + i * 7.3 + 1.1) * 64, gy = hash(seed + i * 13.7 + 2.9) * 64;
    const ang = hash(seed + i * 19.1) * Math.PI * 2;
    const len = 0.8 + 1.8 * hash(seed + i * 5.1);
    const seg = `M${r1(gx)},${r1(gy)}l${r1(Math.cos(ang) * len)},${r1(Math.sin(ang) * len)}`;
    if (i % 2 === 0) gLt += seg; else gDk += seg;
  }
  const patDef = `<pattern id="${patId}" width="${r1(64 * scale)}" height="${r1(64 * scale)}" patternUnits="userSpaceOnUse">`
    + `<g transform="scale(${r2(scale)})">`
    + `<path d="${gDk}" fill="none" stroke="${SHELL_COL.oxDark}" stroke-width="1.2" stroke-linecap="round" opacity="0.78"/>`
    + `<path d="${gLt}" fill="none" stroke="${SHELL_COL.oxLit}" stroke-width="1.1" stroke-linecap="round" opacity="0.72"/>`
    + `</g></pattern>`;

  // Place motifs on the measured pixel lattice inside quadPts (skipping holeBox)
  const xs = [TL[0], TR[0], BR[0], BL[0]], ys = [TL[1], TR[1], BR[1], BL[1]];
  const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
  const xSpanT = (TR[0] - TL[0]) || 1, xSpanB = (BR[0] - BL[0]) || 1;
  const topYAt = (x) => lerp(TL[1], TR[1], clamp((x - TL[0]) / xSpanT, 0, 1));
  const botYAt = (x) => lerp(BL[1], BR[1], clamp((x - BL[0]) / xSpanB, 0, 1));
  const padX = 16 * scale, padY = 24 * scale;

  const cMin = Math.floor((minX - phaseX * scale - padX) / cStep);
  const cMax = Math.ceil((maxX - phaseX * scale + padX) / cStep);
  let uses = "";
  for (let c = cMin; c <= cMax; c++) {
    const ox = phaseX * scale + c * cStep;
    if (ox < minX - padX || ox > maxX + padX) continue;
    const yLo = Math.max(minY, topYAt(ox)) - padY;
    const yHi = Math.min(maxY, botYAt(ox)) + padY;
    const yOff = phaseY * scale + ((c & 1) ? rStep * 0.5 : 0) + c * sink;
    const rMin = Math.floor((yLo - yOff) / rStep);
    const rMax = Math.ceil((yHi - yOff) / rStep);
    for (let r = rMin; r <= rMax; r++) {
      const oy = yOff + r * rStep;
      if (oy < yLo || oy > yHi) continue;
      if (holeBox && ox > holeBox[0] + 10 && ox < holeBox[2] - 10 && oy > holeBox[1] + 14 && oy < holeBox[3] - 10) continue;
      uses += `<use href="#${symId}" x="${Math.round(ox)}" y="${Math.round(oy)}"/>`;
    }
  }

  const gFar = rid("wf"), gTop = rid("wt");
  const [f0, f1] = sinkDir === "right" ? [TL, TR] : sinkDir === "left" ? [TR, TL] : [BL, TL];
  const fs0 = clamp(farStart, 0.2, 0.96);
  const fsMid = lerp(fs0, 1, 0.48);
  const inner = `<defs>${symDef}${patDef}`
    + (darkFar > 0.01 ? `<linearGradient id="${gFar}" gradientUnits="userSpaceOnUse" x1="${r1(f0[0])}" y1="${r1(f0[1])}" x2="${r1(f1[0])}" y2="${r1(f1[1])}">`
      + `<stop offset="0" stop-color="${SHELL_COL.voidBlack}" stop-opacity="0"/>`
      + `<stop offset="${r2(fs0)}" stop-color="${SHELL_COL.voidBlack}" stop-opacity="0"/>`
      + `<stop offset="${r2(fsMid)}" stop-color="${SHELL_COL.oxDark}" stop-opacity="${r1(darkFar * 0.45)}"/>`
      + `<stop offset="1" stop-color="${SHELL_COL.voidBlack}" stop-opacity="${r1(darkFar)}"/></linearGradient>` : "")
    + (darkTop > 0.01 ? `<linearGradient id="${gTop}" gradientUnits="userSpaceOnUse" x1="${r1(BL[0])}" y1="${r1(lerp(TL[1], BL[1], 0.35))}" x2="${r1(TL[0])}" y2="${r1(TL[1])}">`
      + `<stop offset="0" stop-color="${SHELL_COL.voidBlack}" stop-opacity="0"/>`
      + `<stop offset="1" stop-color="${SHELL_COL.voidBlack}" stop-opacity="${r1(darkTop)}"/></linearGradient>` : "")
    + `</defs>`
    + `<path d="${outerD}" fill="url(#${patId})"/>`
    + (uses ? `<g fill="${motifCol}" opacity="0.96">${uses}</g>` : "")
    + `<path d="${outerD}" fill="url(#${patId})" opacity="0.26"/>`
    + (darkFar > 0.01 ? `<path d="${outerD}" fill="url(#${gFar})"/>` : "")
    + (darkTop > 0.01 ? `<path d="${outerD}" fill="url(#${gTop})"/>` : "");

  if (!holeD) return `<path d="${outerD}" fill="${SHELL_COL.oxBase}"/>` + clipTo(outerD, inner);
  const cid = rid("wh");
  return `<clipPath id="${cid}"><path d="${outerD}${holeD}" clip-rule="evenodd"/></clipPath>`
    + `<g clip-path="url(#${cid})"><path d="${outerD}" fill="${SHELL_COL.oxBase}"/>${inner}</g>`;
}

// Heavy carved walnut beam with warm-lit face, near-black cheek, lengthwise wood grain & thin TV rim
export function walnutBeam(facePts, cheekPts, { seed = 1, scale = 1, dark = 0.25, along = "u", mouldings = 1, rimEdge = null, rimA = 0.34 } = {}) {
  const faceC = mix(SHELL_COL.walnut, SHELL_COL.walnutD, dark);
  let s = "";
  if (cheekPts) {
    s += inked(absPoly(cheekPts), SHELL_COL.walnutCheek, 2.8 * scale,
      woodGrainQuad(cheekPts, { lines: 4, seed: seed + 13, along, scale, dark: 0.82, light: 0.12 }));
  }
  const [A, B, C, D] = facePts;
  // Subtle warm top-edge highlight band on closer beams (creates crisp 3D depth against dark cheek!)
  const litBand = along === "u"
    ? absPoly([A, B, [lerp(B[0], C[0], 0.26), lerp(B[1], C[1], 0.26)], [lerp(A[0], D[0], 0.26), lerp(A[1], D[1], 0.26)]])
    : absPoly([A, [lerp(A[0], B[0], 0.28), lerp(A[1], B[1], 0.28)], [lerp(D[0], C[0], 0.28), lerp(D[1], C[1], 0.28)], D]);
  let inner = fill(litBand, SHELL_COL.walnutL, 0.24 * (1 - dark * 0.8))
    + woodGrainQuad(facePts, { lines: 8, seed: seed + 5, along, scale, dark: 0.78, light: 0.38 * (1 - dark * 0.7) });
  for (let m = 1; m <= mouldings; m++) {
    const v = m / (mouldings + 1);
    const p0 = along === "u" ? [lerp(A[0], D[0], v), lerp(A[1], D[1], v)] : [lerp(A[0], B[0], v), lerp(A[1], B[1], v)];
    const p1 = along === "u" ? [lerp(B[0], C[0], v), lerp(B[1], C[1], v)] : [lerp(D[0], C[0], v), lerp(D[1], C[1], v)];
    inner += stroke(`M${P(p0[0], p0[1])}L${P(p1[0], p1[1])}`, INK, 2.1 * scale, 0.78)
      + stroke(`M${P(p0[0] + 1.5 * scale, p0[1] + 1.8 * scale)}L${P(p1[0] + 1.5 * scale, p1[1] + 1.8 * scale)}`, SHELL_COL.walnutL, 1.3 * scale, 0.36 * (1 - dark * 0.7));
  }
  s += inked(absPoly(facePts), faceC, 3.2 * scale, inner);
  if (rimEdge && rimA > 0.01) s += swell(rimEdge, 2.0 * scale, rimCol(), rimA);
  return s;
}

// Broad planked ceiling between heavy transverse beams, dissolving cleanly into near-black toward the rear header
function plankedCeiling(ceilQuad, { scale = 1 } = {}) {
  const d = absPoly(ceilQuad);
  const gCeil = rid("cg"), gBack = rid("cb");
  let seams = "", grainL = "", grainD = "";
  const NP = 11; // broad planks matching s3-room.jpg (not thin corrugated stripes!)
  for (let i = 0; i <= NP; i++) {
    const u = i / NP;
    const x1 = lerp(852, 1620, u), y1 = lerp(144, 12, u);
    const x0 = x1 - 680, y0 = y1 - 210;
    seams += `M${P(x0, y0)}L${P(x1, y1)}`;
    if (i < NP) {
      for (const off of [0.30, 0.65]) {
        const um = (i + off) / NP;
        const gx1 = lerp(852, 1620, um), gy1 = lerp(144, 12, um);
        if (off < 0.5) grainL += `M${P(gx1 - 680, gy1 - 210)}L${P(gx1, gy1)}`;
        else grainD += `M${P(gx1 - 680, gy1 - 210)}L${P(gx1, gy1)}`;
      }
    }
  }
  const inner = `<linearGradient id="${gCeil}" gradientUnits="userSpaceOnUse" x1="470" y1="0" x2="1080" y2="105">`
    + `<stop offset="0" stop-color="${SHELL_COL.ceilPlank}"/><stop offset="0.48" stop-color="${SHELL_COL.ceilDark}"/><stop offset="1" stop-color="${SHELL_COL.voidBlack}"/></linearGradient>`
    + `<linearGradient id="${gBack}" gradientUnits="userSpaceOnUse" x1="620" y1="0" x2="1120" y2="115">`
    + `<stop offset="0" stop-color="${SHELL_COL.voidBlack}" stop-opacity="0"/><stop offset="0.58" stop-color="${SHELL_COL.voidBlack}" stop-opacity="0.62"/><stop offset="1" stop-color="${SHELL_COL.voidBlack}" stop-opacity="0.96"/></linearGradient>`
    + `<path d="${d}" fill="url(#${gCeil})"/>`
    + stroke(grainL, SHELL_COL.walnutL, 1.4 * scale, 0.24)
    + stroke(grainD, INK, 1.3 * scale, 0.42)
    + stroke(seams, INK, 2.4 * scale, 0.88)
    + `<path d="${d}" fill="url(#${gBack})"/>`;
  return clipTo(d, inner);
}

// Pitch-black hallway interior with visible receding dark wainscot panelling & TWO faint framed pictures
export function hallwayInterior(openPts, { side = "right", scale = 1, twoSides = false } = {}) {
  const [TL, TR, BR, BL] = openPts;
  const d = absPoly(openPts);
  const w = Math.abs(TR[0] - TL[0]), h = Math.abs(BL[1] - TL[1]);
  let inner = `<path d="${d}" fill="${SHELL_COL.voidBlack}"/>`;

  const addSide = (isRight) => {
    const xOut = isRight ? TR[0] : TL[0];
    const dir = isRight ? -1 : 1;
    const xIn = xOut + dir * w * (twoSides ? 0.30 : 0.48);
    const yCeilOut = isRight ? TR[1] : TL[1];
    const yFloorOut = isRight ? BR[1] : BL[1];
    const yRailOut = lerp(yCeilOut, yFloorOut, 0.56);
    const yRailIn = lerp(yCeilOut, yFloorOut, 0.60);
    const yFloorIn = lerp(yCeilOut, yFloorOut, 0.88);

    const wainPts = [[xIn, yRailIn], [xOut, yRailOut], [xOut, yFloorOut], [xIn, yFloorIn]];
    let slats = "", panels = "";
    for (let i = 1; i <= 9; i++) {
      const u = (i / 10) ** 1.15;
      const sx = lerp(xIn, xOut, u);
      const sy0 = lerp(yRailIn, yRailOut, u), sy1 = lerp(yFloorIn, yFloorOut, u);
      slats += `M${P(sx, sy0)}L${P(sx, sy1)}`;
      if (i % 2 === 1 && i < 9) {
        const u2 = ((i + 0.82) / 10) ** 1.15;
        const sx2 = lerp(xIn, xOut, u2);
        const sy0b = lerp(yRailIn, yRailOut, u2), sy1b = lerp(yFloorIn, yFloorOut, u2);
        panels += absPoly([[sx - dir * 2, sy0 + 10 * scale], [sx2, sy0b + 10 * scale], [sx2, sy1b - 10 * scale], [sx - dir * 2, sy1 - 10 * scale]]);
      }
    }
    let out = fill(absPoly(wainPts), SHELL_COL.hallWood, 0.92)
      + stroke(panels, SHELL_COL.hallRail, 1.3 * scale, 0.58)
      + stroke(slats, SHELL_COL.voidBlack, 2.2 * scale, 0.92)
      + stroke(`M${P(xIn, yRailIn)}L${P(xOut, yRailOut)}`, SHELL_COL.hallRail, 3.6 * scale, 0.82)
      + stroke(`M${P(xIn, yRailIn + 5 * scale)}L${P(xOut, yRailOut + 5 * scale)}`, SHELL_COL.voidBlack, 2.0 * scale, 0.88);

    // Two faint dark framed hallway pictures (a third darker per Job J point 4)
    for (const [u0, u1, v0, v1] of [[0.18, 0.38, 0.26, 0.41], [0.46, 0.72, 0.14, 0.37]]) {
      const fx0 = lerp(xIn, xOut, u0), fx1 = lerp(xIn, xOut, u1);
      const fyTop0 = lerp(lerp(yCeilOut, yFloorIn, 0.14), yCeilOut, u0) + h * v0;
      const fyTop1 = lerp(lerp(yCeilOut, yFloorIn, 0.14), yCeilOut, u1) + h * (v0 - 0.02);
      const fh0 = h * (v1 - v0) * lerp(0.76, 1.0, u0);
      const fh1 = h * (v1 - v0) * lerp(0.76, 1.0, u1);
      const fp = [[fx0, fyTop0], [fx1, fyTop1], [fx1, fyTop1 + fh1], [fx0, fyTop0 + fh0]];
      const mat = fp.map((p) => [lerp(p[0], (fx0 + fx1) * 0.5, 0.24), lerp(p[1], (fyTop0 + fyTop1 + fh0) * 0.5, 0.22)]);
      out += fill(absPoly(fp), SHELL_COL.hallFrame, 0.80)
        + stroke(absPoly(fp), "#33262c", 1.7 * scale, 0.66)
        + fill(absPoly(mat), SHELL_COL.voidBlack, 0.94)
        + stroke(absPoly(mat), SHELL_COL.hallFrame, 1.0 * scale, 0.52);
    }

    const gid = rid("hv");
    out += `<linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="${r1(xOut)}" y1="0" x2="${r1(xIn)}" y2="0">`
      + `<stop offset="0" stop-color="${SHELL_COL.voidBlack}" stop-opacity="0.12"/><stop offset="0.64" stop-color="${SHELL_COL.voidBlack}" stop-opacity="0.38"/><stop offset="1" stop-color="${SHELL_COL.voidBlack}" stop-opacity="0.96"/></linearGradient>`
      + `<path d="${d}" fill="url(#${gid})"/>`;
    return out;
  };
  if (twoSides) inner += addSide(false) + addSide(true);
  else inner += addSide(side === "right");
  return clipTo(d, inner);
}

// Carved walnut hallway doorway casing (fluted pilasters, sleek stepped lintel, floral-bullseye rosette corner blocks + TV rim)
export function hallwayCasing(outerPts, innerPts, { scale = 1, tvSide = "right", tvGlow = 1 } = {}) {
  const [OTL, OTR, OBR, OBL] = outerPts;
  const [ITL, ITR, IBR, IBL] = innerPts;
  const postWR = OTR[0] - ITR[0];
  const blockHL = ITL[1] - OTL[1], blockHR = ITR[1] - OTR[1];
  const cMid = mix(SHELL_COL.walnut, SHELL_COL.walnutD, 0.22);

  let s = "";
  s += fill(absPoly([[OTL[0] - 9 * scale, OTL[1] - 4 * scale], [OTL[0], OTL[1] - 4 * scale], [OBL[0], OBL[1]], [OBL[0] - 7 * scale, OBL[1]]]), SHELL_COL.voidBlack, 0.62);

  const pilaster = (x0, yTop, x1, yBot, sd, darkAmt = 0) => {
    const plinthH = Math.min(48 * scale, (yBot - yTop) * 0.11);
    const shaft = [[x0, yTop], [x1, yTop], [x1, yBot - plinthH], [x0, yBot - plinthH]];
    let flutes = woodGrainQuad(shaft, { lines: 6, seed: sd, along: "v", scale, dark: 0.76, light: 0.34 * (1 - darkAmt * 0.6) });
    for (const u of [0.22, 0.50, 0.78]) {
      const fx = lerp(x0, x1, u);
      flutes += stroke(`M${P(fx, yTop + 7 * scale)}L${P(fx, yBot - plinthH - 7 * scale)}`, INK, 2.3 * scale, 0.88)
        + stroke(`M${P(fx + 1.9 * scale, yTop + 7 * scale)}L${P(fx + 1.9 * scale, yBot - plinthH - 7 * scale)}`, SHELL_COL.walnutL, 1.3 * scale, 0.42 * (1 - darkAmt * 0.5));
    }
    const plinth = [[x0 - 3 * scale, yBot - plinthH], [x1 + 3 * scale, yBot - plinthH], [x1 + 3 * scale, yBot], [x0 - 3 * scale, yBot]];
    return inked(absPoly(shaft), mix(cMid, SHELL_COL.walnutD, darkAmt), 3.2 * scale, flutes)
      + inked(absPoly(plinth), SHELL_COL.walnutD, 3.0 * scale, stroke(`M${P(plinth[0][0], plinth[0][1] + 4 * scale)}L${P(plinth[1][0], plinth[1][1] + 4 * scale)}`, SHELL_COL.walnutL, 1.4 * scale, 0.34));
  };
  s += pilaster(OTL[0], ITL[1], ITL[0], OBL[1], 31, 0);
  s += pilaster(ITR[0], ITR[1], OTR[0], OBR[1], 47, 0.42);

  // Inner door jamb thickness on right post
  const jambW = Math.max(8 * scale, postWR * 0.36);
  const jamb = [[ITR[0] - jambW, ITR[1] + 3 * scale], [ITR[0], ITR[1]], [IBR[0], IBR[1]], [IBR[0] - jambW, IBR[1] - 2 * scale]];
  s += inked(absPoly(jamb), SHELL_COL.walnutCheek, 2.6 * scale, woodGrainQuad(jamb, { lines: 4, seed: 53, along: "v", scale, dark: 0.82, light: 0.14 }));

  // Sleek stepped moulded lintel header
  const lintel = [[ITL[0], OTL[1] + blockHL * 0.10], [ITR[0], OTR[1] + blockHR * 0.10], [ITR[0], ITR[1]], [ITL[0], ITL[1]]];
  const gLin = rid("ln");
  let lm = woodGrainQuad(lintel, { lines: 5, seed: 61, along: "u", scale, dark: 0.74, light: 0.36 });
  for (const v of [0.28, 0.56, 0.82]) {
    const a = [lerp(lintel[0][0], lintel[3][0], v), lerp(lintel[0][1], lintel[3][1], v)];
    const b = [lerp(lintel[1][0], lintel[2][0], v), lerp(lintel[1][1], lintel[2][1], v)];
    lm += stroke(`M${P(a[0], a[1])}L${P(b[0], b[1])}`, INK, 2.2 * scale, 0.84)
      + stroke(`M${P(a[0], a[1] + 2.2 * scale)}L${P(b[0], b[1] + 2.2 * scale)}`, SHELL_COL.walnutL, 1.3 * scale, 0.38);
  }
  lm += `<linearGradient id="${gLin}" gradientUnits="userSpaceOnUse" x1="${r1(ITL[0])}" y1="0" x2="${r1(ITR[0])}" y2="0">`
    + `<stop offset="0" stop-color="${SHELL_COL.voidBlack}" stop-opacity="0"/><stop offset="1" stop-color="${SHELL_COL.voidBlack}" stop-opacity="0.56"/></linearGradient>`
    + `<path d="${absPoly(lintel)}" fill="url(#${gLin})"/>`;
  s += inked(absPoly(lintel), cMid, 3.2 * scale, lm);

  // Projecting top crown cap over lintel
  const crown = [[OTL[0] - 5 * scale, OTL[1] - 8 * scale], [OTR[0] + 5 * scale, OTR[1] - 6.5 * scale], [OTR[0] + 2 * scale, OTR[1] + 2 * scale], [OTL[0] - 2 * scale, OTL[1] + 2 * scale]];
  s += inked(absPoly(crown), SHELL_COL.walnutD, 2.8 * scale,
    stroke(`M${P(crown[0][0], crown[0][1] + 2.4 * scale)}L${P(crown[1][0], crown[1][1] + 2.4 * scale)}`, SHELL_COL.walnutL, 1.5 * scale, 0.36));

  // Crisp carved bullseye-rosette corner blocks (framed square + notched outer ring + inner boss)
  const cornerBlock = (x0, y0, x1, y1, darkAmt = 0) => {
    const bx = [[x0 - 2 * scale, y0], [x1 + 2 * scale, y0 + (y1 - y0) * 0.06], [x1 + 2 * scale, y1], [x0 - 2 * scale, y1 - (y1 - y0) * 0.04]];
    const cx = (x0 + x1) * 0.5, cy = (y0 + y1) * 0.5;
    const rx = (x1 - x0) * 0.33, ry = (y1 - y0) * 0.30;
    let petals = "";
    for (let k = 0; k < 8; k++) {
      const an = (k / 8) * Math.PI * 2;
      petals += `M${P(cx + Math.cos(an) * rx * 0.45, cy + Math.sin(an) * ry * 0.45)}L${P(cx + Math.cos(an) * rx * 0.96, cy + Math.sin(an) * ry * 0.96)}`;
    }
    const ros = stroke(absPoly([[x0 + 3 * scale, y0 + 4 * scale], [x1 - 3 * scale, y0 + 5 * scale], [x1 - 3 * scale, y1 - 4 * scale], [x0 + 3 * scale, y1 - 5 * scale]]), INK, 1.7 * scale, 0.78)
      + stroke(ovalD(cx, cy, rx, ry), INK, 2.3 * scale, 0.88)
      + stroke(petals, INK, 1.4 * scale, 0.72)
      + stroke(ovalD(cx + 1, cy - 1, rx * 0.88, ry * 0.88), SHELL_COL.walnutL, 1.3 * scale, 0.48 * (1 - darkAmt * 0.6))
      + fill(ovalD(cx, cy, rx * 0.40, ry * 0.40), SHELL_COL.walnutD, 0.92)
      + stroke(ovalD(cx, cy, rx * 0.40, ry * 0.40), INK, 1.8 * scale, 0.9);
    return inked(absPoly(bx), mix(SHELL_COL.walnut, SHELL_COL.walnutD, darkAmt), 3.0 * scale, ros);
  };
  s += cornerBlock(OTL[0], OTL[1], ITL[0], ITL[1], 0);
  s += cornerBlock(ITR[0], OTR[1], OTR[0], ITR[1], 0.48);

  if (tvSide === "right" && tvGlow > 0.02) {
    // Tapered quadratic lens rim (exact endpoints, zero Catmull-Rom overshoot past lintel or beam)
    const taperRim = (p0, p1, w, op) => {
      const dx = p1[0] - p0[0], dy = p1[1] - p0[1], L = Math.hypot(dx, dy) || 1;
      const nx = (-dy / L) * w, ny = (dx / L) * w;
      const mx = (p0[0] + p1[0]) * 0.5, my = (p0[1] + p1[1]) * 0.5;
      const a3 = clamp(op).toFixed(3);
      return `<path d="M${P(p0[0], p0[1])}Q${P(mx + nx, my + ny)} ${P(p1[0], p1[1])}Q${P(mx - nx, my - ny)} ${P(p0[0], p0[1])}Z" fill="${rimCol()}" opacity="${a3}"/>`;
    };
    s += taperRim([ITL[0] - 1.5 * scale, ITL[1] + 6 * scale], [IBL[0] - 1.5 * scale, IBL[1] - 4 * scale], 2.2 * scale, 0.48 * tvGlow)
      + taperRim([ITL[0] + 1.5 * scale, OTL[1] + 4 * scale], [ITL[0] + 1.5 * scale, ITL[1] - 2 * scale], 1.7 * scale, 0.34 * tvGlow)
      + taperRim([ITR[0] - 1.2 * scale, ITR[1] + 14 * scale], [IBR[0] - 1.2 * scale, IBR[1] - 6 * scale], 1.6 * scale, 0.24 * tvGlow);
  }
  return s;
}

// Rear dark moonlit kitchen doorway with ruffled cafe curtain, canisters, crisp 6-panel open door & luminous moonlight crack
export function rearKitchenDoor({ x = 1178, y = 164, w = 204, h = 444, scale = 1, open = 1 } = {}) {
  const openX = x + w * lerp(0.92, 0.65, clamp(open));
  const topY = y + 18 * scale;
  const roomD = absPoly([[x, topY], [openX + 6 * scale, topY], [openX + 6 * scale, y + h], [x, y + h]]);
  const wx0 = x + w * 0.28, wx1 = openX - 4 * scale, wy0 = y + h * 0.08, wy1 = y + h * 0.42;
  const cy0 = y + h * 0.50;
  const op = clamp(open);

  let kIn = fill(roomD, SHELL_COL.kitDark);
  // Dark upper cabinet with recessed door panel
  kIn += inked(absPoly([[x + 4 * scale, wy0 - 6 * scale], [wx0 - 4 * scale, wy0 - 6 * scale], [wx0 - 4 * scale, wy1 - 8 * scale], [x + 4 * scale, wy1 - 8 * scale]]), SHELL_COL.kitCab, 2.0 * scale,
    stroke(absPoly([[x + 10 * scale, wy0], [wx0 - 10 * scale, wy0], [wx0 - 10 * scale, wy1 - 14 * scale], [x + 10 * scale, wy1 - 14 * scale]]), INK, 1.6 * scale, 0.85));

  // Dim moonlit paned window with ruffled scalloped cafe curtain
  if (wx1 > wx0 + 8 * scale) {
    const curY = lerp(wy0, wy1, 0.62);
    const cPts = [[wx0, wy0], [wx1, wy0], [wx1, curY]];
    let pleats = "";
    for (let i = 6; i >= 0; i--) cPts.push([lerp(wx0, wx1, i / 6), curY + (i % 2 ? 4 : -3) * scale]);
    for (let i = 1; i < 6; i++) {
      const fx = lerp(wx0, wx1, i / 6);
      pleats += stroke(`M${P(fx, wy0 + 12 * scale)}L${P(fx + jit(i, 2), curY)}`, INK, 1.6 * scale, 0.72);
    }
    kIn += inked(absPoly([[wx0, wy0], [wx1, wy0], [wx1, wy1], [wx0, wy1]]), SHELL_COL.kitGlass, 2.2 * scale,
      fill(absPoly(cPts), SHELL_COL.kitCurtain, 0.94) + pleats
      + stroke(`M${P(wx0, wy0 + 12 * scale)}L${P(wx1, wy0 + 12 * scale)}`, INK, 1.6 * scale, 0.8)
      + stroke(`M${P((wx0 + wx1) * 0.5, curY)}L${P((wx0 + wx1) * 0.5, wy1)}`, INK, 1.8 * scale, 0.88)
      + stroke(`M${P(wx0 + 2 * scale, wy1 - 1 * scale)}L${P(wx1 - 2 * scale, wy1 - 1 * scale)}`, "#677da2", 1.4 * scale, 0.28 * op));
  }

  // Dark lower counter cabinet & two dim ceramic canisters
  kIn += inked(absPoly([[x + 2 * scale, cy0], [openX, cy0], [openX, y + h - 20 * scale], [x + 2 * scale, y + h - 20 * scale]]), SHELL_COL.kitCab, 2.2 * scale,
    stroke(`M${P(x + 2 * scale, cy0 + 18 * scale)}L${P(openX, cy0 + 18 * scale)}M${P(x + w * 0.28, cy0 + 18 * scale)}L${P(x + w * 0.28, y + h - 22 * scale)}`, INK, 1.8 * scale, 0.88));
  for (const [cx, cw, ch] of [[x + w * 0.10, 15, 22], [x + w * 0.22, 13, 18]]) {
    kIn += inked(absPoly([[cx, cy0 - ch * scale], [cx + cw * scale, cy0 - ch * scale], [cx + cw * scale, cy0], [cx, cy0]]), mix(SHELL_COL.kitCurtain, SHELL_COL.kitCab, 0.56), 1.6 * scale);
  }
  const counterRim = stroke(`M${P(x + 6 * scale, cy0 + 1 * scale)}L${P(openX - 2 * scale, cy0 + 1 * scale)}`, "#677da2", 1.4 * scale, 0.30 * op);

  // Dark 6-panel open kitchen door leaf (a third darker per Job J point 4)
  const doorPts = [[openX, topY - 12 * scale], [x + w, y + 20 * scale], [x + w, y + h - 6 * scale], [openX, y + h + 4 * scale]];
  let panels = "";
  for (const [v0, v1] of [[0.07, 0.26], [0.31, 0.54], [0.60, 0.86]]) {
    for (const [u0, u1] of [[0.13, 0.45], [0.55, 0.86]]) {
      const pQuad = [
        [lerp(openX, x + w, u0), lerp(topY - 8 * scale, y + h, v0) + u0 * 14 * scale],
        [lerp(openX, x + w, u1), lerp(topY - 8 * scale, y + h, v0) + u1 * 14 * scale],
        [lerp(openX, x + w, u1), lerp(topY - 8 * scale, y + h, v1) + u1 * 8 * scale],
        [lerp(openX, x + w, u0), lerp(topY - 8 * scale, y + h, v1) + u0 * 8 * scale],
      ];
      panels += fill(absPoly(pQuad), SHELL_COL.kitDark, 0.72)
        + stroke(absPoly(pQuad), INK, 2.2 * scale, 0.92)
        + stroke(`M${P(pQuad[0][0] + 1.5, pQuad[0][1] + 2)}L${P(pQuad[3][0] + 1.5, pQuad[3][1] - 2)}`, "#252f41", 1.2 * scale, 0.34);
    }
  }
  panels += inked(ovalD(openX + 11 * scale, y + h * 0.49, 5.2 * scale, 6.2 * scale), SHELL_COL.walnutD, 1.6 * scale,
    fill(ovalD(openX + 9.2 * scale, y + h * 0.485, 2.2 * scale, 2.6 * scale), "#909eb2", 0.56 * op));

  // Subdued pale-blue moonlight crack (a third darker per Job J point 4)
  const gGlow = rid("kg");
  const crackY0 = topY - 10 * scale, crackY1 = y + h - 4 * scale;
  const crackGlow = `<linearGradient id="${gGlow}" gradientUnits="userSpaceOnUse" x1="${r1(openX - 11 * scale)}" y1="0" x2="${r1(openX + 8 * scale)}" y2="0">`
    + `<stop offset="0" stop-color="#4a6999" stop-opacity="0"/><stop offset="0.55" stop-color="#5f80aa" stop-opacity="${r1(0.36 * op)}"/><stop offset="1" stop-color="#4a6999" stop-opacity="0"/></linearGradient>`
    + `<rect x="${r1(openX - 11 * scale)}" y="${r1(crackY0 + 6 * scale)}" width="${r1(19 * scale)}" height="${r1(crackY1 - crackY0 - 6 * scale)}" fill="url(#${gGlow})" style="mix-blend-mode:screen"/>`
    + stroke(`M${P(openX - 0.6 * scale, crackY0 + 4 * scale)}L${P(openX - 0.6 * scale, crackY1)}`, "#8698ab", 3.0 * scale, 0.60 * op)
    + stroke(`M${P(openX - 0.6 * scale, crackY0 + 18 * scale)}L${P(openX - 0.6 * scale, crackY1 - 6 * scale)}`, "#a2a6ab", 1.5 * scale, 0.64 * op);
  const floorSliver = fill(absPoly([
    [openX - 2 * scale, y + h - 22 * scale], [openX + 5 * scale, y + h - 16 * scale],
    [x + w * 0.14, y + h + 8 * scale], [x + w * 0.02, y + h + 4 * scale],
  ]), "#7a8eaa", 0.42 * op, "screen");

  return clipTo(roomD, kIn + counterRim)
    + floorSliver
    + inked(absPoly(doorPts), SHELL_COL.kitDoor, 3.0 * scale, panels)
    + crackGlow;
}

// Master s3-room shell builder (1536x1024 + full 14-degree bleed [-380..1940 x -660..2540])
export function masterShell({ kitchenDoor = 1, tvGlow = 1 } = {}) {
  const hallOpen = [[550, 141], [777, 201], [777, 623], [550, 621]];
  // Slimmer foreshortened right pilaster (811 vs 823) & sleeker lintel matching s3-room.jpg!
  const hallOuter = [[508, 92], [811, 174], [811, 624], [508, 622]];
  const hallOpenD = absPoly(hallOpen);
  const hallHoleD = absPoly([...hallOpen].reverse());

  const hall = hallwayInterior(hallOpen, { side: "right", scale: 1 });

  // Black backdrop with REAL evenodd cutout for hallOpen so S.hall shows cleanly through the doorway!
  let wall = `<path d="M-380,-660L1940,-660L1940,2540L-380,2540Z${hallHoleD}" fill="${SHELL_COL.voidBlack}" fill-rule="evenodd"/>`;
  wall += oxbloodWall([[-360, -227], [852, 143], [852, 624], [-360, 722]], {
    seed: 11, holeD: hallHoleD, holeBox: [550, 141, 777, 623],
    colStep: 32, rowStep: 94, sinkPerCol: 7, motifCol: "#924a45",
    darkTop: 0, darkFar: 0.72, farStart: 0.88,
  });
  wall += inked(absPoly([[-360, 695], [510, 604], [510, 624], [-360, 722]]), SHELL_COL.walnutD, 3.0)
    + inked(absPoly([[809, 606], [854, 609], [854, 625], [809, 624]]), SHELL_COL.walnutD, 2.8);

  // Broad planked ceiling dissolving cleanly into near-black toward the rear alcove (extended left for 14-deg tip)
  wall += plankedCeiling([[-380, -640], [1900, -640], [1900, 56], [852, 146], [-380, -238]], { scale: 1 });

  // Heavy transverse beams 1, 2, 3
  wall += walnutBeam([[540, 35], [810, -145], [888, -145], [586, 51]], [[586, 51], [888, -145], [902, -134], [596, 56]], { seed: 201, dark: 0.08, mouldings: 1, rimEdge: [[584, 50], [848, -120]], rimA: 0.24 * tvGlow });
  wall += walnutBeam([[653, 75], [1160, -175], [1262, -175], [710, 94]], [[710, 94], [1262, -175], [1276, -162], [722, 99]], { seed: 211, dark: 0.28, mouldings: 1, rimEdge: [[708, 93], [1120, -110]], rimA: 0.18 * tvGlow });
  wall += walnutBeam([[768, 115], [1545, -155], [1665, -155], [817, 131]], [[817, 131], [1665, -155], [1678, -142], [828, 136]], { seed: 223, dark: 0.72, mouldings: 1 });
  // Very dark rear ceiling header beam (sinks into rear alcove darkness, eliminating bright E2 bar!)
  wall += walnutBeam([[852, 134], [1394, 42], [1394, 64], [852, 152]], null, { seed: 233, dark: 0.94, mouldings: 1 });
  // Stepped carved left-wall cornice extended to -380 + overhanging mitered corner return cap & drop shadow at (852, 143)
  wall += walnutBeam([[-380, -261], [852, 122], [852, 148], [-380, -227]], [[-380, -227], [852, 148], [852, 160], [-380, -213]], { seed: 241, dark: 0.22, mouldings: 3, rimEdge: [[360, -2], [730, 112]], rimA: 0.22 * tvGlow });
  wall += inked(absPoly([[844, 120], [862, 126], [858, 156], [844, 150]]), SHELL_COL.walnutD, 2.4)
    + fill(absPoly([[830, 152], [860, 156], [856, 174], [824, 166]]), SHELL_COL.voidBlack, 0.72);

  // Localized far-corner depth shadow over rear header & corner (sinks back corner to #030207)
  const gCor = rid("cor"), gHdr = rid("hdr");
  wall += `<radialGradient id="${gCor}" gradientUnits="userSpaceOnUse" cx="865" cy="146" r="175">`
    + `<stop offset="0" stop-color="${SHELL_COL.voidBlack}" stop-opacity="0.76"/><stop offset="0.60" stop-color="${SHELL_COL.voidBlack}" stop-opacity="0.28"/><stop offset="1" stop-color="${SHELL_COL.voidBlack}" stop-opacity="0"/></radialGradient>`
    + `<path d="M700,15L1060,15L1060,295L700,295Z" fill="url(#${gCor})"/>`
    + `<linearGradient id="${gHdr}" gradientUnits="userSpaceOnUse" x1="880" y1="0" x2="1120" y2="120">`
    + `<stop offset="0" stop-color="${SHELL_COL.voidBlack}" stop-opacity="0"/><stop offset="1" stop-color="${SHELL_COL.voidBlack}" stop-opacity="0.62"/></linearGradient>`
    + `<path d="M852,0L1390,0L1390,155L852,155Z" fill="url(#${gHdr})"/>`;

  // Right foreground oxblood diamond wall & slimmer crisp fluted vertical pilaster
  wall += oxbloodWall([[1438, -620], [1920, -620], [1920, 460], [1438, 460]], {
    sinkDir: "left", seed: 29, colStep: 32, rowStep: 94, sinkPerCol: 0, motifCol: "#5e2a2c",
    darkTop: 0.04, darkFar: 0.14, farStart: 0.85,
  });
  wall += walnutBeam([[1390, -640], [1438, -640], [1438, 445], [1390, 445]], [[1378, -640], [1390, -640], [1390, 445], [1378, 445]], { seed: 251, dark: 0.20, along: "v", mouldings: 3, rimEdge: [[1391, 4], [1391, 435]], rimA: 0.28 * tvGlow });

  wall += hallwayCasing(hallOuter, hallOpen, { scale: 1, tvSide: "right", tvGlow });
  wall += rearKitchenDoor({ x: 1178, y: 164, w: 204, h: 444, scale: 1, open: kitchenDoor });

  return { hall, wall, hallOpenD, hallHoleD, wallClipD: "M-360,-227L852,143L852,624L-360,722Z" };
}
