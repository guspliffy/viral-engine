// Proof board and pose sheet for Jack's tie and slipping head (B2).
// Plain stand-in shirt & simple collar only; no body file imported; draws nothing on import.
import { drawTieAndHead, TIE_PAL } from "./legend-gr-jack-tie.mjs";

export const W = 1080, H = 1920, FPS = 30, DUR = 3;
export const TIMELINE = [
  { id: "A", at: 0, end: 1 },
  { id: "B", at: 1, end: 2 },
  { id: "C", at: 2, end: 3 },
];

const f = (n) => String(Math.round(n * 10) / 10);
const ptStr = (p) => `${f(p[0])},${f(p[1])}`;
const vSub = (a, b) => [a[0] - b[0], a[1] - b[1]];
const vMid = (a, b) => [(a[0] + b[0]) * 0.5, (a[1] + b[1]) * 0.5];
const vLen = (a) => Math.hypot(a[0], a[1]) || 1;
const vNorm = (a) => { const l = vLen(a); return [a[0] / l, a[1] / l]; };

// Stand-in plain cream shirt + simple folded collar derived purely from collarL, collarR, k, light
function standInShirt({ collarL, collarR, knot, k = 380, yaw = 0, lightSide = 1, mode = "tv" }) {
  const sc = k / 380;
  const cm = vMid(collarL, collarR);
  const cw = Math.max(40 * sc, vLen(vSub(collarR, collarL)));
  const u = vNorm(vSub(collarR, collarL));
  const dn = [-u[1], u[0]];
  const p = (rx, ry) => [cm[0] + u[0] * rx + dn[0] * ry, cm[1] + u[1] * rx + dn[1] * ry];
  const ink = "#141116", iw = 2.8 * sc;
  const pal = mode === "tv"
    ? { lit: "#d4c4bb", mid: "#bca69d", shd: "#957f7a", rim: "#9cbcd4", colIn: "#856e6a" }
    : { lit: "#e6dccd", mid: "#d4c5b2", shd: "#b29f8b", rim: "#f2eadf", colIn: "#968270" };

  // Slight asymmetry for 3/4 yaw
  const yShift = (yaw / 90) * 32 * sc;
  const shL = p(-cw * 1.95 - yShift * 0.4, 82 * sc);
  const shR = p(cw * 2.15 - yShift * 0.4, 78 * sc);
  const botL = p(-cw * 2.15, 620 * sc);
  const botR = p(cw * 2.25, 620 * sc);
  const cOutL = p(-cw * 0.62, -16 * sc);
  const cOutR = p(cw * 0.62, -16 * sc);
  const cBackM = p(0, -34 * sc);

  // Shirt torso back (behind neck/tie)
  const torsoD = [
    `M${ptStr(cOutL)} Q${ptStr(p(-cw * 1.25, 22 * sc))} ${ptStr(shL)}`,
    `L${ptStr(botL)} L${ptStr(botR)} L${ptStr(shR)}`,
    `Q${ptStr(p(cw * 1.35, 18 * sc))} ${ptStr(cOutR)}`,
    `Q${ptStr(cBackM)} ${ptStr(cOutL)} Z`,
  ].join(" ");

  // Shirt shadow half + lit half + simple shoulder folds
  const shdSide = -lightSide;
  const torsoShd = shdSide < 0
    ? `M${ptStr(cOutL)} Q${ptStr(p(-cw * 1.25, 22 * sc))} ${ptStr(shL)} L${ptStr(botL)} L${ptStr(p(0, 620 * sc))} L${ptStr(p(0, 10 * sc))} Z`
    : `M${ptStr(cOutR)} Q${ptStr(p(cw * 1.35, 18 * sc))} ${ptStr(shR)} L${ptStr(botR)} L${ptStr(p(0, 620 * sc))} L${ptStr(p(0, 10 * sc))} Z`;
  const rimPath = lightSide > 0
    ? `M${ptStr(cOutR)} Q${ptStr(p(cw * 1.35, 18 * sc))} ${ptStr(shR)} L${ptStr(p(cw * 2.2, 260 * sc))}`
    : `M${ptStr(cOutL)} Q${ptStr(p(-cw * 1.25, 22 * sc))} ${ptStr(shL)} L${ptStr(p(-cw * 2.1, 260 * sc))}`;

  // Simple folded collar back lip (behind head/neck)
  const backCollar = `<path d="M${ptStr(cOutL)} Q${ptStr(p(0, -44 * sc))} ${ptStr(cOutR)} L${ptStr(p(cw * 0.54, 10 * sc))} Q${ptStr(p(0, -14 * sc))} ${ptStr(p(-cw * 0.54, 10 * sc))} Z" fill="${pal.colIn}" stroke="${ink}" stroke-width="${f(iw)}" stroke-linejoin="round"/>`;

  // Simple single-piece folded collar front points (clean silhouette, zero second edge)
  const kInL = [knot[0] - u[0] * 30 * sc, knot[1] - u[1] * 30 * sc - dn[1] * 6 * sc];
  const kInR = [knot[0] + u[0] * 30 * sc, knot[1] + u[1] * 30 * sc - dn[1] * 6 * sc];
  const colTipL = p(-cw * 0.62, 66 * sc);
  const colTipR = p(cw * 0.62, 66 * sc);
  const flapL = `<path d="M${ptStr(cOutL)} Q${ptStr(p(-cw * 0.56, -40 * sc))} ${ptStr(p(-cw * 0.34, -24 * sc))} L${ptStr(kInL)} L${ptStr(colTipL)} Q${ptStr(p(-cw * 0.72, 26 * sc))} ${ptStr(cOutL)} Z" fill="${lightSide < 0 ? pal.lit : pal.mid}" stroke="${ink}" stroke-width="${f(iw)}" stroke-linejoin="round"/>`;
  const flapR = `<path d="M${ptStr(cOutR)} Q${ptStr(p(cw * 0.56, -40 * sc))} ${ptStr(p(cw * 0.34, -24 * sc))} L${ptStr(kInR)} L${ptStr(colTipR)} Q${ptStr(p(cw * 0.72, 26 * sc))} ${ptStr(cOutR)} Z" fill="${lightSide > 0 ? pal.lit : pal.mid}" stroke="${ink}" stroke-width="${f(iw)}" stroke-linejoin="round"/>`;

  const behindShirt = [
    `<g data-part="standin-shirt-back">`,
    `<path d="${torsoD}" fill="${pal.mid}" stroke="none"/>`,
    `<path d="${torsoShd}" fill="${pal.shd}" opacity="0.58"/>`,
    `<path d="${rimPath}" fill="none" stroke="${pal.rim}" stroke-width="${f(6 * sc)}" stroke-linecap="round" opacity="0.72"/>`,
    `<path d="M${ptStr(p(-cw * 1.1, 120 * sc))} Q${ptStr(p(-cw * 0.7, 250 * sc))} ${ptStr(p(-cw * 0.85, 420 * sc))}" fill="none" stroke="${ink}" stroke-width="${f(1.6 * sc)}" opacity="0.45"/>`,
    `<path d="M${ptStr(p(cw * 1.15, 115 * sc))} Q${ptStr(p(cw * 0.75, 250 * sc))} ${ptStr(p(cw * 0.9, 410 * sc))}" fill="none" stroke="${ink}" stroke-width="${f(1.6 * sc)}" opacity="0.45"/>`,
    `<path d="${torsoD}" fill="none" stroke="${ink}" stroke-width="${f(iw)}" stroke-linejoin="round"/>`,
    backCollar,
    `</g>`,
  ].join("");

  const frontCollar = `<g data-part="standin-collar-front">${flapL}${flapR}</g>`;
  return { behindShirt, frontCollar };
}

