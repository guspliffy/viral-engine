// The Green Ribbon: LIVING ROOM WING CHAIR (Jobs C & C2 of TASK-ROOM-2.md).
// Target: design/ref/s3-room.jpg (cut 190,310,560,640) & design/ref/k1-first-v2.jpg (close view).
// Palette: warm umber velvet #4a2614..#6e3b1b, quiet gold sprigs #94602a (#b07a38 on TV-lit wing), parchment openwork lace, red-maroon pillow/throw (ZERO green!).
// Pure & deterministic: no Math.random, no clock, no bitmaps.
import * as GR from "./legend-gr-look.mjs";

const { E, INK, mix, lerp, clamp, hash, r1, swell } = GR;
const r0 = (v) => Math.round(v);
const r2 = (v) => Math.round(v * 100) / 100;

// Chair-specific warm umber, quiet gold, parchment-cream, oxblood-red & dark espresso walnut palette (ZERO green)
export const C = {
  velvet:   "#5b2c14",
  velvetL:  "#6e3b1b",
  velvetM:  "#613217",
  velvetS:  "#4a2614",
  velvetD:  "#220e07",
  gold:     "#94602a",
  goldL:    "#b07a38",
  goldD:    "#73481e",
  cream:    "#cba988",
  creamL:   "#e5cba9",
  creamS:   "#8f6d54",
  creamD:   "#533728",
  red:      "#681a21",
  redD:     "#400c11",
  walnut:   "#2e140d",
  walnutL:  "#59301e",
  walnutD:  "#160906",
  tvRim:    "#bfd6f6",
  tvSheen:  "#8ba6d4",
};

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

function clipTo(d, inner) {
  if (!d || !inner) return "";
  const id = GR.uid("chc");
  return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`;
}

const ovalD = (cx, cy, rx, ry = rx) =>
  `M${P(cx - rx, cy)}C${P(cx - rx, cy - ry * 0.56)} ${P(cx - rx * 0.56, cy - ry)} ${P(cx, cy - ry)}C${P(cx + rx * 0.56, cy - ry)} ${P(cx + rx, cy - ry * 0.56)} ${P(cx + rx, cy)}C${P(cx + rx, cy + ry * 0.56)} ${P(cx + rx * 0.56, cy + ry)} ${P(cx, cy + ry)}C${P(cx - rx * 0.56, cy + ry)} ${P(cx - rx, cy + ry * 0.56)} ${P(cx - rx, cy)}Z`;

function lens(ax, ay, bx, by, w, bend = 0) {
  const dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
  const mx = (ax + bx) * 0.5, my = (ay + by) * 0.5;
  return `M${P(ax, ay)}Q${P(mx + nx * (bend + w), my + ny * (bend + w))} ${P(bx, by)}Q${P(mx + nx * (bend - w), my + ny * (bend - w))} ${P(ax, ay)}Z`;
}

// Smooth directional gradient sheen (replaces hard rectangles — fades seamlessly to 0!)
function linGrad(x1, y1, x2, y2, stops) {
  const id = GR.uid("cg");
  const st = stops.map(([o, col, a]) => `<stop offset="${o}" stop-color="${col}" stop-opacity="${r1(a)}"/>`).join("");
  return { id, def: `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${r1(x1)}" y1="${r1(y1)}" x2="${r1(x2)}" y2="${r1(y2)}">${st}</linearGradient>` };
}

function radGrad(cx, cy, r, stops) {
  const id = GR.uid("cr");
  const st = stops.map(([o, col, a]) => `<stop offset="${o}" stop-color="${col}" stop-opacity="${r1(a)}"/>`).join("");
  return { id, def: `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${r1(cx)}" cy="${r1(cy)}" r="${r1(r)}">${st}</radialGradient>` };
}

// Soft icy-blue TV rim nestled INSIDE the dark ink outline (never a detached white wire!)
function tvEdgeRim(pts, w = 3.2, tvGlow = 1, a = 0.86) {
  if (tvGlow <= 0.02) return "";
  const col = mix(C.tvRim, rimCol(), 0.45);
  return swell(pts, w, col, a * tvGlow) + swell(pts, w * 0.42, "#e8f2ff", 0.55 * a * tvGlow);
}

// Raised upholstery piped welt seam
function pipedSeam(pts, w = 3.0, col = C.velvetL, hi = C.goldL, a = 0.82) {
  const d = absCurve(pts, false);
  return stroke(d, INK, w * 1.6, 0.90) + stroke(d, col, w * 0.88, a) + stroke(d, hi, w * 0.30, a * 0.50);
}

// Bilinear surface mapper over a 4-corner quad [tl, tr, br, bl] with smooth 3D curvature bow
function quadMap(q, bowX = 0, bowY = 0) {
  const [tl, tr, br, bl] = q;
  return (u, v) => {
    const tx = lerp(tl[0], tr[0], u), ty = lerp(tl[1], tr[1], u);
    const bx = lerp(bl[0], br[0], u), by = lerp(bl[1], br[1], u);
    const arch = Math.sin(clamp(u, 0, 1) * Math.PI) * Math.sin(clamp(v, 0, 1) * Math.PI);
    return [lerp(tx, bx, v) + bowX * arch, lerp(ty, by, v) + bowY * arch];
  };
}

function inked(d, col, w = 3.6, inner = "", sh = [-1.2, 1.2]) {
  if (!d) return "";
  const shInk = `<path d="${d}" fill="${INK}" stroke="${INK}" stroke-width="${r1(w)}" stroke-linejoin="round" transform="translate(${r1(sh[0])} ${r1(sh[1])})"/>`;
  if (!inner) return shInk + `<path d="${d}" fill="${col}" stroke="${INK}" stroke-width="${r1(w * 0.84)}" stroke-linejoin="round"/>`;
  return shInk + `<path d="${d}" fill="${col}"/>` + clipTo(d, inner) + `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${r1(w * 0.86)}" stroke-linejoin="round"/>`;
}

// Organic curved baroque leaf petal mapped in surface (u,v) space so it bends & foreshortens naturally
function mapPetal(map, u0, v0, u1, v1, bul, sgn) {
  const a = map(u0, v0), b = map(u1, v1);
  const du = u1 - u0, dv = v1 - v0;
  const nu = -dv * bul, nv = du * bul;
  const c1 = map(lerp(u0, u1, 0.34) + nu * (1.2 + sgn * 0.35), lerp(v0, v1, 0.34) + nv * (1.2 + sgn * 0.35));
  const c2 = map(lerp(u0, u1, 0.72) + nu * (0.85 + sgn * 0.2), lerp(v0, v1, 0.72) + nv * (0.85 + sgn * 0.2));
  const d1 = map(lerp(u0, u1, 0.70) - nu * (0.75 - sgn * 0.2), lerp(v0, v1, 0.70) - nv * (0.75 - sgn * 0.2));
  const d2 = map(lerp(u0, u1, 0.32) - nu * (0.90 - sgn * 0.3), lerp(v0, v1, 0.32) - nv * (0.90 - sgn * 0.3));
  return `M${P(a[0], a[1])}C${P(c1[0], c1[1])} ${P(c2[0], c2[1])} ${P(b[0], b[1])}C${P(d1[0], d1[1])} ${P(d2[0], d2[1])} ${P(a[0], a[1])}Z`;
}

// Slender gracefully bowed pointed leaf (~14 x 4 px) with smooth willow arch & crisp tip — no outline
function sprigLeaf(x0, y0, x1, y1, w = 4.2, arch = 3.2) {
  const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1;
  const nx = -dy / L, ny = dx / L, hw = w * 0.5;
  const c1x = lerp(x0, x1, 0.34) + nx * (arch + hw * 1.35), c1y = lerp(y0, y1, 0.34) + ny * (arch + hw * 1.35);
  const c2x = lerp(x0, x1, 0.70) + nx * (arch * 0.80 + hw * 0.70), c2y = lerp(y0, y1, 0.70) + ny * (arch * 0.80 + hw * 0.70);
  const d1x = lerp(x0, x1, 0.68) + nx * (arch * 0.62 - hw * 0.52), d1y = lerp(y0, y1, 0.68) + ny * (arch * 0.62 - hw * 0.52);
  const d2x = lerp(x0, x1, 0.32) + nx * (arch * 0.90 - hw * 1.08), d2y = lerp(y0, y1, 0.32) + ny * (arch * 0.90 - hw * 1.08);
  return `M${P(x0, y0)}C${P(c1x, c1y)} ${P(c2x, c2y)} ${P(x1, y1)}C${P(d1x, d1y)} ${P(d2x, d2y)} ${P(x0, y0)}Z`;
}

