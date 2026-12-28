// Job E2: Small things (thread lace doily & basket lace, deeply carved gold wedding frame,
// walnut dresser with matt wood knobs, bowed-twig wicker basket with twisted cord rims,
// rear dining table with 9 soft wedge folds, central sprig + shrinking side vines, distinct plates).
// Matches storyboards/series/legend/green-ribbon/design/ref/s3-room.jpg & design/room/things-ruler.jpg.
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

// Arc-length sampler along an open polyline; returns sampled points & unit tangents
function samplePoly(pts, step) {
  const cum = [0];
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const total = cum[cum.length - 1] || 1;
  const n = Math.max(1, Math.round(total / step));
  const at = (s) => {
    const ss = clamp(s, 0, total);
    let idx = 0;
    while (idx < cum.length - 2 && cum[idx + 1] < ss) idx++;
    const seg = Math.max(1e-4, cum[idx + 1] - cum[idx]);
    const t = (ss - cum[idx]) / seg;
    return [lerp(pts[idx][0], pts[idx + 1][0], t), lerp(pts[idx][1], pts[idx + 1][1], t)];
  };
  const nodes = [];
  for (let i = 0; i <= n; i++) nodes.push(at((i / n) * total));
  return { nodes, total, n };
}

// Compact SVG transform attribute string for <use> (keeps SVG byte size lean)
function tfUse(x, y, ang = 0, sx = 1, sy = sx) {
  let t = `translate(${r1(x)} ${r1(y)})`;
  if (Math.abs(ang) >= 0.6) t += ` rotate(${r1(ang)})`;
  const rsx = Math.round(sx * 100) / 100, rsy = Math.round(sy * 100) / 100;
  if (rsx !== 1 || rsy !== 1) t += rsx === rsy ? ` scale(${rsx})` : ` scale(${rsx} ${rsy})`;
  return t;
}

// Reusable 12 px crocheted scallop <symbol> (open loop arch with hole, 2 px #d3a184 thread, picot)
function makeScallopSym(id, tvGlow = 1) {
  const thCol = "#d3a184";
  const litCol = tvGlow > 0.05 ? mix("#ebd0bc", rimCol(), 0.16 * tvGlow) : "#ebd0bc";
  const loopD = "M-6,0Q0,-1.0 6,0M-6,0C-5.8,7.0 5.8,7.0 6,0M-0.4,7.2L0.4,7.2";
  return `<symbol id="${id}" overflow="visible">`
    + `<path d="${loopD}" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" transform="translate(1.1 1.6)" opacity="0.52"/>`
    + `<path d="${loopD}" fill="none" stroke="#24100a" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" opacity="0.62"/>`
    + `<path d="${loopD}" fill="none" stroke="${thCol}" stroke-width="2.0" stroke-linecap="round" stroke-linejoin="round"/>`
    + `<path d="${loopD}" fill="none" stroke="${litCol}" stroke-width="0.85" stroke-linecap="round" stroke-linejoin="round" transform="translate(-0.3 -0.4)" opacity="0.82"/>`
    + `</symbol>`;
}

// Render a thread path in the 4-pass crochet style (shadow + subtle dark edge + 2 px #d3a184 + lit highlight)
function renderLacePath(d, scale = 1, tvGlow = 1) {
  const pid = GR.uid("lth");
  const litCol = tvGlow > 0.05 ? mix("#ebd0bc", rimCol(), 0.16 * tvGlow) : "#ebd0bc";
  const sw = 2.0 * scale;
  return `<defs><path id="${pid}" d="${d}"/></defs>`
    + `<use href="#${pid}" fill="none" stroke="${INK}" stroke-width="${r1(sw * 1.32)}" stroke-linecap="round" stroke-linejoin="round" transform="translate(${r1(1.2 * scale)} ${r1(1.8 * scale)})" opacity="0.54"/>`
    + `<use href="#${pid}" fill="none" stroke="#24100a" stroke-width="${r1(sw * 1.26)}" stroke-linecap="round" stroke-linejoin="round" opacity="0.62"/>`
    + `<use href="#${pid}" fill="none" stroke="#d3a184" stroke-width="${r1(sw)}" stroke-linecap="round" stroke-linejoin="round"/>`
    + `<use href="#${pid}" fill="none" stroke="${litCol}" stroke-width="${r1(sw * 0.44)}" stroke-linecap="round" stroke-linejoin="round" transform="translate(${r1(-0.3 * scale)} ${r1(-0.4 * scale)})" opacity="0.84"/>`;
}

// Place 12 px scallop <use> symbols along a polyline (outwardSide = +1 for normal (-dy,dx), -1 for (dy,-dx))
function placeScallops(scId, pts, scale = 1, outwardSide = 1) {
  const { nodes, n } = samplePoly(pts, 12 * scale);
  let uses = "";
  for (let i = 0; i < n; i++) {
    const a = nodes[i], b = nodes[i + 1];
    const mx = (a[0] + b[0]) * 0.5, my = (a[1] + b[1]) * 0.5;
    const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
    // Symbol arch opens along +Y; rotate(atan2(dy,dx)) maps +Y to (-dy, dx). Adding 180 maps +Y to (+dy, -dx).
    const ang = Math.atan2(dy, dx) * (180 / Math.PI) + (outwardSide < 0 ? 180 : 0);
    uses += `<use href="#${scId}" transform="${tfUse(mx, my, ang, L / 12, scale)}"/>`;
  }
  return { uses, nodes };
}

// ================================================================
// 1. CROCHETED LACE DOILY (pure 2 px #d3a184 threads, outward 12 px scallops with holes, >=50% open dark)
// ================================================================
export function laceDoily(cx, yTop, w, h, { scale = 1, tvGlow = 1, archTop = false, seed = 201 } = {}) {
  const half = w * 0.5;
  const scId = GR.uid("lcSc");
  const scH = 6.8 * scale;
  const rx = half - 2 * scale, ry = Math.max(12 * scale, h - scH);
  // Softly lobed draped contour (from left to right -> dx > 0 -> normal (-dy, dx) points DOWNWARD/OUTWARD => outwardSide = +1!)
  const edgePts = [];
  const NE = 18;
  for (let i = 0; i <= NE; i++) {
    const u = i / NE;
    const a = lerp(Math.PI, 0, u);
    const lobeWave = Math.sin(u * Math.PI * 3) * 3.8 * scale * Math.sin(a);
    const pointDip = Math.pow(Math.sin(a), 2.2) * 3.2 * scale;
    edgePts.push([cx + Math.cos(a) * rx, yTop + Math.sin(a) * ry + pointDip + lobeWave]);
  }
  const { uses: scUses, nodes: scNodes } = placeScallops(scId, edgePts, scale, 1);

  let d = "";
  const addSeg = (a, b, bow = 0) => {
    if (!bow) { d += `M${P(a[0], a[1])}L${P(b[0], b[1])}`; return; }
    const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
    d += `M${P(a[0], a[1])}Q${P((a[0] + b[0]) * 0.5 - (dy / L) * bow, (a[1] + b[1]) * 0.5 + (dx / L) * bow)} ${P(b[0], b[1])}`;
  };
  const arcPt = (f, a, k = 0) => {
    const u = 1 - a / Math.PI;
    const lobe = Math.sin(u * Math.PI * 3) * 2.8 * scale * Math.sin(a) * f;
    return [
      cx + Math.cos(a) * rx * f + jit(seed + k * 7.3, 0.9 * scale),
      yTop + Math.sin(a) * (ry * f + Math.pow(Math.sin(a), 2.0) * 2.8 * scale * f) + lobe + jit(seed + k * 11.1, 0.7 * scale),
    ];
  };

  if (archTop) {
    const tp = [];
    for (let i = 0; i <= 8; i++) {
      const u = i / 8;
      tp.push([cx - half + w * u, yTop - Math.sin(u * Math.PI) * 5 * scale]);
    }
    d += absCurve(tp, false);
  } else {
    d += `M${P(cx - half, yTop)}L${P(cx + half, yTop)}`;
  }

  // Central openwork rosette (r = 0..0.28)
  const nHub = 6;
  for (let i = 0; i <= nHub; i++) {
    const a = lerp(0.16, Math.PI - 0.16, i / nHub);
    addSeg(arcPt(0.08, a, i + 1), arcPt(0.28, a, i + 20), (i & 1) ? 1.4 * scale : -1.4 * scale);
    if (i < nHub) {
      const aN = lerp(0.16, Math.PI - 0.16, (i + 1) / nHub);
      addSeg(arcPt(0.19, a, i + 40), arcPt(0.19, aN, i + 41), 2.4 * scale);
    }
  }

  // Soft arched crochet loop bands + open diamond/zigzag thread ladders (>=50% dark wood showing through)
  const addBand = (f, nLoops, sb) => {
    const inn = [];
    for (let i = 0; i <= nLoops; i++) inn.push(arcPt(f - 0.04, lerp(0.06, Math.PI - 0.06, i / nLoops), sb + i * 2));
    d += absCurve(inn, false);
    for (let i = 0; i < nLoops; i++) {
      const aM = lerp(0.06, Math.PI - 0.06, (i + 0.5) / nLoops);
      const cr = arcPt(f + 0.085, aM, sb + 90 + i);
      d += `M${P(inn[i][0], inn[i][1])}Q${P(cr[0], cr[1])} ${P(inn[i + 1][0], inn[i + 1][1])}`;
    }
  };
  const addLadder = (f0, f1, nR, sb, zig = true) => {
    for (let i = 0; i <= nR; i++) {
      const a = lerp(0.08, Math.PI - 0.08, i / nR);
      const p0 = arcPt(f0, a, sb + i * 2), p1 = arcPt(f1, a, sb + i * 2 + 1);
      addSeg(p0, p1, jit(sb + i, 1.1 * scale));
      if (zig && i < nR && (i & 1) === 0) {
        const aM = lerp(0.08, Math.PI - 0.08, (i + 0.5) / nR);
        const aN = lerp(0.08, Math.PI - 0.08, (i + 1) / nR);
        const pm = arcPt((f0 + f1) * 0.5, aM, sb + 70 + i);
        addSeg(p0, pm, 1.0 * scale);
        addSeg(pm, arcPt(f0, aN, sb + i * 2 + 2), -1.0 * scale);
      }
    }
  };

  addBand(0.35, 7, 120);
  addLadder(0.41, 0.58, 11, 180, true);
  addBand(0.64, 11, 240);
  addLadder(0.70, 0.87, 15, 300, true);
  for (let i = 1; i < scNodes.length - 1; i++) {
    const nd = scNodes[i];
    const ang = Math.atan2((nd[1] - yTop) / ry, (nd[0] - cx) / rx);
    addSeg(arcPt(0.86, clamp(ang, 0.08, Math.PI - 0.08), 380 + i), nd, 0);
  }

  return `<defs>${makeScallopSym(scId, tvGlow)}</defs>` + renderLacePath(d, scale, tvGlow) + scUses;
}

