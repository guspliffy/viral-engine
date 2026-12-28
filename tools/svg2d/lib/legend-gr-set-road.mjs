// The Green Ribbon — Set R: The Road at Night (shots 24 A, 24 B, 25, 26).
// Truth: storyboards/series/legend/green-ribbon/design/room/road-ruler.jpg & design/ref/k8-road-v2.jpg.
// NO GREEN ANYWHERE (emerald green exists only on ribbon and tie). No Math.random, no clock, no bitmaps.
// ============================== USAGE ==============================
//   import { road } from "./legend-gr-set-road.mjs";
//   per frame: GR.resetIds(); GR.mood("road") FIRST;
//              const R = road(view, { t, speed, skid, stop, skip });
//   layer order:
//     R.back  (sky, clouds, hills, trees, fence, ditch, wet asphalt, glints, car, cans & strings, splashes, back rain)
//       -> people on the road / kneeling in the puddle (shots 25, 26)
//     R.mid   (empty; kept for standard set contract)
//     R.front (big foreground puddle rings from y 1720, sparse front rain drops)
//     R.light (headlight cones/glows, lamp blooms, skid whiteout at skid -> 1)
//       -> GR.grade() + GR.vignette()
//   Painted >= 240 px past every edge (-260..1340 x -260..2180). Static geometry cached without IDs.
//   RETURNS { back, mid, front, light, at }:
//     ditch at: { roadY, puddleY, jackAt, nellAt, carLamps, bumper, cans, horizon }
//     drive at: { vanish, carCenter, carBox, tailLamps, bumper, cans, horizon }
// ===================================================================
import * as GR from "./legend-gr-look.mjs";
import { rain, splashes } from "./folklore/elements/weather.mjs";
import { rings } from "./folklore/elements/water.mjs";

const { clamp, sm, lerp, mix, r1, poly, curve, blob, swell } = GR;
const INK = GR.E.ink, TAU = Math.PI * 2;
const VIEW_MAP = {
  ditch: "ditch", crash: "ditch", k8: "ditch", "25": "ditch", "26": "ditch",
  drive: "drive", car: "drive", chase: "drive", "24": "drive", skid: "drive",
};

const op3 = (v) => clamp(v, 0, 1).toFixed(3);
const f3 = (d, c, o = 1) => o >= 0.9995
  ? `<path d="${d}" fill="${c}"/>`
  : `<path d="${d}" fill="${c}" opacity="${op3(o)}"/>`;
const l3 = (d, c, w, o = 1) =>
  `<path d="${d}" fill="none" stroke="${c}" stroke-width="${r1(w)}" stroke-linecap="round" stroke-linejoin="round"${o >= 0.9995 ? "" : ` opacity="${op3(o)}"`}/>`;

const mkScene = (lamps, light = "#b8c7e4", mid = "#4e628c") => ({
  dark: "#0c0d16",
  light,
  mid,
  lamps,
});

const rotPt = (x, y, cx, cy, deg) => {
  const a = (deg * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a), dx = x - cx, dy = y - cy;
  return [cx + dx * c - dy * s, cy + dx * s + dy * c];
};

// ---- Wet road recipe (from design/room/wet-road-recipe.mjs) ----
const h = (a, b = 0) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
const hash = (a, b = 0) => h(a, b);
const g = (a, b) => (h(a, b) + h(a, b + 0.31) + h(a, b + 0.57) + h(a, b + 0.83) - 2) / 1.15;
const n1 = (y, s) => { const i = Math.floor(y), f = y - i, u = f * f * (3 - 2 * f); return h(i, s) * (1 - u) + h(i + 1, s) * u; };

export function glint({ a, b, w0, w1, seed = 1, t = 0, hot = "#fff0cc", mid = "#e2ab66", low = "#8a6242", k = 1 }) {
  const P = { hot: ["", "", ""], mid: ["", "", ""], low: ["", "", ""] };
  let y = a[1], i = 0;
  while (y < b[1]) {
    const u = (y - a[1]) / (b[1] - a[1]), w = w0 + (w1 - w0) * u, step = (2.6 + 3.2 * u) * 1.0;
    const cl = n1(y / (26 + 34 * u), seed), cl2 = n1(y / (9 + 9 * u), seed + 5);
    const str = Math.max(0, cl * 0.75 + cl2 * 0.55 - 0.28) * (1 - 0.35 * u);
    const cx = a[0] + (b[0] - a[0]) * u + (n1(y / 70, seed + 9) - 0.5) * w * 0.9, m = 2 + Math.round(7 * str);
    for (let j = 0; j < m; j++) {
      const r = g(i * 7 + j, seed), d = Math.abs(r), x = cx + r * w * (1.15 + 0.5 * (1 - str));
      const L = w * (0.12 + 0.55 * h(i, j + seed) * (1 - 0.6 * d)) * (0.5 + str);
      const c = d < 0.34 && str > 0.34 ? "hot" : d < 0.7 && str > 0.2 ? "mid" : "low";
      P[c][(i + j) % 3] += `M${(x - L / 2).toFixed(0)} ${(y + h(j, i) * step).toFixed(1)}h${Math.max(2, L).toFixed(0)}`;
    }
    y += step; i++;
  }
  const sw = 2.2 * k, op = (q) => (0.82 + 0.18 * Math.sin(t * (3.1 + q * 1.7) + q * 2.1 + seed)).toFixed(3);
  let s = "";
  const mx = (a[0] + b[0]) / 2, id = "gw" + seed;
  s += `<radialGradient id="${id}"><stop offset="0" stop-color="${mid}" stop-opacity="0.300"/><stop offset="1" stop-color="${mid}" stop-opacity="0.000"/></radialGradient><ellipse cx="0" cy="0" rx="1" ry="1" fill="url(#${id})" transform="translate(${mx.toFixed(1)} ${((a[1] + b[1]) / 2).toFixed(1)}) skewX(${(-Math.atan2(b[0] - a[0], b[1] - a[1]) * -57.3).toFixed(1)}) scale(${((w0 + w1) * 1.3).toFixed(1)} ${((b[1] - a[1]) * 0.56).toFixed(1)})"/>`;
  for (const [c, col, o, z] of [["low", low, 0.55, 1], ["mid", mid, 0.8, 1.1], ["hot", hot, 0.95, 1.35]]) {
    for (let q = 0; q < 3; q++) {
      if (P[c][q]) s += `<path d="${P[c][q]}" stroke="${col}" stroke-width="${(sw * z).toFixed(1)}" stroke-linecap="round" fill="none" opacity="${(o * op(q)).toFixed(3)}"/>`;
    }
  }
  return s;
}

export function wet({ y0, y1, x0 = 0, x1 = 1080, seed = 3 }) {
  let d = ["", "", "", ""], v = "";
  for (let y = y0, i = 0; y < y1; i++) {
    const u = (y - y0) / (y1 - y0);
    for (let j = 0; j < 7; j++) {
      const L = 14 + 90 * h(i, j) * (0.5 + u);
      d[(i * 3 + j) % 4] += `M${(x0 + (x1 - x0) * h(i, j + 40)).toFixed(0)} ${(y + 6 * h(j, i)).toFixed(0)}h${L.toFixed(0)}`;
    }
    y += 5 + 6 * u;
  }
  for (let i = 0; i < 150; i++) {
    const x = x0 + (x1 - x0) * h(i, seed), y = y0 + (y1 - y0) * h(i, seed + 1);
    v += `M${x.toFixed(0)} ${y.toFixed(0)}v${(18 + 60 * h(i, seed + 2)).toFixed(0)}`;
  }
  return [["#2b3452", "0.750", 2], ["#07080f", "0.800", 3], ["#4a4a5c", "0.400", 1.4], ["#05060c", "0.700", 2.4]]
    .map(([c, o, w], q) => `<path d="${d[q]}" stroke="${c}" stroke-width="${w}" opacity="${o}" fill="none" stroke-linecap="round"/>`)
    .join("") + `<path d="${v}" stroke="#05060c" stroke-width="2" opacity="0.500" fill="none"/>`;
}

// ---- Shared drawing helpers ----
function tinCan(cx, cy, w, h0, deg, openLeft = true, bounceCol = null, bounceAmt = 0, inkW = 2.6) {
  const hw = w * 0.5, hh = h0 * 0.5, rx = Math.max(4, h0 * 0.24), s = openLeft ? -1 : 1;
  const ex = s * hw * 0.88, bx = -ex;
  const body = `M${r1(bx)},${r1(-hh)}L${r1(ex)},${r1(-hh)}A${r1(rx)},${r1(hh)} 0 0 ${openLeft ? 0 : 1} ${r1(ex)},${r1(hh)}L${r1(bx)},${r1(hh)}A${r1(rx)},${r1(hh)} 0 0 ${openLeft ? 1 : 0} ${r1(bx)},${r1(-hh)}Z`;
  let out = f3(body, "#737b8e");
  out += f3(`M${r1(bx)},${r1(-hh)}L${r1(ex)},${r1(-hh)}L${r1(ex)},${r1(-hh * 0.25)}L${r1(bx)},${r1(-hh * 0.25)}Z`, "#b7c1d4", 0.72);
  out += f3(`M${r1(bx)},${r1(-hh * 0.78)}L${r1(ex)},${r1(-hh * 0.78)}L${r1(ex)},${r1(-hh * 0.48)}L${r1(bx)},${r1(-hh * 0.48)}Z`, "#e4eaf6", 0.78);
  out += f3(`M${r1(bx)},${r1(hh * 0.18)}L${r1(ex)},${r1(hh * 0.18)}L${r1(ex)},${r1(hh)}L${r1(bx)},${r1(hh)}Z`, "#2d3242", 0.82);
  if (bounceCol && bounceAmt > 0.02) {
    out += f3(`M${r1(bx)},${r1(-hh * 0.94)}L${r1(ex)},${r1(-hh * 0.94)}L${r1(ex)},${r1(-hh * 0.18)}L${r1(bx)},${r1(-hh * 0.18)}Z`, bounceCol, clamp(bounceAmt, 0, 0.75));
    out += l3(`M${r1(bx)},${r1(-hh * 0.82)}L${r1(ex)},${r1(-hh * 0.82)}`, bounceCol, Math.max(1.8, inkW * 0.9), clamp(bounceAmt * 1.15, 0, 0.9));
  }
  let ribsD = "", ribsL = "";
  for (let i = 1; i <= 5; i++) {
    const u = lerp(bx, ex, i / 6), sw = openLeft ? 0 : 1;
    ribsD += `M${r1(u)},${r1(-hh * 0.92)}A${r1(rx * 0.85)},${r1(hh * 0.92)} 0 0 ${sw} ${r1(u)},${r1(hh * 0.92)}`;
    ribsL += `M${r1(u - s * 2.1)},${r1(-hh * 0.88)}A${r1(rx * 0.85)},${r1(hh * 0.88)} 0 0 ${sw} ${r1(u - s * 2.1)},${r1(hh * 0.88)}`;
  }
  out += l3(ribsD, "#1c202e", Math.max(1.2, inkW * 0.58), 0.78) + l3(ribsL, "#dce3f2", Math.max(0.9, inkW * 0.4), 0.55);
  out += `<ellipse cx="${r1(ex)}" cy="0" rx="${r1(rx)}" ry="${r1(hh)}" fill="#161926" stroke="${INK}" stroke-width="${r1(inkW)}"/>`;
  out += `<ellipse cx="${r1(ex - s * rx * 0.18)}" cy="0" rx="${r1(rx * 0.64)}" ry="${r1(hh * 0.74)}" fill="#0c0f18" stroke="#5b6376" stroke-width="${r1(Math.max(1, inkW * 0.45))}"/>`;
  out += l3(body, INK, inkW);
  const attach = rotPt(cx + bx * 0.95, cy - hh * 0.2, cx, cy, deg);
  return { svg: `<g transform="translate(${r1(cx)},${r1(cy)}) rotate(${r1(deg)})">${out}</g>`, attach };
}

