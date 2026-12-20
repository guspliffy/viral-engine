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
  ruff: E.catRuff,
  ruffS: E.catRuffS,
  ruffMid: "#9cb4ca",
  ruffHi: "#e8f3fc",
  mask: E.catFrostMask,
  maskS: E.catFrostMaskS,
  maskDeep: "#637b94",
  maskHi: "#f0f7fd",
  glacier: E.catGlacier,
  glacierHi: E.catGlacierHi,
  glacierGlow: "#72ace0",
  rib: E.catRib,
  ribHi: "#b4cbe0",
  ribShade: "#090b12",
  socket: E.catEyeSocket,
  eyeOuter: E.catEyeOuter,
  eyeMid: "#ffa41c",
  eyeCore: E.catEyeCore,
  eyeHot: "#fff8c4",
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
// Spikes are dark pelt rooted into the spine, frosted silver-white along their upper swept wind-edges!
function drawDorsalSpikes(spinePts, { height = 38, count = 13, sweep = -0.68, seed = 1, side = -1 } = {}) {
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

    s += `<path d="${fullD}" fill="${C.pelt}"/>`;
    s += `<path d="${frostD}" fill="${C.ruff}" opacity="${f1(0.84 + 0.14 * env)}"/>`;
    s += `<path d="M${P(lerp(p0.x, tipX, 0.35), lerp(p0.y, tipY, 0.35))} Q${P(lerp(c1x, tipX, 0.55), lerp(c1y, tipY, 0.55))} ${P(tipX, tipY)}" fill="none" stroke="${C.ruffHi}" stroke-width="${f1(1.6 + env * 1.1)}" stroke-linecap="round" opacity="0.86"/>`;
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
    s += `<path d="${hollow}" fill="none" stroke="${C.ribShade}" stroke-width="${f1(w * 1.75)}" stroke-linecap="round" opacity="0.86"/>`;
    // Curved skeletal crescent rib (thickest mid-belly, tapering sharply at spine & sternum)
    const ribD = `M${P(rx - slant * 0.45, -h * 0.48)} ` +
      `Q${P(rx + bow, -h * 0.04)} ${P(rx + slant * 0.45, h * 0.46)} ` +
      `Q${P(rx + bow * 0.56, -h * 0.02)} ${P(rx - slant * 0.45 - w * 0.72 * dir, -h * 0.44)} Z`;
    s += `<path d="${ribD}" fill="${C.rib}" opacity="0.90"/>`;
    s += `<path d="M${P(rx - slant * 0.3, -h * 0.38)} Q${P(rx + bow * 0.86, -h * 0.04)} ${P(rx + slant * 0.35, h * 0.36)}" fill="none" stroke="${C.ribHi}" stroke-width="${f1(Math.max(1.3, w * 0.30))}" stroke-linecap="round" opacity="0.82"/>`;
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
    s += `<path d="${rimD}" fill="none" stroke="${C.clawEdge}" stroke-width="${f1(Math.max(2.4, baseW * 0.24))}" stroke-linecap="round" opacity="0.95"/>`;
    s += `<path d="${rimD}" fill="none" stroke="${C.clawEdgeHi}" stroke-width="${f1(Math.max(1.1, baseW * 0.10))}" stroke-linecap="round" opacity="0.90"/>`;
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
function drawPawLocal({ spread = 0.68, slash = 0, side = -1, wrist = true, armLen = 1, armBend = 0, clawScratches = false, seed = 1, detailed = true, ox = 0, oy = 0, sc = 1, fx = 1, rotDeg = 0 } = {}) {
  const sp = clamp(spread, 0, 1.2);
  const sl = clamp(slash, -1, 1);
  const sDir = side >= 0 ? 1 : -1;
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
    s += drawScytheClaw(rx, ry, dg.cx, dg.cy, dg.bend, dg.clawW, { lw: detailed ? 2.5 : 2.1 });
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
    seed = 1,
  } = opts;

  const paw = drawPawLocal({
    spread, slash, side, wrist, armLen, armBend, clawScratches, seed, detailed: true,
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
// EXPORT 3: drawYuleCatHead — Hero Sculpted Frost-Mask Feline Head
// Expressions: 'snarl' | 'grin' | 'sniff' | 'hiss' | 'recoil' | 'stalk' | 'roar' | 'darkEyes'
// =========================================================================
export function drawYuleCatHead(opts = {}) {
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
      // Sculpted moonlit shoulder ridge highlights
      s += `<path d="M-266,258 Q-204,174 -126,118 M266,258 Q204,174 126,118" fill="none" stroke="${C.peltHi}" stroke-width="5.6" stroke-linecap="round" opacity="0.46"/>`;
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
      s += drawDorsalSpikes([[-262, 240], [-198, 162], [-118, 102]], { height: 28, count: 6, sweep: -0.58, seed: seed + 11, side: 1 });
      s += drawDorsalSpikes([[118, 102], [198, 162], [262, 240]], { height: 28, count: 6, sweep: 0.58, seed: seed + 13, side: 1 });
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
      return `<g transform="translate(${P(ex, ey)}) rotate(${f1(pinRot)})">` +
        `<path d="${outerD}" fill="${C.pelt}"/>` +
        `<path d="${innerD}" fill="${C.earIn}"/>` +
        `<path d="M${P(side * 14, 10)} Q${P(side * 34, -34)} ${P(side * 46, -84)} Q${P(side * 32, -24)} ${P(side * 26, 22)} Z" fill="${C.earInDeep}" opacity="0.72"/>` +
        `<path d="${frostTuft}" fill="${C.ruff}" opacity="0.92"/>` +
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
      const rimD = `M${P(side * 10, -8)} C${P(side * 28, -48)} ${P(side * 44, -88)} ${P(side * 58, -122)}`;
      return `<g transform="translate(${P(ex, ey)}) rotate(${f1(pinRot)})">` +
        `<path d="${outerD}" fill="#0d0f1a" stroke="#06070d" stroke-width="2.6" stroke-linejoin="round"/>` +
        `<path d="M${P(side * 54, -114)} L${P(side * 70, -138)} L${P(side * 61, -106)} Z" fill="#0d0f1a" stroke="#06070d" stroke-width="2.0" stroke-linejoin="round"/>` +
        `<path d="${rimD}" fill="none" stroke="#252e46" stroke-width="2.2" stroke-linecap="round" opacity="0.56"/>` +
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
    s += drawDarkEar(-1);
    s += drawDarkEar(1);
    // Shaggy jagged cranium & flared lynx cheek spikes in dark charcoal-indigo with pitch-black inner core
    s += `<path d="${skullD}" fill="#0d0f1a" stroke="#06070d" stroke-width="2.8" stroke-linejoin="round"/>`;
    s += `<path d="M-84,-76 Q0,-92 84,-76 L108,16 L58,76 L-58,76 L-108,16 Z" fill="#06070d" opacity="0.88"/>`;
    // Subtle moonlit indigo frost edge catching upper crown & cheek spikes against bright sky/moon
    s += `<path d="M-136,12 Q-112,-34 -76,-84 Q-32,-104 0,-98 Q32,-104 76,-84 Q112,-34 136,12" fill="none" stroke="#28324c" stroke-width="2.4" stroke-linecap="round" opacity="0.52"/>`;
    // Faint jagged frost-ruff needle glints along shadow collar
    s += `<path d="M-98,86 L-80,124 L-58,92 L-34,132 L-8,98 L16,136 L40,94 L66,128 L86,88" fill="none" stroke="#2c3854" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" opacity="0.46"/>`;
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
    // Sculpted chiseled cheekbone underside shadows
    s += `<path d="M${P(mx - 104, 6 - chLift)} Q${P(mx - 66, 26 - chLift * 0.5)} ${P(mx - 38, 34)} L${P(mx - 44, 58)} L${P(mx - 104, 46)} Z" fill="${C.maskS}" opacity="0.90"/>`;
    s += `<path d="M${P(mx + 104, 6 - chLift)} Q${P(mx + 66, 26 - chLift * 0.5)} ${P(mx + 38, 34)} L${P(mx + 44, 58)} L${P(mx + 104, 46)} Z" fill="${C.maskS}" opacity="0.90"/>`;
    // Nose bridge contour walls
    s += `<path d="M${P(mx - 15, -46)} L${P(mx - 20, 24)} L${P(mx - 8, 28)} L${P(mx - 6, -34)} Z" fill="${C.maskS}" opacity="0.74"/>`;
    s += `<path d="M${P(mx + 15, -46)} L${P(mx + 20, 24)} L${P(mx + 8, 28)} L${P(mx + 6, -34)} Z" fill="${C.maskS}" opacity="0.74"/>`;
    // Bone-white highlight crest along brow & nose bridge
    s += `<path d="M${P(mx - 24, -76)} L${P(mx, -62)} L${P(mx + 24, -76)} L${P(mx + 8, -42)} L${P(mx + 6, 20 + snoutPush * 0.4)} L${P(mx - 6, 20 + snoutPush * 0.4)} L${P(mx - 8, -42)} Z" fill="${C.maskHi}" opacity="0.80"/>`;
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

    // Soft multi-layered molten-amber glow halo (subtle diffused ember aura in darkEyes, zero hard brown ovals!)
    if (isDark) {
      es += `<ellipse cx="${f1(ex + side * 4)}" cy="${f1(ey + 2)}" rx="46" ry="26" fill="${C.eyeOuter}" opacity="0.09"/>`;
      es += `<ellipse cx="${f1(ex + side * 4)}" cy="${f1(ey + 2)}" rx="36" ry="20" fill="${C.eyeOuter}" opacity="0.14"/>`;
      es += `<ellipse cx="${f1(ex + side * 4)}" cy="${f1(ey + 2)}" rx="28" ry="15" fill="${C.eyeMid}" opacity="0.22"/>`;
    } else {
      es += `<ellipse cx="${f1(ex + side * 3)}" cy="${f1(ey + 2)}" rx="28" ry="18" fill="${C.eyeOuter}" opacity="0.22"/>`;
    }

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
    owner: "yulecat",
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
// INTERNAL: Smooth Organic Muscular Feline Limb (curved organic bicep/calf + elbow fur tuft + glacier fissures)
// =========================================================================
function drawSpiderLimb(p0, p1, p2, {
  w0 = 46, w1 = 28, w2 = 19,
  veins = true,
  back = false,
  pawOpts = null,
  seed = 1,
  owner = null,
  isLeg = false,
  ox = 0, oy = 0, sc = 1, fx = 1,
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
  const cid = uid("ylb");
  let s = `<clipPath id="${cid}"><path d="${limbD}"/></clipPath>`;
  s += `<path d="${limbD}" fill="${back ? C.peltDeep : C.pelt}"/>`;
  s += `<g clip-path="url(#${cid})">`;
  if (!back) {
    // Muscular front/top moonlit slate plane
    const midD = smoothPath([aL, u1L, mL, l1L, eL, p2, p1, p0], true, 0.42);
    s += `<path d="${midD}" fill="${C.peltMid}" opacity="0.86"/>`;
    // Crisp sculpted moonlit rim highlight along outer muscle edge
    const rimD = smoothPath([
      [aL[0] - s1.nx * 5, aL[1] - s1.ny * 5],
      [u1L[0] - s1.nx * 4, u1L[1] - s1.ny * 4],
      [mL[0] - bnx * 4, mL[1] - bny * 4],
      [l1L[0] - s2.nx * 3, l1L[1] - s2.ny * 3],
      [eL[0] - s2.nx * 3, eL[1] - s2.ny * 3],
    ], false, 0.45);
    s += `<path d="${rimD}" fill="none" stroke="${C.peltHi}" stroke-width="5.6" stroke-linecap="round" opacity="0.56"/>`;
  } else {
    s += `<path d="${smoothPath([aL, u1L, mL, l1L, eL, p2, p1, p0], true, 0.42)}" fill="${C.pelt}" opacity="0.72"/>`;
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
      seed: seed + 13,
      detailed: !back,
      ox: ox + p2[0] * fx * sc,
      oy: oy + p2[1] * sc,
      sc: sc * pSc,
      fx,
      rotDeg: pRot,
    });
    s += `<g transform="translate(${P(p2[0], p2[1])}) rotate(${f1(pRot)}) scale(${f1(pSc)})">${paw.svg}</g>`;
    clawsScreen = paw.clawsScreen;
  }

  const sP0 = toScreen(p0[0], p0[1], ox, oy, sc, fx);
  const sP1 = toScreen(p1[0], p1[1], ox, oy, sc, fx);
  const sP2 = toScreen(p2[0], p2[1], ox, oy, sc, fx);
  if (owner) {
    if (isLeg) {
      logLeg({
        owner, fig: "yulecat",
        hip: sP0, knee: sP1, ankle: sP2, heel: sP2,
        toe: clawsScreen[2] || [sP2[0] + fx * 30 * sc, sP2[1] + 20 * sc],
        creature: true, planted: true,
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
    t = 0,
    seed = 1,
  } = opts;

  const fx = facing >= 0 ? 1 : -1;
  const rch = clamp(reach, 0, 1.15);
  const breathe = Math.sin(t * 2.8) * 5;

  if (mode === "crackPeek") {
    let s = `<g transform="translate(${P(x, y)}) scale(${f1(scale)})">`;
    s += `<path d="M-190,-180 Q0,-230 190,-180 L210,180 L-210,180 Z" fill="${C.peltDeep}" opacity="0.94"/>`;
    const pL = drawPawLocal({ spread: 0.75, side: -1, wrist: false, seed: seed + 1 });
    const pR = drawPawLocal({ spread: 0.75, side: 1, wrist: false, seed: seed + 2 });
    s += `<g transform="translate(-148, 38) rotate(-32) scale(0.58)">${pL.svg}</g>`;
    s += `<g transform="translate(148, 38) rotate(32) scale(0.58)">${pR.svg}</g>`;
    s += `</g>`;
    s += drawYuleCatHead({
      x, y: y - 10 + breathe * 0.5, scale: scale * 0.94,
      yaw: fx * 0.25, tilt: fx * -5, expr: expr || "stalk",
      jawOpen: jawOpen ?? 0.28, eyeSlit: 0.16, neck: false, mist: true,
      breathPhase, facing: fx, seed: seed + 5,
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
    w0: 38, w1: 23, w2: 16, back: true, veins: true,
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
  bodySvg += drawDorsalSpikes(spinePts, { height: 46, count: 14, sweep: -0.72, seed: seed + 33, side: -1 });

  // 4. Organic feathered frost-silver chest ruff beneath throat!
  bodySvg += drawFrostRuff(10, 48, { width: 158, length: 78, count: 8, tiltDeg: -10, dir: 1, seed: seed + 41 });

  // 5. Hero Near-Side Spider-Long Foreleg thrusting down onto sill/table (balanced feline upper/forearm proportions!)
  const nearSh = [-34, -46];
  const nearEl = isRecoil ? [-88, 72] : isTable ? [-92, 98] : [-96, 108];
  const nearWr = isRecoil ? [-12, 178] : isTable ? [8 + rch * 20, 236] : [20 + rch * 24, 234];
  const nearLimb = drawSpiderLimb(nearSh, nearEl, nearWr, {
    w0: 46, w1: 28, w2: 20, back: false, veins: true,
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
    seed: seed + 211,
  });

  lastYule.leftPaw = nearLimb.pawScreen;
  lastYule.rightPaw = farLimb.pawScreen;
  lastYule.claws = nearLimb.clawsScreen;
  return out;
}

// =========================================================================
// EXPORT 5: drawYuleCatStalk — Full-Body Interior Predator
// Modes: 'enter' | 'stalk' | 'crouch' | 'lunge' | 'rear' | 'snuff'
// Matches yule-cat-sheet.jpg (roof/floor stalk) & key-I3-climax.jpg (rearing climax)
// =========================================================================
export function drawYuleCatStalk(opts = {}) {
  const {
    mode = "stalk",   // 'enter' | 'stalk' | 'crouch' | 'lunge' | 'rear' | 'snuff'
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
    t = 0,
    seed = 1,
  } = opts;

  const fx = facing >= 0 ? 1 : -1;
  const wag = tailWag * 26 + Math.sin(t * 2.4) * 10;
  const breathe = Math.sin(t * 2.6) * 4;
  const pRaise = clamp(pawRaise, 0, 1.15);

  // ---- A. TOWERING REARING CLIMAX / LAMP SNUFF ('rear' | 'snuff' — matches key-I3-climax.jpg!) ----
  if (mode === "rear" || mode === "snuff") {
    const isSnuff = mode === "snuff";
    const snfU = isSnuff ? clamp(snuffProgress !== null ? snuffProgress : (pRaise - 0.82) / 0.33, 0, 1) : 0;
    let bodySvg = "";

    // 1. Sweeping S-curve black feline tail rising high behind rump & curling inside frame (matches key-I3-climax.jpg!)
    const tailPts = [
      [-88, 92], [-152, 66], [-188, -6], [-192, -104], [-156, -206], [-128, -284], [-174 - wag * 0.35, -310 + wag * 0.45],
    ];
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
    bodySvg += `<path d="${tD}" fill="${C.pelt}"/>`;
    bodySvg += `<path d="${smoothPath(tailPts, false, 0.45)}" fill="none" stroke="${C.peltHi}" stroke-width="5.2" stroke-linecap="round" opacity="0.50"/>`;
    bodySvg += drawGlacierVeins([
      { pts: [[-116, 78], [-164, 34], [-188, -32]], sub: true },
      { pts: [[-184, -108], [-158, -184]], sub: true },
    ], { w: 2.4, glow: false, seed: seed + 7 });
    bodySvg += furInk(tD, 3.6, seed + 5);

    // 2. Far Digitigrade Hind Leg braced forward-down
    const farHind = drawSpiderLimb([-36, 94], [52, 178], [22, 294], {
      w0: 44, w1: 26, w2: 18, back: true, veins: true,
      pawOpts: { scale: 0.54, spread: 0.55, side: 1, rot: -10 },
      seed: seed + 11, owner: "yulecat.legR", isLeg: true, ox: x, oy: y, sc: scale, fx,
    });
    bodySvg += farHind.svg;

    // 3. Lower Forearm slashing forward-down menacingly
    const lowSh = [44, -108];
    const lowEl = [136, -64];
    const lowWr = [178, 22];
    const lowArm = drawSpiderLimb(lowSh, lowEl, lowWr, {
      w0: 44, w1: 28, w2: 20, back: true, veins: true,
      pawOpts: { scale: 0.68, spread: 0.84, slash: 0.25, side: 1, rot: -20 },
      seed: seed + 23, owner: "yulecat.R", ox: x, oy: y, sc: scale, fx,
    });
    bodySvg += lowArm.svg;

    // 4. Sinuous Feline Arched Rearing Torso (pinched gaunt waist, broad flared ribcage, hunched beastly shoulders!)
    const torsoPts = [
      [-104, 114], [-118, 42], [-88, -14], [-112, -96], [-86, -178], [-22, -224],
      [62, -196], [96, -124], [64, -48], [26, 20], [18, 92], [-42, 132],
    ];
    const torsoD = shaggyPath(torsoPts, {
      amp: 11, step: 25, seed: seed + 31, sweepX: -0.5, sweepY: -0.4,
      skipFn: (_mx, my) => my > 84,
    });
    const rcid = uid("yrt");
    bodySvg += `<clipPath id="${rcid}"><path d="${torsoD}"/></clipPath>`;
    bodySvg += `<path d="${torsoD}" fill="${C.pelt}"/>`;
    bodySvg += `<g clip-path="url(#${rcid})">`;
    bodySvg += `<path d="M-126,-178 Q-48,-228 66,-184 L32,-62 Q-64,-52 -118,-18 Z" fill="${C.peltMid}" opacity="0.76"/>`;
    bodySvg += `<path d="M-24,-108 L92,-124 L42,84 L-44,126 Z" fill="${C.peltDeep}" opacity="0.78"/>`;
    bodySvg += drawRibcage(-12, -52, 6, 114, 102, -70, 1);
    bodySvg += drawGlacierVeins([
      { pts: [[-84, -158], [-44, -124], [-68, -72], [-34, -22]] },
      { pts: [[-44, -124], [-10, -142]], sub: true },
      { pts: [[-68, -72], [-100, -48]], sub: true },
      { pts: [[-82, 54], [-58, 96], [-86, 128]], sub: true },
    ], { w: 3.4, seed: seed + 39 });
    bodySvg += `</g>`;
    bodySvg += furInk(torsoD, 3.8, seed + 37);

    // Organic frost-tipped dorsal spikes cresting down the curved beastly spine
    bodySvg += drawDorsalSpikes([
      [-104, 14], [-106, -86], [-84, -174], [-26, -218], [44, -198],
    ], { height: 42, count: 13, sweep: -0.68, seed: seed + 43, side: 1 });

    // Feathered frost-silver chest ruff cascading below neck
    bodySvg += drawFrostRuff(56, -112, { width: 118, length: 68, count: 7, tiltDeg: -16, dir: 1, seed: seed + 47 });

    // 5. Hero Near Digitigrade Hind Leg planted wide & powerfully
    const nearHind = drawSpiderLimb([-72, 98], [-142, 198], [-156, 304], {
      w0: 52, w1: 30, w2: 21, back: false, veins: true,
      pawOpts: { scale: 0.58, spread: 0.60, side: -1, rot: 12 },
      seed: seed + 53, owner: "yulecat.legL", isLeg: true, ox: x, oy: y, sc: scale, fx,
    });
    bodySvg += nearHind.svg;

    // 6. Hero Towering Raised Slashing Forelimb — thick, muscled, smooth predatory arc (ZERO geometric 90-deg kink!)
    // In 'snuff' mode, sweeps smoothly forward & downward across the hanging lamp/camera while scaling up ATTACHED!
    const hiSh = [-16, -166];
    const rearEl = [-58, -276 - pRaise * 32];
    const rearWr = [68 + pRaise * 30, -334 - pRaise * 32];
    const hiEl = isSnuff
      ? [lerp(-58, 56, snfU), lerp(-306, -304, snfU) - Math.sin(snfU * Math.PI) * 28]
      : rearEl;
    const hiWr = isSnuff
      ? [lerp(94, 224, snfU), lerp(-364, -206, snfU)]
      : rearWr;
    const hiArm = drawSpiderLimb(hiSh, hiEl, hiWr, {
      w0: 54,
      w1: isSnuff ? lerp(35, 44, snfU) : 35,
      w2: isSnuff ? lerp(24, 34, snfU) : 24,
      back: false,
      veins: true,
      pawOpts: {
        scale: isSnuff ? lerp(0.84, 1.42, snfU) : 0.84,
        spread: isSnuff ? lerp(0.90, 1.02, snfU) : 0.90,
        slash: isSnuff ? lerp(0.42, 0.72, snfU) : 0.42,
        side: -1,
        rot: isSnuff ? lerp(-102, -56, snfU) : -102,
      },
      seed: seed + 61, owner: "yulecat.L", ox: x, oy: y, sc: scale, fx,
    });
    bodySvg += hiArm.svg;

    let out = `<g transform="translate(${P(x, y)}) scale(${f1(fx * scale)}, ${f1(scale)})">${bodySvg}</g>`;

    const hPos = toScreen(64, -164 + breathe, x, y, scale, fx);
    out += drawYuleCatHead({
      x: hPos[0], y: hPos[1],
      scale: scale * 0.78,
      yaw: fx * 0.25,
      tilt: (isSnuff ? -8 : 6) * fx,
      expr: expr || "roar",
      eyeSlit: 0.16,
      jawOpen: jawOpen ?? 0.88,
      breathPhase,
      facing: fx,
      neck: false,
      mist: true,
      seed: seed + 79,
    });

    lastYule.leftPaw = hiArm.pawScreen;
    lastYule.rightPaw = lowArm.pawScreen;
    lastYule.claws = hiArm.clawsScreen;
    return out;
  }

  // ---- B. QUADRUPED PREDATOR MODES: 'enter' | 'stalk' | 'crouch' | 'lunge' ----
  const isCrouch = mode === "crouch";
  const isLunge = mode === "lunge";
  const isEnter = mode === "enter";

  const bodyDrop = isCrouch ? 58 : isLunge ? -24 : isEnter ? 14 : 0;
  const bodyPitch = isLunge ? -18 : isCrouch ? 8 : isEnter ? 4 : 0;

  let bodySvg = "";

  // 1. Long whip-like curling tail behind haunches
  const tBase = [-188, -32 + bodyDrop];
  const tailPts = isLunge
    ? [tBase, [-258, -16], [-322, 18], [-374, 44 + wag * 0.6]]
    : [tBase, [-252, -2 + bodyDrop], [-298, 48 + bodyDrop * 0.5], [-344, 34 + wag * 0.5], [-368, -22 + wag]];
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
  bodySvg += `<path d="${tailD}" fill="${C.pelt}"/>`;
  bodySvg += drawGlacierVeins([{ pts: [tailPts[0], tailPts[1], tailPts[2]], sub: true }], { w: 2.0, glow: false, seed: seed + 11 });
  bodySvg += furInk(tailD, 3.2, seed + 13);

  // 2. Far Hind Leg
  const fHip = [-146, -12 + bodyDrop];
  const fKnee = isLunge ? [-216, 48] : isCrouch ? [-198, 66] : [-176, 56 + bodyDrop * 0.4];
  const fAnk = isLunge ? [-282, 118] : isCrouch ? [-162, 134] : [-138, 136];
  bodySvg += drawSpiderLimb(fHip, fKnee, fAnk, {
    w0: 36, w1: 21, w2: 14, back: true, veins: true,
    pawOpts: { scale: 0.44, spread: 0.5, side: 1, rot: isLunge ? 42 : -8 },
    seed: seed + 17, owner: "yulecat.legR", isLeg: true, ox: x, oy: y, sc: scale, fx,
  }).svg;

  // 3. Far Foreleg
  const fSh = [92, -36 + bodyDrop];
  const fEl = isLunge ? [188, -28] : isCrouch ? [182, 54] : isEnter ? [168, 42] : [148, 34 + bodyDrop * 0.4];
  const fWr = isLunge ? [276, 8] : isCrouch ? [256, 128] : isEnter ? [238, 124] : [206, 134];
  const farFore = drawSpiderLimb(fSh, fEl, fWr, {
    w0: 38, w1: 24, w2: 16, back: true, veins: true,
    pawOpts: { scale: 0.54, spread: isLunge ? 0.90 : 0.68, side: 1, rot: isLunge ? -64 : -28 },
    seed: seed + 29, owner: "yulecat.R", ox: x, oy: y, sc: scale, fx,
  });
  bodySvg += farFore.svg;

  // 4. Gaunt Arched Emaciated Feline Torso + Diagonal Ribcage + Glacier Veins
  const archY = isCrouch ? -78 : isLunge ? -118 : -118 + bodyDrop * 0.5;
  const torsoPts = [
    [-204, -22 + bodyDrop], [-162, -88 + bodyDrop * 0.7], [-58, archY],
    [68, archY - 12], [148, -64 + bodyDrop * 0.7], [156, 4 + bodyDrop * 0.8],
    [76, 36 + bodyDrop * 0.8], [-22, 16 + bodyDrop * 0.8], [-118, 24 + bodyDrop * 0.8],
    [-196, 34 + bodyDrop * 0.8],
  ];
  const torsoD = shaggyPath(torsoPts, { amp: 10, step: 25, seed: seed + 37, sweepX: -0.6, sweepY: -0.2 });
  const scid = uid("yst");
  bodySvg += `<clipPath id="${scid}"><path d="${torsoD}"/></clipPath>`;
  bodySvg += `<path d="${torsoD}" fill="${C.pelt}"/>`;
  bodySvg += `<g clip-path="url(#${scid})">`;
  bodySvg += `<path d="M-196,-48 Q-44,${f1(archY - 24)} 152,-72 L138,-14 Q-16,-36 -184,8 Z" fill="${C.peltMid}" opacity="0.82"/>`;
  bodySvg += `<path d="M-148,-4 Q-26,-18 86,2 L74,48 L-142,46 Z" fill="${C.peltDeep}" opacity="0.86"/>`;
  bodySvg += drawRibcage(-14, -34 + bodyDrop * 0.65, 6, 128, 86, -12, 1);
  bodySvg += drawGlacierVeins([
    { pts: [[56, archY + 8], [84, -64 + bodyDrop * 0.6], [112, -24 + bodyDrop * 0.7]] },
    { pts: [[84, -64 + bodyDrop * 0.6], [44, -44 + bodyDrop * 0.6]], sub: true },
    { pts: [[-144, -62 + bodyDrop * 0.7], [-164, -18 + bodyDrop * 0.8], [-134, 14 + bodyDrop * 0.8]] },
    { pts: [[-164, -18 + bodyDrop * 0.8], [-190, 2 + bodyDrop * 0.8]], sub: true },
  ], { w: 3.2, seed: seed + 43 });
  bodySvg += `</g>`;
  bodySvg += furInk(torsoD, 3.8, seed + 41);

  // 5. Organic frost-tipped dorsal spikes along arched spine
  bodySvg += drawDorsalSpikes([
    [-168, -82 + bodyDrop * 0.7], [-68, archY + 2], [44, archY - 12], [128, -74 + bodyDrop * 0.7],
  ], { height: 40, count: 14, sweep: -0.70, seed: seed + 47, side: -1 });

  // Feathered frost-silver chest ruff under neck
  bodySvg += drawFrostRuff(116, 14 + bodyDrop * 0.8, { width: 108, length: 54, count: 7, tiltDeg: -10, dir: 1, seed: seed + 51 });

  // 6. Near Hind Leg
  const nHip = [-156, -8 + bodyDrop];
  const nKnee = isLunge ? [-238, 64] : isCrouch ? [-216, 78] : [-204, 62 + bodyDrop * 0.35];
  const nAnk = isLunge ? [-314, 134] : isCrouch ? [-184, 142] : [-174, 144];
  bodySvg += drawSpiderLimb(nHip, nKnee, nAnk, {
    w0: 44, w1: 24, w2: 16, back: false, veins: true,
    pawOpts: { scale: 0.48, spread: 0.54, side: -1, rot: isLunge ? 48 : -10 },
    seed: seed + 59, owner: "yulecat.legL", isLeg: true, ox: x, oy: y, sc: scale, fx,
  }).svg;

  // 7. Near Foreleg (balanced feline shoulder->elbow->wrist proportions; lunge claws frame cleanly below roaring snout!)
  const nSh = [72, -32 + bodyDrop];
  const nEl = isLunge ? [174, 14 - pRaise * 18] : isCrouch ? [24, 96] : isEnter ? [24, 68] : [36, 56 + bodyDrop * 0.35];
  const nWr = isLunge ? [272, 48 - pRaise * 24] : isCrouch ? [126, 142] : isEnter ? [124, 138] : [114, 144];
  const nearFore = drawSpiderLimb(nSh, nEl, nWr, {
    w0: 46, w1: 28, w2: 19, back: false, veins: true,
    pawOpts: { scale: 0.60, spread: isLunge ? 0.90 : 0.72, slash: isLunge ? 0.35 : 0.08, side: -1, rot: isLunge ? -54 : -22 },
    seed: seed + 67, owner: "yulecat.L", ox: x, oy: y, sc: scale, fx,
  });
  bodySvg += nearFore.svg;

  let out = `<g transform="translate(${P(x, y)}) rotate(${f1(bodyPitch * fx)}) scale(${f1(fx * scale)}, ${f1(scale)})">${bodySvg}</g>`;

  // 8. Hero Frost-Mask Head attached forward of shoulders
  const hLocalX = isCrouch ? 196 : isLunge ? 204 : 186;
  const hLocalY = isCrouch ? 12 + breathe : isLunge ? -78 + breathe : -44 + bodyDrop * 0.65 + breathe;
  const hPos = toScreen(hLocalX, hLocalY, x, y, scale, fx, bodyPitch * fx);
  const hExpr = expr || (isLunge ? "roar" : isCrouch ? "stalk" : isEnter ? "sniff" : "snarl");
  out += drawYuleCatHead({
    x: hPos[0], y: hPos[1],
    scale: scale * 0.68,
    yaw: fx * 0.28,
    tilt: (isCrouch ? 12 : isLunge ? -8 : 6) * fx,
    expr: hExpr,
    eyeSlit: isLunge ? 0.14 : 0.20,
    jawOpen,
    breathPhase,
    facing: fx,
    neck: false,
    mist: isLunge || mode === "stalk" || (isCrouch && (jawOpen ?? 0.12) > 0.35),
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
