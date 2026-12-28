// The Green Ribbon — Job D: heavy walnut television set (bulging CRT, crisp animated snow,
// knobs, 9 slatted speaker bars, brass-ferruled legs) and carved arched walnut hall mirror.
// Coordinates default 1:1 to storyboards/series/legend/green-ribbon/design/ref/s3-room.jpg (1536x1024).
import * as GR from "./legend-gr-look.mjs";

const { INK, E, lerp, clamp, hash, mix, r1, uid, swell } = GR;

// Fixed night-television palette matched to s3-room.jpg (zero green anywhere)
const W_GRAIN = "#150908";
const W_DARK  = "#1f0e0c";
const W_SIDE  = "#2c1410";
const W_BASE  = "#3e1d16";
const W_MID   = "#552a1f";
const W_HI    = "#78402e";

const BR_DARK  = "#3e2612";
const BR_MID   = "#7e5a2b";
const BR_HI    = "#b88d4a";
const BR_GLINT = "#e4c47a";

const BEZ_DARK = "#171c2b";
const BEZ_MID  = "#2d3852";
const BEZ_LIT  = "#627aa8";
const BEZ_RIM  = "#a6c4f4";

const CRT_DARK = "#0c111d";
const CRT_MID  = "#1c263c";

const MIR_DEEP   = "#070811";
const MIR_BASE   = "#11131f";
const MIR_HAZE   = "#25304c";
const MIR_SCR    = "#88a4d6";
const MIR_SCR_HI = "#cce2ff";

const SN_CENTER = "#e6f2ff";
const SN_MID    = "#9cc0f6";
const SN_EDGE   = "#567bc4";
const SN_WHITE  = "#ffffff";
const SN_ICE    = "#e0eeff";
const SN_BLUE   = "#6086d2";
const SN_PIT    = "#2c4680";

const P = (x, y) => `${r1(x)},${r1(y)}`;
const opA = (a) => (a >= 0.995 ? "" : ` opacity="${Math.round(clamp(a) * 100) / 100}"`);
const fill = (d, c, a = 1) => (!d || a <= 0.005 ? "" : `<path d="${d}" fill="${c}"${opA(a)}/>`);
const stroke = (d, c, w, a = 1) => (!d || a <= 0.005 || w < 0.15 ? "" : `<path d="${d}" fill="none" stroke="${c}" stroke-width="${r1(w)}" stroke-linecap="round" stroke-linejoin="round"${opA(a)}/>`);
const rimCol = () => GR.moodRim();

function absPoly(pts, closed = true) {
  if (!pts.length) return "";
  let d = `M${P(pts[0][0], pts[0][1])}`;
  for (let i = 1; i < pts.length; i++) d += `L${P(pts[i][0], pts[i][1])}`;
  return closed ? d + "Z" : d;
}

function ovalD(cx, cy, rx, ry = rx) {
  const kx = rx * 0.56, ky = ry * 0.56;
  return `M${P(cx - rx, cy)}C${P(cx - rx, cy - ky)} ${P(cx - kx, cy - ry)} ${P(cx, cy - ry)}`
    + `C${P(cx + kx, cy - ry)} ${P(cx + rx, cy - ky)} ${P(cx + rx, cy)}`
    + `C${P(cx + rx, cy + ky)} ${P(cx + kx, cy + ry)} ${P(cx, cy + ry)}`
    + `C${P(cx - kx, cy + ry)} ${P(cx - rx, cy + ky)} ${P(cx - rx, cy)}Z`;
}

function lens(ax, ay, bx, by, w, bend = 0) {
  const dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy) || 1;
  const nx = -dy / L, ny = dx / L, mx = (ax + bx) * 0.5, my = (ay + by) * 0.5;
  return `M${P(ax, ay)}Q${P(mx + nx * (bend + w), my + ny * (bend + w))} ${P(bx, by)}Q${P(mx + nx * (bend - w), my + ny * (bend - w))} ${P(ax, ay)}Z`;
}

function clipTo(d, inner) {
  if (!d || !inner) return "";
  const id = uid("cl");
  return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`;
}

function inked(d, col, w = 3.8, inner = "", sh = [-1.2, 1.4]) {
  if (!d) return "";
  const shInk = `<path d="${d}" fill="${INK}" stroke="${INK}" stroke-width="${r1(w)}" stroke-linejoin="round" transform="translate(${r1(sh[0])} ${r1(sh[1])})"/>`;
  if (!inner) return shInk + `<path d="${d}" fill="${col}" stroke="${INK}" stroke-width="${r1(w * 0.84)}" stroke-linejoin="round"/>`;
  return shInk + `<path d="${d}" fill="${col}"/>` + clipTo(d, inner) + `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${r1(w * 0.86)}" stroke-linejoin="round"/>`;
}

// Perspective-aligned wood grain along any 4-corner board quad [TL, TR, BR, BL]
function boardGrain(q, { n = 8, seed = 11, along = "v", scale = 1, colD = W_GRAIN, colL = W_HI, knot = false } = {}) {
  const pt = (u, v) => [
    lerp(lerp(q[0][0], q[1][0], u), lerp(q[3][0], q[2][0], u), v),
    lerp(lerp(q[0][1], q[1][1], u), lerp(q[3][1], q[2][1], u), v),
  ];
  let dk = "", lt = "";
  for (let i = 0; i < n; i++) {
    const h1 = hash(seed + i * 3.7), h2 = hash(seed + i * 7.3), h3 = hash(seed + i * 13.1);
    const lane = (i + 0.22 + 0.56 * h1) / n;
    const t0 = h2 * 0.28, t1 = clamp(t0 + 0.42 + 0.52 * h3, 0.25, 0.99);
    const a = along === "v" ? pt(lane, t0) : pt(t0, lane);
    const b = along === "v" ? pt(clamp(lane + (h3 - 0.5) * 0.05, 0.03, 0.97), t1) : pt(t1, clamp(lane + (h3 - 0.5) * 0.05, 0.03, 0.97));
    const d = lens(a[0], a[1], b[0], b[1], (0.65 + 0.85 * h1) * scale, (h2 - 0.5) * 2.4 * scale);
    if (i % 4 === 1) lt += d; else dk += d;
  }
  if (knot && hash(seed + 41) > 0.35) {
    const kc = pt(0.28 + 0.44 * hash(seed + 43), 0.25 + 0.5 * hash(seed + 47));
    dk += ovalD(kc[0], kc[1], (along === "v" ? 2.4 : 5.2) * scale, (along === "v" ? 5.2 : 2.4) * scale);
  }
  return fill(dk, colD, 0.72) + fill(lt, colL, 0.32);
}

