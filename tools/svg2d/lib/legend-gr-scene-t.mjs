// The Green Ribbon: SHOTS 1-3 (the thumbnail, the climbing knot & sliding face, waking to her shadow).
// ============================== USAGE ==============================
//   board.mjs calls draw(shot, t, x) -> svg body (set, people, light). HAS = [1, 2, 3].
//   x = board kit: s, d, t0, t1, talk(id, t), at(id), voEnd(id), mark(name, i), marks(name), finish.
//   All times come from timing.json through x; no board time or shot length is typed here.
// ===================================================================
import * as GR from "./legend-gr-look.mjs";
import * as RM from "./legend-gr-room.mjs";
import { nell, nellHead, nellRibbon } from "./legend-gr-nell.mjs";
import { jack } from "./legend-gr-jackbody.mjs";
import { head as jackHead } from "./legend-gr-jack2.mjs";

const { clamp, lerp, sm, r1, line, swell, fill, curve } = GR;
const r3 = (n) => Math.round(n * 1000) / 1000;

// Smooth bell pulse (0 -> 1 -> 0) and damped pendulum follow-through (swings out twice, smaller each time)
const bell = (u, a, pk, b) => (u <= a || u >= b ? 0 : u < pk ? sm(a, pk, u) : 1 - sm(pk, b, u));
const pendulum = (dt, freq = 1.65, decay = 2.75) => (dt <= 0 ? 0 : Math.exp(-dt * decay) * Math.sin(dt * Math.PI * 2 * freq));
const tvFlicker = (t) => 0.85 + 0.08 * Math.sin(t * 27.3 + 0.4) + 0.05 * Math.sin(t * 59.1 + 1.9) + 0.02 * Math.sin(t * 103.7);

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

// Jack's head sits on body.at.headAt with the measured k1-first-v2 calibration offset (-19, -29, roll +4)
const JACK_CAL = { dx: -19, dy: -29, dRoll: 4 };
// Visible TV cabinet polygon above the right chair arm (kept dark under the radial screen light)
const TV_FRAME_POLY = "M858,1208L1250,1042L1390,1048L1390,1640L1080,1640L900,1650L868,1678Z";
// Shot 1 TV cabinet mask carved cleanly above Jack's left sleeve, cuff, hand and right chair arm (no straight cut through sleeve/hand)
function tvFramePoly(br = 0) {
  const by = -4 * br;
  return `M862,1210L1250,1042L1390,1048L1390,1640L1080,1640L955,1645L948,1626L936,1609L926,${r1(1592 + by * 0.4)}L904,${r1(1563 + by)}L888,${r1(1551 + by)}L869,${r1(1546 + by)}Z`;
}

// Replace dotted chair-back TV rim (drawWingTvLight in legend-gr-room-chair.mjs:957-1028) with one clean 10 px band + soft inner edge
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
    const nx = -ty / L, ny = tx / L; // inward (left) normal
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

// Remove Jack's trouser-thigh #a9c8f5 rim crescent (local y > 0) whose pointed ends poke out beside his left hand
const stripHandThighRim = (jbFront) => jbFront.replace(/<path d="M5\d\d(?:\.\d+)?,\d+[^"]*" fill="#a9c8f5"[^>]*\/>/, "");

// Rename only locally defined ids inside an SVG fragment so mirrored chair arm keeps external sprig <use> intact
function remapLocalIds(svg, tag) {
  const local = new Set([...svg.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]));
  if (!local.size) return svg;
  const u = GR.uid(tag);
  return svg
    .replace(/\bid="([^"]+)"/g, (m, id) => (local.has(id) ? `id="${id}${u}"` : m))
    .replace(/url\(#([^)]+)\)/g, (m, id) => (local.has(id) ? `url(#${id}${u})` : m))
    .replace(/href="#([^"]+)"/g, (m, id) => (local.has(id) ? `href="#${id}${u}"` : m));
}

// Clip R.chairFront to left arm only
const leftChairArm = (chairFront) => GR.clip("M-60,1650H360V1960H-60Z", chairFront);

