// Legend: The Drop Bear — Slice p4 (Shots S22–S28)
// Silent Overhang Ambush, Sideways Torchlight, Dry Glass, Sacrifice, Silence Sniff, Eye Lift & Highpoint Cut.
// Strictly follows SHOT-SPEC.md §4 and locked key-I10 composition (code-visual-proofs.mjs).
import * as LK from "../../../../tools/svg2d/lib/legend-dropbear-look.mjs";
import { setVerandaClimax } from "../../../../tools/svg2d/lib/legend-dropbear-sets.mjs";
import * as DB from "../../../../tools/svg2d/lib/legend-dropbear-creature.mjs";
import {
  resetIds as resetCastIds, makeGirl, drawGirl,
  makeGrandpa, drawGrandpa, drawBushHat, drawGrandpaSupine,
  drawJar, drawTorch, drawCricketBat,
} from "../../../../tools/svg2d/lib/legend-dropbear-cast.mjs";
import { ns, lerp, clamp, ease } from "../../../../tools/svg2d/lib/legend.mjs";
import { air } from "../../../../tools/svg2d/lib/folklore/light.mjs";
import { actor, play } from "../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { reachTo, holdProp } from "../../../../tools/svg2d/lib/folklore/stock/hold.mjs";
import { walkTo } from "../../../../tools/svg2d/lib/folklore/stock/feet.mjs";
import { kneel } from "../../../../tools/svg2d/lib/kit/moves.mjs";
import { logSurface } from "../../../../tools/svg2d/lib/contacts.mjs";

const girl = makeGirl("girl");
const grandpa = makeGrandpa("grandpa");

const INK = LK.E.ink || "#181020";
const E = LK.E;

// Safe camera framing clamped strictly inside 0..1080 x 0..1920 so zoomed/panned shots NEVER show canvas edges
const clampCam = (cx, cy, s) => {
  const sx = Math.max(1.0, s);
  const hw = 540 / sx;
  const hh = 960 / sx;
  return [Math.max(hw, Math.min(1080 - hw, cx)), Math.max(hh, Math.min(1920 - hh, cy)), sx];
};
const cam = (cx, cy, s, dx = 0, dy = 0, rot = 0) => {
  const [ccx, ccy, cs] = clampCam(cx, cy, s);
  return `translate(${(540 + dx).toFixed(2)},${(960 + dy).toFixed(2)}) rotate(${rot.toFixed(3)}) scale(${ns(cs)}) translate(${(-ccx).toFixed(2)},${(-ccy).toFixed(2)})`;
};
const toScr = (wx, wy, cx, cy, s, dx = 0, dy = 0) => {
  const [ccx, ccy, cs] = clampCam(cx, cy, s);
  return [540 + dx + (wx - ccx) * cs, 960 + dy + (wy - ccy) * cs];
};
const BG_FILL = `<rect x="-900" y="-900" width="2900" height="3800" fill="#181224"/>`;

const exprOf = (base, id, t, x) => (id && x.talk(id, t) > 0.04 ? { state: "talk", talk: x.talk(id, t) } : base);

let _id = 0;
const uid = (p) => `p4_${p}_${++_id}`;

function reset(th) {
  _id = 0;
  LK.resetIds();
  resetCastIds();
  LK.mood(th);
}

// Smooth feathered sideways torch beam cast from the fallen metal torch in lower-left foreground (locked key-I10 layout)
function drawFallenTorch(tx = 262, ty = 1742, scale = 1.08, rot = 164, beamAlpha = 1) {
  const beamId = uid("tbm");
  const lx = tx + 98 * scale;
  const ly = ty - 27 * scale;
  let s = "";
  if (beamAlpha > 0.01) {
    s += `<defs><linearGradient id="${beamId}" x1="${(lx - 25).toFixed(1)}" y1="${(ly + 15).toFixed(1)}" x2="1040" y2="1520" gradientUnits="userSpaceOnUse">` +
      `<stop offset="0%" stop-color="${E.lampCore}" stop-opacity="${(0.52 * beamAlpha).toFixed(3)}"/>` +
      `<stop offset="48%" stop-color="${E.torchBeam}" stop-opacity="${(0.34 * beamAlpha).toFixed(3)}"/>` +
      `<stop offset="100%" stop-color="${E.torchBeam}" stop-opacity="0"/>` +
      `</linearGradient></defs>`;
    s += `<path d="M${(lx - 28).toFixed(1)},${(ly - 20).toFixed(1)} L1080,1360 L1080,1785 L${(lx - 10).toFixed(1)},${(ly + 55).toFixed(1)} Z" fill="url(#${beamId})" style="mix-blend-mode:screen"/>`;
  }
  s += drawTorch(tx, ty, scale, { rot, on: false });
  if (beamAlpha > 0.01) {
    s += `<ellipse cx="${lx.toFixed(1)}" cy="${ly.toFixed(1)}" rx="${(18 * scale / 1.08).toFixed(1)}" ry="${(44 * scale / 1.08).toFixed(1)}" transform="rotate(${(rot - 180).toFixed(1)} ${lx.toFixed(1)} ${ly.toFixed(1)})" fill="${E.torchBeam}" stroke="${INK}" stroke-width="3.2"/>`;
    s += `<ellipse cx="${(lx + 4).toFixed(1)}" cy="${(ly - 1).toFixed(1)}" rx="${(11 * scale / 1.08).toFixed(1)}" ry="${(27 * scale / 1.08).toFixed(1)}" transform="rotate(${(rot - 180).toFixed(1)} ${(lx + 4).toFixed(1)} ${(ly - 1).toFixed(1)})" fill="#fff4c4"/>`;
  }
  return s;
}

