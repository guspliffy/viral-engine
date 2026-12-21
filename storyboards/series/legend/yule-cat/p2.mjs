// Legend: The Yule Cat (Jólakötturinn, Iceland) — Slice P2 (Shots S09–S17, posted 18.5–43.5 s).
// Built strictly from SHOT-SPEC-P2.md + grouped QA fixes. Zero Math.random(), zero wall clock, zero clock numerals.
import * as LK from "../../../../tools/svg2d/lib/legend-yule-look.mjs";
import { drawBadstofa, drawWindowExterior } from "../../../../tools/svg2d/lib/legend-yule-sets.mjs";
import {
  makeSol, makeAmma, drawSol, drawAmma, sampleBody, actor, reachTo,
  drawCapelet, drawKnitting, drawWallClock, drawOilLamp, drawHearthStool,
  drawPatchCuffClose, resetIds,
} from "../../../../tools/svg2d/lib/legend-yule-cast.mjs";
import { drawYuleCatWindow, drawYuleCatHead, drawBreathMist } from "../../../../tools/svg2d/lib/legend-yule-creature.mjs";
import { play } from "../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { logSurface } from "../../../../tools/svg2d/lib/contacts.mjs";

const { E, INK, lerp, clamp, hash } = LK;
const q = (v) => Math.round(v * 10) / 10;
const ease = (v) => { const c = clamp(v); return c * c * (3 - 2 * c); };
const SOL = makeSol("sol"), AMMA = makeAmma("amma");

const regFace = (x, person, pose, at, cam = null) => {
  const G = sampleBody(person, pose, at);
  let cx = G.F.x, cy = G.F.y, r = 0.52 * (at.k ?? 100);
  if (cam) {
    cx = 540 + (cx - 540 + (cam.dx ?? 0)) * (cam.sc ?? 1);
    cy = 960 + (cy - 960 + (cam.dy ?? 0)) * (cam.sc ?? 1);
    r *= (cam.sc ?? 1);
  }
  const f = { x: cx, y: cy, r };
  x.face(cx, cy, r);
  return f;
};

const camWrap = (svg, sc = 1, dx = 0, dy = 0) =>
  `<g transform="translate(540,960) scale(${sc.toFixed(4)}) translate(${(-540 + dx).toFixed(1)},${(-960 + dy).toFixed(1)})">${svg}</g>`;

const star4 = (cx, cy, r, fill = "#fff0b0", stroke = E.claspBrass) => {
  if (r <= 0.5) return "";
  const ri = r * 0.24;
  const pts = [
    [cx, cy - r], [cx + ri, cy - ri],
    [cx + r, cy], [cx + ri, cy + ri],
    [cx, cy + r], [cx - ri, cy + ri],
    [cx - r, cy], [cx - ri, cy - ri],
  ].map(([px, py]) => `${q(px)},${q(py)}`).join(" ");
  return `<g><circle cx="${q(cx)}" cy="${q(cy)}" r="${q(r * 0.65)}" fill="${stroke}" opacity="0.45"/>` +
    `<polygon points="${pts}" fill="${fill}" stroke="${stroke}" stroke-width="2" stroke-linejoin="round"/></g>`;
};

const glassShards = (p) => {
  if (p >= 0.55) return "";
  const u = p / 0.55;
  const op = clamp(1 - u);
  let s = `<g opacity="${q(op)}">`;
  for (let i = 0; i < 18; i++) {
    const h1 = hash(i * 13 + 7);
    const h2 = hash(i * 29 + 11);
    const h3 = hash(i * 41 + 3);
    const ang = lerp(2.15, 3.05, h1);
    const spd = lerp(260, 790, h2);
    const dist = spd * ease(u * 0.85 + 0.15);
    const cx = 760 + Math.cos(ang) * dist;
    const cy = 780 + Math.sin(ang) * dist * -0.85 + u * u * lerp(140, 380, h3);
    const rot = (h1 - 0.5) * 360 + u * lerp(-220, 220, h2);
    const sz = lerp(11, 30, h3);
    const fill = i % 2 === 0 ? "#e4f2fb" : "#a8cde6";
    const poly = `0,${q(-sz)} ${q(sz * 0.62)},${q(-sz * 0.18)} ${q(sz * 0.25)},${q(sz * 0.85)} ${q(-sz * 0.55)},${q(sz * 0.28)}`;
    s += `<g transform="translate(${q(cx)},${q(cy)}) rotate(${q(rot)})">` +
      `<polygon points="${poly}" fill="${fill}" fill-opacity="0.82" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>` +
      `</g>`;
  }
  return s + `</g>`;
};

