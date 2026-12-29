// The Green Ribbon — Job D2: heavy walnut television set (bulging CRT, wet-rice snow patterns,
// 4-face bevelled frame, dark violet wood surround, living walnut grain, rear leg) and carved
// arched walnut hall mirror (closed capitals, #6a6f92 inner edge with steps, 60-deg dash light).
// Coordinates default 1:1 to storyboards/series/legend/green-ribbon/design/ref/s3-room.jpg (1536x1024).
import * as GR from "./legend-gr-look.mjs";

const { INK, E, lerp, clamp, hash, mix, r1, uid, swell } = GR;

// Fixed night-television palette matched to s3-room.jpg & D2 (zero green anywhere)
const W_GRAIN = "#15090a";
const W_DARK  = "#180b0d";
const W_SIDE  = "#2a1415";
const W_PLUM  = "#3b2029";
const W_BASE  = "#472422";
const W_MID   = "#552a1f";
const W_CAP   = "#6b3226";
const W_EDGE  = "#7d4334";

const BR_DARK  = "#3e2612";
const BR_MID   = "#7e5a2b";
const BR_HI    = "#b88d4a";
const BR_GLINT = "#e4c47a";

const SUR_TOP   = "#202336";
const SUR_SIDE  = "#262b40";
const SUR_LINE  = "#3e3c5c";
const BEV_TOP   = "#56719c";
const BEV_LEFT  = "#6479a0";
const BEV_BOT   = "#86a5cb";
const BEV_RIGHT = "#46587a";

const CRT_DARK = "#0c111d";
const CRT_MID  = "#1c263c";
const SN_GND   = "#6f9fdc";
const SN_LIT   = "#eaf5ff";
const SN_GAP   = "#3f6fae";

const MIR_DEEP = "#070912";
const MIR_BASE = "#11131f";
const MIR_LINE = "#6a6f92";
const MIR_DASH = "#5f7fb5";
const MIR_PT   = "#e8f4ff";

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

function inked(d, col, w = 3.6, inner = "", sh = [-1.1, 1.3]) {
  if (!d) return "";
  const shInk = `<path d="${d}" fill="${INK}" stroke="${INK}" stroke-width="${r1(w)}" stroke-linejoin="round" transform="translate(${r1(sh[0])} ${r1(sh[1])})"/>`;
  if (!inner) return shInk + `<path d="${d}" fill="${col}" stroke="${INK}" stroke-width="${r1(w * 0.85)}" stroke-linejoin="round"/>`;
  return shInk + `<path d="${d}" fill="${col}"/>` + clipTo(d, inner) + `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${r1(w * 0.86)}" stroke-linejoin="round"/>`;
}

function boardGrain(q, { n = 8, seed = 11, along = "v", scale = 1, colD = W_GRAIN, colL = W_EDGE, knot = false } = {}) {
  const pt = (u, v) => [
    lerp(lerp(q[0][0], q[1][0], u), lerp(q[3][0], q[2][0], u), v),
    lerp(lerp(q[0][1], q[1][1], u), lerp(q[3][1], q[2][1], u), v),
  ];
  let dk = "", lt = "";
  for (let i = 0; i < n; i++) {
    const h1 = hash(seed + i * 3.7), h2 = hash(seed + i * 7.3), h3 = hash(seed + i * 13.1);
    const lane = (i + 0.2 + 0.6 * h1) / n;
    const t0 = h2 * 0.24, t1 = clamp(t0 + 0.46 + 0.48 * h3, 0.25, 0.99);
    const a = along === "v" ? pt(lane, t0) : pt(t0, lane);
    const b = along === "v" ? pt(clamp(lane + (h3 - 0.5) * 0.04, 0.02, 0.98), t1) : pt(t1, clamp(lane + (h3 - 0.5) * 0.04, 0.02, 0.98));
    const d = lens(a[0], a[1], b[0], b[1], (0.6 + 0.75 * h1) * scale, (h2 - 0.5) * 2.2 * scale);
    if (i % 4 === 1) lt += d; else dk += d;
  }
  if (knot && hash(seed + 41) > 0.35) {
    const kc = pt(0.28 + 0.44 * hash(seed + 43), 0.25 + 0.5 * hash(seed + 47));
    dk += ovalD(kc[0], kc[1], (along === "v" ? 2.2 : 4.8) * scale, (along === "v" ? 4.8 : 2.2) * scale);
  }
  return fill(dk, colD, 0.74) + fill(lt, colL, 0.28);
}

