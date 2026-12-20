// The Drop Bear — Slice p1.mjs (Shots S01-S07)
// Strictly implements SHOT-SPEC.md: Cold Shock, Hook, Rule (2-beat), Scarcity Seed, Action Eruption, Latched Door, Bare Ear Reveal.
// Deterministic math only (no Math.random(), no wall clock).
import * as LK from "../../../../tools/svg2d/lib/legend-dropbear-look.mjs";
import { setVerandaHammock, setSleepOutScreen } from "../../../../tools/svg2d/lib/legend-dropbear-sets.mjs";
import * as DB from "../../../../tools/svg2d/lib/legend-dropbear-creature.mjs";
import {
  resetIds as resetCastIds, makeGirl, drawGirl, drawEarInset,
  makeGrandpa, drawGrandpa, drawJar, drawTorch, drawVerandaHammock,
} from "../../../../tools/svg2d/lib/legend-dropbear-cast.mjs";
import { ns, lerp, clamp, ease } from "../../../../tools/svg2d/lib/legend.mjs";
import { air, floorPool } from "../../../../tools/svg2d/lib/folklore/light.mjs";
import { actor, play } from "../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { reachTo, holdProp } from "../../../../tools/svg2d/lib/folklore/stock/hold.mjs";
import { logSurface } from "../../../../tools/svg2d/lib/contacts.mjs";

const girl = makeGirl("girl");
const grandpa = makeGrandpa("grandpa");

const cam = (cx, cy, s, dx = 0, dy = 0, rot = 0) =>
  `translate(${(540 + dx).toFixed(2)},${(960 + dy).toFixed(2)}) rotate(${rot.toFixed(3)}) scale(${ns(s)}) translate(${(-cx).toFixed(2)},${(-cy).toFixed(2)})`;
const toScr = (wx, wy, cx, cy, s, dx = 0, dy = 0) => [540 + dx + (wx - cx) * s, 960 + dy + (wy - cy) * s];

const exprOf = (base, id, t, x) => (id && x.talk(id, t) > 0.04 ? { state: "talk", talk: x.talk(id, t) } : base);

// Subtle screen-door diamond grille overlay used for S03 Beat B (behind the screen)
function screenGrilleOverlay(x0, y0, w, h, op = 0.45) {
  let out = `<g opacity="${op.toFixed(2)}" stroke="#161018" stroke-width="2" fill="none" pointer-events="none">`;
  const step = 28;
  for (let d = -h; d < w + h; d += step) {
    const ax = x0 + Math.max(0, d), ay = y0 + Math.max(0, -d);
    const bx = x0 + Math.min(w, d + h), by = y0 + Math.min(h, h - Math.max(0, d + h - w));
    if (bx > x0 && ax < x0 + w) out += `<line x1="${ax.toFixed(1)}" y1="${ay.toFixed(1)}" x2="${bx.toFixed(1)}" y2="${by.toFixed(1)}"/>`;
    const cx = x0 + Math.max(0, d), cy = y0 + h - Math.max(0, -d);
    const dx = x0 + Math.min(w, d + h), dy = y0 + h - Math.min(h, h - Math.max(0, d + h - w));
    if (dx > x0 && cx < x0 + w) out += `<line x1="${cx.toFixed(1)}" y1="${cy.toFixed(1)}" x2="${dx.toFixed(1)}" y2="${dy.toFixed(1)}"/>`;
  }
  out += `</g>`;
  return out;
}

