// The Yule Cat (Jólakötturinn, Icelandic folklore): HIGH-CRAFT A+B FROST-STALKER CREATURE RIG (Lechuza painterly standard).
// Matches approved yule-cat-sheet.jpg + key-I1-opening / key-I2-recoil / key-I3-climax:
// gaunt horse-sized jet-black Icelandic feline roof-stalker, sculpted ice-bone frost mask, deep sunken eye sockets,
// blazing molten-amber slit-pupil eyes, ragged frost-tipped dorsal spikes & feathered chest ruff, diagonal frost-chevron
// ribcage markings, organic tapered glacier-crack fissure webs, muscular arched 5-clawed scythe paws, and curling polar mist.
// 100% deterministic (hash() only, zero Math.random(), zero Date.now()).
import { E, INK, n, lerp, clamp, hash, mix, smoothPath, ink, uid } from "./legend-yule-look.mjs";
import { logArm, logHand, logHead, logLeg } from "./limbs.mjs";

const f1 = (v) => Math.round(v * 10) / 10;
const P = (x, y) => `${f1(x)},${f1(y)}`;

const C = {
  pelt: E.catPelt,
  peltDeep: "#0b0d14",
  peltMid: E.catPeltMid,
  peltHi: E.catPeltHi,
  peltRim: "#5b6c8c",
  iceRim: E.catIceRim || "#a4d4ff",
  iceRimHi: E.catIceRimHi || "#e4f4ff",
  darkRim: "#6ea8e8",
  ruff: E.catRuff,
  ruffS: E.catRuffS,
  ruffMid: "#9cb4ca",
  ruffHi: "#e8f3fc",
  mask: E.catFrostMask,
  maskS: E.catFrostMaskS,
  maskDeep: "#7c9ab8",
  maskHi: "#eef6fd",
  glacier: E.catGlacier,
  glacierHi: E.catGlacierHi,
  glacierGlow: "#72ace0",
  rib: "#aac8e4",
  ribHi: "#eaf6ff",
  ribShade: "#070910",
  socket: E.catEyeSocket,
  eyeOuter: E.catEyeOuter,
  eyeMid: "#ffa41c",
  eyeCore: E.catEyeCore,
  eyeHot: "#fff8c4",
  eyeGlowOuter: "#ff8210",
  eyeGlowMid: "#ffd248",
  slit: E.catSlit,
  nose: E.catNose,
  noseHi: "#564b5e",
  earIn: "#44303e",
  earInDeep: "#221622",
  mouth: E.catMouth,
  throat: "#12070c",
  tongue: E.catTongue,
  tongueS: "#582028",
  fang: E.catFang,
  fangS: "#beb6b8",
  claw: E.catClaw,
  clawDeep: "#12151e",
  clawEdge: E.catClawEdge,
  clawEdgeHi: "#eef7ff",
  mist: E.catMist,
  mistHi: "#edf6fd",
  mistEdge: "#68809a",
  ink: INK,
};

// Exported live screen-space contact anchors updated on every rig draw call
export const lastYule = {
  leftPaw: [0, 0],
  rightPaw: [0, 0],
  head: [0, 0],
  nose: [0, 0],
  mouth: [0, 0],
  eyes: [0, 0],
  claws: [],
};

function toScreen(lx, ly, ox, oy, sc, fx = 1, rotDeg = 0) {
  const sx = lx * fx * sc;
  const sy = ly * sc;
  if (!rotDeg) return [ox + sx, oy + sy];
  const r = (rotDeg * Math.PI) / 180;
  const cr = Math.cos(r), sr = Math.sin(r);
  return [ox + sx * cr - sy * sr, oy + sx * sr + sy * cr];
}

// ---- Organic Lechuza painterly helpers ----

function furInk(d, w = 3.2, seed = 1, col = C.ink) {
  return ink(d, w, seed, 0.62, col);
}

// Soft feathered molten-amber screen eye glow aura (radialGradient — zero hard oval rings!)
function eyeScreenGlow(cx, cy, rxOuter, ryOuter, rxMid, ryMid, { opOuter = 0.24, opMid = 0.28 } = {}) {
  const gid1 = uid("yeg1");
  const gid2 = uid("yeg2");
  return `<defs>` +
    `<radialGradient id="${gid1}" cx="50%" cy="50%" r="50%">` +
    `<stop offset="0%" stop-color="${C.eyeGlowOuter}" stop-opacity="1"/>` +
    `<stop offset="55%" stop-color="${C.eyeGlowOuter}" stop-opacity="0.58"/>` +
    `<stop offset="100%" stop-color="${C.eyeGlowOuter}" stop-opacity="0"/>` +
    `</radialGradient>` +
    `<radialGradient id="${gid2}" cx="50%" cy="50%" r="50%">` +
    `<stop offset="0%" stop-color="${C.eyeGlowMid}" stop-opacity="1"/>` +
    `<stop offset="58%" stop-color="${C.eyeGlowMid}" stop-opacity="0.52"/>` +
    `<stop offset="100%" stop-color="${C.eyeGlowMid}" stop-opacity="0"/>` +
    `</radialGradient>` +
    `</defs>` +
    `<g style="mix-blend-mode:screen">` +
    `<ellipse cx="${f1(cx)}" cy="${f1(cy)}" rx="${f1(rxOuter)}" ry="${f1(ryOuter)}" fill="url(#${gid1})" opacity="${f1(opOuter)}"/>` +
    `<ellipse cx="${f1(cx)}" cy="${f1(cy)}" rx="${f1(rxMid)}" ry="${f1(ryMid)}" fill="url(#${gid2})" opacity="${f1(opMid)}"/>` +
    `</g>`;
}

// Crisp directional polar ice-blue rim-light stroke (always drawn clipped or cleanly inset along windward/upper edges)
function iceRimStroke(d, rim = 0.85, { w = 7.6, hiW = 2.6, op = 0.86, hiOp = 0.94, col = C.iceRim, hiCol = C.iceRimHi } = {}) {
  const r = clamp(rim, 0, 1.2);
  if (r <= 0.01) return "";
  const wMul = 0.72 + 0.28 * r;
  return `<path d="${d}" fill="none" stroke="${col}" stroke-width="${f1(w * wMul)}" stroke-linecap="round" stroke-linejoin="round" opacity="${f1(clamp(op * r, 0, 1))}"/>` +
    `<path d="${d}" fill="none" stroke="${hiCol}" stroke-width="${f1(hiW * wMul)}" stroke-linecap="round" stroke-linejoin="round" opacity="${f1(clamp(hiOp * r, 0, 1))}"/>`;
}

// Organic flame-curved fur locks along a clockwise polygon (zero mechanical sawteeth)
function shaggyPath(pts, { amp = 9, step = 24, seed = 1, closed = true, sweepX = 0, sweepY = 0, skipFn = null } = {}) {
  const N = pts.length;
  if (N < 2) return "";
  const last = closed ? N : N - 1;
  let d = `M${P(pts[0][0], pts[0][1])}`;
  for (let i = 0; i < last; i++) {
    const a = pts[i], b = pts[(i + 1) % N];
    const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1;
    const nx = dy / len, ny = -dx / len;
    const tx = dx / len, ty = dy / len;
    const segs = Math.max(1, Math.round(len / step));
    for (let j = 0; j < segs; j++) {
      const u0 = j / segs, u1 = (j + 1) / segs;
      const p0x = lerp(a[0], b[0], u0), p0y = lerp(a[1], b[1], u0);
      const p1x = lerp(a[0], b[0], u1), p1y = lerp(a[1], b[1], u1);
      const mx = (p0x + p1x) * 0.5, my = (p0y + p1y) * 0.5;
      if (skipFn && skipFn(mx, my, i, j)) {
        d += ` L${P(p1x, p1y)}`;
        continue;
      }
      const h1 = hash(seed * 97 + i * 31 + j * 13);
      const h2 = hash(seed * 53 + i * 43 + j * 17);
      if (h1 < 0.24) {
        const swell = amp * (0.2 + 0.25 * h2);
        d += ` Q${P(mx + nx * swell, my + ny * swell)} ${P(p1x, p1y)}`;
      } else {
        const spike = amp * (0.58 + 0.72 * h1);
        const shift = (h2 - 0.35) * step * 0.24;
        const tipX = mx + nx * spike + tx * shift + sweepX * spike * 0.68;
        const tipY = my + ny * spike + ty * shift + sweepY * spike * 0.68;
        const c1x = lerp(p0x, tipX, 0.55) + nx * spike * 0.22;
        const c1y = lerp(p0y, tipY, 0.55) + ny * spike * 0.22;
        const c2x = lerp(tipX, p1x, 0.45) - tx * step * 0.14;
        const c2y = lerp(tipY, p1y, 0.45) - ty * step * 0.14;
        d += ` Q${P(c1x, c1y)} ${P(tipX, tipY)} Q${P(c2x, c2y)} ${P(p1x, p1y)}`;
      }
    }
  }
  return closed ? d + " Z" : d;
}

// Organic tapered fractured-ice glacier veins (filled jagged tapers, NOT uniform Tron lines!)
function drawGlacierVeins(branches, { w = 3.2, opacity = 0.92, glow = true, seed = 7 } = {}) {
  let s = "";
  let glowD = "";
  for (let i = 0; i < branches.length; i++) {
    const br = branches[i];
    const raw = br.pts || br;
    const isSub = !!br.sub;
    if (raw.length < 2) continue;
    // Subdivide each segment with tiny deterministic crystalline jitter so cracks feel genuinely fractured
    const pts = [raw[0]];
    for (let j = 0; j < raw.length - 1; j++) {
      const a = raw[j], b = raw[j + 1];
      const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
      const nx = -dy / L, ny = dx / L;
      const subs = L > 45 ? 2 : 1;
      for (let k = 1; k <= subs; k++) {
        const u = k / (subs + 1);
        const jit = (hash(seed * 41 + i * 29 + j * 13 + k * 7) - 0.5) * Math.min(10, L * 0.16);
        pts.push([lerp(a[0], b[0], u) + nx * jit, lerp(a[1], b[1], u) + ny * jit]);
      }
      pts.push(b);
    }

    // Build tapered razor-sharp ribbon polygon
    const baseW = (isSub ? w * 0.48 : w * 0.92);
    const left = [], right = [];
    let midLine = `M${P(pts[0][0], pts[0][1])}`;
    for (let j = 0; j < pts.length; j++) {
      const u = j / (pts.length - 1);
      // Taper at both ends, thickest near u = 0.25..0.55
      const taper = isSub ? (1 - u * 0.85) : Math.sin(Math.pow(u, 0.72) * Math.PI) * 0.85 + 0.18;
      const hw = Math.max(0.35, baseW * taper);
      const pr = pts[Math.max(0, j - 1)];
      const nxPt = pts[Math.min(pts.length - 1, j + 1)];
      const dx = nxPt[0] - pr[0], dy = nxPt[1] - pr[1], l = Math.hypot(dx, dy) || 1;
      const nx = -dy / l, ny = dx / l;
      left.push([pts[j][0] + nx * hw, pts[j][1] + ny * hw]);
      right.unshift([pts[j][0] - nx * hw, pts[j][1] - ny * hw]);
      if (j > 0) midLine += ` L${P(pts[j][0], pts[j][1])}`;
    }
    const poly = left.concat(right);
    let polyD = `M${P(poly[0][0], poly[0][1])}`;
    for (let j = 1; j < poly.length; j++) polyD += ` L${P(poly[j][0], poly[j][1])}`;
    polyD += " Z";

    if (glow && !isSub) glowD += midLine + " ";
    s += `<path d="${polyD}" fill="${C.glacier}" opacity="${f1(opacity * (isSub ? 0.82 : 0.95))}"/>`;
    s += `<path d="${midLine}" fill="none" stroke="${C.glacierHi}" stroke-width="${f1(isSub ? Math.max(0.7, w * 0.22) : Math.max(1.0, w * 0.36))}" stroke-linecap="round" stroke-linejoin="round" opacity="${f1(opacity)}"/>`;
  }
  if (glow && glowD) {
    s = `<path d="${glowD}" fill="none" stroke="${C.glacierGlow}" stroke-width="${f1(w * 2.1)}" stroke-linecap="round" stroke-linejoin="round" opacity="${f1(opacity * 0.26)}"/>` + s;
  }
  return s;
}

// Organic frost-tipped jet-black dorsal fur spikes along a spine curve (matching yule-cat-sheet.jpg!)
// Spikes are dark pelt rooted into the spine, frosted polar ice-blue/white along their upper swept wind-edges!
function drawDorsalSpikes(spinePts, { height = 38, count = 13, sweep = -0.68, seed = 1, side = -1, rim = 0.85 } = {}) {
  if (spinePts.length < 2) return "";
  const segLens = [];
  let total = 0;
  for (let i = 0; i < spinePts.length - 1; i++) {
    const l = Math.hypot(spinePts[i + 1][0] - spinePts[i][0], spinePts[i + 1][1] - spinePts[i][1]);
    segLens.push(l);
    total += l;
  }
  const sampleAt = (u) => {
    const target = clamp(u, 0, 1) * total;
    let acc = 0;
    for (let i = 0; i < segLens.length; i++) {
      if (acc + segLens[i] >= target || i === segLens.length - 1) {
        const f = segLens[i] > 0 ? (target - acc) / segLens[i] : 0;
        const a = spinePts[i], b = spinePts[i + 1];
        const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
        return {
          x: lerp(a[0], b[0], f),
          y: lerp(a[1], b[1], f),
          tx: dx / L,
          ty: dy / L,
          nx: (dy / L) * side,
          ny: (-dx / L) * side,
        };
      }
      acc += segLens[i];
    }
    return { x: spinePts[0][0], y: spinePts[0][1], tx: 1, ty: 0, nx: 0, ny: -1 };
  };

  let s = "";
  for (let i = 0; i < count; i++) {
    const u0 = i / count;
    const u1 = Math.min(1, (i + 1.32) / count);
    const um = (u0 + u1) * 0.5;
    const p0 = sampleAt(u0);
    const pm = sampleAt(um);
    const p1 = sampleAt(u1);
    const env = Math.sin(Math.pow(um, 0.72) * Math.PI);
    const hVar = 0.65 + 0.64 * hash(seed * 37 + i * 19);
    const spH = height * (0.28 + 0.86 * env) * hVar;
    const swp = sweep * (0.78 + 0.44 * hash(seed * 61 + i * 13));
    const tipX = pm.x + pm.nx * spH + pm.tx * spH * swp;
    const tipY = pm.y + pm.ny * spH + pm.ty * spH * swp;
    // Curved sweeping flame lock
    const c1x = lerp(p0.x, tipX, 0.48) + pm.nx * spH * 0.24;
    const c1y = lerp(p0.y, tipY, 0.48) + pm.ny * spH * 0.24;
    const c2x = lerp(tipX, p1.x, 0.56) - pm.nx * spH * 0.08;
    const c2y = lerp(tipY, p1.y, 0.56) - pm.ny * spH * 0.08;
    const b0x = p0.x - p0.nx * 14, b0y = p0.y - p0.ny * 14;
    const b1x = p1.x - p1.nx * 14, b1y = p1.y - p1.ny * 14;
    // Main jet-black fur lock rooted deeply into pelt
    const fullD = `M${P(b0x, b0y)} Q${P(c1x, c1y)} ${P(tipX, tipY)} Q${P(c2x, c2y)} ${P(b1x, b1y)} Z`;
    // Frost-silver rim clinging cleanly to the outer windward edge & tip of the dark fur spike!
    const fmX = lerp(pm.x, tipX, 0.28);
    const fmY = lerp(pm.y, tipY, 0.28);
    const frostD = `M${P(p0.x + p0.nx * 2, p0.y + p0.ny * 2)} Q${P(c1x, c1y)} ${P(tipX, tipY)} ` +
      `Q${P(lerp(tipX, fmX, 0.52) - pm.nx * spH * 0.06, lerp(tipY, fmY, 0.52) - pm.ny * spH * 0.06)} ${P(fmX, fmY)} Z`;

    const rAmt = clamp(rim, 0, 1.2);
    s += `<path d="${fullD}" fill="${C.pelt}"/>`;
    s += `<path d="${frostD}" fill="${C.ruff}" opacity="${f1(0.84 + 0.14 * env)}"/>`;
    const tipRimD = `M${P(lerp(p0.x, tipX, 0.26), lerp(p0.y, tipY, 0.26))} Q${P(lerp(c1x, tipX, 0.54), lerp(c1y, tipY, 0.54))} ${P(tipX, tipY)}`;
    if (rAmt > 0.01) {
      s += `<path d="${tipRimD}" fill="none" stroke="${C.iceRim}" stroke-width="${f1((2.8 + env * 1.4) * (0.75 + 0.25 * rAmt))}" stroke-linecap="round" opacity="${f1(clamp(0.84 * rAmt, 0, 0.96))}"/>`;
      s += `<path d="${tipRimD}" fill="none" stroke="${C.iceRimHi}" stroke-width="${f1((1.4 + env * 0.8) * (0.75 + 0.25 * rAmt))}" stroke-linecap="round" opacity="${f1(clamp(0.92 * rAmt, 0, 1))}"/>`;
    } else {
      s += `<path d="${tipRimD}" fill="none" stroke="${C.ruffHi}" stroke-width="${f1(1.6 + env * 1.1)}" stroke-linecap="round" opacity="0.86"/>`;
    }
    s += `<path d="M${P(p0.x, p0.y)} Q${P(c1x, c1y)} ${P(tipX, tipY)} Q${P(c2x, c2y)} ${P(p1.x, p1.y)}" fill="none" stroke="${C.ink}" stroke-width="${f1(2.2 + env * 0.6)}" stroke-linejoin="round"/>`;
  }
  return s;
}

// Organic shaggy wind-swept frost-silver chest/collar ruff (irregular curved fur wisps emerging out of jet-black pelt)
function drawFrostRuff(cx, cy, { width = 156, length = 74, count = 11, tiltDeg = 0, dir = 1, seed = 1 } = {}) {
  let s = `<g transform="translate(${P(cx, cy)}) rotate(${f1(tiltDeg)})">`;
  // Organic ragged dark chest pelt overhang blending seamlessly into body
  s += `<path d="M${P(-width * 0.56, -22)} Q${P(0, 12)} ${P(width * 0.56, -22)} Q${P(width * 0.40, 18)} ${P(0, 26)} Q${P(-width * 0.40, 18)} ${P(-width * 0.56, -22)} Z" fill="${C.pelt}"/>`;
  // Back layer: softer slate-frost under-tufts for painterly depth
  for (let i = 0; i < count; i++) {
    const u = count > 1 ? i / (count - 1) : 0.5;
    const xBase = (u - 0.5) * width;
    const yBase = Math.sin(u * Math.PI) * 14 - 8;
    const env = Math.sin(u * Math.PI);
    const h1 = hash(seed * 23 + i * 17);
    const h2 = hash(seed * 41 + i * 13);
    // Alternate long ragged shaggy wisps with shorter tucked locks (zero uniform teeth!)
    const spikeMul = (i % 2 === 0 ? 0.85 : 0.48) + h1 * 0.58;
    const L = length * (0.28 + 0.72 * env) * spikeMul;
    const wLock = (width / count) * (0.95 + 0.45 * h2);
    const sweep = ((u - 0.5) * 44 + (h2 - 0.45) * 24) * dir;
    const tipX = xBase + sweep;
    const tipY = yBase + L;
    // S-curved shaggy flame lock (soft rounded base -> curved thin frosted hair wisp)
    const lockD = `M${P(xBase - wLock, yBase - 14)} ` +
      `C${P(xBase - wLock * 0.65, yBase + L * 0.34)} ${P(xBase - wLock * 0.12 + sweep * 0.55, yBase + L * 0.72)} ${P(tipX, tipY)} ` +
      `C${P(xBase + wLock * 0.25 + sweep * 0.72, yBase + L * 0.62)} ${P(xBase + wLock * 0.68, yBase + L * 0.28)} ${P(xBase + wLock, yBase - 14)} Z`;
    // Slate-blue frost shadow fading upward into jet-black pelt root
    const shadeD = `M${P(xBase - wLock * 0.25, yBase - 10)} ` +
      `C${P(xBase + sweep * 0.3, yBase + L * 0.48)} ${P(xBase + sweep * 0.7, yBase + L * 0.78)} ${P(tipX, tipY)} ` +
      `C${P(xBase + wLock * 0.25 + sweep * 0.72, yBase + L * 0.62)} ${P(xBase + wLock * 0.68, yBase + L * 0.28)} ${P(xBase + wLock, yBase - 14)} Z`;
    const rootD = `M${P(xBase - wLock * 0.96, yBase - 16)} Q${P(xBase + sweep * 0.2, yBase + L * 0.46)} ${P(xBase + wLock * 0.96, yBase - 16)} Z`;

    s += `<path d="${lockD}" fill="${h1 > 0.32 ? C.ruff : C.ruffMid}"/>`;
    s += `<path d="${shadeD}" fill="${C.ruffS}" opacity="0.62"/>`;
    s += `<path d="${rootD}" fill="${C.pelt}" opacity="0.96"/>`;
    // Fine hair-line ink edge only along the lower curling tip (soft feathery finish!)
    s += `<path d="M${P(xBase - wLock * 0.42, yBase + L * 0.28)} Q${P(xBase + sweep * 0.48, yBase + L * 0.70)} ${P(tipX, tipY)} Q${P(xBase + wLock * 0.28 + sweep * 0.62, yBase + L * 0.60)} ${P(xBase + wLock * 0.48, yBase + L * 0.24)}" fill="none" stroke="${C.ink}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" opacity="0.86"/>`;
  }
  s += `</g>`;
  return s;
}

// Swept diagonal gaunt frost-chevron ribcage markings wrapping the hollow ribcage barrel
function drawRibcage(cx, cy, count = 6, spanX = 112, ribH = 88, tiltDeg = 0, dir = 1) {
  let s = `<g transform="translate(${P(cx, cy)}) rotate(${f1(tiltDeg)})">`;
  for (let i = 0; i < count; i++) {
    const u = count > 1 ? i / (count - 1) : 0.5;
    const rx = (u - 0.5) * spanX * dir;
    const arch = 1 - Math.abs(u - 0.36) * 0.46;
    const h = ribH * arch;
    const slant = 16 * dir;
    const bow = (22 + u * 6) * dir;
    const w = 6.8 - u * 1.4;
    // Deep dark sunken groove behind each rib
    const hollow = `M${P(rx - slant * 0.4 + 5 * dir, -h * 0.46)} Q${P(rx + bow + 6 * dir, -h * 0.04)} ${P(rx + slant * 0.5 + 3 * dir, h * 0.46)}`;
    s += `<path d="${hollow}" fill="none" stroke="${C.ribShade}" stroke-width="${f1(w * 1.95)}" stroke-linecap="round" opacity="0.94"/>`;
    // Curved skeletal crescent rib (thickest mid-belly, tapering sharply at spine & sternum)
    const ribD = `M${P(rx - slant * 0.45, -h * 0.48)} ` +
      `Q${P(rx + bow, -h * 0.04)} ${P(rx + slant * 0.45, h * 0.46)} ` +
      `Q${P(rx + bow * 0.52, -h * 0.02)} ${P(rx - slant * 0.45 - w * 0.84 * dir, -h * 0.44)} Z`;
    s += `<path d="${ribD}" fill="${C.rib}" opacity="0.96"/>`;
    s += `<path d="M${P(rx - slant * 0.3, -h * 0.40)} Q${P(rx + bow * 0.88, -h * 0.04)} ${P(rx + slant * 0.35, h * 0.38)}" fill="none" stroke="${C.ribHi}" stroke-width="${f1(Math.max(1.8, w * 0.38))}" stroke-linecap="round" opacity="0.94"/>`;
  }
  s += `</g>`;
  return s;
}

// Directional short fur grain ticks
function furTicks(items, col = C.peltHi, w = 2.0, op = 0.58) {
  let d = "";
  for (let i = 0; i < items.length; i++) {
    const [x, y, ang, len] = items[i];
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const mx = x + ca * len * 0.5 - sa * len * 0.12;
    const my = y + sa * len * 0.5 + ca * len * 0.12;
    d += `M${P(x, y)} Q${P(mx, my)} ${P(x + ca * len, y + sa * len)} `;
  }
  return `<path d="${d}" fill="none" stroke="${col}" stroke-width="${f1(w)}" stroke-linecap="round" opacity="${f1(op)}"/>`;
}

