// Jack's dark green tie and slipping head (B2). Independent of any body file.
import { head as jackHead, skinOf } from "./legend-gr-jack2.mjs";

export const TIE_PAL = {
  lit: "#1f5a48",
  mid: "#17473a",
  shd: "#123a30",
  deep: "#0b241d",
  rimTv: "#428473",
  rimWarm: "#337562",
  ink: "#141116",
  gapBg: "#060407",
  gapRim: "#781c24",
  gapRimHi: "#a32833",
};

const clamp = (v, lo = 0, hi = 1) => (v < lo ? lo : v > hi ? hi : v);
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const bez1 = (p0, p1, p2, p3, t) => {
  const m = 1 - t;
  return m * m * m * p0 + 3 * m * m * t * p1 + 3 * m * t * t * p2 + t * t * t * p3;
};
const f = (n) => String(Math.round(n * 10) / 10);
const ptStr = (p) => `${f(p[0])},${f(p[1])}`;
const vSub = (a, b) => [a[0] - b[0], a[1] - b[1]];
const vAdd = (a, b) => [a[0] + b[0], a[1] + b[1]];
const vMid = (a, b) => [(a[0] + b[0]) * 0.5, (a[1] + b[1]) * 0.5];
const vLen = (a) => Math.hypot(a[0], a[1]) || 1;
const vNorm = (a) => { const l = vLen(a); return [a[0] / l, a[1] / l]; };
const rotAround = (p, c, a) => {
  const dx = p[0] - c[0], dy = p[1] - c[1], ca = Math.cos(a), sa = Math.sin(a);
  return [c[0] + dx * ca - dy * sa, c[1] + dx * sa + dy * ca];
};

// Monotone piecewise cubic for smooth tear progression: .6 -> .52 (mid), .85 -> .84, .95 -> .99
const TEAR_KNOTS = [[0, 0], [0.25, 0.19], [0.6, 0.52], [0.85, 0.84], [0.95, 0.99], [1, 1]];
function tearCutFrac(torn) {
  const t = clamp(torn);
  for (let i = 0; i < TEAR_KNOTS.length - 1; i++) {
    const [x0, y0] = TEAR_KNOTS[i], [x1, y1] = TEAR_KNOTS[i + 1];
    if (t <= x1) {
      const u = (t - x0) / (x1 - x0);
      return lerp(y0, y1, u * u * (3 - 2 * u));
    }
  }
  return 1;
}

// Deterministic loose thread descriptors across blade width u in [0.03..0.95]
// 14 threads have u <= 0.52 (12..16 at torn=.6), lengths 15..45 px at k=380;
// upper & lower threads curl outward/leftward so the 3 holding threads at .95 read with 100% clarity
const THREADS = [
  { u: 0.03, side: -1, len: 39, dir: -1, curl: 1.15, sway: -22, tone: "shd" },
  { u: 0.06, side: 1, len: 29, dir: -1, curl: 0.95, sway: -20, tone: "mid" },
  { u: 0.10, side: -1, len: 44, dir: -1, curl: 1.25, sway: -16, tone: "mid" },
  { u: 0.14, side: 1, len: 21, dir: -1, curl: 0.90, sway: -15, tone: "shd" },
  { u: 0.18, side: -1, len: 31, dir: 1, curl: 1.0, sway: -12, tone: "lit" },
  { u: 0.22, side: 1, len: 41, dir: -1, curl: 1.2, sway: -14, tone: "mid" },
  { u: 0.26, side: -1, len: 18, dir: -1, curl: 0.85, sway: -8, tone: "shd" },
  { u: 0.30, side: 1, len: 45, dir: -1, curl: 1.25, sway: -10, tone: "lit" },
  { u: 0.34, side: -1, len: 27, dir: 1, curl: 0.95, sway: -6, tone: "mid" },
  { u: 0.38, side: 1, len: 32, dir: -1, curl: 1.05, sway: -8, tone: "shd" },
  { u: 0.42, side: -1, len: 40, dir: -1, curl: 1.15, sway: -4, tone: "mid" },
  { u: 0.45, side: 1, len: 20, dir: 1, curl: 0.9, sway: -6, tone: "lit" },
  { u: 0.48, side: -1, len: 33, dir: 1, curl: 1.05, sway: -5, tone: "mid" },
  { u: 0.51, side: 1, len: 16, dir: -1, curl: 0.85, sway: -5, tone: "shd" },
  { u: 0.55, side: -1, len: 32, dir: -1, curl: 1.1, sway: -10, tone: "lit" },
  { u: 0.59, side: 1, len: 24, dir: -1, curl: 0.95, sway: -10, tone: "mid" },
  { u: 0.72, side: -1, len: 19, dir: -1, curl: 0.9, sway: -9, tone: "shd" },
  { u: 0.86, side: 1, len: 22, dir: 1, curl: 0.95, sway: 12, tone: "lit" },
];
const HOLD_U = [0.64, 0.79, 0.93]; // Three clear holding threads at torn=.95

function resolveLight(light, mode) {
  if (typeof light === "string") mode = light;
  const dir = light && Array.isArray(light.dir) ? light.dir : null;
  const side = dir ? (dir[0] >= 0 ? 1 : -1) : (light?.side ?? 1);
  const strength = clamp(light?.strength ?? (mode === "tv" ? 0.95 : 0.75));
  const rim = light?.color || (mode === "tv" ? TIE_PAL.rimTv : TIE_PAL.rimWarm);
  return { side: side >= 0 ? 1 : -1, strength, rim };
}

export function slipPose(o) {
  const collarL = o.collarL, collarR = o.collarR;
  const head0 = o.head || o.headCenter;
  const k = o.k ?? 380, sc = k / 380;
  const slip = clamp(o.slip ?? 0);
  const cm = vMid(collarL, collarR);
  const cw = Math.max(20 * sc, vLen(vSub(collarR, collarL)));
  const uC = vNorm(vSub(collarR, collarL)); // points to HIS left (viewer right when front)
  const upC = [uC[1], -uC[0]];
  const dnC = [-uC[1], uC[0]];

  // Smooth C-infinity trajectory: compensates for +roll swinging chin left, opens ~25px gap at .4,
  // and settles head cleanly on its left cheek on his left shoulder at 1 (clear of neck opening)
  const slideS = bez1(0, 74, 248, 272, slip) * sc;
  const slideD = bez1(0, -54, -22, 108, slip) * sc;
  const dRoll = bez1(0, 12, 54, 78, slip);

  const headX = head0[0] + uC[0] * slideS + dnC[0] * slideD;
  const headY = head0[1] + uC[1] * slideS + dnC[1] * slideD;
  const headRoll = (o.headOpts?.roll ?? o.roll ?? 0) + dRoll;
  const gapPx = (bez1(0, 32, 72, 150, slip) * 0.62) * sc; // ~25 px at slip=.4, sc=1
  return { cm, cw, uC, upC, dnC, sc, slip, headX, headY, headRoll, dRoll, slideS, slideD, gapPx };
}