// Single reusable botanical sprig <symbol> (30 wide x 75 high inside 38x82 box):
// one thin S-bending stem, 8 gracefully curving narrow pointed leaves (~14x4 px), one bud on top, zero outline.
function buildSprigSymbol() {
  const id = GR.uid("sp");
  // Slender S-bending stem with delicate basal leaf-curls
  const stem = "M17.0,79C21.2,63 15.2,43 18.4,17.5L19.9,17.5C17.2,43 23.2,63 19.6,79Z"
    + "M18.6,66.5C13.4,68.2 9.4,72.4 8.4,76.8C10.8,75.0 14.4,70.8 18.6,68.8Z"
    + "M19.8,64.5C25.0,66.2 29.0,70.4 30.0,74.8C27.6,73.0 24.0,68.8 19.8,66.8Z";
  // Pointed bud on top (~14 x 4.8 px)
  const bud = sprigLeaf(19.1, 18.4, 20.6, 3.8, 4.8, -1.2);
  // 8 curving narrow pointed leaves (~14-16 x 4.4 px) in 4 graceful upward-sweeping pairs
  const leaves =
    sprigLeaf(18.2, 26.2, 6.8, 11.8, 4.4, 3.4)
    + sprigLeaf(19.4, 23.6, 31.0, 10.2, 4.4, -3.4)
    + sprigLeaf(17.2, 39.8, 2.8, 26.2, 4.8, 4.0)
    + sprigLeaf(18.8, 37.0, 34.4, 24.2, 4.8, -4.0)
    + sprigLeaf(18.6, 53.8, 2.8, 42.2, 4.8, 4.2)
    + sprigLeaf(19.8, 51.0, 35.0, 39.8, 4.7, -4.2)
    + sprigLeaf(18.8, 67.0, 4.4, 57.2, 4.3, 3.4)
    + sprigLeaf(19.8, 64.6, 33.8, 55.2, 4.3, -3.4);
  return {
    id,
    def: `<symbol id="${id}" viewBox="0 0 38 82" width="38" height="82" overflow="visible"><path d="${stem}${bud}${leaves}"/></symbol>`,
  };
}

// Quiet woven velvet sprig pattern using <use> transforms & short form-following velvet strokes (NO outline, NO horizontal stripes)
export function velvetDamask(clipD, boxOrQuad, {
  sprigId = "", sprigW = 30, sprigH = 75, pitchX = 62, pitchY = 54,
  scale = 1, seed = 301, litSide = "right", useLight = false,
  darkAmt = 0.34, bowX = 0, bowY = 0, strokeDir = "v",
  patCol = C.gold, hiCol = C.goldL, baseOp = 0.78, hiOp = 0.88,
  napDens = 1,
} = {}) {
  const isQuad = Array.isArray(boxOrQuad[0]);
  const map = isQuad ? quadMap(boxOrQuad, bowX, bowY) : (u, v) => [lerp(boxOrQuad[0], boxOrQuad[2], u), lerp(boxOrQuad[1], boxOrQuad[3], v)];
  const box = isQuad
    ? [Math.min(...boxOrQuad.map((p) => p[0])), Math.min(...boxOrQuad.map((p) => p[1])), Math.max(...boxOrQuad.map((p) => p[0])), Math.max(...boxOrQuad.map((p) => p[1]))]
    : boxOrQuad;

  let localSym = "";
  let symId = sprigId;
  if (!symId) {
    const sym = buildSprigSymbol();
    symId = sym.id;
    localSym = sym.def;
  }

  const mL = map(0, 0.5), mR = map(1, 0.5), mT = map(0.5, 0), mB = map(0.5, 1);
  const surfW = Math.max(24, Math.hypot(mR[0] - mL[0], mR[1] - mL[1]));
  const surfH = Math.max(24, Math.hypot(mB[0] - mT[0], mB[1] - mT[1]));
  const pxStep = Math.max(18, pitchX * (sprigId ? 1 : scale));
  const pyStep = Math.max(18, pitchY * (sprigId ? 1 : scale));
  const nCols = Math.max(1, surfW / pxStep);
  const nRows = Math.max(1, surfH / pyStep);
  const du = 1 / nCols, dv = 1 / nRows;
  const sxBase = (sprigW * (sprigId ? 1 : scale)) / 30;
  const syBase = (sprigH * (sprigId ? 1 : scale)) / 75;

  let baseUses = "", litUses = "";
  const rMax = Math.ceil(nRows) + 1, cMax = Math.ceil(nCols) + 1;
  for (let r = -1; r <= rMax; r++) {
    for (let c = -1; c <= cMax; c++) {
      const uc = (c + (r & 1) * 0.5 + 0.34 + (hash(seed + r * 17 + c * 7) - 0.5) * 0.09) * du;
      const vc = (r + 0.42 + (hash(seed + r * 23 + c * 11) - 0.5) * 0.08) * dv;
      if (uc < -0.35 || uc > 1.35 || vc < -0.35 || vc > 1.35) continue;
      const p = map(uc, vc);
      const u0 = map(uc - 0.02, vc), u1 = map(uc + 0.02, vc);
      const v0 = map(uc, vc - 0.02), v1 = map(uc, vc + 0.02);
      const ux = (u1[0] - u0[0]) / (0.04 * surfW), uy = (u1[1] - u0[1]) / (0.04 * surfW);
      const vx = (v1[0] - v0[0]) / (0.04 * surfH), vy = (v1[1] - v0[1]) / (0.04 * surfH);
      const flip = ((r + c) & 1) ? -1 : 1;
      const sVar = 0.94 + 0.12 * hash(seed + r * 31 + c * 13);
      const ang = (hash(seed + r * 41 + c * 19) - 0.5) * 0.18;
      const cs = Math.cos(ang), sn = Math.sin(ang);
      const rx1 = ux * cs + vx * sn, ry1 = uy * cs + vy * sn;
      const rx2 = -ux * sn + vx * cs, ry2 = -uy * sn + vy * cs;
      const a = rx1 * flip * sxBase * sVar, b = ry1 * flip * sxBase * sVar;
      const cc = rx2 * syBase * sVar, dd = ry2 * syBase * sVar;
      const e = p[0] - (a * 19 + cc * 41), f = p[1] - (b * 19 + dd * 41);
      const uTag = `<use href="#${symId}" transform="matrix(${r2(a)} ${r2(b)} ${r2(cc)} ${r2(dd)} ${r0(e)} ${r0(f)})"/>`;
      const isLit = useLight && ((litSide === "right" && uc > 0.30) || (litSide === "top" && vc < 0.58) || litSide === "all");
      if (isLit) litUses += uTag;
      else baseUses += uTag;
    }
  }

  // Subtle short velvet nap strokes following the surface form (no horizontal stripes, no harsh dashes)
  let napD = "", napL = "";
  const strokeCount = clamp(Math.round(((surfW * surfH) / (170 * scale * scale)) * napDens), 34, 230);
  const lenU = strokeDir === "u" ? clamp((8.5 * scale) / surfW, 0.02, 0.12) : 0;
  const lenV = strokeDir === "v" ? clamp((8.5 * scale) / surfH, 0.02, 0.12) : 0;
  for (let i = 0; i < strokeCount; i++) {
    const u = 0.02 + 0.96 * hash(seed + i * 13.7 + 1.1);
    const v = 0.02 + 0.96 * hash(seed + i * 29.3 + 4.7);
    const jit = 0.60 + 0.72 * hash(seed + i * 7.9);
    const duS = lenU * jit + (strokeDir === "v" ? (hash(seed + i * 5.3) - 0.5) * 0.018 : 0);
    const dvS = lenV * jit + (strokeDir === "u" ? (hash(seed + i * 5.3) - 0.5) * 0.018 : 0);
    const a = map(u - duS * 0.5, v - dvS * 0.5), b = map(u + duS * 0.5, v + dvS * 0.5);
    const seg = `M${r0(a[0])},${r0(a[1])}L${r0(b[0])},${r0(b[1])}`;
    if ((i % 3) === 0) napL += seg;
    else napD += seg;
  }

  const gx1 = litSide === "right" ? box[2] : box[0], gx2 = litSide === "right" ? box[0] : box[2];
  const sink = linGrad(gx1, box[1], gx2, box[3], [
    [0, C.velvetL, useLight ? 0.18 : 0.12],
    [0.52, C.velvetS, 0.14],
    [1, C.velvetD, darkAmt],
  ]);
  return clipTo(clipD,
    `<defs>${localSym}${sink.def}</defs>`
    + stroke(napD, C.velvetD, 0.92 * scale, 0.28)
    + stroke(napL, "#7d4922", 0.85 * scale, 0.24)
    + (baseUses ? `<g fill="${patCol}"${opA(baseOp)}>${baseUses}</g>` : "")
    + (litUses ? `<g fill="${hiCol}"${opA(hiOp)}>${litUses}</g>` : "")
    + `<path d="${clipD}" fill="url(#${sink.id})"/>`);
}

