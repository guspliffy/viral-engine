import { clamp, mix, rad } from '../legend-gr-nell/ink.mjs';
import {
  add, sub, len, unit, rot, sides, sign, UPPER_LEN, LOWER_LEN, parseHand, solveArm2Bone, handOffset,
} from './jack-rig.mjs';

const kp = (ox, oy, k, px, py) => [(px - ox) * 1000 / k, (py - oy) * 1000 / k];
const mix2 = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t)];
export const soft = (a, b, x) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

// Pixel-exact keyframes from the ruler sheets (normalized to belt origin = [0, 0], k = 1000)
const buildKey = (ox, oy, k, pts, extra) => {
  const out = { ox, oy, rk: k, ...extra };
  for (const [key, val] of Object.entries(pts)) out[key] = kp(ox, oy, k, val[0], val[1]);
  return out;
};

export const POSE_KEYS = {
  // Exact B1b standing keyframe (297, 700, k=210) -> zero jump at stand <-> bent mix=0!
  stand: buildKey(297, 700, 210, {
    neck: [296, 248], headAt: [296, 156], collarTopR: [252, 272], collarTopL: [348, 272],
    collarR: [248, 350], collarL: [350, 350], knot: [298, 342], tieTip: [293, 680],
    shoulderR: [164, 370], shoulderL: [452, 370], elbowR: [104, 618], elbowL: [476, 626],
    wristR: [162, 830], wristL: [448, 864], gripR: [175, 920], gripL: [434, 960],
    waistR: [192, 682], waistL: [402, 682], hipR: [218, 820], hipL: [372, 820],
    kneeR: [218, 1295], kneeL: [370, 1295], ankleR: [232, 1650], ankleL: [356, 1660],
  }, {
    headRoll: -1.2, beltTilt: 0, floorY: 5238,
    wStand: 1, wBent: 0, wKneel: 0, wFloor: 0,
  }),

  // Exact jack-bent.jpg ruler (belt 736, 594, k=180): Point 3 — head hangs forward 40 px below shoulder line (384 -> 424),
  // pitch +25, chin near knot, shoulders highest line, feet 1.1 head heights apart (202 px outer-to-outer)
  bent: buildKey(736, 594, 180, {
    neck: [730, 466], headAt: [728, 424], collarTopR: [678, 434], collarTopL: [776, 428],
    collarR: [684, 512], collarL: [780, 506], knot: [734, 506], tieTip: [737, 688],
    shoulderR: [626, 386], shoulderL: [828, 382], elbowR: [622, 574], elbowL: [844, 574],
    wristR: [695, 546], wristL: [826, 744], gripR: [726, 518], gripL: [826, 804],
    waistR: [676, 594], waistL: [802, 584], hipR: [683, 650], hipL: [789, 646],
    kneeR: [674, 866], kneeL: [800, 865], ankleR: [686, 1080], ankleL: [788, 1084],
  }, {
    headRoll: -3, beltTilt: -5, floorY: 3011,
    wStand: 0, wBent: 1, wKneel: 0, wFloor: 0,
  }),

  // Exact jack-kneel.jpg ruler (belt 350, 1404, k=285): Point 2 neck/collar + Point 4 left arm (el 560,1440, wr 530,1235)
  kneel: buildKey(350, 1404, 285, {
    neck: [535, 818], headAt: [520, 688], collarTopR: [452, 868], collarTopL: [615, 890],
    collarR: [446, 958], collarL: [602, 976], knot: [535, 948], tieTip: [400, 1406],
    shoulderR: [292, 938], shoulderL: [675, 1028], elbowR: [182, 1222], elbowL: [560, 1440],
    wristR: [300, 1145], wristL: [530, 1235], gripR: [360, 1070], gripL: [540, 1145],
    waistR: [204, 1362], waistL: [458, 1446], hipR: [224, 1495], hipL: [442, 1545],
    kneeR: [255, 1785], kneeL: [455, 1795], ankleR: [175, 1815], ankleL: [525, 1820],
  }, {
    headRoll: -16, beltTilt: 18, floorY: 1372,
    wStand: 0, wBent: 0, wKneel: 1, wFloor: 0,
  }),

  // Exact jack-floor.jpg ruler (belt 505, 1234, k=225): Point 2 neck/collar V (505,905) + Point 3 fists
  floor: buildKey(505, 1234, 225, {
    neck: [500, 855], headAt: [492, 748], collarTopR: [446, 892], collarTopL: [560, 886],
    collarR: [455, 950], collarL: [584, 940], knot: [508, 932], tieTip: [510, 1272],
    shoulderR: [318, 955], shoulderL: [650, 960], elbowR: [330, 1210], elbowL: [640, 1170],
    wristR: [440, 1070], wristL: [590, 1075], gripR: [483, 1000], gripL: [553, 1003],
    waistR: [375, 1254], waistL: [608, 1230], hipR: [378, 1345], hipL: [600, 1350],
    kneeR: [85, 1275], kneeL: [770, 978], ankleR: [400, 1490], ankleL: [832, 1435],
  }, {
    headRoll: -5, beltTilt: -5, floorY: 1116,
    wStand: 0, wBent: 0, wKneel: 0, wFloor: 1,
  }),

  // Exact jack-lap.jpg ruler (belt 295, 1545, k=285; soaked suit, NO ring on right hand!)
  lap: buildKey(295, 1545, 285, {
    neck: [318, 1020], headAt: [276, 892], collarTopR: [255, 1086], collarTopL: [386, 1080],
    collarR: [355, 1118], collarL: [396, 1126], knot: [376, 1120], tieTip: [418, 1456],
    shoulderR: [152, 1192], shoulderL: [425, 1205], elbowR: [58, 1545], elbowL: [440, 1435],
    wristR: [232, 1654], wristL: [435, 1585], gripR: [352, 1702], gripL: [455, 1635],
    waistR: [220, 1545], waistL: [375, 1510], hipR: [280, 1580], hipL: [395, 1565],
    kneeR: [495, 1615], kneeL: [545, 1595], ankleR: [620, 1665], ankleL: [660, 1650],
  }, {
    headRoll: -32, beltTilt: -8, floorY: 740,
    wStand: 0, wBent: 0, wKneel: 0, wFloor: 0,
  }),

  // Exact k2-table.jpg (belt 260, 1860, k=440; over his right shoulder, NO ring on right hand!)
  table: buildKey(260, 1860, 440, {
    neck: [105, 1320], headAt: [65, 1110], collarTopR: [0, 1405], collarTopL: [215, 1338],
    collarR: [135, 1408], collarL: [206, 1402], knot: [242, 1360], tieTip: [250, 1435],
    shoulderR: [280, 1480], shoulderL: [390, 1445], elbowR: [545, 1810], elbowL: [445, 1555],
    wristR: [806, 1615], wristL: [495, 1495], gripR: [932, 1485], gripL: [525, 1475],
    waistR: [95, 1875], waistL: [410, 1845], hipR: [320, 1860], hipL: [495, 1710],
    kneeR: [880, 1865], kneeL: [735, 1545], ankleR: [1060, 1920], ankleL: [1045, 1890],
  }, {
    headRoll: 12, beltTilt: -4, floorY: 136,
    wStand: 0, wBent: 0, wKneel: 0, wFloor: 0,
  }),
};

