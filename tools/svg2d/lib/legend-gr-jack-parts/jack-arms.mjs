import { ink, rad, n, xy, mix, oval, path, place, spline, clip } from '../legend-gr-nell/ink.mjs';
import { add, sub, unit, len, rot, sw } from './jack-rig.mjs';
import { blade, band, joinCurves, mid } from './jack-pal.mjs';

const ringBand = (c, d, hiPt) =>
  path(d, c.ring, 7, '#261323') + (hiPt ? oval(hiPt[0], hiPt[1], 11, 7, c.ringHi) : '');

// Tapered ink finger-gap slit cut into one continuous hand silhouette (never sausage fingers)
function fingerSlit(ax, ay, bx, by, w = 13) {
  const dx = bx - ax, dy = by - ay, l = Math.hypot(dx, dy) || 1;
  const nx = (-dy / l) * w * 0.5, ny = (dx / l) * w * 0.5;
  const mx = (ax + bx) * 0.5, my = (ay + by) * 0.5;
  return path(
    `M${n(ax - nx)},${n(ay - ny)} Q${n(mx - nx * 0.6)},${n(my - ny * 0.6)} ${n(bx)},${n(by)} `
    + `Q${n(mx + nx * 0.6)},${n(my + ny * 0.6)} ${n(ax + nx)},${n(ay + ny)}Z`,
    ink,
  );
}

// Compute bone-local point along a -> b with outward normal offset w
function bPt(a, b, outN, t, w) {
  const v = sub(b, a);
  return add(add(a, v, t), outN, w);
}

// Outward perpendicular normal for upper or lower bone on screen side sd (-1 left, +1 right)
export function armOutNormal(dir, sd) {
  return [sd * dir[1], -sd * dir[0]];
}

// Compute exact B1b sleeve outer & inner contours along the live skeleton (S -> E for shirt, S -> E -> W for suit)
export function sleeveGeometry(c, b) {
  const { S, E, W, d, manual } = b;
  const facing = c.cs >= 0 ? 1 : -1;
  const sd = d * facing;
  const u = sub(E, S), uDir = unit(u);
  const outU = armOutNormal(uDir, sd);
  const v = sub(W, E), vDir = unit(v);
  const outL = armOutNormal(vDir, sd);

  if (c.wear === 'shirt') {
    if (!manual && b.s === 'R') {
      const outer = [bPt(S, E, outU, -0.11, sw(11)), bPt(S, E, outU, 0.00, sw(20)), bPt(S, E, outU, 0.46, sw(19)), bPt(S, E, outU, 0.79, sw(29)), bPt(S, E, outU, 0.91, sw(22))];
      const inner = [bPt(S, E, outU, 0.07, -sw(11)), bPt(S, E, outU, 0.41, -sw(37)), bPt(S, E, outU, 0.86, -sw(74))];
      return { outer, inner, outU, outL, sd };
    }
    if (!manual && b.s === 'L') {
      const outer = [bPt(S, E, outU, -0.11, sw(21)), bPt(S, E, outU, 0.01, sw(38)), bPt(S, E, outU, 0.44, sw(41)), bPt(S, E, outU, 0.95, sw(45)), bPt(S, E, outU, 1.07, sw(38))];
      const inner = [bPt(S, E, outU, 0.11, -sw(20)), bPt(S, E, outU, 0.50, -sw(39)), bPt(S, E, outU, 0.89, -sw(41)), bPt(S, E, outU, 1.04, -sw(47))];
      return { outer, inner, outU, outL, sd };
    }
    // Point 0b: bent elbow is 100% cloth, extending past E along forearm smoothly inside rolled cuff
    const dotUV = uDir[0] * vDir[0] + uDir[1] * vDir[1];
    const bend = Math.max(0, 1 - dotUV);
    const outCap = add(add(E, uDir, sw(10 + 10 * bend)), outU, sw(28));
    const cuffOut = add(add(E, vDir, sw(18)), outL, sw(30));
    const cuffIn = add(add(E, vDir, sw(18)), outL, -sw(30));
    const outer = [bPt(S, E, outU, -0.09, sw(16)), bPt(S, E, outU, 0.04, sw(32)), bPt(S, E, outU, 0.48, sw(35)), bPt(S, E, outU, 0.86, sw(36)), outCap, cuffOut];
    const inner = [bPt(S, E, outU, 0.10, -sw(20)), bPt(S, E, outU, 0.48, -sw(34)), bPt(S, E, outU, 0.84, -sw(36)), cuffIn];
    return { outer, inner, outU, outL, sd };
  }
  if (!manual && b.s === 'R') {
    const outer = [bPt(S, E, outU, -0.06, sw(44)), bPt(S, E, outU, 0.25, sw(46)), bPt(S, E, outU, 0.80, sw(39)), bPt(S, E, outU, 1.04, sw(51)), bPt(E, W, outL, 0.41, sw(55)), bPt(E, W, outL, 0.76, sw(44))];
    const inner = [bPt(S, E, outU, 0.16, -sw(10)), bPt(S, E, outU, 0.48, -sw(22)), bPt(S, E, outU, 0.92, -sw(34)), bPt(E, W, outL, 0.08, -sw(26)), bPt(E, W, outL, 0.36, -sw(14)), bPt(E, W, outL, 0.63, -sw(10))];
    return { outer, inner, outU, outL, sd, cuffOut: outer[5], cuffIn: inner[5] };
  }
  if (!manual && b.s === 'L') {
    const outer = [bPt(S, E, outU, -0.10, sw(41)), bPt(S, E, outU, 0.45, sw(49)), bPt(S, E, outU, 1.07, sw(53)), bPt(E, W, outL, 0.52, sw(56)), bPt(E, W, outL, 0.94, sw(54))];
    const inner = [bPt(S, E, outU, 0.17, -sw(11)), bPt(S, E, outU, 0.54, -sw(20)), bPt(S, E, outU, 0.98, -sw(34)), bPt(E, W, outL, 0.50, -sw(22)), bPt(E, W, outL, 0.94, -sw(12))];
    return { outer, inner, outU, outL, sd, cuffOut: outer[4], cuffIn: inner[4] };
  }
  const outer = [bPt(S, E, outU, -0.08, sw(38)), bPt(S, E, outU, 0.46, sw(44)), bPt(S, E, outU, 1.02, sw(46)), bPt(E, W, outL, 0.50, sw(40)), bPt(E, W, outL, 0.94, sw(34))];
  const inner = [bPt(S, E, outU, 0.14, -sw(18)), bPt(S, E, outU, 0.50, -sw(32)), bPt(S, E, outU, 0.96, -sw(34)), bPt(E, W, outL, 0.50, -sw(32)), bPt(E, W, outL, 0.94, -sw(30))];
  return { outer, inner, outU, outL, sd, cuffOut: outer[4], cuffIn: inner[4] };
}