// Right chair arm: mirrors left arm's velvet cloth, seam, ink and damask leaves onto the measured silhouette
// (front 830,1700..1080,1920; top edge 800,1690 -> 900,1650 -> 1080,1640; bright blue rim #a9c8f5 on top)
function rightChairArm(chairFront, tvA) {
  const armPts = [
    [786, 1960], [788, 1795], [800, 1690], [900, 1650], [1080, 1640], [1120, 1640], [1120, 1960],
  ];
  const armD = curve(armPts, true);
  const topEdge = [[800, 1690], [900, 1650], [1080, 1640]];
  const topD = curve(topEdge, false);
  const gid = GR.uid("rag");
  const baseGrad = `<defs><linearGradient id="${gid}" x1="940" y1="1640" x2="940" y2="1930" gradientUnits="userSpaceOnUse">`
    + `<stop offset="0%" stop-color="#8a5220"/><stop offset="22%" stop-color="#6a3a17"/>`
    + `<stop offset="56%" stop-color="#4a2915"/><stop offset="100%" stop-color="#35190a"/>`
    + `</linearGradient></defs>`;
  const mirroredLeft = remapLocalIds(GR.clip("M-44,1672H306V1956H-44Z", chairFront), "ra");
  const rimGlow = line(topD, "#a9c8f5", 16, clamp(0.28 * tvA));
  const rimMain = swell([[804, 1690], [900, 1652], [1080, 1642]], 5.6, "#a9c8f5", clamp(0.92 * tvA));
  const rimCore = line(curve([[810, 1687], [900, 1651], [1080, 1641]], false), "#d9ebff", 2.0, clamp(0.75 * tvA));
  return baseGrad
    + fill(armD, `url(#${gid})`)
    + GR.clip(armD, `<g transform="matrix(-1.02 0.14 0 1.04 1110 -124)">${mirroredLeft}</g>` + rimGlow)
    + line(armD, GR.E.ink, 5.4, 0.96)
    + rimMain + rimCore;
}

// Fill the open dark triangle between Jack's left cuff, torso and trousers around (690, 1650) with shaded shirt
function shirtGapPatch() {
  const poly = curve([[632, 1572], [738, 1588], [750, 1668], [728, 1722], [642, 1712]], true);
  const gid = GR.uid("sg");
  const fold1 = curve([[656, 1605], [692, 1650], [722, 1694]], false);
  const fold2 = curve([[672, 1592], [712, 1640], [738, 1676]], false);
  return `<defs><linearGradient id="${gid}" x1="650" y1="1585" x2="735" y2="1715" gradientUnits="userSpaceOnUse">`
    + `<stop offset="0%" stop-color="${GR.M.shirt}"/><stop offset="62%" stop-color="${GR.M.shirtS}"/>`
    + `<stop offset="100%" stop-color="#6e5f68"/></linearGradient></defs>`
    + fill(poly, `url(#${gid})`)
    + line(fold1, "#6e5f68", 3.2, 0.45)
    + line(fold2, GR.E.ink, 1.8, 0.32)
    + line(poly, GR.E.ink, 3.0, 0.72);
}

// Strip interior hair strand ribbons & face detail clips from nellHead so the flat shadow keeps the exact silhouette (including profile nose, lips & chin) without strands
function flatHeadNoStrands(rawSvg, hex) {
  const KEEP = /fill="(?:#0b0918|#211114|#c49194|#aa7983|url\(#[^)]*-face[^)]*\))"/;
  let s = rawSvg.replace(/<path\b[^>]*\/>/g, (m) => (KEEP.test(m) ? m : ""));
  s = s.replace(/<(?:ellipse|circle|use)\b[^>]*\/>/g, "");
  s = s.replace(/<defs>[\s\S]*?<\/defs>/g, "");
  s = s.replace(/ clip-path="[^"]*"/g, "");
  s = s.replace(/(fill|stroke|stop-color)="(?!none)[^"]*"/g, `$1="${hex}"`).replace(/ (stop-|fill-|stroke-)?opacity="[^"]*"/g, "");
  for (let i = 0; i < 6; i++) s = s.replace(/<g\b[^>]*>\s*<\/g>/g, "");
  return s;
}