// Skewed interior window clip & foreground central mullion for tableRecoil (S10 & S12)
// When overSill === true, cat lunges INWARD over the sill (no chest notch, upper mullion behind cat).
// When overSill === false (retreat), cat is clipped strictly outside the window plane behind full mullions.
const tableRecoilCatWrap = (clipId, catSvg, overSill = true) => {
  if (overSill) {
    const clipPoly = "78,365 420,404 1120,404 1120,1920 78,1920";
    const mullionBg =
      `<g transform="translate(249,822.5) skewY(6.5) translate(-249,-822.5)">` +
      `<rect x="78" y="778" width="171" height="16" fill="${LK.M.wood}" stroke="${INK}" stroke-width="2.4"/>` +
      `<path d="M80,781 L247,781" stroke="${LK.M.woodHi}" stroke-width="2" opacity="0.6"/>` +
      `<rect x="241" y="384" width="16" height="410" fill="${LK.M.wood}" stroke="${INK}" stroke-width="2.6"/>` +
      `<path d="M244,386 L244,792" stroke="${LK.M.woodHi}" stroke-width="2.2" opacity="0.6"/>` +
      `</g>`;
    return `${mullionBg}<defs><clipPath id="${clipId}"><polygon points="${clipPoly}"/></clipPath></defs>` +
      `<g clip-path="url(#${clipId})">${catSvg}</g>`;
  }
  const clipPoly = "78,384 426,424 426,1282 78,1239";
  const mullionFg =
    `<g transform="translate(249,822.5) skewY(6.5) translate(-249,-822.5)">` +
    `<rect x="78" y="778" width="171" height="16" fill="${LK.M.wood}" stroke="${INK}" stroke-width="2.4"/>` +
    `<path d="M80,781 L247,781" stroke="${LK.M.woodHi}" stroke-width="2" opacity="0.6"/>` +
    `<rect x="241" y="384" width="16" height="874" fill="${LK.M.wood}" stroke="${INK}" stroke-width="2.6"/>` +
    `<path d="M244,386 L244,1256" stroke="${LK.M.woodHi}" stroke-width="2.2" opacity="0.6"/>` +
    `</g>`;
  return `<defs><clipPath id="${clipId}"><polygon points="${clipPoly}"/></clipPath></defs>` +
    `<g clip-path="url(#${clipId})">${catSvg}</g>${mullionFg}`;
};

// ============================================================================
// S09 — PEAK 2: Glass Explodes & Front Brass Clasp Snaps Shut (18.5–21.5 s)
// ============================================================================
function drawS09(t, x) {
  LK.resetIds();
  resetIds();
  const p = clamp(x.u / Math.max(0.001, x.dur));
  LK.shotMood(x.shot, p);
  const punchU = ease(clamp((p - 0.44) / 0.34));
  const sc = lerp(1.16, 1.74, punchU);
  const shake = p < 0.35 ? Math.sin(p * 110) * 14 * (1 - p / 0.35) : 0;
  const cam = { sc, dx: lerp(-35, 118, punchU) + shake, dy: lerp(-28, -145, punchU) + shake * 0.45 };

  logSurface({ id: "floor", a: [-200, 1620], b: [1280, 1620] });

  // Sól standing naturally (arms relaxed at sides), exact front collar clasp point computed from body rig
  const As = actor(SOL, { dir: 1 });
  const s0 = play(x.u, As.stand(Math.max(4.0, x.dur + 0.6)));
  s0.pose.expr = { state: "fear", look: 0.92 };
  const solAt = { x: 418, y: 1620, k: 112, yaw: 32, on: "floor" };
  const Gsol = sampleBody(SOL, s0.pose, solAt);
  const claspPt = Gsol.B.at(0.15, Gsol.sY * 0.22);

  // Grandma right beside Sól reaching her "R" hand directly onto Sól's front throat clasp (knitting rests on hearth stool)
  const ammaBaseX = 252, ammaK = 116;
  const Aa = actor(AMMA, { dir: 1 });
  const aBase = play(x.u, Aa.stand(Math.max(4.0, x.dur + 0.6)));
  const tx = Math.min(1.38, (claspPt[0] - ammaBaseX) / ammaK);
  const ty = (1620 - claspPt[1]) / ammaK;
  const aReach = reachTo(Aa, { pose: aBase.pose, Y: aBase.yaw, x: aBase.x }, "R", () => [tx, ty], {
    t: x.u, t0: 0.55, t1: x.dur - 0.04, ramp: 0.30, step: false, lean: 6, pose: "open",
  });
  aReach.pose.expr = { state: "fear", look: 0.9 };
  const ammaAt = { x: ammaBaseX, y: 1620, k: ammaK, yaw: aReach.Y, on: "floor" };

  const faces = [
    regFace(x, AMMA, aReach.pose, ammaAt, cam),
    regFace(x, SOL, s0.pose, solAt, cam),
  ];

  const set = drawBadstofa("wideWindow", t, {
    windowState: "shattered",
    tableState: "normal",
    fire: 1.0,
    blizzard: 1.35,
    seed: 109,
    faces,
  });

  const stool = drawHearthStool(142, 1620, 1.02);
  let inner = "";
  inner += set.behindWindow;
  // Strictly clipped inside window opening AND layered behind interiorWall + windowFrame!
  inner += `<defs><clipPath id="s09-win-clip"><rect x="476" y="406" width="578" height="804"/></clipPath></defs>`;
  inner += `<g clip-path="url(#s09-win-clip)">`;
  inner += drawYuleCatWindow({
    mode: "reach",
    facing: -1,
    x: lerp(855, 730, ease(p)),
    y: 855,
    scale: 1.22,
    reach: lerp(0.25, 0.88, ease(p)),
    expr: "roar",
    jawOpen: 0.92,
    rim: 0.98,
    breathPhase: t * 0.9,
    t,
    seed: 19,
  });
  inner += `</g>`;
  inner += set.interiorWall + set.windowFrame + set.floorLights;
  inner += drawWallClock(205, 740, 1.05, { minutesBeforeMidnight: 6, pendulumDeg: Math.sin(t * 3.1) * 8 });
  inner += stool.svg;
  inner += drawKnitting(142, stool.topY - 6, 0.56, { loops: 12, tailLen: 0.58, flat: true });
  inner += drawSol(SOL, s0.pose, solAt, { capelet: p < 0.82 ? "draped" : "clasped" });
  inner += drawAmma(AMMA, aReach.pose, ammaAt);
  if (p >= 0.80 && p <= 0.96) {
    const gr = 32 * Math.sin(((p - 0.80) / 0.16) * Math.PI);
    inner += star4(claspPt[0], claspPt[1], gr);
  }
  inner += set.foregroundTable;
  inner += glassShards(p);
  inner += drawOilLamp(540, 310, 0.95, { anchor: "top", swayDeg: Math.sin(t * 4.2) * 14, flicker: t, faces });
  inner += set.front;

  return camWrap(inner, cam.sc, cam.dx, cam.dy) + LK.grade() + LK.vignette() + LK.grain(x.shot);
}

