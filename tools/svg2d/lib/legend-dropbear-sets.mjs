// The Drop Bear — 4 Painterly Australian 1980s Christmas Night Sets (1080x1920, Lechuza craft).
// Smooth Gaussian lighting via folklore/light.mjs (floorPool / air — ZERO hard concentric lightBlobs rings!),
// connected tapering white peeling-bark ghost gum trees with drooping sickle-leaf sprays, fluffy silver tinsel,
// and full architectural detail matching approved keyframes I1, I6, I9, I10.
// Deterministic math only (no Math.random(), no Date.now()).
import { E, INK, W, H, wob, patches, dabs, blades, smoothPath, ink, grain, hash, lerp, uid } from "./legend-dropbear-look.mjs";
import { floorPool, air } from "./folklore/light.mjs";

const q = (v) => Math.round(v * 10) / 10;
const P = (x, y) => `${q(x)},${q(y)}`;

// ---- Shared Painterly Night Sky (Gaussian moon halo via air(), subtle cloud bands, seeded stars) ----
function nightSky(id, moonX, moonY, moonR, seed = 1, opts = {}) {
  let s = `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">` +
    `<stop offset="0%" stop-color="#141134"/><stop offset="48%" stop-color="#1e1b4d"/><stop offset="100%" stop-color="#2a2764"/>` +
    `</linearGradient></defs>`;
  s += `<rect x="-600" y="-600" width="${W + 1200}" height="${H + 1200}" fill="url(#${id})"/>`;

  // Subtle horizontal indigo-violet night cloud bands
  const clouds = opts.clouds ?? [
    [-20, 440, 290, 46], [760, 410, 340, 44], [260, 560, 420, 42], [790, 620, 310, 40],
  ];
  clouds.forEach(([cx, cy, cw, ch], i) => {
    const pts = [
      [cx, cy + ch * 0.4], [cx + cw * 0.28, cy], [cx + cw * 0.72, cy + ch * 0.08],
      [cx + cw, cy + ch * 0.45], [cx + cw * 0.78, cy + ch], [cx + cw * 0.22, cy + ch * 0.92],
    ];
    s += `<path d="${smoothPath(wob(pts, seed * 31 + i * 17, 6, 48), true, 0.5)}" fill="#2e2a66" opacity="0.55"/>`;
  });

  // Seeded pinprick stars (including upper bleed margin for upward camera pans like S19)
  for (let i = 0; i < 52; i++) {
    const sx = -200 + hash(seed * 7 + i * 3.1) * (W + 400);
    const sy = -360 + hash(seed * 11 + i * 5.7) * 1140;
    const sr = 1.0 + hash(seed + i * 2.3) * 1.9;
    s += `<circle cx="${q(sx)}" cy="${q(sy)}" r="${q(sr)}" fill="${E.moonDisc}" opacity="${q(0.28 + 0.52 * hash(i * 9.3))}"/>`;
  }

  // Smooth Gaussian moon aura (ZERO hard rings!) + pale cream moon disc with painted craters
  if (moonR > 0) {
    s += air({ x: moonX, y: moonY, r: moonR * 2.6, col: E.moonHalo, a: 0.34 });
    s += `<circle cx="${q(moonX)}" cy="${q(moonY)}" r="${q(moonR)}" fill="${E.moonDisc}"/>`;
    s += `<circle cx="${q(moonX - moonR * 0.26)}" cy="${q(moonY - moonR * 0.16)}" r="${q(moonR * 0.19)}" fill="#dfd5a6" opacity="0.46"/>`;
    s += `<circle cx="${q(moonX + moonR * 0.25)}" cy="${q(moonY + moonR * 0.20)}" r="${q(moonR * 0.14)}" fill="#dfd5a6" opacity="0.38"/>`;
    s += `<circle cx="${q(moonX + moonR * 0.08)}" cy="${q(moonY - moonR * 0.36)}" r="${q(moonR * 0.10)}" fill="#dfd5a6" opacity="0.32"/>`;
  }
  return s;
}

// ---- Drooping lanceolate sickle eucalyptus leaf & leaf sprays (Model Sheet v3 / Key I1 standard) ----
function sickleLeaf(x, y, angDeg, len = 104, wid = 17, seed = 1, col = E.gumLeaf, shade = E.gumLeafT) {
  const bend = (hash(seed * 19) - 0.5) * 22;
  const d = `M0,0 C${P(wid, len * 0.28)} ${P(wid * 0.82 + bend, len * 0.72)} ${P(bend * 0.85, len)} ` +
    `C${P(-wid * 0.82 + bend, len * 0.72)} ${P(-wid, len * 0.28)} 0,0 Z`;
  const sh = `M0,0 C${P(wid, len * 0.28)} ${P(wid * 0.82 + bend, len * 0.72)} ${P(bend * 0.85, len)} Q${P(bend * 0.35, len * 0.5)} 0,0 Z`;
  return `<g transform="translate(${P(x, y)}) rotate(${q(angDeg)})">` +
    `<path d="${d}" fill="${col}"/>` +
    `<path d="${sh}" fill="${shade}" opacity="0.72"/>` +
    `<path d="M0,2 Q${P(bend * 0.35, len * 0.5)} ${P(bend * 0.8, len - 3)}" fill="none" stroke="${INK}" stroke-width="1.4" opacity="0.72"/>` +
    `<path d="${d}" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/></g>`;
}

function gumSpray(x, y, count = 6, scale = 1, seed = 1, opts = {}) {
  const col = opts.col ?? E.gumLeaf;
  const shade = opts.shade ?? E.gumLeafT;
  const spread = opts.spread ?? 64;
  const baseAng = opts.baseAng ?? 0; // 0 = hanging straight down (+y)
  let s = "";
  for (let i = 0; i < count; i++) {
    const u = count === 1 ? 0.5 : i / (count - 1);
    const ox = (u - 0.5) * spread * scale;
    const oy = Math.abs(u - 0.5) * 14 * scale + (hash(seed + i * 7) - 0.5) * 12 * scale;
    const ang = baseAng + (u - 0.5) * 52 + (hash(seed + i * 11) - 0.5) * 16;
    const len = (88 + hash(seed + i * 13) * 44) * scale;
    const wid = (13.5 + hash(seed + i * 17) * 5) * scale;
    s += sickleLeaf(x + ox, y + oy, ang, len, wid, seed * 23 + i, col, shade);
  }
  return s;
}

// ---- Connected smooth white ghost gum bark fill + clipped pink-taupe peeling patches ----
function paintedGumShape(shapeD, peelPolys, shadeD, seed = 1, strokeW = 3.4) {
  const cid = uid("gum");
  let s = `<clipPath id="${cid}"><path d="${shapeD}"/></clipPath>`;
  s += `<path d="${shapeD}" fill="${E.gumBark}"/>`;
  s += `<g clip-path="url(#${cid})">`;
  if (shadeD) s += `<path d="${shadeD}" fill="${E.gumBarkT}" opacity="0.86"/>`;
  peelPolys.forEach((pts, i) => {
    const pd = smoothPath(wob(pts, seed * 41 + i * 19, 5, 26), true, 0.48);
    s += `<path d="${pd}" fill="${E.gumPatch}" stroke="${INK}" stroke-width="1.6" opacity="0.82"/>`;
  });
  s += `</g>`;
  s += ink(shapeD, strokeW, seed * 17, 0.7, INK);
  return s;
}

// ---- Fluffy multi-strand metallic silver Christmas tinsel garland ----
function tinselGarland(x0, y0, x1, y1, sag = 28, seed = 1, thickness = 1.0) {
  const cx = (x0 + x1) * 0.5;
  const cy = (y0 + y1) * 0.5 + sag;
  const len = Math.hypot(x1 - x0, y1 - y0);
  const steps = Math.max(22, Math.round(len / 7.5));
  let shadow = "", mid = "", hi = "";
  for (let i = 0; i <= steps; i++) {
    const u = i / steps;
    const px = (1 - u) ** 2 * x0 + 2 * (1 - u) * u * cx + u ** 2 * x1;
    const py = (1 - u) ** 2 * y0 + 2 * (1 - u) * u * cy + u ** 2 * y1;
    for (let k = 0; k < 3; k++) {
      const ang = hash(seed * 73 + i * 13 + k * 29) * Math.PI * 2;
      const r = (9 + hash(seed * 41 + i * 17 + k * 7) * 14) * thickness;
      const ex = px + Math.cos(ang) * r, ey = py + Math.sin(ang) * r;
      if (k === 0) shadow += `M${P(px, py)} L${P(ex, ey)} `;
      else if (k === 1) mid += `M${P(px, py)} L${P(ex, ey)} `;
      else hi += `M${P(px, py)} L${P(ex * 0.85 + px * 0.15, ey * 0.85 + py * 0.15)} `;
    }
  }
  return `<path d="M${P(x0, y0)} Q${P(cx, cy)} ${P(x1, y1)}" fill="none" stroke="#424a64" stroke-width="${q(11 * thickness)}" stroke-linecap="round" opacity="0.72"/>` +
    `<path d="${shadow}" stroke="#7e8ea8" stroke-width="${q(2.6 * thickness)}" stroke-linecap="round" opacity="0.88"/>` +
    `<path d="${mid}" stroke="${E.tinsel}" stroke-width="${q(2.1 * thickness)}" stroke-linecap="round" opacity="0.94"/>` +
    `<path d="${hi}" stroke="${E.tinselHi}" stroke-width="${q(1.4 * thickness)}" stroke-linecap="round" opacity="0.92"/>`;
}