// Render one complete pose (plain shirt + tie behind + head + collar flaps + tie front)
export function drawPose(opts = {}) {
  const mode = opts.mode ?? "tv";
  const k = opts.k ?? 380, sc = k / 380;
  const cx = opts.cx ?? 540, cy = opts.cy ?? 1000;
  const tiltRad = (opts.collarTilt ?? 0) * Math.PI / 180;
  const u = [Math.cos(tiltRad), Math.sin(tiltRad)];
  const dn = [-u[1], u[0]];
  const yaw = opts.yaw ?? 0;
  const cwHalf = (86 - Math.abs(yaw) * 0.35) * sc;
  const cm = opts.collarMid ?? [cx, cy + 250 * sc];
  const collarL = opts.collarL ?? [cm[0] - u[0] * cwHalf, cm[1] - u[1] * cwHalf];
  const collarR = opts.collarR ?? [cm[0] + u[0] * cwHalf, cm[1] + u[1] * cwHalf];
  const bladeTilt = (opts.bladeTilt ?? 0) * Math.PI / 180;
  const bDir = [Math.sin(bladeTilt + tiltRad), Math.cos(bladeTilt + tiltRad)];
  const knot = opts.knot ?? [cm[0] + dn[0] * 28 * sc, cm[1] + dn[1] * 28 * sc];
  const tip = opts.tip ?? [knot[0] + bDir[0] * 520 * sc, knot[1] + bDir[1] * 520 * sc];
  const headCenter = opts.head ?? [cm[0] - dn[0] * 218 * sc, cm[1] - dn[1] * 218 * sc];
  const lightSide = opts.light?.side ?? 1;

  const shirt = standInShirt({ collarL, collarR, knot, k, yaw, lightSide, mode });
  const res = drawTieAndHead({
    collarL, collarR, knot, tip, head: headCenter, k,
    tight: opts.tight ?? 0.5,
    torn: opts.torn ?? 0,
    slip: opts.slip ?? 0,
    light: opts.light ?? { side: lightSide, strength: 0.9 },
    headOpts: { mode, yaw, roll: opts.roll ?? (opts.collarTilt ?? 0), expr: opts.expr ?? "asleep", ...(opts.headOpts || {}) },
  });

  let markers = "";
  if (opts.showHands) {
    const colors = { bandL: "#e6a23c", bandR: "#e6a23c", knot: "#f0625d", blade: "#67c23a" };
    markers = Object.entries(res.hands).map(([name, h]) =>
      `<circle cx="${f(h.x)}" cy="${f(h.y)}" r="${f(11 * sc)}" fill="${colors[name]}" stroke="#111" stroke-width="${f(2.5 * sc)}"/>` +
      `<text x="${f(h.x + 15 * sc)}" y="${f(h.y + 5 * sc)}" font-family="sans-serif" font-size="${f(20 * sc)}" font-weight="bold" fill="#fff" stroke="#111" stroke-width="${f(4 * sc)}" paint-order="stroke">${name}</text>`
    ).join("");
  }

  // Layer order: shirt torso -> collar flaps -> tie behind (gap + back band) -> tie front -> head (so head lies ON shoulder cleanly & gap is unobstructed!)
  const svg = shirt.behindShirt + shirt.frontCollar + res.behind + res.front + res.head + markers;
  return { svg, res };
}