// ---------------------------------------------------------------- SHOT 1: KEY (k1-first-v2)
function drawShot1(t, x, s, at) {
  const pulls = x.marks("pull");
  const p0 = pulls.length ? pulls[0] - x.t0 : 0.15;
  const p1 = pulls.length > 1 ? pulls[1] - x.t0 : p0 + 1.2;
  const sw0 = at("swing1");
  const sw1 = p1 + 0.33;

  const tvA = tvFlicker(t);
  const R = RM.room("chairNear", { t });
  const light = { from: R.at.tvLight.from, a: tvA };

  // Two slow pulls ending cleanly at 0.45; breath settles to 0 at end of shot to cut seamlessly into Shot 2
  const pullAt = (q) => {
    const first = sm(p0 - 0.08, p0 + 0.42, q) * (1 - 0.58 * sm(p0 + 0.55, p1 - 0.06, q)) * 0.32;
    const second = sm(p1 - 0.06, p1 + 0.46, q) * 0.45;
    return clamp(Math.max(first, second), 0, 0.45);
  };
  const breathAt = (q) => 0.5 - 0.5 * Math.cos((q * Math.PI * 2) / Math.max(0.5, x.d));

  const handsAt = (q) => {
    const p = pullAt(q);
    const settle = 0.08 * Math.sin(q * 2.4) * sm(0, 0.25, q) * (1 - sm(x.d - 0.25, x.d, q));
    return {
      R: [306 - 24 * p - 3 * settle, 1298 - 17 * p],
      L: [602 + 25 * p + 3 * settle, 1287 - 15 * p],
    };
  };

  const jackState = (q) => {
    const p = pullAt(q), h = handsAt(q);
    return {
      x: 560, y: 1800, k: 380, pose: "chair", wear: "shirt", mode: "tv",
      breath: breathAt(q),
      tie: { on: true, pull: p, left: h.R, right: h.L },
      light, t: x.t0 + q,
    };
  };

  const p = pullAt(s);
  const jb = jack({ ...jackState(s), past: (dt) => jackState(Math.max(0, s - dt)) });
  const jhX = jb.at.headAt[0] + JACK_CAL.dx;
  const jhY = jb.at.headAt[1] + JACK_CAL.dy;
  const jhRoll = jb.at.headRoll + JACK_CAL.dRoll + 2.2 * p;
  const jh = jackHead({
    x: jhX, y: jhY, k: 443,
    yaw: 35 - 2 * p, pitch: -15 - 5 * p, roll: jhRoll,
    mode: "tv", expr: "asleep", blink: 1, light,
  });

  // Nell: body leans first with pull; head swings out ~0.33 s later twice, smaller each time.
  // Eyes look at US for the first second, then smoothly turn to Jack (never blink).
  const lookU = sm(0.95, 1.35, s);
  const nellState = (q, withPast = false) => {
    const pq = pullAt(q), h = handsAt(q);
    const sw = pendulum(q - sw0, 1.55, 2.5) * 1.0 + pendulum(q - sw1, 1.65, 2.7) * 0.72;
    const idle = Math.sin(q * 2.2) * sm(0, 0.2, q);
    const headX = 564 + 19 * sw + 3.5 * pq;
    const headY = 817 + 7 * Math.abs(sw) - 3 * pq + 2 * idle;
    const headTilt = -49 + 8.5 * sw + 1.5 * idle;
    const look = lookU > 0.01
      ? [lerp(560, 110, lookU), lerp(815, 965, lookU)]
      : null;
    const o = {
      x: 965 + 10 * pq, y: 1822, k: 335, yaw: -12 - 3.2 * pq,
      pose: "kneelPull",
      lean: 3.8 * pq + 0.7 * idle,
      handL: { at: h.L, pose: "pull" },
      handR: { at: h.R, pose: "pull", behind: true },
      head: { mode: "side", x: headX, y: headY, yaw: 2 - 4 * lookU + 2 * sw, tilt: headTilt, look },
      light, t: x.t0 + q,
    };
    if (withPast) o.past = (dt) => nellState(Math.max(0, q - dt), false);
    return o;
  };
  const nl = nell(nellState(s, true));

  // Push 1.00 -> 1.06 toward the two faces
  const cam = { s: lerp(1, 1.06, sm(0, x.d, s)), cx: 420, cy: 880, moves: true };
  if (x.finish) {
    x.finish.cam = cam;
    x.finish.tv = R.at.tv?.clipD ? [R.at.tv.clipD] : [];
    x.finish.tvFrame = [tvFramePoly(breathAt(s))];
    x.finish.tvLight = { from: R.at.tvLight.from, a: tvA };
  }

  // Layer order: room -> chair back (clean rim) -> Nell's body -> SET -> chair arms (right hides TV leg) -> Jack -> Nell's head & hands -> room light
  const scene = R.back + cleanChairWingRim(R.mid, tvA) + nl.back + nl.front + R.tv
    + leftChairArm(R.chairFront) + rightChairArm(R.chairFront, tvA)
    + jb.back + shirtGapPatch() + stripHandThighRim(jb.front) + jh.back + jh.front + jb.hands
    + nl.head + nl.hands + R.light;
  return wrapCam(cam, scene);
}