// ================================================================
// 1. CARVED ARCHED WALNUT HALL MIRROR
//    Stepped triple arch mouldings, 7-leaf shell crest, closed
//    architectural capitals (slab, smaller slab, 3-leaf bell, ring),
//    #6a6f92 3 px inner rim with steps & 2 glints, dark glass with
//    3 slanting 60-deg bundles of short 1 px dashes (#5f7fb5).
// ================================================================
export function hallMirror({
  x = 245, y = 12, w = 215, h = 354, skewY = 46, scale = 1,
  reflection = "", showDoorwayInGlass = false, tvGlow = 1,
} = {}) {
  const cx = x + w * 0.5;
  const sy = (px) => ((px - cx) / (w || 1)) * skewY;
  // Exact coordinate mapper: identity at default s3 args, proportional otherwise
  const M = (px, py) => {
    const mx = x + ((px - 245) / 215) * w;
    const base = py - 12 - ((px - 352.5) / 215) * 46;
    return [mx, y + (base / 354) * h + sy(mx)];
  };

  const archCurve = (xL, xR, yL, yR, topY, N = 22) => {
    const mx = (xL + xR) * 0.5, rx = (xR - xL) * 0.5;
    const midY = (yL + yR) * 0.5, ry = Math.max(8, midY - topY);
    const pts = [];
    for (let i = 0; i <= N; i++) {
      const a = Math.PI + (i / N) * Math.PI;
      const px = mx + Math.cos(a) * rx;
      const py = lerp(yL, yR, (px - xL) / (xR - xL)) + Math.sin(a) * ry;
      pts.push(M(px, py));
    }
    return pts;
  };

  // Glass opening with exact D2 steps at capitals: (290,134)->(278,134) & (417,167)->(423,167)
  const botRef = 362;
  const glassArch = archCurve(290, 417, 134, 167, 78, 24);
  const glassPts = [M(278, botRef), M(278, 134), ...glassArch, M(423, 167), M(423, botRef)];
  const glassD = absPoly(glassPts);

  // Clean outer arch + fluted column silhouette (lands squarely on top of both capital slabs)
  const outerArch = archCurve(247, 453, 105, 147, 12, 26);
  const outerPts = [M(251, botRef + 4), M(251, 146), M(247, 105), ...outerArch, M(450, 184), M(450, botRef + 4)];
  const outerD = absPoly(outerPts);

  const m1D = absPoly([M(257, botRef + 4), M(257, 112), ...archCurve(257, 445, 112, 151, 20, 24), M(445, botRef + 4)]);
  const m2D = absPoly([M(266, botRef + 4), M(266, 119), ...archCurve(266, 437, 119, 156, 30, 22), M(437, botRef + 4)]);
  const m3D = absPoly([M(282, botRef + 4), M(282, 130), ...archCurve(282, 424, 130, 164, 70, 22), M(424, botRef + 4)]);

  const wallShadow = `<path d="${outerD}" fill="${E.black}" opacity="0.72" transform="translate(${r1(-6 * scale)} ${r1(6 * scale)})"/>`;

  // Carved arch interior: rich deep walnut cove so stepped ridges & 7-leaf shell pop in relief
  let carving = boardGrain([M(245, 12), M(460, 12), M(460, 366), M(245, 366)], { n: 26, seed: 91, along: "v", scale, knot: true });
  // Deep shadow return along left outer arch & pilaster edge
  carving += fill(absPoly([M(246, botRef + 4), M(246, 105), ...archCurve(247, 342, 105, 22, 12, 10), ...archCurve(256, 346, 111, 28, 20, 10).reverse(), M(256, botRef + 4)]), W_DARK, 0.96);
  carving += fill(m1D, W_MID, 0.62) + stroke(m1D, INK, 2.3 * scale, 0.96)
    + stroke(absPoly(archCurve(254, 447, 110, 150, 17, 22), false), W_EDGE, 1.9 * scale, 0.66)
    + fill(m2D, "#220e10", 0.94) + stroke(m2D, INK, 2.5 * scale, 0.96)
    + stroke(absPoly(archCurve(269, 434, 122, 158, 33, 20), false), W_EDGE, 1.3 * scale, 0.42);

  // Flanking carved acanthus scrolls + 7-lobe shell crest around (350, 45)
  const hub = M(351, 67);
  for (const dir of [-1, 1]) {
    for (const [k, a0, a1, rw] of [[0, 0.56, 0.96, 7.2], [1, 0.90, 1.30, 5.4]]) {
      const ang0 = -Math.PI * 0.5 + dir * a0, ang1 = -Math.PI * 0.5 + dir * a1;
      const p0 = M(352 + Math.cos(ang0) * 76, 124 + Math.sin(ang0) * 78);
      const p1 = M(352 + Math.cos(ang1) * 84, 124 + Math.sin(ang1) * 82);
      const sc = lens(p0[0], p0[1], p1[0], p1[1], rw * scale, -dir * (3.2 - k) * scale);
      carving += `<path d="${sc}" fill="${INK}" opacity="0.72" transform="translate(${r1(-1.2 * scale)} ${r1(1.8 * scale)})"/>`
        + fill(sc, W_CAP, 0.96) + stroke(sc, INK, 2.0 * scale, 0.96)
        + stroke(`M${P(lerp(p0[0], p1[0], 0.16), lerp(p0[1], p1[1], 0.16))}Q${P((p0[0] + p1[0]) * 0.5, (p0[1] + p1[1]) * 0.5 - 2 * scale)} ${P(lerp(p0[0], p1[0], 0.84), lerp(p0[1], p1[1], 0.84))}`, "#8c4d3a", 1.3 * scale, 0.68);
    }
  }
  for (let i = -3; i <= 3; i++) {
    const an = -Math.PI * 0.5 + i * 0.285;
    const len = 36 * (1.04 - Math.abs(i) * 0.06);
    const b = M(351 + i * 2.8, 67);
    const tp = M(351 + Math.cos(an) * len * 1.22, 67 + Math.sin(an) * len * 0.88);
    const dx = tp[0] - b[0], dy = tp[1] - b[1], L = Math.hypot(dx, dy) || 1;
    const nx = -dy / L, ny = dx / L, lw = (7.0 - Math.abs(i) * 0.45) * scale;
    const pML = [lerp(b[0], tp[0], 0.72) + nx * lw, lerp(b[1], tp[1], 0.72) + ny * lw];
    const pMR = [lerp(b[0], tp[0], 0.72) - nx * lw, lerp(b[1], tp[1], 0.72) - ny * lw];
    const pd = `M${P(...b)}Q${P(lerp(b[0], pML[0], 0.55), lerp(b[1], pML[1], 0.55))} ${P(...pML)}Q${P(tp[0] + nx * lw * 0.48, tp[1] + ny * lw * 0.48)} ${P(...tp)}Q${P(tp[0] - nx * lw * 0.48, tp[1] - ny * lw * 0.48)} ${P(...pMR)}Q${P(lerp(b[0], pMR[0], 0.55), lerp(b[1], pMR[1], 0.55))} ${P(...b)}Z`;
    carving += `<path d="${pd}" fill="${INK}" opacity="0.72" transform="translate(${r1(-1.0 * scale)} ${r1(1.8 * scale)})"/>`
      + fill(pd, W_CAP, 0.98)
      + fill(lens(b[0], b[1], lerp(b[0], tp[0], 0.82), lerp(b[1], tp[1], 0.82), lw * 0.40, i * 0.3 * scale), "#8c4d3a", 0.54)
      + stroke(`M${P(lerp(b[0], tp[0], 0.24), lerp(b[1], tp[1], 0.24))}L${P(lerp(b[0], tp[0], 0.84), lerp(b[1], tp[1], 0.84))}`, W_DARK, 1.1 * scale, 0.66)
      + stroke(pd, INK, 2.1 * scale, 0.96);
  }
  carving += inked(ovalD(hub[0], hub[1] + 2 * scale, 9.0 * scale, 5.0 * scale), W_CAP, 1.8 * scale,
    fill(ovalD(hub[0] - 1 * scale, hub[1] + 0.8 * scale, 4.8 * scale, 2.2 * scale), "#8c4d3a", 0.62), [-0.5, 0.7]);

  // Step 3 inner raised arch moulding around the glass + 3-flute pilasters below capitals
  carving += fill(m3D, W_MID, 0.98) + stroke(m3D, INK, 2.5 * scale, 0.96)
    + stroke(absPoly(archCurve(285, 421, 132, 165, 73, 20), false), W_EDGE, 1.5 * scale, 0.58);

  for (const [colL, colR, colTop, sideW] of [[251, 277, 148, 6], [424, 449, 186, 5]]) {
    const cq = [M(colL, colTop), M(colR, colTop + 4), M(colR, botRef + 4), M(colL, botRef + 4)];
    const sq = [M(colL, colTop), M(colL + sideW, colTop + 1), M(colL + sideW, botRef + 4), M(colL, botRef + 4)];
    carving += fill(absPoly(cq), W_MID, 0.98) + boardGrain(cq, { n: 8, seed: colL, along: "v", scale }) + fill(absPoly(sq), W_DARK, 0.98);
    for (let f = 0; f < 3; f++) {
      const fx = lerp(colL + sideW + 3.2, colR - 3.2, f / 2);
      const a = M(fx, colTop + 2), b = M(fx, botRef + 4);
      carving += stroke(`M${P(...a)}L${P(...b)}`, INK, 2.3 * scale, 0.94)
        + stroke(`M${P(a[0] + 1.6 * scale, a[1])}L${P(b[0] + 1.6 * scale, b[1])}`, W_EDGE, 1.2 * scale, 0.58);
    }
    carving += stroke(absPoly(cq), INK, 2.2 * scale, 0.96);
  }

  // Thin hard blue-white TV rim on right-facing arch & pilaster edge (follows outerArch right half, zero arch-top crossing)
  carving += swell(outerArch.slice(14), 1.8 * scale, rimCol(), 0.34 * tvGlow)
    + swell([M(449, 189), M(449, 232), M(449, 276), M(449, 320)], 2.0 * scale, rimCol(), 0.42 * tvGlow);

  // 5. Closed architectural capitals (drawn cleanly on top of shaft: slab, smaller slab, 3-leaf bell, thin ring)
  // Left: slab 240..286, 100..120, bell to y 146, ring to 151. Right: slab 424..460, 142..160, bell to y 184, ring to 189.
  const drawCapital = (x0, x1, y0, ySlabBot, yBellBot, yRingBot, sideW) => {
    const tilt = (x1 - x0) * 0.16;
    const yt = (px, yBase) => yBase + ((px - x0) / (x1 - x0)) * tilt;
    const yMid = lerp(y0, ySlabBot, 0.54);
    const tierBox = (lx, rx, ya, yb, sw) => {
      const q = [M(lx, yt(lx, ya)), M(rx, yt(rx, ya)), M(rx, yt(rx, yb)), M(lx, yt(lx, yb))];
      const sQ = [M(lx, yt(lx, ya)), M(lx + sw, yt(lx + sw, ya)), M(lx + sw, yt(lx + sw, yb)), M(lx, yt(lx, yb))];
      return inked(absPoly(q), W_CAP, 2.3 * scale,
        fill(absPoly(sQ), W_DARK, 0.98)
        + stroke(`M${P(...M(lx + sw, yt(lx + sw, ya + 1.4)))}L${P(...M(rx - 1, yt(rx - 1, ya + 1.4)))}`, W_EDGE, 1.3 * scale, 0.64)
        + stroke(`M${P(...M(lx + sw, yt(lx + sw, ya)))}L${P(...M(lx + sw, yt(lx + sw, yb)))}`, INK, 1.7 * scale, 0.94),
        [-0.7, 0.9]);
    };
    // Tapered bell with 3 crisp upright carved leaves separated by deep dark grooves
    const bTL = x0 + 6, bTR = x1 - 4, bBL = x0 + 9, bBR = x1 - 7, bSW = sideW * 0.85;
    const bellQ = [M(bTL, yt(bTL, ySlabBot - 1)), M(bTR, yt(bTR, ySlabBot - 1)), M(bBR, yt(bBR, yBellBot)), M(bBL, yt(bBL, yBellBot))];
    const bellSide = [M(bTL, yt(bTL, ySlabBot - 1)), M(bTL + bSW, yt(bTL + bSW, ySlabBot - 1)), M(bBL + bSW, yt(bBL + bSW, yBellBot)), M(bBL, yt(bBL, yBellBot))];
    let leaves = fill(absPoly(bellSide), W_DARK, 0.98);
    const lfL = bTL + bSW + 1.0, lfR = bTR - 1.0;
    for (let k = 0; k < 3; k++) {
      const lx0 = lerp(lfL, lfR, (k + 0.06) / 3), lx1 = lerp(lfL, lfR, (k + 0.94) / 3), lxm = (lx0 + lx1) * 0.5;
      const bx0 = lerp(bBL + bSW + 0.8, bBR - 0.8, (k + 0.12) / 3), bx1 = lerp(bBL + bSW + 0.8, bBR - 0.8, (k + 0.88) / 3);
      const lfTop = yt(lxm, ySlabBot + 1.2), lfBot = yt(lxm, yBellBot - 0.5);
      const pTop = M(lxm, lfTop), pL = M(lx0, lerp(lfTop, lfBot, 0.34)), pR = M(lx1, lerp(lfTop, lfBot, 0.34));
      const pBL = M(bx0, lfBot), pBR = M(bx1, lfBot);
      const ld = `M${P(...pBL)}Q${P(...pL)} ${P(...pTop)}Q${P(...pR)} ${P(...pBR)}Z`;
      leaves += fill(ld, W_CAP, 0.98)
        + stroke(`M${P(...M(lxm, lerp(lfTop, lfBot, 0.16)))}L${P(...M(lxm, lerp(lfTop, lfBot, 0.82)))}`, "#94543e", 1.5 * scale, 0.78)
        + stroke(ld, INK, 1.9 * scale, 0.96);
    }
    leaves += stroke(`M${P(...M(bTL + bSW, yt(bTL + bSW, ySlabBot)))}L${P(...M(bBL + bSW, yt(bBL + bSW, yBellBot)))}`, INK, 1.9 * scale, 0.96);
    const bellSvg = inked(absPoly(bellQ), W_DARK, 2.3 * scale, leaves, [-0.7, 0.9]);
    // Thin ring at base of bell -> smaller slab -> top slab
    const ringSvg = tierBox(bBL - 2.5, bBR + 2.5, yBellBot - 0.5, yRingBot, bSW);
    const smallSlab = tierBox(x0 + 3.5, x1 - 2.5, yMid - 0.5, ySlabBot, sideW * 0.92);
    const topSlab = tierBox(x0, x1, y0, yMid, sideW);
    return ringSvg + bellSvg + smallSlab + topSlab;
  };
  const capitalsSvg = drawCapital(240, 286, 100, 120, 146, 151, 9.5)
    + drawCapital(424, 460, 142, 160, 184, 189, 7.0);

  // Dark old mirror glass (#11131f)
  const [gx0, gyTop] = M(278, 78), [gx1, gyBot] = M(423, botRef);
  const gw = gx1 - gx0, gh = gyBot - gyTop, gcx = (gx0 + gx1) * 0.5;
  const mgId = uid("mg");
  let glassBack = `<linearGradient id="${mgId}" gradientUnits="userSpaceOnUse" x1="${r1(gx0)}" y1="${r1(gyTop)}" x2="${r1(gx1)}" y2="${r1(gyBot)}">`
    + `<stop offset="0" stop-color="${MIR_DEEP}"/><stop offset="0.32" stop-color="${MIR_BASE}"/><stop offset="0.80" stop-color="${MIR_BASE}"/><stop offset="1" stop-color="#192033"/></linearGradient>`
    + `<path d="${glassD}" fill="url(#${mgId})"/>`;

  const doorBox = [gx0 + gw * 0.22, gyTop + h * 0.16, gw * 0.56, h * 0.78];
  if (showDoorwayInGlass) {
    const [dx, dy, dw, dh] = doorBox;
    glassBack += fill(absPoly([[gx0 - 10, gyTop], [gx1 + 10, gyTop], [gx1 + 10, gyBot], [gx0 - 10, gyBot]]), mix("#49141e", MIR_BASE, 0.55), 0.55)
      + fill(absPoly([[dx - 16 * scale, dy - 16 * scale], [dx + dw + 16 * scale, dy - 12 * scale], [dx + dw + 16 * scale, dy + dh], [dx - 16 * scale, dy + dh]]), mix(W_DARK, E.black, 0.35), 0.88)
      + fill(absPoly([[dx, dy], [dx + dw, dy + 4 * scale], [dx + dw, dy + dh], [dx, dy + dh]]), E.void, 0.94);
  }

  // 7. Three slanting 60-degree bundles of dashes ONLY (no filled spindles), twice as many, silky & thinning cleanly at both ends
  const glowMix = 0.25 + 0.75 * tvGlow;
  const ux = 0.5, uy = -0.866025, nx = 0.866025, ny = 0.5;
  const bundles = [
    { c: [322, 196], len: 148, wid: 42, n: 172, seed: 701 },
    { c: [350, 240], len: 162, wid: 52, n: 192, seed: 733 },
    { c: [388, 270], len: 146, wid: 44, n: 176, seed: 769 },
  ];
  const buckets = ["", "", "", ""];
  for (const bd of bundles) {
    const [bx, by] = M(bd.c[0], bd.c[1]);
    const hl = bd.len * 0.5 * scale, hw = bd.wid * 0.5 * scale;
    for (let i = 0; i < bd.n; i++) {
      const h1 = hash(bd.seed + i * 3.13), h2 = hash(bd.seed + i * 7.51);
      const h3 = hash(bd.seed + i * 11.73), h4 = hash(bd.seed + i * 17.29);
      const h5 = hash(bd.seed + i * 23.41), h6 = hash(bd.seed + i * 29.87);
      // Smoothly tapered density, width, length & opacity: silky middle, thinning out to fine wisps at both ends
      const sNorm = h1 + h2 - 1;
      const endFade = clamp(1 - Math.abs(sNorm), 0, 1);
      const localHw = hw * Math.pow(0.06 + 0.94 * endFade, 0.88);
      const sOff = sNorm * hl;
      const dOff = (h3 + h4 - 1) * localHw;
      const centerW = (1 - clamp(Math.abs(dOff) / (localHw + 0.01)) * 0.65) * (0.14 + 0.86 * Math.pow(endFade, 0.82));
      const dashLen = (2.2 + (5.8 * h5 * h5 + 2.4 * h5) * (0.30 + 0.70 * endFade)) * scale;
      const angJit = (h6 - 0.5) * 0.04;
      const ca = Math.cos(angJit), sa = Math.sin(angJit);
      const dx = (ux * ca - uy * sa) * dashLen, dy = (ux * sa + uy * ca) * dashLen;
      const px = bx + ux * sOff + nx * dOff - dx * 0.5;
      const py = by + uy * sOff + ny * dOff - dy * 0.5;
      const bi = clamp(Math.floor((centerW * 0.84 + h6 * 0.22) * 3.99), 0, 3);
      buckets[bi] += `M${r1(px)},${r1(py)}l${r1(dx)},${r1(dy)}`;
    }
  }
  const bucketOps = [0.10, 0.20, 0.34, 0.48];
  const bucketSw = [0.8, 0.88, 0.95, 1.0];
  let glassOver = "";
  for (let i = 0; i < 4; i++) glassOver += stroke(buckets[i], MIR_DASH, bucketSw[i] * scale, bucketOps[i] * glowMix);
  glassOver += stroke(glassD, E.black, 7.0 * scale, 0.72);

  // 6. 3 px #6a6f92 line round the whole glass inside the wood + 2 bright points (14 high x 3 wide) ON the light line
  const ptL = M(278, 253), ptR = M(423, 277);
  const rimGrad = uid("mrg");
  const innerRimSvg = `<linearGradient id="${rimGrad}" gradientUnits="userSpaceOnUse" x1="${r1(gx0)}" y1="${r1(gyTop)}" x2="${r1(gx0)}" y2="${r1(gyBot)}">`
    + `<stop offset="0" stop-color="#4e5575"/><stop offset="0.32" stop-color="${MIR_LINE}"/><stop offset="1" stop-color="${MIR_LINE}"/></linearGradient>`
    + clipTo(glassD, stroke(glassD, `url(#${rimGrad})`, 6.0 * scale, 0.96))
    + stroke(glassD, INK, 2.6 * scale, 0.96)
    + fill(ovalD(ptL[0] + 1.5 * scale, ptL[1], 1.5 * scale, 7.0 * scale), "#9ec4f6", 0.44 * glowMix)
    + fill(ovalD(ptL[0] + 1.5 * scale, ptL[1], 0.9 * scale, 4.4 * scale), MIR_PT, 0.82 * glowMix)
    + fill(ovalD(ptR[0] - 1.5 * scale, ptR[1], 1.5 * scale, 7.0 * scale), "#9ec4f6", 0.58 * glowMix)
    + fill(ovalD(ptR[0] - 1.5 * scale, ptR[1], 0.95 * scale, 4.6 * scale), MIR_PT, 0.96 * glowMix);

  const svg = wallShadow
    + inked(outerD, W_BASE, 3.8 * scale, carving)
    + clipTo(glassD, glassBack + (reflection || "") + glassOver)
    + innerRimSvg
    + capitalsSvg;

  const inMirror = (innerSvg) => clipTo(glassD, innerSvg + glassOver) + innerRimSvg;
  return {
    svg,
    inMirror,
    clipD: glassD,
    at: { x: r1(gx0), y: r1(gyTop), w: r1(gw), h: r1(gh), cx: r1(gcx), cy: r1(gyTop + gh * 0.52), clipD: glassD, doorway: doorBox.map(r1) },
  };
}