// ============================================================================
// S10 — Rung 1 HERO (key-I2-recoil.jpg): Mullions Funnel Jaws Onto Table
// ============================================================================
function drawS10(t, x) {
  LK.resetIds();
  resetIds();
  const p = clamp(x.u / Math.max(0.001, x.dur));
  LK.shotMood(x.shot, p);
  const slamDy = p >= 0.18 && p <= 0.38 ? Math.sin((p - 0.18) * 120) * 10 : 0;
  const cam = { sc: lerp(1.08, 1.15, ease(p)), dx: 12, dy: -26 + slamDy };

  const fy = 1640;
  logSurface({ id: "floor", a: [-200, fy], b: [1280, fy] });

  // Amma sheltered behind-right of Sól with knitting resting on hearth stool (100% consistent S09->S10->S12!)
  const Aa = actor(AMMA, { dir: -1 });
  const a0 = play(x.u, Aa.stand(Math.max(3.6, x.dur + 0.5)));
  a0.pose.pitch = lerp(0, -6, ease(p));
  a0.pose.expr = { state: "fear", look: -0.92 };
  const ammaAt = { x: 875, y: fy, k: 128, yaw: -46, on: "floor" };

  // Sól with active progressive recoil flinch, face 100% unobstructed by frost mist!
  const As = actor(SOL, { dir: -1 });
  const s0 = play(x.u, As.stand(Math.max(3.6, x.dur + 0.5)));
  s0.pose.pitch = lerp(0, -10, ease(p));
  s0.pose.head = { ...s0.pose.head, nod: lerp(0, -8, ease(p)) };
  s0.pose.expr = { state: "fear", look: -0.96 };
  const solAt = { x: 718, y: fy, k: 126, yaw: -52, on: "floor" };

  const faces = [
    regFace(x, AMMA, a0.pose, ammaAt, cam),
    regFace(x, SOL, s0.pose, solAt, cam),
  ];

  const set = drawBadstofa("tableRecoil", t, {
    windowState: "shattered",
    tableState: "normal",
    fire: 1.0,
    blizzard: 1.25,
    seed: 110,
    faces,
  });

  const stool = drawHearthStool(960, fy, 1.06);
  const catSvg = drawYuleCatWindow({
    mode: "table",
    facing: 1,
    x: lerp(225, 312, ease(p)),
    y: 1068,
    scale: 1.11,
    reach: lerp(0.45, 1.12, ease(p)),
    expr: "snarl",
    jawOpen: lerp(0.38, 0.78, ease(p)),
    mist: false,
    rim: 0.98,
    breathPhase: t * 0.85,
    clawScratches: true,
    t,
    seed: 20,
  });

  let inner = "";
  inner += set.behindWindow + set.interiorWall + set.windowFrame + set.floorLights;
  inner += drawWallClock(750, 690, 0.95, { minutesBeforeMidnight: 6, pendulumDeg: Math.sin(t * 3.1) * 8 });
  inner += stool.svg;
  inner += drawKnitting(960, stool.topY - 6, 0.56, { loops: 12, tailLen: 0.58, flat: true, rot: 8 });
  inner += drawAmma(AMMA, a0.pose, ammaAt);
  inner += drawSol(SOL, s0.pose, solAt, { capelet: "clasped", capeletWind: 0.35 });
  inner += set.foregroundTable;
  inner += tableRecoilCatWrap("s10-cat-win", catSvg, true);
  inner += drawOilLamp(650, 265, 0.92, { anchor: "top", swayDeg: Math.sin(t * 3.1) * 9, flicker: t, faces });
  inner += set.front;

  return camWrap(inner, cam.sc, cam.dx, cam.dy) + LK.grade() + LK.vignette() + LK.grain(x.shot);
}