// Single drifting sickle eucalyptus leaf (used in S02)
function driftingLeaf(x, y, ang, len = 64, w = 13) {
  const s = `<g transform="translate(${x.toFixed(1)},${y.toFixed(1)}) rotate(${ang.toFixed(1)})">` +
    `<path d="M0,0 Q${(len * 0.45).toFixed(1)},${(-w).toFixed(1)} ${len.toFixed(1)},0 Q${(len * 0.48).toFixed(1)},${(w * 0.72).toFixed(1)} 0,0 Z" ` +
    `fill="#5f745c" stroke="${LK.INK}" stroke-width="2.4" stroke-linejoin="round"/>` +
    `<path d="M3,0 Q${(len * 0.5).toFixed(1)},${(-w * 0.14).toFixed(1)} ${(len - 3).toFixed(1)},0" fill="none" stroke="#8aa082" stroke-width="1.6"/>` +
    `</g>`;
  return s;
}

// Helper: build a posed character with optional reachTo holding prop(s)
function poseGrandpa(st, props = {}) {
  return { ...st.pose, ...(props.yaw != null ? { yaw: props.yaw } : {}) };
}

// ============================================================================
// S01 — Cold Shock ([I1] Locked Key, Silent 0.87 s, CAP_Y = 290)
// ============================================================================
function drawS01(t, x) {
  const p = clamp(x.u / x.dur);
  const th = lerp(0.55, 0.72, p);
  LK.resetIds(); resetCastIds(); LK.mood(th);

  const S = setVerandaHammock(t);
  const ep = ease(p);
  const cx = 540, cy = lerp(960, 915, ep), s = lerp(1.00, 1.10, ep);

  const sc = lerp(0.92, 1.12, ep);
  const reachY = lerp(-45, 165, ep);
  const armSpread = lerp(0.68, 1.08, ep);

  const hamSvg = drawVerandaHammock(S.hammockA, S.hammockB, {
    mode: "sleeping",
    girl,
    t,
    k: 90,
    floor: 1895,
    seat: 2.3,
    sway: Math.sin(t * 1.4) * 1.6,
    head: "right",
    expr: { state: "calm", blink: 1 },
  });

  const bearSvg = DB.drawHang(S.branchAnchor[0], S.branchAnchor[1], sc, {
    face: p > 0.45 ? "snarl" : "sniff",
    armSpread,
    reachY,
    lookX: 0.25,
    lookY: 0.75,
    t,
    seed: 31,
  });

  const inner = S.back + hamSvg + bearSvg + S.front;
  const bh = DB.lastHang.head;
  x.face(...toScr(bh[0], bh[1], cx, cy, s), 82 * s);
  x.face(...toScr(655, 1400, cx, cy, s), 58 * s);

  return `<g transform="${cam(cx, cy, s)}">${inner}</g>` +
    LK.grade() + LK.vignette() + LK.grain(Math.round(t * 30), 0.036);
}

// ============================================================================
// S02 — Hook L01 ([I1] Tight Push onto Bare Ear, CAP_Y = 290)
// ============================================================================
function drawS02(t, x) {
  const p = clamp(x.u / x.dur);
  const th = lerp(0.70, 0.76, p);
  LK.resetIds(); resetCastIds(); LK.mood(th);

  const S = setVerandaHammock(t);
  const ep = ease(p);
  const cx = lerp(545, 590, ep);
  const cy = lerp(890, 955, ep);
  const s = lerp(1.06, 1.18, ep);

  const hamSvg = drawVerandaHammock(S.hammockA, S.hammockB, {
    mode: "sleeping",
    girl,
    t,
    k: 90,
    floor: 1895,
    seat: 2.3,
    sway: Math.sin(t * 1.5) * 1.8,
    head: "right",
    expr: { state: "calm", blink: 1 },
  });

  const bearSvg = DB.drawHang(S.branchAnchor[0], S.branchAnchor[1], 1.12, {
    face: "sniff",
    armSpread: lerp(1.06, 0.94, ep),
    reachY: lerp(165, 215, ep),
    lookX: 0.35,
    lookY: 0.85,
    t,
    seed: 31,
  });

  // Extra drifting eucalyptus leaf gliding down to brush her collarbone
  const lx = lerp(615, 655, ep) + Math.sin(p * Math.PI * 2.5) * 14;
  const ly = lerp(1120, 1360, ep);
  const la = lerp(-24, 38, ep) + Math.sin(p * Math.PI * 3) * 12;
  const leaf = driftingLeaf(lx, ly, la, 68, 13);

  const inner = S.back + hamSvg + bearSvg + leaf + S.front;
  const bh = DB.lastHang.head;
  x.face(...toScr(bh[0], bh[1], cx, cy, s), 80 * s);
  x.face(...toScr(655, 1400, cx, cy, s), 58 * s);

  return `<g transform="${cam(cx, cy, s)}">${inner}</g>` +
    LK.grade() + LK.vignette() + LK.grain(Math.round(t * 30), 0.036);
}