// ---------------------------------------------------------------- SHOT 2: KNOT (close on collar, knot, throat, hands; head slides in)
function throatFolds(collarR, collarL, knot, u) {
  if (u <= 0.02) return "";
  const mx = (collarR[0] + collarL[0]) * 0.5, my = (collarR[1] + collarL[1]) * 0.5 - 12 - 14 * u;
  const o = clamp(u * 0.92);
  const a1 = curve([[mx - 44, my - 10], [mx - 12, my + 6 + 6 * u], [mx + 38, my - 6]], false);
  const a2 = curve([[mx - 34, my - 26], [mx - 4, my - 11 + 5 * u], [mx + 30, my - 22]], false);
  const hi = curve([[mx - 28, my - 17], [mx - 5, my - 4 + 4 * u], [mx + 22, my - 14]], false);
  const pinch = curve([[knot[0] - 32, knot[1] - 26], [knot[0], knot[1] - 18], [knot[0] + 34, knot[1] - 26]], false);
  return swell([[mx - 44, my - 10], [mx - 12, my + 6 + 6 * u], [mx + 38, my - 6]], 4.2, GR.M.jackSkinD, o * 0.72)
    + line(a1, GR.E.ink, 1.8, o * 0.55)
    + line(a2, GR.M.jackSkinD, 2.8, o * 0.55)
    + line(hi, GR.M.jackSkinL, 2.6, o * 0.42)
    + line(pinch, GR.E.ink, 1.6, o * 0.38);
}

function ringGlint(hx, hy, strength) {
  if (strength <= 0.03) return "";
  const x = hx - 16, y = hy + 24, r = 24 * strength, s = 5.5 * strength;
  const star = `M${r1(x)} ${r1(y - r)}Q${r1(x + s * 0.4)} ${r1(y - s * 0.4)} ${r1(x + r * 0.85)} ${r1(y)}Q${r1(x + s * 0.4)} ${r1(y + s * 0.4)} ${r1(x)} ${r1(y + r)}Q${r1(x - s * 0.4)} ${r1(y + s * 0.4)} ${r1(x - r * 0.85)} ${r1(y)}Q${r1(x - s * 0.4)} ${r1(y - s * 0.4)} ${r1(x)} ${r1(y - r)}Z`;
  return fill(star, GR.E.goldL, clamp(strength * 0.92)) + `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(4.2 * strength)}" fill="${GR.E.glint}" opacity="${r1(clamp(strength))}"/>`;
}

