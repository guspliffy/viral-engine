// The Green Ribbon: NELL — the one rig for every shot.
// Truth = storyboards/series/legend/green-ribbon/design/DESIGN.md ("Wrong in the pictures" first), GEMINI-BRIEF.md, TASK-1-NELL.md.
// Pure deterministic SVG from code: same time in = same picture out, no Math.random, no clock, no state kept between frames.
// ============================== USAGE ==============================
//   import { nell, nellHead, swing, POSES, HEAD_MODES, FACES } from "./legend-gr-nell.mjs";
//   per frame: GR.resetIds(); GR.mood("tv") FIRST; const n = nell({ ... });
//
//   nell({
//     x = 540, y = 1680,       // ground/support point in screen px (feet on floor for stand/walk/bend/hugFromBehind;
//                              // knees on floor for kneelPull/kneelLean; hip/waist edge for lunge; head centre on carpet for head.mode === "floor")
//     k = 220,                 // px per head height (crown to chin = 1.0 * k; standing height with head on ~ 6.32 * k)
//     yaw = 0,                 // body turn in deg: 0 = facing viewer, +90 = facing screen right, -90 = facing screen left, 180 = seen from behind
//     pose = "stand",          // "stand" | "kneelPull" | "walk" | "bend" | "lunge" | "hugFromBehind" | "kneelLean"
//     hands, handL, handR,     // target points for HER anatomical left ("L", wears the gold wedding ring) and right ("R") hands:
//                              // [ptL, ptR] or { L, R } where each is [px, py] or { at: [px, py], pose: "grip"|"pull"|"open"|"cup"|"clasp"|"limp", dir, layer: "back"|"front"|"hands" }
//     head = {                 // head configuration (or string mode shorthand):
//       mode: "on",            // "on" | "side" | "chest" | "backDown" | "ear" | "held" | "off" | "floor"
//       face: "tender",        // "tender" | "smile" | "still" | "fear" | "cry" | "dead" (alias: expr)
//       talk: 0,               // 0..1 mouth opening
//       look: [540, 960],      // screen target point [px, py] to look at (or normalized [-1..1, -1..1]); eyes NEVER blink and always find target (except "dead")
//       x, y,                  // optional explicit head centre override in screen px
//       yaw, tilt, roll, pitch,// head's own turn (yaw deg), tilt/roll (deg, + = clockwise), pitch (deg)
//       side: 1,               // +1 or -1: which shoulder/side the head hangs toward in "side" / "ear" / "backDown"
//       drop,                  // optional cord drop override in head heights
//       hairOver: 0.2,         // 0..1 for "floor" mode: 1 = copper hair shrouds face, 0 = hair moved aside revealing both eyes
//       halfShadow,            // 0..1 dark half-face shadow strength (default by mood/light)
//       tear,                  // 0..1 wet tears (default 1 in "cry")
//       swing,                 // result of swing(track, t) — shifts/tilts hanging head & trails locks
//     },
//     ribbon = {               // emerald silk ribbon (THE ONLY GREEN IN THE FILM):
//       fray: 0.15,            // 0..1 fine frayed emerald silk threads (increase shot to shot)
//       bowSide: 0.22,         // -1..1 position of bow around collar in "on" mode
//       slack: 0,              // 0 = taut straight under head weight, >0 = slack bend
//       gapLine: 0,            // 0..1 thin dark line opening under ribbon (shot 4)
//       drop: 0,               // 0..1 single dark drop running to collarbone (shot 4, 6 s)
//       on: true,              // false hides ribbon (e.g. "off" headless mode)
//     },
//     light = {                // directional room light:
//       from: [120, 1520],     // screen [px, py] of light source (default: low-left TV snow)
//       col,                   // rim hex (default GR.moodRim())
//       a: 0.9,                // 0..1 rim & shadow contrast
//     },
//     wear = "house",          // "house" (dusty pink 1960 dress, plain hem, 3 front black buttons, bare feet)
//                              // | "wedding" (soaked heavy white satin dress, short veil, wet road mud at hem)
//     roomTip = 0,             // deg: if the whole picture tips, pass roomTip so room gravity tips with it
//     owner = "nell",          // owner prefix for limb/head/hand gate logs
//     step, lean, bend,        // pose parameters: walk step phase, torso lean/bend overrides
//     t = 0,                   // time in seconds (subtle lock drift / rain trickle; pure function of t)
//   }) -> {
//     back, front, hands, head,// 4 SVG layer strings so a scene can interleave chair, table, or Jack between them
//     svg,                     // back + front + hands + head convenience concatenation
//     handL, handR, collar, chin, eyes, // direct screen points [x, y] (eyes = [eyeL, eyeR])
//     at: { handL, handR, wristL, wristR, elbowL, elbowR, shoulderL, shoulderR, collar, neckCut, head, crown, chin, mouth, eyeL, eyeR, eyes, bow, waist, floor }
//   }
//
//   swing(track, t, o)         // pure stateless 1/3-second delayed damped pendulum from track(tau) -> { x, y, yaw } or [x, y]
//   nellHead(o)                // standalone macro/portrait head renderer -> { back, front, svg, at }
// ===================================================================
import * as GR from "./legend-gr-look.mjs";
import { logArm, logHand, logHead, logLeg } from "./limbs.mjs";

const {
  M, E, INK, lerp, clamp, sm, r1, hash, mix, uid,
  curve, poly, tube, swell, fill, line, blob, clip, orient,
  paperDef, paperOff, grainFill, clothFill, satinFill, moodRim, RECT,
} = GR;

const { sin, cos, abs, max, min, sqrt, atan2, hypot, asin, PI, sign, exp, tanh } = Math;
const D = PI / 180, TAU = PI * 2;
const l2 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
const lwOf = (k) => clamp(0.0175 * k, 2.6, 12);

export const POSES = ["stand", "kneelPull", "walk", "bend", "lunge", "hugFromBehind", "kneelLean"];
export const HEAD_MODES = ["on", "side", "chest", "backDown", "ear", "held", "off", "floor"];
export const FACES = ["tender", "smile", "still", "fear", "cry", "dead"];

// ===================================================================
// 1. STATELESS PENDULUM SWING: head follows body 1/3 s late & swings out
// ===================================================================
function readTrack(track, tau) {
  const v = track(tau);
  if (Array.isArray(v)) return { x: v[0], y: v[1], yaw: 0 };
  return { x: v.x ?? 0, y: v.y ?? 0, yaw: v.yaw ?? 0 };
}

export function swing(track, t, o = {}) {
  const delay = o.delay ?? (1 / 3);
  const hz = o.hz ?? 1.48;
  const damp = o.damp ?? 0.19;
  const cordPx = (o.cord ?? 1.42) * (o.k ?? 220);
  const gAng = (o.roomTip ?? 0) * D;
  const ux = cos(gAng), uy = -sin(gAng); // lateral axis perpendicular to room gravity
  const gx = sin(gAng), gy = cos(gAng);  // room gravity axis (+down)

  // Stateless physical pendulum driven by 1/3-second delayed collar movement + pivot deceleration whip:
  // When the body walks and stops, the head lags 1/3 s behind and swings dramatically out past the stopped body before settling.
  const DT = 1 / 60, STEPS = 168;
  const w = TAU * hz;
  const t0 = t - STEPS * DT;
  const pInit = readTrack(track, t0 - delay);
  let sx = pInit.x, vx = 0, sy = pInit.y, vy = 0;
  let hx = sx, hvx = 0; // secondary hair-curtain spring trailing the swinging head
  let prevDel = pInit;

  const wh = TAU * 1.75, dh = 0.30;
  for (let i = 1; i <= STEPS; i++) {
    const tau = t0 + i * DT;
    const delayed = readTrack(track, tau - delay);
    const dVx = (delayed.x - prevDel.x) / DT, dVy = (delayed.y - prevDel.y) / DT;
    prevDel = delayed;

    // Harmonic restoring spring around delayed pivot + forward momentum carry
    const ax = w * w * (delayed.x + dVx * 0.14 - sx) - 2 * damp * w * vx;
    const ay = w * w * (delayed.y + dVy * 0.14 - sy) - 2 * damp * w * vy;
    vx += ax * DT; sx += vx * DT;
    vy += ay * DT; sy += vy * DT;

    const ahx = wh * wh * (sx - hx) - 2 * dh * wh * hvx;
    hvx += ahx * DT; hx += hvx * DT;
  }

  const now = readTrack(track, t);
  const rawDx = sx - now.x, rawDy = sy - now.y;
  const latRaw = rawDx * ux + rawDy * uy;
  const maxLat = cordPx * 0.88;
  const lat = maxLat * tanh(latRaw / max(1, maxLat));
  const arcLift = cordPx - sqrt(max(0, cordPx * cordPx - lat * lat));
  const dx = lat * ux - arcLift * gx;
  const dy = lat * uy - arcLift * gy;
  const angle = asin(clamp(lat / max(1, cordPx), -0.92, 0.92)) / D;
  const hairLag = clamp(((hx - sx) * ux - vx * ux * 0.08) / max(36, cordPx * 0.42), -1.35, 1.35);

  return { dx, dy, lat, arcLift, angle, vel: vx * ux + vy * uy, hairLag, now };
}

// ===================================================================
// 2. 3D HEAD SURFACE, EXPRESSIONS, EYES, VEINS, CUT & 48 COPPER LOCKS
// ===================================================================
// Adult late-20s woman head rows: [y (-0.5 crown .. +0.5 chin), halfW, frontZ, profileZ, backZ]
// Refined heart-oval proportions matching s1-nell.jpg (graceful cheekbones, delicate tapered jaw & chin)
const HEAD_ROWS = [
  [-0.50, 0.05, 0.05, 0.05, 0.06],
  [-0.47, 0.15, 0.14, 0.14, 0.18],
  [-0.42, 0.24, 0.22, 0.22, 0.28],
  [-0.34, 0.305, 0.275, 0.285, 0.35],
  [-0.24, 0.338, 0.308, 0.322, 0.39],
  [-0.13, 0.352, 0.320, 0.336, 0.41],
  [-0.02, 0.354, 0.316, 0.328, 0.41],
  [ 0.07, 0.344, 0.304, 0.318, 0.38],
  [ 0.15, 0.324, 0.292, 0.356, 0.33],
  [ 0.21, 0.298, 0.280, 0.372, 0.28],
  [ 0.27, 0.264, 0.266, 0.334, 0.23],
  [ 0.33, 0.222, 0.248, 0.322, 0.18],
  [ 0.39, 0.174, 0.224, 0.304, 0.13],
  [ 0.44, 0.124, 0.188, 0.278, 0.08],
  [ 0.478, 0.074, 0.136, 0.220, 0.04],
  [ 0.502, 0.022, 0.072, 0.135, 0.00],
];

function rowAt(R, y) {
  let i = 1;
  while (i < R.length - 1 && R[i][0] < y) i++;
  const a = R[i - 1], b = R[i], u = clamp((y - a[0]) / ((b[0] - a[0]) || 1));
  return a.map((v, j) => lerp(v, b[j], u));
}

function headView({ x, y, k, yaw = 0, pitch = 0, roll = 0, open = 0 }) {
  const c = cos(yaw * D), s = sin(yaw * D);
  const cp = cos(pitch * D), sp = sin(pitch * D);
  const cr = cos(roll * D), sr = sin(roll * D);
  const V = { x, y, k, c, s, cp, sp, cr, sr, yaw, pitch, roll, open };
  V.yj = (yy) => yy + open * 0.085 * sm(0.26, 0.46, yy);
  V.scr = (x1, yy, z1 = 0) => {
    const y2 = yy * cp - z1 * sp;
    return [x + k * (x1 * cr - y2 * sr), y + k * (x1 * sr + y2 * cr), z1 * cp + yy * sp];
  };
  V.p = ([X, Y, Z]) => V.scr(X * c + Z * s, Y, -X * s + Z * c);
  V.row = (yy) => {
    const r = rowAt(HEAD_ROWS, yy);
    return open ? [r[0], r[1] * (1 - 0.06 * open * sm(0.25, 0.46, yy)), r[2], r[3], r[4]] : r;
  };
  V.f = (fx, fy, out = 0) => {
    const r = V.row(fy), a = r[1], zf = r[2], q = fx / max(0.01, a);
    let th = asin(clamp(q, -1, 1)), ex = abs(q) > 1 ? fx - sign(fx) * a : 0;
    if (abs(s) > 1e-6) {
      const lim = atan2(a * c, zf * abs(s));
      if (s > 0 && th > lim) { th = lim; ex = 0; }
      if (s < 0 && th < -lim) { th = -lim; ex = 0; }
    } else if (c < 0) th = sign(fx || 1) * PI / 2;
    const st = sin(th), ct = cos(th);
    const noseBridge = max(-0.02, r[3] - zf) * exp(-(((a * st) / 0.066) ** 2));
    const zz = (zf + out) * ct + noseBridge;
    const xx = a * st + ex + out * st;
    return V.scr(xx * c + zz * s, V.yj(fy), -xx * s + zz * c);
  };
  V.sees = (fx, fy) => {
    const r = V.row(fy), th = asin(clamp(fx / max(0.01, r[1]), -1, 1));
    return sin(th) * -s * r[2] + cos(th) * c * r[1];
  };
  V.outline = (grow = 0) => {
    const ex = (r, sg) => {
      const ph = sg * s > 0, z = ph ? r[2] : r[4];
      const notch = ph && open ? open * 0.03 * sm(0.29, 0.33, r[0]) * sm(0.41, 0.36, r[0]) : 0;
      return max(sqrt((r[1] * c) ** 2 + (z * s) ** 2), ph ? (r[3] - notch) * abs(s) : 0) + grow;
    };
    const Lf = [], Rt = [];
    for (const r0 of HEAD_ROWS) {
      const r = V.row(r0[0]), z = c * r[2] * sm(0.24, 0.5, r[0]);
      Rt.push(V.scr(ex(r, 1), V.yj(r[0]), z));
      Lf.push(V.scr(-ex(r, -1), V.yj(r[0]), z));
    }
    return Rt.concat(Lf.reverse());
  };
  return V;
}

// 6 clearly differentiated acting faces:
//   lidArch: 1 = wide arched open, 0.18 = heavy drooped half-shut lid covering upper half of iris ("dead")
const FACE_SPEC = {
  tender: { lidArch: 0.90, lidLow: 0.10, browIn: -0.026, browOut: 0.012, browKnit: 0.006, mw: 0.094, lift:  0.018, open: 0.00, pup: 0.95, glow: 0.95, tear: 0.0, furrow: 0.0, dead: 0 },
  smile:  { lidArch: 0.88, lidLow: 0.14, browIn: -0.010, browOut: 0.004, browKnit: 0.000, mw: 0.104, lift:  0.028, open: 0.00, pup: 0.92, glow: 0.95, tear: 0.0, furrow: 0.0, dead: 0 },
  still:  { lidArch: 1.00, lidLow: 0.00, browIn:  0.004, browOut: 0.000, browKnit: 0.000, mw: 0.088, lift: -0.004, open: 0.00, pup: 0.86, glow: 1.00, tear: 0.0, furrow: 0.0, dead: 0 },
  fear:   { lidArch: 1.24, lidLow: -0.18, browIn: -0.048, browOut: 0.022, browKnit: 0.024, mw: 0.086, lift: -0.022, open: 0.24, pup: 0.64, glow: 1.20, tear: 0.22, furrow: 1.0, dead: 0 },
  cry:    { lidArch: 0.84, lidLow: 0.18, browIn: -0.044, browOut: 0.024, browKnit: 0.018, mw: 0.088, lift: -0.018, open: 0.06, pup: 0.94, glow: 0.90, tear: 1.0, furrow: 0.6, dead: 0 },
  dead:   { lidArch: 0.20, lidLow: 0.14, browIn:  0.008, browOut: 0.018, browKnit: -0.006, mw: 0.092, lift: -0.014, open: 0.18, pup: 1.65, glow: 0.00, tear: 0.0, furrow: 0.0, dead: 1 },
};

function faceOf(f) {
  if (!f) return FACE_SPEC.tender;
  if (typeof f === "string") {
    if (!FACE_SPEC[f]) throw new Error(`nell: unknown face "${f}" (have ${FACES.join(", ")})`);
    return FACE_SPEC[f];
  }
  if (f.from && f.to) {
    const a = faceOf(f.from), b = faceOf(f.to), u = clamp(f.u ?? 0), r = {};
    for (const k of Object.keys(FACE_SPEC.tender)) r[k] = lerp(a[k] ?? 0, b[k] ?? 0, u);
    return r;
  }
  return { ...FACE_SPEC[f.name ?? "tender"], ...f };
}

// Fine dark branching veins at the temples and along the lower jaw towards the ribbon
function drawFaceVeins(V, k) {
  const F = V.f, w = max(0.75, 0.0034 * k);
  const VEINS = [
    [-1, [[-0.34, -0.22], [-0.28, -0.18], [-0.23, -0.14], [-0.19, -0.11]], [[1, -0.03, 0.04], [2, -0.04, -0.03]]],
    [-1, [[-0.34, -0.10], [-0.29, -0.07], [-0.24, -0.04]], [[1, -0.03, 0.03]]],
    [ 1, [[ 0.34, -0.21], [ 0.28, -0.17], [ 0.22, -0.14], [ 0.19, -0.10]], [[1,  0.04, 0.04], [2,  0.03, -0.03]]],
    [ 1, [[ 0.34, -0.09], [ 0.28, -0.06], [ 0.24, -0.03]], [[1,  0.03, 0.03]]],
    [-1, [[-0.14,  0.46], [-0.17,  0.38], [-0.18,  0.30], [-0.21,  0.23]], [[1,  0.03, -0.05], [2, -0.04, -0.04]]],
    [-1, [[-0.06,  0.49], [-0.08,  0.42], [-0.07,  0.36]], [[1, -0.03, -0.04]]],
    [ 1, [[ 0.14,  0.46], [ 0.17,  0.38], [ 0.18,  0.30], [ 0.20,  0.23]], [[1, -0.03, -0.05], [2,  0.04, -0.04]]],
    [ 1, [[ 0.06,  0.49], [ 0.08,  0.42], [ 0.09,  0.36]], [[1,  0.03, -0.04]]],
  ];
  let s = "";
  for (const [sg, pts, brs] of VEINS) {
    const vis = clamp(V.sees(sg * 0.24, pts[0][1]) * 3.2);
    if (vis < 0.08) continue;
    const col = pts[0][1] > 0.2 ? M.veinR : M.vein;
    s += swell(pts.map(([a, b]) => F(a, b)), w * 1.35, col, 0.42 * vis, 0.85, 0.08);
    for (const [bi, dx, dy] of brs) {
      const p0 = pts[bi];
      s += swell([F(p0[0], p0[1]), F(p0[0] + dx * 0.55, p0[1] + dy * 0.5), F(p0[0] + dx, p0[1] + dy)], w * 0.85, col, 0.34 * vis, 0.7, 0.06);
    }
  }
  return s;
}