// Consistent fallen floor props across S23–S27 (zero blood, bone-dry empty jar!)
const HAT_POS = [495, 1630, 114, 12];
const BAT_POS = [295, 1665, 0.92, -16];
const JAR_POS = [792, 1680, 0.94];
const GP_SUP = [525, 1502, 108, 6];
const GIRL_FLOOR = 1580;

// Soft directional rim highlight over a silhouette
function rimWash(cx, cy, r, col, a, mode = "screen") {
  const id = uid("rim");
  return (
    `<defs><radialGradient id="${id}" cx="50%" cy="50%" r="50%">` +
    `<stop offset="0%" stop-color="${col}" stop-opacity="${a.toFixed(3)}"/>` +
    `<stop offset="100%" stop-color="${col}" stop-opacity="0"/>` +
    `</radialGradient></defs>` +
    `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${r.toFixed(1)}" fill="url(#${id})" style="mix-blend-mode:${mode}" pointer-events="none"/>`
  );
}

// Three dry sickle-shaped eucalyptus leaves drifting down onto Grandpa's bush hat
function drawDryLeaf(cx, cy, rot = 0, sc = 1) {
  return (
    `<g transform="translate(${cx.toFixed(1)},${cy.toFixed(1)}) rotate(${rot.toFixed(1)}) scale(${sc.toFixed(3)})">` +
    `<path d="M-34,4 Q-6,-14 36,-4 Q4,18 -34,4 Z" fill="#8ca47c" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>` +
    `<path d="M-28,3 Q4,-1 30,-3" fill="none" stroke="#4f6346" stroke-width="1.8" stroke-linecap="round"/>` +
    `</g>`
  );
}

// Kneeling Girl helper — clean yaw -48 (zero hair-line over eye!), planted feet on veranda floorboards
function drawKneelingGirl(atX, atY, k, poseOpts = {}, earSmear = false) {
  const knP = kneel(1.2, { dir: "down", knees: "both", dur: 1.0 }, girl.def.prop);
  knP.expr = poseOpts.expr ?? { state: "fear", up: 0.95, look: -0.78 };
  knP.head = poseOpts.head ?? { nod: -18, turn: 0, tilt: 0 };
  const Ag = actor(girl, { dir: -1 });
  let gst = { pose: knP, Y: poseOpts.yaw ?? -48, x: 0 };
  if (poseOpts.reachL) {
    gst = reachTo(Ag, gst, "L", () => poseOpts.reachL, { t: 0, t0: -1, t1: 10, ramp: 0.2, step: false, pose: poseOpts.handPoseL ?? "open" });
  }
  if (poseOpts.reachR) {
    gst = reachTo(Ag, gst, "R", () => poseOpts.reachR, { t: 0, t0: -1, t1: 10, ramp: 0.2, step: false, pose: poseOpts.handPoseR ?? "open" });
  }
  const gAt = { x: atX, y: atY, k, yaw: gst.Y, on: "floor" };
  let svg = drawGirl(girl, gst.pose, gAt, { earSmear });
  if (poseOpts.tears) {
    const faceX = atX - k * 0.14;
    const faceY = atY - k * 3.04;
    svg += `<path d="M${(faceX - 5).toFixed(1)},${(faceY + 4).toFixed(1)} Q${(faceX - 9).toFixed(1)},${(faceY + 18).toFixed(1)} ${(faceX - 6).toFixed(1)},${(faceY + 30).toFixed(1)}" fill="none" stroke="#dcecff" stroke-width="2.6" stroke-linecap="round" opacity="0.82"/>`;
  }
  return { svg, gst, gAt };
}