// ---- Lush crimson bottlebrush corner bush ----
function bottlebrush(x, y, scale = 1, seed = 1) {
  let s = "";
  // Dark blue-green foliage spray fanning out from base
  const leaves = [
    [-110, -32, -62, 118], [-82, -55, -36, 126], [-34, -40, -14, 118],
    [18, -48, 18, 124], [68, -46, 46, 118], [104, -22, 68, 108],
    [-64, 6, -78, 104], [48, 10, 78, 100],
  ];
  leaves.forEach(([dx, dy, ang, len], i) => {
    s += sickleLeaf(x + dx * scale, y + dy * scale, ang + 180, len * scale, 15 * scale, seed + i * 11, "#3c5f58", "#223b3b");
  });
  // Crimson-pink cylindrical feathery bottlebrush flower spikes
  const flowers = [[-64, -108, -22], [44, -138, 24], [-8, -82, 6]];
  flowers.forEach(([dx, dy, rot], i) => {
    const fx = x + dx * scale, fy = y + dy * scale;
    s += `<path d="M${P(x, y)} Q${P(x + dx * 0.45 * scale, y + dy * 0.55 * scale)} ${P(fx, fy)}" fill="none" stroke="#2d4438" stroke-width="${q(5 * scale)}" stroke-linecap="round"/>`;
    let bristles = "", tips = "";
    for (let j = -28; j <= 28; j += 5) {
      const w = (18 - Math.abs(j) * 0.34) * scale;
      const yj = j * scale;
      bristles += `M${P(-w, yj)} L${P(w, yj)} `;
      tips += `<circle cx="${q(-w)}" cy="${q(yj)}" r="${q(1.6 * scale)}" fill="#ffe084"/><circle cx="${q(w)}" cy="${q(yj)}" r="${q(1.6 * scale)}" fill="#ffe084"/>`;
    }
    s += `<g transform="translate(${P(fx, fy)}) rotate(${q(rot)})">` +
      `<ellipse cx="0" cy="0" rx="${q(15 * scale)}" ry="${q(34 * scale)}" fill="#9c2238" stroke="${INK}" stroke-width="2.2"/>` +
      `<path d="${bristles}" stroke="#e24b60" stroke-width="${q(2.4 * scale)}" stroke-linecap="round"/>` +
      `${tips}</g>`;
  });
  return s;
}

// ---- Multi-layered dark eucalyptus canopy crown with scalloped leafy silhouette ----
function canopyCrown(cx, cy, rx, ry, seed = 1, col = "#193142", hi = "#244758") {
  const pts = [];
  const N = 16;
  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2;
    const lump = 0.84 + 0.24 * hash(seed * 37 + i * 11);
    pts.push([cx + Math.cos(a) * rx * lump, cy + Math.sin(a) * ry * lump]);
  }
  const d = smoothPath(pts, true, 0.52);
  const cid = uid("crn");
  let s = `<clipPath id="${cid}"><path d="${d}"/></clipPath>`;
  s += `<path d="${d}" fill="${col}"/>`;
  s += `<g clip-path="url(#${cid})">`;
  // Moonlit upper foliage scallop highlight
  const hiPts = pts.map(([px, py]) => [px, py - ry * 0.28]);
  s += `<path d="${smoothPath(hiPts, true, 0.52)}" fill="${hi}" opacity="0.65"/>`;
  // Dark underside shadow
  s += `<ellipse cx="${q(cx)}" cy="${q(cy + ry * 0.52)}" rx="${q(rx * 0.95)}" ry="${q(ry * 0.65)}" fill="#101e2e" opacity="0.68"/>`;
  s += `</g>`;
  s += `<path d="${d}" fill="none" stroke="${INK}" stroke-width="2.8"/>`;
  return s;
}