function twineString(ax, ay, bx, by, slack = 0.16, sway = 0, litCol = "#e3d1ae", w = 2.6) {
  const dx = bx - ax, dy = by - ay, dist = Math.hypot(dx, dy) || 1;
  const sag = dist * slack;
  const c1x = lerp(ax, bx, 0.32) + sway * 0.65, c1y = lerp(ay, by, 0.36) + sag * 0.72;
  const c2x = lerp(ax, bx, 0.72) + sway, c2y = lerp(ay, by, 0.76) + sag * 0.65;
  const d = `M${r1(ax)},${r1(ay)}C${r1(c1x)},${r1(c1y)} ${r1(c2x)},${r1(c2y)} ${r1(bx)},${r1(by)}`;
  return l3(d, INK, w + 2.2, 0.88) + l3(d, litCol, w, 0.94) + l3(d, "#faf0d7", w * 0.45, 0.62);
}

// Smooth night sky gradient (dynamic ID) + cacheable ragged torn storm clouds
function skyGradSvg(horizonY, topCol, botCol) {
  const id = GR.uid("rd");
  return (
    `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="-260" x2="0" y2="${r1(horizonY + 80)}">` +
    `<stop offset="0" stop-color="${topCol}"/><stop offset="1" stop-color="${botCol}"/></linearGradient>` +
    `<rect x="-260" y="-260" width="1600" height="${r1(horizonY + 420)}" fill="url(#${id})"/>`
  );
}

function tornCloudsStatic(horizonY, seed, cols) {
  let out = "";
  for (let i = 0; i < 20; i++) {
    const cx = lerp(-180, 1260, hash(i, seed + 1)), cy = lerp(-60, horizonY - 25, hash(i, seed + 2));
    const rw = 150 + 260 * hash(i, seed + 3), rh = 22 + 46 * hash(i, seed + 4);
    const pts = [];
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * TAU, jit = 0.58 + 0.62 * hash(i * 17 + k, seed + 5);
      pts.push([cx + Math.cos(a) * rw * jit, cy + Math.sin(a) * rh * jit - Math.cos(a * 2) * 10]);
    }
    const col = cols[i % cols.length];
    out += f3(curve(pts, true), col, i % 3 === 0 ? 0.54 : 0.42);
  }
  return out;
}

// Leafy uneven treeline silhouette (domed scalloped puffs, never a smooth wave)
function leafyRidgePath(x0, x1, yFn, stepMin, stepMax, puffMin, puffMax, seed, bottomY) {
  let x = x0, i = 0, d = `M${r1(x0)},${r1(yFn(x0))}`;
  while (x < x1) {
    const st = lerp(stepMin, stepMax, hash(i, seed + 1));
    const nx = Math.min(x1, x + st);
    const y1 = yFn(x), y2 = yFn(nx);
    const lift = lerp(puffMin, puffMax, hash(i, seed + 2));
    const skew = (hash(i, seed + 3) - 0.5) * st * 0.45;
    const mx = (x + nx) * 0.5 + skew, my = Math.min(y1, y2) - lift;
    const dip = lerp(2, 9, hash(i, seed + 4));
    d += `Q${r1(mx)},${r1(my)} ${r1(nx)},${r1(y2 + dip)}`;
    x = nx; i++;
  }
  return { top: d, closed: d + `L${r1(x1)},${r1(bottomY)}L${r1(x0)},${r1(bottomY)}Z` };
}

// Organic weed tuft: 9..14 bent tapering blades, #1d1f1c..#4a4128, warm tips ONLY near lamp, zero green
const WEED_COLS = ["#1d1f1c", "#262520", "#312d23", "#3e3726", "#4a4128"];
function weedTuft(cx, cy, count, minL, maxL, seed, litBoost = 0) {
  const buckets = ["", "", "", "", ""];
  let warmTips = "";
  for (let i = 0; i < count; i++) {
    const u = count > 1 ? i / (count - 1) : 0.5;
    const bx = cx + (u - 0.5) * 24 + (hash(i, seed + 1) - 0.5) * 8;
    const by = cy + (hash(i, seed + 2) - 0.5) * 6;
    const len = lerp(minL, maxL, hash(i, seed + 3));
    const bw = lerp(2.4, 4.8, len / 90);
    // Fan outward & bend gracefully so every blade curves (no vertical sticks)
    const side = (u - 0.5) * 1.85 + (hash(i, seed + 4) - 0.5) * 0.52;
    const dir = Math.abs(side) < 0.18 ? (i % 2 ? 0.32 : -0.32) : side;
    const tipX = bx + dir * len * lerp(0.48, 0.86, hash(i, seed + 5));
    const tipY = by - len * lerp(0.56, 0.92, 1 - Math.min(0.65, Math.abs(dir) * 0.45));
    const ctrlX = bx + dir * len * 0.24, ctrlY = by - len * 0.62;
    const nx = -dir * 0.15, ny = 0.2;
    const blade =
      `M${r1(bx - bw * 0.5)},${r1(by + 2)}` +
      `Q${r1(ctrlX - bw * 0.28)},${r1(ctrlY)} ${r1(tipX)},${r1(tipY)}` +
      `Q${r1(ctrlX + bw * 0.38 + nx)},${r1(ctrlY + ny)} ${r1(bx + bw * 0.5)},${r1(by + 2)}Z`;
    const ci = Math.min(4, Math.floor(hash(i, seed + 6) * (2.6 + litBoost * 2.35)));
    buckets[ci] += blade;
    if (litBoost > 0.48 && hash(i, seed + 7) > 0.45) {
      // Upper 32% of blade catching warm headlight spill
      const t0 = 0.68, mt = 1 - t0;
      const q0x = mt * mt * bx + 2 * t0 * mt * ctrlX + t0 * t0 * tipX;
      const q0y = mt * mt * by + 2 * t0 * mt * ctrlY + t0 * t0 * tipY;
      const q1x = mt * ctrlX + t0 * tipX, q1y = mt * ctrlY + t0 * tipY;
      warmTips += `M${r1(q0x)},${r1(q0y)}Q${r1(q1x)},${r1(q1y)} ${r1(tipX)},${r1(tipY)}`;
    }
  }
  let out = "";
  for (let c = 0; c < 5; c++) if (buckets[c]) out += f3(buckets[c], WEED_COLS[c], 0.95);
  if (warmTips) out += l3(warmTips, "#8a7547", 1.7, clamp(litBoost * 0.66, 0, 0.68));
  return out;
}

// Fine animated back-rain curtain (1.2..2 px, 40..110 px, #8d99b8 at 0.35..0.60, warm ONLY in lamp zone)
function fineRain(t, { count = 240, slope = -0.23, seed = 51, skip = null, warmPts = null }) {
  const b = ["", "", ""];
  let warm = "";
  const blocked = (x, y) => skip && skip.some((r) => x >= r[0] && x <= r[2] && y >= r[1] && y <= r[3]);
  for (let i = 0; i < count; i++) {
    const len = lerp(40, 110, hash(i, seed + 1));
    const spd = lerp(1120, 1820, hash(i, seed + 2));
    const y0 = (((hash(i, seed + 3) * 2320 + t * spd) % 2320) + 2320) % 2320 - 220;
    const x0 = (((hash(i, seed + 4) * 1600 + t * spd * slope) % 1600) + 1600) % 1600 - 240;
    if (blocked(x0, y0)) continue;
    b[i % 3] += `M${r1(x0)} ${r1(y0)}l${r1(len * slope)} ${r1(len)}`;
  }
  if (warmPts) {
    for (const [x0, y0, len] of warmPts) {
      if (blocked(x0, y0)) continue;
      warm += `M${r1(x0)} ${r1(y0)}l${r1(len * slope)} ${r1(len)}`;
    }
  }
  const sw = [1.2, 1.55, 1.9], ops = ["0.360", "0.480", "0.580"];
  let out = "";
  for (let k = 0; k < 3; k++) {
    if (b[k]) out += `<path d="${b[k]}" fill="none" stroke="#8d99b8" stroke-width="${sw[k]}" stroke-linecap="round" opacity="${ops[k]}"/>`;
  }
  if (warm) out += `<path d="${warm}" fill="none" stroke="#ffebc2" stroke-width="1.6" stroke-linecap="round" opacity="0.680"/>`;
  return out;
}

// ============================================================================
// VIEW 1: "ditch" (shots 25, 26 — road-ruler.jpg / k8-road-v2.jpg)
// ============================================================================
const DITCH_ROAD_PATH = "M310,395Q520,392 780,435Q1040,485 1340,655L1340,2180L-260,2180L-260,880Q-40,700 85,560Q180,460 310,395Z";
const DRIVE_ROAD_PATH = "M540,600L1640,2180L-560,2180Z";
const CACHE = { ditchKey: "", ditchBg: "", ditchWet: "", ditchBank: "", ditchFg: "", driveKey: "", driveBg: "", driveWet: "", driveRimL: "", driveRimR: "" };