// ============================================================================
// S22 · Silent Overhang Ambush (L22–L23, CAP_Y = 380)
// ============================================================================
function draw22(t, x) {
  const p = clamp(x.u / Math.max(0.01, x.dur));
  const th = lerp(0.75, 0.92, p);
  reset(th);

  const S = setVerandaClimax(t);
  const tLeaves = x.CUES.LEAVES_BRUSH?.[0] ?? (x.t0 + 1.2);
  const tThud = x.CUES.AMBUSH_THUD?.[0] ?? (x.t0 + 3.25);
  const tBat = x.CUES.BAT_CLATTER?.[0] ?? (tThud + 0.30);

  const jolt = t >= tThud && t < tThud + 0.34
    ? Math.sin((t - tThud) * 68) * 22 * (1 - (t - tThud) / 0.34)
    : 0;
  const cx = lerp(520, 540, ease(p));
  const cy = lerp(1140, 1210, ease(p));
  const s = lerp(1.12, 1.06, ease(p));
  const dx = jolt;
  const dy = jolt * 0.7;

  let body = BG_FILL + S.back;

  if (t < tThud) {
    // Phase 1: Grandpa stands facing right on watch, massive silent predator shadow descends behind him
    logSurface({ id: "floor", a: [0, 1560], b: [1080, 1560] });
    const shP = ease(clamp(x.u / Math.max(0.2, tThud - x.t0)));
    body += `<g opacity="${lerp(0.18, 0.54, shP).toFixed(3)}">` +
      DB.drawHang(225, 195, 0.98, { face: "dark", sil: "#181224", armSpread: 1.05, reachY: lerp(20, 155, shP), t }) +
      `</g>`;

    const lookUpP = ease(clamp((t - tLeaves) / 0.55));
    const gpPose = {
      expr: { state: lookUpP > 0.25 ? "fear" : "stern", up: lerp(0, -0.7, lookUpP), look: 0.3 },
      head: { nod: lerp(0, -16, lookUpP), turn: 0, tilt: 0 },
    };
    const Agp = actor(grandpa, { dir: 1 });
    let st = { pose: gpPose, Y: 48, x: 0 };
    st = reachTo(Agp, st, "R", () => [1.05, 2.75, 0.85], { t, t0: -1, t1: 100, ramp: 0.2, step: false, pose: "hold" });
    st = reachTo(Agp, st, "L", () => [0.32, 2.30, 0.88], { t, t0: -1, t1: 100, ramp: 0.2, step: false, pose: "hold" });
    const gpAt = { x: 525, y: 1560, k: 112, yaw: st.Y, on: "floor" };

    const torchHeld = holdProp(grandpa, st.pose, gpAt, "R", {
      id: "torch22", grip: [18, 0], len: 95, turn: false, rot0: 175, k: 0.58,
      draw: (px, py, rot) => drawTorch(px, py, 0.58, { rot, on: true, beamLen: 500, beamSpread: 175 }),
    });
    const batHeld = holdProp(grandpa, st.pose, gpAt, "L", {
      id: "bat22", grip: [68, 0], len: 195, turn: false, rot0: 178, k: 0.72,
      draw: (px, py, rot) => drawCricketBat(px, py, 0.72, { rot }),
    });

    body += drawGrandpa(grandpa, st.pose, gpAt, { hat: true, earSmear: false });
    body += batHeld.svg;
    body += torchHeld.svg;

    // Three dry sickle eucalyptus leaves drifting down onto Grandpa's hat brim
    const leafSpecs = [
      [495, 240, 1020, 0.00, 18, 0.92],
      [530, 220, 1012, 0.12, -26, 1.0],
      [562, 255, 1028, 0.24, 34, 0.86],
    ];
    for (const [lx0, y0, y1, delay, r0, lsc] of leafSpecs) {
      const lp = clamp((t - (tLeaves - 0.55) - delay) / 0.85);
      if (lp > 0 && lp < 1.35) {
        const lpe = ease(Math.min(1, lp));
        const lx = lx0 + Math.sin(lp * 7 + delay * 10) * 18;
        const ly = lerp(y0, y1, lpe) + Math.max(0, lp - 1) * 140;
        const lrot = r0 + Math.sin(lp * 9) * 28;
        body += drawDryLeaf(lx, ly, lrot, lsc);
      }
    }

    const [fsx, fsy] = toScr(525, 1560 - 5.1 * 112, cx, cy, s, dx, dy);
    x.face(fsx, fsy, 58 * s);
  } else {
    // Phase 2: Instant drop impact! Grandpa collapses supine, props scatter, bear lands crouched over him
    const after = t - tThud;
    const hatP = ease(clamp(after / 0.40));
    const batP = ease(clamp((t - tBat) / 0.35));
    const torchP = ease(clamp(after / 0.48));

    // Warm window glow & Girl silhouette screaming L23 from left recessed window
    const screamOn = t >= (x.LINE.L23?.at ?? tThud + 1.0) - 0.15;
    body += `<g opacity="${screamOn ? "0.95" : "0.62"}">` +
      `<rect x="10" y="260" width="74" height="390" fill="${E.lampGlow}" opacity="0.58"/>` +
      `<circle cx="46" cy="482" r="24" fill="#1b1224"/>` +
      `<path d="M22,510 Q46,496 72,510 L76,645 L18,645 Z" fill="#1b1224"/>` +
      `</g>`;

    // Fallen torch rolls sideways to lower-left casting golden beam across Grandpa & Bear
    const tx = lerp(580, 262, torchP);
    const ty = lerp(1465, 1742, torchP);
    const trot = lerp(175, 164, torchP);
    body += drawFallenTorch(tx, ty, 1.08, trot, lerp(0.55, 1.0, torchP));

    // Drop Bear crouched over Grandpa
    body += DB.drawCrouchOver(355, 1485, 1.12, { gaze: "down", headTurn: 0, face: "snarl", t, seed: 73 });

    // Grandpa supine on floorboards (ZERO blood, ZERO wounds!)
    body += drawGrandpaSupine(GP_SUP[0], GP_SUP[1], GP_SUP[2], { rot: GP_SUP[3], flip: true, earSmear: false });

    // Bush hat arcs off Grandpa onto boards
    const hx = lerp(520, HAT_POS[0], hatP);
    const hy = lerp(980, HAT_POS[1], hatP) - Math.sin(hatP * Math.PI) * 140;
    body += drawBushHat(hx, hy, HAT_POS[2], HAT_POS[3] * hatP);

    // Cricket bat clatters across floorboards
    const bx = lerp(560, BAT_POS[0], batP);
    const by = lerp(1440, BAT_POS[1], batP);
    body += drawCricketBat(bx, by, BAT_POS[2], { rot: lerp(42, BAT_POS[3], batP) });

    const [bsx, bsy] = toScr(450, 1235, cx, cy, s, dx, dy);
    x.face(bsx, bsy, 84 * s);
  }

  body += S.front;
  return `<g transform="${cam(cx, cy, s, dx, dy)}">${body}</g>` + LK.grade() + LK.vignette() + LK.grain(Math.round(t * 30), 0.036);
}