// ================================================================
// 2. HEAVY WALNUT 1960s TELEVISION SET
//    Wet-rice 3-tile <pattern> snow (<25 KB), 4-face bevelled frame,
//    dark violet-wood surround with 2 mouldings, living walnut with
//    #7d4334 front edges & cathedral side flame, rear leg + shaded legs.
// ================================================================
const DEF_BT = [1274, 434], DEF_FT = [1485, 362], DEF_BB = [1278, 712], DEF_FB = [1484, 825];
function s3ToUV(px, py) {
  let u = 0.5, v = 0.5;
  for (let k = 0; k < 6; k++) {
    const yT = lerp(DEF_BT[1], DEF_FT[1], u), yB = lerp(DEF_BB[1], DEF_FB[1], u);
    v = (py - yT) / (yB - yT);
    const x0 = lerp(DEF_BT[0], DEF_BB[0], v), x1 = lerp(DEF_FT[0], DEF_FB[0], v);
    u = (px - x0) / (x1 - x0);
  }
  return [u, v];
}

// Precompute exact bilinear (u,v) for E2 bevel outer corners (right face 7 px visible) & 9 inner glass rim points
const UV_BO = [[1300, 468], [1423, 433], [1424, 719], [1302, 669]].map(([x, y]) => s3ToUV(x, y));
const UV_GI = [
  [1316, 483], [1343, 461], [1409, 457], [1415, 467],
  [1415, 689], [1409, 695], [1343, 677], [1318, 648], [1308, 566],
].map(([x, y]) => s3ToUV(x, y));