// ============================================================================
// SET 1: Veranda Hammock (Key I1 Frame 0)
// ============================================================================
export function setVerandaHammock(t = 0) {
  let back = nightSky("dbSky1", 345, 210, 165, 11);

  // Distant dark blue-indigo eucalyptus treetops on horizon
  back += canopyCrown(115, 770, 125, 115, 15, "#19264d", "#243766");
  back += canopyCrown(865, 965, 130, 110, 19, "#19264d", "#243766");

  // ---- QUEENSLANDER HOUSE WALL & RECEDING VERANDA (matching Key I1) ----
  // Cream-taupe clapboard house wall receding gently left-to-right
  const wallD = "M0,840 L985,1120 L985,1630 L0,1590 Z";
  const wcid = uid("w1");
  back += `<clipPath id="${wcid}"><path d="${wallD}"/></clipPath>`;
  back += `<path d="${wallD}" fill="#8a7c7c"/>`;
  back += `<g clip-path="url(#${wcid})">`;
  // Warm amber indoor bounce across wall near windows & screen door
  back += air({ x: 350, y: 1220, r: 420, col: E.lampGlow, a: 0.28 });
  back += air({ x: 760, y: 1280, r: 280, col: E.lampGlow, a: 0.22 });
  // Horizontal perspective weatherboard lap lines
  for (let i = 0; i < 16; i++) {
    const yL = 865 + i * 44;
    const yR = 1135 + i * 32;
    back += `<line x1="0" y1="${q(yL)}" x2="985" y2="${q(yR)}" stroke="#423544" stroke-width="2.6" opacity="0.68"/>`;
  }
  back += `</g>`;
  back += `<path d="${wallD}" fill="none" stroke="${INK}" stroke-width="3.2"/>`;

  // Left lit window with curtains & warm glowing table lamp
  const win1D = "M84,1045 L228,1080 L228,1305 L84,1292 Z";
  back += `<path d="${win1D}" fill="#f6c458" stroke="#3c282a" stroke-width="8" stroke-linejoin="round"/>`;
  back += `<path d="M84,1045 L146,1060 Q124,1178 84,1235 Z M228,1080 L176,1067 Q194,1185 228,1255 Z" fill="#d8863c" opacity="0.72"/>`;
  // Glowing table lamp silhouette inside left window
  back += `<path d="M132,1260 L182,1260 L172,1212 L142,1212 Z" fill="#ffe698" stroke="#7c4828" stroke-width="2.4"/>`;
  back += `<line x1="157" y1="1260" x2="157" y2="1294" stroke="#7c4828" stroke-width="5"/>`;
  back += `<line x1="156" y1="1062" x2="156" y2="1298" stroke="#3c282a" stroke-width="6"/>`;
  back += `<line x1="84" y1="1168" x2="228" y2="1190" stroke="#3c282a" stroke-width="6"/>`;

  // Center glowing diamond-grille wooden screen door
  const doorD = "M365,1135 L505,1165 L505,1510 L365,1505 Z";
  const dcid = uid("dr1");
  back += `<clipPath id="${dcid}"><path d="${doorD}"/></clipPath>`;
  back += `<path d="${doorD}" fill="#efa83e"/>`;
  back += `<g clip-path="url(#${dcid})">`;
  back += `<rect x="365" y="1135" width="140" height="375" fill="#ffd978" opacity="0.34"/>`;
  // Crisp diamond grille mesh
  for (let gy = 1100; gy < 1540; gy += 28) {
    back += `<path d="M355,${gy} L515,${gy + 155} M515,${gy} L355,${gy + 155}" stroke="#5c3622" stroke-width="2.4" opacity="0.82"/>`;
  }
  back += `<line x1="365" y1="1335" x2="505" y2="1348" stroke="#4c2c20" stroke-width="8"/>`;
  back += `</g>`;
  back += `<path d="${doorD}" fill="none" stroke="#422820" stroke-width="11" stroke-linejoin="round"/>`;
  back += `<path d="${doorD}" fill="none" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`;

  // Right screened veranda bay windows with warm lamp & decorated Christmas tree silhouette!
  const bayD = "M625,1190 L945,1255 L945,1425 L625,1395 Z";
  const bcid = uid("by1");
  back += `<clipPath id="${bcid}"><path d="${bayD}"/></clipPath>`;
  back += `<path d="${bayD}" fill="#6e5a64"/>`;
  back += `<g clip-path="url(#${bcid})">`;
  back += `<rect x="635" y="1215" width="190" height="175" fill="#d99442" opacity="0.78"/>`;
  // Silhouetted indoor lamp
  back += `<path d="M722,1318 L762,1318 L754,1284 L730,1284 Z" fill="#ffe28c" stroke="#5a3822" stroke-width="2"/>`;
  // Decorated Christmas tree in right bay window with golden star & baubles!
  back += `<path d="M895,1252 L856,1388 L934,1388 Z" fill="#1e2d34" stroke="${INK}" stroke-width="2"/>`;
  back += `<circle cx="895" cy="1248" r="6" fill="#ffe888"/>`;
  [[886, 1292], [906, 1308], [878, 1332], [912, 1344], [894, 1362], [874, 1366]].forEach(([bx, by]) => {
    back += `<circle cx="${bx}" cy="${by}" r="3.4" fill="#ffd866"/>`;
  });
  // Fine screen mesh overlay over right veranda bays
  for (let gx = 625; gx <= 945; gx += 16) back += `<line x1="${gx}" y1="1190" x2="${gx}" y2="1425" stroke="#2c2438" stroke-width="1.2" opacity="0.45"/>`;
  for (let gy = 1190; gy <= 1425; gy += 16) back += `<line x1="625" y1="${gy}" x2="945" y2="${gy + 32}" stroke="#2c2438" stroke-width="1.2" opacity="0.45"/>`;
  back += `</g>`;
  back += `<path d="${bayD}" fill="none" stroke="#3c2a34" stroke-width="8"/>`;
  back += `<line x1="788" y1="1220" x2="788" y2="1410" stroke="#3c2a34" stroke-width="9"/>`;

  // Sloping corrugated tin veranda roof with exposed glowing wooden rafters underneath!
  // Warm underside timber rafters
  back += `<path d="M0,855 L975,1145 L975,1195 L0,975 Z" fill="#7c5646" stroke="${INK}" stroke-width="3"/>`;
  back += `<path d="M0,910 L520,1045 L520,1120 L0,990 Z" fill="#df9d4a" opacity="0.58"/>`;
  for (let i = 0; i < 10; i++) {
    const rx = 25 + i * 96;
    back += `<line x1="${rx}" y1="${q(860 + rx * 0.29)}" x2="${q(rx + 28)}" y2="${q(982 + rx * 0.22)}" stroke="#3c2426" stroke-width="7"/>`;
  }
  // Top corrugated tin roof plane with organic rust streaks along grooves
  const roofD = "M0,715 L995,1105 L975,1152 L0,865 Z";
  const rcid = uid("rf1");
  back += `<clipPath id="${rcid}"><path d="${roofD}"/></clipPath>`;
  back += `<path d="${roofD}" fill="${E.tinRoof}"/>`;
  back += `<g clip-path="url(#${rcid})">`;
  for (let i = 0; i < 36; i++) {
    const rx = i * 28;
    back += `<line x1="${rx}" y1="${q(710 + rx * 0.39)}" x2="${q(rx - 32)}" y2="${q(875 + rx * 0.30)}" stroke="#9a98a8" stroke-width="6" opacity="0.65"/>`;
    back += `<line x1="${q(rx + 9)}" y1="${q(714 + rx * 0.39)}" x2="${q(rx - 23)}" y2="${q(879 + rx * 0.30)}" stroke="#444254" stroke-width="5" opacity="0.78"/>`;
    if (hash(i * 13 + 5) > 0.56) {
      back += `<line x1="${q(rx + 3)}" y1="${q(730 + rx * 0.39)}" x2="${q(rx - 18)}" y2="${q(840 + rx * 0.31)}" stroke="${E.tinRust}" stroke-width="11" stroke-linecap="round" opacity="0.64"/>`;
    }
  }
  back += `</g>`;
  back += `<path d="${roofD}" fill="none" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>`;

  // Veranda timber deck & railing + balusters + fluffy silver Christmas tinsel!
  back += `<path d="M0,1475 L1080,1525 L1080,1920 L0,1920 Z" fill="#282246"/>`;
  // Smooth Gaussian warm floor spill from doorway & window (ZERO muddy circles!)
  back += floorPool({ x: 435, y: 1580, rx: 380, ry: 135, col: E.lampGlow, a: 0.34 });
  back += air({ x: 156, y: 1175, r: 210, col: E.torchBeam, a: 0.24 });
  back += air({ x: 435, y: 1310, r: 250, col: E.lampGlow, a: 0.22 });

  // Veranda posts & wooden rail with vertical balusters
  back += `<rect x="34" y="885" width="46" height="680" fill="#524056" stroke="${INK}" stroke-width="3.2"/>`;
  back += `<rect x="325" y="995" width="32" height="555" fill="#524056" stroke="${INK}" stroke-width="3"/>`;
  back += `<rect x="592" y="1068" width="32" height="485" fill="#524056" stroke="${INK}" stroke-width="3"/>`;
  // Baluster railing
  for (let bx = 92; bx < 590; bx += 28) {
    if (bx > 350 && bx < 498) continue; // opening in front of screen door
    back += `<rect x="${bx}" y="${q(1345 + bx * 0.04)}" width="10" height="175" fill="#46364c" stroke="${INK}" stroke-width="2"/>`;
  }
  back += `<path d="M0,1340 L352,1356 L352,1376 L0,1360 Z" fill="#5c485e" stroke="${INK}" stroke-width="2.8"/>`;
  back += `<path d="M498,1364 L624,1372 L624,1392 L498,1384 Z" fill="#5c485e" stroke="${INK}" stroke-width="2.8"/>`;
  // Fluffy multi-strand silver Christmas tinsel garland swagged across the veranda rail!
  back += tinselGarland(0, 1354, 195, 1368, 42, 51, 1.05);
  back += tinselGarland(195, 1368, 360, 1372, 36, 59, 1.05);
  back += tinselGarland(360, 1372, 505, 1376, 30, 67, 0.95);

  // ---- CONNECTED MASSIVE WHITE PEELING-BARK GHOST GUM TREE (RIGHT TRUNK ARCHING INTO UPPER LIMB!) ----
  const tree1D = smoothPath([
    [1080, 1920], [926, 1920], [954, 1460], [982, 1020], [992, 620],
    [972, 370], [895, 275], [725, 240], [495, 248], [260, 258], [95, 295], [-20, 292],
    [-20, 224], [115, 214], [320, 190], [545, 184], [765, 168], [895, 152],
    [795, 42], [720, -20], [818, -20], [935, 92], [1025, 192], [1080, 218],
  ], true, 0.42);
  const tree1Shade = smoothPath([
    [1080, 1920], [1022, 1920], [1040, 1320], [1052, 660], [1028, 355],
    [910, 278], [725, 246], [495, 252], [260, 262], [-20, 296],
    [-20, 272], [260, 240], [520, 228], [755, 218], [945, 245], [1062, 345], [1080, 390],
  ], true, 0.4);
  const tree1Peels = [
    [[55, 242], [178, 226], [186, 252], [68, 266]],
    [[358, 206], [498, 200], [505, 232], [372, 236]],
    [[648, 196], [798, 188], [808, 218], [658, 224]],
    [[968, 385], [1038, 412], [1045, 588], [982, 560]],
    [[975, 745], [1048, 768], [1055, 975], [985, 945]],
    [[964, 1185], [1035, 1210], [1042, 1410], [968, 1385]],
    [[938, 1565], [1024, 1595], [1030, 1790], [945, 1765]],
    [[825, 65], [902, 118], [886, 156], [808, 102]],
  ];
  back += paintedGumShape(tree1D, tree1Peels, tree1Shade, 71, 3.6);

  // Lush hanging sickle eucalyptus leaves framing the top limb & corners
  back += gumSpray(110, 62, 6, 1.18, 81, { spread: 190, baseAng: 12 });
  back += gumSpray(295, 42, 5, 1.08, 83, { spread: 165, baseAng: -8 });
  back += gumSpray(675, 46, 5, 1.05, 85, { spread: 170, baseAng: 10 });
  back += gumSpray(935, 56, 5, 1.15, 87, { spread: 165, baseAng: -12 });

  // Foreground hanging eucalyptus sprays, drifting leaves & corner bottlebrush
  let front = "";
  const sway = Math.sin(t * 1.4) * 5;
  front += gumSpray(118 + sway, 282, 5, 1.08, 91, { spread: 145, baseAng: 12 });
  front += gumSpray(882 - sway * 0.6, 282, 5, 1.1, 93, { spread: 130, baseAng: -10 });

  // 4 gently drifting eucalyptus leaves falling toward the hammock
  const drifts = [[565, 1130, 14], [552, 1265, -42], [292, 1445, -62], [240, 1595, -54]];
  drifts.forEach(([dx, dy, ang], i) => {
    const lx = dx + Math.sin(t * 1.8 + i * 2) * 12;
    const ly = dy + ((t * 22 + i * 35) % 90) * 0.4;
    front += sickleLeaf(lx, ly, ang, 76, 14, 120 + i);
  });

  front += bottlebrush(930, 1875, 1.38, 99);
  front += grain(17, 0.032);

  return {
    back,
    front,
    branchAnchor: [525, 212],
    hammockA: [-20, 1495],
    hammockB: [1010, 1345],
  };
}

