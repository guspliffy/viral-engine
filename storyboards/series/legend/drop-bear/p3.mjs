// The Drop Bear — Slice p3 (Shots S15-S21: Bulging Wire, Sniff Recoil, Warm Relief, Clouds, Trees Full, Exposed).
// Built strictly from SHOT-SPEC.md §3. Deterministic only (no Math.random(), no wall clock).
import * as LK from "../../../../tools/svg2d/lib/legend-dropbear-look.mjs";
import { setVerandaHammock, setSleepOutScreen, wireMesh, setYardWide, setVerandaClimax } from "../../../../tools/svg2d/lib/legend-dropbear-sets.mjs";
import * as DB from "../../../../tools/svg2d/lib/legend-dropbear-creature.mjs";
import {
  resetIds as resetCastIds, makeGirl, drawGirl, drawEarInset,
  makeGrandpa, drawGrandpa, drawBushHat, drawGrandpaSupine,
  drawJar, drawTorch, drawCricketBat, drawVerandaHammock,
} from "../../../../tools/svg2d/lib/legend-dropbear-cast.mjs";
import { ns, lerp, clamp, ease } from "../../../../tools/svg2d/lib/legend.mjs";
import { air, floorPool, bodyLight, faceBoxes } from "../../../../tools/svg2d/lib/folklore/light.mjs";
import { actor, play } from "../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { reachTo, holdProp } from "../../../../tools/svg2d/lib/folklore/stock/hold.mjs";
import { turnTo } from "../../../../tools/svg2d/lib/folklore/stock/turn.mjs";
import { walkTo } from "../../../../tools/svg2d/lib/folklore/stock/feet.mjs";
import { sitToStand } from "../../../../tools/svg2d/lib/kit/moves.mjs";
import { logSurface } from "../../../../tools/svg2d/lib/contacts.mjs";

const { E, INK, uid } = LK;

const cam = (cx, cy, s, dx = 0, dy = 0, rot = 0) =>
  `translate(${(540 + dx).toFixed(2)},${(960 + dy).toFixed(2)}) rotate(${rot.toFixed(3)}) scale(${ns(s)}) translate(${(-cx).toFixed(2)},${(-cy).toFixed(2)})`;

const toScr = (wx, wy, cx, cy, s, dx = 0, dy = 0) => [540 + dx + (wx - cx) * s, 960 + dy + (wy - cy) * s];

const exprOf = (base, id, t, x) => (id && x.talk(id, t) > 0.04 ? { state: "talk", talk: x.talk(id, t) } : base);

const postFx = (t, grainAmt = 0.036) => LK.grade() + LK.vignette() + LK.grain(Math.round(t * 30), grainAmt);

// Shared module instances for slice p3
const girl = makeGirl("girl");
const grandpa = makeGrandpa("grandpa");
const A_girl = actor(girl, { dir: 1 });
const A_gp = actor(grandpa, { dir: 1 });

// Wooden slatted veranda chair behind Grandpa (matches code-visual-proofs.mjs)
function drawPorchChair(cx, floorY, sc = 1) {
  const sw = 2.6 * sc;
  return `<g transform="translate(${cx.toFixed(1)},${floorY.toFixed(1)}) scale(${ns(sc)})" stroke="${INK}" stroke-width="${sw.toFixed(2)}" stroke-linejoin="round">` +
    `<rect x="-46" y="-175" width="14" height="175" fill="#6b4a34"/>` +
    `<rect x="30" y="-175" width="14" height="175" fill="#5a3d2a"/>` +
    `<rect x="-42" y="-164" width="80" height="16" fill="#7a563c"/>` +
    `<rect x="-42" y="-132" width="80" height="14" fill="#7a563c"/>` +
    `<rect x="-42" y="-102" width="80" height="14" fill="#7a563c"/>` +
    `<rect x="-50" y="-76" width="104" height="16" rx="3" fill="#886246"/>` +
    `<rect x="34" y="-60" width="13" height="60" fill="#6b4a34"/>` +
    `<rect x="-44" y="-60" width="13" height="60" fill="#7a563c"/>` +
    `<rect x="-40" y="-26" width="80" height="9" fill="#5e402c"/>` +
    `</g>`;
}

