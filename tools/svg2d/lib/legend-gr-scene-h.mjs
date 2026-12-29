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
import { drawTieAndHead } from "./legend-gr-jack-tie.mjs";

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

// Foreshorten Jack's upright forearms along their axis while keeping elbows pinned in the rolled cuffs and fists unscaled
function lowerArmsSvg(handsSvg, dyPx, dxRPx, dxLPx, sc = 0.42) {
  if (Math.abs(dyPx) < 0.2 && Math.abs(dxRPx) < 0.2 && Math.abs(dxLPx) < 0.2) return handsSvg;
  const shifts = [[dxRPx, dyPx], [dxLPx, dyPx]];
  let idx = 0;
  return handsSvg.replace(
    /<g transform="translate\(([^,]+),([^)]+)\) rotate\(([^)]+)\) scale\(([^)]+)\)">([\s\S]*?)<\/g>/g,
    (full, txS, tyS, rotS, scS, inner) => {
      const sh = shifts[idx++];
      if (!sh) return full;
      const dtx = sh[0] / sc, dty = sh[1] / sc;
      const tx = parseFloat(txS) + dtx, ty = parseFloat(tyS) + dty;
      const rad = (parseFloat(rotS) * Math.PI) / 180;
      const sx = parseFloat(scS.split(/\s+/)[0]) || 1;
      const c = Math.cos(rad), sn = Math.sin(rad);
      const invX = sx * (c * -dtx + sn * -dty);
      const invY = -sn * -dtx + c * -dty;
      // Find elbow-end minimum local Y from the arm+hand outline path
      const firstD = inner.match(/d="([^"]+)"/)?.[1] ?? "";
      let minY = -800;
      const ys = [...firstD.matchAll(/(-?\d+(?:\.\d+)?)[, ](-?\d+(?:\.\d+)?)/g)].map((m) => parseFloat(m[2]));
      if (ys.length) minY = Math.min(-200, ...ys);
      const mapped = inner.replace(/d="([^"]+)"/g, (_, d) => {
        const out = d.replace(/(-?\d+(?:\.\d+)?)([, ])(-?\d+(?:\.\d+)?)/g, (__, xs, sep, ys2) => {
          const x = parseFloat(xs), y = parseFloat(ys2);
          if (y >= 0) return `${xs}${sep}${ys2}`;
          const u = clamp(y / minY, 0, 1);
          return `${r1(x + u * invX)}${sep}${r1(y + u * invY)}`;
        });
        return `d="${out}"`;
      });
      return `<g transform="translate(${r1(tx)},${r1(ty)}) rotate(${rotS}) scale(${scS})">${mapped}</g>`;
    },
  );
}

