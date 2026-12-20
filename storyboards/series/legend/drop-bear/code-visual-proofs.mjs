// The Drop Bear — 4 Full 1080x1920 Code-Drawn Keyframe Scene Proofs (I1, I6, I9, I10).
// Composes legend-dropbear-look, legend-dropbear-sets, legend-dropbear-creature, legend-dropbear-cast,
// and folklore/light.mjs (bodyLight, air, floorPool, faceBoxes) so Jonny can inspect the real svg2d video look.
// Deterministic math only (no Math.random(), no Date.now()).
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import * as LK from "../../../../tools/svg2d/lib/legend-dropbear-look.mjs";
import * as DB from "../../../../tools/svg2d/lib/legend-dropbear-creature.mjs";
import * as SETS from "../../../../tools/svg2d/lib/legend-dropbear-sets.mjs";
import * as CAST from "../../../../tools/svg2d/lib/legend-dropbear-cast.mjs";
import { bodyLight, air, floorPool, faceBoxes } from "../../../../tools/svg2d/lib/folklore/light.mjs";
import { sitToStand, kneel } from "../../../../tools/svg2d/lib/kit/moves.mjs";
import { actor } from "../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { reachTo, holdProp } from "../../../../tools/svg2d/lib/folklore/stock/hold.mjs";

const { W, H, E, INK, uid } = LK;
const OUT_DIR = "d:\\viral engine\\drop-bear\\code-proofs";
const CHROME_PATH = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";

function resetFrame(th = 0.3) {
  LK.resetIds();
  CAST.resetIds();
  LK.mood(th);
  globalThis.__HEADLOG = [];
  globalThis.__ARMLOG = [];
  globalThis.__HANDLOG = [];
}