// Heavy curved slate-black hooked scythe-claw with pale frost-silver outer rim nestled cleanly INSIDE claw contour
function drawScytheClaw(x0, y0, x1, y1, bend = 24, baseW = 18, opts = {}) {
  const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1;
  const ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
  const sgn = bend >= 0 ? 1 : -1;
  const bx1 = x0 + nx * baseW * 0.52, by1 = y0 + ny * baseW * 0.52;
  const bx2 = x0 - nx * baseW * 0.52, by2 = y0 - ny * baseW * 0.52;
  const ocx = x0 + dx * 0.45 + nx * (bend + sgn * baseW * 0.36);
  const ocy = y0 + dy * 0.45 + ny * (bend + sgn * baseW * 0.36);
  const icx = x0 + dx * 0.40 + nx * (bend * 0.28 - sgn * baseW * 0.22);
  const icy = y0 + dy * 0.40 + ny * (bend * 0.28 - sgn * baseW * 0.22);
  const bOut = sgn > 0 ? [bx1, by1] : [bx2, by2];
  const bIn = sgn > 0 ? [bx2, by2] : [bx1, by1];
  const d = `M${P(bOut[0], bOut[1])} Q${P(ocx, ocy)} ${P(x1, y1)} Q${P(icx, icy)} ${P(bIn[0], bIn[1])} Z`;
  const fill = opts.sil || C.claw;
  const cid = uid("yclw");
  let s = `<clipPath id="${cid}"><path d="${d}"/></clipPath>`;
  s += `<path d="${d}" fill="${fill}"/>`;
  if (!opts.noRim) {
    s += `<g clip-path="url(#${cid})">`;
    // Dark inner concave belly shade
    s += `<path d="M${P(bIn[0], bIn[1])} Q${P(icx, icy)} ${P(x1, y1)} L${P(x0 + dx * 0.5, y0 + dy * 0.5)} Z" fill="${C.clawDeep}" opacity="0.72"/>`;
    // Sleek frost-silver rim hugging the convex spine strictly clipped INSIDE claw contour!
    const r0x = bOut[0] + ux * L * 0.06 - nx * sgn * baseW * 0.14;
    const r0y = bOut[1] + uy * L * 0.06 - ny * sgn * baseW * 0.14;
    const rcx = x0 + dx * 0.46 + nx * (bend + sgn * baseW * 0.14);
    const rcy = y0 + dy * 0.46 + ny * (bend + sgn * baseW * 0.14);
    const r1x = x0 + dx * 0.94 + nx * bend * 0.06;
    const r1y = y0 + dy * 0.94 + ny * bend * 0.06;
    const rimD = `M${P(r0x, r0y)} Q${P(rcx, rcy)} ${P(r1x, r1y)}`;
    const rAmt = clamp(opts.rim ?? 0.85, 0, 1.2);
    if (rAmt > 0.01) {
      s += `<path d="${rimD}" fill="none" stroke="${C.iceRim}" stroke-width="${f1(Math.max(3.2, baseW * 0.30) * (0.76 + 0.24 * rAmt))}" stroke-linecap="round" opacity="${f1(clamp(0.94 * rAmt, 0, 0.98))}"/>`;
      s += `<path d="${rimD}" fill="none" stroke="${C.iceRimHi}" stroke-width="${f1(Math.max(1.4, baseW * 0.13) * (0.76 + 0.24 * rAmt))}" stroke-linecap="round" opacity="${f1(clamp(0.96 * rAmt, 0, 1))}"/>`;
    } else {
      s += `<path d="${rimD}" fill="none" stroke="${C.clawEdge}" stroke-width="${f1(Math.max(2.4, baseW * 0.24))}" stroke-linecap="round" opacity="0.95"/>`;
      s += `<path d="${rimD}" fill="none" stroke="${C.clawEdgeHi}" stroke-width="${f1(Math.max(1.1, baseW * 0.10))}" stroke-linecap="round" opacity="0.90"/>`;
    }
    s += `</g>`;
  }
  s += `<path d="${d}" fill="none" stroke="${C.ink}" stroke-width="${f1(opts.lw ?? 2.4)}" stroke-linejoin="round"/>`;
  return s;
}

// =========================================================================
// EXPORT 1: drawBreathMist — billowing curling polar breath mist ribbon
// =========================================================================
export function drawBreathMist(x, y, opts = {}) {
  const bx = x == null ? lastYule.mouth[0] : x;
  const by = y == null ? lastYule.mouth[1] : y;
  const {
    dir = -1,       // -1 blows left, +1 blows right
    scale = 1,
    phase = 0,      // continuous deterministic curl animation phase
    opacity = 0.88,
    rot = 0,
    seed = 1,
  } = opts;

  const w1 = Math.sin(phase * Math.PI * 2 + seed) * 8;
  const w2 = Math.cos(phase * Math.PI * 2 + seed * 1.7) * 10;
  const r = 1 + Math.sin(phase * Math.PI * 2) * 0.05;

  // Full silky billowing polar vapor curl matching yule-cat-sheet & key-I1/I2/I3
  const mainD = `M0,0 ` +
    `C${P(26 * r, -14 + w1 * 0.25)} ${P(58 * r, -28 + w1 * 0.45)} ${P(94 * r, -12 + w1 * 0.4)} ` +
    `C${P(128 * r, 4 + w2 * 0.45)} ${P(146 * r, -44 + w2 * 0.8)} ${P(188 * r, -38 + w2 * 0.7)} ` +
    `C${P(224 * r, -32 + w2 * 0.5)} ${P(238 * r, -72 + w1 * 0.8)} ${P(208 * r, -90 + w1 * 0.7)} ` +
    `C${P(184 * r, -104 + w1 * 0.5)} ${P(162 * r, -82 + w1 * 0.4)} ${P(174 * r, -60 + w2 * 0.35)} ` +
    `C${P(184 * r, -52 + w2 * 0.25)} ${P(198 * r, -62 + w1 * 0.3)} ${P(192 * r, -72 + w1 * 0.35)} ` +
    `C${P(206 * r, -76 + w1 * 0.35)} ${P(210 * r, -54 + w2 * 0.4)} ${P(190 * r, -46 + w2 * 0.45)} ` +
    `C${P(156 * r, -38 + w2 * 0.55)} ${P(154 * r, 32 + w2 * 0.45)} ${P(102 * r, 30 + w1 * 0.45)} ` +
    `C${P(66 * r, 28 + w1 * 0.3)} ${P(38 * r, 10 + w1 * 0.2)} 0,7 Z`;

  const lowCurl = `M${P(24 * r, 12)} ` +
    `C${P(62 * r, 32 + w1 * 0.4)} ${P(98 * r, 52 + w2 * 0.55)} ${P(138 * r, 42 + w2 * 0.45)} ` +
    `C${P(168 * r, 34 + w1 * 0.4)} ${P(180 * r, 56 + w1 * 0.5)} ${P(158 * r, 64 + w1 * 0.45)} ` +
    `C${P(140 * r, 70 + w2 * 0.3)} ${P(146 * r, 52 + w2 * 0.25)} ${P(126 * r, 54 + w2 * 0.3)} ` +
    `C${P(90 * r, 56 + w1 * 0.35)} ${P(54 * r, 32 + w1 * 0.2)} ${P(20 * r, 16)} Z`;

  const coreD = `M${P(12, 1)} C${P(54 * r, -12 + w1 * 0.35)} ${P(88 * r, 16 + w2 * 0.35)} ${P(128 * r, 4 + w2 * 0.45)} ` +
    `C${P(160 * r, -8 + w2 * 0.55)} ${P(182 * r, -34 + w2 * 0.6)} ${P(204 * r, -56 + w1 * 0.6)}`;

  const innerLine = `M${P(44 * r, 6 + w1 * 0.2)} Q${P(94 * r, 22 + w1 * 0.4)} ${P(134 * r, 4 + w2 * 0.4)}`;

  const sx = dir >= 0 ? scale : -scale;
  return `<g transform="translate(${P(bx, by)}) rotate(${f1(rot)}) scale(${f1(sx)}, ${f1(scale)})" opacity="${f1(opacity)}">` +
    `<path d="${lowCurl}" fill="${C.mist}" opacity="0.62" stroke="${C.mistEdge}" stroke-width="1.6" stroke-linejoin="round"/>` +
    `<path d="${mainD}" fill="${C.mist}" opacity="0.82" stroke="${C.mistEdge}" stroke-width="2.0" stroke-linejoin="round"/>` +
    `<path d="${coreD}" fill="none" stroke="${C.mistHi}" stroke-width="8.5" stroke-linecap="round" opacity="0.64"/>` +
    `<path d="${innerLine}" fill="none" stroke="${C.mistEdge}" stroke-width="1.5" stroke-linecap="round" opacity="0.54"/>` +
    `</g>`;
}

// =========================================================================
// INTERNAL: Muscular 5-Clawed Arched Feline Forepaw (matching yule-cat-sheet bottom-left!)
// Local space: wrist at (0, -78), arched feline knuckles around (0, 0), 5 curved muscular toes & hooked scythe claws
// =========================================================================
function drawPawLocal({ spread = 0.68, slash = 0, side = -1, wrist = true, armLen = 1, armBend = 0, clawScratches = false, rim = 0.85, seed = 1, detailed = true, ox = 0, oy = 0, sc = 1, fx = 1, rotDeg = 0 } = {}) {
  const sp = clamp(spread, 0, 1.2);
  const sl = clamp(slash, -1, 1);
  const sDir = side >= 0 ? 1 : -1;
  const rAmt = clamp(rim, 0, 1.2);
  let s = "";
  const localClawTips = [];

  // 5 Muscular Arched Feline Digits + Heavy Hooked Scythe-Claws (compact organic spread, arched knuckles!)
  const digits = [
    // Inner dewclaw thumb (strong hooked inner spur)
    {
      bx: -46 * sDir, by: -2,
      kx: (-70 - sp * 14) * sDir, ky: 14 + sl * 10,
      tx: (-76 - sp * 18) * sDir, ty: 38 + sl * 14,
      cx: (-64 - sp * 16) * sDir, cy: 76 + sl * 18,
      bend: -22 * sDir, w: 22, clawW: 16.5,
    },
    // Inner-front toe
    {
      bx: -34 * sDir, by: 22,
      kx: (-48 - sp * 14) * sDir, ky: 54 + sl * 8,
      tx: (-52 - sp * 18) * sDir, ty: 88 + sl * 14,
      cx: (-66 - sp * 24) * sDir, cy: 138 + sl * 18,
      bend: 24 * sDir, w: 26, clawW: 19.5,
    },
    // Hero middle predatory toe
    {
      bx: -6 * sDir, by: 28,
      kx: (-10 - sp * 4) * sDir, ky: 66 + sl * 6,
      tx: (-14 - sp * 8) * sDir, ty: 102 + sl * 10,
      cx: (-26 - sp * 12) * sDir, cy: 162 + sl * 14,
      bend: 26 * sDir, w: 28, clawW: 21,
    },
    // Ring toe
    {
      bx: 24 * sDir, by: 24,
      kx: (32 + sp * 10) * sDir, ky: 60 + sl * 5,
      tx: (36 + sp * 14) * sDir, ty: 96 + sl * 9,
      cx: (24 + sp * 18) * sDir, cy: 152 + sl * 13,
      bend: 26 * sDir, w: 26, clawW: 20,
    },
    // Outer pinky toe
    {
      bx: 48 * sDir, by: 12,
      kx: (64 + sp * 16) * sDir, ky: 42 + sl * 4,
      tx: (70 + sp * 20) * sDir, ty: 74 + sl * 7,
      cx: (60 + sp * 22) * sDir, cy: 122 + sl * 10,
      bend: 24 * sDir, w: 23, clawW: 17.5,
    },
  ];

  // Short tapered curved wood-gouge marks (<= 66 px local) tucked right beneath claw tips — NEVER long straight wire lines!
  if (clawScratches) {
    for (let i = 1; i < digits.length; i++) {
      const dg = digits[i];
      const tdx = dg.cx - dg.tx, tdy = dg.cy - dg.ty, tL = Math.hypot(tdx, tdy) || 1;
      const ux = tdx / tL, uy = tdy / tL;
      const nx = -uy, ny = ux;
      const gougeLen = i === 2 ? 66 : i === 3 ? 58 : 50;
      const curve = (dg.bend >= 0 ? -1 : 1) * 9;
      const gx0 = dg.cx - ux * 5, gy0 = dg.cy - uy * 5;
      const gx1 = dg.cx + ux * gougeLen + nx * curve * 0.45, gy1 = dg.cy + uy * gougeLen + ny * curve * 0.45;
      const midX = lerp(gx0, gx1, 0.45) + nx * curve, midY = lerp(gy0, gy1, 0.45) + ny * curve;
      const gw = i === 2 ? 5.2 : 4.4;
      const gougeD = `M${P(gx0 + nx * gw, gy0 + ny * gw)} ` +
        `Q${P(midX + nx * gw * 0.52, midY + ny * gw * 0.52)} ${P(gx1, gy1)} ` +
        `Q${P(midX - nx * gw * 0.42, midY - ny * gw * 0.42)} ${P(gx0 - nx * gw * 0.72, gy0 - ny * gw * 0.72)} Z`;
      s += `<path d="${gougeD}" fill="${C.ink}" opacity="0.82"/>`;
      const splD = `M${P(gx0 + nx * (gw * 0.85), gy0 + ny * (gw * 0.85))} ` +
        `Q${P(midX + nx * (gw * 0.55), midY + ny * (gw * 0.55))} ${P(lerp(gx0, gx1, 0.86) + nx * 0.8, lerp(gy0, gy1, 0.86) + ny * 0.8)}`;
      s += `<path d="${splD}" fill="none" stroke="${C.glacierHi}" stroke-width="1.8" stroke-linecap="round" opacity="0.72"/>`;
      const chipX = gx0 + ux * 10 - nx * (gw * 1.45), chipY = gy0 + uy * 10 - ny * (gw * 1.45);
      s += `<path d="M${P(chipX, chipY)} L${P(chipX + ux * 9 - nx * 4, chipY + uy * 9 - ny * 4)} L${P(chipX + ux * 4 + nx * 2, chipY + uy * 4 + ny * 2)} Z" fill="${C.ink}" opacity="0.72"/>`;
    }
  }

  // Attached gaunt muscular forearm/wrist extending smoothly off-frame/jamb (scalable via armLen, organic shaggy crown, NEVER a flat chopped stump!)
  if (wrist) {
    const aLen = clamp(armLen, 0.85, 4.0);
    const topY = -230 * aLen;
    const ext = Math.max(0, aLen - 1);
    const topX = armBend + (ext > 0.04 ? -sDir * ext * 44 : 0);
    const hwTop = 44 + Math.min(26, ext * 14);
    const hwMid = 34 + Math.min(14, ext * 7);
    const y2 = lerp(-12, topY, 0.30);
    const y3 = lerp(-12, topY, 0.62);
    const x2 = topX * 0.16;
    const x3 = topX * 0.54;
    const wristPts = [
      [topX - hwTop, topY + 14],
      [x3 - hwMid, y3],
      [x2 - 44, y2],
      [-58, -12],
      [58, -12],
      [x2 + 44, y2],
      [x3 + hwMid + 2, y3],
      [topX + hwTop + 4, topY + 10],
      // Organic ragged shaggy fur finish at proximal end (zero flat sawed-off cylinder bar!)
      [topX + hwTop * 0.48, topY - 16],
      [topX + hwTop * 0.06, topY + 4],
      [topX - hwTop * 0.44, topY - 14],
    ];
    const wristD = shaggyPath(wristPts, {
      amp: 7.5, step: 26, seed: seed + 3, sweepY: -0.5,
      skipFn: (_mx, my) => my > -36 || my < topY + 18,
    });
    const wcid = uid("ywr");
    s += `<clipPath id="${wcid}"><path d="${wristD}"/></clipPath>`;
    s += `<path d="${wristD}" fill="${C.pelt}"/>`;
    s += `<g clip-path="url(#${wcid})">`;
    s += `<path d="M${P(topX - hwTop - 16, topY - 22)} L${P(topX - 6, topY - 22)} Q${P(x3 - 14, y3)} ${P(-26, -12)} L-62,-12 Z" fill="${C.peltDeep}" opacity="0.72"/>`;
    s += `<path d="M${P(topX + 2, topY - 22)} L${P(topX + hwTop + 18, topY - 22)} L56,-12 L16,-12 Q${P(x3 + 18, y3)} ${P(topX + 2, topY - 22)} Z" fill="${C.peltMid}" opacity="0.88"/>`;
    s += `<path d="M${P(topX + hwTop * 0.48, topY + 4)} Q${P(x3 + hwMid * 0.52, y3)} ${P(34, -20)}" fill="none" stroke="${C.peltHi}" stroke-width="8" stroke-linecap="round" opacity="0.54"/>`;
    if (rAmt > 0.01) {
      const wRimD = `M${P(topX + hwTop * 0.92, topY + 8)} Q${P(x3 + hwMid * 0.96, y3)} ${P(x2 + 42, y2)} Q${P(50, -24)} ${P(52, -10)}`;
      s += iceRimStroke(wRimD, rAmt, { w: 9.2, hiW: 3.2, op: 0.86, hiOp: 0.94 });
    }
    const veinBranches = [
      { pts: [[topX + 10, topY + 16], [lerp(topX, x3, 0.5) + 4, lerp(topY, y3, 0.5)], [x3 - 10, y3 + 12], [x2 + 6, y2], [-4, -32]] },
      { pts: [[x3 - 10, y3 + 12], [x3 - 26, y3 + 34], [x2 - 28, y2 + 12]], sub: true },
      { pts: [[x2 + 6, y2], [x2 + 24, y2 + 22], [32, -28]], sub: true },
      { pts: [[lerp(topX, x3, 0.5) + 4, lerp(topY, y3, 0.5)], [lerp(topX, x3, 0.5) + 22, lerp(topY, y3, 0.5) + 22]], sub: true },
    ];
    if (aLen > 1.35) {
      veinBranches.push({ pts: [[topX + 10, topY + 16], [topX - 24, topY + 58]], sub: true });
      veinBranches.push({ pts: [[x3 - 10, y3 + 12], [x3 + 22, y3 - 24]], sub: true });
    }
    s += drawGlacierVeins(veinBranches, { w: 3.2, seed: seed + 19 });
    s += `</g>`;
    s += furInk(wristD, 3.5, seed + 5);
  }

  // Broad muscular arched feline dorsum / metacarpals (fuller & fiercer, zero skeleton-hand gaps!)
  const palmD = `M-48,-52 Q-66,-18 -68,18 Q-44,44 -10,46 L16,46 Q50,42 68,16 Q64,-20 46,-52 Q0,-66 -48,-52 Z`;
  const pcid = uid("ypm");
  s += `<clipPath id="${pcid}"><path d="${palmD}"/></clipPath>`;
  s += `<path d="${palmD}" fill="${C.pelt}"/>`;
  s += `<g clip-path="url(#${pcid})">`;
  s += `<path d="M-12,-58 Q22,-50 62,-12 L70,22 L-10,46 Z" fill="${C.peltMid}" opacity="0.86"/>`;
  s += `<path d="M-48,-50 Q-34,-6 -16,36 L-72,26 Z" fill="${C.peltDeep}" opacity="0.74"/>`;
  // Sculpted muscular tendon ridges curving into the knuckles
  s += `<path d="M-28,-38 Q-38,-4 -44,28 M-6,-42 Q-8,-2 -14,34 M16,-40 Q22,-2 24,34 M34,-32 Q46,-2 52,24" fill="none" stroke="${C.peltHi}" stroke-width="4.4" stroke-linecap="round" opacity="0.58"/>`;
  if (rAmt > 0.01) {
    s += iceRimStroke(`M-44,-48 Q0,-60 44,-48 Q60,-18 64,14`, rAmt, { w: 8.6, hiW: 2.8, op: 0.84, hiOp: 0.92 });
  }
  s += drawGlacierVeins([
    { pts: [[-4, -48], [4, -18], [-12, 12]], sub: true },
    { pts: [[4, -18], [22, 8]], sub: true },
  ], { w: 2.5, glow: false, seed: seed + 29 });
  s += `</g>`;
  s += furInk(palmD, 3.3, seed + 9);

  for (let i = 0; i < digits.length; i++) {
    const dg = digits[i];
    // Root claw deep inside digit claw-sheath
    const rdx = dg.tx - dg.kx, rdy = dg.ty - dg.ky, rL = Math.hypot(rdx, rdy) || 1;
    const rx = dg.tx - (rdx / rL) * 10;
    const ry = dg.ty - (rdy / rL) * 10;
    s += drawScytheClaw(rx, ry, dg.cx, dg.cy, dg.bend, dg.clawW, { lw: detailed ? 2.5 : 2.1, rim: rAmt });
    localClawTips.push([dg.cx, dg.cy]);

    // Muscular arched feline toe (curved fleshy pad + distinct knuckle swell + hooded claw sheath)
    const dx1 = dg.kx - dg.bx, dy1 = dg.ky - dg.by, l1 = Math.hypot(dx1, dy1) || 1;
    const nx1 = -dy1 / l1, ny1 = dx1 / l1;
    const dx2 = dg.tx - dg.kx, dy2 = dg.ty - dg.ky, l2 = Math.hypot(dx2, dy2) || 1;
    const nx2 = -dy2 / l2, ny2 = dx2 / l2;
    const w0 = dg.w * 0.56, wk = dg.w * 0.54, wt = dg.w * 0.44;

    const toeD = `M${P(dg.bx + nx1 * w0, dg.by + ny1 * w0)} ` +
      `Q${P(dg.kx + nx1 * wk * 1.15, dg.ky + ny1 * wk * 1.15)} ${P(dg.tx + nx2 * wt, dg.ty + ny2 * wt)} ` +
      `Q${P(dg.tx + (dx2 / l2) * 10, dg.ty + (dy2 / l2) * 10)} ${P(dg.tx - nx2 * wt, dg.ty - ny2 * wt)} ` +
      `Q${P(dg.kx - nx1 * wk * 1.08, dg.ky - ny1 * wk * 1.08)} ${P(dg.bx - nx1 * w0, dg.by - ny1 * w0)} Z`;

    const tcid = uid("ytg");
    s += `<clipPath id="${tcid}"><path d="${toeD}"/></clipPath>`;
    s += `<path d="${toeD}" fill="${C.pelt}"/>`;
    s += `<g clip-path="url(#${tcid})">`;
    // Sculpted top highlight & shadow flank on each muscular toe
    s += `<path d="M${P(dg.bx + nx1 * w0, dg.by + ny1 * w0)} Q${P(dg.kx + nx1 * wk, dg.ky + ny1 * wk)} ${P(dg.tx + nx2 * wt, dg.ty + ny2 * wt)} L${P(dg.tx, dg.ty)} L${P(dg.kx, dg.ky)} L${P(dg.bx, dg.by)} Z" fill="${C.peltMid}" opacity="0.90"/>`;
    s += `<path d="M${P(dg.bx + nx1 * w0 * 0.35, dg.by + ny1 * w0 * 0.35)} Q${P(dg.kx + nx1 * wk * 0.45, dg.ky + ny1 * wk * 0.45)} ${P(dg.tx + nx2 * wt * 0.3, dg.ty + ny2 * wt * 0.3)}" fill="none" stroke="${C.peltHi}" stroke-width="${f1(dg.w * 0.22)}" stroke-linecap="round" opacity="0.62"/>`;
    if (rAmt > 0.01) {
      const toeRimD = `M${P(dg.bx + nx1 * w0 * 0.86, dg.by + ny1 * w0 * 0.86)} Q${P(dg.kx + nx1 * wk * 0.96, dg.ky + ny1 * wk * 0.96)} ${P(dg.tx + nx2 * wt * 0.86, dg.ty + ny2 * wt * 0.86)}`;
      s += iceRimStroke(toeRimD, rAmt * (detailed ? 1 : 0.72), { w: Math.max(4.4, dg.w * 0.24), hiW: Math.max(1.6, dg.w * 0.09), op: 0.82, hiOp: 0.92 });
    }
    s += `</g>`;
    s += `<path d="${toeD}" fill="none" stroke="${C.ink}" stroke-width="${f1(detailed ? 2.8 : 2.2)}" stroke-linejoin="round"/>`;
    // Knuckle fold & claw sheath lip
    s += `<path d="M${P(dg.kx - nx1 * wk * 0.65, dg.ky - ny1 * wk * 0.65)} Q${P(dg.kx, dg.ky + 4)} ${P(dg.kx + nx1 * wk * 0.65, dg.ky + ny1 * wk * 0.65)}" fill="none" stroke="${C.ink}" stroke-width="1.9" stroke-linecap="round" opacity="0.76"/>`;
    s += `<path d="M${P(dg.tx - nx2 * wt * 0.85, dg.ty - ny2 * wt * 0.85)} Q${P(dg.tx, dg.ty - 5)} ${P(dg.tx + nx2 * wt * 0.85, dg.ty + ny2 * wt * 0.85)}" fill="none" stroke="${C.ink}" stroke-width="2.2" stroke-linecap="round"/>`;
  }

  return {
    svg: s,
    clawsScreen: localClawTips.map(([cx, cy]) => {
      // Transform local paw point -> mirrored body frame -> screen frame
      const r = (rotDeg * Math.PI) / 180;
      const rx = cx * Math.cos(r) - cy * Math.sin(r);
      const ry = cx * Math.sin(r) + cy * Math.cos(r);
      return [ox + rx * fx * sc, oy + ry * sc];
    }),
  };
}

// =========================================================================
// EXPORT 2: drawYuleCatPaw — Hero Close-Up 5-Clawed Glacier-Cracked Forepaw
// =========================================================================
export function drawYuleCatPaw(opts = {}) {
  const {
    x = 540,
    y = 960,
    scale = 1,
    rot = 0,
    spread = 0.72,
    slash = 0,
    side = -1,
    wrist = true,
    armLen = 1,
    armBend = 0,
    clawScratches = false,
    rim = 0.85,
    seed = 1,
  } = opts;

  const paw = drawPawLocal({
    spread, slash, side, wrist, armLen, armBend, clawScratches, rim, seed, detailed: true,
    ox: x, oy: y, sc: scale, rotDeg: rot,
  });

  lastYule.claws = paw.clawsScreen;
  const wristScreen = toScreen(0, -78, x, y, scale, 1, rot);
  const tipScreen = paw.clawsScreen[2] || toScreen(0, 160, x, y, scale, 1, rot);
  if (side < 0) lastYule.leftPaw = tipScreen;
  else lastYule.rightPaw = tipScreen;

  logHand({
    owner: side < 0 ? "yulecat.L" : "yulecat.R",
    wrist: wristScreen,
    tip: tipScreen,
    grip: toScreen(0, 42, x, y, scale, 1, rot),
    pose: spread > 0.5 ? "open" : "grip",
    arm: !!wrist,
    big: true,
  });

  return `<g transform="translate(${P(x, y)}) rotate(${f1(rot)}) scale(${f1(scale)})">${paw.svg}</g>`;
}

