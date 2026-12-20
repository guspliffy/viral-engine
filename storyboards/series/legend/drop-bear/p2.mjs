// The Drop Bear — Slice p2: Shots S08–S14
// Prank Mistake, Girl's Defense, Last Scrape, Grandpa's Choice, Passing the Guard, Roof Scrape, Fly-Screen Key.
// Strictly follows SHOT-SPEC.md §0 & §2. Deterministic math only (no Math.random(), no Date.now()).
import * as LK from "../../../../tools/svg2d/lib/legend-dropbear-look.mjs";
import { setVerandaHammock, setSleepOutScreen, wireMesh, setYardWide, setVerandaClimax } from "../../../../tools/svg2d/lib/legend-dropbear-sets.mjs";
import * as DB from "../../../../tools/svg2d/lib/legend-dropbear-creature.mjs";
import {
  resetIds as resetCastIds, makeGirl, drawGirl, drawEarInset,
  makeGrandpa, drawGrandpa, drawBushHat, drawGrandpaSupine,
  drawJar, drawTorch, drawCricketBat, drawVerandaHammock,
} from "../../../../tools/svg2d/lib/legend-dropbear-cast.mjs";
import { ns, lerp, clamp, ease } from "../../../../tools/svg2d/lib/legend.mjs";
import { air, floorPool } from "../../../../tools/svg2d/lib/folklore/light.mjs";
import { actor, play } from "../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { reachTo, holdProp } from "../../../../tools/svg2d/lib/folklore/stock/hold.mjs";
import { turnTo } from "../../../../tools/svg2d/lib/folklore/stock/turn.mjs";
import { walkTo } from "../../../../tools/svg2d/lib/folklore/stock/feet.mjs";
import { sitToStand } from "../../../../tools/svg2d/lib/kit/moves.mjs";
import { logSurface } from "../../../../tools/svg2d/lib/contacts.mjs";

const { INK, hash } = LK;
const q = (v) => (Math.round(v * 100) / 100).toString();

const cam = (cx, cy, s, dx = 0, dy = 0, rot = 0) =>
  `translate(${(540 + dx).toFixed(2)},${(960 + dy).toFixed(2)}) rotate(${rot.toFixed(3)}) scale(${ns(s)}) translate(${(-cx).toFixed(2)},${(-cy).toFixed(2)})`;
const toScr = (wx, wy, cx, cy, s, dx = 0, dy = 0) => [540 + dx + (wx - cx) * s, 960 + dy + (wy - cy) * s];
const exprOf = (base, id, t, x) => (id && x.talk(id, t) > 0.04 ? { ...base, state: "talk", talk: x.talk(id, t) } : base);

// Convert world target (wx, wy) to an actor's local hh target [lx, ly, lz] for reachTo()
const worldToHh = (wx, wy, at, z = 0.65) => [(wx - at.x) / at.k, (at.y - wy) / at.k, z];

// Shared cast instances for p2.mjs
const girl = makeGirl("girl");
const grandpa = makeGrandpa("grandpa");

// Crumpled white handkerchief smeared dark brown-black (held prop in S08)
function drawSmearedHanky(x, y, rot = 0, scale = 1) {
  return `<g transform="translate(${q(x)},${q(y)}) rotate(${q(rot)}) scale(${q(scale)})" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round">` +
    // Main hanging crumpled cloth folds
    `<path d="M-26,-6 C-34,14 -24,38 -8,48 L4,40 L18,52 C32,36 36,12 24,-8 C12,-14 -12,-14 -26,-6 Z" fill="#f0eadc"/>` +
    `<path d="M-12,-4 Q-4,18 -8,42 M10,-4 Q14,20 18,46" fill="none" stroke="#c8beaa" stroke-width="2.0" opacity="0.8"/>` +
    // Heavy dark brown-black paste smudge across the cloth center
    `<path d="M-16,10 C-18,22 -6,32 8,28 C18,24 20,10 10,4 C0,0 -12,2 -16,10 Z" fill="#1e130c" stroke="none" opacity="0.92"/>` +
    `<path d="M-8,14 C-4,20 4,22 10,16" fill="none" stroke="#4a2e1a" stroke-width="2.2" stroke-linecap="round" opacity="0.65"/>` +
    // Pinched top corner held in fingers
    `<path d="M-10,-8 Q0,-16 10,-8 L6,2 L-6,2 Z" fill="#e6decb"/>` +
    `</g>`;
}