// Rolled elbow cuff for shirt outfit (matches exact B1b points at rest & tracks live elbow)
export function shirtRoll(c, b) {
  const { E, W, d, manual, far } = b;
  const col = far ? c.shirtFar : c.shirt;
  const shade = far ? c.shirtDeep : c.shirtShade;
  const v = sub(W, E), vDir = unit(v);
  const facing = c.cs >= 0 ? 1 : -1;
  const sd = d * facing;
  const outL = armOutNormal(vDir, sd);

  // Transform ruler points relative to resting elbow into live (E, vDir, outL) frame
  const mapRoll = (pts, refE, refW, refSd) => {
    const rv = sub(refW, refE), rvDir = unit(rv);
    const rOut = armOutNormal(rvDir, refSd);
    return pts.map(([px, py]) => {
      const rel = [px - refE[0], py - refE[1]];
      const along = rel[0] * rvDir[0] + rel[1] * rvDir[1];
      const across = rel[0] * rOut[0] + rel[1] * rOut[1];
      return add(add(E, vDir, sw(along)), outL, sw(across));
    });
  };

  let poly, midCrease, hiPts, lipPts, borePts;
  if (!manual && b.s === 'R') {
    // Exact B1b left roll: 65,615 · 95,580 · 170,595 · 175,650 · 160,655 · 110,632 · 72,655
    const rE = [104, 618], rW = [162, 830];
    poly = mapRoll([[65, 615], [95, 580], [170, 595], [175, 650], [160, 655], [110, 632], [72, 655]], rE, rW, -1);
    midCrease = mapRoll([[72, 626], [118, 608], [168, 622]], rE, rW, -1);
    hiPts = mapRoll([[82, 592], [126, 584], [164, 598]], rE, rW, -1);
    lipPts = mapRoll([[72, 655], [110, 632], [160, 655]], rE, rW, -1);
    borePts = mapRoll([[72, 655], [110, 632], [160, 655], [156, 668], [114, 660], [82, 668]], rE, rW, -1);
  } else if (!manual && b.s === 'L') {
    // Exact B1b right roll: 420,705 · 432,645 · 480,635 · 528,660 · 525,712 · 490,692 · 435,705
    const rE = [476, 626], rW = [448, 864];
    poly = mapRoll([[420, 705], [432, 645], [480, 635], [528, 660], [525, 712], [490, 692], [435, 705]], rE, rW, 1);
    midCrease = mapRoll([[432, 678], [480, 666], [522, 686]], rE, rW, 1);
    hiPts = mapRoll([[444, 648], [484, 642], [520, 662]], rE, rW, 1);
    lipPts = mapRoll([[435, 705], [490, 692], [525, 712]], rE, rW, 1);
    borePts = mapRoll([[435, 705], [490, 692], [525, 712], [504, 722], [472, 718], [438, 716]], rE, rW, 1);
  } else {
    // Point 0b: manual/bent cuff sits cleanly on forearm right below E, overlapping cloth sleeve >= 12 px
    const mp = (al, ac) => add(add(E, vDir, sw(al)), outL, sw(ac));
    poly = [mp(48, -38), mp(-8, -40), mp(-16, 0), mp(-6, 40), mp(50, 38), mp(38, 0), mp(48, -36)];
    midCrease = [mp(20, -38), mp(10, 0), mp(22, 38)];
    hiPts = [mp(-4, -30), mp(-11, 0), mp(-2, 30)];
    lipPts = [mp(48, -36), mp(38, 0), mp(50, 38)];
    borePts = [mp(48, -36), mp(38, 0), mp(50, 38), mp(58, 20), mp(52, 0), mp(56, -20)];
  }

  const dRoll = spline(poly, true, 0.84);
  const dBore = spline(borePts, true, 0.72);
  let rIn = blade(midCrease, sw(18), shade, 0.92)
    + blade(hiPts, sw(14), c.shirtHi, 0.68)
    + path(spline(midCrease, false, 0.78), 'none', 7, ink, 0.78);
  if (c.rimOp > 0.02) {
    rIn += blade(hiPts, sw(16), c.rim, 0.82 * c.rimOp);
  }

  const back = path(dBore, c.shirtDeep, 10);
  const front = path(dRoll, col, 13) + clip(c.id + 'rl' + b.s, dRoll, rIn)
    + path(spline(lipPts, false, 0.76), 'none', 11, ink);
  return { back, front };
}