// ================================================================
// 1. CARVED ARCHED WALNUT HALL MIRROR
//    Stepped triple arch mouldings, 7-leaf shell crest, stepped
//    capitals & fluted pilasters, dark old glass #11131f with
//    slanting pale-blue scratches of light.
// ================================================================
export function hallMirror({
  x = 245, y = 12, w = 215, h = 354, skewY = 46, scale = 1,
  reflection = "", showDoorwayInGlass = false, tvGlow = 1,
} = {}) {
  const cx = x + w * 0.50;
  const springY = y + w * 0.56;
  const sy = (px) => ((px - cx) / (w || 1)) * skewY;

  const archPts = (x0, x1, topY, spY, botY, N = 22) => {
    const mx = (x0 + x1) * 0.5, rx = (x1 - x0) * 0.5, ry = Math.max(8, spY - topY);
    const pts = [[x0, botY + sy(x0)], [x0, spY + sy(x0)]];
    for (let i = 0; i <= N; i++) {
      const a = Math.PI + (i / N) * Math.PI;
      const px = mx + Math.cos(a) * rx;
      pts.push([px, spY + Math.sin(a) * ry + sy(px)]);
    }
    pts.push([x1, spY + sy(x1)], [x1, botY + sy(x1)]);
    return pts;
  };

  // Outer stepped silhouette (flares out compactly at left & right capitals, receding right stile slightly narrower)
  const capW = w * 0.036;
  const outerPts = [
    [x + w * 0.042, y + h + sy(x + w * 0.042)],
    [x + w * 0.042, springY + 13 * scale + sy(x + w * 0.042)],
    [x + w * 0.008, springY + 8 * scale + sy(x)],
    [x - capW, springY + 1 * scale + sy(x - capW)],
    [x - capW, springY - 7 * scale + sy(x - capW)],
    [x + w * 0.018, springY - 11 * scale + sy(x)],
  ];
  for (let i = 0; i <= 24; i++) {
    const a = Math.PI + (i / 24) * Math.PI;
    const px = cx + Math.cos(a) * w * 0.482;
    outerPts.push([px, springY + Math.sin(a) * (springY - y) + sy(px)]);
  }
  outerPts.push(
    [x + w * 0.982, springY - 11 * scale + sy(x + w)],
    [x + w + capW * 0.85, springY - 7 * scale + sy(x + w + capW)],
    [x + w + capW * 0.85, springY + 1 * scale + sy(x + w + capW)],
    [x + w * 0.992, springY + 8 * scale + sy(x + w)],
    [x + w * 0.962, springY + 13 * scale + sy(x + w * 0.962)],
    [x + w * 0.962, y + h + sy(x + w * 0.962)],
  );
  const outerD = absPoly(outerPts);

  // Three tight stepped concentric arch mouldings + inner glass opening (278..424, round top at y=78)
  const m1bD = absPoly(archPts(x + w * 0.064, x + w * 0.936, y + (springY - y) * 0.085, springY + 0 * scale, y + h, 24));
  const m2D  = absPoly(archPts(x + w * 0.088, x + w * 0.914, y + (springY - y) * 0.155, springY + 3 * scale, y + h, 22));
  const m3D  = absPoly(archPts(x + w * 0.132, x + w * 0.860, y + (springY - y) * 0.490, springY + 9 * scale, y + h, 20));
  const gx0 = x + w * 0.153, gx1 = x + w * 0.833;
  const gcx = (gx0 + gx1) * 0.5, glassTop = y + (springY - y) * 0.548, gSpring = springY + 11 * scale;
  const glassPts = archPts(gx0, gx1, glassTop, gSpring, y + h - 4 * scale, 20);
  const glassD = absPoly(glassPts);

  // Subtle wall shadow cast down-left behind mirror
  const wallShadow = `<path d="${outerD}" fill="${E.black}" opacity="0.68" transform="translate(${r1(-6 * scale)} ${r1(6 * scale)})"/>`;

  // Carved walnut frame interior with fine vertical grain & tight stepped arch ridges
  let carving = boardGrain([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], { n: 24, seed: 91, along: "v", scale, knot: true });
  // Step 1 outer bevel + Step 2 recessed cove
  carving += fill(m1bD, W_MID, 0.38) + stroke(m1bD, INK, 2.2 * scale, 0.94);
  const outerHiPts = [];
  for (let i = 3; i <= 22; i++) {
    const a = Math.PI + (i / 24) * Math.PI;
    const px = cx + Math.cos(a) * w * 0.454;
    outerHiPts.push([px, springY + Math.sin(a) * (springY - y - 5.5 * scale) + sy(px)]);
  }
  carving += stroke(absPoly(outerHiPts, false), W_HI, 1.8 * scale, 0.58);

  carving += fill(m2D, W_DARK, 0.95) + stroke(m2D, INK, 2.4 * scale, 0.95);
  const coveHiPts = [];
  for (let i = 2; i <= 20; i++) {
    const a = Math.PI + (i / 22) * Math.PI;
    const px = cx + Math.cos(a) * w * 0.404;
    coveHiPts.push([px, springY + Math.sin(a) * (springY - y - 18.5 * scale) + sy(px)]);
  }
  carving += stroke(absPoly(coveHiPts, false), W_HI, 1.3 * scale, 0.46);

  // Plump wide 7-lobe carved shell crest filling the arch crescent around (350, 45) + flanking carved scrolls
  const hubX = cx - 2 * scale;
  const hubY = lerp(y, glassTop, 0.84) + sy(hubX);
  const fanR = (glassTop - y) * 0.72;
  // Flanking acanthus leaf scrolls filling the left & right arch shoulders
  for (const dir of [-1, 1]) {
    for (const [k, a0, a1, rw] of [[0, 0.58, 0.98, 7.6], [1, 0.92, 1.34, 5.6]]) {
      const ang0 = -Math.PI * 0.5 + dir * a0;
      const ang1 = -Math.PI * 0.5 + dir * a1;
      const p0x = cx + Math.cos(ang0) * w * 0.355, p0y = springY + Math.sin(ang0) * (springY - y - 26 * scale) + sy(p0x);
      const p1x = cx + Math.cos(ang1) * w * 0.388, p1y = springY + Math.sin(ang1) * (springY - y - 23 * scale) + sy(p1x);
      const sc = lens(p0x, p0y, p1x, p1y, rw * scale, -dir * (3.4 - k) * scale);
      carving += fill(sc, W_MID, 0.94) + stroke(sc, INK, 1.9 * scale, 0.95)
        + stroke(`M${P(lerp(p0x, p1x, 0.15), lerp(p0y, p1y, 0.15))}Q${P((p0x + p1x) * 0.5, (p0y + p1y) * 0.5 - 2 * scale)} ${P(lerp(p0x, p1x, 0.85), lerp(p0y, p1y, 0.85))}`, W_HI, 1.2 * scale, 0.60);
    }
  }
  // 7 wider scalloped shell petals radiating upward across the crescent
  for (let i = -3; i <= 3; i++) {
    const an = -Math.PI * 0.5 + i * 0.285;
    const len = fanR * (1.02 - Math.abs(i) * 0.06);
    const bx = hubX + i * 2.8 * scale, by = hubY + 1 * scale;
    const tx = hubX + Math.cos(an) * len * 1.20;
    const ty = hubY + Math.sin(an) * len * 0.86 + sy(tx) * 0.36;
    const dx = tx - bx, dy = ty - by, L = Math.hypot(dx, dy) || 1;
    const nx = -dy / L, ny = dx / L;
    const lobeW = (7.2 - Math.abs(i) * 0.45) * scale;
    const pMidL = [lerp(bx, tx, 0.72) + nx * lobeW, lerp(by, ty, 0.72) + ny * lobeW];
    const pMidR = [lerp(bx, tx, 0.72) - nx * lobeW, lerp(by, ty, 0.72) - ny * lobeW];
    const petalD = `M${P(bx, by)}Q${P(lerp(bx, pMidL[0], 0.55), lerp(by, pMidL[1], 0.55))} ${P(...pMidL)}`
      + `Q${P(tx + nx * lobeW * 0.48, ty + ny * lobeW * 0.48)} ${P(tx, ty)}`
      + `Q${P(tx - nx * lobeW * 0.48, ty - ny * lobeW * 0.48)} ${P(...pMidR)}`
      + `Q${P(lerp(bx, pMidR[0], 0.55), lerp(by, pMidR[1], 0.55))} ${P(bx, by)}Z`;
    carving += fill(petalD, W_MID, 0.98)
      + fill(lens(bx, by, lerp(bx, tx, 0.82), lerp(by, ty, 0.82), lobeW * 0.40, i * 0.4 * scale), W_HI, 0.56)
      + stroke(`M${P(lerp(bx, tx, 0.28), lerp(by, ty, 0.28))}L${P(lerp(bx, tx, 0.84), lerp(by, ty, 0.84))}`, W_DARK, 1.0 * scale, 0.55)
      + stroke(petalD, INK, 2.0 * scale, 0.96);
  }
  carving += inked(ovalD(hubX, hubY + 2 * scale, 9.5 * scale, 5.2 * scale), W_MID, 1.8 * scale,
    fill(ovalD(hubX - 1 * scale, hubY + 0.8 * scale, 5.0 * scale, 2.2 * scale), W_HI, 0.58), [-0.6, 0.8]);

  // Step 3: crisp narrow inner raised arch moulding ring right around glass
  carving += fill(m3D, W_BASE, 0.98)
    + stroke(m3D, INK, 2.5 * scale, 0.95)
    + stroke(absPoly(archPts(x + w * 0.140, x + w * 0.848, y + (springY - y) * 0.518, springY + 10 * scale, y + h, 18), false), W_HI, 1.4 * scale, 0.55);

  // Compact stepped architectural capitals (262,112 & 440,152) & tight 3-flute pilasters
  for (const side of [-1, 1]) {
    const sx = side < 0 ? x + w * 0.08 : x + w * 0.912;
    const pw = side < 0 ? 1.0 : 0.86; // slight perspective narrowing on far right stile
    const cy0 = springY + sy(sx);
    const tiers = [
      { dy: -10, dh: 6.5, hw: 16.5 * pw, col: W_MID },
      { dy: -3.5, dh: 5.5, hw: 13.8 * pw, col: W_BASE },
      { dy: 2.0, dh: 5.5, hw: 11.4 * pw, col: W_DARK },
    ];
    for (const tr of tiers) {
      const lx = sx - tr.hw * scale, rx = sx + tr.hw * scale;
      const q = [
        [lx, cy0 + tr.dy * scale + sy(lx) - sy(sx)],
        [rx, cy0 + tr.dy * scale + sy(rx) - sy(sx)],
        [rx, cy0 + (tr.dy + tr.dh) * scale + sy(rx) - sy(sx)],
        [lx, cy0 + (tr.dy + tr.dh) * scale + sy(lx) - sy(sx)],
      ];
      carving += fill(absPoly(q), tr.col, 0.98)
        + stroke(`M${P(q[0][0], q[0][1] + 1.1 * scale)}L${P(q[1][0], q[1][1] + 1.1 * scale)}`, W_HI, 1.2 * scale, 0.56)
        + stroke(absPoly(q), INK, 2.0 * scale, 0.95);
    }
    const pTop = cy0 + 9 * scale, pBot = y + h + sy(sx);
    for (const dx of [-4.4 * pw, 0, 4.4 * pw]) {
      const fx = sx + dx * scale;
      carving += stroke(`M${P(fx, pTop)}L${P(fx, pBot)}`, INK, 2.2 * scale, 0.9)
        + stroke(`M${P(fx + 1.5 * scale, pTop + 2 * scale)}L${P(fx + 1.5 * scale, pBot)}`, W_HI, 1.0 * scale, 0.42);
    }
  }

  // Thin hard blue-white TV rim on right-facing capital, pilaster & arch edge
  const rimPts = [];
  for (let i = 16; i <= 24; i++) {
    const a = Math.PI + (i / 24) * Math.PI;
    const px = cx + Math.cos(a) * w * 0.480;
    rimPts.push([px, springY + Math.sin(a) * (springY - y) + sy(px)]);
  }
  carving += swell(rimPts, 2.0 * scale, rimCol(), 0.36 * tvGlow)
    + swell([[x + w * 0.960, springY + 12 * scale + sy(x + w)], [x + w * 0.960, y + h * 0.84 + sy(x + w)]], 2.2 * scale, rimCol(), 0.46 * tvGlow);

  // Dark old mirror glass (#11131f)
  const gw = gx1 - gx0, gh = y + h - 4 * scale - glassTop;
  const mgId = uid("mg");
  let glassBack = `<linearGradient id="${mgId}" gradientUnits="userSpaceOnUse" x1="${r1(gx0)}" y1="${r1(glassTop)}" x2="${r1(gx1)}" y2="${r1(y + h)}">`
    + `<stop offset="0" stop-color="${MIR_DEEP}"/><stop offset="0.35" stop-color="${MIR_BASE}"/><stop offset="0.76" stop-color="${MIR_BASE}"/><stop offset="1" stop-color="${mix(MIR_BASE, MIR_HAZE, 0.48)}"/></linearGradient>`
    + `<path d="${glassD}" fill="url(#${mgId})"/>`;

  const doorBox = [gx0 + gw * 0.22, glassTop + h * 0.16, gw * 0.56, h * 0.78];
  if (showDoorwayInGlass) {
    const [dx, dy, dw, dh] = doorBox;
    glassBack += fill(absPoly([[gx0 - 10, glassTop], [gx1 + 10, glassTop], [gx1 + 10, y + h], [gx0 - 10, y + h]]), mix("#49141e", MIR_BASE, 0.55), 0.55)
      + fill(absPoly([[dx - 16 * scale, dy - 16 * scale], [dx + dw + 16 * scale, dy - 12 * scale], [dx + dw + 16 * scale, dy + dh], [dx - 16 * scale, dy + dh]]), mix(W_DARK, E.black, 0.35), 0.88)
      + fill(absPoly([[dx, dy], [dx + dw, dy + 4 * scale], [dx + dw, dy + dh], [dx, dy + dh]]), E.void, 0.94);
  }

  // Organic dusty grazing sheen + 6 feathered slanting pale-blue scratches of light (1 to 3 px)
  const glowMix = 0.35 + 0.65 * tvGlow;
  let hazeD = "", midHazeD = "", scrMain = "", scrFine = "", dustD = "";
  const bands = [
    [0.04, 0.56, 0.68, 0.14, 18],
    [0.06, 0.76, 0.88, 0.24, 24],
    [0.22, 0.92, 0.98, 0.40, 22],
    [0.48, 0.98, 1.00, 0.60, 16],
  ];
  for (const [u0, v0, u1, v1, bw] of bands) {
    hazeD += lens(gx0 + gw * u0, glassTop + gh * v0, gx0 + gw * u1, glassTop + gh * v1, bw * scale, -3.5 * scale);
    midHazeD += lens(gx0 + gw * lerp(u0, u1, 0.14), glassTop + gh * lerp(v0, v1, 0.14), gx0 + gw * lerp(u0, u1, 0.86), glassTop + gh * lerp(v0, v1, 0.86), bw * 0.42 * scale, -1.8 * scale);
  }
  const scratches = [
    [0.10, 0.44, 0.56, 0.16, 1.5, 0.44, 1.8],
    [0.06, 0.60, 0.72, 0.20, 2.4, 0.58, -1.6],
    [0.16, 0.68, 0.84, 0.28, 1.8, 0.52, 1.4],
    [0.12, 0.82, 0.94, 0.35, 2.8, 0.66, -2.0],
    [0.32, 0.88, 0.96, 0.48, 2.2, 0.62, 1.6],
    [0.50, 0.94, 0.98, 0.62, 1.6, 0.54, -1.1],
  ];
  for (let i = 0; i < scratches.length; i++) {
    const [u0, v0, u1, v1, th, op, bend] = scratches[i];
    const ax = gx0 + gw * u0, ay = glassTop + gh * v0;
    const bx = gx0 + gw * u1, by = glassTop + gh * v1;
    scrMain += fill(lens(ax, ay, bx, by, th * 0.55 * scale, bend * scale), MIR_SCR, op * glowMix);
    for (const [f0, f1, wf] of [[0.12, 0.42, 0.36], [0.48, 0.74, 0.30], [0.78, 0.93, 0.24]]) {
      scrFine += fill(lens(lerp(ax, bx, f0), lerp(ay, by, f0), lerp(ax, bx, f1), lerp(ay, by, f1), th * wf * scale, bend * 0.35 * scale), MIR_SCR_HI, op * 0.72 * glowMix);
    }
    // Fine aged dust ticks along each grazing band
    for (let k = 0; k < 5; k++) {
      const t0 = hash(i * 17.3 + k * 9.1) * 0.82 + 0.06;
      const off = (hash(i * 31.7 + k * 5.3) - 0.5) * 14 * scale;
      const dx = lerp(ax, bx, t0) + off, dy = lerp(ay, by, t0) + off * 0.4;
      dustD += lens(dx - 5 * scale, dy + 6 * scale, dx + 5 * scale, dy - 6 * scale, 0.9 * scale, 0);
    }
  }
  // Recessed dark glass shadow under top arch + distinct pale-blue grazing edge glints on lower-left & lower-right
  const glassOver = fill(hazeD, MIR_HAZE, 0.40 * glowMix)
    + fill(midHazeD, MIR_SCR, 0.16 * glowMix)
    + scrMain + scrFine + fill(dustD, MIR_SCR_HI, 0.28 * glowMix)
    + stroke(glassD, E.black, 8.0 * scale, 0.88)
    + swell([[gx0 + 2.5 * scale, glassTop + gh * 0.60], [gx0 + 2.5 * scale, glassTop + gh * 0.78]], 2.6 * scale, MIR_SCR_HI, 0.78 * tvGlow)
    + swell([[gx1 - 2.5 * scale, glassTop + gh * 0.56], [gx1 - 2.5 * scale, glassTop + gh * 0.79]], 3.2 * scale, MIR_SCR_HI, 0.84 * tvGlow);

  const svg = wallShadow
    + inked(outerD, W_BASE, 4.0 * scale, carving)
    + clipTo(glassD, glassBack + (reflection || "") + glassOver)
    + stroke(glassD, INK, 3.0 * scale, 0.96);

  const inMirror = (innerSvg) => clipTo(glassD, innerSvg + glassOver);
  return {
    svg,
    inMirror,
    clipD: glassD,
    at: { x: r1(gx0), y: r1(glassTop), w: r1(gw), h: r1(gh), cx: r1(gcx), cy: r1(glassTop + gh * 0.52), clipD: glassD, doorway: doorBox.map(r1) },
  };
}