// Very large, glassy pale-grey eye with dark thin rim, tiny pinpoint pupil, faint cold glow, calligraphic wing
const EY = { x: 0.174, y: 0.018, w: 0.142, h: 0.086 };
function drawEye(V, sg, X, o) {
  const { k, f } = V;
  const vis = max(V.sees(sg * (EY.x - 0.08), EY.y), V.sees(sg * (EY.x + 0.08), EY.y));
  if (vis < 0.015) return { under: "", base: "", top: "", center: f(sg * EY.x, EY.y) };

  const F = (u, v, out = 0) => f(sg * (EY.x + u), EY.y + v, out);
  const C0 = F(0, 0);
  const dead = clamp(X.dead ?? 0);
  // Smooth lid interpolation: lidArch=1 wide open (-0.086 peak), lidArch=1.24 stretched terror (-0.104), lidArch=0.20 heavy half-closed (+0.008)
  const archY = lerp(0.022, -0.086, X.lidArch);
  const lowScale = 1 - X.lidLow;

  // World-space gaze locking: transforms screen target [tx, ty] through inverse head roll/yaw so eyes ALWAYS find Jack
  let lx = 0, ly = 0;
  if (dead < 0.95 && o.look) {
    const [tx, ty] = o.look;
    if (abs(tx) > 2 || abs(ty) > 2 || o.lookWorld) {
      const dx = tx - C0[0], dy = ty - C0[1];
      const hx = dx * V.cr + dy * V.sr;
      const hy = -dx * V.sr + dy * V.cr;
      const dist = max(0.35 * k, hypot(hx, hy));
      lx = tanh((hx / dist) * 1.45) * (1 - dead);
      ly = tanh((hy / dist) * 1.35) * (1 - dead);
    } else {
      lx = clamp(tx, -1, 1) * (1 - dead);
      ly = clamp(ty, -1, 1) * (1 - dead);
    }
  }

  // Deep violet hollows round the eyes (s1-nell signature)
  const hOuter = curve([
    [-0.146, -0.052], [-0.068, -0.106], [0.036, -0.110], [0.130, -0.065],
    [0.160,  0.012],  [0.132,  0.092],  [0.046,  0.132], [-0.054,  0.134],
    [-0.130, 0.086],  [-0.156, 0.018],
  ].map(([u, v]) => F(u, v)));
  const hInner = curve([
    [-0.130, -0.022], [-0.054, -0.070], [0.044, -0.074], [0.122, -0.034],
    [0.140,  0.024],  [0.100,  0.084],  [0.020,  0.108], [-0.062,  0.102],
    [-0.122, 0.056],
  ].map(([u, v]) => F(u, v)));
  let under = fill(hOuter, M.hollow, 0.54) + fill(hInner, M.hollowD, 0.58);
  under += swell([[-0.112, 0.070], [-0.042, 0.104], [0.038, 0.100], [0.106, 0.068]].map(([u, v]) => F(u, v)), 0.0072 * k, mix(M.hollowD, INK, 0.35), 0.72, 0.15, 0.15);

  // Upper & lower lid curves
  const topPts = [
    [-0.134, 0.026],
    [-0.096, lerp(0.022, archY * 0.34, 1)],
    [-0.040, archY * 0.84],
    [ 0.016, archY],
    [ 0.074, archY * 0.82],
    [ 0.116, lerp(0.012, archY * 0.38, 1)],
    [ 0.140, 0.008],
  ];
  const botPts = [
    [ 0.112, 0.044 * lowScale],
    [ 0.062, 0.068 * lowScale],
    [ 0.004, 0.076 * lowScale],
    [-0.058, 0.066 * lowScale],
    [-0.104, 0.046 * lowScale],
  ];
  const eyeD = curve([...topPts, ...botPts].map(([u, v]) => F(u, v)));

  // Glassy misty pale-grey iris + dark thin limbal rim + tiny pinpoint pupil (NO bicycle-wheel spokes!)
  const ix = sg * lx * 0.046 - 0.004, iy = ly * 0.028 - 0.004 + dead * 0.006;
  const IR = 0.066;
  const ring = (r, dx = 0, dy = 0, n = 16) =>
    curve(Array.from({ length: n }, (_, i) => F(ix + dx + cos((i / n) * TAU) * r, iy + dy + sin((i / n) * TAU) * r)));
  const IC = F(ix, iy);

  let inn = fill(eyeD, dead > 0.5 ? mix(M.eyeWhite, M.nellSkinS, 0.28) : M.eyeWhite);
  inn += fill(curve([[-0.136, 0.024], [-0.112, 0.010], [-0.104, 0.032], [-0.122, 0.040]].map(([u, v]) => F(u, v))), mix(M.nellLip, M.nellSkinS, 0.58), 0.52);

  // Faint cold glow behind & inside the pale grey iris
  if (X.glow > 0.02) {
    const gid = uid("eg");
    inn += `<radialGradient id="${gid}" gradientUnits="userSpaceOnUse" cx="${r1(IC[0])}" cy="${r1(IC[1])}" r="${r1(IR * 1.42 * k)}">`
      + `<stop offset="0" stop-color="${E.eyeGlow}" stop-opacity="${r1(0.42 * X.glow)}"/>`
      + `<stop offset="0.65" stop-color="${E.eyeGlow}" stop-opacity="${r1(0.18 * X.glow)}"/>`
      + `<stop offset="1" stop-color="${E.eyeGlow}" stop-opacity="0"/></radialGradient>`
      + `<circle cx="${r1(IC[0])}" cy="${r1(IC[1])}" r="${r1(IR * 1.42 * k)}" fill="url(#${gid})" style="mix-blend-mode:screen"/>`;
  }

  const irisBase = dead > 0.5 ? mix(M.iris, M.nellSkinD, 0.34) : M.iris;
  // Thin dark outer rim -> cool outer grey ring -> misty pale-grey iris -> luminous inner cold ring -> soft lower crescent
  inn += fill(ring(IR), M.irisR);
  inn += fill(ring(IR - 0.0068), mix(irisBase, M.nellSkinS, 0.24));
  inn += fill(ring(IR * 0.80), irisBase);
  inn += fill(ring(IR * 0.50), M.irisL, 0.52 * (1 - 0.72 * dead));
  inn += fill(curve([
    [-0.038, 0.008], [-0.018, 0.024], [0.018, 0.026], [0.038, 0.008],
    [0.028, 0.038], [0.0, 0.046], [-0.028, 0.038],
  ].map(([u, v]) => F(ix + u, iy + v))), M.irisL, 0.45 * (1 - 0.75 * dead));

  // Upper-lid cast shadow across top of eyeball & iris
  const shDrop = archY + 0.026;
  inn += fill(curve([
    [-0.15, -0.11], [0.16, -0.11], [0.16, 0.02],
    [0.08, shDrop * 0.82], [0.016, shDrop], [-0.055, shDrop * 0.80], [-0.15, 0.03],
  ].map(([u, v]) => F(u, v))), mix(M.eyeShade, INK, 0.30), 0.54);

  // Pinpoint pupil (tiny, uncanny, locked) + microscopic cold sliver
  const pr = 0.0096 * X.pup;
  inn += fill(ring(pr, 0, 0, 12), dead > 0.5 ? mix(E.pupil, M.irisR, 0.42) : E.pupil);
  if (dead < 0.85) {
    const gp = F(ix - 0.014, iy - 0.015);
    inn += `<circle cx="${r1(gp[0])}" cy="${r1(gp[1])}" r="${r1(max(0.7, 0.0032 * k))}" fill="${E.glint}" opacity="${r1(0.72 * (1 - dead))}"/>`;
  }

  // Wet lower-lid tear meniscus
  const tearAmt = clamp(o.tear ?? X.tear ?? 0);
  if (tearAmt > 0.05) {
    inn += swell(botPts.map(([u, v]) => F(u * 0.92, v - 0.005)), 0.011 * k * tearAmt, E.tear, 0.86);
  }

  // Heavy drooped upper eyelid skin fold when dead/closing (covers upper eye cleanly)
  let lidSkin = "";
  if (X.lidArch < 0.65) {
    const hoodD = curve([
      [-0.138, 0.024], [-0.095, -0.058], [0.016, -0.088], [0.118, -0.042], [0.142, 0.008],
      ...topPts.slice().reverse(),
    ].map(([u, v]) => F(u, v)));
    lidSkin = fill(hoodD, mix(M.nellSkinS, M.hollow, 0.42), 0.92);
  }

  const base = clip(eyeD, inn) + lidSkin;

  // Calligraphic sweeping dark ink lash arch + sleek winged outer tip (matching s1-nell.jpg, no spiky spider lashes!)
  const wingTip = F(0.172, archY * 0.22 - 0.010, 0.012);
  const lidArchPts = [
    ...topPts.map(([u, v]) => F(u, v)),
    wingTip,
    F(0.126, archY * 0.42 - 0.014),
    F(0.076, archY * 0.84 - 0.015),
    F(0.016, archY - 0.015),
    F(-0.042, archY * 0.84 - 0.012),
    F(-0.098, lerp(0.020, archY * 0.34, 1) - 0.007),
    F(-0.138, 0.026),
  ];
  let top = fill(curve(lidArchPts), INK);
  // Two sleek curved outer wing flicks flowing along the wing tangent
  const flick1 = [F(0.114, archY * 0.45 - 0.008), F(0.144, archY * 0.35 - 0.018, 0.01), F(0.168, archY * 0.26 - 0.026, 0.02)];
  const flick2 = [F(0.084, archY * 0.72 - 0.010), F(0.114, archY * 0.65 - 0.024, 0.01), F(0.138, archY * 0.56 - 0.032, 0.02)];
  top += fill(curve(tube(flick1, [0.006 * k, 0.004 * k, 0.0008 * k], 0, 0)) + curve(tube(flick2, [0.0055 * k, 0.0035 * k, 0.0008 * k], 0, 0)), INK);
  top += swell([[0.140, 0.008], ...botPts, [-0.134, 0.026]].map(([u, v]) => F(u, v)), 0.0105 * k, mix(M.hollowD, INK, 0.65), 0.88, 0.55, 0.3);

  // Upper eyelid socket fold crease
  const foldPeak = min(-0.068, archY - 0.034);
  top += swell([[-0.096, -0.046], [-0.034, foldPeak * 0.92], [0.034, foldPeak], [0.106, foldPeak * 0.70]].map(([u, v]) => F(u, v)), 0.0072 * k, mix(M.hollowD, INK, 0.52), 0.84, 0.15, 0.25);

  // Expressive copper-auburn brow
  const bi = X.browIn, bo = X.browOut, bk = X.browKnit;
  const browPts = [
    [-0.114 + bk, -0.166 + bi],
    [-0.052 + bk * 0.4, -0.194 + bi * 0.58 + bo * 0.2],
    [ 0.022, -0.198 + bo * 0.5],
    [ 0.092, -0.176 + bo * 0.85],
    [ 0.146, -0.138 + bo],
  ].map(([u, v]) => F(u, v));
  top += swell(browPts, 0.0155 * k, mix(M.copD, INK, 0.30), 0.96, 0.62, 0.08);

  return { under, base, top, center: IC };
}

// Dry cracked dark rose-plum lips + speech opening
function drawMouth(V, X, talk, k) {
  const F = V.f, my = 0.322;
  const opn = clamp(X.open + talk * 0.65);
  const mw = X.mw * (1 - 0.08 * opn);
  const lift = X.lift * (1 - 0.45 * opn);
  const hO = opn * 0.082;
  const Q = [-1, -0.72, -0.42, -0.16, 0, 0.16, 0.42, 0.72, 1];

  const upY = (q) => {
    const bow = (1 - abs(q)) * 0.019 - (abs(q) < 0.22 ? (0.22 - abs(q)) * 0.044 : 0);
    return my - bow - lift * (q * q) - hO * 0.26 * (1 - q * q);
  };
  const midY = (q) => my + 0.002 - lift * (q * q) * 0.92;
  const loY = (q) => my + 0.033 * (1 - q * q * 0.82) - lift * (q * q) * 0.7 + hO * 0.78 * (1 - q * q * 0.65);

  const upLip = Q.map((q) => F(q * mw, upY(q)));
  const midLine = Q.map((q) => F(q * mw, midY(q)));
  const loLip = [...Q].reverse().map((q) => F(q * mw, loY(q)));
  const outerD = curve([...upLip, ...loLip.slice(1, -1)]);
  const upperD = curve([...upLip, ...[...midLine].reverse().slice(1, -1)]);

  let s = fill(outerD, M.nellLip) + fill(upperD, M.nellLipD, 0.82);

  // Dry vertical crack fissures & flaky cold highlights clipped inside lips
  let cracks = "";
  const CRACK_Q = [-0.64, -0.42, -0.20, -0.03, 0.18, 0.40, 0.62];
  for (let i = 0; i < CRACK_Q.length; i++) {
    const q = CRACK_Q[i], skew = (hash(i * 3 + 1) - 0.5) * 0.011;
    const y0 = midY(q) + hO * 0.42, y1 = loY(q) - 0.002;
    cracks += line(poly([F(q * mw, y0), F(q * mw + skew * 0.6, lerp(y0, y1, 0.52)), F(q * mw + skew, y1)], false), mix(M.nellLipD, INK, 0.55), max(0.7, 0.0032 * k), 0.76);
  }
  cracks += swell([-0.50, -0.18, 0.12].map((q) => F(q * mw, lerp(midY(q) + hO * 0.4, loY(q), 0.46))), 0.0065 * k, M.nellLipL, 0.66, 0.2, 0.2);
  cracks += swell([0.24, 0.46, 0.66].map((q) => F(q * mw, lerp(midY(q) + hO * 0.4, loY(q), 0.50))), 0.0050 * k, M.nellLipL, 0.56, 0.2, 0.2);
  s += clip(outerD, cracks);

  if (hO > 0.005) {
    const gapePts = [
      ...Q.map((q) => F(q * mw * 0.92, midY(q) - hO * 0.24 * (1 - q * q))),
      ...[...Q].reverse().slice(1, -1).map((q) => F(q * mw * 0.86, midY(q) + hO * 0.68 * (1 - q * q * 0.75))),
    ];
    const gapeD = curve(gapePts);
    let gIn = "";
    if (hO > 0.014) {
      const teethD = curve([-0.60, -0.25, 0, 0.25, 0.60].map((q) => F(q * mw, midY(q) - hO * 0.35)).concat([0.56, 0.2, 0, -0.2, -0.56].map((q) => F(q * mw, midY(q) - hO * 0.03))));
      gIn += fill(teethD, mix(M.eyeWhite, M.nellSkinS, 0.26), 0.86);
    }
    s += fill(gapeD, E.void) + clip(gapeD, gIn) + line(gapeD, INK, max(1.0, 0.0052 * k), 0.9);
  } else {
    s += swell(midLine, max(1.2, 0.009 * k), mix(M.nellLipD, INK, 0.65), 0.95, 0.25, 0.25);
  }

  for (const g of [-1, 1]) {
    s += swell([F(g * mw * 0.96, upY(g) - 0.005), F(g * (mw + 0.010), upY(g) + 0.003), F(g * mw * 0.98, upY(g) + 0.012)], 0.0058 * k, mix(M.nellSkinD, INK, 0.4), 0.8);
  }
  s += fill(curve([F(-0.040, my + 0.048 + hO * 0.7), F(0, my + 0.042 + hO * 0.7), F(0.042, my + 0.048 + hO * 0.7), F(0.020, my + 0.066 + hO * 0.7), F(-0.020, my + 0.066 + hO * 0.7)]), M.nellSkinS, 0.44);
  return s;
}

function drawTear(V, sg, amt, gVec, k, seed = 1) {
  if (amt <= 0.04) return "";
  const p0 = V.f(sg * (EY.x - 0.02), EY.y + 0.068);
  const run = (0.12 + 0.24 * clamp(amt)) * k;
  const wobX = -gVec[1] * sin(seed * 2.3) * 0.010 * k, wobY = gVec[0] * sin(seed * 2.3) * 0.010 * k;
  const p1 = [p0[0] + gVec[0] * run * 0.48 + wobX, p0[1] + gVec[1] * run * 0.48 + wobY];
  const p2 = [p0[0] + gVec[0] * run, p0[1] + gVec[1] * run];
  const r = max(1.6, 0.017 * k * min(1, amt * 1.4));
  const nx = -gVec[1], ny = gVec[0];
  const dropD = curve([
    [p2[0] - gVec[0] * r * 1.6, p2[1] - gVec[1] * r * 1.6],
    [p2[0] + nx * r * 0.85 + gVec[0] * r * 0.2, p2[1] + ny * r * 0.85 + gVec[1] * r * 0.2],
    [p2[0] + gVec[0] * r * 1.05, p2[1] + gVec[1] * r * 1.05],
    [p2[0] - nx * r * 0.85 + gVec[0] * r * 0.2, p2[1] - ny * r * 0.85 + gVec[1] * r * 0.2],
  ]);
  return swell([p0, p1, p2], max(1.1, 0.008 * k), E.tear, 0.55)
    + blob(dropD, E.tear, max(1.0, r * 0.18), mix(M.nellSkinD, INK, 0.4))
    + line(poly([[p2[0] - nx * r * 0.3, p2[1] - ny * r * 0.3], [p2[0] - nx * r * 0.2 + gVec[0] * r * 0.5, p2[1] - ny * r * 0.2 + gVec[1] * r * 0.5]], false), E.glint, max(0.9, r * 0.25), 0.9);
}

// ---- 48 LUSH WAVY COPPER LOCKS (34 sculpted wide S-wave ribbons + 14 single thin strands) in 5 copper tones + wet speculars
const NELL_LOCKS = [];
{
  // Distributed all around the coiffure (phi 18..177 deg) so at ANY roll (upright, sideways, upside-down, carpet -56 deg)
  // her entire crown & temples are surrounded by lush, voluminous S-waves with curled tips (NEVER twin side-fountains!).
  // [phi deg, yRoot (-0.55..0.06), len hh, w hh, waveAmp, waveFreq, curlHook, toneIdx (0..4), layerBias]
  const MAIN = [
    [ 18, -0.52, 1.16, 0.072, 0.088, 5.2, -0.09, 4,  1], // lush parting wave sweeping around brow
    [ 30, -0.54, 1.24, 0.082, 0.096, 4.9,  0.11, 3,  1], // bright copper temple S-wave
    [ 42, -0.51, 1.32, 0.088, 0.104, 4.7, -0.10, 2,  1], // rich copper cheek-framing wave
    [ 54, -0.47, 1.22, 0.076, 0.092, 5.3,  0.12, 4,  1],
    [ 66, -0.42, 1.38, 0.092, 0.108, 4.5, -0.11, 1,  0], // deep burnt-sienna mid wave
    [ 78, -0.36, 1.30, 0.086, 0.098, 4.8,  0.10, 3,  0],
    [ 90, -0.30, 1.44, 0.095, 0.112, 4.4, -0.12, 2,  0],
    [102, -0.24, 1.36, 0.088, 0.096, 4.7,  0.09, 4,  0],
    [114, -0.20, 1.48, 0.096, 0.105, 4.3, -0.10, 0, -1], // dark mahogany under-wave
    [125, -0.26, 1.52, 0.098, 0.110, 4.2,  0.11, 2, -1],
    [136, -0.18, 1.40, 0.090, 0.094, 4.6, -0.09, 1, -1],
    [146, -0.28, 1.54, 0.100, 0.108, 4.1,  0.10, 3, -1],
    [155, -0.14, 1.46, 0.092, 0.096, 4.5, -0.08, 0, -1],
    [163, -0.24, 1.56, 0.098, 0.104, 4.2,  0.09, 2, -1],
    [170, -0.10, 1.44, 0.090, 0.090, 4.6, -0.07, 1, -1],
    [175, -0.30, 1.58, 0.096, 0.100, 4.0,  0.08, 0, -1],
    [178, -0.16, 1.50, 0.092, 0.092, 4.3, -0.06, 2, -1],
  ];
  let idx = 0;
  for (const sg of [-1, 1]) {
    MAIN.forEach(([phi, yr, len, w, amp, fr, hook, tone, lb], i) => {
      const s = 100 + idx * 17 + (sg > 0 ? 7 : 3);
      NELL_LOCKS.push({
        id: idx++, sg, thin: false,
        phi: phi + (sg > 0 ? 2.0 : -1.5) + (hash(s) - 0.5) * 2.5,
        yr: yr + (hash(s + 1) - 0.5) * 0.02,
        len: len * (0.93 + 0.15 * hash(s + 2)),
        w: w * (0.92 + 0.18 * hash(s + 3)),
        amp: amp * (0.90 + 0.24 * hash(s + 4)),
        fr: fr * (0.94 + 0.14 * hash(s + 5)),
        ph: (i * 0.85 + (sg > 0 ? 0.4 : 0) + hash(s + 6) * 0.7) % TAU,
        hook: hook * sg * (0.85 + 0.35 * hash(s + 7)),
        tone: (tone + (sg > 0 && i % 3 === 1 ? 1 : 0)) % 5,
        wet: hash(s + 8),
        lag: 0.04 + 0.24 * ((i * 3 + (sg > 0 ? 1 : 0)) / 34),
        lb,
        veilLock: i < 7,
      });
    });
    for (let j = 0; j < 7; j++) {
      const s = 900 + idx * 23 + (sg > 0 ? 11 : 5);
      const phi = 20 + j * 24 + hash(s) * 8;
      NELL_LOCKS.push({
        id: idx++, sg, thin: true,
        phi,
        yr: -0.50 + 0.28 * (j / 6),
        len: 0.95 + 0.65 * hash(s + 1),
        w: 0.013 + 0.009 * hash(s + 2),
        amp: 0.085 + 0.050 * hash(s + 3),
        fr: 4.5 + 1.8 * hash(s + 4),
        ph: hash(s + 5) * TAU,
        hook: (j % 2 ? 0.08 : -0.08) * sg,
        tone: j % 2 === 0 ? 4 : 3,
        wet: 0.72 + 0.28 * hash(s + 7),
        lag: 0.08 + 0.24 * hash(s + 8),
        lb: j < 4 ? 1 : 0,
        veilLock: j < 5,
      });
    }
  }
}