// Build one seamless wet-rice grain <pattern> tile (grains one size smaller, half as many large blue gaps)
function snowTileSvg(id, sz, seed, nLit, nGap, tx, ty, ang, sc) {
  const gapD = ["", ""];
  const litD = ["", "", "", ""];
  const addSeg = (arr, bi, x, y, dx, dy) => {
    const seg = `M${r1(x)},${r1(y)}l${r1(dx)},${r1(dy)}`;
    arr[bi] += seg;
    const ox = x < 3.0 ? sz : x > sz - 3.0 ? -sz : 0;
    const oy = y < 3.0 ? sz : y > sz - 3.0 ? -sz : 0;
    if (ox) arr[bi] += `M${r1(x + ox)},${r1(y)}l${r1(dx)},${r1(dy)}`;
    if (oy) arr[bi] += `M${r1(x)},${r1(y + oy)}l${r1(dx)},${r1(dy)}`;
    if (ox && oy) arr[bi] += `M${r1(x + ox)},${r1(y + oy)}l${r1(dx)},${r1(dy)}`;
  };
  for (let i = 0; i < nGap; i++) {
    const gx = hash(seed + i * 5.17) * sz, gy = hash(seed + i * 9.31) * sz;
    const a = hash(seed + i * 13.7) * Math.PI, L = 0.15 + hash(seed + i * 17.9) * 0.95;
    addSeg(gapD, i % 3 === 0 ? 1 : 0, gx, gy, Math.cos(a) * L, Math.sin(a) * L);
  }
  // Fine wet-rice clusters one size smaller
  let placed = 0;
  for (let c = 0; placed < nLit; c++) {
    const cx = hash(seed + 201 + c * 6.73) * sz, cy = hash(seed + 307 + c * 11.19) * sz;
    const cnt = hash(seed + 409 + c * 15.3) > 0.36 ? 2 : 1;
    for (let k = 0; k < cnt && placed < nLit; k++, placed++) {
      const h1 = hash(seed + 503 + placed * 4.31), h2 = hash(seed + 607 + placed * 8.17), h3 = hash(seed + 709 + placed * 12.91);
      const px = (cx + (k ? (h1 - 0.5) * 2.5 : 0) + sz) % sz;
      const py = (cy + (k ? (h2 - 0.5) * 2.5 : 0) + sz) % sz;
      const a = h3 * Math.PI;
      const bi = h1 < 0.26 ? 0 : h1 < 0.54 ? 1 : h1 < 0.82 ? 2 : 3;
      const L = bi === 0 ? 0.2 + h2 * 0.9 : bi === 1 ? 0.1 + h2 * 0.75 : bi === 2 ? 0.25 + h2 * 1.05 : 0.15 + h2 * 0.85;
      addSeg(litD, bi, px, py, Math.cos(a) * L, Math.sin(a) * L);
    }
  }
  const swG = [1.35, 1.95], swL = [1.95, 1.35, 1.75, 2.15];
  const colL = ["#bedaf8", SN_LIT, SN_LIT, SN_LIT], opL = [0.82, 0.92, 0.97, 0.99];
  let inner = "";
  for (let i = 0; i < 2; i++) if (gapD[i]) inner += `<path d="${gapD[i]}" fill="none" stroke="${SN_GAP}" stroke-width="${swG[i]}" stroke-linecap="round" opacity="0.56"/>`;
  for (let i = 0; i < 4; i++) if (litD[i]) inner += `<path d="${litD[i]}" fill="none" stroke="${colL[i]}" stroke-width="${swL[i]}" stroke-linecap="round" opacity="${opL[i]}"/>`;
  return `<pattern id="${id}" patternUnits="userSpaceOnUse" width="${sz}" height="${sz}" patternTransform="translate(${r1(tx)} ${r1(ty)}) rotate(${r1(ang)}) scale(${r1(sc)})">${inner}</pattern>`;
}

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

  // 4. Rear leg between the front ones (1390..1404 wide, 771..818, nearly black #0e0a11)
  if (legs.length >= 2) {
    const rb = F(0.5777, 1.0);
    const rx = rb[0], ry0 = rb[1] - 6.3 * scale, ry1 = rb[1] + 40.7 * scale;
    const rhw = 7.0 * scale, rtw = 4.6 * scale;
    const rearQ = [[rx - rhw, ry0], [rx + rhw, ry0], [rx + rtw, ry1], [rx - rtw, ry1]];
    s += fill(ovalD(rx, ry1 + 2.5 * scale, rhw * 0.95, 3.2 * scale), E.black, 0.72)
      + inked(absPoly(rearQ), "#0e0a11", 2.4 * scale,
        stroke(`M${P(rx - rhw * 0.55, ry0 + 4 * scale)}L${P(rx - rtw * 0.55, ry1 - 3 * scale)}`, "#1f1826", 1.2 * scale, 0.45),
        [-0.5, 0.8]);
  }

  // Front tapered round walnut legs: darker on side away from glass (right), brass as it is
  for (let li = 0; li < legs.length; li++) {
    const lg = legs[li];
    const [x0, y0] = lg.top, [x1, y1] = lg.tip;
    const hw = lg.w * 0.5 * scale, tw = hw * 0.27;
    const fx = lerp(x0, x1, 0.83), fy = lerp(y0, y1, 0.83), fw = lerp(hw, tw, 0.83);
    const dk = lg.dark ?? 0;
    const legQ = [[x0 - hw, y0], [x0 + hw, y0], [x1 + tw, y1], [x1 - tw, y1]];
    const ferQ = [[fx - fw, fy], [fx + fw, fy], [x1 + tw, y1], [x1 - tw, y1]];
    const legInner = fill(absPoly([[x0 - hw * 0.05, y0], [x0 + hw, y0], [x1 + tw, y1], [x1 - tw * 0.05, y1]]), W_DARK, 0.92)
      + fill(absPoly([[x0 - hw, y0], [x0 - hw * 0.38, y0], [x1 - tw * 0.38, y1], [x1 - tw, y1]]), W_EDGE, 0.54 * (1 - dk))
      + boardGrain(legQ, { n: 8, seed: 351 + li * 17, along: "v", scale: scale * 0.8 })
      + fill(absPoly([[x0 - hw, y0], [x0 + hw, y0], [x0 + hw * 0.85, y0 + 20 * scale], [x0 - hw * 0.85, y0 + 20 * scale]]), E.black, 0.58);
    const ferInner = fill(absPoly([[fx + fw * 0.08, fy], [fx + fw, fy], [x1 + tw, y1], [x1 + tw * 0.08, y1]]), BR_DARK, 0.78)
      + stroke(`M${P(fx - fw * 0.45, fy + 2 * scale)}L${P(x1 - tw * 0.35, y1 - 2 * scale)}`, BR_GLINT, 1.6 * scale, 0.78)
      + stroke(`M${P(fx - fw, fy + 0.8 * scale)}L${P(fx + fw, fy + 0.8 * scale)}`, INK, 2.0 * scale, 0.92);
    s += fill(ovalD(x1 + 2 * scale, y1 + 3 * scale, hw * 0.82, 4.2 * scale), E.black, 0.78)
      + inked(absPoly(legQ), mix(W_MID, W_DARK, dk), 3.0 * scale, legInner, [-0.8, 1.2])
      + inked(absPoly(ferQ), mix(BR_MID, BR_DARK, dk), 2.3 * scale, ferInner, [-0.6, 0.9])
      + fill(ovalD(x1, y1 + 0.6 * scale, tw * 1.05, 1.8 * scale), BR_DARK, 0.92);
  }

  // 3. Side of the case (#2a1415) with 16 upright grain lines in visible strip, some meeting in a long flame
  const sideQ = [frontTop, rightTop, rightBot, frontBot];
  let sideGrain = "";
  const visN = 16;
  for (let i = 0; i < visN; i++) {
    const u = lerp(0.008, 0.130, (i + 0.3 + 0.4 * hash(401 + i * 5.3)) / visN);
    const v0 = 0.04 + 0.04 * hash(419 + i * 3.1), v1 = 0.92 + 0.04 * hash(437 + i * 7.1);
    const bend = (hash(457 + i * 9.7) - 0.5) * 3.2 * scale;
    const a = R(u, v0), b = R(u + (hash(463 + i * 2.3) - 0.5) * 0.004, v1);
    const isLit = i % 3 === 1;
    const col = isLit ? "#5c2e24" : W_GRAIN;
    sideGrain += stroke(`M${P(...a)}Q${P(lerp(a[0], b[0], 0.5) + bend, lerp(a[1], b[1], 0.5))} ${P(...b)}`, col, (isLit ? 1.5 : 1.7) * scale, isLit ? 0.68 : 0.90);
  }
  // Long cathedral wood-grain flames meeting cleanly inside the visible side panel
  for (const [uc, hw, vTop, vBot] of [[0.048, 0.024, 0.14, 0.90], [0.098, 0.024, 0.22, 0.92]]) {
    for (const f of [0.52, 0.96]) {
      const pL = R(uc - hw * f, vBot), pR = R(uc + hw * f, vBot), pPeak = R(uc, lerp(vTop, vBot, 1 - f * 0.84));
      const cL = R(uc - hw * f * 0.84, lerp(vTop, vBot, 0.46)), cR = R(uc + hw * f * 0.84, lerp(vTop, vBot, 0.46));
      const fd = `M${P(...pL)}Q${P(...cL)} ${P(...pPeak)}Q${P(...cR)} ${P(...pR)}`;
      sideGrain += stroke(fd, W_GRAIN, 1.9 * scale, 0.92)
        + stroke(`M${P(pL[0] + 1.2 * scale, pL[1])}Q${P(cL[0] + 1.2 * scale, cL[1])} ${P(pPeak[0], pPeak[1] + 2 * scale)}Q${P(cR[0] - 1.2 * scale, cR[1])} ${P(pR[0] - 1.2 * scale, pR[1])}`, W_EDGE, 1.1 * scale, 0.44);
    }
  }
  // Continuing upright grain, cabinet panel lines & repeating louvre vents (<symbol> + <use>)
  // across the side panel (u = 0.14..0.94, revealed down to the lower-right corner when tipped 14 deg!)
  sideGrain += boardGrain([R(0.14, 0.06), R(0.98, 0.06), R(0.98, 0.93), R(0.14, 0.93)], { n: 26, seed: 479, along: "v", scale, knot: true });
  const sideW = Math.hypot(rightTop[0] - frontTop[0], rightTop[1] - frontTop[1]);
  const ventId = uid("tvv");
  const vLen = Math.max(24 * scale, sideW * 0.24), vH = 5.4 * scale;
  const ventDef = `<defs><symbol id="${ventId}" overflow="visible">`
    + `<path d="M0,${r1(-vH * 0.5)}H${r1(vLen)}V${r1(vH * 0.5)}H0Z" fill="#090406" stroke="${INK}" stroke-width="${r1(1.3 * scale)}"/>`
    + `<path d="M${r1(1.5 * scale)},${r1(vH * 0.5 + 1.1 * scale)}H${r1(vLen - 1.5 * scale)}" fill="none" stroke="#5c2e24" stroke-width="${r1(1.2 * scale)}" opacity="0.62"/>`
    + `</symbol></defs>`;
  let sidePanels = "";
  // Vertical side-panel stiles & horizontal mid/lower rails down to bottom plinth
  for (const us of [0.145, 0.47, 0.87]) {
    sidePanels += stroke(`M${P(...R(us, 0.055))}L${P(...R(us, 0.934))}`, INK, 2.2 * scale, 0.90)
      + stroke(`M${P(...R(us + 0.008, 0.065))}L${P(...R(us + 0.008, 0.928))}`, W_EDGE, 1.1 * scale, 0.46);
  }
  sidePanels += stroke(`M${P(...R(0.145, 0.505))}L${P(...R(0.87, 0.505))}`, INK, 2.4 * scale, 0.90)
    + stroke(`M${P(...R(0.145, 0.518))}L${P(...R(0.87, 0.518))}`, W_EDGE, 1.2 * scale, 0.46)
    + stroke(`M${P(...R(0, 0.896))}L${P(...R(1, 0.896))}`, INK, 2.2 * scale, 0.88)
    + stroke(`M${P(...R(0, 0.908))}L${P(...R(1, 0.908))}`, W_EDGE, 1.3 * scale, 0.50)
    + stroke(`M${P(...R(0, 0.968))}L${P(...R(1, 0.968))}`, W_EDGE, 1.2 * scale, 0.42);
  // Two vertical vent-louvre bays (upper & lower, visible down to bottom edge in 14 deg tip) + rear bay
  const ventAng = Math.atan2(rightTop[1] - frontTop[1], rightTop[0] - frontTop[0]) * (180 / Math.PI);
  for (const [u0, u1, v0, v1, nSlots] of [
    [0.17, 0.44, 0.13, 0.46, 11],
    [0.17, 0.44, 0.55, 0.86, 11],
    [0.52, 0.81, 0.15, 0.46, 9],
    [0.52, 0.81, 0.55, 0.85, 9],
  ]) {
    const bayPts = [R(u0 - 0.014, v0 - 0.02), R(u1 + 0.014, v0 - 0.02), R(u1 + 0.014, v1 + 0.02), R(u0 - 0.014, v1 + 0.02)];
    sidePanels += fill(absPoly(bayPts), W_DARK, 0.56)
      + stroke(absPoly(bayPts), INK, 2.0 * scale, 0.88)
      + stroke(`M${P(...R(u0 - 0.012, v1 + 0.025))}L${P(...R(u1 + 0.012, v1 + 0.025))}`, W_EDGE, 1.1 * scale, 0.44);
    for (let k = 0; k < nSlots; k++) {
      const vp = R(u0 + 0.008, lerp(v0 + 0.012, v1 - 0.012, k / Math.max(1, nSlots - 1)));
      sidePanels += `<use href="#${ventId}" transform="translate(${r1(vp[0])} ${r1(vp[1])}) rotate(${r1(ventAng)})"/>`;
    }
  }
  const sideInner = ventDef + sideGrain + sidePanels
    + fill(absPoly([R(0, 0), R(1, 0), R(1, 0.052), R(0, 0.052)]), W_PLUM, 0.72)
    + stroke(`M${P(...R(0, 0.052))}L${P(...R(1, 0.052))}`, INK, 2.8 * scale, 0.92)
    + stroke(`M${P(...R(0, 0.066))}L${P(...R(1, 0.066))}`, W_EDGE, 1.5 * scale, 0.56)
    + fill(absPoly([R(0, 0.934), R(1, 0.934), R(1, 1), R(0, 1)]), W_DARK, 0.76)
    + stroke(`M${P(...R(0, 0.934))}L${P(...R(1, 0.934))}`, INK, 2.8 * scale, 0.92);
  s += inked(absPoly(sideQ), W_SIDE, 3.8 * scale, sideInner);

  // 3. Living walnut front cabinet: faces #3b2029 to #552a1f, grained front edges 3-5 px in #7d4334
  const frontQ = [backTop, frontTop, frontBot, backBot];
  const plinthQ = [F(0, 0.932), F(1, 0.932), F(1, 1), F(0, 1)];
  const topRailQ = [F(0, 0.040), F(1, 0.036), F(1, 0.072), F(0, 0.075)];
  const botRailQ = [F(0, 0.892), F(1, 0.892), F(1, 0.932), F(0, 0.932)];
  const leftStileQ = [F(0, 0.040), F(0.048, 0.040), F(0.048, 0.932), F(0, 0.932)];
  const midStileQ = [F(0.696, 0.040), F(0.718, 0.040), F(0.718, 0.932), F(0.696, 0.932)];
  const rightStileQ = [F(0.952, 0.040), F(1, 0.040), F(1, 0.932), F(0.952, 0.932)];

  const frontInner = fill(absPoly(frontQ), W_PLUM, 0.48)
    + fill(absPoly(leftStileQ), W_MID, 0.65)
    + fill(absPoly(midStileQ), W_MID, 0.72)
    + fill(absPoly(rightStileQ), W_MID, 0.68)
    + fill(absPoly(topRailQ), W_MID, 0.56)
    + fill(absPoly(botRailQ), W_PLUM, 0.72)
    + fill(absPoly(plinthQ), W_PLUM, 0.82)
    // 3 to 5 px wide #7d4334 front edges on bottom board & all upright strips (broken by wood grain drawn after)
    + stroke(`M${P(...F(0.015, 0.056))}L${P(...F(0.015, 0.920))}`, W_EDGE, 3.6 * scale, 0.72)
    + stroke(`M${P(...F(0.707, 0.056))}L${P(...F(0.707, 0.920))}`, W_EDGE, 3.4 * scale, 0.74)
    + stroke(`M${P(...F(0.978, 0.050))}L${P(...F(0.978, 0.926))}`, W_EDGE, 4.4 * scale, 0.80)
    + stroke(`M${P(...F(0.008, 0.916))}L${P(...F(0.992, 0.916))}`, W_EDGE, 3.6 * scale, 0.64)
    + stroke(`M${P(...F(0.008, 0.946))}L${P(...F(0.992, 0.946))}`, W_EDGE, 3.4 * scale, 0.58)
    + boardGrain(frontQ, { n: 16, seed: 407, along: "v", scale })
    + boardGrain(leftStileQ, { n: 6, seed: 411, along: "v", scale })
    + boardGrain(midStileQ, { n: 5, seed: 413, along: "v", scale })
    + boardGrain(rightStileQ, { n: 7, seed: 415, along: "v", scale })
    + boardGrain(topRailQ, { n: 5, seed: 417, along: "u", scale })
    + boardGrain(botRailQ, { n: 6, seed: 419, along: "u", scale })
    + boardGrain(plinthQ, { n: 8, seed: 423, along: "u", scale })
    + stroke(`M${P(...F(0, 0.932))}L${P(...F(1, 0.932))}`, INK, 2.8 * scale, 0.95);
  s += inked(absPoly(frontQ), W_MID, 4.0 * scale, frontInner);

  // Projecting top walnut cornice board: 4 px front edge in #7d4334 + ONE crisp thin blue-white line along front edge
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
    + inked(absPoly(capF), W_PLUM, 3.0 * scale,
      stroke(`M${P(capF[0][0] + 1 * scale, capF[0][1] + 5.2 * scale)}L${P(capF[1][0] - 1 * scale, capF[1][1] + 5.2 * scale)}`, W_EDGE, 4.0 * scale, 0.88)
      + boardGrain(capF, { n: 6, seed: 421, along: "u", scale })
      + stroke(`M${P(capF[0][0] + 1 * scale, capF[0][1] + 1.4 * scale)}L${P(capF[1][0] - 1 * scale, capF[1][1] + 1.4 * scale)}`, "#b8d6f6", 1.25 * scale, 0.72 * rimA),
      [-1.0, 2.2]);

  // 4. Right control strip (x ~1430..1475): 2 round knobs, 2 small knobs, 9 tall upright slats (kept as D)
  if (hasControls) {
    const ctrlQ = [F(0.716, 0.068), F(0.955, 0.062), F(0.955, 0.912), F(0.716, 0.902)];
    const ctrlInner = boardGrain(ctrlQ, { n: 9, seed: 431, along: "v", scale })
      + fill(absPoly([F(0.716, 0.068), F(0.955, 0.062), F(0.955, 0.098), F(0.716, 0.104)]), W_DARK, 0.64)
      + stroke(`M${P(...F(0.726, 0.074))}L${P(...F(0.726, 0.900))}`, W_EDGE, 3.0 * scale, 0.78)
      + stroke(`M${P(...F(0.946, 0.070))}L${P(...F(0.946, 0.906))}`, W_EDGE, 3.2 * scale, 0.82);
    s += inked(absPoly(ctrlQ), W_PLUM, 2.8 * scale, ctrlInner, [-0.8, 1.0]);

    const kbQ = [F(0.732, 0.098), F(0.938, 0.090), F(0.938, 0.500), F(0.732, 0.504)];
    s += inked(absPoly(kbQ), W_DARK, 2.2 * scale, boardGrain(kbQ, { n: 5, seed: 433, along: "v", scale }), [-0.5, 0.7]);

    const faceW = Math.hypot(frontTop[0] - backTop[0], frontTop[1] - backTop[1]);
    const faceH = frontBot[1] - frontTop[1];
    const krx = faceW * 0.062, kry = faceH * 0.039;
    for (const [kv, ang] of [[0.232, -1.25], [0.356, 1.35]]) {
      const kc = F(0.824, kv), dx = -3.2 * scale;
      s += fill(ovalD(kc[0] + 2.4 * scale, kc[1] + 2.4 * scale, krx * 1.12, kry * 1.10), E.black, 0.88)
        + inked(ovalD(kc[0], kc[1], krx * 1.06, kry * 1.04), W_DARK, 2.0 * scale,
          stroke(ovalD(kc[0] + 1 * scale, kc[1], krx * 0.96, kry * 0.96), BR_MID, 1.4 * scale, 0.55), [-0.5, 0.8])
        + inked(ovalD(kc[0] + dx, kc[1], krx * 0.88, kry * 0.88), BR_MID, 2.0 * scale,
          fill(ovalD(kc[0] + dx + 3.2 * scale, kc[1] + 1.8 * scale, krx * 0.78, kry * 0.82), W_BASE, 0.62)
          + stroke(ovalD(kc[0] + dx - 1.2 * scale, kc[1], krx * 0.74, kry * 0.74), BR_HI, 1.5 * scale, 0.65)
          + stroke(`M${P(kc[0] + dx - Math.cos(ang) * krx * 0.54, kc[1] - Math.sin(ang) * kry * 0.54)}L${P(kc[0] + dx + Math.cos(ang) * krx * 0.54, kc[1] + Math.sin(ang) * kry * 0.54)}`, W_DARK, 3.0 * scale, 0.85)
          + stroke(`M${P(kc[0] + dx - Math.cos(ang) * krx * 0.50 - 1.2 * scale, kc[1] - Math.sin(ang) * kry * 0.50)}L${P(kc[0] + dx + Math.cos(ang) * krx * 0.50 - 1.2 * scale, kc[1] + Math.sin(ang) * kry * 0.50)}`, BR_HI, 1.3 * scale, 0.68),
          [-0.6, 0.9]);
    }
    for (const bu of [0.774, 0.868]) {
      const bc = F(bu, 0.452), srx = faceW * 0.025, sry = faceH * 0.0165;
      s += fill(ovalD(bc[0] + 1.4 * scale, bc[1] + 1.6 * scale, srx * 1.15, sry * 1.15), E.black, 0.85)
        + inked(ovalD(bc[0], bc[1], srx, sry), W_MID, 1.8 * scale,
          fill(ovalD(bc[0] - 1.1 * scale, bc[1] - 0.6 * scale, srx * 0.52, sry * 0.52), BR_HI, 0.68), [-0.4, 0.6]);
    }
    const divQ = [F(0.724, 0.502), F(0.946, 0.499), F(0.946, 0.524), F(0.724, 0.528)];
    s += inked(absPoly(divQ), W_MID, 1.8 * scale,
      stroke(`M${P(...F(0.728, 0.510))}L${P(...F(0.942, 0.507))}`, W_EDGE, 2.2 * scale, 0.72), [-0.4, 0.5]);

    const spkQ = [F(0.732, 0.528), F(0.938, 0.525), F(0.938, 0.892), F(0.732, 0.886)];
    let slatSvg = "";
    for (let i = 0; i < 9; i++) {
      const u0 = lerp(0.736, 0.932, (i + 0.14) / 9), u1 = lerp(0.736, 0.932, (i + 0.78) / 9);
      const sq = [F(u0, 0.534), F(u1, 0.532), F(u1, 0.884), F(u0, 0.880)];
      slatSvg += fill(absPoly(sq), W_MID, 0.98)
        + stroke(`M${P(...F(u0, 0.536))}L${P(...F(u0, 0.878))}`, W_EDGE, 1.4 * scale, 0.74)
        + stroke(`M${P(...F(u1, 0.534))}L${P(...F(u1, 0.882))}`, W_DARK, 1.3 * scale, 0.90)
        + stroke(absPoly(sq), INK, 1.2 * scale, 0.92);
    }
    s += inked(absPoly(spkQ), "#07050a", 2.4 * scale, slatSvg, [-0.5, 0.8]);
  }

  // 2. Dark wood surround board (#262b40 with a violet sheen) + 2 lines of moulding
  const uMap = (u) => (hasControls ? u : lerp(0.06, 0.94, (u - 0.048) / (0.712 - 0.048)));
  const FM = ([u, v]) => F(uMap(u), v);
  const sTL = FM([0.048, 0.068]), sTR = FM([0.712, 0.062]), sBR = FM([0.712, 0.896]), sBL = FM([0.048, 0.892]);
  const [oTL, oTR, oBR, oBL] = UV_BO.map(FM);
  const surD = absPoly([sTL, sTR, sBR, sBL]);
  const mRect = (du, dv) => absPoly([
    FM([0.048 + du, 0.068 + dv]), FM([0.710 - du * 0.16, 0.062 + dv]),
    FM([0.710 - du * 0.16, 0.896 - dv]), FM([0.048 + du, 0.892 - dv]),
  ]);
  const surInner = fill(absPoly([sTL, sTR, oTR, oTL]), SUR_TOP, 0.98)
    + fill(absPoly([sTL, oTL, oBL, sBL]), SUR_SIDE, 0.98)
    + fill(absPoly([sBL, oBL, oBR, sBR]), SUR_SIDE, 0.96)
    + fill(absPoly([sTR, sBR, oBR, oTR]), mix(SUR_TOP, SUR_SIDE, 0.45), 0.98)
    + fill(surD, "#382a4f", 0.26)
    + boardGrain([sTL, sTR, sBR, sBL], { n: 9, seed: 509, along: "v", scale, colD: "#161526", colL: SUR_LINE })
    + stroke(mRect(0.018, 0.016), INK, 1.9 * scale, 0.90) + stroke(mRect(0.024, 0.022), SUR_LINE, 0.95 * scale, 0.34)
    + stroke(mRect(0.040, 0.036), INK, 1.8 * scale, 0.88) + stroke(mRect(0.046, 0.042), SUR_LINE, 0.85 * scale, 0.30);
  s += inked(surD, SUR_SIDE, 3.0 * scale, surInner, [-0.8, 1.0]);

  // 2. FOUR-face bevelled CRT frame meeting in diagonal lines at corners + exact 9-point inner glass rim
  const gP = UV_GI.map(FM); // [0]=1316,483 [1]=1343,461 [2]=1409,457 [3]=1415,467 [4]=1415,689 [5]=1409,695 [6]=1343,677 [7]=1318,648 [8]=1308,566
  const cTop = [lerp(gP[1][0], gP[2][0], 0.5), lerp(gP[1][1], gP[2][1], 0.5) - 5.2 * scale];
  const cTR  = [gP[3][0], gP[2][1] + 1.0 * scale];
  const iTR  = [0.25 * gP[2][0] + 0.5 * cTR[0] + 0.25 * gP[3][0], 0.25 * gP[2][1] + 0.5 * cTR[1] + 0.25 * gP[3][1]];
  const cTR1 = [lerp(gP[2][0], cTR[0], 0.5), lerp(gP[2][1], cTR[1], 0.5)];
  const cTR2 = [lerp(cTR[0], gP[3][0], 0.5), lerp(cTR[1], gP[3][1], 0.5)];
  const cRt  = [lerp(gP[3][0], gP[4][0], 0.5) + 2.2 * scale, lerp(gP[3][1], gP[4][1], 0.5)];
  const cBR  = [gP[4][0], gP[5][1]];
  const iBR  = [0.25 * gP[4][0] + 0.5 * cBR[0] + 0.25 * gP[5][0], 0.25 * gP[4][1] + 0.5 * cBR[1] + 0.25 * gP[5][1]];
  const cBR1 = [lerp(gP[4][0], cBR[0], 0.5), lerp(gP[4][1], cBR[1], 0.5)];
  const cBR2 = [lerp(cBR[0], gP[5][0], 0.5), lerp(cBR[1], gP[5][1], 0.5)];
  const cBot = [lerp(gP[5][0], gP[6][0], 0.5), lerp(gP[5][1], gP[6][1], 0.5) + 5.6 * scale];
  const cTL1 = [lerp(gP[0][0], gP[1][0], 0.24), lerp(gP[0][1], gP[1][1], 0.58)];
  const cTL2 = [lerp(gP[0][0], gP[1][0], 0.56), lerp(gP[0][1], gP[1][1], 0.90)];
  const cBL1 = [lerp(gP[6][0], gP[7][0], 0.48), lerp(gP[6][1], gP[7][1], 0.20)];
  const cBL2 = [lerp(gP[6][0], gP[7][0], 0.86), lerp(gP[6][1], gP[7][1], 0.56)];
  const cLD1 = [lerp(gP[7][0], gP[8][0], 0.55), lerp(gP[7][1], gP[8][1], 0.32)];
  const cLD2 = [gP[8][0], lerp(gP[7][1], gP[8][1], 0.68)];
  const cLU1 = [gP[8][0], lerp(gP[8][1], gP[0][1], 0.34)];
  const cLU2 = [lerp(gP[8][0], gP[0][0], 0.42), lerp(gP[8][1], gP[0][1], 0.68)];

  const glassD = `M${P(...gP[0])}C${P(...cTL1)} ${P(...cTL2)} ${P(...gP[1])}Q${P(...cTop)} ${P(...gP[2])}Q${P(...cTR)} ${P(...gP[3])}`
    + `Q${P(...cRt)} ${P(...gP[4])}Q${P(...cBR)} ${P(...gP[5])}Q${P(...cBot)} ${P(...gP[6])}`
    + `C${P(...cBL1)} ${P(...cBL2)} ${P(...gP[7])}C${P(...cLD1)} ${P(...cLD2)} ${P(...gP[8])}C${P(...cLU1)} ${P(...cLU2)} ${P(...gP[0])}Z`;

  // Rounded outer bevel border (corner radius 9) clipping the 4 sculpted bevel faces
  const ptAt = (a, b, d) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [a[0] + ((b[0] - a[0]) / L) * d, a[1] + ((b[1] - a[1]) / L) * d]; };
  const br = 9.0 * scale;
  const bevOuterD = `M${P(...ptAt(oTL, oTR, br))}L${P(...ptAt(oTR, oTL, br))}Q${P(...oTR)} ${P(...ptAt(oTR, oBR, br))}`
    + `L${P(...ptAt(oBR, oTR, br))}Q${P(...oBR)} ${P(...ptAt(oBR, oBL, br))}`
    + `L${P(...ptAt(oBL, oBR, br))}Q${P(...oBL)} ${P(...ptAt(oBL, oTL, br))}`
    + `L${P(...ptAt(oTL, oBL, br))}Q${P(...oTL)} ${P(...ptAt(oTL, oTR, br))}Z`;

  // Exact 4 bevel faces meeting at corner diagonals with greyer painterly gradients
  const fTopD = `M${P(...oTL)}L${P(...oTR)}L${P(...iTR)}Q${P(...cTR1)} ${P(...gP[2])}Q${P(...cTop)} ${P(...gP[1])}C${P(...cTL2)} ${P(...cTL1)} ${P(...gP[0])}Z`;
  const fRightD = `M${P(...oTR)}L${P(...oBR)}L${P(...iBR)}Q${P(...cBR1)} ${P(...gP[4])}Q${P(...cRt)} ${P(...gP[3])}Q${P(...cTR2)} ${P(...iTR)}Z`;
  const fBotD = `M${P(...oBR)}L${P(...oBL)}L${P(...gP[7])}C${P(...cBL2)} ${P(...cBL1)} ${P(...gP[6])}Q${P(...cBot)} ${P(...gP[5])}Q${P(...cBR2)} ${P(...iBR)}Z`;
  const fLeftD = `M${P(...oBL)}L${P(...oTL)}L${P(...gP[0])}C${P(...cLU2)} ${P(...cLU1)} ${P(...gP[8])}C${P(...cLD2)} ${P(...cLD1)} ${P(...gP[7])}Z`;
  const dimF = 1 - clamp(snow * 0.9 + 0.1);
  const bgT = uid("bvt"), bgL = uid("bvl"), bgB = uid("bvb"), bgR = uid("bvr");
  const cT = mix(BEV_TOP, "#1c2230", dimF), cL = mix(BEV_LEFT, "#202636", dimF), cB = mix(BEV_BOT, "#283244", dimF), cR = mix(BEV_RIGHT, "#171c29", dimF);
  const bevFaces = `<defs>`
    + `<linearGradient id="${bgT}" gradientUnits="userSpaceOnUse" x1="${r1(oTL[0])}" y1="${r1(oTR[1])}" x2="${r1(gP[2][0])}" y2="${r1(gP[0][1])}">`
    + `<stop offset="0" stop-color="${mix(cT, "#313e56", 0.30)}"/><stop offset="0.55" stop-color="${cT}"/><stop offset="1" stop-color="${mix(cT, "#7e95b5", 0.24)}"/></linearGradient>`
    + `<linearGradient id="${bgL}" gradientUnits="userSpaceOnUse" x1="${r1(oTL[0])}" y1="${r1(gP[8][1])}" x2="${r1(gP[0][0])}" y2="${r1(gP[8][1])}">`
    + `<stop offset="0" stop-color="${mix(cL, "#3d4c68", 0.32)}"/><stop offset="0.55" stop-color="${cL}"/><stop offset="1" stop-color="${mix(cL, "#8ca0bc", 0.22)}"/></linearGradient>`
    + `<linearGradient id="${bgB}" gradientUnits="userSpaceOnUse" x1="${r1(gP[6][0])}" y1="${r1(gP[6][1])}" x2="${r1(oBL[0])}" y2="${r1(oBR[1])}">`
    + `<stop offset="0" stop-color="${mix(cB, "#adc3dc", 0.30)}"/><stop offset="0.72" stop-color="${cB}"/><stop offset="1" stop-color="${mix(cB, "#5e7494", 0.34)}"/></linearGradient>`
    + `<linearGradient id="${bgR}" gradientUnits="userSpaceOnUse" x1="${r1(gP[3][0])}" y1="${r1(gP[8][1])}" x2="${r1(oTR[0])}" y2="${r1(gP[8][1])}">`
    + `<stop offset="0" stop-color="${mix(cR, "#6c82a4", 0.28)}"/><stop offset="0.65" stop-color="${cR}"/><stop offset="1" stop-color="${mix(cR, "#2a354a", 0.34)}"/></linearGradient>`
    + `</defs>`
    + fill(fTopD, `url(#${bgT})`)
    + fill(fLeftD, `url(#${bgL})`)
    + fill(fBotD, `url(#${bgB})`)
    + fill(fRightD, `url(#${bgR})`)
    // Soft sculpted highlights along top/bottom bevel faces & diagonal corner creases
    + stroke(`M${P(lerp(oTL[0], gP[0][0], 0.45), lerp(oTL[1], gP[0][1], 0.45))}L${P(lerp(oTR[0], iTR[0], 0.45), lerp(oTR[1], iTR[1], 0.45))}`, "#8ea4c2", 1.8 * scale, 0.24 * rimA)
    + stroke(`M${P(...gP[7])}C${P(...cBL2)} ${P(...cBL1)} ${P(...gP[6])}Q${P(...cBot)} ${P(...gP[5])}`, "#b9cee6", 2.2 * scale, 0.44 * rimA)
    + stroke(`M${P(...oTL)}L${P(...gP[0])}M${P(...oTR)}L${P(...iTR)}M${P(...oBR)}L${P(...iBR)}M${P(...oBL)}L${P(...gP[7])}`, "#202a3f", 1.5 * scale, 0.68)
    + stroke(bevOuterD, "#869ab8", 1.3 * scale, 0.24 * rimA);
  s += clipTo(bevOuterD, bevFaces) + stroke(bevOuterD, INK, 2.6 * scale, 0.96);

  const gx0 = gP[8][0], gx1 = gP[3][0] + 1.5 * scale;
  const gy0 = Math.min(gP[1][1], gP[2][1]) - 3 * scale, gy1 = Math.max(gP[5][1], gP[6][1]) + 3 * scale;
  const gw = gx1 - gx0, gh = gy1 - gy0, gcx = (gx0 + gx1) * 0.5, gcy = (gy0 + gy1) * 0.5;

  // CRT interior: dark tube base + reflection or wet-rice snow patterns
  let crtInner = "";
  const dgId = uid("cdg");
  crtInner += `<radialGradient id="${dgId}" gradientUnits="userSpaceOnUse" cx="${r1(gcx)}" cy="${r1(gcy)}" r="${r1(Math.max(gw, gh) * 0.64)}">`
    + `<stop offset="0" stop-color="${CRT_MID}"/><stop offset="0.68" stop-color="${CRT_DARK}"/><stop offset="1" stop-color="${E.black}"/></radialGradient>`
    + `<path d="${glassD}" fill="url(#${dgId})"/>`;
  if (reflection) crtInner += reflection;
  else if (snow < 0.5) crtInner += fill(ovalD(gcx - gw * 0.12, gcy + gh * 0.15, gw * 0.24, gh * 0.28), mix("#5c3012", CRT_MID, 0.72), 0.35);

  // 1. Wet-rice snow: ground #6f9fdc, 3 ready <pattern> tiles shifted & turned by frame number (<25 KB)
  if (snow > 0.01) {
    const tick = freeze ? 7 : Math.floor(t * 30 + 0.0005);
    const pIds = [uid("sn1"), uid("sn2"), uid("sn3")];
    const tileSpecs = [
      { id: pIds[0], sz: 64, seed: 811, nLit: 248, nGap: 16, k: 13.19 },
      { id: pIds[1], sz: 73, seed: 853, nLit: 298, nGap: 19, k: 29.43 },
      { id: pIds[2], sz: 83, seed: 887, nLit: 350, nGap: 22, k: 47.71 },
    ];
    let defs = "<defs>";
    for (let i = 0; i < 3; i++) {
      const ts = tileSpecs[i];
      const tx = gx0 + hash(tick * ts.k + i * 19.3) * ts.sz * scale;
      const ty = gy0 + hash(tick * (ts.k + 7.1) + i * 31.7) * ts.sz * scale;
      const ang = hash(tick * (ts.k + 11.3) + i * 53.9) * 360;
      defs += snowTileSvg(ts.id, ts.sz, ts.seed, ts.nLit, ts.nGap, tx, ty, ang, scale);
    }
    defs += "</defs>";
    const snOp = clamp(snow * flick, 0, 1);
    const sgId = uid("csg");
    crtInner += defs
      + `<radialGradient id="${sgId}" gradientUnits="userSpaceOnUse" cx="${r1(gcx)}" cy="${r1(gcy)}" r="${r1(Math.max(gw, gh) * 0.58)}">`
      + `<stop offset="0" stop-color="#7aa9e2" stop-opacity="${r1(snOp)}"/><stop offset="0.76" stop-color="${SN_GND}" stop-opacity="${r1(snOp * 0.97)}"/><stop offset="1" stop-color="${SN_GAP}" stop-opacity="${r1(snOp * 0.98)}"/></radialGradient>`
      + `<path d="${glassD}" fill="url(#${sgId})"/>`
      + `<path d="${glassD}" fill="url(#${pIds[0]})"${opA(snOp)}/>`
      + `<path d="${glassD}" fill="url(#${pIds[1]})"${opA(snOp)}/>`
      + `<path d="${glassD}" fill="url(#${pIds[2]})"${opA(snOp)}/>`;
  }

  // White phosphor dot when TV shuts off
  const dotA = clamp(dot);
  if (dotA > 0.01) {
    const dr = (5.5 + 3.5 * dotA) * scale, dg = uid("dot");
    crtInner += `<radialGradient id="${dg}" gradientUnits="userSpaceOnUse" cx="${r1(gcx)}" cy="${r1(gcy)}" r="${r1(dr * 4.8)}">`
      + `<stop offset="0" stop-color="${E.glint}" stop-opacity="${r1(0.95 * dotA)}"/><stop offset="0.32" stop-color="${E.tv}" stop-opacity="${r1(0.48 * dotA)}"/><stop offset="1" stop-color="${E.tvBlue}" stop-opacity="0"/></radialGradient>`
      + fill(ovalD(gcx, gcy, dr * 4.8, dr * 4.8), `url(#${dg})`)
      + fill(ovalD(gcx, gcy, dr, dr * 0.92), E.glint, dotA);
  }

  // Dark inner glass rim (no upright light line left of the case!)
  const glassSheen = stroke(glassD, "#182644", 4.4 * scale, 0.48)
    + stroke(glassD, INK, 3.8 * scale, 0.96);

  s += clipTo(glassD, crtInner + glassSheen)
    + stroke(glassD, "#0d1220", 3.4 * scale, 0.96);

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
