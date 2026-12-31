// The Drop Bear (Australian bush folklore): HIGH-CRAFT PREDATORY CREATURE RIG (Lechuza painterly standard).
// Matches approved Drop Bear Model Sheet v3: broad muscular marsupial build, curved swept fur tufts, scalloped belly
// rows, neat directional fur ticks, 5-digit paws (2 opposing koala thumbs + 3 outer digits) with thick curved
// pale-rimmed black hooked claws, torn V-notch ear, all-black eyes with cold pinpoint glints, and genuine upside-down
// hang anatomy. Deterministic math only (no Math.random(), no Date.now()).
import { E, INK, n, lerp, clamp, hash, mix, smoothPath, patches, ink, uid } from "./legend-dropbear-look.mjs";
import { logArm, logHand, logHead } from "./limbs.mjs";

const f1 = (v) => Math.round(v * 10) / 10;
const P = (x, y) => `${f1(x)},${f1(y)}`;

const C = {
  fur: E.bearFur,
  furT: E.bearFurT,
  saddle: E.bearSaddle,
  belly: E.bearBelly,
  bellyT: mix(E.bearBelly, E.bearFurT, 0.36),
  earIn: E.bearEarIn,
  earInT: mix(E.bearEarIn, E.bearFurT, 0.28),
  nose: E.bearNose,
  noseHi: E.bearNoseHi,
  mouth: E.bearMouth,
  throat: "#150b12",
  teeth: E.bearTeeth,
  teethS: "#cfc5b0",
  claw: E.bearClaw,
  clawRim: E.bearClawRim,
  clawRimHi: "#edf4fc",
  eyeBlack: E.eyeBlack,
  eyeGlint: E.eyeGlint,
  pad: "#3a3442",
  padHi: "#564e62",
  padLine: "#1a1522",
  tick: "#231e2c",
  ink: INK,
  leaf: E.gumLeaf,
  leafT: E.gumLeafT,
  darkSil: "#080711",
  darkRim: "#151228",
};

// Exported live contact anchors updated on each draw call
export const lastHang = { leftPaw: [0, 0], rightPaw: [0, 0], head: [0, 0], nose: [0, 0] };
export const lastScreen = { leftPaw: [0, 0], rightPaw: [0, 0], nose: [0, 0], claws: [] };

// ---- Shared organic curved-tuft & painterly helpers ----
function pathPts(pts, closed = true) {
  if (!pts.length) return "";
  let d = `M${P(pts[0][0], pts[0][1])}`;
  for (let i = 1; i < pts.length; i++) d += ` L${P(pts[i][0], pts[i][1])}`;
  return closed ? d + " Z" : d;
}

// Organic curved fur silhouette: walks a clockwise polygon and weaves smooth curved segments with
// sweeping, flame-like curved fur tufts (no mechanical zigzag sawteeth!).
function shaggyPath(pts, { amp = 10, step = 28, seed = 1, closed = true, sweepX = 0, sweepY = 0, skipFn = null } = {}) {
  const N = pts.length;
  if (N < 2) return "";
  const last = closed ? N : N - 1;
  let d = `M${P(pts[0][0], pts[0][1])}`;
  for (let i = 0; i < last; i++) {
    const a = pts[i], b = pts[(i + 1) % N];
    const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1;
    // Outward normal for clockwise points in screen coords (x right, y down)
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
      const h1 = hash(seed * 97 + i * 29 + j * 11);
      const h2 = hash(seed * 53 + i * 41 + j * 17);
      // Vary tuft prominence organically: some locks flare out boldly, others stay soft curved fur
      if (h1 < 0.24) {
        const swell = amp * (0.22 + 0.28 * h2);
        d += ` Q${P(mx + nx * swell, my + ny * swell)} ${P(p1x, p1y)}`;
      } else {
        const spike = amp * (0.55 + 0.72 * h1);
        const dirShift = (h2 - 0.35) * step * 0.22;
        const tipX = mx + nx * spike + tx * dirShift + sweepX * spike * 0.62;
        const tipY = my + ny * spike + ty * dirShift + sweepY * spike * 0.62;
        // Curved leading flank -> sharp tip -> tucked curved trailing flank
        const c1x = lerp(p0x, tipX, 0.55) + nx * spike * 0.22;
        const c1y = lerp(p0y, tipY, 0.55) + ny * spike * 0.22;
        const c2x = lerp(tipX, p1x, 0.45) - tx * step * 0.12;
        const c2y = lerp(tipY, p1y, 0.45) - ty * step * 0.12;
        d += ` Q${P(c1x, c1y)} ${P(tipX, tipY)} Q${P(c2x, c2y)} ${P(p1x, p1y)}`;
      }
    }
  }
  return closed ? d + " Z" : d;
}

// Organic variable-weight outline: crisp main stroke + subtle swelling dashed pass
function furInk(d, w = 3.4, seed = 1, col = C.ink) {
  return ink(d, w, seed, 0.65, col);
}

// Rows of hand-inked scalloped U-tufts (Model Sheet v3 belly & chest pattern)
function scallopRow(x0, x1, y, count, depth, seed = 1, w = 2.4, col = C.tick) {
  let d = "";
  const span = x1 - x0, step = span / count;
  for (let i = 0; i < count; i++) {
    const sx = x0 + i * step + (hash(seed + i * 7) - 0.5) * step * 0.14;
    const ex = x0 + (i + 1) * step + (hash(seed + i * 11 + 3) - 0.5) * step * 0.14;
    const mx = (sx + ex) * 0.5 + (hash(seed + i * 13) - 0.5) * step * 0.12;
    const h = depth * (0.78 + 0.44 * hash(seed + i * 19));
    const y0 = y + (hash(seed + i * 5) - 0.5) * 3.5;
    const y1 = y + (hash(seed + i * 23) - 0.5) * 3.5;
    d += `M${P(sx, y0)} Q${P(mx, y + h)} ${P(ex, y1)} `;
  }
  return `<path d="${d}" fill="none" stroke="${col}" stroke-width="${f1(w)}" stroke-linecap="round" stroke-linejoin="round" opacity="0.86"/>`;
}

// Neat directional short dark fur tick marks (wild marsupial coat grain)
function furTicks(items, col = C.tick, w = 2.2) {
  let d = "";
  for (let i = 0; i < items.length; i++) {
    const [x, y, ang, len] = items[i];
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const mx = x + ca * len * 0.5 - sa * len * 0.1;
    const my = y + sa * len * 0.5 + ca * len * 0.1;
    d += `M${P(x, y)} Q${P(mx, my)} ${P(x + ca * len, y + sa * len)} `;
  }
  return `<path d="${d}" fill="none" stroke="${col}" stroke-width="${f1(w)}" stroke-linecap="round" opacity="0.82"/>`;
}

// Structured jittered grid of fur ticks (prevents messy clumping while staying hand-drawn organic!)
function gridTicks(x0, y0, x1, y1, cols, rows, baseAng, angVar, len, seed = 1, maskFn = null) {
  const items = [];
  const dx = (x1 - x0) / Math.max(1, cols);
  const dy = (y1 - y0) / Math.max(1, rows);
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const idx = r * cols + c;
      if (hash(seed * 19 + idx * 7.1) < 0.16) continue;
      const stag = (r % 2) * dx * 0.42;
      const tx = x0 + (c + 0.25 + 0.5 * hash(seed * 37 + idx * 5.3)) * dx + stag * 0.5;
      const ty = y0 + (r + 0.25 + 0.5 * hash(seed * 61 + idx * 9.7)) * dy;
      if (maskFn && !maskFn(tx, ty)) continue;
      const ang = baseAng + (hash(seed * 83 + idx * 3.7) * 2 - 1) * angVar;
      const L = len * (0.72 + 0.52 * hash(seed * 29 + idx * 11.3));
      items.push([tx, ty, ang, L]);
    }
  }
  return items;
}

// Caught dry eucalyptus leaf tucked into the bear's fur
function caughtLeaf(x, y, rotDeg = 20, sc = 1, seed = 1) {
  const d = "M0,-30 C11,-17 12,8 0,30 C-11,10 -12,-14 0,-30 Z";
  const sh = "M0,-29 C10,-16 11,8 0,29 L0,-29 Z";
  return `<g transform="translate(${P(x, y)}) rotate(${f1(rotDeg)}) scale(${f1(sc)})">` +
    `<path d="${d}" fill="${C.leaf}"/>` +
    `<path d="${sh}" fill="${C.leafT}" opacity="0.72"/>` +
    `<path d="M0,-27 Q2,0 0,27 M0,-10 L6,-4 M0,2 L-6,8 M0,11 L5,16" fill="none" stroke="${C.ink}" stroke-width="1.5" stroke-linecap="round" opacity="0.75"/>` +
    `<path d="${d}" fill="none" stroke="${C.ink}" stroke-width="2.4" stroke-linejoin="round"/></g>`;
}

// Heavy curved hooked black scythe claw with crisp pale rim nestled cleanly along the outer convex spine
function drawClaw(x0, y0, x1, y1, bend = 24, baseW = 20, opts = {}) {
  const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1;
  const ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
  const sgn = bend >= 0 ? 1 : -1;
  const bx1 = x0 + nx * baseW * 0.54, by1 = y0 + ny * baseW * 0.54;
  const bx2 = x0 - nx * baseW * 0.54, by2 = y0 - ny * baseW * 0.54;
  const ocx = x0 + dx * 0.44 + nx * (bend + sgn * baseW * 0.34);
  const ocy = y0 + dy * 0.44 + ny * (bend + sgn * baseW * 0.34);
  const icx = x0 + dx * 0.42 + nx * (bend * 0.36 - sgn * baseW * 0.24);
  const icy = y0 + dy * 0.42 + ny * (bend * 0.36 - sgn * baseW * 0.24);
  const bOut = sgn > 0 ? [bx1, by1] : [bx2, by2];
  const bIn = sgn > 0 ? [bx2, by2] : [bx1, by1];
  const d = `M${P(bOut[0], bOut[1])} Q${P(ocx, ocy)} ${P(x1, y1)} Q${P(icx, icy)} ${P(bIn[0], bIn[1])} Z`;
  const fill = opts.sil || C.claw;
  let s = `<path d="${d}" fill="${fill}" stroke="${C.ink}" stroke-width="${f1(opts.lw ?? 2.4)}" stroke-linejoin="round"/>`;
  if (!opts.noRim) {
    // Sleek tapered pale silver rim hugging the outer convex edge INSIDE the claw contour
    const r0x = bOut[0] + ux * L * 0.08 - nx * sgn * (baseW * 0.14);
    const r0y = bOut[1] + uy * L * 0.08 - ny * sgn * (baseW * 0.14);
    const rcx = x0 + dx * 0.44 + nx * (bend + sgn * baseW * 0.14);
    const rcy = y0 + dy * 0.44 + ny * (bend + sgn * baseW * 0.14);
    const r1x = x0 + dx * 0.88 + nx * bend * 0.15;
    const r1y = y0 + dy * 0.88 + ny * bend * 0.15;
    const rimD = `M${P(r0x, r0y)} Q${P(rcx, rcy)} ${P(r1x, r1y)}`;
    s += `<path d="${rimD}" fill="none" stroke="${C.clawRim}" stroke-width="${f1(Math.max(2.2, baseW * 0.16))}" stroke-linecap="round" opacity="0.92"/>`;
    s += `<path d="${rimD}" fill="none" stroke="${C.clawRimHi}" stroke-width="${f1(Math.max(1.1, baseW * 0.075))}" stroke-linecap="round" opacity="0.72"/>`;
  }
  return s;
}