function buildHair(V, o, gVec, litSide, rimCol) {
  const { x, y, k } = V;
  const t = o.t ?? 0;
  const tones = [M.copD, M.copS, M.cop, M.copB, M.copL];
  // Upright "on" hair sits shoulder-long (~1.0x); detached/hanging/floor hair hangs freely (~1.22x)
  const hairLen = o.hairLen ?? (o.shoulderY != null ? 1.0 : 1.24);
  const hairOver = clamp(o.hairOver ?? 0);
  const floorY = o.floorY ?? null;
  const shoulderY = o.shoulderY ?? null;
  const swingLag = o.hairLag ?? 0;
  const gx = gVec[0], gy = gVec[1];
  const lx = gy, ly = -gx; // lateral vector perpendicular to room gravity (+right when g=[0,1])

  const lwMain = clamp(0.0125 * k, 1.9, 8.5);
  const lwThin = clamp(0.0055 * k, 1.0, 4.0);
  const inkHair = mix(INK, M.copD, 0.22);

  // Full 1960 coiffure crown shell: locks root cleanly along the hairline & scalp dome
  const shellPt = (L) => {
    const ph = L.phi * D;
    const partShift = 0.036 * exp(-(((L.phi - 24) / 26) ** 2));
    const rx = (L.sg * sin(ph) + partShift) * 0.385;
    const ry = L.yr + 0.045;
    const rz = cos(ph) * (cos(ph) > 0 ? 0.325 : 0.415);
    const p = V.p([rx, ry, rz]);
    const pDown = V.p([rx * 1.08, ry + 0.24, rz * 1.02]);
    const dx = pDown[0] - p[0], dy = pDown[1] - p[1], dl = hypot(dx, dy) || 1;
    const t0x = lerp(dx / dl, gx, 0.46), t0y = lerp(dy / dl, gy, 0.46);
    const tl = hypot(t0x, t0y) || 1;
    return { p, tx: t0x / tl, ty: t0y / tl, z: p[2] };
  };

  const backLocks = [], frontLocks = [], overFaceLocks = [];

  for (const L of NELL_LOCKS) {
    const { p: p0, tx: initTx, ty: initTy, z } = shellPt(L);
    const frontHem = z > -0.02 * (V.c > -0.3 ? 1 : -2);
    // Upper/front locks become face-draping curtain locks in floor mode when hairOver > 0
    const relGrav0 = ((p0[0] - x) * gx + (p0[1] - y) * gy) / k;
    const isVeil = hairOver > 0.02 && L.veilLock && relGrav0 < 0.14;

    const N = 10, totalL = L.len * hairLen * k;
    const stepL = totalL / (N - 1);
    const P = [[p0[0], p0[1]]];
    let tx = initTx, ty = initTy;
    const relLat0 = ((p0[0] - x) * lx + (p0[1] - y) * ly) / k;
    const sideSign = abs(relLat0) > 0.04 ? sign(relLat0) : L.sg;
    const partStrength = isVeil ? (1 - hairOver * 0.96) : 1.0;

    let curX = p0[0], curY = p0[1];
    for (let i = 1; i < N; i++) {
      const u = i / (N - 1);
      const gravBlend = sm(0.0, 0.32, u);
      // Full mid-body wave volume that tapers gracefully inward toward the tips (like s1-nell upside-down & bust!)
      const flare = sideSign * (0.11 * sin(u * PI) - 0.09 * sm(0.58, 1.0, u)) * partStrength;
      let dirX = lerp(tx, gx + lx * flare, gravBlend);
      let dirY = lerp(ty, gy + ly * flare, gravBlend);
      const dl = hypot(dirX, dirY) || 1;
      dirX /= dl; dirY /= dl;

      let nextX = curX + dirX * stepL;
      let nextY = curY + dirY * stepL;

      // Soft face-oval parting field so locks wrap gracefully around her temples & cheeks (unless hairOver shrouds face)
      if (V.c > -0.25 && partStrength > 0.05) {
        const fx = (nextX - x) / k, fy = (nextY - y) / k;
        const hLocX = fx * V.cr + fy * V.sr;
        const hLocY = -fx * V.sr + fy * V.cr;
        const rad = hypot(hLocX / 0.40, (hLocY - 0.04) / 0.50);
        if (rad < 1.04 && z > -0.08) {
          const push = (1.04 - rad) * 0.46 * k * partStrength;
          const sgn = sign(hLocX || L.sg);
          nextX += sgn * V.cr * push + lx * sideSign * push * 0.35;
          nextY += sgn * V.sr * push + ly * sideSign * push * 0.35;
        }
      }

      // Soft shoulder rest when upright ("on" mode)
      if (shoulderY != null && nextY > shoulderY - 0.04 * k) {
        const over = (nextY - (shoulderY - 0.04 * k)) / k;
        if (abs((nextX - x) / k) < 0.52) {
          nextX += sideSign * min(0.24, over * 0.42) * k;
          nextY -= min(0.10, over * 0.18) * k;
        }
      }

      // Lush 1960 S-wave undulation + curled J-hook tip + per-lock staggered time lag
      const lagPhase = swingLag * (0.55 + 0.75 * L.lag * 3) * u * u * 0.55 * k;
      const airDrift = sin(t * (0.9 + 0.22 * L.tone) - L.lag * 9.0 + u * 2.2 + L.ph) * 0.015 * k * u * u;
      const sWave = (sin(u * L.fr + L.ph) - sin(L.ph) * (1 - u)) * L.amp * k * sm(0.05, 0.38, u);
      const tipCurl = L.hook * k * sm(0.66, 1.0, u) ** 1.4;
      let wx = nextX + lx * (sWave + tipCurl + lagPhase + airDrift);
      let wy = nextY + ly * (sWave + tipCurl + lagPhase + airDrift) - gy * abs(tipCurl) * 0.32;

      // Carpet / table pooling: locks reaching floorY fan out left AND right across the rug in soft waves!
      if (floorY != null && wy > floorY - 0.05 * k) {
        const pen = wy - (floorY - 0.05 * k);
        const spreadDir = isVeil && hairOver > 0.45 ? (L.id % 2 ? 1 : -1) * 0.75 : sideSign;
        wx += spreadDir * pen * (0.92 + 0.25 * sin(i + L.ph));
        wy = floorY - 0.05 * k + min(0.12 * k, pen * 0.18) + 0.028 * k * sin(u * 5.2 + L.ph);
      }

      P.push([wx, wy]);
      curX = nextX; curY = nextY;
      tx = dirX; ty = dirY;
    }

    const W = P.map((_, i) => {
      const u = i / (N - 1);
      const profile = L.thin
        ? lerp(0.55, 1.0, sm(0, 0.2, u)) * (1 - 0.85 * sm(0.5, 1, u))
        : lerp(0.62, 1.12, sm(0, 0.22, u)) * (1 - 0.86 * sm(0.64, 1, u));
      return L.w * k * 0.5 * profile;
    });

    const item = { L, P, W, z, sideSign };
    if (isVeil && hairOver > 0.06) {
      overFaceLocks.push(item);
    } else if (frontHem && (L.lb >= 0 || V.c < -0.35)) {
      frontLocks.push(item);
    } else {
      backLocks.push(item);
    }
  }

  const paintGroup = (list, isBack) => {
    if (!list.length) return "";
    const sorted = [...list].sort((a, b) => a.z - b.z + (a.L.thin ? 0.08 : 0) - (b.L.thin ? 0.08 : 0));
    let out = "";

    // Rich dark mahogany under-mass behind back locks so the hair silhouette is dense and luxurious
    if (isBack && sorted.length > 4) {
      const hullL = [], hullR = [];
      for (let step = 0; step < 7; step++) {
        const idx = min(9, Math.round((step / 6) * 8));
        let minLat = Infinity, maxLat = -Infinity, minP = null, maxP = null;
        for (const q of sorted) {
          if (q.L.thin) continue;
          const pt = q.P[idx], lat = (pt[0] - x) * lx + (pt[1] - y) * ly;
          if (lat < minLat) { minLat = lat; minP = pt; }
          if (lat > maxLat) { maxLat = lat; maxP = pt; }
        }
        if (minP && maxP) { hullL.push(minP); hullR.push(maxP); }
      }
      if (hullL.length > 2) {
        out += blob(curve([...hullL, ...hullR.reverse()]), mix(M.copD, INK, 0.35), lwMain * 1.05, inkHair);
      }
    }

    for (const q of sorted) {
      const { L, P, W, sideSign } = q;
      const d = curve(tube(P, W, 0.4, 0.85));
      let baseCol = tones[L.tone];
      if (isBack) baseCol = mix(baseCol, M.copD, 0.30);
      const unlit = litSide && sideSign === -litSide ? 0.28 : 0;
      if (unlit) baseCol = mix(baseCol, M.copD, unlit);

      if (L.thin) {
        out += `<path d="${d}" fill="${baseCol}" stroke="${inkHair}" stroke-width="${r1(lwThin)}" stroke-linejoin="round"/>`;
        continue;
      }

      out += `<path d="${d}" fill="${baseCol}" stroke="${inkHair}" stroke-width="${r1(lwMain)}" stroke-linejoin="round"/>`;

      const offLine = (frac, i0, i1) => P.slice(i0, i1).map((p, idx, A) => {
        const a = A[max(0, idx - 1)], b = A[min(A.length - 1, idx + 1)];
        const dx = b[0] - a[0], dy = b[1] - a[1], l = hypot(dx, dy) || 1;
        const w = W[i0 + idx] * frac;
        return [p[0] - (dy / l) * w, p[1] + (dx / l) * w];
      });

      const litDir = litSide || -1;
      out += swell(offLine(-0.34 * litDir, 1, 9), max(1.0, 0.0072 * k), mix(M.copD, INK, 0.28), 0.72, 0.15, 0.15);

      if (!isBack || L.tone >= 2) {
        const sheenPts = offLine(0.36 * litDir, 1, 8);
        const wetCol = L.wet > 0.54 && sideSign === litDir ? mix(M.copWet, rimCol, 0.42) : mix(M.copL, M.copWet, 0.48);
        out += swell(sheenPts, max(1.2, 0.0095 * k), wetCol, isBack ? 0.50 : 0.85, 0.18, 0.18);
        if (L.wet > 0.66 && sideSign === litDir && !isBack) {
          out += line(curve(offLine(0.66 * litDir, 1, 7), false), rimCol, max(0.9, 0.0048 * k), 0.76);
        }
      }
    }
    return out;
  };

  // Voluminous 1960 cranium halo behind head + soft parted hairline under-cap (drawn BEHIND hair.front so locks flow naturally off the hairline with zero headband!)
  let crownBack = "", crownFront = "";
  {
    const haloPts = [
      [-0.44,  0.14, -0.14], [-0.49, -0.06, -0.08], [-0.48, -0.26,  0.00],
      [-0.40, -0.45,  0.05], [-0.24, -0.57,  0.08], [-0.05, -0.61,  0.10],
      [ 0.05, -0.59,  0.10], [ 0.23, -0.57,  0.08], [ 0.40, -0.45,  0.05],
      [ 0.48, -0.26,  0.00], [ 0.49, -0.06, -0.08], [ 0.44,  0.14, -0.14],
      [ 0.34,  0.28, -0.28], [ 0.00,  0.32, -0.38], [-0.34,  0.28, -0.28],
    ].map((q) => V.p(q));
    crownBack = blob(curve(haloPts), mix(M.copS, M.copD, 0.32), lwMain, inkHair);
  }

  if (V.c > -0.6) {
    const capPts = [
      V.f(-0.35, -0.02, 0.02), V.f(-0.32, -0.19, 0.03), V.f(-0.22, -0.34, 0.03),
      V.f(-0.08, -0.42, 0.03), V.f(0.04, -0.44, 0.025), V.f(0.06, -0.50, 0.04),
      V.f(0.18, -0.39, 0.03),  V.f(0.31, -0.24, 0.03),  V.f(0.35, -0.02, 0.02),
      V.p([ 0.44, -0.18, -0.04]), V.p([ 0.37, -0.43, 0.04]), V.p([ 0.21, -0.55, 0.08]),
      V.p([ 0.05, -0.56, 0.10]), V.p([-0.06, -0.58, 0.10]), V.p([-0.23, -0.54, 0.08]),
      V.p([-0.37, -0.42, 0.04]), V.p([-0.44, -0.18, -0.04]),
    ];
    const capD = curve(capPts);
    let capIn = "";
    for (const [yOff, col, w] of [[-0.49, M.copL, 0.024], [-0.44, M.copD, 0.015], [-0.39, M.copB, 0.020]]) {
      capIn += swell([V.p([0.04, yOff, 0.13]), V.p([-0.18, yOff + 0.08, 0.11]), V.p([-0.36, yOff + 0.22, 0.04])], w * k, col, 0.80);
      capIn += swell([V.p([0.06, yOff, 0.13]), V.p([ 0.20, yOff + 0.09, 0.11]), V.p([ 0.36, yOff + 0.23, 0.04])], w * k, col, 0.80);
    }
    capIn += swell([V.p([0.055, -0.55, 0.11]), V.f(0.04, -0.44, 0.025)], 0.020 * k, mix(M.copD, INK, 0.45), 0.85);
    crownFront = blob(capD, M.cop, lwMain * 0.85, inkHair) + clip(capD, capIn);
  }

  return {
    back: crownBack + paintGroup(backLocks, true),
    crown: crownFront,
    front: paintGroup(frontLocks, false),
    overFace: paintGroup(overFaceLocks, false),
  };
}

function drawBridalVeil(V, gVec, k, t = 0) {
  const gx = gVec[0], gy = gVec[1], lx = gy, ly = -gx;
  const cr = V.p([0, -0.54, -0.05]);
  const Lf = V.p([-0.38, -0.26, -0.06]), Rt = V.p([0.38, -0.26, -0.06]);
  const drop = 1.48 * k, sw = sin(t * 1.3) * 0.015 * k;
  const veilPts = [
    Lf,
    [cr[0] - lx * 0.24 * k - gx * 0.06 * k, cr[1] - ly * 0.24 * k - gy * 0.06 * k],
    Rt,
    [Rt[0] + lx * 0.28 * k + gx * drop * 0.45, Rt[1] + ly * 0.28 * k + gy * drop * 0.45],
    [Rt[0] + lx * 0.36 * k + gx * drop + sw, Rt[1] + ly * 0.36 * k + gy * drop],
    [cr[0] + lx * 0.10 * k + gx * drop * 0.92, cr[1] + ly * 0.10 * k + gy * drop * 0.92],
    [cr[0] - lx * 0.12 * k + gx * drop * 1.04, cr[1] - ly * 0.12 * k + gy * drop * 1.04],
    [Lf[0] - lx * 0.36 * k + gx * drop + sw, Lf[1] - ly * 0.36 * k + gy * drop],
    [Lf[0] - lx * 0.28 * k + gx * drop * 0.45, Lf[1] - ly * 0.28 * k + gy * drop * 0.45],
  ];
  const vd = curve(veilPts);
  let folds = "";
  for (const f of [-0.24, -0.08, 0.10, 0.25]) {
    const p0 = [cr[0] + lx * f * k, cr[1] + ly * f * k];
    const p1 = [p0[0] + lx * f * 0.45 * k + gx * drop * 0.96, p0[1] + ly * f * 0.45 * k + gy * drop * 0.96];
    folds += swell([p0, l2(p0, p1, 0.5), p1], 0.014 * k, M.veilS, 0.55) + line(poly([p0, p1], false), M.satinL, max(0.9, 0.005 * k), 0.65);
  }
  let blossoms = "";
  if (V.c > -0.4) {
    for (const sg of [-1, 1]) {
      for (const [dy, sc] of [[0, 1], [0.075, 0.76]]) {
        const bp = V.p([sg * 0.38, -0.26 + dy, 0.06]);
        const r = 0.035 * k * sc;
        for (let a = 0; a < 5; a++) {
          const an = (a / 5) * TAU + sg * 0.3;
          blossoms += `<circle cx="${r1(bp[0] + cos(an) * r)}" cy="${r1(bp[1] + sin(an) * r)}" r="${r1(r * 0.62)}" fill="${M.satinL}" stroke="${INK}" stroke-width="${r1(max(1, 0.0045 * k))}"/>`;
        }
        blossoms += `<circle cx="${r1(bp[0])}" cy="${r1(bp[1])}" r="${r1(r * 0.38)}" fill="${E.gold}"/>`;
      }
    }
  }
  return {
    back: fill(vd, M.veil, 0.42) + clip(vd, folds) + line(vd, mix(M.veilS, INK, 0.35), max(1.3, 0.008 * k), 0.72),
    front: blossoms,
  };
}

