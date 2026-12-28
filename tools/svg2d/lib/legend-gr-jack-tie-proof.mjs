// Proof board and contact sheet for Jack's slipping head and torn tie (B3).
// Stands directly on the finished body via legend-gr-jack-tie.mjs; draws nothing on import.
import { drawTieAndHead } from "./legend-gr-jack-tie.mjs";

export const W = 1080, H = 1920, FPS = 30, DUR = 3;
export const TIMELINE = [
  { id: "A", at: 0, end: 1 },
  { id: "B", at: 1, end: 2 },
  { id: "C", at: 2, end: 3 },
];

const clamp = (v, lo = 0, hi = 1) => (v < lo ? lo : v > hi ? hi : v);
const f = (n) => String(Math.round(n * 10) / 10);

export function drawPose(opts = {}) {
  const res = drawTieAndHead(opts);
  let markers = "";
  if (opts.showHands) {
    const sc = (opts.k ?? 380) / 380;
    const colors = { bandL: "#e6a23c", bandR: "#e6a23c", knot: "#f0625d", blade: "#67c23a" };
    const off = { bandL: [-64, -10], bandR: [14, -10], knot: [14, 18], blade: [14, 5] };
    markers = Object.entries(res.hands).map(([name, h]) =>
      `<circle cx="${f(h.x)}" cy="${f(h.y)}" r="${f(7 * sc)}" fill="${colors[name]}" stroke="#111" stroke-width="${f(2 * sc)}"/>` +
      `<text x="${f(h.x + off[name][0] * sc)}" y="${f(h.y + off[name][1] * sc)}" font-family="sans-serif" font-size="${f(15 * sc)}" font-weight="bold" fill="#fff" stroke="#111" stroke-width="${f(3.2 * sc)}" paint-order="stroke">${name}</text>`
    ).join("");
  }
  return { svg: res.svg + markers, res };
}

// Board entry point (A: standing slip 0..1, B: chair slip 0..1, C: standing torn 0..0.95)
export function draw(t = 0) {
  const bg = `<rect width="${W}" height="${H}" fill="#1f1b1d"/>`;
  if (t < 1) {
    const slip = t <= 0.02 ? 0 : clamp(t);
    const { svg } = drawPose({
      pose: "stand", x: 500, y: 760, k: 210, yaw: 0, mode: "tv",
      expr: slip >= 0.7 ? "warm" : (slip >= 0.35 ? "dread" : "asleep"),
      slip, torn: 0,
    });
    return bg + svg;
  }
  if (t < 2) {
    const slip = clamp(t - 1);
    const { svg } = drawPose({
      pose: "chair", x: 560, y: 1800, k: 380, yaw: 0, mode: "tv",
      expr: "asleep", slip, torn: 0,
    });
    return bg + svg;
  }
  const u = clamp(t - 2);
  const { svg } = drawPose({
    pose: "stand", x: 500, y: 760, k: 210, yaw: 0, mode: "tv",
    expr: "dread", slip: 0.4, torn: u * 0.95,
  });
  return bg + svg;
}

