// The Green Ribbon: LIVING ROOM WING CHAIR (Jobs C, C2 & C3 of TASK-ROOM-2.md).
// Target: design/ref/s3-room.jpg (cut 190,310,560,640), design/ref/k1-first-v2.jpg & design/room/chair-ruler.jpg.
// Palette: deep umber velvet #47250f..#6a3a17 (rolls #8a5220), drop-leaf gold sprigs #9a5a22, thread lace #d9a184/#edc0a4, fringe #d8b394, red stars #7d1a22 (ZERO green!).
// Pure & deterministic: no Math.random, no clock, no bitmaps.
import * as GR from "./legend-gr-look.mjs";

const { E, INK, mix, lerp, clamp, hash, r1, swell } = GR;
const r0 = (v) => Math.round(v);
const r2 = (v) => Math.round(v * 100) / 100;

// Chair-specific warm umber, gold, crochet-lace, cream-fringe, crimson & dark walnut palette (ZERO green)
export const C = {
  velvet:     "#4a2915",
  velvetL:    "#6a3a17",
  velvetM:    "#582f15",
  velvetS:    "#47250f",
  velvetRoll: "#8a5220",
  velvetD:    "#220e07",
  gold:       "#9a5a22",
  goldL:      "#b27434",
  goldD:      "#784519",
  cream:      "#cba988",
  creamTass:  "#d8b394",
  creamL:     "#e5cba9",
  creamS:     "#8f6d54",
  creamD:     "#533728",
  lace:       "#d9a184",
  laceL:      "#edc0a4",
  red:        "#7d1a22",
  redD:       "#450d12",
  walnut:     "#2e140d",
  walnutL:    "#59301e",
  walnutD:    "#160906",
  tvRim:      "#9cc4f2",
  tvRimHi:    "#cfe4fc",
  tvSheen:    "#7da0d0",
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

// Teardrop / thumb-ended botanical leaf: thin at stem (x0,y0), bending outwards & up via control (bx,by),
// widest and round like a thumb of width w centered at (x1,y1). No points, no outline.
function dropLeaf(x0, y0, x1, y1, w, bx, by) {
  const r = w * 0.5;
  const h0 = Math.max(1.1, w * 0.105);
  const sdx = bx - x0, sdy = by - y0, sL = Math.hypot(sdx, sdy) || 1;
  const snx = -sdy / sL, sny = sdx / sL;
  const edx = x1 - bx, edy = y1 - by, eL = Math.hypot(edx, edy) || 1;
  const eux = edx / eL, euy = edy / eL, enx = -euy, eny = eux;
  const L = Math.hypot(x1 - x0, y1 - y0) || 1;
  const a0x = x0 + snx * h0, a0y = y0 + sny * h0;
  const b0x = x0 - snx * h0, b0y = y0 - sny * h0;
  const mx = 0.25 * x0 + 0.5 * bx + 0.25 * x1, my = 0.25 * y0 + 0.5 * by + 0.25 * y1;
  const mnx = -(y1 - y0) / L, mny = (x1 - x0) / L;
  const p1x = x1 + enx * r, p1y = y1 + eny * r;
  const p2x = x1 - enx * r, p2y = y1 - eny * r;
  const tipX = x1 + eux * r * 1.04, tipY = y1 + euy * r * 1.04;
  const k = r * 0.5523;
  const hLen = clamp(L * 0.36, r * 0.5, L * 0.45);
  const c1ax = lerp(a0x, mx, 0.58) + mnx * (r * 0.12), c1ay = lerp(a0y, my, 0.58) + mny * (r * 0.12);
  const c2ax = p1x - eux * hLen, c2ay = p1y - euy * hLen;
  const c1bx = p2x - eux * hLen, c1by = p2y - euy * hLen;
  const c2bx = lerp(b0x, mx, 0.58) - mnx * (r * 0.12), c2by = lerp(b0y, my, 0.58) - mny * (r * 0.12);
  return `M${P(a0x, a0y)}C${P(c1ax, c1ay)} ${P(c2ax, c2ay)} ${P(p1x, p1y)}`
    + `C${P(p1x + eux * k, p1y + euy * k)} ${P(tipX + enx * k, tipY + eny * k)} ${P(tipX, tipY)}`
    + `C${P(tipX - enx * k, tipY - eny * k)} ${P(p2x + eux * k, p2y + euy * k)} ${P(p2x, p2y)}`
    + `C${P(c1bx, c1by)} ${P(c2bx, c2by)} ${P(b0x, b0y)}Z`;
}

// Reusable botanical drop-leaf sprigs as TWO <symbol>s inside matching 108x166 viewBox (centered at 50,83):
// Large (10 leaves, not mirrored, measured from chair-ruler.jpg shifted by -150,-1755) + Small (65% size, 7 leaves).
function buildSprigSymbol() {
  const id = GR.uid("spL");
  const idS = GR.uid("spS");
  // Big sprig: stem from 200,1915 -> 193,1790 (local 50,160 -> 43,35), 5 px wide, slightly bent
  const stemL = "M47.4,160C48,126 46,82 40.8,35Q43,32 45.2,35C50.8,82 52.8,126 52.6,160Z";
  const leavesL =
    dropLeaf(50, 135, 90, 150, 16, 72, 134)   // 200,1890 -> 240,1905, 16
    + dropLeaf(50, 135, 18, 138, 14, 33, 129) // 200,1890 -> 168,1893, 14
    + dropLeaf(50, 113, 93, 110, 15, 73, 105) // 200,1868 -> 243,1865, 15
    + dropLeaf(48, 100, 98,  90,  9, 74,  90) // 198,1855 -> 248,1845, 9
    + dropLeaf(48, 113, 13,  95, 16, 28, 109) // 198,1868 -> 163,1850, 16
    + dropLeaf(48,  83, 82,  53, 18, 70,  73) // 198,1838 -> 232,1808, 18
    + dropLeaf(47,  80, 18,  60, 16, 29,  75) // 197,1835 -> 168,1815, 16
    + dropLeaf(43,  40, 62,  13, 16, 48,  24) // 193,1795 -> 212,1768, 16
    + dropLeaf(43,  40, 33,  15, 12, 41,  26) // 193,1795 -> 183,1770, 12
    + dropLeaf(40,  40, 15,  23, 10, 24,  36);// 190,1795 -> 165,1778, 10

  // Small sprig (65% scale, 7 asymmetric drop leaves, centered at same 50,83)
  const stemS = "M49.2,133C49.8,108 48,78 45.4,50Q47,48 48.6,50C51.4,78 53,108 52.6,133Z";
  const leavesS =
    dropLeaf(51, 118, 75, 122, 10.2, 65, 116)
    + dropLeaf(51, 117, 27, 113,  9.8, 38, 112)
    + dropLeaf(50,  97, 77,  86, 10.8, 66,  95)
    + dropLeaf(50,  95, 25,  81, 10.4, 35,  92)
    + dropLeaf(48,  72, 67,  53, 10.6, 61,  65)
    + dropLeaf(48,  70, 31,  55,  9.6, 37,  66)
    + dropLeaf(47,  52, 51,  35, 10.2, 48,  43);

  return {
    id,
    idS,
    def: `<symbol id="${id}" viewBox="0 0 108 166" width="108" height="166" overflow="visible"><path d="${stemL}${leavesL}"/></symbol>`
      + `<symbol id="${idS}" viewBox="0 0 108 166" width="108" height="166" overflow="visible"><path d="${stemS}${leavesS}"/></symbol>`,
  };
}

// Short curved velvet brush strokes packed into one path per tone, following surface curvature
function velvetRollStrokes(map, count, {
  seed = 601, w = 3, lenMin = 15, lenMax = 30, dir = "u",
  u0 = 0.02, u1 = 0.98, v0 = 0.02, v1 = 0.98, bend = 5,
  hiCol = C.velvetRoll, midCol = C.velvetL, darkCol = "#33170a",
  hiOp = 0.68, midOp = 0.48, darkOp = 0.42,
} = {}) {
  const mL = map(0, 0.5), mR = map(1, 0.5), mT = map(0.5, 0), mB = map(0.5, 1);
  const surfW = Math.max(24, Math.hypot(mR[0] - mL[0], mR[1] - mL[1]));
  const surfH = Math.max(24, Math.hypot(mB[0] - mT[0], mB[1] - mT[1]));
  let hiD = "", midD = "", dkD = "";
  for (let i = 0; i < count; i++) {
    const u = lerp(u0, u1, hash(seed + i * 13.3 + 0.7));
    const v = lerp(v0, v1, hash(seed + i * 29.1 + 3.1));
    const len = lerp(lenMin, lenMax, hash(seed + i * 7.7 + 1.9));
    const du = dir === "u" ? (len / surfW) : (hash(seed + i * 5.1) - 0.5) * 0.035;
    const dv = dir === "v" ? (len / surfH) : (hash(seed + i * 5.1) - 0.5) * 0.035;
    const a = map(u - du * 0.5, v - dv * 0.5);
    const b = map(u + du * 0.5, v + dv * 0.5);
    const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
    const nx = -dy / L, ny = dx / L;
    const arch = bend * (0.45 + 0.65 * hash(seed + i * 11.9)) * (dir === "u" ? -1 : ((i & 1) ? 1 : -1));
    const cx = (a[0] + b[0]) * 0.5 + nx * arch, cy = (a[1] + b[1]) * 0.5 + ny * arch;
    const seg = `M${r0(a[0])},${r0(a[1])}Q${r0(cx)},${r0(cy)} ${r0(b[0])},${r0(b[1])}`;
    if (i % 5 === 0) dkD += seg;
    else if (i % 3 === 0) midD += seg;
    else hiD += seg;
  }
  return stroke(dkD, darkCol, w, darkOp) + stroke(midD, midCol, w, midOp) + stroke(hiD, hiCol, w, hiOp);
}

// Quiet woven velvet sprig pattern using two-size <use> transforms (alternating 10-leaf / 65% 7-leaf, every 3rd leaning 12 deg,
// free velvet between sprigs as wide as a sprig) & form-following velvet strokes (NO outline, NO horizontal stripes)
export function velvetDamask(clipD, boxOrQuad, {
  sprigId = "", sprigIdS = "", sprigW = 30, sprigH = 62, pitchX = 56, pitchY = 48,
  scale = 1, seed = 301, litSide = "right", useLight = false,
  darkAmt = 0.34, bowX = 0, bowY = 0, strokeDir = "v",
  patCol = C.gold, hiCol = C.goldL, baseOp = 0.84, hiOp = 0.90,
  napDens = 1, uPhase = 0.34, vPhase = 0.42, sizeParity = 0, explicit = null,
  sinkLight = 0.14,
} = {}) {
  const isQuad = Array.isArray(boxOrQuad[0]);
  const map = isQuad ? quadMap(boxOrQuad, bowX, bowY) : (u, v) => [lerp(boxOrQuad[0], boxOrQuad[2], u), lerp(boxOrQuad[1], boxOrQuad[3], v)];
  const box = isQuad
    ? [Math.min(...boxOrQuad.map((p) => p[0])), Math.min(...boxOrQuad.map((p) => p[1])), Math.max(...boxOrQuad.map((p) => p[0])), Math.max(...boxOrQuad.map((p) => p[1]))]
    : boxOrQuad;

  let localSym = "";
  let symL = sprigId, symS = sprigIdS;
  if (!symL || !symS) {
    const sym = buildSprigSymbol();
    if (!symL) symL = sym.id;
    if (!symS) symS = sym.idS;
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
  const sxBase = (sprigW * (sprigId ? 1 : scale)) / 98;
  const syBase = (sprigH * (sprigId ? 1 : scale)) / 155;

  let baseUses = "", litUses = "";
  if (explicit) {
    for (const sp of explicit) {
      const sid = sp.small ? symS : symL;
      const sx = (sp.sx ?? 1) * sxBase, sy = (sp.sy ?? 1) * syBase;
      const ang = ((sp.deg ?? 0) * Math.PI) / 180, cs = Math.cos(ang), sn = Math.sin(ang);
      const a = sx * cs, b = sx * sn, cc = -sy * sn, dd = sy * cs;
      const e = sp.x - (a * 50 + cc * 83), f = sp.y - (b * 50 + dd * 83);
      const uTag = `<use href="#${sid}" transform="matrix(${r2(a)} ${r2(b)} ${r2(cc)} ${r2(dd)} ${r0(e)} ${r0(f)})"/>`;
      if (sp.lit && useLight) litUses += uTag;
      else baseUses += uTag;
    }
  } else {
    const rMax = Math.ceil(nRows) + 1, cMax = Math.ceil(nCols) + 1;
    let seq = 0;
    for (let r = -1; r <= rMax; r++) {
      for (let c = -1; c <= cMax; c++) {
        const uc = (c + (r & 1) * 0.5 + uPhase + (hash(seed + r * 17 + c * 7) - 0.5) * 0.07) * du;
        const vc = (r + vPhase + (hash(seed + r * 23 + c * 11) - 0.5) * 0.06) * dv;
        if (uc < -0.35 || uc > 1.35 || vc < -0.35 || vc > 1.35) continue;
        const p = map(uc, vc);
        const u0 = map(uc - 0.02, vc), u1 = map(uc + 0.02, vc);
        const v0 = map(uc, vc - 0.02), v1 = map(uc, vc + 0.02);
        const ux = (u1[0] - u0[0]) / (0.04 * surfW), uy = (u1[1] - u0[1]) / (0.04 * surfW);
        const vx = (v1[0] - v0[0]) / (0.04 * surfH), vy = (v1[1] - v0[1]) / (0.04 * surfH);
        const isSmall = ((r + c + sizeParity) & 1) === 1;
        const sid = isSmall ? symS : symL;
        const sVar = 0.96 + 0.08 * hash(seed + r * 31 + c * 13);
        const leanDeg = (seq % 3 === 0) ? ((seq % 6 === 0) ? 12 : -12) : ((hash(seed + r * 41 + c * 19) - 0.5) * 4);
        seq++;
        const ang = (leanDeg * Math.PI) / 180, cs = Math.cos(ang), sn = Math.sin(ang);
        const rx1 = ux * cs + vx * sn, ry1 = uy * cs + vy * sn;
        const rx2 = -ux * sn + vx * cs, ry2 = -uy * sn + vy * cs;
        const a = rx1 * sxBase * sVar, b = ry1 * sxBase * sVar;
        const cc = rx2 * syBase * sVar, dd = ry2 * syBase * sVar;
        const e = p[0] - (a * 50 + cc * 83), f = p[1] - (b * 50 + dd * 83);
        const uTag = `<use href="#${sid}" transform="matrix(${r2(a)} ${r2(b)} ${r2(cc)} ${r2(dd)} ${r0(e)} ${r0(f)})"/>`;
        const isLit = useLight && ((litSide === "right" && uc > 0.30) || (litSide === "top" && vc < 0.58) || litSide === "all");
        if (isLit) litUses += uTag;
        else baseUses += uTag;
      }
    }
  }

  // Short curved velvet nap strokes following the surface form (packed into 2 paths)
  let napD = "", napL = "";
  const strokeCount = clamp(Math.round(((surfW * surfH) / (190 * scale * scale)) * napDens), 30, 190);
  const lenU = strokeDir === "u" ? clamp((9.5 * scale) / surfW, 0.02, 0.13) : 0;
  const lenV = strokeDir === "v" ? clamp((9.5 * scale) / surfH, 0.02, 0.13) : 0;
  for (let i = 0; i < strokeCount; i++) {
    const u = 0.02 + 0.96 * hash(seed + i * 13.7 + 1.1);
    const v = 0.02 + 0.96 * hash(seed + i * 29.3 + 4.7);
    const jit = 0.62 + 0.72 * hash(seed + i * 7.9);
    const duS = lenU * jit + (strokeDir === "v" ? (hash(seed + i * 5.3) - 0.5) * 0.018 : 0);
    const dvS = lenV * jit + (strokeDir === "u" ? (hash(seed + i * 5.3) - 0.5) * 0.018 : 0);
    const a = map(u - duS * 0.5, v - dvS * 0.5), b = map(u + duS * 0.5, v + dvS * 0.5);
    const mx = (a[0] + b[0]) * 0.5 + (hash(seed + i * 19.1) - 0.5) * 2.4 * scale;
    const my = (a[1] + b[1]) * 0.5 + (hash(seed + i * 23.7) - 0.5) * 2.4 * scale;
    const seg = `M${r0(a[0])},${r0(a[1])}Q${r0(mx)},${r0(my)} ${r0(b[0])},${r0(b[1])}`;
    if ((i % 3) === 0) napL += seg;
    else napD += seg;
  }

  const gx1 = litSide === "right" ? box[2] : box[0], gx2 = litSide === "right" ? box[0] : box[2];
  const sink = linGrad(gx1, box[1], gx2, box[3], [
    [0, C.velvetL, useLight ? sinkLight * 1.25 : sinkLight],
    [0.52, C.velvetS, 0.16],
    [1, C.velvetD, darkAmt],
  ]);
  return clipTo(clipD,
    `<defs>${localSym}${sink.def}</defs>`
    + stroke(napD, C.velvetD, 1.05 * scale, 0.34)
    + stroke(napL, C.velvetL, 0.95 * scale, 0.24)
    + (baseUses ? `<g fill="${patCol}"${opA(baseOp)}>${baseUses}</g>` : "")
    + (litUses ? `<g fill="${hiCol}"${opA(hiOp)}>${litUses}</g>` : "")
    + `<path d="${clipD}" fill="url(#${sink.id})"/>`);
}

// Point-in-polygon check for clean thread clipping inside lace contour
function inPoly(x, y, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i][0], yi = poly[i][1], xj = poly[j][0], yj = poly[j][1];
    if (((yi > y) !== (yj > y)) && (x < ((xj - xi) * (y - yi)) / (yj - yi + 1e-9) + xi)) inside = !inside;
  }
  return inside;
}

