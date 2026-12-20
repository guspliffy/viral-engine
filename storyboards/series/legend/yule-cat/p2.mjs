// Legend: The Yule Cat (Jólakötturinn, Iceland) — Slice P2 (Shots S09–S17, posted 18.5–43.5 s).
// Built strictly from SHOT-SPEC-P2.md. Zero Math.random(), zero wall clock, zero clock numerals.
import * as LK from "../../../../tools/svg2d/lib/legend-yule-look.mjs";
import { drawBadstofa } from "../../../../tools/svg2d/lib/legend-yule-sets.mjs";
import {
  makeSol, makeAmma, drawSol, drawAmma, sampleBody, actor,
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
    const ang = lerp(2.15, 3.05, h1); // left-downward burst from shattered window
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

// ============================================================================
// S09 — PEAK 2: Glass Explodes & Front Brass Clasp Snaps Shut (18.5–21.5 s)
// ============================================================================
function drawS09(t, x) {
  LK.resetIds();
  resetIds();
  const p = clamp(x.u / Math.max(0.001, x.dur));
  const sc = lerp(1.06, 1.02, ease(p));
  const shake = p < 0.35 ? Math.sin(p * 110) * 14 * (1 - p / 0.35) : 0;
  const cam = { sc, dx: shake, dy: shake * 0.45 };

  logSurface({ id: "floor", a: [-200, 1620], b: [1280, 1620] });

  const Aa = actor(AMMA, { dir: 1 });
  const a0 = play(x.u, Aa.reach(1.8), Aa.stand(1.6));
  a0.pose.expr = { state: "fear", look: 0.9 };
  const ammaAt = { x: 268 + a0.x * 116, y: 1620, k: 116, yaw: a0.yaw, on: "floor" };

  const As = actor(SOL, { dir: 1 });
  const s0 = play(x.u, As.scream(Math.max(4.2, x.dur + 1.2)));
  s0.pose.expr = { state: "scream", look: 0.9 };
  const solAt = { x: 412, y: 1620, k: 110, yaw: s0.yaw, on: "floor" };

  const faces = [
    regFace(x, AMMA, a0.pose, ammaAt, cam),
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

  const stool = drawHearthStool(285, 1620, 1.02);
  let inner = "";
  inner += set.behindWindow;
  inner += drawYuleCatWindow({
    mode: "reach",
    facing: -1,
    x: lerp(855, 720, ease(p)),
    y: 855,
    scale: 1.24,
    reach: lerp(0.25, 0.90, ease(p)),
    expr: "roar",
    jawOpen: 0.92,
    breathPhase: t * 0.9,
    t,
    seed: 19,
  });
  inner += set.interiorWall + set.windowFrame + set.floorLights;
  inner += drawWallClock(205, 740, 1.05, { hour: 11, minute: 58, pendulumDeg: Math.sin(t * 3.1) * 8 });
  inner += stool.svg;
  inner += drawAmma(AMMA, a0.pose, ammaAt);
  inner += drawKnitting(228, 1305, 0.56, { loops: 12, tailLen: 0.58, rot: -15 });
  inner += drawSol(SOL, s0.pose, solAt, { capelet: p < 0.22 ? "draped" : "clasped" });
  if (p >= 0.22 && p <= 0.44) {
    const gr = 26 * Math.sin(((p - 0.22) / 0.22) * Math.PI);
    inner += star4(432, 1196, gr);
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
  const slamDy = p >= 0.18 && p <= 0.38 ? Math.sin((p - 0.18) * 120) * 10 : 0;
  const cam = { sc: lerp(1.01, 1.06, ease(p)), dx: 0, dy: slamDy };

  logSurface({ id: "floor", a: [-200, 1690], b: [1280, 1690] });

  const Aa = actor(AMMA, { dir: -1 });
  const a0 = play(x.u, Aa.stand(3.2));
  a0.pose.expr = { state: "fear", look: -0.9 };
  const ammaAt = { x: 910, y: 1690, k: 126, yaw: -45, on: "floor" };

  const As = actor(SOL, { dir: -1 });
  const s0 = play(x.u, As.stand(3.2));
  s0.pose.expr = { state: "fear", look: -0.95 };
  const solAt = { x: 755, y: 1690, k: 122, yaw: -50, on: "floor" };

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

  let inner = "";
  inner += set.behindWindow + set.interiorWall + set.windowFrame + set.floorLights;
  inner += drawWallClock(750, 690, 0.95, { hour: 11, minute: 58, pendulumDeg: Math.sin(t * 3.1) * 8 });
  inner += drawAmma(AMMA, a0.pose, ammaAt);
  inner += drawKnitting(862, 1320, 0.58, { loops: 12, tailLen: 0.58, rot: 14 });
  inner += drawSol(SOL, s0.pose, solAt, { capelet: "clasped", capeletWind: 0.35 });
  inner += set.foregroundTable;
  inner += drawYuleCatWindow({
    mode: "table",
    facing: 1,
    x: lerp(275, 368, ease(p)),
    y: 975,
    scale: 1.16,
    reach: lerp(0.35, 1.02, ease(p)),
    expr: "snarl",
    jawOpen: lerp(0.45, 0.84, ease(p)),
    breathPhase: t * 0.85,
    t,
    seed: 20,
  });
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
  const cam = { sc: lerp(1.01, 1.08, ease(p)), dx: 0, dy: 0 };

  logSurface({ id: "floor", a: [-200, 2450], b: [1280, 2450] });

  const As = actor(SOL, { dir: -1 });
  const s0 = play(x.u, As.stand(2.8));
  s0.pose.expr = { state: "fear", look: -0.95 };
  const solAt = { x: 860, y: 2450, k: 335, yaw: -52, on: "floor" };

  const faces = [regFace(x, SOL, s0.pose, solAt, cam)];
  const set = drawBadstofa("darkClose", t, { fire: 0.78, seed: 111, faces });

  const snX = lerp(255, 360, ease(clamp(p / 0.65))) + Math.sin(p * 18) * 3;
  const nx = snX + 125;
  const wisps = [
    `M660,1212 Q${q((660 + nx) * 0.5)},1182 ${q(nx)},1194`,
    `M655,1232 Q${q((655 + nx) * 0.52)},1216 ${q(nx - 4)},1204`,
    `M666,1252 Q${q((666 + nx) * 0.5)},1252 ${q(nx - 8)},1212`,
  ];

  let inner = "";
  inner += set.back;
  inner += drawSol(SOL, s0.pose, solAt, { capelet: "clasped", tear: 0.45 });
  inner += drawYuleCatHead({
    x: snX,
    y: 1160,
    scale: 1.92,
    facing: 1,
    yaw: 0.35,
    tilt: 6,
    expr: "sniff",
    eyeSlit: lerp(0.24, 0.14, ease(p)),
    jawOpen: 0.0,
    neck: true,
    mist: false,
    seed: 21,
  });
  inner += `<g fill="none" stroke="${E.catMist}" stroke-linecap="round" opacity="0.32" stroke-dasharray="18 14">`;
  wisps.forEach((d, i) => {
    const off = (t * 95 + i * 28) % 64;
    inner += `<path d="${d}" stroke-width="${i === 1 ? 6 : 4}" stroke-dashoffset="${q(off)}"/>`;
  });
  inner += `</g>`;
  inner += set.front;

  return camWrap(inner, cam.sc, cam.dx, cam.dy) + LK.grade() + LK.vignette() + LK.grain(x.shot);
}

// ============================================================================
// S12 — Disgusted Hiss & Violent Recoil Off Table (27.0–29.4 s)
// ============================================================================
function drawS12(t, x) {
  LK.resetIds();
  resetIds();
  const p = clamp(x.u / Math.max(0.001, x.dur));
  const recCam = ease(clamp((p - 0.22) / 0.55));
  const jolt = p >= 0.25 && p <= 0.55 ? Math.sin((p - 0.25) * 95) * 6 * (1 - (p - 0.25) / 0.30) : 0;
  const cam = { sc: lerp(1.06, 1.01, recCam), dx: lerp(0, 16, ease(p)) + jolt, dy: jolt * 0.4 };

  logSurface({ id: "floor", a: [-200, 1690], b: [1280, 1690] });

  const Aa = actor(AMMA, { dir: -1 });
  const a0 = play(x.u, Aa.stand(3.2));
  a0.pose.expr = { state: "fear", look: -0.9 };
  const ammaAt = { x: 910, y: 1690, k: 126, yaw: -45, on: "floor" };

  const As = actor(SOL, { dir: -1 });
  const s0 = play(x.u, As.stand(3.2));
  s0.pose.expr = { state: "fear", look: -0.95 };
  const solAt = { x: 755, y: 1690, k: 122, yaw: -50, on: "floor" };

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

  const rU = ease(clamp((p - 0.22) / 0.65));
  let inner = "";
  inner += set.behindWindow + set.interiorWall + set.windowFrame + set.floorLights;
  inner += drawWallClock(750, 690, 0.95, { hour: 11, minute: 58, pendulumDeg: Math.sin(t * 3.1) * 8 });
  inner += drawAmma(AMMA, a0.pose, ammaAt);
  inner += drawKnitting(862, 1320, 0.58, { loops: 12, tailLen: 0.58, rot: 14 });
  inner += drawSol(SOL, s0.pose, solAt, { capelet: "clasped", capeletWind: 0.35 });
  inner += set.foregroundTable;
  inner += drawYuleCatWindow({
    mode: "recoil",
    facing: 1,
    x: lerp(365, 205, rU),
    y: lerp(970, 885, rU),
    scale: 1.16,
    reach: lerp(0.95, 0.12, rU),
    expr: p < 0.24 ? "hiss" : "recoil",
    jawOpen: 0.84,
    breathPhase: t * 1.1,
    t,
    seed: 22,
  });
  inner += drawBreathMist(lerp(490, 350, rU), 920, { dir: 1, scale: 0.95, phase: t * 0.9, opacity: 0.65 });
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
  const ts = p < 0.42 ? "normal" : "wedged";
  const slamDx = p >= 0.42 && p <= 0.62 ? Math.sin((p - 0.42) * 130) * 13 * (1 - (p - 0.42) / 0.20) : 0;
  const cam = { sc: 1.03, dx: slamDx, dy: 0 };

  logSurface({ id: "floor", a: [-200, 1620], b: [1280, 1620] });

  const Aa = actor(AMMA, { dir: 1 });
  const a0 = play(x.u, Aa.reach(2.8));
  a0.pose.expr = { state: "stern", look: 0.9 };
  const ammaAt = { x: 438, y: 1620, k: 116, yaw: a0.yaw, on: "floor" };

  const As = actor(SOL, { dir: 1 });
  const s0 = play(x.u, As.reach(2.8));
  s0.pose.expr = { state: "stern", look: 0.9 };
  const solAt = { x: 352, y: 1620, k: 108, yaw: s0.yaw, on: "floor" };

  const faces = [
    regFace(x, AMMA, a0.pose, ammaAt, cam),
    regFace(x, SOL, s0.pose, solAt, cam),
  ];

  const set = drawBadstofa("wideWindow", t, {
    windowState: "shattered",
    tableState: ts,
    fire: 0.95,
    blizzard: p < 0.42 ? 1.1 : 0.65,
    seed: 113,
    faces,
  });

  const stool = drawHearthStool(265, 1620, 1.02);
  let inner = "";
  inner += set.behindWindow;
  inner += drawYuleCatWindow({
    mode: "outside",
    facing: -1,
    x: lerp(735, 925, ease(p)),
    y: 865,
    scale: 1.18,
    expr: "hiss",
    jawOpen: 0.82,
    t,
    seed: 23,
  });
  inner += set.interiorWall + set.windowFrame + set.floorLights;
  inner += drawWallClock(205, 740, 1.05, { hour: 11, minute: 58, pendulumDeg: Math.sin(t * 3.1) * 8 });
  inner += stool.svg;
  inner += drawKnitting(265, 1498, 0.56, { loops: 12, tailLen: 0.58, flat: true });
  if (p < 0.42) {
    const rot = lerp(0, -52, ease(p / 0.42));
    inner += `<g transform="translate(550,1360) rotate(${q(rot)}) translate(-550,-1360)">${set.foregroundTable}</g>`;
  } else {
    inner += set.foregroundTable;
  }
  inner += drawAmma(AMMA, a0.pose, ammaAt);
  inner += drawSol(SOL, s0.pose, solAt, { capelet: "clasped" });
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
  const cam = { sc: lerp(1.01, 1.045, ease(p)), dx: 0, dy: lerp(0, -10, ease(p)) };

  logSurface({ id: "floor", a: [-200, 1685], b: [1280, 1685] });

  const As = actor(SOL, { dir: 1 });
  const s0 = play(x.u, As.stand(2.4));
  s0.pose.expr = { state: "talk", talk: x.talk("L12", t), look: 0.75 };
  s0.pose.head = { ...s0.pose.head, nod: -6 };
  const solAt = { x: 435, y: 1685, k: 158, yaw: 46, on: "floor" };

  const Aa = actor(AMMA, { dir: -1 });
  const a0 = play(x.u, Aa.stand(2.4));
  a0.pose.expr = "warm";
  a0.pose.head = { ...a0.pose.head, nod: 8 };
  const ammaAt = { x: 755, y: 1685, k: 164, yaw: -48, on: "floor" };

  const faces = [
    regFace(x, SOL, s0.pose, solAt, cam),
    regFace(x, AMMA, a0.pose, ammaAt, cam),
  ];

  const set = drawBadstofa("hearthClose", t, { fire: 1.22, seed: 114, faces });
  const stool = drawHearthStool(885, 1685, 1.12);

  let inner = "";
  inner += set.back;
  inner += drawWallClock(685, 540, 0.95, { hour: 11, minute: 58, pendulumDeg: Math.sin(t * 3.0) * 7 });
  inner += stool.svg;
  inner += drawKnitting(885, 1552, 0.78, { loops: 12, tailLen: 0.58, flat: true });
  inner += drawSol(SOL, s0.pose, solAt, { capelet: "clasped", tear: 0.65 });
  inner += drawAmma(AMMA, a0.pose, ammaAt);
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
  const cam = { sc: lerp(1.01, 1.07, ease(p)), dx: 0, dy: 0 };

  const set = drawBadstofa("sillCrack", t, {
    windowState: "shattered",
    tableState: "wedged",
    fire: 0.42,
    seed: 115,
    faces: [],
  });

  let inner = "";
  inner += set.behindWindow;
  inner += drawYuleCatWindow({
    mode: "crackPeek",
    x: lerp(835, 520, ease(p)),
    y: 902,
    scale: 1.18,
    facing: -1,
    expr: "stalk",
    jawOpen: 0.06,
    breathPhase: t * 0.35,
    t,
    seed: 25,
  });
  inner += set.interiorWall + set.windowFrame + set.foregroundTable;
  inner += drawWallClock(205, 1485, 1.38, { hour: 11, minute: 59, pendulumDeg: Math.sin(t * 3.1) * 9 });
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
  let inner = "";
  let cam = { sc: 1, dx: 0, dy: 0 };

  if (p < 0.48) {
    cam = { sc: lerp(1.08, 1.20, ease(p / 0.48)), dx: 0, dy: 0 };
    const set = drawBadstofa("sillCrack", t, {
      windowState: "shattered",
      tableState: "wedged",
      fire: 0.42,
      seed: 116,
      faces: [],
    });
    inner += set.behindWindow;
    inner += drawYuleCatHead({
      x: 525,
      y: 925,
      scale: 1.52,
      facing: -1,
      yaw: -0.22,
      expr: "sniff",
      eyeSlit: 0.16,
      jawOpen: 0.0,
      neck: false,
      seed: 26,
    });
    inner += set.interiorWall + set.windowFrame + set.foregroundTable;
    inner += drawBreathMist(380, 955, { dir: -1, scale: 0.9, phase: -t * 0.5, opacity: 0.52 });
    inner += set.front;
  } else {
    const bU = ease((p - 0.48) / 0.52);
    cam = { sc: lerp(1.02, 1.10, bU), dx: 0, dy: 0 };
    const set = drawBadstofa("darkClose", t, { fire: 0.65, seed: 116, faces: [] });
    inner += set.back;
    inner += `<g opacity="0.88">${drawCapelet(110, 1170, 1.55, { state: "worn", claspOpen: false })}</g>`;
    inner += drawPatchCuffClose(610, 1140, 2.35, { rot: -7, shiver: x.u });
    inner += drawBreathMist(lerp(240, 560, bU), 1120, { dir: 1, scale: 1.25, phase: t * 0.45, opacity: 0.62 });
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
  let inner = "";
  let cam = { sc: 1, dx: 0, dy: 0 };

  if (p < 0.56) {
    const aU = ease(p / 0.56);
    cam = { sc: lerp(1.02, 1.08, p / 0.56), dx: 0, dy: 0 };
    logSurface({ id: "floor", a: [-200, 1685], b: [1280, 1685] });

    const As = actor(SOL, { dir: 1 });
    const s0 = play(x.u, As.stand(2.4));
    s0.pose.expr = { state: "fear", look: 0.95 };
    s0.pose.head = { ...s0.pose.head, nod: lerp(0, 14, aU) };
    const solAt = { x: 430, y: 1685, k: 162, yaw: 44, on: "floor" };

    const Aa = actor(AMMA, { dir: -1 });
    const a0 = play(x.u, Aa.stand(2.4));
    a0.pose.expr = { state: "fear", look: -0.6 };
    const ammaAt = { x: 755, y: 1685, k: 168, yaw: -45, on: "floor" };

    const faces = [
      regFace(x, SOL, s0.pose, solAt, cam),
      regFace(x, AMMA, a0.pose, ammaAt, cam),
    ];

    const set = drawBadstofa("hearthClose", t, { fire: 0.85, seed: 117, faces });
    inner += set.back;
    inner += drawSol(SOL, s0.pose, solAt, { capelet: "clasped" });
    inner += drawAmma(AMMA, a0.pose, ammaAt);
    inner += set.front;
  } else {
    const minBefore = p < 0.73 ? lerp(0.22, 0.01, ease((p - 0.56) / 0.17)) : 0;
    const chime = p >= 0.73 ? Math.sin(clamp((p - 0.73) / 0.27) * Math.PI) : 0;
    cam = { sc: 1, dx: chime > 0 ? Math.sin(p * 140) * 6 * chime : 0, dy: 0 };

    const set = drawBadstofa("darkClose", t, { fire: 0.55, seed: 117, faces: [] });
    inner += set.back;
    inner += drawWallClock(540, 1080, 3.15, {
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