// Exact 2-bone 2D IK for constant thigh & shin length during stand -> floor way down (Point 4)
const STAND_HIP_Y = POSE_KEYS.stand.hipR[1];
const STAND_FLOOR_Y = POSE_KEYS.stand.floorY;
const STAND_HIP_H = STAND_FLOOR_Y - STAND_HIP_Y;
const dist2 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const L_THIGH = dist2(POSE_KEYS.stand.kneeR, POSE_KEYS.stand.hipR);
const L_SHIN_R = dist2(POSE_KEYS.stand.ankleR, POSE_KEYS.stand.kneeR);
const L_SHIN_L = dist2(POSE_KEYS.stand.ankleL, POSE_KEYS.stand.kneeL);
const ANK_H_R = STAND_FLOOR_Y - POSE_KEYS.stand.ankleR[1];
const ANK_H_L = STAND_FLOOR_Y - POSE_KEYS.stand.ankleL[1];

function solveLegIK(H, A, L1, L2, bendSign) {
  let D = sub(A, H), d = len(D) || 1;
  const minD = Math.abs(L1 - L2) + 40, maxD = L1 + L2 - 1;
  let Aeff = A;
  if (d > maxD || d < minD) {
    const dc = clamp(d, minD, maxD);
    Aeff = add(H, [D[0] / d, D[1] / d], dc);
    D = sub(Aeff, H);
    d = dc;
  }
  const a = (L1 * L1 - L2 * L2 + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, L1 * L1 - a * a));
  const uD = [D[0] / d, D[1] / d];
  const outN = [bendSign * uD[1], -bendSign * uD[0]];
  const K = [H[0] + uD[0] * a + outN[0] * h, H[1] + uD[1] * a + outN[1] * h];
  return { K, A: Aeff };
}