// White shirt cuff (20 px high) peeking cleanly from under suit sleeve
export function suitWhiteCuff(c, b, geom) {
  const { cuffOut, cuffIn } = geom;
  const vDir = unit(sub(b.W, b.E));
  const h = sw(20);
  const p0 = add(cuffOut, vDir, -sw(2));
  const p1 = add(cuffIn, vDir, -sw(2));
  const p2 = add(cuffIn, vDir, h);
  const p3 = add(cuffOut, vDir, h);
  const midTop = mid(p0, p1);
  const midBot = mid(p3, p2);
  const d = joinCurves([
    [p0, add(midTop, vDir, sw(5)), p1],
    [p1, p2],
    [p2, add(midBot, vDir, sw(5)), p3],
    [p3, p0],
  ], true, 0.65);
  return path(d, c.shirt, 11) + blade([p0, add(midBot, vDir, sw(2)), p2], sw(7), c.shirtShade, 0.65);
}

// Clean simple palm shapes for dynamic manual reaching hands (matching Nell's hand finish)
function palm(c, b) {
  const { skinShade, rimHi, rimOp } = c;
  const ring = b.d === 1;
  const pose = b.pose === 'pull' ? 'grip' : b.pose;
  let d = '', s = '';

  if (pose === 'grip') {
    d = 'C-106 68 -174 122 -164 218 Q-156 276 -116 296 Q-102 348 -52 354 Q-14 378 24 354 Q68 370 100 332 Q144 318 144 250 C158 172 150 88 98 0';
    s = path('M-156 226 Q-140 296 -102 284 Q-92 336 -48 342 Q-12 362 24 342 Q68 358 98 320 Q134 306 136 242 Q132 298 94 312 Q60 344 22 328 Q-14 350 -50 328 Q-98 326 -110 272 Q-144 280 -156 226Z', skinShade, 0, ink, 0.72)
      + fingerSlit(-112, 286, -84, 170, 12) + fingerSlit(-52, 352, -40, 198, 12)
      + fingerSlit(22, 354, 24, 198, 12) + fingerSlit(94, 334, 82, 204, 11);
    if (ring) s += ringBand(c, 'M22 262 Q54 274 88 258 L92 286 Q54 300 20 290Z', [56, 276]);
  } else if (pose === 'cup') {
    d = 'C-102 72 -168 116 -164 210 Q-154 236 -128 212 L-102 168 Q-112 218 -140 300 C-146 334 -120 348 -96 322 Q-112 370 -74 374 Q-48 376 -28 342 Q-36 382 -2 384 Q40 382 72 332 Q76 354 102 338 C150 284 142 176 126 110 Q108 54 98 0';
    s = path('M-134 298 Q-106 310 -80 258 Q-96 306 -126 322 M68 332 Q122 272 116 170 Q156 254 92 334', skinShade, 0, ink, 0.68)
      + fingerSlit(-104, 322, -60, 210, 12) + fingerSlit(-32, 346, 0, 222, 12)
      + fingerSlit(66, 338, 82, 216, 11) + path('M-106 172 Q-58 136 -34 150 Q-72 150 -98 188', ink);
    if (ring) s += ringBand(c, 'M10 280 Q40 294 74 284 L68 306 Q34 314 4 302Z', [42, 294]);
  } else if (pose === 'open') {
    d = 'C-106 64 -142 92 -186 144 C-204 170 -220 228 -200 244 Q-186 254 -166 232 L-110 172 Q-112 232 -130 338 C-136 378 -104 388 -86 352 L-60 270 L-72 390 C-74 426 -36 424 -26 392 L-4 276 L-6 402 C-4 436 34 428 40 392 L50 280 L60 364 Q66 404 94 370 C130 296 136 214 122 146 Q102 68 98 0';
    s = path('M-108 174 Q-82 188 -24 166 Q-50 190 -110 192 M118 168 Q134 278 84 370 Q110 294 90 238Z', skinShade, 0, ink, 0.58)
      + fingerSlit(-106, 176, -80, 142, 10) + fingerSlit(-82, 336, -54, 226, 11)
      + fingerSlit(-22, 376, 0, 222, 11) + fingerSlit(42, 376, 52, 238, 11);
    if (ring) s += ringBand(c, 'M6 268 Q26 278 52 270 L50 292 Q24 302 2 290Z', [28, 282]);
  } else {
    d = 'C-106 64 -164 114 -156 222 Q-146 262 -114 236 L-102 204 L-100 334 C-92 366 -62 366 -46 340 L-36 380 Q-14 410 14 380 Q30 412 58 378 L72 342 Q96 358 112 320 C138 230 128 138 116 108 Q102 68 98 0';
    s = path('M-148 216 Q-132 242 -110 192 L-116 238 Q-144 254 -148 216 M110 116 Q136 242 98 328 Q120 222 94 174Z', skinShade, 0, ink, 0.64)
      + fingerSlit(-110, 236, -94, 156, 11) + fingerSlit(-50, 348, -50, 198, 12)
      + fingerSlit(12, 384, 14, 204, 12) + fingerSlit(70, 348, 72, 206, 11);
    if (ring) s += ringBand(c, 'M16 262 Q44 272 74 260 L72 286 Q44 296 14 286Z', [45, 274]);
  }
  if (rimOp > 0.02) s += path('M92 14 C122 80 134 176 114 270 Q122 152 92 14Z', rimHi, 0, ink, 0.72 * rimOp);
  return { d, s };
}