// ============================================================================
// S03 — Rule L02 (Two-beat cut: Bear Teeth -> Grandpa Behind Screen Door, CAP_Y = 290)
// ============================================================================
function drawS03(t, x) {
  const p = clamp(x.u / x.dur);
  const th = lerp(0.76, 0.62, p);
  LK.resetIds(); resetCastIds(); LK.mood(th);

  const S = setVerandaHammock(t);
  let cutRaw = null;
  try { cutRaw = x.word("L02", "only"); } catch { cutRaw = null; }
  const cutAt = cutRaw != null && cutRaw > x.t0 + 0.4 && cutRaw < x.t1 - 0.5 ? cutRaw : x.t0 + x.dur * 0.44;

  let inner = "", cx = 540, cy = 960, s = 1;

  if (t < cutAt) {
    // Beat A: Tight on upside-down Drop Bear snarling above hammock
    const pA = clamp((t - x.t0) / Math.max(0.01, cutAt - x.t0));
    cx = 525;
    cy = 760;
    s = lerp(1.36, 1.48, ease(pA));

    const hamSvg = drawVerandaHammock(S.hammockA, S.hammockB, {
      mode: "sleeping",
      girl,
      t,
      k: 90,
      floor: 1895,
      seat: 2.3,
      sway: Math.sin(t * 1.4) * 1.4,
      head: "right",
      expr: { state: "calm", blink: 1 },
    });
    const bearSvg = DB.drawHang(S.branchAnchor[0], S.branchAnchor[1], 1.12, {
      face: "snarl",
      armSpread: 1.02,
      reachY: 195,
      lookX: 0.25,
      lookY: 0.85,
      t,
      seed: 31,
    });
    inner = S.back + hamSvg + bearSvg + S.front;
    const bh = DB.lastHang.head;
    x.face(...toScr(bh[0], bh[1], cx, cy, s), 80 * s);
  } else {
    // Beat B: Whip-cut to Grandpa behind the lit wooden screen door
    const pB = clamp((t - cutAt) / Math.max(0.01, x.t1 - cutAt));
    cx = 445;
    cy = 1290;
    s = lerp(1.62, 1.74, ease(pB));

    logSurface({ id: "floor", a: [0, 1505], b: [1080, 1505] });

    const A = actor(grandpa, { dir: 1 });
    let st = A.rest(t - cutAt);
    st = { ...st, Y: 32 };
    st = reachTo(A, st, "R", () => [0.55, 3.65, 0.25], {
      t: t - cutAt, t0: 0, t1: Infinity, ramp: 0.25, pose: "hold", step: false,
    });
    const at = { x: 435, y: 1505, k: 72, yaw: 32, on: "floor" };
    const pose = poseGrandpa(st);
    const jar = holdProp(grandpa, pose, at, "R", {
      id: "jar_s03",
      grip: [0, 0],
      len: 44,
      k: 0.56,
      turn: false,
      draw: (px, py) => drawJar(px, py, 0.56, { state: "closed" }),
    });
    const gpSvg = drawGrandpa(grandpa, pose, at, {
      hat: false,
      expr: { state: "fear", look: 1 },
    });

    const doorGlow = air({ x: 435, y: 1295, r: 210, col: LK.E.lampGlow, a: 0.34 });
    const grille = screenGrilleOverlay(308, 1080, 250, 425, 0.45);
    inner = S.back + doorGlow + gpSvg + jar.svg + grille + S.front;
    x.face(...toScr(435, 1505 - 5.1 * 72, cx, cy, s), 52 * s);
  }

  return `<g transform="${cam(cx, cy, s)}">${inner}</g>` +
    LK.grade() + LK.vignette() + LK.grain(Math.round(t * 30), 0.036);
}