// =========================================================================
// INTERNAL: Dedicated Side-Profile Predatory Snout Macro (drawYuleCatHead({ profile: true }))
// Built for S11 Kuchisake-style 1-inch nose-to-wool split (facing: +1 right / -1 left)
// Local +x space: skull center (0, 0), flared wet black nostril at (+132, +18)
// =========================================================================
function drawYuleCatHeadProfile(opts = {}) {
  const {
    x = 540,
    y = 960,
    scale = 1,
    tilt = 0,
    expr = "sniff",
    eyeSlit = 0.20,
    jawOpen = null,
    breathPhase = 0,
    facing = 1,
    neck = true,
    bust = true,
    mist = false,
    rim = 0.85,
    seed = 1,
  } = opts;

  const isDark = expr === "darkEyes";
  const exprDefaults = {
    snarl: { jaw: 0.48, brow: 0.82, earPin: 0.24, squint: 0.16, grin: 0.15, snoutPush: 2 },
    grin: { jaw: 0.24, brow: 0.44, earPin: 0.08, squint: 0.44, grin: 0.90, snoutPush: -2 },
    sniff: { jaw: 0.00, brow: 0.96, earPin: 0.18, squint: 0.48, grin: 0.00, snoutPush: 6 },
    hiss: { jaw: 0.84, brow: 0.92, earPin: 0.78, squint: 0.08, grin: 0.08, snoutPush: 2 },
    recoil: { jaw: 0.72, brow: 0.70, earPin: 0.88, squint: 0.04, grin: 0.00, snoutPush: -2 },
    stalk: { jaw: 0.12, brow: 0.74, earPin: 0.28, squint: 0.34, grin: 0.18, snoutPush: 4 },
    roar: { jaw: 0.96, brow: 0.95, earPin: 0.66, squint: 0.06, grin: 0.00, snoutPush: 2 },
    darkEyes: { jaw: 0.68, brow: 0.86, earPin: 0.24, squint: 0.12, grin: 0.10, snoutPush: 2 },
  };
  const cfg = exprDefaults[expr] || exprDefaults.sniff;
  const jaw = clamp(jawOpen !== null ? jawOpen : cfg.jaw, 0, 1);
  const brow = cfg.brow;
  const earPin = cfg.earPin;
  const squint = cfg.squint;
  const snoutPush = cfg.snoutPush || 0;
  const slitW = clamp(eyeSlit, 0.08, 0.72);
  const fx = facing >= 0 ? 1 : -1;
  const rAmt = clamp(rim, 0, 1.2);
  const darkRimOp = clamp(0.72 * (rAmt / 0.85), 0, 0.94);

  const jawRot = jaw * 42;
  const jRad = (jawRot * Math.PI) / 180;
  const rotJaw = (lx, ly) => {
    const dx = lx - 12, dy = ly - 46;
    return [12 + dx * Math.cos(jRad) - dy * Math.sin(jRad), 46 + dx * Math.sin(jRad) + dy * Math.cos(jRad)];
  };

  let s = "";

  // ---- 0. Shaggy frost-ruffed profile neck & sloping predator shoulder ----
  if (neck && !isDark) {
    const neckPts = bust
      ? [
          [-92, -62], [-164, -36], [-238, 18], [-294, 112], [-308, 258], [-290, 408],
          [-188, 434], [-86, 412], [14, 424], [52, 314], [46, 178], [22, 88], [-34, 48],
        ]
      : [
          [-88, -56], [-150, -18], [-192, 76], [-186, 212], [-102, 232], [-18, 214], [32, 162], [22, 84], [-34, 48],
        ];
    const neckD = shaggyPath(neckPts, {
      amp: 13, step: 26, seed: seed + 5, sweepX: -0.52, sweepY: 0.34,
      skipFn: (mx, my) => mx > 12 && my < 96,
    });
    const ncid = uid("ypnk");
    s += `<clipPath id="${ncid}"><path d="${neckD}"/></clipPath>`;
    s += `<path d="${neckD}" fill="${C.pelt}"/>`;
    s += `<g clip-path="url(#${ncid})">`;
    // Moonlit slate upper neck/shoulder muscle plane & dark hollow throat shadow
    s += `<path d="M-312,180 Q-264,12 -148,-52 L-62,-44 Q-122,42 -156,220 L-220,420 L-312,410 Z" fill="${C.peltMid}" opacity="0.82"/>`;
    s += `<path d="M-92,72 L56,88 L56,432 L-138,432 Z" fill="${C.peltDeep}" opacity="0.82"/>`;
    if (rAmt > 0.01) {
      const nRimD = bust
        ? `M-292,126 Q-242,18 -164,-36 Q-124,-54 -84,-64`
        : `M-188,82 Q-152,-16 -88,-56`;
      s += iceRimStroke(nRimD, rAmt, { w: 10.5, hiW: 3.4, op: 0.88, hiOp: 0.96 });
    }
    s += drawGlacierVeins([
      { pts: [[-238, 128], [-178, 66], [-124, 96], [-94, 178]] },
      { pts: [[-178, 66], [-138, 12]], sub: true },
      { pts: [[-124, 96], [-164, 152], [-194, 212]], sub: true },
    ], { w: 3.2, opacity: 0.88, seed: seed + 13 });
    s += furTicks([
      [-212, 92, 0.56, 26], [-176, 44, 0.48, 24], [-238, 174, 0.72, 24], [-146, 134, 0.68, 22],
    ], C.peltHi, 2.2, 0.50);
    s += `</g>`;
    s += furInk(neckD, 4.0, seed + 9);
    // Frost-tipped dorsal mane spikes cresting along nape & arched back
    s += drawDorsalSpikes(
      bust ? [[-266, 56], [-198, -14], [-136, -50], [-82, -72]] : [[-176, 36], [-132, -26], [-82, -68]],
      { height: 32, count: bust ? 8 : 5, sweep: -0.68, seed: seed + 17, side: -1, rim: rAmt },
    );
    // Single lush painterly wind-swept frost-silver throat & collar ruff (matches yule-cat-sheet.jpg!)
    s += drawFrostRuff(-24, bust ? 168 : 148, { width: bust ? 172 : 142, length: bust ? 92 : 76, count: 7, tiltDeg: -18, dir: 1, seed: seed + 21 });
  } else if (neck && isDark) {
    const darkNkD = shaggyPath([[-92, -60], [-186, -12], [-256, 112], [-244, 276], [-128, 304], [-26, 264], [32, 168], [16, 78]], {
      amp: 13, step: 26, seed: seed + 19, sweepX: -0.45, sweepY: 0.35,
    });
    s += `<path d="${darkNkD}" fill="#0d0f1a" opacity="0.94"/>`;
    if (rAmt > 0.01) {
      s += `<path d="M-246,112 Q-188,-12 -92,-60" fill="none" stroke="${C.darkRim}" stroke-width="3.6" stroke-linecap="round" opacity="${f1(darkRimOp * 0.82)}"/>`;
    }
  }

  // ---- 1. Far & Near Tall Swept-Back Frost-Tufted Lynx Ears ----
  const drawProfileEar = (isFar) => {
    const pinDeg = -earPin * (isFar ? 32 : 40) - (isFar ? 8 : 0);
    const ex = isFar ? -38 : -68;
    const ey = isFar ? -82 + earPin * 10 : -68 + earPin * 14;
    const outerD = isFar
      ? `M0,14 C-16,-32 -42,-82 -68,-120 C-30,-94 8,-44 26,18 Z`
      : `M0,22 C-22,-26 -54,-82 -86,-132 C-42,-104 6,-48 34,26 Z`;
    const innerD = `M-4,12 C-18,-26 -42,-68 -66,-102 C-34,-78 -2,-36 16,16 Z`;
    const frostTuft = `M-6,14 L-26,-6 L-12,-14 L-36,-32 L-20,-42 L-42,-58 L-8,-12 Z`;
    const ecid = uid("ype");
    let es = `<g transform="translate(${P(ex, ey)}) rotate(${f1(pinDeg)})">`;
    if (!isDark) {
      es += `<clipPath id="${ecid}"><path d="${outerD}"/></clipPath>`;
      es += `<path d="${outerD}" fill="${isFar ? C.peltDeep : C.pelt}"/>`;
      es += `<g clip-path="url(#${ecid})">`;
      if (!isFar) {
        es += `<path d="${innerD}" fill="${C.earIn}"/>`;
        es += `<path d="M-6,10 Q-34,-36 -62,-92 Q-26,-32 -10,16 Z" fill="${C.earInDeep}" opacity="0.72"/>`;
        es += `<path d="${frostTuft}" fill="${C.ruff}" opacity="0.92"/>`;
      }
      if (rAmt > 0.01) {
        const erD = isFar
          ? `M24,14 C6,-42 -30,-92 -68,-120`
          : `M30,20 C4,-48 -42,-102 -86,-132`;
        es += iceRimStroke(erD, rAmt * (isFar ? 0.72 : 1.0), { w: isFar ? 6.2 : 8.4, hiW: isFar ? 2.0 : 2.8, op: 0.88, hiOp: 0.96 });
      }
      es += `</g>`;
      // Sharp black lynx ear-tip pencil tuft
      const tx = isFar ? -68 : -86, ty = isFar ? -120 : -132;
      es += `<path d="M${P(tx + 8, ty + 10)} L${P(tx - 18, ty - 24)} L${P(tx + 14, ty + 2)} Z" fill="${C.pelt}" stroke="${C.ink}" stroke-width="2.2" stroke-linejoin="round"/>`;
      es += furInk(outerD, isFar ? 2.8 : 3.4, seed + (isFar ? 31 : 37));
    } else {
      es += `<path d="${outerD}" fill="#0d0f1a" stroke="#06070d" stroke-width="2.6" stroke-linejoin="round"/>`;
      const erD = isFar
        ? `M24,14 C6,-42 -30,-92 -68,-120`
        : `M30,20 C4,-48 -42,-102 -86,-132`;
      if (rAmt > 0.01) {
        es += `<path d="${erD}" fill="none" stroke="${C.darkRim}" stroke-width="3.4" stroke-linecap="round" opacity="${f1(darkRimOp)}"/>`;
      }
    }
    es += `</g>`;
    return es;
  };
  s += drawProfileEar(true);

  // ---- 2. Gaunt Jet-Black Profile Cranium & Jagged Backward-Swept Lynx Cheek Ruffs ----
  const skullPts = [
    [56, -66], [8, -94], [-58, -88], [-108, -56], [-134, -14],
    [-162, 18], [-128, 36], [-146, 66], [-94, 78], [-44, 96],
    [8, 76], [36, 48], [64, 14], [76, -32],
  ];
  const skullD = shaggyPath(skullPts, {
    amp: 12, step: 24, seed: seed + 41, sweepX: -0.58, sweepY: 0.16,
    skipFn: (mx, my) => mx > 24 && my > -70,
  });

  if (!isDark) {
    const hcid = uid("yph");
    s += `<clipPath id="${hcid}"><path d="${skullD}"/></clipPath>`;
    s += `<path d="${skullD}" fill="${C.pelt}"/>`;
    s += `<g clip-path="url(#${hcid})">`;
    s += `<path d="M58,-72 Q-12,-98 -108,-60 L-156,16 L-86,62 L24,38 Z" fill="${C.peltMid}" opacity="0.62"/>`;
    // Frost-frosted lower lynx cheek spikes
    s += `<path d="M-164,18 L-108,8 L-122,42 L-82,66 L-138,76 Z" fill="${C.ruffS}" opacity="0.58"/>`;
    if (rAmt > 0.01) {
      s += iceRimStroke(`M56,-66 Q8,-94 -58,-88 Q-108,-56 -134,-14 L-160,18`, rAmt, { w: 9.2, hiW: 3.0, op: 0.88, hiOp: 0.96 });
    }
    s += `</g>`;
    s += furInk(skullD, 3.8, seed + 43);
    s += drawGlacierVeins([
      { pts: [[18, -74], [-22, -84], [-64, -70], [-92, -82]] },
      { pts: [[-22, -84], [-42, -56], [-78, -42]], sub: true },
      { pts: [[-64, -70], [-84, -46]], sub: true },
    ], { w: 2.6, glow: false, seed: seed + 47 });
  } else {
    s += `<path d="${skullD}" fill="#0d0f1a" stroke="#06070d" stroke-width="2.8" stroke-linejoin="round"/>`;
    if (rAmt > 0.01) {
      s += `<path d="M56,-66 Q8,-94 -58,-88 Q-108,-56 -134,-14 L-160,18" fill="none" stroke="${C.darkRim}" stroke-width="3.6" stroke-linecap="round" opacity="${f1(darkRimOp)}"/>`;
    }
  }
  s += drawProfileEar(false);

  // ---- 3. Articulated Predatory Side-Profile Jaws, Gaping Maw, Fangs & Frost Chin Beard ----
  const snX = snoutPush;
  const jawOpenFlag = jaw > 0.08;
  const fScale = isDark ? 1.18 : 1.0;

  if (jawOpenFlag) {
    const lowLipFront = rotJaw(114 + snX * 0.4, 52);
    const lowLipMid = rotJaw(64, 56);
    const cavD = `M12,46 Q64,38 ${P(114 + snX * 0.6, 40)} ` +
      `Q${P(lerp(114, lowLipFront[0], 0.5) - 6, lerp(40, lowLipFront[1], 0.5))} ${P(lowLipFront[0], lowLipFront[1])} ` +
      `Q${P(lowLipMid[0], lowLipMid[1])} 12,46 Z`;

    if (!isDark) {
      const mcid = uid("ypm");
      s += `<clipPath id="${mcid}"><path d="${cavD}"/></clipPath>`;
      s += `<path d="${cavD}" fill="${C.mouth}"/>`;
      s += `<g clip-path="url(#${mcid})">`;
      s += `<ellipse cx="36" cy="${f1(54 + jaw * 14)}" rx="34" ry="${f1(18 + jaw * 16)}" fill="${C.throat}"/>`;
      // Curled muscular tongue rolling over lower mandible
      const tTip = rotJaw(100, 44);
      const tMid = rotJaw(62, 34 - jaw * 8);
      const tBase = rotJaw(20, 52);
      const tgD = `M${P(tBase[0], tBase[1])} Q${P(tMid[0], tMid[1])} ${P(tTip[0], tTip[1])} Q${P(tTip[0] - 12, tTip[1] + 18)} ${P(tBase[0], tBase[1] + 16)} Z`;
      s += `<path d="${tgD}" fill="${C.tongue}" stroke="${C.ink}" stroke-width="1.8" stroke-linejoin="round"/>`;
      s += `<path d="M${P(tBase[0] + 10, tBase[1] + 2)} Q${P(tMid[0], tMid[1] + 6)} ${P(tTip[0] - 8, tTip[1] + 4)}" fill="none" stroke="${C.tongueS}" stroke-width="2.0" stroke-linecap="round"/>`;
      s += `</g>`;
      s += `<path d="${cavD}" fill="none" stroke="${C.ink}" stroke-width="3.0" stroke-linejoin="round"/>`;
    }

    // Articulated Lower Mandible + Lower Sabre-Canines + Premolars + Frost Chin Beard
    s += `<g transform="translate(12, 46) rotate(${f1(jawRot)}) translate(-12, -46)">`;
    // Far-side lower canine (3D depth)
    s += `<path d="M114,52 Q122,38 124,26 Q116,38 108,52 Z" fill="${C.fangS}" stroke="${C.ink}" stroke-width="1.5" stroke-linejoin="round"/>`;
    // Lower incisors
    s += `<path d="M118,52 L123,41 L126,52 Z" fill="${C.fang}" stroke="${C.ink}" stroke-width="1.3"/>`;
    // Jagged lower premolars
    for (const [px, ph] of [[80, 12], [62, 13], [46, 10]]) {
      s += `<path d="M${P(px - 6, 54)} L${P(px + 1, 54 - ph * fScale)} L${P(px + 7, 54)} Z" fill="${C.fang}" stroke="${C.ink}" stroke-width="1.5" stroke-linejoin="round"/>`;
    }
    // Hero near lower sabre-canine
    const lCanH = (20 + jaw * 11) * fScale;
    s += `<path d="M96,54 Q102,${f1(54 - lCanH * 0.56)} 109,${f1(54 - lCanH)} Q108,${f1(54 - lCanH * 0.44)} 108,54 Z" fill="${C.fang}" stroke="${C.ink}" stroke-width="1.9" stroke-linejoin="round"/>`;
    s += `<path d="M101,51 L107,${f1(54 - lCanH * 0.82)}" stroke="${C.fangS}" stroke-width="1.3" opacity="0.65"/>`;

    if (!isDark) {
      // Lower mandible bone-frost chin & sleek dark lower lip + swept-back frost-silver chin beard
      const mandD = `M8,46 Q56,52 118,50 Q124,62 112,72 Q76,78 24,78 Q-8,76 -26,64 Z`;
      s += `<path d="${mandD}" fill="${C.mask}" stroke="${C.ink}" stroke-width="2.8" stroke-linejoin="round"/>`;
      s += `<path d="M18,62 Q68,66 116,58 L112,72 Q68,78 18,76 Z" fill="${C.maskDeep}" opacity="0.72"/>`;
      // Black lower lip rim
      s += `<path d="M14,48 Q64,56 118,51" fill="none" stroke="${C.ink}" stroke-width="4.4" stroke-linecap="round"/>`;
      // Pointed swept-back frost-silver chin beard tuft
      const beardD = `M110,70 Q94,88 76,104 L80,84 Q56,104 34,114 L46,88 Q20,98 2,98 L16,74 Z`;
      s += `<path d="${beardD}" fill="${C.mask}" stroke="${C.ink}" stroke-width="2.4" stroke-linejoin="round"/>`;
      s += `<path d="M104,72 Q72,88 38,108 L46,86 L16,74 Z" fill="${C.maskS}" opacity="0.58"/>`;
    }
    s += `</g>`;

    // Upper Palate Teeth (Hero Upper Sabre-Canine + Far Canine + Incisors + Carnassial Premolars)
    const uCanH = (26 + jaw * 14) * fScale;
    // Far upper canine
    s += `<path d="M${P(116 + snX * 0.5, 40)} Q${P(121 + snX * 0.5, 40 + uCanH * 0.55)} ${P(119 + snX * 0.5, 40 + uCanH * 0.82)} Q${P(125 + snX * 0.5, 40 + uCanH * 0.45)} ${P(124 + snX * 0.5, 40)} Z" fill="${C.fangS}" stroke="${C.ink}" stroke-width="1.5" stroke-linejoin="round"/>`;
    // Upper incisors
    s += `<path d="M${P(122 + snX * 0.5, 40)} L${P(127 + snX * 0.5, 51)} L${P(131 + snX * 0.5, 40)} Z" fill="${C.fang}" stroke="${C.ink}" stroke-width="1.3"/>`;
    // Jagged upper premolars / carnassials
    for (const [px, ph] of [[84, 13], [66, 15], [48, 12]]) {
      s += `<path d="M${P(px - 7, 43)} L${P(px, 43 + ph * fScale)} L${P(px + 7, 43)} Z" fill="${C.fang}" stroke="${C.ink}" stroke-width="1.5" stroke-linejoin="round"/>`;
    }
    // Massive gleaming curved near upper sabre-canine
    const ux = 104 + snX * 0.5;
    s += `<path d="M${P(ux - 7 * fScale, 41)} Q${P(ux - 3, 41 + uCanH * 0.58)} ${P(ux + 2, 41 + uCanH)} Q${P(ux + 9 * fScale, 41 + uCanH * 0.44)} ${P(ux + 7 * fScale, 41)} Z" fill="${C.fang}" stroke="${C.ink}" stroke-width="2.0" stroke-linejoin="round"/>`;
    s += `<path d="M${P(ux + 2, 44)} L${P(ux + 1, 41 + uCanH * 0.84)}" stroke="${C.fangS}" stroke-width="1.4" opacity="0.68"/>`;
  } else if (!isDark) {
    // Closed-mouth SNIFF / STALK lower jaw & pointed swept-back frost chin beard
    const closedJawD = `M10,50 Q66,54 120,52 Q118,68 102,74 Q62,80 12,78 Q-20,76 -36,62 Z`;
    s += `<path d="${closedJawD}" fill="${C.mask}" stroke="${C.ink}" stroke-width="2.8" stroke-linejoin="round"/>`;
    s += `<path d="M12,62 Q64,66 116,58 L104,74 Q58,80 12,76 Z" fill="${C.maskDeep}" opacity="0.74"/>`;
    const beardD = `M104,72 Q88,90 70,104 L76,84 Q52,102 30,112 L42,88 Q16,96 -2,96 L12,74 Z`;
    s += `<path d="${beardD}" fill="${C.mask}" stroke="${C.ink}" stroke-width="2.4" stroke-linejoin="round"/>`;
    s += `<path d="M98,74 Q66,88 34,106 L42,86 L12,74 Z" fill="${C.maskS}" opacity="0.60"/>`;
  }

  // ---- 4. Long Chiseled Bone-White Frost Skull-Mask Profile (fierce lynx/panther feline silhouette!) ----
  if (!isDark) {
    const lipCurl = jaw > 0.25 ? -7 : (expr === "sniff" ? -3 : 0);
    const maskD = `M14,-78 Q42,-78 66,-64 Q76,-34 98,-18 Q116,-6 ${P(134 + snX, 6)} ` +
      `Q${P(140 + snX, 24)} ${P(132 + snX, 42)} Q${P(114 + snX * 0.7, 52 + lipCurl)} ${P(82, 48 + lipCurl * 0.6)} ` +
      `Q50,54 20,46 L-12,56 L-56,42 L-38,18 L-74,0 Q-50,-32 -22,-64 Z`;
    const mcid = uid("ypmk");
    s += `<clipPath id="${mcid}"><path d="${maskD}"/></clipPath>`;
    s += `<path d="${maskD}" fill="${C.mask}"/>`;
    s += `<g clip-path="url(#${mcid})">`;
    // Deep chiseled sunken cheekbone underside & sub-orbital hollow (#7c9ab8)
    s += `<path d="M-76,4 Q-24,18 28,22 Q74,26 126,34 L132,56 L-76,56 Z" fill="${C.maskDeep}" opacity="0.88"/>`;
    s += `<path d="M-46,-26 Q-12,-4 34,8 Q66,14 96,12 L84,32 Q24,34 -56,16 Z" fill="${C.maskS}" opacity="0.72"/>`;
    // Razor bone-white highlight crest (#eef6fd) along overhanging brow, aquiline nasal bridge & upper zygomatic ridge
    s += `<path d="M10,-76 Q42,-76 66,-62 Q78,-34 102,-14 Q118,-4 ${P(132 + snX, 6)} L${P(122 + snX, 12)} Q94,-6 66,-26 Q52,-52 14,-62 Z" fill="${C.maskHi}" opacity="0.94"/>`;
    s += `<path d="M-44,12 Q-6,2 34,4 Q72,14 114,26 L108,34 Q68,24 28,16 Q-8,16 -46,24 Z" fill="${C.maskHi}" opacity="0.82"/>`;
    // Fierce snarl / sniff nasal & brow furrow wrinkles
    s += `<path d="M68,-28 Q80,-24 86,-14 M82,-18 Q94,-14 100,-4 M96,-8 Q108,-4 114,4 ` +
      (snoutPush > 3 ? `M108,0 Q116,4 122,12 ` : "") +
      `M22,-62 Q40,-54 58,-54" fill="none" stroke="${C.maskDeep}" stroke-width="2.6" stroke-linecap="round" opacity="0.92"/>`;
    // Crisp polar ice rim catching top edge of feline nasal bridge
    if (rAmt > 0.01) {
      s += iceRimStroke(`M14,-78 Q42,-76 66,-62 Q78,-34 102,-14 Q118,-4 ${P(132 + snX, 8)}`, rAmt, { w: 5.2, hiW: 2.0, op: 0.78, hiOp: 0.92 });
    }
    s += `</g>`;
    s += furInk(maskD, 3.2, seed + 53);

    // Tense curled upper feline lip line + peeking sabre-canine in closed sniff/stalk mode!
    const lipD = `M12,48 Q46,56 82,48 Q112,50 ${P(132 + snX, 38)}`;
    s += `<path d="${lipD}" fill="none" stroke="${C.ink}" stroke-width="3.6" stroke-linecap="round"/>`;
    if (!jawOpenFlag) {
      // Gleaming curved upper sabre-canine tip peeking wickedly over the closed lower lip!
      const fx0 = 104 + snX * 0.5;
      s += `<path d="M${P(fx0 - 5.5, 46)} Q${P(fx0 - 2, 59)} ${P(fx0 + 2, 70)} Q${P(fx0 + 7, 58)} ${P(fx0 + 6.5, 46)} Z" fill="${C.fang}" stroke="${C.ink}" stroke-width="1.9" stroke-linejoin="round"/>`;
      s += `<path d="M${P(fx0 + 1.5, 49)} L${P(fx0 + 1.5, 65)}" stroke="${C.fangS}" stroke-width="1.2" opacity="0.65"/>`;
    }

    // ---- 5. Flared Wet Black Nostril at [+132, +18] & Sweeping Ice Whiskers ----
    const nx = 132 + snX;
    const ny = 18;
    const noseD = `M${P(nx - 14, ny - 12)} Q${P(nx + 4, ny - 10)} ${P(nx + 6, ny + 2)} Q${P(nx + 4, ny + 14)} ${P(nx - 10, ny + 12)} Q${P(nx - 18, ny + 4)} ${P(nx - 14, ny - 12)} Z`;
    s += `<path d="${noseD}" fill="${C.nose}" stroke="${C.ink}" stroke-width="2.4" stroke-linejoin="round"/>`;
    // Wet glossy nose-bridge sheen
    s += `<path d="M${P(nx - 10, ny - 8)} Q${P(nx - 1, ny - 7)} ${P(nx + 2, ny - 1)}" fill="none" stroke="${C.noseHi}" stroke-width="2.6" stroke-linecap="round" opacity="0.90"/>`;
    // Flared black nostril right at (+132, +18) (flares wider when sniffing!)
    const nRx = snoutPush > 3 ? 5.6 : 4.4;
    const nRy = snoutPush > 3 ? 3.8 : 2.8;
    s += `<ellipse cx="${f1(nx - 2)}" cy="${f1(ny + 2)}" rx="${f1(nRx)}" ry="${f1(nRy)}" transform="rotate(-18 ${P(nx - 2, ny + 2)})" fill="${C.ink}"/>`;
    s += `<path d="M${P(nx - 6, ny - 1)} Q${P(nx - 1, ny - 2)} ${P(nx + 2, ny + 1)}" fill="none" stroke="${C.noseHi}" stroke-width="1.3" stroke-linecap="round" opacity="0.82"/>`;

    // Whisker follicle dots on muzzle pad
    for (const [dx, dy] of [[96, 30], [108, 32], [100, 38], [112, 39], [90, 36]]) {
      s += `<circle cx="${f1(dx + snX * 0.6)}" cy="${f1(dy)}" r="1.9" fill="${C.ink}" opacity="0.74"/>`;
    }
    // Sweeping ice whiskers fanning backward & slightly forward
    const whiskers = [
      [[108, 31], [156, 20], [198, 28]],
      [[110, 37], [160, 38], [202, 54]],
      [[98, 34], [48, 36], [-18, 52]],
      [[94, 40], [42, 48], [-22, 74]],
    ];
    for (const pts of whiskers) {
      const wd = `M${P(pts[0][0] + snX * 0.5, pts[0][1])} Q${P(pts[1][0] + snX * 0.4, pts[1][1])} ${P(pts[2][0] + snX * 0.3, pts[2][1])}`;
      s += `<path d="${wd}" fill="none" stroke="${C.ink}" stroke-width="3.2" stroke-linecap="round" opacity="0.50"/>`;
      s += `<path d="${wd}" fill="none" stroke="${C.glacierHi}" stroke-width="1.6" stroke-linecap="round" opacity="0.92"/>`;
    }
  }

  // ---- 6. Deep Sunken Black Socket & Blazing Slanted Golden-Amber Side-Profile Eye ----
  const topDrop = brow * 8 + squint * 7;
  const botLift = squint * 6;
  if (!isDark) {
    const sockD = `M4,-32 Q28,-54 66,-44 Q78,-26 70,-4 Q46,6 16,-2 Q0,-12 4,-32 Z`;
    s += `<path d="${sockD}" fill="${C.socket}" stroke="${C.ink}" stroke-width="2.4" stroke-linejoin="round"/>`;
  }
  // Soft feathered molten-amber screen eye glow aura (zero hard oval rings!)
  s += eyeScreenGlow(46, -22, isDark ? 56 : 44, isDark ? 32 : 25, isDark ? 34 : 27, isDark ? 20 : 16, { opOuter: 0.24, opMid: 0.28 });
  // Fierce sharp-slanted predatory side-profile almond eye (slashing down-forward toward nasal bridge!)
  const eyeD = `M12,-34 Q40,${f1(-42 + topDrop * 0.78)} 68,${f1(-16 + topDrop * 0.22)} ` +
    `Q44,${f1(0 - botLift)} 12,-34 Z`;
  const ecid = uid("ypey");
  s += `<clipPath id="${ecid}"><path d="${eyeD}"/></clipPath>`;
  s += `<path d="${eyeD}" fill="${C.eyeOuter}"/>`;
  s += `<g clip-path="url(#${ecid})">`;
  s += `<ellipse cx="48" cy="-21" rx="25" ry="16" fill="${C.eyeMid}"/>`;
  s += `<ellipse cx="52" cy="-21" rx="16" ry="11" fill="${C.eyeCore}"/>`;
  s += `<ellipse cx="55" cy="-21" rx="9" ry="7" fill="${C.eyeHot}" opacity="0.94"/>`;
  // Razor vertical black slit positioned forward near the corneal bulge
  const sw = 2.4 + slitW * 8.5;
  const sh = 17 - squint * 3.0;
  const px = 57;
  s += `<path d="M${P(px + 2, -21 - sh)} Q${P(px + sw, -21)} ${P(px - 1.5, -21 + sh)} Q${P(px - sw, -21)} ${P(px + 2, -21 - sh)} Z" fill="${C.slit}"/>`;
  // Bright corneal specular glint
  s += `<circle cx="60.5" cy="-25" r="3.0" fill="#ffffff" opacity="0.98"/>`;
  if (!isDark) {
    s += `<path d="M4,-50 L76,-34 L72,${f1(-24 + topDrop * 0.45)} L4,-38 Z" fill="${C.socket}" opacity="0.56"/>`;
  }
  s += `</g>`;
  s += `<path d="${eyeD}" fill="none" stroke="${C.ink}" stroke-width="2.8" stroke-linejoin="round"/>`;
  // Fierce furrowed overhanging skull brow ridge slashing forward-down
  if (!isDark) {
    s += `<path d="M10,-46 Q38,-54 70,-34" fill="none" stroke="${C.ink}" stroke-width="3.6" stroke-linecap="round"/>`;
  }

  // ---- 7. Anchors, Optional Breath Mist (from Nostril when Sniffing or Mouth when Snarling) & logHead ----
  const noseScreen = toScreen(134, 18, x, y, scale, fx, tilt);
  const mouthScreen = toScreen(112, 48 + jaw * 24, x, y, scale, fx, tilt);
  const eyesScreen = toScreen(48, -24, x, y, scale, fx, tilt);
  const chinLocal = rotJaw(104, 72);
  const jawScreen = toScreen(chinLocal[0], chinLocal[1], x, y, scale, fx, tilt);

  let mistSvg = "";
  if (mist && !isDark) {
    const fromNostril = jaw <= 0.10;
    const mOrigin = fromNostril ? noseScreen : mouthScreen;
    const mScale = fromNostril ? scale * 0.56 : scale * lerp(0.60, 0.92, clamp((jaw - 0.10) / 0.42, 0, 1));
    mistSvg = drawBreathMist(mOrigin[0], mOrigin[1], {
      dir: fx,
      scale: mScale,
      phase: breathPhase,
      opacity: fromNostril ? 0.78 : 0.88,
      rot: tilt,
      seed: seed + 71,
    });
  }

  lastYule.head = [x, y];
  lastYule.nose = noseScreen;
  lastYule.mouth = mouthScreen;
  lastYule.eyes = eyesScreen;

  logHead({
    owner: opts.owner || "yulecat",
    head: [x, y],
    rot: tilt,
    headH: 204 * scale,
    headW: 256 * scale,
    jaw: toScreen(-18, 62, x, y, scale, fx, tilt),
    neckTop: toScreen(-18, 44, x, y, scale, fx, tilt),
    neckBase: toScreen(-36, 162, x, y, scale, fx, tilt),
    k: 1,
    view: "side",
    hidden: !neck || isDark,
  });

  return `<g transform="translate(${P(x, y)}) rotate(${f1(tilt)}) scale(${f1(fx * scale)}, ${f1(scale)})">${s}</g>${mistSvg}`;
}

