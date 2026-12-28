// The Green Ribbon: SHOTS 31-34 (grabbing his throat, the fallen loop & dead eyes, hands out of the dark, k9-last & cut to black).
// ============================== USAGE ==============================
//   board.mjs calls draw(shot, t, x) -> svg body (set, people, light). HAS = [31, 32, 33, 34].
//   x = board kit: s, d, t0, t1, framing, f0, f1, talk(id, t), at(id), voEnd(id), mark(name, i), marks(name), finish.
//   All times come from timing.json through x; no board time or shot length is typed here.
// ===================================================================
import * as GR from "./legend-gr-look.mjs";
import * as RM from "./legend-gr-room.mjs";
import * as PR from "./legend-gr-props.mjs";
import { nell, nellHead } from "./legend-gr-nell.mjs";
import { drawTieAndHead, TIE_PAL } from "./legend-gr-jack-tie.mjs";

const { clamp, lerp, sm, r1, line, fill, curve } = GR;
const r3 = (n) => Math.round(n * 1000) / 1000;

const tvFlicker = (t) => 0.85 + 0.08 * Math.sin(t * 27.3 + 0.4) + 0.05 * Math.sin(t * 59.1 + 1.9) + 0.02 * Math.sin(t * 103.7);
const pendulum = (dt, freq = 1.65, decay = 2.75) => (dt <= 0 ? 0 : Math.exp(-dt * decay) * Math.sin(dt * Math.PI * 2 * freq));
const shake = (s, a, px = 8, len = 0.24) => {
  const q = s < a ? 0 : clamp(1 - (s - a) / len) ** 1.5;
  return [q * px * Math.sin((s - a) * 95 + 1), q * px * 0.8 * Math.cos((s - a) * 81)];
};
const T = (cx, cy, sc, g, ox = 540, oy = 960, r = 0) =>
  `<g transform="translate(${r1(ox)} ${r1(oy)})${r ? ` rotate(${r1(r)})` : ""} scale(${r3(sc)}) translate(${r1(-cx)} ${r1(-cy)})">${g}</g>`;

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

// Replace dotted chair-back TV rim (view chairNear) with one clean 10 px band + soft inner edge (from legend-gr-scene-t.mjs)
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

const roomChairNear = (R, tvA) => R.back + cleanChairWingRim(R.mid ?? "", tvA) + (R.tv ?? "") + (R.chairFront ?? "");
const roomAll = (R) => R.back + (R.mid ?? "") + (R.tv ?? "") + (R.chairFront ?? "");