function buildDitchStatic() {
  let bg = tornCloudsStatic(350, 11, ["#131c35", "#354a7a", "#223259"]);

  // Far misty hill behind treeline
  const hill = [[-260, 290], [80, 255], [320, 232], [540, 208], [720, 252], [960, 195], [1340, 215]];
  bg += f3(curve(hill, false) + "L1340,460L-260,460Z", "#223052");

  // Two-layer leafy woods with uneven scalloped crowns
  const farY = (x) => 262 - sm(710, 970, x) * 96 - sm(980, 1200, x) * 20 + Math.sin(((x - 240) / 680) * Math.PI) * 26;
  const nearY = (x) => 316 - sm(750, 1040, x) * 62 + Math.sin(((x - 260) / 640) * Math.PI) * 14;
  const farWoods = leafyRidgePath(-260, 1340, farY, 14, 42, 10, 44, 21, 470);
  const nearWoods = leafyRidgePath(-260, 1340, nearY, 13, 36, 9, 36, 29, 490);
  bg += f3(farWoods.closed, "#172038") + l3(farWoods.top, "#3c4f7d", 2.0, 0.34);
  bg += f3("M500,300Q860,285 1340,235L1340,385Q900,390 500,398Z", "#29395e", 0.32);
  bg += f3(nearWoods.closed, "#0e1424");
  let woodTrunks = "";
  for (let i = 0; i < 40; i++) {
    const x = lerp(-160, 1260, hash(i, 31));
    const y0 = nearY(x) + lerp(10, 46, hash(i, 32));
    woodTrunks += `M${r1(x)},${r1(y0)}L${r1(x + (hash(i, 33) - 0.5) * 10)},${r1(y0 + 38 + 42 * hash(i, 34))}`;
  }
  bg += l3(woodTrunks, "#243254", 2.2, 0.34);

  // Right grassy/weedy hillside bank (brown & blue-black, NO green)
  bg += f3("M360,365Q620,355 860,320L1340,260L1340,680Q980,530 700,450Q500,400 360,395Z", "#181d2c");

  // Wooden fence 760,350 to 1080,300 (extended 690..1300)
  const fenceY = (x) => lerp(350, 300, (x - 760) / 320);
  const rail1 = `M690,${r1(fenceY(690) + 12)}Q890,${r1(fenceY(890) + 10)} 1300,${r1(fenceY(1300) + 10)}`;
  const rail2 = `M690,${r1(fenceY(690) + 36)}Q890,${r1(fenceY(890) + 34)} 1300,${r1(fenceY(1300) + 36)}`;
  bg += l3(rail1, INK, 11.2, 0.96) + l3(rail1, "#2a2b3b", 6.2) + l3(rail1, "#667aa6", 2.0, 0.62);
  bg += l3(rail2, INK, 10.2, 0.96) + l3(rail2, "#242534", 5.4) + l3(rail2, "#596b94", 1.7, 0.52);
  for (let i = 0; i < 10; i++) {
    const px = 708 + i * 64 + (hash(i, 41) - 0.5) * 10, py = fenceY(px);
    const pw = lerp(9, 17, i / 9), ph = lerp(54, 88, i / 9), lean = (hash(i, 42) - 0.5) * 5;
    const pPoly = poly([[px - pw * 0.5 + lean, py - 4], [px + pw * 0.5 + lean, py - 2], [px + pw * 0.55, py + ph], [px - pw * 0.55, py + ph]]);
    bg += blob(pPoly, "#222332", 2.4, INK);
    bg += l3(`M${r1(px - pw * 0.32 + lean)},${r1(py)}L${r1(px - pw * 0.32)},${r1(py + ph - 6)}`, "#6f84ad", 2.2, 0.58);
  }
  // Small dark bent weed tufts along fence and right verge (staying above road edge)
  for (let i = 0; i < 16; i++) {
    const u = i / 15, tx = lerp(590, 1260, u), ty = lerp(395, 505, u ** 1.25) + (hash(i, 45) - 0.5) * 20;
    const cnt = 9 + Math.floor(hash(i, 46) * 5);
    bg += weedTuft(tx, ty, cnt, 16, 38, 400 + i * 11, 0.10);
  }

  const ditchWet = wet({ y0: 395, y1: 2140, x0: -260, x1: 1340, seed: 3 });

  // Left dark muddy ditch bank
  const ditchBank = f3("M-260,360L248,446Q140,562 42,704Q-48,856 -150,1120L-260,1120Z", "#131622");

  // Foreground left ditch weed tufts (strictly on left bank, dark #1d1f1c..#4a4128, warm tips only near lamp)
  let fg = "";
  const tuftPts = [
    [172, 488, 0.95], [134, 504, 0.88], [94, 518, 0.78], [56, 530, 0.62], [18, 544, 0.36],
    [116, 540, 0.66], [76, 562, 0.48], [38, 586, 0.28], [6, 616, 0.18], [-20, 650, 0.14],
    [54, 608, 0.22], [22, 656, 0.16], [4, 704, 0.12], [-14, 754, 0.10], [-42, 560, 0.14], [-56, 620, 0.12],
    [10, 502, 0.28], [48, 512, 0.46], [84, 506, 0.62], [16, 582, 0.20],
  ];
  tuftPts.forEach(([tx, ty, lit], ti) => {
    const cnt = 9 + Math.floor(hash(ti, 65) * 6); // 9..14 bent tapering blades, 36..82 px
    fg += weedTuft(tx, ty, cnt, 36, 82, 600 + ti * 13, lit);
  });

  // ---- OVERHANGING LEFT TREE (trunk 0..60, closed leafy corner above car, 194 leaves: 188 small 14..24px + 6 larger) ----
  // Closed scalloped dark leafy canopy filling top-left corner above the car
  const cornerCanopy =
    "M-260,-260L480,-260L438,-18Q412,18 378,24Q354,48 318,44Q288,74 246,68Q216,104 174,102Q144,144 104,148Q80,196 42,218L-35,280L-260,310Z";
  fg += f3(cornerCanopy, "#090c14");
  const trunk =
    "M-95,585Q-32,415 12,265Q42,160 112,74Q192,-16 308,-120L408,-120Q256,-4 166,88Q84,176 62,285Q48,392 40,565L-95,585Z";
  fg += blob(trunk, "#090c14", 3.4, INK);
  fg += l3("M46,262Q76,166 158,84M22,344Q34,248 76,158M6,438Q18,342 40,262", "#2c3b5e", 2.4, 0.48);
  const branches = [
    [[90, 125], [220, 72], [380, 48], [550, 24], [715, -24]],
    [[64, 185], [185, 138], [325, 118], [460, 106], [605, 80]],
    [[48, 255], [125, 222], [195, 198], [258, 174]],
    [[345, 55], [425, 92], [492, 136], [555, 178]],
    [[235, 126], [305, 152], [382, 182]],
    [[480, 40], [555, 72], [640, 106]],
    [[165, 98], [235, 38], [315, 12]],
    [[410, 52], [472, 18], [535, -18]],
    [[105, 232], [148, 248], [182, 242]],
    [[68, 132], [140, 96], [218, 86]],
    [[255, 58], [292, 92], [332, 118]],
    [[432, 34], [472, 68], [512, 96]],
  ];
  const widths = [32, 22, 14, 11, 10, 10, 12, 10, 7, 11, 9, 9];
  branches.forEach((pts, bi) => {
    fg += swell(pts, widths[bi], "#090c14", 1, 0.96, 0.14);
    fg += l3(curve(pts, false), "#2b3959", Math.max(1.1, widths[bi] * 0.12), 0.28);
  });
  // 188 small leaves (14..24 px -> r = 7..12) in lush protruding clumps anchored to branches/corner + 6 single larger leaves
  const leafClumps = [
    [42, 42, 7, 38, 28], [110, 32, 7, 40, 28], [182, 36, 7, 40, 28], [254, 48, 7, 40, 28],
    [328, 38, 7, 40, 28], [396, 28, 7, 38, 28],
    [72, 116, 7, 36, 26], [142, 108, 7, 38, 26], [212, 92, 7, 38, 26], [52, 182, 7, 34, 26],
    [454, 28, 7, 40, 28], [514, 18, 7, 40, 28], [576, 12, 7, 38, 26], [638, 4, 7, 36, 26], [692, -6, 6, 32, 24],
    [278, 128, 7, 38, 26], [344, 118, 7, 38, 28], [412, 108, 7, 38, 28], [482, 96, 7, 38, 26],
    [552, 86, 7, 38, 26], [616, 86, 7, 36, 26],
    [358, 168, 7, 34, 26], [524, 152, 7, 36, 28],
    [88, 224, 7, 34, 24], [144, 244, 7, 34, 24], [194, 200, 7, 34, 24], [248, 176, 7, 32, 24],
  ];
  let leavesDark = "", leavesBrown = "", leafCount = 0;
  for (let zi = 0; zi < leafClumps.length; zi++) {
    const [zx, zy, nL, sx, sy] = leafClumps[zi];
    for (let k = 0; k < nL; k++, leafCount++) {
      const lx = zx + (hash(zi * 23 + k, 71) - 0.5) * sx;
      const ly = zy + (hash(zi * 23 + k, 72) - 0.5) * sy;
      const ang = hash(zi * 23 + k, 73) * TAU;
      const r = lerp(7, 12, hash(zi * 23 + k, 74)); // 14..24 px leaf length
      const dx = Math.cos(ang) * r, dy = Math.sin(ang) * r, px = -dy * 0.68, py = dx * 0.68;
      const lf = `M${r1(lx - dx)},${r1(ly - dy)}Q${r1(lx + px)},${r1(ly + py)} ${r1(lx + dx)},${r1(ly + dy)}Q${r1(lx - px)},${r1(ly - py)} ${r1(lx - dx)},${r1(ly - dy)}Z`;
      if (leafCount % 8 === 0 && ly > 120) leavesBrown += lf; else leavesDark += lf;
    }
  }
  // Few single larger foreground leaves (26..32 px) on low/inner twigs
  const bigLeaves = [[114, 214], [156, 246], [206, 194], [78, 168], [308, 132], [446, 88]];
  bigLeaves.forEach(([bx, by], bi) => {
    const ang = hash(bi, 79) * TAU, r = lerp(13, 16, hash(bi, 80));
    const dx = Math.cos(ang) * r, dy = Math.sin(ang) * r, px = -dy * 0.64, py = dx * 0.64;
    const lf = `M${r1(bx - dx)},${r1(by - dy)}Q${r1(bx + px)},${r1(by + py)} ${r1(bx + dx)},${r1(by + dy)}Q${r1(bx - px)},${r1(by - py)} ${r1(bx - dx)},${r1(by - dy)}Z`;
    if (bi < 2) leavesBrown += lf; else leavesDark += lf;
  });
  fg += f3(leavesDark, "#090c14", 0.99) + f3(leavesBrown, "#422f1d", 0.90);

  return { ditchBg: bg, ditchWet, ditchBank, ditchFg: fg };
}