// ============================================================================
// SET 2: Sleep-Out Fly-Screen (Key I6)
// Separate warped wireMesh + bedBack + quiltFront so creature body sits BEHIND
// mesh, 10 hooked claws pierce IN FRONT, and Girl sits IN bed behind the wattle quilt!
// ============================================================================
export function wireMesh(opts = {}) {
  const {
    bulgeLeft = [300, 745],
    bulgeRight = [780, 755],
    bulgeNose = [540, 625],
    push = 1,
    x0 = 112, y0 = 228, x1 = 968, y1 = 945,
    step = 22,
  } = opts;

  const warp = (x, y) => {
    let dx = 0, dy = 0;
    const pts = [
      [bulgeLeft[0], bulgeLeft[1], 118, 22],
      [bulgeRight[0], bulgeRight[1], 118, 22],
      [bulgeNose[0], bulgeNose[1], 155, 28],
    ];
    for (const [bx, by, rad, amp] of pts) {
      const vx = x - bx, vy = y - by;
      const d = Math.hypot(vx, vy);
      if (d < rad && d > 0.1) {
        const f = Math.cos((d / rad) * (Math.PI / 2)) ** 2 * push;
        dx += (vx / d) * f * amp;
        dy += (vy / d) * f * amp * 0.78 + f * amp * 0.52;
      }
    }
    return [x + dx, y + dy];
  };

  let s = `<g stroke="#a8b4c4" stroke-width="1.25" opacity="0.56" fill="none">`;
  for (let x = x0; x <= x1; x += step) {
    let d = "";
    for (let y = y0; y <= y1; y += 24) {
      const [wx, wy] = warp(x, y);
      d += (y === y0 ? "M" : "L") + `${q(wx)},${q(wy)} `;
    }
    s += `<path d="${d}"/>`;
  }
  for (let y = y0; y <= y1; y += step) {
    let d = "";
    for (let x = x0; x <= x1; x += 24) {
      const [wx, wy] = warp(x, y);
      d += (x === x0 ? "M" : "L") + `${q(wx)},${q(wy)} `;
    }
    s += `<path d="${d}"/>`;
  }
  s += `</g>`;
  return s;
}

