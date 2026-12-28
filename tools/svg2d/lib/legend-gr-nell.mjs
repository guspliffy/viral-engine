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
//     miss,                    // null when both hands reach their targets; { L, R, px } shortfall in screen px when out of reach after full body lean (arms NEVER stretch!)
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
// 2. 3D HEAD SURFACE, EXPRESSIONS, EYES, VEINS, CUT & COMBED S-WAVE HAIR
// ===================================================================
// Adult late-20s woman heart-shaped face: full cheeks, small round chin, width : length = 0.80 (halfW max = 0.402)
// [y (-0.5 crown .. +0.5 chin), halfW, frontZ, profileZ, backZ]
const HEAD_ROWS = [
  [-0.500, 0.062, 0.055, 0.055, 0.065],
  [-0.474, 0.176, 0.150, 0.150, 0.190],
  [-0.428, 0.276, 0.232, 0.232, 0.292],
  [-0.352, 0.350, 0.286, 0.296, 0.362],
  [-0.248, 0.386, 0.316, 0.330, 0.402],
  [-0.138, 0.399, 0.328, 0.342, 0.420],
  [-0.025, 0.403, 0.326, 0.336, 0.420],
  [ 0.068, 0.398, 0.316, 0.328, 0.392],
  [ 0.152, 0.382, 0.304, 0.362, 0.344],
  [ 0.226, 0.355, 0.290, 0.374, 0.292],
  [ 0.296, 0.316, 0.274, 0.340, 0.240],
  [ 0.358, 0.266, 0.254, 0.326, 0.188],
  [ 0.412, 0.206, 0.228, 0.306, 0.138],
  [ 0.456, 0.142, 0.190, 0.276, 0.088],
  [ 0.485, 0.084, 0.140, 0.220, 0.040],
  [ 0.500, 0.032, 0.082, 0.140, 0.000],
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
// HER EYES NEVER CLOSE IN THIS FILM, NOT EVEN DEAD: dead = wide open, glow gone, iris a little dull, looking past everything.
const FACE_SPEC = {
  tender: { lidArch: 0.96, lidLow: 0.06, browIn: -0.018, browOut: 0.008, browKnit: 0.004, mw: 0.120, lift:  0.018, open: 0.00, pup: 0.92, glow: 0.95, tear: 0.0, furrow: 0.0, dead: 0 },
  smile:  { lidArch: 0.93, lidLow: 0.12, browIn: -0.008, browOut: 0.004, browKnit: 0.000, mw: 0.126, lift:  0.028, open: 0.00, pup: 0.90, glow: 0.95, tear: 0.0, furrow: 0.0, dead: 0 },
  still:  { lidArch: 1.00, lidLow: 0.00, browIn:  0.002, browOut: 0.002, browKnit: 0.000, mw: 0.118, lift:  0.002, open: 0.00, pup: 0.86, glow: 1.00, tear: 0.0, furrow: 0.0, dead: 0 },
  fear:   { lidArch: 1.18, lidLow: -0.14, browIn: -0.044, browOut: 0.020, browKnit: 0.022, mw: 0.114, lift: -0.018, open: 0.22, pup: 0.66, glow: 1.18, tear: 0.22, furrow: 1.0, dead: 0 },
  cry:    { lidArch: 0.92, lidLow: 0.12, browIn: -0.040, browOut: 0.022, browKnit: 0.016, mw: 0.116, lift: -0.014, open: 0.05, pup: 0.92, glow: 0.90, tear: 1.0, furrow: 0.55, dead: 0 },
  dead:   { lidArch: 0.98, lidLow: 0.02, browIn:  0.006, browOut: 0.012, browKnit: -0.004, mw: 0.118, lift: -0.008, open: 0.08, pup: 1.18, glow: 0.00, tear: 0.0, furrow: 0.0, dead: 1 },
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

// Fine dark branching veins at the temples and along the lower jaw towards the ribbon (delicate, subtle under cold milk skin)
function drawFaceVeins(V, k) {
  const F = V.f, w = max(0.65, 0.0028 * k);
  const VEINS = [
    [-1, [[-0.38, -0.21], [-0.33, -0.18], [-0.28, -0.15]], [[1, -0.02, 0.03]]],
    [-1, [[-0.39, -0.09], [-0.34, -0.07], [-0.30, -0.05]], [[1, -0.02, 0.02]]],
    [ 1, [[ 0.38, -0.20], [ 0.33, -0.17], [ 0.28, -0.14]], [[1,  0.03, 0.03]]],
    [ 1, [[ 0.39, -0.08], [ 0.34, -0.06], [ 0.30, -0.04]], [[1,  0.02, 0.02]]],
    [-1, [[-0.18,  0.46], [-0.21,  0.39], [-0.23,  0.32]], [[1,  0.02, -0.04]]],
    [-1, [[-0.08,  0.48], [-0.10,  0.42], [-0.09,  0.37]], [[1, -0.02, -0.03]]],
    [ 1, [[ 0.18,  0.46], [ 0.21,  0.39], [ 0.23,  0.32]], [[1, -0.02, -0.04]]],
    [ 1, [[ 0.08,  0.48], [ 0.10,  0.42], [ 0.11,  0.37]], [[1,  0.02, -0.03]]],
  ];
  let s = "";
  for (const [sg, pts, brs] of VEINS) {
    const vis = clamp(V.sees(sg * 0.28, pts[0][1]) * 3.0);
    if (vis < 0.08) continue;
    const col = pts[0][1] > 0.2 ? M.veinR : M.vein;
    s += swell(pts.map(([a, b]) => F(a, b)), w * 1.2, col, 0.30 * vis, 0.85, 0.08);
    for (const [bi, dx, dy] of brs) {
      const p0 = pts[bi];
      s += swell([F(p0[0], p0[1]), F(p0[0] + dx * 0.55, p0[1] + dy * 0.5), F(p0[0] + dx, p0[1] + dy)], w * 0.78, col, 0.24 * vis, 0.7, 0.06);
    }
  }
  return s;
}

// Very large pale-grey eye (0.36 of 0.80 face width = 0.288 wide), outer corners lifted 12 deg,
// big violet hollow ABOVE the eye up to the brow, heavy upper lash line ending in ONE small flick, tiny pinpoint pupil.
const EY = { x: 0.206, y: 0.028 };
const EYE_TILT = 12 * D, CT = cos(EYE_TILT), ST = sin(EYE_TILT);
function drawEye(V, sg, X, o) {
  const { k, f } = V;
  const vis = max(V.sees(sg * (EY.x - 0.10), EY.y), V.sees(sg * (EY.x + 0.10), EY.y));
  if (vis < 0.015) return { under: "", base: "", top: "", center: f(sg * EY.x, EY.y) };

  // F maps unrotated eye-centered coords; Erot tilts the almond axis by +12 deg upward toward the outer corner!
  const F = (u, v, out = 0) => f(sg * (EY.x + u), EY.y + v, out);
  const FT = (u, v, out = 0) => F(u * CT + v * ST, -u * ST + v * CT, out);
  const C0 = F(0, 0);
  const dead = clamp(X.dead ?? 0);
  const archH = 0.088 * X.lidArch;
  const lowH = 0.070 * (1 - X.lidLow);

  // World-space gaze locking: transforms screen target [tx, ty] through inverse head roll/yaw so eyes ALWAYS find Jack (except "dead": looks past everything)
  let lx = 0, ly = 0;
  if (dead > 0.5) {
    lx = 0.04; ly = -0.05; // unfocused gaze looking straight past everything
  } else if (o.look) {
    const [tx, ty] = o.look;
    if (abs(tx) > 2 || abs(ty) > 2 || o.lookWorld) {
      const dx = tx - C0[0], dy = ty - C0[1];
      const hx = dx * V.cr + dy * V.sr;
      const hy = -dx * V.sr + dy * V.cr;
      const dist = max(0.35 * k, hypot(hx, hy));
      lx = tanh((hx / dist) * 1.45);
      ly = tanh((hy / dist) * 1.35);
    } else {
      lx = clamp(tx, -1, 1);
      ly = clamp(ty, -1, 1);
    }
  }

  // Big violet hollow ABOVE the eye up to the brow (as in target-nell-shot1 & target-nell-face), plus soft inner-bridge & lower-lid cradle
  const hBroad = curve([
    [-0.168,  0.048], [-0.172, -0.055], [-0.132, -0.155], [-0.042, -0.206],
    [ 0.058, -0.204], [ 0.138, -0.156], [ 0.170, -0.068], [ 0.154,  0.022],
    [ 0.098,  0.092], [ 0.008,  0.116], [-0.092,  0.108], [-0.152,  0.082],
  ].map(([u, v]) => F(u, v)));
  const hUpperDome = curve([
    [-0.154,  0.032], [-0.152, -0.062], [-0.104, -0.146], [-0.022, -0.184],
    [ 0.064, -0.178], [ 0.132, -0.132], [ 0.154, -0.054], [ 0.118, -0.012],
    [ 0.020, -0.044], [-0.082, -0.016],
  ].map(([u, v]) => F(u, v)));
  const hSocketDeep = curve([
    [-0.146,  0.026], [-0.130, -0.052], [-0.068, -0.118], [ 0.018, -0.142],
    [ 0.098, -0.118], [ 0.140, -0.056], [ 0.106, -0.026], [ 0.012, -0.058],
    [-0.082, -0.024],
  ].map(([u, v]) => F(u, v)));
  const hLowerWash = curve([
    [-0.136,  0.042], [-0.056,  0.070], [ 0.038,  0.064], [ 0.128,  0.010],
    [ 0.102,  0.074], [ 0.012,  0.102], [-0.084,  0.094],
  ].map(([u, v]) => F(u, v)));

  let under = fill(hBroad, M.hollow, 0.36)
    + fill(hUpperDome, mix(M.hollow, M.hollowD, 0.38), 0.44)
    + fill(hSocketDeep, M.hollowD, 0.46)
    + fill(hLowerWash, mix(M.hollow, M.hollowD, 0.32), 0.40);

  // Almond eye contour along 12-deg lifted axis (width = 0.288 = 0.36 of 0.80 face width!)
  const topPts = [
    [-0.144,  0.002],
    [-0.102, -archH * 0.46],
    [-0.042, -archH * 0.89],
    [ 0.014, -archH],
    [ 0.072, -archH * 0.86],
    [ 0.116, -archH * 0.46],
    [ 0.144,  0.000],
  ];
  const botPts = [
    [ 0.116,  lowH * 0.50],
    [ 0.062,  lowH * 0.88],
    [ 0.000,  lowH],
    [-0.064,  lowH * 0.88],
    [-0.112,  lowH * 0.52],
  ];
  const eyeD = curve([...topPts, ...botPts].map(([u, v]) => FT(u, v)));

  // Large glassy pale-grey iris + thin dark limbal rim + tiny pinpoint pupil
  const ix = sg * lx * 0.048 - 0.003, iy = ly * 0.030 - 0.003;
  const IR = 0.076;
  const ring = (r, dx = 0, dy = 0, n = 18) =>
    curve(Array.from({ length: n }, (_, i) => F(ix + dx + cos((i / n) * TAU) * r, iy + dy + sin((i / n) * TAU) * r)));
  const IC = F(ix, iy);

  const scleraCol = dead > 0.5 ? mix(M.eyeWhite, M.nellSkinS, 0.22) : M.eyeWhite;
  let inn = fill(eyeD, scleraCol);
  // Soft tear-duct corner tint
  inn += fill(curve([[-0.144, 0.002], [-0.118, -0.014], [-0.110, 0.016], [-0.128, 0.022]].map(([u, v]) => FT(u, v))), mix(M.nellLip, M.nellSkinS, 0.62), 0.42);

  // Faint cold glow behind & inside the pale grey iris (completely gone when dead)
  if (X.glow > 0.02 && dead < 0.95) {
    const gid = uid("eg");
    inn += `<radialGradient id="${gid}" gradientUnits="userSpaceOnUse" cx="${r1(IC[0])}" cy="${r1(IC[1])}" r="${r1(IR * 1.45 * k)}">`
      + `<stop offset="0" stop-color="${E.eyeGlow}" stop-opacity="${r1(0.40 * X.glow * (1 - dead))}"/>`
      + `<stop offset="0.65" stop-color="${E.eyeGlow}" stop-opacity="${r1(0.16 * X.glow * (1 - dead))}"/>`
      + `<stop offset="1" stop-color="${E.eyeGlow}" stop-opacity="0"/></radialGradient>`
      + `<circle cx="${r1(IC[0])}" cy="${r1(IC[1])}" r="${r1(IR * 1.45 * k)}" fill="url(#${gid})" style="mix-blend-mode:screen"/>`;
  }

  const irisBase = dead > 0.5 ? mix(M.iris, M.nellSkinS, 0.42) : mix(M.iris, M.irisL, 0.32);
  // Soft dusky slate-grey thin limbal rim (never a harsh black cartoon bullseye!) -> misty pale-grey iris -> luminous ice-grey center
  const limbalCol = dead > 0.5 ? mix(M.eyeShade, M.nellSkinD, 0.35) : mix(M.irisR, M.eyeShade, 0.54);
  inn += fill(ring(IR), limbalCol);
  inn += fill(ring(IR - 0.0052), mix(irisBase, M.eyeShade, 0.20));
  inn += fill(ring(IR * 0.84), irisBase);
  inn += fill(ring(IR * 0.56), M.irisL, 0.62 * (1 - 0.72 * dead));
  inn += fill(curve([
    [-0.044, 0.006], [-0.020, 0.024], [0.020, 0.026], [0.044, 0.006],
    [0.032, 0.042], [0.0, 0.050], [-0.032, 0.042],
  ].map(([u, v]) => F(ix + u, iy + v))), M.irisL, 0.50 * (1 - 0.78 * dead));

  // Soft upper-lid cast shadow across top of eyeball & upper rim of iris (gives deep glassy depth under the heavy upper lash!)
  const shDrop = -archH + 0.032;
  inn += fill(curve([
    [-0.16, -0.13], [0.16, -0.13], [0.16, 0.01],
    [0.09, shDrop * 0.76], [0.014, shDrop], [-0.06, shDrop * 0.76], [-0.16, 0.02],
  ].map(([u, v]) => FT(u, v))), mix(M.eyeShade, INK, 0.24), 0.48);

  // Tiny pinpoint pupil
  const pr = 0.0096 * X.pup;
  inn += fill(ring(pr, 0, 0, 12), dead > 0.5 ? mix(E.pupil, M.eyeShade, 0.38) : E.pupil);
  if (dead < 0.75) {
    const gp = F(ix - 0.013, iy - 0.014);
    inn += `<circle cx="${r1(gp[0])}" cy="${r1(gp[1])}" r="${r1(max(0.65, 0.0028 * k))}" fill="${E.glint}" opacity="${r1(0.62 * (1 - dead))}"/>`;
  }

  // Wet lower-lid tear meniscus
  const tearAmt = clamp(o.tear ?? X.tear ?? 0);
  if (tearAmt > 0.05) {
    inn += swell(botPts.map(([u, v]) => FT(u * 0.92, v - 0.005)), 0.011 * k * tearAmt, E.tear, 0.86);
  }

  const base = clip(eyeD, inn);

  // Heavy upper lash line ending in ONE small clean upturned flick!
  const flickTip = FT(0.180, -0.026, 0.012);
  const lidArchPts = [
    ...topPts.map(([u, v]) => FT(u, v)),
    flickTip,
    FT(0.140, -archH * 0.24 - 0.017),
    FT(0.110, -archH * 0.54 - 0.022),
    FT(0.070, -archH * 0.88 - 0.024),
    FT(0.014, -archH - 0.023),
    FT(-0.044, -archH * 0.89 - 0.019),
    FT(-0.104, -archH * 0.46 - 0.011),
    FT(-0.147, 0.003),
  ];
  let top = fill(curve(lidArchPts), INK);
  // Clean dark lower lash rim (thicker near outer third, tapering delicately to inner corner)
  top += swell([[0.144, 0.000], ...botPts, [-0.144, 0.002]].map(([u, v]) => FT(u, v)), 0.0125 * k, INK, 0.92, 0.72, 0.28);

  // Upper eyelid socket fold crease inside the violet hollow
  const foldH = archH + 0.032;
  top += swell([
    [-0.112, -foldH * 0.44], [-0.044, -foldH * 0.90], [0.024, -foldH], [0.098, -foldH * 0.78], [0.138, -foldH * 0.34],
  ].map(([u, v]) => FT(u, v)), 0.0068 * k, mix(M.hollowD, INK, 0.58), 0.82, 0.16, 0.22);

  // High graceful auburn-ink eyebrow framing the big violet hollow
  const bi = X.browIn, bo = X.browOut, bk = X.browKnit;
  const browPts = [
    [-0.128 + bk, -0.168 + bi],
    [-0.058 + bk * 0.4, -0.198 + bi * 0.55 + bo * 0.2],
    [ 0.024, -0.204 + bo * 0.45],
    [ 0.098, -0.186 + bo * 0.80],
    [ 0.156, -0.148 + bo],
  ].map(([u, v]) => F(u, v));
  top += swell(browPts, 0.0145 * k, mix(M.copD, INK, 0.42), 0.96, 0.58, 0.08);

  return { under, base, top, center: IC };
}

// Full mouth (0.30 of face width = 0.240, mw = 0.120), real sculpted cupid's bow, dark dry red
function drawMouth(V, X, talk, k) {
  const F = V.f, my = 0.318;
  const opn = clamp(X.open + talk * 0.65);
  const mw = X.mw * (1 - 0.07 * opn);
  const lift = X.lift * (1 - 0.45 * opn);
  const hO = opn * 0.082;
  const Q = [-1, -0.78, -0.54, -0.36, -0.22, -0.10, 0, 0.10, 0.22, 0.36, 0.54, 0.78, 1];

  // Real cupid's bow: distinct twin peaks at |q| ~ 0.23 and crisp central philtrum dip at q = 0!
  const upY = (q) => {
    const aq = abs(q);
    const arch = 0.033 * Math.sin(clamp(1 - aq, 0, 1) * PI * 0.62) ** 0.85;
    const notch = 0.014 * exp(-((aq / 0.125) ** 2));
    const cornerLift = lift * (aq ** 1.75);
    return my + 0.002 - arch + notch - cornerLift - hO * 0.26 * (1 - q * q);
  };
  const midY = (q) => {
    const aq = abs(q);
    const wave = 0.004 * cos(aq * PI * 1.4);
    return my + 0.003 + wave - lift * (aq ** 1.65) * 0.92;
  };
  const loY = (q) => {
    const aq = abs(q);
    const full = 0.041 * (1 - aq ** 1.95);
    return my + 0.002 + full - lift * (aq ** 1.7) * 0.68 + hO * 0.78 * (1 - q * q * 0.65);
  };

  const upLip = Q.map((q) => F(q * mw, upY(q)));
  const midLine = Q.map((q) => F(q * mw, midY(q)));
  const loLip = [...Q].reverse().map((q) => F(q * mw, loY(q)));
  const outerD = curve([...upLip, ...loLip.slice(1, -1)]);
  const upperD = curve([...upLip, ...[...midLine].reverse().slice(1, -1)]);

  let s = fill(outerD, M.nellLip) + fill(upperD, mix(M.nellLip, M.nellLipD, 0.62), 0.92);

  // Subtle dry vertical crack lines & soft dry highlights clipped inside full dark-red lips
  let cracks = "";
  const CRACK_Q = [-0.58, -0.36, -0.16, 0.02, 0.20, 0.42, 0.60];
  for (let i = 0; i < CRACK_Q.length; i++) {
    const q = CRACK_Q[i], skew = (hash(i * 3 + 1) - 0.5) * 0.009;
    const y0 = midY(q) + hO * 0.42 + 0.003, y1 = loY(q) - 0.003;
    cracks += line(poly([F(q * mw, y0), F(q * mw + skew * 0.6, lerp(y0, y1, 0.52)), F(q * mw + skew, y1)], false), mix(M.nellLipD, INK, 0.45), max(0.65, 0.0028 * k), 0.62);
  }
  cracks += swell([-0.44, -0.16, 0.14].map((q) => F(q * mw, lerp(midY(q) + hO * 0.4, loY(q), 0.44))), 0.0075 * k, M.nellLipL, 0.52, 0.2, 0.2);
  cracks += swell([0.24, 0.44, 0.62].map((q) => F(q * mw, lerp(midY(q) + hO * 0.4, loY(q), 0.48))), 0.0055 * k, M.nellLipL, 0.44, 0.2, 0.2);
  s += clip(outerD, cracks);

  if (hO > 0.005) {
    const gapePts = [
      ...Q.map((q) => F(q * mw * 0.90, midY(q) - hO * 0.24 * (1 - q * q))),
      ...[...Q].reverse().slice(1, -1).map((q) => F(q * mw * 0.84, midY(q) + hO * 0.68 * (1 - q * q * 0.75))),
    ];
    const gapeD = curve(gapePts);
    let gIn = "";
    if (hO > 0.014) {
      const teethD = curve([-0.54, -0.22, 0, 0.22, 0.54].map((q) => F(q * mw, midY(q) - hO * 0.34)).concat([0.50, 0.18, 0, -0.18, -0.50].map((q) => F(q * mw, midY(q) - hO * 0.02))));
      gIn += fill(teethD, mix(M.eyeWhite, M.nellSkinS, 0.24), 0.84);
    }
    s += fill(gapeD, E.void) + clip(gapeD, gIn) + line(gapeD, INK, max(0.95, 0.0048 * k), 0.88);
  } else {
    s += swell(midLine, max(1.1, 0.0085 * k), mix(M.nellLipD, INK, 0.68), 0.95, 0.22, 0.22);
  }

  // Delicate lip outline & soft upturned corner accents
  s += line(outerD, mix(M.nellLipD, INK, 0.55), max(0.85, 0.0042 * k), 0.72);
  for (const g of [-1, 1]) {
    s += swell([F(g * mw * 0.95, upY(g) - 0.004), F(g * (mw + 0.010), upY(g) + 0.001), F(g * mw * 0.97, upY(g) + 0.008)], 0.0052 * k, mix(M.nellLipD, INK, 0.55), 0.82);
  }
  // Soft chin-cleft shadow under lower lip
  s += fill(curve([F(-0.044, my + 0.050 + hO * 0.7), F(0, my + 0.045 + hO * 0.7), F(0.044, my + 0.050 + hO * 0.7), F(0.022, my + 0.066 + hO * 0.7), F(-0.022, my + 0.066 + hO * 0.7)]), M.nellSkinS, 0.36);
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

// ---- 48 COMBED S-WAVE COPPER LOCKS (36 wide parallel ribbon waves + 12 delicate tapered wisps)
// Stage A: starts at ONE crown parting line and hugs a super-elliptical 3D cranial dome (broad rounded forehead arch, zero herringbone parting teeth, zero square M-corners!).
// Stage B: flows into room gravity at ~1.75 face widths across the cheeks in 3 rhythmic combed-water S-wave crests, breaking into curling tips only in the last quarter and ending 1 hand below the chin.
const NELL_LOCKS = [];
{
  const N_SIDE = 18; // 18 main locks per side (reaching 179 deg center-nape so behind tilted chin & upside-down center are 100% dense!)
  const TONE_SEQ = [3, 2, 4, 2, 3, 1, 3, 2, 4, 2, 3, 1, 2, 3, 1, 2, 1, 2];
  let idx = 0;
  for (const sg of [-1, 1]) {
    const sidePh = sg < 0 ? -0.45 : -0.15;
    for (let i = 0; i < N_SIDE; i++) {
      const q = i / (N_SIDE - 1); // 0 = front brow hairline -> 1 = center-back nape (179 deg)
      const gentleCross = (i % 8 === 6) ? (sg * 0.22) : 0;
      const azExit = lerp(58, 179, q) + (i % 8 === 6 ? 3.0 : 0);
      const ph = sidePh + i * 0.13 + gentleCross;
      const tier = i === 0 ? 0.85 : i === 1 ? 0.93 : 1.0;
      // Center-back locks slightly fuller drop so tilted-head under-chin & upside-down flame-curtain are rich and complete!
      const drop = tier * lerp(1.04, 1.15, sin(q * PI * 0.72 + 0.15)) + (i % 3 === 1 ? 0.03 : -0.02);
      const w = lerp(0.106, 0.134, sm(0, 0.35, q)) * (i === 0 ? 0.92 : 1.0);
      const bellDeg = lerp(18, 23, sin(clamp(q * 1.35 + 0.15, 0, 1) * PI)) * (1 - 0.50 * sm(0.58, 1.0, q));
      const curlMag = (i % 4 === 1 ? -14 : (18 + 4 * (i % 3)));
      NELL_LOCKS.push({
        id: idx++, sg, slot: i, q, thin: false,
        azExit,
        drop,
        w,
        bellDeg,
        waveDeg: lerp(32, 36, sin(q * PI * 0.75 + 0.2)),
        bends: 3.65,
        ph,
        crossDeg: gentleCross * 9,
        curlMag,
        tone: TONE_SEQ[i],
        wet: 0.35 + 0.65 * hash(200 + idx * 11),
        lag: 0.04 + 0.22 * q + 0.03 * (i % 3),
        frontLayer: i <= 6,
        outerRim: i <= 6,
        veilLock: i <= 6,
      });
    }
    // 6 fine tapered single-strand wisps per side tucked cleanly inside the silhouette envelope (zero stray thorns!)
    for (let j = 0; j < 6; j++) {
      const q = 0.06 + 0.76 * (j / 5);
      const azExit = lerp(60, 154, q);
      NELL_LOCKS.push({
        id: idx++, sg, slot: j, q, thin: true,
        azExit,
        drop: (j === 0 ? 0.88 : 1.02) + 0.08 * hash(700 + idx * 7),
        w: 0.016 + 0.007 * (j % 2),
        bellDeg: 16 * (1 - 0.48 * q),
        waveDeg: 31,
        bends: 3.65,
        ph: sidePh + (q * 17) * 0.13 + (j % 2 ? 0.12 : -0.08),
        crossDeg: (j % 3 === 1 ? 4 : -3) * sg,
        curlMag: j % 2 ? -15 : 19,
        tone: j % 2 === 0 ? 4 : 3,
        wet: 0.82,
        lag: 0.08 + 0.22 * q,
        frontLayer: j <= 3,
        outerRim: false,
        veilLock: j <= 3,
      });
    }
  }
}

const angLerp = (a, b, u) => {
  const d = ((b - a + PI * 3) % TAU) - PI;
  return a + d * u;
};

function buildHair(V, o, gVec, litSide, rimCol) {
  const { x, y, k } = V;
  const t = o.t ?? 0;
  const tones = [M.copD, M.copS, M.cop, M.copB, M.copL];
  const gathered = clamp(o.gathered ?? 0);
  const hairLen = (o.hairLen ?? 1.0) * (1 - 0.36 * gathered);
  const hairOver = clamp(o.hairOver ?? 0);
  const floorY = o.floorY ?? null;
  const swingLag = o.hairLag ?? 0;
  const gx = gVec[0], gy = gVec[1];
  const lx = gy, ly = -gx; // lateral axis perpendicular to room gravity (+right when g=[0,1])
  const gAng = atan2(gy, gx);

  const lwOuter = clamp(0.0180 * k, 2.7, 12.0); // THICK outline of the whole hair silhouette
  const lwInner = clamp(0.0048 * k, 0.90, 3.3); // THIN line between neighbour locks
  const lwFine  = clamp(0.0030 * k, 0.65, 2.1); // FINE darker strand lines following each lock
  const inkHair = mix(INK, M.copD, 0.16);
  const sepCol  = mix(INK, M.copD, 0.30);
  const moodName = GR.moodNow().a;
  const coldRimActive = (o.light?.a ?? 0.9) > 0.52 && (moodName === "tv" || moodName === "kitchen" || moodName === "road");

  const crownTop = V.scr(0, -0.5), chinBot = V.scr(0, 0.5);
  const headDownDot = ((chinBot[0] - crownTop[0]) * gx + (chinBot[1] - crownTop[1]) * gy) / max(1, k);
  const invAmt = sm(0.15, -0.75, headDownDot);

  // Asymmetric crown parting (+1 = slightly right of center as in target-nell-face; -1 in shot 1)
  const partSide = o.partSide ?? 1;

  // Super-elliptical 3D cranial arc from crown parting line (u=0) to scalp perimeter departure (u=1):
  // - Broad flat-topped oval forehead arch across x=-0.18..+0.18 (cu = cos(ang)^1.35, zero V-peak!)
  // - Heavy side (-partSide) overlaps smoothly over the parting crease (zero herringbone zipper teeth!)
  const scalpArc3 = (L) => {
    const q = L.q;
    const heavy = L.sg === -partSide ? 1 : 0;
    const xPart = partSide * 0.056 * (1 - 0.88 * q) + 0.008 * sin(q * 3.8) - L.sg * (heavy ? 0.022 : 0.006);
    const topY = lerp(-0.416 - 0.014 * heavy, -0.558 - 0.018 * heavy, sm(0.0, 0.34, q)) + 0.075 * sm(0.55, 1.0, q) + invAmt * 0.135 * sm(0.0, 0.42, q);
    const z0 = lerp(0.292, -0.320, q);

    const az = L.azExit * L.sg * D;
    const endRx = lerp(0.420, 0.495, sm(0.0, 0.32, q));
    const endX = sin(az) * endRx;
    const endY = lerp(-0.12, 0.05, q) - invAmt * 0.24 * (1 - 0.5 * q);
    const endZ = cos(az) * (cos(az) > 0 ? 0.295 : 0.430);

    return [0, 0.16, 0.40, 0.70, 1.0].map((u) => {
      const ang = u * PI * 0.5;
      const su = sin(ang) ** 0.74;
      const cu = cos(ang) ** 1.58;
      const cw = 0.013 * sin(u * PI * 1.45 + L.ph) * sm(0.05, 0.38, u);
      const X = lerp(xPart, endX, su) + L.sg * cw * 0.45;
      const Y = endY + (topY - endY) * cu + cw;
      const Z = lerp(z0, endZ, u * u * (3 - 2 * u));
      return V.p([X, Y, Z]);
    });
  };

  const backLocks = [], frontLocks = [], overFaceLocks = [];

  for (const L of NELL_LOCKS) {
    const scPts = scalpArc3(L);
    const pScalp = scPts[4], pPrev = scPts[3];
    const z = pScalp[2];
    const zRoot = V.p([0, -0.45, lerp(0.292, -0.320, L.q)])[2];
    const zSort = lerp(z, zRoot, invAmt * 0.88);
    const frontHem = V.c >= -0.25
      ? ((invAmt > 0.55 ? L.slot <= 1 : L.frontLayer) && z > -0.11)
      : (z > 0.02);
    const relGrav0 = ((pScalp[0] - x) * gx + (pScalp[1] - y) * gy) / k;
    const isVeil = hairOver > 0.02 && L.veilLock && relGrav0 < 0.16;
    const partStrength = isVeil ? (1 - hairOver * 0.96) : 1.0;

    const latSpread = sin(L.azExit * D);
    const probeLat = ((pScalp[0] - x) * lx + (pScalp[1] - y) * ly) / k;
    const sideSign = (z > 0.10 && abs(V.s) > 0.55)
      ? -sign(V.s)
      : (abs(probeLat) > 0.04 ? sign(probeLat) : (L.sg * (V.c >= -0.1 ? 1 : -1)));

    let exitAng = atan2(pScalp[1] - pPrev[1], pScalp[0] - pPrev[0]);
    const maxUpDeg = lerp(65, 16, invAmt);
    const dFromG = ((exitAng - gAng + PI * 3) % TAU) - PI;
    if (abs(dFromG) > maxUpDeg * D) exitAng = gAng + sign(dFromG || sideSign) * maxUpDeg * D;

    const P = scPts.map((p) => [p[0], p[1]]);
    const NF = 11;
    // When upside-down, center locks cascade longer into a lush flame-tapered curtain (~1.42 * k below inverted crown, matching s1-nell!)
    const invFlame = 1 + invAmt * (0.34 + 0.28 * (1 - latSpread));
    const freeLen = L.drop * invFlame * hairLen * k;
    const ds = freeLen / NF;

    const lagAng = clamp(swingLag, -1.35, 1.35) * (0.45 + 0.75 * L.lag * 3) * 18 * D;
    const driftAng = sin(t * (0.85 + 0.18 * L.tone) - L.lag * 8.5 + L.ph) * 2.2 * D;

    const outHead = V.scr(L.sg, 0, 0);
    const hOutAng = atan2(outHead[1] - y, outHead[0] - x);

    let curX = pScalp[0], curY = pScalp[1];
    for (let i = 1; i <= NF; i++) {
      const u = i / NF;
      const bellProfile = cos(u * PI * 0.62);
      const bellNow = L.bellDeg * latSpread * D * bellProfile * (1 - 0.60 * gathered) * (1 - 0.64 * invAmt) * partStrength;
      const templeTarget = angLerp(hOutAng, gAng - sideSign * 22 * D, 0.58);
      const gravTarget = gAng - sideSign * bellNow;
      const alignRate = lerp(0.36, 0.16, invAmt);
      let theta = angLerp(angLerp(exitAng, templeTarget, sm(0.0, 0.18, u) * (1 - invAmt * 0.85)), gravTarget, sm(0.02, alignRate, u));

      // Smooth ramp sm(0.0, 0.30, u) prevents sharp step-1 curvature kinks or tube() bowtie loops!
      const waveEnv = sm(0.0, 0.30, u) * (1 - 0.08 * sm(0.88, 1.0, u));
      const sWaveAng = L.waveDeg * (0.45 + 0.55 * latSpread) * D * cos(u * L.bends * PI + L.ph) * waveEnv;
      const crossAng = L.crossDeg * D * sin(u * PI);
      const curlDir = sideSign * L.curlMag * (0.45 + 0.55 * latSpread) * (1 - 0.35 * invAmt);
      const tipCurlAng = curlDir * D * (sm(0.76, 1.0, u) ** 1.4);

      theta += -(sWaveAng + crossAng) + tipCurlAng - (lagAng + driftAng) * u;

      if (floorY != null) {
        const distToFloor = (floorY - 0.04 * k - curY) / max(1, 0.24 * k);
        if (distToFloor < 1) {
          const poolU = sm(1, -0.2, distToFloor);
          const spreadDir = isVeil && hairOver > 0.45 ? (L.id % 2 ? 1 : -1) : sideSign;
          const rugAng = gAng - spreadDir * 66 * D + sin(u * 6.2 + L.ph) * 18 * D;
          theta = angLerp(theta, rugAng, poolU);
        }
      }

      const floorDamp = floorY != null ? (1 - 0.54 * sm(1, -0.2, (floorY - 0.04 * k - curY) / max(1, 0.24 * k))) : 1;
      let nx = curX + cos(theta) * ds * floorDamp;
      let ny = curY + sin(theta) * ds * floorDamp;

      if (V.c > -0.25 && partStrength > 0.05 && (frontHem || z > -0.14)) {
        const fx = (nx - x) / k, fy = (ny - y) / k;
        const hLocX = fx * V.cr + fy * V.sr;
        const hLocY = -fx * V.sr + fy * V.cr;
        const rad = hypot(hLocX / 0.414, (hLocY - 0.044) / 0.456);
        if (rad < 1.016) {
          // Push strictly outward along room-horizontal lateral axis (lx, ly) so sideways-hanging locks never kick upward against gravity!
          const push = (1.016 - rad) * 0.42 * k * partStrength;
          nx += lx * sideSign * push;
          ny += ly * sideSign * push;
        }
      }

      if (gathered > 0.05) {
        const maxDown = lerp(0.46, 0.38, u);
        const hDown = ((nx - x) * gx + (ny - y) * gy) / k;
        if (hDown > maxDown) {
          const over = hDown - maxDown;
          nx -= gx * over * 0.96 * gathered * k;
          ny -= gy * over * 0.96 * gathered * k;
        }
      }

      P.push([nx, ny]);
      curX = nx; curY = ny;
    }

    const NP = P.length;
    const heavySide = L.sg === -partSide ? 1 : 0;
    const W = P.map((_, i) => {
      const s = i / (NP - 1);
      if (L.thin) {
        return L.w * k * 0.5 * sm(0.0, 0.16, s) * (1 - 0.94 * sm(0.55, 1.0, s));
      }
      const rootTaper = (heavySide ? 0.18 : 0.04) + (heavySide ? 0.82 : 0.96) * sm(0.0, 0.16, s);
      const bodyFull  = 1.0 + 0.18 * sin(clamp((s - 0.08) / 0.68, 0, 1) * PI);
      const tipTaper  = 1 - 0.95 * (sm(0.75, 1.0, s) ** 1.15);
      return L.w * k * 0.5 * rootTaper * bodyFull * tipTaper;
    });

    const item = { L, P, W, z: zSort, sideSign };
    if (isVeil && hairOver > 0.06) {
      overFaceLocks.push(item);
    } else if (frontHem) {
      frontLocks.push(item);
    } else {
      backLocks.push(item);
    }
  }

  // Build thick-outlined hair-mass silhouette from the union of each main lock's upper-72% ribbon (P[0..11]):
  // - Follows every lock's true 3D path around the skull at ALL yaws (0, -78 side profile, 180 back, upside-down, floor) — NEVER bridges across the face!
  // - Stops at idx=11 before the bottom quarter's separated curling tips, so tips stay delicate and NEVER get double-stroked into black claws!
  const buildUpperMass = (list) => {
    let d = "";
    for (const q of list) {
      if (q.L.thin) continue;
      const nUp = min(q.P.length, 12);
      const subP = q.P.slice(0, nUp);
      const subW = q.W.slice(0, nUp).map((w, i) => (i === nUp - 1 ? w * 0.55 : w * 0.94));
      d += curve(tube(subP, subW, 0.16, 0.35));
    }
    return d;
  };

  const paintGroup = (list, isBack) => {
    if (!list.length) return "";
    const sorted = [...list].sort((a, b) =>
      (a.z - b.z)
      + (a.L.sg === -partSide ? 0.025 : 0) - (b.L.sg === -partSide ? 0.025 : 0)
      + (a.L.thin ? 0.06 : 0) - (b.L.thin ? 0.06 : 0)
    );

    let massSil = buildUpperMass(sorted);
    if (!isBack && V.c > -0.3) {
      const crCap = [
        V.f(-0.37, -0.13, 0.01), V.f(-0.29, -0.30, 0.02), V.f(-0.16, -0.402, 0.02),
        V.f(0.00, -0.415, 0.02), V.f(0.16, -0.402, 0.02), V.f(0.29, -0.30, 0.02),
        V.f(0.37, -0.13, 0.01), V.p([0.36, -0.36, 0.06]), V.p([0.19, -0.51, 0.08]),
        V.p([0.00, -0.54, 0.10]), V.p([-0.19, -0.51, 0.08]), V.p([-0.36, -0.36, 0.06]),
      ];
      massSil = curve(crCap) + massSil;
    }
    for (const q of sorted) {
      const tPts = tube(q.P, q.W, q.L.sg === -partSide && !q.L.thin ? 0.22 : 0.0, 0.40);
      q.d = curve(tPts);
      // Extract left & right longitudinal edges from idx=2 around the tip to idx=2 (skipping root cap P[0] so zero transverse ticks appear on the crown parting!)
      const nSide = q.P.length;
      const hasCapA = q.L.sg === -partSide && !q.L.thin ? 1 : 0;
      const edgePts = tPts.slice(hasCapA + 2, tPts.length - 2);
      q.edgeD = edgePts.length > 3 ? curve(edgePts, false) : "";
    }

    // Thick outer silhouette outline around the unified hair mass (never double-stroking separated curling tips into black claws!)
    let out = massSil
      ? `<path d="${massSil}" fill="${M.copS}" stroke="${inkHair}" stroke-width="${r1(lwOuter * 1.95)}" stroke-linejoin="round" stroke-linecap="round" paint-order="stroke"/>`
      : "";

    const litDir = litSide || -1;
    const offLine = (P, W, frac, i0, i1) => P.slice(i0, i1).map((p, idx, A) => {
      const a = A[max(0, idx - 1)], b = A[min(A.length - 1, idx + 1)];
      const dx = b[0] - a[0], dy = b[1] - a[1], l = hypot(dx, dy) || 1;
      const w = W[i0 + idx] * frac;
      return [p[0] - (dy / l) * w, p[1] + (dx / l) * w];
    });

    for (const q of sorted) {
      const { L, P, W, d, sideSign } = q;
      let baseCol = tones[L.tone];
      if (isBack && V.c > -0.3 && L.q > 0.45) baseCol = mix(baseCol, M.copD, 0.16);
      const unlit = litSide && sideSign === -litSide ? 0.18 : 0;
      if (unlit) baseCol = mix(baseCol, M.copD, unlit);

      if (L.thin) {
        out += `<path d="${d}" fill="${baseCol}"/>` + (q.edgeD ? line(q.edgeD, sepCol, lwFine * 1.05) : "");
        continue;
      }

      const lockStroke = L.outerRim ? clamp(0.0068 * k, 1.2, 4.2) : lwInner;
      out += `<path d="${d}" fill="${baseCol}"/>` + (q.edgeD ? line(q.edgeD, sepCol, lockStroke) : "");

      const NP = P.length;
      let lockIn = "";
      lockIn += swell(offLine(P, W, -0.34 * litDir, 1, NP - 1), max(1.4, 0.018 * k), mix(M.copD, M.copS, 0.35), 0.55, 0.15, 0.15);
      if (!isBack || V.c < -0.3 || L.tone >= 2) {
        const sheenCol = L.tone >= 3 ? mix(M.copL, M.copWet, 0.32) : M.copL;
        lockIn += swell(offLine(P, W, 0.32 * litDir, 1, 7), max(1.3, 0.016 * k), sheenCol, 0.74, 0.20, 0.25);
        lockIn += swell(offLine(P, W, 0.28 * litDir, 7, NP - 1), max(1.2, 0.014 * k), sheenCol, 0.68, 0.25, 0.15);
      }
      lockIn += line(curve(offLine(P, W, -0.22 * litDir, 1, NP - 1), false), mix(M.copD, INK, 0.34), lwFine, 0.70);
      lockIn += line(curve(offLine(P, W,  0.14 * litDir, 2, NP - 2), false), mix(M.copS, M.copD, 0.58), lwFine * 0.92, 0.56);

      if (coldRimActive && sideSign === litDir && (L.outerRim || !isBack) && L.wet > 0.38) {
        lockIn += line(curve(offLine(P, W, 0.78 * litDir, NP - 5, NP), false), rimCol, max(1.1, 0.0072 * k), 0.88);
      }

      out += clip(d, lockIn);
    }

    if (!isBack && V.c > -0.35) {
      const partPts = [0, 0.18, 0.36, 0.56].map((q) => {
        const xP = partSide * 0.055 * (1 - 0.88 * q) + 0.008 * sin(q * 3.8);
        const yP = lerp(-0.418, -0.556, sm(0.0, 0.34, q)) + 0.075 * sm(0.55, 1.0, q);
        const zP = lerp(0.292, -0.14, q);
        return V.p([xP, yP, zP]);
      }).filter((p) => p[2] > -0.05);
      if (partPts.length >= 2) {
        out += swell(partPts, 0.0095 * k, mix(M.copD, INK, 0.45), 0.56, 0.25, 0.18);
      }
    }

    return out;
  };

  return {
    back: paintGroup(backLocks, true),
    crown: "",
    front: paintGroup(frontLocks, false),
    overFace: paintGroup(overFaceLocks, false),
  };
}

// Real translucent layered tulle bridal veil with angular wet pleats, gossamer mesh & jagged torn wet bottom edge dripping rain (k8-road-v2!)
function drawBridalVeil(V, gVec, k, t = 0) {
  const gx = gVec[0], gy = gVec[1], lx = gy, ly = -gx;
  const cr = V.p([0, -0.55, -0.02]);
  const Lf = V.p([-0.42, -0.28, 0.04]), Rt = V.p([0.42, -0.28, 0.04]);
  const drop = 1.44 * k, sw = sin(t * 1.3) * 0.012 * k;
  const P = (lat, dn) => [cr[0] + lx * lat * k + gx * dn * k, cr[1] + ly * lat * k + gy * dn * k];

  // Back sheer tulle drape with jagged, tattered wet torn edge (NEVER a smooth grey oval!)
  const tornBottom = [];
  const N_TEETH = 17;
  for (let i = 0; i <= N_TEETH; i++) {
    const u = i / N_TEETH;
    const lat = lerp(0.84, -0.88, u) + (sw / k);
    const tooth = (i % 2 === 0 ? 0.16 : -0.09) + (hash(i * 7 + 3) - 0.5) * 0.12;
    const arch = 1.24 + 0.22 * sin(u * PI) + tooth;
    tornBottom.push(P(lat, arch));
  }
  const backTullePts = [
    [Lf[0] - lx * 0.10 * k, Lf[1] - ly * 0.10 * k],
    P(-0.34, -0.03),
    P( 0.00, -0.07),
    P( 0.34, -0.03),
    [Rt[0] + lx * 0.10 * k, Rt[1] + ly * 0.10 * k],
    P( 0.68, 0.52),
    ...tornBottom,
    P(-0.72, 0.54),
  ];
  const vd = poly(backTullePts);

  // Overlapping angular wet tulle folds, gossamer tulle mesh hatch & wet headlight rim lines
  let folds = "";
  const FOLD_X = [-0.62, -0.44, -0.24, -0.05, 0.14, 0.36, 0.58];
  for (let i = 0; i < FOLD_X.length; i++) {
    const fx = FOLD_X[i];
    const p0 = P(fx * 0.42, 0.02);
    const p1 = P(fx * 0.78, 0.64);
    const p2 = P(fx * 1.02, 1.32 + (i % 2 ? 0.12 : -0.06));
    const p2b = P(fx * 1.02 + 0.09, 1.26);
    folds += fill(poly([p0, p1, p2, p2b]), i % 2 ? M.satinL : M.veilS, i % 2 ? 0.22 : 0.20);
    folds += line(poly([p0, p1, p2], false), E.rimRoad, max(0.8, 0.0042 * k), i % 2 ? 0.58 : 0.32);
  }
  // Fine gossamer tulle netting lines
  let mesh = "";
  for (let i = 0; i < 14; i++) {
    const u = i / 13;
    const a = P(lerp(-0.72, 0.66, u), 0.15), b = P(lerp(-0.84, 0.78, u) + 0.10, 1.30);
    const c = P(-0.78, lerp(0.18, 1.28, u)), d = P(0.76, lerp(0.24, 1.34, u));
    mesh += `M${r1(a[0])} ${r1(a[1])}L${r1(b[0])} ${r1(b[1])}M${r1(c[0])} ${r1(c[1])}L${r1(d[0])} ${r1(d[1])}`;
  }
  folds += `<path d="${mesh}" stroke="${M.satinL}" stroke-width="${r1(max(0.55, 0.0022 * k))}" opacity=".16"/>`;

  // Raindrops hanging & dripping from the torn jagged tulle points
  let drops = "";
  for (let i = 0; i <= N_TEETH; i += 2) {
    const tp = tornBottom[i];
    const dr = max(1.2, (0.010 + 0.006 * hash(i * 11)) * k);
    const dy = (0.03 + 0.07 * ((t * 1.4 + hash(i * 5)) % 1)) * k;
    const dp = [tp[0] + gx * dy, tp[1] + gy * dy];
    drops += line(poly([tp, dp], false), E.rain, max(0.8, 0.0035 * k), 0.65)
      + `<circle cx="${r1(dp[0])}" cy="${r1(dp[1])}" r="${r1(dr)}" fill="${E.rimRoad}" opacity=".75"/>`;
  }

  // Front sheer side-wings of tulle draping lightly past her temples (like k8-road-v2!) + delicate white bridal comb trim (ZERO green!)
  let frontVeil = "";
  if (V.c > -0.4) {
    for (const sg of [-1, 1]) {
      const wPts = [
        P(sg * 0.12, -0.04),
        P(sg * 0.44,  0.04),
        P(sg * 0.68,  0.42),
        P(sg * 0.82,  0.96),
        P(sg * 0.72,  0.84),
        P(sg * 0.64,  1.04),
        P(sg * 0.54,  0.86),
        P(sg * 0.46,  0.44),
        P(sg * 0.34,  0.08),
      ];
      const wd = poly(wPts);
      frontVeil += fill(wd, M.satinL, 0.20)
        + line(wd, E.rimRoad, max(0.9, 0.0045 * k), 0.62)
        + line(poly([wPts[1], wPts[3]], false), M.satinL, max(0.8, 0.0038 * k), 0.45);
    }
    // Delicate soaked pearl/wax-blossom comb across upper crown (ZERO green leaves!)
    const bandPts = [-0.28, -0.14, 0, 0.14, 0.28].map((u) => P(u, -0.03 + abs(u) * 0.14));
    frontVeil += swell(bandPts, 0.016 * k, M.satinL, 0.82);
    for (const u of [-0.22, -0.08, 0.08, 0.22]) {
      const bp = P(u, -0.03 + abs(u) * 0.14);
      frontVeil += `<circle cx="${r1(bp[0])}" cy="${r1(bp[1])}" r="${r1(max(1.2, 0.014 * k))}" fill="${M.satinL}" stroke="${INK}" stroke-width="${r1(max(0.8, 0.0035 * k))}"/>`;
    }
  }

  return {
    back: fill(vd, M.veil, 0.24) + clip(vd, folds) + line(vd, E.rimRoad, max(1.0, 0.0052 * k), 0.64) + drops,
    front: frontVeil,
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
  // Default half-shadow strength = half (0.50), soft hand-cut blue-violet shadow on side away from lamp, never bisecting nose/chin!
  const halfAmt = o.halfShadow ?? (GR.moodNow().a === "morning" ? 0.30 : GR.moodNow().a === "dinner" ? 0.42 : 0.50);

  const hair = buildHair(V, o, gVec, litRoomSide, rimCol);
  const veil = o.wear === "wedding" ? drawBridalVeil(V, gVec, k, o.t) : { back: "", front: "" };

  // Underside / chin-end cut of detached head (thin dark cut edge right at the chin tip when upside down so the ribbon visibly comes out of it!)
  const rollNorm = ((V.roll % 360) + 540) % 360 - 180;
  const invCut = abs(rollNorm) > 105;
  let underCut = "", chinCutOver = "";
  let cutAnchor = V.p([0, 0.45, -0.04]);
  if (o.showCutUnder && V.c > -0.8) {
    const jc = invCut ? V.p([0, 0.500, 0.02]) : V.p([0, 0.485, -0.04]);
    cutAnchor = jc;
    const rx = (invCut ? 0.112 : 0.116) * k, ry = (invCut ? 0.026 : 0.044) * k;
    const elPts = Array.from({ length: 14 }, (_, i) => {
      const a = (i / 14) * TAU;
      return [jc[0] + (cos(a) * rx * V.cr - sin(a) * ry * V.sr), jc[1] + (cos(a) * rx * V.sr + sin(a) * ry * V.cr)];
    });
    const cutSvg = blob(curve(elPts), M.cutSkin, lw * 0.68)
      + fill(curve(elPts.map((p) => l2(jc, p, 0.88))), M.cutEdge)
      + fill(curve(elPts.map((p) => l2(jc, p, 0.70))), M.cutVoid);
    if (invCut) chinCutOver = cutSvg;
    else underCut = cutSvg;
  }

  // Sculpted ears peeking softly beneath side waves (real feminine proportions as in target-nell-face)
  let ears = "";
  if (V.c > -0.55) {
    for (const sg of [-1, 1]) {
      const eVis = clamp(0.60 + sg * -V.s * 1.35);
      if (eVis < 0.12) continue;
      const e0 = V.p([sg * 0.402, 0.092, -0.02]);
      const ew = 0.072 * k * eVis, eh = 0.165 * k;
      const ep = (u, v) => [e0[0] + (sg * u * ew * V.cr - v * eh * V.sr), e0[1] + (sg * u * ew * V.sr + v * eh * V.cr)];
      const ed = curve([ep(-0.15, -0.52), ep(0.76, -0.58), ep(1.02, -0.12), ep(0.84, 0.42), ep(0.30, 0.62), ep(-0.22, 0.46)]);
      const eCol = sg === shSide ? mix(M.nellSkin, M.nellSkinS, 0.42) : mix(M.nellSkin, M.nellSkinS, 0.14);
      ears += blob(ed, eCol, lw * 0.80)
        + swell([ep(0.42, -0.34), ep(0.56, 0.02), ep(0.30, 0.32)], 0.013 * k, M.nellSkinD, 0.72)
        + fill(curve([ep(0.18, -0.22), ep(0.46, -0.12), ep(0.42, 0.24), ep(0.14, 0.18)]), M.nellSkinS, 0.55);
    }
  }

  const ol = V.outline(0);
  const faceD = curve(ol);
  const seeFace = V.c > -0.45;

  let inner = "";
  if (seeFace) {
    const F = V.f;
    const litS = -shSide;

    // 1. Soft hairline shadow & porcelain highlight planes on cold milk-violet skin
    inner += fill(curve([
      [-0.40, -0.02], [-0.36, -0.18], [-0.26, -0.31], [-0.12, -0.39], [0.02, -0.40],
      [ 0.15, -0.38], [ 0.27, -0.30], [ 0.36, -0.17], [ 0.40, -0.02],
      [ 0.46, -0.28], [ 0.38, -0.52], [ 0.00, -0.56], [-0.38, -0.52], [-0.46, -0.28],
    ].map(([u, v]) => F(u, v))), M.nellSkinS, 0.38);

    // Luminous porcelain highlights on lit full cheek, brow & small round chin
    inner += fill(curve([
      [0.09 * litS, 0.09], [0.19 * litS, 0.07], [0.32 * litS, 0.09],
      [0.34 * litS, 0.18], [0.23 * litS, 0.23], [0.12 * litS, 0.19],
    ].map(([u, v]) => F(u, v))), M.nellSkinL, 0.52);
    inner += fill(curve([
      [-0.04, -0.32], [0.16 * litS, -0.33], [0.23 * litS, -0.24], [0.07 * litS, -0.22], [-0.05, -0.24],
    ].map(([u, v]) => F(u, v))), M.nellSkinL, 0.38);
    inner += fill(curve([
      [-0.03, 0.42], [0.07 * litS, 0.41], [0.09 * litS, 0.475], [0.01 * litS, 0.495], [-0.04, 0.475],
    ].map(([u, v]) => F(u, v))), M.nellSkinL, 0.46);

    // Soft breath of rose-violet blush/contour on full cheeks (as in target-nell-face & target-nell-shot1)
    for (const g of [-1, 1]) {
      inner += fill(curve([
        [g * 0.16, 0.11], [g * 0.31, 0.09], [g * 0.37, 0.18],
        [g * 0.31, 0.28], [g * 0.18, 0.25], [g * 0.14, 0.17],
      ].map(([u, v]) => F(u, v))), mix(M.hollow, M.nellSkinS, 0.55), 0.18);
    }

    // 2. Fine dark veins at temples and creeping up the jaw from the cut
    inner += drawFaceVeins(V, k);

    // 3. Big violet hollows above eyes up to brows + fear/grief worry creases
    const eL = drawEye(V, -1, X, o);
    const eR = drawEye(V,  1, X, o);
    inner += eL.under + eR.under;
    if ((X.furrow ?? 0) > 0.05) {
      inner += swell([F(-0.028, -0.165), F(-0.022, -0.215), F(-0.015, -0.255)], 0.0062 * k, mix(M.hollowD, INK, 0.4), 0.68 * X.furrow);
      inner += swell([F( 0.028, -0.165), F( 0.022, -0.215), F( 0.015, -0.255)], 0.0062 * k, mix(M.hollowD, INK, 0.4), 0.68 * X.furrow);
    }

    // 4. Delicate subtle nose (two small dark nostrils + whisper-soft tip shadow, just like target-nell-shot1 & target-nell-face!)
    if (V.c > -0.1) {
      const nz = (u, v, h) => V.p([u, v, 0.288 + h]);
      const profileAmt = sm(0.28, 0.82, abs(V.s));
      inner += fill(curve([
        nz(-0.024, 0.192, 0.04), nz(0, 0.186, 0.075), nz(0.026, 0.192, 0.04),
        F(0.022 * shSide, 0.218), F(-0.012 * litS, 0.208),
      ]), M.nellSkinS, 0.32);
      if (profileAmt > 0.05) {
        const ns = V.s >= 0 ? 1 : -1;
        inner += swell([nz(0.010 * ns, 0.07, 0.03), nz(0, 0.14, 0.065), nz(0, 0.184, 0.088), nz(-0.014 * ns, 0.202, 0.05)], 0.0072 * k, mix(M.nellSkinD, INK, 0.42), 0.80 * profileAmt, 0.1, 0.7);
      }
      inner += fill(curve([
        nz(-0.008 * litS, 0.148, 0.072), nz(0.010 * litS, 0.158, 0.080),
        nz(0.008 * litS, 0.184, 0.090), nz(-0.008 * litS, 0.182, 0.084),
      ]), M.nellSkinL, 0.55);
      for (const g of [-1, 1]) {
        inner += fill(curve([
          nz(g * 0.026, 0.190, 0.044), nz(g * 0.014, 0.182, 0.054),
          nz(g * 0.011, 0.192, 0.052), nz(g * 0.021, 0.197, 0.044),
        ]), INK, 0.90);
      }
    }

    // 5. Full dark dry-red lips with real cupid's bow
    inner += drawMouth(V, X, talk, k);

    // 6. ONE soft hand-cut half-shadow on the side away from the lamp:
    //    follows temple -> outer brow -> under far cheekbone -> along far jaw; NEVER cuts through middle of nose or chin!
    //    NOTE: outer return corners MUST use V.scr (outside the face clip), NEVER F(0.52, +-0.52) which snaps to x=0 at the poles!
    if (halfAmt > 0.04) {
      const halfPts = [
        ...[
          [0.20 * shSide, -0.44],
          [0.32 * shSide, -0.26],
          [0.36 * shSide, -0.05],
          [0.24 * shSide,  0.13],
          [0.21 * shSide,  0.25],
          [0.17 * shSide,  0.37],
          [0.10 * shSide,  0.46],
        ].map(([u, v]) => F(u, v)),
        V.scr(0.75 * shSide,  0.65),
        V.scr(0.75 * shSide, -0.65),
      ];
      const jawEdgePts = [
        ...[
          [0.32 * shSide, -0.40],
          [0.39 * shSide, -0.10],
          [0.33 * shSide,  0.15],
          [0.28 * shSide,  0.32],
          [0.20 * shSide,  0.44],
        ].map(([u, v]) => F(u, v)),
        V.scr(0.75 * shSide,  0.65),
        V.scr(0.75 * shSide, -0.65),
      ];
      inner += fill(curve(halfPts), mix(M.nellSkinS, M.nellSkinD, 0.42), 0.56 * halfAmt);
      inner += fill(curve(jawEdgePts), M.nellSkinD, 0.36 * halfAmt);
    }

    // 7. Directional cold blue-white TV / mood rim crescent on the lamp-facing jaw & cheek edge + paper grain
    const B = `M${r1(x - 3 * k)} ${r1(y - 3 * k)}h${r1(6 * k)}v${r1(6 * k)}h${r1(-6 * k)}z`;
    const rdx = -ldx / max(1, hypot(ldx, ldy)) * 0.016 * k;
    const rdy = -ldy / max(1, hypot(ldx, ldy)) * 0.016 * k;
    if (rimA > 0.04) {
      inner += `<path fill-rule="evenodd" d="${B}${curve(ol.map((p) => [p[0] - rdx, p[1] - rdy]))}" fill="${rimCol}" opacity="${r1(0.82 * rimA)}"/>`;
    }
    inner += grainFill(RECT, 0.78);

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

    const skullSvg = underCut + ears + fill(faceD, M.nellSkin) + clip(faceD, inner) + line(faceD, INK, lw) + chinCutOver
      + eL.base + eL.top + eR.base + eR.top + tears;

    const at = {
      head: [x, y],
      crown: V.scr(0, -0.5),
      chin: V.scr(0, V.yj(0.502), 0.10),
      jawBase: cutAnchor,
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
// 3. FLAT EMERALD SILK RIBBON (width = 0.12 * k): thin dark edge, light & dark faces, turn fold, weave lines, loose uneven bow
// ===================================================================
function silkWeaveLines(P0, P1, nx, ny, halfW, k) {
  const dist = hypot(P1[0] - P0[0], P1[1] - P0[1]);
  const nSteps = clamp(Math.round(dist / max(4, 0.032 * k)), 3, 36);
  let dL = "", dD = "";
  for (let i = 1; i < nSteps; i++) {
    const u = i / nSteps;
    const c = l2(P0, P1, u);
    const seg = `M${r1(c[0] - nx * halfW * 0.88)} ${r1(c[1] - ny * halfW * 0.88)}L${r1(c[0] + nx * halfW * 0.88)} ${r1(c[1] + ny * halfW * 0.88)}`;
    if (i % 2) dD += seg; else dL += seg;
  }
  const w = max(0.55, 0.0022 * k);
  return line(dD, M.greenD, w, 0.36) + line(dL, M.greenL, w, 0.28);
}

// Loose, slightly uneven real silk bow with two long flat swallowtail ends (or one short free end when one long band drops to the head!)
function drawSilkBow({ x, y, w, rot = 0, fray = 0.15, t = 0, gVec = [0, 1], tails = "two", tailLen = 1.0 }) {
  const u = w / 100, c = cos(rot * D), s = sin(rot * D);
  const R = ([px, py]) => [x + u * (px * c - py * s), y + u * (px * s + py * c)];
  const lw = clamp(2.3 * u, 1.1, 3.8); // thin dark silk edge (never a chunky metal clip!)
  const sw = sin(t * 1.6 + x * 0.01) * 1.8;
  let out = "";

  // Flat swallowtail ribbon ends: loose & slightly uneven!
  if (tails !== "none") {
    const tailCfgs = tails === "oneRight"
      ? [[1, 0.92 * tailLen, 15]]
      : [[-1, 1.08 * tailLen, -14], [1, 1.18 * tailLen, 17]];
    for (const [g, lenSc, splay] of tailCfgs) {
      const L = 108 * lenSc;
      const bw = 27; // flat band width (~0.115 * k when w = 0.36 * k)
      const dx = g * splay + sw, dy = L;
      const rootIn = R([g * 2, 5]), rootOut = R([g * (2 + bw * 0.72), 3]);
      const tipIn  = [rootIn[0]  + dx * u * 0.75 + gVec[0] * dy * u, rootIn[1]  + dy * u * 0.18 * abs(s) + gVec[1] * dy * u];
      const tipOut = [rootOut[0] + dx * u * 1.05 + gVec[0] * (dy - 6) * u, rootOut[1] + dy * u * 0.18 * abs(s) + gVec[1] * (dy - 6) * u];
      const notchM = [lerp(tipIn[0], tipOut[0], 0.48) - gVec[0] * 14 * u, lerp(tipIn[1], tipOut[1], 0.48) - gVec[1] * 14 * u];
      const midIn = l2(rootIn, tipIn, 0.48), midOut = l2(rootOut, tipOut, 0.48);
      const td = poly([rootIn, midIn, tipIn, notchM, tipOut, midOut, rootOut]);
      const halfSplit = poly([rootIn, midIn, tipIn, notchM, l2(midIn, midOut, 0.52), l2(rootIn, rootOut, 0.52)]);
      out += blob(td, g < 0 ? M.greenS : mix(M.green, M.greenL, 0.24), lw)
        + clip(td,
          fill(halfSplit, g < 0 ? M.green : M.greenS, 0.72)
          + line(poly([l2(rootIn, rootOut, 0.22), l2(tipIn, tipOut, 0.22)], false), M.greenL, max(0.7, 1.3 * u), 0.65)
          + fill(poly([rootIn, rootOut, l2(rootOut, midOut, 0.32), l2(rootIn, midIn, 0.22)]), M.greenD, 0.62)
        );
    }
  }

  // Two loose, slightly asymmetric drooping silk loops (left loop a touch higher/rounder, right loop a touch wider/droopier!)
  const LOOPS = [
    [-1, [[-4, -2], [-22, -16], [-45, -13], [-49, 4], [-39, 20], [-18, 15], [-4, 5]], [[-12, -2], [-30, -5], [-42, 2], [-36, 12], [-18, 9]]],
    [ 1, [[ 4, -1], [ 24, -12], [ 47,  -7], [ 51, 10], [ 39, 24], [ 18, 17], [ 4, 6]], [[ 12,  0], [ 31, -1], [ 43, 7], [ 35, 16], [ 18, 11]]],
  ];
  for (const [g, outer, innerFold] of LOOPS) {
    const lp = curve(outer.map(R));
    const hollow = curve(innerFold.map(R));
    const topCrest = outer.slice(1, 5).map(R);
    out += blob(lp, M.green, lw)
      + clip(lp,
        fill(curve([outer[3], outer[4], outer[5], outer[6], innerFold[0]].map(R)), M.greenS, 0.76)
        + fill(hollow, M.greenD, 0.80)
        + swell(topCrest, 4.4 * u, mix(M.greenL, M.green, 0.25), 0.88)
        + line(curve(topCrest.slice(0, 3), false), M.greenEdge, max(0.7, 1.3 * u), 0.62)
      );
  }

  // Soft pinched silk center knot with diagonal gather fold
  const kd = curve([[-10, -7], [-1, -9], [9, -6], [10, 7], [1, 10], [-9, 7]].map(R));
  out += blob(kd, M.green, lw)
    + clip(kd,
      fill(poly([[-10, 1], [10, -2], [11, 10], [-10, 10]].map(R)), M.greenS, 0.78)
      + line(poly([[-7, 5], [6, -5]].map(R), false), M.greenD, max(0.8, 1.5 * u), 0.75)
      + swell([[-6, -5], [0, -7], [6, -4]].map(R), 3.0 * u, M.greenL, 0.82)
    );

  if (fray > 0.02) {
    const nf = Math.round(3 + 14 * fray);
    let fd = "", fl = "";
    for (let i = 0; i < nf; i++) {
      const side = i % 2 ? 1 : -1;
      const base = R([side * (16 + 28 * hash(i * 3)), -8 + 44 * hash(i * 5 + 1)]);
      const len = (5 + 15 * fray * (0.4 + 0.8 * hash(i * 7))) * u;
      const an = (hash(i * 11) - 0.5) * 2.0 + (side > 0 ? 0.4 : 2.7);
      const seg = `M${r1(base[0])} ${r1(base[1])}q${r1(cos(an) * len * 0.6)} ${r1(sin(an) * len * 0.6)} ${r1(cos(an + 0.3) * len)} ${r1(sin(an + 0.3) * len + 4 * u)}`;
      if (i % 3 === 0) fl += seg; else fd += seg;
    }
    out += line(fd, M.greenS, max(0.65, 1.1 * u), 0.80) + line(fl, M.greenEdge, max(0.65, 0.95 * u), 0.80);
  }
  return out;
}

// Flat silk band (width = 0.12 * k): straight & flat under head weight, bends only from slack;
// distinct light side and dark side, crisp diagonal turn fold where it turns, fine silk weave lines & thin dark ink edge!
function drawSilkStrip(A, B, k, o = {}) {
  const fray = clamp(o.fray ?? 0.15);
  const slack = o.slack ?? 0;
  const gVec = o.gVec ?? [0, 1];
  const w = (o.width ?? 0.120) * k; // 0.12 of head height per FIX-1-NELL #6!
  const halfW = w * 0.5;
  const lw = clamp(0.0072 * k, 1.2, 4.2); // thin dark edge

  const dx = B[0] - A[0], dy = B[1] - A[1], dist = hypot(dx, dy) || 1;
  const ux = dx / dist, uy = dy / dist;
  const nx = -uy, ny = ux;
  const turnSide = o.turnSide ?? 1;

  // Under weight (slack === 0): straight & flat! Only bends when slack > 0.
  const turnLen = min(dist * 0.14, 0.13 * k);
  const turnPt = [A[0] + ux * turnLen, A[1] + uy * turnLen];
  const midPt = slack > 0.01
    ? [lerp(turnPt[0], B[0], 0.5) + gVec[0] * slack * 0.28 * k + nx * slack * 0.08 * k, lerp(turnPt[1], B[1], 0.5) + gVec[1] * slack * 0.28 * k + ny * slack * 0.08 * k]
    : l2(turnPt, B, 0.5);

  const spine = [A, turnPt, midPt, B];
  const wArr = [halfW * 0.86, halfW, halfW, halfW];
  // Flat ribbon polygon (capA=0, capB=0 so ends are flat cut silk, NEVER rounded sausage tubes!)
  const stripPts = slack > 0.01 ? tube(spine, wArr, 0, 0) : [
    [A[0] - nx * halfW * 0.84, A[1] - ny * halfW * 0.84],
    [turnPt[0] - nx * halfW, turnPt[1] - ny * halfW],
    [B[0] - nx * halfW, B[1] - ny * halfW],
    [B[0] + nx * halfW, B[1] + ny * halfW],
    [turnPt[0] + nx * halfW, turnPt[1] + ny * halfW],
    [A[0] + nx * halfW * 0.84, A[1] + ny * halfW * 0.84],
  ];
  const stripD = slack > 0.01 ? curve(stripPts) : poly(stripPts);

  // Planar light face (one longitudinal half + crisp bright edge) vs dark face (other longitudinal half)
  const darkHalf = poly([
    [A[0], A[1]],
    [B[0], B[1]],
    [B[0] - nx * turnSide * halfW * 1.1, B[1] - ny * turnSide * halfW * 1.1],
    [A[0] - nx * turnSide * halfW * 1.1, A[1] - ny * turnSide * halfW * 1.1],
  ]);
  const litEdgeLine = [
    [turnPt[0] + nx * turnSide * halfW * 0.72, turnPt[1] + ny * turnSide * halfW * 0.72],
    [midPt[0]  + nx * turnSide * halfW * 0.72, midPt[1]  + ny * turnSide * halfW * 0.72],
    [B[0]      + nx * turnSide * halfW * 0.72, B[1]      + ny * turnSide * halfW * 0.72],
  ];
  const centerFold = [turnPt, midPt, B];

  // Visible diagonal overlap fold where the flat band turns downward at the top!
  const foldTri = poly([
    [A[0] - nx * halfW * 0.9, A[1] - ny * halfW * 0.9],
    [A[0] + nx * halfW * 0.9, A[1] + ny * halfW * 0.9],
    [turnPt[0] + nx * turnSide * halfW, turnPt[1] + ny * turnSide * halfW],
    [turnPt[0] - nx * turnSide * halfW * 0.35, turnPt[1] - ny * turnSide * halfW * 0.35],
  ]);

  let s = `<path d="${stripD}" fill="${mix(M.green, M.greenL, 0.26)}" stroke="${INK}" stroke-width="${r1(lw)}" stroke-linejoin="round"/>`;
  s += clip(stripD,
    fill(darkHalf, M.greenS, 0.82)
    + line(poly(litEdgeLine, false), M.greenL, max(1.0, w * 0.16), 0.82)
    + line(poly(centerFold, false), M.greenD, max(0.7, 0.0032 * k), 0.45)
    + silkWeaveLines(turnPt, B, nx, ny, halfW, k)
    + fill(foldTri, M.greenD, 0.72)
    + line(poly([
      [A[0] - nx * turnSide * halfW * 0.84, A[1] - ny * turnSide * halfW * 0.84],
      [turnPt[0] + nx * turnSide * halfW, turnPt[1] + ny * turnSide * halfW],
    ], false), INK, lw * 0.85, 0.85)
  );

  if (fray > 0.01 && dist > 0.12 * k) {
    const nf = Math.round(3 + 20 * fray);
    let fd = "", fl = "";
    for (let i = 0; i < nf; i++) {
      const u = 0.08 + 0.84 * ((i + 0.6 * hash(i * 3)) / nf);
      const p = u < 0.5 ? l2(turnPt, midPt, u * 2) : l2(midPt, B, (u - 0.5) * 2);
      const side = i % 2 ? 1 : -1;
      const ex = p[0] + nx * side * halfW * 0.96, ey = p[1] + ny * side * halfW * 0.96;
      const flen = (0.022 + 0.068 * fray * (0.4 + 0.8 * hash(i * 7 + 2))) * k;
      const outX = nx * side * flen * (0.45 + 0.5 * hash(i)) + gVec[0] * flen * 0.55;
      const outY = ny * side * flen * (0.45 + 0.5 * hash(i)) + gVec[1] * flen * 0.55;
      const seg = `M${r1(ex)} ${r1(ey)}q${r1(outX * 0.55)} ${r1(outY * 0.35)} ${r1(outX)} ${r1(outY)}`;
      if (i % 3 === 0) fl += seg; else fd += seg;
    }
    s += line(fd, M.greenS, max(0.65, 0.0034 * k), 0.82) + line(fl, M.greenEdge, max(0.65, 0.0030 * k), 0.84);
  }
  return s;
}

// Flat emerald silk choker band wrapped smoothly round her neck or neck stump (width ~ 0.115 * k)
function drawNeckChoker(cx, ny, nw, bandH, k, litSide, dip = 0.028) {
  const lw = clamp(0.0072 * k, 1.2, 4.2);
  const h2 = bandH * 0.5;
  const bandPts = [
    [cx - nw, ny - h2 - 0.012 * k],
    [cx - nw * 0.45, ny - h2 + dip * 0.72 * k],
    [cx, ny - h2 + dip * k],
    [cx + nw * 0.45, ny - h2 + dip * 0.72 * k],
    [cx + nw, ny - h2 - 0.012 * k],
    [cx + nw * 1.03, ny + h2 - 0.008 * k],
    [cx + nw * 0.46, ny + h2 + dip * 0.82 * k],
    [cx, ny + h2 + dip * 1.12 * k],
    [cx - nw * 0.46, ny + h2 + dip * 0.82 * k],
    [cx - nw * 1.03, ny + h2 - 0.008 * k],
  ];
  const bd = curve(bandPts);
  let weave = "";
  for (let i = -5; i <= 5; i++) {
    const xw = cx + (i / 5.5) * nw;
    const yd = dip * (1 - (i / 5.5) ** 2) * k;
    weave += `M${r1(xw - 0.006 * k)} ${r1(ny - h2 + yd)}L${r1(xw + 0.006 * k)} ${r1(ny + h2 + yd)}`;
  }
  return blob(bd, M.green, lw)
    + clip(bd,
      fill(poly([[cx - litSide * 0.01 * k, ny - k], [cx - litSide * k, ny - k], [cx - litSide * k, ny + k], [cx - litSide * 0.01 * k, ny + k]]), M.greenS, 0.72)
      + fill(poly([[cx - nw * 1.2, ny + 0.004 * k], [cx + nw * 1.2, ny + 0.004 * k], [cx + nw * 1.2, ny + h2 * 3], [cx - nw * 1.2, ny + h2 * 3]]), M.greenD, 0.36)
      + line(curve([bandPts[0], bandPts[2], bandPts[4]].map(([a, b]) => [a, b + 0.014 * k]), false), M.greenL, max(1.0, bandH * 0.24), 0.82)
      + `<path d="${weave}" stroke="${M.greenD}" stroke-width="${r1(max(0.6, 0.0024 * k))}" opacity=".36"/>`
    );
}

function drawFloorRibbon(x, y, k, fray = 0.25, side = 1) {
  const lw = clamp(0.0082 * k, 1.4, 4.8);
  const P = (a, b) => [x + side * a * k, y + b * k];
  const w = 0.112 * k;

  const seg1 = [P(0.30, 0.06), P(0.62, -0.14), P(0.92, -0.16), P(1.05, -0.02), P(0.82, 0.12)];
  const seg2 = [P(0.82, 0.12), P(0.58, 0.22), P(0.68, 0.33), P(1.02, 0.29), P(1.26, 0.33)];

  const d1 = curve(tube(seg1, [w * 0.46, w * 0.50, w * 0.50, w * 0.46, w * 0.44], 0, 0));
  const d2 = curve(tube(seg2, [w * 0.44, w * 0.50, w * 0.52, w * 0.50, w * 0.48], 0, 0));

  const e0 = P(1.26, 0.33);
  const notch = poly([
    [e0[0] - side * 0.02 * k, e0[1] - w * 0.48],
    [e0[0] + side * 0.12 * k, e0[1] - w * 0.44],
    [e0[0] + side * 0.06 * k, e0[1] + 0.005 * k],
    [e0[0] + side * 0.13 * k, e0[1] + w * 0.50],
    [e0[0] - side * 0.02 * k, e0[1] + w * 0.48],
  ]);

  let s = fill(curve(tube(seg2.map(([a, b]) => [a, b + 0.020 * k]), w * 0.52, 0.1, 0.1)), E.black, 0.45);
  // Underside face (dark emerald M.greenS) turning over at P(0.82, 0.12) into lit face (M.green / M.greenL)!
  s += blob(d1, M.greenS, lw) + clip(d1, line(curve(seg1.slice(1, 4), false), M.green, max(1.0, w * 0.22), 0.65));
  s += blob(notch, M.green, lw);
  s += blob(d2, mix(M.green, M.greenL, 0.20), lw) + clip(d2,
    fill(curve(tube(seg2.map(([a, b]) => [a, b + 0.024 * k]), w * 0.28, 0, 0)), M.greenS, 0.78)
    + line(curve(seg2.map(([a, b]) => [a, b - 0.024 * k]), false), M.greenL, max(1.0, w * 0.20), 0.85)
    + fill(curve(tube(seg2.slice(0, 2), w * 0.50, 0, 0)), M.greenD, 0.65)
  );

  if (fray > 0.02) {
    let fl = "";
    const nf = Math.round(5 + 14 * fray);
    for (let i = 0; i < nf; i++) {
      const p = seg2[i % seg2.length];
      fl += `M${r1(p[0])} ${r1(p[1] + (i % 2 ? 1 : -1) * w * 0.46)}l${r1(side * (0.03 + 0.05 * hash(i)) * k)} ${r1((hash(i + 4) - 0.4) * 0.04 * k)}`;
    }
    s += line(fl, M.greenEdge, max(0.65, 0.0032 * k), 0.82);
  }
  return s;
}

// ===================================================================
// 4. FEMININE 1960s BODY, DRESSES (HOUSE & WEDDING), SHAPELY CALVES & FEET, CONSTANT-LENGTH ARMS
// ===================================================================
// Narrow 1960s waist (halfW = 0.242 -> width 0.484 * k), soft rounded shoulders (0.355),
// full deeply-pleated skirt (hem halfW = 0.642 -> width 1.284 * k = 2.65x the waist!) ending below the knee (3.66 * k).
const HOUSE_BODY = [
  [0.00, 0.152, 0.120],
  [0.18, 0.258, 0.155],
  [0.36, 0.432, 0.218],
  [0.64, 0.392, 0.242],
  [1.00, 0.302, 0.200],
  [1.36, 0.242, 0.172],
  [1.50, 0.365, 0.258],
  [1.95, 0.488, 0.346],
  [2.78, 0.585, 0.416],
  [3.66, 0.642, 0.458],
];

const WEDDING_BODY = [
  [0.00, 0.152, 0.120],
  [0.18, 0.255, 0.155],
  [0.34, 0.408, 0.215],
  [0.64, 0.368, 0.240],
  [1.00, 0.290, 0.196],
  [1.38, 0.244, 0.174],
  [1.62, 0.395, 0.275],
  [2.32, 0.620, 0.435],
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

// ONE unified neck + wide scooped décolletage silhouette (exact k1-first-v2, k3-kitchen-v2 & k5-ear-v2 DESIGN.md correction!)
function drawNeckStump(B, headOn, ribbon, litSide, rimCol) {
  const { k, collarX, collarY } = B;
  const lw = lwOf(k);
  const overBend = !headOn && B.bend >= 72 && B.c > 0.2;
  if (overBend) {
    // Seen from the front bending over Jack's chair (Shot 16, DESIGN.md correction):
    // Wide collar opening seen from above with pale-rose shoulder/clavicle skin & neck stump projecting down-forward!
    const cx = collarX, cy = collarY;
    const shX = litSide > 0 ? -1 : 1;
    const openPts = [
      [cx - 0.31 * k, cy - 0.04 * k], [cx - 0.16 * k, cy - 0.12 * k], [cx + 0.16 * k, cy - 0.12 * k], [cx + 0.31 * k, cy - 0.04 * k],
      [cx + 0.26 * k, cy + 0.11 * k], [cx, cy + 0.17 * k], [cx - 0.26 * k, cy + 0.11 * k],
    ];
    const openD = curve(openPts);
    const cutRef = [cx - B.s * 0.06 * k, cy + 0.09 * k];
    const wTop = 0.158 * k;
    const stumpPts = [
      [cx - wTop * 1.10, cy - 0.05 * k], [cutRef[0] - wTop, cutRef[1]],
      [cutRef[0] + wTop, cutRef[1]], [cx + wTop * 1.10, cy - 0.05 * k],
    ];
    const rx = wTop * 1.02, ry = wTop * 0.54;
    const ringPts = (sc) => curve(Array.from({ length: 16 }, (_, i) => {
      const a = (i / 16) * TAU;
      return [cutRef[0] + cos(a) * rx * sc, cutRef[1] + sin(a) * ry * sc];
    }));
    const s = fill(openD, M.nellSkin)
      + clip(openD,
        fill(poly([[cx + shX * 0.04 * k, cy - 0.3 * k], [cx + shX * 0.6 * k, cy - 0.3 * k], [cx + shX * 0.6 * k, cy + 0.3 * k], [cx + shX * 0.04 * k, cy + 0.3 * k]]), M.nellSkinS, 0.42)
        + grainFill(RECT, 0.72)
      )
      + fill(curve(stumpPts), M.nellSkin)
      + line(poly([stumpPts[0], stumpPts[1]], false), INK, lw * 0.84)
      + line(poly([stumpPts[3], stumpPts[2]], false), INK, lw * 0.84)
      + blob(ringPts(1.02), mix(M.nellSkin, M.cutSkin, 0.35), lw * 0.78)
      + fill(ringPts(0.91), M.cutEdge)
      + fill(ringPts(0.81), M.cutVoid)
      + line(curve([[-0.82, 0.22], [-0.32, 0.46], [0.32, 0.46], [0.82, 0.22]].map(([a, b]) => [cutRef[0] + a * rx, cutRef[1] + b * ry]), false), rimCol, max(0.9, 0.0048 * k), 0.50);
    return { svg: s, cutAt: cutRef, baseAt: [cx, cy], wTop };
  }

  const bendFw = clamp(sin(max(0, B.bend) * D), 0, 0.92);
  const wBot = 0.184 * k, wTop = 0.166 * k;
  const backUpright = !headOn && B.c < -0.35 && B.bend < 20;
  const stumpRise = headOn ? 0.34 : backUpright ? 0.24 : lerp(0.06, -0.02, bendFw);
  const topC = [collarX - B.s * bendFw * 0.08 * k, collarY - stumpRise * k];
  const cutRef = topC;
  const midY = lerp(topC[1], collarY + 0.14 * k, 0.56);
  const wMid = 0.160 * k;

  // Wide round scooped décolletage filling the open boat collar seamlessly (as in target-nell-shot1 & target-nell-face!)
  const dipFront = B.c > -0.1 ? (0.49 + 0.10 * bendFw) : 0.28;
  const pL = B.seen(-80, 0.26), pLM = B.seen(-46, 0.22);
  const pRM = B.seen(46, 0.22), pR = B.seen(80, 0.26);
  const unifiedPts = [
    pL,
    [lerp(pLM[0], collarX - wBot, 0.62), lerp(pLM[1], collarY + 0.15 * k, 0.62)],
    [collarX - wMid, midY],
    [topC[0] - wTop, topC[1]],
    [topC[0] + wTop, topC[1]],
    [collarX + wMid, midY],
    [lerp(pRM[0], collarX + wBot, 0.62), lerp(pRM[1], collarY + 0.15 * k, 0.62)],
    pR,
    B.seen(50, dipFront * 0.88),
    B.seen(0, dipFront),
    B.seen(-50, dipFront * 0.88),
  ];
  const uniD = curve(unifiedPts);
  const shX = litSide > 0 ? -1 : 1;

  // Soft curved side-neck shadow (never a vertical ruler line down the middle!)
  let uniIn = fill(curve([
    [collarX + shX * 0.065 * k, topC[1] - 0.1 * k],
    [collarX + shX * 0.085 * k, collarY + 0.04 * k],
    [collarX + shX * 0.18 * k, collarY + 0.32 * k],
    [collarX + shX * 0.90 * k, collarY + 0.50 * k],
    [collarX + shX * 0.90 * k, topC[1] - 0.1 * k],
  ]), M.nellSkinS, 0.36);

  if (headOn) {
    uniIn += fill(curve([
      [topC[0] - wTop * 1.25, topC[1]],
      [topC[0] + wTop * 1.25, topC[1]],
      [collarX + wMid * 1.15, cutRef[1] - 0.05 * k],
      [collarX, cutRef[1] + 0.015 * k],
      [collarX - wMid * 1.15, cutRef[1] - 0.05 * k],
    ]), mix(M.nellSkinD, M.hollowD, 0.38), 0.64);
  } else {
    uniIn += fill(curve([
      [cutRef[0] - wTop * 1.15, cutRef[1] - 0.01 * k],
      [cutRef[0] + wTop * 1.15, cutRef[1] - 0.01 * k],
      [cutRef[0] + wTop * 1.10, cutRef[1] + 0.055 * k],
      [cutRef[0], cutRef[1] + 0.075 * k],
      [cutRef[0] - wTop * 1.10, cutRef[1] + 0.055 * k],
    ]), M.cutSkin, 0.62);
  }

  if (B.c > 0) {
    // Subtle delicate clavicle hollows as in target-nell-shot1!
    uniIn += swell([B.on(-52, 0.27), B.on(-26, 0.31), B.on(-8, 0.33)], 0.016 * k, M.nellSkinS, 0.55);
    uniIn += swell([B.on( 52, 0.27), B.on( 26, 0.31), B.on( 8, 0.33)], 0.016 * k, M.nellSkinS, 0.55);
  }
  uniIn += swell([[cutRef[0] - 0.05 * k, cutRef[1] + 0.03 * k], [collarX - 0.07 * k, collarY + 0.16 * k]], 0.0045 * k, M.veinR, 0.34);
  uniIn += swell([[cutRef[0] + 0.05 * k, cutRef[1] + 0.03 * k], [collarX + 0.07 * k, collarY + 0.16 * k]], 0.0045 * k, M.vein, 0.30);
  uniIn += grainFill(RECT, 0.76);

  const leftSideLine  = [[collarX - wBot * 1.05, collarY + 0.14 * k], [collarX - wMid, midY], [topC[0] - wTop, topC[1]]];
  const rightSideLine = [[collarX + wBot * 1.05, collarY + 0.14 * k], [collarX + wMid, midY], [topC[0] + wTop, topC[1]]];

  let s = fill(uniD, M.nellSkin) + clip(uniD, uniIn)
    + line(curve(leftSideLine, false), INK, lw * 0.86)
    + line(curve(rightSideLine, false), INK, lw * 0.86);

  if ((ribbon?.drop ?? 0) > 0.02 && B.c > 0) {
    const u = clamp(ribbon.drop), dy = lerp(0.03, 0.24, u) * k, dx = 0.025 * k, r = max(1.6, 0.016 * k);
    s += swell([[cutRef[0] + dx, cutRef[1] + 0.02 * k], [cutRef[0] + dx, cutRef[1] + dy]], 0.007 * k, E.dropRed, 0.75)
      + `<circle cx="${r1(cutRef[0] + dx)}" cy="${r1(cutRef[1] + dy)}" r="${r1(r)}" fill="${E.dropRed}" stroke="${INK}" stroke-width="${r1(max(0.8, 0.004 * k))}"/>`;
  }

  if (!headOn) {
    // Clean black ellipse with thin pale skin lip & thin dark-red inner edge (exact target-nell-shot1 & k3-kitchen-v2!)
    const tiltAspect = clamp(0.34 + 0.34 * bendFw, 0.30, 0.74);
    const rx = wTop * 1.03, ry = wTop * tiltAspect;
    const ringPts = (sc) => curve(Array.from({ length: 16 }, (_, i) => {
      const a = (i / 16) * TAU;
      return [cutRef[0] + cos(a) * rx * sc, cutRef[1] + sin(a) * ry * sc];
    }));
    s += blob(ringPts(1.02), mix(M.nellSkin, M.cutSkin, 0.35), lw * 0.78)
      + fill(ringPts(0.92), M.cutEdge)
      + fill(ringPts(0.83), M.cutVoid)
      + line(curve([[-0.82, 0.22], [-0.32, 0.46], [0.32, 0.46], [0.82, 0.22]].map(([a, b]) => [cutRef[0] + a * rx, cutRef[1] + b * ry]), false), rimCol, max(0.9, 0.0048 * k), 0.50);
  }

  return { svg: s, cutAt: cutRef, baseAt: [collarX, collarY + 0.08 * k], wTop };
}

// Shapely feminine calves, slender ankles & small bare feet with real heel, arch & toes (s1-nell B & k3-kitchen-v2! Logged as normal human legs!)
function drawStandingLegs(B, o, litSide, rimCol, owner) {
  const { k, s: sinY, c: cosY } = B;
  const lw = lwOf(k);
  const step = o.step ?? null;
  const pelvisPt = B.spineAt(1.85);

  const items = [{ side: "L", X: 0.118 }, { side: "R", X: -0.118 }].map((lg) => {
    let strideZ = 0, lift = 0;
    if (step != null) {
      const ph = ((step + (lg.side === "L" ? 0 : 0.5)) % 1 + 1) % 1;
      strideZ = cos(ph * TAU) * 0.22;
      lift = ph > 0.5 ? sin((ph - 0.5) * 2 * PI) * 0.15 : 0;
    }
    // Human thigh (1.44 * k) & shin (1.42 * k): th/sh = 1.01, total = 2.86 head heights (passes legcheck as a normal person!)
    const hip  = B.p([lg.X * 0.96, 1.86, 0]);
    const knee = B.p([lg.X * 0.88, 3.30 - lift * 0.55, strideZ * 0.55]);
    const ank  = B.p([lg.X * 0.72, 4.72 - lift, strideZ]);
    return { ...lg, hip, knee, ank, lift, depth: ank[2] };
  }).sort((a, b) => a.depth - b.depth);

  let out = "";
  for (const lg of items) {
    const { side, hip, knee, ank, lift } = lg;
    const outSgn = (side === "L" ? 1 : -1) * cosY;
    // 6-point anatomical calf curve: knee taper -> full gastrocnemius calf swell -> graceful Achilles taper -> slender ankle!
    const legSpine = [
      l2(hip, knee, 0.82),
      [lerp(knee[0], ank[0], 0.16) + sinY * 0.015 * k, lerp(knee[1], ank[1], 0.16)],
      [lerp(knee[0], ank[0], 0.36) + outSgn * 0.012 * k - sinY * 0.022 * k, lerp(knee[1], ank[1], 0.36)],
      [lerp(knee[0], ank[0], 0.60) + outSgn * 0.006 * k - sinY * 0.014 * k, lerp(knee[1], ank[1], 0.60)],
      [lerp(knee[0], ank[0], 0.84), lerp(knee[1], ank[1], 0.84)],
      ank,
    ];
    const legW = [0.088 * k, 0.086 * k, 0.104 * k, 0.088 * k, 0.056 * k, 0.046 * k];
    const calfPts = tube(legSpine, legW, 0.1, 0.15);

    const sideAmt = min(1, abs(sinY) * 1.18);
    const dir = sinY >= 0 ? 1 : -1;
    const fFlip = (side === "L" ? 1 : -1) * (cosY >= 0 ? 1 : -1);
    // Dainty small bare foot: rounded heel from behind (k3-kitchen-v2), slender instep & neat toes from front (s1-nell B), arched profile from side!
    const frontFoot = [
      [-0.046, -0.01], [-0.068, 0.11], [-0.074, 0.21], [-0.042, 0.252],
      [ 0.038, 0.252], [ 0.070, 0.21], [ 0.064, 0.11], [ 0.046, -0.01],
    ];
    const backFoot = [
      [-0.045, -0.01], [-0.058, 0.09], [-0.056, 0.19], [-0.030, 0.225],
      [ 0.030, 0.225], [ 0.056, 0.19], [ 0.058, 0.09], [ 0.045, -0.01],
    ];
    const sideFoot = [
      [-0.048, -0.01], [-0.086, 0.12], [-0.076, 0.232], [0.025, 0.224],
      [ 0.225, 0.238], [ 0.236, 0.188], [ 0.125, 0.102], [0.048, -0.01],
    ];
    const fbBase = cosY < -0.25 ? backFoot : frontFoot;
    const prof = dir > 0 ? sideFoot : [...sideFoot].reverse().map(([a, b]) => [-a, b]);
    const footPts = fbBase.map((f, i) => [
      ank[0] + lerp(f[0] + fFlip * 0.008, prof[i][0], sideAmt) * k,
      ank[1] + lerp(f[1], prof[i][1], sideAmt) * k,
    ]);

    const legD = curve(orient(calfPts)) + curve(orient(footPts));
    const shDir = litSide > 0 ? -1 : 1;
    let inn = fill(poly([
      [ank[0] + shDir * 0.01 * k, knee[1] - 0.2 * k],
      [ank[0] + shDir * 0.35 * k, knee[1] - 0.2 * k],
      [ank[0] + shDir * 0.35 * k, ank[1] + 0.35 * k],
      [ank[0] + shDir * 0.015 * k, ank[1] + 0.35 * k],
    ]), M.nellSkinS, 0.50);
    // Skirt cast shadow across top of calves + sole contact shadow
    inn += fill(poly([
      [knee[0] - 0.3 * k, knee[1] - 0.1 * k], [knee[0] + 0.3 * k, knee[1] - 0.1 * k],
      [knee[0] + 0.3 * k, knee[1] + 0.46 * k], [knee[0] - 0.3 * k, knee[1] + 0.46 * k],
    ]), M.nellSkinD, 0.34);
    inn += fill(poly([
      [ank[0] - 0.35 * k, ank[1] + 0.20 * k], [ank[0] + 0.35 * k, ank[1] + 0.20 * k],
      [ank[0] + 0.35 * k, ank[1] + 0.30 * k], [ank[0] - 0.35 * k, ank[1] + 0.30 * k],
    ]), M.nellSkinD, 0.42) + grainFill(RECT, 0.7);

    // Achilles tendon shading from behind (k3-kitchen-v2) or dainty toe lines from front (s1-nell B)
    let footDetail = "";
    if (cosY < -0.35 && sideAmt < 0.6 && k > 120) {
      footDetail += swell([[ank[0], ank[1] - 0.18 * k], [ank[0], ank[1] + 0.08 * k]], 0.016 * k, M.nellSkinS, 0.55)
        + line(curve([[ank[0] - 0.042 * k, ank[1] + 0.18 * k], [ank[0], ank[1] + 0.215 * k], [ank[0] + 0.042 * k, ank[1] + 0.18 * k]], false), M.nellSkinD, max(0.9, 0.005 * k), 0.55);
    } else if (cosY > -0.2 && sideAmt < 0.78 && k > 120) {
      for (const f of [-0.036, -0.012, 0.012, 0.034]) {
        const tx = ank[0] + (f + fFlip * 0.006) * k * (1 - sideAmt * 0.6), ty = ank[1] + 0.244 * k;
        footDetail += line(poly([[tx, ty], [tx, ty - 0.042 * k]], false), mix(M.nellSkinD, INK, 0.42), max(0.85, 0.0046 * k), 0.75);
      }
    }

    const Bbox = `M${r1(ank[0] - k)} ${r1(knee[1] - 0.3 * k)}h${r1(2 * k)}v${r1(2.2 * k)}h${r1(-2 * k)}z`;
    const shiftLeg = curve(orient(calfPts.map((p) => [p[0] - litSide * 0.013 * k, p[1]])));
    const rimCrescent = clip(legD, `<path fill-rule="evenodd" d="${Bbox}${shiftLeg}" fill="${rimCol}" opacity=".68"/>`);

    out += `<path d="${legD}" fill="${M.nellSkin}" stroke="${INK}" stroke-width="${r1(lw * 1.80)}" stroke-linejoin="round" paint-order="stroke"/>`
      + clip(legD, inn) + rimCrescent + footDetail;

    const heel = sideAmt > 0.5 ? [ank[0] - dir * 0.072 * k, ank[1] + 0.228 * k] : [ank[0], ank[1] + 0.205 * k];
    const toe  = sideAmt > 0.5 ? [ank[0] + dir * 0.225 * k, ank[1] + 0.236 * k] : [ank[0], ank[1] + 0.248 * k];
    logLeg({
      owner: `${owner}.${side}`, fig: owner,
      hip: [hip[0], hip[1]], knee: [knee[0], knee[1]], ankle: [ank[0], ank[1]],
      heel, toe, pelvis: pelvisPt, headH: k, fwd: [sinY, 0], planted: lift < 0.02,
    });
  }
  return out;
}

function drawKneelingLegs(B, floorY, litSide, rimCol, owner) {
  const { k, s: sinY } = B;
  const lw = lwOf(k);
  const dir = sinY >= 0 ? 1 : -1;
  const backDir = abs(sinY) < 0.22 ? 0.35 : -dir;
  const waistPt = B.spineAt(1.76);
  let out = "";

  for (const [idx, side, offX, offY] of [[0, "R", -0.06, -0.04], [1, "L", 0.06, 0.0]]) {
    const kn = [waistPt[0] + (offX + dir * 0.20 * abs(sinY)) * k, floorY + offY * k - 0.12 * k];
    // Constant human thigh (1.24 * k) & shin (1.16 * k) folded back along the floor (ratio = 1.07, total = 2.40 head heights, never stretches or shrinks!)
    const Lth = 1.24 * k, Lsh = 1.16 * k;
    const dyTh = clamp(kn[1] - waistPt[1], 0.45 * k, Lth * 0.98);
    const dxTh = sqrt(max(0, Lth * Lth - dyTh * dyTh));
    const hipTrue = [kn[0] + backDir * dxTh, kn[1] - dyTh];
    const ank = [kn[0] + backDir * Lsh, floorY + offY * k - 0.10 * k];
    const toe = [ank[0] + backDir * 0.26 * k, floorY + offY * k - 0.015 * k];
    const shinSpine = [
      kn,
      [lerp(kn[0], ank[0], 0.34), lerp(kn[1], ank[1], 0.34) - 0.018 * k],
      [lerp(kn[0], ank[0], 0.68), lerp(kn[1], ank[1], 0.68) + 0.006 * k],
      ank,
    ];
    const shinD = curve(orient(tube(shinSpine, [0.105 * k, 0.112 * k, 0.082 * k, 0.048 * k], 0.35, 0.15)));
    const footD = curve(orient([
      [ank[0] - backDir * 0.04 * k, ank[1] - 0.045 * k],
      [ank[0] + backDir * 0.10 * k, ank[1] - 0.068 * k],
      [toe[0] + backDir * 0.03 * k, toe[1] - 0.025 * k],
      [toe[0], toe[1] + 0.025 * k],
      [ank[0] + backDir * 0.09 * k, ank[1] + 0.065 * k],
      [ank[0] - backDir * 0.05 * k, ank[1] + 0.048 * k],
    ]));
    const fullD = shinD + footD;
    const baseCol = idx === 0 ? mix(M.nellSkin, M.nellSkinS, 0.30) : M.nellSkin;
    out += `<path d="${fullD}" fill="${baseCol}" stroke="${INK}" stroke-width="${r1(lw * 1.80)}" stroke-linejoin="round" paint-order="stroke"/>`
      + clip(fullD,
        fill(poly([[kn[0] - k, floorY - 0.08 * k], [kn[0] + k, floorY - 0.08 * k], [kn[0] + k, floorY + 0.2 * k], [kn[0] - k, floorY + 0.2 * k]]), M.nellSkinS, 0.50)
        + grainFill(RECT, 0.7)
      )
      + line(curve([kn, l2(kn, ank, 0.5), ank].map(([a, b]) => [a, b - 0.075 * k]), false), rimCol, max(1.0, 0.0060 * k), idx === 1 ? 0.65 : 0.3);

    logLeg({
      owner: `${owner}.${side}`, fig: owner,
      hip: hipTrue, knee: kn, ankle: ank, heel: ank, toe, pelvis: hipTrue,
      headH: k, fwd: [sinY, 0], planted: false, drawnFold: true,
    });
  }
  return out;
}

function drawLungeFeet(B) {
  const { k, collarX, collarY } = B;
  const lw = lwOf(k);
  let out = "";
  for (const [i, dx, dy, rot] of [[0, 0.48, -1.04, 16], [1, 0.74, -0.92, 28]]) {
    const ax = collarX + dx * k, ay = collarY + dy * k;
    const c = cos(rot * D), s = sin(rot * D);
    const P = (u, v) => [ax + (u * c - v * s) * k, ay + (u * s + v * c) * k];
    const d = curve([P(-0.06, 0.32), P(-0.05, 0.04), P(-0.08, -0.17), P(-0.03, -0.28), P(0.05, -0.27), P(0.08, -0.15), P(0.05, 0.05), P(0.06, 0.32)]);
    out += blob(d, i === 0 ? mix(M.nellSkin, M.nellSkinS, 0.25) : M.nellSkin, lw * 0.88)
      + clip(d, fill(poly([P(0, -0.4), P(0.2, -0.4), P(0.2, 0.4), P(0, 0.4)]), M.nellSkinS, 0.48));
  }
  return out;
}

// Wide round scooped 1960 boat collar (exact k1-first-v2, k3-kitchen-v2 & k5-ear-v2 seen from above!)
function drawCollar(B, wear, litSide) {
  const { k } = B;
  const lw = lwOf(k);
  const shSide = litSide > 0 ? -1 : 1;
  const overBend = B.bend >= 72 && B.c > 0.2;
  if (overBend && wear !== "wedding") {
    // Normal wide boat collar of k1-v2 seen from above as she bends forward over Jack's chair!
    const cx = B.collarX, cy = B.collarY;
    const C = { b: M.pink, l: M.pinkL, s: M.pinkS, d: M.pinkD, st: M.stitch };
    const outerRing = [], innerRing = [];
    for (let i = 0; i < 20; i++) {
      const a = (i / 20) * TAU;
      const ca = cos(a), sa = sin(a);
      const rxIn = 0.365 * k, ryIn = (sa > 0 ? 0.175 : 0.125) * k;
      const band = (sa > 0 ? 0.095 : 0.068) * k;
      innerRing.push([cx + ca * rxIn, cy + 0.02 * k + sa * ryIn]);
      outerRing.push([cx + ca * (rxIn + band * 0.85), cy + 0.025 * k + sa * (ryIn + band)]);
    }
    const ringD = `${curve(outerRing)}${curve([...innerRing].reverse())}`;
    const stD = curve(outerRing.map((p, i) => l2(p, innerRing[i], 0.28)));
    const seam = line(poly([[cx + 0.06 * k, cy + 0.195 * k], [cx + 0.01 * k, cy + 0.29 * k]], false), INK, lw * 0.78, 0.88);
    return `<path fill-rule="evenodd" d="${ringD}" fill="${mix(C.b, C.l, 0.18)}" stroke="${INK}" stroke-width="${r1(lw * 0.86)}" stroke-linejoin="round"/>`
      + `<path d="${stD}" fill="none" stroke="${C.st}" stroke-width="${r1(max(0.9, 0.0046 * k))}" stroke-dasharray="${r1(0.024 * k)} ${r1(0.018 * k)}" opacity=".74"/>`
      + seam;
  }
  const bendFw = clamp(sin(max(0, B.bend) * D), 0, 0.92);

  if (wear === "wedding") {
    const frontDip = B.c > -0.1 ? (0.40 + 0.08 * bendFw) : 0.22;
    const scTop = [-82, -42, 0, 42, 82].map((tAng) => B.seen(tAng, lerp(0.20, frontDip, cos(tAng * D) ** 1.25)));
    const scBot = [ 82,  42, 0, -42, -82].map((tAng) => B.seen(tAng, lerp(0.25, frontDip + 0.065, cos(tAng * D) ** 1.25), 0.014));
    const wd = curve([...scTop, ...scBot]);
    return blob(wd, M.satinL, lw * 0.82) + clip(wd, satinFill(RECT));
  }

  const C = { b: M.pink, l: M.pinkL, s: M.pinkS, d: M.pinkD, st: M.stitch };
  const colTop = [], colBot = [];
  for (let i = 0; i <= 18; i++) {
    const tAng = -84 + (i * 168) / 18;
    const q0 = B.t(0, 0.30);
    const th = ((tAng - q0.t + 540) % 360) - 180;
    const frontness = cos(th * D) * 0.5 + 0.5;
    const yInner = lerp(0.21, 0.46 + 0.11 * bendFw, frontness ** 1.35);
    const bandW  = lerp(0.068, 0.132, frontness ** 0.85);
    colTop.push(B.seen(tAng, yInner, 0.008));
    colBot.push(B.seen(tAng, yInner + bandW, 0.026));
  }
  const colD = curve([...colTop, ...colBot.reverse()]);
  const stPts = colBot.slice().reverse().map((p, i) => l2(p, colTop[i], 0.26));

  // Diagonal front-collar overlap seam line above the top black button (exact target-nell-shot1 detail!)
  let seam = "";
  const frontVis = B.on(12, 0.42)[2];
  if (frontVis > 10) {
    const sTop = B.on(14, 0.40 + 0.11 * bendFw, 0.008);
    const sBot = B.on(2,  0.53 + 0.11 * bendFw, 0.026);
    seam = line(poly([sTop, sBot], false), INK, lw * 0.78, 0.88);
  }

  return fill(curve(colBot.map((p) => [p[0], p[1] + 0.020 * k]).concat(colTop)), C.d, 0.50)
    + blob(colD, mix(C.b, C.l, 0.18), lw * 0.86)
    + clip(colD,
      fill(poly([[B.collarX + shSide * 0.02 * k, B.collarY - 0.5 * k], [B.collarX + shSide * k, B.collarY - 0.5 * k], [B.collarX + shSide * k, B.collarY + k], [B.collarX + shSide * 0.02 * k, B.collarY + k]]), C.s, 0.42)
      + `<path d="${curve(stPts, false)}" fill="none" stroke="${C.st}" stroke-width="${r1(max(0.9, 0.0046 * k))}" stroke-dasharray="${r1(0.024 * k)} ${r1(0.018 * k)}" stroke-linecap="round" opacity=".76"/>`
      + seam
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

  const WAIST = 1.36;
  const overBend = B.bend >= 72 && B.c > 0.2 && pose === "bend";
  if (overBend) {
    // DESIGN.md correction for k5-ear-v2:
    // Back of the dress goes UP and away to her narrow waist & full pleated skirt continuing behind Jack's shoulder & chair (NEVER ending like a cap, ZERO front buttons on her back!).
    const cx = B.collarX, cy = B.collarY;
    const shSide = litSide > 0 ? -1 : 1;
    const wy = cy - 0.56 * k, hy = cy + 1.78 * k;
    const skPts = [
      [cx - 0.26 * k, wy], [cx + 0.26 * k, wy],
      [cx + 0.44 * k, cy + 0.08 * k], [cx + 0.60 * k, cy + 0.92 * k], [cx + 0.66 * k, hy],
      [cx + 0.22 * k, hy + 0.06 * k], [cx - 0.22 * k, hy + 0.06 * k],
      [cx - 0.66 * k, hy], [cx - 0.60 * k, cy + 0.92 * k], [cx - 0.44 * k, cy + 0.08 * k],
    ];
    const skD = curve(skPts);
    let skIn = "";
    for (let i = -3; i <= 3; i++) {
      const u = i / 3.5;
      const p0 = [cx + u * 0.22 * k, wy + 0.04 * k];
      const p1 = [cx + u * 0.58 * k, hy];
      skIn += swell([p0, l2(p0, p1, 0.5), p1], 0.018 * k, mix(C.d, INK, 0.45), 0.85, 0.2, 0.85);
    }
    skIn += fill(poly([[cx - k, wy], [cx + k, wy], [cx + k, hy + 0.2 * k], [cx - k, hy + 0.2 * k]]), C.d, 0.24) + clothFill(RECT);

    const beltD = curve([
      [cx - 0.265 * k, wy - 0.04 * k], [cx, wy - 0.08 * k], [cx + 0.265 * k, wy - 0.04 * k],
      [cx + 0.285 * k, wy + 0.06 * k], [cx, wy + 0.02 * k], [cx - 0.285 * k, wy + 0.06 * k],
    ]);

    // Arched upper back & wide rounded shoulders coming forward toward us over the chair (spanning wide enough that arms frame Jack's & Nell's heads cleanly!)
    const backBodPts = [
      [cx - 0.30 * k, wy + 0.03 * k], [cx, wy - 0.01 * k], [cx + 0.30 * k, wy + 0.03 * k],
      [cx + 0.58 * k, cy - 0.24 * k], [cx + 0.62 * k, cy + 0.04 * k],
      [cx + 0.38 * k, cy + 0.16 * k], [cx, cy + 0.09 * k], [cx - 0.38 * k, cy + 0.16 * k],
      [cx - 0.62 * k, cy + 0.04 * k], [cx - 0.58 * k, cy - 0.24 * k],
    ];
    const backBodD = curve(backBodPts);
    let backIn = line(poly([[cx, wy + 0.01 * k], [cx, cy - 0.10 * k]], false), mix(C.d, INK, 0.45), max(1.0, 0.007 * k), 0.78);
    for (const u of [-0.65, -0.30, 0.30, 0.65]) {
      const p0 = [cx + u * 0.26 * k, wy + 0.05 * k], p1 = [cx + u * 0.44 * k, cy - 0.14 * k];
      backIn += swell([p0, l2(p0, p1, 0.5), p1], 0.015 * k, C.d, 0.62, 0.85, 0.15)
        + line(poly([[p0[0] - litSide * 0.012 * k, p0[1]], [p1[0] - litSide * 0.012 * k, p1[1]]], false), C.l, max(0.9, 0.006 * k), 0.52);
    }
    backIn += fill(poly([[cx + shSide * 0.03 * k, wy - 0.2 * k], [cx + shSide * 0.8 * k, wy - 0.2 * k], [cx + shSide * 0.8 * k, cy + 0.3 * k], [cx + shSide * 0.03 * k, cy + 0.3 * k]]), C.d, 0.36)
      + clothFill(RECT);

    return blob(skD, mix(C.b, C.s, 0.22), lw) + clip(skD, skIn)
      + blob(beltD, C.b, lw * 0.86)
      + blob(backBodD, C.b, lw) + clip(backBodD, backIn) + line(backBodD, INK, lw);
  }

  const bendFw = clamp(sin(max(0, B.bend) * D), 0, 0.92);
  const hemY = pose === "kneelPull" || pose === "kneelLean"
    ? (wedding ? 3.55 : 3.20)
    : pose === "lunge" ? 1.85 : (wedding ? 4.82 : 3.66);

  if (pose === "lunge") {
    const cx = B.collarX, cy = B.collarY;
    const skPts = [
      [cx - 0.36 * k, cy - 0.22 * k], [cx - 0.12 * k, cy - 0.58 * k],
      [cx + 0.38 * k, cy - 0.84 * k], [cx + 0.98 * k, cy - 0.80 * k],
      [cx + 1.40 * k, cy - 0.42 * k], [cx + 1.26 * k, cy + 0.08 * k],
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
      [cx - 0.42 * k, cy - 0.08 * k], [cx - 0.24 * k, cy - 0.24 * k],
      [cx + 0.24 * k, cy - 0.24 * k], [cx + 0.42 * k, cy - 0.08 * k],
      [cx + 0.34 * k, cy + 0.44 * k], [cx, cy + 0.54 * k], [cx - 0.34 * k, cy + 0.44 * k],
    ];
    const bodD = curve(bodPts);
    let bodIn = fill(poly([[cx, cy - 0.4 * k], [cx + 0.6 * k, cy - 0.4 * k], [cx + 0.6 * k, cy + 0.7 * k], [cx, cy + 0.7 * k]]), C.s, 0.48)
      + (wedding ? satinFill(RECT) : clothFill(RECT));
    if (!wedding) {
      for (const [, by] of [[0, 0.24], [1, 0.36], [2, 0.48]]) {
        bodIn += `<circle cx="${r1(cx)}" cy="${r1(cy + by * k)}" r="${r1(0.026 * k)}" fill="${M.btn}" stroke="${M.btnL}" stroke-width="${r1(max(0.8, 0.004 * k))}"/>`;
      }
    }
    const colD = wedding ? "" : blob(curve([
      [cx - 0.34 * k, cy - 0.04 * k], [cx - 0.16 * k, cy + 0.18 * k], [cx, cy + 0.20 * k],
      [cx + 0.16 * k, cy + 0.18 * k], [cx + 0.34 * k, cy - 0.04 * k],
      [cx + 0.22 * k, cy - 0.12 * k], [cx, cy + 0.10 * k], [cx - 0.22 * k, cy - 0.12 * k],
    ]), mix(C.b, C.l, 0.18), lw * 0.82);

    return feet + blob(skD, C.b, lw) + clip(skD, skIn) + blob(bodD, C.b, lw) + clip(bodD, bodIn) + colD;
  }

  // ---- FULL GATHERED SKIRT WITH DEEP 3D PLEATS (hem = 2.65x waist, below knee!)
  const ys = [WAIST + 0.04, WAIST + 0.20, lerp(WAIST, hemY, 0.34), lerp(WAIST, hemY, 0.64), lerp(WAIST, hemY, 0.86), hemY];
  const kneebendX = (pose === "kneelPull" || pose === "kneelLean") ? B.s * 0.24 : 0;
  const skirtPt = (tAng, Y) => {
    const u = clamp((Y - WAIST) / max(0.2, hemY - WAIST));
    const p = B.seen(tAng, Y);
    const flare = wedding && (pose === "kneelPull" || pose === "kneelLean") ? u * u * 0.38 * sin(tAng * D) : 0;
    return [p[0] + (kneebendX * u + flare) * k, p[1]];
  };

  const nPleats = wedding ? 8 : 12;
  const hemWave = (tAng) => (wedding ? 0.036 : 0.048) * cos((tAng + B.yaw * 0.85) * (nPleats / 2) * D * 2) * cos(tAng * D);
  const rightEdge = ys.map((Y) => skirtPt(90, Y));
  const leftEdge = ys.map((Y) => skirtPt(-90, Y));
  const hemPts = [];
  for (let i = 1; i < 18; i++) {
    const tAng = 90 - (i * 180) / 18;
    hemPts.push(skirtPt(tAng, hemY + hemWave(tAng)));
  }
  const skirtD = curve([...rightEdge, ...hemPts, ...leftEdge.reverse()]);

  // Dark recessed back-hem interior visible inside the deep pleat steps (s1-nell B & k3-kitchen-v2!)
  const underSkirt = wedding ? "" : fill(curve(
    [-84, -42, 0, 42, 84].map((tAng) => { const p = skirtPt(tAng, hemY + 0.03); return [p[0], p[1]]; }).concat(
      [84, 42, 0, -42, -84].map((tAng) => { const p = skirtPt(tAng, hemY - 0.02); return [p[0], p[1] - 0.12 * k * cos(tAng * D)]; })
    )
  ), mix(C.d, INK, 0.58));

  let skIn = "";
  const totalPleats = wedding ? 10 : 12;
  for (let j = 0; j < totalPleats; j++) {
    const th0 = (j / totalPleats) * 360;
    const wTh = 360 / totalPleats;
    const pAt = (u, frac) => {
      const Y = lerp(WAIST + 0.04, hemY + 0.03, u);
      const q = B.on(th0 + frac * wTh * (0.30 + 0.70 * u), Y);
      const uk = clamp((Y - WAIST) / max(0.2, hemY - WAIST));
      return [q[0] + kneebendX * uk * k, q[1], q[2]];
    };
    if (pAt(0.8, 0.2)[2] < 5) continue;
    const U = [0, 0.28, 0.64, 1];
    const groove = U.map((u) => pAt(u, 0));
    const shadowSide = U.map((u) => pAt(u, 0.48));
    const crest = U.map((u) => pAt(u, -0.30));

    skIn += fill(curve([...groove, ...shadowSide.reverse()]), C.s, wedding ? 0.58 : 0.62);
    skIn += swell(groove, (wedding ? 0.022 : 0.018) * k, mix(C.d, INK, 0.45), 0.92, 0.22, 0.88);
    if (k > 110) skIn += swell(crest, (wedding ? 0.024 : 0.013) * k, C.l, wedding ? 0.82 : 0.58, 0.15, 0.65);
  }

  // Plain house-dress hem stitch (ZERO green leaves per DESIGN.md!)
  if (!wedding && k > 120) {
    const stitchPts = [];
    for (let i = 0; i <= 16; i++) {
      const tAng = -86 + (i * 172) / 16;
      stitchPts.push(skirtPt(tAng, hemY - 0.11 + hemWave(tAng) * 0.72));
    }
    skIn += line(curve(stitchPts, false), mix(C.d, INK, 0.32), max(0.9, 0.0055 * k), 0.68);
  }

  // Wedding night: wet folds that stick & cling diagonally across thighs/lap + glistening rain streaks + dark road mud at hem (k8-road-v2!)
  if (wedding) {
    // Diagonal clinging wet folds across thighs & knees
    for (const [yA, yB, tA, tB] of [[1.65, 2.25, -62, 48], [1.95, 2.68, 65, -45], [2.35, 3.05, -55, 58], [2.75, 3.35, 52, -38]]) {
      if (yB > hemY) continue;
      const p0 = skirtPt(tA, yA), pm = skirtPt((tA + tB) * 0.5, lerp(yA, yB, 0.56) + 0.08), p1 = skirtPt(tB, yB);
      skIn += swell([p0, pm, p1], 0.032 * k, M.satinS, 0.58, 0.2, 0.2)
        + swell([[p0[0], p0[1] - 0.018 * k], [pm[0], pm[1] - 0.018 * k], [p1[0], p1[1] - 0.018 * k]], 0.016 * k, M.satinL, 0.78, 0.2, 0.2);
    }
    const wickPts = [];
    for (let i = 0; i <= 18; i++) {
      const tAng = -90 + (i * 180) / 18;
      wickPts.push(skirtPt(tAng, hemY - (0.42 + 0.28 * hash(i * 3 + 2) + (i % 3 === 0 ? 0.18 : 0))));
    }
    skIn += fill(curve([...wickPts, ...[90, 45, 0, -45, -90].map((tAng) => skirtPt(tAng, hemY + 0.14))]), mix(M.satinD, M.mud, 0.48), 0.62);

    const clotPts = [];
    for (let i = 0; i <= 22; i++) {
      const tAng = -90 + (i * 180) / 22;
      clotPts.push(skirtPt(tAng, hemY - (0.18 + 0.24 * hash(i * 7 + 5) * (i % 2 ? 1.2 : 0.55))));
    }
    skIn += fill(curve([...clotPts, ...[90, 45, 0, -45, -90].map((tAng) => skirtPt(tAng, hemY + 0.14))]), M.mud, 0.92);
    for (let i = 0; i < 18; i++) {
      const tAng = -82 + 164 * hash(i * 5 + 1);
      const mp = skirtPt(tAng, hemY - 0.20 - 0.56 * hash(i * 11 + 3) ** 1.5);
      const rx = (0.018 + 0.036 * hash(i * 13)) * k, ry = rx * (0.6 + 0.7 * hash(i * 17));
      skIn += fill(curve([[mp[0] - rx, mp[1]], [mp[0], mp[1] - ry], [mp[0] + rx * 1.1, mp[1] + ry * 0.2], [mp[0] - rx * 0.2, mp[1] + ry]]), i % 3 === 0 ? M.mudD : M.mud, 0.88);
    }
    // Glistening vertical rain rivulets trickling down the soaked warm satin
    for (let i = 0; i < 11; i++) {
      const tAng = -72 + 144 * ((i + 0.4) / 11), y0 = WAIST + 0.18 + 1.05 * hash(i * 9);
      const yEnd = min(hemY - 0.22, y0 + 0.62);
      const rTop = skirtPt(tAng, y0), rBot = skirtPt(tAng, yEnd);
      skIn += line(poly([rTop, rBot], false), E.rimRoad, max(1.0, 0.0058 * k), 0.72)
        + `<circle cx="${r1(rBot[0])}" cy="${r1(rBot[1])}" r="${r1(max(1.2, 0.010 * k))}" fill="${E.rimRoad}" opacity=".78"/>`;
    }
  }

  const shSide = litSide > 0 ? -1 : 1;
  const shBand = [WAIST, lerp(WAIST, hemY, 0.4), lerp(WAIST, hemY, 0.8), hemY + 0.1].map((Y, i) => {
    const lP = skirtPt(-90, Y), rP = skirtPt(90, Y);
    const u = shSide > 0 ? (0.42 + 0.06 * (i % 2)) : (0.58 - 0.06 * (i % 2));
    return [lerp(lP[0], rP[0], u), lerp(lP[1], rP[1], u)];
  });
  skIn += fill(curve([...shBand, ...[hemY + 0.1, WAIST].map((Y) => skirtPt(shSide * 90, Y))]), C.d, 0.38);
  skIn += (wedding ? satinFill(RECT) : clothFill(RECT));

  const skBox = `M${r1(B.collarX - 2.5 * k)} ${r1(B.collarY)}h${r1(5 * k)}v${r1(6 * k)}h${r1(-5 * k)}z`;
  const skShift = curve([...rightEdge, ...hemPts, ...leftEdge].map((p) => [p[0] - litSide * 0.018 * k, p[1]]));
  skIn += `<path fill-rule="evenodd" d="${skBox}${skShift}" fill="${rimCol}" opacity=".62"/>`;

  // ---- SHAPED BODICE & NARROW WAISTBAND
  const bodYs = [0.22, 0.36, 0.64, 1.02, WAIST + 0.04];
  const bodR = bodYs.map((Y) => B.seen(90, Y));
  const bodL = bodYs.map((Y) => B.seen(-90, Y));
  const neckCutDip = B.c > 0 ? (0.44 + 0.10 * bendFw) : 0.22;
  const neckArch = [-76, -38, 0, 38, 76].map((tAng) => B.seen(tAng, lerp(0.20, neckCutDip, cos(tAng * D) ** 1.35)));
  const bodD = curve([...neckArch, ...bodR.slice(1), B.seen(40, WAIST + 0.06), B.seen(0, WAIST + 0.08), B.seen(-40, WAIST + 0.06), ...bodL.slice(1).reverse()]);

  let bodIn = "";
  // Gathered waist darts radiating gently up from the cinched waist (s1-nell B & k3-kitchen-v2!)
  for (const th of [-44, -20, 20, 44, 142, -142, 168, -168]) {
    const p0 = B.on(th, 0.82), p1 = B.on(th * 0.84, WAIST - 0.02);
    if (p1[2] < 6) continue;
    bodIn += swell([p0, l2(p0, p1, 0.55), p1], 0.014 * k, C.d, 0.62, 0.1, 0.85);
    bodIn += line(poly([[p0[0] - litSide * 0.012 * k, p0[1]], [p1[0] - litSide * 0.012 * k, p1[1]]], false), C.l, max(0.9, 0.006 * k), 0.52);
  }
  if (wedding) {
    // Wet clinging diagonal satin folds across bodice + rain rivulets
    for (const [yA, yB] of [[0.46, 0.72], [0.74, 1.04], [0.98, 1.28]]) {
      const a = B.on(-48, yA), m = B.on(0, lerp(yA, yB, 0.6)), b = B.on(48, yB);
      if (m[2] > 6) {
        bodIn += swell([a, m, b], 0.022 * k, M.satinS, 0.55) + line(curve([a, m, b], false), M.satinL, max(0.9, 0.006 * k), 0.75);
      }
    }
  }
  bodIn += fill(curve([B.seen(shSide * 12, 0.16), B.seen(shSide * 90, 0.16), B.seen(shSide * 90, WAIST + 0.1), B.seen(shSide * 16, WAIST + 0.1)]), C.d, 0.38);

  if (!wedding) {
    const frontVis = B.on(0, 0.75)[2];
    if (frontVis > 5) {
      const topSeamY = 0.50 + 0.10 * bendFw;
      bodIn += line(poly([B.on(0, topSeamY), B.on(0, WAIST - 0.02)], false), mix(C.d, INK, 0.45), max(1.1, 0.0078 * k), 0.82);
      const sx = clamp(frontVis / 48, 0.30, 1);
      const btnYs = [lerp(topSeamY + 0.10, 1.18, 0), lerp(topSeamY + 0.10, 1.18, 0.5), 1.18];
      for (const by of btnYs) {
        const bp = B.on(0, by);
        if (bp[2] < 4) continue;
        const br = 0.030 * k;
        bodIn += `<ellipse cx="${r1(bp[0])}" cy="${r1(bp[1])}" rx="${r1(br * sx)}" ry="${r1(br)}" fill="${M.btn}" stroke="${INK}" stroke-width="${r1(max(1.0, 0.005 * k))}"/>`;
        bodIn += `<ellipse cx="${r1(bp[0] + litSide * br * 0.22 * sx)}" cy="${r1(bp[1] - br * 0.22)}" rx="${r1(br * 0.42 * sx)}" ry="${r1(br * 0.30)}" fill="${M.btnL}" opacity=".78"/>`;
      }
    }
    if (B.on(180, 0.75)[2] > 8) {
      bodIn += line(poly([B.on(180, 0.24), B.on(180, WAIST - 0.02)], false), mix(C.d, INK, 0.42), max(1.0, 0.0070 * k), 0.72);
    }
  }
  bodIn += (wedding ? satinFill(RECT) : clothFill(RECT));

  const beltTop = [-88, -44, 0, 44, 88].map((tAng) => B.seen(tAng, WAIST - 0.058, 0.014));
  const beltBot = [ 88,  44, 0, -44, -88].map((tAng) => B.seen(tAng, WAIST + 0.078, 0.016));
  const beltD = curve([...beltTop, ...beltBot]);
  const beltSvg = fill(curve(beltBot.map((p) => [p[0], p[1] + 0.024 * k]).concat(beltTop)), C.d, 0.55)
    + blob(beltD, mix(C.b, C.l, 0.14), lw * 0.88)
    + clip(beltD,
      fill(poly([[B.collarX + shSide * 0.02 * k, B.collarY], [B.collarX + shSide * k, B.collarY], [B.collarX + shSide * k, B.collarY + 3 * k], [B.collarX + shSide * 0.02 * k, B.collarY + 3 * k]]), C.s, 0.45)
      + swell(beltTop.map((p) => [p[0], p[1] + 0.022 * k]), 0.012 * k, C.l, 0.72)
    );

  // When bending steeply forward over Jack (Shot 16 ear, bend > 48 deg), her skirt hangs down behind her raised waist/hips:
  // draw bodice OVER skirt so her bent-forward shoulders & buttons naturally overlap the skirt going up and behind!
  if (B.bend > 48 && B.c > 0.2) {
    return underSkirt
      + blob(skirtD, C.b, lw) + clip(skirtD, skIn) + line(skirtD, INK, lw)
      + beltSvg
      + blob(bodD, C.b, lw) + clip(bodD, bodIn) + line(bodD, INK, lw);
  }

  return underSkirt
    + blob(skirtD, C.b, lw) + clip(skirtD, skIn) + line(skirtD, INK, lw)
    + blob(bodD, C.b, lw) + clip(bodD, bodIn) + line(bodD, INK, lw)
    + beltSvg;
}

// Constant-length analytical 2-bone arm IK: NEVER stretches L1 or L2!
// When W_want is beyond maxArm, clamps wrist W at exact constant reach and reports shortfall missPx > 0.
function solveArmIK(S, W_want, L1, L2, poleOut, tuck = 0) {
  const dx = W_want[0] - S[0], dy = W_want[1] - S[1], d0 = hypot(dx, dy) || 1;
  const ux = dx / d0, uy = dy / d0;
  const maxArm = (L1 + L2) * 0.996;
  const minArm = abs(L1 - L2) + 0.04 * (L1 + L2);
  const missPx = max(0, d0 - maxArm);
  const d = clamp(d0, minArm, maxArm);
  const W = d0 > maxArm ? [S[0] + ux * maxArm, S[1] + uy * maxArm] : W_want;

  const q = clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1);
  const h = L1 * sqrt(max(0, 1 - q * q));
  const mx = S[0] + ux * L1 * q, my = S[1] + uy * L1 * q;
  const e1 = [mx - uy * h, my + ux * h];
  const e2 = [mx + uy * h, my - ux * h];
  const score = (e) => {
    // When reaching downward (W[1] > S[1]), gravity pulls elbows DOWN — penalize mantis elbows floating high near/above shoulder height!
    const minNaturalY = W[1] > S[1] + 0.25 * L1 ? S[1] + 0.16 * (W[1] - S[1]) : S[1] - 0.06 * L1;
    const upPen = (W[1] > S[1] && e[1] < minNaturalY) ? -650 : 0;
    const latScore = e[0] * poleOut * lerp(0.42, 0.10, tuck);
    return e[1] * lerp(1.05, 1.25, tuck) + latScore + upPen;
  };
  const E0 = score(e1) >= score(e2) ? e1 : e2;
  return { E0, W, missPx };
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

const ARM_L1 = 1.14, ARM_L2 = 1.08; // Constant human arm proportions: L1 + L2 = 2.22 head heights, L1 / L2 = 1.056 (never stretches!)

function drawArm({ side, S, collarAt, midX, isSideView, target, k, wear, pose, litSide, rimCol, poleOut, tuck = 0, elbowOverride, touchId, owner }) {
  const lw = lwOf(k);
  const wedding = wear === "wedding";
  const handPose = target.pose ?? "open";
  const G_want = target.at;

  const L1 = ARM_L1 * k, L2 = ARM_L2 * k;
  const sgDx = G_want[0] - S[0], sgDy = G_want[1] - S[1], sgL = hypot(sgDx, sgDy) || 1;
  const gripOff = (handPose === "grip" || handPose === "pull" ? 0.26 : 0.30) * k;
  const W_want = target.dir != null
    ? [G_want[0] - cos(target.dir * D) * gripOff, G_want[1] - sin(target.dir * D) * gripOff]
    : [G_want[0] - (sgDx / sgL) * gripOff * 0.85, G_want[1] - (sgDy / sgL) * gripOff * 0.85];

  const ik = elbowOverride
    ? { E0: elbowOverride, W: W_want, missPx: 0 }
    : solveArmIK(S, W_want, L1, L2, poleOut, tuck);
  const E0 = ik.E0, W = ik.W;

  const fDx = W[0] - E0[0], fDy = W[1] - E0[1], fAng = atan2(fDy, fDx) / D;
  let hDir = target.dir ?? (ik.missPx > 1 ? fAng : atan2(G_want[1] - E0[1], G_want[0] - E0[0]) / D);
  const dAng = ((hDir - fAng + 540) % 360) - 180;
  hDir = fAng + clamp(dAng, -58, 58);
  // Actual achieved grip point at constant arm length (matches G_want when in reach; stops short by ik.missPx when out of reach!)
  const G_actual = [W[0] + cos(hDir * D) * gripOff, W[1] + sin(hDir * D) * gripOff];
  const missPx = ik.missPx > 0.5 ? hypot(G_want[0] - G_actual[0], G_want[1] - G_actual[1]) : 0;

  const C = wedding
    ? { b: M.satin, l: M.satinL, s: M.satinS, d: M.satinD }
    : { b: M.pink, l: M.pinkL, s: M.pinkS, d: M.pinkD };

  const fAt = (u) => l2(E0, W, u);
  const fL = hypot(W[0] - E0[0], W[1] - E0[1]) || 1;
  const fUx = (W[0] - E0[0]) / fL, fUy = (W[1] - E0[1]) / fL;
  const fNx = -fUy, fNy = fUx;
  const shS = (fNx * litSide < 0 ? 1 : -1);
  const armBox = `M${r1(min(S[0], E0[0], W[0]) - k)} ${r1(min(S[1], E0[1], W[1]) - k)}h${r1(3 * k)}v${r1(4 * k)}h${r1(-3 * k)}z`;

  // Bare cold-milk forearm ONLY on house dress; wedding dress has LONG TIGHT SATIN SLEEVES right to the wrist (FIX-1-NELL #12 & k8-road-v2)!
  let foreSvg = "";
  if (!wedding) {
    const foreStart = 0.14;
    const forePts = [fAt(foreStart), fAt(0.45), fAt(0.76), fAt(1.03)];
    const foreW = [0.088 * k, 0.080 * k, 0.066 * k, 0.056 * k];
    const forePol = tube(forePts, foreW, 0.15, 0.28);
    const foreD = curve(orient(forePol));
    const foreShift = curve(orient(forePol.map((p) => [p[0] - litSide * 0.015 * k, p[1]])));
    foreSvg = `<path d="${foreD}" fill="${M.nellSkin}" stroke="${INK}" stroke-width="${r1(lw * 1.80)}" stroke-linejoin="round" paint-order="stroke"/>`
      + clip(foreD,
        fill(curve(tube(forePts.map((p) => [p[0] + fNx * shS * 0.042 * k, p[1] + fNy * shS * 0.042 * k]), foreW.map((v) => v * 0.65), 0.2, 0.2)), M.nellSkinS, 0.56)
        + `<path fill-rule="evenodd" d="${armBox}${foreShift}" fill="${rimCol}" opacity=".76"/>`
        + grainFill(RECT, 0.68)
      );
  }

  // Seamless shoulder join: capA = 0.08 at shoulder S (below collar rim!) + open shoulder-cap weld so sleeves flow out of the dress shoulders, NEVER floating hot-dog tubes over the collar!
  const cuffU = wedding ? 0.99 : 0.18;
  const cuffPt = fAt(cuffU);
  const slSpine = wedding
    ? [S, l2(S, E0, 0.52), E0, l2(E0, cuffPt, 0.36), l2(E0, cuffPt, 0.72), cuffPt]
    : [S, l2(S, E0, 0.34), l2(S, E0, 0.72), E0, cuffPt];
  const slW = wedding
    ? [0.116 * k, 0.104 * k, 0.095 * k, 0.082 * k, 0.068 * k, 0.058 * k]
    : [0.118 * k, 0.148 * k, 0.146 * k, 0.136 * k, 0.122 * k];
  const slPol = tube(slSpine, slW, 0.08, 0.22);
  const slD = curve(orient(slPol));

  const slShift = curve(orient(slPol.map((p) => [p[0] - litSide * 0.017 * k, p[1] + 0.005 * k])));
  let slIn = fill(curve(tube(slSpine.map((p) => [p[0] - litSide * 0.058 * k, p[1] + 0.025 * k]), slW.map((v) => v * 0.76), 0.3, 0.2)), C.s, 0.56);

  // Gathered fabric folds above the rolled elbow cuff (house) or wet clinging diagonal creases down the tight satin sleeve (wedding)
  if (!wedding) {
    const uDx = E0[0] - S[0], uDy = E0[1] - S[1], uL = hypot(uDx, uDy) || 1;
    const uNx = -uDy / uL, uNy = uDx / uL;
    for (const [uPos, arc] of [[0.66, 0.04], [0.80, -0.03], [0.92, 0.04]]) {
      const cp = l2(S, E0, uPos);
      const a = [cp[0] - uNx * 0.12 * k, cp[1] - uNy * 0.12 * k];
      const m = [cp[0] + (uDx / uL) * arc * k, cp[1] + (uDy / uL) * arc * k];
      const b = [cp[0] + uNx * 0.12 * k, cp[1] + uNy * 0.12 * k];
      slIn += swell([a, m, b], 0.014 * k, mix(C.d, INK, 0.38), 0.78);
    }
  } else {
    for (const uPos of [0.22, 0.48, 0.74]) {
      const cp = fAt(uPos);
      const a = [cp[0] - fNx * 0.07 * k - fUx * 0.03 * k, cp[1] - fNy * 0.07 * k - fUy * 0.03 * k];
      const b = [cp[0] + fNx * 0.07 * k + fUx * 0.04 * k, cp[1] + fNy * 0.07 * k + fUy * 0.04 * k];
      slIn += swell([a, cp, b], 0.012 * k, M.satinS, 0.65) + line(poly([a, b], false), M.satinL, max(0.8, 0.0045 * k), 0.72);
    }
  }
  slIn += (wedding ? satinFill(RECT) : clothFill(RECT));
  slIn += `<path fill-rule="evenodd" d="${armBox}${slShift}" fill="${rimCol}" opacity=".70"/>`;

  let cuffSvg = "";
  if (!wedding) {
    // Plump, rounded rolled-up fabric cuff at the elbow (exact target-nell-shot1 & k3-kitchen-v2!)
    const cw = 0.148 * k, ch = 0.088 * k;
    const cPts = [
      [cuffPt[0] - fUx * ch * 0.85 - fNx * cw * 0.94, cuffPt[1] - fUy * ch * 0.85 - fNy * cw * 0.94],
      [cuffPt[0] - fUx * ch * 0.25 - fNx * cw * 1.06, cuffPt[1] - fUy * ch * 0.25 - fNy * cw * 1.06],
      [cuffPt[0] + fUx * ch * 0.34 - fNx * cw * 0.92, cuffPt[1] + fUy * ch * 0.34 - fNy * cw * 0.92],
      [cuffPt[0] + fUx * ch * 0.44, cuffPt[1] + fUy * ch * 0.44],
      [cuffPt[0] + fUx * ch * 0.34 + fNx * cw * 0.92, cuffPt[1] + fUy * ch * 0.34 + fNy * cw * 0.92],
      [cuffPt[0] - fUx * ch * 0.25 + fNx * cw * 1.06, cuffPt[1] - fUy * ch * 0.25 + fNy * cw * 1.06],
      [cuffPt[0] - fUx * ch * 0.85 + fNx * cw * 0.94, cuffPt[1] - fUy * ch * 0.85 + fNy * cw * 0.94],
      [cuffPt[0] - fUx * ch * 0.72, cuffPt[1] - fUy * ch * 0.72],
    ];
    const cd = curve(orient(cPts));
    const rollLine = [cPts[1], [cuffPt[0] - fUx * ch * 0.12, cuffPt[1] - fUy * ch * 0.12], cPts[5]];
    cuffSvg = blob(cd, mix(C.b, C.l, 0.22), lw * 0.88)
      + clip(cd,
        fill(poly([cPts[2], cPts[4], [cPts[4][0] - litSide * 0.22 * k, cPts[4][1]], [cPts[2][0] - litSide * 0.22 * k, cPts[2][1]]]), C.s, 0.45)
        + swell(rollLine, 0.013 * k, mix(C.d, INK, 0.35), 0.72)
        + clothFill(RECT)
      );
  } else {
    // Sleek fitted satin wrist cuff hem
    const cw = 0.064 * k;
    cuffSvg = swell([
      [W[0] - fNx * cw, W[1] - fNy * cw],
      [W[0] + fUx * 0.014 * k, W[1] + fUy * 0.014 * k],
      [W[0] + fNx * cw, W[1] + fNy * cw],
    ], 0.016 * k, M.satinL, 0.85);
  }

  // Seamless shoulder weld patch (covers the inner shoulder-cap ink arc so the sleeve merges into the bodice shoulder like tailored cloth!)
  const uDx0 = E0[0] - S[0], uDy0 = E0[1] - S[1], uL0 = hypot(uDx0, uDy0) || 1;
  const sNx = -uDy0 / uL0, sNy = uDx0 / uL0;
  const weldPts = [
    [S[0] - sNx * slW[0] * 0.92, S[1] - sNy * slW[0] * 0.92],
    [S[0] - (uDx0 / uL0) * 0.04 * k, S[1] - (uDy0 / uL0) * 0.04 * k],
    [S[0] + sNx * slW[0] * 0.92, S[1] + sNy * slW[0] * 0.92],
    [S[0] + (uDx0 / uL0) * 0.12 * k + sNx * slW[0] * 0.85, S[1] + (uDy0 / uL0) * 0.12 * k + sNy * slW[0] * 0.85],
    [S[0] + (uDx0 / uL0) * 0.12 * k - sNx * slW[0] * 0.85, S[1] + (uDy0 / uL0) * 0.12 * k - sNy * slW[0] * 0.85],
  ];
  const sleeveSvg = `<path d="${slD}" fill="${C.b}" stroke="${INK}" stroke-width="${r1(lw * 1.80)}" stroke-linejoin="round" paint-order="stroke"/>`
    + fill(curve(weldPts), C.b) + clip(slD, slIn) + cuffSvg;

  const hObj = drawSimpleHand({ wrist: W, grip: G_actual, dir: hDir, k, side, pose: handPose, litSide, rimCol });

  // Log arm as a NORMAL PERSON (NO creature: true!) so armcheck judges length, ratio, cuff join & midline cross honestly!
  const isHolding = handPose === "grip" || handPose === "pull" || handPose === "clasp" || handPose === "cup" || pose === "hugFromBehind";
  logArm({
    owner: `${owner}.${side}`, shoulder: S, elbow: E0, wrist: W,
    k: 1, headH: k, headW: 0.80 * k, handLen: hypot(hObj.tip[0] - W[0], hObj.tip[1] - W[1]),
    sleeveW: (wedding ? 0.24 : 0.27) * k, cuff: W, glove: W,
    midX, side: isSideView,
    under: target.layer === "back", holding: isHolding,
  });
  logHand({
    owner: `${owner}.${side}`, wrist: W, tip: hObj.tip, grip: G_actual,
    pose: handPose === "pull" ? "grip" : "open", headH: k,
    ...(touchId ? { touch: { id: touchId, at: G_actual } } : {}),
  });

  return { armSvg: foreSvg + sleeveSvg, handSvg: hObj.svg, wrist: W, elbow: E0, grip: G_actual, tip: hObj.tip, miss: missPx };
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
      halfShadow: headOpt.halfShadow ?? 0.50,
      tear: headOpt.tear,
      hairOver,
      floorY,
      hairLen: headOpt.hairLen ?? 0.96,
      showCutUnder: true,
      wear,
      roomTip,
      light: { from: lFrom, col: rimCol, a: o0.light?.a ?? 0.92 },
      t,
    });

    // Detached floor head stays out of headcheck (FIX-1-NELL #13: "only the hanging head stays out of headcheck")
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
      miss: null,
      at,
    };
  }

  // ---- BODY POSTURE & AUTOMATIC LEAN WHEN HAND TARGETS ARE OUT OF REACH (FIX-1-NELL #13: ARMS NEVER STRETCH!)
  const POSE_CFG = {
    stand:         { colH: 4.96, bend: 0,  lean: 0 },
    walk:          { colH: 4.96 - 0.06 * abs(sin(((o0.step ?? t * 0.85) * PI * 2))), bend: 2, lean: 0 },
    bend:          { colH: 4.22, bend: 82, lean: 0 },
    hugFromBehind: { colH: 4.86, bend: 14, lean: 0 },
    kneelPull:     { colH: 3.24, bend: 24, lean: 0 },
    kneelLean:     { colH: 3.06, bend: 16, lean: o0.lean ?? 18 },
    lunge:         { colH: 0.52, bend: 0,  lean: 0 },
  }[pose];

  const bendAmt = o0.bend ?? POSE_CFG.bend;
  const leanAmt = o0.lean ?? POSE_CFG.lean;
  const breath = (headOpt.face === "dead" ? 0 : 1) * sin(t * 1.55) * 0.012;
  let collarX = (o0.collarAt ? o0.collarAt[0] : x) + sY * sin(min(68, bendAmt) * D) * 0.72 * k + sin(leanAmt * D) * 0.32 * k;
  let collarY = (o0.collarAt ? o0.collarAt[1] : y - POSE_CFG.colH * k) + breath * k;

  const rawHands = o0.hands;
  const inL = o0.handL ?? (Array.isArray(rawHands) ? rawHands[0] : rawHands?.L);
  const inR = o0.handR ?? (Array.isArray(rawHands) ? rawHands[1] : rawHands?.R);

  // Pre-check reach against constant arm length (2.22 * k + gripOff); if an explicit hand point is out of reach, the body leans further toward it!
  let extraLeanDeg = 0;
  if (!o0.collarAt && pose !== "lunge" && (inL || inR)) {
    const B0 = makeBodyFrame({ collarX, collarY, k, yaw, bend: bendAmt, lean: leanAmt, sway: 0, wear });
    const sL0 = B0.p([ 0.33, 0.30, 0]), sR0 = B0.p([-0.33, 0.30, 0]);
    const maxR = (ARM_L1 + ARM_L2 + 0.24) * k;
    let pullX = 0, pullY = 0, nOver = 0;
    for (const [inp, sh0] of [[inL, sL0], [inR, sR0]]) {
      const pt = Array.isArray(inp) ? inp : inp?.at;
      if (!pt) continue;
      const dx = pt[0] - sh0[0], dy = pt[1] - sh0[1], d = hypot(dx, dy);
      if (d > maxR) {
        const need = d - maxR;
        pullX += (dx / d) * need;
        pullY += (dy / d) * need;
        nOver++;
      }
    }
    if (nOver > 0) {
      pullX /= nOver; pullY /= nOver;
      const maxShiftX = 0.76 * k, maxShiftY = 0.48 * k;
      const shiftX = clamp(pullX, -maxShiftX, maxShiftX);
      const shiftY = clamp(pullY, -0.18 * k, maxShiftY);
      collarX += shiftX;
      collarY += shiftY;
      extraLeanDeg = clamp((shiftX / k) * 22, -26, 26);
    }
  }

  const swObj = headOpt.swing ?? o0.swing ?? null;
  const B = makeBodyFrame({
    collarX, collarY, k, yaw,
    bend: bendAmt, lean: leanAmt + extraLeanDeg * 0.45,
    sway: (o0.sway ?? 0) + (pose === "walk" ? sin((o0.step ?? t * 0.85) * TAU) * 0.30 : 0),
    wear,
  });

  const isOverBend = bendAmt >= 72 && cY > 0.2 && pose === "bend";
  const shL3 = isOverBend ? [collarX + 0.56 * k, collarY + 0.04 * k, 0.1] : B.p([ 0.335, 0.38, 0]);
  const shR3 = isOverBend ? [collarX - 0.56 * k, collarY + 0.04 * k, 0.1] : B.p([-0.335, 0.38, 0]);
  const shL = [shL3[0], shL3[1]], shR = [shR3[0], shR3[1]];

  const fDir = abs(sY) > 0.25 ? sign(sY) : 1;
  let defL, defR, defPoseL = "open", defPoseR = "open", defLayerL = null, defLayerR = null;
  if (mode === "held") {
    // Cupped hands hold her lifted head high enough that hair ends above a full hand's width of empty air!
    const liftY = collarY - 1.30 * k;
    defL = [collarX + cY * 0.40 * k, liftY + 0.08 * k];
    defR = [collarX - cY * 0.40 * k, liftY + 0.08 * k];
    defPoseL = "cup"; defPoseR = "cup";
  } else if (pose === "stand") {
    if (abs(sY) > 0.72) {
      defL = [collarX + fDir * 0.14 * k, collarY + 2.04 * k];
      defR = [collarX + fDir * 0.06 * k, collarY + 2.06 * k];
    } else {
      const claspAt = B.p([0, 1.98, 0.26]);
      defL = [claspAt[0] + 0.05 * k * cY, claspAt[1] + 0.03 * k];
      defR = [claspAt[0] - 0.05 * k * cY, claspAt[1]];
      defPoseL = "clasp"; defPoseR = "clasp";
    }
  } else if (pose === "walk") {
    const ph = (o0.step ?? t * 0.85) * TAU;
    defL = [shL[0] + cY * 0.18 * k - sY * sin(ph) * 0.18 * k, collarY + 2.04 * k];
    defR = [shR[0] - cY * 0.18 * k + sY * sin(ph) * 0.18 * k, collarY + 2.04 * k];
  } else if (pose === "kneelPull") {
    const dir = sY < -0.1 ? -1 : sY > 0.1 ? 1 : -1;
    defR = [collarX + dir * 1.12 * k, collarY + 1.54 * k];
    defL = [collarX + dir * 0.74 * k, collarY + 1.62 * k];
    defPoseL = "pull"; defPoseR = "pull";
  } else if (pose === "bend") {
    // Front-over-Jack bend (k5-ear-v2): both long arms curve round on left and right to his knot in front!
    defR = [collarX - 0.28 * k, collarY + 1.86 * k];
    defL = [collarX + 0.16 * k, collarY + 1.90 * k];
    defPoseL = "pull"; defPoseR = "pull";
    defLayerL = "hands"; defLayerR = "hands";
  } else if (pose === "lunge") {
    defR = [collarX - 0.44 * k, collarY + 1.48 * k];
    defL = [collarX - 0.08 * k, collarY + 1.56 * k];
    defPoseL = "pull"; defPoseR = "pull";
    defLayerL = "hands"; defLayerR = "hands";
  } else if (pose === "hugFromBehind") {
    // Arms close snugly round a person in front of her (k7-body: hands cross inward to hold his wrists down!)
    defL = [collarX + 0.08 * k * (cY >= 0 ? 1 : -1), collarY + 1.64 * k];
    defR = [collarX - 0.12 * k * (cY >= 0 ? 1 : -1), collarY + 1.52 * k];
    defPoseL = "grip"; defPoseR = "grip";
    defLayerL = "hands"; defLayerR = "hands";
  } else if (pose === "kneelLean") {
    defR = [shR[0] - 0.14 * k, y - 0.26 * k];
    defL = [collarX + 1.18 * k, y - 0.08 * k];
    defPoseR = "limp"; defPoseL = "open";
  }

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
    const hL = B.p([0.12, 1.86, 0]), kL = B.p([0.11, 3.30, 0]), aL = B.p([0.09, 4.72, 0]);
    const hR = B.p([-0.12, 1.86, 0]), kR = B.p([-0.11, 3.30, 0]), aR = B.p([-0.09, 4.72, 0]);
    const pel = B.spineAt(1.85);
    logLeg({ owner: `${owner}.L`, fig: owner, hip: hL, knee: kL, ankle: aL, heel: aL, toe: [aL[0], aL[1] + 0.1 * k], pelvis: pel, headH: k, fwd: [sY, 0], planted: true });
    logLeg({ owner: `${owner}.R`, fig: owner, hip: hR, knee: kR, ankle: aR, heel: aR, toe: [aR[0], aR[1] + 0.1 * k], pelvis: pel, headH: k, fwd: [sY, 0], planted: true });
  } else if (pose === "kneelPull" || pose === "kneelLean") {
    const waistPt = B.spineAt(1.76);
    const backDir = sY >= 0 ? -1 : 1;
    const kn = [waistPt[0] - backDir * 0.18 * k, y - 0.12 * k];
    const Lth = 1.24 * k, Lsh = 1.16 * k;
    const dyTh = clamp(kn[1] - waistPt[1], 0.45 * k, Lth * 0.98);
    const hipTrue = [kn[0] + backDir * sqrt(max(0, Lth * Lth - dyTh * dyTh)), kn[1] - dyTh];
    const ank = [kn[0] + backDir * Lsh, y - 0.10 * k], toe = [ank[0] + backDir * 0.26 * k, y - 0.02 * k];
    logLeg({ owner: `${owner}.L`, fig: owner, hip: hipTrue, knee: kn, ankle: ank, heel: ank, toe, pelvis: hipTrue, headH: k, fwd: [sY, 0], planted: false, drawnFold: true });
    logLeg({ owner: `${owner}.R`, fig: owner, hip: hipTrue, knee: kn, ankle: ank, heel: ank, toe, pelvis: hipTrue, headH: k, fwd: [sY, 0], planted: false, drawnFold: true });
  }

  const dressSvg = drawDress(B, { wear, pose }, litSide, rimCol);
  const collarSvg = pose === "lunge" ? "" : drawCollar(B, wear, litSide);
  const neckObj = drawNeckStump(B, mode === "on", ribbonOpt, litSide, rimCol);

  const poleL = sign(shL[0] - collarX) || 1;
  const poleR = sign(shR[0] - collarX) || -1;
  const hugTuck = pose === "hugFromBehind" ? 0.92 : pose === "stand" ? 0.76 : (pose === "kneelPull" ? 0.62 : 0);
  const tuckL = pose === "kneelPull" && targL.layer === "back" ? 0.06 : hugTuck;
  const tuckR = pose === "kneelPull" && targR.layer === "back" ? 0.06 : hugTuck;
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
  const isSideView = abs(sY) > 0.78;
  const armL = drawArm({ side: "L", S: shL, collarAt: collarRoot, midX: collarX, isSideView, target: targL, k, wear, pose, litSide, rimCol, poleOut: poleL, tuck: tuckL, touchId: touchSelf, owner });
  const armR = drawArm({ side: "R", S: shR, collarAt: collarRoot, midX: collarX, isSideView, target: targR, k, wear, pose, litSide, rimCol, poleOut: poleR, tuck: tuckR, touchId: touchSelf, owner });

  // ---- HEAD PLACEMENT & FLAT EMERALD SILK RIBBON
  let headBackInBody = "", headLayer = "", neckRibFront = "", ribBack = "", ribFront = "";
  let headAt = {
    head: neckObj.cutAt, crown: neckObj.cutAt, chin: neckObj.cutAt,
    mouth: neckObj.cutAt, eyeL: null, eyeR: null, eyes: [], bow: neckObj.cutAt,
  };

  if (mode !== "off") {
    const hSide = headOpt.side ?? (sY < -0.10 ? -1 : 1);
    const swDx = swObj ? swObj.dx : 0;
    const swDy = swObj ? swObj.dy : 0;
    const swAng = swObj ? swObj.angle : 0;
    const hairLag = swObj ? swObj.hairLag : 0;

    let hx, hy, hyaw, hroll, hpitch = headOpt.pitch ?? 0, showCutUnder = mode !== "on", occludeBehindBody = false;

    if (mode === "on") {
      hx = headOpt.x ?? (neckObj.cutAt[0] + swDx * 0.10);
      hy = headOpt.y ?? (collarY - 0.65 * k);
      hyaw = headOpt.yaw ?? yaw;
      hroll = (headOpt.roll ?? headOpt.tilt ?? 0) + swAng * 0.12;
    } else if (mode === "side") {
      // Shot 1 (k1-first-v2): big, to the LEFT of her chest, lower than her shoulder, tilted ~35 deg, face to us!
      const drop = (headOpt.drop ?? 1.04) * k;
      const lat = hSide * (headOpt.out ?? 0.68) * k;
      hx = headOpt.x ?? (neckObj.cutAt[0] + lat + swDx);
      hy = headOpt.y ?? (neckObj.cutAt[1] + drop + swDy);
      hyaw = headOpt.yaw ?? clamp(yaw * 0.15, -14, 14);
      hroll = (headOpt.roll ?? headOpt.tilt ?? (hSide * 35)) - swAng * 0.85;
      showCutUnder = abs(hroll) > 55;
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
      // Shot 16 (k5-ear-v2 + DESIGN.md): seen from the front over him, head upside down below the neck stump, lips at his ear!
      const drop = (headOpt.drop ?? 1.06) * k;
      const latOff = headOpt.out != null ? hSide * headOpt.out * k : hSide * 0.14 * k;
      hx = headOpt.x ?? (neckObj.cutAt[0] + latOff + swDx);
      hy = headOpt.y ?? (neckObj.cutAt[1] + drop + swDy);
      hyaw = headOpt.yaw ?? (hSide < 0 ? -10 : 10);
      hroll = (headOpt.roll ?? headOpt.tilt ?? 164) - swAng;
      showCutUnder = true;
    } else if (mode === "held") {
      // Shot 12 (k3-kitchen-v2, FIX-1-NELL #8): lifted high so hair ends at jaw & leaves 1 full hand's width of empty air above neck stump!
      hx = headOpt.x ?? collarX;
      hy = headOpt.y ?? (collarY - 1.46 * k);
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
      partSide: headOpt.partSide,
      gathered: mode === "held" ? 1 : 0,
      floorY: pose === "lunge" && mode === "chest" ? (hy + 0.62 * k) : null,
      hairLen: headOpt.hairLen,
      showCutUnder,
      wear,
      roomTip,
      light: { from: lFrom, col: rimCol, a: o0.light?.a ?? 0.9 },
      t,
    });

    // FIX-1-NELL #13: Log head ON the neck as a NORMAL PERSON (hidden: false!) so headcheck judges it; ONLY the hanging head stays out of headcheck!
    if (mode === "on") {
      const jawPt = hd.at.jawBase;
      const neckTopPt = l2(jawPt, [hx, hy], 0.35);
      logHead({
        owner, head: [hx, hy], rot: hroll, headH: k, headW: 0.80 * k,
        jaw: jawPt, neckTop: neckTopPt, neckBase: neckObj.baseAt,
        view: abs(hyaw) > 115 ? "back" : abs(hyaw) > 55 ? "side" : "front",
        hidden: false,
      });
    }

    let bowAt = neckObj.cutAt;
    if (ribbonOpt.on !== false) {
      const bandH = 0.115 * k;
      if (mode === "on") {
        const ny = collarY - 0.01 * k, nw = 0.156 * k;
        if ((ribbonOpt.gapLine ?? 0) > 0.02) {
          ribFront += swell([[collarX - nw * 0.85, ny + 0.062 * k], [collarX, ny + 0.078 * k], [collarX + nw * 0.85, ny + 0.062 * k]], 0.016 * k * ribbonOpt.gapLine, M.cutEdge, 0.95);
        }
        ribFront += drawNeckChoker(collarX, ny, nw, bandH * 0.90, k, litSide, 0.024);
        const bowAngle = (ribbonOpt.bowSide ?? 0.12) * 45;
        bowAt = [collarX + sin((bowAngle + yaw) * D) * nw * 0.72, ny + 0.032 * k];
        if (cos((bowAngle + yaw) * D) > -0.25 || cY < -0.5) {
          const bx = cY < -0.5 ? collarX : bowAt[0];
          ribFront += drawSilkBow({ x: bx, y: bowAt[1], w: 0.285 * k, rot: 0, fray, t, gVec, tails: "two", tailLen: 0.64 });
        }
      } else if (mode === "side") {
        // EXACT k1-first-v2 / target-nell-shot1:
        // 1) Emerald ribbon wraps right from the outer sides of the neck stump base down into a deep V-loop & loose bow on her collarbone!
        // 2) ONE long flat vertical band (0.12 * k wide) goes straight down under weight BEHIND her copper hair to the head!
        const ny = neckObj.cutAt[1] + 0.075 * k, nw = neckObj.wTop * 1.08;
        const knotX = neckObj.cutAt[0] + hSide * nw * 0.12, knotY = ny + 0.145 * k;
        neckRibFront = drawNeckChoker(neckObj.cutAt[0], ny, nw, bandH * 0.82, k, litSide, 0.135)
          + drawSilkBow({ x: knotX, y: knotY, w: 0.29 * k, rot: 0, fray, t, gVec, tails: "two", tailLen: 0.52 });
        const bandStart = [knotX - 0.015 * k, knotY + 0.02 * k];
        const bandEnd   = [lerp(bandStart[0], hx, 0.18), hy + 0.06 * k];
        ribBack = drawSilkStrip(bandStart, bandEnd, k, { fray, slack: ribbonOpt.slack ?? 0, gVec, turnSide: -hSide, width: 0.118 });
        bowAt = [knotX, knotY];
      } else if (mode === "held") {
        const rBase = [hx, hy + 0.44 * k];
        bowAt = rBase;
        const eL = [hx - 0.06 * k, hy + 0.42 * k], eL2 = [hx - 0.11 * k, collarY - 0.46 * k];
        const eR = [hx + 0.05 * k, hy + 0.42 * k], eR2 = [hx + 0.08 * k, collarY - 0.42 * k];
        ribBack = drawSilkStrip(eL, eL2, k, { fray, slack: 0.08, gVec, turnSide: -1, width: 0.082 })
          + drawSilkStrip(eR, eR2, k, { fray, slack: 0.06, gVec, turnSide: 1, width: 0.082 });
      } else {
        // chest, ear (k5-ear-v2), backDown: taut flat 0.12*k band from neck opening down INTO the thin dark cut edge at the chin end!
        // Drawn in ribBack (behind hd.front skull!) with the small bow just OUTSIDE the chin cut so the ribbon NEVER paints a green bar across her chin/lips!
        const headAnchor = hd.at.jawBase;
        const collarAnchor = mode === "backDown" && cY > 0.15
          ? [neckObj.cutAt[0] + hSide * 0.14 * k, neckObj.cutAt[1] + 0.03 * k]
          : [neckObj.cutAt[0], neckObj.cutAt[1] + 0.01 * k];

        if (mode === "backDown" && cY > 0.15) {
          const ny = neckObj.cutAt[1] + 0.18 * k, nw = neckObj.wTop * 1.06;
          neckRibFront = drawNeckChoker(neckObj.cutAt[0], ny, nw, bandH * 0.86, k, litSide, 0.065)
            + drawSilkBow({ x: neckObj.cutAt[0] - hSide * 0.02 * k, y: ny + 0.065 * k, w: 0.29 * k, rot: 0, fray, t, gVec, tails: "two", tailLen: 0.56 });
        }

        const strip = drawSilkStrip(collarAnchor, headAnchor, k, {
          fray, slack: ribbonOpt.slack ?? 0, gVec, turnSide: hSide, width: 0.118,
        });
        const distCH = max(1, hypot(collarAnchor[0] - headAnchor[0], collarAnchor[1] - headAnchor[1]));
        const bowPos = l2(headAnchor, collarAnchor, min(0.36, (0.075 * k) / distCH));
        const headBow = (mode === "backDown" && cY > 0.15) ? ""
          : drawSilkBow({ x: bowPos[0], y: bowPos[1], w: 0.30 * k, rot: hroll + 180, fray, t, gVec, tails: "none" });

        bowAt = bowPos;
        ribBack = strip + headBow;
      }
    }

    if (mode === "on") {
      if (cY < -0.35) {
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
        B.seen(90, 1.36), B.seen(90, 3.66),
        B.seen(-90, 3.66), B.seen(-90, 1.36),
      ]);
      headLayer = `<clipPath id="${maskId}"><path clip-rule="evenodd" d="${RECT}${occBox}"/></clipPath>`
        + `<g clip-path="url(#${maskId})">${ribBack}${hd.back}${hd.front}</g>${ribFront}`;
    } else if (mode === "held") {
      // Ribbon ends hang behind/below the lifted head, keeping the air gap below completely clear!
      headLayer = ribBack + hd.back + hd.front;
    } else {
      // ribBack (Shot 1 long vertical band!) sits BEHIND hd.back (her hair!), while ribFront sits at the cut attachment!
      headLayer = ribBack + hd.back + hd.front + ribFront;
    }

    headAt = { ...hd.at, bow: bowAt };
  }

  // ---- ASSEMBLE THE 4 COMPOSITING LAYERS: { back, front, hands, head }
  // Keep each arm's sleeve+forearm+hand TOGETHER in its assigned layer so hair or props never split a hand from its forearm!
  let back = defs + headBackInBody;
  let front = "";
  let hands = "";

  if (targR.layer === "back") back += armR.armSvg + armR.handSvg;
  if (targL.layer === "back") back += armL.armSvg + armL.handSvg;

  if (pose === "lunge") {
    back += legsSvg;
    front += dressSvg + neckObj.svg + neckRibFront;
  } else {
    // Draw shoulder/front arms BEHIND collarSvg & neckObj so sleeves tuck seamlessly under the wide boat collar edge!
    back += legsSvg + dressSvg;
    front += neckObj.svg + collarSvg + neckRibFront;
  }

  let frontArms = "";
  for (const [targ, arm] of [[targR, armR], [targL, armL]]) {
    if (targ.layer === "front") {
      frontArms += arm.armSvg + arm.handSvg;
    } else if (targ.layer === "hands") {
      hands += arm.armSvg + arm.handSvg;
    }
  }
  if (pose !== "lunge") {
    // Upper shoulder joins tuck cleanly behind collarSvg while forearms & hands clasp in front of the dress!
    front = frontArms + neckObj.svg + collarSvg + neckRibFront;
  } else {
    front += frontArms;
  }

  paperOff();

  const miss = (armL.miss > 0.5 || armR.miss > 0.5)
    ? { L: r1(armL.miss), R: r1(armR.miss), px: r1(max(armL.miss, armR.miss)) }
    : null;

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
    waist: B.spineAt(1.36),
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
    miss,
    at,
  };
}

// Standalone flat emerald silk ribbon helper for detached/cut/hanging ribbon shots & macro views
export function nellRibbon(o = {}) {
  const k = o.k ?? 220;
  const from = o.from ?? [540, 200], to = o.to ?? [540, 500];
  let s = drawSilkStrip(from, to, k, {
    fray: o.fray ?? 0.15,
    slack: o.slack ?? 0,
    gVec: o.gVec ?? [0, 1],
    turnSide: o.turnSide ?? 1,
    width: o.width ?? 0.120,
  });
  if (o.bow) {
    s += drawSilkBow({
      x: to[0], y: to[1], w: 0.33 * k,
      rot: o.bowRot ?? 0, fray: o.fray ?? 0.15,
      t: o.t ?? 0, gVec: o.gVec ?? [0, 1], tails: o.tails ?? "none",
    });
  }
  return s;
}