// Standalone & integrated Nell Head renderer
export function nellHead(o0 = {}) {
  const ownGrain = !o0._sharedPaper;
  const defs = ownGrain ? paperDef((o0.k ?? 220) < 160) : "";
  const o = {
    x: 540, y: 760, k: 300, yaw: 0, pitch: 0, roll: 0,
    face: "tender", talk: 0, look: null,
    showCutUnder: false, wear: "house", roomTip: 0,
    hairOver: 0, t: 0, ...o0,
  };
  const { x, y, k } = o;
  const X = faceOf(o.face ?? o.expr);
  const talk = clamp(o.talk ?? 0);
  const openAmt = clamp(X.open + talk * 0.65);
  const V = headView({ x, y, k, yaw: o.yaw, pitch: o.pitch, roll: o.roll, open: openAmt });
  const lw = lwOf(k);

  const gAng = (o.roomTip ?? 0) * D;
  const gVec = [sin(gAng), cos(gAng)];

  const lFrom = o.light?.from ?? [x - 420, y + 620];
  const ldx = lFrom[0] - x, ldy = lFrom[1] - y;
  const rimCol = o.light?.col ?? moodRim();
  const rimA = o.light?.a ?? 0.9;
  const litRoomSide = sign(ldx * gVec[1] - ldy * gVec[0]) || -1;
  const lHeadX = ldx * V.cr + ldy * V.sr;
  const shSide = lHeadX >= 0 ? -1 : 1;
  const halfAmt = o.halfShadow ?? (GR.moodNow().a === "morning" ? 0.34 : GR.moodNow().a === "dinner" ? 0.52 : 0.78);

  const hair = buildHair(V, o, gVec, litRoomSide, rimCol);
  const veil = o.wear === "wedding" ? drawBridalVeil(V, gVec, k, o.t) : { back: "", front: "" };

  // Underside cut of detached head
  let underCut = "";
  if (o.showCutUnder && V.c > -0.8) {
    const jc = V.p([0, 0.485, -0.04]);
    const rx = 0.112 * k, ry = 0.044 * k;
    const elPts = Array.from({ length: 12 }, (_, i) => {
      const a = (i / 12) * TAU;
      return [jc[0] + (cos(a) * rx * V.cr - sin(a) * ry * V.sr), jc[1] + (cos(a) * rx * V.sr + sin(a) * ry * V.cr)];
    });
    underCut = blob(curve(elPts), M.cutSkin, lw * 0.75)
      + fill(curve(elPts.map((p) => l2(jc, p, 0.90))), M.cutEdge)
      + fill(curve(elPts.map((p) => l2(jc, p, 0.76))), M.cutVoid);
  }

  // Sculpted ears
  let ears = "";
  if (V.c > -0.55) {
    for (const sg of [-1, 1]) {
      const eVis = clamp(0.52 + sg * -V.s * 1.4);
      if (eVis < 0.12) continue;
      const e0 = V.p([sg * 0.350, 0.055, -0.03]);
      const ew = 0.052 * k * eVis, eh = 0.112 * k;
      const ep = (u, v) => [e0[0] + (sg * u * ew * V.cr - v * eh * V.sr), e0[1] + (sg * u * ew * V.sr + v * eh * V.cr)];
      const ed = curve([ep(-0.2, -0.55), ep(0.75, -0.62), ep(1.0, -0.15), ep(0.82, 0.42), ep(0.25, 0.62), ep(-0.25, 0.45)]);
      const eCol = sg === shSide ? mix(M.nellSkinS, M.nellHalf, halfAmt * 0.55) : M.nellSkin;
      ears += blob(ed, eCol, lw * 0.78) + swell([ep(0.45, -0.35), ep(0.55, 0.0), ep(0.32, 0.30)], 0.010 * k, M.nellSkinD, 0.75);
    }
  }

  const ol = V.outline(0);
  const faceD = curve(ol);
  const seeFace = V.c > -0.45;

  let inner = "";
  if (seeFace) {
    const F = V.f;
    const litS = -shSide;

    // 1. Painterly cut tone patches on bluish-white cold milk skin
    inner += fill(curve([
      [-0.36, -0.02], [-0.31, -0.18], [-0.23, -0.30], [-0.11, -0.38], [0.03, -0.38],
      [ 0.14, -0.37], [ 0.24, -0.29], [ 0.31, -0.17], [ 0.36, -0.02],
      [ 0.42, -0.28], [ 0.34, -0.52], [ 0.00, -0.56], [-0.34, -0.52], [-0.42, -0.28],
    ].map(([u, v]) => F(u, v))), M.nellSkinS, 0.62);

    // Cold porcelain highlight planes on lit cheekbone, forehead & chin
    inner += fill(curve([
      [0.07 * litS, 0.09], [0.16 * litS, 0.07], [0.27 * litS, 0.08],
      [0.29 * litS, 0.16], [0.20 * litS, 0.21], [0.10 * litS, 0.18],
    ].map(([u, v]) => F(u, v))), M.nellSkinL, 0.58);
    inner += fill(curve([
      [-0.03, -0.31], [0.15 * litS, -0.32], [0.21 * litS, -0.23], [0.06 * litS, -0.21], [-0.04, -0.23],
    ].map(([u, v]) => F(u, v))), M.nellSkinL, 0.42);
    inner += fill(curve([
      [-0.02, 0.43], [0.06 * litS, 0.42], [0.08 * litS, 0.475], [0.01 * litS, 0.495], [-0.03, 0.475],
    ].map(([u, v]) => F(u, v))), M.nellSkinL, 0.50);

    // Cheekbone hollow contour on both cheeks
    for (const g of [-1, 1]) {
      inner += fill(curve([
        [g * 0.27, 0.15], [g * 0.32, 0.22], [g * 0.25, 0.35],
        [g * 0.16, 0.44], [g * 0.15, 0.35], [g * 0.21, 0.23],
      ].map(([u, v]) => F(u, v))), M.nellSkinS, g === shSide ? 0.55 : 0.28);
    }

    // 2. Fine dark veins at temples and creeping up the jaw from the cut
    inner += drawFaceVeins(V, k);

    // 3. Violet hollows round the eyes + glabella fear/grief worry creases
    const eL = drawEye(V, -1, X, o);
    const eR = drawEye(V,  1, X, o);
    inner += eL.under + eR.under;
    if ((X.furrow ?? 0) > 0.05) {
      inner += swell([F(-0.028, -0.155), F(-0.022, -0.205), F(-0.015, -0.245)], 0.0065 * k, mix(M.hollowD, INK, 0.4), 0.72 * X.furrow);
      inner += swell([F( 0.028, -0.155), F( 0.022, -0.205), F( 0.015, -0.245)], 0.0065 * k, mix(M.hollowD, INK, 0.4), 0.72 * X.furrow);
    }

    // 4. Sculpted delicate nose (shadow on unlit flank + cast shadow under tip, NEVER a ruler stripe down the bridge!)
    if (V.c > -0.1) {
      const nz = (u, v, h) => V.p([u, v, 0.285 + h]);
      inner += fill(curve([
        nz(0.015 * shSide, -0.02, 0.02), nz(0.046 * shSide, 0.11, 0.025), nz(0.058 * shSide, 0.195, 0.02),
        nz(0.022 * shSide, 0.228, 0.04), nz(0.004 * shSide, 0.205, 0.092), nz(0.006 * shSide, 0.09, 0.068),
      ]), M.nellSkinS, 0.62);
      // Cast shadow under nose tip toward philtrum
      inner += fill(curve([
        nz(-0.028, 0.220, 0.04), nz(0, 0.214, 0.08), nz(0.032, 0.220, 0.04),
        F(0.024 * shSide, 0.258), F(-0.010 * litS, 0.248),
      ]), M.nellSkinS, 0.48);
      inner += fill(curve([
        nz(-0.006 * litS, 0.04, 0.045), nz(0.010 * litS, 0.13, 0.080),
        nz(0.006 * litS, 0.198, 0.098), nz(-0.006 * litS, 0.194, 0.092),
      ]), M.nellSkinL, 0.80);
      for (const g of [-1, 1]) {
        inner += fill(curve([nz(g * 0.026, 0.214, 0.044), nz(g * 0.012, 0.208, 0.054), nz(g * 0.009, 0.218, 0.052), nz(g * 0.020, 0.222, 0.044)]), mix(M.nellSkinD, INK, 0.68), 0.92);
      }
      inner += swell([nz(0.038 * shSide, 0.178, 0.035), nz(0.044 * shSide, 0.208, 0.038), nz(0.022 * shSide, 0.224, 0.045)], 0.0062 * k, mix(M.nellSkinD, INK, 0.48), 0.80);
    }

    // 5. Dry cracked dark lips
    inner += drawMouth(V, X, talk, k);

    // 6. Sculpted 3D crescent half-face shadow: wraps organically around far temple, under far cheekbone, around mouth corner & under chin!
    if (halfAmt > 0.04) {
      const stepPts = [
        [0.04 * shSide, -0.52], [0.10 * shSide, -0.30], [0.22 * shSide, -0.14],
        [0.24 * shSide,  0.04], [0.13 * shSide,  0.16], [0.09 * shSide,  0.28],
        [0.05 * shSide,  0.40], [-0.04 * shSide, 0.52], [0.54 * shSide,  0.54], [0.54 * shSide, -0.54],
      ].map(([u, v]) => F(u, v));
      const deepPts = [
        [0.14 * shSide, -0.52], [0.20 * shSide, -0.30], [0.29 * shSide, -0.13],
        [0.30 * shSide,  0.05], [0.21 * shSide,  0.19], [0.17 * shSide,  0.31],
        [0.11 * shSide,  0.43], [0.02 * shSide,  0.53], [0.54 * shSide,  0.54], [0.54 * shSide, -0.54],
      ].map(([u, v]) => F(u, v));
      inner += fill(curve(stepPts), M.nellSkinD, 0.56 * halfAmt);
      inner += fill(curve(deepPts), M.nellHalf, 0.78 * halfAmt);
    }

    // 7. Directional cold/mood rim crescent on the lamp-facing edge + paper grain
    const B = `M${r1(x - 3 * k)} ${r1(y - 3 * k)}h${r1(6 * k)}v${r1(6 * k)}h${r1(-6 * k)}z`;
    const rdx = -ldx / max(1, hypot(ldx, ldy)) * 0.015 * k;
    const rdy = -ldy / max(1, hypot(ldx, ldy)) * 0.015 * k;
    if (rimA > 0.04) {
      inner += `<path fill-rule="evenodd" d="${B}${curve(ol.map((p) => [p[0] - rdx, p[1] - rdy]))}" fill="${rimCol}" opacity="${r1(0.76 * rimA)}"/>`;
    }
    inner += grainFill(RECT, 0.80);

    // In true profile view (|yaw| > 56 deg), fill the back-of-cranium hemisphere (Z < -0.05, behind the ear) with copper hair
    if (abs(V.s) > 0.83) {
      const backSkull = [
        V.p([0, -0.54, -0.02]),
        V.p([0, -0.24, -0.04]),
        V.p([0,  0.05, -0.05]),
        V.p([0,  0.30, -0.10]),
        V.p([0,  0.32, -0.44]),
        V.p([0, -0.08, -0.50]),
        V.p([0, -0.46, -0.44]),
      ];
      inner += fill(curve(backSkull), M.copS, 0.98)
        + swell([V.p([0, -0.42, -0.16]), V.p([0, -0.10, -0.28]), V.p([0, 0.22, -0.26])], 0.036 * k, M.cop, 0.86);
    }

    const tearAmt = clamp(o.tear ?? X.tear ?? 0);
    const tears = tearAmt > 0.04 ? drawTear(V, -1, tearAmt, gVec, k, 1) + drawTear(V, 1, tearAmt * 0.85, gVec, k, 2) : "";

    const skullSvg = underCut + ears + fill(faceD, M.nellSkin) + clip(faceD, inner) + line(faceD, INK, lw)
      + eL.base + eL.top + eR.base + eR.top + tears;

    const at = {
      head: [x, y],
      crown: V.scr(0, -0.5),
      chin: V.scr(0, V.yj(0.502), 0.10),
      jawBase: V.p([0, 0.45, -0.04]),
      mouth: F(0, 0.322),
      eyeL: eR.center,
      eyeR: eL.center,
      eyes: [eR.center, eL.center],
      templeL: V.p([0.34, -0.06, 0.04]),
      templeR: V.p([-0.34, -0.06, 0.04]),
    };

    const back = defs + veil.back + hair.back;
    const front = hair.crown + skullSvg + hair.front + veil.front + hair.overFace;
    if (ownGrain) paperOff();
    return { back, front, svg: back + front, at, V };
  }

  const backHead = fill(faceD, M.copD) + line(faceD, mix(INK, M.copD, 0.2), lw);
  const at = {
    head: [x, y],
    crown: V.scr(0, -0.5),
    chin: V.scr(0, 0.502),
    jawBase: V.p([0, 0.45, -0.04]),
    mouth: V.p([0, 0.32, 0.26]),
    eyeL: V.p([0.18, 0.02, 0.28]),
    eyeR: V.p([-0.18, 0.02, 0.28]),
    eyes: [V.p([0.18, 0.02, 0.28]), V.p([-0.18, 0.02, 0.28])],
    templeL: V.p([0.34, -0.06, 0.0]),
    templeR: V.p([-0.34, -0.06, 0.0]),
  };
  const back = defs + backHead + hair.back + hair.front + veil.back;
  const front = veil.front;
  if (ownGrain) paperOff();
  return { back, front, svg: back + front, at, V };
}

// ===================================================================
// 3. EMERALD SILK RIBBON: light & dark sides, turn fold, bow, frayed threads
// ===================================================================
function drawSilkBow({ x, y, w, rot = 0, fray = 0.15, t = 0, gVec = [0, 1] }) {
  const u = w / 100, c = cos(rot * D), s = sin(rot * D);
  const R = ([px, py]) => [x + u * (px * c - py * s), y + u * (px * s + py * c)];
  const lw = max(1.4, 3.8 * u);
  const sw = sin(t * 1.6 + x * 0.01) * 2.2;
  let out = "";

  for (const g of [-1, 1]) {
    const tailPts = [
      R([3 * g, 5]),
      [R([13 * g, 30])[0] + gVec[0] * 14 * u + sw * u, R([13 * g, 30])[1] + gVec[1] * 14 * u],
      [R([18 * g, 60])[0] + gVec[0] * 26 * u + sw * 1.4 * u, R([18 * g, 60])[1] + gVec[1] * 26 * u],
      [R([28 * g, 50])[0] + gVec[0] * 22 * u + sw * 1.4 * u, R([28 * g, 50])[1] + gVec[1] * 22 * u],
      [R([37 * g, 57])[0] + gVec[0] * 25 * u + sw * 1.4 * u, R([37 * g, 57])[1] + gVec[1] * 25 * u],
      [R([26 * g, 26])[0] + gVec[0] * 12 * u + sw * u, R([26 * g, 26])[1] + gVec[1] * 12 * u],
      R([9 * g, 3]),
    ];
    out += blob(poly(tailPts), g < 0 ? M.greenS : M.green, lw);
    out += swell([tailPts[0], l2(tailPts[1], tailPts[5], 0.4), tailPts[3]], 4.0 * u, g < 0 ? M.green : M.greenL, 0.75);
  }

  for (const g of [-1, 1]) {
    const lp = curve([[4 * g, -2], [21 * g, -19], [44 * g, -20], [49 * g, -3], [43 * g, 14], [21 * g, 11], [5 * g, 4]].map(R));
    const hollow = curve([[12 * g, -4], [28 * g, -9], [42 * g, -6], [41 * g, 6], [25 * g, 4]].map(R));
    out += blob(lp, M.green, lw);
    out += clip(lp,
      fill(hollow, M.greenD, 0.78)
      + swell([[12 * g, -10], [27 * g, -16], [41 * g, -15]].map(R), 4.6 * u, M.greenL, 0.86)
      + line(curve([[14 * g, -12], [29 * g, -18], [42 * g, -16]].map(R), false), M.greenEdge, max(0.8, 1.6 * u), 0.72)
    );
  }

  const kd = curve([[-9, -8], [0, -10], [9, -8], [10, 6], [0, 9], [-10, 6]].map(R));
  out += blob(kd, M.green, lw)
    + clip(kd,
      fill(curve([[-9, 1], [0, 3], [9, 1], [10, 9], [-10, 9]].map(R)), M.greenS, 0.75)
      + swell([[-5, -5], [0, -7], [5, -5]].map(R), 3.6 * u, M.greenL, 0.85)
    );

  if (fray > 0.02) {
    const nf = Math.round(4 + 16 * fray);
    let fd = "", fl = "";
    for (let i = 0; i < nf; i++) {
      const side = i % 2 ? 1 : -1;
      const base = R([side * (15 + 28 * hash(i * 3)), -12 + 46 * hash(i * 5 + 1)]);
      const len = (6 + 17 * fray * (0.4 + 0.8 * hash(i * 7))) * u;
      const an = (hash(i * 11) - 0.5) * 2.2 + (side > 0 ? 0.3 : 2.8);
      const seg = `M${r1(base[0])} ${r1(base[1])}q${r1(cos(an) * len * 0.6)} ${r1(sin(an) * len * 0.6)} ${r1(cos(an + 0.35) * len)} ${r1(sin(an + 0.35) * len + 4 * u)}`;
      if (i % 3 === 0) fl += seg; else fd += seg;
    }
    out += line(fd, M.greenS, max(0.7, 1.3 * u), 0.85) + line(fl, M.greenEdge, max(0.7, 1.1 * u), 0.85);
  }
  return out;
}

function drawSilkStrip(A, B, k, o = {}) {
  const fray = clamp(o.fray ?? 0.15);
  const slack = o.slack ?? 0;
  const gVec = o.gVec ?? [0, 1];
  const w = (o.width ?? 0.078) * k;
  const lw = clamp(0.011 * k, 1.5, 6);

  const dx = B[0] - A[0], dy = B[1] - A[1], dist = hypot(dx, dy) || 1;
  const nx = -dy / dist, ny = dx / dist;

  const turnPt = [A[0] + (dx / dist) * min(dist * 0.16, 0.14 * k) + nx * (o.turnSide ?? 1) * 0.032 * k, A[1] + (dy / dist) * min(dist * 0.16, 0.14 * k) + ny * (o.turnSide ?? 1) * 0.032 * k];
  const midPt = slack > 0.01
    ? [lerp(turnPt[0], B[0], 0.5) + gVec[0] * slack * 0.28 * k, lerp(turnPt[1], B[1], 0.5) + gVec[1] * slack * 0.28 * k]
    : l2(turnPt, B, 0.52);

  const spine = [A, turnPt, midPt, B];
  const halfW = [w * 0.55, w * 0.44, w * 0.50, w * 0.54];
  const stripD = curve(tube(spine, halfW, 0.2, 0.2));

  const foldFacet = curve(tube([A, turnPt], [w * 0.55, w * 0.44], 0.2, 0.1));
  const sheenLine = [turnPt, midPt, B].map((p, i) => [p[0] + nx * w * 0.16 * (i === 0 ? 0.5 : 1), p[1] + ny * w * 0.16 * (i === 0 ? 0.5 : 1)]);
  const darkEdge = [turnPt, midPt, B].map((p) => [p[0] - nx * w * 0.28, p[1] - ny * w * 0.28]);

  let s = blob(stripD, M.green, lw);
  s += clip(stripD,
    fill(foldFacet, M.greenD, 0.74)
    + swell(darkEdge, w * 0.36, M.greenS, 0.78, 0.2, 0.2)
    + swell(sheenLine, w * 0.28, M.greenL, 0.88, 0.15, 0.15)
    + line(curve(sheenLine, false), M.greenEdge, max(0.8, 0.0045 * k), 0.75)
    + line(poly([[turnPt[0] - nx * w * 0.55, turnPt[1] - ny * w * 0.55], [turnPt[0] + nx * w * 0.55, turnPt[1] + ny * w * 0.55]], false), M.greenD, max(1.1, 0.0065 * k), 0.85)
  );

  if (fray > 0.01 && dist > 0.12 * k) {
    const nf = Math.round(3 + 22 * fray);
    let fd = "", fl = "";
    for (let i = 0; i < nf; i++) {
      const u = 0.08 + 0.84 * ((i + 0.6 * hash(i * 3)) / nf);
      const p = u < 0.5 ? l2(turnPt, midPt, u * 2) : l2(midPt, B, (u - 0.5) * 2);
      const side = i % 2 ? 1 : -1;
      const ex = p[0] + nx * side * w * 0.48, ey = p[1] + ny * side * w * 0.48;
      const flen = (0.025 + 0.075 * fray * (0.4 + 0.8 * hash(i * 7 + 2))) * k;
      const outX = nx * side * flen * (0.5 + 0.5 * hash(i)) + gVec[0] * flen * 0.55;
      const outY = ny * side * flen * (0.5 + 0.5 * hash(i)) + gVec[1] * flen * 0.55;
      const seg = `M${r1(ex)} ${r1(ey)}q${r1(outX * 0.55)} ${r1(outY * 0.35)} ${r1(outX)} ${r1(outY)}`;
      if (i % 3 === 0) fl += seg; else fd += seg;
    }
    s += line(fd, M.greenS, max(0.7, 0.0038 * k), 0.85) + line(fl, M.greenEdge, max(0.7, 0.0034 * k), 0.88);
  }
  return s;
}