// Weathered hand reaching from upper-left to scrape the last paste smear from the open jar (S10)
function drawScrapingHand(wx, wy, smearLeft, scale = 1) {
  const sw = 3.2;
  let s = `<g transform="translate(${q(wx)},${q(wy)}) rotate(-26) scale(${q(scale)})" stroke="${INK}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round">`;
  // Forearm entering cleanly from upper-left
  s += `<path d="M-260,-70 L-62,-28 L-52,32 L-252,8 Z" fill="#c98f62"/>`;
  s += `<path d="M-256,-20 L-58,4 L-52,32 L-252,8 Z" fill="#a66f46" opacity="0.72" stroke="none"/>`;
  // Flannel cuff sliver at far left
  s += `<path d="M-295,-78 L-215,-62 L-204,16 L-285,2 Z" fill="#5e3e34"/>`;
  // Palm
  s += `<path d="M-66,-30 Q-18,-42 18,-22 L28,16 Q-10,36 -56,30 Z" fill="#c98f62"/>`;
  // Curled back fingers
  s += `<path d="M-10,16 Q16,18 22,34 Q6,40 -14,32 Z" fill="#b47b50"/>`;
  s += `<path d="M-26,18 Q-2,22 4,38 Q-12,42 -30,34 Z" fill="#a66f46"/>`;
  // Extended index finger scraping the inside glass rim
  s += `<path d="M8,-16 L76,8 Q88,16 80,28 Q68,32 54,22 L2,4 Z" fill="#c98f62"/>`;
  // Glossy fingertip smudge of black-brown paste
  if (smearLeft > 0.02) {
    const r = 6 + 9 * smearLeft;
    s += `<ellipse cx="78" cy="18" rx="${q(r * 1.15)}" ry="${q(r * 0.85)}" fill="#1b110a" stroke="${INK}" stroke-width="2.0"/>`;
    s += `<ellipse cx="75" cy="15" rx="${q(r * 0.38)}" ry="${q(r * 0.24)}" fill="#6a4830" stroke="none" opacity="0.72"/>`;
  }
  s += `</g>`;
  return s;
}