export function setSleepOutScreen(t = 0, opts = {}) {
  // Deep indigo night seen through the wide fly-screen window
  let back = nightSky("dbSky2", 835, 355, 52, 23, {
    clouds: [[620, 415, 360, 34], [690, 470, 290, 28]],
  });
  // Distant bush silhouette outside the bottom of the fly-screen
  back += canopyCrown(220, 915, 170, 95, 31, "#182442", "#22345a");
  back += canopyCrown(520, 920, 190, 88, 33, "#16213d", "#203054");
  back += canopyCrown(820, 910, 175, 92, 35, "#182442", "#22345a");
  // Drooping eucalyptus leaves outside the upper fly-screen edges
  back += gumSpray(215, 235, 5, 1.08, 37, { spread: 135, baseAng: 14 });
  back += gumSpray(875, 225, 5, 1.05, 39, { spread: 145, baseAng: -14 });
  back += sickleLeaf(88, 560, 22, 92, 14, 41);

  // ---- SLEEP-OUT SLOPING CORRUGATED TIN CEILING UNDERSIDE & TIMBER RAFTERS ----
  const ceilD = "M-320,-420 L1400,-420 L1400,226 L-320,256 Z";
  const ccid = uid("slc");
  back += `<clipPath id="${ccid}"><path d="${ceilD}"/></clipPath>`;
  back += `<path d="${ceilD}" fill="#504d64"/>`;
  back += `<g clip-path="url(#${ccid})">`;
  for (let i = -8; i < 34; i++) {
    const rx = i * 44;
    back += `<line x1="${rx}" y1="-420" x2="${rx + 180}" y2="260" stroke="#76748a" stroke-width="11" opacity="0.62"/>`;
    back += `<line x1="${rx + 14}" y1="-420" x2="${rx + 194}" y2="260" stroke="#2d293e" stroke-width="8" opacity="0.72"/>`;
    if (hash(i * 19 + 3) > 0.52) {
      back += `<line x1="${rx + 6}" y1="-120" x2="${rx + 86}" y2="185" stroke="${E.tinRust}" stroke-width="16" opacity="0.58"/>`;
    }
  }
  // Heavy diagonal roof rafters
  [[130, -320, 355, 240], [565, -320, 775, 228]].forEach(([x0, y0, x1, y1]) => {
    back += `<path d="M${P(x0, y0)} L${P(x0 + 48, y0)} L${P(x1 + 48, y1)} L${P(x1, y1)} Z" fill="#684342" stroke="${INK}" stroke-width="3.2"/>`;
  });
  back += `</g>`;
  back += `<path d="M-320,224 L1400,180 L1400,235 L-320,268 Z" fill="#5e3e3c" stroke="${INK}" stroke-width="3.2"/>`;

  // ---- TEAL-SLATE TIMBER FRAME & TONGUE-AND-GROOVE WALL BOARDS ----
  // Side framing stiles around wide fly-screen window (x=112..968, y=228..945)
  back += `<rect x="-320" y="232" width="432" height="730" fill="#355564" stroke="${INK}" stroke-width="3.2"/>`;
  back += `<rect x="968" y="218" width="432" height="744" fill="#355564" stroke="${INK}" stroke-width="3.2"/>`;
  // Lower teal-blue tongue-and-groove vertical boards (extended down to y=2500 for low camera pans)
  back += `<rect x="-320" y="945" width="1720" height="1555" fill="${E.sleepWall}" stroke="${INK}" stroke-width="3.2"/>`;
  for (let bx = -272; bx < 1360; bx += 68) {
    back += `<line x1="${bx}" y1="945" x2="${bx}" y2="2500" stroke="#223946" stroke-width="3.2" opacity="0.78"/>`;
    back += `<line x1="${bx + 4}" y1="945" x2="${bx + 4}" y2="2500" stroke="#547688" stroke-width="1.6" opacity="0.32"/>`;
  }
  // Warm bedside lamp wall bounce (smooth Gaussian air, ZERO hard circles!)
  back += air({ x: 855, y: 1265, r: 290, col: E.lampGlow, a: 0.34 });

  // Sturdy wooden fly-screen frame & window sill
  back += `<rect x="98" y="220" width="884" height="736" fill="none" stroke="#62463a" stroke-width="24"/>`;
  back += `<rect x="98" y="220" width="884" height="736" fill="none" stroke="${INK}" stroke-width="3.2"/>`;
  back += `<rect x="86" y="936" width="908" height="32" rx="4" fill="#7c5646" stroke="${INK}" stroke-width="3.2"/>`;

  // ---- BED BACK LAYER (White vintage iron headboard + crisp pillows — sits BEHIND Girl!) ----
  let bedBack = "";
  // White painted iron bed headboard (x=35..670, y=1080..1520)
  bedBack += `<path d="M56,1540 L56,1190 Q56,1148 98,1148 L590,1148 Q634,1148 634,1190 L634,1540" fill="none" stroke="#e4ded2" stroke-width="22" stroke-linecap="round"/>`;
  bedBack += `<path d="M56,1540 L56,1190 Q56,1148 98,1148 L590,1148 Q634,1148 634,1190 L634,1540" fill="none" stroke="${INK}" stroke-width="3.4"/>`;
  for (let hx = 148; hx <= 548; hx += 100) {
    bedBack += `<rect x="${hx - 7}" y="1156" width="14" height="320" fill="#e4ded2" stroke="${INK}" stroke-width="2.6"/>`;
    bedBack += `<circle cx="${hx}" cy="1156" r="10" fill="#d8d0c2" stroke="${INK}" stroke-width="2.4"/>`;
  }
  // Plump white pillows with vintage stitched hem
  bedBack += `<path d="M22,1350 Q180,1298 355,1345 Q515,1305 648,1360 L638,1540 L20,1540 Z" fill="#dcd6dc" stroke="${INK}" stroke-width="3.2"/>`;
  bedBack += `<path d="M40,1368 Q185,1322 340,1362" fill="none" stroke="#585266" stroke-width="2.4" stroke-dasharray="4 10" stroke-linecap="round"/>`;
  bedBack += `<path d="M385,1362 Q515,1328 628,1374" fill="none" stroke="#585266" stroke-width="2.4" stroke-dasharray="4 10" stroke-linecap="round"/>`;

  // ---- FOREGROUND QUILT + STOOL + GLOWING OIL LAMP + GATHERED MOSQUITO NET ----
  let quiltFront = "";

  // Wooden bedside stool (right: x=748..1052, y=1395..1920)
  quiltFront += `<path d="M775,1430 L812,1430 L790,1920 L752,1920 Z" fill="#5e3e34" stroke="${INK}" stroke-width="3"/>`;
  quiltFront += `<path d="M982,1430 L1020,1430 L1042,1920 L1004,1920 Z" fill="#5e3e34" stroke="${INK}" stroke-width="3"/>`;
  quiltFront += `<rect x="784" y="1685" width="224" height="24" fill="#4c312a" stroke="${INK}" stroke-width="2.8"/>`;
  quiltFront += `<path d="M744,1395 L1056,1395 L1048,1436 L752,1436 Z" fill="#7c5442" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>`;
  quiltFront += `<line x1="775" y1="1414" x2="1028" y2="1414" stroke="#503428" stroke-width="2.2" opacity="0.65"/>`;

  // Glowing glass-chimney oil lamp on stool (smooth Gaussian air halo — ZERO hard circles!)
  quiltFront += air({ x: 850, y: 1265, r: 215, col: E.torchBeam, a: 0.44 });
  quiltFront += `<path d="M798,1394 L902,1394 L890,1345 Q850,1328 810,1345 Z" fill="#b88438" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>`;
  quiltFront += `<path d="M812,1358 L888,1358 M816,1376 L884,1376" stroke="#62421e" stroke-width="2.4"/>`;
  for (let gx = 824; gx <= 876; gx += 13) quiltFront += `<circle cx="${gx}" cy="1367" r="3.2" fill="#e8ba58" stroke="#62421e" stroke-width="1.4"/>`;
  quiltFront += `<rect x="822" y="1316" width="56" height="22" rx="4" fill="#d49e44" stroke="${INK}" stroke-width="2.8"/>`;
  // Sculpted glass lamp chimney
  quiltFront += `<path d="M824,1316 C796,1278 806,1212 824,1148 L876,1148 C894,1212 904,1278 876,1316 Z" fill="#ffe69e" opacity="0.48" stroke="${INK}" stroke-width="2.8"/>`;
  quiltFront += `<path d="M832,1305 C814,1272 822,1215 834,1160" fill="none" stroke="#ffffff" stroke-width="4.5" stroke-linecap="round" opacity="0.68"/>`;
  // Bright teardrop oil flame
  quiltFront += `<path d="M850,1308 Q826,1276 850,1224 Q874,1276 850,1308 Z" fill="${E.lampGlow}"/>`;
  quiltFront += `<path d="M850,1300 Q836,1276 850,1244 Q864,1276 850,1300 Z" fill="#fff6cc"/>`;

  // Rich purple quilt draped up over bed with DIAGONAL GOLDEN WATTLE-BLOSSOM & LEAF STRIPES (Key I6!)
  const quiltD = "M-10,1640 Q190,1480 415,1405 Q585,1468 785,1635 Q915,1760 1020,1920 L-10,1920 Z";
  const qcid = uid("wqt");
  quiltFront += `<clipPath id="${qcid}"><path d="${quiltD}"/></clipPath>`;
  quiltFront += `<path d="${quiltD}" fill="${E.wattleQuilt}"/>`;
  quiltFront += `<g clip-path="url(#${qcid})">`;
  // Draped fold shadows across quilt
  quiltFront += `<path d="M395,1405 Q310,1640 240,1920 L155,1920 Q235,1625 360,1418 Z" fill="#32224c" opacity="0.58"/>`;
  quiltFront += `<path d="M455,1418 Q545,1655 620,1920 L710,1920 Q605,1630 488,1425 Z" fill="#32224c" opacity="0.52"/>`;
  // Diagonal golden stripe bands & laurel vines radiating from the clutched top fold
  const bands = [
    [220, 1465, -25, 1920],
    [355, 1418, 175, 1920],
    [455, 1418, 430, 1920],
    [555, 1465, 705, 1920],
    [685, 1550, 965, 1920],
  ];
  bands.forEach(([x0, y0, x1, y1], bi) => {
    const mx = (x0 + x1) * 0.5 + (bi - 2) * 16, my = (y0 + y1) * 0.5;
    quiltFront += `<path d="M${P(x0, y0)} Q${P(mx, my)} ${P(x1, y1)}" fill="none" stroke="${E.wattleGold}" stroke-width="18" opacity="0.86"/>`;
    quiltFront += `<path d="M${P(x0, y0)} Q${P(mx, my)} ${P(x1, y1)}" fill="none" stroke="#9e6c24" stroke-width="2.4" stroke-dasharray="10 12" opacity="0.72"/>`;
  });
  // Clusters of bright golden Australian wattle pompoms on green eucalyptus stems between the stripes!
  const wattleClusters = [
    [120, 1720, -24], [250, 1660, -14], [320, 1825, -10], [490, 1615, 8],
    [545, 1810, 14], [670, 1675, 22], [795, 1830, 28], [86, 1870, -22],
  ];
  wattleClusters.forEach(([wx, wy, ang], i) => {
    quiltFront += `<g transform="translate(${P(wx, wy)}) rotate(${q(ang)})">`;
    quiltFront += `<path d="M0,45 Q-6,4 6,-42" fill="none" stroke="#7c9c64" stroke-width="4.5" stroke-linecap="round"/>`;
    quiltFront += sickleLeaf(-8, 18, -128, 46, 8, 220 + i, "#7c9c64", "#4f6b44");
    quiltFront += sickleLeaf(6, 12, 132, 44, 8, 240 + i, "#7c9c64", "#4f6b44");
    // 7 golden wattle blossom puff balls
    [[2, -40, 10], [-12, -28, 9], [14, -24, 9], [-4, -14, 10], [16, -6, 8], [-14, -4, 8], [2, 6, 9]].forEach(([bx, by, br]) => {
      quiltFront += `<circle cx="${bx}" cy="${by}" r="${br}" fill="#f2c432" stroke="#8a5e18" stroke-width="1.4"/>`;
    });
    quiltFront += `</g>`;
  });
  quiltFront += `</g>`;
  quiltFront += ink(quiltD, 3.8, 291, 0.7, INK);

  // Gathered & knotted sheer white mosquito-net curtain draped upper-left (Key I6 signature!)
  const netTopD = "M-10,-10 L355,-10 Q245,215 114,368 L48,368 Q12,185 -10,-10 Z";
  const netBotD = "M46,422 L116,422 Q165,555 154,675 Q84,712 42,682 Q-8,708 -10,652 Q12,535 46,422 Z";
  quiltFront += `<path d="${netTopD}" fill="#f2ece4" opacity="0.54" stroke="#cfc6be" stroke-width="2.4"/>`;
  quiltFront += `<path d="${netBotD}" fill="#f2ece4" opacity="0.48" stroke="#cfc6be" stroke-width="2.4"/>`;
  // Crisp gathered fabric drapery lines
  [[65, 0, 62, 365], [145, 0, 78, 365], [228, 0, 96, 365], [308, 0, 110, 365],
    [58, 425, 22, 668], [78, 425, 62, 682], [96, 425, 104, 678], [110, 425, 138, 662]].forEach(([x0, y0, x1, y1]) => {
    quiltFront += `<path d="M${P(x0, y0)} Q${P(lerp(x0, x1, 0.5), lerp(y0, y1, 0.52))} ${P(x1, y1)}" fill="none" stroke="#ffffff" stroke-width="2.2" opacity="0.62"/>`;
  });
  // Sculpted tied fabric knot at (82, 395)
  quiltFront += `<path d="M36,374 Q82,352 128,376 Q142,398 124,424 Q82,442 40,420 Q24,398 36,374 Z" fill="#e6e0d8" stroke="${INK}" stroke-width="3"/>`;
  quiltFront += `<path d="M44,392 Q86,384 122,402 M48,412 Q84,418 118,408" fill="none" stroke="#6c6472" stroke-width="2.6" stroke-linecap="round"/>`;

  quiltFront += grain(29, 0.03);

  return {
    back,
    bedBack,
    quiltFront,
    front: bedBack + quiltFront,
    mesh: wireMesh(opts),
    jarSpot: [975, 1345],
    windowBox: [112, 228, 968, 945],
  };
}