function drawFloorRibbon(x, y, k, fray = 0.25, side = 1) {
  const lw = clamp(0.012 * k, 1.8, 6.5);
  const P = (a, b) => [x + side * a * k, y + b * k];
  const w = 0.076 * k;

  const seg1 = [P(0.32, 0.06), P(0.62, -0.14), P(0.92, -0.16), P(1.04, -0.02), P(0.82, 0.12)];
  const seg2 = [P(0.82, 0.12), P(0.58, 0.22), P(0.68, 0.33), P(1.02, 0.29), P(1.26, 0.33)];

  const d1 = curve(tube(seg1, [w * 0.45, w * 0.52, w * 0.52, w * 0.46, w * 0.44], 0.2, 0.2));
  const d2 = curve(tube(seg2, [w * 0.44, w * 0.52, w * 0.55, w * 0.52, w * 0.50], 0.1, 0));

  const e0 = P(1.26, 0.33);
  const notch = poly([
    [e0[0] - side * 0.02 * k, e0[1] - w * 0.5],
    [e0[0] + side * 0.11 * k, e0[1] - w * 0.45],
    [e0[0] + side * 0.06 * k, e0[1] + 0.005 * k],
    [e0[0] + side * 0.12 * k, e0[1] + w * 0.52],
    [e0[0] - side * 0.02 * k, e0[1] + w * 0.5],
  ]);

  let s = fill(curve(tube(seg2.map(([a, b]) => [a, b + 0.022 * k]), w * 0.54, 0.2, 0.2)), E.black, 0.45);
  s += blob(d1, M.greenS, lw) + clip(d1, swell(seg1.slice(1, 4), w * 0.3, M.green, 0.65));
  s += blob(notch, M.green, lw);
  s += blob(d2, M.green, lw) + clip(d2,
    swell(seg2.map(([a, b]) => [a, b - 0.014 * k]), w * 0.32, M.greenL, 0.88)
    + line(curve(seg2.slice(1), false), M.greenEdge, max(0.9, 0.0045 * k), 0.78)
    + fill(curve(tube(seg2.slice(0, 2), w * 0.48, 0.1, 0.1)), M.greenD, 0.55)
  );

  if (fray > 0.02) {
    let fl = "";
    const nf = Math.round(5 + 14 * fray);
    for (let i = 0; i < nf; i++) {
      const p = seg2[i % seg2.length];
      fl += `M${r1(p[0])} ${r1(p[1] + (i % 2 ? 1 : -1) * w * 0.46)}l${r1(side * (0.03 + 0.05 * hash(i)) * k)} ${r1((hash(i + 4) - 0.4) * 0.04 * k)}`;
    }
    s += line(fl, M.greenEdge, max(0.7, 0.0035 * k), 0.82);
  }
  return s;
}

// ===================================================================
// 4. BODY, DRESSES (HOUSE & WEDDING), BARE FEET, ARMS & SIMPLE HANDS
// ===================================================================
const HOUSE_BODY = [
  [0.00, 0.115, 0.105],
  [0.14, 0.175, 0.138],
  [0.28, 0.415, 0.215],
  [0.56, 0.405, 0.245],
  [0.95, 0.355, 0.225],
  [1.36, 0.308, 0.205],
  [1.52, 0.345, 0.235],
  [2.05, 0.520, 0.368],
  [2.85, 0.665, 0.470],
  [3.72, 0.795, 0.560],
];

const WEDDING_BODY = [
  [0.00, 0.115, 0.105],
  [0.14, 0.175, 0.138],
  [0.28, 0.410, 0.215],
  [0.58, 0.400, 0.245],
  [0.96, 0.350, 0.220],
  [1.38, 0.312, 0.205],
  [1.65, 0.415, 0.285],
  [2.35, 0.630, 0.440],
  [3.40, 0.855, 0.595],
  [4.88, 1.130, 0.770],
];

function makeBodyFrame({ collarX, collarY, k, yaw = 0, bend = 0, lean = 0, sway = 0, wear = "house" }) {
  const c = cos(yaw * D), s = sin(yaw * D);
  const bRad = bend * D, lRad = lean * D;
  const R = wear === "wedding" ? WEDDING_BODY : HOUSE_BODY;
  const WAIST_Y = 1.38;

  const spineAt = (Y) => {
    const uUp = min(Y, WAIST_Y), uLo = max(0, Y - WAIST_Y);
    const dxUp = -s * sin(bRad) * uUp + sin(lRad) * uUp;
    const dyUp = cos(bRad) * cos(lRad) * uUp;
    const dxLo = dxUp + sin(lRad * 0.35) * uLo + sway * sm(0, 2.4, uLo) * 0.14;
    const dyLo = dyUp + uLo;
    return [collarX + dxLo * k, collarY + dyLo * k];
  };

  const B = { collarX, collarY, k, c, s, yaw, bend, lean, sway, R, spineAt };
  B.p = ([X, Y, Z]) => {
    const sp = spineAt(Y);
    const xRot = X * c + Z * s;
    const zRot = -X * s + Z * c;
    return [sp[0] + xRot * k, sp[1] + zRot * 0.11 * k * sm(0.1, 3.5, Y), zRot];
  };
  B.t = (th, Y, tbl = R) => {
    const r = rowAt(tbl, Y), d = atan2(r[2] * s, r[1] * c) / D;
    let t = ((th + d + 180) % 360 + 360) % 360 - 180;
    return { t, W: sqrt((r[1] * c) ** 2 + (r[2] * s) ** 2), Z: r[2] };
  };
  B.seen = (tAng, Y, grow = 0, tbl = R) => {
    const sp = spineAt(Y), q = B.t(0, Y, tbl), W = q.W + grow;
    return [sp[0] + W * sin(tAng * D) * k, sp[1] + 0.12 * W * cos(tAng * D) * k, W * cos(tAng * D)];
  };
  B.on = (th, Y, grow = 0, tbl = R) => {
    const q = B.t(th, Y, tbl), tc = clamp(q.t, -90, 90);
    const pt = B.seen(tc, Y, grow, tbl);
    return [pt[0], pt[1], 90 - abs(q.t)];
  };
  return B;
}

// ONE unified neck + collarbone chest silhouette (zero bib seam, continuous shading & flaring trapezius lines disappearing under collar!)
function drawNeckStump(B, headOn, ribbon, litSide, rimCol) {
  const { k, collarX, collarY } = B;
  const lw = lwOf(k);
  const wBot = 0.132 * k, wTop = 0.110 * k;
  const topY = headOn ? (collarY - 0.38 * k) : (collarY - 0.05 * k);
  const topC = [collarX - B.s * sin(B.bend * D) * -0.02 * k, topY];
  const cutRef = [collarX, collarY - 0.05 * k];
  const midY = lerp(topC[1], collarY + 0.12 * k, 0.56);
  const wMid = 0.112 * k;

  // Single merged silhouette from upper neck flaring smoothly into wide boat-neckline chest
  const pL = B.seen(-64, 0.23), pLM = B.seen(-34, 0.19);
  const pRM = B.seen(34, 0.19), pR = B.seen(64, 0.23);
  const unifiedPts = [
    pL,
    [lerp(pLM[0], collarX - wBot, 0.65), collarY + 0.16 * k],
    [collarX - wMid, midY],
    [topC[0] - wTop, topC[1]],
    [topC[0] + wTop, topC[1]],
    [collarX + wMid, midY],
    [lerp(pRM[0], collarX + wBot, 0.65), collarY + 0.16 * k],
    pR,
    B.seen(42, 0.37),
    B.seen(0, 0.41),
    B.seen(-42, 0.37),
  ];
  const uniD = curve(unifiedPts);
  const shX = litSide > 0 ? -1 : 1;

  let uniIn = fill(poly([
    [collarX + shX * 0.005 * k, topC[1] - 0.1 * k],
    [collarX + shX * 0.9 * k, topC[1] - 0.1 * k],
    [collarX + shX * 0.9 * k, collarY + 0.6 * k],
    [collarX + shX * 0.005 * k, collarY + 0.6 * k],
  ]), M.nellSkinS, 0.58);

  if (headOn) {
    uniIn += fill(curve([
      [topC[0] - wTop * 1.35, topC[1]],
      [topC[0] + wTop * 1.35, topC[1]],
      [collarX + wMid * 1.25, cutRef[1] - 0.02 * k],
      [collarX, cutRef[1] + 0.02 * k],
      [collarX - wMid * 1.25, cutRef[1] - 0.02 * k],
    ]), M.nellSkinD, 0.62);
  } else {
    uniIn += fill(poly([
      [cutRef[0] - wTop * 1.25, cutRef[1] - 0.02 * k],
      [cutRef[0] + wTop * 1.25, cutRef[1] - 0.02 * k],
      [cutRef[0] + wTop * 1.25, cutRef[1] + 0.055 * k],
      [cutRef[0] - wTop * 1.25, cutRef[1] + 0.055 * k],
    ]), M.cutSkin, 0.72);
  }

  if (B.c > 0) {
    uniIn += swell([B.on(-38, 0.23), B.on(-16, 0.27), B.on(-4, 0.30)], 0.011 * k, M.nellSkinD, 0.72);
    uniIn += swell([B.on( 38, 0.23), B.on( 16, 0.27), B.on( 4, 0.30)], 0.011 * k, M.nellSkinD, 0.72);
  }
  uniIn += swell([[cutRef[0] - 0.04 * k, cutRef[1] + 0.02 * k], [collarX - 0.055 * k, collarY + 0.15 * k]], 0.005 * k, M.veinR, 0.45);
  uniIn += swell([[cutRef[0] + 0.045 * k, cutRef[1] + 0.02 * k], [collarX + 0.06 * k, collarY + 0.15 * k]], 0.005 * k, M.vein, 0.40);
  uniIn += grainFill(RECT, 0.76);

  // Smooth concave neck-to-shoulder outline strokes ending neatly at the collar line
  const leftSideLine = [[pL[0], pL[1] - 0.01 * k], [lerp(pLM[0], collarX - wBot, 0.65), collarY + 0.15 * k], [collarX - wMid, midY], [topC[0] - wTop, topC[1]]];
  const rightSideLine = [[pR[0], pR[1] - 0.01 * k], [lerp(pRM[0], collarX + wBot, 0.65), collarY + 0.15 * k], [collarX + wMid, midY], [topC[0] + wTop, topC[1]]];

  let s = fill(uniD, M.nellSkin) + clip(uniD, uniIn)
    + line(curve(leftSideLine, false), INK, lw * 0.88)
    + line(curve(rightSideLine, false), INK, lw * 0.88);

  if ((ribbon?.drop ?? 0) > 0.02 && B.c > 0) {
    const u = clamp(ribbon.drop), dy = lerp(0.03, 0.24, u) * k, dx = 0.025 * k, r = max(1.6, 0.016 * k);
    s += swell([[cutRef[0] + dx, cutRef[1] + 0.02 * k], [cutRef[0] + dx, cutRef[1] + dy]], 0.007 * k, E.dropRed, 0.75)
      + `<circle cx="${r1(cutRef[0] + dx)}" cy="${r1(cutRef[1] + dy)}" r="${r1(r)}" fill="${E.dropRed}" stroke="${INK}" stroke-width="${r1(max(0.8, 0.004 * k))}"/>`;
  }

  if (!headOn) {
    const tiltAspect = clamp(0.36 + 0.28 * sin(max(0, B.bend) * D), 0.28, 0.72);
    const rx = wTop * 1.04, ry = wTop * tiltAspect;
    const ringPts = (sc) => curve(Array.from({ length: 14 }, (_, i) => {
      const a = (i / 14) * TAU;
      return [cutRef[0] + cos(a) * rx * sc, cutRef[1] + sin(a) * ry * sc];
    }));
    s += blob(ringPts(1.04), M.cutSkin, lw * 0.82)
      + fill(ringPts(0.93), M.cutEdge)
      + fill(ringPts(0.77), M.cutVoid)
      + line(curve([[-0.85, 0.18], [-0.35, 0.44], [0.35, 0.44], [0.85, 0.18]].map(([a, b]) => [cutRef[0] + a * rx, cutRef[1] + b * ry]), false), rimCol, max(0.9, 0.005 * k), 0.45);
  }

  return { svg: s, cutAt: cutRef, baseAt: [collarX, collarY + 0.12 * k] };
}

function drawStandingLegs(B, o, litSide, rimCol, owner) {
  const { k, s: sinY, c: cosY } = B;
  const lw = lwOf(k);
  const step = o.step ?? null;

  const items = [{ side: "L", X: 0.145 }, { side: "R", X: -0.145 }].map((lg) => {
    let strideZ = 0, lift = 0;
    if (step != null) {
      const ph = ((step + (lg.side === "L" ? 0 : 0.5)) % 1 + 1) % 1;
      strideZ = cos(ph * TAU) * 0.24;
      lift = ph > 0.5 ? sin((ph - 0.5) * 2 * PI) * 0.16 : 0;
    }
    const hip = B.p([lg.X * 0.95, 2.05, 0]);
    const knee = B.p([lg.X * 0.90, 3.38 - lift * 0.55, strideZ * 0.55]);
    const ank = B.p([lg.X * 0.86, 4.74 - lift, strideZ]);
    return { ...lg, hip, knee, ank, lift, depth: ank[2] };
  }).sort((a, b) => a.depth - b.depth);

  let out = "";
  for (const lg of items) {
    const { side, hip, knee, ank, lift } = lg;
    const calfPts = tube([
      l2(hip, knee, 0.72),
      [knee[0] + sinY * 0.02 * k, knee[1] + 0.18 * k],
      [lerp(knee[0], ank[0], 0.58) - sinY * 0.025 * k, lerp(knee[1], ank[1], 0.58)],
      ank,
    ], [0.115 * k, 0.112 * k, 0.088 * k, 0.062 * k], 0.1, 0.2);

    const sideAmt = min(1, abs(sinY) * 1.18);
    const dir = sinY >= 0 ? 1 : -1;
    const frontFoot = [[-0.060, 0], [-0.088, 0.13], [-0.092, 0.22], [-0.048, 0.255], [0.048, 0.255], [0.092, 0.22], [0.088, 0.13], [0.060, 0]];
    const sideFoot = [[-0.065, 0], [-0.115, 0.14], [-0.095, 0.235], [0.06, 0.24], [0.275, 0.242], [0.285, 0.185], [0.155, 0.105], [0.062, 0]];
    const prof = dir > 0 ? sideFoot : [...sideFoot].reverse().map(([a, b]) => [-a, b]);
    const cz = cosY < 0 ? 0.82 : 1;
    const footPts = frontFoot.map((f, i) => [
      ank[0] + lerp(f[0] * (side === "L" ? 1 : -1) * 0.15 + f[0], prof[i][0], sideAmt) * k,
      ank[1] + lerp(f[1] * cz, prof[i][1], sideAmt) * k,
    ]);

    const legD = curve(orient(calfPts)) + curve(orient(footPts));
    const shDir = litSide > 0 ? -1 : 1;
    let inn = fill(poly([
      [ank[0] + shDir * 0.01 * k, knee[1] - 0.2 * k],
      [ank[0] + shDir * 0.35 * k, knee[1] - 0.2 * k],
      [ank[0] + shDir * 0.35 * k, ank[1] + 0.35 * k],
      [ank[0] + shDir * 0.015 * k, ank[1] + 0.35 * k],
    ]), M.nellSkinS, 0.58);
    inn += fill(poly([
      [ank[0] - 0.35 * k, ank[1] + 0.21 * k],
      [ank[0] + 0.35 * k, ank[1] + 0.21 * k],
      [ank[0] + 0.35 * k, ank[1] + 0.32 * k],
      [ank[0] - 0.35 * k, ank[1] + 0.32 * k],
    ]), M.nellSkinD, 0.45) + grainFill(RECT, 0.7);

    let toes = "";
    if (cosY > -0.2 && sideAmt < 0.78 && k > 130) {
      for (const f of [-0.044, -0.014, 0.016, 0.044]) {
        const tx = ank[0] + f * k * (1 - sideAmt * 0.6), ty = ank[1] + 0.245 * k;
        toes += line(poly([[tx, ty], [tx, ty - 0.045 * k]], false), mix(M.nellSkinD, INK, 0.4), max(0.9, 0.005 * k), 0.75);
      }
    }

    const Bbox = `M${r1(ank[0] - k)} ${r1(knee[1] - 0.3 * k)}h${r1(2 * k)}v${r1(2.2 * k)}h${r1(-2 * k)}z`;
    const shiftLeg = curve(orient(calfPts.map((p) => [p[0] - litSide * 0.014 * k, p[1]])));
    const rimCrescent = clip(legD, `<path fill-rule="evenodd" d="${Bbox}${shiftLeg}" fill="${rimCol}" opacity=".65"/>`);

    out += `<path d="${legD}" fill="${M.nellSkin}" stroke="${INK}" stroke-width="${r1(lw * 1.85)}" stroke-linejoin="round" paint-order="stroke"/>`
      + clip(legD, inn) + rimCrescent + toes;

    const heel = sideAmt > 0.5 ? [ank[0] - dir * 0.08 * k, ank[1] + 0.23 * k] : [ank[0], ank[1] + 0.21 * k];
    const toe = sideAmt > 0.5 ? [ank[0] + dir * 0.26 * k, ank[1] + 0.235 * k] : [ank[0], ank[1] + 0.25 * k];
    logLeg({
      owner: `${owner}.${side}`, fig: owner,
      hip: [hip[0], hip[1]], knee: [knee[0], knee[1]], ankle: [ank[0], ank[1]],
      heel, toe, headH: k, fwd: [sinY, 0], planted: lift < 0.02, creature: true,
    });
  }
  return out;
}

function drawKneelingLegs(B, floorY, litSide, rimCol, owner) {
  const { k, s: sinY } = B;
  const lw = lwOf(k);
  const dir = sinY >= 0 ? 1 : -1;
  const backDir = abs(sinY) < 0.22 ? 0.35 : -dir;
  let out = "";

  for (const [idx, side, offX, offY] of [[0, "R", -0.08, -0.04], [1, "L", 0.06, 0.0]]) {
    const kn = [B.collarX + (offX + dir * 0.14 * abs(sinY)) * k, floorY + offY * k - 0.13 * k];
    const ank = [kn[0] + backDir * 0.88 * k, floorY + offY * k - 0.11 * k];
    const toe = [ank[0] + backDir * 0.32 * k, floorY + offY * k - 0.02 * k];
    const shinD = curve(orient(tube([kn, l2(kn, ank, 0.52), ank], [0.155 * k, 0.125 * k, 0.072 * k], 0.4, 0.2)));
    const footD = curve(orient([
      [ank[0] - backDir * 0.05 * k, ank[1] - 0.05 * k],
      [ank[0] + backDir * 0.14 * k, ank[1] - 0.07 * k],
      [toe[0] + backDir * 0.04 * k, toe[1] - 0.03 * k],
      [toe[0], toe[1] + 0.03 * k],
      [ank[0] + backDir * 0.10 * k, ank[1] + 0.08 * k],
      [ank[0] - backDir * 0.06 * k, ank[1] + 0.06 * k],
    ]));
    const fullD = shinD + footD;
    const baseCol = idx === 0 ? mix(M.nellSkin, M.nellSkinS, 0.32) : M.nellSkin;
    out += `<path d="${fullD}" fill="${baseCol}" stroke="${INK}" stroke-width="${r1(lw * 1.85)}" stroke-linejoin="round" paint-order="stroke"/>`
      + clip(fullD,
        fill(poly([[kn[0] - k, floorY - 0.09 * k], [kn[0] + k, floorY - 0.09 * k], [kn[0] + k, floorY + 0.2 * k], [kn[0] - k, floorY + 0.2 * k]]), M.nellSkinS, 0.55)
        + grainFill(RECT, 0.7)
      )
      + line(curve([kn, l2(kn, ank, 0.5), ank].map(([a, b]) => [a, b - 0.08 * k]), false), rimCol, max(1.0, 0.0065 * k), idx === 1 ? 0.65 : 0.3);

    logLeg({
      owner: `${owner}.${side}`, fig: owner,
      hip: B.spineAt(1.85), knee: kn, ankle: ank, heel: ank, toe,
      headH: k, fwd: [sinY, 0], planted: true, creature: true, drawnFold: true,
    });
  }
  return out;
}