// ============================================================================
// S11 — Extreme Close-Up: Black Nose Pressed to Fresh Wool (24.5–27.0 s)
// ============================================================================
function drawS11(t, x) {
  LK.resetIds();
  resetIds();
  const p = clamp(x.u / Math.max(0.001, x.dur));
  LK.shotMood(x.shot, p);
  const cam = { sc: lerp(1.01, 1.07, ease(p)), dx: 0, dy: 0 };

  const fy = 2390;
  logSurface({ id: "floor", a: [-200, fy], b: [1350, fy] });

  const As = actor(SOL, { dir: -1 });
  const s0 = play(x.u, As.stand(Math.max(3.2, x.dur + 0.5)));
  const tremble = Math.sin(t * 28) * 1.1;
  s0.pose.expr = { state: "fear", look: -1 };
  s0.pose.head = { ...s0.pose.head, nod: 12 + tremble * 0.5, yaw: -10, tilt: tremble };
  s0.pose.pitch = tremble * 0.35;
  const solAt = { x: 885, y: 2390, k: 342, yaw: -66, on: "floor" };

  const faces = [regFace(x, SOL, s0.pose, solAt, cam)];
  // Zero left orange screen wash over the Yule Cat so its profile fur is 100% opaque jet-black!
  const set = drawBadstofa("darkClose", t, { fire: 0, seed: 111, faces });

  // True predatory side-profile snout macro pressed within ~18 px (1 inch!) of Sól's bright crimson Nordic-star wool collar
  const snX = lerp(278, 318, ease(clamp(p / 0.68))) + Math.sin(p * 20) * 2.2;
  const nx = snX + 305;
  const ny = 1196;
  const wisps = [
    `M652,1184 Q${q((652 + nx) * 0.5)},1168 ${q(nx)},${q(ny - 6)}`,
    `M652,1204 Q${q((652 + nx) * 0.52)},1194 ${q(nx - 2)},${q(ny)}`,
    `M652,1224 Q${q((652 + nx) * 0.5)},1222 ${q(nx - 6)},${q(ny + 8)}`,
  ];

  let inner = "";
  inner += set.back + set.front;
  // Restored frosted moonlit & aurora window depth behind the beast on left side (cold blue vs warm amber contrast)
  inner += `<defs><clipPath id="s11-win-bg"><rect x="-30" y="140" width="615" height="1260" rx="8"/></clipPath></defs>`;
  inner += `<g clip-path="url(#s11-win-bg)" opacity="0.68">`;
  inner += drawWindowExterior({ x: -30, y: 140, w: 615, h: 1260 }, t, {
    seed: 211, blizzard: 0.85, moonX: 205, moonY: 390, moonR: 125, showMoon: true,
  });
  inner += `<rect x="265" y="140" width="26" height="1260" fill="${LK.M.wood}" opacity="0.62"/>`;
  inner += `<rect x="-30" y="730" width="615" height="24" fill="${LK.M.wood}" opacity="0.62"/>`;
  inner += `</g>`;
  // Soft warm hearth glow ONLY on far right behind Sól (never over the cat!)
  inner += `<circle cx="990" cy="1260" r="380" fill="${E.hearthGlow}" opacity="0.14" style="mix-blend-mode:screen"/>`;
  inner += drawSol(SOL, s0.pose, solAt, { capelet: "clasped", tear: 0.50 });
  inner += drawYuleCatHead({
    profile: true,
    x: snX,
    y: 1155,
    scale: 2.28,
    facing: 1,
    tilt: 4,
    expr: "sniff",
    eyeSlit: lerp(0.26, 0.11, ease(p)),
    jawOpen: 0.02,
    neck: true,
    bust: true,
    mist: true,
    rim: 1.0,
    breathPhase: t * 0.72,
    seed: 21,
  });
  inner += `<g fill="none" stroke="${E.catMist}" stroke-linecap="round" opacity="0.34" stroke-dasharray="18 14">`;
  wisps.forEach((d, i) => {
    const off = (t * 95 + i * 28) % 64;
    inner += `<path d="${d}" stroke-width="${i === 1 ? 6 : 4}" stroke-dashoffset="${q(off)}"/>`;
  });
  inner += `</g>`;

  return camWrap(inner, cam.sc, cam.dx, cam.dy) + LK.grade() + LK.vignette() + LK.grain(x.shot);
}

// ============================================================================
// S12 — Disgusted Hiss & Violent Recoil Off Table (27.0–29.4 s)
// ============================================================================
function drawS12(t, x) {
  LK.resetIds();
  resetIds();
  const p = clamp(x.u / Math.max(0.001, x.dur));
  LK.shotMood(x.shot, p);
  const recCam = ease(clamp((p - 0.24) / 0.55));
  const jolt = p >= 0.26 && p <= 0.56 ? Math.sin((p - 0.26) * 95) * 6 * (1 - (p - 0.26) / 0.30) : 0;
  const cam = { sc: lerp(1.15, 1.05, recCam), dx: lerp(12, 24, ease(p)) + jolt, dy: -22 + jolt * 0.4 };

  const fy = 1640;
  logSurface({ id: "floor", a: [-200, fy], b: [1280, fy] });

  // Amma sheltered behind-right of Sól with knitting resting cleanly on hearth stool behind her
  const Aa = actor(AMMA, { dir: -1 });
  const a0 = play(x.u, Aa.stand(Math.max(3.6, x.dur + 0.5)));
  a0.pose.pitch = lerp(-6, -1, recCam);
  a0.pose.expr = { state: "fear", look: -0.92 };
  const ammaAt = { x: 875, y: fy, k: 128, yaw: -46, on: "floor" };

  const As = actor(SOL, { dir: -1 });
  const s0 = play(x.u, As.stand(Math.max(3.6, x.dur + 0.5)));
  s0.pose.pitch = lerp(-10, -2, recCam);
  s0.pose.expr = { state: "fear", look: -0.95 };
  const solAt = { x: 718, y: fy, k: 126, yaw: -52, on: "floor" };

  const faces = [
    regFace(x, AMMA, a0.pose, ammaAt, cam),
    regFace(x, SOL, s0.pose, solAt, cam),
  ];

  const set = drawBadstofa("tableRecoil", t, {
    windowState: "shattered",
    tableState: "normal",
    fire: 1.0,
    blizzard: 1.15,
    seed: 112,
    faces,
  });

  const stool = drawHearthStool(960, fy, 1.06);
  const rU = ease(clamp((p - 0.24) / 0.64));
  const catSvg = drawYuleCatWindow({
    mode: "recoil",
    facing: 1,
    x: lerp(312, 175, rU),
    y: lerp(1068, 920, rU),
    scale: 1.11,
    reach: lerp(1.05, 0.08, rU),
    expr: p < 0.29 ? "hiss" : "recoil",
    jawOpen: 0.85,
    mist: false,
    rim: 0.98,
    breathPhase: t * 1.1,
    t,
    seed: 22,
  });

  let inner = "";
  inner += set.behindWindow + set.interiorWall + set.windowFrame + set.floorLights;
  inner += drawWallClock(750, 690, 0.95, { minutesBeforeMidnight: 6, pendulumDeg: Math.sin(t * 3.1) * 8 });
  inner += stool.svg;
  inner += drawKnitting(960, stool.topY - 6, 0.56, { loops: 12, tailLen: 0.58, flat: true, rot: 8 });
  inner += drawAmma(AMMA, a0.pose, ammaAt);
  inner += drawSol(SOL, s0.pose, solAt, { capelet: "clasped", capeletWind: 0.35 });
  inner += set.foregroundTable;
  inner += tableRecoilCatWrap("s12-cat-win", catSvg, rU < 0.62);
  inner += drawBreathMist(lerp(455, 330, rU), lerp(1060, 935, rU), { dir: 1, scale: 0.88, phase: t * 0.9, opacity: 0.58 });
  inner += drawOilLamp(650, 265, 0.92, { anchor: "top", swayDeg: Math.sin(t * 2.8) * 7, flicker: t, faces });
  inner += set.front;

  return camWrap(inner, cam.sc, cam.dx, cam.dy) + LK.grade() + LK.vignette() + LK.grain(x.shot);
}