function wayDownFloorY(uRaw) {
  const u = clamp(uRaw / 0.98);
  const hipFrac = mix(1.0, 0.52, soft(0, 1, u));
  return STAND_HIP_Y + STAND_HIP_H * hipFrac;
}

function blendStandToFloor(kA, kB, mixVal) {
  const u = clamp(mixVal / 0.98);
  const uHip = soft(0, 1, u);
  const uPart = soft(0.42, 0.86, u); // knees part cleanly between frames 7 and 9
  const uTor = soft(0.08, 0.92, u);
  const uHd = soft(0.12, 0.96, u);
  const uHnd = soft(0.06, 0.90, u);
  const midArc = 4 * u * (1 - u);
  const crouchY = 48 * midArc;

  const hipFrac = mix(1.0, 0.52, uHip);
  const floorY = STAND_HIP_Y + STAND_HIP_H * hipFrac;
  const waistR = mix2(kA.waistR, [-510, 40], uHip);
  const waistL = mix2(kA.waistL, [500, -10], uHip);
  const hipR = [mix(kA.hipR[0], -415, uPart), STAND_HIP_Y];
  const hipL = [mix(kA.hipL[0], 415, uPart), STAND_HIP_Y];

  // Right ankle widens gently on descent then slides inward as right knee folds out;
  // left ankle widens cleanly on the floor so both knees stay widely parted and readable.
  const ankRx = mix(kA.ankleR[0], -430, soft(0.05, 0.45, u)) + mix(0, 210, uPart);
  const ankRy = floorY - ANK_H_R * mix(1, 0.80, uPart);
  const ankLx = mix(kA.ankleL[0], 450, soft(0.05, 0.45, u)) + mix(0, 420, uPart);
  const ankLy = floorY - ANK_H_L;

  const legR = solveLegIK(hipR, [ankRx, ankRy], L_THIGH, L_SHIN_R, -1);
  const legL = solveLegIK(hipL, [ankLx, ankLy], L_THIGH, L_SHIN_L, 1);

  const out = {
    beltTilt: mix(kA.beltTilt, kB.beltTilt, uHip),
    headRoll: mix(kA.headRoll, kB.headRoll, uHd) - 2.5 * midArc,
    floorY,
    hipFrac,
    isWayDown: true,
    wStand: mix(1, 0, soft(0, 0.32, u)),
    wBent: 0,
    wKneel: 0,
    wFloor: soft(0.55, 0.92, u),
    waistR, waistL, hipR, hipL,
    kneeR: legR.K, kneeL: legL.K,
    ankleR: legR.A, ankleL: legL.A,
  };

  for (const k of ['shoulderR', 'shoulderL', 'collarTopR', 'collarTopL', 'collarR', 'collarL', 'knot', 'tieTip']) {
    const p = mix2(kA[k], kB[k], uTor);
    out[k] = [p[0], p[1] + crouchY];
  }
  out.neck = [mix(kA.neck[0], kB.neck[0], uHd), mix(kA.neck[1], kB.neck[1], uHd) + crouchY * 0.9];
  out.headAt = [mix(kA.headAt[0], kB.headAt[0], uHd), mix(kA.headAt[1], kB.headAt[1], uHd) + crouchY * 0.9];

  const viaR = [-220 * Math.sin(Math.PI * clamp(u * 1.3)), 36 * midArc];
  const viaL = [110 * midArc, -18 * midArc];
  out.elbowR = add(mix2(kA.elbowR, kB.elbowR, uHnd), [viaR[0] * 0.62, viaR[1] + crouchY * 0.45]);
  out.wristR = add(mix2(kA.wristR, kB.wristR, uHnd), viaR);
  out.gripR = add(mix2(kA.gripR, kB.gripR, uHnd), viaR);
  out.elbowL = add(mix2(kA.elbowL, kB.elbowL, uHnd), [viaL[0] * 0.65, viaL[1] + crouchY * 0.45]);
  out.wristL = add(mix2(kA.wristL, kB.wristL, uHnd), viaL);
  out.gripL = add(mix2(kA.gripL, kB.gripL, uHnd), viaL);
  return out;
}