// Master crocheted lace drawn PURELY as threads (5 px, #d9a184, light side #edc0a4) over dark cloth:
// Scallops 22 px wide with holes from 0,655 over 75,730 (deepest) to 265,540; three arched loop bands round 110,515
// at radii 45, 80, 115 with thread ladders between them; open holes 8..18 px across (>50% dark cloth visible).
// Drawn once in close-view pixels and reused scaled down in the room view.
function buildLaceThreads(tvGlow = 1) {
  const cx = 110, cy = 515;
  const topY = (x) => 515 + 0.00058 * (x - 105) * (x - 105);
  const jPt = (x, y, k, amp = 1.6) => [
    x + (hash(k * 7.13 + 1.1) - 0.5) * 2 * amp,
    y + (hash(k * 13.7 + 3.7) - 0.5) * 2 * amp,
  ];

  // Inner scallop attachment contour (counter-clockwise; outer 12 px scallop arches reach 0,655 -> 75,730 -> 265,540)
  const basePts = [
    [-22, 538], [-15, 578], [-6, 616], [9, 646],
    [30, 672], [53, 698], [75, 717],
    [96, 692], [112, 662], [120, 636],
    [146, 644], [170, 643], [188, 624], [198, 598], [206, 574],
    [228, 572], [245, 559], [253, 539], [244, 526],
  ];
  const fullPoly = [[-28, 514], [110, 510], [250, 520], ...basePts.slice().reverse()];

  // Arc-length resample basePts at ~22 px per scallop
  const cum = [0];
  for (let i = 1; i < basePts.length; i++) {
    cum.push(cum[i - 1] + Math.hypot(basePts[i][0] - basePts[i - 1][0], basePts[i][1] - basePts[i - 1][1]));
  }
  const totalLen = cum[cum.length - 1];
  const sampleEdge = (s) => {
    const ss = clamp(s, 0, totalLen);
    let idx = 0;
    while (idx < cum.length - 2 && cum[idx + 1] < ss) idx++;
    const seg = Math.max(0.001, cum[idx + 1] - cum[idx]);
    const t = (ss - cum[idx]) / seg;
    return [lerp(basePts[idx][0], basePts[idx + 1][0], t), lerp(basePts[idx][1], basePts[idx + 1][1], t)];
  };

  let d = "";
  const addSeg = (a, b, k, bow = 0) => {
    if (bow === 0) { d += `M${r1(a[0])},${r1(a[1])}L${r1(b[0])},${r1(b[1])}`; return; }
    const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
    const mx = (a[0] + b[0]) * 0.5 - (dy / L) * bow, my = (a[1] + b[1]) * 0.5 + (dx / L) * bow;
    d += `M${r1(a[0])},${r1(a[1])}Q${r1(mx)},${r1(my)} ${r1(b[0])},${r1(b[1])}`;
  };

  // 1. Top crest cord draping along chair back
  const topPts = [];
  for (let i = 0; i <= 14; i++) {
    const x = lerp(-24, 246, i / 14);
    topPts.push([x, topY(x)]);
  }
  d += absCurve(topPts, false);

  // 2. Scalloped outer border: each scallop ~22 px wide, rounded loop arch with open hole (~10..14 px) + picot bead
  const nSc = Math.max(12, Math.round(totalLen / 22));
  const scBases = [];
  for (let i = 0; i <= nSc; i++) scBases.push(sampleEdge((i / nSc) * totalLen));
  let picots = "";
  for (let i = 0; i < nSc; i++) {
    const a = scBases[i], b = scBases[i + 1];
    const tx = b[0] - a[0], ty = b[1] - a[1], L = Math.hypot(tx, ty) || 1;
    const ux = tx / L, uy = ty / L, nx = -uy, ny = ux; // outward normal for CCW border
    const mx = (a[0] + b[0]) * 0.5, my = (a[1] + b[1]) * 0.5;
    const bulge = 12.0 + 2.2 * hash(701 + i * 7.3);
    // Inner base tie cord (slight inward dip)
    d += `M${r1(a[0])},${r1(a[1])}Q${r1(mx - nx * 2.0)},${r1(my - ny * 2.0)} ${r1(b[0])},${r1(b[1])}`;
    // Outer scallop loop arch (generous open hole inside each 22 px scallop)
    const c1x = a[0] + nx * bulge * 1.12 + ux * 2.4, c1y = a[1] + ny * bulge * 1.12 + uy * 2.4;
    const c2x = b[0] + nx * bulge * 1.12 - ux * 2.4, c2y = b[1] + ny * bulge * 1.12 - uy * 2.4;
    d += `M${r1(a[0])},${r1(a[1])}C${r1(c1x)},${r1(c1y)} ${r1(c2x)},${r1(c2y)} ${r1(b[0])},${r1(b[1])}`;
    // Tiny crochet picot on crest
    const px = mx + nx * (bulge * 0.92 + 2.0), py = my + ny * (bulge * 0.92 + 2.0);
    picots += `M${r1(px - 0.6)},${r1(py)}L${r1(px + 0.6)},${r1(py + 0.3)}`;
  }

  // Helper for concentric arched crochet bands & radial ladders round (110, 515)
  const arcPoint = (r, ang, k = 0, amp = 1.3) => {
    const p = jPt(cx + Math.cos(ang) * r, cy + Math.sin(ang) * r, k, amp);
    if (p[1] < topY(p[0]) + 1) p[1] = topY(p[0]) + 1;
    return p;
  };

  // 3. Central openwork medallion inside r = 45 (radial spokes + loop ring around 110,524)
  d += `M${r1(cx - 11)},${r1(cy + 8)}C${r1(cx - 11)},${r1(cy + 20)} ${r1(cx + 11)},${r1(cy + 20)} ${r1(cx + 11)},${r1(cy + 8)}`;
  const nHub = 7;
  for (let i = 0; i <= nHub; i++) {
    const a = lerp(0.18, Math.PI - 0.18, i / nHub);
    const pIn = arcPoint(14, a, 710 + i, 0.9), pOut = arcPoint(41, a, 720 + i, 1.1);
    addSeg(pIn, pOut, 730 + i, (i & 1) ? 2.0 : -2.0);
    if (i < nHub) {
      const aN = lerp(0.18, Math.PI - 0.18, (i + 1) / nHub);
      const m1 = arcPoint(26, a, 740 + i, 1.0), m2 = arcPoint(26, aN, 741 + i, 1.0);
      addSeg(m1, m2, 742 + i, 3.2);
    }
  }

  // Helper: draw one arched band of crochet loops at radius R (band spans R-5..R+5 with open 8..11 px loop eyes)
  const addLoopBand = (R, nLoops, seedBase) => {
    const a0 = 0.07, a1 = Math.PI - 0.07;
    const innerPts = [], outerPts = [];
    for (let i = 0; i <= nLoops; i++) {
      const a = lerp(a0, a1, i / nLoops);
      innerPts.push(arcPoint(R - 4.5, a, seedBase + i * 3, 1.1));
      outerPts.push(arcPoint(R + 5.0, a, seedBase + i * 3 + 1, 1.1));
    }
    d += absCurve(innerPts, false);
    for (let i = 0; i < nLoops; i++) {
      const a = lerp(a0, a1, (i + 0.5) / nLoops);
      const crest = arcPoint(R + 6.8 + (hash(seedBase + i * 9.1) - 0.5) * 2.2, a, seedBase + i * 5, 0.8);
      d += `M${r1(innerPts[i][0])},${r1(innerPts[i][1])}Q${r1(crest[0])},${r1(crest[1])} ${r1(innerPts[i + 1][0])},${r1(innerPts[i + 1][1])}`;
    }
    d += absCurve(outerPts, false);
  };

  // Helper: draw radial/zigzag ladder of threads between rIn and rOut (generous 11..17 px open holes!)
  const addLadder = (rIn, rOut, nRungs, seedBase, zigzag = true) => {
    const a0 = 0.09, a1 = Math.PI - 0.09;
    for (let i = 0; i <= nRungs; i++) {
      const a = lerp(a0, a1, i / nRungs);
      const p0 = arcPoint(rIn, a, seedBase + i * 2, 1.1);
      const p1 = arcPoint(rOut, a, seedBase + i * 2 + 1, 1.1);
      addSeg(p0, p1, seedBase + i, (hash(seedBase + i * 4.3) - 0.5) * 3.0);
      if (zigzag && i < nRungs && (i & 1) === 0) {
        const aMid = lerp(a0, a1, (i + 0.5) / nRungs);
        const aNext = lerp(a0, a1, (i + 1) / nRungs);
        const pMid = arcPoint((rIn + rOut) * 0.5, aMid, seedBase + i * 7, 1.4);
        const pNext = arcPoint(rIn, aNext, seedBase + i * 2 + 2, 1.1);
        addSeg(p0, pMid, seedBase + i * 9, 1.6);
        addSeg(pMid, pNext, seedBase + i * 9 + 1, -1.6);
      }
    }
  };

  // 4. Three concentric arched bands of loops at radii 45, 80 and 115 + ladders of threads between them
  addLoopBand(45, 9, 750);
  addLadder(50, 74, 15, 780, false);
  addLoopBand(80, 15, 810);
  addLadder(86, 109, 21, 840, true);
  addLoopBand(115, 21, 880);

  // 5. Lower V-pointed crocheted diamond net (from r = 120 down to scalloped point 75,730, open holes 12..18 px)
  const stepN = 21.5;
  const gx0 = 75, gy0 = 712;
  const ux = 0.70, uy = -0.71, vx = -0.70, vy = -0.71;
  const grid = new Map();
  const key = (i, j) => `${i},${j}`;
  for (let i = -2; i <= 10; i++) {
    for (let j = -2; j <= 10; j++) {
      const rawX = gx0 + (i * ux + j * vx) * stepN;
      const rawY = gy0 + (i * uy + j * vy) * stepN;
      const p = jPt(rawX, rawY, 920 + i * 19 + j * 37, 1.8);
      const dist = Math.hypot(p[0] - cx, p[1] - cy);
      if (dist > 118 && p[0] < 130 && p[1] > topY(p[0]) + 4 && inPoly(p[0], p[1], fullPoly)) {
        grid.set(key(i, j), p);
      }
    }
  }
  for (const [k, p] of grid.entries()) {
    const [i, j] = k.split(",").map(Number);
    for (const [ni, nj] of [[i + 1, j], [i, j + 1]]) {
      const q = grid.get(key(ni, nj));
      if (q) addSeg(p, q, 960 + i * 7 + j * 13, (hash(970 + i * 11 + j * 5) - 0.5) * 3.0);
      else {
        // Tie outer net nodes cleanly to the r = 120 band or base border
        const rawX = gx0 + (ni * ux + nj * vx) * stepN;
        const rawY = gy0 + (ni * uy + nj * vy) * stepN;
        const dRaw = Math.hypot(rawX - cx, rawY - cy);
        if (dRaw <= 122 && dRaw > 96) {
          const ang = Math.atan2(rawY - cy, rawX - cx);
          addSeg(p, arcPoint(120, ang, 980 + i + j, 0.8), 981, 0);
        } else if (rawX < 132 && rawY < 732 && rawY > 530) {
          // Connect to nearest scallop base point if close
          let best = null, bestD = 26;
          for (const sb of scBases) {
            const dd = Math.hypot(sb[0] - p[0], sb[1] - p[1]);
            if (dd < bestD) { bestD = dd; best = sb; }
          }
          if (best) addSeg(p, best, 985, 0);
        }
      }
    }
  }

  // 6. Right & left outer scalloped fan lobes (open arched chain rows + ladders between r = 120 and outer edge)
  for (const rFan of [139, 156]) {
    let prev = null;
    const nF = 34;
    for (let i = 0; i <= nF; i++) {
      const a = lerp(0.06, Math.PI - 0.06, i / nF);
      const p = arcPoint(rFan, a, 1020 + rFan + i * 3, 1.5);
      const ok = p[1] > topY(p[0]) + 4 && (p[0] >= 116 || p[0] <= 2) && inPoly(p[0], p[1], fullPoly);
      if (ok) {
        if (prev && Math.hypot(p[0] - prev[0], p[1] - prev[1]) < 24) addSeg(prev, p, 1040 + i, 2.2);
        // Radial ladder rung inward to previous ring
        const pIn = arcPoint(rFan - 18.5, a, 1060 + rFan + i * 3, 1.1);
        if (pIn[1] > topY(pIn[0]) + 2 && inPoly(pIn[0], pIn[1], fullPoly)) addSeg(pIn, p, 1070 + i, 1.5);
        // Connect outer fan nodes to nearest scallop base
        if (rFan === 156 || (i & 1) === 0) {
          let best = null, bestD = 24;
          for (const sb of scBases) {
            const dd = Math.hypot(sb[0] - p[0], sb[1] - p[1]);
            if (dd < bestD) { bestD = dd; best = sb; }
          }
          if (best && (p[0] >= 118 || p[0] <= 2)) addSeg(p, best, 1090 + i, 0);
        }
        prev = p;
      } else {
        prev = null;
      }
    }
  }

  const lid = GR.uid("lac");
  const litCol = tvGlow > 0.05 ? mix(C.laceL, "#f4dfd2", 0.25 * tvGlow) : C.laceL;
  return `<defs><path id="${lid}" d="${d}${picots}"/></defs>`
    + `<use href="#${lid}" fill="none" stroke="${INK}" stroke-width="6.4" stroke-linecap="round" stroke-linejoin="round" transform="translate(3 5)" opacity="0.66"/>`
    + `<use href="#${lid}" fill="none" stroke="#26120c" stroke-width="6.3" stroke-linecap="round" stroke-linejoin="round" opacity="0.80"/>`
    + `<use href="#${lid}" fill="none" stroke="${C.lace}" stroke-width="5.0" stroke-linecap="round" stroke-linejoin="round"/>`
    + `<use href="#${lid}" fill="none" stroke="${litCol}" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" transform="translate(-0.7 -0.8)" opacity="0.88"/>`
    + `<use href="#${lid}" fill="none" stroke="#a67258" stroke-width="1.5" stroke-linecap="round" stroke-dasharray="1.8 6.5" opacity="0.44"/>`;
}

