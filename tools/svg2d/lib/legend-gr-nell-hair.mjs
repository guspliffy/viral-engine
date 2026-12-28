// The Green Ribbon: NELL'S HAIR — loose curling copper waves rooted along a 3D skull parting.
// Pure deterministic SVG from code (no Math.random, no clock, no state).
// Method: 3D skull surface & parting + gravity-driven S-wave locks ending in one soft curl,
// deep near-black gaps, 4 coppers (light only on wave crests), 2-3 fine drawn strands, one-line set rim.
import * as GR from "./legend-gr-look.mjs";

const { M, INK, lerp, clamp, sm, r1, hash, mix, curve, line, clip, swell } = GR;
const { sin, cos, abs, max, min, sqrt, atan2, hypot, PI, sign } = Math;
const D = PI / 180, TAU = PI * 2;
const J = (s) => hash(s) * 2 - 1;
const angLerp = (a, b, u) => a + ((((b - a + PI * 3) % TAU) - PI) * u);

export const SKULL = { ax: 0.405, ay: 0.488, az: 0.428, z0: -0.055 };

const partY = (z) => -SKULL.ay * sqrt(max(0.06, 1 - ((z - SKULL.z0) / SKULL.az) ** 2));
const surf = (thDeg, y, up = 0) => {
  const f = y < 0 ? sqrt(max(0.03, 1 - (y / SKULL.ay) ** 2)) : 1 - 0.06 * min(1, y / 0.34);
  const a = thDeg * D;
  return [(SKULL.ax + up) * f * sin(a), y, (SKULL.az + up) * f * cos(a) + SKULL.z0];
};

// One side, front to back: z on parting, th along skull [brow, temple, ear/nape], up loft off skull,
// w width (hh), l length (hh), amp S-wave deg, bends wave count, curl final soft hook deg (+ out, - in)
const LOCKS = [
  // Layer 0: warm deep russet backing locks (fill gaps with rich dark copper, keep near-black troughs)
  { z:  0.17, th: [ 52,  82,  94], up: [.06, .09, .08], w: .176, l: .78, amp: 24, bends: 1.65, ph: 1.0, curl: -52, layer: 0, q: .92, tone: 1 },
  { z:  0.06, th: [ 78, 106, 118], up: [.06, .10, .09], w: .186, l: .84, amp: 26, bends: 1.75, ph: 2.4, curl:  54, layer: 0, q: .72, tone: 1 },
  { z: -0.06, th: [106, 130, 142], up: [.06, .09, .08], w: .192, l: .88, amp: 24, bends: 1.70, ph: 3.9, curl: -56, layer: 0, q: .48, tone: 0 },
  { z: -0.18, th: [132, 152, 164], up: [.05, .07, .07], w: .200, l: .90, amp: 22, bends: 1.60, ph: 5.1, curl:  48, layer: 0, q: .24, tone: 1 },
  { z: -0.29, th: [154, 168, 177], up: [.04, .06, .06], w: .204, l: .94, amp: 20, bends: 1.55, ph: 0.4, curl: -46, layer: 0, q: .06, tone: 1 },
  // Layer 1: main sculptural curling S-wave locks (compact rounded dome, generous S-waves, one soft curl at end)
  { z:  0.24, th: [ 34,  62,  76], up: [.110, .145, .130], w: .124, l: .78, amp: 32, bends: 1.85, ph: 0.3, curl: -64, layer: 1, q: 1.00, tone: 2 },
  { z:  0.18, th: [ 48,  78,  92], up: [.130, .165, .145], w: .136, l: .86, amp: 35, bends: 1.95, ph: 1.9, curl:  62, layer: 1, q: .86, tone: 3 },
  { z:  0.10, th: [ 66,  96, 110], up: [.118, .155, .150], w: .142, l: .92, amp: 34, bends: 1.90, ph: 3.5, curl: -68, layer: 1, q: .70, tone: 2 },
  { z:  0.00, th: [ 86, 114, 128], up: [.118, .142, .136], w: .140, l: .90, amp: 32, bends: 1.85, ph: 5.0, curl:  64, layer: 1, q: .54, tone: 2 },
  { z: -0.10, th: [108, 134, 146], up: [.100, .122, .114], w: .138, l: .92, amp: 30, bends: 1.80, ph: 1.3, curl: -60, layer: 1, q: .38, tone: 2 },
  { z: -0.20, th: [130, 152, 164], up: [.088, .106, .098], w: .134, l: .90, amp: 28, bends: 1.70, ph: 2.9, curl:  56, layer: 1, q: .22, tone: 1 },
  { z: -0.30, th: [152, 168, 177], up: [.076, .090, .084], w: .132, l: .94, amp: 26, bends: 1.65, ph: 4.4, curl: -52, layer: 1, q: .06, tone: 2 },
  // Layer 2: crossing hero locks that weave cleanly over neighbours
  { z:  0.21, th: [ 42,  72,  86], up: [.138, .172, .155], w: .100, l: .84, amp: 36, bends: 2.00, ph: 4.5, curl: -70, layer: 2, q: .94, tone: 3, cross:  14 },
  { z:  0.05, th: [ 74, 104, 120], up: [.128, .160, .154], w: .096, l: .92, amp: 35, bends: 1.95, ph: 0.9, curl:  66, layer: 2, q: .62, tone: 3, cross: -14 },
  { z: -0.12, th: [116, 142, 154], up: [.106, .128, .118], w: .090, l: .90, amp: 33, bends: 1.85, ph: 3.1, curl: -62, layer: 2, q: .30, tone: 2, cross:  12 },
];

