// The Green Ribbon: SHOTS 20-23 (finger under knot, headless rise & hug, tearing threads & tip, reflection in TV glass).
// ============================== USAGE ==============================
//   board.mjs calls draw(shot, t, x) -> svg body (set, people, light). HAS = [20, 21, 22, 23].
//   x = board kit: s, d, t0, t1, framing, f0, f1, talk(id, t), at(id), voEnd(id), mark(name, i), marks(name), finish.
//   All times come from timing.json through x; no board time or shot length is typed here.
// ===================================================================
import * as GR from "./legend-gr-look.mjs";
import * as RM from "./legend-gr-room.mjs";
import * as PR from "./legend-gr-props.mjs";
import { nell } from "./legend-gr-nell.mjs";
import { jack } from "./legend-gr-jackbody.mjs";
import { head as jackHead } from "./legend-gr-jack2.mjs";
import { drawTieAndHead, TIE_PAL } from "./legend-gr-jack-tie.mjs";

const { clamp, lerp, sm, r1, hash } = GR;
const r3 = (n) => clamp(Math.round(n * 1000) / 1000, 0, 1).toFixed(3);
const D2R = Math.PI / 180;

const tvFlicker = (t) => 0.85 + 0.08 * Math.sin(t * 27.3 + 0.4) + 0.05 * Math.sin(t * 59.1 + 1.9) + 0.02 * Math.sin(t * 103.7);
const pendulum = (dt, freq = 1.6, decay = 2.8) => (dt <= 0 ? 0 : Math.exp(-dt * decay) * Math.sin(dt * Math.PI * 2 * freq));
const shake = (s, a, px = 8, len = 0.25) => {
  if (s < a || s > a + len) return [0, 0];
  const q = clamp(1 - (s - a) / len) ** 1.5;
  return [q * px * Math.sin((s - a) * 95 + 1), q * px * 0.8 * Math.cos((s - a) * 81)];
};
const mix2 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];

function unTip(pt, origin, deg) {
  const rad = -deg * D2R, c = Math.cos(rad), sn = Math.sin(rad);
  const dx = pt[0] - origin[0], dy = pt[1] - origin[1];
  return [origin[0] + dx * c - dy * sn, origin[1] + dx * sn + dy * c];
}

function camTransform({ s = 1, cx = 540, cy = 960, tx = 0, ty = 0, rot = 0 } = {}) {
  const parts = [];
  if (Math.abs(tx) > 0.05 || Math.abs(ty) > 0.05) parts.push(`translate(${r1(tx)} ${r1(ty)})`);
  if (Math.abs(rot) > 0.005) parts.push(`rotate(${r1(rot)} ${r1(cx)} ${r1(cy)})`);
  if (Math.abs(s - 1) > 0.0005) parts.push(`translate(${r1(cx)} ${r1(cy)}) scale(${Math.round(s * 10000) / 10000}) translate(${r1(-cx)} ${r1(-cy)})`);
  return parts.join(" ");
}
const wrapCam = (cam, inner) => {
  const tr = camTransform(cam);
  return tr ? `<g transform="${tr}">${inner}</g>` : inner;
};
const T = (cx, cy, s, g, ox = 540, oy = 960, rot = 0) =>
  `<g transform="translate(${r1(ox)} ${r1(oy)}) rotate(${r1(rot)}) scale(${Math.round(s * 10000) / 10000}) translate(${r1(-cx)} ${r1(-cy)})">${g}</g>`;

// Replace dotted chair-back TV rim with one clean 10 px band + soft inner edge (from legend-gr-scene-t.mjs)
function cleanChairWingRim(chairBack, tvA) {
  const dottedRe = /<path\b[^>]*fill="#9cc4f2"[^>]*\/><path\b[^>]*fill="#cfe4fc"[^>]*\/><path\b[^>]*fill="#47250f"[^>]*\/><path\b[^>]*fill="#9cc4f2"[^>]*\/><path\b[^>]*fill="#9cc4f2"[^>]*\/>/;
  const spine = [
    [752, 1020], [776, 1095], [797, 1180], [803, 1220],
    [785, 1345], [765, 1450], [758, 1507], [748, 1565],
  ];
  const sample = (t) => {
    const f = clamp(t, 0, 1) * (spine.length - 1), i = Math.min(spine.length - 2, Math.floor(f)), u = f - i;
    return [lerp(spine[i][0], spine[i + 1][0], u), lerp(spine[i][1], spine[i + 1][1], u)];
  };
  const widthAt = (y) => (y < 1180
    ? lerp(2.0, 10.0, sm(1030, 1180, y))
    : y > 1450
      ? lerp(10.0, 2.0, sm(1450, 1560, y))
      : 10.0 + 0.6 * Math.sin(((y - 1180) / 270) * Math.PI));
  const outBand = [], inBand = [], outCore = [], inCore = [];
  const N = 28;
  for (let i = 0; i <= N; i++) {
    const t = i / N, p = sample(t), pa = sample(Math.max(0, t - 0.03)), pb = sample(Math.min(1, t + 0.03));
    const tx = pb[0] - pa[0], ty = pb[1] - pa[1], L = Math.hypot(tx, ty) || 1;
    const nx = -ty / L, ny = tx / L;
    const w = widthAt(p[1]);
    outBand.push([p[0] - nx * 6, p[1] - ny * 6]);
    inBand.push([p[0] + nx * w, p[1] + ny * w]);
    outCore.push([p[0] - nx * 4, p[1] - ny * 4]);
    inCore.push([p[0] + nx * (w * 0.42), p[1] + ny * (w * 0.42)]);
  }
  const poly = (pts) => `M${pts.map(([px, py]) => `${r1(px)},${r1(py)}`).join("L")}Z`;
  const fidB = GR.uid("wrb"), fidC = GR.uid("wrc");
  const cleanRim = `<defs>`
    + `<filter id="${fidB}" x="-45%" y="-10%" width="190%" height="120%"><feGaussianBlur stdDeviation="3.0"/></filter>`
    + `<filter id="${fidC}" x="-45%" y="-10%" width="190%" height="120%"><feGaussianBlur stdDeviation="1.3"/></filter>`
    + `</defs>`
    + `<path d="${poly([...outBand, ...inBand.reverse()])}" fill="#9cc4f2" opacity="${r3(clamp(0.92 * tvA))}" filter="url(#${fidB})"/>`
    + `<path d="${poly([...outCore, ...inCore.reverse()])}" fill="#dceeff" opacity="${r3(clamp(0.54 * tvA))}" filter="url(#${fidC})"/>`;
  return dottedRe.test(chairBack) ? chairBack.replace(dottedRe, cleanRim) : chairBack;
}

// CRT white dot drawn 160 px higher inside the TV glass clip so it never sits on Jack's neck
function crtDot(clipD, x, y, a) {
  if (a <= 0.01) return "";
  const idH = GR.uid("dh"), idC = GR.uid("dc");
  const defs = `<defs>`
    + `<radialGradient id="${idH}" cx="50%" cy="50%" r="50%">`
    + `<stop offset="0%" stop-color="#eaf4ff" stop-opacity="${r3(0.85 * a)}"/>`
    + `<stop offset="28%" stop-color="#9ec5f5" stop-opacity="${r3(0.45 * a)}"/>`
    + `<stop offset="100%" stop-color="#4e79c4" stop-opacity="0"/>`
    + `</radialGradient>`
    + `<radialGradient id="${idC}" cx="50%" cy="50%" r="50%">`
    + `<stop offset="0%" stop-color="#ffffff" stop-opacity="${r3(a)}"/>`
    + `<stop offset="55%" stop-color="#e3f0ff" stop-opacity="${r3(0.92 * a)}"/>`
    + `<stop offset="100%" stop-color="#9dc3f2" stop-opacity="0"/>`
    + `</radialGradient>`
    + `</defs>`;
  const glow = `<circle cx="${r1(x)}" cy="${r1(y)}" r="95" fill="url(#${idH})"/>`
    + `<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="30" ry="6" fill="#d8ebff" opacity="${r3(0.55 * a)}"/>`
    + `<circle cx="${r1(x)}" cy="${r1(y)}" r="17" fill="url(#${idC})"/>`
    + `<circle cx="${r1(x)}" cy="${r1(y)}" r="7.5" fill="#ffffff" opacity="${r3(a)}"/>`;
  return defs + (clipD ? GR.clip(clipD, glow) : glow);
}