// ---------------------------------------------------------------- SHOT 31: AIR (grab31, breath31; tip 12 -> 2; both fists to throat)
function drawShot31(t, x, s, at) {
  const g0 = at("grab31");
  const br0 = at("breath31");
  const tvA = tvFlicker(t);
  const R = RM.room("chairNear", { t });
  const light = { from: R.at.tvLight.from, a: tvA };

  // Reach spans ~10 frames (0..br0+0.14s) so hand step stays <48 px/frame; elbows stay close to torso throughout
  const reachEnd = br0 + 0.14;
  const reach = sm(0, reachEnd, s);
  const hold = sm(reachEnd, x.d, s);
  const lift = sm(g0, br0 + 0.24, s);
  const breath = clamp(0.18 + 0.82 * sm(g0, br0 + 0.18, s) - 0.18 * sm(br0 + 0.5, x.d, s));
  const heave = Math.sin(clamp((s - br0) / Math.max(0.2, x.d - br0)) * Math.PI) * 5;

  // Head follows ~0.28 s behind body grab: pulls upright from slipped state (slip -> 0 closes collar gap cleanly)
  const headUp = sm(g0 + 0.08, br0 + 0.34, s);
  const rawSlip = lerp(0.28, 0, headUp);
  const slip = rawSlip < 0.005 ? 0 : rawSlip;
  const jy = 1690 - 30 * lift - heave;
  const jitterX = hold * 2.5 * Math.sin(s * 34);
  const jitterY = hold * 2.0 * Math.cos(s * 29);

  // Both fists travel smoothly from lower chest directly onto both sides of the knot at his throat
  const knotY = 1018 - 30 * lift - heave;
  const handR = {
    at: [lerp(592, 652, reach) + jitterX, lerp(1300, knotY, reach) + jitterY],
    pose: "pull",
  };
  const handL = {
    at: [lerp(756, 726, reach) - jitterX, lerp(1320, knotY + 8, reach) - jitterY],
    pose: "pull",
  };

  const exprU = sm(g0, br0 + 0.12, s);
  const j = drawTieAndHead({
    x: 540, y: jy, k: 420, pose: "kneel", mode: "tv",
    yaw: lerp(6, 0, headUp),
    slip, torn: 0.85,
    tight: lerp(0.35, 0.95, reach),
    breath,
    handL, handR,
    light, t,
    headOpts: {
      expr: { from: "frightened", to: "screaming", u: exprU },
      pitch: lerp(0, -10, headUp),
      yaw: lerp(6, 0, headUp),
      light: -1,
    },
  });

  // Whole picture throws itself nearly level (12 -> 2 deg clockwise) with tiny damped settle + grab shake
  const tipU = sm(g0, br0 + 0.28, s);
  const rot = lerp(12, 2, tipU) - 1.1 * pendulum(s - br0 - 0.08, 1.9, 4.6);
  const [sx, sy] = shake(s, g0, 7, 0.22);
  const cam = { s: lerp(1.05, 1.1, sm(0, x.d, s)), cx: 560, cy: 980, tx: sx, ty: sy, rot, moves: true };

  if (x.finish) {
    x.finish.cam = cam;
    x.finish.tv = R.at.tv?.clipD ? [R.at.tv.clipD] : [];
    x.finish.tvFrame = [];
    x.finish.tvLight = { from: R.at.tvLight.from, a: tvA };
  }

  return wrapCam(cam, roomChairNear(R, tvA) + j.svg + (R.light ?? ""));
}

// ---------------------------------------------------------------- SHOT 32 A: OPEN (the loop on her neck falls open & slides onto carpet)
function mixPts(a, b, u) {
  return a.map((p, i) => [lerp(p[0], b[i][0], u), lerp(p[1], b[i][1], u)]);
}
function fallingLoop(u, t) {
  // Pass 1: band resting cleanly on her NECK below her chin/mouth, short cut end trailing down-left onto carpet
  const p1A = [[532, 1272], [588, 1326], [658, 1362], [728, 1378], [678, 1468], [608, 1552]];
  const p1B = [[540, 1295], [598, 1358], [672, 1408], [726, 1455], [668, 1555], [590, 1648]];
  const pass1 = mixPts(p1A, p1B, u);

  // Pass 2: at u=0 a clear tied emerald loop on her neck; u=0.48 unthreads; u=1 slides in a lush S-curve down carpet
  const p2Closed = [
    [662, 1360], [748, 1268], [858, 1276], [892, 1354], [818, 1418], [726, 1378], [798, 1465], [868, 1545], [912, 1625],
  ];
  const p2Mid = [
    [668, 1384], [748, 1352], [835, 1374], [872, 1435], [824, 1492], [794, 1536], [848, 1612], [898, 1690], [935, 1768],
  ];
  const p2Open = [
    [676, 1412], [735, 1466], [796, 1525], [842, 1588], [874, 1656], [896, 1726], [918, 1794], [942, 1852], [968, 1898],
  ];
  const pass2 = u < 0.48
    ? mixPts(p2Closed, p2Mid, sm(0, 0.48, u))
    : mixPts(p2Mid, p2Open, sm(0.48, 1, u));

  const fid = GR.uid("rs");
  const shDef = `<defs><filter id="${fid}" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="5.5"/></filter></defs>`;
  const sh1 = `<path d="${curve(pass1, false)}" fill="none" stroke="#16050a" stroke-width="58" stroke-linecap="round" opacity="0.44" transform="translate(8 14)" filter="url(#${fid})"/>`;
  const sh2 = `<path d="${curve(pass2, false)}" fill="none" stroke="#16050a" stroke-width="58" stroke-linecap="round" opacity="0.46" transform="translate(8 14)" filter="url(#${fid})"/>`;

  const r1Svg = PR.ribbonLoose({ pts: pass1, w: 56, t, ends: "notch" }).svg;
  const r2Svg = PR.ribbonLoose({ pts: pass2, w: 56, t, ends: "notch" }).svg;

  // Soft knot-pinch crease where the loop holds until u ~ 0.48
  const kOp = clamp(1 - sm(0.22, 0.56, u));
  const kx = lerp(724, 756, u), ky = lerp(1378, 1425, u);
  const knotPinch = kOp > 0.02
    ? `<g opacity="${r3(kOp)}">`
      + fill(curve([[kx - 30, ky - 24], [kx + 26, ky - 30], [kx + 36, ky + 20], [kx - 22, ky + 30]], true), "#16523c")
      + line(curve([[kx - 28, ky - 18], [kx + 4, ky - 2], [kx + 32, ky + 14]], false), "#0a2a1e", 5.5, 0.85)
      + line(curve([[kx - 20, ky + 20], [kx + 20, ky - 18]], false), "#3da87e", 3.8, 0.72)
      + line(curve([[kx - 30, ky - 24], [kx + 26, ky - 30], [kx + 36, ky + 20], [kx - 22, ky + 30]], true), GR.E.ink, 4.4, 0.92)
      + `</g>`
    : "";

  return shDef + sh1 + r1Svg + sh2 + r2Svg + knotPinch;
}