// Huge 5-digit predatory forepaw (2 opposing koala thumbs + 3 outer digits, dark wrinkled palm pad, 5 thick hooked claws)
// Local space: wrist at (0, -48), palm centered at (0, 0), claws fanning outward & downward. side = -1 (left) | +1 (right).
function drawForepaw(cx, cy, side = -1, rotDeg = 0, sc = 1, opts = {}) {
  const sil = opts.sil || null;
  const pawFill = sil || C.furT;
  const padFill = sil ? mix(sil, "#26203a", 0.35) : C.pad;
  const padHi = sil ? mix(sil, "#342d4f", 0.3) : C.padHi;

  // [toeX, toeY, toeRx, toeRy, toeRot, clawDx, clawDy, bend, baseW]
  // Dramatic curved scythe claws matching Model Sheet v3 hero paws!
  const digits = [
    // 2 inner opposing koala thumbs hooking sharply inward
    [-46, -8, 17, 13, -38, -56, 30, -28, 20],
    [-32, 26, 17, 14, -18, -32, 68, -26, 21],
    // 3 outer predatory digits hooking downward & inward
    [4, 42, 18, 15, 6, 4, 82, -24, 22],
    [38, 28, 18, 14, 28, 42, 66, 26, 21],
    [52, -8, 17, 13, 52, 66, 28, 28, 19],
  ];

  let inner = "";
  const handBase = shaggyPath(
    [[-46, -42], [44, -44], [58, -8], [46, 36], [0, 48], [-44, 34], [-54, -8]],
    { amp: 6, step: 22, seed: opts.seed ?? 11 }
  );
  inner += `<path d="${handBase}" fill="${pawFill}" stroke="${C.ink}" stroke-width="3.2" stroke-linejoin="round"/>`;

  const localTips = [];
  for (let i = 0; i < digits.length; i++) {
    const [tx, ty, trx, tryy, trot, cdx, cdy, bend, bw] = digits[i];
    const ex = tx + cdx, ey = ty + cdy;
    localTips.push([ex * side, ey]);
    inner += drawClaw(tx, ty, ex, ey, bend, bw, { sil, lw: 2.6 });
    inner += `<g transform="translate(${P(tx, ty)}) rotate(${f1(trot)})">` +
      `<ellipse cx="0" cy="0" rx="${f1(trx)}" ry="${f1(tryy)}" fill="${padFill}" stroke="${C.ink}" stroke-width="2.6"/>` +
      (!sil ? `<ellipse cx="-2" cy="-3" rx="${f1(trx * 0.54)}" ry="${f1(tryy * 0.4)}" fill="${padHi}" opacity="0.65"/>` : "") +
      `</g>`;
  }

  // Heavy central fleshy marsupial palm pad with subtle dark creases
  const palmD = smoothPath([[-34, -12], [-18, -32], [18, -30], [34, -10], [28, 22], [0, 32], [-28, 20]], true, 0.55);
  inner += `<path d="${palmD}" fill="${padFill}" stroke="${C.ink}" stroke-width="2.8"/>`;
  if (!sil) {
    const hiD = smoothPath([[-22, -14], [-8, -24], [16, -20], [20, -2], [2, 8], [-18, 2]], true, 0.55);
    inner += `<path d="${hiD}" fill="${padHi}" opacity="0.58"/>`;
    inner += `<path d="M-24,-6 Q0,4 22,-4 M-22,8 Q0,18 20,10 M-14,18 Q0,24 14,19" fill="none" stroke="${C.padLine}" stroke-width="2.2" stroke-linecap="round" opacity="0.72"/>`;
  }

  const sx = side * sc, sy = sc;
  const svg = `<g transform="translate(${P(cx, cy)}) rotate(${f1(rotDeg)}) scale(${f1(sx)},${f1(sy)})">${inner}</g>`;

  const rad = (rotDeg * Math.PI) / 180, ca = Math.cos(rad), sa = Math.sin(rad);
  const tips = localTips.map(([lx, ly]) => [
    cx + (lx * ca - ly * sa) * sc,
    cy + (lx * sa + ly * ca) * sc,
  ]);
  return { svg, tips };
}

// Branch-gripping hind foot matching Model Sheet v3:
// Rounded dark curved toes & hooked claws curling tightly OVER the top edge of the white gum branch!
function drawHindBranchPaw(cx, cy, side = -1, sc = 1, opts = {}) {
  const sil = opts.sil || null;
  const fur = sil || C.furT;
  const dark = sil || C.saddle;
  let inner = "";

  // 5 chunky curved black claws/toes arching tightly OVER the top ridge of the branch
  const specs = [
    [-34, -10, -40, -44, -12],
    [-17, -14, -18, -52, -7],
    [0, -16, 1, -56, 2],
    [17, -14, 21, -50, 8],
    [34, -8, 41, -40, 12],
  ];
  for (const [x0, y0, x1, y1, curve] of specs) {
    // Rounded dark toe curling over branch
    const toeD = `M${P(x0 - 11, y0 + 16)} Q${P(x0 - 12, y0 - 18)} ${P(x1, y1)} Q${P(x0 + 12, y0 - 16)} ${P(x0 + 11, y0 + 16)} Z`;
    inner += `<path d="${toeD}" fill="${sil || C.claw}" stroke="${C.ink}" stroke-width="2.6" stroke-linejoin="round"/>`;
    if (!sil) {
      // Crisp pale top-arch claw highlight hugging the outer curve of each curled toe
      const hiD = `M${P(x0 - 4 + curve * 0.2, y0 - 6)} Q${P(x0 + curve * 0.35, y0 - 24)} ${P(x1 - curve * 0.15, y1 + 8)}`;
      inner += `<path d="${hiD}" fill="none" stroke="${C.clawRim}" stroke-width="2.8" stroke-linecap="round" opacity="0.88"/>`;
    }
  }

  // Chunky furry dorsal paw & wrist gripping the front face of the branch cleanly
  const pawD = smoothPath([[-44, 34], [-46, -4], [-28, -22], [0, -25], [28, -22], [46, -4], [44, 34], [0, 40]], true, 0.55);
  inner += `<path d="${pawD}" fill="${fur}" stroke="${C.ink}" stroke-width="3.6" stroke-linejoin="round"/>`;
  if (!sil) {
    const shadeD = smoothPath([[-40, 28], [-42, -2], [-22, -18], [22, -18], [42, -2], [40, 28], [0, 16]], true, 0.5);
    inner += `<path d="${shadeD}" fill="${dark}" opacity="0.58"/>`;
    inner += `<path d="M-24,-18 Q-23,-4 -22,6 M-8,-22 L-8,8 M8,-22 L8,8 M24,-18 Q23,-4 22,6" fill="none" stroke="${C.ink}" stroke-width="2.4" stroke-linecap="round" opacity="0.82"/>`;
    inner += furTicks([[-26, 16, 1.52, 10], [-10, 18, 1.56, 11], [8, 18, 1.6, 11], [24, 16, 1.65, 10]], C.tick, 2.1);
  }
  return `<g transform="translate(${P(cx, cy)}) scale(${f1(side * sc)},${f1(sc)})">${inner}</g>`;
}

// Planted 5-clawed paw gripping a floorboard / roof slope / trunk cleanly at local y = 0
function drawPlantedPaw(cx, cy, side = 1, rotDeg = 0, sc = 1, opts = {}) {
  const sil = opts.sil || null;
  const fur = sil || C.furT;
  const dark = sil || C.saddle;
  let inner = "";
  if (!opts.noShadow) {
    inner += `<ellipse cx="8" cy="4" rx="58" ry="11" fill="${C.ink}" opacity="0.42"/>`;
  }
  // 5 thick curved rim-lit black claws gripping forward & digging down cleanly at y = 2..6
  const clawSpecs = [
    [-22, -12, -48, 3, -14, 14],
    [-4, -14, -14, 5, -12, 15],
    [14, -15, 26, 6, 15, 16],
    [30, -14, 56, 5, 18, 16],
    [40, -10, 76, 2, 19, 14],
  ];
  for (const [x0, y0, x1, y1, b, bw] of clawSpecs) {
    inner += drawClaw(x0, y0, x1, y1, b, bw, { sil, lw: 2.3 });
  }
  const pawD = smoothPath([[-36, -6], [-28, -32], [10, -34], [38, -22], [44, -4], [14, 0], [-24, 0]], true, 0.5);
  inner += `<path d="${pawD}" fill="${fur}" stroke="${C.ink}" stroke-width="3.2" stroke-linejoin="round"/>`;
  if (!sil) {
    inner += `<path d="M-24,-26 Q8,-32 34,-18 L38,-6 Q8,-10 -26,-8 Z" fill="${dark}" opacity="0.52"/>`;
    inner += `<path d="M-12,-24 L-10,-4 M6,-26 L10,-4 M22,-22 L28,-4" fill="none" stroke="${C.ink}" stroke-width="2.2" stroke-linecap="round" opacity="0.8"/>`;
  }
  return `<g transform="translate(${P(cx, cy)}) rotate(${f1(rotDeg)}) scale(${f1(side * sc)},${f1(sc)})">${inner}</g>`;
}