// Painting-aligned front pose for direct comparison against k1-first-v2.jpg
export function drawPaintingMatch() {
  const bg = `<rect width="${W}" height="${H}" fill="#231c1a"/>`;
  const { svg } = drawPose({
    mode: "tv",
    k: 380,
    collarL: [318, 1272],
    collarR: [500, 1308],
    knot: [416, 1296],
    tip: [604, 1784],
    head: [340, 1076],
    yaw: -14,
    roll: -22,
    expr: "asleep",
    tight: 0.5,
    torn: 0,
    slip: 0,
    light: { side: 1, strength: 0.95 },
  });
  return bg + svg;
}

// Board entry point (A: front, B: three-quarters, C: shifted/tilted/resized collar)
export function draw(t = 0) {
  const bg = `<rect width="${W}" height="${H}" fill="#1f1b1d"/>`;
  if (t < 1) {
    const slip = t <= 0.02 ? 0 : Math.min(1, t);
    const { svg } = drawPose({
      mode: "tv", k: 380, cx: 480, cy: 960, yaw: 0, bladeTilt: 14,
      expr: slip > 0.3 ? "dread" : "asleep", slip, tight: 0.5, torn: 0,
    });
    return bg + svg;
  }
  if (t < 2) {
    const slip = Math.min(1, t - 1);
    const { svg } = drawPose({
      mode: "tv", k: 380, cx: 470, cy: 960, yaw: -28, bladeTilt: 10,
      expr: "warm", slip, tight: 0.5, torn: slip * 0.6,
    });
    return bg + svg;
  }
  // C: shifted, tilted (+16 deg), resized (k=285) collar showing full independence
  const u = Math.min(1, t - 2);
  const { svg } = drawPose({
    mode: "morning", k: 285, cx: 610, cy: 990, collarTilt: 16, bladeTilt: 8, yaw: 14,
    expr: "warm", slip: 0.25 + 0.55 * u, tight: 0.75, torn: 0.6, light: { side: -1, strength: 0.85 },
  });
  return bg + svg;
}