// ============================================================================
// S08 · Comment Magnet #1 L07 — Smeared Handkerchief & "Prank" Mistake (CAP_Y = 380)
// ============================================================================
function draw8(t, x) {
  const p = clamp(x.u / Math.max(0.01, x.dur));
  const th = lerp(-0.15, 0.05, p);
  LK.resetIds();
  resetCastIds();
  LK.mood(th);

  const S = setSleepOutScreen(t, { push: 0 });
  const cx = lerp(540, 525, ease(p));
  const cy = lerp(1095, 1085, ease(p));
  const sc = lerp(1.18, 1.24, ease(p));

  const floorY = 1780;
  logSurface({ id: "floor", a: [0, floorY], b: [1080, floorY] });

  // Girl standing guilty, subtle guilt nod, near hand raised gently toward nose/chin
  const Ag = actor(girl, { dir: 1 });
  const gBase = play(t - x.t0, Ag.stand(x.dur + 0.5));
  const gPose = gBase.pose;
  gPose.head = { nod: 8 + Math.sin(p * Math.PI) * 2.5, turn: 0, tilt: -2 };
  gPose.expr = { state: "fear", look: 1, up: -0.1 };
  const gAt = { x: 350, y: floorY, k: 122, yaw: 48, on: "floor" };
  let gst = { pose: gPose, Y: gAt.yaw, x: 0 };
  gst = reachTo(Ag, gst, "R", () => [0.36, 4.18 + Math.sin(t * 2.2) * 0.03, 0.78], {
    t: x.u, t0: -1, t1: x.dur + 1, ramp: 0.25, step: false, pose: "open",
  });

  // Grandpa sternly holding up the smeared white handkerchief in R hand
  const Agp = actor(grandpa, { dir: -1 });
  const gpBase = play(t - x.t0, Agp.stand(x.dur + 0.5));
  const gpPose = gpBase.pose;
  gpPose.head = { nod: 2 + Math.sin(p * Math.PI) * 1.5, turn: 0, tilt: 0 };
  gpPose.expr = { state: "stern", look: -1, up: 0 };
  const gpAt = { x: 685, y: floorY, k: 118, yaw: -58, on: "floor" };
  let gpst = { pose: gpPose, Y: gpAt.yaw, x: 0 };
  gpst = reachTo(Agp, gpst, "R", () => [-1.35, 4.65 + Math.sin(t * 1.8) * 0.04, 0.78], {
    t: x.u, t0: -1, t1: x.dur + 1, ramp: 0.25, step: false, pose: "grip",
  });

  const hankyHeld = holdProp(grandpa, gpst.pose, { ...gpAt, yaw: gpst.Y }, "R", {
    id: "hanky",
    grip: [0, -8],
    len: 52,
    turn: false,
    rot0: Math.sin(t * 2.1) * 4,
    k: 1.0,
    draw: (hx, hy, rot) => drawSmearedHanky(hx, hy, rot, 1.05),
  });

  let s = `<g transform="${cam(cx, cy, sc)}">`;
  s += S.back;
  s += S.mesh;
  s += S.bedBack;
  s += S.quiltFront;
  s += drawJar(975, 1345, 0.72, { state: "closed" });
  s += drawGirl(girl, gst.pose, { ...gAt, yaw: gst.Y }, { earSmear: false });
  s += drawGrandpa(grandpa, gpst.pose, { ...gpAt, yaw: gpst.Y }, { hat: false, earSmear: false });
  s += hankyHeld.svg;
  s += `</g>`;
  s += LK.grade() + LK.vignette() + LK.grain(Math.round(t * 30), 0.036);

  const [gsx, gsy] = toScr(350, floorY - 4.35 * 122, cx, cy, sc);
  const [gpsx, gpsy] = toScr(685, floorY - 5.95 * 118, cx, cy, sc);
  x.face(gsx, gsy, 58 * sc);
  x.face(gpsx, gpsy, 58 * sc);
  return s;
}