// Lightweight deterministic CRT TV snow + scanlines (<2 KB) so 23 B stays well under 600 KB
function crtSnow(clipD, t, a) {
  if (a <= 0.005 || !clipD) return "";
  const p1 = GR.uid("snA"), p2 = GR.uid("snB"), pSc = GR.uid("snL");
  const f = Math.round(t * 30);
  const ox1 = (f * 37) % 97, oy1 = (f * 53) % 97;
  const ox2 = (f * 61) % 131, oy2 = (f * 29) % 131;
  let d1 = "", d2 = "", d3 = "";
  for (let i = 0; i < 42; i++) {
    const x1 = Math.floor(hash(101 + i * 7.3) * 94);
    const y1 = Math.floor(hash(203 + i * 11.1) * 94);
    const w1 = 2 + Math.floor(hash(307 + i * 3.7) * 5);
    d1 += `M${x1},${y1}h${w1}v2h${-w1}Z`;
  }
  for (let i = 0; i < 36; i++) {
    const x2 = Math.floor(hash(409 + i * 5.9) * 127);
    const y2 = Math.floor(hash(521 + i * 13.3) * 127);
    const w2 = 2 + Math.floor(hash(613 + i * 4.1) * 4);
    d2 += `M${x2},${y2}h${w2}v3h${-w2}Z`;
  }
  for (let i = 0; i < 24; i++) {
    const x3 = Math.floor(hash(701 + i * 8.3) * 127);
    const y3 = Math.floor(hash(809 + i * 6.7) * 127);
    d3 += `M${x3},${y3}h4v2h-4Z`;
  }
  const defs = `<defs>`
    + `<pattern id="${p1}" width="97" height="97" patternUnits="userSpaceOnUse" patternTransform="translate(${ox1} ${oy1})">`
    + `<path d="${d1}" fill="#dcecff" opacity="0.880"/>`
    + `</pattern>`
    + `<pattern id="${p2}" width="131" height="131" patternUnits="userSpaceOnUse" patternTransform="translate(${ox2} ${oy2})">`
    + `<path d="${d2}" fill="#8eb8f0" opacity="0.720"/>`
    + `<path d="${d3}" fill="#1a2440" opacity="0.550"/>`
    + `</pattern>`
    + `<pattern id="${pSc}" width="8" height="6" patternUnits="userSpaceOnUse">`
    + `<rect width="8" height="2" fill="#0d1428" opacity="0.280"/>`
    + `</pattern>`
    + `</defs>`;
  const body = `<g opacity="${r3(a)}">`
    + `<rect x="80" y="540" width="720" height="920" fill="#7aa6e0" opacity="0.220"/>`
    + `<rect x="80" y="540" width="720" height="920" fill="url(#${p2})"/>`
    + `<rect x="80" y="540" width="720" height="920" fill="url(#${p1})"/>`
    + `<rect x="80" y="540" width="720" height="920" fill="url(#${pSc})"/>`
    + `</g>`;
  return defs + GR.clip(clipD, body);
}

// Stretch ONLY Jack's single solid stand neck (snk) from its collar base so the head slips with zero fading or double neck
function stretchStandNeck(frontSvg, dxPx, k, stretchFrac) {
  if (Math.abs(dxPx) < 0.05 && stretchFrac < 0.005) return frontSvg;
  const snkIdx = frontSvg.indexOf("snk\">");
  if (snkIdx < 0) return frontSvg;
  const clipStart = frontSvg.lastIndexOf("<clipPath", snkIdx);
  const pathStart = frontSvg.lastIndexOf("<path ", clipStart);
  const clipEnd = frontSvg.indexOf("</clipPath>", snkIdx);
  const gEnd = frontSvg.indexOf("</g>", clipEnd);
  if (pathStart < 0 || clipEnd < 0 || gEnd < 0) return frontSvg;
  const dxLocal = (dxPx * 1000) / k;
  const skewDeg = -Math.atan2(dxLocal, 250) * (180 / Math.PI);
  const sy = 1 + 0.14 * clamp(stretchFrac, 0, 1.2);
  const neckChunk = frontSvg.slice(pathStart, gEnd + 4);
  const wrapped = `<g transform="translate(0 -1960) skewX(${r1(skewDeg)}) scale(1 ${sy.toFixed(3)}) translate(0 1960)">${neckChunk}</g>`;
  return frontSvg.slice(0, pathStart) + wrapped + frontSvg.slice(gEnd + 4);
}

// Pivot ONLY Jack's built-in kneel right forearm + fist + scissors + cuff around his right elbow
function rotateKneelRightArm(jb, rotDeg, jx, jy, jk) {
  if (Math.abs(rotDeg) < 0.05) return jb;
  const px = ((jb.at.elbowR[0] - jx) * 1000) / jk;
  const py = ((jb.at.elbowR[1] - jy) * 1000) / jk;
  const tf = `rotate(${r1(rotDeg)} ${r1(px)} ${r1(py)})`;

  let hands = jb.hands;
  const openEnd = hands.indexOf(">") + 1;
  const gr2Idx = hands.indexOf("gr2R\">");
  if (openEnd > 0 && gr2Idx > openEnd) {
    const clipEnd = hands.indexOf("</clipPath>", gr2Idx);
    const gEnd = hands.indexOf("</g>", clipEnd);
    if (clipEnd > 0 && gEnd > 0) {
      hands = hands.slice(0, openEnd)
        + `<g transform="${tf}">${hands.slice(openEnd, gEnd + 4)}</g>`
        + hands.slice(gEnd + 4);
    }
  }

  let front = jb.front;
  const boreRe = /(<path d="[^"]+" fill="#[^"]+" stroke="#[^"]+" stroke-width="10"\/>)(?=<path d="[^"]+" fill="#[^"]+" stroke="#[^"]+" stroke-width="8"\/><\/g>$)/;
  if (boreRe.test(front)) {
    front = front.replace(boreRe, `<g transform="${tf}">$1</g>`);
  }
  // Smooth cloth elbow cap bridge in local units so the upper sleeve bends cleanly into the rotated cuff
  const bendFrac = clamp(Math.abs(rotDeg) / 62);
  if (bendFrac > 0.05) {
    const cap = `<ellipse cx="${r1(px - 10)}" cy="${r1(py + 12)}" rx="${r1(175)}" ry="${r1(155)}" fill="#a99ea3" stroke="#0b0918" stroke-width="13" opacity="${r3(bendFrac)}"/>`;
    const closeIdx = front.lastIndexOf("</g>");
    if (closeIdx > 0) front = front.slice(0, closeIdx) + cap + front.slice(closeIdx);
  }
  return { ...jb, front, hands };
}

// 22 A: His green tie on his shirt, torn from the left edge (after design/stage/s22a.mjs + k7-body.jpg lighting)
const h2 = (a, b = 0) => hash(a * 7.3 + b * 131.7);

function taperRibbon(pts, wStart, wEnd, p) {
  const n = pts.length;
  if (n < 2) return "";
  const left = [], right = [];
  for (let i = 0; i < n; i++) {
    const u = i / (n - 1);
    const prev = pts[Math.max(0, i - 1)];
    const next = pts[Math.min(n - 1, i + 1)];
    let tx = next[0] - prev[0], ty = next[1] - prev[1];
    const L = Math.hypot(tx, ty) || 1;
    tx /= L; ty /= L;
    const nx = -ty, ny = tx;
    const hw = lerp(wStart, wEnd, u) * 0.5;
    left.push([pts[i][0] + nx * hw, pts[i][1] + ny * hw]);
    right.push([pts[i][0] - nx * hw, pts[i][1] - ny * hw]);
  }
  let d = `M${p(...left[0])}`;
  for (let i = 1; i < n; i++) d += `L${p(...left[i])}`;
  for (let i = n - 1; i >= 0; i--) d += `L${p(...right[i])}`;
  return d + "Z";
}

function tautRibbon(x0, y0, cx, cy, x1, y1, wEnd, wMid, p) {
  const pts = [];
  const N = 8;
  for (let i = 0; i <= N; i++) {
    const u = i / N, m = 1 - u;
    pts.push([
      m * m * x0 + 2 * m * u * cx + u * u * x1,
      m * m * y0 + 2 * m * u * cy + u * u * y1,
    ]);
  }
  const left = [], right = [];
  for (let i = 0; i <= N; i++) {
    const u = i / N;
    const prev = pts[Math.max(0, i - 1)];
    const next = pts[Math.min(N, i + 1)];
    let tx = next[0] - prev[0], ty = next[1] - prev[1];
    const L = Math.hypot(tx, ty) || 1;
    tx /= L; ty /= L;
    const nx = -ty, ny = tx;
    const pinch = Math.sin(u * Math.PI);
    const hw = lerp(wEnd, wMid, pinch) * 0.5;
    left.push([pts[i][0] + nx * hw, pts[i][1] + ny * hw]);
    right.push([pts[i][0] - nx * hw, pts[i][1] - ny * hw]);
  }
  let d = `M${p(...left[0])}`;
  for (let i = 1; i <= N; i++) d += `L${p(...left[i])}`;
  for (let i = N; i >= 0; i--) d += `L${p(...right[i])}`;
  return d + "Z";
}