// ---------------------------------------------------------------- SHOT 31: AIR (grab31, breath31; tip 12 -> 2; both fists to throat)
function drawShot31(t, x, s, at) {
  const g0 = at("grab31");
  const br0 = at("breath31");
  const tvA = tvFlicker(t);
  const R = RM.room("chairNear", { t });
  const light = { from: R.at.tvLight.from, a: tvA };

  // Fists start 260 px lower with upright forearms & elbows at the belt, rising to left & right of knot in ~4-5 frames (g0..br0)
  const reachLin = clamp((s - g0) / Math.max(0.133, br0 - g0));
  const reach = lerp(reachLin, sm(g0, br0, s), 0.2);
  const hold = sm(br0, x.d, s);
  const lift = sm(g0, br0 + 0.24, s);
  const breath = clamp(0.22 + 0.36 * sm(g0, br0 + 0.18, s) - 0.1 * sm(br0 + 0.5, x.d, s));
  const heave = Math.sin(clamp((s - br0) / Math.max(0.2, x.d - br0)) * Math.PI) * 5;

  // Head sits cleanly on the neck from the very first picture (slip = 0, no collar gap)
  const jy = 1690 - 30 * lift - heave;
  const jitterX = hold * 2.5 * Math.sin(s * 34);
  const jitterY = hold * 2.0 * Math.cos(s * 29);

  // End pose: fists LEFT AND RIGHT of the knot (~50 px clear on both sides around knot at x=813), upright forearms, elbows at belt
  const knotY = 1016 - 30 * lift - heave;
  const handR = {
    at: [685 + jitterX, knotY + 10 + jitterY],
    pose: "pull",
    dir: lerp(-86, -98, reach),
  };
  const handL = {
    at: [940 - jitterX, knotY + 20 - jitterY],
    pose: "pull",
    dir: lerp(-94, -82, reach),
  };

  const exprU = sm(g0, br0 + 0.12, s);
  const j = drawTieAndHead({
    x: 540, y: jy, k: 420, pose: "kneel", mode: "tv",
    yaw: 0,
    slip: 0, torn: 0.85,
    tight: lerp(0.35, 0.95, reach),
    breath,
    handL, handR,
    light, t,
    headOpts: {
      expr: { from: "frightened", to: "screaming", u: exprU },
      pitch: lerp(-4, -10, sm(g0, br0 + 0.24, s)),
      yaw: 0,
      light: -1,
    },
  });
  const dyArms = 260 * (1 - reach);
  const jSvg = dyArms > 0.2 && j.handsSvg
    ? j.svg.replace(j.handsSvg, lowerArmsSvg(j.handsSvg, dyArms, -65 * (1 - reach), -35 * (1 - reach), 0.42))
    : j.svg;

  // Whole picture throws itself nearly level (12 -> 2 deg clockwise) with tiny damped settle + grab shake
  const tipU = sm(g0, br0 + 0.28, s);
  const rot = lerp(12, 2, tipU) - 1.1 * pendulum(s - br0 - 0.08, 1.9, 4.6);
  const [sx, sy] = shake(s, g0, 7, 0.22);
  const cam = { s: lerp(1.05, 1.1, sm(0, x.d, s)), cx: 560, cy: 980, tx: sx, ty: sy, rot, moves: true };

  if (x.finish) {
    x.finish.cam = cam;
    x.finish.tv = []; // his shirt stands in front of the screen
    x.finish.tvFrame = [];
    x.finish.tvLight = { from: R.at.tvLight.from, a: tvA };
  }

  return wrapCam(cam, roomChairNear(R, tvA) + jSvg + (R.light ?? ""));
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

  const r1Svg = PR.ribbonLoose({ pts: pass1, w: 58, ends: "notch", twists: 1, phase: 0.9 }).svg;
  const r2Svg = PR.ribbonLoose({ pts: pass2, w: 58, ends: "notch", twists: 1, phase: 0.9 }).svg;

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

// ---------------------------------------------------------------- SHOT 32 B: EYES (dead stare, 2 thin moving TV light bars clipped strictly to the two eyeballs)
function snowLinesOverEyes(s, tvA) {
  // Exact eye shapes and nested transforms from nellHead(x:540, y:900, k:1250, yaw:8, tilt:-67, lids:0)
  const eyeD = "M-132 30 C-87 -79.167 47 -105.167 132 -13C74 100.833 -21 80.833 -91 42 Q-117 33 -132 30Z";
  // Second eye is horizontally mirrored (scale -1.074 1.09), so its bar angle is negated to stay parallel in screen space
  const eyeDefs = [
    { tr: "translate(245.9,-44) rotate(-1.4) scale(0.952 1.085)", ang: 52 },
    { tr: "translate(-172.3,-43.8) rotate(0.2) scale(-1.074 1.09)", ang: -52 },
  ];
  const fid = GR.uid("snf");
  let inner = `<defs><filter id="${fid}" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="1.1"/></filter></defs>`;

  for (let e = 0; e < eyeDefs.length; e++) {
    const cid = GR.uid("ec");
    const p1 = (s * 0.95 + e * 0.14) % 1;
    const p2 = (s * 0.95 + 0.34 + e * 0.14) % 1;
    const y1 = lerp(-76, 76, p1);
    const y2 = lerp(-76, 76, p2);
    const op1 = clamp((0.86 + 0.12 * Math.sin(s * 23 + e)) * tvA * (0.55 + 0.45 * Math.sin(p1 * Math.PI)));
    const op2 = clamp((0.76 + 0.14 * Math.sin(s * 19 + 1.4 + e)) * tvA * (0.55 + 0.45 * Math.sin(p2 * Math.PI)));
    // Clip sits outside the blur so zero glow leaks onto eyelids, nose, lips or forehead
    const bars = `<g transform="rotate(${eyeDefs[e].ang})" filter="url(#${fid})">`
      + `<rect x="-200" y="${r1(y1 - 3.6)}" width="400" height="7.2" fill="#ffffff" opacity="${r3(op1)}"/>`
      + `<rect x="-200" y="${r1(y2 - 2.1)}" width="400" height="4.2" fill="#d8eeff" opacity="${r3(op2)}"/>`
      + `</g>`;
    inner += `<g transform="${eyeDefs[e].tr}">`
      + `<defs><clipPath id="${cid}"><path d="${eyeD}"/></clipPath></defs>`
      + `<g clip-path="url(#${cid})">${bars}</g>`
      + `</g>`;
  }

  return `<g transform="translate(540 900) scale(1.25)"><g transform="rotate(-67)">${inner}</g></g>`;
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

  // NOTHING of Nell is visible before hands33; from the first picture of hands33, hands AND forearms up to the elbow
  // emerge out of the dark together, and her body behind them comes up to light over 0.4 s with sleeves joined at every step.
  let nellBack = "", nellHands = "";
  if (s >= h0) {
    const bodyLit = sm(h0 + 0.12, h0 + 0.55, s);
    const nellState = (q, withPast = false) => {
      const rq = sm(h0, h0 + 0.38, q);
      const bq = sm(h0, h0 + 0.40, q);
      const hp = rq < 0.52 ? "open" : "pull";
      const o = {
        x: 540, y: lerp(1928, 1900, bq), k: 330, pose: "hug",
        lean: lerp(-1, 2, rq),
        handL: { at: [lerp(790, 676, rq), lerp(930, 1022, rq)], pose: hp },
        handR: { at: [lerp(300, 416, rq), lerp(930, 1022, rq)], pose: hp },
        head: "off", light, t: x.t0 + q,
      };
      if (withPast) o.past = (dt) => nellState(Math.max(h0, q - dt), false);
      return o;
    };
    const n = nell(nellState(s, true));
    // The pale hands are there at once; body and sleeves stand behind them as a black shape that comes up to light a moment later
    const fid = GR.uid("nb"), sl = r3(lerp(0.05, 1, bodyLit)), op = r3(sm(h0 - 0.02, h0 + 0.12, s));
    const dark = (g) => (bodyLit < 0.995 ? `<g filter="url(#${fid})" opacity="${op}">${g}</g>` : g);
    nellBack = (bodyLit < 0.995 ? `<defs><filter id="${fid}"><feComponentTransfer><feFuncR type="linear" slope="${sl}"/><feFuncG type="linear" slope="${sl}"/><feFuncB type="linear" slope="${sl}"/></feComponentTransfer></filter></defs>` : "") + dark(n.back + n.front);
    nellHands = n.hands.replace(/<g transform="[^"]+">[\s\S]*?<\/g>/g, (blk) => (/#da8c83|#70454c/.test(blk) ? dark(blk) : blk));
  }

  // Whole picture tips 4 -> 9 clockwise with his slipping head
  const rot = lerp(4, 9, sm(0, h0 + 0.48, s)) - 0.5 * catchU;
  const cam = { s: lerp(1, 1.06, sm(0, x.d, s)), cx: 545, cy: 960, rot, moves: true };

  if (x.finish) {
    x.finish.cam = cam;
    x.finish.tv = []; // his knee stands in front of the screen: no clean cut-out here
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