// =========================================================================
// EXPORT 3: drawYuleCatHead — Hero Sculpted Frost-Mask Feline Head
// Expressions: 'snarl' | 'grin' | 'sniff' | 'hiss' | 'recoil' | 'stalk' | 'roar' | 'darkEyes'
// Set opts.profile = true for dedicated predatory side-profile snout macro (S11)
// =========================================================================
export function drawYuleCatHead(opts = {}) {
  if (opts.profile) return drawYuleCatHeadProfile(opts);
  const {
    x = 540,
    y = 960,
    scale = 1,
    yaw = 0,          // -1..1 head turn perspective shift
    tilt = 0,         // deg rotation
    expr = "snarl",
    eyeSlit = 0.20,   // 0.08 razor needle .. 0.65 wide dilated
    jawOpen = null,   // null = automatic from expr; 0..1 override
    breathPhase = 0,
    facing = -1,      // -1 facing left-front, +1 facing right-front
    neck = true,
    bust = true,      // full shaggy neck + sweeping feline shoulders when neck !== false
    mist = false,
    rim = 0.85,
    seed = 1,
  } = opts;

  const isDark = expr === "darkEyes";
  const exprDefaults = {
    snarl: { jaw: 0.48, brow: 0.78, earPin: 0.20, squint: 0.16, grin: 0.15, snoutPush: 0 },
    grin: { jaw: 0.24, brow: 0.42, earPin: 0.04, squint: 0.46, grin: 1.00, snoutPush: -4 },
    sniff: { jaw: 0.00, brow: 0.96, earPin: 0.14, squint: 0.52, grin: 0.00, snoutPush: 10 },
    hiss: { jaw: 0.84, brow: 0.90, earPin: 0.74, squint: 0.08, grin: 0.08, snoutPush: 0 },
    recoil: { jaw: 0.72, brow: 0.68, earPin: 0.84, squint: 0.02, grin: 0.00, snoutPush: -4 },
    stalk: { jaw: 0.12, brow: 0.72, earPin: 0.26, squint: 0.34, grin: 0.22, snoutPush: 4 },
    roar: { jaw: 0.96, brow: 0.94, earPin: 0.62, squint: 0.06, grin: 0.00, snoutPush: 0 },
    darkEyes: { jaw: 0.68, brow: 0.84, earPin: 0.20, squint: 0.12, grin: 0.10, snoutPush: 0 },
  };
  const cfg = exprDefaults[expr] || exprDefaults.snarl;
  const jaw = clamp(jawOpen !== null ? jawOpen : cfg.jaw, 0, 1);
  const brow = cfg.brow;
  const earPin = cfg.earPin;
  const squint = cfg.squint;
  const grin = cfg.grin;
  const snoutPush = cfg.snoutPush || 0;
  const slitW = clamp(eyeSlit, 0.08, 0.72);
  const yShift = clamp(yaw, -1, 1) * 20;
  const fx = facing >= 0 ? 1 : -1;
  const rAmt = clamp(rim, 0, 1.2);
  const darkRimOp = clamp(0.72 * (rAmt / 0.85), 0, 0.94);

  let s = "";

  // ---- 0. Attached shaggy neck, sweeping feline shoulder bust & organic feathered frost-silver chest ruff ----
  if (neck && !isDark) {
    if (bust) {
      // Broad dark sloping feline neck & upper shoulders (+360..+520 local px, ±298 px wide) — NEVER a flat chopped neck!
      const bustPts = [
        [-94, 52], [-134, 108], [-204, 166], [-274, 248], [-298, 368], [-286, 488],
        [-198, 514], [-96, 496], [0, 522], [96, 496], [198, 514],
        [286, 488], [298, 368], [274, 248], [204, 166], [134, 108], [94, 52],
      ];
      const bustD = shaggyPath(bustPts, {
        amp: 13, step: 28, seed: seed + 5, sweepY: 0.42,
        skipFn: (_mx, my) => my < 74,
      });
      const bcid = uid("ybst");
      s += `<clipPath id="${bcid}"><path d="${bustD}"/></clipPath>`;
      s += `<path d="${bustD}" fill="${C.pelt}"/>`;
      s += `<g clip-path="url(#${bcid})">`;
      // Broad moonlit slate feline shoulder deltoids framing deep hollow chest
      s += `<path d="M-304,390 Q-276,222 -140,118 L-74,158 Q-154,264 -176,472 L-304,492 Z" fill="${C.peltMid}" opacity="0.78"/>`;
      s += `<path d="M304,390 Q276,222 140,118 L74,158 Q154,264 176,472 L304,492 Z" fill="${C.peltMid}" opacity="0.78"/>`;
      // Deep hollow sternal shadow beneath ruff
      s += `<path d="M-112,138 Q0,174 112,138 L142,526 L-142,526 Z" fill="${C.peltDeep}" opacity="0.82"/>`;
      // Sculpted moonlit shoulder ridge highlights & crisp directional polar ice rim
      s += `<path d="M-266,258 Q-204,174 -126,118 M266,258 Q204,174 126,118" fill="none" stroke="${C.peltHi}" stroke-width="5.6" stroke-linecap="round" opacity="0.46"/>`;
      if (rAmt > 0.01) {
        s += iceRimStroke(`M-282,272 Q-214,170 -126,102`, rAmt, { w: 10.2, hiW: 3.4, op: 0.88, hiOp: 0.96 });
        s += iceRimStroke(`M282,272 Q214,170 126,102`, rAmt, { w: 10.2, hiW: 3.4, op: 0.88, hiOp: 0.96 });
      }
      // Subtle diagonal gaunt rib/pectoral shadows on lower chest
      s += `<path d="M-86,274 Q-42,294 -12,324 M-96,326 Q-46,348 -14,380 M86,274 Q42,294 12,324 M96,326 Q46,348 14,380" fill="none" stroke="${C.rib}" stroke-width="4.2" stroke-linecap="round" opacity="0.34"/>`;
      // Branching fractured-ice glacier veins across both sloping shoulders
      s += drawGlacierVeins([
        { pts: [[-244, 246], [-186, 184], [-134, 214], [-104, 294]] },
        { pts: [[-186, 184], [-152, 134]], sub: true },
        { pts: [[-134, 214], [-178, 266], [-212, 314]], sub: true },
        { pts: [[244, 246], [186, 184], [134, 214], [104, 294]] },
        { pts: [[186, 184], [152, 134]], sub: true },
        { pts: [[134, 214], [178, 266], [212, 314]], sub: true },
      ], { w: 3.2, opacity: 0.88, seed: seed + 9 });
      s += furTicks([
        [-214, 224, 0.72, 24], [-186, 202, 0.64, 22], [-238, 286, 0.85, 22],
        [214, 224, 2.42, 24], [186, 202, 2.50, 22], [238, 286, 2.29, 22],
      ], C.peltHi, 2.2, 0.48);
      s += `</g>`;
      s += furInk(bustD, 4.0, seed + 7);
      // Frost-tipped dorsal/shoulder fur spikes cresting upward & outward along sloping shoulders
      s += drawDorsalSpikes([[-262, 240], [-198, 162], [-118, 102]], { height: 28, count: 6, sweep: -0.58, seed: seed + 11, side: 1, rim: rAmt });
      s += drawDorsalSpikes([[118, 102], [198, 162], [262, 240]], { height: 28, count: 6, sweep: 0.58, seed: seed + 13, side: 1, rim: rAmt });
      // Lush layered frost-silver chest ruff cascading across dark feline shoulders
      s += drawFrostRuff(0, 146, { width: 152, length: 76, count: 7, seed: seed + 15 });
      s += drawFrostRuff(0, 102, { width: 218, length: 94, count: 11, seed: seed + 3 });
    } else {
      const neckPts = [[-94, 54], [-112, 134], [-128, 214], [-64, 232], [0, 220], [64, 232], [128, 214], [112, 134], [94, 54]];
      const neckD = shaggyPath(neckPts, { amp: 9, step: 24, seed: seed + 5, sweepY: 0.4 });
      s += `<path d="${neckD}" fill="${C.pelt}" stroke="${C.ink}" stroke-width="3.6"/>`;
      s += drawFrostRuff(0, 96, { width: 176, length: 74, count: 9, seed: seed + 3 });
    }
  }

  // ---- 1. Tall sharp lynx/feline ears (sweep back sharply with earPin!) ----
  if (!isDark) {
    const drawEar = (side) => {
      const pinRot = side * earPin * 38;
      const ex = side * 66 + yShift * 0.35;
      const ey = -78 + earPin * 18;
      const outerD = `M${P(0, 18)} C${P(side * 16, -24)} ${P(side * 40, -78)} ${P(side * 58, -122)} ` +
        `C${P(side * 68, -72)} ${P(side * 60, -14)} ${P(side * 40, 36)} Z`;
      const innerD = `M${P(side * 10, 14)} C${P(side * 22, -20)} ${P(side * 38, -58)} ${P(side * 48, -92)} ` +
        `C${P(side * 50, -52)} ${P(side * 44, -8)} ${P(side * 28, 26)} Z`;
      const frostTuft = `M${P(side * 14, 12)} L${P(side * 30, -4)} L${P(side * 20, -16)} L${P(side * 36, -28)} L${P(side * 26, -40)} L${P(side * 40, -48)} L${P(side * 22, -8)} Z`;
      const ecid = uid("yer");
      const earRimD = `M${P(side * 4, 14)} C${P(side * 18, -26)} ${P(side * 40, -78)} ${P(side * 58, -122)} C${P(side * 66, -74)} ${P(side * 60, -22)} ${P(side * 46, 22)}`;
      return `<g transform="translate(${P(ex, ey)}) rotate(${f1(pinRot)})">` +
        `<clipPath id="${ecid}"><path d="${outerD}"/></clipPath>` +
        `<path d="${outerD}" fill="${C.pelt}"/>` +
        `<g clip-path="url(#${ecid})">` +
        `<path d="${innerD}" fill="${C.earIn}"/>` +
        `<path d="M${P(side * 14, 10)} Q${P(side * 34, -34)} ${P(side * 46, -84)} Q${P(side * 32, -24)} ${P(side * 26, 22)} Z" fill="${C.earInDeep}" opacity="0.72"/>` +
        `<path d="${frostTuft}" fill="${C.ruff}" opacity="0.92"/>` +
        (rAmt > 0.01 ? iceRimStroke(earRimD, rAmt, { w: 8.2, hiW: 2.8, op: 0.88, hiOp: 0.96 }) : "") +
        `</g>` +
        `<path d="M${P(side * 54, -114)} L${P(side * 70, -138)} L${P(side * 61, -106)} Z" fill="${C.pelt}" stroke="${C.ink}" stroke-width="2.2" stroke-linejoin="round"/>` +
        furInk(outerD, 3.4, seed + (side < 0 ? 11 : 17)) +
        `</g>`;
    };
    s += drawEar(-1);
    s += drawEar(1);
  }

  // ---- 2. Gaunt jagged jet-black feline cranium & flared lynx cheek ruffs ----
  const cheekFlare = grin * 12;
  const skullPts = [
    [-76, -86], [-32, -106], [0, -100], [32, -106], [76, -86],
    [116 + cheekFlare, -30], [142 + cheekFlare, 12], [112, 46], [74, 70],
    [36, 94 + jaw * 34], [0, 112 + jaw * 38], [-36, 94 + jaw * 34],
    [-74, 70], [-112, 46], [-142 - cheekFlare, 12], [-116 - cheekFlare, -30],
  ];
  const skullD = shaggyPath(skullPts, {
    amp: 14, step: 25, seed: seed + 23, sweepY: 0.28,
    skipFn: (mx, my) => my < -92 && Math.abs(mx) < 42,
  });

  if (!isDark) {
    const hcid = uid("yhd");
    s += `<clipPath id="${hcid}"><path d="${skullD}"/></clipPath>`;
    s += `<path d="${skullD}" fill="${C.pelt}"/>`;
    s += `<g clip-path="url(#${hcid})">`;
    s += `<path d="M-86,-108 Q0,-72 86,-108 L146,16 L76,78 L-76,78 L-146,16 Z" fill="${C.peltMid}" opacity="0.48"/>`;
    // Subtle frost-frosted tips along lower lynx cheek locks
    s += `<path d="M-148,18 L-104,-4 L-114,24 L-82,48 L-128,58 Z" fill="${C.ruffS}" opacity="0.54"/>`;
    s += `<path d="M148,18 L104,-4 L114,24 L82,48 L128,58 Z" fill="${C.ruffS}" opacity="0.54"/>`;
    if (rAmt > 0.01) {
      // Crisp polar ice crown & flared lynx cheek-ruff rim clipped cleanly inside skull silhouette
      s += iceRimStroke(`M${P(-140 - cheekFlare, 12)} Q${P(-114 - cheekFlare, -32)} -76,-86 Q-32,-106 0,-100 Q32,-106 76,-86 Q${P(114 + cheekFlare, -32)} ${P(140 + cheekFlare, 12)}`, rAmt, { w: 9.2, hiW: 3.0, op: 0.88, hiOp: 0.96 });
    }
    s += `</g>`;
    s += furInk(skullD, 3.8, seed + 29);

    // Sweeping white glacier-vein crown horns framing widow's peak
    s += drawGlacierVeins([
      { pts: [[yShift * 0.4, -76], [-18 + yShift * 0.4, -92], [-44 + yShift * 0.3, -84], [-60 + yShift * 0.2, -96]] },
      { pts: [[yShift * 0.4, -76], [18 + yShift * 0.4, -92], [44 + yShift * 0.3, -84], [60 + yShift * 0.2, -96]] },
      { pts: [[-18 + yShift * 0.4, -92], [-28 + yShift * 0.4, -104]], sub: true },
      { pts: [[18 + yShift * 0.4, -92], [28 + yShift * 0.4, -104]], sub: true },
    ], { w: 2.6, glow: false, seed: seed + 31 });
  } else {
    // Organic shadowy pointed-ear feline head + jagged frost-ruff silhouette (dark charcoal-indigo #0d0f1a, NO flat circle!)
    const drawDarkEar = (side) => {
      const pinRot = side * earPin * 34;
      const ex = side * 66 + yShift * 0.35;
      const ey = -78 + earPin * 16;
      const outerD = `M${P(0, 18)} C${P(side * 16, -24)} ${P(side * 40, -78)} ${P(side * 58, -122)} ` +
        `C${P(side * 68, -72)} ${P(side * 60, -14)} ${P(side * 40, 36)} Z`;
      const rimD = `M${P(side * 8, -4)} C${P(side * 24, -46)} ${P(side * 42, -88)} ${P(side * 58, -122)} C${P(side * 64, -84)} ${P(side * 60, -34)} ${P(side * 46, 16)}`;
      return `<g transform="translate(${P(ex, ey)}) rotate(${f1(pinRot)})">` +
        `<path d="${outerD}" fill="#0d0f1a" stroke="#06070d" stroke-width="2.6" stroke-linejoin="round"/>` +
        `<path d="M${P(side * 54, -114)} L${P(side * 70, -138)} L${P(side * 61, -106)} Z" fill="#0d0f1a" stroke="#06070d" stroke-width="2.0" stroke-linejoin="round"/>` +
        (rAmt > 0.01
          ? `<path d="${rimD}" fill="none" stroke="${C.darkRim}" stroke-width="3.6" stroke-linecap="round" opacity="${f1(darkRimOp)}"/>` +
            `<path d="M${P(side * 34, -68)} Q${P(side * 48, -96)} ${P(side * 58, -122)}" fill="none" stroke="${C.iceRim}" stroke-width="1.6" stroke-linecap="round" opacity="${f1(clamp(darkRimOp * 0.72, 0, 0.8))}"/>`
          : "") +
        `</g>`;
    };
    // Ragged shadowy shoulder & lower frost-ruff silhouette melting organically down behind sills/darkness (zero circle or flat edge!)
    const darkRuffPts = [
      [-118, 34], [-154, 92], [-194, 174], [-212, 272], [-164, 322], [-108, 294], [-60, 336],
      [-16, 302], [18, 338], [66, 296], [116, 332], [170, 316], [212, 272], [194, 174], [154, 92], [118, 34],
    ];
    const darkRuffD = shaggyPath(darkRuffPts, {
      amp: 14, step: 26, seed: seed + 19, sweepY: 0.45,
      skipFn: (_mx, my) => my < 54,
    });
    s += `<path d="${darkRuffD}" fill="#0d0f1a" opacity="0.94"/>`;
    if (rAmt > 0.01) {
      // Clipped moonlit indigo-cyan rim (#6ea8e8 @ 0.72) hugging exact organic shaggy shoulders!
      const drcid = uid("ydrf");
      s += `<clipPath id="${drcid}"><path d="${darkRuffD}"/></clipPath>`;
      s += `<g clip-path="url(#${drcid})">` +
        `<path d="${darkRuffD}" fill="none" stroke="${C.darkRim}" stroke-width="5.6" stroke-linejoin="round" opacity="${f1(clamp(darkRimOp * 0.85, 0, 0.85))}"/>` +
        `<rect x="-240" y="180" width="480" height="200" fill="#0d0f1a" opacity="0.88"/>` +
        `</g>`;
    }
    s += drawDarkEar(-1);
    s += drawDarkEar(1);
    // Shaggy jagged cranium & flared lynx cheek spikes in dark charcoal-indigo with pitch-black inner core
    const dscid = uid("ydsk");
    s += `<clipPath id="${dscid}"><path d="${skullD}"/></clipPath>`;
    s += `<path d="${skullD}" fill="#0d0f1a" stroke="#06070d" stroke-width="2.8" stroke-linejoin="round"/>`;
    s += `<g clip-path="url(#${dscid})">`;
    s += `<path d="M-84,-76 Q0,-92 84,-76 L108,16 L58,76 L-58,76 L-108,16 Z" fill="#06070d" opacity="0.88"/>`;
    // Boosted moonlit indigo-cyan rim edge (#6ea8e8 @ 0.72) following EVERY shaggy fur spike around upper crown & lynx cheeks!
    if (rAmt > 0.01) {
      s += `<path d="${skullD}" fill="none" stroke="${C.darkRim}" stroke-width="6.4" stroke-linejoin="round" opacity="${f1(darkRimOp)}"/>`;
      s += `<rect x="-180" y="34" width="360" height="140" fill="#0d0f1a" opacity="0.84"/>`;
    }
    s += `</g>`;
    // Delicate eerie glacier brow & nose-bridge fissure hints
    s += drawGlacierVeins([
      { pts: [[-24 + yShift, -48], [-44 + yShift, -72], [-64 + yShift, -86]], sub: true },
      { pts: [[24 + yShift, -48], [44 + yShift, -72], [64 + yShift, -86]], sub: true },
      { pts: [[-12 + yShift, -4], [-18 + yShift, 22], [-34 + yShift, 38]], sub: true },
      { pts: [[12 + yShift, -4], [18 + yShift, 22], [34 + yShift, 38]], sub: true },
    ], { w: 2.0, opacity: 0.65, glow: false, seed: seed + 35 });
  }

  // ---- 3. Sculpted Pale Ice-Bone Frost Mask (skull-like brow, chiseled cheekbones, muzzle pads) ----
  const browDrop = brow * 14;
  const mx = yShift;
  if (!isDark) {
    const chLift = grin * 10;
    const maskD = `M${P(mx, -72)} ` +
      `L${P(mx - 26, -84)} Q${P(mx - 64, -74)} ${P(mx - 88, -42)} ` +
      `L${P(mx - 74, -18)} L${P(mx - 98 - cheekFlare * 0.4, 8 - chLift)} Q${P(mx - 76, 36 - chLift * 0.6)} ${P(mx - 44, 42 + snoutPush * 0.4)} ` +
      `Q${P(mx - 50, 62 + snoutPush * 0.5)} ${P(mx - 30, 68 + snoutPush * 0.5)} L${P(mx, 62 + snoutPush * 0.5)} ` +
      `L${P(mx + 30, 68 + snoutPush * 0.5)} Q${P(mx + 50, 62 + snoutPush * 0.5)} ${P(mx + 44, 42 + snoutPush * 0.4)} ` +
      `Q${P(mx + 76, 36 - chLift * 0.6)} ${P(mx + 98 + cheekFlare * 0.4, 8 - chLift)} L${P(mx + 74, -18)} ` +
      `L${P(mx + 88, -42)} Q${P(mx + 64, -74)} ${P(mx + 26, -84)} Z`;

    const mcid = uid("ymsk");
    s += `<clipPath id="${mcid}"><path d="${maskD}"/></clipPath>`;
    s += `<path d="${maskD}" fill="${C.mask}"/>`;
    s += `<g clip-path="url(#${mcid})">`;
    // Sculpted chiseled cheekbone underside & deep sunken hollows (#7c9ab8) for instant skull-mask read at thumbnail scale
    s += `<path d="M${P(mx - 104, 6 - chLift)} Q${P(mx - 66, 24 - chLift * 0.5)} ${P(mx - 38, 32)} L${P(mx - 44, 60)} L${P(mx - 104, 48)} Z" fill="${C.maskDeep}" opacity="0.92"/>`;
    s += `<path d="M${P(mx + 104, 6 - chLift)} Q${P(mx + 66, 24 - chLift * 0.5)} ${P(mx + 38, 32)} L${P(mx + 44, 60)} L${P(mx + 104, 48)} Z" fill="${C.maskDeep}" opacity="0.92"/>`;
    // Deep sunken nasal bridge contour walls (#7c9ab8)
    s += `<path d="M${P(mx - 17, -46)} L${P(mx - 22, 24)} L${P(mx - 8, 28)} L${P(mx - 6, -34)} Z" fill="${C.maskDeep}" opacity="0.86"/>`;
    s += `<path d="M${P(mx + 17, -46)} L${P(mx + 22, 24)} L${P(mx + 8, 28)} L${P(mx + 6, -34)} Z" fill="${C.maskDeep}" opacity="0.86"/>`;
    // Razor bone-white highlight crest (#eef6fd) along brow arch, nasal bridge & prominent sculpted cheek ridges!
    s += `<path d="M${P(mx - 28, -80)} L${P(mx, -64)} L${P(mx + 28, -80)} L${P(mx + 12, -44)} L${P(mx + 7, 22 + snoutPush * 0.4)} L${P(mx - 7, 22 + snoutPush * 0.4)} L${P(mx - 12, -44)} Z" fill="${C.maskHi}" opacity="0.94"/>`;
    s += `<path d="M${P(mx - 88, -42)} Q${P(mx - 60, -70)} ${P(mx - 24, -78)} L${P(mx - 28, -68)} Q${P(mx - 58, -60)} ${P(mx - 80, -34)} Z" fill="${C.maskHi}" opacity="0.86"/>`;
    s += `<path d="M${P(mx + 88, -42)} Q${P(mx + 60, -70)} ${P(mx + 24, -78)} L${P(mx + 28, -68)} Q${P(mx + 58, -60)} ${P(mx + 80, -34)} Z" fill="${C.maskHi}" opacity="0.86"/>`;
    s += `<path d="M${P(mx - 92 - cheekFlare * 0.3, 6 - chLift)} Q${P(mx - 68, 18 - chLift * 0.6)} ${P(mx - 36, 26)} L${P(mx - 42, 34)} Q${P(mx - 72, 26 - chLift * 0.6)} ${P(mx - 94 - cheekFlare * 0.3, 14 - chLift)} Z" fill="${C.maskHi}" opacity="0.88"/>`;
    s += `<path d="M${P(mx + 92 + cheekFlare * 0.3, 6 - chLift)} Q${P(mx + 68, 18 - chLift * 0.6)} ${P(mx + 36, 26)} L${P(mx + 42, 34)} Q${P(mx + 72, 26 - chLift * 0.6)} ${P(mx + 94 + cheekFlare * 0.3, 14 - chLift)} Z" fill="${C.maskHi}" opacity="0.88"/>`;
    // Snarl / sniff nasal & brow furrow wrinkles
    s += `<path d="M${P(mx - 16, -54 + browDrop * 0.4)} Q${P(mx - 6, -42 + browDrop * 0.5)} ${P(mx - 4, -20)} ` +
      `M${P(mx + 16, -54 + browDrop * 0.4)} Q${P(mx + 6, -42 + browDrop * 0.5)} ${P(mx + 4, -20)} ` +
      `M${P(mx - 11, -12 + snoutPush * 0.2)} Q${P(mx, -6 + snoutPush * 0.2)} ${P(mx + 11, -12 + snoutPush * 0.2)} ` +
      `M${P(mx - 14, -1 + snoutPush * 0.3)} Q${P(mx, 5 + snoutPush * 0.3)} ${P(mx + 14, -1 + snoutPush * 0.3)} ` +
      (snoutPush > 4 ? `M${P(mx - 16, 10)} Q${P(mx, 16)} ${P(mx + 16, 10)}` : "") +
      `" fill="none" stroke="${C.maskDeep}" stroke-width="2.5" stroke-linecap="round" opacity="0.86"/>`;
    s += `</g>`;
    s += furInk(maskD, 3.0, seed + 37);
  }

  // ---- 4. Deep Sunken Black Eye Sockets + Blazing Molten-Amber Slit-Pupil Eyes ----
  const drawEye = (side) => {
    const ex = mx + side * (isDark ? 48 : 44);
    const ey = isDark ? -24 : -20;
    const eScale = isDark ? 1.24 : 1.0;
    const outX = side * 32 * eScale;
    const inX = -side * 24 * eScale;
    const topDrop = (browDrop * 0.62 + squint * 11) * eScale;
    const botLift = (squint * 9 + grin * 8) * eScale;

    let es = "";
    if (!isDark) {
      const sockD = `M${P(ex + inX, ey + 6 + topDrop * 0.4)} ` +
        `Q${P(ex + side * 4, ey - 25 + topDrop * 0.5)} ${P(ex + outX + side * 8, ey - 18)} ` +
        `Q${P(ex + outX + side * 6, ey + 14)} ${P(ex + side * 6, ey + 25 - botLift * 0.35)} ` +
        `Q${P(ex + inX - side * 4, ey + 20)} ${P(ex + inX, ey + 6 + topDrop * 0.4)} Z`;
      es += `<path d="${sockD}" fill="${C.socket}" stroke="${C.ink}" stroke-width="2.4" stroke-linejoin="round"/>`;
    }

    // Soft feathered molten-amber screen eye glow aura burning unmistakably through blizzard snow & frosted panes!
    es += eyeScreenGlow(ex + side * 4, ey + 2, isDark ? 62 : 46, isDark ? 36 : 28, isDark ? 38 : 28, isDark ? 22 : 17, { opOuter: 0.24, opMid: 0.28 });

    // Sharp slanted predatory almond eye
    const eyeD = `M${P(ex + inX + side * 4, ey + 6 + topDrop * 0.25)} ` +
      `Q${P(ex + side * 4, ey - 17 * eScale + topDrop * 0.72)} ${P(ex + outX - side * 2, ey - 13 * eScale + topDrop * 0.2)} ` +
      `Q${P(ex + side * 10, ey + 19 * eScale - botLift)} ${P(ex + inX + side * 4, ey + 6 + topDrop * 0.25)} Z`;

    const ecid = uid("yey");
    es += `<clipPath id="${ecid}"><path d="${eyeD}"/></clipPath>`;
    es += `<path d="${eyeD}" fill="${C.eyeOuter}"/>`;
    es += `<g clip-path="url(#${ecid})">`;
    es += `<ellipse cx="${f1(ex + side * 3)}" cy="${f1(ey + 2)}" rx="${f1(20 * eScale)}" ry="${f1(14 * eScale)}" fill="${C.eyeMid}"/>`;
    es += `<ellipse cx="${f1(ex + side * 3)}" cy="${f1(ey + 2)}" rx="${f1(13 * eScale)}" ry="${f1(10 * eScale)}" fill="${C.eyeCore}"/>`;
    es += `<ellipse cx="${f1(ex + side * 3)}" cy="${f1(ey + 2)}" rx="${f1(7 * eScale)}" ry="${f1(6.5 * eScale)}" fill="${C.eyeHot}" opacity="0.90"/>`;
    const sw = (2.4 + slitW * 9.5) * eScale;
    const sh = (16 - squint * 4) * eScale;
    const px = ex + side * 3 + yShift * 0.14;
    const slitD = `M${P(px, ey + 2 - sh)} Q${P(px + sw, ey + 2)} ${P(px, ey + 2 + sh)} Q${P(px - sw, ey + 2)} ${P(px, ey + 2 - sh)} Z`;
    es += `<path d="${slitD}" fill="${C.slit}"/>`;
    es += `<circle cx="${f1(px - side * 4.5 * eScale)}" cy="${f1(ey - 2.5 * eScale)}" r="${f1(2.6 * eScale)}" fill="#ffffff" opacity="0.96"/>`;
    if (!isDark) {
      es += `<path d="M${P(ex - 38, ey - 24)} L${P(ex + 38, ey - 24)} L${P(ex + 38, ey - 6 + topDrop * 0.55)} L${P(ex - 38, ey - 6 + topDrop * 0.55)} Z" fill="${C.socket}" opacity="0.56"/>`;
    }
    es += `</g>`;
    es += `<path d="${eyeD}" fill="none" stroke="${C.ink}" stroke-width="2.5" stroke-linejoin="round"/>`;
    return es;
  };
  s += drawEye(-1);
  s += drawEye(1);

  // ---- 5. Articulated Jaws, Fangs, Tongue & Pointed Frost Chin Beard ----
  const mouthY = 58 + snoutPush * 0.5;
  const gapeH = 10 + jaw * 58;
  const jawY = mouthY + gapeH;
  const mouthW = 36 + jaw * 14 + grin * 22;

  if (!isDark) {
    // Organic pointed frost-silver chin beard tuft
    const chinD = `M${P(mx - 36, jawY - 8)} Q${P(mx - 28, jawY + 14)} ${P(mx - 22, jawY + 26)} L${P(mx - 10, jawY + 14)} ` +
      `Q${P(mx - 4, jawY + 32)} ${P(mx, jawY + 44)} Q${P(mx + 4, jawY + 32)} ${P(mx + 10, jawY + 14)} ` +
      `L${P(mx + 22, jawY + 26)} Q${P(mx + 28, jawY + 14)} ${P(mx + 36, jawY - 8)} Z`;
    s += `<path d="${chinD}" fill="${C.mask}" stroke="${C.ink}" stroke-width="2.6" stroke-linejoin="round"/>`;
    s += `<path d="M${P(mx - 30, jawY - 4)} L${P(mx - 18, jawY + 20)} L${P(mx, jawY + 38)} L${P(mx, jawY - 4)} Z" fill="${C.maskS}" opacity="0.64"/>`;
  }

  // Open mouth OR wicked Cheshire grin OR tight suspicious sniff
  if (jaw > 0.06 || grin > 0.25) {
    const cornerLift = grin * 18;
    const cavD = `M${P(mx - mouthW, mouthY + 2 - cornerLift)} ` +
      `Q${P(mx, mouthY - 8 - jaw * 6)} ${P(mx + mouthW, mouthY + 2 - cornerLift)} ` +
      `Q${P(mx + mouthW * 0.78, jawY + 6 - cornerLift * 0.4)} ${P(mx, jawY + 10)} ` +
      `Q${P(mx - mouthW * 0.78, jawY + 6 - cornerLift * 0.4)} ${P(mx - mouthW, mouthY + 2 - cornerLift)} Z`;

    if (!isDark) {
      const mcid = uid("ymth");
      s += `<clipPath id="${mcid}"><path d="${cavD}"/></clipPath>`;
      s += `<path d="${cavD}" fill="${C.mouth}"/>`;
      s += `<g clip-path="url(#${mcid})">`;
      s += `<ellipse cx="${f1(mx)}" cy="${f1(mouthY + gapeH * 0.45)}" rx="${f1(mouthW * 0.62)}" ry="${f1(gapeH * 0.42)}" fill="${C.throat}"/>`;
      if (jaw > 0.36) {
        const tgD = `M${P(mx - 20, jawY + 8)} Q${P(mx - 16, mouthY + gapeH * 0.54)} ${P(mx, mouthY + gapeH * 0.58)} ` +
          `Q${P(mx + 16, mouthY + gapeH * 0.54)} ${P(mx + 20, jawY + 8)} Z`;
        s += `<path d="${tgD}" fill="${C.tongue}" stroke="${C.ink}" stroke-width="1.8"/>`;
        s += `<path d="M${P(mx, mouthY + gapeH * 0.62)} L${P(mx, jawY + 4)}" stroke="${C.tongueS}" stroke-width="2" stroke-linecap="round"/>`;
      }
      s += `</g>`;
      s += `<path d="${cavD}" fill="none" stroke="${C.ink}" stroke-width="3.2" stroke-linejoin="round"/>`;
    }

    // Gleaming razor fangs (extra bold & terrifying in darkEyes & roar!)
    const fScale = isDark ? 1.22 : 1.0;
    const uCanLen = (19 + jaw * 14) * fScale;
    const lCanLen = (14 + jaw * 12) * fScale;
    const fCol = C.fang;
    // Upper incisors
    for (let i = -1.5; i <= 1.5; i += 1) {
      const ix = mx + i * 7.8 * fScale;
      const iy = mouthY - 2;
      s += `<path d="M${P(ix - 3.2, iy)} L${P(ix, iy + (8.5 + jaw * 2.5) * fScale)} L${P(ix + 3.2, iy)} Z" fill="${fCol}" stroke="${C.ink}" stroke-width="1.4" stroke-linejoin="round"/>`;
    }
    // Lower incisors
    if (jaw > 0.16) {
      for (let i = -1.5; i <= 1.5; i += 1) {
        const ix = mx + i * 6.8 * fScale;
        const iy = jawY + 4;
        s += `<path d="M${P(ix - 2.8, iy)} L${P(ix, iy - (7.5 + jaw * 2.5) * fScale)} L${P(ix + 2.8, iy)} Z" fill="${fCol}" stroke="${C.ink}" stroke-width="1.3" stroke-linejoin="round"/>`;
      }
    }
    // Side jagged teeth on wide grin / roar / hiss
    if (jaw > 0.42 || grin > 0.5) {
      [-1, 1].forEach((sd) => {
        s += `<path d="M${P(mx + sd * 32, mouthY + 2 - cornerLift * 0.45)} L${P(mx + sd * 36, mouthY + 13 - cornerLift * 0.35)} L${P(mx + sd * 41, mouthY + 2 - cornerLift * 0.55)} Z" fill="${fCol}" stroke="${C.ink}" stroke-width="1.4"/>`;
        if (jaw > 0.42) {
          s += `<path d="M${P(mx + sd * 27, jawY)} L${P(mx + sd * 32, jawY - 11)} L${P(mx + sd * 36, jawY - 1)} Z" fill="${fCol}" stroke="${C.ink}" stroke-width="1.4"/>`;
        }
      });
    }
    // Hero upper canines
    [-1, 1].forEach((sd) => {
      const cx = mx + sd * 24 * fScale;
      const cy = mouthY - 2;
      const fangD = `M${P(cx - sd * 5.8 * fScale, cy)} Q${P(cx - sd * 3, cy + uCanLen * 0.55)} ${P(cx - sd * 1.5, cy + uCanLen)} ` +
        `Q${P(cx + sd * 5.2 * fScale, cy + uCanLen * 0.45)} ${P(cx + sd * 5.8 * fScale, cy)} Z`;
      s += `<path d="${fangD}" fill="${fCol}" stroke="${C.ink}" stroke-width="1.9" stroke-linejoin="round"/>`;
      s += `<path d="M${P(cx + sd * 1.2, cy + 2)} L${P(cx - sd * 1, cy + uCanLen * 0.84)}" stroke="${C.fangS}" stroke-width="1.4" opacity="0.65"/>`;
    });
    // Hero lower canines
    if (jaw > 0.14) {
      [-1, 1].forEach((sd) => {
        const cx = mx + sd * 19 * fScale;
        const cy = jawY + 4;
        const lFangD = `M${P(cx - sd * 4.8 * fScale, cy)} Q${P(cx - sd * 1.5, cy - lCanLen * 0.55)} ${P(cx + sd * 1.5, cy - lCanLen)} ` +
          `Q${P(cx + sd * 5 * fScale, cy - lCanLen * 0.45)} ${P(cx + sd * 4.8 * fScale, cy)} Z`;
        s += `<path d="${lFangD}" fill="${fCol}" stroke="${C.ink}" stroke-width="1.7" stroke-linejoin="round"/>`;
      });
    }
  } else if (!isDark) {
    // Suspicious closed-mouth SNIFF / STALK expression (tight furrowed feline lips + subtle canine tip)
    s += `<path d="M${P(mx - 36, mouthY + 2)} Q${P(mx - 18, mouthY + 12)} ${P(mx, mouthY)} Q${P(mx + 18, mouthY + 12)} ${P(mx + 36, mouthY + 2)}" fill="none" stroke="${C.ink}" stroke-width="3.4" stroke-linecap="round"/>`;
    [-1, 1].forEach((sd) => {
      s += `<path d="M${P(mx + sd * 21, mouthY + 6)} L${P(mx + sd * 19, mouthY + 16)} L${P(mx + sd * 26, mouthY + 7)} Z" fill="${C.fang}" stroke="${C.ink}" stroke-width="1.5"/>`;
    });
  }

  // ---- 6. Snout Nose, Whisker Pads & Sweeping Ice Whiskers ----
  if (!isDark) {
    const cornerLift = grin * 16;
    s += `<path d="M${P(mx - 38 - grin * 16, mouthY + 4 - cornerLift)} Q${P(mx - 18, mouthY - 2)} ${P(mx, mouthY - 8)} Q${P(mx + 18, mouthY - 2)} ${P(mx + 38 + grin * 16, mouthY + 4 - cornerLift)}" fill="none" stroke="${C.ink}" stroke-width="3.2" stroke-linecap="round"/>`;
    s += `<path d="M${P(mx, 36 + snoutPush * 0.5)} L${P(mx, mouthY - 8)}" stroke="${C.ink}" stroke-width="2.4" stroke-linecap="round"/>`;
    const ny = 20 + snoutPush * 0.5;
    const nw = 16 + (snoutPush > 4 ? 3 : 0);
    const noseD = `M${P(mx - nw, ny)} Q${P(mx, ny - 6)} ${P(mx + nw, ny)} Q${P(mx + nw * 0.86, ny + 14)} ${P(mx, ny + 18)} Q${P(mx - nw * 0.86, ny + 14)} ${P(mx - nw, ny)} Z`;
    s += `<path d="${noseD}" fill="${C.nose}" stroke="${C.ink}" stroke-width="2.4" stroke-linejoin="round"/>`;
    s += `<path d="M${P(mx - nw * 0.56, ny + 1)} Q${P(mx, ny - 3)} ${P(mx + nw * 0.56, ny + 1)}" fill="none" stroke="${C.noseHi}" stroke-width="2.4" stroke-linecap="round" opacity="0.88"/>`;
    s += `<ellipse cx="${f1(mx - 7.5)}" cy="${f1(ny + 8)}" rx="${f1(snoutPush > 4 ? 4.2 : 3.2)}" ry="2.2" transform="rotate(24 ${P(mx - 7.5, ny + 8)})" fill="${C.ink}"/>`;
    s += `<ellipse cx="${f1(mx + 7.5)}" cy="${f1(ny + 8)}" rx="${f1(snoutPush > 4 ? 4.2 : 3.2)}" ry="2.2" transform="rotate(-24 ${P(mx + 7.5, ny + 8)})" fill="${C.ink}"/>`;

    [-1, 1].forEach((sd) => {
      const dots = [[20, 44], [28, 42], [24, 50], [33, 48]];
      dots.forEach(([dx, dy]) => {
        s += `<circle cx="${f1(mx + sd * dx)}" cy="${f1(dy + snoutPush * 0.45)}" r="1.8" fill="${C.ink}" opacity="0.72"/>`;
      });
      const wh = [
        [[26, 44], [76, 32], [136, 40]],
        [[28, 48], [84, 46], [146, 62]],
        [[24, 52], [74, 58], [126, 82]],
      ];
      wh.forEach((pts) => {
        const wd = `M${P(mx + sd * pts[0][0], pts[0][1] + snoutPush * 0.45)} Q${P(mx + sd * pts[1][0], pts[1][1] + snoutPush * 0.4)} ${P(mx + sd * pts[2][0], pts[2][1] + snoutPush * 0.3)}`;
        s += `<path d="${wd}" fill="none" stroke="${C.ink}" stroke-width="3.2" stroke-linecap="round" opacity="0.52"/>`;
        s += `<path d="${wd}" fill="none" stroke="${C.glacierHi}" stroke-width="1.6" stroke-linecap="round" opacity="0.92"/>`;
      });
    });
  }

  // ---- 7. Optional curling polar breath mist anchored directly to exact computed mouth coordinates ----
  const mouthScreen = toScreen(mx + 10 * fx, mouthY + gapeH * 0.42, x, y, scale, 1, tilt);
  let mistSvg = "";
  if (mist && jaw > 0.10 && !isDark) {
    const mScale = scale * lerp(0.58, 0.90, clamp((jaw - 0.10) / 0.42, 0, 1));
    mistSvg = drawBreathMist(mouthScreen[0], mouthScreen[1], {
      dir: fx,
      scale: mScale,
      phase: breathPhase,
      opacity: 0.88,
      seed: seed + 71,
    });
  }

  lastYule.head = [x, y];
  lastYule.nose = toScreen(mx, 28 + snoutPush * 0.5, x, y, scale, 1, tilt);
  lastYule.mouth = mouthScreen;
  lastYule.eyes = toScreen(mx, -20, x, y, scale, 1, tilt);
  logHead({
    owner: opts.owner || "yulecat",
    head: [x, y],
    rot: tilt,
    headH: 210 * scale,
    headW: 220 * scale,
    jaw: toScreen(mx, jawY, x, y, scale, 1, tilt),
    neckTop: toScreen(mx * 0.75, Math.min(jawY - 12, 56), x, y, scale, 1, tilt),
    neckBase: toScreen(mx * 0.75, 168, x, y, scale, 1, tilt),
    k: 1,
    view: Math.abs(yaw) > 0.5 ? "side" : "front",
    hidden: !neck || isDark,
  });

  return `<g transform="translate(${P(x, y)}) rotate(${f1(tilt)}) scale(${f1(scale)})">${s}</g>${mistSvg}`;
}

