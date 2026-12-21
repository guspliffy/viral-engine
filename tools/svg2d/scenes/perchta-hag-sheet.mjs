// Frau Perchta, the creature: design sheets (T4, 2 Dec 2026). One still per sheet, t = sheet index + 0.5, no sound, no story.
//   node tools/svg2d/render.mjs tools/svg2d/scenes/perchta-hag-sheet.mjs /tmp/claude-0/perchta/hag/sheet.mp4 --stills 0.5,1.5,2.5,3.5,4.5 --dir /tmp/claude-0/perchta/hag
// 0 perchta-turnaround (front, 3/4, side, back at bend 0.3, moon + warm) · 1 perchta-poses (every preset + the bend sweep under the 185 cm beam)
// 2 perchta-details (faces, goose foot + shoe, foot shadows, print, knife/chain/needle/sack/straw) · 3 gait strip (1.6 s at 12 fps) · 4 head-join strip (12 frames)
import * as L from "../lib/legend.mjs";
import * as PH from "../lib/legend-perchta-hag.mjs";
export const W = 3200, H = 2400, FPS = 30, DUR = 5;
const GREY = "#7d7f86", TXT = `font-family="DejaVu Sans, Arial, sans-serif" fill="#15151b"`;
const label = (x, y, s, size = 34) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="${size}" ${TXT}>${s}</text>`;
const clipRect = (id, x, y, w, h) => `<clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath>`;
let CL = 0;
const page = (b, bg = GREY) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" fill="${bg}"/>${b}</svg>`;
const floorLine = (x0, x1, y) => `<path d="M${x0},${y} L${x1},${y}" stroke="#4d4f58" stroke-width="3"/>`;
// a cell showing the head big: the figure is placed so the head centre lands in the cell centre
function faceCell(st, cx, cy, w, h, k, t, dx = 0, dy = 0) {
  const m = PH.measure({ ...st, k }, t), id = `fc${CL++}`;
  const r = PH.perchta({ ...st, k, x: cx - m.head.x * k + dx, y: cy - m.head.y * k + dy }, t);
  return `${clipRect(id, cx - w / 2, cy - h / 2, w, h)}<rect x="${cx - w / 2}" y="${cy - h / 2}" width="${w}" height="${h}" fill="#8d8f97"/><g clip-path="url(#${id})">${r.svg}</g>`;
}
const T = (name, base, extra = {}) => ({ ...base, ...extra });
function turnaround(t) {
  let b = "";
  const views = [["front", "front"], ["3q", "true 3/4 (her right near: knife hand, goose foot)"], ["side", "side"], ["back", "back"]], cw = 800;
  [["moon", 1220], ["warm", 2380]].forEach(([light, fy]) => views.forEach(([v, name], i) => {
    const cx = i * cw + cw / 2;
    b += PH.perchta({ x: cx, y: fy - 150, k: 4.4, view: v, bend: 0.3, hoodShade: 0.25, face: "P-search", light, strawRate: 0.5 }, 4.2).svg;
    b += floorLine(i * cw + 60, i * cw + cw - 60, fy - 150) + label(cx, fy - 58, `${name} · ${light === "moon" ? "moonlit" : "base (warm)"} · bend 0.3`, 30);
  }));
  return b;
}
const POSE_LABEL = { "foot-shadows": "1, 2 foot shadows", "door-gap": "4 door gap (backlit)", "long-shadow": "5 long shadow", "comes-in": "12 comes in (slap)", "sniff-leni": "13 sniff at Leni", "quilt-back": "14 quilt back", sausage: "15 \"Sausage.\"", "verdict-knife": "16 knife", "verdict-straw": "16 straw", "verdict-chain": "16 chain", "the-hold": "17 the hold", "bowl-arrives": "18 bowl arrives", weigh: "19a weighing", eat: "19b nose in porridge", "eat-slurp": "19b the slurp", "eat-lick": "19b the lick", tap: "19c the tap", leave: "19d she leaves" };
function poses(t) {
  let b = "";
  const names = Object.keys(PH.POSES), cw = 3200 / 9;
  names.forEach((nm, i) => {
    const col = i % 9, row = Math.floor(i / 9), cx = col * cw + cw / 2, fy = 640 + row * 700;
    if (nm === "foot-shadows") {
      b += `<rect x="${col * cw + 20}" y="${fy - 540}" width="${cw - 40}" height="450" fill="#2a2230"/><rect x="${col * cw + 20}" y="${fy - 400}" width="${cw - 40}" height="40" fill="#cfe6ff"/><rect x="${col * cw + 20}" y="${fy - 360}" width="${cw - 40}" height="270" fill="#9fb0e4"/>` + PH.footShadowPair({ x: cx, y: fy - 400, k: 2.4, stretch: 1.3, web: 1, shank: 12 });
    } else {
      b += PH.perchta({ x: cx, y: fy - 90, k: 2.5, pose: nm, strawRate: 0.5, hoodShade: nm === "door-gap" ? 1 : undefined }, 2.2).svg;
      b += floorLine(col * cw + 30, col * cw + cw - 30, fy - 90);
    }
    b += label(cx, fy - 40, POSE_LABEL[nm] || nm, 26);
  });
  // the bend sweep 0 -> 1 under the ceiling beam at 185 cm
  const k = 3.1, fy = 2290, bends = [0, 0.15, 0.3, 0.45, 0.6, 0.8, 1.0], cw2 = 3200 / 7, rows = [];
  b += `<rect x="0" y="${fy - 215 * k}" width="${W}" height="${(215 - 185) * k}" fill="#4a3a2c"/><path d="M0,${fy - 185 * k} L${W},${fy - 185 * k}" stroke="#ffd23f" stroke-width="4" stroke-dasharray="22 10"/>` + label(150, fy - 185 * k - 12, "ceiling beam 185 cm", 26).replace("text-anchor=\"middle\"", "text-anchor=\"start\"");
  bends.forEach((bd, i) => {
    const cx = i * cw2 + cw2 / 2 - 40, cr = bd >= 0.9 ? 0.65 : bd >= 0.7 ? 0.2 : 0, r = PH.perchta({ x: cx, y: fy, k, view: "side", bend: bd, crouch: cr, hoodShade: 0.35, face: "P-search", strawRate: 0 }, 2.2);
    const top = Math.round(Math.max(r.m.skullTop, r.m.peakTop)), clear = top < 185;
    b += r.svg + floorLine(i * cw2 + 20, i * cw2 + cw2 - 20, fy) + label(cx + 40, fy + 50, `bend ${bd}${cr ? ` crouch ${cr}` : ""}`, 28) + `<text x="${cx + 40}" y="${fy + 92}" text-anchor="middle" font-size="28" font-family="DejaVu Sans, Arial, sans-serif" fill="${clear ? "#0d4a1c" : "#8a1a1a"}">head top ${top} cm ${clear ? "clears the beam" : "hits the beam"}</text>`;
    rows.push([bd, Math.round(Math.max(r.m.skullTop, r.m.peakTop)), Math.round(r.m.humpTop)]);
  });
  console.log("bend sweep [bend, headTop, humpTop]:", JSON.stringify(rows));
  return b;
}
function details(t) {
  let b = "", k = 11;
  // row A: every expression, big, 3/4
  const ex = [["P-search", "P-search (12, 13)", 0.35], ["P-sniff", "P-sniff (13, 15)", 0.1], ["P-sausage-sau", "P-sausage: \"Sau\" (15)", 0.1], ["P-sausage", "P-sausage: \"sage\" (15)", 0.1], ["P-verdict", "P-verdict (16)", 0.35], ["P-weigh", "P-weigh (19)", 0.35], ["P-bliss", "P-bliss (19)", 0.1], ["P-warn", "P-warn (19, the tap)", 0.1]];
  ex.forEach(([f, name, hs], i) => { const cx = i * 400 + 200; b += faceCell({ view: "3q", bend: 0.3, face: f, hoodShade: hs, headNod: f === "P-warn" ? 22 : 0, light: "moon" }, cx, 330, 392, 520, 10, 3.1, 0, 0) + label(cx, 640, name, 25); });
  // row B: hood shade 1 / 0.35 / 0, then front, side, back
  const hv = [["hoodShade 1 (opening)", { view: "3q", hoodShade: 1, face: "P-search", showEyes: 0 }], ["hoodShade 0.35 (eyes in shade)", { view: "3q", hoodShade: 0.35, face: "P-search" }], ["hoodShade 0 (band under the peak)", { view: "3q", hoodShade: 0, face: "P-search" }], ["front, hoodShade 0.2", { view: "front", hoodShade: 0.2, face: "P-search", smile: 0.7, mouth: "smile" }], ["side", { view: "side", hoodShade: 0.2, face: "P-sniff" }], ["back (cloth point over the sack)", { view: "back", hoodShade: 0.2 }], ["nose dot (after eating)", { view: "3q", hoodShade: 0.1, face: "P-bliss", noseDot: 1, smile: 0.35 }], ["tongue out (6)", { view: "3q", hoodShade: 0.1, face: "P-sausage", tongue: 1, tongueAng: 20, mouth: "o" }]];
  hv.forEach(([name, st], i) => { const cx = i * 400 + 200; b += faceCell({ bend: 0.3, light: "moon", ...st }, cx, 960, 392, 520, 10, 3.1) + label(cx, 1270, name, 25); });
  // row C: goose foot + shoe big
  const ft = [["goose foot, front", { view: "front" }, -18, 0], ["goose foot, 3/4", { view: "3q" }, -18, 0], ["goose foot, side", { view: "side" }, -18, 0], ["slap: webSpread 1.15", { view: "3q", gait: 0.82 }, -18, 0], ["in the air: folded foot toes-down, shoe on the line", { view: "side", gait: 0.65, bend: 0.45 }, -18, 0], ["shoe, front", { view: "front" }, 18, 0], ["shoe, 3/4 with stocking", { view: "3q" }, 18, 0], ["shoe, side (heel 3, buckle)", { view: "side" }, 18, 0]];
  ft.forEach(([name, st, lat, _], i) => {
    const cx = i * 400 + 200, id = `ft${CL++}`, yy = 1600, kk = 9, yaw = st.view === "front" ? 0 : st.view === "3q" ? 35 : 90, sx = lat * Math.cos(yaw * Math.PI / 180) + 14 * Math.sin(yaw * Math.PI / 180);
    const air = st.gait != null && st.gait < 0.8 && st.gait > 0.5;
    b += clipRect(id, i * 400 + 4, 1300, 392, 490) + `<rect x="${i * 400 + 4}" y="1300" width="392" height="490" fill="#8d8f97"/><g clip-path="url(#${id})">` + PH.perchta({ x: cx - sx * kk, y: yy, k: kk, bend: 0.3, light: "moon", hoodShade: 0.3, ...st }, 3.1).svg + floorLine(i * 400 + 4, i * 400 + 396, yy) + "</g>" + label(cx, 1830, name, 25);
  });
  // row D: stamps and props
  const fy = 2060;
  b += `<rect x="12" y="1880" width="600" height="400" fill="#2a2230"/><rect x="12" y="1950" width="600" height="190" fill="#b9cdf0"/>` + PH.footShadowPair({ x: 312, y: 1950, k: 4.2, stretch: 1.4, web: 1, shank: 14 }) + label(312, 2320, "shadow stamp #1b1a3a on the moon band", 24);
  b += `<rect x="630" y="1880" width="400" height="400" fill="#e4edf8"/>` + PH.goosePrint({ x: 740, y: 2080, k: 4.2, tone: "night" }) + PH.shoePrint({ x: 920, y: 2080, k: 4.2, tone: "night" }) + `<rect x="630" y="2080" width="400" height="200" fill="#f1f5fb"/>` + PH.goosePrint({ x: 740, y: 2272, k: 4.2, tone: "dawn" }) + PH.shoePrint({ x: 920, y: 2272, k: 4.2, tone: "dawn" }) + label(830, 2320, "snow prints: night above, dawn below", 24);
  b += `<rect x="1050" y="1880" width="320" height="400" fill="#8d8f97"/>` + PH.propKnife({ x: 1090, y: 2080, k: 6.2, glint: 0.45, sparkle: 1, ang: 90 }) + label(1210, 2320, "knife 46, glint + sparkle", 24);
  b += `<rect x="1390" y="1880" width="420" height="400" fill="#8d8f97"/>` + PH.propChain({ x: 1480, y: 1960, k: 11, out: 0 }) + PH.propChain({ x: 1640, y: 1900, k: 2.6, out: 1, swing: 8 }) + label(1600, 2320, "chain: coil / chainOut 1", 24);
  b += `<rect x="1830" y="1880" width="260" height="400" fill="#8d8f97"/>` + PH.propNeedle({ x: 1960, y: 2080, k: 12, ang: 24 }) + label(1960, 2320, "sack needle 12", 24);
  const sid = `sk${CL++}`;
  b += clipRect(sid, 2110, 1880, 560, 400) + `<rect x="2110" y="1880" width="560" height="400" fill="#8d8f97"/><g clip-path="url(#${sid})">` + PH.perchta({ x: 2390, y: 2970, k: 8, view: "back", bend: 0.3, strawRate: 4, light: "moon" }, 3.2).svg + "</g>" + label(2390, 2320, "sack back: patch, hole, leak", 24);
  b += `<rect x="2690" y="1880" width="500" height="400" fill="#8d8f97"/>` + PH.propStraw({ x: 2940, y: 2150, k: 8, n: 22 }) + label(2940, 2320, "straw stalks 4-9 long", 24);
  return b;
}
const GAIT_N = 19;
let GAIT_DRIFT = null;
function gaitStrip(t) {
  let b = "", worst = 0; const runs = { shoe: [], gA: [], gB: [] }, A = 50;
  for (let i = 0; i < GAIT_N; i++) {
    const g = i / (1.6 * 12), col = i % 7, row = Math.floor(i / 7), cw = 457, cx = col * cw + cw / 2, fy = 720 + row * 760, tt = i / 12;
    const r = PH.perchta({ x: cx, y: fy - 80, k: 2.45, view: "side", bend: 0.45, hoodShade: 0.35, face: "P-search", gait: g, stride: 50, webSpread: 1, light: "moon", strawRate: 0, autoBlink: 0 }, tt);
    worst = Math.max(worst, r.m.join.gap);
    if (g >= 0.3) runs.shoe.push(A * g + r.K.feet.shoe.f);
    if (g < 0.5) runs.gA.push(A * (g + 1) + r.K.feet.goose.f); else if (g >= 0.8) runs.gB.push(A * g + r.K.feet.goose.f);
    b += r.svg + floorLine(col * cw + 20, col * cw + cw - 20, fy - 80);
    const tag = g >= 0.3 && g < 0.3 + 1 / 19.2 ? " STEP" : g >= 0.8 && g < 0.8 + 1 / 19.2 ? " SLAP" : "";
    b += label(cx, fy - 30, `f${i} g ${g.toFixed(2)}${tag}${r.m.join.ok ? "" : " HEAD OFF"}`, 26);
  }
  const dr = (a) => a.length ? Math.max(...a) - Math.min(...a) : 0, drift = Math.max(dr(runs.shoe), dr(runs.gA), dr(runs.gB));
  GAIT_DRIFT = drift;
  b += label(1600, 2320, "gait: one step-slap cycle, 1.6 s at 12 fps, 19 frames. Both feet travel 50 per cycle (shoe swing 0.00-0.30, lift 4; goose swing 0.50-0.80, lift 26, 2-frame hang).", 30);
  b += label(1600, 2370, `Planted-foot drift against the floor line, measured over all planted frames: ${drift.toFixed(2)} cm (shoe ${dr(runs.shoe).toFixed(2)}, goose ${Math.max(dr(runs.gA), dr(runs.gB)).toFixed(2)}). Head stays on: worst gap ${worst.toFixed(2)} cm.`, 30);
  console.log("gait worst join gap", worst, "planted drift cm", drift);
  return b;
}
const JOIN = [
  ["headTurn -50", { view: "front", headTurn: -50 }], ["headTurn +50", { view: "front", headTurn: 50 }], ["headTilt -20", { view: "front", headTilt: -20 }], ["headTilt +20", { view: "front", headTilt: 20 }],
  ["headNod -15", { view: "front", headNod: -15 }], ["headNod +40", { view: "front", headNod: 40 }], ["bend 0", { view: "front", bend: 0 }], ["bend 1, crouch 0.65", { view: "front", bend: 1, crouch: 0.65 }],
  ["side: bend 1, nod 40", { view: "side", bend: 1, crouch: 0.65, headNod: 40 }], ["3/4: bend 0.7, turn 50, tilt 20", { view: "3q", bend: 0.7, headTurn: 50, headTilt: 20 }], ["side: bend 0, turn -50, nod -15", { view: "side", bend: 0, headTurn: -50, headNod: -15 }], ["back: bend 1, turn 50", { view: "back", bend: 1, crouch: 0.65, headTurn: 50 }],
];
function joinStrip(t) {
  let b = "", ok = 0, worst = 0;
  JOIN.forEach(([name, st], i) => {
    const col = i % 6, row = Math.floor(i / 6), cw = 533, ch = 1100, k = 6, id = `jn${CL++}`, cx = col * cw + cw / 2, cy = row * ch + 420;
    const base = { bend: 0.3, hoodShade: 0.2, face: "P-search", light: "moon", strawRate: 0, ...st };
    const m = PH.measure({ ...base, k }, 3.1), r = PH.perchta({ ...base, k, x: cx - m.collar.f * 0 - (m.head.x * k), y: cy - m.head.y * k - 0 }, 3.1);
    worst = Math.max(worst, r.m.join.gap); if (r.m.join.ok) ok++;
    b += clipRect(id, col * cw + 6, row * ch + 6, cw - 12, 900) + `<rect x="${col * cw + 6}" y="${row * ch + 6}" width="${cw - 12}" height="900" fill="#8d8f97"/><g clip-path="url(#${id})">${r.svg}</g>` + label(cx, row * ch + 960, `${i + 1}  ${name}${r.m.join.ok ? "" : "  HEAD OFF"}`, 30);
  });
  b += label(1600, 2330, `head-join: 12 extreme frames. The head stays on in all of them: ${ok}/12 pass (hood overlaps the shawl, neck base inside the shawl), worst gap ${worst.toFixed(2)} cm.`, 30);
  console.log("join", ok, "/12 worst", worst);
  return b;
}
export function draw(t) {
  PH.resetIds(); CL = 0;
  const i = Math.min(4, Math.floor(t));
  return page([turnaround, poses, details, gaitStrip, joinStrip][i](t), i === 2 ? "#6f717a" : GREY);
}