// ============================================================================
// 1. drawHead(x, y, scale = 1, opts = {})
//    scale = 1 -> ~230 px wide across outer ears (-115..+115).
//    opts = { face: "calm" | "sniff" | "snarl" | "dark", inverted: false, rot: 0, lookX: 0, lookY: 0, t: 0 }
// ============================================================================
export function drawHead(x, y, scale = 1, opts = {}) {
  const face = opts.face || "calm";
  const inverted = !!opts.inverted;
  const rot = (opts.rot || 0) + (inverted ? 180 : 0);
  const t = opts.t || 0;
  const isDark = face === "dark";
  const sil = isDark ? C.darkSil : (opts.sil || null);
  const seed = opts.seed ?? 7;

  // Screen-space gaze -> local head space gaze (auto-flips when inverted!)
  const rad = (rot * Math.PI) / 180;
  const slx = clamp(opts.lookX || 0, -1, 1);
  const sly = clamp(opts.lookY || 0, -1, 1);
  const lx = slx * Math.cos(rad) + sly * Math.sin(rad);
  const ly = -slx * Math.sin(rad) + sly * Math.cos(rad);

  const twitch = Math.sin(t * 2.4) * 1.2;
  const earPin = face === "snarl" ? 7 : face === "sniff" ? -4 : 0;
  const bristle = face === "snarl" ? 1.32 : face === "sniff" ? 1.08 : 0.92;

  let s = "";

  // ---- BIG LUSH ROUNDED KOALA EARS (curved pale inner fluff + distinct torn V-notch on +x ear!) ----
  const drawEar = (side) => {
    const ex = side * 74;
    const ey = -28 + earPin * 0.7;
    const eRot = side * (8 + earPin * 1.0) + (side > 0 ? twitch : -twitch * 0.6);
    const hasNotch = side > 0;

    // Larger, rounder, plush koala ear outer shape with curved feathery tufts
    const outerPts = hasNotch
      ? [[-18, -36], [10, -48], [38, -36], [48, -12], [29, -2], [48, 10], [36, 36], [10, 44], [-18, 30], [-28, 0]]
      : [[-18, -36], [10, -48], [38, -36], [50, -6], [48, 18], [34, 38], [10, 44], [-18, 30], [-28, 0]];

    const outerD = shaggyPath(outerPts, {
      amp: 8.5 * bristle,
      step: 18,
      seed: seed + (side > 0 ? 19 : 5),
      skipFn: hasNotch ? (mx, my) => mx > 24 && my > -13 && my < 13 : null,
    });

    let es = `<g transform="translate(${P(ex, ey)}) rotate(${f1(eRot)}) scale(${side},1)">`;
    if (sil) {
      es += `<path d="${outerD}" fill="${sil}" stroke="${isDark ? C.darkRim : C.ink}" stroke-width="2.6" stroke-linejoin="round"/>`;
    } else {
      es += `<path d="${outerD}" fill="${C.furT}" stroke="${C.ink}" stroke-width="3.2" stroke-linejoin="round"/>`;
      // Lush pale cream inner koala ear fringe (plump feathery scallops!)
      const innerPts = hasNotch
        ? [[-14, -26], [12, -34], [32, -22], [38, -6], [20, 0], [37, 10], [28, 28], [6, 32], [-14, 20]]
        : [[-14, -26], [12, -34], [34, -22], [40, 2], [32, 24], [10, 32], [-14, 20]];
      const innerD = shaggyPath(innerPts, {
        amp: 6.5,
        step: 15,
        seed: seed + (side > 0 ? 37 : 23),
        skipFn: hasNotch ? (mx, my) => mx > 20 && my > -10 && my < 12 : null,
      });
      es += `<path d="${innerD}" fill="${C.earIn}" stroke="${C.ink}" stroke-width="2.2" stroke-linejoin="round"/>`;
      const pocketD = smoothPath([[-12, -12], [10, -14], [18, 2], [10, 18], [-10, 14]], true, 0.52);
      es += `<path d="${pocketD}" fill="${C.saddle}" opacity="0.62"/>`;
      // Soft pale inner feather locks sweeping across pocket
      es += `<path d="M-8,-8 Q0,-6 6,-2 M-10,2 Q0,3 8,5 M-8,12 Q0,13 6,12" fill="none" stroke="${C.earIn}" stroke-width="3.4" stroke-linecap="round"/>`;
      if (hasNotch) {
        es += `<path d="M45,-12 L28,-1 L45,11" fill="none" stroke="${C.ink}" stroke-width="3.0" stroke-linejoin="round"/>`;
      }
    }
    es += `</g>`;
    return es;
  };
  s += drawEar(-1) + drawEar(1);

  // ---- BROAD MUSCULAR MARSUPIAL HEAD & CURVED CHEEK RUFFS ----
  const jawDrop = face === "snarl" ? 13 : face === "sniff" ? -3 : 0;
  const headPts = [
    [-44, -64], [0, -72], [44, -64],
    [70, -30], [78, 10], [66, 50 + jawDrop * 0.4],
    [32, 68 + jawDrop], [0, 72 + jawDrop], [-32, 68 + jawDrop],
    [-66, 50 + jawDrop * 0.4], [-78, 10], [-70, -30],
  ];
  const headD = shaggyPath(headPts, { amp: 8.5 * bristle, step: 22, seed: seed + 101, sweepY: 0.3 });

  if (sil) {
    s += `<path d="${headD}" fill="${sil}" stroke="${isDark ? C.darkRim : C.ink}" stroke-width="3" stroke-linejoin="round"/>`;
  } else {
    const cid = uid("hd");
    s += `<clipPath id="${cid}"><path d="${headD}"/></clipPath>`;
    s += `<path d="${headD}" fill="${C.fur}"/>`;
    s += `<g clip-path="url(#${cid})">`;
    // 1. Hand-cut dark crown & upper brow tone patch
    const crownD = shaggyPath([[-86, -80], [86, -80], [82, -16], [42, -26], [0, -18], [-42, -26], [-82, -16]], { amp: 5, step: 24, seed: seed + 12 });
    s += `<path d="${crownD}" fill="${C.furT}" opacity="0.68"/>`;
    // 2. Subtle cheek tone patches
    s += patches([-75, -55, 75, 55], [C.furT, C.saddle, C.belly], seed + 7, 3, 0.18);
    // 3. Pale warm chin & throat ruff patch with curved fur border
    const chinD = shaggyPath([[-54, 34], [-22, 24], [0, 28], [22, 24], [54, 34], [64, 92], [-64, 92]], { amp: 6, step: 19, seed: seed + 44 });
    s += `<path d="${chinD}" fill="${C.belly}" opacity="0.92"/>`;
    // Neat scalloped U-tufts across chin/throat ruff
    s += scallopRow(-44, 44, 54 + jawDrop * 0.4, 5, 10, seed + 51, 2.2, C.tick);
    s += scallopRow(-34, 34, 67 + jawDrop * 0.6, 4, 9, seed + 61, 2.0, C.tick);
    // Clean, structured directional fur ticks (kept clear of eye sockets & snout for razor readability!)
    const ticks = [
      ...gridTicks(-44, -62, 44, -30, 6, 3, -Math.PI / 2, 0.35, 9, seed + 201),
      ...gridTicks(-72, -12, -44, 40, 2, 4, Math.PI * 0.78, 0.25, 10, seed + 211),
      ...gridTicks(44, -12, 72, 40, 2, 4, Math.PI * 0.22, 0.25, 10, seed + 221),
    ];
    s += furTicks(ticks, C.tick, 2.0);
    s += `</g>`;
    s += furInk(headD, 3.6, seed + 101, C.ink);
  }

  // ---- DEEP-SET ALL-BLACK PREDATOR EYES + SINGLE COLD PINPOINT GLINT ----
  const eyeY = face === "snarl" ? -19 : face === "sniff" ? -17 : -13;
  const eyeX = 33;
  const gxOff = lx * 4.5;
  const gyOff = ly * 3.5;

  for (const side of [-1, 1]) {
    const ex = side * eyeX;
    if (!sil) {
      s += `<ellipse cx="${f1(ex)}" cy="${f1(eyeY + 1)}" rx="15" ry="10.5" fill="${C.saddle}" opacity="0.55"/>`;
    }
    if (!isDark) {
      let eyeD;
      if (face === "calm") {
        eyeD = `M${P(ex - 11, eyeY)} Q${P(ex, eyeY - 10)} ${P(ex + 11, eyeY + 1)} Q${P(ex, eyeY + 10)} ${P(ex - 11, eyeY)} Z`;
      } else if (face === "sniff") {
        eyeD = `M${P(ex - 12, eyeY + side * 1.5)} Q${P(ex, eyeY - 6)} ${P(ex + 12, eyeY - side * 2)} Q${P(ex, eyeY + 6.5)} ${P(ex - 12, eyeY + side * 1.5)} Z`;
      } else {
        eyeD = `M${P(ex - side * 13, eyeY + 3.5)} Q${P(ex, eyeY - 7)} ${P(ex + side * 13, eyeY - 4)} Q${P(ex + side * 2, eyeY + 8)} ${P(ex - side * 13, eyeY + 3.5)} Z`;
      }
      s += `<path d="${eyeD}" fill="${C.eyeBlack}" stroke="${C.ink}" stroke-width="1.8"/>`;

      if (!sil) {
        if (face === "snarl") {
          s += `<path d="M${P(ex - side * 18, eyeY + 2)} Q${P(ex - side * 4, eyeY - 11)} ${P(ex + side * 16, eyeY - 14)}" fill="none" stroke="${C.ink}" stroke-width="4.4" stroke-linecap="round"/>`;
          s += `<path d="M${P(ex - side * 16, eyeY - 5)} Q${P(ex, eyeY - 14)} ${P(ex + side * 14, eyeY - 18)}" fill="none" stroke="${C.saddle}" stroke-width="2.6" stroke-linecap="round"/>`;
        } else if (face === "sniff") {
          s += `<path d="M${P(ex - side * 16, eyeY - 2)} Q${P(ex, eyeY - 10)} ${P(ex + side * 15, eyeY - 9)}" fill="none" stroke="${C.ink}" stroke-width="3.6" stroke-linecap="round"/>`;
        } else {
          s += `<path d="M${P(ex - 12, eyeY - 4)} Q${P(ex, eyeY - 12)} ${P(ex + 12, eyeY - 3)}" fill="none" stroke="${C.ink}" stroke-width="2.4" stroke-linecap="round" opacity="0.85"/>`;
        }
      }
    }
    if (!opts.noEyes) {
      const gx = ex + gxOff - side * 2.2;
      const gy = eyeY + gyOff - 2.0;
      const gr = isDark ? 4.3 : 3.2;
      s += `<circle cx="${f1(gx)}" cy="${f1(gy)}" r="${f1(gr)}" fill="${C.eyeGlint}"/>`;
      s += `<circle cx="${f1(gx - 0.5)}" cy="${f1(gy - 0.5)}" r="${f1(gr * 0.56)}" fill="#ffffff"/>`;
    }
  }

  // ---- LARGE LEATHERY DARK SHIELD NOSE ----
  const ny = face === "snarl" ? -5 : face === "sniff" ? -3 : 11;
  const nw = face === "sniff" ? 23.5 : face === "snarl" ? 20 : 18.5;
  const nhTop = face === "snarl" ? 20 : face === "sniff" ? 23 : 22;
  const nhBot = face === "sniff" ? 19 : face === "snarl" ? 16 : 24;
  const noseD = `M${P(0, ny - nhTop)} C${P(nw * 0.95, ny - nhTop * 0.95)} ${P(nw * 1.15, ny + 4)} ${P(nw * 0.72, ny + nhBot * 0.78)} Q${P(0, ny + nhBot * 1.08)} ${P(-nw * 0.72, ny + nhBot * 0.78)} C${P(-nw * 1.15, ny + 4)} ${P(-nw * 0.95, ny - nhTop * 0.95)} ${P(0, ny - nhTop)} Z`;

  if (isDark) {
    s += `<path d="${noseD}" fill="#120f20" opacity="0.72"/>`;
    s += `<path d="M${P(-nw * 0.45, ny - nhTop * 0.55)} Q${P(0, ny - nhTop * 0.85)} ${P(nw * 0.45, ny - nhTop * 0.55)} Q${P(0, ny - nhTop * 0.25)} ${P(-nw * 0.45, ny - nhTop * 0.55)} Z" fill="${C.noseHi}" opacity="0.32"/>`;
  } else {
    s += `<path d="${noseD}" fill="${sil || C.nose}" stroke="${C.ink}" stroke-width="3.0" stroke-linejoin="round"/>`;
    if (!sil) {
      const hiD = `M${P(-nw * 0.52, ny - nhTop * 0.62)} Q${P(0, ny - nhTop * 0.92)} ${P(nw * 0.52, ny - nhTop * 0.62)} Q${P(nw * 0.35, ny - nhTop * 0.1)} ${P(0, ny - nhTop * 0.18)} Q${P(-nw * 0.35, ny - nhTop * 0.1)} ${P(-nw * 0.52, ny - nhTop * 0.62)} Z`;
      s += `<path d="${hiD}" fill="${C.noseHi}" opacity="0.88"/>`;
      const nostScale = face === "sniff" ? 1.55 : face === "snarl" ? 1.2 : 0.9;
      s += `<ellipse cx="${f1(-nw * 0.44)}" cy="${f1(ny + nhBot * 0.38)}" rx="${f1(4.3 * nostScale)}" ry="${f1(3.0 * nostScale)}" transform="rotate(-22 ${P(-nw * 0.44, ny + nhBot * 0.38)})" fill="${C.eyeBlack}"/>`;
      s += `<ellipse cx="${f1(nw * 0.44)}" cy="${f1(ny + nhBot * 0.38)}" rx="${f1(4.3 * nostScale)}" ry="${f1(3.0 * nostScale)}" transform="rotate(22 ${P(nw * 0.44, ny + nhBot * 0.38)})" fill="${C.eyeBlack}"/>`;
      if (face === "sniff" || face === "snarl") {
        s += `<path d="M${P(-12, ny - nhTop - 5)} Q${P(0, ny - nhTop - 10)} ${P(12, ny - nhTop - 5)} M${P(-8, ny - nhTop - 11)} Q${P(0, ny - nhTop - 15)} ${P(8, ny - nhTop - 11)}" fill="none" stroke="${C.ink}" stroke-width="2.2" stroke-linecap="round"/>`;
      }
    }
  }

  // ---- MOUTH & ARTICULATED SHARP TEETH (ZERO RED/GORE) ----
  if (!isDark) {
    if (face === "calm") {
      s += `<path d="M0,${f1(ny + nhBot + 1)} L0,${f1(ny + nhBot + 8)} M-16,${f1(ny + nhBot + 10)} Q-7,${f1(ny + nhBot + 16)} 0,${f1(ny + nhBot + 8)} Q7,${f1(ny + nhBot + 16)} 16,${f1(ny + nhBot + 10)}" fill="none" stroke="${C.ink}" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>`;
      s += `<path d="M-8,${f1(ny + nhBot + 21)} Q0,${f1(ny + nhBot + 24)} 8,${f1(ny + nhBot + 21)}" fill="none" stroke="${C.tick}" stroke-width="1.8" stroke-linecap="round" opacity="0.6"/>`;
    } else if (face === "sniff") {
      s += `<path d="M-21,${f1(ny + nhBot + 18)} Q0,${f1(ny + nhBot + 4)} 21,${f1(ny + nhBot + 18)}" fill="none" stroke="${C.ink}" stroke-width="3.2" stroke-linecap="round"/>`;
      s += `<path d="M-12,${f1(ny + nhBot + 24)} Q0,${f1(ny + nhBot + 20)} 12,${f1(ny + nhBot + 24)}" fill="none" stroke="${C.tick}" stroke-width="2" stroke-linecap="round" opacity="0.65"/>`;
    } else if (face === "snarl") {
      const my = 42;
      const gapeD = `M-31,${f1(my - 12)} C-22,${f1(my - 28)} 22,${f1(my - 28)} 31,${f1(my - 12)} C35,${f1(my + 8)} 25,${f1(my + 27)} 0,${f1(my + 29)} C-25,${f1(my + 27)} -35,${f1(my + 8)} -31,${f1(my - 12)} Z`;
      const mcid = uid("mth");
      s += `<clipPath id="${mcid}"><path d="${gapeD}"/></clipPath>`;
      s += `<path d="${gapeD}" fill="${sil || C.mouth}"/>`;
      s += `<g clip-path="url(#${mcid})">`;
      if (!sil) {
        s += `<ellipse cx="0" cy="${f1(my + 2)}" rx="21" ry="18" fill="${C.throat}"/>`;
        const upperTeeth = [
          [-26, my - 13, -21, my - 2, -17, my - 16],
          [-19, my - 19, -15, my + 3, -10, my - 21],
          [-10, my - 22, -7, my - 10, -4, my - 23],
          [-4, my - 23, 0, my - 11, 4, my - 23],
          [4, my - 23, 7, my - 10, 10, my - 22],
          [10, my - 21, 15, my + 3, 19, my - 19],
          [17, my - 16, 21, my - 2, 26, my - 13],
        ];
        const lowerTeeth = [
          [-24, my + 17, -19, my + 6, -15, my + 20],
          [-17, my + 21, -13, my + 1, -8, my + 23],
          [-8, my + 24, -5, my + 12, -2, my + 25],
          [-2, my + 25, 0, my + 13, 2, my + 25],
          [2, my + 25, 5, my + 12, 8, my + 24],
          [8, my + 23, 13, my + 1, 17, my + 21],
          [15, my + 20, 19, my + 6, 24, my + 17],
        ];
        for (const [x1, y1, tx, ty, x2, y2] of upperTeeth.concat(lowerTeeth)) {
          s += `<path d="M${P(x1, y1)} L${P(tx, ty)} L${P(x2, y2)} Z" fill="${C.teeth}" stroke="${C.ink}" stroke-width="1.9" stroke-linejoin="round"/>`;
        }
      }
      s += `</g>`;
      s += `<path d="${gapeD}" fill="none" stroke="${C.ink}" stroke-width="4.0" stroke-linejoin="round"/>`;
      if (!sil) {
        s += `<path d="M-22,${f1(my + 34)} Q0,${f1(my + 40)} 22,${f1(my + 34)}" fill="none" stroke="${C.tick}" stroke-width="2.2" stroke-linecap="round" opacity="0.72"/>`;
      }
    }
  }

  if (!sil && opts.earLeaf) {
    s += caughtLeaf(86, 10, 52, 0.56, seed + 88);
  }

  if (!opts.noLog && Array.isArray(globalThis.__HEADLOG)) {
    const nb = opts.neckBase || [x, y + (inverted ? -42 : 42) * scale];
    const jx = x - Math.sin(rad) * 44 * scale;
    const jy = y + Math.cos(rad) * 44 * scale;
    logHead({
      owner: opts.owner || "dropbear",
      head: [x, y],
      rot,
      headH: 150 * scale,
      headW: 230 * scale,
      jaw: [jx, jy],
      neckTop: [x, y],
      neckBase: nb,
      k: 1,
      view: "front",
      hidden: true,
    });
  }

  return `<g transform="translate(${P(x, y)}) rotate(${f1(rot)}) scale(${f1(scale)})">${s}</g>`;
}