function drawThreadsMacro(s, t, tears, tvA) {
  const [t0, t1, t2, t3] = tears;
  const p = (x, y) => `${r1(x)},${r1(y)}`;

  // u runs in four jerks with tear22 (0 -> 0.30 -> 0.55 -> 0.80 -> 1.00), each opening in 3 pictures (3/30 s), then holds & trembles
  const jerk = (tm) => sm(tm, tm + 3 / 30, s);
  const uBase = 0.30 * jerk(t0) + 0.25 * jerk(t1) + 0.25 * jerk(t2) + 0.20 * jerk(t3);
  let holdTremble = 0.0022 * Math.sin(t * 44);
  let bladeKick = 0;
  for (let k = 0; k < 4; k++) {
    const tm = tears[k];
    if (s >= tm) {
      const dt = s - tm;
      bladeKick += 3.0 * Math.exp(-dt * 11) * Math.sin(dt * 92 + k * 1.7);
      if (dt >= 0.08) {
        const dh = dt - 0.08;
        holdTremble += 0.0065 * Math.exp(-dh * 4.2) * Math.sin(dh * 58 + k * 2.3);
      }
    }
  }
  const u = clamp(uBase + holdTremble, 0, 1);

  // Staging constants & tear profile from design/stage/s22a.mjs
  const X0 = 230, X1 = 900, cy = 1010;
  const tip = X0 + (X1 - X0) * (0.10 + 0.72 * u);
  const op = 60 + 230 * u;
  const topY = (x) => cy - op * Math.pow(clamp((tip - x) / Math.max(1, tip - X0)), 0.8);
  const botY = (x) => cy + op * 0.92 * Math.pow(clamp((tip - x) / Math.max(1, tip - X0)), 0.8);

  // Build tie silhouette with subtle natural silk tooth along the torn V-lip so every thread anchors cleanly
  let topLipStr = "";
  for (let i = 1; i <= 10; i++) {
    const f = i / 10;
    const x = lerp(X0, tip, f);
    const tooth = i < 10 ? (i % 2 ? 3.2 : -2.6) * (1 - f) : 0;
    topLipStr += ` L${p(x, topY(x) + tooth)}`;
  }
  let botLipStr = "";
  for (let i = 9; i >= 0; i--) {
    const f = i / 10;
    const x = lerp(X0, tip, f);
    const tooth = i > 0 ? (i % 2 ? -2.8 : 3.0) * (1 - f) : 0;
    botLipStr += ` L${p(x, botY(x) + tooth)}`;
  }
  const tieD = `M${X0 + 70},-80 C${X0 + 40},500 ${X0 + 6},800 ${X0},${r1(cy - op)}`
    + topLipStr + botLipStr
    + ` C${X0 - 10},1350 ${X0 - 40},1700 ${X0 - 60},2020 L${X1 + 60},2020 C${X1 + 30},1500 ${X1 - 10},700 ${X1 - 60},-80 Z`;

  // Unique IDs for defs
  const idTieClip = GR.uid("t22c");
  const idBlClip = GR.uid("b22c");
  const idShGrad = GR.uid("s22g");
  const idShGrain = GR.uid("s22p");
  const idTieGrad = GR.uid("t22g");
  const idTieTwill = GR.uid("t22w");
  const idHiBand = GR.uid("t22h");
  const idHiBlur = GR.uid("t22b");
  const idShdBlur = GR.uid("t22s");
  const idBlGrad = GR.uid("b22g");
  const idWarmGlow = GR.uid("w22l");
  const idTvGlow = GR.uid("c22l");

  const defs = `<defs>`
    // Warm-to-cold shirt base gradient (k7-body.jpg: warm cream-ochre left -> cool blue-lavender cream right)
    + `<linearGradient id="${idShGrad}" x1="0" y1="0" x2="1080" y2="1920" gradientUnits="userSpaceOnUse">`
    + `<stop offset="0.00" stop-color="#decbb2"/>`
    + `<stop offset="0.38" stop-color="#cdbba4"/>`
    + `<stop offset="0.72" stop-color="#b8bdd0"/>`
    + `<stop offset="1.00" stop-color="#9fb0cf"/>`
    + `</linearGradient>`
    // Fine cotton shirt cloth grain (warp & weft cross-weave + subtle slub threads)
    + `<pattern id="${idShGrain}" width="20" height="20" patternUnits="userSpaceOnUse">`
    + `<path d="M0,4H20M0,10H20M0,16H20" stroke="#78685c" stroke-width="0.9" opacity="0.160"/>`
    + `<path d="M4,0V20M11,0V20M17,0V20" stroke="#5d5868" stroke-width="0.8" opacity="0.140"/>`
    + `<path d="M2,7H9M12,13H19" stroke="#f5eee4" stroke-width="0.8" opacity="0.180"/>`
    + `</pattern>`
    // Tie base silk gradient: warm deep forest left -> rich emerald mid -> cool TV-lit teal right
    + `<linearGradient id="${idTieGrad}" x1="180" y1="200" x2="960" y2="1700" gradientUnits="userSpaceOnUse">`
    + `<stop offset="0.00" stop-color="#0d3c28"/>`
    + `<stop offset="0.28" stop-color="#155338"/>`
    + `<stop offset="0.68" stop-color="#1d6548"/>`
    + `<stop offset="1.00" stop-color="#124738"/>`
    + `</linearGradient>`
    // Diagonal silk twill weave pattern (matches s22a.mjs diagonal pitch, lightweight)
    + `<pattern id="${idTieTwill}" width="24" height="24" patternUnits="userSpaceOnUse" patternTransform="rotate(-24)">`
    + `<path d="M0,5H24M0,17H24" stroke="#0c3625" stroke-width="4.2" opacity="0.780"/>`
    + `<path d="M0,11H24" stroke="#2c8460" stroke-width="2.4" opacity="0.460"/>`
    + `<path d="M3,11H12M15,23H22" stroke="#4fb088" stroke-width="1.4" opacity="0.320"/>`
    + `<path d="M6,0V24M18,0V24" stroke="#09291c" stroke-width="1.2" opacity="0.240"/>`
    + `</pattern>`
    // Broad soft uneven light band gradient on silk
    + `<linearGradient id="${idHiBand}" x1="600" y1="0" x2="880" y2="0" gradientUnits="userSpaceOnUse">`
    + `<stop offset="0.00" stop-color="#58b58f" stop-opacity="0.000"/>`
    + `<stop offset="0.36" stop-color="#6ac7a3" stop-opacity="0.440"/>`
    + `<stop offset="0.62" stop-color="#8cdbc0" stop-opacity="0.480"/>`
    + `<stop offset="1.00" stop-color="#58b58f" stop-opacity="0.000"/>`
    + `</linearGradient>`
    + `<filter id="${idHiBlur}" x="-20%" y="-8%" width="140%" height="116%"><feGaussianBlur stdDeviation="14"/></filter>`
    + `<filter id="${idShdBlur}" x="-18%" y="-8%" width="136%" height="116%"><feGaussianBlur stdDeviation="8"/></filter>`
    // Advancing scissor blade metallic gradient
    + `<linearGradient id="${idBlGrad}" x1="-80" y1="${r1(cy - 90)}" x2="-80" y2="${r1(cy + 75)}" gradientUnits="userSpaceOnUse">`
    + `<stop offset="0.00" stop-color="#3c3c4b"/>`
    + `<stop offset="0.45" stop-color="#6d7186"/>`
    + `<stop offset="0.76" stop-color="#c3d3ec"/>`
    + `<stop offset="1.00" stop-color="#ebf3ff"/>`
    + `</linearGradient>`
    // Warm-to-cold environmental light overlays (warm lamp upper-left, cold CRT TV lower-right)
    + `<radialGradient id="${idWarmGlow}" cx="8%" cy="14%" r="68%">`
    + `<stop offset="0.00" stop-color="#ffd59e" stop-opacity="0.180"/>`
    + `<stop offset="0.55" stop-color="#e3a96f" stop-opacity="0.060"/>`
    + `<stop offset="1.00" stop-color="#b87e4c" stop-opacity="0.000"/>`
    + `</radialGradient>`
    + `<radialGradient id="${idTvGlow}" cx="95%" cy="82%" r="76%">`
    + `<stop offset="0.00" stop-color="#8fc1ff" stop-opacity="${r3(0.32 * tvA)}"/>`
    + `<stop offset="0.46" stop-color="#5888d4" stop-opacity="${r3(0.14 * tvA)}"/>`
    + `<stop offset="1.00" stop-color="#1b2a4d" stop-opacity="0.000"/>`
    + `</radialGradient>`
    + `<clipPath id="${idTieClip}"><path d="${tieD}"/></clipPath>`
    + `</defs>`;

  // ---- LAYER 1: SHIRT WITH REAL FOLD SHAPES & CLOTH GRAIN (k7-body.jpg style) ----
  let shirtSvg = `<rect x="-120" y="-120" width="1320" height="2160" fill="url(#${idShGrad})"/>`;
  // Organic tapered cloth fold troughs (warm brown-taupe on left, cool blue-slate on right, plus subtle chest folds peeking inside tear gap)
  const shirtFolds = [
    // Left warm folds curving softly around torso
    { d: "M24,-80 C68,360 112,720 84,1160 C62,1500 32,1780 6,2040 L92,2040 C118,1730 144,1420 142,1080 C140,680 112,320 82,-80 Z", fill: "#9e836b", op: "0.480" },
    { d: "M142,-80 C158,340 132,760 162,1180 C178,1440 156,1740 128,2040 L198,2040 C216,1720 222,1410 198,1130 C172,760 196,360 184,-80 Z", fill: "#8c715c", op: "0.420" },
    { d: "M-40,420 C34,640 76,920 56,1260 C42,1480 2,1740 -36,1960 L18,1960 C56,1720 90,1450 96,1210 C102,890 66,620 4,400 Z", fill: "#7d6250", op: "0.340" },
    // Soft bright warm fold crests on left
    { d: "M96,-80 C124,350 146,740 138,1120 C130,1480 104,1760 80,2040 L122,2040 C148,1740 166,1440 160,1110 C154,730 146,340 126,-80 Z", fill: "#efe1cf", op: "0.360" },
    // Center shirt folds visible right inside the torn notch gap
    { d: "M390,620 C412,820 388,1040 426,1360 L474,1360 C444,1040 462,820 438,620 Z", fill: "#9a8980", op: "0.360" },
    { d: "M588,740 C566,940 592,1120 572,1340 L626,1340 C642,1120 618,940 634,740 Z", fill: "#878ea8", op: "0.340" },
    // Right cool TV-lit folds
    { d: "M908,-80 C892,380 942,840 932,1280 C924,1580 956,1810 976,2040 L1038,2040 C1018,1790 988,1540 996,1240 C1006,810 964,370 966,-80 Z", fill: "#7884a3", op: "0.460" },
    { d: "M1012,-80 C992,410 1038,890 1024,1380 C1016,1640 1046,1860 1068,2040 L1140,2040 C1120,1830 1094,1600 1098,1340 C1106,870 1064,400 1076,-80 Z", fill: "#5f6c8e", op: "0.420" },
    // Cool TV rim crests on right folds
    { d: "M872,-80 C868,380 906,830 904,1270 C902,1580 928,1810 946,2040 L976,2040 C958,1810 934,1580 940,1260 C948,830 912,380 908,-80 Z", fill: "#dce8fc", op: "0.380" },
    { d: "M984,-80 C970,400 1010,880 1002,1350 C996,1620 1022,1850 1042,2040 L1068,2040 C1048,1840 1026,1610 1030,1340 C1038,870 1002,390 1012,-80 Z", fill: "#cde0fc", op: "0.320" },
  ];
  for (const f of shirtFolds) {
    shirtSvg += `<path d="${f.d}" fill="${f.fill}" opacity="${f.op}"/>`;
  }
  // Subtle shirt placket / stitch line behind the tie gap + comic-ink shirt crease strokes (k7-body.jpg inkwork)
  shirtSvg += `<rect x="-120" y="-120" width="1320" height="2160" fill="url(#${idShGrain})"/>`
    + `<path d="M510,640 Q518,1010 504,1380" fill="none" stroke="#6d646b" stroke-width="2.6" opacity="0.280"/>`
    + `<path d="M524,640 Q532,1010 518,1380" fill="none" stroke="#857c85" stroke-width="1.6" stroke-dasharray="9 7" opacity="0.340"/>`
    + `<path d="M74,110 C106,520 116,890 88,1340 C74,1560 56,1740 42,1910" fill="none" stroke="#261c1c" stroke-width="3.4" stroke-linecap="round" opacity="0.460"/>`
    + `<path d="M164,190 C152,580 184,960 176,1380" fill="none" stroke="#261c1c" stroke-width="2.6" stroke-linecap="round" opacity="0.380"/>`
    + `<path d="M40,860 C68,1040 54,1260 22,1520" fill="none" stroke="#261c1c" stroke-width="2.4" stroke-linecap="round" opacity="0.340"/>`
    + `<path d="M942,160 C954,560 982,920 964,1380 C954,1620 976,1790 996,1930" fill="none" stroke="#181c2c" stroke-width="3.4" stroke-linecap="round" opacity="0.480"/>`
    + `<path d="M1032,340 C1054,740 1046,1180 1058,1660" fill="none" stroke="#181c2c" stroke-width="2.6" stroke-linecap="round" opacity="0.380"/>`;

  // ---- LAYER 2: TIE CAST SHADOW ON SHIRT ----
  const tieShadow = `<path d="${tieD}" transform="translate(20 16)" fill="#2e242a" opacity="0.440" filter="url(#${idShdBlur})"/>`
    + `<path d="${tieD}" transform="translate(12 10)" fill="#241c24" opacity="0.280"/>`;

  // ---- LAYER 3: TIE SILK, TWILL, UNEVEN SOFT LIGHT BAND & SCULPTED PULL FOLDS ----
  // Sparse brighter diagonal twill ribs matching s22a.mjs cadence
  let wAccent = "";
  for (let i = -4; i < 24; i++) {
    const y = i * 114;
    wAccent += `M80,${y + 266}L1020,${y - 154}`;
  }

  // ONE broad soft light band with an uneven organic edge (NOT a straight stripe!)
  const pullIn = 26 * u;
  const unevenBandD = `M${X1 - 220},-80`
    + ` C${X1 - 178},260 ${X1 - 214},560 ${X1 - 186 - pullIn * 0.4},820`
    + ` C${X1 - 156 - pullIn},970 ${X1 - 196 - pullIn * 0.6},1140 ${X1 - 164},1420`
    + ` C${X1 - 138},1660 ${X1 - 166},1840 ${X1 - 122},2040`
    + ` L${X1 - 30},2040`
    + ` C${X1 - 54},1780 ${X1 - 24},1520 ${X1 - 56},1220`
    + ` C${X1 - 78},980 ${X1 - 42},720 ${X1 - 76},400`
    + ` C${X1 - 98},200 ${X1 - 102},40 ${X1 - 118},-80 Z`;
  const unevenCoreD = `M${X1 - 168},-80`
    + ` C${X1 - 138},300 ${X1 - 164},620 ${X1 - 136 - pullIn * 0.5},920`
    + ` C${X1 - 116 - pullIn * 0.6},1110 ${X1 - 144},1460 ${X1 - 92},2040`
    + ` L${X1 - 56},2040`
    + ` C${X1 - 86},1480 ${X1 - 72},1120 ${X1 - 92},860`
    + ` C${X1 - 112},580 ${X1 - 96},280 ${X1 - 122},-80 Z`;

  // Soft folds that pull towards the tip (shadowed valleys + lit silk ridges + gentle core creases)
  const foldStrength = 0.55 + 0.45 * u;
  let pullSoftSvg = "";
  let pullCreaseSvg = "";
  const foldAngles = [-0.66, -0.42, -0.20, 0.00, 0.22, 0.44, 0.66];
  for (let i = 0; i < foldAngles.length; i++) {
    const a = foldAngles[i];
    const centerW = 1 - Math.abs(i - 3) * 0.16;
    const len = lerp(250, 410, centerW) * (0.82 + 0.18 * u);
    const spread = (24 + 20 * centerW) * foldStrength;
    const xA = tip + 8, yA = cy + (i - 3) * 5.0;
    const xM = tip + len * 0.48, yM = cy + a * len * 0.44;
    const xE = tip + len, yE = cy + a * len * 1.15;
    // Soft shadowed fold valley wedge
    const valD = `M${p(xA, yA - 2)} Q${p(xM, yM - spread * 0.48)} ${p(xE, yE - spread)} L${p(xE + 20, yE + spread * 0.62)} Q${p(xM, yM + spread * 0.44)} ${p(xA, yA + 3)} Z`;
    pullSoftSvg += `<path d="${valD}" fill="#072217" opacity="${r3(0.46 * centerW * foldStrength)}"/>`;
    // Soft lit silk ridge beside the valley
    const ridOff = a < 0 ? -spread * 0.85 : spread * 0.85;
    const ridD = `M${p(xA + 12, yA + ridOff * 0.18)} Q${p(xM, yM + ridOff * 0.65)} ${p(xE - 10, yE + ridOff * 1.08)} L${p(xE - 24, yE + ridOff * 1.50)} Q${p(xM, yM + ridOff * 0.98)} ${p(xA + 14, yA + ridOff * 0.30)} Z`;
    pullSoftSvg += `<path d="${ridD}" fill="#58bd94" opacity="${r3(0.32 * centerW * foldStrength)}"/>`;
    // Gentle core crease only along inner silk tension zone
    const crD = `M${p(xA + 4, yA)} Q${p(xM, yM)} ${p(lerp(xM, xE, 0.72), lerp(yM, yE, 0.72))}`;
    pullCreaseSvg += `<path d="${crD}" fill="none" stroke="#082419" stroke-width="${r1((4.6 - Math.abs(i - 3) * 0.6) * foldStrength)}" stroke-linecap="round" opacity="${r3(0.42 * foldStrength)}"/>`;
  }
  // Secondary soft folds pulling up & down along the torn notch lips
  pullSoftSvg += `<path d="M${p(lerp(X0, tip, 0.45), topY(lerp(X0, tip, 0.45)) - 6)} Q${p(tip + 40, cy - op * 0.85)} ${p(X1 - 60, cy - op * 1.75)}" fill="none" stroke="#08281c" stroke-width="10" stroke-linecap="round" opacity="0.400"/>`
    + `<path d="M${p(lerp(X0, tip, 0.45), botY(lerp(X0, tip, 0.45)) + 6)} Q${p(tip + 36, cy + op * 0.82)} ${p(X1 - 45, cy + op * 1.65)}" fill="none" stroke="#08281c" stroke-width="10" stroke-linecap="round" opacity="0.420"/>`
    + `<ellipse cx="${r1(tip + 10)}" cy="${cy}" rx="20" ry="12" fill="#061d14" opacity="0.460"/>`;

  // Fine frayed silk micro-fibres along the top and bottom torn edges
  let frayD = "";
  for (let i = 0; i < 20; i++) {
    const f = (i + 0.4) / 20;
    const fx = lerp(X0 + 8, tip - 8, f);
    const fl = (10 + 16 * h2(i, 5)) * (0.4 + 0.6 * (1 - f));
    const sl = (h2(i, 9) - 0.5) * 10;
    frayD += `M${p(fx, topY(fx))}L${p(fx + sl, topY(fx) + fl)}M${p(fx, botY(fx))}L${p(fx + sl, botY(fx) - fl)}`;
  }

  const tieSvg = `<path d="${tieD}" fill="url(#${idTieGrad})"/>`
    + `<g clip-path="url(#${idTieClip})">`
    + `<rect x="120" y="-100" width="900" height="2160" fill="url(#${idTieTwill})"/>`
    + `<path d="${wAccent}" stroke="#33946c" stroke-width="4.2" fill="none" opacity="0.480"/>`
    // Soft deep shadow along left edge of tie
    + `<path d="M${X0 - 90},-80 L${X0 + 170},-80 C${X0 + 106},680 ${X0 + 98},1380 ${X0 + 48},2040 L${X0 - 110},2040 Z" fill="#062217" opacity="0.540" filter="url(#${idShdBlur})"/>`
    // Broad soft uneven light band + shimmering inner silk core
    + `<path d="${unevenBandD}" fill="url(#${idHiBand})" filter="url(#${idHiBlur})"/>`
    + `<path d="${unevenCoreD}" fill="#9ce5cb" opacity="${r3(0.24 + 0.08 * tvA)}" filter="url(#${idShdBlur})"/>`
    // Soft folds pulling towards the tear tip
    + `<g filter="url(#${idShdBlur})">${pullSoftSvg}</g>`
    + pullCreaseSvg
    // Subtle dark edge roll along right border of tie
    + `<path d="M${X1 - 24},-80 C${X1 + 8},700 ${X1 + 42},1500 ${X1 + 68},2040 L${X1 + 120},2040 L${X1 + 120},-80 Z" fill="#061e16" opacity="0.460" filter="url(#${idShdBlur})"/>`
    + `</g>`
    + `<path d="${frayD}" fill="none" stroke="#5cc498" stroke-width="2.2" stroke-linecap="round" opacity="0.680"/>`
    + `<path d="${tieD}" fill="none" stroke="#100d14" stroke-width="9" stroke-linejoin="round"/>`;

  // ---- LAYER 4: ADVANCING STEEL SCISSOR BLADE (from left, trembling) ----
  const q = 2.5 * Math.sin(t * 46) + bladeKick;
  const bx = tip - 26;
  const blD = `M-120,${cy - 92} L${r1(bx - 120)},${cy - 40} Q${r1(bx - 20)},${cy - 22} ${r1(bx)},${cy + 4} L${r1(bx - 210)},${cy + 34} L-120,${cy + 78} Z`;
  const bevD = `M-120,${cy + 22} L${r1(bx - 8)},${cy + 4} L${r1(bx - 210)},${cy + 34} L-120,${cy + 78} Z`;
  let blScr = "";
  for (let i = 0; i < 12; i++) {
    const sx = lerp(-90, bx - 65, h2(i, 21));
    const sy = lerp(cy - 54, cy + 28, h2(i, 27));
    blScr += `M${p(sx, sy)}L${p(sx + 78, sy - 6)}`;
  }
  const bladeSvg = `<g transform="translate(0 ${r1(q)})">`
    + `<defs><clipPath id="${idBlClip}"><path d="${blD}"/></clipPath></defs>`
    // Soft drop shadow cast by blade onto shirt
    + `<path d="${blD}" transform="translate(8 14)" fill="#201820" opacity="0.340" filter="url(#${idShdBlur})"/>`
    + `<path d="${blD}" fill="url(#${idBlGrad})"/>`
    + `<g clip-path="url(#${idBlClip})">`
    + `<path d="${bevD}" fill="#d2e0f5" opacity="0.860"/>`
    + `<path d="${blScr}" fill="none" stroke="#303448" stroke-width="1.8" opacity="0.380"/>`
    + `<path d="M-120,${cy - 68} L${r1(bx - 145)},${cy - 26}" stroke="#a6b5cf" stroke-width="6" opacity="0.680"/>`
    + `<path d="M-120,${cy + 74} L${r1(bx - 210)},${cy + 32} L${r1(bx - 4)},${cy + 4}" fill="none" stroke="#f5faff" stroke-width="3.6" opacity="0.920" stroke-linecap="round"/>`
    + `</g>`
    + `<path d="${blD}" fill="none" stroke="#100d14" stroke-width="8" stroke-linejoin="round"/>`
    + `</g>`;

  // ---- LAYER 5: TAPERED THREADS ACROSS THE GAP & SNAPPED CURLS + FLYING FIBRES ----
  // Fixed cloth x-positions along the tear path so threads stay rooted in the silk, stretch tight near the tip, then snap & curl out
  const N_THREADS = 16;
  const xMin = X0 + 14;
  const xMax = X0 + (X1 - X0) * 0.80;
  const snapDist = lerp(92, 26, u * u);
  let threadsSvg = "";
  for (let i = 0; i < N_THREADS; i++) {
    const f = (i + 0.35) / N_THREADS;
    const x = lerp(xMin, xMax, Math.pow(f, 1.06));
    if (x > tip - 8) continue;
    const y0 = topY(x), y1 = botY(x);
    const col = i % 3 ? "#48c090" : "#92e5c1";
    const wBase = i % 2 ? 8.6 : 11.0;
    // Thread stays taut ahead of the blade, then snaps cleanly once tip moves snapDist past its cloth anchor
    const sn = clamp((tip - x - snapDist) / 42);

    if (sn <= 0.001) {
      const strain = clamp((tip - x) / Math.max(1, snapDist));
      const vib = (7 + 6 * strain) * Math.sin(t * 36 + i * 2.1);
      const td = tautRibbon(x - 4, y0 - 5, x + vib, cy, x + 5, y1 + 5, wBase, wBase * 0.56, p);
      threadsSvg += `<path d="${td}" fill="${col}" stroke="#082418" stroke-width="3.2" stroke-linejoin="round"/>`
        + `<path d="M${p(x - 2, y0 + 2)} Q${p(x + vib * 0.85, cy)} ${p(x + 3, y1 - 2)}" fill="none" stroke="#dcfaec" stroke-width="1.8" opacity="0.780" stroke-linecap="round"/>`;
    } else {
      for (const [yy, d] of [[y0, 1], [y1, -1]]) {
        const L = (46 + 48 * h2(i, d + 4)) * (0.55 + 0.45 * sn);
        const dir = h2(i, d + 11) < 0.5 ? -1 : 1;
        const wob = Math.sin(t * 24 + i * 3.1 + d) * 3.8 * (1 - 0.5 * sn);
        // Open curl sweeping clearly out into the V-gap, tapering smoothly from thick cloth anchor down to fine 1.0 px tip
        const p0 = [x, yy - d * 4];
        const c1 = [x + dir * (8 + L * 0.14), yy + d * L * 0.58];
        const c2 = [x + dir * (L * 0.30 + wob), yy + d * L * 1.04];
        const p1 = [x + dir * (L * 0.62 + wob), yy + d * L * 0.90];
        const c3 = [p1[0] + dir * L * 0.38, p1[1] - d * L * 0.16];
        const c4 = [p1[0] + dir * L * 0.24, p1[1] - d * L * 0.58];
        const p2 = [p1[0] - dir * L * 0.06, p1[1] - d * L * 0.44];
        const evalC = (a, b, c, e, u0) => {
          const m = 1 - u0;
          return [
            m * m * m * a[0] + 3 * m * m * u0 * b[0] + 3 * m * u0 * u0 * c[0] + u0 * u0 * u0 * e[0],
            m * m * m * a[1] + 3 * m * m * u0 * b[1] + 3 * m * u0 * u0 * c[1] + u0 * u0 * u0 * e[1],
          ];
        };
        const pts = [];
        for (let k = 0; k <= 6; k++) pts.push(evalC(p0, c1, c2, p1, k / 6));
        for (let k = 1; k <= 6; k++) pts.push(evalC(p1, c3, c4, p2, k / 6));
        const rd = taperRibbon(pts, wBase * 0.94, 1.0, p);
        threadsSvg += `<path d="${rd}" fill="${col}" stroke="#082418" stroke-width="2.8" stroke-linejoin="round"/>`
          + `<path d="M${p(...pts[1])}L${p(...pts[4])}L${p(...pts[7])}" fill="none" stroke="#dcfaec" stroke-width="1.6" stroke-linecap="round" opacity="0.760"/>`;
      }
    }
  }

  // Small tapered silk fibres flying off at each of the 4 tear22 snaps
  const jerkU = [0.00, 0.30, 0.55, 0.80, 1.00];
  let fibresSvg = "";
  for (let k = 0; k < 4; k++) {
    const dt = s - (tears[k] + 0.02);
    if (dt <= 0 || dt > 0.86) continue;
    const xA = X0 + (X1 - X0) * (0.10 + 0.72 * jerkU[k]);
    const xB = X0 + (X1 - X0) * (0.10 + 0.72 * jerkU[k + 1]);
    const fade = 1 - sm(0.52, 0.86, dt);
    const drag = (1 - Math.exp(-dt * 4.2)) / 4.2;
    for (let j = 0; j < 10; j++) {
      const seed = k * 23 + j;
      const sx0 = lerp(xA, xB, h2(seed, 1));
      const sy0 = cy + (h2(seed, 2) - 0.5) * 110;
      const ang = (h2(seed, 3) - 0.5) * Math.PI * 1.55 + (j % 2 ? -0.52 : 0.52);
      const spd = 290 + 500 * h2(seed, 4);
      const fx = sx0 + Math.cos(ang) * spd * drag;
      const fy = sy0 + Math.sin(ang) * spd * drag + 170 * dt * dt;
      const fLen = 22 + 26 * h2(seed, 5);
      const fW = 3.6 + 1.8 * h2(seed, 10);
      const fRot = (h2(seed, 6) * 360) + (h2(seed, 7) - 0.5) * 360 * dt;
      const fCurv = (h2(seed, 8) - 0.5) * 18;
      const fCol = j % 3 === 0 ? "#a2eccf" : j % 3 === 1 ? "#58cc9d" : "#389c74";
      const opF = r3(clamp(fade * (0.82 + 0.18 * h2(seed, 9))));
      fibresSvg += `<g transform="translate(${r1(fx)} ${r1(fy)}) rotate(${r1(fRot)})" opacity="${opF}">`
        + `<path d="M${r1(-fLen * 0.5)},0 Q0,${r1(fCurv - fW * 0.5)} ${r1(fLen * 0.5)},0 Q0,${r1(fCurv + fW * 0.5)} ${r1(-fLen * 0.5)},0 Z" fill="${fCol}" stroke="#082418" stroke-width="1.8" stroke-linejoin="round"/>`
        + `</g>`;
    }
  }

  // ---- LAYER 6: WARM-TO-COLD LIGHT AS IN 22 B ----
  const lightWash = `<rect x="-120" y="-120" width="1320" height="2160" fill="url(#${idWarmGlow})"/>`
    + `<rect x="-120" y="-120" width="1320" height="2160" fill="url(#${idTvGlow})" style="mix-blend-mode:screen"/>`;

  return defs + shirtSvg + tieShadow + tieSvg + bladeSvg + threadsSvg + fibresSvg + lightWash;
}