// 1955 American saloon in the ditch (exact ruler points, long low boot behind trunk, side #7f7a84, bonnet #c9bfb4 near lamps)
function ditchCarSvg() {
  const gShadow = GR.uid("rd"), gBody = GR.uid("rd"), gNose = GR.uid("rd"), cBody = GR.uid("rd");
  let s =
    `<radialGradient id="${gShadow}"><stop offset="0" stop-color="#05070e" stop-opacity="0.860"/><stop offset="0.58" stop-color="#05070e" stop-opacity="0.520"/><stop offset="1" stop-color="#05070e" stop-opacity="0.000"/></radialGradient>` +
    `<linearGradient id="${gBody}" gradientUnits="userSpaceOnUse" x1="120" y1="440" x2="368" y2="345">` +
    `<stop offset="0" stop-color="#7f7a84"/><stop offset="0.64" stop-color="#7f7a84"/><stop offset="0.85" stop-color="#afa6a2"/><stop offset="1" stop-color="#c9bfb4"/></linearGradient>` +
    `<linearGradient id="${gNose}" gradientUnits="userSpaceOnUse" x1="208" y1="392" x2="372" y2="334">` +
    `<stop offset="0" stop-color="#87818b"/><stop offset="0.46" stop-color="#b5aba4"/><stop offset="1" stop-color="#c9bfb4"/></linearGradient>`;

  // Soft dark contact shadow in the grass (zero hard edges)
  s += `<ellipse cx="202" cy="472" rx="194" ry="52" transform="rotate(-19 202 472)" fill="url(#${gShadow})"/>`;

  // Wheel arch at 130,470 with dark wheel
  s += blob("M96,490Q106,440 134,438Q162,438 168,488Q134,506 96,490Z", "#090b12", 2.8, INK);
  s += `<ellipse cx="131" cy="472" rx="22" ry="27" transform="rotate(-16 131 472)" fill="#151822" stroke="${INK}" stroke-width="2.6"/>`;
  s += `<ellipse cx="131" cy="472" rx="11" ry="14" transform="rotate(-16 131 472)" fill="#2d313d" stroke="#10121a" stroke-width="1.6"/>`;
  s += `<ellipse cx="131" cy="472" rx="4.5" ry="6" transform="rotate(-16 131 472)" fill="#585b68"/>`;

  // 1955 saloon body: tilted roof falling gently behind rear window to a long low boot that disappears behind the tree trunk
  const carBody =
    "M-16,436Q34,412 88,390Q106,352 126,324Q170,298 215,290Q244,295 280,340" +
    "Q330,324 370,325Q384,332 385,350L381,384L356,404L216,466L170,484" +
    "Q166,442 134,439Q104,440 97,494L52,510L-16,516Z";
  s += `<clipPath id="${cBody}"><path d="${carBody}"/></clipPath>`;
  s += blob(carBody, `url(#${gBody})`, 3.2, INK);

  // Side panel strictly in cool shadow (#7f7a84 upper, deeper #5b5764 lower third)
  const sideShadow =
    "M-16,436Q34,412 88,390L206,368L208,466L170,484Q166,442 134,439Q104,440 97,494L52,510L-16,516Z";
  s += f3(sideShadow, "#7f7a84", 0.98);
  s += f3("M-16,472L204,412L206,464L170,484Q166,442 134,439Q104,440 97,494L52,510L-16,516Z", "#5b5764", 0.68);
  // Long low boot deck sloping cleanly back behind the tree trunk
  s += f3("M-16,436Q34,412 88,390L98,402Q40,426 -16,450Z", "#88838e", 0.92);
  s += l3("M-14,436Q36,412 90,390", "#98939e", 1.8, 0.72);

  // Long bonnet top (ONLY bonnet near lamps brightens to #c9bfb4) + subtle centre crest
  const bonnet = "M200,382L280,340Q330,324 370,325L374,342Q300,368 218,402Z";
  s += f3(bonnet, `url(#${gNose})`, 0.97);
  s += l3("M254,356Q306,338 358,331", "#d4cabd", 2.4, 0.76);
  s += l3("M202,382Q288,354 368,334", "#5d5863", 2.0, 0.64);
  // Subtle cool-grey roof sheen (stays in shadow)
  s += f3(curve([[128, 326], [172, 304], [212, 294], [232, 304], [176, 316], [134, 334]], true), "#8c8792", 0.56);

  // Wraparound windshield
  const windsh = "M192,310Q210,300 226,300L270,338Q240,357 204,370Z";
  s += blob(windsh, "#121829", 2.6, INK);
  s += f3("M224,315L240,311L241,321L225,325Z", "#090c16", 0.90);
  s += f3(poly([[208, 312], [222, 308], [238, 351], [216, 362]]), "#4e5e80", 0.36);

  // Dark side windows (front & compact sloped rear side window, leaving a clear long low boot behind it)
  const winF = "M148,320Q169,309 188,306L193,362L149,375Z";
  const winR = "M104,368Q114,338 141,324L142,377L98,389Z";
  s += blob(winF, "#111626", 2.4, INK) + blob(winR, "#101422", 2.4, INK);
  // One slanted light across side windows
  s += f3("M162,313L176,310L156,373L144,376Z", "#6c7b99", 0.34);
  s += l3("M169,312L150,375", "#9aa6be", 2.0, 0.32);

  // Chrome side strip + door seams & handle
  s += l3("M-12,462L198,392", "#b2adb4", 3.0, 0.84) + l3("M-12,466L198,396", INK, 1.8, 0.82);
  s += l3("M144,380L146,442M192,374L198,460", INK, 2.0, 0.78);
  s += l3("M156,396L172,391", "#beb9c0", 2.6, 0.84);

  // Recessed front chrome grille & cross slats
  const grille = poly([[212, 416], [358, 352], [364, 384], [218, 448]]);
  s += blob(grille, "#121520", 2.8, INK);
  for (let i = 1; i <= 4; i++) {
    const u = i / 5;
    s += l3(`M218,${r1(lerp(416, 448, u))}L358,${r1(lerp(352, 384, u))}`, "#b2aba8", 2.0, 0.84);
  }
  for (let i = 1; i <= 9; i++) {
    const u = i / 10, x = lerp(234, 344, u), yT = lerp(406, 358, u);
    s += l3(`M${r1(x)},${r1(yT)}L${r1(x + 4)},${r1(yT + 28)}`, "#6b6875", 1.4, 0.70);
  }
  s += l3(grille, "#c8c0b8", 1.8, 0.72);

  // Front chrome bumper (warm catchlight near lamps)
  const bumper = poly([[186, 464], [376, 378], [386, 388], [378, 404], [206, 480], [184, 476]]);
  s += blob(bumper, "#9b969c", 2.6, INK);
  s += l3("M192,467L376,384", "#d6ccc0", 3.2, 0.88) + l3("M202,475L376,396", "#393742", 2.4, 0.78);

  // Headlight bezels at 223,417 & 350,362 (+ inner companion 328,371)
  s += `<ellipse cx="223" cy="417" rx="19" ry="22" transform="rotate(-14 223 417)" fill="#4b4a56" stroke="${INK}" stroke-width="2.8"/>`;
  s += `<ellipse cx="350" cy="362" rx="17" ry="19" transform="rotate(-14 350 362)" fill="#4b4a56" stroke="${INK}" stroke-width="2.8"/>`;
  s += `<ellipse cx="328" cy="371" rx="12" ry="14" transform="rotate(-14 328 371)" fill="#4b4a56" stroke="${INK}" stroke-width="2.2"/>`;

  // 52 dark brown mud spots & splashes along lower third & round wheel arch (clipped strictly to carBody)
  let mudD = "", mudL = "";
  const addMud = (x, y, r, dark) => {
    const q = `M${r1(x - r)},${r1(y)}a${r1(r)},${r1(r * 0.74)} 0 1 0 ${r1(r * 2)},0a${r1(r)},${r1(r * 0.74)} 0 1 0 ${r1(-r * 2)},0`;
    if (dark) mudD += q; else mudL += q;
  };
  for (let i = 0; i < 34; i++) {
    const x = lerp(18, 206, hash(i, 61));
    const botY = lerp(506, 456, (x - 18) / 188);
    const y = botY - lerp(4, 46, hash(i, 62) ** 1.15);
    const r = 1.8 + 5.2 * hash(i, 63) ** 1.45;
    addMud(x, y, r, i % 3 !== 0);
  }
  for (let i = 0; i < 18; i++) {
    const ang = lerp(-Math.PI * 0.96, -Math.PI * 0.04, hash(i, 66));
    const rad = lerp(34, 54, hash(i, 67));
    const x = 133 + Math.cos(ang) * rad, y = 472 + Math.sin(ang) * rad * 0.88;
    const r = 1.8 + 4.8 * hash(i, 68) ** 1.4;
    addMud(x, y, r, i % 3 !== 0);
  }
  s += `<g clip-path="url(#${cBody})">${f3(mudD, "#241610", 0.90)}${f3(mudL, "#463020", 0.84)}</g>`;
  s += swell([[-16, 436], [88, 390], [126, 324], [170, 298], [215, 290], [248, 304], [280, 340], [370, 325], [385, 350]], 4.0, INK);
  return s;
}