// Standing rest forearm tucked into pocket (exact B1b: 90,640 · 160,645 · 163,740 · 178,755 & 90,650 · 105,740 · 150,815)
export function pocketForearm(c, b) {
  const { E, W, d } = b;
  const v = sub(W, E), vDir = unit(v);
  const facing = c.cs >= 0 ? 1 : -1;
  const sd = d * facing;
  const outL = armOutNormal(vDir, sd);
  const rE = [104, 618], rW = [162, 830];
  const rv = sub(rW, rE), rvDir = unit(rv), rOut = armOutNormal(rvDir, -1);

  const mp = (px, py) => {
    const rel = [px - rE[0], py - rE[1]];
    const along = rel[0] * rvDir[0] + rel[1] * rvDir[1];
    const across = rel[0] * rOut[0] + rel[1] * rOut[1];
    return add(add(E, vDir, sw(along)), outL, sw(across));
  };

  // In suit, forearm is covered by jacket sleeve down to white cuff (y=755..795); never poke above cuff!
  const pts = c.wear === 'suit'
    ? [mp(118, 782), mp(142, 816), mp(176, 856), mp(198, 804), mp(174, 756), mp(150, 748)]
    : [
      mp(90, 640), mp(90, 650), mp(105, 740), mp(150, 815),
      mp(182, 862), mp(206, 805),
      mp(178, 755), mp(163, 740), mp(160, 645),
    ];
  const dArm = spline(pts, true, 0.72);
  let inner = c.wear === 'suit'
    ? blade([mp(146, 756), mp(162, 774), mp(174, 800)], sw(12), c.skinShade, 0.75)
    : blade([mp(154, 652), mp(156, 738), mp(172, 765)], sw(14), c.skinShade, 0.72)
      + blade([mp(94, 646), mp(125, 652), mp(158, 652)], sw(16), c.skinShade, 0.65);
  if (c.rimOp > 0.02 && c.wear !== 'suit') inner += blade([mp(94, 660), mp(110, 742), mp(152, 808)], sw(12), c.rim, 0.78 * c.rimOp);
  return path(dArm, c.skin, 13) + clip(c.id + 'pf' + b.s, dArm, inner);
}

