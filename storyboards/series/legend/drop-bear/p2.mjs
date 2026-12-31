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

// Draped white cotton handkerchief with wrinkled hem corners and a bold diagonal dark brown-black paste smear (S08)
function drawSmearedHanky(x, y, rot = 0, scale = 1.45) {
  return `<g transform="translate(${q(x)},${q(y)}) rotate(${q(rot)}) scale(${q(scale)})" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round">` +
    // Back hanging corner fold (shaded cream-grey)
    `<path d="M-8,-6 L-32,36 L-18,54 L2,36 Z" fill="#dcd3be"/>` +
    // Main draped cloth body pinched at top (0,-8) hanging into asymmetric wrinkled hem corners
    `<path d="M-9,-8 Q0,-15 9,-8 C18,6 30,22 40,46 L20,56 L6,44 L-6,68 L-24,52 L-36,44 C-28,22 -18,6 -9,-8 Z" fill="#f3ede0"/>` +
    // Shaded inner fold wedge for depth
    `<path d="M2,-4 L14,48 L6,44 L-6,68 L-10,14 Z" fill="#e2d9c6" stroke="none" opacity="0.72"/>` +
    // Subtle stitched hem border & cloth drape creases
    `<path d="M-30,40 L-22,47 L-6,61 L6,39 L20,50 L34,43" fill="none" stroke="#b9af9a" stroke-width="1.4" stroke-dasharray="4 3"/>` +
    `<path d="M-4,-2 Q-10,22 -18,48 M4,-2 Q12,20 20,50 M0,2 Q-2,28 -6,62" fill="none" stroke="#b5aa94" stroke-width="1.6" opacity="0.82"/>` +
    // Bold diagonal wiped dark brown-black paste smear across the lower draped cloth (irregular streak, not a circle)
    `<path d="M-22,22 C-12,14 4,18 22,16 C28,16 32,24 24,30 C12,38 -6,34 -18,40 C-26,42 -28,28 -22,22 Z" fill="#1e130c" stroke="none" opacity="0.94"/>` +
    `<path d="M-16,32 C-4,28 12,30 25,24 C29,28 24,36 14,40 C0,44 -14,44 -22,38 Z" fill="#2b1a10" stroke="none" opacity="0.88"/>` +
    `<path d="M-16,25 C-2,24 11,23 22,21 M-12,35 C0,36 11,34 19,32" fill="none" stroke="#4d311d" stroke-width="2.0" opacity="0.72"/>` +
    // Small secondary smudge fleck near left hem
    `<path d="M-24,36 Q-18,32 -14,38 Q-18,44 -24,40 Z" fill="#1e130c" stroke="none" opacity="0.82"/>` +
    // Pinched top cloth gather held between fingers
    `<path d="M-10,-8 Q0,-16 10,-8 L7,2 Q0,5 -7,2 Z" fill="#eae2cf"/>` +
    `</g>`;
}

// Flat horizontal yellow ribbed screw lid resting on stool top (S10)
function drawFlatJarLid(x, y, scale = 1.08) {
  const sw = 2.8;
  return `<g transform="translate(${q(x)},${q(y)}) scale(${q(scale)})" stroke="${INK}" stroke-width="${sw}" stroke-linejoin="round">` +
    `<ellipse cx="4" cy="14" rx="50" ry="15" fill="#160f1c" stroke="none" opacity="0.26"/>` +
    `<path d="M-45,-4 L-45,10 A45,13 0 0,0 45,10 L45,-4 Z" fill="#c49618"/>` +
    `<ellipse cx="0" cy="-4" rx="45" ry="13" fill="#f2c230"/>` +
    `<ellipse cx="0" cy="-4" rx="35" ry="9" fill="#dfb026" stroke="#b68a14" stroke-width="1.8"/>` +
    `<path d="M-34,1 L-34,12 M-22,4 L-22,15 M-10,6 L-10,17 M2,6 L2,17 M14,5 L14,16 M26,3 L26,14 M36,0 L36,11" stroke="#9e7610" stroke-width="2.2"/>` +
    `</g>`;
}