// ---------------------------------------------------------------- SHOT 20: FINGER UNDER THE KNOT
function drawShot20(t, x, s, at) {
  const cr = at("creak20");
  const dur = x.f1 - x.f0;
  const tvA = tvFlicker(t);
  const R = RM.room("fromChairUp", { t });

  // Nearly still until creak20; then three small jerks (4, 6, 9 px -> cumulative 4, 10, 19 px)
  const j1 = sm(cr, cr + 0.13, s);
  const j2 = sm(cr + 0.36, cr + 0.49, s);
  const j3 = sm(cr + 0.72, cr + 0.86, s);
  const creep = sm(cr + 0.90, dur, s);
  const recoil = 0.7 * pendulum(s - cr, 2.2, 7.5) + 1.0 * pendulum(s - (cr + 0.36), 2.2, 7.5) + 1.3 * pendulum(s - (cr + 0.72), 2.0, 6.5);
  const slipPx = 4 * j1 + 6 * j2 + 9 * j3 + 2.0 * creep + recoil;
  const slipRoll = 1.4 * j1 + 2.0 * j2 + 2.6 * j3 + 0.6 * creep;

  // Each jerk pulls his eyes down to the tie; between jerks they glance slightly back up in alarm
  const eyePulse = (t0, tHold) => sm(t0, t0 + 0.08, s) * (1 - 0.82 * sm(t0 + tHold, t0 + tHold + 0.14, s));
  const lookDown = clamp(
    0.34 + 0.62 * Math.max(eyePulse(cr, 0.17), eyePulse(cr + 0.36, 0.17), sm(cr + 0.72, cr + 0.82, s)),
    0.34, 0.96,
  );

  // Fist opens and closes ONCE (changes pose on the way, not on arrival!)
  const openOut = sm(cr + 0.08, cr + 0.32, s);
  const closeIn = sm(cr + 0.46, cr + 0.76, s);
  const openAmt = openOut * (1 - closeIn);
  const handPose = (openOut > 0.45 && closeIn < 0.45) ? "open" : "pull";

  const pullU = sm(cr + 0.48, cr + 0.96, s);
  const breath = 0.5 + 0.5 * Math.sin(s * 3.4 + 0.3);
  const tremor = Math.sin(s * 26) * 1.8 * sm(cr, cr + 0.15, s);

  const knotX = 543 + 8 * pullU;
  const knotY = 1295 + 32 * pullU;
  const handAt = [
    knotX + 18 + 26 * openAmt + 12 * pullU + tremor,
    knotY + 8 - 10 * openAmt + 16 * pullU,
  ];

  const jState = (q) => {
    const pq = sm(cr + 0.48, cr + 0.96, q);
    const br = 0.5 + 0.5 * Math.sin(q * 3.4 + 0.3);
    return {
      x: 540, y: 2250 + 6 * pq, k: 560, pose: "stand", mode: "tv",
      yaw: 1 + 1.4 * sm(cr + 0.30, dur, q),
      breath: br,
      lean: 1.1 * pq,
      tie: { on: true, loose: 0.28 * pq, knot: [543 + 8 * pq, 1295 + 32 * pq] },
      handL: { at: [561 + 20 * pq, 1303 + 48 * pq], pose: "pull", dir: -128 },
      handR: null,
      light: { from: [1100, 1450], a: tvA },
      t: x.t0 + q,
    };
  };

  // Use jack + jackHead directly (ONE solid neck stretching cleanly with head slip, ZERO fading or double neck)
  const jb = jack({
    ...jState(s),
    handL: { at: handAt, pose: handPose, dir: -128 },
    past: (dt) => jState(Math.max(0, s - dt)),
  });
  const frontSolid = stretchStandNeck(jb.front, slipPx, 560, slipPx / 19);

  const jh = jackHead({
    x: jb.at.headAt[0] + slipPx,
    y: jb.at.headAt[1] + 0.18 * slipPx,
    k: 560,
    yaw: 1 + 1.8 * j3,
    pitch: lerp(-5.5, -3.0, j3) + 0.5 * breath,
    roll: (jb.at.headRoll ?? 0) + slipRoll,
    mode: "tv",
    expr: "frightened",
    look: [lerp(-0.14, -0.05, j3), lookDown],
    light: -1,
  });

  // Subtle push & clockwise 3 deg tip after the jerks; scale >= 1.05 keeps every corner full
  const tipDeg = 3.0 * sm(cr + 0.52, dur - 0.04, s);
  const [shx, shy] = shake(s, cr + 0.02, 3.0, 0.16);
  const cam = {
    s: lerp(1.05, 1.10, sm(0, dur, s)),
    cx: 540, cy: 960,
    tx: shx, ty: shy,
    rot: tipDeg,
    moves: true,
  };
  if (x.finish) {
    x.finish.cam = cam;
    x.finish.tv = [];
    x.finish.tvFrame = [];
    x.finish.tvLight = { from: [1100, 1450], a: tvA * 0.72 };
  }

  return wrapCam(cam, R.back + jb.back + frontSolid + jh.back + jh.front + jb.hands + (R.light ?? ""));
}