// ============================================================================
// S09 · Girl's Defense L08 — Tears & Pointing to Jar (CAP_Y = 380)
// ============================================================================
function draw9(t, x) {
  const p = clamp(x.u / Math.max(0.01, x.dur));
  const th = lerp(0.05, 0.15, p);
  LK.resetIds();
  resetCastIds();
  LK.mood(th);

  const S = setSleepOutScreen(t, { push: 0 });
  const cx = lerp(495, 515, ease(p));
  const cy = lerp(1185, 1170, ease(p));
  const sc = lerp(1.24, 1.32, ease(p));

  const floorY = 1780;
  logSurface({ id: "floor", a: [0, floorY], b: [1080, floorY] });

  const gAt = { x: 360, y: floorY, k: 124, yaw: 52, on: "floor" };
  const Ag = actor(girl, { dir: 1 });
  const gBase = play(t - x.t0, Ag.stand(x.dur + 0.5));
  const gPose = gBase.pose;
  gPose.head = { nod: -8 - Math.sin(p * Math.PI) * 2, turn: 0, tilt: 2 };
  gPose.expr = exprOf({ state: "fear", look: 1, up: -0.3 }, "L08", t, x);
  let gst = { pose: gPose, Y: gAt.yaw, x: 0 };
  // Point weakly toward the yellow-lid jar on the bedside stool [975, 1345]
  gst = reachTo(Ag, gst, "R", () => worldToHh(605, 1345 + Math.sin(t * 2.4) * 6, gAt, 0.85), {
    t: x.u, t0: -1, t1: x.dur + 1, ramp: 0.28, step: false, pose: "point",
  });

  const gpAt = { x: 730, y: floorY, k: 118, yaw: -64, on: "floor" };
  const Agp = actor(grandpa, { dir: -1 });
  const gpBase = play(t - x.t0, Agp.stand(x.dur + 0.5));
  const gpPose = gpBase.pose;
  gpPose.head = { nod: 4, turn: 0, tilt: 0 };
  gpPose.expr = { state: "stern", look: -1, up: 0.1 };

  // Two tiny glistening tear highlights just under Girl's eyes (~4.42 hh above floor)
  const tearBob = Math.sin(t * 3.2) * 1.2;
  const tearSvg =
    `<g opacity="0.92">` +
    `<circle cx="${q(gAt.x + 12)}" cy="${q(floorY - 4.38 * gAt.k + tearBob)}" r="3.4" fill="#d8ecff"/>` +
    `<circle cx="${q(gAt.x + 32)}" cy="${q(floorY - 4.36 * gAt.k + tearBob)}" r="3.4" fill="#d8ecff"/>` +
    `</g>`;

  let s = `<g transform="${cam(cx, cy, sc)}">`;
  s += S.back;
  s += S.mesh;
  s += S.bedBack;
  s += S.quiltFront;
  s += drawJar(975, 1345, 0.72, { state: "closed" });
  s += drawGirl(girl, gst.pose, { ...gAt, yaw: gst.Y }, { earSmear: false });
  s += tearSvg;
  s += drawGrandpa(grandpa, gpPose, gpAt, { hat: false, earSmear: false });
  s += `</g>`;
  s += LK.grade() + LK.vignette() + LK.grain(Math.round(t * 30), 0.036);

  const [gsx, gsy] = toScr(360, floorY - 4.35 * 124, cx, cy, sc);
  const [gpsx, gpsy] = toScr(730, floorY - 5.95 * 118, cx, cy, sc);
  x.face(gsx, gsy, 58 * sc);
  x.face(gpsx, gpsy, 58 * sc);
  return s;
}

// ============================================================================
// S10 · The Last Scrape L09 — Close-Up Yellow-Lid Jar (CAP_Y = 380, no face)
// ============================================================================
function draw10(t, x) {
  const p = clamp(x.u / Math.max(0.01, x.dur));
  const th = lerp(0.10, -0.05, p);
  LK.resetIds();
  resetCastIds();
  LK.mood(th);

  const S = setSleepOutScreen(t, { push: 0 });
  const cx = lerp(812, 834, ease(p));
  const cy = lerp(1310, 1320, ease(p));
  const sc = lerp(2.15, 2.42, ease(p));

  const tScrape = x.CUES.JAR_SCRAPE[0];
  const u = clamp((t - tScrape + 0.35) / 0.9);
  const sweep = ease(u);
  const scrapeDone = clamp((t - (tScrape - 0.1)) / 0.75);

  // Hand arcs smoothly from upper-left down into the open jar rim, sweeps, and lifts out the last smear
  const handX = lerp(742, 864, Math.sin(clamp(u * 1.15) * (Math.PI / 2))) + Math.sin(sweep * Math.PI) * 16;
  const handY = lerp(1125, 1282, Math.sin(clamp(u * 1.2) * (Math.PI / 2))) - Math.max(0, u - 0.55) * 140;

  // Flickering warm lamp highlight pulse
  const lampPulse = 0.14 + Math.sin(t * 7.4) * 0.04 + Math.cos(t * 11.2) * 0.02;

  let s = `<g transform="${cam(cx, cy, sc)}">`;
  s += S.back;
  s += S.mesh;
  s += S.quiltFront;
  s += drawJar(945, 1335, 1.08, { state: "openFull" });
  // Inside rim transitions from glossy dark paste to clean hollow brown glass as finger scrapes it clean
  if (scrapeDone > 0.02) {
    s += `<g transform="translate(945,1335) scale(1.08)" opacity="${q(scrapeDone)}">` +
      `<ellipse cx="0" cy="-54" rx="41" ry="13.5" fill="#523420" stroke="#2c1b10" stroke-width="2.2"/>` +
      `<path d="M-28,-56 Q0,-64 26,-56" fill="none" stroke="#8a5e3e" stroke-width="2.8" stroke-linecap="round" opacity="0.72"/>` +
      `</g>`;
  }
  s += air({ x: 895, y: 1280, r: 120, col: LK.E.lampGlow, a: lampPulse });
  s += drawScrapingHand(handX, handY, clamp(0.15 + sweep * 0.95), 0.92);
  s += `</g>`;
  s += LK.grade() + LK.vignette() + LK.grain(Math.round(t * 30), 0.036);

  // Prop close-up: no character face in frame -> x.face not called
  return s;
}

