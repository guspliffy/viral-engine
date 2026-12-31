// The Drop Bear — Slice p1.mjs (Shots S01-S07)
// Strictly implements SHOT-SPEC.md: Cold Shock, Hook, Rule (2-beat), Scarcity Seed, Action Eruption, Latched Door, Bare Ear Reveal.
// Deterministic math only (no Math.random(), no wall clock).
import * as LK from "../../../../tools/svg2d/lib/legend-dropbear-look.mjs";
import { setVerandaHammock, setSleepOutScreen } from "../../../../tools/svg2d/lib/legend-dropbear-sets.mjs";
import * as DB from "../../../../tools/svg2d/lib/legend-dropbear-creature.mjs";
import {
  resetIds as resetCastIds, makeGirl, drawGirl,
  makeGrandpa, drawGrandpa, drawJar, drawTorch, drawVerandaHammock,
} from "../../../../tools/svg2d/lib/legend-dropbear-cast.mjs";
import { ns, lerp, clamp, ease } from "../../../../tools/svg2d/lib/legend.mjs";
import { air, floorPool } from "../../../../tools/svg2d/lib/folklore/light.mjs";
import { actor } from "../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { reachTo, holdProp } from "../../../../tools/svg2d/lib/folklore/stock/hold.mjs";
import { hammock } from "../../../../tools/svg2d/lib/folklore/stock/hammock.mjs";
import { sitToStand } from "../../../../tools/svg2d/lib/kit/moves.mjs";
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
  const armSpread = lerp(0.68, 1.06, ep);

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
    face: "sniff",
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
// S02 — Hook L01 (2-beat <2.5s cuts: Bare Ear in Hammock -> Uncurling 5-Clawed Forepaw, CAP_Y = 290)
// ============================================================================
function drawS02(t, x) {
  const p = clamp(x.u / x.dur);
  const th = lerp(0.70, 0.78, p);
  LK.resetIds(); resetCastIds(); LK.mood(th);

  const S = setVerandaHammock(t);
  const ep = ease(p);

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
    armSpread: lerp(1.06, 0.98, ep),
    reachY: lerp(165, 205, ep) + Math.sin(p * Math.PI * 2) * 3.5,
    lookX: 0.35,
    lookY: 0.85,
    t,
    seed: 31,
  });

  // Drifting eucalyptus leaf gliding down toward her bare ear/collarbone
  const lx = lerp(615, 655, ep) + Math.sin(p * Math.PI * 2.5) * 14;
  const ly = lerp(1180, 1365, ep);
  const la = lerp(-24, 38, ep) + Math.sin(p * Math.PI * 3) * 12;
  const leaf = driftingLeaf(lx, ly, la, 68, 13);

  const inner = S.back + hamSvg + bearSvg + leaf + S.front;

  let cx, cy, s;
  if (p < 0.50) {
    // Beat A (~1.6s posted): Tight punch-in onto sleeping Girl & exposed bare ear in the hammock
    const pA = ease(p / 0.50);
    cx = lerp(635, 652, pA);
    cy = lerp(1355, 1380, pA);
    s = lerp(2.18, 2.36, pA);
    x.face(...toScr(655, 1400, cx, cy, s), 54 * s);
  } else {
    // Beat B (~1.6s posted): Distinct macro angle on the Drop Bear's massive 5-clawed forepaw reaching down
    const pB = ease((p - 0.50) / 0.50);
    const lp = DB.lastHang.leftPaw;
    cx = lerp(lp[0] + 35, lp[0] + 15, pB);
    cy = lerp(lp[1] - 10, lp[1] + 25, pB);
    s = lerp(2.35, 2.60, pB);
  }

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
      armSpread: lerp(0.98, 1.04, ease(pA)),
      reachY: lerp(205, 214, ease(pA)),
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
      t: t - cutAt, t0: -1, t1: Infinity, ramp: 0.45, pose: "hold", step: false,
    });
    const at = { x: 435, y: 1505, k: 72, yaw: 32, on: "floor" };
    const pose = poseGrandpa(st);
    const jar = holdProp(grandpa, pose, at, "R", {
      id: "jar",
      grip: [0, 0],
      len: 44,
      k: 0.58,
      turn: false,
      draw: (px, py) => drawJar(px, py, 0.58, { state: "nearlyEmpty" }),
    });
    const gpShadow = `<ellipse cx="435" cy="1506" rx="54" ry="12" fill="#120c18" opacity="0.48"/>`;
    const gpSvg = drawGrandpa(grandpa, pose, at, {
      hat: false,
      expr: { state: "fear", look: 1 },
    });

    const doorGlow = air({ x: 435, y: 1295, r: 210, col: LK.E.lampGlow, a: 0.34 });
    const grille = screenGrilleOverlay(308, 1080, 250, 425, 0.45);
    inner = S.back + doorGlow + gpShadow + gpSvg + jar.svg + grille + S.front;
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
  logSurface({ id: "floor", a: [0, 1505], b: [1080, 1505] });

  const tClick = x.CUES.TORCH_CLICK?.[0] ?? (x.t0 + x.dur * 0.46);
  const torchOn = t >= tClick;
  const A = actor(grandpa, { dir: 1 });
  let st = A.rest(x.u);
  st = { ...st, Y: 36 };
  // Right hand raises nearly-empty jar higher & closer to chest (zero collision with torch)
  st = reachTo(A, st, "R", () => [0.35, 4.10, 0.42], {
    t: x.u, t0: -1, t1: Infinity, ramp: 0.45, pose: "hold", step: false,
  });
  // Left hand holds ribbed metal torch lower & forward pointing right (+X at rot=176)
  st = reachTo(A, st, "L", () => [0.95, 3.18, 0.22], {
    t: x.u, t0: -1, t1: Infinity, ramp: 0.45, pose: "hold", step: false,
  });

  const at = { x: 435, y: 1505, k: 78, yaw: 36, on: "floor" };
  const pose = poseGrandpa(st);

  const jar = holdProp(grandpa, pose, at, "R", {
    id: "jar",
    grip: [0, 0],
    len: 52,
    k: 0.72,
    turn: false,
    draw: (px, py) => drawJar(px, py, 0.72, { state: "nearlyEmpty" }),
  });

  const torch = holdProp(grandpa, pose, at, "L", {
    id: "torch",
    grip: [0, 0],
    len: 66,
    k: 0.56,
    turn: false,
    draw: (px, py) => drawTorch(px, py, 0.56, {
      rot: 176,
      on: torchOn,
      beamLen: 520,
      beamSpread: 185,
    }),
  });

  const gpShadow = `<ellipse cx="435" cy="1506" rx="58" ry="13" fill="#120c18" opacity="0.48"/>`;
  const gpSvg = drawGrandpa(grandpa, pose, at, {
    hat: false,
    expr: { state: "stern", look: 1 },
  });

  const jarRim = air({ x: jar.x, y: jar.y - 8, r: 68, col: LK.E.lampGlow, a: 0.28 });
  const doorGlow = air({ x: 435, y: 1295, r: 230, col: LK.E.lampGlow, a: torchOn ? 0.44 : 0.30 });
  const inner = S.back + doorGlow + gpShadow + gpSvg + jar.svg + jarRim + torch.svg + S.front;

  let cx, cy, s;
  if (t < tClick) {
    // Beat A (~1.25s posted): Extreme macro prop close-up on the nearly-empty jar ("this jar holds...")
    const pA = ease(clamp((t - x.t0) / Math.max(0.1, tClick - x.t0)));
    cx = lerp(jar.x + 12, jar.x + 4, pA);
    cy = lerp(jar.y + 45, jar.y + 32, pA);
    s = lerp(3.40, 3.68, pA);
  } else {
    // Beat B (~1.45s posted): Whip-cut right as torch clicks ON, bright beam slashing across dark porch!
    const pB = ease(clamp((t - tClick) / Math.max(0.1, x.t1 - tClick)));
    cx = lerp(640, 685, pB);
    cy = lerp(1285, 1305, pB);
    s = lerp(2.15, 2.32, pB);
  }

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

  logSurface({ id: "floor", a: [0, 1585], b: [1080, 1585] });

  const gpActor = actor(grandpa, { dir: 1 });
  const girlActor = actor(girl, { dir: 1 });

  // Continuous, non-teleporting staging behind the foreground hammock:
  // Girl is already pulled clear to safety behind Grandpa on the S04->S05 cut (zero mid-shot teleport/NECK_POP).
  // Before tRip: intact empty hammock sways violently; at tRip: violently shredded into slashedEmpty!
  const hamSway = t < tRip
    ? Math.sin(t * 5.2) * 5.6
    : t < tClimb
      ? Math.sin((t - tRip) * 14) * 10 * Math.exp(-(t - tRip) * 2)
      : Math.sin((t - tRip) * 6) * 5.2;

  let hamSvg = "";
  if (t < tRip) {
    const H = hammock(S.hammockA, S.hammockB, 0, {
      k: 90,
      floor: 1895,
      seat: 2.3,
      sway: hamSway,
      colour: "#b5483c",
      cream: "#efe6d2",
      gold: "#d8c98f",
      bandH: 0.92,
      fringe: 0.16,
    });
    hamSvg = H.back + H.front;
  } else {
    hamSvg = drawVerandaHammock(S.hammockA, S.hammockB, {
      mode: "slashedEmpty",
      t,
      k: 90,
      floor: 1895,
      seat: 2.3,
      sway: hamSway,
    });
  }

  // Bear trajectory & continuous torch aim (rot 165 -> 142 tracking bear UP-RIGHT)
  let bearSvg = "";
  let slashSvg = "";
  let torchRot = 165;
  let handY = 4.35;
  let gpHeadNod = -6;

  if (t < tRip) {
    const pDrop = clamp((t - tDoor) / Math.max(0.1, tRip - tDoor));
    const dropY = lerp(520, 1345, ease(pDrop));
    bearSvg = DB.drawDrop(560, dropY, 1.04, { face: "snarl", streaks: true, t, seed: 31 });
    torchRot = lerp(165, 162, ease(pDrop));
    handY = lerp(4.45, 4.30, ease(pDrop));
    gpHeadNod = lerp(-12, -4, ease(pDrop));
  } else if (t < tClimb) {
    const dt2 = t - tRip;
    const p2 = clamp(dt2 / Math.max(0.1, tClimb - tRip));
    const bx = lerp(560, 920, ease(p2));
    const by = lerp(1345, 1290, p2) - Math.sin(p2 * Math.PI) * 68;
    bearSvg = DB.drawDrop(bx, by, 0.96, { face: "snarl", streaks: true, t, seed: 31 });
    // Brief dynamic claw-slash arc as it rips through the hammock & rebounds
    const slashOp = clamp(1 - dt2 / 0.42);
    if (slashOp > 0.02) {
      slashSvg = `<g opacity="${(slashOp * 0.88).toFixed(2)}" fill="none" stroke-linecap="round">` +
        `<path d="M510,1260 Q610,1320 675,1410" stroke="#f5ecdc" stroke-width="7"/>` +
        `<path d="M542,1245 Q645,1305 712,1392" stroke="#f5ecdc" stroke-width="6"/>` +
        `<path d="M574,1238 Q678,1296 742,1378" stroke="#f5ecdc" stroke-width="5"/>` +
        `</g>`;
    }
    torchRot = lerp(162, 156, ease(p2));
    handY = lerp(4.30, 4.52, ease(p2));
    gpHeadNod = lerp(-4, -10, ease(p2));
  } else {
    const dt3 = t - tClimb;
    const p3 = clamp(dt3 / Math.max(0.1, x.t1 - tClimb));
    const bx = lerp(920, 958, ease(clamp(p3 * 3)));
    const by = lerp(1290, 470, ease(p3)) + Math.sin(dt3 * 13) * 8;
    bearSvg = DB.drawClimb(bx, by, 0.94, { dir: -1, scratches: true, t, seed: 31 });
    torchRot = lerp(156, 142, ease(p3));
    handY = lerp(4.52, 4.92, ease(p3));
    gpHeadNod = lerp(-10, -22, ease(p3));
  }

  // Grandpa stays firmly planted at fixed (355, 1585) — ZERO foot slide, ZERO teleport
  const gpAt = { x: 355, y: 1585, k: 86, yaw: 68, on: "floor" };
  let gpSt = gpActor.rest(x.u);
  gpSt = { ...gpSt, Y: 68 };
  gpSt = reachTo(gpActor, gpSt, "R", () => [0.88, handY, 0.22], {
    t: x.u, t0: -1, t1: Infinity, ramp: 0.4, pose: "hold", step: false,
  });
  const gpPose = poseGrandpa(gpSt);
  gpPose.head = { ...gpPose.head, nod: gpHeadNod };

  const torch = holdProp(grandpa, gpPose, gpAt, "R", {
    id: "torch",
    grip: [0, 0],
    len: 72,
    k: 0.62,
    turn: false,
    draw: (px, py) => drawTorch(px, py, 0.62, {
      rot: torchRot,
      on: true,
      beamLen: 720,
      beamSpread: 225,
    }),
  });
  const torchSvg = torch.svg;
  const gpShadow = `<ellipse cx="355" cy="1586" rx="54" ry="12" fill="#120c18" opacity="0.46"/>`;
  const gpSvg = gpShadow + drawGrandpa(grandpa, gpPose, gpAt, {
    hat: false,
    expr: t < tClimb ? exprOf({ state: "scream", look: 1 }, "L04", t, x) : { state: "fear", look: 1 },
  });
  const gpHead = [355, 1585 - 5.1 * 86];

  // Girl stands planted at fixed (248, 1585) behind Grandpa — smooth head tilt up at tClimb, ZERO foot slide / NECK_POP
  const girlAt = { x: 248, y: 1585, k: 82, yaw: 56, on: "floor" };
  const gSt = girlActor.rest(x.u);
  const gPose = { ...gSt.pose };
  const lookUpW = t >= tClimb ? ease(clamp((t - tClimb) / 0.45)) : 0;
  gPose.head = { ...gPose.head, nod: lerp(-4, -20, lookUpW), yaw: lerp(4, 12, lookUpW) };
  const gShadow = `<ellipse cx="248" cy="1586" rx="46" ry="11" fill="#120c18" opacity="0.44"/>`;
  const girlSvg = gShadow + drawGirl(girl, gPose, girlAt, { expr: { state: "fear", look: 1 }, earSmear: false });
  const girlHead = [248, 1585 - 4.7 * 82];

  // Layer order: veranda deck cast BEHIND foreground hammock so nobody stands on top of hammock fabric!
  const inner = S.back + girlSvg + gpSvg + torchSvg + hamSvg + slashSvg + bearSvg + S.front;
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
  gpSt = reachTo(gpActor, gpSt, "L", () => [0.42, 2.75, 0.24], {
    t: x.u, t0: -1, t1: Infinity, ramp: 0.4, pose: "hold", step: false,
  });
  const gpAt = { x: 275, y: 1545, k: 96, yaw: 58, on: "floor" };
  const gpPose = poseGrandpa(gpSt);
  gpPose.head = { ...gpPose.head, yaw: lerp(4, 14, ep), nod: Math.sin(x.u * 2.4) * 3.5 + lerp(0, 6, ep) };

  const torch = holdProp(grandpa, gpPose, gpAt, "L", {
    id: "torch",
    grip: [0, 0],
    len: 66,
    k: 0.56,
    turn: false,
    draw: (px, py) => drawTorch(px, py, 0.56, { rot: 195, on: false }),
  });

  const gpShadow = `<ellipse cx="275" cy="1546" rx="58" ry="13" fill="#120c18" opacity="0.46"/>`;
  const gpSvg = gpShadow + drawGrandpa(grandpa, gpPose, gpAt, {
    hat: false,
    expr: { state: "stern", look: 1 },
  });

  const girlActor = actor(girl, { dir: 1 });
  const gSt = girlActor.rest(x.u);
  const gPose = { ...gSt.pose };
  gPose.head = { ...gPose.head, yaw: lerp(2, 10, ep), nod: Math.sin(x.u * 2.1 + 0.7) * 2.5 };
  const girlAt = { x: 185, y: 1545, k: 90, yaw: 52, on: "floor" };
  const gShadow = `<ellipse cx="185" cy="1546" rx="48" ry="11" fill="#120c18" opacity="0.44"/>`;
  const girlSvg = gShadow + drawGirl(girl, gPose, girlAt, {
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
    `<rect x="345" y="1200" width="38" height="18" rx="3" fill="#4f392c" stroke="${LK.INK}" stroke-width="2.5"/>` +
    `<rect x="${lerp(340, 358, ease(latchW)).toFixed(1)}" y="1204" width="22" height="10" rx="2" fill="#8d837b" stroke="${LK.INK}" stroke-width="2"/>` +
    `</g>`;

  const warmSpill = air({ x: 350, y: 1220, r: 340, col: LK.E.lampGlow, a: 0.30 });
  const inner = S.back + hamSvg + warmSpill + girlSvg + gpSvg + torch.svg + doorFrame + S.front;

  x.face(...toScr(275, 1545 - 5.1 * 96, cx, cy, s), 58 * s);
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

  // Girl seated IN the iron bed BEHIND S.quiltFront, turning head slightly so bare ear/neck is clearly visible
  const gPose = sitToStand(0, { dir: "up", feetZ: -0.04 }, girl.def.prop);
  gPose.breath = 0.5 - 0.5 * Math.cos(Math.PI * 2 * x.u / 3.4);
  gPose.head = { ...gPose.head, yaw: lerp(6, 18, ep), tilt: lerp(-2, -6, ep), nod: lerp(2, -4, ep) };
  const girlAt = { x: 360, y: 1780, k: 126, yaw: 50, on: "floor" };
  const girlSvg = drawGirl(girl, gPose, girlAt, {
    earSmear: false,
    expr: { state: "fear", look: 1 },
  });

  // Grandpa standing on bedroom floor to the RIGHT of the bed quilt, pointing/reaching toward her bare ear
  const gpActor = actor(grandpa, { dir: -1 });
  let gpSt = gpActor.rest(x.u);
  gpSt = { ...gpSt, Y: -58 };
  gpSt = reachTo(gpActor, gpSt, "L", () => [-1.42, 3.92, 0.22], {
    t: x.u, t0: -1, t1: Infinity, ramp: 0.45, pose: "open", step: false,
  });
  const gpAt = { x: 715, y: 1780, k: 118, yaw: -58, on: "floor" };
  const gpSvg = drawGrandpa(grandpa, poseGrandpa(gpSt), gpAt, {
    hat: false,
    expr: exprOf({ state: "stern", look: -1 }, "L06", t, x),
  });

  const jarSvg = drawJar(975, 1345, 0.72, { state: "nearlyEmpty" });
  const lampGlow = air({ x: 520, y: 1120, r: 420, col: LK.E.lampGlow, a: 0.24 });
  const floorWarm = floorPool({ x: 520, y: 1775, rx: 360, ry: 55, col: LK.E.lampGlow, a: 0.18 });

  const inner = S.back + S.mesh + S.bedBack + girlSvg + gpSvg + S.quiltFront + jarSvg + lampGlow + floorWarm;

  x.face(...toScr(360, 1780 - 3.65 * 126, cx, cy, s), 68 * s);
  x.face(...toScr(715, 1780 - 5.1 * 118, cx, cy, s), 66 * s);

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