// Standing rest hanging left arm & hand (exact B1b: 440,705..393,970 & 500,700..405,1012, thumb 395,970, ring 445,965)
export function hangingLeftArm(c, b) {
  const { E, W, d } = b;
  const v = sub(W, E), vDir = unit(v);
  const facing = c.cs >= 0 ? 1 : -1;
  const sd = d * facing;
  const outL = armOutNormal(vDir, sd);
  const rE = [476, 626], rW = [448, 864];
  const rv = sub(rW, rE), rvDir = unit(rv), rOut = armOutNormal(rvDir, 1);

  const mp = (px, py) => {
    const rel = [px - rE[0], py - rE[1]];
    const along = rel[0] * rvDir[0] + rel[1] * rvDir[1];
    const across = rel[0] * rOut[0] + rel[1] * rOut[1];
    return add(add(E, vDir, sw(along)), outL, sw(across));
  };

  // Suit hides forearm under sleeve; shirt shows full forearm from roll down to hand
  const startY = c.wear === 'suit' ? 864 : 702;
  const innerEdge = startY > 800
    ? [mp(432, 862), mp(420, 874), mp(395, 902), mp(393, 970)]
    : [mp(440, 705), mp(437, 800), mp(422, 860), mp(395, 900), mp(393, 970)];
  const thumbIn = [mp(395, 970), mp(407, 964), mp(413, 922)];
  const fingers = [mp(413, 922), mp(408, 972), mp(405, 1012), mp(424, 1008), mp(443, 998), mp(455, 985)];
  const outerEdge = startY > 800
    ? [mp(455, 985), mp(474, 938), mp(494, 864)]
    : [mp(455, 985), mp(470, 940), mp(478, 830), mp(500, 700)];

  const dArm = joinCurves([
    [outerEdge[outerEdge.length - 1], innerEdge[0]],
    innerEdge,
    thumbIn,
    fingers,
    outerEdge,
  ], true, 0.72);

  let inner = blade([mp(442, startY), mp(440, 800), mp(428, 866)], sw(14), c.skinShade, 0.62)
    + blade([mp(442, startY + 6), mp(468, startY + 12), mp(494, startY + 4)], sw(16), c.skinShade, 0.68)
    + blade([mp(398, 912), mp(400, 960), mp(412, 928)], sw(9), c.skinShade, 0.65);
  if (c.rimOp > 0.02) {
    inner += blade([mp(496, startY + 8), mp(476, 832), mp(468, 938), mp(454, 980)], sw(12), c.rim, 0.8 * c.rimOp);
  }

  // Tapered ink finger slits cut into the single hand contour (never sausage fingers!)
  const cut = (a, bPt2, w) => {
    const p0 = mp(...a), p2 = mp(...bPt2), p1 = [(p0[0] + p2[0]) * 0.5, (p0[1] + p2[1]) * 0.5];
    return band([p0, p1, p2], [sw(w), sw(w * 0.65), 0], ink, 0.95);
  };
  const slits = cut([416, 1007], [422, 936], 3.4)
    + cut([435, 999], [439, 936], 3.4)
    + cut([451, 987], [454, 942], 3.0);

  // Gold wedding ring ONLY on HIS left hand at exact B1b point 445,965
  const rPts = [[436, 962], [445, 961], [453, 962], [452, 969], [445, 968], [436, 968]].map((q) => mp(...q));
  const rHi = [[438, 963], [445, 963], [451, 964], [451, 966], [445, 966], [438, 966]].map((q) => mp(...q));
  const ring = c.cs >= -0.65
    ? path(spline(rPts, true, 0.5), c.ring, 5, '#261323') + path(spline(rHi, true, 0.5), c.ringHi)
    : '';

  return path(dArm, c.skin, 13) + clip(c.id + 'hla', dArm, inner) + slits + ring;
}