function wrapSvg(inner) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs>${LK.defs()}</defs>${inner}</svg>`;
}

// Wooden veranda chair behind Grandpa for Key I9
function drawPorchChair(cx, floorY, sc = 1) {
  const sw = 2.6 * sc;
  return `<g transform="translate(${cx},${floorY}) scale(${sc})" stroke="${INK}" stroke-width="${sw}" stroke-linejoin="round">` +
    // High slatted backrest
    `<rect x="-46" y="-175" width="14" height="175" fill="#6b4a34"/>` +
    `<rect x="30" y="-175" width="14" height="175" fill="#5a3d2a"/>` +
    `<rect x="-42" y="-164" width="80" height="16" fill="#7a563c"/>` +
    `<rect x="-42" y="-132" width="80" height="14" fill="#7a563c"/>` +
    `<rect x="-42" y="-102" width="80" height="14" fill="#7a563c"/>` +
    // Seat & front legs
    `<rect x="-50" y="-76" width="104" height="16" rx="3" fill="#886246"/>` +
    `<rect x="34" y="-60" width="13" height="60" fill="#6b4a34"/>` +
    `<rect x="-44" y="-60" width="13" height="60" fill="#7a563c"/>` +
    `<rect x="-40" y="-26" width="80" height="9" fill="#5e402c"/>` +
    `</g>`;
}

// ============================================================================
// KEY I1: VERANDA HAMMOCK — Frame 0 (Sleeping Girl + Massive Upside-Down Drop Bear)
// ============================================================================
function buildKeyI1() {
  resetFrame(0.32);
  const girl = CAST.makeGirl("girl");
  const set = SETS.setVerandaHammock(0);

  let s = set.back;

  // Girl peacefully asleep in the red-and-cream striped veranda hammock (head right, tied to gum trunk)
  const hamSvg = CAST.drawVerandaHammock(
    [-25, 1365],
    [1005, 1190],
    { mode: "sleeping", girl, k: 112, head: "right", floor: 1875, seat: 2.32, t: 0 }
  );
  s += hamSvg;
  // Soft warm veranda light wash across hammock & sleeping Girl from screen door
  s += bodyLight(() => hamSvg, {}, { x: 520, y: 1660, k: 112 }, { from: [420, 1260], col: E.lampGlow, a: 0.24, heads: 4.5 });

  // MASSIVE Drop Bear gripping the overhead white ghost gum branch by BOTH HIND FEET,
  // head hanging genuinely UPSIDE DOWN, 10 giant hooked foreclaws spread wide inches above her cheek!
  const bearDraw = () => DB.drawHang(530, 212, 1.18, { face: "snarl", armSpread: 0.94, reachY: 78, lookY: 0.85, t: 0 });
  s += bearDraw();
  // Subtle cool moon back-rim on the Drop Bear from upper-left moon
  s += bodyLight(bearDraw, {}, { x: 530, y: 980, k: 122 }, { from: [345, 210], col: "#5b6da8", a: 0.14, mode: "multiply", heads: 6.2 });
  // Subtle warm amber under-bounce on lower claws from veranda screen door
  s += bodyLight(bearDraw, {}, { x: 530, y: 980, k: 122 }, { from: [435, 1340], col: E.lampGlow, a: 0.16, mode: "screen", heads: 6.2 });

  s += set.front;
  s += LK.grade() + LK.vignette();
  return wrapSvg(s);
}

// ============================================================================
// KEY I6: SLEEP-OUT FLY-SCREEN ESCALATION (Body Behind -> Warped Mesh -> 10 Claws Through!)
// ============================================================================
function buildKeyI6() {
  resetFrame(0.55);
  const girl = CAST.makeGirl("girl");
  const set = SETS.setSleepOutScreen(0, {
    bulgeLeft: [320, 675],
    bulgeRight: [760, 675],
    bulgeNose: [540, 615],
    push: 1.25,
  });

  const [wx0, wy0, wx1, wy1] = set.windowBox;
  const wcid = uid("winclip");

  let s = set.back;

  // 1. Creature body pressed OUTSIDE behind the fly-screen (clipped cleanly to window opening!)
  s += `<clipPath id="${wcid}"><rect x="${wx0}" y="${wy0}" width="${wx1 - wx0}" height="${wy1 - wy0}"/></clipPath>`;
  s += `<g clip-path="url(#${wcid})">`;
  s += DB.drawScreenPush(540, 615, 1.28, { part: "bodyBehind", face: "snarl", lookX: -0.35, lookY: 0.72, t: 0 });
  s += `</g>`;

  // 2. Warped fly-screen wire mesh bulging inward around nose & paws
  s += set.mesh;

  // 3. ALL 10 HOOKED BLACK CLAWS piercing & hooking INWARD in front of the wire mesh!
  s += DB.drawScreenPush(540, 615, 1.28, { part: "clawsThrough", face: "snarl", t: 0 });

  // 4. White iron headboard & pillows behind Girl
  s += set.bedBack;

  // 5. Girl sitting up in bed clutching the top of the quilt, looking UP in terror at the window (earSmear: true!)
  const sitP = sitToStand(0, { dir: "up" }, girl.def.prop);
  sitP.expr = { state: "fear", up: 0.94, look: 0.58 };
  sitP.head = { nod: -18, turn: 0, tilt: 0 };
  const A = actor(girl, { dir: 1 });
  let gst = { pose: sitP, Y: 74, x: 0 };
  // Lift both stock hands to rest cleanly at the top fold of the golden-wattle purple quilt
  gst = reachTo(A, gst, "L", () => [0.72, 3.22, 0.85], { t: 0, t0: -1, t1: 10, ramp: 0.2, step: false, pose: "grip" });
  gst = reachTo(A, gst, "R", () => [0.46, 3.18, 0.96], { t: 0, t0: -1, t1: 10, ramp: 0.2, step: false, pose: "grip" });
  const gAt = { x: 268, y: 1995, k: 180, yaw: gst.Y };
  s += CAST.drawGirl(girl, gst.pose, gAt, { earSmear: true });
  // Warm bedside oil lamp light across Girl's face & shoulder (silhouette-clipped via bodyLight!)
  s += bodyLight(girl, gst.pose, gAt, { from: [850, 1265], col: E.lampGlow, a: 0.34, heads: 5.0 });

  // 6. Purple quilt with diagonal golden wattle stripes + bedside stool + oil lamp + knotted mosquito net
  s += set.quiltFront;

  // 7. Closed brown glass jar with yellow lid resting cleanly on the bedside stool beside the oil lamp!
  s += CAST.drawJar(set.jarSpot[0], set.jarSpot[1], 0.68, { state: "closed" });

  // Subtle room-air warm lamp glow masked cleanly away from Girl's face via faceBoxes()
  s += air({ x: 850, y: 1265, r: 340, col: E.lampGlow, a: 0.16, faces: faceBoxes() });

  s += LK.grade() + LK.vignette();
  return wrapSvg(s);
}

// ============================================================================
// KEY I9: "THE TREES ARE FULL" — Wide Bush House + Grandpa + Girl + 3 Bears + Eye Glints!
// ============================================================================
function buildKeyI9() {
  resetFrame(0.45);
  const girl = CAST.makeGirl("girl");
  const grandpa = CAST.makeGrandpa("grandpa");
  const set = SETS.setYardWide(0);

  let s = set.back;

  // Cold gleaming eyeGlints staring out of EVERY surrounding dark eucalyptus crown!
  set.eyeGlints.forEach(([ex, ey], i) => {
    s += DB.eyeGlints(ex, ey, 0.78 + (i % 2) * 0.16, { spread: 34, lookY: 0.4 });
  });

  // ---- GRANDPA SEATED ON WATCH INSIDE THE LIT VERANDA PORCH (with bush hat, torch & cricket bat!) ----
  const [cx, cy] = set.chairSpot; // [600, 1458]
  s += drawPorchChair(cx - 8, cy, 0.96);

  const gpSit = sitToStand(0, { dir: "up" }, grandpa.def.prop);
  gpSit.expr = { state: "stern", look: 0.35, up: 0 };
  gpSit.head = { nod: 0, turn: 0, tilt: 0 };
  const Agp = actor(grandpa, { dir: 1 });
  let st = { pose: gpSit, Y: 58, x: 0 };
  // Right hand holds torch aiming beam outward-right across veranda
  st = reachTo(Agp, st, "R", () => [1.05, 2.55, 0.85], { t: 0, t0: -1, t1: 10, ramp: 0.2, step: false, pose: "hold" });
  // Left hand rests on cricket bat across his lap
  st = reachTo(Agp, st, "L", () => [0.25, 2.25, 0.9], { t: 0, t0: -1, t1: 10, ramp: 0.2, step: false, pose: "hold" });
  const gpAt = { x: cx + st.x * 58, y: cy, k: 58, yaw: st.Y };

  const torchHeld = holdProp(grandpa, st.pose, gpAt, "R", {
    id: "torch",
    grip: [18, 0],
    len: 95,
    turn: false,
    rot0: 175,
    k: 0.42,
    draw: (x, y, rot) => CAST.drawTorch(x, y, 0.42, { rot, on: true, beamLen: 460, beamSpread: 165 }),
  });
  const batHeld = holdProp(grandpa, st.pose, gpAt, "L", {
    id: "bat",
    grip: [68, 0],
    len: 195,
    turn: false,
    rot0: 178,
    k: 0.56,
    draw: (x, y, rot) => CAST.drawCricketBat(x, y, 0.56, { rot }),
  });

  s += CAST.drawGrandpa(grandpa, st.pose, gpAt, { hat: true });
  s += batHeld.svg;
  s += torchHeld.svg;
  s += bodyLight(grandpa, st.pose, gpAt, { from: [622, 1112], col: E.lampGlow, a: 0.34, heads: 6.5 });

  // ---- GIRL VISIBLE BEHIND THE SLEEP-OUT FLY-SCREEN ON THE RIGHT (clipped cleanly to window bay!) ----
  const [gx, gy] = set.girlWindow; // [845, 1268]
  const gAt = { x: gx, y: gy + 210, k: 56, yaw: -40 };
  const gPose = { expr: { state: "fear", up: 0.45, look: -0.45 }, head: { nod: -6, turn: 0, tilt: 0 } };
  const gcid = uid("gw9");
  s += `<clipPath id="${gcid}"><rect x="768" y="1078" width="266" height="202"/></clipPath>`;
  s += `<g clip-path="url(#${gcid})">`;
  s += CAST.drawGirl(girl, gPose, gAt, { earSmear: true });
  s += bodyLight(girl, gPose, gAt, { from: [895, 1185], col: E.lampGlow, a: 0.28, heads: 5.0 });
  s += `</g>`;

  // Foreground veranda posts, brackets, sleep-out fly-screen mesh OVER Girl, and Christmas tinsel
  s += set.porchFront;

  // Foreground white ghost gum tree + side branches + yard grass + chicken-wire fence
  s += set.frontOnly;

  // ---- 3 UPSIDE-DOWN DROP BEARS GRIPPING THE WHITE GUM BRANCHES ABOVE THE HOUSE! ----
  const { branch1, branch2, branch3 } = set.branches;
  s += DB.drawHang(branch1[0], branch1[1], 0.46, { face: "snarl", armSpread: 1.02, lookY: 0.55 });
  s += DB.drawHang(branch2[0], branch2[1], 0.30, { face: "snarl", armSpread: 0.95, lookY: 0.5 });
  s += DB.drawHang(branch3[0], branch3[1], 0.30, { face: "snarl", armSpread: 0.95, lookY: 0.5 });

  s += LK.grade() + LK.vignette();
  return wrapSvg(s);
}

// ============================================================================
// KEY I10: CLIMAX EYE-LOCK — Fallen Torch, Supine Grandpa, Tipped Jar,
// Kneeling Girl (bare ear!) & Towering Drop Bear Locking Eyes Directly Onto Her!
// ============================================================================
function buildKeyI10() {
  resetFrame(0.42);
  const girl = CAST.makeGirl("girl");
  const set = SETS.setVerandaClimax(0);

  let s = set.back;

  // 1. Fallen metal torch in lower-left foreground casting a SMOOTH feathered golden beam sideways across the boards!
  const beamId = uid("tbm");
  s += `<defs><linearGradient id="${beamId}" x1="335" y1="1730" x2="1040" y2="1520" gradientUnits="userSpaceOnUse">` +
    `<stop offset="0%" stop-color="${E.lampCore}" stop-opacity="0.52"/>` +
    `<stop offset="48%" stop-color="${E.torchBeam}" stop-opacity="0.34"/>` +
    `<stop offset="100%" stop-color="${E.torchBeam}" stop-opacity="0"/>` +
    `</linearGradient></defs>`;
  s += `<path d="M332,1695 L1080,1360 L1080,1785 L350,1770 Z" fill="url(#${beamId})" style="mix-blend-mode:screen"/>`;
  s += CAST.drawTorch(262, 1742, 1.08, { rot: 164, on: false });
  // Glowing reflector lens on the fallen torch
  s += `<ellipse cx="360" cy="1715" rx="18" ry="44" transform="rotate(-16 360 1715)" fill="${E.torchBeam}" stroke="${INK}" stroke-width="3.2"/>`;
  s += `<ellipse cx="364" cy="1714" rx="11" ry="27" transform="rotate(-16 364 1714)" fill="#fff4c4"/>`;

  // 2. TOWERING DROP BEAR ON ALL FOURS LOOMING HIGH OVER GRANDPA — lifting head & locking glossy black eyes onto Girl!
  const bearDraw = () => DB.drawCrouchOver(355, 1418, 1.22, { gaze: "girl", headTurn: 1, face: "snarl", lookX: 0.94, lookY: 0.34, t: 0 });
  s += bearDraw();
  // Cool moon rim on bear's hunched back from upper-right moon + warm torch rim from lower-left!
  s += bodyLight(bearDraw, {}, { x: 355, y: 1418, k: 132 }, { from: [760, 295], col: "#6278b8", a: 0.16, mode: "multiply", heads: 5.0 });
  s += bodyLight(bearDraw, {}, { x: 355, y: 1418, k: 132 }, { from: [360, 1715], col: E.torchBeam, a: 0.24, mode: "screen", heads: 5.0 });

  // 3. Unconscious Grandpa lying cleanly ON HIS BACK between the bear's planted paws (100% visible torso, beard & fresh dark earSmear!)
  const gpSupine = () => CAST.drawGrandpaSupine(505, 1495, 108, { rot: 8, flip: true, earSmear: true });
  s += gpSupine();
  s += bodyLight(gpSupine, {}, { x: 505, y: 1540, k: 108 }, { from: [360, 1715], col: E.torchBeam, a: 0.24, heads: 3.2 });

  // Grandpa's battered wide-brimmed bush hat knocked off beside him on the veranda boards
  s += CAST.drawBushHat(478, 1622, 114, 14);

  // 4. Tipped EMPTY brown glass jar & small final dab of dark paste in clear foreground floorboards!
  s += `<ellipse cx="708" cy="1728" rx="44" ry="12" fill="#1b110a" opacity="0.88"/>`;
  s += CAST.drawJar(792, 1680, 0.94, { state: "tippedEmpty" });

  // 5. Girl KNEELING on the right (yaw -58, bare pale ear/neck earSmear: false!),
  // reaching toward Grandpa's ear & looking UP-LEFT straight into the Drop Bear's eyes!
  const knP = kneel(1.2, { dir: "down", knees: "both", dur: 1.0 }, girl.def.prop);
  knP.expr = { state: "fear", up: 0.95, look: -0.72 };
  knP.head = { nod: -18, turn: 0, tilt: 0 };
  const Ag = actor(girl, { dir: -1 });
  let gst = { pose: knP, Y: -58, x: 0 };
  gst = reachTo(Ag, gst, "L", () => [-1.36, 1.08, 0.52], { t: 0, t0: -1, t1: 10, ramp: 0.2, step: false, pose: "open" });
  gst = reachTo(Ag, gst, "R", () => [-1.18, 0.92, 0.72], { t: 0, t0: -1, t1: 10, ramp: 0.2, step: false, pose: "open" });
  const gAt = { x: 882, y: 1580, k: 120, yaw: gst.Y };
  s += CAST.drawGirl(girl, gst.pose, gAt, { earSmear: false });
  // Warm golden torch glow catching Girl's front from lower-left!
  s += bodyLight(girl, gst.pose, gAt, { from: [360, 1715], col: E.torchBeam, a: 0.32, heads: 4.5 });

  // Soft floor torch bounce glow masked away from Girl's face
  s += air({ x: 385, y: 1715, r: 280, col: E.torchBeam, a: 0.24, faces: faceBoxes() });

  s += set.front;
  s += LK.grade() + LK.vignette();
  return wrapSvg(s);
}

// ---- Render all 4 1080x1920 PNGs via playwright-core + system Chrome ----
const SCENES = [
  ["code-I1-veranda-hammock.png", buildKeyI1],
  ["code-I6-sleepout-screen.png", buildKeyI6],
  ["code-I9-trees-are-full.png", buildKeyI9],
  ["code-I10-climax-eyelock.png", buildKeyI10],
];

async function renderAll() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const req = createRequire(import.meta.url);
  let pw;
  try {
    pw = req("playwright-core");
  } catch {
    pw = req("D:\\viral-engine-repo\\node_modules\\playwright-core");
  }
  const browser = await pw.chromium.launch({ executablePath: CHROME_PATH, headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
    for (const [name, fn] of SCENES) {
      const svg = fn();
      const outPath = path.join(OUT_DIR, name);
      await page.setContent(`<!doctype html><html><body style="margin:0;padding:0;overflow:hidden;background:#120e24">${svg}</body></html>`);
      await page.screenshot({ path: outPath, type: "png", clip: { x: 0, y: 0, width: W, height: H } });
      console.log(`Rendered ${name} (${fs.statSync(outPath).size} bytes)`);
    }
  } finally {
    await browser.close();
  }
}

renderAll().catch((err) => {
  console.error(err);
  process.exit(1);
});