// ============================================================================
// S13 — Jamming Heavy Timber Table Upright Across Sill (29.4–32.0 s)
// ============================================================================
function drawS13(t, x) {
  LK.resetIds();
  resetIds();
  const p = clamp(x.u / Math.max(0.001, x.dur));
  LK.shotMood(x.shot, p);
  const ts = p < 0.42 ? "normal" : "wedged";
  const slamDx = p >= 0.42 && p <= 0.62 ? Math.sin((p - 0.42) * 130) * 13 * (1 - (p - 0.42) / 0.20) : 0;
  const cam = { sc: 1.14, dx: -28 + slamDx, dy: -42 };

  const floorFarY = 1595;
  const floorNearY = 1655;
  logSurface({ id: "floorFar", a: [-200, floorFarY], b: [1280, floorFarY] });
  logSurface({ id: "floor", a: [-200, floorNearY], b: [1280, floorNearY] });

  // Both start ALREADY in pushing contact at t0: -0.6 (zero awkward bent frame-0 arm!), hands pressing straight onto left timber edge!
  const ammaBaseX = 368, solBaseX = 448;
  const Aa = actor(AMMA, { dir: 1 });
  const aBase = play(x.u, Aa.stand(Math.max(3.2, x.dur + 0.5)));
  const aPushR = reachTo(Aa, { pose: aBase.pose, Y: aBase.yaw, x: aBase.x }, "R", (tt) => {
    const up = ease(clamp(tt / (x.dur * 0.45)));
    return [lerp(1.25, 1.28, up), lerp(2.55, 3.35, up)];
  }, { t: x.u, t0: -0.6, t1: x.dur + 1.0, ramp: 0.35, step: false, lean: 8, pose: "open" });
  const aPush = reachTo(Aa, aPushR, "L", (tt) => {
    const up = ease(clamp(tt / (x.dur * 0.45)));
    return [lerp(1.20, 1.24, up), lerp(2.64, 3.42, up)];
  }, { t: x.u, t0: -0.6, t1: x.dur + 1.0, ramp: 0.35, step: false, lean: 0, pose: "open" });
  aPush.pose.expr = { state: "stern", look: 0.9 };
  const ammaAt = { x: ammaBaseX, y: floorFarY, k: 112, yaw: aPush.Y, on: "floorFar" };

  const As = actor(SOL, { dir: 1 });
  const sBase = play(x.u, As.stand(Math.max(3.2, x.dur + 0.5)));
  const sPushR = reachTo(As, { pose: sBase.pose, Y: sBase.yaw, x: sBase.x }, "R", (tt) => {
    const up = ease(clamp(tt / (x.dur * 0.45)));
    return [lerp(1.02, 0.96, up), lerp(2.75, 3.65, up)];
  }, { t: x.u, t0: -0.6, t1: x.dur + 1.0, ramp: 0.35, step: false, lean: 8, pose: "open" });
  const sPush = reachTo(As, sPushR, "L", (tt) => {
    const up = ease(clamp(tt / (x.dur * 0.45)));
    return [lerp(0.96, 0.92, up), lerp(2.84, 3.72, up)];
  }, { t: x.u, t0: -0.6, t1: x.dur + 1.0, ramp: 0.35, step: false, lean: 0, pose: "open" });
  sPush.pose.expr = { state: "stern", look: 0.92 };
  const solAt = { x: solBaseX, y: floorNearY, k: 112, yaw: sPush.Y, on: "floor" };

  const faces = [
    regFace(x, AMMA, aPush.pose, ammaAt, cam),
    regFace(x, SOL, sPush.pose, solAt, cam),
  ];

  const set = drawBadstofa("wideWindow", t, {
    windowState: "shattered",
    tableState: ts,
    fire: 0.95,
    blizzard: p < 0.42 ? 1.1 : 0.65,
    seed: 113,
    faces,
  });

  const stool = drawHearthStool(185, 1620, 1.02);
  let inner = "";
  inner += set.behindWindow;
  // Snarling Yule Cat head & paws being shoved back outside behind window & wedged tabletop (single continuous mode -> 0 NECK_POP!)
  inner += `<defs><clipPath id="s13-win-clip"><rect x="476" y="406" width="578" height="804"/></clipPath></defs>`;
  inner += `<g clip-path="url(#s13-win-clip)">`;
  inner += drawYuleCatWindow({
    mode: "reach",
    facing: -1,
    x: lerp(715, 895, ease(p)),
    y: 855,
    scale: 1.18,
    reach: lerp(0.84, 0.06, ease(p)),
    expr: "hiss",
    jawOpen: 0.85,
    rim: 0.95,
    breathPhase: t * 0.9,
    t,
    seed: 23,
  });
  inner += `</g>`;
  inner += set.interiorWall + set.windowFrame + set.floorLights;
  inner += drawWallClock(205, 740, 1.05, { minutesBeforeMidnight: 6, pendulumDeg: Math.sin(t * 3.1) * 8 });
  inner += stool.svg;
  inner += drawKnitting(185, stool.topY - 6, 0.56, { loops: 12, tailLen: 0.58, flat: true });
  // Smooth continuous upward lift+tilt of the heavy timber table right under Amma & Sól's pushing hands onto the sill
  if (p < 0.42) {
    const uLift = ease(p / 0.42);
    const rot = lerp(0, 30, uLift);
    const txL = lerp(0, -88, uLift);
    const tyL = lerp(0, -135, uLift);
    inner += `<ellipse cx="760" cy="1622" rx="280" ry="22" fill="#0d0a12" opacity="0.34"/>`;
    inner += `<g transform="translate(${q(txL)},${q(tyL)}) translate(840,1520) rotate(${q(rot)}) translate(-840,-1520)">${set.foregroundTable}</g>`;
  } else {
    inner += `<ellipse cx="690" cy="1622" rx="290" ry="24" fill="#0d0a12" opacity="0.42"/>`;
    inner += set.foregroundTable;
  }
  inner += drawAmma(AMMA, aPush.pose, ammaAt);
  inner += drawSol(SOL, sPush.pose, solAt, { capelet: "clasped" });
  inner += drawOilLamp(540, 310, 0.95, { anchor: "top", swayDeg: Math.sin(t * 3.2) * 9, flicker: t, faces });
  inner += set.front;

  return camWrap(inner, cam.sc, cam.dx, cam.dy) + LK.grade() + LK.vignette() + LK.grain(x.shot);
}