// ONE contact sheet SVG with all B3 views: stand slip + gap zoom, chair slip + gap zoom, torn enlarged, 12-strip
export function renderProofSheet() {
  const SW = 2400, SH = 2850;
  const out = [`<svg xmlns="http://www.w3.org/2000/svg" width="${SW}" height="${SH}" viewBox="0 0 ${SW} ${SH}">`];
  out.push(`<rect width="${SW}" height="${SH}" fill="#171417"/>`);

  const cell = (x, y, w, h, label, innerSvg, vb) => {
    const id = `cp_${Math.round(x)}_${Math.round(y)}`;
    out.push(`<defs><clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/></clipPath></defs>`);
    out.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="#231e21" stroke="#443c42" stroke-width="2"/>`);
    out.push(`<g clip-path="url(#${id})"><svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${vb}">${innerSvg}</svg></g>`);
    out.push(`<rect x="${x + 6}" y="${y + 6}" width="${Math.min(w - 12, label.length * 9.5 + 16)}" height="22" rx="4" fill="#0d0b0e" opacity="0.84"/>`);
    out.push(`<text x="${x + 13}" y="${y + 21}" font-family="monospace" font-size="14" fill="#eee">${label}</text>`);
  };

  const slips = [0, 0.2, 0.4, 0.6, 0.8, 1];
  const colW = 376, gap = 20;

  // Row 1 & 2: stand slip 0..1 on finished standing body + enlarged gap for each
  slips.forEach((s, i) => {
    const expr = s >= 0.8 ? "warm" : (s >= 0.4 ? "dread" : "asleep");
    const { svg } = drawPose({ pose: "stand", x: 540, y: 1200, k: 380, yaw: 0, mode: "tv", expr, slip: s, torn: 0, t: 10 + i });
    cell(20 + i * (colW + gap), 20, colW, 420, `stand slip=${s}`, svg, "200 10 780 900");
    const { svg: svgZ } = drawPose({ pose: "stand", x: 540, y: 1200, k: 380, yaw: 0, mode: "tv", expr, slip: s, torn: 0, t: 20 + i });
    cell(20 + i * (colW + gap), 456, colW, 280, `stand gap slip=${s}`, svgZ, "380 330 475 305");
  });

  // Row 3 & 4: chair slip 0..1 on finished chair body + enlarged gap for each
  slips.forEach((s, i) => {
    const { svg } = drawPose({ pose: "chair", x: 560, y: 1800, k: 380, yaw: 0, mode: "tv", expr: "asleep", slip: s, torn: 0, t: 30 + i });
    cell(20 + i * (colW + gap), 756, colW, 440, `chair slip=${s}`, svg, "10 710 920 1120");
    const { svg: svgZ } = drawPose({ pose: "chair", x: 560, y: 1800, k: 380, yaw: 0, mode: "tv", expr: "asleep", slip: s, torn: 0, t: 40 + i });
    cell(20 + i * (colW + gap), 1212, colW, 280, `chair gap slip=${s}`, svgZ, "180 1055 510 320");
  });

  // Row 5: torn 0, .6, .85, .95 enlarged on stand (tight zoom on tear + 4 hands on torn=0)
  const torns = [0, 0.6, 0.85, 0.95];
  const r5W = 575;
  torns.forEach((tr, i) => {
    const { svg } = drawPose({ pose: "stand", x: 540, y: 1200, k: 380, yaw: 0, mode: "tv", expr: "dread", slip: 0, torn: tr, showHands: tr === 0, t: 50 + i });
    const vb = tr === 0 ? "385 505 315 510" : "425 695 220 265";
    cell(20 + i * (r5W + gap), 1512, r5W, 500, `stand torn=${tr}${tr === 0 ? " + 4 hands" : " (zoom)"}`, svg, vb);
  });

  // Row 6: torn 0, .6, .85, .95 enlarged on chair (matches k1-first-v2 tie)
  torns.forEach((tr, i) => {
    const { svg } = drawPose({ pose: "chair", x: 560, y: 1800, k: 380, yaw: 0, mode: "tv", expr: "asleep", slip: 0, torn: tr, showHands: tr === 0, t: 60 + i });
    const vb = tr === 0 ? "330 1265 375 565" : "405 1415 245 275";
    cell(20 + i * (r5W + gap), 2028, r5W, 500, `chair torn=${tr}${tr === 0 ? " + 4 hands" : " (zoom)"}`, svg, vb);
  });

  // Row 7: strip of 12 pictures of one smooth slip (0 to 1)
  const nStrip = 12, stW = 186;
  for (let i = 0; i < nStrip; i++) {
    const s = +(i / (nStrip - 1)).toFixed(3);
    const { svg } = drawPose({ pose: "stand", x: 540, y: 1200, k: 380, yaw: 0, mode: "tv", expr: "warm", slip: s, torn: 0, t: 80 + i });
    cell(20 + i * (stW + 12), 2544, stW, 280, `s=${s.toFixed(2)}`, svg, "230 40 730 850");
  }

  out.push(`</svg>`);
  return out.join("");
}