function drawShot2(t, x, s, at) {
  const kAt = at("knot2");
  const slAt = at("slide2");
  const tvA = tvFlicker(t);
  const R = RM.room("chairNear", { t });
  const light = { from: R.at.tvLight.from, a: tvA };

  // Starts at exact Shot 1 end state (pull 0.45); 1/4 of climb before knot2, 3/4 spread from knot2 to end of shot
  const knotAt = (q) => {
    if (kAt <= 0.02) return sm(0, x.d * 0.96, q);
    return clamp(0.25 * sm(0, kAt, q) + 0.75 * sm(kAt, x.d * 0.96, q));
  };
  const slideAt = (q) => sm(slAt, slAt + 0.88, q);
  const pullAt = (q) => lerp(0.45, 1.0, knotAt(q));

  const handsAt = (q) => {
    const u = knotAt(q);
    return {
      R: [lerp(295.2, 276, u), lerp(1290.35, 1262, u)],
      L: [lerp(613.25, 631, u), lerp(1280.25, 1252, u)],
    };
  };

  const jackState = (q) => {
    const h = handsAt(q);
    return {
      x: 560, y: 1800, k: 380, pose: "chair", wear: "shirt", mode: "tv",
      breath: 0,
      tie: { on: true, pull: pullAt(q), left: h.R, right: h.L },
      light, t: x.t0 + q,
    };
  };

  const uK = knotAt(s), p = pullAt(s);
  const jb = jack({ ...jackState(s), past: (dt) => jackState(Math.max(0, s - dt)) });
  const jhX = jb.at.headAt[0] + JACK_CAL.dx;
  const jhY = jb.at.headAt[1] + JACK_CAL.dy;
  const jhRoll = jb.at.headRoll + JACK_CAL.dRoll + 2.2 * p + 0.4 * uK;
  const jh = jackHead({
    x: jhX, y: jhY, k: 443,
    yaw: 35 - 2 * p - 1 * uK, pitch: -15 - 5 * p - 1 * uK, roll: jhRoll,
    mode: "tv", expr: "asleep", blink: 1, light,
  });

  // Nell's sideways face slides in and stops 70 px higher & 30 px right (576, 958) so tie/knot stay free and chin clears wrist
  const nellState = (q, withPast = false) => {
    const uq = knotAt(q), sq = slideAt(q), h = handsAt(q);
    const settle = pendulum(q - (slAt + 0.78), 1.5, 3.0);
    const headX = lerp(1040, 576, sq) - 14 * settle;
    const headY = lerp(985, 958, sq) + 5 * Math.abs(settle);
    const headTilt = lerp(-44, -52, sq) + 6.5 * settle;
    const o = {
      x: 969.5 + 8 * uq, y: 1822, k: 335, yaw: -13.44 - 2 * uq,
      pose: "kneelPull",
      lean: 1.71 + 4.5 * uq,
      handL: { at: h.L, pose: "pull" },
      handR: { at: h.R, pose: "pull", behind: true },
      head: { mode: "side", x: headX, y: headY, yaw: -4, tilt: headTilt, look: [160, 1090] },
      light, t: x.t0 + q,
    };
    if (withPast) o.past = (dt) => nellState(Math.max(0, q - dt), false);
    return o;
  };
  const nl = nell(nellState(s, true));

  // Very close framing on collar, knot, throat, both hands, and incoming sideways face beside his ear
  const uCam = sm(0, x.d, s);
  const zoom = lerp(2.08, 2.16, uCam);
  const focusX = lerp(428, 452, uCam), focusY = lerp(1235, 1218, uCam);
  const cam = { s: zoom, cx: focusX, cy: focusY, tx: 540 - focusX, ty: 1410 - focusY, moves: true, s0: 2.08, fx0: 428, fy0: 1235 };

  // Ring catches the TV light right as the knot tightens
  const hNow = handsAt(s);
  const glint = clamp(bell(s, kAt + 0.08, kAt + 0.42, kAt + 0.95) * 0.95 + 0.25 * (tvA - 0.75) * 3);

  if (x.finish) {
    x.finish.cam = cam;
    x.finish.tv = R.at.tv?.clipD ? [R.at.tv.clipD] : [];
    x.finish.tvFrame = [TV_FRAME_POLY];
    x.finish.tvLight = { from: R.at.tvLight.from, a: tvA };
  }

  const scene = R.back + R.mid + nl.back + nl.front + R.tv
    + leftChairArm(R.chairFront) + rightChairArm(R.chairFront, tvA)
    + jb.back + shirtGapPatch() + jb.front
    + throatFolds(jb.at.collarR, jb.at.collarL, jb.at.knot, uK)
    + jh.back + jh.front + jb.hands
    + nl.head + nl.hands + ringGlint(hNow.L[0], hNow.L[1], glint) + R.light;
  return wrapCam(cam, scene);
}