// ============================================================================
// S14 — VALLEY 2 Warm Relief: Golden Hearth Embrace (32.0–34.2 s, L12 K)
// ============================================================================
function drawS14(t, x) {
  LK.resetIds();
  resetIds();
  const p = clamp(x.u / Math.max(0.001, x.dur));
  LK.shotMood(x.shot, p);
  const cam = { sc: lerp(1.04, 1.10, ease(p)), dx: -10, dy: lerp(-18, -30, ease(p)) };
  const sway = Math.sin(t * 2.1);

  logSurface({ id: "floor", a: [-200, 1700], b: [1280, 1700] });

  // Sól leaning warmly toward Amma in close embrace (BOTH faces 100% visible, warm soft brows & gentle smiles!)
  const As = actor(SOL, { dir: 1 });
  const sBase = play(x.u, As.stand(Math.max(3.0, x.dur + 0.5)));
  const solAt = { x: 445, y: 1700, k: 172, yaw: 48, on: "floor" };
  const sHug = reachTo(As, { pose: sBase.pose, Y: solAt.yaw, x: sBase.x }, "R", () => [0.95, 3.00], {
    t: x.u, t0: -1, t1: 99, ramp: 0.01, step: false, lean: 5, pose: "open",
  });
  sHug.pose.pitch = (sHug.pose.pitch ?? 0) + sway * 0.7;
  sHug.pose.expr = { state: "warm", talk: x.talk("L12", t), look: 0.85 };
  sHug.pose.head = { ...sHug.pose.head, nod: -10 + sway * 1.1 };

  // Sample Sól's near shoulder so Amma's embracing arm wraps cleanly onto Sól's capelet shoulder!
  const Gsol = sampleBody(SOL, sHug.pose, solAt);
  const hugPtX = Gsol.R.P.shoulderR[0] + 10;
  const hugPtY = Gsol.R.P.shoulderR[1] + 22;

  const Aa = actor(AMMA, { dir: -1 });
  const aBase = play(x.u, Aa.stand(Math.max(3.0, x.dur + 0.5)));
  const ammaAt = { x: 690, y: 1700, k: 180, yaw: -50, on: "floor" };
  const txH = (hugPtX - ammaAt.x) / ammaAt.k;
  const tyH = (ammaAt.y - hugPtY) / ammaAt.k;
  const aHug = reachTo(Aa, { pose: aBase.pose, Y: ammaAt.yaw, x: aBase.x }, "L", () => [txH, tyH], {
    t: x.u, t0: -1, t1: 99, ramp: 0.01, step: false, lean: 6, pose: "open",
  });
  aHug.pose.pitch = (aHug.pose.pitch ?? 0) - sway * 0.7;
  aHug.pose.expr = { state: "warm", look: -0.85 };
  aHug.pose.head = { ...aHug.pose.head, nod: 10 - sway * 0.9 };

  const faces = [
    regFace(x, SOL, sHug.pose, solAt, cam),
    regFace(x, AMMA, aHug.pose, ammaAt, cam),
  ];

  const set = drawBadstofa("hearthClose", t, { fire: 1.22, seed: 114, faces });
  const stool = drawHearthStool(885, 1700, 1.12);

  let inner = "";
  inner += set.back;
  inner += drawWallClock(685, 540, 0.95, { minutesBeforeMidnight: 6, pendulumDeg: Math.sin(t * 3.0) * 7 });
  inner += stool.svg;
  inner += drawKnitting(885, 1567, 0.78, { loops: 12, tailLen: 0.58, flat: true });
  inner += drawSol(SOL, sHug.pose, solAt, { capelet: "clasped", tear: 0.55 });
  inner += drawAmma(AMMA, aHug.pose, ammaAt);
  inner += drawOilLamp(760, 210, 0.98, { anchor: "top", swayDeg: Math.sin(t * 1.4) * 2.5, flicker: t, faces });
  inner += set.front;

  return camWrap(inner, cam.sc, cam.dx, cam.dy) + LK.grade() + LK.vignette() + LK.grain(x.shot);
}