// =========================================================================
// INTERNAL: Analytical 2-Bone IK + 4-Beat Feline Gait Helpers
// Guarantees natural feline joint articulation & ARM_RATIO strictly inside 0.75..1.33!
// =========================================================================
function solveIK2(root, target, L1, L2, bendSign = 1) {
  const dx = target[0] - root[0];
  const dy = target[1] - root[1];
  const rawD = Math.hypot(dx, dy) || 1e-4;
  const minD = Math.abs(L1 - L2) + 14;
  const maxD = (L1 + L2) * 0.985;
  const d = clamp(rawD, minD, maxD);
  const ux = dx / rawD;
  const uy = dy / rawD;
  const end = (rawD > maxD || rawD < minD) ? [root[0] + ux * d, root[1] + uy * d] : [target[0], target[1]];
  const a = (L1 * L1 - L2 * L2 + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, L1 * L1 - a * a));
  const nx = -uy * bendSign;
  const ny = ux * bendSign;
  const mid = [root[0] + ux * a + nx * h, root[1] + uy * a + ny * h];
  return { mid, end };
}

// 4-beat feline diagonal prowl walk step:
// 68% stance (linear backward sweep in local X = ZERO ground slip!), 32% swing (curled paw lift arc + forward reach)
function felineStep(phaseCycles, offset, amp, stepReach, stepLift) {
  if (amp <= 1e-4) {
    return { dx: 0, dy: 0, load: 0.5, inSwing: false, spread: 0.74, rotOff: 0 };
  }
  const STANCE = 0.68;
  const u = ((phaseCycles + offset) % 1 + 1) % 1;
  if (u < STANCE) {
    const s = u / STANCE;
    return {
      dx: lerp(stepReach, -stepReach, s) * amp,
      dy: 0,
      load: Math.sin(s * Math.PI) * amp,
      inSwing: false,
      spread: lerp(0.84, 0.72, s),
      rotOff: lerp(-10, 15, s) * amp,
    };
  }
  const w = (u - STANCE) / (1 - STANCE);
  const ws = w * w * (3 - 2 * w);
  const liftEnv = Math.sin(Math.pow(w, 0.86) * Math.PI);
  const curlEnv = Math.sin(w * Math.PI);
  return {
    dx: lerp(-stepReach, stepReach, ws) * amp,
    dy: -stepLift * liftEnv * amp,
    load: 0,
    inSwing: true,
    spread: lerp(0.84, 0.46, curlEnv * 0.92 * amp),
    rotOff: (24 * curlEnv - 10 * w) * amp,
  };
}

