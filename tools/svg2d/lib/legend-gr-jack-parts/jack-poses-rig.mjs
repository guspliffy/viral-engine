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

  // Exact jack-bent.jpg ruler (belt 736, 594, k=180; right hand at knot, left hangs over knee)
  bent: buildKey(736, 594, 180, {
    neck: [728, 464], headAt: [720, 380], collarTopR: [677, 422], collarTopL: [778, 412],
    collarR: [685, 482], collarL: [780, 477], knot: [735, 477], tieTip: [737, 688],
    shoulderR: [624, 450], shoulderL: [822, 446], elbowR: [625, 586], elbowL: [842, 585],
    wristR: [695, 535], wristL: [818, 744], gripR: [726, 502], gripL: [818, 804],
    waistR: [678, 594], waistL: [805, 582], hipR: [686, 650], hipL: [798, 646],
    kneeR: [662, 868], kneeL: [808, 868], ankleR: [672, 1076], ankleL: [806, 1084],
  }, {
    headRoll: -3, beltTilt: -5, floorY: 3011,
    wStand: 0, wBent: 1, wKneel: 0, wFloor: 0,
  }),

  // Exact jack-kneel.jpg ruler (belt 350, 1404, k=285; her fists hold wrists at wristL/wristR)
  kneel: buildKey(350, 1404, 285, {
    neck: [535, 832], headAt: [508, 690], collarTopR: [440, 868], collarTopL: [602, 896],
    collarR: [450, 956], collarL: [598, 976], knot: [528, 950], tieTip: [400, 1406],
    shoulderR: [292, 938], shoulderL: [675, 1028], elbowR: [182, 1222], elbowL: [578, 1365],
    wristR: [286, 1170], wristL: [538, 1238], gripR: [372, 1096], gripL: [524, 1138],
    waistR: [204, 1362], waistL: [458, 1446], hipR: [224, 1495], hipL: [442, 1545],
    kneeR: [255, 1785], kneeL: [455, 1795], ankleR: [175, 1815], ankleL: [525, 1820],
  }, {
    headRoll: -16, beltTilt: 18, floorY: 1372,
    wStand: 0, wBent: 0, wKneel: 1, wFloor: 0,
  }),

  // Exact jack-floor.jpg ruler (belt 505, 1234, k=225; hands on chest NEVER on tie!)
  floor: buildKey(505, 1234, 225, {
    neck: [500, 862], headAt: [490, 750], collarTopR: [434, 892], collarTopL: [576, 884],
    collarR: [455, 950], collarL: [590, 938], knot: [508, 938], tieTip: [510, 1272],
    shoulderR: [318, 955], shoulderL: [650, 960], elbowR: [314, 1188], elbowL: [624, 1188],
    wristR: [430, 1058], wristL: [584, 1058], gripR: [442, 1004], gripL: [570, 1004],
    waistR: [375, 1254], waistL: [608, 1230], hipR: [378, 1345], hipL: [600, 1350],
    kneeR: [205, 1270], kneeL: [742, 1002], ankleR: [178, 1485], ankleL: [832, 1435],
  }, {
    headRoll: -5, beltTilt: -5, floorY: 1116,
    wStand: 0, wBent: 0, wKneel: 0, wFloor: 1,
  }),

  // Exact jack-lap.jpg ruler (belt 295, 1545, k=285; soaked suit, NO ring on right hand!)
  lap: buildKey(295, 1545, 285, {
    neck: [318, 1020], headAt: [268, 900], collarTopR: [250, 1082], collarTopL: [386, 1080],
    collarR: [355, 1118], collarL: [396, 1126], knot: [376, 1120], tieTip: [418, 1456],
    shoulderR: [152, 1192], shoulderL: [476, 1205], elbowR: [68, 1545], elbowL: [488, 1435],
    wristR: [232, 1654], wristL: [455, 1585], gripR: [352, 1702], gripL: [465, 1635],
    waistR: [220, 1545], waistL: [375, 1510], hipR: [280, 1580], hipL: [395, 1565],
    kneeR: [495, 1615], kneeL: [545, 1595], ankleR: [620, 1665], ankleL: [660, 1650],
  }, {
    headRoll: -32, beltTilt: -8, floorY: 740,
    wStand: 0, wBent: 0, wKneel: 0, wFloor: 0,
  }),

  // Exact k2-table.jpg (belt 260, 1860, k=440; over his right shoulder, NO ring on right hand!)
  table: buildKey(260, 1860, 440, {
    neck: [105, 1320], headAt: [80, 1080], collarTopR: [0, 1405], collarTopL: [215, 1338],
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

// Movement-order pose blending (adapted from moves-ground.mjs kneel & sitFloor, moves-pair.mjs pull):
// Knees lead -> hips settle -> torso counterbalances & follows -> head settles -> hands arc via curved paths
function blendKeys(kA, kB, u, fromName, toName) {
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

  // Dynamic breath, slump, lean, tie-pull follow-through on joints
  const applyDyn = (pt, zone = 'torso') => {
    if (!pt) return [0, 0];
    let [x, y] = pt;
    if (zone !== 'leg') {
      const h = clamp(-y / 1700);
      y += -24 * breath * h + 58 * slump * h;
      if (zone === 'collar' || zone === 'knot') y -= 72 * pull;
      else if (zone === 'arm') y -= 42 * pullLate * Math.max(0.2, h) - 14 * breathLate * h;
      else y -= 36 * pullLate * h;
      if (Math.abs(leanR) > 0.0005 && h > 0) {
        const rp = rot([x, y], leanR);
        x = mix(x, rp[0], h);
        y = mix(y, rp[1], h);
      }
    }
    if (Math.abs(sn) > 0.001 && pose !== 'lap' && pose !== 'table') {
      x = x * cs + sn * (zone === 'leg' ? 40 : 65);
    }
    return [x, y];
  };

  const neck = applyDyn(base.neck, 'collar');
  const headAt = applyDyn(base.headAt, 'collar');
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
  const waistR = applyDyn(base.waistR, 'leg');
  const waistL = applyDyn(base.waistL, 'leg');
  const hipR = applyDyn(base.hipR, 'leg');
  const hipL = applyDyn(base.hipL, 'leg');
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

  // Pixel-to-local mapper for scene poses (lap, table) that carries breath, slump, lean & tie pull
  const keyRef = POSE_KEYS[pose] || POSE_KEYS.stand;
  const pMap = (px, py, zone = 'torso') => {
    const u0 = kp(keyRef.ox, keyRef.oy, keyRef.rk, px, py);
    const p = applyDyn(u0, zone);
    return zone === 'knot' ? add(p, dKnot) : p;
  };
  const pScale = (w) => (w * 1000) / keyRef.rk;

  const headRoll = base.headRoll + leanDeg * 0.55 - 4.2 * pull - 1.2 * breath + 2.2 * slump;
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