// Helper for Grandpa seated on veranda watch (shared across S18, S19, S20, S21)
function drawGrandpaWatch(t, { cx = 605, cy = 1458, k = 50, yaw = -34, torchRot = 175, beamLen = 260, beamSpread = 95, headTurn = 0, headNod = 0, blink = 0, brAmp = 0.015 } = {}) {
  const gpSit = sitToStand(0, { dir: "up" }, grandpa.def.prop);
  gpSit.expr = { state: "calm", look: yaw < 0 ? -0.2 : 0.2, up: 0 };
  gpSit.blink = blink;
  gpSit.breath = 0.5 + Math.sin(t * 2.1) * 0.45;
  gpSit.head = {
    nod: headNod + Math.sin(t * 1.4) * 1.3,
    turn: headTurn,
    tilt: Math.sin(t * 0.9) * 0.9,
  };

  let st = { pose: gpSit, Y: yaw, x: 0 };
  // Subtle breathing sway on reach targets
  const br = Math.sin(t * 1.8) * brAmp;
  st = reachTo(A_gp, st, "R", () => [1.02, 2.52 + br, 0.84], { t: 0, t0: -1, t1: 10, ramp: 0.2, step: false, pose: "hold" });
  st = reachTo(A_gp, st, "L", () => [0.24, 2.24 + br, 0.88], { t: 0, t0: -1, t1: 10, ramp: 0.2, step: false, pose: "hold" });

  const gpAt = { x: cx, y: cy, k, yaw: st.Y, on: "floor" };

  const torchHeld = holdProp(grandpa, st.pose, gpAt, "R", {
    id: "torch",
    grip: [18, 0],
    len: 95,
    turn: false,
    rot0: torchRot,
    k: 0.38,
    draw: (hx, hy, rot) => drawTorch(hx, hy, 0.38, { rot, on: true, beamLen, beamSpread }),
  });

  const batHeld = holdProp(grandpa, st.pose, gpAt, "L", {
    id: "bat",
    grip: [68, 0],
    len: 195,
    turn: false,
    rot0: 178,
    k: 0.49,
    draw: (hx, hy, rot) => drawCricketBat(hx, hy, 0.49, { rot }),
  });

  let svg = drawPorchChair(cx - 2, cy, 0.84);
  svg += drawGrandpa(grandpa, st.pose, gpAt, { hat: true, earSmear: false });
  svg += batHeld.svg;
  svg += torchHeld.svg;
  svg += bodyLight(grandpa, st.pose, gpAt, { from: [622, 1112], col: E.lampGlow, a: 0.34, heads: 6.5 });
  return svg;
}

// Helper for Girl peering behind the sleep-out fly-screen bay (S18, S19, S20, S21)
function drawGirlWindow(t, { x = 845, y = 1458, k = 48, yaw = -48, expr } = {}) {
  const gPose = {
    expr: expr ?? { state: "calm", look: -1, up: 0 },
    head: { nod: -4 + Math.sin(t * 1.6) * 1.0, turn: 0, tilt: Math.sin(t * 1.1) * 0.6 },
  };
  const gAt = { x, y, k, yaw, on: "floor" };
  const gcid = uid("gw");
  let svg = `<clipPath id="${gcid}"><rect x="768" y="1078" width="266" height="202"/></clipPath>`;
  svg += `<g clip-path="url(#${gcid})">`;
  svg += drawGirl(girl, gPose, gAt, { earSmear: true });
  svg += bodyLight(girl, gPose, gAt, { from: [895, 1185], col: E.lampGlow, a: 0.28, heads: 5.0 });
  svg += `</g>`;
  return svg;
}