function jaggedDy(u, sc) {
  return (Math.sin(u * 29.7 + 0.6) * 3.4 + Math.cos(u * 61.3) * 1.9) * sc;
}

function curledThreadPath(p0, dirV, perpV, len, curlDir, curlTight, sway, sc) {
  const tip = vAdd(vAdd(p0, [dirV[0] * len, dirV[1] * len]), [perpV[0] * sway, perpV[1] * sway]);
  const c1 = vAdd(vAdd(p0, [dirV[0] * len * 0.4, dirV[1] * len * 0.4]), [perpV[0] * sway * 0.35, perpV[1] * sway * 0.35]);
  const c2 = vAdd(vAdd(p0, [dirV[0] * len * 0.78, dirV[1] * len * 0.78]), [perpV[0] * (sway + curlDir * 3.5 * sc), perpV[1] * (sway + curlDir * 3.5 * sc)]);
  const r = (4.2 + 2.4 * curlTight) * sc;
  const ca = vAdd(vAdd(tip, [dirV[0] * r * 0.85, dirV[1] * r * 0.85]), [perpV[0] * curlDir * r * 1.15, perpV[1] * curlDir * r * 1.15]);
  const cb = vAdd(vAdd(tip, [-dirV[0] * r * 0.25, -dirV[1] * r * 0.25]), [perpV[0] * curlDir * r * 1.45, perpV[1] * curlDir * r * 1.45]);
  const end = vAdd(vAdd(tip, [-dirV[0] * r * 0.45, -dirV[1] * r * 0.45]), [perpV[0] * curlDir * r * 0.55, perpV[1] * curlDir * r * 0.55]);
  return `M${ptStr(p0)} C${ptStr(c1)} ${ptStr(c2)} ${ptStr(tip)} C${ptStr(ca)} ${ptStr(cb)} ${ptStr(end)}`;
}