// ============================================================================
// 2. drawHang(x, y, scale = 1, opts = {})
//    (x, y) = branch centerline gripped by BOTH HIND FEET.
//    scale = 1 -> ~640 px from branch (y) down to lowest claw tips (y + 640).
// ============================================================================
export function drawHang(x, y, scale = 1, opts = {}) {
  const face = opts.face || "snarl";
  const t = opts.t || 0;
  const spread = clamp(opts.armSpread ?? 1, 0.45, 1.35);
  const reachY = opts.reachY || 0;
  const sil = opts.sil || null;
  const sway = Math.sin(t * 2.1) * 5 * scale;
  const breathe = Math.sin(t * 3.0) * 3;
  const seed = opts.seed ?? 31;

  // Thick arched muscular arms & forepaws tucked slightly inward so all 10 claws frame cleanly!
  const shL = [-122, 248];
  const shR = [122, 248];
  const elL = [-212 * spread, 326 + reachY * 0.4];
  const elR = [212 * spread, 326 + reachY * 0.4];
  const wrL = [-260 * spread, 480 + reachY];
  const wrR = [260 * spread, 480 + reachY];
  const headPos = [sway / (scale || 1), 392 + breathe];

  let inner = "";

  // ---- BACK SHAGGY TORSO / SADDLE HAUNCHES ----
  const torsoPts = [
    [-124, 62], [-42, 46], [42, 46], [124, 62],
    [158, 170], [168, 282], [118, 378], [0, 396],
    [-118, 378], [-168, 282], [-158, 170],
  ];
  const torsoD = shaggyPath(torsoPts, { amp: 13, step: 34, seed: seed + 3, sweepY: 0.65 });
  if (sil) {
    inner += `<path d="${torsoD}" fill="${sil}" stroke="${C.ink}" stroke-width="3.6"/>`;
  } else {
    const tcid = uid("htr");
    inner += `<clipPath id="${tcid}"><path d="${torsoD}"/></clipPath>`;
    inner += `<path d="${torsoD}" fill="${C.fur}"/>`;
    inner += `<g clip-path="url(#${tcid})">`;
    inner += `<path d="M-190,40 L-88,40 L-105,395 L-190,395 Z" fill="${C.saddle}" opacity="0.82"/>`;
    inner += `<path d="M190,40 L88,40 L105,395 L190,395 Z" fill="${C.saddle}" opacity="0.82"/>`;
    const bellyD = shaggyPath(
      [[-76, 52], [76, 52], [96, 195], [108, 345], [0, 372], [-108, 345], [-96, 195]],
      { amp: 11, step: 30, seed: seed + 17, sweepY: 0.55 }
    );
    inner += `<path d="${bellyD}" fill="${C.belly}" stroke="${C.ink}" stroke-width="2.6" stroke-linejoin="round"/>`;
    inner += scallopRow(-62, 62, 102, 4, 17, seed + 21, 2.7, C.tick);
    inner += scallopRow(-74, 74, 148, 5, 18, seed + 29, 2.7, C.tick);
    inner += scallopRow(-82, 82, 198, 5, 19, seed + 37, 2.7, C.tick);
    inner += scallopRow(-88, 88, 250, 6, 18, seed + 43, 2.7, C.tick);
    inner += scallopRow(-78, 78, 302, 5, 16, seed + 51, 2.5, C.tick);
    inner += furTicks(gridTicks(-148, 82, -88, 315, 3, 7, Math.PI * 0.54, 0.2, 14, seed + 61), C.tick, 2.3);
    inner += furTicks(gridTicks(88, 82, 148, 315, 3, 7, Math.PI * 0.46, 0.2, 14, seed + 71), C.tick, 2.3);
    inner += `</g>`;
    inner += furInk(torsoD, 4.0, seed + 3, C.ink);
  }

  // ---- MUSCULAR HIND LEGS / THIGHS HANGING FROM BRANCH ----
  const drawHindLeg = (side) => {
    const legPts = [
      [side * 66, 18], [side * 150, 18],
      [side * 172, 128], [side * 144, 236],
      [side * 72, 224], [side * 58, 118],
    ];
    const ordered = side > 0 ? legPts : [...legPts].reverse();
    const legD = shaggyPath(ordered, { amp: 12, step: 34, seed: seed + (side > 0 ? 81 : 91), sweepY: 0.55 });
    let ls = "";
    if (sil) {
      ls += `<path d="${legD}" fill="${sil}" stroke="${C.ink}" stroke-width="3.4"/>`;
    } else {
      const lcid = uid("hlg");
      ls += `<clipPath id="${lcid}"><path d="${legD}"/></clipPath>`;
      ls += `<path d="${legD}" fill="${C.furT}"/>`;
      ls += `<g clip-path="url(#${lcid})">`;
      ls += `<path d="M${P(side * 124, 10)} L${P(side * 185, 10)} L${P(side * 185, 240)} L${P(side * 116, 240)} Z" fill="${C.saddle}" opacity="0.65"/>`;
      ls += `<path d="M${P(side * 54, 10)} L${P(side * 96, 10)} L${P(side * 92, 235)} L${P(side * 54, 235)} Z" fill="${C.fur}" opacity="0.68"/>`;
      const xA = Math.min(side * 68, side * 152), xB = Math.max(side * 68, side * 152);
      ls += furTicks(gridTicks(xA, 38, xB, 212, 4, 6, Math.PI * 0.5 + side * 0.08, 0.14, 14, seed + (side > 0 ? 111 : 121)), C.tick, 2.4);
      ls += `</g>`;
      ls += furInk(legD, 3.6, seed + (side > 0 ? 81 : 91), C.ink);
    }
    return ls;
  };
  inner += drawHindLeg(-1) + drawHindLeg(1);

  // ---- HIND FEET WRAPPED OVER THE BRANCH AT y = 0 ----
  inner += drawHindBranchPaw(-108, 4, -1, 1.04, { sil });
  inner += drawHindBranchPaw(108, 4, 1, 1.04, { sil });

  if (!sil) {
    inner += caughtLeaf(-86, 176, 26, 1.15, seed + 141);
  }

  // ---- THICK ARCHED MUSCULAR FOREARMS SPREADING DOWNWARD ----
  const drawForearm = (side) => {
    const sh = side < 0 ? shL : shR;
    const el = side < 0 ? elL : elR;
    const wr = side < 0 ? wrL : wrR;
    const dx1 = el[0] - sh[0], dy1 = el[1] - sh[1], L1 = Math.hypot(dx1, dy1) || 1;
    const nx1 = (-dy1 / L1) * side, ny1 = (dx1 / L1) * side;
    const dx2 = wr[0] - el[0], dy2 = wr[1] - el[1], L2 = Math.hypot(dx2, dy2) || 1;
    const nx2 = (-dy2 / L2) * side, ny2 = (dx2 / L2) * side;

    // Heavier, meatier shoulders/elbows tapering organically into wrists
    const rawPts = [
      [sh[0] + nx1 * 68, sh[1] + ny1 * 68],
      [el[0] + nx1 * 72, el[1] + ny1 * 72],
      [wr[0] + nx2 * 52, wr[1] + ny2 * 52],
      [wr[0] - nx2 * 44, wr[1] - ny2 * 44],
      [el[0] - nx1 * 56, el[1] - ny1 * 56],
      [sh[0] - nx1 * 62, sh[1] - ny1 * 62],
    ];
    const ordered = side > 0 ? rawPts : [...rawPts].reverse();
    const armD = shaggyPath(ordered, { amp: 14, step: 34, seed: seed + (side > 0 ? 151 : 161), sweepX: side * 0.28, sweepY: 0.55 });
    let as = "";
    if (sil) {
      as += `<path d="${armD}" fill="${sil}" stroke="${C.ink}" stroke-width="3.6"/>`;
    } else {
      const acid = uid("harm");
      as += `<clipPath id="${acid}"><path d="${armD}"/></clipPath>`;
      as += `<path d="${armD}" fill="${C.fur}"/>`;
      as += `<g clip-path="url(#${acid})">`;
      // Lighter inner forearm belly-fur strip with curved shaggy border
      const stripPts = [
        [sh[0] - nx1 * 12, sh[1] - ny1 * 12],
        [el[0] - nx1 * 12, el[1] - ny1 * 12],
        [wr[0] - nx2 * 8, wr[1] - ny2 * 8],
        [wr[0] - nx2 * 64, wr[1] - ny2 * 64],
        [el[0] - nx1 * 76, el[1] - ny1 * 76],
        [sh[0] - nx1 * 76, sh[1] - ny1 * 76],
      ];
      const stripD = shaggyPath(side > 0 ? stripPts : [...stripPts].reverse(), { amp: 8, step: 26, seed: seed + (side > 0 ? 171 : 181) });
      as += `<path d="${stripD}" fill="${C.belly}" opacity="0.9"/>`;
      // Darker outer arm rim shadow
      const shPts = [
        [sh[0] + nx1 * 80, sh[1] + ny1 * 80],
        [el[0] + nx1 * 84, el[1] + ny1 * 84],
        [wr[0] + nx2 * 62, wr[1] + ny2 * 62],
        [wr[0] + nx2 * 24, wr[1] + ny2 * 24],
        [el[0] + nx1 * 32, el[1] + ny1 * 32],
        [sh[0] + nx1 * 32, sh[1] + ny1 * 32],
      ];
      as += `<path d="${pathPts(side > 0 ? shPts : [...shPts].reverse())}" fill="${C.furT}" opacity="0.58"/>`;
      const armAng = Math.atan2(wr[1] - sh[1], wr[0] - sh[0]);
      const minX = Math.min(sh[0], wr[0]) - 60, maxX = Math.max(sh[0], wr[0]) + 60;
      const minY = Math.min(sh[1], wr[1]) - 60, maxY = Math.max(sh[1], wr[1]) + 60;
      as += furTicks(gridTicks(minX, minY, maxX, maxY, 7, 8, armAng, 0.2, 15, seed + (side > 0 ? 191 : 199)), C.tick, 2.5);
      as += `</g>`;
      as += furInk(armD, 3.8, seed + (side > 0 ? 151 : 161), C.ink);
    }
    return as;
  };
  inner += drawForearm(-1) + drawForearm(1);

  // ---- HUGE 5-CLAWED FOREPAWS REACHING DOWNWARD ----
  const pawL = drawForepaw(wrL[0] - 12, wrL[1] + 24, -1, 18, 1.24, { sil, seed: seed + 205 });
  const pawR = drawForepaw(wrR[0] + 12, wrR[1] + 24, 1, -18, 1.24, { sil, seed: seed + 215 });
  inner += pawL.svg + pawR.svg;

  // ---- SHAGGY COLLAR / CHEST RUFF BEHIND UPSIDE-DOWN HEAD ----
  const ruffPts = [
    [-116, 318], [-62, 294], [0, 286], [62, 294], [116, 318],
    [126, 392], [78, 440], [0, 452], [-78, 440], [-126, 392],
  ];
  const ruffD = shaggyPath(ruffPts, { amp: 13, step: 26, seed: seed + 225, sweepY: 0.4 });
  if (sil) {
    inner += `<path d="${ruffD}" fill="${sil}" stroke="${C.ink}" stroke-width="3.2"/>`;
  } else {
    inner += `<path d="${ruffD}" fill="${C.fur}" stroke="${C.ink}" stroke-width="3.4" stroke-linejoin="round"/>`;
    inner += furTicks(gridTicks(-96, 300, 96, 355, 7, 2, Math.PI * 0.5, 0.35, 13, seed + 235), C.tick, 2.2);
  }

  // ---- HEAD HANGING GENUINELY UPSIDE DOWN (inverted: true) ----
  const headScale = 1.28;
  inner += drawHead(headPos[0], headPos[1], headScale, {
    face,
    inverted: true,
    rot: sway * 0.45,
    lookX: opts.lookX || 0,
    lookY: opts.lookY || 0,
    t,
    sil,
    noEyes: opts.noEyes,
    noLog: opts.noLog,
    earLeaf: !sil,
    seed: seed + 245,
    owner: "dropbear",
    neckBase: [x, y + 324 * scale],
  });

  const toW = (p) => [x + p[0] * scale, y + p[1] * scale];
  const lpW = toW([wrL[0] - 12, wrL[1] + 24]);
  const rpW = toW([wrR[0] + 12, wrR[1] + 24]);
  const hdW = toW(headPos);
  const nsW = toW([headPos[0], headPos[1] - 4 * headScale]);
  lastHang.leftPaw = lpW;
  lastHang.rightPaw = rpW;
  lastHang.head = hdW;
  lastHang.nose = nsW;

  if (!opts.noLog && Array.isArray(globalThis.__ARMLOG)) {
    logArm({ owner: "dropbear.L", shoulder: toW(shL), elbow: toW(elL), wrist: toW(wrL), cuff: lpW, glove: lpW, headH: 185 * scale, handLen: 155 * scale, sleeveW: 130 * scale, midX: x });
    logArm({ owner: "dropbear.R", shoulder: toW(shR), elbow: toW(elR), wrist: toW(wrR), cuff: rpW, glove: rpW, headH: 185 * scale, handLen: 155 * scale, sleeveW: 130 * scale, midX: x });
  }
  if (!opts.noLog && Array.isArray(globalThis.__HANDLOG)) {
    logHand({ owner: "dropbear.L", wrist: toW(wrL), tip: toW(pawL.tips[2]), grip: lpW, pose: "open", headH: 185 * scale, big: true });
    logHand({ owner: "dropbear.R", wrist: toW(wrR), tip: toW(pawR.tips[2]), grip: rpW, pose: "open", headH: 185 * scale, big: true });
  }

  return `<g transform="translate(${P(x, y)}) scale(${f1(scale)})">${inner}</g>`;
}