function drawShot32A(t, x, s, at) {
  const d = x.f1 - x.f0;
  const op0 = at("open32");
  const tvA = tvFlicker(t);
  const R = RM.room("carpetLow", { t });
  const light = { from: [1100, 1300], a: tvA };

  // Slow gravity acceleration as the loop gives way and slides across the carpet
  const u = Math.pow(sm(op0, d, s), 1.15);

  const headState = (q, withPast = false) => {
    const o = {
      x: 230, y: 1000, k: 900, yaw: 14, tilt: -65,
      hair: "floor", hairOver: 0.1,
      face: "dead", lids: 0, look: [300, 2300],
      ribbon: "none", ground: 1330, light, t: x.f0 + q,
    };
    if (withPast) o.past = (dt) => headState(Math.max(0, q - dt), false);
    return o;
  };
  const h = nellHead(headState(s, true));

  const cam = { s: lerp(1, 1.04, sm(0, d, s)), cx: 640, cy: 1280, rot: lerp(2, 3, sm(0, d, s)), moves: true };
  if (x.finish) {
    x.finish.cam = cam;
    x.finish.tv = [];
    x.finish.tvFrame = [];
    x.finish.tvLight = { from: [1120, 760], a: tvA * 0.9 };
  }

  const scene = T(540, 1150, 1.25, roomAll(R)) + h.back + h.front + fallingLoop(u, t) + (R.light ?? "");
  return wrapCam(cam, scene);
}