// Delicate warm-parchment openwork crocheted lace doily with radial floral mandala, fine crochet web & scalloped V-point
export function laceDoily(cx, yTop, w, h, { scale = 1, tvGlow = 1, archTop = false, seed = 201 } = {}) {
  const pts = [], scPts = [];
  if (archTop) {
    for (let i = 0; i <= 10; i++) { const u = i / 10; pts.push([cx - w * 0.48 + w * 0.98 * u, yTop + Math.sin(u * Math.PI) * (-4 * scale) + u * u * 26 * scale]); }
  } else pts.push([cx - w * 0.5, yTop], [cx + w * 0.5, yTop]);
  const scallops = 11;
  for (let i = scallops * 2; i >= 0; i--) {
    const u = i / (scallops * 2), t = (u - 0.5) * 2, isPeak = (i & 1) === 1, lobe = isPeak ? 1.03 : 0.96;
    const px = cx + t * w * 0.48 * lobe + (1 - Math.abs(t)) * 12 * scale;
    const py = yTop + 12 * scale + Math.pow(Math.max(0, 1 - t * t), 0.72) * h * 0.98 * lobe + (u * 14 * scale);
    pts.push([px, py]); if (isPeak) scPts.push([px, py]);
  }
  const bodyD = absCurve(pts);
  let holes = "", web = "", picots = "";
  const mx = cx + w * 0.08, my = yTop + h * 0.40, mRad = 30 * scale;
  // Central floral medallion + flanking half-rosettes + crisp crochet chain web lines
  for (const [rx, ry, rr, np] of [[mx, my, mRad, 8], [cx - w * 0.24, yTop + h * 0.26, 17 * scale, 6], [cx + w * 0.34, yTop + h * 0.42, 16 * scale, 6], [cx + w * 0.08, yTop + h * 0.78, 15 * scale, 6]]) {
    holes += ovalD(rx, ry, rr * 0.16, rr * 0.14);
    for (let k = 0; k < np; k++) {
      const a = (k / np) * Math.PI * 2 + 0.15;
      const p0 = [rx + Math.cos(a) * rr * 0.24, ry + Math.sin(a) * rr * 0.22], p1 = [rx + Math.cos(a) * rr * 0.86, ry + Math.sin(a) * rr * 0.78];
      holes += lens(p0[0], p0[1], p1[0], p1[1], rr * 0.17);
      const ox = rx + Math.cos(a + Math.PI / np) * rr * 1.12, oy = ry + Math.sin(a + Math.PI / np) * rr * 1.00;
      holes += ovalD(ox, oy, rr * 0.14, rr * 0.12);
      web += `M${P(rx, ry)}L${P(ox, oy)}M${P(p1[0], p1[1])}L${P(ox, oy)}`;
    }
  }
  // Tight crochet mesh net with interconnecting web threads (NOT isolated polka dots!)
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 12; c++) {
      const hx = cx - w * 0.44 + (c + (r & 1) * 0.5) * (w * 0.079), hy = yTop + 10 * scale + r * (h * 0.112);
      if (Math.hypot(hx - mx, hy - my) < mRad * 1.15) continue;
      if (Math.abs(hx - (cx + 8 * scale)) > w * 0.46 * (1 - (hy - yTop) / (h * 1.24))) continue;
      holes += ovalD(hx, hy, 2.8 * scale, 2.4 * scale);
      web += `M${P(hx - 5 * scale, hy)}L${P(hx + 5 * scale, hy)}M${P(hx, hy - 4 * scale)}L${P(hx, hy + 4 * scale)}`;
    }
  }
  for (const [sx, sy] of scPts) {
    const ix = lerp(sx, mx, 0.15), iy = lerp(sy, my, 0.15);
    holes += ovalD(ix, iy, 4.0 * scale, 3.4 * scale);
    picots += ovalD(sx, sy + 1.2 * scale, 2.2 * scale, 1.9 * scale);
    web += `M${P(sx, sy)}L${P(ix, iy)}`;
  }
  const laceD = `${bodyD}${holes}`;
  const grad = linGrad(cx - w * 0.45, yTop, cx + w * 0.48, yTop + h * 0.7, [
    [0, C.creamS, 1], [0.55, C.cream, 1], [0.88, C.creamL, 1], [1, mix(C.creamL, C.tvRim, 0.25 * tvGlow), 1],
  ]);
  return `<defs>${grad.def}</defs>`
    + `<path d="${laceD}" fill="${INK}" fill-rule="evenodd" transform="translate(${r1(-1.4 * scale)} ${r1(2.2 * scale)})" opacity="0.82"/>`
    + `<path d="${laceD}" fill="url(#${grad.id})" fill-rule="evenodd"/>`
    + clipTo(bodyD, stroke(web, C.creamD, 1.3 * scale, 0.78) + stroke(holes, INK, 1.65 * scale, 0.92))
    + fill(picots, C.creamL, 0.94) + stroke(picots, INK, 1.25 * scale, 0.88) + stroke(bodyD, INK, 2.2 * scale, 0.94);
}

// Plump square linen pillow nestled in C3-E4 with ornate scrolling border, finely veined pointed leaves & icy-blue edge glow
function drawPillow(pt, scale, tvGlow) {
  const quad = [pt(406, 520), pt(526, 514), pt(588, 632), pt(458, 634)];
  const map = quadMap(quad, 4 * scale, -4 * scale);
  const rimPts = [map(0, 0), map(0.5, -0.02), map(1, 0), map(1.03, 0.5), map(1, 1), map(0.5, 1.03), map(0, 1), map(-0.02, 0.5)];
  const pilD = absCurve(rimPts);
  let weave = "", borderScrolls = "", leaves = "", veins = "";
  for (let i = 1; i < 20; i++) { const u = i / 20, a = map(0.03, u), b = map(0.97, u), c = map(u, 0.03), d = map(u, 0.97); weave += `M${P(a[0], a[1])}L${P(b[0], b[1])}M${P(c[0], c[1])}L${P(d[0], d[1])}`; }
  const bOut = absCurve([map(0.08, 0.08), map(0.5, 0.07), map(0.92, 0.08), map(0.93, 0.5), map(0.92, 0.92), map(0.5, 0.93), map(0.08, 0.92), map(0.07, 0.5)]);
  const bIn = absCurve([map(0.14, 0.14), map(0.5, 0.13), map(0.86, 0.14), map(0.87, 0.5), map(0.86, 0.86), map(0.5, 0.87), map(0.14, 0.86), map(0.13, 0.5)]);
  for (let i = 0; i < 7; i++) {
    const u0 = 0.10 + (i / 7) * 0.78, u1 = u0 + 0.095;
    borderScrolls += mapPetal(map, u0, 0.11, u1, 0.11, 0.22, 1) + mapPetal(map, u0, 0.89, u1, 0.89, 0.22, -1)
      + mapPetal(map, 0.10, u0, 0.10, u1, 0.22, -1) + mapPetal(map, 0.90, u0, 0.90, u1, 0.22, 1);
  }
  const stems = absCurve([map(0.54, 0.87), map(0.49, 0.62), map(0.47, 0.38), map(0.43, 0.18)], false)
    + absCurve([map(0.50, 0.66), map(0.32, 0.56), map(0.18, 0.40)], false)
    + absCurve([map(0.49, 0.56), map(0.68, 0.46), map(0.82, 0.30)], false)
    + absCurve([map(0.51, 0.76), map(0.28, 0.76), map(0.18, 0.68)], false)
    + absCurve([map(0.52, 0.74), map(0.74, 0.72), map(0.84, 0.62)], false);
  for (const [u0, v0, u1, v1, b, s] of [
    [0.52, 0.80, 0.28, 0.79, 0.20, 1], [0.52, 0.78, 0.74, 0.75, 0.20, -1],
    [0.50, 0.65, 0.22, 0.65, 0.22, 1], [0.50, 0.62, 0.76, 0.58, 0.22, -1],
    [0.48, 0.49, 0.19, 0.46, 0.22, 1], [0.48, 0.46, 0.78, 0.40, 0.22, -1],
    [0.46, 0.34, 0.22, 0.28, 0.21, 1], [0.46, 0.32, 0.74, 0.24, 0.21, -1],
    [0.44, 0.22, 0.31, 0.15, 0.19, 1], [0.44, 0.21, 0.62, 0.15, 0.19, -1],
    [0.43, 0.18, 0.42, 0.10, 0.22, 0], [0.32, 0.56, 0.17, 0.57, 0.18, 1], [0.68, 0.46, 0.83, 0.46, 0.18, -1],
  ]) {
    leaves += mapPetal(map, u0, v0, u1, v1, b, s);
    const a = map(u0, v0), bb = map(u1, v1); veins += `M${P(a[0], a[1])}L${P(bb[0], bb[1])}`;
  }
  for (const [bu, bv] of [[0.34, 0.60], [0.64, 0.52], [0.32, 0.38], [0.64, 0.34], [0.22, 0.70], [0.76, 0.64]]) { const p = map(bu, bv); leaves += ovalD(p[0], p[1], 2.8 * scale, 2.5 * scale); }
  const pShd = linGrad(...map(0, 1), ...map(0.75, 0.35), [[0, C.creamD, 0.60], [0.55, C.creamS, 0.22], [1, C.cream, 0]]);
  const pTv = linGrad(...map(1.04, 0.48), ...map(0.68, 0.56), [[0, C.tvRim, 0.58 * tvGlow], [0.5, C.tvSheen, 0.20 * tvGlow], [1, C.tvSheen, 0]]);
  return inked(pilD, C.cream, 3.4 * scale,
    `<defs>${pShd.def}${pTv.def}</defs>` + stroke(weave, C.creamS, 0.9 * scale, 0.38) + `<path d="${pilD}" fill="url(#${pShd.id})"/>`
    + stroke(bOut, C.red, 3.0 * scale, 0.94) + stroke(bIn, C.redD, 1.5 * scale, 0.82) + fill(borderScrolls, C.red, 0.90) + stroke(borderScrolls, C.redD, 0.95 * scale, 0.72)
    + stroke(stems, C.redD, 2.6 * scale, 0.96) + fill(leaves, C.red, 0.94) + stroke(leaves, INK, 1.05 * scale, 0.72) + stroke(veins, C.redD, 0.95 * scale, 0.75)
    + `<path d="${pilD}" fill="url(#${pTv.id})"/>`)
    + pipedSeam(rimPts, 2.6 * scale, C.red, C.creamL, 0.86)
    + tvEdgeRim([pt(526, 514), pt(562, 570), pt(588, 632)], 3.0 * scale, tvGlow, 0.84);
}