// Open close-up jar split into back+interior and front rim lip so scraping fingertip dips visibly INSIDE the mouth (S10)
function drawCloseJarBack(x, y, scale, scrapeDone) {
  const sw = 2.8;
  const fullOp = clamp(1 - scrapeDone);
  const emptyOp = clamp(scrapeDone);
  let s = `<g transform="translate(${q(x)},${q(y)}) scale(${q(scale)})" stroke="${INK}" stroke-width="${sw}" stroke-linejoin="round">`;
  // Ground contact shadow on stool
  s += `<ellipse cx="6" cy="70" rx="68" ry="18" fill="#160f1c" stroke="none" opacity="0.24"/>`;
  // Squat jar body (dark paste-filled base transitioning to translucent amber-brown empty glass)
  s += `<path d="M-46,-40 L46,-40 Q56,-34 56,-14 L56,46 Q56,66 36,70 L-36,70 Q-56,66 -56,46 L-56,-14 Q-56,-34 -46,-40 Z" fill="#3a2416"/>`;
  if (emptyOp > 0.01) {
    s += `<path d="M-46,-40 L46,-40 Q56,-34 56,-14 L56,46 Q56,66 36,70 L-36,70 Q-56,66 -56,46 L-56,-14 Q-56,-34 -46,-40 Z" fill="#6c482c" stroke="none" opacity="${q(emptyOp)}"/>`;
    s += `<path d="M-44,-30 L44,-30 L46,44 Q46,56 30,58 L-30,58 Q-46,56 -46,44 Z" fill="#9a6b44" stroke="none" opacity="${q(0.58 * emptyOp)}"/>`;
  }
  if (fullOp > 0.01) {
    // Deep dark paste mass inside before scrape completes
    s += `<path d="M-48,-18 Q0,-6 48,-18 L52,46 Q52,62 34,66 L-34,66 Q-52,62 -52,46 Z" fill="#1d110a" stroke="none" opacity="${q(0.84 * fullOp)}"/>`;
  }
  // Glass specular streaks
  s += `<path d="M-36,-22 L-36,42 Q-36,52 -26,56" fill="none" stroke="${emptyOp > 0.5 ? "#d8ae82" : "#7a5236"}" stroke-width="10" stroke-linecap="round" opacity="0.68"/>`;
  s += `<path d="M40,-16 L40,38" fill="none" stroke="${emptyOp > 0.5 ? "#cfa276" : "#8a5e3e"}" stroke-width="5" stroke-linecap="round" opacity="0.55"/>`;
  // Outer ink outline re-asserted cleanly
  s += `<path d="M-46,-40 L46,-40 Q56,-34 56,-14 L56,46 Q56,66 36,70 L-36,70 Q-56,66 -56,46 L-56,-14 Q-56,-34 -46,-40 Z" fill="none"/>`;
  // Glass screw neck back
  s += `<path d="M-42,-52 L42,-52 L46,-36 Q0,-26 -46,-36 Z" fill="#462b1a"/>`;
  // Inside mouth hollow (transitions from thick dark paste to translucent hollow amber-brown glass)
  s += `<ellipse cx="0" cy="-54" rx="44" ry="15" fill="#523420"/>`;
  s += `<path d="M-32,-56 Q0,-65 32,-56" fill="none" stroke="#8a5e3e" stroke-width="2.6" stroke-linecap="round" opacity="${q(0.75 * emptyOp + 0.15)}"/>`;
  if (fullOp > 0.02) {
    s += `<g opacity="${q(fullOp)}">`;
    s += `<ellipse cx="0" cy="-54" rx="42" ry="13.5" fill="#1b110a" stroke="none"/>`;
    s += `<path d="M-24,-55 Q-6,-64 12,-56 Q22,-50 30,-54" fill="#2c1c12" stroke="#523724" stroke-width="2.4" stroke-linecap="round"/>`;
    s += `<path d="M-12,-58 Q0,-65 10,-57" fill="none" stroke="#6c4b34" stroke-width="2.2" stroke-linecap="round" opacity="0.8"/>`;
    s += `</g>`;
  }
  s += `</g>`;
  return s;
}

function drawCloseJarFrontRim(x, y, scale) {
  const sw = 2.8;
  return `<g transform="translate(${q(x)},${q(y)}) scale(${q(scale)})" stroke="${INK}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round">` +
    // Front lower arc of glass mouth & screw collar drawn IN FRONT of dipped fingertip
    `<path d="M-44,-54 A44,15 0 0,0 44,-54 L46,-36 Q0,-26 -46,-36 Z" fill="#462b1a" opacity="0.92"/>` +
    `<path d="M-42,-44 Q0,-36 42,-44" fill="none" stroke="#8a5e3e" stroke-width="3" opacity="0.72"/>` +
    `<path d="M-44,-54 A44,15 0 0,0 44,-54" fill="none" stroke="${INK}" stroke-width="${sw}"/>` +
    `</g>`;
}