// ================================================================
// 2. CARVED GOLD WEDDING FRAME (11 curled leaves/side breaking outer line, 3 open scrolls/corner,
//    7-leaf shell crown 75..130, 268..295, gold #b06a1c / #e0a040 / #4d2609, open-eyed couple)
// ================================================================
export function weddingFrame({ x = 25, y = 264, w = 162, h = 191, scale = 1, tvGlow = 1, photoFaces = "" } = {}) {
  const TL = [x + w * 0.019, y + h * 0.084]; // 28, 280
  const TR = [x + w * 0.821, y + h * 0.136]; // 158, 290
  const BR = [x + w * 0.988, y + h * 0.984]; // 185, 452
  const BL = [x + w * 0.204, y + h * 1.000]; // 58, 455
  const qPt = (u, v) => [
    lerp(lerp(TL[0], TR[0], u), lerp(BL[0], BR[0], u), v),
    lerp(lerp(TL[1], TR[1], u), lerp(BL[1], BR[1], u), v),
  ];
  const F = (px, py) => [x + (px - 25) * (w / 162), y + (py - 264) * (h / 191)];

  const G_MID = "#b06a1c", G_LIT = "#e0a040", G_DEP = "#4d2609", G_HI = "#f4c86e";
  const G_RIM = mix(G_HI, rimCol(), 0.42 * tvGlow);

  // Reusable thick overlapping carved baroque S-leaf (12 long, spans full rail & breaks outer line) + sculpted 3-scroll corner
  const leafId = GR.uid("frLf");
  const cornId = GR.uid("frCor");
  const defs = `<defs>`
    + `<symbol id="${leafId}" overflow="visible">`
    + `<path d="M-7.2,8.2C-7.6,2.2 -5.8,-4.8 -1.4,-5.6C2.8,-6.2 6.0,-2.8 6.8,1.2C7.4,4.2 6.4,8.0 4.4,8.6C1.4,9.2 -3.6,9.2 -7.2,8.2Z" fill="${G_MID}" stroke="${INK}" stroke-width="1.65" stroke-linejoin="round"/>`
    + `<path d="M-4.6,6.8C-4.8,1.6 -2.2,-1.6 1.4,-0.6C3.8,0.0 4.4,3.2 2.4,5.4C0.8,3.6 -1.4,4.2 -4.6,6.8Z" fill="${G_DEP}"/>`
    + `<path d="M-5.2,3.4C-4.6,-2.2 -1.2,-4.4 2.6,-3.0C4.6,-2.2 5.2,0.4 4.4,3.4" fill="none" stroke="${G_LIT}" stroke-width="2.1" stroke-linecap="round"/>`
    + `<path d="M-2.6,-2.6C0.0,-4.0 2.6,-3.4 4.0,-1.4" fill="none" stroke="${G_HI}" stroke-width="0.95" stroke-linecap="round" opacity="0.86"/>`
    + `</symbol>`
    + `<symbol id="${cornId}" overflow="visible">`
    // Three thick sculpted open baroque scrolls integrated tightly into each corner
    + `<path d="M-4,15C-10,14 -14,9 -12,2C-13,-5 -12,-11 -7,-13C-2,-15 3,-11 5,-9C10,-12 15,-8 14,-2C14,3 9,6 4,4L-4,15Z" fill="${G_DEP}" stroke="${INK}" stroke-width="2.0" stroke-linejoin="round"/>`
    + `<path d="M1,1C-5,-2 -11,-7 -8,-12C-4,-16 3,-12 2,-6C1,-3 -3,-3 -4,-6" fill="none" stroke="${INK}" stroke-width="6.0" stroke-linecap="round"/>`
    + `<path d="M1,1C-5,-2 -11,-7 -8,-12C-4,-16 3,-12 2,-6C1,-3 -3,-3 -4,-6" fill="none" stroke="${G_MID}" stroke-width="3.8" stroke-linecap="round"/>`
    + `<path d="M-8,-9C-8,-13 -2,-15 1,-11" fill="none" stroke="${G_LIT}" stroke-width="1.6" stroke-linecap="round"/>`
    + `<path d="M2,-1C6,-6 12,-9 14,-4C15,1 10,4 6,2C5,0 6,-3 9,-3" fill="none" stroke="${INK}" stroke-width="5.2" stroke-linecap="round"/>`
    + `<path d="M2,-1C6,-6 12,-9 14,-4C15,1 10,4 6,2C5,0 6,-3 9,-3" fill="none" stroke="${G_MID}" stroke-width="3.2" stroke-linecap="round"/>`
    + `<path d="M6,-5C10,-8 13,-7 14,-3" fill="none" stroke="${G_LIT}" stroke-width="1.4" stroke-linecap="round"/>`
    + `<path d="M-1,2C-6,6 -10,12 -5,14C0,16 4,11 2,6C0,4 -3,5 -3,8" fill="none" stroke="${INK}" stroke-width="5.2" stroke-linecap="round"/>`
    + `<path d="M-1,2C-6,6 -10,12 -5,14C0,16 4,11 2,6C0,4 -3,5 -3,8" fill="none" stroke="${G_MID}" stroke-width="3.2" stroke-linecap="round"/>`
    + `<path d="M-6,6C-8,10 -7,13 -4,14" fill="none" stroke="${G_LIT}" stroke-width="1.4" stroke-linecap="round"/>`
    + `<circle cx="-3.6" cy="-6.8" r="1.4" fill="${G_DEP}"/><circle cx="9.2" cy="-2.8" r="1.3" fill="${G_DEP}"/><circle cx="-3.2" cy="8.8" r="1.3" fill="${G_DEP}"/>`
    + `</symbol></defs>`;

  const bu = 14 * scale / (w * 0.80), bv = 14 * scale / (h * 0.90);
  const innPts = [qPt(bu, bv), qPt(1 - bu, bv), qPt(1 - bu, 1 - bv), qPt(bu, 1 - bv)];
  const innD = absPoly(innPts);
  const railD = absPoly([TL, TR, BR, BL]);
  const midPts = [qPt(bu * 0.52, bv * 0.52), qPt(1 - bu * 0.52, bv * 0.52), qPt(1 - bu * 0.52, 1 - bv * 0.52), qPt(bu * 0.52, 1 - bv * 0.52)];

  const depthSide = absPoly([[TL[0] - 8 * scale, TL[1] + 2 * scale], TL, BL, [BL[0] - 9 * scale, BL[1] + 2 * scale]]);
  const wallShadow = absPoly([[TL[0] - 13 * scale, TL[1] + 7 * scale], TR, [BR[0] + 6 * scale, BR[1] + 5 * scale], [BL[0] - 12 * scale, BL[1] + 5 * scale]]);

  // Place 11 thick curled 12-long carved leaves along every side, overlapping full rail & breaking outer edge!
  let carvings = "";
  const placeSide = (a, b, count, flipOut = 1, skipMid = false) => {
    const ang = Math.atan2(b[1] - a[1], b[0] - a[0]) * (180 / Math.PI);
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const sx = (L / count / 11.2);
    for (let i = 0; i < count; i++) {
      if (skipMid && i >= 4 && i <= 7) continue;
      const t = (i + 0.5) / count;
      const px = lerp(a[0], b[0], t), py = lerp(a[1], b[1], t);
      const flipX = i >= count * 0.5 ? -1 : 1;
      carvings += `<use href="#${leafId}" transform="${tfUse(px, py, ang, sx * flipX, scale * flipOut)}"/>`;
    }
  };
  placeSide(qPt(0.06, 0.035), qPt(0.94, 0.035), 11, 1, true);
  placeSide(qPt(0.06, 0.965), qPt(0.94, 0.965), 11, -1, false);
  placeSide(qPt(0.035, 0.06), qPt(0.035, 0.94), 11, -1, false);
  placeSide(qPt(0.965, 0.06), qPt(0.965, 0.94), 11, 1, false);

  // Three sculpted open scrolls at every corner
  const cS = 0.80 * scale;
  carvings += `<use href="#${cornId}" transform="${tfUse(TL[0] + 4 * scale, TL[1] + 4 * scale, 6, cS)}"/>`
    + `<use href="#${cornId}" transform="${tfUse(TR[0] - 3 * scale, TR[1] + 4 * scale, 95, cS)}"/>`
    + `<use href="#${cornId}" transform="${tfUse(BR[0] - 4 * scale, BR[1] - 4 * scale, 184, cS)}"/>`
    + `<use href="#${cornId}" transform="${tfUse(BL[0] + 5 * scale, BL[1] - 4 * scale, -82, cS)}"/>`;

  // Crown in the middle 75..130, 268..295: lush plump shell of 7 fluted leaves with thick carved scroll left and right
  const crC = F(98, 293);
  const crAng = Math.atan2(TR[1] - TL[1], TR[0] - TL[0]) * (180 / Math.PI);
  let shellLeaves = "";
  const fanSpec = [
    [-58, 17.0, 5.4], [-39, 20.5, 5.8], [-19, 23.2, 6.2],
    [0, 25.0, 6.5],
    [19, 23.2, 6.2], [39, 20.5, 5.8], [58, 17.0, 5.4],
  ];
  for (const [deg, len, wid] of fanSpec) {
    const a = (deg - 90) * (Math.PI / 180);
    const ux = Math.cos(a), uy = Math.sin(a), nx = -uy, ny = ux;
    const tip = [ux * len, uy * len];
    const l1 = [ux * len * 0.62 + nx * wid, uy * len * 0.62 + ny * wid];
    const r1p = [ux * len * 0.62 - nx * wid, uy * len * 0.62 - ny * wid];
    const lfD = `M${P(nx * wid * 0.42, ny * wid * 0.42)}Q${P(...l1)} ${P(...tip)}Q${P(...r1p)} ${P(-nx * wid * 0.42, -ny * wid * 0.42)}Z`;
    shellLeaves += `<path d="${lfD}" fill="${G_MID}" stroke="${INK}" stroke-width="1.65" stroke-linejoin="round"/>`
      + `<path d="M0,0L${P(ux * len * 0.78, uy * len * 0.78)}" fill="none" stroke="${G_DEP}" stroke-width="1.4" opacity="0.85"/>`
      + `<path d="M${P(ux * len * 0.25 - nx * wid * 0.26, uy * len * 0.25 - ny * wid * 0.26)}Q${P(ux * len * 0.65 - nx * wid * 0.22, uy * len * 0.65 - ny * wid * 0.22)} ${P(ux * len * 0.88, uy * len * 0.88)}" fill="none" stroke="${G_LIT}" stroke-width="1.85" stroke-linecap="round"/>`;
  }
  const crownScroll = (dir) =>
    `<path d="M${dir * 10},2C${dir * 15},-9 ${dir * 27},-10 ${dir * 28},-1C${dir * 28},6 ${dir * 20},7 ${dir * 18},2C${dir * 17},-1 ${dir * 20},-3 ${dir * 22},-1" fill="none" stroke="${INK}" stroke-width="5.8" stroke-linecap="round"/>`
    + `<path d="M${dir * 10},2C${dir * 15},-9 ${dir * 27},-10 ${dir * 28},-1C${dir * 28},6 ${dir * 20},7 ${dir * 18},2C${dir * 17},-1 ${dir * 20},-3 ${dir * 22},-1" fill="none" stroke="${G_MID}" stroke-width="3.6" stroke-linecap="round"/>`
    + `<path d="M${dir * 14},-4C${dir * 19},-9 ${dir * 25},-8 ${dir * 27},-2" fill="none" stroke="${G_LIT}" stroke-width="1.6" stroke-linecap="round"/>`
    + `<circle cx="${dir * 21.8}" cy="-0.4" r="1.5" fill="${G_DEP}"/>`;
  const crownSvg = `<g transform="${tfUse(crC[0], crC[1], crAng, scale)}">`
    + crownScroll(-1) + crownScroll(1) + shellLeaves
    + `<path d="M-12,3Q0,-5 12,3Q0,7 -12,3Z" fill="${G_DEP}" stroke="${INK}" stroke-width="1.5"/>`
    + `<path d="M-8,1Q0,-3 8,1" fill="none" stroke="${G_LIT}" stroke-width="1.6" stroke-linecap="round"/>`
    + `</g>`;

  // Vintage sepia-warm wedding photograph: Jack & red-haired Nell, OPEN small dark eyes with brows,
  // veil, bare neck, white bouquet with ONE long green ribbon (#1f5a48) running down out of picture
  const pPt = (u, v) => qPt(lerp(bu, 1 - bu, u), lerp(bv, 1 - bv, v));
  const bgCol = mix(M.walnut, M.linenS, 0.22);
  const bgDark = mix(M.walnutD, E.black, 0.56);
  const skinJ = mix(M.linenS, M.jackSkin, 0.42);
  const skinN = mix(M.linenS, M.jackSkin, 0.26);
  const gownCol = mix(M.linenS, M.chairL, 0.14);
  const gownHi = mix(M.linen, M.chairL, 0.10);
  const gownSh = mix(M.walnut, M.linenS, 0.36);
  const nellRed = "#8e341c", nellRedS = "#4f1a0d", nellRedL = "#c45b32";

  let portrait = `<path d="${innD}" fill="${bgCol}"/>`
    + fill(ovalD(...pPt(0.50, 0.45), w * 0.38, h * 0.38), mix(bgCol, M.linenS, 0.20), 0.44)
    + fill(absPoly([pPt(0, 0), pPt(1, 0), pPt(1, 0.24), pPt(0, 0.24)]), bgDark, 0.58)
    + fill(absPoly([pPt(0, 0), pPt(0.16, 0), pPt(0.16, 1), pPt(0, 1)]), bgDark, 0.42)
    + fill(absPoly([pPt(0.84, 0), pPt(1, 0), pPt(1, 1), pPt(0.84, 1)]), bgDark, 0.40);

  // Small, dark, expressive open eyes with delicate brows (vintage illustration look, no big staring whites)
  const openEye = (ep, rx, ry, browDy) => {
    const [ex, ey] = ep;
    return fill(ovalD(ex, ey, rx * 1.15, ry * 0.85), gownHi, 0.65)
      + fill(ovalD(ex, ey, rx, ry), INK, 0.98)
      + fill(ovalD(ex + rx * 0.28, ey - ry * 0.28, rx * 0.32, ry * 0.32), "#f5e8dc", 0.72)
      + stroke(`M${P(ex - rx * 1.45, ey - ry * 0.45)}Q${P(ex, ey - ry * 1.25)} ${P(ex + rx * 1.45, ey - ry * 0.30)}`, INK, 0.85 * scale, 0.95)
      + stroke(`M${P(ex - rx * 1.65, ey - browDy)}Q${P(ex, ey - browDy - 1.1 * scale)} ${P(ex + rx * 1.65, ey - browDy + 0.3 * scale)}`, INK, 1.0 * scale, 0.92);
  };

  if (photoFaces) {
    portrait += photoFaces;
  } else {
    // JACK (left: vintage 1960s groom, refined jaw & combed dark hair, open small dark eyes & brows)
    const jSuit = absCurve([
      pPt(-0.02, 1.04), pPt(0.06, 0.58), pPt(0.22, 0.48), pPt(0.39, 0.45),
      pPt(0.55, 0.52), pPt(0.57, 0.78), pPt(0.54, 1.04),
    ]);
    const jShirt = absPoly([pPt(0.31, 0.46), pPt(0.45, 0.46), pPt(0.40, 0.69), pPt(0.35, 0.69)]);
    const jTie = absPoly([pPt(0.365, 0.48), pPt(0.40, 0.48), pPt(0.41, 0.68), pPt(0.38, 0.71), pPt(0.355, 0.68)]);
    const jHead = absCurve([
      pPt(0.29, 0.27), pPt(0.33, 0.17), pPt(0.45, 0.18), pPt(0.48, 0.29),
      pPt(0.45, 0.39), pPt(0.38, 0.44), pPt(0.31, 0.39),
    ]);
    const jHair = absCurve([
      pPt(0.28, 0.31), pPt(0.27, 0.19), pPt(0.35, 0.13), pPt(0.46, 0.15),
      pPt(0.50, 0.25), pPt(0.47, 0.27), pPt(0.42, 0.21), pPt(0.32, 0.23),
    ]);
    portrait += inked(jSuit, "#1f1c1d", 1.4 * scale,
      stroke(absPoly([pPt(0.28, 0.49), pPt(0.36, 0.70), pPt(0.46, 0.49)], false), "#484244", 1.3 * scale, 0.75)
      + stroke(`M${P(...pPt(0.20, 0.62))}L${P(...pPt(0.16, 0.98))}`, "#443e40", 1.1 * scale, 0.48)
      + fill(absPoly([pPt(0.18, 0.66), pPt(0.25, 0.66), pPt(0.24, 0.69), pPt(0.18, 0.69)]), gownCol, 0.85))
      + fill(jShirt, gownHi, 0.92) + fill(jTie, E.black, 0.96)
      + fill(absPoly([pPt(0.34, 0.40), pPt(0.42, 0.40), pPt(0.43, 0.48), pPt(0.33, 0.48)]), mix(skinJ, INK, 0.18), 1)
      + inked(jHead, skinJ, 1.2 * scale,
        fill(absPoly([pPt(0.29, 0.18), pPt(0.34, 0.18), pPt(0.34, 0.44), pPt(0.29, 0.44)]), mix(skinJ, INK, 0.18), 0.36))
      + inked(jHair, "#221815", 1.1 * scale, stroke(absPoly([pPt(0.32, 0.17), pPt(0.43, 0.18)], false), "#57443b", 1.0 * scale, 0.62))
      + openEye(pPt(0.355, 0.292), 1.1 * scale, 1.25 * scale, 3.2 * scale)
      + openEye(pPt(0.428, 0.296), 1.1 * scale, 1.25 * scale, 3.2 * scale)
      + stroke(`M${P(...pPt(0.395, 0.305))}Q${P(...pPt(0.404, 0.335))} ${P(...pPt(0.388, 0.348))}M${P(...pPt(0.360, 0.382))}Q${P(...pPt(0.392, 0.398))} ${P(...pPt(0.424, 0.378))}`, INK, 0.9 * scale, 0.86);

    // NELL (right: leaning gently beside Jack, textured RED hair with strands, sheer veil, BARE neck, small dark open eyes)
    const veilBack = absCurve([pPt(0.56, 0.25), pPt(0.76, 0.24), pPt(0.92, 0.48), pPt(0.96, 0.88), pPt(0.52, 0.84)]);
    const nHairBack = absCurve([
      pPt(0.55, 0.35), pPt(0.65, 0.26), pPt(0.79, 0.30), pPt(0.84, 0.49),
      pPt(0.81, 0.60), pPt(0.56, 0.58), pPt(0.53, 0.45),
    ]);
    const nDress = absCurve([
      pPt(0.48, 1.04), pPt(0.52, 0.66), pPt(0.60, 0.60), pPt(0.76, 0.61),
      pPt(0.88, 0.74), pPt(0.93, 1.04),
    ]);
    const nNeck = absPoly([pPt(0.62, 0.48), pPt(0.71, 0.48), pPt(0.73, 0.62), pPt(0.60, 0.62)]);
    const nHead = absCurve([
      pPt(0.57, 0.38), pPt(0.62, 0.29), pPt(0.72, 0.30), pPt(0.76, 0.40),
      pPt(0.73, 0.49), pPt(0.66, 0.52), pPt(0.59, 0.48),
    ]);
    const nHairTop = absCurve([
      pPt(0.56, 0.41), pPt(0.57, 0.30), pPt(0.67, 0.26), pPt(0.77, 0.31),
      pPt(0.78, 0.44), pPt(0.73, 0.37), pPt(0.67, 0.33), pPt(0.60, 0.36),
    ]);
    portrait += fill(veilBack, gownCol, 0.56)
      + stroke(absCurve([pPt(0.76, 0.26), pPt(0.90, 0.49), pPt(0.93, 0.84)], false), gownHi, 1.3 * scale, 0.74)
      + stroke(absCurve([pPt(0.79, 0.32), pPt(0.86, 0.56), pPt(0.88, 0.82)], false), gownSh, 1.0 * scale, 0.55)
      + inked(nHairBack, nellRedS, 1.15 * scale,
        fill(absCurve([pPt(0.59, 0.30), pPt(0.77, 0.33), pPt(0.80, 0.56), pPt(0.58, 0.54)]), nellRed, 0.90)
        + stroke(`M${P(...pPt(0.76, 0.35))}Q${P(...pPt(0.80, 0.46))} ${P(...pPt(0.76, 0.56))}M${P(...pPt(0.57, 0.40))}Q${P(...pPt(0.56, 0.49))} ${P(...pPt(0.59, 0.56))}`, nellRedS, 1.0 * scale, 0.72))
      + inked(nDress, gownCol, 1.3 * scale,
        fill(absPoly([pPt(0.48, 0.61), pPt(0.61, 0.61), pPt(0.57, 1.04), pPt(0.48, 1.04)]), gownSh, 0.36)
        + stroke(absCurve([pPt(0.59, 0.62), pPt(0.67, 0.67), pPt(0.77, 0.62)], false), gownSh, 1.3 * scale, 0.88)
        + stroke(`M${P(...pPt(0.58, 0.73))}L${P(...pPt(0.55, 0.98))}M${P(...pPt(0.79, 0.73))}L${P(...pPt(0.84, 0.98))}`, gownSh, 1.2 * scale, 0.68))
      + fill(nNeck, skinN, 1) // explicitly BARE neck
      + inked(nHead, skinN, 1.15 * scale)
      + inked(nHairTop, nellRed, 1.05 * scale,
        stroke(absCurve([pPt(0.61, 0.30), pPt(0.68, 0.29), pPt(0.75, 0.34)], false), nellRedL, 1.2 * scale, 0.82)
        + stroke(`M${P(...pPt(0.65, 0.27))}Q${P(...pPt(0.62, 0.32))} ${P(...pPt(0.58, 0.38))}M${P(...pPt(0.68, 0.27))}Q${P(...pPt(0.73, 0.32))} ${P(...pPt(0.76, 0.39))}`, nellRedS, 0.9 * scale, 0.70))
      + stroke(absCurve([pPt(0.60, 0.27), pPt(0.67, 0.24), pPt(0.75, 0.28)], false), gownHi, 1.8 * scale, 0.92)
      + openEye(pPt(0.624, 0.392), 1.05 * scale, 1.15 * scale, 2.9 * scale)
      + openEye(pPt(0.692, 0.398), 1.05 * scale, 1.15 * scale, 2.9 * scale)
      + stroke(`M${P(...pPt(0.656, 0.405))}L${P(...pPt(0.654, 0.432))}`, INK, 0.75 * scale, 0.72)
      + stroke(`M${P(...pPt(0.635, 0.456))}Q${P(...pPt(0.662, 0.472))} ${P(...pPt(0.691, 0.454))}`, M.nellLip, 1.1 * scale, 0.88);

    // FULL WHITE BOUQUET + ONE long GREEN ribbon (#1f6b45, 5 px wide) hanging to lower edge of photo (ONLY green in the room!)
    const bq = pPt(0.57, 0.72);
    const blooms = [[-11, 2, 4.6], [11, 1, 4.6], [-6, -7, 4.8], [6, -7, 4.7], [-5, 6, 4.4], [5, 6, 4.4], [0, -1, 5.4], [0, -10, 4.2], [-12, -5, 3.8], [12, -4, 3.8], [0, 8, 4.0]];
    for (const [dx, dy, rr] of blooms) {
      const fx = bq[0] + dx * scale, fy = bq[1] + dy * scale;
      portrait += `<path d="${ovalD(fx, fy, rr * scale, rr * 0.88 * scale)}" fill="${gownHi}" stroke="${INK}" stroke-width="${r1(0.95 * scale)}"/>`
        + stroke(ovalD(fx + 0.3 * scale, fy, rr * 0.45 * scale, rr * 0.4 * scale), gownSh, 0.8 * scale, 0.72);
    }
    const ribA = pPt(0.57, 0.76), ribB = pPt(0.54, 0.85), ribC = pPt(0.60, 0.95), ribD = pPt(0.57, 1.05);
    const hw = 2.5 * scale;
    const ribDPath = `M${P(ribA[0] - hw, ribA[1])}C${P(ribB[0] - hw, ribB[1])} ${P(ribC[0] - hw, ribC[1])} ${P(ribD[0] - hw, ribD[1])}L${P(ribD[0] + hw, ribD[1])}C${P(ribC[0] + hw, ribC[1])} ${P(ribB[0] + hw, ribB[1])} ${P(ribA[0] + hw, ribA[1])}Z`;
    portrait += `<path d="${ribDPath}" fill="#1f6b45" stroke="${INK}" stroke-width="${r1(0.95 * scale)}" stroke-linejoin="round"/>`
      + stroke(`M${P(ribA[0] + 0.7 * scale, ribA[1] + 1 * scale)}C${P(ribB[0] + 0.7 * scale, ribB[1])} ${P(ribC[0] + 0.7 * scale, ribC[1])} ${P(ribD[0] + 0.7 * scale, ribD[1])}`, "#2e8b5c", 1.1 * scale, 0.72);
  }
  portrait += fill(lens(...pPt(0.10, 0.88), ...pPt(0.86, 0.16), 4.5 * scale), E.tvL, 0.11 * tvGlow)
    + fill(lens(...pPt(0.28, 0.92), ...pPt(0.92, 0.34), 2.0 * scale), E.tvL, 0.08 * tvGlow);

  const frameBase = fill(absPoly([TL, TR, innPts[1], innPts[0]]), G_LIT, 0.30)
    + fill(absPoly([innPts[3], innPts[2], BR, BL]), G_DEP, 0.62)
    + fill(absPoly([TL, innPts[0], innPts[3], BL]), G_DEP, 0.44)
    + stroke(absPoly(midPts), G_DEP, 2.2 * scale, 0.88)
    + stroke(innD, G_LIT, 2.2 * scale, 0.78);

  return defs
    + fill(wallShadow, E.black, 0.64)
    + inked(depthSide, G_DEP, 2.4 * scale)
    + inked(railD, G_MID, 2.8 * scale, frameBase, [-1.6 * scale, 1.8 * scale])
    + carvings
    + crownSvg
    + clipTo(innD, portrait)
    + stroke(innD, INK, 2.2 * scale, 0.94)
    + stroke(innD, G_LIT, 1.1 * scale, 0.46)
    + swell([TR, BR], 2.0 * scale, G_RIM, 0.48 * tvGlow);
}