// ============================================================================
// S04 — Scarcity Seed L03 (Nearly Empty Jar + Torch Click, CAP_Y = 290)
// ============================================================================
function drawS04(t, x) {
  const p = clamp(x.u / x.dur);
  const th = lerp(0.62, 0.78, p);
  LK.resetIds(); resetCastIds(); LK.mood(th);

  const S = setVerandaHammock(t);
  const ep = ease(p);
  const cx = 445;
  const cy = lerp(1265, 1240, ep);
  const s = lerp(1.78, 1.96, ep);

  logSurface({ id: "floor", a: [0, 1505], b: [1080, 1505] });

  const torchOn = t >= (x.CUES.TORCH_CLICK?.[0] ?? (x.t0 + x.dur * 0.45));
  const A = actor(grandpa, { dir: 1 });
  let st = A.rest(x.u);
  st = { ...st, Y: 36 };
  // Right hand raises jar chest-high (already raised from frame 0 -> zero ARM_POP)
  st = reachTo(A, st, "R", () => [0.58, 3.78, 0.32], {
    t: x.u, t0: -1, t1: Infinity, ramp: 0.45, pose: "hold", step: false,
  });
  // Left hand holds ribbed metal torch forward (already raised from frame 0 -> zero ARM_POP)
  st = reachTo(A, st, "L", () => [0.88, 3.38, 0.18], {
    t: x.u, t0: -1, t1: Infinity, ramp: 0.45, pose: "hold", step: false,
  });

  const at = { x: 435, y: 1505, k: 78, yaw: 36, on: "floor" };
  const pose = poseGrandpa(st);

  const jar = holdProp(grandpa, pose, at, "R", {
    id: "jar_s04",
    grip: [0, 0],
    len: 52,
    k: 0.72,
    turn: false,
    draw: (px, py) => drawJar(px, py, 0.72, { state: "closed" }),
  });

  const torch = holdProp(grandpa, pose, at, "L", {
    id: "torch_s04",
    grip: [0, 0],
    len: 66,
    k: 0.56,
    turn: false,
    draw: (px, py) => drawTorch(px, py, 0.56, {
      rot: 175,
      on: torchOn,
      beamLen: 460,
      beamSpread: 165,
    }),
  });

  const gpSvg = drawGrandpa(grandpa, pose, at, {
    hat: false,
    expr: { state: "stern", look: 1 },
  });

  const jarRim = air({ x: jar.x, y: jar.y - 8, r: 68, col: LK.E.lampGlow, a: 0.24 });
  const doorGlow = air({ x: 435, y: 1295, r: 230, col: LK.E.lampGlow, a: torchOn ? 0.42 : 0.30 });
  const inner = S.back + doorGlow + gpSvg + jar.svg + jarRim + torch.svg + S.front;

  x.face(...toScr(435, 1505 - 5.1 * 78, cx, cy, s), 56 * s);

  return `<g transform="${cam(cx, cy, s)}">${inner}</g>` +
    LK.grade() + LK.vignette() + LK.grain(Math.round(t * 30), 0.036);
}