// Crisp 8-pointed knitted burgundy Nordic star mapped into curved drapery fold (u,v)
function folkStar(map, uc, vc, ru, rv, scale) {
  let d = ""; const c = map(uc, vc);
  for (let k = 0; k < 8; k++) {
    const an = (k / 8) * Math.PI * 2, r = (k & 1) === 1 ? 0.84 : 1.05;
    const tip = map(uc + Math.cos(an) * ru * r, vc + Math.sin(an) * rv * r);
    const l = map(uc + Math.cos(an - 0.26) * ru * 0.46 * r, vc + Math.sin(an - 0.26) * rv * 0.46 * r);
    const rr = map(uc + Math.cos(an + 0.26) * ru * 0.46 * r, vc + Math.sin(an + 0.26) * rv * 0.46 * r);
    d += `M${P(c[0], c[1])}L${P(l[0], l[1])}L${P(tip[0], tip[1])}L${P(rr[0], rr[1])}Z`;
  }
  return fill(d, C.red, 0.96) + stroke(d, INK, 1.15 * scale, 0.78) + fill(ovalD(c[0], c[1], 2.5 * scale, 2.4 * scale), C.creamL, 0.92);
}

// Chunky irregular twisted/braided fringe tassels along a sloped curved hem
function drawTasselRow(map, count, lenBase, seed, scale, darkLeft = false) {
  let out = "";
  for (let i = 0; i < count; i++) {
    const u = (i + 0.25 + 0.5 * hash(seed + i * 2.3)) / count;
    const p0 = map(clamp(u, 0.02, 0.98), 0.97);
    const len = (lenBase + 26 * hash(seed + i * 5.7)) * (1.06 - 0.14 * u) * scale;
    const bend = (-5 + 10 * hash(seed + i * 3.9)) * scale, w = (3.4 + 1.3 * hash(seed + i * 7.1)) * scale;
    const p1 = [p0[0] + bend * 0.7, p0[1] + len], body = lens(p0[0], p0[1], p1[0], p1[1], w, bend * 0.45);
    const col = darkLeft && u < 0.45 ? C.creamD : (i % 3 === 0 ? C.creamS : C.cream);
    out += fill(body, INK, 0.92) + fill(lens(p0[0], p0[1], p1[0], p1[1], w * 0.68, bend * 0.45), col, 0.96)
      + stroke(`M${P(p0[0], p0[1])}Q${P(p0[0] + bend * 0.5, p0[1] + len * 0.5)} ${P(p1[0], p1[1])}`, C.creamD, 1.1 * scale, 0.65)
      + fill(ovalD(p0[0], p0[1] + 2.5 * scale, w * 0.95, 3.2 * scale), mix(col, C.creamL, 0.30), 0.96)
      + stroke(ovalD(p0[0], p0[1] + 2.5 * scale, w * 0.95, 3.2 * scale), INK, 1.2 * scale, 0.82);
  }
  return out;
}

// Softly pleated oatmeal-knit folk throw blanket with crisp 8-pointed Nordic stars, rich knit texture & chunky sloped tassels
function drawThrowBlanket(pt, scale, tvGlow) {
  const rearQ = [pt(340, 588), pt(406, 574), pt(382, 782), pt(308, 766)];
  const rMap = quadMap(rearQ, -12 * scale, -4 * scale);
  const rearD = absCurve([rMap(0, 0.04), rMap(0.45, -0.02), rMap(1, 0), rMap(1.02, 0.50), rMap(0.98, 0.98), rMap(0.62, 1.03), rMap(0.30, 0.96), rMap(0.0, 1.02), rMap(-0.04, 0.52)]);
  let rKnit = "", rDots = "";
  for (let j = 1; j < 36; j++) {
    const v = j / 36, a = rMap(0.02, v), b = rMap(0.98, v); rKnit += `M${P(a[0], a[1])}L${P(b[0], b[1])}`;
    for (let k = 1; k < 8; k++) { const p = rMap((k + (j & 1) * 0.4) / 8.5, v); rDots += `M${P(p[0] - 1.6 * scale, p[1])}L${P(p[0] + 1.6 * scale, p[1])}`; }
  }
  const rFold = linGrad(...rMap(0.05, 0.4), ...rMap(0.95, 0.5), [[0, C.creamD, 0.62], [0.45, C.creamS, 0.14], [0.76, C.creamD, 0.52], [1, C.creamS, 0.12]]);
  const rearSvg = drawTasselRow(rMap, 15, 72, 401, scale, true)
    + inked(rearD, C.creamS, 3.2 * scale,
      `<defs>${rFold.def}</defs>` + stroke(rKnit, C.creamD, 1.15 * scale, 0.54) + stroke(rDots, INK, 1.3 * scale, 0.36)
      + folkStar(rMap, 0.48, 0.22, 0.34, 0.13, scale) + folkStar(rMap, 0.50, 0.56, 0.36, 0.14, scale) + folkStar(rMap, 0.44, 0.84, 0.30, 0.11, scale)
      + `<path d="${rearD}" fill="url(#${rFold.id})"/>` + stroke(absCurve([rMap(0.66, 0.04), rMap(0.58, 0.52), rMap(0.64, 0.98)], false), INK, 2.5 * scale, 0.66));

  const frontQ = [pt(368, 574), pt(488, 594), pt(446, 756), pt(356, 742)];
  const fMap = quadMap(frontQ, 10 * scale, -8 * scale);
  const frontD = absCurve([fMap(0, 0.02), fMap(0.48, -0.04), fMap(1, 0), fMap(0.86, 0.24), fMap(0.94, 0.60), fMap(0.98, 0.98), fMap(0.68, 0.94), fMap(0.34, 1.02), fMap(0, 0.96), fMap(-0.04, 0.48)]);
  let fKnit = "", fPurl = "", fMotifs = "";
  for (let j = 1; j < 38; j++) {
    const v = j / 38, a = fMap(0.02, v), b = fMap(0.98, v); fKnit += `M${P(a[0], a[1])}L${P(b[0], b[1])}`;
    for (let k = 1; k < 11; k++) { const p = fMap((k + (j & 1) * 0.5) / 11.5, v); fPurl += `M${P(p[0] - 1.6 * scale, p[1])}L${P(p[0] + 1.6 * scale, p[1])}`; }
  }
  for (const [du, dv] of [[0.20, 0.14], [0.76, 0.14], [0.22, 0.46], [0.78, 0.44], [0.20, 0.78], [0.78, 0.76], [0.46, 0.88], [0.64, 0.90], [0.30, 0.88], [0.84, 0.62], [0.16, 0.62]]) {
    const p = fMap(du, dv); fMotifs += `M${P(p[0], p[1] - 4.4 * scale)}L${P(p[0] + 3.8 * scale, p[1])}L${P(p[0], p[1] + 4.4 * scale)}L${P(p[0] - 3.8 * scale, p[1])}Z`;
  }
  const fPleats = linGrad(...fMap(0, 0.45), ...fMap(1, 0.55), [
    [0, C.creamD, 0.56], [0.16, C.cream, 0], [0.30, C.creamD, 0.52], [0.58, C.creamL, 0.34], [0.82, C.creamD, 0.24], [1, C.tvRim, 0.28 * tvGlow],
  ]);
  const fTopTv = linGrad(...fMap(0.70, -0.02), ...fMap(0.55, 0.32), [[0, C.tvRim, 0.44 * tvGlow], [0.55, C.tvSheen, 0.14 * tvGlow], [1, C.tvSheen, 0]]);
  const frontSvg = drawTasselRow(fMap, 16, 62, 509, scale, false)
    + inked(frontD, C.cream, 3.4 * scale,
      `<defs>${fPleats.def}${fTopTv.def}</defs>` + stroke(fKnit, C.creamS, 1.2 * scale, 0.62) + stroke(fPurl, C.creamD, 1.55 * scale, 0.74)
      + folkStar(fMap, 0.58, 0.24, 0.33, 0.15, scale) + folkStar(fMap, 0.50, 0.62, 0.35, 0.17, scale) + folkStar(fMap, 0.14, 0.36, 0.24, 0.12, scale)
      + fill(fMotifs, C.red, 0.92) + stroke(fMotifs, INK, 0.9 * scale, 0.55)
      + `<path d="${frontD}" fill="url(#${fPleats.id})"/><path d="${frontD}" fill="url(#${fTopTv.id})"/>`
      + stroke(absCurve([fMap(0.32, 0.02), fMap(0.26, 0.48), fMap(0.28, 0.98)], false), INK, 2.6 * scale, 0.68)
      + stroke(absCurve([fMap(0.76, 0.04), fMap(0.72, 0.48), fMap(0.78, 0.96)], false), C.creamD, 2.0 * scale, 0.54))
    + tvEdgeRim([fMap(0.46, -0.02), fMap(0.96, 0.01), fMap(0.86, 0.24)], 2.8 * scale, tvGlow, 0.80);
  return rearSvg + frontSvg;
}