// ============================================================================
// S15 — VALLEY 2 Ice-Cold Creep: Pale Eye Slides to Sill Crack (34.2–37.4 s)
// ============================================================================
function drawS15(t, x) {
  LK.resetIds();
  resetIds();
  const p = clamp(x.u / Math.max(0.001, x.dur));
  LK.shotMood(x.shot, p);
  const cam = { sc: lerp(1.05, 1.16, ease(p)), dx: 0, dy: 0 };

  const set = drawBadstofa("sillCrack", t, {
    windowState: "shattered",
    tableState: "wedged",
    fire: 0.42,
    seed: 115,
    faces: [],
  });

  // Strictly clipped inside sill crack behind central vertical window mullion
  let inner = "";
  inner += set.behindWindow;
  inner += `<defs><clipPath id="s15-crack"><rect x="82" y="752" width="916" height="293"/></clipPath></defs>`;
  inner += `<g clip-path="url(#s15-crack)">`;
  inner += drawYuleCatHead({
    x: lerp(935, 695, ease(p)),
    y: 928,
    scale: 1.38,
    facing: -1,
    yaw: -0.22,
    tilt: -4,
    expr: "stalk",
    eyeSlit: lerp(0.18, 0.13, ease(p)),
    jawOpen: 0.05,
    neck: true,
    bust: true,
    mist: true,
    rim: 0.98,
    breathPhase: t * 0.35,
    seed: 25,
  });
  inner += `</g>`;
  inner += set.interiorWall + set.windowFrame + set.foregroundTable;
  inner += set.front;

  return camWrap(inner, cam.sc, cam.dx, cam.dy) + LK.grade() + LK.vignette() + LK.grain(x.shot);
}

// ============================================================================
// S16 — Breathing Past Sól Straight at Grandma's Old Sleeve (37.4–40.6 s)
// ============================================================================
function drawS16(t, x) {
  LK.resetIds();
  resetIds();
  const p = clamp(x.u / Math.max(0.001, x.dur));
  LK.shotMood(x.shot, p);
  let inner = "";
  let cam = { sc: 1, dx: 0, dy: 0 };

  if (p < 0.46) {
    cam = { sc: lerp(1.06, 1.18, ease(p / 0.46)), dx: -25, dy: 0 };
    const set = drawBadstofa("sillCrack", t, {
      windowState: "shattered",
      tableState: "wedged",
      fire: 0.42,
      seed: 116,
      faces: [],
    });
    inner += set.behindWindow;
    inner += `<defs><clipPath id="s16-crack"><rect x="82" y="752" width="916" height="293"/></clipPath></defs>`;
    inner += `<g clip-path="url(#s16-crack)">`;
    inner += drawYuleCatHead({
      x: 695,
      y: 932,
      scale: 1.46,
      facing: -1,
      yaw: -0.24,
      tilt: -4,
      expr: "sniff",
      eyeSlit: 0.14,
      jawOpen: 0.0,
      neck: true,
      bust: true,
      mist: true,
      rim: 0.98,
      breathPhase: t * 0.45,
      seed: 26,
    });
    inner += `</g>`;
    inner += set.interiorWall + set.windowFrame + set.foregroundTable;
    inner += drawBreathMist(540, 962, { dir: -1, scale: 0.92, phase: -t * 0.5, opacity: 0.54 });
    inner += set.front;
  } else {
    const bU = ease((p - 0.46) / 0.54);
    cam = { sc: lerp(1.02, 1.09, bU), dx: 0, dy: 0 };
    const set = drawBadstofa("darkClose", t, { fire: 0.68, seed: 116, faces: [] });
    inner += set.back;

    // Amma's charcoal-brown wool shoulder & torso anchored cleanly off upper-left frame edge (ZERO severed cylinder!)
    inner += `<g>`;
    inner += `<path d="M-60,320 C175,355 355,480 398,715 C430,900 365,1180 285,1490 L-60,1520 Z" fill="${E.ammaDress}" stroke="${INK}" stroke-width="5"/>`;
    inner += `<path d="M180,440 C295,540 355,700 345,920 C335,1120 265,1340 215,1490 L285,1490 C365,1180 430,900 398,715 C355,480 250,410 180,440 Z" fill="${E.ammaDressS}" opacity="0.68"/>`;
    // Soft hint of Amma's worn cream apron along lower torso right edge
    inner += `<path d="M150,960 C245,980 295,1120 270,1490 L110,1510 C130,1260 135,1080 150,960 Z" fill="${E.ammaApron}" stroke="${INK}" stroke-width="3.6" opacity="0.88"/>`;
    inner += `</g>`;

    // Amma's worn patched charcoal-brown sleeve emerging organically out of her upper-left shoulder!
    inner += drawPatchCuffClose(475, 1055, 2.28, { rot: 12, shiver: x.u });
    // Seamless knitted shoulder-to-forearm cloth drape bridging over the left sleeve seam (zero blunt cut edge!)
    inner += `<path d="M-40,560 C115,575 235,695 255,865 C270,995 238,1135 168,1205 L-40,1220 Z" fill="${E.ammaDress}"/>`;
    inner += `<path d="M95,775 C175,805 228,845 258,868" fill="none" stroke="${INK}" stroke-width="5.5" stroke-linecap="round"/>`;
    inner += `<path d="M85,1125 C155,1148 212,1165 245,1176" fill="none" stroke="${INK}" stroke-width="5.5" stroke-linecap="round"/>`;
    inner += `<path d="M40,940 Q145,955 240,985 M35,1010 Q140,1025 238,1050" fill="none" stroke="${E.ammaDressS}" stroke-width="4.2" opacity="0.65"/>`;

    // Sól's FULL-SCALE crimson Nordic-star wool capelet shoulder in soft foreground lower-left (NEVER a tiny doll capelet!)
    inner += `<g opacity="0.96">${drawCapelet(30, 1690, 4.15, { state: "worn", claspOpen: false, rot: -12 })}</g>`;

    // Curling pale breath mist drifting past Sól's bright crimson Nordic wool straight onto Amma's stitched brown cuff patch!
    inner += drawBreathMist(lerp(240, 560, bU), lerp(1165, 1070, bU), { dir: 1, scale: 1.32, phase: t * 0.45, opacity: 0.66 });
    const mistOff = (t * 80) % 72;
    inner += `<g fill="none" stroke="${E.catMist}" stroke-linecap="round" opacity="0.44" stroke-dasharray="28 18">` +
      `<path d="M90,1290 Q280,1190 545,1065" stroke-width="9" stroke-dashoffset="${q(-mistOff)}"/>` +
      `<path d="M135,1345 Q335,1230 585,1095" stroke-width="6" stroke-dashoffset="${q(-mistOff * 0.85 - 24)}"/>` +
      `</g>`;
    inner += set.front;
  }

  return camWrap(inner, cam.sc, cam.dx, cam.dy) + LK.grade() + LK.vignette() + LK.grain(x.shot);
}