// Build ONE complete contact sheet SVG with every view asked for in B2
export function renderProofSheet() {
  const SW = 2400, SH = 2580;
  const out = [`<svg xmlns="http://www.w3.org/2000/svg" width="${SW}" height="${SH}" viewBox="0 0 ${SW} ${SH}">`];
  out.push(`<rect width="${SW}" height="${SH}" fill="#171417"/>`);

  const cell = (x, y, w, h, label, innerSvg, vb) => {
    const id = `cp_${Math.round(x)}_${Math.round(y)}`;
    out.push(`<defs><clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/></clipPath></defs>`);
    out.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="#231e21" stroke="#443c42" stroke-width="2"/>`);
    out.push(`<g clip-path="url(#${id})"><svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${vb}">${innerSvg}</svg></g>`);
    out.push(`<rect x="${x + 6}" y="${y + 6}" width="${Math.min(w - 12, label.length * 10 + 18)}" height="24" rx="4" fill="#0d0b0e" opacity="0.82"/>`);
    out.push(`<text x="${x + 14}" y="${y + 23}" font-family="monospace" font-size="16" fill="#eee">${label}</text>`);
  };

  // Row 1 (y=20, h=500): Front canonical, Painting-angle match, Shifted/Tilted/Resized collar, Tight 0 vs Tight 1 + 4 hand points
  const r1Y = 20, r1H = 500, r1W = 456, gap = 20;
  cell(20 + 0 * (r1W + gap), r1Y, r1W, r1H, "Front slip=0 (canonical)",
    drawPose({ mode: "tv", k: 380, cx: 490, cy: 960, bladeTilt: 14, expr: "asleep", slip: 0, tight: 0.5 }).svg, "130 620 820 1240");
  cell(20 + 1 * (r1W + gap), r1Y, r1W, r1H, "k1-first-v2 angle + 4 hands",
    drawPose({ mode: "tv", k: 380, collarL: [318, 1272], collarR: [500, 1308], knot: [416, 1296], tip: [604, 1784], head: [340, 1076], yaw: -14, roll: -22, expr: "asleep", showHands: true }).svg, "80 760 720 1120");
  cell(20 + 2 * (r1W + gap), r1Y, r1W, r1H, "Shifted+Tilted+Resized (k=285)",
    drawPose({ mode: "morning", k: 285, cx: 560, cy: 990, collarTilt: 16, bladeTilt: 8, yaw: 14, expr: "warm", slip: 0.5, torn: 0.6, light: { side: -1 }, showHands: true }).svg, "240 720 760 1080");
  cell(20 + 3 * (r1W + gap), r1Y, r1W, r1H, "tight=0 (loose) + hands",
    drawPose({ mode: "tv", k: 380, cx: 520, cy: 960, expr: "warm", tight: 0, showHands: true }).svg, "210 960 640 880");
  cell(20 + 4 * (r1W + gap), r1Y, r1W, r1H, "tight=1 (cinched)",
    drawPose({ mode: "tv", k: 380, cx: 520, cy: 960, expr: "dread", tight: 1, showHands: false }).svg, "210 960 640 880");

  // Row 2 (y=540, h=460): Front slip 0, .2, .4, .6, .8, 1
  const slips = [0, 0.2, 0.4, 0.6, 0.8, 1];
  const r2W = 376, r2H = 460;
  slips.forEach((s, i) => {
    const expr = s >= 0.8 ? "warm" : (s >= 0.4 ? "dread" : "asleep");
    cell(20 + i * (r2W + 20), 540, r2W, r2H, `Front slip=${s} (${expr})`,
      drawPose({ mode: "tv", k: 380, cx: 420, cy: 960, bladeTilt: 10, expr, slip: s, tight: 0.5 }).svg, "130 680 860 1040");
  });

  // Row 3 (y=1020, h=460): Three-quarters slip 0, .2, .4, .6, .8, 1
  slips.forEach((s, i) => {
    const expr = s >= 0.8 ? "warm" : "dread";
    cell(20 + i * (r2W + 20), 1020, r2W, r2H, `3/4 slip=${s}`,
      drawPose({ mode: "tv", k: 380, cx: 420, cy: 960, yaw: -28, bladeTilt: 8, expr, slip: s, tight: 0.5 }).svg, "130 680 860 1040");
  });

  // Row 4 (y=1500, h=520): Torn 0, .6, .85, .95 close-up on knot & blade tear
  const torns = [0, 0.6, 0.85, 0.95];
  const r4W = 575, r4H = 520;
  torns.forEach((tr, i) => {
    cell(20 + i * (r4W + 20), 1500, r4W, r4H, `torn=${tr}${tr === 0.6 ? " (14 curled threads)" : tr === 0.95 ? " (3 hold threads)" : ""}`,
      drawPose({ mode: "tv", k: 380, cx: 520, cy: 960, bladeTilt: 6, expr: "dread", slip: 0, tight: 0.5, torn: tr }).svg, "360 1230 390 540");
  });

  // Row 5 (y=2040, h=520): Strip of 12 pictures of one slip + Gap close-up
  const nStrip = 12, stW = 186, stH = 240;
  for (let i = 0; i < nStrip; i++) {
    const s = +(i / (nStrip - 1)).toFixed(3);
    cell(20 + i * (stW + 12), 2040, stW, stH, `s=${s.toFixed(2)}`,
      drawPose({ mode: "tv", k: 380, cx: 420, cy: 960, bladeTilt: 10, expr: "warm", slip: s, tight: 0.5 }).svg, "140 700 840 1050");
  }
  slips.forEach((s, i) => {
    cell(20 + i * (r2W + 20), 2300, r2W, 260, `Gap close-up slip=${s}`,
      drawPose({ mode: "tv", k: 380, cx: 420, cy: 960, bladeTilt: 10, expr: "warm", slip: s, tight: 0.5 }).svg, "230 1020 560 390");
  });

  out.push(`</svg>`);
  return out.join("");
}