// Glossy dark espresso-mahogany turned Victorian baluster leg with bulbous lathe rings, narrow ankle, bun foot & icy-blue gloss
export function turnedChairLeg(xTop, yTop, xTip, yTip, wTop, { scale = 1, tvGlow = 1, dark = 0.2 } = {}) {
  const dx = xTip - xTop, dy = yTip - yTop;
  const at = (u, hw) => [[xTop + dx * u - hw * scale, yTop + dy * u], [xTop + dx * u + hw * scale, yTop + dy * u]];
  const prof = [
    [0.00, wTop * 0.58], [0.10, wTop * 0.64], [0.18, wTop * 0.34], [0.26, wTop * 0.42],
    [0.42, wTop * 0.56], [0.60, wTop * 0.36], [0.74, wTop * 0.24], [0.85, wTop * 0.34], [0.94, wTop * 0.28], [1.00, wTop * 0.18],
  ];
  const L = [], R = [];
  for (const [u, hw] of prof) { const [pl, pr] = at(u, hw); L.push(pl); R.push(pr); }
  const d = absCurve([...L, ...R.reverse()]);
  let rings = "";
  for (const [u, hw] of [[0.11, 0.62], [0.18, 0.36], [0.43, 0.54], [0.73, 0.26], [0.86, 0.34]]) {
    const [pl, pr] = at(u, wTop * hw);
    rings += stroke(`M${P(pl[0], pl[1])}Q${P((pl[0] + pr[0]) * 0.5, pl[1] + 4.4 * scale)} ${P(pr[0], pr[1])}`, INK, 2.2 * scale, 0.90)
      + stroke(`M${P(lerp(pl[0], pr[0], 0.44), pl[1] + 1.5 * scale)}Q${P(lerp(pl[0], pr[0], 0.74), pl[1] + 3.4 * scale)} ${P(pr[0] - 1.5 * scale, pl[1] + 0.5 * scale)}`, mix(C.walnutL, C.tvRim, 0.45 * tvGlow), 1.6 * scale, 0.76);
  }
  const gLeg = linGrad(xTop - wTop * 0.5 * scale, yTop, xTop + wTop * 0.55 * scale, yTop, [
    [0, C.walnutD, 1], [0.56, mix(C.walnutD, C.walnut, 1 - dark), 1], [0.82, C.walnutL, 1], [1, mix(C.walnutL, C.tvRim, 0.65 * tvGlow), 1],
  ]);
  const glossPts = [R[R.length - 2], R[R.length - 5], R[3], R[1]].map(([gx, gy]) => [gx - 3.2 * scale, gy]);
  return `<defs>${gLeg.def}</defs>`
    + fill(ovalD(xTip + 2 * scale, yTip + 2 * scale, wTop * 0.54 * scale, 6.5 * scale), E.black, 0.86)
    + inked(d, `url(#${gLeg.id})`, 3.2 * scale, rings + tvEdgeRim(glossPts, 2.8 * scale, tvGlow, 0.88));
}