// Room-view lace reuses the exact same thread drawing scaled smaller onto the chair backrest
export function laceDoily(cx, yTop, w, h, { scale = 1, tvGlow = 1, archTop = false } = {}) {
  const sx = w / 294;
  const sy = h / 215;
  const rot = archTop ? 9.5 : 0;
  const flipX = archTop ? -sx : sx;
  const yOff = archTop ? 5 * scale : 0;
  return `<g transform="translate(${r1(cx + (archTop ? 5 * scale : 0))} ${r1(yTop + yOff)}) rotate(${rot}) scale(${r2(flipX)} ${r2(sy)}) translate(-115 -515)">`
    + buildLaceThreads(tvGlow) + `</g>`;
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

// Knotted blunt-end cream tassels along a sloped blanket hem: 9 per side, tied with a knot, 7 wide x 40 long, #d8b394
function drawTasselRow(map, count, lenBase, seed, scale, darkLeft = false) {
  let out = "";
  const w = 7 * scale, hw = w * 0.5;
  for (let i = 0; i < count; i++) {
    const u = clamp((i + 0.5 + (hash(seed + i * 2.3) - 0.5) * 0.16) / count, 0.04, 0.96);
    const p0 = map(u, 0.97);
    const len = (lenBase + (hash(seed + i * 5.7) - 0.5) * 5) * scale;
    const bend = (-2.4 + 4.8 * hash(seed + i * 3.9)) * scale;
    const x0 = p0[0], y0 = p0[1], x1 = x0 + bend, y1 = y0 + len;
    const col = darkLeft && u < 0.45 ? "#a78469" : (i % 3 === 0 ? "#c9a282" : C.creamTass);
    const body = `M${P(x0 - hw * 0.72, y0 + 4.2 * scale)}`
      + `Q${P(x0 - hw * 0.92 + bend * 0.45, y0 + len * 0.55)} ${P(x1 - hw, y1)}`
      + `L${P(x1 - hw * 0.25, y1 + 0.6 * scale)}L${P(x1 + hw * 0.25, y1 - 0.4 * scale)}L${P(x1 + hw, y1)}`
      + `Q${P(x0 + hw * 0.92 + bend * 0.45, y0 + len * 0.55)} ${P(x0 + hw * 0.72, y0 + 4.2 * scale)}Z`;
    const strands = `M${P(x0 - hw * 0.28, y0 + 6 * scale)}Q${P(x0 - hw * 0.30 + bend * 0.45, y0 + len * 0.55)} ${P(x1 - hw * 0.34, y1 - 0.6 * scale)}`
      + `M${P(x0 + hw * 0.28, y0 + 6 * scale)}Q${P(x0 + hw * 0.30 + bend * 0.45, y0 + len * 0.55)} ${P(x1 + hw * 0.34, y1 - 0.6 * scale)}`;
    const knot = ovalD(x0, y0 + 2.4 * scale, 4.1 * scale, 3.1 * scale);
    const cinch = `M${P(x0 - hw * 0.85, y0 + 5.2 * scale)}Q${P(x0, y0 + 6.4 * scale)} ${P(x0 + hw * 0.85, y0 + 5.2 * scale)}`;
    out += `<path d="${body}" fill="${col}" stroke="${INK}" stroke-width="${r1(2.0 * scale)}" stroke-linejoin="round"/>`
      + stroke(strands, C.creamD, 0.95 * scale, 0.62)
      + `<path d="${knot}" fill="${mix(col, C.creamL, 0.28)}" stroke="${INK}" stroke-width="${r1(1.8 * scale)}"/>`
      + stroke(cinch, INK, 1.45 * scale, 0.88);
  }
  return out;
}

// Softly pleated oatmeal-knit folk throw blanket with crisp 8-pointed Nordic stars (#7d1a22) & 9 knotted blunt tassels a side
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
  const rearSvg = drawTasselRow(rMap, 9, 40, 401, scale, true)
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
  const frontSvg = drawTasselRow(fMap, 9, 40, 509, scale, false)
    + inked(frontD, C.cream, 3.4 * scale,
      `<defs>${fPleats.def}${fTopTv.def}</defs>` + stroke(fKnit, C.creamS, 1.2 * scale, 0.62) + stroke(fPurl, C.creamD, 1.55 * scale, 0.74)
      + folkStar(fMap, 0.58, 0.24, 0.33, 0.15, scale) + folkStar(fMap, 0.50, 0.62, 0.35, 0.17, scale) + folkStar(fMap, 0.14, 0.36, 0.24, 0.12, scale)
      + fill(fMotifs, C.red, 0.94) + stroke(fMotifs, INK, 0.9 * scale, 0.55)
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
  const spCfg = { sprigId: sym.id, sprigIdS: sym.idS, sprigW: 30 * scale, sprigH: 62 * scale, pitchX: 56 * scale, pitchY: 48 * scale, scale, napDens: 0.72 };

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

  // Warm parchment thread-drawn crocheted lace antimacassar (same drawing as close view, made smaller)
  back += clipTo(backD, laceDoily(...pt(382, 314), 160 * scale, 118 * scale, { scale, tvGlow, archTop: true }))
    + stroke(absCurve([pt(276, 314), pt(372, 312), pt(454, 342)], false), INK, 3.0 * scale, 0.88);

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

  // Six curved bands of parallel strokes following the cushion's front (J3 point 4: NO crossing hairs;
  // each band 8..14 wide, 12..20 parallel strokes 1.5 wide, 20..45 long, #838dad, opacity .75, thinning left after 110 px)
  const seatLightBands = (bands, seedBase) => {
    if (tvGlow <= 0.02) return "";
    let dAll = "";
    const qPt = (p0, p1, p2, u) => {
      const m = 1 - u;
      return [m * m * p0[0] + 2 * m * u * p1[0] + u * u * p2[0], m * m * p0[1] + 2 * m * u * p1[1] + u * u * p2[1]];
    };
    const qNorm = (p0, p1, p2, u) => {
      const tx = 2 * (1 - u) * (p1[0] - p0[0]) + 2 * u * (p2[0] - p1[0]);
      const ty = 2 * (1 - u) * (p1[1] - p0[1]) + 2 * u * (p2[1] - p1[1]);
      const L = Math.hypot(tx, ty) || 1;
      return [-ty / L, tx / L];
    };
    for (let bi = 0; bi < bands.length; bi++) {
      const { pts: [p0, p1, p2], width, count } = bands[bi];
      const bw = width * scale;
      const arcL = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) + Math.hypot(p2[0] - p1[0], p2[1] - p1[1]);
      const thinAt = 110 * scale;
      for (let i = 0; i < count; i++) {
        const k = seedBase + bi * 131.7 + i * 23.9;
        const len = (20 + 25 * hash(k + 1.3)) * scale;
        // Dense within 0..110 px from the right edge; only sparse tail strokes continue past 110 px
        const isTail = i >= Math.round(count * 0.78);
        const d0 = isTail
          ? lerp(thinAt - 18 * scale, Math.max(thinAt, arcL - len), hash(k + 2.9))
          : lerp(0, Math.max(8 * scale, thinAt - len * 0.45), Math.pow(hash(k + 2.9), 1.15));
        const d1 = Math.min(arcL, d0 + len);
        const dM = (d0 + d1) * 0.5;
        const u0 = clamp(d0 / arcL, 0, 1), uM = clamp(dM / arcL, 0, 1), u1 = clamp(d1 / arcL, 0, 1);
        const lane = ((i + 0.5) / count - 0.5) + (hash(k + 5.1) - 0.5) * 0.22;
        const off = clamp(lane, -0.5, 0.5) * bw;
        const a0 = qPt(p0, p1, p2, u0), n0 = qNorm(p0, p1, p2, u0);
        const aM = qPt(p0, p1, p2, uM), nM = qNorm(p0, p1, p2, uM);
        const a1 = qPt(p0, p1, p2, u1), n1 = qNorm(p0, p1, p2, u1);
        const sx = a0[0] + n0[0] * off, sy = a0[1] + n0[1] * off;
        const mx = aM[0] + nM[0] * off, my = aM[1] + nM[1] * off;
        const ex = a1[0] + n1[0] * off, ey = a1[1] + n1[1] * off;
        const qx = 2 * mx - 0.5 * (sx + ex), qy = 2 * my - 0.5 * (sy + ey);
        dAll += `M${r1(sx)},${r1(sy)}Q${r1(qx)},${r1(qy)} ${r1(ex)},${r1(ey)}`;
      }
    }
    return `<path d="${dAll}" fill="none" stroke="#838dad" stroke-width="${r1(1.5 * scale)}" stroke-linecap="round" opacity="${r2(clamp(0.75 * tvGlow, 0, 0.75))}"/>`;
  };

  // Lower base apron (D6-F7, 538..704, 706..822): cloth #653d2f with 3 curved parallel stroke bands
  const apron = [pt(368, 728), pt(538, 738), pt(704, 706), pt(698, 770), pt(538, 822), pt(356, 794)];
  const apronD = absCurve(apron);
  const apCloth = linGrad(...pt(704, 740), ...pt(520, 788), [[0, "#653d2f", 0.95], [0.58, "#653d2f", 0.72], [0.85, C.velvetM, 0.35], [1, C.velvetD, 0.55]]);
  const apCrev = linGrad(...pt(620, 712), ...pt(624, 748), [[0, C.velvetD, 0.68], [0.55, C.velvetD, 0.20], [1, C.velvetD, 0]]);
  const apronBands = [
    { pts: [pt(702, 722), pt(634, 742), pt(546, 762)], width: 12, count: 16 },
    { pts: [pt(700, 746), pt(632, 768), pt(546, 788)], width: 13, count: 18 },
    { pts: [pt(697, 767), pt(628, 792), pt(544, 812)], width: 10, count: 14 },
  ];
  back += inked(apronD, C.velvetM, 3.6 * scale)
    + clipTo(apronD, `<defs>${apCloth.def}${apCrev.def}</defs><path d="${apronD}" fill="url(#${apCloth.id})"/>`)
    + velvetDamask(apronD, [pt(532, 738), pt(704, 706), pt(698, 770), pt(536, 820)], { ...spCfg, seed: 331, darkAmt: 0.28, strokeDir: "u" })
    + clipTo(apronD, `<path d="${apronD}" fill="url(#${apCrev.id})"/>`
      + seatLightBands(apronBands, 711)
      + tvEdgeRim([pt(701, 708), pt(695, 768), pt(624, 794)], 3.2 * scale, tvGlow, 0.66))
    + stroke(apronD, INK, 3.4 * scale)
    + pipedSeam([pt(536, 820), pt(622, 796), pt(698, 770)], 2.8 * scale);

  // Plump boxed seat cushion (D5-F6, 540..712, 640..740): #653d2f cloth with 3 curved parallel stroke bands
  const seatTop = [pt(418, 636), pt(564, 626), pt(708, 648), pt(544, 678)];
  const seatTopD = absCurve(seatTop);
  const seatBox = [pt(540, 676), pt(710, 648), pt(712, 698), pt(540, 740), pt(364, 714), pt(364, 662)];
  const seatBoxD = absCurve(seatBox);
  const stCloth = linGrad(...pt(708, 650), ...pt(510, 656), [[0, "#653d2f", 0.96], [0.62, "#653d2f", 0.78], [1, C.velvetD, 0.34]]);
  const sbCloth = linGrad(...pt(712, 672), ...pt(540, 718), [[0, "#653d2f", 0.96], [0.60, "#653d2f", 0.74], [1, C.velvetD, 0.42]]);
  const seatTopBands = [
    { pts: [pt(706, 647), pt(632, 657), pt(548, 674)], width: 10, count: 15 },
  ];
  const seatBoxBands = [
    { pts: [pt(711, 662), pt(638, 678), pt(548, 698)], width: 13, count: 18 },
    { pts: [pt(711, 687), pt(638, 707), pt(548, 728)], width: 11, count: 16 },
  ];
  back += inked(seatTopD, C.velvetM, 3.4 * scale)
    + clipTo(seatTopD, `<defs>${stCloth.def}</defs><path d="${seatTopD}" fill="url(#${stCloth.id})"/>`)
    + velvetDamask(seatTopD, [pt(476, 630), pt(672, 634), pt(708, 656), pt(542, 678)], { ...spCfg, sprigH: 52 * scale, pitchY: 46 * scale, seed: 335, litSide: "all", darkAmt: 0.18, strokeDir: "u" })
    + clipTo(seatTopD, seatLightBands(seatTopBands, 743) + tvEdgeRim([pt(564, 672), pt(706, 649)], 3.2 * scale, tvGlow, 0.68))
    + stroke(seatTopD, INK, 3.0 * scale)
    + inked(seatBoxD, C.velvetM, 3.6 * scale)
    + clipTo(seatBoxD, `<defs>${sbCloth.def}</defs><path d="${seatBoxD}" fill="url(#${sbCloth.id})"/>`)
    + velvetDamask(seatBoxD, [pt(538, 676), pt(712, 648), pt(712, 700), pt(538, 738)], { ...spCfg, seed: 337, darkAmt: 0.24, strokeDir: "u" })
    + clipTo(seatBoxD, seatLightBands(seatBoxBands, 773) + tvEdgeRim([pt(610, 666), pt(709, 650), pt(710, 697), pt(648, 714)], 3.4 * scale, tvGlow, 0.68))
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

// Right wing TV rim light (C3 #4): NO blurred spots. Crisp band 8..14 px wide (#9cc4f2) along outer edge
// from 797,1180 to 765,1450, its inner side broken into chalk grains of 2..4 px thinning out over 25 px (in single paths).
function drawWingTvLight(tvGlow = 1) {
  if (tvGlow <= 0.02) return "";
  const spine = [
    [755, 1020], [776, 1095], [795, 1180], [800, 1218], [792, 1280],
    [782, 1345], [772, 1405], [762, 1450], [755, 1505], [748, 1565],
  ];
  const sample = (t) => {
    const f = clamp(t, 0, 1) * (spine.length - 1), i = Math.min(spine.length - 2, Math.floor(f)), u = f - i;
    return [lerp(spine[i][0], spine[i + 1][0], u), lerp(spine[i][1], spine[i + 1][1], u)];
  };
  const bandW = (y, k) => {
    const wob = (hash(880 + k * 5.7) - 0.5) * 2.0;
    if (y >= 1180 && y <= 1450) {
      const m = Math.sin(((y - 1180) / 270) * Math.PI);
      return 8.5 + 5.2 * m + wob; // 8 to 14 px wide along 797,1180..765,1450
    }
    if (y < 1180) return lerp(2.5, 8.5, clamp((y - 1020) / 160, 0, 1));
    return lerp(8.5, 2.5, clamp((y - 1450) / 115, 0, 1));
  };
  const outer = [], inner = [], hiInner = [];
  const N = 26;
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    const p = sample(t), pa = sample(Math.max(0, t - 0.03)), pb = sample(Math.min(1, t + 0.03));
    const tx = pb[0] - pa[0], ty = pb[1] - pa[1], L = Math.hypot(tx, ty) || 1;
    // Spine goes down (+y), so inward (left) normal is (-ty/L, tx/L)
    const nx = -ty / L, ny = tx / L;
    const bw = bandW(p[1], i);
    outer.push(p);
    inner.push([p[0] + nx * bw, p[1] + ny * bw]);
    hiInner.push([p[0] + nx * Math.min(3.8, bw * 0.34), p[1] + ny * Math.min(3.8, bw * 0.34)]);
  }
  const bandD = absPoly([...outer, ...inner.slice().reverse()], true);
  const hiD = absPoly([...outer.slice(6, 22), ...hiInner.slice(6, 22).reverse()], true);

  // Chalk grains 2..4 px thinning out over 25 px inward from the inner side of the band, packed into 3 single paths
  let grainsHi = "", grainsLo = "", notches = "";
  const fleck = (gx, gy, r, k) => {
    const rx = r * (0.85 + 0.35 * hash(k + 1.1)), ry = r * (0.80 + 0.40 * hash(k + 2.3));
    const j1 = (hash(k + 3.7) - 0.5) * r * 0.6, j2 = (hash(k + 5.1) - 0.5) * r * 0.6;
    return `M${r1(gx - rx)},${r1(gy + j1)}L${r1(gx + j2)},${r1(gy - ry)}L${r1(gx + rx)},${r1(gy - j1)}L${r1(gx - j2)},${r1(gy + ry)}Z`;
  };
  for (let i = 0; i < 310; i++) {
    // Concentrate heavily along y = 1170..1460 (t = 0.26..0.82), sparser taper outside
    const t = i < 275 ? lerp(0.25, 0.81, hash(901 + i * 7.13)) : lerp(0.10, 0.90, hash(901 + i * 7.13));
    const p = sample(t), pa = sample(Math.max(0, t - 0.03)), pb = sample(Math.min(1, t + 0.03));
    const tx = pb[0] - pa[0], ty = pb[1] - pa[1], L = Math.hypot(tx, ty) || 1;
    const nx = -ty / L, ny = tx / L;
    const bw = bandW(p[1], i * 0.13);
    const u = hash(907 + i * 11.71);
    const dIn = Math.pow(u, 1.75) * 25; // dense near band, thinning out over 25 px
    const gx = p[0] + nx * (bw + dIn - 1.4), gy = p[1] + ny * (bw + dIn - 1.4);
    const rad = 1.0 + 1.0 * hash(919 + i * 5.3); // 2..4 px diameter
    const fl = fleck(gx, gy, rad, 930 + i * 9.7);
    if (dIn < 10.5 && (i % 3) !== 0) grainsHi += fl;
    else grainsLo += fl;
  }
  // Tiny dark velvet chalk-break flecks along the inner border of the band itself
  for (let i = 0; i < 52; i++) {
    const t = lerp(0.26, 0.80, hash(971 + i * 6.3));
    const p = sample(t), pa = sample(Math.max(0, t - 0.03)), pb = sample(Math.min(1, t + 0.03));
    const tx = pb[0] - pa[0], ty = pb[1] - pa[1], L = Math.hypot(tx, ty) || 1;
    const nx = -ty / L, ny = tx / L;
    const bw = bandW(p[1], i);
    const dIn = -2.8 + 4.0 * hash(977 + i * 8.9);
    notches += fleck(p[0] + nx * (bw + dIn), p[1] + ny * (bw + dIn), 1.0 + 0.7 * hash(983 + i * 4.1), 990 + i * 7.1);
  }
  return fill(bandD, C.tvRim, 0.94 * tvGlow)
    + fill(hiD, C.tvRimHi, 0.62 * tvGlow)
    + fill(notches, C.velvetS, 0.56 * tvGlow)
    + fill(grainsHi, C.tvRim, 0.88 * tvGlow)
    + fill(grainsLo, C.tvRim, 0.44 * tvGlow);
}