// Helper for Girl seated in bed behind the purple wattle quilt (S15, S16, S17)
function drawGirlInBed(t, { x = 365, y = 1765, k = 130, yaw = 18, expr, pose, tremble = 0 } = {}) {
  logSurface({ id: "floor", a: [0, y], b: [1080, y] });
  const gAt = { x, y, k, yaw, on: "floor" };
  let p = pose;
  if (!p) {
    const sitP = sitToStand(0, { dir: "up" }, girl.def.prop);
    sitP.expr = expr ?? { state: "fear", up: -0.6 };
    const trNod = tremble ? Math.sin(t * 34) * tremble * 0.8 : 0;
    const trTurn = tremble ? Math.cos(t * 29) * tremble * 0.8 : 0;
    sitP.head = { nod: -12 + Math.sin(t * 2.2) * 1.2 + trNod, turn: trTurn, tilt: Math.sin(t * 1.5) * 0.8 };
    let st = { pose: sitP, Y: yaw, x: 0 };
    st = reachTo(A_girl, st, "L", () => [0.64, 2.90, 0.85], { t: 0, t0: -1, t1: 10, ramp: 0.2, step: false, pose: "open" });
    st = reachTo(A_girl, st, "R", () => [-0.18, 2.86, 0.94], { t: 0, t0: -1, t1: 10, ramp: 0.2, step: false, pose: "open" });
    p = st.pose;
  } else if (expr) {
    p = { ...p, expr };
  }
  const svg = drawGirl(girl, p, gAt, { earSmear: true });
  return svg + bodyLight(girl, p, gAt, { from: [850, 1265], col: E.lampGlow, a: 0.32, heads: 5.0 });
}

// ============================================================================
// S15 · Claws Bulging the Mesh (L15, CAP_Y = 285)
// ============================================================================
function draw15(t, x) {
  const p = clamp(x.u / Math.max(0.001, x.dur));
  LK.resetIds();
  resetCastIds();
  LK.mood(lerp(0.84, 0.92, p));

  const pushAmt = lerp(0.95, 1.75, ease(p));
  const S = setSleepOutScreen(t, {
    bulgeLeft: [344, 682],
    bulgeRight: [736, 682],
    bulgeNose: [540, 628],
    push: pushAmt,
  });

  const wireT = x.CUES?.WIRE_BULGE?.[0] ?? (x.t0 + 1.3);
  const shud = t >= wireT ? Math.sin(t * 62) * 2.4 : Math.sin(t * 14) * 0.4;
  const cx = 540;
  const cy = lerp(790, 765, ease(p));
  const s = lerp(1.26, 1.38, ease(p));

  const [wx0, wy0, wx1, wy1] = S.windowBox;
  const wcid = uid("wc15");
  const bearY = 628 + Math.sin(t * 5) * 3;
  const bearFace = p > 0.65 ? "snarl" : "sniff";

  let scene = S.back;
  // 2. Creature body behind warped wire (clipped cleanly to window opening)
  scene += `<clipPath id="${wcid}"><rect x="${wx0}" y="${wy0}" width="${wx1 - wx0}" height="${wy1 - wy0}"/></clipPath>`;
  scene += `<g clip-path="url(#${wcid})">`;
  scene += DB.drawScreenPush(540, bearY, 1.16, { face: bearFace, part: "bodyBehind", lookX: 0, lookY: 0.68, t, seed: 53 });
  scene += `</g>`;
  // 3. Warped fly-screen wire mesh bulging inward
  scene += S.mesh;
  // 4. All 10 claws piercing through in front of the wire mesh
  scene += DB.drawScreenPush(540, bearY, 1.16, { face: bearFace, part: "clawsThrough", t, seed: 53 });
  // 5. Headboard & pillows behind Girl
  scene += S.bedBack;
  // 6. Girl trembling below at bottom of frame
  scene += drawGirlInBed(t, { x: 365, y: 1765, k: 130, yaw: 18, tremble: 2.2, expr: { state: "fear", up: -0.7 } });
  // 7. Quilt front + bedside stool
  scene += S.quiltFront;

  const [bsx, bsy] = toScr(540, 615, cx, cy, s, shud);
  x.face(bsx, bsy, 115 * s);
  const [gsx, gsy] = toScr(332, 1310, cx, cy, s, shud);
  if (gsy < 1850) x.face(gsx, gsy, 68 * s);

  return `<g transform="${cam(cx, cy, s, shud)}">${scene}</g>` + postFx(t);
}