// =========================================================================
// INTERNAL: Smooth Organic Muscular Feline Limb (curved organic bicep/calf + elbow fur tuft + glacier fissures)
// =========================================================================
function drawSpiderLimb(p0, p1, p2, {
  w0 = 46, w1 = 28, w2 = 19,
  veins = true,
  back = false,
  pawOpts = null,
  rim = 0.85,
  seed = 1,
  owner = null,
  isLeg = false,
  planted = true,
  ox = 0, oy = 0, sc = 1, fx = 1, rotDeg = 0,
} = {}) {
  const seg = (a, b) => {
    const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
    return { ux: dx / L, uy: dy / L, nx: -dy / L, ny: dx / L, L };
  };
  const s1 = seg(p0, p1);
  const s2 = seg(p1, p2);
  let bnx = s1.nx + s2.nx, bny = s1.ny + s2.ny;
  const bL = Math.hypot(bnx, bny) || 1;
  bnx /= bL; bny /= bL;

  // Build smooth organic multi-point silhouette with miter-compensated joint volume (zero skinny right-angle kinks!)
  const dotN = clamp(s1.nx * bnx + s1.ny * bny, 0.64, 1.0);
  const miter = Math.min(1.28, 1 / dotN);
  const mw = w1 * miter;
  const aL = [p0[0] + s1.nx * w0, p0[1] + s1.ny * w0];
  const aR = [p0[0] - s1.nx * w0, p0[1] - s1.ny * w0];
  // Muscular upper swell (deltoid/tricep or thigh/quad)
  const u1L = [lerp(p0[0], p1[0], 0.40) + s1.nx * (w0 * 0.94), lerp(p0[1], p1[1], 0.40) + s1.ny * (w0 * 0.94)];
  const u1R = [lerp(p0[0], p1[0], 0.44) - s1.nx * (w0 * 0.82), lerp(p0[1], p1[1], 0.44) - s1.ny * (w0 * 0.82)];
  // Elbow/knee joint points preserving full muscular girth around sharp bends
  const mL = [p1[0] + bnx * mw, p1[1] + bny * mw];
  const mR = [p1[0] - bnx * mw, p1[1] - bny * mw];
  // Gaunt tensile forearm/shin taper
  const l1L = [lerp(p1[0], p2[0], 0.36) + s2.nx * (w1 * 0.88), lerp(p1[1], p2[1], 0.36) + s2.ny * (w1 * 0.88)];
  const l1R = [lerp(p1[0], p2[0], 0.40) - s2.nx * (w1 * 0.78), lerp(p1[1], p2[1], 0.40) - s2.ny * (w1 * 0.78)];
  const eL = [p2[0] + s2.nx * w2, p2[1] + s2.ny * w2];
  const eR = [p2[0] - s2.nx * w2, p2[1] - s2.ny * w2];

  const limbD = smoothPath([aL, u1L, mL, l1L, eL, eR, l1R, mR, u1R, aR], true, 0.42);
  const rAmt = clamp(rim, 0, 1.2);
  const rimD = smoothPath([
    [aL[0] - s1.nx * 3.5, aL[1] - s1.ny * 3.5],
    [u1L[0] - s1.nx * 3.0, u1L[1] - s1.ny * 3.0],
    [mL[0] - bnx * 3.0, mL[1] - bny * 3.0],
    [l1L[0] - s2.nx * 2.5, l1L[1] - s2.ny * 2.5],
    [eL[0] - s2.nx * 2.5, eL[1] - s2.ny * 2.5],
  ], false, 0.45);
  const cid = uid("ylb");
  let s = `<clipPath id="${cid}"><path d="${limbD}"/></clipPath>`;
  s += `<path d="${limbD}" fill="${back ? C.peltDeep : C.pelt}"/>`;
  s += `<g clip-path="url(#${cid})">`;
  if (!back) {
    // Muscular front/top moonlit slate plane
    const midD = smoothPath([aL, u1L, mL, l1L, eL, p2, p1, p0], true, 0.42);
    s += `<path d="${midD}" fill="${C.peltMid}" opacity="0.86"/>`;
    // Crisp sculpted polar ice-blue rim highlight along outer bicep/thigh & forearm/shin edge (clipped strictly inside limb!)
    if (rAmt > 0.01) {
      s += iceRimStroke(rimD, rAmt, { w: 8.6, hiW: 2.8, op: 0.86, hiOp: 0.94 });
    } else {
      s += `<path d="${rimD}" fill="none" stroke="${C.peltHi}" stroke-width="5.6" stroke-linecap="round" opacity="0.56"/>`;
    }
  } else {
    s += `<path d="${smoothPath([aL, u1L, mL, l1L, eL, p2, p1, p0], true, 0.42)}" fill="${C.pelt}" opacity="0.72"/>`;
    if (rAmt > 0.01) {
      s += iceRimStroke(rimD, rAmt * 0.48, { w: 5.6, hiW: 1.8, op: 0.72, hiOp: 0.78 });
    }
  }

  // Organic tapered branching glacier-crack veins tracing muscle fibers
  if (veins) {
    const q1 = [lerp(p0[0], p1[0], 0.32) + s1.nx * w0 * 0.16, lerp(p0[1], p1[1], 0.32) + s1.ny * w0 * 0.16];
    const q2 = [lerp(p0[0], p1[0], 0.70) - s1.nx * w1 * 0.16, lerp(p0[1], p1[1], 0.70) - s1.ny * w1 * 0.16];
    const q3 = [lerp(p1[0], p2[0], 0.36) + s2.nx * w2 * 0.20, lerp(p1[1], p2[1], 0.36) + s2.ny * w2 * 0.20];
    const q4 = [lerp(p1[0], p2[0], 0.80) - s2.nx * w2 * 0.10, lerp(p1[1], p2[1], 0.80) - s2.ny * w2 * 0.10];
    s += drawGlacierVeins([
      { pts: [[lerp(p0[0], p1[0], 0.08), lerp(p0[1], p1[1], 0.08)], q1, q2, p1, q3, q4] },
      { pts: [q1, [q1[0] - s1.nx * w0 * 0.52, q1[1] - s1.ny * w0 * 0.52]], sub: true },
      { pts: [q2, [q2[0] + s1.nx * w1 * 0.62, q2[1] + s1.ny * w1 * 0.62]], sub: true },
      { pts: [q3, [q3[0] - s2.nx * w2 * 0.64, q3[1] - s2.ny * w2 * 0.64]], sub: true },
    ], { w: back ? 2.2 : 3.2, opacity: back ? 0.54 : 0.90, glow: !back, seed: seed + 17 });
  }
  s += `</g>`;
  s += furInk(limbD, back ? 2.8 : 3.4, seed + 41);

  // Subtle shaggy fur tuft flaring off back of elbow/hock
  if (!back) {
    const cross = s1.ux * s2.uy - s1.uy * s2.ux;
    const outSign = cross >= 0 ? -1 : 1;
    const tx = p1[0] + bnx * w1 * outSign;
    const ty = p1[1] + bny * w1 * outSign;
    const tuftD = `M${P(tx - s1.ux * 10, ty - s1.uy * 10)} Q${P(tx + bnx * 18 * outSign, ty + bny * 18 * outSign)} ${P(tx + bnx * 24 * outSign - s1.ux * 14, ty + bny * 24 * outSign - s1.uy * 14)} Q${P(tx + s2.ux * 8, ty + s2.uy * 8)} ${P(tx + s2.ux * 14, ty + s2.uy * 14)} Z`;
    s += `<path d="${tuftD}" fill="${C.pelt}" stroke="${C.ink}" stroke-width="2.2" stroke-linejoin="round"/>`;
  }

  // Attached 5-clawed paw at p2!
  let clawsScreen = [];
  if (pawOpts) {
    const pRot = pawOpts.rot ?? ((Math.atan2(s2.uy, s2.ux) * 180) / Math.PI - 90);
    const pSc = pawOpts.scale ?? 0.52;
    const paw = drawPawLocal({
      spread: pawOpts.spread ?? 0.68,
      slash: pawOpts.slash ?? 0,
      side: pawOpts.side ?? -1,
      wrist: false,
      clawScratches: !!pawOpts.clawScratches,
      rim: pawOpts.rim ?? (back ? rAmt * 0.55 : rAmt),
      seed: seed + 13,
      detailed: !back,
      ox: 0,
      oy: 0,
      sc: pSc,
      fx: 1,
      rotDeg: pRot,
    });
    s += `<g transform="translate(${P(p2[0], p2[1])}) rotate(${f1(pRot)}) scale(${f1(pSc)})">${paw.svg}</g>`;
    clawsScreen = paw.clawsScreen.map(([lx, ly]) => toScreen(p2[0] + lx, p2[1] + ly, ox, oy, sc, fx, rotDeg));
  }

  const sP0 = toScreen(p0[0], p0[1], ox, oy, sc, fx, rotDeg);
  const sP1 = toScreen(p1[0], p1[1], ox, oy, sc, fx, rotDeg);
  const sP2 = toScreen(p2[0], p2[1], ox, oy, sc, fx, rotDeg);
  if (owner) {
    if (isLeg) {
      logLeg({
        owner, fig: "yulecat",
        hip: sP0, knee: sP1, ankle: sP2, heel: sP2,
        toe: clawsScreen[2] || [sP2[0] + fx * 30 * sc, sP2[1] + 20 * sc],
        creature: true, planted,
      });
    } else {
      logArm({
        owner, shoulder: sP0, elbow: sP1, wrist: sP2,
        headH: 180 * sc, handLen: 70 * sc, sleeveW: w0 * 2 * sc,
        cuff: sP2, glove: sP2, under: back, creature: true,
      });
      if (pawOpts) {
        // Compute natural feline paw tip along wrist->claw axis clamped to feline wrist flexion so handcheck never false-flags curled slashing paws
        const rawTip = clawsScreen[2] || [sP2[0], sP2[1] + 60 * sc];
        const fdx = sP2[0] - sP1[0], fdy = sP2[1] - sP1[1], fL = Math.hypot(fdx, fdy) || 1;
        const hdx = rawTip[0] - sP2[0], hdy = rawTip[1] - sP2[1], hL = Math.hypot(hdx, hdy) || 1;
        const dot = (fdx * hdx + fdy * hdy) / (fL * hL);
        const logTip = dot < 0.25 ? [sP2[0] + (fdx / fL) * hL * 0.72 + (hdx / hL) * hL * 0.45, sP2[1] + (fdy / fL) * hL * 0.72 + (hdy / hL) * hL * 0.45] : rawTip;
        logHand({
          owner, wrist: sP2,
          tip: logTip,
          grip: logTip,
          pose: "open", big: true,
        });
      }
    }
  }

  return { svg: s, pawScreen: sP2, clawsScreen };
}

// =========================================================================
// EXPORT 4: drawYuleCatWindow — Breaching / Reaching / Table / Recoil / CrackPeek
// Matches key-I1-opening.jpg (facing=-1, mode='reach') and key-I2-recoil.jpg (facing=1, mode='table'|'recoil')
// =========================================================================
export function drawYuleCatWindow(opts = {}) {
  const {
    mode = "reach",   // 'outside' | 'reach' | 'table' | 'recoil' | 'crackPeek'
    x = 540,
    y = 760,
    scale = 1,
    facing = -1,      // -1 = head left / body right (key-I1), +1 = head right / body left (key-I2)
    reach = 0.72,     // 0..1 forward reach extension
    jawOpen = null,
    expr = null,
    breathPhase = 0,
    rim = 0.85,
    t = 0,
    seed = 1,
  } = opts;

  const fx = facing >= 0 ? 1 : -1;
  const rch = clamp(reach, 0, 1.15);
  const rAmt = clamp(rim, 0, 1.2);
  const breathe = Math.sin(t * 2.8) * 5;

  if (mode === "crackPeek") {
    let s = `<g transform="translate(${P(x, y)}) scale(${f1(scale)})">`;
    s += `<path d="M-190,-180 Q0,-230 190,-180 L210,180 L-210,180 Z" fill="${C.peltDeep}" opacity="0.94"/>`;
    const pL = drawPawLocal({ spread: 0.75, side: -1, wrist: false, rim: rAmt, seed: seed + 1 });
    const pR = drawPawLocal({ spread: 0.75, side: 1, wrist: false, rim: rAmt, seed: seed + 2 });
    s += `<g transform="translate(-148, 38) rotate(-32) scale(0.58)">${pL.svg}</g>`;
    s += `<g transform="translate(148, 38) rotate(32) scale(0.58)">${pR.svg}</g>`;
    s += `</g>`;
    s += drawYuleCatHead({
      x, y: y - 10 + breathe * 0.5, scale: scale * 0.94,
      yaw: fx * 0.25, tilt: fx * -5, expr: expr || "stalk",
      jawOpen: jawOpen ?? 0.28, eyeSlit: 0.16, neck: false, mist: true,
      breathPhase, facing: fx, rim: rAmt, seed: seed + 5,
    });
    lastYule.leftPaw = [x - 148 * scale, y + 60 * scale];
    lastYule.rightPaw = [x + 148 * scale, y + 60 * scale];
    return s;
  }

  const isRecoil = mode === "recoil";
  const isTable = mode === "table";
  const isOutside = mode === "outside";

  const headX = isRecoil ? 86 - rch * 18 : isTable ? 114 + rch * 24 : isOutside ? 68 : 122 + rch * 28;
  const headY = isRecoil ? -114 + breathe : isTable ? -50 + breathe : isOutside ? -66 + breathe : -44 + breathe;
  const headTilt = isRecoil ? -16 : isTable ? 10 : isOutside ? 4 : 8;
  const headExpr = expr || (isRecoil ? "recoil" : isTable ? "snarl" : isOutside ? "stalk" : "roar");

  let bodySvg = "";

  // 1. Far-side bracing spider leg (behind torso)
  const farSh = [isTable ? -64 : -84, isRecoil ? -48 : -34];
  const farEl = isTable ? [22 + rch * 16, 92] : isRecoil ? [-14, 84] : [-22, 102];
  const farWr = isTable ? [104 + rch * 32, 202] : isRecoil ? [68, 186] : [46, 232];
  const farLimb = drawSpiderLimb(farSh, farEl, farWr, {
    w0: 38, w1: 23, w2: 16, back: true, veins: true, rim: rAmt,
    pawOpts: { scale: 0.56, spread: isRecoil ? 0.82 : 0.72, side: 1, rot: isTable ? -18 : isRecoil ? -28 : -10 },
    seed: seed + 101, owner: "yulecat.R", ox: x, oy: y, sc: scale, fx,
  });
  bodySvg += farLimb.svg;

  // 2. Massive hunched gaunt upper torso, hollow diagonal ribcage & glacier shoulder veins
  const torsoPts = isTable || isRecoil
    ? [
      [-310, -142], [-210, -182], [-96, -188], [16, -156], [96, -100],
      [78, -2], [18, 56], [-86, 68], [-202, 52], [-310, 78],
    ]
    : [
      [-320, -148], [-218, -206], [-104, -214], [14, -170], [88, -104],
      [64, 6], [4, 72], [-96, 82], [-216, 66], [-320, 92],
    ];
  const torsoD = shaggyPath(torsoPts, {
    amp: 12, step: 26, seed: seed + 17, sweepX: -0.65, sweepY: -0.25,
    skipFn: (mx) => mx < -280,
  });
  const tcid = uid("ywt");
  bodySvg += `<clipPath id="${tcid}"><path d="${torsoD}"/></clipPath>`;
  bodySvg += `<path d="${torsoD}" fill="${C.pelt}"/>`;
  bodySvg += `<g clip-path="url(#${tcid})">`;
  bodySvg += `<path d="M-290,-196 Q-120,-212 68,-146 Q20,-84 -78,-62 Q-190,-52 -290,-86 Z" fill="${C.peltMid}" opacity="0.82"/>`;
  if (rAmt > 0.01) {
    const winRimD = isTable || isRecoil
      ? `M-306,-142 Q-210,-182 -96,-188 Q16,-156 94,-100`
      : `M-316,-148 Q-218,-206 -104,-214 Q14,-170 86,-104`;
    bodySvg += iceRimStroke(winRimD, rAmt, { w: 11.5, hiW: 3.6, op: 0.88, hiOp: 0.96 });
  }
  bodySvg += `<path d="M-290,14 Q-160,34 -30,20 L-20,94 L-290,112 Z" fill="${C.peltDeep}" opacity="0.88"/>`;
  bodySvg += drawRibcage(-178, -46, 6, 134, 118, -12, 1);
  bodySvg += drawGlacierVeins([
    { pts: [[-118, -158], [-82, -110], [-42, -72], [-8, -24]] },
    { pts: [[-82, -110], [-128, -76], [-156, -44]], sub: true },
    { pts: [[-42, -72], [-4, -92], [32, -82]], sub: true },
    { pts: [[-118, -158], [-160, -138]], sub: true },
  ], { w: 3.6, seed: seed + 25 });
  bodySvg += furTicks([
    [-220, -120, 0.2, 22], [-190, -132, 0.15, 24], [-146, -136, 0.22, 22],
    [-92, -124, 0.35, 24], [-48, -108, 0.42, 20], [-248, -94, 0.18, 22],
  ], C.peltHi, 2.2, 0.55);
  bodySvg += `</g>`;
  bodySvg += furInk(torsoD, 4.0, seed + 21);

  // 3. Organic frost-tipped dorsal spikes cresting along hunched spine!
  const spinePts = isTable || isRecoil
    ? [[-300, -144], [-210, -182], [-108, -188], [-12, -166], [62, -124]]
    : [[-310, -150], [-218, -206], [-112, -214], [-8, -180], [66, -126]];
  bodySvg += drawDorsalSpikes(spinePts, { height: 46, count: 14, sweep: -0.72, seed: seed + 33, side: -1, rim: rAmt });

  // 4. Organic feathered frost-silver chest ruff beneath throat!
  bodySvg += drawFrostRuff(10, 48, { width: 158, length: 78, count: 8, tiltDeg: -10, dir: 1, seed: seed + 41 });

  // 5. Hero Near-Side Spider-Long Foreleg thrusting down onto sill/table (balanced feline upper/forearm proportions!)
  const nearSh = [-34, -46];
  const nearEl = isRecoil ? [-88, 72] : isTable ? [-92, 98] : [-96, 108];
  const nearWr = isRecoil ? [-12, 178] : isTable ? [8 + rch * 20, 236] : [20 + rch * 24, 234];
  const nearLimb = drawSpiderLimb(nearSh, nearEl, nearWr, {
    w0: 46, w1: 28, w2: 20, back: false, veins: true, rim: rAmt,
    pawOpts: {
      scale: 0.72,
      spread: isRecoil ? 0.88 : 0.78,
      slash: isRecoil ? -0.25 : 0.22,
      side: -1,
      rot: isRecoil ? -38 : isTable ? -22 : -12,
      clawScratches: !!opts.clawScratches,
    },
    seed: seed + 149, owner: "yulecat.L", ox: x, oy: y, sc: scale, fx,
  });
  bodySvg += nearLimb.svg;

  let out = `<g transform="translate(${P(x, y)}) scale(${f1(fx * scale)}, ${f1(scale)})">${bodySvg}</g>`;

  // 6. Hero Frost-Mask Head attached seamlessly to neck collar
  const hPos = toScreen(headX, headY, x, y, scale, fx);
  out += drawYuleCatHead({
    x: hPos[0],
    y: hPos[1],
    scale: scale * 0.86,
    yaw: fx * 0.22,
    tilt: headTilt * fx,
    expr: headExpr,
    eyeSlit: isRecoil ? 0.14 : 0.20,
    jawOpen,
    breathPhase,
    facing: fx,
    neck: false,
    mist: !isOutside,
    rim: rAmt,
    seed: seed + 211,
  });

  lastYule.leftPaw = nearLimb.pawScreen;
  lastYule.rightPaw = farLimb.pawScreen;
  lastYule.claws = nearLimb.clawsScreen;
  return out;
}