// ============================================================================
// 3. drawScreenPush(x, y, scale = 1, opts = {})
//    (x, y) = center of flattened nose pressed against fly-screen window from outside.
//    opts = { face: "sniff" | "snarl", part: "all" | "bodyBehind" | "clawsThrough", t: 0 }
// ============================================================================
export function drawScreenPush(x, y, scale = 1, opts = {}) {
  const face = opts.face || "sniff";
  const part = opts.part || "all";
  const t = opts.t || 0;
  const seed = opts.seed ?? 53;
  const press = Math.sin(t * 4.2) * 3;

  const lpCenter = [-172, 46 + press];
  const rpCenter = [172, 46 - press];

  const makeClawSet = (cx, cy, side) => [
    [cx - side * 46, cy - 34, cx - side * 76, cy + 8, -side * 22, 18],
    [cx - side * 24, cy - 10, cx - side * 40, cy + 50, -side * 19, 19],
    [cx + side * 4, cy + 6, cx + side * 6, cy + 74, -side * 16, 20],
    [cx + side * 32, cy - 4, cx + side * 56, cy + 58, side * 19, 19],
    [cx + side * 48, cy - 28, cx + side * 88, cy + 20, side * 22, 17],
  ];
  const allClaws = makeClawSet(lpCenter[0], lpCenter[1], -1).concat(makeClawSet(rpCenter[0], rpCenter[1], 1));

  const toW = (px, py) => [x + px * scale, y + py * scale];
  lastScreen.leftPaw = toW(lpCenter[0], lpCenter[1]);
  lastScreen.rightPaw = toW(rpCenter[0], rpCenter[1]);
  lastScreen.nose = [x, y];
  lastScreen.claws = allClaws.map((c) => toW(c[2], c[3]));

  let inner = "";

  if (part === "all" || part === "bodyBehind") {
    const bodyD = shaggyPath(
      [[-240, -290], [240, -290], [255, -75], [220, 62], [115, 78], [0, 54], [-115, 78], [-220, 62], [-255, -75]],
      { amp: 14, step: 34, seed: seed + 1 }
    );
    inner += `<path d="${bodyD}" fill="${C.saddle}" stroke="${C.ink}" stroke-width="4.0" stroke-linejoin="round"/>`;
    // Curved shaggy forearms pressing outward to both sides behind the fly-screen
    const armLD = shaggyPath([[-192, -165], [-108, -145], [-128, 38], [-196, 56], [-238, -54]], { amp: 10, step: 24, seed: seed + 5 });
    const armRD = shaggyPath([[192, -165], [238, -54], [196, 56], [128, 38], [108, -145]], { amp: 10, step: 24, seed: seed + 7 });
    inner += `<path d="${armLD}" fill="${C.furT}" stroke="${C.ink}" stroke-width="3.4" stroke-linejoin="round"/>`;
    inner += `<path d="${armRD}" fill="${C.furT}" stroke="${C.ink}" stroke-width="3.4" stroke-linejoin="round"/>`;
    const chestD = shaggyPath([[-98, -260], [98, -260], [110, -78], [0, -56], [-110, -78]], { amp: 9, step: 28, seed: seed + 9 });
    inner += `<path d="${chestD}" fill="${C.fur}" opacity="0.65"/>`;
    inner += scallopRow(-78, 78, -170, 5, 16, seed + 15, 2.4, C.ink);
    inner += scallopRow(-86, 86, -120, 5, 16, seed + 21, 2.4, C.ink);

    inner += drawHead(0, face === "snarl" ? -5 : -3, 1.38, {
      face,
      inverted: true,
      rot: press * 0.4,
      lookX: opts.lookX || 0,
      lookY: opts.lookY || 0.25,
      t,
      seed: seed + 31,
      owner: "dropbear",
      neckBase: [x, y - 140 * scale],
    });

    // Flattened squished nose pressed hard against the fly-screen mesh at (0, 0)
    inner += `<ellipse cx="0" cy="0" rx="28" ry="22" fill="${C.nose}" stroke="${C.ink}" stroke-width="3"/>`;
    inner += `<ellipse cx="0" cy="4" rx="16" ry="7" fill="${C.noseHi}" opacity="0.72"/>`;
    inner += `<ellipse cx="-11" cy="-6" rx="6.5" ry="4.5" transform="rotate(14 -11 -6)" fill="${C.eyeBlack}"/>`;
    inner += `<ellipse cx="11" cy="-6" rx="6.5" ry="4.5" transform="rotate(-14 11 -6)" fill="${C.eyeBlack}"/>`;

    for (const [px, py] of [lpCenter, rpCenter]) {
      inner += `<ellipse cx="${f1(px)}" cy="${f1(py)}" rx="52" ry="46" fill="${C.pad}" stroke="${C.ink}" stroke-width="3.2" opacity="0.92"/>`;
    }
  }

  if (part === "all" || part === "clawsThrough") {
    for (let i = 0; i < allClaws.length; i++) {
      const [ex, ey, tx, ty, bend, bw] = allClaws[i];
      inner += `<ellipse cx="${f1(ex)}" cy="${f1(ey)}" rx="${f1(bw * 0.65)}" ry="${f1(bw * 0.48)}" fill="${C.ink}" opacity="0.88"/>`;
      inner += `<path d="M${P(ex - 11, ey - 7)} L${P(ex + 11, ey + 7)} M${P(ex + 10, ey - 8)} L${P(ex - 10, ey + 8)}" stroke="${C.clawRim}" stroke-width="1.6" opacity="0.72"/>`;
      inner += drawClaw(ex, ey, tx, ty, bend, bw, { lw: 2.6 });
    }
  }

  return `<g transform="translate(${P(x, y)}) scale(${f1(scale)})">${inner}</g>`;
}