// ============================================================================
// S16 · Sniff & Recoil (L16, CAP_Y = 285)
// ============================================================================
function draw16(t, x) {
  const p = clamp(x.u / Math.max(0.001, x.dur));
  LK.resetIds();
  resetCastIds();

  let wRec = null;
  try { wRec = x.word("L16", "recoiled"); } catch {}
  const tRec = wRec != null ? Math.max(x.t0 + 1.55, wRec - 0.12) : x.t0 + x.dur * 0.56;
  const uRec = tRec - x.t0;
  const recP = ease(clamp((t - tRec) / 1.10));
  const recCam = ease(clamp((t - tRec) / 1.15));
  const pushP = ease(clamp((t - tRec) / 0.40));
  const isRecoil = t >= tRec;

  LK.mood(lerp(0.90, 0.25, ease(clamp((t - tRec) / 1.2))));

  const inhaleWave = Math.sin(clamp(x.u / 1.4) * Math.PI);
  const inhaleAtRec = Math.sin(clamp(uRec / 1.4) * Math.PI);
  const springRipple = isRecoil ? Math.sin((t - tRec) * 26) * 0.14 * Math.exp(-(t - tRec) * 4.5) : 0;
  const pushAmt = isRecoil ? Math.max(0, lerp(1.45, 0.0, pushP) + springRipple) : 1.45 + inhaleWave * 0.16;

  const baseBearY = 632 + Math.sin(uRec * 4.5) * 8;
  const bearY = isRecoil ? lerp(baseBearY, 140, recP) : 632 + Math.sin(x.u * 4.5) * 8;
  const baseBearScale = 1.16 + inhaleAtRec * 0.05;
  const bearScale = isRecoil ? lerp(baseBearScale, 0.92, recP) : 1.16 + inhaleWave * 0.05;
  const bearFace = isRecoil ? "snarl" : "sniff";

  const S = setSleepOutScreen(t, {
    bulgeLeft: [344, bearY + 54],
    bulgeRight: [736, bearY + 54],
    bulgeNose: [540, bearY],
    push: pushAmt,
  });

  const cx = 540;
  const cy = lerp(760, 820, recCam);
  const s = lerp(1.34, 1.12, recCam);
  const shud = isRecoil && t - tRec < 0.35 ? Math.sin((t - tRec) * 58) * 3.2 * (1 - (t - tRec) / 0.35) : 0;

  const [wx0, wy0, wx1, wy1] = S.windowBox;
  const wcid = uid("wc16");

  let scene = S.back;
  scene += `<clipPath id="${wcid}"><rect x="${wx0}" y="${wy0}" width="${wx1 - wx0}" height="${wy1 - wy0}"/></clipPath>`;
  scene += `<g clip-path="url(#${wcid})">`;
  scene += DB.drawScreenPush(540, bearY, bearScale, { face: bearFace, part: "bodyBehind", lookX: 0, lookY: isRecoil ? -0.35 : 0.7, t, seed: 53 });
  scene += `</g>`;
  scene += S.mesh;
  if (!isRecoil || pushP < 0.65) {
    scene += DB.drawScreenPush(540, bearY, bearScale, { face: bearFace, part: "clawsThrough", t, seed: 53 });
  }
  scene += S.bedBack;
  scene += drawGirlInBed(t, { x: 365, y: 1765, k: 130, yaw: 18, expr: { state: "fear", up: -0.6 }, tremble: isRecoil ? 0.8 : 1.6 });
  scene += S.quiltFront;

  if (bearY > 360) {
    const [bsx, bsy] = toScr(540, bearY - 12, cx, cy, s, shud);
    if (bsy - 110 * s >= 410) x.face(bsx, bsy, 110 * s);
  }
  const [gsx, gsy] = toScr(332, 1310, cx, cy, s, shud);
  if (gsy < 1850) x.face(gsx, gsy, 68 * s);

  return `<g transform="${cam(cx, cy, s, shud)}">${scene}</g>` + postFx(t);
}