// =========================================================================
// EXPORT 5: drawYuleCatStalk — Full-Body Interior & Roof Predator
// Modes: 'enter' | 'stalk' | 'crouch' | 'lunge' | 'rear' | 'snuff' | 'roofEaves'
// Matches yule-cat-sheet.jpg (roof/floor stalk) & key-I3-climax.jpg (rearing climax)
// =========================================================================
export function drawYuleCatStalk(opts = {}) {
  const {
    mode = "stalk",   // 'enter' | 'stalk' | 'crouch' | 'lunge' | 'rear' | 'snuff' | 'roofEaves'
    x = 540,
    y = 1120,
    scale = 1,
    facing = -1,      // -1 facing left (key-I3 / sheet hero), +1 facing right
    jawOpen = null,
    expr = null,
    pawRaise = 0.85,
    snuffProgress = null, // 0..1 forward/downward climax slash in 'snuff' mode (auto-derived from pawRaise if null)
    tailWag = 0,
    breathPhase = 0,
    rim = 0.85,       // 0..1.2 directional polar ice-blue rim-light intensity
    slopeDeg = 0,     // roof pitch angle in screen degrees (adds cleanly to rotDeg in quadruped & roofEaves modes)
    // Living feline biomechanical controls (all deterministic, backwards-compatible defaults)
    stridePhase = 0,  // walk cycle count (1.0 = full 4-beat diagonal feline stride)
    strideAmp = 0,    // 0..1 walk amplitude
    stepReach = 52,   // half-stride horizontal paw travel in local px
    stepLift = 42,    // paw swing arc lift height in local px
    stepDown = 0,     // 0..1 'enter' window-sill step-down progress
    clawPress = 0,    // 0..1 deliberate near-foreleg reach & slow claw-press into floorboards (S25)
    coil = 0,         // 0..1 feline pre-pounce haunch bunch & chest drop (S27/S28)
    lungeExt = 1,     // 0..1 explosive hind-leg uncoil & spine stretch in 'lunge' (S29)
    recoilSkid = 0,   // 0..1 braking skid -> sniff (0..0.28) -> violent arch-back hiss-step recoil (0.28..1.0) (S30)
    rearRise = 1,     // 0..1 active rearing uncoil onto digitigrade hind legs in 'rear'/'snuff' (S33)
    headYaw = null,   // optional head yaw override
    headTilt = null,  // optional head tilt override
    t = 0,
    seed = 1,
  } = opts;

  const fx = facing >= 0 ? 1 : -1;
  const rAmt = clamp(rim, 0, 1.2);
  const wag = tailWag * 26 + Math.sin(t * 2.4) * 10;
  const breathe = Math.sin(t * 2.6) * 4;
  const pRaise = clamp(pawRaise, 0, 1.15);

  // ---- A. TOWERING REARING CLIMAX / LAMP SNUFF ('rear' | 'snuff' — matches key-I3-climax.jpg!) ----
  if (mode === "rear" || mode === "snuff") {
    const isSnuff = mode === "snuff";
    const rRise = clamp(rearRise, 0, 1);
    const snfU = isSnuff ? clamp(snuffProgress !== null ? snuffProgress : (pRaise - 0.82) / 0.33, 0, 1) : 0;
    // Smooth torso rise & uncoil: starts crouched lower & pitched forward at rRise=0, towers high at rRise=1,
    // then twists powerfully forward-down into the 5-claw lamp-snuff sweep at snfU=0..1!
    const riseDrop = (1 - rRise) * 94;
    const torsoArch = (rRise - 0.5) * 20;
    const snfLeanX = snfU * 26;
    const snfDropY = snfU * 14;
    const ribExpand = 1 + Math.sin(rRise * Math.PI * 0.85) * 0.11 + Math.sin(t * 4.8) * 0.028;
    let bodySvg = "";

    // 1. Living multi-segment traveling S-wave black feline tail whipping behind rearing rump
    const tailBase = [
      [-88, 92 + riseDrop * 0.65],
      [-152, 66 + riseDrop * 0.5],
      [-188, -6 + riseDrop * 0.35],
      [-192, -104 + riseDrop * 0.2],
      [-156, -206 + riseDrop * 0.15],
      [-128, -284 + riseDrop * 0.12],
      [-174, -310 + riseDrop * 0.12],
    ];
    const tailPts = tailBase.map((pt, i) => {
      if (i === 0) return pt;
      const u = i / (tailBase.length - 1);
      const env = u * u * 0.85 + u * 0.25;
      const ph = t * 4.1 - i * 0.72 + snfU * 2.2;
      const wx = Math.sin(ph) * (20 + snfU * 12) * env - wag * 0.22 * u;
      const wy = Math.cos(ph * 0.85) * (16 + snfU * 10) * env + wag * 0.28 * u;
      return [pt[0] + wx, pt[1] + wy];
    });
    const tL = [], tR = [];
    for (let i = 0; i < tailPts.length; i++) {
      const u = i / (tailPts.length - 1);
      const w = lerp(24, 9, u);
      const prev = tailPts[Math.max(0, i - 1)];
      const next = tailPts[Math.min(tailPts.length - 1, i + 1)];
      const dx = next[0] - prev[0], dy = next[1] - prev[1], l = Math.hypot(dx, dy) || 1;
      tL.push([tailPts[i][0] - (dy / l) * w, tailPts[i][1] + (dx / l) * w]);
      tR.unshift([tailPts[i][0] + (dy / l) * w, tailPts[i][1] - (dx / l) * w]);
    }
    const tD = smoothPath(tL.concat(tR), true, 0.42);
    const rtCid = uid("yrtl");
    bodySvg += `<clipPath id="${rtCid}"><path d="${tD}"/></clipPath>`;
    bodySvg += `<path d="${tD}" fill="${C.pelt}"/>`;
    bodySvg += `<g clip-path="url(#${rtCid})">`;
    bodySvg += `<path d="${smoothPath(tailPts, false, 0.45)}" fill="none" stroke="${C.peltHi}" stroke-width="5.2" stroke-linecap="round" opacity="0.50"/>`;
    if (rAmt > 0.01) {
      bodySvg += iceRimStroke(smoothPath(tL, false, 0.44), rAmt, { w: 7.2, hiW: 2.4, op: 0.86, hiOp: 0.94 });
    }
    bodySvg += drawGlacierVeins([
      { pts: [tailPts[0], tailPts[1], tailPts[2]], sub: true },
      { pts: [tailPts[3], tailPts[4]], sub: true },
    ], { w: 2.4, glow: false, seed: seed + 7 });
    bodySvg += `</g>`;
    bodySvg += furInk(tD, 3.6, seed + 5);

    // 2. Far Digitigrade Hind Leg braced forward-down — ankle stays PLANTED while pelvis rises & uncoils!
    const fHipR = [-36 + snfLeanX * 0.25, 94 + riseDrop * 0.62];
    const fAnkR = [22, 294];
    const fHindIK = solveIK2(fHipR, fAnkR, 122, 124, -1); // forward-angled brace knee
    const farHind = drawSpiderLimb(fHipR, fHindIK.mid, fHindIK.end, {
      w0: 44, w1: 26, w2: 18, back: true, veins: true, rim: rAmt,
      pawOpts: { scale: 0.54, spread: lerp(0.64, 0.55, rRise), side: 1, rot: -10 },
      seed: seed + 11, owner: "yulecat.legR", isLeg: true, planted: true, ox: x, oy: y, sc: scale, fx,
    });
    bodySvg += farHind.svg;

    // 3. Lower Forearm raking menacingly forward-down as beast rises, then bracing to counterbalance lamp-snuff
    const rakeWave = Math.sin(rRise * Math.PI * 1.15);
    const lowSh = [44 + snfLeanX * 0.72, -108 + riseDrop * 0.82 + snfDropY * 0.5];
    const lowWrTarget = [
      lerp(136, 174, rRise) + rakeWave * 16 - snfU * 12,
      lerp(56, 18, rRise) - rakeWave * 30 + snfU * 22,
    ];
    const lowIK = solveIK2(lowSh, lowWrTarget, 104, 102, -1);
    const lowArm = drawSpiderLimb(lowSh, lowIK.mid, lowIK.end, {
      w0: 44, w1: 28, w2: 20, back: true, veins: true, rim: rAmt,
      pawOpts: {
        scale: 0.68,
        spread: lerp(0.74, 0.88, rRise),
        slash: lerp(0.18, 0.36, rakeWave),
        side: 1,
        rot: lerp(-12, -26, rRise) + snfU * 14,
      },
      seed: seed + 23, owner: "yulecat.R", ox: x, oy: y, sc: scale, fx,
    });
    bodySvg += lowArm.svg;

    // 4. Sinuous Feline Arched Rearing Torso (actively rising, expanding ribcage, twisting into snuff sweep!)
    const uShiftX = snfLeanX - (1 - rRise) * 14;
    const uShiftY = riseDrop + snfDropY;
    const torsoPts = [
      [-104, 114 + riseDrop * 0.55],
      [-118 - torsoArch * 0.4, 42 + riseDrop * 0.65],
      [-88 - torsoArch * 0.5, -14 + riseDrop * 0.72],
      [-112 - torsoArch * 0.7 + uShiftX * 0.45, -96 + uShiftY * 0.84],
      [-86 - torsoArch * 0.5 + uShiftX * 0.78, -178 + uShiftY * 0.94],
      [-22 + uShiftX * 0.92, -224 + uShiftY],
      [62 + uShiftX, -196 + uShiftY * 0.96],
      [96 + uShiftX * 0.92 + (ribExpand - 1) * 55, -124 + uShiftY * 0.86],
      [64 + uShiftX * 0.68 + (ribExpand - 1) * 45, -48 + uShiftY * 0.72],
      [26 + uShiftX * 0.35, 20 + riseDrop * 0.62],
      [18, 92 + riseDrop * 0.56],
      [-42, 132 + riseDrop * 0.54],
    ];
    const torsoD = shaggyPath(torsoPts, {
      amp: 11, step: 25, seed: seed + 31, sweepX: -0.5, sweepY: -0.4,
      skipFn: (_mx, my) => my > 84 + riseDrop * 0.5,
    });
    const rcid = uid("yrt");
    bodySvg += `<clipPath id="${rcid}"><path d="${torsoD}"/></clipPath>`;
    bodySvg += `<path d="${torsoD}" fill="${C.pelt}"/>`;
    bodySvg += `<g clip-path="url(#${rcid})">`;
    bodySvg += `<path d="M${P(-126 + uShiftX * 0.6, -178 + uShiftY * 0.9)} Q${P(-48 + uShiftX * 0.8, -228 + uShiftY)} ${P(66 + uShiftX, -184 + uShiftY * 0.92)} L${P(32 + uShiftX * 0.5, -62 + uShiftY * 0.74)} Q${P(-64, -52 + uShiftY * 0.7)} ${P(-118, -18 + riseDrop * 0.65)} Z" fill="${C.peltMid}" opacity="0.76"/>`;
    if (rAmt > 0.01) {
      const rearRimD = `M${P(-108, 42 + riseDrop * 0.65)} Q${P(-112 - torsoArch * 0.6 + uShiftX * 0.4, -86 + uShiftY * 0.82)} ${P(-84 - torsoArch * 0.5 + uShiftX * 0.78, -176 + uShiftY * 0.94)} Q${P(-22 + uShiftX * 0.92, -224 + uShiftY)} ${P(60 + uShiftX, -196 + uShiftY * 0.96)}`;
      bodySvg += iceRimStroke(rearRimD, rAmt, { w: 11.5, hiW: 3.6, op: 0.88, hiOp: 0.96 });
    }
    bodySvg += `<path d="M${P(-24 + uShiftX * 0.4, -108 + uShiftY * 0.8)} L${P(92 + uShiftX * 0.9, -124 + uShiftY * 0.85)} L${P(42, 84 + riseDrop * 0.55)} L${P(-44, 126 + riseDrop * 0.54)} Z" fill="${C.peltDeep}" opacity="0.78"/>`;
    bodySvg += drawRibcage(-12 + uShiftX * 0.55, -52 + uShiftY * 0.78, 6, 114 * ribExpand, 102 * ribExpand, -70 + snfU * 8, 1);
    bodySvg += drawGlacierVeins([
      { pts: [[-84 + uShiftX * 0.7, -158 + uShiftY * 0.9], [-44 + uShiftX * 0.5, -124 + uShiftY * 0.84], [-68 + uShiftX * 0.3, -72 + uShiftY * 0.74], [-34, -22 + riseDrop * 0.65]] },
      { pts: [[-44 + uShiftX * 0.5, -124 + uShiftY * 0.84], [-10 + uShiftX * 0.6, -142 + uShiftY * 0.88]], sub: true },
      { pts: [[-68 + uShiftX * 0.3, -72 + uShiftY * 0.74], [-100, -48 + riseDrop * 0.68]], sub: true },
      { pts: [[-82, 54 + riseDrop * 0.58], [-58, 96 + riseDrop * 0.55], [-86, 128 + riseDrop * 0.52]], sub: true },
    ], { w: 3.4, seed: seed + 39 });
    bodySvg += `</g>`;
    bodySvg += furInk(torsoD, 3.8, seed + 37);

    // Organic frost-tipped dorsal spikes cresting down the rising curved spine
    bodySvg += drawDorsalSpikes([
      [-104, 14 + riseDrop * 0.62],
      [-106 - torsoArch * 0.6 + uShiftX * 0.4, -86 + uShiftY * 0.82],
      [-84 - torsoArch * 0.5 + uShiftX * 0.75, -174 + uShiftY * 0.94],
      [-26 + uShiftX * 0.9, -218 + uShiftY],
      [44 + uShiftX, -198 + uShiftY * 0.96],
    ], { height: lerp(38, 46, rRise), count: 13, sweep: -0.68, seed: seed + 43, side: 1, rim: rAmt });

    // Feathered frost-silver chest ruff cascading below neck
    bodySvg += drawFrostRuff(56 + uShiftX * 0.95, -112 + uShiftY * 0.88, {
      width: 118, length: 68, count: 7, tiltDeg: -16 + snfU * 10, dir: 1, seed: seed + 47,
    });

    // 5. Hero Near Digitigrade Hind Leg planted wide & powerfully (ankle LOCKED to floor while haunch uncoils!)
    const nHipR = [-72, 98 + riseDrop * 0.58];
    const nAnkR = [-156, 304];
    const nHindIK = solveIK2(nHipR, nAnkR, 124, 126, 1); // rear-angled digitigrade hock
    const nearHind = drawSpiderLimb(nHipR, nHindIK.mid, nHindIK.end, {
      w0: 52, w1: 30, w2: 21, back: false, veins: true, rim: rAmt,
      pawOpts: { scale: 0.58, spread: lerp(0.68, 0.60, rRise), side: -1, rot: 12 },
      seed: seed + 53, owner: "yulecat.legL", isLeg: true, planted: true, ox: x, oy: y, sc: scale, fx,
    });
    bodySvg += nearHind.svg;

    // 6. Hero Towering Raised Slashing Forelimb — rises seamlessly with rearRise (0..1), then twists & sweeps
    // forward-downward across the brass oil lamp at snfU (0..1), ZERO pop at rear->snuff transition!
    const hiSh = [-16 + uShiftX * 0.85, -166 + uShiftY * 0.92];
    const raiseEff = clamp(pRaise, 0, 1.05);
    const rearElX = lerp(-66, -58, rRise);
    const rearElY = lerp(-232, -276 - raiseEff * 30, rRise) + uShiftY * 0.55;
    const rearWrX = lerp(42, 68 + raiseEff * 28, rRise);
    const rearWrY = lerp(-298, -334 - raiseEff * 30, rRise) + uShiftY * 0.45;
    const hiEl = snfU > 0
      ? [lerp(rearElX, 56 + uShiftX * 0.5, snfU), lerp(rearElY, -304 + uShiftY * 0.5, snfU) - Math.sin(snfU * Math.PI) * 28]
      : [rearElX, rearElY];
    const hiWr = snfU > 0
      ? [lerp(rearWrX, 224, snfU), lerp(rearWrY, -206, snfU)]
      : [rearWrX, rearWrY];
    const hiArm = drawSpiderLimb(hiSh, hiEl, hiWr, {
      w0: 54,
      w1: snfU > 0 ? lerp(35, 44, snfU) : 35,
      w2: snfU > 0 ? lerp(24, 34, snfU) : 24,
      back: false,
      veins: true,
      rim: rAmt,
      pawOpts: {
        scale: snfU > 0 ? lerp(0.84, 1.42, snfU) : lerp(0.76, 0.84, rRise),
        spread: snfU > 0 ? lerp(0.90, 1.02, snfU) : lerp(0.80, 0.90, rRise),
        slash: snfU > 0 ? lerp(0.42, 0.72, snfU) : lerp(0.24, 0.42, rRise),
        side: -1,
        rot: snfU > 0 ? lerp(-102, -56, snfU) : lerp(-78, -102, rRise),
      },
      seed: seed + 61, owner: "yulecat.L", ox: x, oy: y, sc: scale, fx,
    });
    bodySvg += hiArm.svg;

    let out = `<g transform="translate(${P(x, y)}) scale(${f1(fx * scale)}, ${f1(scale)})">${bodySvg}</g>`;

    const hPos = toScreen(64 + uShiftX, -164 + uShiftY * 0.96 + breathe, x, y, scale, fx);
    const roarTilt = lerp(12, 4, rRise) - snfU * 14;
    out += drawYuleCatHead({
      x: hPos[0], y: hPos[1],
      scale: scale * 0.78,
      yaw: (headYaw !== null ? headYaw : fx * lerp(0.18, 0.28, rRise)),
      tilt: (headTilt !== null ? headTilt : roarTilt) * fx,
      expr: expr || "roar",
      eyeSlit: lerp(0.18, 0.12, rRise),
      jawOpen: jawOpen ?? lerp(0.76, 0.98, rRise),
      breathPhase,
      facing: fx,
      neck: false,
      mist: true,
      rim: rAmt,
      seed: seed + 79,
    });

    lastYule.leftPaw = hiArm.pawScreen;
    lastYule.rightPaw = lowArm.pawScreen;
    lastYule.claws = hiArm.clawsScreen;
    return out;
  }

  // ---- B. EXTERIOR ROOF & EAVES STALKING ('roofEaves' — S01 & S08a!) ----
  // Local y = 0 is the snowy cottage roof eaves lip line:
  // hindquarters & whipping S-wave tail braced high on the pitched roof slope, far forepaw gripping the eaves lip,
  // head craned menacingly low & forward-down toward the glowing window, and hero near 5-clawed forelimb reaching DOWN below the eaves!
  if (mode === "roofEaves") {
    const reachDown = clamp(opts.pawRaise ?? 0.75, 0, 1.15);
    const rd = clamp(reachDown, 0, 1);
    const rotDeg = slopeDeg;
    let bodySvg = "";

    // 1. Whipping S-wave black feline tail braced high above roof ridge
    const tBase = [-200, -162];
    const tailBase = [
      tBase,
      [-264, -196],
      [-312, -248],
      [-308, -308],
      [-262, -342],
    ];
    const tailPts = tailBase.map((pt, i) => {
      if (i === 0) return pt;
      const u = i / (tailBase.length - 1);
      const env = u * u * 0.85 + u * 0.30;
      const ph = t * 4.4 - i * 0.82;
      const dyW = Math.sin(ph) * (18 + Math.abs(tailWag) * 16) * env + wag * 0.35 * u;
      const dxW = Math.cos(ph * 0.78) * 12 * env;
      return [pt[0] + dxW, pt[1] + dyW];
    });
    const tL = [], tR = [];
    for (let i = 0; i < tailPts.length; i++) {
      const u = i / (tailPts.length - 1);
      const w = lerp(18, 7.0, u);
      const pr = tailPts[Math.max(0, i - 1)], nxPt = tailPts[Math.min(tailPts.length - 1, i + 1)];
      const dx = nxPt[0] - pr[0], dy = nxPt[1] - pr[1], l = Math.hypot(dx, dy) || 1;
      tL.push([tailPts[i][0] - (dy / l) * w, tailPts[i][1] + (dx / l) * w]);
      tR.unshift([tailPts[i][0] + (dy / l) * w, tailPts[i][1] - (dx / l) * w]);
    }
    const tailD = smoothPath(tL.concat(tR), true, 0.42);
    const retCid = uid("yretl");
    bodySvg += `<clipPath id="${retCid}"><path d="${tailD}"/></clipPath>`;
    bodySvg += `<path d="${tailD}" fill="${C.pelt}"/>`;
    bodySvg += `<g clip-path="url(#${retCid})">`;
    if (rAmt > 0.01) {
      bodySvg += iceRimStroke(smoothPath(tR.slice().reverse(), false, 0.44), rAmt, { w: 6.8, hiW: 2.2, op: 0.86, hiOp: 0.94 });
    }
    bodySvg += drawGlacierVeins([{ pts: [tailPts[0], tailPts[1], tailPts[2]], sub: true }], { w: 2.2, glow: false, seed: seed + 11 });
    bodySvg += `</g>`;
    bodySvg += furInk(tailD, 3.2, seed + 13);

    // 2. Far Hind Leg braced high on snowy roof slope (solveIK2, L1/L2 = 98/102 = 0.961)
    const fHip = [-146, -138];
    const fAnk = [-156, -30];
    const fHindIK = solveIK2(fHip, fAnk, 98, 102, 1);
    bodySvg += drawSpiderLimb(fHip, fHindIK.mid, fHindIK.end, {
      w0: 38, w1: 22, w2: 15, back: true, veins: true, rim: rAmt,
      pawOpts: { scale: 0.46, spread: 0.72, side: 1, rot: -10 },
      seed: seed + 17, owner: "yulecat.legR", isLeg: true, planted: true, ox: x, oy: y, sc: scale, fx, rotDeg,
    }).svg;

    // 3. Far Foreleg gripping the snowy eaves lip right at y = 0 (solveIK2, L1/L2 = 108/112 = 0.964)
    const fSh = [92, -112 + rd * 8];
    const fWrTarget = [174, -6];
    const fForeIK = solveIK2(fSh, fWrTarget, 108, 112, 1);
    const farFore = drawSpiderLimb(fSh, fForeIK.mid, fForeIK.end, {
      w0: 40, w1: 25, w2: 17, back: true, veins: true, rim: rAmt,
      pawOpts: { scale: 0.58, spread: 0.86, slash: 0.16, side: 1, rot: -16 },
      seed: seed + 29, owner: "yulecat.R", ox: x, oy: y, sc: scale, fx, rotDeg,
    });
    bodySvg += farFore.svg;

    // 4. Colossal Crouched Predator Torso pitched menacingly down toward the eaves lip
    const torsoPts = [
      [-212, -150],
      [-172, -214],
      [-66, -216],
      [58, -172 + rd * 8],
      [138, -118 + rd * 12],
      [142, -52 + rd * 14],
      [66, -28 + rd * 10],
      [-26, -68],
      [-120, -82],
      [-196, -90],
    ];
    const torsoD = shaggyPath(torsoPts, { amp: 11, step: 25, seed: seed + 37, sweepX: -0.6, sweepY: -0.25 });
    const reCid = uid("yret");
    bodySvg += `<clipPath id="${reCid}"><path d="${torsoD}"/></clipPath>`;
    bodySvg += `<path d="${torsoD}" fill="${C.pelt}"/>`;
    bodySvg += `<g clip-path="url(#${reCid})">`;
    bodySvg += `<path d="M-204,-176 Q-58,-236 142,-124 L128,-66 Q-24,-108 -192,-124 Z" fill="${C.peltMid}" opacity="0.84"/>`;
    if (rAmt > 0.01) {
      // Razor polar ice-blue rim light sweeping across haunch crest, arched spine & crouching shoulder ridge!
      bodySvg += iceRimStroke(`M-208,-154 Q-172,-214 -66,-216 Q58,-172 ${P(136, -118 + rd * 12)}`, rAmt, { w: 12.0, hiW: 3.8, op: 0.90, hiOp: 0.98 });
    }
    // Sculpted rolling shoulder blade highlight
    bodySvg += `<path d="M36,-122 Q68,-168 104,-146 Q108,-112 78,-98 Z" fill="${C.peltMid}" opacity="0.72"/>`;
    bodySvg += `<path d="M44,-130 Q72,-162 102,-142" fill="none" stroke="${rAmt > 0.01 ? C.iceRim : C.peltHi}" stroke-width="4.4" stroke-linecap="round" opacity="${f1(rAmt > 0.01 ? clamp(0.76 * rAmt, 0, 0.92) : 0.56)}"/>`;
    bodySvg += `<path d="M-156,-116 Q-28,-112 84,-78 L72,-24 L-150,-66 Z" fill="${C.peltDeep}" opacity="0.86"/>`;
    bodySvg += drawRibcage(-20, -138 + breathe * 0.4, 6, 132, 92, 16, 1);
    bodySvg += drawGlacierVeins([
      { pts: [[48, -158], [80, -126], [108, -86]] },
      { pts: [[80, -126], [42, -104]], sub: true },
      { pts: [[-152, -186], [-172, -142], [-144, -108]] },
      { pts: [[-172, -142], [-196, -124]], sub: true },
    ], { w: 3.4, seed: seed + 43 });
    bodySvg += `</g>`;
    bodySvg += furInk(torsoD, 3.8, seed + 41);

    // 5. Bristling Frost-Tipped Dorsal Spikes cresting down the steep crouching spine
    bodySvg += drawDorsalSpikes([
      [-176, -208],
      [-74, -214],
      [44, -174 + rd * 6],
      [122, -124 + rd * 10],
    ], { height: 48 + rd * 8, count: 14, sweep: -0.68, seed: seed + 47, side: -1, rim: rAmt });

    // Feathered frost-silver chest ruff overhanging the eaves edge
    bodySvg += drawFrostRuff(108, -50 + rd * 12, { width: 112, length: 58, count: 7, tiltDeg: 14, dir: 1, seed: seed + 51 });

    // 6. Near Hind Leg braced powerfully on roof slope (solveIK2, L1/L2 = 100/104 = 0.962)
    const nHip = [-162, -134];
    const nAnk = [-192, -24];
    const nHindIK = solveIK2(nHip, nAnk, 100, 104, 1);
    bodySvg += drawSpiderLimb(nHip, nHindIK.mid, nHindIK.end, {
      w0: 46, w1: 25, w2: 17, back: false, veins: true, rim: rAmt,
      pawOpts: { scale: 0.50, spread: 0.78, side: -1, rot: -12 },
      seed: seed + 59, owner: "yulecat.legL", isLeg: true, planted: true, ox: x, oy: y, sc: scale, fx, rotDeg,
    }).svg;

    // 7. Hero Near 5-Clawed Forelimb reaching/sweeping DOWN below the eaves (solveIK2, L1/L2 = 114/118 = 0.966)
    const nSh = [68, -104 + rd * 8];
    const nWrTarget = [lerp(108, 126, rd), lerp(6, 114, rd) + (reachDown > 1 ? (reachDown - 1) * 28 : 0)];
    const nForeIK = solveIK2(nSh, nWrTarget, 114, 118, 1);
    const nearFore = drawSpiderLimb(nSh, nForeIK.mid, nForeIK.end, {
      w0: 48, w1: 30, w2: 21, back: false, veins: true, rim: rAmt,
      pawOpts: {
        scale: 0.72,
        spread: lerp(0.76, 0.96, rd),
        slash: lerp(0.14, 0.42, rd),
        clawScratches: !!opts.clawScratches,
        side: -1,
        rot: lerp(-16, -6, rd),
      },
      seed: seed + 67, owner: "yulecat.L", ox: x, oy: y, sc: scale, fx, rotDeg,
    });
    bodySvg += nearFore.svg;

    let out = `<g transform="translate(${P(x, y)}) rotate(${f1(rotDeg)}) scale(${f1(fx * scale)}, ${f1(scale)})">${bodySvg}</g>`;

    // 8. Menacing Head craned low & forward-down peering over eaves toward glowing window below
    const hLocalX = 178 + rd * 14;
    const hLocalY = -74 + rd * 24 + breathe;
    const hPos = toScreen(hLocalX, hLocalY, x, y, scale, fx, rotDeg);
    const autoHeadTilt = 26 + rd * 10;
    out += drawYuleCatHead({
      owner: opts.owner || "yulecat",
      x: hPos[0], y: hPos[1],
      scale: scale * 0.72,
      yaw: headYaw !== null ? headYaw : fx * 0.24,
      tilt: (headTilt !== null ? headTilt * fx : autoHeadTilt * fx + rotDeg * 0.45),
      expr: expr || "stalk",
      eyeSlit: lerp(0.18, 0.12, rd),
      jawOpen,
      breathPhase,
      facing: fx,
      neck: false,
      mist: true,
      rim: rAmt,
      seed: seed + 83,
    });

    lastYule.leftPaw = nearFore.pawScreen;
    lastYule.rightPaw = farFore.pawScreen;
    lastYule.claws = nearFore.clawsScreen;
    return out;
  }

  // ---- C. QUADRUPED PREDATOR MODES: 'enter' | 'stalk' | 'crouch' | 'lunge' ----
  const isCrouch = mode === "crouch";
  const isLunge = mode === "lunge";
  const isEnter = mode === "enter";

  const sAmp = clamp(strideAmp, 0, 1);
  const cPress = clamp(clawPress, 0, 1);
  const cCoil = clamp(coil, 0, 1);
  const lExt = clamp(lungeExt, 0, 1);
  const rSkid = clamp(recoilSkid, 0, 1);
  const sDown = clamp(stepDown, 0, 1);

  // Compute 4-beat diagonal feline walk steps (phase offsets: nearFore 0, farHind 0.28, farFore 0.50, nearHind 0.78)
  const stNF = felineStep(stridePhase, 0.00, sAmp, stepReach, stepLift);
  const stFH = felineStep(stridePhase, 0.28, sAmp, stepReach * 0.94, stepLift * 0.88);
  const stFF = felineStep(stridePhase, 0.50, sAmp, stepReach, stepLift);
  const stNH = felineStep(stridePhase, 0.78, sAmp, stepReach * 0.94, stepLift * 0.88);

  // Recoil skid two-phase kinematics (S30):
  // Phase 1 (0..0.28): stiff-legged braking skid & forward sniff
  // Phase 2 (0.28..1.0): violent disgusted spine arch-back & near forepaw recoiling hiss-step backward
  const hasRecoil = rSkid > 0.001;
  const rBrake = hasRecoil ? clamp(rSkid / 0.22, 0, 1) * (1 - clamp((rSkid - 0.26) / 0.16, 0, 1)) : 0;
  const rBackRaw = hasRecoil ? clamp((rSkid - 0.28) / 0.62, 0, 1) : 0;
  const rBack = rBackRaw * rBackRaw * (3 - 2 * rBackRaw);
  const rStepLift = hasRecoil ? Math.sin(clamp((rSkid - 0.28) / 0.56, 0, 1) * Math.PI) : 0;

  // Enter window-sill step-down kinematics (S23): haunches start perched higher on sill, forepaws reach down & settle
  const enterRearLift = isEnter ? (1 - clamp(sDown / 0.82, 0, 1)) * 64 : 0;
  const enterSettle = isEnter
    ? (Math.sin(clamp((sDown - 0.30) / 0.28, 0, 1) * Math.PI) * 14 +
       Math.sin(clamp((sDown - 0.66) / 0.26, 0, 1) * Math.PI) * 10)
    : 0;

  // S25 claw-press weight transfer onto forward-reaching near foreleg
  const pressReach = clamp(cPress / 0.44, 0, 1);
  const pressReachS = pressReach * pressReach * (3 - 2 * pressReach);
  const pressLift = Math.sin(pressReach * Math.PI);
  const pressWeight = clamp((cPress - 0.40) / 0.55, 0, 1);
  const pressWeightS = pressWeight * pressWeight * (3 - 2 * pressWeight);

  // Dynamic body drop, pitch, scapula roll, spine flexion, & coiled tremor
  const coilTremor = cCoil > 0.25 ? Math.sin(t * 24 + seed) * 1.8 * cCoil : 0;
  const scapRoll = (stNF.load * 18 + stFF.load * 10) * sAmp;
  const hipRoll = (stNH.load * 12 + stFH.load * 7) * sAmp;
  const spineWave = Math.sin(stridePhase * Math.PI * 2) * 7.5 * sAmp;

  const baseDrop = isCrouch
    ? (50 + cCoil * 38 + pressWeightS * 12 - rBack * 32)
    : isLunge
      ? lerp(44, -24, lExt)
      : isEnter
        ? (12 + enterSettle)
        : (Math.sin(stridePhase * Math.PI * 4) * 5 * sAmp);
  const bodyDrop = baseDrop + coilTremor;

  const bodyPitch = isLunge
    ? lerp(8, -18, lExt)
    : isCrouch
      ? (8 + cCoil * 10 + pressWeightS * 5 - rBrake * 5 - rBack * 24)
      : isEnter
        ? lerp(16, 2, sDown)
        : (Math.sin(stridePhase * Math.PI * 2 - 0.4) * 2.6 * sAmp);

  // Haunch backward bunch + upward spring wedge during pre-pounce coil (S27/S28) & spine stretch during lunge (S29)
  const haunchShiftX = isCrouch ? (-cCoil * 36 - rBack * 14) : isLunge ? lerp(-28, 10, lExt) : 0;
  const coilHaunchLift = isCrouch ? cCoil * 34 : 0;
  const chestShiftX = isLunge ? lerp(-10, 22, lExt) : isCrouch ? (pressWeightS * 10 - rBack * 26) : 0;
  const rotDeg = bodyPitch * fx + slopeDeg;

  let bodySvg = "";

  // 1. Multi-segment traveling S-wave tail behind haunches (snakes sinuously like a stalking panther!)
  const tBase = [-188 + haunchShiftX, -32 + bodyDrop - coilHaunchLift - enterRearLift * 0.6 - hipRoll * 0.5 - rBack * 18];
  const tailFreq = isLunge ? 5.2 : (cCoil > 0.1 ? 5.2 : (hasRecoil ? 5.8 : 2.6));
  const tailAmp = 10 + Math.abs(tailWag) * 18 + cCoil * 26 + sAmp * 12 + rBack * 22;
  const tailBase = isLunge
    ? [
        tBase,
        [tBase[0] - 66, lerp(-8 + bodyDrop * 0.5, -18, lExt)],
        [tBase[0] - 132, lerp(28 + bodyDrop * 0.4, 14, lExt)],
        [tBase[0] - 186, lerp(16 + bodyDrop * 0.3, 40, lExt)],
        [tBase[0] - 224, lerp(-18, 24, lExt)],
      ]
    : [
        tBase,
        [tBase[0] - 58, tBase[1] + 24 - rBack * 32 - cCoil * 18],
        [tBase[0] - 108, tBase[1] + 64 - rBack * 76 - cCoil * 28],
        [tBase[0] - 152, tBase[1] + 46 - rBack * 108 + cCoil * 14],
        [tBase[0] - 184, tBase[1] - 8 - rBack * 112 + cCoil * 24],
      ];
  const tailPts = tailBase.map((pt, i) => {
    if (i === 0) return pt;
    const u = i / (tailBase.length - 1);
    const env = u * u * 0.85 + u * 0.30;
    const ph = t * tailFreq - i * 0.86 + stridePhase * Math.PI * 2;
    const dyW = Math.sin(ph) * tailAmp * env + wag * 0.35 * u;
    const dxW = Math.cos(ph * 0.72) * tailAmp * 0.28 * env;
    return [pt[0] + dxW, pt[1] + dyW];
  });
  const tL = [], tR = [];
  for (let i = 0; i < tailPts.length; i++) {
    const u = i / (tailPts.length - 1);
    const w = lerp(17, 6.5, u);
    const pr = tailPts[Math.max(0, i - 1)], nxPt = tailPts[Math.min(tailPts.length - 1, i + 1)];
    const dx = nxPt[0] - pr[0], dy = nxPt[1] - pr[1], l = Math.hypot(dx, dy) || 1;
    tL.push([tailPts[i][0] - (dy / l) * w, tailPts[i][1] + (dx / l) * w]);
    tR.unshift([tailPts[i][0] + (dy / l) * w, tailPts[i][1] - (dx / l) * w]);
  }
  const tailD = smoothPath(tL.concat(tR), true, 0.42);
  const qtCid = uid("yqtl");
  bodySvg += `<clipPath id="${qtCid}"><path d="${tailD}"/></clipPath>`;
  bodySvg += `<path d="${tailD}" fill="${C.pelt}"/>`;
  bodySvg += `<g clip-path="url(#${qtCid})">`;
  if (rAmt > 0.01) {
    bodySvg += iceRimStroke(smoothPath(tR.slice().reverse(), false, 0.44), rAmt, { w: 6.4, hiW: 2.1, op: 0.86, hiOp: 0.94 });
  }
  bodySvg += drawGlacierVeins([{ pts: [tailPts[0], tailPts[1], tailPts[2]], sub: true }], { w: 2.0, glow: false, seed: seed + 11 });
  bodySvg += `</g>`;
  bodySvg += furInk(tailD, 3.2, seed + 13);

  // 2. Far Hind Leg (2-bone IK solved — digitigrade rear-pointing hock!)
  const fHip = [-146 + haunchShiftX, -12 + bodyDrop * 0.76 - coilHaunchLift * 0.85 - enterRearLift * 0.72 - stFH.load * 7 * sAmp];
  const fAnkBaseX = isLunge
    ? lerp(-162, -278, lExt)
    : isCrouch
      ? (-160 - rBack * 26)
      : (-138 + stFH.dx);
  const fAnkBaseY = isLunge
    ? lerp(136, 118, lExt)
    : isCrouch
      ? (136 - Math.sin(clamp((rSkid - 0.44) / 0.36, 0, 1) * Math.PI) * 30)
      : (136 - enterRearLift * 0.85 + stFH.dy);
  const fhL1 = isLunge ? lerp(88, 114, lExt) : isCrouch ? lerp(94, 88, cCoil) : 96;
  const fhL2 = isLunge ? lerp(92, 118, lExt) : isCrouch ? lerp(98, 92, cCoil) : 100;
  const fHindIK = solveIK2(fHip, [fAnkBaseX, fAnkBaseY], fhL1, fhL2, 1);
  bodySvg += drawSpiderLimb(fHip, fHindIK.mid, fHindIK.end, {
    w0: 36, w1: 21, w2: 14, back: true, veins: true, rim: rAmt,
    pawOpts: {
      scale: 0.44,
      spread: isLunge ? lerp(0.55, 0.70, lExt) : stFH.spread * 0.82,
      side: 1,
      rot: isLunge ? lerp(-8, 42, lExt) : (-8 + stFH.rotOff),
    },
    seed: seed + 17, owner: "yulecat.legR", isLeg: true, planted: !stFH.inSwing && !isLunge, ox: x, oy: y, sc: scale, fx, rotDeg,
  }).svg;

  // 3. Far Foreleg (2-bone IK solved — creeping feline shoulder roll, zero ground slip!)
  const fSh = [92 + chestShiftX + stFF.dx * 0.12 * sAmp, -36 + bodyDrop * 0.56 - stFF.load * 11 * sAmp - cCoil * 10];
  let fWrTarget;
  if (isLunge) {
    fWrTarget = [lerp(186, 254, lExt), lerp(124, 16, lExt)];
  } else if (isCrouch) {
    // Braking skid plants far foreleg forward; recoil lifts & steps it back cleanly
    const fRecLift = hasRecoil ? Math.sin(clamp((rSkid - 0.52) / 0.38, 0, 1) * Math.PI) * 38 : 0;
    const fRecStep = hasRecoil ? lerp(0, -38, clamp((rSkid - 0.50) / 0.42, 0, 1)) : 0;
    fWrTarget = [232 + rBrake * 26 + fRecStep - pressWeightS * 8, 130 - fRecLift];
  } else if (isEnter) {
    // Steps down onto kitchen planks first (sDown 0..0.46) with distinct alternating paw lift
    const eDown = clamp(sDown / 0.44, 0, 1);
    const eLift = Math.sin(eDown * Math.PI) * 44;
    fWrTarget = [lerp(188, 224, eDown) + stFF.dx * 0.65, lerp(96, 134, eDown) - eLift + stFF.dy * 0.75];
  } else {
    fWrTarget = [174 + stFF.dx, 134 + stFF.dy];
  }
  const ffL1 = isLunge ? lerp(98, 114, lExt) : isCrouch ? lerp(104, 96, cCoil) : 108;
  const ffL2 = isLunge ? lerp(102, 118, lExt) : isCrouch ? lerp(108, 100, cCoil) : 112;
  const fForeIK = solveIK2(fSh, fWrTarget, ffL1, ffL2, 1);
  const farFore = drawSpiderLimb(fSh, fForeIK.mid, fForeIK.end, {
    w0: 38, w1: 24, w2: 16, back: true, veins: true, rim: rAmt,
    pawOpts: {
      scale: 0.54,
      spread: isLunge ? lerp(0.70, 0.92, lExt) : isCrouch ? lerp(0.72, 0.92, Math.max(cCoil, rBrake)) : stFF.spread,
      clawScratches: (isCrouch && (cCoil > 0.55 || rBrake > 0.35)),
      side: 1,
      rot: isLunge ? lerp(-26, -62, lExt) : (-26 + stFF.rotOff - rBrake * 10),
    },
    seed: seed + 29, owner: "yulecat.R", ox: x, oy: y, sc: scale, fx, rotDeg,
  });
  bodySvg += farFore.svg;

  // 4. Gaunt Arched Emaciated Feline Torso + Rolling Scapula + Diagonal Ribcage + Glacier Veins
  const archY = isCrouch
    ? (-76 - cCoil * 34 - rBack * 44 + pressWeightS * 8)
    : isLunge
      ? lerp(-88, -120, lExt)
      : (-114 + bodyDrop * 0.45 - spineWave);
  const scapY = archY - 12 - scapRoll - cCoil * 8 - rBack * 14;
  const rumpY = -88 + bodyDrop * 0.7 - coilHaunchLift * 1.15 - enterRearLift * 0.72 - hipRoll + rBack * 6;
  const torsoPts = [
    [-204 + haunchShiftX, -22 + bodyDrop - coilHaunchLift * 0.9 - enterRearLift * 0.72],
    [-162 + haunchShiftX, rumpY],
    [-58 + haunchShiftX * 0.45, archY],
    [68 + chestShiftX * 0.75, scapY],
    [148 + chestShiftX, -64 + bodyDrop * 0.65 + cCoil * 16 - rBack * 24 + pressWeightS * 10],
    [156 + chestShiftX, 4 + bodyDrop * 0.78 + cCoil * 16 - rBack * 20 + pressWeightS * 12],
    [76 + chestShiftX * 0.6, 36 + bodyDrop * 0.8 + cCoil * 16 - rBack * 16],
    [-22 + haunchShiftX * 0.25, 16 + bodyDrop * 0.78 - coilHaunchLift * 0.35 - rBack * 28 + spineWave * 0.6],
    [-118 + haunchShiftX * 0.7, 24 + bodyDrop * 0.78 - coilHaunchLift * 0.65 - enterRearLift * 0.4],
    [-196 + haunchShiftX, 34 + bodyDrop * 0.78 - coilHaunchLift * 0.8 - enterRearLift * 0.55],
  ];
  const torsoD = shaggyPath(torsoPts, { amp: 10, step: 25, seed: seed + 37, sweepX: -0.6, sweepY: -0.2 });
  const scid = uid("yst");
  bodySvg += `<clipPath id="${scid}"><path d="${torsoD}"/></clipPath>`;
  bodySvg += `<path d="${torsoD}" fill="${C.pelt}"/>`;
  bodySvg += `<g clip-path="url(#${scid})">`;
  bodySvg += `<path d="M${P(-196 + haunchShiftX, -48 + bodyDrop * 0.65 - enterRearLift * 0.5)} Q${P(-44, archY - 24)} ${P(152 + chestShiftX, -72 + bodyDrop * 0.6)} L${P(138 + chestShiftX, -14 + bodyDrop * 0.7)} Q${P(-16, -36 + bodyDrop * 0.6)} ${P(-184 + haunchShiftX, 8 + bodyDrop * 0.7)} Z" fill="${C.peltMid}" opacity="0.82"/>`;
  if (rAmt > 0.01) {
    // Crisp polar ice-blue rim sweeping across haunch crest, arched spine & sloping scapula!
    const spRimD = `M${P(-202 + haunchShiftX, -24 + bodyDrop - coilHaunchLift * 0.9 - enterRearLift * 0.72)} Q${P(-162 + haunchShiftX, rumpY)} ${P(-58 + haunchShiftX * 0.45, archY)} Q${P(68 + chestShiftX * 0.75, scapY)} ${P(146 + chestShiftX, -64 + bodyDrop * 0.65 + cCoil * 16 - rBack * 24 + pressWeightS * 10)}`;
    bodySvg += iceRimStroke(spRimD, rAmt, { w: 11.5, hiW: 3.6, op: 0.88, hiOp: 0.96 });
  }
  // Sculpted creeping big-cat shoulder blade (scapula) contour ridge rolling visibly upward during stance!
  const scX = 76 + chestShiftX * 0.8;
  const scY = scapY + 26;
  bodySvg += `<path d="M${P(scX - 36, scY + 34)} Q${P(scX - 10, scY - 12)} ${P(scX + 26, scY + 4)} Q${P(scX + 34, scY + 36)} ${P(scX + 8, scY + 52)} Z" fill="${C.peltMid}" opacity="${f1(0.55 + (scapRoll / 22) * 0.35)}"/>`;
  bodySvg += `<path d="M${P(scX - 28, scY + 22)} Q${P(scX - 4, scY - 10)} ${P(scX + 24, scY + 8)}" fill="none" stroke="${rAmt > 0.01 ? C.iceRim : C.peltHi}" stroke-width="${f1(3.8 + scapRoll * 0.14)}" stroke-linecap="round" opacity="${f1(rAmt > 0.01 ? clamp((0.58 + (scapRoll / 22) * 0.32) * rAmt, 0, 0.92) : (0.42 + (scapRoll / 22) * 0.40))}"/>`;
  bodySvg += `<path d="M${P(-148 + haunchShiftX * 0.6, -4 + bodyDrop * 0.75)} Q${P(-26, -18 + bodyDrop * 0.75)} ${P(86 + chestShiftX * 0.5, 2 + bodyDrop * 0.78)} L${P(74 + chestShiftX * 0.4, 48 + bodyDrop * 0.8)} L${P(-142 + haunchShiftX * 0.6, 46 + bodyDrop * 0.8)} Z" fill="${C.peltDeep}" opacity="0.86"/>`;
  bodySvg += drawRibcage(-14 + (haunchShiftX + chestShiftX) * 0.3, -34 + bodyDrop * 0.65 - enterRearLift * 0.25 + breathe * 0.45, 6, 128 + (isLunge ? lExt * 14 : 0), 86 + Math.sin(t * 2.6) * 2.5, -12 + bodyPitch * 0.35, 1);
  bodySvg += drawGlacierVeins([
    { pts: [[56 + chestShiftX * 0.6, scapY + 18], [84 + chestShiftX * 0.7, -64 + bodyDrop * 0.6], [112 + chestShiftX * 0.8, -24 + bodyDrop * 0.7]] },
    { pts: [[84 + chestShiftX * 0.7, -64 + bodyDrop * 0.6], [44 + chestShiftX * 0.5, -44 + bodyDrop * 0.6]], sub: true },
    { pts: [[-144 + haunchShiftX, rumpY + 26], [-164 + haunchShiftX, -18 + bodyDrop * 0.78 - enterRearLift * 0.45], [-134 + haunchShiftX, 14 + bodyDrop * 0.8 - enterRearLift * 0.35]] },
    { pts: [[-164 + haunchShiftX, -18 + bodyDrop * 0.78 - enterRearLift * 0.45], [-190 + haunchShiftX, 2 + bodyDrop * 0.8 - enterRearLift * 0.45]], sub: true },
  ], { w: 3.2, seed: seed + 43 });
  bodySvg += `</g>`;
  bodySvg += furInk(torsoD, 3.8, seed + 41);

  // 5. Organic frost-tipped dorsal spikes bristling along arched/flexing spine
  bodySvg += drawDorsalSpikes([
    [-168 + haunchShiftX, rumpY + 6],
    [-68 + haunchShiftX * 0.45, archY + 2],
    [44 + chestShiftX * 0.65, scapY + 2],
    [128 + chestShiftX, -74 + bodyDrop * 0.65 + cCoil * 14 - rBack * 22],
  ], { height: 40 + cCoil * 19 + rBack * 16, count: 14, sweep: -0.70 + cCoil * 0.16 + rBack * 0.20, seed: seed + 47, side: -1, rim: rAmt });

  // Feathered frost-silver chest ruff under neck
  bodySvg += drawFrostRuff(116 + chestShiftX, 14 + bodyDrop * 0.78 + cCoil * 14 - rBack * 20 + pressWeightS * 10, {
    width: 108, length: 54, count: 7, tiltDeg: -10 - rBack * 14, dir: 1, seed: seed + 51,
  });

  // 6. Near Hind Leg (2-bone IK solved — real 4-beat step, deep coil bunch, or explosive lunge extension!)
  const nHip = [-156 + haunchShiftX, -8 + bodyDrop * 0.76 - coilHaunchLift * 0.85 - enterRearLift * 0.74 - stNH.load * 8 * sAmp];
  const nAnkBaseX = isLunge
    ? lerp(-184, -308, lExt)
    : isCrouch
      ? (-182 - rBack * 22)
      : (-168 + stNH.dx);
  const nAnkBaseY = isLunge
    ? lerp(142, 130, lExt)
    : isCrouch
      ? (142 - Math.sin(clamp((rSkid - 0.36) / 0.34, 0, 1) * Math.PI) * 28)
      : (144 - enterRearLift * 0.88 + stNH.dy);
  const nhL1 = isLunge ? lerp(90, 118, lExt) : isCrouch ? lerp(96, 90, cCoil) : 98;
  const nhL2 = isLunge ? lerp(94, 122, lExt) : isCrouch ? lerp(100, 94, cCoil) : 102;
  const nHindIK = solveIK2(nHip, [nAnkBaseX, nAnkBaseY], nhL1, nhL2, 1);
  bodySvg += drawSpiderLimb(nHip, nHindIK.mid, nHindIK.end, {
    w0: 44, w1: 24, w2: 16, back: false, veins: true, rim: rAmt,
    pawOpts: {
      scale: 0.48,
      spread: isLunge ? lerp(0.56, 0.74, lExt) : stNH.spread * 0.84,
      side: -1,
      rot: isLunge ? lerp(-10, 46, lExt) : (-10 + stNH.rotOff),
    },
    seed: seed + 59, owner: "yulecat.legL", isLeg: true, planted: !stNH.inSwing && !isLunge, ox: x, oy: y, sc: scale, fx, rotDeg,
  }).svg;

  // 7. Near Foreleg (2-bone IK solved — diagonal prowl step, S25 deliberate claw-press, S27/S28 anchored coil,
  // S29 wide lunge slash, or S30 braking skid -> recoiling hiss-step!)
  const nSh = [
    72 + chestShiftX + stNF.dx * 0.14 * sAmp + pressReachS * 12,
    -32 + bodyDrop * 0.54 - stNF.load * 13 * sAmp - cCoil * 10 + pressWeightS * 14 - rBack * 14,
  ];
  let nWrTarget;
  let nPawSpread = stNF.spread;
  let nPawSlash = 0.08;
  let nPawRot = -22 + stNF.rotOff;
  let nPawScratch = false;

  if (isLunge) {
    nWrTarget = [lerp(136, 244, lExt), lerp(128, 46 - pRaise * 22, lExt)];
    nPawSpread = lerp(0.72, 0.94, lExt);
    nPawSlash = lerp(0.10, 0.38, lExt);
    nPawRot = lerp(-24, -54, lExt);
  } else if (isCrouch && hasRecoil) {
    // S30: brake forward -> whip up high into defensive recoiling hiss-step backward -> re-plant
    const brakeX = 128 + rBrake * 44;
    const stepBackX = lerp(brakeX, 66, clamp((rSkid - 0.28) / 0.56, 0, 1));
    nWrTarget = [stepBackX, 142 - rStepLift * 68];
    nPawSpread = lerp(0.78, 0.96, Math.max(rBrake, rStepLift));
    nPawSlash = rStepLift * 0.38;
    nPawRot = -20 - rBrake * 12 + rStepLift * 30;
    nPawScratch = rBrake > 0.35;
  } else if (isCrouch && cPress > 0.001) {
    // S25: deliberately lift near forepaw, reach toward kneeling Amma, and press 5 scythe-claws slowly into planks!
    nWrTarget = [lerp(116, 192, pressReachS), 142 - pressLift * 44 + pressWeightS * 3];
    nPawSpread = pressReach < 1 ? lerp(0.70, 0.50, pressLift) : lerp(0.64, 0.96, pressWeightS);
    nPawSlash = lerp(0.08, 0.28, pressWeightS);
    nPawRot = lerp(-22, -16, pressReachS) + pressLift * 22 - pressWeightS * 12;
    nPawScratch = pressWeightS > 0.52;
  } else if (isCrouch) {
    // S27/S28: front paws firmly anchored as haunches bunch high & chest drops low!
    nWrTarget = [128, 142];
    nPawSpread = lerp(0.72, 0.94, cCoil);
    nPawSlash = lerp(0.08, 0.24, cCoil);
    nPawRot = lerp(-22, -32, cCoil);
    nPawScratch = cCoil > 0.52;
  } else if (isEnter) {
    // S23: reaches down second (sDown 0.16..0.72) with bold paw lift & weight settle onto kitchen planks
    const eDown = clamp((sDown - 0.16) / 0.54, 0, 1);
    const eLift = Math.sin(eDown * Math.PI) * 48;
    nWrTarget = [lerp(100, 134, eDown) + stNF.dx * 0.65, lerp(108, 142, eDown) - eLift + stNF.dy * 0.75];
    nPawSpread = lerp(0.54, 0.86, eDown);
    nPawRot = -18 + eLift * 0.45 + stNF.rotOff * 0.5;
  } else {
    // S24: full 4-beat diagonal prowl walk!
    nWrTarget = [114 + stNF.dx, 142 + stNF.dy];
  }

  const nfL1 = isLunge ? lerp(96, 114, lExt) : isCrouch ? lerp(102, 92, cCoil) : 104;
  const nfL2 = isLunge ? lerp(100, 118, lExt) : isCrouch ? lerp(106, 96, cCoil) : 108;
  const nForeIK = solveIK2(nSh, nWrTarget, nfL1, nfL2, 1);
  const nearFore = drawSpiderLimb(nSh, nForeIK.mid, nForeIK.end, {
    w0: 46, w1: 28, w2: 19, back: false, veins: true, rim: rAmt,
    pawOpts: {
      scale: 0.60,
      spread: nPawSpread,
      slash: nPawSlash,
      clawScratches: nPawScratch,
      side: -1,
      rot: nPawRot,
    },
    seed: seed + 67, owner: "yulecat.L", ox: x, oy: y, sc: scale, fx, rotDeg,
  });
  bodySvg += nearFore.svg;

  let out = `<g transform="translate(${P(x, y)}) rotate(${f1(rotDeg)}) scale(${f1(fx * scale)}, ${f1(scale)})">${bodySvg}</g>`;

  // 8. Hero Frost-Mask Head attached forward of shoulders (predator-stabilized low prowl, coil drop, lunge thrust, or violent recoil whip!)
  const hLocalX = isCrouch
    ? (196 + pressWeightS * 12 + rBrake * 24 - rBack * 38)
    : isLunge
      ? lerp(194, 210, lExt)
      : (186 + Math.sin(stridePhase * Math.PI * 2) * 5 * sAmp);
  const hLocalY = isCrouch
    ? (10 + cCoil * 34 + pressWeightS * 16 + rBrake * 8 - rBack * 50 + breathe)
    : isLunge
      ? lerp(6, -78, lExt) + breathe
      : (-44 + bodyDrop * 0.58 + Math.cos(stridePhase * Math.PI * 2) * 3.5 * sAmp + breathe);
  const hPos = toScreen(hLocalX, hLocalY, x, y, scale, fx, rotDeg);
  const hExpr = expr || (isLunge ? "roar" : isCrouch ? "stalk" : isEnter ? "sniff" : "snarl");
  const autoHeadTilt = isCrouch
    ? (12 + pressWeightS * 8 + cCoil * 7 + rBrake * 4 - rBack * 30)
    : isLunge
      ? lerp(12, -8, lExt)
      : isEnter
        ? lerp(16, 6, sDown)
        : (6 + Math.sin(stridePhase * Math.PI * 2 + 0.5) * 3.5 * sAmp);
  const autoHeadYaw = fx * (0.28 + Math.sin(stridePhase * Math.PI * 2) * 0.08 * sAmp - rBack * 0.14);
  out += drawYuleCatHead({
    x: hPos[0], y: hPos[1],
    scale: scale * 0.68,
    yaw: headYaw !== null ? headYaw : autoHeadYaw,
    tilt: (headTilt !== null ? headTilt * fx : autoHeadTilt * fx + slopeDeg * 0.45),
    expr: hExpr,
    eyeSlit: isLunge ? 0.14 : (cCoil > 0.3 ? lerp(0.20, 0.11, cCoil) : 0.20),
    jawOpen,
    breathPhase,
    facing: fx,
    neck: false,
    mist: isLunge || mode === "stalk" || (isCrouch && (jawOpen ?? 0.12) > 0.35),
    rim: rAmt,
    seed: seed + 83,
  });

  lastYule.leftPaw = nearFore.pawScreen;
  lastYule.rightPaw = farFore.pawScreen;
  lastYule.claws = nearFore.clawsScreen;
  return out;
}