// Massive planted predatory forepaw for drawCrouchOver (2 opposing koala thumbs + 3 outer digits,
// 5 BIG thick curved glossy black hooked scythe claws digging downward into timber boards with crisp pale rims!)
function drawHeroPlantedPaw(cx, cy, side = 1, sc = 1, opts = {}) {
  const sil = opts.sil || null;
  const fur = sil || C.fur;
  const furT = sil || C.furT;
  const dark = sil || C.saddle;
  let inner = "";

  // Ground contact shadow beneath planted paw & claws
  inner += `<ellipse cx="6" cy="14" rx="82" ry="18" fill="${C.ink}" opacity="0.48"/>`;

  // Heavy furry ankle/metacarpal paw back fanning toward the 5 knuckles
  const pawD = shaggyPath(
    [[-46, -54], [44, -54], [64, -18], [52, 8], [0, 14], [-52, 6], [-62, -18]],
    { amp: 6, step: 22, seed: opts.seed ?? 91 }
  );
  inner += `<path d="${pawD}" fill="${fur}" stroke="${C.ink}" stroke-width="3.6" stroke-linejoin="round"/>`;
  if (!sil) {
    inner += `<path d="M-42,-50 L40,-50 L54,-14 L-48,-14 Z" fill="${furT}" opacity="0.58"/>`;
  }

  // 5 chunky furry toes + 5 BIG curved hooked black scythe claws digging down & forward onto the boards!
  // Canonical right-facing/front-angled paw (mirrored by side: inner side has 2 opposing koala thumbs)
  const toes = [
    // [knuckleX, knuckleY, rx, ry, clawEndX, clawEndY, bend, baseW]
    [-50, -8, 17, 13, -96, 26, -24, 18],   // inner koala thumb 1
    [-26, 4, 18, 14, -52, 56, -22, 19],    // inner koala thumb 2
    [2, 8, 19, 15, -4, 68, -20, 20],       // center talon
    [32, 4, 18, 14, 48, 56, 22, 19],       // outer digit 4
    [54, -8, 17, 13, 94, 24, 24, 17],      // outer digit 5
  ];
  for (let i = 0; i < toes.length; i++) {
    const [kx, ky, rx, ry, ex, ey, bend, bw] = toes[i];
    // Curved scythe claw emerging from knuckle & hooking down into wood planks
    inner += drawClaw(kx, ky, ex, ey, bend, bw, { sil, lw: 2.6 });
    // Furry dark knuckle pad overlapping claw root
    inner += `<ellipse cx="${f1(kx)}" cy="${f1(ky - 4)}" rx="${f1(rx)}" ry="${f1(ry)}" fill="${furT}" stroke="${C.ink}" stroke-width="2.8"/>`;
    if (!sil) {
      inner += `<ellipse cx="${f1(kx - 2)}" cy="${f1(ky - 7)}" rx="${f1(rx * 0.55)}" ry="${f1(ry * 0.45)}" fill="${dark}" opacity="0.55"/>`;
    }
  }
  if (!sil) {
    inner += furTicks([[-30, -34, 1.4, 12], [-10, -36, 1.55, 13], [12, -36, 1.65, 13], [30, -32, 1.75, 12]], C.tick, 2.3);
  }
  return `<g transform="translate(${P(cx, cy)}) scale(${f1(side * sc)},${f1(sc)})">${inner}</g>`;
}

// ============================================================================
// 4. drawCrouchOver(x, y, scale = 1, opts = {})
//    (x, y) = floor center between its two planted forepaws; scale = 1 -> ~640 px wide
//    TALL, MUSCULAR all-fours predator arching high over Grandpa with vaulted belly space,
//    planted forelimbs & HUGE 5-claw hooked scythe paws!
//    opts = { gaze: "down" | "girl", headTurn: 0, face: "sniff" | "snarl", t: 0 }
// ============================================================================
export function drawCrouchOver(x, y, scale = 1, opts = {}) {
  const face = opts.face || "snarl";
  const t = opts.t || 0;
  const turn = clamp(opts.headTurn != null ? opts.headTurn : (opts.gaze === "girl" ? 1 : 0), 0, 1);
  const seed = opts.seed ?? 73;
  const breathe = Math.sin(t * 2.6) * 4;

  let inner = "";

  // ---- CROUCHED HIND HAUNCH & HIND CLAWS ON FAR LEFT (anchors predator weight!) ----
  const hindD = shaggyPath(
    [[-345, -195], [-290, -355 + breathe], [-175, -390 + breathe], [-155, -140], [-210, -48], [-325, -52]],
    { amp: 14, step: 32, seed: seed + 1, sweepY: 0.4 }
  );
  inner += `<path d="${hindD}" fill="${C.saddle}" stroke="${C.ink}" stroke-width="3.8" stroke-linejoin="round"/>`;
  inner += furTicks(gridTicks(-332, -330, -210, -85, 4, 6, 1.65, 0.25, 14, seed + 2), C.ink, 2.4);
  // Planted hind paw on far left floorboards
  inner += drawHeroPlantedPaw(-285, -36, -1, 0.72, { seed: seed + 6 });

  // ---- MASSIVE HUNCHED SHAGGY SADDLE BACK ARCHING HIGH (vaulted belly space underneath for Grandpa!) ----
  const backD = shaggyPath(
    [[-295, -335 + breathe], [-145, -455 + breathe], [20, -472 + breathe], [175, -415 + breathe], [238, -285 + breathe], [178, -195], [0, -218], [-178, -195], [-265, -240]],
    { amp: 16, step: 34, seed: seed + 3, sweepY: 0.35 }
  );
  const hcid = uid("chq");
  inner += `<clipPath id="${hcid}"><path d="${backD}"/></clipPath>`;
  inner += `<path d="${backD}" fill="${C.saddle}"/>`;
  inner += `<g clip-path="url(#${hcid})">`;
  const ridge1 = shaggyPath([[-260, -365], [15, -438 + breathe], [220, -355], [245, -235], [0, -255], [-265, -235]], { amp: 12, step: 30, seed: seed + 11 });
  inner += `<path d="${ridge1}" fill="${C.furT}" opacity="0.82"/>`;
  inner += patches([-260, -460, 220, -210], [C.saddle, C.furT, C.fur], seed + 17, 4, 0.24);
  inner += furTicks(gridTicks(-245, -435, 200, -240, 10, 5, Math.PI * 0.5, 0.28, 16, seed + 23), C.ink, 2.4);
  inner += `</g>`;
  inner += furInk(backD, 4.2, seed + 3, C.ink);

  // Caught dry eucalyptus leaf on hunched shoulder
  inner += caughtLeaf(-118, -398 + breathe, -34, 1.1, seed + 29);

  // ---- VAULTED PALE-BELLY CHEST HIGH ABOVE FLOORBOARDS (leaves clear arch for Grandpa!) ----
  const chestD = shaggyPath([[-148, -325], [142, -325], [136, -192], [0, -172], [-136, -192]], { amp: 11, step: 26, seed: seed + 37, sweepY: 0.4 });
  inner += `<path d="${chestD}" fill="${C.belly}" stroke="${C.ink}" stroke-width="3.2"/>`;
  inner += scallopRow(-104, 104, -268, 5, 16, seed + 41, 2.5, C.tick);
  inner += scallopRow(-108, 108, -224, 5, 16, seed + 47, 2.5, C.tick);

  // ---- TALL MUSCULAR ARCHED FORELIMBS STRIDING DOWN TO PLANT ON EITHER SIDE OF GRANDPA ----
  // Left foreleg (near foreground paw planted lower-left at y = +46), Right foreleg (planted slightly back-right at y = -48)
  const shL = [-182, -332 + breathe], elL = [-236, -168], wrL = [-212, 18];
  const shR = [168, -322 + breathe], elR = [208, -198], wrR = [228, -76];

  const drawLeg = (side) => {
    const sh = side < 0 ? shL : shR;
    const el = side < 0 ? elL : elR;
    const wr = side < 0 ? wrL : wrR;
    const wSh = side < 0 ? 74 : 64;
    const wEl = side < 0 ? 64 : 54;
    const wWr = side < 0 ? 48 : 42;
    const pts = [
      [sh[0] - side * (wSh * 0.72), sh[1] - 28],
      [sh[0] + side * wSh, sh[1] - 10],
      [el[0] + side * wEl, el[1]],
      [wr[0] + side * wWr, wr[1]],
      [wr[0] - side * (wWr * 0.85), wr[1]],
      [el[0] - side * (wEl * 0.78), el[1] + 10],
    ];
    const ordered = side > 0 ? pts : [...pts].reverse();
    const legD = shaggyPath(ordered, { amp: 13, step: 30, seed: seed + (side > 0 ? 55 : 65), sweepY: 0.55 });
    const lcid = uid("cfl");
    let ls = `<clipPath id="${lcid}"><path d="${legD}"/></clipPath>`;
    ls += `<path d="${legD}" fill="${C.fur}"/>`;
    ls += `<g clip-path="url(#${lcid})">`;
    ls += `<path d="M${P(el[0] + side * 10, sh[1] - 42)} L${P(el[0] + side * 90, sh[1] - 42)} L${P(el[0] + side * 90, wr[1] + 30)} L${P(wr[0] + side * 6, wr[1] + 30)} Z" fill="${C.furT}" opacity="0.68"/>`;
    const minX = Math.min(sh[0], el[0], wr[0]) - 55, maxX = Math.max(sh[0], el[0], wr[0]) + 55;
    const minY = Math.min(sh[1], wr[1]) - 15, maxY = Math.max(sh[1], wr[1]) - 15;
    ls += furTicks(gridTicks(minX, minY, maxX, maxY, 5, 7, Math.PI * 0.5 - side * 0.08, 0.2, 15, seed + (side > 0 ? 75 : 85)), C.tick, 2.4);
    ls += `</g>`;
    ls += furInk(legD, 3.8, seed + (side > 0 ? 55 : 65), C.ink);
    return ls;
  };
  inner += drawLeg(1);  // far right foreleg first
  inner += drawHeroPlantedPaw(wrR[0] + 6, wrR[1] + 22, 1, 0.96, { seed: seed + 99 });
  inner += drawLeg(-1); // massive near left foreleg striding forward!
  inner += drawHeroPlantedPaw(wrL[0] - 6, wrL[1] + 24, -1, 1.18, { seed: seed + 91 });

  // ---- HEAD LIFTED HIGH & TURNED TOWARD GIRL (+x) WITH DEAD-ON GLOSSY BLACK EYE-LOCK! ----
  const headX = lerp(0, 68, turn);
  const headY = lerp(-268, -328, turn) + breathe * 0.6;
  const headRot = lerp(0, 9, turn);
  const lx = opts.lookX != null ? opts.lookX : lerp(0, 0.94, turn);
  const ly = opts.lookY != null ? opts.lookY : lerp(0.55, 0.34, turn);

  const ruffD = shaggyPath(
    [[-108 + headX * 0.3, -372], [108 + headX * 0.3, -372], [116 + headX * 0.5, headY + 50], [0 + headX * 0.5, headY + 76], [-116 + headX * 0.5, headY + 50]],
    { amp: 13, step: 28, seed: seed + 109 }
  );
  inner += `<path d="${ruffD}" fill="${C.furT}" stroke="${C.ink}" stroke-width="3.4"/>`;

  inner += drawHead(headX, headY, 1.28, {
    face,
    inverted: false,
    rot: headRot,
    lookX: lx,
    lookY: ly,
    t,
    seed: seed + 119,
    owner: "dropbear",
    neckBase: [x + headX * 0.35 * scale, y + (-335 + breathe) * scale],
  });

  const toW = (p) => [x + p[0] * scale, y + p[1] * scale];
  if (!opts.noLog && Array.isArray(globalThis.__ARMLOG)) {
    const glL = toW([wrL[0] - 6, wrL[1] + 24]);
    const glR = toW([wrR[0] + 6, wrR[1] + 22]);
    logArm({ owner: "dropbear.L", shoulder: toW(shL), elbow: toW(elL), wrist: toW(wrL), cuff: glL, glove: glL, headH: 192 * scale, handLen: 120 * scale, sleeveW: 138 * scale, midX: x });
    logArm({ owner: "dropbear.R", shoulder: toW(shR), elbow: toW(elR), wrist: toW(wrR), cuff: glR, glove: glR, headH: 192 * scale, handLen: 105 * scale, sleeveW: 120 * scale, midX: x });
  }
  if (Array.isArray(globalThis.__HANDLOG)) {
    logHand({ owner: "dropbear.L", wrist: toW(wrL), tip: toW([wrL[0] - 10, wrL[1] + 95]), grip: toW([wrL[0] - 6, wrL[1] + 24]), pose: "palm", headH: 192 * scale, big: true });
    logHand({ owner: "dropbear.R", wrist: toW(wrR), tip: toW([wrR[0] + 10, wrR[1] + 85]), grip: toW([wrR[0] + 6, wrR[1] + 22]), pose: "palm", headH: 192 * scale, big: true });
  }

  return `<g transform="translate(${P(x, y)}) scale(${f1(scale)})">${inner}</g>`;
}