// ================================================================
// 3. WALNUT CHEST OF DRAWERS (dark aged walnut grain, matt wood knobs #7a4526 with one small light,
//    thread crocheted lace doily 85..232, tip 158,512)
// ================================================================
export function walnutDresser({ x0 = -360, x1 = 240, xSide = 264, yTop = 453, yBot = 860, scale = 1, tvGlow = 1 } = {}) {
  const wallDark = mix(M.walnutD, E.black, 0.56);
  const woodMid = mix(M.walnutD, M.walnut, 0.22);
  const woodFace = mix(M.walnutD, M.walnut, 0.30);
  const woodHi = mix(M.walnut, M.walnutL, 0.30);

  // Reusable matt wood brown (#7a4526) turned knob with ONE small light
  const knobId = GR.uid("drKnob");
  const defs = `<defs><symbol id="${knobId}" viewBox="-14 -14 28 28" overflow="visible">`
    + `<path d="${ovalD(-1.5, 2.5, 9.2, 9.2)}" fill="${E.black}" opacity="0.72"/>`
    + `<path d="${ovalD(0, 0, 9.6, 9.6)}" fill="#3e1f10" stroke="${INK}" stroke-width="1.7"/>`
    + `<path d="${ovalD(0.2, -0.2, 8.2, 8.2)}" fill="#7a4526" stroke="${INK}" stroke-width="1.7"/>`
    + `<path d="${ovalD(-1.8, 1.9, 5.7, 5.7)}" fill="#4b2613" opacity="0.58"/>`
    + `<path d="${ovalD(2.4, -2.5, 2.2, 1.7)}" fill="#b87c54" opacity="0.80"/>`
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
    [ySlab + 24 * scale, yRail1 - 6 * scale, yTop + 82 * scale],
    [yRail1 + 6 * scale, yRail2 - 6 * scale, yTop + 167 * scale],
    [yRail2 + 6 * scale, yRail3 - 6 * scale, yTop + 260 * scale],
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
      + stroke(`M${P(dx0 + 3 * scale, dy1 - 2.5 * scale)}L${P(dx1 - 3 * scale, dy1 - 2.5 * scale)}`, E.black, 2.2 * scale, 0.56))
      + stroke(`M${P(xCornerL + 6 * scale, dy1 + 4.5 * scale)}L${P(x1 - 6 * scale, dy1 + 4.5 * scale)}`, woodHi, 1.1 * scale, 0.25)
      + `<use href="#${knobId}" x="-14" y="-14" width="28" height="28" transform="translate(${r1(kx)} ${r1(ky)}) scale(${r1(scale)})"/>`;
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

  // Lace on the drawers: 85,455 to 232,455, tip 158,512 (+ neat horizontal crocheted runner edge under frame left to x=25)
  const laceCx = x1 - 81.5 * scale; // 158.5 (85..232)
  const laceW = 147 * scale;
  const laceY = yTop + 2 * scale;   // 455
  const laceH = 57 * scale;         // tip 512
  let topRunner = `M${P(x1 - 216 * scale, laceY)}L${P(x1 - 155 * scale, laceY)}M${P(x1 - 216 * scale, laceY + 3.2 * scale)}L${P(x1 - 155 * scale, laceY + 3.2 * scale)}`;
  for (let i = 0; i < 8; i++) {
    const rx = lerp(x1 - 213 * scale, x1 - 158 * scale, i / 7);
    topRunner += `M${P(rx, laceY)}L${P(rx + 2 * scale, laceY + 3.2 * scale)}`;
  }

  return defs
    + footL
    + inked(absPoly(sideR), mix(M.walnutD, E.black, 0.64), 2.6 * scale, woodGrain(x1, ySlab + 8 * scale, xSide, yBot - 20 * scale, { n: 6, vert: true, seed: 137, scale }))
    + inked(absPoly(frontPts), woodMid, 3.0 * scale, frontDetail)
    + inked(absPoly(topSlab), mix(M.walnut, M.walnutD, 0.32), 2.8 * scale, topDetail)
    + swell([[xCorniceR + 2 * scale, ySlab - 4 * scale], [xCorniceR + 4 * scale, ySlab + 3 * scale], [xCorniceR, ySlab + 12 * scale]], 1.8 * scale, rimCol(), 0.42 * tvGlow)
    + renderLacePath(topRunner, scale * 0.72, tvGlow)
    + laceDoily(laceCx, laceY, laceW, laceH, { scale, tvGlow, seed: 205 });
}