function drawLungeFeet(B) {
  const { k, collarX, collarY } = B;
  const lw = lwOf(k);
  let out = "";
  for (const [i, dx, dy, rot] of [[0, 0.52, -1.08, 16], [1, 0.78, -0.96, 28]]) {
    const ax = collarX + dx * k, ay = collarY + dy * k;
    const c = cos(rot * D), s = sin(rot * D);
    const P = (u, v) => [ax + (u * c - v * s) * k, ay + (u * s + v * c) * k];
    const d = curve([P(-0.08, 0.35), P(-0.07, 0.05), P(-0.10, -0.18), P(-0.04, -0.32), P(0.06, -0.31), P(0.10, -0.16), P(0.07, 0.06), P(0.08, 0.35)]);
    out += blob(d, i === 0 ? mix(M.nellSkin, M.nellSkinS, 0.25) : M.nellSkin, lw * 0.9)
      + clip(d, fill(poly([P(0, -0.4), P(0.2, -0.4), P(0.2, 0.4), P(0, 0.4)]), M.nellSkinS, 0.5));
  }
  return out;
}

// Wide folded 1960 Peter-Pan / boat collar drawn as its own piece so it overlaps shoulder roots seamlessly!
function drawCollar(B, wear, litSide) {
  const { k } = B;
  const lw = lwOf(k);
  const shSide = litSide > 0 ? -1 : 1;
  if (wear === "wedding") {
    const scPts = [-76, -38, 0, 38, 76].map((tAng) => B.seen(tAng, lerp(0.18, B.c > 0 ? 0.36 : 0.22, cos(tAng * D))));
    return swell(scPts, 0.022 * k, M.satinL, 0.85) + line(curve(scPts, false), INK, lw * 0.85);
  }
  const C = { b: M.pink, l: M.pinkL, s: M.pinkS, d: M.pinkD, st: M.stitch };
  const colTop = [], colBot = [];
  for (let i = 0; i <= 16; i++) {
    const tAng = -88 + (i * 176) / 16;
    const q0 = B.t(0, 0.28);
    const th = ((tAng - q0.t + 540) % 360) - 180;
    const notch = exp(-(((th / 14) ** 2))); // front collar notch ONLY at th ~ 0, never on back!
    const yInner = lerp(0.17, 0.33, cos(th * D) * 0.5 + 0.5);
    const yOuter = yInner + lerp(0.155, 0.038, notch);
    colTop.push(B.seen(tAng, yInner, 0.015));
    colBot.push(B.seen(tAng, yOuter, 0.038));
  }
  const colD = curve([...colTop, ...colBot.reverse()]);
  const stPts = colBot.slice().reverse().map((p, i) => l2(p, colTop[i], 0.24));
  return fill(curve(colBot.map((p) => [p[0], p[1] + 0.022 * k]).concat(colTop)), C.d, 0.55)
    + blob(colD, mix(C.b, C.l, 0.22), lw * 0.86)
    + clip(colD,
      fill(poly([[B.collarX + shSide * 0.02 * k, B.collarY - 0.5 * k], [B.collarX + shSide * k, B.collarY - 0.5 * k], [B.collarX + shSide * k, B.collarY + k], [B.collarX + shSide * 0.02 * k, B.collarY + k]]), C.s, 0.45)
      + `<path d="${curve(stPts, false)}" fill="none" stroke="${C.st}" stroke-width="${r1(max(0.9, 0.005 * k))}" stroke-dasharray="${r1(0.026 * k)} ${r1(0.020 * k)}" stroke-linecap="round" opacity=".82"/>`
      + clothFill(RECT)
    );
}

function drawDress(B, o, litSide, rimCol) {
  const { k } = B;
  const lw = lwOf(k);
  const wedding = o.wear === "wedding";
  const pose = o.pose ?? "stand";
  const C = wedding
    ? { b: M.satin, l: M.satinL, s: M.satinS, d: M.satinD, st: M.satinS }
    : { b: M.pink, l: M.pinkL, s: M.pinkS, d: M.pinkD, st: M.stitch };

  const WAIST = 1.38;
  const hemY = pose === "kneelPull" || pose === "kneelLean"
    ? (wedding ? 3.55 : 3.22)
    : pose === "lunge" ? 1.85 : (wedding ? 4.82 : 3.72);

  if (pose === "lunge") {
    const cx = B.collarX, cy = B.collarY;
    const skPts = [
      [cx - 0.36 * k, cy - 0.22 * k], [cx - 0.12 * k, cy - 0.58 * k],
      [cx + 0.38 * k, cy - 0.82 * k], [cx + 0.96 * k, cy - 0.78 * k],
      [cx + 1.38 * k, cy - 0.42 * k], [cx + 1.26 * k, cy + 0.08 * k],
      [cx + 0.72 * k, cy + 0.22 * k], [cx + 0.18 * k, cy + 0.14 * k],
    ];
    const skD = curve(skPts);
    let skIn = "";
    for (let i = 0; i < 6; i++) {
      const u = (i + 0.5) / 6;
      const p0 = [cx + lerp(-0.1, 0.25, u) * k, cy + lerp(-0.08, 0.05, u) * k];
      const p1 = l2(skPts[2], skPts[5], u);
      skIn += swell([p0, l2(p0, p1, 0.55), p1], 0.026 * k, C.d, 0.72, 0.15, 0.85)
        + line(poly([p0, [p1[0] - 0.03 * k, p1[1] - 0.02 * k]], false), C.l, max(1.1, 0.011 * k), 0.65);
    }
    skIn += (wedding ? satinFill(RECT) : clothFill(RECT));
    const feet = wedding ? "" : drawLungeFeet(B);

    const bodPts = [
      [cx - 0.46 * k, cy - 0.08 * k], [cx - 0.26 * k, cy - 0.26 * k],
      [cx + 0.26 * k, cy - 0.26 * k], [cx + 0.46 * k, cy - 0.08 * k],
      [cx + 0.36 * k, cy + 0.44 * k], [cx, cy + 0.54 * k], [cx - 0.36 * k, cy + 0.44 * k],
    ];
    const bodD = curve(bodPts);
    let bodIn = fill(poly([[cx, cy - 0.4 * k], [cx + 0.6 * k, cy - 0.4 * k], [cx + 0.6 * k, cy + 0.7 * k], [cx, cy + 0.7 * k]]), C.s, 0.48)
      + (wedding ? satinFill(RECT) : clothFill(RECT));
    if (!wedding) {
      for (const [, by] of [[0, 0.22], [1, 0.34], [2, 0.46]]) {
        bodIn += `<circle cx="${r1(cx)}" cy="${r1(cy + by * k)}" r="${r1(0.026 * k)}" fill="${M.btn}" stroke="${M.btnL}" stroke-width="${r1(max(0.8, 0.004 * k))}"/>`;
      }
    }
    const colD = wedding ? "" : blob(curve([
      [cx - 0.32 * k, cy - 0.06 * k], [cx - 0.16 * k, cy + 0.16 * k], [cx - 0.02 * k, cy + 0.13 * k],
      [cx, cy + 0.08 * k], [cx + 0.02 * k, cy + 0.13 * k], [cx + 0.16 * k, cy + 0.16 * k], [cx + 0.32 * k, cy - 0.06 * k],
      [cx + 0.18 * k, cy - 0.14 * k], [cx - 0.18 * k, cy - 0.14 * k],
    ]), C.l, lw * 0.82);

    return feet + blob(skD, C.b, lw) + clip(skD, skIn) + blob(bodD, C.b, lw) + clip(bodD, bodIn) + colD;
  }

  // ---- SKIRT
  const ys = [WAIST + 0.08, lerp(WAIST, hemY, 0.28), lerp(WAIST, hemY, 0.58), lerp(WAIST, hemY, 0.84), hemY];
  const kneebendX = (pose === "kneelPull" || pose === "kneelLean") ? B.s * 0.26 : 0;
  const skirtPt = (tAng, Y) => {
    const u = clamp((Y - WAIST) / max(0.2, hemY - WAIST));
    const p = B.seen(tAng, Y);
    const flare = wedding && (pose === "kneelPull" || pose === "kneelLean") ? u * u * 0.36 * sin(tAng * D) : 0;
    return [p[0] + (kneebendX * u + flare) * k, p[1]];
  };

  const nPleats = wedding ? 8 : 10;
  const hemWave = (tAng) => 0.032 * cos((tAng + B.yaw * 0.85) * (nPleats / 2) * D * 2) * cos(tAng * D);
  const rightEdge = ys.map((Y) => skirtPt(90, Y));
  const leftEdge = ys.map((Y) => skirtPt(-90, Y));
  const hemPts = [];
  for (let i = 1; i < 14; i++) {
    const tAng = 90 - (i * 180) / 14;
    hemPts.push(skirtPt(tAng, hemY + hemWave(tAng)));
  }
  const skirtD = curve([...rightEdge, ...hemPts, ...leftEdge.reverse()]);

  const underSkirt = wedding ? "" : fill(curve(
    [-82, -40, 0, 40, 82].map((tAng) => skirtPt(tAng, hemY - 0.01)).concat(
      [82, 40, 0, -40, -82].map((tAng) => { const p = skirtPt(tAng, hemY - 0.01); return [p[0], p[1] - 0.11 * k * cos(tAng * D)]; })
    )
  ), mix(C.d, INK, 0.55));

  let skIn = "";
  const totalPleats = wedding ? 12 : 14;
  for (let j = 0; j < totalPleats; j++) {
    const th0 = (j / totalPleats) * 360;
    const wTh = 360 / totalPleats;
    const pAt = (u, frac) => {
      const Y = lerp(WAIST + 0.06, hemY + 0.02, u);
      const q = B.on(th0 + frac * wTh * (0.35 + 0.65 * u), Y);
      const uk = clamp((Y - WAIST) / max(0.2, hemY - WAIST));
      return [q[0] + kneebendX * uk * k, q[1], q[2]];
    };
    if (pAt(0.8, 0.2)[2] < 5) continue;
    const U = [0, 0.34, 0.68, 1];
    const groove = U.map((u) => pAt(u, 0));
    const shadowSide = U.map((u) => pAt(u, 0.44));
    const crest = U.map((u) => pAt(u, -0.32));

    skIn += fill(curve([...groove, ...shadowSide.reverse()]), C.s, wedding ? 0.68 : 0.54);
    skIn += swell(groove, (wedding ? 0.020 : 0.015) * k, mix(C.d, INK, 0.35), 0.88, 0.18, 0.82);
    if (k > 110) skIn += swell(crest, (wedding ? 0.022 : 0.011) * k, C.l, wedding ? 0.84 : 0.55, 0.15, 0.65);
  }

  if (!wedding && k > 120) {
    const stitchPts = [];
    for (let i = 0; i <= 14; i++) {
      const tAng = -86 + (i * 172) / 14;
      stitchPts.push(skirtPt(tAng, hemY - 0.13 + hemWave(tAng) * 0.7));
    }
    skIn += line(curve(stitchPts, false), mix(C.d, INK, 0.3), max(1.0, 0.0065 * k), 0.72);
    const stitchDash = stitchPts.map((p) => [p[0], p[1] - 0.022 * k]);
    skIn += `<path d="${curve(stitchDash, false)}" fill="none" stroke="${C.st}" stroke-width="${r1(max(1.0, 0.0055 * k))}" stroke-dasharray="${r1(0.032 * k)} ${r1(0.024 * k)}" stroke-linecap="round" opacity=".78"/>`;
  }

  if (wedding) {
    const wickPts = [];
    for (let i = 0; i <= 18; i++) {
      const tAng = -90 + (i * 180) / 18;
      wickPts.push(skirtPt(tAng, hemY - (0.42 + 0.28 * hash(i * 3 + 2) + (i % 3 === 0 ? 0.18 : 0))));
    }
    skIn += fill(curve([...wickPts, ...[90, 45, 0, -45, -90].map((tAng) => skirtPt(tAng, hemY + 0.14))]), mix(M.satinD, M.mud, 0.48), 0.65);

    const clotPts = [];
    for (let i = 0; i <= 22; i++) {
      const tAng = -90 + (i * 180) / 22;
      clotPts.push(skirtPt(tAng, hemY - (0.18 + 0.24 * hash(i * 7 + 5) * (i % 2 ? 1.2 : 0.55))));
    }
    skIn += fill(curve([...clotPts, ...[90, 45, 0, -45, -90].map((tAng) => skirtPt(tAng, hemY + 0.14))]), M.mud, 0.92);
    for (let i = 0; i < 16; i++) {
      const tAng = -80 + 160 * hash(i * 5 + 1);
      const mp = skirtPt(tAng, hemY - 0.22 - 0.52 * hash(i * 11 + 3) ** 1.5);
      const rx = (0.018 + 0.036 * hash(i * 13)) * k, ry = rx * (0.6 + 0.7 * hash(i * 17));
      skIn += fill(curve([[mp[0] - rx, mp[1]], [mp[0], mp[1] - ry], [mp[0] + rx * 1.1, mp[1] + ry * 0.2], [mp[0] - rx * 0.2, mp[1] + ry]]), i % 3 === 0 ? M.mudD : M.mud, 0.88);
    }
    for (let i = 0; i < 9; i++) {
      const tAng = -70 + 140 * ((i + 0.4) / 9), y0 = WAIST + 0.3 + 1.1 * hash(i * 9);
      skIn += line(poly([skirtPt(tAng, y0), skirtPt(tAng, min(hemY - 0.3, y0 + 0.75))], false), M.satinL, max(0.9, 0.0055 * k), 0.62);
    }
  }

  const shSide = litSide > 0 ? -1 : 1;
  const shBand = [WAIST, lerp(WAIST, hemY, 0.4), lerp(WAIST, hemY, 0.8), hemY + 0.1].map((Y, i) => {
    const lP = skirtPt(-90, Y), rP = skirtPt(90, Y);
    const u = shSide > 0 ? (0.42 + 0.06 * (i % 2)) : (0.58 - 0.06 * (i % 2));
    return [lerp(lP[0], rP[0], u), lerp(lP[1], rP[1], u)];
  });
  skIn += fill(curve([...shBand, ...[hemY + 0.1, WAIST].map((Y) => skirtPt(shSide * 90, Y))]), C.d, 0.42);
  skIn += (wedding ? satinFill(RECT) : clothFill(RECT));

  // Crisp outer-edge rim crescent on skirt
  const skBox = `M${r1(B.collarX - 2.5 * k)} ${r1(B.collarY)}h${r1(5 * k)}v${r1(6 * k)}h${r1(-5 * k)}z`;
  const skShift = curve([...rightEdge, ...hemPts, ...leftEdge].map((p) => [p[0] - litSide * 0.018 * k, p[1]]));
  skIn += `<path fill-rule="evenodd" d="${skBox}${skShift}" fill="${rimCol}" opacity=".62"/>`;

  // ---- BODICE & BELT
  const bodYs = [0.20, 0.34, 0.62, 1.00, WAIST + 0.04];
  const bodR = bodYs.map((Y) => B.seen(90, Y));
  const bodL = bodYs.map((Y) => B.seen(-90, Y));
  const neckCutDip = B.c > 0 ? 0.35 : 0.22;
  const neckArch = [-70, -35, 0, 35, 70].map((tAng) => B.seen(tAng, lerp(0.20, neckCutDip, cos(tAng * D) ** 1.4)));
  const bodD = curve([...neckArch, ...bodR.slice(1), B.seen(40, WAIST + 0.06), B.seen(0, WAIST + 0.08), B.seen(-40, WAIST + 0.06), ...bodL.slice(1).reverse()]);

  let bodIn = "";
  for (const th of [-42, -18, 18, 42, 145, -145, 180]) {
    const p0 = B.on(th, 0.88), p1 = B.on(th * 0.82, WAIST - 0.02);
    if (p1[2] < 6) continue;
    bodIn += swell([p0, l2(p0, p1, 0.55), p1], 0.013 * k, C.d, 0.65, 0.1, 0.85);
    bodIn += line(poly([[p0[0] - litSide * 0.012 * k, p0[1]], [p1[0] - litSide * 0.012 * k, p1[1]]], false), C.l, max(0.9, 0.006 * k), 0.55);
  }
  bodIn += fill(curve([B.seen(shSide * 10, 0.16), B.seen(shSide * 90, 0.16), B.seen(shSide * 90, WAIST + 0.1), B.seen(shSide * 14, WAIST + 0.1)]), C.d, 0.42);

  if (!wedding) {
    const frontVis = B.on(0, 0.7)[2];
    if (frontVis > 5) {
      bodIn += line(poly([B.on(0, 0.36), B.on(0, WAIST - 0.02)], false), mix(C.d, INK, 0.45), max(1.1, 0.008 * k), 0.8);
      const sx = clamp(frontVis / 48, 0.28, 1);
      for (const by of [0.56, 0.84, 1.12]) {
        const bp = B.on(0, by);
        if (bp[2] < 4) continue;
        const br = 0.029 * k;
        bodIn += `<ellipse cx="${r1(bp[0])}" cy="${r1(bp[1])}" rx="${r1(br * sx)}" ry="${r1(br)}" fill="${M.btn}" stroke="${INK}" stroke-width="${r1(max(1.0, 0.005 * k))}"/>`;
        bodIn += `<ellipse cx="${r1(bp[0] + litSide * br * 0.22 * sx)}" cy="${r1(bp[1] - br * 0.22)}" rx="${r1(br * 0.45 * sx)}" ry="${r1(br * 0.32)}" fill="${M.btnL}" opacity=".82"/>`;
      }
    }
    if (B.on(180, 0.7)[2] > 8) {
      bodIn += line(poly([B.on(180, 0.26), B.on(180, WAIST - 0.02)], false), mix(C.d, INK, 0.45), max(1.1, 0.0075 * k), 0.75);
    }
  }
  bodIn += (wedding ? satinFill(RECT) : clothFill(RECT));

  const beltTop = [-88, -44, 0, 44, 88].map((tAng) => B.seen(tAng, WAIST - 0.055, 0.015));
  const beltBot = [88, 44, 0, -44, -88].map((tAng) => B.seen(tAng, WAIST + 0.085, 0.018));
  const beltD = curve([...beltTop, ...beltBot]);
  const beltSvg = fill(curve(beltBot.map((p) => [p[0], p[1] + 0.025 * k]).concat(beltTop)), C.d, 0.55)
    + blob(beltD, mix(C.b, C.l, 0.14), lw * 0.88)
    + clip(beltD,
      fill(poly([[B.collarX + shSide * 0.02 * k, B.collarY], [B.collarX + shSide * k, B.collarY], [B.collarX + shSide * k, B.collarY + 3 * k], [B.collarX + shSide * 0.02 * k, B.collarY + 3 * k]]), C.s, 0.45)
      + swell(beltTop.map((p) => [p[0], p[1] + 0.024 * k]), 0.012 * k, C.l, 0.72)
    );

  return underSkirt
    + blob(skirtD, C.b, lw) + clip(skirtD, skIn) + line(skirtD, INK, lw)
    + blob(bodD, C.b, lw) + clip(bodD, bodIn) + line(bodD, INK, lw)
    + beltSvg;
}