// ============================================================================
// SET 3: Yard Wide — "The Trees Are Full" (Key I9)
// Recessed open timber Queenslander veranda + sleep-out bays + corrugated tank +
// encircling eucalyptus crowns + foreground white gum tree & chicken-wire fence!
// ============================================================================
export function setYardWide(t = 0) {
  let back = nightSky("dbSky3", 895, 175, 88, 37);

  // ---- MULTI-LAYERED ENCIRCLING DARK EUCALYPTUS CANOPY CROWNS & BACK TRUNKS ----
  // Slender pale back gum trunks peeking through the surrounding bush
  [[415, 695, 22], [775, 765, 20], [995, 780, 28]].forEach(([tx, ty, tw], i) => {
    back += `<path d="M${tx},${ty} L${tx + tw},${ty} L${tx + tw + 12},1140 L${tx - 8},1140 Z" fill="${E.gumBarkT}" stroke="${INK}" stroke-width="2.4" opacity="0.82"/>`;
  });
  // Back canopy ring (all crowns sized to hold gleaming eyeGlints!)
  back += canopyCrown(375, 130, 250, 145, 51, "#162d3d", "#224658");
  back += canopyCrown(970, 380, 210, 175, 53, "#152b3c", "#214254");
  back += canopyCrown(225, 595, 215, 155, 55, "#193546", "#274e62");
  back += canopyCrown(865, 590, 225, 155, 57, "#193546", "#274e62");
  back += canopyCrown(615, 795, 185, 105, 59, "#152b3c", "#204052");
  back += canopyCrown(955, 920, 145, 95, 61, "#142738", "#1e3a4c");
  back += canopyCrown(165, 815, 155, 95, 63, "#142738", "#1e3a4c");

  // ---- CLASSIC QUEENSLANDER BUSH HOUSE ON STUMPS (y = 825..1525) ----
  // Left exterior cream-taupe weatherboard gable end (x = 32..285)
  back += `<path d="M32,870 L285,1035 L285,1485 L32,1475 Z" fill="#8b7f82" stroke="${INK}" stroke-width="3.2"/>`;
  for (let wy = 965; wy < 1465; wy += 32) {
    back += `<line x1="34" y1="${wy}" x2="285" y2="${wy + 6}" stroke="#4e4450" stroke-width="2.2" opacity="0.68"/>`;
  }
  // Left lit 4-pane curtained window
  back += `<rect x="78" y="1068" width="96" height="178" fill="#f2bc4e" stroke="#48322a" stroke-width="7"/>`;
  back += `<path d="M78,1068 L108,1068 Q98,1152 78,1190 Z M174,1068 L144,1068 Q154,1152 174,1190 Z" fill="#d8823c" opacity="0.72"/>`;
  back += `<line x1="126" y1="1068" x2="126" y2="1246" stroke="#48322a" stroke-width="5"/>`;
  back += `<line x1="78" y1="1158" x2="174" y2="1158" stroke="#48322a" stroke-width="5"/>`;

  // ---- RECESSED OPEN TIMBER VERANDA PORCH INTERIOR (x = 285..1035, y = 1045..1475) ----
  // Warm amber back wall inside veranda
  back += `<rect x="285" y="1055" width="750" height="410" fill="#a87c54" stroke="${INK}" stroke-width="3"/>`;
  for (let wy = 1088; wy < 1450; wy += 32) {
    back += `<line x1="285" y1="${wy}" x2="1035" y2="${wy}" stroke="#6c4b36" stroke-width="2" opacity="0.58"/>`;
  }
  // Smooth Gaussian warm porch light spill (ZERO muddy circles!)
  back += air({ x: 620, y: 1185, r: 285, col: E.lampGlow, a: 0.42 });
  back += air({ x: 895, y: 1200, r: 175, col: E.lampGlow, a: 0.24 });
  // Diamond-grille veranda screen door (left bay of porch: x=355..472)
  back += `<rect x="355" y="1102" width="118" height="338" fill="#d48c3e" stroke="#4c3024" stroke-width="8"/>`;
  for (let gy = 1095; gy < 1445; gy += 24) {
    back += `<path d="M355,${gy} L473,${gy + 115} M473,${gy} L355,${gy + 115}" stroke="#543222" stroke-width="2" opacity="0.72"/>`;
  }
  back += `<line x1="355" y1="1272" x2="473" y2="1272" stroke="#4c3024" stroke-width="6"/>`;
  // Overhead hanging enamel porch ceiling lamp
  back += `<line x1="622" y1="1058" x2="622" y2="1095" stroke="${INK}" stroke-width="4"/>`;
  back += `<path d="M588,1108 Q622,1084 656,1108 Z" fill="#4e4c5c" stroke="${INK}" stroke-width="2.8"/>`;
  back += `<ellipse cx="622" cy="1112" rx="14" ry="9" fill="#fff4bd"/>`;
  // Veranda wooden deck floor & stumps
  back += `<path d="M275,1445 L1052,1430 L1052,1468 L275,1486 Z" fill="#6b504a" stroke="${INK}" stroke-width="3"/>`;
  [305, 455, 615, 775, 925, 1020].forEach((sx) => {
    back += `<rect x="${sx}" y="1465" width="24" height="72" fill="#3a2c2e" stroke="${INK}" stroke-width="2.6"/>`;
  });

  // Sloping rusty corrugated tin gable roof (over house & veranda) + chimney
  back += `<rect x="772" y="846" width="24" height="92" fill="#5e5c68" stroke="${INK}" stroke-width="2.8"/>`;
  back += `<ellipse cx="784" cy="846" rx="15" ry="6" fill="#3c3a46" stroke="${INK}" stroke-width="2.2"/>`;
  const roof3D = "M46,826 L802,912 L1068,1068 L235,1035 Z";
  const r3cid = uid("rf3");
  back += `<clipPath id="${r3cid}"><path d="${roof3D}"/></clipPath>`;
  back += `<path d="${roof3D}" fill="${E.tinRoof}"/>`;
  back += `<g clip-path="url(#${r3cid})">`;
  for (let i = 0; i < 38; i++) {
    const rx = 46 + i * 24;
    back += `<line x1="${rx}" y1="815" x2="${rx + 185}" y2="1075" stroke="#9896a6" stroke-width="5.5" opacity="0.62"/>`;
    back += `<line x1="${rx + 8}" y1="815" x2="${rx + 193}" y2="1075" stroke="#484656" stroke-width="4.5" opacity="0.78"/>`;
    if (hash(i * 17 + 9) > 0.45) {
      back += `<line x1="${rx + 4}" y1="${q(840 + hash(i * 7) * 80)}" x2="${rx + 115}" y2="${q(985 + hash(i * 11) * 70)}" stroke="${E.tinRust}" stroke-width="14" stroke-linecap="round" opacity="0.68"/>`;
    }
  }
  back += `</g>`;
  back += `<path d="${roof3D}" fill="none" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>`;
  // Fascia board & metal gutter + downpipe feeding rainwater tank
  back += `<path d="M235,1032 L1068,1065 L1068,1084 L235,1054 Z" fill="#5e5466" stroke="${INK}" stroke-width="2.8"/>`;
  back += `<path d="M236,1052 L236,1245 Q236,1268 205,1274 L178,1282 L178,1310" fill="none" stroke="#98a0b0" stroke-width="16" stroke-linejoin="round"/>`;
  back += `<path d="M236,1052 L236,1245 Q236,1268 205,1274 L178,1282 L178,1310" fill="none" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>`;

  // Detailed curved ribbed corrugated galvanized rainwater tank on timber stand (left)
  back += `<rect x="42" y="1480" width="24" height="68" fill="#4e3d36" stroke="${INK}" stroke-width="2.6"/>`;
  back += `<rect x="242" y="1480" width="24" height="68" fill="#4e3d36" stroke="${INK}" stroke-width="2.6"/>`;
  back += `<rect x="28" y="1464" width="256" height="22" fill="#6a544a" stroke="${INK}" stroke-width="2.8"/>`;
  const tankD = "M38,1312 Q154,1276 268,1312 L268,1462 Q154,1486 38,1462 Z";
  const tkcid = uid("tnk");
  back += `<clipPath id="${tkcid}"><path d="${tankD}"/></clipPath>`;
  back += `<path d="${tankD}" fill="#747e90"/>`;
  back += `<g clip-path="url(#${tkcid})">`;
  back += `<rect x="36" y="1275" width="76" height="215" fill="#4c5468" opacity="0.55"/>`;
  back += `<rect x="172" y="1275" width="46" height="215" fill="#a2acc0" opacity="0.38"/>`;
  for (let ty = 1322; ty <= 1456; ty += 16) {
    back += `<path d="M34,${ty} Q154,${ty + 18} 272,${ty}" fill="none" stroke="#3c4456" stroke-width="3.6" opacity="0.82"/>`;
    back += `<path d="M34,${ty - 3} Q154,${ty + 15} 272,${ty - 3}" fill="none" stroke="#b6c0d4" stroke-width="2.0" opacity="0.45"/>`;
  }
  back += `</g>`;
  back += `<path d="${tankD}" fill="none" stroke="${INK}" stroke-width="3.4"/>`;
  back += `<path d="M38,1312 Q154,1276 268,1312 Q154,1334 38,1312 Z" fill="#8892a4" stroke="${INK}" stroke-width="3"/>`;

  // ---- FOREGROUND PORCH POSTS, BRACKETS, FLY-SCREEN OVERLAY & TINSEL (sits IN FRONT of Grandpa/Girl!) ----
  let porchFront = "";
  // Fine sleep-out fly-screen mesh over right two veranda bays (x=768..1034, y=1080..1280)
  porchFront += `<g stroke="#1c2434" stroke-width="1.35" opacity="0.52">`;
  for (let gx = 772; gx <= 1030; gx += 12) porchFront += `<line x1="${gx}" y1="1082" x2="${gx}" y2="1282"/>`;
  for (let gy = 1084; gy <= 1280; gy += 12) porchFront += `<line x1="770" y1="${gy}" x2="1032" y2="${gy}"/>`;
  porchFront += `</g>`;
  // Sleep-out lower wall cladding under the right fly-screen bays (so Girl is framed waist-up behind the screen!)
  porchFront += `<rect x="768" y="1276" width="268" height="162" fill="#6d5652" stroke="${INK}" stroke-width="3"/>`;
  for (let wy = 1304; wy < 1435; wy += 28) {
    porchFront += `<line x1="768" y1="${wy}" x2="1036" y2="${wy}" stroke="#443436" stroke-width="2.2" opacity="0.65"/>`;
  }
  // Open timber veranda posts + curved Queenslander timber brackets
  [298, 512, 756, 902, 1024].forEach((px) => {
    porchFront += `<rect x="${px}" y="1062" width="20" height="390" fill="#5e423a" stroke="${INK}" stroke-width="2.8"/>`;
    if (px < 1000) {
      porchFront += `<path d="M${px + 20},1066 L${px + 54},1066 Q${px + 24},1080 ${px + 20},1112 Z" fill="#5e423a" stroke="${INK}" stroke-width="2.4"/>`;
    }
    if (px > 310) {
      porchFront += `<path d="M${px},1066 L${px - 34},1066 Q${px - 4},1080 ${px},1112 Z" fill="#5e423a" stroke="${INK}" stroke-width="2.4"/>`;
    }
  });
  // Veranda rail & fluffy silver Christmas tinsel garlands
  porchFront += `<rect x="298" y="1274" width="214" height="14" fill="#6b4e44" stroke="${INK}" stroke-width="2.4"/>`;
  porchFront += `<rect x="756" y="1272" width="276" height="14" fill="#6b4e44" stroke="${INK}" stroke-width="2.4"/>`;
  porchFront += tinselGarland(270, 1284, 518, 1284, 24, 121, 0.78);
  porchFront += tinselGarland(765, 1282, 1038, 1282, 24, 127, 0.78);

  // ---- FOREGROUND CONNECTED WHITE GHOST GUM TREE + RIGHT BRANCH + BUSH GRASS + CHICKEN-WIRE FENCE ----
  let front = "";
  // Tall connected foreground white ghost gum trunk on LEFT curving gracefully into upper & mid limbs!
  const tree3D = smoothPath([
    [-20, 1480], [28, 1480], [54, 960], [108, 595], [168, 415],
    [275, 295], [445, 224], [615, 212], [755, 252], [820, 295],
    [762, 220], [608, 174], [428, 178], [268, 228], [165, 315],
    [262, 142], [352, -20], [275, -20], [176, 145], [75, 335], [18, 635], [-20, 955],
  ], true, 0.42);
  const tree3Shade = smoothPath([
    [16, 1480], [42, 1480], [64, 960], [116, 595], [174, 415], [278, 300],
    [445, 230], [615, 216], [765, 255], [720, 216], [565, 200], [385, 222], [195, 335], [88, 585], [32, 955],
  ], true, 0.4);
  const tree3Peels = [
    [[4, 1085], [44, 1105], [40, 1280], [2, 1255]],
    [[24, 675], [72, 695], [64, 885], [18, 862]],
    [[82, 395], [136, 418], [112, 565], [64, 542]],
    [[245, 255], [365, 212], [372, 238], [254, 282]],
    [[495, 188], [615, 186], [618, 210], [498, 212]],
    [[188, 138], [258, 48], [282, 68], [212, 162]],
  ];
  front += paintedGumShape(tree3D, tree3Peels, tree3Shade, 131, 3.4);

  // Mid-left curved white branch for Bear #2
  const branchL = smoothPath([[65, 695], [215, 622], [358, 646], [352, 622], [212, 592], [58, 650]], true, 0.45);
  front += paintedGumShape(branchL, [[[145, 622], [248, 608], [252, 628], [148, 642]]], null, 135, 2.8);

  // Mid-right curved white branch entering from right edge for Bear #3
  const branchR = smoothPath([[1090, 565], [965, 515], [835, 552], [750, 610], [778, 618], [865, 572], [972, 545], [1090, 605]], true, 0.45);
  front += paintedGumShape(branchR, [[[878, 545], [985, 524], [988, 548], [882, 568]]], null, 139, 2.8);

  // Drooping eucalyptus leaf sprays along all 3 white gum branches
  front += gumSpray(155, 85, 6, 1.0, 141, { spread: 165 });
  front += gumSpray(625, 195, 6, 0.96, 143, { spread: 190 });
  front += gumSpray(780, 295, 5, 0.92, 145, { spread: 130 });
  front += gumSpray(330, 645, 5, 0.78, 147, { spread: 120 });
  front += gumSpray(770, 610, 5, 0.82, 149, { spread: 130 });

  // Dry golden bush grass yard foreground (y=1495..1920, clipped so ground patches NEVER bleed over house/tank!)
  const ycid = uid("yrd");
  front += `<clipPath id="${ycid}"><rect x="0" y="1495" width="1080" height="425"/></clipPath>`;
  front += `<rect x="0" y="1495" width="1080" height="425" fill="#3a302c"/>`;
  front += `<g clip-path="url(#${ycid})">` + patches([0, 1495, 1080, 1920], ["#564436", "#2a2328", "#68523a"], 151, 5, 0.55) + `</g>`;
  front += blades(0, 1080, 1615, 92, 135, 155, ["#b6924a", "#8a6d38", "#d2ad5e"], 0.12);
  front += blades(0, 1080, 1775, 120, 130, 159, ["#c49a4c", "#98753a", "#785a32"], -0.1);
  // Rustic timber fence posts & hexagonal chicken-wire mesh foreground
  front += `<g stroke="#505868" stroke-width="2.1" fill="none" opacity="0.72">`;
  for (let row = 0; row < 5; row++) {
    const ry = 1685 + row * 34;
    let d = "";
    for (let x = 0; x <= 1080; x += 40) {
      const off = (row % 2) * 20;
      d += `M${x + off},${ry} L${x + off + 20},${ry + 12} L${x + off + 40},${ry} M${x + off + 20},${ry + 12} L${x + off + 20},${ry + 34} `;
    }
    front += `<path d="${d}"/>`;
  }
  front += `</g>`;
  front += `<line x1="0" y1="1682" x2="1080" y2="1672" stroke="#8a92a4" stroke-width="3.2" opacity="0.78"/>`;
  front += `<line x1="0" y1="1845" x2="1080" y2="1835" stroke="#8a92a4" stroke-width="3.0" opacity="0.68"/>`;
  [[258, 1615, 48, 305], [748, 1665, 46, 255]].forEach(([fx, fy, fw, fh]) => {
    front += `<rect x="${fx}" y="${fy}" width="${fw}" height="${fh}" rx="5" fill="#5e443e" stroke="${INK}" stroke-width="3.4"/>`;
    front += `<line x1="${fx + 14}" y1="${fy + 16}" x2="${fx + 14}" y2="${fy + fh}" stroke="#3e2a28" stroke-width="2.4" opacity="0.6"/>`;
  });
  front += blades(0, 1080, 1920, 155, 125, 163, ["#d4a652", "#9e783c", "#6c5032"], 0.14);
  front += bottlebrush(75, 1740, 1.05, 167);
  front += grain(41, 0.032);

  return {
    back,
    porchFront,
    front: porchFront + front,
    frontOnly: front,
    chairSpot: [600, 1458],
    girlWindow: [845, 1268],
    branches: {
      branch1: [535, 196],
      branch2: [242, 622],
      branch3: [920, 545],
    },
    eyeGlints: [
      [385, 125],
      [480, 100],
      [965, 365],
      [188, 505],
      [895, 495],
      [645, 795],
      [940, 945],
      [195, 818],
    ],
  };
}