// ---------------------------------------------------------------- SHOT 21 A: RISE (snatch scissors + headless dress rises)
function drawShot21A(t, x, s, at) {
  const sn = at("snatch21");
  const rs = at("rise21");
  const dur = x.f1 - x.f0;
  const tvA = tvFlicker(t);
  const R = RM.room("chairNear", { t });
  const light = { from: R.at.tvLight?.from ?? [1100, 1300], a: tvA };

  // Nell rises in one slow, eerie, even move from y + 960 to y = 2050; skirt follows late via past
  const riseDur = Math.max(0.9, dur - rs - 0.08);
  const riseU = (q) => clamp((q - rs) / riseDur);
  const nellState = (q, withPast = false) => {
    const u = riseU(q);
    const uEven = lerp(u, sm(0, 1, u), 0.18);
    const o = {
      x: 700, y: 2050 + 960 * (1 - uEven), k: 270, yaw: -6,
      pose: "stand", handL: null, handR: null, head: "off",
      light, t: x.t0 + q,
    };
    if (withPast) o.past = (dt) => nellState(Math.max(0, q - dt), false);
    return o;
  };
  const nl = nell(nellState(s, true));

  // From the VERY FIRST picture use the exact kneel grip:true pose of 60.2 with fist 240 px lower;
  // comes up in 8 pictures (8/30 s) to its place. No other hand pose in this shot.
  const preMove = 0.03 * sm(0, sn, s);
  const liftU = preMove + (1 - preMove) * sm(sn, sn + 8 / 30, s);
  const armRotDeg = 62 * (1 - liftU); // +62 deg around elbowR places right fist ~240 px lower
  const breath = 0.5 + 0.5 * Math.sin(s * 4.4);

  const jbRaw = jack({
    x: 380, y: 1700, k: 290, pose: "kneel", mode: "tv",
    grip: true, settle: 1, breath,
    tie: { on: true, loose: 0.3 },
    light, t,
  });
  const jb = rotateKneelRightArm(jbRaw, armRotDeg, 380, 1700, 290);

  // Head follows 1/3 s after snatch; yaw stays >= 0 (never crosses -4)
  const headReact = sm(sn + 0.24, sn + 0.66, s);
  const jh = jackHead({
    x: jb.at.headAt[0] + 30,
    y: jb.at.headAt[1],
    k: 290,
    yaw: lerp(1, 5, headReact),
    pitch: lerp(6, -3, headReact) - 1.2 * breath,
    roll: 8 + 1.5 * headReact,
    mode: "tv", expr: "frightened",
    look: [lerp(0.06, 0.02, headReact), lerp(0.84, 0.48, headReact)],
    light: -1,
  });

  // Room stays tipped 3 deg (continuous from Shot 20), slow push 1.05 -> 1.11
  const cam = {
    s: lerp(1.05, 1.11, sm(0, dur, s)),
    cx: 540, cy: 1020,
    rot: 3.0,
    moves: true,
  };
  if (x.finish) {
    x.finish.cam = cam;
    x.finish.tv = R.at.tv?.clipD ? [R.at.tv.clipD] : [];
    x.finish.tvFrame = [];
    x.finish.tvLight = { from: R.at.tvLight.from, a: tvA };
  }

  const roomLayers = R.back + cleanChairWingRim(R.mid, tvA) + (R.tv ?? "") + (R.chairFront ?? "");
  const scene = roomLayers + nl.back + nl.front + nl.hands + jb.back + jb.front + jh.back + jh.front + jb.hands + (R.light ?? "");
  return wrapCam(cam, scene);
}