// ============================================================================
// S05 — Action Eruption L04 ([I2] The Drop, Slashed Hammock & Bark Climb, CAP_Y = 380)
// ============================================================================
function drawS05(t, x) {
  const p = clamp(x.u / x.dur);
  const th = lerp(0.82, 0.92, p);
  LK.resetIds(); resetCastIds(); LK.mood(th);

  const S = setVerandaHammock(t);
  const tDoor = x.CUES.DOOR_BURST?.[0] ?? (x.t0 + 0.14);
  const tRip = x.CUES.HAMMOCK_RIP?.[0] ?? (x.t0 + 1.31);
  const tClimb = x.CUES.BARK_SCRATCH?.[0] ?? (x.t0 + 2.11);

  const shake = t >= tRip && t < tRip + 0.28
    ? Math.sin((t - tRip) * 75) * 18 * (1 - (t - tRip) / 0.28)
    : 0;

  const ep = ease(p);
  const cx = lerp(495, 585, ep);
  const cy = lerp(1020, 960, ep);
  const s = lerp(1.06, 1.00, ep);
  const dx = shake, dy = shake * 0.6;

  logSurface({ id: "floor", a: [0, 1665], b: [1080, 1665] });

  const gpActor = actor(grandpa, { dir: 1 });
  const girlActor = actor(girl, { dir: -1 });

  let hamSvg = "";
  let bearSvg = "";
  let gpSvg = "";
  let girlSvg = "";
  let torchSvg = "";
  let gpHead = [365, 1665 - 5.1 * 88];
  let girlHead = [260, 1665 - 4.7 * 82];

  if (t < tRip) {
    // Phase 1: Drop Bear plummets starfish-spread toward hammock; Grandpa dashes out!
    const pDrop = clamp((t - tDoor) / Math.max(0.1, tRip - tDoor));
    const pRun = clamp((t - x.t0) / Math.max(0.1, tRip - x.t0));

    const yanked = t >= tRip - 0.25;
    hamSvg = drawVerandaHammock(S.hammockA, S.hammockB, {
      mode: yanked ? "empty" : "sleeping",
      girl,
      t,
      k: 90,
      floor: 1895,
      seat: 2.3,
      sway: Math.sin(t * 2.5) * (yanked ? 5.5 : 2.0),
      head: "right",
      expr: { state: "fear", blink: 0 },
    });

    const gpX = lerp(435, 705, ease(pRun));
    const gpAt = { x: gpX, y: 1665, k: 88, yaw: 72, on: "floor" };
    let gpSt = play(x.u, gpActor.run(2));
    gpSt = { ...gpSt, Y: 72 };
    gpSt = reachTo(gpActor, gpSt, "R", () => [0.65, 4.75, 0.25], {
      t: x.u, t0: -1, t1: Infinity, ramp: 0.4, pose: "hold", step: false,
    });
    const gpPose = poseGrandpa(gpSt);
    const torch = holdProp(grandpa, gpPose, gpAt, "R", {
      id: "torch_s05_p1",
      grip: [0, 0],
      len: 72,
      k: 0.62,
      turn: false,
      draw: (px, py) => drawTorch(px, py, 0.62, { rot: -135, on: true, beamLen: 640, beamSpread: 210 }),
    });
    torchSvg = torch.svg;
    gpSvg = drawGrandpa(grandpa, gpPose, gpAt, {
      hat: false,
      expr: exprOf({ state: "scream", look: 1 }, "L04", t, x),
    });
    gpHead = [gpX, 1665 - 5.1 * 88];

    if (yanked) {
      const girlAt = { x: 785, y: 1665, k: 82, yaw: -55, on: "floor" };
      const gSt = girlActor.rest(x.u);
      girlSvg = drawGirl(girl, gSt.pose, girlAt, { expr: { state: "fear", look: -1 }, earSmear: false });
      girlHead = [785, 1665 - 4.7 * 82];
    } else {
      girlHead = [655, 1400];
    }

    const dropY = lerp(440, 1340, ease(pDrop));
    bearSvg = DB.drawDrop(515, dropY, 1.06, { face: "snarl", streaks: true, t, seed: 31 });
  } else if (t < tClimb) {
    // Phase 2: Slashed empty hammock swings violently; Drop Bear rebounds toward ghost-gum trunk
    const dt2 = t - tRip;
    const p2 = clamp(dt2 / Math.max(0.1, tClimb - tRip));
    const sway = Math.sin(dt2 * 14) * 10 * Math.exp(-dt2 * 2);
    hamSvg = drawVerandaHammock(S.hammockA, S.hammockB, {
      mode: "slashedEmpty",
      t,
      k: 90,
      floor: 1895,
      seat: 2.3,
      sway,
    });

    const gpAt = { x: 340, y: 1665, k: 86, yaw: 68, on: "floor" };
    let gpSt = gpActor.rest(x.u);
    gpSt = { ...gpSt, Y: 68 };
    gpSt = reachTo(gpActor, gpSt, "R", () => [0.85, 4.35, 0.25], {
      t: x.u, t0: 0, t1: Infinity, ramp: 0.2, pose: "hold", step: false,
    });
    const gpPose = poseGrandpa(gpSt);
    const torch = holdProp(grandpa, gpPose, gpAt, "R", {
      id: "torch_s05_p2",
      grip: [0, 0],
      len: 72,
      k: 0.62,
      turn: false,
      draw: (px, py) => drawTorch(px, py, 0.62, { rot: -15, on: true, beamLen: 680, beamSpread: 220 }),
    });
    torchSvg = torch.svg;
    gpSvg = drawGrandpa(grandpa, gpPose, gpAt, {
      hat: false,
      expr: { state: "scream", look: 1 },
    });
    gpHead = [340, 1665 - 5.1 * 86];

    const girlAt = { x: 240, y: 1665, k: 82, yaw: 58, on: "floor" };
    const gSt = girlActor.rest(x.u);
    girlSvg = drawGirl(girl, gSt.pose, girlAt, { expr: { state: "fear", look: 1 }, earSmear: false });
    girlHead = [240, 1665 - 4.7 * 82];

    bearSvg = DB.drawDrop(lerp(515, 890, ease(p2)), lerp(1360, 1280, p2), 0.94, { face: "snarl", streaks: true, t, seed: 31 });
  } else {
    // Phase 3: Drop Bear scrambles straight up the white right ghost-gum trunk leaving 5 gouges!
    const dt3 = t - tClimb;
    const p3 = clamp(dt3 / Math.max(0.1, x.t1 - tClimb));
    const sway = Math.sin((t - tRip) * 6) * 5.2;
    hamSvg = drawVerandaHammock(S.hammockA, S.hammockB, {
      mode: "slashedEmpty",
      t,
      k: 90,
      floor: 1895,
      seat: 2.3,
      sway,
    });

    const gpAt = { x: 365, y: 1665, k: 88, yaw: 70, on: "floor" };
    let gpSt = gpActor.rest(x.u);
    gpSt = { ...gpSt, Y: 70 };
    gpSt = reachTo(gpActor, gpSt, "R", () => [0.85, 4.95, 0.25], {
      t: x.u, t0: -1, t1: Infinity, ramp: 0.4, pose: "hold", step: false,
    });
    const gpPose = poseGrandpa(gpSt);
    const torch = holdProp(grandpa, gpPose, gpAt, "R", {
      id: "torch_s05_p3",
      grip: [0, 0],
      len: 72,
      k: 0.62,
      turn: false,
      draw: (px, py) => drawTorch(px, py, 0.62, { rot: -35, on: true, beamLen: 740, beamSpread: 240 }),
    });
    torchSvg = torch.svg;
    gpSvg = drawGrandpa(grandpa, gpPose, gpAt, {
      hat: false,
      expr: { state: "fear", look: 1 },
    });
    gpHead = [365, 1665 - 5.1 * 88];

    const girlAt = { x: 260, y: 1665, k: 82, yaw: 52, on: "floor" };
    const gSt = play(dt3, girlActor.lookUp(Math.max(0.5, x.t1 - tClimb)));
    girlSvg = drawGirl(girl, gSt.pose, girlAt, { expr: { state: "fear", look: 1 }, earSmear: false });
    girlHead = [260, 1665 - 4.7 * 82];

    bearSvg = DB.drawClimb(958, lerp(1320, 480, ease(p3)), 0.94, { dir: -1, scratches: true, t, seed: 31 });
  }

  const inner = S.back + hamSvg + girlSvg + gpSvg + torchSvg + bearSvg + S.front;
  x.face(...toScr(gpHead[0], gpHead[1], cx, cy, s, dx, dy), 52 * s);
  x.face(...toScr(girlHead[0], girlHead[1], cx, cy, s, dx, dy), 46 * s);

  return `<g transform="${cam(cx, cy, s, dx, dy)}">${inner}</g>` +
    LK.grade() + LK.vignette() + LK.grain(Math.round(t * 30), 0.036);
}