// ============================================================================
// SET 4: Veranda Climax Boards (Key I10)
// Matches drop_bear_i10_last_of_the_jar: weathered cream house wall left,
// open veranda railing & moonlit white ghost gum right, diagonal timber boards
// in `back` so characters & props sit cleanly ON TOP of the floorboards!
// ============================================================================
export function setVerandaClimax(t = 0) {
  let back = nightSky("dbSky4", 760, 295, 145, 53);

  // Distant dark bush hills behind veranda rail
  back += canopyCrown(320, 745, 195, 130, 71, "#182144", "#22305c");
  back += canopyCrown(865, 815, 220, 145, 73, "#1a2448", "#263564");

  // ---- CONNECTED CURVED WHITE PEELING-BARK GHOST GUM TREE ON RIGHT (framing the full moon!) ----
  const tree4D = smoothPath([
    [1080, 1040], [975, 1040], [952, 740], [912, 470], [855, 265],
    [685, 172], [510, 120], [450, 92], [540, 88], [720, 138], [862, 196],
    [820, 62], [790, -20], [848, -20], [902, 155], [965, 265],
    [1045, 165], [1095, 125], [1095, 192], [992, 338], [1018, 560], [1065, 825],
  ], true, 0.42);
  const tree4Shade = smoothPath([
    [1080, 1040], [1028, 1040], [998, 725], [968, 455], [925, 268],
    [985, 335], [1024, 565], [1068, 825],
  ], true, 0.4);
  const tree4Peels = [
    [[968, 765], [1016, 785], [1022, 920], [975, 902]],
    [[922, 515], [972, 535], [982, 668], [932, 648]],
    [[855, 275], [908, 295], [915, 412], [865, 392]],
    [[648, 132], [748, 162], [742, 185], [642, 156]],
  ];
  back += paintedGumShape(tree4D, tree4Peels, tree4Shade, 173, 3.2);
  back += gumSpray(565, 128, 5, 0.96, 179, { spread: 145, baseAng: 16 });
  back += gumSpray(980, 295, 5, 0.92, 183, { spread: 120, baseAng: -14 });

  // ---- WOODEN VERANDA BALUSTRADE RAILING ON RIGHT & SILVER TINSEL ----
  back += `<rect x="235" y="758" width="845" height="24" fill="#684c46" stroke="${INK}" stroke-width="3"/>`;
  for (let bx = 275; bx < 1080; bx += 58) {
    back += `<rect x="${bx}" y="782" width="18" height="340" fill="#523a3a" stroke="${INK}" stroke-width="2.8"/>`;
  }
  back += `<path d="M235,1088 L1080,1152 L1080,1180 L235,1116 Z" fill="#584040" stroke="${INK}" stroke-width="3"/>`;
  back += tinselGarland(660, 822, 872, 774, 34, 191, 0.86);
  back += tinselGarland(872, 774, 1080, 855, 36, 193, 0.86);

  // ---- WEATHERED CREAM CLAPBOARD HOUSE WALL ON LEFT + WINDOW ----
  const wall4D = "M0,0 L238,105 L238,1125 L0,1185 Z";
  const w4cid = uid("w4");
  back += `<clipPath id="${w4cid}"><path d="${wall4D}"/></clipPath>`;
  back += `<path d="${wall4D}" fill="#8e827d"/>`;
  back += `<g clip-path="url(#${w4cid})">`;
  for (let wy = 40; wy < 1140; wy += 44) {
    back += `<line x1="0" y1="${wy}" x2="238" y2="${wy + 28}" stroke="#4e4348" stroke-width="2.8" opacity="0.72"/>`;
  }
  back += `</g>`;
  back += `<path d="${wall4D}" fill="none" stroke="${INK}" stroke-width="3.4"/>`;
  // Left recessed timber window catching cool/warm reflection
  back += `<polygon points="0,218 82,250 82,665 0,660" fill="#463e4c" stroke="#584038" stroke-width="12"/>`;
  back += `<polygon points="0,218 82,250 82,665 0,660" fill="#f0b652" opacity="0.22"/>`;
  back += `<line x1="0" y1="452" x2="82" y2="465" stroke="#584038" stroke-width="10"/>`;

  // ---- SLOPING CORRUGATED TIN VERANDA CEILING UNDERSIDE & TIMBER RAFTERS AT TOP ----
  const ceil4D = "M0,0 L1015,0 L235,168 L0,88 Z";
  const c4cid = uid("c4");
  back += `<clipPath id="${c4cid}"><path d="${ceil4D}"/></clipPath>`;
  back += `<path d="${ceil4D}" fill="#484558"/>`;
  back += `<g clip-path="url(#${c4cid})">`;
  for (let i = 0; i < 24; i++) {
    back += `<line x1="${i * 42}" y1="0" x2="${i * 42 + 62}" y2="175" stroke="#6d6b80" stroke-width="8" opacity="0.55"/>`;
  }
  back += `<path d="M365,0 L415,0 L488,118 L442,126 Z" fill="#5e4038" stroke="${INK}" stroke-width="3"/>`;
  back += `</g>`;
  back += `<path d="M218,140 L1020,-20 L1055,-10 L232,174 Z" fill="#5e4038" stroke="${INK}" stroke-width="3.2"/>`;

  // ---- RICH DIAGONAL RECEDING TIMBER VERANDA FLOORBOARDS (in `back` so cast/bear sit ON TOP!) ----
  const deckD = "M0,1085 L235,1095 L1080,1165 L1080,1920 L0,1920 Z";
  const dkcid = uid("dk4");
  back += `<clipPath id="${dkcid}"><path d="${deckD}"/></clipPath>`;
  back += `<path d="${deckD}" fill="#5c484a"/>`;
  back += `<g clip-path="url(#${dkcid})">`;
  back += patches([0, 1085, 1080, 1920], ["#48363c", "#6c5452", "#523e44"], 201, 6, 0.45);
  // Perspective timber plank seams receding toward upper-right + nail pairs
  for (let i = -3; i <= 14; i++) {
    const xTop = i * 95;
    const xBot = i * 172 - 580;
    const yTop = 1088 + (xTop / 1080) * 76;
    back += `<line x1="${q(xTop)}" y1="${q(yTop)}" x2="${q(xBot)}" y2="1920" stroke="#2a1d24" stroke-width="3.4" opacity="0.78"/>`;
    back += `<line x1="${q(xTop + 4)}" y1="${q(yTop)}" x2="${q(xBot + 5)}" y2="1920" stroke="#7c6662" stroke-width="1.6" opacity="0.28"/>`;
    // Plank cross-joints & twin nail heads
    const jt = 0.42 + hash(i * 17 + 3) * 0.34;
    const jx = lerp(xTop, xBot, jt), jy = lerp(yTop, 1920, jt);
    back += `<circle cx="${q(jx + 16)}" cy="${q(jy)}" r="2.8" fill="#241820" opacity="0.65"/>`;
    back += `<circle cx="${q(jx + 34)}" cy="${q(jy + 3)}" r="2.8" fill="#241820" opacity="0.65"/>`;
  }
  // Smooth Gaussian warm floor spill from fallen torch area (ZERO muddy rings!)
  back += floorPool({ x: 545, y: 1685, rx: 420, ry: 175, col: E.torchBeam, a: 0.34 });
  back += `</g>`;
  back += `<path d="M0,1085 L235,1095 L1080,1165" fill="none" stroke="${INK}" stroke-width="3.4"/>`;

  // Foreground hanging silver Christmas tinsel in upper-left eave + subtle grain
  let front = "";
  front += tinselGarland(0, 156, 282, 184, 58, 197, 1.05);
  front += tinselGarland(282, 184, 530, 118, 72, 199, 1.02);
  front += tinselGarland(272, 168, 305, 345, -18, 203, 0.92);
  front += grain(59, 0.032);

  return {
    back,
    front,
    grandpaSpot: [515, 1465],
    jarSpot: [810, 1595],
  };
}
