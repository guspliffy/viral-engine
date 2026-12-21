// Legend: The Yule Cat (Jólakötturinn, Iceland) — Slice P2 (Shots S09–S17, posted 18.5–43.5 s).
// Built strictly from SHOT-SPEC-P2.md + grouped QA fixes. Zero Math.random(), zero wall clock, zero clock numerals.
import * as LK from "../../../../tools/svg2d/lib/legend-yule-look.mjs";
import { drawBadstofa, drawWindowExterior } from "../../../../tools/svg2d/lib/legend-yule-sets.mjs";
import {
  makeSol, makeAmma, drawSol, drawAmma, sampleBody, actor, reachTo, holdProp, carry,
  drawCapelet, drawKnitting, knittingGrips, drawWallClock, drawOilLamp, drawHearthStool,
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

// Shared helper: Amma holding unfinished knitting neatly in BOTH hands in front of her cream apron (zero floating hip prop!)
// Always uses "R" as holdProp owner so S09 -> S10 has 0 CUT_HOLDER warnings!
function ammaHoldingKnitting(u, dur, dir, ammaAtBase, expr, kScale = 0.54) {
  const Aa = actor(AMMA, { dir });
  const prim = "R";
  const other = "L";
  const rot0 = dir > 0 ? -8 : 8;
  const knitProp = {
    id: "knitting",
    grip: [dir > 0 ? -56 : 56, -12],
    k: kScale,
    rot0,
    draw: (kx, ky, rot) => drawKnitting(kx, ky, kScale, { loops: 12, tailLen: 0.56, rot }),
  };
  const c = carry(Aa, [Aa.stand(Math.max(4.0, dur + 0.6))], prim, knitProp, { fwd: 0.86, drop: 0.26, out: 0.04 });
  const s1 = c.play(u);
  const yaw = ammaAtBase.yaw ?? s1.yaw;
  const at = { ...ammaAtBase, yaw };
  const held = holdProp(AMMA, s1.pose, at, prim, knitProp);
  const grips = knittingGrips(held.x, held.y, kScale, { rot: held.rot });
  const otherPt = dir > 0 ? grips.rightNeedle : grips.leftNeedle;
  const tx = (otherPt[0] - at.x) / at.k;
  const ty = (at.y - otherPt[1]) / at.k;
  const s2 = reachTo(Aa, { pose: s1.pose, Y: yaw, x: s1.x }, other, () => [tx, ty], {
    t: u, t0: -1, t1: 99, ramp: 0.01, step: false, lean: 0, pose: "hold",
  });
  s2.pose.expr = expr;
  return { pose: s2.pose, at: { ...at, yaw: s2.Y }, knitSvg: held.svg };
}

// Skewed interior window clip & foreground central mullion for tableRecoil (S10 & S12)
// Keeps Yule Cat's back/shoulders strictly behind the left oak jamb, top frame, and narrow central mullions!
const tableRecoilCatWrap = (clipId, catSvg) => {
  const clipPoly = "78,365 420,404 1120,404 1120,1920 256,1920 256,1260 78,1239";
  // Foreground narrow wooden central vertical mullion + left horizontal muntin over the cat's squeezing shoulder
  const mullionFg =
    `<g transform="translate(249,822.5) skewY(6.5) translate(-249,-822.5)">` +
    `<rect x="78" y="778" width="171" height="16" fill="${E.frameOak}" stroke="${INK}" stroke-width="2.4"/>` +
    `<path d="M80,781 L247,781" stroke="${E.frameOakHi}" stroke-width="2" opacity="0.6"/>` +
    `<rect x="241" y="384" width="16" height="874" fill="${E.frameOak}" stroke="${INK}" stroke-width="2.6"/>` +
    `<path d="M244,386 L244,1256" stroke="${E.frameOakHi}" stroke-width="2.2" opacity="0.6"/>` +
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
  const sc = lerp(1.06, 1.02, ease(p));
  const shake = p < 0.35 ? Math.sin(p * 110) * 14 * (1 - p / 0.35) : 0;
  const cam = { sc, dx: shake, dy: shake * 0.45 };

  logSurface({ id: "floor", a: [-200, 1620], b: [1280, 1620] });

  // Amma cleanly left of Sól (~225 px clear), holding unfinished knitting neatly in both hands in front of apron
  const amma = ammaHoldingKnitting(
    x.u, x.dur, 1,
    { x: 215, y: 1620, k: 114, yaw: 35, on: "floor" },
    { state: "fear", look: 0.9 },
    0.52,
  );

  // Sól: lower/tucked clasp reach during brass snap (p <= 0.62), returning smoothly to rest stand before S10 (0 CUT_REACH!)
  const As = actor(SOL, { dir: 1 });
  const sBase = play(x.u, As.stand(Math.max(4.0, x.dur + 0.5)));
  const sReach = reachTo(As, { pose: sBase.pose, Y: sBase.yaw, x: sBase.x }, "R", () => [0.54, 3.30], {
    t: x.u, t0: 0.0, t1: Math.min(1.85, x.dur * 0.64), ramp: 0.42, step: false, lean: 0, pose: "open",
  });
  sReach.pose.expr = { state: "fear", look: 0.92 };
  const solAt = { x: 440, y: 1620, k: 110, yaw: sReach.Y, on: "floor" };

  const faces = [
    regFace(x, AMMA, amma.pose, amma.at, cam),
    regFace(x, SOL, sReach.pose, solAt, cam),
  ];

  const set = drawBadstofa("wideWindow", t, {
    windowState: "shattered",
    tableState: "normal",
    fire: 1.0,
    blizzard: 1.35,
    seed: 109,
    faces,
  });

  const stool = drawHearthStool(155, 1620, 1.02);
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
    breathPhase: t * 0.9,
    t,
    seed: 19,
  });
  inner += `</g>`;
  inner += set.interiorWall + set.windowFrame + set.floorLights;
  inner += drawWallClock(205, 740, 1.05, { minutesBeforeMidnight: 2, pendulumDeg: Math.sin(t * 3.1) * 8 });
  inner += stool.svg;
  inner += drawAmma(AMMA, amma.pose, amma.at);
  inner += amma.knitSvg;
  inner += drawSol(SOL, sReach.pose, solAt, { capelet: p < 0.22 ? "draped" : "clasped" });
  if (p >= 0.22 && p <= 0.46) {
    const Gsol = sampleBody(SOL, sReach.pose, solAt);
    const gx = (Gsol.R.P.shoulderL[0] + Gsol.R.P.shoulderR[0]) * 0.5 + 16;
    const gy = (Gsol.R.P.shoulderL[1] + Gsol.R.P.shoulderR[1]) * 0.5 + 22;
    const gr = 26 * Math.sin(((p - 0.22) / 0.24) * Math.PI);
    inner += star4(gx, gy, gr);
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

  const fy = 1640;
  logSurface({ id: "floor", a: [-200, fy], b: [1280, fy] });

  // Amma tucked cleanly sheltered behind-right of Sól, holding knitting neatly in front of apron
  const amma = ammaHoldingKnitting(
    x.u, x.dur, -1,
    { x: 850, y: fy, k: 128, yaw: -46, on: "floor" },
    { state: "fear", look: -0.92 },
    0.55,
  );

  // Sól close to table edge leaning slightly back while jaws snap inches from her crimson Nordic-star capelet (face 100% clear!)
  const As = actor(SOL, { dir: -1 });
  const s0 = play(x.u, As.stand(Math.max(3.6, x.dur + 0.5)));
  s0.pose.pitch = lerp(-2, -7, ease(p));
  s0.pose.expr = { state: "fear", look: -0.96 };
  const solAt = { x: 685, y: fy, k: 124, yaw: -52, on: "floor" };

  const faces = [
    regFace(x, AMMA, amma.pose, amma.at, cam),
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

  const catSvg = drawYuleCatWindow({
    mode: "table",
    facing: 1,
    x: lerp(265, 345, ease(p)),
    y: 1152,
    scale: 1.11,
    reach: lerp(0.45, 1.12, ease(p)),
    expr: "snarl",
    jawOpen: lerp(0.48, 0.88, ease(p)),
    breathPhase: t * 0.85,
    clawScratches: true,
    t,
    seed: 20,
  });

  let inner = "";
  inner += set.behindWindow + set.interiorWall + set.windowFrame + set.floorLights;
  inner += drawWallClock(750, 690, 0.95, { minutesBeforeMidnight: 2, pendulumDeg: Math.sin(t * 3.1) * 8 });
  inner += drawAmma(AMMA, amma.pose, amma.at);
  inner += amma.knitSvg;
  inner += drawSol(SOL, s0.pose, solAt, { capelet: "clasped", capeletWind: 0.35 });
  inner += set.foregroundTable;
  inner += tableRecoilCatWrap("s10-cat-win", catSvg);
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
  const cam = { sc: lerp(1.01, 1.07, ease(p)), dx: 0, dy: 0 };

  logSurface({ id: "floor", a: [-200, 2380], b: [1280, 2380] });

  const As = actor(SOL, { dir: -1 });
  const s0 = play(x.u, As.stand(Math.max(3.2, x.dur + 0.5)));
  const tremble = Math.sin(t * 28) * 1.1;
  s0.pose.expr = { state: "fear", look: -1 };
  s0.pose.head = { ...s0.pose.head, nod: 12 + tremble * 0.5, yaw: -10, tilt: tremble };
  s0.pose.pitch = tremble * 0.35;
  const solAt = { x: 865, y: 2380, k: 330, yaw: -58, on: "floor" };

  const faces = [regFace(x, SOL, s0.pose, solAt, cam)];
  const set = drawBadstofa("darkClose", t, { fire: 0.78, seed: 111, faces });

  // Cat head pushed right up beside Sól's crimson Nordic-star wool shoulder (<= 20 px gap!), ears cleanly below Sól's eyes!
  const snX = lerp(315, 392, ease(clamp(p / 0.65))) + Math.sin(p * 18) * 2.5;
  const nx = snX + 108;
  const wisps = [
    `M638,1315 Q${q((638 + nx) * 0.5)},1288 ${q(nx)},1304`,
    `M632,1340 Q${q((632 + nx) * 0.52)},1322 ${q(nx - 4)},1314`,
    `M644,1362 Q${q((644 + nx) * 0.5)},1356 ${q(nx - 8)},1324`,
  ];

  let inner = "";
  inner += set.back;
  // Restored frosted moonlit window depth behind the beast on left side (cold blue vs warm amber contrast)
  inner += `<defs><clipPath id="s11-win-bg"><rect x="-30" y="140" width="600" height="1220" rx="8"/></clipPath></defs>`;
  inner += `<g clip-path="url(#s11-win-bg)" opacity="0.62">`;
  inner += drawWindowExterior({ x: -30, y: 140, w: 600, h: 1220 }, t, {
    seed: 211, blizzard: 0.85, moonX: 210, moonY: 420, moonR: 130, showMoon: true,
  });
  inner += `<rect x="260" y="140" width="26" height="1220" fill="${E.frameOak}" opacity="0.58"/>`;
  inner += `<rect x="-30" y="720" width="600" height="24" fill="${E.frameOak}" opacity="0.58"/>`;
  inner += `</g>`;
  inner += drawSol(SOL, s0.pose, solAt, { capelet: "clasped", tear: 0.45 });
  inner += drawYuleCatHead({
    x: snX,
    y: 1335,
    scale: 1.78,
    facing: 1,
    yaw: 0.72,
    tilt: 12,
    expr: "sniff",
    eyeSlit: lerp(0.24, 0.13, ease(p)),
    jawOpen: 0.0,
    neck: true,
    bust: true,
    mist: true,
    breathPhase: t * 0.65,
    seed: 21,
  });
  inner += `<g fill="none" stroke="${E.catMist}" stroke-linecap="round" opacity="0.34" stroke-dasharray="18 14">`;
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

  const fy = 1640;
  logSurface({ id: "floor", a: [-200, fy], b: [1280, fy] });

  // Amma sheltered behind-right of Sól with knitting resting cleanly on hearth stool behind her (zero floating hip prop & clean S12->S13 cut!)
  const Aa = actor(AMMA, { dir: -1 });
  const a0 = play(x.u, Aa.stand(Math.max(3.6, x.dur + 0.5)));
  a0.pose.expr = { state: "fear", look: -0.92 };
  const ammaAt = { x: 850, y: fy, k: 128, yaw: -46, on: "floor" };

  const As = actor(SOL, { dir: -1 });
  const s0 = play(x.u, As.stand(Math.max(3.6, x.dur + 0.5)));
  s0.pose.pitch = lerp(-7, -2, recCam);
  s0.pose.expr = { state: "fear", look: -0.95 };
  const solAt = { x: 685, y: fy, k: 124, yaw: -52, on: "floor" };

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
  const rU = ease(clamp((p - 0.18) / 0.68));
  const catSvg = drawYuleCatWindow({
    mode: "recoil",
    facing: 1,
    x: lerp(345, 175, rU),
    y: lerp(1145, 920, rU),
    scale: 1.11,
    reach: lerp(1.05, 0.08, rU),
    expr: p < 0.22 ? "hiss" : "recoil",
    jawOpen: 0.85,
    breathPhase: t * 1.1,
    t,
    seed: 22,
  });

  let inner = "";
  inner += set.behindWindow + set.interiorWall + set.windowFrame + set.floorLights;
  inner += drawWallClock(750, 690, 0.95, { minutesBeforeMidnight: 2, pendulumDeg: Math.sin(t * 3.1) * 8 });
  inner += stool.svg;
  inner += drawKnitting(960, stool.topY - 6, 0.56, { loops: 12, tailLen: 0.58, flat: true, rot: 8 });
  inner += drawAmma(AMMA, a0.pose, ammaAt);
  inner += drawSol(SOL, s0.pose, solAt, { capelet: "clasped", capeletWind: 0.35 });
  inner += set.foregroundTable;
  inner += tableRecoilCatWrap("s12-cat-win", catSvg);
  inner += drawBreathMist(lerp(510, 345, rU), lerp(1035, 920, rU), { dir: 1, scale: 0.95, phase: t * 0.9, opacity: 0.65 });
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

  const floorFarY = 1595;
  const floorNearY = 1660;
  logSurface({ id: "floorFar", a: [-200, floorFarY], b: [1280, floorFarY] });
  logSurface({ id: "floor", a: [-200, floorNearY], b: [1280, floorNearY] });

  // Separate non-overlapping lanes IN FRONT OF the wedged table:
  // Amma stands left-midground (x ~ 355..405) pushing left timber edge; Sól stands right-foreground (x ~ 495..545) pushing center-near plank!
  // Zero arm piercing, zero character swallowed by table, active stepping feet!
  const Aa = actor(AMMA, { dir: 1 });
  const aBase = play(x.u, Aa.stand(Math.max(3.2, x.dur + 0.5)));
  const aPushR = reachTo(Aa, { pose: aBase.pose, Y: aBase.yaw, x: aBase.x }, "R", (tt) => {
    const up = ease(clamp(tt / (x.dur * 0.45)));
    return [lerp(0.95, 1.30, up), lerp(2.65, 2.98, up)];
  }, { t: x.u, t0: 0.0, t1: x.dur + 1.0, ramp: 0.38, handRamp: 0.95, step: true, lean: 8, pose: "open" });
  const aPush = reachTo(Aa, aPushR, "L", (tt) => {
    const up = ease(clamp(tt / (x.dur * 0.45)));
    return [lerp(1.02, 1.38, up), lerp(2.74, 3.05, up)];
  }, { t: x.u, t0: 0.0, t1: x.dur + 1.0, ramp: 0.55, step: false, lean: 0, pose: "open" });
  aPush.pose.expr = { state: "stern", look: 0.9 };
  const ammaAt = { x: 350 + aPush.x * 110, y: floorFarY, k: 110, yaw: aPush.Y, on: "floorFar" };

  const As = actor(SOL, { dir: 1 });
  const sBase = play(x.u, As.stand(Math.max(3.2, x.dur + 0.5)));
  const sPushR = reachTo(As, { pose: sBase.pose, Y: sBase.yaw, x: sBase.x }, "R", (tt) => {
    const up = ease(clamp(tt / (x.dur * 0.45)));
    return [lerp(0.90, 1.32, up), lerp(2.55, 2.95, up)];
  }, { t: x.u, t0: 0.0, t1: x.dur + 1.0, ramp: 0.55, handRamp: 0.55, step: true, lean: 8, pose: "open" });
  const sPush = reachTo(As, sPushR, "L", (tt) => {
    const up = ease(clamp(tt / (x.dur * 0.45)));
    return [lerp(0.98, 1.40, up), lerp(2.65, 3.02, up)];
  }, { t: x.u, t0: 0.0, t1: x.dur + 1.0, ramp: 0.55, step: false, lean: 0, pose: "open" });
  sPush.pose.expr = { state: "stern", look: 0.92 };
  const solAt = { x: 495 + sPush.x * 112, y: floorNearY, k: 112, yaw: sPush.Y, on: "floor" };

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
    breathPhase: t * 0.9,
    t,
    seed: 23,
  });
  inner += `</g>`;
  inner += set.interiorWall + set.windowFrame + set.floorLights;
  inner += drawWallClock(205, 740, 1.05, { minutesBeforeMidnight: 2, pendulumDeg: Math.sin(t * 3.1) * 8 });
  inner += stool.svg;
  inner += drawKnitting(185, 1498, 0.56, { loops: 12, tailLen: 0.58, flat: true });
  // Grounded tilting table: +28 deg CW around floor-grounded base (980, 1615) lifts left edge UP toward sill!
  if (p < 0.42) {
    const rot = lerp(0, 28, ease(p / 0.42));
    inner += `<ellipse cx="760" cy="1622" rx="280" ry="22" fill="#0d0a12" opacity="0.34"/>`;
    inner += `<g transform="translate(980,1615) rotate(${q(rot)}) translate(-980,-1615)">${set.foregroundTable}</g>`;
  } else {
    inner += `<ellipse cx="640" cy="1622" rx="290" ry="24" fill="#0d0a12" opacity="0.42"/>`;
    inner += `<g transform="translate(0,32)">${set.foregroundTable}</g>`;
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
  const cam = { sc: lerp(1.01, 1.045, ease(p)), dx: 0, dy: lerp(0, -10, ease(p)) };
  const sway = Math.sin(t * 2.1);

  logSurface({ id: "floor", a: [-200, 1685], b: [1280, 1685] });

  // Sól leaning warmly toward Amma in close embrace (BOTH faces 100% visible, warm soft brows & gentle smiles!)
  const As = actor(SOL, { dir: 1 });
  const sBase = play(x.u, As.stand(Math.max(3.0, x.dur + 0.5)));
  const solAt = { x: 455, y: 1685, k: 158, yaw: 48, on: "floor" };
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
  const ammaAt = { x: 685, y: 1685, k: 164, yaw: -50, on: "floor" };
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
  const stool = drawHearthStool(885, 1685, 1.12);

  let inner = "";
  inner += set.back;
  inner += drawWallClock(685, 540, 0.95, { minutesBeforeMidnight: 2, pendulumDeg: Math.sin(t * 3.0) * 7 });
  inner += stool.svg;
  inner += drawKnitting(885, 1552, 0.78, { loops: 12, tailLen: 0.58, flat: true });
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
  const cam = { sc: lerp(1.01, 1.07, ease(p)), dx: 0, dy: 0 };

  const set = drawBadstofa("sillCrack", t, {
    windowState: "shattered",
    tableState: "wedged",
    fire: 0.42,
    seed: 115,
    faces: [],
  });

  // Organic drawYuleCatHead (with shaggy bust, ZERO flat trapezoid crop box!) sliding behind sill crack
  // Relocated under-sill clock removed cleanly!
  let inner = "";
  inner += set.behindWindow;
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
    breathPhase: t * 0.35,
    seed: 25,
  });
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
  let inner = "";
  let cam = { sc: 1, dx: 0, dy: 0 };

  if (p < 0.48) {
    cam = { sc: lerp(1.06, 1.18, ease(p / 0.48)), dx: -25, dy: 0 };
    const set = drawBadstofa("sillCrack", t, {
      windowState: "shattered",
      tableState: "wedged",
      fire: 0.42,
      seed: 116,
      faces: [],
    });
    inner += set.behindWindow;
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
      breathPhase: t * 0.45,
      seed: 26,
    });
    inner += set.interiorWall + set.windowFrame + set.foregroundTable;
    inner += drawBreathMist(540, 962, { dir: -1, scale: 0.92, phase: -t * 0.5, opacity: 0.54 });
    inner += set.front;
  } else {
    const bU = ease((p - 0.48) / 0.52);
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
  let inner = "";
  let cam = { sc: 1, dx: 0, dy: 0 };

  if (p < 0.56) {
    const aU = ease(p / 0.56);
    cam = { sc: lerp(1.02, 1.08, aU), dx: 0, dy: 0 };
    logSurface({ id: "floor", a: [-200, 1685], b: [1280, 1685] });

    // Coming out of S14 warm embrace: Sól stiffens & glances sharply DOWN-RIGHT straight at Amma's bare patched brown cuff!
    const As = actor(SOL, { dir: 1 });
    const s0 = play(x.u, As.stand(Math.max(2.6, x.dur + 0.4)));
    s0.pose.expr = { state: "fear", look: 1 };
    s0.pose.head = { ...s0.pose.head, nod: lerp(2, 16, aU), yaw: lerp(4, 14, aU) };
    const solAt = { x: 455, y: 1685, k: 160, yaw: 48, on: "floor" };

    const Aa = actor(AMMA, { dir: -1 });
    const aBase = play(x.u, Aa.stand(Math.max(2.6, x.dur + 0.4)));
    const ammaAt = { x: 690, y: 1685, k: 166, yaw: -48, on: "floor" };
    // Amma's near arm ("L") held slightly forward at waist height so her patched charcoal-brown cuff is clearly visible in Sól's eyeline!
    const aCuff = reachTo(Aa, { pose: aBase.pose, Y: ammaAt.yaw, x: aBase.x }, "L", () => [-0.52, 2.72], {
      t: x.u, t0: -1, t1: 99, ramp: 0.01, step: false, lean: 0, pose: "open",
    });
    aCuff.pose.expr = { state: "fear", look: -0.75 };

    const faces = [
      regFace(x, SOL, s0.pose, solAt, cam),
      regFace(x, AMMA, aCuff.pose, ammaAt, cam),
    ];

    const set = drawBadstofa("hearthClose", t, { fire: 0.85, seed: 117, faces });
    inner += set.back;
    inner += drawWallClock(685, 540, 0.95, { minutesBeforeMidnight: 1, pendulumDeg: Math.sin(t * 3.1) * 8 });
    inner += drawSol(SOL, s0.pose, solAt, { capelet: "clasped" });
    inner += drawAmma(AMMA, aCuff.pose, ammaAt);
    inner += set.front;
  } else {
    // Hold 11:59 (-9 deg, m=1) cleanly, tick toward midnight, then snap DEAD VERTICAL 12:00 (0 deg) right at Chime 1 (p = 0.73)!
    const minBefore = p < 0.64 ? 1.0 : p < 0.73 ? lerp(1.0, 0.14, ease((p - 0.64) / 0.09)) : 0;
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