// ============================================================================
// S17 — Sól Follows Its Stare -> 0.5 s Breath -> Midnight CHIME 1 (40.6–43.5 s)
// ============================================================================
function drawS17(t, x) {
  LK.resetIds();
  resetIds();
  const p = clamp(x.u / Math.max(0.001, x.dur));
  LK.shotMood(x.shot, p);
  let inner = "";
  let cam = { sc: 1, dx: 0, dy: 0 };

  if (p < 0.58) {
    const aU = ease(p / 0.58);
    cam = { sc: lerp(1.16, 1.26, aU), dx: 12, dy: -52 };
    logSurface({ id: "floor", a: [-200, 1685], b: [1280, 1685] });

    // Coming out of S14 warm embrace: Sól stiffens & glances sharply DOWN-RIGHT straight at Amma's bare patched brown cuff!
    const As = actor(SOL, { dir: 1 });
    const s0 = play(x.u, As.stand(Math.max(2.6, x.dur + 0.4)));
    s0.pose.expr = { state: "fear", look: 1 };
    s0.pose.head = { ...s0.pose.head, nod: lerp(2, 16, aU), yaw: lerp(4, 14, aU) };
    const solAt = { x: 435, y: 1685, k: 160, yaw: 48, on: "floor" };

    // Keep Grandma's "L" arm smoothly resting on Sól's shoulder (identical to S14, zero V-elbow snap, Sól's face 100% clear!)
    const Gsol = sampleBody(SOL, s0.pose, solAt);
    const hugPtX = Gsol.R.P.shoulderR[0] + 10;
    const hugPtY = Gsol.R.P.shoulderR[1] + 22;

    const Aa = actor(AMMA, { dir: -1 });
    const aBase = play(x.u, Aa.stand(Math.max(2.6, x.dur + 0.4)));
    const ammaAt = { x: 695, y: 1685, k: 166, yaw: -48, on: "floor" };
    const txH = (hugPtX - ammaAt.x) / ammaAt.k;
    const tyH = (ammaAt.y - hugPtY) / ammaAt.k;
    const aHug = reachTo(Aa, { pose: aBase.pose, Y: ammaAt.yaw, x: aBase.x }, "L", () => [txH, tyH], {
      t: x.u, t0: -1, t1: 99, ramp: 0.01, step: false, lean: 4, pose: "open",
    });
    aHug.pose.expr = { state: "fear", look: -0.75 };

    const faces = [
      regFace(x, SOL, s0.pose, solAt, cam),
      regFace(x, AMMA, aHug.pose, ammaAt, cam),
    ];

    const set = drawBadstofa("hearthClose", t, { fire: 0.85, seed: 117, faces });
    inner += set.back;
    inner += drawWallClock(685, 540, 0.95, { minutesBeforeMidnight: 2, pendulumDeg: Math.sin(t * 3.1) * 8 });
    inner += drawSol(SOL, s0.pose, solAt, { capelet: "clasped" });
    inner += drawAmma(AMMA, aHug.pose, ammaAt);
    inner += set.front;
  } else {
    // Hold 11:59 (-9 deg, m=1) cleanly until p = 0.78, tick smoothly 1.0 -> 0.0 across 0.78..0.89, snap 12:00 at Chime 1 (p = 0.89)!
    const minBefore = p < 0.78 ? 1.0 : p < 0.89 ? lerp(1.0, 0.0, ease((p - 0.78) / 0.11)) : 0;
    const chime = p >= 0.89 ? Math.sin(clamp((p - 0.89) / 0.11) * Math.PI) : 0;
    cam = { sc: 1, dx: chime > 0 ? Math.sin(p * 140) * 6 * chime : 0, dy: 0 };

    const set = drawBadstofa("darkClose", t, { fire: 0.55, seed: 117, faces: [] });
    inner += set.back;
    inner += drawWallClock(540, 1080, 3.25, {
      minutesBeforeMidnight: minBefore,
      pendulumDeg: Math.sin(t * 3.1) * 9,
      chimePulse: chime,
    });
    inner += set.front;
  }

  return camWrap(inner, cam.sc, cam.dx, cam.dy) + LK.grade() + LK.vignette() + LK.grain(x.shot);
}

export const shots = [
  { shot: 9, draw: drawS09 },
  { shot: 10, draw: drawS10 },
  { shot: 11, draw: drawS11 },
  { shot: 12, draw: drawS12 },
  { shot: 13, draw: drawS13 },
  { shot: 14, draw: drawS14 },
  { shot: 15, draw: drawS15 },
  { shot: 16, draw: drawS16 },
  { shot: 17, draw: drawS17 },
];