// =========================================================================
// EXPORT 6: drawYuleCatShadow — Menacing Feline Predator Silhouette
// Matches bottom-right panel of yule-cat-sheet.jpg (organic spiky hunched back, sharp ears, gaping fanged jaws, digitigrade legs, whip tail)
// =========================================================================
export function drawYuleCatShadow(opts = {}) {
  const {
    x = 540,
    y = 1200,
    scale = 1,
    facing = -1,    // -1 prowling left, +1 prowling right
    opacity = 0.78,
    skewX = 0,
    scaleY = 1,
    ribSlits = true,
    seed = 1,
  } = opts;

  const fx = facing >= 0 ? 1 : -1;
  const fill = "#0a0912";
  const edge = "#1c182a";

  // Organic sinuous predatory feline shadow (facing RIGHT +x, mirrored by fx = -1)
  const silD =
    // Snarling muzzle -> brow -> twin swept sharp lynx ears
    `M252,-42 Q234,-54 218,-62 L212,-106 Q196,-86 188,-74 L172,-112 Q158,-86 148,-76 ` +
    // Swept organic shaggy frost-spiked hunched spine (curved locks, NOT boxy teeth!)
    `Q124,-96 106,-88 Q82,-118 62,-98 Q36,-126 12,-104 Q-16,-124 -42,-100 Q-72,-116 -96,-92 Q-128,-96 -152,-70 ` +
    // Haunch curving into long sinuous whip tail curling high behind
    `Q-184,-62 -208,-30 C-238,8 -276,68 -324,48 C-356,34 -358,-12 -330,-24 ` +
    `C-316,-30 -306,-14 -316,-4 C-332,6 -324,26 -302,30 C-268,36 -242,-26 -196,-52 ` +
    // Near digitigrade hind leg (thigh -> swept-back hock -> clawed paw)
    `Q-174,8 -204,68 L-184,136 L-156,144 L-154,132 L-172,72 L-134,14 ` +
    // Far hind leg stepping forward
    `L-118,74 L-134,138 L-104,144 L-96,132 L-92,66 L-102,4 ` +
    // Sunken gaunt hollow feline belly -> prowling spider forelegs
    `Q-20,-18 64,6 L44,72 L16,132 L40,144 L58,134 L74,76 L102,18 ` +
    `L138,78 L184,134 L214,136 L214,122 L166,68 L144,4 ` +
    // Shaggy chest ruff -> gaping fanged lower jaw -> upper canine fangs
    `Q164,8 178,-6 Q188,-16 206,-10 L234,-12 L242,-22 L216,-28 L248,-34 Z`;

  let s = `<path d="${silD}" fill="${edge}" opacity="${f1(opacity * 0.42)}" transform="translate(5, 4) scale(1.018)"/>`;
  s += `<path d="${silD}" fill="${fill}" opacity="${f1(opacity)}"/>`;

  // Subtle curved rib slits catching warm hearth glow inside silhouette
  if (ribSlits) {
    let rd = "";
    for (let i = 0; i < 5; i++) {
      const rx = -42 + i * 21;
      rd += `M${P(rx, -66)} Q${P(rx + 12, -38)} ${P(rx - 4, -14)} `;
    }
    s += `<path d="${rd}" fill="none" stroke="#644a32" stroke-width="4.0" stroke-linecap="round" opacity="${f1(opacity * 0.44)}"/>`;
  }

  return `<g transform="translate(${P(x, y)}) skewX(${f1(skewX)}) scale(${f1(fx * scale)}, ${f1(scale * scaleY)})">${s}</g>`;
}