function renderDitch({ t, stop, skip }) {
  const key = `${GR.M.nightSky}|${GR.M.asphaltD}|${GR.M.car}`;
  if (CACHE.ditchKey !== key) {
    Object.assign(CACHE, buildDitchStatic());
    CACHE.ditchKey = key;
  }

  const flk = 1 + 0.045 * Math.sin(t * 17.3) + 0.025 * Math.sin(t * 31.7);
  const lampL = [223, 417], lampR = [350, 362], bumper = [248, 448];

  // Road ground gradient (#1d2336 far -> #12141f mid -> #0c0d16 near), soft #2a3248 band behind car, wet(), & 4 glints
  const gRoad = GR.uid("rd"), gBand = GR.uid("rd"), cRoad = GR.uid("rd");
  const glintOp = op3(clamp(0.96 + (flk - 1) * 0.6, 0.90, 1.0));
  const glintsSvg =
    `<g opacity="${glintOp}">` +
    glint({ a: [362, 470], b: [335, 1010], w0: 34, w1: 52, seed: 11, t }) +
    glint({ a: [235, 520], b: [60, 1500], w0: 34, w1: 74, seed: 12, t }) +
    glint({ a: [520, 1640], b: [515, 1925], w0: 42, w1: 62, seed: 13, t }) +
    glint({ a: [762, 1660], b: [764, 1925], w0: 30, w1: 46, seed: 14, t }) +
    `</g>`;
  const roadSvg =
    `<linearGradient id="${gRoad}" gradientUnits="userSpaceOnUse" x1="0" y1="395" x2="0" y2="1960">` +
    `<stop offset="0" stop-color="#1d2336"/><stop offset="0.52" stop-color="#12141f"/><stop offset="1" stop-color="#0c0d16"/></linearGradient>` +
    `<linearGradient id="${gBand}" gradientUnits="userSpaceOnUse" x1="760" y1="405" x2="620" y2="680">` +
    `<stop offset="0" stop-color="#2a3248" stop-opacity="0.880"/><stop offset="0.46" stop-color="#2a3248" stop-opacity="0.420"/><stop offset="1" stop-color="#2a3248" stop-opacity="0.000"/></linearGradient>` +
    `<clipPath id="${cRoad}"><path d="${DITCH_ROAD_PATH}"/></clipPath>` +
    `<g clip-path="url(#${cRoad})">` +
    `<path d="${DITCH_ROAD_PATH}" fill="url(#${gRoad})"/>` +
    `<path d="M290,380L1360,380L1360,920L240,920Z" fill="url(#${gBand})"/>` +
    CACHE.ditchWet +
    glintsSvg +
    `</g>`;

  // Four tin cans on strings: 95,630 · 95,690 · 285,585 · 335,563 (nearest rolls even when stop: true)
  const roll = Math.sin(t * 2.75) * 34 + Math.sin(t * 1.37) * 8;
  const rollAng = -10 + Math.sin(t * 2.75) * 16;
  const quiver = stop ? 0 : Math.sin(t * 7.2) * 2.2;
  const canSpecs = [
    { x: 335 + quiver * 0.4, y: 563, w: 50, h: 28, ang: 10, openLeft: false, slack: 0.14, sway: 12 },
    { x: 285 - quiver * 0.5, y: 585, w: 62, h: 34, ang: 14, openLeft: false, slack: 0.14, sway: -10 },
    { x: 95 + quiver * 0.7, y: 630, w: 68, h: 37, ang: -8, openLeft: true, slack: 0.16, sway: -14 },
    { x: 95 + roll, y: 690 + Math.sin(t * 2.75 + 0.5) * 6, w: 80, h: 44, ang: rollAng, openLeft: true, slack: 0.18, sway: 18 },
  ];
  let cansSvg = "", stringsSvg = "";
  const canPos = [];
  for (const [ci, c] of canSpecs.entries()) {
    cansSvg += `<ellipse cx="${r1(c.x + 3)}" cy="${r1(c.y + c.h * 0.48)}" rx="${r1(c.w * 0.54)}" ry="${r1(c.h * 0.22)}" fill="#060912" opacity="0.780"/>`;
    const built = tinCan(c.x, c.y, c.w, c.h, c.ang, c.openLeft, "#ffe9b0", ci < 2 ? 0.48 : 0.34, 2.3);
    stringsSvg += twineString(bumper[0] + (ci - 1.5) * 4, bumper[1] + (ci % 2) * 3, built.attach[0], built.attach[1], c.slack, c.sway, "#e4d2ad", 2.4);
    cansSvg += built.svg;
    canPos.push([r1(c.x), r1(c.y)]);
  }

  // Lamp lens cores (warm #ffe9b0, 3-decimal flicker opacity)
  const lampCores =
    `<ellipse cx="223" cy="417" rx="14" ry="17" transform="rotate(-14 223 417)" fill="#ffe9b0" opacity="${op3(0.94 * flk)}"/>` +
    `<ellipse cx="223" cy="417" rx="8" ry="10" transform="rotate(-14 223 417)" fill="#fffef4" opacity="${op3(0.96 * flk)}"/>` +
    `<ellipse cx="350" cy="362" rx="13" ry="15" transform="rotate(-14 350 362)" fill="#ffe9b0" opacity="${op3(0.95 * flk)}"/>` +
    `<ellipse cx="350" cy="362" rx="7.5" ry="9" transform="rotate(-14 350 362)" fill="#fffef4" opacity="${op3(0.97 * flk)}"/>` +
    `<ellipse cx="328" cy="371" rx="9" ry="11" transform="rotate(-14 328 371)" fill="#ffe9b0" opacity="${op3(0.89 * flk)}"/>`;

  // Rain & splashes: twice as many splashes + dense thin #8d99b8 back rain + warm drops ONLY inside cone
  const splashScene = mkScene([
    { x: 223, y: 417, r: 155, col: "#ffe9b0" },
    { x: 350, y: 362, r: 210, col: "#ffe9b0" },
    { x: 525, y: 430, r: 220, col: "#ffe9b0" },
  ]);
  const coolRainScene = mkScene([], "#8d99b8", "#586685");
  const backSplashes = splashes(t, { ground: [465, 1860], power: 0.78, hits: 124, seed: 7, scene: splashScene });
  const warmConeDrops = [];
  for (let i = 0; i < 60; i++) {
    const u = lerp(0.05, 0.92, hash(i, 91)), v = (hash(i, 92) - 0.5) * 2;
    const maxSpread = lerp(18, 72, u);
    const len = lerp(28, 58, hash(i, 93)) * (1 - 0.28 * Math.abs(v));
    const phase = (((hash(i, 94) + t * lerp(2.2, 3.6, hash(i, 95))) % 1) + 1) % 1;
    const bx = lerp(366, 682, u), by = lerp(368, 468, u) + v * maxSpread;
    const x0 = bx - (phase - 0.5) * 14, y0 = by + (phase - 0.5) * 28 - len * 0.5;
    const dx = x0 - 532, dy = y0 + len * 0.5 - 434;
    const ca = 0.934, sa = 0.358; // cos/sin 21 deg
    const rx = (dx * ca + dy * sa) / 192, ry = (-dx * sa + dy * ca) / 74;
    if (x0 > 356 && rx * rx + ry * ry <= 0.96) warmConeDrops.push([x0, y0, len]);
  }
  const backRain =
    rain(t, { layer: "back", power: 0.90, wind: -0.23, len: 0.95, dens: 1.55, seed: 11, scene: coolRainScene, skip }) +
    fineRain(t, { count: 250, slope: -0.23, seed: 53, skip, warmPts: warmConeDrops });
  const frontRain = rain(t, { layer: "front", power: 0.85, wind: -0.23, len: 1.05, dens: 0.48, seed: 19, scene: coolRainScene, skip });

  // Big foreground water rings from y 1720 (no puddle edge, only rings show it) + rolling-can ripple
  const puddleRings = rings(t, [
    { x: 135, y: 1855, t0: -0.4, k: 165, n: 3, every: 2.0, life: 1.8, sq: 0.26 },
    { x: 52, y: 1752, t0: -1.1, k: 102, n: 2, every: 1.8, life: 1.6, sq: 0.26 },
    { x: 325, y: 1792, t0: -0.8, k: 122, n: 3, every: 1.7, life: 1.5, sq: 0.27 },
    { x: 372, y: 1895, t0: -1.5, k: 155, n: 3, every: 2.2, life: 1.9, sq: 0.25 },
    { x: 602, y: 1758, t0: -0.2, k: 114, n: 3, every: 1.65, life: 1.5, sq: 0.27 },
    { x: 830, y: 1742, t0: -0.9, k: 118, n: 3, every: 1.9, life: 1.7, sq: 0.26 },
    { x: 965, y: 1812, t0: -1.3, k: 156, n: 3, every: 2.1, life: 1.8, sq: 0.25 },
    { x: 882, y: 1878, t0: -0.6, k: 130, n: 3, every: 1.8, life: 1.6, sq: 0.26 },
    { x: 525, y: 1898, t0: -1.0, k: 136, n: 3, every: 1.9, life: 1.7, sq: 0.26 },
    { x: canPos[3][0], y: canPos[3][1] + 20, t0: -0.3, k: 56, n: 2, every: 1.0, life: 0.9, sq: 0.28 },
  ], { scene: splashScene, cols: { pale: "#d4e2fa", lit: "#7e98c8" } });

  // Soft radial-gradient lamp cone: begins at lamp (350,362), ends in 0.000 on ALL sides, zero straight/cut edges
  const gL = GR.uid("rd"), gR = GR.uid("rd"), gCone1 = GR.uid("rd"), gCone2 = GR.uid("rd"), gRay = GR.uid("rd");
  const light =
    `<radialGradient id="${gL}"><stop offset="0" stop-color="#fffef5" stop-opacity="${op3(0.88 * flk)}"/><stop offset="0.42" stop-color="#ffe9b0" stop-opacity="${op3(0.48 * flk)}"/><stop offset="1" stop-color="#ffb854" stop-opacity="0.000"/></radialGradient>` +
    `<radialGradient id="${gR}"><stop offset="0" stop-color="#fffef5" stop-opacity="${op3(0.92 * flk)}"/><stop offset="0.42" stop-color="#ffe9b0" stop-opacity="${op3(0.52 * flk)}"/><stop offset="1" stop-color="#ffb854" stop-opacity="0.000"/></radialGradient>` +
    `<radialGradient id="${gCone1}" cx="0.5" cy="0.5" fx="0.14" fy="0.46" r="0.5">` +
    `<stop offset="0" stop-color="#fff6d4" stop-opacity="${op3(0.46 * flk)}"/><stop offset="0.38" stop-color="#ffe9b0" stop-opacity="${op3(0.24 * flk)}"/><stop offset="0.72" stop-color="#ffd98a" stop-opacity="${op3(0.07 * flk)}"/><stop offset="1" stop-color="#ffd580" stop-opacity="0.000"/></radialGradient>` +
    `<radialGradient id="${gCone2}" cx="0.5" cy="0.5" fx="0.16" fy="0.45" r="0.5">` +
    `<stop offset="0" stop-color="#fff0c2" stop-opacity="${op3(0.30 * flk)}"/><stop offset="0.48" stop-color="#ffe29c" stop-opacity="${op3(0.12 * flk)}"/><stop offset="1" stop-color="#ffd580" stop-opacity="0.000"/></radialGradient>` +
    `<radialGradient id="${gRay}" cx="0.5" cy="0.5" fx="0.12" fy="0.5" r="0.5">` +
    `<stop offset="0" stop-color="#fff9e2" stop-opacity="${op3(0.24 * flk)}"/><stop offset="0.55" stop-color="#ffe9b0" stop-opacity="${op3(0.08 * flk)}"/><stop offset="1" stop-color="#ffe9b0" stop-opacity="0.000"/></radialGradient>` +
    `<ellipse cx="554" cy="436" rx="224" ry="86" transform="rotate(20 554 436)" fill="url(#${gCone1})"/>` +
    `<ellipse cx="496" cy="456" rx="184" ry="70" transform="rotate(33 496 456)" fill="url(#${gCone2})"/>` +
    `<ellipse cx="526" cy="414" rx="176" ry="12" transform="rotate(15 526 414)" fill="url(#${gRay})"/>` +
    `<ellipse cx="510" cy="436" rx="164" ry="11" transform="rotate(24 510 436)" fill="url(#${gRay})"/>` +
    `<ellipse cx="482" cy="456" rx="146" ry="10" transform="rotate(34 482 456)" fill="url(#${gRay})"/>` +
    `<circle cx="223" cy="417" r="${r1(52 * flk)}" fill="url(#${gL})"/>` +
    `<circle cx="350" cy="362" r="${r1(64 * flk)}" fill="url(#${gR})"/>`;

  return {
    back: skyGradSvg(350, "#17223f", "#2a3a63") + CACHE.ditchBg + roadSvg + CACHE.ditchBank + ditchCarSvg() + CACHE.ditchFg + stringsSvg + cansSvg + lampCores + backSplashes + backRain,
    mid: "",
    front: puddleRings + frontRain,
    light,
    at: {
      roadY: 1700, puddleY: 1720, jackAt: [260, 1700], nellAt: [680, 1700],
      carLamps: [lampL, lampR], bumper, cans: canPos, horizon: 330,
    },
  };
}

// ============================================================================
// VIEW 2: "drive" (shot 24 A & 24 B with skid 0..1)
// ============================================================================
function buildDriveStatic() {
  let bg = tornCloudsStatic(610, 41, ["#0f1528", "#2d3b62", "#1c2642"]);
  // Distant hills dipping toward vanishing point 540,600
  const hills = [[-260, 465], [60, 498], [320, 560], [540, 588], [760, 558], [1020, 492], [1340, 456]];
  bg += f3(curve(hills, false) + "L1340,720L-260,720Z", "#131b30");

  // Flanking two-layer woods with leafy uneven edges & leaf clusters along the silhouette
  const lFarY = (x) => lerp(225, 575, clamp((x + 260) / 780) ** 1.15);
  const rFarY = (x) => lerp(575, 220, clamp((x - 560) / 780) ** 0.88);
  const lNearY = (x) => lerp(278, 592, clamp((x + 260) / 780) ** 1.12);
  const rNearY = (x) => lerp(592, 272, clamp((x - 560) / 780) ** 0.90);
  const lFar = leafyRidgePath(-260, 520, lFarY, 15, 38, 12, 38, 101, 660);
  const rFar = leafyRidgePath(560, 1340, rFarY, 15, 38, 12, 38, 105, 660);
  const lNear = leafyRidgePath(-260, 522, lNearY, 13, 32, 10, 32, 109, 660);
  const rNear = leafyRidgePath(558, 1340, rNearY, 13, 32, 10, 32, 113, 660);
  bg += f3(lFar.closed, "#121a2e") + f3(rFar.closed, "#121a2e");
  bg += f3(lNear.closed, "#0a0e1a") + f3(rNear.closed, "#0a0e1a");

  // Projecting leaf clusters hugging the inner woods edges (never floating detached in sky)
  let edgeLeavesL = "", edgeLeavesR = "";
  for (let side = 0; side < 2; side++) {
    for (let i = 0; i < 34; i++) {
      const u = i / 33;
      const x = side === 0 ? lerp(-60, 505, u) : lerp(575, 1140, u);
      const r = lerp(14, 6, side === 0 ? u : 1 - u);
      const y = (side === 0 ? lNearY(x) : rNearY(x)) - r * 0.35 + (hash(i + side * 40, 117) - 0.5) * r * 1.05;
      const ang = hash(i + side * 40, 118) * TAU;
      const dx = Math.cos(ang) * r, dy = Math.sin(ang) * r, px = -dy * 0.52, py = dx * 0.52;
      const lf = `M${r1(x - dx)},${r1(y - dy)}Q${r1(x + px)},${r1(y + py)} ${r1(x + dx)},${r1(y + dy)}Q${r1(x - px)},${r1(y - py)} ${r1(x - dx)},${r1(y - dy)}Z`;
      if (side === 0) edgeLeavesL += lf; else edgeLeavesR += lf;
    }
  }
  bg += f3(edgeLeavesL + edgeLeavesR, "#0a0e1a", 0.96);

  // Dark earthy shoulders / ditch verges (NO green)
  bg += f3("M-260,600L1340,600L1340,2180L-260,2180Z", "#0f121d");

  const driveWet = wet({ y0: 600, y1: 2140, x0: -260, x1: 1340, seed: 5 });
  return { driveBg: bg, driveWet, driveRimL: lNear.closed + edgeLeavesL, driveRimR: rNear.closed + edgeLeavesR };
}