// ---------------------------------------------------------------- SHOT 32 B: EYES (dead stare, running snow light, dark fingers & sliding knot)
function snowLinesOverEyes(s, tvA) {
  // Exact measured glossy eye positions in s32b framing: crisp bright snow bands glide across both wide-open dead eyes
  const eyes = [[668, 762, 128, 76], [396, 1122, 128, 76]];
  const phase = (s * 1.55) % 1;
  const fid = GR.uid("snf");
  const fidW = GR.uid("snw");
  let out = `<defs>`
    + `<filter id="${fid}" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="1.8"/></filter>`
    + `<filter id="${fidW}" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="6.0"/></filter>`
    + `</defs>`;

  for (const [cx, cy, rx, ry] of eyes) {
    const cid = GR.uid("ec");
    const clip = `<clipPath id="${cid}"><ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" transform="rotate(-67 ${cx} ${cy})"/></clipPath>`;
    let bars = "";
    for (let i = 0; i < 6; i++) {
      const p = (phase + i / 6) % 1;
      const off = lerp(-155, 155, p);
      const w = i % 2 === 0 ? 22 : 11;
      const op = clamp((0.58 + 0.28 * Math.sin(s * 23 + i * 2.1)) * tvA * Math.sin(p * Math.PI));
      bars += `<rect x="${cx - 180}" y="${r1(cy + off - w * 0.5)}" width="360" height="${w}" fill="${i % 2 === 0 ? "#eef6ff" : "#9cc8ff"}" opacity="${r3(op)}"/>`;
    }
    out += `<defs>${clip}</defs><g clip-path="url(#${cid})" style="mix-blend-mode:screen" filter="url(#${fid})"><g transform="rotate(-24 ${cx} ${cy})">${bars}</g></g>`;
  }

  // Shimmering snow scan wave drifting down across her eyes & pale skin (never stops)
  const swY = lerp(460, 1380, (s * 0.95) % 1);
  out += `<g style="mix-blend-mode:screen" opacity="${r3(clamp(0.28 * tvA))}" filter="url(#${fidW})">`
    + `<rect x="20" y="${r1(swY)}" width="1040" height="46" fill="#a8cffc" transform="rotate(-16 540 ${r1(swY)})"/>`
    + `<rect x="20" y="${r1(swY + 72)}" width="1040" height="22" fill="#eef6ff" transform="rotate(-16 540 ${r1(swY + 72)})"/>`
    + `</g>`;
  return out;
}