// 3/4 Wingback armchair (s3-room.jpg cut 190,310,560,640)
export function armchair34({
  x = 204, y = 310, scale = 1, tvGlow = 1,
  pillow = true, throwBlanket = true,
} = {}) {
  const pt = (dx, dy) => [x + (dx - 204) * scale, y + (dy - 310) * scale];
  const sym = buildSprigSymbol();
  const spCfg = { sprigId: sym.id, sprigW: 30 * scale, sprigH: 75 * scale, pitchX: 60 * scale, pitchY: 52 * scale, scale, napDens: 0.72 };

  // ---- BACK LAYER (behind a person sitting in the chair)
  let back = `<defs>${sym.def}</defs>`
    + fill(absCurve([pt(356, 838), pt(526, 920), pt(694, 860), pt(678, 814), pt(536, 844), pt(378, 812)]), E.black, 0.74);
  back += turnedChairLeg(...pt(678, 772), ...pt(682, 858), 30, { scale, tvGlow, dark: 0.22 });

  // Far right wing (D1-D3, tighter silhouette x=456..528) with smooth icy-blue right sheen
  const wingR = [pt(456, 342), pt(498, 336), pt(528, 374), pt(525, 444), pt(508, 518), pt(502, 562), pt(460, 558)];
  const wingRD = absCurve(wingR);
  const wrG = linGrad(...pt(530, 440), ...pt(460, 440), [[0, C.tvRim, 0.44 * tvGlow], [0.32, C.tvSheen, 0.16 * tvGlow], [0.65, C.velvetS, 0], [1, C.velvetD, 0.62]]);
  back += inked(wingRD, C.velvetM, 3.6 * scale)
    + velvetDamask(wingRD, [pt(458, 336), pt(526, 348), pt(508, 560), pt(460, 558)], { ...spCfg, seed: 311, useLight: true, darkAmt: 0.40, bowX: 8 * scale, strokeDir: "v" })
    + clipTo(wingRD, `<defs>${wrG.def}</defs><path d="${wingRD}" fill="url(#${wrG.id})"/>`
      + tvEdgeRim([pt(496, 339), pt(525, 376), pt(522, 444), pt(505, 518), pt(500, 556)], 3.4 * scale, tvGlow, 0.92))
    + stroke(wingRD, INK, 3.2 * scale)
    + pipedSeam([pt(472, 339), pt(500, 337), pt(527, 374), pt(524, 444), pt(507, 518), pt(501, 558)], 2.6 * scale);

  // Recessed padded high backrest (B1-D4) with deep shadow crevice behind pillow
  const backPts = [pt(276, 314), pt(372, 312), pt(454, 342), pt(488, 446), pt(498, 562), pt(348, 614), pt(312, 488)];
  const backD = absCurve(backPts);
  const bkG = linGrad(...pt(300, 315), ...pt(495, 575), [[0, C.velvetL, 1], [0.55, C.velvetM, 1], [1, C.velvetS, 1]]);
  const bkCrev = linGrad(...pt(410, 600), ...pt(410, 440), [[0, C.velvetD, 0.72], [0.55, C.velvetD, 0.24], [1, C.velvetD, 0]]);
  back += `<defs>${bkG.def}${bkCrev.def}</defs>` + inked(backD, `url(#${bkG.id})`, 3.8 * scale)
    + velvetDamask(backD, [pt(282, 312), pt(466, 342), pt(496, 586), pt(322, 592)], { ...spCfg, seed: 317, darkAmt: 0.34, bowX: -10 * scale, strokeDir: "v" })
    + clipTo(backD, `<path d="${backD}" fill="url(#${bkCrev.id})"/>`)
    + stroke(backD, INK, 3.4 * scale);

  // Warm parchment openwork crocheted lace antimacassar (B1-D2)
  back += laceDoily(...pt(382, 313), 166 * scale, 122 * scale, { scale, tvGlow, archTop: true });

  // Far right rolled armrest (E4-F5, tighter xMax=700, seamless shaded scroll)
  const armR = [pt(532, 566), pt(666, 554), pt(698, 574), pt(700, 608), pt(680, 642), pt(540, 646)];
  const armRD = absCurve(armR);
  const armRScroll = [pt(658, 560), pt(696, 574), pt(700, 608), pt(678, 640), pt(654, 632), pt(650, 594)];
  const armRSD = absCurve(armRScroll);
  const arTv = linGrad(...pt(680, 552), ...pt(640, 646), [[0, C.tvRim, 0.44 * tvGlow], [0.34, C.tvSheen, 0.16 * tvGlow], [0.68, C.velvetS, 0.18], [1, C.velvetD, 0.58]]);
  const arScG = linGrad(...pt(702, 598), ...pt(652, 606), [[0, C.tvRim, 0.56 * tvGlow], [0.42, C.velvetL, 0.14], [1, C.velvetD, 0.54]]);
  back += inked(armRD, C.velvetM, 3.6 * scale)
    + velvetDamask(armRD, [pt(534, 566), pt(674, 554), pt(680, 642), pt(542, 644)], { ...spCfg, seed: 323, darkAmt: 0.34, bowY: -8 * scale, strokeDir: "u" })
    + clipTo(armRD, `<defs>${arTv.def}</defs><path d="${armRD}" fill="url(#${arTv.id})"/>`
      + tvEdgeRim([pt(574, 562), pt(664, 557), pt(694, 575)], 3.4 * scale, tvGlow, 0.92))
    + stroke(armRD, INK, 3.2 * scale)
    + inked(armRSD, C.velvetM, 3.2 * scale)
    + velvetDamask(armRSD, [pt(650, 560), pt(700, 562), pt(694, 640), pt(650, 636)], { ...spCfg, sprigW: 24 * scale, sprigH: 60 * scale, pitchX: 60 * scale, pitchY: 54 * scale, seed: 329, darkAmt: 0.38, strokeDir: "v" })
    + clipTo(armRSD, `<defs>${arScG.def}</defs><path d="${armRSD}" fill="url(#${arScG.id})"/>`
      + stroke(absCurve([pt(674, 566), pt(670, 600), pt(674, 632)], false), C.velvetD, 1.8 * scale, 0.55)
      + tvEdgeRim([pt(674, 562), pt(696, 576), pt(698, 608), pt(680, 636)], 3.2 * scale, tvGlow, 0.90))
    + stroke(armRSD, INK, 3.0 * scale)
    + pipedSeam([pt(658, 560), pt(696, 574), pt(700, 608), pt(678, 640), pt(654, 632)], 2.4 * scale);

  // Lower base apron (D6-F7, tighter xMax=704) with deep cushion-under shadow & smooth icy-blue bullnose glow
  const apron = [pt(368, 728), pt(538, 738), pt(704, 706), pt(698, 770), pt(538, 822), pt(356, 794)];
  const apronD = absCurve(apron);
  const apG = linGrad(...pt(706, 736), ...pt(540, 788), [[0, C.tvRim, 0.58 * tvGlow], [0.34, C.tvSheen, 0.24 * tvGlow], [0.72, C.velvetS, 0.08], [1, C.velvetD, 0.42]]);
  const apCrev = linGrad(...pt(620, 712), ...pt(624, 748), [[0, C.velvetD, 0.70], [0.55, C.velvetD, 0.22], [1, C.velvetD, 0]]);
  back += inked(apronD, C.velvetM, 3.6 * scale)
    + velvetDamask(apronD, [pt(532, 738), pt(704, 706), pt(698, 770), pt(536, 820)], { ...spCfg, seed: 331, darkAmt: 0.34, strokeDir: "u" })
    + clipTo(apronD, `<defs>${apG.def}${apCrev.def}</defs><path d="${apronD}" fill="url(#${apG.id})"/><path d="${apronD}" fill="url(#${apCrev.id})"/>`
      + tvEdgeRim([pt(701, 708), pt(695, 768), pt(624, 794)], 3.8 * scale, tvGlow, 0.94))
    + stroke(apronD, INK, 3.4 * scale)
    + pipedSeam([pt(536, 820), pt(622, 796), pt(698, 770)], 2.8 * scale);

  // Plump boxed seat cushion (D5-F6, tighter xMax=712) bathed in cool icy-blue TV light across E5-F6
  const seatTop = [pt(418, 636), pt(564, 626), pt(708, 648), pt(544, 678)];
  const seatTopD = absCurve(seatTop);
  const seatBox = [pt(540, 676), pt(710, 648), pt(712, 698), pt(540, 740), pt(364, 714), pt(364, 662)];
  const seatBoxD = absCurve(seatBox);
  const stTv = linGrad(...pt(710, 650), ...pt(520, 654), [[0, C.tvRim, 0.72 * tvGlow], [0.42, C.tvSheen, 0.38 * tvGlow], [0.76, C.tvSheen, 0.10 * tvGlow], [1, C.velvetD, 0.30]]);
  const sbTv = linGrad(...pt(714, 672), ...pt(555, 718), [[0, C.tvRim, 0.68 * tvGlow], [0.36, C.tvSheen, 0.30 * tvGlow], [0.75, C.velvetS, 0.08], [1, C.velvetD, 0.36]]);
  back += inked(seatTopD, C.velvetM, 3.4 * scale)
    + clipTo(seatTopD, `<defs>${stTv.def}</defs><path d="${seatTopD}" fill="url(#${stTv.id})"/>`)
    + velvetDamask(seatTopD, [pt(476, 630), pt(672, 634), pt(708, 656), pt(542, 678)], { ...spCfg, sprigH: 52 * scale, pitchY: 46 * scale, seed: 335, litSide: "all", darkAmt: 0.20, strokeDir: "u" })
    + clipTo(seatTopD, tvEdgeRim([pt(564, 672), pt(706, 649)], 3.8 * scale, tvGlow, 0.94))
    + stroke(seatTopD, INK, 3.0 * scale)
    + inked(seatBoxD, C.velvetM, 3.6 * scale)
    + clipTo(seatBoxD, `<defs>${sbTv.def}</defs><path d="${seatBoxD}" fill="url(#${sbTv.id})"/>`)
    + velvetDamask(seatBoxD, [pt(538, 676), pt(712, 648), pt(712, 700), pt(538, 738)], { ...spCfg, seed: 337, darkAmt: 0.28, strokeDir: "u" })
    + clipTo(seatBoxD, tvEdgeRim([pt(610, 666), pt(709, 650), pt(710, 697), pt(648, 714)], 4.0 * scale, tvGlow, 0.94))
    + stroke(seatBoxD, INK, 3.4 * scale)
    + pipedSeam([pt(542, 676), pt(636, 660), pt(710, 648)], 2.8 * scale)
    + pipedSeam([pt(540, 738), pt(632, 720), pt(710, 700)], 2.6 * scale);

  if (pillow) back += drawPillow(pt, scale, tvGlow);

  // ---- FRONT LAYER (in front of a person sitting in the chair)
  let front = turnedChairLeg(...pt(526, 820), ...pt(528, 918), 38, { scale, tvGlow, dark: 0.14 });

  // Near left wing & outer cheek (A1-B5) with smooth gradient shading
  const wingL = [
    pt(276, 314), pt(318, 356), pt(338, 434), pt(344, 516),
    pt(344, 588), pt(294, 608), pt(268, 510), pt(226, 408), pt(206, 338), pt(228, 316),
  ];
  const wingLD = absCurve(wingL);
  const wlG = linGrad(...pt(344, 440), ...pt(210, 460), [[0, C.tvRim, 0.24 * tvGlow], [0.22, C.velvetL, 0.10], [0.55, C.velvetS, 0.22], [1, C.velvetD, 0.58]]);
  front += inked(wingLD, C.velvetM, 4.0 * scale)
    + velvetDamask(wingLD, [pt(206, 326), pt(298, 318), pt(348, 594), pt(276, 604)], { ...spCfg, seed: 347, darkAmt: 0.42, bowX: -10 * scale, strokeDir: "v" })
    + clipTo(wingLD, `<defs>${wlG.def}</defs><path d="${wingLD}" fill="url(#${wlG.id})"/>`
      + tvEdgeRim([pt(284, 326), pt(317, 368), pt(335, 444), pt(341, 524)], 2.8 * scale, tvGlow, 0.80))
    + stroke(wingLD, INK, 3.6 * scale)
    + pipedSeam([pt(250, 314), pt(286, 324), pt(320, 368), pt(338, 444), pt(344, 526), pt(344, 586)], 2.8 * scale);

  // Near left rolled armrest & front scroll (B4-D7, smooth gradient light & deep under-roll shadow)
  const armL = [
    pt(318, 594), pt(472, 588), pt(528, 604), pt(546, 646),
    pt(540, 694), pt(540, 822), pt(346, 794), pt(306, 676),
  ];
  const armLD = absCurve(armL);
  const scrollL = [pt(488, 602), pt(530, 608), pt(546, 646), pt(536, 692), pt(502, 690), pt(488, 646)];
  const scrollLD = absCurve(scrollL);
  const alG = linGrad(...pt(548, 680), ...pt(450, 740), [[0, C.tvRim, 0.40 * tvGlow], [0.30, C.tvSheen, 0.14 * tvGlow], [0.65, C.velvetS, 0.10], [1, C.velvetD, 0.44]]);
  const alUnder = linGrad(...pt(468, 674), ...pt(468, 728), [[0, C.velvetD, 0.68], [0.55, C.velvetD, 0.24], [1, C.velvetD, 0]]);
  const scLG = linGrad(...pt(548, 644), ...pt(488, 654), [[0, C.tvRim, 0.52 * tvGlow], [0.40, C.velvetL, 0.12], [1, C.velvetD, 0.48]]);
  front += inked(armLD, C.velvetM, 3.8 * scale)
    + velvetDamask(armLD, [pt(320, 592), pt(528, 604), pt(540, 820), pt(346, 792)], { ...spCfg, seed: 353, darkAmt: 0.40, bowY: -10 * scale, strokeDir: "u" })
    + clipTo(armLD, `<defs>${alG.def}${alUnder.def}</defs><path d="${armLD}" fill="url(#${alG.id})"/><path d="${armLD}" fill="url(#${alUnder.id})"/>`
      + tvEdgeRim([pt(474, 593), pt(530, 608), pt(544, 646), pt(538, 694), pt(538, 814)], 3.4 * scale, tvGlow, 0.88))
    + stroke(armLD, INK, 3.6 * scale)
    + inked(scrollLD, C.velvetM, 3.4 * scale)
    + velvetDamask(scrollLD, [pt(488, 602), pt(546, 608), pt(538, 692), pt(488, 690)], { ...spCfg, sprigW: 25 * scale, sprigH: 62 * scale, pitchX: 62 * scale, pitchY: 56 * scale, seed: 359, darkAmt: 0.38, strokeDir: "v" })
    + clipTo(scrollLD, `<defs>${scLG.def}</defs><path d="${scrollLD}" fill="url(#${scLG.id})"/>`
      + stroke(absCurve([pt(514, 610), pt(508, 648), pt(514, 686)], false), C.velvetD, 1.9 * scale, 0.56)
      + tvEdgeRim([pt(508, 605), pt(532, 610), pt(544, 646), pt(536, 688)], 3.2 * scale, tvGlow, 0.88))
    + stroke(scrollLD, INK, 3.2 * scale)
    + pipedSeam([pt(490, 604), pt(530, 608), pt(546, 646), pt(536, 692), pt(538, 818)], 2.8 * scale)
    + pipedSeam([pt(502, 692), pt(502, 818)], 2.4 * scale);

  if (throwBlanket) front += drawThrowBlanket(pt, scale, tvGlow);

  return {
    back,
    front,
    at: {
      seat: pt(525, 652).map(r1),
      backTop: pt(382, 314).map(r1),
      armL: pt(480, 608).map(r1),
      armR: pt(645, 572).map(r1),
      behindFloor: pt(330, 860).map(r1),
    },
  };
}