// ============================================================================
// S11 · Grandpa's Choice L10 — Gives Her Every Drop (CAP_Y = 380)
// ============================================================================
function draw11(t, x) {
  const p = clamp(x.u / Math.max(0.01, x.dur));
  const th = lerp(-0.05, -0.32, p);
  LK.resetIds();
  resetCastIds();
  LK.mood(th);

  const S = setSleepOutScreen(t, { push: 0 });
  const cx = lerp(540, 525, ease(p));
  const cy = lerp(1095, 1085, ease(p));
  const sc = lerp(1.18, 1.24, ease(p));

  const floorY = 1780;
  logSurface({ id: "floor", a: [0, floorY], b: [1080, floorY] });

  const tGive = x.t0 + x.dur * 0.48;
  const girlHasSmear = t >= tGive + 0.15;

  // Girl kept at yaw 52 (<= 52° to avoid floating hair strand)
  const gAt = { x: 375, y: floorY, k: 122, yaw: 52, on: "floor" };
  const Ag = actor(girl, { dir: 1 });
  const gBase = play(t - x.t0, Ag.stand(x.dur + 0.5));
  const gPose = gBase.pose;
  gPose.head = { nod: 2 + Math.sin(p * Math.PI) * 2, turn: 0, tilt: 0 };
  gPose.expr = { state: "calm", look: 1, up: -0.08 };

  const gpAt = { x: 635, y: floorY, k: 118, yaw: -55, on: "floor" };
  const Agp = actor(grandpa, { dir: -1 });
  const gpBase = play(t - x.t0, Agp.stand(x.dur + 0.5));
  const gpPose = gpBase.pose;
  gpPose.head = { nod: t < tGive ? 6 : 2, turn: 0, tilt: 0 };
  gpPose.expr = { state: "calm", look: -1, up: t < tGive ? 0.25 : 0 };
  let gpst = { pose: gpPose, Y: gpAt.yaw, x: 0 };

  if (t < tGive) {
    // Pause half a beat, touch near his own bare ear with L hand, ready smeared R hand
    gpst = reachTo(Agp, gpst, "L", () => [0.22, 5.85, 0.72], {
      t: x.u, t0: -1, t1: x.dur + 1, ramp: 0.28, step: false, pose: "open",
    });
    gpst = reachTo(Agp, gpst, "R", () => [-0.88, 4.55, 0.78], {
      t: x.u, t0: -1, t1: x.dur + 1, ramp: 0.28, step: false, pose: "open",
    });
  } else {
    // Lean softly forward, R hand reaching gently behind Girl's ear (~4.4 hh above floor)
    gpst = reachTo(Agp, gpst, "R", () => worldToHh(395, floorY - 4.38 * gAt.k + Math.sin(t * 2.5) * 4, gpAt, 0.75), {
      t: t - tGive, t0: -0.1, t1: x.dur, ramp: 0.22, step: false, pose: "open",
    });
  }

  let s = `<g transform="${cam(cx, cy, sc)}">`;
  s += S.back;
  s += S.mesh;
  s += S.bedBack;
  s += S.quiltFront;
  s += drawJar(975, 1345, 0.72, { state: "tippedEmpty" });
  s += air({ x: 520, y: 1220, r: 320, col: LK.E.lampGlow, a: 0.18 });
  s += drawGirl(girl, gPose, gAt, { earSmear: girlHasSmear });
  s += drawGrandpa(grandpa, gpst.pose, { ...gpAt, yaw: gpst.Y }, { hat: false, earSmear: false });
  s += `</g>`;
  s += LK.grade() + LK.vignette() + LK.grain(Math.round(t * 30), 0.036);

  const [gsx, gsy] = toScr(375, floorY - 4.35 * 122, cx, cy, sc);
  const [gpsx, gpsy] = toScr(635, floorY - 5.95 * 118, cx, cy, sc);
  x.face(gsx, gsy, 58 * sc);
  x.face(gpsx, gpsy, 58 * sc);
  return s;
}