// ================================================================
// 4. WOVEN WICKER SEWING BASKET (13 upright rows x 28 bowed twigs 18x5, #2a130b cracks,
//    twisted cord top/foot/lid rims, thread lace hanging + small inner lace, reel & scissors, NO bow)
// ================================================================
export function wickerBasket({ x = 77, y = 633, w = 236, h = 315, scale = 1, tvGlow = 1, scissors = true } = {}) {
  const sxB = w / 236, syB = h / 315;
  const B = (px, py) => [x + (px - 77) * sxB, y + (py - 633) * syB];

  const CRACK = "#2a130b", TW_MID = "#8a4a20", TW_TOP = "#b4682f", TW_SH = "#4b2412";
  const TW_R1 = tvGlow > 0.05 ? mix(TW_TOP, "#b7cceb", 0.55 * tvGlow) : TW_TOP;
  const TW_R2 = tvGlow > 0.05 ? mix(TW_TOP, "#d6e6ff", 0.84 * tvGlow) : TW_TOP;

  // 4 bowed-twig <symbol>s (18 x 5, flat bow with both ends diving under, NO black frame) + 3 slanted 9-wide cord twigs + 1 lace scallop
  const twS = GR.uid("twS"), twM = GR.uid("twM"), twR1 = GR.uid("twR1"), twR2 = GR.uid("twR2");
  const cdS = GR.uid("cdS"), cdM = GR.uid("cdM"), cdR = GR.uid("cdR");
  const scId = GR.uid("bkSc");

  const twigSym = (id, bodyC, topC, botC) =>
    `<symbol id="${id}" overflow="visible">`
    + `<path d="M-9.4,0.6C-5.8,-2.6 5.8,-2.6 9.4,0.6C9.4,1.7 8.7,2.3 7.6,2.3C3.6,1.8 -3.6,1.8 -7.6,2.3C-8.7,2.3 -9.4,1.7 -9.4,0.6Z" fill="${bodyC}"/>`
    + `<path d="M-9.4,0.6C-8.4,-0.2 -7.4,-0.6 -6.6,-0.7L-6.9,2.1C-8.0,2.3 -9.1,1.9 -9.4,0.6ZM9.4,0.6C8.4,-0.2 7.4,-0.6 6.6,-0.7L6.9,2.1C8.0,2.3 9.1,1.9 9.4,0.6Z" fill="${CRACK}" opacity="0.48"/>`
    + `<path d="M-7.0,-0.2C-3.4,-2.1 3.4,-2.1 7.0,-0.2" fill="none" stroke="${topC}" stroke-width="1.4" stroke-linecap="round"/>`
    + `<path d="M-6.6,1.6C-2.5,1.2 2.5,1.2 6.6,1.6" fill="none" stroke="${botC}" stroke-width="0.85" stroke-linecap="round" opacity="0.58"/>`
    + `</symbol>`;

  const cordSym = (id, bodyC, hiC, shC) =>
    `<symbol id="${id}" overflow="visible">`
    + `<path d="M-4.6,5.8C-2.4,1.1 0.2,-2.8 2.8,-6.0L5.1,-5.4C3.0,-0.9 0.4,3.2 -2.2,6.2Z" fill="${bodyC}"/>`
    + `<path d="M-3.2,4.6C-1.0,0.4 1.2,-2.8 3.4,-5.4" fill="none" stroke="${hiC}" stroke-width="1.55" stroke-linecap="round"/>`
    + `<path d="M-1.4,5.2C0.8,1.1 3.0,-2.2 4.5,-4.8" fill="none" stroke="${shC}" stroke-width="1.15" stroke-linecap="round" opacity="0.68"/>`
    + `</symbol>`;

  const defs = `<defs>`
    + twigSym(twS, TW_SH, "#6d3719", CRACK)
    + twigSym(twM, TW_MID, TW_TOP, "#4c220e")
    + twigSym(twR1, mix(TW_MID, "#7c4726", 0.35), TW_R1, "#4c220e")
    + twigSym(twR2, mix(TW_MID, "#73482d", 0.48), TW_R2, "#3f2010")
    + cordSym(cdS, TW_SH, "#6d3719", CRACK)
    + cordSym(cdM, TW_MID, TW_TOP, "#441e0c")
    + cordSym(cdR, mix(TW_MID, "#78492c", 0.42), TW_R2, "#3b1d0e")
    + makeScallopSym(scId, tvGlow)
    + `</defs>`;

  // Lean twisted-cord rim band: uses only centerPts for clean smooth outer silhouette (~85% fewer bytes!)
  const drawCordBand = (centerPts, bandH, symPick, rimInk = 2.6) => {
    const { nodes, n } = samplePoly(centerPts, 9 * scale);
    const half = bandH * 0.5;
    const Mpts = centerPts.length, topB = [], botB = [];
    for (let i = 0; i < Mpts; i++) {
      const a = centerPts[Math.max(0, i - 1)], b = centerPts[Math.min(Mpts - 1, i + 1)];
      const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
      const nx = -dy / L, ny = dx / L;
      topB.push([centerPts[i][0] + nx * half, centerPts[i][1] + ny * half]);
      botB.push([centerPts[i][0] - nx * half, centerPts[i][1] - ny * half]);
    }
    const bandD = absCurve([...topB, ...botB.reverse()]);
    let inner = "";
    for (let i = 0; i < n; i++) {
      const a = nodes[i], b = nodes[i + 1];
      const u = (i + 0.5) / n;
      const mx = (a[0] + b[0]) * 0.5, my = (a[1] + b[1]) * 0.5;
      const ang = Math.atan2(b[1] - a[1], b[0] - a[0]) * (180 / Math.PI);
      const segL = Math.hypot(b[0] - a[0], b[1] - a[1]);
      inner += `<use href="#${symPick(u)}" transform="${tfUse(mx, my, ang, segL / 8.6, bandH / 12.2)}"/>`;
    }
    return inked(bandD, CRACK, rimInk * scale, inner, [-0.8 * scale, 1.0 * scale]);
  };

  let s = defs
    + fill(ovalD(...B(198, 946), 130 * sxB, 25 * syB), E.black, 0.84)
    + fill(ovalD(...B(196, 948), 112 * sxB, 17 * syB), E.black, 0.72);

  // 1. Open hinged lid behind: same bowed-twig weave (darker recessed interior), left edge 85,770 to 130,680, cord rim
  const lidPts = [
    B(85, 770), B(106, 726), B(130, 680), B(156, 650),
    B(206, 636), B(262, 638), B(285, 646), B(282, 688), B(265, 756), B(175, 764),
  ];
  const lidD = absCurve(lidPts);
  let lidInner = "";
  const lidCols = [14, 16, 18, 19, 19.5, 19.5, 19, 18, 16, 14];
  const lidSum = lidCols.reduce((a, b) => a + b, 0);
  const lidCum = [0];
  for (const cw of lidCols) lidCum.push(lidCum[lidCum.length - 1] + cw / lidSum);
  const LID_ROWS = 17;
  for (let c = 0; c < lidCols.length; c++) {
    const u0 = lidCum[c], u1 = lidCum[c + 1], uc = (u0 + u1) * 0.5;
    const shift = (c % 2) * 0.5;
    const sym = c < 3 ? twS : c >= 8 ? twR1 : twM;
    for (let r = 0; r < LID_ROWS; r++) {
      const v = (r + 0.5 + shift) / LID_ROWS;
      const xL = lerp(132, 86, v), xR = lerp(285, 266, v);
      const lx = lerp(xL, xR, uc);
      const yTopL = lerp(650, 636, uc) - Math.sin(uc * Math.PI) * 5;
      const yBotL = lerp(770, 754, uc) - Math.sin(uc * Math.PI) * 3;
      const ly = lerp(yTopL, yBotL, v);
      const cwPx = (xR - xL) * (u1 - u0);
      const pitchY = (yBotL - yTopL) / LID_ROWS;
      const pt = B(lx, ly);
      lidInner += `<use href="#${sym}" transform="${tfUse(pt[0], pt[1], -5 + (uc - 0.5) * 6, (cwPx / 17.6) * sxB, (pitchY / 4.7) * syB)}"/>`;
    }
  }
  lidInner += fill(lidD, "#1c0a06", 0.34)
    + fill(absPoly([B(80, 632), B(162, 632), B(144, 774), B(80, 774)]), E.black, 0.24);
  for (const u of [0.26, 0.52, 0.76]) {
    const p0 = B(lerp(132, 282, u), 638), p1 = B(lerp(88, 266, u), 764);
    lidInner += stroke(`M${P(...p0)}L${P(...p1)}`, CRACK, 2.4 * scale, 0.72)
      + stroke(`M${P(p0[0] + 1.6 * scale, p0[1])}L${P(p1[0] + 1.6 * scale, p1[1])}`, TW_MID, 1.1 * scale, 0.36);
  }
  s += inked(lidD, CRACK, 3.4 * scale, lidInner);
  // Lid outer rim as twisted cord (left edge 85,770 -> 130,680 -> arched top -> right edge; NO floating bottom cord bar!)
  s += drawCordBand([B(86, 768), B(108, 724), B(130, 680), B(156, 650), B(206, 637), B(262, 639), B(284, 648), B(280, 690), B(266, 752)],
    10.2 * scale, (u) => (u < 0.30 ? cdS : u > 0.72 ? cdR : cdM), 2.3);

  // 2. Dark interior opening + back cord rim + thread reel + scissors + small inner lace piece (160..220, 762..790)
  s += inked(ovalD(...B(196, 774), 114 * sxB, 24 * syB), mix(CRACK, E.black, 0.78), 2.8 * scale);
  s += drawCordBand([B(84, 772), B(140, 755), B(204, 751), B(265, 756), B(310, 769)],
    10.0 * scale, (u) => (u < 0.30 ? cdS : u > 0.74 ? cdR : cdM), 2.1);

  // Turned wooden thread reel at x = 190..230, y = 735..788
  const spX = B(210, 738)[0], spY0 = B(210, 738)[1], spW = 38 * sxB, spH = 52 * syB;
  let threadLines = "";
  for (let i = 1; i <= 11; i++) {
    const ty = spY0 + 6 * syB + (spH - 10 * syB) * (i / 12);
    threadLines += stroke(`M${P(spX - spW * 0.40, ty)}Q${P(spX, ty + 2.0 * scale)} ${P(spX + spW * 0.40, ty)}`,
      i % 2 === 0 ? mix(M.oxblood, M.walnutL, 0.46) : INK, 1.2 * scale, i % 2 === 0 ? 0.65 : 0.78);
  }
  s += inked(absPoly([[spX - spW * 0.40, spY0 + 6 * syB], [spX + spW * 0.40, spY0 + 6 * syB], [spX + spW * 0.40, spY0 + spH], [spX - spW * 0.40, spY0 + spH]]),
    mix(M.oxbloodD, E.black, 0.18), 2.1 * scale,
    fill(absPoly([[spX + spW * 0.06, spY0 + 6 * syB], [spX + spW * 0.40, spY0 + 6 * syB], [spX + spW * 0.40, spY0 + spH], [spX + spW * 0.06, spY0 + spH]]), M.oxblood, 0.44) + threadLines)
    + inked(ovalD(spX, spY0 + 6 * syB, spW * 0.50, 6.2 * syB), mix(M.walnutL, M.wickerL, 0.36), 2.1 * scale,
      fill(ovalD(spX, spY0 + 6 * syB, spW * 0.17, 2.4 * syB), E.black, 0.94)
      + stroke(`M${P(spX - spW * 0.36, spY0 + 4 * syB)}Q${P(spX, spY0 + 1.6 * syB)} ${P(spX + spW * 0.38, spY0 + 4 * syB)}`, M.wickerL, 1.4 * scale, 0.78));

  // Heavy black tailor's scissors (handles up at ~250,720 and ~275,735)
  const scAt = [r1(x + w * 0.75), r1(y + h * 0.24)];
  if (scissors) {
    const [l1x, l1y] = B(246, 712), [l2x, l2y] = B(274, 728), [pivX, pivY] = B(232, 774);
    s += inked(absPoly([[pivX - 5 * scale, pivY + 10 * scale], [l1x - 5 * scale, l1y + 20 * scale], [l1x + 3 * scale, l1y + 23 * scale], [pivX + 4 * scale, pivY + 12 * scale]]),
      M.handle, 2.3 * scale, stroke(`M${P(pivX - 1 * scale, pivY + 8 * scale)}L${P(l1x, l1y + 21 * scale)}`, M.steelL, 1.5 * scale, 0.68 * tvGlow))
      + inked(absPoly([[pivX + 1 * scale, pivY + 12 * scale], [l2x - 10 * scale, l2y + 18 * scale], [l2x - 1 * scale, l2y + 22 * scale], [pivX + 11 * scale, pivY + 12 * scale]]),
        M.handle, 2.3 * scale, stroke(`M${P(pivX + 7 * scale, pivY + 10 * scale)}L${P(l2x - 4 * scale, l2y + 20 * scale)}`, mix(M.steelL, rimCol(), 0.46), 1.6 * scale, 0.80 * tvGlow));
    const ironLoop = (lx, ly, rx, ry, rot) => {
      const oL = ovalD(0, 0, rx, ry), iL = ovalD(0, 0, rx * 0.56, ry * 0.60);
      return `<g transform="translate(${r1(lx)} ${r1(ly)}) rotate(${rot})">`
        + `<path d="${oL}${iL}" fill="${M.handle}" fill-rule="evenodd" stroke="${INK}" stroke-width="${r1(2.3 * scale)}"/>`
        + stroke(`M${P(rx * 0.32, -ry * 0.84)}Q${P(rx * 0.96, -ry * 0.05)} ${P(rx * 0.40, ry * 0.80)}`, mix(M.steelL, rimCol(), 0.60), 2.1 * scale, 0.86 * tvGlow)
        + stroke(`M${P(-rx * 0.72, -ry * 0.42)}Q${P(-rx * 0.86, 0)} ${P(-rx * 0.62, ry * 0.52)}`, M.steelD, 1.2 * scale, 0.55)
        + `</g>`;
    };
    s += ironLoop(l1x, l1y, 16.5 * scale, 26 * scale, -12) + ironLoop(l2x, l2y, 17.5 * scale, 25 * scale, 22);
  }

  // Second small piece of crocheted lace lying inside the basket: 160..220, 762..790 (threads, not solid cloth!)
  const smEdge = [B(160, 782), B(172, 767), B(188, 763), B(206, 770), B(219, 784)];
  const { uses: smSc, nodes: smNodes } = placeScallops(scId, smEdge, scale * 0.88, -1);
  let smD = absCurve(smNodes, false)
    + `M${P(...B(162, 788))}Q${P(...B(188, 770))} ${P(...B(218, 789))}`
    + `M${P(...B(168, 791))}Q${P(...B(190, 778))} ${P(...B(212, 791))}`;
  for (let i = 1; i < smNodes.length - 1; i++) {
    const u = i / (smNodes.length - 1);
    smD += `M${P(...smNodes[i])}L${P(...B(lerp(164, 214, u), 791))}`;
  }
  s += renderLacePath(smD, scale * 0.92, tvGlow) + smSc;

  // 3. Basket body: 82,790 · 78,850 · 82,930 · 160,948 · 260,945 · 315,920 · 322,860 · 310,780
  //    13 upright rows (18-20 wide in middle, narrower to edges), 28 bowed twigs/row shifted half a twig, NO bow!
  const bodyPts = [B(82, 790), B(78, 850), B(82, 930), B(160, 948), B(260, 945), B(315, 920), B(322, 860), B(310, 780)];
  const bodyD = absCurve(bodyPts);
  let weave = "";

  const colW = [13, 15.5, 17, 18.5, 19.5, 20, 20, 20, 19.5, 18.5, 17, 15.5, 13];
  const colSum = colW.reduce((a, b) => a + b, 0);
  const colCum = [0];
  for (const cw of colW) colCum.push(colCum[colCum.length - 1] + cw / colSum);

  const NROWS = 28;
  const xLeftAt = (v) => 82 - 4 * Math.sin(v * Math.PI);
  const xRightAt = (v) => lerp(310, 315, v) + 9.5 * Math.sin(v * Math.PI);
  const yTopAt = (u) => lerp(784, 776, u) + 19 * Math.sin(u * Math.PI);
  const yBotAt = (u) => lerp(926, 916, u) + 22 * Math.sin(u * Math.PI);

  for (let c = 0; c < 13; c++) {
    const u0 = colCum[c], u1 = colCum[c + 1], uc = (u0 + u1) * 0.5;
    const shift = (c % 2) * 0.5;
    const sym = c <= 1 ? twS : c === 10 ? twR1 : c >= 11 ? twR2 : twM;
    const y0 = yTopAt(uc), y1 = yBotAt(uc), spanY = y1 - y0, pitchY = spanY / NROWS;
    for (let r = 0; r < NROWS; r++) {
      const v = (r + 0.5 + shift) / NROWS;
      const vc = clamp(v, 0, 1);
      const xl = xLeftAt(vc), xr = xRightAt(vc), rowW = xr - xl;
      const px = lerp(xl, xr, uc);
      const py = y0 + v * spanY + jit(301 + c * 41 + r * 17, 0.35);
      const dydu = lerp(-8, -10, vc) + lerp(19, 22, vc) * Math.PI * Math.cos(uc * Math.PI);
      const ang = Math.atan2(dydu, rowW) * (180 / Math.PI) + jit(509 + c * 29 + r * 13, 1.0);
      const cwPx = rowW * (u1 - u0);
      const pt = B(px, py);
      weave += `<use href="#${sym}" transform="${tfUse(pt[0], pt[1], ang, (cwPx / 17.8) * sxB, (pitchY / 4.8) * syB)}"/>`;
    }
  }
  // Subtle dark vertical crevices between the 13 upright columns + smooth left-to-right cylindrical shade
  for (let c = 1; c < 13; c++) {
    const u = colCum[c];
    const p0 = B(lerp(82, 310, u), yTopAt(u)), pM = B(lerp(78, 322, u), lerp(yTopAt(u), yBotAt(u), 0.5)), p1 = B(lerp(82, 315, u), yBotAt(u));
    weave += stroke(`M${P(...p0)}Q${P(...pM)} ${P(...p1)}`, CRACK, 0.95 * scale, 0.36);
  }
  const bshId = GR.uid("bkSh");
  weave += `<defs><linearGradient id="${bshId}" gradientUnits="userSpaceOnUse" x1="${r1(B(78, 860)[0])}" y1="0" x2="${r1(B(230, 860)[0])}" y2="0">`
    + `<stop offset="0" stop-color="#1b0904" stop-opacity="0.54"/><stop offset="0.45" stop-color="#2a1008" stop-opacity="0.28"/><stop offset="1" stop-color="#2a1008" stop-opacity="0"/></linearGradient></defs>`
    + `<path d="${bodyD}" fill="url(#${bshId})"/>`
    + fill(absPoly([B(74, 912), B(326, 912), B(326, 954), B(74, 954)]), "#140603", 0.24);

  s += inked(bodyD, CRACK, 3.4 * scale, weave);

  // Foot rim (y 925 to 948) and front top rim (80 to 312, y 765 to 800, 13 high) as twisted cord
  s += drawCordBand([B(84, 929), B(120, 940), B(160, 945), B(210, 945), B(260, 941), B(294, 931), B(315, 919)],
    11.5 * scale, (u) => (u < 0.28 ? cdS : u > 0.76 ? cdR : cdM), 2.4);
  s += drawCordBand([B(80, 778), B(120, 790), B(165, 796), B(212, 796), B(258, 790), B(292, 780), B(312, 770)],
    13.0 * scale, (u) => (u < 0.26 ? cdS : u > 0.74 ? cdR : cdM), 2.7);
  s += swell([B(268, 788), B(312, 770), B(322, 860), B(315, 918)], 2.2 * scale, rimCol(), 0.54 * tvGlow);

  // 4. Hanging crocheted lace on basket: PURE 2 px #d3a184 threads, OUTWARD 12 px scallops with holes, >=50% dark showing!
  //    Exact E2 points: hangs from 120,775 · 185,785 down over 160,815 · 130,850 to tip 112,878, left edge 85,840.
  //    Clockwise edge (right->tip->left) => outward normal is (+dy, -dx) => outwardSide = -1!
  const hangEdge = [
    B(181, 788), B(170, 801), B(158, 815), B(144, 833), B(129, 849),
    B(119, 862), B(112, 871), B(101, 862), B(92, 840), B(94, 816), B(101, 795),
  ];
  const { uses: bkScUses, nodes: bkScNodes } = placeScallops(scId, hangEdge, scale, -1);

  const hub = B(130, 782);
  let lcD = absCurve([B(101, 795), B(110, 782), B(120, 775), B(152, 778), B(181, 788)], false);
  // Organic softly draped fold curves & open crochet loop bands (NOT a rigid radial cone)
  const bPt = (f, u) => {
    const idx = clamp(u * (bkScNodes.length - 1), 0, bkScNodes.length - 1);
    const i0 = Math.floor(idx), i1 = Math.min(bkScNodes.length - 1, i0 + 1), t = idx - i0;
    const ex = lerp(bkScNodes[i0][0], bkScNodes[i1][0], t), ey = lerp(bkScNodes[i0][1], bkScNodes[i1][1], t);
    const foldWave = Math.sin(u * Math.PI * 2.6 + f * 1.4) * 4.2 * scale * f * (1 - f);
    const drapeDip = Math.sin(u * Math.PI) * 5.0 * scale * f * (1 - f * 0.5);
    return [lerp(hub[0], ex, f) + foldWave, lerp(hub[1], ey, f) + drapeDip];
  };
  for (const [fBand, nLp] of [[0.34, 6], [0.62, 10], [0.85, 13]]) {
    const rowIn = [];
    for (let i = 0; i <= nLp; i++) rowIn.push(bPt(fBand - 0.04, i / nLp));
    lcD += absCurve(rowIn, false);
    for (let i = 0; i < nLp; i++) {
      const cr = bPt(fBand + 0.08, (i + 0.5) / nLp);
      lcD += `M${P(...rowIn[i])}Q${P(...cr)} ${P(...rowIn[i + 1])}`;
    }
  }
  const addHangLadder = (f0, f1, nR, zig) => {
    for (let i = 0; i <= nR; i++) {
      const u = i / nR;
      const p0 = bPt(f0, u), p1 = bPt(f1, u);
      const pm = [(p0[0] + p1[0]) * 0.5 + jit(700 + i * 7, 1.5 * scale), (p0[1] + p1[1]) * 0.5];
      lcD += `M${P(...p0)}Q${P(...pm)} ${P(...p1)}`;
      if (zig && i < nR && (i & 1) === 0) {
        const mz = bPt((f0 + f1) * 0.5, (i + 0.5) / nR), pn = bPt(f0, (i + 1) / nR);
        lcD += `M${P(...p0)}L${P(...mz)}L${P(...pn)}`;
      }
    }
  };
  addHangLadder(0.10, 0.30, 5, false);
  addHangLadder(0.38, 0.58, 9, true);
  addHangLadder(0.66, 0.81, 12, true);
  for (let i = 1; i < bkScNodes.length - 1; i++) {
    const u = i / (bkScNodes.length - 1);
    lcD += `M${P(...bPt(0.87, u))}L${P(...bkScNodes[i])}`;
  }

  s += renderLacePath(lcD, scale, tvGlow) + bkScUses;

  return { svg: s, scissorsAt: scAt };
}