// Close-view crocheted lace over the back (k1-first-v2: 0,517 to 267,520, deepest point 80,733)
// Fine crocheted net of threads with generous OPEN holes through which the velvet shows, scalloped border.
function drawNearLace(tvGlow = 1) {
  const hemBase = [
    [267, 520], [262, 554], [242, 594], [214, 636], [178, 676],
    [136, 710], [80, 733], [32, 728], [-12, 718],
  ];
  const pts = [[-16, 514], [0, 517], [95, 510], [190, 513], [267, 520]];
  const scPeaks = [];
  const nSc = 13;
  const sampleHem = (u) => {
    const f = u * (hemBase.length - 1), i = Math.min(hemBase.length - 2, Math.floor(f)), t = f - i;
    return [lerp(hemBase[i][0], hemBase[i + 1][0], t), lerp(hemBase[i][1], hemBase[i + 1][1], t)];
  };
  for (let i = 0; i <= nSc * 2; i++) {
    const u = i / (nSc * 2);
    const p = sampleHem(u);
    const prev = sampleHem(Math.max(0, u - 0.03)), next = sampleHem(Math.min(1, u + 0.03));
    const tx = next[0] - prev[0], ty = next[1] - prev[1], L = Math.hypot(tx, ty) || 1;
    const nx = ty / L, ny = -tx / L;
    const bulge = (i & 1) === 1 ? 8.5 : -2.0;
    const sp = [p[0] + nx * bulge, p[1] + ny * bulge];
    pts.push(sp);
    if ((i & 1) === 1) scPeaks.push([sp[0], sp[1], nx, ny]);
  }
  const bodyD = absCurve(pts);
  let holes = "", threads = "", picots = "";

  // Delicate floral openwork medallions + organic draped diamond mesh (generous open holes for velvet)
  for (const [mx, my, rad, np] of [[52, 578, 30, 8], [166, 562, 22, 6], [84, 668, 20, 6]]) {
    holes += ovalD(mx, my, rad * 0.17, rad * 0.15);
    for (let k = 0; k < np; k++) {
      const a = (k / np) * Math.PI * 2 + 0.22;
      const p0 = [mx + Math.cos(a) * rad * 0.28, my + Math.sin(a) * rad * 0.26];
      const p1 = [mx + Math.cos(a) * rad * 0.96, my + Math.sin(a) * rad * 0.88];
      holes += lens(p0[0], p0[1], p1[0], p1[1], rad * 0.18);
      threads += `M${r0(mx)},${r0(my)}L${r0(p1[0])},${r0(p1[1])}`;
    }
  }

  // Open crocheted diamond-net mesh following the drape across the rest of the doily
  for (let row = 0; row < 9; row++) {
    for (let col = 0; col < 11; col++) {
      const hx = 4 + (col + (row & 1) * 0.5) * 23;
      const hy = 524 + row * 22 + Math.sin(col * 0.52) * 5;
      if (Math.hypot(hx - 52, hy - 578) < 35 || Math.hypot(hx - 166, hy - 562) < 26 || Math.hypot(hx - 84, hy - 668) < 24) continue;
      const envY = 720 - Math.pow(Math.max(0, (hx - 64) / 206), 1.55) * 198;
      if (hy > envY - 13 || hx > 250) continue;
      const rH = 6.2 + ((row + col) & 1) * 1.1;
      holes += `M${r0(hx)},${r0(hy - rH)}L${r0(hx + rH * 0.9)},${r0(hy)}L${r0(hx)},${r0(hy + rH)}L${r0(hx - rH * 0.9)},${r0(hy)}Z`;
      threads += `M${r0(hx - 11)},${r0(hy - 9)}L${r0(hx + 11)},${r0(hy + 9)}M${r0(hx - 11)},${r0(hy + 9)}L${r0(hx + 11)},${r0(hy - 9)}`;
    }
  }

  // Scallop border eyelets, radiating ribs & picots
  for (const [sx, sy, nx, ny] of scPeaks) {
    const ix = sx - nx * 14, iy = sy - ny * 14;
    holes += ovalD(ix, iy, 6.2, 5.2);
    picots += ovalD(sx + nx * 2.0, sy + ny * 2.0, 2.8, 2.5);
    threads += `M${r0(sx)},${r0(sy)}L${r0(sx - nx * 25)},${r0(sy - ny * 25)}`;
  }

  const laceD = `${bodyD}${holes}`;
  const grad = linGrad(0, 515, 260, 710, [
    [0, "#cfb598", 1], [0.55, "#b99a7b", 1], [0.88, "#8e6e55", 1], [1, mix("#b4987e", C.tvRim, 0.14 * tvGlow), 1],
  ]);
  return `<defs>${grad.def}</defs>`
    + `<path d="${laceD}" fill="${INK}" fill-rule="evenodd" transform="translate(-3 5)" opacity="0.68"/>`
    + `<path d="${laceD}" fill="url(#${grad.id})" fill-rule="evenodd"/>`
    + clipTo(bodyD, stroke(threads, C.creamD, 1.6, 0.72) + stroke(holes, INK, 2.0, 0.86))
    + fill(picots, "#d8c0a4", 0.92) + stroke(picots, INK, 1.5, 0.86)
    + stroke(bodyD, INK, 3.0, 0.94);
}