// ============================================================================
// S23 · Climax — Sideways Torchlight (L24, CAP_Y = 380)
// ============================================================================
function draw23(t, x) {
  const p = clamp(x.u / Math.max(0.01, x.dur));
  reset(0.88);
  logSurface({ id: "floor", a: [0, GIRL_FLOOR], b: [1080, GIRL_FLOOR] });

  const S = setVerandaClimax(t);
  const cx = lerp(540, 560, ease(p));
  const cy = lerp(1195, 1215, ease(p));
  const s = lerp(1.06, 1.12, ease(p));

  let body = BG_FILL + S.back;
  body += drawFallenTorch(262, 1742, 1.08, 164, 1.0);
  body += DB.drawCrouchOver(355, 1485, 1.12, { gaze: "down", headTurn: 0, face: "snarl", t, seed: 73 });
  body += rimWash(450, 1290, 260, E.torchBeam, 0.14);
  body += drawGrandpaSupine(GP_SUP[0], GP_SUP[1], GP_SUP[2], { rot: GP_SUP[3], flip: true, earSmear: false });
  body += drawBushHat(HAT_POS[0], HAT_POS[1], HAT_POS[2], HAT_POS[3]);
  body += drawCricketBat(BAT_POS[0], BAT_POS[1], BAT_POS[2], { rot: BAT_POS[3] });

  // Girl bursts out barefoot from the right doorway clutching closed yellow-lid jar
  const Ag = actor(girl, { dir: -1 });
  const runDur = Math.max(1.2, x.dur * 0.72);
  const clip23 = walkTo(Ag, { pose: Ag.rest(0).pose, Y: -48, x: 1.28 }, 0, { dur: runDur });
  let gst = play(Math.min(x.u, clip23.dur), clip23);
  gst = {
    ...gst,
    Y: -48,
    pose: {
      ...gst.pose,
      expr: { state: "fear", look: -0.78, up: 0.25 },
      head: { nod: -6, turn: 0, tilt: 0 },
    },
  };
  gst = reachTo(Ag, gst, "R", () => [-0.85, 2.55, 0.85], { t, t0: -1, t1: 100, ramp: 0.2, step: false, pose: "grip" });
  const gx = 882 + gst.x * 120;
  const gAt = { x: gx, y: GIRL_FLOOR, k: 120, yaw: gst.Y, on: "floor" };
  const jarHeld = holdProp(girl, gst.pose, gAt, "R", {
    id: "jar23", grip: [0, 0], len: 60, turn: false, rot0: 0, k: 0.62,
    draw: (px, py) => drawJar(px, py, 0.62, { state: "closed" }),
  });
  body += drawGirl(girl, gst.pose, gAt, { earSmear: true });
  body += jarHeld.svg;
  body += air({ x: 385, y: 1715, r: 280, col: E.torchBeam, a: 0.22 });
  body += S.front;

  const [bsx, bsy] = toScr(450, 1235, cx, cy, s);
  const [gsx, gsy] = toScr(gx, GIRL_FLOOR - 4.5 * 120, cx, cy, s);
  const [psx, psy] = toScr(610, 1515, cx, cy, s);
  x.face(bsx, bsy, 80 * s);
  x.face(gsx, gsy, 56 * s);
  x.face(psx, psy, 44 * s);

  return `<g transform="${cam(cx, cy, s)}">${body}</g>` + LK.grade() + LK.vignette() + LK.grain(Math.round(t * 30), 0.036);
}