// ================================================================
// 5. REAR DINING TABLE (9 long soft wedge folds, ONE large central sprig at 1015, 500..565,
//    shrinking low side vines, 2 distinct plates, 2 whole 5-bar splayed chairs)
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
  const T = (px, py) => [x + (px - 865) * (w / 336), y + (py - 403) * (h / 250)];

  const chWood = mix(M.walnutD, E.black, 0.36);
  const chDark = mix(M.walnutD, E.black, 0.64);
  const chHi = mix(M.walnut, M.walnutD, 0.52);

  const clothBase = mix(mix(M.mirror, M.linenS, 0.28), E.black, 0.12);
  const clothShade = mix(clothBase, E.black, 0.56);
  const clothDeep = mix(clothBase, E.black, 0.72);
  const clothLit = mix(clothBase, mix(M.linen, rimCol(), 0.32 * tvGlow), 0.34);
  const embCol = "#1f1928";

  // Reusable symbols: chair vertical spindle bar + low tablecloth vine leaf cluster
  const barId = GR.uid("chBar");
  const leafId = GR.uid("tbLf");
  const defs = `<defs>`
    + `<symbol id="${barId}" viewBox="-3 0 6 100" preserveAspectRatio="none">`
    + `<path d="M-1.9,0L1.9,0L2.1,100L-2.1,100Z" fill="${chWood}" stroke="${INK}" stroke-width="1.2"/>`
    + `<path d="M0.6,2L0.7,98" fill="none" stroke="${chHi}" stroke-width="0.9" opacity="0.45"/>`
    + `</symbol>`
    + `<symbol id="${leafId}" overflow="visible">`
    + `<path d="M0,0C-1,-6 -1,-11 0,-15C1,-11 1,-6 0,0Z" fill="${embCol}"/>`
    + `<path d="M0,-4C-4,-7 -8,-10 -10,-15C-5,-13 -2,-9 0,-4ZM0,-4C4,-7 8,-10 10,-15C5,-13 2,-9 0,-4Z" fill="${embCol}"/>`
    + `<path d="M-9,-1Q-5,-6 0,-2Q5,-6 9,-1" fill="none" stroke="${embCol}" stroke-width="1.2" stroke-linecap="round"/>`
    + `<circle cx="0" cy="-17.5" r="1.4" fill="${embCol}"/>`
    + `<circle cx="-10.5" cy="-16" r="1.1" fill="${embCol}"/><circle cx="10.5" cy="-16" r="1.1" fill="${embCol}"/>`
    + `</symbol></defs>`;

  let s = defs
    + fill(ovalD(cCx, floorY - 6 * scale, w * 0.56, 28 * scale), E.black, 0.72)
    + fill(ovalD(cCx, floorY - 2 * scale, w * 0.44, 18 * scale), E.black, 0.65);

  // 1. Two WHOLE slender splayed wooden chairs: left 868..945, right 1110..1205, 5 bars each
  const drawChair = (ax, bx, isRight) => {
    const outTopX = isRight ? bx : ax, inTopX = isRight ? ax : bx, dir = isRight ? -1 : 1;
    const outSeatX = outTopX + dir * 11 * scale, inSeatX = inTopX + dir * 4 * scale;
    const seatY = y + h * 0.548, backTopY = y + 1 * scale;
    const legFloorOut = floorY - 4 * scale, legFloorIn = floorY - 10 * scale;
    let ch = inked(absPoly([[inTopX - 3 * scale, backTopY + 5 * scale], [inTopX + 3 * scale, backTopY + 5 * scale], [inSeatX + 3.5 * scale, legFloorIn], [inSeatX - 3 * scale, legFloorIn]]), chDark, 1.8 * scale);
    for (let b = 0; b < 5; b++) {
      const u = (b + 1) / 6;
      const sxTop = lerp(outTopX, inTopX, u), sxBot = lerp(outSeatX, inSeatX, u);
      const sy0 = lerp(backTopY + 13 * scale, backTopY + 16 * scale, u), barH = seatY - sy0 - 4 * scale;
      const ang = Math.atan2(sxTop - sxBot, barH) * (180 / Math.PI);
      ch += `<use href="#${barId}" x="${r1(sxTop - 2 * scale)}" y="${r1(sy0)}" width="${r1(4 * scale)}" height="${r1(barH)}" transform="rotate(${r1(ang)} ${r1(sxTop)} ${r1(sy0)})"/>`;
    }
    ch += inked(absPoly([[outSeatX, seatY - 10 * scale], [inSeatX, seatY - 9 * scale], [inSeatX, seatY - 3 * scale], [outSeatX, seatY - 4 * scale]]), chWood, 1.7 * scale)
      + inked(absCurve([
        [outTopX - dir * 2 * scale, backTopY + 2 * scale], [lerp(outTopX, inTopX, 0.5), backTopY - 2 * scale],
        [inTopX + dir * 2 * scale, backTopY + 5 * scale], [inTopX + dir * 2 * scale, backTopY + 15 * scale],
        [lerp(outTopX, inTopX, 0.5), backTopY + 11 * scale], [outTopX - dir * 2 * scale, backTopY + 13 * scale],
      ]), chWood, 2.0 * scale, stroke(`M${P(outTopX, backTopY + 3.5 * scale)}Q${P(lerp(outTopX, inTopX, 0.5), backTopY)} ${P(inTopX, backTopY + 6.5 * scale)}`, chHi, 1.1 * scale, 0.48))
      + inked(absPoly([[outTopX - 3.6 * scale, backTopY], [outTopX + 3.6 * scale, backTopY], [outSeatX + 3.2 * scale, seatY + 4 * scale], [outSeatX - 3.4 * scale, seatY + 4 * scale]]), chWood, 2.0 * scale)
      + inked(absPoly([[outSeatX - 3.4 * scale, seatY + 4 * scale], [outSeatX + 3.2 * scale, seatY + 4 * scale], [outSeatX - dir * 7 * scale + 2.8 * scale, legFloorOut], [outSeatX - dir * 7 * scale - 2.8 * scale, legFloorOut]]), chWood, 2.0 * scale);
    const frontLegX = lerp(outSeatX, inSeatX, 0.88);
    ch += inked(absPoly([[outSeatX - dir * 3 * scale, lerp(seatY, legFloorOut, 0.52)], [frontLegX, lerp(seatY, legFloorOut, 0.50)], [frontLegX, lerp(seatY, legFloorOut, 0.56)], [outSeatX - dir * 3 * scale, lerp(seatY, legFloorOut, 0.58)]]), chDark, 1.6 * scale)
      + inked(absPoly([[outSeatX - dir * 2 * scale, seatY], [inSeatX + dir * 14 * scale, seatY - 2 * scale], [inSeatX + dir * 14 * scale, seatY + 9 * scale], [outSeatX - dir * 2 * scale, seatY + 10 * scale]]), chWood, 2.0 * scale,
        stroke(`M${P(outSeatX, seatY + 2 * scale)}L${P(inSeatX + dir * 10 * scale, seatY)}`, chHi, 1.0 * scale, 0.40))
      + inked(absPoly([[frontLegX - 3 * scale, seatY + 9 * scale], [frontLegX + 3 * scale, seatY + 9 * scale], [frontLegX + 2.2 * scale + dir * 3 * scale, legFloorOut + 2 * scale], [frontLegX - 2.8 * scale + dir * 3 * scale, legFloorOut + 2 * scale]]), chWood, 1.9 * scale);
    if (isRight) ch += swell([[outTopX + 3.2 * scale, backTopY + 3 * scale], [outSeatX + 3 * scale, seatY + 4 * scale], [outSeatX + 9 * scale, legFloorOut - 4 * scale]], 1.6 * scale, rimCol(), 0.42 * tvGlow);
    return ch;
  };
  s += drawChair(x + w * 0.009, x + w * 0.238, false) + drawChair(x + w * 0.729, x + w * 1.012, true);

  // 2. Four tapered wooden table legs grounded under cloth
  for (const [u, fy, dk] of [[0.24, 0.89, 0.65], [0.76, 0.89, 0.62], [0.14, 0.985, 0.36], [0.84, 0.995, 0.30]]) {
    const lx = lerp(cX0, cX1, u), ly1 = y + h * fy;
    s += inked(absPoly([[lx - 4.8 * scale, hemLo - 10 * scale], [lx + 4.8 * scale, hemLo - 10 * scale], [lx + 3 * scale + (u - 0.5) * 9 * scale, ly1], [lx - 3 * scale + (u - 0.5) * 9 * scale, ly1]]), mix(M.walnutD, E.black, dk), 2.0 * scale);
  }

  // 3. Scalloped tablecloth: 895..1175, top 460, hem 545..575, 9 long SOFT WEDGES (no strokes!)
  const NFOLDS = 9;
  const hemYAt = (u) => {
    const centerPeak = Math.exp(-Math.pow((u - 0.43) / 0.24, 2)) * (hemHi - hemLo);
    return hemLo + centerPeak;
  };
  const clothPts = [[cX0 + 14 * scale, topY + 2 * scale], [cCx, topY - 4 * scale], [cX1 - 14 * scale, topY + 2 * scale], [cX1 + 2 * scale, hemLo - 8 * scale]];
  for (let i = NFOLDS; i >= 0; i--) {
    const u = i / NFOLDS;
    const px = lerp(cX0 - 2 * scale, cX1 + 2 * scale, u);
    const isCenter = i === 4;
    const dip = isCenter ? 7.5 * scale : (i % 2 === 0 ? 5.5 : -5.0) * scale;
    clothPts.push([px, hemYAt(u) + dip]);
  }
  clothPts.push([cX0 - 2 * scale, hemLo - 8 * scale]);
  const clothD = absCurve(clothPts);

  let clothInner = fill(ovalD(cCx, topY + 3 * scale, cW * 0.47, 10.5 * scale), mix(clothBase, clothLit, 0.36), 0.94);
  // 9 long SOFT feathered wedge folds (subtle vertical-gradient-shaded wedges, NO harsh stripes or strokes!)
  const wgLId = GR.uid("wgL"), wgDId = GR.uid("wgD");
  clothInner += `<defs>`
    + `<linearGradient id="${wgLId}" gradientUnits="userSpaceOnUse" x1="0" y1="${r1(topY + 8 * scale)}" x2="0" y2="${r1(hemHi)}">`
    + `<stop offset="0" stop-color="${clothLit}" stop-opacity="0.14"/><stop offset="0.55" stop-color="${clothLit}" stop-opacity="0.34"/><stop offset="1" stop-color="${clothLit}" stop-opacity="0.22"/></linearGradient>`
    + `<linearGradient id="${wgDId}" gradientUnits="userSpaceOnUse" x1="0" y1="${r1(topY + 8 * scale)}" x2="0" y2="${r1(hemHi)}">`
    + `<stop offset="0" stop-color="${clothShade}" stop-opacity="0.08"/><stop offset="0.55" stop-color="${clothShade}" stop-opacity="0.40"/><stop offset="1" stop-color="${clothDeep}" stop-opacity="0.54"/></linearGradient>`
    + `</defs>`;
  for (let i = 0; i < NFOLDS; i++) {
    const u = (i + 0.5) / NFOLDS;
    const fxTop = lerp(cX0 + 18 * scale, cX1 - 18 * scale, u);
    const fxBot = lerp(cX0 + 4 * scale, cX1 - 4 * scale, u);
    const fBotY = hemYAt(u) + 12 * scale;
    const isLight = i % 2 === 0;
    const wTop = (isLight ? 5.5 : 3.5) * scale;
    const wBot = (isLight ? 19.0 : 15.0) * scale;
    const wedge = (m) => absPoly([
      [fxTop - wTop * m, topY + 8 * scale], [fxTop + wTop * m, topY + 8 * scale],
      [fxBot + wBot * m, fBotY], [fxBot - wBot * m, fBotY],
    ]);
    if (isLight) {
      const aL = (0.65 + 0.35 * u) * (0.60 + 0.40 * tvGlow);
      clothInner += fill(wedge(1.0), `url(#${wgLId})`, aL) + fill(wedge(0.55), `url(#${wgLId})`, aL * 0.65);
    } else {
      clothInner += fill(wedge(1.0), `url(#${wgDId})`, 0.72) + fill(wedge(0.52), `url(#${wgDId})`, 0.62);
    }
  }
  clothInner += fill(absPoly([[cX0 - 6, topY], [cX0 + cW * 0.28, topY], [cX0 + cW * 0.24, hemHi + 14], [cX0 - 6, hemHi + 14]]), E.black, 0.20)
    + fill(lens(cX0 + 16 * scale, topY + 9 * scale, cX1 - 16 * scale, topY + 9 * scale, 4.0 * scale, 3.6 * scale), clothLit, 0.24);

  // Embroidery: ONE delicate filigree central sprig at 1015, 500..565 + low curling vine each side shrinking to edge
  const [spCx, spTop] = T(1015, 500), [, spBot] = T(1015, 565);
  const scSp = (spBot - spTop) / 65;
  clothInner += `<g transform="${tfUse(spCx, spBot, 0, scSp)}" opacity="0.82">`
    + `<path d="M0,-2L0,-62" fill="none" stroke="${embCol}" stroke-width="1.5" stroke-linecap="round"/>`
    + `<path d="M0,-64C-3,-58 -3.5,-52 0,-47C3.5,-52 3,-58 0,-64Z" fill="${embCol}"/>`
    + `<path d="M0,-47C-5,-50 -10,-54 -12,-58M0,-47C5,-50 10,-54 12,-58" fill="none" stroke="${embCol}" stroke-width="1.3" stroke-linecap="round"/>`
    + `<path d="M0,-33C-8,-35 -16,-41 -20,-49C-13,-46 -6,-40 0,-33ZM0,-33C8,-35 16,-41 20,-49C13,-46 6,-40 0,-33Z" fill="${embCol}"/>`
    + `<path d="M0,-18C-9,-21 -18,-26 -24,-34C-16,-31 -8,-25 0,-18ZM0,-18C9,-21 18,-26 24,-34C16,-31 8,-25 0,-18Z" fill="${embCol}"/>`
    + `<path d="M0,-6C-8,-12 -18,-12 -22,-5C-25,-1 -21,2 -17,-1M0,-6C8,-12 18,-12 22,-5C25,-1 21,2 17,-1" fill="none" stroke="${embCol}" stroke-width="1.5" stroke-linecap="round"/>`
    + `<circle cx="-13" cy="-59" r="1.6" fill="${embCol}"/><circle cx="13" cy="-59" r="1.6" fill="${embCol}"/>`
    + `<circle cx="-21" cy="-42" r="1.7" fill="${embCol}"/><circle cx="21" cy="-42" r="1.7" fill="${embCol}"/>`
    + `<circle cx="-26" cy="-24" r="1.6" fill="${embCol}"/><circle cx="26" cy="-24" r="1.6" fill="${embCol}"/>`
    + `</g>`;

  // Low delicate curling vine each side that gets smaller toward the left & right edges (placed with <use href="#tbLf"/>)
  const addSideVine = (dir) => {
    const startU = dir < 0 ? 0.34 : 0.52;
    const endU = dir < 0 ? 0.04 : 0.96;
    const nPts = 6;
    const vinePts = [];
    let uses = "";
    for (let i = 0; i < nPts; i++) {
      const t = i / (nPts - 1);
      const u = lerp(startU, endU, t);
      const vx = lerp(cX0, cX1, u);
      const vy = hemYAt(u) - lerp(6, 3, t) * scale + Math.sin(t * Math.PI * 2.5) * 2.5 * scale;
      vinePts.push([vx, vy]);
      const lfScale = lerp(0.86, 0.34, t) * scale;
      const tilt = dir * lerp(12, 28, t);
      uses += `<use href="#${leafId}" transform="${tfUse(vx, vy, tilt, lfScale)}"/>`;
    }
    return `<g opacity="0.78">` + stroke(absCurve(vinePts, false), embCol, 1.35 * scale, 0.85) + uses + `</g>`;
  };
  clothInner += addSideVine(-1) + addSideVine(1);

  s += inked(clothD, clothBase, 2.6 * scale, clothInner)
    + swell([[cX1 - 14 * scale, topY + 3 * scale], [cX1 + 2 * scale, hemLo - 8 * scale]], 2.0 * scale, rimCol(), 0.46 * tvGlow);

  // 4. Two DIFFERENT plates at (980, 455) and (1092, 455)
  const drawPlateBase = (px, py) => {
    const prx = 37 * scale, pry = 6.2 * scale;
    const plateCol = mix(M.plateS, E.black, 0.36), plateHi = mix(M.plate, clothLit, 0.36);
    return fill(ovalD(px - 2 * scale, py + 3.0 * scale, prx * 0.95, pry * 0.85), E.black, 0.58)
      + inked(ovalD(px, py, prx, pry), plateCol, 1.8 * scale,
        fill(ovalD(px + 2 * scale, py - 0.7 * scale, prx * 0.78, pry * 0.62), plateHi, 0.58)
        + stroke(ovalD(px, py, prx * 0.72, pry * 0.54), INK, 0.85 * scale, 0.46));
  };

  // Left plate (980, 455): brown rolls + a pale slice
  const [lpX, lpY] = [x + w * 0.342, y + h * 0.208];
  const rBr = "#5b2f18", rBrL = "#8a502c", sliceC = "#cab296", sliceHi = "#e4d2ba";
  s += drawPlateBase(lpX, lpY)
    + inked(ovalD(lpX - 15 * scale, lpY - 3.6 * scale, 10.5 * scale, 4.8 * scale), rBr, 1.3 * scale,
      fill(ovalD(lpX - 13.5 * scale, lpY - 5.0 * scale, 6.2 * scale, 2.3 * scale), rBrL, 0.78))
    + inked(ovalD(lpX - 4 * scale, lpY - 5.2 * scale, 10.2 * scale, 5.2 * scale), mix(rBr, rBrL, 0.22), 1.3 * scale,
      fill(ovalD(lpX - 2.5 * scale, lpY - 6.8 * scale, 6.0 * scale, 2.4 * scale), rBrL, 0.84))
    + inked(ovalD(lpX - 10 * scale, lpY - 2.2 * scale, 9.4 * scale, 4.0 * scale), mix(rBr, E.black, 0.16), 1.2 * scale,
      fill(ovalD(lpX - 8.5 * scale, lpY - 3.4 * scale, 5.0 * scale, 1.8 * scale), rBrL, 0.72))
    + inked(absCurve([
      [lpX + 4 * scale, lpY - 1.0 * scale], [lpX + 7 * scale, lpY - 7.8 * scale],
      [lpX + 18 * scale, lpY - 7.2 * scale], [lpX + 24 * scale, lpY - 2.2 * scale], [lpX + 14 * scale, lpY + 0.6 * scale],
    ]), sliceC, 1.35 * scale,
      fill(ovalD(lpX + 13 * scale, lpY - 4.8 * scale, 6.5 * scale, 2.4 * scale), sliceHi, 0.82)
      + stroke(`M${P(lpX + 7 * scale, lpY - 7.6 * scale)}Q${P(lpX + 16 * scale, lpY - 8.2 * scale)} ${P(lpX + 23 * scale, lpY - 2.6 * scale)}`, "#6f4426", 1.3 * scale, 0.86));

  // Right plate (1092, 455): orange carrots + two brown pieces (ZERO green!)
  const [rpX, rpY] = [x + w * 0.676, y + h * 0.208];
  const carA = "#c85d22", carB = "#e28238", carHi = "#f3ac5c", pBr = "#542815", pBrL = "#854826";
  s += drawPlateBase(rpX, rpY)
    + inked(ovalD(rpX - 18 * scale, lpY - 2.8 * scale, 5.2 * scale, 3.0 * scale), carA, 1.15 * scale,
      fill(ovalD(rpX - 17 * scale, rpY - 3.6 * scale, 2.8 * scale, 1.4 * scale), carHi, 0.84))
    + inked(ovalD(rpX - 10 * scale, rpY - 4.8 * scale, 6.0 * scale, 3.4 * scale), carB, 1.15 * scale,
      fill(ovalD(rpX - 9 * scale, rpY - 5.8 * scale, 3.2 * scale, 1.5 * scale), carHi, 0.88))
    + inked(ovalD(rpX - 13 * scale, rpY - 2.0 * scale, 5.6 * scale, 2.9 * scale), carB, 1.15 * scale,
      fill(ovalD(rpX - 12 * scale, rpY - 2.8 * scale, 2.8 * scale, 1.3 * scale), carHi, 0.82))
    + inked(ovalD(rpX - 4 * scale, rpY - 2.6 * scale, 5.0 * scale, 2.8 * scale), carA, 1.15 * scale,
      fill(ovalD(rpX - 3 * scale, rpY - 3.4 * scale, 2.4 * scale, 1.2 * scale), carHi, 0.80))
    + inked(ovalD(rpX + 5 * scale, rpY - 4.6 * scale, 9.6 * scale, 4.9 * scale), pBr, 1.35 * scale,
      fill(ovalD(rpX + 6.5 * scale, rpY - 6.0 * scale, 5.6 * scale, 2.3 * scale), pBrL, 0.80))
    + inked(ovalD(rpX + 16 * scale, rpY - 3.4 * scale, 9.8 * scale, 4.4 * scale), mix(pBr, E.black, 0.14), 1.35 * scale,
      fill(ovalD(rpX + 17.5 * scale, rpY - 4.6 * scale, 5.6 * scale, 2.1 * scale), pBrL, 0.76));

  return s;
}
