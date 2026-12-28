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

// Full-frame macro green tie silk + advancing steel scissor blade + 3-line thread bundles (4-6 px) snapping into small open spirals
function drawThreadsMacro(s, t, tears, tvA) {
  const [t0, t1, t2, t3] = tears;
  const p = (x, y) => `${r1(x)},${r1(y)}`;
  const cutY = 960;

  // Tear progression driven strictly by the four tear22 marks
  const prog0 = sm(t0, t0 + 0.16, s);
  const prog1 = sm(t1, t1 + 0.16, s);
  const prog2 = sm(t2, t2 + 0.16, s);
  const prog3 = sm(t3, t3 + 0.18, s);
  const cutU = 0.08 + 0.19 * prog0 + 0.21 * prog1 + 0.21 * prog2 + 0.23 * prog3;

  // Blade shakes 3 px with every tear
  let bshX = 0, bshY = 0;
  for (const tm of tears) {
    if (s >= tm && s <= tm + 0.18) {
      const q = clamp(1 - (s - tm) / 0.18) ** 1.4;
      const dt = s - tm;
      bshX += q * 3.0 * Math.sin(dt * 145 + 0.6);
      bshY += q * 3.0 * Math.cos(dt * 128);
    }
  }

  const apexX = lerp(230, 965, cutU);
  const slitHalf = lerp(115, 355, cutU);

  const patId = GR.uid("mWv"), gTop = GR.uid("mGt"), gBot = GR.uid("mGb"), gBl = GR.uid("mBl"), gTv = GR.uid("mTv");
  const defs = `<defs>`
    + `<pattern id="${patId}" width="34" height="34" patternUnits="userSpaceOnUse" patternTransform="rotate(-36)">`
    + `<rect width="34" height="34" fill="${TIE_PAL.mid}"/>`
    + `<path d="M0,7.5H34M0,24.5H34" stroke="${TIE_PAL.rimWarm}" stroke-width="5.6" opacity="0.820"/>`
    + `<path d="M0,16H34M0,33H34" stroke="${TIE_PAL.deep}" stroke-width="5.2" opacity="0.880"/>`
    + `<path d="M6,0V34M23,0V34" stroke="${TIE_PAL.shd}" stroke-width="2.4" opacity="0.560"/>`
    + `<path d="M3,7.5H14M20,24.5H31" stroke="#3da87e" stroke-width="2.6" opacity="0.580"/>`
    + `</pattern>`
    + `<linearGradient id="${gTop}" x1="0" y1="-160" x2="0" y2="${r1(cutY + 20)}" gradientUnits="userSpaceOnUse">`
    + `<stop offset="0" stop-color="${TIE_PAL.deep}" stop-opacity="0.720"/>`
    + `<stop offset="0.55" stop-color="${TIE_PAL.mid}" stop-opacity="0.000"/>`
    + `<stop offset="1" stop-color="${TIE_PAL.deep}" stop-opacity="0.460"/>`
    + `</linearGradient>`
    + `<linearGradient id="${gBot}" x1="0" y1="${r1(cutY - 20)}" x2="0" y2="2080" gradientUnits="userSpaceOnUse">`
    + `<stop offset="0" stop-color="${TIE_PAL.deep}" stop-opacity="0.500"/>`
    + `<stop offset="0.42" stop-color="${TIE_PAL.mid}" stop-opacity="0.000"/>`
    + `<stop offset="1" stop-color="${TIE_PAL.deep}" stop-opacity="0.780"/>`
    + `</linearGradient>`
    + `<linearGradient id="${gBl}" x1="-220" y1="${r1(cutY - 140)}" x2="-220" y2="${r1(cutY + 80)}" gradientUnits="userSpaceOnUse">`
    + `<stop offset="0" stop-color="#171b27"/>`
    + `<stop offset="0.46" stop-color="#48526a"/>`
    + `<stop offset="0.78" stop-color="#c6d7f2"/>`
    + `<stop offset="1" stop-color="#f0f7ff"/>`
    + `</linearGradient>`
    + `<radialGradient id="${gTv}" cx="86%" cy="74%" r="74%">`
    + `<stop offset="0%" stop-color="#8eb8f0" stop-opacity="${r3(0.22 * tvA)}"/>`
    + `<stop offset="100%" stop-color="#1b2a4d" stop-opacity="0.000"/>`
    + `</radialGradient>`
    + `</defs>`;

  // Torn slit contour opening left -> apexX
  const slitYAt = (xPos) => {
    if (xPos >= apexX) return 0;
    const u = clamp((xPos + 180) / Math.max(1, apexX + 180));
    return slitHalf * (1 - u ** 1.15);
  };
  const topLip = [
    [-180, cutY - slitYAt(-180)],
    [lerp(-180, apexX, 0.36), cutY - slitYAt(lerp(-180, apexX, 0.36)) - 6],
    [lerp(-180, apexX, 0.72), cutY - slitYAt(lerp(-180, apexX, 0.72)) + 4],
    [apexX, cutY],
  ];
  const botLip = [
    [apexX, cutY],
    [lerp(-180, apexX, 0.72), cutY + slitYAt(lerp(-180, apexX, 0.72)) * 1.04 - 3],
    [lerp(-180, apexX, 0.36), cutY + slitYAt(lerp(-180, apexX, 0.36)) * 1.04 + 6],
    [-180, cutY + slitYAt(-180) * 1.04],
  ];
  const slitD = `M${p(...topLip[0])} C${p(...topLip[1])} ${p(...topLip[2])} ${p(...topLip[3])} `
    + `C${p(...botLip[1])} ${p(...botLip[2])} ${p(...botLip[3])} Z`;
  const topEdgeD = `M${p(...topLip[0])} C${p(...topLip[1])} ${p(...topLip[2])} ${p(...topLip[3])}`;
  const botEdgeD = `M${p(...botLip[3])} C${p(...botLip[2])} ${p(...botLip[1])} ${p(...botLip[0])}`;

  // Fine frayed silk micro-fibers along torn edges
  let frayD = "";
  for (let i = 0; i < 32; i++) {
    const u = i / 31;
    const fx = lerp(-120, apexX - 16, u);
    const sy = slitYAt(fx);
    const fl = 14 + hash(701 + i * 3.7) * 24;
    const slant = (hash(733 + i * 2.3) - 0.5) * 14;
    frayD += `M${p(fx, cutY - sy)}L${p(fx + slant, cutY - sy + fl)}M${p(fx, cutY + sy * 1.04)}L${p(fx + slant, cutY + sy * 1.04 - fl)}`;
  }

  // Full-frame green silk fabric + diagonal drape folds + silk sheen highlights + dark tear gap
  const silkSvg = `<rect x="-240" y="-240" width="1560" height="2400" fill="url(#${patId})"/>`
    + `<rect x="-240" y="-240" width="1560" height="${r1(cutY + 260)}" fill="url(#${gTop})"/>`
    + `<rect x="-240" y="${r1(cutY - 20)}" width="1560" height="${r1(2180 - cutY)}" fill="url(#${gBot})"/>`
    + `<path d="M-240,360 Q440,270 1320,430 L1320,570 Q480,430 -240,520 Z" fill="${TIE_PAL.deep}" opacity="0.280"/>`
    + `<path d="M-240,1380 Q520,1490 1320,1330 L1320,1500 Q500,1640 -240,1530 Z" fill="${TIE_PAL.deep}" opacity="0.340"/>`
    + `<path d="M-240,540 Q480,450 1320,580" fill="none" stroke="#3da87e" stroke-width="18" opacity="0.240"/>`
    + `<path d="M-240,1310 Q540,1410 1320,1270" fill="none" stroke="${TIE_PAL.rimTv}" stroke-width="10" opacity="0.180"/>`
    + `<path d="${slitD}" fill="${TIE_PAL.gapBg}"/>`
    + `<path d="${frayD}" fill="none" stroke="${TIE_PAL.rimWarm}" stroke-width="2.6" opacity="0.680" stroke-linecap="round"/>`
    + `<path d="${topEdgeD}" fill="none" stroke="${TIE_PAL.ink}" stroke-width="6.5" stroke-linecap="round"/>`
    + `<path d="${botEdgeD}" fill="none" stroke="${TIE_PAL.ink}" stroke-width="6.5" stroke-linecap="round"/>`
    + `<path d="${topEdgeD}" fill="none" stroke="#3da87e" stroke-width="2.4" opacity="0.650" stroke-linecap="round"/>`
    + `<path d="${botEdgeD}" fill="none" stroke="${TIE_PAL.rimWarm}" stroke-width="2.4" opacity="0.560" stroke-linecap="round"/>`;

  // Sleek advancing pointed steel scissor blade (ONLY the blade, NO handle/rod/hand/cuff), shaking 3 px per tear
  const tipX = apexX - 18, tipY = cutY + 2;
  const blD = `M-240,${r1(cutY - 122)} L${r1(lerp(-240, tipX, 0.64))},${r1(cutY - 62)} L${p(tipX, tipY)} L${r1(lerp(-240, tipX, 0.66))},${r1(cutY + 34)} L-240,${r1(cutY + 58)} Z`;
  const bevD = `M-240,${r1(cutY + 2)} L${r1(lerp(-240, tipX, 0.62))},${r1(cutY - 6)} L${p(tipX, tipY)} L${r1(lerp(-240, tipX, 0.66))},${r1(cutY + 34)} L-240,${r1(cutY + 58)} Z`;
  const blClip = GR.uid("mBc");
  let scrD = "";
  for (let i = 0; i < 24; i++) {
    const sx = lerp(-200, tipX - 50, hash(501 + i * 3.7));
    const sy = lerp(cutY - 76, cutY + 38, hash(541 + i * 5.3));
    scrD += `M${p(sx, sy)}L${p(sx + 88, sy - 14)}`;
  }
  const bladeSvg = `<g transform="translate(${r1(bshX)} ${r1(bshY)})">`
    + `<defs><clipPath id="${blClip}"><path d="${blD}"/></clipPath></defs>`
    + `<path d="${blD}" fill="url(#${gBl})"/>`
    + `<g clip-path="url(#${blClip})">`
    + `<path d="${bevD}" fill="#d6e4fa" opacity="0.740"/>`
    + `<path d="${scrD}" fill="none" stroke="#283044" stroke-width="2.2" opacity="0.460"/>`
    + `</g>`
    + `<path d="M-220,${r1(cutY + 55)} L${r1(lerp(-240, tipX, 0.66))},${r1(cutY + 32)} L${p(tipX, tipY)}" fill="none" stroke="#f2f8ff" stroke-width="4.2" opacity="0.950" stroke-linecap="round"/>`
    + `<path d="${blD}" fill="none" stroke="${TIE_PAL.ink}" stroke-width="5.2" stroke-linejoin="round"/>`
    + `</g>`;

  // Thread bundles: each is a bundle of 3 thin lines (4 to 6 px), snapping one after another with spring recoil into a small open spiral
  const bundles = [
    { x: 210, snap: t0, dir: 1, seed: 11 },
    { x: 400, snap: t1, dir: -1, seed: 29 },
    { x: 600, snap: t2, dir: 1, seed: 47 },
    { x: 790, snap: t3, dir: -1, seed: 67 },
    { x: 920, snap: t3 + 0.55, dir: 1, seed: 89 },
  ];
  const strandWidths = [5.8, 4.4, 5.0];
  const strandOffsets = [-12, 0, 12];
  const strandCols = ["#2d8666", "#3ea882", "#257358"];

  let threadsSvg = "";
  for (const b of bundles) {
    if (b.x > apexX - 6) continue;
    const sy = slitYAt(b.x);
    const yT = cutY - sy;
    const yB = cutY + sy * 1.04;

    for (let si = 0; si < 3; si++) {
      const bx = b.x + strandOffsets[si];
      const sw = strandWidths[si];
      const col = strandCols[si];
      const snapT = b.snap + si * 0.018;
      const snapped = s >= snapT;

      if (!snapped) {
        const strainU = sm(snapT - 0.24, snapT, s);
        const vib = Math.sin(s * 92 + b.seed + si * 2.1) * (1.2 + 3.4 * strainU);
        const bow = (22 + 72 * strainU) + (si - 1) * 8 + vib;
        const my = cutY + (si - 1) * 16;
        const d = `M${p(bx, yT - 8)} Q${p(bx + bow, my)} ${p(bx, yB + 8)}`;
        threadsSvg += `<path d="${d}" fill="none" stroke="${TIE_PAL.ink}" stroke-width="${r1(sw + 2.4)}" stroke-linecap="round" opacity="0.920"/>`
          + `<path d="${d}" fill="none" stroke="${col}" stroke-width="${r1(sw)}" stroke-linecap="round"/>`
          + `<path d="${d}" fill="none" stroke="#c8f2e0" stroke-width="1.8" opacity="${r3(0.62 + 0.32 * strainU)}" stroke-linecap="round"/>`;
      } else {
        const dt = s - snapT;
        const recoil = 1 - Math.exp(-dt * 14) * Math.cos(dt * 36);
        const quiver = Math.exp(-dt * 5.5) * Math.sin(dt * 28 + si * 1.7);
        const curlProg = clamp(recoil, 0, 1.18);

        const drawOpenSpiral = (ax, ay, dirY, curlDir) => {
          const pts = [[ax, ay - dirY * 10]];
          const stemLen = lerp(sy * 0.58, 52 + si * 12, clamp(curlProg)) + quiver * 12;
          const baseAng = (dirY > 0 ? Math.PI * 0.5 : -Math.PI * 0.5) + curlDir * (0.16 + si * 0.09) + quiver * 0.14;
          const s1x = ax + Math.cos(baseAng) * stemLen * 0.55;
          const s1y = ay + Math.sin(baseAng) * stemLen * 0.55;
          let cx = ax + Math.cos(baseAng) * stemLen;
          let cy = ay + Math.sin(baseAng) * stemLen;
          pts.push([s1x, s1y], [cx, cy]);

          const turns = lerp(0.25, 1.22 + (si % 2) * 0.16, clamp(curlProg));
          const steps = 14;
          let ang = baseAng;
          const rStart = 24 + si * 4.0;
          const rEnd = 8.5 + si * 1.4;
          for (let k = 1; k <= steps; k++) {
            const u = k / steps;
            const dAng = (turns * Math.PI * 2 * curlDir) / steps;
            ang += dAng;
            const stepLen = lerp(rStart, rEnd, u) * Math.abs(dAng);
            cx += Math.cos(ang) * stepLen;
            cy += Math.sin(ang) * stepLen;
            pts.push([cx, cy]);
          }
          let d = `M${p(...pts[0])}`;
          for (let i = 1; i < pts.length - 1; i++) {
            const mx = (pts[i][0] + pts[i + 1][0]) * 0.5;
            const my = (pts[i][1] + pts[i + 1][1]) * 0.5;
            d += ` Q${p(...pts[i])} ${p(mx, my)}`;
          }
          d += ` L${p(...pts[pts.length - 1])}`;

          const hiPts = pts.slice(3, pts.length - 1);
          let hd = `M${p(...hiPts[0])}`;
          for (let i = 1; i < hiPts.length - 1; i++) {
            const mx = (hiPts[i][0] + hiPts[i + 1][0]) * 0.5;
            const my = (hiPts[i][1] + hiPts[i + 1][1]) * 0.5;
            hd += ` Q${p(...hiPts[i])} ${p(mx, my)}`;
          }
          hd += ` L${p(...hiPts[hiPts.length - 1])}`;

          return `<path d="${d}" fill="none" stroke="${TIE_PAL.ink}" stroke-width="${r1(sw + 2.2)}" stroke-linecap="round" opacity="0.900"/>`
            + `<path d="${d}" fill="none" stroke="${col}" stroke-width="${r1(sw)}" stroke-linecap="round"/>`
            + `<path d="${hd}" fill="none" stroke="#c8f2e0" stroke-width="1.8" opacity="0.860" stroke-linecap="round"/>`;
        };
        threadsSvg += drawOpenSpiral(bx, yT, 1, b.dir) + drawOpenSpiral(bx, yB, -1, -b.dir);
      }
    }
  }

  const tvWash = `<rect x="-240" y="-240" width="1560" height="2400" fill="url(#${gTv})" style="mix-blend-mode:screen"/>`;
  return defs + `<g transform="rotate(-5 540 960)">${silkSvg}${bladeSvg}${threadsSvg}</g>` + tvWash;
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

// ---------------------------------------------------------------- SHOT 21 B: HUG (k7-body — arms round, fists on wrists, press down 60 px, scream)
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
    s: lerp(1.02, 1.07, sm(0, dur, s)),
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

  // Scissors slide past cleanly at the right on the carpet, y 1500 to 1800
  const slideU = clamp((s - tp) / Math.max(0.5, dur - tp)) ** 1.35;
  const scisX = lerp(765, 1190, slideU);
  const scisY = lerp(1500, 1800, slideU);
  const scisRot = lerp(22, 52, slideU);
  const scisSvg = PR.scissors({ x: scisX, y: scisY, len: 215, rot: scisRot, open: 0.18, flip: true, light }).svg;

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