// ============================================================================
// S24 · Dry Glass (L25, CAP_Y = 380)
// ============================================================================
function draw24(t, x) {
  const p = clamp(x.u / Math.max(0.01, x.dur));
  reset(0.86);
  logSurface({ id: "floor", a: [0, GIRL_FLOOR], b: [1080, GIRL_FLOOR] });

  const S = setVerandaClimax(t);
  const tRoll = x.CUES.JAR_ROLL?.[0] ?? (x.t0 + x.dur * 0.58);
  const cx = lerp(685, 705, ease(p));
  const cy = lerp(1245, 1260, ease(p));
  const s = lerp(1.34, 1.44, ease(p));

  let body = BG_FILL + S.back;
  body += drawFallenTorch(262, 1742, 1.08, 164, 1.0);
  body += DB.drawCrouchOver(355, 1485, 1.12, { gaze: "down", headTurn: 0, face: "sniff", t, seed: 73 });
  body += drawGrandpaSupine(GP_SUP[0], GP_SUP[1], GP_SUP[2], { rot: GP_SUP[3], flip: true, earSmear: false });
  body += drawBushHat(HAT_POS[0], HAT_POS[1], HAT_POS[2], HAT_POS[3]);
  body += drawCricketBat(BAT_POS[0], BAT_POS[1], BAT_POS[2], { rot: BAT_POS[3] });

  // Bone-dry empty brown glass jar (ZERO spill!)
  const rollP = ease(clamp((t - tRoll) / 0.55));
  if (t < tRoll) {
    // Girl jams fingers into open dry glass jar right in front of her knees
    const kn = drawKneelingGirl(882, GIRL_FLOOR, 120, {
      yaw: -48,
      expr: { state: "fear", look: -0.78, up: 0.2 },
      head: { nod: 10, turn: 0, tilt: 0 },
      reachL: [-1.18, 1.18, 0.72],
      reachR: [-0.95, 1.32, 0.85],
      handPoseL: "grip",
      handPoseR: "grip",
    }, true);
    body += kn.svg;
    body += drawJar(745, 1545, 0.74, { state: "tippedEmpty" });
  } else {
    // Empty jar tips and rolls smoothly across the lit boards to locked JAR_POS (792, 1680)
    const kn = drawKneelingGirl(882, GIRL_FLOOR, 120, {
      yaw: -48,
      expr: { state: "fear", look: -0.78, up: 0.35 },
      head: { nod: 4, turn: 0, tilt: 0 },
      reachL: [-1.25, 0.98, 0.58],
      reachR: [-1.05, 0.88, 0.75],
    }, true);
    body += kn.svg;
    const jx = lerp(745, JAR_POS[0], rollP);
    const jy = lerp(1545, JAR_POS[1], rollP);
    const jsc = lerp(0.74, JAR_POS[2], rollP);
    body += drawJar(jx, jy, jsc, { state: "tippedEmpty" });
  }

  body += air({ x: 385, y: 1715, r: 280, col: E.torchBeam, a: 0.22 });
  body += S.front;

  const [gsx, gsy] = toScr(882, GIRL_FLOOR - 3.05 * 120, cx, cy, s);
  const [bsx, bsy] = toScr(450, 1235, cx, cy, s);
  const [psx, psy] = toScr(610, 1515, cx, cy, s);
  x.face(gsx, gsy, 56 * s);
  x.face(bsx, bsy, 72 * s);
  x.face(psx, psy, 44 * s);

  return `<g transform="${cam(cx, cy, s)}">${body}</g>` + LK.grade() + LK.vignette() + LK.grain(Math.round(t * 30), 0.036);
}