// Close front-3/4 framing (k1-first-v2 film pixels 1080x1920 = painting x 1.148; shots 1, 2, 14, 27, 34)
export function armchairFrontNear({ tvGlow = 1 } = {}) {
  const sym = buildSprigSymbol();
  const nearSp = { sprigId: sym.id, sprigW: 90, sprigH: 190, pitchX: 132, pitchY: 138, scale: 2.1, napDens: 1.4 };

  // ---- BACK LAYER: unified backrest + right wing sweep, dark seat recess, left wing, openwork lace
  let back = `<defs>${sym.def}</defs>`;

  // 1. Backrest + seamless right wing silhouette:
  // Back top: 0,510 · 130,508 · 260,533 · 387,567 · 453,680, down behind her to join right wing outer edge 747,1000 · 807,1200 · 767,1507
  const backPts = [
    [-40, 514], [0, 510], [130, 508], [260, 533], [387, 567], [453, 680],
    [512, 835], [595, 926], [682, 965], [747, 1000], [807, 1200], [767, 1507],
    [742, 1690], [640, 1710], [-40, 1710],
  ];
  const backD = absCurve(backPts);
  const bkBaseG = linGrad(380, 520, 60, 1620, [
    [0, C.velvetL, 1], [0.48, C.velvetM, 1], [0.82, C.velvetS, 1], [1, C.velvetD, 1],
  ]);
  const bkShadowL = linGrad(45, 1150, 250, 1150, [[0, "#0b0403", 0.78], [0.50, C.velvetD, 0.26], [1, C.velvetD, 0]]);
  const bkShadowBot = linGrad(330, 1680, 330, 1340, [[0, "#0a0403", 0.86], [0.55, C.velvetD, 0.34], [1, C.velvetD, 0]]);

  // Inner crease shadow along the right wing inner edge (640,1080 · 600,1290) separating backrest from wing cheek
  const wrCreasePts = [
    [662, 966], [640, 1080], [600, 1290], [604, 1515], [648, 1705],
    [548, 1685], [520, 1445], [528, 1185], [588, 960],
  ];
  const wrCreaseD = absCurve(wrCreasePts);
  const wrCreaseG = linGrad(632, 1260, 530, 1260, [[0, "#190a05", 0.76], [0.52, C.velvetD, 0.40], [1, C.velvetD, 0]]);

  // Right wing curved cheek (outer edge 747,1000 · 807,1200 · 767,1507; inner edge 640,1080 · 600,1290)
  const wingRCheekPts = [
    [682, 965], [747, 1000], [807, 1200], [767, 1507], [742, 1690],
    [648, 1705], [604, 1515], [600, 1290], [640, 1080],
  ];
  const wingRCheekD = absCurve(wingRCheekPts);
  const wrCheekG = linGrad(808, 1240, 600, 1280, [
    [0, C.tvRim, 0.32 * tvGlow], [0.22, C.tvSheen, 0.14 * tvGlow], [0.56, C.velvetS, 0.06], [1, C.velvetD, 0.46],
  ]);
  // Soft TV light patches on the velvet beside the right wing outer edge
  const lp1 = radGrad(754, 1105, 96, [[0, C.tvRim, 0.42 * tvGlow], [0.50, C.tvSheen, 0.18 * tvGlow], [1, C.tvSheen, 0]]);
  const lp2 = radGrad(772, 1275, 112, [[0, C.tvRim, 0.48 * tvGlow], [0.48, C.tvSheen, 0.20 * tvGlow], [1, C.tvSheen, 0]]);
  const lp3 = radGrad(744, 1465, 98, [[0, C.tvRim, 0.40 * tvGlow], [0.52, C.tvSheen, 0.16 * tvGlow], [1, C.tvSheen, 0]]);
  const wrOuterRimPts = [[706, 978], [747, 1000], [807, 1200], [767, 1507], [746, 1650]];

  back += `<defs>${bkBaseG.def}${bkShadowL.def}${bkShadowBot.def}${wrCreaseG.def}${wrCheekG.def}${lp1.def}${lp2.def}${lp3.def}</defs>`
    + inked(backD, `url(#${bkBaseG.id})`, 5.6)
    + velvetDamask(backD, [[-25, 505], [510, 540], [645, 1665], [-25, 1700]], {
      ...nearSp, seed: 411, darkAmt: 0.30, bowX: 28, strokeDir: "v",
    })
    + clipTo(backD,
      `<path d="${backD}" fill="url(#${bkShadowL.id})"/><path d="${backD}" fill="url(#${bkShadowBot.id})"/>`
      + `<path d="${wrCreaseD}" fill="url(#${wrCreaseG.id})"/>`
      + fill(wingRCheekD, C.velvetM, 0.96)
      + velvetDamask(wingRCheekD, [[610, 962], [804, 998], [764, 1690], [596, 1695]], {
        ...nearSp, pitchX: 140, seed: 439, useLight: true, darkAmt: 0.28, bowX: 26, strokeDir: "v",
      })
      + clipTo(wingRCheekD,
        `<path d="${wingRCheekD}" fill="url(#${wrCheekG.id})"/>`
        + (tvGlow > 0.02
          ? `<path d="${wingRCheekD}" fill="url(#${lp1.id})"/><path d="${wingRCheekD}" fill="url(#${lp2.id})"/><path d="${wingRCheekD}" fill="url(#${lp3.id})"/>`
            + tvEdgeRim(wrOuterRimPts.map(([px, py]) => [px - 3.5, py]), 8.0, tvGlow, 0.96)
          : ""))
      + stroke(absCurve([[664, 966], [640, 1080], [600, 1290], [604, 1515], [642, 1685]], false), C.velvetD, 6.5, 0.72)
      + stroke(absCurve([[662, 968], [638, 1080], [598, 1290], [602, 1515]], false), INK, 3.0, 0.64))
    + stroke(backD, INK, 5.2)
    + pipedSeam([[-24, 513], [0, 510], [130, 508], [260, 533], [387, 567], [453, 680], [512, 835]], 7.5, C.velvetL, C.gold, 0.84);

  // 2. Dark seat between the arms (mostly hidden & deep dark)
  const seatPts = [[110, 1615], [470, 1590], [870, 1645], [880, 1950], [110, 1950]];
  const seatD = absCurve(seatPts);
  const seatG = linGrad(490, 1600, 490, 1920, [[0, "#241008", 1], [0.35, "#140805", 1], [1, "#080303", 1]]);
  back += `<defs>${seatG.def}</defs>`
    + fill(seatD, `url(#${seatG.id})`)
    + clipTo(seatD, stroke(absCurve([[180, 1690], [490, 1672], [810, 1710]], false), "#381a0d", 4.5, 0.48))
    + stroke(seatD, INK, 4.4, 0.9);

  // 3. Left wing in front of backrest: right edge 0,813 · 53,933 · 64,1133 · 60,1300, piping 12 wide, inner side nearly black
  const wingLInner = [
    [0, 813], [53, 933], [64, 1133], [60, 1300], [52, 1510], [44, 1705],
    [152, 1690], [156, 1460], [156, 1200], [140, 960], [80, 824], [6, 778],
  ];
  const wingLInnerD = absCurve(wingLInner);
  const wlInG = linGrad(56, 1220, 156, 1220, [[0, "#100604", 1], [0.55, "#080303", 1], [1, "#040202", 0.98]]);
  const wingLOuter = [
    [-40, 792], [0, 813], [53, 933], [64, 1133], [60, 1300], [52, 1510], [44, 1705], [-40, 1712],
  ];
  const wingLOuterD = absCurve(wingLOuter);
  const wlOutG = linGrad(62, 1200, -18, 1200, [[0, C.velvetL, 0.30], [0.45, C.velvetM, 0], [1, C.velvetD, 0.42]]);
  const wingLPipePts = [[-6, 809], [0, 813], [53, 933], [64, 1133], [60, 1300], [52, 1510], [44, 1705]];
  back += `<defs>${wlInG.def}${wlOutG.def}</defs>`
    + inked(wingLInnerD, `url(#${wlInG.id})`, 4.8)
    + inked(wingLOuterD, C.velvetL, 5.2)
    + velvetDamask(wingLOuterD, [[-34, 804], [64, 835], [52, 1705], [-34, 1705]], {
      ...nearSp, pitchX: 118, seed: 421, darkAmt: 0.24, bowX: 12, strokeDir: "v", baseOp: 0.86,
    })
    + clipTo(wingLOuterD, `<path d="${wingLOuterD}" fill="url(#${wlOutG.id})"/>`)
    + stroke(wingLOuterD, INK, 4.8)
    + stroke(absCurve(wingLPipePts, false), INK, 18.0, 0.96)
    + stroke(absCurve(wingLPipePts, false), C.velvetL, 12, 0.98)
    + stroke(absCurve(wingLPipePts, false), C.gold, 4.0, 0.62);

  // 4. Openwork crocheted lace over the back (0,517 to 267,520, deepest 80,733)
  back += drawNearLace(tvGlow);

  // ---- FRONT LAYER: left arm and right arm
  // Left arm: top edge 0,1693 to 215,1690, round front face from 133,1693 to 296,1920 with seam line 22 inside its edge
  const armLBodyPts = [[-36, 1696], [0, 1693], [133, 1693], [215, 1690], [210, 1950], [-36, 1950]];
  const armLBodyD = absCurve(armLBodyPts);
  const armLBodyG = linGrad(70, 1688, 60, 1920, [[0, C.velvetL, 0.34], [0.48, C.velvetM, 0], [1, C.velvetS, 0.34]]);
  const armLFacePts = [
    [133, 1693], [182, 1684], [215, 1690], [268, 1742], [294, 1835], [296, 1920],
    [296, 1952], [110, 1952], [104, 1855], [112, 1762],
  ];
  const armLFaceD = absCurve(armLFacePts);
  const armLFaceG = linGrad(210, 1690, 185, 1920, [
    [0, C.gold, 0.16], [0.35, C.velvetL, 0.14], [0.78, C.velvetS, 0.22], [1, C.velvetD, 0.38],
  ]);
  // Seam line 22 inside its edge on the round front face
  const armLInnerSeam = [
    [132, 1938], [126, 1855], [132, 1766], [148, 1715], [182, 1706], [208, 1712], [248, 1756], [272, 1840], [274, 1938],
  ];
  const armLFaceRim = [[112, 1762], [133, 1693], [182, 1684], [215, 1690], [268, 1742], [294, 1835], [296, 1920]];

  let front = `<defs>${armLBodyG.def}${armLFaceG.def}</defs>`
    + inked(armLBodyD, C.velvetL, 5.4)
    + velvetDamask(armLBodyD, [[-20, 1690], [140, 1688], [130, 1945], [-20, 1945]], {
      ...nearSp, pitchX: 120, pitchY: 165, seed: 451, darkAmt: 0.22, bowY: -12, strokeDir: "u", baseOp: 0.88,
    })
    + clipTo(armLBodyD, `<path d="${armLBodyD}" fill="url(#${armLBodyG.id})"/>`
      + tvEdgeRim([[0, 1694], [133, 1694]], 4.0, tvGlow, 0.36))
    + stroke(armLBodyD, INK, 5.0)
    + inked(armLFaceD, C.velvetL, 5.4)
    + velvetDamask(armLFaceD, [[110, 1730], [292, 1730], [296, 1955], [108, 1955]], {
      ...nearSp, pitchX: 175, pitchY: 200, seed: 461, darkAmt: 0.22, bowX: 6, strokeDir: "v", baseOp: 0.90,
    })
    + clipTo(armLFaceD, `<path d="${armLFaceD}" fill="url(#${armLFaceG.id})"/>`
      + tvEdgeRim([[144, 1692], [215, 1692], [266, 1744], [291, 1835]], 4.6, tvGlow, 0.44))
    + stroke(armLFaceD, INK, 5.0)
    + stroke(absCurve(armLInnerSeam, false), INK, 5.2, 0.92)
    + stroke(absCurve(armLInnerSeam, false), C.gold, 2.0, 0.50)
    + pipedSeam(armLFaceRim, 5.8, C.velvetL, C.gold, 0.82);

  // Right arm: 727,1740 · 860,1650 · 1080,1700, front face from 967 on
  const armRBodyPts = [
    [727, 1740], [860, 1650], [967, 1662], [1080, 1700], [1114, 1712], [1114, 1952], [718, 1952],
  ];
  const armRBodyD = absCurve(armRBodyPts);
  const armRBodyG = linGrad(930, 1652, 740, 1890, [
    [0, C.tvRim, 0.44 * tvGlow], [0.24, C.tvSheen, 0.16 * tvGlow], [0.58, C.velvetS, 0.12], [1, C.velvetD, 0.56],
  ]);
  const armRFacePts = [
    [967, 1662], [1080, 1700], [1114, 1712], [1114, 1952], [948, 1952], [942, 1842], [948, 1742],
  ];
  const armRFaceD = absCurve(armRFacePts);
  const armRFaceG = linGrad(1040, 1690, 946, 1900, [
    [0, C.tvRim, 0.36 * tvGlow], [0.28, C.tvSheen, 0.14 * tvGlow], [0.65, C.velvetS, 0.10], [1, C.velvetD, 0.36],
  ]);
  const armRInnerSeam = [[970, 1940], [964, 1845], [968, 1756], [988, 1686], [1078, 1718]];
  const armRFrontRim = [[948, 1945], [942, 1842], [948, 1742], [967, 1662]];

  front += `<defs>${armRBodyG.def}${armRFaceG.def}</defs>`
    + inked(armRBodyD, C.velvetL, 5.4)
    + velvetDamask(armRBodyD, [[724, 1655], [976, 1658], [958, 1945], [718, 1945]], {
      ...nearSp, pitchX: 135, seed: 467, useLight: true, litSide: "top", darkAmt: 0.32, bowY: -12, strokeDir: "u", baseOp: 0.86, hiOp: 0.92,
    })
    + clipTo(armRBodyD, `<path d="${armRBodyD}" fill="url(#${armRBodyG.id})"/>`
      + tvEdgeRim([[795, 1694], [860, 1653], [967, 1664]], 7.6, tvGlow, 0.92))
    + stroke(armRBodyD, INK, 5.0)
    + inked(armRFaceD, C.velvetL, 5.4)
    + velvetDamask(armRFaceD, [[942, 1665], [1106, 1705], [1106, 1945], [942, 1945]], {
      ...nearSp, pitchX: 135, pitchY: 165, seed: 479, useLight: true, litSide: "top", darkAmt: 0.24, strokeDir: "v", baseOp: 0.86, hiOp: 0.92,
    })
    + clipTo(armRFaceD, `<path d="${armRFaceD}" fill="url(#${armRFaceG.id})"/>`
      + tvEdgeRim([[967, 1665], [1080, 1703]], 8.0, tvGlow, 0.94))
    + stroke(armRFaceD, INK, 5.0)
    + stroke(absCurve(armRInnerSeam, false), INK, 5.0, 0.90)
    + stroke(absCurve(armRInnerSeam, false), C.goldL, 2.0, 0.48)
    + pipedSeam(armRFrontRim, 5.8, C.velvetL, mix(C.goldL, C.tvRim, 0.40 * tvGlow), 0.82);

  return {
    back,
    front,
    at: { seat: [445, 1640], backTop: [220, 520], armL: [140, 1692], armR: [955, 1654] },
  };
}