// ============================================================================
// S06 — Latched Door Beat L05 ([I2] Shredded Hammock Through Screen, CAP_Y = 380)
// ============================================================================
function drawS06(t, x) {
  const p = clamp(x.u / x.dur);
  const th = lerp(0.75, 0.58, p);
  LK.resetIds(); resetCastIds(); LK.mood(th);

  const S = setVerandaHammock(t);
  const ep = ease(p);
  const cx = lerp(510, 540, ep);
  const cy = lerp(1060, 1085, ep);
  const s = lerp(1.16, 1.24, ep);

  logSurface({ id: "floor", a: [0, 1545], b: [1080, 1545] });

  const tLatch = x.CUES.LATCH_SLAM?.[0] ?? (x.t0 + 0.18);
  const latchW = clamp((t - (tLatch - 0.12)) / 0.2);

  const gpActor = actor(grandpa, { dir: 1 });
  let gpSt = gpActor.rest(x.u);
  gpSt = { ...gpSt, Y: 58 };
  gpSt = reachTo(gpActor, gpSt, "R", () => [lerp(0.65, 0.90, ease(latchW)), 3.55, 0.2], {
    t: x.u, t0: -1, t1: Infinity, ramp: 0.4, pose: "hold", step: false,
  });
  const gpAt = { x: 285, y: 1545, k: 96, yaw: 58, on: "floor" };
  const gpSvg = drawGrandpa(grandpa, poseGrandpa(gpSt), gpAt, {
    hat: false,
    expr: { state: "stern", look: 1 },
  });

  const girlActor = actor(girl, { dir: 1 });
  const gSt = girlActor.rest(x.u);
  const girlAt = { x: 185, y: 1545, k: 90, yaw: 52, on: "floor" };
  const girlSvg = drawGirl(girl, gSt.pose, girlAt, {
    expr: { state: "fear", look: 1 },
    earSmear: false,
  });

  const hamSvg = drawVerandaHammock(S.hammockA, S.hammockB, {
    mode: "slashedEmpty",
    t,
    k: 90,
    floor: 1895,
    seat: 2.3,
    sway: Math.sin(t * 2.2) * 4.5,
  });

  // Foreground-left doorway silhouette frame & latch bar
  const doorFrame = `<g>` +
    `<rect x="0" y="0" width="110" height="1920" fill="#241a28"/>` +
    `<rect x="104" y="0" width="12" height="1920" fill="#3a2c38" stroke="${LK.INK}" stroke-width="2.5"/>` +
    // Wooden latch bracket near Grandpa's reaching hand
    `<rect x="355" y="1200" width="38" height="18" rx="3" fill="#4f392c" stroke="${LK.INK}" stroke-width="2.5"/>` +
    `<rect x="${lerp(350, 368, ease(latchW)).toFixed(1)}" y="1204" width="22" height="10" rx="2" fill="#8d837b" stroke="${LK.INK}" stroke-width="2"/>` +
    `</g>`;

  const warmSpill = air({ x: 350, y: 1220, r: 340, col: LK.E.lampGlow, a: 0.30 });
  const inner = S.back + hamSvg + warmSpill + girlSvg + gpSvg + doorFrame + S.front;

  x.face(...toScr(285, 1545 - 5.1 * 96, cx, cy, s), 58 * s);
  x.face(...toScr(185, 1545 - 4.7 * 90, cx, cy, s), 52 * s);

  return `<g transform="${cam(cx, cy, s)}">${inner}</g>` +
    LK.grade() + LK.vignette() + LK.grain(Math.round(t * 30), 0.036);
}