// Hand-painted brush lettering "JUST MARRIED" on cardboard sign
const SIGN_JUST = "M-50-24L-34-24M-41-24L-42-8Q-43-3-50-5M-22-24L-21-9Q-18-3-10-5L-7-24M12-22Q4-26 2-19Q2-14 10-12Q16-9 12-5Q4-2-1-6M24-24L44-25M34-24L33-4";
const SIGN_MARRIED = "M-74 28L-71 7L-62 20L-54 7L-52 28M-44 28L-36 7L-28 28M-41 20L-31 19M-20 28L-19 7L-8 8Q-4 13-11 17L-19 17M-12 17L-4 28M4 28L5 7L16 8Q20 13 13 17L5 17M12 17L20 28M29 8L30 28M52 8L40 8L39 28L52 27M40 17L49 17M60 28L61 8Q74 8 74 18Q73 28 60 28";

// 1950s rear saloon: x 330..750, y 620..1010 (centered 540,825)
function rearCarSvg(dist, flk, skidU) {
  const gBumL = GR.uid("rd"), gBumR = GR.uid("rd");
  let c =
    `<radialGradient id="${gBumL}"><stop offset="0" stop-color="#ff5a4d" stop-opacity="${op3(0.62 * flk)}"/><stop offset="0.55" stop-color="#ff3b30" stop-opacity="${op3(0.28 * flk)}"/><stop offset="1" stop-color="#ff3b30" stop-opacity="0.000"/></radialGradient>` +
    `<radialGradient id="${gBumR}"><stop offset="0" stop-color="#ff5a4d" stop-opacity="${op3(0.62 * flk)}"/><stop offset="0.55" stop-color="#ff3b30" stop-opacity="${op3(0.28 * flk)}"/><stop offset="1" stop-color="#ff3b30" stop-opacity="0.000"/></radialGradient>`;

  // Soft ground shadow under chassis
  const gChas = GR.uid("rd");
  c += `<radialGradient id="${gChas}"><stop offset="0" stop-color="#04050b" stop-opacity="0.900"/><stop offset="0.65" stop-color="#04050b" stop-opacity="0.550"/><stop offset="1" stop-color="#04050b" stop-opacity="0.000"/></radialGradient>`;
  c += `<ellipse cx="540" cy="1008" rx="220" ry="34" fill="url(#${gChas})"/>`;

  // Rear rubber tires
  c += blob("M362,932L428,932L424,1008Q395,1016 366,1006Z", "#10121a", 3, INK);
  c += blob("M652,932L718,932L714,1008Q685,1016 656,1006Z", "#10121a", 3, INK);
  c += l3("M378,944L378,1000M408,944L408,1000M670,944L670,1000M700,944L700,1000", "#252936", 2.8, 0.70);

  // Rounded 1950s body with sculpted rear side fins (#b9b3b8 upper, #77737f shadow below edge)
  const body =
    "M408,642Q474,616 540,616Q606,616 672,642L704,740" +
    "Q732,732 746,752Q754,782 748,846L744,938Q640,956 540,956Q440,956 336,938" +
    "L332,846Q326,782 334,752Q348,732 376,740Z";
  c += blob(body, "#b9b3b8", 3.6, INK);

  // One long sleek highlight along the rounded roof crown
  c += f3("M426,634Q540,616 654,634Q642,645 540,636Q438,645 426,634Z", "#dcd6de", 0.78);
  c += l3("M442,630Q540,618 638,630", "#eae5ed", 3.2, 0.56);

  // Side fins sculpted shading & upper chrome fin crests
  c += f3("M336,754Q348,738 378,744L394,752L390,936L338,932Z", "#8f8a94", 0.88);
  c += f3("M744,754Q732,738 702,744L686,752L690,936L742,932Z", "#8b8690", 0.88);
  c += l3("M340,746Q356,738 386,748M740,746Q724,738 694,748", "#dcd6de", 3.4, 0.82);

  // Rounded boot lid (#b9b3b8) with shadow #77737f below the horizontal shoulder edge
  const boot = "M402,748Q540,738 678,748L686,906Q540,918 394,906Z";
  c += f3(boot, "#b9b3b8", 0.94);
  c += f3("M398,828Q540,836 682,828L686,906Q540,918 394,906Z", "#77737f", 0.90);
  c += f3("M336,838L394,832L392,936L338,932Z", "#77737f", 0.84);
  c += f3("M744,838L686,832L688,936L742,932Z", "#77737f", 0.84);
  c += f3("M416,752Q540,744 664,752L658,768Q540,762 422,768Z", "#d3cdd6", 0.68);
  c += l3(boot, INK, 2.4, 0.82);
  c += blob("M494,868L586,868L582,906L498,906Z", "#393d4d", 2.2, INK);
  c += l3("M522,860L558,860", "#d8d3dc", 4.2, 0.88);

  // Small rear window with TWO DARK HEADS CLOSE TOGETHER, hers with the veil (no faces)
  const win = "M432,652Q540,640 648,652L662,732Q540,740 418,732Z";
  c += blob(win, "#101626", 2.8, INK);
  const jackSil = "M470,732Q474,704 492,698Q486,680 496,668Q508,658 522,668Q532,678 526,697Q542,704 548,732Z";
  const nellSil = "M534,732Q538,706 552,698Q546,682 556,670Q568,662 580,670Q588,682 584,698Q598,706 604,732Z";
  const veilSil = "M560,664Q598,662 616,694Q626,714 634,732L592,732Q592,702 576,676Z";
  c += f3(jackSil, "#060810", 0.98) + f3(nellSil, "#060810", 0.98);
  c += f3(veilSil, "#cfc9d6", 0.58) + l3("M564,666Q602,670 624,728M578,680Q602,698 612,730", "#e6e1ec", 2.2, 0.64);
  c += l3("M452,728L494,654M598,726L632,658", "#50648f", 3.0, 0.30);
  c += l3(win, "#9e9aa6", 2.2, 0.76);

  // Tail fins housing recessed round red tail lamps (#ff3b30) at 376,846 & 704,846
  c += blob("M346,784Q376,772 396,808L396,884Q374,894 344,876Z", "#6c6874", 2.2, INK);
  c += blob("M734,784Q704,772 684,808L684,884Q706,894 736,876Z", "#6c6874", 2.2, INK);
  for (const lx of [376, 704]) {
    c += `<circle cx="${lx}" cy="846" r="24" fill="#434654" stroke="${INK}" stroke-width="2.8"/>`;
    c += `<circle cx="${lx}" cy="846" r="19" fill="#ff3b30" opacity="${op3(0.96 * flk)}"/>`;
    c += `<circle cx="${lx}" cy="846" r="10" fill="#ffa394" opacity="${op3(0.92 * flk)}"/>`;
    c += `<circle cx="${lx - 4}" cy="841" r="3.8" fill="#fff4f0" opacity="${op3(0.95 * flk)}"/>`;
  }
  c += `<ellipse cx="424" cy="962" rx="11" ry="8" fill="#222532" stroke="${INK}" stroke-width="2.2"/>`;

  // Mud splatters on lower rear quarters (strictly within rear fenders)
  let mud = "";
  for (let i = 0; i < 44; i++) {
    const side = i < 22 ? 0 : 1;
    const x = side ? lerp(672, 740, hash(i, 111)) : lerp(340, 408, hash(i, 111));
    const y = lerp(878, 932, hash(i, 112)), r = 1.8 + 4.4 * hash(i, 113) ** 1.5;
    mud += `M${r1(x - r)},${r1(y)}a${r1(r)},${r1(r * 0.75)} 0 1 0 ${r1(r * 2)},0a${r1(r)},${r1(r * 0.75)} 0 1 0 ${r1(-r * 2)},0`;
  }
  c += f3(mud, "#2a1d16", 0.84);

  // Curved chrome rear bumper (330..750, 916..956) + RED SHINE OF LAMPS on bumper & fenders
  const bmp = "M330,916Q540,934 750,916L748,948Q540,966 332,948Z";
  c += blob(bmp, "#928f9c", 3, INK);
  c += l3("M336,924Q540,941 744,924", "#d6d1dc", 4.0, 0.88) + l3("M338,942Q540,958 742,942", "#383744", 3.2, 0.78);
  c += blob("M452,912L470,912L472,958L450,958Z", "#b8b4c2", 2.4, INK);
  c += blob("M610,912L628,912L630,958L608,958Z", "#b8b4c2", 2.4, INK);
  c += `<ellipse cx="384" cy="928" rx="64" ry="26" fill="url(#${gBumL})"/>`;
  c += `<ellipse cx="696" cy="928" rx="64" ry="26" fill="url(#${gBumR})"/>`;
  c += l3("M338,925Q388,931 446,933M742,925Q692,931 634,933", "#ff7466", 3.4, 0.72 * flk);

  // Cardboard sign "JUST MARRIED" + fluttering white satin bow above it
  const signG =
    blob("M-94,-38L96,-35L93,39L-97,36Z", "#b09068", 2.8, INK) +
    f3("M-94,-38L96,-35L95,-20L-95,-24Z", "#c9aa80", 0.58) +
    f3("M-96,20L93,24L93,39L-97,36Z", "#785d3f", 0.55) +
    l3("M-86,-30L-74,-34M78,-32L90,-26M-88,28L-76,34M76,34L88,28", "#dcd2bc", 4, 0.72) +
    l3(SIGN_JUST, "#241311", 4.6, 0.96) + l3(SIGN_MARRIED, "#241311", 4.3, 0.96) +
    l3(SIGN_JUST, "#6e1f1a", 1.9, 0.58) + l3(SIGN_MARRIED, "#6e1f1a", 1.7, 0.58);
  c += `<g transform="translate(540,832) rotate(-1.8)">${signG}</g>`;
  const w1 = Math.sin(dist * 18) * 14 + skidU * 26, w2 = Math.cos(dist * 21 + 1) * 16 + skidU * 34;
  const tailL = `M532,758Q${r1(486 + w1 * 0.4)},${r1(754 + w1 * 0.35)} ${r1(438 + w1)},${r1(774 + w1 * 0.45)}Q${r1(448 + w1)},${r1(784 + w1 * 0.45)} ${r1(456 + w1 * 0.7)},${r1(776 + w1 * 0.35)}Q${r1(494 + w1 * 0.3)},${r1(764 + w1 * 0.25)} 538,763Z`;
  const tailR = `M548,758Q${r1(594 + w2 * 0.4)},${r1(754 + w2 * 0.35)} ${r1(642 + w2)},${r1(774 + w2 * 0.45)}Q${r1(632 + w2)},${r1(784 + w2 * 0.45)} ${r1(624 + w2 * 0.7)},${r1(776 + w2 * 0.35)}Q${r1(586 + w2 * 0.3)},${r1(764 + w2 * 0.25)} 542,763Z`;
  c += blob(tailL, "#dcd8e0", 2.2, INK) + blob(tailR, "#d2ced8", 2.2, INK);
  c += blob(`M540,756C504,734 ${r1(486 + w1 * 0.16)},768 536,764Z`, "#e8e4ec", 2.2, INK);
  c += blob(`M540,756C576,734 ${r1(594 + w2 * 0.16)},768 544,764Z`, "#dedae4", 2.2, INK);
  c += `<ellipse cx="540" cy="758" rx="9" ry="7" fill="#ece8f0" stroke="${INK}" stroke-width="2.2"/>`;
  return c;
}