// ============================================================================
// S25 · Comment Magnet #2 — The Impossible Sacrifice (L26, CAP_Y = 380)
// ============================================================================
function draw25(t, x) {
  const p = clamp(x.u / Math.max(0.01, x.dur));
  // Brief heartbreaking solo-cello glow breaking through terror!
  const th = lerp(0.84, 0.52, Math.sin(p * Math.PI));
  reset(th);
  logSurface({ id: "floor", a: [0, GIRL_FLOOR], b: [1080, GIRL_FLOOR] });

  const S = setVerandaClimax(t);
  const tSwap = x.word("L26", "smeared") ?? (x.t0 + x.dur * 0.54);
  const cx = lerp(675, 655, ease(p));
  const cy = lerp(1245, 1235, ease(p));
  const s = lerp(1.34, 1.46, ease(p));

  const girlSmear = t < tSwap - 0.10;
  const gpSmear = t >= tSwap + 0.25;

  let body = BG_FILL + S.back;
  body += drawFallenTorch(262, 1742, 1.08, 164, 1.0);
  body += DB.drawCrouchOver(355, 1485, 1.12, { gaze: "down", headTurn: 0, face: "sniff", t, seed: 73 });
  body += drawGrandpaSupine(GP_SUP[0], GP_SUP[1], GP_SUP[2], { rot: GP_SUP[3], flip: true, earSmear: gpSmear });
  body += drawBushHat(HAT_POS[0], HAT_POS[1], HAT_POS[2], HAT_POS[3]);
  body += drawCricketBat(BAT_POS[0], BAT_POS[1], BAT_POS[2], { rot: BAT_POS[3] });
  body += drawJar(JAR_POS[0], JAR_POS[1], JAR_POS[2], { state: "tippedEmpty" });

  if (t < tSwap) {
    // First half: Girl raises hand cleanly beside/behind her ear (never covering her eyes/nose!)
    const wipe = ease(clamp(x.u / Math.max(0.4, tSwap - x.t0)));
    const kn = drawKneelingGirl(882, GIRL_FLOOR, 120, {
      yaw: -48,
      expr: { state: "stern", look: -0.78, up: 0.1 },
      head: { nod: 4, turn: 0, tilt: -4 },
      reachL: [-0.82, 2.38 + wipe * 0.16, 0.36],
      reachR: [-1.18, 0.92, 0.72],
      handPoseL: "open",
      handPoseR: "open",
      tears: true,
    }, girlSmear);
    body += kn.svg;
  } else {
    // Second half: Girl leans bravely under the bear's snout to smear paste behind Grandpa's ear
    const reachP = ease(clamp((t - tSwap) / 0.55));
    const kn = drawKneelingGirl(882, GIRL_FLOOR, 120, {
      yaw: -48,
      expr: { state: "stern", look: -0.82, up: 0.2 },
      head: { nod: 8, turn: 0, tilt: -6 },
      reachL: [-1.36, 1.08, 0.52],
      reachR: [lerp(-1.18, -1.55, reachP), lerp(0.92, 0.88, reachP), 0.65],
      handPoseL: "open",
      handPoseR: "open",
      tears: true,
    }, girlSmear);
    body += kn.svg;
  }

  body += air({ x: 385, y: 1715, r: 280, col: E.torchBeam, a: 0.24 });
  body += S.front;

  const [gsx, gsy] = toScr(882, GIRL_FLOOR - 3.05 * 120, cx, cy, s);
  const [bsx, bsy] = toScr(450, 1235, cx, cy, s);
  const [psx, psy] = toScr(610, 1515, cx, cy, s);
  x.face(gsx, gsy, 56 * s);
  x.face(bsx, bsy, 72 * s);
  x.face(psx, psy, 44 * s);

  return `<g transform="${cam(cx, cy, s)}">${body}</g>` + LK.grade() + LK.vignette() + LK.grain(Math.round(t * 30), 0.036);
}

// ============================================================================
// S26 · Horror Silence Drop (L27, 1.4 s Dead Silence + Sniff -> Pull Back)
// ============================================================================
function draw26(t, x) {
  const p = clamp(x.u / Math.max(0.01, x.dur));
  const l27At = x.LINE.L27?.at ?? (x.t0 + 1.4);
  const tSniff = x.CUES.CLIMAX_SNIFF?.[0] ?? (x.t0 + 0.72);
  const p2 = ease(clamp((t - l27At) / 1.1));
  const th = lerp(0.86, 0.72, p2);
  reset(th);
  logSurface({ id: "floor", a: [0, GIRL_FLOOR], b: [1080, GIRL_FLOOR] });

  const S = setVerandaClimax(t);
  const cx = lerp(520, 505, ease(p));
  const cy = lerp(1245, 1230, ease(p));
  const s = lerp(1.46, 1.36, p2);

  let body = BG_FILL + S.back;
  body += drawFallenTorch(262, 1742, 1.08, 164, 1.0);

  if (t < l27At) {
    // Phase 1: Dead silence — bear pressed down sniffing Grandpa's freshly smeared ear
    const sniffPulse = Math.exp(-(((t - tSniff) / 0.16) ** 2)) * 8;
    body += DB.drawCrouchOver(380, 1485 + sniffPulse, 1.12, { gaze: "down", headTurn: 0, face: "sniff", t, seed: 73 });
  } else {
    // Phase 2: Bear catches bitter scent and pulls backward, freezing completely still
    const bx = lerp(380, 355, p2);
    body += DB.drawCrouchOver(bx, 1485, 1.12, { gaze: "down", headTurn: lerp(0, 0.16, p2), face: "calm", t, seed: 73 });
  }

  body += drawGrandpaSupine(GP_SUP[0], GP_SUP[1], GP_SUP[2], { rot: GP_SUP[3], flip: true, earSmear: true });
  body += drawBushHat(HAT_POS[0], HAT_POS[1], HAT_POS[2], HAT_POS[3]);
  body += drawCricketBat(BAT_POS[0], BAT_POS[1], BAT_POS[2], { rot: BAT_POS[3] });
  body += drawJar(JAR_POS[0], JAR_POS[1], JAR_POS[2], { state: "tippedEmpty" });

  const kn = drawKneelingGirl(882, GIRL_FLOOR, 120, {
    yaw: -48,
    expr: { state: "fear", up: 0.72, look: -0.78 },
    head: { nod: -12, turn: 0, tilt: 0 },
    reachL: [-1.30, 1.05, 0.54],
    reachR: [-1.14, 0.90, 0.72],
  }, false);
  body += kn.svg;

  body += air({ x: 385, y: 1715, r: 280, col: E.torchBeam, a: 0.22 });
  body += S.front;

  const [bsx, bsy] = toScr(460, 1235, cx, cy, s);
  const [gsx, gsy] = toScr(882, GIRL_FLOOR - 3.05 * 120, cx, cy, s);
  const [psx, psy] = toScr(610, 1515, cx, cy, s);
  x.face(bsx, bsy, 80 * s);
  x.face(gsx, gsy, 56 * s);
  x.face(psx, psy, 44 * s);

  return `<g transform="${cam(cx, cy, s)}">${body}</g>` + LK.grade() + LK.vignette() + LK.grain(Math.round(t * 30), 0.036);
}