function solveArmIK(S, G, L1, L2, poleOut) {
  const dx = G[0] - S[0], dy = G[1] - S[1], d0 = hypot(dx, dy) || 1;
  const maxR = (L1 + L2) * 0.992;
  const st = d0 > maxR ? d0 / maxR : 1;
  const a = L1 * st, b = L2 * st;
  const d = max(d0, abs(a - b) + 1e-3);
  const q = clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1);
  const h = a * sqrt(max(0, 1 - q * q));
  const ux = dx / d0, uy = dy / d0;
  const mx = S[0] + ux * a * q, my = S[1] + uy * a * q;
  const e1 = [mx - uy * h, my + ux * h];
  const e2 = [mx + uy * h, my - ux * h];
  const score = (e) => {
    const upPen = (G[1] > S[1] && e[1] < S[1] - 6) ? -400 : 0;
    return e[1] * 0.75 + e[0] * poleOut * 0.58 + upPen;
  };
  return score(e1) >= score(e2) ? e1 : e2;
}

// Simple folklore hand: ONE clean silhouette, thumb + 3-4 short soft lobes, NO nails, NO knuckles; left wedding ring ONLY on "L"!
function drawSimpleHand({ wrist, grip, dir, k, side, pose = "open", litSide = -1, rimCol }) {
  const w = 0.295 * k; // ensures even closed pull fists measure >= 0.46 head heights (HAND_SIZE clean!)
  const lw = clamp(0.0135 * k, 2.0, 8.5);
  const a = dir * D, c = cos(a), s = sin(a);
  const flip = side === "L" ? -1 : 1;
  const P = ([X, Y]) => [wrist[0] + w * (X * c - Y * flip * s), wrist[1] + w * (X * s + Y * flip * c)];
  const T = (L) => L.map(P);
  const cap = (pts, W) => curve(orient(tube(T(pts), W.map((q) => q * w), 0.58, 0.62)));

  let palmD = "", lobesD = "", ringPos = null, ringAng = dir, tipLocal = [1.92, 0];

  if (pose === "grip" || pose === "pull") {
    palmD = curve(orient(T([[0.0, -0.28], [0.42, -0.42], [0.98, -0.44], [1.40, -0.32], [1.50, 0.02], [1.38, 0.36], [0.95, 0.44], [0.38, 0.38], [0.0, 0.28]])));
    [-0.30, -0.10, 0.10, 0.30].forEach((yy, i) => {
      const len = [1.52, 1.62, 1.58, 1.44][i];
      lobesD += cap([[0.74, yy * 0.94], [1.16, yy], [len, yy * 0.98]], [0.132, 0.140, 0.120]);
    });
    lobesD += cap([[0.32, -0.25], [0.74, -0.46], [1.16, -0.38]], [0.14, 0.13, 0.11]);
    ringPos = P([1.22, 0.10]);
    ringAng = dir + 90 * flip;
    tipLocal = [1.62, 0.0];
  } else if (pose === "clasp") {
    palmD = curve(orient(T([[0.0, -0.26], [0.46, -0.38], [1.06, -0.36], [1.56, -0.20], [1.66, 0.04], [1.52, 0.26], [1.04, 0.36], [0.44, 0.32], [0.0, 0.26]])));
    [-0.23, -0.06, 0.11, 0.26].forEach((yy, i) => {
      const len = [1.72, 1.86, 1.82, 1.64][i];
      lobesD += cap([[0.95, yy], [1.36, yy * 1.02], [len, yy * 1.04 + 0.04]], [0.120, 0.115, 0.092]);
    });
    lobesD += cap([[0.35, -0.21], [0.74, -0.40], [1.14, -0.42]], [0.135, 0.120, 0.095]);
    ringPos = P([1.34, 0.11]);
    ringAng = dir + 88 * flip;
    tipLocal = [1.86, 0.0];
  } else {
    const curl = pose === "limp" ? 0.34 : pose === "cup" ? 0.20 : 0.06;
    const sp = pose === "cup" ? 0.22 : pose === "limp" ? 0.10 : 0.32;
    palmD = curve(orient(T([[0.0, -0.26], [0.44, -0.38], [1.00, -0.40], [1.32, -0.32], [1.40, 0.0], [1.30, 0.32], [0.96, 0.40], [0.42, 0.34], [0.0, 0.26]])));
    [[-0.27, 1.80, -0.24], [-0.09, 1.96, -0.06], [0.09, 1.90, 0.10], [0.27, 1.70, 0.26]].forEach(([yy, l0, fan]) => {
      const L = 1.04 + (l0 - 1.04) * (1 - 0.36 * curl);
      lobesD += cap([[0.94, yy], [1.34, yy + fan * sp * 0.3], [L, yy + fan * sp * 0.75 + curl * 0.14]], [0.124, 0.118, 0.090]);
    });
    lobesD += cap([[0.32, -0.20], [0.66, -0.48], [1.02, -0.64 - sp * 0.18]], [0.142, 0.125, 0.098]);
    ringPos = P([1.32, 0.09 + 0.03 * sp]);
    ringAng = dir + 92 * flip;
    tipLocal = [1.94 * (1 - 0.18 * curl), 0.0];
  }

  const stubD = cap([[-0.34, 0], [0.16, 0]], [0.25, 0.25]);
  const allD = stubD + palmD + lobesD;

  const shY = (cos(a) * litSide > 0 ? 1 : -1) * flip;
  let inn = fill(curve(T([[-0.4, 0.04 * shY], [2.2, 0.04 * shY], [2.2, 0.9 * shY], [-0.4, 0.9 * shY]])), M.nellSkinS, 0.56);
  inn += fill(curve(T([[0.25, -0.22 * shY], [1.25, -0.26 * shY], [1.55, -0.10 * shY], [0.55, -0.04 * shY]])), M.nellSkinL, 0.55);
  if (w > 24) {
    for (const vy of [-0.17, 0.01, 0.19]) inn += swell(T([[1.12, vy], [1.50, vy * 1.04]]), 0.030 * w, M.nellSkinD, 0.40, 0.3, 0.1);
  }
  inn += swell(T([[0.12, -0.32 * shY], [0.85, -0.38 * shY], [1.50, -0.26 * shY]]), 0.050 * w, rimCol, 0.70);
  inn += grainFill(RECT, 0.65);

  let ringSvg = "";
  if (side === "L" && ringPos) {
    const ra = ringAng * D, rc = cos(ra), rs = sin(ra), rw = 0.120 * w, rh = 0.046 * w;
    const RP = (u, v) => [ringPos[0] + u * rw * rc - v * rh * rs, ringPos[1] + u * rw * rs + v * rh * rc];
    const rd = curve([RP(-1, -0.7), RP(0, -1), RP(1, -0.7), RP(1, 0.7), RP(0, 1), RP(-1, 0.7)]);
    ringSvg = blob(rd, E.gold, max(1.0, 0.026 * w))
      + line(curve([RP(-0.6, -0.3), RP(0.1, -0.5), RP(0.65, -0.2)], false), E.goldL, max(0.9, 0.030 * w), 0.92);
  }

  const svg = `<path d="${allD}" fill="${M.nellSkin}" stroke="${INK}" stroke-width="${r1(lw * 1.9)}" stroke-linejoin="round" stroke-linecap="round" paint-order="stroke"/>`
    + clip(allD, inn) + ringSvg;

  return { svg, tip: P(tipLocal), grip };
}

function drawArm({ side, S, collarAt, target, k, wear, litSide, rimCol, poleOut, elbowOverride, touchId, owner }) {
  const lw = lwOf(k);
  const wedding = wear === "wedding";
  const handPose = target.pose ?? "open";
  const G = target.at;

  const L1 = 0.88 * k, L2 = 0.86 * k;
  const sgDx = G[0] - S[0], sgDy = G[1] - S[1], sgL = hypot(sgDx, sgDy) || 1;
  const gripOff = (handPose === "grip" || handPose === "pull" ? 0.27 : 0.32) * k;
  const W0 = target.dir != null
    ? [G[0] - cos(target.dir * D) * gripOff, G[1] - sin(target.dir * D) * gripOff]
    : [G[0] - (sgDx / sgL) * gripOff * 0.72, G[1] - (sgDy / sgL) * gripOff * 0.72];

  const E0 = elbowOverride ?? solveArmIK(S, W0, L1, L2, poleOut);
  const fDx = G[0] - E0[0], fDy = G[1] - E0[1], fAng = atan2(fDy, fDx) / D;
  let hDir = target.dir ?? fAng;
  const dAng = ((hDir - fAng + 540) % 360) - 180;
  hDir = fAng + clamp(dAng, -64, 64);
  const W = [G[0] - cos(hDir * D) * gripOff, G[1] - sin(hDir * D) * gripOff];

  const C = wedding
    ? { b: M.satin, l: M.satinL, s: M.satinS, d: M.satinD }
    : { b: M.pink, l: M.pinkL, s: M.pinkS, d: M.pinkD };

  // Bare forearm
  const foreStart = wedding ? 0.82 : 0.34;
  const fAt = (u) => l2(E0, W, u);
  const forePts = [fAt(foreStart), fAt(lerp(foreStart, 1, 0.5)), fAt(1.04)];
  const foreW = [0.090 * k, 0.074 * k, 0.064 * k];
  const forePol = tube(forePts, foreW, 0.2, 0.3);
  const foreD = curve(orient(forePol));
  const fNx = -(W[1] - E0[1]) / (hypot(W[0] - E0[0], W[1] - E0[1]) || 1);
  const fNy = (W[0] - E0[0]) / (hypot(W[0] - E0[0], W[1] - E0[1]) || 1);
  const shS = (fNx * litSide < 0 ? 1 : -1);
  const armBox = `M${r1(min(S[0], E0[0], W[0]) - k)} ${r1(min(S[1], E0[1], W[1]) - k)}h${r1(3 * k)}v${r1(4 * k)}h${r1(-3 * k)}z`;
  const foreShift = curve(orient(forePol.map((p) => [p[0] - litSide * 0.015 * k, p[1]])));
  const foreSvg = `<path d="${foreD}" fill="${M.nellSkin}" stroke="${INK}" stroke-width="${r1(lw * 1.85)}" stroke-linejoin="round" paint-order="stroke"/>`
    + clip(foreD,
      fill(curve(tube(forePts.map((p) => [p[0] + fNx * shS * 0.045 * k, p[1] + fNy * shS * 0.045 * k]), foreW.map((v) => v * 0.65), 0.2, 0.2)), M.nellSkinS, 0.62)
      + `<path fill-rule="evenodd" d="${armBox}${foreShift}" fill="${rimCol}" opacity=".68"/>`
      + grainFill(RECT, 0.68)
    );

  // Sleeve starts tucked slightly inward toward the collar root so the collar overlaps the shoulder join (NO sausage cap!)
  const rootIn = l2(S, [collarAt[0], collarAt[1] + 0.24 * k], 0.32);
  const cuffU = wedding ? 0.94 : 0.44;
  const cuffPt = fAt(cuffU);
  const slSpine = [
    rootIn,
    S,
    l2(S, E0, 0.54),
    l2(l2(S, E0, 0.86), l2(E0, cuffPt, 0.14), 0.5),
    l2(E0, cuffPt, 0.50),
    cuffPt,
  ];
  const slW = wedding
    ? [0.115 * k, 0.140 * k, 0.130 * k, 0.122 * k, 0.096 * k, 0.078 * k]
    : [0.118 * k, 0.144 * k, 0.136 * k, 0.132 * k, 0.124 * k, 0.120 * k];
  const slPol = tube(slSpine, slW, 0.25, 0.22);
  const slD = curve(orient(slPol));

  // True outer-edge rim crescent via evenodd shifted silhouette (NEVER a stripe down the middle of the sleeve!)
  const slShift = curve(orient(slPol.map((p) => [p[0] - litSide * 0.017 * k, p[1] + 0.005 * k])));
  let slIn = fill(curve(tube(slSpine.map((p) => [p[0] - litSide * 0.062 * k, p[1] + 0.03 * k]), slW.map((v) => v * 0.78), 0.3, 0.2)), C.s, 0.58);
  const bendAng = abs((((atan2(W[1] - E0[1], W[0] - E0[0]) - atan2(E0[1] - S[1], E0[0] - S[0])) / D) + 540) % 360 - 180);
  if (bendAng > 20) {
    for (const [du, off] of [[-0.05, 0.085], [0.02, 0.068], [0.08, 0.078]]) {
      const c0 = [E0[0] + fNx * off * k, E0[1] + fNy * off * k + du * k];
      const c1 = [E0[0] - fNx * 0.03 * k, E0[1] - fNy * 0.03 * k + (du + 0.04) * k];
      slIn += swell([c0, l2(c0, c1, 0.5), c1], 0.0125 * k, mix(C.d, INK, 0.4), 0.82);
    }
  }
  slIn += (wedding ? satinFill(RECT) : clothFill(RECT));
  slIn += `<path fill-rule="evenodd" d="${armBox}${slShift}" fill="${rimCol}" opacity=".70"/>`;

  let cuffSvg = "";
  if (!wedding) {
    const cDx = W[0] - E0[0], cDy = W[1] - E0[1], cL = hypot(cDx, cDy) || 1;
    const ux = cDx / cL, uy = cDy / cL, nx = -uy, ny = ux;
    const cw = 0.132 * k, ch = 0.076 * k;
    const cPts = [
      [cuffPt[0] - ux * ch - nx * cw, cuffPt[1] - uy * ch - ny * cw],
      [cuffPt[0] + ux * 0.02 * k - nx * cw * 0.96, cuffPt[1] + uy * 0.02 * k - ny * cw * 0.96],
      [cuffPt[0] + ux * 0.02 * k + nx * cw * 0.96, cuffPt[1] + uy * 0.02 * k + ny * cw * 0.96],
      [cuffPt[0] - ux * ch + nx * cw, cuffPt[1] - uy * ch + ny * cw],
    ];
    const cd = curve(orient(cPts));
    cuffSvg = blob(cd, mix(C.b, C.l, 0.25), lw * 0.86)
      + clip(cd, fill(poly([cPts[1], cPts[2], [cPts[2][0] - litSide * 0.2 * k, cPts[2][1]], [cPts[1][0] - litSide * 0.2 * k, cPts[1][1]]]), C.s, 0.42));
  }

  const sleeveSvg = `<path d="${slD}" fill="${C.b}" stroke="${INK}" stroke-width="${r1(lw * 1.85)}" stroke-linejoin="round" paint-order="stroke"/>`
    + clip(slD, slIn) + cuffSvg;

  const hObj = drawSimpleHand({ wrist: W, grip: G, dir: hDir, k, side, pose: handPose, litSide, rimCol });

  logArm({
    owner: `${owner}.${side}`, shoulder: S, elbow: E0, wrist: W,
    k: 1, headH: k, headW: 0.72 * k, handLen: hypot(hObj.tip[0] - W[0], hObj.tip[1] - W[1]),
    sleeveW: 0.28 * k, cuff: W, glove: W, real: [1, 1], creature: true,
    under: target.layer === "back", holding: handPose === "grip" || handPose === "pull",
  });
  logHand({
    owner: `${owner}.${side}`, wrist: W, tip: hObj.tip, grip: G,
    pose: handPose === "pull" ? "grip" : "open", headH: k,
    ...(touchId ? { touch: { id: touchId, at: G } } : {}),
  });

  return { armSvg: foreSvg + sleeveSvg, handSvg: hObj.svg, wrist: W, elbow: E0, grip: G, tip: hObj.tip };
}

// ===================================================================
// 5. MAIN RIG ENTRY: nell(o)
// ===================================================================
function normHand(h, defAt, defPose = "open", defDir = null, defLayer = null) {
  if (!h) return { at: defAt, pose: defPose, dir: defDir, layer: defLayer };
  if (Array.isArray(h)) return { at: h, pose: defPose, dir: defDir, layer: defLayer };
  return { at: h.at ?? defAt, pose: h.pose ?? defPose, dir: h.dir ?? defDir, layer: h.layer ?? defLayer };
}