// Movement-order pose blending (adapted from moves-ground.mjs kneel & sitFloor, moves-pair.mjs pull):
// Knees lead -> hips settle -> torso counterbalances & follows -> head settles -> hands arc via curved paths
function blendKeys(kA, kB, u, fromName, toName) {
  if (fromName === 'stand' && toName === 'floor') return blendStandToFloor(kA, kB, u);
  const uLeg = soft(0.0, 0.78, u);
  const uHip = soft(0.08, 0.88, u);
  const uTor = soft(0.14, 0.94, u);
  const uHd = soft(0.18, 0.98, u);
  const uHnd = soft(0.06, 0.92, u);
  const midArc = 4 * u * (1 - u);

  // Subtle forward crouch counterbalance in middle of descent (like 40*c*(1-b) in sitFloor)
  const downStep = (fromName === 'stand' && toName === 'bent') || (fromName === 'bent' && toName === 'kneel')
    || (fromName === 'kneel' && toName === 'floor') || (fromName === 'stand' && toName === 'floor');
  const crouchY = downStep ? 52 * midArc : 0;

  const out = {
    beltTilt: mix(kA.beltTilt, kB.beltTilt, uHip),
    headRoll: mix(kA.headRoll, kB.headRoll, uHd) + (downStep ? -3 * midArc : 0),
    floorY: mix(kA.floorY, kB.floorY, uLeg),
    wStand: mix(kA.wStand, kB.wStand, soft(0, 0.45, u)),
    wBent: mix(kA.wBent, kB.wBent, uTor),
    wKneel: mix(kA.wKneel, kB.wKneel, uLeg),
    wFloor: mix(kA.wFloor, kB.wFloor, soft(0.28, 0.95, u)),
  };

  for (const k of ['waistR', 'waistL', 'hipR', 'hipL']) out[k] = mix2(kA[k], kB[k], uHip);
  for (const k of ['kneeR', 'kneeL', 'ankleR', 'ankleL']) out[k] = mix2(kA[k], kB[k], uLeg);
  // Smooth outward-then-up swing for raised left leg during kneel <-> floor so shin never inverts
  if ((fromName === 'kneel' && toName === 'floor') || (fromName === 'floor' && toName === 'kneel')) {
    out.kneeL = [out.kneeL[0] + 150 * midArc, out.kneeL[1] - 90 * midArc];
    out.ankleL = [out.ankleL[0] + 180 * midArc, out.ankleL[1] + 50 * midArc];
  }
  for (const k of ['shoulderR', 'shoulderL', 'collarTopR', 'collarTopL', 'collarR', 'collarL', 'knot', 'tieTip']) {
    const p = mix2(kA[k], kB[k], uTor);
    out[k] = [p[0], p[1] + crouchY];
  }
  out.neck = [mix(kA.neck[0], kB.neck[0], uHd), mix(kA.neck[1], kB.neck[1], uHd) + crouchY * 0.9];
  out.headAt = [mix(kA.headAt[0], kB.headAt[0], uHd), mix(kA.headAt[1], kB.headAt[1], uHd) + crouchY * 0.9];

  // Hands & elbows follow curved via arcs so arms never cut through torso/thighs
  const pocketLeave = fromName === 'stand' || toName === 'stand';
  const viaR = pocketLeave ? [-210 * Math.sin(Math.PI * clamp(u * 1.3)), 40 * midArc] : [-65 * midArc, 30 * midArc];
  const viaL = (fromName === 'kneel' || toName === 'floor') ? [130 * midArc, -20 * midArc] : [45 * midArc, 25 * midArc];

  out.elbowR = add(mix2(kA.elbowR, kB.elbowR, uHnd), [viaR[0] * 0.65, viaR[1] + crouchY * 0.5]);
  out.wristR = add(mix2(kA.wristR, kB.wristR, uHnd), viaR);
  out.gripR = add(mix2(kA.gripR, kB.gripR, uHnd), viaR);
  out.elbowL = add(mix2(kA.elbowL, kB.elbowL, uHnd), [viaL[0] * 0.7, viaL[1] + crouchY * 0.5]);
  out.wristL = add(mix2(kA.wristL, kB.wristL, uHnd), viaL);
  out.gripL = add(mix2(kA.gripL, kB.gripL, uHnd), viaL);

  return out;
}