export function drawTieAndHead(o = {}) {
  const collarL = o.collarL ?? [440, 1260];
  const collarR = o.collarR ?? [620, 1260];
  const knot = o.knot ?? [530, 1295];
  const tip = o.tip ?? [530, 1815];
  const head0 = o.head || o.headCenter || [530, 1020];
  const k = o.k ?? 380;
  const tight = clamp(o.tight ?? 0.5);
  const torn = clamp(o.torn ?? 0);
  const headOpts = o.headOpts || {};
  const mode = headOpts.mode ?? o.mode ?? "tv";
  const L = resolveLight(o.light, mode);
  const pose = slipPose({ collarL, collarR, head: head0, k, slip: o.slip, headOpts, roll: o.roll });
  const { cm, cw, uC, upC, dnC, sc, slip, headX, headY, headRoll, gapPx } = pose;

  const cPt = (rx, ry) => [cm[0] + uC[0] * rx + dnC[0] * ry, cm[1] + uC[1] * rx + dnC[1] * ry];
  const bVec = vSub(tip, knot);
  const bLen = Math.max(90 * sc, vLen(bVec));
  const bDn = vNorm(bVec);
  const bRt = [bDn[1], -bDn[0]]; // viewer's right when bDn points down
  const kPt = (rx, ry) => [knot[0] + bRt[0] * rx + bDn[0] * ry, knot[1] + bRt[1] * rx + bDn[1] * ry];
  const inkW = 2.7 * sc, thinW = 1.65 * sc;

  // Dimensions from k1-first-v2 (at k=380, tight=.5): knot 58 top, 40 bot, 45 high; band 26; blade 30->95, tip 65, len 520
  const kTopW = 58 * (1.10 - 0.20 * tight) * sc;
  const kBotW = 40 * (1.10 - 0.20 * tight) * sc;
  const kH = 45 * (1.08 - 0.16 * tight) * sc;
  const bandH = 26 * (1.12 - 0.24 * tight) * sc;
  const kOffY = (0.5 - tight) * 12 * sc; // loose knot drops slightly lower, tight cinches up
  const knotEff = [knot[0] + bDn[0] * kOffY, knot[1] + bDn[1] * kOffY];
  const kPtE = (rx, ry) => [knotEff[0] + bRt[0] * rx + bDn[0] * ry, knotEff[1] + bRt[1] * rx + bDn[1] * ry];
  const bLenEff = Math.max(80 * sc, bLen - kOffY);
  const y0 = 0.44 * kH;
  const tipH = Math.min(65 * sc, bLenEff * 0.34);
  const yWide = Math.max(y0 + 30 * sc, bLenEff - tipH);
  const w0 = 30 * (1.08 - 0.16 * tight) * sc;
  const wMax = 95 * sc;
  const halfW = (y) => {
    if (y <= yWide) {
      const u = clamp((y - y0) / (yWide - y0));
      return 0.5 * (w0 + (wMax - w0) * (0.90 * u + 0.10 * u * u));
    }
    const u = clamp((y - yWide) / Math.max(1, bLenEff - yWide));
    return 0.5 * wMax * (1 - u);
  };

  // --- 1. BEHIND LAYER: back neck band, fixed collar neck stump, slip gap & tie through gap ---
  const skin = skinOf(mode);
  const neckRx = clamp(cw * 0.40, 44 * sc, 64 * sc);
  const stumpTopY = -28 * sc; // fixed height right above collar/tie band; NEVER grows with slip
  const neckCutCenter = cPt(0, stumpTopY);
  const neckCutRy = (7 + 16 * smooth(0.03, 0.80, slip)) * sc;
  const collarAng = Math.atan2(uC[1], uC[0]) * 180 / Math.PI;
  const backParts = [];

  // Back loop of tie band behind neck / curving through gap
  const bLTop = vAdd(collarL, [upC[0] * bandH * 0.55, upC[1] * bandH * 0.55]);
  const bRTop = vAdd(collarR, [upC[0] * bandH * 0.55, upC[1] * bandH * 0.55]);
  const bLBot = vAdd(collarL, [dnC[0] * bandH * 0.48, dnC[1] * bandH * 0.48]);
  const bRBot = vAdd(collarR, [dnC[0] * bandH * 0.48, dnC[1] * bandH * 0.48]);
  const bMidTop = cPt(0, -bandH * 0.9 - 14 * sc);
  const bMidBot = cPt(0, bandH * 0.25);
  backParts.push(
    `<path d="M${ptStr(bLTop)} Q${ptStr(bMidTop)} ${ptStr(bRTop)} L${ptStr(bRBot)} Q${ptStr(bMidBot)} ${ptStr(bLBot)} Z" fill="${TIE_PAL.shd}" stroke="${TIE_PAL.ink}" stroke-width="${f(inkW)}" stroke-linejoin="round"/>`,
    `<path d="M${ptStr(vAdd(bLTop, [dnC[0] * bandH * 0.34, dnC[1] * bandH * 0.34]))} Q${ptStr(cPt(0, -bandH * 0.5 - 10 * sc))} ${ptStr(vAdd(bRTop, [dnC[0] * bandH * 0.34, dnC[1] * bandH * 0.34]))}" fill="none" stroke="${TIE_PAL.deep}" stroke-width="${f(thinW)}"/>`
  );

  // Fixed short neck stump inside collar (NEVER stretches with slip)
  const stumpL0 = cPt(-neckRx * 0.96, 20 * sc), stumpR0 = cPt(neckRx * 0.96, 20 * sc);
  const stumpL1 = cPt(-neckRx * 0.92, stumpTopY), stumpR1 = cPt(neckRx * 0.92, stumpTopY);
  const stumpTopMid = cPt(0, stumpTopY - 8 * sc);
  // At slip=0, bridge smoothly up into jaw if head0 is tilted back; smoothly retracts into cut plane as slip opens (never stretches!)
  const headBaseDist0 = Math.max(120 * sc, Math.min(180 * sc, vLen(vSub(head0, neckCutCenter)) - 14 * sc));
  const plugH = (1 - smooth(0, 0.16, slip)) * 32 * sc;
  const pL = cPt(-neckRx * 0.90, stumpTopY - plugH), pR = cPt(neckRx * 0.90, stumpTopY - plugH);
  backParts.push(
    `<path d="M${ptStr(stumpL0)} L${ptStr(pL)} Q${ptStr(cPt(0, stumpTopY - plugH - 6 * sc))} ${ptStr(pR)} L${ptStr(stumpR0)} Z" fill="${skin.f}" stroke="${TIE_PAL.ink}" stroke-width="${f(inkW * 0.9)}"/>`,
    `<path d="M${ptStr(stumpL0)} L${ptStr(pL)} L${ptStr(cPt(-neckRx * 0.12, stumpTopY - plugH))} L${ptStr(cPt(-neckRx * 0.18, 20 * sc))} Z" fill="${skin.s}" opacity="0.68"/>`
  );

  // Slip gap: black interior + thin dark red edge + tie running through the gap
  const gapVis = smooth(0.01, 0.12, slip);
  // Base point of the head's neck-cut (moves & rolls flush with jaw, never floats!)
  const hRad = headRoll * Math.PI / 180;
  const hDn = [-Math.sin(hRad), Math.cos(hRad)];
  const hRt = [Math.cos(hRad), Math.sin(hRad)];
  const hBaseDist = 148 * sc;
  const headCutCenter = [headX + hDn[0] * hBaseDist, headY + hDn[1] * hBaseDist];

  if (gapVis > 0.005) {
    // Connecting dark gap void while head separates off collar (slip .02..0.58), curves softly inward
    const bridgeVis = gapVis * (1 - smooth(0.38, 0.62, slip));
    if (bridgeVis > 0.01) {
      const cL = cPt(-neckRx * 0.88, stumpTopY);
      const cR = cPt(neckRx * 0.88, stumpTopY);
      const hL = vAdd(headCutCenter, [-hRt[0] * neckRx * 0.64, -hRt[1] * neckRx * 0.64]);
      const hR = vAdd(headCutCenter, [hRt[0] * neckRx * 0.64, hRt[1] * neckRx * 0.64]);
      const mL = vAdd(vMid(cL, hL), [uC[0] * 10 * sc, uC[1] * 10 * sc]);
      const mR = vAdd(vMid(cR, hR), [-uC[0] * 8 * sc, -uC[1] * 8 * sc]);
      backParts.push(
        `<path d="M${ptStr(cL)} Q${ptStr(mL)} ${ptStr(hL)} L${ptStr(hR)} Q${ptStr(mR)} ${ptStr(cR)} Z" fill="${TIE_PAL.gapBg}" opacity="${f(bridgeVis * 0.92)}"/>`,
        `<path d="M${ptStr(hL)} L${ptStr(hR)}" fill="none" stroke="${TIE_PAL.gapRim}" stroke-width="${f(3.0 * sc)}" opacity="${f(bridgeVis * 0.95)}" stroke-linecap="round"/>`
      );
    }

    // Collar-side open neck hollow ON TOP of bridge shadow so crisp thin dark-red rim is always clear
    const rimW = 4.4 * sc;
    backParts.push(
      `<g transform="translate(${f(neckCutCenter[0])},${f(neckCutCenter[1])}) rotate(${f(collarAng)})" opacity="${f(gapVis)}">`,
      `<ellipse cx="0" cy="0" rx="${f(neckRx)}" ry="${f(neckCutRy)}" fill="${TIE_PAL.gapRim}" stroke="${TIE_PAL.ink}" stroke-width="${f(inkW * 0.9)}"/>`,
      `<ellipse cx="0" cy="0" rx="${f(Math.max(4, neckRx - rimW))}" ry="${f(Math.max(2, neckCutRy - rimW * 0.68))}" fill="${TIE_PAL.gapBg}"/>`,
      `<path d="M${f(-neckRx + rimW)} 0 A${f(neckRx - rimW)} ${f(Math.max(2, neckCutRy - rimW * 0.68))} 0 0 1 ${f(neckRx - rimW)} 0" fill="none" stroke="${TIE_PAL.gapRimHi}" stroke-width="${f(1.9 * sc)}" opacity="0.95"/>`,
      `</g>`
    );

    // Green tie ribbon running cleanly through the gap right across the dark-red rim & hollow
    const gL = cPt(-neckRx * 1.04, stumpTopY + neckCutRy * 0.08);
    const gR = cPt(neckRx * 1.04, stumpTopY + neckCutRy * 0.08);
    const gMidTop = cPt(0, stumpTopY + neckCutRy * 0.68);
    const gMidBot = cPt(0, stumpTopY + neckCutRy * 0.68 + bandH * 0.72);
    backParts.push(
      `<path d="M${ptStr(gL)} Q${ptStr(gMidTop)} ${ptStr(gR)} L${ptStr(vAdd(gR, [dnC[0] * bandH * 0.68, dnC[1] * bandH * 0.68]))} Q${ptStr(gMidBot)} ${ptStr(vAdd(gL, [dnC[0] * bandH * 0.68, dnC[1] * bandH * 0.68]))} Z" fill="${TIE_PAL.mid}" stroke="${TIE_PAL.ink}" stroke-width="${f(inkW * 0.85)}" opacity="${f(gapVis)}"/>`,
      `<path d="M${ptStr(vAdd(gL, [dnC[0] * bandH * 0.30, dnC[1] * bandH * 0.30]))} Q${ptStr(vAdd(gMidTop, [dnC[0] * bandH * 0.28, dnC[1] * bandH * 0.28]))} ${ptStr(vAdd(gR, [dnC[0] * bandH * 0.30, dnC[1] * bandH * 0.30]))}" fill="none" stroke="${TIE_PAL.shd}" stroke-width="${f(thinW)}" opacity="${f(gapVis)}"/>`
    );
  }
  const behind = `<g data-layer="tie-behind">${backParts.join("")}</g>`;

  // --- 2. HEAD LAYER: Jack's head at slipped pose + flush underside cut rim ---
  const hRes = jackHead({ ...headOpts, mode, x: headX, y: headY, k, roll: headRoll });
  let headCutSvg = "";
  if (gapVis > 0.02) {
    const hCutRx = neckRx * 0.74;
    const hCutRy = (5 + 10 * smooth(0.12, 0.85, slip)) * sc;
    const hRimW = 3.6 * sc;
    headCutSvg =
      `<g transform="translate(${f(headCutCenter[0])},${f(headCutCenter[1])}) rotate(${f(headRoll)})" opacity="${f(smooth(0.06, 0.25, slip))}">` +
      `<ellipse cx="0" cy="0" rx="${f(hCutRx)}" ry="${f(hCutRy)}" fill="${TIE_PAL.gapRim}" stroke="${TIE_PAL.ink}" stroke-width="${f(inkW * 0.85)}"/>` +
      `<ellipse cx="0" cy="0" rx="${f(Math.max(3, hCutRx - hRimW))}" ry="${f(Math.max(2, hCutRy - hRimW * 0.68))}" fill="${TIE_PAL.gapBg}"/>` +
      `</g>`;
  }
  const headLayer = `<g data-layer="jack-head">${hRes.back}${headCutSvg}${hRes.front}</g>`;

  // --- 3. FRONT LAYER: front neck band wings, blade (intact or torn + threads), knot ---
  const frontParts = [];

  // 3a. Front neck band wings (wrap cleanly with soft curved outer edges around the neck, no square ends)
  const sag = (1 - tight) * 14 * sc;
  const kLTop = kPtE(-kTopW * 0.44, -0.24 * kH), kLBot = kPtE(-kBotW * 0.44, 0.24 * kH);
  const kRTop = kPtE(kTopW * 0.44, -0.24 * kH), kRBot = kPtE(kBotW * 0.44, 0.24 * kH);
  const wLTop = vAdd(collarL, [upC[0] * bandH * 0.36, upC[1] * bandH * 0.36]);
  const wLBot = vAdd(collarL, [dnC[0] * bandH * 0.56, dnC[1] * bandH * 0.56]);
  const wRTop = vAdd(collarR, [upC[0] * bandH * 0.36, upC[1] * bandH * 0.36]);
  const wRBot = vAdd(collarR, [dnC[0] * bandH * 0.56, dnC[1] * bandH * 0.56]);
  const drawWing = (pOutT, pOutB, pInT, pInB, outSign, isLitSide) => {
    const mT = vAdd(vMid(pOutT, pInT), [dnC[0] * sag * 0.55, dnC[1] * sag * 0.55]);
    const mB = vAdd(vMid(pOutB, pInB), [dnC[0] * (sag + 3 * sc), dnC[1] * (sag + 3 * sc)]);
    const m1 = vAdd(vMid(pOutT, pOutB), [uC[0] * outSign * 7 * sc, uC[1] * outSign * 7 * sc]);
    const k1 = vMid(pInT, pInB);
    const mMid = vAdd(vMid(m1, k1), [dnC[0] * sag * 0.7, dnC[1] * sag * 0.7]);
    const fillBase = isLitSide ? TIE_PAL.mid : TIE_PAL.shd;
    const fillHi = isLitSide ? TIE_PAL.lit : TIE_PAL.mid;
    const wingD = `M${ptStr(pOutT)} Q${ptStr(mT)} ${ptStr(pInT)} L${ptStr(pInB)} Q${ptStr(mB)} ${ptStr(pOutB)} Q${ptStr(m1)} ${ptStr(pOutT)} Z`;
    const out = [
      `<path d="${wingD}" fill="${fillBase}" stroke="none"/>`,
      `<path d="M${ptStr(pOutT)} Q${ptStr(mT)} ${ptStr(pInT)} L${ptStr(k1)} Q${ptStr(mMid)} ${ptStr(m1)} Z" fill="${fillHi}"/>`,
      `<path d="M${ptStr(vAdd(pOutT, [dnC[0] * bandH * 0.28, dnC[1] * bandH * 0.28]))} Q${ptStr(mMid)} ${ptStr(vAdd(pInT, [bDn[0] * kH * 0.22, bDn[1] * kH * 0.22]))}" fill="none" stroke="${TIE_PAL.deep}" stroke-width="${f(thinW * 0.9)}" stroke-linecap="round"/>`,
      `<path d="M${ptStr(vAdd(pOutB, [upC[0] * bandH * 0.26, upC[1] * bandH * 0.26]))} Q${ptStr(vAdd(mMid, [dnC[0] * bandH * 0.2, dnC[1] * bandH * 0.2]))} ${ptStr(vAdd(pInB, [-bDn[0] * kH * 0.14, -bDn[1] * kH * 0.14]))}" fill="none" stroke="${TIE_PAL.ink}" stroke-width="${f(thinW * 0.8)}" opacity="0.72" stroke-linecap="round"/>`,
    ];
    if (isLitSide) {
      out.push(`<path d="M${ptStr(vAdd(pOutT, [dnC[0] * 2.2 * sc, dnC[1] * 2.2 * sc]))} Q${ptStr(vAdd(mT, [dnC[0] * 2.2 * sc, dnC[1] * 2.2 * sc]))} ${ptStr(vAdd(pInT, [dnC[0] * 2.2 * sc, dnC[1] * 2.2 * sc]))}" fill="none" stroke="${L.rim}" stroke-width="${f(2.0 * sc)}" opacity="${f(L.strength * 0.8)}" stroke-linecap="round"/>`);
    }
    out.push(`<path d="${wingD}" fill="none" stroke="${TIE_PAL.ink}" stroke-width="${f(inkW)}" stroke-linejoin="round"/>`);
    return out.join("");
  };
  frontParts.push(drawWing(wLTop, wLBot, kLTop, kLBot, -1, L.side < 0));
  frontParts.push(drawWing(wRTop, wRBot, kRTop, kRBot, 1, L.side > 0));

  // 3b. Blade (intact or torn with curled threads & 3 holding threads at .95)
  const cf = torn > 0.005 ? tearCutFrac(torn) : 0;
  const yTear = y0 + (yWide - y0) * 0.42;
  const hwT = halfW(yTear);
  const piv = kPtE(hwT, yTear);
  const tearAng = cf > 0 ? -(0.06 * torn + 0.22 * torn * torn) : 0; // clearly opens V-gap on left side
  const dropT = smooth(0.75, 0.96, torn) * 38 * sc + smooth(0.96, 1.0, torn) * 14 * sc;
  const lowerPt = (p) => {
    const r = rotAround(p, piv, tearAng);
    return [r[0] + bDn[0] * dropT, r[1] + bDn[1] * dropT];
  };

  // Helper to build shaded blade section over y in [ya, yb] with optional jagged top/bottom lips
  const sampleEdge = (ya, yb, sideSign, steps, xf) => {
    const pts = [];
    for (let i = 0; i <= steps; i++) {
      const y = lerp(ya, yb, i / steps);
      pts.push(xf(kPtE(sideSign * halfW(y), y)));
    }
    return pts;
  };
  const polyD = (pts, close = true) =>
    pts.map((p, i) => `${i === 0 ? "M" : "L"}${ptStr(p)}`).join(" ") + (close ? " Z" : "");

  const renderBladeSegment = (ya, yb, xf, topLip, botLip, isUpper, isLower) => {
    const id = (p) => xf(p);
    const Lpts = sampleEdge(ya, yb, -1, 10, id);
    const Rpts = sampleEdge(ya, yb, 1, 10, id);
    const tipP = isLower ? [id(kPtE(0, bLenEff))] : [];
    const topPts = topLip || [Lpts[0], Rpts[0]];
    const botPts = botLip ? [...botLip].reverse() : (isLower ? [Rpts[Rpts.length - 1], ...tipP, Lpts[Lpts.length - 1]] : [Rpts[Rpts.length - 1], Lpts[Lpts.length - 1]]);
    const outlinePts = [...topPts, ...Rpts.slice(1), ...botPts.slice(1), ...Lpts.slice(1, -1).reverse()];
    const dOut = polyD(outlinePts, true);

    const shdPts = [], litPts = [], rimPts = [];
    const nS = 10;
    for (let i = 0; i <= nS; i++) {
      const y = lerp(ya, yb, i / nS), hw = halfW(y);
      shdPts.push(id(kPtE(-L.side * hw, y)));
    }
    for (let i = nS; i >= 0; i--) {
      const y = lerp(ya, yb, i / nS), hw = halfW(y);
      shdPts.push(id(kPtE(-L.side * hw * 0.16, y)));
    }
    for (let i = 0; i <= nS; i++) {
      const y = lerp(ya, yb, i / nS), hw = halfW(y);
      litPts.push(id(kPtE(L.side * hw * 0.28, y)));
    }
    for (let i = nS; i >= 0; i--) {
      const y = lerp(ya, yb, i / nS), hw = halfW(y);
      litPts.push(id(kPtE(L.side * hw, y)));
    }
    for (let i = 0; i <= nS; i++) {
      const y = lerp(ya, yb, i / nS), hw = Math.max(0, halfW(y) - 2.4 * sc);
      rimPts.push(id(kPtE(L.side * hw, y)));
    }
    if (isLower) {
      shdPts.splice(nS + 1, 0, id(kPtE(0, bLenEff)));
      litPts.splice(nS + 1, 0, id(kPtE(0, bLenEff)));
      rimPts.push(id(kPtE(L.side * 1.4 * sc, bLenEff - 4 * sc)));
    }

    const seg = [];
    seg.push(`<path d="${dOut}" fill="${TIE_PAL.mid}"/>`);
    const cid = `tc_${Math.round(knotEff[0])}_${Math.round(knotEff[1])}_${isUpper ? "u" : "l"}_${Math.round(torn * 100)}_${Math.round(slip * 100)}`;
    seg.push(`<defs><clipPath id="${cid}"><path d="${dOut}"/></clipPath></defs>`);
    seg.push(`<g clip-path="url(#${cid})">`);
    seg.push(`<path d="${polyD(shdPts)}" fill="${TIE_PAL.shd}"/>`);
    seg.push(`<path d="${polyD(litPts)}" fill="${TIE_PAL.lit}"/>`);
    if (isUpper) {
      // Cast shadow under knot
      const ksL = id(kPtE(-w0 * 0.64, y0 - 2 * sc)), ksR = id(kPtE(w0 * 0.64, y0 - 2 * sc));
      const ksM = id(kPtE(-L.side * 4 * sc, y0 + 44 * sc));
      seg.push(`<path d="M${ptStr(ksL)} L${ptStr(ksR)} L${ptStr(id(kPtE(w0 * 0.58, y0 + 28 * sc)))} Q${ptStr(ksM)} ${ptStr(id(kPtE(-w0 * 0.58, y0 + 30 * sc)))} Z" fill="${TIE_PAL.deep}" opacity="0.72"/>`);
    }
    // Thin light edge on the side of the set
    seg.push(`<path d="${polyD(rimPts, false)}" fill="none" stroke="${L.rim}" stroke-width="${f(2.2 * sc)}" stroke-linecap="round" opacity="${f(L.strength * 0.85)}"/>`);

    // 4 long drawn cloth folds (organic, soft dark pine shading + fine ink lines, not black stripes)
    const foldDef = [
      { t0: 0.0, t1: 0.48, x0: -0.06, x1: -0.18, x2: 0.02, w: 1.5 },
      { t0: 0.04, t1: 0.84, x0: -L.side * 0.42, x1: -L.side * 0.50, x2: -L.side * 0.30, w: 1.4 },
      { t0: 0.06, t1: 0.74, x0: L.side * 0.26, x1: L.side * 0.40, x2: L.side * 0.20, w: 1.3 },
      { t0: 0.36, t1: 0.92, x0: L.side * 0.04, x1: L.side * 0.16, x2: -L.side * 0.04, w: 1.25 },
    ];
    for (const fd of foldDef) {
      const fy0 = lerp(y0, yWide, fd.t0), fy1 = lerp(y0, yWide, fd.t1);
      const fm = (fy0 + fy1) * 0.5;
      const pA = id(kPtE(fd.x0 * halfW(fy0), fy0));
      const pM = id(kPtE(fd.x1 * halfW(fm), fm));
      const pB = id(kPtE(fd.x2 * halfW(fy1), fy1));
      seg.push(`<path d="M${ptStr(pA)} Q${ptStr(pM)} ${ptStr(pB)}" fill="none" stroke="${TIE_PAL.deep}" stroke-width="${f((fd.w + 2.8) * sc)}" stroke-linecap="round" opacity="0.38"/>`);
      seg.push(`<path d="M${ptStr(pA)} Q${ptStr(pM)} ${ptStr(pB)}" fill="none" stroke="${TIE_PAL.deep}" stroke-width="${f(fd.w * sc)}" stroke-linecap="round" opacity="0.72"/>`);
    }
    // Delicate woven cloth twill hatching across shadow & mid cloth for rich matt fabric texture
    const hatchDark = [], hatchLit = [];
    for (let hi = 1; hi <= 26; hi++) {
      const hy = lerp(y0 + 14 * sc, bLenEff - 16 * sc, hi / 27);
      if (hy < ya - 8 * sc || hy > yb + 8 * sc) continue;
      const hw = halfW(hy);
      if (hw < 6 * sc) continue;
      const hx0 = -L.side * hw * 0.90, hx1 = -L.side * hw * (0.28 + (hi % 3) * 0.12);
      hatchDark.push(`M${ptStr(id(kPtE(hx0, hy)))} L${ptStr(id(kPtE(hx1, hy + 10 * sc)))}`);
      const lx0 = L.side * hw * (0.18 + (hi % 2) * 0.15), lx1 = L.side * hw * 0.82;
      hatchLit.push(`M${ptStr(id(kPtE(lx0, hy + 4 * sc)))} L${ptStr(id(kPtE(lx1, hy + 13 * sc)))}`);
    }
    if (hatchDark.length) {
      seg.push(`<path d="${hatchDark.join(" ")}" fill="none" stroke="${TIE_PAL.deep}" stroke-width="${f(1.2 * sc)}" opacity="0.34" stroke-linecap="round"/>`);
      seg.push(`<path d="${hatchLit.join(" ")}" fill="none" stroke="${TIE_PAL.lit}" stroke-width="${f(1.1 * sc)}" opacity="0.42" stroke-linecap="round"/>`);
    }
    if (isUpper) {
      seg.push(`<path d="M${ptStr(id(kPtE(-6 * sc, y0 + 2 * sc)))} Q${ptStr(id(kPtE(-10 * sc, y0 + 22 * sc)))} ${ptStr(id(kPtE(-7 * sc, y0 + 42 * sc)))}" fill="none" stroke="${TIE_PAL.deep}" stroke-width="${f(1.5 * sc)}" opacity="0.82" stroke-linecap="round"/>`);
      seg.push(`<path d="M${ptStr(id(kPtE(6 * sc, y0 + 2 * sc)))} Q${ptStr(id(kPtE(9 * sc, y0 + 20 * sc)))} ${ptStr(id(kPtE(6 * sc, y0 + 36 * sc)))}" fill="none" stroke="${TIE_PAL.deep}" stroke-width="${f(1.4 * sc)}" opacity="0.78" stroke-linecap="round"/>`);
    }
    seg.push(`</g>`);
    seg.push(`<path d="${dOut}" fill="none" stroke="${TIE_PAL.ink}" stroke-width="${f(inkW)}" stroke-linejoin="round" stroke-linecap="round"/>`);
    return seg.join("");
  };

  if (cf <= 0.005) {
    frontParts.push(renderBladeSegment(y0, yWide, (p) => p, null, null, true, true));
  } else {
    const nJag = 12;
    const upperLip = [], lowerLip = [];
    for (let i = 0; i <= nJag; i++) {
      const u = (i / nJag) * cf;
      const x = lerp(-hwT, hwT, u);
      const dy = jaggedDy(u, sc);
      upperLip.push(kPtE(x, yTear + dy - 1.5 * sc));
      lowerLip.push(lowerPt(kPtE(x, yTear + dy + 1.5 * sc)));
    }
    const intact = cf < 0.96;
    if (intact) {
      const upBot = [...upperLip, kPtE(hwT, yTear)];
      const loTop = [...lowerLip, lowerPt(kPtE(hwT, yTear))];
      frontParts.push(renderBladeSegment(yTear, yWide, lowerPt, loTop, null, false, true));
      frontParts.push(renderBladeSegment(y0, yTear, (p) => p, null, upBot, true, false));
      const hStart = kPtE(lerp(-hwT, hwT, cf), yTear + jaggedDy(cf, sc));
      const hEnd = kPtE(hwT - 1.8 * sc, yTear);
      frontParts.push(`<path d="M${ptStr(hStart)} L${ptStr(hEnd)}" fill="none" stroke="${L.side > 0 ? TIE_PAL.lit : TIE_PAL.mid}" stroke-width="${f(inkW * 1.45)}" stroke-linecap="round"/>`);
    } else {
      frontParts.push(renderBladeSegment(yTear, yWide, lowerPt, lowerLip, null, false, true));
      frontParts.push(renderBladeSegment(y0, yTear, (p) => p, null, upperLip, true, false));
    }

    // Curled loose threads (12..16 at torn=.6, lengths 15..45 px; fan outward so they never mimic holding threads)
    const threadParts = [];
    const toneCol = { lit: "#347d68", mid: "#246653", shd: TIE_PAL.mid };
    for (const th of THREADS) {
      if (th.u >= cf) continue;
      const vis = clamp((cf - th.u) / 0.07);
      const x = lerp(-hwT, hwT, th.u);
      const dy = jaggedDy(th.u, sc);
      const isUp = th.side < 0;
      const baseP = isUp ? kPtE(x, yTear + dy) : lowerPt(kPtE(x, yTear + dy));
      // Upper threads droop down-left; lower threads splay left/down-left so gap stays clean for the 3 holding threads
      const fanX = th.u < 0.55 ? -0.68 : (th.u > 0.8 ? 0.62 : -0.48);
      const fanY = isUp ? 0.72 : (th.u < 0.55 ? 0.35 : -0.45);
      const dirV = vNorm([bDn[0] * fanY + bRt[0] * fanX, bDn[1] * fanY + bRt[1] * fanX]);
      const perpV = [dirV[1], -dirV[0]];
      const dStr = curledThreadPath(baseP, dirV, perpV, th.len * sc * vis, th.dir, th.curl, th.sway * sc * 0.55, sc);
      threadParts.push(`<path d="${dStr}" fill="none" stroke="${TIE_PAL.ink}" stroke-width="${f(2.0 * sc)}" stroke-linecap="round"/>`);
      threadParts.push(`<path d="${dStr}" fill="none" stroke="${toneCol[th.tone]}" stroke-width="${f(1.25 * sc)}" stroke-linecap="round"/>`);
    }

    // Three unmistakable holding threads across the gap (intact up through torn=.95, snap toward 1.0)
    const holdSnap = smooth(0.965, 1.0, torn);
    for (let hi = 0; hi < HOLD_U.length; hi++) {
      const hu = HOLD_U[hi];
      if (cf < hu - 0.04) continue;
      const x = lerp(-hwT, hwT, hu);
      const dy = jaggedDy(hu, sc);
      const pA = kPtE(x, yTear + dy);
      const pB = lowerPt(kPtE(x, yTear + dy));
      if (holdSnap < 0.5) {
        const mid = vAdd(vMid(pA, pB), [bRt[0] * (hi - 1) * 3.5 * sc, bRt[1] * (hi - 1) * 3.5 * sc]);
        const dH = `M${ptStr(pA)} Q${ptStr(mid)} ${ptStr(pB)}`;
        threadParts.push(`<path d="${dH}" fill="none" stroke="${TIE_PAL.ink}" stroke-width="${f(2.6 * sc)}" stroke-linecap="round"/>`);
        threadParts.push(`<path d="${dH}" fill="none" stroke="#36806b" stroke-width="${f(1.5 * sc)}" stroke-linecap="round"/>`);
      } else {
        const lS = 18 * sc * holdSnap;
        const d1 = curledThreadPath(pA, bDn, bRt, lS, hi % 2 ? 1 : -1, 1.0, 2 * sc, sc);
        const d2 = curledThreadPath(pB, [-bDn[0], -bDn[1]], bRt, lS * 0.85, hi % 2 ? -1 : 1, 1.0, -2 * sc, sc);
        threadParts.push(`<path d="${d1}" fill="none" stroke="${TIE_PAL.ink}" stroke-width="${f(2.1 * sc)}" stroke-linecap="round"/><path d="${d1}" fill="none" stroke="#36806b" stroke-width="${f(1.3 * sc)}" stroke-linecap="round"/>`);
        threadParts.push(`<path d="${d2}" fill="none" stroke="${TIE_PAL.ink}" stroke-width="${f(2.1 * sc)}" stroke-linecap="round"/><path d="${d2}" fill="none" stroke="#36806b" stroke-width="${f(1.3 * sc)}" stroke-linecap="round"/>`);
      }
    }
    frontParts.push(`<g data-part="tie-threads">${threadParts.join("")}</g>`);
  }

  // 3c. Knot (58 wide top, 40 bottom, 45 high, plump cushion silhouette, two dents, shading & thin light edge)
  const kT = -0.46 * kH, kB = 0.54 * kH;
  const kPath = [
    `M${ptStr(kPtE(-0.50 * kTopW, kT + 8 * sc))}`,
    `C${ptStr(kPtE(-0.46 * kTopW, kT - 4 * sc))} ${ptStr(kPtE(0.46 * kTopW, kT - 4 * sc))} ${ptStr(kPtE(0.50 * kTopW, kT + 8 * sc))}`,
    `C${ptStr(kPtE(0.56 * kTopW, kT + 18 * sc))} ${ptStr(kPtE(0.54 * kBotW + 6 * sc, kB - 8 * sc))} ${ptStr(kPtE(0.50 * kBotW, kB - 2 * sc))}`,
    `Q${ptStr(kPtE(0, kB + 4 * sc))} ${ptStr(kPtE(-0.50 * kBotW, kB - 2 * sc))}`,
    `C${ptStr(kPtE(-0.54 * kBotW - 6 * sc, kB - 8 * sc))} ${ptStr(kPtE(-0.56 * kTopW, kT + 18 * sc))} ${ptStr(kPtE(-0.50 * kTopW, kT + 8 * sc))} Z`,
  ].join(" ");
  const kCid = `tk_${Math.round(knotEff[0])}_${Math.round(knotEff[1])}_${Math.round(k)}_${Math.round(tight * 10)}`;
  const dentStr = 0.65 + 0.35 * tight;
  const knotSvg = [
    `<path d="${kPath}" fill="${TIE_PAL.mid}"/>`,
    `<defs><clipPath id="${kCid}"><path d="${kPath}"/></clipPath></defs>`,
    `<g clip-path="url(#${kCid})">`,
    `<path d="M${ptStr(kPtE(-L.side * 0.58 * kTopW, kT - 4 * sc))} L${ptStr(kPtE(-L.side * 0.08 * kTopW, kT - 4 * sc))} Q${ptStr(kPtE(-L.side * 0.12 * kBotW, 0.1 * kH))} ${ptStr(kPtE(L.side * 0.14 * kBotW, kB + 6 * sc))} L${ptStr(kPtE(-L.side * 0.58 * kBotW, kB + 6 * sc))} Z" fill="${TIE_PAL.shd}"/>`,
    `<path d="M${ptStr(kPtE(L.side * 0.12 * kTopW, kT - 4 * sc))} L${ptStr(kPtE(L.side * 0.58 * kTopW, kT - 4 * sc))} L${ptStr(kPtE(L.side * 0.58 * kBotW, kB + 6 * sc))} L${ptStr(kPtE(L.side * 0.22 * kBotW, kB + 6 * sc))} Z" fill="${TIE_PAL.lit}"/>`,
    `<path d="M${ptStr(kPtE(L.side * 0.45 * kTopW, kT + 8 * sc))} C${ptStr(kPtE(L.side * 0.50 * kTopW, kT + 17 * sc))} ${ptStr(kPtE(L.side * 0.46 * kBotW + L.side * 3 * sc, kB - 8 * sc))} ${ptStr(kPtE(L.side * 0.44 * kBotW, kB - 3 * sc))}" fill="none" stroke="${L.rim}" stroke-width="${f(2.2 * sc)}" stroke-linecap="round" opacity="${f(L.strength * 0.85)}"/>`,
    // Two sculpted dents + horizontal cushion wrap crease (matching k1-first-v2)
    `<path d="M${ptStr(kPtE(-0.27 * kTopW, kT + 16 * sc))} Q${ptStr(kPtE(-0.15 * kBotW, kB - 10 * sc))} ${ptStr(kPtE(-0.17 * kBotW, kB + 2 * sc))}" fill="none" stroke="${TIE_PAL.deep}" stroke-width="${f(4.4 * sc)}" stroke-linecap="round" opacity="${f(0.55 * dentStr)}"/>`,
    `<path d="M${ptStr(kPtE(-0.25 * kTopW, kT + 17 * sc))} Q${ptStr(kPtE(-0.13 * kBotW, kB - 9 * sc))} ${ptStr(kPtE(-0.15 * kBotW, kB + 1 * sc))}" fill="none" stroke="${TIE_PAL.ink}" stroke-width="${f(1.65 * sc)}" opacity="0.82" stroke-linecap="round"/>`,
    `<path d="M${ptStr(kPtE(0.25 * kTopW, kT + 17 * sc))} Q${ptStr(kPtE(0.13 * kBotW, kB - 9 * sc))} ${ptStr(kPtE(0.15 * kBotW, kB + 1 * sc))}" fill="none" stroke="${TIE_PAL.deep}" stroke-width="${f(4.0 * sc)}" stroke-linecap="round" opacity="${f(0.5 * dentStr)}"/>`,
    `<path d="M${ptStr(kPtE(0.23 * kTopW, kT + 18 * sc))} Q${ptStr(kPtE(0.11 * kBotW, kB - 8 * sc))} ${ptStr(kPtE(0.13 * kBotW, kB + 1 * sc))}" fill="none" stroke="${TIE_PAL.ink}" stroke-width="${f(1.55 * sc)}" opacity="0.78" stroke-linecap="round"/>`,
    `<path d="M${ptStr(kPtE(-0.38 * kTopW, kT + 13 * sc))} Q${ptStr(kPtE(0, kT + 19 * sc))} ${ptStr(kPtE(0.36 * kTopW, kT + 11 * sc))}" fill="none" stroke="${TIE_PAL.deep}" stroke-width="${f(1.6 * sc)}" opacity="0.72" stroke-linecap="round"/>`,
    `</g>`,
    `<path d="${kPath}" fill="none" stroke="${TIE_PAL.ink}" stroke-width="${f(inkW)}" stroke-linejoin="round"/>`,
  ].join("");
  frontParts.push(`<g data-part="tie-knot">${knotSvg}</g>`);

  const front = `<g data-layer="tie-front">${frontParts.join("")}</g>`;

  // Four distinct hand-hold points (left band, right band, knot, blade)
  const hBandL = vMid(collarL, kPtE(-kTopW * 0.42, 0));
  const hBandR = vMid(collarR, kPtE(kTopW * 0.42, 0));
  const hBladeRaw = kPtE(0, y0 + (yWide - y0) * 0.56);
  const hBlade = cf > 0.005 ? lowerPt(hBladeRaw) : hBladeRaw;
  const bandAng = Math.atan2(uC[1], uC[0]) * 180 / Math.PI;
  const bladeAng = Math.atan2(bDn[1], bDn[0]) * 180 / Math.PI;
  const mkHand = (p, angle) => ({ x: +f(p[0]), y: +f(p[1]), angle: +f(angle), pt: [+f(p[0]), +f(p[1])] });
  const hands = {
    bandL: mkHand(hBandL, bandAng),
    bandR: mkHand(hBandR, bandAng + 180),
    knot: mkHand(knotEff, bladeAng),
    blade: mkHand(hBlade, bladeAng),
  };

  return {
    behind,
    head: headLayer,
    front,
    svg: behind + headLayer + front,
    hands,
    at: {
      ...hRes.at,
      head: [+f(headX), +f(headY)],
      headRoll: +f(headRoll),
      collarMid: [+f(cm[0]), +f(cm[1])],
      gapCenter: [+f(neckCutCenter[0]), +f(neckCutCenter[1])],
      gapPx: +f(gapPx),
      knot: [+f(knot[0]), +f(knot[1])],
      tip: [+f(tip[0]), +f(tip[1])],
    },
  };
}

export const tieAndHead = drawTieAndHead;
export default drawTieAndHead;