// ============================================================================
// S17 · Breathless Realization (L17, CAP_Y = 380)
// ============================================================================
function draw17(t, x) {
  const p = clamp(x.u / Math.max(0.001, x.dur));
  LK.resetIds();
  resetCastIds();
  LK.mood(lerp(0.15, -0.22, ease(p)));

  const S = setSleepOutScreen(t, { push: 0 });
  const cx = lerp(415, 405, ease(p));
  const cy = lerp(1240, 1210, ease(p));
  const s = lerp(1.34, 1.44, ease(p));

  const sitP = sitToStand(0, { dir: "up" }, girl.def.prop);
  sitP.expr = { state: "calm", look: 0.2, up: -0.1 };
  sitP.head = { nod: -4 + Math.sin(t * 1.4) * 1.2, turn: 0, tilt: Math.sin(t * 1.1) * 0.8 };
  const br = Math.sin(t * 1.8) * 0.015;
  const targetAt = (u) => {
    const rp = ease(clamp(u / 0.75));
    return [
      lerp(-0.12, -0.72, rp),
      lerp(3.04, 3.28, rp) + br,
      lerp(0.85, -0.30, rp),
    ];
  };
  let st = { pose: sitP, Y: 42, x: 0 };
  st = reachTo(A_girl, st, "L", () => [0.58, 2.86 + br, 0.85], {
    t: x.u, t0: -1, t1: x.dur + 1, ramp: 0.25, step: false, pose: "open",
  });
  st = reachTo(A_girl, st, "R", targetAt, {
    t: x.u, t0: -1, t1: x.dur + 1, ramp: 0.25, step: false, pose: "open", touch: { id: "girl" },
  });

  let scene = S.back;
  scene += S.mesh;
  scene += S.bedBack;
  scene += drawGirlInBed(t, { x: 375, y: 1765, k: 132, yaw: 42, pose: st.pose });
  scene += S.quiltFront;
  scene += drawJar(975, 1345, 0.72, { state: "closed" });
  scene += air({ x: 850, y: 1265, r: 340, col: E.lampGlow, a: lerp(0.14, 0.22, ease(p)), faces: faceBoxes() });

  const [gsx, gsy] = toScr(302, 1303, cx, cy, s);
  x.face(gsx, gsy, 72 * s);

  return `<g transform="${cam(cx, cy, s)}">${scene}</g>` + postFx(t, 0.032);
}

// ============================================================================
// S18 · Fragile Warmth Relief (L18, CAP_Y = 380)
// ============================================================================
function draw18(t, x) {
  const p = clamp(x.u / Math.max(0.001, x.dur));
  LK.resetIds();
  resetCastIds();
  LK.mood(-0.30);

  const S = setYardWide(t);
  const cx = lerp(675, 655, ease(p));
  const cy = lerp(1285, 1275, ease(p));
  const s = lerp(1.70, 1.62, ease(p));

  logSurface({ id: "floor", a: [0, 1458], b: [1080, 1458] });

  const turnEnv = Math.sin(clamp((p - 0.30) / 0.50) * Math.PI);
  const headTurn = p >= 0.30 && p <= 0.80 ? lerp(0, 26, turnEnv) : 0;
  const headNod = p >= 0.30 && p <= 0.80 ? 7 * turnEnv : 0;
  const gpBlink = p > 0.35 && p < 0.43 ? 1 : 0;

  let scene = S.back;
  scene += drawGirlWindow(t, { x: 845, y: 1458, k: 48, yaw: -48, expr: { state: "calm", look: -1, up: 0 } });
  scene += drawGrandpaWatch(t, {
    cx: 605,
    cy: 1458,
    k: 50,
    yaw: -34,
    torchRot: 175 + Math.sin(x.u * 1.6) * 10,
    beamLen: 260,
    beamSpread: 95,
    headTurn,
    headNod,
    blink: gpBlink,
    brAmp: 0.025,
  });
  scene += S.porchFront;
  scene += S.frontOnly;

  const [gpsx, gpsy] = toScr(605, 1265, cx, cy, s);
  x.face(gpsx, gpsy, 32 * s);
  const [gsx, gsy] = toScr(845, 1225, cx, cy, s);
  x.face(gsx, gsy, 30 * s);

  return `<g transform="${cam(cx, cy, s)}">${scene}</g>` + postFx(t, 0.032);
}