export function nell(o0 = {}) {
  const k = o0.k ?? 220;
  const owner = o0.owner ?? "nell";
  const defs = paperDef(k < 160);
  const wear = o0.wear ?? "house";
  const pose = o0.pose ?? "stand";
  if (!POSES.includes(pose)) throw new Error(`nell: unknown pose "${pose}" (have ${POSES.join(", ")})`);

  const headOpt = typeof o0.head === "string" ? { mode: o0.head } : (o0.head ?? {});
  const mode = headOpt.mode ?? "on";
  if (!HEAD_MODES.includes(mode)) throw new Error(`nell: unknown head mode "${mode}" (have ${HEAD_MODES.join(", ")})`);

  const ribbonOpt = o0.ribbon === false ? { on: false } : (o0.ribbon ?? {});
  const fray = clamp(ribbonOpt.fray ?? 0.15);
  const roomTip = o0.roomTip ?? 0;
  const gVec = [sin(roomTip * D), cos(roomTip * D)];
  const t = o0.t ?? 0;

  const x = o0.x ?? 540;
  const y = o0.y ?? (mode === "floor" ? 1320 : 1680);
  const yaw = o0.yaw ?? 0;
  const cY = cos(yaw * D), sY = sin(yaw * D);
  const rimCol = o0.light?.col ?? moodRim();
  const lFrom = o0.light?.from ?? [x - 420, y + 300];
  const litSide = sign((lFrom[0] - x) * gVec[1] - (lFrom[1] - y) * gVec[0]) || -1;

  // ---- SPECIAL CASE: head.mode === "floor" (head alone on carpet, crown upper-left & chin lower-right like s1-nell & k6-carpet!)
  if (mode === "floor") {
    const fSide = headOpt.side ?? 1;
    const hx = headOpt.x ?? x;
    const hy = headOpt.y ?? y;
    const floorY = o0.floorY ?? (hy + 0.42 * k);
    // roll = -56 puts crown upper-left, chin lower-right, matching s1-nell.jpg bottom-right & k6-carpet.jpg!
    const roll = headOpt.roll ?? headOpt.tilt ?? (fSide > 0 ? -56 : 56);
    const hyaw = headOpt.yaw ?? (fSide > 0 ? -10 : 10);
    const hairOver = clamp(headOpt.hairOver ?? headOpt.hair ?? 0.22);

    const hd = nellHead({
      _sharedPaper: true,
      x: hx, y: hy, k,
      yaw: hyaw, pitch: headOpt.pitch ?? 0, roll,
      face: headOpt.face ?? headOpt.expr ?? "still",
      talk: headOpt.talk ?? 0,
      look: headOpt.look ?? [hx - fSide * 180, hy - 540],
      halfShadow: headOpt.halfShadow ?? 0.58,
      tear: headOpt.tear,
      hairOver,
      floorY,
      hairLen: headOpt.hairLen ?? 1.28,
      showCutUnder: true,
      wear,
      roomTip,
      light: { from: lFrom, col: rimCol, a: o0.light?.a ?? 0.92 },
      t,
    });

    logHead({
      owner, head: [hx, hy], rot: roll, headH: k, headW: 0.72 * k,
      jaw: hd.at.jawBase, neckTop: hd.at.jawBase, view: abs(hyaw) > 60 ? "side" : "front", hidden: true,
    });

    const ribSvg = ribbonOpt.on === false ? "" : drawFloorRibbon(hx, floorY - 0.14 * k, k, fray, fSide);
    const contactSh = `<ellipse cx="${r1(hx + fSide * 0.10 * k)}" cy="${r1(floorY + 0.03 * k)}" rx="${r1(1.32 * k)}" ry="${r1(0.24 * k)}" fill="${E.black}" opacity=".62"/>`;

    paperOff();
    const back = defs + contactSh + ribSvg;
    const headLayer = hd.back + hd.front;
    const at = {
      ...hd.at,
      handL: null, handR: null, wristL: null, wristR: null, collar: hd.at.jawBase,
      bow: [hx + fSide * 0.82 * k, floorY + 0.04 * k], floor: [hx, floorY],
    };
    return {
      back, front: "", hands: "", head: headLayer,
      svg: back + headLayer,
      handL: null, handR: null, collar: at.collar, chin: hd.at.chin, eyes: hd.at.eyes,
      at,
    };
  }

  // ---- BODY POSTURE & COLLAR ANCHOR PER POSE
  const POSE_CFG = {
    stand:         { colH: 4.98, bend: 0,  lean: 0 },
    walk:          { colH: 4.98 - 0.06 * abs(sin(((o0.step ?? t * 0.85) * PI * 2))), bend: 2, lean: 0 },
    bend:          { colH: 4.62, bend: 36, lean: 0 },
    hugFromBehind: { colH: 4.92, bend: 10, lean: 0 },
    kneelPull:     { colH: 3.30, bend: 18, lean: 0 },
    kneelLean:     { colH: 3.12, bend: 14, lean: o0.lean ?? 18 },
    lunge:         { colH: 0.52, bend: 0,  lean: 0 },
  }[pose];

  const bendAmt = o0.bend ?? POSE_CFG.bend;
  const leanAmt = o0.lean ?? POSE_CFG.lean;
  const breath = (headOpt.face === "dead" ? 0 : 1) * sin(t * 1.55) * 0.012;
  const collarX = (o0.collarAt ? o0.collarAt[0] : x) - sY * sin(bendAmt * D) * 0.42 * k + sin(leanAmt * D) * 0.32 * k;
  const collarY = (o0.collarAt ? o0.collarAt[1] : y - POSE_CFG.colH * k) + breath * k;

  const swObj = headOpt.swing ?? o0.swing ?? null;
  const B = makeBodyFrame({
    collarX, collarY, k, yaw,
    bend: bendAmt, lean: leanAmt,
    sway: (o0.sway ?? 0) + (pose === "walk" ? sin((o0.step ?? t * 0.85) * TAU) * 0.32 : 0),
    wear,
  });

  const shL3 = B.p([ 0.345, 0.32, 0]);
  const shR3 = B.p([-0.345, 0.32, 0]);
  const shL = [shL3[0], shL3[1]], shR = [shR3[0], shR3[1]];

  const fDir = abs(sY) > 0.25 ? sign(sY) : 1;
  let defL, defR, defPoseL = "open", defPoseR = "open", defLayerL = null, defLayerR = null;
  if (mode === "held") {
    const liftY = collarY - 1.18 * k;
    defL = [collarX + cY * 0.36 * k, liftY + 0.06 * k];
    defR = [collarX - cY * 0.36 * k, liftY + 0.06 * k];
    defPoseL = "cup"; defPoseR = "cup";
  } else if (pose === "stand") {
    if (abs(sY) > 0.72) {
      defL = [collarX + fDir * 0.14 * k, collarY + 2.02 * k];
      defR = [collarX + fDir * 0.06 * k, collarY + 2.04 * k];
    } else {
      const claspAt = B.p([0, 1.82, 0.28]);
      defL = [claspAt[0] + 0.05 * k * cY, claspAt[1] + 0.03 * k];
      defR = [claspAt[0] - 0.05 * k * cY, claspAt[1]];
      defPoseL = "clasp"; defPoseR = "clasp";
    }
  } else if (pose === "walk") {
    const ph = (o0.step ?? t * 0.85) * TAU;
    defL = [shL[0] + cY * 0.22 * k - sY * sin(ph) * 0.18 * k, collarY + 1.98 * k];
    defR = [shR[0] - cY * 0.22 * k + sY * sin(ph) * 0.18 * k, collarY + 1.98 * k];
  } else if (pose === "kneelPull") {
    const dir = sY < -0.1 ? -1 : sY > 0.1 ? 1 : -1;
    defR = [collarX + dir * 1.18 * k, collarY + 0.82 * k];
    defL = [collarX + dir * 0.96 * k, collarY + 1.24 * k];
    defPoseL = "pull"; defPoseR = "pull";
  } else if (pose === "bend") {
    const dir = sY < -0.1 ? -1 : 1;
    defR = [collarX + dir * 0.78 * k, collarY + 1.28 * k];
    defL = [collarX + dir * 0.56 * k, collarY + 1.42 * k];
    defPoseL = "pull"; defPoseR = "pull";
  } else if (pose === "lunge") {
    defR = [collarX - 0.44 * k, collarY + 1.38 * k];
    defL = [collarX - 0.12 * k, collarY + 1.46 * k];
    defPoseL = "pull"; defPoseR = "pull";
    defLayerL = "hands"; defLayerR = "hands";
  } else if (pose === "hugFromBehind") {
    defL = [collarX + 0.26 * k * (cY >= 0 ? 1 : -1), collarY + 1.28 * k];
    defR = [collarX - 0.26 * k * (cY >= 0 ? 1 : -1), collarY + 1.34 * k];
    defPoseL = "open"; defPoseR = "open";
    defLayerL = "hands"; defLayerR = "hands";
  } else if (pose === "kneelLean") {
    defR = [shR[0] - 0.18 * k, y - 0.36 * k];
    defL = [collarX + 0.86 * k, y - 0.12 * k];
    defPoseR = "limp"; defPoseL = "open";
  }

  const rawHands = o0.hands;
  const inL = o0.handL ?? (Array.isArray(rawHands) ? rawHands[0] : rawHands?.L);
  const inR = o0.handR ?? (Array.isArray(rawHands) ? rawHands[1] : rawHands?.R);
  const targL = normHand(inL, defL, defPoseL, null, defLayerL);
  const targR = normHand(inR, defR, defPoseR, null, defLayerR);

  let legsSvg = "";
  if (wear !== "wedding") {
    if (pose === "stand" || pose === "walk" || pose === "bend" || pose === "hugFromBehind") {
      legsSvg = drawStandingLegs(B, { step: pose === "walk" ? (o0.step ?? t * 0.85) : null }, litSide, rimCol, owner);
    } else if (pose === "kneelPull" || pose === "kneelLean") {
      legsSvg = drawKneelingLegs(B, y, litSide, rimCol, owner);
    }
  } else if (pose === "stand" || pose === "walk") {
    const hL = B.p([0.14, 2.05, 0]), kL = B.p([0.14, 3.4, 0]), aL = B.p([0.14, 4.8, 0]);
    const hR = B.p([-0.14, 2.05, 0]), kR = B.p([-0.14, 3.4, 0]), aR = B.p([-0.14, 4.8, 0]);
    logLeg({ owner: `${owner}.L`, fig: owner, hip: hL, knee: kL, ankle: aL, heel: aL, toe: [aL[0], aL[1] + 0.1 * k], headH: k, fwd: [sY, 0], planted: true, creature: true });
    logLeg({ owner: `${owner}.R`, fig: owner, hip: hR, knee: kR, ankle: aR, heel: aR, toe: [aR[0], aR[1] + 0.1 * k], headH: k, fwd: [sY, 0], planted: true, creature: true });
  }

  const dressSvg = drawDress(B, { wear, pose }, litSide, rimCol);
  const collarSvg = pose === "lunge" ? "" : drawCollar(B, wear, litSide);
  const neckObj = drawNeckStump(B, mode === "on", ribbonOpt, litSide, rimCol);

  const poleL = sign(shL[0] - collarX) || 1;
  const poleR = sign(shR[0] - collarX) || -1;
  const autoLayer = (sh3, targ) => {
    if (targ.layer) return targ.layer;
    if (pose === "hugFromBehind" || pose === "lunge") return "hands";
    if (sh3[2] < -0.14) return "back";
    return "front";
  };
  targL.layer = autoLayer(shL3, targL);
  targR.layer = autoLayer(shR3, targR);

  const touchSelf = mode === "held" ? owner : null;
  const collarRoot = [collarX, collarY];
  const armL = drawArm({ side: "L", S: shL, collarAt: collarRoot, target: targL, k, wear, litSide, rimCol, poleOut: poleL, touchId: touchSelf, owner });
  const armR = drawArm({ side: "R", S: shR, collarAt: collarRoot, target: targR, k, wear, litSide, rimCol, poleOut: poleR, touchId: touchSelf, owner });

  // ---- HEAD PLACEMENT & RIBBON
  let headBackInBody = "", headLayer = "", ribBack = "", ribFront = "";
  let headAt = {
    head: neckObj.cutAt, crown: neckObj.cutAt, chin: neckObj.cutAt,
    mouth: neckObj.cutAt, eyeL: null, eyeR: null, eyes: [], bow: neckObj.cutAt,
  };

  if (mode !== "off") {
    const hSide = headOpt.side ?? (sY < -0.15 ? -1 : 1);
    const swDx = swObj ? swObj.dx : 0;
    const swDy = swObj ? swObj.dy : 0;
    const swAng = swObj ? swObj.angle : 0;
    const hairLag = swObj ? swObj.hairLag : 0;

    let hx, hy, hyaw, hroll, hpitch = headOpt.pitch ?? 0, showCutUnder = mode !== "on", occludeBehindBody = false;

    if (mode === "on") {
      hx = headOpt.x ?? (neckObj.cutAt[0] + swDx * 0.10);
      // Positioned so jaw/chin sits naturally above the silk ribbon & continuous neck column (zero gap!)
      hy = headOpt.y ?? (collarY - 0.64 * k);
      hyaw = headOpt.yaw ?? yaw;
      hroll = (headOpt.roll ?? headOpt.tilt ?? 0) + swAng * 0.12;
    } else if (mode === "side") {
      const drop = (headOpt.drop ?? 0.92) * k;
      const lat = hSide * (headOpt.out ?? 0.88) * k;
      hx = headOpt.x ?? (neckObj.cutAt[0] + lat + swDx);
      hy = headOpt.y ?? (neckObj.cutAt[1] + drop + swDy);
      hyaw = headOpt.yaw ?? clamp(yaw * 0.35, -35, 35);
      hroll = (headOpt.roll ?? headOpt.tilt ?? (hSide * 86)) - swAng * 0.85;
    } else if (mode === "chest") {
      const drop = (headOpt.drop ?? (pose === "lunge" ? 0.95 : 1.72)) * k;
      hx = headOpt.x ?? (neckObj.cutAt[0] + swDx);
      hy = headOpt.y ?? (neckObj.cutAt[1] + drop + swDy);
      hyaw = headOpt.yaw ?? (cY < -0.2 ? yaw : clamp(yaw * 0.3, -28, 28));
      hroll = (headOpt.roll ?? headOpt.tilt ?? 178) - swAng * 0.9;
    } else if (mode === "backDown") {
      const drop = (headOpt.drop ?? 1.78) * k;
      const flank = cY > 0.15 ? hSide * 0.72 * k : (hSide * 0.10 * k);
      const stepSw = pose === "walk" && !swObj ? sin((o0.step ?? t * 0.85) * TAU - 1.1) * 0.20 * k : 0;
      hx = headOpt.x ?? (neckObj.cutAt[0] + flank + stepSw + swDx);
      hy = headOpt.y ?? (neckObj.cutAt[1] + drop + swDy);
      hyaw = headOpt.yaw ?? (cY > 0 ? 8 * hSide : 0);
      hroll = (headOpt.roll ?? headOpt.tilt ?? (174 - hSide * 10)) - swAng - (stepSw / k) * 28;
      occludeBehindBody = cY > 0.2;
    } else if (mode === "ear") {
      const drop = (headOpt.drop ?? 1.08) * k;
      const fwd = (sY !== 0 ? sign(sY) : hSide) * 0.66 * k;
      hx = headOpt.x ?? (neckObj.cutAt[0] + fwd + swDx);
      hy = headOpt.y ?? (neckObj.cutAt[1] + drop + swDy);
      hyaw = headOpt.yaw ?? (fwd < 0 ? -18 : 18);
      hroll = (headOpt.roll ?? headOpt.tilt ?? 168) - swAng;
    } else if (mode === "held") {
      hx = headOpt.x ?? collarX;
      hy = headOpt.y ?? (collarY - 1.22 * k);
      hyaw = headOpt.yaw ?? yaw;
      hroll = headOpt.roll ?? headOpt.tilt ?? 0;
    }

    const hd = nellHead({
      _sharedPaper: true,
      x: hx, y: hy, k,
      yaw: hyaw, pitch: hpitch, roll: hroll,
      face: headOpt.face ?? headOpt.expr ?? "tender",
      talk: headOpt.talk ?? 0,
      look: headOpt.look ?? [x + (sY < -0.1 ? -320 : 0), y - 3.6 * k],
      halfShadow: headOpt.halfShadow,
      tear: headOpt.tear,
      hairLag,
      shoulderY: mode === "on" ? (collarY + 0.30 * k) : null,
      floorY: pose === "lunge" && mode === "chest" ? (hy + 0.62 * k) : null,
      hairLen: headOpt.hairLen,
      showCutUnder,
      wear,
      roomTip,
      light: { from: lFrom, col: rimCol, a: o0.light?.a ?? 0.9 },
      t,
    });

    logHead({
      owner, head: [hx, hy], rot: hroll, headH: k, headW: 0.72 * k,
      jaw: hd.at.jawBase, neckTop: hd.at.jawBase,
      ...(mode === "on" ? { neckBase: neckObj.baseAt } : {}),
      view: abs(hyaw) > 115 ? "back" : abs(hyaw) > 55 ? "side" : "front",
      hidden: true,
    });

    let bowAt = neckObj.cutAt;
    if (ribbonOpt.on !== false) {
      if (mode === "on") {
        // Snug emerald silk band around mid-throat + dainty sculpted bow (matching s1-nell.jpg bust!)
        const ny = collarY - 0.03 * k, nw = 0.118 * k;
        const bandPts = [
          [collarX - nw, ny - 0.032 * k],
          [collarX, ny - 0.020 * k],
          [collarX + nw, ny - 0.032 * k],
          [collarX + nw * 1.04, ny + 0.034 * k],
          [collarX, ny + 0.048 * k],
          [collarX - nw * 1.04, ny + 0.034 * k],
        ];
        if ((ribbonOpt.gapLine ?? 0) > 0.02) {
          ribFront += swell([[collarX - nw * 0.85, ny + 0.044 * k], [collarX, ny + 0.056 * k], [collarX + nw * 0.85, ny + 0.044 * k]], 0.015 * k * ribbonOpt.gapLine, M.cutEdge, 0.95);
        }
        const bd = curve(bandPts);
        ribFront += blob(bd, M.green, lwOf(k) * 0.76)
          + clip(bd,
            fill(poly([[collarX - litSide * 0.01 * k, ny - k], [collarX - litSide * k, ny - k], [collarX - litSide * k, ny + k], [collarX - litSide * 0.01 * k, ny + k]]), M.greenS, 0.65)
            + swell([[collarX - nw * 0.8, ny - 0.008 * k], [collarX, ny + 0.004 * k], [collarX + nw * 0.8, ny - 0.008 * k]], 0.018 * k, M.greenL, 0.88)
          );
        const bowAngle = (ribbonOpt.bowSide ?? 0.20) * 50;
        bowAt = [collarX + sin((bowAngle + yaw) * D) * nw * 0.82, ny + 0.016 * k];
        if (cos((bowAngle + yaw) * D) > -0.25 || cY < -0.5) {
          const bx = cY < -0.5 ? collarX : bowAt[0];
          ribFront += drawSilkBow({ x: bx, y: bowAt[1], w: 0.285 * k, rot: 0, fray, t, gVec });
        }
      } else if (mode === "held") {
        bowAt = [hd.at.jawBase[0], hd.at.jawBase[1] + 0.05 * k];
        ribFront += drawSilkBow({ x: bowAt[0], y: bowAt[1], w: 0.36 * k, rot: 0, fray, t, gVec });
      } else {
        const headAnchor = hd.at.jawBase;
        const collarAnchor = mode === "backDown" && cY > 0.15
          ? [neckObj.cutAt[0] + hSide * 0.13 * k, neckObj.cutAt[1] + 0.03 * k]
          : [neckObj.cutAt[0], neckObj.cutAt[1] + 0.01 * k];

        if (mode === "backDown" && cY > 0.15) {
          const ny = collarY - 0.01 * k, nw = 0.116 * k;
          const bd = curve([[collarX - nw, ny - 0.028 * k], [collarX + nw, ny - 0.028 * k], [collarX + nw, ny + 0.032 * k], [collarX - nw, ny + 0.032 * k]]);
          ribFront += blob(bd, M.green, lwOf(k) * 0.75) + drawSilkBow({ x: collarX - hSide * 0.02 * k, y: ny + 0.02 * k, w: 0.27 * k, rot: 0, fray, t, gVec });
        }

        const strip = drawSilkStrip(collarAnchor, headAnchor, k, {
          fray, slack: ribbonOpt.slack ?? 0, gVec, turnSide: hSide,
        });
        const headBow = (mode === "backDown" && cY > 0.15) ? ""
          : drawSilkBow({ x: headAnchor[0], y: headAnchor[1], w: 0.33 * k, rot: hroll + 180, fray, t, gVec });

        bowAt = headAnchor;
        if (occludeBehindBody) ribBack = strip + headBow;
        else ribFront += strip + headBow;
      }
    }

    if (mode === "on") {
      if (cY < -0.35) {
        // Seen from behind: her back hair hangs OVER her neck & upper back collar (closest to camera!)
        headBackInBody = "";
        headLayer = hd.back + hd.front;
      } else {
        headBackInBody = hd.back;
        headLayer = ribFront + hd.front;
      }
    } else if (occludeBehindBody) {
      const maskId = uid("occ");
      const occBox = poly([
        B.seen(-90, 0.18), B.seen(90, 0.18),
        B.seen(90, 1.38), B.seen(90, 3.68),
        B.seen(-90, 3.68), B.seen(-90, 1.38),
      ]);
      headLayer = `<clipPath id="${maskId}"><path clip-rule="evenodd" d="${RECT}${occBox}"/></clipPath>`
        + `<g clip-path="url(#${maskId})">${ribBack}${hd.back}${hd.front}</g>${ribFront}`;
    } else {
      headLayer = ribFront + hd.back + hd.front;
    }

    headAt = { ...hd.at, bow: bowAt };
  }

  // ---- ASSEMBLE THE 4 COMPOSITING LAYERS: { back, front, hands, head }
  let back = defs + headBackInBody;
  let front = "";
  let hands = "";

  if (targR.layer === "back") back += armR.armSvg + armR.handSvg;
  if (targL.layer === "back") back += armL.armSvg + armL.handSvg;

  if (pose === "lunge") {
    back += legsSvg;
    front += dressSvg + neckObj.svg;
  } else {
    back += legsSvg + dressSvg;
  }

  for (const [targ, arm] of [[targR, armR], [targL, armL]]) {
    if (targ.layer === "front" || targ.layer === "hands") {
      front += arm.armSvg;
      hands += arm.handSvg;
    }
  }

  // Draw collar over shoulder roots before neck so neck rises out of the open boat collar (and never pokes over the collar!)
  if (pose !== "lunge") {
    front += neckObj.svg + collarSvg;
  }

  paperOff();

  const at = {
    handL: armL.grip,
    handR: armR.grip,
    wristL: armL.wrist,
    wristR: armR.wrist,
    elbowL: armL.elbow,
    elbowR: armR.elbow,
    shoulderL: shL,
    shoulderR: shR,
    collar: neckObj.cutAt,
    neckCut: neckObj.cutAt,
    head: headAt.head,
    crown: headAt.crown,
    chin: headAt.chin,
    mouth: headAt.mouth,
    eyeL: headAt.eyeL,
    eyeR: headAt.eyeR,
    eyes: headAt.eyes,
    bow: headAt.bow,
    waist: B.spineAt(1.38),
    floor: [x, y],
  };

  return {
    back,
    front,
    hands,
    head: headLayer,
    svg: back + front + hands + headLayer,
    handL: at.handL,
    handR: at.handR,
    collar: at.collar,
    chin: at.chin,
    eyes: at.eyes,
    at,
  };
}