// ============================================================================
// S12 · Passing the Guard L11–L12 — Hat, Torch & Cricket Bat (CAP_Y = 380)
// ============================================================================
function draw12(t, x) {
  const p = clamp(x.u / Math.max(0.01, x.dur));
  const th = lerp(-0.30, -0.10, p);
  LK.resetIds();
  resetCastIds();
  LK.mood(th);

  const S = setSleepOutScreen(t, { push: 0 });
  const cx = lerp(540, 560, ease(p));
  const cy = lerp(1070, 1055, ease(p));
  const sc = lerp(1.14, 1.19, ease(p));

  const floorY = 1790;
  logSurface({ id: "floor", a: [0, floorY], b: [1080, floorY] });

  // Girl sitting in iron bed behind quilt
  const gAt = { x: 355, y: floorY, k: 128, yaw: 28, on: "floor" };
  const Ag = actor(girl, { dir: 1 });
  const gBase = play(t - x.t0, Ag.stand(x.dur + 0.5));
  const gPose = gBase.pose;
  gPose.head = { nod: 0, turn: 0, tilt: 0 };
  gPose.expr = exprOf({ state: "fear", look: 1, up: 0 }, "L11", t, x);

  // Grandpa in right foreground stepping subtly toward door on L12
  const l12At = x.LINE.L12?.at ?? x.t0 + x.dur * 0.4;
  const walkU = ease(clamp((t - l12At) / Math.max(0.4, x.dur * 0.45)));
  const gpX = lerp(695, 795, walkU);
  const gpAt = { x: gpX, y: floorY, k: 120, yaw: -46, on: "floor" };
  const Agp = actor(grandpa, { dir: -1 });
  const gpBase = play(t - x.t0, Agp.stand(x.dur + 0.5));
  const gpPose = gpBase.pose;
  gpPose.head = { nod: Math.sin(p * Math.PI) * 2, turn: 0, tilt: 0 };
  gpPose.expr = exprOf({ state: "calm", look: -1, up: 0 }, "L12", t, x);
  let gpst = { pose: gpPose, Y: gpAt.yaw, x: 0 };

  // R hand holds ribbed metal torch (off), L hand holds pale willow cricket bat
  gpst = reachTo(Agp, gpst, "R", () => [-1.02, 3.65 + Math.sin(t * 2.0) * 0.03, 0.78], {
    t: x.u, t0: -1, t1: x.dur + 1, ramp: 0.25, step: false, pose: "hold",
  });
  gpst = reachTo(Agp, gpst, "L", () => [0.58, 3.25 + Math.cos(t * 1.8) * 0.03, 0.86], {
    t: x.u, t0: -1, t1: x.dur + 1, ramp: 0.25, step: false, pose: "hold",
  });

  const torchHeld = holdProp(grandpa, gpst.pose, { ...gpAt, yaw: gpst.Y }, "R", {
    id: "torch",
    grip: [18, 0],
    len: 95,
    turn: false,
    rot0: 170,
    k: 0.62,
    draw: (tx, ty, rot) => drawTorch(tx, ty, 0.62, { rot, on: false }),
  });
  const batHeld = holdProp(grandpa, gpst.pose, { ...gpAt, yaw: gpst.Y }, "L", {
    id: "bat",
    grip: [68, 0],
    len: 195,
    turn: false,
    rot0: -20,
    k: 0.72,
    draw: (bx, by, rot) => drawCricketBat(bx, by, 0.72, { rot }),
  });

  let s = `<g transform="${cam(cx, cy, sc)}">`;
  s += S.back;
  s += S.mesh;
  s += S.bedBack;
  s += drawGirl(girl, gPose, gAt, { earSmear: true });
  s += S.quiltFront;
  s += drawJar(975, 1345, 0.72, { state: "closed" });
  s += drawGrandpa(grandpa, gpst.pose, { ...gpAt, yaw: gpst.Y }, { hat: true, earSmear: false });
  s += batHeld.svg;
  s += torchHeld.svg;
  s += `</g>`;
  s += LK.grade() + LK.vignette() + LK.grain(Math.round(t * 30), 0.036);

  const [gsx, gsy] = toScr(355, floorY - 4.35 * 128, cx, cy, sc);
  const [gpsx, gpsy] = toScr(gpX, floorY - 5.95 * 120, cx, cy, sc);
  x.face(gsx, gsy, 58 * sc);
  x.face(gpsx, gpsy, 58 * sc);
  return s;
}