// ============================================================================
// 5. drawDrop(x, y, scale = 1, opts = {})
//    Mid-air starfish plunge toward viewer: heavy muscular splayed X silhouette,
//    all 20 hooked rim-lit claws spread wide, fur blown upward, roaring jaws!
// ============================================================================
export function drawDrop(x, y, scale = 1, opts = {}) {
  const face = opts.face || "snarl";
  const t = opts.t || 0;
  const seed = opts.seed ?? 97;
  const flutter = Math.sin(t * 9) * 6;

  let inner = "";

  if (opts.streaks !== false) {
    const lines = [
      [-172, -165, 118], [-132, -190, 98], [-90, -198, 80], [-36, -204, 72],
      [44, -202, 76], [96, -192, 88], [136, -184, 102], [174, -158, 114],
      [-148, 14, 110], [148, 18, 108], [-90, 98, 100], [90, 98, 100],
    ];
    let ld = "";
    for (const [lx, ly, len] of lines) {
      const off = ((t * 160 + hash(lx * 3 + ly) * 90) % 60) - 30;
      ld += `M${P(lx, ly + off)} L${P(lx, ly + len + off)} `;
    }
    inner += `<path d="${ld}" fill="none" stroke="#d8e4f6" stroke-width="2.2" stroke-linecap="round" opacity="0.44"/>`;
  }

  // Thick, muscular splayed limbs (compact heavy predator missile, not thin sticks!)
  const drawLimb = (x0, y0, x1, y1, w0, w1, lseed) => {
    const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1;
    const nx = -dy / L, ny = dx / L;
    const pts = [
      [x0 + nx * w0, y0 + ny * w0],
      [x1 + nx * w1, y1 + ny * w1],
      [x1 - nx * w1, y1 - ny * w1],
      [x0 - nx * w0, y0 - ny * w0],
    ];
    const d = shaggyPath(pts, { amp: 10, step: 26, seed: lseed, sweepY: -0.65 });
    const cid = uid("dlb");
    let ls = `<clipPath id="${cid}"><path d="${d}"/></clipPath>`;
    ls += `<path d="${d}" fill="${C.fur}"/>`;
    ls += `<g clip-path="url(#${cid})">`;
    ls += `<path d="${pathPts([[x0, y0], [x1, y1], [x1 - nx * w1 * 1.1, y1 - ny * w1 * 1.1], [x0 - nx * w0 * 1.1, y0 - ny * w0 * 1.1]])}" fill="${C.belly}" opacity="0.72"/>`;
    const ang = Math.atan2(dy, dx);
    ls += furTicks(gridTicks(Math.min(x0, x1) - 35, Math.min(y0, y1) - 35, Math.max(x0, x1) + 35, Math.max(y0, y1) + 35, 5, 4, ang, 0.22, 11, lseed + 9), C.tick, 2.0);
    ls += `</g>`;
    ls += furInk(d, 3.2, lseed, C.ink);
    return ls;
  };

  inner += drawLimb(-44, 54, -126, 116 + flutter * 0.4, 44, 30, seed + 11);
  inner += drawLimb(44, 54, 126, 116 - flutter * 0.4, 44, 30, seed + 17);
  inner += drawLimb(-50, -18, -152, -104 - flutter * 0.5, 48, 34, seed + 23);
  inner += drawLimb(50, -18, 152, -104 + flutter * 0.5, 48, 34, seed + 29);

  // Heavy flared torso & pale scalloped belly blown upward
  const bodyD = shaggyPath(
    [[-68, -46], [0, -76], [68, -46], [92, 36], [62, 122], [0, 144], [-62, 122], [-92, 36]],
    { amp: 14, step: 24, seed: seed + 37, sweepY: -0.65 }
  );
  const bcid = uid("dbd");
  inner += `<clipPath id="${bcid}"><path d="${bodyD}"/></clipPath>`;
  inner += `<path d="${bodyD}" fill="${C.fur}"/>`;
  inner += `<g clip-path="url(#${bcid})">`;
  const bellyD = shaggyPath([[-50, -20], [50, -20], [66, 116], [0, 142], [-66, 116]], { amp: 9, step: 22, seed: seed + 43 });
  inner += `<path d="${bellyD}" fill="${C.belly}" opacity="0.92"/>`;
  inner += scallopRow(-46, 46, 54, 4, 13, seed + 49, 2.2, C.tick);
  inner += scallopRow(-50, 50, 92, 4, 13, seed + 53, 2.2, C.tick);
  inner += `</g>`;
  inner += furInk(bodyD, 3.6, seed + 37, C.ink);

  // All 4 paws (20 curved hooked rim-lit claws!)
  inner += drawForepaw(-138, 126 + flutter * 0.4, -1, 58, 0.72, { seed: seed + 61 }).svg;
  inner += drawForepaw(138, 126 - flutter * 0.4, 1, -58, 0.72, { seed: seed + 67 }).svg;
  inner += drawForepaw(-166, -118 - flutter * 0.5, -1, 132, 0.86, { seed: seed + 73 }).svg;
  inner += drawForepaw(166, -118 + flutter * 0.5, 1, -132, 0.86, { seed: seed + 79 }).svg;

  inner += drawHead(0, -18, 0.96, {
    face,
    inverted: false,
    rot: flutter * 0.35,
    lookX: opts.lookX || 0,
    lookY: opts.lookY || 0.15,
    t,
    seed: seed + 89,
    owner: "dropbear",
    neckBase: [x, y + 36 * scale],
  });

  if (opts.leaves !== false) {
    inner += caughtLeaf(-88, -138 + flutter * 0.6, 52, 0.82, seed + 101);
    inner += caughtLeaf(-176, 20 - flutter * 0.5, -24, 0.75, seed + 107);
    inner += caughtLeaf(-46, 174 + flutter * 0.4, -18, 0.86, seed + 113);
    inner += caughtLeaf(44, 162 - flutter * 0.6, 28, 0.68, seed + 119);
  }

  return `<g transform="translate(${P(x, y)}) scale(${f1(scale)})">${inner}</g>`;
}

// ============================================================================
// 6. drawProwl(x, y, scale = 1, opts = {})
//    Low side-profile predatory crouch/prowl along a roof slope.
// ============================================================================
export function drawProwl(x, y, scale = 1, opts = {}) {
  const dir = opts.dir === -1 ? -1 : 1;
  const rot = opts.rot || 0;
  const t = opts.t || 0;
  const seed = opts.seed ?? 131;
  const stepWave = Math.sin(t * 4.5) * 4;

  let inner = "";
  inner += `<ellipse cx="6" cy="5" rx="188" ry="16" fill="${C.ink}" opacity="0.44"/>`;

  const farHindD = shaggyPath([[-148, -88], [-108, -92], [-104, -14], [-148, -12]], { amp: 6, step: 24, seed: seed + 3 });
  inner += `<path d="${farHindD}" fill="${C.saddle}" stroke="${C.ink}" stroke-width="3"/>`;
  inner += drawPlantedPaw(-118, -2, 1, 0, 0.78, { noShadow: true, seed: seed + 5 });

  const farFrontD = shaggyPath([[44, -76], [116, -42], [156, -12], [124, 0], [56, -34]], { amp: 6, step: 24, seed: seed + 7 });
  inner += `<path d="${farFrontD}" fill="${C.furT}" stroke="${C.ink}" stroke-width="3"/>`;
  inner += drawPlantedPaw(156, -2, 1, 6, 0.94, { noShadow: true, seed: seed + 9 });

  const backPts = [
    [-168, -42], [-172, -104], [-116, -162], [-22, -176],
    [66, -152], [116, -106], [104, -38], [26, -24], [-96, -22],
  ];
  const backD = shaggyPath(backPts, { amp: 13, step: 28, seed: seed + 15, sweepX: -0.45, sweepY: 0.25 });
  const bcid = uid("prb");
  inner += `<clipPath id="${bcid}"><path d="${backD}"/></clipPath>`;
  inner += `<path d="${backD}" fill="${C.fur}"/>`;
  inner += `<g clip-path="url(#${bcid})">`;
  const capeD = shaggyPath(
    [[-180, -82], [-124, -178], [-16, -186], [88, -160], [122, -98], [46, -82], [-34, -74], [-128, -68]],
    { amp: 13, step: 26, seed: seed + 21, sweepX: -0.45 }
  );
  inner += `<path d="${capeD}" fill="${C.saddle}" stroke="${C.ink}" stroke-width="2.4" stroke-linejoin="round"/>`;
  inner += scallopRow(-135, 68, -128, 6, 15, seed + 25, 2.3, C.ink);
  inner += scallopRow(-118, 52, -98, 5, 14, seed + 29, 2.2, C.ink);
  inner += `<path d="M-98,-20 Q0,-46 92,-30 L96,-8 L-100,-8 Z" fill="${C.belly}" opacity="0.82"/>`;
  inner += furTicks(gridTicks(-138, -102, 82, -32, 8, 4, 0.22, 0.24, 13, seed + 33), C.tick, 2.2);
  inner += `</g>`;
  inner += furInk(backD, 3.8, seed + 15, C.ink);

  inner += caughtLeaf(-76, -150, 42, 0.9, seed + 39);

  const hindPts = [
    [-156, -54], [-140, -118], [-82, -116], [-52, -74],
    [-64, -22], [-112, -4], [-150, -12],
  ];
  const hindD = shaggyPath(hindPts, { amp: 8, step: 26, seed: seed + 45 });
  const hcid = uid("prh");
  inner += `<clipPath id="${hcid}"><path d="${hindD}"/></clipPath>`;
  inner += `<path d="${hindD}" fill="${C.fur}"/>`;
  inner += `<g clip-path="url(#${hcid})">`;
  inner += `<path d="M-164,-120 L-116,-120 L-120,-2 L-164,-2 Z" fill="${C.furT}" opacity="0.58"/>`;
  inner += furTicks(gridTicks(-144, -106, -66, -18, 4, 5, 1.35, 0.22, 12, seed + 51), C.tick, 2.2);
  inner += `</g>`;
  inner += furInk(hindD, 3.4, seed + 45, C.ink);
  inner += drawPlantedPaw(-96, 2, 1, 2, 0.9, { noShadow: true, seed: seed + 57 });

  const forePts = [
    [16, -98], [72, -102], [96, -52], [126 + stepWave, -14],
    [82 + stepWave, 2], [28, -32], [4, -64],
  ];
  const foreD = shaggyPath(forePts, { amp: 8, step: 26, seed: seed + 63 });
  const fcid = uid("prf");
  inner += `<clipPath id="${fcid}"><path d="${foreD}"/></clipPath>`;
  inner += `<path d="${foreD}" fill="${C.fur}"/>`;
  inner += `<g clip-path="url(#${fcid})">`;
  inner += `<path d="M4,-105 L44,-105 L66,4 L4,4 Z" fill="${C.furT}" opacity="0.48"/>`;
  inner += furTicks(gridTicks(16, -94, 112, -12, 5, 5, 0.72, 0.22, 12, seed + 69), C.tick, 2.2);
  inner += `</g>`;
  inner += furInk(foreD, 3.5, seed + 63, C.ink);
  inner += drawPlantedPaw(108 + stepWave, 4, 1, 6, 1.08, { noShadow: true, seed: seed + 75 });

  // ---- BOLD 3/4-PROFILE PREDATORY HEAD THRUST LOW & FORWARD ----
  const hx = 122, hy = -88;
  inner += `<ellipse cx="${f1(hx + 24)}" cy="${f1(hy - 40)}" rx="18" ry="22" fill="${C.furT}" stroke="${C.ink}" stroke-width="2.8"/>`;
  const headPts = [
    [hx - 54, hy - 42], [hx + 6, hy - 56], [hx + 54, hy - 34],
    [hx + 72, hy + 2], [hx + 54, hy + 40], [hx + 10, hy + 48], [hx - 52, hy + 30],
  ];
  const headD = shaggyPath(headPts, { amp: 7, step: 22, seed: seed + 83 });
  const hdid = uid("prhd");
  inner += `<clipPath id="${hdid}"><path d="${headD}"/></clipPath>`;
  inner += `<path d="${headD}" fill="${C.fur}"/>`;
  inner += `<g clip-path="url(#${hdid})">`;
  inner += `<path d="M${P(hx - 60, hy - 60)} L${P(hx + 76, hy - 60)} L${P(hx + 76, hy - 14)} L${P(hx - 60, hy - 8)} Z" fill="${C.furT}" opacity="0.58"/>`;
  inner += `<path d="M${P(hx - 44, hy + 20)} Q${P(hx + 18, hy + 16)} ${P(hx + 62, hy + 28)} L${P(hx + 62, hy + 60)} L${P(hx - 44, hy + 60)} Z" fill="${C.belly}" opacity="0.88"/>`;
  inner += furTicks(gridTicks(hx - 36, hy - 40, hx + 32, hy + 24, 4, 3, 0.25, 0.25, 9, seed + 89), C.tick, 2.0);
  inner += `</g>`;
  inner += furInk(headD, 3.6, seed + 83, C.ink);

  const noseD = `M${P(hx + 52, hy - 25)} C${P(hx + 76, hy - 18)} ${P(hx + 78, hy + 12)} ${P(hx + 58, hy + 21)} C${P(hx + 45, hy + 18)} ${P(hx + 41, hy - 8)} ${P(hx + 52, hy - 25)} Z`;
  inner += `<path d="${noseD}" fill="${C.nose}" stroke="${C.ink}" stroke-width="3.0"/>`;
  inner += `<path d="M${P(hx + 54, hy - 18)} Q${P(hx + 67, hy - 12)} ${P(hx + 63, hy + 2)}" fill="none" stroke="${C.noseHi}" stroke-width="4.4" stroke-linecap="round"/>`;
  if (opts.face === "snarl") {
    inner += `<path d="M${P(hx + 24, hy + 28)} Q${P(hx + 44, hy + 21)} ${P(hx + 58, hy + 28)} Q${P(hx + 44, hy + 44)} ${P(hx + 24, hy + 28)} Z" fill="${C.mouth}" stroke="${C.ink}" stroke-width="2.5"/>`;
    inner += `<path d="M${P(hx + 34, hy + 26)} L${P(hx + 39, hy + 36)} L${P(hx + 44, hy + 25)} M${P(hx + 46, hy + 26)} L${P(hx + 51, hy + 37)} L${P(hx + 55, hy + 27)}" fill="${C.teeth}" stroke="${C.ink}" stroke-width="1.6"/>`;
  } else {
    inner += `<path d="M${P(hx + 22, hy + 30)} Q${P(hx + 44, hy + 25)} ${P(hx + 56, hy + 30)}" fill="none" stroke="${C.ink}" stroke-width="3.0" stroke-linecap="round"/>`;
  }
  inner += `<path d="M${P(hx + 18, hy - 16)} Q${P(hx + 33, hy - 23)} ${P(hx + 46, hy - 13)} Q${P(hx + 32, hy - 3)} ${P(hx + 18, hy - 16)} Z" fill="${C.eyeBlack}" stroke="${C.ink}" stroke-width="1.8"/>`;
  inner += `<path d="M${P(hx + 13, hy - 22)} L${P(hx + 48, hy - 16)}" fill="none" stroke="${C.ink}" stroke-width="4.0" stroke-linecap="round"/>`;
  inner += `<circle cx="${f1(hx + 35)}" cy="${f1(hy - 14)}" r="3.2" fill="${C.eyeGlint}"/>`;
  inner += `<circle cx="${f1(hx + 35)}" cy="${f1(hy - 14)}" r="1.7" fill="#ffffff"/>`;

  // Lush near round pale-fringed koala ear
  const earD = shaggyPath([[hx - 54, hy - 50], [hx - 14, hy - 64], [hx + 10, hy - 36], [hx - 2, hy + 2], [hx - 38, hy + 8], [hx - 62, hy - 18]], { amp: 6, step: 16, seed: seed + 97 });
  inner += `<path d="${earD}" fill="${C.furT}" stroke="${C.ink}" stroke-width="3.2"/>`;
  const earInD = shaggyPath([[hx - 44, hy - 38], [hx - 18, hy - 48], [hx, hy - 24], [hx - 10, hy - 4], [hx - 36, hy - 4]], { amp: 5, step: 14, seed: seed + 103 });
  inner += `<path d="${earInD}" fill="${C.earIn}" stroke="${C.ink}" stroke-width="2.2"/>`;
  inner += `<ellipse cx="${f1(hx - 22)}" cy="${f1(hy - 20)}" rx="10" ry="12" fill="${C.saddle}" opacity="0.62"/>`;

  return `<g transform="translate(${P(x, y)}) rotate(${f1(rot)}) scale(${f1(dir * scale)},${f1(scale)})">${inner}</g>`;
}