// ================================================================
// 2. HEAVY WALNUT 1960s TELEVISION SET
//    Bulging CRT glass, hard animated snow (2-5 px grains),
//    dark bevelled bezel with blue rim, 2 rotary knobs, 2 small
//    knobs, 9 upright walnut speaker slats, tapered brass-foot legs.
// ================================================================
export function televisionSet({
  backTop = [1274, 434], frontTop = [1485, 362], rightTop = [1900, 368],
  backBot = [1278, 712], frontBot = [1484, 825], rightBot = [1900, 812],
  legs = [
    { top: [1312, 725], tip: [1295, 835], w: 22 },
    { top: [1466, 804], tip: [1480, 965], w: 26 },
    { top: [1685, 806], tip: [1695, 955], w: 24, dark: 0.48 },
  ],
  hasControls = true,
  scale = 1,
  t = 0,
  freeze = false,
  snow = 1,
  dot = 0,
  flick = 1,
  reflection = "",
} = {}) {
  const F = (u, v) => [
    lerp(lerp(backTop[0], frontTop[0], u), lerp(backBot[0], frontBot[0], u), v),
    lerp(lerp(backTop[1], frontTop[1], u), lerp(backBot[1], frontBot[1], u), v),
  ];
  const R = (u, v) => [
    lerp(lerp(frontTop[0], rightTop[0], u), lerp(frontBot[0], rightBot[0], u), v),
    lerp(lerp(frontTop[1], rightTop[1], u), lerp(frontBot[1], rightBot[1], u), v),
  ];
  const rimA = clamp(snow * flick, 0, 1.2);
  let s = "";

  // 1. Tapered round walnut legs with muted antique brass ferrule feet & crisp left TV rim
  for (let li = 0; li < legs.length; li++) {
    const lg = legs[li];
    const [x0, y0] = lg.top, [x1, y1] = lg.tip;
    const hw = lg.w * 0.5 * scale, tw = hw * 0.27;
    const ferU = 0.83;
    const fx = lerp(x0, x1, ferU), fy = lerp(y0, y1, ferU), fw = lerp(hw, tw, ferU);
    const dk = lg.dark ?? 0;
    const legQ = [[x0 - hw, y0], [x0 + hw, y0], [x1 + tw, y1], [x1 - tw, y1]];
    const ferQ = [[fx - fw, fy], [fx + fw, fy], [x1 + tw, y1], [x1 - tw, y1]];
    const legInner = fill(absPoly([[x0 + hw * 0.12, y0], [x0 + hw, y0], [x1 + tw, y1], [x1 + tw * 0.08, y1]]), W_DARK, 0.82)
      + fill(absPoly([[x0 - hw, y0], [x0 - hw * 0.30, y0], [x1 - tw * 0.28, y1], [x1 - tw, y1]]), mix(W_HI, rimCol(), 0.42 * rimA), 0.55)
      + boardGrain(legQ, { n: 6, seed: 351 + li * 17, along: "v", scale: scale * 0.8 })
      + (li === 0 ? swell([[x0 - hw * 0.86, y0 + 8 * scale], [fx - fw * 0.82, fy]], 2.2 * scale, rimCol(), 0.72 * rimA) : "");
    const ferInner = fill(absPoly([[fx + fw * 0.08, fy], [fx + fw, fy], [x1 + tw, y1], [x1 + tw * 0.08, y1]]), BR_DARK, 0.78)
      + stroke(`M${P(fx - fw * 0.45, fy + 2 * scale)}L${P(x1 - tw * 0.35, y1 - 2 * scale)}`, BR_GLINT, 1.6 * scale, 0.78)
      + stroke(`M${P(fx - fw, fy + 0.8 * scale)}L${P(fx + fw, fy + 0.8 * scale)}`, INK, 2.0 * scale, 0.92);
    s += fill(ovalD(x1 + 2 * scale, y1 + 3 * scale, hw * 0.82, 4.2 * scale), E.black, 0.78)
      + inked(absPoly(legQ), mix(W_BASE, W_DARK, dk), 3.0 * scale, legInner, [-0.8, 1.2])
      + inked(absPoly(ferQ), mix(BR_MID, BR_DARK, dk), 2.3 * scale, ferInner, [-0.6, 0.9])
      + fill(ovalD(x1, y1 + 0.6 * scale, tw * 1.05, 1.8 * scale), BR_DARK, 0.92);
  }

  // 2. Receding right walnut side panel with dense vertical grain, stepped cornice & inset moulding
  const sideQ = [frontTop, rightTop, rightBot, frontBot];
  const sideInset = [R(0.032, 0.088), R(0.96, 0.088), R(0.96, 0.90), R(0.032, 0.90)];
  const sideInner = boardGrain(sideQ, { n: 32, seed: 401, along: "v", scale, knot: true })
    + fill(absPoly([R(0, 0), R(1, 0), R(1, 0.052), R(0, 0.052)]), W_BASE, 0.72)
    + boardGrain([R(0, 0), R(1, 0), R(1, 0.052), R(0, 0.052)], { n: 4, seed: 403, along: "u", scale })
    + stroke(`M${P(...R(0, 0.052))}L${P(...R(1, 0.052))}`, INK, 2.8 * scale, 0.92)
    + stroke(`M${P(...R(0, 0.068))}L${P(...R(1, 0.068))}`, W_HI, 1.3 * scale, 0.42)
    + fill(absPoly([R(0, 0.935), R(1, 0.935), R(1, 1), R(0, 1)]), W_DARK, 0.78)
    + stroke(`M${P(...R(0, 0.935))}L${P(...R(1, 0.935))}`, INK, 2.8 * scale, 0.92)
    + fill(absPoly(sideInset), W_DARK, 0.32)
    + boardGrain(sideInset, { n: 24, seed: 405, along: "v", scale })
    + stroke(absPoly(sideInset), INK, 2.4 * scale, 0.90)
    + stroke(`M${P(...R(0.032, 0.088))}L${P(...R(0.032, 0.90))}`, W_HI, 1.5 * scale, 0.48);
  s += inked(absPoly(sideQ), W_SIDE, 3.8 * scale, sideInner);

  // 3. Front walnut cabinet face: dense grained stiles/rails, stepped base plinth + overhanging top cornice cap
  const frontQ = [backTop, frontTop, frontBot, backBot];
  const plinthQ  = [F(0, 0.935), F(1, 0.935), F(1, 1), F(0, 1)];
  const topRailQ = [F(0, 0.044), F(1, 0.040), F(1, 0.076), F(0, 0.078)];
  const botRailQ = [F(0, 0.892), F(1, 0.892), F(1, 0.935), F(0, 0.935)];
  const midStileQ  = [F(0.675, 0.045), F(0.712, 0.045), F(0.712, 0.935), F(0.675, 0.935)];
  const rightStileQ = [F(0.945, 0.045), F(1, 0.045), F(1, 0.935), F(0.945, 0.935)];

  const frontInner = boardGrain(frontQ, { n: 14, seed: 407, along: "v", scale })
    + boardGrain(midStileQ, { n: 6, seed: 413, along: "v", scale })
    + boardGrain(rightStileQ, { n: 6, seed: 415, along: "v", scale })
    + fill(absPoly(topRailQ), W_MID, 0.24) + boardGrain(topRailQ, { n: 5, seed: 417, along: "u", scale })
    + fill(absPoly(botRailQ), W_DARK, 0.30) + boardGrain(botRailQ, { n: 6, seed: 419, along: "u", scale })
    + stroke(`M${P(...F(0, 0.056))}L${P(...F(1, 0.052))}`, W_HI, 1.3 * scale, 0.40)
    // Bottom stepped plinth / base skirt
    + fill(absPoly(plinthQ), W_SIDE, 0.84)
    + boardGrain(plinthQ, { n: 6, seed: 423, along: "u", scale })
    + stroke(`M${P(...F(0, 0.935))}L${P(...F(1, 0.935))}`, INK, 3.0 * scale, 0.94)
    + stroke(`M${P(...F(0, 0.948))}L${P(...F(1, 0.948))}`, W_HI, 1.2 * scale, 0.38)
    // Crisp corner bevel highlight at front-right corner
    + stroke(`M${P(...F(0.985, 0.042))}L${P(...F(0.985, 0.940))}`, W_HI, 1.8 * scale, 0.44);
  s += inked(absPoly(frontQ), W_BASE, 4.0 * scale, frontInner);

  // Projecting overhanging top walnut cornice lid (juts ~7 px left past cabinet wall & wraps onto right side)
  const capF = [
    [backTop[0] - 6 * scale, backTop[1] + 1 * scale],
    [frontTop[0] + 1 * scale, frontTop[1] - 3 * scale],
    [frontTop[0] + 1 * scale, frontTop[1] + 12 * scale],
    [backTop[0] - 3 * scale, backTop[1] + 13 * scale],
  ];
  const capR = [
    [frontTop[0] + 1 * scale, frontTop[1] - 3 * scale],
    [rightTop[0], rightTop[1] - 2 * scale],
    [rightTop[0], rightTop[1] + 12 * scale],
    [frontTop[0] + 1 * scale, frontTop[1] + 12 * scale],
  ];
  s += inked(absPoly(capR), W_SIDE, 2.8 * scale, boardGrain(capR, { n: 4, seed: 425, along: "u", scale }), [0, 1.5])
    + inked(absPoly(capF), W_MID, 3.0 * scale,
      boardGrain(capF, { n: 5, seed: 421, along: "u", scale })
      + stroke(`M${P(capF[0][0] + 2 * scale, capF[0][1] + 2 * scale)}L${P(capF[1][0] - 2 * scale, capF[1][1] + 2 * scale)}`, mix(W_HI, rimCol(), 0.28 * rimA), 1.8 * scale, 0.66),
      [-1.0, 2.2]);

  // 4. Right control strip (x ~1430..1475): 2 muted round knobs, 2 small knobs, 9 tall upright slats
  const scrU1 = hasControls ? 0.684 : 0.962;
  if (hasControls) {
    const ctrlQ = [F(0.706, 0.072), F(0.955, 0.064), F(0.955, 0.912), F(0.706, 0.902)];
    const ctrlInner = boardGrain(ctrlQ, { n: 9, seed: 431, along: "v", scale })
      + fill(absPoly([F(0.706, 0.072), F(0.955, 0.064), F(0.955, 0.100), F(0.706, 0.106)]), W_DARK, 0.64)
      + stroke(`M${P(...F(0.948, 0.072))}L${P(...F(0.948, 0.904))}`, W_HI, 1.3 * scale, 0.38);
    s += inked(absPoly(ctrlQ), W_SIDE, 2.8 * scale, ctrlInner, [-0.8, 1.0]);

    // Upper knob compartment backdrop
    const kbQ = [F(0.722, 0.098), F(0.938, 0.090), F(0.938, 0.500), F(0.722, 0.504)];
    s += inked(absPoly(kbQ), W_DARK, 2.2 * scale, boardGrain(kbQ, { n: 5, seed: 433, along: "v", scale }), [-0.5, 0.7]);

    // Two large muted round rotary knobs (32 across foreshortened) at y ~472 and y ~527
    const faceW = Math.hypot(frontTop[0] - backTop[0], frontTop[1] - backTop[1]);
    const faceH = frontBot[1] - frontTop[1];
    const krx = faceW * 0.062, kry = faceH * 0.039;
    for (const [kv, ang] of [[0.232, -1.25], [0.356, 1.35]]) {
      const kc = F(0.818, kv);
      const dx = -3.4 * scale;
      s += fill(ovalD(kc[0] + 2.5 * scale, kc[1] + 2.5 * scale, krx * 1.12, kry * 1.10), E.black, 0.88)
        // Dark-bronze side wall of cylindrical knob
        + inked(ovalD(kc[0], kc[1], krx * 1.06, kry * 1.04), W_DARK, 2.0 * scale,
          stroke(ovalD(kc[0] + 1 * scale, kc[1], krx * 0.96, kry * 0.96), BR_MID, 1.4 * scale, 0.55), [-0.5, 0.8])
        // Front circular dial face (warm muted ochre-bronze, subtle pointer bar)
        + inked(ovalD(kc[0] + dx, kc[1], krx * 0.88, kry * 0.88), BR_MID, 2.0 * scale,
          fill(ovalD(kc[0] + dx + 3.2 * scale, kc[1] + 1.8 * scale, krx * 0.78, kry * 0.82), W_BASE, 0.62)
          + stroke(ovalD(kc[0] + dx - 1.2 * scale, kc[1], krx * 0.74, kry * 0.74), BR_HI, 1.5 * scale, 0.65)
          + stroke(`M${P(kc[0] + dx - Math.cos(ang) * krx * 0.54, kc[1] - Math.sin(ang) * kry * 0.54)}L${P(kc[0] + dx + Math.cos(ang) * krx * 0.54, kc[1] + Math.sin(ang) * kry * 0.54)}`, W_DARK, 3.0 * scale, 0.85)
          + stroke(`M${P(kc[0] + dx - Math.cos(ang) * krx * 0.50 - 1.2 * scale, kc[1] - Math.sin(ang) * kry * 0.50)}L${P(kc[0] + dx + Math.cos(ang) * krx * 0.50 - 1.2 * scale, kc[1] + Math.sin(ang) * kry * 0.50)}`, BR_HI, 1.3 * scale, 0.68),
          [-0.6, 0.9]);
    }

    // Two small muted knobs (14 across foreshortened) at y ~570
    for (const bu of [0.768, 0.864]) {
      const bc = F(bu, 0.452);
      const srx = faceW * 0.025, sry = faceH * 0.0165;
      s += fill(ovalD(bc[0] + 1.4 * scale, bc[1] + 1.6 * scale, srx * 1.15, sry * 1.15), E.black, 0.85)
        + inked(ovalD(bc[0], bc[1], srx, sry), W_MID, 1.8 * scale,
          fill(ovalD(bc[0] - 1.1 * scale, bc[1] - 0.6 * scale, srx * 0.52, sry * 0.52), BR_HI, 0.68), [-0.4, 0.6]);
    }

    // Crisp thin horizontal divider rail between knobs and slatted speaker
    const divQ = [F(0.714, 0.502), F(0.946, 0.499), F(0.946, 0.524), F(0.714, 0.528)];
    s += inked(absPoly(divQ), W_BASE, 1.8 * scale,
      stroke(`M${P(...F(0.718, 0.508))}L${P(...F(0.942, 0.505))}`, W_HI, 1.1 * scale, 0.48), [-0.4, 0.5]);

    // Recessed speaker cavity with 9 tall upright dark-walnut slats down to y ~760
    const spkQ = [F(0.722, 0.528), F(0.938, 0.525), F(0.938, 0.892), F(0.722, 0.886)];
    let slatSvg = "";
    const NSLAT = 9;
    for (let i = 0; i < NSLAT; i++) {
      const u0 = lerp(0.728, 0.932, (i + 0.14) / NSLAT);
      const u1 = lerp(0.728, 0.932, (i + 0.78) / NSLAT);
      const sq = [F(u0, 0.534), F(u1, 0.532), F(u1, 0.884), F(u0, 0.880)];
      slatSvg += fill(absPoly(sq), W_BASE, 0.98)
        + stroke(`M${P(...F(u0, 0.536))}L${P(...F(u0, 0.878))}`, W_HI, 1.0 * scale, 0.52)
        + stroke(`M${P(...F(u1, 0.534))}L${P(...F(u1, 0.882))}`, W_DARK, 1.3 * scale, 0.88)
        + stroke(absPoly(sq), INK, 1.2 * scale, 0.92);
    }
    s += inked(absPoly(spkQ), "#07050a", 2.4 * scale, slatSvg, [-0.5, 0.8]);
  }

  // 5. Recessed contoured dark CRT bezel (16 wide with a blue rim & smooth curved cushion bevel)
  const bezU0 = 0.032, bezU1 = scrU1, bezV0 = 0.072, bezV1 = 0.892;
  const bezQ = [F(bezU0, bezV0), F(bezU1, bezV0 - 0.006), F(bezU1, bezV1), F(bezU0, bezV1 + 0.004)];
  const bezD = absPoly(bezQ);

  // Build true rounded-rectangle pillow path helper
  const ptAlong = (a, b, dist) => {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [a[0] + ((b[0] - a[0]) / L) * dist, a[1] + ((b[1] - a[1]) / L) * dist];
  };
  const pillowPath = (TL, TR, BR, BL, cr, bg) => {
    const kh = 0.56;
    const tlR = ptAlong(TL, TR, cr * 0.82), trL = ptAlong(TR, TL, cr * 0.82);
    const trD = ptAlong(TR, BR, cr),        brU = ptAlong(BR, TR, cr);
    const brL = ptAlong(BR, BL, cr * 0.82), blR = ptAlong(BL, BR, cr * 0.82);
    const blU = ptAlong(BL, TL, cr),        tlD = ptAlong(TL, BL, cr);
    const bow = (a, b, dx, dy) => [
      [lerp(a[0], b[0], 0.34) + dx, lerp(a[1], b[1], 0.34) + dy],
      [lerp(a[0], b[0], 0.66) + dx, lerp(a[1], b[1], 0.66) + dy],
    ];
    const [t1, t2] = bow(tlR, trL, 0, -bg);
    const [r1c, r2c] = bow(trD, brU, bg, 0);
    const [b1, b2] = bow(brL, blR, 0, bg);
    const [l1, l2] = bow(blU, tlD, -bg, 0);
    const cH = (p, c) => [lerp(p[0], c[0], kh), lerp(p[1], c[1], kh)];
    return `M${P(...tlR)}C${P(...t1)} ${P(...t2)} ${P(...trL)}`
      + `C${P(...cH(trL, TR))} ${P(...cH(trD, TR))} ${P(...trD)}`
      + `C${P(...r1c)} ${P(...r2c)} ${P(...brU)}`
      + `C${P(...cH(brU, BR))} ${P(...cH(brL, BR))} ${P(...brL)}`
      + `C${P(...b1)} ${P(...b2)} ${P(...blR)}`
      + `C${P(...cH(blR, BL))} ${P(...cH(blU, BL))} ${P(...blU)}`
      + `C${P(...l1)} ${P(...l2)} ${P(...tlD)}`
      + `C${P(...cH(tlD, TL))} ${P(...cH(tlR, TL))} ${P(...tlR)}Z`;
  };

  // Bulging glass corners (~1310,468 · 1413,448 · 1415,692 · 1310,672, r ~25, bulge ~8)
  const gU0 = hasControls ? 0.156 : 0.095;
  const gU1 = hasControls ? 0.652 : 0.905;
  const gTL = F(gU0, 0.152), gTR = F(gU1, 0.148), gBR = F(gU1, 0.784), gBL = F(gU0, 0.806);
  const bg = 8.4 * scale;
  const glassD = pillowPath(gTL, gTR, gBR, gBL, 25 * scale, bg);
  const outerCushionD = pillowPath(F(bezU0 + 0.02, bezV0 + 0.025), F(bezU1 - 0.015, bezV0 + 0.020), F(bezU1 - 0.015, bezV1 - 0.025), F(bezU0 + 0.02, bezV1 - 0.020), 28 * scale, 5.0 * scale);

  const bzGrad = uid("bzg");
  const bzP0 = F(bezU0, bezV1), bzP1 = F(bezU1, bezV0);
  const bezInner = `<linearGradient id="${bzGrad}" gradientUnits="userSpaceOnUse" x1="${r1(bzP0[0])}" y1="${r1(bzP0[1])}" x2="${r1(bzP1[0])}" y2="${r1(bzP1[1])}">`
    + `<stop offset="0" stop-color="${mix(BEZ_MID, BEZ_LIT, 0.52 * rimA)}"/><stop offset="0.46" stop-color="${mix(BEZ_DARK, BEZ_MID, 0.56 * rimA)}"/><stop offset="1" stop-color="#0f1320"/></linearGradient>`
    + `<path d="${bezD}" fill="url(#${bzGrad})"/>`
    + fill(outerCushionD, mix(BEZ_MID, BEZ_LIT, 0.34 * rimA), 0.48)
    + stroke(outerCushionD, INK, 2.2 * scale, 0.88)
    // Crisp blue-white grazing bevel along left & bottom of cushion bezel
    + swell([F(bezU0 + 0.025, bezV0 + 0.12), F(bezU0 + 0.025, bezV1 - 0.06), F(bezU1 - 0.05, bezV1 - 0.04)], 2.8 * scale, BEZ_RIM, 0.58 * rimA)
    + stroke(`M${P(...F(bezU1 - 0.008, bezV0 + 0.008))}L${P(...F(bezU1 - 0.008, bezV1 - 0.012))}`, rimCol(), 1.8 * scale, 0.46 * rimA);
  s += inked(bezD, BEZ_DARK, 3.2 * scale, bezInner, [-1.0, 1.2]);

  const gx0 = Math.min(gTL[0], gBL[0]) - bg, gx1 = Math.max(gTR[0], gBR[0]) + bg;
  const gy0 = Math.min(gTL[1], gTR[1]) - bg, gy1 = Math.max(gBL[1], gBR[1]) + bg;
  const gw = gx1 - gx0, gh = gy1 - gy0;
  const gcx = (gx0 + gx1) * 0.5, gcy = (gy0 + gy1) * 0.5;

  // Inner curved blue rim right around the glass lip
  s += stroke(glassD, BEZ_RIM, 5.2 * scale, 0.62 * rimA);

  let crtInner = "";
  const dgId = uid("cdg");
  crtInner += `<radialGradient id="${dgId}" gradientUnits="userSpaceOnUse" cx="${r1(gcx)}" cy="${r1(gcy)}" r="${r1(Math.max(gw, gh) * 0.64)}">`
    + `<stop offset="0" stop-color="${CRT_MID}"/><stop offset="0.68" stop-color="${CRT_DARK}"/><stop offset="1" stop-color="${E.black}"/></radialGradient>`
    + `<path d="${glassD}" fill="url(#${dgId})"/>`;

  if (reflection) {
    crtInner += reflection;
  } else if (snow < 0.5) {
    crtInner += fill(ovalD(gcx - gw * 0.12, gcy + gh * 0.15, gw * 0.24, gh * 0.28), mix("#5c3012", CRT_MID, 0.72), 0.35);
  }

  // Hard bright organic CRT snow: jittered crisp 2-5 px grains & micro-clusters, ~55% coverage, new every frame
  if (snow > 0.01) {
    const sgId = uid("csg");
    const br = clamp(snow * flick, 0, 1.25);
    crtInner += `<radialGradient id="${sgId}" gradientUnits="userSpaceOnUse" cx="${r1(gcx - gw * 0.03)}" cy="${r1(gcy)}" r="${r1(Math.max(gw, gh) * 0.56)}">`
      + `<stop offset="0" stop-color="${SN_CENTER}" stop-opacity="${r1(clamp(0.99 * br))}"/>`
      + `<stop offset="0.54" stop-color="${SN_MID}" stop-opacity="${r1(clamp(0.96 * br))}"/>`
      + `<stop offset="0.88" stop-color="${SN_EDGE}" stop-opacity="${r1(clamp(0.94 * snow))}"/>`
      + `<stop offset="1" stop-color="${BEZ_MID}" stop-opacity="${r1(clamp(0.96 * snow))}"/></radialGradient>`
      + `<path d="${glassD}" fill="url(#${sgId})"/>`;

    const tf = freeze ? 0.35 : t;
    const tick = freeze ? 7 : Math.floor(tf * 30 + 0.0005);
    const cols = Math.round(clamp(gw / (3.3 * scale), 26, 52));
    const rows = Math.round(clamp(gh / (3.4 * scale), 42, 82));
    const cw = gw / cols, ch = gh / rows;
    let dWhite = "", dIce = "", dBlue = "", dPit = "";
    for (let r = 0; r < rows; r++) {
      const vn = (r / rows - 0.5) * 2;
      for (let c = 0; c < cols; c++) {
        const h1 = hash(r * 59.3 + c * 23.7 + tick * 13.19);
        if (h1 < 0.42) continue; // ~58% organic grain coverage
        const h2 = hash(c * 37.1 + r * 17.3 + tick * 7.43);
        const h3 = hash(r * 19.7 + c * 43.1 + tick * 3.11);
        const px = gx0 + (c + (h2 - 0.2) * 0.9) * cw;
        const py = gy0 + (r + (h3 - 0.2) * 0.9) * ch;
        const rw = r1((1.8 + 2.7 * h2) * scale);
        const rh = r1((1.7 + 2.3 * h3) * scale);
        const cell = `M${r1(px)},${r1(py)}h${rw}v${rh}h${-rw}z`;
        const un = (c / cols - 0.5) * 2;
        const centerBoost = 0.07 * (1 - clamp(un * un * 0.65 + vn * vn * 0.55));
        const v = h1 + centerBoost;
        if (v > 0.85) dWhite += cell;
        else if (v > 0.69) dIce += cell;
        else if (v > 0.54) dBlue += cell;
        else dPit += cell;
      }
    }
    crtInner += fill(dPit, SN_PIT, 0.78 * snow)
      + fill(dBlue, SN_BLUE, 0.82 * snow)
      + fill(dIce, SN_ICE, 0.88 * snow)
      + fill(dWhite, SN_WHITE, 0.98 * snow);
  }

  // White phosphor center dot when TV goes dark
  const dotA = clamp(dot);
  if (dotA > 0.01) {
    const dr = (5.5 + 3.5 * dotA) * scale;
    const dg = uid("dot");
    crtInner += `<radialGradient id="${dg}" gradientUnits="userSpaceOnUse" cx="${r1(gcx)}" cy="${r1(gcy)}" r="${r1(dr * 4.8)}">`
      + `<stop offset="0" stop-color="${E.glint}" stop-opacity="${r1(0.95 * dotA)}"/><stop offset="0.32" stop-color="${E.tv}" stop-opacity="${r1(0.48 * dotA)}"/><stop offset="1" stop-color="${E.tvBlue}" stop-opacity="0"/></radialGradient>`
      + fill(ovalD(gcx, gcy, dr * 4.8, dr * 4.8), `url(#${dg})`)
      + fill(ovalD(gcx, gcy, dr, dr * 0.92), E.glint, dotA);
  }

  // Curved glass rim shadow & subtle convex specular highlight
  const glassSheen = fill(lens(
    lerp(gx0, gcx, 0.36), lerp(gy0, gcy, 0.28),
    lerp(gcx, gx1, 0.42), lerp(gy0, gcy, 0.20),
    3.6 * scale, -3.5 * scale), SN_WHITE, 0.22)
    + stroke(glassD, "#1a284a", 7.2 * scale, 0.52)
    + stroke(glassD, INK, 4.0 * scale, 0.95);

  s += clipTo(glassD, crtInner + glassSheen)
    + stroke(glassD, INK, 3.2 * scale, 0.96)
    // Thin hard blue-white rim along left front cabinet edge facing the TV light
    + swell([backTop, backBot], 2.2 * scale, rimCol(), 0.46 * rimA);

  const inTv = (innerSvg) => clipTo(glassD, innerSvg + glassSheen);
  return {
    svg: s,
    inTv,
    clipD: glassD,
    at: {
      x: r1(gx0), y: r1(gy0), w: r1(gw), h: r1(gh),
      cx: r1(gcx), cy: r1(gcy),
      dot: [r1(gcx), r1(gcy)],
      light: [r1(gx0 + gw * 0.34), r1(gcy + gh * 0.08)],
      clipD: glassD,
    },
  };
}