// Dynamic bare forearm + hand for manual reaching arms (ONE continuous outline from E to fingertips)
export function manualLowerArm(c, b) {
  const { E, W, d, a } = b;
  const { skin, skinShade, rimHi, rimOp, lightSide, cs } = c;
  const flip = d * (cs < 0 && !b.manual ? -1 : 1);
  const [x, y] = rot(sub(E, W), -a);
  const e = [x * flip, y];
  const f = unit(e), N = [-f[1], f[0]], l = len(e);
  const q = (t, w) => xy(add(add([0, 0], f, t * l), N, w));
  const z = Math.min(0.45, 145 / (l || 1));
  const hand = palm(c, b);

  if (c.wear === 'suit') {
    const hShape = `M-98 0 ${hand.d} Q0 -26 -98 0Z`;
    return place(path(hShape, skin, 13) + hand.s, W[0], W[1], flip, 1, a / rad);
  }

  // Point 0b: start bare forearm strictly INSIDE the cuff bore (never bulging past elbow E)
  const tTop = Math.max(0.55, 1 - sw(28) / (l || 1));
  const tMid = mix(z, tTop, 0.56);
  const innerSign = (N[0] * flip * Math.cos(a) - N[1] * Math.sin(a)) * lightSide >= 0 ? 1 : -1;
  const shSign = -innerSign;
  const op3 = (v) => +(Math.round(v * 1000) / 1000).toFixed(3);
  const armShade = path(`M${q(tTop, 114 * shSign)} C${q(tMid, 120 * shSign)} ${q(0.45, 98 * shSign)} ${q(z, 90 * shSign)} Q${q(0.48, 66 * shSign)} ${q(tMid, 88 * shSign)} L${q(tTop, 92 * shSign)}Z`, skinShade, 0, ink, 0.650)
    + path(`M${q(tTop, -114)} Q${q(tTop * 0.92, -12)} ${q(tTop, 114)} Q${q(tTop * 0.86, 36)} ${q(tTop * 0.93, -114)}Z`, skinShade, 0, ink, 0.560)
    + (rimOp > 0.02
      ? path(`M${q(tTop, 114 * innerSign)} C${q(tMid, 120 * innerSign)} ${q(0.46, 98 * innerSign)} ${q(z, 90 * innerSign)} Q${q(0.54, 82 * innerSign)} ${q(tMid, 102 * innerSign)} L${q(tTop, 104 * innerSign)}Z`, rimHi, 0, ink, op3(0.82 * rimOp))
      : '');

  let s;
  if (f[1] <= -0.78) {
    // Straight or gently angled wrist: single continuous outline (preserves Shot 31 kneel path order)
    const shape = `M${q(tTop, -118)} C${q(tMid, -126)} ${q(0.46, -104)} ${q(z, -98)} C${q(z * 0.42, -96)} -98 -40 -98 0 `
      + hand.d
      + ` C98 -40 ${q(z * 0.44, 98)} ${q(z, 98)} C${q(0.46, 104)} ${q(tMid, 124)} ${q(tTop, 118)} Q${q(tTop * 0.96, 0)} ${q(tTop, -118)}Z`;
    s = path(shape, skin, 13) + armShade;
  } else {
    // Strongly bent wrist ("collar", "cup", >38 deg): true boolean silhouette union — forearm ends cleanly under hand, one closed skin shape, zero joint crossing
    const armD = `M${q(tTop, -118)} C${q(tMid, -126)} ${q(0.46, -104)} ${q(0, -98)} A98 98 0 0 0 ${q(0, 98)} C${q(0.46, 104)} ${q(tMid, 124)} ${q(tTop, 118)} Q${q(tTop * 0.96, 0)} ${q(tTop, -118)}Z`;
    const handD = `M-98 0 ${hand.d} Q0 -26 -98 0Z`;
    s = path(armD, 'none', 22, ink)
      + path(handD, 'none', 22, ink)
      + path(armD, skin, 0)
      + armShade
      + (f[1] > 0.35 ? path('M-118 278 Q-12 396 106 330 Q10 422 -118 320Z', skinShade, 0, ink, 0.420) : '')
      + path(handD, skin, 0);
    if (f[1] > 0.35 && b.pose === 'cup') {
      s += path('M-140 300 C-146 334 -120 348 -96 322 Q-112 370 -74 374 Q-48 376 -28 342 Q-36 382 -2 384 Q40 382 72 332 Q76 354 102 338', 'none', 11, ink);
    }
  }
  return place(s + hand.s, W[0], W[1], flip, 1, a / rad);
}