// ============================================================================
// 7. drawClimb(x, y, scale = 1, opts = {})
//    3/4-back view climbing a pale vertical trunk with 5 crisp scratch gouges &
//    predatory head twisted back over shoulder glaring straight at the viewer!
// ============================================================================
export function drawClimb(x, y, scale = 1, opts = {}) {
  const dir = opts.dir === -1 ? -1 : 1;
  const t = opts.t || 0;
  const seed = opts.seed ?? 163;
  const climbBob = Math.sin(t * 3.8) * 3;

  let inner = "";

  // ---- 5 CRISP PARALLEL CLAW SCRATCH GOUGES SCORED IN THE WHITE BARK ABOVE UPPER PAW ----
  if (opts.scratches !== false) {
    const sx0 = 64, sy0 = -126 + climbBob;
    for (let i = 0; i < 5; i++) {
      const ox = sx0 + i * 10.5;
      const len = 76 + (i === 2 ? 16 : i === 1 || i === 3 ? 8 : -8);
      const d = `M${P(ox + 18, sy0 - len)} Q${P(ox + 9, sy0 - len * 0.45)} ${P(ox, sy0)}`;
      inner += `<path d="${d}" fill="none" stroke="#f6f0e4" stroke-width="4.6" stroke-linecap="round" opacity="0.86"/>`;
      inner += `<path d="${d}" fill="none" stroke="${C.ink}" stroke-width="2.5" stroke-linecap="round"/>`;
    }
  }

  // ---- STRONG UPPER FORELEG REACHING UP ONTO TRUNK + CLAWS DUG IN ----
  const armPts = [
    [-40, -56], [14, -74], [78, -124 + climbBob], [102, -96 + climbBob],
    [42, -24], [-18, -10],
  ];
  const armD = shaggyPath(armPts, { amp: 8, step: 24, seed: seed + 11 });
  const acid = uid("clarm");
  inner += `<clipPath id="${acid}"><path d="${armD}"/></clipPath>`;
  inner += `<path d="${armD}" fill="${C.fur}"/>`;
  inner += `<g clip-path="url(#${acid})">`;
  inner += `<path d="M-34,-36 L90,-118 L108,-90 L-12,-4 Z" fill="${C.furT}" opacity="0.56"/>`;
  inner += furTicks(gridTicks(-26, -118, 86, -16, 5, 4, -0.62, 0.2, 11, seed + 17), C.tick, 2.1);
  inner += `</g>`;
  inner += furInk(armD, 3.5, seed + 11, C.ink);
  inner += drawPlantedPaw(86, -108 + climbBob, 1, -18, 0.88, { noShadow: true, seed: seed + 23 });

  // ---- STUBBY PALE RUMP TUFT BELOW SHAGGY BACK ----
  const rumpD = shaggyPath([[-92, 134], [-42, 134], [-34, 184], [-96, 184]], { amp: 7, step: 20, seed: seed + 29 });
  inner += `<path d="${rumpD}" fill="${C.belly}" stroke="${C.ink}" stroke-width="3.2"/>`;

  // ---- HEAVY SHAGGY DARK SADDLE BACK (3/4-BACK VIEW) ----
  const backPts = [
    [-124, -18], [-92, -96], [-24, -108], [32, -62],
    [44, 34], [12, 118], [-44, 152], [-108, 138], [-142, 66],
  ];
  const backD = shaggyPath(backPts, { amp: 14, step: 28, seed: seed + 37, sweepX: -0.45, sweepY: 0.55 });
  const bcid = uid("clbk");
  inner += `<clipPath id="${bcid}"><path d="${backD}"/></clipPath>`;
  inner += `<path d="${backD}" fill="${C.saddle}"/>`;
  inner += `<g clip-path="url(#${bcid})">`;
  inner += `<path d="M-36,-116 L54,-116 L54,140 L-10,140 Q12,18 -36,-116 Z" fill="${C.furT}" opacity="0.72"/>`;
  inner += scallopRow(-126, 22, -46, 5, 18, seed + 43, 2.6, C.ink);
  inner += scallopRow(-132, 28, 6, 5, 19, seed + 49, 2.6, C.ink);
  inner += scallopRow(-128, 18, 58, 5, 18, seed + 55, 2.6, C.ink);
  inner += scallopRow(-112, 6, 108, 4, 16, seed + 61, 2.5, C.ink);
  inner += furTicks(gridTicks(-126, -84, 24, 126, 5, 7, 1.85, 0.24, 14, seed + 67), C.ink, 2.3);
  inner += `</g>`;
  inner += furInk(backD, 4.0, seed + 37, C.ink);

  inner += caughtLeaf(-52, -52, 34, 0.92, seed + 73);

  // ---- MUSCULAR HIND LEG GRIPPING LOWER TRUNK ----
  const legPts = [
    [-58, 54], [6, 36], [56, 78], [58, 128],
    [16, 158], [-44, 146], [-72, 102],
  ];
  const legD = shaggyPath(legPts, { amp: 9, step: 24, seed: seed + 79 });
  const lcid = uid("cllg");
  inner += `<clipPath id="${lcid}"><path d="${legD}"/></clipPath>`;
  inner += `<path d="${legD}" fill="${C.fur}"/>`;
  inner += `<g clip-path="url(#${lcid})">`;
  inner += `<path d="M-76,42 L-22,42 L-16,158 L-76,158 Z" fill="${C.furT}" opacity="0.58"/>`;
  inner += furTicks(gridTicks(-58, 52, 42, 144, 4, 5, 1.32, 0.22, 12, seed + 85), C.tick, 2.2);
  inner += `</g>`;
  inner += furInk(legD, 3.6, seed + 79, C.ink);
  inner += drawPlantedPaw(44, 120, 1, -24, 0.92, { noShadow: true, seed: seed + 91 });

  // ---- HEAD TWISTED SHARPLY BACK OVER SHOULDER GLARING AT VIEWER! ----
  inner += drawHead(-14, -124, 0.74, {
    face: opts.face || "sniff",
    inverted: false,
    rot: 10,
    lookX: -0.55 * dir,
    lookY: 0.2,
    t,
    seed: seed + 101,
    owner: "dropbear",
    neckBase: [x - 28 * dir * scale, y - 78 * scale],
  });

  return `<g transform="translate(${P(x, y)}) scale(${f1(dir * scale)},${f1(scale)})">${inner}</g>`;
}

// ============================================================================
// 8. eyeGlints(x, y, scale = 1, opts = {})
//    Pair of cold glinting black eyes in dark foliage crowns (Key I9).
// ============================================================================
export function eyeGlints(x, y, scale = 1, opts = {}) {
  const spread = opts.spread ?? 42;
  const t = opts.t || 0;
  const blink = clamp(opts.blink ?? 0, 0, 0.95);
  const pulse = 0.88 + 0.12 * Math.sin(t * 3.6);
  const lx = clamp(opts.lookX || 0, -1, 1) * 4;
  const ly = clamp(opts.lookY || 0, -1, 1) * 3;
  const openH = Math.max(1.2, (1 - blink) * 10);

  let inner = "";
  for (const side of [-1, 1]) {
    const ex = side * spread * 0.5;
    const eyeD = `M${P(ex - 13, 0)} Q${P(ex, -openH)} ${P(ex + 13, 0)} Q${P(ex, openH)} ${P(ex - 13, 0)} Z`;
    inner += `<path d="${eyeD}" fill="${C.eyeBlack}" opacity="0.92"/>`;
    if (blink < 0.82) {
      const gx = ex + lx - side * 2;
      const gy = ly - 1.2;
      const r = 4.2 * pulse;
      inner += `<circle cx="${f1(gx)}" cy="${f1(gy)}" r="${f1(r * 1.65)}" fill="${C.eyeGlint}" opacity="0.22"/>`;
      inner += `<circle cx="${f1(gx)}" cy="${f1(gy)}" r="${f1(r)}" fill="${C.eyeGlint}" opacity="0.95"/>`;
      inner += `<circle cx="${f1(gx)}" cy="${f1(gy)}" r="${f1(r * 0.56)}" fill="#ffffff"/>`;
    }
  }
  return `<g transform="translate(${P(x, y)}) scale(${f1(scale)})">${inner}</g>`;
}