// ---------------------------------------------------------------- SHOT 21 B: HUG (same scale & anchor as 21 A end, lift ONLY 60 px over 4 pictures, arms round, press down, scream)
function drawShot21B(t, x, s, at) {
  const hg = at("hug21");
  const sc = at("scream21");
  const dur = x.f1 - x.f0;
  const tvA = tvFlicker(t);
  const R = RM.room("chairNear", { t });
  const light = { from: R.at.tvLight?.from ?? [1100, 1300], a: tvA };

  // Room tips clockwise 3 -> 14 deg across the framing as one rigid piece
  const tipDeg = lerp(3, 14, sm(0, hg + 0.62, s));

  // Pull lifts Jack 60 px up and 40 px left over 4 pictures across the cut into the hug
  const pullLift = sm(0, 4 / 30, s);
  // 1) Her arms come round from both sides (0 -> hg + 0.34, ~13 frames)
  // 2) After fists close round his wrists, his hands & body press down 60 px (hg + 0.34 -> hg + 0.84, ~15 frames)
  const pressU = sm(hg + 0.34, hg + 0.84, s);
  // 3) Scream & tremble
  const scrU = sm(sc, sc + 0.22, s);
  const headLate = sm(hg + 0.30, hg + 0.86, s);
  const tremor = Math.sin(s * 54) * 3.2 * sm(sc, sc + 0.14, s);
  const breath = 0.5 + 0.5 * Math.sin(s * 5.8);

  // Jack in k7-body kneel pose with grip: true (built-in scissors); lifted over 4 frames then pressed down 60 px
  const jX = 350 + 40 * (1 - pullLift) + tremor * 0.45;
  const jY = 1404 + 60 * (1 - pullLift) + 44 * pressU;
  const jb = jack({
    x: jX,
    y: jY,
    k: 285,
    pose: "kneel", mode: "tv",
    grip: true,
    slump: 0.85 * pressU,
    breath,
    tie: { on: true, loose: 0.3 },
    light, t,
  });

  // Head reacts 1/3 s after body; frightened -> screaming; yaw stays ~12 (strictly > -4)
  const jh = jackHead({
    x: jb.at.headAt[0] + 34 + tremor * 0.7,
    y: jb.at.headAt[1] + 4 + 4 * pressU,
    k: 285,
    yaw: 12,
    pitch: lerp(-6, -14, headLate),
    roll: lerp(8, 4, headLate) + 1.5 * Math.sin(s * 34) * scrU,
    mode: "tv",
    expr: scrU <= 0.01 ? "frightened" : scrU >= 0.99 ? "screaming" : { from: "frightened", to: "screaming", u: scrU },
    look: [0.1, lerp(0.2, -0.25, headLate)],
    light: -1,
  });

  // Lock Nell's fists squarely onto Jack's actual WRISTS (inverse-rotated by roomTip=14 around Nell's origin)
  const nellOrigin = [400 + 12 * (1 - pullLift), 1935 + 18 * (1 - pullLift)];
  const wristRTarget = [jb.at.wristR[0] - 24, jb.at.wristR[1] + 22];
  const wristLTarget = [jb.at.wristL[0] + 6, jb.at.wristL[1] + 28];
  const nellState = (q, withPast = false) => {
    const lQ = sm(0, 4 / 30, q);
    const aQ = sm(0, hg + 0.34, q);
    const pQ = sm(hg + 0.34, hg + 0.84, q);
    const dxQ = 40 * (pullLift - lQ);
    const dyQ = 60 * (pullLift - lQ) + 60 * (pQ - pressU);
    const nOrigQ = [400 + 12 * (1 - lQ), 1935 + 18 * (1 - lQ)];
    const rStart = [wristRTarget[0] - 145 + dxQ, wristRTarget[1] - 18 + dyQ];
    const lStart = [wristLTarget[0] + 145 + dxQ, wristLTarget[1] - 22 + dyQ];
    const rNow = mix2(rStart, [wristRTarget[0] + dxQ, wristRTarget[1] + dyQ], aQ);
    const lNow = mix2(lStart, [wristLTarget[0] + dxQ, wristLTarget[1] + dyQ], aQ);
    // Change pose on the way (aQ = 0.45), not on arrival
    const hPose = aQ < 0.45 ? "open" : "grip";
    const o = {
      x: nOrigQ[0], y: nOrigQ[1] + 12 * pQ, k: 300, yaw: 8,
      pose: "hug", roomTip: 14,
      lean: 3.5 * pQ,
      handR: { at: unTip(rNow, nOrigQ, 14), pose: hPose, dir: 150 },
      handL: { at: unTip(lNow, nOrigQ, 14), pose: hPose, dir: 200 },
      head: "off", light, t: x.t0 + q,
    };
    if (withPast) o.past = (dt) => nellState(Math.max(0, q - dt), false);
    return o;
  };
  const nl = nell(nellState(s, true));

  const [shx, shy] = shake(s, hg + 0.32, 7.5, 0.25);
  // Outer cam rotates the already-14-deg staged k7 group by (tipDeg - 14) so whole picture tips smoothly 3 -> 14 deg as ONE piece
  const cam = {
    s: lerp(1.14, 1.19, sm(0, dur, s)),
    cx: 500, cy: 980,
    tx: shx, ty: shy,
    rot: tipDeg - 14,
    moves: true,
  };
  if (x.finish) {
    x.finish.cam = cam;
    x.finish.tv = [];
    x.finish.tvFrame = [];
    x.finish.tvLight = { from: R.at.tvLight.from, a: tvA };
  }

  const roomLayers = R.back + cleanChairWingRim(R.mid, tvA) + (R.tv ?? "") + (R.chairFront ?? "");
  const staged = T(540, 960, 1.15, roomLayers, 540, 960, 14)
    + nl.back + nl.front + jb.back + jb.front + jh.back + jh.front + jb.hands + nl.hands
    + T(540, 960, 1.15, R.light ?? "", 540, 960, 14);
  return wrapCam(cam, staged);
}