// Foreground dark wet fingers & frayed green knot sliding through at the lower edge (y 1490..1980, clear of eyes & mouth)
function fgSlidingKnotAndFingers(u, s, tvA) {
  const slipX = lerp(435, 605, u) + 3 * Math.sin(s * 24);
  const slipY = lerp(1585, 1675, u) + 2 * Math.cos(s * 19);
  const rimOp = clamp(0.82 * tvA);

  // Torn green silk band + large knot + snapping/stretching threads sliding through
  const bandPts = [[slipX - 420, slipY - 46], [slipX - 165, slipY - 18], [slipX, slipY], [slipX + 195, slipY + 14], [slipX + 460, slipY + 56]];
  const tieBlade = curve([
    [slipX - 48, slipY + 30], [slipX + 52, slipY + 26], [slipX + 84, slipY + 320], [slipX - 66, slipY + 320],
  ], true);
  const knotPoly = curve([
    [slipX - 68, slipY - 54], [slipX + 68, slipY - 48], [slipX + 56, slipY + 54], [slipX - 54, slipY + 56],
  ], true);

  let threads = "";
  const thData = [[-44, 48, -28, 128], [-16, 54, -4, 152], [14, 52, 32, 144], [42, 46, 62, 118]];
  for (let i = 0; i < thData.length; i++) {
    const [ax, ay, bx, by] = thData[i];
    const stretch = 1 + 0.4 * u + 0.08 * Math.sin(s * 22 + i);
    const d = `M${r1(slipX + ax)},${r1(slipY + ay)}Q${r1(slipX + (ax + bx) * 0.5 + 10)},${r1(slipY + (ay + by) * 0.5 * stretch)} ${r1(slipX + bx)},${r1(slipY + by * stretch)}`;
    threads += line(d, TIE_PAL.ink, 6.4, 0.96) + line(d, "#48ad8b", 3.4, 0.96);
  }

  const tieSvg = `<g>`
    + line(curve(bandPts, false), TIE_PAL.ink, 74, 0.96)
    + line(curve(bandPts, false), TIE_PAL.deep, 62, 1)
    + line(curve(bandPts, false), TIE_PAL.lit, 30, 0.72)
    + line(curve(bandPts, false), "#a9c8f5", 6, rimOp * 0.55)
    + fill(tieBlade, TIE_PAL.shd) + line(tieBlade, TIE_PAL.ink, 5.5, 0.96)
    + threads
    + fill(knotPoly, TIE_PAL.lit)
    + line(curve([[slipX - 52, slipY - 40], [slipX + 50, slipY - 34]], false), "#a9c8f5", 6, rimOp)
    + line(curve([[slipX - 38, slipY + 12], [slipX + 36, slipY - 8]], false), TIE_PAL.deep, 5, 0.75)
    + line(knotPoly, TIE_PAL.ink, 6, 0.98)
    + `</g>`;

  // Two dark foreground hands gripping from below: each is ONE continuous outline from thumb to wrist, no wrist joint line
  const hxR = 385 + 16 * u, hyR = 1625 + 18 * u;
  const handRight = curve([
    [hxR - 270, 1995], [hxR - 150, hyR + 36], [hxR - 60, hyR - 78], [hxR + 22, hyR - 94],
    [hxR + 76, hyR - 60], [hxR + 60, hyR - 14], [hxR + 106, hyR - 24], [hxR + 128, hyR + 20],
    [hxR + 90, hyR + 58], [hxR + 112, hyR + 96], [hxR + 60, hyR + 130], [hxR - 12, hyR + 156], [hxR - 86, 1995],
  ], true);
  const hxL = 705 + 22 * u, hyL = 1642 + 20 * u;
  const handLeft = curve([
    [hxL + 285, 1995], [hxL + 158, hyL + 26], [hxL + 66, hyL - 84], [hxL - 24, hyL - 100],
    [hxL - 82, hyL - 62], [hxL - 64, hyL - 16], [hxL - 112, hyL - 22], [hxL - 130, hyL + 24],
    [hxL - 88, hyL + 62], [hxL - 108, hyL + 100], [hxL - 54, hyL + 136], [hxL + 18, hyL + 164], [hxL + 102, 1995],
  ], true);

  const skinDark = "#261921", skinMid = "#3b2732", rim = "#a9c8f5";
  const ring = `<ellipse cx="${r1(hxL - 62)}" cy="${r1(hyL + 30)}" rx="18" ry="11" transform="rotate(-22 ${r1(hxL - 62)} ${r1(hyL + 30)})" fill="#d8a446" stroke="${GR.E.ink}" stroke-width="3.6"/>`
    + `<ellipse cx="${r1(hxL - 60)}" cy="${r1(hyL + 26)}" rx="7" ry="3.5" fill="#fae298" opacity="0.95"/>`;

  const handsSvg = `<g>`
    + fill(handRight, skinDark)
    + line(curve([[hxR - 54, hyR - 72], [hxR + 22, hyR - 88], [hxR + 70, hyR - 54]], false), rim, 6, rimOp)
    + line(curve([[hxR + 58, hyR - 12], [hxR + 106, hyR - 16]], false), skinMid, 6, 0.9)
    + line(curve([[hxR + 78, hyR + 26], [hxR + 120, hyR + 22]], false), rim, 3.5, rimOp * 0.6)
    + line(handRight, GR.E.ink, 6.5, 0.98)
    + fill(handLeft, skinDark)
    + line(curve([[hxL + 62, hyL - 78], [hxL - 22, hyL - 94], [hxL - 76, hyL - 56]], false), rim, 6, rimOp)
    + line(curve([[hxL - 60, hyL - 14], [hxL - 110, hyL - 16]], false), skinMid, 6, 0.9)
    + line(curve([[hxL - 80, hyL + 26], [hxL - 122, hyL + 24]], false), rim, 3.5, rimOp * 0.6)
    + ring
    + line(handLeft, GR.E.ink, 6.5, 0.98)
    + `</g>`;

  return tieSvg + handsSvg;
}

