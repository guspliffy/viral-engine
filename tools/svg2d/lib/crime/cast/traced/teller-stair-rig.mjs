// The Teller's STAIR CLIMB cycle: stair1..stair4 (Codex teller-stair-climb-2.png: one step climbed in 4 poses, the far hand on a wooden rail; trace/teller-stair-gen.py -> teller-body/stairN.json.gz).
// Same bones / parts as her walk and umbrella cycles (teller-rig.mjs): legN / legF (trousers), bootN / bootF (flat shoe + bare ankle), vest, band, sleeveN / sleeveF (blouse sleeve + cuff), handN / handF, collar,
// neck, hair, ear, earring, face. N = the near / screen-left limb (here the TRAILING leg and the hanging arm), F = the far / screen-right one (the LEADING leg and the arm whose hand rests on the rail).
// The stair, rail, balusters, the small block between steps 2 and 3 (drawings 1-2) and the floor line are NOT drawn (part "void" of the trace, never in the draw order): the scene draws them.
//   import { RIG as STAIR_RIG, stairPose, STAIR } from "./teller-stair-rig.mjs";        // the director wires it into teller.mjs: RIG = { ...RIG, ...STAIR_RIG } (see the end of this header)
//   drawTeller({ view: "stair1", x, y, H, pose: { ...stairPose(t), }, id })             // t = steps climbed (1 = the 4 drawings once, one rise up); do NOT pass ground: true (it would zero the climb)
// Views      stair1 (rear foot on the lower step, front foot on the small block, hand reaching the rail), stair2 (the same, leaning on the rail), stair3 (stance leg straight, front foot swinging up), stair4 (front foot
//            placed on the next step). The drawing is the sheet's: pose adds head / neck / torso / pelvis bones, blink, mouth, and the arm / leg bones (the arms: armN / foreN swing the hanging arm; armF / foreF move
//            the rail arm, keep the hand ON the rail: see the grip anchor). Keep arm moves small (armN <= ~6 deg): beyond that the trousers' under-fill shows the old hand's outline.
// Origin     x = the centre of the rear (near) shoe, y = its sole; H = head height (crown to chin); the full figure is ~6.1-6.4 H (it leans). Joints and anchors in x4 crop px of the key (jointsPx / anchorsPx),
//            read as H from the origin by keyInfo(drawTeller, view).
// Anchors    rail [[x, y], [x, y]]  the CENTRE line of the hand rail (two points, rising to the right, slope ~0.58);  grip  the point of that line under the palm (put it on the scene's rail: the hand lies on top of it);
//            treadN [[x, y], [x, y]]  the tread top under the rear shoe (y = the sole, 0 H);  treadF  the tread under / next to the front shoe (stair1-2: the top of the small block, stair3: where the shoe lands, stair4: the tread
//            it stands on);  block (stair1-2)  the small block;  floor  the panel's floor line (the stair's bottom).
// stairPose(t, { plant = true, rise = STAIR.rise, run = STAIR.run }) -> { view, at, phase }   (the same call as walkPose / umbrellaWalkPose; t = steps climbed, 1 = the 4 drawings once)
//   The rear (N) foot is the planted one: while a drawing is held its heel stays still on the stair (`at` cancels the drawings' own differences, no sliding), drawings 1-2 stand it on tread i, drawings 3-4 on tread i + 1
//   (the panel's own stair: the figure has climbed one tread between drawing 2 and 3, one cut). `at` is ABSOLUTE and in H (y up): the figure origin starts on tread 0's foot spot (x, y of the first drawing) and `at` carries
//   it up one rise (+ one run along the stair) per cycle: n * (run, rise) + (nu - 0) * (run, rise) + the heel offset. rise / run = the stair's tread-to-tread step in H (the scene passes its own per tread: hall-stair's
//   `A.stair.treads[i+1]` minus `[i]`, divided by the head px); the defaults are the panel's stair. plant = false: no compensation, `at` glides (n + phase) * (run, rise) (the feet slide).
//   STAIR = { rise, run, cut, plant, origin }; stairPose.cuts = the phase where the drawing changes (the equal quarters, the tread change is at 0.5).
// Wiring (the director): in teller.mjs after `import { RIG, EXPR } from "./teller-rig.mjs";` add  import { RIG as STAIR_RIG, stairPose, STAIR } from "./teller-stair-rig.mjs";  and, before `export const drawTeller = makeActor(...)`,
//   Object.assign(RIG, STAIR_RIG);   and  export { stairPose, STAIR };   (keyAnchors("stair1").anchors then reads rail / grip / treadN / treadF / block / floor in H).
// What differs from the scene's stair: the panel's front foot stands 0.74-0.81 H above the rear sole, hall-stair's rise is ~0.65 H, so the front shoe hovers 15-40 px above its tread in drawings 1, 2, 4 (the small block of
//   drawings 1-2 is not in the plate); the plate's rail is ~1 H higher over the tread than the panel's, so the first drawing's origin is solved along the tread (the proof does it) and the grip drifts 0-38 px below the rail
//   over two cycles (the hand dips into the rail, still drawn on top); re-solve the origin per cycle if that shows.
import { BONES, LIMBS as L0, HEAD, TORSO } from "../../../folklore/cast/rig.mjs";
const LIMBS = { ...L0, legN: ["thighN", "shinN", 0.3], legF: ["thighF", "shinF", 0.3], sleeveN: ["armN", "foreN", 0.22], sleeveF: ["armF", "foreF", 0.22] };
const { braidN, braidF, capeN, capeF, ...B0 } = BONES;
const WHID = [["sleeveN", "shoulderN", 0.3, -0.1], ["sleeveF", "shoulderF", 0.3, -0.1], ["handN", "wristN", 0.2, 0.1], ["handF", "wristF", 0.2, 0.1]];
const HEADP = ["hair", "face"];
const TORSO_P = ["collar", "band", "vest"];
const ORDER = ["legF", "bootF", "legN", "bootN", "handN", "sleeveN", "handF", "sleeveF", "band", "vest", "neck", "collar", "hair", "ear", "earring", "face"];
// ---- joints read off the panel crops at the preview size (display px of the x4 image: widths 1266 / 1284 / 1217 / 1246) and scaled to x4 crop px by SC; origin = [cx, sole y, Hpx] of the trace (teller-stair-gen.py META) ----
const SC = { stair1: 1.09, stair2: 1.09, stair3: 1.15, stair4: 1.14 };
export const STAIR_ORIGIN = { stair1: [226, 1974, 309], stair2: [232, 1974, 304], stair3: [417, 1917, 301], stair4: [362, 1902, 308] };
const CHIN = { stair1: 343, stair2: 322, stair3: 327, stair4: 344 };   // chin y (x4 px), from the traced face
// per key (display px): neck centre x at the chin, chest x, waist root, hips, shoulders, elbowF, wrists, knees, ankles, sole points of both shoes, the rail centre line (two points) and the palm x
const D = {
  stair1: { nx: 480, chestX: 436, root: [390, 735], hipN: [370, 740], hipF: [430, 740], shoulderN: [310, 425], shoulderF: [530, 450], elbowF: [530, 690], wristN: [200, 945], wristF: [745, 705],
    kneeN: [275, 1215], ankleN: [150, 1705], kneeF: [640, 1100], ankleF: [455, 1455], heelN: [95, 1811], toeN: [320, 1811], heelF: [345, 1535], toeF: [575, 1585],
    rail: [[700, 836], [1150, 577]], palm: 850, treadN: [25, 1210], treadFx: [415, 630], treadFy: 1592, floorY: 1952 },
  stair2: { nx: 523, chestX: 512, root: [440, 710], hipN: [415, 712], hipF: [480, 712], shoulderN: [360, 430], shoulderF: [575, 460], elbowF: [555, 690], wristN: [240, 925], wristF: [785, 700],
    kneeN: [290, 1210], ankleN: [165, 1700], kneeF: [670, 1020], ankleF: [525, 1425], heelN: [100, 1811], toeN: [325, 1811], heelF: [455, 1545], toeF: [690, 1545],
    rail: [[700, 851], [1100, 620]], palm: 880, treadN: [30, 1235], treadFx: [455, 690], treadFy: 1568, floorY: 1952 },
  stair3: { nx: 540, chestX: 531, root: [445, 672], hipN: [410, 675], hipF: [480, 672], shoulderN: [350, 440], shoulderF: [570, 450], elbowF: [570, 650], wristN: [250, 860], wristF: [750, 735],
    kneeN: [345, 1130], ankleN: [285, 1565], kneeF: [710, 985], ankleF: [545, 1285], heelN: [245, 1667], toeN: [480, 1667], heelF: [440, 1375], toeF: [615, 1455],
    rail: [[1000, 721], [1150, 634]], palm: 850, treadN: [215, 1180], treadFx: [560, 1175], treadFy: 1458, floorY: 1952 },
  stair4: { nx: 530, chestX: 530, root: [445, 692], hipN: [410, 695], hipF: [480, 695], shoulderN: [350, 440], shoulderF: [570, 450], elbowF: [580, 660], wristN: [250, 880], wristF: [770, 730],
    kneeN: [335, 1130], ankleN: [258, 1580], kneeF: [750, 965], ankleF: [585, 1335], heelN: [205, 1668], toeN: [430, 1668], heelF: [505, 1440], toeF: [745, 1450],
    rail: [[1000, 710], [1150, 623]], palm: 860, treadN: [190, 1185], treadFx: [460, 1180], treadFy: 1455, floorY: 1952 },
};
const px = (k, p) => [Math.round(p[0] * SC[k]), Math.round(p[1] * SC[k])];
const mid = (a, b) => [Math.round((a[0] + b[0]) / 2), Math.round((a[1] + b[1]) / 2)];
const sole = (k) => STAIR_ORIGIN[k][1];
function build(k) {
  const d = D[k], H = STAIR_ORIGIN[k][2], chin = CHIN[k], P = (n) => px(k, d[n]);
  const nx = Math.round(d.nx * SC[k]), jointsPx = {
    head: [Math.round(nx + 0.03 * H), Math.round(chin + 0.05 * H)], neck: [nx, Math.round(chin + 0.25 * H)], chest: [Math.round(d.chestX * SC[k]), Math.round(chin + 1.2 * H)], root: P("root"),
    hipN: P("hipN"), kneeN: P("kneeN"), ankleN: P("ankleN"), hipF: P("hipF"), kneeF: P("kneeF"), ankleF: P("ankleF"),
    shoulderN: P("shoulderN"), elbowN: mid(P("shoulderN"), P("wristN")), wristN: P("wristN"), shoulderF: P("shoulderF"), elbowF: P("elbowF"), wristF: P("wristF"),
    heelN: P("heelN"), toeN: P("toeN"), heelF: P("heelF"), toeF: P("toeF"),
  };
  // the rail centre line is read where the rail is clear of the figure; the grip = its point under the palm
  const [r0, r1] = d.rail, sl = (r1[1] - r0[1]) / (r1[0] - r0[0]), yr = (x) => r0[1] + sl * (x - r0[0]);
  const gripD = [d.palm, yr(d.palm)], row = (x0, x1, y) => [px(k, [x0, y]), px(k, [x1, y])];
  const anchorsPx = { rail: [px(k, [520, yr(520)]), px(k, [1190, yr(1190)])], grip: px(k, gripD),
    treadN: [[Math.round(d.treadN[0] * SC[k]), sole(k)], [Math.round(d.treadN[1] * SC[k]), sole(k)]],
    treadF: row(d.treadFx[0], d.treadFx[1], d.treadFy), floor: row(0, 1220, d.floorY) };
  if (k === "stair1" || k === "stair2") anchorsPx.block = row(d.treadFx[0], d.treadFx[1], d.treadFy);
  return { jointsPx, bones: B0, bind: { ...HEAD([...HEADP, "ear", "earring"]), neck: "neck", ...TORSO(TORSO_P), ...LIMBS }, hidden: WHID, order: ORDER, colorGroups: {}, anchorsPx };
}
export const RIG = Object.fromEntries(Object.keys(D).map((k) => [k, build(k)]));
// ---- the cycle ----
export const STAIR = { rise: 0.62, run: 1.09, cut: [0.25, 0.5, 0.75], plant: { stair1: "heelN", stair2: "heelN", stair3: "heelN", stair4: "heelN" }, tread: [0, 0, 1, 1], origin: STAIR_ORIGIN };
const V = ["stair1", "stair2", "stair3", "stair4"];
const heel = (v) => { const [cx, sy, H] = STAIR_ORIGIN[v], j = RIG[v].jointsPx[STAIR.plant[v]]; return [(j[0] - cx) / H, (sy - j[1]) / H]; };
export function stairPose(t, { plant = true, rise = STAIR.rise, run = STAIR.run } = {}) {
  const n = Math.floor(t), f = t - n, i = f < 0.25 ? 0 : f < 0.5 ? 1 : f < 0.75 ? 2 : 3, view = V[i], r3 = (v) => Math.round(v * 1000) / 1000;
  if (!plant) return { view, at: [r3((n + f) * run), r3((n + f) * rise)], phase: f };
  const h1 = heel("stair1"), h = heel(view), m = n + STAIR.tread[i];
  return { view, at: [r3(m * run + h1[0] - h[0]), r3(m * rise + h1[1] - h[1])], phase: f };
}
stairPose.cuts = STAIR.cut; stairPose.step = STAIR.run; stairPose.planted = Object.fromEntries(V.map((v) => [v, heel(v)]));
