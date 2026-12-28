import { clamp, mix, rad } from '../legend-gr-nell/ink.mjs';
import { buildPoseRig } from './jack-poses-rig.mjs';

export const add = ([x, y], [u, v], k = 1) => [x + u * k, y + v * k];
export const sub = (p, q) => add(p, q, -1);
export const len = (p) => Math.hypot(p[0], p[1]);
export const unit = (p) => { const l = len(p); return l ? [p[0] / l, p[1] / l] : [0, 1]; };
export const rot = ([x, y], a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
export const sides = ['R', 'L'];
export const sign = (s) => (s === 'L' ? 1 : -1);
const limit = (a, l, h) => Math.max(l, Math.min(h, a));

// Canonical k1 chair frame: belt middle at (560, 1800), head height k = 380 px
export const CK = 380, CX = 560, CY = 1800;
export const px2u = (px, py) => [(px - CX) * 1000 / CK, (py - CY) * 1000 / CK];
export const pw = (w) => (w * 1000) / CK;

// Canonical standing ruler frame (600 x 1840): belt middle at (297, 700), head height k = 210 px
export const SK = 210, SX = 297, SY = 700;
export const s2u = (px, py) => [(px - SX) * 1000 / SK, (py - SY) * 1000 / SK];
export const sw = (w) => (w * 1000) / SK;

// Constant 3D bone lengths in thousandths of crown-to-chin height k
export const UPPER_LEN = 1220;
export const LOWER_LEN = 1140;

export function parseHand(h) {
  if (!h) return null;
  if (Array.isArray(h)) return { at: h, pose: 'open', dir: null };
  return { at: h.at || null, pose: h.pose || 'limp', dir: h.dir ?? null };
}

export function solveArm2Bone(S, W0, d, pose, manual, cs, sn, turn, upper, lower) {
  if (pose === 'collar') { upper *= .7; lower *= .74; }
  const v = sub(W0, S);
  const rawDist = len(v);
  const minDist = Math.abs(upper - lower) + 8;
  const maxDist = upper + lower - 2;
  const dist = limit(rawDist, minDist, maxDist);
  const u = unit(v);
  const W = add(S, u, dist);
  const miss = Math.max(0, rawDist - (upper + lower));
  const facing = cs >= 0 ? 1 : -1;
  const outward = d * facing;
  const normal = [u[1], -u[0]];

  let pole = [outward * (320 - 180 * turn) - sn * 210, 960];
  if (manual && pose === 'collar') pole = [outward * 420, 1300];
  else if (!manual) pole = [d * cs * 260 - sn * 130, 1200];
  else if (outward * v[0] < -180 && W0[1] < -200 && turn < 0.6) pole = [outward * 760, 240];
  else if (pose === 'grip') pole = [outward * 380 - sn * 150, 980];
  else if (pose === 'cup') pole = [outward * 215, 1080];
  else if (pose === 'limp') pole = [outward * 130, 980];
  else if (v[1] < -140 && Math.abs(v[0]) < 700) pole = [outward * 440, 860];
  else if (turn > 0.6) pole = d * sn > 0 ? [sn * 620, 160] : [sn * 440, 660];

  const base = (dist * dist + upper * upper - lower * lower) / (2 * dist);
  const h = Math.sqrt(Math.max(0, upper * upper - base * base));
  const sideSign = (normal[0] * pole[0] + normal[1] * pole[1]) >= 0 ? 1 : -1;
  const E = add(add(S, u, base), normal, sideSign * h);
  return { E, W, miss };
}

export function handOffset(S, g, d, pose, dir, manual, cs) {
  const [dx, dy] = sub(g, S);
  const r = len([dx, dy]);
  const facing = cs >= 0 ? 1 : -1;
  let a = Math.atan2(-dx, dy);
  if (pose === 'cup') a = -d * facing * 0.42;
  else if (pose === 'limp') a = manual ? a * 0.45 + d * facing * 0.16 : d * facing * 0.08;
  else if (pose === 'grip') a = dy < 0 ? a : a + d * facing * 0.18;
  else if (r < 1450) a += d * facing * 0.34;
  if (dir != null) a = (dir - 90) * rad;
  const reach = pose === 'cup' ? 245 : pose === 'open' ? 265 : pose === 'grip' ? 225 : 220;
  const offset = rot([0, reach], a);
  return { a, offset, W: sub(g, offset) };
}

export function rig(o) {
  const k = o.k || 300;
  const origin = [o.x || 0, o.y || 0];
  const local = (p) => sub(p, origin).map((v) => (v * 1000) / k);
  const screen = (p) => add(origin, p, k / 1000);
  const pose = o.pose || 'stand';
  const toPose = o.to || (typeof o.mix === 'object' ? o.mix?.to : null) || null;
  const mixVal = clamp(typeof o.mix === 'object' ? (o.mix?.at ?? o.mix?.t ?? 0) : (o.mix ?? 0));
  const blendActive = Boolean(toPose && toPose !== pose && mixVal > 0.001 && mixVal < 0.999);
  const effPose = toPose && mixVal >= 0.999 ? toPose : pose;
  const wear = o.wear === 'suit' || (!o.wear && effPose === 'lap') ? 'suit' : 'shirt';
  const angle = (o.yaw || 0) * rad;
  const sn = Math.sin(angle), cs = Math.cos(angle), turn = Math.abs(sn);
  const leanDeg = o.lean || 0;
  const slump = clamp(o.slump ?? 0);
  const breath = clamp(o.breath ?? 0);
  const tieOpt = o.tie || {};
  const tieOn = wear === 'suit' && effPose !== 'lap' ? tieOpt.on === true : tieOpt.on !== false;
  const pull = clamp(tieOpt.pull ?? 0);

  const p14 = o.past ? o.past(0.14) : null;
  const p24 = o.past ? o.past(0.24) : null;
  const pullLate = p14 ? clamp(mix(p14.tie?.pull ?? pull, p24?.tie?.pull ?? pull, 0.45)) : pull;
  const breathLate = p14 ? clamp(p14.breath ?? breath) : breath;
  const leanLate = p14 ? (p14.lean ?? leanDeg) : leanDeg;
  const xPrev = p14?.x ?? origin[0];
  const tieSway = o.past ? limit(((xPrev - origin[0]) * 1000 / k) * 0.28 + (leanLate - leanDeg) * 7, -140, 140) : 0;

  const ctx = {
    o, k, origin, local, screen, pose: effPose, fromPose: pose, toPose, mixVal, blendActive,
    wear, angle, sn, cs, turn, leanDeg, slump, breath, breathLate, tieOpt, tieOn, pull, pullLate, tieSway,
  };
  if (!blendActive && effPose === 'chair') return buildChairRig(ctx);
  if (!blendActive && effPose === 'stand') return buildStandRig(ctx);
  return buildPoseRig(ctx);
}

function buildChairRig(ctx) {
  const { o, k, local, sn, cs, turn, leanDeg, slump, breath, breathLate, tieOpt, pull, pullLate, tieSway } = ctx;
  const B0 = px2u(560, 1800), K0 = px2u(428, 1312), N0 = px2u(375, 1175);
  const SR0 = px2u(95, 1365), SL0 = px2u(655, 1365), ER0 = px2u(130, 1595), EL0 = px2u(850, 1550);
  const WR0 = px2u(355, 1685), WL0 = px2u(895, 1615), GR0 = px2u(387, 1847), GL0 = px2u(887, 1773);

  let dK = [-22 * pull - 10 * breath, -104 * pull - 28 * breath + 42 * slump];
  if (tieOpt.knot) dK = sub(local(tieOpt.knot), K0);
  const pullEff = tieOpt.knot ? clamp(-dK[1] / 104) : pull;

  const dN = tieOpt.knot
    ? [dK[0] * 0.85, dK[1] * 0.86]
    : [-20 * pull - 9 * breath, -90 * pull - 20 * breath + 46 * slump];
  const dSR = [42 * pullLate - 18 * breath, -66 * pullLate - 34 * breath + 54 * slump];
  const dSL = [-46 * pullLate + 18 * breath, -66 * pullLate - 34 * breath + 54 * slump];
  const dER = [18 * pullLate - 10 * breathLate, -22 * pullLate - 14 * breathLate + 24 * slump];
  const dEL = [-22 * pullLate + 10 * breathLate, -26 * pullLate - 16 * breathLate + 24 * slump];
  const dB = [0, -10 * breath];

  const leanR = leanDeg * rad;
  const anchors = [
    [B0, dB, 1.0], [K0, dK, 1.1], [N0, dN, 0.9],
    [SR0, dSR, 1.0], [SL0, dSL, 1.0], [ER0, dER, 0.95], [EL0, dEL, 0.95],
  ];

  function warp(px, py, zone = 'chest') {
    const p0 = px2u(px, py);
    let dx = 0, dy = 0;
    if (zone === 'collar') {
      dx = mix(dN[0], dK[0], 0.22);
      dy = mix(dN[1], dK[1], 0.22);
    } else if (zone === 'knot') {
      dx = dK[0]; dy = dK[1];
    } else if (zone === 'sleeveR') {
      const t = clamp((py - 1310) / 300);
      dx = mix(dSR[0], dER[0], t);
      dy = mix(dSR[1], dER[1], t);
    } else if (zone === 'sleeveL') {
      const t = clamp((py - 1330) / 250);
      dx = mix(dSL[0], dEL[0], t);
      dy = mix(dSL[1], dEL[1], t);
    } else if (zone === 'handR') {
      const t = clamp((360 - px) / 260) * 0.22;
      dx = dER[0] * t; dy = dER[1] * t;
    } else if (zone === 'handL') {
      const t = clamp((1670 - py) / 90) * 0.25;
      dx = dEL[0] * t; dy = dEL[1] * t;
    } else if (zone === 'trouser') {
      dx = dB[0] * 0.5; dy = dB[1] * 0.5;
    } else {
      let wSum = 0;
      const sig2 = 760 * 760;
      for (const [ap, dp, mult] of anchors) {
        const d2 = (p0[0] - ap[0]) ** 2 + (p0[1] - ap[1]) ** 2;
        const w = mult * Math.exp(-d2 / sig2);
        dx += dp[0] * w; dy += dp[1] * w; wSum += w;
      }
      if (wSum > 1e-6) { dx /= wSum; dy /= wSum; }
      const chestMask = Math.exp(-(((py - 1490) / 210) ** 2));
      dx += ((px - 440) / 280) * 20 * breath * chestMask;
      dy -= 16 * breath * chestMask;
      if (pullEff > 0.001) {
        const toK = sub(add(K0, dK), p0);
        const distK = len(toK) || 1;
        const prox = Math.exp(-(distK * distK) / (620 * 620));
        dx += (toK[0] / distK) * 34 * pullEff * prox;
        dy += (toK[1] / distK) * 34 * pullEff * prox;
      }
    }

    let p = [p0[0] + dx, p0[1] + dy];
    if (Math.abs(sn) > 0.001) {
      const spineX = mix(0, -420, clamp(-p[1] / 1500));
      p = [spineX + (p[0] - spineX) * cs + sn * 85 * clamp(-p[1] / 1400), p[1]];
    }
    if (Math.abs(leanR) > 0.0005) {
      const h = clamp(-p[1] / 1400);
      const rp = rot(p, leanR);
      p = [mix(p[0], rp[0], h), mix(p[1], rp[1], h)];
    }
    return p;
  }

  const S_R = warp(95, 1365, 'sleeveR'), S_L = warp(655, 1365, 'sleeveL');
  const E_R = warp(130, 1595, 'sleeveR'), E_L = warp(850, 1550, 'sleeveL');
  const W_R = warp(355, 1685, 'handR'), W_L = warp(895, 1615, 'handL');
  const G_R = warp(387, 1847, 'handR'), G_L = warp(887, 1773, 'handL');

  const info = {};
  const miss = { L: 0, R: 0 };
  for (const s of sides) {
    const d = sign(s);
    const h = parseHand(o['hand' + s]);
    const S = s === 'R' ? S_R : S_L;
    if (h?.at) {
      const g = local(h.at);
      const { a, offset, W: W0 } = handOffset(S, g, d, h.pose, h.dir, true, cs);
      const solved = solveArm2Bone(S, W0, d, h.pose, true, cs, sn, turn, UPPER_LEN, LOWER_LEN);
      miss[s] = (solved.miss * k) / 1000;
      info[s] = {
        s, d, pose: h.pose, manual: true, inPocket: false, a, offset,
        S, E: solved.E, W: solved.W, grip: add(solved.W, offset), far: false, depth: d * sn,
      };
    } else {
      const E = s === 'R' ? E_R : E_L;
      const W = s === 'R' ? W_R : W_L;
      const grip = s === 'R' ? G_R : G_L;
      info[s] = {
        s, d, pose: 'limp', manual: false, inPocket: false, a: s === 'R' ? -0.35 : 0.05,
        offset: sub(grip, W), S, E, W, grip, far: false, depth: d * sn,
      };
    }
  }

  const neck = warp(360, 1110, 'collar');
  const headAt = warp(262, 944, 'collar');
  const headRoll = -29 + leanDeg * 0.75 - 5.5 * pullEff - 1.3 * breath + 2.5 * slump;
  const knot = warp(428, 1312, 'knot');
  const tieTip = add(warp(632, 1793, 'chest'), [tieSway * 0.35, -35 * pullLate]);
  const collarR = warp(345, 1283, 'collar');
  const collarL = warp(470, 1288, 'collar');

  const at = {
    belt: add(B0, dB),
    neck, headAt, headRoll, collarL, collarR, knot, tieTip,
    shoulderR: warp(60, 1330, 'sleeveR'),
    shoulderL: warp(667, 1370, 'sleeveL'),
    elbowR: info.R.E, elbowL: info.L.E,
    wristR: info.R.W, wristL: info.L.W,
    gripR: info.R.grip, gripL: info.L.grip,
    kneeR: px2u(420, 2120), kneeL: px2u(840, 2120),
    ankleR: px2u(400, 2650), ankleL: px2u(880, 2650),
  };

  return {
    ...ctx, warp, info, at, size: 1, pullEff,
    miss: miss.L > 0.5 || miss.R > 0.5 ? miss : null,
  };
}

function buildStandRig(ctx) {
  const { o, k, local, sn, cs, turn, leanDeg, slump, breath, tieOpt, pull, pullLate, tieSway } = ctx;
  const leanR = leanDeg * rad;
  const belt = [0, 0];
  let reachShift = [0, 0];

  // Transform a local 3D point (u, v, z) in thousandths relative to belt (297, 700)
  // At yaw = 0, lean = 0, breath = 0, slump = 0, pull = 0, !manual -> returns EXACT [u, v]
  function xform(u, v, z = 0, zone = 'torso') {
    let x = u * cs + z * sn;
    let y = v;
    if (zone !== 'leg') {
      const h = clamp(-v / 1920);
      const lift = -22 * breath * h + 65 * slump * h;
      const pullY = zone === 'collar' ? -68 * pull : -46 * pullLate * Math.max(0, h - 0.55);
      x += reachShift[0] * h + sn * 34 * slump * h;
      y += reachShift[1] * h + lift + pullY;
      if (Math.abs(leanR) > 0.0005 && h > 0) {
        const rp = rot([x, y], leanR);
        x = mix(x, rp[0], h);
        y = mix(y, rp[1], h);
      }
    }
    return [x, y];
  }

  // Project ruler pixel (px, py) with 3D depth z into live thousandths
  const sPt = (px, py, z = 0, zone = 'torso') => {
    const [u, v] = s2u(px, py);
    return xform(u, v, z, zone);
  };

  // Elliptical silhouette pair at vertical ruler coordinate py:
  // at yaw = 0 returns exact s2u(pxL, py) and s2u(pxR, py); turns smoothly in 3D across all 8 angles
  function sSlice(pxL, pxR, py, rz, zCtr = 0, zone = 'torso') {
    const uL = (pxL - SX) * 1000 / SK;
    const uR = (pxR - SX) * 1000 / SK;
    const v = (py - SY) * 1000 / SK;
    const c0 = (uL + uR) * 0.5;
    const rx = (uR - uL) * 0.5;
    const cx = c0 * cs + zCtr * sn;
    const hw = Math.hypot(rx * cs, rz * sn);
    const h = zone === 'leg' ? 0 : clamp(-v / 1920);
    const dx = zone === 'leg' ? 0 : reachShift[0] * h + sn * 34 * slump * h;
    const dy = zone === 'leg' ? 0 : reachShift[1] * h - 22 * breath * h + 65 * slump * h
      + (zone === 'collar' ? -68 * pull : -46 * pullLate * Math.max(0, h - 0.55));
    const applyLean = ([ax, ay]) => {
      if (zone === 'leg' || Math.abs(leanR) <= 0.0005 || h <= 0) return [ax, ay];
      const rp = rot([ax, ay], leanR);
      return [mix(ax, rp[0], h), mix(ay, rp[1], h)];
    };
    return [applyLean([cx - hw + dx, v + dy]), applyLean([cx + hw + dx, v + dy])];
  }

  // Exact B1b shoulder joint positions (in ruler coords: R = 164,370; L = 452,370)
  const shoulder = (s) => (s === 'R' ? sPt(164, 370, 0, 'torso') : sPt(452, 370, 0, 'torso'));

  // Parse hands; right hand rests in pocket, left hand hangs loosely at side
  const pre = {};
  for (const s of sides) {
    const d = sign(s);
    const h = parseHand(o['hand' + s]);
    const S = shoulder(s);
    const manual = !!h?.at;
    const inPocket = !manual && s === 'R';
    const pose = h?.pose || 'limp';
    let g;
    if (manual) g = local(h.at);
    else if (inPocket) g = sPt(175, 920, 220, 'leg');
    else g = sPt(434, 960, 120, 'leg');
    const ho = handOffset(S, g, d, pose, h?.dir ?? null, manual, cs);
    pre[s] = { s, d, pose, manual, inPocket, g, ...ho };
  }

  // Gentle torso reach-give when a hand reaches far so arms never stretch beyond bone length
  for (let i = 0; i < 6; i++) {
    let move = [0, 0];
    for (const s of sides) {
      if (!pre[s].manual) continue;
      const delta = sub(pre[s].W, shoulder(s));
      const over = len(delta) - UPPER_LEN - LOWER_LEN + 25;
      if (over > 0) move = add(move, unit(delta), over * 0.72);
    }
    reachShift = [limit(reachShift[0] + move[0], -640, 640), limit(reachShift[1] + move[1], -320, 420)];
  }

  const info = {};
  const miss = { L: 0, R: 0 };
  for (const s of sides) {
    const arm = pre[s];
    const S = shoulder(s);
    const far = arm.d * sn > 0.02;
    const depth = arm.d * sn;
    if (arm.inPocket) {
      // Bent right arm tucking smoothly into trouser pocket (exact B1b elbow 104,618 & pocket entry 162,830)
      const E = sPt(104, 618, -140, 'torso');
      const W = sPt(162, 830, 210, 'leg');
      const grip = sPt(175, 920, 220, 'leg');
      const vEW = sub(W, E);
      info[s] = { ...arm, S, E, W, grip, a: Math.atan2(-vEW[0], vEW[1]), far, depth };
    } else if (!arm.manual) {
      // Relaxed left arm hanging down loosely (exact B1b elbow 476,626 & wrist 448,864)
      const E = sPt(476, 626, -60, 'torso');
      const W = sPt(448, 864, 110, 'leg');
      const grip = sPt(434, 960, 120, 'leg');
      const vEW = sub(W, E);
      info[s] = { ...arm, S, E, W, grip, a: Math.atan2(-vEW[0], vEW[1]), far, depth };
    } else {
      const solved = solveArm2Bone(S, arm.W, arm.d, arm.pose, true, cs, sn, turn, UPPER_LEN, LOWER_LEN);
      miss[s] = (solved.miss * k) / 1000;
      info[s] = {
        ...arm, S, E: solved.E, W: solved.W, grip: add(solved.W, arm.offset), far, depth,
      };
    }
  }

  // Short neck: chin at y=248, collar fold at y=288..292 (distance <= 0.21 k)
  const neck = sPt(296, 248, 25, 'collar');
  const headAt = add(neck, [sn * 30, -440]);
  const headRoll = leanDeg * 0.42 - 1.2 * cs - 4.0 * pull;

  let knot = sPt(298, 342, 340, 'collar');
  if (tieOpt.knot) knot = local(tieOpt.knot);
  const tieTip = add(sPt(293, 680, 390, 'torso'), [tieSway * 0.45, -36 * pullLate]);
  const collarR = sPt(248, 350, 320, 'collar');
  const collarL = sPt(350, 350, 320, 'collar');

  // Exact B1b leg landmarks (weight on right-side leg L, hips gently tipped)
  const hipR = sPt(218, 820, 15, 'leg'), hipL = sPt(372, 820, -10, 'leg');
  const kneeR = sPt(218, 1295, 85, 'leg'), kneeL = sPt(370, 1295, -55, 'leg');
  const ankleR = sPt(232, 1650, 55, 'leg'), ankleL = sPt(356, 1660, -75, 'leg');

  const at = {
    belt, neck, headAt, headRoll, collarL, collarR, knot, tieTip,
    shoulderR: info.R.S, shoulderL: info.L.S,
    elbowR: info.R.E, elbowL: info.L.E,
    wristR: info.R.W, wristL: info.L.W,
    gripR: info.R.grip, gripL: info.L.grip,
    kneeR, kneeL, ankleR, ankleL,
  };

  return {
    ...ctx, belt, sPt, sSlice, xform, info, at, size: 1, pullEff: pull,
    hipR, hipL, kneeR, kneeL, ankleR, ankleL,
    miss: miss.L > 0.5 || miss.R > 0.5 ? miss : null,
  };
}