export function poseFloorOffset(pose, toPose, mixVal = 0) {
  const kA = POSE_KEYS[pose] || POSE_KEYS.stand;
  if (!toPose || toPose === pose || mixVal <= 0.001) return kA.floorY;
  if (pose === 'stand' && toPose === 'floor') return wayDownFloorY(mixVal);
  const kB = POSE_KEYS[toPose] || POSE_KEYS.stand;
  return mix(kA.floorY, kB.floorY, soft(0.0, 0.78, mixVal));
}

export function buildPoseRig(ctx) {
  const {
    o, k, local, pose, fromPose, toPose, mixVal, blendActive,
    sn, cs, turn, leanDeg, slump, breath, breathLate, tieOpt, pull, pullLate, tieSway,
  } = ctx;

  const kA = POSE_KEYS[fromPose] || POSE_KEYS.stand;
  const kB = POSE_KEYS[toPose || pose] || kA;
  const base = blendActive ? blendKeys(kA, kB, mixVal, fromPose, toPose) : { ...POSE_KEYS[pose] || POSE_KEYS.stand };

  const leanR = leanDeg * rad;
  const belt = [0, 0];
  const keyRef = POSE_KEYS[pose] || POSE_KEYS.stand;

  // Point 6: settle 0..1 on kneel and floor (arrives from 60 px higher, chest first, then head, knees stay on floor)
  const settle = o.settle == null ? 1 : clamp(o.settle, 0, 1);
  const settleActive = !blendActive && (pose === 'kneel' || pose === 'floor') && settle < 0.9999;
  const dropU = settleActive ? (60 * 1000) / keyRef.rk : 0;
  const uChest = settleActive ? soft(0, 0.78, settle) : 1;
  const uArm = settleActive ? soft(0.04, 0.82, settle) : 1;
  const uHead = settleActive ? soft(0.15, 0.98, settle) : 1;
  const uPelvis = settleActive ? soft(0, 0.76, settle) : 1;
  const settleRoll = settleActive ? (-4.5 * (1 - uHead) + 3.0 * uChest * (1 - uHead)) : 0;

  // Dynamic breath, slump, lean, tie-pull, and settle follow-through on joints
  const applyDyn = (pt, zone = 'torso') => {
    if (!pt) return [0, 0];
    let [x, y] = pt;
    if (zone !== 'leg' && zone !== 'pelvis') {
      const h = clamp(-y / 1700);
      y += -24 * breath * h + 58 * slump * h;
      if (zone === 'collar' || zone === 'knot' || zone === 'head') y -= 72 * pull;
      else if (zone === 'arm') y -= 42 * pullLate * Math.max(0.2, h) - 14 * breathLate * h;
      else y -= 36 * pullLate * h;
      if (Math.abs(leanR) > 0.0005 && h > 0) {
        const rp = rot([x, y], leanR);
        x = mix(x, rp[0], h);
        y = mix(y, rp[1], h);
      }
    }
    if (settleActive) {
      if (zone === 'head') y -= dropU * (1 - uHead);
      else if (zone === 'collar' || zone === 'knot' || zone === 'torso') y -= dropU * (1 - uChest);
      else if (zone === 'arm') y -= dropU * (1 - uArm);
      else if (zone === 'pelvis' && pose === 'kneel') y -= dropU * 0.52 * (1 - uPelvis);
    }
    if (Math.abs(sn) > 0.001 && pose !== 'lap' && pose !== 'table') {
      x = x * cs + sn * (zone === 'leg' || zone === 'pelvis' ? 40 : 65);
    }
    return [x, y];
  };

  const neck = applyDyn(base.neck, 'head');
  const headAt = applyDyn(base.headAt, 'head');
  const collarTopR = applyDyn(base.collarTopR, 'collar');
  const collarTopL = applyDyn(base.collarTopL, 'collar');
  const collarR = applyDyn(base.collarR, 'collar');
  const collarL = applyDyn(base.collarL, 'collar');
  const knot0 = applyDyn(base.knot, 'knot');
  const knot = tieOpt.knot ? local(tieOpt.knot) : knot0;
  const dKnot = sub(knot, knot0);
  const tieTip = add(applyDyn(base.tieTip, 'torso'), [tieSway * 0.4 + dKnot[0] * 0.25, -30 * pullLate + dKnot[1] * 0.25]);

  const shoulderR = applyDyn(base.shoulderR, 'arm');
  const shoulderL = applyDyn(base.shoulderL, 'arm');
  const waistR = applyDyn(base.waistR, 'pelvis');
  const waistL = applyDyn(base.waistL, 'pelvis');
  const hipR = applyDyn(base.hipR, 'pelvis');
  const hipL = applyDyn(base.hipL, 'pelvis');
  const kneeR = applyDyn(base.kneeR, 'leg');
  const kneeL = applyDyn(base.kneeL, 'leg');
  const ankleR = applyDyn(base.ankleR, 'leg');
  const ankleL = applyDyn(base.ankleL, 'leg');

  const info = {};
  const miss = { L: 0, R: 0 };
  for (const s of sides) {
    const d = sign(s);
    const h = parseHand(o['hand' + s]);
    const S = s === 'R' ? shoulderR : shoulderL;
    const manual = !!h?.at;
    if (manual) {
      const g = local(h.at);
      const ho = handOffset(S, g, d, h.pose, h.dir, true, cs);
      const solved = solveArm2Bone(S, ho.W, d, h.pose, true, cs, sn, turn, UPPER_LEN, LOWER_LEN);
      miss[s] = (solved.miss * k) / 1000;
      info[s] = {
        s, d, pose: h.pose, manual: true, inPocket: false, a: ho.a, offset: ho.offset,
        S, E: solved.E, W: solved.W, grip: add(solved.W, ho.offset), far: false, depth: d * sn,
      };
    } else {
      const E = applyDyn(s === 'R' ? base.elbowR : base.elbowL, 'arm');
      const W = applyDyn(s === 'R' ? base.wristR : base.wristL, 'arm');
      const grip = applyDyn(s === 'R' ? base.gripR : base.gripL, 'arm');
      const vWG = sub(grip, W);
      const a = Math.atan2(-vWG[0], vWG[1]);
      info[s] = {
        s, d, pose: 'limp', manual: false, inPocket: s === 'R' && (base.wStand ?? 0) > 0.72,
        a, offset: vWG, S, E, W, grip, far: false, depth: d * sn,
      };
    }
  }

  // Pixel-to-local mapper for scene/ground poses that carries breath, slump, lean, settle & tie pull
  const pMap = (px, py, zone = 'torso') => {
    const u0 = kp(keyRef.ox, keyRef.oy, keyRef.rk, px, py);
    const p = applyDyn(u0, zone);
    return zone === 'knot' ? add(p, dKnot) : p;
  };
  const pScale = (w) => (w * 1000) / keyRef.rk;

  const headRoll = base.headRoll + leanDeg * 0.55 - 4.2 * pull - 1.2 * breath + 2.2 * slump + settleRoll;
  const at = {
    belt, neck, headAt, headRoll, collarL, collarR, knot, tieTip,
    shoulderR, shoulderL,
    elbowR: info.R.E, elbowL: info.L.E,
    wristR: info.R.W, wristL: info.L.W,
    gripR: info.R.grip, gripL: info.L.grip,
    kneeR, kneeL, ankleR, ankleL,
  };

  return {
    ...ctx, belt, info, at, size: 1, pullEff: pull,
    poseKey: base, collarTopR, collarTopL, waistR, waistL, hipR, hipL, kneeR, kneeL, ankleR, ankleL,
    pMap, pScale,
    miss: miss.L > 0.5 || miss.R > 0.5 ? miss : null,
  };
}