// ============================================================================
// S27 · The Eye Lift (L28, LOCKED KEY key-I10.png, CAP_Y = 380)
// ============================================================================
function draw27(t, x) {
  const p = clamp(x.u / Math.max(0.01, x.dur));
  reset(lerp(0.85, 0.94, ease(p)));
  logSurface({ id: "floor", a: [0, GIRL_FLOOR], b: [1080, GIRL_FLOOR] });

  const S = setVerandaClimax(t);
  const cx = lerp(540, 560, ease(p));
  const cy = lerp(1195, 1185, ease(p));
  const s = lerp(1.04, 1.12, ease(p));

  const turnP = ease(clamp(x.u / Math.max(0.8, x.dur * 0.82)));

  let body = BG_FILL + S.back;
  body += drawFallenTorch(262, 1742, 1.08, 164, 1.0);
  body += DB.drawCrouchOver(355, 1485, 1.12, {
    gaze: "girl",
    headTurn: lerp(0.16, 1.0, turnP),
    face: turnP > 0.72 ? "snarl" : "calm",
    lookX: lerp(0.15, 0.94, turnP),
    lookY: lerp(0.55, 0.36, turnP),
    t,
    seed: 73,
  });
  body += rimWash(450, 1290, 260, E.torchBeam, 0.16);
  body += drawGrandpaSupine(GP_SUP[0], GP_SUP[1], GP_SUP[2], { rot: GP_SUP[3], flip: true, earSmear: true });
  body += drawBushHat(HAT_POS[0], HAT_POS[1], HAT_POS[2], HAT_POS[3]);
  body += drawCricketBat(BAT_POS[0], BAT_POS[1], BAT_POS[2], { rot: BAT_POS[3] });
  body += drawJar(JAR_POS[0], JAR_POS[1], JAR_POS[2], { state: "tippedEmpty" });

  const kn = drawKneelingGirl(882, GIRL_FLOOR, 120, {
    yaw: -48,
    expr: { state: "fear", up: 0.95, look: -0.78 },
    head: { nod: -18, turn: 0, tilt: 0 },
    reachL: [-1.36, 1.08, 0.52],
    reachR: [-1.18, 0.92, 0.72],
  }, false);
  body += kn.svg;

  body += air({ x: 385, y: 1715, r: 280, col: E.torchBeam, a: 0.24 });
  body += S.front;

  const [bsx, bsy] = toScr(450, 1235, cx, cy, s);
  const [gsx, gsy] = toScr(882, GIRL_FLOOR - 3.05 * 120, cx, cy, s);
  const [psx, psy] = toScr(610, 1515, cx, cy, s);
  x.face(bsx, bsy, 80 * s);
  x.face(gsx, gsy, 56 * s);
  x.face(psx, psy, 44 * s);

  return `<g transform="${cam(cx, cy, s)}">${body}</g>` + LK.grade() + LK.vignette() + LK.grain(Math.round(t * 30), 0.036);
}