// Weathered hand entering from upper-right (CLEAR of lamp at x=855, y=1265), khaki-olive bush shirt cuff (#a8996a / #82764f).
// Fingertip sits exactly at local (0, 0) so world (tipX, tipY) lands inside jar mouth (885, 1306) on contact!
function drawScrapingHand(tipX, tipY, smearAmt, rot = -14, scale = 0.94) {
  const sw = 3.0;
  let s = `<g transform="translate(${q(tipX)},${q(tipY)}) rotate(${q(rot)}) scale(${q(scale)})" stroke="${INK}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round">`;
  // Organic curved weathered forearm entering from right
  s += `<path d="M128,-46 C188,-54 250,-64 316,-70 L328,16 C258,18 192,22 132,18 C118,16 112,-42 128,-46 Z" fill="#c98f62"/>`;
  s += `<path d="M132,-8 C192,-2 258,-6 322,-10 L328,16 C258,18 192,22 132,18 Z" fill="#a9734c" stroke="none" opacity="0.78"/>`;
  // Khaki-olive bush shirt cuff (#a8996a / #82764f shade) matching Grandpa's shirt
  s += `<path d="M232,-70 C268,-74 304,-78 348,-82 L362,24 C314,24 274,24 238,22 C228,8 226,-48 232,-70 Z" fill="#a8996a"/>`;
  s += `<path d="M236,-14 C276,-12 316,-14 356,-16 L362,24 C314,24 274,24 238,22 Z" fill="#82764f" stroke="none" opacity="0.82"/>`;
  s += `<path d="M232,-70 C226,-48 228,8 238,22" fill="none" stroke="${INK}" stroke-width="${sw}"/>`;
  s += `<path d="M254,-66 C249,-42 251,4 259,20" fill="none" stroke="#6f6442" stroke-width="2.0" opacity="0.75"/>`;
  s += `<circle cx="246" cy="-4" r="5.5" fill="#6b5a48" stroke="${INK}" stroke-width="2.0"/>`;
  // Curled back fingers tucked gently under palm (stock-style rounded lobes)
  s += `<path d="M72,18 C52,22 44,38 58,48 C76,54 102,44 108,28 Z" fill="#a9734c"/>`;
  s += `<path d="M58,12 C38,16 32,32 46,42 C64,48 92,38 96,22 Z" fill="#b87f54"/>`;
  // Rounded weathered palm & knuckle dome
  s += `<path d="M134,-44 C104,-52 72,-46 54,-30 C44,-18 46,8 62,22 C84,32 114,28 138,16 C144,-4 142,-28 134,-44 Z" fill="#c98f62"/>`;
  s += `<path d="M62,22 C84,32 114,28 138,16 C139,6 139,-4 137,-12 C110,4 82,12 58,10 Z" fill="#a9734c" stroke="none" opacity="0.52"/>`;
  // Thumb resting naturally along upper palm ridge
  s += `<path d="M98,-38 C76,-48 52,-44 42,-28 C38,-18 48,-8 64,-12 C78,-16 92,-22 104,-26" fill="#c98f62"/>`;
  // Extended organic tapered index finger reaching left so rounded fingertip lands cleanly at (0, 0)
  s += `<path d="M62,-20 C42,-16 20,-10 4,-6 C-12,-2 -14,12 2,16 C20,18 44,12 68,8" fill="#c98f62"/>`;
  // Subtle fingernail & knuckle crease
  s += `<path d="M4,-3 C-5,-1 -6,7 3,9 C8,8 9,0 4,-3 Z" fill="#dfb08a" stroke="#8a5c3c" stroke-width="1.4" opacity="0.72"/>`;
  s += `<path d="M36,-10 C34,-2 35,6 38,10" fill="none" stroke="#8a5c3c" stroke-width="1.8" opacity="0.65"/>`;
  // Glossy black-brown paste smear ONLY once finger has scraped inside the jar (smearAmt === 0 before tScrape!)
  if (smearAmt > 0.02) {
    const r = 6.5 + 8.5 * clamp(smearAmt);
    s += `<ellipse cx="-2" cy="7" rx="${q(r * 1.18)}" ry="${q(r * 0.84)}" fill="#1b110a" stroke="${INK}" stroke-width="2.0"/>`;
    s += `<ellipse cx="-4" cy="4" rx="${q(r * 0.38)}" ry="${q(r * 0.24)}" fill="#6a4830" stroke="none" opacity="0.78"/>`;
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
  const cx = lerp(545, 535, ease(p));
  const cy = lerp(1145, 1135, ease(p));
  const sc = lerp(1.16, 1.22, ease(p));

  const floorY = 1780;
  logSurface({ id: "floor", a: [0, floorY], b: [1080, floorY] });

  // Girl seated IN the iron bed BEHIND S.quiltFront, guilty head-shake & hand held near collarbone
  const Ag = actor(girl, { dir: 1 });
  const gPose = sitToStand(0, { dir: "up" }, girl.def.prop);
  gPose.head = {
    nod: 7 + Math.sin(t * 2.4) * 2.5,
    turn: Math.sin(t * 3.2) * 3.5,
    tilt: -2.5 + Math.sin(t * 1.9) * 1.4,
  };
  gPose.expr = { state: "fear", look: 1, up: -0.1 };
  const gAt = { x: 360, y: floorY, k: 126, yaw: 44, on: "floor" };
  let gst = { pose: gPose, Y: gAt.yaw, x: 0 };
  gst = reachTo(Ag, gst, "R", () => [0.42, 3.35 + Math.sin(t * 2.2) * 0.04, 0.78], {
    t: x.u, t0: -1, t1: x.dur + 1, ramp: 0.25, step: false, pose: "open", touch: { id: "girl" },
  });

  // Grandpa standing on floorboards beside bed (behind foreground quilt slope, clear left of bedside stool), holding smeared hanky
  const Agp = actor(grandpa, { dir: -1 });
  const gpBase = play(t - x.t0, Agp.stand(x.dur + 0.5));
  const gpPose = gpBase.pose;
  gpPose.head = {
    nod: 3 + Math.sin(t * 2.1) * 2.0,
    turn: Math.sin(t * 2.9) * 3.2,
    tilt: Math.cos(t * 1.7) * 1.2,
  };
  gpPose.expr = { state: "stern", look: -1, up: 0.05 };
  const gpAt = { x: 718, y: 1785, k: 116, yaw: -56, on: "floor" };
  let gpst = { pose: gpPose, Y: gpAt.yaw, x: 0 };
  gpst = reachTo(Agp, gpst, "R", () => [-1.36, 4.55 + Math.sin(t * 2.1) * 0.05, 0.78], {
    t: x.u, t0: -1, t1: x.dur + 1, ramp: 0.25, step: false, pose: "grip",
  });

  const hankyHeld = holdProp(grandpa, gpst.pose, { ...gpAt, yaw: gpst.Y }, "R", {
    id: "hanky",
    grip: [0, -8],
    len: 76,
    turn: false,
    rot0: Math.sin(t * 3.0) * 6,
    k: 1.0,
    draw: (hx, hy, rot) => drawSmearedHanky(hx, hy, rot, 1.52),
  });

  let s = `<g transform="${cam(cx, cy, sc)}">`;
  s += S.back;
  s += S.mesh;
  s += S.bedBack;
  s += drawGirl(girl, gst.pose, { ...gAt, yaw: gst.Y }, { earSmear: false });
  s += drawGrandpa(grandpa, gpst.pose, { ...gpAt, yaw: gpst.Y }, { hat: false, earSmear: false });
  s += S.quiltFront;
  s += drawJar(975, 1345, 0.72, { state: "closed" });
  s += hankyHeld.svg;
  s += `</g>`;
  s += LK.grade() + LK.vignette() + LK.grain(Math.round(t * 30), 0.036);

  const gHead = girl.fig.solve(gst.pose, { ...gAt, yaw: gst.Y }).P.head;
  const gpHead = grandpa.fig.solve(gpst.pose, { ...gpAt, yaw: gpst.Y }).P.head;
  const [gsx, gsy] = toScr(gHead[0], gHead[1], cx, cy, sc);
  const [gpsx, gpsy] = toScr(gpHead[0], gpHead[1], cx, cy, sc);
  x.face(gsx, gsy, 58 * sc);
  x.face(gpsx, gpsy, 58 * sc);
  return s;
}

// ============================================================================
// S09 · Girl's Defense L08 — Tears & Open Gesture to Bedside Jar (CAP_Y = 380)
// ============================================================================
function draw9(t, x) {
  const p = clamp(x.u / Math.max(0.01, x.dur));
  const th = lerp(0.05, 0.15, p);
  LK.resetIds();
  resetCastIds();
  LK.mood(th);

  const S = setSleepOutScreen(t, { push: 0 });
  const cx = lerp(530, 540, ease(p));
  const cy = lerp(1175, 1165, ease(p));
  const sc = lerp(1.18, 1.24, ease(p));

  const floorY = 1780;
  logSurface({ id: "floor", a: [0, floorY], b: [1080, floorY] });

  // Girl seated IN the iron bed BEHIND S.quiltFront, expressive talking defense & open-palm gesture
  const gAt = { x: 360, y: floorY, k: 126, yaw: 44, on: "floor" };
  const Ag = actor(girl, { dir: 1 });
  const gPose = sitToStand(0, { dir: "up" }, girl.def.prop);
  gPose.head = {
    nod: -4 + Math.sin(t * 3.0) * 2.2,
    turn: Math.sin(t * 4.5) * 4.0,
    tilt: 2 + Math.sin(t * 2.3) * 1.5,
  };
  gPose.expr = exprOf({ state: "fear", look: 1, up: -0.22 }, "L08", t, x);
  let gst = { pose: gPose, Y: gAt.yaw, x: 0 };
  gst = reachTo(Ag, gst, "R", () => [0.75, 3.15 + Math.sin(t * 2.8) * 0.05, 0.82], {
    t: x.u, t0: -1, t1: x.dur + 1, ramp: 0.28, step: false, pose: "open",
  });

  // Grandpa standing on floorboards beside bed (tucked behind foreground quilt slope, clear left of bedside stool)
  const gpAt = { x: 720, y: 1785, k: 116, yaw: -58, on: "floor" };
  const Agp = actor(grandpa, { dir: -1 });
  const gpBase = play(t - x.t0, Agp.stand(x.dur + 0.5));
  const gpPose = gpBase.pose;
  gpPose.head = { nod: 4 + Math.sin(t * 1.9) * 1.5, turn: Math.sin(t * 1.5) * 1.8, tilt: 1 };
  gpPose.expr = { state: "stern", look: -1, up: 0.1 };

  // Two glistening tear highlights accurately anchored from solved seated Girl's head position
  const gHead = girl.fig.solve(gst.pose, { ...gAt, yaw: gst.Y }).P.head;
  const tearBob = Math.sin(t * 3.2) * 1.5;
  const tx1 = gHead[0] + gAt.k * 0.13, ty1 = gHead[1] + gAt.k * 0.10 + tearBob;
  const tx2 = gHead[0] + gAt.k * 0.29, ty2 = gHead[1] + gAt.k * 0.09 + tearBob;
  const tearSvg =
    `<g opacity="0.95">` +
    `<path d="M${q(tx1)},${q(ty1 - 4.5)} Q${q(tx1 + 4.2)},${q(ty1 + 2)} ${q(tx1)},${q(ty1 + 5.2)} Q${q(tx1 - 4.2)},${q(ty1 + 2)} ${q(tx1)},${q(ty1 - 4.5)} Z" fill="#d8ecff" stroke="#5b86b0" stroke-width="1.2"/>` +
    `<path d="M${q(tx2)},${q(ty2 - 4.2)} Q${q(tx2 + 3.8)},${q(ty2 + 1.8)} ${q(tx2)},${q(ty2 + 4.8)} Q${q(tx2 - 3.8)},${q(ty2 + 1.8)} ${q(tx2)},${q(ty2 - 4.2)} Z" fill="#d8ecff" stroke="#5b86b0" stroke-width="1.2"/>` +
    `</g>`;

  let s = `<g transform="${cam(cx, cy, sc)}">`;
  s += S.back;
  s += S.mesh;
  s += S.bedBack;
  s += drawGirl(girl, gst.pose, { ...gAt, yaw: gst.Y }, { earSmear: false });
  s += tearSvg;
  s += drawGrandpa(grandpa, gpPose, gpAt, { hat: false, earSmear: false });
  s += S.quiltFront;
  s += drawJar(975, 1345, 0.72, { state: "closed" });
  s += `</g>`;
  s += LK.grade() + LK.vignette() + LK.grain(Math.round(t * 30), 0.036);

  const gpHead = grandpa.fig.solve(gpPose, gpAt).P.head;
  const [gsx, gsy] = toScr(gHead[0], gHead[1], cx, cy, sc);
  const [gpsx, gpsy] = toScr(gpHead[0], gpHead[1], cx, cy, sc);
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
  const cx = lerp(875, 892, ease(p));
  const cy = lerp(1312, 1322, ease(p));
  const sc = lerp(2.14, 2.38, ease(p));

  const jarX = 885;
  const jarY = 1365;
  const jarSc = 1.08;
  const tScrape = x.CUES.JAR_SCRAPE[0];

  // Three causal phases:
  // 1) t < tScrape: CLEAN fingertip enters from upper-right (clear of lamp at 855,1265) and dips down into jar mouth (885,1306)
  // 2) tScrape .. tScrape+0.25: fingertip sweeps across inside glass rim while jar clears from dark paste to empty amber glass
  // 3) t > tScrape+0.15: fingertip lifts out cleanly WITH glossy black-brown paste smear
  const uEnter = ease(clamp((t - (tScrape - 0.55)) / 0.55));
  const uSweep = ease(clamp((t - (tScrape - 0.02)) / 0.28));
  const uLift = ease(clamp((t - (tScrape + 0.16)) / 0.42));

  let tipX, tipY, handRot;
  if (t < tScrape - 0.02) {
    // Clean descent toward open mouth
    tipX = lerp(978, 906, uEnter);
    tipY = lerp(1196, 1308, uEnter);
    handRot = lerp(-18, -30, uEnter);
  } else if (t < tScrape + 0.16) {
    // Sweeping inside open jar mouth rim
    tipX = lerp(906, 868, uSweep);
    tipY = 1310 + Math.sin(uSweep * Math.PI) * 5;
    handRot = lerp(-30, -24, uSweep);
  } else {
    // Lifting out with scraped paste on fingertip
    tipX = lerp(868, 916, uLift);
    tipY = lerp(1310, 1218, uLift);
    handRot = lerp(-24, -12, uLift);
  }

  // Strictly zero smear before tScrape; builds smoothly during scrape and stays full after lifting
  const smearAmt = t < tScrape ? 0 : ease(clamp((t - tScrape) / 0.16));
  // Jar interior clears from dark paste to translucent empty amber-brown glass during the scrape sweep
  const scrapeDone = t < tScrape - 0.02 ? 0 : ease(clamp((t - (tScrape - 0.02)) / 0.32));

  // Flickering warm lamp highlight pulse
  const lampPulse = 0.14 + Math.sin(t * 7.4) * 0.04 + Math.cos(t * 11.2) * 0.02;

  let s = `<g transform="${cam(cx, cy, sc)}">`;
  s += S.back;
  s += S.mesh;
  s += S.quiltFront;
  // Yellow screw lid lying flat horizontally on stool top to the left of the jar
  s += drawFlatJarLid(790, 1395, 1.04);
  // Open jar back & interior
  s += drawCloseJarBack(jarX, jarY, jarSc, scrapeDone);
  // Scraping hand entering from right, clear of lamp chimney
  s += drawScrapingHand(tipX, tipY, smearAmt, handRot, 0.94);
  // Front jar mouth lip rendered OVER fingertip while dipped inside mouth
  s += drawCloseJarFrontRim(jarX, jarY, jarSc);
  s += air({ x: 865, y: 1275, r: 125, col: LK.E.lampGlow, a: lampPulse });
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
  const cx = lerp(555, 540, ease(p));
  const cy = lerp(1145, 1135, ease(p));
  const sc = lerp(1.16, 1.22, ease(p));

  const floorY = 1780;
  logSurface({ id: "floor", a: [0, floorY], b: [1080, floorY] });

  const tGive = x.t0 + x.dur * 0.48;
  const reachU = ease(clamp((t - (tGive - 0.35)) / 0.65));
  const girlHasSmear = t >= tGive + 0.15;

  // Girl seated IN the iron bed BEHIND S.quiltFront (yaw 44 consistent with S08/S09/S12, 0 FOOT_OFF)
  const gAt = { x: 360, y: floorY, k: 126, yaw: 44, on: "floor" };
  const gPose = sitToStand(0, { dir: "up" }, girl.def.prop);
  gPose.head = { nod: lerp(4, 1, reachU) + Math.sin(t * 1.8) * 1.4, turn: 0, tilt: lerp(-1, 2, reachU) };
  gPose.expr = { state: "calm", look: 1, up: -0.06 };

  // Compute seated Girl's exact behind-ear / upper-nape world coordinates from fig.solve
  const gHead = girl.fig.solve(gPose, gAt).P.head;
  const earWorldX = gHead[0] - gAt.k * 0.22;
  const earWorldY = gHead[1] + gAt.k * 0.27;

  // Grandpa standing beside bed (behind foreground quilt slope, clear left of bedside stool)
  const gpAt = { x: 696, y: 1785, k: 116, yaw: -56, on: "floor" };
  const Agp = actor(grandpa, { dir: -1 });
  const gpBase = play(t - x.t0, Agp.stand(x.dur + 0.5));
  const gpPose = gpBase.pose;
  gpPose.head = { nod: lerp(6, 3, reachU) + Math.sin(t * 1.6) * 1.2, turn: 0, tilt: 0 };
  gpPose.expr = { state: "calm", look: -1, up: lerp(0.18, 0.04, reachU) };
  let gpst = { pose: gpPose, Y: gpAt.yaw, x: 0 };

  // Leave L arm resting naturally at his side (NO reachTo on L!).
  // Single continuous reachTo on R arm interpolating smoothly from holding up smeared fingertip forward to behind Girl's ear.
  const startHh = [-1.28, 4.42, 0.78];
  const earHh = worldToHh(earWorldX, earWorldY, gpAt, 0.78);
  const targetAt = () => [
    lerp(startHh[0], earHh[0], reachU),
    lerp(startHh[1], earHh[1], reachU) + Math.sin(t * 2.2) * 0.03,
    lerp(startHh[2], earHh[2], reachU),
  ];
  gpst = reachTo(Agp, gpst, "R", targetAt, {
    t: x.u, t0: -1, t1: x.dur + 1, ramp: 0.25, step: false, pose: "open", touch: { id: "girl" },
  });

  // Small dark paste dot on Grandpa's R fingertip before it transfers onto Girl's ear at tGive + 0.15
  let smearDotSvg = "";
  if (!girlHasSmear) {
    const dotHeld = holdProp(grandpa, gpst.pose, { ...gpAt, yaw: gpst.Y }, "R", {
      id: "earDot",
      grip: [0, 0],
      len: 10,
      turn: false,
      rot0: 0,
      k: 1.0,
      draw: (px, py) =>
        `<g transform="translate(${q(px)},${q(py)})">` +
        `<ellipse cx="0" cy="0" rx="6.5" ry="5.0" fill="#1b110a" stroke="${INK}" stroke-width="1.6"/>` +
        `<ellipse cx="-1.5" cy="-1.5" rx="2.2" ry="1.4" fill="#6a4830" opacity="0.72"/>` +
        `</g>`,
    });
    smearDotSvg = dotHeld.svg;
  }

  let s = `<g transform="${cam(cx, cy, sc)}">`;
  s += S.back;
  s += S.mesh;
  s += S.bedBack;
  s += drawGirl(girl, gPose, gAt, { earSmear: girlHasSmear });
  s += drawGrandpa(grandpa, gpst.pose, { ...gpAt, yaw: gpst.Y }, { hat: false, earSmear: false });
  s += S.quiltFront;
  s += drawJar(975, 1345, 0.72, { state: "tippedEmpty" });
  s += air({ x: 540, y: 1220, r: 320, col: LK.E.lampGlow, a: 0.18 });
  s += smearDotSvg;
  s += `</g>`;
  s += LK.grade() + LK.vignette() + LK.grain(Math.round(t * 30), 0.036);

  const gpHead = grandpa.fig.solve(gpst.pose, { ...gpAt, yaw: gpst.Y }).P.head;
  const [gsx, gsy] = toScr(gHead[0], gHead[1], cx, cy, sc);
  const [gpsx, gpsy] = toScr(gpHead[0], gpHead[1], cx, cy, sc);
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
  const cx = lerp(550, 565, ease(p));
  const cy = lerp(1110, 1095, ease(p));
  const sc = lerp(1.13, 1.18, ease(p));

  const floorY = 1780;
  logSurface({ id: "floor", a: [0, floorY], b: [1080, floorY] });

  // Girl seated IN iron bed BEHIND S.quiltFront (consistent sitToStand height)
  const gAt = { x: 360, y: floorY, k: 126, yaw: 44, on: "floor" };
  const gPose = sitToStand(0, { dir: "up" }, girl.def.prop);
  gPose.head = { nod: 1.5 + Math.sin(t * 3.1) * 2.0, turn: Math.sin(t * 2.3) * 2.5, tilt: 0 };
  gPose.expr = exprOf({ state: "fear", look: 1, up: -0.08 }, "L11", t, x);

  // Grandpa planted beside bed (behind foreground quilt slope, clear left of bedside stool, ZERO FOOT_SLIDE!)
  const l12At = x.LINE.L12?.at ?? x.t0 + x.dur * 0.4;
  const turnU = ease(clamp((t - l12At) / Math.max(0.55, x.dur * 0.48)));
  const gpYaw = lerp(-54, -44, turnU);
  const gpAt = { x: 722, y: 1785, k: 116, yaw: gpYaw, on: "floor" };
  const Agp = actor(grandpa, { dir: -1 });
  const gpBase = play(t - x.t0, Agp.stand(x.dur + 0.5));
  const gpPose = gpBase.pose;
  gpPose.head = {
    nod: 2 + Math.sin(t * 2.6) * 2.4,
    turn: lerp(0, 8, turnU),
    tilt: Math.sin(t * 1.9) * 1.1,
  };
  gpPose.expr = exprOf({ state: "calm", look: -1, up: 0 }, "L12", t, x);
  let gpst = { pose: gpPose, Y: gpAt.yaw, x: 0 };

  // R hand holds ribbed metal torch (off) forward-left raising slightly during L12;
  // L hand holds pale willow cricket bat resting upright against his right shoulder (clearly visible above quilt & clear of lamp)
  gpst = reachTo(Agp, gpst, "R", () => [-1.26, lerp(3.88, 4.08, turnU) + Math.sin(t * 2.0) * 0.03, 0.78], {
    t: x.u, t0: -1, t1: x.dur + 1, ramp: 0.25, step: false, pose: "hold",
  });
  gpst = reachTo(Agp, gpst, "L", () => [0.46, 3.65 + Math.cos(t * 1.8) * 0.03, 0.76], {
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
    rot0: 80,
    k: 0.72,
    draw: (bx, by, rot) => drawCricketBat(bx, by, 0.72, { rot }),
  });

  let s = `<g transform="${cam(cx, cy, sc)}">`;
  s += S.back;
  s += S.mesh;
  s += S.bedBack;
  s += drawGirl(girl, gPose, gAt, { earSmear: true });
  s += drawGrandpa(grandpa, gpst.pose, { ...gpAt, yaw: gpst.Y }, { hat: true, earSmear: false });
  s += S.quiltFront;
  s += drawJar(975, 1345, 0.72, { state: "closed" });
  s += batHeld.svg;
  s += torchHeld.svg;
  s += `</g>`;
  s += LK.grade() + LK.vignette() + LK.grain(Math.round(t * 30), 0.036);

  const gHead = girl.fig.solve(gPose, gAt).P.head;
  const gpHead = grandpa.fig.solve(gpst.pose, { ...gpAt, yaw: gpst.Y }).P.head;
  const [gsx, gsy] = toScr(gHead[0], gHead[1], cx, cy, sc);
  const [gpsx, gpsy] = toScr(gpHead[0], gpHead[1], cx, cy, sc);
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
  const cy = lerp(990, 925, ease(p));
  const sc = lerp(1.04, 1.12, ease(p));

  const floorY = 1780;
  logSurface({ id: "floor", a: [0, floorY], b: [1080, floorY] });

  // Consistent seated posture in iron bed behind S.quiltFront
  const gAt = { x: 360, y: floorY, k: 126, yaw: 18, on: "floor" };
  const gPose = sitToStand(0, { dir: "up" }, girl.def.prop);
  const lookUpAmt = t >= tScrape - 0.15 ? 1 : clamp(p * 1.4);
  gPose.head = {
    nod: -10 * lookUpAmt + Math.sin(t * 3.6) * 1.2,
    turn: Math.sin(t * 2.4) * 1.5,
    tilt: 0,
  };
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

  const gHead = girl.fig.solve(gPose, gAt).P.head;
  const [gsx, gsy] = toScr(gHead[0], gHead[1], cx, cy, sc, 0, vib);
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
  const bearY = 645 + Math.sin(t * 5.5) * 3.5;
  const bearSc = 1.14 + Math.sin(t * 3.8) * 0.014;
  const S = setSleepOutScreen(t, {
    bulgeLeft: [344, 697 + Math.sin(t * 5.5) * 2.2],
    bulgeRight: [736, 697 + Math.sin(t * 5.5) * 2.2],
    bulgeNose: [540, bearY],
    push: pushAmt,
  });
  const [wx0, wy0, wx1, wy1] = S.windowBox;
  const wcid = LK.uid("winclip14");

  const cx = 540;
  const cy = lerp(975, 950, ease(p));
  const sc = lerp(1.00, 1.09, ease(p));

  const floorY = 1780;
  logSurface({ id: "floor", a: [0, floorY], b: [1080, floorY] });

  // Girl seated bolted upright in bed looking tremblingly straight UP at the window (earSmear: true)
  const gAt = { x: 360, y: floorY, k: 126, yaw: 18, on: "floor" };
  const gPose = sitToStand(0, { dir: "up" }, girl.def.prop);
  gPose.head = {
    nod: -14 + Math.sin(t * 8.5) * 1.1,
    turn: Math.sin(t * 6.2) * 1.4,
    tilt: Math.cos(t * 7.0) * 0.9,
  };
  gPose.expr = { state: "fear", look: 0.2, up: -0.82 };

  let s = `<g transform="${cam(cx, cy, sc)}">`;
  // 1. Sleep-out back wall & sky
  s += S.back;
  // 2. Bear body BEHIND fly-screen mesh (clipped to window opening)
  s += `<clipPath id="${wcid}"><rect x="${wx0}" y="${wy0}" width="${wx1 - wx0}" height="${wy1 - wy0}"/></clipPath>`;
  s += `<g clip-path="url(#${wcid})">`;
  s += DB.drawScreenPush(540, bearY, bearSc, { face: "sniff", part: "bodyBehind", t, seed: 53 });
  s += `</g>`;
  // 3. Warped fly-screen wire mesh bulging inward
  s += S.mesh;
  // 4. All 10 hooked claws piercing IN FRONT of mesh
  s += DB.drawScreenPush(540, bearY, bearSc, { face: "sniff", part: "clawsThrough", t, seed: 53 });
  // 5. White iron bed headboard behind Girl
  s += S.bedBack;
  // 6. Girl bolted upright in bed
  s += drawGirl(girl, gPose, gAt, { earSmear: true });
  // 7. Purple wattle quilt + stool + lamp + empty jar
  s += S.quiltFront;
  s += drawJar(975, 1345, 0.72, { state: "closed" });
  s += `</g>`;
  s += LK.grade() + LK.vignette() + LK.grain(Math.round(t * 30), 0.036);

  const gHead = girl.fig.solve(gPose, gAt).P.head;
  const [bsx, bsy] = toScr(540, bearY - 15, cx, cy, sc);
  const [gsx, gsy] = toScr(gHead[0], gHead[1], cx, cy, sc);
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