function wide(P, W) {
  const N = P.length, A = [], B = [];
  for (let i = 0; i < N; i++) {
    const a = P[max(0, i - 1)], b = P[min(N - 1, i + 1)];
    const dx = b[0] - a[0], dy = b[1] - a[1], l = hypot(dx, dy) || 1;
    const hw = max(0.35, W[i]) * 0.5;
    A.push([P[i][0] - (dy / l) * hw, P[i][1] + (dx / l) * hw]);
    B.push([P[i][0] + (dy / l) * hw, P[i][1] - (dx / l) * hw]);
  }
  return [A, B];
}

const offCurve = (A, B, u, i0, i1) => {
  const out = [];
  for (let i = i0; i < i1; i++) out.push([lerp(A[i][0], B[i][0], u), lerp(A[i][1], B[i][1], u)]);
  return out;
};

function drawLock(q, k, litDir, lwLock, lwFine, seed) {
  const { L, P, W, baseCol, darkCol, midCol, crestCol, isUnder } = q;
  const [A, B] = wide(P, W);
  const N = P.length, tip = P[N - 1];
  const d = curve(A, false) + `L${r1(tip[0])} ${r1(tip[1])}` + curve(B.slice().reverse(), false).replace("M", "L") + "Z";
  const inkEdge = mix(INK, M.copD, 0.12);
  if (isUnder) return `<path d="${d}" fill="${baseCol}" stroke="${inkEdge}" stroke-width="${r1(lwLock * 0.88)}" stroke-linejoin="round"/>`;

  let inner = "";
  const sd = (litDir >= 0 ? 1 : -1) * (q.sideSign >= 0 ? 1 : -1);
  const mid = max(4, min(N - 4, Math.round(N * lerp(0.45, 0.62, hash(seed + 1)))));
  const uShA = sd > 0 ? 0.80 : 0.20, uShB = 1 - uShA;
  // Soft warm russet shadow along trough side (switches sides as the S-wave turns)
  inner += swell(offCurve(A, B, uShA, 0, mid + 1), max(1.4, W[4] * 0.30), darkCol, 0.68, 0.15, 0.24);
  inner += swell(offCurve(A, B, uShB, mid - 1, N), max(1.2, W[mid] * 0.26), darkCol, 0.64, 0.22, 0.12);

  // Warm golden-amber copper highlight ONLY on wave crests (never continuous zebra bands!)
  if (k >= 110 && L.layer >= 1) {
    const c1 = 1 + Math.floor(hash(seed + 3) * 2), c2 = max(c1 + 4, mid);
    for (const [i0, uHi] of [[c1, sd > 0 ? 0.30 : 0.70], [c2, sd > 0 ? 0.68 : 0.32]]) {
      const i1 = min(N - 2, i0 + 4);
      if (i1 - i0 < 3) continue;
      const pts = offCurve(A, B, uHi, i0, i1);
      inner += swell(pts, max(1.4, W[i0 + 1] * 0.26), crestCol, L.layer === 2 ? 0.88 : 0.76, 0.36, 0.36);
    }
  }

  // 2-3 fine delicate hand-drawn strand lines inside each lock (russet-ink, NEVER heavy black zebra stripes!)
  const strCol = mix(INK, M.copD, 0.30);
  inner += line(curve(offCurve(A, B, 0.28, 1, N - 1), false), strCol, lwFine, 0.64);
  inner += line(curve(offCurve(A, B, 0.68, 1, N - 1), false), midCol, lwFine * 0.92, 0.62);
  if (k >= 180 && L.layer >= 1) {
    inner += line(curve(offCurve(A, B, 0.48, 2, N - 2), false), strCol, lwFine * 0.82, 0.56);
  }

  return `<path d="${d}" fill="${baseCol}"/>`
    + clip(d, inner)
    + `<path d="${d}" fill="none" stroke="${inkEdge}" stroke-width="${r1(lwLock)}" stroke-linejoin="round" stroke-linecap="round"/>`;
}