// ============================================================================
// S19 · Clouds Part Over White Trees (L19, CAP_Y = 380)
// ============================================================================
function draw19(t, x) {
  const p = clamp(x.u / Math.max(0.001, x.dur));
  LK.resetIds();
  resetCastIds();
  LK.mood(lerp(0.25, 0.65, ease(p)));

  const S = setYardWide(t);
  const cx = lerp(585, 535, ease(p));
  const cy = lerp(495, 560, ease(p));
  const s = lerp(1.26, 1.10, ease(p));

  logSurface({ id: "floor", a: [0, 1458], b: [1080, 1458] });

  const leftDx = lerp(0, -420, ease(p));
  const rightDx = lerp(0, 390, ease(p));

  let scene = S.back;
  scene += drawGirlWindow(t, { x: 845, y: 1458, k: 48, yaw: -48, expr: { state: "calm", look: -1, up: 0 } });
  scene += drawGrandpaWatch(t, { cx: 605, cy: 1458, k: 50, yaw: -22, torchRot: 175 + Math.sin(x.u * 1.4) * 6 });
  scene += S.porchFront;
  scene += S.frontOnly;

  // Increasing cold silver moonlight flooding tall white ghost-gum trunks
  scene += air({ x: 895, y: 175, r: 580, col: E.moonHalo, a: lerp(0.08, 0.36, ease(p)) });

  // Subtle foreshadowing: single pair of cold pinpoint eyes flickering in upper crown
  if (p > 0.78) {
    const blink = lerp(0.95, 0.1, clamp((p - 0.78) / 0.22));
    scene += DB.eyeGlints(385, 125, 0.9, { blink, t });
  }

  // Two dark indigo night cloud bands sliding outward off the moon disc (895, 175)
  scene += `<g opacity="0.88" fill="#1b1740">`;
  scene += `<path transform="translate(${leftDx.toFixed(1)},0)" d="M-260,-40 C-80,45 140,18 320,62 C490,98 670,40 870,95 C945,115 955,215 895,248 C760,295 570,255 410,275 C200,300 -60,265 -260,290 Z"/>`;
  scene += `<path transform="translate(${rightDx.toFixed(1)},0)" d="M740,25 C890,-10 1060,35 1230,5 C1350,-15 1490,25 1620,60 L1620,315 C1440,340 1240,285 1040,305 C890,320 795,260 760,210 C725,160 695,65 740,25 Z"/>`;
  scene += `</g>`;

  return `<g transform="${cam(cx, cy, s)}">${scene}</g>` + postFx(t);
}

// ============================================================================
// S20 · The Trees Are Full (L20, LOCKED KEY, CAP_Y = 490)
// ============================================================================
function draw20(t, x) {
  const p = clamp(x.u / Math.max(0.001, x.dur));
  LK.resetIds();
  resetCastIds();
  LK.mood(lerp(0.68, 0.82, p));

  const S = setYardWide(t);
  const cx = 540;
  const cy = 960;
  const s = lerp(1.06, 1.00, ease(p));

  logSurface({ id: "floor", a: [0, 1458], b: [1080, 1458] });

  let scene = S.back;
  scene += drawGirlWindow(t, { x: 845, y: 1458, k: 48, yaw: -48, expr: { state: "fear", up: 0.45, look: -0.45 } });
  scene += drawGrandpaWatch(t, {
    cx: 605,
    cy: 1458,
    k: 50,
    yaw: -34,
    torchRot: 175 + Math.sin(t * 1.9) * 14,
    beamLen: 360,
    beamSpread: 135,
  });
  scene += S.porchFront;

  // Sequential eye-glint cascade across all 8 pairs
  const cascadeStart = (x.word ? x.word("L20", "every") : x.t0 + 2.1) - 0.3;
  const glints = [
    [385, 125], [480, 100], [965, 365], [188, 505],
    [895, 495], [645, 795], [940, 945], [195, 818],
  ];
  glints.forEach(([ex, ey], i) => {
    let openP = 0;
    if (i === 0) openP = clamp((x.u - 0.15) / 0.25);
    else if (i === 1) openP = clamp((x.u - 0.55) / 0.25);
    else openP = clamp((t - (cascadeStart + (i - 2) * 0.14)) / 0.22);
    if (openP > 0.01) {
      scene += DB.eyeGlints(ex, ey, 0.92 + (i % 2) * 0.16, { blink: lerp(0.95, 0, ease(openP)), t });
    }
  });

  // Three huge moonlit grey-furred hanging drop bears emerging on S.branches
  const bearOp = lerp(0.45, 1.0, ease(clamp((p - 0.10) / 0.45)));
  scene += air({ x: 535, y: 315, r: 95, col: E.moonHalo, a: 0.22 * bearOp });
  scene += air({ x: 242, y: 730, r: 95, col: E.moonHalo, a: 0.22 * bearOp });
  scene += air({ x: 920, y: 653, r: 95, col: E.moonHalo, a: 0.22 * bearOp });
  scene += `<g opacity="${bearOp.toFixed(3)}">`;
  scene += DB.drawHang(535, 196, 0.38, { face: "snarl", sil: null, armSpread: 0.85, reachY: 18, t, seed: 101 });
  scene += DB.drawHang(242, 622, 0.34, { face: "sniff", sil: null, armSpread: 0.82, reachY: 14, t, seed: 102 });
  scene += DB.drawHang(920, 545, 0.34, { face: "sniff", sil: null, armSpread: 0.82, reachY: 14, t, seed: 103 });
  scene += `</g>`;

  scene += S.frontOnly;

  // Faces (CAP_Y = 490 -> box 405..575)
  const [ubx, uby] = toScr(535, 337, cx, cy, s);
  x.face(ubx, uby, 38 * s);
  const [lbx, lby] = toScr(242, 747, cx, cy, s);
  x.face(lbx, lby, 34 * s);
  const [rbx, rby] = toScr(920, 670, cx, cy, s);
  x.face(rbx, rby, 34 * s);
  const [gpsx, gpsy] = toScr(605, 1265, cx, cy, s);
  x.face(gpsx, gpsy, 32 * s);
  const [gsx, gsy] = toScr(845, 1225, cx, cy, s);
  x.face(gsx, gsy, 30 * s);

  return `<g transform="${cam(cx, cy, s)}">${scene}</g>` + postFx(t);
}

