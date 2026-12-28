// The Green Ribbon: LIVING ROOM WING CHAIR (Job C of TASK-ROOM-2.md).
// Target: storyboards/series/legend/green-ribbon/design/ref/s3-room.jpg (cut 190,310,560,640).
// Palette: warm umber velvet #5b2c14, baroque gold damask, warm parchment openwork lace, red-maroon pillow/throw (ZERO green!).
// Pure & deterministic: no Math.random, no clock, no bitmaps.
import * as GR from "./legend-gr-look.mjs";

const { E, INK, mix, lerp, clamp, hash, r1, swell } = GR;

// Chair-specific warm umber, gold, parchment-cream, oxblood-red & dark espresso walnut palette (ZERO green)
export const C = {
  velvet:   "#5b2c14",
  velvetL:  "#844c22",
  velvetM:  "#693819",
  velvetS:  "#3f1c0b",
  velvetD:  "#1d0b05",
  gold:     "#a67230",
  goldL:    "#cf9a4b",
  goldD:    "#6e451a",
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

// Large organic baroque acanthus/floral velvet damask with fine engraved veins & nap texture
export function velvetDamask(clipD, boxOrQuad, {
  cols = 2.4, rows = 2.8, scale = 1, seed = 301,
  litSide = "right", darkAmt = 0.46, bowX = 0, bowY = 0,
  patCol = C.gold, hiCol = C.goldL, veinCol = C.velvetD,
} = {}) {
  const isQuad = Array.isArray(boxOrQuad[0]);
  const map = isQuad ? quadMap(boxOrQuad, bowX, bowY) : (u, v) => [lerp(boxOrQuad[0], boxOrQuad[2], u), lerp(boxOrQuad[1], boxOrQuad[3], v)];
  const box = isQuad
    ? [Math.min(...boxOrQuad.map((p) => p[0])), Math.min(...boxOrQuad.map((p) => p[1])), Math.max(...boxOrQuad.map((p) => p[0])), Math.max(...boxOrQuad.map((p) => p[1]))]
    : boxOrQuad;
  let fillsD = "", hiD = "", veinsD = "", curlsD = "";
  const du = 1 / Math.max(1, cols), dv = 1 / Math.max(1, rows);

  for (let r = -1; r <= rows; r++) {
    for (let c = -1; c <= cols; c++) {
      const uc = (c + (r & 1) * 0.5 + 0.34) * du, vc = (r + 0.44) * dv;
      const toU = (lu) => uc + lu * du * 0.56, toV = (lv) => vc + lv * dv * 0.56;
      const isLit = (litSide === "right" && uc > 0.45) || (litSide === "top" && vc < 0.52) || (litSide === "all");
      const s0 = map(toU(0.03), toV(0.88)), s1 = map(toU(-0.08), toV(0.10)), s2 = map(toU(0.05), toV(-0.68));
      curlsD += `M${P(s0[0], s0[1])}Q${P(s1[0], s1[1])} ${P(s2[0], s2[1])}`;
      const crown = mapPetal(map, toU(0.03), toV(-0.62), toU(0.02), toV(-1.08), 0.28, 0)
        + mapPetal(map, toU(0.02), toV(-0.64), toU(-0.34), toV(-0.92), 0.26, 1)
        + mapPetal(map, toU(0.02), toV(-0.64), toU(0.36), toV(-0.92), 0.26, -1);
      fillsD += crown; if (isLit) hiD += crown;
      const ct = map(toU(0.02), toV(-1.02)); veinsD += `M${P(s2[0], s2[1])}L${P(ct[0], ct[1])}`;

      for (const [v0, s, u1, v1, bul] of [
        [0.60, -1, 0.86, 0.24, 0.26], [0.58, 1, 0.84, 0.22, 0.26],
        [0.18, -1, 0.96, -0.22, 0.28], [0.16, 1, 0.94, -0.24, 0.28],
        [-0.24, -1, 0.82, -0.62, 0.24], [-0.26, 1, 0.80, -0.64, 0.24],
      ]) {
        const lf = mapPetal(map, toU(0), toV(v0), toU(s * u1), toV(v1), bul, s)
          + mapPetal(map, toU(s * u1 * 0.44), toV(lerp(v0, v1, 0.42)), toU(s * u1 * 0.78), toV(v1 + 0.30), 0.24, -s);
        fillsD += lf; if (isLit) hiD += lf;
        const a = map(toU(0), toV(v0)), m = map(toU(s * u1 * 0.52), toV(lerp(v0, v1, 0.44) - 0.1)), b = map(toU(s * u1 * 0.92), toV(v1));
        const sb = map(toU(s * u1 * 0.74), toV(v1 + 0.24));
        veinsD += `M${P(a[0], a[1])}Q${P(m[0], m[1])} ${P(b[0], b[1])}M${P(m[0], m[1])}L${P(sb[0], sb[1])}`;
      }
      const oL0 = map(toU(-0.46), toV(0.76)), oL1 = map(toU(-0.92), toV(0.56)), oL2 = map(toU(-0.74), toV(0.92));
      const oR0 = map(toU(0.46), toV(0.76)), oR1 = map(toU(0.92), toV(0.56)), oR2 = map(toU(0.74), toV(0.92));
      curlsD += `M${P(oL0[0], oL0[1])}Q${P(oL1[0], oL1[1])} ${P(oL2[0], oL2[1])}M${P(oR0[0], oR0[1])}Q${P(oR1[0], oR1[1])} ${P(oR2[0], oR2[1])}`;
      const bL = map(toU(-0.56), toV(0.76)), bR = map(toU(0.56), toV(0.76));
      fillsD += ovalD(bL[0], bL[1], 3.8 * scale, 3.2 * scale) + ovalD(bR[0], bR[1], 3.8 * scale, 3.2 * scale);
    }
  }
  // Fine velvet nap cross-hatching & woven brocade grain (gives authentic high-frequency tapestry texture)
  let hatch = "", nap = "";
  const nh = Math.max(20, Math.round((box[3] - box[1]) / (4.2 * scale)));
  for (let i = 0; i < nh; i++) {
    const v = (i + 0.5) / nh;
    const p0 = map(0.02 + 0.05 * hash(seed + i * 3.1), v), p1 = map(0.98 - 0.05 * hash(seed + i * 7.3), v);
    hatch += `M${P(p0[0], p0[1])}L${P(p1[0], p1[1])}`;
    for (let k = 0; k < 11; k++) {
      const u = (k + 0.25 + 0.5 * hash(seed + i * 11 + k * 5)) / 11.2;
      const a = map(u, v), b = map(u + 0.024, v + 0.032);
      nap += `M${P(a[0], a[1])}L${P(b[0], b[1])}`;
    }
  }
  const gx1 = litSide === "right" ? box[2] : box[0], gx2 = litSide === "right" ? box[0] : box[2];
  const sink = linGrad(gx1, box[1], gx2, box[3], [[0, hiCol, 0.14], [0.46, C.velvetS, 0.12], [1, INK, darkAmt]]);
  return clipTo(clipD,
    stroke(hatch, C.velvetD, 1.1 * scale, 0.48) + stroke(nap, INK, 1.05 * scale, 0.44)
    + fill(fillsD, patCol, 0.72) + fill(hiD, hiCol, 0.40)
    + stroke(fillsD, veinCol, 1.25 * scale, 0.78) + stroke(curlsD, patCol, 2.2 * scale, 0.76)
    + stroke(veinsD, veinCol, 1.45 * scale, 0.86) + `<defs>${sink.def}</defs><path d="${clipD}" fill="url(#${sink.id})"/>`);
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

  // ---- BACK LAYER (behind a person sitting in the chair)
  let back = fill(absCurve([pt(356, 838), pt(526, 920), pt(694, 860), pt(678, 814), pt(536, 844), pt(378, 812)]), E.black, 0.74);
  back += turnedChairLeg(...pt(678, 772), ...pt(682, 858), 30, { scale, tvGlow, dark: 0.22 });

  // Far right wing (D1-D3, tighter silhouette x=456..528) with smooth icy-blue right sheen
  const wingR = [pt(456, 342), pt(498, 336), pt(528, 374), pt(525, 444), pt(508, 518), pt(502, 562), pt(460, 558)];
  const wingRD = absCurve(wingR);
  const wrG = linGrad(...pt(530, 440), ...pt(460, 440), [[0, C.tvRim, 0.44 * tvGlow], [0.32, C.tvSheen, 0.16 * tvGlow], [0.65, C.velvetS, 0], [1, C.velvetD, 0.66]]);
  back += inked(wingRD, C.velvetM, 3.6 * scale)
    + velvetDamask(wingRD, [pt(458, 336), pt(526, 348), pt(508, 560), pt(460, 558)], { cols: 1.1, rows: 2.8, scale: scale * 0.9, seed: 311, darkAmt: 0.44, bowX: 8 * scale })
    + clipTo(wingRD, `<defs>${wrG.def}</defs><path d="${wingRD}" fill="url(#${wrG.id})"/>`
      + tvEdgeRim([pt(496, 339), pt(525, 376), pt(522, 444), pt(505, 518), pt(500, 556)], 3.4 * scale, tvGlow, 0.92))
    + stroke(wingRD, INK, 3.2 * scale)
    + pipedSeam([pt(472, 339), pt(500, 337), pt(527, 374), pt(524, 444), pt(507, 518), pt(501, 558)], 2.6 * scale);

  // Recessed padded high backrest (B1-D4) with deep shadow crevice behind pillow
  const backPts = [pt(276, 314), pt(372, 312), pt(454, 342), pt(488, 446), pt(498, 562), pt(348, 614), pt(312, 488)];
  const backD = absCurve(backPts);
  const bkG = linGrad(...pt(300, 315), ...pt(495, 575), [[0, C.velvetL, 1], [0.55, C.velvetM, 1], [1, C.velvetS, 1]]);
  const bkCrev = linGrad(...pt(410, 600), ...pt(410, 440), [[0, C.velvetD, 0.78], [0.55, C.velvetD, 0.28], [1, C.velvetD, 0]]);
  back += `<defs>${bkG.def}${bkCrev.def}</defs>` + inked(backD, `url(#${bkG.id})`, 3.8 * scale)
    + velvetDamask(backD, [pt(282, 312), pt(466, 342), pt(496, 586), pt(322, 592)], { cols: 2.1, rows: 2.8, scale, seed: 317, darkAmt: 0.36, bowX: -10 * scale })
    + clipTo(backD, `<path d="${backD}" fill="url(#${bkCrev.id})"/>`)
    + stroke(backD, INK, 3.4 * scale);

  // Warm parchment openwork crocheted lace antimacassar (B1-D2)
  back += laceDoily(...pt(382, 313), 166 * scale, 122 * scale, { scale, tvGlow, archTop: true });

  // Far right rolled armrest (E4-F5, tighter xMax=700, seamless shaded scroll — NO pasted oval knob!)
  const armR = [pt(532, 566), pt(666, 554), pt(698, 574), pt(700, 608), pt(680, 642), pt(540, 646)];
  const armRD = absCurve(armR);
  const armRScroll = [pt(658, 560), pt(696, 574), pt(700, 608), pt(678, 640), pt(654, 632), pt(650, 594)];
  const armRSD = absCurve(armRScroll);
  const arTv = linGrad(...pt(680, 552), ...pt(640, 646), [[0, C.tvRim, 0.44 * tvGlow], [0.34, C.tvSheen, 0.16 * tvGlow], [0.68, C.velvetS, 0.18], [1, C.velvetD, 0.62]]);
  const arScG = linGrad(...pt(702, 598), ...pt(652, 606), [[0, C.tvRim, 0.56 * tvGlow], [0.42, C.velvetL, 0.14], [1, C.velvetD, 0.58]]);
  back += inked(armRD, C.velvetM, 3.6 * scale)
    + velvetDamask(armRD, [pt(534, 566), pt(674, 554), pt(680, 642), pt(542, 644)], { cols: 2.1, rows: 1.4, scale: scale * 0.85, seed: 323, darkAmt: 0.36, bowY: -8 * scale })
    + clipTo(armRD, `<defs>${arTv.def}</defs><path d="${armRD}" fill="url(#${arTv.id})"/>`
      + tvEdgeRim([pt(574, 562), pt(664, 557), pt(694, 575)], 3.4 * scale, tvGlow, 0.92))
    + stroke(armRD, INK, 3.2 * scale)
    + inked(armRSD, C.velvetM, 3.2 * scale)
    + velvetDamask(armRSD, [pt(650, 560), pt(700, 562), pt(694, 640), pt(650, 636)], { cols: 1, rows: 1.2, scale: scale * 0.72, seed: 329, darkAmt: 0.42 })
    + clipTo(armRSD, `<defs>${arScG.def}</defs><path d="${armRSD}" fill="url(#${arScG.id})"/>`
      + stroke(absCurve([pt(674, 566), pt(670, 600), pt(674, 632)], false), C.velvetD, 1.8 * scale, 0.55)
      + tvEdgeRim([pt(674, 562), pt(696, 576), pt(698, 608), pt(680, 636)], 3.2 * scale, tvGlow, 0.90))
    + stroke(armRSD, INK, 3.0 * scale)
    + pipedSeam([pt(658, 560), pt(696, 574), pt(700, 608), pt(678, 640), pt(654, 632)], 2.4 * scale);

  // Lower base apron (D6-F7, tighter xMax=704) with deep cushion-under shadow & smooth icy-blue bullnose glow
  const apron = [pt(368, 728), pt(538, 738), pt(704, 706), pt(698, 770), pt(538, 822), pt(356, 794)];
  const apronD = absCurve(apron);
  const apG = linGrad(...pt(706, 736), ...pt(540, 788), [[0, C.tvRim, 0.58 * tvGlow], [0.34, C.tvSheen, 0.24 * tvGlow], [0.72, C.velvetS, 0.08], [1, C.velvetD, 0.45]]);
  const apCrev = linGrad(...pt(620, 712), ...pt(624, 748), [[0, C.velvetD, 0.74], [0.55, C.velvetD, 0.24], [1, C.velvetD, 0]]);
  back += inked(apronD, C.velvetM, 3.6 * scale)
    + velvetDamask(apronD, [pt(532, 738), pt(704, 706), pt(698, 770), pt(536, 820)], { cols: 2.2, rows: 1.25, scale: scale * 0.86, seed: 331, darkAmt: 0.36 })
    + clipTo(apronD, `<defs>${apG.def}${apCrev.def}</defs><path d="${apronD}" fill="url(#${apG.id})"/><path d="${apronD}" fill="url(#${apCrev.id})"/>`
      + tvEdgeRim([pt(701, 708), pt(695, 768), pt(624, 794)], 3.8 * scale, tvGlow, 0.94))
    + stroke(apronD, INK, 3.4 * scale)
    + pipedSeam([pt(536, 820), pt(622, 796), pt(698, 770)], 2.8 * scale);

  // Plump boxed seat cushion (D5-F6, tighter xMax=712) bathed in plush cool icy-blue TV light across E5-F6
  const seatTop = [pt(418, 636), pt(564, 626), pt(708, 648), pt(544, 678)];
  const seatTopD = absCurve(seatTop);
  const seatBox = [pt(540, 676), pt(710, 648), pt(712, 698), pt(540, 740), pt(364, 714), pt(364, 662)];
  const seatBoxD = absCurve(seatBox);
  const stTv = linGrad(...pt(710, 650), ...pt(520, 654), [[0, C.tvRim, 0.72 * tvGlow], [0.42, C.tvSheen, 0.38 * tvGlow], [0.76, C.tvSheen, 0.10 * tvGlow], [1, C.velvetD, 0.32]]);
  const sbTv = linGrad(...pt(714, 672), ...pt(555, 718), [[0, C.tvRim, 0.68 * tvGlow], [0.36, C.tvSheen, 0.30 * tvGlow], [0.75, C.velvetS, 0.08], [1, C.velvetD, 0.38]]);
  back += inked(seatTopD, C.velvetM, 3.4 * scale)
    + clipTo(seatTopD, `<defs>${stTv.def}</defs><path d="${seatTopD}" fill="url(#${stTv.id})"/>`)
    + velvetDamask(seatTopD, [pt(476, 630), pt(672, 634), pt(708, 656), pt(542, 678)], { cols: 2.5, rows: 1.4, scale: scale * 0.72, seed: 335, litSide: "all", darkAmt: 0.20, hiCol: mix(C.goldL, C.tvRim, 0.45 * tvGlow) })
    + clipTo(seatTopD, tvEdgeRim([pt(564, 672), pt(706, 649)], 3.8 * scale, tvGlow, 0.94))
    + stroke(seatTopD, INK, 3.0 * scale)
    + inked(seatBoxD, C.velvetM, 3.6 * scale)
    + clipTo(seatBoxD, `<defs>${sbTv.def}</defs><path d="${seatBoxD}" fill="url(#${sbTv.id})"/>`)
    + velvetDamask(seatBoxD, [pt(538, 676), pt(712, 648), pt(712, 700), pt(538, 738)], { cols: 2.4, rows: 1.15, scale: scale * 0.85, seed: 337, darkAmt: 0.28, hiCol: mix(C.goldL, C.tvRim, 0.42 * tvGlow) })
    + clipTo(seatBoxD, tvEdgeRim([pt(610, 666), pt(709, 650), pt(710, 697), pt(648, 714)], 4.0 * scale, tvGlow, 0.94))
    + stroke(seatBoxD, INK, 3.4 * scale)
    + pipedSeam([pt(542, 676), pt(636, 660), pt(710, 648)], 2.8 * scale)
    + pipedSeam([pt(540, 738), pt(632, 720), pt(710, 700)], 2.6 * scale);

  if (pillow) back += drawPillow(pt, scale, tvGlow);

  // ---- FRONT LAYER (in front of a person sitting in the chair)
  let front = turnedChairLeg(...pt(526, 820), ...pt(528, 918), 38, { scale, tvGlow, dark: 0.14 });

  // Near left wing & outer cheek (A1-B5) with smooth gradient shading (ZERO hard seams!)
  const wingL = [
    pt(276, 314), pt(318, 356), pt(338, 434), pt(344, 516),
    pt(344, 588), pt(294, 608), pt(268, 510), pt(226, 408), pt(206, 338), pt(228, 316),
  ];
  const wingLD = absCurve(wingL);
  const wlG = linGrad(...pt(344, 440), ...pt(210, 460), [[0, C.tvRim, 0.24 * tvGlow], [0.22, C.velvetL, 0.10], [0.55, C.velvetS, 0.22], [1, C.velvetD, 0.62]]);
  front += inked(wingLD, C.velvetM, 4.0 * scale)
    + velvetDamask(wingLD, [pt(206, 326), pt(298, 318), pt(348, 594), pt(276, 604)], { cols: 1.5, rows: 2.8, scale: scale * 0.94, seed: 347, darkAmt: 0.44, bowX: -10 * scale })
    + clipTo(wingLD, `<defs>${wlG.def}</defs><path d="${wingLD}" fill="url(#${wlG.id})"/>`
      + tvEdgeRim([pt(284, 326), pt(317, 368), pt(335, 444), pt(341, 524)], 2.8 * scale, tvGlow, 0.80))
    + stroke(wingLD, INK, 3.6 * scale)
    + pipedSeam([pt(250, 314), pt(286, 324), pt(320, 368), pt(338, 444), pt(344, 526), pt(344, 586)], 2.8 * scale);

  // Near left rolled armrest & front scroll (B4-D7, smooth gradient light & deep under-roll shadow — NO pasted oval knob!)
  const armL = [
    pt(318, 594), pt(472, 588), pt(528, 604), pt(546, 646),
    pt(540, 694), pt(540, 822), pt(346, 794), pt(306, 676),
  ];
  const armLD = absCurve(armL);
  const scrollL = [pt(488, 602), pt(530, 608), pt(546, 646), pt(536, 692), pt(502, 690), pt(488, 646)];
  const scrollLD = absCurve(scrollL);
  const alG = linGrad(...pt(548, 680), ...pt(450, 740), [[0, C.tvRim, 0.40 * tvGlow], [0.30, C.tvSheen, 0.14 * tvGlow], [0.65, C.velvetS, 0.10], [1, C.velvetD, 0.46]]);
  const alUnder = linGrad(...pt(468, 674), ...pt(468, 728), [[0, C.velvetD, 0.72], [0.55, C.velvetD, 0.25], [1, C.velvetD, 0]]);
  const scLG = linGrad(...pt(548, 644), ...pt(488, 654), [[0, C.tvRim, 0.52 * tvGlow], [0.40, C.velvetL, 0.12], [1, C.velvetD, 0.52]]);
  front += inked(armLD, C.velvetM, 3.8 * scale)
    + velvetDamask(armLD, [pt(320, 592), pt(528, 604), pt(540, 820), pt(346, 792)], { cols: 2.2, rows: 2.2, scale: scale * 0.9, seed: 353, darkAmt: 0.44, bowY: -10 * scale })
    + clipTo(armLD, `<defs>${alG.def}${alUnder.def}</defs><path d="${armLD}" fill="url(#${alG.id})"/><path d="${armLD}" fill="url(#${alUnder.id})"/>`
      + tvEdgeRim([pt(474, 593), pt(530, 608), pt(544, 646), pt(538, 694), pt(538, 814)], 3.4 * scale, tvGlow, 0.88))
    + stroke(armLD, INK, 3.6 * scale)
    + inked(scrollLD, C.velvetM, 3.4 * scale)
    + velvetDamask(scrollLD, [pt(488, 602), pt(546, 608), pt(538, 692), pt(488, 690)], { cols: 1, rows: 1.2, scale: scale * 0.78, seed: 359, darkAmt: 0.42 })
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

// Close front-3/4 framing (chairNear compatibility export with matching baroque damask, openwork lace & TV edge rim)
export function armchairFrontNear({ tvGlow = 1 } = {}) {
  const backPts = [
    [-260, 560], [-60, 518], [160, 512], [358, 535], [462, 586],
    [535, 760], [742, 975], [804, 1135], [798, 1345], [760, 1525], [735, 1760], [-260, 1760],
  ];
  const backD = absCurve(backPts);
  const mid = inked(backD, C.velvetM, 5.2)
    + velvetDamask(backD, [-220, 512, 804, 1760], { cols: 4, rows: 5, scale: 1.6, seed: 361, darkAmt: 0.44 })
    + clipTo(backD, tvEdgeRim([[452, 584], [740, 978], [800, 1138], [794, 1346], [760, 1515]], 4.6, tvGlow, 0.86))
    + stroke(backD, INK, 4.8)
    + laceDoily(76, 513, 382, 222, { scale: 1.75, tvGlow, archTop: true });
  const armL = [[-260, 1692], [148, 1686], [238, 1732], [279, 1835], [276, 2180], [-260, 2180]];
  const armR = [[822, 1745], [872, 1656], [980, 1647], [1340, 1665], [1340, 2180], [808, 2180]];
  const armLD = absCurve(armL), armRD = absCurve(armR);
  const front = inked(armLD, C.velvetM, 5.0)
    + velvetDamask(armLD, [-220, 1686, 280, 2160], { cols: 2.5, rows: 1.8, scale: 1.65, seed: 373, darkAmt: 0.46 })
    + clipTo(armLD, tvEdgeRim([[148, 1688], [238, 1734], [276, 1838], [274, 2060]], 4.6, tvGlow, 0.82))
    + stroke(armLD, INK, 4.8)
    + inked(armRD, C.velvetM, 5.0)
    + velvetDamask(armRD, [808, 1647, 1340, 2160], { cols: 2.5, rows: 1.8, scale: 1.65, seed: 383, darkAmt: 0.36 })
    + clipTo(armRD, tvEdgeRim([[872, 1658], [986, 1650], [1220, 1662]], 4.8, tvGlow, 0.88))
    + stroke(armRD, INK, 4.8);
  return {
    back: mid,
    front,
    at: { seat: [445, 1640], backTop: [220, 520], armL: [140, 1692], armR: [955, 1654] },
  };
}