export function buildHair(V, o, gVec, litSide, rimCol) {
  const { x, y, k } = V;
  const t = o.t ?? 0;
  const gx = gVec[0], gy = gVec[1], lx = gy, ly = -gx;
  const gAng = atan2(gy, gx);
  const gathered = clamp(o.gathered ?? 0);
  const hairOver = clamp(o.hairOver ?? 0);
  const floorY = o.floorY ?? null;
  const swingLag = clamp(o.hairLag ?? 0, -1.35, 1.35);
  const partSide = o.partSide ?? 1;

  const crownTop = V.scr(0, -0.5), chinBot = V.scr(0, 0.5);
  const headDownDot = ((chinBot[0] - crownTop[0]) * gx + (chinBot[1] - crownTop[1]) * gy) / max(1, k);
  const invAmt = sm(0.15, -0.75, headDownDot);
  const rollAbs = abs(((V.roll % 360) + 540) % 360 - 180);
  const tiltAmt = sm(14, 48, rollAbs) * (1 - invAmt);
  const lieMode = floorY != null && invAmt < 0.35;
  const crownDir = sign((crownTop[0] - chinBot[0]) * lx + (crownTop[1] - chinBot[1]) * ly) || -1;

  const hairLen = (o.hairLen ?? 1.0) * (1 - 0.44 * gathered);
  const lwLock = clamp(0.0102 * k, 1.4, 5.0);
  const lwFine = clamp(0.0036 * k, 0.62, 1.95);
  const lwMass = clamp(0.0145 * k, 2.0, 7.6);
  const litDir = litSide || -1;
  const moodName = GR.moodNow().a;
  const coldRimActive = (o.light?.a ?? 0.9) > 0.55 && !lieMode && (moodName === "tv" || moodName === "kitchen" || moodName === "road");
  const deepGap = mix(INK, M.copD, 0.16);

  const tones = [M.copD, M.copS, M.cop, M.copB];
  const backLocks = [], frontLocks = [], overFaceLocks = [];

  for (const sg of [-1, 1]) {
    LOCKS.forEach((L, idx) => {
      const id = idx * 2 + (sg > 0 ? 1 : 0);
      const sN = 17 + id * 11.3;
      const heavy = sg === -partSide ? 1 : 0;

      // 1. Compact rounded crown dome with organic soft parting (ZERO boxy top, ZERO M-dent from behind!)
      const Zr = L.z + 0.012 * J(sN + 1);
      const backView = V.c < -0.20 ? 1 : 0;
      const xPart = backView ? (sg * 0.015) : (partSide * 0.052 * sm(-0.24, 0.24, Zr) - sg * (heavy ? 0.010 : 0.003));
      const loftBoost = (heavy ? 0.036 : 0.014) * (1 - 0.65 * invAmt) + (lieMode ? 0.070 : 0);
      const up0 = L.up[0] + loftBoost, up1 = L.up[1] + loftBoost * 0.9, up2 = L.up[2] + loftBoost * 0.65;
      const ph = L.ph + (sg < 0 ? 1.4 : 0) + 0.3 * J(sN + 3);
      const scWave = (u) => (0.034 + 0.018 * L.layer) * sin(u * PI * 2.0 + ph) * (1 - 0.5 * invAmt) * (1 - 0.35 * abs(V.s));
      const rootY = partY(Zr) - (backView ? 0.056 : (0.044 + 0.010 * L.layer));
      const root3 = [xPart, rootY, Zr];

      let sc3;
      if (invAmt > 0.45) {
        // Upside-down: flare immediately from behind jawline (B2..B4 & E2..E4!) while staying neatly inside columns B..E!
        const frac = (idx % 7) / 6;
        const xBase = sg * lerp(0.05, 0.58, frac);
        const y0 = frac > 0.32 ? lerp(0.24, 0.48, (frac - 0.32) / 0.68) : lerp(-0.16, 0.20, frac / 0.32);
        const zBack = lerp(-0.34, 0.04, frac);
        sc3 = [
          [xBase * 0.58, y0, zBack - 0.04],
          [xBase * (1.02 + 0.08 * sin(ph)), lerp(y0, 0.06, 0.40), zBack * 0.85],
          [xBase * (1.08 - 0.08 * sin(ph + 1.1)), lerp(y0, -0.18, 0.70), zBack * 0.60],
          [xBase * (1.02 + 0.06 * sin(ph + 2.0)), -0.34, zBack * 0.35],
          [xBase * (0.94 - 0.05 * sin(ph + 2.8)), -0.46, zBack * 0.15],
        ];
      } else {
        // Compact smooth rounded arch from parting — NO flat M-shelf, NO central V-dent!
        const archY = rootY - (backView ? 0.004 : (0.010 + 0.016 * heavy + 0.005 * L.layer));
        const archX = sg * (lerp(0.11, 0.23, clamp((L.th[0] - 30) / 120, 0, 1)) + 0.025 * heavy);
        const archZ = lerp(Zr, surf(sg * L.th[0], -0.42, up0)[2], 0.50);
        sc3 = [
          root3,
          [archX, archY, archZ],
          surf(sg * (lerp(L.th[0], L.th[1], 0.48) + 6 * sin(ph + 1.1)), -0.27, up1 + max(0, scWave(0.45))),
          surf(sg * (lerp(L.th[1], L.th[2], 0.68) - 5 * sin(ph + 2.2)), -0.05, up2 + scWave(0.85)),
          surf(sg * L.th[2], 0.13, up2 * 0.90 - scWave(1.0) * 0.45),
        ];
      }

      const pr = sc3.map((q3) => V.p(q3));
      const zM = pr[3][2] * 0.58 + pr[2][2] * 0.42;
      const zSort = lerp(zM, pr[0][2], invAmt * 0.60) + L.layer * 0.12;

      const isVeil = lieMode && hairOver > 0.05 && L.layer >= 1 && L.q > 0.50
        && (hairOver > 0.55 ? true : (sg === crownDir && (idx === 5 || idx === 12)));

      const frontHem = V.c >= -0.25
        ? ((invAmt > 0.55 ? false : (lieMode ? (L.layer >= 1 && L.q > 0.56 && sg === crownDir) : (L.layer >= 1 && L.q > 0.44))) && zM > -0.14)
        : (zM > 0.04);

      const probeLat = ((pr[4][0] - x) * lx + (pr[4][1] - y) * ly) / k;
      const sideSign = abs(probeLat) > 0.03 ? sign(probeLat) : (sg * (V.c >= -0.1 ? 1 : -1));

      // 2. Gravity / upside-down / organic carpet-curl S-wave path ending in ONE soft curl
      const P = pr.map((p) => [p[0], p[1]]);
      const NF = 11;
      const latSpread = sin(L.th[2] * D);
      const invFrac = (idx % 7) / 6;
      const lenMode = lieMode
        ? (isVeil ? lerp(0.84, 1.04, hairOver) : (sideSign === crownDir ? lerp(1.38, 1.88, L.q) : lerp(0.78, 1.04, L.q)))
        : invAmt > 0.35
          ? lerp(1.0, lerp(1.52, 0.96, invFrac), invAmt)
          : lerp(0.94, 1.12, tiltAmt * (sideSign === crownDir ? 0.90 : 0.45));
      const freeLen = L.l * lenMode * hairLen * k * (1 + 0.08 * J(sN + 5));
      const ds = freeLen / NF;

      let exitAng = atan2(P[4][1] - P[3][1], P[4][0] - P[3][0]);
      if (invAmt > 0.45) {
        const invTgt = gAng + sideSign * lerp(2, 12, invFrac) * D;
        exitAng = angLerp(exitAng, invTgt, invAmt * 0.85);
      }

      const drift = sin(t * (0.9 + 0.15 * L.tone) + ph) * 2.4 * D + swingLag * 18 * D;
      let cx = P[4][0], cy = P[4][1];

      if (isVeil) {
        // Two graceful parallel-flowing soft S-locks from forehead top between eyes down nose/cheek (NO X-slash, eye C3 stays 100% clear!)
        const lane = hairOver > 0.55 ? lerp(-0.28, 0.24, hash(sN + 19)) : (idx === 5 ? -0.04 : 0.02);
        const vp0 = V.p([lane - 0.06, -0.49, 0.20]);
        const vp1 = V.f(lane - 0.03, -0.30, 0.05);
        const vp2 = V.f(lane, -0.02, 0.05);
        P.length = 0;
        P.push([vp0[0], vp0[1]], [vp1[0], vp1[1]], [vp2[0], vp2[1]]);
        cx = vp2[0]; cy = vp2[1];
        exitAng = atan2(vp2[1] - vp1[1], vp2[0] - vp1[0]);
      }

      // Organic rug-rest elevation (gentle curve, NO flat horizontal plank clamping!)
      const rugY = lieMode ? (floorY + lerp(-0.18, 0.22, hash(sN + 31)) * k) : null;

      for (let j = 1; j <= NF; j++) {
        const u = j / NF;
        let tgt;
        if (isVeil) {
          const endLane = hairOver > 0.55 ? lerp(-0.24, 0.22, hash(sN + 23)) : (idx === 5 ? -0.05 : 0.04);
          const lowerPt = V.f(endLane, 0.48, 0.04);
          const toLower = atan2(lowerPt[1] - cy, lowerPt[0] - cx);
          const rugDir = gAng - crownDir * 52 * D;
          tgt = angLerp(toLower, rugDir, sm(0.45, 0.90, u));
        } else if (lieMode) {
          // Organic radial wave fan on rug: curves softly down & outward onto the carpet, then curls at the tip!
          const spreadDir = sideSign === crownDir ? crownDir : (L.q < 0.36 ? -crownDir : crownDir);
          const startFan = spreadDir === crownDir ? lerp(28, 76, hash(sN + 29)) : lerp(24, 52, L.q);
          const groundPull = rugY != null ? sm(rugY - 0.28 * k, rugY + 0.06 * k, cy) : 0;
          const restFan = spreadDir === crownDir ? lerp(78, 98, hash(sN + 37)) : lerp(58, 76, L.q);
          tgt = gAng - spreadDir * lerp(startFan, restFan, groundPull * 0.85) * D;
        } else if (invAmt > 0.35) {
          // Airy sinuous teardrop curtain tapering gently into C8/D8
          const inward = lerp(2, 16, u) * invFrac;
          tgt = gAng + sideSign * inward * D;
        } else {
          // Tidy, compact shoulder-length wavy bob tucking neatly inward at the chin/neck (NO horizontal wing!)
          const bellProfile = cos(u * PI * 0.78);
          const sideWidth = heavy ? 24 : 19;
          const bellDeg = (sideWidth * latSpread * bellProfile) * (1 - 0.55 * gathered);
          tgt = gAng - sideSign * bellDeg * D;
        }

        let theta = angLerp(exitAng, tgt, sm(0.0, isVeil ? 0.26 : (lieMode ? 0.32 : 0.30), u));
        const ampScale = isVeil ? 0.18 : (invAmt > 0.35 ? 0.92 : (lieMode ? 1.12 : 0.94));
        const bendsNow = invAmt > 0.35 ? (L.bends * 1.12) : L.bends;
        const sWave = L.amp * ampScale * D * sin(u * bendsNow * PI + ph) * sm(0.0, 0.18, u) * (1 - 0.22 * sm(0.76, 1.0, u));
        const cross = (L.cross ?? 0) * (isVeil ? 0.08 : (invAmt > 0.35 ? 0.60 : 0.85)) * D * sin(u * PI);
        const curlScale = isVeil ? 0.14 : (invAmt > 0.35 ? 0.46 : (lieMode ? 0.90 : 1.0));
        const curlRad = sideSign * L.curl * curlScale * D * (sm(0.68, 1.0, u) ** 1.45);
        theta += sWave + cross + curlRad - drift * u;

        let nx = cx + cos(theta) * ds;
        let ny = cy + sin(theta) * ds;

        // Soft asymptotic rug floor (never horizontal plank stretching!)
        if (lieMode && rugY != null && ny > rugY) {
          const over = ny - rugY;
          ny = rugY + 0.14 * k * (1 - Math.exp(-over / (0.14 * k)));
        }
        // Keep ALL non-veil locks cleanly outside the face oval (keeps upper eye C3 100% clear in CARPET!)
        if (V.c > -0.25 && !isVeil && invAmt < 0.45 && (frontHem || zM > -0.14 || lieMode)) {
          const fx = (nx - x) / k, fy = (ny - y) / k;
          const hx = fx * V.cr + fy * V.sr, hy = -fx * V.sr + fy * V.cr;
          const rad = hypot(hx / 0.422, (hy - 0.04) / 0.462);
          if (rad < 1.02) {
            const push = (1.02 - rad) * 0.44 * k;
            const pDir = lieMode ? crownDir : sideSign;
            nx += lx * pDir * push; ny += ly * pDir * push;
          }
        }
        if (gathered > 0.05) {
          const hd = ((nx - x) * gx + (ny - y) * gy) / k;
          if (hd > 0.44) { nx -= gx * (hd - 0.44) * 0.94 * gathered * k; ny -= gy * (hd - 0.44) * 0.94 * gathered * k; }
        }
        P.push([nx, ny]);
        cx = nx; cy = ny;
      }

      const NP = P.length;
      const wScale = L.w * k * (1 + 0.08 * J(sN + 7)) * (isVeil ? (hairOver < 0.5 ? 0.24 : 0.54) : (invAmt > 0.45 ? 0.84 : 1.0));
      const W = P.map((_, i) => {
        const s = i / (NP - 1);
        const rTap = invAmt > 0.45
          ? (0.10 + 0.90 * sm(0.0, 0.20, s))
          : ((heavy ? 0.36 : 0.24) + (heavy ? 0.64 : 0.76) * sm(0.0, 0.16, s));
        const swellMid = 1.0 + 0.16 * sin(clamp((s - 0.08) / 0.72, 0, 1) * PI);
        const tipTap = 1 - 0.95 * (sm(0.66, 1.0, s) ** 1.30);
        return wScale * rTap * swellMid * tipTap;
      });

      // Rich 4-copper palette matching painting luminance (dark troughs, luminous crests)
      const unlit = litDir && sideSign === -litDir ? 0.22 : 0;
      const depthDark = L.layer === 0 ? 0.44 : (L.layer === 1 ? 0.08 : 0);
      let baseCol = tones[L.tone];
      if (depthDark) baseCol = mix(baseCol, M.copD, depthDark);
      if (unlit) baseCol = mix(baseCol, M.copD, unlit);
      const darkCol = mix(M.copD, INK, L.layer === 0 ? 0.48 : 0.32);
      const midCol = mix(M.copS, M.copD, 0.50);
      const crestCol = mix(M.copB, M.copL, unlit ? 0.38 : 0.80);

      const item = { L, P, W, z: zSort, sideSign, baseCol, darkCol, midCol, crestCol, isUnder: L.layer === 0, seed: sN };
      if (isVeil) overFaceLocks.push(item);
      else if (frontHem) frontLocks.push(item);
      else backLocks.push(item);
    });
  }

  // Deep near-black backing behind locks (creates rich dark gaps between waves, skipped on lieMode/overFace so zero flat slabs!)
  const buildBacking = (list, isOver) => {
    if (isOver || lieMode) return "";
    let d = "";
    for (const q of list) {
      if (q.L.layer === 2) continue;
      const nUp = min(q.P.length - 2, 11);
      const [A, B] = wide(q.P.slice(0, nUp), q.W.slice(0, nUp).map((w) => w * 0.92));
      d += curve(A, false) + curve(B.slice().reverse(), false).replace("M", "L") + "Z";
    }
    return d ? `<path d="${d}" fill="${deepGap}" stroke="${deepGap}" stroke-width="${r1(lwMass)}" stroke-linejoin="round" stroke-linecap="round"/>` : "";
  };

  // One-line white-blue rim strictly hugging the outer edge of the outermost lock facing the set (NEVER floating, NEVER on tips!)
  const buildRim = (allLocks) => {
    if (!coldRimActive) return "";
    const sg = litDir;
    const step = 0.14 * k;
    const best = new Map(), perLock = [];
    const proj = (pt) => [((pt[0] - x) * lx + (pt[1] - y) * ly) * sg, (pt[0] - x) * gx + (pt[1] - y) * gy];
    for (const q of allLocks) {
      if (q.L.layer === 0) continue;
      const [A, B] = wide(q.P, q.W);
      const nStop = Math.floor(q.P.length * 0.72);
      const pts = [];
      for (let i = 1; i < nStop; i++) {
        const p = proj(A[i])[0] > proj(B[i])[0] ? A[i] : B[i];
        pts.push(p);
        if (i + 1 < nStop) {
          const pNext = proj(A[i + 1])[0] > proj(B[i + 1])[0] ? A[i + 1] : B[i + 1];
          pts.push([(p[0] + pNext[0]) * 0.5, (p[1] + pNext[1]) * 0.5]);
        }
      }
      perLock.push([q, pts]);
      for (const p of pts) {
        const [rx, ry] = proj(p);
        const bi = Math.round(ry / step);
        if (!(best.get(bi)?.rx >= rx)) best.set(bi, { rx, q });
      }
    }
    let rim = "";
    for (const [q, pts] of perLock) {
      let run = [];
      const flush = () => {
        if (run.length >= 4) rim += swell(run, clamp(0.015 * k, 1.9, 6.2), rimCol, 0.95, 0.25, 0.25);
        run = [];
      };
      for (const p of pts) {
        const [rx, ry] = proj(p);
        const b = best.get(Math.round(ry / step));
        const on = b && b.q === q && rx > b.rx - 0.035 * k && rx > 0.24 * k && ry > -0.52 * k && ry < 0.78 * k;
        if (on) run.push(p); else flush();
      }
      flush();
    }
    return rim;
  };

  const paintGroup = (list, isOver = false) => {
    if (!list.length) return "";
    const sorted = [...list].sort((a, b) => a.z - b.z);
    let out = buildBacking(sorted, isOver);
    for (const q of sorted) out += drawLock(q, k, litDir, lwLock, lwFine, q.seed);
    return out;
  };

  let crownCap = "";
  if (V.c > -0.35 && invAmt < 0.45 && !lieMode) {
    const crPts = [
      V.p([-0.38, -0.06, 0.04]), V.p([-0.36, -0.30, 0.06]), V.p([-0.22, -0.45, 0.08]),
      V.p([0.0, -0.49, 0.08]), V.p([0.22, -0.45, 0.08]), V.p([0.36, -0.30, 0.06]),
      V.p([0.38, -0.06, 0.04]), V.p([0.32, -0.22, -0.18]), V.p([0.0, -0.34, -0.24]), V.p([-0.32, -0.22, -0.18]),
    ];
    crownCap = `<path d="${curve(crPts)}" fill="${deepGap}"/>`;
  }

  return {
    back: paintGroup(backLocks),
    crown: crownCap,
    front: paintGroup(frontLocks) + buildRim([...backLocks, ...frontLocks]),
    overFace: paintGroup(overFaceLocks, true),
  };
}