// ---------------------------------------------------------------- SHOT 22 A: THREADS (full-frame silk, blade & 3-line thread bundles only)
function drawShot22A(t, x, s) {
  const tearsRaw = x.marks("tear22").map((m) => m - x.f0);
  const tears = [
    tearsRaw[0] ?? 0.10,
    tearsRaw[1] ?? 0.45,
    tearsRaw[2] ?? 0.80,
    tearsRaw[3] ?? 1.10,
  ];
  const dur = x.f1 - x.f0;
  const tvA = tvFlicker(t);

  const cam = {
    s: lerp(1.00, 1.06, sm(0, dur, s)),
    cx: 540, cy: 960,
    moves: true,
  };
  if (x.finish) {
    x.finish.cam = cam;
    x.finish.tv = [];
    x.finish.tvFrame = [];
    x.finish.tvLight = { from: [1100, 1300], a: tvA * 0.8 };
  }

  return wrapCam(cam, drawThreadsMacro(s, t, tears, tvA));
}

// ---------------------------------------------------------------- SHOT 22 B: TIP (whole room turns clockwise 3 -> 14 in 0.7 s, scissors slide, TV darkens, head slips)
function drawShot22B(t, x, s, at) {
  const tp = at("tip22");
  const dur = x.f1 - x.f0;
  const tvRaw = tvFlicker(t);

  // TV goes dark except the white dot near the end of 22 B
  const darkU = sm(tp + 0.40, tp + 0.76, s);
  const dotU = sm(tp + 0.60, tp + 0.86, s);
  const tvA = lerp(tvRaw, 0.22, darkU);
  const light = { from: [1100, 1300], a: tvA };

  const R = RM.room("whole", { t, snow: 1 - darkU, dot: dotU });

  // Whole-picture tip 3 -> 14 deg in 0.7 s at tip22 with a small swing past (~15.3 deg) and back to 14 deg
  const tipU = clamp((s - tp) / 0.7);
  const overSwing = 1.45 * Math.sin(clamp((s - (tp + 0.48)) / 0.42) * Math.PI) * (s > tp + 0.48 && s < tp + 0.92 ? 1 : 0);
  const tipDeg = 3 + 11 * sm(0, 1, tipU) + overSwing;

  // Jack's head slips to his left ~1/3 s after tip starts; tie is torn 0.6
  const slipU = sm(tp + 0.26, dur - 0.04, s);
  const slipVal = lerp(0.08, 0.68, slipU);
  const tremor = Math.sin(s * 42) * 2.5 * (1 - 0.5 * slipU);

  const j = drawTieAndHead({
    x: 350 + tremor * 0.4,
    y: 1404,
    k: 285,
    pose: "kneel", mode: "tv",
    slip: slipVal,
    torn: 0.6,
    slump: 0.45 + 0.35 * slipU,
    light, t,
    headOpts: {
      yaw: 12,
      pitch: -14,
      expr: "screaming",
      light: -1,
    },
  });

  // Nell behind him, wrists locked squarely onto Jack's actual wrists, skirt follows late via past
  const nellOrigin = [400, 1935];
  const wristR = [j.at.wristR[0] - 24, j.at.wristR[1] + 22];
  const wristL = [j.at.wristL[0] + 6, j.at.wristL[1] + 28];
  const nellState = (q, withPast = false) => {
    const qTip = 3 + 11 * sm(0, 1, clamp((q - tp) / 0.7));
    const o = {
      x: nellOrigin[0] + 6 * ((qTip - 14) / 11),
      y: nellOrigin[1],
      k: 300, yaw: 8,
      pose: "hug", roomTip: 14,
      lean: 2.5 * sm(tp, tp + 0.7, q),
      handR: { at: unTip(wristR, nellOrigin, 14), pose: "grip", dir: 150 },
      handL: { at: unTip(wristL, nellOrigin, 14), pose: "grip", dir: 200 },
      head: "off", light, t: x.t0 + q,
    };
    if (withPast) o.past = (dt) => nellState(Math.max(0, q - dt), false);
    return o;
  };
  const nl = nell(nellState(s, true));

  // Falling scissors stay strictly to the right of her dress and his cuff (screen x >= 860 at every frame)
  const fallU = clamp(s / Math.max(0.55, dur)) ** 1.3;
  const scisX = lerp(875, 1175, fallU);
  const scisY = lerp(1340, 1900, fallU);
  const scisRot = lerp(66, 108, fallU);
  const scisSvg = scisX < 1150
    ? PR.scissors({ x: scisX, y: scisY, len: 215, rot: scisRot, open: 0.18, flip: true, light }).svg
    : "";

  const [shx, shy] = shake(s, tp + 0.02, 6.5, 0.24);
  const cam = {
    s: lerp(1.03, 1.07, sm(0, dur, s)),
    cx: 540, cy: 960,
    tx: shx, ty: shy,
    rot: tipDeg - 14,
    moves: true,
  };
  if (x.finish) {
    x.finish.cam = cam;
    x.finish.tv = [];
    x.finish.tvFrame = [];
    x.finish.tvLight = { from: R.at.tvLight?.from ?? [1100, 1300], a: tvA };
  }

  const roomLayers = R.back + (R.mid ?? "") + (R.tv ?? "") + (R.chairFront ?? "");
  // Scale 1.0 (instead of 0.8), belt at y 1560 (1456 + (1404 - 1300) = 1560) so knees and shoes lie below the picture
  const people = nl.back + nl.front + j.svg + nl.hands;
  const staged = T(540, 960, 1.15, roomLayers, 540, 960, 14)
    + T(400, 1300, 1.0, people, 480, 1456)
    + scisSvg
    + T(540, 960, 1.15, R.light ?? "", 540, 960, 14);
  return wrapCam(cam, staged);
}