// ============================================================================
// S13 · Horror Silence Drop + Roof Scrape L13 (CAP_Y = 380)
// ============================================================================
function draw13(t, x) {
  const p = clamp(x.u / Math.max(0.01, x.dur));
  const th = lerp(0.15, 0.72, ease(p));
  LK.resetIds();
  resetCastIds();
  LK.mood(th);

  const tScrape = x.CUES.ROOF_SCRAPE[0];
  const vib = t >= tScrape && t < tScrape + 0.75
    ? Math.sin((t - tScrape) * 58) * 3.5 * (1 - (t - tScrape) / 0.75)
    : 0;

  const S = setSleepOutScreen(t, { push: 0 });
  const cx = 540;
  const cy = lerp(960, 895, ease(p));
  const sc = lerp(1.04, 1.12, ease(p));

  const floorY = 1810;
  logSurface({ id: "floor", a: [0, floorY], b: [1080, floorY] });

  const gAt = { x: 355, y: floorY, k: 128, yaw: 16, on: "floor" };
  const Ag = actor(girl, { dir: 1 });
  const gBase = play(t - x.t0, Ag.stand(x.dur + 0.5));
  const gPose = gBase.pose;
  const lookUpAmt = t >= tScrape - 0.15 ? 1 : clamp(p * 1.4);
  gPose.head = { nod: -10 * lookUpAmt, turn: 0, tilt: 0 };
  gPose.expr = { state: "fear", look: 0, up: -0.75 * lookUpAmt };

  // 14 deterministic rust & timber-dust flakes drifting down from corrugated rafters at t >= tScrape
  let dustSvg = "";
  if (t >= tScrape) {
    const dt = t - tScrape;
    for (let i = 0; i < 14; i++) {
      const delay = hash(i * 17 + 5) * 0.45;
      const ft = Math.max(0, dt - delay);
      if (ft <= 0) continue;
      const fx = 140 + hash(i * 23 + 11) * 760 + Math.sin(ft * (2.5 + hash(i * 7)) + i) * 14;
      const fy = 215 + ft * (120 + hash(i * 13 + 3) * 165);
      if (fy > 780) continue;
      const r = 2 + hash(i * 31 + 2) * 2.5;
      const col = i % 2 === 0 ? "#9a5a3a" : "#c8b496";
      const op = clamp(1 - (fy - 620) / 180) * 0.9;
      dustSvg += `<circle cx="${q(fx)}" cy="${q(fy)}" r="${q(r)}" fill="${col}" opacity="${q(op)}"/>`;
    }
  }

  let s = `<g transform="${cam(cx, cy, sc, 0, vib)}">`;
  s += S.back;
  s += S.mesh;
  s += dustSvg;
  s += S.bedBack;
  s += drawGirl(girl, gPose, gAt, { earSmear: true });
  s += S.quiltFront;
  s += drawJar(975, 1345, 0.72, { state: "closed" });
  s += `</g>`;
  s += LK.grade() + LK.vignette() + LK.grain(Math.round(t * 30), 0.036);

  const [gsx, gsy] = toScr(355, floorY - 4.35 * 128, cx, cy, sc, 0, vib);
  x.face(gsx, gsy, 58 * sc);
  return s;
}