// Detached sleeve art (used ONLY for far-side arms in turnarounds, cross-chest arms, or manual chair arms)
// NEVER has a shoulder puff cap: flows cleanly from shoulder line with open shoulder blend when overlapping front.
export function armArt(c, b, { openShoulder = false } = {}) {
  const geom = sleeveGeometry(c, b);
  const { outer, inner } = geom;
  const suit = c.wear === 'suit';
  const fill = suit ? (b.far ? c.suitFar : c.suit) : (b.far ? c.shirtFar : c.shirt);
  const shade = suit ? c.suitDeep : (b.far ? c.shirtDeep : c.shirtShade);

  const shScale = Math.max(0.3, Math.abs(c.cs));
  const shCrown = openShoulder
    ? add(b.S, [geom.sd * sw(4) * shScale, -sw(30)])
    : add(b.S, [0, -sw(26)]);
  const shBack = add(b.S, [-geom.sd * sw(22) * shScale, -sw(18)]);
  const slD = joinCurves([
    [shCrown, ...outer],
    [outer[outer.length - 1], inner[inner.length - 1]],
    inner.slice().reverse(),
    openShoulder ? [inner[0], shBack, shCrown] : [inner[0], shCrown],
  ], true, 0.72);

  let slIn = blade([inner[0], inner[Math.floor(inner.length / 2)], inner[inner.length - 1]], sw(20), shade, 0.88);
  if (suit) {
    // Crisp inner-elbow compression fold (no sleeve shine!)
    const elIn = inner[Math.min(3, inner.length - 1)];
    const elOut = outer[Math.min(3, outer.length - 1)];
    slIn += blade([elIn, mid(elIn, elOut), add(elOut, [0, -sw(14)])], sw(12), c.suitDeep, 0.9);
  } else if (c.rimOp > 0.02) {
    slIn += blade(outer.slice(1), sw(16), c.rim, 0.78 * c.rimOp);
  }

  // Open-shoulder mode strokes outer & inner edges cleanly without cutting a seam circle across the shoulder top!
  let upper;
  if (openShoulder) {
    const strokeOuter = path(spline([shCrown, ...outer], false, 0.72), 'none', 13, ink);
    const strokeInner = path(spline(inner, false, 0.72), 'none', 13, ink);
    const strokeCuff = path(spline([outer[outer.length - 1], inner[inner.length - 1]], false, 0.6), 'none', 12, ink);
    upper = path(slD, fill, 0) + clip(c.id + 'os' + b.s, slD, slIn) + strokeOuter + strokeInner + strokeCuff;
  } else {
    upper = path(slD, fill, 13) + clip(c.id + 'ds' + b.s, slD, slIn);
  }

  if (suit) {
    const cuff = suitWhiteCuff(c, b, geom);
    const lowerHand = b.manual
      ? manualLowerArm(c, b)
      : (b.inPocket ? pocketForearm(c, b) : hangingLeftArm(c, b));
    return { upper: upper + cuff, lower: lowerHand };
  }

  const roll = shirtRoll(c, b);
  const bare = b.manual
    ? manualLowerArm(c, b)
    : (b.inPocket ? pocketForearm(c, b) : hangingLeftArm(c, b));
  return { upper, lower: roll.back + bare + roll.front };
}