// ============================================================================
// S21 · Grandpa Exposed (L21, CAP_Y = 380)
// ============================================================================
function draw21(t, x) {
  const p = clamp(x.u / Math.max(0.001, x.dur));
  LK.resetIds();
  resetCastIds();
  LK.mood(lerp(0.72, 0.82, p));

  const S = setYardWide(t);
  const cx = lerp(590, 598, ease(p));
  const cy = lerp(1245, 1225, ease(p));
  const s = lerp(2.65, 3.05, ease(p));

  logSurface({ id: "floor", a: [0, 1458], b: [1080, 1458] });

  const torchRot = 180 + Math.sin(t * 2.2) * 14;
  const shadowOp = lerp(0.0, 0.42, ease(p));

  let scene = S.back;
  // Faint ominous shadow creeping along the veranda rafters directly behind Grandpa's chair
  scene += `<g opacity="${shadowOp.toFixed(3)}" fill="#0d111d">`;
  scene += `<path d="M510,${(1095 + lerp(-28, 12, ease(p))).toFixed(1)} C555,1070 635,1080 675,${(1140 + lerp(-20, 26, ease(p))).toFixed(1)} C695,1185 680,1245 645,1270 C595,1290 540,1260 518,1215 Z"/>`;
  scene += `</g>`;

  scene += drawGirlWindow(t, { x: 845, y: 1458, k: 48, yaw: -48, expr: { state: "fear", up: 0.3, look: -0.6 } });
  scene += drawGrandpaWatch(t, {
    cx: 605,
    cy: 1458,
    k: 50,
    yaw: -52,
    torchRot,
    beamLen: 300,
    beamSpread: 110,
  });
  scene += air({ x: 645, y: 1220, r: 90, col: E.lampGlow, a: 0.28 });
  scene += S.porchFront;
  scene += S.frontOnly;

  const [gpsx, gpsy] = toScr(652, 1219, cx, cy, s);
  x.face(gpsx, gpsy, 32 * s);

  return `<g transform="${cam(cx, cy, s)}">${scene}</g>` + postFx(t);
}

export const shots = [
  { shot: 15, draw: draw15 },
  { shot: 16, draw: draw16 },
  { shot: 17, draw: draw17 },
  { shot: 18, draw: draw18 },
  { shot: 19, draw: draw19 },
  { shot: 20, draw: draw20 },
  { shot: 21, draw: draw21 },
];