// ============================================================================
// S14 · Face at the Screen L14 — [I6] LOCKED KEY (CAP_Y = 285)
// ============================================================================
function draw14(t, x) {
  const p = clamp(x.u / Math.max(0.01, x.dur));
  const th = lerp(0.75, 0.85, p);
  LK.resetIds();
  resetCastIds();
  LK.mood(th);

  const pushAmt = lerp(0.28, 0.92, ease(p));
  const S = setSleepOutScreen(t, {
    bulgeLeft: [344, 697],
    bulgeRight: [736, 697],
    bulgeNose: [540, 645],
    push: pushAmt,
  });
  const [wx0, wy0, wx1, wy1] = S.windowBox;
  const wcid = LK.uid("winclip14");

  const cx = 540;
  const cy = lerp(960, 935, ease(p));
  const sc = lerp(1.00, 1.09, ease(p));

  const floorY = 1765;
  logSurface({ id: "floor", a: [0, floorY], b: [1080, floorY] });

  // Girl bolted upright in bed looking straight UP at the window (earSmear: true)
  const gAt = { x: 365, y: floorY, k: 130, yaw: 18, on: "floor" };
  const Ag = actor(girl, { dir: 1 });
  const gBase = play(t - x.t0, Ag.stand(x.dur + 0.5));
  const gPose = gBase.pose;
  gPose.head = { nod: -14, turn: 0, tilt: 0 };
  gPose.expr = { state: "fear", look: 0.2, up: -0.8 };

  let s = `<g transform="${cam(cx, cy, sc)}">`;
  // 1. Sleep-out back wall & sky
  s += S.back;
  // 2. Bear body BEHIND fly-screen mesh (clipped to window opening)
  s += `<clipPath id="${wcid}"><rect x="${wx0}" y="${wy0}" width="${wx1 - wx0}" height="${wy1 - wy0}"/></clipPath>`;
  s += `<g clip-path="url(#${wcid})">`;
  s += DB.drawScreenPush(540, 645, 1.14, { face: "sniff", part: "bodyBehind", t, seed: 53 });
  s += `</g>`;
  // 3. Warped fly-screen wire mesh bulging inward
  s += S.mesh;
  // 4. All 10 hooked claws piercing IN FRONT of mesh
  s += DB.drawScreenPush(540, 645, 1.14, { face: "sniff", part: "clawsThrough", t, seed: 53 });
  // 5. White iron bed headboard behind Girl
  s += S.bedBack;
  // 6. Girl bolted upright in bed
  s += drawGirl(girl, gPose, gAt, { earSmear: true });
  // 7. Purple wattle quilt + stool + lamp + empty jar
  s += S.quiltFront;
  s += drawJar(975, 1345, 0.72, { state: "closed" });
  s += `</g>`;
  s += LK.grade() + LK.vignette() + LK.grain(Math.round(t * 30), 0.036);

  const [bsx, bsy] = toScr(540, 630, cx, cy, sc);
  const [gsx, gsy] = toScr(365, floorY - 4.35 * 130, cx, cy, sc);
  x.face(bsx, bsy, 95 * sc);
  x.face(gsx, gsy, 58 * sc);
  return s;
}

export const shots = [
  { shot: 8, draw: draw8 },
  { shot: 9, draw: draw9 },
  { shot: 10, draw: draw10 },
  { shot: 11, draw: draw11 },
  { shot: 12, draw: draw12 },
  { shot: 13, draw: draw13 },
  { shot: 14, draw: draw14 },
];