function drawShot32B(t, x, s, at) {
  const d = x.f1 - x.f0;
  const tvA = tvFlicker(t);
  const R = RM.room("carpetLow", { t });
  const light = { from: [1100, 1300], a: tvA };

  const h = nellHead({
    x: 540, y: 900, k: 1250, yaw: 8, tilt: -67,
    hair: "floor", hairOver: 0.1,
    face: "dead", lids: 0, look: [300, 2300],
    ribbon: "none", ground: 1330, light, t,
  });

  const u = sm(0, d, s);
  const cam = { s: lerp(1, 1.06, u), cx: 530, cy: 960, rot: lerp(3, 4, u), moves: true };
  if (x.finish) {
    x.finish.cam = cam;
    x.finish.tv = [];
    x.finish.tvFrame = [];
    x.finish.tvLight = { from: [1100, 900], a: tvA };
  }

  const scene = T(540, 1150, 1.25, roomAll(R))
    + h.back + h.front
    + snowLinesOverEyes(s, tvA)
    + fgSlidingKnotAndFingers(u, s, tvA)
    + (R.light ?? "");
  return wrapCam(cam, scene);
}

// ---------------------------------------------------------------- SHOT 33: HANDS ("Nell?", head slips .2->.4, nothing of her before hands33)
function drawShot33(t, x, s, at) {
  const h0 = at("hands33");
  const tvA = tvFlicker(t);
  const R = RM.room("chairNear", { t });
  const light = { from: R.at.tvLight.from, a: tvA };

  // His head is ALREADY falling on frame 0 (slip .2 -> .4), then caught slightly when her hands take his collar
  const fallU = sm(0, h0 + 0.25, s);
  const catchU = sm(h0 + 0.35, x.d, s);
  const slip = lerp(0.2, 0.4, fallU) - 0.08 * catchU;
  const talkL24 = x.talk("L24", t);
  const breath = 0.32 + 0.22 * Math.sin(s * 4.8);

  const j = drawTieAndHead({
    x: 545, y: 1500 + 8 * fallU, k: 400, pose: "floor", mode: "tv",
    yaw: lerp(-4, 6, sm(0, x.d, s)),
    slip, torn: 0.95, tight: 0.35 + 0.25 * catchU,
    breath, light, t,
    headOpts: {
      expr: "frightened",
      talk: talkL24,
      pitch: lerp(-6, -12, sm(h0, x.d, s)),
      yaw: lerp(-4, 6, sm(0, x.d, s)),
      light: -1,
    },
  });

  // NOTHING of Nell is visible before hands33; then white hands emerge from the dark behind him, and ONLY THEN her headless body rises out of black
  let nellBack = "", nellHands = "";
  if (s >= h0) {
    const handA = sm(h0, h0 + 0.16, s);
    const litU = sm(h0 + 0.22, h0 + 0.78, s);
    const bodyA = sm(h0 + 0.16, h0 + 0.34, s);
    const nellState = (q, withPast = false) => {
      const rq = sm(h0, h0 + 0.38, q);
      const bq = sm(h0 + 0.22, h0 + 0.78, q);
      const hp = rq < 0.52 ? "open" : "pull";
      const o = {
        x: 540, y: lerp(1932, 1900, bq), k: 330, pose: "hug",
        lean: lerp(-1, 2, rq),
        handL: { at: [lerp(742, 676, rq), lerp(972, 1022, rq)], pose: hp },
        handR: { at: [lerp(348, 416, rq), lerp(972, 1022, rq)], pose: hp },
        head: "off", light, t: x.t0 + q,
      };
      if (withPast) o.past = (dt) => nellState(Math.max(h0, q - dt), false);
      return o;
    };
    const n = nell(nellState(s, true));
    if (bodyA > 0.005) {
      if (litU < 0.99) {
        const fid = GR.uid("nb");
        const sl = r3(lerp(0.06, 1, litU));
        nellBack = `<defs><filter id="${fid}"><feComponentTransfer>`
          + `<feFuncR type="linear" slope="${sl}"/><feFuncG type="linear" slope="${sl}"/><feFuncB type="linear" slope="${sl}"/>`
          + `</feComponentTransfer></filter></defs>`
          + `<g opacity="${r3(bodyA)}" filter="url(#${fid})">${n.back}${n.front}</g>`;
      } else {
        nellBack = n.back + n.front;
      }
    }
    if (handA > 0.005) {
      // Clip stray upper-arm highlight slivers inside n.hands until the body emerges into the light
      if (litU < 0.75) {
        const cid = GR.uid("hc");
        nellHands = `<defs><clipPath id="${cid}"><rect x="180" y="948" width="720" height="420"/></clipPath></defs>`
          + `<g clip-path="url(#${cid})" opacity="${r3(handA)}">${n.hands}</g>`;
      } else {
        nellHands = `<g opacity="${r3(handA)}">${n.hands}</g>`;
      }
    }
  }

  // Whole picture tips 4 -> 9 clockwise with his slipping head
  const rot = lerp(4, 9, sm(0, h0 + 0.48, s)) - 0.5 * catchU;
  const cam = { s: lerp(1, 1.06, sm(0, x.d, s)), cx: 545, cy: 960, rot, moves: true };

  if (x.finish) {
    x.finish.cam = cam;
    x.finish.tv = R.at.tv?.clipD ? [R.at.tv.clipD] : [];
    x.finish.tvFrame = [];
    x.finish.tvLight = { from: R.at.tvLight.from, a: tvA };
  }

  return wrapCam(cam, roomChairNear(R, tvA) + nellBack + j.svg + nellHands + (R.light ?? ""));
}