// Close front-3/4 framing (k1-first-v2 film pixels 1080x1920 = painting x 1.148; shots 1, 2, 14, 27, 34)
export function armchairFrontNear({ tvGlow = 1 } = {}) {
  const sym = buildSprigSymbol();
  // Close-view sprigs: full measured 98x155 big 10-leaf + 65% 7-leaf, free velvet between sprigs as wide as a sprig
  const nearSp = { sprigId: sym.id, sprigIdS: sym.idS, sprigW: 98, sprigH: 155, pitchX: 162, pitchY: 150, scale: 2.0, napDens: 1.2 };

  // ---- BACK LAYER: unified backrest + right wing sweep (no bay!), dark seat recess, left wing, thread lace
  let back = `<defs>${sym.def}</defs>`;

  // 1. Backrest + right wing silhouette (C3 #5: from 453,680 down over 600,860 to 747,1000, NO bay, NO bulge!)
  const backPts = [
    [-40, 514], [0, 510], [130, 508], [260, 533], [387, 567], [453, 680],
    [600, 860], [747, 1000], [797, 1180], [803, 1220], [785, 1345], [765, 1450], [758, 1507],
    [742, 1690], [640, 1710], [-40, 1710],
  ];
  const backD = absCurve(backPts);
  // C3 #2: middle of the back #4a2915, ONLY the top edge catches #8a5220 -> #6a3a17!
  const bkBaseG = linGrad(220, 508, 220, 1680, [
    [0, C.velvetRoll, 1], [0.055, C.velvetL, 1], [0.14, C.velvet, 1], [0.58, C.velvetS, 1], [1, C.velvetD, 1],
  ]);
  const bkTopGlow = linGrad(310, 520, 290, 625, [
    [0, C.velvetRoll, 0.72], [0.42, C.velvetL, 0.34], [1, C.velvet, 0],
  ]);
  const bkShadowL = linGrad(45, 1150, 240, 1150, [[0, "#0b0403", 0.78], [0.50, C.velvetD, 0.28], [1, C.velvetD, 0]]);
  const bkShadowBot = linGrad(330, 1680, 330, 1320, [[0, "#0a0403", 0.88], [0.55, C.velvetD, 0.36], [1, C.velvetD, 0]]);

  // Curved velvet roll strokes along top edge of backrest + subtle textured strokes across middle of back
  const bkTopMap = quadMap([[0, 512], [442, 575], [472, 695], [0, 625]], 0, -14);
  const bkMidMap = quadMap([[18, 610], [560, 680], [620, 1580], [20, 1580]], 12, 0);
  const bkTopStrokes = velvetRollStrokes(bkTopMap, 58, {
    seed: 611, w: 3, lenMin: 15, lenMax: 30, dir: "u", v0: 0.03, v1: 0.56, bend: 6,
    hiCol: C.velvetRoll, midCol: C.velvetL, darkCol: "#34180a", hiOp: 0.62, midOp: 0.44, darkOp: 0.36,
  });
  const bkMidStrokes = velvetRollStrokes(bkMidMap, 85, {
    seed: 619, w: 3, lenMin: 15, lenMax: 28, dir: "v", bend: 4,
    hiCol: "#5c3318", midCol: C.velvet, darkCol: "#32170a", hiOp: 0.38, midOp: 0.32, darkOp: 0.42,
  });

  // Inner crease shadow along right wing inner edge (640,1080 · 600,1290)
  const wrCreasePts = [
    [664, 926], [640, 1080], [600, 1290], [604, 1515], [648, 1705],
    [548, 1685], [520, 1445], [528, 1185], [588, 924],
  ];
  const wrCreaseD = absCurve(wrCreasePts);
  const wrCreaseG = linGrad(632, 1260, 530, 1260, [[0, "#190a05", 0.78], [0.52, C.velvetD, 0.40], [1, C.velvetD, 0]]);

  // Right wing curved cheek (outer edge 747,1000 · 797,1180 · 803,1220 · 765,1450 · 758,1507; inner 640,1080 · 600,1290)
  const wingRCheekPts = [
    [664, 926], [747, 1000], [797, 1180], [803, 1220], [785, 1345], [765, 1450], [758, 1507], [742, 1690],
    [648, 1705], [604, 1515], [600, 1290], [640, 1080],
  ];
  const wingRCheekD = absCurve(wingRCheekPts);
  const wrCheekShd = linGrad(790, 1260, 600, 1280, [
    [0, C.velvetL, 0.16], [0.46, C.velvetS, 0.22], [1, C.velvetD, 0.62],
  ]);

  back += `<defs>${bkBaseG.def}${bkTopGlow.def}${bkShadowL.def}${bkShadowBot.def}${wrCreaseG.def}${wrCheekShd.def}</defs>`
    + inked(backD, `url(#${bkBaseG.id})`, 5.4)
    + clipTo(backD, `<path d="${backD}" fill="url(#${bkTopGlow.id})"/>` + bkMidStrokes + bkTopStrokes)
    + velvetDamask(backD, [[-25, 515], [520, 548], [645, 1665], [-25, 1700]], {
      ...nearSp, seed: 411, darkAmt: 0.36, bowX: 24, strokeDir: "v", uPhase: 0.18, vPhase: 0.68, baseOp: 0.80, sinkLight: 0.08,
    })
    + clipTo(backD,
      `<path d="${backD}" fill="url(#${bkShadowL.id})"/><path d="${backD}" fill="url(#${bkShadowBot.id})"/>`
      + `<path d="${wrCreaseD}" fill="url(#${wrCreaseG.id})"/>`
      + fill(wingRCheekD, C.velvetS, 0.98)
      + velvetDamask(wingRCheekD, [[604, 956], [800, 1000], [760, 1685], [596, 1690]], {
        ...nearSp, pitchX: 158, pitchY: 148, seed: 439, useLight: false, darkAmt: 0.36, bowX: 20, strokeDir: "v", baseOp: 0.82, sinkLight: 0.10,
      })
      + clipTo(wingRCheekD, `<path d="${wingRCheekD}" fill="url(#${wrCheekShd.id})"/>` + drawWingTvLight(tvGlow))
      + stroke(absCurve([[664, 926], [640, 1080], [600, 1290], [604, 1515], [642, 1685]], false), C.velvetD, 6.5, 0.72)
      + stroke(absCurve([[662, 928], [638, 1080], [598, 1290], [602, 1515]], false), INK, 3.0, 0.64))
    + stroke(backD, INK, 5.4)
    + stroke(absCurve([[-24, 513], [0, 510], [130, 508], [260, 533], [387, 567], [453, 680], [600, 860], [747, 1000]], false), C.velvetRoll, 2.4, 0.42);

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
  const wlOutG = linGrad(62, 1200, -18, 1200, [[0, C.velvetL, 0.34], [0.45, C.velvet, 0.08], [1, C.velvetD, 0.48]]);
  const wingLPipePts = [[-6, 809], [0, 813], [53, 933], [64, 1133], [60, 1300], [52, 1510], [44, 1705]];
  back += `<defs>${wlInG.def}${wlOutG.def}</defs>`
    + inked(wingLInnerD, `url(#${wlInG.id})`, 4.8)
    + inked(wingLOuterD, C.velvet, 5.2)
    + velvetDamask(wingLOuterD, [[-34, 804], [64, 835], [52, 1705], [-34, 1705]], {
      ...nearSp, pitchX: 152, pitchY: 148, seed: 421, darkAmt: 0.30, bowX: 10, strokeDir: "v", baseOp: 0.84, sinkLight: 0.10,
    })
    + clipTo(wingLOuterD, `<path d="${wingLOuterD}" fill="url(#${wlOutG.id})"/>`)
    + stroke(wingLOuterD, INK, 4.8)
    + stroke(absCurve(wingLPipePts, false), INK, 18.0, 0.96)
    + stroke(absCurve(wingLPipePts, false), C.velvetL, 12, 0.98)
    + stroke(absCurve(wingLPipePts, false), C.velvetRoll, 4.0, 0.62);

  // 4. Thread-drawn crocheted lace over the back (0,655 over 75,730 to 265,540; bands round 110,515 at r 45, 80, 115)
  back += clipTo(backD, buildLaceThreads(tvGlow));

  // ---- FRONT LAYER: left arm and right arm (rolls #8a5220 with ~60 curved 3 px velvet strokes each)
  // Left arm: top edge 0,1693 to 215,1690, round front face from 133,1693 to 296,1920 with seam line 22 inside its edge
  const armLFullPts = [
    [-36, 1696], [0, 1693], [133, 1693], [215, 1690], [268, 1742], [294, 1835], [296, 1920],
    [296, 1952], [-36, 1952],
  ];
  const armLFullD = absCurve(armLFullPts);
  const armLBaseG = linGrad(110, 1690, 110, 1920, [
    [0, C.velvetRoll, 1], [0.22, C.velvetL, 1], [0.54, C.velvet, 1], [1, C.velvetS, 1],
  ]);
  const armLRightLipG = linGrad(288, 1815, 225, 1845, [
    [0, C.velvetRoll, 0.42], [0.45, C.velvetL, 0.16], [1, C.velvetS, 0],
  ]);
  // Inner oval front face (seam 22 inside outer edge: 124..274 x 1718..1950)
  const armLOvalPts = [
    [138, 1950], [126, 1855], [124, 1796], [136, 1748], [168, 1718], [202, 1714],
    [234, 1736], [256, 1785], [270, 1848], [274, 1950],
  ];
  const armLOvalD = absCurve(armLOvalPts);
  const armLOvalG = linGrad(198, 1714, 198, 1925, [
    [0, C.velvetL, 1], [0.34, C.velvet, 1], [0.78, C.velvetS, 1], [1, "#35190a", 1],
  ]);
  const armLRollMap = quadMap([[-10, 1692], [238, 1694], [286, 1830], [-10, 1815]], 0, -14);
  const armLStrokes = velvetRollStrokes(armLRollMap, 60, {
    seed: 641, w: 3, lenMin: 15, lenMax: 30, dir: "u", v0: 0.04, v1: 0.78, bend: 6,
    hiCol: C.velvetRoll, midCol: C.velvetL, darkCol: "#34180a", hiOp: 0.74, midOp: 0.50, darkOp: 0.44,
  });
  const armLOvalSeam = armLOvalPts.slice(0, 10);

  let front = `<defs>${armLBaseG.def}${armLRightLipG.def}${armLOvalG.def}</defs>`
    + inked(armLFullD, `url(#${armLBaseG.id})`, 5.6)
    + clipTo(armLFullD, `<path d="${armLFullD}" fill="url(#${armLRightLipG.id})"/>` + armLStrokes)
    + velvetDamask(armLFullD, [[-20, 1690], [140, 1690], [135, 1945], [-20, 1945]], {
      ...nearSp, seed: 451, darkAmt: 0.24, bowY: -8, strokeDir: "v", baseOp: 0.88, sinkLight: 0.06,
      explicit: [{ x: 56, y: 1832, sx: 1.02, sy: 1.08, deg: 6 }],
    })
    + fill(armLOvalD, `url(#${armLOvalG.id})`)
    + velvetDamask(armLOvalD, [[122, 1715], [274, 1715], [276, 1950], [122, 1950]], {
      ...nearSp, seed: 461, darkAmt: 0.26, strokeDir: "v", baseOp: 0.90, sinkLight: 0.08,
      // Exact measured sprig from C3 #1: stem 200,1915..193,1790 -> centered at (200, 1838)
      explicit: [{ x: 200, y: 1838, sx: 1.0, sy: 1.0, deg: 0 }],
    })
    + clipTo(armLOvalD, velvetRollStrokes(quadMap([[126, 1716], [268, 1720], [274, 1920], [126, 1920]], 0, -8), 24, {
      seed: 653, w: 3, lenMin: 15, lenMax: 26, dir: "u", v0: 0.04, v1: 0.36, bend: 5,
      hiCol: C.velvetRoll, midCol: C.velvetL, darkCol: "#34180a", hiOp: 0.42, midOp: 0.34, darkOp: 0.36,
    }))
    + stroke(absCurve(armLOvalSeam, false), INK, 7.2, 0.95)
    + stroke(absCurve(armLOvalSeam, false), C.velvetL, 2.0, 0.42)
    + stroke(armLFullD, INK, 5.4);

  // Right arm: 727,1740 · 860,1650 · 1080,1700, front face from 967 on, ~60 curved 3 px velvet strokes on roll
  const armRBodyPts = [
    [727, 1740], [860, 1650], [967, 1662], [1080, 1700], [1114, 1712], [1114, 1952], [718, 1952],
  ];
  const armRBodyD = absCurve(armRBodyPts);
  const armRBaseG = linGrad(900, 1652, 850, 1925, [
    [0, C.velvetRoll, 1], [0.22, C.velvetL, 1], [0.54, C.velvet, 1], [1, C.velvetS, 1],
  ]);
  const armRFacePts = [
    [967, 1662], [1080, 1700], [1114, 1712], [1114, 1952], [948, 1952], [942, 1842], [948, 1742],
  ];
  const armRFaceD = absCurve(armRFacePts);
  const armRFaceG = linGrad(1030, 1678, 975, 1925, [
    [0, C.velvetRoll, 1], [0.24, C.velvetL, 1], [0.60, C.velvet, 1], [1, C.velvetS, 1],
  ]);
  const armRRollMap = quadMap([[730, 1718], [1084, 1686], [1090, 1838], [724, 1845]], 0, -24);
  const armRStrokes = velvetRollStrokes(armRRollMap, 60, {
    seed: 671, w: 3, lenMin: 15, lenMax: 30, dir: "u", v0: 0.04, v1: 0.72, bend: 6,
    hiCol: C.velvetRoll, midCol: C.velvetL, darkCol: "#34180a", hiOp: 0.74, midOp: 0.50, darkOp: 0.44,
  });
  const armRInnerSeam = [[970, 1940], [964, 1845], [968, 1756], [988, 1686], [1078, 1718]];
  const armRFrontRim = [[948, 1945], [942, 1842], [948, 1742], [967, 1662]];

  front += `<defs>${armRBaseG.def}${armRFaceG.def}</defs>`
    + inked(armRBodyD, `url(#${armRBaseG.id})`, 5.4)
    + clipTo(armRBodyD, armRStrokes)
    + velvetDamask(armRBodyD, [[724, 1655], [976, 1658], [958, 1945], [718, 1945]], {
      ...nearSp, pitchX: 158, pitchY: 150, seed: 467, useLight: false, darkAmt: 0.34, bowY: -12, strokeDir: "u", baseOp: 0.86, sinkLight: 0.08,
    })
    + clipTo(armRBodyD, tvEdgeRim([[795, 1694], [860, 1653], [967, 1664]], 7.2, tvGlow, 0.90))
    + stroke(armRBodyD, INK, 5.0)
    + inked(armRFaceD, `url(#${armRFaceG.id})`, 5.4)
    + velvetDamask(armRFaceD, [[942, 1665], [1106, 1705], [1106, 1945], [942, 1945]], {
      ...nearSp, pitchX: 158, pitchY: 155, seed: 479, useLight: false, darkAmt: 0.28, strokeDir: "v", baseOp: 0.86, sinkLight: 0.08,
    })
    + clipTo(armRFaceD, tvEdgeRim([[967, 1665], [1080, 1703]], 7.6, tvGlow, 0.92))
    + stroke(armRFaceD, INK, 5.0)
    + stroke(absCurve(armRInnerSeam, false), INK, 5.6, 0.92)
    + stroke(absCurve(armRInnerSeam, false), C.velvetRoll, 2.0, 0.45)
    + pipedSeam(armRFrontRim, 5.6, C.velvetL, mix(C.goldL, C.tvRim, 0.35 * tvGlow), 0.82);

  return {
    back,
    front,
    at: { seat: [445, 1640], backTop: [220, 520], armL: [140, 1692], armR: [955, 1654] },
  };
}