// ---------------------------------------------------------------- SHOT 23 A: GLASS (dark TV tipped 14, dot 160 px higher, head on shoulder, speaks L17)
function drawShot23A(t, x, s) {
  const dur = x.f1 - x.f0;
  const talkVal = x.talk("L17", t);
  const breath = 0.5 + 0.5 * Math.sin(s * 3.1);
  const shiver = Math.sin(s * 17) * 1.6;

  // Smaller than staging (k=250 at x=345, y=1480) so BOTH eyes lie comfortably inside the TV glass (x: 109..753)
  // Left hand holds torn knot (pull pose, straight wrist, ring on LEFT hand)
  const knotAt = [334 + shiver * 0.5, 1072 + 2.5 * breath];
  const j = drawTieAndHead({
    x: 345, y: 1480, k: 250,
    pose: "stand", mode: "tv",
    slip: 1,
    torn: 0.6,
    breath,
    handL: { at: knotAt, pose: "pull", dir: -145 },
    t,
    headOpts: {
      expr: "frightened",
      yaw: 2, // strictly > -4
      pitch: -4 + 1.5 * talkVal,
      talk: talkVal,
      look: [-0.08, 0.08],
      light: -1,
    },
  });

  // Pass dot: 0 to tvGlass and draw crisp white dot 160 px higher ([431, 768]) so it never lies on his neck
  const R = RM.room("tvGlass", { t, snow: 0, dot: 0, reflection: `<g opacity="0.82">${j.svg}</g>` });
  const dotPt = R.at.tv?.dot ?? [431.1, 928.4];
  const dotSvg = crtDot(R.at.tv?.clipD, dotPt[0], dotPt[1] - 160, 0.96 + 0.04 * Math.sin(t * 38));

  // Slow push 1.12 -> 1.15, tipped 14 deg clockwise (ends at exact start state of 23 B)
  const cam = {
    s: lerp(1.12, 1.15, sm(0, dur, s)),
    cx: 540, cy: 960,
    rot: 14,
    moves: true,
  };
  if (x.finish) {
    x.finish.cam = cam;
    x.finish.tv = R.at.tv?.clipD ? [R.at.tv.clipD] : [];
    x.finish.tvFrame = [];
    x.finish.tvLight = { from: [dotPt[0], dotPt[1] - 160], a: 0.28, r: 420 };
  }

  const roomLayers = R.back + (R.mid ?? "") + (R.tv ?? "") + dotSvg + (R.chairFront ?? "") + (R.light ?? "");
  return wrapCam(cam, roomLayers);
}

// ---------------------------------------------------------------- SHOT 23 B: STRAIGHT (ONLY left hand pushes head upright, right arm hangs, reflection drawn ONCE)
function drawShot23B(t, x, s, at) {
  const st = at("straight23");
  const cl = at("click23");
  const kn = at("kneel23");
  const dur = x.f1 - x.f0;
  const tvRaw = tvFlicker(t);

  // 1) ONLY his left hand moves from knot to slipped jaw in 6 pictures (6/30 = 0.20 s)
  const toJawU = clamp(s / (6 / 30));
  const toJawSmooth = lerp(toJawU, sm(0, 1, toJawU), 0.35);
  // 2) Left hand pushes head upright & picture levels 14 -> 0 (st -> cl = 0.40 s)
  const setU = sm(st, cl, s);
  // 3) After click23, left hand returns smoothly back to the torn knot (12 pictures) & pulls gently
  const backU = sm(cl + 0.04, cl + 0.44, s);
  const pullTight = sm(cl + 0.44, cl + 0.72, s) - 0.50 * sm(cl + 0.74, cl + 1.08, s);

  const slipVal = clamp(1 - setU + 0.03 * pendulum(s - cl, 2.2, 5.5), 0, 1);
  const tipDeg = lerp(14, 0, setU);
  const camS = lerp(1.15, 1.02, setU) + 0.03 * sm(cl, dur, s);

  const jx = lerp(345, 368, setU);
  const jy = lerp(1480, 1495, setU);
  const jk = lerp(250, 268, setU);
  const breath = 0.5 + 0.5 * Math.sin(s * 3.5);

  // Left hand trajectory (pose: "collar" keeps elbow low at right of picture, smooth < 50 px elbow motion, never across face)
  const lStart = [334, 1072];
  const lJawSlipped = [420, 1008];
  const lJawUpright = [412, 952];
  const lJawNow = mix2(lJawSlipped, lJawUpright, setU);
  const lKnot = [jx + 4, jy - 1.66 * jk - 14 * pullTight];
  const handLPos = s < cl + 0.04 ? mix2(lStart, lJawNow, toJawSmooth) : mix2(lJawUpright, lKnot, backU);
  const handLDir = s < cl + 0.04 ? lerp(-145, lerp(-130, -126, setU), toJawSmooth) : lerp(-126, -145, backU);

  const j = drawTieAndHead({
    x: jx, y: jy, k: jk,
    pose: "stand", mode: "tv",
    slip: slipVal,
    torn: 0.6,
    breath,
    tie: { on: true, loose: 0.25 - 0.14 * pullTight },
    handL: { at: handLPos, pose: "collar", dir: handLDir },
    handR: null,
    t,
    headOpts: {
      expr: "frightened",
      yaw: lerp(2, 1, setU), // strictly > -4
      pitch: lerp(-4, -1, setU),
      look: [lerp(-0.08, 0.18, sm(kn, dur, s)), 0.02],
      light: -1,
    },
  });

  // Snow returns at click23 via lightweight deterministic pattern (<2 KB); reflection drawn ONCE so 23 B stays well under 600 KB
  const snowU = sm(cl, cl + 0.32, s);
  const dotVal = 1 - sm(cl - 0.04, cl + 0.16, s);
  const tvA = lerp(0.28, tvRaw, snowU);

  // Nell stays behind him in the right half of the glass (clear of his slipped head) and sinks from kneel23
  const sinkAt = (q) => sm(kn, Math.max(kn + 0.5, dur - 0.12), q);
  const nellLight = { from: [320, 1000], a: tvA };
  const nellState = (q, withPast = false) => {
    const o = {
      x: 618, y: 1410, k: 175, yaw: -8,
      pose: "stand", sink: sinkAt(q),
      handL: null, handR: null, head: "off",
      light: nellLight, t: x.t0 + q,
    };
    if (withPast) o.past = (dt) => nellState(Math.max(0, q - dt), false);
    return o;
  };
  const nl = nell(nellState(s, true));
  const nellOp = lerp(0.18, 0.96, snowU);

  const refl = `<g opacity="${r3(lerp(0.84, 0.98, snowU))}"><g opacity="${r3(nellOp)}">${nl.back}${nl.front}${nl.hands}</g>${j.svg}</g>`;

  const R = RM.room("tvGlass", { t, snow: 0, dot: 0, reflection: refl });
  const dotPt = R.at.tv?.dot ?? [431.1, 928.4];
  const dotSvg = crtDot(R.at.tv?.clipD, dotPt[0], dotPt[1] - 160, dotVal);
  const snowSvg = crtSnow(R.at.tv?.clipD, t, 0.56 * snowU);

  const [shx, shy] = shake(s, cl, 6.5, 0.20);
  const cam = {
    s: camS,
    cx: 540, cy: 960,
    tx: shx, ty: shy,
    rot: tipDeg,
    moves: true,
  };
  if (x.finish) {
    x.finish.cam = cam;
    x.finish.tv = R.at.tv?.clipD ? [R.at.tv.clipD] : [];
    x.finish.tvFrame = [];
    x.finish.tvLight = { from: R.at.tv?.light ?? [328, 1004], a: tvA * 0.85 };
  }

  const roomLayers = R.back + (R.mid ?? "") + (R.tv ?? "") + snowSvg + dotSvg + (R.chairFront ?? "") + (R.light ?? "");
  return wrapCam(cam, roomLayers);
}

// ---------------------------------------------------------------- board entry
export const HAS = [20, 21, 22, 23];

export function draw(shot, t, x) {
  const f0 = x.f0 ?? x.t0;
  const f1 = x.f1 ?? x.t1;
  const kit = { ...x, f0, f1 };
  const s = t - f0;
  const at = (name, i = 0) => x.mark(name, i) - f0;
  if (shot === 20) return drawShot20(t, kit, s, at);
  if (shot === 21) return x.framing === "B" ? drawShot21B(t, kit, s, at) : drawShot21A(t, kit, s, at);
  if (shot === 22) return x.framing === "B" ? drawShot22B(t, kit, s, at) : drawShot22A(t, kit, s, at);
  if (shot === 23) return x.framing === "B" ? drawShot23B(t, kit, s, at) : drawShot23A(t, kit, s, at);
  throw new Error(`legend-gr-scene-e: no picture for shot ${shot}`);
}