// ---------------------------------------------------------------- SHOT 3: WAKE (his own eyes up at her & headless shadow)
function eyelids(openU) {
  if (openU >= 0.995) return "";
  const gap = 920 * openU;
  const topY = 960 - gap, botY = 960 + gap;
  const arch = 240 * (1 - openU * 0.45) + 45;
  const top = `M-400,-400H1480V${r1(topY + 140)}L1080,${r1(topY + 95)}Q540,${r1(topY - arch)} 0,${r1(topY + 95)}L-400,${r1(topY + 140)}Z`;
  const bot = `M-400,2320H1480V${r1(botY - 140)}L1080,${r1(botY - 95)}Q540,${r1(botY + arch)} 0,${r1(botY - 95)}L-400,${r1(botY - 140)}Z`;
  const rimTop = `M0,${r1(topY + 95)}Q540,${r1(topY - arch)} 1080,${r1(topY + 95)}`;
  const rimBot = `M0,${r1(botY - 95)}Q540,${r1(botY + arch)} 1080,${r1(botY - 95)}`;
  return fill(top, GR.E.black) + fill(bot, GR.E.black)
    + line(rimTop, GR.E.black, 38, 0.52) + line(rimBot, GR.E.black, 38, 0.52);
}

function drawShot3(t, x, s, at) {
  const wAt = at("wake3");
  const openU = sm(wAt, wAt + 0.1, s); // opens from black lids in 3 frames (0.10 s at 30 fps)
  const l02At = (x.at("L02") ?? x.t0 + 0.45) - x.t0;
  const tvA = tvFlicker(t);

  // Room without wallShadow (shadow is drawn ONCE below), shifted 235 px right so red wall fills 420..1080 and door frame is gone
  const R = RM.room("fromChairUp", { t });
  const light = { from: R.at.tvLight.from, a: tvA };
  const shiftedRoom = `<g transform="translate(420 0) scale(1.10 1) translate(-185 0)">${R.back}</g>`;

  // Soft red wall light round the shadow (oxblood wall below ceiling beam; direct <path> so screen blend works cleanly)
  const wallPoly = "M-120,120L1200,368L1200,2140L-120,2140Z";
  const glowId = GR.uid("wg");
  const wallLight = `<defs><radialGradient id="${glowId}" gradientUnits="userSpaceOnUse" cx="820" cy="620" r="760">`
    + `<stop offset="0%" stop-color="#c8384a" stop-opacity="${r3(clamp(0.95 * tvA))}"/>`
    + `<stop offset="48%" stop-color="${GR.M.oxbloodL}" stop-opacity="${r3(clamp(0.70 * tvA))}"/>`
    + `<stop offset="100%" stop-color="${GR.M.oxbloodD}" stop-opacity="0"/>`
    + `</radialGradient></defs>`
    + `<path d="${wallPoly}" fill="url(#${glowId})" style="mix-blend-mode:screen"/>`;

  // Shadow (T3 tried-out staging): upright body x 680 y 1960 k 275 yaw 0, profile head (yaw 88) hanging at elbow, #1c050c @ 0.86
  const SHADOW_COL = "#1c050c";
  const swingAt = (q) => Math.sin(q * 2.65 + 0.35) + 0.25 * Math.sin(q * 5.3 + 1.1);
  const shBodyState = (q) => ({
    x: 680, y: 1960, k: 275, yaw: 0, pose: "stand",
    lean: 0.4 * sm(l02At - 0.1, l02At + 0.4, q),
    handR: { at: [600, 1190], pose: "cup" },
    handL: { at: [700, 1060], pose: "open" },
    head: { mode: "off" },
    flat: SHADOW_COL,
    owner: "shadow",
    t: x.t0 + q,
  });
  const shBody = nell(shBodyState(s));
  const stump = shBody.at.neck;

  const shHeadState = (q) => {
    const sw = swingAt(q);
    return {
      x: 932 + 12 * sw,
      y: 820 + 7 * Math.abs(sw),
      k: 235,
      yaw: 88,
      tilt: -6 + 13 * sw,
      ribbon: "none",
      hair: "hang",
      light,
      t: x.t0 + q,
    };
  };
  const hNow = shHeadState(s);
  const shHeadRaw = nellHead({ ...hNow, past: (dt) => shHeadState(Math.max(0, s - dt)) });
  const shHeadSvg = flatHeadNoStrands(shHeadRaw.back + shHeadRaw.front, SHADOW_COL);
  const ribTo = [hNow.x - 20, hNow.y - 125];
  const shRibbon = nellRibbon({ from: stump, to: ribTo, k: 182, slack: 0.02, flat: SHADOW_COL });
  const shadowOnce = GR.clip(wallPoly, `<g opacity="0.86">${shBody.svg}${shRibbon}${shHeadSvg}</g>`);

  // Nell on the left: face at 330,700 (k 342), looks down at US, small smile ("tender") before/after L02, left arm leaves at 520,1920
  const nellState = (q, withPast = false) => {
    const sb = sm(l02At - 0.12, l02At + 0.38, q);
    const shd = sm(l02At + 0.21, l02At + 0.72, q);
    const hs = pendulum(q - (l02At + 0.35), 1.4, 2.6);
    const br = Math.sin(q * 1.9);
    const nx = 288 + 4 * sb + 2.5 * br;
    const ny = 2472 - 4 * sb - 2.5 * Math.cos(q * 1.9);
    const o = {
      x: nx, y: ny, k: 342, yaw: -8 + 2.5 * sb,
      pose: "stand",
      lean: 4.5 + 2.5 * sb,
      handR: { at: [nx + 4 + 3 * sb, 945 - 4 * sb + 2 * br], pose: "cup" },
      handL: { at: [520, 1980], pose: "open" },
      head: {
        mode: "on",
        yaw: -4 + 3 * shd + 2 * hs,
        pitch: 14 + 5 * shd,
        tilt: 2 + 4 * shd + 3.5 * hs,
        face: "tender",
        look: [420, 1850],
        talk: x.talk("L02", x.t0 + q),
      },
      light, t: x.t0 + q,
    };
    if (withPast) o.past = (dt) => nellState(Math.max(0, q - dt), false);
    return o;
  };
  const nl = nell(nellState(s, true));

  // Gentle push/drift keeping Nell left, shadow & stump center-right, door frame out of frame
  const slideU = sm(0.2, x.d, s);
  const cam = { s: lerp(1, 1.03, slideU), cx: 560, cy: 700, tx: lerp(8, -14, slideU), ty: lerp(4, -6, slideU), moves: true };

  if (x.finish) {
    x.finish.cam = cam;
    x.finish.tv = [];
    x.finish.tvFrame = [];
    x.finish.tvLight = { from: R.at.tvLight.from, a: tvA };
  }

  // His own eyes: no Jack, no chair backrest in foreground
  const scene = shiftedRoom + wallLight + shadowOnce + nl.back + nl.front + nl.head + nl.hands + R.light;
  return wrapCam(cam, scene) + eyelids(openU);
}

// ---------------------------------------------------------------- board entry
const SHOTS = { 1: drawShot1, 2: drawShot2, 3: drawShot3 };
export const HAS = [1, 2, 3];

export function draw(shot, t, x) {
  const F = SHOTS[shot];
  if (!F) throw new Error(`legend-gr-scene-t: no picture for shot ${shot}`);
  const f0 = x.f0 ?? x.t0;
  return F(t, { ...x, f0, f1: x.f1 ?? x.t1 }, t - f0, (name, i = 0) => x.mark(name, i) - f0);
}