// ============================================================================
// S07 — Comment Magnet #1 L06 ([I3] Bare Ear Reveal, CAP_Y = 380)
// ============================================================================
function drawS07(t, x) {
  const p = clamp(x.u / x.dur);
  const th = lerp(0.10, -0.15, p);
  LK.resetIds(); resetCastIds(); LK.mood(th);

  const S = setSleepOutScreen(t, { push: 0 });
  const ep = ease(p);
  const cx = lerp(540, 520, ep);
  const cy = lerp(1185, 1170, ep);
  const s = lerp(1.10, 1.18, ep);

  logSurface({ id: "floor", a: [0, 1780], b: [1080, 1780] });

  // Girl standing left, slight shrink-back, bare ear (NO smear!)
  const girlActor = actor(girl, { dir: 1 });
  const gSt = girlActor.rest(x.u);
  const girlAt = { x: 365, y: 1780, k: 122, yaw: 58, on: "floor" };
  const girlSvg = drawGirl(girl, gSt.pose, girlAt, {
    earSmear: false,
    expr: { state: "fear", look: 1 },
  });

  // Grandpa standing right, L hand reaching toward her shoulder/ear as he shouts L06
  const gpActor = actor(grandpa, { dir: -1 });
  let gpSt = gpActor.rest(x.u);
  gpSt = { ...gpSt, Y: -62 };
  gpSt = reachTo(gpActor, gpSt, "L", () => [-1.05, 4.15, 0.2], {
    t: x.u, t0: -1, t1: Infinity, ramp: 0.45, pose: "open", step: false,
  });
  const gpAt = { x: 675, y: 1780, k: 118, yaw: -62, on: "floor" };
  const gpSvg = drawGrandpa(grandpa, poseGrandpa(gpSt), gpAt, {
    hat: false,
    expr: exprOf({ state: "stern", look: -1 }, "L06", t, x),
  });

  const lampGlow = air({ x: 520, y: 1120, r: 420, col: LK.E.lampGlow, a: 0.24 });
  const floorWarm = floorPool({ x: 520, y: 1775, rx: 360, ry: 55, col: LK.E.lampGlow, a: 0.18 });
  const insetOp = clamp(x.u / 0.25);
  const earInset = `<g opacity="${insetOp.toFixed(2)}">${drawEarInset(215, 735, 122, false)}</g>`;

  const inner = S.back + S.mesh + S.bedBack + lampGlow + floorWarm + girlSvg + gpSvg + earInset;

  x.face(...toScr(365, 1780 - 4.7 * 122, cx, cy, s), 68 * s);
  x.face(...toScr(675, 1780 - 5.1 * 118, cx, cy, s), 66 * s);

  return `<g transform="${cam(cx, cy, s)}">${inner}</g>` +
    LK.grade() + LK.vignette() + LK.grain(Math.round(t * 30), 0.036);
}

export const shots = [
  { shot: 1, draw: drawS01 },
  { shot: 2, draw: drawS02 },
  { shot: 3, draw: drawS03 },
  { shot: 4, draw: drawS04 },
  { shot: 5, draw: drawS05 },
  { shot: 6, draw: drawS06 },
  { shot: 7, draw: drawS07 },
];