// ---------------------------------------------------------------- SHOT 34: LAST (k9-last, two pulls, ONE-FRAME eye snap, BLACK at black)
function drawShot34(t, x, s, at) {
  const blackT = x.mark("black");
  if (t >= blackT - 1e-6 || x.framing === "BLACK") {
    if (x.finish) {
      x.finish.cam = null;
      x.finish.tv = [];
      x.finish.tvFrame = [];
      x.finish.tvLight = null;
    }
    return `<rect x="-300" y="-300" width="1680" height="2520" fill="#000"/>`;
  }

  const dA = (x.f1 ?? blackT) - x.f0;
  const p0 = at("pull34", 0);
  const p1 = at("pull34", 1);
  const ey = at("eyes34");
  const tvA = tvFlicker(t);
  const R = RM.room("whole", { t });
  const light = { from: [1100, 1300], a: tvA };

  // Two pulls: he is dragged back 30 px each time; head lags ~0.28 s behind body
  const u1 = sm(p0, p0 + 0.48, s);
  const u2 = sm(p1, p1 + 0.50, s);
  const drag = u1 + u2;
  const dragLate = sm(p0 + 0.28, p0 + 0.76, s) + sm(p1 + 0.24, p1 + 0.72, s);
  const lag = clamp(drag - dragLate, 0, 1);

  // Nell's headless body behind him, collar empty, pulling both ends of his knot
  const nellState = (q, withPast = false) => {
    const q1 = sm(p0, p0 + 0.48, q), q2 = sm(p1, p1 + 0.50, q), dq = q1 + q2;
    const spread = 8 * (q1 * 0.65 + q2 * 0.75);
    const o = {
      x: 490 - 3 * dq, y: 1500 - 18 * dq, k: 190, pose: "hug",
      lean: -1 - 4.5 * q1 - 4.5 * q2,
      handL: { at: [562 + spread - 4 * dq, 912 - 30 * dq], pose: "pull" },
      handR: { at: [452 - spread - 4 * dq, 912 - 30 * dq], pose: "pull" },
      head: "off", light, t: x.f0 + q,
    };
    if (withPast) o.past = (dt) => nellState(Math.max(0, q - dt), false);
    return o;
  };
  const n = nell(nellState(s, true));

  // Jack dragged back 30 px each pull (constant k=225 keeps collar/knot locked to her hands), legs slide with him
  const jx = 505 - 4 * drag;
  const jy = 1234 - 30 * drag;
  const rawSlip = lerp(0.18, 0, sm(p0, p0 + 0.42, s));
  const slip = rawSlip < 0.005 ? 0 : rawSlip;
  const j = drawTieAndHead({
    x: jx, y: jy, k: 225, pose: "floor", mode: "tv",
    yaw: 14, slip, torn: 0.95,
    tight: clamp(0.45 + 0.3 * u1 + 0.25 * u2),
    breath: 0.35 + 0.35 * Math.sin(s * 5.2),
    // Hands on his chest below the knot (not on the knot), elbows close to body
    handR: { at: [458 - 4 * drag, 1005 - 30 * drag], pose: "pull" },
    handL: { at: [560 - 4 * drag, 1008 - 30 * drag], pose: "pull" },
    light, t,
    headOpts: {
      expr: { from: "frightened", to: "screaming", u: 0.42 * u2 },
      yaw: 14,
      pitch: -14 - 8 * lag - 4 * u2,
      light: -1,
    },
  });

  // Nell's head in front on the carpet (ONE head only): dead -> looking up at him in ONE PICTURE at eyes34; L25 on her lips
  const headState = (q, withPast = false) => {
    const dq = sm(p0, p0 + 0.48, q) + sm(p1, p1 + 0.50, q);
    const aw = q >= ey;
    const o = {
      x: 430, y: 1570, k: 400, yaw: 30, tilt: -70,
      hair: "floor", hairOver: 0.1,
      face: aw ? "tender" : "dead",
      lids: 0,
      look: aw ? [680 - 4 * dq, 400 - 30 * dq] : [80, 2400],
      talk: aw ? x.talk("L25", x.f0 + q) : 0,
      ribbon: "none", ground: 1700, light, t: x.f0 + q,
    };
    if (withPast) o.past = (dt) => headState(Math.max(0, q - dt), false);
    return o;
  };
  const h = nellHead(headState(s, true));

  // Room levels from 9 -> 0 on the first pull; pull shakes + slow push
  const rot = lerp(9, 0, sm(p0, p0 + 0.55, s));
  const [sx1, sy1] = shake(s, p0, 5, 0.20);
  const [sx2, sy2] = shake(s, p1, 7, 0.22);
  const cam = {
    s: lerp(1, 1.07, sm(0, dA, s)), cx: 500, cy: 1020,
    tx: sx1 + sx2, ty: sy1 + sy2, rot, moves: true,
  };

  if (x.finish) {
    x.finish.cam = cam;
    x.finish.tv = [];
    x.finish.tvFrame = [];
    x.finish.tvLight = { from: [925, 850], a: tvA };
  }

  const roomBg = T(320, 640, 2.2, R.back + (R.mid ?? ""), 400, 800) + T(1000, 640, 1.7, R.tv ?? "", 960, 960);
  const scene = roomBg + n.back + n.front + j.svg + n.hands + h.back + h.front + T(1000, 640, 1.7, R.light ?? "", 960, 960);
  return wrapCam(cam, scene);
}

// ---------------------------------------------------------------- board entry
export const HAS = [31, 32, 33, 34];

export function draw(shot, t, x) {
  const f0 = x.f0 ?? x.t0;
  const f1 = x.f1 ?? x.t1;
  const kit = { ...x, f0, f1 };
  const s = t - f0;
  const at = (name, i = 0) => x.mark(name, i) - f0;
  if (shot === 31) return drawShot31(t, kit, s, at);
  if (shot === 32) return (x.framing === "B" ? drawShot32B : drawShot32A)(t, kit, s, at);
  if (shot === 33) return drawShot33(t, kit, s, at);
  if (shot === 34) return drawShot34(t, kit, s, at);
  throw new Error(`legend-gr-scene-h: no picture for shot ${shot}`);
}