// ============================================================================
// S28 · Highpoint Ending (2.60 s Eye-Lock & Snap -> 0.40 s Hard Cut to Black)
// ============================================================================
function draw28(t, x) {
  reset(0.96);
  const u = x.u;

  if (u < 1.15) {
    // Beat A: Extreme tight close-up on Girl's terrified almond eyes & completely bare pale ear lit by torchlight
    logSurface({ id: "floor", a: [0, GIRL_FLOOR], b: [1080, GIRL_FLOOR] });
    const S = setVerandaClimax(t);
    const pA = ease(clamp(u / 1.15));
    const cx = 825;
    const cy = lerp(1228, 1212, pA);
    const s = lerp(2.22, 2.46, pA);

    let body = BG_FILL + S.back;
    body += drawFallenTorch(262, 1742, 1.08, 164, 1.0);
    const kn = drawKneelingGirl(882, GIRL_FLOOR, 120, {
      yaw: -48,
      expr: { state: "scream", up: 0.90, look: -0.78 },
      head: { nod: -16 + Math.sin(u * 26) * 1.1, turn: 0, tilt: 0 },
      reachL: [-1.36, 1.08, 0.52],
      reachR: [-1.18, 0.92, 0.72],
    }, false);
    body += kn.svg;
    body += rimWash(860, 1215, 220, E.torchBeam, 0.24);
    body += S.front;

    const [gsx, gsy] = toScr(882, GIRL_FLOOR - 3.05 * 120, cx, cy, s);
    x.face(gsx, gsy, 68 * s);
    return `<g transform="${cam(cx, cy, s)}">${body}</g>` + LK.grade() + LK.vignette() + LK.grain(Math.round(t * 30), 0.036);
  }

  // Beat B: Whip-cut extreme tight close-up straight into the Drop Bear's glossy all-black eyes & parting jaws
  const pB = clamp((u - 1.15) / 1.45);
  const headY = lerp(975, 925, ease(pB));
  const headSc = lerp(2.85, 3.35, ease(pB));
  const rot = Math.sin(u * 28) * (u > 2.25 ? 2.5 : 0.4);

  let body = `<rect x="0" y="0" width="1080" height="1920" fill="#0d0a1a"/>`;
  body += air({ x: 920, y: 1180, r: 620, col: E.torchBeam, a: 0.24 });
  body += DB.drawHead(540, headY, headSc, {
    face: u > 1.78 ? "snarl" : "calm",
    inverted: false,
    rot,
    lookX: 0,
    lookY: 0.06,
    t,
    seed: 99,
  });

  // Tiny pale Girl silhouette reflection glint inside both glossy all-black eyes
  const eyeOffX = 32 * headSc;
  const eyeOffY = -20 * headSc;
  const gsc = lerp(0.85, 1.15, ease(pB));
  for (const side of [-1, 1]) {
    const ex = 540 + side * eyeOffX;
    const ey = headY + eyeOffY;
    body += `<circle cx="${(ex - 3 * gsc).toFixed(1)}" cy="${(ey - 4 * gsc).toFixed(1)}" r="${(3.8 * gsc).toFixed(1)}" fill="#d8ecff" opacity="0.90"/>`;
    body += `<ellipse cx="${(ex + 5 * gsc).toFixed(1)}" cy="${(ey + 5 * gsc).toFixed(1)}" rx="${(2.2 * gsc).toFixed(1)}" ry="${(5.8 * gsc).toFixed(1)}" fill="#f3e9b8" opacity="0.78"/>`;
  }

  // Final 0.50 s lunge: two huge dark foreground hooked claws sweep upward from bottom corners
  if (u >= 2.10) {
    const lungeP = ease(clamp((u - 2.10) / 0.50));
    const cyClaw = lerp(1980, 1480, lungeP);
    const drawCornerClaw = (side) => {
      const bx = side < 0 ? 110 : 970;
      return (
        `<g transform="translate(${bx},${cyClaw.toFixed(1)}) scale(${side < 0 ? 1 : -1},1)">` +
        `<path d="M-120,420 Q-80,180 -20,20 Q20,-40 85,-140 Q55,-10 38,55 Q95,-60 150,-165 Q118,-18 96,65 Q148,-22 198,-110 Q168,40 130,130 L110,420 Z" fill="#100a18" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>` +
        `<path d="M-20,20 Q20,-40 85,-140" fill="none" stroke="${E.torchBeam}" stroke-width="3" opacity="0.45"/>` +
        `<path d="M38,55 Q95,-60 150,-165" fill="none" stroke="${E.torchBeam}" stroke-width="3" opacity="0.45"/>` +
        `</g>`
      );
    };
    body += drawCornerClaw(-1) + drawCornerClaw(1);
  }

  x.face(540, 950, 140);
  return body + LK.grade() + LK.vignette() + LK.grain(Math.round(t * 30), 0.036);
}

export const shots = [
  { shot: 22, draw: draw22 },
  { shot: 23, draw: draw23 },
  { shot: 24, draw: draw24 },
  { shot: 25, draw: draw25 },
  { shot: 26, draw: draw26 },
  { shot: 27, draw: draw27 },
  { shot: 28, draw: draw28 },
];