function renderDrive({ t, speed, skid, skip }) {
  const key = `${GR.M.nightSky}|${GR.M.asphaltD}|${GR.M.car}`;
  if (CACHE.driveKey !== key) {
    Object.assign(CACHE, buildDriveStatic());
    CACHE.driveKey = key;
  }

  const v = clamp(speed, 0, 3), u = clamp(skid, 0, 1), dist = t * Math.max(0.15, v);
  const flk = 1 + 0.04 * Math.sin(t * 19.1) + 0.02 * Math.sin(t * 33.4);
  const rt = t * Math.max(0.45, v);

  // Car transform (bounce + skid 35 deg & slide out left)
  const carCx = 540, carCy = 825;
  const bounceY = (5.2 * Math.sin(dist * 15.2) + 2.6 * Math.sin(dist * 24.7)) * (1 - 0.5 * u);
  const carTx = -740 * sm(0.04, 0.88, u), carTy = bounceY + 56 * Math.sin(u * Math.PI);
  const carRot = 0.8 * Math.sin(dist * 8.3) - 35 * sm(0.04, 0.78, u);
  const xform = (x, y) => {
    const p = rotPt(x, y, carCx, carCy, carRot);
    return [p[0] + carTx, p[1] + carTy];
  };
  const tailL = xform(376, 846), tailR = xform(704, 846);

  // Soft glow on the leaves next to the car (80 px wide, fading out; no yellow zigzag stroke)
  const gRimL = GR.uid("rd"), gRimR = GR.uid("rd"), cRimL = GR.uid("rd"), cRimR = GR.uid("rd");
  const rimLO = clamp((0.36 + 0.16 * sm(0.05, 0.45, u)) * (1 - sm(0.65, 0.92, u)) * flk, 0, 0.56);
  const rimRO = clamp(0.34 * (1 - sm(0.06, 0.42, u)) * flk, 0, 0.46);
  const rimLx = 516 - 78 * sm(0.05, 0.55, u), rimLy = 574 - 28 * sm(0.05, 0.55, u);
  const woodsRim =
    `<clipPath id="${cRimL}"><path d="${CACHE.driveRimL}"/></clipPath>` +
    `<clipPath id="${cRimR}"><path d="${CACHE.driveRimR}"/></clipPath>` +
    `<radialGradient id="${gRimL}"><stop offset="0" stop-color="#ffe2b0" stop-opacity="${op3(rimLO)}"/><stop offset="0.52" stop-color="#e8b878" stop-opacity="${op3(rimLO * 0.42)}"/><stop offset="1" stop-color="#ffe2b0" stop-opacity="0.000"/></radialGradient>` +
    `<radialGradient id="${gRimR}"><stop offset="0" stop-color="#ffe2b0" stop-opacity="${op3(rimRO)}"/><stop offset="0.52" stop-color="#e8b878" stop-opacity="${op3(rimRO * 0.42)}"/><stop offset="1" stop-color="#ffe2b0" stop-opacity="0.000"/></radialGradient>` +
    `<g clip-path="url(#${cRimL})"><ellipse cx="${r1(rimLx)}" cy="${r1(rimLy)}" rx="80" ry="64" fill="url(#${gRimL})"/></g>` +
    `<g clip-path="url(#${cRimR})"><ellipse cx="564" cy="574" rx="80" ry="64" fill="url(#${gRimR})"/></g>`;

  // Road ground gradient (#1d2336 -> #12141f -> #0c0d16), wet(), skid marks & red glints clipped to road
  const gRoad = GR.uid("rd"), cRoad = GR.uid("rd");
  let skidMarks = "", skidSpray = "";
  if (u > 0.04) {
    const tl = xform(395, 1005), tr = xform(685, 1005), skA = sm(0.04, 0.28, u);
    skidMarks += l3(`M395,1010Q${r1(lerp(395, tl[0], 0.5) + 45)},1055 ${r1(tl[0])},${r1(tl[1])}`, "#05060c", 24, 0.72 * skA);
    skidMarks += l3(`M685,1010Q${r1(lerp(685, tr[0], 0.5) + 45)},1055 ${r1(tr[0])},${r1(tr[1])}`, "#05060c", 24, 0.72 * skA);
    for (const tp of [tl, tr]) {
      const gSp = GR.uid("rd");
      skidSpray +=
        `<radialGradient id="${gSp}"><stop offset="0" stop-color="#dce8ff" stop-opacity="${op3(0.42 * skA)}"/><stop offset="1" stop-color="#dce8ff" stop-opacity="0.000"/></radialGradient>` +
        `<ellipse cx="${r1(tp[0] + 55)}" cy="${r1(tp[1] - 18)}" rx="76" ry="30" transform="rotate(-18 ${r1(tp[0] + 55)} ${r1(tp[1] - 18)})" fill="url(#${gSp})"/>`;
    }
  }
  const fadeL = sm(-60, 110, tailL[0]) * (1 - sm(0.45, 0.78, u));
  const fadeR = sm(-60, 110, tailR[0]) * (1 - sm(0.55, 0.82, u));
  const reflFade = 1 - sm(0.15, 0.40, u);
  const glintL = sm(-60, 110, tailL[0]) * reflFade;
  const glintR = sm(-60, 110, tailR[0]) * reflFade;
  let redGlints = "";
  if (glintL > 0.005) {
    redGlints += `<g opacity="${op3(glintL)}">${glint({
      a: [tailL[0], Math.max(955, tailL[1] + 115)], b: [tailL[0] - 145, 2040],
      w0: 26, w1: 110, seed: 21, t: rt, hot: "#ffb09a", mid: "#d8352c", low: "#6d1a20",
    })}</g>`;
  }
  if (glintR > 0.005) {
    redGlints += `<g opacity="${op3(glintR)}">${glint({
      a: [tailR[0], Math.max(955, tailR[1] + 115)], b: [tailR[0] + 145, 2040],
      w0: 26, w1: 110, seed: 22, t: rt, hot: "#ffb09a", mid: "#d8352c", low: "#6d1a20",
    })}</g>`;
  }
  const roadSvg =
    `<linearGradient id="${gRoad}" gradientUnits="userSpaceOnUse" x1="0" y1="600" x2="0" y2="1960">` +
    `<stop offset="0" stop-color="#1d2336"/><stop offset="0.52" stop-color="#12141f"/><stop offset="1" stop-color="#0c0d16"/></linearGradient>` +
    `<clipPath id="${cRoad}"><path d="${DRIVE_ROAD_PATH}"/></clipPath>` +
    `<g clip-path="url(#${cRoad})">` +
    `<path d="${DRIVE_ROAD_PATH}" fill="url(#${gRoad})"/>` +
    CACHE.driveWet +
    skidMarks +
    redGlints +
    `</g>`;

  // First row of roadside wooden posts (both sides) + verge shrubs passing with speed
  let postsSvg = "", postRim = "", postShrub = "";
  for (let i = 0; i < 11; i++) {
    const p = ((i / 11 + dist * 0.68) % 1 + 1) % 1, z = p ** 2.25;
    const y = lerp(608, 1860, z), spread = lerp(34, 960, z);
    const hP = lerp(24, 240, z), wP = lerp(4.5, 28, z);
    const rx = 540 + spread * 0.90, lx = 540 - spread * 0.90;
    // Right wooden post
    postsSvg += `M${r1(rx)},${r1(y)}L${r1(rx + wP)},${r1(y)}L${r1(rx + wP * 0.88)},${r1(y - hP)}L${r1(rx - wP * 0.12)},${r1(y - hP)}Z`;
    postRim += `M${r1(rx)},${r1(y - 2)}L${r1(rx - wP * 0.12)},${r1(y - hP)}L${r1(rx + wP * 0.88)},${r1(y - hP)}`;
    // Left wooden post
    postsSvg += `M${r1(lx - wP)},${r1(y)}L${r1(lx)},${r1(y)}L${r1(lx + wP * 0.12)},${r1(y - hP)}L${r1(lx - wP * 0.88)},${r1(y - hP)}Z`;
    postRim += `M${r1(lx)},${r1(y - 2)}L${r1(lx + wP * 0.12)},${r1(y - hP)}L${r1(lx - wP * 0.88)},${r1(y - hP)}`;
    // Dark verge tuft beside every second post
    if (i % 2 === 0) {
      postShrub += `M${r1(rx + wP * 0.8)},${r1(y + 4)}Q${r1(rx + wP * 3.5)},${r1(y - hP * 0.55)} ${r1(rx + wP * 6.2)},${r1(y + 4)}Z`;
      postShrub += `M${r1(lx - wP * 0.8)},${r1(y + 4)}Q${r1(lx - wP * 3.5)},${r1(y - hP * 0.55)} ${r1(lx - wP * 6.2)},${r1(y + 4)}Z`;
    }
  }
  const vergeSvg =
    f3(postShrub, "#121520", 0.92) +
    f3(postsSvg, "#242838", 0.98) +
    l3(postsSvg, INK, 2.2, 0.92) +
    l3(postRim, "#7b89ad", 2.4, 0.68);

  // ONE soft glow in front of the car, rising behind its roof (centre 540,560, 330 wide, 150 high, #ffe2b0 0.35 -> 0)
  // Swings to the left with the car in skid
  const glowX = 540 - 660 * sm(0.02, 0.82, u), glowY = 560 + 28 * sm(0.04, 0.80, u);
  const gAhead = GR.uid("rd");
  const glowAlpha = clamp(0.35 * flk * (1 - sm(0.68, 0.96, u)), 0, 0.42);
  const frontGlowSvg =
    `<radialGradient id="${gAhead}">` +
    `<stop offset="0" stop-color="#ffe2b0" stop-opacity="${op3(glowAlpha)}"/>` +
    `<stop offset="0.45" stop-color="#ffe2b0" stop-opacity="${op3(glowAlpha * 0.54)}"/>` +
    `<stop offset="0.78" stop-color="#ffd594" stop-opacity="${op3(glowAlpha * 0.16)}"/>` +
    `<stop offset="1" stop-color="#ffe2b0" stop-opacity="0.000"/></radialGradient>` +
    `<ellipse cx="${r1(glowX)}" cy="${r1(glowY)}" rx="330" ry="150" fill="url(#${gAhead})"/>`;

  // Car SVG wrapped in live transform
  const carSvg = `<g transform="translate(${r1(carTx)},${r1(carTy)}) rotate(${r1(carRot)} ${carCx} ${carCy})">${rearCarSvg(dist, flk, u)}</g>`;

  // Six tin cans jumping towards camera with strong red tail-lamp shine, flying up on skid
  const CAN_CFG = [
    { bx: 405, x0: 295, y0: 1145, w: 78, h: 46, freq: 3.6, ph: 0.2, jump: 76, flyX: 95, flyY: -240, ol: true },
    { bx: 675, x0: 785, y0: 1185, w: 88, h: 52, freq: 4.1, ph: 1.7, jump: 84, flyX: 165, flyY: -290, ol: false },
    { bx: 455, x0: 385, y0: 1365, w: 112, h: 64, freq: 3.1, ph: 2.9, jump: 102, flyX: 130, flyY: -365, ol: true },
    { bx: 625, x0: 705, y0: 1445, w: 124, h: 70, freq: 3.8, ph: 0.9, jump: 112, flyX: 215, flyY: -420, ol: false },
    { bx: 505, x0: 295, y0: 1645, w: 150, h: 82, freq: 2.7, ph: 4.1, jump: 136, flyX: 160, flyY: -510, ol: true },
    { bx: 575, x0: 735, y0: 1735, w: 158, h: 86, freq: 3.3, ph: 2.2, jump: 144, flyX: 255, flyY: -560, ol: false },
  ];
  let stringsSvg = "", cansSvg = "", sparksSvg = "";
  const canPos = [], hitRings = [];
  const flyK = sm(0.08, 0.82, u);
  for (const [ci, cfg] of CAN_CFG.entries()) {
    const anch = xform(cfg.bx, 944);
    const beat = dist * cfg.freq * Math.PI + cfg.ph;
    const bounce = Math.pow(Math.abs(Math.sin(beat)), 0.76);
    const hJump = bounce * cfg.jump * (1 - flyK * 0.4);
    const cx = cfg.x0 + Math.sin(dist * (2.1 + ci * 0.4) + cfg.ph) * 28 + carTx * 0.62 + cfg.flyX * flyK;
    const groundY = cfg.y0 + Math.cos(dist * 1.9 + cfg.ph) * 14;
    const cy = groundY - hJump + cfg.flyY * flyK;
    const ang = Math.sin(beat * 0.5) * 24 + (ci % 2 ? 1 : -1) * flyK * (110 + ci * 24);

    const shA = clamp(0.75 * (1 - (hJump + Math.abs(cfg.flyY) * flyK) / 260), 0.08, 0.75);
    cansSvg += `<ellipse cx="${r1(cx)}" cy="${r1(groundY + cfg.h * 0.42)}" rx="${r1(cfg.w * 0.52)}" ry="${r1(cfg.h * 0.2)}" fill="#05070e" opacity="${op3(shA)}"/>`;

    const hit = clamp(1 - bounce / 0.30) * (1 - flyK);
    if (hit > 0.04) {
      const sx = cx, sy = groundY + cfg.h * 0.34;
      let spD = "", spR = "";
      for (let k = 0; k < 12; k++) {
        const a = lerp(-Math.PI * 0.94, -Math.PI * 0.06, k / 11) + (hash(ci * 17 + k, 131) - 0.5) * 0.16;
        const r0 = cfg.w * 0.24, r1p = cfg.w * (0.52 + 0.65 * hash(ci * 17 + k, 132)) * (0.55 + 0.75 * hit);
        spD += `M${r1(sx + Math.cos(a) * r0)},${r1(sy + Math.sin(a) * r0 * 0.45)}L${r1(sx + Math.cos(a) * r1p)},${r1(sy + Math.sin(a) * r1p * 0.9)}`;
        spR += `M${r1(sx + Math.cos(a) * r1p - 3.5)},${r1(sy + Math.sin(a) * r1p * 0.9)}a3.5,3.5 0 1 0 7,0a3.5,3.5 0 1 0 -7,0`;
      }
      sparksSvg += l3(spD, "#edf5ff", 3.2, 0.88 * hit) + f3(spR, "#ffffff", 0.94 * hit);
      sparksSvg += `<ellipse cx="${r1(sx)}" cy="${r1(sy)}" rx="${r1(cfg.w * (0.62 + 0.4 * (1 - hit)))}" ry="${r1(cfg.h * 0.24)}" fill="none" stroke="#ffccc2" stroke-width="3.0" opacity="${op3(0.75 * hit)}"/>`;
    }
    hitRings.push({ x: cx, y: groundY + cfg.h * 0.35, t0: -(cfg.ph / (cfg.freq * Math.PI)), k: cfg.w * 0.95, n: 2, every: Math.max(0.45, 1 / cfg.freq), life: 0.65, sq: 0.24 });

    const redShine = lerp(0.58, 0.44, ci / 5) * (1 - sm(0.55, 0.88, u));
    const built = tinCan(cx, cy, cfg.w, cfg.h, ang, cfg.ol, "#ff4d42", redShine, 2.8);
    const slack = lerp(0.08, 0.01, flyK);
    const sway = Math.sin(dist * 7 + ci * 2) * 12 * (1 - flyK * 0.7);
    stringsSvg += twineString(anch[0], anch[1], built.attach[0], built.attach[1], slack, sway, "#e2d0ac", 2.8);
    cansSvg += built.svg;
    canPos.push([r1(cx), r1(cy)]);
  }

  // Rain & doubled splashes + warm rain sparkling strictly inside the front headlight glow ellipse
  const splashScene = mkScene([
    { x: glowX, y: glowY, r: 280, col: "#ffe2b0" },
    { x: tailL[0], y: tailL[1], r: 175, col: "#ff3b30" },
    { x: tailR[0], y: tailR[1], r: 175, col: "#ff3b30" },
  ]);
  const coolRainScene = mkScene([], "#8d99b8", "#586685");
  const rainSlope = -0.18 - 0.38 * u;
  const warmGlowDrops = [];
  if (glowAlpha > 0.02) {
    for (let i = 0; i < 40; i++) {
      const ang = hash(i, 141) * TAU, rad = Math.sqrt(hash(i, 142)) * 0.72;
      const len = lerp(34, 72, hash(i, 143));
      const phase = (((hash(i, 144) + rt * lerp(2.2, 3.6, hash(i, 145))) % 1) + 1) % 1;
      const x0 = glowX + Math.cos(ang) * 240 * rad - (phase - 0.5) * 14;
      const y0 = glowY + Math.sin(ang) * 96 * rad + (phase - 0.5) * 30 - len * 0.5;
      if (y0 + len < 628) warmGlowDrops.push([x0, y0, len]);
    }
  }
  const backSplashes = splashes(rt, { ground: [620, 1920], power: 0.78, hits: 136, seed: 31, scene: splashScene });
  const backRain =
    rain(rt, { layer: "back", power: 0.90, wind: rainSlope, len: 1.0, dens: 1.45, seed: 37, scene: coolRainScene, skip }) +
    fineRain(rt, { count: 230, slope: rainSlope, seed: 67, skip, warmPts: warmGlowDrops });
  const frontRain = rain(rt, { layer: "front", power: 0.85, wind: rainSlope, len: 1.08, dens: 0.48, seed: 41, scene: coolRainScene, skip });
  const roadRings = rings(rt, hitRings, { scene: splashScene, cols: { pale: "#d4e2fa", lit: "#829bc9" } });

  // Soft red taillight blooms + skid whiteout at skid -> 1 (all 3-decimal opacities)
  const gRed = GR.uid("rd");
  const redBloom =
    `<radialGradient id="${gRed}"><stop offset="0" stop-color="#ff5e52" stop-opacity="${op3(0.76 * flk)}"/><stop offset="0.48" stop-color="#ff3b30" stop-opacity="${op3(0.30 * flk)}"/><stop offset="1" stop-color="#ff3b30" stop-opacity="0.000"/></radialGradient>` +
    (fadeL > 0.005 ? `<circle cx="${r1(tailL[0])}" cy="${r1(tailL[1])}" r="${r1(96 * flk)}" fill="url(#${gRed})" opacity="${op3(fadeL)}"/>` : "") +
    (fadeR > 0.005 ? `<circle cx="${r1(tailR[0])}" cy="${r1(tailR[1])}" r="${r1(96 * flk)}" fill="url(#${gRed})" opacity="${op3(fadeR)}"/>` : "");
  let whiteout = "";
  if (u > 0.52) {
    const wGlare = sm(0.52, 0.96, u), wFull = sm(0.76, 1.0, u), gW = GR.uid("rd");
    whiteout =
      `<radialGradient id="${gW}" gradientUnits="userSpaceOnUse" cx="${r1(lerp(360, 540, wFull))}" cy="${r1(lerp(720, 960, wFull))}" r="${r1(lerp(480, 1850, wGlare))}">` +
      `<stop offset="0" stop-color="#ffffff" stop-opacity="${op3(wGlare * 1.15)}"/><stop offset="0.65" stop-color="#fffef8" stop-opacity="${op3(wGlare * 0.88)}"/><stop offset="1" stop-color="#ffffff" stop-opacity="${op3(wFull)}"/></radialGradient>` +
      `<rect x="-260" y="-260" width="1600" height="2440" fill="url(#${gW})"/>` +
      (u >= 0.995 ? `<rect x="-260" y="-260" width="1600" height="2440" fill="#ffffff"/>` : "");
  }

  return {
    back: skyGradSvg(610, "#141a30", "#232d4c") + CACHE.driveBg + woodsRim + roadSvg + vergeSvg + frontGlowSvg + backSplashes + backRain + carSvg + skidSpray + stringsSvg + cansSvg + sparksSvg,
    mid: "",
    front: roadRings + frontRain,
    light: redBloom + whiteout,
    at: {
      vanish: [540, 600], carCenter: xform(540, 825), carBox: [330, 620, 750, 1010],
      tailLamps: [tailL, tailR], bumper: xform(540, 944), cans: canPos, horizon: 600,
    },
  };
}

export function road(view = "ditch", opts = {}) {
  const v = VIEW_MAP[String(view).toLowerCase()] || "ditch";
  const { t = 0, speed = 1, skid = 0, stop = false, skip = null } = opts;
  return v === "drive" ? renderDrive({ t, speed, skid, skip }) : renderDitch({ t, stop, skip });
}
